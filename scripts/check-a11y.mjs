/* Accessibility, checked rather than remembered.

   The README argues carefully about three things — the skip link, the answer
   announcements, the reduced-motion rule — and every one of them is defended
   only by whoever last read that section. `check-site.mjs` proves the site is
   WIRED correctly; nothing proved it was USABLE. A colour that fails contrast,
   a button that is an unlabelled icon, a form control with no accessible name,
   a landmark that went missing when a page was copied from another one: none
   of that throws, none of it breaks a link, and all of it is invisible to
   somebody who is not the person it locks out.

   This runs axe-core over a sample of real pages in a real browser, plus three
   checks axe cannot make because they are about this site's own decisions.

   WHAT IT FAILS ON
   ----------------
   Serious and critical violations only. Minor and moderate are reported and do
   not fail, because a rule at that level is often a judgement call and a check
   that cries wolf gets disabled within a month — which costs more than it ever
   caught. Promote one to the failing list by adding its id to MUST_FIX.

   WHY IT IS A SEPARATE CI JOB
   ---------------------------
   It needs a browser. check-site.mjs is deliberately dependency-free and runs
   in seconds on every push; this takes a minute and installs two packages, so
   it runs alongside rather than in front. A slow check bolted onto a fast one
   makes the fast one slow, and the fast one is the one people wait for.

     node scripts/check-a11y.mjs            report everything
     node scripts/check-a11y.mjs --check    exit non-zero on a real violation

   Locally it needs `npm i --no-save playwright axe-core` once (and Chromium,
   via `npx playwright install chromium`). CI does exactly that.
*/
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync, createReadStream } from 'node:fs';
import { join, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const check = process.argv.includes('--check');
const require = createRequire(import.meta.url);

/* One page per SHAPE of page, not one per page. These cover every
   template on the site: if a lesson is accessible, all 58 built on the same
   engine are, and a violation in one of them is a violation in the engine. */
const PAGES = [
  ['/', 'the hub'],
  ['/nremt/', 'a course home'],
  ['/nremt/practice.html', 'the question bank'],
  ['/nremt/dashboard.html', 'a dashboard with charts'],
  ['/nremt/study-notes.html', 'a long reading page'],
  // One page per study-notes chapter (build-nremt-notes-pages.mjs): the
  // reader's chapter as static HTML, with tables and the key terms list.
  ['/nremt/notes/airway-management.html', 'an NREMT chapter page'],
  ['/nremt/search.html', 'a search page'],
  ['/ochem/', 'the other course home'],
  ['/ochem/learn.html', 'the textbook'],
  ['/ochem/search.html', 'the other search page'],
  // The site-wide search, with a query so its course chips and grouped
  // results are on the page, not just the empty box.
  ['/search.html?q=epinephrine&course=anp', 'the site-wide search with results'],
  ['/ochem/lessons/pka.html', 'a lesson'],
  ['/ochem/mechanisms/e2.html', 'a mechanism walkthrough'],
  ['/ochem/flashcards.html', 'a flashcard deck with filters'],
  // Native radios in a fieldset, a question map, a <dialog>: none of it is
  // shared with practice.html's session runner.
  ['/ochem/exams.html', 'the ochem exams app'],
  ['/nremt/flashcards.html', 'the NREMT flashcard deck'],
  // Rendered from JSON, with a filter, a chapter picker and a letter bar.
  ['/ochem/glossary.html', 'a glossary with filters'],
  // The tools are a template of their own — shared chrome from tool-shell.js,
  // a quiz from tool-quiz.js — and none was on this list. The roadmap stands
  // in for all of them: it renders the shell, the quiz and a page of controls.
  ['/ochem/tools/reagent-roadmap.html', 'an interactive tool'],
  // Structures, tiles that grade, and a live verdict region (2026-10-27).
  ['/ochem/tools/synthesis.html', 'the synthesis trainer'],
  ['/privacy.html', 'a prose page with controls'],
  // Opened fresh, as anyone a certificate link was shared with sees it: the
  // course card and the "earned this yourself?" note, not the certificate.
  ['/certificate.html?course=ochem&m=course', 'a shared certificate link'],
  ['/premium.html', 'the pricing page (free vs Premium, generated)'],
  // The A&P course: its own generator and runtime, so its own shapes.
  ['/anatomy-physiology/', 'the A&P course home'],
  ['/anatomy-physiology/lessons/heart-chambers-valves.html', 'an A&P lesson with a masked figure'],
  ['/anatomy-physiology/notes/cardiac-cycle.html', 'an A&P notes page with SVG diagrams'],
  ['/anatomy-physiology/exams.html', 'the A&P exams app'],
  ['/anatomy-physiology/tools/predict.html', 'an A&P reasoning tool'],
  ['/anatomy-physiology/tools/anatomy-3d.html', 'the A&P 3D anatomy tool'],
  // AP® Biology: its own generator and runtime too. The shells exist before
  // anything is published; the lesson, notes page, unit sheet and tool join
  // below once build-apbio.mjs has written them (bioPages()).
  ['/bio/', 'the AP® Biology course home'],
  ['/bio/glossary.html', 'the AP® Biology glossary'],
  ['/bio/practice.html', 'the AP® Biology practice builder'],
  ['/bio/exams.html', 'the AP® Biology exams app'],
  ['/bio/frq.html', 'the AP® Biology free-response list'],
  ...bioPages(),
  // AP® Chemistry, the same way (chemPages()).
  ['/chem/', 'the AP® Chemistry course home'],
  ['/chem/glossary.html', 'the AP® Chemistry glossary'],
  ['/chem/practice.html', 'the AP® Chemistry practice builder'],
  ['/chem/exams.html', 'the AP® Chemistry exams app'],
  ['/chem/frq.html', 'the AP® Chemistry free-response list'],
  ...bioPages('chem', 'AP® Chemistry'),
  // AP® Physics 1, the same way; its topic pages join once a unit is published.
  ['/physics/', 'the AP® Physics 1 course home'],
  ['/physics/glossary.html', 'the AP® Physics 1 glossary'],
  ['/physics/practice.html', 'the AP® Physics 1 practice builder'],
  ['/physics/exams.html', 'the AP® Physics 1 exams app'],
  ['/physics/frq.html', 'the AP® Physics 1 free-response list'],
  ...bioPages('physics', 'AP® Physics 1'),
  // AP® Calculus AB, the same way, hidden until a unit is published.
  ['/calculus/', 'the AP® Calculus AB course home'],
  ['/calculus/glossary.html', 'the AP® Calculus AB glossary'],
  ['/calculus/practice.html', 'the AP® Calculus AB practice builder'],
  ['/calculus/exams.html', 'the AP® Calculus AB exams app'],
  ['/calculus/frq.html', 'the AP® Calculus AB free-response list'],
  ['/calculus/formula-sheet.html', 'the AP® Calculus AB formula page'],
  ...bioPages('calculus', 'AP® Calculus AB'),
  // AP® Precalculus, the same way, hidden until a unit is published.
  ['/precalculus/', 'the AP® Precalculus course home'],
  ['/precalculus/glossary.html', 'the AP® Precalculus glossary'],
  ['/precalculus/practice.html', 'the AP® Precalculus practice builder'],
  ['/precalculus/exams.html', 'the AP® Precalculus exams app'],
  ['/precalculus/frq.html', 'the AP® Precalculus free-response list'],
  ['/precalculus/formula-sheet.html', 'the AP® Precalculus formula page'],
  ['/precalculus/justify.html', 'the AP® Precalculus "Make it specific" trainer'],
  ...bioPages('precalculus', 'AP® Precalculus'),
  // AP® Calculus BC, the same way, hidden until its launch.
  ['/calculus-bc/', 'the AP® Calculus BC course home'],
  ['/calculus-bc/glossary.html', 'the AP® Calculus BC glossary'],
  ['/calculus-bc/practice.html', 'the AP® Calculus BC practice builder'],
  ['/calculus-bc/exams.html', 'the AP® Calculus BC exams app'],
  ['/calculus-bc/frq.html', 'the AP® Calculus BC free-response list'],
  ['/calculus-bc/formula-sheet.html', 'the AP® Calculus BC formula page'],
  ...bioPages('calculus-bc', 'AP® Calculus BC'),
  // AP® Statistics, the same way, hidden until a unit is published.
  ['/statistics/', 'the AP® Statistics course home'],
  ['/statistics/glossary.html', 'the AP® Statistics glossary'],
  ['/statistics/practice.html', 'the AP® Statistics practice builder'],
  ['/statistics/exams.html', 'the AP® Statistics exams app'],
  ['/statistics/frq.html', 'the AP® Statistics free-response list'],
  ['/statistics/formula-sheet.html', 'the AP® Statistics reference sheet page'],
  ...bioPages('statistics', 'AP® Statistics'),
  // AP® Environmental Science, the same way, hidden until a unit is published.
  ['/environmental-science/', 'the AP® Environmental Science course home'],
  ['/environmental-science/glossary.html', 'the AP® Environmental Science glossary'],
  ['/environmental-science/practice.html', 'the AP® Environmental Science practice builder'],
  ['/environmental-science/exams.html', 'the AP® Environmental Science exams app'],
  ['/environmental-science/frq.html', 'the AP® Environmental Science free-response list'],
  ['/environmental-science/formula-sheet.html', 'the AP® Environmental Science formulas page'],
  ['/environmental-science/justify.html', 'the AP® Environmental Science "Make it specific" page'],
  ...bioPages('environmental-science', 'AP® Environmental Science'),
  // AP® Macroeconomics, the same way (live since its launch, docs/apmacro-spec.md decision 13).
  ['/macroeconomics/', 'the AP® Macroeconomics course home'],
  ['/macroeconomics/glossary.html', 'the AP® Macroeconomics glossary'],
  ['/macroeconomics/practice.html', 'the AP® Macroeconomics practice builder'],
  ['/macroeconomics/exams.html', 'the AP® Macroeconomics exams app'],
  ['/macroeconomics/frq.html', 'the AP® Macroeconomics free-response list'],
  ['/macroeconomics/formula-sheet.html', 'the AP® Macroeconomics graphs and formulas page'],
  ['/macroeconomics/justify.html', 'the AP® Macroeconomics "Make it specific" trainer'],
  ['/macroeconomics/tools/graph-studio.html', 'the AP® Macroeconomics Graph Studio'],
  ...bioPages('macroeconomics', 'AP® Macroeconomics'),
  // AP® Microeconomics (hidden until its first unit is published, docs/apmicro-spec.md):
  // the generated shells every page type shares, then its first published pages.
  ['/microeconomics/', 'the AP® Microeconomics course home'],
  ['/microeconomics/glossary.html', 'the AP® Microeconomics glossary'],
  ['/microeconomics/practice.html', 'the AP® Microeconomics practice builder'],
  ['/microeconomics/exams.html', 'the AP® Microeconomics exams app'],
  ['/microeconomics/frq.html', 'the AP® Microeconomics free-response list'],
  ['/microeconomics/formula-sheet.html', 'the AP® Microeconomics graphs and formulas page'],
  ['/microeconomics/justify.html', 'the AP® Microeconomics "Make it specific" trainer'],
  ['/microeconomics/tools/graph-studio.html', 'the AP® Microeconomics Graph Studio'],
  ['/microeconomics/tools/game-lab.html', 'the AP® Microeconomics Game Theory Lab'],
  ...bioPages('microeconomics', 'AP® Microeconomics'),
  // AP® Human Geography (live since its launch, docs/aphug-spec.md decision 11).
  ['/human-geography/', 'the AP® Human Geography course home'],
  ['/human-geography/glossary.html', 'the AP® Human Geography glossary'],
  ['/human-geography/practice.html', 'the AP® Human Geography practice builder'],
  ['/human-geography/exams.html', 'the AP® Human Geography exams app'],
  ['/human-geography/frq.html', 'the AP® Human Geography free-response list'],
  ['/human-geography/formula-sheet.html', 'the AP® Human Geography formulas page'],
  ['/human-geography/justify.html', 'the AP® Human Geography "Make it specific" trainer'],
  ['/human-geography/models.html', 'the AP® Human Geography models page'],
  ['/human-geography/tools/model-studio.html', 'the AP® Human Geography Model Studio'],
  ['/human-geography/tools/map-reader.html', 'the AP® Human Geography map reader'],
  ...bioPages('human-geography', 'AP® Human Geography'),
  // Genetics (live since 2026-12-16, docs/genetics-spec.md).
  ['/genetics/', 'the Genetics course home'],
  ['/genetics/glossary.html', 'the Genetics glossary'],
  ['/genetics/practice.html', 'the Genetics practice builder'],
  ['/genetics/exams.html', 'the Genetics tests app'],
  ['/genetics/frq.html', 'the Genetics written problems list'],
  ['/genetics/tools/cross-builder.html', 'the Genetics Cross Builder'],
  ['/genetics/lessons/one-gene-crosses.html', 'a Genetics lesson'],
  ['/genetics/notes/one-gene-crosses.html', 'a Genetics notes page'],
  // Biochemistry, Microbiology, Cell and Molecular Biology (live since 2026-12-27, docs/college-bio-courses.md).
  ['/biochemistry/', 'Biochemistry: course home'],
  ['/biochemistry/practice.html', 'Biochemistry: practice builder'],
  ['/biochemistry/exams.html', 'Biochemistry: tests app'],
  ['/biochemistry/tools/enzyme-kinetics-lab.html', 'Biochemistry: first tool'],
  ['/biochemistry/lessons/buffers.html', 'Biochemistry: lesson'],
  ['/biochemistry/notes/buffers.html', 'Biochemistry: notes page'],
  ['/microbiology/', 'Microbiology: course home'],
  ['/microbiology/practice.html', 'Microbiology: practice builder'],
  ['/microbiology/exams.html', 'Microbiology: tests app'],
  ['/microbiology/tools/growth-curve-lab.html', 'Microbiology: first tool'],
  ['/microbiology/lessons/generation-time.html', 'Microbiology: lesson'],
  ['/microbiology/notes/generation-time.html', 'Microbiology: notes page'],
  ['/cellbiology/', 'Cell and Molecular Biology: course home'],
  ['/cellbiology/practice.html', 'Cell and Molecular Biology: practice builder'],
  ['/cellbiology/exams.html', 'Cell and Molecular Biology: tests app'],
  ['/cellbiology/tools/membrane-potential-lab.html', 'Cell and Molecular Biology: first tool'],
  ['/cellbiology/lessons/cell-size.html', 'Cell and Molecular Biology: lesson'],
  ['/cellbiology/notes/cell-size.html', 'Cell and Molecular Biology: notes page'],
  // General Chemistry, College Physics, Evolution (live since 2026-12-28, docs/college-science-courses.md).
  ['/generalchemistry/', 'General Chemistry: course home'],
  ['/generalchemistry/practice.html', 'General Chemistry: practice builder'],
  ['/generalchemistry/exams.html', 'General Chemistry: tests app'],
  ['/generalchemistry/tools/limiting-reactant-lab.html', 'General Chemistry: first tool'],
  ['/generalchemistry/lessons/dimensional-analysis.html', 'General Chemistry: lesson'],
  ['/generalchemistry/notes/dimensional-analysis.html', 'General Chemistry: notes page'],
  ['/collegephysics/', 'College Physics: course home'],
  ['/collegephysics/practice.html', 'College Physics: practice builder'],
  ['/collegephysics/exams.html', 'College Physics: tests app'],
  ['/collegephysics/tools/circuit-lab.html', 'College Physics: first tool'],
  ['/collegephysics/lessons/inclined-planes.html', 'College Physics: lesson'],
  ['/collegephysics/notes/inclined-planes.html', 'College Physics: notes page'],
  ['/evolution/', 'Evolution: course home'],
  ['/evolution/practice.html', 'Evolution: practice builder'],
  ['/evolution/exams.html', 'Evolution: tests app'],
  ['/evolution/tools/beak-selection-lab.html', 'Evolution: first tool'],
  ['/evolution/lessons/hardy-weinberg-principle.html', 'Evolution: lesson'],
  ['/evolution/notes/hardy-weinberg-principle.html', 'Evolution: notes page'],
  // General Biology, Biostatistics, Human Physiology, Ecology, Immunology (live since 2027-01-01, docs/college-courses-3.md).
  ['/generalbiology/', 'General Biology: course home'],
  ['/generalbiology/practice.html', 'General Biology: practice builder'],
  ['/generalbiology/exams.html', 'General Biology: tests app'],
  ['/generalbiology/tools/plant-mass-lab.html', 'General Biology: first tool'],
  ['/generalbiology/lessons/levels-of-organization.html', 'General Biology: lesson'],
  ['/generalbiology/notes/levels-of-organization.html', 'General Biology: notes page'],
  ['/biostatistics/', 'Biostatistics: course home'],
  ['/biostatistics/practice.html', 'Biostatistics: practice builder'],
  ['/biostatistics/exams.html', 'Biostatistics: tests app'],
  ['/biostatistics/tools/survival-lab.html', 'Biostatistics: first tool'],
  ['/biostatistics/lessons/variable-types.html', 'Biostatistics: lesson'],
  ['/biostatistics/notes/variable-types.html', 'Biostatistics: notes page'],
  ['/humanphysiology/', 'Human Physiology: course home'],
  ['/humanphysiology/practice.html', 'Human Physiology: practice builder'],
  ['/humanphysiology/exams.html', 'Human Physiology: tests app'],
  ['/humanphysiology/tools/blood-flow-lab.html', 'Human Physiology: first tool'],
  ['/humanphysiology/lessons/homeostasis.html', 'Human Physiology: lesson'],
  ['/humanphysiology/notes/homeostasis.html', 'Human Physiology: notes page'],
  ['/ecology/', 'Ecology: course home'],
  ['/ecology/practice.html', 'Ecology: practice builder'],
  ['/ecology/exams.html', 'Ecology: tests app'],
  ['/ecology/tools/food-web-routes-lab.html', 'Ecology: first tool'],
  ['/ecology/lessons/experiments-ecology.html', 'Ecology: lesson'],
  ['/ecology/notes/experiments-ecology.html', 'Ecology: notes page'],
  ['/immunology/', 'Immunology: course home'],
  ['/immunology/practice.html', 'Immunology: practice builder'],
  ['/immunology/exams.html', 'Immunology: tests app'],
  ['/immunology/tools/germinal-center-lab.html', 'Immunology: first tool'],
  ['/immunology/lessons/history-of-immunology.html', 'Immunology: lesson'],
  ['/immunology/notes/history-of-immunology.html', 'Immunology: notes page'],
  // Calculus, Introductory Psychology, Sociology, Developmental Psychology, Nutrition (live since 2027-01-01, docs/college-courses-4.md).
  ['/collegecalculus/', 'Calculus: course home'],
  ['/collegecalculus/practice.html', 'Calculus: practice builder'],
  ['/collegecalculus/exams.html', 'Calculus: tests app'],
  ['/collegecalculus/tools/epsilon-delta-lab.html', 'Calculus: first tool'],
  ['/collegecalculus/lessons/function-families.html', 'Calculus: lesson'],
  ['/collegecalculus/notes/function-families.html', 'Calculus: notes page'],
  ['/intropsychology/', 'Introductory Psychology: course home'],
  ['/intropsychology/practice.html', 'Introductory Psychology: practice builder'],
  ['/intropsychology/exams.html', 'Introductory Psychology: tests app'],
  ['/intropsychology/tools/third-variable-lab.html', 'Introductory Psychology: first tool'],
  ['/intropsychology/lessons/psychology-history.html', 'Introductory Psychology: lesson'],
  ['/intropsychology/notes/psychology-history.html', 'Introductory Psychology: notes page'],
  ['/sociology/', 'Sociology: course home'],
  ['/sociology/practice.html', 'Sociology: practice builder'],
  ['/sociology/exams.html', 'Sociology: tests app'],
  ['/sociology/tools/job-chairs-lab.html', 'Sociology: first tool'],
  ['/sociology/lessons/sociological-imagination.html', 'Sociology: lesson'],
  ['/sociology/notes/sociological-imagination.html', 'Sociology: notes page'],
  ['/developmentalpsychology/', 'Developmental Psychology: course home'],
  ['/developmentalpsychology/practice.html', 'Developmental Psychology: practice builder'],
  ['/developmentalpsychology/exams.html', 'Developmental Psychology: tests app'],
  ['/developmentalpsychology/tools/growth-chart-lab.html', 'Developmental Psychology: first tool'],
  ['/developmentalpsychology/lessons/periods-domains.html', 'Developmental Psychology: lesson'],
  ['/developmentalpsychology/notes/periods-domains.html', 'Developmental Psychology: notes page'],
  ['/nutrition/', 'Nutrition: course home'],
  ['/nutrition/practice.html', 'Nutrition: practice builder'],
  ['/nutrition/exams.html', 'Nutrition: tests app'],
  ['/nutrition/tools/food-label-lab.html', 'Nutrition: first tool'],
  ['/nutrition/lessons/six-nutrients.html', 'Nutrition: lesson'],
  ['/nutrition/notes/six-nutrients.html', 'Nutrition: notes page'],
];

/* The first published AP® Biology topic's lesson and notes page, the first
   unit sheet and the first tool page, when they exist: data-driven, so the
   list never names a page before the generator has written it. */
function bioPages(dir = 'bio', name = 'AP® Biology') {
  const out = [];
  const idx = join(ROOT, dir, 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const id = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    out.push([`/${dir}/lessons/${id}.html`, `an ${name} lesson with stimulus sets`], [`/${dir}/notes/${id}.html`, `an ${name} notes page`]);
  }
  const firstIn = (sub) => (existsSync(join(ROOT, dir, sub)) ? readdirSync(join(ROOT, dir, sub)).filter((f) => f.endsWith('.html')).sort()[0] : null);
  const sheet = firstIn('unit-sheets');
  if (sheet) out.push([`/${dir}/unit-sheets/${sheet}`, `an ${name} unit sheet`]);
  const frq = firstIn('frq');
  if (frq) out.push([`/${dir}/frq/${frq}`, `an ${name} free-response question`]);
  const tool = firstIn('tools');
  if (tool) out.push([`/${dir}/tools/${tool}`, `an ${name} tool`]);
  return out;
}

/* Rules that fail the build regardless of how axe rates them, because this
   site has already decided they matter. Everything else fails only at serious
   or critical. */
const MUST_FIX = new Set([
  'color-contrast',      // the whole point of having two themes
  'button-name',         // the header is mostly icon buttons
  'link-name',
  'label',
  'aria-allowed-attr',
  'aria-required-attr',
  'html-has-lang',
]);

/* Rules switched off, each with the reason. A disabled rule with no reason is
   how a suite stops meaning anything. */
const OFF = {
  // Every page renders its header into an empty <div> at runtime, so the
  // landmark structure axe sees before that happens is not the page. The
  // "landmarks present" checks below run after the header has rendered and
  // cover the same ground more honestly.
  'region': 'content is placed into runtime-rendered landmarks; checked separately below',
};

/* Advisories that are known, understood and deliberately not fixed. They still
   print on every run — this is a note for whoever reads the output, not a
   silencer.

   landmark-contentinfo-is-top-level
     Fixed (audit 2026-10): the footer now sits after main on every page,
     in the markup on the pages outside the courses and moved there by
     site-chrome.js (liftFooter) on the rest. The site checks below fail if
     one is ever inside main again.

   heading-order / aria-allowed-role
     Pre-existing, moderate, and in content rather than in the chrome. Worth
     fixing, not worth failing a build over. */

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary',
};

