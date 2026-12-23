/* Tools v2 sweep for AP® Psychology Article analysis studio (docs/tools-v2-appsych-article-studio-brief.md), on the
   lean runner (appsych-lean-sweep-lib.mjs, used unchanged).
     node scripts/tools-v2/appsych-article-studio-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: The study: the lit sentences in the summary are exactly the picked part's (A to F), the
   picked station is the only one marked, its line is the part's own detail; Method: once everyone is in a room, the
   stars counted under each room are the drawn stars, the door names the method that sorted them, and the cause line
   repeats the counts; Result: each "Mean" pill is the mean of its drawn papers, and the claim pill and cause line are
   the verdict the drawn papers give. After the states: a real tap on a station, on They choose, and a real drag of the
   result. */
import { run } from './appsych-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const A = window.__as2, s = A.S(), out = [];
  const T = sel => [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).map(e => e.textContent.trim());
  const cz = document.querySelector('.as2 .tk2-cause').innerText.replace(/\\s+/g, ' ');
  if (s.tab === 'parts') {
    const P = { sample: 'E', method: 'A', iv: 'A', dv: 'B', ethics: 'D', results: 'C', hyp: 'F' };
    const lit = [...document.querySelectorAll('.as2-paper .as-hl.is-on')].map(e => e.getAttribute('data-part'));
    if (s.pick) { if (!lit.length || lit.some(k => k !== P[s.pick])) out.push('lit parts ' + lit.join(',') + ' for ' + s.pick); }
    else if (lit.length) out.push('sentences lit with nothing picked');
    const on = document.querySelectorAll('.as2-st.is-on').length; if (on !== (s.pick ? 1 : 0)) out.push(on + ' stations marked');
  } else if (s.tab === 'method') {
    if (s.t >= 1 && s.rooms[0] >= 0) {
      const labs = T('.as2-lab'); if (!labs.includes('★ ' + s.stars[0] + ' of 10') || !labs.includes('★ ' + s.stars[1] + ' of 10')) out.push('star counts ' + labs.join('|') + ' for ' + s.stars.join(','));
      const drawn = document.querySelectorAll('.as2-star').length; if (drawn !== 8) out.push(drawn + ' stars drawn');
      if (!T('.as2-pill text').includes(s.mode === 'coin' ? 'Experiment' : 'Not an experiment (no random assignment)')) out.push('door name');
      if (!cz.includes('keen people ' + s.stars[0] + ' and ' + s.stars[1])) out.push('cause line ' + cz);
    } else if (s.rooms[0] < 0 && T('.as2-pill text').some(t => /experiment/i.test(t))) out.push('the door names a method before anyone is sorted');
  } else {
    const c = A.resCtx(), d = c.dv.dec || 0, v = A.verdict(), pills = T('.as2-pill text');
    for (const i of [0, 1]) { const sc = A.groupScores(i), m = sc.reduce((a, b) => a + b, 0) / sc.length; if (!pills.includes('Mean ' + window.ApPsychMath.fixed(m, d))) out.push('mean pill for group ' + i); if (document.querySelectorAll('.as2-sheet.is-g' + i).length !== 10) out.push('papers for group ' + i); }
    if (!pills.includes(v.word)) out.push('claim pill for ' + v.word);
    if (!cz.includes(v.word)) out.push('cause line ' + cz);
  }
  return { out, n: 3 };
};`;
const S = (o, label, extra) => Object.assign({ label, go: `window.__as2.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  S({ tab: 'parts', study: 'quiz-reread', pick: null }, 'p-start'), S({ pick: 'sample' }, 'p-sample'), S({ pick: 'method' }, 'p-method'), S({ pick: 'iv' }, 'p-iv'), S({ pick: 'dv' }, 'p-dv'),
  S({ pick: 'ethics' }, 'p-ethics'), S({ pick: 'results' }, 'p-results'), S({ pick: 'hyp' }, 'p-hyp'),
  S({ study: 'gen-health', seed: 4, pick: 'dv' }, 'p-gen-health'), S({ study: 'gen-social', seed: 9, pick: 'sample' }, 'p-gen-social'), S({ study: 'gen-kids', seed: 2, pick: 'results' }, 'p-gen-kids'), S({ study: 'caffeine-sleep', pick: 'results' }, 'p-r-study'),
  S({ tab: 'method', study: 'quiz-reread', line: true }, 'm-line'), S({ mode: 'coin', mseed: 1 }, 'm-coin'), S({ mode: 'choose', mseed: 1 }, 'm-choose'), S({ mode: 'coin', mseed: 5 }, 'm-coin5'), S({ mode: 'choose', mseed: 3 }, 'm-choose3'),
  S({ tab: 'result', study: 'quiz-reread', shift: 0 }, 'r-support'), S({ shift: -0.45 }, 'r-null'), S({ shift: -1 }, 'r-opposite'), S({ shift: 1 }, 'r-max'), S({ sample: 7, shift: -0.2 }, 'r-sample7'),
  S({ study: 'sleep-words', shift: 0 }, 'r-sleep'), S({ study: 'gen-school', seed: 3, shift: 0.3 }, 'r-gen'),
  S({ tab: 'parts', study: 'quiz-reread', pick: null }, 'back-parts')
];
const fitNeed = `const s = window.__as2.S(), q = c => document.querySelector(c);
  return s.tab === 'parts' ? { 'stations': q('.as2-st'), 'summary': innerWidth > 699 ? q('.as2-paper') : q('.as2-st') } : s.tab === 'method' ? { 'door': q('.as2-doorbig'), 'switch': q('.as2-seg'), 'rooms': q('.as2-roombig') } : { 'papers': q('.as2-sheet'), 'result knob': q('.as2 .tk2-handle:not([hidden]) .tk2-knob') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__as2.set({ tab: 'parts', study: 'quiz-reread', pick: null })); await page.waitForTimeout(300);
  const tb = await page.locator('.as2 .tk2-tap:not([hidden])').nth(1).boundingBox(); await page.mouse.click(tb.x + tb.width / 2, tb.y + tb.height / 2); await page.waitForTimeout(300); n++;
  let s = await page.evaluate(() => window.__as2.S()); if (!s.pick) out.push('a tap on a station picked nothing');
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the station tap: ' + m));
  await page.evaluate(() => window.__as2.set({ tab: 'method', line: true })); await page.waitForTimeout(300);
  const cb = await page.locator('.as2-segb').nth(1).boundingBox(); await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2); await page.waitForTimeout(1600); await o.settle(page); n++;
  s = await page.evaluate(() => window.__as2.S()); if (s.mode !== 'choose' || s.rooms[0] < 0) out.push('a tap on They choose did not sort them');
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after They choose: ' + m));
  await page.evaluate(() => window.__as2.set({ tab: 'result', study: 'quiz-reread', shift: 0 })); await page.waitForTimeout(300);
  const kb = await page.locator('.as2 .tk2-handle:not([hidden]) .tk2-knob').boundingBox();
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2 + 10 * i); await page.waitForTimeout(16); }
  await page.mouse.up(); await page.waitForTimeout(200); n++;
  s = await page.evaluate(() => window.__as2.S()); if (!(s.shift < -0.05)) out.push('a drag down of the result gave shift ' + s.shift);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the result drag: ' + m));
  return { out, n };
}
await run({ name: 'Article studio', page: '/psychology/tools/article-studio.html', api: '__as2', premium: false, cueKeys: ['appsych-as-parts', 'appsych-as-method', 'appsych-as-result', 'appsych-as-part', 'appsych-as-door', 'appsych-as-mean'],
  sceneSel: '.as2-scene', rootSel: '.as2', agreeSrc, states, fitNeed, after,
  perf: async page => { await page.evaluate(() => window.__as2.set({ tab: 'result' })); for (let v = -1; v <= 1; v += 0.04) { await page.evaluate(v => window.__as2.set({ shift: v }), v); await page.waitForTimeout(16); } } });
