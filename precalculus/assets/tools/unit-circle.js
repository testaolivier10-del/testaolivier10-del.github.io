/* Unit circle (simulator, free; docs/apprecalc-spec.md section 6). OWNED BY THIS TOOL ONLY. Model:
   ApPrecalcMath.unitCircle (precalculus/assets/tools/math/unit-circle.js); math text ApPrecalcTex.

   EXPLORE (tools v2, docs/tools-v2-pcalc-unit-circle-brief.md), on the shared kit (assets/course/tool-kit2.js) through
   the course adapter ApPrecalcTools.studioKit2. A bicycle wheel of radius 1 stands on a stand; its valve is P, the
   main control (K.handle on the rim). As P turns through θ, a green measuring tape wraps the rim from (1, 0) to P and
   the same length of tape lies flat on the θ axis of the graph paper beside it: radians are arc length. Two tabs:
     1. Sine and cosine: the reference triangle (cos θ the blue across, sin θ the red height); the graphs of sine and
        cosine grow on the paper up to θ, with the two values as bars at θ (on a wide screen the paper uses the
        wheel's own scale, so the height line from P runs level to the sine bar).
     2. Tangent: a beam from the hub through the valve meets a post standing at x = 1; the post's height there is
        tan θ, the slope of OP; the tangent graph grows beside it, undefined where OP is vertical.
   The cause line (K.cause) reads the drawn state. "Unroll one turn" (K.player) turns P once around, holding at each
   quarter turn, and ends on the takeaway. "?" holds the table of special angles (a row moves P there), how it works
   and the keys.

   TEST YOURSELF (the shared drill, deeper since tools v2): radians as arc length, sine and cosine as coordinates
   (every special angle, coterminal angles, degrees), a ray through a point, exact values from the reference angle,
   the graphs from the circle, degrees and radians with coterminal angles. Record ids unit-circle:<context>:<step>;
   ?seed= and #quiz open it. */
