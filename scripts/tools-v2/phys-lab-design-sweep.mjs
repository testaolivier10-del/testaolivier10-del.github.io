/* Tools v2 sweep for AP® Physics 1 Lab design (docs/tools-v2-phys-lab-design-brief.md), with the shared pieces in
   phys-lean-sweep-lib.mjs.

     node scripts/tools-v2/phys-lab-design-sweep.mjs [widths] [--dark] [--shots dir] [--frames]

   Landmark states: each bench with no reading, two readings, six readings on every axis pair (curved and straight),
   a reading being timed, Take 6, and the Mistakes tab with every slip; then Test yourself. The shared layout probe,
   plus the agreement checks: one drawn point per reading, each at its reading's place on the axes drawn (or sliding
   between two such places); the best fit line only on a straight pair with 3 readings or more, its printed slope and
   quantity the least squares fit's (3 significant figures) and the drawn line that fit; the timer shows the last
   reading (or the run's time while one is timed, never past the reading); in Mistakes the slid points are the slip's
   numbers and the printed results its fit; the cause line's numbers are the picture's. --frames samples every frame
   of a timed reading on each bench and of a slip sliding in. Run one width per process. */
import { start, until, layoutProbe, cueProbe, testYourself, heightOf } from './phys-lean-sweep-lib.mjs';
const S = await start(process.argv);
const PATH = '/physics/tools/lab-design.html', READY = '.ld2-svg .ld2-app *', CUES = ['apphys-ld-pendulum', 'apphys-ld-ramp', 'apphys-ld-spring'];
const LP = { root: '.ld2', scene: '.ld2-scene', labels: '.ld2-svg .ld2-labs text', knobs: '.ld2 .tk2-handle:not([hidden]) .tk2-dot', groups: '.ld2-seg:not([hidden]), .ld2-ax, .ld2-take6:not([hidden])' };
const fails = []; let checks = 0, states = 0;
const shot = async (page, name) => { if (S.SHOTS) await page.screenshot({ path: S.SHOTS + '/' + name, fullPage: (await page.viewportSize()).width < 900 }); };

