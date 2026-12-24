/* Taylor lab, tools v2 (docs/tools-v2-calcbc-taylor-lab-brief.md; the standard: docs/tools-v2-standard.md). On the shared
   kit (assets/course/tool-kit2.js) through AB's course adapter ApCalcTools.studioKit2 (BC runs AB's runtime). OWNED BY
   THIS TOOL ONLY. Model: ApCalcMath.taylorLab (calculus-bc/assets/tools/math/taylor-lab.js).

   EXPLORE (free play, nothing graded, no side panel), three tabs:
   1. More terms: f drawn as a steel rail and its Taylor polynomial P_n as a flexible ruler clamped to it at the center
      c (the clamp is a quiet knob that slides along f). The degree knob under the graph adds terms (0 to 12); the
      ruler bends into its new shape, and the stretch where it lies within 0.01 of f (worked out from the polynomial
      drawn) glows on the rail between two brackets. "Add terms" runs n from 0 to 12.
   2. How far off: drag x along the graph's foot; the error |f(x) - P_n(x)| is the red gap at x, and the band around
      the ruler from c to x is the bound at every point (Lagrange, with M the largest |f^(n+1)| between c and t, or the
      alternating series bound where the series at x alternates with shrinking terms). A gauge beside the graph puts
      the error and the bound on one log scale.
   3. Build a series: a known series as a row of term tiles; one move (put -x^2 for x, multiply by x, differentiate,
      integrate) sends every tile to its new place in the new series; the graph shows the new function with its terms.
   "?" holds P_n written out, the coefficient table, the numbers and how to read the bound.

   TEST YOURSELF (unchanged frame): ApCalcTools.drill with four kinds (coef, maclaurin, lagrange, altbound); records
   taylor-lab:<context>:<step>; ?seed= and #quiz. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot;
  if(!T || !M || !M.taylorLab || !P) return;
  var TL = M.taylorLab, esc = T.esc, NS = 'http://www.w3.org/2000/svg';
  function tex(s, o){ return window.ApCalcTex ? window.ApCalcTex.render(s, o || {}) : esc(s); }
  function html(s){ return window.ApCalcTex ? window.ApCalcTex.html(s) : esc(s); }
  function plainTex(s){ return window.ApCalcTex ? window.ApCalcTex.text(s) : s; }
  function r2(v){ return Math.round(v * 100) / 100; }
  function num(v, d){ return isFinite(v) ? T.F(v, d == null ? 3 : d) : '—'; }
  function sig(v){ if(!isFinite(v)) return '—'; var a = Math.abs(v); return a !== 0 && (a < 0.001 || a >= 1e5) ? v.toExponential(2).replace('-', '−') : T.F(v, a < 1 ? 4 : 3); }
  function sigTex(v){ return sig(v).replace('−', '-').replace(/e([+-]?\d+)$/, function(m, e){ return ' \\times 10^{' + (+e) + '}'; }); }

  T.mount('taylor-lab', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'taylor-lab', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore2(h, data); if(window.LevlToolTest){ window.ApCalcBCTaylorLab = ex._t; window.ApCalcBCTaylorFigure = figure; } },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
    return md;
  });

  /* Curves as SVG paths, broken where f is undefined or leaves the view far. */
  function pathOf(f, a, b, F, y, n){
    var out = '', pen = false, N = n || 320, lo = y[0] - (y[1] - y[0]) * 2, hi = y[1] + (y[1] - y[0]) * 2;
    for(var i = 0; i <= N; i++){
      var x = a + (b - a) * i / N, v = f(x);
      if(!isFinite(v) || v < lo || v > hi){ pen = false; continue; }
      out += (pen ? 'L' : 'M') + r2(F.sx(x)) + ' ' + r2(F.sy(v)); pen = true;
    }
    return out;
  }
  /* A band between lo(x) and hi(x) where defined: one closed path per run. */
  function bandOf(xs, lo, hi, F, y){
    var out = '', run = [], cl = function(v){ return Math.max(y[0] - (y[1] - y[0]), Math.min(y[1] + (y[1] - y[0]), v)); };
    function flush(){ if(run.length > 1){ out += 'M' + run.map(function(p){ return r2(F.sx(p[0])) + ' ' + r2(F.sy(cl(p[2]))); }).join('L') + 'L' + run.slice().reverse().map(function(p){ return r2(F.sx(p[0])) + ' ' + r2(F.sy(cl(p[1]))); }).join('L') + 'Z'; } run = []; }
    xs.forEach(function(x, i){ if(isFinite(lo[i]) && isFinite(hi[i])) run.push([x, lo[i], hi[i]]); else flush(); });
    flush();
    return out;
  }
  /* A drag handle on an SVG (pointer + keyboard), along x. o: { x, y, F, label, step, clamp(x) -> x, onMove(x), onEnd(), cls } */
  function cTex(c){ return c === 0 ? 'x' : '(x ' + (c < 0 ? '+ ' : '- ') + num(Math.abs(c), 2).replace(/\.?0+$/, '') + ')'; }
  /* ============================================================ explore (tools v2) */
  var uid2 = 0;
  function el2(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function sv(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? (Math.round(o[k] * 10) / 10) : o[k]); }
  function f1(v){ return (Math.round(v * 10) / 10).toFixed(1); }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function rnd(v, d){ var p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-9) / p; return v < 0 ? -a : a; }
  function nv(v, d){ var r = rnd(v, d == null ? 2 : d); if(r === 0) r = 0; return r.toFixed(d == null ? 2 : d).replace('-', '−'); }
  var SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUBD = '₀₁₂₃₄₅₆₇₈₉';
  function sup(n){ return String(n).split('').map(function(c){ return c === '-' ? '⁻' : SUPD[+c]; }).join(''); }
  function subn(n){ return String(n).split('').map(function(c){ return SUBD[+c]; }).join(''); }
  /* three significant figures; below 0.001 as m × 10⁻ᵏ */
  function s3(v){ if(!isFinite(v)) return '∞'; var a = Math.abs(v); if(a === 0) return '0'; if(a < 0.001){ var e = Math.floor(Math.log(a) / Math.LN10), m = a / Math.pow(10, e); m = Math.round(m * 100) / 100; if(m >= 10){ m = 1; e++; } return (v < 0 ? '−' : '') + m.toFixed(2) + ' × 10' + sup(e); } var d = Math.max(0, 2 - Math.floor(Math.log(a) / Math.LN10)); return nv(v, Math.min(6, d)); }
  function s3v(t){ var m = /^(−?)([\d.]+)(?: × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$/.exec(t); if(!m) return NaN; var e = m[3] ? +m[3].split('').map(function(c){ return c === '⁻' ? '-' : SUPD.indexOf(c); }).join('') : 0; return (m[1] ? -1 : 1) * +m[2] * Math.pow(10, e); }
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }
  function storeGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function storeSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  var FNAME = { exp: 'eˣ', sin: 'sin x', cos: 'cos x', ln: 'ln(1 + x)', geo: '1/(1 − x)', atan: 'arctan x' };
  var TOL = 0.01, NMAX = 12;

  /* ---------- Build a series: exact coefficients (fractions) and the four moves on them */
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ var t = a % b; a = b; b = t; } return a || 1; }
  function fr(n, d){ if(d < 0){ n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function fct(k){ var p = 1; for(var i = 2; i <= k; i++) p *= i; return p; }
  var DEG = 12;
  var BASE2 = { exp: function(k){ return fr(1, fct(k)); }, sin: function(k){ return k % 2 ? fr(k % 4 === 1 ? 1 : -1, fct(k)) : fr(0, 1); }, cos: function(k){ return k % 2 ? fr(0, 1) : fr(k % 4 === 0 ? 1 : -1, fct(k)); }, geo: function(){ return fr(1, 1); } };
  function series(base){ var c = []; for(var k = 0; k <= DEG; k++) c.push(BASE2[base](k)); return c; }
  function apply(c, op){
    var out = [], k; for(k = 0; k <= DEG; k++) out.push(fr(0, 1));
    var src = [];
    for(k = 0; k <= DEG; k++){ var a = c[k]; if(!a.n) continue; var to, v;
      if(op.op === 'sub'){ to = k * op.m; v = fr(a.n * Math.pow(op.k, k), a.d); }
      else if(op.op === 'mul'){ to = k + op.m; v = a; }
      else if(op.op === 'diff'){ to = k - 1; v = fr(a.n * k, a.d); }
      else { to = k + 1; v = fr(a.n, a.d * (k + 1)); }
      if(to < 0 || to > DEG || !v.n) continue; out[to] = v; src[to] = k; }
    return { c: out, src: src };
  }
  /* a term as it reads: x³/6, −x⁵/120, 2x, 3x²/2, 1 */
  function termTxt(a, k, first){
    var neg = a.n < 0, n = Math.abs(a.n), d = a.d, X = k === 0 ? '' : k === 1 ? 'x' : 'x' + sup(k), body;
    if(k === 0) body = d === 1 ? String(n) : n + '/' + d;
    else body = (n === 1 ? '' : n) + X + (d === 1 ? '' : '/' + d);
    return (neg ? (first ? '−' : '− ') : (first ? '' : '+ ')) + body;
  }
  function seriesTxt(c, many){ var t = [], cnt = 0; for(var k = 0; k <= DEG && cnt < (many || 3); k++){ if(!c[k].n) continue; t.push(termTxt(c[k], k, !t.length)); cnt++; } return t.join(' ') + (t.length ? ' + ⋯' : ''); }
  var RECIPES = [
    { id: 'emx2', start: 'exp', ops: [{ op: 'sub', k: -1, m: 2, say: 'Put −x² for x' }], names: ['eˣ', 'e^(−x²)'], fns: [Math.exp, function(x){ return Math.exp(-x * x); }] },
    { id: 'xex', start: 'exp', ops: [{ op: 'mul', m: 1, say: 'Multiply by x' }], names: ['eˣ', 'x eˣ'], fns: [Math.exp, function(x){ return x * Math.exp(x); }] },
    { id: 'e2x', start: 'exp', ops: [{ op: 'sub', k: 2, m: 1, say: 'Put 2x for x' }], names: ['eˣ', 'e^(2x)'], fns: [Math.exp, function(x){ return Math.exp(2 * x); }] },
    { id: 'xsin', start: 'sin', ops: [{ op: 'mul', m: 1, say: 'Multiply by x' }], names: ['sin x', 'x sin x'], fns: [Math.sin, function(x){ return x * Math.sin(x); }] },
    { id: 'dsin', start: 'sin', ops: [{ op: 'diff', say: 'Differentiate' }], names: ['sin x', 'cos x'], fns: [Math.sin, Math.cos] },
    { id: 'cosx2', start: 'cos', ops: [{ op: 'sub', k: 1, m: 2, say: 'Put x² for x' }], names: ['cos x', 'cos(x²)'], fns: [Math.cos, function(x){ return Math.cos(x * x); }] },
    { id: 'ln1x', start: 'geo', ops: [{ op: 'sub', k: -1, m: 1, say: 'Put −x for x' }, { op: 'int', say: 'Integrate from 0' }], names: ['1/(1 − x)', '1/(1 + x)', 'ln(1 + x)'], fns: [function(x){ return x < 1 ? 1 / (1 - x) : NaN; }, function(x){ return x > -1 ? 1 / (1 + x) : NaN; }, function(x){ return x > -1 ? Math.log(1 + x) : NaN; }], R: 1 },
    { id: 'atan', start: 'geo', ops: [{ op: 'sub', k: -1, m: 2, say: 'Put −x² for x' }, { op: 'int', say: 'Integrate from 0' }], names: ['1/(1 − x)', '1/(1 + x²)', 'arctan x'], fns: [function(x){ return x < 1 ? 1 / (1 - x) : NaN; }, function(x){ return 1 / (1 + x * x); }, Math.atan], R: 1 },
    { id: 'dgeo', start: 'geo', ops: [{ op: 'diff', say: 'Differentiate' }], names: ['1/(1 − x)', '1/(1 − x)²'], fns: [function(x){ return x < 1 ? 1 / (1 - x) : NaN; }, function(x){ return x < 1 ? 1 / ((1 - x) * (1 - x)) : NaN; }], R: 1 }
  ];
  function recipeById(id){ return RECIPES.filter(function(q){ return q.id === id; })[0] || RECIPES[0]; }
  function stages(R){ var out = [{ c: series(R.start), src: null }]; R.ops.forEach(function(op){ var p = out[out.length - 1]; out.push(apply(p.c, op)); }); return out; }
  function polyC(c, x, deg){ var s = 0, p = 1; for(var k = 0; k <= deg; k++){ if(c[k].n) s += c[k].n / c[k].d * p; p *= x; } return s; }

  function explore2(host, data){
    var K = window.LevlKit2, nid = 'tl2-' + (++uid2), KEY = 'apcalcbc-taylor-lab';
    var st = { tab: 'fit', fid: 'exp', c: 0, cd: 0, n: 3, nOld: 3, u: 1, x: 1, xd: 1, rid: 'emx2', rs: 0, ru: 1, mode: 'explore' };
    try{ var sv0 = JSON.parse(storeGet('apcalcbc_taylor-lab_pick') || 'null'); if(sv0){ if(TL.funcById(sv0.f)) st.fid = sv0.f; if(RECIPES.some(function(q){ return q.id === sv0.r; })) st.rid = sv0.r; } }catch(e){}
    function F(){ return TL.funcById(st.fid); }
    function save(){ storeSet('apcalcbc_taylor-lab_pick', JSON.stringify({ f: st.fid, r: st.rid })); }
    var G = null, E = {}, LB = {}, boxes = [], raf = 0, lastWH = '', statics = [];
    var stage = el2('div', 'tl2');
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: [{ value: 'fit', label: 'More terms', short: 'Terms' }, { value: 'err', label: 'How far off', short: 'Error' }, { value: 'build', label: 'Build a series', short: 'Build' }], onChange: function(v){ userActs(); tourDid('tab'); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el2('label', 'tl2-pick'), pick = el2('select', 'tl2-sel'), pickK = el2('span', 'tl2-pick-k');
    pick.setAttribute('aria-label', 'Function'); pickWrap.appendChild(pickK); pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el2('div', 'tl2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="tl2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs><clipPath id="' + nid + '-clip"><rect class="tl2-cliprect" x="0" y="0" width="10" height="10"/></clipPath>' +
      '<linearGradient id="' + nid + '-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="tl2s-w0"/><stop offset="1" class="tl2s-w1"/></linearGradient></defs><g class="tl2-back"></g><g class="tl2-dyn"></g><g class="tl2-labs"></g></svg>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var svg = scene.querySelector('svg'), gBack = svg.querySelector('.tl2-back'), gD = svg.querySelector('.tl2-dyn'), gT = svg.querySelector('.tl2-labs'), clipR = svg.querySelector('.tl2-cliprect');
    var layer = K.layer(scene);
    // Build a series: the move to make, a button on the picture between the two rows of terms
    var opBtn = el2('button', 'tl2-op'); opBtn.type = 'button'; scene.appendChild(opBtn);
    opBtn.addEventListener('click', function(){ userActs(); tourDid('op'); var R = recipeById(st.rid); if(st.rs >= R.ops.length){ st.rs = 0; st.ru = 1; } else { st.rs++; st.ru = K.reduced() ? 1 : 0; animate(); } layout(true); if(st.rs >= R.ops.length) cause.take(buildTake()); say(cause.el.textContent); });
    var lines = el2('div', 'tl2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 0, max: NMAX, speed: 1.6, labels: { play: 'Add terms', pause: 'Pause', again: 'Add them again', rest: 'To 12 terms', next: 'Next term' },
      get: function(){ return st.n; }, set: function(v){ var n = Math.round(v); if(n !== st.n){ setN(n); } }, before: function(){ return runStart(); }, onEnd: function(){ cause.take(fitTake()); say(cause.el.textContent); } });
    player.el.classList.add('is-sm'); lines.appendChild(player.el);
    stage.appendChild(lines);
    var live = el2('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    function part(key, tag, cls, parent){ if(!E[key]) E[key] = sv(tag, { 'class': cls }, parent || gD); return E[key]; }

    /* ---------------------------------------------------- the model as drawn */
    /* P_n from cached coefficients (TL.coef once per function, center and degree; the same sum TL.poly makes) */
    var coefCache = {}, coefN = 0;
    function Pn(c, n, x){ var k = st.fid + '|' + c + '|' + n; if(!coefCache[k] && ++coefN > 300){ coefCache = {}; coefN = 1; } var cs = coefCache[k] || (coefCache[k] = TL.coef(F(), c, n)), s = 0, p = 1; for(var j = 0; j <= n; j++){ s += cs[j] * p; p *= (x - c); } return s; }
    function drawnP(x){ var b = Pn(st.cd, st.n, x); if(st.u >= 1) return b; var a = Pn(st.cd, st.nOld, x); return a + (b - a) * st.u; }
    /* where P_n stays within TOL of f, walking out from the center on the drawn polynomial (the brackets) */
    function fitOf(c, n){
      var f = F(), v = f.view.x, h = (v[1] - v[0]) / 1200, a = c, b = c;
      while(a - h >= v[0] && a - h > f.lo + 1e-9 && Math.abs(f.f(a - h) - Pn(c, n, a - h)) < TOL) a -= h;
      while(b + h <= v[1] && b + h < f.hi - 1e-9 && Math.abs(f.f(b + h) - Pn(c, n, b + h)) < TOL) b += h;
      return { a: a, b: b, edgeA: a - h < v[0], edgeB: b + h > v[1] };
    }
    function boundAt(c, n, x){ var f = F(), al = TL.altBound(f, c, n, x); return al ? { b: al.bound, kind: 'alt' } : { b: TL.lagrange(f, c, n, x).bound, kind: 'lag' }; }
    function snapC(v){ var f = F(); return clamp(Math.round(v * 10) / 10, f.centers[0], f.centers[1]); }
    function snapX(v){ var f = F(), vx = f.view.x, lo = Math.max(vx[0], f.lo + 0.05), hi = Math.min(vx[1], f.hi - 0.05); return clamp(Math.round(v * 20) / 20, Math.ceil(lo * 20) / 20, Math.floor(hi * 20) / 20); }

    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var phone = W <= 640, fs = phone ? 12 : 13;
      G = { W: W, H: H, phone: phone, fs: fs };
      if(st.tab === 'build'){
        var rowsH = phone ? 150 : 150;
        G.rows = { t: 8, h: rowsH, y1: 44, y2: 118 };
        G.gr = { l: phone ? 40 : 56, r: W - (phone ? 14 : 24), t: rowsH + 24, b: H - (phone ? 30 : 34) };
        var R = recipeById(st.rid), vx = R.R ? [-1.6, 1.6] : [-3.4, 3.4];
        G.v = vx; var gr0 = G.gr;
        G.sx = function(x){ return gr0.l + (x - vx[0]) / (vx[1] - vx[0]) * (gr0.r - gr0.l); };
        var yv = R.id === 'e2x' || R.id === 'xex' ? [-1.5, 6] : R.id === 'dgeo' || R.id === 'ln1x' ? [-2.5, 5] : [-2, 2.6];
        if(R.id === 'emx2' || R.id === 'cosx2' || R.id === 'atan') yv = [-1.6, 2.2];
        G.yv = yv; G.sy = function(y){ return gr0.b - (y - yv[0]) / (yv[1] - yv[0]) * (gr0.b - gr0.t); };
        return;
      }
      var f = F(), gr = { l: phone ? 40 : 56, r: W - (phone ? 14 : 24), t: phone ? 22 : 26, b: H - (phone ? 76 : 80) };
      if(st.tab === 'err' && !phone) gr.r = W - 150;
      G.gr = gr; G.trackY = gr.b + (phone ? 42 : 44);
      if(st.tab === 'err' && phone) gr.b = H - 132, G.trackY = H - 34, G.gauge = { l: gr.l, r: gr.r, t: gr.b + 30, b: gr.b + 30 };
      var vx2 = f.view.x, vy = f.view.y;
      G.sx = function(x){ return gr.l + (x - vx2[0]) / (vx2[1] - vx2[0]) * (gr.r - gr.l); };
      G.ix = function(px){ return vx2[0] + (px - gr.l) / (gr.r - gr.l) * (vx2[1] - vx2[0]); };
      G.sy = function(y){ return gr.b - (y - vy[0]) / (vy[1] - vy[0]) * (gr.b - gr.t); };
      if(st.tab === 'err' && !phone) G.gauge = { x: W - 104, t: gr.t + 18, b: gr.b - 18 };
    }
    function niceStep(span, n){ var raw = span / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
    function free(b){ for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 4 && o[0] < b[2] + 4 && b[1] < o[3] + 4 && o[1] < b[3] + 4) return false; } return b[0] >= 3 && b[2] <= G.W - 3 && b[1] >= 3 && b[3] <= G.H - 3; }
    function put(key, cls, text, cands, px){
      px = px || G.fs;
      var t = LB[key] || (LB[key] = sv('text', { 'class': 'tl2-lab ' + cls }, gT)), w = textW(text, px) * 1.05 + 6;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w + 2 : an === 'middle' ? c[0] - w / 2 : c[0] - 2, b = [x0, c[1] - px - 1.5, x0 + w, c[1] + Math.ceil(px * 0.38)];
        if(!free(b)) continue;
        boxes.push(b); if(t.textContent !== text) t.textContent = text; t.style.fontSize = px + 'px'; at(t, { x: c[0], y: c[1], 'text-anchor': an }); t.style.display = ''; return b;
      }
      t.style.display = 'none'; return null;
    }
    function curveD(fn, a, b, N){ var d = '', pen = false, lo = G.yv ? G.yv[0] : F().view.y[0], hi = G.yv ? G.yv[1] : F().view.y[1], sp = hi - lo; for(var i = 0; i <= N; i++){ var x = a + (b - a) * i / N, y = fn(x); if(!isFinite(y) || y < lo - sp * 3 || y > hi + sp * 3){ pen = false; continue; } d += (pen ? 'L' : 'M') + f1(G.sx(x)) + ' ' + f1(G.sy(y)); pen = true; } return d; }

    /* ---------------------------------------------------- More terms / How far off */
    function drawBack(){
      var gr = G.gr, f = F(), o = [];
      o.push('<rect class="tl2-paper" x="' + (gr.l - 8) + '" y="' + (gr.t - 8) + '" width="' + (gr.r - gr.l + 16) + '" height="' + (gr.b - gr.t + 16) + '" rx="8"/>');
      if(st.tab === 'err' && G.gauge && !G.phone) o.push('<rect class="tl2-gaugebox" x="' + (G.gauge.x - 34) + '" y="' + (G.gauge.t - 14) + '" width="92" height="' + (G.gauge.b - G.gauge.t + 28) + '" rx="10"/>');
      o.push('<line class="tl2-groove" x1="' + f1(trackX(0)) + '" x2="' + f1(trackX(NMAX)) + '" y1="' + G.trackY + '" y2="' + G.trackY + '"/>');
      gBack.innerHTML = o.join('');
      at(clipR, { x: gr.l - 6, y: gr.t - 6, width: gr.r - gr.l + 12, height: gr.b - gr.t + 12 });
      part('grid', 'g', 'tl2-grid'); part('axes', 'g', 'tl2-axes'); part('band', 'path', 'tl2-band'); part('fit', 'path', 'tl2-fit');
      part('rail0', 'path', 'tl2-rail0'); part('rail1', 'path', 'tl2-rail1'); part('ruler0', 'path', 'tl2-ruler0'); part('ruler1', 'path', 'tl2-ruler1');
      part('brk', 'path', 'tl2-brk'); part('gap', 'path', 'tl2-gap'); part('bnd', 'path', 'tl2-bndx'); part('gauge', 'g', 'tl2-gauge');
      ['band', 'fit', 'rail0', 'rail1', 'ruler0', 'ruler1'].forEach(function(k){ E[k].setAttribute('clip-path', 'url(#' + nid + '-clip)'); });
      var gl = '', ax = '', vx = f.view.x, vy = f.view.y, xs = niceStep(vx[1] - vx[0], G.phone ? 6 : 10), ys = niceStep(vy[1] - vy[0], 5);
      statics = [];
      for(var x = Math.ceil(vx[0] / xs) * xs; x <= vx[1] + 1e-9; x += xs){ var X = G.sx(x); gl += '<line x1="' + f1(X) + '" x2="' + f1(X) + '" y1="' + gr.t + '" y2="' + gr.b + '"/>'; statics.push(['x' + x.toFixed(3), nv(x, xs < 1 ? 1 : 0).replace(/\.0$/, ''), X, gr.b + G.fs + 6, 'middle', 'tl2-tick']); }
      for(var y = Math.ceil(vy[0] / ys) * ys; y <= vy[1] + 1e-9; y += ys){ var Y = G.sy(y); gl += '<line x1="' + gr.l + '" x2="' + gr.r + '" y1="' + f1(Y) + '" y2="' + f1(Y) + '"/>'; statics.push(['y' + y.toFixed(3), nv(y, ys < 1 ? 1 : 0).replace(/\.0$/, ''), gr.l - 6, Y + 4, 'end', 'tl2-tick']); }
      E.grid.innerHTML = gl;
      if(vy[0] < 0 && vy[1] > 0) ax += '<line x1="' + gr.l + '" x2="' + gr.r + '" y1="' + f1(G.sy(0)) + '" y2="' + f1(G.sy(0)) + '"/>';
      if(vx[0] < 0 && vx[1] > 0) ax += '<line x1="' + f1(G.sx(0)) + '" x2="' + f1(G.sx(0)) + '" y1="' + gr.t + '" y2="' + gr.b + '"/>';
      E.axes.innerHTML = ax;
      var rd = curveD(f.f, Math.max(vx[0], f.lo + 1e-3), Math.min(vx[1], f.hi - 1e-3), 600);
      at(E.rail0, { d: rd }); at(E.rail1, { d: rd });
      [0, 4, 8, 12].forEach(function(n){ statics.push(['n' + n, String(n), trackX(n), G.trackY + G.fs + 16, 'middle', 'tl2-tick']); });
      statics.push(['nk', G.phone ? 'terms' : 'degree n', trackX(NMAX) + (G.phone ? 0 : 10), G.trackY - 12, G.phone ? 'end' : 'start', 'tl2-axl']);
    }
    function trackX(n){ var g = G.gr, a = g.l + 14, b = Math.min(g.r - 14, a + (G.phone ? 9999 : 520)); return a + n / NMAX * (b - a); }
    function drawFit(){
      var gr = G.gr, f = F(), vx = f.view.x;
      boxes = []; for(var k0 in LB) LB[k0].style.display = 'none';
      var pd = curveD(drawnP, vx[0], vx[1], 420);
      at(E.ruler0, { d: pd }); at(E.ruler1, { d: pd });
      var cx = G.sx(st.cd), cy = G.sy(f.f(st.cd));
      boxes.push([cx - 18, cy - 18, cx + 18, cy + 18], [trackX(st.n) - 18, G.trackY - 18, trackX(st.n) + 18, G.trackY + 18]);
      var settled = st.u >= 1;
      // the stretch where the ruler lies on the rail (from the polynomial drawn), with a bracket at each end
      if(settled && st.tab === 'fit'){
        var Ft = fitOf(st.cd, st.n), fd = curveD(f.f, Ft.a, Ft.b, 200), bk = '';
        at(E.fit, { d: fd });
        // a bracket is a short bar across the rail at each end of the fitted stretch
        bk = ''; [[Ft.a, Ft.edgeA], [Ft.b, Ft.edgeB]].forEach(function(e){ if(e[1]) return; var X = G.sx(e[0]), Y = G.sy(f.f(e[0])); if(Y < gr.t + 4 || Y > gr.b - 4) return; bk += 'M' + f1(X) + ' ' + f1(Y - 13) + 'V' + f1(Y + 13); });
        at(E.brk, { d: bk }); E.fitNow = Ft;
      } else { at(E.fit, { d: '' }); at(E.brk, { d: '' }); }
      if(st.tab === 'err') drawErr(); else { at(E.band, { d: '' }); at(E.gap, { d: '' }); at(E.bnd, { d: '' }); E.gauge.innerHTML = ''; }
      // names
      var fx = vx[0] + (vx[1] - vx[0]) * 0.86, fy = f.f(fx);
      put('fname', 'is-f', 'f(x) = ' + FNAME[st.fid], [[gr.l + 8, gr.t + G.fs + 4, 'start'], [gr.r - 8, gr.t + G.fs + 4, 'end']]);
      put('pname', 'is-p', 'P' + subn(st.n) + '(x), the ruler', [[gr.l + 8, gr.t + 2 * G.fs + 10, 'start'], [gr.r - 8, gr.t + 2 * G.fs + 10, 'end']]);
      put('cname', 'is-c', 'center c = ' + nv(st.cd, 1).replace(/\.0$/, ''), [[cx, cy + 34], [cx, cy - 26], [cx + 24, cy + 4, 'start'], [cx - 24, cy + 4, 'end']]);
      statics.forEach(function(s){ put(s[0], s[5], s[1], [[s[2], s[3], s[4]]]); });
      Kn.place([trackX(0), G.trackY, trackX(NMAX), G.trackY]); Hc.place(); Hx.place();
      words();
    }
    function drawErr(){
      var gr = G.gr, f = F(), c = st.cd, n = st.n, x = st.xd, B = boundAt(c, n, x), lo = Math.min(c, x), hi = Math.max(c, x), N = B.kind === 'alt' ? 60 : 120, up = [], dn = [];
      // the band: P_n(t) ± the bound at t, from the center to x (a true bound everywhere it is drawn). For arctan the
      // largest |f^(n+1)| on [c, t] is a running maximum over samples walked out from c (as the model samples it), and
      // the band ends on the printed bound at x.
      var run = null, fn1 = TL.fact(n + 1);
      if(B.kind === 'lag' && f.sampled){ run = []; var mx = 0; for(var j = 0; j <= N; j++){ var tj = c + (x - c) * j / N; mx = Math.max(mx, Math.abs(f.d(n + 1, tj))); run.push(mx); } }
      for(var i = 0; i <= N; i++){
        var t = lo + (hi - lo) * i / N, bt;
        if(run){ var jj = x >= c ? i : N - i; bt = jj === N ? B.b : run[jj] * Math.pow(Math.abs(t - c), n + 1) / fn1; }
        else bt = B.kind === 'alt' && TL.altBound(f, c, n, t) ? TL.altBound(f, c, n, t).bound : TL.lagrange(f, c, n, t).bound;
        var p = Pn(c, n, t), span = f.view.y[1] - f.view.y[0], bb = Math.min(bt, span * 3); up.push([G.sx(t), G.sy(p + bb)]); dn.push([G.sx(t), G.sy(p - bb)]);
      }
      at(E.band, { d: hi - lo > 1e-9 ? 'M' + up.map(function(q){ return f1(q[0]) + ' ' + f1(q[1]); }).join('L') + 'L' + dn.reverse().map(function(q){ return f1(q[0]) + ' ' + f1(q[1]); }).join('L') + 'Z' : '' });
      var X = G.sx(x), py = G.sy(Pn(c, n, x)), fy = G.sy(f.f(x)), by1 = G.sy(Pn(c, n, x) + B.b), by2 = G.sy(Pn(c, n, x) - B.b);
      at(E.gap, { d: 'M' + f1(X) + ' ' + f1(clamp(py, gr.t, gr.b)) + 'V' + f1(clamp(fy, gr.t, gr.b)) });
      at(E.bnd, { d: 'M' + f1(X + 8) + ' ' + f1(clamp(by1, gr.t, gr.b)) + 'h5V' + f1(clamp(by2, gr.t, gr.b)) + 'h-5' });
      var err = Math.abs(f.f(x) - Pn(c, n, x)), eT = s3(err), bT = s3(B.b);
      E.errNow = { err: err, b: B.b, kind: B.kind, eT: eT, bT: bT };
      boxes.push([X - 18, gr.b - 18, X + 18, gr.b + 18]);
      // the gauge: error and bound on one log scale (the error is never above the bound)
      var gg = G.gauge, gh = '';
      if(gg && !G.phone){
        var L0 = -8, L1 = 1, ly = function(v){ var l = clamp(Math.log(Math.max(v, 1e-12)) / Math.LN10, L0, L1); return gg.b - (l - L0) / (L1 - L0) * (gg.b - gg.t); };
        gh += '<line class="tl2-gline" x1="' + gg.x + '" x2="' + gg.x + '" y1="' + gg.t + '" y2="' + gg.b + '"/>';
        for(var e2 = L0; e2 <= L1; e2 += 1) gh += '<line class="tl2-gtick" x1="' + (gg.x - 4) + '" x2="' + (gg.x + 4) + '" y1="' + f1(ly(Math.pow(10, e2))) + '" y2="' + f1(ly(Math.pow(10, e2))) + '"/>';
        gh += '<rect class="tl2-gbar is-b" x="' + (gg.x - 10) + '" y="' + f1(ly(B.b)) + '" width="8" height="' + f1(gg.b - ly(B.b)) + '"/>';
        gh += '<rect class="tl2-gbar is-e" x="' + (gg.x + 2) + '" y="' + f1(ly(err)) + '" width="8" height="' + f1(gg.b - ly(err)) + '"/>';
        E.gauge.innerHTML = gh;
        put('g1', 'tl2-tick', '10' + sup(1), [[gg.x - 8, ly(10) + 4, 'end']]); put('g2', 'tl2-tick', '10' + sup(-4), [[gg.x - 8, ly(1e-4) + 4, 'end']]); put('g3', 'tl2-tick', '10' + sup(-8), [[gg.x - 8, ly(1e-8) + 4, 'end']]);
        put('gtitle', 'tl2-axl', 'size', [[gg.x, gg.t - 4]]);
        put('gb', 'is-b', 'bound', [[gg.x + 14, ly(B.b) + 4, 'start'], [gg.x + 14, ly(B.b) - 10, 'start']]);
        put('ge', 'is-e', 'error', [[gg.x + 14, ly(err) + 4, 'start'], [gg.x + 14, ly(err) + 16, 'start']]);
      } else E.gauge.innerHTML = '';
      put('bname', 'is-b', B.kind === 'alt' ? 'alternating series bound' : 'Lagrange bound', [[X + 18, Math.min(by1, by2) - 6 < gr.t + 14 ? gr.t + 14 : Math.min(by1, by2) - 6, x > c ? 'end' : 'start'], [X + 18, gr.t + G.fs + 30, x > c ? 'end' : 'start'], [X, gr.t + G.fs + 30, 'middle']]);
    }

    /* ---------------------------------------------------- Build a series */
    function rowTiles(c){ var out = []; for(var k = 0; k <= DEG && out.length < 5; k++) if(c[k].n) out.push({ k: k, a: c[k] }); return out; }
    function drawBuildBack(){
      var gr = G.gr, R = recipeById(st.rid), o = [];
      o.push('<rect class="tl2-board" x="6" y="4" width="' + (G.W - 12) + '" height="' + (G.rows.h + 6) + '" rx="12"/>');
      o.push('<rect class="tl2-paper" x="' + (gr.l - 8) + '" y="' + (gr.t - 8) + '" width="' + (gr.r - gr.l + 16) + '" height="' + (gr.b - gr.t + 16) + '" rx="8"/>');
      gBack.innerHTML = o.join('');
      at(clipR, { x: gr.l - 6, y: gr.t - 6, width: gr.r - gr.l + 12, height: gr.b - gr.t + 12 });
      part('grid', 'g', 'tl2-grid'); part('axes', 'g', 'tl2-axes'); part('rail0', 'path', 'tl2-rail0'); part('rail1', 'path', 'tl2-rail1'); part('ruler0', 'path', 'tl2-ruler0'); part('ruler1', 'path', 'tl2-ruler1'); part('tiles', 'g', 'tl2-tiles');
      ['rail0', 'rail1', 'ruler0', 'ruler1'].forEach(function(k){ E[k].setAttribute('clip-path', 'url(#' + nid + '-clip)'); });
      var gl = '', xs = 1, ys = niceStep(G.yv[1] - G.yv[0], 4); statics = [];
      for(var x = Math.ceil(G.v[0]); x <= G.v[1] + 1e-9; x += xs){ var X = G.sx(x); gl += '<line x1="' + f1(X) + '" x2="' + f1(X) + '" y1="' + gr.t + '" y2="' + gr.b + '"/>'; statics.push(['x' + x, String(x).replace('-', '−'), X, gr.b + G.fs + 6, 'middle', 'tl2-tick']); }
      for(var y = Math.ceil(G.yv[0] / ys) * ys; y <= G.yv[1] + 1e-9; y += ys){ var Y = G.sy(y); gl += '<line x1="' + gr.l + '" x2="' + gr.r + '" y1="' + f1(Y) + '" y2="' + f1(Y) + '"/>'; statics.push(['y' + y.toFixed(2), nv(y, ys < 1 ? 1 : 0).replace(/\.0$/, ''), gr.l - 6, Y + 4, 'end', 'tl2-tick']); }
      E.grid.innerHTML = gl;
      E.axes.innerHTML = '<line x1="' + gr.l + '" x2="' + gr.r + '" y1="' + f1(G.sy(0)) + '" y2="' + f1(G.sy(0)) + '"/><line x1="' + f1(G.sx(0)) + '" x2="' + f1(G.sx(0)) + '" y1="' + gr.t + '" y2="' + gr.b + '"/>';
    }
    function tilePos(i, cnt, rowY){ var w = G.W - 24, tw = Math.min(G.phone ? 66 : 120, (w - 30) / (cnt + 1)); return { x: 12 + 14 + i * (tw + 6) + tw / 2, y: rowY, w: tw }; }
    function drawBuild(){
      var R = recipeById(st.rid), S2 = stages(R), s = st.rs, gr = G.gr, cur = S2[s], prev = s ? S2[s - 1] : null;
      boxes = []; for(var k0 in LB) LB[k0].style.display = 'none';
      var y1 = G.rows.y1, y2 = G.rows.y2, th = '', u = st.ru, ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      var rowA = rowTiles(prev ? prev.c : cur.c), rowB = prev ? rowTiles(cur.c) : null, px = G.phone ? 12 : 14;
      function tile(t, P, cls, op){ return '<g class="tl2-tile ' + cls + '" style="opacity:' + op.toFixed(2) + '" transform="translate(' + f1(P.x) + ' ' + f1(P.y) + ')"><rect x="' + f1(-P.w / 2) + '" y="-16" width="' + f1(P.w) + '" height="32" rx="8"/><text y="5" text-anchor="middle" style="font-size:' + px + 'px">' + termTxt(t.a, t.k, true) + '</text></g>'; }
      rowA.forEach(function(t, i){ th += tile(t, tilePos(i, rowA.length + 1, y1), 'is-a', 1); });
      th += '<g class="tl2-tile is-more" transform="translate(' + f1(tilePos(rowA.length, rowA.length + 1, y1).x) + ' ' + y1 + ')"><text y="5" text-anchor="middle">⋯</text></g>';
      if(rowB){
        rowB.forEach(function(t, i){
          var to = tilePos(i, rowB.length + 1, y2), fromI = -1, sk = cur.src[t.k];
          rowA.forEach(function(q, j){ if(q.k === sk) fromI = j; });
          var from = fromI >= 0 ? tilePos(fromI, rowA.length + 1, y1) : to, P = { x: from.x + (to.x - from.x) * ease, y: from.y + (to.y - from.y) * ease, w: to.w };
          th += tile(t, P, 'is-b', fromI >= 0 ? 1 : ease);
        });
        th += '<g class="tl2-tile is-more" style="opacity:' + ease.toFixed(2) + '" transform="translate(' + f1(tilePos(rowB.length, rowB.length + 1, y2).x) + ' ' + y2 + ')"><text y="5" text-anchor="middle">⋯</text></g>';
      }
      E.tiles.innerHTML = th;
      put('rA', 'is-f', (prev ? R.names[s - 1] : R.names[0]) + ' =', [[18, y1 - 22, 'start']]);
      if(rowB) put('rB', 'is-p', R.names[s] + ' =', [[18, y2 - 22, 'start']]);
      // the move button sits between the rows (or under the only row)
      var next = s < R.ops.length ? R.ops[s] : null;
      opBtn.textContent = next ? next.say : 'Start again from ' + R.names[0];
      opBtn.style.top = (rowB ? (y1 + y2) / 2 - 15 : y2 - 15) + 'px';
      opBtn.style.left = (G.W - opBtn.offsetWidth - 16) + 'px';
      // the graph: the function now and the polynomial of its terms up to degree 10
      var fn = R.fns[s], cc = cur.c, deg = 10;
      var rd = curveD(fn, G.v[0], G.v[1], 500), pd = curveD(function(x){ return polyC(cc, x, deg); }, G.v[0], G.v[1], 500);
      at(E.rail0, { d: rd }); at(E.rail1, { d: rd }); at(E.ruler0, { d: pd }); at(E.ruler1, { d: pd });
      if(!K.reduced() && u < 1){ [E.ruler0, E.ruler1].forEach(function(e){ e.style.opacity = ease.toFixed(2); }); } else [E.ruler0, E.ruler1].forEach(function(e){ e.style.opacity = ''; });
      put('gname', 'is-f', 'f(x) = ' + R.names[s], [[gr.l + 8, gr.t + G.fs + 4, 'start']]);
      put('gpoly', 'is-p', 'its terms up to x' + sup(deg), [[gr.l + 8, gr.t + 2 * G.fs + 10, 'start'], [gr.r - 8, gr.t + G.fs + 4, 'end']]);
      statics.forEach(function(q){ put(q[0], q[5], q[1], [[q[2], q[3], q[4]]]); });
      words();
    }
    function animate(){ if(!raf) raf = requestAnimationFrame(tick); }
    var lastT = 0;
    function tick(now){
      raf = 0; var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016, more = false; lastT = now;
      if(st.u < 1){ st.u = Math.min(1, st.u + dt / 0.28); more = true; }
      if(Math.abs(st.cd - st.c) > 1e-6){ st.cd += (st.c - st.cd) * Math.min(1, dt * 12); if(Math.abs(st.cd - st.c) < 0.002) st.cd = st.c; more = true; }
      if(Math.abs(st.xd - st.x) > 1e-6){ st.xd += (st.x - st.xd) * Math.min(1, dt * 12); if(Math.abs(st.xd - st.x) < 0.002) st.xd = st.x; more = true; }
      if(st.ru < 1){ st.ru = Math.min(1, st.ru + dt / 0.7); more = true; }
      draw();
      if(more) raf = requestAnimationFrame(tick); else lastT = 0;
    }
    function draw(){ if(!G) return; if(st.tab === 'build') drawBuild(); else drawFit(); }

    /* ---------------------------------------------------- the cause line */
    function partsNow(){
      if(st.tab === 'build'){
        var R = recipeById(st.rid), S2 = stages(R), s = st.rs;
        if(!s) return [{ t: R.names[0] + ' = ' + seriesTxt(S2[0].c), role: 'f' }, { t: 'next: ' + R.ops[0].say.toLowerCase(), role: 'op' }];
        return [{ t: R.names[s - 1], role: 'f' }, { t: R.ops[s - 1].say.toLowerCase(), role: 'op' }, { t: R.names[s] + ' = ' + seriesTxt(S2[s].c), role: 'p' }];
      }
      var nTxt = 'n = ' + (st.u >= 1 ? st.n : st.nOld);
      if(st.tab === 'fit'){
        var Ft = fitOf(st.c, st.u >= 1 ? st.n : st.nOld), a = Ft.edgeA ? 'past the left edge' : nv(Ft.a, 2), b = Ft.edgeB ? 'past the right edge' : nv(Ft.b, 2);
        return [{ t: nTxt, role: 'n' }, { t: 'P' + subn(st.u >= 1 ? st.n : st.nOld) + ' stays within 0.01 of f', role: 'p' }, { t: (Ft.edgeA && Ft.edgeB) ? 'across the whole view' : 'from ' + a + ' to ' + b, role: 'fit' }];
      }
      var f = F(), x = st.x, c = st.c, n = st.n, B = boundAt(c, n, x), err = Math.abs(f.f(x) - Pn(c, n, x));
      return [{ t: 'x = ' + nv(x, 2), role: 'x' }, { t: 'error ' + s3(err), role: 'e' }, { t: '≤ ' + (B.kind === 'alt' ? 'alternating' : 'Lagrange') + ' bound ' + s3(B.b), role: 'b' }];
    }
    function words(){
      var p = partsNow(); cause.set(p);
      svg.setAttribute('aria-label', (st.tab === 'build' ? 'Building a series from a known one: ' : 'The function ' + FNAME[st.fid] + ' and its Taylor polynomial about ' + nv(st.c, 1) + ': ') + cause.text());
      refLater();
    }
    function fitTake(){ var f = F(); return st.fid === 'ln' || st.fid === 'geo' ? 'More terms fit farther from the center, but only inside the interval of convergence: past it, more terms fit worse.' : 'More terms fit farther from the center: the Taylor polynomials of ' + FNAME[st.fid] + ' close in on it everywhere.'; }
    function buildTake(){ return 'Every term changes the same way, so the new series comes straight from the old one, with no derivatives to take.'; }

    /* ---------------------------------------------------- controls */
    var Kn = K.drag(layer, { key: KEY, label: 'Degree n of the Taylor polynomial', min: 0, max: NMAX, step: 1, value: st.n, track: [0, 0, 1, 0], hint: 'Drag', chip: false,
      valuetext: function(v){ return 'degree ' + Math.round(v); }, tag: function(v){ return 'n = ' + Math.round(v); },
      onInput: function(v){ userActs(); tourDid('drag'); player.stop(); setN(Math.round(v)); } });
    function setN(n){ if(n === st.n) return; st.nOld = st.u >= 1 ? st.n : st.nOld; st.n = n; Kn.value(n); st.u = K.reduced() ? 1 : 0; animate(); if(K.reduced()) draw(); }
    var Hc = K.handle(layer, { key: KEY + '-c', label: 'Center c: drag the clamp along f', value: st.c, min: -3, max: 3, step: 0.1, quiet: true, hint: 'Drag', chip: false,
      at: function(v){ if(!G || st.tab === 'build') return null; var y = F().f(st.cd); return [G.sx(st.cd), G.sy(isFinite(y) ? y : 0)]; },
      dir: function(){ return 0; }, pick: function(px){ return G ? snapC(G.ix(px)) : null; },
      keys: function(v, k, big){ var s = big ? 0.5 : 0.1, f = F(), to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'Home' ? f.centers[0] : k === 'End' ? f.centers[1] : null; return to == null ? null : snapC(to); },
      valuetext: function(v){ return 'center ' + nv(snapC(v), 1); },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ tourDid('center'); st.c = snapC(v); if(K.reduced()){ st.cd = st.c; draw(); } else animate(); } });
    var Hx = K.handle(layer, { key: KEY + '-x', label: 'x where the error is measured', value: st.x, min: -3, max: 3, step: 0.05, hint: 'Drag', chip: false,
      at: function(v){ return G && st.tab === 'err' ? [G.sx(st.xd), G.gr.b] : null; }, dir: function(){ return 0; }, pick: function(px){ return G ? snapX(G.ix(px)) : null; },
      keys: function(v, k, big){ var s = big ? 0.5 : 0.05, to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'Home' ? -99 : k === 'End' ? 99 : null; return to == null ? null : snapX(to); },
      valuetext: function(v){ var keep = st.x; st.x = snapX(v); var t = partsNow().map(function(p){ return p.t; }).join(', '); st.x = keep; return t; },
      onStart: function(){ userActs(); }, onInput: function(v){ tourDid('x'); st.x = snapX(v); if(K.reduced()){ st.xd = st.x; draw(); } else animate(); } });
    function runStart(){ userActs(); tourDid('play'); if(st.n >= NMAX){ st.n = st.nOld = 0; st.u = 1; Kn.value(0); draw(); } if(window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); return true; }

    /* ---------------------------------------------------- tabs, picker, layout */
    function fillPick(){
      pick.innerHTML = '';
      if(st.tab === 'build'){ RECIPES.forEach(function(q){ var op = document.createElement('option'); op.value = q.id; op.textContent = q.names[q.names.length - 1] + ' from ' + q.names[0]; pick.appendChild(op); }); pick.value = st.rid; pickK.textContent = 'Build'; pick.setAttribute('aria-label', 'Series to build'); }
      else { TL.FUNCS.forEach(function(f){ var op = document.createElement('option'); op.value = f.id; op.textContent = FNAME[f.id]; pick.appendChild(op); }); pick.value = st.fid; pickK.textContent = 'Function'; pick.setAttribute('aria-label', 'Function'); }
    }
    var PURP = { fit: 'Each added term lets the polynomial bend once more.', err: 'The error at x is never more than the bound.', build: 'Get a new series from one you know, term by term.' };
    function setTab(v){ if(v === st.tab) return; player.stop(); tour.stop(); st.tab = v; stage.setAttribute('data-tab', v); fillPick(); head.purpose(PURP[v]); layout(true); fade(); }
    function fade(){ if(!K.reduced() && svg.animate) svg.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); }
    pick.addEventListener('change', function(){
      userActs(); tourDid('pick'); player.stop();
      if(st.tab === 'build'){ st.rid = pick.value; st.rs = 0; st.ru = 1; }
      else { st.fid = pick.value; var f = F(); st.c = st.cd = snapC(clamp(0, f.centers[0], f.centers[1])); st.x = st.xd = snapX(st.c + (f.id === 'geo' || f.id === 'ln' ? 0.5 : 1)); Hc.value(st.c); Hx.value(st.x); st.u = 1; }
      save(); layout(true); fade(); say(pick.options[pick.selectedIndex].textContent + '. ' + cause.text());
    });
    function layout(force){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh === lastWH && G) return;
      lastWH = W + 'x' + Hh;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
      for(var k in LB) LB[k].remove(); LB = {}; E = {}; gD.innerHTML = ''; gT.innerHTML = '';
      var b = st.tab === 'build'; opBtn.hidden = !b; Kn.el.hidden = b; Hc.el.hidden = b; Hx.el.hidden = st.tab !== 'err'; player.el.hidden = st.tab !== 'fit';
      Kn.el.classList.toggle('is-quiet', st.tab === 'err');
      geo(W, Hh);
      if(b) drawBuildBack(); else drawBack();
      draw();
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- cue, tour */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; if(cue.active()) cue.hide(true); } }
    var cue = K.cue(layer, { key: KEY, text: 'Drag to add terms', side: 'above', at: function(){ return G && G.trackY ? [trackX(st.n), G.trackY - 26] : [0, 0]; } });
    function tourOf(tab){
      var steps = tab === 'fit' ? [{ id: 'drag', text: 'Drag the knob to add terms. Each term lets the ruler, Pₙ, bend once more, and the green stretch where it lies on the rail f grows.', target: function(){ return Kn.el; } },
        { id: 'center', text: 'The dark clamp is the center c: drag it along f. Pₙ always matches f exactly there.', target: function(){ return Hc.knob; } },
        { id: 'play', text: 'Add terms goes from n = 0 to 12. Try ln(1 + x) or 1/(1 − x): past the interval of convergence, more terms make it worse.', target: function(){ return player.el; } }]
        : tab === 'err' ? [{ id: 'x', text: 'Drag x along the bottom of the graph. The red gap is the error at x; the orange band is the bound, and the curve never leaves it.', target: function(){ return Hx.knob; } },
          { id: 'drag', text: 'Fewer or more terms change the band: more terms, a thinner band (inside the interval of convergence).', target: function(){ return Kn.el; } }]
        : [{ id: 'op', text: 'Press the move: every term of the known series changes the same way, and the new row is the new series.', target: function(){ return opBtn; } },
          { id: 'pick', text: 'Pick another series to build. The graph shows the new function with its terms up to x¹⁰.', target: function(){ return pick; } }];
      return K.tour({ key: KEY + '-' + tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    }
    var tours = { fit: tourOf('fit'), err: tourOf('err'), build: tourOf('build') }, tour = { active: function(){ return tours.fit.active() || tours.err.active() || tours.build.active(); }, stop: function(){ tours.fit.stop(); tours.err.stop(); tours.build.stop(); } };
    function tourDid(x){ var t = tours[st.tab]; if(t && t.active()) t.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; if(cue.active()) cue.hide(false); tour.stop(); tours[st.tab].start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el2('div', 'ls-sec tl2-ref'), refT = 0, LS = null;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 300); }
    function refHtml(){
      var o = '<p class="tl2-howref"><button type="button" class="tk2-how">Show me how</button></p>';
      if(st.tab !== 'build'){
        var f = F(), c = st.c, n = st.n, cs = TL.coef(f, c, n);
        o += '<h3 class="ls-title-l">' + html('$f(x) = ' + f.tex + '$, about $c = ' + nv(c, 1).replace('−', '-') + '$') + '</h3>';
        o += '<p>' + html('$P_{' + n + '}(x) = ' + TL.polyTex(f, c, n) + '$') + '</p>';
        o += '<table class="tl2-nums"><thead><tr><th scope="col">k</th><th scope="col">f⁽ᵏ⁾(c)</th><th scope="col">coefficient f⁽ᵏ⁾(c)/k!</th></tr></thead><tbody>';
        for(var k = 0; k <= Math.min(n, 8); k++) o += '<tr><td>' + k + '</td><td class="r">' + nv(f.d(k, c), 4) + '</td><td class="r">' + nv(cs[k], 5) + '</td></tr>';
        o += '</tbody></table>';
        if(st.tab === 'err' && E.errNow) o += '<p>' + html('At $x = ' + nv(st.x, 2).replace('−', '-') + '$: $|f(x) - P_{' + n + '}(x)| \\approx ' + E.errNow.eT.replace('−', '-').replace(/ × 10(.*)$/, function(m, e){ return ' \\times 10^{' + e.split('').map(function(q){ return q === '⁻' ? '-' : SUPD.indexOf(q); }).join('') + '}'; }) + '$.') + ' ' + (E.errNow.kind === 'alt' ? 'Here the series at x alternates with terms shrinking to 0, so the first term left out bounds the error.' : html('Lagrange: $\\frac{M}{(n+1)!}|x - c|^{n+1}$ with $M$ the largest $|f^{(n+1)}|$ between $c$ and $x$.')) + '</p>';
        o += '<h3 class="ls-h">How to read it</h3><p>' + html('The coefficient of $(x - c)^k$ is $\\frac{f^{(k)}(c)}{k!}$, so $P_n$ matches $f$ and its first $n$ derivatives at the center. Each new term lets it bend once more, and it fits farther from the center, but only inside the interval of convergence: $\\ln(1 + x)$ and $\\frac{1}{1 - x}$ have radius 1 about 0, and past it more terms fit worse. The Lagrange bound $\\frac{M}{(n+1)!}|x - c|^{n+1}$ uses the largest $|f^{(n+1)}|$ on the whole interval from $c$ to $x$; where the series at $x$ alternates with terms decreasing to 0, the first term left out is a bound too.') + '</p>';
      } else {
        var R = recipeById(st.rid), S2 = stages(R);
        o += '<h3 class="ls-title-l">' + esc(R.names[R.names.length - 1]) + ' from ' + esc(R.names[0]) + '</h3>';
        S2.forEach(function(sg, i){ o += '<p><b>' + esc(R.names[i]) + '</b> = ' + esc(seriesTxt(sg.c, 5)) + (i < R.ops.length ? '<br><span class="bt-small">then: ' + esc(R.ops[i].say.toLowerCase()) + '</span>' : '') + '</p>'; });
        o += '<h3 class="ls-h">How to read it</h3><p>Substituting (x² or −x for x) changes every power the same way; multiplying by x shifts every power up by one; differentiating or integrating term by term works on each term like a power of x. The radius of convergence stays the same under differentiation and integration.</p>';
      }
      o += '<h3 class="ls-h">Keys</h3><p class="bt-small">Degree knob: arrows add or remove a term; Home and End. The clamp: arrows move the center by 0.1. The x knob: arrows by 0.05 (Shift: 0.5).</p>';
      ref.innerHTML = o;
      var bt = ref.querySelector('.tk2-how'); if(bt) bt.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }
    function boot(){ stage.setAttribute('data-tab', st.tab); tabs.value(st.tab); fillPick(); head.purpose(PURP[st.tab]); var f = F(); st.c = st.cd = snapC(0); st.x = st.xd = snapX(st.c + (f.id === 'geo' || f.id === 'ln' ? 0.5 : 1)); Hc.value(st.c); Hx.value(st.x); Kn.value(st.n); setTimeout(function(){ layout(true); if(!tour.active() && !touched) cue.show(); }, 80); }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } player.stop(); st.fid = 'exp'; st.rid = 'emx2'; st.rs = 0; st.ru = 1; st.n = st.nOld = 3; st.u = 1; Kn.value(3); if(st.tab !== 'fit'){ tabs.value('fit'); setTab('fit'); } fillPick(); st.c = st.cd = 0; st.x = st.xd = 1; Hc.value(0); Hx.value(1); save(); layout(true); }
    function stopAll(){ player.stop(); if(raf){ cancelAnimationFrame(raf); raf = 0; } lastT = 0; st.u = 1; st.cd = st.c; st.xd = st.x; st.ru = 1; tour.stop(); if(cue.active()) cue.hide(false); if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll,
      _t: { st: st, G: function(){ return G; }, F: F, trackX: trackX, cause: cause, Kn: Kn, Hc: Hc, Hx: Hx, player: player, partsNow: partsNow, fitOf: fitOf, boundAt: boundAt, Pn: Pn, s3: s3, s3v: s3v, snapX: snapX, snapC: snapC, RECIPES: RECIPES, stages: stages, opBtn: opBtn, E: function(){ return E; },
        setTab: function(v){ tabs.value(v); setTab(v); }, setItem: function(k){ pick.value = k; pick.dispatchEvent(new Event('change')); },
        atN: function(n){ st.n = st.nOld = n; st.u = 1; Kn.value(n); draw(); }, atC: function(c){ st.c = st.cd = snapC(c); Hc.value(st.c); draw(); }, atX: function(x){ st.x = st.xd = snapX(x); Hx.value(st.x); draw(); }, atStep: function(s){ st.rs = s; st.ru = 1; layout(true); }, settle: function(){ stopAll(); }, fitTake: fitTake }
    };
  }

  var TITLES = { coef: 'Taylor coefficients', maclaurin: 'A Maclaurin series', lagrange: 'The Lagrange error bound', altbound: 'The alternating series error bound' };
  var METHOD = {
    c2: 'The coefficient of (x − c)^k is the kth derivative at c divided by k!.', c3: 'Divide the third derivative by 3! = 6.',
    P3: 'Term k is f^(k)(c)/k! times (x − c)^k. Keep (x − c), not x.', approx: 'Put the x value into P_3: work with x − c.',
    d2: 'Coefficient times 2! gives f\'\'(c).', d3: 'Coefficient times 3! gives f\'\'\'(c).', ext: 'No linear term means f\'(c) = 0; then the sign of f\'\'(c) decides.',
    how: 'Match the function to a known series and the operation that turns one into the other.',
    co: 'Write the known series, substitute or operate, then read the coefficient.', Pn: 'Write the terms up to the degree asked; no "+ ...".', dm: 'Coefficient of x^m times m!.',
    M: 'Write f^(n+1)(t), then find where it is largest on the interval between the center and x.', B: 'The bound: the first term left out (alternating), or M times |x − c|^(n+1) over (n+1)! (Lagrange).',
    tol: 'Compare the bound with the tolerance: the error is at most the bound.', which: 'Read the series at that x: does it alternate with shrinking terms?',
    why: 'The alternating series bound needs the alternating series test\'s conditions.', N: 'List term sizes until one is below the tolerance.', say: 'An error bound says "at most".'
  };
  function quiz(host, data){
    T.drill(host, data, { slug: 'taylor-lab', noun: 'drill', typeLabel: 'Kind of problem', textOnStage: true,
      types: [{ value: 'coef', label: 'Taylor coefficients' }, { value: 'maclaurin', label: 'Maclaurin series' }, { value: 'lagrange', label: 'Lagrange error bound' }, { value: 'altbound', label: 'Alternating series bound' }],
      generate: function(r, ctx, type){ return TL.generate(r, ctx, type); },
      title: function(p){ return TITLES[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = figure(el, p, api); },
      onStep: function(s, right, api){ if(api.fig && api.fig.after) api.fig.after(s); },
      onTry: function(s, t, api){ return api.fig && api.fig.tryOn ? api.fig.tryOn(s, t) : false; },
      method: function(s, p){ return METHOD[s.key] || ''; }
    });
  }
  function sized(box, draw, ratio){
    var last = '';
    function dims(){
      var st = box.closest && box.closest('.ls-drill-stage'), w = Math.round(box.clientWidth) || 480, h = st ? Math.round(box.clientHeight) : 0;
      if(!st || h < 150) h = Math.round(Math.min(w * (ratio || 0.6), 360));
      return [Math.max(240, w), Math.max(150, h)];
    }
    function go(force){ var d = dims(), k = d.join('x'); if(k === last && !force) return; last = k; draw(d[0], d[1]); }
    draw(480, Math.round(480 * (ratio || 0.6)));
    setTimeout(function(){ go(true); }, 0);
    if(window.ResizeObserver){ var t = null; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(go, 40); }).observe(box); }
  }
  function figure(el, p){
    var g = p.fig, done = {}, mine = null, W = 480, Hh = 300;
    if(g.kind === 'lag' && !g.f) return null; // a general f: nothing to draw
    if(g.kind === 'alt') return altFig(el, p);
    var curves, view, marks;
    var fOf = { exp: Math.exp, sin: Math.sin, cos: Math.cos, atan: Math.atan, ln: function(x){ return x > -1 ? Math.log(1 + x) : NaN; }, expneg: function(x){ return Math.exp(-x); } };
    function polyF(cs, c){ return function(x){ var s = 0, q = 1; for(var k = 0; k < cs.length; k++){ s += cs[k] * q; q *= (x - c); } return s; }; }
    function setup(){
      if(g.kind === 'coef'){
        var c = g.c, cs = g.cs; view = { x: [c - 1.6, c + 1.6] };
        curves = function(){
          var out = [], tan = polyF(cs.slice(0, 2), c);
          out.push({ f: tan, cls: 'tl-q1', label: 'tangent line' });
          if(cs.length > 4){ if(done.d3 || done.ext) out.push({ f: polyF(cs, c), cls: 'tl-p', label: 'P₄' }); }
          else { if(done.c2) out.push({ f: polyF(cs.slice(0, 3), c), cls: 'tl-q2', label: 'P₂' }); if(done.c3 || done.P3) out.push({ f: polyF(cs, c), cls: 'tl-p', label: 'P₃' }); }
          return out;
        };
        var ys = []; for(var i = 0; i <= 40; i++){ var x = view.x[0] + 3.2 * i / 40; ys.push(polyF(cs, c)(x)); }
        var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), pad = Math.max(1, (hi - lo) * 0.1);
        view.y = [Math.max(lo - pad, cs[0] - 12), Math.min(hi + pad, cs[0] + 12)];
        marks = function(){ var m = [{ at: [c, cs[0]], label: '(' + c + ', ' + num(cs[0], 2).replace(/\.00$/, '') + ')' }]; if(done.approx && g.x1 != null) m.push({ at: [g.x1, polyF(cs, c)(g.x1)], label: 'P₃(' + g.x1 + ')', cls: 'is-p' }); return m; };
      } else if(g.kind === 'mac'){
        var f = M.fn(g.f, ['x']); view = { x: [-2.2, 2.2] };
        var fy = []; for(i = 0; i <= 60; i++){ var v = f(-2.2 + 4.4 * i / 60); if(isFinite(v)) fy.push(v); }
        var l2 = Math.min.apply(null, fy), h2 = Math.max.apply(null, fy); view.y = [Math.max(-4, l2 - 0.5), Math.min(6, h2 + 0.5)]; if(view.y[1] - view.y[0] < 2){ view.y = [view.y[0] - 1, view.y[1] + 1]; }
        curves = function(){ var out = [{ f: function(x){ try{ return f(x); }catch(e){ return NaN; } }, cls: 'tl-f', label: 'f' }]; if(done.Pn) out.push({ f: polyF(g.cs, 0), cls: 'tl-p', label: 'P' + sub(g.n) }); return out; };
        marks = function(){ return []; };
      } else if(g.kind === 'lag' || g.kind === 'talt'){
        var ff = fOf[g.f], n = g.n, x1 = g.x1, cc = g.c || 0, cs2 = [], Fm = TL.funcById(g.f === 'expneg' ? 'exp' : g.f);
        for(var k = 0; k <= n; k++) cs2.push(g.f === 'expneg' ? Math.pow(-1, k) / TL.fact(k) : Fm.d(k, cc) / TL.fact(k));
        var Pf = polyF(cs2, cc); view = { x: [Math.min(cc, x1) - 0.6 * Math.max(0.4, Math.abs(x1 - cc)) - 0.2, Math.max(cc, x1) + 0.6 * Math.max(0.4, Math.abs(x1 - cc)) + 0.2] };
        var vs = []; for(i = 0; i <= 50; i++){ var xx = view.x[0] + (view.x[1] - view.x[0]) * i / 50; vs.push(ff(xx)); vs.push(Pf(xx)); }
        vs = vs.filter(isFinite); var a0 = Math.min.apply(null, vs), b0 = Math.max.apply(null, vs), pd = (b0 - a0) * 0.15 + 0.1; view.y = [a0 - pd, b0 + pd];
        curves = function(){ return [{ f: ff, cls: 'tl-f', label: 'f' }, { f: Pf, cls: 'tl-p', label: 'P' + sub(n) }]; };
        marks = function(){ return [{ at: [x1, Pf(x1)], label: 'x = ' + x1, bracket: done.B ? g.bound : null, fx: ff(x1) }]; };
      }
    }
    var SUBD = '₀₁₂₃₄₅₆₇₈₉';
    function sub(k){ return String(k).split('').map(function(c){ return SUBD[+c]; }).join(''); }
    setup();
    var redraw = function(){};
    function draw(w, h){
      W = w; Hh = h;
      var spec = { label: 'The polynomial and the function in the problem', width: w, height: h, x: view.x, y: view.y, xLabel: 'x', yLabel: 'y' }, Fr = P.frame(spec), out = [];
      curves().forEach(function(cv){ out.push('<path class="' + cv.cls + '" d="' + pathOf(cv.f, view.x[0], view.x[1], Fr, view.y, 260) + '"/>'); });
      if(mine) out.push('<path class="tl-mine" d="' + pathOf(mine, view.x[0], view.x[1], Fr, view.y, 260) + '"/>');
      marks().forEach(function(m){
        var cy = function(v){ return Fr.sy(Math.max(view.y[0], Math.min(view.y[1], v))); };
        if(m.bracket != null){ var bx = Fr.sx(m.at[0]) + 10; out.push('<path class="tl-bbar" d="M' + r2(bx) + ' ' + r2(cy(m.at[1] - m.bracket)) + 'h6V' + r2(cy(m.at[1] + m.bracket)) + 'h-6"/>'); }
        if(m.fx != null && isFinite(m.fx)) out.push('<line class="tl-gap" x1="' + r2(Fr.sx(m.at[0])) + '" x2="' + r2(Fr.sx(m.at[0])) + '" y1="' + r2(cy(m.fx)) + '" y2="' + r2(cy(m.at[1])) + '"/>');
        out.push('<circle class="tl-qm ' + (m.cls || '') + '" cx="' + r2(Fr.sx(m.at[0])) + '" cy="' + r2(cy(m.at[1])) + '" r="5.5"/><text class="tl-qlab" x="' + r2(Fr.sx(m.at[0]) + 9) + '" y="' + r2(cy(m.at[1]) - 9) + '">' + esc(m.label) + '</text>');
      });
      var cvs = curves(), key = cvs.map(function(cv){ return '<span class="' + cv.cls.replace('tl-', 'tl-k-') + '">' + esc(cv.label) + '</span>'; }).join('') + (mine ? '<span class="tl-k-mine">yours</span>' : '');
      el.innerHTML = '<figure class="cd-fig tl-qfig">' + P.svg(spec).replace('</svg>', out.join('') + '</svg>') + '<figcaption class="tl-key">' + key + '</figcaption></figure>';
    }
    sized(el, function(w, h){ redraw = function(){ draw(w, h); }; draw(w, h); }, 0.6);
    return {
      after: function(s){ done[s.key] = true; if(s.kind === 'expr') mine = null; redraw(); },
      tryOn: function(s, t){
        if(s.kind !== 'expr' || !t.fn) return false;
        mine = t.ok || t.shown ? null : t.fn; if(t.ok || t.shown) done[s.key] = true; redraw();
        return t.ok || t.shown ? 'The picture shows the right polynomial.' : 'The picture shows yours, dashed.';
      }
    };
  }
  /* An alternating series: partial sums against the sum, the bound as a bracket at S_N. */
  function altFig(el, p){
    var g = p.fig, A = TL.altFam(g.id, g.prm), done = {}, redraw = function(){};
    function draw(w, h){
      var N = Math.max(g.N + 4, 10), sums = [], s = 0, xs = [];
      for(var k = 0; k < N; k++){ var n = A.n0 + k, sg = A.sg === 'n' ? (n % 2 ? -1 : 1) : (n % 2 ? 1 : -1); s += sg * A.b(n); sums.push(s); xs.push(k + 1); }
      var lo = Math.min.apply(null, sums), hi = Math.max.apply(null, sums), pd = (hi - lo) * 0.18 + 0.02;
      var spec = { label: 'Partial sums of the alternating series', width: w, height: h, x: [0.3, N + 0.7], y: [lo - pd, hi + pd], xLabel: 'terms', yLabel: '', xStep: N > 12 ? 2 : 1 }, Fr = P.frame(spec), out = [];
      if(g.sum != null) out.push('<line class="tl-sum" x1="' + Fr.pad.l + '" x2="' + (Fr.w - Fr.pad.r) + '" y1="' + r2(Fr.sy(g.sum)) + '" y2="' + r2(Fr.sy(g.sum)) + '"/>');
      out.push('<path class="tl-spath" d="' + sums.map(function(v, i){ return (i ? 'L' : 'M') + r2(Fr.sx(i + 1)) + ' ' + r2(Fr.sy(v)); }).join('') + '"/>');
      sums.forEach(function(v, i){ out.push('<circle class="tl-sdot' + (i === g.N - 1 ? ' is-cur' : '') + '" cx="' + r2(Fr.sx(i + 1)) + '" cy="' + r2(Fr.sy(v)) + '" r="' + (i === g.N - 1 ? 6 : 3.6) + '"/>'); });
      var SN = sums[g.N - 1];
      if(done.B){ var b = A.b(A.n0 + g.N), bx = Fr.sx(g.N) + 11; out.push('<path class="tl-bbar" d="M' + r2(bx) + ' ' + r2(Fr.sy(SN - b)) + 'h6V' + r2(Fr.sy(SN + b)) + 'h-6"/>'); }
      out.push('<text class="tl-qlab" x="' + r2(Fr.sx(g.N) + (done.B ? 22 : 9)) + '" y="' + r2(Fr.sy(SN) + 4) + '">S' + String(g.N).split('').map(function(c){ return '₀₁₂₃₄₅₆₇₈₉'[+c]; }).join('') + '</text>');
      el.innerHTML = '<figure class="cd-fig tl-qfig">' + P.svg(spec).replace('</svg>', out.join('') + '</svg>') + '<figcaption class="tl-key"><span class="tl-k-s">partial sums</span>' + (g.sum != null ? '<span class="tl-k-sum">the sum, ' + esc(plainTex(g.sumTex)) + '</span>' : '') + (done.B ? '<span class="tl-k-b">the bound around S' + '</span>' : '') + '</figcaption></figure>';
    }
    sized(el, function(w, h){ redraw = function(){ draw(w, h); }; draw(w, h); }, 0.6);
    return { after: function(s){ done[s.key] = true; redraw(); }, tryOn: function(){ return false; } };
  }
})();
