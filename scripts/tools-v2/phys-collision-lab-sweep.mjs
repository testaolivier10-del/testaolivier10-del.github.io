/* Tools v2 sweep for AP® Physics 1 Collision lab (docs/tools-v2-phys-collision-lab-brief.md), with the shared pieces
   in phys-lean-sweep-lib.mjs.

     node scripts/tools-v2/phys-collision-lab-sweep.mjs [widths] [--dark] [--shots dir] [--frames]

   Landmark states of the three tabs (every bumper, head-on and chasing runs, gliders that never meet, the heaviest
   and lightest gliders, the squeeze at its ends, the softest and stiffest bumper) at the start, during contact and at
   the end, and Test yourself: the shared layout probe, plus the agreement checks: the ledger's printed momenta add up
   (A + B = the total, before and after, and the after total is the before total); each ledger arrow's drawn length
   is its printed momentum on the drawn scale; the K lost is K before − K after as printed; the gliders never pass
   through each other; the velocity arrows are the gliders' drawn velocities; on the Impulse tab the printed area
   equals the change in momentum and the drawn pulse's area matches it; the cause line's numbers are the ledger's.
   --frames samples every frame of Watch it in each tab. Run one width per process. */
import { start, until, layoutProbe, cueProbe, testYourself, heightOf } from './phys-lean-sweep-lib.mjs';
const S = await start(process.argv);
const PATH = '/physics/tools/collision-lab.html', READY = '.cl2-svg .cl2-glider', CUES = ['apphys-cl-collide', 'apphys-cl-explode', 'apphys-cl-impulse'];
const LP = { root: '.cl2', scene: '.cl2-scene', labels: '.cl2-svg .cl2-labs text', knobs: '.cl2 .tk2-handle:not([hidden]) .tk2-dot', groups: '.cl2-seg' };
const fails = []; let checks = 0, states = 0;
const shot = async (page, name) => { if (S.SHOTS) await page.screenshot({ path: S.SHOTS + '/' + name, fullPage: (await page.viewportSize()).width < 900 }); };

