/* Series lab, tools v2 (docs/tools-v2-calcbc-series-lab-brief.md; the standard: docs/tools-v2-standard.md). On the shared
   kit (assets/course/tool-kit2.js) through AB's course adapter ApCalcTools.studioKit2 (BC runs AB's runtime). OWNED BY
   THIS TOOL ONLY. Model: ApCalcMath.seriesLab (calculus-bc/assets/tools/math/series-lab.js); BC's interval grader
   ApCalcBCInterval (calculus-bc/assets/cbc-interval.js).

   EXPLORE (free play, nothing graded, no side panel), three tabs:
   1. Partial sums: a staircase of columns on a board, one per partial sum S_n; each column's colored top is the term
      just added (green up, orange down). The knob under the columns adds terms (1 to 40, then 10^2 ... 10^6 terms,
      each step ten times as many); a line marks the sum S when there is one; for an alternating series a bracket
      beside S_N is the error bound |a_(N+1)|, and a thin line over the columns is the sum of |a_n| (absolute against
      conditional). "Add terms" runs N to a million and ends on the takeaway.
   2. Which test: the terms as bars and eight chips on the picture (nth term, geometric, p-series, integral,
      comparison, limit comparison, ratio, alternating), each marked settles it / no conclusion / does not apply for
      this series; the chosen test's evidence is drawn on the bars.
   3. Power series: the function and its partial sums over a number line whose bar is the interval of convergence
      (filled end included, open end left out); drag x along the line, the ratio limit at x in the cause line.
   "?" holds the series' facts, the eight checks with their reasons, the table of n, a_n, S_n and the keys.

   TEST YOURSELF (unchanged frame): ApCalcTools.drill with five kinds (partial, sum, test, absolute, interval); the
   interval step is graded in four parts by ApCalcBCInterval. Records series-lab:<context>:<step>; ?seed= and #quiz. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot;
  if(!T || !M || !M.seriesLab || !P) return;
  var S = M.seriesLab, esc = T.esc, IV = window.ApCalcBCInterval;
  function tex(s, o){ return window.ApCalcTex ? window.ApCalcTex.render(s, o || {}) : esc(s); }
  function html(s){ return window.ApCalcTex ? window.ApCalcTex.html(s) : esc(s); }
  function plainTex(s){ return window.ApCalcTex ? window.ApCalcTex.text(s) : s; }
  function r2(v){ return Math.round(v * 100) / 100; }
  function d3(v){ return isFinite(v) ? T.F(v, 3) : '—'; }
  function sig(v){ if(!isFinite(v)) return '—'; var a = Math.abs(v); return a !== 0 && (a < 0.001 || a >= 1e5) ? v.toExponential(2).replace('-', '−') : T.F(v, a < 1 ? 4 : 3); }
  function phone(el){ var r = el && el.closest && el.closest('.ls-root'); return !!(r && r.classList.contains('ls-phone')) || window.innerWidth <= 640; }
  var STATUS = { works: ['Settles it', 'is-works'], inc: ['No conclusion', 'is-inc'], na: ['Does not apply', 'is-na'] };
  var ORDER = ['nth', 'integral', 'direct', 'limit', 'alt', 'ratio'];

  T.mount('series-lab', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'series-lab', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore2(h, data); if(window.LevlToolTest) window.ApCalcBCSeriesLab = ex._t; },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
    return md;
  });

  /* A partial-sums chart: terms as bars, S_n as dots on a line, a sum line, a bracket.
     o: { a(n), n0, N, sum, sumLabel, bound: { at, half }, w, h, label, mine } */
  function sumsSvg(o){
    var n0 = o.n0, N = o.N, a = [], s = [], acc = 0;
    for(var k = 0; k < N; k++){ var v = o.a(n0 + k); a.push(v); acc += v; s.push(acc); }
    var vals = a.concat(s).concat(o.sum != null && isFinite(o.sum) ? [o.sum] : []).concat(o.mine != null && isFinite(o.mine) ? [o.mine] : []).filter(isFinite);
    var lo = Math.min(0, Math.min.apply(null, vals)), hi = Math.max(0, Math.max.apply(null, vals));
    var cap = o.cap || Infinity;
    if(hi > cap) hi = cap; if(lo < -cap) lo = -cap;
    var pad = (hi - lo) * 0.12 || 1; hi += pad; if(lo < 0) lo -= pad;
    var xs = [n0 - 0.7, n0 + N - 0.3];
    var spec = { label: o.label, width: o.w, height: o.h, x: xs, y: [lo, hi], xLabel: 'n', yLabel: '', xStep: N > 24 ? 5 : N > 10 ? 2 : 1 };
    var F = P.frame(spec), base = P.svg(spec), out = [], bw = Math.max(2, Math.min(16, (F.sx(n0 + 1) - F.sx(n0)) * 0.42));
    var clampY = function(y){ return Math.max(lo, Math.min(hi, y)); };
    a.forEach(function(v, i){ var x = F.sx(n0 + i), y0 = F.sy(0), y1 = F.sy(clampY(v)); out.push('<rect class="sl-bar' + (i === N - 1 ? ' is-cur' : '') + '" x="' + r2(x - bw / 2) + '" y="' + r2(Math.min(y0, y1)) + '" width="' + r2(bw) + '" height="' + r2(Math.max(0.6, Math.abs(y1 - y0))) + '"/>'); });
    if(o.sum != null && isFinite(o.sum)){
      var ys = F.sy(o.sum);
      out.push('<line class="sl-sum" x1="' + F.pad.l + '" x2="' + (F.w - F.pad.r) + '" y1="' + r2(ys) + '" y2="' + r2(ys) + '"/>');
      if(o.sumLabel) out.push('<text class="sl-sumlab" x="' + (F.w - F.pad.r - 4) + '" y="' + r2(ys - 7) + '" text-anchor="end">' + esc(o.sumLabel) + '</text>');
    }
    if(o.mine != null && isFinite(o.mine)){ var ym = F.sy(clampY(o.mine)); out.push('<line class="sl-mine" x1="' + F.pad.l + '" x2="' + (F.w - F.pad.r) + '" y1="' + r2(ym) + '" y2="' + r2(ym) + '"/><text class="sl-minelab" x="' + (F.pad.l + 6) + '" y="' + r2(ym - 6) + '">yours: ' + esc(sig(o.mine)) + '</text>'); }
    if(o.bound){
      var bx = F.sx(n0 + N - 1) + bw + 6, b1 = F.sy(clampY(s[N - 1] - o.bound)), b2 = F.sy(clampY(s[N - 1] + o.bound));
      out.push('<path class="sl-bound" d="M' + r2(bx - 4) + ' ' + r2(b1) + 'H' + r2(bx) + 'V' + r2(b2) + 'H' + r2(bx - 4) + '"/>');
    }
    var pts = s.map(function(v, i){ return [F.sx(n0 + i), F.sy(clampY(v))]; });
    out.push('<path class="sl-path" d="' + pts.map(function(p, i){ return (i ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1]); }).join('') + '"/>');
    pts.forEach(function(p, i){ var off = s[i] > hi || s[i] < lo; out.push('<circle class="sl-dot' + (i === N - 1 ? ' is-cur' : '') + (off ? ' is-off' : '') + '" cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" r="' + (i === N - 1 ? 5.5 : N > 30 ? 2.8 : 3.6) + '"/>'); });
    if(o.curLabel !== false){
      // above the dot, or below it when the sum line (or the top) is in the way
      var cp = pts[N - 1], right = cp[0] > F.w * 0.62, ly = cp[1] - 10;
      var ysum = o.sum != null && isFinite(o.sum) ? F.sy(o.sum) : null;
      if(ly < F.pad.t + 12 || (ysum != null && Math.abs(ly - 4 - ysum) < 16) || (ysum != null && ysum < cp[1] && cp[1] - ysum < 26)) ly = cp[1] + 20;
      ly = Math.min(F.h - F.pad.b - 4, ly);
      // pushed back up by the x-axis onto the sum's own label (a sum of 0 at the center of a power series): sit on the line above it
      if(ysum != null && o.sumLabel && right && Math.abs(ly - (ysum - 7)) < 15) ly = ysum - 7 - 17;
      out.push('<text class="sl-curlab" x="' + r2(right ? cp[0] - 10 : cp[0] + 10) + '" y="' + r2(ly) + '" text-anchor="' + (right ? 'end' : 'start') + '">S' + sub(n0 + N - 1) + ' = ' + esc(sig(s[N - 1])) + '</text>');
    }
    return { svg: base.replace('</svg>', out.join('') + '</svg>'), F: F, sums: s, terms: a };
  }
  var SUBD = '₀₁₂₃₄₅₆₇₈₉';
  function sub(n){ return String(n).split('').map(function(c){ return SUBD[+c] || c; }).join(''); }

  /* Many terms. The slider runs 1 to 40 one term at a time, then 10², 10³, ... 10⁶ (index 41 to 45). */
  var NMAX_LIN = 40, NIDX_MAX = 45;
  function idxToN(i){ return i <= NMAX_LIN ? i : Math.pow(10, i - NMAX_LIN + 1); }
  function nToIdx(n){ return n <= NMAX_LIN ? n : NMAX_LIN - 1 + Math.round(Math.log(n) / Math.LN10); }
  var SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function pow10(n){ var e = Math.round(Math.log(n) / Math.LN10); return n >= 1e4 && Math.pow(10, e) === n ? e : -1; }
  function fmtN(n){ var e = pow10(n); return e > 0 ? '10' + String(e).split('').map(function(c){ return SUPD[+c]; }).join('') : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function nTex(n){ var e = pow10(n); return e > 0 ? '10^{' + e + '}' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}'); }
  function lineSvg(o){
    var w = o.w, h = o.h || 74, L = 18, Rt = w - 18, v = o.view, sx = function(x){ return L + (x - v[0]) / (v[1] - v[0]) * (Rt - L); }, y = Math.max(34, Math.round(h * 0.5)), out = [];
    out.push('<line class="sl-nl" x1="' + L + '" x2="' + Rt + '" y1="' + y + '" y2="' + y + '"/>');
    var span = v[1] - v[0], st = span > 12 ? 2 : span > 5 ? 1 : 0.5;
    for(var t = Math.ceil(v[0] / st) * st; t <= v[1] + 1e-9; t += st){ var X = sx(t); out.push('<line class="sl-nlt" x1="' + r2(X) + '" x2="' + r2(X) + '" y1="' + (y - 5) + '" y2="' + (y + 5) + '"/><text class="sl-nltl" x="' + r2(X) + '" y="' + (y + 20) + '" text-anchor="middle">' + esc(String(+t.toFixed(2)).replace('-', '−')) + '</text>'); }
    function band(I, cls, yy, unk){
      if(!I) return;
      if(I.point){ out.push('<circle class="sl-end is-in ' + cls + '" cx="' + r2(sx(I.lo)) + '" cy="' + yy + '" r="6"/>'); return; }
      var a = isFinite(I.lo) ? sx(Math.max(v[0], I.lo)) : L, b = isFinite(I.hi) ? sx(Math.min(v[1], I.hi)) : Rt;
      out.push('<line class="sl-band ' + cls + '" x1="' + r2(a) + '" x2="' + r2(b) + '" y1="' + yy + '" y2="' + yy + '"/>');
      [['lo', I.lo, I.loIn], ['hi', I.hi, I.hiIn]].forEach(function(e){
        if(!isFinite(e[1])){ out.push('<path class="sl-arrow ' + cls + '" d="' + (e[0] === 'lo' ? 'M' + (L + 8) + ' ' + (yy - 6) + 'L' + L + ' ' + yy + 'L' + (L + 8) + ' ' + (yy + 6) : 'M' + (Rt - 8) + ' ' + (yy - 6) + 'L' + Rt + ' ' + yy + 'L' + (Rt - 8) + ' ' + (yy + 6)) + '"/>'); return; }
        if(e[1] < v[0] || e[1] > v[1]) return;
        if(unk) out.push('<circle class="sl-end is-unk ' + cls + '" cx="' + r2(sx(e[1])) + '" cy="' + yy + '" r="6"/><text class="sl-unk" x="' + r2(sx(e[1])) + '" y="' + (yy - 11) + '" text-anchor="middle">?</text>');
        else out.push('<circle class="sl-end ' + (e[2] ? 'is-in ' : 'is-out ') + cls + '" cx="' + r2(sx(e[1])) + '" cy="' + yy + '" r="6"/>');
      });
    }
    band(o.I, 'is-key', y, o.unknownEnds);
    band(o.mine, 'is-mine', y - 16, false);
    if(o.center != null){ var cx = sx(o.center); out.push('<line class="sl-ctr" x1="' + r2(cx) + '" x2="' + r2(cx) + '" y1="' + (y - 9) + '" y2="' + (y + 9) + '"/>'); }
    if(o.x != null){ var xx = sx(o.x); out.push('<g class="sl-xmark" transform="translate(' + r2(xx) + ' ' + y + ')"><path d="M0 -4L-7 -16H7Z"/></g>'); }
    return { svg: '<svg class="calc-plot sl-line" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(o.label || 'Number line with the interval of convergence') + '">' + out.join('') + '</svg>', sx: sx, ix: function(px){ return v[0] + (px - L) / (Rt - L) * (v[1] - v[0]); } };
  }
  /* ============================================================ explore (tools v2) */
  var uid2 = 0, NS = 'http://www.w3.org/2000/svg';
  function el2(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function sv(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? (Math.round(o[k] * 10) / 10) : o[k]); }
  function f1(v){ return (Math.round(v * 10) / 10).toFixed(1); }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function rnd(v, d){ var p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-9) / p; return v < 0 ? -a : a; }
  function nv(v, d){ if(!isFinite(v)) return '∞'; var r = rnd(v, d == null ? 3 : d); if(r === 0) r = 0; return r.toFixed(d == null ? 3 : d).replace('-', '−'); }
  /* a small positive number to three significant figures (the error bound) */
  function sg3(v){ if(v >= 0.1) return nv(v, 3); var e = Math.floor(Math.log(v) / Math.LN10), d = Math.min(8, 2 - e); return nv(v, d); }
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }
  function storeGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function storeSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function ptex(s){ return plainTex(s).replace(/-/g, '−'); }
  /* Partial sums and sums of absolute values at every index of the knob (1 to 40 one term at a time, then 10², ...,
     10⁶), by compensated addition, once per series. A term that is not finite (3ⁿ/n! past n = 170) counts as 0. */
  var sumCache = {};
  function sumsOf(g){
    if(sumCache[g.id]) return sumCache[g.id];
    // a series whose terms shrink geometrically or faster (ratio limit below 1) has nothing left past n = 400
    var S = [0], A = [0], s = 0, c = 0, sa = 0, ca = 0, n = g.n0, done = 0, fast = g.ratioL < 1 && Math.abs(g.a(400)) < 1e-30;
    for(var i = 1; i <= NIDX_MAX; i++){
      var N = idxToN(i);
      while(done < N){ var t = fast && n > 400 ? 0 : g.a(n); if(!isFinite(t)) t = 0; var y = t - c, u = s + y; c = (u - s) - y; s = u; var ya = Math.abs(t) - ca, ua = sa + ya; ca = (ua - sa) - ya; sa = ua; n++; done++; }
      S.push(s); A.push(sa);
    }
    return (sumCache[g.id] = { S: S, A: A });
  }
  var TESTS8 = [['nth', 'nth term'], ['geo', 'Geometric'], ['p', 'p-series'], ['integral', 'Integral'], ['direct', 'Comparison'], ['limit', 'Limit comparison'], ['ratio', 'Ratio'], ['alt', 'Alternating']];
  var TNAME8 = { nth: 'nth term test', geo: 'Geometric series', p: 'p-series', integral: 'Integral test', direct: 'Direct comparison', limit: 'Limit comparison', ratio: 'Ratio test', alt: 'Alternating series test' };
  var STAT = { works: 'settles it', inc: 'no conclusion', na: 'does not apply' };
  /* The short chain for a test on a gallery series (the cause line); the full reason is in "?". */
  function shortOf(g, t){
    var b = g.board[t], st = b[0], div = g.verdict === 'div', end = div ? 'diverges' : g.verdict === 'cond' ? 'converges' : 'converges';
    var na = { pos: 'terms change sign → does not apply', alt: 'all terms positive → does not apply', fac: 'n! has no f(x) → does not apply', inc: 'f increases → does not apply' };
    switch(t){
      case 'nth': return g.lim === 0 ? ['lim aₙ = 0', 'no conclusion'] : ['lim aₙ = ' + g.lim + ' ≠ 0', 'diverges'];
      case 'geo': return st === 'works' ? ['r = 1/2, |r| < 1', 'converges to 1'] : ['aₙ₊₁/aₙ changes', 'not geometric'];
      case 'p': return st === 'works' ? ({ p2: ['p = 2 > 1', 'converges'], harm: ['p = 1', 'diverges'], rootn: ['p = 1/2 ≤ 1', 'diverges'], altp2: ['Σ|aₙ| has p = 2 > 1', 'converges absolutely'] }[g.id]) : g.id === 'altharm' || g.id === 'leib' ? ['Σ|aₙ| like p = 1', 'not absolute'] : ['not of the form 1/nᵖ', 'does not apply'];
      case 'integral': return st === 'na' ? [g.id === 'nth' ? 'f increases' : g.altOK ? 'terms change sign' : 'n! has no f(x)', 'does not apply'] : [g.fTex ? '∫ f(x) dx ' + (isFinite(g.I) ? '= ' + nv(g.I, 3) : '= ∞') : '∫ f(x) dx', isFinite(g.I) ? 'converges' : 'diverges'];
      case 'direct': if(st === 'na') return g.self ? ['bₙ = aₙ is the benchmark itself', 'does not apply'] : ['terms change sign', 'does not apply'];
        if(!g.cmp) return [b[0] === 'inc' ? 'nothing simple to compare' : 'compare', STAT[st]];
        var ct = PL.cmp[g.id].replace('bₙ = ', '');
        return st === 'works' ? ['aₙ ' + (g.cmp.rel === '=' ? '=' : g.cmp.rel) + ' ' + ct, 'Σbₙ ' + (div ? 'diverges' : 'converges'), end] : ['aₙ ≤ ' + ct, 'but Σbₙ diverges', 'no conclusion'];
      case 'limit': if(st === 'na') return g.selfLimit ? ['bₙ = aₙ is the benchmark itself', 'does not apply'] : ['terms change sign', 'does not apply'];
        if(!g.lc) return ['nothing simple to compare', 'no conclusion'];
        return st === 'works' ? ['aₙ/bₙ → ' + g.lc.L, 'same as Σbₙ', end] : ['aₙ/bₙ → ' + g.lc.L, 'no conclusion'];
      case 'ratio': return g.ratioL < 1 ? ['L = ' + (g.ratioL === 0.5 ? '1/2' : g.ratioL) + ' < 1', 'converges'] : ['L = 1', 'no conclusion'];
      case 'alt': return st === 'na' ? ['all terms positive', 'does not apply'] : ['|aₙ| decreases to 0', 'converges'];
    }
    return [STAT[st]];
  }
  var PL = { f: { geo: 'f(x) = 2⁻ˣ', p2: 'f(x) = 1/x²', harm: 'f(x) = 1/x', rootn: 'f(x) = 1/√x', nlogn: 'f(x) = 1/(x ln x)' },
    cmp: { geo: 'bₙ = 1/2ⁿ', p2: 'bₙ = 1/n²', harm: 'bₙ = 1/n', rootn: 'bₙ = 1/n', fact: 'bₙ = 1/2ⁿ⁻¹', nth: 'bₙ = 1/2', nlogn: 'bₙ = 1/n' },
    lc: { geo: 'bₙ = 1/2ⁿ', p2: 'bₙ = 1/n²', harm: 'bₙ = 1/n', rootn: 'bₙ = 1/√n', nth: 'bₙ = 1', nlogn: 'bₙ = 1/n' },
    sum: { geo: '1', p2: 'π²/6', altharm: 'ln 2', altp2: 'π²/12', leib: 'π/4', fact: 'e', ratio3: 'e³' },
    pf: { p1: 'f(x) = −ln(1 − (x − 3)/2)', p2: 'f(x) = 1/(1 − x)', p4: 'f(x) = ln(1 + x)', p5: 'f(x) = 1/(1 + x²/4)', p6: 'f(x) = eˣ' } };
  function sumTxt(g){ var t = PL.sum[g.id] || ''; return t + (t.length > 1 || /[πe]/.test(t) ? ' ≈ ' + nv(g.sum, 3) : ''); }
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function sci3(v){ var e = Math.floor(Math.log(v) / Math.LN10), m = Math.round(v / Math.pow(10, e) * 100) / 100; if(m >= 10){ m = 1; e++; } return m.toFixed(2) + ' × 10' + (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(function(c){ return SUP[+c]; }).join(''); }
  /* A partial sum as printed: three places, but never printed as the sum before it is reached (review lesson, BC lean
     round 1): within 0.001 of S it reads "S − 9.54 × 10⁻⁷" (or "+"), and past 10⁻¹² "within 10⁻¹² of S". */
  function sVal(g, v){
    if(g.sum == null) return nv(v, 3);
    var gap = v - g.sum, a = Math.abs(gap), sym = PL.sum[g.id] || nv(g.sum, 3);
    if(a >= 1e-3) return nv(v, 3);
    if(a < 1e-12) return 'within 10⁻¹² of ' + sym;
    return sym + (gap < 0 ? ' − ' : ' + ') + (a >= 1e-3 ? nv(a, 3) : sci3(a));
  }
  function sumName(N){ return N <= 1000 ? 'S' + sub(N) : 'S(' + fmtN(N) + ')'; }
  var RT = { p1: '|x − 3|/2', p2: '|x|', p3: '|x|', p4: '|x|', p5: 'x²/4', p6: '0', p7: '∞' };

  function explore2(host, data){
    var K = window.LevlKit2, nid = 'sl2-' + (++uid2), KEY = 'apcalcbc-series-lab';
    var GAL = S.GALLERY, POW = S.POWER;
    GAL.forEach(function(g){ g.altOK = g.board.alt[0] === 'works'; });
    var st = { tab: 'sums', gid: 'geo', idx: 10, idxd: 10, test: 'ratio', pid: 'p1', x: 4, xd: 4, mode: 'explore', yr: null, yrd: null };
    try{ var sv0 = JSON.parse(storeGet('apcalcbc_series-lab_pick') || 'null'); if(sv0){ if(S.galleryById(sv0.g)) st.gid = sv0.g; if(S.powerById(sv0.p)) st.pid = sv0.p; if(TNAME8[sv0.t]) st.test = sv0.t; } }catch(e){}
    function gal(){ return S.galleryById(st.gid) || GAL[0]; }
    function pow(){ return S.powerById(st.pid) || POW[0]; }
    function save(){ storeSet('apcalcbc_series-lab_pick', JSON.stringify({ g: st.gid, p: st.pid, t: st.test })); }
    var G = null, E = {}, LB = {}, boxes = [], raf = 0, lastWH = '';
    var stage = el2('div', 'sl2');
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: [{ value: 'sums', label: 'Partial sums', short: 'Sums' }, { value: 'tests', label: 'Which test', short: 'Tests' }, { value: 'power', label: 'Power series', short: 'Power' }], onChange: function(v){ userActs(); tourDid('tab'); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el2('label', 'sl2-pick'), pick = el2('select', 'sl2-sel'), pickK = el2('span', 'sl2-pick-k');
    pickK.textContent = 'Series'; pick.setAttribute('aria-label', 'Series');
    pickWrap.appendChild(pickK); pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el2('div', 'sl2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="sl2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs>' +
      '<linearGradient id="' + nid + '-blk" x1="0" x2="1"><stop offset="0" class="sl2s-b0"/><stop offset="1" class="sl2s-b1"/></linearGradient>' +
      '<linearGradient id="' + nid + '-up" x1="0" x2="1"><stop offset="0" class="sl2s-u0"/><stop offset="1" class="sl2s-u1"/></linearGradient>' +
      '<linearGradient id="' + nid + '-dn" x1="0" x2="1"><stop offset="0" class="sl2s-d0"/><stop offset="1" class="sl2s-d1"/></linearGradient>' +
      '<clipPath id="' + nid + '-clip"><rect class="sl2-cliprect" x="0" y="0" width="10" height="10"/></clipPath>' +
      '</defs><g class="sl2-back"></g><g class="sl2-dyn"></g><g class="sl2-labs"></g></svg>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var svg = scene.querySelector('svg'), gBack = svg.querySelector('.sl2-back'), gD = svg.querySelector('.sl2-dyn'), gT = svg.querySelector('.sl2-labs'), clipR = svg.querySelector('.sl2-cliprect');
    var layer = K.layer(scene);
    // the test chips sit on the picture (Which test)
    var chips = el2('div', 'sl2-chips'); chips.setAttribute('data-ls-allchips', ''); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Tests');
    TESTS8.forEach(function(t){ var b = el2('button', 'sl2-chip'); b.type = 'button'; b.setAttribute('data-t', t[0]); b.innerHTML = '<span class="sl2-ci" aria-hidden="true"></span><span class="sl2-cn">' + t[1] + '</span>'; b.addEventListener('click', function(){ userActs(); tourDid('chip'); st.test = t[0]; save(); chipState(); draw(true); }); chips.appendChild(b); });
    scene.appendChild(chips);
    var lines = el2('div', 'sl2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 1, max: NIDX_MAX, speed: 5, labels: { play: 'Add terms', pause: 'Pause', again: 'Add them again', rest: 'To 10⁶ terms', next: 'Next term' },
      get: function(){ return st.idxd; }, set: function(v){ runSet(v); }, before: function(){ return runStart(); }, onEnd: function(){ runEnd(); } });
    player.el.classList.add('is-sm');
    lines.appendChild(player.el);
    stage.appendChild(lines);
    var live = el2('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    function part(key, tag, cls, parent){ if(!E[key]) E[key] = sv(tag, { 'class': cls }, parent || gD); return E[key]; }

    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var phone = W <= 640, fs = phone ? 12 : 13;
      G = { W: W, H: H, phone: phone, fs: fs };
      if(st.tab === 'sums'){
        var gr = { l: phone ? 46 : 60, r: W - (phone ? 14 : 26), t: phone ? 30 : 34, b: H - (phone ? 84 : 88) };
        G.gr = gr; G.trackY = gr.b + (phone ? 38 : 40);
        G.xi = function(i){ return gr.l + 10 + (i - 1) / (NIDX_MAX - 1) * (gr.r - gr.l - 20); };
        G.cw = Math.max(3, (G.xi(2) - G.xi(1)) * 0.66);
      } else if(st.tab === 'tests'){
        var top = chipsH();
        var g2 = { l: phone ? 46 : 60, r: W - (phone ? 14 : 26), t: top + (phone ? 26 : 30), b: H - (phone ? 34 : 40) };
        G.gr = g2; G.nb = 15; G.xn = function(k){ return g2.l + 14 + (k + 0.5) / G.nb * (g2.r - g2.l - 28); }; G.bw = (g2.r - g2.l - 28) / G.nb;
      } else {
        var lineY = H - (phone ? 62 : 70), g3 = { l: phone ? 46 : 60, r: W - (phone ? 16 : 30), t: phone ? 28 : 32, b: lineY - (phone ? 66 : 74) };
        G.gr = g3; G.lineY = lineY;
        var P = pow(); G.v = P.view;
        G.sx = function(x){ return g3.l + (x - P.view[0]) / (P.view[1] - P.view[0]) * (g3.r - g3.l); };
        G.ix = function(px){ return P.view[0] + (px - g3.l) / (g3.r - g3.l) * (P.view[1] - P.view[0]); };
        // y range from the function over the interval (or the partial sums near the center when f is not drawn)
        var lo = Infinity, hi = -Infinity, a = Math.max(P.view[0], P.center - (isFinite(P.R) ? P.R : 99)), b = Math.min(P.view[1], P.center + (isFinite(P.R) ? P.R : 99));
        if(P.R === 0){ a = P.view[0]; b = P.view[1]; }
        for(var i = 0; i <= 200; i++){ var x = a + (b - a) * i / 200, y = P.f(x); if(!isFinite(y) || (P.R > 0 && Math.abs(x - P.center) > P.R * 0.97 && P.id !== 'p3' && P.id !== 'p6')) y = S.powerAt(P, x, 8).sums[7]; if(isFinite(y)){ lo = Math.min(lo, y); hi = Math.max(hi, y); } }
        if(P.id === 'p7'){ lo = -1; hi = 3; }
        if(!isFinite(lo)){ lo = -2; hi = 2; }
        var pad = (hi - lo) * 0.25 + 0.3; lo -= pad; hi += pad;
        G.yl = lo; G.yh = hi; G.sy = function(y){ return g3.b - (y - lo) / (hi - lo) * (g3.b - g3.t); };
      }
    }
    function chipsH(){ return chips.offsetHeight ? chips.offsetHeight + 8 : (G && G.phone ? 88 : 48); }
    function niceStep(span, n){ var raw = span / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
    function sy(v){ var g = G.gr, y = st.yrd || st.yr; return g.b - (v - y[0]) / (y[1] - y[0]) * (g.b - g.t); }

    /* ---------------------------------------------------- labels (4 px apart, inside the scene) */
    function free(b){ for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 4 && o[0] < b[2] + 4 && b[1] < o[3] + 4 && o[1] < b[3] + 4) return false; } return b[0] >= 3 && b[2] <= G.W - 3 && b[1] >= 3 && b[3] <= G.H - 3; }
    function put(key, cls, text, cands, px){
      px = px || G.fs;
      var t = LB[key] || (LB[key] = sv('text', { 'class': 'sl2-lab ' + cls }, gT)), w = textW(text, px) * 1.05 + 6;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w + 2 : an === 'middle' ? c[0] - w / 2 : c[0] - 2, b = [x0, c[1] - px - 1.5, x0 + w, c[1] + Math.ceil(px * 0.38)];
        if(!free(b)) continue;
        boxes.push(b); if(t.textContent !== text) t.textContent = text; t.style.fontSize = px + 'px'; at(t, { x: c[0], y: c[1], 'text-anchor': an }); t.style.display = ''; return b;
      }
      t.style.display = 'none'; return null;
    }

    /* ---------------------------------------------------- tab 1: the staircase of partial sums */
    function rangeFor(i){
      var g = gal(), Z = sumsOf(g), lo = 0, hi = 0, alt = !!g.abs;
      for(var k = 1; k <= Math.max(1, i); k++){ lo = Math.min(lo, Z.S[k]); hi = Math.max(hi, Z.S[k]); }
      if(g.sum != null){ lo = Math.min(lo, g.sum); hi = Math.max(hi, g.sum); }
      // the alternating bound's bracket at S_N stays on the board
      if(g.altOK && i >= 1 && i <= NMAX_LIN){ var bb = Math.abs(g.a(g.n0 + idxToN(i))); lo = Math.min(lo, Z.S[i] - bb); hi = Math.max(hi, Z.S[i] + bb); }
      if(alt){ var amax = 0; for(k = 1; k <= Math.max(1, i); k++) amax = Math.max(amax, Z.A[k]); hi = Math.max(hi, Math.min(amax, Math.max(hi, 0.4) * 1.6)); }
      var pad = (hi - lo) * 0.14 || 0.5;
      return [lo < 0 ? lo - pad * 0.6 : 0, hi + pad];
    }
    function drawSumsBack(){
      var g = G.gr, o = [];
      o.push('<rect class="sl2-board" x="' + (g.l - 8) + '" y="' + (g.t - 10) + '" width="' + (g.r - g.l + 16) + '" height="' + (g.b - g.t + 20) + '" rx="10"/>');
      // the n axis below the columns, the knob's groove under it
      o.push('<line class="sl2-groove" x1="' + f1(G.xi(1)) + '" x2="' + f1(G.xi(NIDX_MAX)) + '" y1="' + G.trackY + '" y2="' + G.trackY + '"/>');
      var brk = (G.xi(40) + G.xi(41)) / 2;
      o.push('<path class="sl2-brk" d="M' + f1(brk - 4) + ' ' + (G.trackY - 7) + 'l4 14M' + f1(brk + 1) + ' ' + (G.trackY - 7) + 'l4 14"/>');
      gBack.innerHTML = o.join('');
      part('grid', 'g', 'sl2-grid'); part('cols', 'g', 'sl2-cols'); part('abs', 'path', 'sl2-abs'); part('lim', 'line', 'sl2-limline'); part('brk2', 'path', 'sl2-bound'); part('zero', 'line', 'sl2-zero'); part('cur', 'rect', 'sl2-curcol');
      statics = [];
      [1, 10, 20, 30, 40].forEach(function(i){ statics.push(['n' + i, String(i), G.xi(i), G.trackY + G.fs + 18, 'middle', 'sl2-tick']); });
      for(var e = 2; e <= 6; e++){ var i2 = 39 + e; if(e % 2) continue; statics.push(['n1e' + e, '10' + '⁰¹²³⁴⁵⁶'[e], G.xi(i2), G.trackY + G.fs + 18, 'middle', 'sl2-tick']); }
      statics.push(['nax', G.phone ? 'n' : 'terms n', g.r, G.trackY - 10, 'end', 'sl2-axl']);
    }
    var statics = [];
    function drawSums(){
      var gg = gal(), Z = sumsOf(gg), g = G.gr, i0 = Math.floor(st.idxd + 1e-9), fr = st.idxd - i0, cw = G.cw;
      boxes = [];
      for(var k0 in LB) LB[k0].style.display = 'none';
      // y grid
      var y = st.yrd, ys = niceStep(y[1] - y[0], G.phone ? 4 : 5), gl = '', yt = [];
      for(var v = Math.ceil(y[0] / ys) * ys; v <= y[1] + 1e-9; v += ys){ var Y = sy(v); gl += '<line x1="' + g.l + '" x2="' + g.r + '" y1="' + f1(Y) + '" y2="' + f1(Y) + '"/>'; yt.push(['y' + v.toFixed(4), nv(v, ys < 0.1 ? 2 : ys < 1 ? 1 : 0), g.l - 6, Y + 4]); }
      E.grid.innerHTML = gl;
      at(E.zero, { x1: g.l, x2: g.r, y1: sy(0), y2: sy(0) });
      // columns: each is the last partial sum (pale) with the newest term on top (green up, orange down)
      var html = '', y0 = sy(0);
      for(var i = 1; i <= Math.min(NIDX_MAX, i0 + (fr > 0.001 ? 1 : 0)); i++){
        var grow = i > i0 ? fr : 1, Sp = Z.S[i - 1], Sn = Sp + (Z.S[i] - Sp) * grow, x = G.xi(i) - cw / 2, yp = sy(Sp), yn = sy(Sn);
        var base = Math.min(y0, yp), bh = Math.abs(yp - y0);
        if(bh > 0.4) html += '<rect class="sl2-col" x="' + f1(x) + '" y="' + f1(Math.min(y0, yp)) + '" width="' + f1(cw) + '" height="' + f1(bh) + '" fill="url(#' + nid + '-blk)"/>';
        var up = Sn >= Sp, sh = Math.abs(yn - yp);
        if(sh > 0.2) html += '<rect class="sl2-step ' + (up ? 'is-up' : 'is-dn') + '" x="' + f1(x) + '" y="' + f1(Math.min(yn, yp)) + '" width="' + f1(cw) + '" height="' + f1(Math.max(sh, 1)) + '" fill="url(#' + nid + (up ? '-up' : '-dn') + ')"/>';
        if(i < NIDX_MAX && i <= i0) html += '<line class="sl2-tread" x1="' + f1(x + cw) + '" x2="' + f1(G.xi(i + 1) - cw / 2) + '" y1="' + f1(yn) + '" y2="' + f1(yn) + '"/>';
      }
      E.cols.innerHTML = html;
      // the sums of absolute values (alternating series): a thin line over the column tops, cut at the top edge
      var ap = '';
      if(gg.abs){ for(var k = 1; k <= Math.min(NIDX_MAX, i0); k++){ var ya = Math.max(g.t, sy(Z.A[k])); ap += (k > 1 ? 'L' : 'M') + f1(G.xi(k)) + ' ' + f1(ya); } }
      at(E.abs, { d: ap });
      // the limit, when there is one
      var hasS = gg.sum != null;
      at(E.lim, hasS ? { x1: g.l, x2: g.r, y1: sy(gg.sum), y2: sy(gg.sum), opacity: 1 } : { opacity: 0 });
      // the current column and its words
      var N = idxToN(i0), Sn0 = Z.S[i0], cx = G.xi(i0);
      boxes.push([cx - 20, G.trackY - 20, cx + 20, G.trackY + 20]);
      at(E.cur, { x: cx - cw / 2 - 2, y: Math.min(sy(Sn0), y0) - 2, width: cw + 4, height: Math.abs(sy(Sn0) - y0) + 4 });
      // the alternating series bound at S_N: |S - S_N| <= a_(N+1), drawn as a bracket that holds S (up to 40 terms)
      var bd = '';
      if(gg.altOK && i0 <= NMAX_LIN){ var b = Math.abs(gg.a(gg.n0 + N)), bx = cx + cw / 2 + 5, b1 = sy(Sn0 + b), b2 = sy(Sn0 - b); bd = 'M' + f1(bx) + ' ' + f1(b1) + 'h5V' + f1(b2) + 'h-5'; E.bnd = { b: b, x: bx, y1: b1, y2: b2 }; } else E.bnd = null;
      at(E.brk2, { d: bd });
      if(E.bnd) boxes.push([E.bnd.x - 2, Math.min(E.bnd.y1, E.bnd.y2) - 2, E.bnd.x + 8, Math.max(E.bnd.y1, E.bnd.y2) + 2]);
      var lab = sumName(N) + ' = ' + sVal(gg, Sn0), ty = Math.min(sy(Sn0), y0) - 8;
      put('cur', 'is-sum', lab, [[cx, ty], [cx - 8, ty, 'end'], [cx + 8, ty, 'start'], [cx, Math.max(sy(Sn0), y0) + G.fs + 8]]);
      if(E.bnd) put('bnd', 'is-bound', 'a' + sub(N + 1) + ' = ' + sg3(E.bnd.b), [[E.bnd.x + 12, (E.bnd.y1 + E.bnd.y2) / 2 + 4, 'start'], [E.bnd.x + 12, E.bnd.y2 + G.fs + 4, 'start'], [E.bnd.x - cw - 6, E.bnd.y1 - 6, 'end']]);
      if(hasS){ var sTxt = 'S = ' + sumTxt(gg), yS = sy(gg.sum); put('S', 'is-lim', sTxt, [[g.r - 4, yS - 7, 'end'], [g.r - 4, yS + G.fs + 6, 'end'], [g.l + 6, yS - 7, 'start'], [g.l + 6, yS + G.fs + 6, 'start']]); }
      if(gg.abs && i0 >= 3){ var ka = Math.min(NIDX_MAX, i0), yA = sy(Z.A[ka]), cut = yA < g.t; put('abs', 'is-abs', 'Σ|aₙ|' + (cut ? ' = ' + nv(Z.A[ka], 2) + ' ↑' : ''), [[G.xi(ka) - 8, Math.max(g.t + G.fs + 2, yA - 8), 'end'], [G.xi(ka) + 8, Math.max(g.t + G.fs + 2, yA - 8), 'start'], [G.xi(Math.max(1, ka - 3)), Math.max(g.t + G.fs + 2, yA - 10), 'middle']]); }
      statics.forEach(function(s2){ put(s2[0], s2[5], s2[1], [[s2[2], s2[3], s2[4]]]); });
      yt.forEach(function(q){ put(q[0], 'sl2-tick', q[1], [[q[2], q[3], 'end']]); });
      if(Kn) Kn.place([G.xi(1), G.trackY, G.xi(NIDX_MAX), G.trackY]);
      words();
    }

    /* ---------------------------------------------------- tab 2: the terms and one test's evidence */
    function drawTestsBack(){
      var g = G.gr;
      gBack.innerHTML = '<rect class="sl2-board" x="' + (g.l - 8) + '" y="' + (g.t - 10) + '" width="' + (g.r - g.l + 16) + '" height="' + (g.b - g.t + 20) + '" rx="10"/>';
      part('grid', 'g', 'sl2-grid'); part('area', 'path', 'sl2-area'); part('bars', 'g', 'sl2-bars'); part('cmp', 'g', 'sl2-cmp'); part('curve', 'path', 'sl2-curve'); part('env', 'path', 'sl2-env'); part('lim', 'line', 'sl2-limline'); part('zero', 'line', 'sl2-zero'); part('marks', 'g', 'sl2-marks');
      statics = [];
    }
    function drawTests(){
      var gg = gal(), g = G.gr, n0 = gg.n0, nb = G.nb, t = st.test, a = [], bs = [];
      for(var k = 0; k < nb; k++) a.push(gg.a(n0 + k));
      var lo = Math.min(0, Math.min.apply(null, a)), hi = Math.max(0, Math.max.apply(null, a));
      if(t === 'direct' && gg.cmp) for(k = 0; k < nb; k++){ bs.push(gg.cmp.b(n0 + k)); hi = Math.max(hi, bs[k]); }
      if(t === 'limit' && gg.lc && gg.board.limit[0] !== 'na') for(k = 0; k < nb; k++){ bs.push(gg.lc.b(n0 + k)); hi = Math.max(hi, bs[k]); }
      if(t === 'nth') hi = Math.max(hi, gg.lim);
      var pad = (hi - lo) * 0.16 || 0.5; lo = lo < 0 ? lo - pad : 0; hi += pad;
      var Y = function(v){ return g.b - (v - lo) / (hi - lo) * (g.b - g.t); };
      boxes = []; for(var k0 in LB) LB[k0].style.display = 'none';
      var ys = niceStep(hi - lo, G.phone ? 4 : 5), gl = '';
      for(var v = Math.ceil(lo / ys) * ys; v <= hi + 1e-9; v += ys){ var yy = Y(v); gl += '<line x1="' + g.l + '" x2="' + g.r + '" y1="' + f1(yy) + '" y2="' + f1(yy) + '"/>'; put('y' + v.toFixed(4), 'sl2-tick', nv(v, ys < 0.1 ? 2 : ys < 1 ? 1 : 0), [[g.l - 6, yy + 4, 'end']]); }
      E.grid.innerHTML = gl;
      at(E.zero, { x1: g.l, x2: g.r, y1: Y(0), y2: Y(0) });
      var bw = G.bw * 0.62, bars = '', marks = '';
      for(k = 0; k < nb; k++){ var x = G.xn(k), v2 = a[k], y1 = Y(Math.max(0, v2)), y2 = Y(Math.min(0, v2)); bars += '<rect class="sl2-bar ' + (v2 >= 0 ? 'is-up' : 'is-dn') + '" x="' + f1(x - bw / 2) + '" y="' + f1(y1) + '" width="' + f1(bw) + '" height="' + f1(Math.max(1, y2 - y1)) + '"/>'; }
      E.bars.innerHTML = bars;
      // n under every few bars
      for(k = 0; k < nb; k += (G.phone ? 3 : 2)) put('n' + k, 'sl2-tick', String(n0 + k), [[G.xn(k), g.b + G.fs + 6, 'middle']]);
      put('nax', 'sl2-axl', 'n', [[g.r + (G.phone ? 6 : 12), g.b + G.fs + 6, 'middle'], [g.r - 4, g.b - 6, 'end']]);
      var stt = gg.board[t][0], cmpH = '', curve = '', area = '', env = '', limOn = false;
      if(t === 'nth'){ limOn = true; at(E.lim, { x1: g.l, x2: g.r, y1: Y(gg.lim), y2: Y(gg.lim), opacity: 1 }); }
      else at(E.lim, { opacity: 0 });
      if((t === 'direct' && gg.cmp && stt !== 'na') || (t === 'limit' && gg.lc && stt !== 'na') || (t === 'p' && stt === 'works' && !gg.abs)){
        var bf = t === 'direct' ? gg.cmp.b : t === 'limit' ? gg.lc.b : gg.a;
        for(k = 0; k < nb; k++){ var xb = G.xn(k), yb = Y(bf(n0 + k)); cmpH += '<path d="M' + f1(xb - bw / 2 - 3) + ' ' + f1(yb) + 'h' + f1(bw + 6) + '"/>'; }
      }
      if(t === 'p' && stt === 'works' && gg.abs){ for(k = 0; k < nb; k++){ var xa = G.xn(k), ya = Y(Math.abs(a[k])); cmpH += '<path d="M' + f1(xa - bw / 2 - 3) + ' ' + f1(ya) + 'h' + f1(bw + 6) + '"/>'; } }
      if(t === 'integral' && gg.f && stt !== 'na'){
        // the curve through the bars' left corners: each bar of width 1 sits over the area under f from n to n + 1
        var d = '', ar = '', xs0 = G.xn(0) - G.bw / 2, step = G.bw;
        for(var q = 0; q <= nb * 8; q++){ var xv = n0 + q / 8, px = xs0 + q / 8 * step, py = Y(gg.f(xv)); d += (q ? 'L' : 'M') + f1(px) + ' ' + f1(Math.max(g.t, py)); }
        curve = d; area = d + 'L' + f1(xs0 + nb * step) + ' ' + f1(Y(0)) + 'L' + f1(xs0) + ' ' + f1(Y(0)) + 'Z';
        bars = '';
        for(k = 0; k < nb; k++){ var xl = xs0 + k * step; bars += '<rect class="sl2-bar is-up is-wide" x="' + f1(xl) + '" y="' + f1(Y(a[k])) + '" width="' + f1(step) + '" height="' + f1(Math.max(1, Y(0) - Y(a[k]))) + '"/>'; }
        E.bars.innerHTML = bars;
      }
      if(t === 'alt' && stt === 'works'){ var e1 = '', e2 = ''; for(k = 0; k < nb; k++){ var xe = G.xn(k), m = Math.abs(a[k]); e1 += (k ? 'L' : 'M') + f1(xe) + ' ' + f1(Y(m)); e2 += (k ? 'L' : 'M') + f1(xe) + ' ' + f1(Y(-m)); } env = e1 + e2; }
      if(t === 'ratio' || t === 'geo'){
        // the ratio of each term to the one before, above the bars (a few)
        for(k = 1; k < Math.min(nb, G.phone ? 6 : 9); k++){ var rr = Math.abs(a[k] / a[k - 1]); if(!isFinite(rr)) continue; var xr = (G.xn(k) + G.xn(k - 1)) / 2, yr = Math.min(Y(Math.abs(a[k - 1])), Y(a[k - 1])) - 6; marks += '<path d="M' + f1(G.xn(k - 1)) + ' ' + f1(yr + 2) + 'Q' + f1(xr) + ' ' + f1(yr - 9) + ' ' + f1(G.xn(k)) + ' ' + f1(Math.min(Y(Math.abs(a[k])), Y(a[k])) - 4) + '"/>'; }
      }
      E.cmp.innerHTML = cmpH; at(E.curve, { d: curve }); at(E.area, { d: area }); at(E.env, { d: env }); E.marks.innerHTML = marks;
      // words on the picture
      if(limOn) put('lim', 'is-lim', 'lim aₙ = ' + gg.lim, [[g.r - 4, Y(gg.lim) - 7, 'end'], [g.r - 4, Y(gg.lim) + G.fs + 6, 'end']]);
      if(cmpH){ var kk = Math.min(nb - 1, 4), bx2 = G.xn(kk), bv = t === 'direct' ? gg.cmp.b(n0 + kk) : t === 'limit' ? gg.lc.b(n0 + kk) : Math.abs(a[kk]); put('cmp', 'is-cmp', t === 'p' ? (gg.abs ? '|aₙ| = 1/n²' : 'aₙ = 1/nᵖ') : t === 'direct' ? PL.cmp[gg.id] : PL.lc[gg.id], [[bx2 + bw, Y(bv) - 8, 'start'], [bx2, Y(bv) - 10, 'middle'], [bx2 + bw, Y(bv) + G.fs + 6, 'start']]); }
      if(curve) put('f', 'is-f', PL.f[gg.id], [[G.xn(2) + 8, Y(gg.f(n0 + 2.5)) - 8, 'start'], [G.xn(3), Y(gg.f(n0 + 3)) - 12, 'middle']]);
      if(env) put('env', 'is-env', '|aₙ| decreasing to 0', [[G.xn(3) + 8, Y(Math.abs(a[3])) - 8, 'start'], [G.xn(5), Y(Math.abs(a[5])) - 12, 'middle']]);
      if(marks){ var r1v = Math.abs(a[1] / a[0]), r2v = Math.abs(a[2] / a[1]); put('rat', 'is-rat', '×' + nv(r1v, 2) + ', ×' + nv(r2v, 2) + (t === 'geo' && stt === 'works' ? ' (constant)' : ' …'), [[G.xn(2) + 4, Math.min(Y(Math.abs(a[1])), Y(a[1])) - 20, 'start'], [G.xn(1), g.t + G.fs, 'start']]); }
      chipState();
      words();
    }
    function chipState(){
      var gg = gal();
      [].slice.call(chips.querySelectorAll('.sl2-chip')).forEach(function(b){ var t = b.getAttribute('data-t'), s = gg.board[t][0]; b.className = 'sl2-chip is-' + s + (t === st.test ? ' is-on' : ''); b.setAttribute('aria-pressed', t === st.test ? 'true' : 'false'); b.querySelector('.sl2-ci').textContent = s === 'works' ? '✓' : s === 'inc' ? '?' : '×'; b.setAttribute('aria-label', TNAME8[t] + ': ' + STAT[s]); });
    }

    /* ---------------------------------------------------- tab 3: where a power series converges */
    var XSTEP = 0.05;
    function snapX(x){ var P = pow(), v = P.view; x = clamp(x, v[0], v[1]); var c = [P.center]; if(isFinite(P.R) && P.R > 0){ c.push(P.center - P.R, P.center + P.R); } for(var i = 0; i < c.length; i++) if(Math.abs(x - c[i]) < XSTEP * 0.6) return c[i]; return Math.round(x / XSTEP) * XSTEP; }
    function xTxt(x){ var s = nv(x, 2); return s.replace(/0$/, '').replace(/\.0?$/, ''); }
    function drawPowerBack(){
      var g = G.gr, P = pow(), o = [];
      o.push('<rect class="sl2-paper" x="' + (g.l - 8) + '" y="' + (g.t - 10) + '" width="' + (g.r - g.l + 16) + '" height="' + (g.b - g.t + 20) + '" rx="8"/>');
      gBack.innerHTML = o.join('');
      at(clipR, { x: g.l - 6, y: g.t - 8, width: g.r - g.l + 12, height: g.b - g.t + 16 });
      part('grid', 'g', 'sl2-ggrid'); part('xaxis', 'line', 'sl2-zero'); part('fn', 'path', 'sl2-fcurve'); part('sums', 'g', 'sl2-sumcurves'); part('cur', 'line', 'sl2-xcur'); part('stack', 'g', 'sl2-stack');
      part('road', 'g', 'sl2-road');
      E.fn.setAttribute('clip-path', 'url(#' + nid + '-clip)'); E.sums.setAttribute('clip-path', 'url(#' + nid + '-clip)');
      var gl = '', xs = niceStep(P.view[1] - P.view[0], G.phone ? 6 : 10);
      statics = [];
      for(var x = Math.ceil(P.view[0] / xs) * xs; x <= P.view[1] + 1e-9; x += xs){ var X = G.sx(x); gl += '<line x1="' + f1(X) + '" x2="' + f1(X) + '" y1="' + g.t + '" y2="' + g.b + '"/>'; statics.push(['x' + x.toFixed(3), xTxt(x), X, G.lineY + G.fs + 20, 'middle', 'sl2-tick']); }
      var ys = niceStep(G.yh - G.yl, 4);
      for(var yv = Math.ceil(G.yl / ys) * ys; yv <= G.yh + 1e-9; yv += ys){ var Yv = G.sy(yv); gl += '<line x1="' + g.l + '" x2="' + g.r + '" y1="' + f1(Yv) + '" y2="' + f1(Yv) + '"/>'; statics.push(['y' + yv.toFixed(3), nv(yv, ys < 1 ? 1 : 0), g.l - 6, Yv + 4, 'end', 'sl2-tick']); }
      E.grid.innerHTML = gl;
      at(E.xaxis, { x1: g.l, x2: g.r, y1: G.sy(0), y2: G.sy(0) });
      // the function (where the series sums to it) and the partial sums S_2, S_4, S_8, S_16 across the whole view
      var fd = '', pen = false;
      for(var i = 0; i <= 400; i++){ var xv = P.view[0] + (P.view[1] - P.view[0]) * i / 400, fv = P.f(xv); if(!isFinite(fv) || Math.abs(fv) > 1e3){ pen = false; continue; } fd += (pen ? 'L' : 'M') + f1(G.sx(xv)) + ' ' + f1(G.sy(fv)); pen = true; }
      at(E.fn, { d: fd });
      var sd = '';
      [2, 4, 8, 16].forEach(function(N, j){ var d = '', pn = false; for(var i2 = 0; i2 <= 300; i2++){ var x2 = P.view[0] + (P.view[1] - P.view[0]) * i2 / 300, s = S.powerAt(P, x2, N).sums[N - 1]; if(!isFinite(s) || Math.abs(s) > 1e4){ pn = false; continue; } d += (pn ? 'L' : 'M') + f1(G.sx(x2)) + ' ' + f1(G.sy(clamp(s, G.yl - 50, G.yh + 50))); pn = true; } sd += '<path class="is-n' + j + '" d="' + d + '"/>'; });
      E.sums.innerHTML = sd;
      // the number line: a bridge over the interval of convergence, broken outside
      var L = G.lineY, a = G.sx(P.view[0]), b = G.sx(P.view[1]), ro = '';
      ro += '<line class="sl2-nl" x1="' + f1(a) + '" x2="' + f1(b) + '" y1="' + L + '" y2="' + L + '"/>';
      var lo = isFinite(P.R) ? (P.R === 0 ? P.center : P.center - P.R) : P.view[0], hi = isFinite(P.R) ? (P.R === 0 ? P.center : P.center + P.R) : P.view[1];
      if(P.R > 0) ro += '<rect class="sl2-span" x="' + f1(G.sx(Math.max(P.view[0], lo))) + '" y="' + (L - 7) + '" width="' + f1(G.sx(Math.min(P.view[1], hi)) - G.sx(Math.max(P.view[0], lo))) + '" height="14" rx="7"/>';
      if(isFinite(P.R) && P.R > 0) [[lo, P.loIn], [hi, P.hiIn]].forEach(function(e){ ro += '<circle class="sl2-end ' + (e[1] ? 'is-in' : 'is-out') + '" cx="' + f1(G.sx(e[0])) + '" cy="' + L + '" r="7.5"/>'; });
      if(P.R === 0) ro += '<circle class="sl2-end is-in" cx="' + f1(G.sx(P.center)) + '" cy="' + L + '" r="7.5"/>';
      ro += '<line class="sl2-ctr" x1="' + f1(G.sx(P.center)) + '" x2="' + f1(G.sx(P.center)) + '" y1="' + (L - 12) + '" y2="' + (L + 12) + '"/>';
      E.road.innerHTML = ro;
      if(isFinite(P.R) && P.R > 0){ statics.push(['elo', P.loIn ? 'included' : 'left out', G.sx(lo), L - 16, 'middle', P.loIn ? 'is-in' : 'is-out']); statics.push(['ehi', P.hiIn ? 'included' : 'left out', G.sx(hi), L - 16, 'middle', P.hiIn ? 'is-in' : 'is-out']); }
      statics.push(['fname', PL.pf[P.id] || 'its sum', g.l + 6, g.t + G.fs + 2, 'start', 'is-f']);
      statics.push(['sname', 'S₂, S₄, S₈, S₁₆', g.r - 4, g.t + G.fs + 2, 'end', 'is-sn']);
    }
    function drawPower(){
      var P = pow(), g = G.gr, x = st.xd, X = G.sx(x), A = S.powerAt(P, x, 16);
      boxes = []; for(var k0 in LB) LB[k0].style.display = 'none';
      boxes.push([X - 20, G.lineY - 20, X + 20, G.lineY + 20]);
      at(E.cur, { x1: X, x2: X, y1: g.t, y2: G.lineY - 12 });
      // the partial sums at x, one tick each (S_1 ... S_16), darker as N grows: they close in on f(x) inside
      var stk = '';
      for(var N = 1; N <= 16; N++){ var s = A.sums[N - 1]; if(!isFinite(s)) continue; var y = G.sy(s); if(y < g.t - 4 || y > g.b + 4) continue; stk += '<circle class="sl2-sdot" cx="' + f1(X + (N % 2 ? -4 : 4)) + '" cy="' + f1(y) + '" r="' + (N === 16 ? 4.5 : 3) + '" style="opacity:' + (0.35 + 0.65 * N / 16).toFixed(2) + '"/>'; }
      var fv = P.f(x); if(isFinite(fv) && G.sy(fv) > g.t && G.sy(fv) < g.b) stk += '<circle class="sl2-fdot" cx="' + f1(X) + '" cy="' + f1(G.sy(fv)) + '" r="5"/>';
      E.stack.innerHTML = stk;
      statics.forEach(function(s2){ put(s2[0], s2[5], s2[1], [[s2[2], s2[3], s2[4]]].concat(s2[0] === 'elo' || s2[0] === 'ehi' ? [[s2[2], G.lineY + G.fs + 22, 'middle']] : [])); });
      words();
      if(Hx) Hx.place();
    }

    /* ---------------------------------------------------- one frame, the cause line */
    function draw(){
      if(!G) return;
      if(st.tab === 'sums') drawSums(); else if(st.tab === 'tests') drawTests(); else drawPower();
    }
    function partsNow(){
      if(st.tab === 'sums'){
        var g = gal(), Z = sumsOf(g), i = Math.max(1, Math.floor(st.idxd + 1e-9)), N = idxToN(i), Sn = Z.S[i], out = [{ t: sumName(N) + ' = ' + sVal(g, Sn), role: 'sum', say: 'S after ' + N + ' terms = ' + sVal(g, Sn) }];
        if(g.sum != null){
          if(g.altOK && i <= NMAX_LIN) out.push({ t: '|S − S' + sub(N) + '| ≤ ' + sg3(Math.abs(g.a(g.n0 + N))), role: 'bound', say: 'the sum is within a sub ' + (N + 1) + ' = ' + sg3(Math.abs(g.a(g.n0 + N))) + ' of S sub ' + N });
          else out.push({ t: Math.abs(Sn - g.sum) < 1e-3 ? 'settling at S' : 'settling at S = ' + sumTxt(g), role: 'lim', say: 'settling at S = ' + sumTxt(g) });
          if(g.abs) out.push(g.verdict === 'abs' ? { t: 'Σ|aₙ| settles → absolutely', role: 'abs', say: 'the sum of the absolute values settles too, so it converges absolutely' } : { t: 'Σ|aₙ| = ' + nv(Z.A[i], 2) + ' climbs → conditionally', role: 'abs', say: 'the sum of the absolute values, ' + nv(Z.A[i], 2) + ', keeps climbing, so it converges conditionally' });
        } else if(g.id === 'nth') out.push({ t: 'terms → 1, not 0', role: 'div' }, { t: 'never settles → diverges', role: 'div' });
        else if(i > NMAX_LIN){ var dS = Z.S[i] - Z.S[i - 1]; out.push({ t: '+' + nv(dS, 2) + ' for ×10 terms', role: 'div' }, { t: g.id === 'nlogn' ? 'slower and slower, still no limit → diverges' : 'no limit → diverges', role: 'div' }); }
        else out.push({ t: 'still climbing → diverges', role: 'div' });
        return out;
      }
      if(st.tab === 'tests'){
        var gg = gal(), t = st.test, sh = shortOf(gg, t), s = gg.board[t][0], o = [{ t: TNAME8[t], role: 'test' }];
        sh.forEach(function(x, j){ o.push({ t: x, role: j === sh.length - 1 ? 'st-' + s : 'ev' }); });
        return o;
      }
      var P = pow(), x = snapX(st.x), A = S.powerAt(P, x, 16), xs = 'x = ' + xTxt(x), Lp = P.R === Infinity ? 0 : P.R === 0 ? (A.where === 'center' ? 0 : Infinity) : A.L, Lt = isFinite(Lp) ? nv(Lp, 2) : '∞';
      // e^x's series and n! x^n have no formula in x for the limit: say its value once (review 2026-12-23)
      var lim = P.R === Infinity ? { t: 'ratio limit = 0 for every x', role: 'L', say: 'ratio limit = 0' } : P.R === 0 ? { t: 'ratio limit = ∞ for x ≠ 0', role: 'L', say: 'ratio limit = infinity' } : { t: 'ratio limit ' + RT[P.id] + ' = ' + Lt, role: 'L', say: 'ratio limit = ' + Lt };
      if(A.where === 'center') return [{ t: xs, role: 'x' }, { t: 'the center: every term after the first is 0', role: 'ev' }, { t: 'converges', role: 'st-works' }];
      if(A.where === 'lo' || A.where === 'hi'){ var inc = A.where === 'lo' ? P.loIn : P.hiIn; return [{ t: xs, role: 'x' }, { t: 'ratio limit = 1: test the endpoint alone', role: 'L' }, { t: inc ? 'converges: included' : 'diverges: left out', role: inc ? 'st-works' : 'st-na' }]; }
      return [{ t: xs, role: 'x' }, lim, { t: A.where === 'in' ? '< 1 → converges' : '> 1 → diverges', role: A.where === 'in' ? 'st-works' : 'st-na' }];
    }
    function words(){
      var parts = partsNow(); cause.set(parts);
      var lab = st.tab === 'sums' ? 'Partial sums of ' + ptex(gal().tex) + ' as a staircase of columns, one per partial sum: ' : st.tab === 'tests' ? 'The terms of ' + ptex(gal().tex) + ' as bars, with the ' + TNAME8[st.test] + ': ' : 'The power series ' + ptex(pow().tex) + ' on a number line with its interval of convergence: ';
      svg.setAttribute('aria-label', lab + cause.text());
      refLater();
    }

    /* ---------------------------------------------------- controls */
    var Kn = K.drag(layer, { key: KEY, label: 'Terms added, N', min: 1, max: NIDX_MAX, step: 1, value: st.idx, track: [0, 0, 1, 0], hint: 'Drag', chip: false,
      valuetext: function(v){ var i = Math.round(v), N = idxToN(i), Z = sumsOf(gal()); return N + ' terms: S = ' + sVal(gal(), Z.S[i]); },
      tag: function(v){ return 'N = ' + fmtN(idxToN(Math.round(v))); },
      onInput: function(v){ userActs(); tourDid('drag'); player.stop(); st.idx = Math.round(v); glide(); } });
    var Hx = K.handle(layer, { key: KEY + '-x', label: 'x on the number line', value: st.x, min: -9, max: 9, step: XSTEP, hint: 'Drag', chip: false,
      at: function(v){ return G && st.tab === 'power' ? [G.sx(v), G.lineY] : null; },
      dir: function(){ return 0; },
      pick: function(px){ if(!G) return null; return snapX(G.ix(px)); },
      keys: function(v, k, big){ var P = pow(), s = big ? 0.5 : XSTEP, to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'Home' ? P.view[0] : k === 'End' ? P.view[1] : k === 'PageUp' ? v + 0.5 : k === 'PageDown' ? v - 0.5 : null; return to == null ? null : snapX(to); },
      valuetext: function(v){ var keep = st.x; st.x = snapX(v); var t = partsNow().map(function(p){ return p.say || p.t; }).join(', then '); st.x = keep; return t + '.'; },
      onStart: function(){ userActs(); }, onInput: function(v){ tourDid('x'); st.x = snapX(v); st.xd = st.x; save(); draw(); } });
    function glide(){
      if(K.reduced()){ st.idxd = st.idx; settleRange(true); draw(); return; }
      if(!raf) raf = requestAnimationFrame(tick);
    }
    var lastT = 0;
    function tick(now){
      raf = 0; var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016; lastT = now;
      var more = false;
      if(Math.abs(st.idxd - st.idx) > 1e-3 && !player.playing()){ var sp = Math.max(6, Math.abs(st.idx - st.idxd) * 5); st.idxd += Math.sign(st.idx - st.idxd) * Math.min(Math.abs(st.idx - st.idxd), sp * dt); more = true; }
      else if(!player.playing()) st.idxd = st.idx;
      settleRange(false);
      if(st.yrd && st.yr){ var d0 = st.yr[0] - st.yrd[0], d1 = st.yr[1] - st.yrd[1]; if(Math.abs(d0) + Math.abs(d1) > 1e-4 * (st.yr[1] - st.yr[0])){ st.yrd = [st.yrd[0] + d0 * Math.min(1, dt * 7), st.yrd[1] + d1 * Math.min(1, dt * 7)]; more = true; } else st.yrd = st.yr.slice(); }
      draw();
      if(more) raf = requestAnimationFrame(tick); else lastT = 0;
    }
    function settleRange(now){ var r = rangeFor(Math.ceil(st.idxd - 1e-9)); if(!st.yr || r[0] !== st.yr[0] || r[1] !== st.yr[1]){ st.yr = r; if(now || !st.yrd || K.reduced()) st.yrd = r.slice(); } if(now) st.yrd = st.yr.slice(); }
    function runSet(v){ st.idxd = clamp(v, 1, NIDX_MAX); st.idx = Math.floor(st.idxd + 1e-9); Kn.value(st.idx); settleRange(false); draw(); if(!raf) raf = requestAnimationFrame(tick); }
    function runStart(){ userActs(); tourDid('play'); if(st.idx >= NIDX_MAX){ st.idx = st.idxd = 1; Kn.value(1); settleRange(true); } if(window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); return true; }
    function takeaway(){
      var g = gal(), sTxt = g.sum != null ? sumTxt(g) : '';
      if(g.sum != null) return 'The partial sums settle on S = ' + sTxt + ': the series converges' + (g.abs ? (g.verdict === 'abs' ? ', and absolutely (Σ|aₙ| converges too).' : ', but only conditionally (Σ|aₙ| keeps climbing).') : '.');
      return g.id === 'nth' ? 'The terms approach 1, not 0, so the partial sums never settle: the series diverges.' : g.id === 'nlogn' ? 'Still under 4 after a million terms, yet no limit: the integral test shows the series diverges. A picture cannot prove convergence.' : 'The partial sums keep climbing without bound: the series diverges, even though its terms approach 0.';
    }
    function runEnd(){ st.idx = st.idxd = NIDX_MAX; Kn.value(st.idx); draw(); cause.take(takeaway()); say(cause.el.textContent); }

    /* ---------------------------------------------------- tabs, picker, layout */
    function fillPick(){
      pick.innerHTML = '';
      var list = st.tab === 'power' ? POW : GAL;
      list.forEach(function(it){ var op = document.createElement('option'); op.value = it.id; op.textContent = it.chip; pick.appendChild(op); });
      pick.value = st.tab === 'power' ? st.pid : st.gid;
      pickK.textContent = st.tab === 'power' ? 'Power series' : 'Series';
    }
    var PURP = { sums: 'Add terms: do the partial sums settle on a number?', tests: 'Each test reads the terms: which one settles it?', power: 'Where does the power series add up to the function?' };
    function setTab(v){
      if(v === st.tab) return;
      player.stop(); tour.stop(); st.tab = v; stage.setAttribute('data-tab', v); fillPick(); head.purpose(PURP[v]);
      layout(true); fade();
    }
    function fade(){ if(!K.reduced() && svg.animate) svg.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); }
    pick.addEventListener('change', function(){
      userActs(); tourDid('pick'); player.stop();
      if(st.tab === 'power'){ st.pid = pick.value; var P = pow(); st.x = st.xd = snapX(P.center + (isFinite(P.R) && P.R > 0 ? P.R * 0.5 : 0.5)); Hx.value(st.x); }
      else { st.gid = pick.value; st.yr = st.yrd = null; settleRange(true); }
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
      chips.hidden = st.tab !== 'tests'; Kn.el.hidden = st.tab !== 'sums'; Hx.el.hidden = st.tab !== 'power'; player.el.hidden = st.tab !== 'sums';
      geo(W, Hh);
      if(st.tab === 'sums'){ settleRange(true); drawSumsBack(); }
      else if(st.tab === 'tests') drawTestsBack();
      else drawPowerBack();
      draw();
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- cue, tour */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; if(cue.active()) cue.hide(true); } }
    var cue = K.cue(layer, { key: KEY, text: 'Drag to add terms', side: 'above', at: function(){ return G && G.xi ? [G.xi(st.idx), G.trackY - 26] : [0, 0]; } });
    function tourOf(tab){
      var steps = tab === 'sums' ? [{ id: 'drag', text: 'Drag the knob to add terms. Each column is a partial sum Sₙ; its colored top is the term just added (green up, orange down).', target: function(){ return Kn.el; } },
        { id: 'pick', text: 'Pick a series. When it converges, a line marks the sum S; an alternating series shows its error bound beside Sₙ, and the thin line Σ|aₙ| tells absolute from conditional.', target: function(){ return pick; } },
        { id: 'play', text: 'Add terms runs N from 1 term up to a million (past 40 each step is ten times as many).', target: function(){ return player.el; } }]
        : tab === 'tests' ? [{ id: 'chip', text: 'Tap a test. Its evidence is drawn on the terms, and the line below says whether it settles this series.', target: function(){ return chips; } },
          { id: 'pick', text: 'Change the series: a ✓ marks every test that settles it, ? no conclusion, × does not apply.', target: function(){ return pick; } }]
        : [{ id: 'x', text: 'Drag x along the number line. Inside the bar the partial sums at x (dots) close in on f(x); outside they fly apart.', target: function(){ return Hx.knob; } },
          { id: 'pick', text: 'At an endpoint the ratio limit is exactly 1, so each endpoint is tested on its own: filled means included.', target: function(){ return pick; } }];
      return K.tour({ key: KEY + '-' + tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    }
    var tours = { sums: tourOf('sums'), tests: tourOf('tests'), power: tourOf('power') }, tour = { active: function(){ return tours.sums.active() || tours.tests.active() || tours.power.active(); }, stop: function(){ tours.sums.stop(); tours.tests.stop(); tours.power.stop(); } };
    function tourDid(x){ var t = tours[st.tab]; if(t && t.active()) t.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; if(cue.active()) cue.hide(false); tour.stop(); tours[st.tab].start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el2('div', 'ls-sec sl2-ref'), refT = 0, LS = null;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 300); }
    function refHtml(){
      var o = '<p class="sl2-howref"><button type="button" class="tk2-how">Show me how</button></p>';
      if(st.tab !== 'power'){
        var g = gal(), Z = sumsOf(g), i = Math.max(1, Math.floor(st.idxd + 1e-9)), N = idxToN(i);
        o += '<h3 class="ls-title-l">' + html('$' + g.tex + '$') + '</h3><p>' + html(g.known) + '</p>';
        o += '<h3 class="ls-h">The eight checks</h3><table class="sl2-board-t"><tbody>' + TESTS8.map(function(t){ var b = g.board[t[0]]; return '<tr><th scope="row">' + esc(TNAME8[t[0]]) + '</th><td><b>' + STAT[b[0]] + '.</b> ' + html(b[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
        o += '<h3 class="ls-h">The first terms and partial sums</h3><table class="sl2-nums"><thead><tr><th scope="col">n</th><th scope="col">aₙ</th><th scope="col">Sₙ</th></tr></thead><tbody>';
        var s = 0; for(var k = 0; k < 10; k++){ var n = g.n0 + k, a = g.a(n); s += a; o += '<tr><td>' + n + '</td><td class="r">' + nv(a, 4) + '</td><td class="r">' + nv(s, 4) + '</td></tr>'; }
        o += '</tbody></table><p class="bt-small">Now: ' + esc(fmtN(N)) + ' terms, S = ' + nv(Z.S[i], 4) + (g.abs ? ', Σ|aₙ| = ' + nv(Z.A[i], 4) : '') + '.</p>';
        o += '<h3 class="ls-h">How to read it</h3><p>' + html('A series converges when its partial sums $S_N = a_1 + \\cdots + a_N$ settle on a number. Terms that approach 0 are needed but never enough: the harmonic series climbs about $2.3$ for every ten times as many terms. A picture cannot prove convergence ($\\sum \\frac{1}{n \\ln n}$ is still under 4 after a million terms and diverges); a test does. For an alternating series that passes the alternating series test, $|S - S_N| \\le |a_{N+1}|$, the first term left out. It converges absolutely when $\\sum |a_n|$ converges, conditionally when only $\\sum a_n$ does.') + '</p>';
      } else {
        var P = pow();
        o += '<h3 class="ls-title-l">' + html('$' + P.tex + '$') + '</h3>';
        o += '<p>' + html('Ratio test: $\\lim \\left|\\frac{a_{n+1}}{a_n}\\right| = ' + P.ratioTex + '$. ' + (P.R === Infinity ? 'That is less than 1 for every $x$: the series converges everywhere.' : P.R === 0 ? 'That is infinite unless $x = ' + P.center + '$: the series converges only at its center.' : 'Less than 1 for $|x - ' + P.center + '| < ' + P.R + '$: the radius is ' + P.R + '.') + (P.note ? ' ' + P.note : '')) + '</p>';
        if(P.ends) o += '<p>' + html(P.ends.lo) + '</p><p>' + html(P.ends.hi) + '</p>';
        if(P.fTex) o += '<p>' + html('Inside the interval the series sums to $' + P.fTex + '$.') + '</p>';
        o += '<h3 class="ls-h">How to read it</h3><p>The bar on the number line is the interval of convergence: a filled end is included, an open one left out. The thin curves are the partial sums S₂, S₄, S₈ and S₁₆; at the chosen x the dots are S₁ to S₁₆ (darker for more terms).</p>';
      }
      o += '<h3 class="ls-h">Keys</h3><p class="bt-small">Terms knob: arrows add or remove one step (past 40, ten times as many terms); Home and End. x knob: arrows move x by 0.05 (Shift: 0.5), and it stops on the center and both endpoints.</p>';
      ref.innerHTML = o;
      var bt = ref.querySelector('.tk2-how'); if(bt) bt.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }
    function boot(){
      stage.setAttribute('data-tab', st.tab); tabs.value(st.tab); fillPick(); head.purpose(PURP[st.tab]);
      var P = pow(); st.x = st.xd = snapX(P.center + (isFinite(P.R) && P.R > 0 ? P.R * 0.5 : 0.5)); Hx.value(st.x); Kn.value(st.idx);
      setTimeout(function(){ layout(true); if(!tour.active() && !touched) cue.show(); }, 80);
    }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } player.stop(); st.gid = 'geo'; st.pid = 'p1'; st.test = 'ratio'; st.idx = st.idxd = 10; Kn.value(10); st.yr = st.yrd = null; if(st.tab !== 'sums'){ tabs.value('sums'); setTab('sums'); } fillPick(); save(); layout(true); }
    function stopAll(){ player.stop(); if(raf){ cancelAnimationFrame(raf); raf = 0; } lastT = 0; st.idxd = st.idx; if(st.yr) st.yrd = st.yr.slice(); tour.stop(); if(cue.active()) cue.hide(false); if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll,
      _t: { st: st, G: function(){ return G; }, sumsOf: sumsOf, gal: gal, pow: pow, cause: cause, Kn: Kn, Hx: Hx, player: player, partsNow: partsNow, idxToN: idxToN, snapX: snapX,
        setTab: function(v){ tabs.value(v); setTab(v); }, setItem: function(k){ pick.value = k; pick.dispatchEvent(new Event('change')); }, setTest: function(t){ st.test = t; chipState(); draw(); },
        at: function(i){ st.idx = st.idxd = i; Kn.value(i); settleRange(true); draw(); }, atX: function(x){ st.x = st.xd = snapX(x); Hx.value(st.x); draw(); }, settle: function(){ stopAll(); }, takeaway: takeaway }
    };
  }

  /* ===================================================== test yourself */
  var TITLES = { partial: 'Partial sums', sum: 'A geometric series', test: 'Choose and justify a test', absolute: 'Absolutely, conditionally, or not at all', interval: 'Interval of convergence' };
  var METHOD = {
    test: 'Read the term: a limit that is not 0 (nth term test), a function you can integrate, a p-series or geometric series to compare with, alternating signs, or factorials and powers (ratio test).',
    lim: 'Divide the top and the bottom by the highest power of n.',
    cond: 'The integral test needs f positive, continuous and decreasing from the first n on.',
    ival: 'Substitute u = ln x, du = dx/x, and change the bounds: x = 2 gives u = ln 2.',
    intd: 'Write the improper integral as a limit and look at what the antiderivative does as b grows.',
    cmp: 'Bound the trig part, then compare with a series you know: smaller than a convergent one, or larger than a divergent one.',
    L: 'Write the ratio, cancel what you can, then take the limit as n goes to infinity.',
    conds: 'The alternating series test needs both: |a_n| decreasing and approaching 0.',
    concl: 'Match the test\'s result to its conclusion: which way the comparison or the limit points.',
    a1: 'The first partial sum is the first term.',
    a3: 'A term is the difference of two consecutive partial sums.',
    sum: 'The sum of a series is the limit of its partial sums; for a geometric series, first term over 1 − r.',
    r: 'Divide one term by the term before it.',
    first: 'Put the starting value of n into the term.',
    s3: 'Write out the first three terms and add them.',
    conv: 'A geometric series converges exactly when |r| < 1.',
    absS: 'Drop the signs and name the series you get: p-series, geometric, or one for a test.',
    serS: 'If the absolute values converge, so does the series; if not, try the alternating series test.',
    cls: 'Absolutely: Σ|a_n| converges. Conditionally: Σa_n converges but Σ|a_n| does not.',
    R: 'Solve the ratio test inequality for the distance from the center.',
    lo: 'Put the endpoint into the series and test that series by name; the ratio test cannot decide it.',
    hi: 'Put the endpoint into the series and test that series by name; the ratio test cannot decide it.',
    int: 'The center plus and minus the radius, then a bracket at each endpoint from its own test.'
  };
  function quiz(host, data){
    T.drill(host, data, { slug: 'series-lab', noun: 'drill', typeLabel: 'Kind of problem', textOnStage: true,
      types: [{ value: 'test', label: 'Choose and justify a test' }, { value: 'interval', label: 'Interval of convergence' }, { value: 'absolute', label: 'Absolute or conditional' },
        { value: 'sum', label: 'Geometric series' }, { value: 'partial', label: 'Partial sums' }],
      generate: function(r, ctx, type){ return S.generate(r, ctx, type); },
      title: function(p){ return TITLES[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = figure(el, p, api); },
      onStep: function(s, right, api){ if(api.fig && api.fig.after) api.fig.after(s, right); },
      onTry: function(s, t, api){ return api.fig && api.fig.tryOn ? api.fig.tryOn(s, t) : false; },
      method: function(s, p){ return s.key === 'L' && p.type === 'interval' ? 'Write the ratio of consecutive terms, cancel the powers, and keep |x − a| (with absolute value bars).' : METHOD[s.key] || ''; },
      custom: function(s, api){ return s.custom === 'interval' ? intervalStep(s, api) : { html: '' }; }
    });
  }
  /* The interval step: a text box with a live reading, graded by ApCalcBCInterval. */
  function intervalStep(s, api){
    var id = T.nid('iv'), inp = null, pv = null, I = s.interval, K = IV ? IV.key(I) : null;
    function keyText(){ return K.point ? 'x = ' + I.point : IV.text(K, 'x').replace(/∞/g, 'inf').replace(/−/g, '-'); }
    function preview(){
      var v = inp.value.trim(), R = v && IV ? IV.parse(v, 'x') : null;
      pv.innerHTML = !v ? '' : R ? '<span class="bt-small">Reads as</span> <b>' + esc(IV.text(R, 'x')) + '</b>' : '<span class="calc-expr-err">Not read as an interval yet: try [1, 5), 1 &lt;= x &lt; 5, all real numbers, or x = 2.</span>';
      if(api.fig && api.fig.mine) api.fig.mine(R, true);
    }
    return {
      html: '<div class="bt-num-row cd-expr sl-iv"><label class="sr-only" for="' + id + '-i">Interval of convergence</label><input type="text" id="' + id + '-i" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="[a, b)" aria-describedby="' + id + '-p"></div><div class="cd-expr-preview calc-expr-preview" id="' + id + '-p" aria-live="polite"></div>',
      init: function(el){ inp = el.querySelector('#' + id + '-i'); pv = el.querySelector('#' + id + '-p'); inp.addEventListener('input', preview); },
      check: function(){
        var v = inp.value.trim();
        if(!v) return { blank: true, msg: 'Type the interval first, for example [1, 5) or 1 <= x < 5.' };
        if(!IV) return { blank: true, msg: 'The interval grader did not load. Reload the page.' };
        var g = IV.grade({ interval: I }, v);
        if(!g.valid) return { blank: true, msg: 'Not read as an interval. Write it like [1, 5), (-inf, inf), 1 <= x < 5, all real numbers, or x = 2.' };
        inp.classList.toggle('is-right', g.correct); inp.classList.toggle('is-wrong', !g.correct);
        var parts = g.parts || {}, partNote = g.correct || !g.total ? '' : '<span class="sl-parts">' + g.right + ' of ' + g.total + ' parts right (' + ['lo', 'loIn', 'hi', 'hiIn'].filter(function(k){ return parts[k] != null; }).map(function(k){ return { lo: 'left end', hi: 'right end', loIn: 'left bracket', hiIn: 'right bracket' }[k] + (parts[k] ? ' ✓' : ' ✗'); }).join(', ') + ')</span>';
        if(api.fig && api.fig.mine) api.fig.mine(g.read || IV.parse(v, 'x'), false, g.correct);
        return { ok: g.correct, notes: (g.notes || []).map(esc).concat(partNote ? [partNote] : []).concat(g.correct ? [] : ['<span class="sl-parts">Yours is drawn dashed on the number line.</span>']), drew: false };
      },
      reveal: function(){ inp.value = keyText(); preview(); if(api.fig && api.fig.mine) api.fig.mine(null, false, true); },
      lock: function(){ if(inp) inp.readOnly = true; },
      shownMsg: 'The interval is filled in and drawn on the number line.'
    };
  }
  /* sized(box, draw): draw at a default size, again once the studio has placed the
     figure, and whenever its box changes (text stays readable on a phone). */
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
  function figure(el, p, api){
    var g = p.fig;
    if(g.kind === 'interval') return intervalFig(el, p);
    var done = {}, mine = null, a, n0, N, sum = null, sumLabel = '', hideUntil = null;
    if(g.kind === 'geo'){ a = function(n){ return g.first * Math.pow(g.r, n); }; n0 = 0; N = Math.abs(g.r) >= 1 ? 8 : 14; sum = g.sum; sumLabel = g.sum != null ? 'S = ' + T.F(g.sum, 3) : ''; hideUntil = 'conv'; }
    else if(g.kind === 'partial'){
      var Pp = g.prm, Sn = S.partialS(Pp);
      a = function(n){ return n === 1 ? Sn(1) : Sn(n) - Sn(n - 1); }; n0 = 1; N = 16; sum = g.sum; sumLabel = g.sum != null ? 'lim S_n = ' + T.F(g.sum, 3) : ''; hideUntil = g.sum != null ? 'sum' : 'concl';
    } else { a = S.termOf(g); n0 = g.n0; N = 30; hideUntil = g.kind === 'abs' ? 'cls' : 'concl'; }
    var shown = g.kind === 'partial' || g.kind === 'geo';
    function draw(w, h){
      if(!shown){ el.innerHTML = ''; return; }
      var C = sumsSvg({ a: a, n0: n0, N: N, sum: done[hideUntil] ? sum : null, sumLabel: sumLabel, w: w, h: h, mine: mine, curLabel: done[hideUntil] ? undefined : false, label: g.kind === 'geo' ? 'Terms and partial sums of the geometric series' : g.kind === 'partial' ? 'The partial sums S_n from the formula' : 'Partial sums of the series in the problem' });
      el.innerHTML = '<figure class="cd-fig sl-qfig">' + C.svg + '<figcaption class="bt-small">' + esc(g.kind === 'geo' ? (done[hideUntil] ? 'Bars: the terms. Dots: the partial sums.' : 'Bars: the terms. Dots: the partial sums.') : g.kind === 'partial' ? 'Dots: the partial sums S₁, S₂, … from the formula.' : capFor()) + '</figcaption></figure>';
    }
    function capFor(){
      if(g.fam === 'integral' && g.verdict === 'div') return 'The first 30 partial sums. They look as if they level off, yet the series diverges: no picture can prove convergence; a test does.';
      return 'The first 30 partial sums. They agree with the test: the series ' + (g.verdict === 'div' ? 'diverges.' : 'converges' + (g.verdict === 'cond' ? ', zigzagging toward its sum.' : '.'));
    }
    var redraw = function(){};
    sized(el, function(w, h){ redraw = function(){ draw(w, h); }; draw(w, h); }, 0.58);
    return {
      after: function(s){ done[s.key] = true; if(s.key === hideUntil){ shown = true; mine = null; } redraw(); if(s.key === hideUntil && !g.kind.match(/geo|partial/)) setTimeout(redraw, 0); },
      tryOn: function(s, t){
        if(s.kind !== 'num' || !(g.kind === 'geo' || g.kind === 'partial') || !/^(sum|s3)$/.test(s.key)) return false;
        mine = t.ok || t.shown ? null : t.value; redraw();
        return t.ok || t.shown ? false : 'Your value is the dashed line beside the partial sums.';
      }
    };
  }
  function intervalFig(el, p){
    var g = p.fig, a = g.center, Rr = g.R, stage = 0, mineI = null;
    var span = isFinite(Rr) && Rr > 0 ? Math.max(Rr * 1.8, 1.5) : 4, view = [a - span, a + span];
    function I(){
      if(Rr === Infinity) return { lo: -Infinity, hi: Infinity };
      if(Rr === 0) return { point: true, lo: a, hi: a };
      return { lo: a - Rr, hi: a + Rr, loIn: g.loIn, hiIn: g.hiIn };
    }
    var redraw = function(){};
    function draw(w, h){
      var avail = el.closest && el.closest('.ls-drill-stage') && el.clientHeight > 40 ? el.clientHeight : (h || 150), show = stage >= 1, lh = Math.max(64, Math.min(104, avail - 46));
      var L = lineSvg({ view: view, center: a, I: show ? I() : null, unknownEnds: show && stage < 2 && isFinite(Rr) && Rr > 0, mine: mineI, w: w, h: lh, label: 'Number line centered at x = ' + a + (show ? ', with the interval so far' : '') });
      el.innerHTML = '<figure class="cd-fig sl-qfig sl-ivfig">' + L.svg + '<figcaption class="bt-small">' + esc(stage === 0 ? 'The center x = ' + a + ' is marked. The interval appears as you find it.' : stage === 1 ? (isFinite(Rr) && Rr > 0 ? 'The open interval from the radius. Each endpoint is its own question.' : 'From the ratio test.') + (mineI ? ' Dashed above: yours.' : '') : 'The interval of convergence. Filled dot: included. Open dot: left out.') + '</figcaption></figure>';
    }
    sized(el, function(w, h){ redraw = function(){ draw(w, h); }; draw(w, h); }, 0.32);
    return {
      after: function(s){ if(s.key === 'R' || (s.key === 'L' && !(isFinite(Rr) && Rr > 0))) stage = Math.max(stage, 1); if(s.key === 'int'){ stage = 2; mineI = null; } redraw(); },
      mine: function(R, live, ok){ mineI = R && !ok ? R : null; redraw(); },
      tryOn: function(){ return false; }
    };
  }
})();
