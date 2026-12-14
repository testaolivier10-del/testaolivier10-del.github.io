# LevlPrep app inside ChatGPT (owner, 2026-12-13)

Status file. Read this, not the chat history.

## Owner decisions

- Build a LevlPrep app inside ChatGPT (ChatGPT sends the most referred visitors: 47 of 69 in the week to Dec 12).
- The app matches the free site, nothing more: quick answers and notes for any topic, and practice questions with
  every choice explained, up to the site's free 15 a day. Research behind it: OpenAI's app guidelines reject trial
  or demo apps (1.2b), a feature worse than on the website (5.1), advertising pricing or upgrades (1.3, 5.1) and
  selling digital goods (5.1); Khan Academy's and Quizlet's apps give their real content in chat.
- Only on the site: the path, progress and mastery, tools, timed and adaptive exams, later interactive lessons,
  free-response grading. Each card ends with links to the course path, practice and notes, tagged
  `utm_source=chatgpt-app` so PostHog and Umami show these visitors as `src=chatgpt-app`. No pricing or checkout
  links inside ChatGPT.

## How it works

- MCP server: `worker/src/chatgpt-app.js`, routed at `api.levlprep.com/mcp` before the site CORS rules
  (`worker/src/index.js`). Streamable HTTP, stateless, JSON responses; methods initialize, ping, tools/list,
  tools/call, resources/list, resources/templates/list, resources/read.
- Tools (all read-only): `search_topics` {query, course?}, `get_notes` {course, topic}, `practice_questions`
  {course?, topic?, query?, count 1-5} with the widget. Answers go only in the result's `_meta` (the card), never
  in the text or `structuredContent` the model reads.
- Widget: `ui://widget/levlprep-practice-v1.html` (`text/html;profile=mcp-app`), MCP Apps bridge with a
  `window.openai` fallback. One question at a time, select then Check, every option's explanation, end screen with
  the three links. MathML (calculus, precalculus) renders natively; table and text stimuli are kept as simple HTML.
- Daily limit: 15 questions per ChatGPT user per day when ChatGPT sends `openai/subject`, counted in the edge cache
  (approximate, nothing stored). Without a subject id there is no count.
- Data: `scripts/build-chatgpt-app.mjs` writes `_app/topics.json` and `_app/q/<course>.json` into
  `.deploy/vault/_app` in the deploy workflow (the API Worker's private assets; the vault route only serves lesson
  pages). 2026-12-14: 1,203 topics, 12,446 questions. Left out: questions needing a figure or picture, non single
  choice types, and text with markup a card cannot show.

## Status

- [x] Server, widget, data build, deploy step; tested locally (all tools, a bio table question and a calculus
      MathML question clicked through in Chrome)
- [ ] Merged and deployed (owner OK to merge)
- [ ] Owner adds it in ChatGPT as a custom app (Settings, Apps, developer mode, server URL
      `https://api.levlprep.com/mcp`, no auth) and tries it
- [ ] Submission (owner, needs his OpenAI account and verification): name LevlPrep, privacy policy
      https://levlprep.com/privacy.html, test prompts below, screenshots of the card
- [x] Privacy page: one paragraph on the ChatGPT app (what it receives; nothing stored)

## Test prompts for review

1. "Quiz me on SN1 reactions with LevlPrep." expects practice_questions, Organic Chemistry, SN1.
2. "Explain the primary assessment for the NREMT." expects get_notes on NREMT Primary Assessment.
3. "Give me 3 AP Bio questions on cellular respiration." expects the card with 3 questions.
4. "Practice derivatives of ln x for AP Calc." expects the card with math.
5. "What LevlPrep topics cover supply and demand?" expects search_topics with Macro and Micro topics.
