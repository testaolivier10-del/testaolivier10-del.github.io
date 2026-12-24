/* Tools v2 width sweep for AP® Precalculus Rate of change (docs/tools-v2-pcalc-rate-of-change-brief.md); the shared
   checks are in pcalc-lean-sweep-lib.mjs. States: every situation with 2, 3 and 4 equal intervals at the start, the
   middle and the end of its domain and a short and a wide width; the estimate with the input at the ends and inside,
   on concave up, concave down and mixed intervals. The tool's own check: the drawn bars stand in proportion to the
   slopes and in their order; the cause line prints the slopes of the drawn ramps, "increasing" or "decreasing" from
   their signs, the rate of change from how they change, the concavity to match; the estimate pill is the point on
   the drawn secant line and the over or under word matches which dot is higher; no calculus words.
     node scripts/tools-v2/pcalc-rate-of-change-sweep.mjs [width] [--shots dir] [--themes light,dark] */
import { sweep } from './pcalc-lean-sweep-lib.mjs';
const st = [], set = (T, o) => T.set(o);
const DOM = { taxi: [0, 10, 0.25], ball: [0, 4, 0.1], cubic: [0, 4.5, 0.1], cooling: [0, 10, 0.25], growth: [0, 10, 0.25], learning: [0, 12, 0.25] };
for (const [ctx, [a0, a1, s]] of Object.entries(DOM)) {
  const w = a1 - a0, r = v => Math.round(v / s) * s;
  for (const n of [2, 3, 4]) for (const [d, at] of [[r(w / 10), 0], [r(w / 10), 0.5], [r(w / (n + 0.5)), 0], [r(w / 10), 1]]) st.push([`equal-${ctx}-n${n}-d${d}-at${at}`, set, { tab: 'equal', ctx, n, d, a: +(a0 + (w - n * d) * at).toFixed(4) }]);
  for (const [p, q, x] of [[0.1, 0.6, 0.35], [0.1, 0.6, 0.1], [0.3, 0.9, 0.85], [0, 1, 0.5]]) st.push([`est-${ctx}-${p}-${q}-${x}`, set, { tab: 'estimate', ctx, p: r(a0 + w * p), q: r(a0 + w * q), x0: r(a0 + w * x) }]);
}
function check(T) {
  const out = [], S = T.S, G = T.G(), c = document.querySelector('.rc2 .tk2-cause'), ct = c.textContent, f = T.F();
  const n3 = v => { const s = T.RC.n(v, 3); return (s === '-0' ? '0' : s).replace('-', '−'); };
  const all = document.querySelector('.rc2').innerText;
  if (/derivative|instantaneous|at a (de|in)creasing rate/i.test(all)) out.push('calculus wording on the stage');
  if (/=\s*≈|(^|[^\d.\w])1x\b|[−-]\s[−-]\s?\d/.test(all)) out.push('a misprint (= ≈, 1x or − −)');
  if (S.tab === 'equal') {
    const sc = T.secs(), ms = sc.map(s => s.m);
    const word = ms.every((m, i) => !i || m > ms[i - 1] + 1e-6) ? 'rising' : ms.every((m, i) => !i || m < ms[i - 1] - 1e-6) ? 'falling' : null;
    if (innerWidth >= 700 && !ct.includes('slopes ' + ms.map(n3).join(', '))) out.push('cause line slopes "' + ct + '" are not ' + ms.map(n3).join(', '));
    if (innerWidth < 640 && word && !ct.includes('slopes ' + word)) out.push('cause line does not say the slopes are ' + word);
    const bl = [...document.querySelectorAll('.rc2-labs .rc2-lab')].map(e => e.textContent);
    ms.forEach(m => { if (!bl.includes(n3(m))) out.push('no bar label ' + n3(m)); });
    const bars = [...document.querySelectorAll('.rc2-bar')];
    if (bars.length !== ms.length) out.push(bars.length + ' bars for ' + ms.length + ' slopes');
    const hs = bars.map(b => +b.getAttribute('height')), mx = Math.max(...ms.map(Math.abs));
    ms.forEach((m, i) => { if (Math.abs(m) > mx * 0.05 && Math.abs(hs[i] / Math.max(...hs) - Math.abs(m) / mx) > 0.03) out.push('bar ' + (i + 1) + ' is not in proportion'); });
    const ramps = [...document.querySelectorAll('.rc2-ramp')];
    ramps.forEach((r, i) => { const s = sc[i], y1 = +r.getAttribute('y1'), y2 = +r.getAttribute('y2'); if (Math.abs(y1 - G.sy(s.fa)) > 0.6 || Math.abs(y2 - G.sy(s.fb)) > 0.6) out.push('ramp ' + (i + 1) + ' is not on the curve'); });
    const up = ms.every((m, i) => !i || m > ms[i - 1] + 1e-6), dn = ms.every((m, i) => !i || m < ms[i - 1] - 1e-6);
    if (up && !/rate of change (is )?increasing[\s\S]*concave up/.test(ct)) out.push('rising slopes but "' + ct + '"');
    if (dn && !/rate of change (is )?decreasing[\s\S]*concave down/.test(ct)) out.push('falling slopes but "' + ct + '"');
    if (ms.every(m => m > 0) && !new RegExp(f.fn + ' (is )?increasing').test(ct)) out.push('all slopes positive but no "' + f.fn + ' is increasing"');
    if (ms.every(m => m < 0) && !new RegExp(f.fn + ' (is )?decreasing').test(ct)) out.push('all slopes negative but no "' + f.fn + ' is decreasing"');
    const kn = document.querySelector('.rc2 .tk2-handle:not([hidden]) .tk2-knob').getBoundingClientRect(), sc2 = document.querySelector('.rc2-scene').getBoundingClientRect(), k = sc2.width / G.W;
    const off = Math.hypot(kn.left + kn.width / 2 - (sc2.left + G.sx(S.a) * k), kn.top + kn.height / 2 - (sc2.top + G.sy(f.f(S.a)) * k)); if (off > 1.5) out.push('the start knob is off the curve by ' + off.toFixed(1));
  } else {
    const E = T.RC.estimate(f.f, S.p, S.q, S.x0), est = document.querySelector('.rc2-est'), tr = document.querySelector('.rc2-true');
    if (Math.abs(+est.getAttribute('cy') - G.sy(E.est)) > 0.6) out.push('the estimate dot is not on the secant line');
    if (Math.abs(+tr.getAttribute('cy') - G.sy(E.true)) > 0.6) out.push('the true dot is not on the curve');
    const eq3 = v => { let s = (+v).toFixed(3).replace(/0+$/, '').replace(/\.$/, ''); if (s === '-0') s = '0'; return (Math.abs(+s - v) < 1e-9 ? '= ' : '≈ ') + s.replace('-', '−'); };
    const pl = [...document.querySelectorAll('.rc2-labs .rc2-lab')].map(e => e.textContent);
    if (!pl.includes('estimate ' + eq3(E.est))) out.push('no label estimate ' + eq3(E.est));
    if (!pl.some(t => t.startsWith(f.fn + '(' + String(+(+S.x0).toFixed(2)).replace('-', '−') + ') ' + eq3(E.true)))) out.push('no label for the true value');
    const inside = S.x0 > S.p + 1e-9 && S.x0 < S.q - 1e-9, cs = T.RC.concOn(f, S.p, S.q);
    if (inside && cs > 0 && (!/overestimate/.test(ct) || !E.over)) out.push('concave up inside but not an overestimate');
    if (inside && cs < 0 && (!/underestimate/.test(ct) || !E.under)) out.push('concave down inside but not an underestimate');
  }
  return out;
}
await sweep({ page: '/precalculus/tools/rate-of-change.html', root: '.rc2', scene: '.rc2-scene', ready: '.rc2-svg .rc2-dyn *',
  labels: '.rc2-labs .rc2-lab', ticks: '.rc2-static text', knob: '.rc2 .tk2-handle:not([hidden]) .tk2-dot', play: '.rc2-sel', ref: '.rc2-ref',
  keys: ['tk2c:apprecalc-rate-of-change', 'tk2h:apprecalc-rate-of-change-drag', 'tk2t:apprecalc-rate-of-change', 'tk2h:apprecalc-rate-of-change-x'], hook: 'ApPrecalcRateOfChange', states: st, check });
