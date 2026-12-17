# Practice panel URL contracts

Moved here from the header of `assets/course/practice-panel.js` (2026-12-12) to keep the `assets/course` shell within
its weight budget. The panel's Start opens each mode's own engine with these parameters and `go=1`.

```
Start runs the mode's existing engine with the settings in the URL and go=1 (the v2 contract, kept):
  set     practice.html?go=1&from=&units=&topic=&practice=|core=&type=&diff=&level=&n=&timer=&expl= (AP® and
          A&P: run here through window.<Glob>PracticeHook; ochem: from=&chapters=&topic=&tier=&type=&n=;
          NREMT: from=&area=&diff=&n=)
  rev     AP® and A&P: practice.html?go=1&from=due&units=&topic=&n=; ochem review.html?go=1&chapter=&n=;
          NREMT review.html?go=1&domain=&n=
  fc      flashcards.html?go=1&deck=&kinds=&new= (ochem chapter=&scope=&types=; NREMT domain=&scope=&types=)
  exam    exams.html?go=1&... (each course's own contract, docs/course-redesign-r4.md decision 5)
  frq     frq.html?go=1&type=&unit= or frq/<id>.html      jus  justify.html?go=1&unit=&topic=&skill= or ?p=
  cram    cram.html?date=&weeks=(&print=1)                cat  exams.html?go=1&exam=cat    scen scenario-sim.html
The timer for a question set is this file's (a clock over the running session that ends it when time is
up); explanations at the end are the engine's (pp-defer hides feedback until the summary).
```

A path stop that runs itself adds `ps=<stop id>&topics=<ids>&n=<count>&kind=practice|review&pt=<title>` to
`practice.html?go=1` (AP® and A&P); see `docs/path-run.md`.