function serve(port) {
  const server = createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const file = resolve(ROOT, '.' + p);
    // A path that escapes the repo is a bug in this script, not a request to
    // honour — this server is only ever pointed at the working tree.
    if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404); res.end('not found'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
    // Streamed, not readFileSync: with several pages loading at once, a synchronous read of a multi-megabyte
    // bank blocked every other request on this one-threaded server, and a random page missed its timeout in
    // about half of CI runs (2026-11; the pages themselves load in about 0.3 s).
    createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
  return new Promise((ok) => server.listen(port, () => ok(server)));
}

let chromium, axeSource;
try {
  ({ chromium } = await import('playwright'));
  axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
} catch (e) {
  console.error('This check needs playwright and axe-core:');
  console.error('  npm i --no-save playwright axe-core && npx playwright install chromium');
  console.error(`(${e.message})`);
  // Not a failure. A contributor without them installed should still be able
  // to run everything else; CI installs them and does not take this branch.
  process.exit(0);
}

const PORT = Number(process.env.CHECK_A11Y_PORT) || 8731;
const server = await serve(PORT);
// Outside hosts (the Supabase SDK, analytics) fail at once in the resolver, as offline would, so no page waits
// on a network this check does not judge (same rule as scripts/check-console.mjs, 2026-11-16).
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1', '--no-proxy-server'],
});

