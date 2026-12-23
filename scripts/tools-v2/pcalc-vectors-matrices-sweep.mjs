/* Tools v2 width sweep for AP® Precalculus Vectors and matrices (docs/tools-v2-pcalc-vectors-matrices-brief.md); the
   shared checks are in pcalc-lean-sweep-lib.mjs (Premium answered yes in this test only). States: the four vector modes
   with vectors in every quadrant, each path at three times, each matrix carried and undone, each situation at four days.
   The tool's own check: the tips' knobs at the arrows' ends and the labels' components equal to the vectors; the dot
   product's sign words agree with the angle; the boat at (x(t), y(t)); the unit square's corners at A's columns and its
   area label |det A|, "flipped" exactly when det A < 0; the rack counts equal T^n x0.
     node scripts/tools-v2/pcalc-vectors-matrices-sweep.mjs [width] [--shots dir] [--themes light,dark] */
import { sweep } from './pcalc-lean-sweep-lib.mjs';
const st = [], set = (T, o) => T.set(o);
const VECS = [[[3, 2], [-1, 3]], [[-4, 1], [2, -3]], [[2, -3], [3, 2]], [[-2, -2], [-3, 1]]];
for (const m of ['mag', 'add', 'scale', 'dot']) VECS.forEach((uv, i) => st.push([`vec-${m}-${i}`, set, { tab: 'vec', vmode: m, u: uv[0], v: uv[1], k: [2, -1.5, 0.5, 2][i] }]));
for (const pid of ['line', 'toss', 'circle', 'clock', 'ellipse']) [0.25, 0.5, 1].forEach((f, i) => st.push([`move-${pid}-${i}`, (T, o) => { T.set({ tab: 'move', pid: o.pid }); const P = T.path(); T.set({ t: P.dom[0] + (P.dom[1] - P.dom[0]) * o.f }); }, { pid, f }]));
st.push(['move-line-own', set, { tab: 'move', pid: 'line', A0: [2, -3], d: [-1.5, 2], t: 2.5 }]);
for (const mid of ['shear', 'rotate', 'reflect', 'stretch', 'general', 'flat']) { st.push([`mat-${mid}`, set, { tab: 'mat', mid }]); st.push([`mat-${mid}-half`, set, { tab: 'mat', mid, s: 0.5 }]); }
st.push(['mat-undo', set, { tab: 'mat', mid: 'general', undo: true }]);
st.push(['mat-own', set, { tab: 'mat', M: [[-1.5, 2], [1, 0.5]] }]);
for (const tid of ['bikes', 'bikes2', 'plans']) for (const day of [0, 1, 5, 12]) st.push([`states-${tid}-${day}`, set, { tab: 'states', tid, day }]);
function check(T) {
  const out = [], S = T.S, G = T.G(), VM = T.VM, c = document.querySelector('.vm2 .tk2-cause'), ct = c.textContent, take = c.classList.contains('is-take');
  const all = document.querySelector('.vm2').innerText;
  if (/derivative|instantaneous/i.test(all)) out.push('calculus wording');
  if (/=\s*≈|(^|[^\d.\w])1x\b|[−-]\s[−-]\s?\d|NaN|undefined|Infinity/.test(all)) out.push('a misprint');
  const vT = u => '⟨' + [u[0], u[1]].map(x => String(+(+x).toFixed(3)).replace('-', '−')).join(', ') + '⟩';
  const labs = [...document.querySelectorAll('.vm2-labs .vm2-lab')].map(e => e.textContent);
  const knobAt = (k, x, y) => { const L = document.querySelector('.vm2-scene').getBoundingClientRect(), s = document.querySelector('.vm2-scene svg').getBoundingClientRect().width / G.W, r = k.getBoundingClientRect(); return Math.hypot((r.left + r.width / 2 - L.left) / s - x, (r.top + r.height / 2 - L.top) / s - y) < 1.5; };
  const knobs = [...document.querySelectorAll('.vm2 .tk2-handle:not([hidden]) .tk2-knob')];
  if (S.tab === 'vec') {
    if (!knobs.some(k => knobAt(k, G.sx(S.u[0]), G.sy(S.u[1])))) out.push('no knob at the tip of u');
    if (S.vmode !== 'mag' && S.vmode !== 'scale' && !knobs.some(k => knobAt(k, G.sx(S.v[0]), G.sy(S.v[1])))) out.push('no knob at the tip of v');
    if (labs.some(t => /^u ⟨/.test(t) && t !== 'u ' + vT(S.u))) out.push('the u label is not u');
    if (S.vmode === 'add') { const w = VM.add(S.u, S.v); if (!take && !ct.includes('u + v = ' + vT(w))) out.push('sum wrong: ' + ct); if (labs.some(t => /^u \+ v/.test(t) && t !== 'u + v ' + vT(w))) out.push('sum label wrong'); }
    if (S.vmode === 'scale' && !take && !ct.includes(vT(VM.scale(S.k, S.u)))) out.push('scalar multiple wrong: ' + ct);
    if (S.vmode === 'dot' && !take) { const d = VM.dot(S.u, S.v); if (!ct.includes('= ' + String(d).replace('-', '−')) || !(d > 0 ? /positive/ : d < 0 ? /negative/ : /zero/).test(ct)) out.push('dot product words wrong: ' + ct); }
    if (S.vmode === 'mag' && !take) { const m = Math.hypot(S.u[0], S.u[1]); if (!ct.includes((+m.toFixed(3)).toString().slice(0, 4))) out.push('magnitude not in the cause line: ' + ct); }
  } else if (S.tab === 'move') {
    const P = T.path(), x = P.x(S.t), y = P.y(S.t), b = document.querySelector('.vm2-boat'), m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(b.getAttribute('transform'));
    if (Math.hypot(+m[1] - G.sx(x), +m[2] - G.sy(y)) > 0.8) out.push('the boat is not at (x(t), y(t))');
    if (!take && !ct.includes('x = ' + String(+x.toFixed(3)).replace('-', '−'))) out.push('x(t) not in the cause line: ' + ct);
  } else if (S.tab === 'mat') {
    const B = T.curM(), u = document.querySelector('.vm2-unit').getAttribute('d').replace(/^M/, '').replace(/Z$/, '').split('L').map(p => p.trim().split(/\s+/).map(Number));
    const want = [[0, 0], [1, 0], [1, 1], [0, 1]].map(p => VM.apply(B, p)).map(q => [G.sx(q[0]), G.sy(q[1])]);
    if (u.some((p, i) => Math.hypot(p[0] - want[i][0], p[1] - want[i][1]) > 0.8)) out.push('the unit square is not carried by the drawn matrix');
    const D = VM.det(B), al = labs.find(t => /^area/.test(t));
    if (al) { if (Math.abs(D) < 1e-9 ? !/squashed/.test(al) : !al.startsWith('area ' + String(+Math.abs(D).toFixed(3)))) out.push('area label ' + al + ' but |det| = ' + Math.abs(D)); if (/flipped/.test(al) !== (D < -1e-9)) out.push('"flipped" wrong: ' + al); }
    if (S.s > 0.999 && !take) { const DA = VM.det(S.M); if (!ct.includes('= ' + String(+DA.toFixed(3)).replace('-', '−'))) out.push('det not in the cause line: ' + ct); }
  } else {
    const x = T.stateAt(S.day), a = labs.find(t => /: [\d.]+$/.test(t) && /A/.test(t));
    if (a && Math.abs(+a.split(': ')[1] - +x[0].toFixed(3)) > 1e-6) out.push('the count at A ' + a + ' is not T^n x0 = ' + x[0]);
  }
  return out;
}
await sweep({ page: '/precalculus/tools/vectors-matrices.html', root: '.vm2', scene: '.vm2-scene', ready: '.vm2-svg .vm2-dyn *', premium: true,
  labels: '.vm2-labs .vm2-lab', ticks: '.vm2-dyn .vm2-tk text, .vm2-dyn text.vm2-tkt', knob: '.vm2 .tk2-handle:not([hidden]) .tk2-dot', play: '.vm2-seg', ref: '.vm2-ref',
  keys: ['tk2c:apprecalc-vectors-matrices', 'tk2t:apprecalc-vectors-matrices', 'tk2h:apprecalc-vectors-matrices-u', 'tk2h:apprecalc-vectors-matrices-boat', 'tk2h:apprecalc-vectors-matrices-col', 'tk2h:apprecalc-vectors-matrices-day'], hook: 'ApPrecalcVectorsMatrices', states: st, check,
  after: async (page, run, fail, count) => {
    // a real drag of u's tip moves it; the matrix carried by the player ends at A; Undo returns to I
    await page.evaluate(() => window.ApPrecalcVectorsMatrices.set({ tab: 'vec', vmode: 'add', u: [3, 2], v: [-1, 3] }));
    await page.waitForTimeout(150);
    const k = await page.locator('.vm2 .tk2-handle:not([hidden]) .tk2-knob').first().boundingBox();
    await page.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await page.mouse.down(); await page.mouse.move(k.x + k.width / 2 + 40, k.y + k.height / 2 + 30, { steps: 6 }); await page.mouse.up();
    count(); if (await page.evaluate(() => { const u = window.ApPrecalcVectorsMatrices.S.u; return u[0] === 3 && u[1] === 2; })) fail('drag', ['dragging the tip of u does not move it']);
    await page.evaluate(() => window.ApPrecalcVectorsMatrices.set({ tab: 'mat', mid: 'general' }));
    await page.click('.vm2-btn'); await page.waitForTimeout(900);
    count(); if (await page.evaluate(() => window.ApPrecalcVectorsMatrices.S.s > 0.01)) fail('undo', ['Undo with A⁻¹ does not carry the plane back']);
    await run('after-undo', () => {}, null);
  } });
