/* Tools v2 sweep for AP® Environmental Science Calculation studio (docs/tools-v2-apenv-calculation-studio-brief.md),
   on the lean runner (apenv-lean-sweep-lib.mjs).
     node scripts/tools-v2/apenv-calculation-studio-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state: the board's result is the chain's value (ApEnvCalc) in the unit left; every struck
   unit has exactly one partner of the same name; a card the wrong way up is tilted and cancels nothing it should;
   each quantity the picture shows (tons of coal, tons of CO2, gallons, liters, kWh) is the chain's value at that unit;
   the cause line ends on the chain's value. The board's cards fit inside the clipboard. After the states: real
   taps on a deck card, on the placed card (it turns over), on its ×, on Undo, and on the Car scene button; then, in
   every scene, the start knob: on screen with its end labels, a real pointer drag over its whole track reaching every
   start value from the least to the greatest, and the arrow keys (review M6). --perf adds a real drag of the knob. */
import { run } from './apenv-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const X = window.__csv, s = X.S(), G = X.G(), S = window.ApEnvMath.calculationStudio, out = [];
  const sc = S.CHAINS[s.id], st = S.chainState(sc, s.start, s.placed), R = X.runs();
  const cz = document.querySelector('.csv .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const say = x => { const a = Math.abs(x); if (a >= 1e6) { const w = S.words(+x.toPrecision(3)); if (w.words) return w.words; } return S.nf(+x.toPrecision(a >= 1000 ? 6 : 4), a >= 100 ? 0 : a >= 10 ? 1 : 2); };
  const res = document.querySelector('.csv-res').innerText.replace(/\\s+/g, ' ').trim();
  if (res !== (say(st.value) + ' ' + (st.leftText === '1' ? '' : st.leftText)).trim()) out.push('result ' + res + ' for ' + say(st.value) + ' ' + st.leftText);
  const struck = [...document.querySelectorAll('.csv-chain .csv-u.is-x')].map(e => [e.textContent, [...e.classList].find(c => /^p\\d$/.test(c))]);
  const byP = {}; struck.forEach(([t, p]) => (byP[p + t] = (byP[p + t] || 0) + 1)); Object.keys(byP).forEach(k => { if (byP[k] % 2) out.push('a struck unit without its partner: ' + k); });
  st.wrongWay.forEach(id => { const k = s.placed.findIndex(p => p.id === id), el = document.querySelector('.csv-placed[data-k="' + k + '"]'); if (!el || !el.classList.contains('is-tilt')) out.push('the card ' + id + ' is upside down but not tilted'); });
  const pills = [...document.querySelectorAll('.csv-pill text')].map(t => t.textContent);
  const want = { 'ton coal': ' tons of coal', 'ton CO₂': ' tons CO₂', 'gal/yr': ' gal/yr (1 can = 100 gal)', 'kg CO₂/yr': ' kg CO₂/yr', 'L/day': ' L/day', 'L/yr': ' L/yr' };
  R.forEach(r => { if (want[r.text] && !pills.includes(say(r.value) + want[r.text])) out.push('no picture pill for ' + say(r.value) + want[r.text] + ' (have ' + pills.join(' / ') + ')'); });
  if (s.placed.length && !s.take && !cz.includes(say(st.value))) out.push('cause line ' + cz);
  const b = document.querySelector('.csv-board').getBoundingClientRect(), box = document.querySelector('.csv-scene').getBoundingClientRect();
  [...document.querySelectorAll('.csv-board .csv-frac, .csv-res')].forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > box.right + 0.5 || r.left < box.left - 0.5 || r.bottom > box.bottom + 0.5)) out.push('a card leaves the stage'); });
  return { out, n: 6 };
};`;
const T = (o, label, extra) => Object.assign({ label, go: `window.__csv.set(${JSON.stringify(o)});` }, extra || {});
const states = [
  T({ id: 'plant', start: 5000000, placed: [] }, 'p-none'), T({ placed: [{ id: 'hr', flipped: true }] }, 'p-wrong'), T({ placed: [{ id: 'hr' }] }, 'p-hr'), T({ placed: [{ id: 'hr' }, { id: 'coal' }] }, 'p-coal'),
  T({ placed: [{ id: 'hr' }, { id: 'coal' }, { id: 'co2' }], take: true }, 'p-done'), T({ placed: [{ id: 'btu' }] }, 'p-decoy'), T({ start: 10000000, placed: [{ id: 'hr' }, { id: 'coal' }, { id: 'co2' }] }, 'p-max'),
  T({ id: 'car', placed: [{ id: 'mpg' }] }, 'c-wrong'), T({ id: 'car', placed: [{ id: 'mpg', flipped: true }] }, 'c-gal'), T({ id: 'car', start: 24000, placed: [{ id: 'mpg', flipped: true }, { id: 'ef' }], take: true }, 'c-done'),
  T({ id: 'home', placed: [{ id: 'l', flipped: false }, { id: 'y' }] }, 'h-done'), T({ id: 'home', start: 600, placed: [{ id: 'l', flipped: false }, { id: 'ac' }] }, 'h-decoy'),
  T({ id: 'bulbs', placed: [{ id: 'w' }, { id: 'h' }] }, 'b-part'), T({ id: 'bulbs', start: 60, placed: [{ id: 'w' }, { id: 'h' }, { id: 'y', flipped: false }, { id: 'k', flipped: false }], take: true }, 'b-done'),
  T({ id: 'plant', start: 5000000, placed: [] }, 'back-plant')
];
const fitNeed = `return { 'a factor card': document.querySelector('.csv-card:not([hidden])') || document.querySelector('.csv-chain'), 'the chain': document.querySelector('.csv-chain') };`;
async function after(page, o) {
  const out = []; let n = 0;
  const click = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(420); n++; };
  await page.evaluate(() => window.__csv.set({ id: 'plant', start: 5000000, placed: [] })); await page.waitForTimeout(300);
  await click('.csv-card[data-id="hr"]');
  let s = await page.evaluate(() => window.__csv.S()); if (s.placed.length !== 1 || s.placed[0].id !== 'hr' || !s.placed[0].flipped) out.push('a tap on the heat rate card placed ' + JSON.stringify(s.placed));
  await click('.csv-pl[data-k="0"]');
  s = await page.evaluate(() => window.__csv.S()); if (s.placed[0].flipped) out.push('a tap on the placed card did not turn it over');
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the turn: ' + m));
  await click('.csv-rm[data-k="0"]');
  s = await page.evaluate(() => window.__csv.S()); if (s.placed.length) out.push('the × left the card on the chain');
  await click('.csv-card[data-id="coal"]'); await click('.csv-undo');
  s = await page.evaluate(() => window.__csv.S()); if (s.placed.length) out.push('Undo left ' + s.placed.length + ' cards');
  const t = await page.locator('.csv .tk2-tap').nth(1).boundingBox(); await page.mouse.click(t.x + t.width / 2, t.y + t.height / 2); await page.waitForTimeout(400); n++;
  s = await page.evaluate(() => window.__csv.S()); if (s.id !== 'car') out.push('a tap on the Car scene button picked ' + s.id);
  // the quiet start knob (review M6), in every scene: it opens where the start is, sits wholly on screen with its end
  // labels, a real pointer drag along the whole track reaches the least start, then every step up to the greatest
  // (the chain and the meter follow), and the arrow keys step it by one
  for (const id of ['plant', 'car', 'home', 'bulbs']) {
    await page.evaluate(id => { const X = window.__csv; X.set({ id }); const sc = window.ApEnvMath.calculationStudio.CHAINS[id]; X.set({ start: sc.start.value, placed: [] }); }, id); await page.waitForTimeout(250);
    const info = await page.evaluate(() => { const X = window.__csv, s = X.S(), sc = window.ApEnvMath.calculationStudio.CHAINS[s.id], inp = document.querySelector('.csv .tk2-drag .tk2-in');
      const k = document.querySelector('.csv .tk2-drag .tk2-knob').getBoundingClientRect(), r = document.querySelector('.csv-scene').getBoundingClientRect(), G = X.G(), sk = r.width / G.W;
      const ends = [...document.querySelectorAll('.csv-kend')].map(e => e.getBoundingClientRect());
      return { sc: sc.start, start: s.start, val: +inp.value, max: +inp.max, k: [k.left, k.top, k.right, k.bottom], vw: innerWidth, track: G.ktrack.map((v, i) => (i % 2 ? r.top : r.left) + v * sk), ends: ends.map(e => [e.left, e.right]) }; });
    const nSteps = Math.round((info.sc.max - info.sc.min) / info.sc.step);
    if (info.max !== nSteps) out.push(id + ': the knob input runs to ' + info.max + ', not ' + nSteps);
    if (info.val !== Math.round((info.start - info.sc.min) / info.sc.step)) out.push(id + ': the knob opens at ' + info.val + ' for the start ' + info.start);
    if (info.k[0] < 0 || info.k[2] > info.vw) out.push(id + ': the knob is off screen at x ' + info.k[0].toFixed(0) + ' to ' + info.k[2].toFixed(0));
    info.ends.forEach(e => { if (e[0] < 0 || e[1] > info.vw) out.push(id + ': a knob end label is cut'); });
    const [x0, y, x1] = info.track, kx = (info.k[0] + info.k[2]) / 2, ky = (info.k[1] + info.k[3]) / 2;
    await page.mouse.move(kx, ky); await page.mouse.down();
    const seen = new Set(); let atMin = false;
    for (let i = 0; i <= 12; i++) { await page.mouse.move(kx + (x0 - 30 - kx) * i / 12, y); await page.waitForTimeout(10); }
    atMin = (await page.evaluate(() => window.__csv.S().start)) === info.sc.min;
    for (let i = 0; i <= nSteps * 3; i++) { await page.mouse.move(x0 - 30 + (x1 + 60 - x0) * i / (nSteps * 3), y); await page.waitForTimeout(10); seen.add(await page.evaluate(() => window.__csv.S().start)); }
    await page.mouse.up(); await o.settle(page); n++;
    const end = await page.evaluate(() => ({ s: window.__csv.S().start, m: document.querySelector('.csv-metern') ? document.querySelector('.csv-metern').textContent : '' }));
    if (!atMin) out.push(id + ': a drag to the left end did not reach ' + info.sc.min);
    if (end.s !== info.sc.max) out.push(id + ': a drag to the right end stopped at ' + end.s + ' of ' + info.sc.max);
    if (seen.size < nSteps + 1) out.push(id + ': a drag across the track reached ' + seen.size + ' of ' + (nSteps + 1) + ' start values');
    await page.focus('.csv .tk2-drag .tk2-in'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(60);
    const k1 = await page.evaluate(() => window.__csv.S().start); if (k1 !== info.sc.max - info.sc.step) out.push(id + ': ArrowLeft from the top gave ' + k1);
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60);
    const k2 = await page.evaluate(() => window.__csv.S().start); if (k2 !== info.sc.max) out.push(id + ': ArrowRight gave ' + k2);
    const ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push(id + ' after the knob drag: ' + m));
    n++;
  }
  return { out, n };
}

await run({ name: 'Calculation studio', page: '/environmental-science/tools/calculation-studio.html', api: '__csv', premium: false, cueKeys: ['apenv-cs-card'], sceneSel: '.csv-scene', rootSel: '.csv', agreeSrc, states, fitNeed, after,
  // perf: the chain set by script as before, then a real pointer drag of the start knob along its whole track and
  // back with the full chain placed (review M6: re-time once the knob works)
  perf: async page => { for (let i = 0; i < 30; i++) { await page.evaluate(k => window.__csv.set({ id: 'plant', start: 1000000 + 300000 * k, placed: [{ id: 'hr' }, { id: 'coal' }, { id: 'co2' }] }), i); await page.waitForTimeout(16); }
    const t = await page.evaluate(() => { const G = window.__csv.G(), r = document.querySelector('.csv-scene').getBoundingClientRect(), sk = r.width / G.W, k = document.querySelector('.csv .tk2-drag .tk2-knob').getBoundingClientRect(); return { x0: r.left + G.ktrack[0] * sk, x1: r.left + G.ktrack[2] * sk, y: r.top + G.ktrack[1] * sk, kx: (k.left + k.right) / 2, ky: (k.top + k.bottom) / 2 }; });
    await page.mouse.move(t.kx, t.ky); await page.mouse.down();
    for (let i = 0; i <= 60; i++) { await page.mouse.move(t.kx + (t.x0 - t.kx) * i / 60, t.y); await page.waitForTimeout(16); }
    for (let i = 0; i <= 120; i++) { await page.mouse.move(t.x0 + (t.x1 - t.x0) * i / 120, t.y); await page.waitForTimeout(16); }
    for (let i = 0; i <= 120; i++) { await page.mouse.move(t.x1 + (t.x0 - t.x1) * i / 120, t.y); await page.waitForTimeout(16); }
    await page.mouse.up(); } });