let failures = 0;
let advisories = 0;

/* Three things axe cannot check, because they are about decisions this site
   made rather than about HTML in general. All three are mounted by
   site-chrome.js, so all three break for every page at once if they break. */
async function siteChecks(page, label) {
  const found = [];

  const skip = await page.evaluate(() => {
    const link = document.querySelector('a.skip-link, .skip-link');
    if (!link) return { ok: false, why: 'no skip link' };
    const target = document.querySelector(link.getAttribute('href') || '#nope');
    if (!target) return { ok: false, why: 'the skip link points at nothing: ' + link.getAttribute('href') };
    // display:none is not focusable, which is why it is parked off-screen with
    // a transform instead — a skip link that cannot receive focus can never be
    // revealed by the focus that is supposed to reveal it.
    const hidden = getComputedStyle(link).display === 'none' || getComputedStyle(link).visibility === 'hidden';
    if (hidden) return { ok: false, why: 'the skip link is display:none or visibility:hidden, so it can never take focus' };
    // Landing on an element with no tabindex moves the viewport but leaves the
    // keyboard in the header, so the next Tab returns to the first nav tab —
    // the exact loop the link exists to break.
    if (!target.hasAttribute('tabindex')) {
      return { ok: false, why: 'the skip link target has no tabindex="-1", so focus stays in the header' };
    }
    return { ok: true };
  });
  if (!skip.ok) found.push(skip.why);

  const landmarks = await page.evaluate(() => ({
    main: !!document.querySelector('main, [role="main"]'),
    nav: !!document.querySelector('nav, [role="navigation"]'),
    // Only a course page has section tabs. The hub, the privacy policy and the
    // other standalone pages carry a header of one brand link and a theme
    // toggle, and declaring that a navigation landmark would add an entry to
    // a screen reader's landmark list that leads nowhere — landmark noise is
    // its own accessibility problem, so the check does not ask for one.
    hasTabs: !!document.querySelector('.course-nav'),
    banner: (document.getElementById('site-header') || {}).tagName === 'HEADER',
    footerInMain: [...document.querySelectorAll('footer')].some((f) => f.closest('main, [role="main"]')),
  }));
  if (!landmarks.main) found.push('no <main> landmark after the header rendered');
  // Audit 2026-10, landmarks: the header is a <header> (a banner landmark),
  // and the page footer (contentinfo) is not inside main.
  if (!landmarks.banner) found.push('the site header is not a <header> element, so it is not a banner landmark');
  if (landmarks.footerInMain) found.push('the page <footer> sits inside the main landmark (move it after main)');
  if (landmarks.hasTabs && !landmarks.nav) found.push('section tabs rendered, but no <nav> landmark around them');

  const lang = await page.evaluate(() => document.documentElement.lang);
  if (!lang) found.push('<html> has no lang attribute');

  if (found.length) {
    failures += found.length;
    console.log(`\n  SITE CHECKS FAILED on ${label}:`);
    for (const f of found) console.log(`    - ${f}`);
  }
  return found.length === 0;
}

