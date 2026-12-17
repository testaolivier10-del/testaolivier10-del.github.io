#!/usr/bin/env node
/* Tools v2 sweep: AP Statistics, p-value explorer (docs/tools-v2-stat-p-value-explorer-brief.md; pattern of
   scripts/tools-v2/stat-chi-square-lab-sweep.mjs).
   Landmark states of Explore in both tabs (the first visit with its cue; the flag at each end; Hₐ two sided and less;
   α 0.01 and 0.10; a small n; each study, the t test for a mean among them; the true p at each end and at p₀; n up and
   down; α in tab 2; Hₐ two sided and less in tab 2) and Test yourself, at widths 360 to 1920, light and dark:
     - no sideways scroll; nothing clipped by the scene (labels, the pill, the flag's cloth, the knob, the cue);
     - labels never overlap each other (4 px) and keep clear of the curves, the cutoff lines, the pole, the cloth and
       the knob; no rendered text under 11 px; phones: the cause line at most two rows, constant height;
     - the heap is the largest part; the knob, the picture and the cause line show together at 390 x 844, 1024 x 768,
       1280 x 800 and the short phones 375 x 667 and 360 x 740, with no inner scroll;
     - AGREE: every number is read back from the picture AS DRAWN: tab 1 the flag's position on the axis, the lit
       tails' edges (their share of the heap is the p-value), the cutoff lines (their tail areas are α); tab 2 the
       true heap's knob and the cutoff on the ruler's own scale; the pill, the cloth, the labels and the cause line
       are recomputed from those and checked;
     - "?" is filled and names the current p-value (or power);
     - the first visit cue sits beside the knob and covers no number or label.
   --frames (390 and 1440): AGREE after every animation frame through real pointer drags, a press on the heap away
   from the knob, keys, Hₐ switches (also mid change), α, Start over, a study change, the tab 2 drag, n steps (the
   zoom), α in tab 2, leaving to Test yourself mid change and back, a real touch drag at 390, and reduced motion.
   --perf: CPU x4 frame times of a flag drag and a true p drag at 390 and 1440, beside the flagship's fertilizer drag.
   --shots <dir>: a picture of every state (and mid animation frames with --frames).
   Usage: node scripts/tools-v2/stat-p-value-explorer-sweep.mjs [--width <px>] [--frames] [--perf] [--shots <dir>]
   With no flag it runs each of the ten widths in its own process, then the frame checks.
   Needs playwright (PW_ROOT names a folder whose node_modules has it) and Chromium (CHROMIUM_PATH). */
import { createServer } from 'node:http';
import { existsSync, statSync, createReadStream, readFileSync, mkdirSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const WIDTHS = [360, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920];
const ONE = arg('--width', null), FRAMES = process.argv.includes('--frames'), PERF = process.argv.includes('--perf'), SHOTS = arg('--shots', null);
const DARKS = arg('--theme', 'both');

if (!ONE && !FRAMES && !PERF) {
  let pass = 0, fail = 0, bad = false;
  const runs = WIDTHS.map(w => ['--width', String(w)]).concat([['--frames']]);
  for (const a of runs) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...a, ...(SHOTS ? ['--shots', SHOTS] : [])], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
    process.stdout.write(r.stdout);
    const m = /(\d+) passed, (\d+) failed/.exec(r.stdout || '');
    if (m) { pass += +m[1]; fail += +m[2]; } else bad = true;
  }
  console.log(`\nstat-p-value-explorer sweep, all runs: ${pass} passed, ${fail} failed${bad ? ' (a run did not finish)' : ''}`);
  process.exit(fail || bad ? 1 : 0);
}

let chromium;
try { ({ chromium } = await import('playwright')); }
catch (e) {
  const roots = [process.env.PW_ROOT, '/opt/npm-tools', '/home/claude/testaolivier10-del.github.io'].filter(Boolean);
  for (const r of roots) { try { ({ chromium } = createRequire(r + '/')('playwright')); break; } catch (e2) {} }
  if (!chromium) { console.error('This sweep needs playwright (set PW_ROOT).'); process.exit(0); }
}
const EXE = process.env.CHROMIUM_PATH || (existsSync('/opt/pw-browsers/chromium-1243/chrome-linux64/chrome') ? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' : undefined);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const file = resolve(ROOT, '.' + p);
  if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
  // Premium is unlocked in this test only (never committed): has() answers yes
  if (p === '/assets/premium.js') { res.writeHead(200, { 'Content-Type': MIME['.js'] }); res.end(readFileSync(file, 'utf8').replace('function has(course) {', 'function has(course) { return true;')); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' }); createReadStream(file).pipe(res);
});
await new Promise(ok => server.listen(0, ok));
const PORT = server.address().port;
const URL0 = `http://localhost:${PORT}/statistics/tools/p-value-explorer.html`;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

let pass = 0; const fails = [];
const ok = (c, msg) => { if (c) pass++; else fails.push(msg); };

async function open(w, h, dark, opts = {}) {
  const browser = await chromium.launch({ executablePath: EXE });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: w < 600, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  await ctx.route(u => !u.href.startsWith(`http://localhost:${PORT}`) && !u.href.startsWith('data:'), r => r.abort());
  const page = await ctx.newPage(); const errs = [];
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await page.addInitScript(([dark, noCue, frames]) => {
    window.LevlToolTest = 1;
    try { if (dark) localStorage.setItem('nremt_theme', 'dark'); if (noCue) { localStorage.setItem('tk2c:apstat-p-value-explorer', '1'); localStorage.setItem('tk2c:apstat-p-value-explorer-true', '1'); } } catch (e) {}
    if (frames) {
      // after every animation frame callback, check the picture against itself
      const raf = window.requestAnimationFrame.bind(window);
      window.__fr = { n: 0, bad: [] };
      window.requestAnimationFrame = (cb) => raf((t) => { cb(t); if (window.__AGREE && window.ApStatPValueExplorer) { window.__fr.n++; const b = window.__AGREE(); if (b.length && window.__fr.bad.length < 20) window.__fr.bad.push(b.join('; ')); } });
    }
  }, [dark, !!opts.noCue, !!opts.frames]);
  await page.goto(URL0 + (opts.hash || ''));
  if (!opts.hash) await page.waitForSelector('.pv2-scene .pv2-heap', { timeout: 20000 });
  await page.waitForTimeout(600);
  if (opts.frames) await page.evaluate(`window.__AGREE = ${AGREE.toString()}`);
  return { browser, page, errs };
}
async function until(page, fn, a) { for (let i = 0; i < 200; i++) { if (await page.evaluate(fn, a)) return true; await page.waitForTimeout(50); } return false; }
const still = (page) => until(page, () => !window.ApStatPValueExplorer.busy());

