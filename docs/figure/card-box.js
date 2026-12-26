/**
 * Card box: a study box with three tabbed dividers, 1, 3 and 7 days, and the
 * question cards waiting behind each. The section under the pointer stands up
 * and its divider lifts; the rest lean away, staggered outwards from it.
 * Built on the pattern of Riffle from @lucasmarkes/hairline.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run, seg,
  tdone, tset, tval, tween, disposer, mk, place, pointer, reflect, register,
} = HL;

// Back to front. Fewer cards wait for the later days: most are learned on the way.
const DAYS = [7, 3, 1], CARDS = [1, 3, 5];
const ITEMS = DAYS.flatMap((day, s) => [...Array(CARDS[s]).fill({ s, day: 0 }), { s, day }]);
const N = ITEMS.length, W = 84, H = 54, LOW = 43, G = 8.4, TW = 24, TH = 9, TABS = [55, 30, 5], TK = 1.4;
const REST = -12, BACK = -24, FWD = 20, LIFT = 16;
const X0 = -5, X1 = W + 5, Y0 = -9, Y1 = (N - 1) * G + 9, WH = 20, WR = 6, WT = 2.4;

const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The box, which never moves: `far` is painted before the cards, `near` after them. */
function box(P, front, outer, inner) {
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), WH)), oT = LR(ringAt(P, run(outer, front), WH)), oB = LR(ringAt(P, run(outer, front), 0));
  const hx = (X0 + X1) / 2;
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
    [poly(rrect(hx - 11, 6.5, hx + 11, 12.5, 3, 5).map((q) => P(q.u, Y1, q.v))), "nf"],
  ];
  return { far, near };
}

/** A divider has a tab; a question card is lower and plain. */
function outline({ s, day }) {
  if (!day) return fillet([[3, 0], [W - 3, 0], [W - 3, LOW], [3, LOW]], [1, 1, 3.2, 3.2]);
  const t = TABS[s];
  return fillet([[0, 0], [W, 0], [W, H], [t + TW, H], [t + TW, H + TH], [t, H + TH], [t, H], [0, H]], [1, 1, 3.2, 1.8, 2.4, 2.4, 1.8, 3.2]);
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 1.62);
  fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, H + TH], [X1, Y0, H + TH + LIFT]], 200, 166);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const paths = box(P, front, outer, inner);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);
  for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

  const items = ITEMS.map((it) => {
    const grp = mk("g", {}, g);
    return {
      ...it, shape: outline(it),
      back: mk("path", { class: "lo" }, grp), face: mk("path", { class: it.day ? "sil" : "" }, grp),
      rule: mk("path", { class: "nf lo" }, grp),
      // the day, punched on the tab: one, three or seven dots
      dots: Array.from({ length: it.day }, () => mk("circle", { r: 1.15, class: "dot m" }, grp)),
      a: tween(REST), z: tween(0),
    };
  });
  for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

  // hit bands along the RESTING top edges: they never move, so a lifted card cannot flip the choice
  const top = (i) => P(W / 2, i * G + H * Math.sin(rad(REST)), H * Math.cos(rad(REST)));
  const c0 = top(0), c1 = top(1), d = [c1[0] - c0[0], c1[1] - c0[1]];
  const px0 = P(0, 0, 0), px1 = P(1, 0, 0), ex = [px1[0] - px0[0], px1[1] - px0[1]];
  const HALF = W / 2 + 6, det = d[0] * ex[1] - d[1] * ex[0];

  function hit([x, y]) {
    const qx = x - c0[0], qy = y - c0[1];
    const along = (qx * ex[1] - qy * ex[0]) / det, across = (d[0] * qy - d[1] * qx) / det;
    if (Math.abs(across) > HALF || along < -1 || along > N + 3) return -1;
    return ITEMS[clamp(Math.round(along), 0, N - 1)].s;
  }

  function draw(i, th, lift) {
    const it = items[i], y = i * G, s = Math.sin(rad(th)), c = Math.cos(rad(th));
    const w = (u, v) => P(u, y + v * s, v * c + lift), wb = (u, v) => P(u, y + v * s - TK * c, v * c + TK * s + lift);
    it.back.setAttribute("d", poly(it.shape.map((p) => wb(p[0], p[1]))));
    it.face.setAttribute("d", poly(it.shape.map((p) => w(p[0], p[1]))));
    it.rule.setAttribute("d", (it.day ? [H - 9] : [LOW - 9, LOW - 16, LOW - 23]).map((v) => seg(w(9, v), w(W - 9, v))).join(""));
    it.dots.forEach((el, k) => {
      const row = Math.floor(k / 4), inRow = Math.min(4, it.day - row * 4), rows = Math.ceil(it.day / 4);
      place(el, w(TABS[it.s] + TW / 2 + ((k % 4) - (inRow - 1) / 2) * 4, H + TH / 2 + ((rows - 1) / 2 - row) * 3.4));
    });
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    items.forEach((it, i) => { draw(i, tval(it.a, now), tval(it.z, now)); if (!tdone(it.a, now) || !tdone(it.z, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // at rest the bright mark is day 1: the first section every mistake goes to
  const light = (s) => items.forEach((it) => { if (it.day) it.face.classList.toggle("hi", it.s === (s < 0 ? 2 : s)); });
  const mid = (s) => items.findIndex((it) => it.s === s && it.day);
  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = mid(a >= 0 ? a : act);
    act = a;
    items.forEach((it, i) => {
      const delay = Math.abs(i - from) * stag;
      tset(it.a, a < 0 ? REST : it.s < a ? BACK : it.s > a ? FWD : 0, now, delay);
      tset(it.z, it.s === a ? (it.day ? LIFT : 5) : 0, now, delay);
    });
    light(a);
    read.textContent = a < 0 ? "rest" : `day ${DAYS[a]}`;
    B.wake();
  }
  light(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "card-box",
  means: "A box of question cards with three dividers: 1, 3 and 7 days. The section under the pointer stands up.",
  rules: [1, 2, 5, 10],
  range: [0, 30, 60],
  tour: [[130, 190], [195, 150], [265, 110], null],
  mount,
});