console.log(`Checking ${PAGES.length} page shapes with axe-core.\n`);

for (const [path, what] of PAGES) {
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));

  try {
    await page.goto(`http://127.0.0.1:${PORT}${path}`, { waitUntil: 'domcontentloaded' });

    /* Wait for the chrome to actually be there rather than for a number of
       milliseconds. The header, the skip link, the tutor and the announcer all
       mount after load, and a page that fetches a megabyte on the way (either
       search page) can still be assembling itself when a fixed timeout
       expires — which showed up exactly once in four runs as a page "failing"
       for a landmark that appeared a moment later. A check that fails one run
       in four is a check that gets ignored, and an accessibility suite nobody
       trusts is worse than none. */
    await page.waitForFunction(
      () => document.querySelector('.skip-link') &&
            document.querySelector('main, [role="main"]'),
      null,
      { timeout: 15000 }
    ).catch(() => { /* genuinely missing: the site checks below will say so */ });

    /* A page whose content arrives over the network says so, and says when it
       has arrived. study-notes.html is the first: its forty chapters are a
       fetched JSON file now, and without this the 400 ms below would sometimes
       audit a "Loading the notes…" paragraph instead of the notes. Waiting on
       the page's own signal beats guessing at a longer timeout. */
    await page.waitForFunction(
      () => !document.documentElement.hasAttribute('data-content-async') ||
            document.documentElement.hasAttribute('data-content-ready'),
      null,
      { timeout: 15000 }
    ).catch(() => { /* audit whatever did render, and report on that */ });

    // A short settle for anything mounted in the same tick as the above.
    await page.waitForTimeout(400);

    await page.addScriptTag({ content: axeSource });
    const results = await page.evaluate(async (off) => {
      const rules = {};
      Object.keys(off).forEach((id) => { rules[id] = { enabled: false }; });
      return await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
        rules,
        resultTypes: ['violations'],
      });
    }, OFF);

    const hard = results.violations.filter(
      (v) => MUST_FIX.has(v.id) || v.impact === 'serious' || v.impact === 'critical');
    const soft = results.violations.filter((v) => !hard.includes(v));

    const ok = await siteChecks(page, path);
    const mark = hard.length ? 'FAIL' : ok ? ' ok ' : 'FAIL';
    console.log(`[${mark}] ${path.padEnd(32)} ${what}`);

    for (const v of hard) {
      failures++;
      console.log(`\n  ${v.impact.toUpperCase()}: ${v.id} — ${v.help}`);
      console.log(`    ${v.helpUrl}`);
      for (const node of v.nodes.slice(0, 3)) {
        console.log(`    at  ${node.target.join(' ')}`);
        const detail = (node.failureSummary || '').split('\n').filter(Boolean).slice(1, 3);
        for (const d of detail) console.log(`        ${d.trim()}`);
      }
      if (v.nodes.length > 3) console.log(`    ...and ${v.nodes.length - 3} more`);
    }
    for (const v of soft) {
      advisories++;
      console.log(`  (advisory) ${v.id}: ${v.help} — ${v.nodes.length} element(s)`);
    }

    // A page that throws on load is broken in a way that makes every other
    // result here meaningless, so it is worth saying out loud even though it
    // is not an accessibility finding.
    if (pageErrors.length) {
      console.log(`  (page errors) ${pageErrors.slice(0, 2).join(' | ')}`);
    }
  } catch (e) {
    failures++;
    console.log(`[FAIL] ${path.padEnd(32)} could not be checked: ${e.message}`);
  } finally {
    await page.close();
  }
}

