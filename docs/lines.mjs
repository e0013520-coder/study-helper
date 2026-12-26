// The same rule as splitLines on the server (supabase/functions/api/quiz.mjs); test.mjs checks that they agree.
export const splitLines = notes => notes.split(/(?<=[.!?…]["»”)]?\s+)(?=["«“(]?[\p{Lu}\d])|(?<=\n)(?=\S)/u)

// Puts the edited sentences back into the notes. Empty edits do not count.
export function applyEdits(lines, edits) {
  const answers = []
  const shown = lines.map((line, n) => {
    const was = line.trim(), now = edits[n].replace(/\s+/g, ' ').trim()
    if (!now || now === was.replace(/\s+/g, ' ')) return line
    answers.push({ n, was })
    return now + line.slice(line.trimEnd().length)
  })
  return { lines: shown, answers }
}
