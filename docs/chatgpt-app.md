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
- Widget: `ui://widget/levlprep-practice-v2.html` (v1 still served) (`text/html;profile=mcp-app`), MCP Apps bridge with a
  `window.openai` fallback. One question at a time, select then Check, every option's explanation, end screen with
  the three links. MathML (calculus, precalculus) renders natively; table and text stimuli are kept as simple HTML.
- Daily limit: 15 questions per ChatGPT user per day when ChatGPT sends `openai/subject`, counted in the edge cache
  (approximate, nothing stored). Without a subject id there is no count.
- Courses: every live course, Genetics included since 1.4.0. A new course needs its key and words in `APP_COURSE_KEYS`
  and `APP_COURSE_WORDS` (a test compares them with the built data).
- Data: `scripts/build-chatgpt-app.mjs` writes `_app/topics.json` and `_app/q/<course>.json` into
  `.deploy/vault/_app` in the deploy workflow (the API Worker's private assets; the vault route only serves lesson
  pages). 2026-12-14: 1,203 topics, 12,446 questions. Left out: questions needing a figure or picture, non single
  choice types, and text with markup a card cannot show.

## Status

- [x] Server, card, data build, deploy step (1.0.0, merged 2026-12-13)
- [x] Added to the owner's ChatGPT as a custom app; card works in real ChatGPT
- [x] Submitted to the ChatGPT directory 2026-12-14 (draft plugin_asdk_app_6b1f852f5dd4819187fe9a386dd1c7f5,
      domain verified with `/.well-known/openai-apps-challenge` on api.levlprep.com, first demo video unlisted on the
      LevlPrep channel: https://youtu.be/lphF0D9M-Q4, package in `docs/chatgpt-app/levlprep-plugin.zip`)
- [x] 1.1.0 (2026-12-14): every gap in `docs/chatgpt-app-gaps.md` marked fixed. 19,037 questions (was 12,446): NREMT
      chapters joined to exam areas, select all and number questions, drawn graphs, math in tables. Better search
      (synonyms, accents, rare words weigh more), no repeats, difficulty from the request, score back to the chat,
      hint, Ask about this question, retry misses, keyboard, video and Quick Answer in notes, PostHog counts
      (`app_connect`, `app_search`, `app_notes`, `app_practice`, `app_practice_limit`), an MCP session id per
      connection for clients without a user id (Claude). Tests: `scripts/test/chatgpt-app.test.mjs`.
- [x] 1.2.0 (2026-12-14): ordering, predict and typed-expression questions in the card (20,208 shown, 337 A&P
      picture questions more behind the flag), an "about the exam" topic per course, graders served with the card.
- [x] 2026-12-14: OpenAI rejected 1.0.0 under guideline 1.1a (not enough beyond what ChatGPT does natively).
- [x] 1.3.0 (2026-12-14, owner chose memory plus a new listing): LevlPrep remembers each student's answers across
      chats in Supabase `app_progress` (`scripts/sql/migrations/2026-12a-app-progress.sql`, applied): the card saves
      each checked answer through the hidden `record_results` tool with a signed token, `study_plan` shows accuracy
      per topic, weakest topics, misses waiting and the next topic on the path, `practice_questions` mode review
      brings back missed questions, and new sets skip anything already answered. ChatGPT's anonymous user id makes
      it last across chats; clients without one (Claude) keep it per connection. Resubmitted with a new listing,
      test cases and a new demo video (unlisted: https://youtu.be/wgjgMac-Fjk).
- [x] OpenAI approved 1.3.0 (seen 2026-12-25: "Version 1.3.0, Ready to publish"). Approval does not publish: someone
      presses Publish in the portal. Publish 1.3.0 BEFORE merging 1.4.0, so what goes live is what was reviewed.
- [x] 1.4.0 (live 2026-12-25, #306): `CHATGPT_APP_V2 = "on"` (difficulty, question_ids, More questions), Genetics
      (1,205 questions), 696 questions with italics or subscripts that the data build used to drop (495 Genetics, 139
      AP Chem, 47 AP Bio and others), pedigrees and lined-up DNA sequences drawn right, the picture pin hides the
      label under it. The card has a new address (`...-v2.html`); the approved one is still served.
- [x] 1.3.0 published, and OpenAI's scan took the 1.4.0 tools on 2026-12-26 with 0 findings (portal, MCP tab, seen
      2027-01-02). `CHATGPT_APP_PICS = "on"` since 2027-01-02: the 337 A&P picture questions show in the card.
- [ ] Later (docs/chatgpt-app-gaps.md): picture questions, typed expressions, ordering items, sign-in, teacher
      "Assign this set", Claude directory listing (needs carousel screenshots).
- [x] Privacy page: the app paragraph covers ChatGPT and Claude, the hashed id, the seen list and the counts.

How updates reach ChatGPT once published (developers.openai.com/plugins/deploy/submission): OpenAI scans the server
daily. A tool change that passes its checks goes live by itself; a flagged one is held and the approved version of that
tool stays. A new zip and review are needed only for the listing text and the skill. The listing still says 12 AP
courses without Genetics: add it with the next zip.

## Test prompts for review

1. "Quiz me on SN1 reactions with LevlPrep." expects practice_questions, Organic Chemistry, SN1.
2. "Explain the primary assessment for the NREMT." expects get_notes on NREMT Primary Assessment.
3. "Give me 3 AP Bio questions on cellular respiration." expects the card with 3 questions.
4. "Practice derivatives of ln x for AP Calc." expects the card with math.
5. "What LevlPrep topics cover supply and demand?" expects search_topics with Macro and Micro topics.
