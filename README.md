# Study Helper

AI hides mistakes in a student's own notes, and the student has to catch them. Take a photo of the page, upload a PDF or paste text.

- **Spot the mistake:** AI changes up to 5 facts in the notes. The student marks the wrong lines, and the code compares them with the original page. Missed mistakes go to review.
- **Quiz:** AI writes the terms and questions. A question is shown only if its quote appears word for word in the notes.
- Choose 5 to 20 questions, then add more to the same quiz, up to 100.
- **Trick a friend:** change a few facts in your own notes and send a link. Your friend looks for them without an account, and you see the score. The answers stay in the database until the friend checks their marks. Links stop working after 7 days.
- **Learn by grade:** 38 topics for grades 6 to 12 in math and science. Each has a three-step lesson with questions and a quiz. They are stored in the page, so learning uses no AI requests.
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

## School topics

US states choose their own standards. The topic list follows two sets that many states use: the Common Core State Standards (math) and the Next Generation Science Standards. The lessons in `docs/lessons.mjs` and the questions in `docs/topics.mjs` are our own, were written with AI and are not official.

Common Core State Standards © Copyright 2010. National Governors Association Center for Best Practices and Council of Chief State School Officers. All rights reserved. Next Generation Science Standards is a registered trademark of WestEd. Neither WestEd nor the lead states and partners that developed the standards were involved in making this product, and they do not endorse it.

## Use of AI

The code and design were made with Claude Code. Design workflow: the `design-stack` skill, direction and rules from `unslop` (by Damir Sokolovsky, @heydamir, CC BY 4.0), checked with the `hallmark` linter. The card box on the start page runs on [`@lucasmarkes/hairline`](https://www.npmjs.com/package/@lucasmarkes/hairline) (MIT, `docs/figure/LICENSE`). Firecrawl writes the quizzes and reads text from photos.
