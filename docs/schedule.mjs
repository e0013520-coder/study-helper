const DAYS = [1, 3, 7]

// Дата по часам ученика, а не по UTC: иначе ночью в Казахстане «сегодня» было бы вчерашним.
export const dayAfter = (now, days) => {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}

// step: сколько раз подряд ошибка уже повторена верно. null значит, что вопрос выучен.
export const nextReview = (step, correct, now) => {
  const next = correct ? step + 1 : 0
  return next < DAYS.length ? { step: next, due: dayAfter(now, DAYS[next]) } : null
}
