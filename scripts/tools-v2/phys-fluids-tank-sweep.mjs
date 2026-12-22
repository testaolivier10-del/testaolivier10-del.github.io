/* Tools v2 sweep for AP® Physics 1 Fluids tank (docs/tools-v2-phys-fluids-tank-brief.md), with the shared pieces in
   phys-lean-sweep-lib.mjs.

     node scripts/tools-v2/phys-fluids-tank-sweep.mjs [widths] [--dark] [--shots dir] [--frames]

   Every landmark state of the three tabs (every object in every liquid, hung high, part under, slack or on the floor,
   let go and settled, held under by hand; the probe and the hole at their ends; the pipe from wide to narrowest) and
   Test yourself: the shared layout probe, plus the agreement checks: the printed forces add up as printed (scale =
   F_g − F_b, floor = F_g − F_b, hand = F_g − F_b), each arrow's drawn length is its printed force on the drawn scale,
   the water's drawn surface is the start level plus the volume under ÷ the tank's area, the object stays in the
   tank, a floating object's share under is ρ_object/ρ_liquid; the gauge reads ρgh for the drawn probe, the jet lands
   v√(2y/g) out; the pipe's speeds keep A₁v₁ = A₂v₂ and the gauges Bernoulli; the cause line's numbers are the
   drawn ones. --frames samples every frame of a let go in each object and of a hand drag. Run one width per process. */
import { start, until, layoutProbe, cueProbe, testYourself, heightOf } from './phys-lean-sweep-lib.mjs';
const S = await start(process.argv);
const PATH = '/physics/tools/fluids-tank.html', READY = '.ft2-svg .ft2-obj', CUES = ['apphys-ft-buoy', 'apphys-ft-press', 'apphys-ft-flow'];
const LP = { root: '.ft2', scene: '.ft2-scene', labels: '.ft2-svg .ft2-labs text', knobs: '.ft2 .tk2-handle:not([hidden]) .tk2-dot', groups: '.ft2-pick' };
const fails = []; let checks = 0, states = 0;
const shot = async (page, name) => { if (S.SHOTS) await page.screenshot({ path: S.SHOTS + '/' + name, fullPage: (await page.viewportSize()).width < 900 }); };

