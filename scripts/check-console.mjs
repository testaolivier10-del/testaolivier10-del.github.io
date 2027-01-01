/* Does the page actually work when a browser runs it?

   Everything else in CI reads the files. check-site.mjs proves a path resolves,
   check-weight.mjs proves a page is small, check-a11y.mjs proves the rendered
   DOM is usable. None of them proves the page RUNS. A typo'd property, a module
   that throws on load, a JSON fetch pointed at a file that moved, a listener
   bound to an element a refactor renamed: all of it parses, all of it passes
   every check here, and all of it is a dead page in front of a student.

   The site already knows this. errors.js exists precisely because "the errors
   worth hearing about are the ones early enough to stop a page working" — but
   it reports them from production, after somebody has already hit one. This is
   the same question asked before the commit lands.

   WHAT IT FAILS ON
   ----------------
     - an uncaught exception during load
     - anything written to console.error
     - a same-origin request that 404s or fails
     - the same id on two elements once the page has rendered

   The last one is here because this site builds most of its interactive DOM
   from template strings at runtime, where a duplicated id is invisible to any
   static scan and makes getElementById return the wrong element — silently,
   and only for whichever control lost.

   WHAT IT IGNORES, AND WHY
   ------------------------
   Cross-origin requests. The Supabase SDK and the analytics script come off
   third-party hosts, and whether those resolve says something about the CI
   runner's network rather than about this commit. A check that fails when
   somebody else's CDN has a bad afternoon gets switched off within a month,
   and then it is not checking anything. Same-origin is this repo's to get
   right, so same-origin is what is enforced.

   Ignoring them was not enough: they are now BLOCKED before they leave the
   browser (in its resolver since 2026-11-16, see BLOCK_ARGS; it was page.route). The one intermittent failure this check ever produced was two
   lesson pages timing out at page.goto — 'load' waits for every subresource,
   and a third-party script that hangs holds the whole page past 30 s. That
   is exactly the kind of failure the paragraph above says must not fail the
   build, and it did. Aborting cross-origin requests at the route makes the
   run deterministic (every page sees the same "CDN unreachable" it would see
   offline, which every script on the site already tolerates) and faster,
   since no page waits on a network it is not being judged on.

   EVERY page, not one per shape. check-a11y.mjs samples twelve templates
   because accessibility is a property of a template. A runtime error is a
   property of one page's own inline bootstrap, which is exactly where this
   site puts its per-page wiring — so sampling would look at the one file that
   cannot be wrong.

     node scripts/check-console.mjs            report everything
     node scripts/check-console.mjs --check    exit non-zero on a real failure

   Locally it needs `npm i --no-save playwright` once (and Chromium, via
   `npx playwright install chromium`). CI does exactly that for check-a11y.mjs
   and this reuses it. CHROMIUM_PATH overrides the browser binary.
*/
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync, statSync, createReadStream } from 'node:fs';
import { join, dirname, extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const check = process.argv.includes('--check');

/* Known-noisy pages, each with the reason. An entry with no reason is how a
   suite stops meaning anything — and an entry that no longer matches anything
   is the same rot one step later, so an unused one fails this check rather
   than sitting here implying a problem that was fixed years ago.

   Empty, deliberately: every page on the site currently loads clean. */
const IGNORE = new Map([]);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary',
  '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.ico': 'image/x-icon',
};

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules' || name === 'scripts') continue; // .git, .claude (agent worktrees)
    const full = join(dir, name);
    // anatomy-physiology/data holds A&P sources (notes are HTML fragments).
    if (statSync(full).isDirectory()) { if (!full.endsWith(join('anatomy-physiology', 'data')) && !full.endsWith(join('bio', 'data')) && !full.endsWith(join('chem', 'data')) && !full.endsWith(join('physics', 'data')) && !full.endsWith(join('calculus', 'data')) && !full.endsWith(join('statistics', 'data')) && !full.endsWith(join('environmental-science', 'data')) && !full.endsWith(join('psychology', 'data')) && !full.endsWith(join('precalculus', 'data')) && !full.endsWith(join('macroeconomics', 'data')) && !full.endsWith(join('microeconomics', 'data')) && !full.endsWith(join('human-geography', 'data')) && !full.endsWith(join('genetics', 'data')) && !full.endsWith(join('nutrition', 'data')) && !full.endsWith(join('developmentalpsychology', 'data')) && !full.endsWith(join('sociology', 'data')) && !full.endsWith(join('intropsychology', 'data')) && !full.endsWith(join('collegecalculus', 'data')) && !full.endsWith(join('generalbiology', 'data')) && !full.endsWith(join('immunology', 'data')) && !full.endsWith(join('biostatistics', 'data')) && !full.endsWith(join('humanphysiology', 'data')) && !full.endsWith(join('ecology', 'data')) && !full.endsWith(join('evolution', 'data')) && !full.endsWith(join('collegephysics', 'data')) && !full.endsWith(join('generalchemistry', 'data')) && !full.endsWith(join('cellbiology', 'data')) && !full.endsWith(join('microbiology', 'data')) && !full.endsWith(join('biochemistry', 'data')) && !full.endsWith(join('genetics', 'data')) && !full.endsWith(join('calculus-bc', 'data'))) walk(full, out); }
    else if (extname(name) === '.html') out.push(full);
  }
  return out;
}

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

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch (e) {
  console.error('This check needs playwright:');
  console.error('  npm i --no-save playwright && npx playwright install chromium');
  console.error(`(${e.message})`);
  // Not a failure. A contributor without it installed should still be able to
  // run everything else; CI installs it and does not take this branch.
  process.exit(0);
}

