/* Tools v2 layout sweep for AP® Calculus AB Accumulation (docs/tools-v2-calc-accumulation-brief.md), after the pattern
   of calc-slope-fields-sweep.mjs. Every curve (three graphs, two formulas, the Unit 8 tank) at its landmark states in
   both tabs (the start, x at each end, x left of a, x on a peak of g, a at its first and last stop; Net change at its
   start, reversed, and across the whole domain), plus the first visit. At each width given, in the theme given (dark
   asserted). At each state:
     - nothing drawn or labeled is clipped by the stage (labels, ticks, knobs, tags, chip, cue);
     - no two labels or tags closer than 4 px; labels clear of tick numbers and knobs; no rendered text under 11 px;
     - the rate sheet is the largest thing on the stage;
     - the picture agrees with itself: the water's front is at the x knob, the barrel's level is the pen's height (the
       to point in Net change), the barrel's number is that level read back on the g scale and is g(x) to the pixel,
       the pen ends the ink of g, the a line sits at the a knob;
     - the words agree with the picture: the cause line's f(x) is f at the knob's drawn x, its area is g(to) − g(from);
     - the cause line is at most two rows on a phone and keeps one height; no sideways scroll; no console errors;
     - on a first visit one cue is shown, whole, covering no label, number or tag.
   --fit: at 390x844, 1024x768, 1280x800, 375x667 and 360x740 the x knob, the picture and the cause line are in view at
   once with no inner scroll (any width list is ignored).
   --frames: frame by frame while x sweeps across, a key jump glides, a moves (g shifts), the curve changes (drain and
   refill) and Net change fills: every frame the checks above that tie the barrel, the pen, the water and the words
   together; leaving for Test yourself mid sweep stops it.

     node scripts/tools-v2/calc-accumulation-sweep.mjs [width] [--dark] [--shots dir] [--fit] [--frames]

   One width per process. Needs Playwright and a Chromium. Premium is unlocked only in the browser (premium.js's has()
   is answered true by a route), never in a file. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const require = createRequire(join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = join(ROOT, normalize(decodeURIComponent(req.url.split('?')[0])));
  if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = 'http://127.0.0.1:' + server.address().port;
const PREMIUM = readFileSync(join(ROOT, 'assets/premium.js'), 'utf8').replace('function has(course) {', 'function has(course) { return true;');
const args = process.argv.slice(2), si = args.indexOf('--shots'), SHOTS = si >= 0 ? args[si + 1] : null;
const DARK = args.includes('--dark'), FIT = args.includes('--fit'), FRAMES = args.includes('--frames'), THEME = DARK ? 'dark' : 'light';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const WIDTHS = (args[0] && !args[0].startsWith('--') ? args[0] : '360,390,430,600,768,820,1024,1280,1440,1920').split(',').map(Number);
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const KEYS = ['tk2c:apcalc-accumulation', 'tk2h:apcalc-accumulation', 'tk2h:apcalc-accumulation-a', 'tk2h:apcalc-accumulation-p', 'tk2t:apcalc-accumulation'];
async function open(o) {
  const ctx = await browser.newContext({ viewport: { width: o.w, height: o.h }, serviceWorkers: 'block', deviceScaleFactor: 1, reducedMotion: o.motion ? 'no-preference' : 'reduce' });
  const page = await ctx.newPage(), errs = [];
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED/.test(m.text())) errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await page.route('**/assets/premium.js', r => r.fulfill({ body: PREMIUM, contentType: 'application/javascript' }));
  await page.addInitScript(t => { window.LevlToolTest = true; try { localStorage.setItem('nremt_theme', t); } catch (e) {} }, THEME);
  if (!o.cue) await page.addInitScript(k => { try { k.forEach(x => localStorage.setItem(x, '1')); } catch (e) {} }, KEYS);
  await page.goto(BASE + '/calculus/tools/accumulation.html', { waitUntil: 'load' });
  await page.waitForSelector('.ac2-svg .ac2-curve');
  await page.waitForTimeout(o.motion ? 1300 : 400);
  const dark = await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark');
  if (DARK && !dark) throw new Error('the page is not dark');
  if (!DARK && dark) throw new Error('the page is dark');
  return { page, errs, ctx };
}
const shot = (page, name) => SHOTS ? page.locator('.ac2').screenshot({ path: join(SHOTS, name) }) : null;