const agree = () => {
  const out = [], X = document.querySelector('.cl2').__cl, st = X.st, d = X.drawn(), g = X.geo(), L = X.ledger(), r = X.run();
  const cause = document.querySelector('.cl2 .tk2-cause'), ct = cause.innerText.replace(/\s+/g, ' ').replace(/−/g, '-'), take = cause.classList.contains('is-take');
  const P3 = x => (Math.abs(x) < 0.0005 ? 0 : x).toFixed(3);
  const r3 = x => Math.round(x * 1000 + (x >= 0 ? 1e-9 : -1e-9)) / 1000;
  const lens = c => [...document.querySelectorAll('.cl2-led .cl2-ar.' + c)].map(a => +a.getAttribute('data-len') * +a.getAttribute('data-dir'));
  if (st.tab !== 'impulse') {
    if (Math.abs(r3(L.pA + L.pB) - L.tot) > 1e-9) out.push('before: A + B is not the total');
    if (Math.abs(r3(L.pA2 + L.pB2) - L.tot2) > 1e-9) out.push('after: A + B is not the total');
    if (L.hits && Math.abs(L.tot2 - L.tot) > 1e-9) out.push(`momentum not kept: ${L.tot} → ${L.tot2}`);
    if (Math.abs(r3(L.Kb - L.Ka) - L.lost) > 1e-9) out.push('K lost does not add up');
    if (st.tab === 'collide' && L.Ka > L.Kb + 0.0011) out.push('kinetic energy grew in a collision');
    if (st.tab === 'explode' && Math.abs(L.Ka - Math.round(0.5 * 600 * (st.explode.x / 100) ** 2 * 1000) / 1000) > 0.0011) out.push('K after is not the spring\'s energy');
    const led = d.led, ps = led.ps;
    const want = { 'is-pa': [L.pA, L.pA2], 'is-pb': [L.pB, L.pB2], 'is-ptot': [L.tot, L.tot2] };
    Object.keys(want).forEach(c => { const got = lens(c), exp = want[c].map(v => v * ps).filter(v => Math.abs(v) >= 2); if (got.length !== exp.length) out.push(`${c}: ${got.length} arrows for ${exp.length}`); else got.forEach((v, i) => { if (Math.abs(v - exp[i]) > 0.15) out.push(`${c} arrow ${v.toFixed(1)} for ${exp[i].toFixed(1)}`); }); });
    // the gliders never pass through each other (faces may squeeze the bumpers only)
    const q = r.at(st.f * r.T); if (q.x2 - q.x1 < 0.24 - 0.0601) out.push(`the gliders overlap: ${(q.x2 - q.x1).toFixed(3)} m apart`);
    const ledT = [...document.querySelectorAll('.cl2-labs text')].map(t => t.textContent.replace(/−/g, '-'));
    if (!ledT.some(t => t.startsWith('p ' + (L.tot > 0.0005 ? '+' : '') + P3(L.tot)))) out.push('the before total is not printed as ' + P3(L.tot));
    if (!ledT.some(t => t === 'K ' + P3(L.Kb) + ' J') || !ledT.some(t => t === 'K ' + P3(L.Ka) + ' J')) out.push('K labels');
    if (!take && st.tab === 'collide' && L.hits && (!ct.includes('p before ' + P3(L.tot)) || !ct.includes('p after ' + P3(L.tot2)))) out.push('cause line ' + ct);
    if (!take && st.tab === 'explode' && (!ct.includes('A ' + P3(L.pA2)) || !ct.includes('B +' + P3(L.pB2)))) out.push('cause line ' + ct);
  } else {
    const J = r3(L.pA - L.pA2);
    if (Math.abs(J - r3(2 * r.m1 * r.v1i)) > 0.0011) out.push(`impulse ${J} is not 2mv ${2 * r.m1 * r.v1i}`);
    const gr = d.graph; if (gr && gr.upto >= r.Tc - 1e-9) { // the drawn pulse's area, by the trapezoid rule on its points
      const pts = document.querySelector('.cl2-curve').getAttribute('points').trim().split(/\s+/).map(p => p.split(',').map(Number));
      let A = 0; for (let i = 1; i < pts.length; i++) A += (pts[i][0] - pts[i - 1][0]) * ((gr.a.b - pts[i][1]) + (gr.a.b - pts[i - 1][1])) / 2;
      const want = J * (gr.a.r - gr.a.l) / gr.T * (gr.a.b - gr.a.t) / gr.F; if (Math.abs(A - want) > 0.02 * want) out.push(`drawn area ${A.toFixed(0)} px² for J ${J} (${want.toFixed(0)})`);
      if (Math.max(...pts.map(p => gr.a.b - p[1])) > gr.a.b - gr.a.t + 0.5) out.push('the pulse leaves the graph');
    }
    if (!take && !ct.includes(P3(J) + ' N·s left')) out.push('cause line ' + ct);
  }
  // velocity arrows: the gliders' velocities now, on one scale
  const q = r.at(st.f * r.T), va = document.querySelector('.cl2-vel .is-va'), vb = document.querySelector('.cl2-vel .is-vb');
  const chk = (el, v, n) => { const want = Math.abs(v) * g.vs; if (want >= 2) { if (!el || Math.abs(+el.getAttribute('data-len') - want) > 0.15) out.push(`${n} velocity arrow`); } else if (el) out.push(`${n} arrow drawn for ${v.toFixed(3)} m/s`); };
  chk(va, q.v1, 'A'); if (st.tab !== 'impulse') chk(vb, q.v2, 'B');
  return out;
};
async function check(page, w, what, name) {
  const r = await page.evaluate(layoutProbe, LP), a = await page.evaluate(agree);
  states++; checks += 12; [...r.out, ...a].forEach(m => fails.push(`${w} ${what}: ${m}`));
  if (name) await shot(page, `${S.W4(w)}-${name}.png`);
  return r;
}
const X = (page, js) => page.evaluate(`(function(X){ ${js} })(document.querySelector('.cl2').__cl)`);
const tab = async (page, v) => { await page.click(`.tk2-tab[data-v=${v}]`); await page.waitForTimeout(450); };
const times = async (page, w, what, shotAt) => { for (const f of [0, 0.25, 0.5, 0.75, 1]) { await X(page, `X.time(${f})`); await page.waitForTimeout(30); await check(page, w, `${what} at ${f}`, f === shotAt ? what.replace(/[^a-z0-9]+/gi, '-') : null); } await X(page, 'X.time(0)'); };

