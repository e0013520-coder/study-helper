import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanReply, cleanSpot, goodQuestion, inNotes, mistakesFor, splitLines } from './supabase/functions/api/quiz.mjs'
import { handle } from './supabase/functions/api/handler.mjs'
import { dayAfter, nextReview } from './docs/schedule.mjs'
import { topics } from './docs/topics.mjs'
import { lessons } from './docs/lessons.mjs'
import { applyEdits, splitLines as splitInPage } from './docs/lines.mjs'

const notes = 'Фотосинтез идёт\nв хлоропластах. При этом выделяется кислород.'
const q = { question: 'Где идёт фотосинтез?', answer: 'В хлоропластах', wrong: ['В ядре', 'В корне', 'В вакуоли'], quote: 'фотосинтез идет в хлоропластах' }

test('вопрос с цитатой из конспекта проходит', () => assert.ok(goodQuestion(q, notes)))
test('выдуманная и пустая цитата не проходят', () => {
  assert.ok(!goodQuestion({ ...q, quote: 'фотосинтез идёт в митохондриях' }, notes))
  assert.ok(!goodQuestion({ ...q, quote: '' }, notes))
})
test('цитата: два слова мало, три достаточно', () => {
  assert.ok(!inNotes('выделяется кислород', notes))
  assert.ok(inNotes('этом выделяется кислород', notes))
})
test('пустые и повторяющиеся ответы не проходят', () => {
  assert.ok(!goodQuestion({ ...q, answer: ' ' }, notes))
  assert.ok(!goodQuestion({ ...q, wrong: ['', 'В корне', 'В ядре'] }, notes))
  assert.ok(!goodQuestion({ ...q, wrong: ['в хлоропластах', 'В корне', 'В ядре'] }, notes))
})
test('ответ ИИ: повторы и мусор убираются', () => {
  assert.equal(cleanReply({ questions: [q, { ...q, answer: 'В листьях' }, null, {}], terms: [null, {}] }, notes).questions.length, 1)
  assert.deepEqual(cleanReply(undefined, notes), { terms: [], questions: [] })
  assert.equal(cleanReply({ questions: [q] }, notes, ['ГДЕ идет  фотосинтез?']).questions.length, 0)
})

test('найди ошибку: предложения и проверка ответа ИИ', () => {
  const text = 'Клетка\nФотосинтез идёт в хлоропластах при 25.5 градусах. Ядро хранит ДНК клетки!\n\nРибосомы делают белки. Вода нужна всем клеткам.'
  const lines = splitLines(text)
  assert.equal(lines.join(''), text)
  assert.equal(lines.length, 5)
  assert.equal(mistakesFor(lines), 2) // заголовок не считается
  assert.equal(mistakesFor(lines.slice(0, 4)), 0)
  assert.equal(mistakesFor(Array(40).fill('Ядро хранит ДНК клетки. ')), 5)
  const m = { n: 4, changed: 'Рибосомы делают жиры.', question: 'Что делают рибосомы?', answer: 'Белки', wrong: ['Жиры', 'Воду', 'ДНК'] }
  assert.deepEqual(cleanSpot({ mistakes: [m, m] }, lines),
    [{ n: 3, changed: m.changed, q: { question: m.question, quote: 'Рибосомы делают белки.', answer: 'Белки', wrong: m.wrong } }])
  for (const bad of [{ n: 0 }, { n: 9 }, { n: 1 }, { changed: 'рибосомы  делают белки' }, { changed: 'Совсем другой текст про погоду' }, { changed: '' }, { changed: 'Рибосомы делают белки кроме воды.' }, { answer: 'Жиры' }, { wrong: [] }])
    assert.equal(cleanSpot({ mistakes: [{ ...m, ...bad }] }, lines).length, 0, JSON.stringify(bad))
  assert.deepEqual(cleanSpot(undefined, lines), [])
})

