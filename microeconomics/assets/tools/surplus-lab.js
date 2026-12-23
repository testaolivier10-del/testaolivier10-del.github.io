/* Surplus and Policy Lab page (docs/apmicro-spec.md section 6; tools v2: docs/tools-v2-apmicro-surplus-lab-brief.md).
   Mounts into #app with ApMicroTools.kit2 (the course's adapter for the shared kit). Explore draws one market in
   dollars and bottles with ApMicroTools.draw: iced tea at a street fair, demand P = a − bQ (a = 10, b = 0.10 at the
   start), supply P = 1 + 0.08Q, so 50 bottles sell at $5.00. Every area is a polygon in dollars and bottles; its
   number is that polygon's area, so the shading and the number are one thing. The fair above (or beside) the graph
   is the same market as people: ten buyers in order of what they would pay (each stands for 10 bottles, a sign with
   their top price, a blue bar of their surplus over the price they pay, the color of consumer surplus) and ten stands in order of
   cost (a gold bar of the seller's surplus, the color of producer surplus); the buyers and stands that trade are the graph's quantity in tens.

   EXPLORE, three tabs, one stage:
     Price controls  drag the price line; a switch picks a ceiling or a floor. A binding ceiling (below $5) leaves a
                     shortage (buyers with empty hands), a binding floor (above $5) a surplus (unsold crates); CS, PS and
                     the deadweight loss on the graph; not binding: the market price stays.
     Tax or subsidy  drag the supply curve the tax (or subsidy) moves; the wedge between the price buyers pay and the
                     price sellers keep, revenue (or the subsidy's cost) and the deadweight loss; a quiet knob turns
                     demand steeper or flatter about the equilibrium, so who pays more of the tax follows elasticity.
     Trade           drag the world price; a switch adds a tariff or a quota (each with its own quiet knob): imports
                     come in crates, tariff revenue or the quota's license holders' gain, two deadweight loss triangles;
                     a world price above $5 brings exports.
   TEST YOURSELF: ApMicroTools.drill with the model's seven kinds (ApMicroMath.surplusLab, tools/math/surplus-lab.js);
   a shade step is drill's "graph" kind mounted on the stage figure (graphHost); record ids
   surplus-lab:<context>:<step>. */
