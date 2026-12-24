/* Tools v2 sweep for the NREMT Reference cards (docs/tools-v2-nremt-reference-cards-brief.md), on the NREMT group 3
   runner (nremt-lean-sweep-lib.mjs). Landmark states of all eight tabs, light and dark. The agree probe recomputes what
   the picture and the cause line say from the state: the age's ranges from the table, the GCS and APGAR totals, the
   triangle's reading, the burned total from the drawn regions, the START tag in START's order, the stroke count and the
   oxygen device's range.
     node scripts/tools-v2/nremt-reference-cards-sweep.mjs [widths] [--shots dir] [--height H] [--perf] */
import { run } from './nremt-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__rc, s = X.S(), G = window.NremtRefGen, out = [], cz = document.querySelector('.rc2 .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const texts = [...document.querySelectorAll('.rc2-scene svg text')].map(t => t.textContent);
  const has = t => texts.some(x => x.includes(t));
  if (s.tab === 'vitals') { const a = X.AGES[s.age], r = G.VITALS[G.rowOf(a.m)];
    if (!has('Heart ' + r[2] + ' to ' + r[3])) out.push('heart pill for ' + a.t); if (!has('Breaths ' + r[4] + ' to ' + r[5])) out.push('breaths pill for ' + a.t);
    if (!has(a.t)) out.push('age pill'); if (!cz.includes('HR ' + r[2] + ' to ' + r[3])) out.push('cause ' + cz);
    if (a.m >= 12 && a.m <= 120 && !texts.some(x => x.endsWith('= ' + (70 + 2 * Math.floor(a.m / 12))))) out.push('formula ' + a.t); }
  if (s.tab === 'gcs') { const t = s.gcs.E + s.gcs.V + s.gcs.M; if (!has(String(t)) || !has('E' + s.gcs.E + ' V' + s.gcs.V + ' M' + s.gcs.M)) out.push('total ' + t); if (!cz.includes(G.gcsBand(t))) out.push('cause ' + cz); }
  if (s.tab === 'apgar') { const t = s.apgar.reduce((a, b) => a + b, 0); if (texts[texts.length - 3] !== String(t) && !has(String(t))) out.push('total ' + t); if (!cz.includes(t + ' of 10')) out.push('cause ' + cz); }
  if (s.tab === 'pat') { const k = (s.pat.A ? 'A' : '') + (s.pat.B ? 'B' : '') + (s.pat.C ? 'C' : ''); if (!has(G.PAT[k])) out.push('reading ' + G.PAT[k]); if (!cz.includes(G.PAT[k])) out.push('cause ' + cz); }
  if (s.tab === 'burns' && window.NremtBurns) { const R = window.NremtBurns.pure.REGIONS; let t = 0; R.forEach(r => { if (s.burns[r.id]) t += s.child ? r.child : r.adult; }); t = Math.round(t * 100) / 100;
    const drawn = document.querySelectorAll('.rc2-burn.is-on').length; if (drawn !== Object.keys(s.burns).length) out.push('drawn regions ' + drawn);
    if (!has(t + '%')) out.push('total ' + t); if (!cz.includes('Total ' + t + '%')) out.push('cause ' + cz); }
  if (s.tab === 'start') { const q = s.start, k = q.walk ? 'green' : q.breath === 2 ? 'black' : q.breath === 1 || q.rr || !q.pulse || !q.cmd ? 'red' : 'yellow';
    const word = { green: 'Green: minor', yellow: 'Yellow: delayed', red: 'Red: immediate', black: 'Black: expectant' }[k]; if (!has(word)) out.push('tag ' + word); if (!cz.includes(word)) out.push('cause ' + cz); }
  // every drawn hand sits at its forearm's end (recheck 2026-12-23), and no chip on the picture covers a hand
  [...document.querySelectorAll('.rc2-arms')].forEach(g => { const fs = [...g.querySelectorAll('.rc2-fore')], hs = [...g.querySelectorAll('.rc2-hand-g')];
    hs.forEach((hg, i) => { const f = fs[i]; if (!f) return out.push('a hand with no forearm'); const d = Math.hypot(+hg.dataset.x - +f.dataset.ex, +hg.dataset.y - +f.dataset.ey), px = d * (g.getScreenCTM() ? g.getScreenCTM().a : 1);
      if (px > 3) out.push('hand ' + i + ' is ' + px.toFixed(1) + ' px from its forearm end'); });
    hs.forEach(hg => { const hb = hg.getBoundingClientRect(); document.querySelectorAll('.rc2-tap').forEach(t => { const b = t.getBoundingClientRect(); const ix = Math.min(hb.right, b.right) - Math.max(hb.left, b.left), iy = Math.min(hb.bottom, b.bottom) - Math.max(hb.top, b.top); if (ix > 4 && iy > 4) out.push('chip "' + t.textContent.trim() + '" covers a hand'); }); }); });
  if (s.tab === 'stroke') { const n = s.stroke.face + s.stroke.arm + s.stroke.speech; if (!has(n + ' of 3')) out.push('count ' + n); }
  if (s.tab === 'o2') { const p = G.o2pct(s.o2.dev, s.o2.flow); if (s.o2.flow && !texts.some(x => x.toLowerCase().includes(p.toLowerCase()))) out.push('percent ' + p); if (!cz.includes(G.O2[s.o2.dev].name + ' ' + s.o2.flow + ' L/min')) out.push('cause ' + cz); }
  return { out, n: 4 };
};`;
const T = (o, label, wait) => ({ label, go: `window.__rc.set(${JSON.stringify(o)});`, wait: wait || 300 });
const states = [
  T({ tab: 'vitals', age: 0 }, 'v-newborn', 500), T({ age: 2 }, 'v-9mo', 500), T({ age: 4 }, 'v-2y', 500), T({ age: 7 }, 'v-5y', 500), T({ age: 12 }, 'v-10y', 500), T({ age: 18 }, 'v-16y', 500), T({ age: 20 }, 'v-adult', 500),
  T({ tab: 'gcs', gcs: { E: 4, V: 5, M: 6 } }, 'g-15'), T({ gcs: { E: 3, V: 4, M: 5 } }, 'g-12'), T({ gcs: { E: 2, V: 2, M: 4 } }, 'g-8'), T({ gcs: { E: 1, V: 1, M: 3 } }, 'g-5'), T({ gcs: { E: 1, V: 1, M: 2 } }, 'g-4'), T({ gcs: { E: 4, V: 5, M: 5 } }, 'g-m5'), T({ gcs: { E: 4, V: 5, M: 4 } }, 'g-m4'), T({ gcs: { E: 4, V: 5, M: 1 } }, 'g-m1'),
  T({ tab: 'apgar', apgar: [2, 2, 2, 2, 2] }, 'a-10'), T({ apgar: [1, 2, 2, 2, 2] }, 'a-9'), T({ apgar: [0, 1, 1, 1, 1] }, 'a-4'), T({ apgar: [0, 0, 0, 0, 0] }, 'a-0'),
  T({ tab: 'pat', pat: { A: 0, B: 0, C: 0 } }, 'p-0'), T({ pat: { A: 0, B: 1, C: 0 } }, 'p-B'), T({ pat: { A: 1, B: 0, C: 1 } }, 'p-AC'), T({ pat: { A: 1, B: 1, C: 1 } }, 'p-ABC'),
  T({ tab: 'burns', burns: {}, child: false }, 'b-0', 900), T({ burns: { chest: 1, 'rarm-f': 1, 'rarm-b': 1 }, last: 'chest' }, 'b-18'), T({ child: true, burns: { 'head-f': 1, 'head-b': 1, 'lleg-f': 1 }, last: 'lleg-f' }, 'b-child', 600),
  T({ tab: 'start', start: { walk: 1, breath: 0, rr: 0, pulse: 1, cmd: 1 } }, 's-green'), T({ start: { walk: 0, breath: 0, rr: 0, pulse: 1, cmd: 1 } }, 's-yellow'), T({ start: { walk: 0, breath: 0, rr: 1, pulse: 1, cmd: 1 } }, 's-red-rr'),
  T({ start: { walk: 0, breath: 2, rr: 0, pulse: 1, cmd: 1 } }, 's-black'),
  T({ tab: 'stroke', stroke: { face: 0, arm: 0, speech: 0 } }, 'k-0'), T({ stroke: { face: 1, arm: 1, speech: 1 } }, 'k-3'), T({ stroke: { face: 0, arm: 1, speech: 0 } }, 'k-arm'),
  T({ tab: 'o2', o2: { dev: 'nc', flow: 4 } }, 'o-nc4'), T({ o2: { dev: 'nc', flow: 10 } }, 'o-nc10'), T({ o2: { dev: 'nrb', flow: 6 } }, 'o-nrb6'), T({ o2: { dev: 'nrb', flow: 15 } }, 'o-nrb15'), T({ o2: { dev: 'bvm', flow: 15 } }, 'o-bvm')
];
const fitNeed = `return { 'tabs': document.querySelector('.rc2 .tk2-tabs'), 'picture': document.querySelector('.rc2-scene') };`;
async function quiz(page) {
  const out = []; let n = 0;
  await page.waitForSelector('.cr-c', { timeout: 15000 });
  await page.locator('.cr:not([hidden]) .cr-c').first().click(); n++;
  const fb = await page.evaluate(() => { const f = [...document.querySelectorAll('.cr-fb')].find(e => e.getClientRects().length); return f && f.textContent.trim(); });
  if (!fb) out.push('no visible feedback after an answer');
  // a Rule of nines case from Review (review 2026-12-23, must fix 1): burns.js is fetched later, the page must not crash
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(page.url().split('#')[0].split('?')[0] + '?rc=b42#test-burns'); n++;
  await page.waitForSelector('.cr:not([hidden]) .cr-c', { timeout: 15000 }).catch(() => out.push('?rc=b42 shows no question'));
  const q = await page.evaluate(() => { const e = [...document.querySelectorAll('.cr-q')].find(x => x.getClientRects().length); return e ? e.textContent : ''; });
  if (!/percent of the body/.test(q)) out.push('?rc=b42 opened ' + q);
  errs.forEach(e => out.push('?rc=b42 page error ' + e));
  return { out, n };
}
await run({ name: 'Reference cards', page: '/nremt/reference-cards.html', api: '__rc', cueKeys: ['nremt-rc-vitals', 'nremt-rc-gcs', 'nremt-rc-apgar', 'nremt-rc-pat', 'nremt-rc-burns', 'nremt-rc-start', 'nremt-rc-stroke', 'nremt-rc-o2', 'nremt-rc-age', 'nremt-rc-flow'],
  sceneSel: '.rc2-scene', rootSel: '.rc2', tapSel: '.rc2-tap', quizHash: '#test-gcs', quizSel: '.cr-c', quiz, agreeSrc, states, fitNeed,
  perf: async page => { for (let a = 0; a <= 20; a++) { await page.evaluate(a => window.__rc.set({ tab: 'vitals', age: a }), a); await page.waitForTimeout(30); } } });
