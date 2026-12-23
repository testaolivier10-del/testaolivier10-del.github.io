/* Tools v2 width sweep for AP® Precalculus Polynomials and rationals (docs/tools-v2-pcalc-poly-rational-brief.md); the
   shared checks are in pcalc-lean-sweep-lib.mjs (Premium answered yes in this test only). States: every preset of each
   tab with each factor as the current one, the chooser open, the leading coefficient flipped, the far ends at four zooms.
   The tool's own check: each zero's dot on the axis where the factor puts it, each pole at its asymptote, each hole at
   (x, its height), each pin under its factor; the cause line's multiplicity, crossing or touching, one-sided limits,
   hole and asymptote agree with the model; the end labels in limit notation match the end behavior; the far-ends cause
   line names the asymptote the degrees give.
     node scripts/tools-v2/pcalc-poly-rational-sweep.mjs [width] [--shots dir] [--themes light,dark] */
import { sweep } from './pcalc-lean-sweep-lib.mjs';
const st = [], set = (T, o) => T.set(o);
const PRE = { zeros: [['cubic', 3], ['touch', 2], ['flat', 2], ['quartic', 3], ['quintic', 4]], rational: [['hole', 3], ['asym', 3], ['double', 2], ['ha', 2]], ends: ['endZero', 'endEqual', 'slant', 'endGrow'] };
for (const [id, n] of PRE.zeros) for (let c = 0; c < n; c++) st.push([`zeros-${id}-${c}`, set, { tab: 'zeros', id, cur: c }]);
st.push(['zeros-lead', set, { tab: 'zeros', id: 'cubic', cur: 'lead', spec: { a: -0.5, factors: [{ r: -3, m: 1, where: 'num' }, { r: 0, m: 2, where: 'num' }, { r: 2, m: 3, where: 'num' }] } }]);
st.push(['zeros-open', set, { tab: 'zeros', id: 'touch', cur: 1, open: true }]);
for (const [id, n] of PRE.rational) for (let c = 0; c < n; c++) st.push([`rat-${id}-${c}`, set, { tab: 'rational', id, cur: c }]);
st.push(['rat-open', set, { tab: 'rational', id: 'asym', cur: 1, open: true }]);
st.push(['rat-two-holes', set, { tab: 'rational', spec: { a: 1, factors: [{ r: -4, m: 1, where: 'hole' }, { r: 1, m: 1, where: 'num' }, { r: 3.5, m: 1, where: 'hole' }, { r: -1, m: 2, where: 'den' }] }, cur: 2 }]);
for (const id of PRE.ends) for (const z of [0, 0.7, 1.4, 2]) st.push([`ends-${id}-${z}`, set, { tab: 'ends', id, zoom: z }]);
function check(T) {
  const out = [], S = T.S, G = T.G(), PR = T.PR, sp = T.spec(), R = PR.analyze(sp), c = document.querySelector('.pr2 .tk2-cause'), ct = c.textContent, take = c.classList.contains('is-take');
  const all = document.querySelector('.pr2').innerText;
  if (/derivative|instantaneous/i.test(all)) out.push('calculus wording');
  if (/=\s*≈|(^|[^\d.\w])1x\b|[−-]\s[−-]\s?\d|NaN|undefined|Infinity/.test(all)) out.push('a misprint');
  const near = (a, b, e) => Math.abs(a - b) <= (e || 0.8);
  const y0 = G.sy(0), inY = 0 >= G.Y[0] && 0 <= G.Y[1];
  // zeros, poles and holes where the model puts them
  const zs = [...document.querySelectorAll('.pr2-zero')].map(e => [+e.getAttribute('cx'), +e.getAttribute('cy')]);
  const wantZ = R.zeros.filter(z => z.x >= G.X[0] && z.x <= G.X[1] && inY);
  if (zs.length !== wantZ.length) out.push(`zero dots ${zs.length}, the model has ${wantZ.length}`);
  wantZ.forEach(z => { if (!zs.some(p => near(p[0], G.sx(z.x)) && near(p[1], y0))) out.push('no zero dot at x = ' + z.x); });
  const poles = [...document.querySelectorAll('.pr2-pole')].map(e => +e.getAttribute('x1'));
  const wantV = S.tab === 'zeros' ? [] : R.vas.filter(v => v.x >= G.X[0] && v.x <= G.X[1]);
  if (poles.length !== wantV.length) out.push(`poles ${poles.length}, asymptotes ${wantV.length}`);
  wantV.forEach(v => { if (!poles.some(x => near(x, G.sx(v.x)))) out.push('no pole at x = ' + v.x); });
  const holes = [...document.querySelectorAll('.pr2-hole')].map(e => [+e.getAttribute('cx'), +e.getAttribute('cy')]);
  R.holes.filter(h => h.y >= G.Y[0] && h.y <= G.Y[1]).forEach(h => { if (!holes.some(p => near(p[0], G.sx(h.x)) && near(p[1], G.sy(h.y)))) out.push('no hole ring at (' + h.x + ', ' + h.y + ')'); });
  if (S.tab !== 'ends') {
    // each pin under its factor's x
    const k = document.querySelector('.pr2-scene svg').getBoundingClientRect().width / G.W, L = document.querySelector('.pr2-scene').getBoundingClientRect();
    const pins = [...document.querySelectorAll('.pr2 .tk2-handle.pr2-pin:not([hidden]) .tk2-knob')].map(e => { const r = e.getBoundingClientRect(); return (r.left + r.width / 2 - L.left) / k; });
    if (pins.length !== sp.factors.length) out.push(`pins ${pins.length}, factors ${sp.factors.length}`);
    sp.factors.forEach(f => { if (!pins.some(x => near(x, G.sx(f.r), 1.5))) out.push('no pin at x = ' + f.r); });
  }
  if (!take) {
    if (S.tab === 'zeros') {
      if (S.cur === 'lead' || S.cur.zeros === 'lead') { if (!new RegExp((R.end.left > 0 ? 'up' : 'down') + ' on the left, ' + (R.end.right > 0 ? 'up' : 'down') + ' on the right').test(ct)) out.push('end words wrong: ' + ct); }
      else { const f = sp.factors[S.cur.zeros]; if (f && (!ct.includes('multiplicity ' + f.m) || !(f.m % 2 ? /crosses/.test(ct) : /touches and turns back/.test(ct)))) out.push('cause line does not match the factor: ' + ct); }
      // the end labels in limit notation
      const labs = [...document.querySelectorAll('.pr2-lab.is-end')].map(e => e.textContent.replace(/\s+/g, ''));
      // both ends named (one lim x→±∞ label when they agree), each with the right sign
      const lb = labs.find(t => t.startsWith('limx→±∞'));
      if (lb) { if (R.end.left !== R.end.right || !lb.endsWith('=' + (R.end.right > 0 ? '∞' : '−∞'))) out.push('end label wrong: ' + lb); }
      else [['x→∞', R.end.right], ['x→−∞', R.end.left]].forEach(([at, s]) => { const l = labs.find(t => t.startsWith('lim' + at + 'f')); if (!l) out.push('no end label for ' + at); else if (!l.endsWith('=' + (s > 0 ? '∞' : '−∞'))) out.push('end label wrong: ' + l); });
      // the sign button names the number in front (M4)
      const lead = document.querySelector('.pr2-lead').textContent, a = sp.a;
      if (lead !== 'Make ' + String(+a).replace('-', '−') + (a > 0 ? ' negative' : ' positive')) out.push('sign button "' + lead + '" for a = ' + a);
    } else if (S.tab === 'rational') {
      const f = sp.factors[S.cur.rational], va = f && R.vas.find(v => v.x === f.r), h = f && R.holes.find(v => v.x === f.r);
      if (va && !(ct.includes('f(x) = ' + (va.left > 0 ? '∞' : '−∞')) && ct.includes('⁻') && ct.includes('vertical asymptote'))) out.push('asymptote cause line wrong: ' + ct);
      if (va) { const tl = ct.replace(/\s+/g, ' '); const m1 = /⁻ f\(x\) = (−?∞)/.exec(tl), m2 = /⁺ f\(x\) = (−?∞)/.exec(tl); if (!m1 || !m2 || m1[1] !== (va.left > 0 ? '∞' : '−∞') || m2[1] !== (va.right > 0 ? '∞' : '−∞')) out.push('one-sided limits wrong: ' + ct); }
      if (h && !/hole at/.test(ct)) out.push('hole not named: ' + ct);
    } else {
      const E = R.end;
      if (E.kind === 'ha' && !ct.includes('f(x) = ' + (Math.abs(E.ha * 4 - Math.round(E.ha * 4)) < 1e-9 ? String(+E.ha).replace('-', '−') : ''))) out.push('horizontal asymptote cause line wrong: ' + ct);
      if (E.kind === 'slant' && !/slant y =/.test(ct)) out.push('no slant line: ' + ct);
      if (E.kind === 'grow' && !/no line fits/.test(ct)) out.push('should say no line fits: ' + ct);
    }
  }
  return out;
}
await sweep({ page: '/precalculus/tools/poly-rational.html', root: '.pr2', scene: '.pr2-scene', ready: '.pr2-svg .pr2-dyn *', premium: true,
  labels: '.pr2-labs .pr2-lab', ticks: '.pr2-dyn text.pr2-tk', knob: '.pr2 .tk2-handle:not([hidden]) .tk2-dot', play: '.pr2-lead', ref: '.pr2-ref',
  keys: ['tk2c:apprecalc-poly-rational', 'tk2h:apprecalc-poly-rational-pin', 'tk2t:apprecalc-poly-rational', 'tk2h:apprecalc-poly-rational-zoom'], hook: 'ApPrecalcPolyRational', states: st, check,
  after: async (page, run, fail, count) => {
    // a real tap on a pin opens the chooser; ×2 makes the zero touch; the takeaway after ×1, ×2, ×3
    await page.evaluate(() => window.ApPrecalcPolyRational.set({ tab: 'zeros', id: 'cubic', cur: 0 }));
    const box = await page.locator('.pr2 .tk2-handle.pr2-pin .tk2-knob').first().boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(150);
    count(); if (!(await page.evaluate(() => !document.querySelector('.pr2-ch').hidden))) fail('tap', ['a tap on a pin does not open its choices']);
    for (const m of [2, 3, 1]) { await page.click('.pr2-ch [data-act="m' + m + '"]'); await page.waitForTimeout(80); }
    count(); if (!(await page.evaluate(() => document.querySelector('.pr2 .tk2-cause').classList.contains('is-take')))) fail('take', ['no takeaway after trying ×1, ×2 and ×3']);
    await page.keyboard.press('Escape'); await page.waitForTimeout(60);
    count(); if (await page.evaluate(() => !document.querySelector('.pr2-ch').hidden)) fail('esc', ['Escape does not close the choices']);
    await run('after-tap', () => {}, null);
    // the Holes chooser: every choice shown (no "More"), in one row
    await page.evaluate(() => window.ApPrecalcPolyRational.set({ tab: 'rational', id: 'asym', cur: 1, open: true }));
    await page.waitForTimeout(500);
    const chs = await page.evaluate(() => { const c = document.querySelector('.pr2-ch'); return { more: !!c.querySelector('.ls-more-chip'), off: c.querySelectorAll('.ls-chip-off').length, rows: new Set([...c.querySelectorAll('button')].map(b => Math.round(b.getBoundingClientRect().top))).size }; });
    count(); if (chs.more || chs.off || chs.rows !== 1) fail('chooser', ['the Holes choices fold or wrap: ' + JSON.stringify(chs)]);
  } });
