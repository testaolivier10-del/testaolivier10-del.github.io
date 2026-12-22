/* Meiosis and nondisjunction, tools v2 (docs/tools-v2-bio-meiosis-nondisjunction-brief.md; the standard:
   docs/tools-v2-standard.md), on the shared kit (assets/course/tool-kit2.js) through the course adapter
   ApBioTools.studioKit2. The model is ApBioMath.meiosis (bio-tool-math.js); the stages, the questions, the mini FRQ
   and the practice organisms are data (bio/data/tools/meiosis-nondisjunction.json; Explore's own words are its
   "explore" block).

   THE ONE IDEA: a pair that fails to separate leaves gametes with one chromosome too many or too few. Two tabs, one
   idea each: "Meiosis I error" (homologs stay together: all four gametes are wrong) and "Meiosis II error" (sister
   chromatids stay together: two of the four are wrong).

   EXPLORE: a dividing animal cell, drawn. Three homologous pairs (2n = 6) of three lengths, the copy from the mother
   red and solid, the copy from the father blue and striped; a nuclear envelope that breaks down in prophase I;
   centrosomes and spindle fibers that reach the chromosomes and pull; cleavage furrows that pinch one cell into two
   and two into four. A time bar under the cell runs the nine stages (drag it, or "Watch it" plays them with a short
   hold at each). THE MAIN CONTROL is on the picture: tap a pair (tab 1) or a chromosome (tab 2) and it gets an amber
   "stuck" clamp; the picture jumps to that division's metaphase and plays it to the end, so the stuck pair is seen
   dragged whole to one pole, and the four gametes come out with a sign each ("n + 1", "4 chromosomes"). The signs
   are counted from the chromatids drawn in each gamete. The cause line (K.cause) names the chain; its result words
   wait until the gametes are drawn. A second tap on the stuck pair lets it separate again.
   TEST YOURSELF, one dropdown: "Count the chromosomes" (a new problem every time: real organisms, five kinds; the
   course's practice frame, kind "mei" in bio-skill-problems.js), "Make this gamete" (the old challenge, same record
   ids, now on its own copy of the cell with line ups to flip and 2n = 4, 6 or 8), and the page's questions and mini
   FRQ (unchanged).
   "?": the stages, chromosomes and DNA per cell (graph and table), the four gametes and zygotes for each tab's
   setting, line ups and crossing over (2ⁿ, every line up counted by the model), the comparison with mitosis, and
   the model's rules.
   One colour per idea: from the mother vermillion, from the father blue (striped), anything wrong in number amber
   (the clamp, the abnormal signs, the cause line's error pills). Reduced motion: a short cross fade to the result. */
