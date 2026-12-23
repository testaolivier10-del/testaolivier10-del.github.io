/* Tools v2 sweep for AP® Microeconomics Factor lab (docs/tools-v2-apmicro-factor-lab-brief.md), on the lean runner
   (micro-lean-sweep-lib.mjs).
     node scripts/tools-v2/micro-factor-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state, read from what is drawn: the market wage is where the drawn labor supply meets demand
   and it is the wage on the bakery's axis; the bakers at stations are the last baker whose MRP (MP × P) is at least
   the wage, the lit table columns the same, those at the door the rest, and the cause line says so; at the mill the
   figures inside are the workers hired in twos, those outside the job seekers, the wage mark and the wage bill
   (W × L) match; at the car wash the workers, the machines and the cars (one for every 20) match the mix, and the
   balance tips toward the input with more output per dollar. After the states: a real drag and each tab's cue. */
import { run } from './micro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__flx, s = X.S(), M = X.model, out = [];
  if (X.busy()) return { out, n: 1 };
  const T = [...document.querySelectorAll('.flx-svg text')].map(t => t.textContent);
  const cz = document.querySelector('.flx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const d0 = v => '$' + Math.abs(Math.round(v)).toLocaleString('en-US'), c2 = v => '$' + v.toFixed(2), n1 = v => { const r = Math.round(v * 10) / 10; return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(1); };
  if (s.tab === 'hire') {
    const mk = M.market(s.hire.ss), h = M.hire(s.hire.sp, mk.W);
    let n = 0; M.MP.forEach((mp, i) => { if (mp * s.hire.sp >= mk.W - 1e-9) n = i + 1; });
    if (h.n !== n) out.push('model hires ' + h.n + ', own ' + n);
    const on = document.querySelectorAll('.flx-p.is-on').length, wait = document.querySelectorAll('.flx-p.is-wait').length, cols = document.querySelectorAll('.flx-col').length;
    if (on !== n) out.push(on + ' bakers at stations for ' + n); if (wait !== 8 - n) out.push(wait + ' at the door for ' + (8 - n)); if (cols !== n) out.push(cols + ' lit columns for ' + n);
    if (T.filter(t => t === d0(mk.W)).length < 2) out.push('the wage ' + d0(mk.W) + ' is not on both axes');
    if (!cz.includes('hire ' + n)) out.push('cause line: ' + cz);
    if (Math.abs(mk.W - (mk.s + mk.N)) > 1e-9 || Math.abs(mk.W - (150 - mk.N)) > 1e-9) out.push('market wage is not where S meets D');
  } else if (s.tab === 'mono') {
    const r = M.mono(s.mono.sw), hired = document.querySelectorAll('.flx-p.is-on').length, seek = document.querySelectorAll('.flx-p.is-wait').length;
    if (hired !== Math.round(r.L / 2)) out.push(hired + ' figures hired for ' + r.L); if (seek !== Math.round(r.seek / 2) - Math.round(r.L / 2)) out.push(seek + ' job seekers for ' + (r.seek - r.L));
    if (!T.includes(c2(r.W))) out.push('no wage mark ' + c2(r.W)); if (r.L > 0.5 && !T.some(t => /Wage bill|Bill/.test(t) && t.endsWith(d0(r.W * r.L)))) out.push('wage bill label ' + d0(r.W * r.L));
    if (!cz.includes(n1(r.L))) out.push('cause line: ' + cz);
    if (!r.bind && (Math.abs(r.L - 16) > 1e-9 || Math.abs(r.W - 14) > 1e-9)) out.push('the monopsony is not 16 at $14');
    if (r.bind && r.W < r.Wm) out.push('a binding minimum below the monopsony wage');
  } else {
    const L = Math.round(s.least.sl / 2) * 2, x = M.mix(L), w = document.querySelectorAll('.flx-p.is-l').length, k = document.querySelectorAll('.flx-mach').length, cars = document.querySelectorAll('.flx-car').length;
    if (w !== x.L) out.push(w + ' workers for ' + x.L); if (k !== x.K) out.push(k + ' machines for ' + x.K); if (cars !== Math.round(x.q / 20)) out.push(cars + ' cars for ' + x.q);
    if (x.L * 20 + x.K * 40 !== 200) out.push('the mix is off the budget');
    if (!cz.includes(String(x.q)) && !(window.__flx.G().phone && cz.includes(x.L + ' workers'))) out.push('cause line: ' + cz);
    const beam = document.querySelector('.flx-beam'), d = beam.getAttribute('d').replace('M', '').split('L').map(p => p.trim().split(' ').map(Number)), leftLow = d[0][1] > d[1][1] + 0.5, rightLow = d[1][1] > d[0][1] + 0.5;
    const lw = x.lw || 0, kr = x.kr || 0; if ((lw > kr + 1e-9) !== leftLow || (kr > lw + 1e-9) !== rightLow) out.push('the balance tips the wrong way');
    const best = M.MIXES.reduce((a, b) => b.q > a.q ? b : a); if (best.L !== 4 || Math.abs(M.mix(4).lw - M.mix(4).kr) > 1e-9) out.push('the most output is not where MP/P is equal');
  }
  return { out, n: 7 };
};`;
const S = (o, label) => ({ label, go: `window.__flx.set(${JSON.stringify(o)});` });
const states = [
  S({ tab: 'hire', s: -10, p: 4 }, 'hire-start'), S({ s: 110 }, 'hire-few'), S({ s: -90 }, 'hire-many'), S({ s: 30, p: 6 }, 'hire-dear-bread'), S({ s: -50, p: 2 }, 'hire-cheap-bread'), S({ s: -10, p: 4 }, 'hire-back'),
  S({ tab: 'mono', w: 0 }, 'mono-none'), S({ w: 12 }, 'mono-low'), S({ w: 16 }, 'mono-16'), S({ w: 18 }, 'mono-comp'), S({ w: 22 }, 'mono-22'), S({ w: 26 }, 'mono-26'),
  S({ tab: 'least', l: 0 }, 'least-0'), S({ l: 2 }, 'least-2'), S({ l: 4 }, 'least-best'), S({ l: 6 }, 'least-6'), S({ l: 8 }, 'least-8'),
  S({ tab: 'hire', s: -10, p: 4 }, 'back-hire')
];
const fitNeed = `const s = window.__flx.S(); return s.tab === 'least' ? { 'mix knob': document.querySelector('.flx .tk2-drag:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.flx-svg .dw-axis') } : { 'main knob': document.querySelector('.flx .tk2-handle:not([hidden]) .tk2-knob'), 'graph': document.querySelector('.flx-svg .dw-axis') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__flx.set({ tab: 'hire', s: -10, p: 4 })); await page.waitForTimeout(250);
  const k = await page.locator('.flx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => window.__flx.G().MK.h / 160);
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - step * 60 * i / 10); await page.waitForTimeout(25); const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('drag frame ' + i + ': ' + m)); n++; }
  await page.mouse.up(); await o.settle(page);
  const s = await page.evaluate(() => window.__flx.S()); if (!(s.hire.s > 20)) out.push('a drag up left supply at ' + s.hire.s); n++;
  for (const [tab, key] of [['mono', 'apmicro-flx-mono'], ['least', 'apmicro-flx-least'], ['hire', 'apmicro-flx']]) {
    await page.evaluate(([t, k]) => { localStorage.removeItem('tk2c:' + k); window.__flx.set({ tab: t === 'hire' ? 'mono' : 'hire' }); window.__flx.set({ tab: t, s: -10, p: 4, w: 0, l: 2 }); }, [tab, key]); await page.waitForTimeout(800);
    const bad = await page.evaluate(() => { const R = e => e.getBoundingClientRect(), q = [...document.querySelectorAll('.flx .tk2-cue')].filter(e => e.getClientRects().length)[0]; if (!q) return ['no cue'];
      const r = R(q), S = R(document.querySelector('.flx-scene')), o2 = [];
      if (r.left < S.left - 0.5 || r.right > S.right + 0.5 || r.top < S.top - 0.5 || r.bottom > S.bottom + 0.5) o2.push('cue clipped');
      [...document.querySelectorAll('.flx-svg text')].filter(e => e.getClientRects().length && e.textContent.trim()).forEach(e => { const x = R(e); if (!(r.right <= x.left || x.right <= r.left || r.bottom <= x.top || x.bottom <= r.top)) o2.push('cue covers "' + e.textContent.trim().slice(0, 24) + '"'); });
      return o2; });
    bad.forEach(m => out.push(tab + ' first visit: ' + m)); n++;
    await page.evaluate(k => localStorage.setItem('tk2c:' + k, '1'), key);
  }
  return { out, n };
}
await run({ name: 'Factor lab', page: '/microeconomics/tools/factor-lab.html', api: '__flx', premium: true, sceneSel: '.flx-scene', rootSel: '.flx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmicro-flx', 'apmicro-flx-mono', 'apmicro-flx-least', 'apmicro-flx-s', 'apmicro-flx-p', 'apmicro-flx-m', 'apmicro-flx-l'],
  perf: async page => { const k = await page.locator('.flx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 - 60 + 60 * Math.cos(i / 8)); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