/* Interaction checks (audit 2026-10, fix-first 12 and the UX/a11y rows).
   axe reads a page as it stands; these drive the parts that only exist after
   a tap or a key, where the audit found people locked out. */
async function interaction(label, fn, opts = {}) {
  const context = await browser.newContext(opts);
  const page = await context.newPage();
  try {
    const why = await fn(page);
    if (why) { failures++; console.log(`[FAIL] ${label}: ${why}`); }
    else console.log(`[ ok ] ${label}`);
  } catch (e) {
    failures++;
    console.log(`[FAIL] ${label}: ${e.message.split('\n')[0]}`);
  } finally {
    await context.close();
  }
}
const url = (p) => `http://127.0.0.1:${PORT}${p}`;
const phone = { viewport: { width: 390, height: 844 } };

console.log('\nInteraction checks.\n');

// The header settings menu (dark mode, answer sounds; docs/course-redesign-r4.md
// decision 8): closed it is out of the tab order; open, focus goes in; Esc
// closes it and returns focus; the dark mode switch still works from it.
await interaction('Settings menu: focus in, Esc returns focus, dark mode works', async (page) => {
  await page.goto(url('/ochem/lessons/pka.html'));
  await page.waitForSelector('#settingsBtn', { timeout: 15000 });
  const closed = await page.$eval('#settingsMenu', (m) => getComputedStyle(m).display === 'none');
  if (!closed) return 'the closed settings menu is visible';
  await page.focus('#settingsBtn');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  const open = await page.evaluate(() => {
    const m = document.getElementById('settingsMenu');
    return document.getElementById('settingsBtn').getAttribute('aria-expanded') === 'true' && m.contains(document.activeElement);
  });
  if (!open) return 'opening the menu did not move focus into it';
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  const back = await page.evaluate(() => document.activeElement && document.activeElement.id);
  if (back !== 'settingsBtn') return `Esc left focus on "${back}", not the settings button`;
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  await page.click('#themeToggle');
  const dark = await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark' && document.getElementById('themeToggle').getAttribute('aria-pressed') === 'true');
  if (!dark) return 'the dark mode switch in the menu did not turn dark mode on';
  return '';
}, { viewport: { width: 1280, height: 800 } });