/* Runs in the page: the checks that tie the picture and the words together (also run on every animation frame). */
const agree = () => {
  const out = [], T = window.ApCalcAccumulation, st = T.st, G = T.G(), m = T.m(), Fr = G.F, Gp = G.Gp;
  const sc = document.querySelector('.ac2-scene').getBoundingClientRect(), k = sc.width / G.W;
  const net = st.tab === 'net';
  const kn = (net ? T.Hx : T.Hx).knob.getBoundingClientRect(), kx = (kn.left + kn.width / 2 - sc.left) / k;
  const xs = Fr.ix(kx);
  const num = s => +String(s).replace('−', '-');
  // the water's front at the knob (once something is filled)
  const wf = document.querySelector('.ac2-wfront').getAttribute('d');
  if (wf && (!net || st.fill >= 1)) { const fx = +wf.match(/^M([-\d.]+)/)[1]; if (Math.abs(fx - kx) > 1.2) out.push('the water front is ' + (fx - kx).toFixed(1) + ' px from the knob'); }
  // the barrel's level: the pen's height (or the to point's)
  const bw = document.querySelector('.ac2-bwater'), lv = +bw.getAttribute('y');
  const gx = T.gAt(xs), py = Math.max(Gp.T, Math.min(Gp.B, Gp.sy(gx)));
  if (!net || (st.fill >= 1)) { if (Math.abs(lv - py) > 1.2) out.push('the barrel level is ' + (lv - py).toFixed(1) + ' px off g at the knob'); }
  // g is always on its own sheet once a change of a has settled (review 1: reduced motion left the old scale, so g ran off it)
  if (!T.tweening() && !net) { const ge = T.gExact(xs); if (ge < Gp.y[0] - 1e-6 || ge > Gp.y[1] + 1e-6) out.push('g(' + xs.toFixed(2) + ') = ' + ge.toFixed(3) + ' is off the g sheet [' + Gp.y[0].toFixed(2) + ', ' + Gp.y[1].toFixed(2) + ']'); }
  if (!net) {
    const pt = document.querySelector('.ac2-pen').getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/);
    if (Math.abs(+pt[1] - kx) > 1.2 || Math.abs(+pt[2] - Gp.sy(gx)) > 1.2) out.push('the pen is not at (x, g(x))');
    const ink = document.querySelector('.ac2-gink').getAttribute('d') || '';
    const ps = [...ink.matchAll(/([-\d.]+) ([-\d.]+)/g)].map(q => [+q[1], +q[2]]);
    // the pen's tip lies on the ink (distance to the drawn polyline, not to its points: steep stretches have long segments)
    const px = +pt[1], py2 = +pt[2], seg = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, u = L ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py2 - a[1]) * dy) / L)) : 0; return Math.hypot(a[0] + u * dx - px, a[1] + u * dy - py2); };
    let dmin = ps.length === 1 ? Math.hypot(ps[0][0] - px, ps[0][1] - py2) : Infinity; for (let i = 1; i < ps.length; i++) dmin = Math.min(dmin, seg(ps[i - 1], ps[i]));
    if (!(dmin < 1.5)) out.push('the ink of g does not reach the pen (' + dmin.toFixed(1) + ' px)');
    if (!m || m.type !== 'tank') { const al = document.querySelector('.ac2-aline'), ax = +al.getAttribute('x1'); if (!T.Ha.el.hidden) { const ak = T.Ha.knob.getBoundingClientRect(); if (Math.abs((ak.left + ak.width / 2 - sc.left) / k - ax) > 1.2) out.push('the a line is not at the a knob'); } }
  }
  // the barrel's number: the drawn level read back on the g scale, and g there to the pixel
  const bv = [...document.querySelectorAll('.ac2-labs .ac2-bval')][0];
  if (bv && (!net || st.br >= 1)) {
    const v = num(bv.textContent.replace(' L', '')), lvv = Gp.iy(lv), tol = Math.max(0.011, (Gp.y[1] - Gp.y[0]) / Gp.H * 1.3) + (m.type === 'tank' ? 0.6 : 0);
    if (Math.abs(v - lvv) > tol) out.push('the barrel reads ' + v + ', its level is ' + lvv.toFixed(3));
    if (lv > Gp.T + 0.5 && lv < Gp.B - 0.5 && Math.abs(v - T.gExact(xs)) > tol) out.push('the barrel reads ' + v + ', g(x) is ' + T.gExact(xs).toFixed(3));
  }
  // the words: f at the drawn x, or the area between the drawn limits
  const ct = document.querySelector('.ac2 .tk2-cause').textContent.replace(/\s+/g, ' ');
  const take = document.querySelector('.ac2 .tk2-cause').classList.contains('is-take');
  if (!take && !net) {
    if (m.type === 'tank') { const mm = ct.match(/R\(([-\d.−]+)\) = ([-\d.−]+), D(?:\([-\d.−]+\))? = ([-\d.−]+)/); if (!mm) out.push('cause line has no R and D: ' + ct); else { if (Math.abs(num(mm[1]) - xs) > 0.051) out.push('cause line t ' + mm[1] + ', knob at ' + xs.toFixed(2)); if (Math.abs(num(mm[2]) - m.R(xs)) > 0.06) out.push('cause line R ' + mm[2] + ' vs ' + m.R(xs).toFixed(2)); } }
    else { const mm = ct.match(/f\(([-\d.−]+)\) [=≈] ([-\d.−]+)/); if (!mm) out.push('cause line has no f(x): ' + ct); else { if (Math.abs(num(mm[1]) - xs) > 0.051) out.push('cause line x ' + mm[1] + ', knob at ' + xs.toFixed(3)); if (Math.abs(num(mm[2]) - m.f(num(mm[1]))) > 0.006) out.push('cause line f ' + mm[2] + ' vs ' + m.f(num(mm[1])).toFixed(3)); const s = Math.sign(Math.round(m.f(num(mm[1])) * 1e9)); if (s > 0 && !/rising|filling/.test(ct)) out.push('f > 0 but the line says ' + ct); if (s < 0 && !/falling|draining/.test(ct)) out.push('f < 0 but the line says ' + ct); } }
  }
  if (!take && net && st.fill >= 1 && st.br >= 1 && !/…/.test(ct)) {
    const mm = ct.match(/from ([-\d.−]+) to ([-\d.−]+) [=≈] ([-\d.−]+)/);
    if (!mm) out.push('net cause line unreadable: ' + ct);
    else { const want = T.gExact(num(mm[2])) - T.gExact(num(mm[1])), d = m.type === 'tank' ? 0.051 : 0.006; if (Math.abs(num(mm[3]) - want) > d) out.push('net area ' + mm[3] + ' vs ' + want.toFixed(3)); if (Math.abs(num(mm[1]) - st.pd) > 0.051 || Math.abs(num(mm[2]) - st.qd) > 0.051) out.push('net limits in the line are not the drawn ones'); }
  }
  return out;
};

