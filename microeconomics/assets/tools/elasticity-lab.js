/* Elasticity lab page (docs/apmicro-spec.md section 6; tools v2: docs/tools-v2-apmicro-elasticity-lab-brief.md).
   Mounts into #app with ApMicroTools.kit2 (the course's adapter for the shared kit); Explore draws its own graphs in
   dollars and units with ApMicroTools.draw, so every number on screen is the model's own; Test yourself is
   ApMicroTools.drill on ApMicroMath.elasticityLab (tools/math/elasticity-lab.js), shift steps graded by
   ApMicroGrade.graph.

   EXPLORE, four tabs, one stage:
     Price and revenue   a box office beside demand: drag B (the new price; A, the start, is quiet) along D; the
                         queue, the price board and the till follow; the revenue kept, lost (red) and gained (green)
                         as rectangles; the midpoint method worked on a card.
     What makes it elastic  a shelf of seven real goods; tap one: its demand turns to its elasticity at $10 and a 10%
                         price rise shows how much less is bought, with the reasons (substitutes, need, budget, time).
     Income and other prices  income (or another good's price) on a knob: demand shifts, the goods bought are drawn,
                         the sign of the elasticity names the good (luxury, necessity, inferior; substitutes,
                         complements, unrelated).
     Tax incidence       a $2 tax on sellers; drag D and S steeper or flatter: buyers' and sellers' shares, revenue and
                         the deadweight loss.
   TEST YOURSELF: ApMicroTools.drill, the old five kinds plus What makes it elastic and Tax incidence; record ids
   elasticity-lab:<context>:<step>. */
