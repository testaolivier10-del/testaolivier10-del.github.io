/* Tools v2 sweep for AP® Environmental Science Dose and response (docs/tools-v2-apenv-dose-response-brief.md), on the
   lean runner (apenv-lean-sweep-lib.mjs).
     node scripts/tools-v2/apenv-dose-response-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Dose: the mice lying still equal the curve's share at the dose (rounded), and the count
   pill and the cause line give that number; the LD50 mark shows exactly when the dose has reached the LD50; Food chain:
   the dots in each reached organism add up (place value) to the factor to the power of its step, and the cause line
   gives the drawn total; One fish: the dots times 0.02 ppm are the curve's level within one dot, and the pill and the
   cause line give the drawn level. After the states: a real tap on the Solvent Z bottle picks it. */
import { run } from './apenv-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__drv, s = X.S(), G = X.G(), out = [];
  const cz = document.querySelector('.drv .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const grp = n => String(Math.round(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');
  if (s.tab === 'dose') {
    const want = Math.round(X.curveAt(s.dose)), down = document.querySelectorAll('.drv-mo.is-down').length;
    if (down !== want) out.push(down + ' mice down for ' + want);
    const pill = document.querySelector('.drv-count text').textContent; if (pill !== down + ' of 100 died') out.push('pill ' + pill);
    if (!s.take && !cz.includes(down + ' of 100 died')) out.push('cause line ' + cz);
    const ld = !!document.querySelector('.drv-ld'); if (ld !== (s.dose >= X.LD[s.chem])) out.push('LD50 mark ' + ld + ' at ' + s.dose);
  } else if (s.tab === 'chain') {
    const F = [2, 3, 5, 10][s.fi], lv = X.shown(), u = G.dotUnits;
    for (let i = 0; i <= lv; i++) if (u[i] !== Math.round(Math.pow(F, i))) out.push('level ' + i + ' dots ' + u[i] + ' for ' + Math.pow(F, i));
    if (lv > 0 && !s.take && !cz.includes(grp(Math.pow(F, lv)) + ' times the water')) out.push('cause line ' + cz);
  } else {
    const c = window.ApEnvMath.doseResponse.accumulate(0.5, s.age), dots = document.querySelectorAll('.drv-dot.is-hg').length;
    if (Math.abs(dots * 0.02 - c) > 0.0101) out.push(dots + ' dots for ' + c.toFixed(3) + ' ppm');
    const pill = [...document.querySelectorAll('.drv-pill.drv-conc text')].map(t => t.textContent)[0];
    if (pill !== 'In the fish: ' + (dots * 0.02).toFixed(2) + ' ppm') out.push('pill ' + pill);
    if (s.age > 0 && !s.take && !cz.includes((dots * 0.02).toFixed(2) + ' ppm in the fish')) out.push('cause line ' + cz);
  }
  return { out, n: 4 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__drv.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'dose', chem: 'x', dose: 30 }, 'd-x30'), T({ dose: 0 }, 'd-x0'), T({ dose: 10 }, 'd-x10'), T({ dose: 40 }, 'd-x-ld50'), T({ dose: 110 }, 'd-x110'), T({ dose: 240, take: true }, 'd-x-take'),
  T({ chem: 'y', dose: 100 }, 'd-y-ld50'), T({ chem: 'z', dose: 150 }, 'd-z150'), T({ chem: 'z', dose: 240 }, 'd-z240'),
  T({ tab: 'chain', fi: 3, lv: 0 }, 'c-water'), T({ lv: 1 }, 'c-zoo'), T({ lv: 2 }, 'c-small'), T({ lv: 3 }, 'c-trout'), T({ lv: 4 }, 'c-osprey'), T({ fi: 2, lv: 4 }, 'c-x5'),
  T({ fi: 1, lv: 3 }, 'c-x3'), T({ fi: 0, lv: 4, take: true }, 'c-x2-take'),
  T({ tab: 'fish', age: 0 }, 'f-0'), T({ age: 1 }, 'f-1'), T({ age: 6 }, 'f-6'), T({ age: 12, take: true }, 'f-12-take'),
  T({ tab: 'dose' }, 'back-dose')
];
const fitNeed = `const s = window.__drv.S(); return s.tab === 'dose' ? { 'dose knob': document.querySelector('.drv .tk2-knob'), 'mice': document.querySelector('.drv-mo') } : s.tab === 'chain' ? { 'osprey': document.querySelector('.drv-org:last-child') } : { 'trout': document.querySelector('.drv-dots, .drv-pill') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__drv.set({ tab: 'dose', chem: 'x', dose: 100 })); await page.waitForTimeout(300);
  const b = await page.locator('.drv .tk2-tap:not([hidden])').nth(2).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(300); n++;
  const s = await page.evaluate(() => window.__drv.S()); if (s.chem !== 'z') out.push('a tap on Solvent Z picked ' + s.chem);
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the tap: ' + m));
  return { out, n };
}
await run({ name: 'Dose and response', page: '/environmental-science/tools/dose-response.html', api: '__drv', premium: true, cueKeys: ['apenv-dose-knob', 'apenv-dose-chain', 'apenv-dose-age'], sceneSel: '.drv-scene', rootSel: '.drv', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let d = 0; d <= 240; d += 5) { await page.evaluate(d => window.__drv.set({ dose: d }), d); await page.waitForTimeout(16); } } });