/* Read the picture back as drawn and check every number against it (runs in the page). */
const AGREE = () => {
  const X = window.ApStatPValueExplorer, G = X.G(), P = X.P(), S = X.S, out = [], D = window.ApStatDist, fx = window.ApStatMath.fixed;
  if (!G || !P) return ['no picture'];
  const sc = document.querySelector('.pv2-scene');
  if (!sc.getBoundingClientRect().width) return [];   // Explore is hidden (Test yourself)
  const P4 = (p) => p < 0.00005 ? '< 0.0001' : p > 0.99995 ? '> 0.9999' : fx(p, 4), A2 = (a) => (Math.round(a * 100) / 100).toFixed(2), mn = (s) => s.replace(/^-/, '−');
  // positions are written to 0.0001 px: a number read back from them is exact to about 1e-7, so a shown digit is right
  // when it is the rounding of the read value or of a value 2e-6 away (never a whole last digit off)
  const tol = (text, f, v, e) => [v - (e || 2e-6), v, v + (e || 2e-6)].some(x => text === f(x));
  const cz = document.querySelector('.pv2 .tk2-cause'), take = cz && cz.classList.contains('is-take');
  const pills = cz ? [...cz.querySelectorAll('.tk2-cz')].map(e => e.textContent) : [];
  const first = (d) => { const m = /^M([-\d.]+) ([-\d.]+)/.exec(d || ''); return m ? [+m[1], +m[2]] : null; };
  const lastX = (d) => { const a = [...String(d || '').matchAll(/L([-\d.]+) ([-\d.]+)/g)]; return a.length ? +a[a.length - 1][1] : null; };
  const knob = document.querySelector('.pv2 .pv2-knob:not([hidden]) .tk2-knob'), sv = document.querySelector('.pv2-svg').getBoundingClientRect();
  if (G.tab === 'p') {
    const mean = S.sc.kind === 'mean', n = S.n, se = mean ? S.sc.s / Math.sqrt(n) : Math.sqrt(S.sc.p0 * (1 - S.sc.p0) / n), c = mean ? S.sc.mu0 : S.sc.p0, df = n - 1;
    const cdf = (u) => !isFinite(u) ? (u > 0 ? 1 : 0) : mean ? D.tCdf(u, df) : D.normCdf(u);
    const U = (x) => (x - G.l) / (G.r - G.l) * (G.hiU - G.loU) + G.loU;
    // the flag: where its pole stands is our result
    const fxp = +P.pole.getAttribute('x1'), uo = U(fxp), obs = c + uo * se;
    // the lit tails, from their drawn edges (a tail lit to the axis's end counts to infinity)
    let p = 0;
    for (const [el, side] of [[P.litR, 'R'], [P.litL, 'L']]) {
      const d = el.getAttribute('d') || ''; if (d === 'M0 0' || !d) continue;
      const a = first(d), b = lastX(d); if (!a || b == null) continue;
      let u0 = U(a[0]), u1 = U(b);
      if (side === 'R' && b >= G.r - 0.15) u1 = Infinity; else if (side === 'R') out.push('a right tail that stops short of the axis end');
      if (side === 'L' && a[0] <= G.l + 0.15) u0 = -Infinity; else if (side === 'L') out.push('a left tail that starts short of the axis end');
      p += cdf(u1) - cdf(u0);
    }
    // the cutoffs: each line's opacity is how lit its tail is
    const wR = (+P.cutR.getAttribute('stroke-opacity') - 0.2) / 0.8, wL = (+P.cutL.getAttribute('stroke-opacity') - 0.2) / 0.8, uc = U(+P.cutR.getAttribute('x1'));
    const alpha = wR * (1 - cdf(uc)) + wL * cdf(-uc);
    if (Math.abs(U(+P.cutL.getAttribute('x1')) + uc) > 0.002) out.push('the two cutoffs are not mirror images');
    const both = X.Dr.k2 > 0.5 && X.Dr.wR > 0.5 && X.Dr.wL > 0.5;
    const pt = P.pillT.textContent;
    if (!tol(pt, (q) => 'p-value ' + P4(q) + (both ? ' (both tails)' : ''), p)) out.push(`pill "${pt}" vs the lit share ${P4(p)}`);
    if (!tol(P.cutT.textContent, (q) => 'α = ' + A2(q), alpha)) out.push(`cutoff "${P.cutT.textContent}" vs drawn α ${A2(alpha)}`);
    const otf = (q) => mean ? 'x̄ = ' + fx(q, S.sc.places || 2) : 'p̂ = ' + fx(q, 3), ot = otf(obs), oks = (t, f, v) => [v - 1e-6, v, v + 1e-6].some(q => String(t || '').startsWith(f(q)));
    if (!oks(P.f2.textContent, otf, obs)) out.push(`cloth "${P.f2.textContent}" vs the pole at ${ot}`);
    if (!P.f1.textContent.endsWith(' of ' + n)) out.push(`cloth "${P.f1.textContent}" does not name n = ${n}`);
    if (!take && cz) {
      const sp = (t) => String(t || '').replace(' = ', ' ');
      if (!oks(sp(pills[0]), (q) => sp(otf(q)), obs)) out.push(`cause "${pills[0]}" vs ${ot}`);
      if (!oks(sp(pills[1]), (q) => (mean ? 't ' : 'z ') + mn(fx(q, 2)), uo)) out.push(`cause "${pills[1]}" vs ${mn(fx(uo, 2))}`);
      if (!tol(pills[2], (q) => 'p-value ' + P4(q), p)) out.push(`cause "${pills[2]}" vs ${P4(p)}`);
      const rej = p < alpha, want = (rej ? '< ' : '> ') + A2(alpha) + ': ' + (rej ? 'reject H₀' : 'fail to reject H₀');
      if (!tol(pills[3], (q) => (rej ? '< ' : '> ') + A2(q) + ': ' + (rej ? 'reject H₀' : 'fail to reject H₀'), alpha)) out.push(`cause "${pills[3]}" vs ${want}`);
      // while only Hₐ swings, α stays the chosen one (review round 1)
      if (Math.abs(alpha - X.Dr.al) > 1e-5) out.push(`drawn α ${alpha.toFixed(6)} vs the chosen ${X.Dr.al}`);
    } else if (take && X.busy()) out.push('a takeaway while the picture still moves');
    if (knob) { const r = knob.getBoundingClientRect(), kx = r.left + r.width / 2 - sv.left, ky = r.top + r.height / 2 - sv.top; if (Math.abs(kx - fxp) > 1 || Math.abs(ky - G.yb) > 1) out.push(`knob at ${kx.toFixed(1)},${ky.toFixed(1)}, the pole at ${fxp.toFixed(1)},${G.yb}`); }
  } else {
    // the ruler: every tick number stands where its value is on this frame's scale (G.V reads a drawn x as a value)
    const V = G.V;
    P.tickPool.filter(q => q.l.style.display !== 'none').forEach(q => { const v = +q.t.textContent.replace('−', '-'), x = +q.l.getAttribute('x1'); if (Math.abs(V(x) - v) > (G.hi - G.lo) * 0.0002) out.push(`tick ${q.t.textContent} drawn at ${V(x).toFixed(4)}`); });
    const n = G.n, p0 = S.sc.p0, s0 = Math.sqrt(p0 * (1 - p0) / n);
    const kr = knob.getBoundingClientRect(), pa = V(kr.left + kr.width / 2 - sv.left), sA = Math.sqrt(pa * (1 - pa) / n);
    // Hₐ's weight on each side is its cutoff line's opacity; the cutoffs sit where (wR + wL) × tail = the drawn α
    const wR = P.cutR.style.display !== 'none' ? (+P.cutR.getAttribute('stroke-opacity') - 0.2) / 0.8 : 0, wL = P.cutL.style.display !== 'none' ? (+P.cutL.getAttribute('stroke-opacity') - 0.2) / 0.8 : 0;
    const hi = wR ? V(+P.cutR.getAttribute('x1')) : null, lo = wL ? V(+P.cutL.getAttribute('x1')) : null;
    const tailHi = hi != null ? 1 - D.normCdf((hi - p0) / s0) : 0, tailLo = lo != null ? D.normCdf((lo - p0) / s0) : 0;
    const al = wR * tailHi + wL * tailLo;
    // the true p label has three places and the heap is drawn there; the knob sits on it
    const tp = +((P.lB.textContent.match(/([\d.]+)$/) || [])[1]);
    if (!(Math.abs(tp - pa) < 0.0006)) out.push(`true p label ${P.lB.textContent} vs the knob at ${pa.toFixed(4)}`);
    const powL = (pa2) => { const s2 = Math.sqrt(pa2 * (1 - pa2) / n); return (hi != null ? wR * (1 - D.normCdf((hi - pa2) / s2)) : 0) + (lo != null ? wL * D.normCdf((lo - pa2) / s2) : 0); };
    // H₀ is true as drawn at p₀, or with the true p on H₀'s side of a test drawn mostly one sided (recheck 2): then no
    // label, cause pill or picture title may name power or β
    const eq0 = Math.abs(tp - p0) < 0.0005 || (wL < 0.5 && tp < p0) || (wR < 0.5 && tp > p0), pw = powL(tp);
    const ttl = (document.querySelector('.pv2-svg title') || {}).textContent || '';
    if (eq0 && /power/.test(ttl)) out.push('H₀ true but the picture title says power: ' + ttl);
    if (!eq0 && !/power/.test(ttl)) out.push('the picture title does not name the power: ' + ttl);
    if (!tol(P.tP.textContent, (q) => (eq0 ? 'Type I ' : 'power ') + fx(q, 3), pw)) out.push(`power label ${P.tP.textContent} vs drawn ${fx(pw, 3)}`);
    if (!tol(P.tB.textContent, (q) => (eq0 ? 'correct ' : 'β ') + fx(1 - q, 3), pw)) out.push(`β label ${P.tB.textContent} vs drawn ${fx(1 - pw, 3)}`);
    const both = wR > 0.5 && wL > 0.5;
    if (!tol(P.tA.textContent, (q) => both ? 'α/2 ' + fx(q, 3) : 'α ' + A2(q), both ? tailHi : al)) out.push(`α label ${P.tA.textContent} vs drawn ${both ? fx(tailHi, 3) : A2(al)}`);
    if (eq0 && !/is-alp/.test(P.tP.getAttribute('class'))) out.push('at p₀ the Type I share is not red');
    // the green part starts at the cutoff
    if (hi != null) { const f = first(P.pR.getAttribute('d')); if (f && Math.abs(f[0] - +P.cutR.getAttribute('x1')) > 0.01) out.push('power part does not start at the cutoff'); }
    if (!take && cz) {
      const eq = Math.abs(tp - p0) < 0.0005;
      if (eq) { if (!/p₀/.test(pills[0] || '')) out.push('cause at p₀: ' + pills.join('|')); }
      else if (eq0) {
        if (pills[0] !== 'true p ' + fx(tp, 3) || !tol(pills[1], (q) => 'rejects ' + fx(q, 3), pw) || pills[2] !== 'Type I error') out.push(`H₀ true (true p on H₀'s side) but the cause reads ${pills.join('|')}`);
      } else {
        if (pills[0] !== 'true p ' + fx(tp, 3)) out.push(`cause "${pills[0]}" vs ${fx(tp, 3)}`);
        if (!tol(pills[1], (q) => 'power ' + fx(q, 3), pw)) out.push(`cause "${pills[1]}" vs ${fx(pw, 3)}`);
        if (!tol(pills[2], (q) => 'β ' + fx(1 - q, 3), pw)) out.push(`cause "${pills[2]}" vs ${fx(1 - pw, 3)}`);
      }
    } else if (take && X.busy()) out.push('a takeaway while the picture still moves');
    if (take && Math.abs(S.pa - p0) < 0.0005 && /power|β|Type II/.test(cz.textContent)) out.push('takeaway at p₀ names power: ' + cz.textContent);
  }
  return out;
};

