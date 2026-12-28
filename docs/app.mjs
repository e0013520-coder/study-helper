import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm'
import { dayAfter, nextReview } from './schedule.mjs'
import { topics } from './topics.mjs'
import { lessons } from './lessons.mjs'
import { applyEdits, splitLines } from './lines.mjs'

// This key is public: other users' data is protected by row level security.
const URL_ = 'https://bitdmlutsneuyzqefuag.supabase.co'
const KEY = 'sb_publishable_XMo7HmtLUaKzENGutgP-4g_tj_U5MCm'
const db = createClient(URL_, KEY)

const $ = id => document.getElementById(id)
const el = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls })
let line = $('status') // where messages go: the top of the page or the block with more questions
const say = text => { line.textContent = text }
const chosen = name => Number(document.querySelector(`input[name=${name}]:checked`).value)
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

// An error with a message for the student. Any other error is shown as a connection problem.
class Say extends Error {}
const explain = err => { if (!(err instanceof Say)) console.error(err); return err instanceof Say ? err.message : 'Cannot reach the server. Try again.' }
const must = ({ data, error }) => { if (error) throw error; return data }

async function api(path, body, type = 'application/json', method = 'POST') {
  const { data: { session } } = await db.auth.getSession()
  const headers = { apikey: KEY, 'Content-Type': type, ...session && { Authorization: `Bearer ${session.access_token}` } }
  const res = await fetch(`${URL_}/functions/v1/api/${path}`, { method, headers, body })
  const data = await res.json()
  if (!res.ok) throw new Say(data.error ?? 'Something went wrong on the server. Try again.')
  return data
}

let working = 0 // answers can be saved while AI still writes, so unlock only after the last job
function lock(on) {
  for (const id of ['file', 'spot', 'make', 'review', 'add', 'spot-again', 'trick', 'trick-again']) $(id).disabled = on
  // The AI result opens by itself, so it must not replace a quiz or a lesson opened meanwhile
  for (const id of ['saved', 'tricks', 'practice']) $(id).inert = on
}
async function busy(work, target = $('status')) {
  line = target
  working++
  lock(true)
  target.classList.add('working')
  try { await work() } catch (err) { say(explain(err)) } finally {
    if (!--working) lock(false)
    target.classList.remove('working')
  }
}

/* Accounts */
let signingUp = true
function openAuth(up) {
  signingUp = up
  $('auth-title').textContent = up ? 'New account' : 'Log in'
  $('auth-submit').textContent = up ? 'Create account' : 'Log in'
  $('auth-switch').textContent = up ? 'I have an account' : 'Create account'
  $('signup-only').hidden = $('login-hint').hidden = !up
  $('consent').required = up
  $('password').autocomplete = up ? 'new-password' : 'current-password'
  $('auth-error').textContent = ''
  if (!$('auth').open) $('auth').showModal()
}
$('start').onclick = () => openAuth(true)
$('login-open').onclick = () => openAuth(false)
$('auth-switch').onclick = () => openAuth(!signingUp)
$('auth-close').onclick = () => $('auth').close()
$('auth-form').onsubmit = async e => {
  e.preventDefault()
  const login = $('login').value.trim().toLowerCase(), password = $('password').value
  $('auth-submit').disabled = true
  $('auth-error').textContent = ''
  try {
    if (signingUp) await api('signup', JSON.stringify({ login, password }))
    const { error } = await db.auth.signInWithPassword({ email: `${login}@login.example.com`, password })
    if (error?.code === 'invalid_credentials') throw new Say('Wrong username or password.')
    if (error) throw error
    $('auth-form').reset()
    $('auth').close()
  } catch (err) {
    $('auth-error').textContent = explain(err)
  } finally {
    $('auth-submit').disabled = false
  }
}
$('logout').onclick = () => db.auth.signOut({ scope: 'local' })
$('delete-account').onclick = async () => {
  if (!confirm('Delete your account, all quizzes and mistakes? This cannot be undone.')) return
  try {
    await api('account', undefined, undefined, 'DELETE')
    await db.auth.signOut({ scope: 'local' })
  } catch (err) { say(explain(err)) }
}

