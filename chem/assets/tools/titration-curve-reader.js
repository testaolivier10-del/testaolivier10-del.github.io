/* Titration curve reader, tools v2 (docs/tools-v2-chem-titration-brief.md; the standard: docs/tools-v2-standard.md).
   On the shared kit (assets/course/tool-kit2.js) through the course adapter ApChemTools.studioKit2 (chem-tools.js),
   as Buffers and ICE tables.

   THE ONE IDEA: the pH jumps at the equivalence point, and halfway there the pH equals pKa.
   EXPLORE: a lab bench. A 50 mL burette of titrant on a clamp stand over an Erlenmeyer flask on a stir plate (25.00 mL
   of 0.100 M analyte, an indicator), a pH probe cabled to a meter, a magnifier on the flask that shows the particles
   (atoms drawn), and graph paper where the curve draws itself as titrant goes in. The main control: the stopcock (a
   knob along its handle: Closed, Drip, Flow, Fast); a quiet "+1 drop" at the tip; three flasks as tabs (HCl, acetic
   acid, ammonia); the indicator as a quiet dropdown. Watch it pours the whole titration and holds at the
   half-equivalence and equivalence points.
   Every number comes from what is DRAWN: the burette reads its drawn meniscus (the drops that left the tip); the
   meter, the flask color, the curve's end, the marks and the cause line read the titrant that has LANDED in the flask
   (a falling drop counts when it reaches the surface); the magnifier's counts are the particles drawn in it. pH from
   ApChemMath.titration.pH (the exact charge balance). Reduced motion: drops land at once, cross fades.
   TEST YOURSELF: the reader drill, unchanged (T.drill: mark the equivalence and half-equivalence points, read pKa, pick
   an indicator, name the species; four kinds over six analytes; ids "titration-curve-reader:<context>:<step>",
   ?seed= and #quiz open it). */