/* Runs in the page: the layout checks of one state. */
const probe = () => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]') && R(e).w > 0 && getComputedStyle(e).display !== 'none';
  const q = s => [...document.querySelectorAll(s)].filter(vis), out = [];
  const T = window.ApCalcAccumulation, G = T.G();
  const scEl = document.querySelector('.ac2-scene'), sc = R(scEl), k = sc.w / G.W;
  const inS = (x, name, tol = 0.6) => { if (x.l < sc.l - tol || x.r > sc.r + tol || x.t < sc.t - tol || x.b > sc.b + tol) out.push('clipped: ' + name); };
  const hit = (a, c, g = 0.6) => !(a.r - g <= c.l || c.r - g <= a.l || a.b - g <= c.t || c.b - g <= a.t);
  const labs = q('.ac2-labs text').map(e => ({ n: 'label "' + e.textContent + '"', r: R(e), e }));
  const ticks = q('.ac2-svg .ac2-ticks text').map(e => ({ n: 'tick "' + e.textContent + '"', r: R(e), e }));
  const tags = q('.ac2 .tk2-tag').map(e => ({ n: 'tag "' + e.textContent + '"', r: R(e), e, tag: true }));
  const knobs = q('.ac2 .tk2-dot').map(e => ({ n: 'knob', r: R(e) }));
  const chips = q('.ac2 .tk2-chip').map(e => ({ n: 'chip', r: R(e) }));
  [...labs, ...ticks, ...tags, ...knobs, ...chips].forEach(x => inS(x.r, x.n));
  [...labs, ...ticks, ...tags].forEach(x => { const fs = parseFloat(getComputedStyle(x.e).fontSize) * (x.tag ? 1 : k); if (fs < 10.95) out.push(x.n + ' renders at ' + fs.toFixed(1) + ' px'); });
  const words = [...labs, ...tags];
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) if (hit(words[i].r, words[j].r, -4)) out.push('closer than 4 px: ' + words[i].n + ' and ' + words[j].n);
  words.forEach(a => ticks.forEach(c => { if (hit(a.r, c.r)) out.push('overlap: ' + a.n + ' and ' + c.n); }));
  chips.forEach(c => [...labs, ...tags, ...ticks].forEach(a => { if (hit(a.r, c.r)) out.push('the chip covers ' + a.n); }));
  const kn = q('.ac2 .tk2-knob').map(R);
  [...labs, ...ticks].forEach(a => kn.forEach(c => { if (hit(a.r, c, 1)) out.push(a.n + ' under a knob' + (window.__dbg ? JSON.stringify([a.r, c]) : '')); }));
  // every curve is named (review 1: the tank's D lost its name on phones); the rate's value at x shows outside Net change's fill
  const lt = labs.map(x => x.e.textContent);
  if (T.m().type === 'tank') { if (!lt.includes('R in')) out.push('no "R in" label'); if (!lt.includes('D out')) out.push('no "D out" label'); if (T.st.tab !== 'net' && !lt.some(t => /^R − D = /.test(t))) out.push('no "R − D =" label'); }
  else if (!lt.includes('f')) out.push('no "f" label'); // (f(x) = may give way on a phone: the cause line opens with it)
  // the rate sheet is the largest thing
  const fA = G.F.W * G.F.H, gA = G.Gp.W * G.Gp.H, bA = G.bw * G.H2;
  if (fA < gA * 0.98 || fA < bA) out.push('the rate sheet is not the largest thing');
  // no sideways scroll; the cause line's rows on a phone
  if (document.scrollingElement.scrollWidth > innerWidth + 1) out.push('sideways scroll ' + document.scrollingElement.scrollWidth);
  const ce = document.querySelector('.ac2 .tk2-cause'), ch = ce.getBoundingClientRect().height;
  if (innerWidth <= 640) { const lh = 34; if (ch > 2 * lh + 18) out.push('cause line ' + ch.toFixed(0) + ' px tall on a phone'); }
  // the cue, when shown: whole, and over no label, number or tag
  q('.ac2 .tk2-cue').forEach(c => { const r = R(c); inS(r, 'cue'); [...labs, ...ticks, ...tags].forEach(a => { if (hit(a.r, r)) out.push('the cue covers ' + a.n); }); });
  return { out, ch: Math.round(ch) };
};

