# Source check: General Biology, Biostatistics, Human Physiology, Ecology, Immunology

Owner, 2026-12-30: "Okay then do that" (fact checks, health facts first, then about eight tools a course). Building only: nothing live, merged or on sale.
Work in `/home/claude/courses3` (branch `claude/college-courses-3`), never in the other checkout.

## Checker
For each of your chapters:
1. Read `docs/college-courses-3-reviews/<key>-<chapter>-accuracy.md` (and the self report it points to): "Needs a source" and "Lookalike search still to do", plus the chapter's lines in
   `docs/college-courses-3-needs-author.md`. Then skim the chapter's notes yourself for real numbers, dates, names, study results, treatments and "first/most/only" claims that no list mentions.
2. Open a source for each. Order: health and safety facts, numbers a key depends on, study results, dates and names, the rest. Good sources: CDC, NIH, NCBI Bookshelf, WHO, FDA, society guidelines,
   USGS, NOAA, IUCN, the paper itself, OpenStax for textbook values. A search title is not a source; say when you read only a summary or an abstract.
3. Wrong, out of date or unsupported: fix it everywhere it appears (notes, lesson, questions with explanations and hints, glossary, figure text and alt text, written problems). If a key or data set
   changes, solve the item again. No source found: soften it or cut it; never leave a precise number resting on memory. Date anything that changes.
4. Lookalike search: one search per written problem, then the data sets the report puts first. Too close to a published problem: new setting, numbers and parts.
5. Rerun the chapter's content check, the map check and `checkFrq`. Look at any figure you change.
Write `docs/college-courses-3-reviews/<key>-<first chapter>-sources.md` for your group: confirmed (with link), changed (old, new, link), softened, still open and why. Points only a person can settle
go in `docs/college-courses-3-needs-author.md`.
Limits: 15 web searches (they are shared by everyone), page reads freely. Only WebSearch, WebFetch and the cloud browser: never the owner's connectors (Firecrawl, Composio and the others). Scratch in a
folder of your own under `/tmp/src3-<key>-<first chapter>/`. Commit with explicit paths (`git commit -m "..." -- <paths>`), never `git reset`, `git add .` or a push; retry on `index.lock`. Start no
other agents. Report in under 15 lines: wrong facts fixed, what is still open, what a person must read.
Pages: WebFetch only, not the cloud browser (its windows belong to the tool builders). It has an hourly limit shared by everyone: when it refuses, commit what is done (chapter by chapter), do work that
needs no page, then `sleep 540` in one Bash call and try again, up to eight times. NCBI Bookshelf often returns only a browser check: use PubMed, PMC, OpenStax, MedlinePlus, CDC, NIH, WHO, Merck or
the journal instead. Never fill a gap from memory because a page would not open.
Read in small pieces: one topic's notes at a time, never a whole chapter group in one call.
Open only addresses that a WebSearch of yours returned or that stand on a page you opened. An address typed from memory or built by hand can stop you at a permission prompt for hours while nobody is awake.
