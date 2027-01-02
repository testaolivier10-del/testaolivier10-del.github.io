/* Layout sweep for the Calculus (college) tools: every state of Explore and 6 seeds of every kind of problem, before and after the answer,
   at 7 widths, light and dark. It asks each tool's window.__ccl.. (each tool has its own two letters: ed, sw, mt, sf, ss, ps, cp; here read as window.CclCheck):
     states [[args]], set(...args), types [], problem(seed, type), tags() -> [[x, y, w, h]] (labels drawn on the canvas, scene px), busy()
   and reports: a label over another label or over the knob's tag, a label outside the picture, sideways scroll, a cause line of more than
   two rows, console errors. Usage: node scripts/tools-v2/ccl-tools-sweep.mjs <page url> [--w 390,1440] [--dark] [--shots dir] */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const require = createRequire(join(execSync('npm root -g').toString().trim(), 'x.js')), { chromium } = require('playwright');
const a = process.argv.slice(2), url = a[0], opt = k => { const i = a.indexOf(k); return i < 0 ? null : a[i + 1]; };
const SIZES = { 320: 640, 390: 844, 768: 1024, 844: 390, 1024: 768, 1440: 900, 1920: 1080 }, W = (opt('--w') || Object.keys(SIZES).join()).split(',').map(Number), themes = a.includes('--dark') ? ['dark'] : ['light', 'dark'], shots = opt('--shots');
if (shots) mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }); let n = 0, fails = 0; const seen = new Set();
for (const w of W) for (const th of themes) {
  const c = await b.newContext({ viewport: { width: w, height: SIZES[w] || 900 }, serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await c.newPage(), errs = [];
  p.on('console', m => { if (m.type() === 'error' && !/ERR_|404|Failed to load/.test(m.text())) errs.push(m.text()); }); p.on('pageerror', e => errs.push(e.stack));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.abort());
  await p.route('**/assets/premium.js', async r => { const x = await r.fetch(); r.fulfill({ response: x, body: (await x.text()).replace('function has(course) {', 'function has(course) { return true;') }); });
  await p.addInitScript(t => { window.LevlToolTest = true; localStorage.setItem('nremt_theme', t); localStorage.setItem('tk2c:ccl-ed-gate', '1'); localStorage.setItem('tk2c:ccl-sw-strip', '1'); localStorage.setItem('tk2c:ccl-mt-start', '1'); localStorage.setItem('tk2c:ccl-sf-slice', '1'); localStorage.setItem('tk2c:ccl-ss-light', '1'); localStorage.setItem('tk2c:ccl-ps-hiker', '1'); localStorage.setItem('tk2c:ccl-cp-pole', '1');
    Object.defineProperty(window, 'CclCheck', { get: () => window[Object.keys(window).find(k => /^__ccl[a-z]{2}$/.test(k))] }); }, th);
  await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.CclCheck && window.CclCheck.G()); await p.waitForTimeout(500);
  const probe = () => p.evaluate(() => {
    const X = window.CclCheck, g = X.G(), cv = document.querySelector('.ls-root canvas'), r = cv.getBoundingClientRect(), k = r.width / g.W, o = [], T = X.tags().map((t, i) => ({ n: 'label ' + i, x: t[0], y: t[1], w: t[2], h: t[3] }));
    document.querySelectorAll('.tk2-layer .tk2-tag, .tk2-layer .tk2-knob').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]') && !e.hidden) T.push({ n: e.className, x: (q.left - r.left) / k, y: (q.top - r.top) / k, w: q.width / k, h: q.height / k }); });
    T.forEach((t, i) => { if (t.x < -1 || t.y < -1 || t.x + t.w > g.W + 1 || t.y + t.h > g.H + 1) o.push(t.n + ' outside'); T.slice(i + 1).forEach(u => { const dx = Math.min(t.x + t.w, u.x + u.w) - Math.max(t.x, u.x), dy = Math.min(t.y + t.h, u.y + u.h) - Math.max(t.y, u.y); if (dx > 2 && dy > 2) o.push(t.n + ' over ' + u.n); }); });
    if (document.documentElement.scrollWidth > innerWidth + 1) o.push('scrolls sideways ' + document.documentElement.scrollWidth);
    const z = document.querySelector('.tk2-cause'); if (z && z.offsetParent && z.offsetHeight > 86) o.push('cause line ' + z.offsetHeight + ' px: ' + z.textContent);
    document.querySelectorAll('.cq-card, .cq-below, .ls-task').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) o.push(e.className + ' too wide: ' + e.scrollWidth + ' > ' + e.clientWidth); });
    return o;
  });
  const say = (name, o) => { n++; if (o.length) { fails++; const s = `${w} ${th} ${name}: ${[...new Set(o)].join('; ')}`; if (seen.size < 300) console.log(s); seen.add(s); } };
  for (const s of await p.evaluate(() => window.CclCheck.states)) { await p.evaluate(x => window.CclCheck.set(...x), s); say(s.join(' '), await probe()); }
  for (const t of await p.evaluate(() => window.CclCheck.types)) for (let i = 1; i <= 6; i++) {
    const sd = 1000 + 37 * i; await p.evaluate(([x, y]) => window.CclCheck.problem(x, y), [sd, t]); say(`${t} ${sd}`, await probe());
    if (shots && i === 1) await p.screenshot({ path: `${shots}/${w}-${th}-${t}.png` });
    await p.evaluate(() => { const f = document.querySelector('.cq-form'), inp = f.querySelector('.cq-num input'), op = f.querySelector('.cq-op input'), l = f.querySelector('.cq-line'); if (inp) { inp.value = '7'; } else if (op) op.click(); else l.click(); f.querySelector('.cq-check').click(); }); await p.waitForTimeout(20);
    say(`${t} ${sd} tried`, await probe()); await p.evaluate(() => { const x = document.querySelector('.ls-ans'); if (x && !x.hidden && x.isConnected) x.click(); }); await p.waitForTimeout(20); say(`${t} ${sd} answered`, await probe());
    if (shots && i === 1) await p.screenshot({ path: `${shots}/${w}-${th}-${t}-done.png` });
  }
  if (errs.length) { fails++; console.log(w, th, 'ERRORS', [...new Set(errs)].slice(0, 4).join('\n')); } await c.close();
}
await b.close(); console.log(`${n} states, ${fails} with a problem`);
