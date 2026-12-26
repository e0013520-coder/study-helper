# Study Helper

AI hides mistakes in a student's own notes, and the student has to catch them. Take a photo of the page, upload a PDF or paste text.

- **Spot the mistake:** AI changes up to 5 facts in the notes. The student marks the wrong lines, and the code compares them with the original page. Missed mistakes go to review.
- **Quiz:** AI writes the terms and questions. A question is shown only if its quote appears word for word in the notes.
- Choose 5 to 20 questions, then add more to the same quiz, up to 100.
- After you answer, you see the line in your notes that the answer comes from.
- Mistakes come back after 1, 3 and 7 days.
- The quiz is in the same language as the notes.

**Try it:** https://e0013520-coder.github.io/study-helper/

## How it works

- `docs/`: the page. Plain HTML, CSS and JavaScript with no build step (GitHub Pages).
- `supabase/functions/api/`: the server. Calls Firecrawl, checks the AI reply and counts daily limits.
- `supabase/migrations/`: the database. Each student can only see their own records.

The Firecrawl key is stored in Supabase secrets as `FIRECRAWL_API_KEY`. It is not in the code.

## Run and test

```
python -m http.server 8123 --directory docs
node --test
```

## Use of AI

The code and design were made with Claude Code. Design workflow: the `design-stack` skill, direction and rules from `unslop` (by Damir Sokolovsky, @heydamir, CC BY 4.0), checked with the `hallmark` linter. The card box on the start page runs on [`@lucasmarkes/hairline`](https://www.npmjs.com/package/@lucasmarkes/hairline) (MIT, `docs/figure/LICENSE`). Firecrawl writes the quizzes and reads text from photos.