const agree = () => {
  const out = [], X = document.querySelector('.ld2').__ld, st = X.st, d = X.drawn(), g = X.geo(), B = X.B, b = B.BENCH[st.app];
  const sig3 = x => { const s = Number(x).toPrecision(3); return String(Number(s)) === s.replace(/\.?0+$/, '') ? s : s; };
  const fmt3 = x => { const a = Math.abs(x); if (a === 0) return '0'; const dgt = Math.max(0, 2 - Math.floor(Math.log10(a))); return x.toFixed(dgt); };
  const labs = [...document.querySelectorAll('.ld2-labs text')].map(t => t.textContent.replace(/\s+/g, ' ').trim());
  const ax = st.tab === 'slip' ? (() => { const k = Object.keys(b.lines)[0].split('|'); return [b.xs.findIndex(o => o.id === k[0]), b.ys.findIndex(o => o.id === k[1])]; })() : st.ax[st.app];
  const rg = d.rg, GX = v => g.l + v / rg.x * (g.r - g.l), GY = v => g.b - v / rg.y * (g.b - g.t);
  const rows = st.tab === 'slip' ? X.slipRows() : st.rows[st.app];
  const pts = [...document.querySelectorAll('.ld2-pts circle')];
  if (pts.length !== rows.length) out.push(`${pts.length} points drawn for ${rows.length} readings`);
  const mk = st.tab === 'slip' && st.slip[st.app] >= 0 ? b.mistakes[st.slip[st.app]] : null;
  const want = B.plotted(b, mk ? rows.map(r => mk.rec(r[0], r[1], b.P)) : rows, ax[0], ax[1]);
  if (!st.morph && !st.fly) pts.forEach((c, i) => { const w = want[i]; if (!w) return; if (Math.abs(+c.getAttribute('cx') - GX(w[0])) > 0.6 || Math.abs(+c.getAttribute('cy') - GY(w[1])) > 0.6) out.push(`point ${i} is not at its reading (${c.getAttribute('cx')},${c.getAttribute('cy')} for ${GX(w[0]).toFixed(1)},${GY(w[1]).toFixed(1)})`); });
  pts.forEach((c, i) => { const x = +c.getAttribute('cx'), y = +c.getAttribute('cy'); if (!st.fly && (x < g.l - 1 || x > g.r + 1 || y < g.t - 1 || y > g.b + 1)) out.push(`point ${i} is off the paper`); });
  const A = B.analyse(b, rows, ax[0], ax[1]), line = document.querySelector('.ld2-line.is-fit, .ld2-line.is-ok');
  const straight = !!B.lineOf(b, ax[0], ax[1]);
  if (!st.morph) {
    if (A.fit && !line) out.push('no best fit line on a straight pair with 3 readings');
    if (!A.fit && line) out.push('a line drawn where there is no straight fit');
    if (A.fit && line) { // the drawn line is the fit: its two ends on y = m x + b
      [[+line.getAttribute('x1'), +line.getAttribute('y1')], [+line.getAttribute('x2'), +line.getAttribute('y2')]].forEach(([x, y]) => { const xv = (x - g.l) / (g.r - g.l) * rg.x, yv = (g.b - y) / (g.b - g.t) * rg.y; if (Math.abs(yv - (A.fit.m * xv + A.fit.b)) > rg.y * 0.01) out.push('the drawn line is not the fit'); });
      if (st.tab === 'line' && !labs.some(t => t.startsWith('slope ' + fmt3(A.slope)))) out.push('the slope is not printed as ' + fmt3(A.slope) + ': ' + labs.join(' | '));
      if (!labs.some(t => t.includes(fmt3(A.q)))) out.push('the result is not printed as ' + fmt3(A.q));
    }
    if (st.tab === 'line' && !straight && rows.length >= 3 && !labs.includes('the points curve')) out.push('a curved pair is not named');
    if (mk) { const A2 = B.withMistake(b, rows, mk, ax[0], ax[1]); if (!document.querySelector('.ld2-line.is-slipl')) out.push('no line for the slip'); if (!labs.some(t => t.includes('with the mistake') && t.includes(fmt3(A2.q)))) out.push('the slip result is not printed as ' + fmt3(A2.q)); }
  }
  // the timer: the last reading, or the run's time (never past its reading)
  const tt = document.querySelector('.ld2-timer .ld2-tt'), shownT = tt ? tt.textContent.trim() : '';
  if (st.tab === 'line') {
    if (st.run && st.run.app === st.app) { const v = parseFloat(shownT); if (!(v <= st.run.Tm + 1e-9)) out.push(`timer ${shownT} past the reading ${st.run.Tm}`); if (st.run.done && shownT !== st.run.Tm.toFixed(3) + ' s') out.push(`timer ${shownT} after the run, reading ${st.run.Tm}`); }
    else if (rows.length && shownT !== rows[rows.length - 1][1].toFixed(3) + ' s') out.push(`timer ${shownT} is not the last reading ${rows[rows.length - 1][1]}`);
  }
  const ct = document.querySelector('.ld2 .tk2-cause'), take = ct.classList.contains('is-take'), cz = ct.innerText.replace(/\s+/g, ' ');
  if (!take && !st.morph && A.fit && st.tab === 'line' && !cz.includes(fmt3(A.q))) out.push('cause line ' + cz);
  return out;
};
async function check(page, w, what, name) {
  const r = await page.evaluate(layoutProbe, LP), a = await page.evaluate(agree);
  states++; checks += 14; [...r.out, ...a].forEach(m => fails.push(`${w} ${what}: ${m}`));
  if (name) await shot(page, `${S.W4(w)}-${name}.png`);
}
const X = (page, js) => page.evaluate(`(function(X){ ${js} })(document.querySelector('.ld2').__ld)`);
const waitRun = page => until(page, () => { const s = document.querySelector('.ld2').__ld.st; return !s.run && !s.queue.length && !s.fly && !s.morph; }, null, 30000);
async function runSweep(w) {
  const h = heightOf(w);
  for (const app of ['pendulum', 'ramp', 'spring']) {
    const c = await S.open({ w, h, path: PATH, ready: READY, cue: true, cues: CUES });
    if (app !== 'pendulum') { await c.page.click(`.ld2-seg.is-app .ld2-segb[data-v=${app}]`); await c.page.waitForTimeout(300); }
    const bad = await c.page.evaluate(cueProbe, { scene: '.ld2-scene', labels: '.ld2-svg .ld2-labs text', knobs: '.ld2 .tk2-handle:not([hidden]) .tk2-dot' });
    states++; checks += 2; bad.filter(m => !/clipped/.test(m) || true).forEach(m => fails.push(`${w} first visit ${app}: ${m}`));
    await shot(c.page, `${S.W4(w)}-0-first-${app}.png`); await c.ctx.close();
  }
  const { page, errs, ctx } = await S.open({ w, h, path: PATH, ready: READY, cues: CUES });
  await check(page, w, 'pendulum empty', '1-empty');
  for (const app of ['pendulum', 'ramp', 'spring']) {
    const r = await X(page, `X.set({ app: '${app}', rows: [] }); var b = X.B.BENCH['${app}'], r = ApPhysMath.rng(9); return X.B.spread(b, 6).map(function(x){ return [x, X.B.reading(b, x, r)]; });`);
    await X(page, `X.set({ rows: ${JSON.stringify(r.slice(0, 2))}, ax: [0, 0] })`); await check(page, w, `${app} two readings`);
    const nx = await X(page, 'return X.B.BENCH[X.st.app].xs.length;'), ny = await X(page, 'return X.B.BENCH[X.st.app].ys.length;');
    for (let xi = 0; xi < nx; xi++) for (let yi = 0; yi < ny; yi++) { await X(page, `X.set({ rows: ${JSON.stringify(r)}, ax: [${xi}, ${yi}] })`); await page.waitForTimeout(20); await check(page, w, `${app} six ${xi}/${yi}`, xi === 0 && yi === 1 ? `2-${app}-line` : null); }
    // a real reading: let go of the knob
    await X(page, `X.set({ ax: [0, 1] }); X.read(${app === 'spring' ? 0.3 : 0.5})`); await page.waitForTimeout(app === 'ramp' ? 500 : 400); await check(page, w, `${app} timing`, `3-${app}-timing`);
    await waitRun(page); await check(page, w, `${app} timed`);
  }
  // Take 6 by its button, the axis buttons, the knob by keys
  await X(page, `X.set({ app: 'pendulum', rows: [], ax: [0, 0] })`);
  await page.click('.ld2-take6'); await page.waitForTimeout(600); await check(page, w, 'take 6 running');
  await waitRun(page); await check(page, w, 'take 6 done', '4-take6');
  checks++; if ((await X(page, 'return X.st.rows.pendulum.length;')) !== 6) fails.push(`${w}: Take 6 did not take 6`);
  await page.click('.ld2-ax.is-y'); await page.waitForTimeout(700); await check(page, w, 'y axis tapped');
  checks++; if ((await X(page, 'return X.st.ax.pendulum[1];')) !== 1) fails.push(`${w}: the y axis button did not cycle`);
  await page.focus('.ld2 .tk2-handle:not([hidden]) .tk2-knob'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(150);
  await waitRun(page).catch(() => {}); await check(page, w, 'knob by keys');
  await page.click('.tk2-tab[data-v=slip]'); await page.waitForTimeout(400);
  for (const app of ['pendulum', 'ramp', 'spring']) for (const s of [-1, 0, 1, 2]) { await X(page, `X.set({ app: '${app}', slip: ${s} })`); await page.waitForTimeout(20); await check(page, w, `slip ${app} ${s}`, s === 1 ? `5-slip-${app}` : null); }
  await page.click('.ld2-seg.is-slip .ld2-segb[data-v="0"]'); await page.waitForTimeout(700); await check(page, w, 'slip tapped');
  checks += await testYourself(page, w, '.ld2', fails); await shot(page, `${S.W4(w)}-6-test.png`);
  checks++; if (errs.length) fails.push(`${w}: console ${errs.join('|')}`);
  await ctx.close();
}
async function runFrames(w) {
  const { page, errs, ctx } = await S.open({ w, h: heightOf(w), path: PATH, ready: READY, cues: CUES });
  const busy = () => page.evaluate(() => { const s = document.querySelector('.ld2').__ld.st; return !!(s.run || s.queue.length || s.fly || s.morph); });
  const sample = async (what) => { let n = 0; while (n++ < 3000 && await busy()) { (await page.evaluate(agree)).forEach(m => fails.push(`${w} frames ${what}: ${m}`)); states++; checks++; } };
  for (const app of ['pendulum', 'ramp', 'spring']) { await X(page, `X.set({ app: '${app}', rows: [], ax: [0, 1] }); X.read(${app === 'spring' ? 0.4 : 0.9})`); await sample(app); }
  await page.click('.ld2-take6'); await sample('take 6');
  await page.click('.ld2-ax.is-x'); await sample('axis slide');
  await page.click('.tk2-tab[data-v=slip]'); await page.waitForTimeout(300);
  await page.click('.ld2-seg.is-slip .ld2-segb[data-v="2"]'); await sample('slip slide');
  checks++; if (errs.length) fails.push(`${w} frames: console ${errs.join('|')}`);
  await ctx.close();
}
for (const w of S.WIDTHS) { if (S.FRAMES) await runFrames(w); else await runSweep(w); console.log(`  ${w}${S.DARK ? ' dark' : ''}: done`); }
await S.browser.close(); S.server.close();
console.log(`${states} states, ${checks} checks, ${fails.length} failures${S.DARK ? ' (dark)' : ''}`);
fails.slice(0, 400).forEach(f => console.log('  FAIL ' + f));
process.exit(fails.length ? 1 : 0);
