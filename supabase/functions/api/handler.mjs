import { cleanReply, cleanSpot, mistakesFor, splitLines } from './quiz.mjs'

const USER_LIMIT = 20 // AI requests per student per day
const TOTAL_LIMIT = 150 // for the whole site, so nobody can use up all credits
const MAX_BATCH = 20 // questions per request: more does not fit in the time limit
const MAX_QUESTIONS = 100 // per quiz
const SIGNUP_LIMIT = 200 // new accounts per day

const str = { type: 'string' }
const list = props => ({ type: 'array', items: { type: 'object', properties: props, required: Object.keys(props) } })
const terms = list({ term: str, meaning: str, quote: str })
const questions = list({ question: str, quote: str, answer: str, wrong: { type: 'array', items: str } })
const object = properties => ({ type: 'object', required: Object.keys(properties), properties })
const prompt = (count, more) => `You are a teacher. From the student's notes, write ${more ? '' : '5 terms with simple explanations and '}${count} different quiz questions.
Write everything in the same language as the notes. Use only facts from the notes. quote: an exact copy of the sentence from the notes that contains the answer.
answer: a short correct answer. The question must not give the answer away. wrong: exactly three believable but clearly incorrect answers.${more ? '\nThe page ends with a list of questions the student already has. Do not repeat or rephrase them: ask about other facts and details.' : ''}`

const spotSchema = object({ mistakes: list({ n: { type: 'integer' }, changed: str, question: str, answer: str, wrong: { type: 'array', items: str } }) })
const spotPrompt = count => `You are a teacher making a "spot the mistake" game. The page shows numbered sentences from a student's notes. Choose ${count} sentences with important facts from different parts of the notes.
n: the number of the sentence. changed: the same sentence with exactly one fact made false: another term, number, date, name or place, or cause and effect swapped. Copy all other words exactly, without the number. The new sentence must be clearly false, not a synonym or a rewording, and must look as believable as the others.
question: a short question about the changed fact, clear without seeing the sentence. answer: the short correct answer from the original sentence. wrong: exactly three believable but incorrect answers, the first one is the false fact you used.
Write everything in the same language as the notes.`

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, DELETE',
}
const fail = (status, message) => Object.assign(new Error(message), { status })

function supabase(env, path, options = {}) {
  return fetch(env.SUPABASE_URL + path, {
    ...options, headers: { apikey: JSON.parse(env.SUPABASE_SECRET_KEYS).default, 'Content-Type': 'application/json', ...options.headers },
  })
}

async function getUserId(req, env) {
  const Authorization = req.headers.get('authorization')
  if (!Authorization) throw fail(401, 'Log in first.')
  const res = await supabase(env, '/auth/v1/user', { headers: { Authorization } })
  if (!res.ok) throw fail(401, 'Please log in again.')
  return (await res.json()).id
}

async function spend(env, key, max, message) {
  const day = new Date().toISOString().slice(0, 10)
  const res = await supabase(env, '/rest/v1/rpc/bump', { method: 'POST', body: JSON.stringify({ k: `${day}:${key}`, max_n: max }) })
  if (!res.ok) throw new Error(`bump ${res.status}: ${await res.text()}`)
  if (!await res.json()) throw fail(429, message)
}

async function spendAI(env, userId) {
  await spend(env, userId, USER_LIMIT, 'You have reached today\'s limit. Review your old quizzes and make new ones tomorrow.')
  await spend(env, 'ai', TOTAL_LIMIT, 'The site is very busy today. You can make new quizzes tomorrow.')
}

async function readBody(req, limit) {
  const chunks = []
  let size = 0
  for await (const chunk of req.body ?? []) {
    if ((size += chunk.length) > limit) throw fail(413, 'The file or text is too large.')
    chunks.push(chunk)
  }
  return new Blob(chunks)
}

async function readJson(req) {
  try { return JSON.parse(await (await readBody(req, 150_000)).text()) ?? {} } catch (err) { throw err.status ? err : fail(400, 'Bad request.') }
}

async function parse(env, file, name, formats) {
  const body = new FormData()
  body.append('file', file, name)
  body.append('options', JSON.stringify({ formats, onlyMainContent: false, timeout: 60_000, parsers: [{ type: 'pdf', maxPages: 5 }, 'image'] }))
  const res = await fetch('https://api.firecrawl.dev/v2/parse', {
    method: 'POST', body, headers: { Authorization: `Bearer ${env.FIRECRAWL_API_KEY}` }, signal: AbortSignal.timeout(70_000),
  })
  if (res.status === 402 || res.status === 429) throw fail(503, 'The AI limit has run out. Try again later.')
  if (!res.ok) throw new Error(`Firecrawl ${res.status}: ${(await res.text()).slice(0, 300)}`)
  return (await res.json()).data
}

