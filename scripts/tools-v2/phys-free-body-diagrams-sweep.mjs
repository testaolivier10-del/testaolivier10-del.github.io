/* Tools v2 sweep for AP® Physics 1 Free body diagrams (docs/tools-v2-phys-free-body-diagrams-brief.md), after
   phys-torque-balance-sweep.mjs, with the shared pieces in phys-lean-sweep-lib.mjs.

     node scripts/tools-v2/phys-free-body-diagrams-sweep.mjs [widths] [--dark] [--shots dir] [--frames]

   Every landmark state of both Explore tabs and Test yourself. At each state: the shared layout probe (nothing
   clipped, labels 4 px apart, text 11 px or more, no knob on a label, cause line two rows on a phone, no sideways
   scroll) and the agreement checks: each drawn arrow's length is its force times the drawn scale; each pill's
   number is its arrow's force; static friction equals the push and stays under μs F_N; kinetic friction is μk F_N;
   the cause line's numbers and result word are those of the drawn arrows; the crate is the largest object.
   --frames samples every frame of a slide (start, speeding up, the detent, slowing, the stop and the takeaway, the
   worker letting go at 6 m/s) and checks the same agreement on each frame. Run one width per process. */
import { start, until, layoutProbe, cueProbe, testYourself, heightOf } from './phys-lean-sweep-lib.mjs';
const S = await start(process.argv);
const PATH = '/physics/tools/free-body-diagrams.html', READY = '.fb2-svg .fb2-crate', CUES = ['apphys-fbd-push', 'apphys-fbd-draw'];
const LP = { root: '.fb2', scene: '.fb2-scene', labels: '.fb2-svg text:not(.fb2-stencil), .fb2-spd, .fb2-seg-l', groups: '.fb2-pill', knobs: '.fb2 .tk2-handle .tk2-dot', larger: ['.fb2-crate', '.fb2-pill, .fb2-worker .fb2-torso'] };
const fails = []; let checks = 0, states = 0;
const shot = async (page, name) => { if (S.SHOTS) await page.screenshot({ path: S.SHOTS + '/' + name, fullPage: (await page.viewportSize()).width < 900 }); };