(function(){
  'use strict';
  var T = window.ApPrecalcTools, M = window.ApPrecalcMath, P = window.ApPrecalcPlot, X = window.ApPrecalcTex;
  (function(){
    var app = document.getElementById('app');
    if(app && !app.getAttribute('data-details-title')) app.setAttribute('data-details-title', 'Exact values');
  })();
  if(!T || !M || !M.unitCircle || M.unitCircle.stub || !P) return;
  var UC = M.unitCircle, esc = T.esc, PI = Math.PI, TAU = 2 * PI, NS = 'http://www.w3.org/2000/svg', D2R = PI / 180, uid = 0;
  function tex(s){ return X ? X.render(s) : esc(s); }
  function html(s){ return X ? X.html(s) : s; }
  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
  function el(tag, cls, h){ var e = document.createElement(tag); if(cls) e.className = cls; if(h != null) e.innerHTML = h; return e; }
  function txt(x, y, s, cls, anchor, extra){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + cls + '" text-anchor="' + (anchor || 'middle') + '"' + (extra || '') + '>' + s + '</text>'; }
  function now(){ return window.performance ? performance.now() : Date.now(); }

  /* ======================================================= EXPLORE (tools v2) */
  /* What the student reads for an angle: exact at a special angle; else whole degrees (a drag snaps to them) and
     radians to three decimals. */
  function degOf(th){ var d = th / D2R, r = Math.round(d); return Math.abs(d - r) < 1e-6 ? r + '°' : '≈ ' + r + '°'; }
  function angWords(th){
    var a = UC.at(th), sp = a.special;
    if(sp) return sp.m === 0 ? '0' : sp.text + ' = ' + (sp.m * 15) + '°';
    return degOf(th) + ' ≈ ' + UC.n3(th);
  }
  function valOf(th, k){
    var a = UC.at(th), sp = a.special;
    if(sp){ var v = sp[k]; return v.undef ? null : v.text; }
    var n = a[k];
    return isFinite(n) ? '≈ ' + UC.n3(n) : null;
  }
  function eqOf(th, k){ var v = valOf(th, k); return v == null ? ' undefined' : (v.charAt(0) === '≈' ? ' ' : ' = ') + v; }
  var TAKE = { trig: 'Sine is the height and cosine the across, for an arc of θ on a circle of radius 1.',
    tan: 'tan θ is the slope of OP, sin θ ÷ cos θ: undefined where OP is vertical.' };
  var PURPOSE = { trig: 'Turn the valve P: its height is sin θ, its across is cos θ.', tan: 'tan θ is the slope of OP, read on the post at x = 1.' };

  function explore(host, data){
    var K = window.LevlKit2, id = 'uc' + (++uid);
    var S = { tab: 'trig', th: PI / 6, dth: PI / 6, mode: 'explore', ready: false, used: false, from: 'wheel', took: false };
    var G = null, LS = null, raf = 0, GL = null;

    /* ---------------------------------------------------- the stage */
    var stage = el('div', 'uc2');
    var tabs = K.tabs({ label: 'What the wheel shows', items: [{ value: 'trig', label: 'Sine and cosine', short: 'sin, cos' }, { value: 'tan', label: 'Tangent', short: 'tan' }],
      value: 'trig', onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: '', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var scene = el('div', 'uc2-scene'); scene.id = id + '-scene';
    scene.innerHTML = '<svg class="uc2-bg" aria-hidden="true" xmlns="' + NS + '"><defs></defs><g class="uc2-static"></g></svg>' +
      '<svg class="uc2-svg" role="img" aria-label="" xmlns="' + NS + '" data-ls-text="keep"><g class="uc2-turn"></g><g class="uc2-dyn"></g><g class="uc2-labs"></g></svg>';
    stage.appendChild(scene);
    var svgB = scene.querySelector('.uc2-bg'), svg = scene.querySelector('.uc2-svg'), defs = svgB.querySelector('defs'), gS = svgB.querySelector('.uc2-static');
    var gT = svg.querySelector('.uc2-turn'), gD = svg.querySelector('.uc2-dyn'), gL = svg.querySelector('.uc2-labs');
    var layer = K.layer(scene);
    var lines = el('div', 'uc2-lines'), cause = K.cause({ label: 'What the angle gives' });
    lines.appendChild(cause.el);
    var acts = el('div', 'uc2-acts');
    var play = K.player({ min: 0, max: TAU, speed: TAU / 7.5, hold: 0.45,
      labels: { play: 'Unroll one turn', again: 'Unroll again', pause: 'Pause', next: 'Next quarter turn', rest: 'To a full turn' },
      get: function(){ return S.th; }, set: function(v){ setAngle(v, 'play'); },
      stops: function(){ return [PI / 2, PI, 3 * PI / 2]; },
      onStart: function(){ hideCue(true); tourDid('play'); },
      onHold: function(){ if(K.reduced()) flash(); },
      onEnd: function(){ S.took = true; cause.take(TAKE[S.tab]); say('One full turn. ' + srState()); } });
    play.el.classList.add('is-sm');
    acts.appendChild(play.el);
    lines.appendChild(acts);
    stage.appendChild(lines);
    var live = el('p', 'sr-only'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }

    /* ---------------------------------------------------- layout */
    function geo(W, H){
      var g = { W: W, H: H }, tw = 0.13;
      var Rw = Math.min((W - 118) / (2 + 2 * tw + TAU), (H - 96) / (2 + 2 * tw));
      g.wide = W / H >= 1.2 && Rw >= 64;
      if(g.wide){
        g.R = Math.floor(Rw); g.t = Math.max(8, g.R * tw);
        var used = 22 + 2 * (g.R + g.t) + 50 + TAU * g.R + 26, off = Math.max(0, (W - used) / 2);
        g.cx = off + 22 + g.R + g.t; g.cy = Math.round(H / 2 - 6);
        g.gx0 = g.cx + g.R + g.t + 50; g.Ru = g.R; g.gx1 = g.gx0 + TAU * g.Ru; g.gy = g.cy; g.gh = g.R;
        g.pT = g.cy - g.R - 26; g.pB = g.cy + g.R + 52; g.pL = g.gx0 - 40; g.pR = g.gx1 + 18;
      } else {
        g.gx0 = 46; g.gx1 = W - 22; g.Ru = (g.gx1 - g.gx0) / TAU; g.gh = g.Ru;
        g.pB = H - 10; g.gy = g.pB - 44 - g.gh; g.pT = g.gy - g.gh - 22; g.pL = 8; g.pR = W - 8;
        var top = 18, room = g.pT - 14 - top;
        g.R = Math.floor(Math.min((W - 56) / (2 + 2 * tw), (room - 44) / (2 + 2 * tw))); g.t = Math.max(7, g.R * tw);
        g.cx = Math.round(W / 2); g.cy = Math.round(top + 22 + g.R + g.t + Math.max(0, (room - 44 - 2 * (g.R + g.t)) / 2));
      }
      // the tangent graph keeps the paper's height and shows -2.5 to 2.5 (sine and cosine: -1 to 1)
      g.vu = function(){ return S.tab === 'tan' ? g.gh / 2.5 : g.gh; };
      g.gx = function(t){ return g.gx0 + t * g.Ru; };
      g.gv = function(v){ return g.gy - v * g.vu(); };
      g.px = function(t){ return g.cx + g.R * Math.cos(t); };
      g.py = function(t){ return g.cy - g.R * Math.sin(t); };
      return g;
    }

    /* ---------------------------------------------------- the static picture: the wall, the stand, the wheel, the paper */
    function drawStatic(){
      var g = G, R = g.R, t = g.t, cx = g.cx, cy = g.cy, o = [], d = [];
      d.push('<linearGradient id="' + id + '-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="uc2s-w0"/><stop offset="1" class="uc2s-w1"/></linearGradient>');
      d.push('<radialGradient id="' + id + '-tire" cx="50%" cy="45%" r="50%"><stop offset="' + ((R - 2) / (R + t)).toFixed(3) + '" class="uc2s-t0"/><stop offset="1" class="uc2s-t1"/></radialGradient>');
      d.push('<linearGradient id="' + id + '-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="uc2s-r0"/><stop offset=".5" class="uc2s-r1"/><stop offset="1" class="uc2s-r2"/></linearGradient>');
      d.push('<radialGradient id="' + id + '-hub" cx="40%" cy="35%" r="65%"><stop offset="0" class="uc2s-r0"/><stop offset="1" class="uc2s-r2"/></radialGradient>');
      d.push('<filter id="' + id + '-sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".22"/></filter>');
      defs.innerHTML = d.join('');
      o.push('<rect class="uc2-wall" x="0" y="0" width="' + g.W + '" height="' + g.H + '" fill="url(#' + id + '-wall)"/>');
      // the graph paper, pinned to the wall
      o.push('<g filter="url(#' + id + '-sh)"><rect class="uc2-paper" x="' + r1(g.pL) + '" y="' + r1(g.pT) + '" width="' + r1(g.pR - g.pL) + '" height="' + r1(g.pB - g.pT) + '" rx="6"/></g>');
      for(var k = 0; k <= 8; k++){ var x = g.gx(k * PI / 4); o.push('<line class="uc2-grid' + (k % 2 ? ' is-soft' : '') + '" x1="' + r1(x) + '" y1="' + r1(g.pT + 8) + '" x2="' + r1(x) + '" y2="' + r1(g.pB - 34) + '"/>'); }
      var vmax = S.tab === 'tan' ? 2 : 1, vstep = S.tab === 'tan' ? 1 : 0.5;
      for(var v = -vmax; v <= vmax + 1e-9; v += vstep){ if(Math.abs(v) < 1e-9) continue; o.push('<line class="uc2-grid' + (Math.abs(v % 1) > 1e-9 ? ' is-soft' : '') + '" x1="' + r1(g.gx0) + '" y1="' + r1(g.gv(v)) + '" x2="' + r1(g.gx1) + '" y2="' + r1(g.gv(v)) + '"/>');
        if(Math.abs(v % 1) < 1e-9) o.push(txt(g.gx0 - 8, g.gv(v) + 4.5, v > 0 ? String(v) : '−' + (-v), 'uc2-tk', 'end')); }
      o.push('<line class="uc2-gaxis" x1="' + r1(g.gx0) + '" y1="' + r1(g.gy) + '" x2="' + r1(g.gx1 + 10) + '" y2="' + r1(g.gy) + '"/>');
      o.push('<line class="uc2-gaxis" x1="' + r1(g.gx0) + '" y1="' + r1(g.gv(S.tab === 'tan' ? 2.5 : 1) - 10) + '" x2="' + r1(g.gx0) + '" y2="' + r1(g.gv(S.tab === 'tan' ? -2.5 : -1) + 10) + '"/>');
      ['π/2', 'π', '3π/2', '2π'].forEach(function(s, i){ o.push(txt(g.gx((i + 1) * PI / 2), g.pB - 12, s, 'uc2-tk uc2-pi')); });
      o.push(txt(g.gx0, g.pB - 12, '0', 'uc2-tk uc2-pi'));
      o.push(txt(g.gx1 + 10, g.gy - 8, 'θ', 'uc2-axl', 'end'));
      if(S.tab === 'tan') [PI / 2, 3 * PI / 2].forEach(function(a){ o.push('<line class="uc2-asym" x1="' + r1(g.gx(a)) + '" y1="' + r1(g.gv(2.5)) + '" x2="' + r1(g.gx(a)) + '" y2="' + r1(g.gv(-2.5)) + '"/>'); });
      // the wall's axes, painted through the hub
      var ext = R + t + 16;
      o.push('<line class="uc2-axis" x1="' + r1(cx - ext) + '" y1="' + cy + '" x2="' + r1(cx + ext) + '" y2="' + cy + '"/>');
      o.push('<line class="uc2-axis" x1="' + cx + '" y1="' + r1(cy - ext) + '" x2="' + cx + '" y2="' + r1(cy + ext) + '"/>');
      o.push(txt(cx + ext + 2, cy + 15, 'x', 'uc2-axl', 'end'), txt(cx - 30, cy - ext + 12, 'y', 'uc2-axl', 'end'));
      // the stand: two legs from the axle to the floor, behind the wheel
      var fy = Math.min(g.H - 4, cy + R + t + 30);
      o.push('<path class="uc2-stand" d="M' + r1(cx - 5) + ' ' + cy + ' L' + r1(cx - R * 0.55) + ' ' + r1(fy) + ' M' + r1(cx + 5) + ' ' + cy + ' L' + r1(cx + R * 0.55) + ' ' + r1(fy) + '"/>');
      o.push('<rect class="uc2-foot" x="' + r1(cx - R * 0.7) + '" y="' + r1(fy - 3) + '" width="' + r1(R * 1.4) + '" height="6" rx="3"/>');
      // the tire and the rim (the rim's centre line is the unit circle)
      o.push('<circle class="uc2-tshadow" cx="' + r1(cx + 3) + '" cy="' + r1(cy + 5) + '" r="' + r1(R + t / 2) + '" stroke-width="' + r1(t) + '"/>');
      o.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R + t / 2) + '" fill="none" stroke="url(#' + id + '-tire)" stroke-width="' + r1(t) + '"/>');
      o.push('<circle class="uc2-rim" cx="' + cx + '" cy="' + cy + '" r="' + R + '" stroke="url(#' + id + '-rim)"/>');
      o.push('<circle class="uc2-rim-in" cx="' + cx + '" cy="' + cy + '" r="' + r1(R - 3.5) + '"/>');
      UC.SPECIAL.forEach(function(m){ var a = m * PI / 12; o.push('<circle class="uc2-sp' + (m % 6 ? '' : ' is-ax') + '" cx="' + r1(g.px(a)) + '" cy="' + r1(g.py(a)) + '" r="' + (m % 6 ? 2.6 : 3.4) + '"/>'); });
      if(S.tab === 'tan'){
        // the post at x = 1: a graduated stick standing on the floor
        var pxp = cx + R, top = Math.max(30, cy - g.R * 2.4), bot = Math.min(g.wide ? g.H - 6 : g.pT - 8, cy + g.R * 2.4);
        g.postT = top + 8; g.postB = bot - 8;
        o.push('<rect class="uc2-post" x="' + r1(pxp - 5) + '" y="' + r1(top) + '" width="10" height="' + r1(bot - top) + '" rx="2"/>');
        for(var q = -6; q <= 6; q++){ var yy = cy - q * R / 2; if(yy < top + 4 || yy > bot - 4) continue; o.push('<line class="uc2-postk" x1="' + r1(pxp - (q % 2 ? 3 : 5)) + '" y1="' + r1(yy) + '" x2="' + r1(pxp + (q % 2 ? 3 : 5)) + '" y2="' + r1(yy) + '"/>'); }
      }
      gS.innerHTML = o.join('');
      STATIC = [];
      o.forEach(function(sv){ var m = /^<text x="([\d.-]+)" y="([\d.-]+)" class="[^"]*" text-anchor="(\w+)"[^>]*>([^<]*)</.exec(sv); if(!m) return;
        var x = +m[1], y = +m[2], w = wOf(m[4], 13), x0 = m[3] === 'start' ? x : m[3] === 'end' ? x - w : x - w / 2; STATIC.push([x0, y - 13, x0 + w, y + 3]); });
      if(S.tab === 'tan') STATIC.push([cx + R - 7, g.postT - 8, cx + R + 7, g.postB + 8]);
      svgB.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H); svg.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H);
      svg.setAttribute('aria-label', S.tab === 'tan' ? 'A wheel of radius 1 with a beam from its hub through the valve P to a post at x = 1, beside the graph of tangent' :
        'A wheel of radius 1 whose valve P turns through the angle θ, with a tape along the arc, beside the graphs of sine and cosine');
    }

    /* The tag beside P takes the first side, in order outward from the wheel, that stays in the scene and clear of the
       painted letters and numbers (estimated size; the kit draws it). */
    var STATIC = [], meas = null, measC = {};
    /* the tag's real size for a text: a hidden copy with the kit's class (the size of a text never changes) */
    function measTag(t){
      if(measC[t]) return measC[t];
      if(!meas){ meas = el('span', 'tk2-tag'); meas.setAttribute('aria-hidden', 'true'); meas.style.cssText = 'visibility:hidden;left:0;top:0;transform:none;'; hd.el.appendChild(meas); }
      meas.textContent = t; var r = [meas.offsetWidth || t.length * 7 + 24, meas.offsetHeight || 24];
      if(meas.offsetWidth) measC[t] = r;
      return r;
    }
    function tagSide(){
      if(!G) return 'up';
      var th = S.dth, s = Math.sin(th), c = Math.cos(th), x = G.px(th), y = G.py(th), ms = measTag('θ = ' + angWords(th)), w = ms[0] + 2, h = ms[1] + 1;
      var order = s > 0.38 ? ['up', c >= 0 ? 'right' : 'left', c >= 0 ? 'left' : 'right', 'down'] : s < -0.38 ? ['down', c >= 0 ? 'right' : 'left', c >= 0 ? 'left' : 'right', 'up'] : [c >= 0 ? 'right' : 'left', 'up', 'down', c >= 0 ? 'left' : 'right'];
      var box = function(sd){ return sd === 'up' ? [x - w / 2, y - 26 - h, x + w / 2, y - 26] : sd === 'down' ? [x - w / 2, y + 26, x + w / 2, y + 26 + h] : sd === 'right' ? [x + 26, y - h / 2, x + 26 + w, y + h / 2] : [x - 26 - w, y - h / 2, x - 26, y + h / 2]; };
      var free = function(b, slide){ if(slide){ var dx = b[0] < 4 ? 4 - b[0] : b[2] > G.W - 4 ? G.W - 4 - b[2] : 0; b = [b[0] + dx, b[1], b[2] + dx, b[3]]; }
        if(b[0] < 3 || b[2] > G.W - 3 || b[1] < 3 || b[3] > G.H - 3) return false;
        return !STATIC.some(function(q){ return !(b[2] + 9 <= q[0] || q[2] + 9 <= b[0] || b[3] + 9 <= q[1] || q[3] + 9 <= b[1]); }); };
      var shift = function(b, dx){ return [b[0] + dx, b[1], b[2] + dx, b[3]]; };
      lastBounds = null;
      for(var i = 0; i < order.length; i++){
        var sd = order[i], b0 = box(sd);
        if(sd === 'up' || sd === 'down'){
          // above or below, the tag may slide sideways (the kit slides it inside bounds()) to clear a letter or the post
          for(var j = 0; j <= 12; j++){ var dx = (j % 2 ? 1 : -1) * Math.ceil(j / 2) * w / 8, bb = shift(b0, dx);
            if(bb[0] >= 4 && bb[2] <= G.W - 4 && free(bb, false)){ lastTag = bb; lastBounds = [bb[0] - 1, 0, bb[2] + 1, G.H]; return sd; } }
        } else if(free(b0, false)){ lastTag = b0; return sd; }
      }
      // nothing is free: the side that covers the least (a painted letter rather than leave the scene)
      var best = order[0], bs = 1e9;
      order.forEach(function(sd){ var b = box(sd), sc = (b[0] < 3 || b[2] > G.W - 3 ? (sd === 'up' || sd === 'down' ? 0 : 1000) : 0) + (b[1] < 3 || b[3] > G.H - 3 ? 1000 : 0);
        STATIC.forEach(function(q){ var ox = Math.min(b[2] + 9, q[2] + 9) - Math.max(b[0] - 9, q[0] - 9), oy = Math.min(b[3] + 9, q[3] + 9) - Math.max(b[1] - 9, q[1] - 9); if(ox > 0 && oy > 0) sc += ox * oy; });
        if(sc < bs){ bs = sc; best = sd; } });
      lastTag = box(best);
      return best;
    }
    var lastTag = [0, 0, 0, 0], lastBounds = null;
    function tagBox(){ tagSide(); var b = lastTag.slice(); if(b[0] < 4){ b[2] += 4 - b[0]; b[0] = 4; } if(b[2] > G.W - 4){ b[0] -= b[2] - G.W + 4; b[2] = G.W - 4; } return b; }

    /* ---------------------------------------------------- labels that keep apart */
    var BOX = [];
    function hits(b){ return BOX.some(function(c){ return !(b[2] + 6 <= c[0] || c[2] + 6 <= b[0] || b[3] + 6 <= c[1] || c[3] + 6 <= b[1]); }); }
    function inside(b){ return b[0] >= 3 && b[1] >= 3 && b[2] <= G.W - 3 && b[3] <= G.H - 3; }
    function wOf(s, fs){ return String(s).length * fs * 0.62 + 4; }
    /* text at the first free spot of cands [[x, y, anchor]]; pill: a filled rounded box behind it */
    function lab(o, s, cls, cands, fs, pill, must){
      var w = wOf(s, fs) + (pill ? 14 : 0), h = fs + (pill ? 9 : 4), pick = null;
      for(var i = 0; i < cands.length; i++){
        var c = cands[i], x0 = c[2] === 'start' ? c[0] : c[2] === 'end' ? c[0] - w : c[0] - w / 2, b = [x0, c[1] - h / 2, x0 + w, c[1] + h / 2];
        if(inside(b) && !hits(b)){ pick = b; break; }
      }
      if(!pick && must){
        // a spiral of spots around the first one, nearest first
        var c0s = cands[0];
        for(var rr = 18; rr <= 150 && !pick; rr += 12) for(var k = 0; k < 16 && !pick; k++){
          var ang = k * PI / 8, xa = c0s[0] + rr * Math.cos(ang), ya = c0s[1] + rr * Math.sin(ang), xb = c0s[2] === 'start' ? xa : c0s[2] === 'end' ? xa - w : xa - w / 2, bb = [xb, ya - h / 2, xb + w, ya + h / 2];
          if(inside(bb) && !hits(bb)) pick = bb;
        }
      }
      if(!pick){ if(!must) return null; var c0 = cands[0], x1 = c0[2] === 'start' ? c0[0] : c0[2] === 'end' ? c0[0] - w : c0[0] - w / 2; pick = [clamp(x1, 3, G.W - 3 - w), clamp(c0[1] - h / 2, 3, G.H - 3 - h)]; pick = [pick[0], pick[1], pick[0] + w, pick[1] + h]; }
      BOX.push(pick);
      var cxm = (pick[0] + pick[2]) / 2, cym = (pick[1] + pick[3]) / 2;
      o.push('<g class="uc2-lab ' + cls + '">' + (pill ? '<rect x="' + r1(pick[0]) + '" y="' + r1(pick[1]) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' : '') +
        txt(cxm, cym + fs * 0.36, s, 'uc2-lt', 'middle') + '</g>');
      return pick;
    }
    function domBox(e){
      if(!e || e.hidden || !e.getClientRects().length) return null;
      var r = e.getBoundingClientRect(), s = scene.getBoundingClientRect(), k = (svg.getBoundingClientRect().width / G.W) || 1;
      return [(r.left - s.left) / k, (r.top - s.top) / k, (r.right - s.left) / k, (r.bottom - s.top) / k];
    }

    /* ---------------------------------------------------- the picture of this angle */
    function arcD(r, a0, a1){
      var big = a1 - a0 > PI ? 1 : 0, e = a1 - a0 >= TAU - 1e-6 ? a1 - 1e-4 : a1;
      return 'M' + r1(G.cx + r * Math.cos(a0)) + ' ' + r1(G.cy - r * Math.sin(a0)) + ' A' + r1(r) + ' ' + r1(r) + ' 0 ' + big + ' 0 ' + r1(G.cx + r * Math.cos(e)) + ' ' + r1(G.cy - r * Math.sin(e));
    }
    function path(f, a, b, clipV){
      var d = '', on = false, n = Math.max(2, Math.ceil((b - a) / TAU * 260));
      for(var i = 0; i <= n; i++){
        var t = a + (b - a) * i / n, v = f(t);
        if(!isFinite(v) || (clipV != null && Math.abs(v) > clipV)){ on = false; continue; }
        d += (on ? 'L' : 'M') + r1(G.gx(t)) + ' ' + r1(G.gv(v)); on = true;
      }
      return d;
    }
    function tanF(t){ var c = Math.cos(t); return Math.abs(c) < 1e-9 ? NaN : Math.sin(t) / c; }
    function draw(){
      if(!G) return;
      var g = G, th = S.dth, R = g.R, cx = g.cx, cy = g.cy, a = UC.at(th), c = a.cos, s = a.sin, Px = g.px(th), Py = g.py(th), o = [], L = [];
      BOX = [];
      // the wheel's turning parts: spokes and tread (rotate with the valve)
      var sp = [];
      for(var i = 0; i < 24; i++){ var f = i * PI / 12, h0 = f + (i % 2 ? 0.42 : -0.42), hr = Math.max(6, R * 0.09);
        sp.push('M' + r1(cx + hr * Math.cos(h0)) + ' ' + r1(cy - hr * Math.sin(h0)) + ' L' + r1(cx + (R - 4) * Math.cos(f)) + ' ' + r1(cy - (R - 4) * Math.sin(f))); }
      gT.setAttribute('transform', 'rotate(' + (-th / D2R).toFixed(2) + ' ' + cx + ' ' + cy + ')');
      gT.innerHTML = '<path class="uc2-spoke" d="' + sp.join(' ') + '"/><circle class="uc2-tread" cx="' + cx + '" cy="' + cy + '" r="' + r1(R + g.t * 0.5) + '" stroke-dasharray="3 ' + r1(Math.max(5, R * 0.06)) + '"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r1(Math.max(7, R * 0.1)) + '" fill="url(#' + id + '-hub)" class="uc2-hub"/><circle class="uc2-valve" cx="' + r1(cx + R - 6) + '" cy="' + cy + '" r="3"/>';
      // the obstacles the labels keep off: the knob and its tag (drawn by the kit), the static numbers
      var tb = domBox(hd.el.querySelector('.tk2-tag')), cb = cue.active() ? domBox(layer.el.querySelector('.tk2-cue')) : null;
      var tbx = tagBox(); BOX.push([Px - 27, Py - 27, Px + 27, Py + 27], [tbx[0] - 3, tbx[1] - 3, tbx[2] + 3, tbx[3] + 3]);
      if(tb) BOX.push(tb); if(cb) BOX.push([cb[0] - 2, cb[1] - 2, cb[2] + 2, cb[3] + 2]);
      BOX = BOX.concat(STATIC.filter(function(q){ return q[3] - q[1] < 30; }));
      // the tape: wrapped on the rim from (1, 0) to P, and the same length flat on the θ axis
      var tw = Math.max(7, Math.min(11, R * 0.075));
      if(th > 1e-4){
        o.push('<path class="uc2-tape-s" d="' + arcD(R, 0, th) + '" stroke-width="' + r1(tw + 2) + '"/><path class="uc2-tape" d="' + arcD(R, 0, th) + '" stroke-width="' + r1(tw) + '"/>');
        o.push('<line class="uc2-tape-s" x1="' + r1(g.gx0) + '" y1="' + r1(g.gy) + '" x2="' + r1(g.gx(th)) + '" y2="' + r1(g.gy) + '" stroke-width="' + r1(tw + 2) + '"/><line class="uc2-tape" x1="' + r1(g.gx0) + '" y1="' + r1(g.gy) + '" x2="' + r1(g.gx(th)) + '" y2="' + r1(g.gy) + '" stroke-width="' + r1(tw) + '"/>');
        for(var u = 1; u <= 6 && u <= th + 1e-9; u++){
          o.push('<line class="uc2-tick" x1="' + r1(cx + (R - tw / 2) * Math.cos(u)) + '" y1="' + r1(cy - (R - tw / 2) * Math.sin(u)) + '" x2="' + r1(cx + (R + tw / 2) * Math.cos(u)) + '" y2="' + r1(cy - (R + tw / 2) * Math.sin(u)) + '"/>');
          o.push('<line class="uc2-tick" x1="' + r1(g.gx(u)) + '" y1="' + r1(g.gy - tw / 2) + '" x2="' + r1(g.gx(u)) + '" y2="' + r1(g.gy + tw / 2) + '"/>');
          L.push(['tapeN', String(u), [[g.gx(u), g.gy + tw / 2 + 9, 'middle']]]);
        }
      }
      // the angle mark at the hub
      if(th > 1e-4){ var rr = Math.max(16, R * 0.2); o.push('<path class="uc2-amark" d="' + arcD(rr, 0, th) + '"/>'); L.push(['th', 'θ', [[cx + (rr + 10) * Math.cos(th / 2), cy - (rr + 10) * Math.sin(th / 2) + 5, 'middle']]]); }
      if(S.tab === 'trig'){
        if(Math.abs(s) > 1e-9 && Math.abs(c) > 1e-9){
          var q = Math.min(10, R * 0.08), sx = c > 0 ? -1 : 1, sy = s > 0 ? 1 : -1;
          o.push('<path class="uc2-right" d="M' + r1(Px + sx * q) + ' ' + cy + ' V' + r1(cy - sy * q) + ' H' + r1(Px) + '"/>');
        }
        o.push('<line class="uc2-cos" x1="' + cx + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + cy + '"/>');
        o.push('<line class="uc2-sin" x1="' + r1(Px) + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + r1(Py) + '"/>');
        o.push('<line class="uc2-rad" x1="' + cx + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + r1(Py) + '"/>');
        if(Math.abs(c) * R > 34) L.push(['cos', 'cos θ', [[(cx + Px) / 2, cy + (s >= 0 ? 17 : -9), 'middle'], [(cx + Px) / 2, cy + (s >= 0 ? -9 : 17), 'middle']]]);
        if(Math.abs(s) * R > 30) L.push(['sin', 'sin θ', [[Px + (c >= 0 ? -8 : 8), (cy + Py) / 2 + 5, c >= 0 ? 'end' : 'start'], [Px + (c >= 0 ? 8 : -8), (cy + Py) / 2 + 5, c >= 0 ? 'start' : 'end']]]);
        // the graphs grow up to θ; the two values stand as bars at θ
        var xs = g.gx(th);
        o.push('<path class="uc2-cos-c" d="' + path(Math.cos, 0, Math.max(th, 1e-4)) + '"/><path class="uc2-sin-c" d="' + path(Math.sin, 0, Math.max(th, 1e-4)) + '"/>');
        o.push('<line class="uc2-bar uc2-cos-b" x1="' + r1(xs) + '" y1="' + r1(g.gy) + '" x2="' + r1(xs) + '" y2="' + r1(g.gv(c)) + '"/><line class="uc2-bar uc2-sin-b" x1="' + r1(xs) + '" y1="' + r1(g.gy) + '" x2="' + r1(xs) + '" y2="' + r1(g.gv(s)) + '"/>');
        if(g.wide) o.push('<line class="uc2-level" x1="' + r1(Px + 14) + '" y1="' + r1(Py) + '" x2="' + r1(xs) + '" y2="' + r1(g.gv(s)) + '"/>');
        o.push('<circle class="uc2-dot uc2-cos-d" cx="' + r1(xs) + '" cy="' + r1(g.gv(c)) + '" r="5.5"/><circle class="uc2-dot uc2-sin-d" cx="' + r1(xs) + '" cy="' + r1(g.gv(s)) + '" r="5.5"/>');
        BOX.push([xs - 7, g.gv(c) - 7, xs + 7, g.gv(c) + 7], [xs - 7, g.gv(s) - 7, xs + 7, g.gv(s) + 7]);
        var sT = 'sin θ' + eqOf(th, 'sin'), cT = 'cos θ' + eqOf(th, 'cos'), hiS = s >= c;
        var cand = function(v, up){ var y = g.gv(v); return [[xs + 12, y + (up ? -12 : 12), 'start'], [xs - 12, y + (up ? -12 : 12), 'end'], [xs + 12, y, 'start'], [xs - 12, y, 'end'], [xs + 12, y + (up ? 12 : -12), 'start'], [xs - 12, y + (up ? 12 : -12), 'end'], [xs, y + (up ? -22 : 22), 'middle']]; };
        L.push(['pS', sT, cand(s, hiS), 'pill', 1]); L.push(['pC', cT, cand(c, !hiS), 'pill', 1]);
      } else {
        // the beam: the line through O and P, to the post at x = 1; its height there is tan θ
        var tn = a.tan, pxp = cx + R, vert = !isFinite(tn) || Math.abs(c) < 1e-9;
        o.push('<line class="uc2-cos is-dim" x1="' + cx + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + cy + '"/><line class="uc2-sin is-dim" x1="' + r1(Px) + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + r1(Py) + '"/>');
        if(vert){
          o.push('<line class="uc2-beam" x1="' + cx + '" y1="' + r1(cy - R * 2.6) + '" x2="' + cx + '" y2="' + r1(cy + R * 2.6) + '"/>');
          L.push(['hit', 'OP is vertical: tan θ undefined', [[pxp - 10, cy - R * 0.55, 'end'], [pxp + 12, cy - R * 0.55, 'start'], [cx, g.postT + 10, 'middle']], 'pill', 1]);
        } else {
          var hy = cy - tn * R, cl = clamp(hy, g.postT, g.postB), off = cl !== hy;
          o.push('<line class="uc2-beam" x1="' + r1(cx - (pxp - cx) * 0.25) + '" y1="' + r1(cy + tn * R * 0.25) + '" x2="' + r1(off ? cx + (cl - cy) / -tn : pxp) + '" y2="' + r1(cl) + '"/>');
          o.push('<line class="uc2-tanseg" x1="' + r1(pxp) + '" y1="' + cy + '" x2="' + r1(pxp) + '" y2="' + r1(cl) + '"/>');
          if(off) o.push('<path class="uc2-tanar" d="M' + r1(pxp - 7) + ' ' + r1(cl + (hy < cl ? 9 : -9)) + ' L' + r1(pxp) + ' ' + r1(cl) + ' L' + r1(pxp + 7) + ' ' + r1(cl + (hy < cl ? 9 : -9)) + '"/>');
          else o.push('<circle class="uc2-dot uc2-tan-d" cx="' + r1(pxp) + '" cy="' + r1(hy) + '" r="5.5"/>');
          var tT = 'tan θ' + eqOf(th, 'tan') + (off ? (hy < cl ? ', off the post above' : ', off the post below') : '');
          L.push(['hit', tT, [[pxp - 12, cl + (tn >= 0 ? 4 : -4), 'end'], [pxp - 12, cl + (tn >= 0 ? 28 : -28), 'end'], [pxp - 12, cl + (tn >= 0 ? -24 : 24), 'end'], [pxp - 12, cl + (tn >= 0 ? 52 : -52), 'end'], [pxp - 12, cy + (tn >= 0 ? 24 : -24), 'end'], [pxp - 12, cy + (tn >= 0 ? -24 : 24), 'end'], [pxp + 14, cl, 'start'], [pxp - 12, cy + (tn >= 0 ? 48 : -48), 'end']], 'pill', 1]);
        }
        o.push('<line class="uc2-rad" x1="' + cx + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + r1(Py) + '"/>');
        L.push(['x1', 'x = 1', [[pxp, g.postT - 22, 'middle'], [pxp + 12, g.postT, 'start'], [pxp - 12, g.postT, 'end']]]);
        // the tangent graph up to θ
        o.push('<path class="uc2-tan-c" d="' + path(tanF, 0, Math.max(th, 1e-4), 2.6) + '"/>');
        var xt = g.gx(th);
        if(!vert && Math.abs(tn) <= 2.5){ o.push('<circle class="uc2-dot uc2-tan-d" cx="' + r1(xt) + '" cy="' + r1(g.gv(tn)) + '" r="5.5"/>'); BOX.push([xt - 7, g.gv(tn) - 7, xt + 7, g.gv(tn) + 7]);
          L.push(['gT', 'y = tan θ', [[xt + 12, g.gv(tn) - 12, 'start'], [xt - 12, g.gv(tn) - 12, 'end'], [xt + 12, g.gv(tn) + 14, 'start'], [xt - 12, g.gv(tn) + 14, 'end']]]); }
        [PI / 2, 3 * PI / 2].forEach(function(t0, j){ L.push(['und' + j, 'undefined', [[g.gx(t0), g.pT + 16, 'middle'], [g.gx(t0) + 6, g.pT + 16, 'start']]]); });
      }
      gD.innerHTML = o.join('');
      // labels last, in order of importance
      var lo = [], cls = { tapeN: 'is-tape', th: 'is-th', cos: 'is-cos', sin: 'is-sin', pS: 'is-sin', pC: 'is-cos', hit: 'is-tan', x1: 'is-ink', gT: 'is-tan', und0: 'is-asym', und1: 'is-asym' };
      L.sort(function(p, q2){ return (q2[4] || 0) - (p[4] || 0); }).forEach(function(l){ lab(lo, l[1], cls[l[0]] || 'is-ink', l[2], l[3] === 'pill' ? 13 : l[0] === 'tapeN' ? 11.5 : 13.5, l[3] === 'pill', !!l[4]); });
      gL.innerHTML = lo.join('');
      paintCause();
    }
    function paintCause(){
      if(S.took) return;
      var th = S.dth, a = UC.at(th), sp = a.special, ang = { t: 'θ = ' + (sp ? (sp.m * 15) + '°' : degOf(th)), role: 'ang' };
      if(S.tab === 'trig'){
        cause.set([ang, { t: 'arc ' + (sp && sp.m ? sp.text + ' ≈ ' : '') + UC.n3(th), role: 'arc', say: 'arc length ' + UC.n3(th) },
          { t: 'sin θ' + eqOf(th, 'sin'), role: 'sin' }, { t: 'cos θ' + eqOf(th, 'cos'), role: 'cos', join: '+' }]);
      } else if(Math.abs(a.cos) < 1e-9){
        cause.set([ang, { t: 'OP is vertical', role: 'tan' }, { t: 'tan θ undefined', role: 'tan' }]);
      } else {
        var sv = valOf(th, 'sin'), cv = valOf(th, 'cos');
        cause.set([ang, { t: 'slope of OP = sin θ ÷ cos θ', role: 'ink' }, { t: 'tan θ' + eqOf(th, 'tan'), role: 'tan' }]);
        void sv; void cv;
      }
    }
    function srState(){
      var th = S.dth;
      return 'θ = ' + angWords(th) + '. ' + (S.tab === 'trig' ? 'sin θ' + eqOf(th, 'sin') + ', cos θ' + eqOf(th, 'cos') : 'tan θ' + eqOf(th, 'tan')) + '.';
    }

    /* ---------------------------------------------------- the main control: P, the valve */
    function local(e){ var r = scene.getBoundingClientRect(), k = (r.width / G.W) || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    var hd = K.handle(layer, { key: 'apprecalc-unit-circle-drag', chip: true,
      label: 'Point P, the valve of a wheel of radius 1: drag it around the wheel to turn the angle θ. Arrow keys: the next special angle (Shift: one degree). Page Up and Page Down: a quarter turn. Home and End: 0 and 2π.',
      value: S.th, min: 0, max: TAU, step: D2R,
      at: function(){ return G ? [G.px(S.dth), G.py(S.dth)] : null; },
      dir: function(){ return Math.atan2(-Math.cos(S.dth), -Math.sin(S.dth)) / D2R; },
      pick: function(x, y, v){
        var t;
        if(S.from === 'graph') t = clamp((x - G.gx0) / G.Ru, 0, TAU);
        else { var a = Math.atan2(G.cy - y, x - G.cx); if(a < 0) a += TAU; t = a + Math.round((v - a) / TAU) * TAU; t = clamp(t, 0, TAU); }
        var s = UC.snap(t, Math.min(0.06, 9 / G.R));
        return s !== t ? s : Math.round(t / D2R) * D2R;
      },
      keys: function(v, k, shift){
        var d = Math.round(v / D2R);
        if(k === 'ArrowRight' || k === 'ArrowUp') return shift ? Math.min(TAU, (d + 1) * D2R) : Math.min(TAU, UC.nextSpecial(v, 1));
        if(k === 'ArrowLeft' || k === 'ArrowDown') return shift ? Math.max(0, (d - 1) * D2R) : Math.max(0, UC.nextSpecial(v, -1));
        if(k === 'PageUp') return Math.min(TAU, (Math.floor(v / (PI / 2) + 1e-6) + 1) * PI / 2);
        if(k === 'PageDown') return Math.max(0, (Math.ceil(v / (PI / 2) - 1e-6) - 1) * PI / 2);
        if(k === 'Home') return 0; if(k === 'End') return TAU;
        return null;
      },
      valuetext: function(){ return srState(); },
      tag: function(){ return 'θ = ' + angWords(S.dth); },
      tagSide: function(){ return tagSide(); },
      bounds: function(){ if(!G) return null; tagSide(); return lastBounds || [4, 4, G.W - 4, G.H - 4]; },
      onStart: function(){ touched(); },
      onInput: function(v){ if(hd.dragging()) setAngle(v, 'drag'); else glideTo(v); },
      onEnd: function(){ S.from = 'wheel'; say(srState()); }
    });
    hd.el.classList.add('uc2-p');
    // a press on the rim or on the paper (away from the knob) grabs P there
    svg.addEventListener('pointerdown', function(e){
      if(!G || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var p = local(e), d = Math.hypot(p[0] - G.cx, p[1] - G.cy);
      if(d > G.R * 0.55 && d < G.R + G.t + 18){ S.from = 'wheel'; hd.grab(e); }
      else if(p[0] >= G.gx0 - 6 && p[0] <= G.gx1 + 6 && p[1] >= G.pT && p[1] <= G.pB - 26){ S.from = 'graph'; hd.grab(e); }
    });
    function touched(){ hideCue(true); tourDid('p'); if(play.playing()) play.stop(); }
    function setAngle(v, how){
      stopGlide();
      S.th = S.dth = clamp(v, 0, TAU);
      if(how !== 'drag' && hd.value() !== S.th) hd.value(S.th);
      if(S.took){ S.took = false; }
      hd.place(); draw();
    }
    function stopGlide(){ if(raf){ cancelAnimationFrame(raf); raf = 0; } }
    function glideTo(v){
      stopGlide(); S.took = false;
      var from = S.dth, to = clamp(v, 0, TAU);
      S.th = to;
      if(K.reduced() || Math.abs(to - from) < 1e-9){ S.dth = to; hd.place(); draw(); flash(); say(srState()); return; }
      var t0 = now(), dur = Math.min(520, 200 + Math.abs(to - from) * 120);
      (function step(){
        var u = Math.min(1, (now() - t0) / dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        S.dth = from + (to - from) * e; hd.place(); draw();
        if(u < 1) raf = requestAnimationFrame(step); else { raf = 0; S.dth = to; hd.place(); draw(); say(srState()); }
      })();
    }
    function flash(){ svg.classList.remove('is-fade'); void svg.getBBox; requestAnimationFrame(function(){ svg.classList.add('is-fade'); }); }

    function setTab(v){
      if(v === S.tab) return;
      if(play.playing()) play.stop();
      S.tab = v; S.took = false;
      head.purpose(PURPOSE[v]);
      tourDid('tabs');
      drawStatic(); draw(); flash(); hd.place();
      say((v === 'tan' ? 'Tangent. ' : 'Sine and cosine. ') + srState());
    }

    /* ---------------------------------------------------- first visit: one cue; Show me how */
    // a phone gets the short cue, so it keeps clear of the screen's edge (review 2026-12-18)
    var cue = K.cue(layer, { key: 'apprecalc-unit-circle', text: (window.innerWidth || 1024) < 480 ? 'Drag P around the wheel' : 'Drag the valve P around the wheel',
      at: function(){ return G ? [G.px(S.dth) - 4, G.py(S.dth) + 30] : [0, 0]; }, side: 'below' });
    function hideCue(used){ if(cue.active()){ cue.hide(used); if(G) draw(); } }
    function cueShow(){ if(S.mode !== 'explore' || !G) return; if(cue.show()){ cue.place(); draw(); } }
    var tour = K.tour({ key: 'apprecalc-unit-circle', label: 'Show me how', steps: [
      { id: 'p', text: 'Drag the valve P around the wheel. The green tape is the arc: its length is θ in radians.', target: function(){ return hd.knob; } },
      { id: 'tabs', text: 'Sine and cosine shows the height and the across; Tangent shows the slope of OP.', target: function(){ return tabs.el; } },
      { id: 'play', text: 'Press Unroll one turn to watch the graphs grow as P goes once around.', target: function(){ return play.el; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(x){ if(tour.active()) tour.did(x); }
    function startTour(){ if(S.mode !== 'explore') return; hideCue(false); tour.start(true); }

    /* ---------------------------------------------------- "?": the table of special angles, how it works, the keys */
    var ref = el('div', 'uc2-ref');
    function refHtml(){
      var rows = UC.SPECIAL.concat([24]).map(function(m){
        var A = UC.angle(m);
        return '<tr><th scope="row"><button type="button" class="uc2-go" data-m="' + m + '" aria-label="Move P to ' + esc(A.text) + '">' + tex(A.tex) + '</button></th><td>' + (m * 15) + '°</td><td>' + tex(A.cos.tex) + '</td><td>' + tex(A.sin.tex) + '</td><td>' + (A.tan.undef ? 'undefined' : tex(A.tan.tex)) + '</td></tr>';
      }).join('');
      ref.innerHTML = '<p class="uc2-howp"><button type="button" class="tk2-how" data-how>Show me how</button></p>' +
        '<h3>The special angles</h3><p>Tap an angle to move P there.</p>' +
        '<div class="uc2-tblw"><table class="uc2-tbl"><thead><tr><th scope="col">θ</th><th scope="col">degrees</th><th scope="col">cos θ</th><th scope="col">sin θ</th><th scope="col">tan θ</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<h3>' + esc(data.howItWorksTitle || 'How the circle works') + '</h3>' + (data.howItWorks || '') +
        '<h3>What you see</h3><ul><li>The wheel has radius 1; its rim is the unit circle and its valve is P = (cos θ, sin θ).</li><li>The green tape is the arc from (1, 0) to P. Its length is θ, the angle in radians: the same tape lies flat on the θ axis. Its marks are 1, 2, 3, … radii.</li>' +
        '<li>On a wide screen the graph paper uses the wheel\'s own scale, so the dashed level line runs from P straight across to the sine bar. On a phone the paper is a smaller copy.</li><li>The tangent graph is drawn from −2.5 to 2.5; beyond that it leaves the paper.</li></ul>';
    }
    ref.addEventListener('click', function(e){
      var b = e.target.closest('[data-how]'); if(b){ if(LS) LS.close(); setTimeout(startTour, 60); return; }
      var go = e.target.closest('.uc2-go'); if(!go) return;
      if(LS) LS.close();
      hideCue(true);
      var v = +go.getAttribute('data-m') * PI / 12;
      setTimeout(function(){ hd.value(v); glideTo(v); }, 60);
    });

    /* ---------------------------------------------------- layout and boot */
    var lastWH = '';
    function layout(){
      if(stage.hidden || !stage.isConnected) return;
      var r = scene.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if(W < 40 || H < 40) return;
      G = geo(W, H);
      // a wide scene is no taller than the wheel, its post and the paper need (no empty bands above and below)
      if(G.wide && window.innerWidth >= 1000){ var need = Math.ceil(2 * (G.R + G.t) * 1.55 + 70); if(H > need + 4){ scene.style.maxHeight = need + 'px'; r = scene.getBoundingClientRect(); H = Math.round(r.height); G = geo(W, H); } }
      else scene.style.maxHeight = '';
      lastWH = W + 'x' + H;
      drawStatic(); hd.place(); draw(); hd.place(); draw(); if(cue.active()) cue.place();
    }
    if(window.ResizeObserver){ new ResizeObserver(function(){ var r = scene.getBoundingClientRect(); if(Math.round(r.width) + 'x' + Math.round(r.height) === lastWH) return; layout(); }).observe(scene); }
    else window.addEventListener('resize', layout);
    function boot(){
      S.ready = true;
      head.purpose(PURPOSE[S.tab]);
      refHtml(); layout();
      setTimeout(function(){ layout(); if(S.mode === 'explore' && !tour.active()) cueShow(); }, 60);
      try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ measC = {}; lastWH = ''; layout(); }); }catch(e){}
    }
    function shown(m){
      S.mode = m;
      if(m !== 'explore'){ if(play.playing()) play.stop(); stopGlide(); tour.stop(); hideCue(false); return; }
      setTimeout(function(){ layout(); if(!tour.active()) cueShow(); }, 40);
    }
    return {
      kit2: function(pane, s){ LS = s; boot(); return { stage: stage, ref: ref }; },
      plain: function(){ host.appendChild(stage); host.appendChild(ref); boot(); },
      shown: shown, redraw: function(){ layout(); },
      // for the sweep only: window.ApPrecalcUnitCircle is set only when a test sets window.LevlToolTest before load
      _t: { S: S, G: function(){ return G; }, hd: hd, play: play, cause: cause, UC: UC,
        set: function(th, tab){ if(tab && tab !== S.tab){ tabs.value(tab); setTab(tab); } setAngle(th, 'set'); },
        busy: function(){ return !!raf; }, tagDbg: function(){ return { side: tagSide(), box: lastTag, st: STATIC.slice(0, 40) }; } }
    };
  }

  /* ============================================================ test yourself */
  var METHOD = {
    'radian:theta': 'Radians count the arc in radii: θ = s / r. Divide, then simplify the fraction of π.',
    'radian:quad': 'Compare θ with π/2, π and 3π/2: a quarter, a half and three quarters of a turn.',
    ref: 'The reference angle is the acute angle to the x-axis: π − θ in Quadrant II, θ − π in III, 2π − θ in IV.',
    'coords:cos': 'Draw the reference triangle: cos θ is the horizontal leg, with the sign x has in this quadrant.',
    'coords:sin': 'Draw the reference triangle: sin θ is the vertical leg, with the sign y has in this quadrant.',
    'coords:tan': 'Divide your two coordinates: tan θ = sin θ / cos θ, rise over run.',
    'ray:r': 'r is the distance from the origin: r = √(x² + y²).',
    'ray:sin': 'sin θ = y / r: the y-coordinate over the distance.',
    'ray:cos': 'cos θ = x / r: the x-coordinate over the distance.',
    'ray:tan': 'tan θ = y / x: the slope of the ray.',
    signs: 'Quadrant I: both positive. II: cos negative. III: both negative. IV: sin negative.',
    'values:sin': 'Take sine of the reference angle, then give it the sign y has in this quadrant.',
    'values:cos': 'Take cosine of the reference angle, then give it the sign x has in this quadrant.',
    rc: 'On a circle of radius r the point is (r cos θ, r sin θ): multiply the unit-circle value by r.',
    val: 'Find the point at θ on the unit circle; the graph is its matching coordinate.',
    inc: 'Picture the point turning: on which quarter turn does that coordinate grow?',
    zero: 'The coordinate is 0 where the point sits on an axis.',
    rate: 'First the direction: rising or falling. Then the bend: concave up means the rate of change is increasing.',
    rad: 'Multiply the degrees by π/180 and simplify the fraction of π.',
    deg: 'Multiply the radians by 180/π: π radians is 180°.',
    cot: 'Add or take away 2π (one full turn) until the angle is between 0 and 2π.',
    cotd: 'Add or take away 360° (one full turn) until the angle is between 0° and 360°.',
    refd: 'The reference angle is the acute angle to the x-axis: 180° − θ in Quadrant II, θ − 180° in III, 360° − θ in IV (for θ in one turn).'
  };
  /* The drill figure: a circle (or a ray through a point, or a graph) that
     fills in as each step is answered; a wrong number is drawn dashed. */
  function drillFig(el, p){
    var f = p.fig, done = {}, yours = {}, box = document.createElement('figure');
    box.className = 'cd-fig uc-fig';
    el.appendChild(box);
    var W = 360, Hh = 360, cx = 180, cy = 180;
    // a point's label, kept inside the 360-wide picture: near the edge it is set against the edge instead of running off it
    function edgeLab(x, y, text, right){
      var wd = String(text).length * 8.4;
      if(right && x + wd > W - 4) return txt(W - 4, y, esc(text), 'uc-plab', 'end');
      if(!right && x - wd < 4) return txt(4, y, esc(text), 'uc-plab', 'start');
      return txt(x, y, esc(text), 'uc-plab', right ? 'start' : 'end');
    }
    function circleSvg(){
      var o = [], R = 124, ray = f.kind === 'ray', a = ray ? null : UC.angle(f.m);
      var t = ray ? Math.atan2(f.y, f.x) : a.theta, c = Math.cos(t), s = Math.sin(t);
      var show = !f.hide || done.theta, Px = cx + R * c, Py = cy - R * s;
      o.push('<line class="uc-axis" x1="18" y1="' + cy + '" x2="342" y2="' + cy + '"/><line class="uc-axis" x1="' + cx + '" y1="18" x2="' + cx + '" y2="342"/>');
      o.push(txt(346, cy - 6, 'x', 'uc-axl', 'end'), txt(cx + 8, 26, 'y', 'uc-axl', 'start'));
      if(f.kind === 'circle' && f.r && p.type === 'values'){
        // the unit circle inside the circle of radius r (not to scale)
        var R0 = 72;
        o.push('<circle class="uc-circle is-r" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/><circle class="uc-circle" cx="' + cx + '" cy="' + cy + '" r="' + R0 + '"/>');
        o.push(txt(cx + R0 * 0.72 + 4, cy + R0 * 0.72 + 14, '1', 'uc-alab', 'start'), txt(cx + R * 0.72 + 4, cy + R * 0.72 + 14, 'r = ' + f.r, 'uc-alab', 'start'));
        if(done.rc){ o.push('<circle class="uc-tpt" cx="' + r1(Px) + '" cy="' + r1(Py) + '" r="6"/>'); o.push(edgeLab(Px + (c >= 0 ? 10 : -10), Py + (s >= 0 ? -10 : 20), '(' + f.r + ' cos θ, ' + f.r + ' sin θ)', c >= 0)); }
        Px = cx + R0 * c; Py = cy - R0 * s; R = R0;
      } else if(ray){
        o.push('<circle class="uc-circle is-r" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>');
      } else {
        o.push('<circle class="uc-circle" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>');
        if(f.r && p.type === 'radian') o.push(txt(cx + 6, cy + 20, 'radius ' + f.r + ' cm', 'uc-alab', 'start'));
      }
      if(show){
        var tt = t < 0 ? t + 2 * PI : t, big = tt > PI ? 1 : 0;
        o.push('<path class="uc-arc" d="M' + (cx + R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 ' + big + ' 0 ' + r1(cx + R * c) + ' ' + r1(cy - R * s) + '"/>');
        var rr = 26;
        o.push('<path class="uc-amark" d="M' + (cx + rr) + ' ' + cy + ' A' + rr + ' ' + rr + ' 0 ' + big + ' 0 ' + r1(cx + rr * c) + ' ' + r1(cy - rr * s) + '"/>');
        o.push(txt(cx + 40 * Math.cos(tt / 2), cy - 40 * Math.sin(tt / 2) + 5, 'θ', 'uc-thl'));
        if(done.ref || done.refd || (done.quad && (p.type === 'radian' || p.type === 'degrees'))){
          var base = c > 0 ? 0 : PI, ra = 54, s1 = Math.atan2(s, c);
          if(Math.abs(s) > 1e-9 && Math.abs(c) > 1e-9) o.push('<path class="uc-ref is-on" d="M' + cx + ' ' + cy + ' L' + r1(cx + ra * Math.cos(base)) + ' ' + cy + ' A' + ra + ' ' + ra + ' 0 0 ' + ((s > 0) === (c > 0) ? 0 : 1) + ' ' + r1(cx + ra * Math.cos(s1)) + ' ' + r1(cy - ra * Math.sin(s1)) + ' Z"/>');
        }
        if(done.cos || (ray && done.cos)) o.push('<line class="uc-cos" x1="' + cx + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + cy + '"/>');
        if(done.sin) o.push('<line class="uc-sin" x1="' + r1(Px) + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + r1(Py) + '"/>');
        if(p.type === 'values' && done[p.given.fn]){ var fn = p.given.fn; if(fn === 'cos') o.push('<line class="uc-cos" x1="' + cx + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + cy + '"/>'); else o.push('<line class="uc-sin" x1="' + r1(Px) + '" y1="' + cy + '" x2="' + r1(Px) + '" y2="' + r1(Py) + '"/>'); }
        o.push('<line class="uc-rad" x1="' + cx + '" y1="' + cy + '" x2="' + r1(ray ? cx + 1.25 * R * c : Px) + '" y2="' + r1(ray ? cy - 1.25 * R * s : Py) + '"/>');
        o.push('<circle class="uc-pfix" cx="' + r1(Px) + '" cy="' + r1(Py) + '" r="7"/>');
        var lab = ray ? '(' + f.x + ', ' + f.y + ')' : 'P';
        if(!ray && a && done.sin && done.cos) lab = 'P(' + a.cos.text + ', ' + a.sin.text + ')';
        o.push(edgeLab(Px + (c >= 0 ? 12 : -12), Py + (s >= 0 ? -12 : 24), lab, c >= 0));
        if(ray && done.r) o.push(txt((cx + Px) / 2 - 10 * s, (cy + Py) / 2 - 10 * c, 'r = ' + f.r, 'uc-lab', 'middle'));
        if(done.tan && (ray || (a && !a.tan.undef))) o.push(txt(cx + R * 0.55 * c + (c >= 0 ? -14 : 14) * Math.abs(s), cy - R * 0.55 * s - 14 * Math.abs(c) - 4, 'slope ' + (ray ? (f.y / f.x > 0 ? '' : '−') + Math.abs(f.y) / gcd(Math.abs(f.y), Math.abs(f.x)) + '/' + Math.abs(f.x) / gcd(Math.abs(f.y), Math.abs(f.x)) : a.tan.text), 'uc-lab uc-c-tan', c >= 0 ? 'end' : 'start'));
        if(done.quad || done.signs){ var q = ray ? 0 : a.quadrant; if(q) o.push(txt(cx + Math.cos(PI / 4 + (q - 1) * PI / 2) * R * 0.6, cy - Math.sin(PI / 4 + (q - 1) * PI / 2) * R * 0.6 + 6, ['', 'I', 'II', 'III', 'IV'][q], 'uc-quad is-on')); }
      }
      // yours, dashed: a coordinate as a line, an angle as a ray
      Object.keys(yours).forEach(function(k){
        var v = yours[k];
        if(!isFinite(v)) return;
        if(k === 'cos' && Math.abs(v) <= 1.4) o.push('<line class="cd-yours" x1="' + r1(cx + R * v) + '" y1="24" x2="' + r1(cx + R * v) + '" y2="336"/>', txt(cx + R * v + 4, 40, 'yours: x = ' + T.numText(v), 'cd-yours cd-mlab', 'start'));
        if(k === 'sin' && Math.abs(v) <= 1.4) o.push('<line class="cd-yours" x1="24" y1="' + r1(cy - R * v) + '" x2="336" y2="' + r1(cy - R * v) + '"/>', txt(28, cy - R * v - 6, 'yours: y = ' + T.numText(v), 'cd-yours cd-mlab', 'start'));
        if((k === 'theta' || k === 'ref') && v > 0 && v < 7) o.push('<line class="cd-yours" x1="' + cx + '" y1="' + cy + '" x2="' + r1(cx + R * 1.12 * Math.cos(v)) + '" y2="' + r1(cy - R * 1.12 * Math.sin(v)) + '"/>', txt(cx + R * 1.16 * Math.cos(v), cy - R * 1.16 * Math.sin(v), 'yours', 'cd-yours cd-mlab', Math.cos(v) >= 0 ? 'start' : 'end'));
      });
      return '<svg class="uc-dsvg" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + esc(figLabel()) + '">' + o.join('') + '</svg>';
    }
    function gcd(a, b){ while(b){ var t = a % b; a = b; b = t; } return a || 1; }
    function graphSvg(){
      var wideFig = (window.innerWidth || 1280) > 999, Wg = wideFig ? 640 : 360, Hg = wideFig ? 400 : 330;
      var fn = f.fn === 'sin' ? Math.sin : Math.cos, G0 = 46, G1 = Wg - 16, R = Math.round((Hg - 110) / 2), gy = R + 60, o = [];
      var gx = function(t){ return G0 + t / TAU * (G1 - G0); }, gv = function(v){ return gy - R * v; };
      [1, -1].forEach(function(v){ o.push('<line class="uc-grid" x1="' + G0 + '" y1="' + gv(v) + '" x2="' + G1 + '" y2="' + gv(v) + '"/>', txt(G0 - 8, gv(v) + 5, v > 0 ? '1' : '−1', 'uc-tk', 'end')); });
      for(var k = 1; k <= 4; k++) o.push('<line class="uc-grid" x1="' + r1(gx(k * PI / 2)) + '" y1="' + (gy - R - 8) + '" x2="' + r1(gx(k * PI / 2)) + '" y2="' + (gy + R + 8) + '"/>');
      o.push('<line class="uc-axis" x1="' + G0 + '" y1="' + gy + '" x2="' + (G1 + 6) + '" y2="' + gy + '"/><line class="uc-axis" x1="' + G0 + '" y1="' + (gy - R - 14) + '" x2="' + G0 + '" y2="' + (gy + R + 14) + '"/>');
      ['0', 'π/2', 'π', '3π/2', '2π'].forEach(function(s, k){ o.push(txt(gx(k * PI / 2), gy + R + 34, s, 'uc-tk')); });
      if(done.inc){ (f.fn === 'sin' ? [[0, PI / 2], [3 * PI / 2, TAU]] : [[PI, 3 * PI / 2], [3 * PI / 2, TAU]]).forEach(function(iv){ o.push('<rect class="uc-band" x="' + r1(gx(iv[0])) + '" y="' + (gy + R + 4) + '" width="' + r1(gx(iv[1]) - gx(iv[0])) + '" height="8" rx="4"/>'); }); o.push(txt(G1, gy + R - 2, 'increasing', 'uc-lab uc-c-ok', 'end')); }
      var d = '';
      for(var i = 0; i <= 200; i++){ var t = TAU * i / 200; d += (i ? 'L' : 'M') + r1(gx(t)) + ' ' + r1(gv(fn(t))); }
      o.push('<path class="uc-trace ' + (f.fn === 'sin' ? 'uc-sin-c' : 'uc-cos-c') + '" d="' + d + '"/>');
      o.push(txt(G1, gv(fn(TAU)) - 10, 'y = ' + f.fn + ' θ', 'uc-lab ' + (f.fn === 'sin' ? 'uc-c-sin' : 'uc-c-cos'), 'end'));
      var Q = [f.q * PI / 2, (f.q + 1) * PI / 2];
      o.push('<rect class="uc-qiv" x="' + r1(gx(Q[0])) + '" y="' + (gy - R - 8) + '" width="' + r1(gx(Q[1]) - gx(Q[0])) + '" height="' + (2 * R + 16) + '"/>');
      if(done.rate){
        var m0 = (Q[0] + Q[1]) / 2;
        [[Q[0], m0], [m0, Q[1]]].forEach(function(h, j){ o.push('<line class="uc-sec" x1="' + r1(gx(h[0])) + '" y1="' + r1(gv(fn(h[0]))) + '" x2="' + r1(gx(h[1])) + '" y2="' + r1(gv(fn(h[1]))) + '"/>'); void j; });
        o.push(f.q === 3 ? txt(G1, gy - R - 14, 'secant slopes on the two halves', 'uc-lab', 'end') : f.q === 0 ? txt(gx(Q[0]) + 2, gy - R - 14, 'secant slopes on the two halves', 'uc-lab', 'start') : txt(gx(m0), gy - R - 14, 'secant slopes on the two halves', 'uc-lab', 'middle'));
      }
      if(done.zero) [0, 1, 2, 3, 4].map(function(k){ return k * PI / 2; }).filter(function(x){ return Math.abs(fn(x)) < 1e-9; }).forEach(function(x){ o.push('<circle class="uc-zero" cx="' + r1(gx(x)) + '" cy="' + gy + '" r="6"/>'); });
      var a = UC.angle(f.m);
      if(done.val){ o.push('<line class="uc-cur" x1="' + r1(gx(a.theta)) + '" y1="' + gy + '" x2="' + r1(gx(a.theta)) + '" y2="' + r1(gv(fn(a.theta))) + '"/><circle class="uc-pfix" cx="' + r1(gx(a.theta)) + '" cy="' + r1(gv(fn(a.theta))) + '" r="6.5"/>', txt(gx(a.theta) + 8, gv(fn(a.theta)) + (fn(a.theta) >= 0 ? -10 : 22), esc('(' + a.text + ', ' + a[f.fn].text + ')'), 'uc-plab', a.theta > PI * 1.4 ? 'end' : 'start')); }
      else o.push('<line class="uc-cur" x1="' + r1(gx(a.theta)) + '" y1="' + (gy - R - 8) + '" x2="' + r1(gx(a.theta)) + '" y2="' + (gy + R + 8) + '"/>', txt(gx(a.theta), gy - R - 14, 'θ = ' + esc(a.text), 'uc-lab'));
      if(isFinite(yours.val) && Math.abs(yours.val) <= 1.4) o.push('<line class="cd-yours" x1="' + G0 + '" y1="' + r1(gv(yours.val)) + '" x2="' + G1 + '" y2="' + r1(gv(yours.val)) + '"/>', txt(G0 + 6, gv(yours.val) - 6, 'yours: ' + T.numText(yours.val), 'cd-yours cd-mlab', 'start'));
      return '<svg class="uc-dsvg" viewBox="0 0 ' + Wg + ' ' + Hg + '" role="img" aria-label="' + esc(figLabel()) + '">' + o.join('') + '</svg>';
    }
    function figLabel(){
      if(f.kind === 'graph') return 'The graph of y = ' + f.fn + ' θ for θ from 0 to 2π, with the interval in the last step shaded.';
      if(f.kind === 'ray') return 'A ray from the origin through the point (' + f.x + ', ' + f.y + ') on a circle of radius ' + f.r + '.';
      return f.hide && !done.theta ? 'A circle of radius ' + f.r + ' centered at the origin.' : 'The unit circle with the terminal ray of θ' + (p.type === 'coords' || p.type === 'degrees' ? '' : ' = ' + UC.angle(f.m).text) + ' and the point P.';
    }
    function redraw(){ box.innerHTML = f.kind === 'graph' ? graphSvg() : circleSvg(); }
    redraw();
    return {
      done: function(k){ done[k] = true; delete yours[k]; redraw(); },
      tryOn: function(s, t){
        if(s.kind !== 'num') return false;
        if(t.ok || t.shown){ delete yours[s.key]; return false; }
        var k = s.key, v = t.value;
        if(f.kind === 'graph' && k === 'val'){ yours.val = v; redraw(); return true; }
        if(f.kind !== 'graph' && ['cos', 'sin', 'theta', 'ref'].indexOf(k) > -1 && p.type !== 'ray' && p.type !== 'values'){ yours[k] = v; redraw(); return true; }
        return false;
      }
    };
  }
  function quiz(host, data){
    var fig = null;
    T.drill(host, data, { slug: 'unit-circle', noun: 'drill',
      types: UC.KINDS.map(function(k){ return { value: k, label: UC.TITLE[k] }; }), typeLabel: 'Problem type',
      generate: UC.generate, title: function(p){ return p.title; },
      extra: function(el, p){ fig = drillFig(el, p); },
      onStep: function(s){ if(fig) fig.done(s.key); },
      onTry: function(s, t){ return fig ? fig.tryOn(s, t) : false; },
      method: function(s, p){ return METHOD[p.type + ':' + s.key] || METHOD[s.key]; } });
  }

  function boot(){
    T.mount('unit-circle', function(app, data){
      var ex = null, kit = !!(window.LevlKit2 && window.LevlStudio && app.getAttribute('data-studio'));
      var md = T.modes(app, { slug: 'unit-circle',
        explore: function(host){ ex = explore(host, data); if(window.LevlToolTest) window.ApPrecalcUnitCircle = ex._t; },
        quiz: function(host){ quiz(host, data); },
        onShow: function(m){ if(ex) ex.shown(m); setTimeout(function(){ if(m === 'explore' && ex) ex.redraw(); }, 30); },
        studio: kit ? { kit2: function(pane, s){ return ex.kit2(pane, s); } } : {} });
      if(!kit || !T.studioOf(app)) ex.plain();
      return md;
    });
  }
  /* The page loads the kit (pages.json "kit2": true). A cached copy of the old page would not: fetch it then. */
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApPrecalcBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js'; sc.onload = boot; sc.onerror = boot; document.head.appendChild(sc);
  }
})();