/* Layout checks of one state (runs in the page). */
const LAYOUT = (phone) => {
  const out = [], sc = document.querySelector('.pv2-scene').getBoundingClientRect(), sv = document.querySelector('.pv2-svg').getBoundingClientRect();
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let x = e; x && x.nodeType === 1; x = x.parentNode) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 || x.hidden) return false; } return true; };
  const inS = (r, what) => { if (r.left < sc.left - 0.5 || r.right > sc.right + 0.5 || r.top < sc.top - 0.5 || r.bottom > sc.bottom + 0.5) out.push(`clipped: ${what}`); };
  const touch = (a, b, gx, gy) => a.left < b.right + gx && b.left < a.right + gx && a.top < b.bottom + gy && b.top < a.bottom + gy;
  if (document.scrollingElement.scrollWidth > innerWidth + 1) out.push('sideways scroll ' + document.scrollingElement.scrollWidth);
  const labs = [];
  document.querySelectorAll('.pv2-svg text').forEach(t => {
    if (!vis(t) || !t.textContent.trim()) return;
    const r = t.getBoundingClientRect(), c = t.getAttribute('class') || '', inPill = !!t.closest('.pv2-pill'), inFlag = !!t.closest('.pv2-flag');
    labs.push({ r, w: t.textContent.trim(), c: inPill ? 'pill' : inFlag ? 'cloth ' + c : c, t, ruler: !!t.closest('.pv2-ticks') || /pv2-an/.test(c) });
    const fs = parseFloat(getComputedStyle(t).fontSize); if (fs < 11) out.push(`text under 11 px: "${t.textContent}" ${fs}`);
  });
  // the pill's box and the cloth's box are what other labels keep clear of
  const pr = document.querySelector('.pv2-pill rect'); if (pr && vis(pr)) { const b = pr.getBoundingClientRect(); labs.forEach(l => { if (l.c === 'pill') l.r = b; }); }
  labs.forEach(l => inS(l.r, l.w));
  const cloth = document.querySelector('.pv2-cloth'); if (cloth && vis(cloth)) inS(cloth.getBoundingClientRect(), 'cloth');
  const knob = document.querySelector('.pv2 .pv2-knob:not([hidden]) .tk2-dot'); if (knob && vis(knob)) inS(knob.getBoundingClientRect(), 'knob');
  const seen = new Set();
  for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
    const a = labs[i], b = labs[j];
    if (a.c === 'pill' && b.c === 'pill') continue;
    if (/^cloth/.test(a.c) && /^cloth/.test(b.c)) continue;   // the cloth's two lines
    if (a.ruler && b.ruler) { if (touch(a.r, b.r, 2, -100) && Math.abs(a.r.top - b.r.top) < 3) out.push(`ruler numbers touch: "${a.w}" / "${b.w}"`); continue; }
    const k = a.w + '|' + b.w; if (seen.has(k)) continue;
    if (touch(a.r, b.r, 4, 2)) { seen.add(k); out.push(`labels touch: "${a.w}" / "${b.w}"`); }
  }
  // labels against what is drawn: the cutoff lines, the pole, the cloth, the knob, the curves
  const drawn = [];
  const visL = (e) => { const r = e.getBoundingClientRect(); if (!(r.width || r.height)) return false; for (let x = e; x && x.nodeType === 1; x = x.parentNode) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false; } return true; };
  const grow = (e) => { const r = e.getBoundingClientRect(), k = e.tagName === 'line' ? (parseFloat(getComputedStyle(e).strokeWidth) || 1) / 2 : 0; return { left: r.left - k, right: r.right + k, top: r.top - k, bottom: r.bottom + k }; };
  document.querySelectorAll('.pv2-cut, .pv2-pole, .pv2-cloth, .pv2-drop').forEach(e => { if (visL(e)) drawn.push({ r: grow(e), c: e.getAttribute('class') }); });
  if (knob && vis(knob)) drawn.push({ r: knob.getBoundingClientRect(), c: 'knob' });
  labs.forEach(l => drawn.forEach(o => {
    if (l.ruler && o.c !== 'knob') return;
    if (/^cloth/.test(l.c) && /pv2-(cloth|pole|cut)/.test(o.c)) return;   // the cloth is drawn over its pole and the cutoff
    if (l.c === 'pill' && /pv2-drop/.test(o.c)) return;
    if (/is-(cut|alp|pow|beta)/.test(l.c) && /pv2-cut/.test(o.c)) { if (touch(l.r, o.r, 2, -100)) out.push(`"${l.w}" touches its cutoff line`); return; }
    if (touch(l.r, o.r, 2, 1)) out.push(`"${l.w}" touches ${String(o.c).split(' ')[0]}`);
  }));
  // labels (and the cloth) against the curves: sample their paths
  const pts = [];
  document.querySelectorAll('.pv2-curve').forEach(cv => { (cv.getAttribute('d') || '').replace(/[ML]([-\d.]+) ([-\d.]+)/g, (m, x, y) => { pts.push([sv.left + +x, sv.top + +y]); return m; }); });
  labs.forEach(l => { if (l.ruler || /^cloth/.test(l.c)) return; const a = l.r; for (const [x, y] of pts) { if (x > a.left - 2 && x < a.right + 2 && y > a.top - 2 && y < a.bottom + 2) { out.push(`"${l.w}" touches a curve`); return; } } });
  // the cue: inside the stage, covering no label, the cloth or the knob
  const cue = document.querySelector('.pv2 .tk2-cue');
  if (cue && vis(cue)) {
    const r = cue.getBoundingClientRect(); inS(r, 'cue');
    labs.forEach(l => { if (touch(r, l.r, 0, 0)) out.push(`cue covers "${l.w}"`); });
    if (cloth && vis(cloth) && touch(r, cloth.getBoundingClientRect(), 0, 0)) out.push('cue covers the cloth');
    if (knob && touch(r, knob.getBoundingClientRect(), 0, 0)) out.push('cue covers the knob');
  }
  // the heap is the largest part of the picture (at least 40% of the scene's height, half its width)
  const heaps = [...document.querySelectorAll('.pv2-heap')].map(e => e.getBoundingClientRect()).filter(r => r.width);
  const hh = heaps.reduce((a, r) => Math.max(a, r.height), 0), ww = heaps.reduce((a, r) => Math.max(a, r.width), 0);
  if (window.ApStatPValueExplorer.G().tab === 'p' ? hh < sc.height * 0.45 || ww < sc.width * 0.5 : hh < sc.height * 0.25) out.push(`the heap is small: ${hh.toFixed(0)} x ${ww.toFixed(0)} of ${sc.height.toFixed(0)} x ${sc.width.toFixed(0)}`);
  // phones: the cause line at most two rows and a constant height
  const cz = document.querySelector('.pv2 .tk2-cause');
  if (phone && cz) { const h = cz.getBoundingClientRect().height; if (h > 74) out.push('cause line taller than two rows: ' + h); window.__czH = window.__czH || h; if (Math.abs(window.__czH - h) > 1) out.push(`cause line height changed ${window.__czH} -> ${h}`); }
  // "?" is filled and current
  const ref = document.querySelector('.pv2-ref'), X = window.ApStatPValueExplorer, t = window.ApStatMath.pValueExplorer.test(X.S.sc.kind === 'mean' ? { kind: 'mean', mu0: X.S.sc.mu0, s: X.S.sc.s, n: X.S.n, xbar: X.S.v, ha: X.S.ha } : { kind: 'prop', p0: X.S.sc.p0, n: X.S.n, x: X.S.v, ha: X.S.ha });
  const P4 = (p) => p < 0.00005 ? '< 0.0001' : p > 0.99995 ? '> 0.9999' : window.ApStatMath.fixed(p, 4);
  if (!ref || ref.textContent.length < 400) out.push('"?" is empty');
  else if (!ref.textContent.includes(P4(t.p).replace('< ', ''))) out.push('"?" does not name the p-value ' + P4(t.p));
  return out;
};
/* The knob, the picture and the cause line on one screen with no inner scroll (runs in the page). */
const FOLD = () => {
  window.scrollTo(0, 0);
  const k = document.querySelector('.pv2 .pv2-knob:not([hidden]) .tk2-dot').getBoundingClientRect(), s = document.querySelector('.pv2-scene').getBoundingClientRect(), c = document.querySelector('.pv2 .tk2-cause').getBoundingClientRect();
  let inner = '';
  for (let e = document.querySelector('.pv2-scene').parentNode; e && e !== document.body; e = e.parentNode) { const cs = getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 1) inner = e.className; }
  return { k: k.top >= 0 && k.bottom <= innerHeight, s: s.top >= 0 && s.bottom <= innerHeight, c: c.bottom <= innerHeight, inner };
};

