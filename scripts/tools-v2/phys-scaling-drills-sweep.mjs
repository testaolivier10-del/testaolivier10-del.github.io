/* Tools v2 sweep for AP® Physics 1 Scaling drills (docs/tools-v2-phys-scaling-drills-brief.md), with the shared pieces
   in phys-lean-sweep-lib.mjs.

     node scripts/tools-v2/phys-scaling-drills-sweep.mjs [widths] [--dark] [--shots dir] [--frames]

   Landmark states: every situation at every factor (One change) and at the corners of the factor grid (Two changes),
   then Test yourself. The shared layout probe, plus the agreement checks: the before bar is one unit and the now bar
   is the factor's units long (the product of each change raised to its power in the equation); the now bar is cut into
   before sized units (one divider per whole unit inside it); the pill prints that factor; the labels on the picture
   print the factors set; the drawn quantity follows the factor (the moon's distance, the stretch, the speed arrow,
   the track's radius, the pendulum's length, the hand's distance); the pendulum's drawn period is √L times the
   ×1 period; the cause line's factors. --frames samples a fast drag of the first handle. Run one width per process. */
import { start, until, layoutProbe, cueProbe, testYourself, heightOf } from './phys-lean-sweep-lib.mjs';
const S = await start(process.argv);
const PATH = '/physics/tools/scaling-drills.html', READY = '.sd2-svg .sd2-bar', RELS = ['gravity', 'spring', 'ke', 'centripetal', 'pendulum', 'torque'], CUES = RELS.map(r => 'apphys-sd-' + r);
const LP = { root: '.sd2', scene: '.sd2-scene', labels: '.sd2-svg .sd2-labs text', knobs: '.sd2 .tk2-handle:not([hidden]) .tk2-dot', groups: '.sd2-seg' };
const fails = []; let checks = 0, states = 0;
const shot = async (page, name) => { if (S.SHOTS) await page.screenshot({ path: S.SHOTS + '/' + name, fullPage: (await page.viewportSize()).width < 900 }); };
const agree = () => {
  const out = [], X = document.querySelector('.sd2').__sd, st = X.st, d = X.drawn(), g = X.geo(), f = X.factor(), ft = X.fTxt(f), k = st.k[st.rel][st.tab];
  const R = window.ApPhysMath.scalingDrills.REL[st.rel], want = Math.pow(k[0], R.vars[0].p) * (st.tab === 'two' ? Math.pow(k[1], R.vars[1].p) : 1);
  if (Math.abs(f - want) > 1e-9) out.push(`factor ${f} for ${want}`);
  const bb = document.querySelector('.sd2-bar.is-before'), nb = document.querySelector('.sd2-bar.is-now'), u = +bb.getAttribute('data-w');
  if (Math.abs(+nb.getAttribute('data-w') - u * f) > 0.15) out.push(`now bar ${nb.getAttribute('data-w')} for ${u}×${f}`);
  if (Math.abs(+bb.getAttribute('width') - u) > 0.05) out.push('before bar is not one unit');
  const divs = document.querySelectorAll('.sd2-div').length, wantDivs = f > 1 ? Math.ceil(f - 1e-9) - 1 : 0;
  if (divs !== wantDivs) out.push(`${divs} dividers for ×${ft}`);
  const labs = [...document.querySelectorAll('.sd2-labs text')].map(t => t.textContent.replace(/\s+/g, ' ').trim());
  if (!labs.includes('×' + ft)) out.push('the pill does not print ×' + ft + ': ' + labs.join(' | '));
  const kt = x => x === 0.5 ? '½' : String(x), s0 = R.vars[0].sym;
  if (!labs.some(t => t.endsWith('×' + kt(k[0])) && t.startsWith(s0))) out.push(`no "${s0} ×${kt(k[0])}" on the picture`);
  if (st.tab === 'two' && !labs.some(t => t.endsWith('×' + kt(k[1])) && t.startsWith(R.vars[1].sym))) out.push(`no "${R.vars[1].sym} ×${kt(k[1])}" on the picture`);
  if (nb.getBoundingClientRect().right > document.querySelector('.sd2-scene').getBoundingClientRect().right) out.push('the now bar leaves the stage');
  const cz = document.querySelector('.sd2 .tk2-cause'), take = cz.classList.contains('is-take');
  if (!take && !cz.innerText.includes('×' + ft)) out.push('cause ' + cz.innerText);
  if (st.rel === 'pendulum' && Math.abs(d.Tn - 1.2 * Math.sqrt(k[0])) > 1e-9) out.push('the pendulum does not swing with T ∝ √L');
  return out;
};
async function check(page, w, what, name) {
  const r = await page.evaluate(layoutProbe, LP), a = await page.evaluate(agree);
  states++; checks += 12; [...r.out, ...a].forEach(m => fails.push(`${w} ${what}: ${m}`));
  if (name) await shot(page, `${S.W4(w)}-${name}.png`);
}
const X = (page, js) => page.evaluate(`(function(X){ ${js} })(document.querySelector('.sd2').__sd)`);
async function runSweep(w) {
  const h = heightOf(w);
  for (const rel of ['gravity', 'pendulum']) {
    const c = await S.open({ w, h, path: PATH, ready: READY, cue: true, cues: CUES });
    if (rel !== 'gravity') { await c.page.click(`.sd2-segb[data-v=${rel}]`); await c.page.waitForTimeout(300); }
    const bad = await c.page.evaluate(cueProbe, { scene: '.sd2-scene', labels: '.sd2-svg .sd2-labs text', knobs: '.sd2 .tk2-handle:not([hidden]) .tk2-dot' });
    states++; checks += 2; bad.forEach(m => fails.push(`${w} first visit ${rel}: ${m}`));
    await shot(c.page, `${S.W4(w)}-0-first-${rel}.png`); await c.ctx.close();
  }
  const { page, errs, ctx } = await S.open({ w, h, path: PATH, ready: READY, cues: CUES });
  for (const rel of RELS) for (const a of [0.5, 1, 2, 3, 4]) { await X(page, `X.set({ rel: '${rel}', k: [${a}, 1] })`); await page.waitForTimeout(15); await check(page, w, `${rel} one ×${a}`, a === 3 ? `1-${rel}` : null); }
  await X(page, `X.set({ rel: 'gravity', k: [1, 1] })`);
  await page.focus('.sd2 .tk2-handle:not([hidden]) .tk2-knob'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120); await check(page, w, 'gravity by keys');
  checks++; if ((await X(page, 'return X.st.k.gravity.one[0];')) !== 2) fails.push(`${w}: the key did not step the factor`);
  await page.click('.sd2-segb[data-v=ke]'); await page.waitForTimeout(300); await check(page, w, 'ke by chip');
  await page.click('.tk2-tab[data-v=two]'); await page.waitForTimeout(400);
  for (const rel of RELS) for (const [a, b] of [[0.5, 0.5], [3, 3], [0.5, 3], [3, 0.5], [2, 2]]) { await X(page, `X.set({ rel: '${rel}', k: [${a}, ${b}] })`); await page.waitForTimeout(15); await check(page, w, `${rel} two ×${a} ×${b}`, a === 3 && b === 3 ? `2-${rel}` : null); }
  checks += await testYourself(page, w, '.sd2', fails); await shot(page, `${S.W4(w)}-3-test.png`);
  checks++; if (errs.length) fails.push(`${w}: console ${errs.join('|')}`);
  await ctx.close();
}
async function runFrames(w) {
  const { page, errs, ctx } = await S.open({ w, h: heightOf(w), path: PATH, ready: READY, cues: CUES });
  for (const rel of RELS) {
    await X(page, `X.set({ rel: '${rel}', k: [1, 1] })`); await page.waitForTimeout(100);
    const kb = await page.locator('.sd2 .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
    await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2); await page.mouse.down();
    for (let i = 0; i < 18; i++) { const dd = (i < 9 ? i : 18 - i) * 22; await page.mouse.move(kb.x + kb.width / 2 + (rel === 'pendulum' || rel === 'centripetal' ? 0 : dd), kb.y + kb.height / 2 + (rel === 'pendulum' ? dd : rel === 'centripetal' ? -dd : 0)); (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames ${rel} drag: ${m}`)); states++; checks++; }
    await page.mouse.up();
  }
  checks++; if (errs.length) fails.push(`${w} frames: console ${errs.join('|')}`);
  await ctx.close();
}
for (const w of S.WIDTHS) { if (S.FRAMES) await runFrames(w); else await runSweep(w); console.log(`  ${w}${S.DARK ? ' dark' : ''}: done`); }
await S.browser.close(); S.server.close();
console.log(`${states} states, ${checks} checks, ${fails.length} failures${S.DARK ? ' (dark)' : ''}`);
fails.slice(0, 400).forEach(f => console.log('  FAIL ' + f));
process.exit(fails.length ? 1 : 0);
