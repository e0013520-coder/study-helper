import { cleanReply } from './quiz.mjs'

const USER_LIMIT = 20 // обращений к ИИ в день на ученика
const TOTAL_LIMIT = 150 // на весь сайт, чтобы никто не потратил все кредиты
const SIGNUP_LIMIT = 200 // новых аккаунтов в день

const str = { type: 'string' }
const list = props => ({ type: 'array', items: { type: 'object', properties: props, required: Object.keys(props) } })
const schema = {
  type: 'object', required: ['terms', 'questions'],
  properties: {
    terms: list({ term: str, meaning: str, quote: str }),
    questions: list({ question: str, quote: str, answer: str, wrong: { type: 'array', items: str } }),
  },
}
const prompt = `Ты учитель. По конспекту ученика составь на русском языке 5 терминов с простыми объяснениями и 6 разных вопросов для теста.
Используй только факты из конспекта. quote: точная копия предложения из конспекта, где есть ответ.
answer: короткий верный ответ. wrong: ровно три правдоподобных, но точно неверных ответа.`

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
  if (!Authorization) throw fail(401, 'Сначала войди в аккаунт.')
  const res = await supabase(env, '/auth/v1/user', { headers: { Authorization } })
  if (!res.ok) throw fail(401, 'Войди в аккаунт ещё раз.')
  return (await res.json()).id
}

async function spend(env, key, max, message) {
  const day = new Date().toISOString().slice(0, 10)
  const res = await supabase(env, '/rest/v1/rpc/bump', { method: 'POST', body: JSON.stringify({ k: `${day}:${key}`, max_n: max }) })
  if (!res.ok) throw new Error(`bump ${res.status}: ${await res.text()}`)
  if (!await res.json()) throw fail(429, message)
}

async function spendAI(env, userId) {
  await spend(env, userId, USER_LIMIT, 'На сегодня лимит закончился. Повтори старые тесты, а новые сделай завтра.')
  await spend(env, 'ai', TOTAL_LIMIT, 'Сегодня сайтом пользовались слишком много. Новые тесты будут завтра.')
}

async function readBody(req, limit) {
  const chunks = []
  let size = 0
  for await (const chunk of req.body ?? []) {
    if ((size += chunk.length) > limit) throw fail(413, 'Слишком большой файл или текст.')
    chunks.push(chunk)
  }
  return new Blob(chunks)
}

async function readJson(req) {
  try { return JSON.parse(await (await readBody(req, 50_000)).text()) ?? {} } catch (err) { throw err.status ? err : fail(400, 'Неверный запрос.') }
}

async function parse(env, file, name, formats) {
  const body = new FormData()
  body.append('file', file, name)
  body.append('options', JSON.stringify({ formats, onlyMainContent: false, timeout: 60_000, parsers: [{ type: 'pdf', maxPages: 5 }, 'image'] }))
  const res = await fetch('https://api.firecrawl.dev/v2/parse', {
    method: 'POST', body, headers: { Authorization: `Bearer ${env.FIRECRAWL_API_KEY}` }, signal: AbortSignal.timeout(70_000),
  })
  if (res.status === 402 || res.status === 429) throw fail(503, 'Лимит ИИ закончился. Попробуй позже.')
  if (!res.ok) throw new Error(`Firecrawl ${res.status}: ${(await res.text()).slice(0, 300)}`)
  return (await res.json()).data
}

async function signup(req, env) {
  const { login, password } = await readJson(req)
  if (typeof login !== 'string' || !/^[a-z0-9_]{3,20}$/.test(login)) throw fail(400, 'Логин: от 3 до 20 знаков, только маленькие английские буквы, цифры и _.')
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) throw fail(400, 'Пароль: от 8 до 72 знаков.')
  await spend(env, 'signup', SIGNUP_LIMIT, 'Сегодня слишком много новых аккаунтов. Попробуй завтра.')
  // Почту у школьников не просим, а Supabase без неё не умеет, поэтому подставляем несуществующую.
  const res = await supabase(env, '/auth/v1/admin/users', {
    method: 'POST', body: JSON.stringify({ email: `${login}@login.example.com`, password, email_confirm: true }),
  })
  if (res.ok) return {}
  const error = await res.json()
  if (error.error_code === 'email_exists') throw fail(409, 'Такой логин уже занят.')
  if (error.error_code === 'weak_password') throw fail(400, 'Пароль слишком простой. Придумай другой.')
  throw new Error(`signup ${res.status}: ${JSON.stringify(error)}`)
}

async function makeQuiz(req, env) {
  const userId = await getUserId(req, env)
  const { notes } = await readJson(req)
  if (typeof notes !== 'string' || notes.trim().length < 200 || notes.length > 4000) throw fail(400, 'Нужен конспект от 200 до 4000 знаков.')
  await spendAI(env, userId)
  const html = `<!DOCTYPE html><meta charset="utf-8"><pre>${notes.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</pre>`
  const data = await parse(env, new Blob([html], { type: 'text/html' }), 'notes.html', [{ type: 'json', schema, prompt }])
  return cleanReply(data?.json, notes)
}

async function readFile(req, env) {
  const userId = await getUserId(req, env)
  const type = req.headers.get('content-type')
  const name = { 'image/jpeg': 'notes.jpg', 'application/pdf': 'notes.pdf' }[type]
  if (!name) throw fail(415, 'Нужно фото или PDF.')
  const file = new Blob([await readBody(req, 10_000_000)], { type })
  await spendAI(env, userId)
  const data = await parse(env, file, name, [{ type: 'markdown', includeLinks: false, includeImages: false }])
  const text = (data?.markdown ?? '').replace(/^#+ |\*\*/gm, '').trim()
  if (!text) throw fail(422, 'Текст не нашёлся. Сними ближе и при хорошем свете.')
  return { text }
}

async function deleteAccount(req, env) {
  const res = await supabase(env, `/auth/v1/admin/users/${await getUserId(req, env)}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(`delete ${res.status}: ${await res.text()}`)
  return {}
}

const routes = { 'POST signup': signup, 'POST quiz': makeQuiz, 'POST file': readFile, 'DELETE account': deleteAccount }

export async function handle(req, env) {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })
  const json = (status, data) => Response.json(data, { status, headers: cors })
  try {
    const key = `${req.method} ${new URL(req.url).pathname.split('/').pop()}`
    if (!Object.hasOwn(routes, key)) throw fail(404, 'Не найдено.')
    return json(200, await routes[key](req, env))
  } catch (err) {
    if (!err.status) console.error(err)
    return json(err.status ?? 502, { error: err.status ? err.message : 'Сервер не справился. Попробуй ещё раз.' })
  }
}
