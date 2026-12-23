/* Tools v2 sweep for AP® Psychology Memory lab (docs/tools-v2-appsych-memory-lab-brief.md), on the lean runner
   (appsych-lean-sweep-lib.mjs).
     node scripts/tools-v2/appsych-memory-lab-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: Word list: the lit cards are exactly the recalled positions, "You: n of 10" counts them,
   the bold class curve is the condition the timer shows, the filled dots on it are the recalled positions and the
   cause line names that condition; Forgetting: the day pill gives the drawn curve's value on the cursor's day, the
   card's ink opacity is that percent, and the cause line's day 30 number is the drawn curve's; Interference: once the
   recall has played, the two intruding numbers are the other locker's and the named arrow is the right kind. After the
   states: a real tap on Start and on the timer, a real drag of a review card onto day 10, and a real tap on a locker. */
import { run } from './appsych-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__ml2, s = X.S(), out = [];
  const cz = document.querySelector('.ml2 .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const take = document.querySelector('.ml2 .tk2-cause').classList.contains('is-take');
  if (s.tab === 'list') {
    const lit = [...document.querySelectorAll('.ml2-card.is-hit')].length, n = s.hits.filter(Boolean).length;
    if (s.phase === 'done' || s.phase === 'recall') { if (lit !== n) out.push('lit cards ' + lit + ' for ' + n + ' recalled'); }
    if (s.phase === 'done') {
      const you = [...document.querySelectorAll('.ml2-you')].map(t => t.textContent)[0];
      if (you !== 'You: ' + n + ' of 10') out.push('you label ' + you);
      const bold = document.querySelector('.ml2-curve.is-bold');
      if (!bold || !bold.classList.contains('is-' + s.show)) out.push('bold curve is not ' + s.show);
      const dots = [...document.querySelectorAll('.ml2-dot.is-hit')].length; if (dots !== n) out.push('filled dots ' + dots + ' for ' + n);
      if (!take && !(s.show === 'delay' ? cz.includes('30 s of counting') : cz.includes('At once'))) out.push('cause line ' + cz);
    }
  } else if (s.tab === 'forget') {
    const v = Math.round(X.drawnAt(s.day)), pill = [...document.querySelectorAll('.ml2-pill.is-you text')].map(t => t.textContent)[0];
    if (pill !== 'Day ' + Math.round(s.day) + ': ' + v + '% kept') out.push('day pill ' + pill + ' for ' + v);
    const ink = document.querySelector('.ml2-ink'); if (Math.abs(parseFloat(ink.style.opacity) - X.drawnAt(s.day) / 100) > 0.002) out.push('ink opacity ' + ink.style.opacity);
    if (!take && !cz.includes('day 30: ' + Math.round(X.drawnAt(30)) + '%')) out.push('cause line ' + cz);
  } else {
    if (s.want && s.done) {
      const intr = [...document.querySelectorAll('.ml2-num.is-intr')].map(t => t.textContent);
      const want = s.want === 'old' ? ['5', '40'] : ['8', '31'];
      if (intr.join() !== want.join()) out.push('intruders ' + intr.join() + ' for ' + want.join());
      const nm = [...document.querySelectorAll('.ml2-pill.is-int text')].map(t => t.textContent).join();
      if (!(s.want === 'old' ? /^Retroactive/.test(nm) : /^Proactive/.test(nm))) out.push('arrow name ' + nm);
    }
  }
  return { out, n: 5 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__ml2.set(${JSON.stringify(o)});` }, extra || {});
const W = ['apple', 'bridge', 'candle', 'dolphin', 'engine', 'feather', 'garden', 'hammer', 'island', 'jacket', 'kettle', 'ladder', 'mirror', 'needle', 'orange', 'pencil', 'rabbit', 'saddle', 'tiger', 'violin', 'window', 'zipper', 'basket', 'camera', 'desert', 'forest', 'guitar', 'helmet', 'lemon', 'magnet', 'pillow', 'rocket', 'spoon', 'tunnel', 'wallet', 'anchor'];
const states = [
  T({ tab: 'list', phase: 'ready', cond: 'now' }, 'l-ready'), T({ cond: 'delay', phase: 'ready' }, 'l-ready-delay'),
  T({ phase: 'recall' }, 'l-recall'),
  Object.assign(T({}, 'l-done-now'), { go: `window.__ml2.set({ cond: 'now' }); const w = window.__ml2.S().words; window.__ml2.set({ phase: 'done', typed: [w[0], w[1], w[2], w[8], w[9], 'zebra'] });`, wait: 1200 }),
  T({ show: 'delay' }, 'l-done-show-delay'),
  Object.assign(T({}, 'l-done-none'), { go: `window.__ml2.set({ cond: 'delay', phase: 'done', typed: [] });`, wait: 1200 }),
  Object.assign(T({}, 'l-done-all'), { go: `window.__ml2.set({ cond: 'now', phase: 'done', typed: window.__ml2.S().words.slice() });`, wait: 1200 }),
  T({ phase: 'count' }, 'l-count', { wait: 400, noCauseH: false }),
  T({ tab: 'forget', reviews: [], day: 30 }, 'f-none'), T({ reviews: [1, 4, 9], day: 30 }, 'f-spaced'), T({ reviews: [2, 6, 14], day: 8 }, 'f-wide-d8'),
  T({ reviews: [], cram: true, day: 30 }, 'f-cram'), T({ cram: false, reviews: [1, 4, 9, 16, 25], day: 1 }, 'f-five-d1'), T({ reviews: [10], day: 0 }, 'f-d0'),
  T({ tab: 'interf', want: null }, 'i-idle'), T({ want: 'old' }, 'i-old', { wait: 2000 }), T({ want: 'nw' }, 'i-new', { wait: 2000 }),
  T({ tab: 'list', phase: 'ready', cond: 'now' }, 'back-list')
];
const fitNeed = `const s = window.__ml2.S(); return s.tab === 'list' ? { 'cards': document.querySelector('.ml2-card'), 'timer': document.querySelector('.ml2-tim') } : s.tab === 'forget' ? { 'review deck': document.querySelector('.ml2-deck'), 'curve': document.querySelector('.ml2-c1') } : { 'lockers': document.querySelector('.ml2-locker'), 'bubble': document.querySelector('.ml2-bub') };`;
async function after(page, o) {
  const out = []; let n = 0;
  await page.evaluate(() => window.__ml2.set({ tab: 'list', phase: 'ready', cond: 'now' })); await page.waitForTimeout(300);
  const tb = await page.locator('.ml2-timer-b').boundingBox(); await page.mouse.click(tb.x + tb.width / 2, tb.y + tb.height / 2); await page.waitForTimeout(200); n++;
  let s = await page.evaluate(() => window.__ml2.S()); if (s.cond !== 'delay') out.push('a tap on the timer did not turn it on');
  await page.mouse.click(tb.x + tb.width / 2, tb.y + tb.height / 2); await page.waitForTimeout(200);
  const sb = await page.locator('.ml2-start').boundingBox(); await page.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2); await page.waitForTimeout(600); n++;
  s = await page.evaluate(() => window.__ml2.S()); if (s.phase !== 'study') out.push('a tap on Start did not start the list (' + s.phase + ')');
  // leaving mid list resets it cleanly
  await page.evaluate(() => window.__ml2.set({ tab: 'forget' })); await page.waitForTimeout(300);
  s = await page.evaluate(() => window.__ml2.S()); if (s.phase !== 'ready') out.push('leaving mid list left it at ' + s.phase);
  // a real drag of a review card onto day 10
  await page.evaluate(() => window.__ml2.set({ tab: 'forget', reviews: [], day: 30 })); await page.waitForTimeout(400);
  const db = await page.locator('.ml2-deck').boundingBox();
  const to = await page.evaluate(() => { const G = window.__ml2.G(), r = document.querySelector('.ml2-scene').getBoundingClientRect(), k = r.width / G.W; return [r.left + G.X(10) * k, r.top + (G.plot.y0 + G.plot.y1) / 2 * k]; });
  await page.mouse.move(db.x + db.width / 2, db.y + db.height / 2); await page.mouse.down();
  for (let i = 1; i <= 16; i++) { await page.mouse.move(db.x + db.width / 2 + (to[0] - db.x - db.width / 2) * i / 16, db.y + db.height / 2 + (to[1] - db.y - db.height / 2) * i / 16); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  s = await page.evaluate(() => window.__ml2.S()); if (s.reviews.join() !== '10') out.push('a drag onto day 10 gave reviews ' + s.reviews.join());
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the drag: ' + m));
  // a tap on the deck adds the next spaced review
  await page.mouse.click(db.x + db.width / 2, db.y + db.height / 2); await o.settle(page); n++;
  s = await page.evaluate(() => window.__ml2.S()); if (s.reviews.length !== 2) out.push('a tap on the deck gave reviews ' + s.reviews.join());
  await page.evaluate(() => window.__ml2.set({ tab: 'interf', want: null })); await page.waitForTimeout(300);
  const lb = await page.locator('.ml2 .tk2-tap:not([hidden])').first().boundingBox(); await page.mouse.click(lb.x + lb.width / 2, lb.y + lb.height / 2); await page.waitForTimeout(2200); n++;
  s = await page.evaluate(() => window.__ml2.S()); if (s.want !== 'old' || !s.done) out.push('a tap on last year’s locker did not recall it');
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the locker tap: ' + m));
  return { out, n };
}
await run({ name: 'Memory lab', page: '/psychology/tools/memory-lab.html', api: '__ml2', premium: true, cueKeys: ['appsych-memory-list', 'appsych-memory-forget', 'appsych-memory-interf', 'appsych-memory-deck', 'appsych-memory-locker', 'appsych-memory-timer'], sceneSel: '.ml2-scene', rootSel: '.ml2', agreeSrc, states, fitNeed, after,
  perf: async page => { await page.evaluate(() => window.__ml2.set({ tab: 'forget', reviews: [] })); for (let d = 0; d <= 30; d += 0.5) { await page.evaluate(d => window.__ml2.set({ day: Math.round(d) }), d); await page.waitForTimeout(16); } for (const r of [[1], [1, 3], [1, 3, 7], [1, 3, 7, 15]]) { await page.evaluate(r => window.__ml2.set({ reviews: r }), r); await page.waitForTimeout(120); } } });
