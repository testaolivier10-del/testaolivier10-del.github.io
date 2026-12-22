/* Tools v2 sweep for AP® Physics 1 Oscillator lab (docs/tools-v2-phys-oscillator-lab-brief.md), with the shared pieces
   in phys-lean-sweep-lib.mjs.

     node scripts/tools-v2/phys-oscillator-lab-sweep.mjs [widths] [--dark] [--shots dir] [--frames]

   Landmark states of both tabs (track and hanging, light and heavy, soft and stiff, small and largest pulls; the
   pendulum's shortest and longest strings on each planet, both bobs) and Test yourself: the shared layout probe, plus
   the agreement checks: the cart (or mass, or bob) is drawn where x = A cos(2πt/T) puts it; the pen is on it; after
   a few swings the trace on the tape crosses the rest line one period apart on the tape's scale (measured from the
   drawn points, within 1%); the stopwatch reads the elapsed time, then the period once one swing is done, and the
   cause line's period is the same number. --frames runs real time at the screen's frame rate. Run one width per
   process. */
import { start, layoutProbe, cueProbe, testYourself, heightOf } from './phys-lean-sweep-lib.mjs';
const S = await start(process.argv);
const PATH = '/physics/tools/oscillator-lab.html', READY = '.ol2-svg .ol2-paper', CUES = ['apphys-ol-spring', 'apphys-ol-pend'];
const LP = { root: '.ol2', scene: '.ol2-scene', labels: '.ol2-svg .ol2-labs text', knobs: '.ol2 .tk2-handle:not([hidden]) .tk2-dot', groups: '.ol2-seg' };
const fails = []; let checks = 0, states = 0;
const shot = async (page, name) => { if (S.SHOTS) await page.screenshot({ path: S.SHOTS + '/' + name, fullPage: (await page.viewportSize()).width < 900 }); };

