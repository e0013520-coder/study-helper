const DAYS = [1, 3, 7]

// The student's local date, not UTC: at night in Kazakhstan UTC would still say yesterday.
export const dayAfter = (now, days) => {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}

// step: how many reviews in a row were correct. null means the question is learned.
export const nextReview = (step, correct, now) => {
  const next = correct ? step + 1 : 0
  return next < DAYS.length ? { step: next, due: dayAfter(now, DAYS[next]) } : null
}