const PORT = Number(process.env.CHECK_CONSOLE_PORT || process.env.CONSOLE_PORT) || 8732;
const ORIGIN = `http://localhost:${PORT}`;
/* The thirteen redirect stubs at the site root are a <meta http-equiv="refresh">
   and one link, no script at all, and each one's target is itself in this
   list. Loading a stub tested nothing and produced the check's only remaining
   intermittent failure: Playwright's own injected evaluation occasionally
   lands while the meta refresh is navigating away, and Chromium reports it
   as a CSP "unsafe-eval" refusal on a page that contains no JavaScript. */
const isRedirectStub = (f) => /<meta http-equiv="refresh"/i.test(readFileSync(f, 'utf8'));
const pages = walk(ROOT).filter((f) => !isRedirectStub(f)).map((f) => '/' + relative(ROOT, f).split(/[\\/]/).join('/'));
pages.sort();

const server = await serve(PORT);
/* Third-party hosts are blocked in the browser's own resolver, not with page.route (2026-11-16). A function
   route makes Playwright intercept EVERY request, same-origin ones too, and hold each one until this Node
   process (which is also serving the files and handling every page event) answers it. With 8 pages at once on
   a busy runner, one page in about 3,400 now and then never reached 'load', on a different notes or lesson
   page each time (bio feedback, calculus-bc concavity, candidates-test, chem, precalculus, APES: PRs #212 to
   #220), even on the 60 s retry. The resolver rule fails every outside host at once (as offline would) with no
   interception, and the proxy flag keeps a CI or sandbox proxy out of the loop. Nothing the check judges
   changes: same-origin requests, errors and ids are watched exactly as before. */
const BLOCK_ARGS = ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1', '--no-proxy-server'];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: BLOCK_ARGS });

console.log(`Loading ${pages.length} pages in Chromium.\n`);

/* Pages are independent, so they run several at a time — serially this is four
   minutes, which is long enough that somebody starts skipping it. Eight rather
   than six because the per-page cost is now mostly Chromium's own parse and
   layout rather than waiting on the network, and the CI runner has the cores
   for it. */
