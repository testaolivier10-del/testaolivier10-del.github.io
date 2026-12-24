/* Tools v2 sweep for AP® Psychology Evidence builder (docs/tools-v2-appsych-evidence-builder-brief.md), on the lean
   runner (appsych-lean-sweep-lib.mjs, used unchanged).
     node scripts/tools-v2/appsych-evidence-builder-sweep.mjs [widths] [--shots dir] [--height H]
   Tool checks at every state: each slot's words (strong or weak, tight or loose) are the rubric scorer's reading of
   what is placed, the evidence and reasoning written in a slot are the model's written answer for that build, one
   string per placed finding (tight only when the evidence is strong and the link tight), every source card shows its
   own dealt source, and nothing is scored. After the states: a real drag of a finding onto Evidence 1 and a real drag
   of a concept onto its link, then the tap-then-tap way for Evidence 2. */
import { run } from './appsych-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const A = window.__eb2, s = A.S(), out = [];
  const W = A.written();
  for (const w of ['b', 'c']) {
    const slot = document.querySelector('.eb2-slot[data-slot="' + w + '"]'), ev = A.evState(w), ln = A.linkState(w);
    const sts = [...slot.querySelectorAll('.eb2-st')].map(e => e.textContent.trim());
    if (s[w]) {
      if (!sts.includes(ev.t) || !sts.includes(ln.t)) out.push(w + ': words ' + sts.join('|') + ' for ' + ev.t + ' / ' + ln.t);
      const evT = slot.querySelector('.eb2-ev'); if (!evT || evT.textContent.trim() !== W[w === 'b' ? 'Bi' : 'Ci']) out.push(w + ': written evidence differs');
      const why = slot.querySelector('.eb2-why'); if (s[w + 'c'] && (!why || why.textContent.trim() !== W[w === 'b' ? 'Bii' : 'Cii'])) out.push(w + ': written reasoning differs');
    } else if (sts.length) out.push(w + ': words with nothing placed');
  }
  const strs = [...document.querySelectorAll('.eb2-str')]; const placed = ['b', 'c'].filter(w => s[w]).length;
  if (strs.length !== placed) out.push(strs.length + ' strings for ' + placed + ' findings');
  ['b', 'c'].filter(w => s[w]).forEach((w, i) => { const tight = A.evState(w).strong && A.linkState(w).tight; if (strs[i] && strs[i].classList.contains('is-tight') !== tight) out.push(w + ': string tightness'); });
  const ctx = A.ctx(); [0, 1, 2].forEach(k => { const t = document.querySelector('.eb2-src[data-src="' + k + '"] .eb2-stitle'); if (!t || t.textContent.trim() !== ctx.sources[k].title) out.push('source ' + (k + 1) + ' card'); });
  if (/\\b\\d+ ?(of 7|points?)\\b/.test(document.querySelector('.eb2-desk').innerText)) out.push('a score is shown');
  return { out, n: 5 };
};`;
const S = (o, label) => ({ label, go: `window.__eb2.set(${JSON.stringify(o)});` });
const R = (src, cite) => ({ src, what: 'result', cite: cite !== false });
const states = [
  S({ q: 0, seed: 7 }, 'q0-empty'), S({ b: R(0) }, 'q0-b'), S({ bc: 'emotion-focused' }, 'q0-b-con'), S({ bc: 'sympathetic' }, 'q0-b-nofit'), S({ bc: 'r-stress' }, 'q0-b-restricted'),
  S({ c: R(0), cc: 'problem-focused' }, 'q0-c-same'), S({ c: R(2, false) }, 'q0-c-uncited'), S({ c: R(1), cc: 'emotion-focused', bc: 'emotion-focused' }, 'q0-reuse'),
  S({ claim: 'topic' }, 'q0-refused'), S({ claim: 'reduce', b: R(0), bc: 'emotion-focused', c: R(1), cc: 'problem-focused' }, 'q0-full'),
  S({ q: 1, seed: 11 }, 'q1-empty'), S({ q: 2, seed: 5, b: R(1), bc: 'extrinsic' }, 'q2-b'), S({ q: 3, seed: 3, b: R(0), bc: 'testing' }, 'q3-b'),
  S({ q: 4, seed: 9, b: R(2), bc: 'loafing', c: R(0), cc: 'facilitation' }, 'q4-two'), S({ q: 5, seed: 2, b: R(0), bc: 'observational' }, 'q5-b'), S({ held: 1 }, 'q5-held'),
  S({ q: 0, seed: 7, held: null }, 'back-q0')
];
// a phone stacks the desk taller than the screen: the claim and the first finding are in view, the cause line sticks to the
// bottom of the screen while the student scrolls the desk
const fitNeed = `const q = c => document.querySelector(c); return innerWidth <= 640 ? { 'claim': q('.eb2-claim'), 'first finding': q('.eb2-find') } : { 'sources': q('.eb2-src'), 'slots': q('.eb2-slot'), 'concepts': q('.eb2-con') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__eb2.set({ q: 0, seed: 7, b: null, c: null, bc: null, cc: null, held: null })); await page.waitForTimeout(300);
  async function dragTo(fromSel, toSel) {
    const a = await page.locator(fromSel).first().boundingBox(), b = await page.locator(toSel).first().boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
    for (let i = 1; i <= 14; i++) { await page.mouse.move(a.x + a.width / 2 + (b.x + b.width / 2 - a.x - a.width / 2) * i / 14, a.y + a.height / 2 + (b.y + b.height / 2 - a.y - a.height / 2) * i / 14); await page.waitForTimeout(16); }
    await page.mouse.up(); await page.waitForTimeout(250);
  }
  // a phone stacks the desk taller than the screen: there the finding and the slot are moved by tap then tap
  // (the drag is checked on the wide screens, where both are in view)
  const tapTo = async (a, b) => { await page.locator(a).first().scrollIntoViewIfNeeded(); await page.locator(a).first().click(); await page.waitForTimeout(150); await page.locator(b).first().scrollIntoViewIfNeeded(); await page.locator(b).first().click(); await page.waitForTimeout(200); };
  const move = o.w <= 640 ? tapTo : dragTo;
  await move('.eb2-find[data-src="1"]', '[data-drop="b"]'); n++;
  let s = await page.evaluate(() => window.__eb2.S()); if (!s.b || s.b.src !== 1) out.push('a drag of a finding onto Evidence 1 gave ' + JSON.stringify(s.b));
  const con = await page.evaluate(() => { const A = window.__eb2, c = A.ctx(); const k = c.concepts.find(x => x.links && x.links['1']); return k ? k.id : null; });
  await move('.eb2-con[data-con="' + con + '"]', '[data-link="b"]'); n++;
  s = await page.evaluate(() => window.__eb2.S()); if (s.bc !== con) out.push('a drag of a concept onto the link gave ' + s.bc);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drags: ' + m));
  await page.locator('.eb2-find[data-src="2"]').scrollIntoViewIfNeeded(); await page.locator('.eb2-find[data-src="2"]').click(); await page.waitForTimeout(150);
  await page.locator('[data-drop="c"]').click(); await page.waitForTimeout(200); n++;
  s = await page.evaluate(() => window.__eb2.S()); if (!s.c || s.c.src !== 2) out.push('tap then tap did not place Evidence 2');
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after tap then tap: ' + m));
  return { out, n };
}
await run({ name: 'Evidence builder', page: '/psychology/tools/evidence-builder.html', api: '__eb2', premium: true, cueKeys: ['appsych-eb-desk'], sceneSel: '.eb2-desk', rootSel: '.eb2', agreeSrc, states, fitNeed, after,
  perf: async page => { for (let i = 0; i < 20; i++) { await page.evaluate(i => window.__eb2.set({ b: { src: i % 3, what: 'result', cite: true }, bc: null }), i); await page.waitForTimeout(16); } } });
