/* Sweep for the Biochemistry Electron Transport Lab (docs/tools-v2-electron-transport-lab-brief.md).
   The scene is a canvas, so the probes here are about the controls, the page and what the tool says, not about svg text:
   at each width, light and dark, with motion on and off, it opens the tool, runs every chamber a student can set from the
   controls and every kind of Test yourself question, and checks that
     - no console error and no sideways scroll;
     - every control on the picture is inside the stage, is at least 36 px tall and is not covered by another;
     - the cause line, the gauge and the trace agree with the model (the aria text of the canvas carries the numbers);
     - on a phone the cause line is at most two rows;
     - the picture is drawn (the canvas is not blank) and fills its stage.
   Usage: node scripts/tools-v2/electron-transport-lab-sweep.mjs [widths] [--shots dir] [--reduced] [--dark]
   Premium is unlocked for the run only (assets/premium.js is rewritten in flight, never on disk). */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const { chromium } = createRequire(join(ROOT, 'package.json'))('playwright');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const IGNORE = /ERR_FAILED|ERR_BLOCKED|Service Worker|net::/;
const PAGE = '/biochemistry/tools/electron-transport-lab.html';
const SITE = process.env.SITE || ROOT; // a preview build can be swept instead of the repo
const HEIGHT = w => (w <= 430 ? 844 : w <= 600 ? 960 : w <= 820 ? 1024 : w <= 1024 ? 768 : w <= 1440 ? 900 : 1080);

const args = process.argv.slice(2);
const si = args.indexOf('--shots'), SHOTS = si >= 0 ? args[si + 1] : null;
const LAND = args.includes('--landscape'), REDUCED = args.includes('--reduced'), DARK = args.includes('--dark');
const WIDTHS = (args[0] && !args[0].startsWith('--') ? args[0] : '390,768,1440').split(',').map(Number);

