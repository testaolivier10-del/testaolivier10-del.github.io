/* Cell cycle checkpoints, tools v2 (docs/tools-v2-bio-cell-cycle-checkpoints-brief.md; the standard:
   docs/tools-v2-standard.md), on the shared kit (assets/course/tool-kit2.js) through the course adapter
   ApBioTools.studioKit2. The dish's model is ApBioMath.cellCycle (bio-tool-math.js); its numbers, the questions and the
   mini FRQ are data (bio/data/tools/cell-cycle-checkpoints.json; Explore's words are its "explore" block).

   THE ONE IDEA: checkpoints stop cells that should not divide; a broken brake or a stuck accelerator lets them through.
   Three tabs, one idea each, all on the same drawn cycle (a culture dish seen from above, split into G1, S, G2 and M
   round its rim, G0 in the middle, a gate bar at each checkpoint):
     "Cyclins"  one cell rides round the cycle; the CDKs inside it stay, cyclins E, A and B rise and fall, and each full
                cyclin–CDK opens the next gate (a teaching model of the levels, drawn on a graph beside it). Main
                control: drag the cell round (the knob on the rim); Watch it plays one cycle.
     "DNA damage"  a dish of cells (each drawn cell is 100 cells of the model), a UV lamp (its knob sets the damage per
                hour), p53 at the G1 and G2 gates (tap to break it), a spindle poison (tap to add it). Every change
                plays the 72 hours again; the time bar scrubs them.
     "Brakes and accelerators"  the same dish; a growth factor dropper (main control), and Rb (brake), Ras and
                cyclin D–CDK (accelerators) to break.
   Every number on the picture is counted from the cells drawn; the cause line's result waits for the picture.
   TEST YOURSELF, one dropdown: "Predict the cells" (kind cc in bio-skill-problems.js, four asks), "Find the broken
   checkpoint" (the old mystery dish, same record ids cell-cycle-checkpoints:find-<case>:a, #find) and the questions.
   One colour per idea: G1 green, S blue, G2 violet, M amber (the sectors and the cyclin that drives each step), damage
   red with a jagged mark, p53 teal, growth factor gold. Reduced motion: no gliding, a short cross fade to each state. */