/* Runs in the page: the drawn arrows, pills and cause line against each other and the physics. */
const agree = () => {
  const out = [], T = document.querySelector('.fb2').__fb, st = T.st, g = T.geo();
  const cause = document.querySelector('.fb2 .tk2-cause'), ct = cause.innerText.replace(/\s+/g, ' '), take = cause.classList.contains('is-take');
  const vis = e => e.style.display !== 'none';
  const arr = [...document.querySelectorAll('.fb2-arr .fb2-a')].filter(vis);
  const N = x => Math.round(x) + ' N';
  if (st.tab === 'push') {
    const s = st.push, W = s.m * 9.8, lim = 0.5 * W, fk = 0.4 * W, by = {};
    arr.forEach(a => { by[a.getAttribute('data-sym')] = { mag: +a.getAttribute('data-mag'), len: +a.getAttribute('data-len'), ang: +a.getAttribute('data-ang') }; });
    Object.entries(by).forEach(([k, a]) => { if (Math.abs(a.len - a.mag * g.ppN) > 0.15) out.push(`${k} drawn ${a.len} px for ${a.mag.toFixed(1)} N at ${g.ppN.toFixed(3)} px/N`); });
    if (!by.F_g || Math.abs(by.F_g.mag - W) > 1e-6) out.push('F_g is not mg');
    if (!by.F_N || Math.abs(by.F_N.mag - W) > 1e-6) out.push('F_N is not mg on the level floor');
    const P = by.F_A ? by.F_A.mag : 0;
    if (by.f_s) { if (Math.abs(by.f_s.mag - P) > 1e-6) out.push('static friction ' + by.f_s.mag + ' is not the push ' + P); if (by.f_s.mag > lim + 1e-6) out.push('static friction over its limit'); if (s.slide) out.push('static friction while sliding'); }
    if (by.f_k) { if (Math.abs(by.f_k.mag - fk) > 1e-6) out.push('kinetic friction is not μk F_N'); if (!s.slide) out.push('kinetic friction at rest'); }
    if (!by.f_s && !by.f_k && P > 0.5) out.push('a push and no friction');
    const SYM = { grav: 'F_g', normal: 'F_N', applied: 'F_A', fric: by.f_s ? 'f_s' : 'f_k' };
    document.querySelectorAll('.fb2-pill').forEach(p => { if (!vis(p)) return; const a = by[SYM[p.getAttribute('data-k')]]; if (!a) out.push('a pill with no arrow: ' + p.textContent); else if (!p.textContent.includes('= ' + N(a.mag))) out.push('pill ' + p.textContent + ' against ' + a.mag.toFixed(1)); });
    if (!take) {
      if (!ct.includes('push ' + N(P))) out.push('cause line push: ' + ct + ' drawn ' + P);
      const fr = by.f_s ? by.f_s.mag : by.f_k ? by.f_k.mag : 0;
      if (!ct.includes('friction ' + N(fr))) out.push('cause line friction: ' + ct);
      const res = cause.getAttribute('data-res'), net = P - fr;
      if (res === 'rest' && s.slide) out.push('says at rest while sliding');
      if (res === 'up' && !(s.slide && net > 1e-6)) out.push('says speeds up with net ' + net);
      if (res === 'down' && !(s.slide && net < -1e-6)) out.push('says slows down with net ' + net);
      if (res === 'steady' && !(s.slide && Math.abs(net) < 1e-6)) out.push('says steady with net ' + net);
      if (!s.slide && !ct.includes(N(lim))) out.push('the friction limit is not named: ' + ct);
    }
    const spd = document.querySelector('.fb2-spd-n'); if (spd && spd.textContent !== 'v = ' + s.v.toFixed(1) + ' m/s') out.push('speed ' + spd.textContent + ' for ' + s.v.toFixed(2));
  } else {
    const real = [...document.querySelectorAll('.fb2-arr .fb2-a.is-real')].filter(vis);
    if (st.draw.show && !real.length) out.push('Show the forces shows nothing');
    real.forEach(a => { if (Math.abs(+a.getAttribute('data-len') - +a.getAttribute('data-mag') * g.ppD) > 0.15) out.push('a real force not to scale'); });
    if (!st.draw.show && real.length) out.push('the real forces show while hidden');
    const mine = [...document.querySelectorAll('.fb2-mine .fb2-a')].filter(vis);
    if (mine.length !== st.draw.arrows.length) out.push(`${mine.length} arrows drawn for ${st.draw.arrows.length}`);
  }
  return out;
};
async function check(page, w, what) {
  const r = await page.evaluate(layoutProbe, LP); const a = await page.evaluate(agree);
  states++; checks += 10;
  [...r.out, ...a].forEach(m => fails.push(`${w} ${what}: ${m}`));
  return r;
}
const setPush = (page, v) => page.evaluate(v => { const k = document.querySelector('.fb2 .tk2-handle .tk2-knob'); const T = document.querySelector('.fb2').__fb; k.focus(); const h = T.st.push; k.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true })); const steps = Math.round(v / 5); for (let i = 0; i < steps; i++) k.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); }, v);
const settle = (page) => until(page, () => { const s = document.querySelector('.fb2').__fb.st.push; return Math.abs(s.shown - s.push) < 0.06; }, null, 4000);