let userId
function showUser(session) {
  const id = session?.user.id ?? null
  if (id === userId) return // a token refresh must not reset the screen
  userId = id
  document.documentElement.className = id ? 'in' : ''
  $('guest').hidden = $('login-open').hidden = Boolean(id)
  $('app').hidden = $('account').hidden = $('delete-account').hidden = !id
  $('who').textContent = $('who').title = session?.user.email.split('@')[0] ?? ''
  $('due').hidden = $('saved').hidden = $('tricks').hidden = true
  closeQuiz()
  $('sets').replaceChildren()
  $('dares').replaceChildren()
  setNotes('')
  if (id) refresh().catch(err => say(explain(err)))
}
// A friend's link opens only the game, with or without an account.
const dare = location.hash.match(/^#play=([0-9a-f-]{36})$/)?.[1]
addEventListener('hashchange', () => location.reload())
if (dare) setTimeout(playDare)
// setTimeout: calling the database directly inside this handler makes supabase-js hang.
else db.auth.onAuthStateChange((_, session) => setTimeout(showUser, 0, session))

/* Lists */
async function refresh() {
  const [due, sets, dares] = await Promise.all([
    db.from('mistakes').select('question', { count: 'exact', head: true }).lte('due', dayAfter(new Date(), 0)),
    db.from('sets').select('id, title').order('created_at', { ascending: false }).limit(50),
    db.from('dares').select('id, title, answers, plays(player, caught)').gt('created_at', new Date(Date.now() - 7 * 864e5).toISOString()).order('created_at', { ascending: false }),
  ])
  must(due)
  $('due').hidden = !due.count
  $('due-text').textContent = `To review today: ${plural(due.count, 'question')}`
  const rows = must(sets)
  $('saved').hidden = !rows.length
  $('sets').replaceChildren(...rows.map(({ id, title }) => {
    const li = el('li', ''), open = el('button', title, 'quiet open'), remove = el('button', 'Delete', 'quiet')
    remove.setAttribute('aria-label', `Delete: ${title}`)
    open.onclick = () => busy(async () => {
      const set = must(await db.from('sets').select('id, title, notes, terms, questions').eq('id', id).single())
      show(set.title, set.terms, set.questions, {}, set)
    })
    remove.onclick = () => busy(async () => {
      if (!confirm(`Delete “${title}”?`)) return
      must(await db.from('sets').delete().eq('id', id))
      await refresh()
    })
    li.append(open, remove)
    return li
  }))
  listDares(must(dares))
}
// Friends play while this page is in the background, so load their scores when the student comes back.
document.addEventListener('visibilitychange', () => { if (!document.hidden && userId) refresh().catch(console.error) })

/* Quiz */
const MAX_QUESTIONS = 100 // the server and the database check this too
let asking = [] // the questions on screen, in order
let openSet = null // the saved quiz on screen; a review has none

// While a quiz is open, the form and the lists are hidden.
function closeQuiz() {
  openSet = null
  line = $('status')
  $('app').classList.remove('quizzing')
  $('result').hidden = true
  say('')
  scrollTo(0, 0)
}
$('back').onclick = closeQuiz

function questionBox(q, i) {
  const box = el('fieldset', '')
  box.append(el('legend', q.question), ...[q.answer, ...q.wrong].sort().map(option => {
    const label = el('label', '', 'option')
    label.append(Object.assign(document.createElement('input'), { type: 'radio', name: i, value: option }), el('span', option))
    return label
  }))
  return box
}

function countAnswers() {
  const bar = $('quiz').querySelector('.bar')
  if (!bar) return
  const answered = $('quiz').querySelectorAll(':checked').length
  bar.firstChild.textContent = `${answered} of ${$('quiz').querySelectorAll('fieldset').length} answered`
  bar.lastChild.disabled = !answered
}

function showMore() {
  $('more').hidden = !openSet?.id
  if (!openSet) return
  const n = openSet.questions.length
  $('more-count').textContent = `This quiz has ${n} of ${MAX_QUESTIONS} questions`
  $('more-form').hidden = n >= MAX_QUESTIONS
}

function openResult(title) {
  $('result-title').textContent = title
  $('more-status').textContent = ''
  showMore()
  $('app').classList.add('quizzing')
  $('result').hidden = false
  line = $('status') // an old message must not stay above the new title
  say('')
  toTitle()
}
function toTitle() {
  $('result-title').focus({ preventScroll: true })
  $('app').scrollIntoView() // not #status: it is not displayed while empty
}

function show(title, terms, questions, steps = {}, set = null) {
  openSet = set
  $('terms').replaceChildren(...terms.flatMap(t => [el('dt', t.term), el('dd', t.meaning)]))
  const bar = el('div', '', 'bar')
  bar.append(el('span', '', 'muted'), el('button', 'Check answers', 'primary'))
  $('quiz').replaceChildren(...questions.map(questionBox), bar)
  $('quiz').onchange = countAnswers
  $('quiz').oninput = null
  countAnswers()
  // Questions added while the quiz is open join it, so take them from the set at that moment
  $('quiz').onsubmit = e => { e.preventDefault(); check(asking, steps) }
  asking = questions
  openResult(title)
}

function check(questions, steps) {
  const form = $('quiz'), answers = new FormData(form)
  // Skipped questions are not mistakes: they are left out of the score and stay in the quiz.
  const boxes = [...form.querySelectorAll('fieldset')]
  boxes.forEach((box, i) => { box.hidden = !answers.has(String(i)) })
  const results = questions.map((q, i) => ({ q, box: boxes[i], answer: answers.get(String(i)) })).filter(r => r.answer !== null)
    .map(r => ({ ...r, correct: r.answer === r.q.answer }))
  results.forEach(({ q, box, correct }) => {
    const proof = el('p', q.quote ? 'In your notes: ' : q.why, 'proof') // school topics have an explanation, not a quote
    box.disabled = true
    for (const input of box.querySelectorAll('input')) {
      if (input.value === q.answer) input.parentElement.classList.add('right')
      else if (input.checked) input.parentElement.classList.add('wrong')
    }
    if (q.quote) proof.append(el('mark', q.quote))
    box.append(el('p', correct ? 'Correct' : `Wrong. Correct answer: ${q.answer}`, `verdict ${correct ? 'ok' : 'bad'}`), proof)
  })
  finish(`Score: ${results.filter(r => r.correct).length} of ${results.length}`, results, steps)
}

// Shows the score and saves the mistakes for review. A result is { q, correct }.
function finish(score, results, steps = {}) {
  const now = new Date()
  $('quiz').lastChild.replaceWith(Object.assign(el('button', 'Done', 'primary'), { type: 'button', onclick: closeQuiz }))
  $('result-title').textContent = score
  toTitle()
  busy(async () => {
    // A correct answer only advances questions under review, otherwise retaking a quiz would skip days.
    const moved = results.filter(({ q, correct }) => !correct || q.question in steps)
      .map(({ q, correct }) => ({ q, next: nextReview(steps[q.question] ?? 0, correct, now) }))
    const keep = moved.filter(m => m.next).map(({ q, next }) => ({ question: q.question, data: q, ...next }))
    const learned = moved.filter(m => !m.next)
    if (keep.length) must(await db.from('mistakes').upsert(keep))
    for (const { q } of learned) must(await db.from('mistakes').delete().eq('question', q.question))
    await refresh()
    const wrong = results.filter(r => !r.correct).length
    say(wrong ? `${plural(wrong, 'mistake')} will come back tomorrow` : '')
  })
}

/* Spot the mistake */
// Draws the notes as lines to mark. No more marks than mistakes, otherwise marking every line would win.
function markLines(lines, count) {
  openSet = null
  $('terms').replaceChildren()
  const page = el('p', '', 'sheet lines'), bar = el('div', '', 'bar')
  const labels = lines.map(text => {
    const label = el('label', '', 'line')
    label.append(Object.assign(document.createElement('input'), { type: 'checkbox' }), el('span', text.trim()))
    page.append(label, text.slice(text.trimEnd().length))
    return label
  })
  const inputs = labels.map(label => label.firstChild)
  bar.append(el('span', '', 'muted'), el('button', 'Check', 'primary'))
  $('quiz').replaceChildren(el('p', `${count === 1 ? '1 line is' : `${count} lines are`} wrong. Tap a line to mark it.`, 'lead'), page, bar)
  $('quiz').onchange = () => {
    const marked = inputs.filter(input => input.checked).length
    bar.firstChild.textContent = `${marked} of ${count} marked`
    bar.lastChild.disabled = !marked
    for (const input of inputs) input.disabled = !input.checked && marked === count
  }
  $('quiz').oninput = null
  $('quiz').onchange()
  return labels
}

// Corrects the lines in red pen. right: line number -> the original sentence. Returns the numbers of the caught lines.
function markAnswers(labels, right) {
  $('quiz').firstChild.remove()
  return labels.flatMap((label, i) => {
    const input = label.firstChild, mistake = right.has(i)
    input.disabled = true
    if (!mistake && !input.checked) return []
    label.classList.add(!mistake ? 'fine' : input.checked ? 'found' : 'missed')
    label.append(' ', mistake ? el('ins', right.get(i)) : '', el('small', !mistake ? 'This line was right' : input.checked ? 'Caught' : 'Missed'))
    return mistake && input.checked ? [i] : []
  })
}

function showSpot({ lines, mistakes }) {
  const changed = new Map(mistakes.map(m => [m.n, m.changed]))
  const labels = markLines(lines.map((text, i) => changed.has(i) ? changed.get(i) + text.slice(text.trimEnd().length) : text), mistakes.length)
  $('quiz').onsubmit = e => {
    e.preventDefault()
    const caught = markAnswers(labels, new Map(mistakes.map(m => [m.n, m.q.quote])))
    finish(`You caught ${caught.length} of ${mistakes.length}`, mistakes.map(m => ({ q: m.q, correct: caught.includes(m.n) })))
  }
  openResult('Spot the mistake')
}

async function hideMistakes(notes) {
  say('Hiding mistakes in your notes…')
  const game = await api('spot', JSON.stringify({ notes }))
  if (!game.mistakes.length) throw new Say('AI could not hide good mistakes this time. Try again.')
  showSpot(game)
  return game
}
/* Trick a friend */
const MAX_TRICKS = 5 // the database checks this too
const linkTo = id => `${location.origin}${location.pathname}#play=${id}`
function copyButton(id) {
  const button = Object.assign(el('button', 'Copy link', 'quiet'), { type: 'button' })
  button.onclick = async () => {
    try { await navigator.clipboard.writeText(linkTo(id)); button.textContent = 'Copied' } catch { prompt('Copy this link:', linkTo(id)) }
  }
  return button
}

function listDares(rows) {
  $('tricks').hidden = !rows.length
  $('dares').replaceChildren(...rows.map(({ id, title, answers, plays }) => {
    const li = el('li', ''), text = el('div', title, 'open'), remove = el('button', 'Delete', 'quiet')
    text.append(...plays.map(p => el('p', `${p.player} caught ${p.caught} of ${answers.length}`, 'small')))
    if (!plays.length) text.append(el('p', 'Nobody has played yet', 'muted small'))
    remove.setAttribute('aria-label', `Delete the link: ${title}`)
    remove.onclick = () => busy(async () => {
      if (!confirm(`Delete the link “${title}”? It will stop working.`)) return
      must(await db.from('dares').delete().eq('id', id))
      await refresh()
    })
    li.append(text, copyButton(id), remove)
    return li
  }))
}

function trick(notes) {
  const lines = splitLines(notes)
  openSet = null
  $('terms').replaceChildren()
  const page = el('div', '', 'edits'), bar = el('div', '', 'bar')
  const fields = lines.map((line, i) => {
    const text = line.trim(), field = Object.assign(document.createElement('textarea'), { value: text, rows: Math.ceil(text.length / 45), maxLength: text.length + 100 })
    field.setAttribute('aria-label', `Line ${i + 1}`)
    field.onchange = () => { field.value = field.value.trim() || text }
    page.append(field)
    return field
  })
  bar.append(el('span', '', 'muted'), el('button', 'Get a link', 'primary'))
  $('quiz').replaceChildren(el('p', `Change 1 to ${MAX_TRICKS} lines so that they are false but look true. Your friend will look for them.`, 'lead'), page,
    el('p', 'Anyone with the link can read these notes for 7 days. Leave out names and other personal data.', 'muted small'), bar)
  const read = () => applyEdits(lines, fields.map(f => f.value))
  $('quiz').oninput = () => {
    const { answers } = read()
    fields.forEach((f, i) => f.classList.toggle('changed', answers.some(a => a.n === i)))
    bar.firstChild.textContent = `${answers.length} of ${MAX_TRICKS} changed`
    bar.lastChild.disabled = !answers.length || answers.length > MAX_TRICKS
  }
  $('quiz').oninput()
  $('quiz').onchange = null
  $('quiz').onsubmit = e => {
    e.preventDefault()
    const game = read()
    bar.lastChild.disabled = true
    busy(async () => {
      try {
        // The title comes from the changed notes, otherwise it could give the first line away.
        const { data, error } = await db.from('dares').insert({ title: titleOf(game.lines.join('').trim()), ...game }).select('id').single()
        if (error?.message === 'too many links') throw new Say('You have 20 links. Delete an old one first.')
        if (error) throw error
        showLink(data.id)
      } finally { bar.lastChild.disabled = false }
      await refresh()
    })
  }
  openResult('Trick a friend')
}

function showLink(id) {
  const box = el('div', '', 'row'), field = Object.assign(document.createElement('input'), { value: linkTo(id), readOnly: true, onfocus: () => field.select() })
  field.setAttribute('aria-label', 'Link for your friend')
  const copy = copyButton(id)
  copy.className = 'primary'
  box.append(field, copy)
  $('quiz').onsubmit = e => e.preventDefault() // Enter in the link field must not make a second link
  $('quiz').replaceChildren(el('p', 'Send it to a friend or to your class chat. They can play without an account, and their score appears under My tricks.', 'lead'), box)
  $('result-title').textContent = 'Your link is ready'
  toTitle()
}
$('trick').onclick = () => busy(async () => trick(readNotes()))
$('trick-again').onclick = () => trick(openSet.notes)

function playDare() {
  $('app').hidden = false
  $('app').classList.add('quizzing')
  $('back').hidden = true
  return busy(async () => {
    say('Opening the notes…')
    const game = must(await db.rpc('open_dare', { code: dare }))
    const gone = 'This link has expired or was deleted. Ask your friend for a new one.'
    if (!game) throw new Say(gone)
    const labels = markLines(game.lines, game.count), bar = $('quiz').lastChild
    const name = Object.assign(document.createElement('input'), { id: 'player', maxLength: 20, required: true, pattern: '.*\\S.*', autocomplete: 'off' })
    const label = Object.assign(el('label', 'Your nickname, not your real name'), { htmlFor: 'player' })
    bar.before(label, name)
    $('quiz').onsubmit = e => {
      e.preventDefault()
      bar.lastChild.disabled = true
      busy(async () => {
        try {
          const marks = labels.flatMap((l, i) => l.firstChild.checked ? [i] : [])
          const answers = must(await db.rpc('play_dare', { code: dare, player: name.value.trim(), marks }))
          if (!answers) throw new Say(gone)
          const caught = markAnswers(labels, new Map(answers.map(a => [a.n, a.was])))
          label.remove()
          name.remove()
          bar.replaceWith(Object.assign(el('a', 'Trick them back', 'button primary'), { href: './' }))
          $('result-title').textContent = `You caught ${caught.length} of ${game.count}`
          toTitle()
          say('Your friend can see your score')
        } finally { bar.lastChild.disabled = false }
      })
    }
    openResult('A friend hid mistakes here')
  })
}

$('spot-again').onclick = () => busy(() => hideMistakes(openSet.notes), $('more-status'))

$('add').onclick = () => busy(async () => {
  const set = openSet
  say('Writing new questions, this can take up to a minute…')
  const { questions: fresh } = await api('quiz', JSON.stringify({ notes: set.notes, count: chosen('extra'), asked: set.questions.map(q => q.question) }))
  if (!fresh.length) throw new Say('AI found nothing new to ask about these notes. Try again or add more notes in a new quiz.')
  const questions = [...set.questions, ...fresh]
  must(await db.from('sets').update({ questions }).eq('id', set.id))
  set.questions = questions
  if (openSet !== set) return say('')
  if ($('quiz').querySelector('.bar')) { // still answering: put the new questions after the old ones
    const boxes = fresh.map((q, i) => questionBox(q, asking.length + i))
    $('quiz').lastChild.before(...boxes)
    asking = [...asking, ...fresh]
    countAnswers()
    showMore()
    boxes[0].scrollIntoView()
  } else show(set.title, [], fresh, {}, set)
  say(`${plural(fresh.length, 'question')} added`)
}, $('more-status'))

$('review').onclick = () => busy(async () => {
  const rows = must(await db.from('mistakes').select('question, data, step').lte('due', dayAfter(new Date(), 0)).order('due').limit(20))
  if (rows.length) show('Review', [], rows.map(r => r.data), Object.fromEntries(rows.map(r => [r.question, r.step])))
})

/* Learn by grade */
// One step at a time: read, answer, go on. A wrong answer can be tried again.
function showLesson(topic) {
  const steps = lessons[topic.code]
  openSet = null
  $('terms').replaceChildren()
  $('quiz').replaceChildren()
  const add = i => {
    const { text, question, answer, wrong, why } = steps[i]
    const card = el('section', '', 'step'), box = el('fieldset', ''), verdict = el('p', '', 'verdict')
    verdict.setAttribute('role', 'status')
    card.tabIndex = -1
    const options = [answer, ...wrong].sort().map(option => {
      const button = Object.assign(el('button', option, 'option'), { type: 'button' })
      button.onclick = () => {
        const correct = option === answer
        button.classList.add(correct ? 'right' : 'wrong')
        button.disabled = true
        verdict.className = `verdict ${correct ? 'ok' : 'bad'}`
        verdict.textContent = correct ? 'Correct' : 'Not this one. Read the text again and try another answer'
        if (!correct) return
        box.disabled = true
        const last = i === steps.length - 1
        const next = Object.assign(el('button', last ? 'Take the quiz' : 'Next step', 'primary'), { type: 'button' })
        next.onclick = () => { if (last) return show(topic.name, [], topic.questions); next.remove(); add(i + 1) }
        box.append(el('p', why, 'proof'))
        card.append(next)
        next.focus({ preventScroll: true })
      }
      return button
    })
    box.append(el('legend', question), ...options, verdict)
    card.append(el('p', `Step ${i + 1} of ${steps.length}`, 'muted small'), el('p', text, 'text'), box)
    $('quiz').append(card)
    if (i) { card.focus({ preventScroll: true }); card.scrollIntoView() }
  }
  add(0)
  openResult(topic.name)
}

function listTopics() {
  const { grade, subject } = Object.fromEntries(new FormData($('school')))
  $('topics').replaceChildren(...topics.filter(t => t.grades.includes(grade) && t.subject === subject).map(t => {
    const li = el('li', ''), open = el('button', t.name, 'quiet open'), quiz = el('button', 'Quiz', 'quiet')
    open.onclick = () => showLesson(t)
    quiz.onclick = () => show(t.name, [], t.questions)
    quiz.setAttribute('aria-label', `Quiz: ${t.name}`)
    li.append(open, el('span', t.code, 'muted small'), quiz)
    return li
  }))
}
$('school').onchange = listTopics
listTopics()

/* New quiz */
const MIN = 200, MAX = 4000
function countNotes() {
  const n = $('notes').value.trim().length
  $('count').textContent = `${n} of ${MAX}` + (n > MAX ? `, delete ${n - MAX}` : n && n < MIN ? `, add ${MIN - n} more` : '')
  $('count').classList.toggle('bad', n > MAX)
  if (!n) $('pages').replaceChildren()
}
function setNotes(text) { $('notes').value = text; countNotes() }
$('notes').oninput = countNotes

function addPage(file, image) {
  const li = el('li', image ? '' : 'PDF')
  li.title = file.name
  if (image) {
    const img = Object.assign(new Image(), { alt: file.name, src: URL.createObjectURL(image) })
    img.onload = () => URL.revokeObjectURL(img.src)
    li.append(img)
  }
  $('pages').append(li)
}

// The file input covers the whole box, so the browser handles drag and drop itself.
for (const [event, over] of [['dragenter', true], ['dragleave', false], ['drop', false]]) $('file').addEventListener(event, () => $('file').parentElement.classList.toggle('over', over))

// Redrawing the photo makes it smaller and strips the location and other hidden data.
async function toJpeg(file) {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 2500 / Math.max(image.width, image.height))
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) })
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  return new Promise(done => canvas.toBlob(done, 'image/jpeg', 0.9))
}

