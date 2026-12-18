#!/usr/bin/env node
/* Tools v2 sweep: AP Statistics, Distribution areas (docs/tools-v2-stat-distribution-areas-brief.md). The checks are
   in scripts/tools-v2/stat-lean-sweep-lib.mjs (the p-value explorer's sweep, written once for the lean tools).
   States: the first visit with its cue; the post at each end; less, between (posts close together and far apart), the
   68 95 99.7 presets; each normal study; Start over; Binomial: each study, every word, k at each end, the chargers'
   long tail; Test yourself and back. AGREE: the lit heap's drawn edges give the probability (the pill and the cause
   line must say it), each post's drawn position gives its sign and the cause line's value and z; Binomial: each
   stack's lit width gives the total, and a post's sign names the counts it stands beside.
   Usage: node scripts/tools-v2/stat-distribution-areas-sweep.mjs [--width <px>] [--frames] [--shots <dir>] */
import { fileURLToPath } from 'node:url';
import { run } from './stat-lean-sweep-lib.mjs';

const H = 'ApStatDistributionAreas';
const AGREE = () => {
  const X = window.ApStatDistributionAreas, G = X.G(), P = X.P(), S = X.S, out = [], D = window.ApStatDist, fx = window.ApStatMath.fixed;
  if (!G || !P) return ['no picture'];
  const sc = document.querySelector('.da2-scene'); if (!sc.getBoundingClientRect().width) return [];
  const P4 = (p) => p < 0.00005 ? '< 0.0001' : p > 0.99995 ? '> 0.9999' : fx(p, 4);
  const tol = (text, f, v, e) => [v - (e || 3e-6), v, v + (e || 3e-6)].some(x => text === f(x));
  const pill = P.pillT.textContent, cz = document.querySelector('.da2 .tk2-cause'), take = cz.classList.contains('is-take');
  const pills = [...cz.querySelectorAll('.tk2-cz')].map(e => e.textContent);
  const first = (d) => { const m = /^M([-\d.]+) ([-\d.]+)/.exec(d || ''); return m ? +m[1] : null; };
  const lastX = (d) => { const a = [...String(d || '').matchAll(/L([-\d.]+) ([-\d.]+)/g)]; return a.length ? +a[a.length - 2 < 0 ? 0 : a.length - 1][1] : null; };
  let p = 0;
  if (G.tab === 'n') {
    const d = P.lit.getAttribute('d') || '';
    if (d && d !== 'M0 0') {
      let a = G.Uof(first(d)), b = G.Uof(lastX(d));
      if (first(d) <= G.l + 0.01) a = -Infinity; if (lastX(d) >= G.r - 0.01) b = Infinity;
      p = (isFinite(b) ? D.normCdf(b) : 1) - (isFinite(a) ? D.normCdf(a) : 0);
    }
    // the lit edges are written to 0.0001 px; read back they carry about 1e-5 of area
    if (!tol(pill, q => 'P = ' + P4(q), p, 2e-5)) out.push(`pill "${pill}" vs the lit share ${P4(p)}`);
    // each post: its drawn x is its value
    const pl = S.ns.places || 0, mn = s => s.replace(/^-/, '−');
    [0, 1].forEach(i => { const po = P.posts[i]; if (po.g.style.display === 'none' || po.t.style.opacity === '0') return;
      const v = S.mu + G.Uof(+po.pole.getAttribute('x1')) * S.sd, t = po.t.textContent.split(' ')[0];
      if (!tol(t, q => mn(fx(q, pl)), v, 2e-4 * S.sd)) out.push(`sign "${t}" vs the post at ${v}`); });
    if (!take && pills.length) {
      const last = pills[pills.length - 1];
      const m = /([<>=]) ?([\d.]+)$/.exec(last), shown = m ? (m[1] === '=' ? m[2] : m[1] + ' ' + m[2]) : last;
      if (!tol(shown, q => P4(q), p, 2e-5)) out.push(`cause "${last}" vs ${P4(p)}`);
    }
  } else {
    for (let k = 0; k <= G.km; k++) { const w = +P.lits[k].getAttribute('width'), full = G.bw * 0.8; if (w > 0) p += (w / full) * D.binomPmf(k, S.n, S.p); }
    if (P.tail && P.tail.getAttribute('class').includes('is-lit')) p += 1 - D.binomCdf(G.km, S.n, S.p);
    if (!tol(pill, q => 'P = ' + P4(q), p, 3e-4)) out.push(`pill "${pill}" vs the lit stacks ${P4(p)}`);
    // a shown sign names the counts beside its post
    [0, 1].forEach(i => { const po = P.posts[i]; if (po.g.style.display === 'none' || po.t.style.opacity === '0') return;
      const e = G.Kof(+po.pole.getAttribute('x1')), t = po.t.textContent, k = +t.replace(/[^\d]/g, '');
      if (!(t.startsWith('≤') ? Math.abs(e - (k + 0.5)) < 0.02 : Math.abs(e - (k - 0.5)) < 0.02)) out.push(`sign "${t}" at ${e.toFixed(2)}`); });
    if (!take && pills.length) { const last = pills[pills.length - 1]; if (!tol(last, q => 'P ' + (P4(q).match(/^[<>]/) ? P4(q) : '= ' + P4(q)), p, 3e-4)) out.push(`cause "${last}" vs ${P4(p)}`); }
  }
  return out;
};
const ex = (code) => new Function(`const X = window.${H}; ${code}`);
const states = [
  { name: 'first visit', first: true },
  { name: 'post far right', run: ex(`X.a(X.xRange()[1]);`) },
  { name: 'post far left', run: ex(`X.a(X.xRange()[0]);`) },
  { name: 'less', run: ex(`X.setMode('less'); X.a(X.S.mu + X.S.sd * 0.5);`) },
  { name: 'between', run: ex(`X.setMode('between');`) },
  { name: 'between close', run: ex(`X.a(X.S.b - X.S.ns.grid);`) },
  { name: 'rule 1', run: ex(`X.emp();`), take: true },
  { name: 'rule 2', run: ex(`X.emp();`), take: true },
  { name: 'rule 3', run: ex(`X.emp();`), take: true },
  { name: 'battery', run: ex(`X.setNs('battery');`) },
  { name: 'scores between', run: ex(`X.setNs('score');`) },
  { name: 'scores far right', run: ex(`X.b(X.xRange()[1]);`) },
  { name: 'start over', run: ex(`X.reset();`) },
  { name: 'binomial', run: ex(`X.setTab('b');`) },
  { name: 'at most', run: ex(`X.setRel('atMost');`), take: true },
  { name: 'exactly', run: ex(`X.setRel('exactly');`) },
  { name: 'at least', run: ex(`X.setRel('atLeast');`) },
  { name: 'more than', run: ex(`X.setRel('more');`) },
  { name: 'k high', run: ex(`X.k(X.kLim()[1]);`) },
  { name: 'k low', run: ex(`X.k(X.kLim()[0]);`) },
  { name: 'quiz guessing', run: ex(`X.setBs('guess');`) },
  { name: 'chargers', run: ex(`X.setBs('defect');`) },
  { name: 'chargers at least', run: ex(`X.setRel('atLeast'); X.k(1);`) },
  { name: 'chargers k end', run: ex(`X.k(X.kLim()[1]);`) },
  { name: 'back to normal', run: ex(`X.setTab('n');`) }
];
const drag = async (page, sel, dx, steps = 12) => {
  const b = await page.locator(sel).first().boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= steps; i++) { await page.mouse.move(x + dx * i / steps, y); await page.waitForTimeout(16); }
  await page.mouse.up();
};
const frames = [
  { name: 'drag the post out and back', minFrames: 4, run: async (page) => { await drag(page, '.da2 .da2-knob:not([hidden]) .tk2-knob', 160); await drag(page, '.da2 .da2-knob:not([hidden]) .tk2-knob', -240); } },
  { name: 'keys', run: async (page) => { await page.focus('.da2 .da2-knob .tk2-knob'); for (const k of ['ArrowRight', 'ArrowRight', 'PageUp', 'Home', 'End', 'ArrowLeft']) { await page.keyboard.press(k); await page.waitForTimeout(90); } } },
  { name: 'region switches', minFrames: 6, run: async (page) => { for (const m of ['less', 'between', 'greater', 'between']) { await page.click(`.da2-mode [data-m="${m}"]`); await page.waitForTimeout(m === 'between' ? 200 : 600); } } },
  { name: 'the rule three times', minFrames: 6, run: async (page) => { for (let i = 0; i < 3; i++) { await page.click('.da2-emp'); await page.waitForTimeout(300); } } },
  { name: 'start over', run: async (page) => { await page.click('.da2-mode [data-m="less"]'); await page.waitForTimeout(700); await page.click('.da2-reset'); } },
  { name: 'binomial words and drag', minFrames: 6, run: async (page) => { await page.evaluate(() => window.ApStatDistributionAreas.setTab('b')); await page.waitForTimeout(400);
    for (const r of ['fewer', 'exactly', 'more', 'atLeast', 'atMost']) { await page.click(`.da2-rel [data-r="${r}"]`); await page.waitForTimeout(250); }
    await drag(page, '.da2 .da2-knob:not([hidden]) .tk2-knob', -120); } },
  { name: 'leave mid change and back', run: async (page) => { await page.click('.da2-mode [data-m="between"]'); await page.waitForTimeout(120);
    await page.click('.bt-mode[data-m="quiz"]'); await page.waitForTimeout(400); await page.click('.bt-mode[data-m="explore"]'); await page.waitForTimeout(500); },
    check: () => window.ApStatDistributionAreas.busy() ? 'still animating after coming back' : '' },
  { name: 'touch drag', only: (w) => w < 600, run: async (page) => {
    const b = await page.locator('.da2 .da2-knob .tk2-knob').first().boundingBox(), y0 = await page.evaluate(() => window.scrollY);
    const cdp = await page.context().newCDPSession(page), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 8 * i, y: y - 2 * i }] }); await page.waitForTimeout(20); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(300);
    const moved = await page.evaluate(() => window.ApStatDistributionAreas.S.a), sy = await page.evaluate(() => window.scrollY);
    if (Math.abs(sy - y0) > 2) throw new Error('the page scrolled'); void moved; } },
  { name: 'reduced motion', reduced: true, run: async (page) => { await page.click('.da2-mode [data-m="between"]'); await page.waitForTimeout(80); await page.click('.da2-emp'); await page.waitForTimeout(80); },
    check: () => window.ApStatDistributionAreas.busy() ? 'animating with reduced motion' : '' }
];

await run({
  name: 'stat-distribution-areas', script: fileURLToPath(import.meta.url), page: 'distribution-areas', hook: H,
  ready: '.da2-scene .da2-heap', cueKeys: ['tk2c:apstat-distribution-areas'],
  sel: { scene: '.da2-scene', cause: '.da2 .tk2-cause', labels: '.da2-lab, .da2-pill, .da2-post rect.da2-sign', ruler: '.da2-tl, .da2-zl, .da2-an', lines: '.da2-pole', own: '.da2-sign', big: '.da2-heap, .da2-heaps' },
  agree: AGREE, states, frames,
  fitStates: [{ name: 'normal', run: ex(`X.setTab('n');`) }, { name: 'binomial', run: ex(`X.setTab('b');`) }],
  // "?" must name the probability the picture shows (review round 1: Less than read the hidden second post)
  refCheck: () => { const X = window.ApStatDistributionAreas, r = document.querySelector('.da2-ref'); if (!r || r.textContent.length < 400) return 'empty'; if (X.busy()) return ''; const v = X.P().pillT.textContent.replace('P = ', ''); return r.textContent.indexOf(v) < 0 ? '"?" does not name ' + v : ''; }
});