(function(){
  'use strict';
  var EA = window.EconArt;   // the drawn people, buildings and landscape (assets/course/econ-art.js)
  var T = window.ApMicroTools, M = window.ApMicroMath, E = M && M.elasticityLab, G = window.ApMicroGraph, C = window.ApMicroCalc;
  var app = document.getElementById('app');
  if(!T || !E || !G || !app) return;
  if(E.stub){ app.innerHTML = '<p class="mic-soon">This trainer is being built. Meanwhile, read the <a href="../learn.html">free notes</a>.</p>'; return; }
  var esc = T.esc, money = E.money, n = E.n, px = G.px, py = G.py;
  function f1(v){ return Math.round(v * 10) / 10; }

  T.mount('elasticity-lab', function(app, data){
    T.kit2(app, { slug: 'elasticity-lab',
      explore: function(host){ return explore(host); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ---------------------------------------------- the demand curve alone */
  /* ApMicroGraph's demand kind: D alone (integration T3-3). */
  function demandSvg(shifts, label){ return G.svg({ kind: 'demand' }, { shifts: shifts || {} }, { label: label }); }
  function inject(svg, extra){ return svg.replace('</svg>', extra + '</svg>'); }
  function sub(a, s){ return esc(a) + '<tspan class="mic-gr-sub" dy="3">' + esc(s) + '</tspan>'; }
  function xmark(x, t, cls){ return '<text class="mic-gr-mark ' + (cls || '') + '" x="' + f1(px(x)) + '" y="' + (G.BOX.T + G.BOX.PH + 13) + '" text-anchor="middle">' + t + '</text>'; }
  function ymark(yv, t, cls){ return '<text class="mic-gr-mark ' + (cls || '') + '" x="' + (G.BOX.L - 4) + '" y="' + f1(py(yv) + 4) + '" text-anchor="end">' + t + '</text>'; }
  function guide(x, yv, cls){ return '<path class="mic-gr-guide ' + (cls || '') + '" d="M' + f1(px(0)) + ' ' + f1(py(yv)) + 'H' + f1(px(x)) + 'V' + f1(py(0)) + '"/>'; }
  /* The elastic half and the inelastic half of D (from (0,10) to (10,0)), the midpoint. */
  function rangesLayer(){
    return '<path class="el-half el-elastic" d="M' + f1(px(0.15)) + ' ' + f1(py(9.85)) + 'L' + f1(px(5)) + ' ' + f1(py(5)) + '"/>' +
      '<path class="el-half el-inelastic" d="M' + f1(px(5)) + ' ' + f1(py(5)) + 'L' + f1(px(9.85)) + ' ' + f1(py(0.15)) + '"/>' +
      '<text class="el-rlab el-elastic-t" x="' + f1(px(2.9)) + '" y="' + f1(py(8.7)) + '">Elastic</text><text class="el-rsub" x="' + f1(px(2.9)) + '" y="' + f1(py(8.7) + 16) + '">|Ed| &gt; 1</text>' +
      '<text class="el-rlab el-inelastic-t" x="' + f1(px(7.4)) + '" y="' + f1(py(4.2)) + '">Inelastic</text><text class="el-rsub" x="' + f1(px(7.4)) + '" y="' + f1(py(4.2) + 16) + '">|Ed| &lt; 1</text>' +
      '<circle class="el-mid" cx="' + f1(px(5)) + '" cy="' + f1(py(5)) + '" r="5"/><text class="el-rlab el-mid-t" x="' + f1(px(5) + 10) + '" y="' + f1(py(5) - 8) + '">Unit elastic</text>';
  }
  /* Points on D, the TR rectangle at the first one. s: a scale { kP, kQ }; pts: [{ p, label }] */
  function pointsLayer(s, pts, o){
    o = o || {};
    var out = [];
    pts.forEach(function(pt, i){
      var y = pt.p / s.kP, x = 10 - y;
      if(i === 0 && o.tr) out.unshift('<path class="el-tr" d="M' + f1(px(0)) + ' ' + f1(py(0)) + 'H' + f1(px(x)) + 'V' + f1(py(y)) + 'H' + f1(px(0)) + 'Z"/>');
      if(i === 1 && o.tr) out.unshift('<path class="el-tr2" d="M' + f1(px(0)) + ' ' + f1(py(y)) + 'H' + f1(px(x)) + 'V' + f1(py(0)) + '"/>');
      out.push(guide(x, y, i ? 'el-g2' : 'el-g1'));
      out.push('<circle class="el-pt' + (i ? ' is-b' : '') + '" cx="' + f1(px(x)) + '" cy="' + f1(py(y)) + '" r="6"/>');
      out.push('<text class="mic-gr-plabel el-plab" x="' + f1(px(x) + 9) + '" y="' + f1(py(y) - 7) + '">' + esc(pt.label) + '</text>');
      if(o.marks !== false){ out.push(ymark(y, money(pt.p), i ? 'el-m2' : 'el-m1')); out.push(xmark(x, n(pt.q != null ? pt.q : (10 - y) * s.kQ), i ? 'el-m2' : 'el-m1')); }
    });
    return out.join('');
  }
  /* Spread axis marks that would touch. These marks ($ and Q values for A, B
     and the intercepts) are drawn by this tool, not the engine, so the
     engine's own mark spreading (integration T3-1) does not reach them. */
  function spreadMarks(root){
    Array.prototype.forEach.call(root.querySelectorAll('svg.mic-graph-svg'), function(svg){
      var ms = Array.prototype.slice.call(svg.querySelectorAll('text.mic-gr-mark')).map(function(t){ var b; try{ b = t.getBBox(); }catch(e){} return { t: t, b: b, a: t.getAttribute('text-anchor') }; }).filter(function(o){ return o.b && o.b.width; });
      var X = ms.filter(function(o){ return o.a === 'middle'; }).sort(function(p, q){ return p.b.x - q.b.x; }), end = -Infinity;
      X.forEach(function(o){ if(o.b.x < end + 3){ var dx = end + 3 - o.b.x; o.t.setAttribute('x', String(+o.t.getAttribute('x') + dx)); o.b.x += dx; } end = o.b.x + o.b.width; });
      var Y = ms.filter(function(o){ return o.a === 'end'; }).sort(function(p, q){ return p.b.y - q.b.y; }), bot = -Infinity;
      Y.forEach(function(o){ if(o.b.y < bot + 1){ var dy = bot + 1 - o.b.y; o.t.setAttribute('y', String(+o.t.getAttribute('y') + dy)); o.b.y += dy; } bot = o.b.y + o.b.height - 3; });
    });
  }

  /* ------------------------------------------------------------ explore (tools v2) */
  /* Teaching values (said in "?"): Price tab and Income tab demand Q = 100 - 5P (tickets a show, or units a week);
     the Why tab's curves pass through $10 and 50 units with the point elasticity of each good; the Tax tab's D and S
     cross at $10 and 50 with slopes k x 0.05 dollars a unit (k = 1 to 5) and a $2 tax on sellers. */
  var GOODS = [
    { id: 'insulin', name: 'Insulin', e: 0.1, why: ['A necessity', 'No close substitute'], icon: 'vial' },
    { id: 'salt', name: 'Table salt', e: 0.2, why: ['Tiny share of budget', 'Few substitutes'], icon: 'salt' },
    { id: 'gas-week', name: 'Gasoline, this week', short: 'Gas: a week', e: 0.25, why: ['Little time to adjust', 'Few substitutes'], icon: 'pump' },
    { id: 'gas-years', name: 'Gasoline, over years', short: 'Gas: years', e: 0.7, why: ['Time to adjust', 'New car, move closer'], icon: 'pump2' },
    { id: 'restaurant', name: 'Restaurant meals', short: 'Eating out', e: 1.6, why: ['Substitute: cook at home', 'Often a luxury'], icon: 'plate' },
    { id: 'cruise', name: 'Cruise vacations', short: 'Cruises', e: 2.2, why: ['A luxury', 'Big share of budget'], icon: 'ship' },
    { id: 'cereal', name: 'One brand of cereal', short: 'One cereal', e: 3.5, why: ['Many close substitutes', 'Narrow market'], icon: 'box' }
  ];
  var INCOME = [
    { id: 'cruise', name: 'Cruises', e: 2, kind: 'luxury', icon: 'ship' },
    { id: 'bread', name: 'Bread', e: 0.4, kind: 'necessity', icon: 'bread' },
    { id: 'noodles', name: 'Instant noodles', short: 'Noodles', e: -0.5, kind: 'inferior', icon: 'noodle' }
  ];
  var CROSS = [
    { id: 'tea', name: 'Tea', e: 0.8, kind: 'substitutes', icon: 'tea' },
    { id: 'cream', name: 'Cream', e: -0.5, kind: 'complements', icon: 'cream' },
    { id: 'socks', name: 'Socks', e: 0, kind: 'unrelated', icon: 'sock' }
  ];
  function qOf(p){ return 100 - 5 * p; }
  function midpoint(pa, pb){
    var qa = qOf(pa), qb = qOf(pb), dq = Math.abs(qb - qa), aq = (qa + qb) / 2, dp = Math.abs(pb - pa), ap = (pa + pb) / 2;
    var pq = dq / aq * 100, pp = dp / ap * 100;
    return { qa: qa, qb: qb, dq: dq, aq: aq, dp: dp, ap: ap, pq: pq, pp: pp, e: dp ? pq / pp : 0, tra: pa * qa, trb: pb * qb };
  }
  function cls3(e){ return Math.abs(e - 1) < 0.005 ? 'unit elastic' : e > 1 ? 'elastic' : 'inelastic'; }
  function taxOf(kd, ks){
    var d = 0.05 * kd, s = 0.05 * ks, dq = 2 / (d + s), q = 50 - dq, pb = 10 + d * dq, ps = pb - 2;
    return { d: d, s: s, dq: dq, q: q, pb: pb, ps: ps, buy: pb - 10, sell: 10 - ps, share: d / (d + s), rev: 2 * q, dwl: dq };
  }
  function c2(v){ return '$' + (Math.round(v * 100) / 100).toFixed(2); }
  function d0(v){ return '$' + Math.round(v).toLocaleString('en-US'); }
  function nq(v){ var r = Math.round(v * 10) / 10; return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(1); }
  function pc1(v){ return (Math.round(v * 10) / 10).toFixed(1) + '%'; }
  function sg(v, d){ var s = Math.abs(v).toFixed(d == null ? 1 : d); return (v > 0.0001 ? '+' : v < -0.0001 ? '−' : '') + s; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

  function icon(k, x, y, s){
    var g = '<g class="elx-ic is-' + k + '" transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + Math.round(s * 100) / 100 + ')">';
    if(k === 'vial') g += '<rect class="elx-i-glass" x="-4" y="-8" width="8" height="16" rx="2"/><rect class="elx-i-cap" x="-5" y="-11" width="10" height="4" rx="1"/><rect class="elx-i-liq" x="-3" y="-1" width="6" height="8" rx="1"/>';
    else if(k === 'salt') g += '<path class="elx-i-glass" d="M-6 9h12l-1-12h-10z"/><path class="elx-i-cap" d="M-5 -3a5 4 0 0 1 10 0z"/><circle class="elx-i-dot" cx="-1.5" cy="-6" r="0.8"/><circle class="elx-i-dot" cx="1.5" cy="-6" r="0.8"/>';
    else if(k === 'pump' || k === 'pump2') g += '<rect class="elx-i-pump" x="-7" y="-9" width="10" height="18" rx="2"/><rect class="elx-i-glass" x="-5" y="-6" width="6" height="5"/><path class="elx-i-hose" d="M3 -4h3v9"/>' + (k === 'pump2' ? '<circle class="elx-i-clock" cx="5" cy="-7" r="4"/><path class="elx-i-hand" d="M5 -7v-2.4M5 -7h2"/>' : '');
    else if(k === 'plate') g += '<ellipse class="elx-i-plate" cx="0" cy="3" rx="10" ry="5"/><ellipse class="elx-i-food" cx="0" cy="1" rx="5" ry="3"/><path class="elx-i-hose" d="M-12 -7v9M12 -7v9"/>';
    else if(k === 'ship') g += '<path class="elx-i-hull" d="M-11 2h22l-4 6h-14z"/><rect class="elx-i-cabin" x="-6" y="-4" width="12" height="6" rx="1"/><rect class="elx-i-cap" x="-1" y="-9" width="3" height="5"/>';
    else if(k === 'box') g += '<rect class="elx-i-box" x="-7" y="-10" width="14" height="19" rx="1.5"/><circle class="elx-i-food" cx="0" cy="-1" r="3.4"/>';
    else if(k === 'bread') g += '<path class="elx-i-bread" d="M-10 6v-6a10 7 0 0 1 20 0v6z"/><path class="elx-i-hose" d="M-4 -4l2 4M1 -5l2 4M6 -3l1 3"/>';
    else if(k === 'noodle') g += '<path class="elx-i-cup" d="M-8 -6h16l-2 14h-12z"/><path class="elx-i-hose" d="M-6 -6c2 -4 4 0 6 -4M0 -6c2 -4 4 0 6 -3"/>';
    else if(k === 'tea') g += '<path class="elx-i-cup2" d="M-7 -4h12v7a6 5 0 0 1 -12 0z"/><path class="elx-i-hose" d="M5 -2a3 3 0 0 1 0 5"/><path class="elx-i-tag" d="M-1 -4v-6h3v3"/>';
    else if(k === 'cream') g += '<path class="elx-i-jug" d="M-6 -8h10v4l2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z"/>';
    else if(k === 'sock') g += '<path class="elx-i-sock" d="M-3 -10h7v10l4 4a3 3 0 0 1 -3 5l-7 -5a3 3 0 0 1 -1 -2z"/>';
    else if(k === 'coffee') g += '<path class="elx-i-coffee" d="M-7 -4h12v7a6 5 0 0 1 -12 0z"/><path class="elx-i-hose" d="M5 -2a3 3 0 0 1 0 5M-3 -7c1 -2 -1 -3 0 -5M1 -7c1 -2 -1 -3 0 -5"/>';
    return g + '</g>';
  }

  function explore(host){
    var K = window.LevlKit2, D = T.draw;
    if(!K || !D) return { stage: host, shown: function(){} };
    var st = { tab: 'price', mode: 'explore', drag: false,
      pa: 14, pb: 12, spa: 14, spb: 12,
      good: 'insulin', se: 0.1, step: 1, sstep: 1,
      sm: 'income', inc: 'cruise', rel: 'tea', dv: 0, sdv: 0, se2: 2,
      kd: 3, ks: 1, skd: 3, sks: 1 };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(['price', 'why', 'shift', 'tax'].indexOf(q0) > -1) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0;
    var stage = document.createElement('div'); stage.className = 'elx';
    var tabs = K.tabs({ label: 'Elasticity lab', value: st.tab, big: true, items: [
      { value: 'price', label: 'Price and revenue', short: 'Price' }, { value: 'why', label: 'What makes it elastic', short: 'Why' },
      { value: 'shift', label: 'Income and other prices', short: 'Income' }, { value: 'tax', label: 'Tax incidence', short: 'Tax' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { price: 'Elastic: a price cut brings in more revenue', why: 'Substitutes, need, budget share and time decide', shift: 'The sign tells you the kind of good', tax: 'The less elastic side pays more of a tax' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'elx-scene';
    sceneBox.innerHTML = '<svg class="elx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Elasticity lab" data-ls-text="keep"><g class="elx-bg"></g><g class="elx-g"></g></svg><div class="elx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gBg = svg.querySelector('.elx-bg'), gG = svg.querySelector('.elx-g'), fade = sceneBox.querySelector('.elx-fade');
    var layer = K.layer(sceneBox);
    // buttons drawn on the picture: the goods on the shelf (Why), the switch and the goods (Income and other prices)
    var shelf = document.createElement('div'); shelf.className = 'elx-shelf'; shelf.setAttribute('role', 'group'); shelf.setAttribute('aria-label', 'Goods: tap one to see its demand'); shelf.setAttribute('data-ls-allchips', '');
    shelf.innerHTML = GOODS.map(function(g){ return '<button type="button" class="elx-good" data-g="' + g.id + '" aria-pressed="false"><svg viewBox="-14 -13 28 26" aria-hidden="true">' + icon(g.icon, 0, 0, 1) + '</svg><span class="elx-gl">' + esc(g.name) + '</span><span class="elx-gs">' + esc(g.short || g.name) + '</span></button>'; }).join('');
    layer.el.appendChild(shelf);
    var sw = document.createElement('div'); sw.className = 'elx-sw'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'What changes'); sw.setAttribute('data-ls-allchips', '');
    sw.innerHTML = '<button type="button" data-m="income" aria-pressed="true">Income</button><button type="button" data-m="cross" aria-pressed="false">Another good’s price</button>';
    layer.el.appendChild(sw);
    var picks = document.createElement('div'); picks.className = 'elx-picks'; picks.setAttribute('role', 'group'); picks.setAttribute('data-ls-allchips', '');
    layer.el.appendChild(picks);
    var pre = document.createElement('div'); pre.className = 'elx-pre'; pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Real goods: set the curves'); pre.setAttribute('data-ls-allchips', '');
    var PRESETS = [{ id: 'gas', label: 'Gasoline: inelastic demand', short: 'Gasoline', kd: 5, ks: 2 }, { id: 'cereal', label: 'One cereal brand: elastic demand', short: 'Cereal brand', kd: 1, ks: 4 }, { id: 'same', label: 'Equally steep', short: 'Equal', kd: 3, ks: 3 }];
    pre.innerHTML = PRESETS.map(function(q){ return '<button type="button" data-p="' + q.id + '"><span class="elx-gl">' + esc(q.label) + '</span><span class="elx-gs">' + esc(q.short) + '</span></button>'; }).join('');
    layer.el.appendChild(pre);
    pre.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('pre'); var q = PRESETS.filter(function(x){ return x.id === b.getAttribute('data-p'); })[0]; st.kd = q.kd; st.ks = q.ks; kD.value(q.kd); kS.value(q.ks); ease(); });
    var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'elx-reset'; layer.el.appendChild(resetB);
    var lines = document.createElement('div'); lines.className = 'elx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '', lastTake = '';
    var cause = { el: cause0.el, text: cause0.text, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; lastTake = ''; cause0.set(p); } },
      take: function(t){ if(t == null){ if(lastTake){ lastTake = ''; var k = lastCause; lastCause = ''; cause.set(JSON.parse(k || '[]')); } return; } if(t !== lastTake){ lastTake = t; cause0.take(t); } } };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec elx-ref';

    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 0; return clamp(window.innerHeight - (sc.top + window.scrollY) - 92, 430, 700); }
    /* the layout: g.plot the graph's box (stage px), g.side the picture beside it (wide) or above it (phone) */
    function geo(W){
      var g = { W: W, phone: W < 640 }, H = availH(g.phone), t = st.tab;
      if(g.phone){
        var top = t === 'price' ? 112 : t === 'why' ? 112 : t === 'shift' ? 232 : 60;
        g.side = { x0: 8, y0: 6, x1: W - 8, y1: top - 8 };
        var pw = W - 70, ph = Math.min(pw * 0.86, 300);
        g.plot = { x: 52, y: top + 26, w: pw, h: ph };
        var y = g.plot.y + ph + 46;
        if(t === 'price' || t === 'tax'){ g.card = { x0: 10, y0: y, x1: W - 10, y1: y + (t === 'tax' ? 102 : 88) }; y = g.card.y1 + 6; }
        if(t === 'why' || t === 'shift'){ g.card = { x0: 10, y0: y, x1: W - 10, y1: y + 54 }; y = g.card.y1 + 4; }
        if(t === 'shift'){ g.track = { x0: 44, x1: W - 44, y: 186 }; }
        if(t === 'tax') g.pre = { x: 8, y: 6, w: W - 16 };
        g.H = y + 4;
        return g;
      }
      var sideW = t === 'tax' ? Math.min(330, W * 0.26) : Math.min(470, W * 0.36);
      g.side = { x0: 12, y0: 10, x1: 12 + sideW, y1: H - 8 };
      var gx0 = g.side.x1 + 70, gw = Math.min(W - gx0 - 30, (H - 80) * 1.25);
      g.plot = { x: gx0 + Math.max(0, (W - gx0 - 30 - gw) / 2), y: 34, w: gw, h: H - 34 - 56 };
      if(t === 'price') g.card = { x0: g.side.x0, y0: g.side.y1 - 120, x1: g.side.x1, y1: g.side.y1 };
      if(t === 'tax'){ g.card = { x0: g.side.x0, y0: g.side.y0 + 6, x1: g.side.x1, y1: g.side.y0 + 172 }; g.pre = { x: g.side.x0, y: g.card.y1 + 14, w: sideW }; }
      if(t === 'why' || t === 'shift') g.card = { x0: g.side.x0, y0: g.side.y1 - 70, x1: g.side.x1, y1: g.side.y1 };
      if(t === 'shift') g.track = { x0: g.side.x0 + 40, x1: g.side.x1 - 40, y: g.side.y0 + 196 };
      g.H = H;
      return g;
    }
    function dataOf(t){ return t === 'tax' ? { x0: 0, x1: 100, y0: 6, y1: 14 } : { x0: 0, x1: 100, y0: 0, y1: 20 }; }
    function mapNow(){ return Gm ? D.map(Gm.plot, dataOf(st.tab)) : null; }

    /* ---------------------------------------------------- the knobs */
    // Price: A (the starting price, quiet) and B (the new price), each riding D; whole dollars from $1 to $19
    function onD(m, p){ return [m.X(qOf(p)), m.Y(p)]; }
    function pickD(x, y){ var m = mapNow(); if(!m) return null; var x0 = m.X(0), y0 = m.Y(20), x1 = m.X(100), y1 = m.Y(0), dx = x1 - x0, dy = y1 - y0, t = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy); return clamp(Math.round(20 * (1 - t)), 1, 19); }
    function bnd(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; }
    var kB = K.handle(layer, { key: 'apmicro-elx-b', label: 'Point B, the new price: drag it along demand; arrow keys change the price one dollar', value: st.pb, min: 1, max: 19, step: 1,
      at: function(){ var m = mapNow(); return m ? onD(m, st.spb) : null; }, pick: function(x, y){ return pickD(x, y); },
      dir: function(){ var m = mapNow(); if(!m) return 0; return Math.atan2(m.Y(0) - m.Y(20), m.X(100) - m.X(0)) * 180 / Math.PI; },
      valuetext: function(v){ return 'B: price $' + v + ', ' + qOf(v) + ' tickets'; }, tag: function(){ return 'B'; }, tagSide: function(){ return st.spb > st.spa ? 'up' : 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('drag'); st.pb = v; ease(); }, onEnd: function(){ st.drag = false; ease(); } });
    var kA = K.handle(layer, { key: 'apmicro-elx-a', label: 'Point A, the starting price: drag it along demand', value: st.pa, min: 1, max: 19, step: 1, quiet: true, chip: false,
      at: function(){ var m = mapNow(); return m ? onD(m, st.spa) : null; }, pick: function(x, y){ return pickD(x, y); },
      valuetext: function(v){ return 'A: price $' + v + ', ' + qOf(v) + ' tickets'; }, tag: function(){ return 'A'; }, tagSide: function(){ return 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('a'); st.pa = v; ease(); }, onEnd: function(){ st.drag = false; ease(); } });
    // Income and other prices: the change, -20% to +20%, on a track over the picture
    var kI = K.drag(layer, { key: 'apmicro-elx-inc', label: 'Income change: drag left or right', min: -20, max: 20, step: 1, value: 0, track: [0, 0, 1, 0],
      valuetext: function(v){ return (st.sm === 'income' ? 'Income ' : 'Price of ' + relName() + ' ') + (v > 0 ? 'up ' : v < 0 ? 'down ' : 'unchanged ') + (v ? Math.abs(v) + '%' : ''); },
      tag: function(v){ return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('knob'); st.dv = v; ease(); }, onEnd: function(){ paint(); } });
    // Tax: D and S turn about where they cross; k = 1 (flat, elastic) to 5 (steep, inelastic)
    // the knob rides its curve a fixed distance (in px) from where D and S cross, up and to the left (D) or right (S)
    function rotAt(isD, k){ var m = mapNow(); if(!m) return null; var sx = m.r.w / 100, sy = m.r.h / 8, dx = (isD ? -1 : 1) * sx, dy = -0.05 * k * sy, L = Math.hypot(dx, dy), R = Math.min(140, m.r.h * 0.42); return [m.X(50) + dx / L * R, m.Y(10) + dy / L * R]; }
    function rotPick(isD, x, y){ var m = mapNow(); if(!m) return null; var gq = m.gx(x), gp = m.gy(y), run = isD ? 50 - gq : gq - 50; if(run < 2) return null; return clamp(Math.round((gp - 10) / run / 0.05 * 100) / 100, 1, 5); }
    function rotKeys(v, key){ var d = key === 'ArrowRight' || key === 'ArrowUp' ? 1 : key === 'ArrowLeft' || key === 'ArrowDown' ? -1 : 0; if(!d) return undefined; return clamp(d > 0 ? Math.floor(v + 1e-6) + 1 : Math.ceil(v - 1e-6) - 1, 1, 5); }
    var kD = K.handle(layer, { key: 'apmicro-elx-d', label: 'Demand: drag up to make it steeper (less elastic), down to make it flatter (more elastic)', value: st.kd, min: 1, max: 5, step: 1,
      at: function(){ return rotAt(true, st.skd); }, pick: function(x, y){ return rotPick(true, x, y); }, keys: rotKeys, dir: function(){ return -90; },
      valuetext: function(v){ return 'Demand slope ' + Math.round(v) + ' of 5: ' + (v >= 3.5 ? 'less elastic' : v <= 2.5 ? 'more elastic' : 'in between'); }, tag: function(){ return 'D'; }, tagSide: function(){ return 'left'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('d'); st.kd = v; st.skd = v; paint(); }, onEnd: function(){ st.drag = false; st.kd = Math.round(st.kd); ease(); } });
    var kS = K.handle(layer, { key: 'apmicro-elx-s', label: 'Supply: drag up to make it steeper (less elastic), down to make it flatter (more elastic)', value: st.ks, min: 1, max: 5, step: 1, chip: false,
      at: function(){ return rotAt(false, st.sks); }, pick: function(x, y){ return rotPick(false, x, y); }, keys: rotKeys, dir: function(){ return -90; },
      valuetext: function(v){ return 'Supply slope ' + Math.round(v) + ' of 5'; }, tag: function(){ return 'S'; }, tagSide: function(){ return 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('s'); st.ks = v; st.sks = v; paint(); }, onEnd: function(){ st.drag = false; st.ks = Math.round(st.ks); ease(); } });

    // the one cue per tab, never on a label or a number
    var CUES = {
      price: K.cue(layer, { key: 'apmicro-elx', text: 'Drag B to change the price', side: 'right', at: function(){ var m = mapNow(); if(!m) return [0, 0]; var p = onD(m, st.spb); return [p[0] + 60, p[1] - 70]; } }),
      pricePh: K.cue(layer, { key: 'apmicro-elx', text: 'Drag B along D', side: 'right', at: function(){ var m = mapNow(); return m ? [m.X(42), m.Y(15.6)] : [0, 0]; } }),
      why: K.cue(layer, { key: 'apmicro-elx-why', text: 'Tap a good', side: 'right', at: function(){ var b = shelf.getBoundingClientRect(), s = sceneBox.getBoundingClientRect(); var m = mapNow(); return Gm && Gm.phone ? [m.X(44), m.r.y - 20] : [b.left - s.left + b.width * 0.52 + 6, b.bottom - s.top - 24]; } }),
      shift: K.cue(layer, { key: 'apmicro-elx-shift', text: 'Drag to change income', side: 'right', at: function(){ return Gm && Gm.track ? [Gm.track.x0 + (Gm.track.x1 - Gm.track.x0) * (0.5 + st.sdv / 40) + 22, Gm.track.y + (Gm.phone ? 4 : 30)] : [0, 0]; } }),
      tax: K.cue(layer, { key: 'apmicro-elx-tax', text: 'Drag D up or down', side: 'right', at: function(){ var p = rotAt(true, st.skd), m = mapNow(); return p ? (Gm.phone ? [Gm.W * 0.3, m.r.y - 18] : [Math.max(m.r.x + 8, p[0] - 150), m.r.y + 14]) : [0, 0]; } })
    };
    function hideCue(u){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].hide(u); }); }
    function cueOf(t){ return t === 'price' && Gm && Gm.phone ? CUES.pricePh : CUES[t]; }

    function goodOf(id){ return GOODS.filter(function(g){ return g.id === id; })[0]; }
    function listNow(){ return st.sm === 'income' ? INCOME : CROSS; }
    function curPick(){ var id = st.sm === 'income' ? st.inc : st.rel; return listNow().filter(function(g){ return g.id === id; })[0]; }
    function relName(){ return (CROSS.filter(function(g){ return g.id === st.rel; })[0] || CROSS[0]).name.toLowerCase(); }
    function paintPicks(){
      picks.setAttribute('aria-label', st.sm === 'income' ? 'Which good' : 'Which other good');
      picks.innerHTML = listNow().map(function(g){ var on = g.id === (st.sm === 'income' ? st.inc : st.rel); return '<button type="button" data-g="' + g.id + '" aria-pressed="' + on + '"><svg viewBox="-14 -13 28 26" aria-hidden="true">' + icon(g.icon, 0, 0, 1) + '</svg><span class="elx-gl">' + esc(g.name) + '</span><span class="elx-gs">' + esc(g.short || g.name) + '</span></button>'; }).join('');
      [].forEach.call(sw.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === st.sm)); });
    }
    shelf.addEventListener('click', function(e){ var b = e.target.closest('.elx-good'); if(!b) return; hideCue(true); tourDid('good'); st.good = b.getAttribute('data-g'); st.step = 0; st.sstep = 0; markShelf(); ease(); setTimeout(function(){ st.step = 1; ease(); }, K.reduced() ? 0 : 260); });
    function markShelf(){ [].forEach.call(shelf.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-g') === st.good)); }); }
    sw.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('sw'); st.sm = b.getAttribute('data-m'); st.dv = 0; st.sdv = 0; kI.value(0); xfade(); paintPicks(); paint(); });
    picks.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('pick'); if(st.sm === 'income') st.inc = b.getAttribute('data-g'); else st.rel = b.getAttribute('data-g'); paintPicks(); ease(); });
    resetB.addEventListener('click', function(){ hideCue(true);
      if(st.tab === 'price'){ st.pa = 14; st.pb = 12; } else if(st.tab === 'shift'){ st.dv = 0; kI.value(0); } else if(st.tab === 'tax'){ st.kd = 3; st.ks = 1; }
      ease(); });

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; var had = Object.keys(CUES).some(function(k){ return CUES[k].active(); }); hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour(); snap();
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); cueOf(v).show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function snap(){ st.spa = st.pa; st.spb = st.pb; st.sstep = st.step; st.sdv = st.dv; st.skd = st.kd; st.sks = st.ks; var g = goodOf(st.good); st.se = g.e; st.se2 = curPick().e; }
    /* one easing for every value: the drawn values follow the targets */
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var moving = false;
        function go(k, tk, sp, tol){ var d = st[tk] - st[k]; if(Math.abs(d) < (tol || 0.004)){ st[k] = st[tk]; return; } moving = true; st[k] += d * Math.min(1, (sp || 12) * dt) + Math.sign(d) * Math.min(Math.abs(d), 0.5 * dt); }
        go('spa', 'pa', 14); go('spb', 'pb', 14); go('sstep', 'step', 7); go('sdv', 'dv', 12, 0.02); go('skd', 'kd', 12); go('sks', 'ks', 12);
        // the curve of a good turns on a log scale (0.1 to 3.5)
        var ge = goodOf(st.good).e, le = Math.log(st.se), lt = Math.log(ge); if(Math.abs(lt - le) > 0.003){ moving = true; st.se = Math.exp(le + (lt - le) * Math.min(1, 9 * dt)); } else st.se = ge;
        var pe = curPick().e; if(Math.abs(pe - st.se2) > 0.003){ moving = true; st.se2 += (pe - st.se2) * Math.min(1, 9 * dt); } else st.se2 = pe;
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function settled(){ return !st.drag && st.spa === st.pa && st.spb === st.pb && st.sstep === st.step && st.sdv === st.dv && st.skd === st.kd && st.sks === st.ks && st.se === goodOf(st.good).e && st.se2 === curPick().e; }

    /* ---------------------------------------------------- paint */
    var lastBg = null, lastG = null;
    function paint(){
      if(!Gm) return;
      var t = st.tab, B = [], bg = '', g = '', m = mapNow();
      shelf.hidden = t !== 'why'; sw.hidden = t !== 'shift'; picks.hidden = t !== 'shift'; pre.hidden = t !== 'tax';
      [].forEach.call(pre.children, function(b){ var q = PRESETS.filter(function(x){ return x.id === b.getAttribute('data-p'); })[0]; b.setAttribute('aria-pressed', String(q.kd === st.kd && q.ks === st.ks)); });
      kA.hide(t !== 'price'); kB.hide(t !== 'price'); kI.hide(t !== 'shift'); kD.hide(t !== 'tax'); kS.hide(t !== 'tax');
      resetB.hidden = t === 'why' || t === 'tax'; resetB.textContent = t === 'price' ? 'Start again' : t === 'shift' ? 'No change' : 'Start again';
      var r = t === 'price' ? paintPrice(m, B) : t === 'why' ? paintWhy(m, B) : t === 'shift' ? paintShift(m, B) : paintTax(m, B);
      bg = r.bg; g = r.g;
      if(bg !== lastBg){ lastBg = bg; gBg.innerHTML = bg; } if(g !== lastG){ lastG = g; gG.innerHTML = g; }
      svg.setAttribute('aria-label', r.label);
      placeCtl();
      Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].place(); });
    }
    function axesFor(m, B, o){
      return D.axes(m, Object.assign({ xt: [0, 20, 40, 60, 80, 100], yt: [0, 4, 8, 12, 16, 20], fy: function(v){ return '$' + v; }, xTitle: 'Quantity', yTitle: 'Price' }, o || {}), B);
    }
    function dLine(m, cls, shiftQ, slopeQ){ var pts = [], a = slopeQ || 5, s = shiftQ || 0; for(var p = m.d.y0; p <= m.d.y1 + 1e-9; p += (m.d.y1 - m.d.y0) / 40){ var q = 100 - a * p + s; if(q >= m.d.x0 - 0.01 && q <= m.d.x1 + 0.01) pts.push([q, p]); } return '<path class="' + cls + '" d="' + D.path(m, pts) + '"/>'; }
    function rect(m, q0, q1, p0, p1, cls){ var x0 = m.X(Math.min(q0, q1)), x1 = m.X(Math.max(q0, q1)), y0 = m.Y(Math.max(p0, p1)), y1 = m.Y(Math.min(p0, p1)); return '<rect class="' + cls + '" x="' + D.r1(x0) + '" y="' + D.r1(y0) + '" width="' + D.r1(Math.max(0, x1 - x0)) + '" height="' + D.r1(Math.max(0, y1 - y0)) + '"/>'; }
    function guide(m, q, p, cls){ return '<path class="elx-guide ' + (cls || '') + '" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(p)) + 'H' + D.r1(m.X(q)) + 'V' + D.r1(m.Y(m.d.y0)) + '"/>'; }
    function cardBox(c, cls){ return '<rect class="elx-card ' + (cls || '') + '" x="' + D.r1(c.x0) + '" y="' + D.r1(c.y0) + '" width="' + D.r1(c.x1 - c.x0) + '" height="' + D.r1(c.y1 - c.y0) + '" rx="12"/>'; }
    function fsOf(){ return Gm.phone ? 12.5 : 13.5; }

    /* Price and revenue: the box office and the graph */
    function paintPrice(m, B){
      var pa = st.spa, pb = st.spb, R = midpoint(pa, pb), rest = settled(), bg = '', g = '', fs = fsOf();
      bg += boxOffice(Gm.side, R, pb, pa, B);
      g += axesFor(m, B, { xTitle: 'Tickets a show', yTitle: 'Price ($ a ticket)' });
      // the revenue rectangles: kept (both), lost and gained
      var lo = Math.min(pa, pb), hi = Math.max(pa, pb), qlo = Math.min(R.qa, R.qb), qhi = Math.max(R.qa, R.qb), down = pb < pa;
      g += rect(m, 0, qlo, 0, lo, 'elx-tr-keep');
      if(Math.abs(pb - pa) > 0.02){
        g += rect(m, 0, qlo, lo, hi, down ? 'elx-tr-lost' : 'elx-tr-gain');
        g += rect(m, qlo, qhi, 0, lo, down ? 'elx-tr-gain' : 'elx-tr-lost');
      }
      g += '<path class="elx-tr-edge is-a" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(pa)) + 'H' + D.r1(m.X(R.qa)) + 'V' + D.r1(m.Y(0)) + '"/>';
      g += '<path class="elx-tr-edge is-b" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(pb)) + 'H' + D.r1(m.X(R.qb)) + 'V' + D.r1(m.Y(0)) + '"/>';
      g += dLine(m, 'elx-d');
      // the line itself is an obstacle for the words placed near it (no word drawn across the curve)
      for(var qq = 0; qq <= 100; qq += 2.5){ var lx = m.X(qq), ly = m.Y((100 - qq) / 5); B.push([lx - 2, ly - 2, lx + 2, ly + 2]); }
      // the unit elastic point at the middle of the line, the two halves named
      g += '<circle class="elx-unit" cx="' + D.r1(m.X(50)) + '" cy="' + D.r1(m.Y(10)) + '" r="4.5"/>';
      // labels: A, B and D first (they name what is drawn), then the halves and the areas where they fit
      var pA = onD(m, pa), pB = onD(m, pb);
      B.push([pA[0] - 12, pA[1] - 12, pA[0] + 40, pA[1] + 12]); B.push([pB[0] - 14, pB[1] - 14, pB[0] + 14, pB[1] + 14]);
      // the knobs' tags (A right of its knob; B right of its knob, or above it when B is the higher price)
      if(pb > pa) B.push([pB[0] - 14, pB[1] - 46, pB[0] + 14, pB[1]]); else B.push([pB[0], pB[1] - 12, pB[0] + 44, pB[1] + 12]);
      g += '<circle class="elx-pt is-a" cx="' + D.r1(pA[0]) + '" cy="' + D.r1(pA[1]) + '" r="6"/>';
      var lim = [m.r.x + 2, m.r.y - 4, Math.min(Gm.W - 4, m.r.x + m.r.w + 30), m.r.y + m.r.h - 2];
      g += D.place([[m.X(4) + 8, m.Y(19.2) + 4, 'start'], [m.X(9) + 10, m.Y(17) - 6, 'start']], 'D', { cls: 'elx-l-d', fs: 15 }, B, lim);
      g += D.place([[m.X(50) + 10, m.Y(10) - 9, 'start'], [m.X(50) + 10, m.Y(10) + 18, 'start'], [m.X(50) - 10, m.Y(10) - 9, 'end']], 'unit elastic', { cls: 'elx-l-unit', fs: 12 }, B, lim);
      g += D.place([[m.X(18) + 10, m.Y(16.4) - 10, 'start'], [m.X(14) + 10, m.Y(17.2) - 10, 'start'], [m.X(26) + 10, m.Y(14.8) - 10, 'start']], 'elastic', { cls: 'elx-l-half', fs: 12, must: false }, B, lim);
      g += D.place([[m.X(82) + 6, m.Y(3.6) - 10, 'start'], [m.X(76) + 8, m.Y(4.8) - 10, 'start'], [m.X(86) + 4, m.Y(2.8) - 10, 'start']], 'inelastic', { cls: 'elx-l-half', fs: 12, must: false }, B, lim);
      if(rest && Math.abs(pb - pa) > 0.02){
        var gain = down ? pb * (R.qb - R.qa) : (pb - pa) * R.qb, lost = down ? (pa - pb) * R.qa : pa * (R.qa - R.qb);
        // lost on top (price cut) or on the right (price rise); gained the other one
        var lostC = down ? [m.X(qlo / 2), m.Y((lo + hi) / 2)] : [m.X((qlo + qhi) / 2), m.Y(lo / 2)], gainC = down ? [m.X((qlo + qhi) / 2), m.Y(lo / 2)] : [m.X(qlo / 2), m.Y((lo + hi) / 2)];
        g += D.place([[lostC[0], lostC[1] + 4, 'middle']], '−' + d0(lost), { cls: 'elx-l-lost', fs: 13, must: false }, B, lim);
        g += D.place([[gainC[0], gainC[1] + 4, 'middle']], '+' + d0(gain), { cls: 'elx-l-gain', fs: 13, must: false }, B, lim);
      }
      // the midpoint method card
      g += calcCard(Gm.card, R, rest);
      causePrice(R, rest);
      return { bg: bg, g: g, label: 'Demand for tickets: A at $' + Math.round(pa) + ', B at $' + Math.round(pb) + '. ' + (R.dp ? 'Midpoint elasticity ' + R.e.toFixed(2) + ', ' + cls3(R.e) + '; revenue ' + d0(R.tra) + ' to ' + d0(R.trb) + '.' : '') };
    }
    function calcCard(c, R, rest){
      var fs = Gm.phone ? 12.5 : 14, lh = Math.round(fs * 1.42 + (Gm.phone ? 5 : 7)), x = c.x0 + 12, y = c.y0 + fs + 8, s = cardBox(c), L = [];
      if(!R.dp){ L = [['Midpoint method', 'elx-ch'], ['A and B are at the same price:', ''], ['move B to change it', '']]; }
      else {
        var aq = nq(R.aq), ap = c2(R.ap).replace('.00', '');
        L = [['Midpoint method', 'elx-ch'], ['%ΔQ = ' + nq(R.dq) + ' ÷ ' + aq + ' = ' + pc1(R.pq), 'elx-cq'], ['%ΔP = ' + c2(R.dp).replace('.00', '') + ' ÷ ' + ap + ' = ' + pc1(R.pp), 'elx-cp'],
          ['|Ed| = ' + (Math.round(R.pq * 10) / 10).toFixed(1) + ' ÷ ' + (Math.round(R.pp * 10) / 10).toFixed(1) + ' = ' + R.e.toFixed(2) + ': ' + cls3(R.e), 'elx-ce']];
      }
      if(Gm.phone && L.length === 4){ L = [['%ΔQ = ' + nq(R.dq) + ' ÷ ' + nq(R.aq) + ' = ' + pc1(R.pq) + '   (midpoint)', 'elx-cq'], L[2], L[3]]; }
      L.forEach(function(l, i){ s += D.text(x, y + i * lh, l[0], { cls: 'elx-ct ' + l[1], fs: fs, w: i === 0 && !Gm.phone ? 900 : 750 }); });
      return s;
    }
    function boxOffice(C, R, pb, pa, B){
      var ph = Gm.phone, W = C.x1 - C.x0, top = C.y0, bot = ph ? C.y1 : Gm.card.y0 - 10, s = '', k = ph ? 0.8 : 1;
      var gy = bot - (ph ? 10 : 18);
      s += '<rect class="elx-sky" x="' + D.r1(C.x0) + '" y="' + D.r1(top) + '" width="' + D.r1(W) + '" height="' + D.r1(gy - top) + '" rx="12"/>';
      s += '<rect class="elx-walk" x="' + D.r1(C.x0) + '" y="' + D.r1(gy) + '" width="' + D.r1(W) + '" height="' + D.r1(bot - gy) + '"/>';
      s += EA.hills(C.x0, C.x1, gy, (gy - top) * 0.26) + (ph ? '' : EA.cloud(C.x0 + W * 0.26, top + 52, 9));
      // the theater front at the right of the picture: a marquee with the price board, the ticket window
      var tw0 = W * (ph ? 0.36 : 0.42), tx = C.x1 - tw0 - 4, th = (gy - top) * 0.9, ty = gy - th;
      s += '<rect class="elx-front" x="' + D.r1(tx) + '" y="' + D.r1(ty) + '" width="' + D.r1(tw0) + '" height="' + D.r1(th) + '" rx="4"/>';
      var mh = Math.max(ph ? 26 : 34, th * 0.24), fs = ph ? 13 : 16;
      s += '<rect class="elx-marquee" x="' + D.r1(tx - 4) + '" y="' + D.r1(ty + 6) + '" width="' + D.r1(tw0 + 8) + '" height="' + D.r1(mh) + '" rx="5"/>';
      for(var b = 0; b < 9; b++) s += '<circle class="elx-bulb" cx="' + D.r1(tx + (b + 0.5) * tw0 / 9) + '" cy="' + D.r1(ty + 9) + '" r="1.8"/>';
      s += D.text(tx + tw0 / 2, ty + 6 + mh / 2 + fs * 0.38, 'Tickets $' + Math.round(pb), { cls: 'elx-board', anchor: 'middle', fs: fs, w: 900 }, B);
      var wx = tx + tw0 * 0.22, ww = tw0 * 0.56, wy = ty + mh + 14, wh = Math.min(th * 0.34, 70);
      s += '<rect class="elx-window" x="' + D.r1(wx) + '" y="' + D.r1(wy) + '" width="' + D.r1(ww) + '" height="' + D.r1(wh) + '" rx="6"/><svg x="' + D.r1(wx + 2) + '" y="' + D.r1(wy + 2) + '" width="' + D.r1(ww - 4) + '" height="' + D.r1(wh - 4) + '">' + EA.person((ww - 4) / 2, wh * 1.72, wh * 1.55, 8, { noshadow: true }) + '</svg><rect class="ea-corn" x="' + D.r1(wx - 5) + '" y="' + D.r1(wy + wh - 1) + '" width="' + D.r1(ww + 10) + '" height="' + (ph ? 4 : 7) + '" rx="2"/>';
      // the queue: one person for every 5 tickets sold at the price now (B)
      var people = Math.round(qOf(pb) / 5), pk = ph ? 0.78 : 1.3, ph0 = ph ? 25 : clampH((gy - top) * 0.24), step = Math.min(ph0 * 0.44, (tx - C.x0 - 14) / Math.max(1, people));
      function clampH(v){ return Math.max(34, Math.min(66, v)); }
      for(var i = 0; i < people; i++){ var x = tx - ph0 * 0.26 - i * step, y = gy + 1; s += EA.person(x, y, ph0, i, { cls: 'elx-person' }); }
      s += D.text(C.x0 + 10, gy - ph0 - (ph ? 8 : 12), people + (people === 1 ? ' person: 5 tickets' : ' people: ' + people * 5 + ' tickets'), { cls: 'elx-qtext', fs: ph ? 12 : 13 }, B);
      // the till: two stacks of bills, revenue before (A) and now (B), heights to scale ($500 is the most)
      var sx = tx + tw0 * 0.12, sw2 = tw0 * 0.28, maxH = Math.max(18, (gy - (wy + wh) - (ph ? 22 : 34))), hA = maxH * R.tra / 500, hB = maxH * R.trb / 500;
      if(!ph){
        s += '<rect class="elx-stack is-a" x="' + D.r1(sx) + '" y="' + D.r1(gy - 6 - hA) + '" width="' + D.r1(sw2) + '" height="' + D.r1(hA) + '" rx="2"/><rect class="elx-stack is-b" x="' + D.r1(sx + sw2 + tw0 * 0.2) + '" y="' + D.r1(gy - 6 - hB) + '" width="' + D.r1(sw2) + '" height="' + D.r1(hB) + '" rx="2"/>';
        s += D.text(sx + sw2 / 2, gy - 12 - hA, d0(R.tra), { cls: 'elx-stl is-a', anchor: 'middle', fs: 12 }, B) + D.text(sx + sw2 * 1.5 + tw0 * 0.2, gy - 12 - hB, d0(R.trb), { cls: 'elx-stl is-b', anchor: 'middle', fs: 12 }, B);
        s += D.text(sx + sw2 / 2, bot - 3, 'TR at A', { cls: 'elx-stl is-a', anchor: 'middle', fs: 12 }, B) + D.text(sx + sw2 * 1.5 + tw0 * 0.2, bot - 3, 'TR at B', { cls: 'elx-stl is-b', anchor: 'middle', fs: 12 }, B);
      } else {
        s += D.text(C.x0 + 8, top + 16, 'TR ' + d0(R.tra) + ' → ' + d0(R.trb), { cls: 'elx-qtext elx-trtext', fs: 12.5 }, B);
      }
      return s;
    }
    function causePrice(R, rest){
      if(!rest){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      if(!R.dp){ cause.set([{ t: 'A and B at the same price', role: 'muted' }, { t: 'drag B', role: 'muted' }]); cause.take(null); return; }
      var ph = Gm.phone, up = R.trb > R.tra + 0.001, same = Math.abs(R.trb - R.tra) < 0.001;
      cause.set([{ t: (ph ? '' : 'Price ') + '$' + Math.round(st.pa) + ' → $' + Math.round(st.pb), role: 'p' }, { t: (ph ? 'Q ' : 'tickets ') + R.qa + ' → ' + R.qb, role: 'q' },
        { t: '|Ed| ' + R.e.toFixed(2) + ' ' + cls3(R.e), role: 'e' }, { t: (ph ? 'TR ' : 'revenue ') + (same ? 'the same' : (up ? 'up ' : 'down ') + d0(Math.abs(R.trb - R.tra))), role: same ? 'q' : up ? 'gain' : 'lost' }]);
      live.textContent = cause.text();
      cause.take(null);
    }

    /* What makes it elastic: a shelf of goods and the demand of the one picked */
    function paintWhy(m, B){
      var g0 = goodOf(st.good), e = st.se, a = 5 * e, bg = '', g = '', rest = settled(), fs = fsOf();
      var shelfH = Gm.phone ? Gm.side.y1 - Gm.side.y0 : 4 * 48 + 3 * 8 + 16;
      bg += '<rect class="elx-shelfbg" x="' + D.r1(Gm.side.x0) + '" y="' + D.r1(Gm.side.y0) + '" width="' + D.r1(Gm.side.x1 - Gm.side.x0) + '" height="' + D.r1(shelfH) + '" rx="12"/>';
      if(!Gm.phone){
        // the basket: one drawn unit for every 5 bought at $10 (10); those not bought at $11 fade out
        var bx0 = Gm.side.x0 + 12, by0 = Gm.side.y0 + shelfH + 46, isz = Math.min(34, (Gm.side.x1 - Gm.side.x0 - 24) / 10), q11 = 50 - a * st.sstep, keep = Math.round(q11 / 5);
        bg += D.text(bx0, by0 - isz * 0.62 - 10, 'Bought a week: ' + nq(50) + ' at $10' + (st.sstep > 0.98 ? ', ' + nq(q11) + ' at $11' : ''), { cls: 'elx-qtext', fs: 13 });
        for(var u = 0; u < 10; u++) bg += '<g class="elx-unitg' + (u >= keep ? ' is-gone' : '') + '">' + icon(g0.icon, bx0 + u * isz + isz / 2, by0, isz / 28) + '</g>';
        bg += D.text(bx0, by0 + isz * 0.62 + 18, 'Each drawn: 5 bought' + (keep < 10 ? '; faded: no longer bought' : ''), { cls: 'elx-qtext', fs: 12 });
      }
      g += axesFor(m, B, { xTitle: 'Quantity a week', yTitle: 'Price' });
      // D through $10 and 50 units with |Ed| = e there: Q = 50 - 5e (P - 10)
      var pts = []; for(var p = 0; p <= 20.001; p += 0.5){ var q = 50 - a * (p - 10); if(q >= 0 && q <= 100) pts.push([q, p]); }
      if(a > 0){ var pTop = 10 + 50 / a, pBot = 10 - 50 / a; if(pTop < 20) pts.unshift([0, pTop]); if(pBot > 0) pts.push([100, pBot]); pts.sort(function(u, v){ return v[1] - u[1]; }); }
      g += '<path class="elx-d" d="' + D.path(m, pts) + '"/>';
      var s = st.sstep, p2 = 10 + s, q2 = 50 - a * s, drop = 50 - (50 - a);
      g += '<path class="elx-pline" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(10)) + 'H' + D.r1(m.X(50)) + '"/>';
      if(s > 0.01) g += '<path class="elx-pline is-2" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(p2)) + 'H' + D.r1(m.X(Math.max(0, q2))) + '"/>';
      g += '<circle class="elx-pt is-a" cx="' + D.r1(m.X(50)) + '" cy="' + D.r1(m.Y(10)) + '" r="5.5"/>';
      g += '<circle class="elx-pt is-b" cx="' + D.r1(m.X(Math.max(0, q2))) + '" cy="' + D.r1(m.Y(p2)) + '" r="6"/>';
      // the drop in quantity: an arrow under the plot from 50 to the new quantity
      var ay = m.Y(0) - 12, ax1 = m.X(Math.max(0, q2));
      if(Math.abs(50 - q2) > 0.3) g += '<path class="elx-arrow" d="M' + D.r1(m.X(50)) + ' ' + D.r1(ay) + 'H' + D.r1(ax1 + 4) + '"/><path class="elx-arrowhead" d="M' + D.r1(ax1) + ' ' + D.r1(ay) + 'l7 -4.5v9z"/>';
      var lim = [m.r.x + 2, m.r.y - 4, Math.min(Gm.W - 4, m.r.x + m.r.w + 30), m.r.y + m.r.h - 2];
      B.push([m.X(50) - 9, m.Y(10) - 9, m.X(50) + 9, m.Y(10) + 9]); B.push([ax1 - 9, m.Y(p2) - 9, ax1 + 9, m.Y(p2) + 9]);
      g += D.place([[m.X(0) + 8, m.Y(10) + 17, 'start'], [m.X(0) + 8, m.Y(10) - 6, 'start']], '$10', { cls: 'elx-l-p', fs: 12 }, B, lim);
      if(s > 0.5) g += D.place([[m.X(0) + 8, m.Y(p2) - 6, 'start'], [m.X(0) + 46, m.Y(p2) - 6, 'start']], '$11: +10%', { cls: 'elx-l-p', fs: 12 }, B, lim);
      var dl = pts[pts.length - 1];
      g += D.place([[m.X(dl[0]) - 6, m.Y(dl[1]) - 10, 'end'], [m.X(pts[0][0]) + 10, m.Y(pts[0][1]) + 14, 'start'], [m.X(dl[0]) + 8, m.Y(dl[1]) - 4, 'start']], 'D', { cls: 'elx-l-d', fs: 15 }, B, lim);
      var pctDrop = 10 * e;
      if(s > 0.98 && rest) g += D.place([[(m.X(50) + ax1) / 2, ay - 8, 'middle'], [(m.X(50) + ax1) / 2, ay - 22, 'middle']], 'Quantity −' + (Math.round(pctDrop * 10) / 10) + '%', { cls: 'elx-l-drop', fs: 12.5 }, B, lim);
      // the card: the good, its reasons, its elasticity
      var c = Gm.card, cf = Gm.phone ? 12.5 : 14;
      g += cardBox(c);
      var line1 = g0.name + ': |Ed| about ' + g0.e + ', ' + cls3(g0.e), line2 = g0.why.join(' · ');
      if(rest){ g += D.text(c.x0 + 12, c.y0 + cf + 6, line1, { cls: 'elx-ct elx-ce', fs: cf, w: 850 }); g += D.text(c.x0 + 12, c.y0 + cf + 6 + Math.round(cf * 1.42 + 6), line2, { cls: 'elx-ct', fs: cf, w: 700 }); }
      else g += D.text(c.x0 + 12, c.y0 + cf + 6, g0.name, { cls: 'elx-ct elx-ce', fs: cf, w: 850 });
      if(rest && s > 0.98){ cause.set([{ t: g0.short || g0.name, role: 'p' }, { t: g0.why[0], role: 'q' }, { t: 'price +10% → quantity −' + (Math.round(pctDrop * 10) / 10) + '%', role: 'e' }, { t: cls3(g0.e), role: g0.e > 1 ? 'gain' : 'lost' }]); live.textContent = cause.text(); cause.take(null); }
      else cause.set([{ t: 'Moving…', role: 'muted' }]);
      return { bg: bg, g: g, label: g0.name + ': demand with elasticity about ' + g0.e + '. A 10% price rise cuts the quantity by about ' + (Math.round(pctDrop * 10) / 10) + '%.' };
    }

    /* Income and other prices: the curve shifts at every price; the sign names the good */
    function paintShift(m, B){
      var inc = st.sm === 'income', pk = curPick(), e = st.se2, dv = st.sdv, dq = 50 * e * dv / 100, q2 = 50 + dq, bg = '', g = '', rest = settled(), C = Gm.side, ph = Gm.phone;
      bg += '<rect class="elx-shelfbg" x="' + D.r1(C.x0) + '" y="' + D.r1(C.y0) + '" width="' + D.r1(C.x1 - C.x0) + '" height="' + D.r1((ph ? C.y1 : Gm.card.y0 - 10) - C.y0) + '" rx="12"/>';
      // what is bought: one drawn unit for every 5, at $10, of the good whose demand we watch
      var watch = inc ? pk : { name: 'Coffee', icon: 'coffee' }, n0 = Math.round(q2 / 5), ix = C.x0 + 14, iy = ph ? 136 : C.y0 + 290, isz = ph ? 15 : Math.min(32, (C.x1 - C.x0 - 28) / 12), per = Math.max(1, Math.floor((C.x1 - C.x0 - 28) / isz));
      for(var i = 0; i < n0; i++){ var col = i % per, row = Math.floor(i / per); bg += icon(watch.icon, ix + col * isz + isz / 2, iy + row * (isz + 2), isz / 26); }
      g += D.text(C.x0 + 14, iy - isz * 0.6 - 6, watch.name + ' bought at $10: ' + nq(q2), { cls: 'elx-qtext', fs: ph ? 12 : 13.5 }, B);
      g += axesFor(m, B, { xTitle: (inc ? pk.name : 'Coffee') + ' a week', yTitle: 'Price' });
      if(Math.abs(dv) > 0.05) g += dLine(m, 'elx-d is-old', 0);
      g += dLine(m, 'elx-d', dq);
      g += '<path class="elx-pline" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(10)) + 'H' + D.r1(m.X(Math.max(50, q2))) + '"/>';
      if(Math.abs(dv) > 0.05) g += '<circle class="elx-pt is-a" cx="' + D.r1(m.X(50)) + '" cy="' + D.r1(m.Y(10)) + '" r="5"/>';
      g += '<circle class="elx-pt is-b" cx="' + D.r1(m.X(q2)) + '" cy="' + D.r1(m.Y(10)) + '" r="6"/>';
      var lim = [m.r.x + 2, m.r.y - 4, Math.min(Gm.W - 4, m.r.x + m.r.w + 30), m.r.y + m.r.h - 2];
      B.push([m.X(50) - 8, m.Y(10) - 8, m.X(50) + 8, m.Y(10) + 8]); B.push([m.X(q2) - 9, m.Y(10) - 9, m.X(q2) + 9, m.Y(10) + 9]);
      var moved = Math.abs(dv) > 0.05 && rest;
      // a demand curve's name: spots along it from the top down, on the side away from the other curve
      function dSpots(sh, away){ var out = []; [19, 17.5, 16, 14.5, 13, 4, 3, 2].forEach(function(p){ var q = clamp(100 - 5 * p + sh, 0, 100); out.push([m.X(q) + (away > 0 ? 10 : -10), m.Y(p) + 4, away > 0 ? 'start' : 'end']); out.push([m.X(q) + (away > 0 ? -10 : 10), m.Y(p) + 4, away > 0 ? 'end' : 'start']); }); return out; }
      g += D.place(dSpots(dq, dq >= 0 ? 1 : -1), 'D', { cls: 'elx-l-d', fs: 15, sub: moved ? '2' : '' }, B, lim);
      if(moved) g += D.place(dSpots(0, dq >= 0 ? -1 : 1), 'D', { cls: 'elx-l-d is-old', fs: 15, sub: '1' }, B, lim);
      g += D.place([[m.X(0) + 8, m.Y(10) - 7, 'start']], '$10', { cls: 'elx-l-p', fs: 12 }, B, lim);
      // the track's ends
      var T0 = Gm.track;
      g += D.text(T0.x0 - 8, T0.y + 5, '−20%', { cls: 'elx-tick', anchor: 'end', fs: 12 }) + D.text(T0.x1 + 8, T0.y + 5, '+20%', { cls: 'elx-tick', anchor: 'start', fs: 12 });
      g += D.text(T0.x0 - 30, T0.y + (ph ? 28 : 30), inc ? 'Income change' : 'Change in the price of ' + pk.name.toLowerCase(), { cls: 'elx-tick', anchor: 'start', fs: 12.5 });
      kI.place([T0.x0, T0.y, T0.x1, T0.y]);
      // the card: the arithmetic and the kind
      var c = Gm.card, cf = ph ? 12.5 : 14, pq = dq / 50 * 100, ee = Math.abs(dv) > 0.05 ? pq / dv : pk.e;
      g += cardBox(c);
      var kindT = inc ? (pk.e < 0 ? 'inferior good' : pk.e > 1 ? 'luxury (normal)' : 'necessity (normal)') : pk.kind;
      var l1 = (inc ? 'Income' : pk.name + ' price') + ' ' + sg(Math.round(dv), 0) + '% → ' + (inc ? pk.name : 'coffee').toLowerCase() + ' ' + sg(pq) + '%';
      var l2 = (inc ? 'Income' : 'Cross-price') + ' elasticity ' + sg(ee) + ': ' + kindT;
      if(rest && Math.abs(dv) > 0.05){ g += D.text(c.x0 + 12, c.y0 + cf + 6, l1, { cls: 'elx-ct', fs: cf, w: 750 }); g += D.text(c.x0 + 12, c.y0 + cf + 6 + Math.round(cf * 1.42 + 6), l2, { cls: 'elx-ct elx-ce', fs: cf, w: 850 }); }
      else g += D.text(c.x0 + 12, c.y0 + cf + 6, rest ? (inc ? 'Drag to change income' : 'Drag to change the price of ' + pk.name.toLowerCase()) : 'Moving…', { cls: 'elx-ct', fs: cf, w: 750 });
      if(!rest) cause.set([{ t: 'Moving…', role: 'muted' }]);
      else if(Math.abs(dv) < 0.05) { cause.set([{ t: inc ? pk.name + ': income unchanged' : pk.name + ': price unchanged', role: 'muted' }, { t: 'drag the knob', role: 'muted' }]); cause.take(null); }
      else {
        var sgnW = pk.e > 0 ? 'positive' : pk.e < 0 ? 'negative' : 'zero';
        cause.set([{ t: (inc ? 'Income ' : pk.name + ' ') + (dv > 0 ? 'up' : 'down'), role: 'p' }, { t: 'D ' + (dq > 0.01 ? 'right' : dq < -0.01 ? 'left' : 'stays'), role: 'q' }, { t: 'elasticity ' + sgnW, role: 'e' }, { t: kindT, role: pk.e < 0 ? 'lost' : 'gain' }]);
        live.textContent = cause.text(); cause.take(null);
      }
      return { bg: bg, g: g, label: (inc ? 'Income' : 'The price of ' + pk.name) + ' changes ' + Math.round(dv) + '%: demand for ' + (inc ? pk.name : 'coffee') + ' at $10 goes from 50 to ' + nq(q2) + '.' };
    }

    /* Tax incidence: a $2 tax on sellers; the steeper (less elastic) side pays more */
    function paintTax(m, B){
      var X = taxOf(st.skd, st.sks), rest = settled(), bg = '', g = '', ph = Gm.phone;
      g += D.axes(m, { xt: [0, 20, 40, 60, 80, 100], yt: [], xTitle: 'Quantity', yTitle: 'Price' }, B);
      // the axis break: the price axis starts at $6
      g += '<path class="elx-break" d="M' + D.r1(m.r.x - 5) + ' ' + D.r1(m.r.y + m.r.h - 10) + 'l10 -4M' + D.r1(m.r.x - 5) + ' ' + D.r1(m.r.y + m.r.h - 4) + 'l10 -4"/>';
      function line(q0, q1, f){ var pts = []; for(var i = 0; i <= 30; i++){ var q = q0 + (q1 - q0) * i / 30, p = f(q); if(p >= 6 && p <= 14) pts.push([q, p]); } return D.path(m, pts); }
      var dF = function(q){ return 10 + X.d * (50 - q); }, sF = function(q){ return 10 + X.s * (q - 50); }, stF = function(q){ return 12 + X.s * (q - 50); };
      // areas: buyers' share of the tax, sellers' share, the deadweight loss
      g += rect(m, 0, X.q, 10, X.pb, 'elx-buy') + rect(m, 0, X.q, X.ps, 10, 'elx-sell');
      g += '<path class="elx-dwl" d="M' + D.r1(m.X(X.q)) + ' ' + D.r1(m.Y(X.pb)) + 'L' + D.r1(m.X(50)) + ' ' + D.r1(m.Y(10)) + 'L' + D.r1(m.X(X.q)) + ' ' + D.r1(m.Y(X.ps)) + 'Z"/>';
      g += '<path class="elx-pline" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(10)) + 'H' + D.r1(m.X(50)) + '"/>';
      g += '<path class="elx-guide" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(X.pb)) + 'H' + D.r1(m.X(X.q)) + 'V' + D.r1(m.Y(6)) + 'M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(X.ps)) + 'H' + D.r1(m.X(X.q)) + '"/>';
      g += '<path class="elx-s" d="' + line(0, 100, sF) + '"/><path class="elx-s is-tax" d="' + line(0, 100, stF) + '"/><path class="elx-d" d="' + line(0, 100, dF) + '"/>';
      g += '<circle class="elx-pt is-a" cx="' + D.r1(m.X(50)) + '" cy="' + D.r1(m.Y(10)) + '" r="4.5"/><circle class="elx-pt is-b" cx="' + D.r1(m.X(X.q)) + '" cy="' + D.r1(m.Y(X.pb)) + '" r="5.5"/><circle class="elx-pt is-s" cx="' + D.r1(m.X(X.q)) + '" cy="' + D.r1(m.Y(X.ps)) + '" r="5.5"/>';
      var lim = [m.r.x - 60, m.r.y - 4, Math.min(Gm.W - 4, m.r.x + m.r.w + 30), m.r.y + m.r.h - 2];
      // knobs' spots kept clear of labels
      var kd = rotAt(true, st.skd), ks = rotAt(false, st.sks); B.push([kd[0] - 16, kd[1] - 16, kd[0] + 16, kd[1] + 16]); B.push([ks[0] - 16, ks[1] - 16, ks[0] + 16, ks[1] + 16]);
      B.push([m.X(X.q) - 8, m.Y(X.pb) - 8, m.X(X.q) + 8, m.Y(X.pb) + 8]); B.push([m.X(X.q) - 8, m.Y(X.ps) - 8, m.X(X.q) + 8, m.Y(X.ps) + 8]);
      // the price marks on the axis, spread so they never touch (a leader to the true height)
      var marks = [{ t: c2(X.pb), y: m.Y(X.pb), cls: 'elx-l-buy' }, { t: '$10.00', y: m.Y(10), cls: 'elx-l-p' }, { t: c2(X.ps), y: m.Y(X.ps), cls: 'elx-l-sell' }], gap = 21;
      marks[0].ny = Math.min(marks[0].y, marks[1].y - gap); marks[2].ny = Math.max(marks[2].y, marks[1].y + gap); marks[1].ny = marks[1].y;
      marks.forEach(function(k){ g += D.text(m.r.x - 7, k.ny + 4.5, k.t, { cls: 'elx-num ' + k.cls, anchor: 'end', fs: 12, w: 800 }, B); if(Math.abs(k.ny - k.y) > 1) g += '<path class="elx-lead" d="M' + D.r1(m.r.x - 6) + ' ' + D.r1(k.ny) + 'L' + D.r1(m.r.x) + ' ' + D.r1(k.y) + '"/>'; });
      var yD = function(q){ return m.Y(dF(q)); };
      var qEndS = Math.min(100, 50 + 4 / X.s), qEndT = Math.min(100, 50 + 2 / X.s);
      g += D.place([[m.X(qEndT) - 4, m.Y(stF(qEndT)) - 8, 'end'], [m.X(qEndT) + 6, m.Y(stF(qEndT)) + 4, 'start'], [m.X(qEndT) - 30, m.Y(stF(qEndT)) - 8, 'end']], 'S + tax', { cls: 'elx-l-tax', fs: 13 }, B, lim);
      g += D.place([[m.X(qEndS) + 6, m.Y(sF(qEndS)) + 16, 'start'], [m.X(qEndS) - 6, m.Y(sF(qEndS)) + 16, 'end'], [m.X(98), m.Y(sF(98)) + 18, 'end']], 'S', { cls: 'elx-l-s', fs: 15 }, B, lim);
      var qDl = Math.min(100, 50 + 4 / X.d);
      g += D.place([[m.X(qDl) + 6, yD(qDl) + 4, 'start'], [m.X(qDl) - 6, yD(qDl) + 18, 'end'], [m.X(Math.min(98, qDl)) , yD(Math.min(98, qDl)) - 10, 'end']], 'D', { cls: 'elx-l-d', fs: 15 }, B, lim);
      if(rest){
        g += D.place([[m.X(X.q / 2), (m.Y(X.pb) + m.Y(10)) / 2 + 5, 'middle']], 'buyers', { cls: 'elx-l-in', fs: 12, must: false }, B, lim);
        g += D.place([[m.X(X.q / 2), (m.Y(X.ps) + m.Y(10)) / 2 + 5, 'middle']], 'sellers', { cls: 'elx-l-in', fs: 12, must: false }, B, lim);
      }
      // the card: who pays the $2, as a split bar, then revenue and deadweight loss
      var c = Gm.card, cf = ph ? 12.5 : 13.5, bw = c.x1 - c.x0 - 24, by = c.y0 + cf + 16, buyW = bw * X.share, buyT = c2(X.buy), sellT = c2(2 - Math.round(X.buy * 100) / 100);
      g += cardBox(c);
      g += D.text(c.x0 + 12, c.y0 + cf + 4, 'Who pays the $2 tax on each unit', { cls: 'elx-ct elx-ch', fs: cf, w: 850 });
      g += '<rect class="elx-buy is-bar" x="' + D.r1(c.x0 + 12) + '" y="' + D.r1(by) + '" width="' + D.r1(buyW) + '" height="16" rx="3"/><rect class="elx-sell is-bar" x="' + D.r1(c.x0 + 12 + buyW) + '" y="' + D.r1(by) + '" width="' + D.r1(bw - buyW) + '" height="16" rx="3"/>';
      var lh2 = Math.round(cf * 1.42 + 6);
      g += D.text(c.x0 + 12, by + 16 + cf + 6, 'Buyers ' + buyT + ' (' + Math.round(X.share * 100) + '%)', { cls: 'elx-ct elx-l-buy', fs: cf, w: 800 });
      g += D.text(c.x1 - 12, by + 16 + cf + 6, 'Sellers ' + sellT + ' (' + (100 - Math.round(X.share * 100)) + '%)', { cls: 'elx-ct elx-l-sell', fs: cf, w: 800, anchor: 'end' });
      g += D.text(c.x0 + 12, by + 16 + cf + 6 + lh2, 'Tax revenue ' + d0(X.rev) + ' · deadweight loss ' + d0(X.dwl), { cls: 'elx-ct', fs: cf, w: 700 });
      if(!ph) g += D.text(c.x0 + 12, by + 16 + cf + 6 + 2 * lh2, 'Quantity ' + nq(50) + ' → ' + nq(X.q), { cls: 'elx-ct', fs: cf, w: 700 });
      if(!rest) cause.set([{ t: 'Moving…', role: 'muted' }]);
      else {
        var more = Math.abs(X.d - X.s) < 1e-9 ? 'equal' : X.d > X.s ? 'buyers' : 'sellers';
        cause.set([{ t: 'D ' + (X.d > X.s ? 'steeper than' : X.d < X.s ? 'flatter than' : 'as steep as') + ' S', role: 'p' }, { t: '$2 tax', role: 'q' },
          { t: more === 'equal' ? 'each side pays $1' : more + ' pay more: ' + (more === 'buyers' ? buyT : sellT), role: more === 'sellers' ? 'sell' : 'buy' }, { t: (ph ? 'DWL ' : 'deadweight loss ') + d0(X.dwl), role: 'lost' }]);
        live.textContent = cause.text(); cause.take(null);
      }
      return { bg: bg, g: g, label: 'A $2 tax: buyers pay ' + buyT + ' more, sellers keep ' + sellT + ' less; quantity ' + nq(X.q) + '.' };
    }

    function placeCtl(){
      var g = Gm, s = g.side;
      if(st.tab === 'why'){
        var cols = g.phone ? 4 : 2, gw = (s.x1 - s.x0 - 16), bh = g.phone ? 44 : 48;
        shelf.style.left = (s.x0 + 8) + 'px'; shelf.style.top = (s.y0 + 8) + 'px'; shelf.style.width = gw + 'px';
        shelf.style.setProperty('--cols', cols); shelf.style.setProperty('--bh', bh + 'px'); shelf.classList.toggle('is-ph', g.phone);
      }
      if(st.tab === 'shift'){
        sw.style.left = (s.x0 + 8) + 'px'; sw.style.top = (s.y0 + 8) + 'px';
        picks.style.left = (s.x0 + 8) + 'px'; picks.style.top = (s.y0 + (g.phone ? 56 : 62)) + 'px'; picks.style.width = (s.x1 - s.x0 - 16) + 'px'; picks.classList.toggle('is-ph', g.phone);
      }
      if(st.tab === 'tax'){ pre.style.left = g.pre.x + 'px'; pre.style.top = g.pre.y + 'px'; pre.style.width = g.pre.w + 'px'; pre.classList.toggle('is-ph', g.phone); }
      var m = mapNow();
      resetB.style.left = (g.phone ? g.W - 104 : m.r.x + 34) + 'px'; resetB.style.top = (g.phone ? m.r.y - 30 : m.r.y + m.r.h + 24) + 'px';
      if(st.tab === 'price'){ kA.place(); kB.place(); }
      if(st.tab === 'tax'){ kD.place(); kS.place(); }
    }

    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm) return;
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      D.reset(); paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function rectOf(r){ var b = sceneBox.getBoundingClientRect(); return { left: b.left + r.x, top: b.top + r.y, right: b.left + r.x + r.w, bottom: b.top + r.y + r.h, width: r.w, height: r.h }; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var t = st.tab, steps = t === 'price' ? [
        { id: 'drag', text: 'Drag B along demand to a new price. The queue and the till follow.', target: function(){ return knobEl(kB); } },
        { id: 'a', text: 'A is where you start. Drag it too, to try the inelastic half.', target: function(){ return knobEl(kA); } },
        { id: 'card', text: 'The midpoint method: each change divided by the average of the two values.', target: function(){ var b = sceneBox.getBoundingClientRect(), c = Gm.card; return { left: b.left + c.x0, top: b.top + c.y0, right: b.left + c.x1, bottom: b.top + c.y1, width: c.x1 - c.x0, height: c.y1 - c.y0 }; } }]
        : t === 'why' ? [{ id: 'good', text: 'Tap a good: its demand curve turns to how elastic it is.', target: function(){ return shelf; } },
          { id: 'graph', text: 'The price rises 10%. The arrow is how much less people buy.', target: function(){ return rectOf(Gm.plot); } },
          { id: 'card', text: 'The reasons: substitutes, need, share of budget, time to adjust.', target: function(){ var b = sceneBox.getBoundingClientRect(), c = Gm.card; return { left: b.left + c.x0, top: b.top + c.y0, right: b.left + c.x1, bottom: b.top + c.y1, width: c.x1 - c.x0, height: c.y1 - c.y0 }; } }]
        : t === 'shift' ? [{ id: 'knob', text: 'Drag to change income (or the other good’s price).', target: function(){ return knobEl(kI); } },
          { id: 'pick', text: 'Pick a good: a luxury, a necessity or an inferior good.', target: function(){ return picks; } },
          { id: 'sw', text: 'Switch to another good’s price: substitutes, complements, unrelated.', target: function(){ return sw; } }]
        : [{ id: 'd', text: 'Drag D up (steeper, less elastic) or down (flatter, more elastic).', target: function(){ return knobEl(kD); } },
           { id: 's', text: 'S turns the same way. The steeper side pays more of the $2.', target: function(){ return knobEl(kS); } },
           { id: 'card', text: 'Buyers’ share and sellers’ share always add to the $2 tax.', target: function(){ var b = sceneBox.getBoundingClientRect(), c = Gm.card; return { left: b.left + c.x0, top: b.top + c.y0, right: b.left + c.x1, bottom: b.top + c.y1, width: c.x1 - c.x0, height: c.y1 - c.y0 }; } }];
      tour = K.tour({ key: 'apmicro-elx-' + t, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      ref.innerHTML = '<p class="elx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Price elasticity of demand</h3><p>|Ed| = |%ΔQ ÷ %ΔP|, judged by its size, not its sign. Above 1 demand is elastic, below 1 inelastic, exactly 1 unit elastic. The lab uses the <b>midpoint method</b>: each change divided by the average of the two values, so going from A to B gives the same answer as going from B to A. (Your class may also use the starting values; the class it gives, elastic or inelastic, is the same here.)</p>' +
        '<h3 class="ls-h">Total revenue</h3><p>Total revenue is P × Q, the rectangle under the point. When the price falls, the green area is gained (more tickets at the new price) and the red area is lost (the old tickets sell for less). Elastic: the gain is bigger, so revenue rises. Inelastic: it falls. Revenue is largest where demand is unit elastic, at the middle of a straight demand curve ($10 here). Along a straight line elasticity changes: the slope is the same everywhere, the percent changes are not.</p>' +
        '<h3 class="ls-h">What makes demand elastic</h3><ul><li><b>Substitutes</b>: more and closer substitutes, more elastic (one brand of cereal).</li><li><b>Necessity or luxury</b>: necessities are inelastic (insulin), luxuries elastic (cruises).</li><li><b>Share of budget</b>: a tiny share is inelastic (salt), a large one elastic.</li><li><b>Time</b>: more time to adjust, more elastic (gasoline over years against this week).</li><li>How broadly the market is defined: one brand is more elastic than food.</li></ul><p class="ls-sub">The elasticities on the shelf are rounded teaching values that keep the goods in a defensible order, not measured estimates.</p>' +
        '<h3 class="ls-h">Income and cross-price elasticity</h3><p>Here the sign is the answer. Income elasticity = %ΔQ ÷ %Δincome: negative for an inferior good, positive for a normal good (0 to 1 a necessity, above 1 a luxury). Cross-price elasticity = %ΔQ of one good ÷ %ΔP of another: positive for substitutes (tea dearer, more coffee), negative for complements (cream dearer, less coffee), zero for unrelated goods. A change in income or in another good’s price shifts the whole demand curve; this lab reads the quantity at the same $10 price and uses changes from the starting values.</p>' +
        '<h3 class="ls-h">Tax incidence</h3><p>A per-unit tax on sellers shifts supply up by the tax (S + tax). Buyers pay the new higher price, sellers keep that price minus the tax. The side that is less elastic (the steeper curve) bears more of the tax: here buyers’ share is D’s slope ÷ (D’s slope + S’s slope), whoever the tax is collected from. Tax revenue is the tax times the new quantity; the deadweight loss is the triangle of trades that no longer happen. The price axis starts at $6 so the areas are large enough to see.</p>' +
        '<h3 class="ls-h">The numbers</h3><p>Teaching values: ticket demand Q = 100 − 5P; one person in the queue for every 5 tickets; the till’s stacks are drawn to scale (the most, $500, at $10). The goods on the Income tab are drawn one for every 5 bought.</p>' +
        '<p class="ls-sub">The old lab’s price slider moved to the B knob and the arrow keys; its kind of good picker is the row of goods on the Income tab. All five old kinds of problem are in Test yourself.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    refHtml(); markShelf(); paintPicks();

    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ D.reset(); lastBg = lastG = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); cueOf(st.tab).show(); }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; snap(); st.drag = false; stopTour(); hideCue(false); }
    }
    window.__elx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: function(){ return !!raf; },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        ['pa', 'pb', 'good', 'sm', 'inc', 'rel', 'dv', 'kd', 'ks'].forEach(function(k){ if(o[k] != null) st[k] = o[k]; });
        if(o.dv != null) kI.value(o.dv); st.step = 1; snap(); markShelf(); paintPicks(); kA.value(st.pa); kB.value(st.pb); kD.value(st.kd); kS.value(st.ks); paint(); },
      model: { qOf: qOf, midpoint: midpoint, taxOf: taxOf, GOODS: GOODS, INCOME: INCOME, CROSS: CROSS, cls3: cls3 } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'elasticity-lab', noun: 'drill',
      generate: function(r, ctx, type){ return E.generate(r, ctx, type); },
      types: [{ value: 'coef', label: 'Elasticity from two points' }, { value: 'trtest', label: 'The total revenue test' }, { value: 'range', label: 'Elastic and inelastic ranges' }, { value: 'income', label: 'Income elasticity' }, { value: 'cross', label: 'Cross-price elasticity' }, { value: 'determinants', label: 'What makes demand elastic' }, { value: 'incidence', label: 'Tax incidence' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { coef: 'Elasticity from two points', trtest: 'The total revenue test', range: 'Along a demand curve', income: 'Income elasticity', cross: 'Cross-price elasticity', determinants: 'What makes demand elastic', incidence: 'Who pays a tax' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        var f = document.createElement('figure');
        f.className = 'cd-fig el-qfig';
        el.appendChild(f);
        api.fig = f; api.gbox = null;
        var a = p.answer;
        if(p.figure && p.figure.demand){
          var s = p.figure.demand, pts = p.figure.points.map(function(x){ return { p: x.p, label: x.label, q: E.at(s, x.p).q }; });
          var g = document.createElement('div');
          g.className = 'mic-graph el-qgraph';
          var lbl = 'A straight demand curve from ' + money(10 * s.kP) + ' to ' + n(10 * s.kQ) + ' units, with ' + pts.map(function(x){ return 'point ' + x.label + ' at ' + money(x.p) + ' and ' + n(x.q) + ' units'; }).join(' and ') + '.';
          var svg = demandSvg({}, lbl);
          // the axis values in this problem's dollars and units
          svg = inject(svg, (p.figure.ranges ? '<circle class="el-mid" cx="' + f1(px(5)) + '" cy="' + f1(py(5)) + '" r="4"/>' : '') + ymark(10, money(10 * s.kP), 'el-m0') + xmark(10, n(10 * s.kQ), 'el-m0') + pointsLayer(s, pts, { tr: !!p.figure.tr }));
          g.innerHTML = '<div class="mic-gr-stage">' + svg + '</div>';
          f.appendChild(g);
          api.gbox = g;
          spreadLater(f);
        }
        if(p.table) f.insertAdjacentHTML('beforeend', T.wrapTables(p.table));
        if(p.figure && p.figure.table) f.insertAdjacentHTML('beforeend', T.wrapTables(p.figure.table));
        if(p.type === 'income' || p.type === 'cross'){
          var inc = p.type === 'income', good = (p.text.match(/<b>([^<]+)<\/b>/g) || []).map(function(x){ return x.replace(/<\/?b>/g, ''); });
          var tbl = '<table class="ls-tbl el-tbl"><caption>' + (inc ? 'Income and quantity demanded at the same price' : 'The other good’s price and quantity demanded') + ' (invented data)</caption><thead><tr><th scope="col"></th><th scope="col">' + (inc ? 'Income' : 'Price of ' + esc(good[0] || 'the other good')) + '</th><th scope="col">Quantity demanded' + (inc ? '' : ' of ' + esc(good[good.length - 1] || 'this good')) + '</th></tr></thead><tbody>' +
            '<tr><th scope="row">Before</th><td>' + money(inc ? a.i1 : a.py1) + '</td><td>' + n(a.q1) + '</td></tr><tr><th scope="row">After</th><td>' + money(inc ? a.i2 : a.py2) + '</td><td>' + n(a.q2) + '</td></tr></tbody></table>';
          var holder = document.createElement('div');
          holder.className = 'el-qtbl';
          holder.innerHTML = T.wrapTables(tbl);
          f.appendChild(holder);
          api.gbox = holder;
        }
      },
      // A shift step mounts its graph in the figure, in place of the table or picture.
      graphHost: function(s, api){
        var d = document.createElement('div');
        if(api.gbox && api.gbox.parentNode === api.fig) api.fig.replaceChild(d, api.gbox); else api.fig.appendChild(d);
        api.gbox = d;
        return d;
      }
    });
  }
  function spreadLater(el){ requestAnimationFrame(function(){ spreadMarks(el); }); }
})();
