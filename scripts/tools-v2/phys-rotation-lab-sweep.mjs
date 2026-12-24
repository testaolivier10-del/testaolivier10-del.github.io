/* Tools v2 sweep for AP® Physics 1 Rotation lab (docs/tools-v2-phys-rotation-lab-brief.md), with the shared pieces in
   phys-lean-sweep-lib.mjs.

     node scripts/tools-v2/phys-rotation-lab-sweep.mjs [widths] [--dark] [--shots dir] [--frames]

   Landmark states: Spin it up at every push and three weight positions, at the start, during the push and coasting;
   the skater at five arm positions and spin phases; the race with the weights in, at the tie and out, at the start,
   mid race and the end; then Test yourself. The shared layout probe, plus the agreement checks: the printed τ, I, α,
   ω and L are the model's at the drawn moment (3 significant figures); the ω arc's sweep is ω on its scale and the L
   arc's sweep is L on its scale (so L stops growing when the push stops); the strip graph's dot is at (t, ω); the
   skater's L arc never changes size while the ω arc follows ω; the wheels sit at their model positions along their
   lanes and the energy tubes are filled to their kinetic energies out of the drop's Mgh; the cause line's numbers.
   --frames samples every frame of Watch it, of the race and of a hand drag. Run one width per process. */
import { start, until, layoutProbe, cueProbe, testYourself, heightOf } from './phys-lean-sweep-lib.mjs';
const S = await start(process.argv);
const PATH = '/physics/tools/rotation-lab.html', READY = '.rl2-svg .rl2-wheel', CUES = ['apphys-rl-spin', 'apphys-rl-skater', 'apphys-rl-race'];
const LP = { root: '.rl2', scene: '.rl2-scene', labels: '.rl2-svg .rl2-labs text', knobs: '.rl2 .tk2-handle:not([hidden]) .tk2-dot', groups: '.rl2-back:not([hidden])' };
const fails = []; let checks = 0, states = 0;
const shot = async (page, name) => { if (S.SHOTS) await page.screenshot({ path: S.SHOTS + '/' + name, fullPage: (await page.viewportSize()).width < 900 }); };
const agree = () => {
  const out = [], X = document.querySelector('.rl2').__rl, st = X.st, d = X.drawn(), g = X.geo(), E = X.EX, W = E.WH;
  const f3 = x => window.ApPhysMath.fmt(x, 3);   // the page's own 3 significant figure format
  const labs = [...document.querySelectorAll('.rl2-labs text')].map(t => t.textContent.replace(/\s+/g, ' ').trim()), has = s => labs.some(t => t.includes(s));
  const ct = document.querySelector('.rl2 .tk2-cause'), take = ct.classList.contains('is-take'), cz = ct.innerText.replace(/\s+/g, ' ');
  const t = st.f * X.tEnd();
  if (st.tab === 'spin') {
    const s = E.spin(st.spin.F, st.spin.r, t), sp = E.spin(st.spin.F, st.spin.r, W.PUSH);
    if (!has('τ = RF = ' + f3(s.tau) + ' N·m')) out.push('τ label');
    if (!has('I ' + f3(s.I) + ' kg·m²')) out.push('I label');
    if (!has('ω ' + f3(s.om) + ' rad/s') && !(s.om === 0 && has('ω 0 rad/s'))) out.push('ω label for ' + f3(s.om) + ': ' + labs.join(' | '));
    if (!has('L = Iω = ' + f3(s.L))) out.push('L label for ' + f3(s.L));
    if (!has('slope α = ' + f3(sp.al) + ' rad/s²')) out.push('α label');
    const OM = W.R * 2.5 * W.PUSH / E.wheelI(0.06), LM = W.R * 2.5 * W.PUSH;
    const aw = document.querySelector('.rl2-arc.is-w'), aL = document.querySelector('.rl2-arc.is-L');
    const ws = s.om * 1.5 * Math.PI / OM, ls = s.L * 1.5 * Math.PI / LM;
    if (ws >= 0.05 ? !aw || Math.abs(+aw.getAttribute('data-sweep') - ws) > 1e-3 : !!aw) out.push(`ω arc ${aw && aw.getAttribute('data-sweep')} for ${ws.toFixed(4)}`);
    if (ls >= 0.05 ? !aL || Math.abs(+aL.getAttribute('data-sweep') - ls) > 1e-3 : !!aL) out.push(`L arc ${aL && aL.getAttribute('data-sweep')} for ${ls.toFixed(4)}`);
    const dot = document.querySelector('.rl2-dot'), gr = d.graph;
    if (st.f > 1e-6) { if (!dot || Math.abs(+dot.getAttribute('cx') - gr.Xt(t)) > 0.6 || Math.abs(+dot.getAttribute('cy') - gr.Yw(s.om)) > 0.6) out.push('the graph dot is not at (t, ω)'); }
    const fa = document.querySelector('.rl2-arw.is-f'); if ((st.f < 1e-6 || t < W.PUSH) !== !!fa) out.push('the push arrow shows when the push does not act (or not when it does)');
    if (fa && Math.abs(+fa.getAttribute('data-len') - st.spin.F * (g.ph ? 30 : 44)) > 0.2) out.push('the push arrow is not F to scale');
    if (!take && !cz.includes('τ ' + f3(sp.tau)) ) out.push('cause ' + cz);
  } else if (st.tab === 'skater') {
    const k = E.skater(st.skater.r), aL = document.querySelector('.rl2-arc.is-L'), aw = document.querySelector('.rl2-arc.is-w');
    if (!aL || Math.abs(+aL.getAttribute('data-sweep') - 1.5 * Math.PI * E.SK.L / 20) > 1e-3) out.push('the L arc changed size');
    if (!aw || Math.abs(+aw.getAttribute('data-sweep') - 1.6 * Math.PI * k.om / E.skater(E.SK.rMin).om) > 1e-3) out.push('the ω arc is not ω');
    if (!has('ω ' + f3(k.om) + ' rad/s') || !has('I ' + f3(k.I) + ' kg·m²') || !has('L ' + f3(k.L)) || !has('K ' + f3(k.K) + ' J')) out.push('skater labels: ' + labs.join(' | '));
    const path = document.querySelector('.rl2-path'); if (Math.abs(+path.getAttribute('rx') - st.skater.r * g.ppm) > 0.2) out.push('the hand path is not r');
    document.querySelectorAll('.rl2-handc').forEach(h => { const dx = +h.getAttribute('cx') - g.cx; if (Math.abs(dx) > st.skater.r * g.ppm + 0.6) out.push('a hand is further out than r'); });
    if (!take && !cz.includes('ω ' + f3(k.om))) out.push('cause ' + cz);
  } else {
    const R = E.race(st.race.r, t), U0 = R.wheel.U0;
    [[R.wheel, 0, d.pw], [R.disk, 1, d.pd]].forEach(([o, k, p]) => {
      // the drawn center sits on its lane at the model's distance down the ramp
      const y0 = g.yTop + k * g.lane + g.Rpx + 2, x = g.x0 + (0.1 + o.s * Math.cos(g.th)) * g.ppm, y = y0 + Math.tan(g.th) * (x - g.x0), cx = x + g.Rpx * Math.sin(g.th), cy = y - g.Rpx * Math.cos(g.th);
      if (Math.abs(p[0] - cx) > 0.5 || Math.abs(p[1] - cy) > 0.5) out.push(`racer ${k} is not at s = ${o.s.toFixed(3)} m`);
      const tb = d['tube' + k], fills = [...document.querySelectorAll('.rl2-fill')].slice(2 * k, 2 * k + 2).map(e => +e.getAttribute('data-h'));
      if (Math.abs(fills[0] - o.Kt / U0 * tb.th) > 0.05 || Math.abs(fills[1] - o.Kr / U0 * tb.th) > 0.05) out.push(`tube ${k} is not its energy`);
      if (o.done && !has(o.T.toFixed(2) + ' s')) out.push(`the finish time ${o.T.toFixed(2)} s is not printed`);
    });
    if (!take && !cz.includes(R.wheel.T.toFixed(2) + ' s vs ' + R.disk.T.toFixed(2) + ' s')) out.push('cause ' + cz);
  }
  return out;
};
async function check(page, w, what, name) {
  const r = await page.evaluate(layoutProbe, LP), a = await page.evaluate(agree);
  states++; checks += 12; [...r.out, ...a].forEach(m => fails.push(`${w} ${what}: ${m}`));
  if (name) await shot(page, `${S.W4(w)}-${name}.png`);
}
const X = (page, js) => page.evaluate(`(function(X){ ${js} })(document.querySelector('.rl2').__rl)`);
const tab = async (page, v) => { await page.click(`.tk2-tab[data-v=${v}]`); await page.waitForTimeout(450); };
async function runSweep(w) {
  const h = heightOf(w);
  for (const tv of ['spin', 'skater', 'race']) {
    const c = await S.open({ w, h, path: PATH, ready: READY, cue: true, cues: CUES });
    if (tv !== 'spin') await tab(c.page, tv);
    await c.page.waitForTimeout(250);
    const bad = await c.page.evaluate(cueProbe, { scene: '.rl2-scene', labels: '.rl2-svg .rl2-labs text', knobs: '.rl2 .tk2-handle:not([hidden]) .tk2-dot' });
    states++; checks += 2; bad.forEach(m => fails.push(`${w} first visit ${tv}: ${m}`));
    await shot(c.page, `${S.W4(w)}-0-first-${tv}.png`); await c.ctx.close();
  }
  const { page, errs, ctx } = await S.open({ w, h, path: PATH, ready: READY, cues: CUES });
  for (const F of [0.5, 1.5, 2.5]) for (const r of [0.06, 0.12, 0.18]) { await X(page, `X.set({ F: ${F}, r: ${r} })`);
    for (const f of [0, 0.2, 0.33, 0.7, 1]) { await X(page, `X.time(${f})`); await page.waitForTimeout(15); await check(page, w, `spin F ${F} r ${r} at ${f}`, F === 2.5 && r === 0.06 && f === 0.7 ? '1-spin' : null); } }
  await X(page, 'X.time(0)');
  await page.focus('.rl2 .tk2-handle:not(.is-quiet):not([hidden]) .tk2-knob'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(80); await check(page, w, 'spin push by keys');
  await page.click('.rl2-watch'); await page.waitForTimeout(500); await check(page, w, 'spin watching');
  await until(page, () => !document.querySelector('.rl2').__rl.st.watch, null, 8000); await page.waitForTimeout(80);
  checks++; if (!(await page.evaluate(() => document.querySelector('.rl2 .tk2-cause').classList.contains('is-take')))) fails.push(`${w}: no takeaway after Watch it`);
  await check(page, w, 'spin watched', '1-spin-end');
  await page.click('.rl2-back'); await page.waitForTimeout(100); checks++; if (await X(page, 'return X.st.f;') !== 0) fails.push(`${w}: Back to the start did not rewind`);
  await tab(page, 'skater');
  for (const r of [0.2, 0.35, 0.5, 0.65, 0.8]) for (const ph of [0, 1.2, 2.6]) { await X(page, `X.set({ r: ${r} }); X.phi(${ph})`); await page.waitForTimeout(15); await check(page, w, `skater r ${r} phase ${ph}`, r === 0.35 && ph === 1.2 ? '2-skater' : null); }
  await page.focus('.rl2 .tk2-handle:not([hidden]) .tk2-knob'); for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(120); await check(page, w, 'skater by keys');
  await tab(page, 'race');
  for (const r of [0, 0.12, 0.18]) { await X(page, `X.set({ r: ${r} })`); for (const f of [0, 0.3, 0.6, 1]) { await X(page, `X.time(${f})`); await page.waitForTimeout(15); await check(page, w, `race r ${r} at ${f}`, r === 0.18 && f === 0.6 ? '3-race' : null); } }
  await X(page, 'X.time(0)'); await page.click('.rl2-watch'); await page.waitForTimeout(400); await check(page, w, 'racing');
  await until(page, () => !document.querySelector('.rl2').__rl.st.watch, null, 8000); await page.waitForTimeout(80); await check(page, w, 'raced', '3-race-end');
  checks += await testYourself(page, w, '.rl2', fails); await shot(page, `${S.W4(w)}-4-test.png`);
  checks++; if (errs.length) fails.push(`${w}: console ${errs.join('|')}`);
  await ctx.close();
}
async function runFrames(w) {
  const { page, errs, ctx } = await S.open({ w, h: heightOf(w), path: PATH, ready: READY, cues: CUES });
  const sample = async (what) => { let n = 0; while (n++ < 2000 && await page.evaluate(() => !!document.querySelector('.rl2').__rl.st.watch)) { (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames ${what}: ${m}`)); states++; checks++; } };
  for (const [F, r] of [[2.5, 0.06], [0.5, 0.18]]) { await X(page, `X.set({ F: ${F}, r: ${r} })`); await page.click('.rl2-watch'); await sample(`spin ${F}/${r}`); }
  await tab(page, 'race'); for (const r of [0, 0.18]) { await X(page, `X.set({ r: ${r} })`); await page.click('.rl2-watch'); await sample('race ' + r); }
  await tab(page, 'skater');
  const kb = await page.locator('.rl2 .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  for (let i = 0; i < 24; i++) { await page.mouse.move(kb.x + kb.width / 2 - i * 9, kb.y + kb.height / 2); (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames hand drag: ${m}`)); states++; checks++; }
  await page.mouse.up();
  checks++; if (errs.length) fails.push(`${w} frames: console ${errs.join('|')}`);
  await ctx.close();
}
for (const w of S.WIDTHS) { if (S.FRAMES) await runFrames(w); else await runSweep(w); console.log(`  ${w}${S.DARK ? ' dark' : ''}: done`); }
await S.browser.close(); S.server.close();
console.log(`${states} states, ${checks} checks, ${fails.length} failures${S.DARK ? ' (dark)' : ''}`);
fails.slice(0, 400).forEach(f => console.log('  FAIL ' + f));
process.exit(fails.length ? 1 : 0);