async function runSweep(w) {
  const h = heightOf(w);
  for (const tv of ['push', 'draw']) {
    const c = await S.open({ w, h, path: PATH, ready: READY, cue: true, cues: CUES });
    if (tv === 'draw') { await c.page.click('.tk2-tab[data-v=draw]'); await c.page.waitForTimeout(400); }
    const bad = await c.page.evaluate(cueProbe, { scene: '.fb2-scene', labels: '.fb2-svg text:not(.fb2-stencil), .fb2-pill, .fb2-spd, .fb2-seg, .fb2-sits', knobs: '.fb2 .tk2-dot' });
    states++; checks += 2; bad.forEach(m => fails.push(`${w} first visit ${tv}: ${m}`));
    await shot(c.page, `${S.W4(w)}-0-first-${tv}.png`); await c.ctx.close();
  }
  const { page, errs, ctx } = await S.open({ w, h, path: PATH, ready: READY, cues: CUES });
  const hs = new Set();
  const ck = async (what, name) => { const r = await check(page, w, what); if (w <= 640) hs.add(r.causeH); if (name) await shot(page, `${S.W4(w)}-${name}.png`); };
  await ck('push landing', '1-landing');
  await setPush(page, 100); await settle(page); await ck('push 100 N, stuck', '1-stuck');
  await setPush(page, 195); await settle(page); await ck('push 195 N, at the limit');
  await setPush(page, 250); await page.waitForTimeout(500); await ck('push 250 N, speeding up', '1-sliding');
  // the detent: at 155 N while sliding the push is set to kinetic friction
  await setPush(page, 155); await page.waitForTimeout(400);
  const steady = await page.evaluate(() => { const s = document.querySelector('.fb2').__fb.st.push; return { slide: s.slide, push: s.push }; });
  checks++; if (!(steady.slide && Math.abs(steady.push - 156.8) < 1e-9)) fails.push(`${w}: the detent did not set the push to 156.8 N while sliding (${JSON.stringify(steady)})`);
  await page.waitForTimeout(300); await ck('push = kinetic friction, steady', '1-steady');
  await setPush(page, 60); await page.waitForTimeout(250); await ck('push 60 N, slowing down', '1-slowing');
  await until(page, () => !document.querySelector('.fb2').__fb.st.push.slide, null, 15000); await page.waitForTimeout(200);
  const tk = await page.evaluate(() => document.querySelector('.fb2 .tk2-cause').classList.contains('is-take')); checks++; if (!tk) fails.push(`${w}: no takeaway when the crate stopped`);
  await ck('stopped, takeaway', '1-takeaway');
  await page.click('.fb2-seg .fb2-segb[data-m="60"]'); await page.waitForTimeout(300); await ck('60 kg, push 60 N', '1-load60');
  await setPush(page, 300); await page.waitForTimeout(500); await ck('60 kg, push 300 N');
  await page.click('.fb2-seg .fb2-segb[data-m="20"]'); await page.waitForTimeout(200); await ck('20 kg, push 300 N', '1-load20-fast');
  await until(page, () => document.querySelector('.fb2').__fb.st.push.letgo > 0, null, 15000); await page.waitForTimeout(150);
  await ck('the worker let go', '1-letgo');
  // after the crate comes to rest with no push, a tap on the knob (no value change) must not bring back the last
  // sliding line: at rest, static friction 0, net 0 (review fix, 2026-12-18)
  await until(page, () => !document.querySelector('.fb2').__fb.st.push.slide, null, 15000); await page.waitForTimeout(200);
  { const b = await page.locator('.fb2 .tk2-handle .tk2-knob').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150);
    const r = await page.evaluate(() => { const c = document.querySelector('.fb2 .tk2-cause'); return { t: c.innerText.replace(/\s+/g, ' '), res: c.getAttribute('data-res'), take: c.classList.contains('is-take'), v: document.querySelector('.fb2').__fb.st.push.v, P: document.querySelector('.fb2').__fb.st.push.shown }; });
    checks++; if (r.take || r.res !== 'rest' || !/friction 0 N/.test(r.t) || !/net 0/.test(r.t) || !/at rest/.test(r.t) || r.v !== 0) fails.push(`${w}: at rest after a knob tap the cause line reads "${r.t}" (res ${r.res}, push ${r.P}, v ${r.v})`);
    await ck('at rest after a knob tap', '1-rest-tap'); }
  await page.click('.fb2-again'); await page.waitForTimeout(400); await ck('start over');
  // Draw it
  await page.click('.tk2-tab[data-v=draw]'); await page.waitForTimeout(450); await ck('draw landing', '2-landing');
  for (const sit of ['rest', 'stuck', 'slide', 'rope']) {
    await page.selectOption('.fb2-sitsel', sit); await page.waitForTimeout(300);
    await page.evaluate(() => { const T = document.querySelector('.fb2').__fb; [[270, 90, 'grav'], [90, 90, 'normal'], [0, 70, 'applied'], [180, 60, 'fric'], [30, 80, 'tension']].forEach(q => { const m = T.newArrow(q[0], q[1], false); m.a.kind = q[2]; }); T.layout(); });
    await page.waitForTimeout(200);
    // repaint with the kinds named
    await page.evaluate(() => { const b = document.querySelector('.fb2-show'); b.click(); b.click(); });
    await page.waitForTimeout(300); await ck('draw ' + sit + ', five arrows', '2-' + sit + '-mine');
    await page.click('.fb2-show'); await page.waitForTimeout(350); await ck('draw ' + sit + ', shown', '2-' + sit + '-shown');
    await page.click('.fb2-show'); await page.waitForTimeout(200);
  }
  // draw by pointer: from the dot up and to the left; the menu opens
  const dot = await page.locator('.fb2-dot').boundingBox();
  await page.click('.fb2-again'); await page.waitForTimeout(200);
  await page.mouse.move(dot.x + dot.width / 2, dot.y + dot.height / 2); await page.mouse.down(); await page.mouse.move(dot.x - 40, dot.y - 60, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(250);
  const menu = await page.evaluate(() => { const m = document.querySelector('.fb2-menu'); if (!m) return 'no menu'; const r = m.getBoundingClientRect(), s = document.querySelector('.fb2-scene').getBoundingClientRect(); return r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1 ? 'menu clipped' : ''; });
  checks++; if (menu) fails.push(`${w} draw: ${menu}`);
  await shot(page, `${S.W4(w)}-2-menu.png`);
  await page.click('.fb2-menu .fb2-mb[data-k="normal"]'); await page.waitForTimeout(200); await ck('drawn by pointer, named');
  checks += await testYourself(page, w, '.fb2', fails);
  await shot(page, `${S.W4(w)}-3-test.png`);
  if (w <= 640) { checks++; if (hs.size > 3) fails.push(`${w}: cause line heights ${[...hs]}`); }
  checks++; if (errs.length) fails.push(`${w}: console ${errs.join('|')}`);
  await ctx.close();
}