const CONCURRENCY = 8;
const results = [];

async function visit(path) {
  const first = await visitOnce(path, 30000);
  if (!first.timedOut) return first;
  const again = await visitOnce(path, 60000);
  if (!again.timedOut) return again;
  again.problems.push(`navigation: 'load' not reached (30 s, then 60 s in a fresh context); still open: ${again.open.join(', ') || 'no same-origin request'}`);
  return { path, problems: again.problems };
}

async function visitOnce(path, ms) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const problems = [];
  const sameOrigin = (url) => url.startsWith(ORIGIN);

  // Everything off this origin fails in the resolver (BLOCK_ARGS above). See the header: the check never
  // judged these requests, and letting them run made it flaky.
  const pending = new Set();
  page.on('request', (r) => { if (sameOrigin(r.url())) pending.add(r); });
  page.on('requestfinished', (r) => pending.delete(r));

  page.on('pageerror', (e) => problems.push(`uncaught exception: ${e.message.split('\n')[0]}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    // "Failed to load resource" is the console's echo of a request that the
    // network listeners below already judge on origin. Reporting it here too
    // would fail the build for a third-party host being down.
    if (/Failed to load resource/i.test(text)) return;
    problems.push(`console.error: ${text.slice(0, 200)}`);
  });
  page.on('requestfailed', (r) => {
    pending.delete(r);
    if (sameOrigin(r.url())) problems.push(`request failed: ${r.url().slice(ORIGIN.length)} (${r.failure()?.errorText})`);
  });
  page.on('response', (r) => {
    if (sameOrigin(r.url()) && r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url().slice(ORIGIN.length)}`);
  });

  try {
    /* A navigation timeout is retried once, in a fresh context (see visit() below), and a second timeout
       fails the page and names the same-origin requests still open, so a real hang can be read from the log. */
    try {
      await page.goto(ORIGIN + path, { waitUntil: 'load', timeout: ms });
    } catch (e) {
      if (/Timeout/.test(String(e && e.message))) {
        const open = [...pending].map((r) => r.url().slice(ORIGIN.length)).slice(0, 5);
        await ctx.close();
        return { path, problems, timedOut: true, open };
      }
      throw e;
    }
    // Deferred scripts have run by 'load', but this site's per-page bootstraps
    // wait for DOMContentLoaded and then render. Give that work a moment to
    // throw before deciding the page is clean.
    // Same reason as scripts/check-a11y.mjs: a page whose content is fetched
    // says when it has arrived, and an error thrown while rendering it would
    // otherwise land after this check had stopped listening.
    await page.waitForFunction(
      () => !document.documentElement.hasAttribute('data-content-async') ||
            document.documentElement.hasAttribute('data-content-ready'),
      null,
      { timeout: 15000 }
    ).catch(() => {});
    // Deferred scripts and DOMContentLoaded handlers have all run by 'load',
    // and a page that fetches its content has just said so above. What is
    // left is microtask and animation-frame work, which is milliseconds; a
    // quarter second is generous for that, where the full second this used
    // to wait was a third of the whole run spent asleep.
    await page.waitForTimeout(250);
    const dups = await page.evaluate(() => {
      const counts = {};
      for (const el of document.querySelectorAll('[id]')) counts[el.id] = (counts[el.id] || 0) + 1;
      return Object.entries(counts).filter(([, n]) => n > 1).map(([id, n]) => `${id} (${n}x)`);
    });
    if (dups.length) problems.push(`duplicate id after render: ${dups.join(', ')}`);
  } catch (e) {
    problems.push(`navigation: ${e.message.split('\n')[0]}`);
  }

  await ctx.close();
  return { path, problems };
}

const queue = pages.slice();
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    results.push(await visit(next));
  }
}));

/* Flows: a page that loads clean can still fail at the one thing it is for.
   A&P course search once caught its own error and only printed "The search
   engine did not load" (a name collision with site-chrome.js, audit 2026-10
   fix 6), which no listener above sees. So this types a query into the search
   box on the A&P Learn page, follows the form to the course search page and
   requires results there. */
