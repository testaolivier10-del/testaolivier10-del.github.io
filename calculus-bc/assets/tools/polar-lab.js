/* Polar lab, tools v2 (docs/tools-v2-calcbc-polar-lab-brief.md; the standard: docs/tools-v2-standard.md). On the shared
   kit (assets/course/tool-kit2.js) through AB's course adapter ApCalcTools.studioKit2 (BC runs AB's runtime). OWNED BY
   THIS TOOL ONLY. Model: ApCalcMath.polarLab (calculus-bc/assets/tools/math/polar-lab.js).

   EXPLORE (free play, nothing graded, no side panel), two tabs:
   1. Sweep the area: a lawn sprinkler at the pole of a polar grid. Its arm points along θ (the knob on the stone ring
      around the lawn) and its jet reaches exactly r (on the opposite side when r < 0). The lawn it has watered from α
      to θ darkens: that is ½∫ r² dθ so far; grass watered twice (a stretch traced twice) is darker still. Under it (or
      beside it), r against θ on graph paper with the same θ, tinted where the point moves away from the pole (r and
      dr/dθ share a sign) or toward it. "Sweep" turns the arm from α to β and ends on the exact area.
   2. Between two curves: two reaches, the outer R and the inner r (a dry stone patio); only the strip between them
      is watered, ½∫ (R² − r²) dθ between the angles where they meet.
   The cause line names θ, r, the slice ½r² dθ and the area so far at the angle as drawn; "?" holds the setup, the
   numbers now (dr/dθ, x, y, dy/dx, toward or away) and the keys.

   TEST YOURSELF (unchanged frame): seeded problems (coordinates, rates and slopes; area inside a curve; area between
   two curves), each with its figure; records polar-lab:<context>:<step>; ?seed= and #quiz. */
