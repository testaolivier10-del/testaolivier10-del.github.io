/* Tools v2 sweep for AP® Physics 1 Energy bar charts (docs/tools-v2-phys-energy-bar-charts-brief.md), after
   phys-torque-balance-sweep.mjs, with the shared pieces in phys-lean-sweep-lib.mjs.

     node scripts/tools-v2/phys-energy-bar-charts-sweep.mjs [widths] [--dark] [--shots dir] [--frames]

   Every landmark state of the four tabs (each track, the floor in and out of the system, each lift speed, runs mid
   way and at their end) and Test yourself: the shared layout probe, and the agreement checks: each tube's value is the
   model's ledger for the drawn state and its liquid's height is that value on the one drawn scale; the stores add up
   (the total is the start energy when nothing outside works; the start plus friction's work when the floor is out;
   the cable's work in the lift); the cause line's numbers are the tubes'. --frames samples every frame of a run in each
   tab. Run one width per process. */
import { start, until, layoutProbe, cueProbe, testYourself, heightOf } from './phys-lean-sweep-lib.mjs';
const S = await start(process.argv);
const PATH = '/physics/tools/energy-bar-charts.html', READY = '.eb2-svg .eb2-tube', CUES = ['apphys-eb-skate', 'apphys-eb-spring', 'apphys-eb-friction', 'apphys-eb-lift'];
const LP = { root: '.eb2', scene: '.eb2-scene', labels: '.eb2-svg text, .eb2 .tk2-tag, .eb2-spd, .eb2-seg', knobs: '.eb2 .tk2-handle .tk2-dot' };
const fails = []; let checks = 0, states = 0;
const shot = async (page, name) => { if (S.SHOTS) await page.screenshot({ path: S.SHOTS + '/' + name, fullPage: (await page.viewportSize()).width < 900 }); };

const agree = () => {
  const out = [], T = document.querySelector('.eb2').__eb, st = T.st, E = window.ApPhysMath.energyBarCharts;
  const L = E.ledger(st.s0, st.now, T.sys()), cols = T.cols() || [], Emax = T.Emax();
  const EJ = x => { const a = Math.abs(x), s = x < -1e-9 ? '−' : ''; if (a < 0.05) return '0 J'; if (a < 100) return s + a.toFixed(1) + ' J'; if (a < 1000) return s + Math.round(a) + ' J'; return s + (a / 1000).toFixed(2) + ' kJ'; };
  const want = { K: L.now.K, Ug: L.now.Ug, Us: L.now.Us, Eth: L.now.Eth, Wc: L.work.cable, Wf: L.work.fric, tot: L.totalNow };
  const tubes = [...document.querySelectorAll('.eb2-tube')].map(e => ({ k: e.getAttribute('data-k'), v: +e.getAttribute('data-v'), h: +e.getAttribute('data-h') }));
  if (!tubes.length) out.push('no tubes');
  tubes.forEach(t => {
    if (Math.abs(t.v - want[t.k]) > 1e-4 * Math.max(1, Math.abs(want[t.k]))) out.push(`tube ${t.k} ${t.v} for ${want[t.k]}`);
    const c = cols.find(x => x.k === t.k); if (c && Math.abs(t.h - Math.abs(t.v) * c.scale) > 0.01) out.push(`tube ${t.k} drawn ${t.h} px for ${(Math.abs(t.v) * c.scale).toFixed(2)}`);
  });
  const by = Object.fromEntries(tubes.map(t => [t.k, t.v])), E0 = st.s0.E0;
  if (st.tab === 'lift') { if (Math.abs(by.Wc - (by.K + by.Ug)) > 1e-5 + 1e-6 * Math.abs(by.Wc)) out.push('cable work is not K + Ug'); }
  else if (st.tab === 'friction' && !st.friction.floorIn) { if (Math.abs(by.tot - (E0 + by.Wf)) > 1e-6 * E0) out.push('total is not start + friction work'); }
  else if (Math.abs(by.tot - E0) > 1e-6 * Math.max(1, E0)) out.push(`total ${by.tot} is not the start ${E0}`);
  // the tallest liquid fits the glass
  tubes.forEach(t => { const c = cols.find(x => x.k === t.k); if (c && Math.abs(t.v) > Emax * 1.0001 + 1e-9) out.push('a tube over the scale'); });
  const cause = document.querySelector('.eb2 .tk2-cause'), ct = cause.innerText.replace(/\s+/g, ' ');
  if (!cause.classList.contains('is-take')) {
    ['K', 'Ug', 'tot'].forEach(k => { if (by[k] != null && !ct.includes(EJ(by[k]))) out.push(`cause line lacks ${k} ${EJ(by[k])}: ${ct}`); });
    if (st.tab === 'lift' && !ct.includes(Math.round(st.now.P) + ' W')) out.push('cause line power: ' + ct);
  }
  return out;
};
async function check(page, w, what, name) {
  const r = await page.evaluate(layoutProbe, LP), a = await page.evaluate(agree);
  states++; checks += 10; [...r.out, ...a].forEach(m => fails.push(`${w} ${what}: ${m}`));
  if (name) await shot(page, `${S.W4(w)}-${name}.png`);
  return r;
}
const set = (page, o) => page.evaluate(o => document.querySelector('.eb2').__eb.set(o), o);
const go = page => page.evaluate(() => document.querySelector('.eb2').__eb.go());
const tab = async (page, v) => { await page.click(`.tk2-tab[data-v=${v}]`); await page.waitForTimeout(450); };
const settled = page => until(page, () => { const st = document.querySelector('.eb2').__eb.st; return !st.playing; }, null, 25000);