async function flowAnpSearch() {
  const path = '/anatomy-physiology/learn.html → search';
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const problems = [];
  await page.route((url) => !url.href.startsWith(ORIGIN), (route) => route.abort('blockedbyclient'));
  page.on('pageerror', (e) => problems.push(`uncaught exception: ${e.message.split('\n')[0]}`));
  try {
    await page.goto(ORIGIN + '/anatomy-physiology/learn.html', { waitUntil: 'load', timeout: 30000 });
    const box = page.locator('form.anp-toc-search input[name="q"]').first();
    await box.fill('sodium', { force: true });
    await Promise.all([page.waitForURL(/search\.html\?q=sodium/, { timeout: 15000 }), box.press('Enter')]);
    await page.waitForSelector('#anp-sr-results .cx-sr-hit', { timeout: 15000 });
    const status = await page.textContent('#anp-sr-status');
    if (/did not load/i.test(status || '')) problems.push(`search status: ${status}`);
  } catch (e) {
    problems.push(`A&P search returned no results: ${e.message.split('\n')[0]}`);
  }
  await ctx.close();
  return { path, problems };
}
results.push(await flowAnpSearch());

/* A&P Practice, Review and Exams load the bank's index, then only the
   chapters a set draws from, and explanations after an answer (audit 2026-10:
   they fetched 54 files first). Each flow runs the page for real and checks
   both that it works and what it fetched. */