(function(){
  'use strict';
  var T = window.ApCalcTools, M = window.ApCalcMath, P = window.ApCalcPlot, X = window.ApCalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Formulas & numbers');
  })();
  if(!T || !M || !M.polarLab || !P) return;
  var PL = M.polarLab, esc = T.esc, PI = Math.PI, NS = 'http://www.w3.org/2000/svg';
  function html(s){ return X ? X.html(s) : s; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function storeGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function storeSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }

  T.mount('polar-lab', function(app, data){
    var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
    var md = T.modes(app, { slug: 'polar-lab', labels: ['Explore', 'Test yourself'],
      explore: function(h){ ex = explore2(h, data); if(window.LevlToolTest) window.ApCalcBCPolarLab = ex._t; },
      quiz: function(host){ quiz(host, data); },
      onShow: function(m){ if(ex) ex.shown(m); },
      studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
    if(!kit || !T.studioOf(app)) ex.plain();
    return md;
  });

  /* ============================================================ explore (tools v2) */
  var uid2 = 0;
  function el2(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e; }
  function sv(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  function at(e, o){ for(var k in o) e.setAttribute(k, typeof o[k] === 'number' ? (Math.round(o[k] * 10) / 10) : o[k]); }
  function f1(v){ return (Math.round(v * 10) / 10).toFixed(1); }
  /* Rounding half away from zero, a true minus sign, no "−0". */
  function rnd(v, d){ var p = Math.pow(10, d), a = Math.round(Math.abs(v) * p + 1e-7) / p; return v < 0 ? -a : a; }
  function nv(v, d){ var r = rnd(v, d == null ? 2 : d); if(r === 0) r = 0; return r.toFixed(d == null ? 2 : d).replace('-', '−'); }
  function textW(s, px){ var c = textW.c || (textW.c = document.createElement('canvas').getContext('2d')); c.font = '800 ' + px + 'px Nunito, system-ui, sans-serif'; return c.measureText(s).width; }
  /* An angle as the page prints it: a multiple of π/48 exactly (every stop of the knob), else two decimals. */
  var Q48 = PI / 48;
  function onGrid(v){ return Math.abs(v - Math.round(v / Q48) * Q48) < 1e-9; }
  function thTxt(v){ if(!onGrid(v)) return nv(v); var k = Math.round(v / Q48); return k ? PL.piT(k, 48).plain.replace('-', '−') : '0'; }
  function thTex(v){ if(!onGrid(v)) return nv(v).replace('−', '-'); var k = Math.round(v / Q48); return k ? PL.piT(k, 48).tex : '0'; }
  function piLab(v){ var k = Math.round(v / (PI / 12)); return k ? PL.piT(k, 12).plain.replace('-', '−') : '0'; }
  /* "2 + 2cos θ" from the model's string, as it reads on the page. */
  function rTxt(s){ return String(s).replace(/theta/g, 'θ').replace(/\*/g, '').replace(/cos\(([^()]*)\)/g, 'cos $1').replace(/sin\(([^()]*)\)/g, 'sin $1').replace(/-/g, '−'); }

  /* The trace of a whole curve (its faint outline): a closed curve's period, a spiral's region. */
  var FULL = { cardioid: [0, 2 * PI], limacon: [0, 2 * PI], rose3: [0, PI], rose4: [0, 2 * PI], spiral: [0, 2 * PI] };
  /* TeX of an exact area as plain text: "\frac{3\sqrt{3}}{2}" -> "3√3/2". */
  function plainTex(s){
    var t = String(s), g = 0;
    while(/\\frac\{/.test(t) && g++ < 9) t = t.replace(/\\frac\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\{([^{}]*)\}/, function(m, a, b){ return (/\s/.test(a) ? '(' + a + ')' : a) + '/' + b; });
    return t.replace(/\\sqrt\{([^{}]*)\}/g, '√$1').replace(/\\pi/g, 'π').replace(/\^3/g, '³').replace(/\^2/g, '²').replace(/ - /g, ' − ').replace(/\\,/g, '').replace(/[{}]/g, '');
  }

  function explore2(host, data){
    var K = window.LevlKit2, nid = 'pl2-' + (++uid2), KEY = 'apcalcbc-polar-lab';
    var avail = (data.curves || []).map(function(c){ return c.id; });
    var ones = PL.ORDER.filter(function(id){ return !avail.length || avail.indexOf(id) > -1; }), twos = PL.PORDER.filter(function(id){ return !avail.length || avail.indexOf(id) > -1; });
    if(!ones.length) ones = PL.ORDER.slice();
    /* The items of each tab: one entry per curve and region (tab 1), one per pair (tab 2). */
    var ITEMS = { sweep: [], between: [] };
    ones.forEach(function(id){ var c = PL.CURVES[id]; c.regions.forEach(function(g){ ITEMS.sweep.push({ key: id + ':' + g.id, id: id, reg: g.id, c: c, g: g, two: false, name: c.regions.length > 1 ? c.name + ', ' + g.name.toLowerCase() : c.name }); }); });
    twos.forEach(function(id){ var c = PL.PAIRS[id]; ITEMS.between.push({ key: id, id: id, reg: null, c: c, g: c, two: true, name: c.name }); });
    var hasTwo = ITEMS.between.length > 0;
    var st = { tab: 'sweep', key: ITEMS.sweep[0].key, th: 0, thd: 0, mode: 'explore', fresh: true, last: { sweep: ITEMS.sweep[0].key, between: hasTwo ? ITEMS.between[0].key : null } };
    try{
      var sv0 = JSON.parse(storeGet('apcalcbc_polar-lab_pick') || 'null');
      if(sv0 && sv0.id){
        var hit = ITEMS.sweep.filter(function(it){ return it.id === sv0.id && (!sv0.reg || it.reg === sv0.reg); })[0] || ITEMS.between.filter(function(it){ return it.id === sv0.id; })[0];
        if(hit){ st.tab = hit.two ? 'between' : 'sweep'; st.key = hit.key; st.last[st.tab] = hit.key; }
      }
    }catch(e){}
    var G = null, lastWH = '', E = {}, tw = null, raf = 0, cache = {};
    function item(){ return ITEMS[st.tab].filter(function(it){ return it.key === st.key; })[0] || ITEMS[st.tab][0]; }
    var DT = 2 * PI / 720;
    /* Everything fixed for an item: its limits, a sample every half degree (jet direction bin and reach), the running
       area at each sample (adaptive Simpson, so a frame adds one short piece), the bands, the scale. */
    function info(){
      var it = item();
      if(cache[it.key]) return cache[it.key];
      var c = it.c, L = PL.limits(it.g), a = L[0].v, b = L[1].v, F = PL.compiled(c), n = Math.round((b - a) / DT), S = [], cum = [0];
      for(var k = 0; k <= n; k++){
        var t = a + k * DT, r = it.two ? F.R(t) : F.r(t), q = it.two ? F.r(t) : 0;
        var dir = r >= 0 ? t : t + PI, bin = ((Math.round(dir / DT) % 720) + 720) % 720;
        S.push({ t: t, r: r, q: q, bin: bin, reach: Math.abs(r) });
        if(k) cum.push(cum[k - 1] + PL.area(c, a + (k - 1) * DT, t));
      }
      var full = it.two ? [0, 2 * PI] : FULL[it.id] || [a, b], rmax = 0;
      for(var j = 0; j <= 720; j++){ var tt = full[0] + (full[1] - full[0]) * j / 720; rmax = Math.max(rmax, Math.abs(F.r(tt)), it.two ? Math.abs(F.R(tt)) : 0); }
      // r against θ over the region: its range, and (one curve) the stretches moving away from or toward the pole
      var lo = 0, hi = 0, bands = [], N = 480, cur = null;
      for(var i = 0; i <= N; i++){
        var u = a + (b - a) * i / N, rr = F.r(u); lo = Math.min(lo, rr); hi = Math.max(hi, rr);
        if(it.two){ var RR = F.R(u); lo = Math.min(lo, RR); hi = Math.max(hi, RR); continue; }
        var m = PL.motion(rr, F.dr(u)), kind = m === 'away' || m === 'toward' ? m : null;
        if(kind !== (cur && cur.kind)){ if(cur) cur.b = u; cur = kind ? { kind: kind, a: u, b: b } : null; if(cur) bands.push(cur); }
      }
      cache[it.key] = { it: it, a: a, b: b, aT: L[0], bT: L[1], S: S, cum: cum, n: n, rmax: rmax || 1, full: full, lo: lo, hi: hi, bands: bands, exact: it.g.exact, exactTex: it.g.exactTex };
      return cache[it.key];
    }

    /* ---------------------------------------------------- the stage */
    var stage = el2('div', 'pl2');
    var tabItems = [{ value: 'sweep', label: 'Sweep the area', short: 'Sweep' }];
    if(hasTwo) tabItems.push({ value: 'between', label: 'Between two curves', short: 'Between' });
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: tabItems, onChange: function(v){ userActs(); tourDid('tab'); setTab(v); } });
    if(tabItems.length > 1) stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var pickWrap = el2('label', 'pl2-pick'), pick = el2('select', 'pl2-sel');
    pickWrap.innerHTML = '<span class="pl2-pick-k">Curve</span>';
    pick.setAttribute('aria-label', 'Curve');
    pickWrap.appendChild(pick); head.el.insertBefore(pickWrap, head.how);
    stage.appendChild(head.el);
    var scene = el2('div', 'pl2-scene'); scene.id = nid + '-scene';
    scene.innerHTML = '<svg class="pl2-svg" role="img" aria-label="" xmlns="' + NS + '"><defs>' +
      '<radialGradient id="' + nid + '-lawn" cx="50%" cy="45%" r="70%"><stop offset="0" class="pl2s-l0"/><stop offset="1" class="pl2s-l1"/></radialGradient>' +
      '<pattern id="' + nid + '-blades" width="14" height="12" patternUnits="userSpaceOnUse"><path class="pl2-blade" d="M2 11l1.2-5M7 12l-.8-6M11 10l1-4.5M4.5 5l.7-3.5M10 4.5l-.6-3"/></pattern>' +
      '<pattern id="' + nid + '-stone" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" class="pl2-stone0"/><path class="pl2-stone1" d="M0 8h16M8 0v8M4 8v8M12 8v8"/></pattern>' +
      '<linearGradient id="' + nid + '-jet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="pl2s-j0"/><stop offset="1" class="pl2s-j1"/></linearGradient>' +
      '</defs><g class="pl2-back"></g><g class="pl2-dyn"></g><g class="pl2-labs"></g></svg>';
    stage.appendChild(scene);
    [].slice.call(tabs.el.querySelectorAll('.tk2-tab')).forEach(function(b){ b.setAttribute('aria-controls', scene.id); });
    var svg = scene.querySelector('svg'), gBack = svg.querySelector('.pl2-back'), gD = svg.querySelector('.pl2-dyn'), gT = svg.querySelector('.pl2-labs');
    var layer = K.layer(scene);
    var lines = el2('div', 'pl2-lines'), cause = K.cause({ label: 'Why' });
    lines.appendChild(cause.el);
    var player = K.player({ min: 0, max: 1, speed: function(){ return 1 / 6; }, labels: { play: 'Sweep', pause: 'Pause', again: 'Sweep again', rest: 'To the end', next: 'To the end' },
      get: function(){ var I = info(); return (st.thd - I.a) / (I.b - I.a); }, set: function(v){ runSet(v); },
      before: function(){ return runStart(); }, onEnd: function(){ runEnd(); } });
    player.el.classList.add('is-sm');
    lines.appendChild(player.el);
    stage.appendChild(lines);
    var live = el2('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
    function part(key, tag, cls, parent){ if(!E[key]) E[key] = sv(tag, { 'class': cls }, parent || gD); return E[key]; }

    /* ---------------------------------------------------- the angle as drawn */
    /* Review lesson (2026-12-18): every number on screen is computed at the angle as drawn. The knob stops on
       multiples of π/48 (the limits are among them), so θ prints exactly; a Sweep moves smoothly and its numbers are
       those of the angle drawn on that frame. r and R print to two places; the slice is worked from the printed
       values; the area so far is ½∫ r² dθ (or ½∫ (R² − r²) dθ) from α to θ. */
    function snapTh(v){ var I = info(); if(Math.abs(v - I.a) < 1e-9) return I.a; if(Math.abs(v - I.b) < 1e-9) return I.b; return clamp(Math.round(v / Q48) * Q48, I.a, I.b); }
    function moment(th){
      var I = info(), it = I.it, F = PL.compiled(it.c), k = Math.min(I.n, Math.max(0, Math.floor((th - I.a) / DT + 1e-9)));
      var area = I.cum[k] + (th > I.a + k * DT + 1e-12 ? PL.area(it.c, I.a + k * DT, th) : 0);
      var o = { th: th, area: area, ap: rnd(area, 2) };
      if(it.two){ o.R = F.R(th); o.r = F.r(th); o.Rp = rnd(o.R, 2); o.rp = rnd(o.r, 2); o.slice = rnd((o.Rp * o.Rp - o.rp * o.rp) / 2, 2); }
      else { o.r = F.r(th); o.dr = F.dr(th); o.rp = rnd(o.r, 2); o.slice = rnd(o.rp * o.rp / 2, 2); o.move = PL.motion(o.r, o.dr); }
      return o;
    }

    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var phone = W <= 640, side = W >= 700 && W / H >= 1.3, fs = phone ? 12 : 13, lawn, gr;
      if(side){
        var s = Math.min(H - 12, Math.round(W * 0.56));
        lawn = { x: 6, y: Math.round((H - s) / 2), s: s };
        var gx = lawn.x + s + 64, gh = Math.min(Math.round(H * 0.7), Math.round((W - gx - 24) * 0.72));
        gr = { l: gx, r: W - 24, t: Math.round((H - gh) / 2), b: Math.round((H + gh) / 2) };
      } else {
        var gh2 = clamp(Math.round(H * 0.25), 104, 170), s2 = Math.min(W - 8, H - gh2 - 58);
        lawn = { x: Math.round((W - s2) / 2), y: 4, s: s2 };
        gr = { l: phone ? 46 : 58, r: W - (phone ? 16 : 24), t: lawn.y + s2 + 32, b: H - 30 };
      }
      var I = info(), ringR = lawn.s / 2 - (phone ? 13 : 16);
      G = { W: W, H: H, phone: phone, side: side, fs: fs, lawn: lawn, gr: gr, cx: lawn.x + lawn.s / 2, cy: lawn.y + lawn.s / 2, ringR: ringR };
      G.k = (ringR - (phone ? 26 : 32)) / I.rmax;
      G.px = function(x, y){ return [G.cx + x * G.k, G.cy - y * G.k]; };
      G.pol = function(r, t){ return G.px(r * Math.cos(t), r * Math.sin(t)); };
      G.st = function(t){ return gr.l + (t - I.a) / (I.b - I.a) * (gr.r - gr.l); };
      var lo = I.lo, hi = I.hi, pad = (hi - lo) * 0.1 || 0.5; lo -= pad; hi += pad;
      G.sr = function(v){ return gr.b - (v - lo) / (hi - lo) * (gr.b - gr.t); };
      G.rlo = lo; G.rhi = hi;
    }
    function niceStep(span, n){ var raw = span / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
    var statics = [];
    function drawBack(){
      E = {}; gD.innerHTML = ''; gT.innerHTML = ''; LB = {};
      var I = info(), it = I.it, lw = G.lawn, o = [], fs = G.fs, cx = G.cx, cy = G.cy, F = PL.compiled(it.c);
      statics = [];
      // the lawn: a square of grass with a stone ring round the sprinkler (the knob runs on the ring)
      o.push('<rect class="pl2-lawn" x="' + lw.x + '" y="' + lw.y + '" width="' + lw.s + '" height="' + lw.s + '" rx="18" fill="url(#' + nid + '-lawn)"/>');
      o.push('<rect class="pl2-blades" x="' + lw.x + '" y="' + lw.y + '" width="' + lw.s + '" height="' + lw.s + '" rx="18" fill="url(#' + nid + '-blades)"/>');
      o.push('<circle class="pl2-ring" cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(G.ringR) + '"/>');
      gBack.innerHTML = o.join('');
      // wet grass, then the polar grid over it, so the grid reads on both
      part('patio', 'path', 'pl2-patio'); part('wet1', 'path', 'pl2-wet'); part('wet2', 'path', 'pl2-wet2');
      var gg = part('grid', 'g', 'pl2-grid'), gs = '';
      var rs = niceStep(I.rmax, 4);
      for(var rr = rs; rr <= I.rmax * 1.02 + 1e-9; rr += rs){ gs += '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(rr * G.k) + '"/>'; var lp = G.px(rr, 0); statics.push(['rr' + rr, nv(rr, rs < 1 ? 1 : 0).replace('.0', ''), lp[0], lp[1] + fs + 3, 'middle', 'pl2-tick']); }
      for(var j = 0; j < 12; j++){ var t = j * PI / 6, e = G.pol(I.rmax * 1.04, t); gs += '<line x1="' + f1(cx) + '" y1="' + f1(cy) + '" x2="' + f1(e[0]) + '" y2="' + f1(e[1]) + '"' + (j % 3 ? '' : ' class="is-axis"') + '/>'; }
      gg.innerHTML = gs;
      // the angle ticks on the ring, every π/12; names at the quarter turns, inside the ring
      var tk = '';
      for(var q = 0; q < 24; q++){ var tq = q * PI / 12, c = Math.cos(tq), s = Math.sin(tq), l = q % 6 ? 5 : 9; tk += '<line x1="' + f1(cx + (G.ringR - 7 - l) * c) + '" y1="' + f1(cy - (G.ringR - 7 - l) * s) + '" x2="' + f1(cx + (G.ringR - 7) * c) + '" y2="' + f1(cy - (G.ringR - 7) * s) + '"/>'; }
      part('ticks', 'g', 'pl2-rt').innerHTML = tk;
      [[0, '0', 'end', -1, -6], [PI / 2, 'π/2', 'middle', 0, 0], [PI, 'π', 'start', 1, 4], [3 * PI / 2, '3π/2', 'middle', 0, 0]].forEach(function(z){
        var rad = G.ringR - 22, x = cx + rad * Math.cos(z[0]), y = cy - rad * Math.sin(z[0]) + (z[0] === PI / 2 ? fs + 2 : z[0] === 3 * PI / 2 ? -4 : z[4]);
        // "0" may sit on an outer curve that reaches the edge at θ = 0 (a phone, review 2026-12-23): each angle name
        // can move out to the ticks or beside its axis, and keeps off the curves (curveFree in draw)
        var alt = z[0] === 0 ? [[x, y, 'end'], [cx + G.ringR - 4, cy - 9, 'end'], [cx + G.ringR - 4, cy + fs + 7, 'end'], [x, cy + fs + 5, 'end']]
          : z[0] === PI ? [[x, y, 'start'], [cx - G.ringR + 4, cy - 9, 'start'], [cx - G.ringR + 4, cy + fs + 7, 'start']]
          : z[0] === PI / 2 ? [[x, y, 'middle'], [cx + 8, cy - G.ringR + 5 + fs, 'start'], [cx + 8, y, 'start'], [cx - 8, y, 'end']]
          : [[x, y, 'middle'], [cx + 8, cy + G.ringR - 6, 'start'], [cx + 8, y, 'start'], [cx - 8, y, 'end']];
        statics.push(['ang' + z[1], z[1], x, y, z[2], 'pl2-ang', alt]);
      });
      // the whole curve, faint; the part traced so far is drawn over it
      var full = '', fl = I.full; G.cpts = [];
      ['r'].concat(it.two ? ['R'] : []).forEach(function(w){
        var fn = w === 'R' ? F.R : F.r, d = '';
        for(var i = 0; i <= 720; i++){ var tt = fl[0] + (fl[1] - fl[0]) * i / 720, p = G.pol(fn(tt), tt); G.cpts.push(p); d += (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }
        at(part('full' + w, 'path', 'pl2-full is-' + (w === 'R' ? 'R' : 'r')), { d: d });
      });
      if(it.two){
        // the inner reach is a stone patio: dry, whatever the sweep does
        var pd = '';
        for(var m2 = 0; m2 <= 720; m2++){ var t2 = m2 * DT, p2 = G.pol(F.r(t2), t2); pd += (m2 ? 'L' : 'M') + f1(p2[0]) + ' ' + f1(p2[1]); }
        at(E.patio, { d: pd + 'Z', fill: 'url(#' + nid + '-stone)' });
      }
      part('trR', 'path', 'pl2-trace is-R'); part('tr', 'path', 'pl2-trace is-r');
      part('ray', 'line', 'pl2-ray'); part('jet', 'path', 'pl2-jet'); part('drops', 'g', 'pl2-drops'); part('tip', 'circle', 'pl2-tip');
      if(it.two) part('tipR', 'circle', 'pl2-tip is-R');
      var hd = part('head', 'g', 'pl2-head');
      hd.innerHTML = '<circle class="pl2-hd0" r="9"/><circle class="pl2-hd1" r="5"/><path class="pl2-noz" d="M0 -2.6H13V2.6H0Z"/>';
      // r against θ on graph paper
      var g = G.gr, ob = [], tkStep = (I.b - I.a) / (PI / 12) > 12 ? ((I.b - I.a) / (PI / 6) > 12 ? PI / 2 : PI / 6) : PI / 12;
      if(G.phone && (I.b - I.a) / tkStep > 6) tkStep *= 2;
      ob.push('<rect class="pl2-paper" x="' + g.l + '" y="' + g.t + '" width="' + (g.r - g.l) + '" height="' + (g.b - g.t) + '" rx="4"/>');
      part('bands', 'g', 'pl2-bands');
      var gl = '';
      for(var tv = Math.ceil(I.a / tkStep - 1e-9) * tkStep; tv <= I.b + 1e-9; tv += tkStep){ var x = G.st(tv); gl += '<line x1="' + f1(x) + '" x2="' + f1(x) + '" y1="' + g.t + '" y2="' + g.b + '"/>'; statics.push(['tt' + tv.toFixed(4), piLab(tv), x, g.b + fs + 5, 'middle', 'pl2-tick']); }
      var ys = niceStep(G.rhi - G.rlo, G.phone ? 3 : 4);
      for(var yv = Math.ceil(G.rlo / ys) * ys; yv <= G.rhi + 1e-9; yv += ys){ var y = G.sr(yv); gl += '<line x1="' + g.l + '" x2="' + g.r + '" y1="' + f1(y) + '" y2="' + f1(y) + '"/>'; statics.push(['ry' + yv.toFixed(3), nv(yv, ys < 1 ? 1 : 0).replace(/\.0$/, ''), g.l - 6, y + 4, 'end', 'pl2-tick']); }
      part('ggrid', 'g', 'pl2-ggrid').innerHTML = gl;
      at(part('gzero', 'line', 'pl2-gzero'), { x1: g.l, x2: g.r, y1: G.sr(0), y2: G.sr(0) });
      ['r'].concat(it.two ? ['R'] : []).forEach(function(w){
        var fn = w === 'R' ? F.R : F.r, d = '';
        for(var i2 = 0; i2 <= 360; i2++){ var u = I.a + (I.b - I.a) * i2 / 360; d += (i2 ? 'L' : 'M') + f1(G.st(u)) + ' ' + f1(G.sr(fn(u))); }
        at(part('gc' + w, 'path', 'pl2-gcurve is-' + w), { d: d });
      });
      part('gtrR', 'path', 'pl2-gtrace is-R'); part('gtr', 'path', 'pl2-gtrace is-r');
      part('gcur', 'line', 'pl2-gcur'); part('gdot', 'circle', 'pl2-gdot is-r'); if(it.two) part('gdotR', 'circle', 'pl2-gdot is-R');
      gBack.insertAdjacentHTML('beforeend', ob.join(''));
      var title = it.two ? 'R = ' + rTxt(it.c.R) + ',  r = ' + rTxt(it.c.r) : 'r = ' + rTxt(it.c.r);
      statics.push(['gtitle', title, g.l, g.t - 9, 'start', 'pl2-gtitle', [[g.l, g.t - 9, 'start'], [g.r, g.t - 9, 'end']]]);
      statics.push(['gth', 'θ', g.r + (G.side ? 12 : 9), g.b + 4, 'middle', 'pl2-axl', [[g.r + (G.side ? 12 : 9), g.b + 4, 'middle'], [g.r - 4, g.b + G.fs + 5, 'end']]]);
      if(scrub) scrub.place([g.l, g.t, g.r, g.b], I.a, I.b);
    }

    /* ---------------------------------------------------- labels (kept 4 px apart, inside the scene) */
    var LB = {}, boxes = [];
    function free(b){ for(var i = 0; i < boxes.length; i++){ var o = boxes[i]; if(b[0] < o[2] + 4 && o[0] < b[2] + 4 && b[1] < o[3] + 4 && o[1] < b[3] + 4) return false; } return b[0] >= 3 && b[2] <= G.W - 3 && b[1] >= 3 && b[3] <= G.H - 3; }
    /* The candidates whose box no point of a drawn curve falls in (the last one stays if none is free). */
    function curveFree(text, cands, px){
      var w = textW(text, px) * 1.05 + 6, P = G.cpts || [];
      var ok = cands.filter(function(c){ var an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w + 2 : an === 'middle' ? c[0] - w / 2 : c[0] - 2, y0 = c[1] - px - 1.5, y1 = c[1] + Math.ceil(px * 0.38);
        return !P.some(function(p){ return p[0] >= x0 - 1 && p[0] <= x0 + w + 1 && p[1] >= y0 - 1 && p[1] <= y1 + 1; }); });
      return ok.length ? ok : cands.slice(-1);
    }
    function put(key, cls, text, cands, px){
      var t = LB[key] || (LB[key] = sv('text', { 'class': 'pl2-lab ' + cls }, gT)), w = textW(text, px) * 1.05 + 6, h = px;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], an = c[2] || 'middle', x0 = an === 'end' ? c[0] - w + 2 : an === 'middle' ? c[0] - w / 2 : c[0] - 2, b = [x0, c[1] - h - 1.5, x0 + w, c[1] + Math.ceil(h * 0.38)];
        if(!free(b)) continue;
        boxes.push(b); if(t.textContent !== text) t.textContent = text; if(t.style.fontSize !== px + 'px') t.style.fontSize = px + 'px'; at(t, { x: c[0], y: c[1], 'text-anchor': an }); t.style.display = ''; return b;
      }
      t.style.display = 'none'; return null;
    }

    /* ---------------------------------------------------- one frame */
    /* The watered lawn: every half degree swept so far is a slice in the jet's direction (θ, or θ + π when r < 0)
       reaching |r|. Per direction the farthest reach is watered once, the second farthest twice, so the two paths
       are the regions watered at least once and at least twice (both star shaped from the sprinkler). */
    function wetPaths(th){
      var I = info(), S = I.S, n = Math.min(I.n, Math.floor((th - I.a) / DT + 1e-9)), r1a = new Float64Array(720), r2a = new Float64Array(720);
      function add(bin, reach){ if(reach > r1a[bin]){ r2a[bin] = r1a[bin]; r1a[bin] = reach; } else if(reach > r2a[bin]) r2a[bin] = reach; }
      for(var k = 0; k <= n; k++) add(S[k].bin, S[k].reach);
      if(th > I.a + n * DT + 1e-9){ var F = PL.compiled(I.it.c), r = F.r(th), dir = r >= 0 ? th : th + PI; add(((Math.round(dir / DT) % 720) + 720) % 720, Math.abs(r)); }
      function path(arr){
        var d = '', any = false;
        for(var b = 0; b < 720; b++){ if(arr[b] > 1e-9) any = true; var p = G.pol(arr[b], b * DT); d += (b ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }
        return any ? d + 'Z' : '';
      }
      var best = 0, bb = -1; for(var q = 0; q < 720; q++) if(r2a[q] > best){ best = r2a[q]; bb = q; }
      return { one: path(r1a), two: best * G.k > 6 ? path(r2a) : '', twoAt: bb >= 0 ? G.pol(best * 0.55, bb * DT) : null, twoR: best * G.k };
    }
    function stripPath(th){
      var I = info(), S = I.S, n = Math.min(I.n, Math.floor((th - I.a) / DT + 1e-9)), out = [], inn = [], F = PL.compiled(I.it.c);
      for(var k = 0; k <= n; k++){ out.push(G.pol(S[k].r, S[k].t)); inn.push(G.pol(S[k].q, S[k].t)); }
      if(th > I.a + n * DT + 1e-9){ out.push(G.pol(F.R(th), th)); inn.push(G.pol(F.r(th), th)); }
      if(out.length < 2) return '';
      var all = out.concat(inn.reverse());
      return all.map(function(p, i){ return (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }).join('') + 'Z';
    }
    function tracePath(fn, th, gph){
      var I = info(), N = Math.max(2, Math.ceil((th - I.a) / DT)), d = '';
      for(var i = 0; i <= N; i++){ var t = I.a + (th - I.a) * i / N, v = fn(t), p = gph ? [G.st(t), G.sr(v)] : G.pol(v, t); d += (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }
      return th > I.a + 1e-9 ? d : '';
    }
    function draw(){
      if(!G) return;
      var I = info(), it = I.it, F = PL.compiled(it.c), th = st.thd, A = moment(th), cx = G.cx, cy = G.cy, fs = G.fs;
      boxes = [];
      for(var k0 in LB) LB[k0].style.display = 'none';
      // the knob first (nothing is written under it), then the sprinkler, then the statics
      var kp = [cx + G.ringR * Math.cos(th), cy - G.ringR * Math.sin(th)];
      boxes.push([kp[0] - 20, kp[1] - 20, kp[0] + 20, kp[1] + 20], [cx - 12, cy - 12, cx + 12, cy + 12]);
      // the jet and its tip (drawn first in the box list, so no word sits on the tip)
      var tip = G.pol(A.r, th);
      boxes.push([tip[0] - 7, tip[1] - 7, tip[0] + 7, tip[1] + 7]);
      if(it.two){ var tipR = G.pol(A.R, th); boxes.push([tipR[0] - 7, tipR[1] - 7, tipR[0] + 7, tipR[1] + 7]); }
      statics.forEach(function(s){ var c = s[6] || [[s[2], s[3], s[4]]]; if(/^ang/.test(s[0])) c = curveFree(s[1], c, fs); put(s[0], s[5], s[1], c, fs); });
      // watered grass
      if(it.two){ at(E.wet1, { d: stripPath(th) }); at(E.wet2, { d: '' }); }
      else { var w = wetPaths(th); at(E.wet1, { d: w.one }); at(E.wet2, { d: w.two }); E.wetInfo = w; }
      // the traced part of each curve
      at(E.tr, { d: tracePath(F.r, th) }); at(E.trR, { d: it.two ? tracePath(F.R, th) : '' });
      // the arm's ray to the knob, the jet to |r| in the jet's direction, the drops along it
      at(E.ray, { x1: cx, y1: cy, x2: kp[0], y2: kp[1] });
      var reach = it.two ? A.R : A.r, jt = G.pol(reach, th), jx = jt[0] - cx, jy = jt[1] - cy, jl = Math.hypot(jx, jy);
      if(jl > 2){ var ux = jx / jl, uy = jy / jl, wv = 3.2; at(E.jet, { d: 'M' + f1(cx + uy * wv) + ' ' + f1(cy - ux * wv) + 'L' + f1(jt[0]) + ' ' + f1(jt[1]) + 'L' + f1(cx - uy * wv) + ' ' + f1(cy + ux * wv) + 'Z' }); }
      else at(E.jet, { d: '' });
      var dr = '';
      if(jl > 14) for(var q = 1; q <= 4; q++){ var fq = q / 4.6, ox = (q % 2 ? 1 : -1) * 2.2; dr += '<circle cx="' + f1(cx + jx * fq + (jy / jl) * ox) + '" cy="' + f1(cy + jy * fq - (jx / jl) * ox) + '" r="' + (1.4 + q * 0.25).toFixed(2) + '"/>'; }
      if(E.drops.innerHTML !== dr) E.drops.innerHTML = dr;
      at(E.tip, { cx: tip[0], cy: tip[1], r: 5.5 });
      if(it.two) at(E.tipR, { cx: G.pol(A.R, th)[0], cy: G.pol(A.R, th)[1], r: 5.5 });
      var noz = (it.two ? A.R : A.r) >= 0 ? th : th + PI;
      E.head.setAttribute('transform', 'translate(' + f1(cx) + ' ' + f1(cy) + ') rotate(' + f1(-noz * 180 / PI) + ')');
      // r against θ: the bands reached so far, the traced part, the cursor
      var g = G.gr, bd = '';
      if(!it.two) I.bands.forEach(function(bq){ var b0 = Math.min(bq.b, th); if(b0 <= bq.a) return; bd += '<rect class="pl2-band is-' + bq.kind + '" x="' + f1(G.st(bq.a)) + '" y="' + g.t + '" width="' + f1(Math.max(0, G.st(b0) - G.st(bq.a))) + '" height="' + (g.b - g.t) + '"/>'; });
      if(E.bands.innerHTML !== bd) E.bands.innerHTML = bd;
      at(E.gtr, { d: tracePath(F.r, th, true) }); at(E.gtrR, { d: it.two ? tracePath(F.R, th, true) : '' });
      var gx = G.st(th);
      at(E.gcur, { x1: gx, x2: gx, y1: g.t, y2: g.b });
      at(E.gdot, { cx: gx, cy: G.sr(A.r), r: 5 }); if(it.two) at(E.gdotR, { cx: gx, cy: G.sr(A.R), r: 5 });
      boxes.push([gx - 6, G.sr(A.r) - 6, gx + 6, G.sr(A.r) + 6]);
      // words on the picture
      if(!it.two && A.rp < 0) put('neg', 'is-neg', 'r < 0: opposite side', [[tip[0], tip[1] - 12], [tip[0], tip[1] + fs + 10], [tip[0] + 12, tip[1] + 4, 'start'], [tip[0] - 12, tip[1] + 4, 'end']], fs);
      if(!it.two && A.rp === 0) put('zero', 'is-r', 'r = 0', [[cx + 16, cy - 12, 'start'], [cx - 16, cy - 12, 'end'], [cx, cy + fs + 14]], fs);
      if(!it.two && E.wetInfo && E.wetInfo.two && E.wetInfo.twoAt){ var tp = E.wetInfo.twoAt; put('twice', 'is-twice', 'watered twice', [[tp[0], tp[1] + 4], [tp[0], tp[1] - 16], [tp[0], tp[1] + fs + 8], [tp[0] + 30, tp[1] - 24], [tp[0] - 30, tp[1] - 24], [tp[0] + 30, tp[1] + fs + 20], [tp[0] - 30, tp[1] + fs + 20]], fs); }
      if(it.two){
        // name the two reaches where the sweep has drawn them
        var pR = G.pol(F.R(I.a + (I.b - I.a) * 0.5), I.a + (I.b - I.a) * 0.5), pr = G.pol(F.r(I.a + (I.b - I.a) * 0.5), I.a + (I.b - I.a) * 0.5);
        put('nR', 'is-R', 'R', [[pR[0] + 10, pR[1] - 8, 'start'], [pR[0] - 10, pR[1] - 8, 'end'], [pR[0], pR[1] - 14], [pR[0], pR[1] + fs + 10]], fs);
        put('nr', 'is-r', 'r', [[pr[0] - 10, pr[1] - 8, 'end'], [pr[0] + 10, pr[1] - 8, 'start'], [pr[0], pr[1] + fs + 10], [pr[0], pr[1] - 14]], fs);
      }
      if(!it.two){
        var named = {};
        I.bands.forEach(function(bq){
          if(named[bq.kind]) return;
          var a0 = G.st(bq.a), b0 = G.st(Math.min(bq.b, th)), txt = bq.kind === 'away' ? 'moving away' : 'moving toward';
          if(b0 - a0 < textW(txt, fs) + 10) return;
          if(put('band' + bq.kind, 'is-' + bq.kind, txt, [[(a0 + b0) / 2, g.t + fs + 4], [(a0 + b0) / 2, g.b - 6]], fs)) named[bq.kind] = 1;
        });
      } else {
        var mid = I.a + (I.b - I.a) * 0.3;
        put('gR', 'is-R', 'R', [[G.st(mid), G.sr(F.R(mid)) - 8], [G.st(mid), G.sr(F.R(mid)) + fs + 8]], fs);
        put('gr', 'is-r', 'r', [[G.st(mid), G.sr(F.r(mid)) + fs + 8], [G.st(mid), G.sr(F.r(mid)) - 8]], fs);
      }
      Ht.place(); if(Math.abs(scrub.value() - st.thd) > 1e-9) scrub.value(st.thd);
      words(A);
    }

    /* ---------------------------------------------------- the cause line */
    function partsOf(A){
      var I = info(), it = I.it, th = { t: 'θ = ' + thTxt(A.th), role: 'th' };
      if(it.two) return [th, { t: 'R = ' + nv(A.Rp) + ', r = ' + nv(A.rp), role: 'r', say: 'R = ' + nv(A.Rp) + ', r = ' + nv(A.rp) }, { t: '½(R² − r²) dθ = ' + nv(A.slice) + ' dθ', role: 'slice', say: 'strip one half of R squared minus r squared, d theta, = ' + nv(A.slice) + ' d theta' }, { t: 'area so far ' + nv(A.ap), role: 'area' }];
      return [th, { t: 'r = ' + nv(A.rp), role: 'r' }, { t: 'slice ½r² dθ = ' + nv(A.slice) + ' dθ', role: 'slice', say: 'slice one half r squared d theta = ' + nv(A.slice) + ' d theta' }, { t: 'area so far ' + nv(A.ap), role: 'area' }];
    }
    function partsText(parts){ return parts.map(function(x, i){ return (i ? ', then ' : '') + (x.say || x.t); }).join('') + (parts.length ? '.' : ''); }
    function words(A){
      cause.set(partsOf(A));
      var it = item();
      svg.setAttribute('aria-label', 'A sprinkler at the pole waters the lawn as θ turns: ' + (it.two ? 'R = ' + rTxt(it.c.R) + ' outside, r = ' + rTxt(it.c.r) + ' inside. ' : 'r = ' + rTxt(it.c.r) + '. ') + cause.text());
      refLater();
    }

    /* ---------------------------------------------------- the arm's knob on the ring (main control) */
    function angleOf(x, y){ return Math.atan2(G.cy - y, x - G.cx); }
    var htO = { key: KEY, label: 'Angle θ: drag the sprinkler arm around the ring', value: 0, min: 0, max: 1, step: PI / 24, hint: 'Drag', chip: false,
      at: function(v){ return G ? [G.cx + G.ringR * Math.cos(v), G.cy - G.ringR * Math.sin(v)] : null; },
      dir: function(v){ return Math.atan2(-Math.cos(v), -Math.sin(v)) * 180 / PI; },
      pick: function(x, y, v){
        if(!G) return null;
        var I = info(), a = angleOf(x, y), best = a + 2 * PI * Math.round((v - a) / (2 * PI));
        if(Math.hypot(x - G.cx, y - G.cy) < 10) return null;
        return snapTh(clamp(best, I.a, I.b));
      },
      keys: function(v, k, big){
        var I = info(), s = big ? PI / 6 : PI / 24, to = /Right|Up/.test(k) ? v + s : /Left|Down/.test(k) ? v - s : k === 'PageUp' ? v + PI / 6 : k === 'PageDown' ? v - PI / 6 : k === 'Home' ? I.a : k === 'End' ? I.b : null;
        if(to == null) return null;
        return snapTh(clamp(to, I.a, I.b));
      },
      // built from this angle, not read from the cause line (which still shows the last one)
      valuetext: function(v){ return partsText(partsOf(moment(snapTh(v)))); }, chipSide: function(v){ return Math.sin(v) > 0.3 ? 'down' : 'up'; },
      onStart: function(){ userActs(); player.stop(); }, onInput: function(v){ st.fresh = false; st.th = v; glide(v); tourDid('drag'); } };
    var Ht = K.handle(layer, htO);
    var scrub = K.scrub(scene, { label: 'Angle θ on the graph of r', min: 0, max: 1, step: 0.001, value: 0, rect: [0, 0, 1, 1], knob: false,
      onStart: function(){ userActs(); player.stop(); tourDid('graph'); },
      onInput: function(v){ var t = snapTh(v); st.fresh = false; st.th = t; Ht.value(t); tw = null; st.thd = t; draw(); } });
    function glide(v){
      if(Ht.dragging() || K.reduced()){ tw = null; st.thd = v; draw(); return; }
      var I = info();
      tw = { from: st.thd, to: v, t0: performance.now(), dur: Math.min(460, 140 + Math.abs(v - st.thd) / (I.b - I.a) * 700) }; if(!raf) raf = requestAnimationFrame(step);
    }
    function step(now){ raf = 0; if(!tw) return; var u = Math.min(1, (now - tw.t0) / tw.dur); st.thd = tw.from + (tw.to - tw.from) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); if(u >= 1){ st.thd = tw.to; tw = null; } draw(); if(tw) raf = requestAnimationFrame(step); }
    /* A press on the lawn turns the arm to that direction (and drags on). */
    scene.addEventListener('pointerdown', function(e){
      if(e.target.closest('.tk2-handle, .tk2-knob, .tk2-scrub, button, .tk2-cue') || !G) return;
      var r = scene.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, lw = G.lawn;
      if(px < lw.x || px > lw.x + lw.s || py < lw.y || py > lw.y + lw.s) return;
      userActs(); Ht.grab(e);
    });

    /* ---------------------------------------------------- Sweep */
    function runSet(v){ var I = info(), t = I.a + clamp(v, 0, 1) * (I.b - I.a); if(v >= 1) t = I.b; st.thd = t; st.th = t; Ht.value(t); draw(); }
    function runStart(){ userActs(); tourDid('sweep'); tw = null; if(st.fresh){ st.fresh = false; var I = info(); st.thd = st.th = I.a; Ht.value(I.a); draw(); } if(window.innerWidth <= 640) scene.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); return true; }
    function takeaway(){
      var I = info(), it = I.it, ex = plainTex(I.exactTex), lim = 'from ' + thTxt(I.a) + ' to ' + thTxt(I.b), val = ' = ' + ex + ' ≈ ' + nv(I.exact);
      if(it.two) return 'Area = ½∫ (R² − r²) dθ ' + lim + val + ': outer minus inner, between the angles where they meet.';
      return 'Area = ½∫ r² dθ ' + lim + val + (it.g.twice ? ': the grass watered twice counts twice.' : ': θ traces this region once.');
    }
    function runEnd(){ var I = info(); st.thd = st.th = I.b; Ht.value(I.b); draw(); cause.take(takeaway()); say(cause.el.textContent); }

    /* ---------------------------------------------------- tabs, items, layout */
    function fillPick(){
      pick.innerHTML = '';
      ITEMS[st.tab].forEach(function(it){ var op = document.createElement('option'); op.value = it.key; op.textContent = it.name; pick.appendChild(op); });
      pick.value = st.key;
    }
    function purpose(){ head.purpose(st.tab === 'sweep' ? 'Each slice is ½r² dθ: adding them is the area.' : 'Outer slices minus inner slices: ½∫ (R² − r²) dθ.'); }
    function setTab(v){
      if(v === st.tab) return;
      player.stop(); tour.stop(); tw = null; st.tab = v; st.key = st.last[v] || ITEMS[v][0].key;
      stage.setAttribute('data-tab', v); fillPick(); purpose(); load(st.key, true);
    }
    function load(key, anim){
      st.key = key; st.last[st.tab] = key;
      var it = item(); storeSet('apcalcbc_polar-lab_pick', JSON.stringify({ id: it.id, reg: it.reg }));
      var I = info();
      // opens part way round (the watered lawn shows at once); the first Sweep starts from α
      st.th = st.thd = snapTh(I.a + 0.4 * (I.b - I.a)); st.fresh = true;
      htO.min = I.a; htO.max = I.b; Ht.knob.setAttribute('aria-valuemin', String(+I.a.toFixed(4))); Ht.knob.setAttribute('aria-valuemax', String(+I.b.toFixed(4)));
      Ht.value(st.th);
      layout(true);
      if(anim && !K.reduced() && svg.animate) svg.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    }
    pick.addEventListener('change', function(){ userActs(); tourDid('pick'); player.stop(); tw = null; load(pick.value, true); say(item().name + '. ' + cause.text()); });
    function layout(force){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), Hh = Math.round(r.height);
      if(W < 200 || Hh < 200) return;
      if(!force && W + 'x' + Hh === lastWH && G) return;
      lastWH = W + 'x' + Hh;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); svg.setAttribute('width', W); svg.setAttribute('height', Hh);
      for(var k in LB) LB[k].remove(); LB = {};
      geo(W, Hh); drawBack(); scrub.value(st.th); draw();
      refLater();
      if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }

    /* ---------------------------------------------------- cue, tour */
    var touched = false;
    function userActs(){ if(!touched){ touched = true; hideCue(true); } }
    var cueSide = 'right', cueDy = 0, cue = K.cue(layer, { key: KEY, text: 'Drag the sprinkler arm', side: 'right', at: function(){ if(!G) return [0, 0]; var c = Math.cos(st.thd), x = G.cx + G.ringR * c, y = G.cy - G.ringR * Math.sin(st.thd); var dx = cueSide === 'right' ? 24 : cueSide === 'left' ? -24 : 0, dy = cueSide === 'below' ? 24 : cueSide === 'above' ? -24 : 0; return [x + dx, y + dy + (cueSide === 'right' || cueSide === 'left' ? cueDy : 0)]; } });
    function hideCue(u){ if(cue.active()) cue.hide(u); }
    function tourOf(tab){
      var steps = [{ id: 'drag', text: tab === 'sweep' ? 'Drag the knob on the ring: the arm turns to θ, the jet reaches r, and the lawn it has watered is the area so far.' : 'Drag the knob on the ring: the jet reaches the outer curve R, and only the strip outside the stone patio r gets watered.', target: function(){ return Ht.knob; } },
        { id: 'graph', text: tab === 'sweep' ? 'The graph of r against θ, at the same θ. Green: the point moves away from the sprinkler (r and dr/dθ share a sign); gray: toward it.' : 'R and r against θ, at the same θ: between the meeting angles R stays above r.', target: function(){ var rr = scene.getBoundingClientRect(); return G ? { left: rr.left + G.gr.l, top: rr.top + G.gr.t, width: G.gr.r - G.gr.l, height: G.gr.b - G.gr.t } : scene; } },
        { id: 'sweep', text: 'Sweep turns the arm from the first limit to the last and ends on the exact area.', target: function(){ return player.el; } }];
      return K.tour({ key: KEY + (tab === 'sweep' ? '' : '-between'), label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    }
    var tours = { sweep: tourOf('sweep'), between: tourOf('between') }, tour = { active: function(){ return tours.sweep.active() || tours.between.active(); }, stop: function(){ tours.sweep.stop(); tours.between.stop(); } };
    function tourDid(x){ var t = tours[st.tab]; if(t && t.active()) t.did(x); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tour.stop(); tours[st.tab].start(true); }

    /* ---------------------------------------------------- "?" (follows the angle; settles 300 ms after a change) */
    var ref = el2('div', 'ls-sec pl2-ref'), refT = 0, LS = null;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 300); }
    function refHtml(){
      var I = info(), it = I.it, th = snapTh(st.thd), A = moment(th), F = PL.compiled(it.c), row = function(k, v){ return '<tr><th scope="row">' + k + '</th><td class="r">' + v + '</td></tr>'; };
      var a = I.aT.tex, b = I.bT.tex, o = '<p class="pl2-howref"><button type="button" class="tk2-how">Show me how</button></p><h3 class="ls-title-l">' + esc(it.name) + '</h3>';
      if(it.two){
        o += '<p>' + html('Outer curve $R = ' + PL.tx(it.c.R) + '$, inner curve $r = ' + PL.tx(it.c.r) + '$. They meet at $\\theta = ' + a + '$ and $\\theta = ' + b + '$, and between those angles $R \\ge r$.') + '</p>';
        o += '<p>' + html('$$\\text{Area} = \\frac{1}{2}\\int_{' + a + '}^{' + b + '} \\left(R^2 - r^2\\right)d\\theta = ' + I.exactTex + ' \\approx ' + nv(I.exact, 3).replace('−', '-') + '$$') + '</p>';
      } else {
        o += '<p>' + html('$r = ' + PL.tx(it.c.r) + '$, swept from $\\theta = ' + a + '$ to $\\theta = ' + b + '$.' + (it.g.twice ? ' This trace covers the inner loop twice, and the integral counts it twice.' : '')) + '</p>';
        o += '<p>' + html('$$\\text{Area} = \\frac{1}{2}\\int_{' + a + '}^{' + b + '} \\left(' + PL.tx(it.c.r) + '\\right)^2 d\\theta = ' + I.exactTex + ' \\approx ' + nv(I.exact, 3).replace('−', '-') + '$$') + '</p>';
      }
      o += '<h3 class="ls-h">Now (θ = ' + esc(thTxt(th)) + ')</h3><table class="pl2-nums"><tbody>';
      if(it.two) o += row('R', nv(A.R, 3)) + row('r', nv(A.r, 3)) + row('Area so far, ½∫(R² − r²) dθ', nv(A.area, 3));
      else {
        var p = PL.at(it.c, th), mv = A.move === 'away' ? 'away from the pole (same signs)' : A.move === 'toward' ? 'toward the pole (opposite signs)' : A.move === 'origin' ? 'at the pole' : 'neither, for an instant';
        o += row('r', nv(A.r, 3)) + row('dr/dθ', nv(A.dr, 3)) + row('Moving', mv) + row('x = r cos θ', nv(p.x, 3)) + row('y = r sin θ', nv(p.y, 3)) + row('dy/dx', isFinite(p.slope) ? nv(p.slope, 3) : 'undefined (dx/dθ = 0)') + row('Area so far, ½∫ r² dθ', nv(A.area, 3));
      }
      o += '</tbody></table>';
      o += '<h3 class="ls-h">How to read it</h3><p>' + html('A thin slice of angle $d\\theta$ is almost a sector of radius $|r|$, so its area is $\\frac{1}{2}r^2\\,d\\theta$; adding the slices from $\\alpha$ to $\\beta$ gives $\\frac{1}{2}\\int_\\alpha^\\beta r^2\\,d\\theta$. When $r < 0$ the jet points the opposite way, but $r^2$ is still positive. The limits are where the region starts and ends: one petal or loop runs between consecutive zeros of $r$. Between two curves, the outer reach minus the inner: $R^2 - r^2$, not $(R - r)^2$.') + '</p>';
      if(!it.two) o += '<p>' + html('Toward or away: the distance from the pole is $|r|$, so it grows when $r$ and $\\frac{dr}{d\\theta}$ share a sign (green on the graph) and shrinks when they differ (gray). The slope of the curve is $\\frac{dy}{dx} = \\frac{dr/d\\theta \\, \\sin\\theta + r\\cos\\theta}{dr/d\\theta \\, \\cos\\theta - r\\sin\\theta}$.') + '</p>';
      o += '<h3 class="ls-h">Keys</h3><p class="bt-small">On the arm\'s knob: arrows turn θ by π/24 (Shift: π/6); Home and End go to the two limits. A press on the lawn turns the arm there; a press on the graph sets θ too.</p>';
      ref.innerHTML = o;
      var bt = ref.querySelector('.tk2-how'); if(bt) bt.addEventListener('click', function(){ if(LS && LS.closeSheet) LS.closeSheet(); startTour(); });
    }
    function boot(){ stage.setAttribute('data-tab', st.tab); tabs.value(st.tab); fillPick(); purpose(); load(st.key, false); setTimeout(function(){ layout(true); if(!tour.active() && !touched && cue.show()) placeCue(); }, 80); }
    /* The cue goes on the side of the knob where it covers no word and stays inside the picture. */
    function placeCue(){
      var b = layer.el.querySelector('.tk2-cue'); if(!b) return;
      b.style.transition = 'none';   // measured at once (the site's reduced-motion rule gives transitions 1e-5 s, so a rect read could lag)
      var labs = [].slice.call(gT.querySelectorAll('text')).filter(function(t){ return t.style.display !== 'none'; }).map(function(t){ return t.getBoundingClientRect(); }), sc = scene.getBoundingClientRect();
      var sides = Math.cos(st.thd) < 0 ? ['right', 'below', 'above', 'left'] : ['left', 'below', 'above', 'right'];
      for(var i = 0; i < sides.length * 3; i++){
        cueSide = sides[i % sides.length]; cueDy = [0, 14, -14][Math.floor(i / sides.length)]; b.className = 'tk2-cue is-' + cueSide; cue.place();
        var r = b.getBoundingClientRect(), ok = r.left >= sc.left + 2 && r.right <= sc.right - 2 && r.top >= sc.top + 2 && r.bottom <= sc.bottom - 2 && !labs.some(function(l){ return !(l.right + 4 < r.left || r.right + 4 < l.left || l.bottom + 4 < r.top || r.bottom + 4 < l.top); });
        if(ok){ b.style.transition = ''; return; }
      }
      b.style.transition = '';
      cueSide = sides[0]; cueDy = 0; b.className = 'tk2-cue is-' + cueSide; cue.place();
    }
    function startOver(){ if(st.mode !== 'explore'){ location.reload(); return; } player.stop(); tw = null; if(st.tab !== 'sweep'){ tabs.value('sweep'); setTab('sweep'); } fillPick(); load(ITEMS.sweep[0].key, true); pick.value = st.key; }
    function stopAll(){ player.stop(); tw = null; if(raf){ cancelAnimationFrame(raf); raf = 0; } st.thd = st.th; tour.stop(); if(cue.active()) cue.hide(false); if(G) draw(); }
    function shown(md){ st.mode = md; if(md !== 'explore'){ stopAll(); return; } setTimeout(function(){ layout(true); }, 40); }
    return {
      kit2: function(pane, s){ LS = s; if(s.startOver) s.startOver(startOver); boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, stop: stopAll,
      _t: { st: st, G: function(){ return G; }, info: info, item: item, moment: moment, snapTh: snapTh, thTxt: thTxt, cause: cause, Ht: Ht, player: player, ITEMS: ITEMS, wetPaths: wetPaths,
        setTab: function(v){ tabs.value(v); setTab(v); }, setItem: function(k){ pick.value = k; pick.dispatchEvent(new Event('change')); },
        at: function(t){ tw = null; st.th = st.thd = t; Ht.value(t); draw(); }, settle: function(){ tw = null; st.thd = st.th; draw(); }, takeaway: takeaway }
    };
  }


  /* ============================================================ test yourself */
  function figSize(w, h){
    var W = window.innerWidth || 1280, Hh = window.innerHeight || 800;
    if(W <= 640) return [340, Math.round(Math.max(260, Math.min(400, Hh * 0.58 - 90)))];
    if(W <= 999 && Hh <= 540) return [440, Math.round(Math.max(220, Math.min(300, Hh - 110)))];
    return [w, h];
  }
  function curvesOf(p){ return p.fig.curves.map(function(c){ return { cls: c.cls, pts: PL.trace(PL.fn(c.r), c.a, c.b, 360) }; }); }
  /* On a phone the quiz stage can be much shorter than the plot was drawn for (a step with four long choices
     leaves it 240px): the plot was then shrunk to fit and its numbers fell to 7px. Redraw it to the slot's shape. */
  function fitSlot(box, me, redraw){
    if(!window.ResizeObserver) return;
    new ResizeObserver(function(){
      var svg = box.querySelector('svg');
      if(!svg || (window.innerWidth || 1280) > 640 || !box.closest || !box.closest('.ls-stage')) return;
      var r = svg.getBoundingClientRect(), vb = svg.viewBox && svg.viewBox.baseVal;
      if(!vb || !vb.height || r.width < 120 || r.height < 120) return;
      var h = Math.max(170, Math.min(440, Math.round(340 * r.height / r.width)));
      if(Math.abs(h - vb.height) / vb.height > 0.12){ me.size = [340, h]; redraw(); }
    }).observe(box);
  }
  function figSpec(p, cs, size){
    var sz = size || figSize(520, 400), all = [].concat.apply([[0, 0]], cs.map(function(c){ return c.pts; }));
    var xs = all.map(function(q){ return q[0]; }), ys = all.map(function(q){ return q[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), pad = Math.max(x1 - x0, y1 - y0, 1) * 0.08;
    x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    var pw = sz[0] - 48, ph = sz[1] - 40, k = Math.min(pw / (x1 - x0), ph / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return { label: p.fig.label, width: sz[0], height: sz[1], x: [cx - pw / 2 / k, cx + pw / 2 / k], y: [cy - ph / 2 / k, cy + ph / 2 / k], xLabel: 'x', yLabel: 'y', curves: [], points: [] };
  }
  function figSvg(Fr, p, cs, shade){
    var o = ['<g class="pl-fig" aria-hidden="true">'], f = p.fig, pts = function(list){ return list.map(function(q){ return r1(Fr.sx(q[0])) + ',' + r1(Fr.sy(q[1])); }).join(' '); };
    if(shade && f.region){
      var g = f.region, out = PL.trace(PL.fn(g.outer), g.a, g.b, 240), poly = g.inner ? out.concat(PL.trace(PL.fn(g.inner), g.a, g.b, 240).reverse()) : [[0, 0]].concat(out);
      o.push('<polygon class="pl-farea" points="' + pts(poly) + '"/>');
      [g.a, g.b].forEach(function(a){ var R = Math.max(Math.abs(Fr.x[1] - Fr.x[0]), Math.abs(Fr.y[1] - Fr.y[0])); o.push('<line class="pl-fray" x1="' + r1(Fr.sx(0)) + '" y1="' + r1(Fr.sy(0)) + '" x2="' + r1(Fr.sx(R * Math.cos(a))) + '" y2="' + r1(Fr.sy(R * Math.sin(a))) + '"/>'); });
    }
    cs.forEach(function(c){ o.push('<polyline class="pl-fcurve is-' + c.cls + '" points="' + pts(c.pts) + '"/>'); });
    if(f.mark){
      var r = PL.fn(f.mark.r)(f.mark.th), x = r * Math.cos(f.mark.th), y = r * Math.sin(f.mark.th), R2 = Math.max(Math.abs(Fr.x[1] - Fr.x[0]), Math.abs(Fr.y[1] - Fr.y[0]));
      o.push('<line class="pl-fray" x1="' + r1(Fr.sx(0)) + '" y1="' + r1(Fr.sy(0)) + '" x2="' + r1(Fr.sx(R2 * Math.cos(f.mark.th))) + '" y2="' + r1(Fr.sy(R2 * Math.sin(f.mark.th))) + '"/>');
      o.push('<circle class="pl-fmark" cx="' + r1(Fr.sx(x)) + '" cy="' + r1(Fr.sy(y)) + '" r="6"/>');
    }
    o.push('</g>');
    return o.join('');
  }
  function polarFigure(box, p){
    var marks = T.tries(), cs = curvesOf(p), me = { marks: marks, shade: p.type !== 'area' };
    function redraw(){
      var spec = figSpec(p, cs, me.size), svg;
      try{ svg = P.svg(spec); }catch(e){ return; }
      var Fr = P.frame(spec);
      box.innerHTML = '<div class="pl-figwrap">' + svg.replace(/<\/svg>$/, figSvg(Fr, p, cs, me.shade) + marks.svg(Fr) + '</svg>') + '</div>';
    }
    redraw();
    me.redraw = redraw;
    fitSlot(box, me, redraw);
    return me;
  }
  var METHOD = {
    x: 'x = r cos θ: find r at that angle first.', dr: 'Differentiate r with respect to θ, then put the angle in.',
    move: 'Compare the signs of r and dr/dθ: the same sign means |r| grows (away), opposite signs mean it shrinks (toward).',
    dydx: 'dy/dx = (dy/dθ) ÷ (dx/dθ), with y = r sin θ and x = r cos θ differentiated by the product rule.',
    lim: 'One petal or loop runs between consecutive zeros of r; a curve with r > 0 everywhere needs a full turn.',
    setup: 'Area = ½∫ r² dθ; between two curves ½∫ (R² − r²) dθ, outer minus inner.',
    area: 'Expand the square, use a double-angle identity (or a calculator), keep the ½.', meet: 'Set the two r-values equal and solve for θ in radians.'
  };
  function onTry(fig, s, t, p){
    if(!fig) return false;
    var who = t.ok || t.shown ? 'right' : 'yours', k = s.key, val = who === 'right' && s.kind === 'num' ? s.cell.answer : t.value, mk = [], last = fig.last || (fig.last = {});
    if(k === 'x' && isFinite(val)) mk.push({ vline: val, who: who, label: (who === 'yours' ? 'yours: ' : '') + 'x = ' + T.numText(val) });
    if(k === 'dydx' && isFinite(val) && p.fig.mark){ var m = p.fig.mark, r = PL.fn(m.r)(m.th); mk.push({ tangent: [r * Math.cos(m.th), r * Math.sin(m.th)], slope: val, half: 1, who: who, label: (who === 'yours' ? 'yours: slope ' : 'slope ') + T.numText(val) }); }
    if(k === 'meet' && isFinite(val) && p.values.given.R){ var rv = PL.fn(p.values.given.r)(val); if(isFinite(rv)) mk.push({ point: [rv * Math.cos(val), rv * Math.sin(val)], who: who, label: (who === 'yours' ? 'yours: ' : '') + 'θ = ' + T.numText(val) }); }
    // the area problem's region is shaded once its limits are right
    if(k === 'lim' && who === 'right' && !fig.shade){ fig.shade = true; fig.redraw(); }
    if(k === 'setup' && who === 'right' && !fig.shade){ fig.shade = true; fig.redraw(); }
    if(!mk.length) return k === 'lim' || k === 'setup' ? who === 'right' : false;
    if(who === 'yours') last[k] = mk; else if(last[k]) mk = last[k].concat(mk);
    fig.marks.set(k, mk); fig.redraw();
    return true;
  }
  function quiz(host, data){
    var fig = null;
    T.drill(host, data, { slug: 'polar-lab', noun: 'drill',
      types: PL.KINDS.map(function(k){ return { value: k, label: PL.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: PL.generate, title: function(p){ return p.title; },
      extra: function(el, p, api){
        var box = document.createElement('div'); box.className = 'pl-figbox'; el.appendChild(box);
        fig = polarFigure(box, p);
        var s = api.area && window.LevlStudio && window.LevlStudio.get && document.getElementById('app').getAttribute('data-studio') ? window.LevlStudio.get() : null;
        if(s) setTimeout(function(){ s.caption(String(p.text).replace(/<\/?p[^>]*>/g, ' ').trim(), 'quiz'); }, 0);
      },
      method: function(s){ return METHOD[s.key]; },
      onTry: function(s, t, api){ return onTry(fig, s, t, api.problem); } });
  }
})();
