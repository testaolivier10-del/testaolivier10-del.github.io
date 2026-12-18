/* Tools v2 layout sweep for the Organic Chemistry Spectroscopy Lab (docs/tools-v2-spectroscopy-brief.md). Every compound
   in both tabs, every IR band under the scan knob and every ¹H signal tapped, light and dark, at ten widths; a mid
   tree frame; the first visit cues; each Test yourself part; the drill pools counted with the predicted molecules. At each state it asserts:
     - nothing drawn or written is clipped by the picture (balls, the H⁺, words, the ruler, the knob);
     - no two words on the picture overlap, and none is under 11 px;
     - the words agree with the picture: the name is this compound's, the band's word is the band under the knob, the
       tree's word is the tapped signal's splitting;
     - on a phone the cause line is at most two rows and keeps one height;
     - at 390x844, 1024x768 and 1280x800 the knob (IR), the picture and the cause line are all on screen at once;
     - no sideways scroll, no console errors, dark mode really dark.

     node scripts/tools-v2/acid-base-sweep.mjs [widths] [--shots dir] [--theme light|dark|both]

   Needs Playwright and Chromium (/opt/pw-browsers). Serves the repo on a free port, blocks service workers, and unlocks
   Premium in the test only (premium.js answered with has() returning true; nothing is written). Exit 1 on failure. */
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
  await page.addInitScript(([cue, theme]) => { try { if (!cue) ['tk2c:ochem-sp-ir', 'tk2c:ochem-sp-nmr'].forEach(k => localStorage.setItem(k, '1')); if (theme === 'dark') localStorage.setItem('nremt_theme', 'dark'); } catch (e) {} }, [!!o.cue, o.theme]);
  await page.goto(BASE + '/ochem/tools/spectroscopy.html' + (o.q || ''), { waitUntil: 'load' });
  await page.waitForTimeout(800);
  return { page, errs, ctx };
}
const probe = () => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const vis = e => e && e.getClientRects().length && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]');
  const S = R(document.querySelector('.sp2-scene')), out = [];
  const inS = (x, name, tol = 0.6) => { if (x.l < S.l - tol || x.r > S.r + tol || x.t < S.t - tol || x.b > S.b + tol) out.push('clipped: ' + name + ' ' + [x.l - S.l, S.r - x.r, x.t - S.t, S.b - x.b].map(v => v.toFixed(0)).join(',')); };
  const hit = (a, c, g = 0) => !(a.r + g <= c.l || c.r + g <= a.l || a.b + g <= c.t || c.b + g <= a.t);
  const q = s => [...document.querySelectorAll(s)].filter(vis);
  const balls = q('.sp2-mol .sp2-ball circle').map(R);
  balls.forEach(x => inS(x, 'a ball'));
  const words = q('.sp2-lab text').map(e => ({ t: e.textContent, c: e.getAttribute('class'), r: R(e), fs: parseFloat(getComputedStyle(e).fontSize) }));
  words.forEach(x => { inS(x.r, 'word "' + x.t + '"'); if (x.fs < 11) out.push('word under 11 px: "' + x.t + '" ' + x.fs); });
  q('.sp2-al').forEach(e => { if (parseFloat(e.style.fontSize || getComputedStyle(e).fontSize) < 11) out.push('atom letters under 11 px'); });
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) if (hit(words[i].r, words[j].r, 2)) out.push('words overlap: "' + words[i].t + '" and "' + words[j].t + '"');
  words.filter(x => !/is-num|is-axis/.test(x.c)).forEach(x => balls.forEach(c => { const pad = { l: c.l + 3, r: c.r - 3, t: c.t + 3, b: c.b - 3 }; if (hit(x.r, pad)) out.push('word "' + x.t + '" on a ball'); }));
  q('.sp2 .tk2-knob, .sp2-pick select').forEach(e => inS(R(e), 'knob or picker'));
  for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const a = balls[i], c = balls[j], d = Math.hypot((a.l + a.r - c.l - c.r) / 2, (a.t + a.b - c.t - c.b) / 2); if (d < (a.w + c.w) / 2 * 0.8) out.push('two balls overlap'); }
  const st = document.querySelector('.sp2').spState(), name = words.find(x => /is-name/.test(x.c)), band = words.find(x => /is-band/.test(x.c));
  if (!name || name.t.indexOf(st.name) !== 0) out.push('name "' + (name && name.t) + '" is not ' + st.name);
  if (st.tab === 'ir' && !!st.band !== !!band) out.push('band word ' + (band ? 'shown with no band' : 'missing for ' + st.band));
  if (st.tab === 'nmr' && !!st.sig !== !!band) out.push('tree word ' + (band ? 'shown with no signal' : 'missing for ' + st.sig));
  const cz = q('.sp2 .tk2-cz'), rows = new Set(cz.map(e => Math.round(R(e).t))).size, cause = R(document.querySelector('.sp2 .tk2-cause'));
  if (innerWidth <= 640 && rows > 2) out.push('cause line is ' + rows + ' rows: ' + document.querySelector('.sp2 .tk2-cause').innerText.replace(/\n/g, ' '));
  if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
  const kn = document.querySelector('.sp2 .tk2-knob');
  return { out, causeH: Math.round(cause.h), cause, scene: S, knob: kn && vis(kn) ? R(kn) : null, dark: getComputedStyle(document.body).backgroundColor };
};
let states = 0, checks = 0; const fails = [];
let pools = null;
for (const theme of THEMES) for (const w of WIDTHS) {
  const h = w <= 430 ? 844 : w <= 820 ? 1024 : w === 1024 ? 768 : w === 1280 ? 800 : w >= 1920 ? 1080 : 900;
  const tag = `${w} ${theme}`;
  {
    const c = await open({ w, h, cue: true, theme });
    for (const tab of ['IR', 'NMR']) {
      if (tab === 'NMR') { await c.page.getByRole('tab', { name: /NMR/ }).click(); await c.page.waitForTimeout(600); }
      const r = await c.page.evaluate(() => { const R = e => e.getBoundingClientRect(), cq = document.querySelector('.tk2-cue'); if (!cq) return ['no cue']; const a = R(cq), S = R(document.querySelector('.sp2-scene')), out = [];
        if (a.left < S.left || a.right > S.right || a.top < S.top || a.bottom > S.bottom) out.push('cue clipped');
        [...document.querySelectorAll('.sp2-lab text, .sp2-ball circle, .sp2-sig, .sp2 .tk2-knob')].filter(e => e.getClientRects().length && getComputedStyle(e).display !== 'none').forEach(e => { const x = R(e); if (!(a.right <= x.left || x.right <= a.left || a.bottom <= x.top || x.bottom <= a.top)) out.push('cue covers "' + (e.textContent || e.getAttribute('class')) + '"'); });
        return out; });
      states++; checks += 2; r.forEach(m => fails.push(`${tag} first visit ${tab}: ${m}`));
      if (SHOTS) await c.page.locator('.sp2-scene').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-0-cue-${tab}.png`) });
    }
    await c.ctx.close();
  }
  // every deep link opens where it says (review 2026-12-17: the spectroscopy ?mode= links opened Explore)
  for (const [q, want] of [['?mode=puzzle', 'puzzle'], ['?mode=band', 'band'], ['?mode=signal', 'signal'], ['?mode=dou', 'dou'], ['?mode=ref', 'ref'], ['?c=etac', 'explore']]) {
    const c = await open({ w, h, theme, q });
    const got = await c.page.evaluate(() => { const r = document.querySelector('.ls-root, .tk2'); const sheet = document.querySelector('.ls-sheet'); const sel = document.querySelector('select.ls-pick-sel');
      return { mode: r ? r.getAttribute('data-mode') : null, part: sel && sel.offsetParent ? sel.value : null, sheet: !!(sheet && !sheet.hidden && document.querySelector('.is-sheet')) }; });
    states++; checks++;
    const ok = want === 'explore' ? got.mode === 'explore' : want === 'ref' ? got.sheet : got.part === want;
    if (!ok) fails.push(`${tag} link ${q}: opened ${JSON.stringify(got)}`);
    await c.ctx.close();
  }
  const { page, errs, ctx } = await open({ w, h, theme });
  if (!pools) pools = await page.evaluate(() => { const O = window.OchemSpectroscopy; return { band: O.bandPool().length, sig: O.sigPool().length, dou: O.douPool().length, extras: O.extras().length }; });
  const heights = new Set();
  const ids = await page.locator('.sp2-pick select option').evaluateAll(os => os.map(o => o.value).filter(v => !/^__/.test(v)));
  for (const tab of ['IR', 'NMR']) {
    if (tab === 'NMR') { await page.getByRole('tab', { name: /NMR/ }).click(); await page.waitForTimeout(500); }
    for (const id of ids) {
      await page.locator('.sp2-pick select').selectOption(id); await page.waitForTimeout(380);
      const steps = await page.evaluate(([id, tab]) => { const c = window.OchemSpectroscopy.COMPOUNDS.find(x => x.id === id); return tab === 'IR' ? c.ir.length : c.nmr.length; }, [id, tab]);
      for (let k = 0; k <= steps; k++) {
        if (k) {
          if (tab === 'IR') { await page.locator('.sp2 [role=slider]').first().focus(); await page.keyboard.press(k === 1 ? 'End' : 'ArrowRight'); if (k === 1) await page.keyboard.press('ArrowRight'); }
          else { await page.locator('.sp2-hit').focus(); await page.keyboard.press('ArrowRight'); }
          if (tab === 'NMR') { await page.waitForTimeout(60); await page.waitForFunction(() => !document.querySelector('.sp2 .tk2-cause').classList.contains('is-wait'), null, { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(40); } else await page.waitForTimeout(160);
        }
        const r = await page.evaluate(probe); states++; checks += 12;
        r.out.forEach(m => fails.push(`${tag} ${tab} ${id} ${k}: ${m}`));
        if (w <= 640) heights.add(r.causeH);
        if (theme === 'dark' && !/rgb\(\d{1,2},/.test(r.dark)) fails.push(`${tag}: page not dark (${r.dark})`);
        if ((w === 390 || w === 1024 || w === 1280) && (r.cause.bottom > h + 1 || r.scene.top < 0 || (r.knob && r.knob.bottom > h))) fails.push(`${tag} ${tab}: picture, knob and cause line not all on screen (cause bottom ${Math.round(r.cause.bottom)} of ${h})`);
        if (SHOTS && k === Math.min(2, steps) && ['ethanol', 'benzaldehyde', 'isopropanol-sp', 'etac'].includes(id)) await page.locator('.sp2').screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-${tab}-${id}.png`) });
      }
    }
  }
  // a mid tree frame: the words wait
  await page.locator('.sp2-pick select').selectOption('isopropanol-sp'); await page.waitForTimeout(400);
  await page.locator('.sp2-hit').focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(250);
  const mid = await page.evaluate(() => document.querySelector('.sp2 .tk2-cause').classList.contains('is-wait'));
  states++; checks++; if (!mid) fails.push(`${tag} mid tree: cause line not waiting`);
  await page.waitForTimeout(1900);
  if (w <= 640) { checks++; if (heights.size !== 1) fails.push(`${tag}: cause line height not constant: ${[...heights]}`); }
  await page.getByText('Test yourself', { exact: true }).first().click(); await page.waitForTimeout(400);
  for (const part of ['puzzle', 'band', 'signal', 'dou', 'check']) {
    await page.locator('select.ls-pick-sel').selectOption(part); await page.waitForTimeout(450);
    for (const ans of [false, true]) {
      if (ans) { const sel = { puzzle: '#spOptions', band: '#spBandOpts', signal: '#spSigOpts', dou: '#spDouOpts' }[part]; if (sel) { await page.evaluate(s => { const b = document.querySelector(s + ' .tchip:not([disabled])'); if (b) b.click(); }, sel); await page.waitForTimeout(350); } }
      const r = await page.evaluate(() => { const out = []; if (document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll');
        [...document.querySelectorAll('.ls-dock *, .sp2-test *')].filter(e => e.getClientRects().length && getComputedStyle(e).display !== 'none' && e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).forEach(e => { const f = parseFloat(getComputedStyle(e).fontSize) * (e.ownerSVGElement ? e.ownerSVGElement.getBoundingClientRect().width / (e.ownerSVGElement.viewBox.baseVal.width || e.ownerSVGElement.getBoundingClientRect().width) : 1); if (f < 10.5) out.push('text under 11 px: "' + e.textContent.trim().slice(0, 24) + '" ' + f.toFixed(1)); });
        return out; });
      states++; checks += 2; r.forEach(m => fails.push(`${tag} Test yourself ${part}${ans ? ' answered' : ''}: ${m}`));
      if (SHOTS && (w === 390 || w === 1440)) await page.screenshot({ path: join(SHOTS, `${String(w).padStart(4, '0')}-${theme}-6-${part}${ans ? '-a' : ''}.png`) });
    }
  }
  const real = errs.filter(e => !/ERR_FAILED|net::/.test(e)); checks++; if (real.length) fails.push(`${tag}: console ${real.join('|')}`);
  await ctx.close();
}
await b.close(); server.close();
const uniq = [...new Set(fails)];
console.log(`states ${states}, checks ${checks}, failures ${uniq.length}`);
if (pools) console.log(`pools (with ${pools.extras} predicted molecules): Name the band ${pools.band}, Read the signal ${pools.sig}, Degrees of unsaturation ${pools.dou}`);
const kinds = {}; uniq.forEach(f => { const k = f.replace(/^\d+ \w+ [^:]*: /, '').replace(/".*?"/g, '""').replace(/[-\d.,]+/g, '#'); kinds[k] = (kinds[k] || 0) + 1; });
console.log(Object.entries(kinds).sort((a, c) => c[1] - a[1]).slice(0, 25).map(([k, n]) => n + ' x ' + k).join('\n'));
console.log(uniq.slice(0, 30).join('\n'));
process.exit(uniq.length ? 1 : 0);
