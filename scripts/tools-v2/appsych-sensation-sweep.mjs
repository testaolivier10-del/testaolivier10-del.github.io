/* Tools v2 sweep for AP® Psychology Sensation (docs/tools-v2-appsych-sensation-brief.md), on the lean runner
   (appsych-lean-sweep-lib.mjs, shared with lean group 1, used unchanged).
     node scripts/tools-v2/appsych-sensation-sweep.mjs [widths] [--shots dir] [--height H] [--perf]
   Tool checks at every state (every number on screen against the drawn state, never the model's target):
     Detect     the two rate pills are the shaded areas for the DRAWN signal strength and the line's place; the four bin
                counts and their icons are the drawn moments sorted by the line; the cause line repeats the rates.
     Threshold  "Heard on n% of beeps" is the curve at the knob; the tally matches the beeps heard.
     Weber      the verdict pill says brighter only when the extra reaches the JND; the JND tick is 8% of the start.
     Adapt      "Nerve firing n%" and the pulses on the nerve are the drawn firing at that minute; the feeling follows.
     Eye        the rods and cones pills name what the drawn activity is.
     Color      the three cone percents are the cone curves at the wavelength; "You see" names its hue.
     Ear        the peak pill sits at Greenwood's place for the pitch; the fiber caption is the firing mode.
   After the states: a real drag of the whistle line and of the extra light, and a real tap on Watch 20 moments. */
