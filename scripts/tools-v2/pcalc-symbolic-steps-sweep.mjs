/* Tools v2 width sweep for AP® Precalculus Symbolic steps (docs/tools-v2-pcalc-symbolic-steps-brief.md); the shared
   checks are in pcalc-lean-sweep-lib.mjs (Premium answered yes in this test only). States: every expression with each
   of its three rewrites, the glass at two places, and once swept to the takeaway; every equation at every stage of the
   safe path, every tempting move, and the finished check. The tool's own check: the dots on the hairline sit at the
   values the cause line prints (= only when exact), the strip under the glass agrees with the verdict; in Solve the pins
   are the crossings of the drawn sides, an extraneous or lost solution is named in the cause line, the check ends on
   the takeaway; no "= ≈", "1x" or "− −" anywhere on the stage.
     node scripts/tools-v2/pcalc-symbolic-steps-sweep.mjs [width] [--shots dir] [--themes light,dark] */
import { sweep } from './pcalc-lean-sweep-lib.mjs';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['pcalc-expr.js', 'pcalc-math.js', 'tools/pcalc-tool-math.js', 'tools/math/symbolic-steps.js']) vm.runInContext(readFileSync(new URL('../../precalculus/assets/' + f, import.meta.url), 'utf8'), ctx);
const SS = ctx.ApPrecalcMath.symbolicSteps, st = [], set = (T, o) => T.set(o);
for (const F of SS.FORMS) F.rw.forEach((R, i) => { const w = F.win; st.push([`same-${F.id}-${i}-a`, set, { tab: 'same', form: F.id, rw: i, gx: +(w[0] + (w[1] - w[0]) * 0.22).toFixed(2) }]); st.push([`same-${F.id}-${i}-b`, set, { tab: 'same', form: F.id, rw: i, gx: +(w[0] + (w[1] - w[0]) * 0.78).toFixed(2) }]); });
st.push(['same-lnsq-swept', set, { tab: 'same', form: 'lnsq', rw: 0, gx: 1, sweep: true }]);
st.push(['same-typed', set, { tab: 'same', form: 'lnsq', typed: 'ln(abs(x))*2', gx: -1 }]);
for (const E of SS.EQS) {
  const path = [];
  st.push([`solve-${E.id}-0`, set, { tab: 'solve', eq: E.id, path: [] }]);
  E.stages.forEach((stage, i) => {
    stage.forEach((m, j) => { if (!m.ok) st.push([`solve-${E.id}-${i + 1}-bad${j}`, set, { tab: 'solve', eq: E.id, path: path.concat([j]) }]); });
    path.push(stage.findIndex(m => m.ok));
    st.push([`solve-${E.id}-${i + 1}`, set, { tab: 'solve', eq: E.id, path: path.slice() }]);
  });
}
function check(T) {
  const out = [], S = T.S, G = T.G(), c = document.querySelector('.ss2 .tk2-cause'), ct = c.textContent, take = c.classList.contains('is-take');
  const stageText = document.querySelector('.ss2').innerText;
  [[/=\s*≈/, '= ≈'], [/(^|[^\d.\w])1x\b/, '1x'], [/[−-]\s[−-]\s?\d/, '− −']].forEach(([re, n]) => { if (re.test(stageText)) out.push('prints "' + n + '"'); });
  const sc = document.querySelector('.ss2-plot').getBoundingClientRect(), k = sc.width / G.W;
  if (S.tab === 'same') {
    const C = T.CMP(); if (!C) return ['no comparison'];
    const fa = C.fa(S.gx), fb = C.fb(S.gx), def = v => isFinite(v) && Math.abs(v) < 1e7;
    const v3 = v => { let s = (+v).toFixed(3).replace(/0+$/, '').replace(/\.$/, ''); if (s === '-0') s = '0'; return (Math.abs(+s - v) < 1e-12 ? '= ' : '≈ ') + s.replace('-', '−'); };
    if (!take) {
      const na = C.F.p.length > 11 ? 'original' : C.F.p, nb = C.R.p.length > 11 ? 'rewrite' : C.R.p;
      if (def(fa) && !ct.includes(na + ' ' + v3(fa))) out.push('cause line lacks ' + na + ' ' + v3(fa) + ': ' + ct);
      if (def(fb) && !ct.includes(nb + ' ' + v3(fb))) out.push('cause line lacks ' + nb + ' ' + v3(fb));
      if (!def(fa) && !ct.includes(na + ' undefined')) out.push('cause line does not say the original is undefined');
      const kd = T.kindAt(S.gx), word = { same: 'equal here', diff: 'not equal here', a: 'only the original here', b: 'only the rewrite here', none: 'neither defined here' }[kd];
      if (!ct.includes(word)) out.push('the strip says ' + kd + ', the cause line: ' + ct);
    }
    const da = document.querySelector('.ss2-dot.is-a'), db = document.querySelector('.ss2-dot.is-b');
    if (def(fa) && G.sy(fa) > G.T && G.sy(fa) < G.B && (!da || Math.abs(+da.getAttribute('cy') - G.sy(fa)) > 0.6)) out.push('the green dot is not at the value');
    if (def(fb) && G.sy(fb) > G.T && G.sy(fb) < G.B && (!db || Math.abs(+db.getAttribute('cy') - G.sy(fb)) > 0.6)) out.push('the orange dot is not at the value');
    const kn = document.querySelector('.ss2 .tk2-handle:not([hidden]) .tk2-knob').getBoundingClientRect();
    if (Math.abs(kn.left + kn.width / 2 - (sc.left + G.sx(S.gx) * k)) > 1.5) out.push('the glass is not at its x');
  } else {
    const L = T.LN(), pins = document.querySelectorAll('.ss2-pin');
    if (pins.length !== L.cr.length) out.push(pins.length + ' pins for ' + L.cr.length + ' crossings');
    const stt = T.status();
    if (!take && stt.extra.length && !/extraneous|not a solution|not solutions/.test(ct)) out.push('an extra crossing, but the cause line does not say so');
    if (!take && stt.lost.length && !/lost/.test(ct)) out.push('a lost solution, but the cause line does not say so');
    if (document.querySelectorAll('.ss2-lost').length !== stt.lost.length) out.push('lost rings do not match');
    const fin = document.querySelector('.ss2-ln.is-final') && !document.querySelector('.ss2-ln.is-bad');
    if (fin && !take) out.push('the check is done but no takeaway');
  }
  return out;
}
await sweep({ page: '/precalculus/tools/symbolic-steps.html', root: '.ss2', scene: '.ss2-scene', ready: '.ss2-svg .ss2-dyn *', premium: true,
  labels: '.ss2-labs .ss2-lab', ticks: '.ss2-static text', knob: '.ss2 .tk2-handle:not([hidden]) .tk2-dot', play: '.ss2-rw', ref: '.ss2-ref',
  keys: ['tk2c:apprecalc-symbolic-steps', 'tk2h:apprecalc-symbolic-steps-rewrite', 'tk2t:apprecalc-symbolic-steps'], hook: 'ApPrecalcSymbolicSteps', states: st, check,
  after: async (page, run, fail, count) => {
    // a real tap on a move button, and Undo
    await page.evaluate(() => window.ApPrecalcSymbolicSteps.set({ tab: 'solve', eq: 'sinfac', path: [] }));
    const bad = await page.$('.ss2-mv[data-j="0"]'); await bad.click(); await page.waitForTimeout(120);
    count(); if (!(await page.evaluate(() => document.querySelector('.ss2-ln.is-bad') && document.querySelectorAll('.ss2-lost').length === 2))) fail('tap', ['tapping "Cancel sin x" did not show two lost solutions']);
    await run('solve-tapped-bad', () => {}, null);
    await page.click('.ss2-mv.is-undo'); await page.waitForTimeout(120);
    count(); if (!(await page.evaluate(() => !document.querySelector('.ss2-ln.is-bad') && document.querySelectorAll('.ss2-mv[data-j]').length === 2))) fail('undo', ['Undo did not bring the moves back']);
  } });
