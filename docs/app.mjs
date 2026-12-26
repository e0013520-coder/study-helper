import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm'
import { dayAfter, nextReview } from './schedule.mjs'

// Этот ключ публичный: чужие данные закрыты правилами доступа в базе.
const URL_ = 'https://bitdmlutsneuyzqefuag.supabase.co'
const KEY = 'sb_publishable_XMo7HmtLUaKzENGutgP-4g_tj_U5MCm'
const db = createClient(URL_, KEY)

const $ = id => document.getElementById(id)
const el = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls })
const say = text => { $('status').textContent = text }
const plural = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many}`

// Ошибка с понятным ученику текстом. Все остальные показываем как сбой связи.
class Say extends Error {}
const explain = err => { if (!(err instanceof Say)) console.error(err); return err instanceof Say ? err.message : 'Нет связи с сервером. Попробуй ещё раз.' }
const must = ({ data, error }) => { if (error) throw error; return data }

async function api(path, body, type = 'application/json', method = 'POST') {
  const { data: { session } } = await db.auth.getSession()
  const headers = { apikey: KEY, 'Content-Type': type, ...session && { Authorization: `Bearer ${session.access_token}` } }
  const res = await fetch(`${URL_}/functions/v1/api/${path}`, { method, headers, body })
  const data = await res.json()
  if (!res.ok) throw new Say(data.error ?? 'Сервер не справился. Попробуй ещё раз.')
  return data
}

async function busy(work) {
  const controls = [$('file'), $('make'), $('review')]
  controls.forEach(c => { c.disabled = true })
  try { await work() } catch (err) { say(explain(err)) } finally { controls.forEach(c => { c.disabled = false }) }
}

/* Вход */
let signingUp = true
function openAuth(up) {
  signingUp = up
  $('auth-title').textContent = up ? 'Новый аккаунт' : 'Вход'
  $('auth-submit').textContent = up ? 'Создать аккаунт' : 'Войти'
  $('auth-switch').textContent = up ? 'У меня есть аккаунт' : 'Создать аккаунт'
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
    if (error?.code === 'invalid_credentials') throw new Say('Неверный логин или пароль.')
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
  if (!confirm('Удалить аккаунт, все тесты и ошибки? Вернуть их будет нельзя.')) return
  try {
    await api('account', undefined, undefined, 'DELETE')
    await db.auth.signOut({ scope: 'local' })
  } catch (err) { say(explain(err)) }
}

let userId
function showUser(session) {
  const id = session?.user.id ?? null
  if (id === userId) return // при обновлении токена экран не сбрасываем
  userId = id
  $('guest').hidden = $('login-open').hidden = Boolean(id)
  $('app').hidden = $('account').hidden = $('delete-account').hidden = !id
  $('who').textContent = session?.user.email.split('@')[0] ?? ''
  $('result').hidden = $('due').hidden = $('saved').hidden = true
  $('sets').replaceChildren()
  $('notes').value = ''
  say('')
  if (id) refresh().catch(err => say(explain(err)))
}
// setTimeout: внутри этого обработчика нельзя сразу обращаться к базе, supabase-js зависнет.
db.auth.onAuthStateChange((_, session) => setTimeout(showUser, 0, session))

/* Списки */
async function refresh() {
  const [due, sets] = await Promise.all([
    db.from('mistakes').select('question', { count: 'exact', head: true }).lte('due', dayAfter(new Date(), 0)),
    db.from('sets').select('id, title').order('created_at', { ascending: false }).limit(50),
  ])
  must(due)
  $('due').hidden = !due.count
  $('due-text').textContent = `Сегодня повторить: ${plural(due.count, 'вопрос', 'вопроса', 'вопросов')}`
  const rows = must(sets)
  $('saved').hidden = !rows.length
  $('sets').replaceChildren(...rows.map(({ id, title }) => {
    const li = el('li', ''), open = el('button', title, 'quiet open'), remove = el('button', 'Удалить', 'quiet')
    remove.setAttribute('aria-label', `Удалить: ${title}`)
    open.onclick = () => busy(async () => {
      const set = must(await db.from('sets').select('title, terms, questions').eq('id', id).single())
      show(set.title, set.terms, set.questions)
    })
    remove.onclick = () => busy(async () => {
      if (!confirm(`Удалить «${title}»?`)) return
      must(await db.from('sets').delete().eq('id', id))
      await refresh()
    })
    li.append(open, remove)
    return li
  }))
}

/* Тест */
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
  }), el('button', 'Проверить', 'primary'))
  $('quiz').onsubmit = e => { e.preventDefault(); check(questions, steps) }
  $('result').hidden = false
  say('')
  $('result-title').focus({ preventScroll: true })
  $('status').scrollIntoView()
}

function check(questions, steps) {
  const form = $('quiz'), answers = new FormData(form), now = new Date()
  const results = questions.map((q, i) => ({ q, correct: answers.get(String(i)) === q.answer }))
  results.forEach(({ q, correct }, i) => {
    const box = form.children[i], proof = el('p', 'В конспекте: ', 'proof')
    box.disabled = true
    proof.append(el('mark', q.quote))
    box.append(el('p', correct ? 'Верно' : `Неверно. Правильный ответ: ${q.answer}`, `verdict ${correct ? 'ok' : 'bad'}`), proof)
  })
  form.lastChild.remove()
  const score = `Результат: ${results.filter(r => r.correct).length} из ${results.length}`
  $('result-title').textContent = score
  $('result-title').focus({ preventScroll: true })
  $('status').scrollIntoView()

  busy(async () => {
    // Верный ответ двигает только вопросы на повторении, иначе пересдача теста пропускала бы дни.
    const moved = results.filter(({ q, correct }) => !correct || q.question in steps)
      .map(({ q, correct }) => ({ q, next: nextReview(steps[q.question] ?? 0, correct, now) }))
    const keep = moved.filter(m => m.next).map(({ q, next }) => ({ question: q.question, data: q, ...next }))
    const learned = moved.filter(m => !m.next)
    if (keep.length) must(await db.from('mistakes').upsert(keep))
    for (const { q } of learned) must(await db.from('mistakes').delete().eq('question', q.question))
    await refresh()
    const wrong = results.filter(r => !r.correct).length
    say(wrong ? `${plural(wrong, 'ошибка вернётся', 'ошибки вернутся', 'ошибок вернутся')} завтра` : '')
  })
}

$('review').onclick = () => busy(async () => {
  const rows = must(await db.from('mistakes').select('question, data, step').lte('due', dayAfter(new Date(), 0)).order('due').limit(20))
  if (rows.length) show('Повторение', [], rows.map(r => r.data), Object.fromEntries(rows.map(r => [r.question, r.step])))
})

/* Новый тест */
// Перерисовываем фото: оно становится меньше, и из него пропадают место съёмки и другие скрытые данные.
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
    say(`Читаю файл ${i + 1} из ${files.length}…`)
    const pdf = file.type === 'application/pdf'
    let body = file
    if (!pdf) try { body = await toJpeg(file) } catch { throw new Say(`Не получилось открыть «${file.name}». Нужно фото JPG, PNG или PDF.`) }
    const { text } = await api('file', body, pdf ? 'application/pdf' : 'image/jpeg')
    $('notes').value = [$('notes').value.trim(), text].filter(Boolean).join('\n\n')
  }
  const n = $('notes').value.length
  if (files.length) say(n > 4000 ? `Получилось ${n} знаков, а можно 4000. Удали лишнее.` : 'Проверь текст, исправь ошибки и нажми «Составить тест»')
})

$('make').onclick = () => busy(async () => {
  const notes = $('notes').value.trim()
  if (notes.length < 200) throw new Say('Нужен конспект хотя бы на 200 знаков.')
  say('Составляю тест, это может занять до минуты…')
  const { terms, questions } = await api('quiz', JSON.stringify({ notes }))
  if (!questions.length) throw new Say('ИИ не смог составить надёжные вопросы. Попробуй ещё раз.')
  const title = notes.split('\n')[0].slice(0, 80)
  show(title, terms, questions)
  must(await db.from('sets').insert({ title, notes, terms, questions }))
  $('notes').value = ''
  await refresh()
})