const agree = () => {
  const out = [], X = document.querySelector('.ft2').__ft, st = X.st, d = X.drawn(), g = X.geo(), GR = 9.8;
  const cause = document.querySelector('.ft2 .tk2-cause'), ct = cause.innerText.replace(/\s+/g, ' '), take = cause.classList.contains('is-take');
  const N2 = x => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('-', '−');
  const len = c => { const a = document.querySelector('.ft2-frc .ft2-ar.' + c); return a ? +a.getAttribute('data-len') : 0; };
  const labs = [...document.querySelectorAll('.ft2-labs text')].map(t => t.textContent.replace(/\s+/g, ' '));
  if (st.tab === 'buoy') {
    const s = X.buoy(), b = st.buoy;
    const r2 = x => Math.round(x * 100 + 1e-9) / 100;
    if (b.hung && !s.slack && Math.abs(s.T2 - r2(s.Fg2 - s.Fb2)) > 1e-9) out.push(`scale ${s.T2} is not ${s.Fg2} − ${s.Fb2}`);
    if (s.slack && Math.abs(s.Fb2 - s.Fg2) > 1e-9) out.push('slack but F_b ≠ F_g');
    if (s.onFloor && Math.abs(s.N2 - r2(Math.max(0, s.Fg2 - s.Fb2))) > 1e-9) out.push('floor force does not add up');
    if (s.held && Math.abs(s.H2 - r2(s.Fg2 - s.Fb2)) > 1e-9) out.push('hand force does not add up');
    // arrows to the drawn scale
    [['is-fg', s.Fg2], ['is-fb', s.Fb2], ['is-sc', b.hung ? s.T2 : 0], ['is-n', s.N2], ['is-hand', Math.abs(s.H2)]].forEach(([c, v]) => { const L = len(c), want = v * d.fs; if (want > 2 && Math.abs(L - want) > 0.15) out.push(`${c} arrow ${L} for ${want.toFixed(1)}`); if (want <= 2 && L > 0) out.push(`${c} arrow drawn for ${v} N`); });
    // the water: start level plus the volume under over the tank's area, drawn where it is
    const ys = +document.querySelector('.ft2-surf').getAttribute('d').match(/M[\d.]+ ([\d.]+)/)[1];
    if (Math.abs(ys - (g.floor - s.Hs * g.ppm)) > 0.11) out.push('the drawn surface is not at the computed level');
    const ob = document.querySelector('.ft2-obj').getBBox(); if (ob.y + ob.height > g.floor + 0.6) out.push('the object is below the tank floor');
    const tk = document.querySelector('.ft2-gback').getBBox(); if (ob.x < tk.x - 0.6 || ob.x + ob.width > tk.x + tk.width + 0.6) out.push('the object is outside the tank');
    if (s.slack || (!b.hung && !s.held && !s.moving && !s.onFloor && s.frac < 0.999)) {
      const o = { wood: 500, ice: 917, aluminum: 2700, ball: 1000 }[b.obj], f = { water: 1000, oil: 800, salt: 1025 }[b.fl];
      if (Math.abs(s.frac - o / f) > 0.005) out.push(`floats with ${s.frac.toFixed(3)} under, want ${(o / f).toFixed(3)}`);
    }
    // the printed numbers
    if (!labs.some(t => t.includes(N2(s.Fg2) + ' N'))) out.push('F_g label missing ' + N2(s.Fg2));
    if (b.hung && !labs.some(t => t === N2(s.T2) + ' N')) out.push('scale tag is not ' + N2(s.T2));
    if (!take && !s.moving) {
      if (b.hung && !s.slack && s.pct > 0 && !ct.includes(N2(s.Fg2) + ' − ' + N2(s.Fb2) + ' = ' + N2(s.T2))) out.push('cause line ' + ct);
      if (s.slack && !(ct.includes(N2(s.Fb2) + ' N') && ct.includes('= weight ' + N2(s.Fg2)))) out.push('cause line (slack) ' + ct);
      if (s.pct > 0 && s.pct < 100 && !ct.includes(s.pct + '% under')) out.push('cause line % ' + ct);
    }
  } else if (st.tab === 'press') {
    const p = X.press(), want = Math.round(p.rho * GR * p.d / 100 + 1e-9) / 10;
    if (Math.abs(p.gauge - want) > 1e-9) out.push(`gauge ${p.gauge} for ρgh ${want}`);
    if (!labs.some(t => t === 'gauge ' + p.gauge.toFixed(1) + ' kPa')) out.push('gauge label');
    const range = Math.sqrt(2 * GR * (1.6 - st.press.yh)) * Math.sqrt(2 * st.press.yh / GR);
    if (Math.abs(d.landX - (d.x1 + range * g.ppm)) > 0.2) out.push('the jet lands at the wrong place');
    if (!labs.some(t => t === N2(p.range) + ' m out')) out.push('range label ' + N2(p.range));
    if (Math.abs(d.py - (d.ySurf + p.d * g.ppm)) > 0.11) out.push('the probe is not at its depth');
    if (!take && (!ct.includes('ρgh ' + p.gauge.toFixed(1) + ' kPa') || !ct.includes((100 + p.gauge).toFixed(1) + ' kPa'))) out.push('cause line ' + ct);
  } else {
    const f = X.flow(), v2 = f.v1 * Math.pow(6 / f.d2, 2), P2 = 200 + 0.5 * 1000 * (f.v1 * f.v1 - v2 * v2) / 1000;
    if (Math.abs(f.v2 - v2) > 1e-9) out.push('continuity');
    if (Math.abs(f.P2 - Math.round(P2 * 10 + 1e-9) / 10) > 1e-9) out.push('Bernoulli ' + f.P2 + ' vs ' + P2);
    const ar = [...document.querySelectorAll('.ft2-frc .ft2-ar')].map(a => +a.getAttribute('data-len'));
    if (ar.length === 2 && Math.abs(ar[1] / ar[0] - v2 / f.v1) > 0.02 * v2 / f.v1) out.push('the speed arrows are not to one scale');
    if (Math.abs(X.pipeR(g.W - 2) - f.d2 / 2 * g.ppcm) > 0.05) out.push('the narrow part is not drawn at its diameter');
    if (!take && (!ct.includes(N2(f.v2) + ' m/s') || !ct.includes(f.P2.toFixed(1) + ' kPa'))) out.push('cause line ' + ct);
  }
  return out;
};
async function check(page, w, what, name) {
  const r = await page.evaluate(layoutProbe, LP), a = await page.evaluate(agree);
  states++; checks += 12; [...r.out, ...a].forEach(m => fails.push(`${w} ${what}: ${m}`));
  if (name) await shot(page, `${S.W4(w)}-${name}.png`);
  return r;
}
const X = (page, js) => page.evaluate(`(function(X){ ${js} })(document.querySelector('.ft2').__ft)`);
const tab = async (page, v) => { await page.click(`.tk2-tab[data-v=${v}]`); await page.waitForTimeout(450); };

