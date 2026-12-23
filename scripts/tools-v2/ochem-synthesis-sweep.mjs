/* Tools v2 layout sweep for the Organic Chemistry Synthesis Trainer (docs/tools-v2-ochem-synthesis-brief.md).

   Explore is a bench: a shelf of reagent bottles over a row of flasks. At each state it asserts:
     - nothing drawn is clipped by the picture (bottles, flasks, the molecules in them, their names);
     - no name, reagent or label under 11 px, and no two of them overlap;
     - the molecule and its name stay inside their flask, and the liquid inside the glass;
     - the shelf holds exactly the reactions the engine allows from the molecule in the last flask, and the cause
       line names that molecule;
     - on a phone the cause line is at most two rows and keeps one height;
     - the first visit cue covers no bottle and no name;
     - every deep link opens where it says; each Test yourself part opens clean and an answer lands;
     - no sideways scroll, no console errors, dark mode really dark.

     node scripts/tools-v2/ochem-synthesis-sweep.mjs [widths] [--shots dir] [--theme light|dark|both]

   Needs Playwright and Chromium (/opt/pw-browsers). Exit 1 on failure. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const require = createRequire(join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = join(ROOT, normalize(decodeURIComponent(req.url.split('?')[0])));
  if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:' + server.address().port;
const args = process.argv.slice(2), si = args.indexOf('--shots'), SHOTS = si >= 0 ? args[si + 1] : null, ti = args.indexOf('--theme');
const THEMES = ti >= 0 ? (args[ti + 1] === 'both' ? ['light', 'dark'] : [args[ti + 1]]) : ['light', 'dark'];
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const WIDTHS = (args[0] && !args[0].startsWith('--') ? args[0] : '360,390,430,600,768,820,1024,1280,1440,1920').split(',').map(Number);
const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
async function open(o) {
  const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, serviceWorkers: 'block', deviceScaleFactor: 1, bypassCSP: true });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await page.route('**/assets/premium.js', r => r.fulfill({ body: readFileSync(join(ROOT, 'assets/premium.js'), 'utf8').replace('function has(course) {', 'function has(course) { return true;'), contentType: 'application/javascript' }));
  await page.route(/supabase|umami|api\.levlprep|polar/, r => r.abort());
  await page.addInitScript(([cue, theme]) => {
    try { if (!cue) localStorage.setItem('tk2c:ochem-sy-tip', '1'); if (theme === 'dark') localStorage.setItem('nremt_theme', 'dark'); } catch (e) {}
  }, [!!o.cue, o.theme]);
  await page.goto(BASE + '/ochem/tools/synthesis.html' + (o.q || ''), { waitUntil: 'load' });
  await page.waitForTimeout(900);
  return { page, errs, ctx };
}
const probe = () => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const vis = e => e && e.getClientRects().length && getComputedStyle(e).display !== 'none' && !e.closest('[hidden]');
  const q = s => [...document.querySelectorAll(s)].filter(vis);
  const S = R(document.querySelector('.sy2-scene')), out = [];
  const st = document.querySelector('.sy2').syState();
  const inS = (x, name, tol = 0.6) => { if (x.l < S.l - tol || x.r > S.r + tol || x.t < S.t - tol || x.b > S.b + tol) out.push('clipped: ' + name); };
  const hit = (a, c, g = 0) => !(a.r + g <= c.l || c.r + g <= a.l || a.b + g <= c.t || c.b + g <= a.t);
  // the bottles on the shelf
  const bottles = q('.sy2-bbtn').map(e => ({ t: e.textContent.trim(), r: R(e), fs: parseFloat(getComputedStyle(e.firstChild).fontSize) }));
  bottles.forEach(x => { inS(x.r, 'the bottle "' + x.t + '"'); if (x.fs < 11) out.push('bottle label under 11 px: "' + x.t + '" ' + x.fs); });
  for (let i = 0; i < bottles.length; i++) for (let j = i + 1; j < bottles.length; j++) if (hit(bottles[i].r, bottles[j].r, 1)) out.push('two bottles overlap');
  if (bottles.length !== st.bottles) out.push(`${bottles.length} bottles drawn, the engine allows ${st.bottles}`);
  // the flasks, the molecules in them and their names
  const bulbs = q('.sy2-bulb').map(R), mols = q('.sy2-mol').map(e => ({ r: R(e), n: e.lastChild.textContent, fs: parseFloat(getComputedStyle(e.lastChild).fontSize) }));
  bulbs.forEach(x => inS(x, 'a flask'));
  q('.sy2-liq').forEach(e => { const l = R(e), i = bulbs.find(c => hit(l, c)); if (i && (l.l < i.l - 1 || l.r > i.r + 1 || l.b > i.b + 1)) out.push('the liquid is outside its flask'); });
  mols.forEach(x => { inS(x.r, 'a molecule in a flask'); if (x.fs < 11) out.push('a molecule name under 11 px: "' + x.n + '" ' + x.fs); });
  for (let i = 0; i < mols.length; i++) for (let j = i + 1; j < mols.length; j++) if (hit(mols[i].r, mols[j].r, 1)) out.push('two flask molecules overlap: "' + mols[i].n + '" and "' + mols[j].n + '"');
  q('.sy2-rx').forEach(e => { const x = R(e); inS(x, 'a reagent on an arrow'); if (parseFloat(getComputedStyle(e).fontSize) < 11) out.push('a reagent on an arrow is under 11 px'); });
  // the live flask holds the molecule the cause line names
  const live = q('.sy2-mol.is-live')[0];
  if (!live) out.push('no live flask');
  else if (st.mol && live.lastChild.textContent !== st.mol) out.push(`the live flask says "${live.lastChild.textContent}", the bench holds ${st.mol}`);
  const cz = q('.sy2 .tk2-cz'), cause = R(document.querySelector('.sy2 .tk2-cause'));
  const rows = new Set(cz.map(e => Math.round(R(e).t))).size;
  if (innerWidth <= 640 && rows > 2) out.push('cause line is ' + rows + ' rows');
  if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
  return { out, st, causeH: Math.round(cause.h), cause, scene: S, bottles: bottles.length, flasks: bulbs.length,
    causeText: document.querySelector('.sy2 .tk2-cause').textContent.replace(/\s+/g, ' ').trim(),
    dark: getComputedStyle(document.body).backgroundColor };
};
let states = 0, checks = 0; const fails = [];
for (const theme of THEMES) for (const w of WIDTHS) {
  const h = w <= 430 ? 844 : w <= 820 ? 1024 : w === 1024 ? 768 : w === 1280 ? 800 : w >= 1920 ? 1080 : 900;
  const tag = `${w} ${theme}`;
  {
    const c = await open({ w, h, cue: true, theme });
    const r = await c.page.evaluate(() => {
      const R = e => e.getBoundingClientRect(), cq = document.querySelector('.tk2-cue'); if (!cq) return ['no cue'];
      const a = R(cq), S = R(document.querySelector('.sy2-scene')), out = [];
      if (a.left < S.left - 1 || a.right > S.right + 1 || a.top < S.top - 1 || a.bottom > S.bottom + 1) out.push('cue clipped');
      [...document.querySelectorAll('.sy2-bname, .sy2-mol__n')].filter(e => e.getClientRects().length).forEach(e => {
        const x = R(e); if (!(a.right <= x.left || x.right <= a.left || a.bottom <= x.top || x.bottom <= a.top)) out.push('cue covers "' + e.textContent.trim().slice(0, 20) + '"');
      });
      return out;
    });
    states++; checks += 2; r.forEach(m => fails.push(`${tag} first visit: ${m}`));
    if (SHOTS) await c.page.locator('.sy2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-0-cue.png`) });
    await c.ctx.close();
  }
  for (const [qs, want] of [['?m=order', 'order'], ['?m=back', 'back'], ['?p=p1', 'fwd'], ['', 'explore']]) {
    const c = await open({ w, h, theme, q: qs });
    const got = await c.page.evaluate(() => {
      const r = document.querySelector('.ls-root, .tk2'), sel = document.querySelector('select.ls-pick-sel');
      return { mode: r ? r.getAttribute('data-mode') : null, part: sel && sel.offsetParent ? sel.value : null };
    });
    states++; checks++;
    const ok = want === 'explore' ? got.mode === 'explore' : got.part === want;
    if (!ok) fails.push(`${tag} link "${qs}": opened ${JSON.stringify(got)}`);
    await c.ctx.close();
  }
  const { page, errs, ctx } = await open({ w, h, theme });
  const heights = new Set();
  // Explore: three skeletons, each walked two steps
  for (const fam of ['C3', 'C4', 'benz']) {
    await page.evaluate(f => document.querySelector('.sy2').syGo({ fam: f }), fam);
    await page.waitForTimeout(500);
    let r = await page.evaluate(probe); states++; checks += 10;
    r.out.forEach(m => fails.push(`${tag} ${fam}: ${m}`));
    if (!r.causeText.includes(r.st.mol)) fails.push(`${tag} ${fam}: the cause line does not name ${r.st.mol} (${r.causeText})`);
    /* The shelf's count is the reagents that really work on the molecule (review ochem3, should fix 6): either
       every one is on the shelf, or the cause line says "n of m" and "More reagents" brings the rest, and the
       next shelfful is different. */
    {
      const sh = await page.evaluate(() => {
        const st = document.querySelector('.sy2').syState();
        const more = document.querySelector('.sy2-more');
        return { shown: document.querySelectorAll('.sy2-bbtn').length, all: st.moves, cause: st.cause,
          more: more && !more.hidden ? more.textContent.trim() : null,
          names: [...document.querySelectorAll('.sy2-bname')].map(e => e.textContent.trim()) };
      });
      states++; checks += 4;
      if (sh.shown > sh.all) fails.push(`${tag} ${fam}: ${sh.shown} bottles for ${sh.all} reagents`);
      if (sh.shown < sh.all) {
        if (!sh.more || !sh.more.includes(String(sh.all))) fails.push(`${tag} ${fam}: ${sh.shown} of ${sh.all} reagents and no way to the rest (${sh.more})`);
        if (!sh.cause.includes(sh.shown + ' of ' + sh.all)) fails.push(`${tag} ${fam}: the cause line hides the count (${sh.cause})`);
        await page.evaluate(() => document.querySelector('.sy2-more').click());
        await page.waitForTimeout(300);
        const nx = await page.evaluate(() => [...document.querySelectorAll('.sy2-bname')].map(e => e.textContent.trim()));
        checks++;
        if (nx.join('|') === sh.names.join('|')) fails.push(`${tag} ${fam}: "More reagents" shows the same shelf`);
      } else if (!sh.cause.includes(String(sh.all))) fails.push(`${tag} ${fam}: the cause line does not say how many work on it (${sh.cause})`);
    }
    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => document.querySelector('.sy2').syGo({ take: 0 }));
      await page.waitForTimeout(900);
      r = await page.evaluate(probe); states++; checks += 10;
      r.out.forEach(m => fails.push(`${tag} ${fam} step ${i + 1}: ${m}`));
      if (!r.causeText.includes(r.st.mol)) fails.push(`${tag} ${fam} step ${i + 1}: the cause line does not name ${r.st.mol}`);
      if (r.flasks !== Math.min(r.st.flasks, w < 640 ? 2 : w < 900 ? 3 : 4)) fails.push(`${tag} ${fam} step ${i + 1}: ${r.flasks} flasks drawn of ${r.st.flasks}`);
      if (w <= 640) heights.add(r.causeH);
      if (theme === 'dark' && !/rgb\((1\d|2\d|3\d|4\d),/.test(r.dark) && !/rgb\(\d{1,2},/.test(r.dark)) fails.push(`${tag}: page not dark (${r.dark})`);
    }
    // undo takes the last flask back
    const before = await page.evaluate(() => document.querySelector('.sy2').syState().flasks);
    await page.evaluate(() => document.querySelector('.sy2').syGo({ undo: true }));
    await page.waitForTimeout(400);
    const after = await page.evaluate(() => document.querySelector('.sy2').syState().flasks);
    states++; checks++;
    if (after !== before - 1) fails.push(`${tag} ${fam}: Undo left ${after} flasks, was ${before}`);
    if (SHOTS) await page.locator('.sy2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-1-${fam}.png`) });
  }
  // a frame in the middle of a pour: the cause line waits, no new flask yet
  await page.evaluate(() => document.querySelector('.sy2').syGo({ fam: 'C4' }));
  await page.waitForTimeout(450);
  const n0 = await page.evaluate(() => document.querySelector('.sy2').syState().flasks);
  await page.evaluate(() => document.querySelector('.sy2').syGo({ take: 0 }));
  await page.waitForTimeout(200);
  {
    const mid = await page.evaluate(() => ({ wait: document.querySelector('.sy2 .tk2-cause').classList.contains('is-wait'),
      flasks: document.querySelector('.sy2').syState().flasks, drop: !!document.querySelector('.sy2-drop') }));
    states++; checks += 3;
    if (!mid.wait) fails.push(`${tag} mid pour: the cause line is not waiting`);
    if (mid.flasks !== n0) fails.push(`${tag} mid pour: the new flask arrived before the drop`);
    if (!mid.drop) fails.push(`${tag} mid pour: nothing is falling`);
    if (SHOTS) await page.locator('.sy2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-2-mid.png`) });
  }
  await page.waitForTimeout(800);
  if (w <= 640) { checks++; if (heights.size !== 1) fails.push(`${tag}: cause line height not constant: ${[...heights]}`); }
  // Test yourself
  await page.getByText('Test yourself', { exact: true }).first().click(); await page.waitForTimeout(500);
  for (const part of ['fwd', 'back', 'order', 'check']) {
    await page.getByLabel('What to practice').selectOption(part); await page.waitForTimeout(900);
    const r = await page.evaluate(() => {
      const out = []; if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
      const vis = e => e.getClientRects().length && !e.closest('[hidden]');
      [...document.querySelectorAll('.ls-dock *, .sy2-test *')].filter(e => vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
        .forEach(e => { const f = parseFloat(getComputedStyle(e).fontSize); if (f < 11) out.push('text under 11 px: "' + e.textContent.trim().slice(0, 30) + '" ' + f); });
      const task = document.querySelector('.ls-task');
      if (!task || !task.textContent.trim()) out.push('no task in the side panel');
      return out;
    });
    states++; checks += 3; r.forEach(m => fails.push(`${tag} Test yourself ${part}: ${m}`));
    if (part === 'order') {
      /* Before the pick: the start, "1. ? 2. ?" and the target, all drawn and centered, with nothing empty on
         the stage (review ochem3, should fix 8). */
      const before = await page.evaluate(() => {
        const q = document.querySelector('.sy2-q');
        if (!q) return { err: 'no question' };
        const ms = [...q.querySelectorAll('.sy2-q__m')];
        const sr = document.querySelector('.sy2-qstage').getBoundingClientRect(), qr = q.getBoundingClientRect();
        return { mols: ms.length, blank: ms.filter(e => !e.querySelector('svg') && !e.querySelector('.tformula')).length,
          rows: q.querySelectorAll('.sy2-q__row').length, fill: qr.height / sr.height,
          gapTop: q.querySelector('.sy2-q__row').getBoundingClientRect().top - qr.top,
          gapBot: qr.bottom - [...q.querySelectorAll('.sy2-q__row')].pop().getBoundingClientRect().bottom };
      });
      states++; checks += 5;
      if (before.err) fails.push(`${tag} order: ${before.err}`);
      else {
        if (before.mols !== 2) fails.push(`${tag} order: ${before.mols} molecules before the pick`);
        if (before.blank) fails.push(`${tag} order: a molecule with nothing drawn`);
        if (before.fill < 0.9) fails.push(`${tag} order: the question fills only ${(100 * before.fill).toFixed(0)}% of the stage`);
        // centered: the space above and below the one row is about equal, so the stage is not a dark empty panel
        if (Math.abs(before.gapTop - before.gapBot) > Math.max(24, 0.25 * (before.gapTop + before.gapBot)))
          fails.push(`${tag} order: the question is not centered (${before.gapTop.toFixed(0)} above, ${before.gapBot.toFixed(0)} below)`);
      }
      const picked = await page.evaluate(() => { const b = document.querySelector('.sy2-choice'); if (!b) return 'no reagent to pick'; b.click(); return null; });
      await page.waitForTimeout(500);
      const done = await page.evaluate(() => { const d = document.querySelector('.ls-donew'); return d && !d.hidden ? d.textContent.replace(/\s+/g, ' ').trim() : null; });
      states++; checks += 2;
      if (picked) fails.push(`${tag} order: ${picked}`);
      else if (!done || !/Next problem/.test(done)) fails.push(`${tag} order: no finished card after an answer`);
      // after the pick: both orders, each drawn step by step, and the step-1 molecule of each
      const after = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('.sy2-q__row.is-made')];
        return { rows: rows.length, wrong: document.querySelectorAll('.sy2-q__row.is-wrongway').length,
          heads: [...document.querySelectorAll('.sy2-q__h')].length,
          blank: rows.reduce((n, r) => n + [...r.querySelectorAll('.sy2-q__m')].filter(e => !e.querySelector('svg') && !e.querySelector('.tformula')).length, 0),
          mols: rows.reduce((n, r) => n + r.querySelectorAll('.sy2-q__m').length, 0) };
      });
      states++; checks += 4;
      if (after.rows !== 2) fails.push(`${tag} order: ${after.rows} orders drawn after the pick, want 2`);
      if (!after.wrong) fails.push(`${tag} order: the wrong order is not drawn`);
      if (after.heads !== 2) fails.push(`${tag} order: the two orders are not labeled`);
      if (after.blank) fails.push(`${tag} order: ${after.blank} molecules drawn empty after the pick`);
      if (after.mols < 4) fails.push(`${tag} order: only ${after.mols} molecules on the two orders`);
    }
    if (part === 'fwd' || part === 'back') {
      const tiles = await page.evaluate(() => document.querySelectorAll('.sy-tile').length);
      checks++; if (!tiles) fails.push(`${tag} ${part}: no choices`);
    }
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-3-${part}.png`) });
  }
  const real = errs.filter(e => !/ERR_FAILED|net::/.test(e)); checks++;
  if (real.length) fails.push(`${tag}: console ${real.join('|')}`);
  await ctx.close();
}
await b.close(); server.close();
const uniq = [...new Set(fails)];
console.log(`states ${states}, checks ${checks}, failures ${uniq.length}`);
const kinds = {}; uniq.forEach(f => { const k = f.replace(/^\d+ \w+ [^:]*: /, '').replace(/".*?"/g, '""').replace(/[-\d.,]+/g, '#'); kinds[k] = (kinds[k] || 0) + 1; });
console.log(Object.entries(kinds).sort((a, c) => c[1] - a[1]).slice(0, 25).map(([k, n]) => n + ' x ' + k).join('\n'));
console.log(uniq.slice(0, 30).join('\n'));
process.exit(uniq.length ? 1 : 0);