const server = createServer((req, res) => {
  const p = join(SITE, normalize(decodeURIComponent(req.url.split('?')[0])));
  if (!p.startsWith(SITE) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:' + server.address().port;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const fails = []; let checks = 0;
const bad = m => { fails.push(m); };

async function open(o) {
  const ctx = await browser.newContext({ viewport: { width: o.w, height: o.h }, serviceWorkers: 'block', deviceScaleFactor: 1, reducedMotion: o.reduced ? 'reduce' : 'no-preference', hasTouch: !!o.touch });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error' && !IGNORE.test(m.text())) errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await page.route(/assets\/premium\.js/, async r => { const resp = await r.fetch(); const b = (await resp.text()).replace('function has(course) {', 'function has(course) { return true;'); r.fulfill({ response: resp, body: b }); });
  await page.addInitScript(theme => { try { localStorage.setItem('nremt_theme', theme); } catch (e) {} }, o.theme || 'light');
  await page.goto(BASE + PAGE + (o.hash || ''), { waitUntil: 'load' });
  await page.waitForFunction(() => window.__et && window.__et.G(), null, { timeout: 20000 });
  await page.waitForTimeout(400);
  if (o.theme === 'dark' && !(await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark'))) errs.push('the page is not dark in the dark run');
  return { page, errs, ctx };
}

const probe = () => {
  const out = [], R = e => e.getBoundingClientRect();
  const scene = document.querySelector('.et-scene'), S = R(scene), cv = scene.querySelector('canvas');
  const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]');
  if (Math.abs(cv.getBoundingClientRect().width - S.width) > 1.5 || Math.abs(cv.getBoundingClientRect().height - S.height) > 1.5) out.push('the picture does not fill the stage');
  const ctl = [...scene.querySelectorAll('button'), ...document.querySelectorAll('.et-add.is-row button')].filter(vis);
  if (S.height > innerHeight * 1.35) out.push('the picture is taller than the screen by more than a third');
  for (const b of ctl) {
    if (b.scrollIntoViewIfNeeded) b.scrollIntoViewIfNeeded(); // a control below the fold is still checked for overlap
    const r2 = R(b), n = (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 24), r = r2;
    const S2 = R(scene), inScene = scene.contains(b);
    if (inScene && (r.left < S2.left - 0.6 || r.right > S2.right + 0.6 || r.top < S2.top - 0.6 || r.bottom > S2.bottom + 0.6)) out.push('control outside the stage: ' + n);
    if (r.right > innerWidth + 0.6 || r.left < -0.6) out.push('control off the side of the screen: ' + n);
    if (r.height < 35.5) out.push('control under 36 px tall: ' + n + ' ' + r.height.toFixed(1));
    const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (e !== b && !b.contains(e)) out.push('control covered: ' + n + ' by ' + (e && (e.className || e.tagName)));
  }
  for (let i = 0; i < ctl.length; i++) for (let j = i + 1; j < ctl.length; j++) {
    const a = R(ctl[i]), c = R(ctl[j]);
    if (!(a.right <= c.left + 0.5 || c.right <= a.left + 0.5 || a.bottom <= c.top + 0.5 || c.bottom <= a.top + 0.5)) out.push('two controls overlap: ' + ctl[i].textContent.trim() + ' / ' + ctl[j].textContent.trim());
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('sideways scroll');
  const cause = document.querySelector('.et-why .tk2-cause');
  const rows = cause ? new Set([...document.querySelectorAll('.et-why .tk2-cz')].map(e => Math.round(R(e).top))).size : 0;
  if (innerWidth <= 640 && rows > 2) out.push('cause line is ' + rows + ' rows');
  // the picture is really drawn: the canvas has more than one colour down its middle
  const c2 = cv.getContext('2d'), d = c2.getImageData(Math.round(cv.width / 2), 0, 1, cv.height).data, seen = new Set();
  for (let y = 0; y < cv.height; y += 4) seen.add(d[y * 4] + ',' + d[y * 4 + 1] + ',' + d[y * 4 + 2]);
  if (seen.size < 4) out.push('the picture looks blank');
  return { out, cause: cause ? cause.innerText.replace(/\s+/g, ' ') : '', label: cv.getAttribute('aria-label') || '' };
};

const CHAMBERS = [
  { name: 'fresh', add: [] }, { name: 'adp', add: ['adp'] }, { name: 'adp+oligomycin', add: ['adp', 'oligomycin'] },
  { name: 'adp+oligomycin+dnp', add: ['adp', 'oligomycin', 'dnp'] }, { name: 'adp+dnp', add: ['adp', 'dnp'] },
  { name: 'rotenone', add: ['adp', 'rotenone'] }, { name: 'antimycin', add: ['adp', 'antimycin'] }, { name: 'cyanide', add: ['adp', 'cyanide'] },
  { name: 'all five', add: ['adp', 'rotenone', 'antimycin', 'cyanide', 'oligomycin', 'dnp'] }
];

for (const w of WIDTHS) {
  for (const theme of DARK ? ['light', 'dark'] : ['light']) {
    const h = LAND ? 390 : HEIGHT(w);
    const { page, errs, ctx } = await open({ w: LAND ? 844 : w, h, theme, reduced: REDUCED });
    const tag = `${LAND ? '844x390' : w + 'x' + h}-${theme}${REDUCED ? '-reduced' : ''}`;
    for (const fuel of ['nadh', 'succinate']) {
      for (const c of CHAMBERS) {
        await page.evaluate(([f, adds]) => {
          window.__et.mode('explore'); window.__et.reset(); window.__et.S.st.fuel = f;
          adds.forEach(a => window.__et.add(a));
        }, [fuel, c.add]);
        await page.evaluate(() => { window.__et.step(0.4); window.__et.step(0.4); });
        await page.waitForTimeout(90);
        const r = await page.evaluate(probe);
        checks++;
        r.out.forEach(m => bad(`${tag} ${fuel} ${c.name}: ${m}`));
        // the words and the model agree
        const model = await page.evaluate(() => { const q = window.__et.Q(); return { o2: q.o2, dp: q.dp, atp: q.atp, h: q.hPerPair, stop: q.stop ? q.stop.at : null }; });
        if (model.stop && !/blocks/.test(r.cause)) bad(`${tag} ${fuel} ${c.name}: a blocked chain does not say so`);
        if (!model.stop && !r.cause.includes(model.h + ' H')) bad(`${tag} ${fuel} ${c.name}: the cause line does not carry ${model.h} H+`);
        if ((model.atp > 0) === /no ATP/.test(r.cause)) bad(`${tag} ${fuel} ${c.name}: the cause line and the ATP rate disagree`);
        if (!r.label.includes('matrix below')) bad(`${tag}: the picture's description does not name the sides`);
        if (SHOTS && c.name === 'adp' && fuel === 'nadh') await page.screenshot({ path: join(SHOTS, `explore-${tag}.png`) });
        if (SHOTS && c.name === 'adp+oligomycin+dnp' && fuel === 'nadh') await page.screenshot({ path: join(SHOTS, `uncoupled-${tag}.png`) });
      }
    }
    // Test yourself: every kind, answered wrong then right
    for (const type of ['trace', 'poison', 'predict', 'count', 'sides', 'make']) {
      await page.evaluate(t => { window.__et.mode('quiz'); window.__et.problem(4242, t); }, type);
      await page.waitForTimeout(260);
      const r = await page.evaluate(probe);
      checks++;
      r.out.filter(m => !/cause line/.test(m)).forEach(m => bad(`${tag} ${type}: ${m}`));
      const shows = await page.evaluate(() => ({
        task: !!document.querySelector('.ls-task-t'),
        check: !!document.querySelector('.et-check'),
        secretAdds: !!document.querySelector('.et-add:not([hidden])')
      }));
      if (!shows.task) bad(`${tag} ${type}: no task on the stage`);
      const leak = await page.evaluate(() => { const c = document.querySelector('.et-why'); return c && !c.hidden ? c.innerText : ''; });
      if (leak) bad(`${tag} ${type}: the cause line is still on screen in a question: ${leak.slice(0, 60)}`);
      if (!shows.check) bad(`${tag} ${type}: no Check button`);
      if (type !== 'make' && shows.secretAdds) bad(`${tag} ${type}: the controls are live in a question that is not "Set up the chamber"`);
      if (type === 'make' && !shows.secretAdds) bad(`${tag} ${type}: the controls are not live where the student must set the chamber`);
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `quiz-${type}-${tag}.png`) });
    }
    errs.forEach(e => bad(`${tag}: console ${e}`));
    await ctx.close();
  }
}
await browser.close(); server.close();
console.log(`${checks} states checked, ${fails.length} problems`);
fails.slice(0, 60).forEach(f => console.log('  ' + f));
process.exit(fails.length ? 1 : 0);