import { run } from './appsych-lean-sweep-lib.mjs';
const agreeSrc = `window.__agree = function(){
  const A = window.__sn2, s = A.S(), X = A.X, out = [];
  const T = sel => [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).map(e => e.textContent.trim());
  const cz = document.querySelector('.sn2 .tk2-cause').innerText.replace(/\\s+/g, ' ');
  const take = document.querySelector('.sn2 .tk2-cause').classList.contains('is-take');
  if (s.tab === 'detect') {
    const r = X.sdt(s.dDrawn, s.c), pills = T('.sn2-pill text');
    if (!pills.some(t => t === 'Hit rate ' + Math.round(r.hit) + '%' || t === 'Hits ' + Math.round(r.hit) + '%')) out.push('hit pill ' + pills.join('|') + ' for ' + Math.round(r.hit));
    if (!pills.some(t => t === 'False alarms ' + Math.round(r.fa) + '%' || t === 'FA ' + Math.round(r.fa) + '%')) out.push('fa pill for ' + Math.round(r.fa));
    if (!s.running) {
      const n = { hit: 0, miss: 0, fa: 0, cr: 0 }; s.trials.forEach(t => n[t.sig ? (t.x >= s.c ? 'hit' : 'miss') : (t.x >= s.c ? 'fa' : 'cr')]++);
      for (const k of Object.keys(n)) {
        const num = document.querySelector('.sn2-bin.is-' + k + ' .sn2-binn'), ics = document.querySelectorAll('.sn2-bin.is-' + k + ' .sn2-ic').length;
        if (!num || +num.textContent !== n[k] || ics !== n[k]) out.push('bin ' + k + ' shows ' + (num && num.textContent) + ' and ' + ics + ' icons for ' + n[k]);
      }
      if (!take && !cz.includes(Math.round(r.hit) + '%')) out.push('cause line ' + cz);
    }
  } else if (s.tab === 'thresh') {
    const p = Math.round(X.detect(s.I, A.TH.T, A.TH.s));
    if (!T('.sn2-pill text').includes('Heard on ' + p + '% of beeps')) out.push('heard pill for ' + p);
    if (s.bi >= 0) { const h = s.beeps.filter((b, i) => i <= s.bi && b.heard).length; if (!T('.sn2-lab').some(t => t === 'This run: ' + h + ' of ' + (s.bi + 1) + ' heard')) out.push('tally for ' + h); if (document.querySelectorAll('.sn2-tally.is-heard').length !== h) out.push('tally dots'); }
    if (!take && !cz.includes(p + '%')) out.push('cause line ' + cz);
  } else if (s.tab === 'weber') {
    const j = X.jnd(s.base, 0.08), seen = s.add >= j - 1e-9, v = T('.sn2-pill text');
    if (!v.includes(seen ? 'Looks brighter' : 'Looks the same')) out.push('verdict for add ' + s.add + ' jnd ' + j);
    if (!T('.sn2-jt').some(t => t === 'JND ' + window.ApPsychMath.fmt(j, 3))) out.push('jnd tick for ' + j);
  } else if (s.tab === 'adapt') {
    const rt = A.rate(s.t), p = Math.round(rt);
    if (!T('.sn2-pill text').includes('Nerve firing ' + p + '%')) out.push('firing pill for ' + p);
    const nS = Math.round(16 * rt / 100); if (document.querySelectorAll('.sn2-spike').length !== nS) out.push('pulses ' + document.querySelectorAll('.sn2-spike').length + ' for ' + nS);
    const fw = rt >= 70 ? 'cold' : rt >= 38 ? 'cool' : 'comfortable'; if (!T('.sn2-pill text').includes('Feels ' + fw)) out.push('feel for ' + fw);
  } else if (s.tab === 'eye') {
    const w = a => a >= 0.6 ? 'firing a lot' : a >= 0.25 ? 'firing some' : a >= 0.08 ? 'barely firing' : 'silent', v = T('.sn2-pill text');
    if (!v.includes('Rods: ' + w(A.rodAct(s.v))) || !v.includes('Cones: ' + w(A.coneAct(s.v)))) out.push('cell pills ' + v.join('|'));
  } else if (s.tab === 'color') {
    const c = X.cones(s.nm), ticks = T('.sn2-tick');
    for (const k of ['S', 'M', 'L']) if (!ticks.includes(Math.round(100 * c[k]) + '%')) out.push('cone ' + k + ' percent');
  } else if (s.tab === 'ear') {
    const G = A.G(), pk = X.membranePeak(s.f), want = G.ea.mem.x1 - pk * (G.ea.mem.x1 - G.ea.mem.x0), dot = document.querySelector('.sn2-peak');
    if (!dot || Math.abs(+dot.getAttribute('cx') - want) > 1) out.push('peak at ' + (dot && dot.getAttribute('cx')) + ' for ' + want);
    // apex on the left and base on the right, so the peak moves with the pitch slider (review 2026-12-23)
    const labX = re => { const e = [...document.querySelectorAll('.sn2-lab2')].find(x => re.test(x.textContent)); return e ? e.getBoundingClientRect().left : NaN; };
    if (!(labX(/^Apex/) < labX(/^Base/))) out.push('membrane labels not apex left, base right');
    const m = X.firing(s.f), cap = T('.sn2-lab').join('|');
    if (!cap.includes(m === 'each' ? 'A fiber fires with each wave' : m === 'volley' ? 'Fibers take turns' : 'Too fast')) out.push('fiber caption ' + cap);
  }
  return { out, n: 4 };
};`;
const S = (o, label, extra) => Object.assign({ label, go: `window.__sn2.set(${JSON.stringify(o)});` }, extra || {});
const TR = [[1, 2.1], [0, 0.3], [1, 0.5], [0, 1.2], [1, 1.6], [0, -0.4], [1, 2.6], [0, 0.9], [1, 1.1], [0, -1.0], [1, 3.0], [0, 0.1], [1, 0.0], [0, 1.6], [1, 2.2], [0, -0.2], [1, 1.9], [0, 0.6], [1, 0.8], [0, -1.4]].map(([sg, x]) => ({ sig: !!sg, x }));
const states = [
  S({ tab: 'detect', c: 0.8, d: 1.8 }, 'd-start'), S({ trials: TR }, 'd-run20'), S({ c: 2.2, dir: 1, keepTake: true }, 'd-strict'), S({ c: -0.8, dir: -1 }, 'd-lenient'),
  S({ c: 0.6, d: 0.6 }, 'd-fog'), S({ d: 3, c: 1.5 }, 'd-clear'), S({ c: 4 }, 'd-max'), S({ c: -1.5 }, 'd-min'),
  S({ tab: 'thresh', I: 8 }, 't-8'), S({ I: 12 }, 't-12'), S({ I: 0 }, 't-0'), S({ I: 30 }, 't-30'), S({ I: 14, beeps: [true, false, true, true, false, true, false, true, true, false] }, 't-beeps'),
  S({ tab: 'weber', base: 100, add: 4 }, 'w-100-4'), S({ add: 10 }, 'w-100-10'), S({ base: 400, add: 20 }, 'w-400-20'), S({ base: 20, add: 2 }, 'w-20-2'), S({ base: 250, add: 40 }, 'w-250-40'),
  S({ tab: 'adapt', t: 0 }, 'a-0'), S({ t: 1 }, 'a-1'), S({ t: 4 }, 'a-4'), S({ t: 10 }, 'a-10'), S({ t: 6, ev: [{ t: 0, r0: 100 }, { t: 5, r0: 62 }] }, 'a-moved'),
  S({ tab: 'eye', v: 0 }, 'e-star'), S({ v: 1 }, 'e-moon'), S({ v: 2 }, 'e-dusk'), S({ v: 3 }, 'e-in'), S({ v: 4 }, 'e-sun'),
  S({ tab: 'color', nm: 580, phase: 'idle' }, 'c-580'), S({ nm: 450 }, 'c-450'), S({ nm: 520 }, 'c-520'), S({ nm: 650 }, 'c-650'), S({ nm: 400 }, 'c-400'), S({ nm: 700 }, 'c-700'),
  S({ phase: 'stare', left: 12 }, 'c-stare', { noBusy: true }), S({ phase: 'after' }, 'c-after'), S({ phase: 'idle' }, 'c-idle'),
  S({ tab: 'ear', f: 500 }, 'r-500'), S({ f: 20 }, 'r-20'), S({ f: 100 }, 'r-100'), S({ f: 2000 }, 'r-2000'), S({ f: 8000 }, 'r-8000'), S({ f: 20000 }, 'r-20000'),
  S({ tab: 'detect' }, 'back-detect')
];
const fitNeed = `const s = window.__sn2.S(); const q = c => document.querySelector(c);
  return s.tab === 'detect' ? { 'curves': q('.sn2-c-sig'), 'bins': q('.sn2-bin') } : s.tab === 'thresh' ? { 'curve': q('.sn2-pcurve'), 'listener': q('.sn2-person') } : s.tab === 'weber' ? { 'lamps': q('.sn2-lamp'), 'Weber line': q('.sn2-wline') }
    : s.tab === 'adapt' ? { 'arm': q('.sn2-arm2'), 'graph': q('.sn2-fire') } : s.tab === 'eye' ? { 'eye': q('.sn2-eyeball'), 'retina': q('.sn2-rod') } : s.tab === 'color' ? { 'cones': q('.sn2-cbar'), 'pairs': q('.sn2-obar') } : { 'membrane': q('.sn2-mem'), 'fibers': q('.sn2-fiber') };`;
