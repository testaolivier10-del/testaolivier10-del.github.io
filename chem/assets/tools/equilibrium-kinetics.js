/* Equilibrium and kinetics, tools v2 (docs/tools-v2-chem-equilibrium-kinetics-brief.md; the standard:
   docs/tools-v2-standard.md). On the shared kit (assets/course/tool-kit2.js) through the course adapter
   ApChemTools.studioKit2 (chem-tools.js), as ICE tables and the titration curve reader.

   TWO IDEAS, TWO TABS on one lab bench.
   SHIFT: a stress moves the mixture until Q = K again; only temperature changes K. A sealed glass cylinder with a
   piston stands in a water bath (N₂O₄ ⇌ 2 NO₂, the gas browner with more NO₂) or in a furnace (H₂ + I₂ ⇌ 2 HI, violet
   with I₂). The main control is the thermometer (drag its knob); the piston handle and the gas tanks' +3 / −3 valves
   are quiet. A Q dial on the wall has K as a notch: heating moves the notch (K) while the needle (Q) waits, then the
   molecules react, drawn where they react (an N₂O₄ splits; two NO₂ meet and join), until the needle is as close to the
   notch as whole molecules allow. A graph of concentration against time is drawn from the counts.
   RATE: heat and a catalyst make both directions faster; only heat moves K. The same N₂O₄ cylinder with its energy
   distribution: the molecules' energies at this temperature (Maxwell-Boltzmann) and, past an axis break, the tail
   beyond Ea drawn magnified (the factor printed on it). Drag the thermometer: the tail grows; tap the catalyst: a
   platinum gauze goes in and Ea moves left. Reacting molecules flash.
   Every number comes from what is DRAWN: Q from the molecules in the cylinder and the piston where it is drawn, K from
   the thermometer's reading, the dial and the graph from the same counts; the tail's factor from the shaded areas
   (ApChemMath.eqk.mbAbove). The chemistry (ApChemMath.eqk: rates from the balanced equation with Arrhenius constants,
   kr = kf/Kc, K by van 't Hoff from NBS data; chem/data/tools/equilibrium-kinetics.json) runs on exact amounts; the
   drawn molecules follow it one whole reaction at a time. Reduced motion: events land at once, cross fades.
   TEST YOURSELF: the drill (T.drill), three kinds generated without end: Predict the shift (the old problems' ids
   "equilibrium-kinetics:n2o4-stress:<step>" and "hi-stress" kept, seven more reactions), Energy diagrams and
   catalysts, Collision energies; ?seed= and #quiz open it. */