(function(){
  'use strict';
  var SLUG = 'cell-cycle-checkpoints';
  var T = window.ApBioTools, M = window.ApBioMath;
  if(!T || !M) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ss(f){ f = clamp(f, 0, 1); return f * f * (3 - 2 * f); }
  function n1(v){ return (+v).toFixed(1); }
  function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs || {}) e.setAttribute(k, attrs[k]); return e; }
  function now(){ return (window.performance && performance.now()) || Date.now(); }
  function grp(v){ return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var MC = null, FAM = null;
  function tw(t, fs, wt){ if(!MC) MC = document.createElement('canvas').getContext('2d'); if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
  var RAD = Math.PI / 180;

  /* ---------------------------------------------------------------- the cycle drawn as a dish
     Sectors clockwise from the top: G1 150°, S 100°, G2 60°, M 50° (sized to hold the cells, not by hours: the hours
     are written beside each name). Gates: G1 checkpoint at G1 → S, G2 checkpoint at G2 → M, spindle checkpoint inside
     M (metaphase → anaphase). */
  var SEC = [['G1', -90, 60], ['S', 60, 160], ['G2', 160, 220], ['M', 220, 270]];
  var HRS = { G1: 9, S: 10, G2: 4.5, M: 0.5 };
  var GATE = { g1: 60, g2: 220, sp: 262 };
  /* time in the cycle (h) to an angle (degrees) and back, piecewise by phase */
  var TB = [[0, 9, -90, 60], [9, 19, 60, 160], [19, 23.5, 160, 220], [23.5, 24, 220, 270]];
  function angOf(t){ t = clamp(t, 0, 24); for(var i = 0; i < TB.length; i++){ var b = TB[i]; if(t <= b[1] || i === TB.length - 1) return b[2] + (b[3] - b[2]) * (t - b[0]) / (b[1] - b[0]); } return 270; }
  function tOf(a){ while(a < -90) a += 360; while(a >= 270) a -= 360; for(var i = 0; i < TB.length; i++){ var b = TB[i]; if(a <= b[3]) return b[0] + (b[1] - b[0]) * (a - b[2]) / (b[3] - b[2]); } return 24; }
  function phaseAt(t){ return t < 9 ? 'G1' : t < 19 ? 'S' : t < 23.5 ? 'G2' : 'M'; }

  /* the teaching model of cyclin levels (0 to 1) over one 24 h cycle; 4 CDK2 (cyclins E and A) and 4 CDK1 (cyclin B) */
  function cyc(t){
    var E = t < 4 ? 0 : t < 9 ? ss((t - 4) / 5) : t < 11.5 ? 1 - ss((t - 9) / 2.5) : 0;
    var A = t < 9.5 ? 0 : t < 13 ? ss((t - 9.5) / 3.5) : t < 23.5 ? 1 : t < 23.75 ? 1 - ss((t - 23.5) / 0.25) : 0;
    A = Math.min(A, 1 - E);
    var B = t < 15 ? 0 : t < 23.5 ? Math.pow((t - 15) / 8.5, 2) : t < 23.8 ? 1 : t < 23.95 ? 1 - ss((t - 23.8) / 0.15) : 0;
    return { E: E, A: A, B: B, nE: Math.round(4 * E), nA: Math.round(4 * A), nB: Math.round(4 * B) };
  }
  function gateOpen(t){ var c = cyc(t); return { g1: t >= 9 || c.nE >= 4, g2: (t >= 23.5 && t < 24) || c.nB >= 4, sp: t >= 23.8 }; }

  function dishGeom(W, H, tab){
    var phone = W < 640, g = { W: W, H: H, phone: phone, tab: tab };
    if(tab === 'cyclins'){
      if(phone){ g.R = Math.min(W / 2 - 50, (H - 236) / 2); g.cx = W / 2; g.cy = g.R + 78; g.graph = [16, g.cy + g.R + 36, W - 16, H - 12]; }
      else { g.R = Math.min((H - 132) / 2, W * 0.27); g.cx = 30 + g.R + 46; g.cy = H / 2 + 24; var gx = g.cx + g.R + 80; g.graph = [gx, Math.max(40, g.cy - g.R * 0.75), W - 26, Math.min(H - 30, g.cy + g.R * 0.75)]; }
    } else {
      // the props (p53 and the spindle poison, or Rb, Ras and cyclin D) sit on a bench: under the dish on a phone, left
      // of it on a wide screen; the gauge under the bench on a phone, right of the dish on a wide screen
      if(phone){ g.R = Math.min(W / 2 - 56, (H - 236) / 2); g.cx = W / 2; g.cy = g.R + 54; g.bench = { y: g.cy + g.R + 50, x0: 24, x1: W - 24, row: true }; g.gauge = [14, g.bench.y + 62, W - 14, H - 8]; }
      else { g.R = Math.min((H - 96) / 2, W * 0.3); g.cx = Math.max(g.R + 190, W * 0.44); g.cy = H / 2 + 8; g.bench = { x: Math.max(70, (g.cx - g.R - 40) / 2), y0: g.cy - g.R * 0.45, y1: g.cy + g.R * 0.75, row: false }; g.gauge = [g.cx + g.R + 64, g.cy - 30, W - 24, g.cy + 140]; }
    }
    g.r0 = g.R * 0.34; g.rin = g.r0 + 5; g.rout = g.R - 7;
    return g;
  }
  function pt(g, a, r){ return [g.cx + r * Math.cos(a * RAD), g.cy + r * Math.sin(a * RAD)]; }
  function arcPath(g, a0, a1, r0, r1){
    var p0 = pt(g, a0, r1), p1 = pt(g, a1, r1), p2 = pt(g, a1, r0), p3 = pt(g, a0, r0), lg = (a1 - a0) > 180 ? 1 : 0;
    return 'M' + n1(p0[0]) + ' ' + n1(p0[1]) + 'A' + n1(r1) + ' ' + n1(r1) + ' 0 ' + lg + ' 1 ' + n1(p1[0]) + ' ' + n1(p1[1]) + 'L' + n1(p2[0]) + ' ' + n1(p2[1]) + 'A' + n1(r0) + ' ' + n1(r0) + ' 0 ' + lg + ' 0 ' + n1(p3[0]) + ' ' + n1(p3[1]) + 'Z';
  }
  /* the static dish: glass, medium, sector tints, gates, phase names */
  function dishStatic(g, opt){
    opt = opt || {};
    var b = [], R = g.R;
    b.push('<circle class="cc2-glass" cx="' + n1(g.cx) + '" cy="' + n1(g.cy) + '" r="' + n1(R + 7) + '"/>');
    b.push('<circle class="cc2-agar" cx="' + n1(g.cx) + '" cy="' + n1(g.cy) + '" r="' + n1(R) + '" fill="url(#cc2-agar-' + (opt.id || 'x') + ')"/>');
    SEC.forEach(function(s){ b.push('<path class="cc2-sec is-' + s[0] + '" d="' + arcPath(g, s[1], s[2], g.r0, R) + '"/>'); });
    b.push('<circle class="cc2-g0" cx="' + n1(g.cx) + '" cy="' + n1(g.cy) + '" r="' + n1(g.r0) + '"/>');
    b.push('<circle class="cc2-rim" cx="' + n1(g.cx) + '" cy="' + n1(g.cy) + '" r="' + n1(R) + '"/>');
    return b.join('');
  }
  function gateSvg(g, id, state){
    // a bar across the ring at the gate's angle; open: lifted (rotated toward the next phase), broken: snapped
    var a = GATE[id], p0 = pt(g, a, g.r0 + 2), p1 = pt(g, a, g.R + 4), cls = 'cc2-gate is-' + state;
    if(state === 'open'){ var q = pt(g, a + 14, g.R - (g.R - g.r0) * 0.35); return '<g class="' + cls + '"><path class="cc2-gbar" d="M' + n1(p1[0]) + ' ' + n1(p1[1]) + 'L' + n1(q[0]) + ' ' + n1(q[1]) + '"/><circle class="cc2-gpost" cx="' + n1(p1[0]) + '" cy="' + n1(p1[1]) + '" r="5.5"/></g>'; }
    if(state === 'broken'){ var m1 = pt(g, a, g.R - (g.R - g.r0) * 0.42), m2 = pt(g, a - 9, g.r0 + (g.R - g.r0) * 0.38); return '<g class="' + cls + '"><path class="cc2-gbar" d="M' + n1(p1[0]) + ' ' + n1(p1[1]) + 'L' + n1(m1[0]) + ' ' + n1(m1[1]) + '"/><path class="cc2-gbar is-snap" d="M' + n1(m2[0]) + ' ' + n1(m2[1]) + 'L' + n1(p0[0]) + ' ' + n1(p0[1]) + '"/><circle class="cc2-gpost" cx="' + n1(p1[0]) + '" cy="' + n1(p1[1]) + '" r="5.5"/></g>'; }
    return '<g class="' + cls + '"><path class="cc2-gbar" d="M' + n1(p1[0]) + ' ' + n1(p1[1]) + 'L' + n1(p0[0]) + ' ' + n1(p0[1]) + '"/><circle class="cc2-gpost" cx="' + n1(p1[0]) + '" cy="' + n1(p1[1]) + '" r="5.5"/></g>';
  }
  /* each gate's name, written along its bar from the hole outward (turned so it never reads upside down) */
  var GATE_NAME = { g1: 'G1 checkpoint', g2: 'G2 checkpoint', sp: 'spindle checkpoint' };
  function gateLabels(g, fs){
    var L = [];
    Object.keys(GATE).forEach(function(id){
      // G1 and G2 read from near the hole outward; the spindle checkpoint ends at the rim (it starts in the hole, clear
      // of the G2 name beside it)
      var a = GATE[id], flip = a > 90 && a < 270, out = id === 'sp', p = pt(g, a, out ? g.R - 4 : g.r0 + 14), rot = flip ? a + 180 : a;
      var anchor = out ? (flip ? 'start' : 'end') : (flip ? 'end' : 'start');
      L.push('<text class="cc2-glab" data-gate="' + id + '" transform="translate(' + n1(p[0]) + ' ' + n1(p[1]) + ') rotate(' + n1(rot) + ')" x="0" y="' + n1(fs * 0.36) + '" text-anchor="' + anchor + '" style="font-size:' + fs + 'px">' + GATE_NAME[id] + '</text>');
    });
    return L.join('');
  }
  /* bare: the phase names only (the practice figure; Review fixes 2026-12-23, must fix 1: Explore's hours would contradict
     a problem's own cycle, and a student could copy them) */
  function phaseLabels(g, fs, bare){
    var L = [];
    SEC.forEach(function(s){
      // on a phone G1's name sits low on its sector, clear of the growth factor dropper and the UV lamp at the top right
      var am = s[0] === 'M' ? 232 : s[0] === 'G1' && g.phone ? 24 : (s[1] + s[2]) / 2, rr = g.R + 13 + fs * 0.9, p = pt(g, am, rr), hrs = HRS[s[0]];
      L.push('<text class="cc2-ph is-' + s[0] + '" x="' + n1(p[0]) + '" y="' + n1(p[1] + fs * 0.36) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + s[0] + (bare ? '' : ' <tspan class="cc2-hrs">' + (hrs === 4.5 ? '4½' : hrs === 0.5 ? '½' : hrs) + ' h</tspan>') + '</text>');
    });
    return L.join('');
  }

  /* ---------------------------------------------------------------- the dish's cells (one element each)
     Categories: G0, G1, h1 (held at the G1 checkpoint), S, G2, h2 (held at G2), M, hm (held in M by a spindle poison),
     each undamaged (0) or damaged (1). The drawn counts are the model's counts / 100, apportioned by largest remainder. */
  var CATS = ['G0', 'G1', 'h1', 'S', 'G2', 'h2', 'M', 'hm'];
  var KEYS = []; CATS.forEach(function(c){ KEYS.push(c + '0'); KEYS.push(c + '1'); });
  var NEXT = { G0: ['G1'], G1: ['h1', 'S', 'G0'], h1: ['S'], S: ['G2', 'h2'], G2: ['h2', 'M'], h2: ['M'], M: ['hm', 'G1'], hm: ['G1'] };
  var PER = 100;
  function catCounts(n){
    var heldMd = n.M > 0 ? n.dam.M * n.heldM / n.M : 0, c = {
      G00: n.G0 - n.dam.G0, G01: n.dam.G0,
      h10: 0, h11: n.held1, G10: n.G1 - n.dam.G1, G11: n.dam.G1 - n.held1,
      S0: n.S - n.dam.S, S1: n.dam.S,
      h20: 0, h21: n.held2, G20: n.G2 - n.dam.G2, G21: n.dam.G2 - n.held2,
      hm0: n.heldM - heldMd, hm1: heldMd, M0: (n.M - n.heldM) - (n.dam.M - heldMd), M1: n.dam.M - heldMd };
    KEYS.forEach(function(k){ c[k] = Math.max(0, c[k] || 0); });
    return c;
  }
  function apportion(c, total){
    var out = {}, rem = [], s = 0;
    KEYS.forEach(function(k){ var q = c[k] / PER, f = Math.floor(q); out[k] = f; s += f; rem.push([k, q - f]); });
    rem.sort(function(a, b){ return b[1] - a[1] || KEYS.indexOf(a[0]) - KEYS.indexOf(b[0]); });
    for(var i = 0; s < total && i < rem.length; i++, s++) out[rem[i][0]]++;
    return out;
  }
  function regionOf(cat){ return cat === 'G0' ? 'G0' : cat === 'G1' || cat === 'h1' ? 'G1' : cat === 'S' ? 'S' : cat === 'G2' || cat === 'h2' ? 'G2' : 'M'; }
  /* slot points in a region, ordered from the exit backward; the held cells take the first ones */
  function slots(g, reg, n){
    if(n <= 0) return { pts: [], s: 0 };
    var pts = [], s, a0, a1, i, j;
    if(reg === 'G0'){
      // the G0 cells fill a disk a little below the hole's centre, under its "G0 (resting)" name
      var rr = g.r0 - (g.phone ? 13 : 15), area = Math.PI * rr * rr, c0 = { cx: g.cx, cy: g.cy - (g.r0 - rr) + 3 }; s = Math.min(g.phone ? 26 : 34, Math.sqrt(area / n) * 0.95);
      for(var tries = 0; tries < 30; tries++){
        pts = [[c0.cx, c0.cy]];
        for(var r = s; r <= rr - s * 0.45; r += s * 0.88){ var k = Math.floor(2 * Math.PI * r / s); for(i = 0; i < k; i++){ var a = i * 360 / k + r; pts.push(pt(c0, a, r)); } }
        if(pts.length >= n) break; s *= 0.93;
      }
      return { pts: pts.slice(0, n), s: s };
    }
    var sec = SEC.filter(function(z){ return z[0] === reg; })[0];
    a0 = sec[1]; a1 = reg === 'M' ? GATE.sp - 1 : sec[2];
    var area2 = (a1 - a0) * RAD * (g.rout * g.rout - g.rin * g.rin) / 2; s = Math.min(g.phone ? 28 : 36, Math.sqrt(area2 / n) * 0.93);
    for(var t2 = 0; t2 < 40; t2++){
      pts = []; var row = 0;
      for(var r2 = g.rin + s / 2; r2 <= g.rout - s * 0.45; r2 += s * 0.87, row++){
        var pad = (s * 0.62) / r2 / RAD, span = (a1 - a0) - 2 * pad, k2 = Math.floor(span * RAD * r2 / s);
        if(k2 < 1) continue;
        for(j = 0; j < k2; j++){ var aa = a0 + pad + (j + 0.5) * span / k2; pts.push({ p: pt(g, aa, r2), a: aa, r: r2 }); }
      }
      if(pts.length >= n) break; s *= 0.93;
    }
    pts.sort(function(p, q){ return (q.a - p.a) || (q.r - p.r); });
    return { pts: pts.slice(0, n).map(function(z){ return z.p; }), s: s };
  }

  function cellInner(cat, dam, r){
    var h = [], nr = r * 0.46, phase = cat === 'h1' ? 'G1' : cat === 'h2' ? 'G2' : cat === 'hm' ? 'M' : cat;
    if(phase === 'G0') h.push('<ellipse class="cc2-cell is-G0" rx="' + n1(r * 1.12) + '" ry="' + n1(r * 0.78) + '"/><ellipse class="cc2-nuc" rx="' + n1(nr * 0.9) + '" ry="' + n1(nr * 0.7) + '"/>');
    else if(phase === 'M'){
      h.push('<circle class="cc2-cell is-M" r="' + n1(r * 1.05) + '"/>');
      if(cat === 'M') h.push('<path class="cc2-spin" d="M' + n1(-r * 0.78) + ' 0L0 ' + n1(-r * 0.5) + 'L' + n1(r * 0.78) + ' 0L0 ' + n1(r * 0.5) + 'Z M' + n1(-r * 0.78) + ' 0H' + n1(r * 0.78) + '"/>');
      var xs = cat === 'M' ? [[0, -r * 0.32], [0, 0], [0, r * 0.32]] : [[-r * 0.36, -r * 0.22], [r * 0.3, -r * 0.3], [r * 0.05, r * 0.34]];
      xs.forEach(function(q){ var u = r * 0.2; h.push('<path class="cc2-chr" d="M' + n1(q[0] - u) + ' ' + n1(q[1] - u * 0.7) + 'L' + n1(q[0] + u) + ' ' + n1(q[1] + u * 0.7) + 'M' + n1(q[0] - u) + ' ' + n1(q[1] + u * 0.7) + 'L' + n1(q[0] + u) + ' ' + n1(q[1] - u * 0.7) + '"/>'); });
    } else {
      var k = phase === 'G1' ? 0.9 : phase === 'S' ? 1 : 1.12;
      h.push('<circle class="cc2-cell is-' + phase + '" r="' + n1(r * k) + '"/>');
      h.push('<circle class="cc2-nuc' + (phase === 'S' ? ' is-S' : phase === 'G2' ? ' is-G2' : '') + '" r="' + n1(nr * k) + '"/>');
      if(phase === 'S') h.push('<path class="cc2-copy" d="M' + n1(-nr * k * 0.7) + ' 0H' + n1(nr * k * 0.7) + '"/>');
    }
    if(dam){ var z = r * 0.34; h.push('<path class="cc2-dmg" d="M' + n1(-z) + ' ' + n1(-z * 0.4) + 'L' + n1(-z * 0.3) + ' ' + n1(z * 0.45) + 'L' + n1(z * 0.25) + ' ' + n1(-z * 0.45) + 'L' + n1(z) + ' ' + n1(z * 0.4) + '"/>'); }
    if(cat === 'h1' || cat === 'h2') h.push('<circle class="cc2-held" r="' + n1(r * 1.25) + '"/>');
    return h.join('');
  }

  /* A dish of cells on an svg group: set(drawnCounts, deaths) reconciles the cells (a moving one keeps its element),
     frame(dt) glides them. Used by Explore (animated) and by Find the broken checkpoint (still). */
  function Dish(gHost, still){
    var cells = [], nid = 1, G = null;
    function key(c){ return c.cat + c.dam; }
    function add(cat, dam, x, y, born){
      var el = gHost.appendChild(mk('g', 'cc2-c')), c = { id: nid++, cat: cat, dam: dam, el: el, x: x, y: y, tx: x, ty: y, op: still || !born ? 1 : 0, fade: 0, r: 0, sig: '' };
      cells.push(c); return c;
    }
    function setCat(c, cat, dam){ c.cat = cat; c.dam = dam; c.sig = ''; }
    function layout(){
      var by = {}, alive = cells.filter(function(c){ return !c.fade; });
      alive.forEach(function(c){ var rg = regionOf(c.cat); (by[rg] = by[rg] || []).push(c); });
      Object.keys(by).forEach(function(rg){
        var list = by[rg].sort(function(a, b){ var ha = /^h/.test(a.cat) ? 0 : 1, hb = /^h/.test(b.cat) ? 0 : 1; return ha - hb || a.id - b.id; });
        var sl = slots(G, rg, list.length), base = G.phone ? 10.5 : 13.5, r = Math.max(4.5, Math.min(base, sl.s * 0.42));
        list.forEach(function(c, i){ var p = sl.pts[i] || [G.cx, G.cy]; c.tx = p[0]; c.ty = p[1]; if(c.r !== r){ c.r = r; c.sig = ''; } });
      });
    }
    function set(want, o){
      o = o || {};
      var alive = cells.filter(function(c){ return !c.fade; }), byK = {}, need = {}, sur = [];
      alive.forEach(function(c){ (byK[key(c)] = byK[key(c)] || []).push(c); });
      KEYS.forEach(function(k){ var have = byK[k] || [], n = want[k] || 0; if(have.length > n) sur = sur.concat(have.slice(n)); else if(n > have.length) need[k] = n - have.length; });
      function take(k){ if(need[k] > 0){ need[k]--; return true; } return false; }
      var left = [];
      // 1. new damage: same phase, now damaged
      sur.forEach(function(c){ if(c.dam === '0' && take(c.cat + '1')) setCat(c, c.cat, '1'); else left.push(c); });
      sur = left; left = [];
      // 2. forward along the cycle (a held damaged cell that moves on was repaired); M to G1 divides in two
      sur.forEach(function(c){
        var nx = NEXT[c.cat], done = false;
        for(var i = 0; i < nx.length && !done; i++){
          var to = nx[i], dams = c.dam === '1' ? ((c.cat === 'h1' || c.cat === 'h2') ? ['1', '0'] : ['1']) : ['0', '1'];
          for(var j = 0; j < dams.length && !done; j++) if(take(to + dams[j])){
            var wasM = c.cat === 'M' || c.cat === 'hm', px = c.x, py = c.y;
            setCat(c, to, dams[j]); done = true;
            if(wasM && to === 'G1' && take('G1' + dams[j])){ var tw2 = add('G1', dams[j], px, py, false); tw2.op = c.op; }
          }
        }
        if(!done) left.push(c);
      });
      // 3. whatever is left over: a held damaged cell dies (blebs) when the deaths went up, others fade out
      var deaths = o.deaths || 0;
      left.forEach(function(c){ c.fade = still ? 2 : 1; c.dying = deaths > 0 && (c.cat === 'h1' || c.cat === 'h2'); if(c.dying) deaths--; c.sig = ''; });
      // 4. needs nobody filled: new cells fade in at their place
      KEYS.forEach(function(k){ for(var i = 0; i < (need[k] || 0); i++) add(k.slice(0, -1), k.slice(-1), G.cx, G.cy, true); });
      layout();
      cells.forEach(function(c){ if(c.op === 0 && !c.fade && c.x === G.cx && c.y === G.cy){ c.x = c.tx; c.y = c.ty; } });
      if(still || o.snap) snap();
    }
    function snap(){ cells = cells.filter(function(c){ if(c.fade){ c.el.remove(); return false; } return true; }); cells.forEach(function(c){ c.x = c.tx; c.y = c.ty; c.op = 1; paint(c); }); }
    function paint(c){
      var sig = c.cat + c.dam + c.r + (c.dying ? 'd' : '');
      if(c.sig !== sig){ c.el.innerHTML = cellInner(c.cat, c.dam === '1', c.r) + (c.dying ? '<g class="cc2-blebs"><circle r="' + n1(c.r * 0.3) + '" cx="' + n1(c.r * 1.05) + '" cy="' + n1(-c.r * 0.3) + '"/><circle r="' + n1(c.r * 0.26) + '" cx="' + n1(-c.r * 0.9) + '" cy="' + n1(c.r * 0.6) + '"/><circle r="' + n1(c.r * 0.22) + '" cx="' + n1(c.r * 0.2) + '" cy="' + n1(c.r * 1.05) + '"/></g>' : ''); c.el.setAttribute('class', 'cc2-c' + (c.dying ? ' is-dying' : '')); c.el.setAttribute('data-k', c.fade ? 'gone' : c.cat + c.dam); c.sig = sig; }
      var tr = 'translate(' + n1(c.x) + ' ' + n1(c.y) + ')' + (c.dying ? ' scale(' + n1(0.55 + 0.45 * c.op) + ')' : '');
      if(c.tr !== tr){ c.el.setAttribute('transform', tr); c.tr = tr; }
      var o = n1(c.op); if(c.opS !== o){ c.el.style.opacity = o; c.opS = o; }
    }
    function frame(dt, reduced){
      var moving = false, k = reduced ? 1 : Math.min(1, dt * 7);
      cells = cells.filter(function(c){
        if(c.fade){ c.op = reduced ? 0 : Math.max(0, c.op - dt * (c.dying ? 1.3 : 2.6)); if(c.op <= 0.01){ c.el.remove(); return false; } moving = true; }
        else if(c.op < 1){ c.op = reduced ? 1 : Math.min(1, c.op + dt * 3); moving = true; }
        var dx = c.tx - c.x, dy = c.ty - c.y;
        if(Math.abs(dx) + Math.abs(dy) > 0.3){ c.x += dx * k; c.y += dy * k; moving = true; } else { c.x = c.tx; c.y = c.ty; }
        paint(c); return true;
      });
      return moving;
    }
    function clear(){ cells.forEach(function(c){ c.el.remove(); }); cells = []; }
    function counts(){ var o = {}; KEYS.forEach(function(k){ o[k] = 0; }); cells.forEach(function(c){ if(!c.fade) o[key(c)]++; }); return o; }
    return { set: set, frame: frame, clear: clear, counts: counts, snap: snap, geom: function(g){ if(g){ G = g; layout(); } return G; }, cells: function(){ return cells; } };
  }

  /* ================================================================ the page */
  function boot(){
    var K = window.LevlKit2;
    T.mount(SLUG, function(app, data, ctx){
      var esc = T.esc, C = M.cellCycle, P = data.model, EX = data.explore, TMAX = P.tEnd;
      var S = { tab: 'cyclins', mode: 'explore', took: false,
        cyclins: { t: 2 },
        damage: { dmg: 0.02, p53: true, spindle: false, t: TMAX, fresh: false },
        growth: { gf: 0, rb: false, ras: false, cycd: false, t: TMAX, fresh: false } };
      app.insertAdjacentHTML('beforeend', '<div class="bt-intro">' + data.intro + '</div>' + T.box('How this model works', data.howItWorks) +
        '<section class="bt-card" aria-labelledby="cc-q"><h2 id="cc-q">Questions about this model</h2><div class="bt-qs bio-qs"></div></section>');
      function TS(){ return S[S.tab]; }
      function isDish(){ return S.tab !== 'cyclins'; }
      function condOf(tab){ var x = S[tab]; return tab === 'damage' ? { gf: 1, damage: x.dmg, p53: x.p53, rb: false, cycd: false, ras: false, spindle: x.spindle } : { gf: x.gf, damage: 0, p53: true, rb: x.rb, cycd: x.cycd, ras: x.ras, spindle: false }; }
      var simCache = {};
      function simOf(c){ var k = JSON.stringify(c); if(!simCache[k]) simCache[k] = C.simulate(P, c); return simCache[k]; }
      function recAt(t){ var sim = simOf(condOf(S.tab)), i = clamp(Math.round(t / P.dt), 0, sim.length - 1); return sim[i]; }
      function drawnWant(t){ var n = recAt(t); return apportion(catCounts(n), Math.round(n.N / PER)); }

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'cc2';
      var tabs = K.tabs({ label: 'What to explore', items: [{ value: 'cyclins', label: EX.tabs.cyclins, short: EX.tabs.cyclinsShort }, { value: 'damage', label: EX.tabs.damage, short: EX.tabs.damageShort }, { value: 'growth', label: EX.tabs.growth, short: EX.tabs.growthShort }], value: 'cyclins',
        onChange: function(v){ hideCue(true); setTab(v); } });
      stage.appendChild(tabs.el);
      var head = K.head({ purpose: EX.purpose.cyclins, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var scene = document.createElement('div'); scene.className = 'cc2-scene';
      var svg = mk('svg', 'cc2-svg', { role: 'img', 'data-ls-text': 'keep' });
      svg.innerHTML = '<defs><radialGradient id="cc2-agar-x" cx=".5" cy=".45" r=".6"><stop offset="0" class="cc2-a0"/><stop offset="1" class="cc2-a1"/></radialGradient></defs>' +
        '<g class="cc2-back"></g><g class="cc2-rays"></g><g class="cc2-gf"></g><g class="cc2-gates"></g><g class="cc2-cells"></g><g class="cc2-graph"></g><g class="cc2-props"></g><g class="cc2-labs"></g><g class="cc2-one"></g><g class="cc2-gauge"></g>';
      scene.appendChild(svg);
      var fade = document.createElement('div'); fade.className = 'cc2-fade'; fade.setAttribute('aria-hidden', 'true'); scene.appendChild(fade);
      stage.appendChild(scene);
      var layer = K.layer(scene);
      var PT = {}; ['back', 'rays', 'gf', 'gates', 'cells', 'one', 'graph', 'props', 'labs', 'gauge'].forEach(function(k){ PT[k] = svg.querySelector('.cc2-' + k); });
      var dish = Dish(PT.cells, false);
      function crossfade(){ if(!K.reduced()) return; fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }

      var timeRow = document.createElement('div'); timeRow.className = 'cc2-time';
      var prog = K.progress({ label: 'Hours since the cells were plated', min: 0, max: TMAX, step: 1, value: TMAX, big: true, valuetext: function(v){ return clockName(v); },
        onStart: function(){ hideCue(true); player.stop(); S.took = false; tourDid('time'); },
        onInput: function(v){ if(!isDish()) return; TS().t = v; TS().fresh = false; prog.name(clockName(v)); kick(); } });
      var player = K.player({ min: 0, max: TMAX, speed: function(v){ return isDish() ? 12 : (v >= 23.3 ? 0.35 : 3); }, labels: { play: 'Watch it', pause: 'Pause', again: 'Watch again' },
        get: function(){ return isDish() ? TS().t : S.cyclins.t; },
        set: function(v){ if(isDish()){ TS().t = v; var tn = now(); if(v >= TMAX || tn - (S.progAt || 0) > 120){ S.progAt = tn; prog.value(Math.round(v)); } prog.name(clockName(v)); } else { S.cyclins.t = v; if(knob) knob.value(v); } kick(); },
        before: function(){ hideCue(true); S.took = false; tourDid('watch'); toScene(); if(!isDish() && S.cyclins.t >= 23.99) S.cyclins.t = 0; },
        onEnd: function(){ S.took = true; if(isDish()){ prog.value(TMAX); prog.name(clockName(TMAX)); } say(EX.takeaway[S.tab]); kick(); } });
      player.el.classList.add('is-sm');
      timeRow.appendChild(prog.el); timeRow.appendChild(player.el);
      stage.appendChild(timeRow);
      var cause = K.cause({ label: 'Why' });
      var lines = document.createElement('div'); lines.className = 'cc2-lines'; lines.appendChild(cause.el); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
      function say(tx){ live.textContent = ''; setTimeout(function(){ live.textContent = tx; }, 40); }
      function toScene(){ var b = scene.getBoundingClientRect(), vh = window.innerHeight || 800; if(b.top >= 0 && b.bottom <= vh) return; try{ scene.scrollIntoView({ block: 'center', behavior: K.reduced() ? 'auto' : 'smooth' }); }catch(e){} }
      function clockName(v){ return isDish() ? Math.round(v) + ' h after plating' : ''; }
      function playFrom0(){ player.stop(); var ts = TS(); ts.t = 0; prog.value(0); prog.name(clockName(0)); dish.set(drawnWant(0), { snap: true }); if(K.reduced()){ ts.t = TMAX; prog.value(TMAX); prog.name(clockName(TMAX)); kick(); return; } player.start(); }

      /* ---- the controls on the picture */
      var G = null, knob = null, lamp = null, drop = null, taps = {};
      // the kit's tap look (a dashed outline round the protein and its name, a hand badge that pulses until first used;
      // no chip, which would sit on the name)
      function tapBtn(id, label, fn){
        var t = K.tap(layer, { key: 'apbio-cc-' + id, label: label, box: [0, 0, 1, 1], pressed: false, chip: false, onClick: function(){ hideCue(true); tourDid('tap'); fn(); } });
        t.el.classList.add('cc2-tap'); t.el.setAttribute('data-id', id); taps[id] = t.el; t.el.__t = t; return t.el;
      }
      tapBtn('p53', 'p53', function(){ change(function(x){ x.p53 = !x.p53; }); say(S.damage.p53 ? EX.say.p53on : EX.say.p53off); });
      tapBtn('spindle', 'spindle', function(){ change(function(x){ x.spindle = !x.spindle; }); say(S.damage.spindle ? EX.say.spinOn : EX.say.spinOff); });
      tapBtn('rb', 'Rb', function(){ change(function(x){ x.rb = !x.rb; }); say(S.growth.rb ? EX.say.rbOff : EX.say.rbOn); });
      tapBtn('ras', 'Ras', function(){ change(function(x){ x.ras = !x.ras; }); say(S.growth.ras ? EX.say.rasOn : EX.say.rasOff); });
      tapBtn('cycd', 'cyclin D', function(){ change(function(x){ x.cycd = !x.cycd; }); say(S.growth.cycd ? EX.say.cycdOn : EX.say.cycdOff); });
      var mend = document.createElement('button'); mend.type = 'button'; mend.className = 'tk2-btn is-sm cc2-mend'; mend.textContent = 'Normal cells'; mend.hidden = true; mend.setAttribute('aria-label', 'Normal cells: mend every broken part and remove the drug');
      mend.addEventListener('click', function(){ change(function(x){ if(S.tab === 'damage'){ x.p53 = true; x.spindle = false; } else { x.rb = false; x.ras = false; x.cycd = false; } }); say(EX.say.mend); });
      layer.el.appendChild(mend);
      function change(fn){ var ts = TS(); fn(ts); ts.fresh = true; S.took = false; crossfade(); drawStatic(); refHtml(); playFrom0(); }

      function makeKnobs(){
        if(knob){ knob.el.remove(); knob = null; } if(lamp){ lamp.el.remove(); lamp = null; } if(drop){ drop.el.remove(); drop = null; }
        if(S.tab === 'cyclins'){
          var rk = G.R + 1;
          knob = K.handle(layer, { key: 'apbio-cc-cell', label: 'Where the cell is in its cycle', value: S.cyclins.t, min: 0, max: 24, step: 0.25,
            at: function(v){ return pt(G, angOf(v), rk); }, pick: function(x, y){ var a = Math.atan2(y - G.cy, x - G.cx) / RAD; return Math.round(tOf(a) * 4) / 4; },
            dir: function(v){ return angOf(v) + 90; }, valuetext: function(v){ return cycText(v); },
            keys: function(v, k, sh){ var st = sh ? 2 : 0.5; if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(24, v + st); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(0, v - st); return undefined; },
            onStart: function(){ hideCue(true); player.stop(); S.took = false; tourDid('cell'); }, onInput: function(v){ S.cyclins.t = v; kick(); } });
        } else if(S.tab === 'damage'){
          var L = G.lamp;
          lamp = K.drag(layer, { key: 'apbio-cc-uv', label: 'UV light: DNA damage per hour', min: 0, max: 5, step: 0.5, value: S.damage.dmg * 100, quiet: true,
            valuetext: function(v){ return v + '% of cells damaged per hour'; }, track: L.track, tag: function(v){ return 'UV ' + v + '%/h'; }, tagSide: L.side,
            onInput: function(v){ hideCue(true); tourDid('uv'); S.damage.dmg = v / 100; S.damage.fresh = true; S.took = false; drawRays(); },
            onEnd: function(){ crossfade(); refHtml(); playFrom0(); } });
        } else {
          var D = G.drop;
          drop = K.drag(layer, { key: 'apbio-cc-gf', label: 'Growth factor in the medium', min: 0, max: 100, step: 10, value: S.growth.gf * 100,
            valuetext: function(v){ return v + '% growth factor'; }, track: D.track, tag: function(v){ return v + '%'; }, tagSide: D.side,
            onInput: function(v){ hideCue(true); tourDid('gf'); S.growth.gf = v / 100; S.growth.fresh = true; S.took = false; drawGf(); },
            onEnd: function(){ crossfade(); refHtml(); playFrom0(); } });
        }
      }

      /* ---- the static drawing (on a resize or a tab or setting change) */
      function drawStatic(){
        var W = Math.max(300, scene.clientWidth || 600), H = Math.max(320, scene.clientHeight || 480);
        G = dishGeom(W, H, S.tab);
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        var fs = G.phone ? 12 : 14;
        PT.back.innerHTML = dishStatic(G, {});
        PT.labs.innerHTML = phaseLabels(G, fs) + gateLabels(G, G.phone ? 11.5 : 12.5) + (isDish() ? '<text class="cc2-tag is-g0" x="' + n1(G.cx) + '" y="' + n1(G.cy + G.r0 - (G.phone ? 8 : 10)) + '" text-anchor="middle" style="font-size:' + (G.phone ? 11.5 : 12.5) + 'px">G0 (resting)</text>' : '');
        // where the controls sit
        if(!G.bench){ G.lamp = null; G.drop = null; }
        else if(G.phone){
          G.lamp = { x: G.W - 64, y: 8, track: [G.W - 20, 118, G.W - 20, 22], side: 'left' };
          // on the right, over the wide G1 sector where growth factor acts, so the dropper and its tag leave G2 clear
          G.drop = { track: [G.W - 36, 128, G.W - 36, 36], side: 'left', lab: 'top' };
        } else {
          var lx = G.cx + G.R * 0.8 + 46;
          G.lamp = { x: lx, y: 16, track: [lx + 70, 130, lx + 70, 24], side: 'right' };
          var dx = G.cx - G.R * 0.8 - 46;
          G.drop = { track: [dx - 70, 130, dx - 70, 30], side: 'left', body: dx, lab: 'body' };
        }
        drawProps(); drawRays(); drawGf(); drawGates();
        makeKnobs(); placeTaps();
        dish.geom(G);
        if(isDish()){ PT.one.innerHTML = ''; PT.graph.innerHTML = ''; if(PT.cells.style.display) PT.cells.style.display = ''; drawGauge(); }
        else { dish.clear(); PT.gauge.innerHTML = ''; drawGraphStatic(); }
        prog.el.hidden = !isDish(); prog.name(clockName(TS().t));
        if(cue.active()) setTimeout(function(){ cue.place(); }, 0);
      }
      function drawProps(){
        var b = [], fs = G.phone ? 11.5 : 13;
        if(S.tab === 'damage'){
          var L = G.lamp;
          b.push('<g class="cc2-lamp"><rect class="cc2-lampb" x="' + n1(L.x - 26) + '" y="' + n1(L.y) + '" width="52" height="22" rx="6"/><rect class="cc2-bulb" x="' + n1(L.x - 20) + '" y="' + n1(L.y + 22) + '" width="40" height="7" rx="3"/><text class="cc2-plab" x="' + n1(L.x) + '" y="' + n1(L.y + 15) + '" text-anchor="middle" style="font-size:' + fs + 'px">UV</text></g>');
          // p53 and the spindle poison vial on the bench
          var bp = benchAt(2), gp = bp[0], vp = bp[1];
          G.p53 = { x: gp[0], y: gp[1] }; G.vial = { x: vp[0], y: vp[1] };
          b.push(protein('p53', gp[0], gp[1], S.damage.p53 ? 'p53' : 'p53 lost', !S.damage.p53, fs));
          b.push('<g class="cc2-vial' + (S.damage.spindle ? ' is-in' : '') + '"><rect class="cc2-vglass" x="' + n1(vp[0] - 11) + '" y="' + n1(vp[1] - 20) + '" width="22" height="34" rx="6"/><rect class="cc2-vliq" x="' + n1(vp[0] - 8) + '" y="' + n1(vp[1] - 4) + '" width="16" height="15" rx="4"/>' +
            '<text class="cc2-plab' + (S.damage.spindle ? ' is-on' : '') + '" x="' + n1(vp[0]) + '" y="' + n1(vp[1] + 30) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + (S.damage.spindle ? 'spindle poison in' : 'spindle poison') + '</text></g>');
        } else if(S.tab === 'growth'){
          var D = G.drop.track, lw0 = tw('growth factor', fs, 800);
          if(G.drop.lab === 'top') b.push('<g class="cc2-dropper"><rect class="cc2-dglass" x="' + n1(D[0] - 9) + '" y="' + n1(D[3] - 12) + '" width="18" height="' + n1(D[1] - D[3] + 20) + '" rx="8"/><text class="cc2-plab" x="' + n1(Math.min(D[0], G.W - lw0 / 2 - 4)) + '" y="' + n1(D[3] - 18) + '" text-anchor="middle" style="font-size:' + fs + 'px">growth factor</text></g>');
          else { var bx = G.drop.body; b.push('<g class="cc2-dropper"><rect class="cc2-dglass" x="' + n1(bx - 12) + '" y="16" width="24" height="44" rx="8"/><path class="cc2-dtip" d="M' + n1(bx - 5) + ' 60L' + n1(bx) + ' 76L' + n1(bx + 5) + ' 60Z"/><text class="cc2-plab" x="' + n1(bx + 18) + '" y="' + n1(42) + '" style="font-size:' + fs + 'px">growth factor</text></g>'); }
          // the brake and the accelerators beside the G1 checkpoint
          var list = [['ras', 'Ras', S.growth.ras, 'stuck on'], ['cycd', 'cyclin D', S.growth.cycd, 'too much'], ['rb', 'Rb', S.growth.rb, 'lost']], bq = benchAt(3);
          G.gp = {};
          list.forEach(function(q, i){ var p = bq[i]; G.gp[q[0]] = { x: p[0], y: p[1] }; b.push(protein(q[0], p[0], p[1], q[2] ? q[1] + ' ' + q[3] : q[1], q[2], fs, q[0] === 'rb' ? 'brake' : 'accelerator')); });
        }
        PT.props.innerHTML = b.join('');
      }
      function benchAt(n){
        var B = G.bench, out = [];
        for(var i = 0; i < n; i++) out.push(B.row ? [B.x0 + (B.x1 - B.x0) * (i + 0.5) / n, B.y] : [B.x, B.y0 + (B.y1 - B.y0) * (n === 1 ? 0.5 : i / (n - 1))]);
        return out;
      }
      function protein(kind, x, y, name, broken, fs, role){
        var r = G.phone ? 12 : 14, h = '<g class="cc2-prot is-' + kind + (broken ? ' is-broken' : '') + '">';
        if(kind === 'p53') h += '<circle cx="' + n1(x - r * 0.45) + '" cy="' + n1(y - r * 0.4) + '" r="' + n1(r * 0.55) + '"/><circle cx="' + n1(x + r * 0.45) + '" cy="' + n1(y - r * 0.4) + '" r="' + n1(r * 0.55) + '"/><circle cx="' + n1(x - r * 0.45) + '" cy="' + n1(y + r * 0.45) + '" r="' + n1(r * 0.55) + '"/><circle cx="' + n1(x + r * 0.45) + '" cy="' + n1(y + r * 0.45) + '" r="' + n1(r * 0.55) + '"/>';
        else h += '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(r * 1.05) + '" ry="' + n1(r * 0.85) + '"/>';
        if(broken){ var z = 'M' + n1(x - r) + ' ' + n1(y - r * 0.9); for(var i = 1; i <= 5; i++) z += 'L' + n1(x - r + i * r * 0.4) + ' ' + n1(y + (i % 2 ? r * 0.9 : -r * 0.9)); h += '<path class="cc2-pbreak" d="' + z + '"/>'; }
        var ly = y + r + fs + 2, lw = tw(name, fs, 800), lx = clamp(x, lw / 2 + 4, G.W - lw / 2 - 4);
        h += '<text class="cc2-plab' + (broken ? ' is-broken' : '') + '" x="' + n1(lx) + '" y="' + n1(ly) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(name) + '</text>';
        if(role) h += '<text class="cc2-plab is-soft" x="' + n1(lx) + '" y="' + n1(ly + fs + 9) + '" text-anchor="middle" style="font-size:' + Math.max(11.5, fs - 1) + 'px">' + role + '</text>';
        return h + '</g>';
      }
      function drawRays(){
        if(S.tab !== 'damage'){ PT.rays.innerHTML = ''; return; }
        var L = G.lamp, k = S.damage.dmg / 0.05, b = [];
        if(k > 0) for(var i = 0; i < 4; i++){ var tx = G.cx + G.R * (0.1 + 0.22 * i) - G.R * 0.2, ty = G.cy - G.R * (0.55 - 0.1 * i); b.push('<path class="cc2-ray" style="opacity:' + n1(0.25 + 0.55 * k) + '" d="M' + n1(L.x - 14 + i * 9) + ' ' + n1(L.y + 30) + 'L' + n1(tx) + ' ' + n1(ty) + '"/>'); }
        PT.rays.innerHTML = b.join('');
      }
      function drawGf(){
        if(S.tab !== 'growth'){ PT.gf.innerHTML = ''; return; }
        var n = Math.round(S.growth.gf * 24), b = [], rng = M.rng(7);
        for(var i = 0; i < 24; i++){ var a = rng() * 360, r = G.r0 * 0.4 + rng() * (G.R - G.r0 * 0.4 - 6), p = pt(G, a, r); if(i < n) b.push('<circle class="cc2-gfdot" cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="2.6"/>'); }
        PT.gf.innerHTML = b.join('');
      }
      function gateStates(){
        if(S.tab === 'cyclins'){ var o = gateOpen(S.cyclins.t); return { g1: o.g1 ? 'open' : 'shut', g2: o.g2 ? 'open' : 'shut', sp: o.sp ? 'open' : 'shut' }; }
        if(S.tab === 'damage') return { g1: S.damage.p53 ? 'shut' : 'broken', g2: 'shut', sp: 'shut' };
        var x = S.growth; return { g1: (x.rb || x.ras || x.cycd) ? 'broken' : 'shut', g2: 'shut', sp: 'shut' };
      }
      var lastGates = '';
      function drawGates(){
        var gs = gateStates(), k = JSON.stringify(gs) + G.W + G.H; if(k === lastGates) return; lastGates = k;
        PT.gates.innerHTML = gateSvg(G, 'g1', gs.g1) + gateSvg(G, 'g2', gs.g2) + gateSvg(G, 'sp', gs.sp);
      }
      function placeTaps(){
        var k = layer.scale(), show = { p53: S.tab === 'damage', spindle: S.tab === 'damage', rb: S.tab === 'growth', ras: S.tab === 'growth', cycd: S.tab === 'growth' };
        Object.keys(taps).forEach(function(id){
          var b = taps[id]; b.hidden = !show[id]; if(!show[id]) return;
          var p = id === 'p53' ? G.p53 : id === 'spindle' ? G.vial : G.gp[id], fsz = G.phone ? 11.5 : 13, w = G.phone ? 94 : 112;
          var top = p.y - (id === 'spindle' ? 26 : (G.phone ? 12 : 14) + 8), bot = id === 'spindle' ? p.y + 34 : p.y + (G.phone ? 12 : 14) + fsz + 6 + (S.tab === 'growth' ? fsz + 9 : 0);
          b.__t.place([p.x - w / 2, top, w, bot - top]);
          var x = S[S.tab], on = { p53: !x.p53, spindle: x.spindle, rb: x.rb, ras: x.ras, cycd: x.cycd }[id];
          b.setAttribute('aria-pressed', String(!!on));
          b.setAttribute('aria-label', EX.tapLabel[id][on ? 1 : 0]);
        });
        var broken = S.tab === 'damage' ? (!S.damage.p53 || S.damage.spindle) : S.tab === 'growth' ? (S.growth.rb || S.growth.ras || S.growth.cycd) : false;
        mend.hidden = !broken;
        if(!mend.hidden){
          mend.style.right = 'auto';
          // on a phone the button sits at the top left on both dish tabs (the dropper and the UV lamp are at the top right)
          mend.style.left = (G.phone ? 8 : Math.max(8, G.bench.x * k - 60)) + 'px';
          mend.style.top = ((G.phone ? 8 : G.H - 52) * k) + 'px'; }
      }

      /* ---- the gauge: counted from the cells drawn */
      function drawGauge(){
        var x0 = G.gauge[0], y0 = G.gauge[1], fs = G.phone ? 12 : 13.5, rows = S.tab === 'damage' ? ['cells', 'dam', 'died'] : ['cells', 'g0'];
        var h = ['<g class="cc2-key">'], lh = G.phone ? 22 : 24, colW = G.phone ? (G.W - 28) / rows.length : 0, rowH = 56;
        rows.forEach(function(r, i){
          var x = G.phone ? x0 + i * colW : x0, y = G.phone ? y0 + 14 : y0 + i * rowH + 14;
          var icon = r === 'cells' ? '<circle class="cc2-cell is-G1" r="6"/><circle class="cc2-nuc" r="2.8"/>' : r === 'dam' ? '<circle class="cc2-cell is-G1" r="6"/><path class="cc2-dmg" d="M-4 -1.5L-1 2L1 -2L4 1.5"/>' : r === 'died' ? '<circle class="cc2-cell is-G1 is-dead" r="5"/><circle class="cc2-bleb" r="2" cx="5.5" cy="-2"/><circle class="cc2-bleb" r="1.7" cx="-5" cy="3"/>' : '<ellipse class="cc2-cell is-G0" rx="7" ry="4.8"/><ellipse class="cc2-nuc" rx="2.6" ry="2"/>';
          h.push('<g transform="translate(' + n1(x + 8) + ' ' + n1(y - 4) + ')">' + icon + '</g><text class="cc2-gk" x="' + n1(x + 20) + '" y="' + n1(y) + '" style="font-size:' + fs + 'px" data-g="' + r + 'k">' + EX.gauge[r] + '</text>' +
            '<text class="cc2-gv" x="' + n1(x + 20) + '" y="' + n1(y + fs + 14) + '" style="font-size:' + (fs + 2) + 'px" data-g="' + r + '">0</text>');
        });
        var ky = G.phone ? y0 + 14 + fs + 36 : y0 + rows.length * rowH + 10;
        h.push('<text class="cc2-gnote" x="' + n1(x0) + '" y="' + n1(ky) + '" style="font-size:' + (G.phone ? 11.5 : 12.5) + 'px">' + esc(EX.gauge.note) + '</text></g>');
        PT.gauge.innerHTML = h.join('');
        G.gv = {}; PT.gauge.querySelectorAll('[data-g]').forEach(function(e){ G.gv[e.getAttribute('data-g')] = e; });
      }
      function updGauge(dc){
        if(!G.gv) return;
        var cells = 0, dam = 0, g0 = 0; KEYS.forEach(function(k){ cells += dc[k]; if(k.slice(-1) === '1') dam += dc[k]; if(/^G0/.test(k)) g0 += dc[k]; });
        var n = recAt(TS().t), died = Math.round(n.cumDied / PER);
        var v = { cells: grp(cells * PER), dam: grp(dam * PER), died: grp(died * PER), g0: grp(g0 * PER) };
        Object.keys(v).forEach(function(k){ var e = G.gv[k]; if(e && e.textContent !== v[k]) e.textContent = v[k]; });
        V.gauge = { cells: cells, dam: dam, died: died, g0: g0 };
      }

      /* ---- the cyclins tab: one cell on the ring and the graph of the levels */
      function drawGraphStatic(){
        var g = G.graph, x0 = g[0] + (G.phone ? 8 : 10), x1 = g[2] - 6, y0 = g[1] + 6, y1 = g[3] - (G.phone ? 22 : 26), fs = G.phone ? 11.5 : 12.5, yTop = y0 + fs + 8;
        G.gx = function(t){ return x0 + (x1 - x0) * t / 24; }; G.gy = function(v){ return y1 - (y1 - yTop) * v / 1.1; };
        var b = ['<rect class="cc2-gpaper" x="' + n1(g[0]) + '" y="' + n1(g[1] - 4) + '" width="' + n1(g[2] - g[0]) + '" height="' + n1(g[3] - g[1] + 4) + '" rx="10"/>'];
        [[0, 9, 'G1'], [9, 19, 'S'], [19, 23.5, 'G2'], [23.5, 24, 'M']].forEach(function(s){ b.push('<rect class="cc2-gband is-' + s[2] + '" x="' + n1(G.gx(s[0])) + '" y="' + n1(G.gy(1.1)) + '" width="' + n1(G.gx(s[1]) - G.gx(s[0])) + '" height="' + n1(y1 - G.gy(1.1)) + '"/>'); if(s[2] !== 'M') b.push('<text class="cc2-gph is-' + s[2] + '" x="' + n1((G.gx(s[0]) + G.gx(s[1])) / 2) + '" y="' + n1(y1 + fs + 4) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + s[2] + '</text>'); });
        b.push('<text class="cc2-gph is-M" x="' + n1(G.gx(24) - 1) + '" y="' + n1(y1 + fs + 4) + '" text-anchor="end" style="font-size:' + fs + 'px">M</text>');
        // CDK: always there (a flat line at the top), then the three cyclins
        b.push('<path class="cc2-cdkline" d="M' + n1(x0) + ' ' + n1(G.gy(1.06)) + 'H' + n1(x1) + '"/>');
        ['E', 'A', 'B'].forEach(function(k){ var d = ''; for(var t = 0; t <= 24.001; t += 0.1){ d += (t ? 'L' : 'M') + n1(G.gx(t)) + ' ' + n1(G.gy(cyc(t)[k])); } b.push('<path class="cc2-cyc is-' + k + '" d="' + d + '"/>'); });
        var lab = [['CDK always there', 12, 1.06, 'cdk'], ['cyclin E', 3.4, 0.56, 'E'], ['cyclin A', 13.6, 0.86, 'A'], ['cyclin B', 17.4, 0.46, 'B']];
        if(G.phone) lab = [['CDK always there', 12, 1.06, 'cdk'], ['cyclin E', 2.4, 0.5, 'E'], ['cyclin A', 12.2, 0.84, 'A'], ['cyclin B', 16.4, 0.4, 'B']];
        lab.forEach(function(q){ b.push('<text class="cc2-clab is-' + q[3] + '" x="' + n1(G.gx(q[1])) + '" y="' + n1(G.gy(q[2]) - 5) + '" text-anchor="' + (q[3] === 'cdk' ? 'middle' : 'start') + '" style="font-size:' + fs + 'px">' + q[0] + '</text>'); });
        b.push('<path class="cc2-gcur" d=""/><circle class="cc2-gdot is-E" r="4"/><circle class="cc2-gdot is-A" r="4"/><circle class="cc2-gdot is-B" r="4"/>');
        PT.graph.innerHTML = b.join('');
        G.gcur = PT.graph.querySelector('.cc2-gcur'); G.gdots = {}; PT.graph.querySelectorAll('.cc2-gdot').forEach(function(e){ G.gdots[e.getAttribute('class').slice(-1)] = e; });
        // the cell: CDK slots and its cyclins (one element each)
        var rc = Math.max(28, Math.min(64, (G.R - G.r0) * (G.phone ? 0.47 : 0.42)));
        G.rc = rc;
        var h = '<g class="cc2-big"><g class="cc2-bigA"><circle class="cc2-cell is-G1" r="' + n1(rc) + '"/><circle class="cc2-nuc" r="' + n1(rc * 0.42) + '"/><path class="cc2-copy"/><g class="cc2-chrs"></g>';
        for(var i = 0; i < 8; i++){ var a = -90 + i * 45 + 22.5, px = rc * 0.7 * Math.cos(a * RAD), py = rc * 0.7 * Math.sin(a * RAD), cs = rc * 0.15;
          h += '<g class="cc2-cdk ' + (i < 4 ? 'is-k2' : 'is-k1') + '" transform="translate(' + n1(px) + ' ' + n1(py) + ') rotate(' + n1(a + 90) + ')"><path class="cc2-cdkb" d="M' + n1(-cs) + ' ' + n1(-cs * 0.4) + 'A' + n1(cs) + ' ' + n1(cs) + ' 0 1 0 ' + n1(cs) + ' ' + n1(-cs * 0.4) + 'L' + n1(cs * 0.45) + ' ' + n1(-cs * 0.4) + 'A' + n1(cs * 0.45) + ' ' + n1(cs * 0.45) + ' 0 1 1 ' + n1(-cs * 0.45) + ' ' + n1(-cs * 0.4) + 'Z"/><circle class="cc2-cyb" cy="' + n1(-cs * 0.55) + '" r="' + n1(cs * 0.62) + '"/></g>'; }
        h += '</g><g class="cc2-bigB" style="display:none"><circle class="cc2-cell is-G1" r="' + n1(rc * 0.78) + '"/><circle class="cc2-nuc" r="' + n1(rc * 0.33) + '"/></g></g>';
        h += '<text class="cc2-blab" text-anchor="middle" style="font-size:' + fs + 'px"><tspan class="cc2-bl1" x="0" dy="0"></tspan><tspan class="cc2-bl2" x="0" dy="' + (fs + 3) + '"></tspan></text>';
        PT.one.innerHTML = h;
        G.bl1 = PT.one.querySelector('.cc2-bl1'); G.bl2 = PT.one.querySelector('.cc2-bl2');
        G.big = PT.one.querySelector('.cc2-big'); G.bigA = PT.one.querySelector('.cc2-bigA'); G.bigB = PT.one.querySelector('.cc2-bigB'); G.blab = PT.one.querySelector('.cc2-blab');
        G.cdks = [].slice.call(PT.one.querySelectorAll('.cc2-cdk')); G.nuc = PT.one.querySelector('.cc2-bigA .cc2-nuc'); G.copy = PT.one.querySelector('.cc2-bigA .cc2-copy'); G.chrs = PT.one.querySelector('.cc2-chrs'); G.bigCell = PT.one.querySelector('.cc2-bigA .cc2-cell');
        G.lastPhase = '';
      }
      function cycText(t){ var c = cyc(t), ph = phaseAt(t); return ph + ', ' + (Math.round(t * 4) / 4) + ' h into the cycle: cyclin E with ' + c.nE + ' CDK2, cyclin A with ' + c.nA + ' CDK2, cyclin B with ' + c.nB + ' of 4 CDK1'; }
      function frameCyclins(){
        var t = S.cyclins.t, c = cyc(t), a = angOf(t), rm = (G.r0 + G.R) / 2, p = pt(G, a, rm), rc = G.rc, ph = phaseAt(t);
        // the cell's look by phase; at the end of M it pinches into two
        var split = t >= 23.88 ? ss((t - 23.88) / 0.12) : 0, sep = split * rc * 0.95;
        G.big.setAttribute('transform', 'translate(' + n1(p[0]) + ' ' + n1(p[1]) + ') rotate(' + n1(a + 90) + ')');
        var grow = ph === 'G1' ? 0.86 + 0.14 * t / 9 : ph === 'M' ? 1.08 : ph === 'G2' ? 1.08 : 1;
        G.bigA.setAttribute('transform', 'translate(' + n1(-sep) + ' 0) scale(' + n1(grow * (1 - 0.22 * split)) + ')');
        G.bigB.style.display = split > 0 ? '' : 'none'; G.bigB.setAttribute('transform', 'translate(' + n1(sep) + ' 0)'); G.bigB.style.opacity = n1(split);
        var mitotic = t >= 23.5, ana = t >= 23.8;
        if(G.lastPhase !== ph + mitotic + ana){
          G.lastPhase = ph + mitotic + ana;
          G.nuc.style.display = mitotic ? 'none' : '';
          G.nuc.setAttribute('class', 'cc2-nuc' + (ph === 'S' ? ' is-S' : ph === 'G2' ? ' is-G2' : ''));
          G.bigCell.setAttribute('class', 'cc2-cell is-' + ph);
          var ch = '';
          if(mitotic){ var u = rc * 0.13; [[-0.3], [0], [0.3]].forEach(function(q){ var y = q[0] * rc; if(!ana) ch += '<path class="cc2-chr" d="M' + n1(-u) + ' ' + n1(y - u * 0.7) + 'L' + n1(u) + ' ' + n1(y + u * 0.7) + 'M' + n1(-u) + ' ' + n1(y + u * 0.7) + 'L' + n1(u) + ' ' + n1(y - u * 0.7) + '"/>'; else ch += '<path class="cc2-chr" d="M' + n1(-rc * 0.42) + ' ' + n1(y - u * 0.6) + 'l' + n1(u * 1.2) + ' ' + n1(u * 0.6) + 'l' + n1(-u * 1.2) + ' ' + n1(u * 0.6) + 'M' + n1(rc * 0.42) + ' ' + n1(y - u * 0.6) + 'l' + n1(-u * 1.2) + ' ' + n1(u * 0.6) + 'l' + n1(u * 1.2) + ' ' + n1(u * 0.6) + '"/>'; });
            ch += '<path class="cc2-spin" d="M0 ' + n1(-rc * 0.62) + 'L' + n1(rc * 0.4) + ' 0L0 ' + n1(rc * 0.62) + 'L' + n1(-rc * 0.4) + ' 0Z"/>'; }
          G.chrs.innerHTML = ch;
        }
        // DNA being copied in S: a stripe that grows across the nucleus
        if(ph === 'S'){ var f = (t - 9) / 10, w = rc * 0.42 * 0.8; G.copy.setAttribute('d', 'M' + n1(-w) + ' 0H' + n1(-w + 2 * w * f)); G.copy.style.display = ''; } else G.copy.style.display = 'none';
        // the CDKs: 4 CDK2 (cyclin E, then A) and 4 CDK1 (cyclin B); a cyclin sits in a CDK while it is bound
        var k2E = c.nE, k2A = c.nA;
        G.cdks.forEach(function(e, i){
          var on = i < 4 ? (i < k2E ? 'E' : i < k2E + k2A ? 'A' : '') : (i - 4 < c.nB ? 'B' : '');
          var cls = 'cc2-cdk ' + (i < 4 ? 'is-k2' : 'is-k1') + (on ? ' is-on is-' + on : '');
          if(e.getAttribute('class') !== cls) e.setAttribute('class', cls);
        });
        // the label under the cell names what is bound now
        // the label in the dish's hole names what is bound now (two short lines)
        var l1 = c.nB ? 'cyclin B–CDK1' : c.nA && c.nE ? 'cyclins E and A' : c.nA ? 'cyclin A–CDK2' : c.nE ? 'cyclin E–CDK2' : 'no cyclin', l2 = c.nB ? c.nB + ' of 4 CDK1' : c.nA && c.nE ? c.nE + ' + ' + c.nA + ' of 4 CDK2' : c.nA ? c.nA + ' of 4 CDK2' : c.nE ? c.nE + ' of 4 CDK2' : 'CDKs idle', txt = l1 + ': ' + l2;
        if(G.bl1.textContent !== l1) G.bl1.textContent = l1; if(G.bl2.textContent !== l2) G.bl2.textContent = l2;
        var fsz = parseFloat(G.blab.style.fontSize) || 12; G.blab.setAttribute('transform', 'translate(' + n1(G.cx) + ' ' + n1(G.cy - fsz * 0.25) + ')');
        // the graph's cursor at this time
        var gx = G.gx(t); G.gcur.setAttribute('d', 'M' + n1(gx) + ' ' + n1(G.gy(1.1)) + 'V' + n1(G.gy(0)));
        ['E', 'A', 'B'].forEach(function(k){ var d = G.gdots[k]; d.setAttribute('cx', n1(gx)); d.setAttribute('cy', n1(G.gy(c[k]))); d.style.opacity = c[k] > 0.02 ? '1' : '0'; });
        // a gate's name fades while the riding cell passes over it, so the cell's chromosomes stay in view
        if(!G.glabs) G.glabs = [].slice.call(PT.labs.querySelectorAll('.cc2-glab'));
        G.glabs.forEach(function(e){ var ga = GATE[e.getAttribute('data-gate')], da = Math.abs(((a - ga + 540) % 360) - 180) * RAD * rm, u = da < rc + 10; if(e.classList.contains('is-under') !== u) e.classList.toggle('is-under', u); });
        drawGates();
        V.drawn = { t: t, nE: G.cdks.filter(function(e){ return /is-E/.test(e.getAttribute('class')); }).length, nA: G.cdks.filter(function(e){ return /is-A/.test(e.getAttribute('class')); }).length, nB: G.cdks.filter(function(e){ return /is-B/.test(e.getAttribute('class')); }).length, label: txt };
      }

      /* ---- one frame */
      var V = { lastTs: 0, recI: -1, lastDied: 0 }, raf = 0;
      function frame(ts0){
        raf = 0;
        if(!G || S.mode !== 'explore' || stage.hidden) return;
        var dt = V.lastTs ? Math.min(0.1, (ts0 - V.lastTs) / 1000) : 0; V.lastTs = ts0;
        var rm = K.reduced(), more = false;
        if(!isDish()){ frameCyclins(); words(); return; }
        var ts = TS(), i = clamp(Math.round(ts.t / P.dt), 0, TMAX / P.dt);
        if(i !== V.recI){
          var n = recAt(ts.t), died = Math.round(n.cumDied / PER), prevDied = V.recI < 0 ? died : V.lastDied;
          dish.set(drawnWant(ts.t), { deaths: Math.max(0, died - prevDied), snap: V.recI < 0 || rm });
          V.recI = i; V.lastDied = died;
        }
        more = dish.frame(dt, rm);
        var dc = dish.counts(); updGauge(dc);
        V.drawn = { t: ts.t, counts: dc, want: drawnWant(ts.t) };
        words();
        if(more || player.playing()) raf = requestAnimationFrame(frame);
      }
      function kick(){ if(!raf) raf = requestAnimationFrame(frame); }
      function stopLoop(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } V.lastTs = 0; }

      /* ---- the cause line, from what is drawn; the result waits until the picture shows it */
      var lastKey = '';
      function words(){
        var parts, ts = TS();
        if(S.took && (isDish() ? ts.t >= TMAX - 0.5 : true) && !player.playing()){ if(lastKey !== 'take' + S.tab){ cause.take(EX.takeaway[S.tab]); lastKey = 'take' + S.tab; } return; }
        var W = EX.words;
        if(S.tab === 'cyclins'){
          var t = ts.t, c = cyc(t), o = gateOpen(t);
          if(t < 4) parts = [{ t: W.c.eLow, role: 'E' }, { t: W.c.cdkOff, role: 'cdk' }, { t: W.c.grows, role: 'ink' }];
          else if(t < 9 && !o.g1) parts = [{ t: W.c.eRise, role: 'E' }, { t: W.c.eBinds, role: 'cdk' }, { t: W.c.g1Shut, role: 'ink' }];
          else if(t < 9) parts = [{ t: W.c.eFull, role: 'E' }, { t: W.c.g1Open, role: 'gate' }, { t: W.c.sNext, role: 'ink' }];
          else if(t < 19) parts = [{ t: W.c.aOn, role: 'A' }, { t: W.c.copying, role: 'ink' }, { t: W.c.dna.replace('{n}', (2 + 2 * (t - 9) / 10).toFixed(1)), role: 'ink' }];
          else if(!o.g2) parts = [{ t: W.c.bRise, role: 'B' }, { t: W.c.bBinds, role: 'cdk' }, { t: W.c.g2Shut, role: 'ink' }];
          else if(t < 23.5) parts = [{ t: W.c.bFull, role: 'B' }, { t: W.c.g2Open, role: 'gate' }, { t: W.c.mNext, role: 'ink' }];
          else if(t < 23.8) parts = [{ t: W.c.attach, role: 'M' }, { t: W.c.spWait, role: 'gate' }, { t: W.c.bKept, role: 'B' }];
          else if(t < 23.95) parts = [{ t: W.c.allOn, role: 'M' }, { t: W.c.bGone, role: 'B' }, { t: W.c.sisters, role: 'ink' }];
          else parts = [{ t: W.c.bZero, role: 'B' }, { t: W.c.cdkOff2, role: 'cdk' }, { t: W.c.two, role: 'ink' }];
        } else {
          var d = V.drawn, g = d && d.counts; if(!g) return;
          var cells = 0, dam = 0, g0 = 0, hm = 0; KEYS.forEach(function(k){ cells += g[k]; if(k.slice(-1) === '1') dam += g[k]; if(/^G0/.test(k)) g0 += g[k]; if(/^hm/.test(k)) hm += g[k]; });
          var early = ts.t < 12;
          if(S.tab === 'damage'){
            var x = S.damage;
            if(x.spindle) parts = [{ t: W.d.spin, role: 'M' }, { t: W.d.noAttach, role: 'gate' }, early ? null : { t: W.d.stuck.replace('{n}', grp(hm * PER)), role: 'M' }];
            else if(!x.dmg) parts = [{ t: W.d.noUv, role: 'ink' }, { t: W.d.noDamage, role: 'ink' }, early ? null : { t: W.d.grow.replace('{n}', grp(cells * PER)), role: 'ink' }];
            else if(x.p53) parts = [{ t: W.d.uv, role: 'dmg' }, { t: W.d.p53holds, role: 'p53' }, early ? null : { t: W.d.damOf.replace('{d}', grp(dam * PER)).replace('{n}', grp(cells * PER)), role: 'dmg' }];
            else parts = [{ t: W.d.uv, role: 'dmg' }, { t: W.d.p53lost, role: 'bad' }, early ? null : { t: W.d.damOf.replace('{d}', grp(dam * PER)).replace('{n}', grp(cells * PER)), role: 'dmg' }];
          } else {
            var y = S.growth, mut = y.rb ? 'rb' : y.ras ? 'ras' : y.cycd ? 'cycd' : null, res = early ? null : (g0 * 2 > cells ? { t: W.g.rest.replace('{n}', grp(g0 * PER)), role: 'ink' } : { t: W.g.grew.replace('{n}', grp(cells * PER)), role: 'gf' });
            if(mut && y.gf < 1) parts = [{ t: W.g[mut], role: 'bad' }, { t: W.g[mut + 'So'], role: 'gate' }, res];
            else if(mut) parts = [{ t: W.g.full, role: 'gf' }, { t: W.g[mut], role: 'bad' }, res];
            else if(y.gf <= 0) parts = [{ t: W.g.none, role: 'gf' }, { t: W.g.rbHolds, role: 'gate' }, res];
            else if(y.gf < 1) parts = [{ t: W.g.some, role: 'gf' }, { t: W.g.someSo, role: 'gate' }, res];
            else parts = [{ t: W.g.full, role: 'gf' }, { t: W.g.fullSo, role: 'gate' }, res];
          }
          parts = parts.filter(Boolean);
        }
        var key = JSON.stringify(parts);
        if(key !== lastKey){ cause.set(parts); lastKey = key; }
      }

      /* ---- the tabs */
      function setTab(v){
        player.stop(); S.tab = v; S.took = false; tabs.value(v); head.purpose(EX.purpose[v]);
        lastKey = ''; lastGates = ''; V.recI = -1; dish.clear();
        player.el.hidden = false;
        drawStatic(); prog.value(isDish() ? TS().t : 0); prog.name(clockName(TS().t)); refHtml(); kick();
        setTimeout(function(){ if(cue.active()) cue.place(); }, 30);
      }

      /* ---- the first visit cue and Show me how */
      var cue = K.cue(layer, { key: 'apbio-cell-cycle', text: EX.cue.cyclins, side: 'above', at: function(){ return G && knob ? pt(G, angOf(S.cyclins.t), G.R + 1) : [0, 0]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End|Enter| )/.test(e.key)) hideCue(true); }, true);
      var tour = K.tour({ key: 'apbio-cell-cycle', label: 'Show me how', steps: [
        { id: 'cell', text: EX.tour.cell, target: function(){ return S.tab === 'cyclins' && knob ? knob.knob || knob.el : tabs.el; } },
        { id: 'tap', text: EX.tour.tap, target: function(){ return S.tab === 'cyclins' ? tabs.el : taps[S.tab === 'growth' ? 'rb' : 'p53']; } },
        // the Cyclins tab has no time bar (it is hidden there): this step points at Watch it and says so (review fixes
        // 2026-12-23, should fix 6); the kit reads text when it shows the step
        { id: 'time', get text(){ return S.tab === 'cyclins' ? EX.tour.timeCyc : EX.tour.time; }, target: function(){ return S.tab === 'cyclins' ? player.el : prog.input; } }] });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ hideCue(false); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(function(){ tour.start(true); }, 60); }

      /* ---------------------------------------------------- "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec cc2-ref';
      function refHtml(){
        var html = '<p class="cc2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>';
        if(S.tab === 'cyclins'){
          html += '<h3 class="ls-title-l">' + esc(EX.ref.cycTitle) + '</h3><p class="bt-small">' + EX.ref.cyc + '</p>' +
            T.dataTable(['Hours into the cycle', 'Phase', 'Cyclin E–CDK2', 'Cyclin A–CDK2', 'Cyclin B–CDK1'], [0, 6, 8, 9, 12, 18, 21, 23, 23.5, 23.8, 24].map(function(t){ var c = cyc(t); return [String(t), phaseAt(t === 24 ? 0 : t), c.nE + ' of 4', c.nA + ' of 4', c.nB + ' of 4']; }), EX.ref.cycTable);
        } else {
          var c = condOf(S.tab), sim = simOf(c), rows = [0, 12, 24, 36, 48, 60, 72].map(function(t){ var n = C.at(sim, t); return [String(t), grp(n.N), T.F(n.pctG1, 0) + '%', T.F(n.pctS, 0) + '%', T.F(n.pctG2M, 0) + '%', T.F(n.pctDam, 0) + '%', grp(n.cumDied)]; });
          var n72 = C.at(sim, Math.round(TS().t / P.dt) * P.dt);
          html += '<h3 class="ls-title-l">' + esc(EX.ref.dishTitle) + ': ' + esc(settingName()) + '</h3>' +
            T.dataTable(['Hours', 'Cells', 'G0 or G1', 'S', 'G2 or M', 'Damaged DNA', 'Died (total)'], rows, EX.ref.dishTable) +
            T.plot({ title: EX.ref.plotTitle, x: { label: 'Time', unit: 'h', min: 0, max: 72, step: 12 }, y: { label: 'Cells', unit: 'cells', min: 0, max: 8000, step: 2000 }, curves: [{ points: sim.filter(function(_, i){ return i % 4 === 0; }).map(function(n){ return [n.t, n.N]; }), cls: 's1' }] }) +
            '<h3 class="ls-title-l">' + esc(EX.ref.histTitle).replace('{t}', String(Math.round(TS().t))) + '</h3>' +
            T.dataTable(['DNA per cell (units)', 'Share of cells'], data.histBins.map(function(b, i){ return [esc(b), T.F(100 * n72.hist[i] / n72.N, 1) + '%']; }), EX.ref.histCap) +
            '<p class="bt-small">' + EX.ref.scale + '</p>';
        }
        ref.innerHTML = html;
      }
      function settingName(){
        if(S.tab === 'damage'){ var x = S.damage; return 'UV ' + (x.dmg * 100) + '% per hour' + (x.p53 ? ', p53 working' : ', p53 lost') + (x.spindle ? ', spindle poison' : ''); }
        var y = S.growth, m = [y.rb ? 'Rb lost' : '', y.ras ? 'Ras stuck on' : '', y.cycd ? 'too much cyclin D' : ''].filter(Boolean);
        return (y.gf * 100) + '% growth factor' + (m.length ? ', ' + m.join(', ') : '');
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); startTour(); });

      /* ================================================ Test yourself: Find the broken checkpoint (the old mystery dish) */
      var CASES = [
        { id: 'p53', set: function(g){ return { gf: 1, damage: g.pick([0.02, 0.03, 0.04]), p53: false, rb: false, cycd: false, ras: false, spindle: false }; } },
        { id: 'growth', set: function(g){ var w = g.pick(['rb', 'cycd', 'ras']), c = { gf: g.pick([0, 0.1, 0.2]), damage: g.pick([0, 0.01]), p53: true, rb: false, cycd: false, ras: false, spindle: false }; c[w] = true; return c; } },
        { id: 'spindle', set: function(g){ return { gf: g.pick([0.6, 0.8, 1]), damage: g.pick([0, 0.01]), p53: true, rb: false, cycd: false, ras: false, spindle: true }; } },
        { id: 'normal', set: function(g){ return { gf: g.pick([0.1, 0.2, 0.6, 1]), damage: g.pick([0.01, 0.02, 0.03]), p53: true, rb: false, cycd: false, ras: false, spindle: false }; } }
      ];
      var fm = { n: 0, seed: 1 + Math.floor(Math.random() * 99999), cur: null };
      var fStage = document.createElement('div'); fStage.className = 'cc2 cc2-find';
      var fDock = document.createElement('div'); fDock.className = 'cc2-dock';
      function fNew(){
        var g = M.rng(fm.seed + 7919 * fm.n), cs = CASES[(fm.n + g.int(0, 3)) % 4]; fm.n++;
        var c = cs.set(g), hr = g.pick([24, 36, 48]), a = C.at(C.simulate(P, c), hr);
        fm.cur = { cs: cs, c: c, a: a, hr: hr, done: false, opts: g.shuffle(['p53', 'growth', 'spindle', 'normal']) };
        fPaint();
        if(ctx.studio){ ctx.studio.done(false, 'quiz'); ctx.studio.task({ kicker: 'Dish ' + fm.n, title: EX.find.title, todo: EX.find.todo }, 'quiz'); }
      }
      function fPaint(){
        var f = fm.cur, a = f.a, W = Math.max(320, Math.min(620, (fStage.clientWidth || 560) - 8)), H = Math.round(W * (W < 480 ? 0.92 : 0.74));
        var g = dishGeom(W, H, 'damage'); g.cx = W / 2; g.R = Math.min(W / 2 - 46, H / 2 - 40); g.cy = H / 2 + 4; g.r0 = g.R * 0.34; g.rin = g.r0 + 5; g.rout = g.R - 7;
        var fs = W < 480 ? 12 : 13.5;
        fStage.innerHTML = '<figure class="ccf"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(EX.find.aria.replace('{h}', f.hr)) + '"><defs><radialGradient id="cc2-agar-f" cx=".5" cy=".45" r=".6"><stop offset="0" class="cc2-a0"/><stop offset="1" class="cc2-a1"/></radialGradient></defs>' +
          dishStatic(g, { id: 'f' }) + gateSvg(g, 'g1', 'shut') + gateSvg(g, 'g2', 'shut') + gateSvg(g, 'sp', 'shut') + '<g class="ccf-cells"></g>' + phaseLabels(g, fs) + gateLabels(g, W < 480 ? 11.5 : 12.5) + '</svg>' +
          '<figcaption class="bt-small">' + esc(EX.find.caption.replace('{h}', f.hr)) + '</figcaption></figure>';
        var d = Dish(fStage.querySelector('.ccf-cells'), true); d.geom(g); d.set(apportion(catCounts(a), Math.round(a.N / PER)), {});
        var clue = [[EX.find.clue.gf, T.F(f.c.gf * 100, 0) + '%'], [EX.find.clue.uv, T.F(f.c.damage * 100, 0) + '% per hour'], [EX.find.clue.cells, grp(a.N)], [EX.find.clue.g0, T.F(100 * a.G0 / a.N, 0) + '%'], [EX.find.clue.m, T.F(100 * a.M / a.N, 0) + '%'], [EX.find.clue.divdam, T.F(a.pctDivDam, 0) + '%'], [EX.find.clue.died, grp(a.cumDied)]];
        var id = T.nid('ccf');
        fDock.innerHTML = T.dataTable(['Measured', 'This dish'], clue, EX.find.tableCap.replace('{h}', f.hr)) +
          '<fieldset class="cc2-ask"><legend>' + esc(EX.find.legend) + '</legend>' + f.opts.map(function(o, i){ return '<div class="bt-radio"><input type="radio" name="' + id + '" id="' + id + i + '" value="' + o + '"><label for="' + id + i + '">' + esc(EX.find.opts[o]) + '</label></div>'; }).join('') + '</fieldset>' +
          '<div class="bt-buttons"><button type="button" class="btn-press sm" data-f="check">Check</button></div><p class="cc2-ffb" role="status" aria-live="polite"></p>';
        fDock.querySelector('[data-f="check"]').addEventListener('click', fCheck);
      }
      function fCheck(){
        var f = fm.cur, a = fDock.querySelector('input:checked'), fb = fDock.querySelector('.cc2-ffb');
        if(f.done) return;
        if(!a){ fb.textContent = EX.find.pick; return; }
        f.done = true;
        var ok = a.value === f.cs.id;
        fDock.querySelectorAll('input,button').forEach(function(x){ x.disabled = true; });
        T.record(SLUG, [{ id: SLUG + ':find-' + f.cs.id + ':a', correct: ok, topic: data.topic, level: 'analyze', diff: 2, group: 'find' }]);
        T.event('apbio-tool-question', { tool: SLUG, correct: ok });
        var c = f.c, w = f.cs.id === 'growth' ? (c.rb ? EX.find.which.rb : c.ras ? EX.find.which.ras : EX.find.which.cycd) : '';
        var why = EX.find.why[f.cs.id].replace('{dd}', T.F(f.a.pctDivDam, 0)).replace('{gf}', T.F(c.gf * 100, 0)).replace('{m}', grp(f.a.heldM)).replace('{which}', w);
        fb.textContent = (ok ? 'Right. ' : 'Not quite. ') + EX.find.opts[f.cs.id] + '.';
        if(ctx.studio){
          ctx.studio.task(null, 'quiz');
          ctx.studio.done({ kicker: ok ? 'Right' : 'Not quite', tone: ok ? 'good' : 'bad', title: esc(EX.find.opts[f.cs.id] + '.'), text: esc(why) + (window.LevlReport ? ' ' + T.report(SLUG + ':find-' + f.cs.id) : ''),
            next: { label: 'Next dish', onClick: function(){ fNew(); } }, links: [{ label: 'Try this dish again', onClick: function(){ fm.n--; fNew(); } }] }, 'quiz');
        }
      }

      /* ---------------------------------------------------- the two modes */
      function shown(mode, part){
        S.mode = mode;
        if(mode !== 'explore'){ hideCue(false); player.stop(); stopLoop(); if(tour.active()) tour.stop(); }
        if(mode === 'quiz' && part === 'find') setTimeout(function(){ if(!fm.cur) fNew(); else fPaint(); }, 30);
        if(mode !== 'explore') return;
        setTimeout(function(){ drawStatic(); V.recI = -1; dish.clear(); kick(); if(!tour.active()) cue.show(); }, 30);
      }
      var prac = !!(data.practice && window.ApBioProblems && window.ApBioProblems.generate.cc);
      ctx.kit2 = { stage: stage, ref: ref, questionsLabel: 'Questions', practiceLabel: 'Predict the cells',
        parts: (prac ? [{ value: 'practice', label: 'Predict the cells', practice: true }] : []).concat([{ value: 'find', label: 'Find the broken checkpoint', dock: fDock, stage: fStage, task: { kicker: 'Find the broken checkpoint', title: EX.find.title, todo: EX.find.todo } }]),
        onShow: function(m, p){ shown(m, p); } };
      refHtml();
      T.questions(app.querySelector('.bt-qs'), data.questions, data.stimuli, SLUG);
      if(data.frq) T.frq(app, data.frq, SLUG);
      if(prac) T.skillTool(app, { contexts: data.practice.contexts }, { slug: SLUG, kind: 'cc', stage: ccStage, pickLabel: 'Predict the cells', pickSub: '' });

      /* The practice problem's picture: the cycle with the asked cell (or the dish's situation) marked. */
      function ccStage(host, stt){
        var x = stt.input, W = Math.max(300, Math.min(560, Math.floor(host.clientWidth || (host.parentNode && host.parentNode.clientWidth) || 520) - 12)), H = Math.round(W * 0.56);
        var g = { W: W, H: H, phone: W < 480, cx: H / 2 + 10, cy: H / 2, R: H / 2 - 40 }; g.r0 = g.R * 0.34; g.rin = g.r0 + 5; g.rout = g.R - 7;
        var fs = g.phone ? 11.5 : 12.5, out = [dishStatic(g, { id: 'p' }), gateSvg(g, 'g1', 'shut'), gateSvg(g, 'g2', 'shut'), gateSvg(g, 'sp', 'shut'), phaseLabels(g, fs, true)];
        var tx = g.cx + g.R + 52, lines = [];
        if(x.ask === 'dna'){
          var at = { g0: null, g1: 4, h1: 8.8, smid: 14, g2: 21, h2: 23.3, pro: 23.55, meta: 23.7, spin: 23.7, ana: 23.84, dau: 0.3 }[x.state];
          if(at == null){ out.push('<circle class="ccp-mark" cx="' + n1(g.cx) + '" cy="' + n1(g.cy) + '" r="' + n1(g.r0 * 0.7) + '"/>'); }
          else { var p = pt(g, angOf(at), (g.r0 + g.R) / 2); out.push('<circle class="ccp-mark" cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="' + n1((g.R - g.r0) * 0.32) + '"/>'); }
          lines = [x.org + ', 2n = ' + x.n2, 'the ringed cell'];
        } else if(x.ask === 'time'){ lines = [x.how === 'micro' ? 'cells counted by stage' : 'cells sorted by DNA', 'cycle: ' + x.T + ' h']; }
        else if(x.ask === 'arrest'){ lines = [x.cells, EX.prac[x.scen] || '']; }
        else lines = [x.gene + ' gene', EX.prac[x.chg] || ''];
        lines.forEach(function(l, i){ out.push('<text class="cc2-tag" x="' + n1(tx) + '" y="' + n1(g.cy - 10 + i * (fs + 8)) + '" style="font-size:' + fs + 'px">' + esc(l) + '</text>'); });
        host.innerHTML = '<figure class="ccp"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(x.label) + '"><defs><radialGradient id="cc2-agar-p" cx=".5" cy=".45" r=".6"><stop offset="0" class="cc2-a0"/><stop offset="1" class="cc2-a1"/></radialGradient></defs>' + out.join('') + '</svg></figure>';
      }

      // test hooks (scripts/tools-v2/bio-cell-cycle-sweep.mjs reads the drawn state through them)
      window.__cc = { S: S, V: V, setTab: setTab, change: change, cause: cause, prog: prog, player: player, dish: dish, drawnWant: drawnWant, recAt: recAt, cyc: cyc, fNew: function(){ fNew(); }, fm: fm,
        setT: function(t){ player.stop(); if(isDish()){ TS().t = t; prog.value(t); prog.name(clockName(t)); } else { S.cyclins.t = t; if(knob) knob.value(t); } kick(); },
        G: function(){ return G; }, busy: function(){ if(player.playing()) return true; if(!isDish()) return false; var c = dish.counts(), w = drawnWant(TS().t); return KEYS.some(function(k){ return c[k] !== w[k]; }) || dish.cells().some(function(c){ return c.fade || c.op < 1 || Math.abs(c.tx - c.x) + Math.abs(c.ty - c.y) > 0.5; }); } };
      if(!ctx.studio){ app.insertBefore(stage, app.firstChild); app.insertBefore(ref, stage.nextSibling); shown('explore'); }
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ if(S.mode === 'explore' && scene.clientWidth){ drawStatic(); V.recI = -1; dish.clear(); kick(); } }, 60); }).observe(scene); }
      else window.addEventListener('resize', function(){ drawStatic(); });
      setTimeout(function(){ drawStatic(); kick(); }, 0);
      document.addEventListener('visibilitychange', function(){ if(document.hidden){ player.stop(); stopLoop(); } else if(S.mode === 'explore') kick(); });
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApBioBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var l2 = document.createElement('link'); l2.rel = 'stylesheet'; l2.href = (window.ApBioBase || '../') + 'assets/tools/cell-cycle-checkpoints.css'; document.head.appendChild(l2);
    var sc0 = document.createElement('script'); sc0.src = up + 'tool-kit2.js'; sc0.onload = boot; document.head.appendChild(sc0);
  }
})();
