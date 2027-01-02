/* Oxygen Binding Lab (biochemistry/tools/oxygen-binding-lab.html): docs/tools-v2-oxygen-binding-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: cooperativity lets hemoglobin fill in the lungs and empty in the tissue; acid, CO2 and
   BPG shift the curve. A loop of blood runs round an air sac and a muscle. Each red cell carries one hemoglobin drawn huge,
   with its four sites. Beside it the curve, with the lungs and the muscle as two points on it.

   S.st is what is set; A is what the picture shows now. The cells, the numbers and the curve all read A (now()), so they never
   disagree. Ten carriers leave the lungs and ten leave the muscle; X.deal makes their full sites add up to the percent shown.
   Model: BchMath.oxygenBindingLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BchTools, M = window.BchMath, K = window.LevlKit2, X = M && M.oxygenBindingLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, SLUG = 'oxygen-binding-lab', KNOBS = { pl: X.LUNG, pt: X.MUSCLE, bpg: X.BPGS, ph: X.PHS };
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  // the notes' colors: purple T, blue R, red oxygen, amber BPG, blue plus for protons
  var KIN = { T: ['#EFE7F7', '#B596D3', '#5C3A7D'], R: ['#E3F2F8', '#7FB9D0', '#1C5568'], mb: ['#FBE3E8', '#E29BAC', '#8A3048'], one: ['#F3F6E4', '#B9C58A', '#55622A'], q: ['#F2F2F2', '#C6C6C6', '#66686A'] };
  var C = {
    light: { bg0: '#F8ECE4', bg1: '#EFD9CD', wall: '#D98E83', wall1: '#B8655B', pl: '#FBEFD9', air0: '#FFFFFF', air1: '#D3EBF3', airS: '#C97F76', mus0: '#E8A48D', mus1: '#CB7A63', musS: '#9A4E3A', lab: '#231815', halo: 'rgba(255,255,255,.9)', panel: '#FFFFFF', pS: '#A08C82', pT: '#1F2A28', grid: '#E3E6E5', tick: '#4A5652', l: '#11694D', m: '#A8430C', o: '#B3230F', b: '#7A4E04', hb: '#22304A', mb: '#8A3048', one: '#55622A', x: '#22304A', dim: '#8C9693', lB: 'rgba(17,105,77,.1)', mB: 'rgba(194,87,26,.13)' },
    dark: { bg0: '#352A27', bg1: '#28201E', wall: '#9C5B52', wall1: '#6F3B34', pl: '#5A4A3E', air0: '#40606B', air1: '#2A444E', airS: '#B4776D', mus0: '#8A4B39', mus1: '#6B3728', musS: '#C98973', lab: '#FBF3EE', halo: 'rgba(24,16,14,.85)', panel: '#1B2220', pS: '#7E8C87', pT: '#F2F6F4', grid: '#34403C', tick: '#B7C3BE', l: '#83D9B7', m: '#FFAE80', o: '#FF9C8C', b: '#F2CE84', hb: '#DCE6F5', mb: '#F3AABA', one: '#CBD896', x: '#DCE6F5', dim: '#7F8E88', lB: 'rgba(131,217,183,.13)', mB: 'rgba(255,174,128,.14)' }
  }, P;
  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ball(c, x, y, r, I, lw){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, I[0]); g.addColorStop(1, I[1]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = lw || Math.max(1, r * 0.13); c.strokeStyle = I[2]; c.stroke(); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { load: X.usual(), shift: X.usual() }, tab = 'load', S = { mode: 'explore', q: null, st: EX.load }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {};

    /* ---- the stage */
    var stage = el('div', 'ob-stage'), WHY = { load: 'Hemoglobin fills in the lungs and empties where oxygen is low', shift: 'Acid, CO₂ and BPG loosen hemoglobin’s grip on oxygen' };
    var head = K.head({ purpose: WHY.load, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to change', big: true, value: 'load', items: [{ value: 'load', label: 'Load and unload' }, { value: 'shift', label: 'Shift the curve' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'ob-scene', '<svg class="ob-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ob-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'ob-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why this much oxygen unloads' }), why = el('div', 'ob-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls on the picture */
    var bar = el('div', 'ob-bar'); layer.el.appendChild(bar);
    var bR = el('button', 'ob-b', K.icon('again') + '<span>Back to usual</span>'); bR.type = 'button'; bR.setAttribute('aria-label', 'Back to usual'); bR.title = 'Back to usual';
    bR.addEventListener('click', function(){ EX[tab] = S.st = X.usual(); syncKnobs(); change(); });
    var chips = el('div', 'ob-ions'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'What the blood carries');
    ['hb', 'mb', 'one'].forEach(function(k){ var b = el('button', 'ob-ion', X.CAR[k].name); b.type = 'button'; b.dataset.k = k; b.addEventListener('click', function(){ if(S.q || S.st.k === k) return; S.st.k = k; first(); tour.did('car'); syncKnobs(); change(); T.event('biochemistry-tool-set', { tool: SLUG, what: 'carrier' }); }); chips.appendChild(b); });
    bar.appendChild(chips); bar.appendChild(bR);
    function idx(list, v){ var b = 0; list.forEach(function(x, i){ if(Math.abs(x - v) < Math.abs(list[b] - v)) b = i; }); return b; }
    var kn = {}, KL = { pl: ['Oxygen pressure in the lungs', 'l', ' millimeters of mercury'], pt: ['Oxygen pressure in the muscle', 'm', ' millimeters of mercury'], bpg: ['BPG in the red cells', 'b', ' millimolar'], ph: ['Carbon dioxide and acid in the muscle', 'm', ''] };
    ['pl', 'pt', 'bpg', 'ph'].forEach(function(w){
      kn[w] = K.drag(layer, { key: 'bch-ob-' + w, label: KL[w][0], min: 0, max: KNOBS[w].length - 1, step: 1, value: idx(KNOBS[w], S.st[w]), track: [0, 0, 1, 0], chip: false, quiet: w === 'pl' || w === 'bpg',
        valuetext: function(v){ return (w === 'ph' ? 'pH ' + pH(KNOBS[w][v]) : KNOBS[w][v]) + KL[w][2]; }, onInput: function(v){ S.st[w] = KNOBS[w][v]; first(); if(S.q) S.q.touched(); tour.did(w); change(); } });
      kn[w].el.classList.add('is-' + KL[w][1]);
    });
    function knobsOn(){ return !S.q || S.q.p.type === 'make' && !S.q.done; }
    function shifty(){ var q = S.q; return q ? /make|bohr/.test(q.p.type) || q.p.type === 'change' && (S.st.ph !== 7.4 || S.st.bpg !== 5) : tab === 'shift'; }
    function syncKnobs(){
      var on = knobsOn(), sh = S.q ? true : tab === 'shift'; Object.keys(kn).forEach(function(w){ kn[w].hide(!on || (w === 'pl' || w === 'pt') === sh); kn[w].value(idx(KNOBS[w], S.st[w])); });
      bar.hidden = !!S.q; chips.hidden = tab === 'shift'; chips.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.k === S.st.k)); }); bR.classList.toggle('is-ic', !chips.hidden); place();
    }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(S.q){ scene.style.height = (ph ? (knobsOn() ? 500 : 440) : knobsOn() ? 720 : 640) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 560 : 680, ph ? 620 : 800) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 560, stack = W / H < 1.4, k = knobsOn(), g = { W: W, H: H, nar: nar, stack: stack }, y0 = S.q ? 8 : nar ? 54 : 56, ks = k ? (nar ? 62 : 72) : 8, gw, gh, fs = S.q && window.innerWidth >= 1000 ? 36 : 0; // the frame's full screen button has the corner
      if(stack){ gh = nar ? (S.q ? 188 : 206) : clamp(H * 0.36, 210, 330); g.g = [nar ? 4 : 14, H - gh - (nar ? 4 : 12) - fs, W - (nar ? 8 : 28), gh]; g.sw = W; g.sb = g.g[1]; }
      else { gw = clamp(W * 0.33, 300, 460); g.g = [W - gw - 14, 14, gw, H - 28 - fs]; g.sw = W - gw - 14; g.sb = H; }
      var m = nar ? 4 : 16, lw = g.sw - 2 * m, av = g.sb - ks - y0 - (nar ? 2 : 6), lh = Math.min(av, lw * 0.74); y0 += (av - lh) / 2;
      g.th = clamp(Math.min(lw * 0.125, lh * 0.19), 34, 78); g.lx = m + 5; g.ly = y0 + 5; g.lw = lw - 10; g.lh = lh - 10; g.r = (g.lh - g.th) / 2; g.cy = g.ly + g.lh / 2; g.c0 = g.lx + g.th / 2 + g.r; g.c1 = g.lx + g.lw - g.th / 2 - g.r;
      g.S = Math.max(0, g.c1 - g.c0); g.P = 2 * g.S + 2 * PI * g.r; g.win = Math.min(PI * g.r / 2 / g.P, 0.12); g.ri = g.r - g.th / 2 - 5;
      g.ix = g.c0 - g.ri; g.iw = g.c1 + g.ri - g.ix; g.mid = g.ix + g.iw / 2; g.cw = nar ? 86 : clamp(g.iw * 0.32, 150, 230); g.ww = (g.iw - g.cw) / 2; g.nf = Math.max(3, Math.round(2 * g.ri / (nar ? 26 : 52)));
      g.cell = Math.min(g.th * 0.94, g.P / 20 * 0.97); g.hs = g.cell * 0.82; g.o = nar ? 3 : 5;
      g.ky = g.sb - (nar ? 19 : 22); g.kt = g.ky - (nar ? 27 : 32); g.kx = [g.sw * 0.25, g.sw * 0.75]; g.kw = Math.min(g.sw * 0.25 - (nar ? 26 : 40), 170);
      var b = g.g; g.px0 = b[0] + (nar ? 34 : 48); g.px1 = b[0] + b[2] - (nar ? 15 : 20); g.py0 = b[1] + (nar ? 24 : 40); g.py1 = b[1] + b[3] - (nar ? 34 : 48);
      G = g; bg = null; SPR = {}; slots(); place(); if(!A.ready) snap(); else frees(true); paint();
    }
    function place(){
      if(!G) return; [['pl', 0], ['bpg', 0], ['pt', 1], ['ph', 1]].forEach(function(q){ var x = G.kx[q[1]]; kn[q[0]].place([x - G.kw, G.ky, x + G.kw, G.ky]); });
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }
    function at(u){ // a point on the loop: 0 is the far left (beside the air sac), 0.5 the far right (beside the muscle)
      var L = ((u % 1) + 1) % 1 * G.P, q = PI * G.r / 2, a; if(L < q){ a = PI + L / G.r; return [G.c0 + G.r * Math.cos(a), G.cy + G.r * Math.sin(a)]; } L -= q; if(L < G.S) return [G.c0 + L, G.cy - G.r]; L -= G.S;
      if(L < 2 * q){ a = -PI / 2 + L / G.r; return [G.c1 + G.r * Math.cos(a), G.cy + G.r * Math.sin(a)]; } L -= 2 * q; if(L < G.S) return [G.c1 - L, G.cy + G.r]; L -= G.S; a = PI / 2 + L / G.r; return [G.c0 + G.r * Math.cos(a), G.cy + G.r * Math.sin(a)];
    }
    function loop(c, r){ c.beginPath(); c.arc(G.c0, G.cy, r, PI / 2, PI * 1.5); c.lineTo(G.c1, G.cy - r); c.arc(G.c1, G.cy, r, -PI / 2, PI / 2); c.closePath(); }
    function room(c, side){ // the air sac ends in round lobes, the muscle in the round ends of its fibers
      var n = side ? G.nf : 3, h = 2 * G.ri / n, b = side ? G.nar ? 4 : 8 : G.nar ? 8 : 16, x = side ? G.ix + G.iw - G.ww + b : G.ix + G.ww - b, far = side ? x + G.ww + 60 : G.ix - 60, y = G.cy - G.ri, d = side ? -1 : 1, i; c.beginPath(); c.moveTo(far, y - 9); c.lineTo(x, y - 9); c.lineTo(x, y);
      for(i = 0; i < n; i++) c.bezierCurveTo(x + d * b * 1.4, y + h * (i + 0.02), x + d * b * 1.4, y + h * (i + 0.98), x, y + h * (i + 1)); c.lineTo(x, y + 2 * G.ri + 9); c.lineTo(far, y + 2 * G.ri + 9); c.closePath();
    }
    function inRoom(side, x, y, m){ // inside the air sac (0) or the muscle (1), m from its edge and clear of its label
      var a = side ? G.ix + G.iw - G.ww : G.ix, dx = side ? Math.max(0, x - G.c1) : Math.max(0, G.c0 - x), dy = Math.abs(y - G.cy); if(x < a + m || x > a + G.ww - m || dy > G.ri - m || Math.sqrt(dx * dx + dy * dy) > G.ri - m) return false;
      return !(Math.abs(x - a - G.ww / 2) < Math.min(G.ww * 0.47, G.nar ? 40 : 66) && dy < (G.nar ? 23 : 32));
    }
    var SL = [[], []];
    function slots(){ SL = [0, 1].map(function(side){ var r = M.rng(side ? 12 : 5), a = side ? G.ix + G.iw - G.ww : G.ix, out = [], gap = G.nar ? 13 : 24; for(var tries = 0; out.length < 46 && tries < 6000; tries++){ if(tries % 700 === 699) gap *= 0.86; var x = a + r() * G.ww, y = G.cy + (r() * 2 - 1) * G.ri; if(!inRoom(side, x, y, G.nar ? 8 : 15) || out.some(function(p){ return Math.hypot(p[0] - x, p[1] - y) < gap; })) continue; out.push([x, y]); } return out; }); }

    /* ================================================================ the still picture */
    function newCanvas(w, h){ var v = document.createElement('canvas'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); var c = v.getContext('2d'); c.scale(dpr, dpr); return [v, c]; }
    function drawBg(){
      var q = newCanvas(G.W, G.H), c = q[1], W = G.W, H = G.H, r = M.rng(9), i, g, x, y;
      g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.bg0); g.addColorStop(1, P.bg1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = P.wall; c.lineWidth = 1.5; for(i = 0; i < (G.nar ? 40 : 110); i++){ x = r() * W; y = r() * H; c.globalAlpha = 0.1 + r() * 0.08; c.beginPath(); c.ellipse(x, y, 14 + r() * 16, 9 + r() * 9, r() * 3, 0, 7); c.stroke(); } c.globalAlpha = 1; // loose cells of the body around the vessel
      // the vessel: a wall of thin flat cells, and plasma
      c.save(); c.shadowColor = 'rgba(70,20,10,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 4; loop(c, G.r); c.lineWidth = G.th + 9; c.strokeStyle = P.wall; c.stroke(); c.restore(); loop(c, G.r); c.lineWidth = G.th; c.strokeStyle = P.pl; c.stroke();
      [G.r + G.th / 2 + 2.2, G.r - G.th / 2 - 2.2].forEach(function(R){ loop(c, R); c.lineWidth = 1.2; c.strokeStyle = P.wall1; c.setLineDash([G.nar ? 22 : 40, 3]); c.stroke(); c.setLineDash([]); });
      for(i = 0; i < (G.nar ? 22 : 34); i++){ var p = at(i / (G.nar ? 22 : 34) + 0.013), o = [p[0] - clamp(p[0], G.c0, G.c1), p[1] - G.cy], d = Math.hypot(o[0], o[1]) || 1, e = (i % 2 ? 1 : -1) * (G.th / 2 + 2.4), a = Math.atan2(o[1], o[0]); c.beginPath(); c.ellipse(p[0] + o[0] / d * e, p[1] + o[1] / d * e, 2.1, G.nar ? 5 : 8, a, 0, 7); c.fillStyle = P.wall1; c.fill(); }
      // the air sac and the muscle, each in its bend of the vessel
      [0, 1].forEach(function(side){
        c.save(); loop(c, G.ri); c.clip(); c.save(); room(c, side); c.clip(); var a0 = side ? G.ix + G.iw - G.ww : G.ix, cxm = a0 + G.ww / 2;
        if(!side){ g = c.createRadialGradient(cxm, G.cy, 8, cxm, G.cy, G.ri * 1.25); g.addColorStop(0, P.air0); g.addColorStop(1, P.air1); c.fillStyle = g; c.fillRect(G.ix - 5, G.cy - G.ri - 5, G.ww + 10, 2 * G.ri + 10); }
        else {
          c.fillStyle = P.mus1; c.fillRect(a0 - 5, G.cy - G.ri - 5, G.ww + 10, 2 * G.ri + 10); var n = G.nf, fh = 2 * G.ri / n;
          for(i = 0; i < n; i++){ y = G.cy - G.ri + i * fh; g = c.createLinearGradient(0, y, 0, y + fh); g.addColorStop(0, P.mus1); g.addColorStop(0.4, P.mus0); g.addColorStop(1, P.mus1); rr(c, a0 + 1, y + 1.5, G.ww + 40, fh - 3, fh * 0.4); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = P.musS; c.globalAlpha = 0.55; c.stroke(); c.save(); rr(c, a0 + 1, y + 1.5, G.ww + 40, fh - 3, fh * 0.4); c.clip(); c.globalAlpha = 0.24; c.lineWidth = G.nar ? 1.6 : 2.6; for(x = a0 - 6; x < a0 + G.ww + 8; x += G.nar ? 6 : 10){ c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 3, y + fh / 2, x, y + fh); c.stroke(); } c.restore(); c.globalAlpha = 1; }
        }
        c.restore(); c.save(); room(c, side); c.clip(); loop(c, G.ri - 1); c.lineWidth = 4; c.strokeStyle = side ? P.musS : P.airS; c.stroke(); c.restore(); room(c, side); c.lineWidth = side ? 3 : 4; c.strokeStyle = side ? P.musS : P.airS; c.stroke(); c.restore();
      });
      graphBase(c); return q[0];
    }
    /* A carrier: hemoglobin in its T or R shape, or four single ones. SITE[kind] holds the four hemes, in widths of the whole. */
    var SHAPE = { T: [[-0.23, -0.24, 0.22], [0.23, -0.24, 0.22], [-0.3, 0.23, 0.22], [0.3, 0.23, 0.22]], R: [[-0.2, -0.24, 0.225], [0.23, -0.2, 0.225], [-0.23, 0.2, 0.225], [0.2, 0.25, 0.225]], s: [[-0.25, -0.25, 0.185], [0.25, -0.25, 0.185], [-0.25, 0.25, 0.185], [0.25, 0.25, 0.185]] };
    function carrier(c, kind, z){ var sh = SHAPE[kind === 'T' || kind === 'R' ? kind : kind === 'q' && !A.solo ? 'T' : 's'], I = KIN[kind]; sh.forEach(function(q){ ball(c, q[0] * z, q[1] * z, q[2] * z, I, Math.max(1, z * 0.028)); }); if(kind !== 'q') sh.forEach(function(q){ c.beginPath(); c.arc(q[0] * z, q[1] * z, z * 0.1, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = Math.max(0.9, z * 0.022); c.strokeStyle = I[2]; c.stroke(); }); }
    function sprite(key, w, fn){ if(SPR[key]) return SPR[key]; var q = newCanvas(w, w); q[1].translate(w / 2, w / 2); fn(q[1]); q[0].w = w; return SPR[key] = q[0]; }
    function stamp(c, v, x, y){ c.drawImage(v, x - v.w / 2, y - v.w / 2, v.w, v.w); }
    function disc(c, k){ var R = G.cell / 2 - 1, a = [[176, 72, 92], [228, 84, 70]], m = a[0].map(function(v, i){ return Math.round(mix(v, a[1][i], k / 4)); }), g = c.createRadialGradient(-R * 0.2, -R * 0.25, R * 0.15, 0, 0, R); g.addColorStop(0, 'rgb(' + m.map(function(v){ return Math.round(v * 0.84); }) + ')'); g.addColorStop(0.62, 'rgb(' + m + ')'); g.addColorStop(1, 'rgb(' + m.map(function(v){ return Math.min(255, Math.round(v * 1.12)); }) + ')'); c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = G.nar ? 1 : 1.6; c.strokeStyle = 'rgb(' + m.map(function(v){ return Math.round(v * 0.62); }) + ')'; c.stroke(); }
    function oxy(c, x, y, r, a){ if(a <= 0.02) return; c.globalAlpha = a; var v = sprite('o' + r.toFixed(1), r * 2 + 4, function(q){ ball(q, 0, 0, r, ['#FF9A86', '#D8412F', '#7E1D10'], Math.max(0.8, r * 0.2)); }); stamp(c, v, x, y); c.globalAlpha = 1; }
    function co2(c, x, y, a){ if(a <= 0.02) return; c.globalAlpha = a; stamp(c, sprite('co2', G.o * 7, function(q){ var r = G.o * 0.95, D = ['#C9CED1', '#7B868C', '#30383C']; ball(q, -r * 1.55, 0, r * 0.9, D, 1); ball(q, r * 1.55, 0, r * 0.9, D, 1); ball(q, 0, 0, r * 1.05, ['#7B868C', '#343C40', '#101416'], 1); }), x, y); c.globalAlpha = 1; }
    function plus(c, x, y, a){ if(a <= 0.02) return; c.globalAlpha = a; stamp(c, sprite('h', G.o * 4, function(q){ var r = G.o * 1.15; ball(q, 0, 0, r, ['#5E9BE0', '#1D5FA8', '#0D3565'], 1); q.lineWidth = Math.max(1.2, r * 0.32); q.strokeStyle = '#fff'; q.lineCap = 'round'; q.beginPath(); q.moveTo(-r * 0.5, 0); q.lineTo(r * 0.5, 0); q.moveTo(0, -r * 0.5); q.lineTo(0, r * 0.5); q.stroke(); }), x, y); c.globalAlpha = 1; }
    function bpgDot(c, x, y, a){ if(a <= 0.02) return; c.globalAlpha = a; var z = G.hs; stamp(c, sprite('bpg', z * 0.4, function(q){ ball(q, 0, 0, z * 0.12, ['#FFD98C', '#E9A23B', '#7A4E04'], Math.max(1, z * 0.025)); }), x, y); c.globalAlpha = 1; }

    /* ================================================================ what moves */
    var PERM = M.shuffle(M.rng(31), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), rs = M.rng(77);
    var A = { ready: false, solo: false, kind: 'hb', run: 0.025, parts: [], free: [[], []], cells: [], due: 0 }, raf = 0, last = 0, now0 = 0, seen = true, KEYS = ['pl', 'pt', 'bpg', 'ph', 'hl', 'ht', 'n'];
    for(var ci = 0; ci < 20; ci++) A.cells.push({ u: ci / 20, j: PERM[ci % 10], ord: M.shuffle(rs, [0, 1, 2, 3]), a: [0, 0, 0, 0], wait: [0, 0, 0, 0], r: 0, k: null, b: 0, pos: [0, 0] });
    function goal(){ var st = S.st; return { pl: st.pl, pt: st.pt, bpg: st.bpg, ph: st.ph, hl: Math.log(X.p50(st, 'l')), ht: Math.log(X.p50(st, 't')), n: X.nOf(st) }; }
    function now(){ return { l: 100 * X.hill(A.pl, Math.exp(A.hl), A.n), t: 100 * X.hill(A.pt, Math.exp(A.ht), A.n) }; }
    function hide(){ var q = S.q; if(!q || q.done || q.show) return {}; return { full: { t: 1, c: 1 }, deliver: { l: 1, t: 1, c: 1 }, bohr: { t: 1, c: 1 }, hill: { c: 1 }, change: {}, make: { l: 1, t: 1, c: 1 } }[q.p.type]; }
    function snap(){ var g = goal(); KEYS.forEach(function(k){ A[k] = g[k]; }); A.kind = S.st.k; A.solo = /mb|one/.test(A.kind); A.ready = true; A.parts = []; frees(true); cells(0, true); }
    function frees(fast){ // one free oxygen for every 5 mmHg; carbon dioxide and protons rise with the acid
      var sh = shifty(), want = [{ o: Math.max(1, Math.round(S.st.pl / 5)) }, { o: Math.max(1, Math.round(S.st.pt / 5)), c: sh ? Math.max(1, Math.round((7.65 - S.st.ph) * 20)) : 0, h: sh ? Math.max(0, Math.round((7.5 - S.st.ph) * 14)) : 0 }];
      want.forEach(function(w, side){ var F = A.free[side]; ['o', 'c', 'h'].forEach(function(t){ var L = F.filter(function(f){ return f.t === t && f.on; }), n = w[t] || 0; while(L.length > n) L.pop().on = false; while(L.length < n){ var used = F.map(function(f){ return f.p; }), p = 0; while(used.indexOf(p) >= 0) p++; if(p >= SL[side].length) break; var f = { t: t, on: true, a: fast ? 1 : 0, p: p, ph: (p * 2.4) % 6.28 }; F.push(f); L.push(f); } }); if(fast) A.free[side] = F.filter(function(f){ return f.on; }); });
    }
    function sitePos(q, i){ var a = A.solo ? SHAPE.s[i] : SHAPE.T[i], b = A.solo ? a : SHAPE.R[i], r = ease(q.r); return [q.pos[0] + mix(a[0], b[0], r) * G.hs, q.pos[1] + mix(a[1], b[1], r) * G.hs]; }
    function cells(dt, fast){
      var o = now(), dl = X.deal(o.l / 100, !A.solo), dt2 = X.deal(o.t / 100, !A.solo), W = G.win, h = hide(), sh = shifty(), frac = A.solo ? 0 : A.bpg / (A.bpg + X.KB);
      A.cells.forEach(function(q){
        var u = (q.u + A.run) % 1, a = dl[q.j], v = dt2[q.j], k, w, bend = 0; q.now = u; q.pos = at(u); if(!K.reduced()) q.pos[1] += Math.sin(now0 * 1.3 + q.u * 40) * (G.nar ? 0.5 : 1.4);
        if(Math.abs(u - 0.5) < W){ w = (u - 0.5 + W) / (2 * W); k = a - Math.min(a - v, Math.floor((a - v) * w + 0.5)); bend = 1; } else { var u2 = u > 0.5 ? u - 1 : u; if(Math.abs(u2) < W){ w = (u2 + W) / (2 * W); k = v + Math.min(a - v, Math.floor((a - v) * w + 0.5)); bend = -1; } else k = u < 0.5 ? a : v; }
        q.hid = !!(u < 0.5 ? h.l : h.t); q.want = u < 0.5 ? a : v; q.bend = bend;
        if(q.k != null && k !== q.k && !fast && bend && !h.l && !h.t){ var up = k > q.k, m = up ? q.k : k, end = up ? k : q.k; for(; m < end; m++){ var i = q.ord.indexOf(m), sp = sitePos(q, i); if(up && bend < 0){ q.wait[i] = 0.42; A.parts.push({ t: 'o', q: q, i: i, from: inner(q.pos, 0), u: 0 }); } else if(!up && bend > 0) A.parts.push({ t: 'o', from: sp, to: inner(q.pos, 1), u: 0 }); } }
        q.k = k; for(var z = 0; z < 4; z++){ var on = q.ord[z] < k ? 1 : 0; if(q.wait[z] > 0 && on){ q.wait[z] -= dt; continue; } q.a[z] = fast ? on : clamp(q.a[z] + (on ? dt : -dt) * 6, 0, 1); }
        var R = k >= 3 ? 1 : 0; q.r = fast ? R : clamp(q.r + (R ? dt : -dt) * 3, 0, 1); var B = sh && !A.solo && !R && ((q.j * 7) % 10 + 0.5) / 10 < frac ? 1 : 0; q.b = fast ? B : clamp(q.b + (B ? dt : -dt) * 4, 0, 1); var Hh = sh && !A.solo && !R && A.ph < 7.38 ? 1 : 0; q.h = fast ? Hh : clamp((q.h || 0) + (Hh ? dt : -dt) * 4, 0, 1);
      });
    }
    function inner(p, side){ // a spot inside the air sac or the muscle, straight in from the vessel
      var c = [side ? G.c1 : G.c0, G.cy], d = [c[0] - p[0], c[1] - p[1]], L = Math.hypot(d[0], d[1]) || 1, w = G.th / 2 + Math.min(G.ri * 0.4, G.nar ? 20 : 48); return [p[0] + d[0] / L * w, p[1] + d[1] / L * w];
    }
    function moving(){ var g = goal(); return KEYS.some(function(k){ return Math.abs(A[k] - g[k]) > 1e-3; }); }
    function change(){ var solo = /mb|one/.test(S.st.k); if(solo !== A.solo){ A.cells.forEach(function(q){ q.k = null; }); A.solo = solo; A.swap = 0; } else if(S.st.k !== A.kind) A.swap = 0; A.kind = S.st.k; frees(K.reduced()); words(); if(K.reduced()){ snap(); paint(); return; } go1(); }
    function go1(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ snap(); paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, g = goal(); last = t; now0 += dt; A.run = (A.run + dt / 30) % 1; A.swap = Math.min(1, (A.swap == null ? 1 : A.swap) + dt * 3.5);
      KEYS.forEach(function(k){ var d = g[k] - A[k], m = Math.max(Math.abs(d) * (1 - Math.exp(-dt * 6)), dt * { pl: 6, pt: 4, bpg: 0.5, ph: 0.05, hl: 0.08, ht: 0.08, n: 0.15 }[k]); A[k] = Math.abs(d) <= m ? g[k] : A[k] + (d < 0 ? -m : m); });
      A.free.forEach(function(F, i){ F.forEach(function(f){ f.a = clamp(f.a + (f.on ? dt : -dt) * 3, 0, 1); }); A.free[i] = F.filter(function(f){ return f.on || f.a > 0; }); });
      cells(dt); A.parts.forEach(function(p){ p.u += dt / (p.t === 'c' ? 1.4 : p.q ? 0.55 : 0.9); }); A.parts = A.parts.filter(function(p){ return p.u < 1; });
      if(shifty()){ A.due += dt * Math.max(0.15, (7.65 - A.ph) * 5); if(A.due > 1){ A.due = 0; var P0 = at(0.5 + (Math.random() - 0.5) * 1.6 * G.win), P1 = inner(P0, 1); A.parts.push({ t: 'c', from: P1, to: P0, u: 0 }); } }
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) go1(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo !== false){ c.lineWidth = 4; c.strokeStyle = o.halo || P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function r0(x){ return M.fixed(x, 0); }
    function pH(x){ return x % 1 ? String(x) : x + '.0'; }
    function paint(){
      if(!G || !A.ready) return; if(!bg) bg = drawBg(); var c = cx, nar = G.nar, h = hide(), st0 = K.reduced(), o = now(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      A.free.forEach(function(F, side){ F.forEach(function(f){ var p = SL[side][f.p]; if(!p) return; var x = p[0] + (st0 ? 0 : Math.sin(now0 * 0.9 + f.ph) * (nar ? 1.5 : 4)), y = p[1] + (st0 ? 0 : Math.cos(now0 * 0.7 + f.ph * 1.6) * (nar ? 1.5 : 3)); if(f.t === 'o') oxy(c, x, y, G.o, f.a); else if(f.t === 'c') co2(c, x, y, f.a); else plus(c, x, y, f.a); }); });
      A.parts.forEach(function(p){ if(p.t === 'c') co2(c, mix(p.from[0], p.to[0], ease(p.u)), mix(p.from[1], p.to[1], ease(p.u)), clamp(Math.min(p.u, 1 - p.u) * 5, 0, 1)); });
      var z = G.hs + 6, sw = A.swap == null ? 1 : A.swap, pop = st0 ? 1 : 0.55 + 0.45 * ease(sw), kd = A.solo ? A.kind : 'T';
      var rO = Math.max(2.8, G.hs * 0.088); A.cells.forEach(function(q){
        var x = q.pos[0], y = q.pos[1], full = Math.round(q.a[0] + q.a[1] + q.a[2] + q.a[3]); stamp(c, sprite('d' + (q.hid ? 2 : full), G.cell + 2, function(k){ disc(k, q.hid ? 2 : full); }), x, y);
        if(q.hid){ stamp(c, sprite('q' + (A.solo ? 1 : 0), z, function(k){ carrier(k, 'q', G.hs); }), x, y); txt(c, x, y, '?', { s: G.hs * 0.5, w: 900, halo: '#fff', fg: '#3A3D3F' }); return; }
        c.save(); c.translate(x, y); c.scale(pop, pop); c.translate(-x, -y); if(A.solo) stamp(c, sprite(kd, z, function(k){ carrier(k, kd, G.hs); }), x, y); else { var r = ease(q.r); if(r < 1){ c.globalAlpha = r > 0 ? 1 - r * r : 1; stamp(c, sprite('T', z, function(k){ carrier(k, 'T', G.hs); }), x, y); } if(r > 0){ c.globalAlpha = r; stamp(c, sprite('R', z, function(k){ carrier(k, 'R', G.hs); }), x, y); } c.globalAlpha = 1; }
        for(var i = 0; i < 4; i++) if(q.a[i] > 0){ var s2 = sitePos(q, i); oxy(c, s2[0], s2[1], rO, q.a[i]); } bpgDot(c, x, y + G.hs * 0.25, q.b); if(q.h) [-1, 1].forEach(function(e){ plus(c, x + e * G.hs * 0.44, y + G.hs * 0.42, q.h); }); c.restore();
      });
      A.parts.forEach(function(p){ if(p.t !== 'o') return; var to = p.q ? sitePos(p.q, p.i) : p.to, e = ease(p.u); oxy(c, mix(p.from[0], to[0], e), mix(p.from[1], to[1], e), mix(p.q ? G.o : rO, p.q ? rO : G.o, e), p.q ? clamp(p.u * 6, 0, 1) : clamp((1 - p.u) * 4, 0, 1)); });
      words2(c, o, h); key(c); graph(c, o, h);
    }
    function words2(c, o, h){
      var nar = G.nar, m = G.mid, d = X.pts(o.l, o.t), f = nar ? 13 : 17, top = G.cy - G.ri, a = G.ix + G.ww / 2, b = G.ix + G.iw - G.ww / 2, bigS = nar ? 34 : clamp(G.ri * 0.5, 42, 74), hd = h.l || h.t;
      [[a, nar || G.ww < 225 ? 'Air sac' : 'Air sac in the lungs', A.pl, P.l], [b, 'Muscle', A.pt, P.m]].forEach(function(q){ txt(c, q[0], G.cy - (nar ? 9 : 13), q[1], { s: nar ? 15 : 18, w: 900 }); txt(c, q[0], G.cy + (nar ? 9 : 13), r0(q[2]) + ' mmHg', { s: nar ? 12.5 : 16, w: 800, fg: q[3] }); });
      txt(c, m, top + (nar ? 10 : 16), (h.l ? '?' : r0(o.l) + '%') + (nar ? ' →' : ' full →'), { s: f, w: 900, fg: P.l }); txt(c, m, 2 * G.cy - top - (nar ? 10 : 16), '← ' + (h.t ? '?' : r0(o.t) + '%') + (nar ? '' : ' full'), { s: f, w: 900, fg: P.m });
      txt(c, m, G.cy - (nar ? 14 : bigS * 0.28), hd ? '?' : String(d), { s: bigS, w: 900, fg: P.o }); txt(c, m, G.cy + (nar ? 11 : bigS * 0.36), 'of 100 sites', { s: nar ? 12.5 : 15.5, w: 800 }); txt(c, m, G.cy + (nar ? 26 : bigS * 0.36 + 19), 'unload', { s: nar ? 12.5 : 15.5, w: 800 });
      if(knobsOn()){
        var st = S.st, sh = S.q ? true : tab === 'shift', L = sh ? [[(nar ? 'BPG: ' : 'BPG in the red cells: ') + st.bpg + ' mM', P.b], [(nar ? 'CO₂ and acid: pH ' : 'CO₂ and acid in the muscle: pH ') + pH(st.ph), P.m]] : [[(nar ? 'Lungs: ' : 'O₂ in the lungs: ') + st.pl + ' mmHg' + (nar ? '' : st.pl >= 95 && st.pl <= 105 ? ', sea level' : st.pl <= 70 ? ', high mountain' : ''), P.l], [(nar ? 'Muscle: ' : 'O₂ in the muscle: ') + st.pt + ' mmHg' + (nar ? '' : st.pt === 40 ? ', at rest' : st.pt <= 5 ? ', nearly used up' : st.pt <= 20 ? ', hard work' : ''), P.m]];
        L.forEach(function(q, i){ c.font = '900 16px ' + font; var fs = Math.min(nar ? 13.5 : 16, 16 * (G.sw / 2 - 12) / c.measureText(q[0]).width); txt(c, G.kx[i], G.kt, q[0], { s: fs, w: 900, fg: q[1] }); });
      }
    }

    function key(c){ // what the shapes are, beside the buttons; shorter words where there is less room
      if(S.q || A.solo) return; var nar = G.nar, sh = tab === 'shift', x0 = bar.offsetLeft + bar.offsetWidth + (nar ? 9 : 22), end = (G.stack ? G.W : G.g[0]) - 8, y = 30, fs = nar ? 13 : 14.5, r = nar ? 6 : 8, x = x0, W = [': holds loosely', ': holds tightly'];
      c.font = '800 ' + fs + 'px ' + font; if(nar && !sh && x0 + r * 2 + 5 + c.measureText('R').width > end) return; var lng = !nar && !sh && x0 + 4 * r + 34 + c.measureText('T state' + W[0] + 'R state' + W[1]).width < end;
      var L = ['T', 'R'].map(function(k, i){ return [k, nar && !sh ? k : k + ' state' + (lng ? W[i] : '')]; }); if(sh) L.push(['b', 'BPG'], ['h', 'H⁺'], ['c', 'CO₂']);
      L.forEach(function(q, i){ var yy = !nar ? y : sh ? y + (i < 2 ? -11 : 11) : y + (i ? 11 : -11); if(nar && (i === 2 || !sh)) x = x0; var w = q[0] === 'c' ? r * 1.7 : r; if(q[0] === 'b') ball(c, x + r, yy, r * 0.85, ['#FFD98C', '#E9A23B', '#7A4E04']); else if(q[0] === 'h') plus(c, x + r, yy, 1); else if(q[0] === 'c') co2(c, x + w, yy, 1); else ball(c, x + r, yy, r, KIN[q[0]]); x += w * 2 + 5; x += txt(c, x, yy, q[1], { al: 'left', s: fs, w: 800 }) + (nar ? 10 : 20); });
    }

    /* ---- the curve */
    function gX(p){ return mix(G.px0, G.px1, p / 120); }
    function gY(v){ return mix(G.py1, G.py0, v / 100); }
    function graphBase(c){
      var b = G.g, nar = G.nar, fs = nar ? 11.5 : 13.5; c.save(); c.shadowColor = 'rgba(60,20,10,.28)'; c.shadowBlur = 12; c.shadowOffsetY = 3; rr(c, b[0], b[1], b[2], b[3], nar ? 13 : 18); c.fillStyle = P.panel; c.fill(); c.restore(); rr(c, b[0], b[1], b[2], b[3], nar ? 13 : 18); c.lineWidth = 1.6; c.strokeStyle = P.pS; c.stroke();
      [0, 25, 50, 75, 100].forEach(function(v){ c.beginPath(); c.moveTo(G.px0, gY(v)); c.lineTo(G.px1, gY(v)); c.lineWidth = 1; c.strokeStyle = P.grid; c.stroke(); txt(c, G.px0 - 7, gY(v), String(v), { al: 'right', s: fs, w: 700, halo: false, fg: P.pT }); });
      [0, 20, 40, 60, 80, 100, 120].forEach(function(p){ c.beginPath(); c.moveTo(gX(p), G.py1); c.lineTo(gX(p), G.py1 + 5); c.lineWidth = 1.4; c.strokeStyle = P.tick; c.stroke(); txt(c, gX(p), G.py1 + (nar ? 12 : 15), String(p), { s: fs, w: 700, halo: false, fg: P.pT }); });
      c.beginPath(); c.moveTo(G.px0, G.py0 - 4); c.lineTo(G.px0, G.py1); c.lineTo(G.px1, G.py1); c.lineWidth = 1.8; c.strokeStyle = P.tick; c.stroke();
      txt(c, b[0] + (nar ? 9 : 14), b[1] + (nar ? 11 : 18), '% of sites full', { al: 'left', s: fs + 0.5, w: 800, halo: false, fg: P.pT }); txt(c, (G.px0 + G.px1) / 2, b[1] + b[3] - (nar ? 9 : 15), 'oxygen pressure (mmHg)', { s: fs + 0.5, w: 800, halo: false, fg: P.pT });
    }
    function curve(c, half, n, col, w, dash){ c.beginPath(); for(var i = 0; i <= 90; i++){ var p = 120 * Math.pow(i / 90, 1.7), x = gX(p), y = gY(100 * X.hill(p, half, n)); if(i) c.lineTo(x, y); else c.moveTo(x, y); } c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); }
    function graph(c, o, h){
      var nar = G.nar, hl = Math.exp(A.hl), ht = Math.exp(A.ht), two = Math.abs(ht / hl - 1) > 0.004, pan = { halo: P.panel, s: nar ? 12.5 : 15, w: 900 }, xl = gX(A.pl), xt = gX(A.pt), yl = gY(o.l), yt = gY(o.t), col = P[A.kind] || P.hb, leg = [], ref = null;
      function lab(x, y, t, fg, al, s){ return txt(c, x, y, t, { halo: pan.halo, s: s || pan.s, w: 900, fg: fg, al: al }); }
      [[xl, P.l], [xt, P.m]].forEach(function(q){ c.beginPath(); c.moveTo(q[0], G.py1); c.lineTo(q[0], G.py0); c.lineWidth = nar ? 7 : 11; c.strokeStyle = q[1] === P.l ? P.lB : P.mB; c.stroke(); });
      if(h.c){ lab((G.px0 + G.px1) / 2, gY(nar ? 45 : 50), 'The curve appears', P.pT, 'center'); lab((G.px0 + G.px1) / 2, gY(nar ? 45 : 50) + (nar ? 16 : 20), 'when you answer', P.pT, 'center'); }
      else {
        if(A.kind === 'mb' || A.kind === 'one') ref = [26, 2.8, 'hemoglobin']; else if(shifty() && (Math.abs(hl - 26) > 0.3 && !(S.q && S.q.p.type === 'bohr'))) ref = [26, 2.8, 'usual']; if(ref){ curve(c, ref[0], ref[1], P.dim, nar ? 1.8 : 2.4, [6, 5]); leg.push([ref[2], P.dim, 1]); }
        if(two){ curve(c, hl, A.n, P.l, nar ? 2.8 : 3.8); curve(c, ht, A.n, P.m, nar ? 2.8 : 3.8); leg.unshift(['in the lungs', P.l], ['in the muscle', P.m]); } else { curve(c, hl, A.n, col, nar ? 3 : 4.2); leg.unshift([A.kind === 'x' ? 'this ' + (A.n < 1.05 ? 'carrier' : 'hemoglobin') : A.kind === 'one' ? 'one site' : X.CAR[A.kind].low, col]); }
        leg.forEach(function(q, i){ var y = G.py1 - (nar ? 12 : 18) - (leg.length - 1 - i) * (nar ? 16 : 21), x = G.px1 - (nar ? 94 : 126); c.beginPath(); c.moveTo(x - (nar ? 22 : 30), y); c.lineTo(x - 6, y); c.lineWidth = q[2] ? 2.2 : 3.6; c.strokeStyle = q[1]; c.setLineDash(q[2] ? [5, 4] : []); c.stroke(); c.setLineDash([]); txt(c, x, y, q[0], { al: 'left', s: nar ? 12.5 : 14.5, w: 800, halo: pan.halo, fg: q[2] ? P.tick : q[1] }); });
      }
      var hd = h.l || h.t, d = X.pts(o.l, o.t);
      if(!hd && d >= 2){ // what comes off: the drop between the two points
        c.beginPath(); c.moveTo(xl, yl); c.lineTo(xt, yl); c.lineWidth = 1.4; c.strokeStyle = P.o; c.setLineDash([3, 4]); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(xt, yl); c.lineTo(xt, yt); c.lineWidth = nar ? 5 : 7; c.strokeStyle = P.o; c.stroke(); var hh = Math.min(nar ? 8 : 11, (yt - yl) * 0.7); c.beginPath(); c.moveTo(xt - hh * 0.9, yt - hh); c.lineTo(xt + hh * 0.9, yt - hh); c.lineTo(xt, yt); c.closePath(); c.fillStyle = P.o; c.fill();
      }
      var ty = 0;
      if(!h.t){ dot(c, xt, yt, P.m); ty = clamp(yt + (nar ? 13 : 17), 0, G.py1 - 10); lab(xt + (nar ? 8 : 12), ty, (nar ? '' : 'Muscle ') + r0(o.t) + '%', P.m, 'left'); }
      if(!h.l){ dot(c, xl, yl, P.l); var w = nar ? 30 : 44; lab(clamp(xl, G.px0 + w, G.px1 - w), Math.max(G.g[1] + (nar ? 11 : 18), yl - (nar ? 14 : 20)), 'Lungs ' + r0(o.l) + '%', P.l, 'center'); }
      if(!h.c && !(S.q && S.q.p.type === 'hill' && !S.q.done)){ var xh = gX(ht), left = two && ht < hl, y5 = gY(50), py = y5; var near = !h.t && Math.abs(py - ty) < (nar ? 15 : 19); if(near) py = ty + (o.t >= 49.5 ? 1 : -1) * (nar ? 15 : 19); c.beginPath(); c.arc(xh, y5, nar ? 4 : 5.5, 0, 7); c.fillStyle = P.panel; c.fill(); c.lineWidth = 2.4; c.strokeStyle = two ? P.m : col; c.stroke(); var rx = near ? Math.max(xh, xt) : xh; lab(left && xh - G.px0 > 62 ? xh - 11 : rx + (nar ? 9 : 12), py, 'half full at ' + (S.q && S.q.p.type === 'bohr' ? M.fixed(ht, 1) : X.mm(ht)), two ? P.m : col, left && xh - G.px0 > (nar ? 100 : 130) ? 'right' : 'left', nar ? 12 : 14); }
    }
    function dot(c, x, y, col){ c.beginPath(); c.arc(x, y, G.nar ? 5.5 : 7.5, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 2.2; c.strokeStyle = P.panel; c.stroke(); }

    /* ---- words */
    function words(){
      var st = S.st, q = S.q, h = hide(), o = X.out(st); if(!q) cause.set(X.chain(st, tab));
      cv.setAttribute('aria-label', 'Blood runs in a loop past an air sac in the lungs and a muscle, beside a graph of percent of sites full against oxygen pressure. ' + X.CAR[st.k].name + '. Lungs ' + st.pl + ' millimeters of mercury, ' + (h.l ? 'saturation hidden' : r0(o.l) + ' percent full') + '. Muscle ' + st.pt + ', pH ' + st.ph + ', ' + (h.t ? 'saturation hidden' : r0(o.t) + ' percent full') + '. BPG ' + st.bpg + ' millimolar.' + (h.l || h.t ? '' : ' ' + X.pts(o.l, o.t) + ' of 100 sites unload.'));
      if(!q) say(cause.text()); else if(q.show) say(X.pts(o.l, o.t) + ' of 100 sites unload.'); refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function atK(d){ var r = knobEl(d).getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + 6]; }
    var cue = K.cue(layer, { key: 'bch-ob-pt', text: window.innerWidth < 600 ? 'Drag: work hard' : 'Drag: make the muscle work', side: 'above', at: function(){ return atK(kn.pt); } });
    var cue2 = K.cue(layer, { key: 'bch-ob-ph', text: window.innerWidth < 600 ? 'Drag: add acid' : 'Drag: add CO₂ and acid', side: 'above', at: function(){ return atK(kn.ph); } });
    var tour = K.tour({ key: 'bch-ob', label: 'Show me how', steps: [
      { id: 'pt', text: 'Drag left: the muscle works and uses up its oxygen. More comes off hemoglobin.', target: function(){ return knobEl(kn.pt); } },
      { id: 'car', text: 'Swap the carrier. Does myoglobin let go? Does a carrier with one site fill up?', target: function(){ return chips; } },
      { id: 'ph', text: 'Shift the curve: open this tab, then add acid in the muscle or BPG in the red cells.', target: function(){ return tab === 'shift' ? knobEl(kn.ph) : tabs.el.querySelector('[data-v="shift"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ EX.load = X.usual(); if(tab !== 'load'){ tabs.value('load'); setTab('load'); cue.hide(false); } else { S.st = EX.load; syncKnobs(); change(); } } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); (v === 'shift' ? cue2 : cue).show(); if(tour.active()) tour.place(); refHtml(); T.event('biochemistry-tool-mode', { tool: SLUG, mode: v }); }
    function show(st){ S.st = st; A.ready = false; A.free = [[], []]; A.parts = []; A.swap = 1; A.cells.forEach(function(q){ q.k = null; q.wait = [0, 0, 0, 0]; }); A.solo = /mb|one/.test(st.k); G = null; syncKnobs(); layout(true); words(); go1(); }
    var ref = el('div', 'ob-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, o = ''; if(!S.q){ var a = X.out(st); o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This blood now</h3>' + T.dataTable(['Place', 'Oxygen pressure', 'pH', 'Half full at', 'Saturation'], [['Lungs', st.pl + ' mmHg', '7.4', X.mm(X.p50(st, 'l')) + ' mmHg', r0(a.l) + '%'], ['Muscle', st.pt + ' mmHg', pH(st.ph), X.mm(X.p50(st, 't')) + ' mmHg', r0(a.t) + '%']], X.CAR[st.k].name + ', ' + X.pts(a.l, a.t) + ' of every 100 sites unload'); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The equation</h3><p>Share of sites full = <i>p</i><sup><i>n</i></sup> / (<i>p</i><sup><i>n</i></sup> + <i>P</i><sub>50</sub><sup><i>n</i></sup>). <i>p</i> is the oxygen pressure, <i>P</i><sub>50</sub> the pressure that fills half of the sites, and <i>n</i> the Hill coefficient.</p>' +
        T.dataTable(['Carrier', 'Half full at', 'Hill coefficient'], [['Hemoglobin', '26 mmHg', '2.8'], ['Myoglobin', '2.8 mmHg', '1'], ['One site (made up)', '26 mmHg', '1']], 'At pH 7.4 and the usual 5 mM BPG') +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Each red cell carries one hemoglobin, drawn enormously enlarged. A real red cell holds about 270 million. A red dot in a site is an oxygen. The ten cells between the lungs and the muscle add up to the percent shown, and so do the ten on the way back. Myoglobin and the one site carrier have one site each, so four of them are drawn in a cell.</p><p>Purple hemoglobin is in the T state, blue is in the R state. The picture turns a molecule blue when three of its sites are full. The amber ball is BPG in the gap of the T state. A blue plus is a proton, and a dark chain of three is CO<sub>2</sub>. In the lungs and the muscle, one free oxygen is drawn for every 5 mmHg. The CO<sub>2</sub> and the protons are not to scale.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>CO<sub>2</sub> and acid share one knob, because CO<sub>2</sub> turns into acid in the red cell. The 0.48 for each unit of pH is the value measured when CO<sub>2</sub> changes the pH, so it includes the CO<sub>2</sub> that binds to the chains. Acid from elsewhere, such as lactic acid, has a somewhat smaller effect. The lungs stay at pH 7.4.</p><p>The curve for BPG passes through 26 mmHg at 5 mM and about 15 mmHg with none, as measured in red cells that have lost nearly all of it. Taking out CO<sub>2</sub> and chloride too brings it down to about 12. In a real body more BPG takes hours to days to build up.</p><p>The Hill equation is a good fit between about 20% and 80% full, and less good near the ends. Temperature stays at 37 °C.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'ob-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function blankQ(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = blankQ(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function shown(p){ return p.type === 'hill' ? M.fixed(p.key, 1) : p.type === 'bohr' ? M.fixed(p.key, 1) + ' mmHg' : p.type === 'deliver' ? (function(){ var o = X.out(p.st); return X.pts(o.l, o.t) + ' points'; })() : r0(p.key) + '%'; }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; q.show = false; if(!q.st) q.st = X.clone(p.st);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'ob-form'), msg = el('div', 'ob-msg'), sol = el('ol', 'ob-sol'), act = el('div', 'ob-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.field){ num = el('label', 'ob-num', '<span class="ob-lab">' + p.field + '</span><span class="ob-in"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'ob-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ob-op', '<input type="radio" name="ob-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri ob-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function answer(){ if(inp) return inp.value; if(make) return S.st; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ q.show = true; change(); seeTop(); }
      });
      function finish(gave){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(gave) inp.value = shown(p).replace(/[^\d.]/g, ''); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(p.type === 'change') S.st = X.clone(p.after); if(make && gave){ S.st.ph = p.way.ph; S.st.bpg = p.way.bpg; } q.st = S.st; Z.n++; if(q.first && !gave) Z.right++; var o = X.out(S.st);
        var ans = make ? (gave ? 'pH ' + pH(p.way.ph) + ' and ' + p.way.bpg + ' mM BPG unload ' : 'It unloads ') + X.pts(o.l, o.t) + ' of every 100 sites' : p.options ? p.options.filter(function(x){ return x.key === p.answer; })[0].t + '. Now ' + X.pts(o.l, o.t) + ' of every 100 sites unload' : shown(p);
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (gave ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = (make && !gave ? [p.solution[0], p.solution[2]] : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(make) act.appendChild(btn('Open this blood in Explore', 'ob-quiet', function(){ EX.shift = X.clone(S.st); tab = 'shift'; tabs.value('shift'); go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'ob-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !gave, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('biochemistry-drill-check', { tool: SLUG, type: p.type, correct: q.first && !gave ? 1 : 0, total: 1 });
        syncKnobs(); q.place(); layout(true); change(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); (tab === 'shift' ? cue2 : cue).show(); }
      refHtml(); if(user) T.event('biochemistry-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ob-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.load); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = blankQ(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) go1(); });

    // read by the checks, never by the page
    window.__ob = { S: S, A: A, G: function(){ return G; }, now: now, busy: moving, q: function(){ return S.q; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