async function signup(req, env) {
  const { login, password } = await readJson(req)
  if (typeof login !== 'string' || !/^[a-z0-9_]{3,20}$/.test(login)) throw fail(400, 'Username: 3 to 20 characters, only lowercase English letters, digits and _.')
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) throw fail(400, 'Password: 8 to 72 characters.')
  await spend(env, 'signup', SIGNUP_LIMIT, 'Too many new accounts today. Try again tomorrow.')
  // We do not ask students for an email, but Supabase needs one, so use an address that does not exist.
  const res = await supabase(env, '/auth/v1/admin/users', {
    method: 'POST', body: JSON.stringify({ email: `${login}@login.example.com`, password, email_confirm: true }),
  })
  if (res.ok) return {}
  const error = await res.json()
  if (error.error_code === 'email_exists') throw fail(409, 'This username is taken.')
  if (error.error_code === 'weak_password') throw fail(400, 'This password is too simple. Choose another one.')
  throw new Error(`signup ${res.status}: ${JSON.stringify(error)}`)
}

const checkNotes = notes => {
  if (typeof notes !== 'string' || notes.trim().length < 200 || notes.length > 4000) throw fail(400, 'Your notes must be 200 to 4000 characters long.')
}
const pre = text => `<pre>${text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</pre>`
const askAI = async (env, body, schema, prompt) =>
  (await parse(env, new Blob([`<!DOCTYPE html><meta charset="utf-8">${body}`], { type: 'text/html' }), 'notes.html', [{ type: 'json', schema, prompt }]))?.json

async function makeQuiz(req, env) {
  const userId = await getUserId(req, env)
  const { notes, count = 10, asked = [] } = await readJson(req)
  checkNotes(notes)
  if (!Number.isInteger(count) || count < 1 || count > MAX_BATCH) throw fail(400, `Choose from 1 to ${MAX_BATCH} questions.`)
  if (!Array.isArray(asked) || !asked.every(q => typeof q === 'string' && q.length <= 500)) throw fail(400, 'Bad request.')
  if (asked.length >= MAX_QUESTIONS) throw fail(400, `A quiz can have up to ${MAX_QUESTIONS} questions.`)
  await spendAI(env, userId)
  const more = asked.length > 0, wanted = Math.min(count, MAX_QUESTIONS - asked.length)
  const body = `${pre(notes)}${more ? `<h2>Questions the student already has</h2>${pre(asked.join('\n'))}` : ''}`
  const reply = cleanReply(await askAI(env, body, object(more ? { questions } : { terms, questions }), prompt(wanted, more)), notes, asked)
  return { ...reply, questions: reply.questions.slice(0, wanted) }
}

async function hideMistakes(req, env) {
  const userId = await getUserId(req, env)
  const { notes } = await readJson(req)
  checkNotes(notes)
  const lines = splitLines(notes), count = mistakesFor(lines)
  if (!count) throw fail(400, 'This game needs at least 4 full sentences in your notes.')
  await spendAI(env, userId)
  const reply = await askAI(env, pre(lines.map((line, i) => `[${i + 1}] ${line.trim()}`).join('\n')), spotSchema, spotPrompt(count + 2)) // two spare ones, because the check drops some
  return { lines, mistakes: cleanSpot(reply, lines).slice(0, count) }
}

async function readFile(req, env) {
  const userId = await getUserId(req, env)
  const type = req.headers.get('content-type')
  const name = { 'image/jpeg': 'notes.jpg', 'application/pdf': 'notes.pdf' }[type]
  if (!name) throw fail(415, 'Use a photo or a PDF.')
  const file = new Blob([await readBody(req, 10_000_000)], { type })
  await spendAI(env, userId)
  const data = await parse(env, file, name, [{ type: 'markdown', includeLinks: false, includeImages: false }])
  const text = (data?.markdown ?? '').replace(/^#+ |\*\*/gm, '').trim()
  if (!text) throw fail(422, 'No text found. Take the photo closer and in good light.')
  return { text }
}

async function deleteAccount(req, env) {
  const res = await supabase(env, `/auth/v1/admin/users/${await getUserId(req, env)}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(`delete ${res.status}: ${await res.text()}`)
  return {}
}

const routes = { 'POST signup': signup, 'POST quiz': makeQuiz, 'POST spot': hideMistakes, 'POST file': readFile, 'DELETE account': deleteAccount }

export async function handle(req, env) {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })
  const json = (status, data) => Response.json(data, { status, headers: cors })
  try {
    const key = `${req.method} ${new URL(req.url).pathname.split('/').pop()}`
    if (!Object.hasOwn(routes, key)) throw fail(404, 'Not found.')
    return json(200, await routes[key](req, env))
  } catch (err) {
    if (!err.status) console.error(err)
    return json(err.status ?? 502, { error: err.status ? err.message : 'Something went wrong on the server. Try again.' })
  }
}