async function runSweep(w) {
  const h = heightOf(w);
  for (const tv of ['skate', 'spring', 'friction', 'lift']) {
    const c = await S.open({ w, h, path: PATH, ready: READY, cue: true, cues: CUES });
    if (tv !== 'skate') await tab(c.page, tv);
    await c.page.waitForTimeout(200);
    const bad = await c.page.evaluate(cueProbe, { scene: '.eb2-scene', labels: '.eb2-svg text, .eb2 .tk2-tag, .eb2-spd, .eb2-seg', knobs: '.eb2 .tk2-dot' });
    states++; checks += 2; bad.forEach(m => fails.push(`${w} first visit ${tv}: ${m}`));
    await shot(c.page, `${S.W4(w)}-0-first-${tv}.png`); await c.ctx.close();
  }
  const { page, errs, ctx } = await S.open({ w, h, path: PATH, ready: READY, cues: CUES });
  await check(page, w, 'skate landing', '1-landing');
  // a real drag of the skater's knob up the far side, then let go
  const k = await page.locator('.eb2 .tk2-handle .tk2-knob').boundingBox(), sc = await page.locator('.eb2-scene').boundingBox();
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); await page.mouse.move(sc.x + sc.width * (w >= 640 ? 0.5 : 0.82), sc.y + sc.height * 0.2, { steps: 8 });
  await check(page, w, 'skate held'); await page.mouse.up(); await page.waitForTimeout(700); await check(page, w, 'skate riding', '1-riding');
  for (const tr of ['hill', 'drop']) { await page.click(`.eb2-segb[data-v="${tr}"]`); await page.waitForTimeout(300); await check(page, w, 'track ' + tr, '1-' + tr); await go(page); await page.waitForTimeout(900); await check(page, w, 'track ' + tr + ' riding'); }
  await tab(page, 'spring'); await check(page, w, 'spring landing', '2-landing');
  for (const xc of [0.05, 0.45]) { await set(page, { xc }); await check(page, w, 'spring ' + xc); }
  await go(page); await page.waitForTimeout(500); await check(page, w, 'spring launched', '2-run');
  await page.waitForTimeout(2500); await check(page, w, 'spring on the ramp', '2-ramp');
  await tab(page, 'friction'); await check(page, w, 'friction landing', '3-landing');
  await set(page, { h: 3 }); await go(page); await page.waitForTimeout(1400); await check(page, w, 'friction sliding', '3-run');
  await settled(page); await check(page, w, 'friction stopped, floor in', '3-end');
  await page.click('.eb2-segb[data-v="out"]'); await page.waitForTimeout(300); await check(page, w, 'friction stopped, floor out', '3-out');
  await set(page, { h: 0.5 }); await go(page); await settled(page); await check(page, w, 'friction 0.5 m, floor out');
  await tab(page, 'lift'); await check(page, w, 'lift landing', '4-landing');
  await set(page, { H: 10 }); await go(page); await page.waitForTimeout(1500); await check(page, w, 'lift rising', '4-run');
  await page.click('.eb2-segb[data-v="2"]'); await page.waitForTimeout(800); await check(page, w, 'lift 2 m/s');
  await settled(page); await check(page, w, 'lift at the top', '4-end');
  await set(page, { H: 2 }); await check(page, w, 'lift 2 m');
  checks += await testYourself(page, w, '.eb2', fails); await shot(page, `${S.W4(w)}-5-test.png`);
  checks++; if (errs.length) fails.push(`${w}: console ${errs.join('|')}`);
  await ctx.close();
}
async function runFrames(w) {
  const { page, errs, ctx } = await S.open({ w, h: heightOf(w), path: PATH, ready: READY, cues: CUES });
  const sample = async (what, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms && await page.evaluate(() => document.querySelector('.eb2').__eb.st.playing)) { (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames ${what}: ${m}`)); states++; checks++; } };
  await go(page); await sample('skate', 5000);
  for (const tv of ['spring', 'friction', 'lift']) { await tab(page, tv); await go(page); await sample(tv, tv === 'spring' ? 5000 : 20000); }
  await tab(page, 'friction'); await page.click('.eb2-segb[data-v="out"]'); await go(page); await sample('friction floor out', 20000);
  checks++; if (errs.length) fails.push(`${w} frames: console ${errs.join('|')}`);
  await ctx.close();
}
for (const w of S.WIDTHS) { if (S.FRAMES) await runFrames(w); else await runSweep(w); console.log(`  ${w}${S.DARK ? ' dark' : ''}: done`); }
await S.browser.close(); S.server.close();
console.log(`${states} states, ${checks} checks, ${fails.length} failures${S.DARK ? ' (dark)' : ''}`);
fails.slice(0, 80).forEach(f => console.log('  FAIL ' + f));
process.exit(fails.length ? 1 : 0);
