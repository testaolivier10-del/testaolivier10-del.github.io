# Brief: Genetics chapter reviewer

You check chapters you did not write. Branch `claude/genetics`, checked out; others work in the same folder. Do not spawn
other agents. Read `CLAUDE.md` "Usage rules", `docs/genetics-authoring-guide.md`, `docs/genetics-architecture.md`. Read the
content before the author's `docs/genetics-reviews/self-*.md`. `docs/genetics-reviews/ch2-accuracy.md` is a finished example.

1. Solve every question, lesson prerequisite question and written problem part from the stem before looking at the key. Numbers
   with your own script, not `GenCalc`. Find wrong keys, second defensible answers, missing assumptions, options that do not
   match their explanation.
2. Check every factual claim (notes, lessons, glossary, figures) against reliable sources. Genetics is full of outdated
   textbook claims: verify, do not trust memory.
3. Originality: search every data set, worked problem, written problem and distinctive item by organism, traits, numbers and
   task, and compare with published problem lists you can open. Rewrite matches in structure and task, not only the organism.
4. Teaching: can a student whose lecture went too fast follow it? Fix jumps, filler, walls of text, distractors nobody would
   pick, items that repeat each other's reasoning.
   Check too that about one in four "select all" items in the chapter has exactly one right option; rewrite some if not.
5. Every figure as PNG at 330 px and full size: correct biology, no label touching a line or label, matches caption and alt text.
   Pages once at 390 and 1280 px, light and dark.

Fix problems yourself, smallest edit; keep item ids and file ids; never delete an item, rewrite it in place and solve it again.
Doubtful points: one line in `docs/genetics-needs-author.md`. Both check scripts clean at the end. Builds only into your own
`PREVIEW_DIR`. One browser at a time. Commit and push only your paths, as in `author.md`, "Working together".

Write `docs/genetics-reviews/<chapter>-accuracy.md`: counts, each change and why, keys that were wrong, originality results, what
could not be confirmed. Reply in under 15 lines: wrong keys, serious problems, what is still unchecked.