$('file').onchange = () => busy(async () => {
  const files = [...$('file').files]
  $('file').value = ''
  for (const [i, file] of files.entries()) {
    say(`Reading file ${i + 1} of ${files.length}…`)
    const pdf = file.type === 'application/pdf'
    let body = file
    if (!pdf) try { body = await toJpeg(file) } catch { throw new Say(`Could not open “${file.name}”. Use a JPG or PNG photo, or a PDF.`) }
    if (body.size > 10_000_000) throw new Say(`“${file.name}” is larger than 10 MB. Use a smaller file or take photos of the pages.`)
    const { text } = await api('file', body, pdf ? 'application/pdf' : 'image/jpeg')
    setNotes([$('notes').value.trim(), text].filter(Boolean).join('\n\n'))
    addPage(file, pdf ? null : body)
  }
  const n = $('notes').value.trim().length
  if (files.length) say(n > MAX ? `Your notes are too long. Delete ${plural(n - MAX, 'character')} you do not need.` : 'Check that the text matches your page, then choose what to do')
})

function readNotes() {
  const notes = $('notes').value.trim()
  if (notes.length < MIN) throw new Say(`Your notes need at least ${MIN} characters.`)
  if (notes.length > MAX) throw new Say(`Your notes are too long. Delete ${plural(notes.length - MAX, 'character')} you do not need.`)
  return notes
}

async function save(set) {
  set.id = must(await db.from('sets').insert(set).select('id').single()).id
  if (openSet === set) showMore()
  if ($('notes').value.trim() === set.notes) setNotes('') // keep what the student typed while waiting
  await refresh()
}

function titleOf(notes) {
  const first = notes.split('\n')[0]
  return first.length > 80 ? first.slice(0, 79).replace(/\s+\S*$/, '') + '…' : first
}

$('spot').onclick = () => busy(async () => {
  const notes = readNotes()
  const { mistakes } = await hideMistakes(notes)
  await save({ title: titleOf(notes), notes, terms: [], questions: mistakes.map(m => m.q) })
})

$('make').onclick = () => busy(async () => {
  const notes = readNotes()
  say('Making your quiz, this can take up to a minute…')
  const count = chosen('count')
  const { terms, questions } = await api('quiz', JSON.stringify({ notes, count }))
  if (!questions.length) throw new Say('AI could not write reliable questions. Try again.')
  const set = { title: titleOf(notes), notes, terms, questions }
  show(set.title, terms, questions, {}, set)
  if (questions.length < count) say(`AI made ${questions.length} of ${count} questions: the rest did not match your notes`)
  await save(set)
})
