/* Tools v2 sweep for AP® Psychology Development (docs/tools-v2-appsych-development-brief.md), on the lean runner
   (appsych-lean-sweep-lib.mjs).
     node scripts/tools-v2/appsych-development-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Thinking: the stage pill is Piaget's stage at the drawn age (adult thinking from 20),
   the cause line names that age, and past 20 the two bars' drawn heights are the sketch's values; Life stages: the
   pill is Erikson's stage at the drawn age; Attachment: once the parent has left or returned, the named behavior is
   the chosen pattern's for that moment; Parenting: the lit quadrant's name is the style of the dot's warmth and rules,
   and the cause line says it. After the states: a real drag of the age, a real tap on the door twice, a real tap on a
   pattern chip and a real drag of the dot. */
import { run } from './appsych-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__dv2, s = X.S(), D = X.D, out = [];
  const cz = document.querySelector('.dv2 .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const take = document.querySelector('.dv2 .tk2-cause').classList.contains('is-take');
  const pills = [...document.querySelectorAll('.dv2-pill text')].map(t => t.textContent);
  if (s.tab === 'think') {
    const a = s.shown, st = D.stageAt(D.PIAGET, a), want = a >= 20 ? 'Adult thinking' : st.name + ' (' + st.from + ' to ' + (st.to === 90 ? 'adult' : st.to) + ')';
    if (!pills.includes(want)) out.push('stage pill ' + pills.join('/') + ' for ' + want);
    if (!take && !cz.includes('Age ' + X.ageWords(a))) out.push('cause line ' + cz);
    if (a >= 20) { const bars = [...document.querySelectorAll('.dv2-bar')], bg = document.querySelector('.dv2-barbg'), maxH = +bg.getAttribute('height');
      const c = (D.crystallized(a) - 30) / 110, f = (D.fluid(a) - 30) / 110;
      [c, f].forEach((v, i) => { const h = +bars[i].getAttribute('height') + 2; if (Math.abs(h - Math.max(2, maxH * v)) > 1) out.push('bar ' + i + ' drawn ' + h + ' for ' + (maxH * v).toFixed(1)); }); }
  } else if (s.tab === 'stages') {
    const e = D.stageAt(D.ERIKSON, s.shown); if (!pills.includes(e.name)) out.push('stage pill ' + pills.join('/') + ' for ' + e.name);
  } else if (s.tab === 'attach') {
    if (!X.busy()) { const want = s.phase === 0 ? X.WITH_NOTE[s.style] : X.REUNION[s.style].note[s.phase === 1 ? 1 : 2]; if (!pills.includes(want)) out.push('note ' + pills.join('/') + ' for ' + want); }
  } else {
    const P = D.parentStyle(s.w, s.d), on = [...document.querySelectorAll('.dv2-qt.is-on')].map(t => t.textContent);
    if (on.join() !== P.name) out.push('lit quadrant ' + on.join() + ' for ' + P.name);
    if (!cz.includes(P.name.toLowerCase())) out.push('cause line ' + cz);
  }
  return { out, n: 4 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__dv2.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ tab: 'think', age: 0 }, 't-0'), T({ age: 0.5 }, 't-6mo'), T({ age: 1 }, 't-1'), T({ age: 2.5 }, 't-2.5'), T({ age: 5 }, 't-5'), T({ age: 7 }, 't-7'),
  T({ age: 10 }, 't-10'), T({ age: 12 }, 't-12'), T({ age: 16 }, 't-16'), T({ age: 20 }, 't-20'), T({ age: 45 }, 't-45'), T({ age: 70 }, 't-70'), T({ age: 90 }, 't-90'),
  T({ tab: 'stages', age: 0.5 }, 's-6mo'), T({ age: 2 }, 's-2'), T({ age: 4 }, 's-4'), T({ age: 9 }, 's-9'), T({ age: 15 }, 's-15'), T({ age: 28 }, 's-28'), T({ age: 50 }, 's-50'), T({ age: 80 }, 's-80'),
  T({ tab: 'attach', style: 'secure', phase: 0 }, 'a-sec-0'), T({ phase: 1 }, 'a-sec-1'), T({ phase: 2 }, 'a-sec-2'),
  T({ style: 'avoidant' }, 'a-avo-0'), T({ phase: 2 }, 'a-avo-2'), T({ style: 'anxious' }, 'a-anx-0'), T({ phase: 1 }, 'a-anx-1'), T({ phase: 2 }, 'a-anx-2'),
  T({ style: 'disorganized' }, 'a-dis-0'), T({ phase: 1 }, 'a-dis-1'), T({ phase: 2 }, 'a-dis-2'),
  T({ tab: 'parent', w: 8, d: 8 }, 'p-8-8'), T({ w: 2, d: 9 }, 'p-2-9'), T({ w: 9, d: 1 }, 'p-9-1'), T({ w: 1, d: 1 }, 'p-1-1'), T({ w: 5, d: 5 }, 'p-5-5'), T({ w: 10, d: 10 }, 'p-10-10'), T({ w: 0, d: 0 }, 'p-0-0'),
  T({ tab: 'think', age: 5 }, 'back-think')
];
const fitNeed = `const s = window.__dv2.S(); return s.tab === 'think' || s.tab === 'stages' ? { 'age knob': document.querySelector('.dv2 .tk2-handle:not([hidden]) .tk2-knob'), 'person': document.querySelector('.dv2 .dv-person') } : s.tab === 'attach' ? { 'door': document.querySelector('.dv2 .dv-door'), 'chips': document.querySelector('.dv2-chip') } : { 'dot': document.querySelector('.dv2 .tk2-handle:not([hidden]) .tk2-knob'), 'grid': document.querySelector('.dv2-gridbox') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__dv2.set({ tab: 'think', age: 5 })); await o.settle(page);
  const k = await page.locator('.dv2 .tk2-handle:not([hidden]) .tk2-knob').boundingBox();
  const to = await page.evaluate(() => { const G = window.__dv2.G(), r = document.querySelector('.dv2-scene').getBoundingClientRect(), s = r.width / G.W, p = G.path; return [r.left + (p.x0 + (p.x1 - p.x0) * Math.sqrt(16 / 90)) * s, r.top + p.y * s]; });
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 1; i <= 14; i++) { await page.mouse.move(k.x + k.width / 2 + (to[0] - k.x - k.width / 2) * i / 14, to[1]); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__dv2.S()); if (s.age !== 16) out.push('a drag of the age to 16 ended at ' + s.age);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the age drag: ' + m));
  await page.evaluate(() => window.__dv2.set({ tab: 'attach', style: 'secure', phase: 0 })); await o.settle(page);
  const chips = await page.locator('.dv2-chip:not([hidden])').all(); const cb = await chips[2].boundingBox(); await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2); await o.settle(page); n++;
  s = await page.evaluate(() => window.__dv2.S()); if (s.style !== 'anxious') out.push('a tap on the third chip gave ' + s.style);
  const door = page.locator('.dv2 .tk2-tap:not(.dv2-chip):not([hidden])').first();
  for (const want of [1, 2]) { const b = await door.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(300); await o.settle(page); n++; s = await page.evaluate(() => window.__dv2.S()); if (s.phase !== want) out.push('a door tap gave phase ' + s.phase + ' for ' + want); }
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the door taps: ' + m));
  await page.evaluate(() => window.__dv2.set({ tab: 'parent', w: 8, d: 8 })); await o.settle(page);
  const dk = await page.locator('.dv2 .tk2-handle:not([hidden]) .tk2-knob').boundingBox();
  const dto = await page.evaluate(() => { const G = window.__dv2.G(), r = document.querySelector('.dv2-scene').getBoundingClientRect(), s = r.width / G.W, g = G.grid; return [r.left + (g.x + g.s * 0.2) * s, r.top + (g.y + g.s * 0.2) * s]; });
  await page.mouse.move(dk.x + dk.width / 2, dk.y + dk.height / 2); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(dk.x + dk.width / 2 + (dto[0] - dk.x - dk.width / 2) * i / 12, dk.y + dk.height / 2 + (dto[1] - dk.y - dk.height / 2) * i / 12); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__dv2.S()); if (!(s.w === 2 && s.d === 8)) out.push('a drag of the dot ended at warmth ' + s.w + ', rules ' + s.d);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the dot drag: ' + m));
  return { out, n };
}
await run({ name: 'Development', page: '/psychology/tools/development.html', api: '__dv2', premium: true, cueKeys: ['appsych-dev-think', 'appsych-dev-stages', 'appsych-dev-attach', 'appsych-dev-parent', 'appsych-dev-age', 'appsych-dev-door', 'appsych-dev-dot'], sceneSel: '.dv2-scene', rootSel: '.dv2', agreeSrc, states, fitNeed, after,
  perf: async page => { await page.evaluate(() => window.__dv2.set({ tab: 'think', age: 0 })); for (const a of [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 25, 28, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90]) { await page.evaluate(a => window.__dv2.set({ age: a }), a); await page.waitForTimeout(16); } await page.evaluate(() => window.__dv2.set({ tab: 'parent' })); for (let w = 0; w <= 10; w++) { await page.evaluate(w => window.__dv2.set({ w, d: 10 - w }), w); await page.waitForTimeout(16); } } });
