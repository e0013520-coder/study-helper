const norm = s => s.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ').trim()
const isText = s => typeof s === 'string' && s.trim() !== ''

// AI sometimes makes things up, so keep only what a quote from the notes confirms.
export const inNotes = (quote, notes) =>
  isText(quote) && norm(quote).length > 9 && norm(quote).split(' ').length > 2 && norm(notes).includes(norm(quote))

export const goodQuestion = (q, notes) =>
  inNotes(q?.quote, notes) && Array.isArray(q.wrong) && q.wrong.length === 3 &&
  [q.question, q.answer, ...q.wrong].every(isText) && new Set([q.answer, ...q.wrong].map(norm)).size === 4

// Do not trust the AI reply: drop bad and repeated questions and any extra fields.
export const cleanReply = (reply, notes, asked = []) => {
  const seen = new Set(asked.map(norm))
  const isNew = q => !seen.has(norm(q.question)) && seen.add(norm(q.question))
  const array = x => Array.isArray(x) ? x : []
  return {
    terms: array(reply?.terms).filter(t => inNotes(t?.quote, notes) && isText(t.term) && isText(t.meaning))
      .map(({ term, meaning }) => ({ term, meaning })),
    questions: array(reply?.questions).filter(q => goodQuestion(q, notes) && isNew(q))
      .map(({ question, quote, answer, wrong }) => ({ question, quote, answer, wrong })),
  }
}

/* Spot the mistake */
// Every piece keeps its trailing spaces and line breaks, so joining the pieces gives the notes back.
export const splitLines = notes => notes.split(/(?<=[.!?…]["»”)]?\s+)(?=["«“(]?[\p{Lu}\d])|(?<=\n)(?=\S)/u)

// How many mistakes to hide: about every third sentence, but no more than 5. Headings do not count.
export const mistakesFor = lines => {
  const full = lines.filter(line => inNotes(line, line)).length
  return full < 4 ? 0 : Math.min(5, Math.ceil(full / 3))
}

const words = s => norm(s).match(/[\p{L}\p{N}]+/gu) ?? []

// The changed sentence must be different, but still look like the original one.
export const cleanSpot = (reply, lines) => {
  const notes = lines.join(''), used = new Set()
  return (Array.isArray(reply?.mistakes) ? reply.mistakes : []).flatMap(m => {
    const line = lines[m?.n - 1]?.trim()
    if (!line || !isText(m.changed)) return []
    const changed = m.changed.replace(/^\[\d+\]/, '').replace(/\s+/g, ' ').trim()
    const before = words(line), after = words(changed)
    const kept = after.filter(w => before.includes(w)).length
    const q = { question: m.question, quote: line, answer: m.answer, wrong: m.wrong }
    if (after.join(' ') === before.join(' ') || kept < Math.max(before.length, after.length) / 2) return []
    if (after.length > before.length && before.every(w => after.includes(w))) return [] // only added words, no fact was replaced
    if (norm(notes).includes(norm(changed)) || !goodQuestion(q, notes) || used.has(m.n) || used.has(norm(q.question))) return []
    used.add(m.n).add(norm(q.question))
    return [{ n: m.n - 1, changed, q }]
  })
}