(function(){
  'use strict';
  var SLUG = 'titration-curve-reader';
  var T = window.ApChemTools;
  if(!T) return;
  var KIND = { sa: 'Strong acid with strong base', wa: 'Weak acid with strong base', wb: 'Weak base with strong acid', di: 'Diprotic acid with strong base' };
  // Indicator colors (acid form, base form; RGBA). Phenolphthalein's acid form is colorless (alpha 0).
  var COLORS = {
    'Methyl orange': { a: [224, 69, 58, 1], b: [242, 197, 49, 1], words: ['red', 'orange', 'yellow'] },
    'Methyl red': { a: [217, 54, 62, 1], b: [240, 210, 58, 1], words: ['red', 'orange', 'yellow'] },
    'Bromothymol blue': { a: [235, 210, 59, 1], b: [47, 111, 214, 1], words: ['yellow', 'green', 'blue'] },
    'Phenolphthalein': { a: [224, 57, 155, 0], b: [224, 57, 155, 1], words: ['colorless', 'faint pink', 'pink'] },
    'Alizarin yellow R': { a: [240, 212, 58, 1], b: [216, 69, 47, 1], words: ['yellow', 'orange', 'red'] }
  };
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function now(){ return window.performance ? performance.now() : Date.now(); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  // Round half up, decimal safe (2.315 -> 2.32), never through a binary toFixed of an exact half.
  function fx(v, d){
    var m = Math.pow(10, d), a = Math.abs(v), n = Math.round(a * m * (1 + 1e-12)), s = (n / m).toFixed(d);
    return (v < 0 && n !== 0 ? '−' : '') + s;
  }
  function f2(v){ return fx(v, 2); }
  function rot(dx, dy, a){ var c = Math.cos(a), s = Math.sin(a); return [dx * c - dy * s, dx * s + dy * c]; }

  /* ---------------------------------------------------- the molecules, atom by atom (as in Buffers) */
  var AR = { H: 5.5, C: 8.5, O: 8, N: 8.5 };
  function at(el, dx, dy, z){ return { el: el, dx: dx, dy: dy, r: AR[el], z: z || 0 }; }
  var BASEF = {
    'CH3COO-': [at('H', -12, -10.5, -1), at('C', -12, 0), at('H', -21, -5), at('H', -20, 8), at('O', 9, -11), at('O', 10, 10), at('C', 2, 0, 1)],
    'OH-': [at('O', 0, 0), at('H', -9, 8)],
    'NH3': [at('H', 0, -12, -1), at('N', 0, 0), at('H', -11, 5), at('H', 11, 5)]
  };
  var PROT = { 'CH3COOH': ['CH3COO-', 18, 16], 'H2O': ['OH-', 9, 8], 'H3O+': ['H2O', 0, -12], 'NH4+': ['NH3', 0, 12] };
  var TPL = {}, HX = {};
  function build(key){
    if(TPL[key]) return TPL[key];
    if(BASEF[key]) TPL[key] = BASEF[key].map(function(a){ return Object.assign({}, a); });
    else { var b = build(PROT[key][0]); TPL[key] = b.map(function(a){ return Object.assign({}, a); }).concat([at('H', PROT[key][1], PROT[key][2], 2)]); HX[key] = TPL[key].length - 1; }
    return TPL[key];
  }
  ['CH3COO-', 'OH-', 'NH3', 'CH3COOH', 'H2O', 'H3O+', 'NH4+'].forEach(build);
  var CHG = { 'CH3COO-': -1, 'OH-': -1, 'H3O+': 1, 'NH4+': 1 };
  var NAME = { 'CH3COOH': 'CH₃COOH', 'CH3COO-': 'CH₃COO⁻', 'OH-': 'OH⁻', 'H3O+': 'H₃O⁺', 'NH3': 'NH₃', 'NH4+': 'NH₄⁺', 'H2O': 'H₂O' };
  function radiusOf(key){ return Math.max.apply(null, build(key).map(function(a){ return Math.hypot(a.dx, a.dy) + a.r; })); }
  // one molecule as svg (atoms back to front), at 0,0, scale s, turned by a
  function molSvg(key, s, a, cls){
    var t = build(key).slice().sort(function(p, q){ return p.z - q.z; });
    var h = t.map(function(q){ var p = rot(q.dx, q.dy, a); return '<circle class="tc2-at is-' + q.el + '" cx="' + (p[0] * s).toFixed(1) + '" cy="' + (p[1] * s).toFixed(1) + '" r="' + (q.r * s).toFixed(1) + '"/>'; }).join('');
    var c = CHG[key];
    if(c){
      var R = radiusOf(key) * s, qx = R * 0.72, qy = -R * 0.72, qr = Math.max(3.2, 4.6 * s);
      h += '<g class="tc2-q ' + (c > 0 ? 'is-pos' : 'is-neg') + '"><circle cx="' + qx.toFixed(1) + '" cy="' + qy.toFixed(1) + '" r="' + qr.toFixed(1) + '"/><path d="M' + (qx - qr * 0.55).toFixed(1) + ' ' + qy.toFixed(1) + 'h' + (qr * 1.1).toFixed(1) + (c > 0 ? 'M' + qx.toFixed(1) + ' ' + (qy - qr * 0.55).toFixed(1) + 'v' + (qr * 1.1).toFixed(1) : '') + '"/></g>';
    }
    return '<g class="' + (cls || 'tc2-mol') + '">' + h + '</g>';
  }

  /* ---------------------------------------------------- the three flasks (species, words) */
  function flaskOf(an, ctx){
    var kind = ctx.kind;
    if(kind === 'sa') return { kind: 'sa', analyte: 'HCl', titrant: 'NaOH', A0: 'H3O+', A1: null, X: 'OH-', lines: ['H3O+', 'OH-'], spect: 'Cl⁻ and Na⁺', up: true };
    if(kind === 'wb') return { kind: 'wb', analyte: 'NH₃', titrant: 'HCl', A0: 'NH3', A1: 'NH4+', X: 'H3O+', lines: ['NH3', 'NH4+', 'H3O+'], spect: 'Cl⁻', up: false, Kb: ctx.Kb };
    return { kind: 'wa', analyte: 'CH₃COOH', titrant: 'NaOH', A0: 'CH3COOH', A1: 'CH3COO-', X: 'OH-', lines: ['CH3COOH', 'CH3COO-', 'OH-'], spect: 'Na⁺', up: true, Ka: ctx.Ka[0] };
  }

  function boot(){
    var K = window.LevlKit2, M = window.ApChemMath, TT = M.titration;
    T.mount(SLUG, function(app, data, ctx){
      var EX = data.explore, DROP = EX.drop, NP = EX.particles, BUR = EX.burette;
      var AN = EX.analytes.map(function(a){
        var c = data.contexts.filter(function(x){ return x.id === a.ctx; })[0];
        var F = flaskOf(a, c), sys = { kind: c.kind, Ca: a.Ca, Va: a.Va, Ct: a.Ct };
        if(c.Ka) sys.Ka = c.Ka.slice(); if(c.Kb) sys.Kb = c.Kb;
        var veq = TT.eq(sys)[0];
        return Object.assign({}, a, F, { sys: sys, veq: veq, ndEq: Math.round(veq / DROP), pKa: c.kind === 'sa' ? null : c.kind === 'wb' ? 14 + Math.log10(c.Kb) : -Math.log10(c.Ka[0]) });
      });
      var IND = TT.INDICATORS;
      var S = { ai: 1, out: 0, land: 0, flow: 0, ind: 0, mode: 'explore', took: false, reachedEq: false };
      function A(){ return AN[S.ai]; }
      function indexOfInd(name){ for(var i = 0; i < IND.length; i++) if(IND[i].name === name) return i; return 0; }
      S.ind = indexOfInd(A().ind);
      var CURVES = {};
      function curve(){ var a = A(); if(!CURVES[a.id]){ var pts = []; for(var n = 0; n <= BUR / DROP + 1e-9; n++) pts.push(TT.pH(a.sys, n * DROP)); CURVES[a.id] = pts; } return CURVES[a.id]; }
      function pHat(nd){ return curve()[clamp(nd, 0, curve().length - 1)]; }
      function vol(nd){ return nd * DROP; }
      var ndMax = Math.round(BUR / DROP);

      /* ---------------------------------------------------- the stage */
      var stage = document.createElement('div'); stage.className = 'tc2';
      var top = document.createElement('div'); top.className = 'tc2-top';
      var tabs = K.tabs({ label: 'In the flask', value: A().id, items: AN.map(function(a){ return { value: a.id, label: a.tab, short: a.short }; }),
        onChange: function(v){ hideCue(true); pick(v); } });
      top.appendChild(tabs.el);
      var indBox = document.createElement('label'); indBox.className = 'tc2-ind';
      indBox.innerHTML = '<span class="tc2-ind-l">Indicator</span><select class="tc2-ind-s">' + IND.map(function(d, i){ return '<option value="' + i + '">' + esc(d.name) + '</option>'; }).join('') + '</select>';
      var indSel = indBox.querySelector('select'); indSel.value = String(S.ind);
      indSel.addEventListener('change', function(){ hideCue(true); S.ind = +indSel.value; fadeSwap(true); paintAll(); refHtml(); });
      top.appendChild(indBox);
      stage.appendChild(top);
      var head = K.head({ purpose: 'See where the pH jumps, and why pH = pKa halfway there.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var sceneBox = document.createElement('div'); sceneBox.className = 'tc2-scene'; sceneBox.id = T.nid('tc2');
      // two layers: the still wall, bench and graph paper behind (painted once), everything that moves in front
      sceneBox.innerHTML = '<svg class="tc2-back" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"></svg><svg class="tc2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"></svg>';
      stage.appendChild(sceneBox);
      tabs.el.querySelectorAll('.tk2-tab').forEach(function(b){ b.setAttribute('aria-controls', sceneBox.id); });
      var svg = sceneBox.querySelector('.tc2-svg'), back = sceneBox.querySelector('.tc2-back'), layer = K.layer(sceneBox);
      var lines = document.createElement('div'); lines.className = 'tc2-lines';
      var cause = K.cause({ label: 'Why' });
      var btns = document.createElement('div'); btns.className = 'tc2-btns';
      var player = K.player({ min: 0, max: 1, get: function(){ return S.out / ndMax; },
        set: function(v){ playTo(Math.round(v * ndMax)); },
        speed: function(v){ var nd = v * ndMax, a = A(), near = [a.ndEq / 2, a.ndEq].some(function(x){ return Math.abs(nd - x) < 24; }); return (near ? 0.12 : 4) / BUR; },
        stops: function(){ var a = A(); return [a.ndEq / 2 / ndMax, a.ndEq / ndMax]; }, hold: 1.6,
        before: function(){ hideCue(true); if(S.out >= ndMax){ startOver(true); } knob.value(0); setFlow(0); return true; },
        onEnd: function(){ playing(false); }, labels: { play: 'Watch it', again: 'Watch again', pause: 'Pause' } });
      player.el.classList.add('is-sm', 'tc2-play');
      player.el.addEventListener('click', function(){ playing(player.playing()); });
      var again = document.createElement('button'); again.type = 'button'; again.className = 'tk2-btn tc2-again'; again.textContent = 'Start over'; again.hidden = true;
      again.addEventListener('click', function(){ hideCue(true); startOver(); });
      btns.appendChild(player.el); btns.appendChild(again);
      lines.appendChild(cause.el); lines.appendChild(btns);
      stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);

      /* ---------------------------------------------------- geometry (px; the svg's viewBox is its own size) */
      var G = null, lastW = 0;
      function availH(phone){
        var sc = sceneBox.getBoundingClientRect(), lh = phone ? 126 : sc.width < 860 ? 120 : 60;
        if(phone) return Math.max(520, window.innerHeight - lh - 18);
        return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 30, 470, 760);
      }
      var MC = document.createElement('canvas').getContext('2d');
      var FAM = null;
      function measure(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 700) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
      function geo(W){
        var g = { W: W, wide: W >= 860, phone: W <= 640 }, H = availH(g.phone);
        g.f = g.wide ? { lab: 13.5, tick: 12, key: 13, meter: 22, tag: 13 } : { lab: 12.5, tick: 11.5, key: 12.5, meter: 19, tag: 12.5 };
        var benchH = g.wide ? 58 : 34;
        // the graph: beside the bench on a wide screen, under it otherwise
        var graphH = g.wide ? 0 : clamp(Math.round(H * 0.34), 190, 270);
        g.H = H;
        g.benchY = H - graphH - benchH;
        g.benchH = benchH;
        var LW = g.wide ? Math.round(W * 0.56) : W;
        g.LW = LW;
        // the flask on its stir plate
        var plateH = g.wide ? 18 : 14, plateW;
        g.fh = clamp(Math.round((g.benchY - 40) * (g.wide ? 0.34 : 0.33)), 104, 190);
        g.fw = Math.round(g.fh * 0.98);
        g.bx = g.wide ? Math.round(LW * 0.33) : Math.round(W * 0.27);
        if(!g.wide) g.bx = Math.max(g.bx, Math.round(g.fw / 2 + 22));
        plateW = Math.round(g.fw * 1.12);
        g.plate = { x: g.bx - plateW / 2, y: g.benchY - plateH, w: plateW, h: plateH };
        g.fy1 = g.plate.y - 1;                         // flask bottom
        g.fy0 = g.fy1 - g.fh;                          // neck top
        g.neckW = Math.round(g.fw * 0.26);
        g.neckH = Math.round(g.fh * 0.26);
        // the flask's inside: straight cone from the neck's foot to the base
        g.coneY = g.fy0 + g.neckH;
        g.tipY = g.fy0 + 6;                            // the burette tip, inside the neck
        g.stopY = g.tipY - 30;
        g.tubeY1 = g.stopY - 12;                       // the bottom of the graduated tube
        g.tubeY0 = g.wide ? 58 : 54;                   // 0 mL
        g.tubeW = g.wide ? 16 : 14;
        g.mlPx = (g.tubeY1 - g.tubeY0 - 14) / BUR;     // the 50 mL mark sits 14 px above the tube's foot
        g.tickX = g.bx - g.tubeW / 2;
        // the stand: post to the left of the burette
        g.postX = g.bx - g.fw / 2 - 18;
        if(g.postX < 14) g.postX = 14;
        // the stopcock knob track (Closed, Drip, Flow, Fast) to the right of the stopcock
        g.track = [g.bx + 20, g.stopY, g.bx + 20 + (g.wide ? 96 : 66), g.stopY];
        // the magnifier, its key and the meter: right of the flask, clear of the stopcock knob's track
        var rightX0 = Math.max(g.bx + g.fw / 2 + 14, g.track[2] + 22), rightX1 = g.wide ? LW - 10 : W - 10;
        var keyW = Math.max.apply(null, ['CH₃COOH 10', 'CH₃COO⁻ 10', 'NH₄⁺ 10', 'H₃O⁺ 10', '1 particle = 0.25 mmol'].map(function(t){ return measure(t, g.f.key, 800); })) + 30;
        var room = rightX1 - rightX0, cap = g.wide ? 132 : 92;
        g.keyW = keyW;
        g.keyLH = Math.round(g.f.key * 1.7 + 4);
        var keyH = g.keyLH * 4;
        g.mw = Math.round(measure('pH', g.f.lab, 800) + measure('14.00', g.f.meter, 800) * 1.12 + 44);
        g.mh = Math.round(g.f.meter * 1.5 + g.f.lab * 1.6 + 14);
        var top = g.tubeY0 + 4 + g.mh + 16;
        var Rb = Math.min((g.benchY - 16 - top) / 2, (room - keyW - 14) / 2, cap), Ru = Math.min((g.benchY - keyH - 12 - top) / 2, room / 2 - 4, cap);
        var besideKey = Rb >= Ru * 0.92;
        g.R = Math.round(clamp(besideKey ? Rb : Ru, 46, cap));
        if(besideKey){
          g.mx = Math.round(rightX0 + g.R + Math.max(0, (room - keyW - 14 - 2 * g.R) / 3));
          g.my = Math.round((top + g.benchY - 16) / 2);
          g.kx = g.mx + g.R + 14; g.ky = g.my - keyH / 2 + g.keyLH * 0.6;
        } else {
          g.mx = Math.round(rightX0 + room / 2);
          g.my = Math.round(Math.max(top + g.R, g.benchY - keyH - 12 - g.R));
          g.kx = Math.round(clamp(g.mx - keyW / 2 + 14, rightX0, rightX1 - keyW)); g.ky = g.my + g.R + 12 + g.keyLH * 0.6;
        }
        g.keyH = keyH;
        g.mtx = Math.round(Math.min(rightX1 - g.mw, Math.max(rightX0, g.mx - g.mw / 2)));
        g.mty = Math.round(Math.max(g.tubeY0 + 4, g.my - g.R - g.mh - 16));
        // the graph
        if(g.wide){ g.gx0 = LW + 54; g.gx1 = W - 22; g.gy0 = 46; g.gy1 = g.benchY + g.benchH - 58; }
        else { g.gx0 = 52; g.gx1 = W - 18; g.gy0 = g.benchY + g.benchH + 30; g.gy1 = H - 54; }
        g.sheet = g.wide ? { x: LW + 6, y: 12, w: W - LW - 14, h: g.benchY + g.benchH - 16 } : { x: 8, y: g.benchY + g.benchH + 6, w: W - 16, h: H - g.benchY - g.benchH - 12 };
        return g;
      }
      function lev(nd){ return G.tubeY0 + vol(nd) * G.mlPx; }        // the burette meniscus at a reading
      function gxOf(v){ return G.gx0 + v / BUR * (G.gx1 - G.gx0); }
      function gyOf(ph){ return G.gy1 - clamp(ph, 0, 14) / 14 * (G.gy1 - G.gy0); }
      // the flask's liquid level for a volume in it (mL): the cone's inside, area by height
      function flaskLevel(V){
        var hCone = G.fy1 - 3 - G.coneY, full = 140;   // the cone holds about 140 mL to the neck's foot (a 125 mL flask)
        var f = clamp(V / full, 0, 1);
        // a cone widening downwards: volume from the bottom grows fast at first
        var h = hCone * (1 - Math.pow(1 - f, 1 / 2.2));
        return G.fy1 - 3 - h;
      }
      function halfW(y){ var t = clamp((y - G.coneY) / (G.fy1 - 3 - G.coneY), 0, 1); return lerp(G.neckW / 2, G.fw / 2 - 4, Math.pow(t, 0.9)); }

      /* ---------------------------------------------------- the still scene */
      var L = {};
      function grads(){
        return '<defs><linearGradient id="tc2g-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="tc2s-gl0"/><stop offset=".45" class="tc2s-gl1"/><stop offset="1" class="tc2s-gl0"/></linearGradient>' +
          '<radialGradient id="tc2g-lens" cx=".4" cy=".35" r=".8"><stop offset="0" class="tc2s-lens0"/><stop offset="1" class="tc2s-lens1"/></radialGradient>' +
          '<clipPath id="tc2c-lens"><circle cx="' + G.mx + '" cy="' + G.my + '" r="' + (G.R - 3) + '"/></clipPath>' +
          '<clipPath id="tc2c-flask"><path d="' + flaskPath(2) + '"/></clipPath>' +
          '<clipPath id="tc2c-tube"><rect x="' + (G.bx - G.tubeW / 2 + 2) + '" y="' + G.tubeY0 + '" width="' + (G.tubeW - 4) + '" height="' + (G.tubeY1 - G.tubeY0) + '"/></clipPath></defs>';
      }
      function flaskPath(inset){
        var g = G, i = inset || 0, nx = g.neckW / 2 - i, bx = g.fw / 2 - i, y0 = g.fy0 + (i ? 1 : 0), yc = g.coneY, y1 = g.fy1 - i, r = 10;
        return 'M' + (g.bx - nx) + ' ' + y0 + 'V' + yc + 'L' + (g.bx - bx + r * 0.4) + ' ' + (y1 - r) + 'Q' + (g.bx - bx) + ' ' + y1 + ' ' + (g.bx - bx + r) + ' ' + y1 +
          'H' + (g.bx + bx - r) + 'Q' + (g.bx + bx) + ' ' + y1 + ' ' + (g.bx + bx - r * 0.4) + ' ' + (y1 - r) + 'L' + (g.bx + nx) + ' ' + yc + 'V' + y0;
      }
      function drawStatic(){
        var g = G, W = g.W, H = g.H, h = ['<defs><linearGradient id="tc2g-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="tc2s-wall0"/><stop offset="1" class="tc2s-wall1"/></linearGradient><linearGradient id="tc2g-bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="tc2s-bn0"/><stop offset="1" class="tc2s-bn1"/></linearGradient></defs>'];
        // wall and tiles
        h.push('<rect class="tc2-wall" x="0" y="0" width="' + W + '" height="' + g.benchY + '"/>'); h.push(window.LevlFx.art.lab(W, g.benchY, { win: 0.03, shelf: null }));
        var tl = [];
        for(var y = 46; y < g.benchY; y += 46) tl.push('M0 ' + y + 'H' + W);
        for(var r0 = 0, yy = 0; yy < g.benchY; yy += 46, r0++) for(var x = (r0 % 2) * 46; x < W; x += 92) tl.push('M' + x + ' ' + yy + 'V' + Math.min(g.benchY, yy + 46));
        h.push('<path class="tc2-grout" d="' + tl.join('') + '"/>');
        // bench
        h.push('<rect class="tc2-bench" x="0" y="' + g.benchY + '" width="' + W + '" height="' + g.benchH + '"/><path class="tc2-benchedge" d="M0 ' + (g.benchY + 0.75) + 'H' + W + '"/>');
        // the graph sheet
        var sh = g.sheet;
        h.push('<rect class="tc2-sheetsh" x="' + (sh.x + 3) + '" y="' + (sh.y + 4) + '" width="' + sh.w + '" height="' + sh.h + '" rx="6"/><rect class="tc2-sheet" x="' + sh.x + '" y="' + sh.y + '" width="' + sh.w + '" height="' + sh.h + '" rx="6"/>');
        var gp = [];
        for(var v = 0; v <= BUR + 1e-9; v += 2.5) gp.push('M' + gxOf(v).toFixed(1) + ' ' + g.gy0 + 'V' + g.gy1);
        for(var p = 0; p <= 14; p += 1) gp.push('M' + g.gx0 + ' ' + gyOf(p).toFixed(1) + 'H' + g.gx1);
        h.push('<path class="tc2-gridl" d="' + gp.join('') + '"/>');
        var gm = [];
        for(v = 0; v <= BUR + 1e-9; v += 10) gm.push('M' + gxOf(v).toFixed(1) + ' ' + g.gy0 + 'V' + g.gy1);
        for(p = 0; p <= 14; p += 2) gm.push('M' + g.gx0 + ' ' + gyOf(p).toFixed(1) + 'H' + g.gx1);
        h.push('<path class="tc2-gridm" d="' + gm.join('') + '"/>');
        back.setAttribute('viewBox', '0 0 ' + W + ' ' + H); back.setAttribute('width', W); back.setAttribute('height', H);
        back.innerHTML = h.join('');
        h = [grads()];
        h.push('<rect class="tc2-indband" x="' + g.gx0 + '" width="7" y="0" height="0"/>');
        h.push('<path class="tc2-axis" d="M' + g.gx0 + ' ' + g.gy0 + 'V' + g.gy1 + 'H' + g.gx1 + '"/>');
        for(p = 0; p <= 14; p += 2) h.push('<text class="tc2-tick" x="' + (g.gx0 - 9) + '" y="' + (gyOf(p) + g.f.tick * 0.36).toFixed(1) + '" text-anchor="end" font-size="' + g.f.tick + '">' + p + '</text>');
        for(v = 0; v <= BUR + 1e-9; v += 10) h.push('<text class="tc2-tick" x="' + gxOf(v).toFixed(1) + '" y="' + (g.gy1 + g.f.tick + 8) + '" text-anchor="middle" font-size="' + g.f.tick + '">' + v + '</text>');
        h.push('<text class="tc2-axl tc2-axy" x="' + (g.gx0 + 6) + '" y="' + (g.gy0 - 10) + '" text-anchor="start" font-size="' + g.f.lab + '">pH</text>');
        h.push('<text class="tc2-axl tc2-axx" x="' + ((g.gx0 + g.gx1) / 2).toFixed(1) + '" y="' + (g.gy1 + g.f.tick + g.f.lab + 18) + '" text-anchor="middle" font-size="' + g.f.lab + '"></text>');
        h.push('<g class="tc2-curveg"><polyline class="tc2-curve" points=""/><g class="tc2-marks"></g><circle class="tc2-dot" r="5.5" cx="0" cy="0"/></g>');
        // the stand: base, post, clamp
        var baseW = Math.max(70, g.bx - g.postX + 50);
        h.push('<rect class="tc2-standbase" x="' + (g.postX - 26) + '" y="' + (g.benchY - 9) + '" width="' + baseW + '" height="9" rx="3"/>');
        h.push('<path class="tc2-post" d="M' + g.postX + ' ' + (g.benchY - 8) + 'V' + (g.tubeY0 - 14) + '"/>');
        var cy = g.tubeY0 + 5 * g.mlPx;
        h.push('<path class="tc2-rod" d="M' + g.postX + ' ' + cy + 'H' + (g.bx - g.tubeW / 2 - 2) + '"/><rect class="tc2-clamp" x="' + (g.bx - g.tubeW / 2 - 5) + '" y="' + (cy - 9) + '" width="' + (g.tubeW + 10) + '" height="18" rx="4"/>');
        // the stir plate
        var pl = g.plate;
        h.push('<rect class="tc2-plate" x="' + pl.x + '" y="' + pl.y + '" width="' + pl.w + '" height="' + pl.h + '" rx="4"/><circle class="tc2-platedot" cx="' + (pl.x + pl.w - 12) + '" cy="' + (pl.y + pl.h / 2) + '" r="3"/>');
        // the burette: glass tube, scale marks, liquid (live), stopcock, tip
        var tx = g.bx - g.tubeW / 2;
        h.push('<rect class="tc2-tube" x="' + tx + '" y="' + (g.tubeY0 - 10) + '" width="' + g.tubeW + '" height="' + (g.tubeY1 - g.tubeY0 + 10) + '" rx="3"/>');
        h.push('<rect class="tc2-burliq" clip-path="url(#tc2c-tube)" x="' + (tx + 2) + '" y="0" width="' + (g.tubeW - 4) + '" height="0"/>');
        var mk1 = [];
        for(var m = 0; m <= BUR; m += 1){ var yy2 = g.tubeY0 + m * g.mlPx, len = m % 10 === 0 ? 9 : m % 5 === 0 ? 6 : 3.5; mk1.push('M' + tx + ' ' + yy2.toFixed(1) + 'h' + len); }
        h.push('<path class="tc2-bmark" d="' + mk1.join('') + '"/>');
        for(m = 0; m <= BUR; m += 10) h.push('<text class="tc2-btick" x="' + (tx - 5) + '" y="' + (g.tubeY0 + m * g.mlPx + g.f.tick * 0.36).toFixed(1) + '" text-anchor="end" font-size="' + g.f.tick + '">' + m + '</text>');
        h.push('<path class="tc2-shine" d="M' + (tx + 3.5) + ' ' + (g.tubeY0 - 4) + 'V' + (g.tubeY1 - 6) + '"/>');
        // below the tube: a short neck, the stopcock body, the tip
        h.push('<path class="tc2-tipglass" d="M' + (g.bx - 3) + ' ' + g.tubeY1 + 'V' + (g.stopY - 7) + 'M' + (g.bx + 3) + ' ' + g.tubeY1 + 'V' + (g.stopY - 7) + '"/>');
        h.push('<rect class="tc2-cock" x="' + (g.bx - 9) + '" y="' + (g.stopY - 8) + '" width="18" height="16" rx="5"/>');
        h.push('<g class="tc2-handle" transform="translate(' + g.bx + ' ' + g.stopY + ')"><rect x="-26" y="-3.5" width="52" height="7" rx="3.5"/><circle r="5"/></g>');
        h.push('<path class="tc2-tip" d="M' + (g.bx - 3.5) + ' ' + (g.stopY + 8) + 'L' + (g.bx - 1.6) + ' ' + g.tipY + 'H' + (g.bx + 1.6) + 'L' + (g.bx + 3.5) + ' ' + (g.stopY + 8) + 'Z"/>');
        // the titrant's name on a label above the tube
        h.push('<g class="tc2-blab"><rect class="tc2-blabr" x="0" y="0" width="0" height="0" rx="6"/><text class="tc2-blabt" x="0" y="0" font-size="' + g.f.lab + '"></text></g>');
        // the meniscus reading (tag beside the tube)
        h.push('<g class="tc2-read"><path class="tc2-readl" d=""/><text class="tc2-readt" x="0" y="0" font-size="' + g.f.tag + '"></text></g>');
        // the drop button pill
        h.push('<g class="tc2-dropb"><rect class="tc2-dropr" x="0" y="0" width="0" height="0" rx="12"/><text class="tc2-dropt" x="0" y="0" font-size="' + g.f.tag + '">+1 drop</text></g>');
        // the flask: shadow, glass, liquid (live), stir bar (live), probe
        h.push('<ellipse class="tc2-shadow" cx="' + g.bx + '" cy="' + (g.benchY - 1) + '" rx="' + (g.fw * 0.58) + '" ry="5"/>');
        h.push('<path class="tc2-glassbody" d="' + flaskPath(0) + 'Z"/>');
        h.push('<g clip-path="url(#tc2c-flask)"><path class="tc2-liq" d=""/><path class="tc2-liqtop" d=""/><g class="tc2-blobs"></g><g class="tc2-stir"><rect x="-13" y="-3" width="26" height="6" rx="3"/></g></g>');
        h.push('<g class="tc2-drops"></g><path class="tc2-stream" d=""/>');
        // the probe dips in through the neck beside the burette tip
        var prx = g.bx + g.neckW / 2 - 6, prBottom = g.fy1 - 18;
        h.push('<path class="tc2-cable" d="M' + (prx + 2) + ' ' + (g.fy0 - 24) + 'C' + (prx + 2) + ' ' + (g.fy0 - 70) + ' ' + (g.mtx + 18) + ' ' + (g.mty + g.mh + 40) + ' ' + (g.mtx + 18) + ' ' + (g.mty + g.mh) + '"/>');
        h.push('<rect class="tc2-probe" x="' + (prx - 2.5) + '" y="' + (g.fy0 - 26) + '" width="7" height="' + (prBottom - g.fy0 + 26) + '" rx="3"/><rect class="tc2-probecap" x="' + (prx - 3.5) + '" y="' + (g.fy0 - 32) + '" width="9" height="10" rx="2"/>');
        h.push('<path class="tc2-glassrim" d="' + flaskPath(0) + '"/><path class="tc2-shine" d="M' + (g.bx - g.neckW / 2 + 3) + ' ' + (g.fy0 + 6) + 'V' + (g.coneY - 4) + 'M' + (g.bx - g.fw / 2 + 12) + ' ' + (g.fy1 - 20) + 'L' + (g.bx - g.neckW / 2 - 4) + ' ' + (g.coneY + 14) + '"/>');
        h.push('<path class="tc2-lip" d="M' + (g.bx - g.neckW / 2 - 3) + ' ' + g.fy0 + 'H' + (g.bx + g.neckW / 2 + 3) + '"/>');
        // the meter
        h.push('<rect class="tc2-meter" x="' + g.mtx + '" y="' + g.mty + '" width="' + g.mw + '" height="' + g.mh + '" rx="8"/>');
        h.push('<text class="tc2-mhead" x="' + (g.mtx + 10) + '" y="' + (g.mty + g.f.lab + 5) + '" font-size="' + g.f.lab + '">pH meter</text>');
        var dy = g.mty + g.f.lab + 12;
        h.push('<rect class="tc2-disp" x="' + (g.mtx + 8) + '" y="' + dy + '" width="' + (g.mw - 16) + '" height="' + (g.mh - (dy - g.mty) - 8) + '" rx="4"/>');
        h.push('<text class="tc2-ph" x="' + (g.mtx + g.mw - 16) + '" y="' + (dy + (g.mh - (dy - g.mty) - 8) / 2 + g.f.meter * 0.36).toFixed(1) + '" text-anchor="end" font-size="' + g.f.meter + '"></text>');
        h.push('<text class="tc2-phl" x="' + (g.mtx + 16) + '" y="' + (dy + (g.mh - (dy - g.mty) - 8) / 2 + g.f.lab * 0.36).toFixed(1) + '" font-size="' + g.f.lab + '">pH</text>');
        // the magnifier: lens on the flask with a handle; inside, the particles
        var hx = g.mx - g.R * 0.75, hy = g.my + g.R * 0.75, ang = Math.atan2(g.fy1 - 30 - hy, g.bx - hx);
        h.push('<path class="tc2-lenshandle" d="M' + (g.mx - g.R * 0.7).toFixed(1) + ' ' + (g.my + g.R * 0.7).toFixed(1) + 'L' + (g.mx - g.R * 0.7 - 18).toFixed(1) + ' ' + (g.my + g.R * 0.7 + 18).toFixed(1) + '"/>');
        h.push('<path class="tc2-lensray" d="M' + (g.bx + g.fw * 0.18).toFixed(1) + ' ' + (g.fy1 - g.fh * 0.22).toFixed(1) + 'L' + (g.mx - g.R * 0.98).toFixed(1) + ' ' + (g.my - g.R * 0.2).toFixed(1) + 'M' + (g.bx + g.fw * 0.18).toFixed(1) + ' ' + (g.fy1 - g.fh * 0.22).toFixed(1) + 'L' + (g.mx - g.R * 0.3).toFixed(1) + ' ' + (g.my + g.R * 0.95).toFixed(1) + '"/>');
        h.push('<circle class="tc2-lensbg" cx="' + g.mx + '" cy="' + g.my + '" r="' + (g.R - 2) + '"/>');
        h.push('<g class="tc2-parts" clip-path="url(#tc2c-lens)"></g>');
        h.push('<circle class="tc2-lensrim" cx="' + g.mx + '" cy="' + g.my + '" r="' + g.R + '"/><path class="tc2-lensglare" d="M' + (g.mx - g.R * 0.62).toFixed(1) + ' ' + (g.my - g.R * 0.28).toFixed(1) + 'A' + (g.R * 0.68).toFixed(1) + ' ' + (g.R * 0.68).toFixed(1) + ' 0 0 1 ' + (g.mx - g.R * 0.1).toFixed(1) + ' ' + (g.my - g.R * 0.68).toFixed(1) + '"/>');
        // the key: a small drawing and a count per species, and the scale
        h.push('<g class="tc2-key"></g>');
        svg.innerHTML = h.join('');
        L = {
          cpts: null, curve: svg.querySelector('.tc2-curve'), marks: svg.querySelector('.tc2-marks'), dot: svg.querySelector('.tc2-dot'), indband: svg.querySelector('.tc2-indband'), axx: svg.querySelector('.tc2-axx'),
          burliq: svg.querySelector('.tc2-burliq'), handle: svg.querySelector('.tc2-handle'), blab: svg.querySelector('.tc2-blab'), read: svg.querySelector('.tc2-read'), dropb: svg.querySelector('.tc2-dropb'),
          liq: svg.querySelector('.tc2-liq'), liqtop: svg.querySelector('.tc2-liqtop'), blobs: svg.querySelector('.tc2-blobs'), stir: svg.querySelector('.tc2-stir'), drops: svg.querySelector('.tc2-drops'), stream: svg.querySelector('.tc2-stream'),
          ph: svg.querySelector('.tc2-ph'), parts: svg.querySelector('.tc2-parts'), key: svg.querySelector('.tc2-key')
        };
      }

      /* ---------------------------------------------------- the magnifier's particles */
      // slots: a sunflower spread inside the lens (unit circle), analyte in the first NP, excess titrant in the next NP
      var SLOT = [];
      (function(){ var n = 2 * NP; for(var i = 0; i < n; i++){ var r = 0.8 * Math.sqrt((i + 0.5) / n), th = i * 2.39996 + 0.6; SLOT.push([r * Math.cos(th), r * Math.sin(th), ((i * 1.7) % 6.28) - 3.14]); } })();
      // analyte particles take the slots whose index is even, titrant the odd ones, so both spread over the lens
      function slotXY(i){ var s = SLOT[i]; return [G.mx + s[0] * G.R, G.my + s[1] * G.R, s[2]]; }
      var P = { list: [], anims: [] };   // list: { slot, key, el }
      function molScale(){ return clamp(G.R * 0.17 / Math.max(radiusOf('CH3COOH'), radiusOf('NH4+')), 0.36, 0.62); }
      // what the flask holds at nd drops landed, in particles (each 1/NP of the analyte's moles)
      function want(nd){
        var a = A(), c = Math.min(NP, Math.floor(NP * nd / a.ndEq + 1e-9)), x = nd > a.ndEq ? Math.min(NP, Math.ceil(NP * (nd - a.ndEq) / a.ndEq - 1e-9)) : 0;
        return { conv: c, x: x };
      }
      function anSlot(k){ return 2 * k; } function xSlot(k){ return 2 * k + 1; }
      function newParticle(slot, key){
        var s = slotXY(slot), g = mk('g', 'tc2-p', { transform: 'translate(' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ')' });
        g.innerHTML = molSvg(key, molScale(), s[2]);
        L.parts.appendChild(g);
        return { slot: slot, key: key, el: g };
      }
      function setKey(p, key){ p.key = key; var s = slotXY(p.slot); p.el.innerHTML = molSvg(key, molScale(), s[2]); }
      // the particles drawn for a state, at rest
      function layParticles(nd){
        L.parts.innerHTML = ''; P.list = []; P.anims = []; P.conv = 0; P.x = 0;
        var a = A(), w = want(nd);
        for(var k = 0; k < NP; k++){
          if(a.kind === 'sa'){ if(k >= w.conv) P.list.push(newParticle(anSlot(k), 'H3O+')); }
          else P.list.push(newParticle(anSlot(k), k < w.conv ? a.A1 : a.A0));
        }
        for(k = 0; k < w.x; k++) P.list.push(newParticle(xSlot(k), a.X));
        P.conv = w.conv; P.x = w.x;
      }
      // drawn counts, from the particles in the lens (a particle mid change counts once its H has crossed halfway)
      function drawnCounts(){
        var n = {};
        A().lines.forEach(function(k){ n[k] = 0; });
        P.list.forEach(function(p){ if(p.gone) return; var k = p.shownKey || p.key; if(n[k] != null) n[k]++; });
        return n;
      }
      // start the animations that bring the drawn particles to the wanted counts (one titrant particle at a time)
      function stepParticles(nd, instant){
        var a = A(), w = want(nd);
        while(P.conv < w.conv){
          var k = P.conv++;
          if(instant || K.reduced()){
            if(a.kind === 'sa'){ var gone = P.list.filter(function(p){ return p.slot === anSlot(k); })[0]; if(gone){ gone.el.remove(); P.list.splice(P.list.indexOf(gone), 1); } }
            else { var tg = P.list.filter(function(p){ return p.slot === anSlot(k); })[0]; if(tg) setKey(tg, a.A1); }
          } else P.anims.push({ kind: 'conv', k: k, t0: now(), dur: 620 });
        }
        while(P.x < w.x){
          var j = P.x++;
          if(instant || K.reduced()) P.list.push(newParticle(xSlot(j), a.X));
          else P.anims.push({ kind: 'add', k: j, t0: now(), dur: 420 });
        }
      }
      function frameParticles(tn){
        var a = A(), s = molScale(), live = false;
        P.anims.forEach(function(an){
          var t = clamp((tn - an.t0) / an.dur, 0, 1);
          if(!an.el){
            // the incoming titrant ion, from the lens's top edge
            an.el = mk('g', 'tc2-p is-in'); an.el.innerHTML = molSvg(a.X, s, 0); L.parts.appendChild(an.el);
            if(an.kind === 'conv') an.tgt = P.list.filter(function(p){ return p.slot === anSlot(an.k); })[0];
          }
          var to = an.kind === 'conv' ? slotXY(anSlot(an.k)) : slotXY(xSlot(an.k)), from = [G.mx + (to[0] - G.mx) * 0.3, G.my - G.R * 1.05];
          var tm = an.kind === 'conv' ? Math.min(1, t / 0.55) : t, e = ease(tm);
          var x = lerp(from[0], an.kind === 'conv' ? to[0] + 12 * s : to[0], e), y = lerp(from[1], an.kind === 'conv' ? to[1] - 12 * s : to[1], e);
          an.el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
          if(an.kind === 'conv'){
            if(t >= 0.55 && !an.flipped){
              // they meet: the proton crosses (counted now); the water formed fades
              an.flipped = true;
              if(a.kind === 'sa'){ if(an.tgt){ an.tgt.shownKey = null; an.tgt.gone = true; an.tgt.el.classList.add('is-fade'); } }
              else if(an.tgt) setKey(an.tgt, a.A1);
              an.el.innerHTML = molSvg('H2O', s, 0);
              an.el.classList.add('is-fade');
            }
            if(t >= 1 && an.tgt && an.tgt.gone){ an.tgt.el.remove(); P.list.splice(P.list.indexOf(an.tgt), 1); an.tgt = null; }
          }
          if(t >= 1){
            if(an.kind === 'add'){ an.el.remove(); P.list.push(newParticle(xSlot(an.k), a.X)); }
            else an.el.remove();
            an.done = true;
          } else live = true;
        });
        P.anims = P.anims.filter(function(an){ return !an.done; });
        return live;
      }

      /* ---------------------------------------------------- the moving parts: drops, stream, stir, blobs */
      var flying = [], blobs = [], raf = 0, last = 0, acc = 0, stirA = 0, stirUntil = 0, play = { on: false, to: 0 };
      var FALL = 230;   // ms from the tip to the surface
      var RATE = [0, 4, 20, 60];   // drops per second for Closed, Drip, Flow, Fast
      function effFlow(){ return play.on ? (play.rate || 0) : S.flow; }
      function kick(){ if(!raf) { last = 0; raf = requestAnimationFrame(tick); } }
      function tick(tn){
        raf = 0;
        var dt = last ? Math.min(0.1, (tn - last) / 1000) : 0; last = tn;
        var fl = effFlow();
        if(!play.on && fl > 0 && S.out < ndMax){
          acc += dt * RATE[fl];
          var n = Math.floor(acc); acc -= n;
          for(var i = 0; i < n && S.out < ndMax; i++) release(tn);
          if(S.out >= ndMax){ knob.value(0); setFlow(0); }
        }
        if(play.on){
          while(S.out < play.to) release(tn);
        }
        // drops land
        var landed0 = S.land;
        flying.forEach(function(d){ if(tn - d.t0 >= FALL || K.reduced()){ d.done = true; landOne(tn, true); } });
        if(S.land !== landed0) paintLanded();
        flying = flying.filter(function(d){ return !d.done; });
        if(fl > 0 || flying.length) stirUntil = tn + 1200;
        var spinning = tn < stirUntil;
        if(spinning) stirA += dt * 14;
        var pl = frameParticles(tn);
        blobs = blobs.filter(function(b){ return tn - b.t0 < 700; });
        paintMoving(tn);
        if(fl > 0 || flying.length || spinning || pl || blobs.length || play.on){ raf = requestAnimationFrame(tick); }
        else settled();
      }
      function release(tn){
        S.out++;
        flying.push({ t0: tn });
        again.hidden = false;
        paintBurette();
      }
      function landOne(tn, later){
        S.land++;
        stepParticles(S.land);
        // a drop of titrant colors its spot for a moment where the indicator would turn (the local excess)
        var c = indColor(pHat(Math.min(ndMax, S.land + 20)));
        // only while the flask itself has not turned yet, and a few at a time (a fast pour lands many drops a second)
        if(c && !K.reduced() && blobs.length < 5 && c !== indColor(pHat(S.land))) blobs.push({ t0: tn, c: c, x: G.bx + (Math.random() - 0.5) * G.neckW * 0.6 });
        if(S.land >= A().ndEq) S.reachedEq = true;
        if(!later) paintLanded();
      }
      function paintMoving(tn){
        var g = G, fl = effFlow(), lvl = flaskLevel(A().Va + vol(S.land));
        var dh = [];
        if(fl >= 2 && !K.reduced()) L.stream.setAttribute('d', 'M' + g.bx + ' ' + g.tipY + 'V' + lvl.toFixed(1));
        else L.stream.setAttribute('d', '');
        if(fl < 2) flying.forEach(function(d){ var t = clamp((tn - d.t0) / FALL, 0, 1), y = lerp(g.tipY + 3, lvl - 3, t * t); dh.push('<ellipse class="tc2-drop" cx="' + g.bx + '" cy="' + y.toFixed(1) + '" rx="2.6" ry="3.4"/>'); });
        var h = dh.join(''); if(L.drops.innerHTML !== h) L.drops.innerHTML = h;
        L.stir.setAttribute('transform', 'translate(' + g.bx + ' ' + (g.fy1 - 9) + ') scale(' + Math.cos(stirA).toFixed(3) + ' 1)');
        var bh = blobs.map(function(b){ var t = (tn - b.t0) / 700, r = 6 + 22 * t; return '<circle cx="' + b.x.toFixed(1) + '" cy="' + (lvl + 10 + 14 * t).toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + b.c + '" fill-opacity="' + (0.85 * (1 - t)).toFixed(2) + '"/>'; }).join('');
        if(L.blobs.innerHTML !== bh) L.blobs.innerHTML = bh;
        var hd = fl === 0 ? 0 : fl === 1 ? 30 : fl === 2 ? 60 : 90;
        L.handle.setAttribute('transform', 'translate(' + g.bx + ' ' + g.stopY + ') rotate(' + hd + ')');
      }
      function indColor(ph){
        var d = IND[S.ind], C = COLORS[d.name], f = clamp((ph - d.lo) / (d.hi - d.lo), 0, 1);
        var c = C.a.map(function(v, i){ return lerp(v, C.b[i], f); });
        if(c[3] < 0.04) return null;
        return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + c[3].toFixed(2) + ')';
      }
      function colorWord(ph){ var d = IND[S.ind], C = COLORS[d.name]; return ph < d.lo ? C.words[0] : ph > d.hi ? C.words[2] : C.words[1]; }

      /* ---------------------------------------------------- readouts, from what is drawn */
      function paintBurette(){
        var g = G, y = lev(S.out), tx = g.bx - g.tubeW / 2;
        L.burliq.setAttribute('y', y.toFixed(1)); L.burliq.setAttribute('height', Math.max(0, g.tubeY1 - y).toFixed(1));
        var t = f2(vol(S.out)) + ' mL', rt = L.read.querySelector('text'), tw = measure(t, g.f.tag, 800);
        var rx = g.bx + g.tubeW / 2 + 8;
        rt.textContent = t; rt.setAttribute('x', (rx + 6).toFixed(1)); rt.setAttribute('y', (y + g.f.tag * 0.36).toFixed(1));
        L.read.querySelector('path').setAttribute('d', 'M' + (g.bx + g.tubeW / 2 - 2) + ' ' + y.toFixed(1) + 'H' + (rx + 3));
        L.read.setAttribute('data-w', tw);
      }
      function paintLanded(){
        var g = G, a = A(), nd = S.land, ph = pHat(nd), v = vol(nd);
        // the meter
        L.ph.textContent = f2(ph);
        // the flask liquid
        var lvl = flaskLevel(a.Va + v), hw = halfW(lvl), c = indColor(ph);
        L.liq.setAttribute('d', 'M' + (g.bx - hw - 2) + ' ' + lvl.toFixed(1) + 'H' + (g.bx + hw + 2) + 'V' + (g.fy1 + 2) + 'H' + (g.bx - hw - 2) + 'Z');
        L.liq.style.fill = c || '';
        L.liq.classList.toggle('is-tint', !!c);
        L.liqtop.setAttribute('d', 'M' + (g.bx - hw + 1) + ' ' + lvl.toFixed(1) + 'H' + (g.bx + hw - 1));
        // the curve to here, its dot, and the marks passed
        // the curve to here: a point every drop where it is steep, every couple of pixels where it is flat; the points
        // already drawn are kept and only the new ones added (a fast pour lands many drops a frame)
        var cv = curve(), C = L.cpts || (L.cpts = { n: 0, s: '', id: null });
        if(C.id !== a.id || nd < C.n){ C.n = 0; C.s = ''; C.id = a.id; C.lastX = -9; C.lastY = -9; }
        for(var n = C.n; n < nd; n++){ var x = gxOf(vol(n)), y = gyOf(cv[n]); if(Math.abs(x - C.lastX) >= 1.5 || Math.abs(y - C.lastY) >= 1.5){ C.s += (C.s ? ' ' : '') + x.toFixed(1) + ',' + y.toFixed(1); C.lastX = x; C.lastY = y; } }
        C.n = nd;
        L.curve.setAttribute('points', (C.s ? C.s + ' ' : '') + gxOf(v).toFixed(1) + ',' + gyOf(ph).toFixed(1));
        L.dot.setAttribute('cx', gxOf(v).toFixed(1)); L.dot.setAttribute('cy', gyOf(ph).toFixed(1));
        paintMarks(nd);
        paintKey();
        paintCause();
      }
      function markList(){
        var a = A(), out = [];
        if(a.kind !== 'sa') out.push({ id: 'half', nd: a.ndEq / 2, t: '½ equivalence', t2: 'pH ' + f2(pHat(a.ndEq / 2)) + ' ≈ pKa' });
        out.push({ id: 'eq', nd: a.ndEq, t: 'Equivalence', t2: 'pH ' + f2(pHat(a.ndEq)) });
        return out;
      }
      function paintMarks(nd){
        var g = G, a = A(), h = [];
        markList().forEach(function(m){
          if(nd < m.nd) return;
          var x = gxOf(vol(m.nd)), y = gyOf(pHat(m.nd)), fs = g.f.tag;
          var w1 = measure(m.t, fs, 800), w2 = measure(m.t2, fs, 800), w = Math.max(w1, w2);
          // the half point sits on a flat stretch: label above (weak acid) or below (weak base); equivalence on the
          // steep rise: label to its right, or to its left when there is no room
          var lx, ly, anchor = 'start';
          if(m.id === 'half'){ lx = x - w / 2; ly = a.up ? y - fs * 2.8 - 8 : y + fs + 12; }
          else { lx = x + 12; ly = a.up ? y + fs * 0.4 : y - fs * 1.3; if(lx + w > g.gx1 - 4){ lx = x - 12 - w; } }
          lx = clamp(lx, g.gx0 + 10, g.gx1 - w - 4);
          h.push('<path class="tc2-mline" d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'V' + g.gy1 + '"/>');
          h.push('<rect class="tc2-mbg" x="' + (lx - 4).toFixed(1) + '" y="' + (ly - fs).toFixed(1) + '" width="' + (w + 8).toFixed(1) + '" height="' + (fs * 2.9 + 4).toFixed(1) + '" rx="5"/>');
          h.push('<text class="tc2-mt is-' + m.id + '" x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" font-size="' + fs + '">' + esc(m.t) + '</text>');
          h.push('<text class="tc2-mt2 is-' + m.id + '" x="' + lx.toFixed(1) + '" y="' + (ly + fs * 1.8).toFixed(1) + '" font-size="' + fs + '">' + esc(m.t2) + '</text>');
          h.push('<circle class="tc2-mdot is-' + m.id + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5"/>');
        });
        var s = h.join(''); if(L.marks.innerHTML !== s) L.marks.innerHTML = s;
      }
      function paintKey(){
        var g = G, a = A(), n = drawnCounts(), s = molScale() * 0.9, h = [];
        a.lines.forEach(function(k, i){
          var y = g.ky + i * g.keyLH;
          h.push('<g class="tc2-krow' + (n[k] === 0 ? ' is-zero' : '') + '" data-k="' + k + '"><g transform="translate(' + (g.kx + 10) + ' ' + (y - g.f.key * 0.3).toFixed(1) + ')">' + molSvg(k, s, 0) + '</g><text class="tc2-kt" x="' + (g.kx + 26) + '" y="' + y.toFixed(1) + '" font-size="' + g.f.key + '">' + esc(NAME[k]) + ' ' + n[k] + '</text></g>');
        });
        var ys = g.ky + a.lines.length * g.keyLH;
        h.push('<text class="tc2-kscale" x="' + g.kx + '" y="' + ys.toFixed(1) + '" font-size="' + (g.f.key - 1) + '">1 particle = ' + fx(a.Ca * a.Va / NP, 2) + ' mmol</text>');
        var st = h.join(''); if(L.key.innerHTML !== st) L.key.innerHTML = st;
      }
      function phaseOf(nd){
        var a = A(), e = a.ndEq;
        if(nd === 0) return 'start';
        if(a.kind !== 'sa' && nd === e / 2) return 'half';
        if(nd < e) return a.kind === 'sa' ? 'before' : nd < e / 2 ? 'early' : 'late';
        if(nd === e) return 'eq';
        return 'after';
      }
      function causeParts(nd){
        var a = A(), ph = pHat(nd), v = f2(vol(nd)) + ' mL', P0 = NAME[a.A0], P1 = a.A1 ? NAME[a.A1] : '', X = NAME[a.X], ph2 = 'pH ' + f2(ph), ph0 = a.up ? 'acid' : 'base';
        switch(phaseOf(nd)){
          case 'start': return a.kind === 'sa' ? [{ t: '0 mL', role: 'ink' }, { t: 'HCl fully ionized', role: 'acid' }, { t: ph2, role: 'ph' }]
            : [{ t: '0 mL', role: 'ink' }, { t: 'only ' + P0 + ', a weak ' + ph0, role: a.up ? 'acid' : 'base' }, { t: ph2, role: 'ph' }];
          case 'before': return [{ t: v, role: 'ink' }, { t: X + ' uses up H₃O⁺', role: 'tit' }, { t: ph2, role: 'ph' }];
          case 'early': return [{ t: v, role: 'ink' }, { t: 'more ' + P0 + ' than ' + P1, role: 'pair' }, { t: ph2 + (a.up ? ' < pKa' : ' > pKa'), role: 'ph' }];
          case 'half': return [{ t: v, role: 'ink' }, { t: '[' + P0 + '] = [' + P1 + ']', role: 'pair' }, { t: ph2 + ' ≈ pKa ' + f2(a.pKa), role: 'ph' }];
          case 'late': return [{ t: v, role: 'ink' }, { t: 'more ' + P1 + ' than ' + P0, role: 'pair' }, { t: ph2 + (a.up ? ' > pKa' : ' < pKa'), role: 'ph' }];
          case 'eq': return a.kind === 'sa' ? [{ t: v + ' equivalence', role: 'eq' }, { t: 'all H₃O⁺ used', role: 'tit' }, { t: ph2, role: 'ph' }]
            : [{ t: v + ' equivalence', role: 'eq' }, { t: 'all ' + P0 + ' → ' + P1, role: 'pair' }, { t: ph2, role: 'ph' }];
          default: return [{ t: v, role: 'ink' }, { t: X + ' left over', role: 'tit' }, { t: ph2, role: 'ph' }];
        }
      }
      var takeT = 0;
      function paintCause(){
        var nd = S.land, parts = causeParts(nd);
        cause.set(parts);
        S.took = false;
        clearTimeout(takeT);
        if(!raf){ live.textContent = cause.text(); svg.setAttribute('aria-label', describe()); }
      }
      // once the drops settle at or past equivalence, the takeaway (it gives way to the next drop)
      function settled(){
        var a = A();
        L.handle.setAttribute('transform', 'translate(' + G.bx + ' ' + G.stopY + ') rotate(' + (S.flow === 0 ? 0 : S.flow * 30) + ')');
        live.textContent = cause.text(); svg.setAttribute('aria-label', describe());
        if(S.mode !== 'explore') return;
        clearTimeout(takeT);
        if(S.land === a.ndEq || (S.land > a.ndEq && !S.took && S.land - a.ndEq <= 2)){
          takeT = setTimeout(function(){ if(S.land >= a.ndEq && !raf && effFlow() === 0){ cause.take(a.up ? 'The steep rise is the equivalence point; its pH depends on what is left in the flask.' : 'The steep drop is the equivalence point; its pH depends on what is left in the flask.'); S.took = true; } }, 1100);
        }
      }
      function describe(){
        var a = A(), nd = S.land, ph = pHat(nd), n = drawnCounts();
        return 'A burette of 0.100 M ' + a.titrant + ' over a flask of 25.00 mL of 0.100 M ' + a.analyte + ' with ' + IND[S.ind].name + '. ' + f2(vol(nd)) + ' mL added, pH ' + f2(ph) + ', the liquid ' + colorWord(ph) + '. The magnifier shows ' + a.lines.map(function(k){ return n[k] + ' ' + NAME[k]; }).join(', ') + '.';
      }
      function paintAll(){
        var a = A(), g = G;
        // the titrant label, above the tube
        var lt = '0.100 M ' + a.titrant, tw = measure(lt, g.f.lab, 900), lx = clamp(g.bx - tw / 2 - 8, 6, g.W - tw - 22), ly = g.tubeY0 - 10 - (g.f.lab + 9) - 9;
        var lr = L.blab.querySelector('rect'), ltx = L.blab.querySelector('text');
        ly = Math.max(4, ly);
        lr.setAttribute('x', lx); lr.setAttribute('y', ly); lr.setAttribute('width', tw + 16); lr.setAttribute('height', g.f.lab + 9);
        ltx.setAttribute('x', lx + 8); ltx.setAttribute('y', ly + g.f.lab + 1); ltx.textContent = lt;
        L.blab.setAttribute('class', 'tc2-blab is-' + (a.up ? 'base' : 'acid'));
        L.burliq.setAttribute('class', 'tc2-burliq is-' + (a.up ? 'base' : 'acid'));
        L.axx.textContent = a.titrant + ' added (mL)';
        // the drop pill, right of the tip under the knob's track
        var dw = measure('+1 drop', g.f.tag, 800) + 20, dx = g.bx - 12 - dw, dyy = g.tipY + 12;
        var dr = L.dropb.querySelector('rect'), dt = L.dropb.querySelector('text');
        dr.setAttribute('x', dx); dr.setAttribute('y', dyy); dr.setAttribute('width', dw); dr.setAttribute('height', 24);
        dt.setAttribute('x', dx + 10); dt.setAttribute('y', dyy + 12 + g.f.tag * 0.36);
        if(dropTap) dropTap.place([dx - 4, dyy - 10, dw + 8, 44]);
        // the indicator band on the pH axis
        var d = IND[S.ind];
        L.indband.setAttribute('y', gyOf(d.hi).toFixed(1)); L.indband.setAttribute('height', (gyOf(d.lo) - gyOf(d.hi)).toFixed(1));
        L.indband.style.fill = indColor(d.hi) || '';
        paintBurette(); layParticles(S.land); paintLanded(); paintMoving(now());
      }

      /* ---------------------------------------------------- controls */
      var knob = null, dropTap = null;
      function makeControls(){
        if(knob) knob.el.remove(); if(dropTap) dropTap.el.remove();
        var g = G;
        knob = K.drag(layer, { key: 'apchem-titration-cock', label: 'Stopcock: how fast titrant flows', min: 0, max: 3, step: 1, value: S.flow, track: g.track,
          valuetext: function(v){ return ['Closed', 'Drip', 'Flow', 'Fast'][v]; }, tag: function(v){ return ['Closed', 'Drip', 'Flow', 'Fast'][v]; }, tagSide: 'down',
          onInput: function(v){ hideCue(true); tourDid('cock'); setFlow(v); } });
        knob.el.classList.add('tc2-knob');
        dropTap = K.tap(layer, { label: 'Add one drop (0.05 mL)', chip: false, box: [0, 0, 10, 10], onClick: function(){ hideCue(true); if(play.on) return; if(S.out < ndMax){ release(now()); kick(); } } });
        dropTap.el.classList.add('tc2-tap');
      }
      function setFlow(v){
        S.flow = v;
        if(v > 0 && play.on){ player.stop(); playing(false); }
        if(v > 0){ acc = 0.999; kick(); }
        else if(!raf) settled();
      }
      function playing(on){
        play.on = !!on && player.playing();
        knob.el.classList.toggle('is-off', play.on);
        knob.input.disabled = play.on;
        if(play.on){ S.flow = 0; kick(); }
      }
      function playTo(nd){
        nd = clamp(nd, 0, ndMax);
        var a = A(), near = [a.ndEq / 2, a.ndEq].some(function(x){ return Math.abs(nd - x) < 24; });
        play.rate = near ? 1 : 3;
        play.to = nd;
        if(K.reduced()){ while(S.out < nd) release(now()); flying.forEach(function(){ landOne(now()); }); flying = []; }
        kick();
      }

      /* ---------------------------------------------------- picking, starting over, cross fades */
      function fadeSwap(soft){ { sceneBox.classList.remove('is-swap'); void sceneBox.offsetWidth; sceneBox.classList.add(soft ? 'is-swap-soft' : 'is-swap'); setTimeout(function(){ sceneBox.classList.remove('is-swap', 'is-swap-soft'); }, 360); } }
      function stopAll(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } if(player.playing()) player.stop(); play.on = false; knob && (knob.input.disabled = false, knob.el.classList.remove('is-off')); flying = []; blobs = []; acc = 0; }
      function pick(id){
        var i = AN.map(function(a){ return a.id; }).indexOf(id); if(i < 0) return;
        stopAll(); S.ai = i; S.out = 0; S.land = 0; S.flow = 0; S.reachedEq = false; knob.value(0);
        S.ind = indexOfInd(A().ind); indSel.value = String(S.ind);
        again.hidden = true;
        fadeSwap(); paintAll(); refHtml(); settled();
      }
      function startOver(quiet){
        stopAll(); S.out = 0; S.land = 0; S.flow = 0; S.reachedEq = false; knob.value(0);
        again.hidden = true;
        if(!quiet) fadeSwap(); paintAll(); refHtml(); settled();
        player.paint && player.paint();
      }
      // leave mid pour (Test yourself, another tab): finish every drop already released, stop the flow
      function snap(){
        if(raf){ cancelAnimationFrame(raf); raf = 0; }
        if(player.playing()) player.stop();
        play.on = false; S.flow = 0; if(knob){ knob.value(0); knob.input.disabled = false; knob.el.classList.remove('is-off'); }
        flying.forEach(function(){ S.land++; }); flying = []; blobs = []; acc = 0;
        if(G){ layParticles(S.land); paintLanded(); paintMoving(now()); }
      }

      /* ---------------------------------------------------- layout */
      function layoutNow(force){
        var r0 = sceneBox.getBoundingClientRect(), W = Math.round(r0.width);
        if(!W || (!force && W === lastW && G)){ if(cue.active()) cue.place(); return; }
        lastW = W;
        snap();
        G = geo(W);
        sceneBox.style.height = G.H + 'px';
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H); svg.setAttribute('width', W); svg.setAttribute('height', G.H);
        sceneBox.classList.toggle('is-narrow', !G.wide);
        drawStatic(); makeControls(); paintAll(); settled();
        if(cue.active()) cue.place();
      }

      /* ---------------------------------------------------- cue and tour */
      var cue = K.cue(layer, { key: 'apchem-titration-cock', text: 'Drag to pour', side: 'right', at: function(){ if(!G) return [0, 0]; return [G.track[2] + 2, G.stopY]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
      function rectOf(x, y, w, h){ var r0 = svg.getBoundingClientRect(), k = r0.width / G.W; return { left: r0.left + x * k, top: r0.top + y * k, right: r0.left + (x + w) * k, bottom: r0.top + (y + h) * k, width: w * k, height: h * k }; }
      var tour = K.tour({ key: 'apchem-titration', label: 'Show me how', steps: [
        { id: 'cock', text: 'Drag the stopcock open. Drip adds one drop at a time; close it to stop.', target: function(){ return knob ? knob.el.querySelector('.tk2-knob') : sceneBox; } },
        { id: 'lens', text: 'The magnifier shows what each drop does to the particles in the flask.', target: function(){ return G ? rectOf(G.mx - G.R, G.my - G.R, 2 * G.R, 2 * G.R) : sceneBox; } },
        { id: 'curve', text: 'The curve draws as you pour. Halfway to equivalence, pH = pKa; at equivalence it jumps.', target: function(){ return G ? rectOf(G.gx0, G.gy0, G.gx1 - G.gx0, G.gy1 - G.gy0) : sceneBox; } }],
        onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

      /* ---------------------------------------------------- "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec tc2-ref';
      function refHtml(){
        var a = A(), rows = [], marks = [0, 5, 10, a.ndEq / 2 * DROP, 20, 24, a.veq - 0.1, a.veq, a.veq + 0.1, 26, 30, 40, 50];
        marks.forEach(function(v){ var nd = Math.round(v / DROP); rows.push('<tr' + (nd === a.ndEq || nd === a.ndEq / 2 ? ' class="hl"' : '') + '><td>' + f2(v) + '</td><td>' + f2(pHat(nd)) + '</td><td>' + esc(colorWord(pHat(nd))) + '</td></tr>'); });
        var pk = a.pKa != null ? f2(a.pKa) : '', HA = a.A1 ? NAME[a.A0] : '', AA = a.A1 ? NAME[a.A1] : '';
        var c0 = a.kind === 'wa' ? 'K<sub>a</sub> of CH₃COOH = 1.8 × 10⁻⁵, so pK<sub>a</sub> = ' + pk + '.' : a.kind === 'wb' ? 'K<sub>b</sub> of NH₃ = 1.8 × 10⁻⁵, so pK<sub>a</sub> of NH₄⁺ = 14.00 − pK<sub>b</sub> = ' + pk + '.' : 'HCl is a strong acid: no K<sub>a</sub> to read, and no half-equivalence pH = pK<sub>a</sub>.';
        ref.innerHTML = '<p class="tc2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>' +
          '<h3 class="ls-title-l">What is on the bench</h3><p>The flask holds 25.00 mL of 0.100 M ' + esc(a.analyte) + ' (2.50 mmol) and a few drops of indicator: each flask starts with the one whose color change brackets its equivalence point (bromothymol blue for HCl, pH 7.00; phenolphthalein for acetic acid, pH 8.72; methyl red for ammonia, pH 5.28). The menu lets you try the others. The burette holds 0.100 M ' + esc(a.titrant) + '; a drop is 0.05 mL. Drag the stopcock: Drip lets four drops a second fall, Flow and Fast pour a thin stream. "+1 drop" adds one. Read the burette at the bottom of the meniscus, to two decimal places. Watch it pours the whole titration for you and stops a moment at the half-equivalence point and at the equivalence point.</p>' +
          '<h3 class="ls-title-l">The magnifier</h3><p>Each particle stands for 1/10 of the ' + esc(a.analyte) + ' at the start (0.25 mmol). ' + (a.kind === 'sa' ? 'HCl is fully ionized, so the flask holds H₃O⁺ (and Cl⁻). Each OH⁻ that comes in takes an H⁺ from an H₃O⁺, and both leave as water: H₃O⁺ + OH⁻ → 2 H₂O.' : a.kind === 'wa' ? 'Each OH⁻ that comes in takes the H⁺ from a CH₃COOH, which becomes CH₃COO⁻; the water formed joins the water already there: CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O.' : 'Each H₃O⁺ that comes in gives its H⁺ to an NH₃, which becomes NH₄⁺: NH₃ + H₃O⁺ → NH₄⁺ + H₂O.') + ' Past the equivalence point nothing is left to react, so each ' + NAME[a.X] + ' stays. A particle changes once a whole particle\'s worth has reacted, and any titrant left over shows as at least one particle, so the picture rounds: read the exact amounts from the volumes. Not drawn: water itself and the spectator ' + (a.spect.indexOf('and') > 0 ? 'ions ' : 'ion ') + a.spect + '. The few ions a weak acid or base makes with water on its own are too few to draw at this scale.</p>' +
          '<h3 class="ls-title-l">Reading the curve</h3><ul class="tc2-list"><li><b>Equivalence point</b> (' + f2(a.veq) + ' mL): the moles of ' + esc(a.titrant) + ' added equal the moles of ' + esc(a.analyte) + ' at the start. It sits in the middle of the steep ' + (a.up ? 'rise' : 'drop') + '. Its pH depends on what is left: ' + (a.kind === 'sa' ? 'only Na⁺ and Cl⁻, which do not react with water, so pH 7.00.' : a.kind === 'wa' ? 'CH₃COO⁻, a weak base, so the pH is above 7 (' + f2(pHat(a.ndEq)) + ').' : 'NH₄⁺, a weak acid, so the pH is below 7 (' + f2(pHat(a.ndEq)) + ').') + '</li>' +
          (a.kind === 'sa' ? '' : '<li><b>Half-equivalence point</b> (' + f2(a.veq / 2) + ' mL): half the ' + HA + ' has become ' + AA + ', so [' + HA + '] = [' + AA + ']. Henderson-Hasselbalch, pH = pK<sub>a</sub> + log([' + (a.kind === 'wa' ? AA : HA) + '] / [' + (a.kind === 'wa' ? HA : AA) + ']), gives pH = pK<sub>a</sub> + log 1 = pK<sub>a</sub>. That is how pK<sub>a</sub> is read off a curve. ' + c0 + '</li>' +
          '<li><b>Buffer region</b>: both forms are present, so the pH changes slowly; the curve is flattest at the half-equivalence point.</li>') + '</ul>' +
          '<h3 class="ls-title-l">Endpoint and equivalence point</h3><p>The <b>equivalence point</b> is where the moles match. The <b>endpoint</b> is where the indicator changes color. A good indicator changes color on the steep part, so the endpoint falls within a drop or two of the equivalence point. The colored strip on the pH axis is the chosen indicator\'s range. Each drop of titrant colors its spot for a moment near the endpoint, where the titrant is still in excess before the swirl mixes it in.</p>' +
          '<div class="table-wrap" tabindex="0" role="region" aria-label="Indicators"><table class="chem-data"><caption>Indicators and the pH where each changes color</caption><thead><tr><th scope="col">Indicator</th><th scope="col">Range (pH)</th><th scope="col">Colors</th></tr></thead><tbody>' +
          IND.map(function(d){ var C = COLORS[d.name]; return '<tr><td>' + esc(d.name) + '</td><td>' + fx(d.lo, 1) + ' to ' + fx(d.hi, 1) + '</td><td>' + C.words[0] + ' to ' + C.words[2] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<h3 class="ls-title-l">This titration, point by point</h3><div class="table-wrap" tabindex="0" role="region" aria-label="pH at each volume"><table class="chem-data tc2-tbl"><caption>25.00 mL of 0.100 M ' + esc(a.analyte) + ' with 0.100 M ' + esc(a.titrant) + ', ' + esc(IND[S.ind].name) + '</caption><thead><tr><th scope="col">' + esc(a.titrant) + ' added (mL)</th><th scope="col">pH</th><th scope="col">Color</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' +
          '<p>Every pH here is solved exactly from the charge balance with water (K<sub>w</sub> = 1.0 × 10⁻¹⁴ at 25 °C), the added volume included; on the exam you would use the weak acid or base equilibrium at the start and at equivalence, Henderson-Hasselbalch in the buffer region, and the excess strong acid or base after equivalence.</p>' +
          '<h3 class="ls-title-l">' + esc(data.howItWorksTitle || 'How Test yourself checks') + '</h3>' + T.wrapTables(data.howItWorks) +
          '<p class="bt-small">Notes: <a href="../notes/acid-base-titrations.html">Acid-base titrations</a></p>';
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(startTour, 60); });

      /* ================================================== TEST YOURSELF: the reader drill, unchanged */
      var qz = document.createElement('div'); qz.className = 'bt-pane bt-pane-quiz tc2-quiz';
      app.appendChild(qz);
      quiz(qz, data, M);
      var drillStage = ctx.studio ? ctx.studio.root.querySelector('.ls-drill-stage') : null, drillDock = ctx.studio ? ctx.studio.root.querySelector('.ls-drill') : qz.querySelector('.cd-problem');
      if(ctx.studio){ var dab = ctx.studio.root.querySelector('.bt-about'); if(dab) dab.remove(); }
      function shownMode(mode){
        S.mode = mode;
        tour.stop();
        stage.setAttribute('data-view', mode);
        if(mode !== 'explore'){ hideCue(false); clearTimeout(takeT); snap(); return; }
        setTimeout(function(){ layoutNow(); if(!tour.active()) cue.show(); if(cue.active()) cue.place(); }, 30);
      }
      ctx.kit2 = { stage: stage, ref: ref, onShow: shownMode,
        parts: [{ value: 'quiz', label: 'Problems', placed: true, stage: drillStage, dock: drillDock }],
        about: [(function(){ var d = document.createElement('div'); d.className = 'bt-intro'; d.innerHTML = '<p><b>Explore:</b> open the burette\'s stopcock and titrate a strong acid, a weak acid or a weak base. Watch the pH jump at the equivalence point and read pH = pK<sub>a</sub> halfway there, while the magnifier shows the particles change.</p><p><b>Test yourself:</b></p>' + data.intro; return d; })()],
        start: function(){ try{ if(/[?&#]seed=\d+/.test(location.search + location.hash) || /^#quiz\b/.test(location.hash)) return { mode: 'quiz', part: 'quiz' }; }catch(e){} return null; } };
      refHtml();
      if(!ctx.studio){ app.insertBefore(stage, app.firstChild); app.insertBefore(ref, stage.nextSibling); shownMode('explore'); }
      if(window.IntersectionObserver) new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting && S.mode === 'explore' && (raf || S.flow)) snap(); }); }).observe(sceneBox);
      document.addEventListener('visibilitychange', function(){ if(document.hidden) snap(); });
      if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(G) layoutNow(true); });
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(); }, 50); }).observe(sceneBox); }
      else window.addEventListener('resize', function(){ layoutNow(); });
      // for the sweep and the frames check (scripts/tools-v2/chem-titration-sweep.mjs): the drawn state
      window.__tc2 = {
        G: function(){ return G; }, busy: function(){ return !!raf || flying.length > 0 || P.anims.length > 0; },
        state: function(){ return { ai: S.ai, out: S.out, land: S.land, flow: S.flow, ind: S.ind, id: A().id, ndEq: A().ndEq }; },
        pH: function(nd){ return pHat(nd); }, counts: drawnCounts, want: want, analyte: function(){ return A(); }, phase: phaseOf, f2: f2,
        level: function(){ return lev(S.out); }, flaskLevel: function(){ return flaskLevel(A().Va + vol(S.land)); },
        set: function(nd){ snap(); S.out = S.land = clamp(nd, 0, ndMax); S.reachedEq = S.land >= A().ndEq; again.hidden = S.out === 0; paintBurette(); layParticles(S.land); paintLanded(); settled(); },
        drop: function(){ release(now()); kick(); }, flowTo: function(v){ knob.value(v, true); }, snap: snap, mols: function(){ return P.list.map(function(p){ return { key: p.key, slot: p.slot }; }); }
      };
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }

  /* ================================================== the reader drill (Test yourself), as before the rebuild */
  // plot() geometry (chem-tools.js): left 66, right 16, top 16, bottom 56.
  var W = 560, H = 330, L = 66, PW = W - 66 - 16, PT = 16, PH = H - 16 - 56;
  function geom(host){ var f = T.fitBox(host, 560, 330, { w: 220, h: 150 }); W = f.w; H = f.h; PW = W - L - 16; PH = H - PT - 56; return { W: W, PW: PW, ys: PH < 140 ? 4 : 2 }; }
  function quiz(app, data, M){
    var F = T.F, cur = null, marker = null, marks = [], api = null;
    var ro = null;    // redraws the curve when its box changes size on a phone
    var fig = null;   // the figure's host: it moves to the stage in the Tool Studio
    function draw(){
      var p = cur, host = fig && fig.querySelector('.tc-plot');
      if(!host) return;
      var pts = [];
      marks.forEach(function(m){ pts.push({ x: m.v, y: M.titration.pH(p.sys, m.v), cls: 's3', square: true }); });
      if(p.point && p.showPoint) pts.push({ x: p.point.v, y: p.point.pH, cls: 's4' });
      if(marker != null) pts.push({ x: marker, y: M.titration.pH(p.sys, marker), cls: 's2' });
      var gm = geom(host);
      host.innerHTML = T.plot({ w: W, h: H, title: 'Titration curve: pH against volume of ' + p.titrant + ' added, from 0 to ' + p.vmax + ' mL. ' + (marker != null ? 'Marker at ' + F(marker, 1) + ' mL, pH ' + F(M.titration.pH(p.sys, marker), 2) + '.' : ''),
        x: { label: 'Volume of ' + p.titrant + ' added', unit: 'mL', min: 0, max: p.vmax, step: T.niceStep(p.vmax, 6) },
        y: { label: 'pH', min: 0, max: 14, step: gm.ys },
        curves: [{ cls: 's1', points: p.curve }], points: pts, vline: marker != null ? { x: marker, cls: 's2' } : null });
      var svg = host.querySelector('svg');
      svg.addEventListener('click', function(e){
        if(!api || !api.setVol) return;
        var b = svg.getBoundingClientRect(), x = (e.clientX - b.left) * gm.W / b.width;
        api.setVol((x - L) / gm.PW * p.vmax);
      });
      var out = fig.querySelector('.tc-read');
      if(out) out.textContent = marker != null ? 'Marker: ' + F(marker, 1) + ' mL, pH ' + F(M.titration.pH(p.sys, marker), 2) : '';
    }
    T.drill(app, data, {
      slug: 'titration-curve-reader',
      generate: function(r, ctx){ var p = M.titration.generate(r, ctx); p.titrant = ctx.titrant; return p; },
      types: [{ value: 'sa', label: KIND.sa }, { value: 'wa', label: KIND.wa }, { value: 'wb', label: KIND.wb }, { value: 'di', label: KIND.di }],
      typeLabel: 'Kind of titration',
      title: function(p){ return KIND[p.sys.kind]; },
      newLabel: 'New curve',
      extra: function(host, p, a){
        cur = p; marker = null; marks = []; api = a; p.showPoint = false; fig = host;
        host.innerHTML = '<figure class="tc-fig"><div class="tc-plot"></div><figcaption class="bt-small tc-read" aria-hidden="true"></figcaption></figure>';
        host.classList.add('tc-pin');
        if(ro) ro.disconnect();
        ro = T.watchBox(host.querySelector('.tc-plot'), draw);
        // The ranges sit below the steps, behind a tap (each indicator choice repeats its range), so on a phone the pinned curve stays right above the step being answered.
        a.area.querySelector('.cd-steps').insertAdjacentHTML('afterend', '<details class="tc-ind"><summary>Indicator color ranges</summary>' + T.dataTable(['Indicator', 'Color change range (pH)'], M.titration.INDICATORS.map(function(d){ return [d.name, F(d.lo, 1) + ' to ' + F(d.hi, 1)]; }), 'Indicators') + '</details>');
        draw();
      },
      onVol: function(v){ marker = v; draw(); },
      onStep: function(s){
        if(s.kind === 'vol'){ marks.push({ v: s.cell.answer }); marker = null; }
        // The species question that follows marks its point on the curve.
        if(s.key === 'indicator') cur.showPoint = true;
        draw();
      }
    });
  }

  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApChemBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; document.head.appendChild(sc);
  }
})();
