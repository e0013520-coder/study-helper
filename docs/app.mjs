import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm'
import { dayAfter, nextReview } from './schedule.mjs'

// This key is public: other users' data is protected by row level security.
const URL_ = 'https://bitdmlutsneuyzqefuag.supabase.co'
const KEY = 'sb_publishable_XMo7HmtLUaKzENGutgP-4g_tj_U5MCm'
const db = createClient(URL_, KEY)

const $ = id => document.getElementById(id)
const el = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls })
const say = text => { $('status').textContent = text }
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

async function busy(work) {
  const controls = [$('file'), $('make'), $('review')]
  controls.forEach(c => { c.disabled = true })
  $('status').classList.add('working')
  try { await work() } catch (err) { say(explain(err)) } finally {
    controls.forEach(c => { c.disabled = false })
    $('status').classList.remove('working')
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
  $('due').hidden = $('saved').hidden = true
  closeQuiz()
  $('sets').replaceChildren()
  setNotes('')
  if (id) refresh().catch(err => say(explain(err)))
}
// setTimeout: calling the database directly inside this handler makes supabase-js hang.
db.auth.onAuthStateChange((_, session) => setTimeout(showUser, 0, session))

/* Lists */
async function refresh() {
  const [due, sets] = await Promise.all([
    db.from('mistakes').select('question', { count: 'exact', head: true }).lte('due', dayAfter(new Date(), 0)),
    db.from('sets').select('id, title').order('created_at', { ascending: false }).limit(50),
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
      const set = must(await db.from('sets').select('title, terms, questions').eq('id', id).single())
      show(set.title, set.terms, set.questions)
    })
    remove.onclick = () => busy(async () => {
      if (!confirm(`Delete “${title}”?`)) return
      must(await db.from('sets').delete().eq('id', id))
      await refresh()
    })
    li.append(open, remove)
    return li
  }))
}

/* Quiz */
// While a quiz is open, the form and the lists are hidden.
function closeQuiz() {
  $('app').classList.remove('quizzing')
  $('result').hidden = true
  say('')
  scrollTo(0, 0)
}
$('back').onclick = closeQuiz

function show(title, terms, questions, steps = {}) {
  $('result-title').textContent = title
  $('terms').replaceChildren(...terms.flatMap(t => [el('dt', t.term), el('dd', t.meaning)]))
  $('quiz').replaceChildren(...questions.map((q, i) => {
    const box = el('fieldset', '')
    box.append(el('legend', q.question), ...[q.answer, ...q.wrong].sort().map(option => {
      const label = el('label', '', 'option')
      label.append(Object.assign(document.createElement('input'), { type: 'radio', name: i, value: option, required: true }), el('span', option))
      return label
    }))
    return box
  }))
  const bar = el('div', '', 'bar'), count = el('span', '', 'muted')
  const countAnswers = () => { count.textContent = `${$('quiz').querySelectorAll(':checked').length} of ${questions.length} answered` }
  bar.append(count, el('button', 'Check answers', 'primary'))
  $('quiz').append(bar)
  $('quiz').onchange = countAnswers
  countAnswers()
  $('quiz').onsubmit = e => { e.preventDefault(); check(questions, steps) }
  $('app').classList.add('quizzing')
  $('result').hidden = false
  say('')
  $('result-title').focus({ preventScroll: true })
  $('status').scrollIntoView()
}

function check(questions, steps) {
  const form = $('quiz'), answers = new FormData(form), now = new Date()
  const results = questions.map((q, i) => ({ q, correct: answers.get(String(i)) === q.answer }))
  results.forEach(({ q, correct }, i) => {
    const box = form.children[i], proof = el('p', 'In your notes: ', 'proof')
    box.disabled = true
    for (const input of box.querySelectorAll('input')) {
      if (input.value === q.answer) input.parentElement.classList.add('right')
      else if (input.checked) input.parentElement.classList.add('wrong')
    }
    proof.append(el('mark', q.quote))
    box.append(el('p', correct ? 'Correct' : `Wrong. Correct answer: ${q.answer}`, `verdict ${correct ? 'ok' : 'bad'}`), proof)
  })
  const done = Object.assign(el('button', 'Done', 'primary'), { type: 'button', onclick: closeQuiz })
  form.lastChild.replaceWith(done)
  const score = `Score: ${results.filter(r => r.correct).length} of ${results.length}`
  $('result-title').textContent = score
  $('result-title').focus({ preventScroll: true })
  $('status').scrollIntoView()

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

$('review').onclick = () => busy(async () => {
  const rows = must(await db.from('mistakes').select('question, data, step').lte('due', dayAfter(new Date(), 0)).order('due').limit(20))
  if (rows.length) show('Review', [], rows.map(r => r.data), Object.fromEntries(rows.map(r => [r.question, r.step])))
})

/* New quiz */
const MIN = 200, MAX = 4000
function countNotes() {
  const n = $('notes').value.trim().length
  $('count').textContent = `${n} of ${MAX}` + (n > MAX ? `, delete ${n - MAX}` : n && n < MIN ? `, add ${MIN - n} more` : '')
  $('count').classList.toggle('bad', n > MAX)
}
function setNotes(text) { $('notes').value = text; countNotes() }
$('notes').oninput = countNotes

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
    const { text } = await api('file', body, pdf ? 'application/pdf' : 'image/jpeg')
    setNotes([$('notes').value.trim(), text].filter(Boolean).join('\n\n'))
  }
  const n = $('notes').value.trim().length
  if (files.length) say(n > MAX ? `Your notes are too long. Delete ${plural(n - MAX, 'character')} you do not need.` : 'Check the text, fix any mistakes and press “Make a quiz”')
})

$('make').onclick = () => busy(async () => {
  const notes = $('notes').value.trim()
  if (notes.length < MIN) throw new Say(`Your notes need at least ${MIN} characters.`)
  if (notes.length > MAX) throw new Say(`Your notes are too long. Delete ${plural(notes.length - MAX, 'character')} you do not need.`)
  say('Making your quiz, this can take up to a minute…')
  const { terms, questions } = await api('quiz', JSON.stringify({ notes }))
  if (!questions.length) throw new Say('AI could not write reliable questions. Try again.')
  const line = notes.split('\n')[0]
  const title = line.length > 80 ? line.slice(0, 79).replace(/\s+\S*$/, '') + '…' : line
  show(title, terms, questions)
  must(await db.from('sets').insert({ title, notes, terms, questions }))
  setNotes('')
  await refresh()
})