async function anpFlow(name, fn) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const problems = [], bank = [];
  await page.route((url) => !url.href.startsWith(ORIGIN), (route) => route.abort('blockedbyclient'));
  page.on('pageerror', (e) => problems.push(`uncaught exception: ${e.message.split('\n')[0]}`));
  page.on('request', (r) => { const m = r.url().match(/assets\/bank\/([\w-]+\.json)/); if (m) bank.push(m[1]); });
  try { await fn(page, bank, problems); } catch (e) { problems.push(`${name}: ${e.message.split('\n')[0]}`); }
  await ctx.close();
  return { path: name, problems };
}
// Answers whatever the question is (first option, or Check as it stands).
async function answerOne(page) {
  const opt = page.locator('.anp-q .anp-opt').first();
  if (await opt.count()) await opt.click();
  const check = page.locator('.anp-q .anp-check');
  if (await check.count() && await check.isVisible()) await check.click();
}
results.push(await anpFlow('/anatomy-physiology/practice.html (flow)', async (page, bank, problems) => {
  await page.goto(ORIGIN + '/anatomy-physiology/practice.html?topic=blood-composition', { waitUntil: 'load', timeout: 30000 });
  // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
  await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
  await page.click('#ppGo');
  await page.waitForSelector('.anp-pr-stage .anp-q', { timeout: 15000 });
  if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
  await answerOne(page);
  await page.waitForSelector('.anp-q-feedback .anp-verdict', { timeout: 15000 });
  const fb = await page.textContent('.anp-q-feedback');
  if (!fb || fb.replace(/\s+/g, ' ').trim().length < 40) problems.push('no explanation after answering');
  const want = ['blood-why.json', 'blood.json', 'index.json'];
  if (bank.slice().sort().join() !== want.join()) problems.push(`fetched ${bank.join(', ')}; expected only ${want.join(', ')}`);
}));
// Review runs in Practice now (owner 2026-12-13): review.html redirects, so the due flow starts at practice.html.
results.push(await anpFlow('/anatomy-physiology/practice.html?go=1&from=due (flow)', async (page, bank, problems) => {
  // One due miss from the urinary chapter, written the way AnpCore stores it.
  await page.addInitScript(() => {
    const t = Date.now() - 60000;
    localStorage.setItem('anp_progress_v1', JSON.stringify({ v: 1, q: { 'anp-nephron-1': { t: 'nephron', k: [], l: 'r', d: 1, n: 1, c: 0, right: 0, seen: t, due: t, ivl: 0, ease: 2.3, lapses: 1, src: 'q' } }, lessons: {} }));
  });
  await page.goto(ORIGIN + '/anatomy-physiology/practice.html?go=1&from=due', { waitUntil: 'load', timeout: 30000 });
  await page.waitForSelector('.anp-pr-stage .anp-q', { timeout: 15000 });
  await answerOne(page);
  await page.waitForSelector('.anp-q-feedback .anp-verdict', { timeout: 15000 });
  const want = ['index.json', 'urinary-why.json', 'urinary.json'];
  if (bank.slice().sort().join() !== want.join()) problems.push(`fetched ${bank.join(', ')}; expected only ${want.join(', ')}`);
}));
results.push(await anpFlow('/anatomy-physiology/exams.html (flow)', async (page, bank, problems) => {
  await page.goto(ORIGIN + '/anatomy-physiology/exams.html', { waitUntil: 'load', timeout: 30000 });
  await page.waitForSelector('.anp-ex-setup .anp-pr-start:not([disabled])', { timeout: 15000 });
  await page.click('.anp-ex-setup .anp-pr-start');
  await page.waitForSelector('.anp-ex-run .anp-q', { timeout: 15000 });
  if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched during the exam: ${bank.join(', ')}`);
  if (bank.length > 3) problems.push(`a unit quiz fetched ${bank.length} bank files: ${bank.join(', ')}`);
  await answerOne(page);
  await page.click('.anp-ex-finish');
  const yes = page.locator('.anp-ex-yes');
  if (await yes.isVisible()) await yes.click();
  await page.waitForSelector('.anp-ex-results', { timeout: 15000 });
  if (!/Why:/.test(await page.textContent('.anp-ex-results'))) problems.push('the exam review shows no explanations');
}));
/* AP® Biology Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (bio/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'bio', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/bio/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/bio/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.bio-pr-stage .bio-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.bio-pr-stage .bio-q').first();
      const opt = q.locator('.bio-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.bio-num input, input[inputmode]').count()) await q.locator('.bio-num input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.bio-dir').all()) await g.locator('button, [role="radio"]').first().click();
      const check = page.locator('.bio-pr-stage .bio-q .bio-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.bio-q-feedback .bio-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Chemistry Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (chem/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'chem', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/chem/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/chem/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.chem-pr-stage .chem-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.chem-pr-stage .chem-q').first();
      const opt = q.locator('.chem-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.chem-num input, input[inputmode]').count()) await q.locator('.chem-num input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.chem-dir').all()) await g.locator('button, [role="radio"]').first().click();
      const check = page.locator('.chem-pr-stage .chem-q .chem-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.chem-q-feedback .chem-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Physics 1 Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (physics/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'physics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/physics/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/physics/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.phys-pr-stage .phys-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.phys-pr-stage .phys-q').first();
      const opt = q.locator('.phys-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.phys-num input, input[inputmode]').count()) await q.locator('.phys-num input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.phys-dir').all()) await g.locator('button, [role="radio"]').first().click();
      const check = page.locator('.phys-pr-stage .phys-q .phys-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.phys-q-feedback .phys-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Calculus BC Practice, the same once a unit is published (AB's runtime, BC's bank). */
{
  const idx = join(ROOT, 'calculus-bc', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/calculus-bc/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/calculus-bc/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.calc-pr-stage .calc-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      const q = page.locator('.calc-pr-stage .calc-q').first();
      const opt = q.locator('.calc-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.calc-num input, .calc-expr input, input[inputmode]').count()) await q.locator('.calc-num input, .calc-expr input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.calc-dir').all()) await g.locator('button, [role="radio"]').first().click();
      const check = page.locator('.calc-pr-stage .calc-q .calc-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.calc-q-feedback .calc-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Calculus AB Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (calculus/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'calculus', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/calculus/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/calculus/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.calc-pr-stage .calc-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.calc-pr-stage .calc-q').first();
      const opt = q.locator('.calc-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.calc-num input, .calc-expr input, input[inputmode]').count()) await q.locator('.calc-num input, .calc-expr input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.calc-dir').all()) await g.locator('button, [role="radio"]').first().click();
      const check = page.locator('.calc-pr-stage .calc-q .calc-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.calc-q-feedback .calc-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Precalculus Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (precalculus/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'precalculus', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/precalculus/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/precalculus/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.pcalc-pr-stage .pcalc-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.pcalc-pr-stage .pcalc-q').first();
      const opt = q.locator('.pcalc-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.pcalc-num input, .pcalc-expr input, input[inputmode]').count()) await q.locator('.pcalc-num input, .pcalc-expr input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.pcalc-dir').all()) await g.locator('button, [role="radio"]').first().click();
      const check = page.locator('.pcalc-pr-stage .pcalc-q .pcalc-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.pcalc-q-feedback .pcalc-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Statistics Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (statistics/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'statistics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/statistics/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/statistics/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.stat-pr-stage .stat-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.stat-pr-stage .stat-q').first();
      const opt = q.locator('.stat-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.stat-num input, .stat-expr input, input[inputmode]').count()) await q.locator('.stat-num input, .stat-expr input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.stat-dir').all()) await g.locator('button, [role="radio"]').first().click();
      const check = page.locator('.stat-pr-stage .stat-q .stat-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.stat-q-feedback .stat-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Environmental Science Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (environmental-science/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'environmental-science', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/environmental-science/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/environmental-science/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.env-pr-stage .env-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.env-pr-stage .env-q').first();
      const opt = q.locator('.env-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.env-num input, .env-expr input, input[inputmode]').count()) await q.locator('.env-num input, .env-expr input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.env-dir').all()) await g.locator('button, [role="radio"]').first().click();
      // A "Make it specific" item: one choice per blank (the set is shuffled, so it can come first).
      for (const sel of await q.locator('select[data-slot]').all()) await sel.selectOption({ index: 1 });
      const check = page.locator('.env-pr-stage .env-q .env-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.env-q-feedback .env-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Psychology Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (psychology/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'psychology', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/psychology/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/psychology/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.psy-pr-stage .psy-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.psy-pr-stage .psy-q').first();
      const opt = q.locator('.psy-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.psy-num input, .psy-expr input, input[inputmode]').count()) await q.locator('.psy-num input, .psy-expr input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.psy-dir').all()) await g.locator('button, [role="radio"]').first().click();
      // A "Make it specific" item: one choice per blank (the set is shuffled, so it can come first).
      for (const sel of await q.locator('select[data-slot]').all()) await sel.selectOption({ index: 1 });
      const check = page.locator('.psy-pr-stage .psy-q .psy-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.psy-q-feedback .psy-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Macroeconomics Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (macroeconomics/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'macroeconomics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/macroeconomics/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/macroeconomics/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.mac-pr-stage .mac-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.mac-pr-stage .mac-q').first();
      const opt = q.locator('.mac-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.mac-num input, .mac-expr input, input[inputmode]').count()) await q.locator('.mac-num input, .mac-expr input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.mac-dir').all()) await g.locator('button, [role="radio"]').first().click();
      // A "Make it specific" item: one choice per blank (the set is shuffled, so it can come first).
      for (const sel of await q.locator('select[data-slot]').all()) await sel.selectOption({ index: 1 });
      const check = page.locator('.mac-pr-stage .mac-q .mac-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.mac-q-feedback .mac-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* AP® Microeconomics Practice, once a unit is published: the first published topic's
   set loads the bank index, then that unit's file, and explanations only
   after an answer. Nothing to run before then (microeconomics/assets/notes-index.json
   is empty), so the flow is data-driven like the course itself. */
{
  const idx = join(ROOT, 'microeconomics', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/microeconomics/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/microeconomics/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      // The Practice panel's Start, once the panel has read the topic from the address (after the index loads).
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.mic-pr-stage .mic-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      // Whatever kind comes first: an option, a number, a prediction table
      // (one choice per row) or an order (checked as it stands).
      const q = page.locator('.mic-pr-stage .mic-q').first();
      const opt = q.locator('.mic-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.mic-num input, .mic-expr input, input[inputmode]').count()) await q.locator('.mic-num input, .mic-expr input, input[inputmode]').first().fill('1');
      else for (const g of await q.locator('.mic-dir').all()) await g.locator('button, [role="radio"]').first().click();
      // A "Make it specific" item: one choice per blank (the set is shuffled, so it can come first).
      for (const sel of await q.locator('select[data-slot]').all()) await sel.selectOption({ index: 1 });
      const check = page.locator('.mic-pr-stage .mic-q .mic-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.mic-q-feedback .mic-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
/* Genetics Practice (live since 2026-12-16): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/genetics/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/genetics/practice.html?topic=one-gene-crosses', { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
    await page.click('#ppGo');
    await page.waitForSelector('.gen-pr-stage .gen-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Biochemistry Practice (live since 2026-12-27): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/biochemistry/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/biochemistry/practice.html?topic=buffers', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.bch-pr-stage .bch-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Microbiology Practice (live since 2026-12-27): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/microbiology/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/microbiology/practice.html?topic=generation-time', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.mbi-pr-stage .mbi-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Cell and Molecular Biology Practice (live since 2026-12-27): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/cellbiology/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/cellbiology/practice.html?topic=cell-size', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.cel-pr-stage .cel-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* General Chemistry Practice (live since 2026-12-28): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/generalchemistry/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/generalchemistry/practice.html?topic=dimensional-analysis', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.gch-pr-stage .gch-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* College Physics Practice (live since 2026-12-28): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/collegephysics/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/collegephysics/practice.html?topic=inclined-planes', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.cph-pr-stage .cph-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Evolution Practice (live since 2026-12-28): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/evolution/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/evolution/practice.html?topic=hardy-weinberg-principle', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.evo-pr-stage .evo-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* General Biology Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/generalbiology/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/generalbiology/practice.html?topic=levels-of-organization', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.gbi-pr-stage .gbi-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Biostatistics Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/biostatistics/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/biostatistics/practice.html?topic=variable-types', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.bst-pr-stage .bst-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Human Physiology Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/humanphysiology/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/humanphysiology/practice.html?topic=homeostasis', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.hph-pr-stage .hph-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Ecology Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/ecology/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/ecology/practice.html?topic=experiments-ecology', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.eco-pr-stage .eco-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Immunology Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/immunology/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/immunology/practice.html?topic=history-of-immunology', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.imm-pr-stage .imm-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Calculus Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/collegecalculus/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/collegecalculus/practice.html?topic=function-families', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.ccl-pr-stage .ccl-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Introductory Psychology Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/intropsychology/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/intropsychology/practice.html?topic=psychology-history', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.ips-pr-stage .ips-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Sociology Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/sociology/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/sociology/practice.html?topic=sociological-imagination', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.sgy-pr-stage .sgy-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Developmental Psychology Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/developmentalpsychology/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/developmentalpsychology/practice.html?topic=periods-domains', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.dvp-pr-stage .dvp-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* Nutrition Practice (live since 2027-01-01): a topic's set loads the bank index, then that chapter's file, and
   explanations only after an answer. */
{
  results.push(await anpFlow('/nutrition/practice.html (flow)', async (page, bank, problems) => {
    await page.goto(ORIGIN + '/nutrition/practice.html?topic=six-nutrients', { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ppGo[href*="topic="]', { timeout: 15000 }); // a selector, because a polled function needs eval, which the page's security policy refuses
    await page.click('#ppGo');
    await page.waitForSelector('.ntr-pr-stage .ntr-q', { timeout: 15000 });
    if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
    if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
  }));
}
/* AP® Human Geography Practice (live since its launch, docs/aphug-spec.md decision 11): the first published
   topic's set loads the bank index, then that unit's file, and explanations only after an answer. A model item
   (pieces placed into slots) is answered by placing the first piece left into each slot in turn. */
{
  const idx = join(ROOT, 'human-geography', 'assets', 'notes-index.json');
  const first = existsSync(idx) ? JSON.parse(readFileSync(idx, 'utf8'))[0] : null;
  if (first) {
    const topic = String(first.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
    results.push(await anpFlow('/human-geography/practice.html (flow)', async (page, bank, problems) => {
      await page.goto(ORIGIN + '/human-geography/practice.html?topic=' + topic, { waitUntil: 'load', timeout: 30000 });
      await page.waitForFunction(() => /[?&]topic=/.test(document.getElementById('ppGo')?.getAttribute('href') || ''), null, { timeout: 15000 });
      await page.click('#ppGo');
      await page.waitForSelector('.hug-pr-stage .hug-q', { timeout: 15000 });
      if (bank.some((f) => f.endsWith('-why.json'))) problems.push(`explanations fetched before an answer: ${bank.join(', ')}`);
      const q = page.locator('.hug-pr-stage .hug-q').first();
      const opt = q.locator('.hug-opt').first();
      if (await opt.count()) await opt.click();
      else if (await q.locator('.hug-num input, input[inputmode]').count()) await q.locator('.hug-num input, input[inputmode]').first().fill('1');
      else {
        const slots = q.locator('.hug-model-slot');
        for (let i = 0; i < await slots.count(); i++) {
          const piece = q.locator('.hug-model-tray .hug-model-piece:visible').first();
          if (!(await piece.count())) break;
          await piece.click();
          await slots.nth(i).click();
        }
      }
      for (const sel of await q.locator('select[data-slot]').all()) await sel.selectOption({ index: 1 });
      const check = page.locator('.hug-pr-stage .hug-q .hug-check').first();
      if (await check.count() && await check.isVisible()) await check.click();
      await page.waitForSelector('.hug-q-feedback .hug-verdict', { timeout: 15000 });
      if (!bank.includes('index.json')) problems.push(`the bank index was not loaded first: ${bank.join(', ')}`);
    }));
  }
}
results.sort((a, b) => a.path.localeCompare(b.path));

let failures = 0;
let ignored = 0;
const fired = new Set();
for (const { path, problems } of results) {
  if (!problems.length) continue;
  const reason = IGNORE.get(path);
  if (reason) {
    ignored++;
    fired.add(path);
    console.log(`[skip] ${path}`);
    console.log(`       ${reason}`);
    for (const p of problems) console.log(`       - ${p}`);
    continue;
  }
  failures++;
  console.log(`[FAIL] ${path}`);
  for (const p of problems) console.log(`       - ${p}`);
}

await browser.close();
server.close();

/* An ignore entry that stopped matching means the problem it describes is
   gone. Leaving it behind is how the next reader concludes a page is broken
   when it is not. */
for (const [path, reason] of IGNORE) {
  if (fired.has(path)) continue;
  failures++;
  console.log(`[FAIL] ${path} is on the ignore list but loaded clean.`);
  console.log(`       Remove the entry — "${reason}" no longer applies.`);
}

const clean = results.length - failures - ignored;
console.log(`\n${clean} of ${results.length} pages loaded clean` + (ignored ? `, ${ignored} ignored with a reason` : '') + '.');

if (failures) {
  console.error(`\n${failures} page(s) reported a runtime problem.`);
  if (check) process.exit(1);
} else {
  console.log('No runtime errors, failed same-origin requests or duplicate ids.');
}