test('школьные темы: у каждого вопроса 4 разных ответа и объяснение', () => {
  const all = topics.flatMap(t => t.questions)
  for (const t of topics) assert.equal(t.questions.length, 6, t.code)
  for (const { question, answer, wrong, why } of all) {
    assert.ok([question, answer, ...wrong, why].every(s => s?.trim()), question)
    assert.equal(new Set([answer, ...wrong]).size, 4, question)
    assert.ok(question.length <= 500)
  }
  assert.equal(new Set(all.map(q => q.question)).size, all.length) // в базе ошибка хранится по тексту вопроса
  for (const grade of ['6', '7', '8', '9–12']) for (const subject of ['Math', 'Science'])
    assert.ok(topics.some(t => t.subject === subject && t.grades.includes(grade)), grade + subject)
})

test('уроки: есть у каждой темы, в каждом шаге всё заполнено', () => {
  assert.deepEqual(Object.keys(lessons).sort(), topics.map(t => t.code).sort())
  for (const { text, question, answer, wrong, why } of Object.values(lessons).flat()) {
    assert.ok([text, question, answer, ...wrong, why].every(s => s?.trim()), question)
    assert.equal(new Set([answer, ...wrong]).size, 3, question)
  }
})

test('обмани друга: правки попадают в текст, а пустые и прежние не считаются', () => {
  const notes = 'Cells\nThe nucleus stores DNA. Mitochondria release energy.\n\nPlants have a cell wall.'
  const lines = splitInPage(notes)
  assert.deepEqual(lines, splitLines(notes)) // страница и сервер делят конспект одинаково
  const { lines: shown, answers } = applyEdits(lines, ['Cells', ' The nucleus  stores fat. ', '', 'Plants have a cell wall.'])
  assert.deepEqual(answers, [{ n: 1, was: 'The nucleus stores DNA.' }])
  assert.equal(shown.join(''), notes.replace('DNA', 'fat'))
})

test('повторение через 1, 3 и 7 дней', () => {
  const now = new Date(2026, 11, 30, 0, 30)
  assert.equal(dayAfter(now, 0), '2026-12-30')
  assert.deepEqual(nextReview(0, false, now), { step: 0, due: '2026-12-31' })
  assert.deepEqual(nextReview(0, true, now), { step: 1, due: '2027-01-02' })
  assert.deepEqual(nextReview(1, true, now), { step: 2, due: '2027-01-06' })
  assert.equal(nextReview(2, true, now), null)
  assert.deepEqual(nextReview(2, false, now), { step: 0, due: '2026-12-31' })
})

