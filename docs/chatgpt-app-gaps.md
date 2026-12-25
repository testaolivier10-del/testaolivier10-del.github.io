# ChatGPT and Claude app: gap audit (2026-12-14)

Audit of `worker/src/chatgpt-app.js` and `scripts/build-chatgpt-app.mjs` after the first directory submission. Every
line is a real finding from reading the code, counting the data or running searches; none is padding. Status: **fixed**
(live after merge), **flag** (built, switched on with `CHATGPT_APP_V2 = "on"` in `worker/wrangler.toml` once OpenAI
approves, because it changes the tool list or schemas that were reviewed), **later** (not built, reason given).

## Content coverage
1. fixed: NREMT practice missing on 37 of 58 topics. Questions use 21 exam areas, notes use 40 chapters; nothing joined them.
2. fixed: NREMT exam areas had no notes text (18 topics with an empty summary and a link to the course home).
3. fixed: A&P "vignette", "error" and "missing" items (single choice, 892 questions) were skipped.
4. fixed: ochem true/false items (363) were skipped.
5. fixed: "select all" items skipped in every course (NREMT 63, A&P 208, AP courses about 550).
6. fixed: numeric-answer items skipped (AP courses about 3,100; most of Calc AB, BC, Precalc, Physics).
7. fixed (1.2.0): typed-expression items (Calc AB, BC, Precalc, 382) graded in the card by the site's own graders (calc-expr.js, pcalc-expr.js), with the common-mistake notes.
8. fixed (1.2.0): ordering (393, NREMT and AP and A&P) and predict items (396) have card controls. Still later: drag, table, graph, matrix and model items (the site's own tools do these).
9. flag (1.2.0): A&P picture questions (337, the pinned-label kind) built, with covers and the pin; shown when CHATGPT_APP_PICS is on (after the 1.4.0 scan) because the card must load images from levlprep.com (a CSP change OpenAI reviews). Drawn graphs (inline SVG) were already in.
10. fixed: questions with stray spacing from stripped tags ("prefix , the part").

## Search
11. fixed: no synonyms ("Krebs cycle", "citric acid cycle", "CPR", "childbirth", "stroke" missed or went wrong).
12. fixed: accents not folded ("Le Chatelier" matched NREMT Legal Issues).
13. fixed: loose prefix matching ("conditioning" matched chemistry "conditions").
14. fixed: every word weighed the same, so common words ("test", "cycle") beat rare ones ("hypothesis").
15. fixed: phrase matches got no bonus ("supply and demand" ranked below "factor supply").
16. fixed: a topic named in several courses ("mitosis") gave one course with no hint that others exist.
17. fixed: practice by query picked a topic with questions even when a much better match had none, silently.

## Practice behavior
18. fixed: the same questions came back across sessions (random pick, no memory).
19. fixed: no daily limit and no memory of seen questions without ChatGPT's user id (Claude). The server now gives each connection an MCP session id and keys both on a hash of it. (The banks are public on the site anyway, so this is about fairness, not secrecy.)
20. fixed: no difficulty choice ("hard SN2 questions" ignored "hard").
21. fixed: questions came in random difficulty order instead of easier first.
22. fixed: two questions sharing one data table could appear in one set.
23. fixed: asking for 5 when a topic has 3 gave 3 with no word why.
24. fixed: questions with an explanation for every option were not preferred.
25. fixed (1.4.0): no way to ask for "the ones I missed" or a mixed review (needs a new tool option).
26. fixed (1.4.0): no difficulty option in the tool schema (the query-word reading in 20 covers it until then).

## The card
27. fixed: the chat never learned the score or which questions were missed ("explain the one I missed" failed).
28. fixed: no "Ask about this question" button.
29. fixed: no hint before answering.
30. fixed: no "Retry the ones I missed" at the end.
31. fixed: no keyboard answering (1 to 6, Enter).
32. fixed: result not announced to screen readers; focus lost after Check.
33. fixed: no progress bar.
34. fixed: height not updated when the window resized or MathML finished drawing.
35. fixed: end screen said "Save your progress on a study path", but nothing from the card is saved there.
36. fixed: "Keep practicing" opened the course's practice home, not this topic's practice.
37. fixed: "study path" link went to the course home, not path.html.
38. fixed: no video link when the topic has a LevlPrep video.
39. fixed: no "report a problem with this question" link.
40. fixed (1.4.0): no "More questions" button in the card (needs the card to call the tool, a tool metadata change).

## Notes answers
41. fixed: no Quick Answer text used (docs/quick-answers.json).
42. fixed: no video link (docs/videos.json).
43. fixed: no related topics to study next.
44. fixed: no direct practice link for the topic.
45. fixed (1.2.0): an "about the exam" topic per course from the site's own exam page (NREMT exam-day page with its dated figures; each AP course's exams page), found when a student asks about the exam.

## Measurement and operations
46. fixed: nothing recorded about app use; PostHog now gets anonymous counts (tool, course, topic, size of set).
47. open: the 15 a day still lives in each data center's cache, so it is approximate. A Durable Object would make it exact; not worth it at this traffic.
48. fixed: no app data check in CI: the build now fails if a course has no questions in the app or NREMT joins break.

## Found while building (fixed)
52. fixed: shared tables were copied into every question (Calc BC data 9.7 MB); now stored once per course (4.3 MB).
53. fixed: MathML carried its TeX copy twice over; annotations dropped.
54. fixed: line-break hints (wbr) in 5,900 math questions made the whole question fail the check.
55. fixed: drawn graphs had no styles in the card (black blobs); the card now styles the site's plot classes and
    keeps colors set on the drawing itself.
56. fixed: a table title with math showed raw MathML tags.
57. fixed: the number box lost what was typed (a shared variable in the card).
58. fixed: notes answers repeated the Quick Answer as the summary.

59. fixed (1.4.0): questions with <i>, <sub> or <sup> were dropped (696 across six courses).
60. fixed (1.4.0): pedigrees had no styles in the card (no male symbols, everyone filled in); DNA lines ran together.
61. fixed (1.4.0): the "?" pin on picture questions was see-through and showed the answer.

## Larger builds (later, after approval)
49. later: sign in with a LevlPrep account so app practice counts on the site. Needs an OAuth 2.1 server on the Worker over Supabase accounts (authorization, token, dynamic client registration, PKCE), a consent page, and a re-review by OpenAI and Anthropic. Its own project, with the owner deciding what app practice writes to an account.
50. later: "Assign this set" for teachers (needs sign-in to know the teacher).
51. later: Claude directory listing (same server, per-connection counting done in 19; needs carousel screenshots).
</content>
</invoke>