(function(){
  'use strict';
  var SLUG = 'meiosis-nondisjunction';
  var T = window.ApBioTools, M = window.ApBioMath;
  if(!T || !M) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(f){ f = clamp(f, 0, 1); return f * f * (3 - 2 * f); }
  function lerp(a, b, f){ return a + (b - a) * f; }
  function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs || {}) e.setAttribute(k, attrs[k]); return e; }
  function n1(v){ return (+v).toFixed(1); }
  var LENF = [1, 0.8, 0.62, 0.48];
  var SIZES = { 2: ['long', 'short'], 3: ['long', 'middle', 'short'], 4: ['longest', 'long', 'short', 'shortest'] };
  function sizeName(k, p){ return SIZES[k][p]; }
  function nLab(d){ return d === 0 ? 'n' : d > 0 ? 'n + ' + d : 'n \u2212 ' + (-d); }
  var MC = null, FAM = null;
  function tw(t, fs, wt){ if(!MC) MC = document.createElement('canvas').getContext('2d'); if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
  function reduced(){ var K = window.LevlKit2; return K ? K.reduced() : false; }

  /* Who goes where (mirrors ApBioMath.meiosis, which the signs are checked against): homolog h = 2p (from the
     mother) or 2p + 1 (from the father); chromatid c = 2h + sister. orient[p] = 0: the mother's homolog faces cell 1
     (index 0) at metaphase I. A pair stuck in meiosis I goes whole to cell 1; sisters stuck in meiosis II go to the
     first gamete of their cell. */
  function assign(st){
    var k = st.k, cell = [], side = [], gam = [], h, c;
    for(h = 0; h < 2 * k; h++){ var p = h >> 1; side[h] = ((h & 1) ^ (st.orient[p] ? 1 : 0)); cell[h] = st.stuckI === p ? 0 : side[h]; }
    for(c = 0; c < 4 * k; c++){ var hh = c >> 1, s = c & 1, p2 = hh >> 1, ci = cell[hh], two = st.stuckII && st.stuckII.cell === ci && st.stuckII.pair === p2; gam[c] = 2 * ci + (two ? 0 : s); }
    return { cell: cell, side: side, gam: gam };
  }
  function cond(st){ return { pairs: st.k, cross: false, orient: st.orient.slice(0, st.k), nd: st.stuckI != null ? 'I' : st.stuckII ? 'II' : 'none', ndPair: st.stuckI != null ? st.stuckI : st.stuckII ? st.stuckII.pair : 0, ndCell: st.stuckII ? st.stuckII.cell : 0 }; }

  /* ================================================================ the cell: one drawn scene, used twice
     (Explore, and Make this gamete). o: { k, orient, flips (bool: the ⇄ buttons at metaphase I), taps(h) (a tap on
     a chromosome of homolog h), flip(p), onT(t) }. */
  function Scene(o){
    var K = window.LevlKit2;
    var box = document.createElement('div'); box.className = 'mei2-scene';
    var svg = mk('svg', 'mei2-svg', { role: 'img', 'data-ls-text': 'keep' });
    svg.innerHTML = '<defs><pattern id="mei2-str-' + o.id + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="6" height="6" class="mei2-pbg"/><rect width="2.4" height="6" class="mei2-pst"/></pattern>' +
      '<radialGradient id="mei2-cyto-' + o.id + '" cx=".45" cy=".4" r=".75"><stop offset="0" class="mei2-c0"/><stop offset="1" class="mei2-c1"/></radialGradient></defs>' +
      '<rect class="mei2-bg" x="0" y="0" width="10" height="10"/><g class="mei2-mstroke"></g><g class="mei2-mfill"></g><g class="mei2-nuc"></g><g class="mei2-fib"></g><g class="mei2-poles"></g>' +
      '<g class="mei2-clamps"></g><g class="mei2-chroms"></g><g class="mei2-clampw"></g><g class="mei2-signs"></g><g class="mei2-legend"></g>';
    box.appendChild(svg);
    var fade = document.createElement('div'); fade.className = 'mei2-fade'; fade.setAttribute('aria-hidden', 'true'); box.appendChild(fade);
    var layer = K.layer(box);
    var G = null, st = { k: o.k, orient: o.orient.slice(), stuckI: null, stuckII: null }, A = assign(st), KF = null, t = 0, from = null, fromAt = 0, raf = 0, run = null;
    var gStroke = svg.querySelector('.mei2-mstroke'), gFill = svg.querySelector('.mei2-mfill'), gNuc = svg.querySelector('.mei2-nuc'), gFib = svg.querySelector('.mei2-fib'), gPoles = svg.querySelector('.mei2-poles');
    var gChrom = svg.querySelector('.mei2-chroms'), gClamp = svg.querySelector('.mei2-clamps'), gClampW = svg.querySelector('.mei2-clampw'), gSigns = svg.querySelector('.mei2-signs'), gLeg = svg.querySelector('.mei2-legend');
    var memS = [], memF = [], nucs = [], fibs = [], poles = [], chrom = [], btns = [], flipB = [], signs = [], clampEl = null, clampTx = null;
    var i;
    for(i = 0; i < 4; i++){ memS.push(gStroke.appendChild(mk('ellipse', 'mei2-memb'))); memF.push(gFill.appendChild(mk('ellipse', 'mei2-cyto', { fill: 'url(#mei2-cyto-' + o.id + ')' }))); }
    for(i = 0; i < 5; i++) nucs.push(gNuc.appendChild(mk('ellipse', 'mei2-env')));
    for(i = 0; i < 6; i++){ var pg = mk('g', 'mei2-pole'); pg.innerHTML = '<g class="mei2-aster"></g><rect class="mei2-cen1" x="-5" y="-2" width="10" height="4" rx="2"/><rect class="mei2-cen1" x="-2" y="-5" width="4" height="10" rx="2"/>'; var rays = pg.querySelector('.mei2-aster'); for(var r = 0; r < 10; r++){ var an = r / 10 * Math.PI * 2; rays.appendChild(mk('path', '', { d: 'M' + n1(Math.cos(an) * 6) + ' ' + n1(Math.sin(an) * 6) + 'L' + n1(Math.cos(an) * 14) + ' ' + n1(Math.sin(an) * 14) })); } poles.push(gPoles.appendChild(pg)); }
    clampEl = gClamp.appendChild(mk('path', 'mei2-clamp'));
    clampTx = gClampW.appendChild(mk('g', 'mei2-clampt')); clampTx.innerHTML = '<rect rx="9"/><text text-anchor="middle">stuck</text>';
    var leg = gLeg; leg.innerHTML = '<rect class="mei2-legbg" rx="10"/><path class="mei2-legm"/><text class="mei2-legt"></text><path class="mei2-legp"/><path class="mei2-legp2"/><text class="mei2-legt"></text>';

    /* ---- build the chromatids, fibers, buttons for k pairs */
    function build(){
      gChrom.innerHTML = ''; gFib.innerHTML = ''; gSigns.innerHTML = ''; chrom = []; fibs = []; signs = [];
      btns.forEach(function(b){ b.remove(); }); flipB.forEach(function(b){ b.remove(); }); btns = []; flipB = [];
      for(var c = 0; c < 4 * st.k; c++){
        var h = c >> 1, p = h >> 1, g = mk('g', 'mei2-ct ' + (h & 1 ? 'is-p' : 'is-m'), { 'data-h': h });
        g.innerHTML = '<path class="mei2-hit"/><path class="mei2-out"/><path class="mei2-body"' + (h & 1 ? ' stroke="url(#mei2-str-' + o.id + ')"' : '') + '/><path class="mei2-shine"/>';
        gChrom.appendChild(g); chrom.push({ g: g, p: p, h: h, s: c & 1, paths: g.querySelectorAll('path') });
      }
      for(var f = 0; f < 2 * st.k + 4 * st.k; f++) fibs.push(gFib.appendChild(mk('path', 'mei2-fiber')));
      for(var gi = 0; gi < 4; gi++){ var sg = mk('g', 'mei2-sign'); sg.innerHTML = '<rect rx="9"/><text class="mei2-s1" text-anchor="middle"></text><text class="mei2-s2" text-anchor="middle"></text>'; signs.push(gSigns.appendChild(sg)); }
      for(h = 0; h < 2 * st.k; h++) (function(h){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'mei2-btn'; b.setAttribute('data-h', h);
        b.addEventListener('click', function(e){ e.preventDefault(); if(o.taps) o.taps(h, 'key'); });
        layer.el.appendChild(b); btns.push(b);
      })(h);
      if(o.flips) for(var p2 = 0; p2 < st.k; p2++) (function(p){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'mei2-flip'; b.innerHTML = '<span aria-hidden="true">\u21C4</span>';
        b.setAttribute('aria-label', 'Flip the ' + sizeName(st.k, p) + ' pair: swap which homolog faces cell 1');
        b.addEventListener('click', function(){ if(o.flip) o.flip(p); });
        layer.el.appendChild(b); flipB.push(b);
      })(p2);
    }

    /* ---- geometry (1 unit = 1 px of the stage) */
    function geo(){
      var W = Math.max(300, box.clientWidth || 600), H = Math.max(300, box.clientHeight || 460), wide = W >= H * 1.05;
      var top = wide ? 0 : 34;   // a phone keeps a band at the top for the key
      var A1 = wide ? [1, 0] : [0, 1], P1 = wide ? [0, 1] : [1, 0];
      var R2 = ((wide ? H : W) - (wide ? 0 : 0)) * 0.45, R1 = Math.min(((wide ? W : H - top)) * 0.46, R2 * (wide ? 1.75 : 1.4));
      if(!wide) R2 = Math.min(R2, W * 0.46);
      var C = [W / 2, top + (H - top) / 2], k = st.k, sum = 0, sumX = 0;
      for(var p = 0; p < k; p++) sum += LENF[p];
      sumX = sum + 1;   // a gamete or cell with one chromosome too many
      var gap = wide ? 8 : 6;
      var L1 = Math.min((2 * R2 * 0.8 - (k - 1) * gap) / sum, (2 * 0.47 * R1 * 0.9 - k * gap) / sumX, (2 * 0.45 * R1 * 0.5) / 1.0, wide ? 96 : 60);
      L1 = clamp(L1, 28, 96);
      var w = clamp(L1 * (wide ? 0.17 : 0.2), 7, 14);
      return { W: W, H: H, wide: wide, A1: A1, P1: P1, R1: R1, R2: R2, C: C, L1: L1, w: w, gap: gap, top: top, aP: ang([-P1[0], -P1[1]]), aA: ang([-A1[0], -A1[1]]) };
    }
    function ang(D){ return Math.atan2(D[0], -D[1]) * 180 / Math.PI; }
    function pt(u, v){ return [G.C[0] + G.A1[0] * u + G.P1[0] * v, G.C[1] + G.A1[1] * u + G.P1[1] * v]; }
    function len(p){ return G.L1 * LENF[p]; }
    /* a chromatid's pose: centromere x, y, rod angle a (deg), op, and the sisters' splay j (0..1) */
    function sisters(out, h, x, y, a, j, op0, op1, dir){
      var r = a * Math.PI / 180, pv = dir || [Math.cos(r), Math.sin(r)], off = G.w * 0.32 * j, sp = 17 * j;
      out[2 * h] = { x: x - pv[0] * off, y: y - pv[1] * off, a: a - sp, op: op0 };
      out[2 * h + 1] = { x: x + pv[0] * off, y: y + pv[1] * off, a: a + sp, op: op1 };
    }
    /* positions along a line, end to end, centered on 0 */
    function row(lengths, gap){ var tot = 0, i, out = []; lengths.forEach(function(l){ tot += l; }); tot += gap * (lengths.length - 1); var x = -tot / 2; for(i = 0; i < lengths.length; i++){ out.push(x + 0.4 * lengths[i]); x += lengths[i] + gap; } return out; }
    function frames(){
      var k = st.k, Kf = [], h, c, p, F;
      var plate = row(st.orient.slice(0, k).map(function(x, p){ return len(p); }), G.gap * 2);   // pair p's centromere along P1
      var hOff = G.w * 1.5;
      function side(h){ return A.side[h]; }
      // 0 and 1: G1 and after S, scattered in the nucleus
      var nA = Math.min(G.R1 * 0.56, G.L1 * 1.6), nP = G.R2 * 0.62;
      [0, 1].forEach(function(f){
        F = [];
        for(h = 0; h < 2 * k; h++){
          p = h >> 1; var r0 = h & 1, col = r0 ? (p + 1) % k : p;
          var u = (r0 ? 0.42 : -0.42) * nA + ((col * 7 + h * 3) % 5 - 2) * 2, v = (col - (k - 1) / 2) * (2 * nP * 0.82 / Math.max(k, 2)) + (r0 ? 10 : -6);
          var q = pt(u, v), a = G.aA + ((h * 37) % 50 - 25);
          sisters(F, h, q[0], q[1], a, f, 1, f);
        }
        Kf.push(F);
      });
      // 2: prophase I, homologs paired (the one that will face cell 1 on the cell 1 side)
      F = [];
      for(p = 0; p < k; p++){
        var tilt = (p % 2 ? 10 : -12), cu = (p % 2 ? 0.12 : -0.1) * nA, cv = plate[p] * 0.86;
        var a2 = G.aP + tilt, rr = a2 * Math.PI / 180, perp = [Math.cos(rr), Math.sin(rr)], sg = perp[0] * G.A1[0] + perp[1] * G.A1[1] >= 0 ? 1 : -1, q2 = pt(cu, cv);
        for(var hh = 2 * p; hh < 2 * p + 2; hh++){ var sd = side(hh) ? 1 : -1; sisters(F, hh, q2[0] + perp[0] * sg * sd * hOff, q2[1] + perp[1] * sg * sd * hOff, a2, 1, 1, 1); }
      }
      Kf.push(F);
      // 3: metaphase I, the pairs on the plate, each homolog facing its pole
      F = [];
      for(h = 0; h < 2 * k; h++){ p = h >> 1; var q3 = pt(side(h) ? hOff : -hOff, plate[p]); sisters(F, h, q3[0], q3[1], G.aP, 1, 1, 1); }
      Kf.push(F);
      // 4: anaphase I, at the poles; a stuck pair goes whole to cell 1
      var pu = G.R1 * 0.56;
      F = [];
      for(h = 0; h < 2 * k; h++){ p = h >> 1; var u4 = st.stuckI === p ? -pu + (side(h) ? hOff : -hOff) : (A.cell[h] ? pu : -pu), q4 = pt(u4, plate[p]); sisters(F, h, q4[0], q4[1], G.aP, 1, 1, 1); }
      Kf.push(F);
      // 5: two cells
      var du = G.R1 * 0.5;
      F = [];
      for(h = 0; h < 2 * k; h++){ p = h >> 1; var u5 = st.stuckI === p ? -du + (side(h) ? hOff : -hOff) * 1.1 : (A.cell[h] ? du : -du), q5 = pt(u5, plate[p] * 0.92); sisters(F, h, q5[0], q5[1], G.aP, 1, 1, 1); }
      Kf.push(F);
      // 6: metaphase II, in each cell the chromosomes end to end on a plate along A1, sisters facing the poles (±P1)
      var inCell = [[], []];
      for(h = 0; h < 2 * k; h++) inCell[A.cell[h]].push(h);
      var u6 = {};
      [0, 1].forEach(function(ci){ var r6 = row(inCell[ci].map(function(h){ return len(h >> 1); }), G.gap); inCell[ci].forEach(function(h, j){ u6[h] = (ci ? du : -du) + r6[j]; }); });
      F = [];
      var mP = [-G.P1[0], -G.P1[1]];
      for(h = 0; h < 2 * k; h++){ var q6 = pt(u6[h], 0); sisters(F, h, q6[0], q6[1], G.aA, 1, 1, 1, mP); }
      Kf.push(F);
      // 7: anaphase II, sisters pulled to the poles of their cell
      F = [];
      var gv = G.R2 * 0.5;
      for(c = 0; c < 4 * k; c++){
        h = c >> 1; var s = c & 1, g = A.gam[c], v7 = (g & 1 ? 1 : -1) * gv * 0.82, both = A.gam[c ^ 1] === g;
        if(both) v7 += (s ? 1 : -1) * G.w * 1.1;
        var q7 = pt(u6[h], v7); F[c] = { x: q7[0], y: q7[1], a: G.aA, op: 1 };
      }
      Kf.push(F);
      // 8: four gametes, each gamete's chromatids side by side (along P1), toward the inner end; the sign at the outer end
      F = [];
      var gA = 0.45 * G.R1, inG = [[], [], [], []];
      for(c = 0; c < 4 * k; c++) inG[A.gam[c]].push(c);
      inG.forEach(function(list, g){
        list.sort(function(a, b){ return (a >> 2) - (b >> 2) || ((a >> 1) & 1) - ((b >> 1) & 1); });
        var ci = g >> 1, cu8 = (ci ? du : -du) + (ci ? -1 : 1) * gA * 0.16, cv8 = (g & 1 ? 1 : -1) * gv, sp8 = G.w * 2.3;
        list.forEach(function(c, j){ var q8 = pt(cu8, cv8 + (j - (list.length - 1) / 2) * sp8); F[c] = { x: q8[0], y: q8[1], a: G.aA, op: 1 }; });
      });
      Kf.push(F);
      return { K: Kf, plate: plate, u6: u6, inG: inG };
    }

    /* ---- the pose at time t (keyframes eased), with an optional blend from a captured pose (a flip) */
    function angLerp(a, b, f){ var d = ((b - a + 540) % 360) - 180; return a + d * f; }
    function poseAt(tt){
      var i0 = Math.floor(clamp(tt, 0, 8)), i1 = Math.min(8, i0 + 1), f = ease(tt - i0), a = KF.K[i0], b = KF.K[i1], out = [];
      for(var c = 0; c < a.length; c++) out.push({ x: lerp(a[c].x, b[c].x, f), y: lerp(a[c].y, b[c].y, f), a: angLerp(a[c].a, b[c].a, f), op: lerp(a[c].op, b[c].op, f) });
      if(from){ var g = ease((now() - fromAt) / 380); if(g >= 1) from = null; else out = out.map(function(q, c){ var z = from[c]; return z ? { x: lerp(z.x, q.x, g), y: lerp(z.y, q.y, g), a: angLerp(z.a, q.a, g), op: lerp(z.op, q.op, g) } : q; }); }
      return out;
    }
    function now(){ return (window.performance && performance.now()) || Date.now(); }
    var drawn = null;

    /* ---- membranes: the union of up to four ellipses (strokes behind, fills in front) */
    function cells(tt){
      var R1 = G.R1, R2 = G.R2, list = [], f;
      function E(u, v, sa, sp){ var q = pt(u, v); return G.wide ? [q[0], q[1], sa, sp] : [q[0], q[1], sp, sa]; }
      if(tt <= 4.25) list.push(E(0, 0, R1, R2));
      else if(tt < 5){ f = ease((tt - 4.25) / 0.75); [-1, 1].forEach(function(s){ list.push(E(s * 0.5 * R1 * f, 0, lerp(R1, 0.47 * R1, f), lerp(R2, 0.94 * R2, f))); }); }
      else if(tt <= 7.2) [-1, 1].forEach(function(s){ list.push(E(s * 0.5 * R1, 0, 0.47 * R1, 0.94 * R2)); });
      else { f = ease((tt - 7.2) / 0.8); [-1, 1].forEach(function(s){ [-1, 1].forEach(function(z){ list.push(E(s * 0.5 * R1, z * 0.5 * R2 * f, lerp(0.47 * R1, 0.45 * R1, f), lerp(0.94 * R2, 0.46 * R2, f))); }); }); }
      return list;
    }
    function setE(e, q){ if(!q){ e.setAttribute('rx', 0); e.setAttribute('ry', 0); e.style.display = 'none'; return; } e.style.display = ''; e.setAttribute('cx', n1(q[0])); e.setAttribute('cy', n1(q[1])); e.setAttribute('rx', n1(Math.max(0, q[2]))); e.setAttribute('ry', n1(Math.max(0, q[3]))); }

    function rodD(L){ var top = -0.4 * L + G.w / 2, bot = 0.6 * L - G.w / 2; return 'M0 ' + n1(top) + 'V' + n1(bot); }
    function fiberD(a, b){ var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], bend = 0.04; return 'M' + n1(a[0]) + ' ' + n1(a[1]) + 'Q' + n1(mx - dy * bend) + ' ' + n1(my + dx * bend) + ' ' + n1(b[0]) + ' ' + n1(b[1]); }
    function rampOp(tt, a0, a1, b0, b1){ return tt < a0 || tt > b1 ? 0 : tt < a1 ? (tt - a0) / (a1 - a0) : tt > b0 ? 1 - (tt - b0) / (b1 - b0) : 1; }

    /* ---- one frame */
    function draw(){
      if(!G) return;
      var tt = t, P = poseAt(tt), k = st.k;
      drawn = P;
      // cells
      var cl = cells(tt);
      for(var i = 0; i < 4; i++){ setE(memS[i], cl[i]); setE(memF[i], cl[i]); }
      // nucleus of the first cell (breaks down in prophase I), and a nucleus in each gamete at the end
      var nOp = rampOp(tt, -1, 0, 1.55, 2.25);
      var q0 = pt(0, 0);
      setE(nucs[0], nOp > 0 ? (G.wide ? [q0[0], q0[1], Math.min(G.R1 * 0.62, G.L1 * 2.1), G.R2 * 0.74] : [q0[0], q0[1], G.R2 * 0.74, Math.min(G.R1 * 0.62, G.L1 * 2.1)]) : null); nucs[0].style.opacity = n1(nOp);
      var gOp = rampOp(tt, 7.55, 7.95, 9, 10);
      for(var g = 0; g < 4; g++){
        var list = KF.inG[g], e = nucs[g + 1];
        if(gOp <= 0 || !list.length){ setE(e, null); continue; }
        var xs = list.map(function(c){ return P[c]; }), cx = 0, cy = 0; xs.forEach(function(q){ cx += q.x; cy += q.y; }); cx /= xs.length; cy /= xs.length;
        var spanP = (list.length - 1) * G.w * 2.3 / 2 + G.w * 1.6, spanA = G.L1 * 0.62 + G.w;
        var ctr = [cx + G.A1[0] * G.L1 * 0.1, cy + G.A1[1] * G.L1 * 0.1];
        setE(e, G.wide ? [ctr[0], ctr[1], spanA, spanP] : [ctr[0], ctr[1], spanP, spanA]); e.style.opacity = n1(gOp * 0.9);
      }
      // poles and fibers: meiosis I (two poles) and meiosis II (two per cell)
      var p1 = [pt(-G.R1 * 0.9, 0), pt(G.R1 * 0.9, 0)];
      var mig = ease((tt - 1.5) / 1.1), nEdge = Math.min(G.R1 * 0.62, G.L1 * 2.1) + 14;
      var opI = rampOp(tt, 1.45, 1.75, 4.7, 5.05), opII = rampOp(tt, 5.15, 5.6, 7.55, 7.95), du = G.R1 * 0.5;
      [0, 1].forEach(function(s){ var a = pt((s ? 1 : -1) * nEdge * 0.4, -G.R2 * 0.55), q = [lerp(a[0], p1[s][0], mig), lerp(a[1], p1[s][1], mig)]; poles[s].setAttribute('transform', 'translate(' + n1(q[0]) + ' ' + n1(q[1]) + ')'); poles[s].style.opacity = n1(opI); });
      var p2 = [pt(-du, -G.R2 * 0.86), pt(-du, G.R2 * 0.86), pt(du, -G.R2 * 0.86), pt(du, G.R2 * 0.86)];
      for(var s2 = 0; s2 < 4; s2++){ poles[2 + s2].setAttribute('transform', 'translate(' + n1(p2[s2][0]) + ' ' + n1(p2[s2][1]) + ')'); poles[2 + s2].style.opacity = n1(opII); }
      var fOpI = rampOp(tt, 2.3, 2.85, 4.55, 4.95), fOpII = rampOp(tt, 5.35, 5.85, 7.45, 7.85), fi = 0;
      for(var h = 0; h < 2 * k; h++){
        var e1 = fibs[fi++];
        if(fOpI <= 0){ e1.style.display = 'none'; continue; }
        var c0 = P[2 * h], c1 = P[2 * h + 1], cen = [(c0.x + c1.x) / 2, (c0.y + c1.y) / 2], tgt = st.stuckI === (h >> 1) ? 0 : A.side[h];
        e1.style.display = ''; e1.setAttribute('d', fiberD(p1[tgt], cen)); e1.style.opacity = n1(fOpI);
      }
      for(var c = 0; c < 4 * k; c++){
        var e2 = fibs[fi++];
        if(fOpII <= 0){ e2.style.display = 'none'; continue; }
        var hc = c >> 1, ci = A.cell[hc], gg = A.gam[c], pole = p2[2 * ci + (gg & 1)];
        e2.style.display = ''; e2.setAttribute('d', fiberD(pole, [P[c].x, P[c].y])); e2.style.opacity = n1(fOpII);
      }
      // chromatids
      for(c = 0; c < chrom.length; c++){
        var ch = chrom[c], q = P[c];
        ch.g.setAttribute('transform', 'translate(' + n1(q.x) + ' ' + n1(q.y) + ') rotate(' + n1(q.a) + ')');
        ch.g.style.opacity = q.op < 0.02 ? '0' : n1(q.op);
        ch.g.style.pointerEvents = q.op < 0.5 ? 'none' : '';
      }
      // the stuck clamp: around the two homologs (meiosis I) or the two sisters (meiosis II)
      var cOp = 0, cA = null, cB = null;
      if(st.stuckI != null){ cOp = rampOp(tt, 2.55, 2.85, 4.75, 5.1); var hA = 2 * st.stuckI, hB = hA + 1; cA = mid(P, hA); cB = mid(P, hB); }
      else if(st.stuckII){ cOp = rampOp(tt, 4.9, 5.25, 7.5, 7.85); var hS = 2 * st.stuckII.pair + (A.cell[2 * st.stuckII.pair] === st.stuckII.cell ? 0 : 1); cA = [P[2 * hS].x, P[2 * hS].y]; cB = [P[2 * hS + 1].x, P[2 * hS + 1].y]; }
      if(cOp > 0 && cA){
        var rr = G.w * 0.95 + 4, dx = cB[0] - cA[0], dy = cB[1] - cA[1], dd = Math.hypot(dx, dy) || 1, nx = -dy / dd * rr, ny = dx / dd * rr;
        clampEl.setAttribute('d', 'M' + n1(cA[0] + nx) + ' ' + n1(cA[1] + ny) + 'L' + n1(cB[0] + nx) + ' ' + n1(cB[1] + ny) + 'A' + n1(rr) + ' ' + n1(rr) + ' 0 0 0 ' + n1(cB[0] - nx) + ' ' + n1(cB[1] - ny) + 'L' + n1(cA[0] - nx) + ' ' + n1(cA[1] - ny) + 'A' + n1(rr) + ' ' + n1(rr) + ' 0 0 0 ' + n1(cA[0] + nx) + ' ' + n1(cA[1] + ny) + 'Z');
        clampEl.style.display = ''; clampEl.style.opacity = n1(cOp);
        // its word, beside the clamp on the side away from the other chromosomes (along A1 for a pair, along P1 for sisters)
        var mx = (cA[0] + cB[0]) / 2, my = (cA[1] + cB[1]) / 2, tw0 = tw('stuck', 12, 800) + 14, th = 20, out = stuckLabelSpot(mx, my, tw0, th, P);
        clampTx.style.display = ''; clampTx.style.opacity = n1(cOp);
        clampTx.querySelector('rect').setAttribute('x', n1(out[0] - tw0 / 2)); clampTx.querySelector('rect').setAttribute('y', n1(out[1] - th / 2)); clampTx.querySelector('rect').setAttribute('width', n1(tw0)); clampTx.querySelector('rect').setAttribute('height', th);
        clampTx.querySelector('text').setAttribute('x', n1(out[0])); clampTx.querySelector('text').setAttribute('y', n1(out[1] + 4.3));
      } else { clampEl.style.display = 'none'; clampTx.style.display = 'none'; }
      // the gametes' signs, counted from what is drawn in each gamete
      var sOp = rampOp(tt, 7.8, 8, 9, 10);
      for(g = 0; g < 4; g++){
        var sg = signs[g];
        if(sOp <= 0){ sg.style.display = 'none'; continue; }
        var nn = KF.inG[g].length, d = nn - k, l1 = nLab(d), l2 = nn + ' chromosome' + (nn === 1 ? '' : 's');
        var wS = Math.max(tw(l1, 15, 800), tw(l2, 12, 600)) + 18, hS2 = 48, ci2 = g >> 1;
        var sp = pt((ci2 ? du : -du) + (ci2 ? 1 : -1) * 0.45 * G.R1 * 0.66, (g & 1 ? 1 : -1) * G.R2 * 0.5);
        if(!G.wide) sp = pt((ci2 ? du : -du) + (ci2 ? 1 : -1) * 0.45 * G.R1 * 0.62, (g & 1 ? 1 : -1) * G.R2 * 0.5);
        sg.style.display = ''; sg.style.opacity = n1(sOp); sg.setAttribute('class', 'mei2-sign' + (d ? ' is-bad' : ''));
        var rc = sg.querySelector('rect'); rc.setAttribute('x', n1(sp[0] - wS / 2)); rc.setAttribute('y', n1(sp[1] - hS2 / 2)); rc.setAttribute('width', n1(wS)); rc.setAttribute('height', hS2);
        var t1 = sg.querySelector('.mei2-s1'), t2 = sg.querySelector('.mei2-s2');
        t1.textContent = l1; t1.setAttribute('x', n1(sp[0])); t1.setAttribute('y', n1(sp[1] - 6));
        t2.textContent = l2; t2.setAttribute('x', n1(sp[0])); t2.setAttribute('y', n1(sp[1] + 17));
      }
      placeButtons(P);
      if(o.onDraw) o.onDraw(tt);
    }
    function mid(P, h){ return [(P[2 * h].x + P[2 * h + 1].x) / 2, (P[2 * h].y + P[2 * h + 1].y) / 2]; }
    function stuckLabelSpot(mx, my, wS, hS, P){
      // try four spots around the clamp; take the one farthest from every chromatid and inside the stage
      var r = G.w * 2.2 + 16, best = null, bd = -1, cand = [[0, -1], [0, 1], [-1, 0], [1, 0], [-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]];
      cand.forEach(function(d){
        var x = mx + d[0] * (r + wS / 2), y = my + d[1] * (r + hS / 2);
        if(x - wS / 2 < 4 || x + wS / 2 > G.W - 4 || y - hS / 2 < 4 || y + hS / 2 > G.H - 4) return;
        var m = 1e9; P.forEach(function(q){ if(q.op < 0.5) return; m = Math.min(m, Math.max(Math.abs(q.x - x) - wS / 2, Math.abs(q.y - y) - hS / 2)); });
        if(m > bd){ bd = m; best = [x, y]; }
      });
      return best || [mx, my - r];
    }
    var KS = 1;
    function placeButtons(P){
      var k = KS, active = tapsOn();
      btns.forEach(function(b, h){
        var c0 = P[2 * h], c1 = P[2 * h + 1], show = active && c0.op > 0.5;
        b.hidden = !show; if(!show) return;
        var x = (c0.x + c1.x) / 2, y = (c0.y + c1.y) / 2, L = len(h >> 1), r = (c0.a) * Math.PI / 180, ux = Math.sin(r), uy = -Math.cos(r);
        var cx = x + ux * 0.1 * L, cy = y + uy * 0.1 * L;
        b.style.left = (cx * k) + 'px'; b.style.top = (cy * k) + 'px';
        b.setAttribute('aria-label', o.label ? o.label(h) : 'Chromosome');
        b.setAttribute('aria-pressed', String(o.pressed ? o.pressed(h) : false));
      });
      var fOn = o.flips && t >= 2.6 && t <= 3.45 && st.stuckI == null;
      flipB.forEach(function(b, p){
        b.hidden = !fOn; if(!fOn) return;
        var q = pt(G.w * 1.5 + G.w * 2.6 + 26, KF.plate[p]);
        b.style.left = (q[0] * k) + 'px'; b.style.top = (q[1] * k) + 'px';
      });
    }
    function tapsOn(){ return o.tapsOn ? o.tapsOn(t) : true; }

    /* ---- the key: from the mother, from the father */
    function legend(){
      var x = 10, y = 8, fs = 12.5, a = 'from mother', b = 'from father', wa = tw(a, fs, 700), wb = tw(b, fs, 700);
      var oneRow = G.wide || G.W >= 300;
      var w = 12 + 16 + 10 + wa + 18 + 16 + 10 + wb + 12, h = 26;
      leg.querySelector('.mei2-legbg').setAttribute('x', x); leg.querySelector('.mei2-legbg').setAttribute('y', y); leg.querySelector('.mei2-legbg').setAttribute('width', n1(w)); leg.querySelector('.mei2-legbg').setAttribute('height', h);
      var ts = leg.querySelectorAll('.mei2-legt');
      leg.querySelector('.mei2-legm').setAttribute('d', 'M' + (x + 12) + ' ' + (y + 13) + 'h16');
      ts[0].setAttribute('x', n1(x + 38)); ts[0].setAttribute('y', y + 17.5); ts[0].textContent = a;
      var xb = x + 38 + wa + 18;
      leg.querySelector('.mei2-legp').setAttribute('d', 'M' + n1(xb) + ' ' + (y + 13) + 'h16'); leg.querySelector('.mei2-legp2').setAttribute('d', 'M' + n1(xb) + ' ' + (y + 13) + 'h16');
      leg.querySelector('.mei2-legp2').setAttribute('stroke', 'url(#mei2-str-' + o.id + ')');
      ts[1].setAttribute('x', n1(xb + 26)); ts[1].setAttribute('y', y + 17.5); ts[1].textContent = b;
      return oneRow;
    }

    /* ---- layout: on a resize, a new k, or a new setting */
    function layout(){
      G = geo();
      svg.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H);
      var bg = svg.querySelector('.mei2-bg'); bg.setAttribute('width', G.W); bg.setAttribute('height', G.H);
      chrom.forEach(function(ch){
        var L = len(ch.p), d = rodD(L);
        ch.paths[0].setAttribute('d', d); ch.paths[0].style.strokeWidth = Math.max(26, G.w + 18);
        ch.paths[1].setAttribute('d', d); ch.paths[1].style.strokeWidth = G.w + 2.6;
        ch.paths[2].setAttribute('d', d); ch.paths[2].style.strokeWidth = G.w;
        ch.paths[3].setAttribute('d', 'M' + n1(-G.w * 0.22) + ' ' + n1(-0.4 * L + G.w * 0.9) + 'V' + n1(0.6 * L - G.w * 0.9)); ch.paths[3].style.strokeWidth = Math.max(1.4, G.w * 0.2);
      });
      legend();
      KS = layer.scale();
      A = assign(st); KF = frames(); draw();
    }
    /* a new setting: capture what is drawn, recompute, blend (a flip on the plate moves the homologs across) */
    function set(n, blend){
      var kChanged = n.k != null && n.k !== st.k;
      if(n.k != null) st.k = n.k;
      if(n.orient) st.orient = n.orient.slice();
      if('stuckI' in n) st.stuckI = n.stuckI;
      if('stuckII' in n) st.stuckII = n.stuckII;
      if(kChanged){ build(); from = null; layout(); return; }
      if(blend && drawn && !reduced()){ from = drawn; fromAt = now(); }
      A = assign(st); if(G){ KF = frames(); } draw();
      if(from) tick();
    }
    function tick(){ cancelAnimationFrame(raf); raf = requestAnimationFrame(function step(){ draw(); if(from || run) raf = requestAnimationFrame(step); }); }
    /* run the time from a to b (stages per second), then cb */
    function play(a, b, speed, cb){
      stop();
      if(reduced()){ crossfade(function(){ t = b; draw(); if(o.onT) o.onT(t); if(cb) cb(); }); return; }
      t = a; var last = 0;
      run = function(ts){ var dt = last ? Math.min(0.08, (ts - last) / 1000) : 0; last = ts; t = Math.min(b, t + dt * speed); if(o.onT) o.onT(t); if(t >= b){ run = null; draw(); if(cb) cb(); return false; } return true; };
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function step(ts){ var go = run && run(ts); draw(); if(go || from) raf = requestAnimationFrame(step); });
    }
    function stop(){ if(run){ run = null; } cancelAnimationFrame(raf); raf = 0; if(from) tick(); }
    function crossfade(fn){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); setTimeout(fn, 120); }
    /* the chromatid under a point (nearest rod within 26 px), or null */
    function hitAt(x, y){
      if(!drawn) return null;
      var best = null, bd = 26;
      drawn.forEach(function(q, c){
        if(q.op < 0.5) return;
        var L = len(c >> 2), r = q.a * Math.PI / 180, ux = Math.sin(r), uy = -Math.cos(r);
        var ax = q.x - ux * 0.4 * L, ay = q.y - uy * 0.4 * L, bx = q.x + ux * 0.6 * L, by = q.y + uy * 0.6 * L;
        var vx = bx - ax, vy = by - ay, f = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1), d = Math.hypot(ax + vx * f - x, ay + vy * f - y) - G.w / 2;
        if(d < bd){ bd = d; best = c; }
      });
      return best == null ? null : best >> 1;
    }
    box.addEventListener('click', function(e){
      if(e.target.closest && e.target.closest('button')) return;
      if(!tapsOn()) return;
      var r = svg.getBoundingClientRect(), sc = G.W / (r.width || G.W), x = (e.clientX - r.left) * sc, y = (e.clientY - r.top) * sc, h = hitAt(x, y);
      if(h != null && o.taps) o.taps(h, 'tap');
    });
    box.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse' || !G || !tapsOn()){ box.classList.remove('is-over'); return; }
      var r = svg.getBoundingClientRect(), sc = G.W / (r.width || G.W), h = hitAt((e.clientX - r.left) * sc, (e.clientY - r.top) * sc);
      box.classList.toggle('is-over', h != null);
      chrom.forEach(function(ch){ ch.g.classList.toggle('is-hover', h != null && (o.hoverPair ? ch.p === (h >> 1) : ch.h === h)); });
    });
    box.addEventListener('pointerleave', function(){ box.classList.remove('is-over'); chrom.forEach(function(ch){ ch.g.classList.remove('is-hover'); }); });

    build();
    return {
      el: box, svg: svg, layer: layer, layout: layout, set: set, play: play, stop: stop, draw: draw, crossfade: crossfade,
      t: function(v){ if(v === undefined) return t; stop(); t = clamp(v, 0, 8); draw(); },
      state: function(){ return st; }, assign: function(){ return A; }, frames: function(){ return KF; }, geo: function(){ return G; },
      running: function(){ return !!run; }, drawn: function(){ return drawn; },
      /* where things are, for the cue and the tour: the centromere of homolog h now */
      at: function(h){ if(!drawn) return [0, 0]; return mid(drawn, h); },
      button: function(h){ return btns[h]; }, flipButton: function(p){ return flipB[p]; },
      counts: function(){ return KF.inG.map(function(l){ return l.length; }); }
    };
  }

  /* ================================================================ the page */
  function boot(){
    var K = window.LevlKit2;
    T.mount(SLUG, function(app, data, ctx){
      var esc = T.esc, Me = M.meiosis, EX = data.explore, STG = data.stages;
      var S = { tab: 'I', mode: 'explore', took: false, t: { I: EX.openAt.I, II: EX.openAt.II }, set: { I: null, II: null } };
      var ORIENT = EX.orient.slice(), k = 3;
      app.insertAdjacentHTML('beforeend', '<div class="bt-intro">' + data.intro + '</div>' + T.box('How this model works', data.howItWorks) +
        '<section class="bt-card" aria-labelledby="mei-q"><h2 id="mei-q">Questions about this model</h2><div class="bt-qs bio-qs"></div></section>');

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'mei2';
      var tabs = K.tabs({ label: 'Which division goes wrong', items: [{ value: 'I', label: 'Meiosis I error', short: 'Meiosis I' }, { value: 'II', label: 'Meiosis II error', short: 'Meiosis II' }], value: 'I',
        onChange: function(v){ hideCue(true); setTab(v); } });
      stage.appendChild(tabs.el);
      var head = K.head({ purpose: EX.purpose.I, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var sc = Scene({ id: 'x', k: k, orient: ORIENT, flips: false, hoverPair: true,
        taps: function(h, how){ hideCue(true); tap(h, how); },
        tapsOn: function(tt){ return true; },
        label: function(h){ var p = h >> 1, nm = sizeName(k, p); return S.tab === 'I' ? (S.set.I === p ? 'The ' + nm + ' pair is stuck in meiosis I. Let it separate.' : 'Make the ' + nm + ' pair stay together in meiosis I') : (isStuck2(h) ? 'This ' + nm + ' chromosome\u2019s sisters are stuck in meiosis II. Let them separate.' : 'Make the sister chromatids of this ' + nm + ' chromosome (' + (h & 1 ? 'from the father' : 'from the mother') + ') stay together in meiosis II'); },
        pressed: function(h){ return S.tab === 'I' ? S.set.I === (h >> 1) : isStuck2(h); },
        onT: function(tt){ S.t[S.tab] = tt; var tn = performance.now(); if(tt >= 8 || tn - (S.progAt || 0) > 140){ S.progAt = tn; prog.value(tt); prog.name(stageName(tt)); } words(); },
        onDraw: function(){ if(cue.active() && !sc.running()) cue.place(); } });
      stage.appendChild(sc.el);
      var timeRow = document.createElement('div'); timeRow.className = 'mei2-time';
      var prog = K.progress({ label: 'Stage of meiosis', min: 0, max: 8, step: 0.01, value: S.t.I, big: true, valuetext: function(v){ return stageName(v) + ', stage ' + (Math.round(v) + 1) + ' of 9'; },
        onStart: function(){ hideCue(true); player.stop(); sc.stop(); S.took = false; tourDid('time'); },
        onInput: function(v){ S.t[S.tab] = v; sc.t(v); prog.name(stageName(v)); words(); } });
      var player = K.player({ min: 0, max: 8, speed: 0.95, hold: 0.55, stops: function(){ return [1, 2, 3, 4, 5, 6, 7]; },
        labels: { play: 'Watch it', pause: 'Pause', again: 'Watch again', next: 'Next stage', rest: 'To the gametes' },
        get: function(){ return sc.t(); }, set: function(v){ S.t[S.tab] = v; sc.t(v); var tn = performance.now(); if(v >= 8 || tn - (S.progAt || 0) > 140){ S.progAt = tn; prog.value(v); prog.name(stageName(v)); } words(); },
        before: function(){ hideCue(true); sc.stop(); S.took = false; tourDid('watch'); toScene(); },
        onEnd: function(){ S.took = true; words(); say(EX.takeaway); } });
      player.el.classList.add('is-sm');
      timeRow.appendChild(prog.el); timeRow.appendChild(player.el);
      stage.appendChild(timeRow);
      var cause = K.cause({ label: 'Why' });
      var lines = document.createElement('div'); lines.className = 'mei2-lines'; lines.appendChild(cause.el); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
      function say(tx){ live.textContent = ''; setTimeout(function(){ live.textContent = tx; }, 40); }
      function toScene(){ var b = sc.el.getBoundingClientRect(), vh = window.innerHeight || 800; if(b.top >= 0 && b.bottom <= vh) return; try{ sc.el.scrollIntoView({ block: 'center', behavior: K.reduced() ? 'auto' : 'smooth' }); }catch(e){} }
      function stageName(v){ var i = clamp(Math.round(v), 0, 8); return STG[i].name; }
      function isStuck2(h){ var s2 = S.set.II; if(!s2) return false; var A = sc.assign(); return s2.pair === (h >> 1) && A.cell[h] === s2.cell; }

      /* the main control: tap a pair (tab 1) or a chromosome (tab 2) */
      function tap(h, how){
        hideCue(true); player.stop(); S.took = false;
        var p = h >> 1, A = sc.assign();
        if(S.tab === 'I'){ S.set.I = S.set.I === p ? null : p; sc.set({ stuckI: S.set.I, stuckII: null }); }
        else { var ci = A.side[h]; var on = isStuck2(h); S.set.II = on ? null : { cell: ci, pair: p }; sc.set({ stuckI: null, stuckII: S.set.II }); }
        tourDid('tap');
        var a = S.tab === 'I' ? 3 : 6;
        toScene();
        sc.play(a, 8, S.tab === 'I' ? 1.5 : 1.25, function(){ words(); refHtml(); say(cause.text()); });
        refHtml();   // "?" follows the tap at once (review 2026-12-22, must fix 1)
        if(how === 'key'){ var b = sc.button(h); if(b) setTimeout(function(){ try{ b.focus({ preventScroll: true }); }catch(e){} }, 30); }
        words();
      }

      /* ---- the cause line: the chain for this setting; its result words wait for the gametes */
      var lastW = '';
      function words(){
        var tt = sc.t(), done = tt >= 7.85, parts, s1 = S.set.I, s2 = S.set.II;
        if(S.took && done){ if(lastW !== 'take'){ cause.take(EX.takeaway); lastW = 'take'; } return; }
        if(S.tab === 'I'){
          if(s1 == null) parts = [{ t: 'Every pair separates', role: 'ok' }, { t: 'One of each pair per cell', role: 'ink' }].concat(done ? [{ t: '4 gametes n', role: 'ok' }] : []);
          else parts = [{ t: cap(sizeName(k, s1)) + ' pair stays together', role: 'bad' }, { t: 'Both go to one cell', role: 'ink' }].concat(done ? [{ t: '2 gametes n + 1, 2 n \u2212 1', role: 'bad' }] : []);
        } else {
          if(!s2) parts = [{ t: 'Sister chromatids separate', role: 'ok' }, { t: 'One of each per gamete', role: 'ink' }].concat(done ? [{ t: '4 gametes n', role: 'ok' }] : []);
          else parts = [{ t: cap(sizeName(k, s2.pair)) + ' sisters stay together', role: 'bad' }, { t: 'Both go to one gamete', role: 'ink' }].concat(done ? [{ t: '1 n + 1, 1 n \u2212 1, 2 n', role: 'bad' }] : []);
        }
        // the counts the cause line names are the drawn ones
        if(done){ var cn = sc.counts().map(function(n){ return n - k; }).sort().join(','); var want = S.tab === 'I' ? (s1 == null ? '0,0,0,0' : '-1,-1,1,1') : (s2 ? '-1,0,0,1' : '0,0,0,0'); if(cn !== want && window.console) console.warn('meiosis: drawn counts', cn, 'cause line', want); }
        var key = JSON.stringify(parts);
        if(key !== lastW){ cause.set(parts); lastW = key; }
      }
      function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

      /* ---- the tabs */
      function setTab(v){
        player.stop(); sc.stop(); S.tab = v; S.took = false;
        tabs.value(v); head.purpose(EX.purpose[v]);
        sc.set({ stuckI: v === 'I' ? S.set.I : null, stuckII: v === 'II' ? S.set.II : null });
        sc.t(S.t[v]); prog.value(S.t[v]); prog.name(stageName(S.t[v]));
        lastW = ''; words(); refHtml();
      }

      /* ---- the first visit cue, and Show me how */
      var cue = K.cue(sc.layer, { key: 'apbio-meiosis-nondisjunction', text: EX.cue, side: 'below', at: function(){ var G = sc.geo(), d = sc.drawn(); if(!G || !d) return [0, 0]; var yMax = -1e9, xs = 0; d.forEach(function(q){ if(q.op > 0.5){ yMax = Math.max(yMax, q.y + 0.6 * G.L1); xs += q.x; } }); return [G.C[0], Math.min(G.H - 56, yMax + 12)]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('keydown', function(e){ if(/^(Arrow|Page|Home|End|Enter| )/.test(e.key)) hideCue(true); }, true);
      var tour = K.tour({ key: 'apbio-meiosis-nondisjunction', label: 'Show me how', steps: [
        { id: 'tap', text: 'Tap a pair of chromosomes. It stays together, and the cell divides with it stuck.', target: function(){ return sc.button(2) && !sc.button(2).hidden ? sc.button(2) : sc.el; } },
        { id: 'time', text: 'Drag the time bar to go through the stages.', target: function(){ return prog.input; } },
        { id: 'watch', text: 'Or watch the whole division from the start.', target: function(){ return player.el; } }] });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ hideCue(false); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(function(){ tour.start(true); }, 60); }

      /* ---------------------------------------------------- "?": the numbers and the rules */
      var ref = document.createElement('div'); ref.className = 'ls-sec mei2-ref';
      function setOf(tab){ var s = { k: k, orient: ORIENT, stuckI: tab === 'I' ? S.set.I : null, stuckII: tab === 'II' ? S.set.II : null }; return s; }
      function refHtml(){
        var cur = setOf(S.tab), r = Me.simulate(cond(cur)), mi = Me.mitosis({ pairs: k });
        var name = S.tab === 'I' ? (S.set.I == null ? 'no error' : 'the ' + sizeName(k, S.set.I) + ' pair stuck in meiosis I') : (!S.set.II ? 'no error' : 'the ' + sizeName(k, S.set.II.pair) + ' chromosome\u2019s sisters stuck in meiosis II, cell ' + (S.set.II.cell + 1));
        var gText = function(g){ return g.chromosomes.length ? g.chromosomes.map(function(ch){ return sizeName(k, ch.pair) + ' (' + (ch.from === 'M' ? 'mother' : 'father') + ')'; }).join(', ') : 'none'; };
        var PTS = [['G1', 0], ['After S', 1], ['After meiosis I', 5], ['Gametes', 8]];
        var plotOf = function(isN){
          var pts = [], ymax = isN ? 2 * k + 2 : 5;
          PTS.forEach(function(pq, xi){ var sg = r.stages[pq[1]], vals = isN ? sg.counts : sg.dna; vals.forEach(function(v, ci){ var line = sg.cells.length === 4 ? (ci < 2 ? 0 : 1) : ci; pts.push({ x: xi, y: v, cls: line ? 's4' : 's1', square: !!line }); }); });
          var mit = isN ? [[0, 2 * k], [1, 2 * k], [2, mi.counts[0]]] : [[0, mi.dna[0]], [1, mi.dna[1]], [2, mi.dna[2]]];
          return T.plot({ title: (isN ? 'Chromosomes' : 'DNA') + ' per cell through meiosis (' + name + '). Circles: cell 1 and its gametes; squares: cell 2 and its gametes; dashed: mitosis of the same cell.',
            x: { label: 'Stage', unit: '', categories: PTS.map(function(pq){ return pq[0]; }) }, y: { label: isN ? 'Chromosomes per cell' : 'DNA per cell', unit: isN ? '' : 'units, G1 = 2', min: 0, max: ymax, step: isN && ymax > 6 ? 2 : 1 },
            curves: [{ points: mit, cls: 's3', dashed: true }], points: pts });
        };
        var rows = []; r.stages.forEach(function(sg, i){ sg.cells.forEach(function(c, ci){ rows.push([esc((i + 1) + '. ' + STG[i].name + (sg.cells.length > 1 ? ', ' + (sg.id === 'ana2' || sg.id === 'gametes' ? 'gamete ' : sg.id === 'ana1' ? 'side ' : 'cell ') + (ci + 1) : '')), String(c.length), T.F(sg.dna[ci], 2).replace(/\.?0+$/, '')]); }); });
        var ser = Me.series({ pairs: k }), serX = Me.series({ pairs: k, cross: true });
        ref.innerHTML = '<p class="mei2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>' +
          '<h3 class="ls-title-l">This setting: 2n = ' + (2 * k) + ', ' + esc(name) + '</h3>' +
          T.dataTable(['Gamete', 'Chromosomes in it', 'Number', 'Zygote with a normal gamete (n = ' + k + ')'], r.gametes.map(function(g, i){ return [String(i + 1), esc(gText(g)), String(g.n) + ' (' + g.label.replace('n+', 'n + ').replace('n−', 'n \u2212 ') + ')', g.zygote + ' (' + g.zlabel + (g.trisomy >= 0 ? ', trisomy' : g.monosomy >= 0 ? ', monosomy' : '') + ')']; }), 'The four gametes') +
          '<p class="bt-small">' + esc(EX.refNote) + '</p>' +
          '<h3 class="ls-title-l">The nine stages</h3><ol class="mei2-stages">' + STG.map(function(s){ return '<li><b>' + esc(s.name) + '.</b> ' + esc(s.text) + '</li>'; }).join('') + '</ol>' +
          '<h3 class="ls-title-l">Chromosomes and DNA per cell</h3><div class="bt-stage two"><div class="bt-fig">' + plotOf(true) + '</div><div class="bt-fig">' + plotOf(false) + '</div></div>' +
          T.dataTable(['Stage and cell', 'Chromosomes', 'DNA (units, G1 = 2)'], rows, 'Every cell at each stage (' + esc(name) + ')') +
          '<h3 class="ls-title-l">Line ups and crossing over</h3>' +
          '<p class="bt-small">At metaphase I each pair lines up on its own: either homolog can face cell 1. With n pairs that gives 2<sup>n</sup> line ups. One cell lines up one way only, so without crossing over it makes 2 kinds of gametes; all the line ups together make 2<sup>' + k + '</sup> = ' + Math.pow(2, k) + ' kinds here (the model counted ' + ser.kinds + '). In humans, n = ' + data.humanN + ': 2<sup>23</sup> = 8,388,608. Crossing over in prophase I (nonsister chromatids swap matching pieces) makes the sisters differ, so one cell makes 4 kinds, and every line up with every sister arrangement gives ' + serX.kinds + ' kinds in this model (more in real cells, where crossovers fall at different points). The picture leaves crossing over out so the counts stay easy to follow; Make this gamete in Test yourself lets you flip the line ups.</p>' +
          T.dataTable(['', 'Mitosis of this cell', 'Meiosis of this cell'], [['Divisions', '1', '2'], ['Cells made', '2', '4'], ['Chromosomes per cell', mi.counts.map(function(n){ return n + ' (2n)'; }).join(', '), r.gametes.map(function(g){ return g.n + ' (' + g.label + ')'; }).join(', ')],
            ['Homologs pair; crossing over', 'No', 'Yes (left out of the picture)'], ['Cells identical to each other', 'Yes, and to the parent cell', 'No']], 'Compared with mitosis');
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); startTour(); });

      /* ================================================ Test yourself: Make this gamete (the old challenge) */
      var mk2 = { k: 3, orient: [0, 0, 0, 0], target: null, n: 0, seed: 1 + Math.floor(Math.random() * 99999), done: false, tries: 0 };
      var mStage = document.createElement('div'); mStage.className = 'mei2 mei2-make';
      var mScene = Scene({ id: 'm', k: 3, orient: [0, 0, 0], flips: true, hoverPair: false,
        taps: function(h){ mTap(h); }, tapsOn: function(tt){ return !mk2.done; },
        flip: function(p){ if(mk2.done) return; mk2.orient[p] = mk2.orient[p] ? 0 : 1; mScene.set({ orient: mk2.orient.slice(0, mk2.k) }, true); mSay('Flipped the ' + sizeName(mk2.k, p) + ' pair: the ' + (mk2.orient[p] ? 'father\u2019s' : 'mother\u2019s') + ' homolog now faces cell 1.'); },
        label: function(h){ var p = h >> 1, nm = sizeName(mk2.k, p), tt = mScene.t(); return tt < 4.5 ? 'The ' + nm + ' pair: make it stay together in meiosis I' : 'This ' + nm + ' chromosome (' + (h & 1 ? 'from the father' : 'from the mother') + '): make its sisters stay together in meiosis II'; },
        pressed: function(h){ var s = mScene.state(); return s.stuckI === (h >> 1) || !!(s.stuckII && s.stuckII.pair === (h >> 1) && mScene.assign().cell[h] === s.stuckII.cell); },
        onT: function(tt){ var tn = performance.now(); if(tt >= 8 || tn - (mk2.progAt || 0) > 140){ mk2.progAt = tn; mProg.value(tt); mProg.name(stageName(tt)); } } });
      mStage.appendChild(mScene.el);
      var mTime = document.createElement('div'); mTime.className = 'mei2-time';
      var mProg = K.progress({ label: 'Stage of meiosis', min: 0, max: 8, step: 0.01, value: 3, big: true, valuetext: function(v){ return stageName(v); },
        onStart: function(){ mScene.stop(); }, onInput: function(v){ mScene.t(v); mProg.name(stageName(v)); } });
      mTime.appendChild(mProg.el);
      var mPlay = document.createElement('button'); mPlay.type = 'button'; mPlay.className = 'tk2-btn is-sm'; mPlay.textContent = 'Divide to the gametes';
      mPlay.addEventListener('click', function(){ mScene.play(Math.min(mScene.t(), 3), 8, 1.6); });
      mTime.appendChild(mPlay);
      mStage.appendChild(mTime);
      // What a tap did (or why it was refused) goes to the visible feedback line, which is also the live region
      // (review 2026-12-22, must fix 2: it was screen reader only).
      function mSay(tx){ var fb = mDock.querySelector('.mei2-mfb'); if(!fb) return; fb.innerHTML = ''; setTimeout(function(){ fb.innerHTML = '<p class="mei2-say">' + esc(tx) + '</p>'; }, 40); }
      var mDock = document.createElement('div'); mDock.className = 'mei2-dock';
      mDock.innerHTML = '<div class="mei2-target"></div><p class="bt-small mei2-mhow">' + esc(EX.makeHow) + '</p>' +
        '<div class="bt-buttons"><button type="button" class="btn-press sm" data-m="check">Check my gametes</button><button type="button" class="bt-btn" data-m="show">Show me a way</button><button type="button" class="bt-btn" data-m="reset">Undo my changes</button></div><div class="mei2-mfb" role="status" aria-live="polite"></div>';
      function mKey(chs){ return chs.slice().sort(function(a, b){ return a.pair - b.pair || (a.from < b.from ? -1 : 1); }).map(function(ch){ return sizeName(mk2.k, ch.pair) + (ch.from === 'M' ? ' (mother)' : ' (father)'); }).join(', '); }
      function chromKey(chs){ return chs.map(function(ch){ return (ch.pair + 1) + ch.from; }).sort().join(' '); }
      function mNew(){
        var g = M.rng(mk2.seed + 7919 * mk2.n); mk2.n++;
        var kind = ['normal', 'extra', 'missing'][(mk2.n - 1) % 3], kk = g.pick([2, 3, 3, 4]), orient = [], i;
        for(i = 0; i < kk; i++) orient.push(g.int(0, 1));
        var c = { pairs: kk, cross: false, orient: orient, nd: kind === 'normal' ? 'none' : g.pick(['I', 'II']), ndPair: g.int(0, kk - 1), ndCell: g.int(0, 1) };
        var r = Me.simulate(c), pool = r.gametes.filter(function(x){ return kind === 'normal' ? x.label === 'n' : kind === 'extra' ? x.n > kk : x.n < kk; });
        if(!pool.length){ mk2.n--; mk2.seed++; return mNew(); }
        var gm = g.pick(pool);
        mk2.k = kk; mk2.orient = [0, 0, 0, 0]; mk2.done = false; mk2.tries = 0;
        mk2.target = { kind: kind, key: chromKey(gm.chromosomes), g: gm, sol: c };
        mScene.set({ k: kk, orient: [0, 0, 0, 0].slice(0, kk), stuckI: null, stuckII: null }); mScene.layout(); mScene.t(3); mProg.value(3); mProg.name(stageName(3));
        mPaint();
        if(ctx.studio){ ctx.studio.done(false, 'quiz'); ctx.studio.task({ kicker: 'Gamete ' + mk2.n, title: 'Make a gamete with exactly these chromosomes.', todo: 'Flip pairs, make one stick if you need to, then Check my gametes.' }, 'quiz'); }
      }
      function mPaint(){
        var gm = mk2.target.g, kk = mk2.k, W = 260, H = 96, out = [], sp = 22, xs = gm.chromosomes.length;
        out.push('<ellipse class="mei2-cyto" cx="' + (W / 2) + '" cy="' + (H / 2) + '" rx="' + (W / 2 - 4) + '" ry="' + (H / 2 - 4) + '"/>');
        gm.chromosomes.slice().sort(function(a, b){ return a.pair - b.pair || (a.from < b.from ? -1 : 1); }).forEach(function(ch, j){ var x = W / 2 + (j - (xs - 1) / 2) * sp, L = 60 * LENF[ch.pair]; out.push('<path class="mei2-tout" d="M' + x + ' ' + (H / 2 - 0.4 * L) + 'V' + (H / 2 + 0.6 * L) + '"/><path class="mei2-tbody ' + (ch.from === 'P' ? 'is-p' : 'is-m') + '" d="M' + x + ' ' + (H / 2 - 0.4 * L) + 'V' + (H / 2 + 0.6 * L) + '"' + (ch.from === 'P' ? ' stroke="url(#mei2-str-t)"' : '') + '/>'); });
        mDock.querySelector('.mei2-target').innerHTML = '<p class="mei2-tlab"><b>The gamete to make</b> (' + gm.n + ' chromosome' + (gm.n === 1 ? '' : 's') + ', ' + nLab(gm.n - kk) + ', from a cell with 2n = ' + (2 * kk) + ')</p>' +
          '<svg class="mei2-tsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('The target gamete: ' + mKey(gm.chromosomes)) + '"><defs><pattern id="mei2-str-t" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="6" height="6" class="mei2-pbg"/><rect width="2.4" height="6" class="mei2-pst"/></pattern></defs>' + out.join('') + '</svg>' +
          '<p class="bt-small">' + esc(mKey(gm.chromosomes)) + '</p>';
        mDock.querySelector('.mei2-mfb').innerHTML = '';
        mDock.querySelectorAll('[data-m]').forEach(function(b){ b.disabled = false; });
      }
      function mTap(h){
        var p = h >> 1, s = mScene.state(), tt = mScene.t(), A = mScene.assign();
        if(tt < 4.5){ var on = s.stuckI === p; mScene.set({ stuckI: on ? null : p, stuckII: null }); mSay(on ? 'The ' + sizeName(mk2.k, p) + ' pair separates again.' : 'The ' + sizeName(mk2.k, p) + ' pair will stay together in meiosis I.'); mScene.play(3, 8, 1.6); }
        else { var ci = A.cell[h], on2 = !!(s.stuckII && s.stuckII.pair === p && s.stuckII.cell === ci); if(s.stuckI != null){ mSay('One error at a time: let the stuck pair separate first (tap it before anaphase I).'); return; } mScene.set({ stuckII: on2 ? null : { cell: ci, pair: p }, stuckI: null }); mSay(on2 ? 'The sisters separate again.' : 'In cell ' + (ci + 1) + ', these sisters will stay together in meiosis II.'); mScene.play(6, 8, 1.4); }
      }
      function mCheck(){
        if(mk2.done) return;
        var s = mScene.state(), r = Me.simulate(cond(s)), hit = r.gametes.some(function(x){ return chromKey(x.chromosomes) === mk2.target.key; });
        var fb = mDock.querySelector('.mei2-mfb');
        if(mScene.t() < 7.9) mScene.play(mScene.t() < 3 ? 3 : mScene.t(), 8, 1.8);
        if(hit) return mFinish(true);
        mk2.tries++;
        var kind = mk2.target.kind;
        fb.innerHTML = '<p><b>Not yet.</b> Your gametes: ' + r.gametes.map(function(x){ return x.chromosomes.length ? mKey(x.chromosomes) : 'none'; }).map(esc).join('; ') + '. ' + esc(kind === 'normal' ? EX.makeHint.normal : kind === 'extra' ? EX.makeHint.extra : EX.makeHint.missing) + '</p>';
      }
      function mFinish(ok, shown){
        mk2.done = true;
        var right = ok && !mk2.tries, kind = mk2.target.kind, c = mk2.target.sol;
        if(shown){
          mk2.orient = c.orient.slice().concat([0, 0, 0, 0]).slice(0, 4);
          mScene.set({ orient: c.orient.slice(), stuckI: c.nd === 'I' ? c.ndPair : null, stuckII: c.nd === 'II' ? { cell: c.ndCell, pair: c.ndPair } : null }, true);
          mScene.play(3, 8, 1.6);
        }
        mDock.querySelectorAll('[data-m]').forEach(function(b){ b.disabled = true; });
        mDock.querySelector('.mei2-mfb').innerHTML = '';
        var why = EX.makeWhy[kind] + (shown ? ' ' + EX.makeShown : '');
        T.record(SLUG, [{ id: SLUG + ':make-' + kind + ':a', correct: right, topic: kind === 'normal' ? data.topic : (data.ndTopic || data.topic), level: 'apply', diff: 2, group: 'make' }]);
        T.event('apbio-tool-question', { tool: SLUG, correct: right });
        if(ctx.studio){
          ctx.studio.task(null, 'quiz');
          ctx.studio.done({ kicker: right ? 'Made it' : ok ? 'Made it, after a check' : 'Shown', tone: right ? 'good' : 'bad', title: esc(right ? 'One of your four gametes is the target.' : ok ? 'You made it on a later check.' : 'Here is one way to make it.'), text: esc(why) + (window.LevlReport ? ' ' + T.report(SLUG + ':make-' + kind) : ''),
            next: { label: 'Next gamete', onClick: function(){ mNew(); } },
            links: [{ label: 'Try this gamete again', onClick: function(){ mk2.n--; mNew(); } }] }, 'quiz');
        }
      }
      mDock.querySelector('[data-m="check"]').addEventListener('click', mCheck);
      mDock.querySelector('[data-m="show"]').addEventListener('click', function(){ if(!mk2.done) mFinish(false, true); });
      mDock.querySelector('[data-m="reset"]').addEventListener('click', function(){ if(mk2.done) return; mk2.orient = [0, 0, 0, 0]; mScene.set({ orient: [0, 0, 0, 0].slice(0, mk2.k), stuckI: null, stuckII: null }, true); mScene.t(3); mProg.value(3); mProg.name(stageName(3)); mDock.querySelector('.mei2-mfb').innerHTML = ''; });

      /* ================================================ Test yourself: Count the chromosomes (practice depth) */
      var prac = !!(data.practice && window.ApBioProblems && window.ApBioProblems.generate.mei);

      /* ---------------------------------------------------- the two modes */
      function shown(mode, part){
        S.mode = mode;
        if(mode !== 'explore'){ hideCue(false); player.stop(); sc.stop(); if(tour.active()) tour.stop(); }
        if(mode === 'quiz' && part === 'make'){ setTimeout(function(){ mScene.layout(); if(!mk2.target) mNew(); }, 30); }
        else mScene.stop();
        if(mode !== 'explore') return;
        setTimeout(function(){ sc.layout(); sc.t(S.t[S.tab]); words(); if(!tour.active()) cue.show(); }, 30);
      }
      ctx.kit2 = { stage: stage, ref: ref, questionsLabel: 'Questions', practiceLabel: 'Count the chromosomes',
        parts: (prac ? [{ value: 'practice', label: 'Count the chromosomes', practice: true }] : []).concat([{ value: 'make', label: 'Make this gamete', dock: mDock, stage: mStage, task: { kicker: 'Make this gamete', title: 'Make a gamete with exactly these chromosomes.', todo: 'Flip pairs, make one stick if you need to, then Check my gametes.' } }]),
        onShow: function(m, p){ shown(m, p); } };
      refHtml(); words();
      T.questions(app.querySelector('.bt-qs'), data.questions, data.stimuli, SLUG);
      if(data.frq) T.frq(app, data.frq, SLUG);
      if(prac) T.skillTool(app, { contexts: data.practice.contexts }, { slug: SLUG, kind: 'mei', stage: meiStage, pickLabel: 'Count the chromosomes', pickSub: '' });

      /* The practice problem's picture: one parent cell, the two cells after meiosis I and the four gametes, each with
         its chromosome number; the division that went wrong carries the amber clamp; the asked numbers are "?" until
         the problem is finished. Drawn at the panel's own width, so text keeps its size. */
      function meiStage(host, stt){
        var x = stt.input, sol = stt.sol, done = stt.phase === 'checked', n = x.n2 / 2;
        var W = Math.max(320, Math.min(620, Math.floor(host.clientWidth || (host.parentNode && host.parentNode.clientWidth) || 600) - 12)), ph = W < 500;
        var fs = ph ? 15 : 17, rP = ph ? 30 : 36, rC = ph ? 26 : 31, rG = ph ? 23 : 27, top = 8, H = top + 2 * rP + 34 + 2 * rC + 34 + 2 * rG + 30;
        var g = x.gametes || [n, n, n, n], c1 = x.cells || [n, n], out = [], ask = x.ask || {};
        var yP = top + rP, yC = yP + rP + 34 + rC, yG = yC + rC + 34 + rG, xs = [W * 0.14, W * 0.38, W * 0.62, W * 0.86], xc = [W * 0.26, W * 0.74];
        var val = function(v, key){ return ask[key] && !done ? '?' : String(v); };
        out.push('<path class="mp-ln" d="M' + (W / 2) + ' ' + (yP + rP) + 'L' + xc[0] + ' ' + (yC - rC) + 'M' + (W / 2) + ' ' + (yP + rP) + 'L' + xc[1] + ' ' + (yC - rC) + 'M' + xc[0] + ' ' + (yC + rC) + 'L' + xs[0] + ' ' + (yG - rG) + 'M' + xc[0] + ' ' + (yC + rC) + 'L' + xs[1] + ' ' + (yG - rG) + 'M' + xc[1] + ' ' + (yC + rC) + 'L' + xs[2] + ' ' + (yG - rG) + 'M' + xc[1] + ' ' + (yC + rC) + 'L' + xs[3] + ' ' + (yG - rG) + '"/>');
        out.push('<g class="mp-cell"><circle cx="' + (W / 2) + '" cy="' + yP + '" r="' + rP + '"/><text x="' + (W / 2) + '" y="' + (yP + 6) + '" text-anchor="middle" style="font-size:' + (fs + 2) + 'px">' + x.n2 + '</text></g>');
        out.push('<text class="mp-k" x="' + (W / 2 + rP + 8) + '" y="' + (yP + 5) + '" style="font-size:' + (fs - 2) + 'px">2n</text>');
        var hideErr = /^(diagnose|origin|stage)$/.test(x.mode);
        c1.forEach(function(v, i){ out.push('<g class="mp-cell' + (v !== n && (done || !ask['c' + i]) ? ' is-bad' : '') + (x.focus === 'c' + i ? ' is-focus' : '') + '"><circle cx="' + xc[i] + '" cy="' + yC + '" r="' + rC + '"/><text x="' + xc[i] + '" y="' + (yC + 6) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + val(v, 'c' + i) + '</text></g>'); });
        g.forEach(function(v, i){ var bad = v !== n && (done || !ask['g' + i]); out.push('<g class="mp-cell' + (bad ? ' is-bad' : '') + (x.focus === 'g' + i ? ' is-focus' : '') + '"><circle cx="' + xs[i] + '" cy="' + yG + '" r="' + rG + '"/><text x="' + xs[i] + '" y="' + (yG + 6) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + val(v, 'g' + i) + '</text></g>'); });
        var lab = function(y, t){ return '<text class="mp-k" x="4" y="' + y + '" style="font-size:' + (fs - 3) + 'px">' + t + '</text>'; };
        out.push(lab(yC - rC - 14, 'meiosis I'), lab(yG - rG - 14, 'meiosis II'));
        if(x.where === 'I' && (done || !hideErr || x.mode === 'stage')) out.push('<g class="mp-err"><rect x="' + (W / 2 - 34) + '" y="' + (yP + rP + 6) + '" width="68" height="22" rx="11"/><text x="' + (W / 2) + '" y="' + (yP + rP + 21) + '" text-anchor="middle">stuck</text></g>');
        if(x.where === 'II' && (done || !hideErr || x.mode === 'stage')){ var xe = xc[x.cell || 0]; out.push('<g class="mp-err"><rect x="' + (xe - 34) + '" y="' + (yC + rC + 6) + '" width="68" height="22" rx="11"/><text x="' + xe + '" y="' + (yC + rC + 21) + '" text-anchor="middle">stuck</text></g>'); }
        if(x.mode === 'zygote'){
          // the fertilization: the gamete meets a normal one
          H += 0; out = [];
          var gx = W * 0.22, nx = W * 0.5, zx = W * 0.8, y0 = 60, r0 = ph ? 30 : 36;
          out.push('<g class="mp-cell' + (x.gam !== n ? ' is-bad' : '') + '"><circle cx="' + gx + '" cy="' + y0 + '" r="' + r0 + '"/><text x="' + gx + '" y="' + (y0 + 6) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + x.gam + '</text></g><text class="mp-op" x="' + ((gx + nx) / 2) + '" y="' + (y0 + 8) + '" text-anchor="middle">+</text>');
          out.push('<g class="mp-cell"><circle cx="' + nx + '" cy="' + y0 + '" r="' + r0 + '"/><text x="' + nx + '" y="' + (y0 + 6) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + n + '</text></g><text class="mp-op" x="' + ((nx + zx) / 2) + '" y="' + (y0 + 8) + '" text-anchor="middle">\u2192</text>');
          out.push('<g class="mp-cell is-z' + (done && x.gam !== n ? ' is-bad' : '') + '"><circle cx="' + zx + '" cy="' + y0 + '" r="' + (r0 + 6) + '"/><text x="' + zx + '" y="' + (y0 + 6) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + (done ? String(x.gam + n) : '?') + '</text></g>');
          out.push('<text class="mp-k" x="' + gx + '" y="' + (y0 + r0 + 20) + '" text-anchor="middle" style="font-size:' + (fs - 3) + 'px">gamete</text><text class="mp-k" x="' + nx + '" y="' + (y0 + r0 + 20) + '" text-anchor="middle" style="font-size:' + (fs - 3) + 'px">normal gamete</text><text class="mp-k" x="' + zx + '" y="' + (y0 + r0 + 26) + '" text-anchor="middle" style="font-size:' + (fs - 3) + 'px">zygote</text>');
          H = y0 + r0 + 40;
        }
        if(x.focus) out.push('<text class="mp-k" x="' + (W - 4) + '" y="' + (top + 12) + '" text-anchor="end" style="font-size:' + (fs - 3) + 'px">ringed: the cell asked about</text>');
        // fertilization with sex chromosomes or a named trisomy (review fixes 2026-12-22): gamete + gamete = zygote
        if(/^(sex|sexinv|named)$/.test(x.mode)){
          out = [];
          var fa = x.parent === 'father', inv = x.mode === 'sexinv', nmd = x.mode === 'named';
          var L = nmd ? ['?', String(n), done ? String(x.n2 + 1) : '?'] : inv ? ['?', '?', x.kary] : [x.gam === 'O' ? 'O' : x.gam, x.other, done ? x.kary : '?'];
          var LL = nmd ? ['abnormal gamete', 'normal gamete', 'child'] : inv ? ['abnormal gamete', 'normal gamete', 'child'] : [fa ? 'sperm' : 'egg', 'normal ' + (fa ? 'egg' : 'sperm'), 'zygote'];
          var gx2 = W * 0.2, nx2 = W * 0.5, zx2 = W * 0.8, y2 = 60, r2 = ph ? 30 : 36;
          [[gx2, L[0], true], [nx2, L[1], false], [zx2, L[2], done || inv]].forEach(function(q, i){ out.push('<g class="mp-cell' + (i === 2 ? ' is-z' : '') + (q[2] && (i !== 1) ? ' is-bad' : '') + '"><circle cx="' + q[0] + '" cy="' + y2 + '" r="' + (i === 2 ? r2 + 6 : r2) + '"/><text x="' + q[0] + '" y="' + (y2 + 6) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(q[1]) + '</text></g><text class="mp-k" x="' + q[0] + '" y="' + (y2 + r2 + (i === 2 ? 26 : 20)) + '" text-anchor="middle" style="font-size:' + (fs - 3) + 'px">' + esc(LL[i]) + '</text>'); });
          out.push('<text class="mp-op" x="' + ((gx2 + nx2) / 2) + '" y="' + (y2 + 8) + '" text-anchor="middle">+</text><text class="mp-op" x="' + ((nx2 + zx2) / 2) + '" y="' + (y2 + 8) + '" text-anchor="middle">\u2192</text>');
          out.push('<text class="mp-k" x="' + (W / 2) + '" y="' + (y2 + r2 + 50) + '" text-anchor="middle" style="font-size:' + (fs - 3) + 'px">' + (nmd ? 'chromosome numbers' : 'sex chromosomes (O: none)') + '</text>');
          H = y2 + r2 + 62;
        }
        if(/^(lineups|luinv|lumat|luzyg)$/.test(x.mode)){
          var hideN = x.mode === 'luinv' && !done;
          out = []; var pairs = hideN ? 3 : Math.min(n, 6), cw = (W - 20) / (pairs + (hideN ? 1 : 0)), y1 = 40;   // the inverse never shows how many pairs
          if(hideN) out.push('<text class="mp-op" x="' + (10 + cw * 3.5) + '" y="' + (y1 + 8) + '" text-anchor="middle">\u2026</text>');
          for(var p = 0; p < pairs; p++){ var cx = 10 + cw * (p + 0.5); out.push('<path class="mp-ch is-m" d="M' + (cx - 7) + ' ' + (y1 - 18) + 'V' + (y1 + 18) + '"/><path class="mp-ch is-p" d="M' + (cx + 7) + ' ' + (y1 - 18) + 'V' + (y1 + 18) + '"/><text class="mp-k" x="' + cx + '" y="' + (y1 + 40) + '" text-anchor="middle" style="font-size:' + (fs - 3) + 'px">2 ways</text>'); }
          out.push('<text class="mp-k" x="' + (W / 2) + '" y="' + (y1 + 66) + '" text-anchor="middle" style="font-size:' + (fs - 1) + 'px">' + (hideN ? 'how many pairs give ' + big(Math.pow(2, n)) + ' kinds?' : (n > 6 ? 'pairs 1 to 6 of ' + n + ' shown; ' : '') + n + ' pairs, each lines up 2 ways' + (done ? ': 2' + sup(n) + ' = ' + big(Math.pow(2, n)) : '')) + '</text>');
          H = y1 + 80;
        }
        host.innerHTML = '<figure class="mp"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(x.label || 'The cell and its gametes, with chromosome numbers') + '">' + out.join('') + '</svg></figure>';
      }
      function sup(nn){ return String(nn).split('').map(function(d){ return '\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079'.charAt(+d); }).join(''); }
      function big(v){ return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

      // Without the frame the stage still works on its own, above the questions.
      if(!ctx.studio){ app.insertBefore(stage, app.firstChild); app.insertBefore(ref, stage.nextSibling); shown('explore'); }
      if(window.ResizeObserver){
        var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ if(!stage.hidden && sc.el.clientWidth) sc.layout(); if(mStage.isConnected && !mStage.hidden && mScene.el.clientWidth) mScene.layout(); }, 50); }).observe(sc.el);
        new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ if(mScene.el.clientWidth && !mStage.hidden) mScene.layout(); }, 50); }).observe(mScene.el);
      } else window.addEventListener('resize', function(){ sc.layout(); mScene.layout(); });
      // test hooks (scripts/tools-v2/bio-meiosis-sweep.mjs reads the drawn state through them)
      window.__mei = { sc: sc, mScene: mScene, S: S, tap: tap, setTab: setTab, cause: cause, words: words, prog: prog, player: player, k: function(){ return k; }, mk: mk2, mNew: function(){ mNew(); }, busy: function(){ return sc.running() || mScene.running() || player.playing(); }, G: function(){ return sc.geo(); } };
      // the opening state
      sc.set({ stuckI: null, stuckII: null }); 
      setTimeout(function(){ sc.layout(); sc.t(S.t.I); prog.name(stageName(S.t.I)); words(); }, 0);
      // Explore leaves cleanly when the page hides (a timer or a run never keeps going behind another screen)
      document.addEventListener('visibilitychange', function(){ if(document.hidden){ player.stop(); sc.stop(); mScene.stop(); } });
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }
  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApBioBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var l2 = document.createElement('link'); l2.rel = 'stylesheet'; l2.href = (window.ApBioBase || '../') + 'assets/tools/meiosis-nondisjunction.css'; document.head.appendChild(l2);
    var sc0 = document.createElement('script'); sc0.src = up + 'tool-kit2.js'; sc0.onload = boot; document.head.appendChild(sc0);
  }
})();