test('сервер', async t => {
  const realFetch = globalThis.fetch
  t.after(() => { globalThis.fetch = realFetch })
  const env = { SUPABASE_URL: 'https://db', SUPABASE_SECRET_KEYS: '{"default":"secret"}', FIRECRAWL_API_KEY: 'test' }
  const long = notes + ' Вода и свет <нужны> растению.'.repeat(8)
  let full = '', firecrawl, sent, created
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/auth/v1/user')) return options.headers.Authorization === 'Bearer good' ? Response.json({ id: 'u1' }) : new Response('', { status: 401 })
    if (url.endsWith('/rpc/bump')) return Response.json(!JSON.parse(options.body).k.endsWith(full || '-'))
    if (url.endsWith('/admin/users')) { created = JSON.parse(options.body); return Response.json({}) }
    sent = options.body
    return firecrawl()
  }
  const call = (path, body, { token = 'good', type = 'application/json', method = 'POST' } = {}) =>
    handle(new Request('https://x/functions/v1/api/' + path, { method, body, headers: { 'content-type': type, ...token && { authorization: 'Bearer ' + token } } }), env)
  const status = async (...args) => (await call(...args)).status
  const quiz = JSON.stringify({ notes: long })

  firecrawl = () => { throw new Error('до ИИ дойти не должно') }
  assert.equal(await status('quiz', quiz, { token: '' }), 401)
  assert.equal(await status('quiz', quiz, { token: 'bad' }), 401)
  assert.equal(await status('file', 'x', { token: 'bad', type: 'image/jpeg' }), 401)
  assert.equal(await status('spot', quiz, { token: 'bad' }), 401)
  assert.equal(await status('account', undefined, { token: 'bad', method: 'DELETE' }), 401)
  assert.equal(await status('constructor', '{}'), 404)
  for (const bad of ['{', 'null', JSON.stringify({ notes: 'а'.repeat(199) }), JSON.stringify({ notes: 'а'.repeat(4001) })])
    assert.equal(await status('quiz', bad), 400)
  assert.equal(await status('spot', JSON.stringify({ notes: 'а'.repeat(199) })), 400)
  assert.equal(await status('spot', JSON.stringify({ notes: 'Одно длинное предложение без точки '.repeat(8) })), 400)
  for (const bad of [{ count: 0 }, { count: 21 }, { count: 1.5 }, { count: '5' }, { asked: 'x' }, { asked: [1] }, { asked: Array(100).fill('x') }])
    assert.equal(await status('quiz', JSON.stringify({ notes: long, ...bad })), 400)
  assert.equal(await status('file', 'x', { type: 'text/html' }), 415)
  assert.equal(await status('file', new Uint8Array(10_000_001), { type: 'image/jpeg' }), 413)
  for (full of ['u1', 'ai']) assert.equal(await status('quiz', quiz), 429)
  full = ''

  firecrawl = () => Response.json({ data: { json: { terms: [], questions: [q] } } })
  assert.deepEqual((await (await call('quiz', quiz)).json()).questions, [q])
  assert.match(await sent.get('file').text(), /&lt;нужны>/)
  const many = Array.from({ length: 20 }, (_, i) => ({ ...q, question: `Вопрос ${i}` }))
  firecrawl = () => Response.json({ data: { json: { questions: many } } })
  const more = async (count, asked) => (await (await call('quiz', JSON.stringify({ notes: long, count, asked }))).json()).questions.map(x => x.question)
  assert.deepEqual(await more(2, ['Вопрос 0']), ['Вопрос 1', 'Вопрос 2'])
  assert.equal((await more(20, Array.from({ length: 97 }, (_, i) => `Старый ${i}`))).length, 3) // до 100 и не больше
  assert.match(await sent.get('file').text(), /Старый 96/)
  assert.equal(typeof sent.get('options'), 'string') // файл в этом поле Firecrawl отклоняет
  firecrawl = () => Response.json({ data: { json: { mistakes: [{ n: 4, changed: 'Вода и песок <нужны> растению.', question: 'Что нужно?', answer: 'Свет', wrong: ['Песок', 'Соль', 'Лёд'] }] } } })
  const spot = await (await call('spot', quiz)).json()
  assert.equal(spot.lines.join(''), long)
  assert.equal(spot.mistakes[0].n, 3)
  assert.match(await sent.get('file').text(), /\[4\] Вода и свет &lt;нужны>/)
  firecrawl = () => Response.json({ data: { markdown: '# Тема\n**Клетка** живая' } })
  assert.deepEqual(await (await call('file', 'pdf', { type: 'application/pdf' })).json(), { text: 'Тема\nКлетка живая' })
  assert.equal(sent.get('file').name, 'notes.pdf')
  firecrawl = () => Response.json({ data: { markdown: ' ' } })
  assert.equal(await status('file', 'jpg', { type: 'image/jpeg' }), 422)
  firecrawl = () => new Response('', { status: 402 })
  assert.equal(await status('quiz', quiz), 503)

  assert.equal(await status('signup', JSON.stringify({ login: 'Ученик', password: '12345678' })), 400)
  assert.equal(await status('signup', JSON.stringify({ login: 'pupil', password: '1234567' })), 400)
  assert.equal(await status('signup', JSON.stringify({ login: 'pupil', password: '12345678' })), 200)
  assert.equal(created.email, 'pupil@login.example.com')
})
