/* Tools v2 sweep for AP® Psychology Conditioning lab (docs/tools-v2-appsych-conditioning-lab-brief.md), on the lean
   runner (appsych-lean-sweep-lib.mjs).
     node scripts/tools-v2/appsych-conditioning-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Classical: one record point per trial (rests excluded), the last point's height is the
   model's drops for that trial, the tube's pill gives the same number, the tone's role is CS once learned (V >= 0.25)
   and the cause line's number is the record's; Schedules: the bold record is the dial's schedule, its pill gives the
   presses the drawn line reaches, one thin line per other schedule tried, and the cause line names the schedule;
   Consequences: the meter's drawn height is the model's level, the moved thing's pill names its cell and the cause line
   says which way homework went. After the states: real taps on the dish, the speaker and the window, a real tap on a
   dial stop, and a real tap on a thing in the tray. */
import { run } from './appsych-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__cl2, s = X.S(), out = [];
  const cz = document.querySelector('.cl2 .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const take = document.querySelector('.cl2 .tk2-cause').classList.contains('is-take');
  if (s.tab === 'cc') {
    const real = s.trials.filter(t => t !== 'rest'), pts = [...document.querySelectorAll('.cl2-recp')];
    if (pts.length !== real.length) out.push(pts.length + ' points for ' + real.length + ' trials');
    const cr = X.crs(s.trials), last = s.trials.length ? Math.round(cr[cr.length - 1]) : 0, lastKind = s.trials[s.trials.length - 1];
    if (real.length && lastKind !== 'rest') {
      const G = X.G(), R = G.rec, y = +pts[pts.length - 1].getAttribute('cy'), want = R.y1 - (R.y1 - R.y0) * last / 12;
      if (Math.abs(y - want) > 0.6) out.push('last point at ' + y + ' for ' + last + ' drops');
      const tube = [...document.querySelectorAll('.cl2-pill text')].map(t => t.textContent).filter(t => /drops?$/.test(t))[0];
      if (!s.trials.includes('pair') && /Extinction/.test(cz)) out.push('a never-paired tone called extinction');
      const legend = [...document.querySelectorAll('.cl2 text')].some(t => t.textContent === 'Squares: food given');
      if (legend !== s.trials.includes('pair')) out.push('food legend ' + (legend ? 'shown with no food given' : 'missing'));
      if (tube !== (last ? 'CR: ' : '') + (last === 1 ? '1 drop' : last + ' drops')) out.push('tube pill ' + tube + ' for ' + last);
      if (!take && !/rest/i.test(cz) && !cz.includes(last === 1 ? '1 drop' : last + ' drops') && !(last === 0 && /no drops yet/.test(cz))) out.push('cause line ' + cz);
    }
    const P = X.CL.classical(s.trials).pre, v = Math.max(0, ...P), role = [...document.querySelectorAll('.cl2-pill text')].map(t => t.textContent).filter(t => /^Tone:/.test(t))[0];
    if (role !== (v >= 0.25 ? 'Tone: CS' : 'Tone: neutral')) out.push('tone role ' + role + ' at peak V ' + v.toFixed(2)); // CS once ever learned: extinction suppresses, it does not erase
  } else if (s.tab === 'op') {
    const bold = document.querySelector('.cl2-rec:not(.is-old)'); if (!bold || !bold.classList.contains('is-' + s.k)) out.push('bold record is not ' + s.k);
    const n = X.presAt(s.k, s.t), pill = [...document.querySelectorAll('.cl2-pill.is-now text')].map(t => t.textContent)[0];
    if (pill !== X.SCH[s.k].name + ': ' + n + ' presses') out.push('pill ' + pill + ' for ' + n);
    const old = [...document.querySelectorAll('.cl2-rec.is-old')].length; if (old !== s.tried.filter(k => k !== s.k).length) out.push(old + ' thin lines for ' + s.tried.join());
    if (!take && !cz.includes(X.SCH[s.k].name)) out.push('cause line ' + cz);
  } else {
    const G = X.G(), m = G.meter, f = document.querySelector('.cl2-mfill'), h = +f.getAttribute('height') + 4;
    if (Math.abs(h - Math.max(4, m[3] * s.meter)) > 1) out.push('meter drawn ' + h + ' for ' + (m[3] * s.meter).toFixed(1));
    if (s.moved && Math.abs(s.meter - (X.THINGS.find(t => t.k === s.moved).cell.includes('reinforcement') ? 0.84 : 0.18)) < 0.005) {
      const th = X.THINGS.find(t => t.k === s.moved), pills = [...document.querySelectorAll('.cl2-pill text')].map(t => t.textContent);
      if (!pills.includes(th.cell)) out.push('no ' + th.cell + ' pill');
      if (!take && !cz.includes('homework ' + (th.cell.includes('reinforcement') ? 'goes up' : 'goes down'))) out.push('cause line ' + cz);
    }
  }
  return { out, n: 5 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__cl2.set(${JSON.stringify(o)});` }, extra || {});
const P = n => Array(n).fill('pair'), A = n => Array(n).fill('tone');
const states = [
  T({ tab: 'cc', trials: [] }, 'c-empty'), T({ trials: ['tone'] }, 'c-tone-first'), T({ trials: P(1) }, 'c-1'), T({ trials: P(3) }, 'c-3'), T({ trials: P(8) }, 'c-8'),
  T({ trials: P(8).concat(A(4)) }, 'c-ext4'), T({ trials: P(8).concat(A(8)) }, 'c-ext8'), T({ trials: P(8).concat(A(8), ['rest']) }, 'c-rest'),
  T({ trials: P(8).concat(A(8), ['rest'], A(3)) }, 'c-recov'), T({ trials: P(20).concat(A(20)) }, 'c-full'),
  T({ trials: P(6).concat(['rest', 'rest'], A(2)) }, 'c-rest-twice'),
  T({ tab: 'op', k: 'vr', tried: ['vr'], t: 5 }, 'o-vr', { wait: 800 }), T({ k: 'fr' }, 'o-fr', { wait: 800 }), T({ k: 'fi' }, 'o-fi', { wait: 800 }), T({ k: 'vi' }, 'o-vi', { wait: 800 }),
  T({ t: 2.2 }, 'o-vi-mid'), T({ k: 'vr', tried: ['vr', 'fr', 'fi', 'vi'], t: 5 }, 'o-all', { wait: 800 }),
  T({ tab: 'cq', moved: null }, 'q-none', { wait: 1600 }), T({ moved: 'sticker' }, 'q-sticker', { wait: 1800 }), T({ moved: 'chores' }, 'q-chores', { wait: 1800 }),
  T({ moved: 'phone' }, 'q-phone', { wait: 1800 }), T({ moved: 'nag' }, 'q-nag', { wait: 1800 }), T({ moved: null }, 'q-back', { wait: 1800 }),
  T({ tab: 'cc', trials: [] }, 'back-cc')
];
const fitNeed = `const s = window.__cl2.S(); return s.tab === 'cc' ? { 'dish': document.querySelector('.cl-dish'), 'speaker': document.querySelector('.cl-spk'), 'record': document.querySelector('.cl2-paper') } : s.tab === 'op' ? { 'dial': document.querySelector('.cl2-knobc'), 'record': document.querySelector('.cl2-rec:not(.is-old)') } : { 'tray': document.querySelector('.cl2-tray'), 'meter': document.querySelector('.cl2-mbg') };`;
async function after(page, o) {
  const out = []; let n = 0;
  const tapAt = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  await page.evaluate(() => window.__cl2.set({ tab: 'cc', trials: [] })); await page.waitForTimeout(300);
  const taps = page.locator('.cl2 .tk2-tap:not([hidden])');
  // the dish tap (tone + food), the speaker (tone alone), the window (rest)
  const box = async i => taps.nth(i).boundingBox();
  const labels = await taps.evaluateAll(els => els.map(e => e.getAttribute('aria-label')));
  const iFood = labels.findIndex(l => /^Tone \+ food/.test(l)), iTone = labels.findIndex(l => /^Tone alone/.test(l)), iRest = labels.findIndex(l => /^Rest/.test(l));
  for (const [i, want] of [[iFood, 'pair'], [iTone, 'tone'], [iRest, 'rest']]) { const b = await box(i); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await o.settle(page); n++; const s = await page.evaluate(() => window.__cl2.S()); if (s.trials[s.trials.length - 1] !== want) out.push('the ' + want + ' tap gave ' + s.trials.join()); }
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the taps: ' + m));
  await page.evaluate(() => window.__cl2.set({ tab: 'op', k: 'vr', tried: ['vr'] })); await o.settle(page);
  const stops = await page.locator('.cl2-stop:not([hidden])').all(); const sb = await stops[2].boundingBox(); await page.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__cl2.S()); if (s.k !== 'fi') out.push('a tap on FI gave ' + s.k);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the dial tap: ' + m));
  await page.evaluate(() => window.__cl2.set({ tab: 'cq', moved: null })); await o.settle(page);
  await tapAt('.cl2-thing:not([hidden])'); await o.settle(page); n++;
  s = await page.evaluate(() => window.__cl2.S()); if (s.moved !== 'sticker') out.push('a tap on the sticker moved ' + s.moved);
  return { out, n };
}
await run({ name: 'Conditioning lab', page: '/psychology/tools/conditioning-lab.html', api: '__cl2', premium: true, cueKeys: ['appsych-cond-cc', 'appsych-cond-op', 'appsych-cond-cq', 'appsych-cond-food', 'appsych-cond-dial'], sceneSel: '.cl2-scene', rootSel: '.cl2', agreeSrc, states, fitNeed, after,
  perf: async page => { await page.evaluate(() => window.__cl2.set({ tab: 'cc', trials: [] })); for (let i = 0; i < 6; i++){ await page.evaluate(() => window.__cl2.set({ trial: 'pair' })); await page.waitForTimeout(400); } await page.evaluate(() => window.__cl2.set({ tab: 'op' })); for (const k of ['fr', 'fi', 'vi', 'vr']) { await page.evaluate(k => window.__cl2.set({ k }), k); await page.waitForTimeout(500); } } });