async function runSweep(w) {
  const h = heightOf(w);
  for (const tv of ['collide', 'explode', 'impulse']) {
    const c = await S.open({ w, h, path: PATH, ready: READY, cue: true, cues: CUES });
    if (tv !== 'collide') await tab(c.page, tv);
    await c.page.waitForTimeout(250);
    const bad = await c.page.evaluate(cueProbe, { scene: '.cl2-scene', labels: '.cl2-svg .cl2-labs text', knobs: '.cl2 .tk2-handle:not([hidden]) .tk2-dot' });
    states++; checks += 2; bad.forEach(m => fails.push(`${w} first visit ${tv}: ${m}`));
    await shot(c.page, `${S.W4(w)}-0-first-${tv}.png`); await c.ctx.close();
  }
  const { page, errs, ctx } = await S.open({ w, h, path: PATH, ready: READY, cues: CUES });
  await check(page, w, 'collide start', '1-start');
  for (const e of [0, 0.5, 1]) for (const [mA, mB, vA, vB] of [[0.5, 0.5, 0.8, 0], [1, 0.25, 1.5, -1.5], [0.25, 1, 1.5, 0], [0.75, 0.5, 0.4, -0.3], [0.5, 0.5, 0.3, 0.6], [1, 1, -0.5, -1.2]]) {
    await X(page, `X.set({ e: ${e}, mA: ${mA}, mB: ${mB}, vA: ${vA}, vB: ${vB} })`); await page.waitForTimeout(30);
    if (mA === 1 && mB === 0.25 || mA === 0.5 && vB === 0.6) await times(page, w, `collide e ${e} ${mA}/${mB} kg ${vA}/${vB} m/s`, e === 1 && mA === 1 ? 0.5 : null);
    else await check(page, w, `collide e ${e} ${mA}/${mB} kg ${vA}/${vB} m/s`);
  }
  await page.click('.cl2-again'); await page.waitForTimeout(200);
  await page.click('.cl2-segb[data-v="1"]'); await page.waitForTimeout(150); await check(page, w, 'collide springs (tap)');
  await page.click('.cl2-mb[data-c="A"][data-s="+"]'); await page.waitForTimeout(150); await check(page, w, 'collide A heavier (tap)');
  await page.focus('.cl2 .tk2-handle:not([hidden]) .tk2-knob'); for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowRight'); await page.waitForTimeout(80); await check(page, w, 'collide by keys');
  checks++; const v0 = await X(page, 'return X.st.collide.vA;'); for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft'); if (await X(page, 'return X.st.collide.vA;') >= v0) fails.push(`${w}: the velocity keys are stuck`);
  await page.click('.cl2-watch'); await page.waitForTimeout(500); await check(page, w, 'collide watching', '1-watching');
  await until(page, () => !document.querySelector('.cl2').__cl.st.watch, null, 15000); await page.waitForTimeout(100);
  checks++; if (!(await page.evaluate(() => document.querySelector('.cl2 .tk2-cause').classList.contains('is-take')))) fails.push(`${w}: no takeaway after Watch it`);
  await check(page, w, 'collide watched', '1-watched');
  await page.click('.cl2-back'); await page.waitForTimeout(100); checks++; if (await X(page, 'return X.st.f;') !== 0) fails.push(`${w}: Back to the start did not rewind`);
  await tab(page, 'explode'); await check(page, w, 'explode start', '2-start');
  for (const [mA, mB, x] of [[0.25, 1, 4], [1, 1, 0.5], [0.5, 0.75, 2.5]]) { await X(page, `X.set({ mA: ${mA}, mB: ${mB}, x: ${x} })`); await times(page, w, `explode ${mA}/${mB} kg ${x} cm`, mA === 0.25 ? 0.5 : null); }
  await tab(page, 'impulse'); await check(page, w, 'impulse start', '3-start');
  for (const [k, u, m] of [[50, 1.4, 1], [1600, 1.4, 1], [1600, 0.4, 0.25], [200, 1, 0.5]]) { await X(page, `X.set({ k: ${k}, u: ${u}, mA: ${m} })`); await times(page, w, `impulse k ${k} u ${u} m ${m}`, k === 1600 && u === 1.4 ? 0.75 : null); }
  checks += await testYourself(page, w, '.cl2', fails); await shot(page, `${S.W4(w)}-4-test.png`);
  checks++; if (errs.length) fails.push(`${w}: console ${errs.join('|')}`);
  await ctx.close();
}
async function runFrames(w) {
  const { page, errs, ctx } = await S.open({ w, h: heightOf(w), path: PATH, ready: READY, cues: CUES });
  const sample = async (what) => { let n = 0; while (n++ < 2000 && await page.evaluate(() => !!document.querySelector('.cl2').__cl.st.watch)) { (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames ${what}: ${m}`)); states++; checks++; } };
  for (const [e, vA, vB] of [[0, 1.5, -1.5], [0.5, 0.8, 0], [1, 1.2, -0.4]]) { await X(page, `X.set({ e: ${e}, vA: ${vA}, vB: ${vB}, mA: 0.25, mB: 1 })`); await page.click('.cl2-watch'); await sample(`collide e ${e}`); }
  await tab(page, 'explode'); await page.click('.cl2-watch'); await sample('explode');
  await tab(page, 'impulse'); for (const k of [50, 1600]) { await X(page, `X.set({ k: ${k} })`); await page.click('.cl2-watch'); await sample('impulse ' + k); }
  // a fast drag of A's arrow
  await tab(page, 'collide');
  const kb = await page.locator('.cl2 .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
  await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
  for (let i = 0; i < 20; i++) { await page.mouse.move(kb.x + kb.width / 2 + (i % 2 ? -1 : 1) * i * 6, kb.y + kb.height / 2); (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames arrow drag: ${m}`)); states++; checks++; }
  await page.mouse.up();
  checks++; if (errs.length) fails.push(`${w} frames: console ${errs.join('|')}`);
  await ctx.close();
}
for (const w of S.WIDTHS) { if (S.FRAMES) await runFrames(w); else await runSweep(w); console.log(`  ${w}${S.DARK ? ' dark' : ''}: done`); }
await S.browser.close(); S.server.close();
console.log(`${states} states, ${checks} checks, ${fails.length} failures${S.DARK ? ' (dark)' : ''}`);
fails.slice(0, 400).forEach(f => console.log('  FAIL ' + f));
process.exit(fails.length ? 1 : 0);