async function runSweep(w) {
  const h = heightOf(w);
  for (const tv of ['buoy', 'press', 'flow']) {
    const c = await S.open({ w, h, path: PATH, ready: READY, cue: true, cues: CUES });
    if (tv !== 'buoy') await tab(c.page, tv);
    await c.page.waitForTimeout(250);
    const bad = await c.page.evaluate(cueProbe, { scene: '.ft2-scene', labels: '.ft2-svg .ft2-labs text', knobs: '.ft2 .tk2-dot' });
    states++; checks += 2; bad.forEach(m => fails.push(`${w} first visit ${tv}: ${m}`));
    await shot(c.page, `${S.W4(w)}-0-first-${tv}.png`); await c.ctx.close();
  }
  const { page, errs, ctx } = await S.open({ w, h, path: PATH, ready: READY, cues: CUES });
  await check(page, w, 'buoy start', '1-start');
  for (const obj of ['wood', 'ice', 'aluminum', 'ball']) for (const fl of ['water', 'oil', 'salt']) {
    await X(page, `X.set({ obj: '${obj}', fl: '${fl}', hung: true })`); await page.waitForTimeout(60);
    const rg = await X(page, `var o = { wood: 0.1, ice: 0.08, aluminum: 0.05, ball: 0.12 }['${obj}']; return [0, 1];`);
    for (const hk of [0.60, 0.30, 0.25, 0.20, 0.0]) { await X(page, `X.set({ hook: ${hk} }); X.layout();`); await page.waitForTimeout(30); await check(page, w, `buoy ${obj} in ${fl} hook ${hk}`, obj === 'wood' && fl === 'water' && hk === 0.25 ? '1-part' : obj === 'aluminum' && fl === 'water' && hk === 0 ? '1-al-low' : null); }
    await X(page, 'X.letGo(); X.finish();'); await page.waitForTimeout(40);
    await check(page, w, `buoy ${obj} in ${fl} let go`, obj === 'wood' && fl === 'water' ? '1-float' : obj === 'aluminum' && fl === 'oil' ? '1-sunk' : null);
    await X(page, 'X.hold(0.02);'); await check(page, w, `buoy ${obj} in ${fl} held under`, obj === 'wood' && fl === 'water' ? '1-held' : null);
    await X(page, 'X.hold(0.35);'); await check(page, w, `buoy ${obj} in ${fl} held up`);
    await X(page, 'X.finish(); X.letGo();'); await page.waitForTimeout(30);
  }
  await page.click('.ft2-again'); await page.waitForTimeout(200);
  await tab(page, 'press'); await check(page, w, 'press start', '2-start');
  for (const fl of ['water', 'oil', 'salt']) for (const [dd, yh] of [[0, 0.1], [1.6, 1.5], [0.8, 0.8], [1.25, 0.35]]) { await X(page, `X.set({ fl: '${fl}' }); X.set({ d: ${dd}, yh: ${yh} });`); await page.waitForTimeout(40); await check(page, w, `press ${fl} probe ${dd} hole ${yh}`, fl === 'water' && dd === 1.6 ? '2-deep' : null); }
  await tab(page, 'flow'); await check(page, w, 'flow start', '3-start');
  for (const [d2, v1] of [[6, 0.5], [2, 2], [2, 0.5], [4.5, 1.3], [3, 1]]) { await X(page, `X.set({ d2: ${d2}, v1: ${v1} });`); await page.waitForTimeout(40); await check(page, w, `flow ${d2} cm ${v1} m/s`, d2 === 2 && v1 === 2 ? '3-narrow' : null); }
  // keyboard on the main controls of each tab
  await page.focus('.ft2 .tk2-handle:not([hidden]):not(.is-quiet) .tk2-knob'); for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown'); await page.waitForTimeout(80); await check(page, w, 'flow by keys');
  await tab(page, 'buoy'); await page.focus('.ft2 .tk2-handle:not([hidden]):not(.is-quiet) .tk2-knob'); for (let i = 0; i < 30; i++) await page.keyboard.press('ArrowDown'); await page.waitForTimeout(80); await check(page, w, 'buoy by keys');
  checks++; const stuck = await X(page, 'return X.st.buoy.hook;'); for (let i = 0; i < 30; i++) await page.keyboard.press('ArrowUp'); await page.waitForTimeout(60); if (await X(page, 'return X.st.buoy.hook;') <= stuck) fails.push(`${w}: the hook's keys are stuck`);
  checks += await testYourself(page, w, '.ft2', fails); await shot(page, `${S.W4(w)}-4-test.png`);
  checks++; if (errs.length) fails.push(`${w}: console ${errs.join('|')}`);
  await ctx.close();
}
async function runFrames(w) {
  const { page, errs, ctx } = await S.open({ w, h: heightOf(w), path: PATH, ready: READY, cues: CUES });
  for (const obj of ['wood', 'ice', 'aluminum', 'ball']) {
    await X(page, `X.set({ obj: '${obj}', fl: 'water', hung: true }); X.set({ hook: 0.6 }); X.layout();`); await page.waitForTimeout(60);
    await page.click('.ft2-go'); let n = 0; const t0 = Date.now();
    while (Date.now() - t0 < 9000 && await X(page, 'return !!X.sim();') && ++n) { (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames ${obj} falling: ${m}`)); states++; checks++; }
    (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames ${obj} settled: ${m}`));
    checks++; if (await X(page, 'return !!X.sim();')) fails.push(`${w} frames ${obj}: never came to rest`);
    await page.click('.ft2-go'); await page.waitForTimeout(60);
  }
  // a hand drag of the free object, and a fast hook drag
  await page.click('.ft2-go'); await X(page, 'X.finish();'); await page.waitForTimeout(80);
  const k = await page.locator('.ft2 .tk2-handle:not([hidden]) .tk2-knob').boundingBox();
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 0; i < 16; i++) { await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2 + i * 9); (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames hand drag: ${m}`)); states++; checks++; }
  await page.mouse.up(); const t1 = Date.now();
  while (Date.now() - t1 < 9000 && await X(page, 'return !!X.sim();')) { (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames after the hand: ${m}`)); states++; checks++; }
  checks++; if (errs.length) fails.push(`${w} frames: console ${errs.join('|')}`);
  await ctx.close();
}
for (const w of S.WIDTHS) { if (S.FRAMES) await runFrames(w); else await runSweep(w); console.log(`  ${w}${S.DARK ? ' dark' : ''}: done`); }
await S.browser.close(); S.server.close();
console.log(`${states} states, ${checks} checks, ${fails.length} failures${S.DARK ? ' (dark)' : ''}`);
fails.slice(0, 400).forEach(f => console.log('  FAIL ' + f));
process.exit(fails.length ? 1 : 0);