const agree = (o) => {
  const out = [], X = document.querySelector('.ol2').__ol, st = X.st, mo = X.mo, g = X.geo(), d = X.drawn(), T = X.period();
  const cause = document.querySelector('.ol2 .tk2-cause'), ct = cause.innerText.replace(/\s+/g, ' '), take = cause.classList.contains('is-take');
  const hang = st.tab === 'spring' && st.spring.hang, x = X.xNow();
  if (mo.run && !mo.held) { const want = mo.A * Math.cos(2 * Math.PI * (mo.t - mo.t0) / T); if (Math.abs(x - want) > 1e-9) out.push('x is not A cos(2πt/T)'); }
  // the drawn object where x puts it, the pen on it
  const pen = X.penAt(x);
  if (st.tab === 'spring' && !hang && Math.abs(d.cx - (g.eq + x * g.ppm)) > 0.05) out.push('the cart is not drawn at x');
  if (hang && Math.abs(d.cy - pen[1]) > 0.05) out.push('the mass is not drawn at x');
  if (st.tab === 'pend' && Math.abs(d.bx - pen[0]) > 0.05) out.push('the bob is not above the pen');
  // the stopwatch and the cause line
  const T2 = (Math.round(T * 100 + 1e-9) / 100).toFixed(2), labs = [...document.querySelectorAll('.ol2-labs text')].map(t => t.textContent);
  const done = mo.run && mo.t - mo.t0 >= T - 1e-6;
  if (done && !labs.includes(T2 + ' s')) out.push('the stopwatch does not show the period ' + T2);
  if (mo.run && !done && !labs.includes(window.ApPhysMath.fixed(mo.t - mo.t0, 2) + ' s')) out.push('the stopwatch does not show the time since letting go: ' + window.ApPhysMath.fixed(mo.t - mo.t0, 2) + ' in ' + labs.join('|'));
  if (!take && !mo.held && !ct.includes(T2 + ' s')) out.push('cause line ' + ct + ' (T ' + T2 + ')');
  // the trace's spacing: crossings of the rest line one period apart on the tape
  const win = (hang ? g.tapeX1 - g.tapeX0 : g.tapeY1 - g.tapeY0) / g.ts;
  if (o && o.trace && mo.run && mo.t - mo.t0 > 2.2 * T && 2.1 * T < win) {
    const pts = document.querySelector('.ol2-trace').getAttribute('points').trim().split(/\s+/).map(p => p.split(',').map(Number));
    pts.shift();   // the first point is cut at the tape's end
    const rest = hang ? (+document.querySelector('.ol2-mid').getAttribute('y1')) : (+document.querySelector('.ol2-mid').getAttribute('x1'));
    const ax = hang ? 1 : 0, tx = hang ? 0 : 1, cr = [];
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1][ax] - rest, b = pts[i][ax] - rest; if (a > 0 && b <= 0 && pts[i][tx] !== pts[i - 1][tx]) cr.push(pts[i - 1][tx] + (pts[i][tx] - pts[i - 1][tx]) * a / (a - b)); }
    if (cr.length >= 2) { const sp = Math.abs(cr[0] - cr[1]) / g.ts; if (Math.abs(sp - T) > 0.01 * T) out.push(`trace spacing ${sp.toFixed(3)} s for T ${T.toFixed(3)} s`); }
    else out.push('the trace does not cross the rest line twice');
  }
  return out;
};
async function check(page, w, what, name, trace) {
  const r = await page.evaluate(layoutProbe, LP), a = await page.evaluate(agree, { trace });
  states++; checks += 12; [...r.out, ...a].forEach(m => fails.push(`${w} ${what}: ${m}`));
  if (name) await shot(page, `${S.W4(w)}-${name}.png`);
}
const X = (page, js) => page.evaluate(`(function(X){ ${js} })(document.querySelector('.ol2').__ol)`);
const tab = async (page, v) => { await page.click(`.tk2-tab[data-v=${v}]`); await page.waitForTimeout(450); };
/* run the motion in fixed small steps (the loop stopped), so the trace is a fine sampling of the drawn positions */
const runFor = (page, secs) => X(page, `var n = Math.round(${secs} * 60); for (var i = 0; i < n; i++) X.advance(1 / 60);`);