if (ONE) {
  const w = +ONE;
  const h = w < 600 ? 844 : w <= 820 ? 1024 : w === 1024 ? 768 : w === 1280 ? 800 : w === 1920 ? 1080 : 900;
  const fits = w === 360 ? [[360, 740], [375, 667]] : w === 390 ? [[390, 844]] : w === 1024 ? [[1024, 768]] : w === 1280 ? [[1280, 800]] : [[w, h]];
  for (const [fw, fh, nc] of fits.flatMap(f => [[...f, false], [...f, true]])) {
    const { browser, page } = await open(fw, fh, false, { noCue: nc });
    for (const tab of ['p', 'e']) {
      if (tab === 'e') { await page.evaluate(() => window.ApStatPValueExplorer.setTab('e')); await page.waitForTimeout(300); }
      const f = await page.evaluate(FOLD);
      ok(f.k && f.s && f.c && !f.inner, `${fw}x${fh}${nc ? '' : ' first visit'} tab ${tab}: the knob, the picture and the cause line are not on one screen with no inner scroll ${JSON.stringify(f)}`);
    }
    await browser.close();
  }
  for (const dark of DARKS === 'both' ? [false, true] : [DARKS === 'dark']) {
    const tag = `${w}-${dark ? 'dark' : 'light'}`;
    const { browser, page, errs } = await open(w, h, dark);
    const X = (fn, a) => page.evaluate(fn, a);
    const shot = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/sweep-${tag}-${n}.png` }); };
    const check = async (n) => {
      await still(page); await page.waitForTimeout(40);
      const lay = await X(LAYOUT, w < 600); lay.forEach(f => ok(false, `${tag} ${n}: ${f}`)); ok(!lay.length, '');
      const ag = await X(AGREE); ag.forEach(f => ok(false, `${tag} ${n}: ${f}`)); ok(!ag.length, '');
      await shot(n);
    };
    const th = await X(() => document.documentElement.getAttribute('data-theme') === 'dark');
    ok(th === dark, `${tag} theme: dark is ${th}`);
    ok(await X(() => !!document.querySelector('.pv2 .tk2-cue')), `${tag} no first visit cue`);
    await check('00-first');
    await X(() => window.ApStatPValueExplorer.cue.hide(false));
    const T = async (n, fn) => { await X(fn); await check(n); };
    await T('01-far-right', () => { const X = window.ApStatPValueExplorer; X.obs(X.obsRange()[1]); });
    await T('02-far-left', () => { const X = window.ApStatPValueExplorer; X.obs(X.obsRange()[0]); });
    await T('03-two-left', () => window.ApStatPValueExplorer.setHa('two'));
    await T('04-two-near', () => { const X = window.ApStatPValueExplorer; X.obs(Math.round(X.S.n * 0.51)); });
    await T('05-less', () => window.ApStatPValueExplorer.setHa('less'));
    await T('06-alpha01', () => window.ApStatPValueExplorer.setAlpha(0.01));
    await T('07-alpha10', () => window.ApStatPValueExplorer.setAlpha(0.1));
    await X(() => window.ApStatPValueExplorer.setAlpha(0.05));
    await T('08-small-n', () => window.ApStatPValueExplorer.typeN(60));
    await T('09-reset', () => window.ApStatPValueExplorer.reset());
    await T('10-recycling', () => window.ApStatPValueExplorer.setSc('recycling'));
    await T('11-recycling-right', () => { const X = window.ApStatPValueExplorer; X.obs(X.obsRange()[1]); });
    await T('12-battery', () => window.ApStatPValueExplorer.setSc('battery'));
    await T('13-battery-two', () => { const X = window.ApStatPValueExplorer; X.setHa('two'); X.obs(X.obsRange()[1]); });
    await T('14-battery-low', () => { const X = window.ApStatPValueExplorer; X.setHa('less'); X.obs(X.obsRange()[0]); });
    // tab 2 (the battery study switches to a proportion)
    await T('20-power', () => window.ApStatPValueExplorer.setTab('e'));
    ok(await X(() => window.ApStatPValueExplorer.S.sc.kind === 'prop'), `${tag} tab 2 did not switch to a proportion`);
    // tab 2's own one time cue (recheck 1): "Drag the true p", beside the true p's knob (LAYOUT checked it covers nothing)
    ok(await X(() => { const c = document.querySelector('.pv2 .tk2-cue'); return !!c && /Drag the true p/.test(c.textContent) && window.ApStatPValueExplorer.cue2.active(); }), `${tag} tab 2 has no "Drag the true p" cue`);
    // the true p's range stops at p₀ on H₀'s side of a one sided Hₐ (recheck 1 must fix)
    ok(await X(() => { const X = window.ApStatPValueExplorer, r = X.paRange(), p0 = X.S.sc.p0; return X.S.ha === 'greater' ? Math.abs(r[0] - p0) < 1e-9 && r[1] > p0 : X.S.ha === 'less' ? Math.abs(r[1] - p0) < 1e-9 && r[0] < p0 : r[0] < p0 && r[1] > p0; }) === true, `${tag} the true p's range does not stop at p₀ on H₀'s side`);
    // the number under the true p's knob shows (recheck 1): no ruler number is hidden
    const hiddenTicks = async () => X(() => [...document.querySelectorAll('.pv2-ticks .pv2-tl, .pv2-an')].filter(t => t.textContent && (t.style.display === 'none' || t.style.visibility === 'hidden') && t.parentNode && t.previousSibling && t.previousSibling.style.display !== 'none').length);
    await T('21-pa-max', () => { const X = window.ApStatPValueExplorer; X.pa(X.paRange()[1]); });
    await T('22-pa-min', () => { const X = window.ApStatPValueExplorer; X.pa(X.paRange()[0]); });
    await T('23-pa-p0', () => { const X = window.ApStatPValueExplorer; X.pa(X.S.sc.p0); });
    ok(await hiddenTicks() === 0, `${tag} a ruler number is hidden at p₀`);
    // recheck 2: at p₀ the n and α takeaways use H₀ true wording (never power), and the picture title has no power
    const noPow = async (n) => { const r = await X(() => { const c = document.querySelector('.pv2 .tk2-cause').textContent, t = document.querySelector('.pv2-svg title').textContent; return /power|β|Type II/.test(c + t) ? c + ' / ' + t : true; }); ok(r === true, `${tag} ${n} at p₀ names power: ${r}`); };
    await noPow('p₀');
    await T('23a-p0-n-up', () => { const X = window.ApStatPValueExplorer; X.S.took = {}; X.setN(800); });
    await noPow('n up'); ok(await X(() => /H₀ true/.test(document.querySelector('.pv2 .tk2-cause').textContent)), `${tag} n up at p₀: no H₀ true takeaway`);
    await T('23b-p0-alpha', () => { const X = window.ApStatPValueExplorer; X.setN(400); X.finish(); X.setAlpha(0.1); });
    await noPow('α up'); ok(await X(() => /H₀ true/.test(document.querySelector('.pv2 .tk2-cause').textContent)), `${tag} α up at p₀: no H₀ true takeaway`);
    await X(() => { const X = window.ApStatPValueExplorer; X.setAlpha(0.05); X.finish(); });
    ok(await X(() => /Type I error/.test(window.ApStatPValueExplorer.kE.knob.getAttribute('aria-valuetext')) && !/power/.test(window.ApStatPValueExplorer.kE.knob.getAttribute('aria-valuetext'))), `${tag} the knob's valuetext at p₀ is not the Type I wording`);
    await T('24-pa-back', () => { const X = window.ApStatPValueExplorer; X.pa(0.55); });
    ok(await X(() => Math.abs(window.ApStatPValueExplorer.S.pa - 0.55) < 1e-9 || 'pa ' + window.ApStatPValueExplorer.S.pa) === true, `${tag} the true p did not reach 0.55`);
    await T('25-n-800', () => { const X = window.ApStatPValueExplorer; X.setN(800); });
    await T('26-n-100', () => { const X = window.ApStatPValueExplorer; X.setN(200); X.finish(); X.setN(100); });
    await T('26b-n-back', () => { const X = window.ApStatPValueExplorer; for (const n of [200, 400]) { X.setN(n); X.finish(); } });
    ok(await X(() => { const X = window.ApStatPValueExplorer; return X.S.v === Math.round(X.S.sc.x / X.S.sc.n * 400) || 'v ' + X.S.v; }) === true, `${tag} n 400 → 200 → 100 → 200 → 400 does not give back our count`);
    await T('27-alpha01', () => window.ApStatPValueExplorer.setAlpha(0.01));
    await T('28-alpha10', () => window.ApStatPValueExplorer.setAlpha(0.1));
    await T('29-two', () => window.ApStatPValueExplorer.setHa('two'));
    await T('30-two-left', () => { const X = window.ApStatPValueExplorer; X.pa(X.paRange()[0]); });
    await T('30b-greater', () => window.ApStatPValueExplorer.setHa('greater'));
    ok(await X(() => { const X = window.ApStatPValueExplorer; return (X.S.pa === X.S.sc.p0 && X.paRange()[0] === X.S.sc.p0) || 'pa ' + X.S.pa + ' range ' + X.paRange(); }) === true, `${tag} Hₐ > with the true p below p₀ did not bring it to p₀`);
    await T('30c-two-left', () => { const X = window.ApStatPValueExplorer; X.setHa('two'); X.finish(); X.pa(X.paRange()[0]); });
    await T('31-less', () => window.ApStatPValueExplorer.setHa('less'));
    await T('32-recycling', () => window.ApStatPValueExplorer.setSc('recycling'));
    await T('33-recycling-n', () => { const X = window.ApStatPValueExplorer; X.setN(500); });
    await T('34-reset', () => window.ApStatPValueExplorer.reset());
    await T('35-back', () => window.ApStatPValueExplorer.setTab('p'));
    // Test yourself: the drill and its figure
    await X(() => window.ApStatPValueExplorer.go('quiz'));
    await page.waitForTimeout(800);
    const qz = await X(() => { const f = document.querySelector('.ls-root .pv-qfig svg'); return { fig: !!f && f.getBoundingClientRect().height > 100, sx: document.scrollingElement.scrollWidth <= innerWidth + 1, raf: window.ApStatPValueExplorer.busy() }; });
    ok(qz.fig && qz.sx && !qz.raf, `${tag} Test yourself: ${JSON.stringify(qz)}`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/sweep-${tag}-40-quiz.png` });
    await X(() => window.ApStatPValueExplorer.go('explore')); await page.waitForTimeout(400);
    await check('41-back');
    ok(!errs.length, `${tag} console: ${errs.slice(0, 3).join(' | ')}`);
    await browser.close();
  }
  if (w === 390 || w === 1440) {
    // deep links: #quiz and ?seed= open Test yourself; Explore afterwards is laid out
    for (const hash of ['#quiz', '?seed=12345#quiz']) {
      const { browser, page, errs } = await open(w, h, false, { hash, noCue: true });
      await page.waitForTimeout(800);
      const q = await page.evaluate(() => ({ quiz: !!document.querySelector('.ls-root .pv-qfig svg'), code: (document.querySelector('.ls-root') || document.body).textContent.includes('12345') }));
      ok(q.quiz && (hash.indexOf('seed') < 0 || q.code), `${w} ${hash}: Test yourself did not open ${JSON.stringify(q)}`);
      await page.evaluate(() => window.ApStatPValueExplorer.go('explore')); await page.waitForTimeout(500);
      const lay = await page.evaluate(LAYOUT, w < 600); lay.forEach(f => ok(false, `${w} ${hash} then Explore: ${f}`)); ok(!lay.length, '');
      const ag = await page.evaluate(AGREE); ag.forEach(f => ok(false, `${w} ${hash} then Explore: ${f}`)); ok(!ag.length, '');
      ok(!errs.length, `${w} ${hash} console: ${errs.slice(0, 3).join(' | ')}`);
      await browser.close();
    }
  }
}

if (FRAMES) {
  for (const w of [390, 1440]) {
    const h = w < 600 ? 844 : 900, tag = `frames ${w}`;
    const { browser, page, errs } = await open(w, h, false, { frames: true, noCue: true });
    const X = (fn, a) => page.evaluate(fn, a);
    let mid = 0;
    const run = async (what, fn, want, wa) => {
      await X(() => { window.__fr.n = 0; window.__fr.bad = []; });
      await fn(); await still(page); await page.waitForTimeout(80);
      const fr = await X(() => window.__fr);
      ok(fr.n > 0, `${tag} ${what}: no frames`);
      fr.bad.forEach(b => ok(false, `${tag} ${what}: ${b}`)); ok(!fr.bad.length, '');
      const ag = await X(() => window.__AGREE()); ag.forEach(b => ok(false, `${tag} ${what} (at rest): ${b}`));
      if (want) { const r = await X(want, wa); ok(r === true, `${tag} ${what}: ${JSON.stringify(r)}`); }
      console.log(`  ${tag} ${what}: ${fr.n} frames`);
    };
    const midShot = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/mid-${w}-${String(++mid).padStart(2, '0')}-${n}.png` }); };
    const knob = async () => X(() => { const r = document.querySelector('.pv2 .pv2-knob:not([hidden]) .tk2-knob').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    const v0 = await X(() => window.ApStatPValueExplorer.S.v);
    await run('pointer drag right and back', async () => {
      const k = await knob(); await page.mouse.move(k[0], k[1]); await page.mouse.down();
      for (let i = 0; i <= 16; i++) { await page.mouse.move(k[0] + 80 * i / 16, k[1]); await page.waitForTimeout(16); }
      await midShot('drag');
      for (let i = 16; i >= 0; i--) { await page.mouse.move(k[0] + 80 * i / 16, k[1]); await page.waitForTimeout(16); }
      await page.mouse.up();
    }, (v0) => Math.abs(window.ApStatPValueExplorer.S.v - v0) <= 1 || 'ended at ' + window.ApStatPValueExplorer.S.v + ' from ' + v0, v0);
    await run('fast drag, reversed', async () => {
      const k = await knob(); await page.mouse.move(k[0], k[1]); await page.mouse.down();
      await page.mouse.move(k[0] + 120, k[1]); await page.waitForTimeout(30); await page.mouse.move(k[0] - 60, k[1]); await page.waitForTimeout(30); await page.mouse.up();
    });
    await run('a press on the heap away from the knob', async () => {
      const p = await X(() => { const X = window.ApStatPValueExplorer, G = X.G(), sv = document.querySelector('.pv2-svg').getBoundingClientRect(); return [sv.left + G.X(-1.5), sv.top + G.yb - 30]; });
      await page.mouse.move(p[0], p[1]); await page.mouse.down(); await page.mouse.move(p[0] + 4, p[1]); await page.mouse.up();
    }, () => { const X = window.ApStatPValueExplorer; return X.S.v / X.S.n < 0.5 || 'v ' + X.S.v; });
    await run('keys', async () => {
      await page.focus('.pv2 .pv2-knob:not([hidden]) .tk2-knob');
      for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60); }
      await page.keyboard.press('Shift+ArrowRight'); await page.waitForTimeout(60); await midShot('key');
      await page.keyboard.press('PageDown'); await page.waitForTimeout(200); await page.keyboard.press('End'); await page.waitForTimeout(100); await page.keyboard.press('Home');
    }, () => { const X = window.ApStatPValueExplorer; return X.S.v === X.obsRange()[0] || 'v ' + X.S.v; });
    await X(() => { const X = window.ApStatPValueExplorer; X.obs(230); X.finish(); });
    await run('Hₐ two sided', async () => { await page.click('.pv2-ha [data-ha="two"]'); await page.waitForTimeout(200); await midShot('two'); });
    await run('Hₐ less, reversed mid change to greater', async () => { await page.click('.pv2-ha [data-ha="less"]'); await page.waitForTimeout(180); await midShot('swing'); await page.click('.pv2-ha [data-ha="greater"]'); });
    await run('α in "?"', async () => { await X(() => window.ApStatPValueExplorer.setAlpha(0.01)); await page.waitForTimeout(150); await X(() => window.ApStatPValueExplorer.setAlpha(0.05)); });
    await run('Start over', async () => { await page.click('.pv2-reset'); });
    await run('a study change', async () => { await page.selectOption('.pv2-sel', 'battery'); await page.waitForTimeout(50); const k = await knob(); await page.mouse.move(k[0], k[1]); await page.mouse.down(); for (let i = 0; i <= 8; i++) { await page.mouse.move(k[0] - 8 * i, k[1]); await page.waitForTimeout(16); } await page.mouse.up(); });
    await run('to tab 2', async () => { await X(() => window.ApStatPValueExplorer.setTab('e')); });
    await run('true p drag out and back', async () => {
      const k = await knob(); await page.mouse.move(k[0], k[1]); await page.mouse.down();
      for (let i = 0; i <= 16; i++) { await page.mouse.move(k[0] + 70 * i / 16, k[1]); await page.waitForTimeout(16); }
      await midShot('pa');
      for (let i = 16; i >= 0; i--) { await page.mouse.move(k[0] - 50 * i / 16, k[1]); await page.waitForTimeout(16); }
      await page.mouse.up();
    });
    await run('n steps (the zoom)', async () => { await page.click('.pv2-np'); await page.waitForTimeout(250); await midShot('zoom'); await page.click('.pv2-nm'); await page.waitForTimeout(100); await page.click('.pv2-nm'); });
    await run('α in tab 2', async () => { await page.click('.pv2-al [data-a="0.01"]'); await page.waitForTimeout(200); await midShot('alpha'); await page.click('.pv2-al [data-a="0.1"]'); });
    await run('keys in tab 2', async () => { await page.focus('.pv2 .pv2-knob:not([hidden]) .tk2-knob'); for (let i = 0; i < 3; i++) { await page.keyboard.press('Shift+ArrowLeft'); await page.waitForTimeout(80); } await page.keyboard.press('End'); });
    await run('leave to Test yourself mid change, come back', async () => {
      await page.click('.pv2-nm'); await page.waitForTimeout(150);
      await X(() => window.ApStatPValueExplorer.go('quiz')); await page.waitForTimeout(300);
      const clean = await X(() => !window.ApStatPValueExplorer.busy()); ok(clean, `${tag} leaving mid change left it unfinished`);
      await X(() => window.ApStatPValueExplorer.go('explore')); await page.waitForTimeout(400);
    });
    await X(() => { const X = window.ApStatPValueExplorer; X.setHa('two'); X.finish(); X.pa(X.paRange()[0]); X.finish(); });
    await run('Start over from ≠ with the true p below p₀', async () => { await page.click('.pv2-reset'); await page.waitForTimeout(120); await midShot('reset-two'); },
      () => { const X = window.ApStatPValueExplorer; return (X.S.ha === X.S.sc.ha && X.S.pa > X.S.sc.p0) || 'ha ' + X.S.ha + ' pa ' + X.S.pa; });
    await run('back to tab 1', async () => { await X(() => window.ApStatPValueExplorer.setTab('p')); await page.click('.pv2-ha [data-ha="two"]'); });
    if (w < 600) {
      await run('a real touch drag', async () => {
        const k = await knob(), y0 = await X(() => scrollY), v = await X(() => window.ApStatPValueExplorer.S.v);
        const cdp = await page.context().newCDPSession(page);
        const pts = (x) => [{ x, y: k[1], id: 1 }];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(k[0]) });
        for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(k[0] + 3 * i) }); await page.waitForTimeout(20); }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(400);
        const y1 = await X(() => scrollY); ok(Math.abs(y1 - y0) < 2, `${tag} the page scrolled under a touch drag`);
        const v1 = await X(() => window.ApStatPValueExplorer.S.v); ok(v1 > v, `${tag} a touch drag right did not move the flag (${v} -> ${v1})`);
      });
    }
    ok(!errs.length, `${tag} console: ${errs.slice(0, 3).join(' | ')}`);
    await browser.close();
    // reduced motion: the result at once, a cross fade on a change
    const rm = await open(w, h, false, { reduced: true, noCue: true });
    await rm.page.evaluate(`window.__AGREE = ${AGREE.toString()}`);
    await rm.page.click('.pv2-ha [data-ha="two"]'); await rm.page.waitForTimeout(30);
    const r1 = await rm.page.evaluate(() => ({ now: !window.ApStatPValueExplorer.busy(), bad: window.__AGREE(), fade: document.querySelector('.pv2-scene').classList.contains('is-fade') }));
    ok(r1.now && !r1.bad.length && r1.fade, `${tag} reduced motion: ${JSON.stringify(r1)}`);
    await rm.browser.close();
  }
}

