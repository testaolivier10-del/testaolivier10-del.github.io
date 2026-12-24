/* Tools v2 sweep for AP® Human Geography Model studio (docs/tools-v2-aphug-model-studio-brief.md), on the lean runner
   (hug-lean-sweep-lib.mjs).
     node scripts/tools-v2/hug-model-studio-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: with the lens at rest on a stop, the cause line is that stop's (the model's
   assumptions, the real place, or where it fails), the real place's or the case's name is on the picture, the four
   assumption tags show only at The model, the real place's layer is drawn only at A real place and the case's only
   at Where it fails, every zone label names a zone of this model, the picker names the model; between stops no word
   is on the picture. After the states: a real drag of the lens to A real place, a tap on "Where it fails", the shelf
   opened and a model picked from it, and the next and previous arrows. */
import { run } from './hug-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__msx, s = X.S(), c = X.ctx(), x = c.explore, out = [];
  const cz = document.querySelector('.msx .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const pills = [...document.querySelectorAll('.msx-labs .msx-pill text')].map(t => t.textContent);
  const at = Math.round(s.t), rest = Math.abs(s.t - at) < 0.02;
  const o1 = +document.querySelector('svg.msx-o1').getAttribute('opacity'), o2 = +document.querySelector('svg.msx-o2').getAttribute('opacity');
  if (Math.abs(o1 - Math.max(0, 1 - Math.abs(s.t - 1))) > 0.011) out.push('real place layer at ' + o1 + ' for t ' + s.t);
  if (Math.abs(o2 - Math.max(0, Math.min(1, s.t - 1))) > 0.011) out.push('fails layer at ' + o2 + ' for t ' + s.t);
  if (!document.querySelector('.msx-pickbtn').textContent.includes(window.__msxShort[c.id])) out.push('picker does not name ' + c.id);
  if (!rest) { if (pills.length) out.push('words on the picture between stops'); return { out, n: 4 }; }
  const want = at === 0 ? x.c0 : at === 1 ? x.fit.c : x.fail.c;
  if (!s.take && !want.every(w => cz.includes(w))) out.push('cause ' + cz + ' is not stop ' + at + ' (' + want.join(' / ') + ')');
  const tags = c.fails.tags, tagsOn = tags.filter(t => pills.includes(t)).length;
  if (at === 0 && tagsOn !== 4) out.push('assumption tags at The model: ' + tagsOn + ' of 4');
  if (at !== 0 && tags.some(t => pills.includes(t) && !window.__msxZoneNames(c.id).includes(t))) out.push('an assumption tag away from The model');
  if (at === 1 && !(pills.includes(x.fit.place) && pills.includes(x.fit.note))) out.push('the real place is not named on the picture');
  if (at === 2 && !(pills.includes(x.fail.place) && pills.includes(x.fail.note))) out.push('the case is not named on the picture');
  const zones = window.__msxZoneNames(c.id), extra = pills.filter(p => !tags.includes(p) && ![x.fit.place, x.fit.note, x.fail.place, x.fail.note].includes(p));
  extra.forEach(p => { if (!zones.includes(p)) out.push('a label names no zone: ' + p); });
  if (at < 2 && zones.length && extra.length < Math.min(3, zones.length)) out.push('zone labels missing: ' + extra.length);
  if (c.id === 'hoyt') { const r = document.querySelector('svg.msx-pic').style.transform || 'rotate(0deg)'; if (!r.includes(at >= 1 ? '180deg' : '0deg')) out.push('Hoyt turned ' + r + ' at stop ' + at); }
  return { out, n: 10 };
};
window.__msxShort = { dtm: 'Demographic transition', epidemiological: 'Epidemiological transition', ravenstein: 'Ravenstein', 'von-thunen': 'Von Thünen', burgess: 'Burgess', hoyt: 'Hoyt', 'multiple-nuclei': 'Multiple nuclei', 'latin-american': 'Latin American', african: 'African', 'southeast-asian': 'Southeast Asian', 'central-place': 'Central place', gravity: 'Gravity', rostow: 'Rostow', 'world-system': 'World system', 'least-cost': 'Weber' };
window.__msxZoneNames = function(id){ const D = window.__msx.D(); return (D.zl || []).map(z => z.t); };`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__msx.set(${JSON.stringify(o)});` }, extra || {});
const MODELS = ['burgess', 'von-thunen', 'hoyt', 'multiple-nuclei', 'latin-american', 'african', 'southeast-asian', 'central-place', 'least-cost', 'gravity', 'ravenstein', 'rostow', 'world-system', 'dtm', 'epidemiological'];
const states = [];
for (const m of MODELS) for (const t of [0, 1, 2]) states.push(T({ model: m, t, take: false }, m.slice(0, 8) + '-' + t));
states.push(T({ model: 'burgess', t: 0.5, take: false }, 'mid-burgess'), T({ model: 'hoyt', t: 0.6 }, 'mid-hoyt'), T({ model: 'rostow', t: 1.5 }, 'mid-rostow'));
states.push(T({ model: 'central-place', t: 2, take: true }, 'take'), T({ model: 'burgess', t: 0, take: false }, 'back'));
const fitNeed = `return { 'lens knob': document.querySelector('.msx .tk2-drag .tk2-knob, .msx .tk2-knob'), 'picker': document.querySelector('.msx-pickbtn') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__msx.set({ model: 'burgess', t: 0, take: false })); await page.waitForTimeout(300);
  // a real drag of the lens to the middle stop
  const kb = await page.locator('.msx .tk2-knob').first().boundingBox();
  const G = await page.evaluate(() => { const G = window.__msx.G(), r = document.querySelector('.msx-scene').getBoundingClientRect(), k = r.width / G.W; return { x0: r.left + G.track[0] * k, x1: r.left + G.track[2] * k }; });
  const to = (G.x0 + G.x1) / 2 + 6;
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  for (let i = 1; i <= 14; i++) { await page.mouse.move(kb.x + kb.width / 2 + (to - kb.x - kb.width / 2) * i / 14, kb.y + kb.height / 2); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__msx.S()); if (s.t !== 1) out.push('a drag to the middle stop ended at ' + s.t);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the lens drag: ' + m));
  await page.locator('.msx-stopb[data-i="2"]').click(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__msx.S()); if (s.t !== 2) out.push('a tap on Where it fails ended at ' + s.t);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the stop tap: ' + m));
  await page.locator('.msx-pickbtn').click(); await page.waitForTimeout(150); n++;
  if (!(await page.locator('.msx-shelf').isVisible())) out.push('the shelf did not open');
  await page.locator('.msx-shelf-b[data-m="rostow"]').click(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__msx.S()); if (s.model !== 'rostow' || s.t !== 0 || s.shelf) out.push('picking Rostow: ' + JSON.stringify(s));
  if (await page.locator('.msx-shelf').isVisible()) out.push('the shelf stayed open');
  await page.locator('.msx-step.is-next').click(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__msx.S()); if (s.model !== 'world-system') out.push('next arrow gave ' + s.model);
  await page.locator('.msx-step.is-prev').click(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__msx.S()); if (s.model !== 'rostow') out.push('previous arrow gave ' + s.model);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the arrows: ' + m));
  // the shelf closes with Escape and gives focus back to the picker
  await page.locator('.msx-pickbtn').click(); await page.waitForTimeout(120); await page.keyboard.press('Escape'); await page.waitForTimeout(120); n++;
  if (await page.locator('.msx-shelf').isVisible()) out.push('Escape did not close the shelf');
  return { out, n };
}
await run({ name: 'Model studio', page: '/human-geography/tools/model-studio.html', api: '__msx', cueKeys: ['aphug-ms-lens'], sceneSel: '.msx-scene', rootSel: '.msx', agreeSrc, states, fitNeed, after,
  perf: async page => {
    for (const m of ['burgess', 'hoyt']) {
      await page.evaluate(m => window.__msx.set({ model: m, t: 0 }), m); await page.waitForTimeout(300);
      for (let t = 0; t <= 2.0001; t += 0.02) { await page.evaluate(t => window.__msx.set({ t }), Math.round(t * 100) / 100); await page.waitForTimeout(16); }
    }
  } });