// The study assistant is a named dialog with a live log; Esc closes it and
// focus goes back to the button that opened it.
await interaction('Tutor: dialog role and name, live log, Esc returns focus', async (page) => {
  await page.goto(url('/nremt/'));
  await page.waitForSelector('.lp-launch', { timeout: 15000 });
  await page.focus('.lp-launch');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.lp-panel', { timeout: 5000 });
  const sem = await page.evaluate(() => {
    const d = document.querySelector('.lp-panel');
    const name = d.getAttribute('aria-labelledby') && document.getElementById(d.getAttribute('aria-labelledby'));
    const log = d.querySelector('[aria-live]');
    return { role: d.getAttribute('role'), named: !!(name && name.textContent.trim()), live: !!log };
  });
  if (sem.role !== 'dialog') return `the panel's role is "${sem.role}", not dialog`;
  if (!sem.named) return 'the dialog has no accessible name';
  if (!sem.live) return 'answers do not land in an aria-live region';
  await page.waitForTimeout(150);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  const back = await page.evaluate(() => document.activeElement && document.activeElement.className);
  if (!/lp-launch/.test(back || '')) return `Esc left focus on "${back}", not the assistant button`;
  return '';
});

// Lesson 1's hands-on step can be finished from the keyboard alone: the shell
// slots are named buttons that take Enter and Space, and the add-to-shell
// buttons are the non-visual route. Continue must open.
await interaction('Atomic structure step 4: keyboard path to Continue', async (page) => {
  await page.goto(url('/ochem/lessons/atomic-structure.html'));
  await page.waitForSelector('#nextBtn', { timeout: 15000 });
  for (let i = 0; i < 3; i++) {
    await page.focus('#nextBtn');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(60);
  }
  await page.waitForSelector('.shell-slot', { timeout: 5000 });
  const named = await page.$$eval('.shell-slot', (els) => els.every((e) => e.getAttribute('role') === 'button' && e.getAttribute('tabindex') === '0' && /shell/.test(e.getAttribute('aria-label') || '')));
  if (!named) return 'a shell slot is not a named, focusable button';
  await page.focus('.shell-slot[data-key="k0"]');
  await page.keyboard.press('Enter');
  await page.focus('.shell-slot[data-key="k1"]');
  await page.keyboard.press(' ');
  for (let i = 0; i < 5; i++) {
    await page.focus('#addL');
    await page.keyboard.press('Enter');
  }
  const ok = await page.$eval('#nextBtn', (b) => !b.disabled);
  return ok ? '' : 'seven electrons placed by keyboard, but Continue stayed disabled';
});