if (PERF) {
  const probe = async (page, fn) => {
    await page.evaluate(() => { window.__ft = []; window.__fon = true; let last = performance.now(); (function loop(t){ if (!window.__fon) return; window.__ft.push(t - last); last = t; requestAnimationFrame(loop); })(performance.now()); });
    await fn();
    const ft = (await page.evaluate(() => { window.__fon = false; return window.__ft.slice(2); })).sort((a, b) => a - b);
    const q = (p) => ft[Math.min(ft.length - 1, Math.floor(ft.length * p))];
    return `${ft.length} frames, median ${q(0.5).toFixed(1)} ms, p95 ${q(0.95).toFixed(1)} ms, max ${ft[ft.length - 1].toFixed(1)} ms`;
  };
  const drag = async (page, sel, dx) => {
    const k = await page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
    await page.mouse.move(k[0], k[1]); await page.mouse.down();
    for (let i = 0; i <= 24; i++) { await page.mouse.move(k[0] + dx * i / 24, k[1]); await page.waitForTimeout(16); }
    for (let i = 24; i >= 0; i--) { await page.mouse.move(k[0] + dx * i / 24, k[1]); await page.waitForTimeout(16); }
    await page.mouse.up(); await page.waitForTimeout(600);
  };
  for (const w of [390, 1440]) {
    for (const which of ['flag drag', 'true p drag', 'n zoom', 'FLAGSHIP fertilizer']) {
      const browser = await chromium.launch({ executablePath: EXE });
      const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, serviceWorkers: 'block' });
      await ctx.route(u => !u.href.startsWith(`http://localhost:${PORT}`) && !u.href.startsWith('data:'), r => r.abort());
      const page = await ctx.newPage();
      await page.addInitScript(() => { window.LevlToolTest = 1; localStorage.setItem('tk2c:apstat-p-value-explorer', '1'); });
      const flag = /FLAG/.test(which);
      await page.goto(flag ? `http://localhost:${PORT}/environmental-science/tools/water-pollution.html` : URL0);
      if (flag) await page.waitForSelector('.tk2-knob', { state: 'attached', timeout: 15000 }); else await page.waitForSelector('.pv2-heap', { timeout: 15000 });
      await page.waitForTimeout(1200);
      if (/true|zoom/.test(which)) { await page.evaluate(() => window.ApStatPValueExplorer.setTab('e')); await page.waitForTimeout(500); }
      const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      let res;
      if (flag) res = await probe(page, () => drag(page, '.tk2-knob', Math.min(260, w * 0.3)));
      else if (/zoom/.test(which)) res = await probe(page, async () => { for (const s of ['.pv2-np', '.pv2-nm', '.pv2-nm']) { await page.click(s); await page.waitForTimeout(900); } });
      else res = await probe(page, () => drag(page, '.pv2 .pv2-knob:not([hidden]) .tk2-knob', w < 600 ? 90 : 220));
      console.log(`  perf ${w} ${which} (CPU x4): ${res}`);
      await browser.close();
    }
  }
  pass++;
}

server.close();
const label = ONE ? `width ${ONE}` : FRAMES ? 'frames' : 'perf';
fails.filter(Boolean).slice(0, 60).forEach(f => console.log('  FAIL ' + f));
console.log(`stat-p-value-explorer sweep ${label}: ${pass} passed, ${fails.filter(Boolean).length} failed`);
process.exit(fails.filter(Boolean).length ? 1 : 0);
