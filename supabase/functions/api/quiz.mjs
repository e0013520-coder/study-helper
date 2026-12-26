const norm = s => s.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ').trim()
const isText = s => typeof s === 'string' && s.trim() !== ''

// ИИ иногда выдумывает, поэтому оставляем только то, что подтверждено цитатой из конспекта.
export const inNotes = (quote, notes) =>
  isText(quote) && norm(quote).length > 9 && norm(quote).split(' ').length > 2 && norm(notes).includes(norm(quote))

export const goodQuestion = (q, notes) =>
  inNotes(q?.quote, notes) && Array.isArray(q.wrong) && q.wrong.length === 3 &&
  [q.question, q.answer, ...q.wrong].every(isText) && new Set([q.answer, ...q.wrong].map(norm)).size === 4

// Ответу ИИ не доверяем: убираем плохие и повторяющиеся вопросы, лишние поля дальше не идут.
export const cleanReply = (reply, notes) => {
  const seen = new Set()
  const isNew = q => !seen.has(norm(q.question)) && seen.add(norm(q.question))
  const array = x => Array.isArray(x) ? x : []
  return {
    terms: array(reply?.terms).filter(t => inNotes(t?.quote, notes) && isText(t.term) && isText(t.meaning))
      .map(({ term, meaning }) => ({ term, meaning })),
    questions: array(reply?.questions).filter(q => goodQuestion(q, notes) && isNew(q))
      .map(({ question, quote, answer, wrong }) => ({ question, quote, answer, wrong })),
  }
}