(function(){
  'use strict';
  var T = window.ApMicroTools, M = window.ApMicroMath, S = M && M.surplusLab, G = window.ApMicroGraph;
  var app = document.getElementById('app');
  if(!T || !S || !G || !app) return;
  if(S.stub){ app.innerHTML = '<p class="mic-soon">This trainer is being built. Meanwhile, read the <a href="../learn.html">free notes</a>.</p>'; return; }
  var esc = T.esc;

  T.mount('surplus-lab', function(app, data){
    T.kit2(app, { slug: 'surplus-lab',
      explore: function(host){ return explore(host); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ------------------------------------------------------------ the market (teaching values, said in "?") */
  var C0 = 1, D0 = 0.08, QE = 50, PE = 5;
  function mk(b){ b = b == null ? 0.1 : b; return { a: PE + QE * b, b: b, c: C0, d: D0 }; }
  function pD(m, q){ return m.a - m.b * q; } function pS(m, q){ return m.c + m.d * q; }
  function qD(m, p){ return Math.max(0, (m.a - p) / m.b); } function qS(m, p){ return Math.max(0, (p - m.c) / m.d); }
  function area(poly){ var s = 0; for(var i = 0; i < poly.length; i++){ var a = poly[i], b = poly[(i + 1) % poly.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }
  /* Every policy as polygons (dollars and bottles) and the numbers they give. */
  function solve(o){
    var m = mk(o.b), out = { m: m, areas: [], tab: o.tab, mode: o.mode };
    function A(id, poly, extra){ var x = { id: id, poly: poly, v: area(poly) }; if(extra) for(var k in extra) x[k] = extra[k]; out.areas.push(x); return x; }
    var csP, psP;
    if(o.tab === 'ctl'){
      var p = o.price, ceil = o.mode === 'ceiling', bind = ceil ? p < PE - 1e-9 : p > PE + 1e-9;
      out.p = p; out.bind = bind; out.ceil = ceil; out.qd = qD(m, p); out.qs = qS(m, p);
      if(!bind){ out.q = QE; out.pb = out.ps = PE; }
      else if(ceil){ var q = out.qs; out.q = q; out.pb = out.ps = p; out.pdem = pD(m, q); out.short = out.qd - out.qs;
        A('cs', [[0, m.a], [0, p], [q, p], [q, pD(m, q)]]); A('ps', [[0, m.c], [0, p], [q, p]]); A('dwl', [[q, pD(m, q)], [q, p], [QE, PE]]); }
      else { var q2 = out.qd; out.q = q2; out.pb = out.ps = p; out.psup = pS(m, q2); out.surp = out.qs - out.qd;
        A('cs', [[0, m.a], [0, p], [q2, p]]); A('ps', [[0, m.c], [0, p], [q2, p], [q2, pS(m, q2)]]); A('dwl', [[q2, p], [q2, pS(m, q2)], [QE, PE]]); }
      if(!bind){ A('cs', [[0, m.a], [0, PE], [QE, PE]]); A('ps', [[0, m.c], [0, PE], [QE, PE]]); }
    } else if(o.tab === 'tax'){
      var t = o.amount, sub = o.mode === 'subsidy', s = sub ? -t : t;
      // supply moved by s: P = c + s + dQ; buyers' price on demand
      var qt = Math.max(0, (m.a - m.c - s) / (m.b + m.d)), pb = pD(m, qt), ps = pb - s;
      out.t = t; out.sub = sub; out.q = qt; out.pb = pb; out.ps = ps;
      if(t < 1e-9){ A('cs', [[0, m.a], [0, PE], [QE, PE]]); A('ps', [[0, m.c], [0, PE], [QE, PE]]); out.q = QE; out.pb = out.ps = PE; }
      else if(!sub){
        A('cs', [[0, m.a], [0, pb], [qt, pb]]); A('ps', [[0, m.c], [0, ps], [qt, ps]]); A('rev', [[0, pb], [qt, pb], [qt, ps], [0, ps]]); A('dwl', [[qt, pb], [qt, ps], [QE, PE]]);
        out.buyers = pb - PE; out.sellers = PE - ps;
      } else {
        // a subsidy: CS and PS grow; its cost is the whole rectangle between the two prices out to the new quantity
        // (it covers part of CS and PS, so it is drawn hatched over them); the loss is the triangle past Q = 50
        A('cs', [[0, m.a], [0, pb], [qt, pb]]); A('ps', [[0, m.c], [0, ps], [qt, ps]]); A('cost', [[0, ps], [qt, ps], [qt, pb], [0, pb]], { over: true }); A('dwl', [[QE, PE], [qt, ps], [qt, pb]]);
        out.buyers = PE - pb; out.sellers = ps - PE;
      }
    } else {
      var pw = o.world, mode = o.mode, pdom = pw, exp = pw > PE + 1e-9;
      out.pw = pw; out.exp = exp;
      if(!exp && mode === 'tariff'){ pdom = Math.min(PE, pw + o.tariff); }
      if(!exp && mode === 'quota'){
        // imports allowed: the domestic price rises until qD(P) − qS(P) = quota, (a − P)/b − (P − c)/d = quota
        var fr = qD(m, pw) - qS(m, pw);
        pdom = o.quota >= fr ? pw : Math.max(pw, (m.a / m.b + m.c / m.d - o.quota) / (1 / m.b + 1 / m.d));
      }
      if(Math.abs(pw - PE) < 1e-9) pdom = PE;
      var qd = qD(m, pdom), qs = qS(m, pdom);
      out.pdom = pdom; out.qd = qd; out.qs = qs; out.q = qd; out.imports = Math.max(0, qd - qs); out.exports = Math.max(0, qs - qd);
      out.qd0 = qD(m, pw); out.qs0 = qS(m, pw);
      A('cs', [[0, m.a], [0, pdom], [qd, pdom]]); A('ps', [[0, m.c], [0, pdom], [qs, pdom]]);
      if(exp){ A('gain', [[qd, pdom], [QE, PE], [qs, pdom]], { over: true }); }
      else if(pdom < PE - 1e-9){
        if(mode === 'free') A('gain', [[qs, pdom], [QE, PE], [qd, pdom]], { over: true });
        if(pdom > pw + 1e-9){
          A(mode === 'tariff' ? 'rev' : 'rent', [[qs, pdom], [qd, pdom], [qd, pw], [qs, pw]]);
          A('dwl', [[out.qs0, pw], [qs, pw], [qs, pdom]], { part: 'S' }); A('dwl', [[qd, pdom], [qd, pw], [out.qd0, pw]], { part: 'D' });
        }
      }
    }
    var by = {}; out.areas.forEach(function(x){ by[x.id] = (by[x.id] || 0) + x.v; }); out.v = by;
    return out;
  }
  function c2(v){ return (v < -0.004 ? '−$' : '$') + Math.abs(v).toFixed(2); }
  function d0(v){ return (v < -0.5 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'); }
  function n0(v){ return String(Math.round(v)); }
  // a phone's fair sign: two decimals (9.50), or a whole number from 10 up when it is one (14), with no "$" for room
  function tag2(v){ return v >= 9.995 && Math.abs(v - Math.round(v)) < 0.005 ? String(Math.round(v)) : v.toFixed(2); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  var NAME = { cs: 'CS', ps: 'PS', dwl: 'DWL', rev: 'Revenue', cost: 'Subsidy cost', gain: 'Gain from trade', rent: 'Quota holders' };
  var LONG = { cs: 'Consumer surplus', ps: 'Producer surplus', dwl: 'Deadweight loss', rev: 'Tax revenue', cost: 'Subsidy cost', gain: 'Gain from trade', rent: 'Quota holders’ gain' };

  /* ------------------------------------------------------------ explore (tools v2) */
  function explore(host){
    var K = window.LevlKit2, D = T.draw;
    if(!K || !D) return { stage: host, shown: function(){} };
    var st = { tab: 'ctl', mode: 'explore', drag: false,
      ctl: { mode: 'ceiling', p: 5, sp: 5 }, tax: { mode: 'tax', t: 0, st: 0, b: 0.1, sb: 0.1 }, tr: { mode: 'free', w: 3, sw: 3, f: 1, sf: 1, q: 20, sq: 20 } };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(['ctl', 'tax', 'trade'].indexOf(q0) > -1) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0;
    var stage = document.createElement('div'); stage.className = 'slx';
    var tabs = K.tabs({ label: 'Surplus and policy', value: st.tab, big: true, items: [{ value: 'ctl', label: 'Price controls', short: 'Controls' }, { value: 'tax', label: 'Tax or subsidy', short: 'Tax' }, { value: 'trade', label: 'Trade', short: 'Trade' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { ctl: 'A binding ceiling or floor moves surplus and loses some', tax: 'A tax drives a wedge between what buyers pay and sellers keep', trade: 'Cheaper imports: buyers gain more than sellers lose' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'slx-scene';
    sceneBox.innerHTML = '<svg class="slx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Surplus and policy" data-ls-text="keep"><defs><pattern id="slx-h-rev" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" class="slx-hl is-rev"/></pattern><pattern id="slx-h-gain" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" class="slx-hl is-gain"/></pattern></defs><g class="slx-s"></g><g class="slx-g"></g></svg><div class="slx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gS = svg.querySelector('.slx-s'), gG = svg.querySelector('.slx-g'), fade = sceneBox.querySelector('.slx-fade');
    var layer = K.layer(sceneBox);
    function sw(label, items, get, set){
      var g = document.createElement('div'); g.className = 'slx-sw'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); g.setAttribute('data-ls-allchips', '');
      g.innerHTML = items.map(function(x){ return '<button type="button" data-v="' + x[0] + '" aria-pressed="false">' + esc(x[1]) + '</button>'; }).join('');
      g.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('sw'); set(b.getAttribute('data-v')); sync(); xfade(); ease(); });
      function sync(){ [].forEach.call(g.children, function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === get())); }); }
      layer.el.appendChild(g); sync(); return { el: g, sync: sync };
    }
    var swC = sw('Which price control', [['ceiling', 'Price ceiling'], ['floor', 'Price floor']], function(){ return st.ctl.mode; }, function(v){ st.ctl.mode = v; });
    var swT = sw('A tax or a subsidy', [['tax', 'Tax'], ['subsidy', 'Subsidy']], function(){ return st.tax.mode; }, function(v){ st.tax.mode = v; });
    var swR = sw('Trade policy', [['free', 'Free trade'], ['tariff', 'Tariff'], ['quota', 'Quota']], function(){ return st.tr.mode; }, function(v){ st.tr.mode = v; });
    var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'slx-reset'; resetB.textContent = 'Back to the start'; layer.el.appendChild(resetB);
    var lines = document.createElement('div'); lines.className = 'slx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, text: cause0.text, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } } };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec slx-ref';

    // the room left in the stage card under the scene's top (the cause line needs about 70 px), else the window's
    function availH(phone){
      if(phone) return 0;
      var sc = sceneBox.getBoundingClientRect(), body = sceneBox.closest('.ls-stage-body'), bot = window.innerHeight;
      if(body){ var b = body.getBoundingClientRect(); if(b.height > 200) bot = Math.min(bot, b.bottom); }
      return clamp(bot - sc.top - 74, 440, 720);
    }
    function geo(W){
      var g = { W: W, phone: W < 640 };
      if(g.phone){
        g.sw = { x: 8, y: 6 }; g.C = { x0: 6, y0: 60, x1: W - 6, y1: 262 };
        var pw = W - 54 - 50; g.P = { x: 54, y: g.C.y1 + 52, w: pw, h: Math.min(pw * 1.02, 330) };
        g.H = g.P.y + g.P.h + 72; return g;
      }
      var H = availH(false), sw0 = clamp(W * 0.42, 320, 540);
      g.sw = { x: 12, y: 6 }; g.C = { x0: 12, y0: 60, x1: 12 + sw0, y1: H - 12 };
      var gx = g.C.x1 + 84, gw = W - gx - 110, gh = H - 46 - 74, w2 = Math.min(gw, gh * 1.45);
      g.P = { x: gx + Math.max(0, (gw - w2) / 2), y: 46, w: w2, h: gh };
      g.H = H; return g;
    }
    function yTop(){ return st.tab === 'tax' ? 16 : 12; }
    function mapP(){ return D.map(Gm.P, { x0: 0, x1: 100, y0: 0, y1: yTop() }); }

    /* ---------------------------------------------------- the knobs */
    function bnd(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; }
    function vert(){ return -90; }
    var kP = K.handle(layer, { key: 'apmicro-slx-p', label: 'The controlled price: drag it up or down; arrow keys move it 25 cents', value: 5, min: 1.5, max: 9, step: 0.25,
      at: function(){ if(!Gm) return null; var m = mapP(); return [m.X(93), m.Y(st.ctl.sp)]; },
      pick: function(x, y){ var m = mapP(); return clamp(Math.round(m.gy(y) * 4) / 4, 1.5, 9); }, dir: vert,
      valuetext: function(v){ var r = solve({ tab: 'ctl', mode: st.ctl.mode, price: v }); return (st.ctl.mode === 'ceiling' ? 'Price ceiling ' : 'Price floor ') + c2(v) + (r.bind ? ': binding, ' + n0(r.q) + ' bottles sold' : ': not binding, the market price $5.00 stays'); },
      tag: function(v){ return (st.ctl.mode === 'ceiling' ? 'Ceiling ' : 'Floor ') + c2(v); }, tagSide: function(){ return 'up'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('p'); st.ctl.p = st.ctl.sp = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    var kT = K.handle(layer, { key: 'apmicro-slx-t', label: 'The tax or subsidy per bottle: drag the moved supply curve away from S; arrow keys move it 25 cents', value: 0, min: 0, max: 4, step: 0.25,
      at: function(){ if(!Gm) return null; var m = mapP(), s = st.tax.mode === 'subsidy' ? -st.tax.st : st.tax.st; return [m.X(80), m.Y(C0 + s + D0 * 80)]; },
      pick: function(x, y){ var m = mapP(), dy = m.gy(y) - (C0 + D0 * 80); return clamp(Math.round((st.tax.mode === 'subsidy' ? -dy : dy) * 4) / 4, 0, 4); }, dir: vert,
      valuetext: function(v){ var r = solve({ tab: 'tax', mode: st.tax.mode, amount: v, b: st.tax.sb }); return (st.tax.mode === 'subsidy' ? 'Subsidy ' : 'Tax ') + c2(v) + ' a bottle: buyers pay ' + c2(r.pb) + ', sellers get ' + c2(r.ps) + ', ' + n0(r.q) + ' bottles'; },
      tag: function(v){ return (st.tax.mode === 'subsidy' ? 'Subsidy ' : 'Tax ') + c2(v); }, tagSide: function(){ return Gm && Gm.phone ? 'up' : 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('t'); st.tax.t = st.tax.st = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    var kB = K.handle(layer, { key: 'apmicro-slx-b', label: 'How steep demand is: drag it up (steeper, less elastic) or down (flatter, more elastic); it turns about the market point', value: 0.1, min: 0.04, max: 0.2, step: 0.01, quiet: true,
      at: function(){ if(!Gm) return null; var m = mapP(); return [m.X(12), m.Y(pD(mk(st.tax.sb), 12))]; },
      pick: function(x, y){ var m = mapP(); return clamp(Math.round((m.gy(y) - PE) / 38 * 100) / 100, 0.04, 0.2); }, dir: vert,
      valuetext: function(v){ return v > 0.12 ? 'Demand steep (less elastic)' : v < 0.08 ? 'Demand flat (more elastic)' : 'Demand as steep as at the start'; },
      tag: function(v){ return v > 0.115 ? 'Steeper D' : v < 0.085 ? 'Flatter D' : 'Steepness'; }, tagSide: function(){ return 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('b'); st.tax.b = st.tax.sb = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    var kW = K.handle(layer, { key: 'apmicro-slx-w', label: 'The world price: drag it up or down; arrow keys move it 25 cents', value: 3, min: 1.5, max: 9, step: 0.25,
      at: function(){ if(!Gm) return null; var m = mapP(); return [m.X(93), m.Y(st.tr.sw)]; },
      pick: function(x, y){ var m = mapP(); return clamp(Math.round(m.gy(y) * 4) / 4, 1.5, 9); }, dir: vert,
      valuetext: function(v){ var r = solve(trO({ sw: v })); return 'World price ' + c2(v) + (r.exp ? ': exports ' + n0(r.exports) : ': imports ' + n0(r.imports)) + ' bottles'; },
      // review fix M3 (recheck N7: at every width): with a tariff or a quota the domestic price line sits just above the world
      // line, so the tag goes beside the knob, on the green world line, not above it
      tag: function(v){ return 'World ' + c2(v); }, tagSide: function(){ return Gm && st.tab === 'trade' && st.tr.mode !== 'free' && solve(trO()).pdom > st.tr.sw + 0.05 ? 'left' : 'up'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('w'); st.tr.w = st.tr.sw = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    var kF = K.handle(layer, { key: 'apmicro-slx-f', label: 'The tariff per bottle: drag it up or down; arrow keys move it 25 cents', value: 1, min: 0, max: 3, step: 0.25, quiet: true,
      at: function(){ if(!Gm) return null; var m = mapP(); return [m.X(6), m.Y(Math.min(PE, st.tr.sw + st.tr.sf))]; },
      pick: function(x, y){ var m = mapP(); return clamp(Math.round((m.gy(y) - st.tr.sw) * 4) / 4, 0, 3); }, dir: vert,
      valuetext: function(v){ return 'Tariff ' + c2(v) + ' a bottle'; }, tag: function(v){ return 'Tariff ' + c2(v); }, tagSide: function(){ return 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('f'); st.tr.f = st.tr.sf = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    var kQ = K.handle(layer, { key: 'apmicro-slx-q', label: 'The import quota: drag it up (fewer bottles allowed in) or down (more); arrow keys move it 5 bottles', value: 20, min: 0, max: 70, step: 5, quiet: true,
      at: function(){ if(!Gm) return null; var m = mapP(), r = solve(trO()); return [m.X(6), m.Y(r.pdom)]; },
      pick: function(x, y){ var m = mapP(), mm = mk(), P = clamp(m.gy(y), st.tr.sw, PE); return clamp(Math.round((qD(mm, P) - qS(mm, P)) / 5) * 5, 0, 70); }, dir: vert,
      keys: function(v, key){ var d = key === 'ArrowUp' || key === 'ArrowRight' ? -5 : key === 'ArrowDown' || key === 'ArrowLeft' ? 5 : 0; if(!d) return undefined; return clamp(v + d, 0, 70); },
      valuetext: function(v){ return 'Quota: ' + v + ' bottles may come in'; }, tag: function(v){ return 'Quota ' + v; }, tagSide: function(){ return 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('q'); st.tr.q = st.tr.sq = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    function trO(o){ o = o || {}; return { tab: 'trade', mode: st.tr.mode, world: o.sw != null ? o.sw : st.tr.sw, tariff: st.tr.sf, quota: st.tr.sq }; }
    var CUES = {
      ctl: K.cue(layer, { key: 'apmicro-slx', text: 'Drag the price line', side: 'below', at: function(){ if(!Gm) return [0, 0]; var m = mapP(); return [m.X(93), m.Y(st.ctl.sp) + 10]; } }),
      tax: K.cue(layer, { key: 'apmicro-slx-tax', text: 'Drag supply up: a tax', side: 'above', at: function(){ if(!Gm) return [0, 0]; var m = mapP(); return [m.X(80), m.Y(C0 + st.tax.st + D0 * 80) - 10]; } }),
      trade: K.cue(layer, { key: 'apmicro-slx-trade', text: 'Drag the world price', side: 'below', at: function(){ if(!Gm) return [0, 0]; var m = mapP(); return [m.X(93), m.Y(st.tr.sw) + 8]; } })
    };
    function hideCue(u){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].hide(u); }); }
    resetB.addEventListener('click', function(){ hideCue(true);
      if(st.tab === 'ctl'){ st.ctl.p = 5; kP.value(5); }
      else if(st.tab === 'tax'){ st.tax.t = 0; st.tax.b = 0.1; kT.value(0); kB.value(0.1); }
      else { st.tr.w = 3; st.tr.f = 1; st.tr.q = 20; kW.value(3); kF.value(1); kQ.value(20); }
      ease(); });
    // a keyboard step (or a value set from outside) glides; a drag is instant (the knob's onInput sets both)
    [kP, kT, kB, kW, kF, kQ].forEach(function(k){ k.el.addEventListener('keydown', function(){ setTimeout(function(){ syncTargets(); ease(); }, 0); }); });
    function syncTargets(){ st.ctl.p = kP.value(); st.tax.t = kT.value(); st.tax.b = kB.value(); st.tr.w = kW.value(); st.tr.f = kF.value(); st.tr.q = kQ.value(); }

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour(); snap();
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(CUES[v].show() !== false){ paint(); setTimeout(paint, 520); }
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function snap(){ st.ctl.sp = st.ctl.p; st.tax.st = st.tax.t; st.tax.sb = st.tax.b; st.tr.sw = st.tr.w; st.tr.sf = st.tr.f; st.tr.sq = st.tr.q; }
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var moving = false;
        function go(o, k, tk, rate, tol, floor){ var d = o[tk] - o[k]; if(Math.abs(d) < tol){ o[k] = o[tk]; return; } moving = true; o[k] += d * Math.min(1, rate * dt) + Math.sign(d) * Math.min(Math.abs(d), floor * dt); }
        go(st.ctl, 'sp', 'p', 9, 0.003, 0.6); go(st.tax, 'st', 't', 9, 0.003, 0.6); go(st.tax, 'sb', 'b', 9, 0.0003, 0.02); go(st.tr, 'sw', 'w', 9, 0.003, 0.6); go(st.tr, 'sf', 'f', 9, 0.003, 0.6); go(st.tr, 'sq', 'q', 9, 0.05, 8);
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function settled(){ return !st.drag && st.ctl.sp === st.ctl.p && st.tax.st === st.tax.t && st.tax.sb === st.tax.b && st.tr.sw === st.tr.w && st.tr.sf === st.tr.f && st.tr.sq === st.tr.q; }
    function nowO(){ return st.tab === 'ctl' ? { tab: 'ctl', mode: st.ctl.mode, price: st.ctl.sp } : st.tab === 'tax' ? { tab: 'tax', mode: st.tax.mode, amount: st.tax.st, b: st.tax.sb } : trO(); }

    /* ---------------------------------------------------- drawing pieces */
    function pts(m, list){ return list.map(function(p){ return D.r1(m.X(p[0])) + ' ' + D.r1(m.Y(p[1])); }).join(' L'); }
    function poly(m, list, cls){ return '<path class="' + cls + '" d="M' + pts(m, list) + 'Z"/>'; }
    function line(m, x0, y0, x1, y1, cls){ return '<path class="' + cls + '" d="M' + D.r1(m.X(x0)) + ' ' + D.r1(m.Y(y0)) + 'L' + D.r1(m.X(x1)) + ' ' + D.r1(m.Y(y1)) + '"/>'; }
    function clipLine(m, f, x0, x1){ var s = '', pen = false; for(var i = 0; i <= 40; i++){ var x = x0 + (x1 - x0) * i / 40, y = f(x); if(y < m.d.y0 - 1e-9 || y > m.d.y1 + 1e-9){ pen = false; continue; } s += (pen ? 'L' : 'M') + D.r1(m.X(x)) + ' ' + D.r1(m.Y(y)); pen = true; } return s; }
    function centroid(p){ var x = 0, y = 0; p.forEach(function(q){ x += q[0]; y += q[1]; }); return [x / p.length, y / p.length]; }
    function pxArea(m, p){ return area(p.map(function(q){ return [m.X(q[0]), m.Y(q[1])]; })); }
    // the y axis marks, spread so they never touch (a short leader to the true height)
    function ymarks(m, list, B){
      var s = '', L = list.slice().sort(function(a, b){ return m.Y(a.v) - m.Y(b.v); }), prev = -1e9;
      L.forEach(function(k){ var y = m.Y(k.v), ny = Math.max(y, prev + 23); k.ny = ny; prev = ny; });
      for(var i = L.length - 2; i >= 0; i--) if(L[i + 1].ny - L[i].ny < 23) L[i].ny = L[i + 1].ny - 23;
      L.forEach(function(k){ s += D.text(m.r.x - 7, k.ny + 4.5, k.t, { cls: 'slx-num ' + (k.cls || ''), anchor: 'end', fs: 12, w: 800, sub: k.sub }, B); if(Math.abs(k.ny - m.Y(k.v)) > 1) s += '<path class="slx-lead" d="M' + D.r1(m.r.x - 6) + ' ' + D.r1(k.ny) + 'L' + D.r1(m.r.x) + ' ' + D.r1(m.Y(k.v)) + '"/>'; });
      return s;
    }
    function xmarks(m, list, B){
      var s = '', L = list.slice().sort(function(a, b){ return a.v - b.v; }), y = m.Y(0) + 17, prev = -1e9;
      L.forEach(function(k){ var w = D.tw(k.t, 12, 800) + (k.sub ? D.tw(k.sub, 11, 800) : 0), x = Math.max(m.X(k.v), prev + w / 2 + 6); k.nx = x; prev = x + w / 2; });
      // a mark that would touch an axis number drops a line (the number stays)
      L.forEach(function(k){ var o = { cls: 'slx-num ' + (k.cls || ''), anchor: 'middle', fs: 12, w: 800, sub: k.sub }, yy = D.free(D.box(k.nx, y, k.t, o), B) ? y : y + 23; s += '<path class="slx-tick ' + (k.cls || '') + '" d="M' + D.r1(m.X(k.v)) + ' ' + D.r1(m.Y(0)) + 'v5"/>' + D.text(k.nx, yy, k.t, o, B); });
      return s;
    }
    function areaLabels(m, r, B, lim){
      var s = '';
      r.areas.forEach(function(a){
        if(a.v < 0.5) return;
        var c = centroid(a.poly), cx = m.X(c[0]), cy = m.Y(c[1]), big = pxArea(m, a.poly) > (Gm.phone ? 2600 : 3600) && a.id !== 'gain';
        var txt = (Gm.phone && a.id === 'cost' ? 'Cost' : Gm.phone && a.id === 'gain' ? 'Gain' : Gm.phone && a.id === 'rent' ? 'Quota' : NAME[a.id]) + ' ' + d0(a.v);
        var cand = big ? [[cx, cy + 5, 'middle']] : [];
        var bx = a.poly.map(function(q){ return m.X(q[0]); }), by = a.poly.map(function(q){ return m.Y(q[1]); }), x1 = Math.max.apply(null, bx), x0 = Math.min.apply(null, bx), y0 = Math.min.apply(null, by), y1 = Math.max.apply(null, by);
        cand.push([x1 + 8, cy + 4, 'start'], [cx, y0 - 8, 'middle'], [cx, y1 + 17, 'middle'], [x0 - 8, cy + 4, 'end'], [x1 + 8, y0 - 6, 'start'], [x1 + 8, y1 + 14, 'start']);
        var t = D.place(cand, txt, { cls: 'slx-al is-' + a.id, fs: 12.5, w: 900 }, B, lim);
        s += t;
        // a small area labeled outside: a short leader from the label to the area
        var m2 = /x="([\d.-]+)" y="([\d.-]+)"/.exec(t);
        if(m2 && !(big && Math.abs(+m2[1] - cx) < 1 && Math.abs(+m2[2] - cy - 5) < 1)){ var lx = +m2[1], ly = +m2[2] - 4; if(Math.hypot(lx - cx, ly - cy) > 26) s += '<path class="slx-lead is-' + a.id + '" d="M' + D.r1(cx) + ' ' + D.r1(cy) + 'L' + D.r1(lx + (lx > cx ? -4 : lx < cx - 2 ? 4 : 0)) + ' ' + D.r1(ly + (ly < cy ? 6 : -10)) + '"/>'; }
      });
      return s;
    }
    function limOf(m){ return [Math.max(4, m.r.x - 60), m.r.y - 30, Math.min(Gm.W - 4, m.r.x + m.r.w + 104), m.r.y + m.r.h + 44]; }

    /* ---------------------------------------------------- the graph */
    function graph(r, B){
      var m = mapP(), g = '', mm = r.m, lim = limOf(m), ph = Gm.phone, t = r.tab;
      // the tick numbers' room under the axis is kept clear from the start (the axes are drawn last)
      (ph ? [0, 50, 100] : [0, 25, 50, 75, 100]).forEach(function(v){ B.push([m.X(v) - 13, m.Y(0) + 4, m.X(v) + 13, m.Y(0) + 22]); });

      // areas first (under the curves); a subsidy's cost and the gain from trade are hatched over CS and PS
      r.areas.filter(function(a){ return !a.over; }).forEach(function(a){ g += poly(m, a.poly, 'slx-a is-' + a.id); });
      r.areas.filter(function(a){ return a.over; }).forEach(function(a){ g += poly(m, a.poly, 'slx-a is-over is-' + a.id); });
      // demand and supply
      var dF = function(q){ return pD(mm, q); }, sF = function(q){ return pS(mm, q); };
      g += '<path class="slx-d" d="' + clipLine(m, dF, 0, 100) + '"/><path class="slx-s" d="' + clipLine(m, sF, 0, 100) + '"/>';
      B.push([m.X(QE) - 7, m.Y(PE) - 7, m.X(QE) + 7, m.Y(PE) + 7]);
      var marks = [], xm = [];
      if(t === 'ctl'){
        g += line(m, 0, r.p, 100, r.p, 'slx-pl' + (r.bind ? '' : ' is-loose'));
        marks.push({ v: r.p, t: c2(r.p), cls: 'is-ctl' }); if(Math.abs(r.p - PE) > 0.3) marks.push({ v: PE, t: c2(PE), cls: 'is-muted' });
        g += '<circle class="slx-eq" cx="' + D.r1(m.X(QE)) + '" cy="' + D.r1(m.Y(PE)) + '" r="4.5"/>';
        if(r.bind){
          g += '<circle class="slx-dot" cx="' + D.r1(m.X(r.qs)) + '" cy="' + D.r1(m.Y(r.p)) + '" r="5"/><circle class="slx-dot" cx="' + D.r1(m.X(r.qd)) + '" cy="' + D.r1(m.Y(r.p)) + '" r="5"/>';
          g += line(m, r.qs, 0, r.qs, r.p, 'slx-guide') + line(m, r.qd, 0, r.qd, r.p, 'slx-guide');
          xm.push({ v: r.qs, t: ph ? 'Q' : 'Q', sub: 'S', cls: 'is-s' }, { v: r.qd, t: 'Q', sub: 'D', cls: 'is-d' });
          // the shortage or surplus: a bracket between the two quantities, just under the price line (ceiling) or over it (floor)
          var by = r.ceil ? m.Y(r.p) + 16 : m.Y(r.p) - 16, xa = m.X(Math.min(r.qs, r.qd)), xb = m.X(Math.max(r.qs, r.qd));
          if(xb - xa > 16){ g += '<path class="slx-br" d="M' + D.r1(xa) + ' ' + D.r1(by + (r.ceil ? -6 : 6)) + 'V' + D.r1(by) + 'H' + D.r1(xb) + 'V' + D.r1(by + (r.ceil ? -6 : 6)) + '"/>';
            g += D.place([[(xa + xb) / 2, by + (r.ceil ? 15 : -6), 'middle'], [(xa + xb) / 2, by + (r.ceil ? 29 : -20), 'middle'], [xb + 8, by + 4, 'start']], (r.ceil ? 'Shortage ' : 'Surplus ') + n0(Math.abs(r.qd - r.qs)), { cls: 'slx-l2 is-short', fs: 12.5, w: 900 }, B, lim); }
        } else xm.push({ v: QE, t: 'Q', sub: 'E', cls: '' });
        var pl = (r.ceil ? 'P' : 'P'), sub = r.ceil ? 'C' : 'F';
        if(!ph) g += D.place([[m.X(18), m.Y(r.p) - 9, 'start'], [m.X(18), m.Y(r.p) + 18, 'start'], [m.X(60), m.Y(r.p) - 9, 'middle']], (r.ceil ? 'Ceiling' : 'Floor') + (r.bind ? '' : ' (not binding)'), { cls: 'slx-l2 is-ctl', fs: 12.5 }, B, lim);
      } else if(t === 'tax'){
        var s = r.sub ? -r.t : r.t;
        if(r.t > 1e-9){
          var mvF = function(q){ return pS(mm, q) + s; };
          g += '<path class="slx-s2" d="' + clipLine(m, mvF, 0, 100) + '"/>';
          g += line(m, 0, r.pb, r.q, r.pb, 'slx-guide') + line(m, 0, r.ps, r.q, r.ps, 'slx-guide') + line(m, r.q, 0, r.q, Math.max(r.pb, r.ps), 'slx-guide');
          g += '<circle class="slx-dot" cx="' + D.r1(m.X(r.q)) + '" cy="' + D.r1(m.Y(r.pb)) + '" r="5"/><circle class="slx-dot is-s" cx="' + D.r1(m.X(r.q)) + '" cy="' + D.r1(m.Y(r.ps)) + '" r="5"/>';
          marks.push({ v: r.pb, t: c2(r.pb), sub: '', cls: 'is-b' }, { v: r.ps, t: c2(r.ps), cls: 'is-sp' });
          if(Math.abs(r.pb - PE) > 0.25 && Math.abs(r.ps - PE) > 0.25) marks.push({ v: PE, t: c2(PE), cls: 'is-muted' });
          xm.push({ v: r.q, t: 'Q', sub: r.sub ? 'SUB' : 'T', cls: '' });
          g += '<circle class="slx-eq" cx="' + D.r1(m.X(QE)) + '" cy="' + D.r1(m.Y(PE)) + '" r="4.5"/>';
          g += lab(m, B, r.sub ? 'S − subsidy' : 'S + tax', mvF, 'slx-l is-s2', lim);
          // who pays: two brackets on the y axis side of the wedge, buyers' part and sellers' part
          var bx2 = m.X(r.q) + 12;
          if(Math.abs(r.pb - r.ps) > 0.2){
            g += '<path class="slx-br is-b" d="M' + D.r1(bx2) + ' ' + D.r1(m.Y(r.pb)) + 'h5V' + D.r1(m.Y(PE)) + 'h-5"/><path class="slx-br is-sp" d="M' + D.r1(bx2 + 4) + ' ' + D.r1(m.Y(PE)) + 'h5V' + D.r1(m.Y(r.ps)) + 'h-5"/>';
          }
        } else { marks.push({ v: PE, t: c2(PE), cls: '' }); xm.push({ v: QE, t: 'Q', sub: 'E', cls: '' }); g += '<circle class="slx-eq" cx="' + D.r1(m.X(QE)) + '" cy="' + D.r1(m.Y(PE)) + '" r="4.5"/>'; }
      } else {
        g += line(m, 0, r.pw, 100, r.pw, 'slx-wl');
        marks.push({ v: r.pw, t: c2(r.pw), cls: 'is-w' });
        if(r.pdom > r.pw + 1e-6){ g += line(m, 0, r.pdom, 100, r.pdom, 'slx-tl'); marks.push({ v: r.pdom, t: c2(r.pdom), cls: 'is-t' }); }
        if(Math.abs(r.pw - PE) > 0.3 && Math.abs(r.pdom - PE) > 0.3) marks.push({ v: PE, t: c2(PE), cls: 'is-muted' });
        g += '<circle class="slx-eq" cx="' + D.r1(m.X(QE)) + '" cy="' + D.r1(m.Y(PE)) + '" r="4.5"/>';
        if(Math.abs(r.pw - PE) > 1e-6){
          g += '<circle class="slx-dot is-s" cx="' + D.r1(m.X(r.qs)) + '" cy="' + D.r1(m.Y(r.pdom)) + '" r="5"/><circle class="slx-dot" cx="' + D.r1(m.X(r.qd)) + '" cy="' + D.r1(m.Y(r.pdom)) + '" r="5"/>';
          g += line(m, r.qs, 0, r.qs, r.pdom, 'slx-guide') + line(m, r.qd, 0, r.qd, r.pdom, 'slx-guide');
          xm.push({ v: r.qs, t: 'Q', sub: 'S', cls: 'is-s' }, { v: r.qd, t: 'Q', sub: 'D', cls: 'is-d' });
          var yb = m.Y(r.pdom) + (r.exp ? -16 : 16), xa2 = m.X(Math.min(r.qs, r.qd)), xb2 = m.X(Math.max(r.qs, r.qd));
          if(xb2 - xa2 > 16){ g += '<path class="slx-br is-imp" d="M' + D.r1(xa2) + ' ' + D.r1(yb + (r.exp ? 6 : -6)) + 'V' + D.r1(yb) + 'H' + D.r1(xb2) + 'V' + D.r1(yb + (r.exp ? 6 : -6)) + '"/>';
            if(!ph) g += D.place([[(xa2 + xb2) / 2, yb + (r.exp ? -6 : 15), 'middle'], [(xa2 + xb2) / 2, yb + (r.exp ? -20 : 29), 'middle'], [xb2 + 8, yb + 4, 'start']], (r.exp ? 'Exports ' + n0(r.exports) : 'Imports ' + n0(r.imports)), { cls: 'slx-l2 is-imp', fs: 12.5, w: 900 }, B, lim); }
        } else xm.push({ v: QE, t: 'Q', sub: 'E', cls: '' });
        if(!ph) g += D.place([[m.X(14), m.Y(r.pw) + 18, 'start'], [m.X(14), m.Y(r.pw) - 8, 'start'], [m.X(70), m.Y(r.pw) + 18, 'middle']], ph ? 'World' : 'World price', { cls: 'slx-l2 is-w', fs: 12.5 }, B, lim);
        if(!ph && r.pdom > r.pw + 0.2) g += D.place([[m.X(92), m.Y(r.pdom) - 8, 'end'], [m.X(70), m.Y(r.pdom) - 8, 'middle']], st.tr.mode === 'tariff' ? (ph ? 'With tariff' : 'World + tariff') : (ph ? 'With quota' : 'Price with quota'), { cls: 'slx-l2 is-t', fs: 12.5 }, B, lim);
      }
      g += lab(m, B, 'D', dF, 'slx-l is-d', lim) + lab(m, B, 'S', sF, 'slx-l is-s', lim);
      // the axes last but under everything else: a tick number where a Q mark sits is left out (the mark names it)
      var ticks = (ph ? [0, 50, 100] : [0, 25, 50, 75, 100]).filter(function(v){ return !xm.some(function(k){ return Math.abs(m.X(k.v) - m.X(v)) < 24; }); });
      g = D.axes(m, { xt: ticks, yt: [], yTitle: 'Price' }, B) + g;
      g += ymarks(m, marks, B) + xmarks(m, xm, B);
      // the quantity axis title under the marks' second row (a mark that would touch a number drops a line), slid
      // left along that row when a dropped mark is under its right end
      g += D.place([[m.r.x + m.r.w + 4, m.Y(0) + 62, 'end'], [m.X(50), m.Y(0) + 62, 'middle'], [m.r.x, m.Y(0) + 62, 'start']], ph ? 'Bottles' : 'Bottles of iced tea', { cls: 'dw-title', fs: 13 }, B);
      g += areaLabels(m, r, B, lim);
      return g;
    }
    function lab(m, B, txt, f, cls, lim){
      var xs = [96, 90, 84, 76, 68, 58, 46, 34], c = [];
      xs.forEach(function(x){ var y = f(x); if(y > m.d.y1 - 0.3 || y < m.d.y0 + 0.2) return; c.push([m.X(x) + 8, m.Y(y) - 8, 'start'], [m.X(x) - 8, m.Y(y) - 8, 'end'], [m.X(x) + 8, m.Y(y) + 18, 'start'], [m.X(x) - 8, m.Y(y) + 18, 'end']); });
      // a curve that leaves through the top: by its top end
      for(var x = 0; x <= 100; x += 2){ var y = f(x); if(y <= m.d.y1 && y >= m.d.y0){ c.push([m.X(x) + 8, m.Y(y) + 4, 'start']); break; } }
      return c.length ? D.place(c, txt, { cls: cls, fs: 14.5 }, B, lim) : '';
    }

    /* ---------------------------------------------------- the fair */
    function person(x, y, h, cls){ var hr = h * 0.16; return '<g class="slx-p ' + cls + '"><circle cx="' + D.r1(x) + '" cy="' + D.r1(y - h + hr) + '" r="' + D.r1(hr) + '"/><path d="M' + D.r1(x - h * 0.2) + ' ' + D.r1(y) + 'v' + D.r1(-h * 0.42) + 'a' + D.r1(h * 0.2) + ' ' + D.r1(h * 0.2) + ' 0 0 1 ' + D.r1(h * 0.4) + ' 0v' + D.r1(h * 0.42) + 'z"/></g>'; }
    function bottle(x, y, s, cls){ return '<g class="slx-bt ' + (cls || '') + '"><rect x="' + D.r1(x - s * 0.22) + '" y="' + D.r1(y - s) + '" width="' + D.r1(s * 0.44) + '" height="' + D.r1(s * 0.78) + '" rx="' + D.r1(s * 0.12) + '"/><rect class="slx-btc" x="' + D.r1(x - s * 0.1) + '" y="' + D.r1(y - s * 1.16) + '" width="' + D.r1(s * 0.2) + '" height="' + D.r1(s * 0.2) + '"/></g>'; }
    function crate(x, y, w, cls){ var h = w * 0.62; return '<g class="slx-cr ' + (cls || '') + '"><rect x="' + D.r1(x - w / 2) + '" y="' + D.r1(y - h) + '" width="' + D.r1(w) + '" height="' + D.r1(h) + '" rx="2"/><path d="M' + D.r1(x - w / 2 + 2) + ' ' + D.r1(y - h / 2) + 'H' + D.r1(x + w / 2 - 2) + '"/></g>'; }
    function fair(r, B){
      var C = Gm.C, ph = Gm.phone, s = '', W = C.x1 - C.x0, H = C.y1 - C.y0, t = r.tab, mm = r.m;
      s += '<rect class="slx-sky" x="' + D.r1(C.x0) + '" y="' + D.r1(C.y0) + '" width="' + D.r1(W) + '" height="' + D.r1(H) + '" rx="12"/>';
      var side = t === 'ctl' ? 0 : ph ? 78 : 112, cw = (W - 16 - side) / 10, x0 = C.x0 + 8 + cw / 2;
      var rowH = (H - 26) / 2, yb = C.y0 + 22 + rowH, ys = C.y1 - 6, ph0 = Math.min(ph ? 26 : 48, rowH * 0.3), barMax = rowH - ph0 - 32, kpx = barMax / 9.5;
      s += '<rect class="slx-ground" x="' + D.r1(C.x0) + '" y="' + D.r1(yb + 1) + '" width="' + D.r1(W) + '" height="5"/><rect class="slx-ground" x="' + D.r1(C.x0) + '" y="' + D.r1(ys + 1) + '" width="' + D.r1(W) + '" height="5" rx="2"/>';
      var pb = r.pb != null ? r.pb : r.pdom, psl = r.ps != null ? r.ps : r.pdom;
      var served = Math.round(clamp(r.q, 0, 100) / 10);
      var wantB = t === 'ctl' && r.bind && r.ceil ? Math.round(clamp(r.qd, 0, 100) / 10) : served;
      var sellDom = t === 'trade' ? Math.round(clamp(r.qs, 0, 100) / 10) : served;
      var willS = t === 'ctl' && r.bind && !r.ceil ? Math.round(clamp(r.qs, 0, 100) / 10) : sellDom;
      var fs = ph ? 11 : 12;
      s += D.text(C.x0 + 10, C.y0 + 15, ph ? 'Buyers, by what they would pay' : 'Buyers, in order of what they would pay', { cls: 'slx-st', fs: fs, w: 800 }, B);
      s += D.text(C.x0 + 10, yb + 21, ph ? 'Sellers, by cost' : 'Sellers, in order of what a bottle costs them', { cls: 'slx-st', fs: fs, w: 800 }, B);
      for(var i = 0; i < 10; i++){
        var cx = x0 + i * cw, wtp = pD(mm, 10 * i + 5), cost = pS(mm, 10 * i + 5);
        // buyers: served (bottle and a green bar of surplus), wanting but none (a shortage), priced out (faded)
        var bs = i < served ? 'is-buy' : i < wantB ? 'is-short' : 'is-out', gone = wtp < 0.05;
        if(!gone) s += person(cx, yb, ph0, bs);
        if(i < served) s += bottle(cx + ph0 * 0.32, yb - ph0 * 0.22, ph0 * 0.36, 'is-tea');
        if(bs === 'is-short') s += '<path class="slx-x" d="M' + D.r1(cx + ph0 * 0.2) + ' ' + D.r1(yb - ph0 * 0.62) + 'l7 7m0 -7l-7 7"/>';
        var sy = yb - ph0 - 4;
        if(!gone){ s += '<g class="slx-sign"><rect x="' + D.r1(cx - cw / 2 + 2) + '" y="' + D.r1(sy - 15) + '" width="' + D.r1(cw - 4) + '" height="15" rx="3"/></g>';
        // two decimals on a phone too (review: "$9.5" read as a misprint); the narrow sign drops the "$", as a price tag does
        s += D.text(cx, sy - 3.6, ph ? tag2(wtp) : c2(wtp), { cls: 'slx-signt' + (bs === 'is-out' ? ' is-out' : ''), anchor: 'middle', fs: 11, w: 800 }); }
        if(i < served){ var hb = Math.max(0, (wtp - pb) * kpx); if(hb > 0.5) s += '<rect class="slx-bar is-cs" x="' + D.r1(cx - cw * 0.2) + '" y="' + D.r1(sy - 18 - hb) + '" width="' + D.r1(cw * 0.4) + '" height="' + D.r1(hb) + '" rx="1.5"/>'; }
        // sellers: a stand; selling (a crate out front and a gold bar), unsold crates (a surplus), or closed (cost above the price)
        var ss = i < sellDom ? 'is-sell' : i < willS ? 'is-unsold' : 'is-closed', sw0 = Math.min(cw - 6, ph ? 28 : 40), sh0 = ph0 * 0.9;
        s += '<g class="slx-stand ' + ss + '"><rect x="' + D.r1(cx - sw0 / 2) + '" y="' + D.r1(ys - sh0 * 0.62) + '" width="' + D.r1(sw0) + '" height="' + D.r1(sh0 * 0.62) + '"/><path class="slx-aw' + (i % 2 ? ' is-b' : '') + '" d="M' + D.r1(cx - sw0 / 2 - 2) + ' ' + D.r1(ys - sh0 * 0.62) + 'l' + D.r1(sw0 / 2 + 2) + ' ' + D.r1(-sh0 * 0.34) + 'l' + D.r1(sw0 / 2 + 2) + ' ' + D.r1(sh0 * 0.34) + 'z"/></g>';
        if(ss !== 'is-closed') s += crate(cx, ys, Math.min(cw * 0.5, 18), ss === 'is-unsold' ? 'is-unsold' : '');
        var ty = ys - sh0 - 4;
        s += '<g class="slx-sign is-cost"><rect x="' + D.r1(cx - cw / 2 + 2) + '" y="' + D.r1(ty - 15) + '" width="' + D.r1(cw - 4) + '" height="15" rx="3"/></g>';
        s += D.text(cx, ty - 3.6, ph ? tag2(cost) : c2(cost), { cls: 'slx-signt' + (ss === 'is-closed' ? ' is-out' : ''), anchor: 'middle', fs: 11, w: 800 });
        if(i < sellDom){ var hs = Math.max(0, (psl - cost) * kpx); if(hs > 0.5) s += '<rect class="slx-bar is-ps" x="' + D.r1(cx - cw * 0.2) + '" y="' + D.r1(ty - 18 - hs) + '" width="' + D.r1(cw * 0.4) + '" height="' + D.r1(hs) + '" rx="1.5"/>'; }
      }
      // the right side: the tax collector's jar or the subsidy's purse; the dock with imported (or exported) crates
      var rx = C.x1 - side + 4, rw = side - 12;
      if(t === 'tax'){
        // a coin for every $10 collected (or paid out), four to a row, in a jar sized for the largest amount
        var rev = r.v.rev || r.v.cost || 0, coins = Math.round(rev / 10), jx = rx + rw / 2, jy = ys - 2, cr = ph ? 5 : 7, per = 4, jw = per * cr * 2.3 + 8, jh = 6 * cr * 2.15 + 10;
        s += '<path class="slx-jar' + (r.sub ? ' is-purse' : '') + '" d="M' + D.r1(jx - jw / 2) + ' ' + D.r1(jy - jh) + 'h' + D.r1(jw) + 'v' + D.r1(jh - 6) + 'q0 6 -6 6h' + D.r1(-jw + 12) + 'q-6 0 -6 -6z"/>';
        for(var k = 0; k < coins; k++){ var col = k % per, row = Math.floor(k / per); s += '<circle class="slx-coin" cx="' + D.r1(jx - jw / 2 + 4 + cr * 1.15 + col * cr * 2.3) + '" cy="' + D.r1(jy - 5 - cr - row * cr * 2.15) + '" r="' + D.r1(cr) + '"/>'; }
        s += D.text(jx, C.y0 + 15, r.sub ? (ph ? 'Paid out' : 'Government pays') : (ph ? 'Collected' : 'Government collects'), { cls: 'slx-st', anchor: 'middle', fs: 11, w: 800 }, B);
        s += D.text(jx, C.y0 + 37, d0(rev), { cls: 'slx-st ' + (r.sub ? 'is-cost' : 'is-rev'), anchor: 'middle', fs: 12.5, w: 900 }, B);
        s += D.text(jx, C.y0 + 59, ph ? 'coin $10' : 'each coin $10', { cls: 'slx-st is-muted', anchor: 'middle', fs: 11, w: 700 }, B);
      } else if(t === 'trade'){
        var imp = Math.max(0, served - sellDom), ex = Math.max(0, sellDom - served), n = r.exp ? ex : imp, dx = rx + rw / 2, dy = ys;
        // a ship at the dock (the bottom row: it sells beside the stands) with a crate for every 10 bottles
        var shw = Math.min(rw, 100), shx = dx - shw / 2;
        s += '<rect class="slx-water" x="' + D.r1(rx - 2) + '" y="' + D.r1(ys - 6) + '" width="' + D.r1(rw + 6) + '" height="12" rx="3"/>';
        s += '<path class="slx-ship" d="M' + D.r1(shx) + ' ' + D.r1(dy - 22) + 'h' + D.r1(shw) + 'l-10 18h' + D.r1(-shw + 20) + 'z"/>';
        var cwd = Math.min(21, (shw - 22) / 4);
        for(var j = 0; j < n; j++){ var cc = j % 4, rr2 = Math.floor(j / 4); s += crate(shx + 10 + cwd / 2 + cc * (cwd + 1), dy - 22 - rr2 * (cwd * 0.62 + 1), cwd, r.exp ? 'is-exp' : 'is-imp'); }
        s += D.text(dx, C.y0 + 15, r.exp ? (ph ? 'Ship out' : 'Ship leaving') : (ph ? 'Ship in' : 'Ship arriving'), { cls: 'slx-st', anchor: 'middle', fs: 11, w: 800 }, B);
        s += D.text(dx, C.y0 + 37, (r.exp ? 'Exports ' + n0(r.exports) : 'Imports ' + n0(r.imports)), { cls: 'slx-st is-imp', anchor: 'middle', fs: 12, w: 900 }, B);
        if(!r.exp && r.pdom > r.pw + 1e-6 && st.tr.mode !== 'free'){ var vv = st.tr.mode === 'tariff' ? r.v.rev || 0 : r.v.rent || 0; s += D.text(dx, C.y0 + 59, (st.tr.mode === 'tariff' ? (ph ? 'Tariff ' : 'Tariff revenue ') : (ph ? 'Holders ' : 'License holders ')) + d0(vv), { cls: 'slx-st ' + (st.tr.mode === 'tariff' ? 'is-rev' : 'is-rent'), anchor: 'middle', fs: 11.5, w: 900 }, B); }
      } else {
        var bn = (r.ceil ? 'Price ceiling ' : 'Price floor ') + c2(r.p) + (r.bind ? '' : ' (not binding)');
        s += D.text(C.x1 - 10, C.y0 + 15, bn, { cls: 'slx-st is-ctl', anchor: 'end', fs: fs, w: 900 }, B);
      }
      return s;
    }

    /* ---------------------------------------------------- paint */
    var lastS = null, lastG = null, lastR = null;
    function paint(){
      if(!Gm) return;
      var t = st.tab, B = [], r = solve(nowO()), rest = settled();
      lastR = r;
      swC.el.hidden = t !== 'ctl'; swT.el.hidden = t !== 'tax'; swR.el.hidden = t !== 'trade';
      kP.hide(t !== 'ctl'); kT.hide(t !== 'tax'); kB.hide(t !== 'tax'); kW.hide(t !== 'trade'); kF.hide(!(t === 'trade' && st.tr.mode === 'tariff')); kQ.hide(!(t === 'trade' && st.tr.mode === 'quota'));
      // the knobs' boxes: labels keep clear of them
      // the first-visit cue is a box the labels keep clear of (it never covers a label)
      var cq = sceneBox.querySelector('.tk2-cue'); if(cq && CUES[t].active()){ var qa = cq.getBoundingClientRect(), qb = sceneBox.getBoundingClientRect(); if(qa.width) B.push([qa.left - qb.left - 2, qa.top - qb.top - 2, qa.right - qb.left + 2, qa.bottom - qb.top + 2]); }
      // the knobs and their tags are boxes the labels keep clear of
      [kP, kT, kB, kW, kF, kQ].forEach(function(k){ if(k.el.hidden || !k.knob) return; var b = sceneBox.getBoundingClientRect(); [k.knob].concat([].slice.call(k.el.querySelectorAll('.tk2-tag'))).forEach(function(e){ var a = e.getBoundingClientRect(); if(a.width) B.push([a.left - b.left - 3, a.top - b.top - 3, a.right - b.left + 3, a.bottom - b.top + 3]); }); });
      var s = fair(r, B), g = graph(r, B);
      if(s !== lastS){ lastS = s; gS.innerHTML = s; } if(g !== lastG){ lastG = g; gG.innerHTML = g; }
      causeOf(r, rest);
      svg.setAttribute('aria-label', labelOf(r));
      placeCtl();
      Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].place(); });
    }
    function labelOf(r){
      var v = r.v, parts = ['Consumer surplus ' + d0(v.cs || 0), 'producer surplus ' + d0(v.ps || 0)];
      if(v.rev) parts.push((r.tab === 'trade' ? 'tariff revenue ' : 'tax revenue ') + d0(v.rev)); if(v.cost) parts.push('subsidy cost ' + d0(v.cost)); if(v.rent) parts.push('quota holders ' + d0(v.rent)); if(v.gain) parts.push('gain from trade ' + d0(v.gain)); if(v.dwl) parts.push('deadweight loss ' + d0(v.dwl));
      return n0(r.q) + ' bottles sold. ' + parts.join(', ') + '.';
    }
    function causeOf(r, rest){
      if(!rest && !st.drag){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      var ph = Gm.phone, P = [], v = r.v;
      if(r.tab === 'ctl'){
        P.push({ t: (r.ceil ? 'Ceiling ' : 'Floor ') + c2(r.p), role: 'ctl' });
        if(!r.bind){ P.push({ t: (r.ceil ? 'above' : 'below') + ' $5.00: not binding', role: 'muted' }, { t: 'CS ' + d0(v.cs) + ', PS ' + d0(v.ps), role: 'cs' }); }
        else { P.push({ t: (ph ? '' : 'sellers offer ') + n0(r.qs) + (ph ? ' offered, ' : ', buyers want ') + n0(r.qd) + (ph ? ' wanted' : ''), role: 'q' }, { t: (r.ceil ? 'shortage ' : 'surplus ') + n0(Math.abs(r.qd - r.qs)), role: 'short' }, { t: 'DWL ' + d0(v.dwl), role: 'dwl' }); }
      } else if(r.tab === 'tax'){
        if(r.t < 1e-9) P.push({ t: 'No ' + (r.sub ? 'subsidy' : 'tax'), role: 'muted' }, { t: '50 bottles at $5.00', role: 'q' }, { t: 'CS ' + d0(v.cs) + ', PS ' + d0(v.ps), role: 'cs' });
        else { P.push({ t: (r.sub ? 'Subsidy ' : 'Tax ') + c2(r.t), role: r.sub ? 'cost' : 'rev' }, { t: (ph ? 'pay ' : 'buyers pay ') + c2(r.pb) + (ph ? ', get ' : ', sellers get ') + c2(r.ps), role: 'p' }, { t: n0(Math.abs(r.q - QE)) + (r.sub ? ' more' : ' fewer') + (ph ? '' : ' bottles'), role: 'q' }, { t: 'DWL ' + d0(v.dwl), role: 'dwl' }); }
      } else {
        P.push({ t: 'World ' + c2(r.pw), role: 'w' });
        if(Math.abs(r.pw - PE) < 1e-6) P.push({ t: 'same as home: no trade', role: 'muted' });
        else if(r.exp) P.push({ t: 'exports ' + n0(r.exports), role: 'imp' }, { t: 'gain ' + d0(v.gain), role: 'gain' });
        else if(st.tr.mode === 'free') P.push({ t: 'imports ' + n0(r.imports), role: 'imp' }, { t: (ph ? 'gain ' : 'gain from trade ') + d0(v.gain), role: 'gain' });
        else if(r.pdom <= r.pw + 1e-6) P.push({ t: st.tr.mode === 'tariff' ? 'no tariff' : 'quota above imports: no effect', role: 'muted' }, { t: 'imports ' + n0(r.imports), role: 'imp' });
        else P.push({ t: (st.tr.mode === 'tariff' ? 'tariff ' + c2(st.tr.sf) : 'quota ' + n0(st.tr.sq)) + (ph ? '' : ': price ' + c2(r.pdom)), role: 't' }, { t: 'imports ' + n0(r.imports), role: 'imp' }, { t: 'DWL ' + d0(v.dwl || 0), role: 'dwl' });
      }
      cause.set(P); live.textContent = cause.text();
    }
    function placeCtl(){
      var g = Gm, sws = [swC, swT, swR];
      sws.forEach(function(x){ x.el.style.left = g.sw.x + 'px'; x.el.style.top = g.sw.y + 'px'; });
      var m = mapP();
      resetB.style.left = (g.phone ? g.W - 146 : g.P.x + g.P.w - 120) + 'px'; resetB.style.top = (g.phone ? g.C.y1 + 6 : 6) + 'px';
      [kP, kT, kB, kW, kF, kQ].forEach(function(k){ if(!k.el.hidden) k.place(); });
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm) return;
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      D.reset(); lastS = lastG = null; paint(); paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function boxOf(r){ var b = sceneBox.getBoundingClientRect(); return { left: b.left + r.x, top: b.top + r.y, right: b.left + r.x + r.w, bottom: b.top + r.y + r.h, width: r.w, height: r.h }; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var t = st.tab, C = Gm.C, steps = t === 'ctl' ? [
        { id: 'p', text: 'Drag the price line. Below $5.00 a ceiling binds: buyers want more than sellers offer (a shortage).', target: function(){ return knobEl(kP); } },
        { id: 'sw', text: 'Switch to a floor: above $5.00 it binds and sellers offer more than buyers want (a surplus).', target: function(){ return swC.el; } },
        { id: 'fair', text: 'The fair is the same market: blue bars are each buyer’s surplus, gold bars each seller’s. The red triangle is lost.', target: function(){ return boxOf({ x: C.x0, y: C.y0, w: C.x1 - C.x0, h: C.y1 - C.y0 }); } }]
        : t === 'tax' ? [{ id: 't', text: 'Drag the moved supply curve up: that is the tax on each bottle. Buyers pay more, sellers keep less.', target: function(){ return knobEl(kT); } },
          { id: 'b', text: 'Make demand steeper (less elastic): buyers then pay more of the tax.', target: function(){ return knobEl(kB); } },
          { id: 'sw', text: 'Switch to a subsidy: its cost is the hatched rectangle, and the loss is past 50 bottles.', target: function(){ return swT.el; } }]
        : [{ id: 'w', text: 'Drag the world price. Below $5.00 the country imports; buyers gain more than sellers lose.', target: function(){ return knobEl(kW); } },
           { id: 'sw', text: 'Add a tariff or a quota: the price at home rises, imports fall, and two triangles are lost.', target: function(){ return swR.el; } },
           { id: 'fair', text: 'The ship brings a crate for every 10 bottles imported.', target: function(){ return boxOf({ x: C.x0, y: C.y0, w: C.x1 - C.x0, h: C.y1 - C.y0 }); } }];
      tour = K.tour({ key: 'apmicro-slx-' + t, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      ref.innerHTML = '<p class="slx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Consumer and producer surplus</h3><p>Each buyer in the fair stands for 10 bottles and holds a sign with the most they would pay; in that order they are the demand curve. A buyer’s surplus is what they would pay minus the price (the blue bar); added up over everyone who buys it is consumer surplus, the area under demand and above the price, out to the quantity sold. Each stand’s sign is what a bottle costs it; in that order they are supply. Producer surplus is the price sellers get minus that cost (the gold bars), the area above supply and below the price.</p>' +
        '<h3 class="ls-h">Price ceilings and floors</h3><p>A ceiling binds only below the equilibrium price ($5.00 here) and a floor only above it. A binding ceiling: sellers offer less and buyers want more, a shortage (buyers with empty hands); only the quantity supplied is sold. A binding floor: a surplus (unsold crates); only the quantity demanded is sold. Either way some trades worth more to buyers than they cost no longer happen: the deadweight loss, the triangle between demand and supply from the quantity sold out to 50. Part of the surplus also moves from one side to the other. Under a binding ceiling, consumer surplus is counted as if the few bottles go to the buyers who value them most, as the exam counts it; if they went to others, buyers would gain less.</p>' +
        '<h3 class="ls-h">Taxes and subsidies</h3><p>A tax of t on each bottle moves supply up by t (S + tax). Buyers pay the price on demand at the new quantity; sellers keep that price minus the tax. Tax revenue is the tax times the quantity after the tax: the rectangle between the two prices. The deadweight loss is the triangle out to 50. The side that is less elastic (steeper) pays more of the tax: make demand steeper and buyers’ share grows. A subsidy moves supply down: more is sold, buyers pay less and sellers get more; its cost is the whole rectangle between the two prices out to the new, larger quantity (hatched, it covers part of both surpluses), and the deadweight loss is the triangle beyond 50, where a bottle costs more to make than it is worth to buyers.</p>' +
        '<h3 class="ls-h">Trade, tariffs and quotas</h3><p>At a world price below $5.00 buyers buy at the world price; home sellers supply only what they can at that price, and the rest is imported. Consumer surplus grows by more than producer surplus shrinks: the gain from trade is the hatched triangle. A tariff raises the price at home by the tariff: imports fall, the government collects the tariff on the imports left, and two triangles are lost (units now made at home at a cost above the world price, and purchases buyers give up). A quota does the same by a limit on imports: the price rises until imports equal the quota, and the rectangle goes to whoever holds the licenses to import. Above $5.00 the country exports instead.</p>' +
        '<h3 class="ls-h">The numbers</h3><p>Teaching values for an invented street fair: demand P = 10 − 0.10Q at the start (the steepness knob turns it about the market point, from P = 7 − 0.04Q to P = 15 − 0.20Q), supply P = 1 + 0.08Q, so 50 bottles sell at $5.00 with consumer surplus $125 and producer surplus $100. Every area on the graph is worked out from its corners, so the number on it is its size. In the fair, each buyer and each stand is 10 bottles (the counts are the quantities rounded to tens), and each bar is drawn for the buyer’s or seller’s middle bottle.</p>' +
        '<p class="ls-sub">Tapping an area to show it alone is gone from Explore: each area carries its own name and size on the graph, and Test yourself asks you to shade each one (all seven old kinds of problem are there).</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    refHtml();

    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ D.reset(); lastS = lastG = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); if(CUES[st.tab].show() !== false){ paint(); setTimeout(paint, 520); } }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; snap(); st.drag = false; stopTour(); hideCue(false); }
    }
    window.__slx = { G: function(){ return Gm; }, S: function(){ return st; }, R: function(){ return lastR; }, busy: function(){ return !!raf; },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.cmode){ st.ctl.mode = o.cmode; swC.sync(); } if(o.tmode){ st.tax.mode = o.tmode; swT.sync(); } if(o.rmode){ st.tr.mode = o.rmode; swR.sync(); }
        if(o.p != null){ st.ctl.p = st.ctl.sp = o.p; kP.value(o.p); } if(o.t != null){ st.tax.t = st.tax.st = o.t; kT.value(o.t); } if(o.b != null){ st.tax.b = st.tax.sb = o.b; kB.value(o.b); }
        if(o.w != null){ st.tr.w = st.tr.sw = o.w; kW.value(o.w); } if(o.f != null){ st.tr.f = st.tr.sf = o.f; kF.value(o.f); } if(o.q != null){ st.tr.q = st.tr.sq = o.q; kQ.value(o.q); }
        paint(); },
      model: { solve: solve, mk: mk, pD: pD, pS: pS, area: area, nowO: nowO } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  function legendHtml(rows){
    return '<dl class="sl-leg" aria-label="Values on the graph (prices in dollars, quantities in units)">' + rows.map(function(r){ return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>';
  }
  function quiz(host, data){
    T.drill(host, data, { slug: 'surplus-lab', noun: 'drill',
      generate: function(r, ctx, type){ return S.generate(r, ctx, type); },
      types: [{ value: 'surplus', label: 'Surplus at equilibrium' }, { value: 'control', label: 'Price ceilings and floors' }, { value: 'tax', label: 'Taxes' }, { value: 'incidence', label: 'Who pays a tax' },
        { value: 'subsidy', label: 'Subsidies' }, { value: 'trade', label: 'Free trade' }, { value: 'tariff', label: 'Tariffs' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { surplus: 'Surplus at equilibrium', control: 'A price control', tax: 'A per-unit tax', incidence: 'Who pays a tax', subsidy: 'A per-unit subsidy', trade: 'Free trade', tariff: 'A tariff' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        api.gbox = null;
        var f = document.createElement('figure');
        f.className = 'cd-fig sl-qfig';
        el.appendChild(f);
        if(p.table){ f.innerHTML = T.wrapTables(p.table); return; }
        if(!p.figure) return;
        // The graph sits straight in the figure (the shared stage styles size
        // a .cd-fig > .mic-graph), the legend under it.
        var g = document.createElement('div');
        // the same structure a mounted graph has, so the stage sizes it the same way
        g.className = 'mic-graph sl-qgraph';
        g.innerHTML = '<div class="mic-gr-stage">' + G.svg(Object.assign({}, p.figure.spec, { do: ['shade'] }), { letters: true }, { label: p.figure.alt }) + '</div>';
        f.appendChild(g);
        f.insertAdjacentHTML('beforeend', legendHtml(p.figure.legend));
        api.gbox = g; api.fig = f;
      },
      // Each shade step gets a fresh graph in the figure, so the shading of
      // one step never carries into the next.
      graphHost: function(s, api){
        if(!api.gbox) return null;
        var d = document.createElement('div');
        api.fig.replaceChild(d, api.gbox);
        api.gbox = d;
        return d;
      }
    });
  }
})();