function statesFor(info) {
  const s = [];
  info.forEach((c, i) => {
    s.push({ n: c.id + '-start', i, tab: 'build' });
    s.push({ n: c.id + '-x-left', i, tab: 'build', x: c.D[0] });
    s.push({ n: c.id + '-x-right', i, tab: 'build', x: c.D[1] });
    if (c.a > c.D[0] + 0.5) s.push({ n: c.id + '-x-before-a', i, tab: 'build', x: +(c.D[0] + 0.3).toFixed(1) });
    if (c.peak != null) s.push({ n: c.id + '-peak', i, tab: 'build', x: c.peak });
    if (c.stops.length > 1) { s.push({ n: c.id + '-a-first', i, tab: 'build', a: c.stops[0] }); s.push({ n: c.id + '-a-last', i, tab: 'build', a: c.stops[c.stops.length - 1] }); }
    s.push({ n: c.id + '-net', i, tab: 'net' });
    s.push({ n: c.id + '-net-rev', i, tab: 'net', p: +(c.D[0] + (c.D[1] - c.D[0]) * 0.8).toFixed(1), q: +(c.D[0] + (c.D[1] - c.D[0]) * 0.25).toFixed(1) });
    s.push({ n: c.id + '-net-all', i, tab: 'net', p: c.D[0], q: c.D[1] });
  });
  return s;
}
async function setState(page, s) {
  await page.evaluate(async s => {
    const T = window.ApCalcAccumulation, wait = ms => new Promise(r => setTimeout(r, ms));
    if (T.st.item !== s.i || T.st.own) { T.setCurve(s.i); await wait(120); }
    if (T.st.tab !== s.tab) { T.setTab(s.tab); await wait(80); }
    if (s.tab === 'build' && s.a == null && T.st.a !== T.items[s.i].it.a && T.m().type !== 'tank') { T.setA(T.items[s.i].it.a); await wait(60); }
    if (s.a != null) { T.setA(s.a); await wait(60); }
    if (s.x != null) T.jump(s.x);
    else if (s.tab === 'build') { const m = T.m(), a = T.st.a, x0 = Math.round((a + (m.D[1] - a) * 0.45) * 10) / 10; T.jump(Math.min(m.D[1], x0)); }
    if (s.p != null) { T.jumpP(s.p); T.jump(s.q); }
    T.settle();
  }, s);
  await page.waitForTimeout(120);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

let total = 0, fails = 0;
const report = (w, name, list) => { total++; if (list.length) { fails += list.length; console.log(`${w} ${THEME} ${name}: ` + [...new Set(list)].slice(0, 6).join('; ')); } };

if (FIT) {
  for (const [w, h] of [[390, 844], [1024, 768], [1280, 800], [375, 667], [360, 740]]) {
    const { page, errs, ctx } = await open({ w, h });
    for (const i of [0, 3, 5]) {
      await setState(page, { i, tab: 'build' });
      for (const tab of ['build', 'net']) {
        await setState(page, { i, tab });
        await page.evaluate(() => window.scrollTo(0, 0));
        // bring the stage to the top of the screen, as a student scrolls to it
        const r = await page.evaluate(() => {
          const sc = document.querySelector('.ac2-scene'), tabs = document.querySelector('.ac2 .tk2-tabs') || sc;
          const top = tabs.getBoundingClientRect().top + scrollY - 6; window.scrollTo(0, top);
          const R = e => e.getBoundingClientRect(), kn = R(window.ApCalcAccumulation.Hx.knob), s = R(sc), c = R(document.querySelector('.ac2 .tk2-cause'));
          const inner = [...document.querySelectorAll('.ls-root *')].filter(e => { const cs = getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 50 && e.closest('.ls-stage, .ac2'); }).length;
          return { kn: kn.top >= 0 && kn.bottom <= innerHeight, pic: s.top >= -1 && s.bottom <= innerHeight + 1, cause: c.top >= 0 && c.bottom <= innerHeight + 1, inner, sb: s.bottom, cb: c.bottom };
        });
        const out = []; if (!r.kn) out.push('x knob out of view'); if (!r.pic) out.push('picture not whole in view (bottom ' + r.sb.toFixed(0) + ')'); if (!r.cause) out.push('cause line out of view (bottom ' + r.cb.toFixed(0) + ')'); if (r.inner) out.push('inner scroll');
        report(w + 'x' + h, 'fit ' + i + ' ' + tab, out);
        if (SHOTS) await page.screenshot({ path: join(SHOTS, `fit-${w}x${h}-${i}-${tab}-${THEME}.png`) });
      }
    }
    report(w + 'x' + h, 'console', errs);
    await ctx.close();
  }
} else if (FRAMES) {
  for (const w of WIDTHS) {
    const { page, errs, ctx } = await open({ w, h: w < 700 ? 844 : 900, motion: true });
    // collect the agreement checks on every animation frame while fn runs
    const run = async (name, fn, ms) => {
      const res = await page.evaluate(async ({ fn, ms, agreeSrc }) => {
        const agree = eval('(' + agreeSrc + ')'), bad = []; let n = 0, on = true;
        const tick = () => { if (!on) return; try { const o = agree(); n++; o.forEach(x => bad.push(x)); } catch (e) { bad.push('error ' + e.message); } requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
        await eval('(' + fn + ')')();
        await new Promise(r => setTimeout(r, ms));
        on = false;
        return { n, bad: [...new Set(bad)].slice(0, 6) };
      }, { fn: fn.toString(), ms, agreeSrc: agree.toString() });
      report(w, 'frames ' + name + ' (' + res.n + ' frames)', res.bad);
      total += res.n;
    };
    for (const i of [0, 1, 3, 5]) {
      await page.evaluate(i => window.ApCalcAccumulation.setCurve(i), i); await page.waitForTimeout(1500);
      await run('sweep ' + i, async () => { window.ApCalcAccumulation.sweep.start(); }, 5200);
      await run('key glide ' + i, async () => { const T = window.ApCalcAccumulation; T.Hx.knob.focus(); T.Hx.knob.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true })); await new Promise(r => setTimeout(r, 500)); T.Hx.knob.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true })); await new Promise(r => setTimeout(r, 200)); T.Hx.knob.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true, bubbles: true })); }, 700);
      const st = await page.evaluate(() => window.ApCalcAccumulation.m().stops);
      if (st.length > 1) await run('a moves ' + i, async () => { const T = window.ApCalcAccumulation; T.setA(T.m().stops[T.m().stops.length - 1]); await new Promise(r => setTimeout(r, 200)); T.setA(T.m().stops[0]); }, 800);
      await run('net fill ' + i, async () => { window.ApCalcAccumulation.setTab('net'); }, 1400);
      await run('net drag ' + i, async () => { const T = window.ApCalcAccumulation; T.Hx.knob.focus(); for (const k of ['ArrowLeft', 'ArrowLeft', 'End', 'Home']) { T.Hx.knob.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); await new Promise(r => setTimeout(r, 160)); } }, 600);
      await page.evaluate(n => { window.__next = n; }, (i + 1) % 6);
      await run('curve change ' + i, async () => { window.ApCalcAccumulation.setCurve(window.__next); }, 1700);
      await page.evaluate(() => window.ApCalcAccumulation.setTab('build')); await page.waitForTimeout(300);
    }
    // a real pointer drag of the x knob, fast, then back
    const kb = await page.evaluate(() => { const r = window.ApCalcAccumulation.Hx.knob.getBoundingClientRect(), F = window.ApCalcAccumulation.G().F, s = document.querySelector('.ac2-scene').getBoundingClientRect(), k = s.width / window.ApCalcAccumulation.G().W; return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: s.left + F.L * k, r: s.left + F.R * k }; });
    await run('pointer drag', async () => {}, 10);
    await page.mouse.move(kb.x, kb.y); await page.mouse.down();
    for (let j = 0; j <= 12; j++) await page.mouse.move(kb.l + (kb.r - kb.l) * j / 12, kb.y);
    for (let j = 12; j >= 0; j -= 3) await page.mouse.move(kb.l + (kb.r - kb.l) * j / 12, kb.y);
    await page.mouse.up();
    report(w, 'after a pointer drag', await page.evaluate(`(${agree})()`));
    // leaving for Test yourself mid sweep stops it, and the picture comes back settled
    await page.evaluate(() => window.ApCalcAccumulation.sweep.start()); await page.waitForTimeout(400);
    await page.click('.ls-modes button:last-child, [data-mode="quiz"]').catch(() => {});
    await page.waitForTimeout(400);
    const still = await page.evaluate(() => window.ApCalcAccumulation.sweep.playing() || window.ApCalcAccumulation.tweening());
    report(w, 'leave mid sweep', still ? ['the sweep still runs in Test yourself'] : []);
    report(w, 'console', errs);
    await ctx.close();
  }
} else {
  for (const w of WIDTHS) {
    const { page, errs, ctx } = await open({ w, h: w < 700 ? 844 : 900 });
    const info = await page.evaluate(() => window.ApCalcAccumulation.items.map((it, i) => {
      const T = window.ApCalcAccumulation, A = window.ApCalcMath.accumulation;
      const D = it.type === 'graph' ? A.domain(it.it.pieces) : it.type === 'tank' ? [0, it.it.T] : it.it.x;
      const peak = it.type === 'graph' ? (A.zeros(it.it.pieces).find(z => z.from > 0 && z.to < 0) || {}).x : null;
      const stops = it.type === 'graph' ? A.specials(it.it.pieces) : it.type === 'tank' ? [0] : [Math.ceil(D[0]), Math.floor(D[1])];
      return { id: it.it.id, D, a: it.type === 'tank' ? 0 : it.it.a, peak, stops };
    }));
    const heights = [];
    for (const s of statesFor(info)) {
      await setState(page, s);
      const r = await page.evaluate(probe), a = await page.evaluate(`(${agree})()`);
      heights.push(r.ch);
      report(w, s.n, r.out.concat(a));
      if (SHOTS && [360, 390, 768, 1024, 1440].includes(w) && /start|net$|peak|rev|before/.test(s.n)) await shot(page, `${w}-${s.n}-${THEME}.png`);
    }
    const hs = [...new Set(heights)];
    if (hs.length > 1 && Math.max(...hs) - Math.min(...hs) > 1) report(w, 'cause line height', ['changes between ' + Math.min(...hs) + ' and ' + Math.max(...hs) + ' px']);
    report(w, 'console', errs);
    await ctx.close();
    // the first visit: one cue, whole, on nothing
    const fv = await open({ w, h: w < 700 ? 844 : 900, cue: true });
    await fv.page.waitForTimeout(1400);
    const cues = await fv.page.evaluate(() => [...document.querySelectorAll('.ac2 .tk2-cue')].filter(e => e.getClientRects().length && !e.closest('[hidden]')).length);
    const r = await fv.page.evaluate(probe);
    report(w, 'first visit', r.out.concat(cues === 1 ? [] : ['cues shown: ' + cues]));
    if (SHOTS && [360, 390, 768, 1024, 1440].includes(w)) await shot(fv.page, `${w}-first-${THEME}.png`);
    report(w, 'first visit console', fv.errs);
    await fv.ctx.close();
  }
}
console.log(`${THEME} ${FIT ? 'fit' : FRAMES ? 'frames' : 'sweep'} ${WIDTHS.join(',')}: ${total} checks, ${fails} failures`);
await browser.close(); server.close();
process.exit(fails ? 1 : 0);