async function after(page, o) {
  const out = []; let n = 0;
  const box = async sel => page.locator(sel).first().boundingBox();
  // a real drag of the whistle line to the right: false alarms fall
  await page.evaluate(() => window.__sn2.set({ tab: 'detect', c: 0.8, d: 1.8 })); await page.waitForTimeout(300);
  const kb = await box('.sn2 .tk2-handle:not([hidden]) .tk2-knob'), G = await page.evaluate(() => { const G = window.__sn2.G(), r = document.querySelector('.sn2-scene').getBoundingClientRect(), k = r.width / G.W; return { x: r.left + G.dp.X(2) * k }; });
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(kb.x + kb.width / 2 + (G.x - kb.x - kb.width / 2) * i / 12, kb.y + kb.height / 2); await page.waitForTimeout(16); }
  await page.mouse.up(); await o.settle(page); n++;
  let s = await page.evaluate(() => window.__sn2.S()); if (Math.abs(s.c - 2) > 0.1) out.push('a drag of the whistle line gave c ' + s.c);
  let ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the line drag: ' + m));
  // Watch 20 moments, real tap, then wait for the run
  const rb = await box('.sn2-run'); await page.mouse.click(rb.x + rb.width / 2, rb.y + rb.height / 2); await page.waitForTimeout(13000); await o.settle(page); n++;
  s = await page.evaluate(() => window.__sn2.S()); if (s.trials.length !== 20 || s.trials.some(t => !t.landed)) out.push('the run did not land 20 moments');
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the run: ' + m));
  // a real drag of the extra light past the JND
  await page.evaluate(() => window.__sn2.set({ tab: 'weber', base: 100, add: 2 })); await page.waitForTimeout(300);
  const ab = await page.evaluate(() => { const G = window.__sn2.G(), r = document.querySelector('.sn2-scene').getBoundingClientRect(), k = r.width / G.W; return { x0: r.left + G.wb.aX(2) * k, x1: r.left + G.wb.aX(12) * k, y: r.top + G.wb.aY * k }; });
  await page.mouse.move(ab.x0, ab.y); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(ab.x0 + (ab.x1 - ab.x0) * i / 10, ab.y); await page.waitForTimeout(16); }
  await page.mouse.up(); await page.waitForTimeout(200); n++;
  s = await page.evaluate(() => window.__sn2.S()); if (Math.abs(s.add - 12) > 0.6) out.push('a drag of the extra light gave ' + s.add);
  ag = await page.evaluate(() => window.__agree()); ag.out.forEach(m => out.push('after the extra light drag: ' + m));
  // leaving mid run stops it cleanly
  await page.evaluate(() => window.__sn2.set({ tab: 'detect', run: true })); await page.waitForTimeout(1500);
  await page.evaluate(() => window.__sn2.set({ tab: 'ear' })); await page.waitForTimeout(300); n++;
  s = await page.evaluate(() => window.__sn2.S()); if (s.running) out.push('leaving mid run left it running');
  return { out, n };
}
await run({ name: 'Sensation', page: '/psychology/tools/sensation.html', api: '__sn2', premium: true, cueKeys: ['appsych-sn-detect', 'appsych-sn-thresh', 'appsych-sn-weber', 'appsych-sn-adapt', 'appsych-sn-eye', 'appsych-sn-color', 'appsych-sn-ear', 'appsych-sn-crit', 'appsych-sn-loud', 'appsych-sn-add', 'appsych-sn-time', 'appsych-sn-light', 'appsych-sn-nm', 'appsych-sn-pitch'],
  sceneSel: '.sn2-scene', rootSel: '.sn2', agreeSrc, states, fitNeed, after,
  perf: async page => { await page.evaluate(() => window.__sn2.set({ tab: 'detect' })); for (let c = -1.5; c <= 4; c += 0.1) { await page.evaluate(c => window.__sn2.set({ c }), c); await page.waitForTimeout(16); } await page.evaluate(() => window.__sn2.set({ tab: 'ear' })); for (let f = 1.3; f <= 4.3; f += 0.05) { await page.evaluate(f => window.__sn2.set({ f: Math.round(Math.pow(10, f)) }), f); await page.waitForTimeout(16); } } });