// Dark mode is a choice in the account menu (the site opens light, owner
// 2026-11-16), so contrast is checked with dark picked too, on the pages
// where axe found dark-only failures.
for (const p of ['/ochem/learn.html', '/nremt/dashboard.html', '/ochem/dashboard.html', '/ochem/', '/']) {
  await interaction(`Dark-mode contrast: ${p}`, async (page) => {
    await page.addInitScript(() => { try { localStorage.setItem('nremt_theme', 'dark'); } catch (e) {} });
    await page.goto(url(p));
    // The tutor tip fades in at 1.2 s over 0.18 s; sampling mid-fade reads a
    // blended colour as a contrast failure, so wait until it has settled.
    await page.waitForTimeout(1600);
    const dark = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    if (dark !== 'dark') return 'the page did not open dark with dark picked';
    await page.addScriptTag({ content: axeSource });
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] } })).violations);
    if (!v.length) return '';
    const n = v[0].nodes.slice(0, 3).map((x) => x.target.join(' ')).join('; ');
    return `${v[0].nodes.length} contrast failure(s), e.g. ${n}`;
  }, { colorScheme: 'dark' });
}

await browser.close();
server.close();

console.log('');
for (const [id, why] of Object.entries(OFF)) console.log(`Rule "${id}" is off: ${why}`);
if (advisories) console.log(`\n${advisories} advisory finding(s) — reported, not failing.`);

if (failures) {
  console.error(`\n${failures} accessibility failure(s).`);
  if (check) process.exit(1);
} else {
  console.log(`\nNo serious or critical accessibility violations across ${PAGES.length} page shapes.`);
}
