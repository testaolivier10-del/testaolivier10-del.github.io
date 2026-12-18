/* Tools v2 sweep for AP® Physics 1 Projectile lab (docs/tools-v2-phys-projectile-lab-brief.md), after
   phys-torque-balance-sweep.mjs, with the shared pieces in phys-lean-sweep-lib.mjs.

     node scripts/tools-v2/phys-projectile-lab-sweep.mjs [widths] [--dark] [--shots dir] [--frames]

   Every landmark state of the three Explore tabs (extreme launches included) and Test yourself: the shared layout
   probe, and the agreement checks: the ball's images are at equal times (the ground shadows evenly spaced by vx Δt,
   the wall shadows' gaps growing by g Δt² each step), one image per strobe time up to the time bar; the velocity
   arrows on the ball are vx, vy and v at the time bar to the drawn scale and stay inside the picture; Drop and throw's
   two balls level at every step; the cart's ball right above the cart at every step (seen from the ground) or straight
   above it (seen from the cart); the cause line's numbers are the drawn launch's. --frames samples every frame of
   Watch it in each tab. Run one width per process. */
import { start, until, layoutProbe, cueProbe, testYourself, heightOf } from './phys-lean-sweep-lib.mjs';
const S = await start(process.argv);
const PATH = '/physics/tools/projectile-lab.html', READY = '.pl2-svg .pl2-ball', CUES = ['apphys-pl-launch', 'apphys-pl-drop', 'apphys-pl-cart'];
const LP = { root: '.pl2', scene: '.pl2-scene', labels: '.pl2-svg .pl2-labs text, .pl2 .tk2-tag', knobs: '.pl2 .tk2-handle .tk2-dot' };
const fails = []; let checks = 0, states = 0;
const shot = async (page, name) => { if (S.SHOTS) await page.screenshot({ path: S.SHOTS + '/' + name, fullPage: (await page.viewportSize()).width < 900 }); };