async function runFrames(w) {
  const { page, errs, ctx } = await S.open({ w, h: heightOf(w), path: PATH, ready: READY, cues: CUES });
  const sample = async (what, ms) => { const t0 = Date.now(); let n = 0; while (Date.now() - t0 < ms) { const a = await page.evaluate(agree); a.forEach(m => fails.push(`${w} frames ${what}: ${m}`)); n++; checks++; } states += n; };
  await setPush(page, 260); await sample('push to 260 N', 1500);
  await setPush(page, 155); await sample('to the detent', 700);
  await setPush(page, 40); await sample('slowing to a stop', 3000);
  await page.click('.fb2-seg .fb2-segb[data-m="20"]'); await setPush(page, 300); await sample('to the let go', 4000);
  checks++; if (errs.length) fails.push(`${w} frames: console ${errs.join('|')}`);
  await ctx.close();
}

for (const w of S.WIDTHS) { if (S.FRAMES) await runFrames(w); else await runSweep(w); console.log(`  ${w}${S.DARK ? ' dark' : ''}: done`); }
await S.browser.close(); S.server.close();
console.log(`${states} states, ${checks} checks, ${fails.length} failures${S.DARK ? ' (dark)' : ''}`);
fails.slice(0, 80).forEach(f => console.log('  FAIL ' + f));
process.exit(fails.length ? 1 : 0);