(function(){
  'use strict';
  var SLUG = 'equilibrium-kinetics';
  var T = window.ApChemTools;
  if(!T) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function f1(v){ return (+v).toFixed(1); }
  // Round half up, decimal safe (2.315 -> 2.32): never ApChemMath.sig, which rounds exact halves down.
  function fx(v, d){ var m = Math.pow(10, d), a = Math.abs(v), n = Math.round(a * m * (1 + 1e-12)), s = (n / m).toFixed(d); return (v < 0 && n !== 0 ? '−' : '') + s; }
  var SUBD = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  function svgChem(t){ return esc(t).replace(/[₀-₉]+/g, function(m){ return '<tspan class="ek2-sub" dy="0.28em">' + m.split('').map(function(c){ return SUBD[c]; }).join('') + '</tspan><tspan dy="-0.28em">​</tspan>'; }); }
  function plainChem(t){ return String(t).replace(/<[^>]+>/g, ''); }

  /* Molecules, atom by atom (radii in px at scale 1; the course's atom colors, chem-tools.css .pt-atom) */
  var AR = { N: 8, O: 7.6, H: 5.2, I: 11 };
  function at(el, dx, dy, z){ return { el: el, dx: dx, dy: dy, r: AR[el], z: z || 0 }; }
  var TPL = {
    N2O4: [at('O', -16, -9), at('O', -16, 9), at('O', 16, -9), at('O', 16, 9), at('N', -6.5, 0, 1), at('N', 6.5, 0, 1)],
    NO2: [at('O', -12, 6), at('O', 12, 6), at('N', 0, -2, 1)],
    H2: [at('H', -5.5, 0), at('H', 5.5, 0)],
    I2: [at('I', -10, 0), at('I', 10, 0)],
    HI: [at('H', -12, 0), at('I', 4, 0, 1)]
  };
  var MASS = { N2O4: 92.01, NO2: 46.01, H2: 2.016, I2: 253.8, HI: 127.9 };
  function radiusOf(key){ return Math.max.apply(null, TPL[key].map(function(a){ return Math.hypot(a.dx, a.dy) + a.r; })); }

  function boot(){
    var K = window.LevlKit2, M = window.ApChemMath, E = M.eqk;
    T.mount(SLUG, function(app, data, ctx){
      var RX = {}; data.reactions.forEach(function(r){ RX[r.id] = r; });
      var SH = data.explore.shift.map(function(id){ return RX[id]; }), RR = RX[data.explore.rate];
      var KEYS = { n2o4: ['N2O4', 'NO2'], hi: ['H2', 'I2', 'HI'] };
      var COLORV = { n2o4: { i: 1, cls: 'is-brown', per: 0.30 }, hi: { i: 1, cls: 'is-violet', per: 0.07 } };
      function keysOf(rx){ return KEYS[rx.id]; }

      /* ---------------------------------------------------- the states: one per Shift reaction and one for Rate */
      function fresh(rx, tab){
        return { rx: rx, tab: tab, T: rx.T[2], V: rx.V[2], Vd: rx.V[2], cat: false, catA: 0, B: rx.counts.slice(), X: 0, t: 0, hist: [], marks: [], last: null, settledAt: 0, T0: rx.T[2], cat0: false, lens: null };
      }
      var ST = { n2o4: fresh(SH[0], 'shift'), hi: fresh(SH[1], 'shift'), rate: fresh(RR, 'rate') };
      var S = { tab: 'shift', ri: 0, mode: 'explore', took: false };
      function cur(){ return S.tab === 'rate' ? ST.rate : ST[SH[S.ri].id]; }

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'ek2';
      var top = document.createElement('div'); top.className = 'ek2-top';
      var tabs = K.tabs({ label: 'What to explore', value: 'shift', items: [{ value: 'shift', label: 'Shift: Q and K', short: 'Shift' }, { value: 'rate', label: 'Rate: collisions', short: 'Rate' }],
        onChange: function(v){ hideCue(true); setTab(v); } });
      top.appendChild(tabs.el);
      var chips = document.createElement('div'); chips.className = 'ek2-chips'; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Reaction');
      chips.innerHTML = '<span class="ek2-chips-l" aria-hidden="true">Reaction</span>' + SH.map(function(rx, i){ return '<button type="button" class="ek2-chip" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(rx.id === 'n2o4' ? 'N₂O₄ ⇌ 2NO₂' : 'H₂ + I₂ ⇌ 2HI') + '</button>'; }).join('');
      chips.addEventListener('click', function(e){ var b = e.target.closest('.ek2-chip'); if(!b) return; hideCue(true); pickReaction(+b.getAttribute('data-i')); });
      top.appendChild(chips);
      stage.appendChild(top);
      var PURPOSE = { shift: 'See what moves Q or K, and which way the mixture shifts.', rate: 'See why heat and a catalyst speed up both directions.' };
      var head = K.head({ purpose: PURPOSE.shift, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var sceneBox = document.createElement('div'); sceneBox.className = 'ek2-scene'; sceneBox.id = T.nid('ek2');
      sceneBox.innerHTML = '<svg class="ek2-back" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ek2-cv" aria-hidden="true"></canvas><svg class="ek2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"></svg>';
      stage.appendChild(sceneBox);
      tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', sceneBox.id); });
      var back = sceneBox.querySelector('.ek2-back'), svg = sceneBox.querySelector('.ek2-svg'), cv = sceneBox.querySelector('.ek2-cv'), c2d = cv.getContext('2d'), layer = K.layer(sceneBox);
      var lines = document.createElement('div'); lines.className = 'ek2-lines';
      var cause = K.cause({ label: 'Why' });
      var btns = document.createElement('div'); btns.className = 'ek2-btns';
      var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn ek2-again'; again.textContent = 'Start over'; again.hidden = true;
      again.addEventListener('click', function(){ hideCue(true); startOver(); });
      btns.appendChild(again);
      lines.appendChild(cause.el); lines.appendChild(btns);
      stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
      var sayT = null;
      function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

      /* ---------------------------------------------------- geometry (px; each svg's viewBox is its own size) */
      var G = null, lastW = 0;
      function availH(phone){
        var sc = sceneBox.getBoundingClientRect(), lh = phone ? 132 : sc.width < 860 ? 120 : 64;
        if(phone) return Math.max(560, window.innerHeight - lh - 18);
        return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 30, 480, 780);
      }
      var MC = document.createElement('canvas').getContext('2d'), FAM = null;
      function measure(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 700) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
      function geo(W){
        var g = { W: W, wide: W >= 860, phone: W <= 640 }, H = availH(g.phone);
        g.f = g.wide ? { lab: 13.5, tick: 12, tag: 13, dial: 12 } : { lab: 12.5, tick: 11.5, tag: 12.5, dial: 11.5 };
        g.H = H;
        var benchH = g.wide ? 56 : 30, graphH = g.wide ? 0 : clamp(Math.round(H * 0.33), 190, 270);
        g.benchY = H - graphH - benchH; g.benchH = benchH;
        var LW = g.wide ? Math.round(W * 0.56) : W; g.LW = LW;
        // the tanks' column on the right of the bench scene, the bath and cylinder to its left
        var tankCol = S.tab === 'rate' ? (g.wide ? 120 : 16) : clamp(Math.round(LW * 0.27), 104, 150);
        g.tankX0 = LW - tankCol - 6; g.tankX1 = LW - 8;
        var bathX0 = g.wide ? 26 : 10, bathX1 = g.tankX0 - (g.wide ? 18 : 10);
        g.bathX0 = bathX0; g.bathX1 = bathX1;
        g.plateH = g.wide ? 16 : 12;
        g.bathY1 = g.benchY - g.plateH;
        var bathH = clamp(Math.round((g.benchY - 40) * 0.42), 92, 230);
        g.bathY0 = g.bathY1 - bathH;
        // the thermometer inside the bath, on the left
        g.tx = bathX0 + (g.wide ? 26 : 20);
        g.tBot = g.bathY1 - 14;                 // bulb centre
        g.tTop = g.wide ? 70 : 62;              // top of the column scale
        // the cylinder: centred in the bath to the right of the thermometer
        var vx0 = g.tx + (g.wide ? 34 : 26), vx1 = bathX1 - (g.wide ? 18 : 12);
        g.vw = Math.min(vx1 - vx0, Math.round((g.benchY - 60) * 0.62));
        g.vx = Math.round((vx0 + vx1) / 2);
        g.vx0 = g.vx - g.vw / 2; g.vx1 = g.vx + g.vw / 2;
        g.vy1 = g.bathY1 - 8;                   // inside bottom of the gas
        g.vTop = g.wide ? 104 : 96;             // the glass's top (the handle and rod above it)
        g.hMax = g.vy1 - g.vTop - 14;           // gas height at the largest volume (2.00 L)
        // the gauge on the wall above the tanks
        g.gr = clamp(Math.round(tankCol * 0.44), 44, 62);
        g.gx = Math.round((g.tankX0 + g.tankX1) / 2); g.gy = Math.round(g.tTop + g.gr + 10);
        // the tanks on the bench
        g.tankTop = Math.round(Math.max(g.gy + g.gr + 62, g.benchY - clamp(Math.round((g.benchY - g.gy - g.gr) * 0.46), 70, 150)));
        // the graph: beside the bench (wide) or under it
        if(g.wide){ g.sheet = { x: LW + 6, y: 12, w: W - LW - 14, h: g.benchY + g.benchH - 16 }; }
        else { g.sheet = { x: 8, y: g.benchY + g.benchH + 6, w: W - 16, h: H - g.benchY - g.benchH - 12 }; }
        var sh = g.sheet;
        g.gx0 = sh.x + (g.wide ? 58 : 48); g.gx1 = sh.x + sh.w - (g.wide ? 86 : 74); g.gy0 = sh.y + (g.wide ? 40 : 30); g.gy1 = sh.y + sh.h - (g.wide ? 52 : 44);
        return g;
      }
      function hOf(V){ return G.hMax * V / 2.0; }
      function pistonY(V){ return G.vy1 - hOf(V); }
      function tY(Tv, rx){ return lerp(G.tBot - 22, G.tTop + 8, (Tv - rx.T[0]) / (rx.T[1] - rx.T[0])); }

      /* ---------------------------------------------------- molecules (canvas sprites, one per species) */
      var COL = {}, SPR = {}, sprScale = 0;
      function cssVar(n){ return getComputedStyle(stage).getPropertyValue(n).trim(); }
      function readColors(){ COL = { H: ['#F4F6F8', '#B9C2CB'], I: ['#8E4FB8', '#5E2F80'], N: ['#5677E0', '#2F4CA8'], O: ['#EE5A4F', '#A8322A'] }; SPR = {}; }
      function sprite(key, s){
        var id = key + '@' + s.toFixed(2);
        if(SPR[id]) return SPR[id];
        var rr = radiusOf(key) * s + 3, dpr = Math.min(2, window.devicePixelRatio || 1), n = Math.ceil(rr * 2 * dpr);
        var c = document.createElement('canvas'); c.width = c.height = n; var x = c.getContext('2d'); x.scale(dpr, dpr);
        TPL[key].slice().sort(function(p, q){ return p.z - q.z; }).forEach(function(a){
          var cx = rr + a.dx * s, cy = rr + a.dy * s, r = a.r * s;
          var gr = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
          gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.18, COL[a.el][0]); gr.addColorStop(1, COL[a.el][1]);
          x.beginPath(); x.arc(cx, cy, r, 0, 2 * Math.PI); x.fillStyle = gr; x.fill();
          x.lineWidth = 0.8; x.strokeStyle = 'rgba(0,0,0,.35)'; x.stroke();
        });
        return (SPR[id] = { c: c, r: rr });
      }
      var P = [], FL = [], EV = [], rng = M.rng(11);
      function box(){ return { x0: G.vx0 + 5, x1: G.vx1 - 5, y0: pistonY(cur().Vd) + 8, y1: G.vy1 - 3 }; }
      function sigma(key){ var s = cur(); return 0.075 * Math.sqrt(s.T / MASS[key]) / Math.sqrt(330 / 46); }
      function gauss(){ var u = 1 - rng(), v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
      function newMol(key, x, y){ var sg = sigma(key) * (G.vw); return { key: key, x: x, y: y, vx: gauss() * sg, vy: gauss() * sg, a: rng() * 6.28, w: (rng() - 0.5) * 2.4, r: radiusOf(key) * G.ms, st: 'whole', alpha: 1 }; }
      function countsDrawn(){ var s = cur(), ks = keysOf(s.rx), n = ks.map(function(){ return 0; }); P.forEach(function(m){ if(m.st !== 'gone' && m.st !== 'in' && m.st !== 'out') n[ks.indexOf(m.key)]++; }); return n; }
      function seedMols(){
        P = []; FL = []; EV = [];
        var s = cur(), ks = keysOf(s.rx), b = box(), d = drawnTarget(s);
        d.forEach(function(n, i){ for(var j = 0; j < n; j++) P.push(newMol(ks[i], lerp(b.x0 + 14, b.x1 - 14, rng()), lerp(b.y0 + 14, b.y1 - 14, rng()))); });
        // spread them out a little
        for(var it = 0; it < 30; it++) separate(1);
      }
      function separate(k){
        for(var i = 0; i < P.length; i++) for(var j = i + 1; j < P.length; j++){
          var a = P[i], c = P[j]; if(a.st !== 'whole' || c.st !== 'whole') continue;
          var dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = (a.r + c.r) * 0.92;
          if(d < m){ var push = (m - d) / 2 * k; a.x -= dx / d * push; a.y -= dy / d * push; c.x += dx / d * push; c.y += dy / d * push; }
        }
        var b = box(); P.forEach(function(m){ m.x = clamp(m.x, b.x0 + m.r * 0.7, b.x1 - m.r * 0.7); m.y = clamp(m.y, b.y0 + m.r * 0.7, b.y1 - m.r * 0.7); });
      }

      /* ---------------------------------------------------- the chemistry: exact amounts; drawn molecules follow */
      function nExact(s){ return s.B.map(function(b, i){ return b + s.rx.species[i].nu * s.X; }); }
      function concOf(n, V, rx){ return n.map(function(x){ return x * rx.per / V; }); }
      function bounds(s){ var lo = -Infinity, hi = Infinity; s.rx.species.forEach(function(x, i){ if(x.nu < 0) hi = Math.min(hi, Math.floor(s.B[i] / -x.nu)); else lo = Math.max(lo, -Math.floor(s.B[i] / x.nu)); }); return [lo, hi]; }
      function drawnTarget(s){ var bd = bounds(s), k = clamp(Math.round(s.X), bd[0], bd[1]); return s.B.map(function(b, i){ return b + s.rx.species[i].nu * k; }); }
      function Kof(s){ return E.Kc(s.rx, s.T); }
      var xeKey = '', xeVal = 0;
      function exactXe(s){ var k = s.rx.id + s.B.join(',') + '|' + s.V + '|' + s.T; if(k !== xeKey){ xeKey = k; xeVal = M.solveExtent(s.rx.species, concOf(s.B, s.V, s.rx), Kof(s)) * s.V / s.rx.per; } return xeVal; }
      function nearestStep(s){ var xe = exactXe(s), bd = bounds(s), a = clamp(Math.floor(xe), bd[0], bd[1]), b = clamp(Math.ceil(xe), bd[0], bd[1]); var q = function(k){ return Math.abs(Math.log(Qcounts(s, s.B.map(function(x, i){ return x + s.rx.species[i].nu * k; }), s.V) / Kof(s))); }; return q(a) <= q(b) ? a : b; }
      function Qcounts(s, n, V){ var sp = s.rx.species, c = concOf(n, V, s.rx); if(sp.some(function(x, i){ return x.nu < 0 && c[i] <= 0; })) return Infinity; if(sp.some(function(x, i){ return x.nu > 0 && c[i] <= 0; })) return 0; return E.Q(s.rx, c); }
      function advance(s, dt){
        // dt seconds of model time: the exact extent moves by the net rate (ApChemMath.eqk.step, never past K)
        var steps = Math.max(1, Math.ceil(dt / 0.02)), h = dt / steps;
        for(var i = 0; i < steps; i++){
          var c = concOf(nExact(s), s.V, s.rx), st = E.step(s.rx, c, s.T, s.cat && s.catA > 0.5, h);
          s.X += (st.c[0] - c[0]) / s.rx.species[0].nu * s.V / s.rx.per;
        }
        s.t += dt;
      }
      function rebase(s){ var d = countsDrawn(); s.B = d; s.X = 0; }

      /* ---------------------------------------------------- reaction events, drawn where they happen */
      function idle(m){ return m.st === 'whole'; }
      function nearestOf(key, x, y, not){ var best = null, bd = 1e9; P.forEach(function(m){ if(m.key !== key || !idle(m) || m === not) return; var d = Math.hypot(m.x - x, m.y - y); if(d < bd){ bd = d; best = m; } }); return best; }
      function anyOf(key){ var l = P.filter(function(m){ return m.key === key && idle(m); }); return l.length ? l[Math.floor(rng() * l.length)] : null; }
      function launch(dir){
        // dir +1 forward, −1 reverse; returns false when the molecules it needs are not free
        var s = cur(), rx = s.rx, ins = [], outs = [];
        rx.species.forEach(function(x, i){ var n = Math.abs(x.nu), k = keysOf(rx)[i]; for(var j = 0; j < n; j++) (dir * x.nu < 0 ? ins : outs).push(k); });
        var use = [];
        if(ins.length === 1){ var a = anyOf(ins[0]); if(!a) return false; use = [a]; }
        else { var a0 = anyOf(ins[0]); if(!a0) return false; var a1 = nearestOf(ins[1], a0.x, a0.y, a0); if(!a1) return false; use = [a0, a1]; }
        var cx = use.reduce(function(t, m){ return t + m.x; }, 0) / use.length, cy = use.reduce(function(t, m){ return t + m.y; }, 0) / use.length;
        use.forEach(function(m){ m.st = 'react'; m.fx = m.x; m.fy = m.y; });
        EV.push({ dir: dir, ins: use, outKeys: outs, cx: cx, cy: cy, t0: now(), dur: K.reduced() ? 1 : 420, formed: false });
        return true;
      }
      function stepEvents(tn){
        for(var i = EV.length - 1; i >= 0; i--){
          var e = EV[i], u = clamp((tn - e.t0) / e.dur, 0, 1);
          if(!e.formed){
            var bb = box(); e.cy = clamp(e.cy, bb.y0 + 10, bb.y1 - 10); e.ins.forEach(function(m){ m.x = lerp(m.fx, e.cx, ease(Math.min(1, u * 2))); m.y = clamp(lerp(m.fy, e.cy, ease(Math.min(1, u * 2))), bb.y0 + m.r * 0.8, bb.y1 - m.r * 0.8); });
            if(u >= 0.5){
              e.formed = true;
              e.ins.forEach(function(m){ m.st = 'gone'; });
              var b = box();
              e.outs = e.outKeys.map(function(k, j){ var n = newMol(k, e.cx + (j - (e.outKeys.length - 1) / 2) * 12 * G.ms, e.cy); if(e.outKeys.length > 1){ var d = j ? 1 : -1; n.vx = Math.abs(n.vx) * d + d * 0.05 * G.vw; } n.x = clamp(n.x, b.x0 + n.r * 0.8, b.x1 - n.r * 0.8); n.y = clamp(n.y, b.y0 + n.r * 0.8, b.y1 - n.r * 0.8); return n; });
              e.outs.forEach(function(n){ P.push(n); });
              FL.push({ x: e.cx, y: e.cy, t0: tn });
            }
          }
          if(u >= 1){ EV.splice(i, 1); }
        }
        P = P.filter(function(m){ return m.st !== 'gone'; });
      }
      function drawnExtent(s){ var d = countsDrawn(); return (d[0] - s.B[0]) / s.rx.species[0].nu; }
      var lastLaunch = 0;
      function syncEvents(tn){
        var s = cur(), bd = bounds(s), target = clamp(E.drawTarget(clamp(s.X, bd[0], bd[1]), exactXe(s), nearestStep(s)), bd[0], bd[1]), pend = EV.reduce(function(a, e){ return a + (e.formed ? 0 : e.dir); }, 0);
        var k = drawnExtent(s) + pend;
        if(k !== target && tn - lastLaunch > (K.reduced() ? 0 : 110)){ if(launch(target > k ? 1 : -1)) lastLaunch = tn; }
      }
      /* Dynamic equilibrium on the Rate tab: forward and reverse events in pairs (each owed by the other), at a pace
         that grows with the real total rate (not to scale; "?" says so). */
      var owe = 0, nextEx = 0;
      function exchange(tn){
        var s = cur();
        if(S.tab !== 'rate' || Math.abs(s.X - Math.round(s.X)) > 0.02 && Math.abs(s.X - exactXe(s)) > 0.3) return;
        if(tn < nextEx || EV.length) return;
        var r = E.rates(s.rx, concOf(nExact(s), s.V, s.rx), s.T, s.catA > 0.5), ref = E.rates(s.rx, concOf(s.rx.counts, 1, s.rx), s.rx.T[2], false);
        var pace = clamp(0.9 * Math.pow((r.f + r.r) / (ref.f + ref.r), 0.5), 0.15, 7);
        var dir = owe > 0 ? -1 : owe < 0 ? 1 : (rng() < 0.5 ? 1 : -1);
        if(launch(dir)){ owe += dir; }
        nextEx = tn + (K.reduced() ? 2000 : 1000 / pace) * (0.6 + 0.8 * rng());
      }

      /* ---------------------------------------------------- the frame loop */
      var raf = 0, lastT = 0, run = true;
      function kick(){ if(!raf && run) { lastT = now(); raf = requestAnimationFrame(frame); } }
      function frame(){
        raf = 0;
        if(!G || S.mode !== 'explore' || !run || S.swapping) return;
        var tn = now(), dt = Math.min(0.05, (tn - lastT) / 1000); lastT = tn;
        var s = cur();
        // the piston glides to its setting; the catalyst gauze slides in or out
        s.Vd = Math.abs(s.Vd - s.V) < 0.002 || K.reduced() ? s.V : lerp(s.Vd, s.V, Math.min(1, dt * 7));
        s.catA = K.reduced() ? (s.cat ? 1 : 0) : clamp(s.catA + (s.cat ? dt : -dt) * 3, 0, 1);
        advance(s, dt);
        syncEvents(tn); exchange(tn); stepEvents(tn);
        move(dt);
        // the history the graph draws: the drawn counts every 0.1 s of model time
        var d = countsDrawn();
        if(!s.hist.length || s.t - s.hist[s.hist.length - 1][0] >= 0.1) { s.hist.push([s.t].concat(concOf(d, s.Vd, s.rx))); if(s.hist.length > 700) s.hist.splice(0, s.hist.length - 700); }
        paintCanvas(tn);
        paintLive();
        raf = requestAnimationFrame(frame);
      }
      function move(dt){
        var b = box(), s = cur();
        P.forEach(function(m){
          if(m.st !== 'whole') return;
          var sg = sigma(m.key) * G.vw, sp = Math.hypot(m.vx, m.vy);
          // a weak thermostat keeps the speeds at this temperature
          var want = sg * 1.41; if(sp > 0) { var f = 1 + (want / sp - 1) * Math.min(1, dt * 1.5); m.vx *= f; m.vy *= f; }
          m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.w * dt;
          if(m.x < b.x0 + m.r * 0.8){ m.x = b.x0 + m.r * 0.8; m.vx = Math.abs(m.vx); }
          if(m.x > b.x1 - m.r * 0.8){ m.x = b.x1 - m.r * 0.8; m.vx = -Math.abs(m.vx); }
          if(m.y < b.y0 + m.r * 0.8){ m.y = b.y0 + m.r * 0.8; m.vy = Math.abs(m.vy) + (s.Vd > s.V ? 0.4 * G.vw * (s.Vd - s.V) : 0); }
          if(m.y > b.y1 - m.r * 0.8){ m.y = b.y1 - m.r * 0.8; m.vy = -Math.abs(m.vy); }
        });
        // elastic collisions (equal masses would swap; real masses: the 1-D exchange along the line of centres)
        for(var i = 0; i < P.length; i++) for(var j = i + 1; j < P.length; j++){
          var a = P[i], c = P[j]; if(a.st !== 'whole' || c.st !== 'whole') continue;
          var dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy, m = (a.r + c.r) * 0.8;
          if(d2 > m * m || d2 < 1e-6) continue;
          var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, va = a.vx * nx + a.vy * ny, vc = c.vx * nx + c.vy * ny;
          if(va - vc <= 0) { var o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; c.x += nx * o; c.y += ny * o; continue; }
          var ma = MASS[a.key], mc = MASS[c.key], na = (va * (ma - mc) + 2 * mc * vc) / (ma + mc), nc = (vc * (mc - ma) + 2 * ma * va) / (ma + mc);
          a.vx += (na - va) * nx; a.vy += (na - va) * ny; c.vx += (nc - vc) * nx; c.vy += (nc - vc) * ny;
        }
        // walls last: nothing ends a frame outside the gas
        P.forEach(function(m){ if(m.st !== 'whole') return; m.x = clamp(m.x, b.x0 + m.r * 0.8, b.x1 - m.r * 0.8); m.y = clamp(m.y, b.y0 + m.r * 0.8, Math.max(b.y0 + m.r * 0.8, b.y1 - m.r * 0.8)); });
      }
      function paintCanvas(tn){
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        var cr = G.cvR;
        c2d.setTransform(dpr, 0, 0, dpr, -cr[0] * dpr, -cr[1] * dpr);
        c2d.clearRect(cr[0], cr[1], cr[2], cr[3]);
        var b = box();
        c2d.save(); c2d.beginPath(); c2d.rect(G.vx0 + 2, b.y0 - 6, G.vw - 4, G.vy1 - b.y0 + 6); c2d.clip();
        P.forEach(function(m){
          var sp = sprite(m.key, G.ms);
          c2d.save(); c2d.translate(m.x, m.y); c2d.rotate(m.a); c2d.globalAlpha = m.alpha; c2d.drawImage(sp.c, -sp.r, -sp.r, sp.r * 2, sp.r * 2); c2d.restore();
        });
        // flashes where molecules react
        for(var i = FL.length - 1; i >= 0; i--){
          var f = FL[i], u = (tn - f.t0) / 380;
          if(u >= 1 || K.reduced() && u > 0.3){ FL.splice(i, 1); continue; }
          c2d.beginPath(); c2d.arc(f.x, f.y, (10 + 18 * u) * G.ms, 0, 2 * Math.PI); c2d.fillStyle = 'rgba(255,214,90,' + (0.6 * (1 - u)).toFixed(3) + ')'; c2d.fill();
        }
        c2d.restore();
      }

      /* ---------------------------------------------------- the still scene */
      var L = {};
      function grads(){
        return '<defs><linearGradient id="ek2g-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ek2s-gl0"/><stop offset=".45" class="ek2s-gl1"/><stop offset="1" class="ek2s-gl0"/></linearGradient>' +
          '<linearGradient id="ek2g-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ek2s-w0"/><stop offset="1" class="ek2s-w1"/></linearGradient>' +
          '<linearGradient id="ek2g-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="ek2s-st0"/><stop offset=".5" class="ek2s-st1"/><stop offset="1" class="ek2s-st0"/></linearGradient></defs>';
      }
      function drawBack(){
        var g = G, W = g.W, H = g.H, h = ['<defs><linearGradient id="ek2g-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ek2s-wall0"/><stop offset="1" class="ek2s-wall1"/></linearGradient><linearGradient id="ek2g-bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ek2s-bn0"/><stop offset="1" class="ek2s-bn1"/></linearGradient></defs>'];
        h.push('<rect class="ek2-wall" x="0" y="0" width="' + W + '" height="' + g.benchY + '"/>'); h.push(window.LevlFx.art.lab(W, g.benchY, { win: 0.36, shelf: null }));
        var tl = [];
        for(var y = 46; y < g.benchY; y += 46) tl.push('M0 ' + y + 'H' + W);
        for(var r0 = 0, yy = 0; yy < g.benchY; yy += 46, r0++) for(var x = (r0 % 2) * 46; x < W; x += 92) tl.push('M' + x + ' ' + yy + 'V' + Math.min(g.benchY, yy + 46));
        h.push('<path class="ek2-grout" d="' + tl.join('') + '"/>');
        h.push('<rect class="ek2-bench" x="0" y="' + g.benchY + '" width="' + W + '" height="' + g.benchH + '"/><path class="ek2-benchedge" d="M0 ' + (g.benchY + 0.75) + 'H' + W + '"/>');
        var sh = g.sheet;
        h.push('<rect class="ek2-sheetsh" x="' + (sh.x + 3) + '" y="' + (sh.y + 4) + '" width="' + sh.w + '" height="' + sh.h + '" rx="6"/><rect class="ek2-sheet" x="' + sh.x + '" y="' + sh.y + '" width="' + sh.w + '" height="' + sh.h + '" rx="6"/>');
        back.setAttribute('viewBox', '0 0 ' + W + ' ' + H); back.setAttribute('width', W); back.setAttribute('height', H);
        h.push(grads().replace(/ek2g-/g, 'ek2b-') + backLive(g, S.tab === 'shift' && cur().rx.id === 'hi').replace(/url\(#ek2g-/g, 'url(#ek2b-'));
        back.innerHTML = h.join('');
      }
      // the parts behind the molecules (the canvas sits between the two svgs): heater, bath or furnace, the gas tint
      function backLive(g, furnace){
        var h = [];
        // the heater under the bath: a hot plate (bath) or the furnace's base
        h.push('<rect class="ek2-plate" x="' + (g.bathX0 - 4) + '" y="' + g.bathY1 + '" width="' + (g.bathX1 - g.bathX0 + 8) + '" height="' + g.plateH + '" rx="4"/><rect class="ek2-glowbar" x="' + (g.bathX0 + 10) + '" y="' + (g.bathY1 + 3) + '" width="' + (g.bathX1 - g.bathX0 - 20) + '" height="' + (g.plateH - 6) + '" rx="3"/>');
        if(furnace){
          h.push('<rect class="ek2-furn" x="' + g.bathX0 + '" y="' + g.bathY0 + '" width="' + (g.bathX1 - g.bathX0) + '" height="' + (g.bathY1 - g.bathY0) + '" rx="8"/><rect class="ek2-furnin" x="' + (g.bathX0 + 8) + '" y="' + (g.bathY0 + 8) + '" width="' + (g.bathX1 - g.bathX0 - 16) + '" height="' + (g.bathY1 - g.bathY0 - 12) + '" rx="5"/>');
          var coil = []; for(var yc = g.bathY0 + 18; yc < g.bathY1 - 8; yc += 12) coil.push('M' + (g.bathX0 + 12) + ' ' + yc + 'h4M' + (g.bathX1 - 16) + ' ' + yc + 'h4');
          h.push('<path class="ek2-coil" d="' + coil.join('') + '"/>');
        } else {
          h.push('<path class="ek2-water" d="M' + (g.bathX0 + 3) + ' ' + (g.bathY0 + 14) + 'V' + (g.bathY1 - 6) + 'Q' + (g.bathX0 + 3) + ' ' + (g.bathY1 - 2) + ' ' + (g.bathX0 + 8) + ' ' + (g.bathY1 - 2) + 'H' + (g.bathX1 - 8) + 'Q' + (g.bathX1 - 3) + ' ' + (g.bathY1 - 2) + ' ' + (g.bathX1 - 3) + ' ' + (g.bathY1 - 6) + 'V' + (g.bathY0 + 14) + 'Z"/>');
          h.push('<g class="ek2-ice"></g><g class="ek2-steam"></g>');
        }
        h.push('<rect class="ek2-gas" x="' + (g.vx0 + 2) + '" y="0" width="' + (g.vw - 4) + '" height="0"/>');
        return h.join('');
      }
      function drawFront(){
        var g = G, s = cur(), rx = s.rx, h = [grads()], furnace = S.tab === 'shift' && rx.id === 'hi';
        var g = G, s = cur(), rx = s.rx, h = [grads()], furnace = S.tab === 'shift' && rx.id === 'hi';
        // the cylinder: glass, gas tint (live), piston (live)
        h.push('<path class="ek2-glassbody" d="M' + g.vx0 + ' ' + g.vTop + 'V' + (g.vy1 + 2) + 'Q' + g.vx0 + ' ' + (g.vy1 + 8) + ' ' + (g.vx0 + 8) + ' ' + (g.vy1 + 8) + 'H' + (g.vx1 - 8) + 'Q' + g.vx1 + ' ' + (g.vy1 + 8) + ' ' + g.vx1 + ' ' + (g.vy1 + 2) + 'V' + g.vTop + '"/>');
        // the catalyst gauze (Rate tab): a platinum mesh on a wire, lowered into the gas
        h.push('<g class="ek2-gauze"><path class="ek2-gwire" d=""/><rect class="ek2-gmesh" x="0" y="0" width="0" height="0" rx="2"/><path class="ek2-ghatch" d=""/></g>');
        h.push('<g class="ek2-piston"><rect class="ek2-rod" x="' + (g.vx - 4) + '" y="0" width="8" height="0"/><rect class="ek2-pplate" x="' + (g.vx0 + 3) + '" y="0" width="' + (g.vw - 6) + '" height="10" rx="3"/><rect class="ek2-phandle" x="' + (g.vx - 22) + '" y="0" width="44" height="9" rx="4"/></g>');
        h.push('<path class="ek2-glassrim" d="M' + g.vx0 + ' ' + g.vTop + 'V' + (g.vy1 + 2) + 'Q' + g.vx0 + ' ' + (g.vy1 + 8) + ' ' + (g.vx0 + 8) + ' ' + (g.vy1 + 8) + 'H' + (g.vx1 - 8) + 'Q' + g.vx1 + ' ' + (g.vy1 + 8) + ' ' + g.vx1 + ' ' + (g.vy1 + 2) + 'V' + g.vTop + '"/><path class="ek2-lip" d="M' + (g.vx0 - 4) + ' ' + g.vTop + 'H' + (g.vx0 + 3) + 'M' + (g.vx1 - 3) + ' ' + g.vTop + 'H' + (g.vx1 + 4) + '"/>');
        h.push('<path class="ek2-shine" d="M' + (g.vx0 + 6) + ' ' + (g.vTop + 10) + 'V' + (g.vy1 - 10) + '"/>');
        // the bath's glass front (over the cylinder's lower part)
        if(!furnace) h.push('<path class="ek2-bathglass" d="M' + g.bathX0 + ' ' + g.bathY0 + 'V' + (g.bathY1 - 6) + 'Q' + g.bathX0 + ' ' + g.bathY1 + ' ' + (g.bathX0 + 6) + ' ' + g.bathY1 + 'H' + (g.bathX1 - 6) + 'Q' + g.bathX1 + ' ' + g.bathY1 + ' ' + g.bathX1 + ' ' + (g.bathY1 - 6) + 'V' + g.bathY0 + '"/>');
        // the thermometer
        h.push('<rect class="ek2-ttube" x="' + (g.tx - 6) + '" y="' + (g.tTop - 6) + '" width="12" height="' + (g.tBot - g.tTop + 4) + '" rx="6"/><circle class="ek2-tbulb" cx="' + g.tx + '" cy="' + g.tBot + '" r="10"/><rect class="ek2-tcol" x="' + (g.tx - 2.5) + '" y="0" width="5" height="0" rx="2.5"/>');
        var tk = []; for(var tt = Math.ceil(rx.T[0] / 10) * 10; tt <= rx.T[1]; tt += 10) tk.push('M' + (g.tx + 6) + ' ' + f1(tY(tt, rx)) + 'h' + (tt % 50 === 0 ? 7 : 4));
        h.push('<path class="ek2-tticks" d="' + tk.join('') + '"/>');
        if(S.tab === 'shift'){
          // the tanks of each gas, their +3 / −3 valves, and the tube to the cylinder
          var ks = keysOf(rx), nT = ks.length, tw = Math.min(34, (g.tankX1 - g.tankX0 - 8) / nT - 8);
          L.tanks = ks.map(function(k, i){ var cx = g.tankX0 + (i + 0.5) * (g.tankX1 - g.tankX0) / nT; return { k: k, cx: cx, w: tw, y0: g.tankTop, y1: g.benchY - 1 }; });
          var portY = g.bathY0 - 18;
          L.port = [g.vx1, portY + 26];
          h.push('<path class="ek2-tube" d="' + L.tanks.map(function(t){ return 'M' + f1(t.cx) + ' ' + t.y0 + 'V' + (portY - 6); }).join('') + 'M' + f1(L.tanks[0].cx) + ' ' + (portY - 6) + 'H' + f1(L.tanks[nT - 1].cx) + 'M' + f1(L.tanks[0].cx) + ' ' + (portY - 6) + 'H' + (g.vx1 + 14) + 'Q' + (g.vx1 + 6) + ' ' + (portY - 6) + ' ' + (g.vx1 + 6) + ' ' + portY + 'V' + (portY + 26) + 'H' + g.vx1 + '"/>');
          L.tanks.forEach(function(t){
            h.push('<rect class="ek2-tank is-' + t.k + '" x="' + f1(t.cx - t.w / 2) + '" y="' + t.y0 + '" width="' + f1(t.w) + '" height="' + (t.y1 - t.y0) + '" rx="' + f1(t.w / 2.4) + '"/><rect class="ek2-tankband is-' + t.k + '" x="' + f1(t.cx - t.w / 2) + '" y="' + (t.y0 + 12) + '" width="' + f1(t.w) + '" height="10"/><rect class="ek2-valve" x="' + f1(t.cx - 6) + '" y="' + (t.y0 - 8) + '" width="12" height="10" rx="2"/>');
            h.push('<text class="ek2-tlab" x="' + f1(t.cx) + '" y="' + (t.y1 - 12) + '" text-anchor="middle" font-size="' + g.f.lab + '">' + svgChem(plainName(t.k)) + '</text>');
          });
          // the Q dial on the wall
          h.push('<path class="ek2-gtube" d="M' + g.gx + ' ' + (g.gy + g.gr) + 'V' + (portY - 6) + '"/>');
          h.push('<circle class="ek2-dialrim" cx="' + g.gx + '" cy="' + g.gy + '" r="' + (g.gr + 5) + '"/><circle class="ek2-dial" cx="' + g.gx + '" cy="' + g.gy + '" r="' + g.gr + '"/>');
          var DR = dialRange(rx), dt = [];
          for(var e = Math.ceil(DR[0]); e <= DR[1]; e++){ if(g.gr < 56 && (e - Math.ceil(DR[0])) % 2) { var ab = angOf(Math.pow(10, e)), q1 = polar(ab, g.gr - 2), q2 = polar(ab, g.gr - 7); dt.push('<path class="ek2-dtick" d="M' + f1(q1[0]) + ' ' + f1(q1[1]) + 'L' + f1(q2[0]) + ' ' + f1(q2[1]) + '"/>'); continue; } var aa = angOf(Math.pow(10, e)), p1 = polar(aa, g.gr - 2), p2 = polar(aa, g.gr - 9), p3 = polar(aa, g.gr - 9 - g.f.dial * 1.1); dt.push('<path class="ek2-dtick" d="M' + f1(p1[0]) + ' ' + f1(p1[1]) + 'L' + f1(p2[0]) + ' ' + f1(p2[1]) + '"/><text class="ek2-dnum" x="' + f1(p3[0]) + '" y="' + f1(p3[1] + g.f.dial * 0.36) + '" text-anchor="middle" font-size="' + g.f.dial + '">' + decText(e) + '</text>'); }
          h.push(dt.join(''));
          h.push('<path class="ek2-knotch" d=""/><text class="ek2-klab" x="0" y="0" text-anchor="middle" font-size="' + (g.f.dial + 1) + '">K</text>');
          h.push('<g class="ek2-needle"><path d="M-3 0L0 ' + (-(g.gr - 12)) + 'L3 0Z"/><circle r="4.5"/></g><text class="ek2-qlab" x="' + g.gx + '" y="' + (g.gy + g.gr - 10) + '" text-anchor="middle" font-size="' + (g.f.dial + 1) + '">Q</text>');
        } else {
          L.tanks = null;
          // the catalyst holder beside the cylinder
          L.cat = { x: g.vx1 + 14, y: g.vTop - 8 };
        }
        // labels on the picture
        h.push('<text class="ek2-plab" x="0" y="0" font-size="' + g.f.lab + '"></text>');
        // the graph sheet's live parts
        h.push('<g class="ek2-graph"></g>');
        svg.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H); svg.setAttribute('width', g.W); svg.setAttribute('height', g.H);
        svg.innerHTML = h.join('');
        L.gas = back.querySelector('.ek2-gas'); L.rod = svg.querySelector('.ek2-rod'); L.pplate = svg.querySelector('.ek2-pplate'); L.phandle = svg.querySelector('.ek2-phandle');
        L.tcol = svg.querySelector('.ek2-tcol'); L.glow = back.querySelector('.ek2-glowbar'); L.ice = back.querySelector('.ek2-ice'); L.steam = back.querySelector('.ek2-steam');
        L.needle = svg.querySelector('.ek2-needle'); L.knotch = svg.querySelector('.ek2-knotch'); L.klab = svg.querySelector('.ek2-klab');
        L.graph = svg.querySelector('.ek2-graph'); L.plab = svg.querySelector('.ek2-plab');
        L.gauze = svg.querySelector('.ek2-gauze'); L.coil = back.querySelector('.ek2-coil'); L.furnin = back.querySelector('.ek2-furnin');
        drawGraphStatic();
      }
      function plainName(k){ return { N2O4: 'N₂O₄', NO2: 'NO₂', H2: 'H₂', I2: 'I₂', HI: 'HI' }[k]; }
      function decText(e){ return e >= 0 ? String(Math.pow(10, e)) : '0.' + '0'.repeat(-e - 1) + '1'; }
      function dialRange(rx){ return rx.id === 'n2o4' ? [-3.3, 0.6] : [0.4, 3.3]; }
      function angOf(q){ var R = dialRange(cur().rx), l = clamp(Math.log10(Math.max(q, 1e-30)), R[0], R[1]); return lerp(-115, 115, (l - R[0]) / (R[1] - R[0])) * Math.PI / 180; }
      function polar(a, r){ return [G.gx + Math.sin(a) * r, G.gy - Math.cos(a) * r]; }

      /* ---------------------------------------------------- the graph sheet */
      var SPC = { N2O4: 'n2o4', NO2: 'no2', H2: 'h2', I2: 'i2', HI: 'hi' };
      function drawGraphStatic(){
        var g = G, h = [], s = cur();
        if(S.tab === 'shift'){
          h.push('<path class="ek2-axis" d="M' + g.gx0 + ' ' + g.gy0 + 'V' + g.gy1 + 'H' + g.gx1 + '"/>');
          h.push('<text class="ek2-axl" x="' + g.gx0 + '" y="' + (g.gy0 - 12) + '" font-size="' + g.f.lab + '">Concentration (M)</text>');
          h.push('<text class="ek2-axl" x="' + ((g.gx0 + g.gx1) / 2) + '" y="' + (g.gy1 + g.f.tick + 22) + '" text-anchor="middle" font-size="' + g.f.lab + '">Time</text>');
          // the marks and end labels are made once and then moved (attributes and text only): adding and removing
          // elements every tenth of a second made the page re-measure itself (perf, review 2026-12-22)
          var mk = []; for(var mi = 0; mi < 20; mi++) mk.push('<path class="ek2-mark" d=""/>');
          h.push('<g class="ek2-gy"></g><g class="ek2-marks">' + mk.join('') + '</g>' + keysOf(s.rx).map(function(k){ return '<polyline class="ek2-line is-' + SPC[k] + '" points=""/>'; }).join('') +
            '<g class="ek2-ends">' + keysOf(s.rx).map(function(k){ return '<text class="ek2-end is-' + SPC[k] + '" data-k="' + k + '" x="' + (g.gx1 + 6) + '" y="-99" font-size="' + g.f.tag + '">' + svgChem(plainName(k)) + ' <tspan class="ek2-endv">0</tspan></text>'; }).join('') + '</g>');
        } else {
          // Energy distribution: the bulk on the left, an axis break, the tail past Ea magnified on the right
          var mid = g.gx0 + (g.gx1 - g.gx0) * 0.52;
          g.e0x0 = g.gx0; g.e0x1 = mid - 14; g.e1x0 = mid + 14; g.e1x1 = g.gx1 + 50;
          h.push('<path class="ek2-axis" d="M' + g.gx0 + ' ' + g.gy0 + 'V' + g.gy1 + 'H' + g.e0x1 + 'M' + g.e1x0 + ' ' + g.gy1 + 'H' + g.e1x1 + '"/><path class="ek2-brk" d="M' + (g.e0x1 - 4) + ' ' + (g.gy1 + 6) + 'l8 -12M' + (g.e1x0 - 4) + ' ' + (g.gy1 + 6) + 'l8 -12"/>');
          h.push('<text class="ek2-axl" x="' + g.gx0 + '" y="' + (g.gy0 - 12) + '" font-size="' + g.f.lab + '">Molecules</text>');
          h.push('<text class="ek2-axl" x="' + ((g.gx0 + g.e1x1) / 2) + '" y="' + (g.gy1 + g.f.tick + 28) + '" text-anchor="middle" font-size="' + g.f.lab + '">Energy (kJ/mol)</text>');
          var tk = [];
          [0, 10, 20].forEach(function(v){ var x = exA(v); tk.push('<text class="ek2-tick" x="' + f1(x) + '" y="' + (g.gy1 + g.f.tick + 6) + '" text-anchor="middle" font-size="' + g.f.tick + '">' + v + '</text>'); });
          [60, 70].forEach(function(v){ var x = exB(v); tk.push('<text class="ek2-tick" x="' + f1(x) + '" y="' + (g.gy1 + g.f.tick + 6) + '" text-anchor="middle" font-size="' + g.f.tick + '">' + v + '</text>'); });
          h.push(tk.join(''));
          h.push('<clipPath id="ek2c-tail"><rect x="' + g.e1x0 + '" y="' + (g.gy0 - 2) + '" width="' + (g.e1x1 - g.e1x0) + '" height="' + (g.gy1 - g.gy0 + 3) + '"/></clipPath><path class="ek2-mb" d=""/><g clip-path="url(#ek2c-tail)"><path class="ek2-tailfill" d=""/><path class="ek2-tail" d=""/></g><path class="ek2-ea is-0" d=""/><path class="ek2-ea is-c" d=""/>');
          h.push('<text class="ek2-eal is-0" font-size="' + g.f.tag + '"></text><text class="ek2-eal is-c" font-size="' + g.f.tag + '"></text><text class="ek2-mag" font-size="' + g.f.tag + '"></text><text class="ek2-tnow" font-size="' + g.f.tag + '"></text>');
        }
        L.graph.innerHTML = h.join(''); graphKey = ''; L.ends = null; L.marks = null;
      }
      var E0 = [0, 24], E1 = [57, 75];
      function exA(v){ return lerp(G.e0x0 + 4, G.e0x1 - 6, (v - E0[0]) / (E0[1] - E0[0])); }
      function exB(v){ return lerp(G.e1x0 + 6, G.e1x1 - 4, (v - E1[0]) / (E1[1] - E1[0])); }
      function niceMax(v){ var e = Math.pow(10, Math.floor(Math.log10(v))), m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; }
      var yMax = 0;
      var graphKey = '';
      function paintGraph(){
        var g = G, s = cur();
        if(S.tab === 'shift'){
          var gk = s.hist.length + '|' + (s.hist.length ? s.hist[s.hist.length - 1].join(',') : '') + '|' + s.marks.length + '|' + g.W;
          if(gk === graphKey) return; graphKey = gk;
          var hs = s.hist, win = 30, tEnd = Math.max(win, s.t), t0 = tEnd - win, ks = keysOf(s.rx);
          var mx = 0; hs.forEach(function(r){ for(var i = 1; i < r.length; i++) mx = Math.max(mx, r[i]); });
          var want = niceMax(Math.max(0.05, mx * 1.15));
          if(want !== yMax){ yMax = want; var gy = L.graph.querySelector('.ek2-gy'), tk = [];
            [0, yMax / 2, yMax].forEach(function(v){ var y = g.gy1 - v / yMax * (g.gy1 - g.gy0); tk.push('<path class="ek2-grid" d="M' + g.gx0 + ' ' + f1(y) + 'H' + g.gx1 + '"/><text class="ek2-tick" x="' + (g.gx0 - 7) + '" y="' + f1(y + g.f.tick * 0.36) + '" text-anchor="end" font-size="' + g.f.tick + '">' + M.fmt(v, 2).replace(/^0$/, '0') + '</text>'); });
            gy.innerHTML = tk.join(''); }
          var X = function(t){ return g.gx0 + (t - t0) / win * (g.gx1 - g.gx0); }, Y = function(c){ return g.gy1 - clamp(c / yMax, 0, 1) * (g.gy1 - g.gy0); };
          var lines = L.graph.querySelectorAll('.ek2-line'), ends = [];
          ks.forEach(function(k, i){
            var pts = [], prev = null;
            hs.forEach(function(r){ if(r[0] < t0 - 0.1) return; var x = X(Math.max(t0, r[0])), y = Y(r[i + 1]); if(prev != null && Math.abs(prev - y) > 0.01) pts.push(f1(x) + ',' + f1(prev)); pts.push(f1(x) + ',' + f1(y)); prev = y; });
            lines[i].setAttribute('points', pts.join(' '));
            var last = hs[hs.length - 1]; if(last) ends.push({ k: k, y: Y(last[i + 1]), v: last[i + 1] });
          });
          // end labels, pushed apart so none is closer than 4 px
          var fs = g.f.tag, gap = Math.round(fs * 1.6 + 6); ends.sort(function(a, b){ return a.y - b.y; });
          for(var i = 1; i < ends.length; i++) if(ends[i].y - ends[i - 1].y < gap) ends[i].y = ends[i - 1].y + gap;
          var over = ends.length ? ends[ends.length - 1].y - (g.gy1 + 2) : 0; if(over > 0) ends.forEach(function(e){ e.y -= over; });
          for(i = ends.length - 2; i >= 0; i--) if(ends[i + 1].y - ends[i].y < gap) ends[i].y = ends[i + 1].y - gap;
          if(!L.ends) L.ends = Array.prototype.slice.call(L.graph.querySelectorAll('.ek2-end'));
          ends.forEach(function(e){ var el = L.ends.filter(function(x){ return x.getAttribute('data-k') === e.k; })[0]; if(!el) return; sa(el, 'y', f1(e.y + fs * 0.36)); var tv = el.querySelector('.ek2-endv'), v = M.fmt(e.v, 2); if(tv.firstChild.nodeValue !== v) tv.firstChild.nodeValue = v; });
          if(!L.marks) L.marks = Array.prototype.slice.call(L.graph.querySelectorAll('.ek2-mark'));
          var mv = s.marks.filter(function(t){ return t >= t0; });
          L.marks.forEach(function(el, j){ sa(el, 'd', j < mv.length ? 'M' + f1(X(mv[j])) + ' ' + g.gy0 + 'V' + g.gy1 : ''); });
        } else paintEnergy();
      }
      // the energy graph: shapes from ApChemMath.eqk.mb; the tail's factor fixed while dragging, rescaled on release
      function lensFor(s){ var d = E.mb(s.rx.Ea - (s.cat ? s.rx.catDrop : 0), s.T); return Math.pow(10, Math.floor(Math.log10(0.24 / Math.max(d, 1e-300)))); }
      function paintEnergy(){
        var g = G, s = cur(), Tn = s.T, rx = s.rx, Ea = rx.Ea, Eac = rx.Ea - rx.catDrop, catOn = s.catA > 0.5;
        if(!s.lens) s.lens = lensFor(s);
        var ek = Tn + '|' + s.catA + '|' + s.lens + '|' + g.W; if(ek === graphKey) return; graphKey = ek;
        var yTop = 0.26, Y = function(v){ return g.gy1 - clamp(v / yTop, 0, 1) * (g.gy1 - g.gy0); }, Yt = function(v){ return g.gy1 - Math.min(v / yTop, 1.2) * (g.gy1 - g.gy0); };
        var p = [], tp = [], tf = [];
        for(var e = E0[0]; e <= E0[1] + 1e-9; e += 0.25) p.push((e === E0[0] ? 'M' : 'L') + f1(exA(e)) + ' ' + f1(Y(E.mb(Math.max(e, 1e-4), Tn))));
        var EaNow = lerp(Ea, Eac, s.catA), mag = s.lens, clip = false;
        for(e = E1[0]; e <= E1[1] + 1e-9; e += 0.25){ var v = E.mb(e, Tn) * mag; if(v > yTop && e >= EaNow) clip = true; tp.push((e === E1[0] ? 'M' : 'L') + f1(exB(e)) + ' ' + f1(Yt(v))); }
        var fillPts = []; for(e = EaNow; e <= E1[1] + 1e-9; e += 0.25) fillPts.push(f1(exB(e)) + ' ' + f1(Yt(E.mb(e, Tn) * mag)));
        var q = function(sel){ return L.graph.querySelector(sel); };
        q('.ek2-mb').setAttribute('d', p.join(''));
        q('.ek2-tail').setAttribute('d', tp.join(''));
        q('.ek2-tailfill').setAttribute('d', 'M' + f1(exB(EaNow)) + ' ' + g.gy1 + 'L' + fillPts.join('L') + 'L' + f1(exB(E1[1])) + ' ' + g.gy1 + 'Z');
        var ea0 = q('.ek2-ea.is-0'), eac = q('.ek2-ea.is-c'), l0 = q('.ek2-eal.is-0'), lc = q('.ek2-eal.is-c');
        ea0.setAttribute('d', 'M' + f1(exB(Ea)) + ' ' + (g.gy0 + 6) + 'V' + g.gy1); ea0.classList.toggle('is-off', catOn); l0.classList.toggle('is-off', catOn);
        var fs = g.f.tag;
        l0.setAttribute('x', f1(exB(Ea) + 5)); l0.setAttribute('y', f1(g.gy0 + fs)); l0.innerHTML = 'E<tspan class="ek2-sub" dy="0.28em">a</tspan><tspan dy="-0.28em"> ' + Ea + '</tspan>';
        eac.setAttribute('d', s.catA > 0 ? 'M' + f1(exB(EaNow)) + ' ' + (g.gy0 + 6 + fs * 1.6) + 'V' + g.gy1 : ''); eac.style.opacity = s.catA;
        lc.setAttribute('text-anchor', 'end'); lc.setAttribute('x', f1(exB(EaNow) - 5)); lc.setAttribute('y', f1(g.gy0 + fs * 2.6)); lc.textContent = s.catA > 0 ? 'catalyst ' + Eac : ''; lc.style.opacity = s.catA;
        var mg = q('.ek2-mag'); mg.setAttribute('x', f1(g.e1x1 - 2)); mg.setAttribute('y', f1(g.gy0 + fs * 4.1)); mg.setAttribute('text-anchor', 'end');
        mg.innerHTML = 'tail × 10<tspan class="ek2-sup" dy="-0.45em">' + Math.round(Math.log10(mag)) + '</tspan><tspan dy="0.45em">' + (clip ? ' ↑' : '') + '</tspan>';
        var tnl = q('.ek2-tnow'); tnl.setAttribute('x', f1(exA(E.mb ? 3.5 : 3) + 8)); tnl.setAttribute('y', f1(Y(E.mb(Tn * 8.314 / 2000, Tn)) - 8)); tnl.textContent = Math.round(Tn) + ' K';
      }

      /* ---------------------------------------------------- the live picture */
      var shown = { Q: null, K: null, d: null };
      var needleA = null, needleTo = 0;
      function sa(el, k, v){ v = String(v); var c = el.__a || (el.__a = {}); if(c[k] !== v){ c[k] = v; el.setAttribute(k, v); } }
      function ss(el, k, v){ v = String(v); var c = el.__s || (el.__s = {}); if(c[k] !== v){ c[k] = v; el.style[k] = v; } }
      function paintLive(){
        var g = G, s = cur(), rx = s.rx, py = pistonY(s.Vd), d = countsDrawn();
        // piston and rod
        var hy = py - (g.wide ? 54 : 46);
        sa(L.pplate, 'y', f1(py - 10)); sa(L.rod, 'y', f1(hy)); sa(L.rod, 'height', f1(py - 10 - hy)); sa(L.phandle, 'y', f1(hy - 4));
        // gas tint from the drawn molecules of the colored gas and the drawn volume
        var cv0 = COLORV[rx.id], cc = d[cv0.i] * rx.per / s.Vd;
        sa(L.gas, 'y', f1(py)); sa(L.gas, 'height', f1(g.vy1 + 4 - py)); sa(L.gas, 'class', 'ek2-gas ' + cv0.cls); ss(L.gas, 'fillOpacity', clamp(cc / cv0.per * 0.5, 0, 0.6).toFixed(3));
        // thermometer, heater glow, ice and steam (or the furnace's coils)
        var ty = tY(s.T, rx), u = (s.T - rx.T[0]) / (rx.T[1] - rx.T[0]);
        sa(L.tcol, 'y', f1(ty)); sa(L.tcol, 'height', f1(g.tBot - ty));
        ss(L.glow, 'opacity', clamp((u - 0.25) * 1.4, 0, 1).toFixed(2));
        if(L.coil){ ss(L.coil, 'opacity', clamp(0.25 + u, 0, 1).toFixed(2)); if(L.furnin) ss(L.furnin, 'fillOpacity', (0.25 + 0.55 * u).toFixed(2)); }
        if(L.ice){ var ni = s.T <= 288 ? 3 : s.T <= 296 ? 1 : 0; if(L.ice.childNodes.length !== ni){ var ih = []; for(var i = 0; i < ni; i++){ var x = g.bathX0 + 20 + i * 22 + (i % 2) * 6; if(x > g.vx0 - 18 && x < g.vx1 + 4) x = g.vx1 + 8 + i * 14; ih.push('<rect class="ek2-cube" x="' + x + '" y="' + (g.bathY0 + 10 + (i % 2) * 4) + '" width="14" height="12" rx="3" transform="rotate(' + (i * 17 - 10) + ' ' + (x + 7) + ' ' + (g.bathY0 + 16) + ')"/>'); } L.ice.innerHTML = ih.join(''); } }
        if(L.steam){ var on = s.T >= 352; if(!!L.steam.childNodes.length !== on) L.steam.innerHTML = on ? '<path class="ek2-wisp" d="M' + (g.bathX0 + 30) + ' ' + (g.bathY0 + 4) + 'c-6 -10 6 -14 0 -26M' + (g.bathX1 - 26) + ' ' + (g.bathY0 + 4) + 'c6 -10 -6 -16 0 -28"/>' : ''; }
        // the catalyst gauze slides in (Rate tab)
        if(S.tab === 'rate' && L.gauze){
          var gw = g.vw * 0.46, gh = Math.min(42, (g.vy1 - py) * 0.3), gx = g.vx - gw / 2, gyIn = py + 18, gyOut = g.vTop - gh - 30, gy = lerp(gyOut, gyIn, ease(s.catA));
          sa(L.gauze.querySelector('.ek2-gwire'), 'd', 'M' + f1(g.vx + gw / 2 - 6) + ' ' + f1(gy) + 'V' + f1(Math.min(gy, g.vTop) - 26) + 'H' + f1(g.vx1 + 26));
          var mesh = L.gauze.querySelector('.ek2-gmesh'); sa(mesh, 'x', f1(gx)); sa(mesh, 'y', f1(gy)); sa(mesh, 'width', f1(gw)); sa(mesh, 'height', f1(gh));
          var hp = []; for(var hx = 6; hx < gw; hx += 6) hp.push('M' + f1(gx + hx) + ' ' + f1(gy + 1) + 'v' + f1(gh - 2)); for(var hy2 = 6; hy2 < gh; hy2 += 6) hp.push('M' + f1(gx + 1) + ' ' + f1(gy + hy2) + 'h' + f1(gw - 2));
          sa(L.gauze.querySelector('.ek2-ghatch'), 'd', hp.join(''));
          ss(L.gauze, 'display', s.catA > 0.001 || s.cat ? '' : 'none');
        } else if(L.gauze) ss(L.gauze, 'display', 'none');
        // the dial: K's notch from the thermometer, Q's needle from the drawn molecules and the drawn volume
        if(S.tab === 'shift'){
          var Kn = Kof(s), Qn = Qcounts(s, d, s.Vd), ak = angOf(Kn), p1 = polar(ak, g.gr + 1), p2 = polar(ak, g.gr - 12), pl = polar(ak, g.gr + 5 + g.f.dial * 0.9);
          sa(L.knotch, 'd', 'M' + f1(p1[0]) + ' ' + f1(p1[1]) + 'L' + f1(p2[0]) + ' ' + f1(p2[1]));
          sa(L.klab, 'x', f1(pl[0])); sa(L.klab, 'y', f1(pl[1] + g.f.dial * 0.36));
          needleTo = angOf(Qn); if(needleA == null || K.reduced()) needleA = needleTo; else needleA = lerp(needleA, needleTo, 0.25);
          sa(L.needle, 'transform', 'translate(' + g.gx + ' ' + g.gy + ') rotate(' + f1(needleA * 180 / Math.PI) + ')');
          shown.Q = Qn; shown.K = Kn;
        }
        shown.d = d;
        if(taps.length) enableTaps();
        paintGraph();
        paintCause();
        settledCheck();
      }

      /* ---------------------------------------------------- the cause line */
      var takeT = null;
      function qtxt(q){ return !isFinite(q) ? '∞' : M.fmt(q, 3); }
      // the drawn extent against the nearest whole-molecule step: 'at' as soon as the drawing is there (even while the
      // last event's flash runs), else the way it is moving; never a direction the mixture is not moving in
      // (while the piston still glides, the drawn volume is not the set one: the way is then Q of the drawn mixture
      // against K, which the line prints, and never "at")
      function verdict(s){ var k = drawnExtent(s), ne = nearestStep(s), w = E.shiftWord(k, ne);
        // and if that differs from the way the mixture will go once the piston stops, no way is named yet: 'wait')
        if(Math.abs(s.Vd - s.V) > 0.003){ var q = Qcounts(s, countsDrawn(), s.Vd), kk = Kof(s), wq = q < kk ? 'f' : 'r'; w = wq === w ? wq : 'wait'; }
        return { at: w === 'at', w: w, ne: ne, k: k }; }
      function paintCause(){
        var s = cur(), rx = s.rx, ch = s.last, ks = keysOf(rx);
        if(cause.el.classList.contains('is-take') && S.lastTake === s) return;
        if(S.tab === 'rate'){ paintRateCause(s); return; }
        var Kn = shown.K, Qn = shown.Q, v = verdict(s), endo = rx.dH > 0;
        var prod = plainName(ks[ks.length - 1]), reac = rx.id === 'n2o4' ? 'N₂O₄' : 'H₂ and I₂';
        var close6 = Math.abs(Qn / Kn - 1) <= 0.06, nq = G.phone ? 2 : 3, qtxt = function(q){ return !isFinite(q) ? '∞' : M.fmt(q, nq); };
        var fwd = v.w === 'f';
        var cmp = function(){ return v.w === 'wait' ? { t: 'Q ' + qtxt(Qn) + ' · K ' + qtxt(Kn), role: 'q' } : v.at ? { t: 'Q ' + qtxt(Qn) + (close6 ? ' ≈ K ' : ', K ') + qtxt(Kn), role: 'eq' } : fwd ? { t: 'Q ' + qtxt(Qn) + ' < K ' + qtxt(Kn), role: 'q' } : { t: 'Q ' + qtxt(Qn) + ' > K ' + qtxt(Kn), role: 'q' }; };
        var go = function(){ return v.w === 'wait' ? { t: s.Vd > s.V ? 'squeezing' : 'expanding', role: 'q' } : v.at ? { t: close6 ? 'at equilibrium' : 'nearest whole molecule', role: 'eq' } : fwd ? { t: 'forward: more ' + prod, role: 'dir' } : { t: 'back: more ' + (rx.id === 'n2o4' ? 'N₂O₄' : 'H₂, I₂'), role: 'dir' }; };
        // a change that moves Q but not by a whole molecule's worth: the way it would go, and that it is under one molecule
        var under = function(){ return close6 ? { t: 'at equilibrium', role: 'eq' } : { t: (Qn < Kn ? 'forward' : 'back') + ' by less than 1 molecule', role: 'eq' }; };
        var cmpU = function(){ return close6 ? cmp() : { t: 'Q ' + qtxt(Qn) + (Qn < Kn ? ' < K ' : ' > K ') + qtxt(Kn), role: 'eq' }; };
        var parts;
        var settledCut = function(p){ return v.at && G.phone ? [p[0], p[1], cmp()] : p; };
        var underCut = function(p){ return G.phone ? [p[0], p[1], p[3]] : p; };
        if(!ch){ parts = [{ t: Math.round(s.T) + ' K, ' + fx(s.Vd, 2) + ' L', role: 't' }, cmp(), go()]; }
        else if(ch.type === 'T'){
          var up = s.T > ch.from, Kup = up === endo, moved = v.k !== ch.k0;
          var kp = { t: (endo ? 'endothermic' : 'exothermic') + ': K ' + (Kup ? 'up' : 'down'), role: 'k' };
          if(v.at && !moved) parts = [{ t: Math.round(s.T) + ' K', role: 't' }, kp, { t: 'K ' + qtxt(ch.K0) + ' → ' + qtxt(Kn), role: 'k' }, { t: 'shift under 1 molecule', role: 'eq' }];
          else parts = settledCut([{ t: Math.round(s.T) + ' K', role: 't' }, kp, cmp(), go()]);
        } else if(ch.type === 'V'){
          var dn = E.dn(rx), sq = s.V < ch.from;
          if(dn === 0) parts = [{ t: (sq ? 'squeezed' : 'expanded') + ' to ' + fx(s.Vd, 2) + ' L', role: 't' }, { t: '2 molecules each side', role: 'q' }, { t: 'Q unchanged', role: 'eq' }, { t: 'no shift', role: 'eq' }];
          else if(v.at && v.k === ch.k0 && Math.abs(s.Vd - s.V) < 0.003) parts = underCut([{ t: (sq ? 'squeezed' : 'expanded') + ' to ' + fx(s.Vd, 2) + ' L', role: 't' }, { t: 'Q ' + (sq ? 'up' : 'down'), role: 'q' }, cmpU(), under()]);
          else parts = settledCut([{ t: (sq ? 'squeezed' : 'expanded') + ' to ' + fx(s.Vd, 2) + ' L', role: 't' }, { t: 'Q ' + (sq ? 'up' : 'down'), role: 'q' }, cmp(), go()]);
        } else {
          var gasT = { t: (ch.n > 0 ? '+' : '−') + Math.abs(ch.n) + ' ' + plainName(ch.k), role: 't' }, qT = { t: 'Q ' + (ch.qUp ? 'up' : 'down'), role: 'q' };
          parts = v.at && v.k === ch.k0 ? underCut([gasT, qT, cmpU(), under()]) : settledCut([gasT, qT, cmp(), go()]);
        }
        setCause(parts);
      }
      function shareTxt(v){ return M.fmt(v, 2); }
      function paintRateCause(s){
        var rx = s.rx, Ea = rx.Ea - (s.cat ? rx.catDrop : 0), sh = E.mbAbove(Ea, s.T), ch = s.last, parts;
        if(!ch) parts = [{ t: Math.round(s.T) + ' K', role: 't' }, { t: 'past E\u2090: ' + shareTxt(sh), role: 'share' }, { t: 'these can react', role: 'dir' }];
        else if(ch.type === 'cat'){
          var f = E.mbAbove(rx.Ea - rx.catDrop, s.T) / E.mbAbove(rx.Ea, s.T);
          parts = s.cat ? [{ t: 'catalyst in', role: 'cat' }, { t: 'E\u2090 ' + rx.Ea + ' → ' + (rx.Ea - rx.catDrop) + ' kJ/mol', role: 'cat' }, { t: 'past E\u2090 ×' + fx(f, 1), role: 'share' }, { t: 'faster both ways, same K', role: 'dir' }]
            : [{ t: 'catalyst out', role: 'cat' }, { t: 'E\u2090 back to ' + rx.Ea + ' kJ/mol', role: 'cat' }, { t: 'past E\u2090 ÷' + fx(f, 1), role: 'share' }, { t: 'slower both ways, same K', role: 'dir' }];
        } else {
          var r = sh / E.mbAbove(Ea, ch.from), up = s.T > ch.from;
          parts = Math.abs(s.T - ch.from) < 0.5 ? [{ t: Math.round(s.T) + ' K', role: 't' }, { t: 'past E\u2090: ' + shareTxt(sh), role: 'share' }, { t: 'these can react', role: 'dir' }]
            : [{ t: (up ? 'hotter: ' : 'cooler: ') + Math.round(s.T) + ' K', role: 't' }, { t: 'past E\u2090 ' + (up ? '×' + fx(r, 1) : '÷' + fx(1 / r, 1)), role: 'share' }, { t: (up ? 'faster' : 'slower') + ' both ways', role: 'dir' }];
        }
        setCause(parts);
      }
      var lastCauseKey = '';
      function setCause(parts){ var key = parts.map(function(p){ return p.t; }).join('|'); if(key === lastCauseKey) return; lastCauseKey = key; cause.set(parts); say(cause.text()); }
      function settledCheck(){
        var s = cur();
        if(!s.last || S.took === s.last) return;
        var still = S.tab === 'rate' ? !s.dragging : (verdict(s).at && Math.abs(s.Vd - s.V) < 0.003 && !s.dragging);
        if(!still){ clearTimeout(takeT); takeT = null; return; }
        if(takeT) return;
        takeT = setTimeout(function(){ takeT = null; var s2 = cur(); if(s2 !== s || !s.last) return; S.took = s.last; S.lastTake = s; lastCauseKey = '';
          cause.take(S.tab === 'rate' ? 'Heat and a catalyst both speed up the forward and the reverse reaction; only heat changes K.' : 'Only temperature changes K; adding gas or squeezing changes Q, and the mixture reacts until Q = K.'); }, 1800);
      }
      function clearTake(){ S.lastTake = null; lastCauseKey = ''; clearTimeout(takeT); takeT = null; }

      /* ---------------------------------------------------- controls on the picture */
      var thermo = null, piston = null, taps = [], catTap = null;
      function makeControls(){
        Array.prototype.slice.call(layer.el.children).forEach(function(c){ if(!c.classList.contains('tk2-cue')) c.remove(); });
        var s = cur(), rx = s.rx;
        thermo = K.drag(layer, { key: 'apchem-ek-thermo', label: 'Temperature', min: rx.T[0], max: rx.T[1], step: rx.Tstep, value: s.T, track: [G.tx, tY(rx.T[0], rx), G.tx, tY(rx.T[1], rx)],
          valuetext: function(v){ return Math.round(v) + ' K'; }, tag: function(v){ return Math.round(v) + ' K'; }, tagSide: 'right', chip: false,
          onStart: function(){}, onInput: function(v){ hideCue(true); setT(v); }, onEnd: function(){ var s2 = cur(); s2.dragging = false; if(S.tab === 'rate'){ s2.lens = lensFor(s2); } kick(); tourDid('thermo'); } });
        thermo.el.classList.add('ek2-thermo');
        thermo.input.addEventListener('pointerdown', function(){ cur().dragging = true; });
        taps = []; piston = null; catTap = null;
        if(S.tab === 'shift'){
          piston = K.drag(layer, { key: 'apchem-ek-piston', label: 'Volume (piston)', min: rx.V[0], max: rx.V[1], step: 0.25, value: s.V, quiet: true, chip: false,
            track: [G.vx, pistonY(rx.V[0]) - (G.wide ? 58 : 50), G.vx, pistonY(rx.V[1]) - (G.wide ? 58 : 50)],
            valuetext: function(v){ return fx(v, 2) + ' L'; }, tag: function(v){ return fx(v, 2) + ' L'; }, tagSide: 'right',
            onInput: function(v){ hideCue(true); setV(v); }, onEnd: function(){ tourDid('piston'); } });
          piston.el.classList.add('ek2-piston-k');
          L.tanks.forEach(function(t){
            [3, -3].forEach(function(n, j){
              var bw = Math.max(32, t.w + 4), bh = 26, bx = t.cx - bw / 2, by = t.y0 - 44 - (n > 0 ? 30 : 0);
              var tp = K.tap(layer, { key: 'apchem-ek-tank', label: (n > 0 ? 'Add 3 ' : 'Remove 3 ') + plainName(t.k), box: [bx, by, bw, bh], chip: false, onClick: function(){ hideCue(true); addGas(t.k, n); tourDid('piston'); } });
              tp.el.classList.add('ek2-pill'); tp.el.innerHTML = '<span aria-hidden="true">' + (n > 0 ? '+3' : '−3') + '</span>';
              taps.push({ el: tp.el, k: t.k, n: n });
            });
          });
        } else {
          var cb = [G.vx1 + 10, G.vTop - 48, Math.max(96, measure('Remove catalyst', 13, 800) + 26), 30];
          if(cb[0] + cb[2] > G.LW - 6) cb[0] = G.LW - 6 - cb[2];
          catTap = K.tap(layer, { key: 'apchem-ek-cat', label: 'Catalyst', box: cb, pressed: s.cat, chip: false, onClick: function(){ hideCue(true); toggleCat(); tourDid('cat'); } });
          catTap.el.classList.add('ek2-catb'); catLabel();
        }
        enableTaps();
      }
      function catLabel(){ if(catTap) catTap.el.innerHTML = '<span>' + (cur().cat ? 'Remove catalyst' : 'Add catalyst') + '</span>'; }
      function enableTaps(){ var s = cur(), dd = countsDrawn(); taps.forEach(function(t){ var i = keysOf(s.rx).indexOf(t.k), d = dd[i]; var off = t.n < 0 ? d < 3 : d > 42; if(t.off !== off){ t.off = off; t.el.disabled = off; t.el.classList.toggle('is-off', off); } }); }
      function noteChange(s, ch){ ch.k0 = drawnExtent(s); s.last = ch; S.took = null; clearTake(); s.marks.push(s.t); if(s.marks.length > 20) s.marks.shift(); again.hidden = false; kick(); }
      function setT(v){
        var s = cur();
        if(!s.last || s.last.type !== 'T' || s.last.done) noteChange(s, { type: 'T', from: s.T, K0: Kof(s) });
        s.T = v; if(S.tab === 'rate') s.dragging = true; paintLive(); kick();
      }
      function setV(v){
        var s = cur();
        if(!s.last || s.last.type !== 'V') noteChange(s, { type: 'V', from: s.V });
        rebaseIfIdle(s); s.V = v; kick();
      }
      function rebaseIfIdle(s){ if(!EV.length) rebase(s); else { snapEvents(); rebase(s); } }
      function addGas(k, n){
        var s = cur(), i = keysOf(s.rx).indexOf(k), d = countsDrawn();
        if(n < 0 && d[i] < 3) return;
        snapEvents(); rebase(s);
        var q0 = Qcounts(s, countsDrawn(), s.Vd);
        noteChange(s, { type: 'amt', k: k, n: n });
        if(n > 0){ for(var j = 0; j < n; j++){ var m = newMol(k, G.vx1 - 12 - j * 6, G.vy1 - 18 - j * 8); m.vx = -Math.abs(m.vx) - 0.12 * G.vw; P.push(m); } }
        else { var gone = 0; P.slice().reverse().forEach(function(m){ if(gone < 3 && m.key === k && idle(m)){ m.st = 'gone'; gone++; } }); P = P.filter(function(m){ return m.st !== 'gone'; }); }
        s.B[i] += n;
        s.last.qUp = Qcounts(s, countsDrawn(), s.Vd) > q0;
        enableTaps(); paintLive(); kick();
      }
      function toggleCat(){ var s = cur(); s.cat = !s.cat; noteChange(s, { type: 'cat' }); s.lens = lensFor(s); catTap.pressed(s.cat); catLabel(); paintLive(); kick(); }
      function snapEvents(){ EV.forEach(function(e){ e.t0 = -1e9; }); stepEvents(now()); EV = []; FL = []; }

      /* ---------------------------------------------------- tabs, reactions, start over */
      function setTab(v){
        if(S.tab === v || S.swapping) return;
        snapEvents(); S.took = null; clearTake();
        chips.hidden = v !== 'shift'; head.purpose(PURPOSE[v]);
        fadeSwap(function(){ S.tab = v; yMax = 0; needleA = null; layoutNow(true); seedMols(); });
        refHtml();
      }
      function pickReaction(i){
        if(i === S.ri) return;
        snapEvents(); S.took = null; clearTake();
        chips.querySelectorAll('.ek2-chip').forEach(function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-i') === i)); });
        fadeSwap(function(){ S.ri = i; yMax = 0; needleA = null; layoutNow(true); seedMols(); });
        refHtml();
      }
      function startOver(){
        snapEvents();
        var key = S.tab === 'rate' ? 'rate' : SH[S.ri].id;
        ST[key] = fresh(ST[key].rx, ST[key].tab); S.took = null; clearTake(); again.hidden = true; needleA = null;
        fadeSwap(function(){ yMax = 0; layoutNow(true); seedMols(); });
      }
      function fadeSwap(fn){
        if(K.reduced() || !G){ fn(); paintLive(); kick(); return; }
        sceneBox.classList.add('is-fade'); S.swapping = true;
        setTimeout(function(){ S.swapping = false; fn(); paintLive(); sceneBox.classList.remove('is-fade'); kick(); refHtml(); }, 170);
      }

      /* ---------------------------------------------------- layout */
      function layoutNow(force){
        var r0 = sceneBox.getBoundingClientRect(), W = Math.round(r0.width);
        if(!W || (!force && W === lastW && G)){ if(cue.active()) cue.place(); return; }
        var old = G; lastW = W;
        G = geo(W);
        G.ms = clamp(G.vw / 210, 0.52, 0.9);
        sceneBox.style.height = G.H + 'px';
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        // the canvas covers only the cylinder (the molecules never leave it): a scene-wide canvas cost a full-size
        // texture upload every frame (perf, review 2026-12-22)
        var cx0 = Math.max(0, Math.floor(G.vx0 - 4)), cx1 = Math.min(W, Math.ceil(G.vx1 + 4)), cy0 = Math.max(0, Math.floor(G.vTop - 24)), cy1 = Math.min(G.H, Math.ceil(G.vy1 + 12));
        G.cvR = [cx0, cy0, cx1 - cx0, cy1 - cy0];
        cv.width = Math.round(G.cvR[2] * dpr); cv.height = Math.round(G.cvR[3] * dpr); cv.style.width = G.cvR[2] + 'px'; cv.style.height = G.cvR[3] + 'px'; cv.style.left = cx0 + 'px'; cv.style.top = cy0 + 'px';
        sceneBox.classList.toggle('is-narrow', !G.wide);
        readColors(); drawBack(); drawFront(); makeControls();
        if(old && P.length){ var sx = (G.vx1 - G.vx0) / (old.vx1 - old.vx0); P.forEach(function(m){ m.x = G.vx0 + (m.x - old.vx0) * sx; m.y = G.vy1 - (old.vy1 - m.y) * (G.hMax / old.hMax); m.r = radiusOf(m.key) * G.ms; }); separate(1); }
        else seedMols();
        paintCanvas(now()); paintLive();
        if(cue.active()) cue.place();
        kick();
      }

      /* ---------------------------------------------------- cue and tour */
      var cue = K.cue(layer, { key: 'apchem-ek-thermo', text: 'Drag to heat or cool', side: 'right', at: function(){ if(!G) return [0, 0]; var s = cur(); return [G.tx + 22, tY(s.T, s.rx) + 34]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
      function rectOf(x, y, w, h){ var r0 = svg.getBoundingClientRect(), k = r0.width / G.W; return { left: r0.left + x * k, top: r0.top + y * k, right: r0.left + (x + w) * k, bottom: r0.top + (y + h) * k, width: w * k, height: h * k }; }
      var tour = K.tour({ key: 'apchem-ek', label: 'Show me how', steps: [
        { id: 'thermo', text: 'Drag the thermometer to heat or cool the gas. Only temperature changes K.', target: function(){ return thermo ? thermo.el.querySelector('.tk2-knob') : sceneBox; } },
        { id: 'piston', text: 'Shift: squeeze with the piston, or add and remove gas at the tanks. These change Q, not K.', target: function(){ return S.tab === 'shift' && piston ? piston.el.querySelector('.tk2-knob') : catTap ? catTap.el : sceneBox; } },
        { id: 'read', text: 'Shift: the dial shows Q (needle) and K (notch); the molecules react until they meet. Rate: the shaded tail is the molecules with enough energy.', target: function(){ return G ? (S.tab === 'shift' ? rectOf(G.gx - G.gr - 6, G.gy - G.gr - 6, 2 * G.gr + 12, 2 * G.gr + 12) : rectOf(G.e1x0, G.gy0, G.e1x1 - G.e1x0, G.gy1 - G.gy0)) : sceneBox; } }],
        onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

      /* ---------------------------------------------------- "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec ek2-ref';
      function refHtml(){
        var s = cur(), rx = s.rx, n2 = SH[0], hi = SH[1], src = data.sources || {};
        var Ktab = function(r){ var rows = []; for(var t = r.T[0]; t <= r.T[1]; t += (r.T[1] - r.T[0]) / 3) rows.push('<tr><td>' + Math.round(t) + ' K</td><td>' + M.fmt(E.Kc(r, t), 3) + '</td></tr>'); return '<div class="table-wrap" tabindex="0" role="region" aria-label="K at each temperature"><table class="chem-data"><caption>' + esc(plainChem(M.eqHtml(r.species))) + ': K<sub>c</sub> at each temperature</caption><thead><tr><th scope="col">Temperature</th><th scope="col">K<sub>c</sub></th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'; };
        var rr = E.rates(RR, concOf(RR.counts, 1, RR), RR.T[2], false);
        ref.innerHTML = '<p class="ek2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>' +
          '<h3 class="ls-title-l">What is on the bench</h3><p>A sealed glass cylinder of gas with a piston. N₂O₄ ⇌ 2 NO₂ stands in a water bath on a hot plate (7 to 97 °C); H₂ + I₂ ⇌ 2 HI needs a furnace (387 to 507 °C). Drag the thermometer to set the temperature. On Shift, the piston handle sets the volume (0.50 to 2.00 L) and each gas tank\'s valve adds or removes 3 molecules. On Rate, "Add catalyst" lowers a platinum gauze into the gas.</p>' +
          '<h3 class="ls-title-l">Counting the molecules</h3><p>Each molecule drawn stands for 0.008 mol, so at 1.00 L it is 0.008 M; at another volume, concentration = count × 0.008 mol ÷ volume. Q on the dial and the lines on the graph are worked out from the molecules you see. The chemistry runs on exact amounts, and the drawing follows it one whole reaction at a time, so the needle settles as close to K as whole molecules allow ("Q ≈ K"). For H₂ + I₂ a few degrees change K by less than one molecule\'s worth, and the cause line says so.</p>' +
          '<h3 class="ls-title-l">Q, K and the dial</h3><p>K<sub>c</sub> = ' + plainChem(M.exprHtml(n2.species, false)) + ' for N₂O₄ and ' + plainChem(M.exprHtml(hi.species, false)) + ' for HI. Q is the same expression with the amounts right now. The dial is a log scale (each mark is ten times the last): the notch is K, the needle is Q. Q &lt; K: the net reaction runs forward. Q &gt; K: it runs in reverse. At Q = K both reactions still run, at equal rates.</p>' +
          '<ul class="ek2-list"><li><b>Heat or cool</b>: K changes, Q does not (yet). N₂O₄ → 2 NO₂ is endothermic (ΔH° = +57.2 kJ/mol), so heating raises K: more NO₂, a browner gas. H₂ + I₂ → 2 HI is exothermic (ΔH° = −9.5 kJ/mol), so heating lowers K a little.</li><li><b>Squeeze or expand</b>: every concentration changes by the same factor. For N₂O₄ (1 molecule ⇌ 2) Q changes, and squeezing shifts it toward N₂O₄, the side with fewer molecules. For HI there are 2 molecules on each side, so Q does not change and nothing shifts. The gas looks darker when squeezed: the same molecules in less space.</li><li><b>Add or remove a gas</b>: Q jumps; K stays; the mixture reacts back toward K.</li></ul>' +
          Ktab(n2) + Ktab(hi) +
          '<h3 class="ls-title-l">Rate: the energy graph</h3><p>The curve is the spread of the molecules\' kinetic energies at this temperature (Maxwell-Boltzmann). Only collisions with at least the activation energy, E<sub>a</sub>, react. For N₂O₄ → 2 NO₂, E<sub>a</sub> is far out, past the axis break, where too few molecules sit to see at the same scale, so the tail is drawn magnified (the factor is printed on it, and it is rescaled when you let go of the thermometer; "↑" means it runs off the top). The number in the cause line is the share of molecules past E<sub>a</sub>, the shaded area. Heating moves the curve to higher energies, so that share grows quickly; the reverse reaction (E<sub>a</sub> − ΔH° = ' + fx(RR.Ea - RR.dH, 1) + ' kJ/mol) speeds up too.</p>' +
          '<h3 class="ls-title-l">The catalyst</h3><p>The gauze gives a path with a lower activation energy (' + RR.Ea + ' → ' + (RR.Ea - RR.catDrop) + ' kJ/mol here, an illustrative drop). The same lower peak serves both directions, so the forward and reverse rates rise by the same factor: equilibrium is reached sooner, and K, Q and ΔH° do not change.</p>' +
          '<h3 class="ls-title-l">Time and the flashes</h3><p>Time is scaled so a shift takes seconds; how much faster it settles when hotter or with the catalyst follows the real Arrhenius factors. On Rate, a molecule flashes where a reaction happens, forward and reverse in pairs, so the counts stay put at equilibrium; there are more flashes when the rate is higher, though not to scale (the real rate at ' + RR.T[2] + ' K is about ' + M.fmt(rr.f, 2) + ' M/s each way here).</p>' +
          '<h3 class="ls-title-l">The constants</h3><ul class="ek2-list"><li>' + esc(src.n2o4 || '') + '</li><li>' + esc(src.hi || '') + '</li><li>' + esc(src.model || '') + '</li></ul>' +
          '<h3 class="ls-title-l">How Test yourself checks</h3>' + T.wrapTables(data.howItWorks) + '<p class="bt-small">' + esc(src.drill || '') + '</p>' +
          '<p class="bt-small">Notes: <a href="../notes/le-chatelier.html">Le Châtelier\'s principle</a> · <a href="../notes/collision-model.html">The collision model</a> · <a href="../notes/catalysis.html">Catalysis</a></p>';
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(startTour, 60); });

      /* ================================================== TEST YOURSELF: the drill, three kinds */
      var qz = document.createElement('div'); qz.className = 'bt-pane bt-pane-quiz ek2-quiz';
      app.appendChild(qz);
      quiz(qz, data, M);
      var drillStage = ctx.studio ? ctx.studio.root.querySelector('.ls-drill-stage') : null, drillDock = ctx.studio ? ctx.studio.root.querySelector('.ls-drill') : qz.querySelector('.cd-problem');
      if(ctx.studio){ var dab = ctx.studio.root.querySelector('.bt-about'); if(dab) dab.remove(); }
      function stopAll(){ snapEvents(); if(raf){ cancelAnimationFrame(raf); raf = 0; } }
      function shownMode(mode){
        S.mode = mode;
        tour.stop();
        stage.setAttribute('data-view', mode);
        if(mode !== 'explore'){ hideCue(false); clearTimeout(takeT); stopAll(); return; }
        setTimeout(function(){ layoutNow(); if(!tour.active()) cue.show(); if(cue.active()) cue.place(); kick(); }, 30);
      }
      ctx.kit2 = { stage: stage, ref: ref, onShow: shownMode,
        parts: [{ value: 'quiz', label: 'Problems', placed: true, stage: drillStage, dock: drillDock }],
        about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = '<p><b>Explore:</b> heat, squeeze or add gas to a sealed cylinder and watch its molecules react until Q = K again (Shift), and see why heat and a catalyst speed both directions (Rate).</p><p><b>Test yourself:</b></p>' + data.intro; return d; })()],
        start: function(){ try{ if(/[?&#]seed=\d+/.test(location.search + location.hash) || /^#quiz\b/.test(location.hash)) return { mode: 'quiz', part: 'quiz' }; }catch(e){} return null; } };
      refHtml();
      chips.hidden = false;
      if(!ctx.studio){ app.insertBefore(stage, app.firstChild); app.insertBefore(ref, stage.nextSibling); shownMode('explore'); }
      if(window.IntersectionObserver) new IntersectionObserver(function(es){ es.forEach(function(en){ run = en.isIntersecting; if(run && S.mode === 'explore') kick(); }); }).observe(sceneBox);
      document.addEventListener('visibilitychange', function(){ if(document.hidden){ run = false; } else { run = true; kick(); } });
      if(window.MutationObserver) new MutationObserver(function(){ if(G){ readColors(); paintCanvas(now()); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(G) layoutNow(true); });
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      else window.addEventListener('resize', function(){ layoutNow(); });
      // for the sweep and the frames check (scripts/tools-v2/chem-equilibrium-kinetics-sweep.mjs): the drawn state
      window.__ek2 = {
        G: function(){ return G; }, busy: function(){ var s = cur(); return EV.length > 0 || (S.tab === 'shift' && needleA != null && Math.abs(needleA - needleTo) > 0.01) || (S.tab === 'shift' && (!verdict(s).at || Math.abs(s.Vd - s.V) > 0.003)) || (S.tab === 'rate' && Math.abs(s.catA - (s.cat ? 1 : 0)) > 0.001); },
        state: function(){ var s = cur(); return { tab: S.tab, rx: s.rx.id, T: s.T, V: s.V, Vd: s.Vd, cat: s.cat, catA: s.catA, B: s.B.slice(), X: s.X, lens: s.lens, last: s.last && s.last.type }; },
        drawn: countsDrawn, shown: function(){ return { Q: shown.Q, K: shown.K, d: shown.d && shown.d.slice() }; },
        Q: function(){ var s = cur(); return Qcounts(s, countsDrawn(), s.Vd); }, K: function(){ return Kof(cur()); }, near: function(){ var s = cur(); return { k: drawnExtent(s), ne: nearestStep(s), xe: exactXe(s) }; },
        mols: function(){ return P.map(function(m){ return { key: m.key, st: m.st, x: m.x, y: m.y, r: m.r }; }); }, box: function(){ return box(); }, needle: function(){ return { a: needleA, to: needleTo }; }, angOf: angOf,
        share: function(){ var s = cur(); return E.mbAbove(s.rx.Ea - (s.cat ? s.rx.catDrop : 0), s.T); }, mbAbove: E.mbAbove, rx: function(){ return cur().rx; },
        setT: function(v){ thermo.value(v, true); var s = cur(); s.dragging = false; if(S.tab === 'rate') s.lens = lensFor(s); }, setV: function(v){ piston.value(v, true); }, add: function(k, n){ addGas(k, n); }, cat: function(){ toggleCat(); },
        tab: function(v){ tabs.value(v); setTab(v); }, reaction: function(i){ pickReaction(i); }, startOver: startOver, snap: function(){ snapEvents(); var s = cur(); s.X = nearestStep(s); }
      };
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }

  /* ================================================== the drill (Test yourself) */
  var BK_MAX = 40;   // particles the drill's beaker may hold in one state (ApChemMath.eqk.beakerCounts)
  function quiz(app, data, M){
    var E = M.eqk, beaker = null;
    var RX = {}; data.reactions.forEach(function(r){ RX[r.id] = r; });
    var TITLE = { shift: 'Predict the shift', energy: 'Energy diagram', collide: 'Collision energies' };
    T.drill(app, data, {
      slug: 'equilibrium-kinetics',
      generate: function(r, ctx){ return E.generate(r, ctx, RX[ctx.reaction]); },
      types: [{ value: 'shift', label: 'Predict the shift' }, { value: 'energy', label: 'Energy diagrams and catalysts' }, { value: 'collide', label: 'Collision energies' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return TITLE[p.type] || 'Practice problem'; },
      extra: function(host, p, api){
        if(beaker && beaker.destroy) try{ beaker.destroy(); }catch(e){}
        beaker = null;
        var f = p.fig;
        if(f.kind === 'shift'){
          host.innerHTML = '<figure class="cd-fig ek2-qfig"><div class="ek2-qbeaker"></div><figcaption class="bt-small ek2-qcap"></figcaption></figure>';
          var gi = []; f.species.forEach(function(s, i){ if(s.phase === 'g') gi.push(i); });
          // the counts: one scale for every state shown, chosen so Q from the counts is within 10% of the Q printed
          // (ApChemMath.eqk.beakerCounts); when none fits, the beaker is captioned "not to scale" (review 2026-12-22)
          var shownS = [{ c: f.c0, Q: f.K }, { c: f.c2, Q: f.q2 }]; if(f.newEq && f.what !== 2) shownS.push({ c: f.newEq, Q: f.what === 0 ? f.K2 : f.K });
          var bk = E.beakerCounts(f.species, shownS, BK_MAX, 0.1), toScale = !!bk;
          var mx = Math.max.apply(null, gi.map(function(i){ return Math.max(f.c0[i], f.c2[i], f.newEq ? f.newEq[i] : 0); })), per = bk ? bk.per : mx / 9;
          var cnt = function(c){ var o = {}; gi.forEach(function(i){ o['s' + i] = Math.max(c[i] > 0 ? 1 : 0, Math.round(c[i] / per)); }); return o; };
          beaker = window.ApChemBeaker.mount(host.querySelector('.ek2-qbeaker'), { species: gi.map(function(i){ var s = f.species[i]; return { key: 's' + i, label: plainChem(s.html), name: plainChem(s.html), mol: s.draw || undefined, tone: i + 1 }; }), readout: 'qk', title: toScale ? 'The mixture' : 'The mixture, not to scale', max: BK_MAX, seed: 5, vessel: 'gas' });
          beaker.update({ counts: cnt(f.c0), Q: f.K, K: f.K });
          var solids = f.species.filter(function(s){ return s.phase === 's'; }).map(function(s){ return plainChem(s.html); });
          var cap = host.querySelector('.ek2-qcap');
          var scaleTxt = toScale ? 'One particle ≈ ' + M.fmt(per, 2) + ' M' : 'Not to scale: these amounts cannot be drawn with a few particles, so the particles show which gases are present, not how much';
          cap.textContent = 'At equilibrium: Q = K. ' + scaleTxt + (solids.length ? '; solid ' + solids.join(' and ') + ' not drawn (not in Q)' : '') + '. The change is shown after your answer on the direction.';
          api.fig = { f: f, cnt: cnt, cap: cap, per: per, solids: solids, toScale: toScale };
        } else {
          host.innerHTML = '<figure class="cd-fig ek2-qfig"><div class="ek2-qsvg"></div></figure>';
          var box = host.querySelector('.ek2-qsvg');
          var draw = function(){ var w = Math.round(clamp(box.clientWidth || 520, 300, 760)), hh = Math.round(clamp(w * (f.kind === 'collide' && !f.cat ? 0.78 : 0.6), 230, 470)); box.innerHTML = f.kind === 'collide' ? histSvg(f, w, hh) : energySvg(f, w, hh); var sv = box.querySelector('svg'); if(sv){ sv.setAttribute('width', w); sv.setAttribute('height', hh); sv.style.maxWidth = '100%'; sv.style.height = 'auto'; } };
          T.watchBox(box, draw); draw();
        }
      },
      onStep: function(s, right, api){
        if(s.key !== 'dir' || !api.fig || !beaker) return;
        var F = api.fig, f = F.f;
        if(f.what === 0 && !f.newEq){ F.cap.textContent = (f.dir === 'f' ? 'K rises above Q: the mixture shifts toward products.' : 'K falls below Q: the mixture shifts toward reactants.') + ' No temperature is named, so the new amounts are not drawn.'; return; }
        beaker.update({ counts: F.cnt(f.c2), Q: f.q2, K: f.what === 0 ? f.K2 : f.K });
        F.cap.textContent = f.what === 2 ? 'Right after: nothing in Q or K changed, so the mixture stays as it is.' : f.what === 0 ? 'Right after: K moved, Q has not.' : 'Right after: Q = ' + M.fmt(f.q2, 3) + ', K = ' + M.fmt(f.K, 3) + '.';
        if(f.what !== 2 && f.newEq) setTimeout(function(){ if(!beaker) return; beaker.update({ counts: F.cnt(f.newEq), Q: f.what === 0 ? f.K2 : f.K, K: f.what === 0 ? f.K2 : f.K }); F.cap.textContent = 'New equilibrium: the mixture shifted ' + (f.dir === 'f' ? 'forward' : 'in reverse') + ' until Q = K. ' + (F.toScale ? 'One particle ≈ ' + M.fmt(F.per, 2) + ' M.' : 'Not to scale.'); }, K2r() ? 0 : 1400);
      },
      textOnStage: true, studioCaption: 'Answer one step at a time.'
    });
    function K2r(){ return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  }
  /* The energy diagram, drawn to scale from the problem's levels. */
  function energySvg(f, W, H){
    var L = 58, R = 16, Tp = 18, B = 34, two = f.kind === 'energy2';
    var lv = two ? [f.R, f.I, f.P, f.T1, f.T2] : [f.R, f.P, f.T, f.Tc], top = Math.ceil((Math.max.apply(null, lv) + 25) / 50) * 50;
    var Y = function(v){ return Tp + (1 - v / top) * (H - Tp - B); }, pw = W - L - R, X = function(u){ return L + u * pw; };
    var g = ['<svg class="chem-svg ek2-esvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(two ? 'Energy diagram: reactants ' + f.R + ', first peak ' + f.T1 + ', intermediate ' + f.I + ', second peak ' + f.T2 + ', products ' + f.P + ' kJ/mol.' : 'Energy diagram: reactants ' + f.R + ', peak ' + f.T + ', with the catalyst ' + f.Tc + ', products ' + f.P + ' kJ/mol.') + '">'];
    for(var v = 0; v <= top; v += 50) g.push('<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + f1(Y(v)) + '" y2="' + f1(Y(v)) + '"/><text class="tick" x="' + (L - 6) + '" y="' + f1(Y(v) + 4) + '" text-anchor="end">' + v + '</text>');
    g.push('<line class="axis" x1="' + L + '" x2="' + L + '" y1="' + Tp + '" y2="' + (H - B) + '"/><line class="axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B) + '" y2="' + (H - B) + '"/>');
    g.push('<text class="lbl" x="' + (L + pw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">Reaction progress</text><text class="lbl" x="12" y="' + (Tp + (H - Tp - B) / 2) + '" text-anchor="middle" transform="rotate(-90 12 ' + f1(Tp + (H - Tp - B) / 2) + ')">Energy (kJ/mol)</text>');
    function hump(x0, y0, xp, yp, x1, y1){ return 'M' + f1(x0) + ' ' + f1(y0) + 'C' + f1(x0 + (xp - x0) * 0.55) + ' ' + f1(y0) + ' ' + f1(xp - (xp - x0) * 0.35) + ' ' + f1(yp) + ' ' + f1(xp) + ' ' + f1(yp) + 'C' + f1(xp + (x1 - xp) * 0.35) + ' ' + f1(yp) + ' ' + f1(x1 - (x1 - xp) * 0.55) + ' ' + f1(y1) + ' ' + f1(x1) + ' ' + f1(y1); }
    var lab = function(x, y, t, cls, anchor){ return '<text class="ek2-elab ' + (cls || '') + '" x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + (anchor || 'middle') + '">' + t + '</text>'; };
    if(two){
      var xs = [0.02, 0.16, 0.30, 0.50, 0.70, 0.84, 0.98].map(X);
      g.push('<path class="ek2-epath" d="M' + f1(xs[0]) + ' ' + f1(Y(f.R)) + 'H' + f1(xs[1]) + hump(xs[1], Y(f.R), xs[2], Y(f.T1), xs[3], Y(f.I)).replace(/^M[^C]*/, '') + hump(xs[3], Y(f.I), xs[4], Y(f.T2), xs[5], Y(f.P)).replace(/^M[^C]*/, '') + 'H' + f1(xs[6]) + '"/>');
      g.push(lab((xs[0] + xs[1]) / 2, Y(f.R) - 8, 'A + B ' + f.R), lab(xs[2], Y(f.T1) - 8, f.T1), lab(xs[3], Y(f.I) + 18, 'I ' + f.I), lab(xs[4], Y(f.T2) - 8, f.T2), lab((xs[5] + xs[6]) / 2, Y(f.P) - 8, 'C ' + f.P));
      g.push(lab(xs[2], Y(f.T1) - 24, 'Step 1', 'is-step'), lab(xs[4], Y(f.T2) - 24, 'Step 2', 'is-step'));
    } else {
      var x0 = X(0.02), x1 = X(0.22), xp = X(0.5), x2 = X(0.78), x3 = X(0.98);
      g.push('<path class="ek2-epath" d="M' + f1(x0) + ' ' + f1(Y(f.R)) + 'H' + f1(x1) + hump(x1, Y(f.R), xp, Y(f.T), x2, Y(f.P)).replace(/^M[^C]*/, '') + 'H' + f1(x3) + '"/>');
      g.push('<path class="ek2-ecat" d="' + hump(x1, Y(f.R), xp, Y(f.Tc), x2, Y(f.P)) + '"/>');
      g.push(lab((x0 + x1) / 2, Y(f.R) - 8, 'X + Y ' + f.R), lab((x2 + x3) / 2, Y(f.P) - 8, 'Z ' + f.P), lab(xp, Y(f.T) - 8, 'peak ' + f.T), lab(xp, Y(f.Tc) + 18, 'with catalyst ' + f.Tc, 'is-cat'));
    }
    g.push('</svg>');
    return g.join('');
  }
  /* The histograms: whole molecules per 2 kJ/mol, bars past Ea shaded and counted. */
  function histSvg(f, W, H){
    var L = 44, R = 14, Tp = 22, B = 40, two = !f.cat, ph = two ? (H - Tp - B - 26) / 2 : H - Tp - B, nb = f.h1.length, pw = W - L - R, bw = pw / nb;
    var mx = Math.max.apply(null, f.h1.concat(f.h2)), top = Math.ceil(mx * 1.18 / 10) * 10;
    var g = ['<svg class="chem-svg ek2-hsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc((two ? 'Two histograms of molecular energy, at ' + f.T1 + ' K and ' + f.T2 + ' K' : 'Histogram of molecular energy at ' + f.T1 + ' K with two activation energies') + ', ' + f.N + ' molecules, bars of 2 kJ/mol. Counts: ' + f.h1.join(', ') + (two ? '; ' + f.h2.join(', ') : '') + '.') + '">'];
    function panel(h, y0, Ea, Ea2, title){
      var Y = function(v){ return y0 + ph - v / top * ph; }, p = [];
      p.push('<line class="axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + f1(y0 + ph) + '" y2="' + f1(y0 + ph) + '"/><line class="axis" x1="' + L + '" x2="' + L + '" y1="' + f1(y0) + '" y2="' + f1(y0 + ph) + '"/>');
      [0, top / 2, top].forEach(function(v){ p.push('<text class="tick" x="' + (L - 5) + '" y="' + f1(Y(v) + 4) + '" text-anchor="end">' + v + '</text>'); });
      p.push('<text class="lbl ek2-hti" x="' + (W - R) + '" y="' + f1(y0 + 2) + '" text-anchor="end">' + title + '</text>');
      var lab = [];
      h.forEach(function(n, i){
        var e = i * f.w, past = e >= Ea, past2 = Ea2 != null && e >= Ea2, x = L + i * bw;
        p.push('<rect class="ek2-bar' + (past ? ' is-past' : past2 ? ' is-past2' : '') + '" x="' + f1(x + 1) + '" y="' + f1(Y(n)) + '" width="' + f1(bw - 2) + '" height="' + f1(y0 + ph - Y(n)) + '"/>');
        if((past || past2) && n > 0) lab.push('<text class="ek2-hn" x="' + f1(x + bw / 2) + '" y="' + f1(Y(n) - 3) + '" text-anchor="middle">' + n + '</text>');
      });
      var xe = L + Ea / f.w * bw;
      p.push('<line class="ek2-hea" x1="' + f1(xe) + '" x2="' + f1(xe) + '" y1="' + f1(y0 - 2) + '" y2="' + f1(y0 + ph) + '"/>');
      if(Ea2 != null){ var xc = L + Ea2 / f.w * bw; p.push('<line class="ek2-hea is-c" x1="' + f1(xc) + '" x2="' + f1(xc) + '" y1="' + f1(y0 + 14) + '" y2="' + f1(y0 + ph) + '"/><text class="ek2-heal is-c" x="' + f1(xc - 4) + '" y="' + f1(y0 + 24) + '" text-anchor="end">catalyst ' + Ea2 + '</text>'); }
      p.push('<text class="ek2-heal" x="' + f1(xe + 4) + '" y="' + f1(y0 + 10) + '">E<tspan dy="0.28em" font-size="0.8em">a</tspan><tspan dy="-0.28em"> ' + Ea + '</tspan></text>');
      return p.join('') + lab.join('');
    }
    if(two){ g.push(panel(f.h1, Tp, f.Ea, null, f.T1 + ' K')); g.push(panel(f.h2, Tp + ph + 26, f.Ea, null, f.T2 + ' K')); }
    else g.push(panel(f.h1, Tp, f.Ea, f.Ea2, f.T1 + ' K'));
    for(var e = 0; e <= nb * f.w; e += 10) g.push('<text class="tick" x="' + f1(L + e / f.w * bw) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + e + '</text>');
    g.push('<text class="lbl" x="' + (L + pw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">Energy (kJ/mol); molecules in each 2 kJ/mol bar</text></svg>');
    return g.join('');
  }

  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApChemBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; document.head.appendChild(sc);
  }
})();
