/* Renders the link-preview cards (site, NREMT, ochem, A&P, AP® Biology, AP® Chemistry).

   These are the 1200x630 images an unfurler shows when a LevlPrep link is
   pasted into a chat. There were two of them, both hand-made and both wrong by
   the time anyone looked: the site card still said "Study Hub", a name the
   site has not used in months, and the NREMT card advertised "978 practice
   questions" against a bank that by then held 2,084. Nothing pointed either fact
   at the thing it described, so neither could go stale loudly.

   Ochem had no card at all, which is what prompted this — 80 of its pages now
   carry og:image tags and they needed something to point at.

   So the cards are generated: the copy lives here next to the numbers it
   quotes, the question count is counted rather than typed, and the design
   comes from the site's own tokens instead of a second copy of the palette.

     node scripts/build-og-images.mjs

   Needs Playwright's Chromium, which is a local tool rather than a CI step —
   the PNGs are committed, and they only change when this file does.
*/
import { readFileSync, writeFileSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

/* Playwright may be a local dependency or installed globally, and a global
   install is not on the resolution path of a script inside this repo — the
   repo has no package.json and no node_modules. So both are tried, and the
   CommonJS entry point is required by path rather than imported: playwright
   has no named ESM export to destructure. */
const require = createRequire(import.meta.url);
const CANDIDATES = [
  'playwright',
  '/opt/node22/lib/node_modules/playwright/index.js',
  '/usr/lib/node_modules/playwright/index.js',
];
let chromium;
for (const id of CANDIDATES) {
  try { ({ chromium } = require(id)); break; } catch { /* try the next */ }
}
if (!chromium) {
  console.error('Playwright is not installed, so the cards cannot be re-rendered.');
  console.error('The committed PNGs are still valid — this only needs to run when');
  console.error('a card\'s copy or design changes.');
  process.exit(1);
}

// Counted, not quoted. The last card claimed a number that had been wrong for
// a thousand questions.
const questionCount = JSON.parse(
  readFileSync('nremt/assets/questions.json', 'utf8')
).length;
/* Counted off disk rather than out of curriculum.js: that file lists modules
   and topics under the same shape, so matching it counts the eighteen module
   headings as lessons too and the card claims 76 where there are 58. The
   lessons are the pages. */
const lessonCount = readdirSync('ochem/lessons').filter((f) => f.endsWith('.html')).length;

/* Chapters are the chapter pages build-anp.mjs writes. */
const anpChapterCount = readdirSync('anatomy-physiology/chapters').filter((f) => f.endsWith('.html')).length;

const CARDS = [
  {
    out: 'assets/og-image.png',
    badge: 'Free to start · No ads',
    brand: 'LevlPrep',
    title: 'Practice tools for certification exams',
    sub: 'Original practice questions and interactive courses, with honest practice conditions.',
  },
  {
    out: 'nremt/assets/og-image.png',
    badge: 'Free to start · No ads',
    brand: 'LevlPrep',
    title: 'NREMT-EMT Practice Exam & Study Tools',
    sub: `${questionCount.toLocaleString('en-US')} original practice questions, timed exams, study notes and a 3D body map, right in your browser.`,
  },
  {
    out: 'ochem/assets/og-image.png',
    badge: 'Free to start · No ads',
    brand: 'LevlPrep',
    title: 'Organic Chemistry, learned by doing the mechanisms',
    sub: `${lessonCount} interactive lessons where you push the arrows yourself, with instant feedback.`,
  },
  /* A&P had 378 pages pointing at this file and no file (site audit 2026-10):
     every shared A&P link unfurled with no picture. */
  {
    out: 'anatomy-physiology/assets/og-image.png',
    badge: 'Free to start · No ads',
    brand: 'LevlPrep',
    title: 'Anatomy & Physiology, in the order it builds',
    sub: `${anpChapterCount} chapters of free notes, mechanism-first physiology, and interactive lessons with instant feedback.`,
  },
  /* AP® Biology (folder bio/). Original artwork, no College Board logo, and
     no mark at all: an image cannot carry the disclaimer, and a preview card
     is the nearest thing the site has to ad copy (docs/apbio-spec.md,
     "Trademark"). No counts either: the course publishes unit by unit, and a
     card is re-rendered by hand. */
  {
    out: 'bio/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Biology for the May exam, from scratch',
    sub: 'Free notes for every topic, data-heavy practice like the real exam, and the statistics skills, step by step.',
  },
  /* AP® Chemistry (folder chem/), on the same rules as Biology's: no mark, no
     counts (docs/apchem-spec.md decision 2). */
  {
    out: 'chem/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Chemistry for the May exam, one particle at a time',
    sub: 'Free notes for every topic, practice that checks units and significant figures, and justifications that earn the point.',
  },
  /* AP® Physics 1 (folder physics/), the same rules: no mark, no counts
     (docs/apphys-spec.md decision 2). Render with ONLY=physics/assets/og-image.png. */
  {
    out: 'physics/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Physics 1 for the May exam, one force at a time',
    sub: 'Free notes for every topic, free-body diagrams graded force by force, and trainers that are also tests.',
  },
  /* AP® Calculus AB (folder calculus/), the same rules: no mark, no counts
     (docs/apcalc-spec.md decision 2). Render with ONLY=calculus/assets/og-image.png. */
  {
    out: 'calculus/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Calculus AB for the May exam, one idea at a time',
    sub: 'Free notes for every topic, answers you type graded by value, and calculator and no-calculator practice as the exam splits it.',
  },
  /* AP® Statistics (folder statistics/), the same rules: no mark, no counts
     (docs/apstat-spec.md decision 2). Render with ONLY=statistics/assets/og-image.png. */
  {
    out: 'statistics/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Statistics for the May 2027 exam, one idea at a time',
    sub: 'Free notes for every topic, simulators you can run, and conclusions checked part by part.',
  },
  /* AP® Environmental Science (folder environmental-science/), the same rules:
     no mark, no counts (docs/apenv-spec.md decision 5). Render with
     ONLY=environmental-science/assets/og-image.png. */
  {
    out: 'environmental-science/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Environmental Science for the May 2027 exam, one system at a time',
    sub: 'Free notes for every topic, every calculation drilled with its setup and units, and answers made specific enough to score.',
  },
  /* AP® Calculus BC (folder calculus-bc/), the same rules: no mark, no counts
     (docs/apcalcbc-spec.md decision 2). Render with ONLY=calculus-bc/assets/og-image.png. */
  {
    out: 'calculus-bc/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Calculus BC for the May 2027 exam, all the way to series',
    sub: 'Every Calculus AB topic plus parametric, polar and series, free notes for every topic, and intervals of convergence graded endpoint by endpoint.',
  },
  /* AP® Psychology (folder psychology/), the same rules: no mark, no counts
     (docs/appsych-spec.md decision 5). Render with ONLY=psychology/assets/og-image.png. */
  {
    out: 'psychology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Psychology for the May 2027 exam, from neuron to society',
    sub: 'Free notes for every topic, concepts applied to real situations, and the article analysis and evidence questions drilled part by part.',
  },
  /* AP® Precalculus (folder precalculus/), the same rules: no mark, no counts
     (docs/apprecalc-spec.md decision 8). Render with ONLY=precalculus/assets/og-image.png. */
  {
    out: 'precalculus/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Precalculus for May 2027, every function in motion',
    sub: 'Free notes for every topic, functions you can drag and watch, and the four free-response questions drilled part by part.',
  },
  /* AP® Macroeconomics (folder macroeconomics/), the same rules: no mark, no
     counts (docs/apmacro-spec.md decision 13). Render with
     ONLY=macroeconomics/assets/og-image.png. */
  {
    out: 'macroeconomics/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Macroeconomics for May 2027, every graph, every shift',
    sub: 'Free notes for every topic, every graph shifted and labeled by hand and checked point by point, and causal chains built link by link.',
  },
  /* AP® Microeconomics (folder microeconomics/), the same rules: no mark, no
     counts (docs/apmicro-spec.md section 4). Render with
     ONLY=microeconomics/assets/og-image.png. */
  {
    out: 'microeconomics/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Microeconomics for May 2027, every curve, every area',
    sub: 'Free notes for every topic, every graph drawn, shifted and shaded by hand and checked point by point, and payoff matrices argued with both comparisons.',
  },
  /* AP® Human Geography (folder human-geography/), the same rules: no mark, no
     counts (docs/aphug-spec.md section 4). Render with
     ONLY=human-geography/assets/og-image.png. */
  {
    out: 'human-geography/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'Human Geography for May 2027, from local to global',
    sub: 'Free notes for every topic, every model built by hand, maps and population pyramids to read, and free responses drilled one task verb at a time.',
  },
  /* Genetics (folder genetics/, docs/genetics-spec.md): no counts. Render with
     ONLY=genetics/assets/og-image.png. */
  {
    out: 'genetics/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College genetics, one cross at a time',
    sub: 'Free notes for every topic, and crosses, pedigrees and probability worked by hand and checked step by step.',
  },
  {
    out: 'biochemistry/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College biochemistry, one reaction at a time',
    sub: 'A full college biochemistry course, each topic taught from scratch before it is used: buffers, proteins, enzymes, bioenergetics and every major pathway.',
  },
  {
    out: 'microbiology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College microbiology, one microbe at a time',
    sub: 'A full college microbiology course, each topic taught from scratch before it is used: cells, viruses, growth, control, genetics, immunity and disease.',
  },
  {
    out: 'cellbiology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College cell and molecular biology, one experiment at a time',
    sub: 'A full college cell and molecular biology course, each topic taught from scratch before it is used, with the experiments behind the ideas.',
  },
  {
    out: 'generalchemistry/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'General chemistry, one reaction at a time',
    sub: 'Both semesters of college general chemistry in one course, each topic taught from scratch before it is used: Part 1 from atoms to solids, Part 2 from solutions to nuclear chemistry.',
  },
  {
    out: 'collegephysics/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College physics, one diagram at a time',
    sub: 'Both semesters of algebra based college physics in one course, each topic taught from scratch before it is used: Part 1 from motion to heat, Part 2 from charge to nuclei.',
  },
  {
    out: 'evolution/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College evolution, one branch at a time',
    sub: 'A full college evolution course, each topic taught from scratch before it is used, from natural selection and trees to population genetics, speciation and the history of life.',
  },
  {
    out: 'ecology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College ecology, one interaction at a time',
    sub: 'A full college ecology course, each topic taught from scratch before it is used, from climate and single organisms to populations, communities, ecosystems and the whole planet.',
  },
  {
    out: 'humanphysiology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College human physiology, one system at a time',
    sub: 'A full college human physiology course, each topic taught from scratch before it is used: how every system works, why it is controlled the way it is, and the numbers behind it.',
  },
  {
    out: 'biostatistics/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College biostatistics, one data set at a time',
    sub: 'A full college biostatistics course, each topic taught from scratch with biology and health data, from the first graph to choosing the right test.',
  },
  {
    out: 'immunology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College immunology, one cell at a time',
    sub: 'A full college immunology course, each topic taught from scratch before it is used, from the first minutes of an infection to memory, vaccines and what happens when immunity goes wrong.',
  },
  {
    out: 'generalbiology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College general biology, one living thing at a time',
    sub: 'Both semesters of college general biology in one course, each topic taught from scratch before it is used: Part 1 from molecules to genes, Part 2 from evolution to ecosystems.',
  },
  {
    out: 'collegecalculus/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College calculus, one step at a time',
    sub: 'Calculus 1 and 2 in one college course, each topic taught from scratch before it is used: Part 1 from limits to the integral, Part 2 from volumes to series and polar curves.',
  },
  {
    out: 'intropsychology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College introductory psychology, one study at a time',
    sub: 'A full college introductory psychology course, each topic taught from scratch before it is used, with the evidence behind the ideas and a clear word on what later research changed.',
  },
  {
    out: 'sociology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College sociology, one pattern at a time',
    sub: 'A full college sociology course, each topic taught from scratch before it is used, from the sociological imagination to inequality, institutions and social change.',
  },
  {
    out: 'developmentalpsychology/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College developmental psychology, one age at a time',
    sub: 'A full college developmental psychology course across the whole lifespan, each topic taught from scratch before it is used, from genes and prenatal life to late adulthood and grief.',
  },
  {
    out: 'nutrition/assets/og-image.png',
    badge: 'Free notes',
    brand: 'LevlPrep',
    title: 'College nutrition, one nutrient at a time',
    sub: 'A full college nutrition course, each topic taught from scratch before it is used: what every nutrient does, how the body handles it, and how to judge a nutrition claim.',
  },
];
// ONLY=<out path> renders just that card (adding a course need not re-render the others).
if (process.env.ONLY) CARDS.splice(0, CARDS.length, ...CARDS.filter((c) => c.out === process.env.ONLY));

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/* The card, in the site's own visual language: paper panel, 3px ink outline,
   the hard mint offset that every .card on the site has, on the deep teal the
   header uses. Fonts are the two the site loads, with a system stack behind
   them so a card still renders if Google Fonts is unreachable. */
const page = (c) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="file://${join(process.cwd(), 'assets', 'fonts', 'fonts.css')}">
<style>
  :root{
    --navy:#16332E; --paper:#F2EEE6; --ink:#16241F; --muted:#5F7770;
    --mint:#7FD9C4; --accent-bright:#2C9C8B;
    --ui:"Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;
    --mono:"IBM Plex Mono",ui-monospace,"SFMono-Regular",Menlo,monospace;
  }
  *{box-sizing:border-box;margin:0;}
  body{
    width:1200px;height:630px;background:var(--navy);
    /* The dot grid from the old cards, kept — it is the one piece of them
       that was not a stale fact. */
    background-image:radial-gradient(var(--accent-bright) 1.5px,transparent 1.5px);
    background-size:34px 34px;
    display:flex;align-items:center;justify-content:center;padding:44px;
    font-family:var(--ui);
  }
  .card{
    position:relative;width:100%;height:100%;
    background:var(--paper);border:3px solid var(--ink);border-radius:22px;
    padding:56px 64px;display:flex;flex-direction:column;
    box-shadow:14px 14px 0 var(--mint);
  }
  .badge{
    position:absolute;top:52px;right:60px;
    background:var(--navy);color:var(--mint);
    font:700 17px var(--mono);letter-spacing:.06em;text-transform:uppercase;
    padding:12px 22px;border-radius:999px;
  }
  .brand{display:flex;align-items:center;gap:16px;margin-bottom:30px;}
  .mark{
    width:52px;height:52px;border-radius:14px;background:var(--navy);
    color:var(--mint);font:900 32px var(--ui);
    display:flex;align-items:center;justify-content:center;
  }
  .brand span{font:800 30px var(--ui);color:var(--ink);}
  h1{
    font:900 62px/1.08 var(--ui);color:var(--ink);
    letter-spacing:-.02em;max-width:17ch;margin-bottom:26px;
  }
  p{font:800 25px/1.4 var(--ui);color:var(--muted);max-width:38ch;}
</style></head><body>
  <div class="card">
    <div class="badge">${esc(c.badge)}</div>
    <div class="brand"><div class="mark">+</div><span>${esc(c.brand)}</span></div>
    <h1>${esc(c.title)}</h1>
    <p>${esc(c.sub)}</p>
  </div>
</body></html>`;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const ctx = await browser.newContext({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
const tab = await ctx.newPage();
const dir = mkdtempSync(join(tmpdir(), 'og-'));

for (const card of CARDS) {
  const file = join(dir, 'card.html');
  writeFileSync(file, page(card));
  await tab.goto(`file://${file}`);
  // Wait for the web fonts, or the card is screenshotted in the fallback
  // stack and the metrics are wrong — the headline wraps somewhere else.
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: card.out, type: 'png' });
  console.log(`${card.out}`);
}

await browser.close();
