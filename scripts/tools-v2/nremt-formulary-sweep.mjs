/* Tools v2 sweep for the NREMT Drug formulary (docs/tools-v2-nremt-formulary-brief.md), on the NREMT group 3 runner
   (nremt-lean-sweep-lib.mjs). Every drug's opening, every finding and each drug given, at the widths asked (default all
   ten), light and dark. The agree probe: the stamp says Give (Assist) or Hold as the state says; every number on the
   monitor is the state's; the caption carries the dose the state gives; the cause line ends on the state's verdict;
   the finding chips are the drug's own.
     node scripts/tools-v2/nremt-formulary-sweep.mjs [widths] [--shots dir] [--height H] [--perf] */
import { run } from './nremt-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__fx, s = X.S(), x = s.x, out = [];
  const want = x.give ? ((s.drug === 'nitro' || s.drug === 'albuterol') ? 'Assist' : 'Give') : 'Hold';
  if (s.stamp !== want) out.push('stamp ' + s.stamp + ' for ' + want);
  document.querySelectorAll('.fx2-mv').forEach(t => { const k = t.dataset.v, v = k === 'bp' ? x.vit.sbp + '/' + x.vit.dbp : x.vit[k] + (k === 'spo2' ? '%' : ''); if (t.textContent !== String(v)) out.push('monitor ' + k + ' ' + t.textContent + ' for ' + v); });
  const dose = document.querySelector('.fx2-cap-d'); if (dose && dose.textContent !== x.dose) out.push('caption ' + dose.textContent + ' for ' + x.dose);
  const pills = [...document.querySelectorAll('.fx2 .tk2-cz')].map(e => e.textContent.trim());
  if (!document.querySelector('.fx2 .tk2-take') && pills.length && pills[pills.length - 1] !== x.cause[2]) out.push('cause ends ' + pills[pills.length - 1] + ' for ' + x.cause[2]);
  const chips = [...document.querySelectorAll('.fx2-find')].map(b => b.textContent), sc = X.SC[s.drug].finds.map(f => f.chip);
  if (chips.join('|') !== sc.join('|')) out.push('chips ' + chips.join(', '));
  return { out, n: 5 };
};`;
const SC = { oxygen: ['calm', 'co', 'copd'], aspirin: ['allergy', 'gi', 'young', 'swallow', 'daily'], nitro: ['bp', 'pde5', 'max', 'notown', 'head'], glucose: ['unresp', 'drowsy'],
  epi: ['skin', 'heart', 'child'], naloxone: ['breathing', 'nose'], albuterol: ['notown', 'tired', 'maint'], charcoal: ['ams', 'caustic', 'refuse', 'noorder'] };
const states = [];
for (const d of Object.keys(SC)) {
  states.push({ label: d + '-0', go: `window.__fx.set({ drug: '${d}', find: null });`, wait: 200 });
  for (const f of SC[d]) states.push({ label: d + '-' + f, go: `window.__fx.set({ drug: '${d}', find: '${f}' });`, wait: 200 });
  states.push({ label: d + '-given', go: `window.__fx.set({ drug: '${d}', find: null, given: true });`, wait: 400, noCauseH: false });
}
const fitNeed = `return { 'findings': document.querySelector('.fx2-finds'), 'stamp': document.querySelector('.fx2-stamp'), 'drug kit': document.querySelector('.fx2-kit') };`;
async function quiz(page) {
  const out = []; let n = 0;
  await page.waitForSelector('.cr-c', { timeout: 15000 });
  const before = await page.evaluate(() => document.querySelector('.cr-q').textContent);
  await page.locator('.cr-c').first().click(); n++;
  const fb = await page.evaluate(() => { const f = document.querySelector('.cr-fb'); return f && f.getClientRects().length && f.textContent.trim(); });
  if (!fb) out.push('no visible feedback after an answer');
  const marked = await page.evaluate(() => document.querySelectorAll('.cr-c.ok').length);
  if (marked !== 1) out.push('the right choice is not marked');
  await page.locator('.cr-next').click(); n++;
  const after = await page.evaluate(() => document.querySelector('.cr-q').textContent);
  if (!after) out.push('no next question');
  return { out, n };
}
await run({ name: 'Formulary', page: '/nremt/formulary.html', api: '__fx', cueKeys: ['nremt-formulary'], sceneSel: '.fx2-scene', rootSel: '.fx2', tapSel: '.fx2-find, .fx2-drug, .fx2-give',
  quizHash: '#cases', quizSel: '.cr-c', quiz, agreeSrc, states, fitNeed,
  perf: async page => { for (const d of Object.keys(SC)) { for (const f of SC[d]) { await page.evaluate(([d, f]) => window.__fx.set({ drug: d, find: f }), [d, f]); await page.waitForTimeout(120); } } } });