async function runSweep(w) {
  const h = heightOf(w);
  for (const tv of ['spring', 'pend']) {
    const c = await S.open({ w, h, path: PATH, ready: READY, cue: true, cues: CUES, reduced: true });
    if (tv !== 'spring') await tab(c.page, tv);
    await c.page.waitForTimeout(250);
    const bad = await c.page.evaluate(cueProbe, { scene: '.ol2-scene', labels: '.ol2-svg .ol2-labs text', knobs: '.ol2 .tk2-handle:not([hidden]) .tk2-dot' });
    states++; checks += 2; bad.forEach(m => fails.push(`${w} first visit ${tv}: ${m}`));
    await shot(c.page, `${S.W4(w)}-0-first-${tv}.png`); await c.ctx.close();
  }
  // reduced motion: the loop does not run by itself, so every state is exactly the one stepped to
  const { page, errs, ctx } = await S.open({ w, h, path: PATH, ready: READY, cues: CUES, reduced: true });
  await check(page, w, 'spring at rest', '1-rest');
  for (const hang of [false, true]) for (const m of [0.25, 1]) for (const k of ['soft', 'stiff']) for (const A of [hang ? 0.12 : 0.2, 0.04, -0.1]) {
    await X(page, `X.set({ hang: ${hang}, m: ${m}, k: '${k}' }); X.release(${A});`); await runFor(page, 0.4); await check(page, w, `spring ${hang ? 'hanging' : 'track'} ${m} kg ${k} A ${A} early`);
    await runFor(page, 2.4); await check(page, w, `spring ${hang ? 'hanging' : 'track'} ${m} kg ${k} A ${A}`, A === 0.04 ? null : `1-${hang ? 'h' : 't'}-${m}-${k}`.replace('.', ''), true);
  }
  await page.click('.ol2-again'); await page.waitForTimeout(150);
  await page.click('.ol2-mb[data-s="+"]'); await page.waitForTimeout(120); await check(page, w, 'spring heavier (tap)');
  await page.click('.ol2-segb[data-v="stiff"]'); await page.waitForTimeout(120); await check(page, w, 'spring stiff (tap)');
  await tab(page, 'pend'); await check(page, w, 'pendulum at rest', '2-rest');
  for (const pl of ['earth', 'moon', 'mars']) for (const L of [0.5, 2.0, 1.25]) for (const bob of ['light', 'heavy']) {
    await X(page, `X.set({ pl: '${pl}', L: ${L}, bob: '${bob}' }); X.release(${L === 1.25 ? -15 : 12});`); await runFor(page, 0.3); await check(page, w, `pendulum ${pl} ${L} m ${bob} early`);
    if (bob === 'heavy') { await runFor(page, pl === 'moon' ? 9 : 4.5); await check(page, w, `pendulum ${pl} ${L} m ${bob}`, L === 2 ? `2-${pl}-${L}` : null, true); }
  }
  // the bob's knob by keys: it moves and it does not get stuck
  const base = await X(page, 'return X.mo.run ? X.mo.A : 0;');
  await page.focus('.ol2 .tk2-handle:not([hidden]):not(.is-quiet) .tk2-knob'); for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60);
  checks++; const amp = await X(page, 'return X.mo.run ? X.mo.A : null;'); if (amp !== Math.min(15, base + 8)) fails.push(`${w}: the bob's keys moved it from ${base} to ${amp}`);
  await page.focus('.ol2 .tk2-handle.is-quiet .tk2-knob'); for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowUp'); await page.waitForTimeout(60); await check(page, w, 'pendulum length by keys');
  checks += await testYourself(page, w, '.ol2', fails); await shot(page, `${S.W4(w)}-4-test.png`);
  checks++; if (errs.length) fails.push(`${w}: console ${errs.join('|')}`);
  await ctx.close();
}
async function runFrames(w) {
  const { page, errs, ctx } = await S.open({ w, h: heightOf(w), path: PATH, ready: READY, cues: CUES });
  for (const tv of ['spring', 'pend']) {
    if (tv === 'pend') await tab(page, 'pend');
    // a real drag and let go, then real frames
    const kb = await page.locator('.ol2 .tk2-handle:not([hidden]):not(.is-quiet) .tk2-knob').boundingBox();
    await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
    for (let i = 0; i < 10; i++) { await page.mouse.move(kb.x + kb.width / 2 + i * 7, kb.y + kb.height / 2); (await page.evaluate(agree, {})).forEach(m => fails.push(`${w} frames ${tv} drag: ${m}`)); states++; checks++; }
    await page.mouse.up(); await page.waitForTimeout(150);
    const t0 = Date.now(); while (Date.now() - t0 < 4500) { (await page.evaluate(agree, {})).forEach(m => fails.push(`${w} frames ${tv}: ${m}`)); states++; checks++; }
    (await page.evaluate(agree, { trace: true })).forEach(m => fails.push(`${w} frames ${tv} trace: ${m}`));
  }
  checks++; if (errs.length) fails.push(`${w} frames: console ${errs.join('|')}`);
  await ctx.close();
}
for (const w of S.WIDTHS) { if (S.FRAMES) await runFrames(w); else await runSweep(w); console.log(`  ${w}${S.DARK ? ' dark' : ''}: done`); }
await S.browser.close(); S.server.close();
console.log(`${states} states, ${checks} checks, ${fails.length} failures${S.DARK ? ' (dark)' : ''}`);
fails.slice(0, 400).forEach(f => console.log('  FAIL ' + f));
process.exit(fails.length ? 1 : 0);
