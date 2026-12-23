/* Tools v2 sweep for AP® Microeconomics Elasticity lab (docs/tools-v2-apmicro-elasticity-lab-brief.md), on the lean
   runner (micro-lean-sweep-lib.mjs).
     node scripts/tools-v2/micro-elasticity-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state, all read from what is drawn: the queue is one person for every 5 tickets at B; the
   midpoint card's numbers are the midpoint method for A and B and the class it names; the cause line's prices,
   quantities and revenue; the drawn revenue rectangles are P x Q at A and B in px; on Why, the good's card and the
   10% drop; on Income, the goods drawn and the sign of the elasticity; on Tax, the buyers' and sellers' shares add to
   the $2 tax and follow the slopes. After the states: a real drag of B down the curve, frames during the glide. */
import { run } from './micro-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__elx, s = X.S(), M = X.model, out = [];
  const cz = document.querySelector('.elx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const T = [...document.querySelectorAll('.elx-svg text')].map(t => t.textContent);
  const busy = X.busy();
  if (busy) return { out, n: 1 };
  if (s.tab === 'price') {
    const R = M.midpoint(s.pa, s.pb);
    const ppl = document.querySelectorAll('.elx-person').length; if (ppl !== Math.round(M.qOf(s.pb) / 5)) out.push(ppl + ' people for ' + M.qOf(s.pb) + ' tickets');
    if (!T.includes('Tickets $' + s.pb)) out.push('no price board $' + s.pb);
    if (s.pa !== s.pb) {
      const e = R.e.toFixed(2);
      if (!T.some(t => t.includes('= ' + e + ': ' + M.cls3(R.e)))) out.push('card has no |Ed| ' + e);
      if (!cz.includes('$' + s.pa + ' → $' + s.pb)) out.push('cause line prices: ' + cz);
      if (!cz.includes(R.qa + ' → ' + R.qb)) out.push('cause line quantities: ' + cz);
      if (!cz.includes(e)) out.push('cause line |Ed|: ' + cz);
      const d = Math.abs(R.trb - R.tra); if (d > 0.01 && !cz.includes('$' + Math.round(d).toLocaleString('en-US'))) out.push('cause line revenue change: ' + cz);
      const pct = (R.pq).toFixed(1) + '%'; if (!T.some(t => t.includes(pct))) out.push('card has no %ΔQ ' + pct);
    }
    // the revenue rectangles drawn: kept + lost (or gained) is TR at A in px
    const g = X.G(), sx = g.plot.w / 100, sy = g.plot.h / 20, area = c => [...document.querySelectorAll('.elx-svg ' + c)].reduce((a, r) => a + r.width.baseVal.value * r.height.baseVal.value, 0);
    const keep = area('.elx-tr-keep'), lost = area('.elx-tr-lost'), gain = area('.elx-tr-gain');
    const trA = (keep + (s.pb < s.pa ? lost : 0) + (s.pb > s.pa ? lost : 0)) / (sx * sy);
    if (Math.abs(trA - R.tra) > R.tra * 0.03 + 3) out.push('drawn TR at A ' + trA.toFixed(0) + ' for ' + R.tra);
    const trB = (keep + gain) / (sx * sy); if (Math.abs(trB - R.trb) > R.trb * 0.03 + 3) out.push('drawn TR at B ' + trB.toFixed(0) + ' for ' + R.trb);
  } else if (s.tab === 'why') {
    const g0 = M.GOODS.find(x => x.id === s.good);
    if (!T.some(t => t.startsWith(g0.name + ': |Ed| about ' + g0.e))) out.push('card for ' + g0.name);
    const drop = Math.round(10 * g0.e * 10) / 10; if (!cz.includes('quantity −' + drop + '%')) out.push('cause line drop ' + drop + ': ' + cz);
    const gone = document.querySelectorAll('.elx-unitg.is-gone').length, all = document.querySelectorAll('.elx-unitg').length;
    if (all && gone !== 10 - Math.round((50 - 5 * g0.e) / 5)) out.push(gone + ' faded units for ' + g0.name);
  } else if (s.tab === 'shift') {
    const list = s.sm === 'income' ? M.INCOME : M.CROSS, pk = list.find(x => x.id === (s.sm === 'income' ? s.inc : s.rel)), q2 = 50 + 50 * pk.e * s.dv / 100;
    const n = document.querySelectorAll('.elx-svg .elx-ic').length - 0; const want = Math.round(q2 / 5);
    const drawn = [...document.querySelectorAll('.elx-bg > .elx-ic, .elx-bg .elx-ic')].length;
    if (drawn !== want) out.push(drawn + ' goods drawn for ' + q2.toFixed(1));
    if (Math.abs(s.dv) > 0.05) { const sg = pk.e > 0 ? 'positive' : pk.e < 0 ? 'negative' : 'zero'; if (!cz.includes('elasticity ' + sg)) out.push('cause line sign: ' + cz); }
  } else {
    const t = M.taxOf(s.kd, s.ks), b = Math.round(t.buy * 100) / 100, sl = Math.round((2 - b) * 100) / 100;
    if (!T.some(x => x.startsWith('Buyers $' + b.toFixed(2)))) out.push('buyers share ' + b.toFixed(2));
    if (!T.some(x => x.startsWith('Sellers $' + sl.toFixed(2)))) out.push('sellers share ' + sl.toFixed(2));
    if (Math.abs(b + sl - 2) > 1e-9) out.push('shares do not add to $2');
    if (!T.includes('$' + t.pb.toFixed(2))) out.push('no buyers price mark ' + t.pb.toFixed(2));
  }
  return { out, n: 8 };
};`;
const S = (o, label) => ({ label, go: `window.__elx.set(${JSON.stringify(o)});` });
const states = [
  S({ tab: 'price', pa: 14, pb: 12 }, 'p-start'), S({ pa: 14, pb: 16 }, 'p-raise'), S({ pa: 6, pb: 4 }, 'p-inelastic-cut'), S({ pa: 11, pb: 9 }, 'p-across-unit'), S({ pa: 19, pb: 1 }, 'p-extreme'), S({ pa: 8, pb: 8 }, 'p-same'),
  S({ tab: 'why', good: 'insulin' }, 'w-insulin'), S({ good: 'gas-years' }, 'w-gas-years'), S({ good: 'cereal' }, 'w-cereal'), S({ good: 'restaurant' }, 'w-restaurant'),
  S({ tab: 'shift', sm: 'income', inc: 'cruise', dv: 20 }, 's-luxury'), S({ inc: 'noodles', dv: 15 }, 's-inferior'), S({ inc: 'bread', dv: -20 }, 's-necessity-down'),
  S({ sm: 'cross', rel: 'tea', dv: 20 }, 's-substitute'), S({ rel: 'cream', dv: -20 }, 's-complement'), S({ rel: 'socks', dv: 10 }, 's-unrelated'),
  S({ tab: 'tax', kd: 3, ks: 1 }, 't-start'), S({ kd: 5, ks: 1 }, 't-steep-d'), S({ kd: 1, ks: 5 }, 't-steep-s'), S({ kd: 3, ks: 3 }, 't-equal'), S({ kd: 1, ks: 1 }, 't-flat'),
  S({ tab: 'price', pa: 14, pb: 12 }, 'back-price')
];
const fitNeed = `const s = window.__elx.S(); const knob = document.querySelector('.elx .tk2-handle:not([hidden]) .tk2-knob, .elx .tk2-drag:not([hidden]) .tk2-knob'); const o = { 'graph': document.querySelector('.elx-svg .dw-axis') }; if (s.tab !== 'why') o['knob'] = knob; else o['goods'] = document.querySelector('.elx-shelf'); return o;`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__elx.set({ tab: 'price', pa: 14, pb: 12 })); await page.waitForTimeout(250);
  const k = await page.locator('.elx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  const step = await page.evaluate(() => { const g = window.__elx.G(); return g.plot.h / 20; });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(k.x + k.width / 2 + step * 0.25 * i, k.y + k.height / 2 + step * 0.4 * i); await page.waitForTimeout(25); }
  await page.mouse.up();
  for (let f = 0; f < 5; f++) { const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('glide frame ' + f + ': ' + m)); await page.waitForTimeout(40); n++; }
  await o.settle(page);
  const s = await page.evaluate(() => window.__elx.S()); if (!(s.pb < 12)) out.push('a drag down the curve left B at $' + s.pb); n++;
  const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drag: ' + m));
  return { out, n };
}
await run({ name: 'Elasticity lab', page: '/microeconomics/tools/elasticity-lab.html', api: '__elx', premium: false, sceneSel: '.elx-scene', rootSel: '.elx', agreeSrc, states, fitNeed, after,
  cueKeys: ['apmicro-elx', 'apmicro-elx-why', 'apmicro-elx-shift', 'apmicro-elx-tax', 'apmicro-elx-a', 'apmicro-elx-b', 'apmicro-elx-inc', 'apmicro-elx-d', 'apmicro-elx-s'],
  perf: async page => { const k = await page.locator('.elx .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox(); await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); for (let i = 0; i < 60; i++) { await page.mouse.move(k.x + k.width / 2 + 60 * Math.sin(i / 8), k.y + k.height / 2 + 60 * Math.sin(i / 8)); await page.waitForTimeout(16); } await page.mouse.up(); await page.waitForTimeout(600); } });
