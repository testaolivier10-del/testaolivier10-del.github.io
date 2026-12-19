/* Probability trees (simulator, free; docs/apstat-spec.md section 6). OWNED
   BY THIS TOOL ONLY. The model is ApStatMath.probabilityTrees (statistics/
   assets/tools/math/probability-trees.js); the frame is ApStatTools.modes on
   the Tool Studio.

   Explore: two events shown three ways at once (a tree whose branch widths
   are their probabilities, a two-way table of counts out of 1,000, a Venn
   diagram whose areas are the probabilities) plus a simulation. Pick a
   question (P(A and B), P(A | B) ...): every view marks the outcomes it
   counts in the accent and, for a conditional probability, the slice it is
   limited to; the others fade. Tap any branch, leaf, cell or region to ask
   about it. Simulate 100 or 1,000 trials: the running share closes in on
   the exact value. Change the three numbers under "Change the
   probabilities"; "Make them independent" sets the two B branches equal.
   Event A is always the first series color, B the second.
   Test yourself: ApStatTools.drill over the model's generate(); a table
   problem puts its two-way table on the stage, a tree problem its tree. */
(function(){
  'use strict';
  var T = window.ApStatTools, M = window.ApStatMath;
  if(!T || !M || !M.probabilityTrees) return;
  var PT = M.probabilityTrees, esc = T.esc;
  var QNAME = { A: 'P(A)', B: 'P(B)', nA: 'P(not A)', nB: 'P(not B)', AB: 'P(A and B)', AnB: 'P(A and not B)', nAB: 'P(not A and B)', nAnB: 'P(not A and not B)', AorB: 'P(A or B)', BgA: 'P(B | A)', AgB: 'P(A | B)', BgnA: 'P(B | not A)', AgnB: 'P(A | not B)' };

  function boot(){
    T.mount('probability-trees', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      T.modes(app, { slug: 'probability-trees',
        explore: function(pane){ ex = explore2(pane, data); if(window.LevlToolTest) window.ApStatProbabilityTrees = ex._t; },
        quiz: function(host){ T.drill(host, data, { slug: 'probability-trees', noun: 'drill', generate: PT.generate,
          types: [{ value: 'tree', label: 'From a tree' }, { value: 'table', label: 'From a two-way table' }, { value: 'rules', label: 'Or, mutually exclusive, independent' }],
          typeLabel: 'Kind of problem',
          title: function(p){ return { tree: 'Probabilities from a tree', table: 'Probabilities from a table', rules: 'The addition rule and independence' }[p.type] || 'Practice problem'; },
          extra: function(el, p, api){ api.fig = el; api.st = { q: null, done: {}, yours: null }; qfig(el, p, api.st); },
          onStepStart: function(s, api){ api.st.q = PT.QS[s.key] ? s.key : null; api.st.yours = null; qfig(api.fig, api.problem, api.st); },
          onStep: function(s, right, api){ api.st.done[s.key] = true; },
          onTry: function(s, t, api){ if(t.right || s.kind !== 'num' || !isFinite(t.value)) return; api.st.yours = { key: s.key, v: t.value }; qfig(api.fig, api.problem, api.st); },
          method: methodOf }); },
        onShow: function(m){ if(ex) ex.shown(m); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
    });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApStatBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc0 = document.createElement('script'); sc0.src = up + 'tool-kit2.js'; sc0.onload = boot; sc0.onerror = boot; document.head.appendChild(sc0);
  }

  function F4(x){ return T.F(x, 4); }
  function cnt(x){ return M.round(x, 1).toLocaleString('en-US'); }
  function nice(x){ return M.fmt(M.round(x, 4), 4); }

  /* --------------------------------------------------------------- views */
  /* state of a cell for question q: 'num' (counted), 'den' (in the slice
     only) or 'dim' */
  function cellState(q, c){ if(!q) return 'off'; var Q = PT.QS[q]; if(Q.num.indexOf(c) > -1) return 'num'; if(Q.den && Q.den.indexOf(c) > -1) return 'den'; return Q.den ? 'dim' : 'off'; }

  function treeSvg(J, sc, q, o){
    var W = 560, H = 344, x0 = 26, x1 = 196, x2 = 358, ys = { A: 92, nA: 252 }, leaf = { AB: 46, AnB: 138, nAB: 206, nAnB: 298 }, y0 = 172;
    if(o.compact){ W = 380; x0 = 14; x1 = 104; x2 = 226; }
    var w = function(p){ return (2.5 + 15 * p).toFixed(1); };
    function st(cells){ var s = cells.map(function(c){ return cellState(q, c); }); return s.indexOf('num') > -1 ? 'num' : s.indexOf('den') > -1 ? 'den' : s.every(function(x){ return x === 'off'; }) ? 'off' : 'dim'; }
    var bend = o.compact ? 30 : 50;
    function branch(xa, ya, xb, yb, p, label, cells, cls, tap){
      var mx = (xa + xb) / 2, my = (ya + yb) / 2, s = st(cells), up = yb < ya;
      // The label sits off the branch's middle, square to it on its outer side
      // (straight above or below, the steep middle of the S ran through it), far
      // enough to clear the thickest branch and its tap band.
      var tx = xb - xa - bend, ty = yb - ya, tl = Math.hypot(tx, ty) || 1, nx = (up ? ty : -ty) / tl, ny = (up ? -tx : tx) / tl;
      var hw = String(label).length * 4.4 + 2, D = hw * Math.abs(nx) + 8 * Math.abs(ny) + 14, lx = mx + nx * D, ly = my + ny * D + 5;
      return '<g class="pt-br pt-' + cls + ' is-' + s + '" data-q="' + tap + '"><path class="pt-brl" d="M' + xa + ' ' + ya + ' C ' + (xa + bend) + ' ' + ya + ', ' + (xb - bend) + ' ' + yb + ', ' + xb + ' ' + yb + '" stroke-width="' + w(p) + '"/>' +
        '<path class="pt-hitl" d="M' + xa + ' ' + ya + ' C ' + (xa + bend) + ' ' + ya + ', ' + (xb - bend) + ' ' + yb + ', ' + xb + ' ' + yb + '"/>' +
        '<text class="pt-brt" x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle">' + esc(label) + '</text></g>';
    }
    var g = [];
    g.push(branch(x0, y0, x1, ys.A, J.A, nice(J.A), ['AB', 'AnB'], 'a', 'A'));
    g.push(branch(x0, y0, x1, ys.nA, J.nA, nice(J.nA), ['nAB', 'nAnB'], 'na', 'nA'));
    g.push(branch(x1 + 46, ys.A, x2, leaf.AB, J.BgA, nice(J.BgA), ['AB'], 'b', 'BgA'));
    g.push(branch(x1 + 46, ys.A, x2, leaf.AnB, 1 - J.BgA, nice(1 - J.BgA), ['AnB'], 'nb', 'AnB'));
    g.push(branch(x1 + 46, ys.nA, x2, leaf.nAB, J.BgnA, nice(J.BgnA), ['nAB'], 'b', 'BgnA'));
    g.push(branch(x1 + 46, ys.nA, x2, leaf.nAnB, 1 - J.BgnA, nice(1 - J.BgnA), ['nAnB'], 'nb', 'nAnB'));
    // nodes
    g.push('<g class="pt-node pt-a is-' + st(['AB', 'AnB']) + '" data-q="A"><rect x="' + x1 + '" y="' + (ys.A - 17) + '" width="46" height="34" rx="17"/><text x="' + (x1 + 23) + '" y="' + (ys.A + 6) + '" text-anchor="middle">A</text></g>');
    g.push('<g class="pt-node pt-na is-' + st(['nAB', 'nAnB']) + '" data-q="nA"><rect x="' + x1 + '" y="' + (ys.nA - 17) + '" width="46" height="34" rx="17"/><text x="' + (x1 + 23) + '" y="' + (ys.nA + 6) + '" text-anchor="middle">not A</text></g>');
    g.push('<circle class="pt-root" cx="' + x0 + '" cy="' + y0 + '" r="7"/>');
    var LN = { AB: ['B', 'A and B'], AnB: ['not B', 'A and not B'], nAB: ['B', 'not A and B'], nAnB: ['not B', 'not A and not B'] };
    PT.CELLS.forEach(function(c){
      var y = leaf[c], s = cellState(q, c), isB = c === 'AB' || c === 'nAB';
      g.push('<g class="pt-leaf ' + (isB ? 'pt-lb' : 'pt-lnb') + ' is-' + s + '" data-q="' + c + '"><rect x="' + x2 + '" y="' + (y - 21) + '" width="' + (W - x2 - 8) + '" height="42" rx="10"/>' +
        '<text class="pt-lt" x="' + (x2 + 12) + '" y="' + (y - 3) + '">' + esc(LN[c][0]) + '</text><text class="pt-lv" x="' + (W - 18) + '" y="' + (o.compact ? y - 3 : y + 6) + '" text-anchor="end">' + F4(J[c]) + '</text>' +
        '<text class="pt-ls" x="' + (x2 + 12) + '" y="' + (y + 14) + '">' + esc(LN[c][1]) + '</text></g>');
    });
    return '<svg class="pt-tree-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label) + '">' + g.join('') + '</svg>';
  }
  function tableHtml(J, sc, q, N){
    var c = function(k){ var s = cellState(q, k); return '<td class="pt-cell is-' + s + '"><button type="button" class="pt-cb" data-q="' + k + '" aria-label="' + esc(QNAME[k]) + ': ' + Math.round(J[k] * N) + ' of ' + N + '"><b>' + cnt(J[k] * N) + '</b><span>' + F4(J[k]) + '</span></button></td>'; };
    var tot = function(k, cells){ var den = PT.QS[q].den, isDen = den && cells.every(function(x){ return den.indexOf(x) > -1; }) && den.length === cells.length;
      return '<td class="pt-tot' + (isDen ? ' is-dent' : '') + '"><button type="button" class="pt-cb" data-q="' + k + '" aria-label="' + esc(QNAME[k]) + ': ' + Math.round(J[k] * N) + ' of ' + N + '"><b>' + cnt(J[k] * N) + '</b><span>' + F4(J[k]) + '</span></button></td>'; };
    return '<table class="pt-tbl"><caption>' + esc('Out of ' + N.toLocaleString('en-US') + ' ' + sc.pop) + '</caption><thead><tr><th scope="col"><span class="sr-only">Event A</span></th><th scope="col" class="pt-hb">B: ' + esc(sc.B) + '</th><th scope="col">not B</th><th scope="col">Total</th></tr></thead><tbody>' +
      '<tr><th scope="row" class="pt-ha">A: ' + esc(sc.A) + '</th>' + c('AB') + c('AnB') + tot('A', ['AB', 'AnB']) + '</tr>' +
      '<tr><th scope="row">not A</th>' + c('nAB') + c('nAnB') + tot('nA', ['nAB', 'nAnB']) + '</tr>' +
      '<tr><th scope="row">Total</th>' + tot('B', ['AB', 'nAB']) + tot('nB', ['AnB', 'nAnB']) + '<td class="pt-tot"><b>' + N.toLocaleString('en-US') + '</b><span>1</span></td></tr></tbody></table>';
  }
  var vid = 0;
  function vennSvg(J, sc, q, o){
    var W = 520, H = 330, bx = 16, by = 34, bw = W - 32, bh = H - 50, V = PT.venn(J.A, J.B, J.AB, { w: bw, h: bh });
    var cy = by + bh / 2, cxA = bx + bw / 2 - V.d / 2 - (V.rB - V.rA) * 0.15, cxB = cxA + V.d, id = 'ptv' + (++vid);
    var sState = {}; PT.CELLS.forEach(function(c){ sState[c] = cellState(q, c); });
    var cA = '<circle cx="' + cxA.toFixed(1) + '" cy="' + cy + '" r="' + V.rA.toFixed(1) + '"/>', cB = '<circle cx="' + cxB.toFixed(1) + '" cy="' + cy + '" r="' + V.rB.toFixed(1) + '"/>';
    var defs = '<defs><clipPath id="' + id + 'a">' + cA + '</clipPath><clipPath id="' + id + 'b">' + cB + '</clipPath>' +
      '<mask id="' + id + 'na"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fff"/>' + cA.replace('/>', ' fill="#000"/>') + '</mask>' +
      '<mask id="' + id + 'nb"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fff"/>' + cB.replace('/>', ' fill="#000"/>') + '</mask></defs>';
    var reg = function(c, inner){ return '<g class="pt-reg pt-r-' + c + ' is-' + sState[c] + '" data-q="' + c + '">' + inner + '</g>'; };
    var g = [defs,
      reg('nAnB', '<g mask="url(#' + id + 'na)"><g mask="url(#' + id + 'nb)"><rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="10"/></g></g>'),
      reg('AnB', '<g mask="url(#' + id + 'nb)">' + cA + '</g>'),
      reg('nAB', '<g mask="url(#' + id + 'na)">' + cB + '</g>'),
      reg('AB', '<g clip-path="url(#' + id + 'b)">' + cA + '</g>'),
      '<rect class="pt-box" x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="10"/>',
      '<circle class="pt-ca" cx="' + cxA.toFixed(1) + '" cy="' + cy + '" r="' + V.rA.toFixed(1) + '"/>',
      '<circle class="pt-cbo" cx="' + cxB.toFixed(1) + '" cy="' + cy + '" r="' + V.rB.toFixed(1) + '"/>'];
    // labels: each region's probability, placed inside it when it fits
    var lab = function(x, y, t, cls){ return '<text class="pt-vt ' + (cls || '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle">' + t + '</text>'; };
    g.push('<text class="pt-vh pt-vha" x="' + (bx + 4) + '" y="' + (by - 10) + '">A: ' + esc(sc.A) + '</text>');
    g.push('<text class="pt-vh pt-vhb" x="' + (bx + bw - 4) + '" y="' + (by - 10) + '" text-anchor="end">B: ' + esc(sc.B) + '</text>');
    // a region's number goes inside it only when the region is wide enough
    var aOnlyW = Math.max(0, Math.min(cxA + V.rA, cxB - V.rB) - (cxA - V.rA)), bOnlyW = Math.max(0, (cxB + V.rB) - Math.max(cxB - V.rB, cxA + V.rA)), abW = Math.max(0, Math.min(cxA + V.rA, cxB + V.rB) - Math.max(cxA - V.rA, cxB - V.rB));
    if(J.AnB > 0 && aOnlyW >= 64) g.push(lab((cxA - V.rA + Math.min(cxA + V.rA, cxB - V.rB)) / 2, cy + 5, F4(J.AnB)));
    if(J.nAB > 0 && bOnlyW >= 64) g.push(lab((Math.max(cxB - V.rB, cxA + V.rA) + cxB + V.rB) / 2, cy + 5, F4(J.nAB)));
    if(J.AB > 0 && abW >= 64) g.push(lab((Math.max(cxA - V.rA, cxB - V.rB) + Math.min(cxA + V.rA, cxB + V.rB)) / 2, cy + 5, F4(J.AB), 'pt-vt-ab'));
    g.push(lab(bx + bw - 44, by + bh - 12, F4(J.nAnB), 'pt-vt-out'));
    return '<svg class="pt-venn-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label) + '">' + g.join('') + '</svg>' +
      (V.scale < 0.999 ? '<p class="pt-vnote">Circles to scale with each other; the box is drawn smaller than its true area.</p>' : '');
  }
  /* ================================================================ EXPLORE (tools v2) */
  /* docs/tools-v2-stat-probability-trees-brief.md. Two tabs, one idea each:
       Follow the branches  a floor plan seen from above: everyone (10,000 patients, messages, students; 6,000 rolls)
                            walks in at the left, a fork in the floor splits them by A, then each hall forks by B. Hall
                            widths are head counts; each end room shows its count and its share of everyone, which is
                            P(A) times P(B | A) along the path. Main control: the knob on each fork. Quiet: Make them
                            independent, Send 1,000 people (a simulation), Start over.
       Flip the question    the same people standing in a two way table of rooms; tap a column or a row (the given)
                            and the rest dims: P(A | B) is the lit room over the given line's total. A small Venn
                            diagram shows the same counts.
     Every count, share and the cause line is read from what is DRAWN (the hall widths as they stand mid change). */
  var NSV = 'http://www.w3.org/2000/svg';
  function n1(v){ return Math.round(v * 10) / 10; }
  function n4(v){ return (Math.round(v * 10000) / 10000).toFixed(4); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function mk(tag, cls, attrs, parent){ var e = document.createElementNS(NSV, tag); if(cls) e.setAttribute('class', cls); if(attrs) for(var k in attrs) e.setAttribute(k, typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, attrs){ for(var k in attrs){ var v = typeof attrs[k] === 'number' ? String(n1(attrs[k])) : attrs[k]; if(e.getAttribute(k) !== v) e.setAttribute(k, v); } }
  function stx(e, s){ if(e.textContent !== s) e.textContent = s; }
  function easeOut(k){ return 1 - Math.pow(1 - k, 3); }
  function easeIO(k){ return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  var mctx = null, mCache = {}, FONT = 'Nunito, "Segoe UI", system-ui, sans-serif';
  function twd(s, px, wt){
    var k = (wt || 800) + '|' + px + '|' + s;
    if(mCache[k] != null) return mCache[k];
    if(!mctx){ var c = document.createElement('canvas'); mctx = c.getContext('2d'); }
    mctx.font = (wt || 800) + ' ' + px + 'px ' + FONT;
    return (mCache[k] = mctx.measureText(s).width);
  }
  function fmtN(x){ return Math.round(x).toLocaleString('en-US'); }
  function P4x(p){ return M.fixed(p, 4); }
  var LEAF = ['AB', 'AnB', 'nAB', 'nAnB'];
  function tx(s){ var X = window.ApStatTex; return X ? X.html(String(s), { wrap: true }) : esc(s); }

  function explore2(host, data){
    var K = window.LevlKit2, E = data.explore || {}, scs = E.scenes || [];
    var S = { tab: 't', sc: null, pA: 0.05, q1: 0.9, q2: 0.08, leaf: 'AB', given: 'B', cell: 'AB', mode2: 'explore', touched: false, take: null, took: {}, pre: '', sim: null };
    // what is DRAWN: the three fork values as they stand (pA, q1 = P(B | A), q2 = P(B | not A)); f2 = tab 2's fade (0 to 1)
    var Dr = { pA: 0.05, q1: 0.9, q2: 0.08, f2: 1 };
    var TW = {}, seed = 1 + Math.floor(Math.random() * 99999);
    function calm(){ return K.reduced() || !window.requestAnimationFrame; }
    function N(){ return S.sc.N || 10000; }
    // drawn head counts: everyone split along the drawn forks (whole people once a change settles)
    function counts(pA, q1, q2){ var n = N(), a = n * pA, AB = a * q1, nA = n - a, nAB = nA * q2; return { N: n, A: a, nA: nA, AB: AB, AnB: a - AB, nAB: nAB, nAnB: nA - nAB, B: AB + nAB, nB: n - AB - nAB }; }
    function C(){ return counts(Dr.pA, Dr.q1, Dr.q2); }
    function Cset(){ return counts(S.pA, S.q1, S.q2); }

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'pt2');
    var tabs = K.tabs({ label: 'What to explore', items: [{ value: 't', label: 'Follow the branches', short: 'Branches' }, { value: 'f', label: 'Flip the question', short: 'Flip it' }], value: 't', onChange: function(v){ hideCue(true); setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el('label', 'pt2-pick'), pick = el('select', 'pt2-sel');
    pickWrap.innerHTML = '<span class="pt2-pick-k">Scene</span>';
    pick.setAttribute('aria-label', 'Scene');
    pick.innerHTML = scs.map(function(s){ return '<option value="' + esc(s.id) + '">' + esc(s.short || s.name) + '</option>'; }).join('');
    pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var sceneBox = el('div', 'pt2-scene');
    sceneBox.innerHTML = '<svg class="pt2-svg" role="img" xmlns="' + NSV + '" data-ls-text="keep"><title></title><defs></defs><g class="pt2-back"></g><g class="pt2-halls"></g><g class="pt2-front"></g><g class="pt2-labs"></g></svg><canvas class="pt2-sim" aria-hidden="true"></canvas>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), sTitle = svg.querySelector('title'), sDefs = svg.querySelector('defs'), gBack = svg.querySelector('.pt2-back'),
      gHalls = svg.querySelector('.pt2-halls'), gFront = svg.querySelector('.pt2-front'), gLabs = svg.querySelector('.pt2-labs'), cv = sceneBox.querySelector('canvas');
    var layer = K.layer(sceneBox);
    var lines = el('div', 'pt2-lines'), cause = K.cause({ label: 'Why' });
    var acts = el('div', 'pt2-acts');
    acts.innerHTML = '<button type="button" class="pt2-b pt2-send">Send 1,000 people</button><button type="button" class="pt2-b pt2-ind">Make them independent</button><button type="button" class="tk2-link pt2-reset">Start over</button>';
    var bSend = acts.querySelector('.pt2-send'), bInd = acts.querySelector('.pt2-ind'), bReset = acts.querySelector('.pt2-reset');
    lines.appendChild(cause.el); lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var lastSaid = '';
    function say(t){ if(!t || t === lastSaid) return; lastSaid = t; live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    var ref = el('div', 'pt2-ref');
    function nm(k){ var s = S.sc; return { A: s.sA || s.A, nA: s.snA || s.nA, B: s.sB || s.B, nB: s.snB || s.nB }[k]; }
    function leafName(k){ return { AB: nm('A') + ', ' + nm('B'), AnB: nm('A') + ', ' + nm('nB'), nAB: nm('nA') + ', ' + nm('B'), nAnB: nm('nA') + ', ' + nm('nB') }[k].toLowerCase().replace(/^./, function(c){ return c.toUpperCase(); }); }
    var SYM = { AB: 'P(A ∩ B)', AnB: 'P(A ∩ Bᶜ)', nAB: 'P(Aᶜ ∩ B)', nAnB: 'P(Aᶜ ∩ Bᶜ)' };

    /* ---------------------------------------------------- geometry (tab 1: the floor plan) */
    var G = null;
    function layout(){
      var W = sceneBox.clientWidth, H = sceneBox.clientHeight;
      if(!W || !H || !S.sc) return null;
      var g = { W: W, H: H, phone: W < 600, tab: S.tab };
      g.fs = g.phone ? 12 : 13.5;
      if(S.tab === 't'){
        g.top = g.phone ? 34 : 44; g.bot = H - (g.phone ? 12 : 18);
        g.gap = g.phone ? 26 : 34;
        g.Th = (g.bot - g.top) - 3 * g.gap;
        g.labW = clamp(W * (g.phone ? 0.38 : 0.26), g.phone ? 118 : 170, 300);
        g.x0 = g.phone ? 8 : 18; g.x3 = W - g.labW - (g.phone ? 14 : 24);
        var span = g.x3 - g.x0;
        g.x1 = g.x0 + span * (g.phone ? 0.12 : 0.2); g.x2 = g.x0 + span * (g.phone ? 0.53 : 0.58);
      } else {
        g.top = g.phone ? 10 : 16;
        g.venn = !g.phone && W >= 760;
        g.tabR = g.venn ? W * 0.64 : W - (g.phone ? 8 : 16);
        g.l = g.phone ? 8 : 16;
        g.hdW = g.phone ? 74 : 118; g.hdH = g.phone ? 46 : 52; g.totW = g.phone ? 56 : 84; g.totH = g.phone ? 34 : 40;
        g.vH = g.venn ? 0 : (g.phone ? 150 : 170);
        g.gl = g.l + g.hdW; g.gr = g.tabR - g.totW; g.gt = g.top + g.hdH; g.gb = H - (g.phone ? 8 : 16) - g.totH - g.vH;
        g.cw = (g.gr - g.gl) / 2; g.ch = (g.gb - g.gt) / 2;
      }
      return g;
    }
    // the four hall bands at each column, from drawn counts: tab 1's whole layout as a function of the drawn forks
    function bands(c){
      var g = G, k = g.Th / c.N, out = {};
      out.trunk = [g.top + 1.5 * g.gap, g.top + 1.5 * g.gap + g.Th];
      var y = g.top + 0.75 * g.gap; out.A = [y, y + c.A * k]; y = out.A[1] + 1.5 * g.gap; out.nA = [y, y + c.nA * k];
      y = g.top; ['AB', 'AnB', 'nAB', 'nAnB'].forEach(function(L){ out[L] = [y, y + c[L] * k]; y = out[L][1] + g.gap; });
      return out;
    }
    // a ribbon from [a0, a1] at x = xa to [b0, b1] at x = xb, its edges smooth S curves
    function ribbon(xa, a, xb, b){ var m = (xa + xb) / 2; return 'M' + n1(xa) + ' ' + n4(a[0]) + 'C' + n1(m) + ' ' + n4(a[0]) + ' ' + n1(m) + ' ' + n4(b[0]) + ' ' + n1(xb) + ' ' + n4(b[0]) + 'L' + n1(xb) + ' ' + n4(b[1]) + 'C' + n1(m) + ' ' + n4(b[1]) + ' ' + n1(m) + ' ' + n4(a[1]) + ' ' + n1(xa) + ' ' + n4(a[1]) + 'Z'; }

    /* ---------------------------------------------------- the static picture */
    var P = {};
    function drawStatic(){
      var g = G;
      svg.setAttribute('class', 'pt2-svg' + (g.phone ? ' is-ph' : ''));
      var tile = function(id, cls){ return '<pattern id="' + id + '-' + seed + '" patternUnits="userSpaceOnUse" width="14" height="14"><rect class="pt2-pb ' + cls + '" width="14" height="14"/><circle class="pt2-pp ' + cls + '" cx="4" cy="4" r="2.2"/><circle class="pt2-pp ' + cls + '" cx="11" cy="11" r="2.2"/></pattern>'; };
      sDefs.innerHTML = '<pattern id="pt2-floor-' + seed + '" patternUnits="userSpaceOnUse" width="28" height="28"><rect class="pt2-fl0" width="28" height="28"/><path class="pt2-fl1" d="M0 0h28v28H0z"/></pattern>' +
        tile('pt2-crowd', 'is-a') + tile('pt2-crowdB', 'is-b') + tile('pt2-crowdL', 'is-lit') + tile('pt2-crowd0', 'is-o');
      gBack.textContent = ''; gHalls.textContent = ''; gFront.textContent = ''; gLabs.textContent = ''; P = {};
      mk('rect', 'pt2-floor', { x: 0, y: 0, width: g.W, height: g.H, fill: 'url(#pt2-floor-' + seed + ')' }, gBack);
      if(S.tab === 't') staticT(); else staticF();
    }
    function staticT(){
      var g = G;
      P.door = mk('rect', 'pt2-door', { rx: 3 }, gBack);
      P.trunk = mk('path', 'pt2-hall is-all', null, gHalls);
      P.hA = mk('path', 'pt2-hall is-a', null, gHalls); P.hnA = mk('path', 'pt2-hall is-na', null, gHalls);
      P.leaf = {}; LEAF.forEach(function(L){ P.leaf[L] = mk('path', 'pt2-hall is-' + L.toLowerCase(), null, gHalls); });
      P.walls = mk('path', 'pt2-walls', null, gFront);
      P.inT = mk('text', 'pt2-lab is-in', { 'text-anchor': 'start' }, gLabs);
      // branch labels: P(A), P(Aᶜ) after the first fork; P(B | A) and the rest after the second
      P.br = {}; ['A', 'nA', 'AB', 'AnB', 'nAB', 'nAnB'].forEach(function(k){ P.br[k] = mk('text', 'pt2-lab is-br', { 'text-anchor': 'middle' }, gLabs); });
      // the end rooms: a name and the count with its share
      P.room = {}; LEAF.forEach(function(L){ var gg = mk('g', 'pt2-room', null, gLabs);
        P.room[L] = { g: gg, box: mk('rect', 'pt2-rbox', { rx: 8 }, gg), lead: mk('path', 'pt2-rlead', null, gg), t1: mk('text', 'pt2-rt1', null, gg), t2: mk('text', 'pt2-rt2', null, gg) }; });
    }
    function staticF(){
      var g = G;
      P.cells = {}; LEAF.forEach(function(L){ var gg = mk('g', 'pt2-cell', null, gHalls);
        P.cells[L] = { g: gg, room: mk('rect', 'pt2-croom', { rx: 10 }, gg), crowd: mk('rect', 'pt2-crowd', { rx: 6 }, gg), t: mk('text', 'pt2-ct', { 'text-anchor': 'middle' }, gg) }; });
      P.hd = {}; ['A', 'nA', 'B', 'nB'].forEach(function(k){ var gg = mk('g', 'pt2-hd', null, gFront); P.hd[k] = { g: gg, box: mk('rect', 'pt2-hbox', { rx: 9 }, gg), t: mk('text', 'pt2-ht', { 'text-anchor': 'middle' }, gg) }; });
      P.tot = {}; ['A', 'nA', 'B', 'nB', 'N'].forEach(function(k){ P.tot[k] = mk('text', 'pt2-tot', { 'text-anchor': 'middle' }, gFront); });
      P.frame = mk('rect', 'pt2-given', { rx: 12 }, gFront);
      P.pill = mk('g', 'pt2-pill', null, gLabs); P.pillR = mk('rect', null, { height: g.phone ? 26 : 30, rx: g.phone ? 13 : 15 }, P.pill); P.pillT = mk('text', null, { 'text-anchor': 'middle' }, P.pill);
      // the small Venn diagram of the same counts
      P.vg = mk('g', 'pt2-venn', null, gHalls);
      P.vBox = mk('rect', 'pt2-vbox', { rx: 10 }, P.vg); P.vA = mk('circle', 'pt2-vc is-a', null, P.vg); P.vB = mk('circle', 'pt2-vc is-b', null, P.vg);
      P.vLit = mk('path', 'pt2-vlit', null, P.vg); P.vAo = mk('circle', 'pt2-vo is-a', null, P.vg); P.vBo = mk('circle', 'pt2-vo is-b', null, P.vg);
      P.vtA = mk('text', 'pt2-vt is-a', { 'text-anchor': 'middle' }, P.vg); P.vtB = mk('text', 'pt2-vt is-b', { 'text-anchor': 'middle' }, P.vg);
    }

    /* ---------------------------------------------------- one frame of tab 1 */
    function placeRooms(c, B){
      var g = G, fs1 = g.phone ? 11.5 : 13, fs2 = g.phone ? 12.5 : 14.5, h = g.phone ? 38 : 46, gap = g.phone ? 6 : 8, x = g.x3 + (g.phone ? 10 : 16), list = [];
      LEAF.forEach(function(L){ var b = B[L]; list.push({ L: L, want: (b[0] + b[1]) / 2 - h / 2, y: 0 }); });
      // stack them in order, pushed apart, inside the picture
      list.forEach(function(r, i){ r.y = i ? Math.max(r.want, list[i - 1].y + h + gap) : Math.max(r.want, 4); });
      var over = list[3].y + h - (g.H - 4); if(over > 0) for(var i = 3; i >= 0; i--){ list[i].y -= over; if(i && list[i].y < list[i - 1].y + h + gap) over = list[i - 1].y + h + gap - list[i].y; else break; }
      list.forEach(function(r){
        var R = P.room[r.L], b = B[r.L], w = g.W - x - (g.phone ? 4 : 10), cnt = c[r.L], on = S.leaf === r.L;
        at(R.box, { x: x, y: r.y, width: w, height: h });
        R.g.setAttribute('class', 'pt2-room' + (on ? ' is-on' : ''));
        at(R.lead, { d: 'M' + n1(g.x3) + ' ' + n1((b[0] + b[1]) / 2) + 'L' + n1(x) + ' ' + n1(r.y + h / 2) });
        at(R.t1, { x: x + 10, y: r.y + (g.phone ? 15 : 18) }); stx(R.t1, leafName(r.L));
        at(R.t2, { x: x + 10, y: r.y + (g.phone ? 31 : 37) }); stx(R.t2, fmtN(cnt) + ' → ' + P4x(cnt / c.N));
        r.box = [x, r.y, x + w, r.y + h];
      });
      P.roomBoxes = list;
    }
    // the edge of a ribbon (as drawn by ribbon()) at screen x: solve the cubic for t, then read y
    function edgeY(xa, ya, xb, yb, x){
      var m = (xa + xb) / 2, X = function(t){ var u = 1 - t; return xa * u * u * u + 3 * m * u * u * t + 3 * m * u * t * t + xb * t * t * t; };
      if(x <= xa) return ya; if(x >= xb) return yb;
      var lo = 0, hi = 1; for(var i = 0; i < 30; i++){ var mid = (lo + hi) / 2; if(X(mid) < x) lo = mid; else hi = mid; }
      var t = (lo + hi) / 2, u = 1 - t; return ya * (u * u * u + 3 * u * u * t) + yb * (3 * u * t * t + t * t * t);
    }
    /* a branch label: inside its ribbon when the ribbon is tall enough there, otherwise just above (side < 0) or
       below it, clear of the ribbon's edge over the label's whole width (the edge curves, so one point is not enough) */
    function brLabel(t, k, x, R, side){
      var g = G, fs = g.phone ? 12 : 13.5;
      var top = function(xx){ return edgeY(R[0], R[1][0], R[2], R[3][0], xx); }, bot = function(xx){ return edgeY(R[0], R[1][1], R[2], R[3][1], xx); };
      var hw = 0; try{ hw = t.getComputedTextLength() / 2 + 4; }catch(e){ hw = 40; }
      var xs = [x - hw, x - hw / 2, x, x + hw / 2, x + hw];
      var inTop = Math.max.apply(null, xs.map(top)), inBot = Math.min.apply(null, xs.map(bot)), inside = inBot - inTop >= fs + 8;
      var y = inside ? (top(x) + bot(x)) / 2 + fs * 0.36 : side < 0 ? Math.min.apply(null, xs.map(top)) - 5 : Math.max.apply(null, xs.map(bot)) + fs + 2;
      at(t, { x: x, y: y });
      t.setAttribute('class', 'pt2-lab is-br' + (inside ? ' is-in' : ''));
    }
    function paintT(){
      var g = G, c = C(), B = bands(c), xm1 = (g.x0 + g.x1) / 2;
      var tY = B.trunk, k = g.Th / c.N, s1 = tY[0] + c.A * k;
      at(P.door, { x: g.x0 - 4, y: tY[0] - 6, width: 8, height: g.Th + 12 });
      at(P.trunk, { d: 'M' + n1(g.x0) + ' ' + n1(tY[0]) + 'H' + n1(g.x1) + 'V' + n1(tY[1]) + 'H' + n1(g.x0) + 'Z' });
      at(P.hA, { d: ribbon(g.x1, [tY[0], s1], g.x2, B.A) });
      at(P.hnA, { d: ribbon(g.x1, [s1, tY[1]], g.x2, B.nA) });
      var sA = B.A[0] + c.AB * k, snA = B.nA[0] + c.nAB * k;
      at(P.leaf.AB, { d: ribbon(g.x2, [B.A[0], sA], g.x3, B.AB) }); at(P.leaf.AnB, { d: ribbon(g.x2, [sA, B.A[1]], g.x3, B.AnB) });
      at(P.leaf.nAB, { d: ribbon(g.x2, [B.nA[0], snA], g.x3, B.nAB) }); at(P.leaf.nAnB, { d: ribbon(g.x2, [snA, B.nA[1]], g.x3, B.nAnB) });
      LEAF.forEach(function(L){ P.leaf[L].setAttribute('class', 'pt2-hall is-' + L.toLowerCase() + (S.leaf === L ? ' is-on' : S.leaf ? ' is-off' : '')); P.leaf[L].setAttribute('fill', 'url(#pt2-' + ({ AB: 'crowdL', AnB: 'crowd', nAB: 'crowdB', nAnB: 'crowd0' })[L] + '-' + seed + ')'); });
      P.trunk.setAttribute('fill', 'url(#pt2-crowd0-' + seed + ')'); P.hA.setAttribute('fill', 'url(#pt2-crowd-' + seed + ')'); P.hnA.setAttribute('fill', 'url(#pt2-crowd0-' + seed + ')');
      var onA = S.leaf === 'AB' || S.leaf === 'AnB';
      P.hA.setAttribute('class', 'pt2-hall is-a' + (onA ? ' is-on' : ' is-off')); P.hnA.setAttribute('class', 'pt2-hall is-na' + (!onA ? ' is-on' : ' is-off'));
      at(P.walls, { d: 'M' + n1(g.x1) + ' ' + n1(tY[0]) + 'V' + n1(tY[1]) + 'M' + n1(g.x2) + ' ' + n1(B.A[0]) + 'V' + n1(B.A[1]) + 'M' + n1(g.x2) + ' ' + n1(B.nA[0]) + 'V' + n1(B.nA[1]) });
      // everyone's count inside the entrance hall: across it when it fits, else along it
      stx(P.inT, fmtN(c.N) + ' ' + S.sc.pop);
      // kept clear of the first fork's knob: in the larger part of the hall, away from the split
      var iw = twd(P.inT.textContent, g.fs, 900), mx0 = (g.x0 + g.x1) / 2, up = s1 - tY[0] > tY[1] - s1, my0 = up ? (tY[0] + s1 - 30) / 2 : (s1 + 30 + tY[1]) / 2;
      if(iw + 16 < g.x1 - g.x0){ at(P.inT, { x: mx0, y: my0 + g.fs * 0.36, transform: '' }); P.inT.setAttribute('text-anchor', 'middle'); }
      else { at(P.inT, { x: mx0 + g.fs * 0.36, y: my0, transform: 'rotate(-90 ' + n1(mx0 + g.fs * 0.36) + ' ' + n1(my0) + ')' }); P.inT.setAttribute('text-anchor', 'middle'); }
      // branch shares, from the drawn counts
      var xb1 = g.x1 + (g.x2 - g.x1) * (g.phone ? 0.5 : 0.6), xb2 = g.x2 + (g.x3 - g.x2) * 0.6, midB = function(a, b){ return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
      var nmB = function(k, v){ return G.phone ? v : ({ A: nm('A'), nA: nm('nA'), AB: nm('B'), AnB: nm('nB'), nAB: nm('B'), nAnB: nm('nB') })[k] + ' ' + v; };
      stx(P.br.A, nmB('A', P4s(c.A / c.N))); brLabel(P.br.A, 'A', xb1, [g.x1, [tY[0], s1], g.x2, B.A], -1);
      stx(P.br.nA, nmB('nA', P4s(c.nA / c.N))); brLabel(P.br.nA, 'nA', xb1, [g.x1, [s1, tY[1]], g.x2, B.nA], 1);
      stx(P.br.AB, nmB('AB', P4s(c.A ? c.AB / c.A : 0))); brLabel(P.br.AB, 'AB', xb2, [g.x2, [B.A[0], sA], g.x3, B.AB], -1);
      stx(P.br.AnB, nmB('AnB', P4s(c.A ? c.AnB / c.A : 0))); brLabel(P.br.AnB, 'AnB', xb2, [g.x2, [sA, B.A[1]], g.x3, B.AnB], 1);
      stx(P.br.nAB, nmB('nAB', P4s(c.nA ? c.nAB / c.nA : 0))); brLabel(P.br.nAB, 'nAB', xb2, [g.x2, [B.nA[0], snA], g.x3, B.nAB], -1);
      stx(P.br.nAnB, nmB('nAnB', P4s(c.nA ? c.nAnB / c.nA : 0))); brLabel(P.br.nAnB, 'nAnB', xb2, [g.x2, [snA, B.nA[1]], g.x3, B.nAnB], 1);
      // two shares in the same gap (the A hall's lower branch and the other hall's upper one) step apart sideways
      var yA = +P.br.AnB.getAttribute('y'), yN = +P.br.nAB.getAttribute('y'), fsb = g.phone ? 12 : 13.5;
      if(Math.abs(yA - yN) < fsb + 10){ var wa = twd(P.br.AnB.textContent, fsb, 900), wb = twd(P.br.nAB.textContent, fsb, 900), dx = (wa + wb) / 4 + 6;
        at(P.br.AnB, { x: xb2 - dx }); at(P.br.nAB, { x: xb2 + dx }); }
      placeRooms(c, B);
      return { c: c, B: B, s1: s1, sA: sA, snA: snA };
    }
    // a share as printed on a branch: two places, or three when it needs them (0.333 for a die, 0.045)
    function P4s(p){ var a = M.round(p, 2), b = M.round(p, 3); return Math.abs(p - a) < 5e-5 ? M.fixed(p, 2) : Math.abs(p - b) < 5e-5 ? M.fixed(p, 3) : M.fixed(p, 4); }

    /* ---------------------------------------------------- one frame of tab 2 */
    var CELLRC = { AB: [0, 0], AnB: [0, 1], nAB: [1, 0], nAnB: [1, 1] };
    function inGiven(L, gv){ return gv === 'all' || (gv === 'A' && CELLRC[L][0] === 0) || (gv === 'nA' && CELLRC[L][0] === 1) || (gv === 'B' && CELLRC[L][1] === 0) || (gv === 'nB' && CELLRC[L][1] === 1); }
    function paintF(){
      var g = G, c = C(), f = Dr.f2, pad = g.phone ? 6 : 9, fsT = g.phone ? 14 : 17;
      LEAF.forEach(function(L){
        var rc = CELLRC[L], x = g.gl + rc[1] * g.cw, y = g.gt + rc[0] * g.ch, R = P.cells[L], on = L === S.cell, inn = inGiven(L, S.given);
        at(R.room, { x: x + 3, y: y + 3, width: g.cw - 6, height: g.ch - 6 });
        // the crowd fills the room by its share of the given line's total (the line it belongs to, the same way), so the
      // lit room over the given line is the probability; a change of given slides between the two shares
      var hMax = g.ch - 6 - 2 * pad - (fsT + 10), sh = function(gv){ var tot = gv === 'all' ? c.N : gv === 'A' || gv === 'nA' ? (rc[0] ? c.nA : c.A) : (rc[1] ? c.nB : c.B); return tot ? c[L] / tot : 0; };
      var hh = Math.max(0, hMax * (sh(S.pGiven || S.given) + (sh(S.given) - sh(S.pGiven || S.given)) * f));
        at(R.crowd, { x: x + 3 + pad, y: y + g.ch - 3 - pad - hh, width: g.cw - 6 - 2 * pad, height: hh, fill: 'url(#pt2-' + (on ? 'crowdL' : rc[0] === 0 ? 'crowd' : 'crowd0') + '-' + seed + ')' });
        at(R.t, { x: x + g.cw / 2, y: y + 3 + pad + fsT });
        stx(R.t, fmtN(c[L]));
        // the given line stays bright; the rest dims (the fade f runs 0 to 1 on a change)
        var wasIn = inGiven(L, S.pGiven || S.given), op = inn ? (wasIn ? 1 : 0.28 + 0.72 * f) : (wasIn ? 1 - 0.72 * f : 0.28);
        R.g.style.opacity = op.toFixed(3);
        R.g.setAttribute('class', 'pt2-cell' + (on ? ' is-on' : ''));
      });
      var hd = { A: [g.l, g.gt, g.hdW - 6, g.ch], nA: [g.l, g.gt + g.ch, g.hdW - 6, g.ch], B: [g.gl, g.top, g.cw, g.hdH - 6], nB: [g.gl + g.cw, g.top, g.cw, g.hdH - 6] };
      ['A', 'nA', 'B', 'nB'].forEach(function(k){ var b = hd[k], H = P.hd[k], on = S.given === k;
        at(H.box, { x: b[0] + 3, y: b[1] + 3, width: b[2] - 6, height: b[3] - 6 }); H.g.setAttribute('class', 'pt2-hd is-' + k.toLowerCase() + (on ? ' is-on' : ''));
        var t = nm(k), fs = g.phone ? 11.5 : 13.5, maxW = b[2] - 14, words = t.split(' '), l1 = t, l2 = '';
        if(twd(t, fs, 900) > maxW && words.length > 1){ for(var i = words.length - 1; i > 0; i--){ l1 = words.slice(0, i).join(' '); l2 = words.slice(i).join(' '); if(twd(l1, fs, 900) <= maxW) break; } }
        H.t.innerHTML = ''; var y0 = b[1] + b[3] / 2 + (l2 ? -2 : fs * 0.36);
        var s1 = mk('tspan', null, { x: b[0] + b[2] / 2, y: y0 }, H.t); s1.textContent = l1;
        if(l2){ var s2 = mk('tspan', null, { x: b[0] + b[2] / 2, y: y0 + fs + 1 }, H.t); s2.textContent = l2; }
        H.box.__b = b; });
      var fsTot = g.phone ? 12 : 13.5;
      at(P.tot.A, { x: g.gr + g.totW / 2, y: g.gt + g.ch / 2 + 5 }); stx(P.tot.A, fmtN(c.A));
      at(P.tot.nA, { x: g.gr + g.totW / 2, y: g.gt + 1.5 * g.ch + 5 }); stx(P.tot.nA, fmtN(c.nA));
      at(P.tot.B, { x: g.gl + g.cw / 2, y: g.gb + g.totH / 2 + 6 }); stx(P.tot.B, fmtN(c.B));
      at(P.tot.nB, { x: g.gl + 1.5 * g.cw, y: g.gb + g.totH / 2 + 6 }); stx(P.tot.nB, fmtN(c.nB));
      at(P.tot.N, { x: g.gr + g.totW / 2, y: g.gb + g.totH / 2 + 6 }); stx(P.tot.N, fmtN(c.N)); void fsTot;
      // the frame round the given line (everyone: round the whole table)
      var fr = S.given === 'all' ? [g.gl, g.gt, 2 * g.cw, 2 * g.ch] : S.given === 'A' ? [g.gl, g.gt, 2 * g.cw, g.ch] : S.given === 'nA' ? [g.gl, g.gt + g.ch, 2 * g.cw, g.ch] : S.given === 'B' ? [g.gl, g.gt, g.cw, 2 * g.ch] : [g.gl + g.cw, g.gt, g.cw, 2 * g.ch];
      at(P.frame, { x: fr[0], y: fr[1], width: fr[2], height: fr[3] }); P.frame.style.opacity = (0.25 + 0.75 * f).toFixed(3);
      // the probability, shown once the picture has settled on the new given line
      var den = S.given === 'all' ? c.N : c[S.given], num = c[S.cell], pTxt = 'P = ' + fmtN(num) + ' / ' + fmtN(den) + ' = ' + P4x(den ? num / den : 0);
      var fs = g.phone ? 12.5 : 14, pw = twd(pTxt, fs, 900) + (g.phone ? 18 : 24), ph = g.phone ? 26 : 30, rc0 = CELLRC[S.cell];
      var cx = g.gl + (rc0[1] + 0.5) * g.cw, cy = g.gt + (rc0[0] + 0.5) * g.ch + (g.phone ? 10 : 14);
      cx = clamp(cx, g.l + pw / 2, g.gr - pw / 2 - 2);
      at(P.pillR, { x: cx - pw / 2, y: cy - ph / 2, width: pw }); at(P.pillT, { x: cx, y: cy + (g.phone ? 4.5 : 5) }); stx(P.pillT, pTxt);
      P.pill.style.opacity = f >= 0.999 ? '' : '0';
      // the Venn diagram: circle areas are the shares of everyone, the overlap is A ∩ B
      var vx, vy, vw, vh;
      if(g.venn){ vx = g.tabR + 16; vy = g.gt; vw = g.W - vx - 16; vh = g.gb - g.gt; } else { vx = g.l; vy = g.gb + g.totH + 8; vw = g.W - 2 * g.l; vh = g.vH - 8; }
      at(P.vBox, { x: vx, y: vy, width: vw, height: vh });
      var v = PT.venn(c.A / c.N, c.B / c.N, c.AB / c.N, { w: vw, h: vh - (g.phone ? 26 : 30) }), cyV = vy + (vh + (g.phone ? 18 : 22)) / 2;
      var mid = vx + vw / 2, xa = mid - v.d / 2 - (v.rA - v.rB) / 4, xb = xa + v.d;
      at(P.vA, { cx: xa, cy: cyV, r: Math.max(0.5, v.rA) }); at(P.vB, { cx: xb, cy: cyV, r: Math.max(0.5, v.rB) });
      at(P.vAo, { cx: xa, cy: cyV, r: Math.max(0.5, v.rA) }); at(P.vBo, { cx: xb, cy: cyV, r: Math.max(0.5, v.rB) });
      at(P.vtA, { x: xa - Math.min(v.rA * 0.4, 20), y: vy + (g.phone ? 17 : 20) }); stx(P.vtA, 'A: ' + nm('A'));
      at(P.vtB, { x: xb + Math.min(v.rB * 0.4, 20), y: vy + (g.phone ? 17 : 20) }); stx(P.vtB, 'B: ' + nm('B'));
      // the Venn names sit in the box's top row, left and right halves
      var wa = twd(P.vtA.textContent, g.phone ? 11.5 : 12.5, 900), wb = twd(P.vtB.textContent, g.phone ? 11.5 : 12.5, 900);
      at(P.vtA, { x: clamp(xa, vx + 8 + wa / 2, mid - 6 - wa / 2) }); at(P.vtB, { x: clamp(xb, mid + 6 + wb / 2, vx + vw - 8 - wb / 2) });
      if(wa + wb + 40 > vw){ P.vtA.textContent = 'A'; P.vtB.textContent = 'B'; at(P.vtA, { x: vx + 16 }); at(P.vtB, { x: vx + vw - 16 }); }
      P.vLit.setAttribute('d', vennLit(xa, xb, cyV, v.rA, v.rB, S.cell));
      return { c: c, num: num, den: den, p: den ? num / den : 0 };
    }
    // the region of the Venn diagram for a cell (an even-odd fill of the circles and the box)
    function vennLit(xa, xb, cy, ra, rb, L){
      function circ(x, r){ return 'M' + n1(x - r) + ' ' + n1(cy) + 'a' + n1(r) + ' ' + n1(r) + ' 0 1 0 ' + n1(2 * r) + ' 0a' + n1(r) + ' ' + n1(r) + ' 0 1 0 ' + n1(-2 * r) + ' 0Z'; }
      var bx = P.vBox, rect = 'M' + bx.getAttribute('x') + ' ' + bx.getAttribute('y') + 'h' + bx.getAttribute('width') + 'v' + bx.getAttribute('height') + 'h-' + bx.getAttribute('width') + 'Z';
      if(L === 'AB'){ P.vLit.setAttribute('clip-path', 'url(#pt2-cA-' + seed + ')'); ensureClip(xa, cy, ra); return circ(xb, rb); }
      P.vLit.removeAttribute('clip-path');
      if(L === 'AnB') return circ(xa, ra) + circ(xb, rb).replace(/^M/, 'M');
      if(L === 'nAB') return circ(xb, rb) + circ(xa, ra);
      return rect + circ(xa, ra) + circ(xb, rb);
    }
    function ensureClip(x, cy, r){
      var id = 'pt2-cA-' + seed, c = sDefs.querySelector('#' + id);
      if(!c){ c = mk('clipPath', null, { id: id }, sDefs); mk('circle', null, null, c); }
      at(c.firstChild, { cx: x, cy: cy, r: Math.max(0.5, r) });
    }

    /* ---------------------------------------------------- the words and the cause line, from what is drawn */
    var settledKey = '';
    function words(d){
      var parts, title, ph = G.phone, sc = S.sc;
      if(S.tab === 't'){
        var c = d.c, L = S.leaf, first = L === 'AB' || L === 'AnB' ? 'A' : 'nA', fA = c[first], cnt = c[L];
        var w1 = first === 'A' ? sc.Ap || nm('A') : sc.nAp || nm('nA'), w2 = (L === 'AB' || L === 'nAB') ? sc.Bp || nm('B') : sc.nBp || nm('nB');
        if(S.sim && S.sim.done){ var e = S.sim.leaf[L]; parts = [{ t: 'sent ' + fmtN(S.sim.n), role: 'all' }, { t: fmtN(e) + ' ended here', role: 'leaf' }, { t: 'share ' + M.fixed(e / S.sim.n, 3) + (ph ? '' : ' (exact ' + P4x(cnt / c.N) + ')'), role: 'p' }]; }
        else if(ph) parts = [{ t: fmtN(fA) + ' ' + w1, role: first === 'A' ? 'a' : 'na' }, { t: fmtN(cnt) + ' ' + w2, role: 'leaf' }, { t: 'P = ' + P4x(cnt / c.N), role: 'p' }];
        else parts = [{ t: fmtN(fA) + ' of ' + fmtN(c.N) + ' ' + w1, role: first === 'A' ? 'a' : 'na' }, { t: fmtN(cnt) + ' of those ' + w2, role: 'leaf' }, { t: SYM[L] + ' = ' + P4x(cnt / c.N), role: 'p' }];
        title = 'Floor plan: ' + fmtN(c.N) + ' ' + sc.pop + ' split by ' + nm('A').toLowerCase() + ', then by ' + nm('B').toLowerCase() + '. ' + LEAF.map(function(k){ return leafName(k) + ': ' + fmtN(c[k]); }).join('; ') + '.';
      } else {
        var cc = d.c, gv = S.given, gName = gv === 'all' ? 'everyone' : (gv === 'A' ? sc.Ap : gv === 'nA' ? sc.nAp : gv === 'B' ? sc.Bp : sc.nBp) || nm(gv);
        var cellW = (S.cell === 'AB' || S.cell === 'AnB') ? sc.Ap || nm('A') : sc.nAp || nm('nA');
        if(gv === 'A' || gv === 'nA') cellW = (S.cell === 'AB' || S.cell === 'nAB') ? sc.Bp || nm('B') : sc.nBp || nm('nB');
        if(gv === 'all') cellW = leafName(S.cell).toLowerCase();
        var sym = gv === 'all' ? SYM[S.cell] : 'P(' + evSym(S.cell, gv) + ' | ' + ({ A: 'A', nA: 'Aᶜ', B: 'B', nB: 'Bᶜ' })[gv] + ')';
        if(Dr.f2 < 0.999) parts = [{ t: '…', role: 'all' }];
        else if(ph) parts = [{ t: fmtN(d.den) + ' ' + gName, role: 'given' }, { t: fmtN(d.num) + ' ' + cellW, role: 'leaf' }, { t: 'P = ' + P4x(d.p), role: 'p' }];
        else parts = [{ t: fmtN(d.den) + ' ' + gName, role: 'given' }, { t: fmtN(d.num) + ' of them ' + cellW, role: 'leaf' }, { t: sym + ' = ' + P4x(d.p), role: 'p' }];
        title = 'Two way table of ' + fmtN(cc.N) + ' ' + sc.pop + '. ' + LEAF.map(function(k){ return leafName(k) + ': ' + fmtN(cc[k]); }).join('; ') + '. Given ' + gName + ': ' + fmtN(d.num) + ' of ' + fmtN(d.den) + ', ' + P4x(d.p) + '.';
      }
      stx(sTitle, title);
      var key = JSON.stringify(parts) + S.pre;
      if(S.take && !busy()){ cause.take(S.take); say(S.take); S.take = null; settledKey = key; return; }
      if(cause.el.classList.contains('is-take') && !busy() && key === settledKey) return;
      settledKey = key;
      cause.set(parts, S.pre);
      if(!busy()) say(cause.text());
    }
    // the event part of a conditional: the cell's other event (given B, the cell AB asks about A)
    function evSym(L, gv){ var rc = CELLRC[L]; if(gv === 'A' || gv === 'nA') return rc[1] === 0 ? 'B' : 'Bᶜ'; return rc[0] === 0 ? 'A' : 'Aᶜ'; }

    /* ---------------------------------------------------- animation */
    var raf = 0;
    function busy(){ for(var k in TW) return true; return !!(S.sim && !S.sim.done); }
    function tween(k, to, dur, ease){
      if(calm() || !dur){ Dr[k] = to; delete TW[k]; return; }
      TW[k] = { a: Dr[k], b: to, t0: now(), dur: dur, ease: ease || easeIO };
    }
    function kick(){ if(!raf && busy()) raf = requestAnimationFrame(frame); }
    function frame(){
      raf = 0;
      if(S.mode2 !== 'explore' || !G) return;
      var t = now();
      for(var k in TW){ var w = TW[k], q = w.dur > 0 ? clamp((t - w.t0) / w.dur, 0, 1) : 1; Dr[k] = w.a + (w.b - w.a) * w.ease(q); if(q >= 1){ Dr[k] = w.b; delete TW[k]; } }
      if(S.sim && !S.sim.done) simStep(t);
      paint();
      if(busy()) kick(); else settled();
    }
    function go(){ if(busy()){ if(cause.el.classList.contains('is-take')) settledKey = ''; kick(); } else { paint(); settled(); } }
    function finish(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } for(var k in TW){ Dr[k] = TW[k].b; delete TW[k]; } if(S.sim && !S.sim.done) simStop(); S.pGiven = null; }
    function settled(){ S.pGiven = null; paint(); refHtml(); }
    function paint(){
      if(!G) return null;
      var d = S.tab === 't' ? paintT() : paintF();
      placeKnobs(); words(d);
      return d;
    }
    function fade(){ sceneBox.classList.remove('is-fade'); void sceneBox.offsetWidth; sceneBox.classList.add('is-fade'); }
    function scrollIn(){ var r = sceneBox.getBoundingClientRect(); if(r.top < 0 || r.bottom > (window.innerHeight || 800)) try{ sceneBox.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }catch(e){} }

    /* ---------------------------------------------------- the fork knobs (tab 1): a drag moves each split by the finger's
       travel (a narrow hall still gets a fine control), whole steps of 0.01 */
    function forkKnob(key, label, get, set, where, len){
      var anchor = null;
      var o = { key: key, label: label, value: 0.5, min: 0.01, max: 0.99, step: 0.01, chip: false,
        at: function(){ return G && S.tab === 't' ? where() : null; },
        pick: function(x, y, v){ if(!G) return null; if(!anchor){ anchor = { y: y, v: v }; return v; } return clamp(M.round(anchor.v + (y - anchor.y) / Math.max(len(), 140), 2), 0.01, 0.99); },
        dir: function(){ return 90; },
        valuetext: function(v){ return label + ' ' + P4s(v); },
        onStart: function(){ hideCue(true); anchor = null; simClear(); },
        onInput: function(v){ set(v); tourDid('drag'); },
        onEnd: function(){ anchor = null; endFork(); } };
      var h = K.handle(layer, o); h.el.classList.add('pt2-knob');
      return h;
    }
    var fromPos = null;
    var kA = forkKnob('apstat-probability-trees', 'P(A), the share who go one way at the first fork:', function(){ return S.pA; }, function(v){ S.pA = v; tween('pA', v, kA.dragging() ? 0 : 240, easeOut); S.pre = ''; go(); },
      function(){ var c = C(), B = bands(c); return [G.x1, B.trunk[0] + c.A * G.Th / c.N]; }, function(){ return G.Th; });
    var k1 = forkKnob('apstat-probability-trees-1', 'P(B | A), the share of the A hall who go one way at its fork:', function(){ return S.q1; }, function(v){ S.q1 = v; tween('q1', v, k1.dragging() ? 0 : 240, easeOut); S.pre = ''; go(); },
      function(){ var c = C(), B = bands(c); return [G.x2, B.A[0] + c.AB * G.Th / c.N]; }, function(){ var c = C(); return c.A * G.Th / c.N; });
    var k2 = forkKnob('apstat-probability-trees-2', 'P(B | not A), the share of the other hall who go one way at its fork:', function(){ return S.q2; }, function(v){ S.q2 = v; tween('q2', v, k2.dragging() ? 0 : 240, easeOut); S.pre = ''; go(); },
      function(){ var c = C(), B = bands(c); return [G.x2, B.nA[0] + c.nAB * G.Th / c.N]; }, function(){ var c = C(); return c.nA * G.Th / c.N; });
    kA.knob.addEventListener('pointerdown', function(){ fromPos = Cset(); }, true);
    function placeKnobs(){ [kA, k1, k2].forEach(function(h){ h.hide(S.tab !== 't'); h.place(); }); placeTaps(); if(cue.active()) cue.place(); }
    function endFork(){
      var c = Cset();
      if(S.sc.id === 'screening' && c.nAB > c.AB && !S.took.most){ S.took.most = 1; S.take = (E.takeaways || {}).most || 'Most positives come from the many people who do not have it.'; }
      if(S.take && !busy()){ paint(); settled(); }
    }
    function syncKnobs(){ kA.value(S.pA); k1.value(S.q1); k2.value(S.q2); }

    /* ---------------------------------------------------- taps: an end room (tab 1); a header or a room (tab 2) */
    var taps = el('div', 'pt2-taps'); layer.el.appendChild(taps);
    var tapEls = {};
    function tapBtn(id, label){ var b = el('button', 'pt2-tap'); b.type = 'button'; b.setAttribute('aria-label', label); b.setAttribute('data-id', id); taps.appendChild(b); tapEls[id] = b; return b; }
    LEAF.forEach(function(L){ tapBtn('leaf-' + L, ''); tapBtn('cell-' + L, ''); });
    ['A', 'nA', 'B', 'nB', 'all'].forEach(function(k){ tapBtn('hd-' + k, ''); });
    taps.addEventListener('click', function(e){
      var b = e.target.closest('.pt2-tap'); if(!b) return; hideCue(true);
      var id = b.getAttribute('data-id'), part = id.split('-');
      if(part[0] === 'leaf'){ S.leaf = part[1]; simKeep(); S.pre = ''; paint(); settled(); tourDid('leaf'); }
      else if(part[0] === 'cell') pickCell(part[1]);
      else setGiven(part[1]);
    });
    function placeTaps(){
      var k = layer.scale(), g = G, place = function(b, box, show){ b.hidden = !show; if(!show) return; b.style.left = box[0] * k + 'px'; b.style.top = box[1] * k + 'px'; b.style.width = (box[2] - box[0]) * k + 'px'; b.style.height = (box[3] - box[1]) * k + 'px'; };
      LEAF.forEach(function(L){
        var rb = S.tab === 't' && P.roomBoxes ? P.roomBoxes.filter(function(r){ return r.L === L; })[0] : null;
        place(tapEls['leaf-' + L], rb ? rb.box : [0, 0, 0, 0], !!rb);
        tapEls['leaf-' + L].setAttribute('aria-label', rb ? leafName(L) + ': ' + fmtN(C()[L]) + ', tap to follow this path' : '');
        tapEls['leaf-' + L].setAttribute('aria-pressed', String(S.leaf === L));
        var rc = CELLRC[L];
        place(tapEls['cell-' + L], g && S.tab === 'f' ? [g.gl + rc[1] * g.cw, g.gt + rc[0] * g.ch, g.gl + (rc[1] + 1) * g.cw, g.gt + (rc[0] + 1) * g.ch] : [0, 0, 0, 0], S.tab === 'f');
        tapEls['cell-' + L].setAttribute('aria-label', leafName(L) + ': ' + fmtN(C()[L]) + ' (ask about this room)');
        tapEls['cell-' + L].setAttribute('aria-pressed', String(S.cell === L));
      });
      ['A', 'nA', 'B', 'nB'].forEach(function(h){ var bx = S.tab === 'f' && P.hd && P.hd[h] && P.hd[h].box.__b;
        place(tapEls['hd-' + h], bx ? [bx[0], bx[1], bx[0] + bx[2], bx[1] + bx[3]] : [0, 0, 0, 0], !!bx);
        tapEls['hd-' + h].setAttribute('aria-label', 'Given: ' + (S.sc ? nm(h) : '') + ' (count only this ' + (h === 'A' || h === 'nA' ? 'row' : 'column') + ')');
        tapEls['hd-' + h].setAttribute('aria-pressed', String(S.given === h)); });
      place(tapEls['hd-all'], g && S.tab === 'f' ? [g.gr, g.gb, g.gr + g.totW, g.gb + g.totH] : [0, 0, 0, 0], S.tab === 'f');
      tapEls['hd-all'].setAttribute('aria-label', 'Given: everyone (no condition)'); tapEls['hd-all'].setAttribute('aria-pressed', String(S.given === 'all'));
    }
    function setGiven(gv){
      if(gv === S.given) return;
      S.pGiven = S.given; S.given = gv; S.pre = '';
      if(!inGiven(S.cell, gv)){ var rc = CELLRC[S.cell]; S.cell = gv === 'A' ? (rc[1] ? 'AnB' : 'AB') : gv === 'nA' ? (rc[1] ? 'nAnB' : 'nAB') : gv === 'B' ? (rc[0] ? 'nAB' : 'AB') : (rc[0] ? 'nAnB' : 'AnB'); }
      Dr.f2 = 0; tween('f2', 1, 340); if(calm()){ Dr.f2 = 1; fade(); }
      flipTake(); tourDid('given'); go();
    }
    function pickCell(L){
      if(L === S.cell) return;
      // a room outside the given line moves the given line to the one holding it (same direction)
      var gv = S.given;
      if(!inGiven(L, gv)){ var rc = CELLRC[L]; gv = gv === 'A' || gv === 'nA' ? (rc[0] ? 'nA' : 'A') : (rc[1] ? 'nB' : 'B'); }
      S.cell = L;
      if(gv !== S.given){ S.pGiven = S.given; S.given = gv; }
      Dr.f2 = 0; tween('f2', 1, 340); if(calm()){ Dr.f2 = 1; fade(); }
      flipTake(); go();
    }
    function flipTake(){
      var c = Cset();
      if(S.given === 'A' && S.cell === 'AB' && !S.took['flip' + S.sc.id]){ S.took['flip' + S.sc.id] = 1; S.take = 'P(B | A) = ' + P4x(c.AB / c.A) + ' counts only A; P(A | B) = ' + P4x(c.AB / c.B) + ' counts only B.'; }
    }

    /* ---------------------------------------------------- Send 1,000 people (a simulation; tab 1) */
    var ctx2 = cv.getContext && cv.getContext('2d');
    bSend.addEventListener('click', function(){ hideCue(true); scrollIn(); simStart(); tourDid('send'); });
    function simStart(){
      finish();
      var n = 1000, r = M.rng ? M.rng(Math.floor(Math.random() * 1e9)) : Math.random, ppl = [], leaf = { AB: 0, AnB: 0, nAB: 0, nAnB: 0 };
      for(var i = 0; i < n; i++){ var a = r() < S.pA, b = r() < (a ? S.q1 : S.q2), L = a ? (b ? 'AB' : 'AnB') : (b ? 'nAB' : 'nAnB'); ppl.push({ L: L, t0: i * (2300 / n), u: r(), v: r() }); }
      S.sim = { n: n, ppl: ppl, leaf: leaf, got: { AB: 0, AnB: 0, nAB: 0, nAnB: 0 }, t0: now(), done: false };
      LEAF.forEach(function(L){ ppl.forEach(function(p){ if(p.L === L) leaf[L]++; }); });
      if(calm()){ S.sim.done = true; S.sim.got = leaf; simTake(); paint(); settled(); return; }
      sizeCanvas(); kick();
    }
    function sizeCanvas(){ var dpr = window.devicePixelRatio || 1; cv.width = Math.round(G.W * dpr); cv.height = Math.round(G.H * dpr); cv.style.width = G.W + 'px'; cv.style.height = G.H + 'px'; if(ctx2) ctx2.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function pathPt(p, t){
      // where one walker is at time t along its halls (0 to 1): the trunk, the first hall, its end hall
      var g = G, c = C(), B = bands(c), k = g.Th / c.N, a = p.L === 'AB' || p.L === 'AnB', s1 = B.trunk[0] + c.A * k;
      var band1 = a ? [B.trunk[0], s1] : [s1, B.trunk[1]], band2 = a ? B.A : B.nA, sp = a ? B.A[0] + c.AB * k : B.nA[0] + c.nAB * k;
      var b2 = (p.L === 'AB' || p.L === 'nAB') ? [band2[0], sp] : [sp, band2[1]], b3 = B[p.L];
      var lerp = function(A, Bb, s){ return A + (Bb - A) * s; }, sm = function(s){ return s * s * (3 - 2 * s); };
      var x, y, u = 0.15 + 0.7 * p.u;
      if(t < 0.25){ var s = t / 0.25; x = lerp(g.x0, g.x1, s); y = lerp(band1[0], band1[1], u); }
      else if(t < 0.6){ var s2 = (t - 0.25) / 0.35, e = sm(s2); x = lerp(g.x1, g.x2, s2); y = lerp(lerp(band1[0], band2[0], e), lerp(band1[1], band2[1], e), u); }
      else { var s3 = (t - 0.6) / 0.4, e3 = sm(s3), uu = 0.15 + 0.7 * p.v; x = lerp(g.x2, g.x3, s3); y = lerp(lerp(b2[0], b3[0], e3), lerp(b2[1], b3[1], e3), lerp(u, uu, s3)); }
      return [x, y];
    }
    function simStep(t){
      var sim = S.sim, el0 = t - sim.t0, dur = 1300, live = 0;
      if(!ctx2) { sim.done = true; return; }
      ctx2.clearRect(0, 0, G.W, G.H);
      sim.got = { AB: 0, AnB: 0, nAB: 0, nAnB: 0 };
      var css = getComputedStyle(sceneBox), col = { AB: css.getPropertyValue('--pt-ab').trim() || '#7a3', AnB: css.getPropertyValue('--pt-a').trim() || '#06c', nAB: css.getPropertyValue('--pt-b').trim() || '#d60', nAnB: css.getPropertyValue('--pt-o').trim() || '#666' };
      for(var i = 0; i < sim.ppl.length; i++){
        var p = sim.ppl[i], s = (el0 - p.t0) / dur;
        if(s < 0) continue;
        if(s >= 1){ sim.got[p.L]++; continue; }
        live++;
        var q = pathPt(p, s); ctx2.fillStyle = col[p.L]; ctx2.beginPath(); ctx2.arc(q[0], q[1], G.phone ? 2.2 : 2.8, 0, 6.2832); ctx2.fill();
      }
      if(el0 > sim.ppl[sim.ppl.length - 1].t0 + dur){ sim.done = true; ctx2.clearRect(0, 0, G.W, G.H); simTake(); }
    }
    function simTake(){ var c = Cset(), L = S.leaf, e = S.sim.leaf[L]; S.take = 'Sent 1,000: ' + e + ' ended in this room, a share of ' + M.fixed(e / 1000, 3) + '; the exact probability is ' + P4x(c[L] / c.N) + '.'; }
    function simStop(){ if(S.sim){ S.sim.done = true; } if(ctx2) ctx2.clearRect(0, 0, cv.width, cv.height); }
    function simClear(){ if(S.sim){ simStop(); S.sim = null; } }
    function simKeep(){ if(S.sim && S.sim.done) simTake(); }

    /* ---------------------------------------------------- independent, Start over, the scene, the tab */
    bInd.addEventListener('click', function(){ hideCue(true); simClear(); S.q2 = S.q1; k2.value(S.q2); tween('q2', S.q2, 600); S.pre = '';
      S.take = 'Independent: P(B | A) = P(B | Aᶜ) = ' + P4s(S.q1) + ', so knowing A does not change the chance of B.'; if(calm()) fade(); scrollIn(); go(); });
    bReset.addEventListener('click', function(){ hideCue(true); scrollIn(); startOver(); });
    function startOver(){
      var c = S.sc; simClear(); S.take = null; S.pre = '';
      S.pA = c.pA; S.q1 = c.pBgA; S.q2 = c.pBgNA; S.leaf = 'AB'; syncKnobs();
      tween('pA', S.pA, 600); tween('q1', S.q1, 600); tween('q2', S.q2, 600);
      if(S.tab === 'f' && (S.given !== 'B' || S.cell !== 'AB')){ S.pGiven = S.given; S.given = 'B'; S.cell = 'AB'; Dr.f2 = 0; tween('f2', 1, 340); }
      if(calm()) fade();
      go();
    }
    pick.addEventListener('change', function(){ hideCue(true); setSc(pick.value, true); });
    function setSc(idv, doFade){
      var c = scs.filter(function(s){ return s.id === idv; })[0] || scs[0];
      finish(); simClear();
      S.sc = c; pick.value = c.id; S.pA = c.pA; S.q1 = c.pBgA; S.q2 = c.pBgNA; S.leaf = 'AB'; S.given = 'B'; S.cell = 'AB'; S.take = null;
      Dr.pA = S.pA; Dr.q1 = S.q1; Dr.q2 = S.q2; Dr.f2 = 1; syncKnobs();
      if(doFade) fade();
      G = null; relayout(true); refHtml();
    }
    function setTab(v){
      if(v === S.tab && G && S.tabSet) return;
      S.tabSet = 1;
      finish(); simClear(); S.take = null; S.pre = '';
      S.tab = v; tabs.value(v);
      head.purpose(((E.purpose || {})[v]) || (v === 't' ? 'Multiply along the branches to reach one room' : 'Given: count only that row or column'));
      bSend.hidden = bInd.hidden = v !== 't';
      sceneBox.setAttribute('data-tab', v);
      fade(); G = null; relayout(true); refHtml(); tourDid('tab');
      if(cue.active()) cue.hide(false);
      setTimeout(cueShow, 60);
    }

    /* ---------------------------------------------------- the first visit cue and "Show me how" */
    var cueO = { key: 'apstat-probability-trees', text: 'Drag the fork', side: 'right',
      // beside the first fork's knob; on a phone below it, over the big hall (beside it the cue covered a share)
      at: function(){ if(!G || S.tab !== 't') return [0, 0]; var c = C(), B = bands(c), y = B.trunk[0] + c.A * G.Th / c.N; cueO.side = G.phone ? 'below' : 'right'; var b = layer.el.querySelector('.tk2-cue'); if(b) b.className = 'tk2-cue is-' + cueO.side; return G.phone ? [G.x1 + 30, y + 26] : [G.x1 + 22, y]; } };
    var cue = K.cue(layer, cueO);
    function hideCue(used){ if(used) S.touched = true; if(cue.active()) cue.hide(used); }
    var tour = K.tour({ key: 'apstat-probability-trees', label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag a fork’s knob: it splits the people walking through. Hall widths are head counts.', target: function(){ return S.tab === 't' ? kA.knob : tabs.el; } },
      { id: 'leaf', text: 'Tap an end room to follow its path: its share of everyone is the probability of both events, P(A) times P(B | A).', target: function(){ return S.tab === 't' ? tapEls['leaf-AB'] : tabs.el; } },
      { id: 'tab', text: 'Flip the question: tap a column or a row and count only those people. That is what “given” means.', target: function(){ return tabs.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode2 !== 'explore') return; hideCue(false); tour.start(true); }
    stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End)/.test(e.key)) hideCue(true); }, true);

    /* ---------------------------------------------------- layout */
    function relayout(force){
      var g = layout(); if(!g) return;
      var key = g.W + 'x' + g.H + ':' + S.sc.id + ':' + S.tab;
      if(!force && G && key === G.key) return;
      g.key = key; G = g;
      stage.classList.toggle('pt2-xs', g.phone);
      svg.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H); svg.setAttribute('width', g.W); svg.setAttribute('height', g.H);
      drawStatic(); settledKey = ''; sizeCanvas();
      paint();
      if(busy()) kick();
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ sceneBox.style.height = ''; return; }
      var top = sceneBox.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      var below = vw < 600 ? (cause.el.offsetHeight || 70) + 12 : lines.offsetHeight || 120;
      var hh = Math.round(vh - (vw < 600 ? top : Math.min(top, vh * 0.34)) - below - 16);
      sceneBox.style.height = clamp(hh, vw < 600 ? (vh < 700 ? 320 : 380) : 440, vw < 600 ? 640 : Math.min(800, Math.round(vw * 0.75))) + 'px';
    }
    var roT = 0;
    function onResize(){ clearTimeout(roT); roT = setTimeout(function(){ fitHeight(); relayout(); }, 40); }
    try{ if(window.ResizeObserver) new ResizeObserver(function(){ relayout(); }).observe(sceneBox); }catch(e){}
    window.addEventListener('resize', onResize);

    /* ---------------------------------------------------- the reference behind "?" */
    function refHtml(){
      if(!S.sc) return;
      var sc = S.sc, c = Cset(), J = PT.joint(S.pA, S.q1, S.q2), ind = Math.abs(S.q1 - S.q2) < 1e-9;
      var row = function(k, v, how){ return '<tr><th scope="row">' + k + '</th><td>' + P4x(v) + '</td><td>' + how + '</td></tr>'; };
      var x = '<p class="pt2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
      x += '<h3>What you are looking at</h3><p><b>The scene.</b> ' + esc(sc.story || sc.name) + ' Event A: ' + esc(sc.A.toLowerCase()) + '. Event B: ' + esc(sc.B.toLowerCase()) + '.</p>';
      x += '<p><b>Follow the branches.</b> ' + fmtN(c.N) + ' ' + esc(sc.pop) + ' walk in at the left. The first fork splits them by A, each hall’s fork splits them by B. Hall widths are head counts, and the number on each branch is its share of the people who reach that fork: ' + tx('$P(A) = ' + P4s(S.pA) + '$') + ', ' + tx('$P(B \\mid A) = ' + P4s(S.q1) + '$') + ', ' + tx('$P(B \\mid A^c) = ' + P4s(S.q2) + '$') + '. An end room’s share of everyone multiplies along its path: ' + tx('$P(A \\cap B) = P(A) \\cdot P(B \\mid A) = ' + P4s(S.pA) + ' \\times ' + P4s(S.q1) + ' = ' + P4x(J.AB) + '$') + '.' + (c.N === 10000 ? ' With 10,000 people and branches in hundredths every count is a whole number of people.' : ' Counts are whole people when the shares allow it; after a drag a count can carry a fraction of a person, and the share is the count over ' + fmtN(c.N) + '.') + '</p>';
      x += '<p><b>Flip the question.</b> The same people stand in a two way table. Tap a column or a row: that is the given, and only those people count. ' + tx('$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{' + fmtN(c.AB) + '}{' + fmtN(c.B) + '} = ' + P4x(J.AgB) + '$') + ', while ' + tx('$P(B \\mid A) = \\frac{' + fmtN(c.AB) + '}{' + fmtN(c.A) + '} = ' + P4x(J.BgA) + '$') + ': the same room over a different total. The Venn diagram shows the same shares as areas.</p>';
      x += '<h3>Every probability</h3><div class="table-wrap" tabindex="0" role="region" aria-label="Every probability"><table class="ls-tbl"><thead><tr><th scope="col">Probability</th><th scope="col">Value</th><th scope="col">How</th></tr></thead><tbody>' +
        row('P(A)', J.A, fmtN(c.A) + ' / ' + fmtN(c.N)) + row('P(B)', J.B, '(' + fmtN(c.AB) + ' + ' + fmtN(c.nAB) + ') / ' + fmtN(c.N) + ', total probability') +
        row('P(A ∩ B)', J.AB, 'P(A) · P(B | A)') + row('P(A ∪ B)', J.AorB, 'P(A) + P(B) − P(A ∩ B)') + row('P(Aᶜ)', J.nA, '1 − P(A)') +
        row('P(B | A)', J.BgA, fmtN(c.AB) + ' / ' + fmtN(c.A)) + row('P(A | B)', J.AgB, fmtN(c.AB) + ' / ' + fmtN(c.B)) + row('P(B | Aᶜ)', J.BgnA, fmtN(c.nAB) + ' / ' + fmtN(c.nA)) + '</tbody></table></div>';
      x += '<h3>Independent or not</h3><p>A and B are independent when knowing one does not change the chance of the other: ' + tx('$P(B \\mid A) = P(B \\mid A^c)$') + ', which is the same as ' + tx('$P(B \\mid A) = P(B)$') + ' and as ' + tx('$P(A \\cap B) = P(A) \\cdot P(B)$') + '. Here ' + (ind ? 'they are: both B forks split the same way (' + P4s(S.q1) + ').' : 'they are not: ' + tx('$P(B \\mid A) = ' + P4s(S.q1) + '$') + ' but ' + tx('$P(B \\mid A^c) = ' + P4s(S.q2) + '$') + '.') + ' “Make them independent” sets the second B fork to match the first. Mutually exclusive is different: A and B cannot happen together, so ' + tx('$P(A \\cap B) = 0$') + ' (an empty room), and two events with positive chances that are mutually exclusive are never independent.</p>';
      x += '<h3>Send 1,000 people</h3><p>A simulation: 1,000 people walk the halls one at a time, each fork a random choice with the branch’s chance. The share that ends in a room is close to its probability, not equal to it; more people would close in on it.</p>';
      x += '<h3>Keys</h3><p>The knob on each fork: up and down arrows move the split by 0.01, Shift or Page Up and Down by 0.10, Home and End to the ends. Every end room, table room and header is a button.</p>';
      x += '<div class="pt2-about">' + (data.intro ? tx(data.intro) : '') + '<h3>' + esc(data.howItWorksTitle || 'How it works') + '</h3>' + tx(data.howItWorks || '') + '</div>';
      if(ref._h !== x){ ref._h = x; ref.innerHTML = x; var hw = ref.querySelector('[data-how]'); if(hw) hw.addEventListener('click', function(){ startTour(); }); }
    }

    function boot(){ setSc(scs[0].id, false); setTab('t'); fitHeight(); relayout(true); setTimeout(function(){ fitHeight(); relayout(); cueShow(); }, 60); }
    function cueShow(){
      if(S.mode2 !== 'explore' || !G || S.tab !== 't' || cue.active() || tour.active() || S.touched) return;
      try{ if(localStorage.getItem('tk2c:' + cueO.key)) return; }catch(e){}
      cue.show();
    }
    function shown(m){
      S.mode2 = m;
      if(m !== 'explore'){ finish(); if(G) paint(); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ fitHeight(); relayout(true); cueShow(); }, 40);
    }
    if(!scs.length) return { kit2: function(){ return { stage: el('p', 'bt-small', 'The explore scenes arrive with their unit.'), ref: null }; }, plain: function(){}, shown: function(){}, _t: {} };
    return {
      kit2: function(){ boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown,
      // for the sweep test only: window.ApStatProbabilityTrees when the test sets window.LevlToolTest before the page loads
      _t: { S: S, Dr: Dr, P: function(){ return P; }, G: function(){ return G; }, busy: busy, C: C, bands: function(c){ return bands(c); },
        setSc: function(id){ setSc(id, true); }, setTab: function(v){ tabs.value(v); setTab(v); },
        pA: function(v){ kA.value(v, true); endFork(); }, q1: function(v){ k1.value(v, true); endFork(); }, q2: function(v){ k2.value(v, true); endFork(); },
        leaf: function(L){ tapEls['leaf-' + L].click(); }, given: setGiven, cell: pickCell, send: function(){ bSend.click(); }, indep: function(){ bInd.click(); },
        reset: function(){ bReset.click(); }, cue: cue, tour: tour, kA: kA, k1: k1, k2: k2, relayout: relayout,
        go: function(m){ var b = document.querySelector('.bt-mode[data-m="' + m + '"]'); if(b) b.click(); } }
    };
  }

  /* A drill's picture: the problem's tree (its three given numbers; each
     path value appears once its step is answered), its two-way table, or a
     Venn diagram of the rules problem. The current step's outcomes are
     filled and its slice outlined, as in Explore. */
  function qfig(el, p, st){
    if(!el) return;
    st = st || { done: {} };
    var phone = (window.innerWidth || 1280) <= 640, yours = st.yours ? '<p class="pt-yours">Yours: ' + esc(F4(st.yours.v)) + (st.q ? ' for ' + esc(QNAME[st.q]) : '') + '</p>' : '';
    if(p.type === 'table'){
      el.innerHTML = '<div class="pt-qtable">' + p.table.html + '</div>' + yours;
      // cells in reading order: AB, AnB, A / nAB, nAnB, nA / B, nB, N
      var keys = ['AB', 'AnB', 'A', 'nAB', 'nAnB', 'nA', 'B', 'nB', 'N'], tds = el.querySelectorAll('tbody td');
      Array.prototype.forEach.call(tds, function(td, i){
        var k = keys[i]; if(!k || !st.q) return;
        var Q = PT.QS[st.q], cellLike = PT.CELLS.indexOf(k) > -1;
        var isNum = cellLike ? Q.num.indexOf(k) > -1 : k === st.q;
        var isDen = Q.den ? (cellLike ? Q.den.indexOf(k) > -1 : (k === 'A' && Q.den.join() === 'AB,AnB') || (k === 'B' && Q.den.join() === 'AB,nAB')) : k === 'N';
        td.classList.toggle('is-num', isNum); td.classList.toggle('is-den', !isNum && isDen);
      });
      return;
    }
    if(p.type === 'rules'){
      var f0 = p.figure, J0 = { A: f0.pA, B: f0.pB, AB: f0.pAB, AnB: f0.pA - f0.pAB, nAB: f0.pB - f0.pAB, nAnB: 1 - f0.pA - f0.pB + f0.pAB };
      var v = vennSvg(J0, { A: 'A', B: 'B' }, st.q === 'AorB' ? 'AorB' : null, { label: 'Venn diagram with P(A) = ' + f0.pA + ', P(B) = ' + f0.pB + ' and P(A and B) = ' + f0.pAB + '.' });
      // the outside region is the answer to "or": a question mark until it is answered
      if(!st.done.AorB) v = v.replace(/(<text class="pt-vt pt-vt-out"[^>]*>)[^<]*</, '$1?<');
      el.innerHTML = '<figure class="pt-qvenn">' + v + '</figure>' + yours;
      return;
    }
    if(p.type !== 'tree'){ el.innerHTML = ''; return; }
    var f = p.figure, J = PT.joint(f.pA, f.pBgA, f.pBgNA);
    var svg = treeSvg(J, { A: 'A', B: 'B' }, st.q, { label: 'Tree diagram with P(A) = ' + f.pA + ', P(B | A) = ' + f.pBgA + ' and P(B | not A) = ' + f.pBgNA + '. The path probabilities are left for you.', compact: phone });
    // hide the leaves' values the problem asks for, until their step is answered
    var shown = { AB: !!(st.done.AB), nAB: !!(st.done.B) };
    svg = svg.replace(/<g class="pt-leaf ([^"]*)" data-q="(\w+)">([\s\S]*?)<\/g>/g, function(m, cls, k, inner){
      if(shown[k]) return m;
      return '<g class="pt-leaf ' + cls + '" data-q="' + k + '">' + inner.replace(/(<text class="pt-lv"[^>]*>)[^<]*</, '$1?<') + '</g>';
    });
    el.innerHTML = '<figure class="pt-qtree">' + svg + '</figure>' + yours;
  }
  function methodOf(s, p){
    var H = {
      A: 'Use the A row total over the grand total.',
      AB: p.type === 'tree' ? 'Multiply along the highlighted path: P(A) × P(B | A).' : 'The highlighted cell over the grand total.',
      AorB: p.type === 'rules' ? 'P(A or B) = P(A) + P(B) − P(A and B): the shaded union, the overlap counted once.' : 'Add the three highlighted cells (everyone in A, in B or in both), then divide by the grand total.',
      BgA: 'Given A: the outlined A row is the whole. The highlighted cell over the A row total.',
      B: 'Add the two highlighted paths that end in B: P(A)P(B | A) + P(not A)P(B | not A).',
      AgB: 'Given B: only the outlined B paths count. P(A and B) ÷ P(B), from the two steps above.',
      indep: p.type === 'rules' ? 'Independent when P(A) × P(B) equals P(A and B).' : 'Independent when P(B | A) equals P(B): compare the step you found with the B column total over the grand total.',
      me: 'Mutually exclusive means they cannot happen together: P(A and B) = 0.'
    };
    return H[s.key] || null;
  }
})();
