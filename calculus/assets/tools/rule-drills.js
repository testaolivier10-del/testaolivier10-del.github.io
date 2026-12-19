/* Rule drills, tools v2 (docs/tools-v2-calc-rule-drills-brief.md; the standard: docs/tools-v2-standard.md). On the shared
   kit (assets/course/tool-kit2.js) through the course adapter ApCalcTools.studioKit2. OWNED BY THIS TOOL ONLY. The model
   is ApCalcMath.ruleDrills (tools/math/rule-drills.js); math text is ApCalcTex; plots are ApCalcPlot.

   EXPLORE (free play, nothing graded, no side panel): f is an assembly line. x rides in at the left (the top on a
   phone) and passes through one machine per operation, innermost first, to f(x). Tap the machine nearest f(x): it is
   the last thing done to x, so its rule comes first. It opens (the lid lifts), shows its rule and its piece of the
   derivative, and the ticket under the line fills that piece in (purple); each inside still closed is a green hole.
   A machine further in opens the ones outside it first. "Open all" opens them outside in. The function picker and
   "Your own" (forgiving input) sit by "Show me how"; the cause line names the machine, its rule and its piece.

   TEST YOURSELF (unchanged): ApCalcTools.drill over the model's thirteen kinds. The figure on the stage builds as
   you answer: the plain function until you name the rule, then its tree, each piece showing its derivative once you
   have it, f'(x) at the end. Implicit curves are drawn from the equation (with the tangent line once you have the
   slope); an inverse is drawn as the mirror image of f in y = x with both tangent lines; second derivatives as f, f'
   and f'' together. First tries are recorded as rule-drills:<context>:<step>. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot, E = window.ApCalcExpr;
  if(!T || !M || !M.ruleDrills || !P || !E) return;
  var RD = M.ruleDrills, esc = T.esc;
  function X(){ return window.ApCalcTex; }
  function tx(s){ return X() ? X().html(String(s)) : esc(s); }
  function tm(t, display){ return X() ? X().render(t, { display: !!display }) : esc(t); }
  function r2(v){ return Math.round(v * 100) / 100; }

  /* Formulas with coloured pieces: the TeX holds \text{QQA}-style
     placeholders; each is replaced in the MathML by its own rendered piece,
     wrapped in a class for its colour. */
  function inner(t){ var m = /<semantics>([\s\S]*?)<annotation/.exec(tm(t)); return m ? m[1] : esc(t); }
  function colored(texWith, parts, plainTex){
    var h = tm(texWith, false);
    Object.keys(parts).forEach(function(id){ h = h.replace('<mtext>' + id + '</mtext>', '<mrow class="' + parts[id].cls + '">' + inner(parts[id].tex) + '</mrow>'); });
    if(plainTex) h = h.replace(/<annotation encoding="application\/x-tex">[\s\S]*?<\/annotation>/, '<annotation encoding="application/x-tex">' + esc(plainTex) + '</annotation>');
    return h;
  }
  var ROLE = { u: 'a', top: 'a', outer: 'a', v: 'b', bottom: 'b', inner: 'b', term: 't', factor: 't' };
  var ROLE_NAME = { u: 'u', v: 'v', top: 'top', bottom: 'bottom', outer: 'outer', inner: 'inner u', term: 'term', factor: 'factor' };
  var DNAME = { u: "u'", v: "v'", top: "u'", bottom: "v'", outer: "\\frac{d}{du}", inner: "u'", term: '', factor: '' };
  /* f(x) = the top-level pieces in their colours. */
  function headline(node, lhs){
    var k = node.kids, L = lhs || 'f(x) =';
    var par = function(i, id){ var r = k[i].node.rule; return r === 'sum' || (r === 'multiple' && /^-/.test(k[i].node.tex)) ? '\\left(\\text{' + id + '}\\right)' : '\\text{' + id + '}'; };
    if(node.rule === 'product') return colored(L + ' ' + par(0, 'QQA') + '\\,' + par(1, 'QQB'), { QQA: { tex: k[0].node.tex, cls: 'rd-ca' }, QQB: { tex: k[1].node.tex, cls: 'rd-cb' } }, L + ' ' + node.tex);
    if(node.rule === 'quotient') return colored(L + ' \\frac{\\text{QQA}}{\\text{QQB}}', { QQA: { tex: k[0].node.tex, cls: 'rd-ca' }, QQB: { tex: k[1].node.tex, cls: 'rd-cb' } }, L + ' ' + node.tex);
    if(node.rule === 'chain'){
      var o = node.outer.tex.replace(/(^|[^a-zA-Z\\])u(?![a-zA-Z])/g, '$1\\text{QQB}');
      // A sum raised to a power keeps its parentheses: (3x − 1)⁵, not 3x − 1⁵ (pass 3 fix).
      var itx = k[1].node.tex, needP = /(^|[^a-zA-Z\\])u\s*\^/.test(node.outer.tex) && (k[1].node.rule === 'sum' || /^-/.test(itx));
      return colored(L + ' \\text{QQA}', { QQA: { tex: o, cls: 'rd-ca' } }, L + ' ' + node.tex).replace('<mtext>QQB</mtext>', '<mrow class="rd-cb">' + inner(needP ? '\\left(' + itx + '\\right)' : itx) + '</mrow>');
    }
    return tm(L + ' ' + node.tex);
  }
  /* The structure as a tree of cards. o: { depth, reveal: { role: true },
     showD, hideRule } */
  function treeHtml(node, o, role, depth){
    o = o || {}; depth = depth || 0;
    var cls = role ? 'rd-c' + ROLE[role] : 'rd-root', kids = node.kids || [];
    var showD = (o.showD && (role || !o.noRootD)) || (o.reveal && o.reveal[role || 'f']);
    // A slim root: just the rule's name over its pieces (the headline above already shows f).
    if(!role && o.slimRoot && kids.length){
      var ks = kids.filter(function(k){ return k.role === 'outer' || (k.node.rule !== 'x' && k.node.rule !== 'constant'); });
      return '<div class="rd-branch"><div class="rd-node rd-root rd-slim" data-role="f"><span class="rd-rule">' + esc(node.name) + '</span></div><div class="rd-kids">' + ks.map(function(k){ return treeHtml(k.node, Object.assign({}, o, { showD: o.showDAll }), k.role, depth + 1); }).join('') + '</div></div>';
    }
    var name = role === 'outer' ? 'Outer function' : node.name;
    var dl = role === 'outer' ? '\\frac{d}{du}' : role === 'inner' ? "u'" : role ? (DNAME[role] ? DNAME[role] : '\\frac{d}{dx}') : "f'(x)";
    var card = '<div class="rd-node ' + cls + '" data-role="' + (role || 'f') + '">' +
      (role ? '<span class="rd-role">' + esc(ROLE_NAME[role]) + '</span>' : '') +
      '<span class="rd-rule' + (o.hideRule && !role ? ' is-hidden' : '') + '">' + esc(o.hideRule && !role ? 'Which rule?' : name) + '</span>' +
      '<span class="rd-expr">' + tm(node.tex) + '</span>' +
      '<span class="rd-d"' + (showD ? '' : ' hidden') + '>' + tm((dl ? dl + (role === 'outer' || role === 'term' || role === 'factor' ? '' : ' =') + ' ' : '') + (role === 'outer' ? '\\left(' + node.tex + '\\right) = ' : role === 'term' || role === 'factor' ? '\\left(' + node.tex + '\\right) = ' : '') + node.dtex) + '</span></div>';
    var deep = depth >= (o.depth == null ? 2 : o.depth) || !kids.length || (o.hideRule && !role);
    if(deep) return '<div class="rd-branch">' + card + '</div>';
    kids = kids.filter(function(k){ return k.role === 'outer' || (k.node.rule !== 'x' && k.node.rule !== 'constant'); });
    if(!kids.length) return '<div class="rd-branch">' + card + '</div>';
    return '<div class="rd-branch">' + card + '<div class="rd-kids">' + kids.map(function(k){ return treeHtml(k.node, Object.assign({}, o, { showD: o.showDAll }), k.role, depth + 1); }).join('') + '</div></div>';
  }

  /* Text with its formulas in words, for screen readers (an option that is
     only a formula has no name otherwise). */
  function plainOf(s){ return String(s).replace(/\$\$([\s\S]*?)\$\$|\$([^$]*)\$/g, function(m, a, b){ return X() ? X().text(a || b) : (a || b); }); }
  /* Problems carry TeX between $...$; render every string the drill shows. */
  function texify(p){
    p.text = tx(p.text);
    p.solution = p.solution.map(tx);
    p.steps.forEach(function(s){
      s.label = tx(s.label);
      if(s.hint) s.hint = tx(s.hint);
      if(s.options) s.options = s.options.map(function(o){ return /\$/.test(o) ? '<span class="rd-opt" aria-hidden="true">' + tx(o) + '</span><span class="sr-only">' + esc(plainOf(o)) + '</span>' : '<span class="rd-opt">' + tx(o) + '</span>'; });
      if(s.why) s.why = s.why.map(tx);
      if(s.cell && s.cell.mistakes) s.cell.mistakes.forEach(function(m){ m.why = tx(m.why); });
    });
    return p;
  }

  /* ------------------------------------------------ plots that fit */
  function fitPlot(box, specOf){
    box._spec = specOf;
    function fit(){
      if(!box.isConnected) return;
      var r = box.getBoundingClientRect(), w = Math.round(r.width) || 420, h = Math.round(r.height);
      var spec = box._spec();
      spec.width = Math.max(240, Math.min(900, w));
      spec.height = Math.max(160, Math.min(560, h > 80 ? h : spec.width * 0.66));
      box.innerHTML = P.svg(spec);
    }
    if(!box._fit){
      box._fit = fit;
      if(window.ResizeObserver){ var t = null; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(fit, 60); }).observe(box); }
    }
    box.innerHTML = P.svg(Object.assign(specOf(), { width: 420, height: 280 }));
    requestAnimationFrame(function(){ requestAnimationFrame(fit); });
    return fit;
  }
  // A y window that holds most of the sampled values (spikes clipped).
  function yRange(fs, a, b){
    var v = [];
    fs.forEach(function(f){ for(var i = 0; i <= 120; i++){ var y = f(a + (b - a) * i / 120); if(isFinite(y)) v.push(y); } });
    if(!v.length) return [-5, 5];
    v.sort(function(p, q){ return p - q; });
    var lo = v[Math.floor(v.length * 0.04)], hi = v[Math.ceil(v.length * 0.96) - 1];
    if(hi - lo < 1){ lo -= 1; hi += 1; }
    var pad = (hi - lo) * 0.12;
    return [Math.floor(lo - pad), Math.ceil(hi + pad)];
  }

  /* ================================================== the drill figures */
  var RMETHOD = {
    rule: 'Look at the last operation you would do to compute f(x): a product, a quotient, or a function of an inside expression.',
    second: 'After the first rule, look inside each piece: a function of an inside expression needs the chain rule.',
    p: 'Write a root as a power 1/n, and 1/x^k as x^(−k).',
    c: 'The number in front once f is written as c x^p.',
    d: 'Differentiate each piece with its own rule (the tree shows them), then combine them with the rule at the top.',
    'power.d': 'Power rule: bring p down in front and lower the power by one: c·p·x^(p−1).',
    'higher.d1': 'Differentiate each piece with its own rule (product rule for a product).',
    term: 'Rewrite the term as a power of x first, then use the power rule.',
    const: 'A constant does not change, so its derivative is 0.',
    du: 'Differentiate the purple piece u on its own.',
    dv: 'Differentiate the green piece v on its own.',
    din: 'Differentiate the inside expression on its own.',
    dout: 'Differentiate the outside function as if the inside were a single letter u, then put the inside back in.',
    cos: 'Recall the basic derivative: d/dx cos x = −sin x.',
    ln: 'Recall the basic derivative: d/dx ln x = 1/x.',
    A: 'Recall the basic trig derivatives (sec x tan x, sec² x, −csc x cot x, −csc² x).',
    B: 'Recall the basic trig derivatives (sec x tan x, sec² x, −csc x cot x, −csc² x).',
    outer: 'Recall the inverse trig derivatives; arccos and arccot carry a minus sign.',
    y: 'y is a function of x: differentiate the power of y, then multiply by dy/dx.',
    xy: 'A product of x and y: product rule, with dy/dx on the y factor.',
    'implicit.d': 'Collect the dy/dx terms on one side, factor dy/dx out, and divide.',
    slope: 'Put the point\'s x and y into your dy/dx.',
    ginv: 'g(a) is the x that f sends to a: solve f(x) = a (try small whole numbers).',
    fp: 'Differentiate f and evaluate at that x.',
    gp: 'g′(a) = 1 / f′(g(a)): one over the slope of f at the matching point.',
    d1: 'Differentiate each piece with its own rule.',
    d2: 'Differentiate f′ once more.',
    v: 'Put the x-value into f″.'
  };
  // Which node of the tree each step's expression belongs to.
  var FOCUS = { du: 'u', dv: 'v', din: 'inner', dout: 'outer', term: 'term', rule: 'f', second: 'f', d: 'f', const: 'term', A: 'term', B: 'term', cos: 'term', ln: 'term', outer: 'outer' };
  /* f′ under the tree: the right derivative solid, yours dashed. */
  function dPlot(box, a){
    var f = E.compile(a.tree), d = E.compile(a.d), ff = function(x){ return f({ x: x }); }, dd = function(x){ return d({ x: x }); };
    var x = [-3, 3], ok = 0;
    for(var i = 0; i <= 30; i++) if(isFinite(ff(-3 + i * 0.2))) ok++;
    if(ok < 20) x = [0.05, 4];
    var marks = T.tries(), shown = false, yours = null;
    function draw(){
      if(!shown || !box.isConnected) return;
      var r = box.getBoundingClientRect(), W = Math.max(240, Math.min(720, Math.round(r.width) || 360)), Hh = Math.max(140, Math.min(260, Math.round(r.height) > 100 ? Math.round(r.height) : W * 0.42));
      var fs = [dd].concat(yours ? [yours] : []);
      var spec = { label: 'Graph of the derivative f prime' + (yours ? ' and of your answer' : ''), width: W, height: Hh, x: x, y: yours && T.bothWindow ? T.bothWindow(fs, x[0], x[1]) : yRange(fs, x[0], x[1]), xLabel: 'x', yLabel: '' };
      box.innerHTML = '<p class="rd-dplot-k"><span class="rd-sw rd-sw-r"></span>f′(x), right' + (yours ? '<span class="rd-sw rd-sw-y"></span>yours' : '') + '</p>' + P.svg(spec).replace(/<\/svg>$/, marks.svg(P.frame(spec)) + '</svg>');
    }
    if(window.ResizeObserver){ var t = null; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(draw, 60); }).observe(box); }
    return {
      // fn: the typed derivative (a wrong try); on right or shown, the last wrong one stays beside it
      show: function(fn, right){
        shown = true; box.hidden = false;
        if(!right) yours = fn;
        marks.clear();
        marks.set('d', [{ curve: dd, who: 'right' }].concat(yours ? [{ curve: yours, who: 'yours' }] : []));
        draw();
      }
    };
  }
  function figure(host, p){
    var F = p.fig || {}, box = document.createElement('div');
    box.className = 'cd-fig rd-fig';
    host.appendChild(box);
    var api = { step: function(){} };
    if(F.tree){
      var a = RD.analyze(F.tree), reveal = {}, ruled = !p.steps.some(function(s){ return s.key === 'rule'; }), focus = '', wrongAt = '';
      var tb = document.createElement('div'), pb = document.createElement('div');
      tb.className = 'rd-treebox'; pb.className = 'rd-dplot'; pb.hidden = true;
      box.appendChild(tb); box.appendChild(pb);
      var dp = dPlot(pb, a);
      var draw = function(){
        tb.innerHTML = '<div class="rd-head">' + (ruled ? headline(a.node) : tm('f(x) = ' + a.tex)) + '</div>' +
          '<div class="rd-tree' + (ruled ? '' : ' is-folded') + '">' + treeHtml(a.node, { reveal: reveal, hideRule: !ruled, depth: 1 }) + '</div>' +
          (ruled ? '' : '<p class="rd-wait">Name the rule that comes first, and the function opens into its pieces.</p>');
        // the node this step is about
        var sel = focus === 'f' ? '.rd-node[data-role="f"]' : focus ? '.rd-node[data-role="' + focus + '"]' : '';
        var nd = sel ? tb.querySelector(sel) : null;
        if(!nd && focus === 'term') nd = tb.querySelector('.rd-node[data-role="term"], .rd-node[data-role="factor"]');
        if(nd){ nd.classList.add('is-focus'); if(wrongAt === focus) nd.classList.add('is-miss'); }
      };
      draw();
      api.step = function(s){
        if(s.key === 'rule' || s.key === 'second') ruled = true;
        if(s.reveal) reveal[s.reveal] = true;
        wrongAt = '';
        draw();
      };
      api.focus = function(s){ focus = s.reveal || FOCUS[s.key] || ''; wrongAt = ''; draw(); };
      api.tryOn = function(s, t){
        if(!t.ok && !t.shown){ wrongAt = focus; draw(); }
        // the whole derivative: graphed under the tree, yours against the right one
        if(s.kind === 'expr' && (s.reveal === 'f' || s.key === 'd') && (t.fn || t.ok || t.shown)){
          dp.show(t.ok || t.shown ? null : t.fn, t.ok || t.shown);
          return t.ok || t.shown ? 'The graph under the tree shows the right f′(x) (solid) beside your earlier try (dashed).' : 'The graph under the tree shows your f′(x) dashed against the right one: where they part, a piece is off.';
        }
        // a piece (u′, v′, inner, outer): the engine graphs yours against it; the tree marks which piece
        if(s.kind === 'expr') return false;
        return !t.ok && !t.shown && focus ? 'The highlighted card in the tree is the piece this step is about.' : false;
      };
      return api;
    }
    if(F.power){
      var got = {};
      var drawP = function(){
        var c = got.c ? texNum(F.power.c) : '\\text{?}', pp = got.p ? texNum(F.power.p) : '\\text{?}';
        box.innerHTML = '<div class="rd-pow">' + tm('f(x) = ' + F.power.tex, true) + '<div class="rd-pow-eq">' + tm('= ' + c + '\\,x^{' + pp + '}', true) + '</div>' +
          (got.d ? '<div class="rd-pow-eq rd-pow-d">' + tm("f'(x) = " + texNum(F.power.c * F.power.p) + '\\,x^{' + texNum(F.power.p - 1) + '}', true) + '</div>' : '') + '</div>';
      };
      drawP();
      api.step = function(s){ got[s.key] = true; if(s.key === 'p' && !p.steps.some(function(x){ return x.key === 'c'; })) got.c = true; drawP(); };
      return api;
    }
    if(F.implicit) return implicitFig(box, F.implicit, p);
    if(F.inverse) return inverseFig(box, F.inverse);
    if(F.graphs) return graphsFig(box, F.graphs);
    return api;
  }
  function texNum(v){ return RD.tex(RD.nn(v)); }

  /* An implicit curve F(x, y) = C, drawn by marching squares on a grid. */
  function implicitFig(box, I, p){
    var Fn = E.fn(I.F, ['x', 'y']), x0 = I.pt[0], y0 = I.pt[1], w = 3.2, slope = null;
    var spec = function(){
      var x = [x0 - w, x0 + w], y = [y0 - w * 0.75, y0 + w * 0.75], n = 140, segs = [];
      var g = function(i, j){ return Fn({ x: x[0] + (x[1] - x[0]) * i / n, y: y[0] + (y[1] - y[0]) * j / n }) - I.C; };
      var lerp = function(i0, j0, i1, j1, v0, v1){ var t = v0 / (v0 - v1); return [x[0] + (x[1] - x[0]) * (i0 + (i1 - i0) * t) / n, y[0] + (y[1] - y[0]) * (j0 + (j1 - j0) * t) / n]; };
      var V = [];
      for(var i = 0; i <= n; i++){ V[i] = []; for(var j = 0; j <= n; j++) V[i][j] = g(i, j); }
      for(i = 0; i < n; i++) for(j = 0; j < n; j++){
        var a = V[i][j], b = V[i + 1][j], c = V[i + 1][j + 1], d = V[i][j + 1], pts = [];
        if(a * b < 0) pts.push(lerp(i, j, i + 1, j, a, b));
        if(b * c < 0) pts.push(lerp(i + 1, j, i + 1, j + 1, b, c));
        if(c * d < 0) pts.push(lerp(i + 1, j + 1, i, j + 1, c, d));
        if(d * a < 0) pts.push(lerp(i, j + 1, i, j, d, a));
        if(pts.length >= 2) segs.push([pts[0], pts[1]]);
        if(pts.length === 4) segs.push([pts[2], pts[3]]);
      }
      return { label: 'The curve ' + I.eq + ' near the point (' + x0 + ', ' + y0 + ')', x: x, y: y, xLabel: 'x', yLabel: 'y', segs: segs,
        lines: slope === null ? [] : [{ point: [x0, y0], slope: slope, cls: 's2', label: 'tangent' }], points: [{ at: [x0, y0], cls: 's1', label: '(' + x0 + ', ' + y0 + ')' }] };
    };
    function draw(){
      var r = box.getBoundingClientRect(), W = Math.max(240, Math.min(900, Math.round(r.width) || 420)), H = Math.max(160, Math.min(560, r.height > 80 ? Math.round(r.height) : W * 0.66));
      var s = spec(); s.width = W; s.height = H;
      var svg = P.svg(s), Fm = P.frame(s);
      var path = s.segs.map(function(q){ return 'M' + r2(Fm.sx(q[0][0])) + ' ' + r2(Fm.sy(q[0][1])) + 'L' + r2(Fm.sx(q[1][0])) + ' ' + r2(Fm.sy(q[1][1])); }).join('');
      box.innerHTML = svg.replace(/(<circle class="calc-plot-pt)/, '<path class="calc-plot-curve s1" d="' + path + '"/>$1');
    }
    draw();
    if(window.ResizeObserver){ var t = null; new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(draw, 60); }).observe(box); }
    requestAnimationFrame(function(){ requestAnimationFrame(draw); });
    var yourSlope = null;
    var base = spec;
    spec = function(){ var s = base(); if(yourSlope != null && isFinite(yourSlope)) s.lines.push({ point: [x0, y0], slope: yourSlope, cls: 's4', dashed: true, label: 'yours' }); return s; };
    return { step: function(s){ if(s.key === 'slope'){ slope = s.cell.answer; draw(); } },
      // a wrong slope is drawn as a dashed tangent at the point, against the curve
      tryOn: function(s, t){ if(s.key !== 'slope') return false; if(!t.ok && !t.shown){ yourSlope = t.value; draw(); return isFinite(t.value); } return yourSlope != null; } };
  }
  /* f and its inverse g, mirror images in y = x, with tangent lines at
     (b, a) on f and (a, b) on g once the slopes are known. */
  function inverseFig(box, I){
    var f = E.fn(I.f), a = I.a, b = I.b, got = {}, fp = M.deriv(f, b);
    var g = function(y){ var lo = -20, hi = 20; for(var i = 0; i < 80; i++){ var m = (lo + hi) / 2; if(f(m) < y) lo = m; else hi = m; } return (lo + hi) / 2; };
    var lo = Math.min(a, b) - 3, hi = Math.max(a, b) + 3, span = Math.max(8, hi - lo);
    var c = (Math.min(a, b) + Math.max(a, b)) / 2, x = [c - span / 2 - 1, c + span / 2 + 1];
    var specOf = function(){
      return { label: 'The graph of f and of its inverse g, mirror images in the line y = x', x: x, y: x, xLabel: 'x', yLabel: 'y',
        curves: [{ fn: f, cls: 's1', label: 'f' }, { fn: g, cls: 's5', label: 'g = f⁻¹' }, { fn: function(t){ return t; }, cls: 's4', dashed: true }],
        points: [{ at: [b, a], cls: 's1', label: '(' + b + ', ' + a + ')' }].concat(got.ginv ? [{ at: [a, b], cls: 's5', label: '(' + a + ', ' + b + ')' }] : []),
        lines: (got.fp ? [{ point: [b, a], slope: fp, cls: 's1', dashed: true }] : []).concat(got.gp ? [{ point: [a, b], slope: 1 / fp, cls: 's5', dashed: true }] : []) };
    };
    var fit = fitPlot(box, specOf), mine = {};
    var base = specOf;
    box._spec = function(){
      var s = base();
      if(mine.ginv != null) s.points.push({ at: [a, mine.ginv], cls: 's4', label: 'yours: (' + a + ', ' + T.numText(mine.ginv) + ')' });
      if(mine.gp != null) s.lines.push({ point: [a, b], slope: mine.gp, cls: 's4', dashed: true, label: 'yours' });
      return s;
    };
    return { step: function(s){ got[s.key] = true; fit(); },
      tryOn: function(s, t){
        if(t.ok || t.shown){ delete mine[s.key]; fit(); return s.key === 'ginv' || s.key === 'gp'; }
        if((s.key === 'ginv' || s.key === 'gp') && isFinite(t.value)){ mine[s.key] = t.value; fit(); return true; }
        return false;
      } };
  }
  /* f, f' and f'' in their colours (crimson, blue, green), each appearing
     when it has been found. */
  function graphsFig(box, G){
    var f = E.fn(G.f), d1 = E.fn(G.d1), d2 = E.fn(G.d2), got = {};
    var x = [G.x0 - 2.5, G.x0 + 2.5];
    if(/ln/.test(G.f)) x = [0.05, 4];
    var specOf = function(){
      var fs = [f].concat(got.d1 ? [d1] : []).concat(got.d2 ? [d2] : []);
      return { label: 'Graphs of f and of the derivatives found so far', x: x, y: yRange(fs, x[0], x[1]), xLabel: 'x', yLabel: 'y',
        curves: [{ fn: f, cls: 's1', label: 'f' }].concat(got.d1 ? [{ fn: d1, cls: 's2', label: "f′" }] : []).concat(got.d2 ? [{ fn: d2, cls: 's3', label: "f″" }] : []),
        points: got.v ? [{ at: [G.x0, d2(G.x0)], cls: 's3', label: "f″(" + G.x0 + ")" }] : [] };
    };
    var fit = fitPlot(box, specOf), mine = null;
    var base = specOf;
    box._spec = function(){ var s = base(); if(mine) s.curves.push({ fn: mine.fn, cls: 's4', dashed: true, label: 'yours' }); return s; };
    return { step: function(s){ got[s.key] = true; fit(); },
      // a wrong f′ or f″ is drawn dashed next to the graphs
      tryOn: function(s, t){
        if(s.kind !== 'expr') return false;
        if(!t.ok && !t.shown && t.fn){ mine = { fn: t.fn }; fit(); return true; }
        if(t.ok || t.shown){ var had = !!mine; mine = null; fit(); return had; }
        return false;
      } };
  }

  /* ================================================== Explore: the assembly line (tools v2) */
  /* docs/tools-v2-calc-rule-drills-brief.md. f is drawn as an assembly line: x rides in on a belt at the left (the top on
     a phone) and passes through one machine per operation, innermost first, out to f(x). The machine nearest f(x) is the
     last thing done to x, so its rule comes first. Tap a machine: its lid lifts, it shows its rule and its piece of the
     derivative, and the ticket under the line fills that piece in; the pieces still to open are green holes, the one just
     opened is purple. A machine further in opens the ones outside it first (outside in, shown). A second tap closes it. */
  var NS = 'http://www.w3.org/2000/svg', uid = 0;
  var RULE_SHORT = { chain: 'chain rule', product: 'product rule', quotient: 'quotient rule', sum: 'sum rule', multiple: 'constant multiple', power: 'power rule', basic: 'basic rule', exp: 'exponential rule', logdiff: 'log rewrite' };
  function el(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function cl(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function tight(s){ return String(s).replace(/\b(sin|cos|tan|sec|csc|cot|ln|log|arcsin|arccos|arctan|arcsec|arccsc|arccot) \(/g, '$1(').replace(/\s+/g, ' ').trim(); }
  var SUPS = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', 'x': 'ˣ', 'n': 'ⁿ', '-': '⁻', '−': '⁻', '+': '⁺' };
  function sups(s){ return String(s).replace(/\^\(([0-9xn+\-−]+)\)|\^([0-9]+x?|x)/g, function(m, a, b){ var t = a || b; return t.split('').map(function(c){ return SUPS[c] || c; }).join(''); }); }
  // plain text tidied (review 2026-12-18): "sec²(x)" without a space, "−sin(x)/cos(x)" and "x²" without brackets
  // around a single function call or symbol next to a slash or a power
  function tidy(s){
    return String(s).replace(/((?:sin|cos|tan|sec|csc|cot|ln|log)[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ]+) \(/g, '$1(')
      .replace(/\(([a-z]+\([^()]*\))\)(?=\/)/g, '$1').replace(/\/\(([a-z]+\([^()]*\))\)/g, '/$1')
      .replace(/(^|[^a-zA-Z])\(([a-z]|\d+)\)(?=[⁰¹²³⁴⁵⁶⁷⁸⁹\/])/g, '$1$2').replace(/\/\(([a-z]|\d+)\)/g, '/$1');
  }
  function plainT(t){ return X() ? tidy(sups(tight(X().text(t)))) : t; }
  // u (or x) as a whole symbol in a TeX string, replaced: by a slot (plates) or by the inside (the outer derivative)
  var SYM = function(v){ return new RegExp('(^|[^a-zA-Z\\\\])' + v + '(?![a-zA-Z])', 'g'); };
  function slot(t, v){ return String(t).replace(SYM(v || 'u'), '$1\\text{□}'); }
  function putIn(t, inner, v){
    var simple = /^[a-z0-9]$|^\\(sin|cos|tan|ln)\(/.test(inner) && !/[+-]/.test(inner.slice(1));
    return String(t).replace(new RegExp('(^|[^a-zA-Z\\\\])(\\()?' + (v || 'u') + '(\\))?(?![a-zA-Z])(\\^)?', 'g'), function(m, pre, lp, rp, hat, off, all){
      if(lp && rp) return pre + '(' + inner + ')' + (hat || '');
      // u alone in a group ({u}: under a root, in a fraction) needs no brackets: 2√(1 + x³), not 2√((1 + x³))
      var group = pre === '{' && !lp && !rp && !hat && all.charAt(off + m.length) === '}';
      var wrap = !group && ((hat && !/^[a-z0-9]$/.test(inner)) || (!simple && /[+-]/.test(inner.slice(1)) && !(lp || rp)));
      return pre + (lp || '') + (wrap ? '\\left(' + inner + '\\right)' : inner) + (rp || '') + (hat || '');
    });
  }
  function numOf(n){ try{ return E.compile(n)({ x: 0.7123 }); }catch(e){ return NaN; } }
  function cTex(v){ return RD.tex(RD.nn(v)); }
  function topSum(t){ var d = 0; for(var i = 1; i < t.length; i++){ var c = t.charAt(i); if(c === '{' || c === '(') d++; else if(c === '}' || c === ')') d--; else if(!d && (c === '+' || (c === '-' && t.charAt(i - 1) !== '{'))) return true; } return false; }
  function par(t){ return /^QQ[A-Z]+$/.test(t.replace(/\\text\{|\}/g, '')) || !topSum(t) ? t : '\\left(' + t + '\\right)'; }
  // a factor after the first that starts with a minus is wrapped: 1/cos(x) · (−sin(x)) (review 2026-12-18); a
  // placeholder (a coloured piece) is looked through by PHR, the Explore's table of pieces
  var PHR = null;
  function negLead(t){ var m = /^\\text\{(QQ[A-Z]+)\}$/.exec(t); if(m && PHR && PHR[m[1]]) return negLead(PHR[m[1]].tex); return /^-/.test(t); }
  function mulT(a, b){ if(a === '1') return b; if(b === '1') return a; return par(a) + (/^-?[0-9.]+$/.test(a) ? '\\,' : ' \\cdot ') + (negLead(b) ? '\\left(' + b + '\\right)' : par(b)); }

  /* The machines of a function: one per operation; x is an input crate, constants ride on a plate. */
  function machinesOf(a){
    var list = [];
    function mk(node, parent){
      var r = node.rule;
      if(r === 'x') return { x: true };
      if(r === 'constant') return null;
      var m = { id: list.length, node: node, parent: parent, rule: r, kids: [], tex: node.tex, dtex: node.dtex };
      list.push(m);
      var K = node.kids || [];
      if(r === 'chain'){
        var inner = K[1].node;
        m.plate = slot(node.outer.tex);
        m.piece = putIn(node.outer.dtex, inner.tex);
        m.outerAt = m.piece;
        m.kids = [mk(inner, m)];
      } else if(r === 'product' || r === 'quotient'){
        m.plate = r === 'product' ? '\\times' : '\\div';
        m.piece = r === 'product' ? "u'v + uv'" : "\\frac{u'v - uv'}{v^{2}}";
        m.kids = [mk(K[0].node, m), mk(K[1].node, m)];
      } else if(r === 'sum'){
        var consts = K.filter(function(k){ return k.node.rule === 'constant'; }).map(function(k){ return k.node.tex; });
        m.kids = K.filter(function(k){ return k.node.rule !== 'constant'; }).map(function(k){ return mk(k.node, m); });
        // one slot per belt in, then the constants: □ + □ + 7
        m.plate = m.kids.map(function(){ return '\\text{□}'; }).join(' + ') + consts.map(function(c){ return /^-/.test(c) ? ' - ' + c.slice(1) : ' + ' + c; }).join('');
        m.piece = m.kids.length > 2 ? "u' + v' + w'" + (m.kids.length > 3 ? ' + \\ldots' : '') : m.kids.length === 2 ? "u' + v'" : "u'";
      } else if(r === 'multiple'){
        var kid = K[0].node, c = numOf(node.t) / numOf(kid.t);
        // −(c·f): one machine, ×(−c)
        if(kid.rule === 'multiple' && Math.abs(c + 1) < 1e-9){ var k2 = kid.kids[0].node; c = numOf(node.t) / numOf(k2.t); kid = k2; }
        c = Math.round(c * 1e6) / 1e6;
        m.c = c;
        var div = Math.abs(1 / c - Math.round(1 / c)) < 1e-9 && Math.abs(c) < 1;
        m.plate = div ? '\\div ' + cTex(1 / c) : '\\times ' + (c < 0 ? '(' + cTex(c) + ')' : cTex(c));
        m.piece = (c === -1 ? '-' : cTex(c) + '\\,') + "u'";
        m.kids = [mk(kid, m)];
      } else {
        // power, basic, exp, logdiff: a machine that works on x itself
        m.plate = r === 'logdiff' ? '\\text{□}^{\\text{□}}' : slot(node.tex, 'x');
        m.piece = node.dtex;
        m.kids = [{ x: true }];
      }
      m.kids = m.kids.filter(Boolean);
      if(!m.kids.length) m.kids = [{ x: true }];
      return m;
    }
    mk(a.node, null);
    list.forEach(function(m){ m.depth = 0; for(var p = m.parent; p; p = p.parent) m.depth++; });
    return list;
  }

  function explore(host, data){
    var K = window.LevlKit2, nid = 'rd2-' + (++uid), KEY = 'apcalc-rule-drills';
    var st = { f: RD.EXAMPLES[0], own: false, a: null, ms: [], open: {}, last: null, orient: 'h', mode: 'explore', u: 1 };
    var LS = null, lastWH = '', G = null, taps = [], timers = [], openAll = false, baseW = 0, baseH = 0;

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'rd2');
    var head = K.head({ purpose: 'Open f from the outside in: the last step comes first.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'rd2-pick'), pick = el('select', 'rd2-sel');
    pickWrap.innerHTML = '<span class="rd2-pick-k">Function</span>';
    pick.setAttribute('aria-label', 'Function');
    RD.EXAMPLES.forEach(function(s, i){ var op = document.createElement('option'); op.value = String(i); op.textContent = 'f(x) = ' + plainT(RD.analyze(s).tex); pick.appendChild(op); });
    var opOwn = document.createElement('option'); opOwn.value = 'own'; opOwn.textContent = 'Your own (type it)'; opOwn.hidden = true; pick.appendChild(opOwn);
    pickWrap.appendChild(pick);
    var ownWrap = el('label', 'rd2-own'), own = el('input', 'rd2-own-in');
    own.type = 'text'; own.autocomplete = 'off'; own.spellcheck = false; own.setAttribute('autocapitalize', 'off'); own.placeholder = 'Type your own f(x)';
    own.setAttribute('aria-label', 'Type your own function of x, then press Enter');
    ownWrap.appendChild(own);
    head.el.insertBefore(pickWrap, head.how); head.el.insertBefore(ownWrap, head.how);
    stage.appendChild(head.el);
    var msg = el('p', 'rd2-msg'); msg.setAttribute('aria-live', 'polite'); msg.hidden = true; stage.appendChild(msg);
    var scene = el('div', 'rd2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="rd2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs>' +
      '<linearGradient id="' + nid + '-st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rd2s-st0"/><stop offset=".55" class="rd2s-st1"/><stop offset="1" class="rd2s-st2"/></linearGradient>' +
      '<linearGradient id="' + nid + '-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rd2s-w0"/><stop offset="1" class="rd2s-w1"/></linearGradient>' +
      '<linearGradient id="' + nid + '-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="rd2s-wd0"/><stop offset="1" class="rd2s-wd1"/></linearGradient>' +
      '</defs><g class="rd2-back"></g><g class="rd2-belts"></g><g class="rd2-ms"></g></svg><div class="rd2-over" aria-hidden="true"></div>' +
      '<div class="rd2-ticket"><span class="rd2-tk-k">Derivative</span><div class="rd2-tk-f" aria-live="off"></div></div>';
    stage.appendChild(scene);
    var svg = scene.querySelector('svg'), gBack = svg.querySelector('.rd2-back'), gBelts = svg.querySelector('.rd2-belts'), gMs = svg.querySelector('.rd2-ms');
    var over = scene.querySelector('.rd2-over'), ticket = scene.querySelector('.rd2-ticket'), tkF = scene.querySelector('.rd2-tk-f');
    var layer = K.layer(scene);
    var lines = el('div', 'rd2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var allBtn = el('button', 'tk2-play is-sm rd2-all'); allBtn.type = 'button'; allBtn.textContent = 'Open all';
    lines.appendChild(allBtn);
    stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var meas = el('div', 'rd2-meas'); meas.setAttribute('aria-hidden', 'true'); stage.appendChild(meas);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

    /* ---------------------------------------------------- the formula with holes (the ticket) */
    var PH = {}, phN = 0; PHR = PH;
    function ph(tex, cls){ var id = 'QQ' + String.fromCharCode(65 + (phN % 26)) + String.fromCharCode(65 + Math.floor(phN / 26) % 26) + String.fromCharCode(65 + Math.floor(phN / 676)); phN++; PH[id] = { tex: tex, cls: cls }; return '\\text{' + id + '}'; }
    function mml(tex, display){
      var h = tm(tex, display), guard = 0;
      while(/<mtext>QQ[A-Z]+<\/mtext>/.test(h) && guard++ < 60) h = h.replace(/<mtext>(QQ[A-Z]+)<\/mtext>/, function(m, id){ var p = PH[id]; return p ? '<mrow class="' + p.cls + '">' + innerOf(mml(p.tex)) + '</mrow>' : ''; });
      return h;
    }
    function innerOf(h){ var m = /<semantics>([\s\S]*?)<annotation/.exec(h); return m ? m[1] : ''; }
    function isOpen(m){ return !!st.open[m.id]; }
    function D(m){
      if(m.x) return '1';
      if(!isOpen(m)) return ph('\\left(' + m.tex + "\\right)'", 'rd2-hole');
      var r = m.rule, k = m.kids, out;
      if(r === 'chain') out = mulT(m.outerAt, D(k[0]));
      else if(r === 'product') out = mulT(D(k[0]), texOf(k[1])) + ' + ' + mulT(texOf(k[0]), D(k[1]));
      else if(r === 'quotient') out = '\\frac{' + mulT(D(k[0]), texOf(k[1])) + ' - ' + mulT(texOf(k[0]), D(k[1])) + '}{' + (k[1].x || /^[a-z0-9]$/.test(texOf(k[1])) ? texOf(k[1]) : '\\left(' + texOf(k[1]) + '\\right)') + '^{2}}';
      else if(r === 'sum') out = k.map(D).map(function(t, i){ return i && !/^-/.test(t) ? '+ ' + t : t; }).join(' ');
      else if(r === 'multiple'){ var d = D(k[0]); out = m.c === -1 ? '-' + par(d) : d === '1' ? cTex(m.c) : cTex(m.c) + '\\,' + par(d); }
      else out = m.dtex;
      if(st.last !== m.id) return out;
      // the root's piece is highlighted term by term, so the ticket can still wrap between terms
      return m.parent ? ph(out, 'rd2-new') : terms(out).map(function(t, i){ var sg = i && /^[+-] /.test(t) ? t.slice(0, 2) : ''; return sg + ph(sg ? t.slice(2) : t, 'rd2-new'); }).join(' ');
    }
    function texOf(k){ return k.x ? 'x' : k.tex; }
    // a TeX sum split at its top level: ['a', '+ b', '- c']
    function terms(t){
      var out = [], d = 0, start = 0;
      for(var i = 0; i < t.length; i++){
        var c = t.charAt(i);
        if(c === '{' || c === '(') d++; else if(c === '}' || c === ')') d--;
        else if(!d && i > 0 && (c === '+' || c === '-') && t.charAt(i - 1) === ' ' && t.charAt(i + 1) === ' '){ out.push(t.slice(start, i).trim()); start = i; }
      }
      out.push(t.slice(start).trim());
      return out.filter(Boolean);
    }
    function plainD(m){ // the cause line's piece in words, the inside as (…)′
      var k = m.kids, inn = function(c){ return c.x ? '1' : '(' + plainT(c.tex) + ')′'; };
      if(m.rule === 'chain') return plainT(m.outerAt) + ' · ' + inn(k[0]);
      var mul = function(p, q){ return p === '1' ? q : q === '1' ? p : p + ' · ' + q; };
      if(m.rule === 'product') return mul(inn(k[0]), shortT(k[1])) + ' + ' + mul(shortT(k[0]), inn(k[1]));
      if(m.rule === 'quotient') return '(u′v − uv′) / v²';
      if(m.rule === 'sum') return k.map(inn).join(' + ');
      if(m.rule === 'multiple') return (m.c === -1 ? '−' : plainT(cTex(m.c)) + ' · ') + inn(k[0]);
      return plainT(m.dtex);
    }
    function shortT(k){ var t = plainT(texOf(k)); return t.length > 10 ? (k === (st.ms[0] && st.ms[0].kids[0]) ? 'u' : 'v') : t; }

    /* ---------------------------------------------------- measuring and layout */
    function measure(){
      meas.innerHTML = st.ms.map(function(m){ return '<span class="rd2-plate">' + tm(m.plate) + '</span><span class="rd2-piece">' + tm(m.piece) + '</span><span class="rd2-rule">' + esc(RULE_SHORT[m.rule]) + '</span>'; }).join('');
      var sp = meas.children;
      var box = function(e){ var r = e.getBoundingClientRect(), mth = e.querySelector('math'), q = mth ? mth.getBoundingClientRect() : r; return { w: Math.max(r.width, q.width), h: Math.max(r.height, q.height) }; };
      st.ms.forEach(function(m, i){ var p = box(sp[i * 3]), k = box(sp[i * 3 + 1]), q = box(sp[i * 3 + 2]); m.wp = p.w; m.hp = p.h; m.wk = k.w; m.hk = k.h; m.wr = q.w; m.hr = q.h; });
      meas.innerHTML = '';
    }
    // slots across the flow: an x input takes one; a machine spans its inputs
    function slots(){
      var s0 = 0;
      (function walk(m){
        m.s0 = s0;
        m.kids.forEach(function(k){ if(k.x){ k.slot = s0; s0++; } else walk(k); });
        m.s1 = s0;
        var cs = m.kids.map(function(k){ return k.x ? k.slot + 0.5 : k.sc; });
        m.sc = cs.reduce(function(a, b){ return a + b; }, 0) / cs.length;
      })(st.ms[0]);
      return s0;
    }
    function geo(W, H){
      var ms = st.ms, n = slots(), maxD = Math.max.apply(null, ms.map(function(m){ return m.depth; }));
      var phone = W <= 640, tkH = ticket.getBoundingClientRect().height || 70, top = 10, bot = tkH + 18, side = phone ? 8 : 16;
      function sizes(u){
        // text never under 11 px: the fonts shrink with u only down to their floors, and the machines are sized from them
        var fp = Math.max(12, 17 * u) / 17, fk = Math.max(11.5, 15 * u) / 15, fr = Math.max(11, 12.5 * u) / 12.5;
        // the rows inside a machine, top to bottom: pad, plate, gap, window, gap (4 px or more), rule strip, foot
        ms.forEach(function(m){
          m.w = Math.max(86 * u, m.wp * fp + 30 * u, m.wk * fk + 26 * u, m.wr * fr + 26 * u);
          m.plH = Math.max(28 * u, m.hp * fp + 6); m.wiH = Math.max(30 * u, m.hk * fk + 8 * u); m.rH = m.hr * fr + 2;
          m.h = 10 * u + m.plH + 8 * u + m.wiH + 4 + 3 * u + m.rH + 9 * u;
          m.fp = fp; m.fk = fk; m.fr = fr;
        });
      }
      function need(o, u){
        sizes(u);
        var colW = [], hMax = 0, wMax = 0;
        ms.forEach(function(m){ var c = maxD - m.depth; colW[c] = Math.max(colW[c] || 0, o === 'h' ? m.w : m.h); hMax = Math.max(hMax, m.h); wMax = Math.max(wMax, m.w); });
        var gap = (o === 'h' ? 40 : 28) * u, crate = (o === 'h' ? 36 : 32) * u, outW = (o === 'h' ? 62 : 58) * u, flow = crate + gap + colW.reduce(function(a, b){ return a + b + gap; }, 0) + outW;
        var cross = n * ((o === 'h' ? hMax : wMax) + 16 * u);
        return { flow: flow, cross: cross, colW: colW, gap: gap, crate: crate, outW: outW, hMax: hMax, wMax: wMax };
      }
      var availW = W - 2 * side, availH = H - top - bot;
      function fit(o){ var a = need(o, 1); var u = Math.min(W >= 1600 ? 2.0 : W >= 1200 ? 1.75 : 1.45, (o === 'h' ? availW : availH) / a.flow, (o === 'h' ? availH : availW) / a.cross); return u; }
      // left to right when it fits at a readable size; else top to bottom, and the picture grows down when it must
      var FLOOR = 0.72, uh = fit('h'), uv = fit('v');
      var o = uh >= FLOOR && (uh >= Math.min(0.92, uv) || uh >= 0.78) ? 'h' : 'v', u = o === 'h' ? uh : uv;
      var grow = 0;
      if(u < FLOOR){ u = FLOOR; var a0 = need(o, u); grow = Math.max(0, (o === 'h' ? a0.cross : a0.flow) - availH); }
      var A = need(o, u);
      var g = { o: o, u: u, W: W, H: H + grow, grow: grow, top: top, bot: bot, side: side, n: n };
      // flow positions: column centres; cross positions: slot centres, spread over the room
      var flowLen = o === 'h' ? availW : availH + grow, crossLen = o === 'h' ? availH + grow : availW;
      var extra = Math.max(0, flowLen - A.flow), gap = A.gap + Math.min(extra / (A.colW.length + 1), 130 * u);
      var used = A.crate + gap + A.colW.reduce(function(s, w){ return s + w + gap; }, 0) + A.outW, f0 = (o === 'h' ? side : top) + Math.max(0, (flowLen - used) / 2);
      var colC = [], f = f0 + A.crate + gap;
      A.colW.forEach(function(w, i){ colC[i] = f + w / 2; f += w + gap; });
      var sl = crossLen / n, c0 = (o === 'h' ? top : side);
      function cross(s){ return c0 + s * sl; }
      ms.forEach(function(m){
        var c = colC[maxD - m.depth], x = cross(m.sc);
        if(o === 'h'){ m.cx = c; m.cy = x; } else { m.cx = x; m.cy = c; }
      });
      g.crateF = f0 + A.crate / 2; g.outF = f - gap + A.outW / 2 + gap * 0.35; g.cross = cross; g.u = u; g.A = A;
      return g;
    }

    /* ---------------------------------------------------- drawing */
    function svgEl(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
    function port(m, side, i, n){ // a machine's input (side -1) or output (side 1) port
      if(G.o === 'h') return [m.cx + side * m.w / 2, m.cy + (n > 1 ? (i - (n - 1) / 2) * Math.min(26 * G.u, m.h / (n + 0.5)) : 0)];
      return [m.cx + (n > 1 ? (i - (n - 1) / 2) * Math.min(34 * G.u, m.w / (n + 0.5)) : 0), m.cy + side * m.h / 2];
    }
    function beltPath(p, q){
      if(G.o === 'h'){ var mx = q[0] - Math.max(14 * G.u, Math.min((q[0] - p[0]) / 2, 30 * G.u)); return 'M' + r1(p[0]) + ' ' + r1(p[1]) + 'H' + r1(mx) + 'V' + r1(q[1]) + 'H' + r1(q[0]); }
      var my = q[1] - Math.max(14 * G.u, Math.min((q[1] - p[1]) / 2, 30 * G.u)); return 'M' + r1(p[0]) + ' ' + r1(p[1]) + 'V' + r1(my) + 'H' + r1(q[0]) + 'V' + r1(q[1]);
    }
    function drawAll(){
      var W = G.W, H = G.H, u = G.u, o = G.o, id = nid;
      // the factory: a wall with panels, a floor band under the line, a warm lamp glow
      var b = '<rect class="rd2-wall" x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#' + id + '-wall)"/>';
      for(var px = 0; px < W; px += 120) b += '<line class="rd2-panel" x1="' + px + '" y1="0" x2="' + px + '" y2="' + (H - G.bot + 6) + '"/>';
      b += '<rect class="rd2-floor" x="0" y="' + r1(H - G.bot + 6) + '" width="' + W + '" height="' + r1(G.bot) + '"/>';
      b += '<line class="rd2-floorl" x1="0" y1="' + r1(H - G.bot + 6) + '" x2="' + W + '" y2="' + r1(H - G.bot + 6) + '"/>';
      gBack.innerHTML = b;
      gBelts.innerHTML = ''; gMs.innerHTML = ''; over.innerHTML = '';
      // belts first (under the machines), x crates at their starts
      st.ms.forEach(function(m){
        var n = m.kids.length;
        m.belts = [];
        m.kids.forEach(function(k, i){
          var q = port(m, -1, i, n), p;
          if(k.x){ p = o === 'h' ? [G.crateF + 16 * u, G.cross(k.slot + 0.5)] : [G.cross(k.slot + 0.5), G.crateF + 16 * u]; }
          else p = port(k, 1, 0, 1);
          if(o === 'h' && k.x) p[1] = q[1] === m.cy || n === 1 ? (n === 1 ? m.cy : p[1]) : p[1];
          if(o === 'v' && k.x && n === 1) p[0] = m.cx;
          var d = beltPath(p, q), g = svgEl('g', { 'class': 'rd2-belt' }, gBelts);
          svgEl('path', { 'class': 'rd2-bed', d: d, 'stroke-width': r1(13 * u) }, g);
          svgEl('path', { 'class': 'rd2-tread', d: d, 'stroke-width': r1(8 * u) }, g);
          svgEl('path', { 'class': 'rd2-run', d: d, 'stroke-width': r1(8 * u) }, g);
          m.belts.push(g);
          if(k.x){
            var cg = svgEl('g', { 'class': 'rd2-crate', transform: 'translate(' + r1(p[0] - 16 * u) + ' ' + r1(p[1]) + ')' }, gBelts), s = 15 * u;
            if(o === 'v') cg.setAttribute('transform', 'translate(' + r1(p[0]) + ' ' + r1(p[1] - 16 * u) + ')');
            svgEl('rect', { x: r1(-s), y: r1(-s), width: r1(2 * s), height: r1(2 * s), rx: 3, fill: 'url(#' + id + '-wood)', 'class': 'rd2-crate-b' }, cg);
            svgEl('path', { 'class': 'rd2-crate-l', d: 'M' + r1(-s) + ' ' + r1(-s / 3) + 'H' + r1(s) + 'M' + r1(-s) + ' ' + r1(s / 3) + 'H' + r1(s) }, cg);
            var lab = el('span', 'rd2-lab rd2-xlab'); lab.innerHTML = tm('x'); over.appendChild(lab);
            k.lab = lab; k.at = o === 'h' ? [p[0] - 16 * u, p[1]] : [p[0], p[1] - 16 * u];
          }
        });
      });
      // the output: f(x) leaves the last machine into a bin
      var root = st.ms[0], op = port(root, 1, 0, 1), oq = o === 'h' ? [G.outF, root.cy] : [root.cx, G.outF];
      // on a phone (top to bottom) f(x) leaves to the side, so the room under the last machine stays free
      if(o === 'v'){ var right = root.cx + root.w / 2 + 64 * u < W - G.side; op = [root.cx + (right ? 1 : -1) * root.w / 2, root.cy]; oq = [root.cx + (right ? 1 : -1) * (root.w / 2 + 34 * u), root.cy + 6 * u]; G.outSide = right ? 1 : -1; }
      var og = svgEl('g', { 'class': 'rd2-belt rd2-outb' }, gBelts), od = 'M' + r1(op[0]) + ' ' + r1(op[1]) + 'L' + r1(oq[0]) + ' ' + r1(oq[1]);
      svgEl('path', { 'class': 'rd2-bed', d: od, 'stroke-width': r1(13 * u) }, og); svgEl('path', { 'class': 'rd2-tread', d: od, 'stroke-width': r1(8 * u) }, og);
      var bin = svgEl('g', { 'class': 'rd2-bin', transform: 'translate(' + r1(oq[0]) + ' ' + r1(oq[1]) + ')' }, gBelts), bs = 20 * u;
      svgEl('path', { d: 'M' + r1(-bs) + ' ' + r1(-bs * 0.8) + 'L' + r1(-bs * 0.8) + ' ' + r1(bs) + 'H' + r1(bs * 0.8) + 'L' + r1(bs) + ' ' + r1(-bs * 0.8) + 'Z', 'class': 'rd2-bin-b' }, bin);
      var flab = el('span', 'rd2-lab rd2-flab'); flab.innerHTML = tm('f(x)'); over.appendChild(flab); G.flab = flab; G.fat = oq;
      // the machines
      st.ms.forEach(function(m, i){
        var g = svgEl('g', { 'class': 'rd2-m', 'data-id': m.id, transform: 'translate(' + r1(m.cx) + ' ' + r1(m.cy) + ')' }, gMs), w = m.w, h = m.h, x0 = -w / 2, y0 = -h / 2;
        g.style.setProperty('--rd2-i', String(st.ms.length - 1 - i));
        var inner = svgEl('g', { 'class': 'rd2-mi' }, g);
        svgEl('rect', { 'class': 'rd2-shadow', x: r1(x0 + 4), y: r1(y0 + 6), width: r1(w), height: r1(h), rx: r1(9 * u) }, inner);
        svgEl('rect', { 'class': 'rd2-body', x: r1(x0), y: r1(y0), width: r1(w), height: r1(h), rx: r1(9 * u), fill: 'url(#' + id + '-st)' }, inner);
        svgEl('rect', { 'class': 'rd2-ring', x: r1(x0 - 2), y: r1(y0 - 2), width: r1(w + 4), height: r1(h + 4), rx: r1(11 * u) }, inner);
        // the plate (what it does), the window (its piece of the derivative), the rule strip
        var plY = y0 + 10 * u, plH = m.plH, wiY = plY + plH + 8 * u, wiH = m.wiH;
        svgEl('rect', { 'class': 'rd2-plateb', x: r1(x0 + 8 * u), y: r1(plY), width: r1(w - 16 * u), height: r1(plH), rx: r1(5 * u) }, inner);
        [[x0 + 13 * u, plY + 5 * u], [x0 + w - 13 * u, plY + 5 * u], [x0 + 13 * u, plY + plH - 5 * u], [x0 + w - 13 * u, plY + plH - 5 * u]].forEach(function(p){ svgEl('circle', { 'class': 'rd2-rivet', cx: r1(p[0]), cy: r1(p[1]), r: r1(1.8 * u) }, inner); });
        svgEl('rect', { 'class': 'rd2-glass', x: r1(x0 + 8 * u), y: r1(wiY), width: r1(w - 16 * u), height: r1(wiH), rx: r1(4 * u) }, inner);
        svgEl('rect', { 'class': 'rd2-foot', x: r1(x0 + 6 * u), y: r1(y0 + h - 6 * u), width: r1(w - 12 * u), height: r1(6 * u), rx: 2 }, inner);
        // the rule strip: a dark name plate under the window, so its white words read on the light steel (review 2026-12-18)
        svgEl('rect', { 'class': 'rd2-rstrip', x: r1(x0 + 8 * u), y: r1(wiY + wiH + 4 + 3 * u - 3), width: r1(w - 16 * u), height: r1(m.rH + 6), rx: r1(4 * u) }, inner);
        // the lid: a hinged cap on top that lifts when the machine opens
        var lid = svgEl('g', { 'class': 'rd2-lid' }, g);
        svgEl('rect', { 'class': 'rd2-lidb', x: r1(x0 + 4 * u), y: r1(y0 - 7 * u), width: r1(w - 8 * u), height: r1(10 * u), rx: r1(4 * u), fill: 'url(#' + id + '-st)' }, lid);
        svgEl('circle', { 'class': 'rd2-lamp', cx: r1(x0 + w - 16 * u), cy: r1(y0 - 2 * u), r: r1(3.6 * u) }, lid);
        lid.style.transformOrigin = r1(x0 + 6 * u) + 'px ' + r1(y0) + 'px';
        m.g = g; m.box = [m.cx - w / 2, m.cy - h / 2 - 8 * u, w, h + 8 * u];
        m.plY = plY; m.wiY = wiY; m.rY = wiY + wiH + 4 + 3 * u + m.rH / 2;
        var lp = el('span', 'rd2-lab rd2-plate'); lp.innerHTML = tm(m.plate); over.appendChild(lp);
        var lk = el('span', 'rd2-lab rd2-piece'); lk.innerHTML = tm(m.piece); over.appendChild(lk);
        var lr = el('span', 'rd2-lab rd2-rule'); lr.textContent = RULE_SHORT[m.rule]; over.appendChild(lr);
        m.lp = lp; m.lk = lk; m.lr = lr;
      });
      placeLabels();
      placeTaps();
      paint(true);
    }
    function placeAt(e, x, y){ e.style.left = r1(x) + 'px'; e.style.top = r1(y) + 'px'; }
    function placeLabels(){
      over.style.setProperty('--rd2-fp', (17 * st.ms[0].fp).toFixed(2) + 'px'); over.style.setProperty('--rd2-fk', (15 * st.ms[0].fk).toFixed(2) + 'px'); over.style.setProperty('--rd2-fr', (12.5 * st.ms[0].fr).toFixed(2) + 'px'); over.style.setProperty('--rd2-fx', Math.max(13, 18 * G.u).toFixed(2) + 'px');
      st.ms.forEach(function(m){
        placeAt(m.lp, m.cx, m.cy + m.plY + m.plH / 2);
        placeAt(m.lk, m.cx, m.wiY + m.wiH / 2 + m.cy);
        placeAt(m.lr, m.cx, m.cy + m.rY);
      });
      st.ms.forEach(function(m){ m.kids.forEach(function(k){ if(k.x) placeAt(k.lab, k.at[0], k.at[1]); }); });
      // f(x) just above the bin, clear of its rim (review 2026-12-18): the rim is at −0.8 of the bin's half size (20u)
      var fx = Math.max(13, 18 * G.u);
      placeAt(G.flab, G.fat[0], G.fat[1] - 16 * G.u - fx * 0.75 - 3);
    }
    function placeTaps(){
      taps.forEach(function(t){ t.el.remove(); }); taps = [];
      st.ms.forEach(function(m, i){
        var t = K.tap(layer, { key: i === 0 ? KEY : null, label: '', box: m.box, pressed: isOpen(m), hint: 'Tap', chip: false,
          onClick: function(){ userActs(); tapMachine(m); } });
        t.el.classList.add('rd2-tap'); t.el.setAttribute('data-id', m.id);
        m.tap = t; taps.push(t);
      });
    }
    /* one frame of state: lids, lamps, rings, windows and the ticket all come from st.open */
    function frontier(){ return st.ms.filter(function(m){ return !isOpen(m) && (!m.parent || isOpen(m.parent)); }); }
    function paint(first){
      var fr = frontier(), all = st.ms.every(isOpen);
      st.ms.forEach(function(m){
        var on = isOpen(m), next = fr.indexOf(m) > -1 && Object.keys(st.open).length > 0, lastM = st.last === m.id;
        m.g.classList.toggle('is-open', on); m.g.classList.toggle('is-next', next && !all); m.g.classList.toggle('is-last', on && lastM);
        m.lk.classList.toggle('is-on', on); m.lr.classList.toggle('is-on', on); m.lr.classList.toggle('is-last', on && lastM);
        m.lk.classList.toggle('is-last', on && lastM);
        m.tap.pressed(on); m.tap.el.classList.toggle('is-next', !on && (fr.indexOf(m) > -1));
        m.tap.el.setAttribute('aria-label', 'Machine ' + plainT(m.plate).replace('□', 'box') + ': ' + (on ? RULE_SHORT[m.rule] + ', its piece ' + plainT(m.piece) + '. Tap to close it.' : (m.parent ? 'inside ' + plainT(m.parent.plate).replace('□', 'box') + '. ' : 'the last step, nearest f(x). ') + 'Tap to open it.'));
      });
      var h = ticketHtml(all);
      if(tkF.innerHTML !== h){ tkF.innerHTML = h; fitTicket(); if(!first && !K.reduced() && tkF.animate) tkF.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); }
      ticket.classList.toggle('is-done', all);
      words(all);
      allBtn.textContent = all ? 'Close all' : 'Open all';
      svg.setAttribute('aria-label', picLabel());
    }
    function ticketHtml(all){
      phN = 0; PH = {}; PHR = PH;
      var body = st.ms.length ? D(st.ms[0]) : '0', tex = "f'(x) = " + body;
      var h = terms(body).map(function(t, i){ return '<span class="rd2-tm">' + mml((i ? '' : "f'(x) = ") + t, false) + '</span>'; }).join('');
      if(all && st.a){ var simp = st.a.dtex; if(plainT(simp).replace(/\s/g, '') !== plainT(tex.replace(/QQ[A-Z]+/g, '')).replace(/^f′\(x\)=/, '').replace(/\s/g, '')) h += '<span class="rd2-tk-eq">' + tm('= ' + simp) + '</span>'; }
      return h;
    }
    /* The ticket keeps one height for a function (the tallest of closed, the last step open, the outer layer open and
       all open), so the line never moves while machines open, and the layout never reads a stale ticket. */
    function reserveTicket(){
      var keep = { open: st.open, last: st.last }, hMax = 0;
      ticket.style.minHeight = ticket.style.height = ''; st.tkH = 0; tkF.style.fontSize = '';
      [[], [0], st.ms.filter(function(m){ return m.depth <= 1; }).map(function(m){ return m.id; }), st.ms.map(function(m){ return m.id; })].forEach(function(ids){
        st.open = {}; ids.forEach(function(i){ st.open[i] = true; }); st.last = ids.length ? ids[ids.length - 1] : null;
        tkF.innerHTML = ticketHtml(ids.length === st.ms.length); fitTicket();
        hMax = Math.max(hMax, ticket.getBoundingClientRect().height);
      });
      st.open = keep.open; st.last = keep.last; tkF.innerHTML = ''; tkF.style.fontSize = '';
      ticket.style.minHeight = ticket.style.height = Math.ceil(hMax) + 'px'; st.tkH = Math.ceil(hMax);
    }
    // a long derivative wraps between terms; one term still too wide gets a smaller size (never under 12 px)
    function fitTicket(){
      tkF.style.fontSize = '';
      var over = function(){ return tkF.scrollWidth > tkF.clientWidth + 1 || (st.tkH && ticket.scrollHeight > st.tkH + 1); };
      for(var fs = 1, g = 0; g < 8 && over(); g++){ fs -= 0.08; tkF.style.fontSize = Math.max(fs, 0.72).toFixed(2) + 'em'; }
    }
    function words(all){
      var m = st.last != null ? st.ms[st.last] : null, root = st.ms[0];
      if(all && st.a){ cause.take('Outside in: f′(x) = ' + plainT(st.a.dtex) + '.'); return; }
      if(!m || !isOpen(m)){
        cause.set([{ t: 'last step: ' + plainT(root.plate), role: 'out' }, { t: RULE_SHORT[root.rule] + ' first', role: 'rule' }]);
        return;
      }
      var parts = [{ t: plainT(m.plate), role: 'out' }, { t: RULE_SHORT[m.rule], role: 'rule' }, { t: plainD(m), role: 'd' }];
      cause.set(parts);
    }
    function picLabel(){
      var fr = frontier();
      return 'An assembly line for f(x) = ' + plainT(st.a.tex) + ': ' + st.ms.length + ' machine' + (st.ms.length > 1 ? 's' : '') + ', the last one ' + plainT(st.ms[0].plate).replace('□', 'box') + '. ' + Object.keys(st.open).length + ' open. ' + (fr.length ? 'Next to open: ' + fr.map(function(m){ return plainT(m.plate).replace('□', 'box'); }).join(', ') + '.' : 'All open.');
    }

    /* ---------------------------------------------------- the control: open and close machines */
    function later(fn, ms){ var t = setTimeout(function(){ timers = timers.filter(function(x){ return x !== t; }); fn(); }, ms); timers.push(t); }
    function stopTimers(){ timers.forEach(clearTimeout); timers = []; openAll = false; }
    function run(m){ if(K.reduced()) return; (m.belts || []).forEach(function(b){ b.classList.remove('is-run'); void b.getBoundingClientRect(); b.classList.add('is-run'); later(function(){ b.classList.remove('is-run'); }, 900); }); }
    function openOne(m){ st.open[m.id] = true; st.last = m.id; run(m); paint(); say(cause.text() || ''); tourDid('tap'); }
    function closeFrom(m){ (function walk(n){ delete st.open[n.id]; n.kids.forEach(function(k){ if(!k.x) walk(k); }); })(m); st.last = m.parent && isOpen(m.parent) ? m.parent.id : null; paint(); say(m.parent ? 'Closed ' + plainT(m.plate).replace('□', 'box') + '.' : 'All closed.'); }
    function tapMachine(m){
      stopTimers();
      if(isOpen(m)){ closeFrom(m); return; }
      // outside in: the machines outside this one open first, one after another
      var path = []; for(var p = m; p; p = p.parent) if(!isOpen(p)) path.unshift(p);
      path.forEach(function(q, i){ if(!i || K.reduced()) openOne(q); else later(function(){ openOne(q); }, i * 380); });
    }
    allBtn.addEventListener('click', function(){
      userActs(); tourDid('all');
      if(st.ms.every(isOpen)){ stopTimers(); st.open = {}; st.last = null; paint(); say('All closed.'); return; }
      stopTimers(); openAll = true;
      // breadth first from the outside: every machine whose outside is open, in turn
      var order = []; (function bfs(q){ while(q.length){ var n = q.shift(); order.push(n); n.kids.forEach(function(k){ if(!k.x) q.push(k); }); } })([st.ms[0]]);
      order = order.filter(function(n){ return !isOpen(n); });
      if(K.reduced()){ order.forEach(function(n){ st.open[n.id] = true; }); st.last = order.length ? order[order.length - 1].id : st.last; paint(); say(cause.text()); return; }
      order.forEach(function(n, i){ later(function(){ openOne(n); if(i === order.length - 1) openAll = false; }, i * 650); });
    });

    /* ---------------------------------------------------- a function in */
    function load(str, isOwn){
      var a = RD.analyze(str);
      if(!a.ok) return a;
      stopTimers();
      st.f = str; st.own = !!isOwn; st.a = a; st.open = {}; st.last = null;
      st.ms = machinesOf(a);
      if(!st.ms.length){ return { ok: false, error: 'That is a constant: its derivative is 0, and there is no machine to open. Type a function of x.' }; }
      measure();
      layout(true, true);
      refHtml();
      return a;
    }
    function layout(force, fresh){
      if(stage.hidden || !stage.isConnected || !st.ms.length) return;
      var r0 = scene.getBoundingClientRect();
      // the size the picture is shown at now (a grown picture included): nothing to do if it has not changed
      if(!force && G && Math.round(r0.width) + 'x' + Math.round(r0.height) === lastWH) return;
      // the picture's own height (before any growth), measured once per width: a grown picture is never re-measured
      var W = Math.round(r0.width), Hh;
      if(scene.style.height && W === baseW && baseH) Hh = baseH;
      else { scene.style.height = scene.style.flex = ''; Hh = Math.round(scene.getBoundingClientRect().height); baseW = W; baseH = Hh; }
      if(W < 200 || Hh < 200) return;
      reserveTicket();
      G = geo(W, Hh);
      // a line too long for the screen: the picture grows down (the page scrolls), never squeezes text under 11 px
      if(G.grow){ scene.style.flex = 'none'; scene.style.height = Math.ceil(Hh + G.grow) + 'px'; } else scene.style.height = scene.style.flex = '';
      lastWH = W + 'x' + Math.round(scene.getBoundingClientRect().height);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H); svg.setAttribute('width', W); svg.setAttribute('height', G.H);
      scene.classList.toggle('is-v', G.o === 'v');
      drawAll();
      if(fresh && !K.reduced()){ gMs.classList.remove('is-in'); gBelts.classList.remove('is-in'); void gMs.getBoundingClientRect(); gMs.classList.add('is-in'); gBelts.classList.add('is-in'); over.classList.remove('is-in'); void over.offsetWidth; over.classList.add('is-in'); }
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ var r = scene.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    pick.addEventListener('change', function(){
      userActs(); tourDid('pick');
      if(pick.value === 'own'){ own.focus(); return; }
      own.value = ''; msg.hidden = true; opOwn.hidden = true;
      load(RD.EXAMPLES[+pick.value]);
      say('f(x) = ' + plainT(st.a.tex) + '. ' + cause.text());
    });
    var ownT = 0;
    function tryOwn(final){
      var s = own.value.trim();
      if(!s){ msg.hidden = true; return; }
      var a = RD.analyze(s);
      if(!a.ok){ if(final){ msg.hidden = false; msg.innerHTML = '<span class="calc-expr-err">' + esc(a.error) + '</span>'; } return; }
      var r = load(s, true);
      if(!r.ok){ msg.hidden = false; msg.innerHTML = '<span class="calc-expr-err">' + esc(r.error) + '</span>'; return; }
      msg.hidden = false; msg.innerHTML = '<span class="bt-small">Reads as</span> ' + tm('f(x) = ' + a.tex);
      opOwn.hidden = false; pick.value = 'own';
      if(final){ say('f(x) = ' + plainT(a.tex) + '. ' + cause.text()); if(window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); }
    }
    own.addEventListener('input', function(){ userActs(); clearTimeout(ownT); ownT = setTimeout(function(){ tryOwn(false); }, 700); });
    own.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); clearTimeout(ownT); tryOwn(true); } });
    own.addEventListener('change', function(){ clearTimeout(ownT); tryOwn(true); });

    /* ---------------------------------------------------- the cue and "Show me how" */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; hideCue(true); } }
    var cueO = { key: KEY, text: 'Tap the last machine', side: 'below', at: function(){ var m = st.ms[0]; if(!m || !G) return [0, 0]; return cueO.side === 'below' ? [m.cx, m.cy + m.h / 2 + 4] : cueO.side === 'left' ? [m.cx - m.w / 2 - 6, m.cy] : [m.cx, m.cy - m.h / 2 - 12]; } };
    var cue = K.cue(layer, cueO);
    function cueShow(){ if(!G || touched) return; var m = st.ms[0]; cueO.side = m.cy + m.h / 2 + 46 < G.H - G.bot ? 'below' : 'above'; cue.show(); }
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    var tour = K.tour({ key: KEY, label: 'Show me how', steps: [
      { id: 'tap', text: 'Tap the machine nearest f(x): it is the last thing done to x, so its rule comes first. Its piece goes on the ticket; the green holes are the insides still to open.', target: function(){ return st.ms[0] && st.ms[0].tap.el; } },
      { id: 'all', text: 'Open all opens every machine from the outside in, one at a time.', target: function(){ return allBtn; } },
      { id: 'pick', text: 'Pick another function, or type your own.', target: function(){ return pick; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?" */
    var ref = el('div', 'ls-sec rd2-ref');
    function refHtml(){
      var a = st.a; if(!a) return;
      ref.innerHTML = '<p class="rd2-howref"><button type="button" class="tk2-how">Show me how</button></p>' +
        '<h3 class="ls-title-l">This function</h3><p>' + tm('f(x) = ' + a.tex) + '</p>' +
        '<ol class="rd-steps">' + a.steps.map(function(x){ return '<li><b>' + esc(x.name) + '</b> on ' + tm(x.tex) + (x.outer ? ': outer ' + tm(x.outer.tex) + ' has derivative ' + tm(x.outer.dtex) + ', times the inner derivative' : '') + '. ' + tm('\\frac{d}{dx}\\left[' + x.tex + '\\right] = ' + x.dtex) + '</li>'; }).join('') + '</ol>' +
        '<p>' + tm("f'(x) = " + a.dtex) + '</p><p class="bt-small">Typed the way the answer boxes take it: <code>' + esc(RD.typed(a.d)) + '</code></p>' +
        '<h3 class="ls-h">How the picture works</h3><p>Each machine is one operation. x enters at the start; the machine nearest f(x) is the last thing done to x, so its rule is the one you use first. Its piece of the derivative goes on the ticket. Each green hole on the ticket is the derivative of an inside piece that is still closed; open its machine to fill it. Tapping a machine further in opens the ones outside it first. A second tap closes a machine and everything inside it.</p>' +
        '<h3 class="ls-h">The rules</h3><ul class="rd2-rules"><li>Power: ' + tm('\\frac{d}{dx}x^{n} = nx^{n-1}') + '</li><li>Constant multiple and sum: ' + tm("(cu)' = cu'") + ', ' + tm("(u + v)' = u' + v'") + '</li><li>Product: ' + tm("(uv)' = u'v + uv'") + '</li><li>Quotient: ' + tm("\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^{2}}") + '</li><li>Chain: ' + tm("\\frac{d}{dx}f(g(x)) = f'(g(x))\\,g'(x)") + '</li><li>' + tm('\\frac{d}{dx}\\sin x = \\cos x') + ', ' + tm('\\frac{d}{dx}\\cos x = -\\sin x') + ', ' + tm('\\frac{d}{dx}e^{x} = e^{x}') + ', ' + tm('\\frac{d}{dx}\\ln x = \\frac{1}{x}') + '</li></ul>' +
        '<h3 class="ls-h">Check it on the graph</h3><div class="rd-plot2"></div><p class="bt-small">f (crimson) and f′ (blue): where f rises, f′ is above the axis.</p>' +
        '<h3 class="ls-h">What you can type</h3><p class="bt-small">3x^2, 2(x+1), sin x, sin^2(x), e^(2x), ln(x), sqrt(x), |x|, arctan(x), x^(1/3). Implicit multiplication binds like *, so 1/2x is (1/2)x.</p>' +
        '<h3 class="ls-h">Keys</h3><p class="bt-small">Tab to a machine, Enter or Space opens it (and the ones outside it); again closes it.</p>';
      var b = ref.querySelector('.tk2-how'); if(b) b.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
      var p2 = ref.querySelector('.rd-plot2'); if(p2) fitPlot(p2, plotSpec);
    }
    function plotSpec(){
      var a = st.a, f = E.compile(a.tree), d = E.compile(a.d), ff = function(x){ return f({ x: x }); }, dd = function(x){ return d({ x: x }); };
      var x = [-3, 3], ok = 0;
      for(var i = 0; i <= 30; i++) if(isFinite(ff(-3 + i * 0.1))) ok++;
      if(ok < 5) x = [0, 6];
      return { label: 'Graphs of f and its derivative f prime', x: x, y: yRange([ff, dd], x[0], x[1]), xLabel: 'x', yLabel: 'y', curves: [{ fn: ff, cls: 's1', label: 'f' }, { fn: dd, cls: 's2', label: 'f′' }] };
    }

    /* ---------------------------------------------------- mode switches */
    function boot(){ stage.classList.toggle('is-rm', K.reduced()); load(st.f); setTimeout(function(){ layout(true, true); refHtml(); if(st.mode === 'explore' && !tour.active()) cueShow(); }, 80);
      // the machines are sized from measured words: measure again once the web fonts are in (review 2026-12-18: "constant
      // multiple" measured in the fallback font spilled past its machine)
      if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(function(){ if(!st.ms.length || stage.hidden || !stage.isConnected || st.mode !== 'explore') return; var keep = st.open, last = st.last; measure(); layout(true, true); st.open = keep; st.last = last; if(st.ms[0].lr) paint(); }, 0); }); }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } stopTimers(); own.value = ''; msg.hidden = true; opOwn.hidden = true; pick.value = '0'; load(RD.EXAMPLES[0]); }
    function stopAll(){ stopTimers(); tour.stop(); if(cue.active()) cue.hide(false); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll, redraw: function(){ layout(true); },
      _t: { st: st, G: function(){ return G; }, cause: cause, load: function(s){ return load(s); }, tap: function(i){ tapMachine(st.ms[i]); }, openAll: function(){ allBtn.click(); },
        closeAll: function(){ stopTimers(); st.open = {}; st.last = null; paint(); }, setOpen: function(ids){ stopTimers(); st.open = {}; ids.forEach(function(i){ st.open[i] = true; }); st.last = ids.length ? ids[ids.length - 1] : null; paint(); },
        own: function(s){ own.value = s; tryOwn(true); }, pending: function(){ return timers.length; }, ticket: function(){ return tkF.textContent; }, examples: RD.EXAMPLES }
    };
  }

  /* ================================================== mount */
  T.mount('rule-drills', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, {
      slug: 'rule-drills', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore(h, data); if(window.LevlToolTest) window.ApCalcRuleDrills = ex._t; },
      quiz: function(pane){ quiz(pane, data); },
      onShow: function(mode){ if(ex) ex.shown(mode); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {}
    });
    if(!kit || !T.studioOf || !T.studioOf(app)) ex.plain();
    return md;
  });
  function quiz(pane, data){
    var figs = {}, picked = false, hidden = null;
    // Review 2026-12-18 (must fix 2): under "Any kind" the title must not name the rule while step 1 asks for it.
    // A kind picked from the list keeps its label (the list already says it); the label shows once step 1 is answered.
    function label(p){ var t = RD.TYPES.filter(function(x){ return x.value === p.type; })[0]; return t ? t.label : 'Practice problem'; }
    function reveal(p){
      var h = pane.querySelector('.bt-prob-head h2') || document.querySelector('.bt-prob-head h2'), t = label(p);   // the studio moves the problem out of the pane
      hidden = null;
      if(h) h.textContent = t;
      var st = window.LevlStudio && window.LevlStudio.get && window.LevlStudio.get(), root = document.getElementById('app');
      if(st && st.task && root && root.getAttribute('data-studio') && root.contains(pane))
        st.task({ kicker: 'Problem', title: t.replace(/[&<>]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }), todo: 'Answer one step at a time.' }, pane.classList.contains('bt-pane-quiz') ? 'quiz' : undefined);
    }
    T.drill(pane, data, {
      slug: 'rule-drills', noun: 'drill', typeLabel: 'Rule', textOnStage: true,
      types: RD.TYPES.map(function(t){ return { value: t.value, label: t.label }; }),
      generate: function(r, ctx, type){ picked = !!type; return texify(RD.generate(r, ctx, type)); },
      extra: function(host, p){ figs.cur = figure(host, p); },
      onStep: function(s, right, api){ if(figs.cur) figs.cur.step(s); if(hidden && s.key === 'rule') reveal(hidden); },
      // X1 and the audit's [bigger] item: the tree node a step works on is
      // highlighted, and a typed derivative is graphed under the tree
      // against the right one (yours dashed).
      onStart: function(s){ if(figs.cur && figs.cur.focus) figs.cur.focus(s); },
      onTry: function(s, t){ return figs.cur && figs.cur.tryOn ? figs.cur.tryOn(s, t) : false; },
      method: function(s, p){ return RMETHOD[p.type + '.' + s.key] || RMETHOD[s.key] || ''; },
      title: function(p){
        hidden = !picked && p.steps.some(function(s){ return s.key === 'rule'; }) ? p : null;
        return hidden ? 'Differentiate f(x)' : label(p);
      }
    });
  }
})();