const agree = () => {
  const out = [], T = document.querySelector('.pl2').__pl, st = T.st, d = T.drawn(), L = d.L, vs = T.vs(), g = T.geo();
  const cause = document.querySelector('.pl2 .tk2-cause'), ct = cause.innerText.replace(/\s+/g, ' '), take = cause.classList.contains('is-take'), full = st.f >= 1 - 1e-9;
  const F1 = x => (Math.abs(x) < 0.05 ? 0 : x).toFixed(1).replace('-', '−');
  const S2 = document.querySelector('.pl2-svg').getBoundingClientRect(), k = S2.width / g.W;
  const nImg = (sel) => document.querySelectorAll(sel).length;
  const ts = (() => { const NICE = [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2]; let dt = 2; for (const n of NICE) if (L.T / n <= 12) { dt = n; break; } const a = []; for (let t = 0; t <= L.T + 1e-9; t = Math.round((t + dt) * 1e6) / 1e6) a.push(t); return { dt, a }; })();
  const shown = ts.a.filter(t => t <= d.t + 1e-9).length;
  // arrows: inside the picture, to scale
  document.querySelectorAll('.pl2-vel .pl2-va').forEach(a => { const r = a.getBoundingClientRect(); if (r.left < S2.left - 1 || r.right > S2.right + 1 || r.top < S2.top - 1 || r.bottom > S2.bottom + 1) out.push('a velocity arrow leaves the picture'); });
  const len = c => { const a = document.querySelector('.pl2-vel .pl2-va.' + c); return a ? +a.getAttribute('data-len') : 0; };
  if (st.tab === 'launch') {
    if (nImg('.pl2-ball.is-img') !== shown) out.push(`${nImg('.pl2-ball.is-img')} images for ${shown} strobe times`);
    const xs = [...document.querySelectorAll('.pl2-gsh')].map(e => +e.getAttribute('data-x')), ys = [...document.querySelectorAll('.pl2-wsh')].map(e => +e.getAttribute('data-y'));
    for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - xs[i - 1] - L.vx * ts.dt) > 1e-3) out.push('ground shadows not evenly spaced');
    for (let i = 2; i < ys.length; i++) { if (ys[i] <= 1e-9 || ys[i - 1] <= 1e-9) continue; const dd = (ys[i] - ys[i - 1]) - (ys[i - 1] - ys[i - 2]); if (Math.abs(dd + 9.8 * ts.dt * ts.dt) > 1e-3) { out.push('wall shadow gaps do not grow by gΔt²: ' + dd.toFixed(4)); break; } }
    const vy = L.vy - 9.8 * d.t;
    if (Math.abs(len('is-vx') - Math.abs(L.vx) * vs) > 0.2 && Math.abs(L.vx) * vs > 1.5) out.push('vx arrow ' + len('is-vx') + ' for ' + (L.vx * vs).toFixed(1));
    if (Math.abs(len('is-vy') - Math.abs(vy) * vs) > 0.2 && Math.abs(vy) * vs > 1.5) out.push('vy arrow ' + len('is-vy') + ' for ' + (Math.abs(vy) * vs).toFixed(1));
    if (!take) { if (full) { if (!ct.includes('vx stays ' + F1(L.vx)) || !ct.includes('lands ' + F1(L.R) + ' m')) out.push('cause line ' + ct); }
      else if (!ct.includes('vx ' + F1(L.vx)) || !ct.includes('vy ' + (vy > 0.05 ? '+' : '') + F1(vy))) out.push('cause line at t: ' + ct + ' vy ' + vy); }
  } else if (st.tab === 'drop') {
    const A = [...document.querySelectorAll('.pl2-ball.is-img.is-a')].map(e => +e.getAttribute('cy')), B = [...document.querySelectorAll('.pl2-ball.is-img:not(.is-a)')].map(e => +e.getAttribute('cy'));
    if (A.length !== shown || B.length !== shown) out.push('images ' + A.length + '/' + B.length + ' for ' + shown);
    A.forEach((y, i) => { if (Math.abs(y - B[i]) > 0.11) out.push('the two balls are not level at step ' + i); });
    if (!take && full && !ct.includes('both land at ' + L.T.toFixed(2) + ' s')) out.push('cause line ' + ct);
  } else {
    const balls = [...document.querySelectorAll('.pl2-ball.is-img')].map(e => +e.getAttribute('cx')), ticks = [...document.querySelectorAll('.pl2-tick')].map(e => +e.getAttribute('x1'));
    if (balls.length !== shown) out.push('images ' + balls.length + ' for ' + shown);
    balls.forEach((x, i) => { if (Math.abs(x - ticks[i]) > 0.11) out.push('a ball image not above the cart at step ' + i); });
    if (st.cart.view === 'cart' && balls.some(x => Math.abs(x - balls[0]) > 0.11)) out.push('seen from the cart, not straight up');
    if (!take && full && !ct.includes(L.T.toFixed(2) + ' s')) out.push('cause line ' + ct);
  }
  return out;
};
async function check(page, w, what, name) {
  const r = await page.evaluate(layoutProbe, LP), a = await page.evaluate(agree);
  states++; checks += 10; [...r.out, ...a].forEach(m => fails.push(`${w} ${what}: ${m}`));
  if (name) await shot(page, `${S.W4(w)}-${name}.png`);
  return r;
}
const set = (page, o) => page.evaluate(o => document.querySelector('.pl2').__pl.set(o), o);
const time = (page, f) => page.evaluate(f => document.querySelector('.pl2').__pl.time(f), f);
const tab = async (page, v) => { await page.click(`.tk2-tab[data-v=${v}]`); await page.waitForTimeout(450); };

