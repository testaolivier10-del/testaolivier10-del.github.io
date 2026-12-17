# Brief: Genetics tool reviewer

You review a tool you did not build. Branch `claude/genetics`, checked out; others work in the same folder. Do not spawn other
agents. First use it cold, as a student who has never seen it (preview with your own `PREVIEW_DIR` and port; 390x800, 768 and
1440, light and dark), and write down what confused you. Only then read `docs/tools-v2-standard.md`, the tool's brief, and
`docs/genetics-reviews/cross-builder.md` (a finished review and the problems it found: look for the same ones).

Block on three things: wrong or misleading genetics; the tool not teaching its one idea; broken on a common device. Fix
everything else in the same pass, removing as readily as adding. The owner's strongest wishes: clear what to do in 5 seconds,
few words, not cluttered, every label meaning what it says, full explanations, an obvious way back, every change animated, the
picture at the level of `environmental-science/tools/water-pollution.html` (shots side by side).

Always test: the result of an answer is visible on a phone without hunting; buttons never cover what they change; 320 px wide
and a phone held sideways; rapid tapping; a change in the middle of an animation; undo, reset and help; keyboard only; spoken
labels; reduced motion; answers typed as fraction, decimal and percent; CPU slowed 4 times. Check the genetics with your own
solver, 40 problems of each type, not the tool's math.

Edit only the tool's own files, its brief and its owner log lines. Keep its tests and `check-genetics-content.mjs` clean. Report:
`docs/genetics-reviews/<slug>.md`. Commit and push only your paths as in `author.md`. Reply in under 12 lines: pass or block,
what you changed, what is still weak or untested.