async function runSweep(w) {
  const h = heightOf(w);
  for (const tv of ['launch', 'drop', 'cart']) {
    const c = await S.open({ w, h, path: PATH, ready: READY, cue: true, cues: CUES });
    if (tv !== 'launch') await tab(c.page, tv);
    await c.page.waitForTimeout(200);
    const bad = await c.page.evaluate(cueProbe, { scene: '.pl2-scene', labels: '.pl2-svg .pl2-labs text, .pl2 .tk2-tag', knobs: '.pl2 .tk2-dot' });
    states++; checks += 2; bad.forEach(m => fails.push(`${w} first visit ${tv}: ${m}`));
    await shot(c.page, `${S.W4(w)}-0-first-${tv}.png`); await c.ctx.close();
  }
  const { page, errs, ctx } = await S.open({ w, h, path: PATH, ready: READY, cues: CUES });
  await check(page, w, 'launch landing', '1-landing');
  for (const [ang, v, hh] of [[85, 30, 40], [0, 30, 40], [-30, 20, 30], [45, 5, 0], [15, 30, 0], [60, 22, 10], [45, 30, 0]]) {
    await set(page, { ang, v, h: hh }); await page.waitForTimeout(80); await check(page, w, `launch ${v} m/s ${ang}° from ${hh} m`, ang === 85 || ang === -30 || v === 5 ? `1-${ang}-${v}-${hh}` : null);
  }
  await set(page, { ang: 35, v: 18, h: 15 });
  for (const f of [0, 0.3, 0.62]) { await time(page, f); await check(page, w, 'launch at ' + f, f === 0.3 ? '1-t03' : null); }
  await page.focus('.pl2 .tk2-handle:not(.is-quiet) .tk2-knob'); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(100);
  await check(page, w, 'launch by keys');
  await page.click('.pl2-watch'); await page.waitForTimeout(700); await check(page, w, 'launch watching', '1-watching');
  await until(page, () => !document.querySelector('.pl2').__pl.st.watch, null, 12000); await page.waitForTimeout(100);
  checks++; if (!(await page.evaluate(() => document.querySelector('.pl2 .tk2-cause').classList.contains('is-take')))) fails.push(`${w}: no takeaway after Watch it`);
  await check(page, w, 'launch watched', '1-watched');
  await tab(page, 'drop'); await check(page, w, 'drop landing', '2-landing');
  for (const [u, hh] of [[1, 5], [25, 40], [25, 5], [6, 40]]) { await set(page, { u, h: hh }); await page.waitForTimeout(80); await check(page, w, `drop ${u} m/s from ${hh} m`, u === 25 && hh === 40 ? '2-far' : null); }
  await time(page, 0.5); await check(page, w, 'drop at 0.5', '2-t05');
  await tab(page, 'cart'); await check(page, w, 'cart landing', '3-landing');
  for (const [u, wv] of [[0, 8], [8, 2], [8, 12], [2, 12]]) { await set(page, { u, w: wv }); await page.waitForTimeout(80); await check(page, w, `cart ${u} m/s, ${wv} m/s up`, u === 8 && wv === 12 ? '3-fast' : null); }
  await time(page, 0.45); await check(page, w, 'cart at 0.45');
  await page.click('.pl2-segb[data-v="cart"]'); await page.waitForTimeout(400); await check(page, w, 'seen from the cart', '3-cartview');
  await time(page, 1); await check(page, w, 'seen from the cart, landed');
  checks += await testYourself(page, w, '.pl2', fails); await shot(page, `${S.W4(w)}-4-test.png`);
  checks++; if (errs.length) fails.push(`${w}: console ${errs.join('|')}`);
  await ctx.close();
}
async function runFrames(w) {
  const { page, errs, ctx } = await S.open({ w, h: heightOf(w), path: PATH, ready: READY, cues: CUES });
  const sample = async (what) => { while (await page.evaluate(() => !!document.querySelector('.pl2').__pl.st.watch)) { (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames ${what}: ${m}`)); states++; checks++; } };
  for (const tv of ['launch', 'drop', 'cart']) { if (tv !== 'launch') await tab(page, tv); await page.click('.pl2-watch'); await sample(tv); }
  // a fast aim drag: the camera zooms while the numbers follow
  await tab(page, 'launch');
  const k = await page.locator('.pl2 .tk2-handle:not(.is-quiet) .tk2-knob').boundingBox();
  await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down();
  for (let i = 0; i < 20; i++) { await page.mouse.move(k.x + 60 + i * 6, k.y - 40 + i * 3); (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames aim drag: ${m}`)); states++; checks++; }
  await page.mouse.up();
  checks++; if (errs.length) fails.push(`${w} frames: console ${errs.join('|')}`);
  await ctx.close();
}
for (const w of S.WIDTHS) { if (S.FRAMES) await runFrames(w); else await runSweep(w); console.log(`  ${w}${S.DARK ? ' dark' : ''}: done`); }
await S.browser.close(); S.server.close();
console.log(`${states} states, ${checks} checks, ${fails.length} failures${S.DARK ? ' (dark)' : ''}`);
fails.slice(0, 80).forEach(f => console.log('  FAIL ' + f));
process.exit(fails.length ? 1 : 0);
