/* Lac Operon (genetics/tools/lac-operon.html): docs/tools-v2-genetics-lac-operon-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: each copy of the DNA is on or off by what is bound to it. A cell with the lac region drawn on its DNA: the
   repressor, CAP and RNA polymerase bind, leave and run; mRNA, enzyme and permease follow. Lactose and glucose are
   switches; each part of the DNA is a button that breaks it; an F' plasmid adds a second copy.

   Two layers of state: S (what the student set) and N (what the picture shows now). A change of sugar first reaches the
   proteins, then N = S ("commit"): the on / off signs, the cause lines and the proteins change together, at that moment.
   The cell (bg) and each copy of the DNA (stat) are still pictures; everything that moves is drawn over it. The loop stops when nothing
   moves. Model: GenMath.lacOperon. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GenTools, M = window.GenMath, K = window.LevlKit2, X = M && M.lacOperon;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, PARTS = X.PARTS;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea, as in the notes' figures: orange = repressor and operator, blue = CAP, purple = promoter, green =
     lacZ and its enzyme, teal = lacY and permease, amber = lactose, pink = glucose, tan = RNA polymerase. */
  var C = {
    light: { m0: '#D9EDF6', m1: '#BFDCEA', cy0: '#FFFBF0', cy1: '#F6EBD0', cy2: '#E9D7AE', dot: '#CDB583', mem: '#A67C3A', mem2: '#FFF6DF', dna: '#7D8B94', dnaL: '#C5CED4', ink: '#1F2A33', lab: '#0B1B33', halo: 'rgba(255,252,243,.94)', pill: '#fff', off: '#56605C', on: '#1B6E3C', tray: 'rgba(255,255,255,.62)', trayS: '#CDB583' },
    dark: { m0: '#17303C', m1: '#10232D', cy0: '#3D3A31', cy1: '#332F26', cy2: '#25221B', dot: '#5E563F', mem: '#C9A35E', mem2: '#5A4A2A', dna: '#93A2AB', dnaL: '#5C6A72', ink: '#1F2A33', lab: '#F6F3EA', halo: 'rgba(30,27,20,.9)', pill: '#F7FAFB', off: '#56605C', on: '#1B6E3C', tray: 'rgba(0,0,0,.22)', trayS: '#6F6546' }
  };
  var SEG = { I: ['#D8C39A', '#8A6F3C'], cap: ['#9CC9EA', '#0A69A8'], P: ['#C9A9E2', '#6F3A8E'], O: ['#F7B27A', '#C65300'], Z: ['#8FD0A6', '#1E7A45'], Y: ['#86CFD0', '#16747A'], A: ['#CFD6DA', '#7B8890'] };
  var DEAD = ['#E3DEDA', '#9A8F88'], P;

  /* ================================================================ drawings, each around (0, 0) at scale s */
  function grad(c, r, a, b){ var g = c.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.15); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function ball(c, x, y, rx, ry, a, b, st, w){ c.save(); c.translate(x, y); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fillStyle = grad(c, Math.max(rx, ry), a, b); c.fill(); c.lineWidth = w || 1.5; c.strokeStyle = st; c.stroke(); c.restore(); }
  function hex(c, x, y, r, f, st){ c.beginPath(); for(var i = 0; i < 6; i++) c.lineTo(x + r * Math.cos(i * PI / 3), y + r * Math.sin(i * PI / 3)); c.closePath(); c.fillStyle = f; c.fill(); c.lineWidth = 1.3; c.strokeStyle = st; c.stroke(); }
  function lactose(c, x, y, r){ hex(c, x - r * 0.95, y + r * 0.2, r, '#F2B84B', '#7A4A06'); hex(c, x + r * 0.95, y - r * 0.2, r, '#F7D28A', '#7A4A06'); }
  // the repressor: four subunits, the lower two grip the DNA; a pocket for the inducer in the upper two
  function repressor0(c, x, y, s, sup, ind){
    c.save(); c.translate(x, y); c.scale(s, s); var a = sup ? '#E58A4B' : '#FFC08E', b = sup ? '#8E2F00' : '#D9610C', st = sup ? '#5A1C00' : '#8A3600', sp = ind * 3.4;
    c.save(); c.translate(-9 - sp, 8); c.rotate(-0.25 - ind * 0.5); ball(c, 0, 0, 9, 11.5, a, b, st); c.restore(); c.save(); c.translate(9 + sp, 8); c.rotate(0.25 + ind * 0.5); ball(c, 0, 0, 9, 11.5, a, b, st); c.restore();
    ball(c, -9.5, -9, 11, 11.5, a, b, st); ball(c, 9.5, -9, 11, 11.5, a, b, st);
    [-9.5, 9.5].forEach(function(px){ c.beginPath(); c.arc(px, -11, 4.6, 0, 7); c.fillStyle = sup ? '#5A1C00' : '#FFF3E6'; c.fill(); c.lineWidth = 1.1; c.strokeStyle = st; c.stroke(); if(sup){ c.beginPath(); c.moveTo(px - 2.6, -13.6); c.lineTo(px + 2.6, -8.4); c.moveTo(px + 2.6, -13.6); c.lineTo(px - 2.6, -8.4); c.strokeStyle = '#FFD9C2'; c.lineWidth = 1.5; c.stroke(); } else if(ind > 0.5) lactose(c, px, -11, 3.1); });
    c.restore();
  }
  function capP0(c, x, y, s, on){ c.save(); c.translate(x, y); c.scale(s, s); ball(c, -7.5, 0, 9.5, 12, '#BFE0F8', '#1C7CC0', '#084B7A'); ball(c, 7.5, 0, 9.5, 12, '#BFE0F8', '#1C7CC0', '#084B7A'); [-7.5, 7.5].forEach(function(px){ c.beginPath(); c.arc(px, -4, 3.6, 0, 7); c.fillStyle = on > 0.5 ? '#FFD83D' : '#E8F4FD'; c.fill(); c.lineWidth = 1; c.strokeStyle = on > 0.5 ? '#7A5B00' : '#084B7A'; c.stroke(); }); c.restore(); }
  function pol0(c, x, y, s){
    c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-23, 9); c.bezierCurveTo(-29, -12, -14, -25, 3, -22); c.bezierCurveTo(20, -23, 29, -9, 24, 3); c.bezierCurveTo(23, 8, 16, 7, 13, 3); c.bezierCurveTo(8, -2, 0, -1, -3, 5); c.bezierCurveTo(-5, 11, 3, 14, 9, 13); c.bezierCurveTo(16, 13, 17, 21, 8, 21); c.bezierCurveTo(-6, 24, -20, 20, -23, 9); c.closePath();
    c.fillStyle = grad(c, 26, '#F2E4D2', '#A98560'); c.fill(); c.lineWidth = 1.7; c.strokeStyle = '#5E4428'; c.stroke(); c.restore();
  }
  function rna(c, x, y, len, s, a, ph){ // a wavy strand going up and back from (x, y)
    if(len < 3) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.lineCap = c.lineJoin = 'round'; var p = [], n = Math.max(4, Math.round(len / 4)); for(var i = 0; i <= n; i++){ var d = len * i / n; p.push([-d * 0.82, -d * 0.36 + Math.sin(d * 0.16 + ph) * 4.2 * s]); }
    c.beginPath(); p.forEach(function(q){ c.lineTo(q[0], q[1]); }); c.strokeStyle = '#0B5A34'; c.lineWidth = 4.6 * s; c.stroke(); c.strokeStyle = '#4BC27C'; c.lineWidth = 2.7 * s; c.stroke();
    c.strokeStyle = '#0B5A34'; c.lineWidth = 1.3; c.beginPath(); for(i = 1; i < p.length; i += 2){ c.moveTo(p[i][0], p[i][1] - 1.5 * s); c.lineTo(p[i][0] + 1, p[i][1] - 6 * s); } c.stroke(); c.restore();
  }
  function enzyme0(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); [[-5, -5], [5, -5], [-5, 5], [5, 5]].forEach(function(q){ ball(c, q[0], q[1], 6.4, 6.4, '#CFF3DA', '#2C9658', '#0E5730', 1.3); }); c.restore(); }
  function permease0(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); ball(c, -5.2, 0, 5.2, 12, '#C6F0F0', '#1D8F95', '#0B4F54', 1.3); ball(c, 5.2, 0, 5.2, 12, '#C6F0F0', '#1D8F95', '#0B4F54', 1.3); c.restore(); }
  // each of these is drawn once per size and state, then copied; only a change of shape is drawn live
  var SPR = {}, SCL = 1;
  function spr(c, key, x, y, s, half, live, draw){
    if(live || s !== s){ draw(c, x, y); return; } var k = key + s.toFixed(3), v = SPR[k], h = half * s + 3; if(!v){ v = SPR[k] = document.createElement('canvas'); v.width = v.height = Math.ceil(h * 2 * SCL); var p = v.getContext('2d'); p.scale(SCL, SCL); draw(p, h, h); } c.drawImage(v, x - h, y - h, h * 2, h * 2);
  }
  function repressor(c, x, y, s, sup, ind){ spr(c, 'r' + (sup ? 's' : '') + Math.round(ind), x, y, s, 28, ind > 0.01 && ind < 0.99, function(q, a, b){ repressor0(q, a, b, s, sup, ind); }); }
  function capP(c, x, y, s, on){ spr(c, 'c' + Math.round(on), x, y, s, 20, false, function(q, a, b){ capP0(q, a, b, s, on); }); }
  function pol(c, x, y, s){ spr(c, 'p', x, y, s, 31, false, function(q, a, b){ pol0(q, a, b, s); }); }
  function enzyme(c, x, y, s){ spr(c, 'e', x, y, s, 14, false, function(q, a, b){ enzyme0(q, a, b, s); }); }
  function permease(c, x, y, s){ spr(c, 'm', x, y, s, 15, false, function(q, a, b){ permease0(q, a, b, s); }); }
  function dud(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); for(var i = 0; i < 9; i++){ var r = i % 2 ? 4.4 : 8.4, a = i / 9 * 2 * PI; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#CFC8C2'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#6E645C'; c.stroke(); c.restore(); }
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ================================================================ mount */
  T.mount('lac-operon', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(){ return { c: [X.wt(), X.wt()], two: false, lac: false, glu: false }; }
    var EX = fresh(), S = { mode: 'explore', q: null, st: EX }, N = null, G = null, dpr = 1, font = 'sans-serif', stat = null, bg = null;
    function cells(st){ return st.two ? st.c : [st.c[0]]; }
    function sug(st){ return { lac: st.lac, glu: st.glu }; }

    /* ---- the stage */
    var stage = el('div', 'lo-stage');
    var head = K.head({ purpose: 'What is bound to a copy of the DNA turns it on or off', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'lo-scene', '<svg class="lo-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="lo-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'lo-below'); below.hidden = true;
    var why = el('div', 'lo-why'), c1 = K.cause({ label: 'Why the chromosome is on or off' }), c2 = K.cause({ label: 'Why the F′ is on or off' }); why.appendChild(c1.el); why.appendChild(c2.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 160); }

    /* ---- controls on the picture */
    var cueT = 0, bar = el('div', 'lo-bar'); layer.el.appendChild(bar);
    function tog(k, html, aria){ var b = el('button', 'lo-b is-' + k, html); b.type = 'button'; b.setAttribute('aria-label', aria); b.addEventListener('click', function(){ toggle(k); }); bar.appendChild(b); return b; }
    var sw = '<i class="lo-sw" aria-hidden="true"></i>';
    var bL = tog('lac', '<svg class="lo-ic" viewBox="0 0 30 18" aria-hidden="true"><path d="M1 10l4-7h8l4 7-4 7H5z" fill="#F2B84B" stroke="#7A4A06" stroke-width="1.5"/><path d="M14 8l4-7h7l4 7-4 7h-7z" fill="#F7D28A" stroke="#7A4A06" stroke-width="1.5"/></svg><span>Lactose</span>' + sw, 'Lactose'), bG = tog('glu', '<svg class="lo-ic is-g" viewBox="0 0 18 18" aria-hidden="true"><path d="M1 9l4-7h8l4 7-4 7H5z" fill="#F08BB4" stroke="#8C1D4F" stroke-width="1.5"/></svg><span>Glucose</span>' + sw, 'Glucose'), bF = tog('two', '<span>F′ copy</span>' + sw, 'Second copy on an F′ plasmid');
    var bR = el('button', 'lo-b is-ic', K.icon('again')); bR.type = 'button'; bR.setAttribute('aria-label', 'Repair everything'); bR.title = 'Repair everything'; bR.addEventListener('click', function(){ reset(); }); bar.appendChild(bR);
    // one button for each part of each copy
    var parts = []; [0, 1].forEach(function(k){ var g = el('div', 'lo-row' + (k ? ' is-f' : '')); g.setAttribute('role', 'group'); g.setAttribute('aria-label', k ? 'F′ plasmid' : 'Chromosome'); layer.el.appendChild(g); PARTS.forEach(function(p){ var b = el('button', 'lo-p is-' + p); b.type = 'button'; b.addEventListener('click', function(){ tapPart(k, p); }); g.appendChild(b); parts.push({ el: b, k: k, p: p, row: g }); }); });
    var SHORT = { I: 'repressor', P: 'promoter', O: 'operator', Z: 'β-galactosidase', Y: 'permease' };
    function locked(k){ var q = S.q; return !!q && (q.done || q.p.type !== 'make' || k === 1); }
    function paintParts(pop){
      var q = S.q, hide = q && !q.done && /find|twin/.test(q.p.type);
      parts.forEach(function(b){
        var on = !b.k || S.st.two || (N && N.two), v = S.st.c[b.k][b.p], h = '<b>' + (hide && !b.k ? '<i>' + b.p + '</i><sup>?</sup>' : X.partHtml(b.p, v)) + '</b><span>' + (b.p === 'Z' && window.innerWidth <= 640 ? 'β-gal' : SHORT[b.p]) + '</span>';
        b.el.hidden = !on; if(b.el.innerHTML !== h) b.el.innerHTML = h;
        b.el.disabled = locked(b.k); b.el.classList.toggle('is-lock', locked(b.k)); b.el.classList.toggle('is-bad', v !== '+' && !(hide && !b.k));
        b.el.setAttribute('aria-label', (b.k ? 'F′: ' : 'Chromosome: ') + X.NAME[b.p] + (hide && !b.k ? ', not known' : ', ' + X.WORD[b.p][v]) + (locked(b.k) ? '' : '. Press to change'));
        if(pop && pop.k === b.k && pop.p === b.p && !K.reduced()) b.el.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      });
      [[bL, 'lac'], [bG, 'glu'], [bF, 'two']].forEach(function(q2){ q2[0].setAttribute('aria-pressed', String(!!S.st[q2[1]])); });
      bR.disabled = !q && cells(S.st).every(function(c){ return !X.diff(c).length; }); bar.hidden = !!q;
    }
    function toggle(k){ if(S.q) return; S.st[k] = !S.st[k]; cue.hide(true); if(k === 'lac'){ tour.did('lac'); clearTimeout(cueT); cueT = setTimeout(function(){ if(!S.q && !tour.active()) cue2.show(); }, 3200); } if(k === 'two'){ clearTimeout(cueT); cue2.hide(false); tour.did('two'); } paintParts(); change(k === 'two' ? 0 : 0.55, { grow: k === 'two' }); see(); }
    function tapPart(k, p){ if(locked(k)) return; S.st.c[k][p] = X.next(p, S.st.c[k][p]); cue.hide(true); cue2.hide(true); paintParts({ k: k, p: p }); if(S.q) S.q.touched(); tour.did('part'); change(0.12, { part: p, k: k }); }
    function reset(){ var b = S.st; b.c = [X.wt(), X.wt()]; paintParts(); change(0.1, {}); say('Every part works again.'); try{ bL.focus(); }catch(e){} }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0), ph = vw < 600, two = S.st.two;
      var h = S.q ? (ph ? (two ? 480 : 372) : 560) : vh - Math.min(top, vh * 0.36) - (ph ? 92 : 64);
      scene.style.height = clamp(Math.round(h), ph ? (S.q ? (two ? 480 : 372) : 540) : 560, ph ? 580 : 800) + 'px';
    }
    var REL = { lead: 0.012, I: 0.15, g1: 0.028, cap: 0.092, P: 0.128, O: 0.118, Z: 0.232, Y: 0.152, A: 0.07 }, REN = { lead: 0.012, I: 0.15, g1: 0.025, cap: 0.085, P: 0.152, O: 0.148, Z: 0.2, Y: 0.152, A: 0.06 };
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 560, U = Math.min(W - (nar ? 10 : 90), 1180), RL = nar ? REN : REL, x = (W - U) / 2 + U * RL.lead, g = { W: W, H: H, nar: nar, wide: W >= 860, U: U, x: {} };
      ['I', 'g1', 'cap', 'P', 'O', 'Z', 'Y', 'A'].forEach(function(k){ g.x[k] = [x, x + U * RL[k]]; x += U * RL[k]; });
      g.x0 = (W - U) / 2; g.k = clamp(U * RL.P / 50, 0.92, nar ? 1 : 1.5); g.hh = nar ? 11 : 15;
      g.top = S.q ? 14 : 62; g.trayH = nar ? 74 : 84; g.bot = H - (nar ? 13 : 17); g.ty = g.bot - g.trayH - (nar ? 10 : 14);
      var lab = nar ? 46 : 60, lab2 = lab, ring = nar ? 15 : 22, up = nar ? 92 : Math.max(96, 34 + 52 * g.k);
      // a short screen (a small laptop, a phone on its side): two copies must still fit, so everything draws closer and the F' row leaves out the words that stand right above it
      g.tight = !nar && 2 * (up + g.hh + lab) + ring > g.ty - g.top;
      if(g.tight){ g.hh = 13; g.trayH = 64; g.ty = g.bot - g.trayH - 10; lab = 56; lab2 = 38; ring = 16; g.k = clamp((g.ty - g.top - 222) / 80, 0.7, g.k); up = 43 + 40 * g.k; }
      scene.classList.toggle('is-tight', g.tight);
      var room = g.ty - g.top, one = g.top + up + Math.max(0, (room - up - lab) * 0.4), yb = g.ty - g.hh - lab2 - ring;
      g.y1 = one; g.y = [g.top + up + Math.max(0, (yb - 2 * up - g.hh - lab - g.top) / 2), yb]; g.lab = lab; g.lab2 = lab2; g.up = up;
      G = g; stat = bg = null; SPR = {}; SCL = dpr; place(); if(!N) commit(true); else { targets(true); paint(); }
    }
    function rowY(k){ return k ? G.y[1] : mix(G.y1, G.y[0], ease(A.two)); }
    function cX(k){ return (G.x[k][0] + G.x[k][1]) / 2; }
    function place(){
      if(!G) return; parts.forEach(function(b){ var a = G.x[b.p], w = Math.max(a[1] - a[0] - 2, 40), y = rowY(b.k); b.el.style.left = ((a[0] + a[1]) / 2 - w / 2).toFixed(1) + 'px'; b.el.style.width = w.toFixed(1) + 'px'; b.el.style.top = (y - G.hh - 3).toFixed(1) + 'px'; b.el.style.height = (G.hh * 2 + (b.k ? G.lab2 : G.lab)).toFixed(1) + 'px'; b.el.style.paddingTop = (G.hh * 2 + 7) + 'px'; if(b.k) b.el.style.opacity = ease(A.two); });
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ the still picture: medium, cell, DNA */
    // the cell is drawn once per size, each copy of the DNA once per change; a copy that slides is only moved
    function dnaRow(k){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = cv.width; v.height = Math.ceil((G.hh * 2 + G.lab + 34) * dpr); c.scale(dpr, dpr); dna(c, k, G.hh + 8, N.c[k], N.mask && !k); return v; }
    function drawCell(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, r = M.rng(5), i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.m0); g.addColorStop(1, P.m1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      // the cell: its envelope runs along the top and the bottom of the picture
      var t = G.top, b = G.bot, bow = G.nar ? 5 : 12, shape = function(d){ c.beginPath(); c.moveTo(-20, t + d + bow); c.quadraticCurveTo(W / 2, t + d - bow, W + 20, t + d + bow); c.lineTo(W + 20, b - d - bow); c.quadraticCurveTo(W / 2, b - d + bow, -20, b - d - bow); c.closePath(); };
      c.save(); c.shadowColor = 'rgba(40,30,0,.3)'; c.shadowBlur = 14; shape(0); g = c.createLinearGradient(0, t, 0, b); g.addColorStop(0, P.cy1); g.addColorStop(0.35, P.cy0); g.addColorStop(1, P.cy2); c.fillStyle = g; c.fill(); c.restore();
      c.save(); shape(0); c.clip(); c.fillStyle = P.dot; for(i = 0; i < (G.nar ? 130 : 420); i++){ c.globalAlpha = 0.16 + r() * 0.26; c.beginPath(); c.ellipse(r() * W, t + r() * (b - t), 1 + r() * 2.6, 0.9 + r() * 1.8, r() * 3, 0, 7); c.fill(); } c.restore();
      shape(0); c.lineWidth = 7; c.strokeStyle = P.mem; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = P.mem2; c.stroke();
      // the two trays
      [0, 1].forEach(function(k){ var q = tray(k); rr(c, q.x, q.y, q.w, q.h, 14); c.fillStyle = P.tray; c.fill(); c.lineWidth = 1.5; c.strokeStyle = P.trayS; c.stroke(); });
      return v;
    }
    function tray(k){ var m = G.nar ? 8 : Math.max(24, G.x0), gap = G.nar ? 8 : 22, w = (G.W - 2 * m - gap) / 2; return { x: m + k * (w + gap), y: G.ty, w: w, h: G.trayH }; }
    function slot(q, j){ return [q.x + q.w / (G.nar ? 11 : 11.5) * (j + 1) - (G.nar ? 1 : 2), q.y + q.h * (G.tight ? 0.7 : 0.64) + (j % 2 ? 4 : -3)]; } // the place of protein j in its tray
    function helix(c, x0, x1, y, h, col, lite){
      var n, x, per = G.nar ? 21 : 30; c.lineWidth = 1.2; c.strokeStyle = lite; c.beginPath(); for(x = Math.ceil(x0 / 5) * 5; x <= x1; x += 5){ var d = Math.sin(x / per * PI) * h; if(Math.abs(d) > 2.5){ c.moveTo(x, y - d); c.lineTo(x, y + d); } } c.stroke();
      c.lineCap = 'round'; c.lineWidth = G.nar ? 2.2 : 2.8; c.strokeStyle = col; for(n = -1; n < 2; n += 2){ c.beginPath(); for(x = x0; x <= x1; x += 2) c.lineTo(x, y + n * Math.sin(x / per * PI) * h); c.stroke(); }
    }
    function dna(c, k, y, g, hid){
      var W = G.W, h = G.hh, xE = G.x.A[1], i;
      if(k){ // a plasmid: the DNA closes into a ring under the labels
        var yb = y + G.hh + G.lab2 + (G.nar ? 9 : G.tight ? 9 : 14), x0 = G.x.I[0] - (G.nar ? 1 : 16), x1 = xE + (G.nar ? 1 : 18), R = (yb - y) / 2; [[4.6, P.dna], [1.8, P.dnaL]].forEach(function(q){ c.beginPath(); c.moveTo(x0 + R * 0.4, y); c.bezierCurveTo(x0 - R * 0.55, y, x0 - R * 0.55, yb, x0 + R * 0.6, yb); c.lineTo(x1 - R * 0.6, yb); c.bezierCurveTo(x1 + R * 0.55, yb, x1 + R * 0.55, y, x1 - R * 0.4, y); c.lineWidth = q[0]; c.strokeStyle = q[1]; c.stroke(); });
        helix(c, G.x.I[0], xE, y, h * 0.72, P.dna, P.dnaL);
      } else helix(c, 0, W, y, h * 0.72, P.dna, P.dnaL);
      ['I', 'cap', 'P', 'O', 'Z', 'Y', 'A'].forEach(function(p){
        var a = G.x[p], v = g[p], bad = !hid && v && v !== '+', col = bad && p !== 'O' && v !== 's' ? DEAD : SEG[p], x0 = a[0] + 0.8, w = a[1] - a[0] - 1.6;
        rr(c, x0, y - h, w, h * 2, Math.min(7, w / 3)); var gr = c.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, col[0]); gr.addColorStop(0.32, '#FFFFFF'); gr.addColorStop(0.5, col[0]); gr.addColorStop(1, col[1]); c.fillStyle = gr; c.fill();
        c.save(); rr(c, x0, y - h, w, h * 2, 6); c.clip(); c.globalAlpha *= 0.55; helix(c, x0, x0 + w, y, h * 0.72, col[1], 'rgba(255,255,255,.75)'); c.restore(); rr(c, x0, y - h, w, h * 2, Math.min(7, w / 3)); c.lineWidth = 1.5; c.strokeStyle = bad ? '#B3261E' : col[1]; c.stroke();
        if(bad && v !== 's'){ // the break: a crack through a dead part, a filled notch where the operator's shape changed
          var m = x0 + w / 2; c.beginPath(); if(p === 'O'){ for(i = 0; i < 3; i++){ c.moveTo(m - 9 + i * 9, y - h); c.lineTo(m - 4.5 + i * 9, y - h + 7); c.lineTo(m + i * 9, y - h); } c.fillStyle = '#B3261E'; c.fill(); } else { c.moveTo(m - 3, y - h - 4); c.lineTo(m + 4, y - h * 0.35); c.lineTo(m - 4, y + h * 0.25); c.lineTo(m + 3, y + h + 4); c.lineWidth = 5.4; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 2.8; c.strokeStyle = '#B3261E'; c.stroke(); }
        }
      });
      c.font = '800 ' + (G.nar ? 11 : 12.5) + 'px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle';
      [['cap', 'CAP site'], ['A', 'lacA']].forEach(function(q){ if(G.nar && q[0] === 'cap') q[1] = 'CAP'; c.font = (q[0] === 'A' ? 'italic ' : '') + '800 ' + (G.nar ? 11 : 12.5) + 'px ' + font; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = P.halo; c.strokeText(q[1], cX(q[0]), y + h + 14); c.fillStyle = P.lab; c.fillText(q[1], cX(q[0]), y + h + 14); });
    }

    /* ================================================================ what moves */
    var A = { two: 0, reps: [], caps: [], pols: [[], []], wait: [], fly: [], mr: [], sug: [], n: { Z: 0, Y: 0 }, next: [0, 0] }, raf = 0, last = 0, pend = null, tnow = 0;
    function lerpTo(o, dt, v){ var f = 1 - Math.exp(-dt * (v || 4.2)); o.x += (o.tx - o.x) * f; o.y += (o.ty - o.y) * f; return Math.abs(o.tx - o.x) + Math.abs(o.ty - o.y) > 0.6; }
    function runs(){ return !!N && !N.hide && N.res.copies.some(function(c, k){ return c.level && (!k || N.two); }); }
    // where every protein wants to be, for the cell that is shown now
    function targets(snap){
      if(!N || !G) return; var k = G.k, cs = N.two ? N.c : [N.c[0]], R = N.res, want = [];
      cs.forEach(function(c, i){ if(c.I === '-') return; for(var j = 0; j < 2; j++) want.push({ id: i + '-' + j, i: i, j: j, sup: c.I === 's' }); });
      if(N.hide) want = [];
      A.reps.forEach(function(r){ r.dead = true; });
      var used = {};
      want.forEach(function(w){ var r = A.reps.filter(function(q){ return q.id === w.id; })[0]; if(!r){ r = { id: w.id, x: cX('I'), y: rowY(w.i) - 8, a: 0, ind: 0, fresh: 1 }; A.reps.push(r); } r.dead = false; r.sup = w.sup; r.i = w.i; r.j = w.j; r.at = null; });
      // each covered operator takes a repressor that can hold it: its own copy's first, else the other copy's
      cs.forEach(function(c, i){ var by = R.copies[i].by; if(!by || N.hide) return; var f = A.reps.filter(function(r){ return !r.dead && r.at == null && r.sup === (by === 'sup'); }).sort(function(p, q){ return (p.i === i ? 0 : 1) - (q.i === i ? 0 : 1) || p.j - q.j; })[0]; if(f) f.at = i; });
      A.reps.forEach(function(r){ if(r.dead) return; r.ti = N.lac && !r.sup ? 1 : 0; if(r.at != null){ r.tx = cX('O'); r.ty = rowY(r.at) - G.hh - 5 * k; } else { r.tx = cX('I') + (r.j ? 1 : -1) * (G.nar ? 17 : 26 * k); r.ty = rowY(r.i) - G.hh - (G.nar ? 30 : G.tight ? 2 + 20 * k : 27 * k) - r.j * (G.nar ? 6 : G.tight ? 3 : 8); } });
      [0, 1].forEach(function(i){
        var ca = A.caps[i] || (A.caps[i] = { x: cX('cap'), y: rowY(i) - 60, on: 0 }), w = A.wait[i] || (A.wait[i] = { x: cX('P'), y: rowY(i) - 60, a: 1 });
        ca.ton = R.cap ? 1 : 0; ca.tx = cX('cap'); ca.ty = rowY(i) - G.hh - (R.cap ? 2 * k : (G.nar ? 38 : 34 * k)); 
        var po = R.copies[i] ? R.copies[i].pol : 'none'; w.tx = cX('P') + (G.nar ? -1 : 0); w.ty = rowY(i) - G.hh - (po === 'none' ? (G.nar ? 44 : 40 * k) : 4 * k);
      });
      A.want = { Z: [0, 3, 10][R.Z], Y: [0, 3, 9][R.Y] }; if(N.hide) A.want = { Z: 0, Y: 0 };
      if(snap || K.reduced()){ A.reps = A.reps.filter(function(r){ return !r.dead; }); A.reps.forEach(function(r){ r.x = r.tx; r.y = r.ty; r.ind = r.ti; r.a = 1; }); A.caps.forEach(function(q){ q.x = q.tx; q.y = q.ty; q.on = q.ton; }); A.wait.forEach(function(q){ q.x = q.tx; q.y = q.ty; }); }
      if(K.reduced()){ A.n = { Z: A.want.Z, Y: A.want.Y }; A.mr = []; A.fly = []; A.pols = [0, 1].map(function(i){ var c = R.copies[i]; return !c || !c.level || N.hide ? [] : (c.level === 2 ? [0.18, 0.5, 0.82] : [0.5]).map(function(u){ return { u: u, g: N.c[i] }; }); }); }
    }
    function commit(snap){
      var st = S.st, q = S.q; N = { c: [X.clone(st.c[0]), X.clone(st.c[1])], two: st.two, lac: st.lac, glu: st.glu, hide: !!(q && !q.done && !q.show) }; N.mask = N.hide && /find|twin/.test(q.p.type); N.res = X.state(cells(st), sug(st)); stat = null; pend = null;
      [0, 1].forEach(function(i){ if(!N.res.copies[i] || !N.res.copies[i].level) A.next[i] = 0; }); targets(snap); words(); sugars(); run();
    }
    function change(delay, o){
      o = o || {}; sugars(); if(K.reduced()){ A.two = S.st.two ? 1 : 0; pend = null; commit(true); place(); paint(); return; }
      if(o.grow && !S.st.two){ pend = { t: 0.45, shrink: 1 }; } else if(o.grow){ commit(); pend = null; } else pend = { t: delay };
      run();
    }
    // sugar molecules outside and inside; they stream in when a switch is turned on and leave when it is turned off
    function sugars(){
      if(!G) return; var st = S.st, r = M.rng(9), n = G.nar ? 5 : 9, show = !(S.q && S.q.p.type !== 'predict' && !S.q.done);
      ['lac', 'glu'].forEach(function(k, q){ for(var i = 0; i < n; i++){ var id = k + i, o = A.sug.filter(function(z){ return z.id === id; })[0], hx = (i + 0.2 + r() * 0.6) / n, inY = G.ty - 14 - r() * 16, x = G.x0 + (G.nar ? 4 : 0) + hx * (G.W - 2 * G.x0); if(st.two && !G.nar) x = G.W * 0.28 + hx * G.W * 0.66; if(st.two && G.nar) x = G.W * 0.5 + hx * G.W * 0.46; if(!o){ o = { id: id, k: k, x: x, y: -14, a: 0 }; A.sug.push(o); } o.on = st[k] && show; o.tx = clamp(x + (q ? 14 : -6), 12, G.W - 12); o.ty = o.on ? (st.two || i % 3 === 0 ? G.top + (G.nar ? 13 : 24) + (i % 2) * (G.nar ? 5 : 9) : inY) : -16; o.w = i * 0.05; } });
      if(K.reduced()) A.sug.forEach(function(o){ o.x = o.tx; o.y = o.ty; o.a = o.on ? 1 : 0; o.w = 0; });
    }
    function run(){ if(K.reduced()){ if(raf) cancelAnimationFrame(raf); raf = 0; paint(); return; } if(!raf){ last = 0; raf = requestAnimationFrame(tick); } }
    function geneX(u){ return mix(cX('P'), G.x.A[1] + 4, u); }
    function tick(now){
      raf = 0; if(!G || !N) return; var real = last ? Math.min(0.3, (now - last) / 1000) : 0.016, dt = Math.min(0.05, real), mv = false, i; last = now; tnow += dt;
      if(pend){ mv = true; pend.t -= real; // on a slow device the change still lands on time
        if(pend.shrink) A.two = clamp(pend.t / 0.45, 0, 1); if(pend.t <= 0) commit(); if(A.two < 1 && A.two > 0){ place(); targets(); } }
      var tt = S.st.two ? 1 : 0; if(!pend && A.two !== tt){ A.two = clamp(A.two + (tt ? dt : -dt) / 0.6, 0, 1); place(); targets(); mv = true; if(A.two === tt) paintParts(); }
      A.reps.forEach(function(r){ if(r.dead){ r.a -= dt * 3; mv = true; return; } if(r.a < 1){ r.a = Math.min(1, r.a + dt * 2.5); mv = true; } if(Math.abs(r.ind - r.ti) > 0.01){ r.ind += clamp(r.ti - r.ind, -dt * 4, dt * 4); mv = true; } if(lerpTo(r, dt, 3.6)) mv = true; }); A.reps = A.reps.filter(function(r){ return !r.dead || r.a > 0; });
      A.caps.concat(A.wait).forEach(function(q){ if(q.ton != null && Math.abs(q.on - q.ton) > 0.01){ q.on += clamp(q.ton - q.on, -dt * 4, dt * 4); mv = true; } if(lerpTo(q, dt, 4)) mv = true; });
      A.sug.forEach(function(o){ if(o.w > 0){ o.w -= dt; mv = true; return; } var t = o.on ? 1 : 0; if(o.a !== t){ o.a = clamp(o.a + (t ? dt * 3 : -dt * 2.4), 0, 1); mv = true; } if(o.a > 0 && lerpTo(o, dt, 3)) mv = true; });
      // reading: polymerases leave the promoter, the mRNA grows behind them
      [0, 1].forEach(function(k){
        var c = N.res.copies[k], on = c && c.level && !N.hide && A.reps.every(function(r){ return Math.abs(r.x - cX('O')) > 20 * G.k || Math.abs(r.y - rowY(k)) > 34 * G.k || r.dead; });
        if(on){ A.next[k] -= dt; if(A.next[k] <= 0){ A.pols[k].push({ u: 0, g: N.c[k] }); A.next[k] = c.level === 2 ? 1.05 : 3.4; } }
        A.pols[k].forEach(function(p){ p.u += dt / 3.1; if(p.u >= 1 && !p.end){ p.end = 1; A.mr.push({ x: geneX(1), y: rowY(k) - G.hh - 8, len: rlen(1), t: 0, g: p.g, ph: k }); } }); A.pols[k] = A.pols[k].filter(function(p){ return p.u < 1.12; }); if(A.pols[k].length || on) mv = true;
      });
      A.mr.forEach(function(m){ var was = m.t; m.t += dt; [['Z', 0.35], ['Y', 0.7]].forEach(function(q){ if(was < q[1] && m.t >= q[1]){ var dead = m.g[q[0]] !== '+', n = dead ? 1 : N.res[q[0]] === 2 ? 2 : 1; for(var j = 0; j < n; j++) A.fly.push({ k: q[0], sl: dead ? 0 : Math.floor(A.n[q[0]]) + A.fly.filter(function(f){ return f.k === q[0] && !f.dead; }).length, dead: dead, x0: m.x - m.len * (q[0] === 'Z' ? 0.7 : 0.25) + j * 10, y0: m.y - 18 - m.t * 14, t: -j * 0.15 }); } }); mv = true; }); A.mr = A.mr.filter(function(m){ return m.t < 1.5; });
      A.fly.forEach(function(f){ f.t += dt / (f.dead ? 0.9 : 1.1); if(f.t >= 1 && !f.dead){ f.ok = 1; if(A.n[f.k] < A.want[f.k]) A.n[f.k] = Math.min(A.want[f.k], Math.floor(A.n[f.k]) + 1); } mv = true; }); A.fly = A.fly.filter(function(f){ return f.t < 1; });
      ['Z', 'Y'].forEach(function(k){ if(A.n[k] > A.want[k]){ A.n[k] = Math.max(A.want[k], A.n[k] - dt * 3.2); mv = true; } });
      paint(); var go = mv || runs();
      if(go && !document.hidden && seen) raf = requestAnimationFrame(tick); else if(!go) place();
    }
    var seen = true; if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[0].isIntersecting; if(seen) run(); }).observe(scene);
    function rlen(u){ return clamp((geneX(u) - G.x.Z[0]) * (G.nar ? 0.34 : 0.22), 0, G.nar ? 56 : 120); }
    function pillT(c, x, y, t, o){ c.save(); c.font = '900 ' + (o.s || 13) + 'px ' + font; var w = c.measureText(t).width + 18, h = (o.s || 13) + 10; x = o.al === 'left' ? x : o.al === 'right' ? x - w : x - w / 2; rr(c, x, y - h / 2, w, h, h / 2); c.fillStyle = o.bg; c.fill(); if(o.st){ c.lineWidth = 1.6; c.strokeStyle = o.st; c.stroke(); } c.fillStyle = o.fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x + w / 2, y + 0.8); c.restore(); return w; }
    function txt(c, x, y, t, o){ c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); c.fillStyle = P.lab; c.fillText(t, x, y); var w = c.measureText(t).width; c.restore(); return w; }
    function lev(l){ return l === 2 ? { bg: P.on, fg: '#fff' } : l === 1 ? { bg: '#DDF3E4', fg: '#14592F', st: '#1B6E3C' } : { bg: '#E7E9E8', fg: '#3D4643', st: '#8A9490' }; }
    function paint(){
      if(!G || !N) return; if(!bg) bg = drawCell(); if(!stat) stat = []; var c = cx, k = G.k, R = N.res; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0);
      [0, 1].forEach(function(i){ var a = i ? ease(A.two) : 1; if(a <= 0) return; if(!stat[i]) stat[i] = dnaRow(i); c.globalAlpha = a; c.drawImage(stat[i], 0, Math.round((rowY(i) - G.hh - 8) * dpr)); }); c.globalAlpha = 1; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      A.sug.forEach(function(o){ if(o.a <= 0) return; c.save(); c.globalAlpha = o.a; if(o.k === 'lac') lactose(c, o.x, o.y, G.nar ? 4.6 : 5.6); else hex(c, o.x, o.y, G.nar ? 5.4 : 6.4, '#F08BB4', '#8C1D4F'); c.restore(); });
      [0, 1].forEach(function(i){
        var al = i ? ease(A.two) : 1; if(al <= 0 || i && !R.copies[1]) return; c.save(); c.globalAlpha = al; var y = rowY(i), ca = A.caps[i], w = A.wait[i];
        if(!N.hide){
          capP(c, ca.x, ca.y, k * (G.nar ? 0.95 : 0.9), ca.on);
          A.pols[i].forEach(function(p){ if(p.u >= 1) return; var x = geneX(p.u); c.save(); c.globalAlpha *= clamp((1 - p.u) * 12, 0, 1); rna(c, x - 4 * k, y - G.hh - 10 * k, rlen(p.u), G.nar ? 0.9 : 1.2, 1, i); pol(c, x, y - G.hh - 4 * k, k * 0.92); c.restore(); });
          if(!A.pols[i].some(function(p){ return p.u < 0.13; })) pol(c, w.x, w.y, k * 0.92);
        }
        // the copy's name and whether it is on
        var tx = G.nar ? 8 : G.x.I[0], ty = y - G.up + (G.nar ? 3 : G.tight ? 12 : 4), wn = txt(c, tx, ty, i ? 'F′ plasmid' : 'Chromosome', { al: 'left', s: G.nar ? 13.5 : 16, w: 900 }), L = R.copies[i].level, q = lev(L); if(!N.hide) pillT(c, tx + wn + 8, ty, L === 2 ? 'ON, high' : L ? 'ON, low' : 'OFF', { al: 'left', s: G.nar ? 12.5 : 14, bg: q.bg, fg: q.fg, st: q.st });
        c.restore();
      });
      A.reps.slice().sort(function(a, b){ return (a.at == null ? 0 : 1) - (b.at == null ? 0 : 1); }).forEach(function(r){ c.save(); c.globalAlpha = clamp(r.a, 0, 1) * (r.i ? ease(A.two) : 1); repressor(c, r.x, r.y, k * (G.nar ? 0.86 : 0.84), r.sup, r.ind); c.restore(); });
      A.mr.forEach(function(m){ rna(c, m.x, m.y - m.t * 14, m.len, G.nar ? 0.9 : 1.2, clamp((1.5 - m.t) * 2, 0, 1), m.ph); });
      A.fly.forEach(function(f){ if(f.t < 0) return; var q = tray(f.k === 'Z' ? 0 : 1), u = ease(f.t), full = f.sl >= A.want[f.k], to = slot(q, full ? A.want[f.k] / 2 : f.sl), x = mix(f.x0, to[0], u), y = mix(f.y0, to[1], u) - Math.sin(u * PI) * 12, z = G.nar ? 0.85 : 1.05; if(f.dead){ c.save(); c.globalAlpha = 1 - f.t; dud(c, f.x0 + f.t * 8, f.y0 + f.t * 34, z); c.restore(); } else { c.save(); c.globalAlpha = full ? clamp((0.9 - f.t) * 5, 0, 1) : 1; if(f.k === 'Z') enzyme(c, x, y, z); else permease(c, x, y, z); c.restore(); } });
      [0, 1].forEach(function(i){
        var q = tray(i), key = i ? 'Y' : 'Z', L = R[key], n = A.n[key], z = G.nar ? 0.74 : G.tight ? 0.82 : 1.02, l = lev(L);
        txt(c, q.x + (G.nar ? 9 : 16), q.y + (G.nar ? 15 : 19), i ? 'permease' : q.w < 155 ? 'β-gal' : 'β-galactosidase', { al: 'left', s: G.nar ? 13 : 15.5, w: 900 }); 
        // the tray says what it holds: the level stands once the first protein is in, or the old ones are gone
        var t = L && n < 1 ? 'rising' : n > A.want[key] + 0.5 ? 'falling' : X.LEVEL[L]; if(t !== X.LEVEL[L]) l = lev(0);
        if(!N.hide) pillT(c, q.x + q.w - (G.nar ? 5 : 16), q.y + (G.nar ? 15 : 19), t, { al: 'right', s: G.nar ? 12 : 14, bg: l.bg, fg: l.fg, st: l.st });
        if(N.hide) txt(c, q.x + q.w / 2, q.y + q.h * 0.66, '?', { s: 26, w: 900 });
        for(var j = 0; j < Math.ceil(n); j++){ c.save(); c.globalAlpha = clamp(n - j, 0, 1); var p = slot(q, j); if(i) permease(c, p[0], p[1], z); else enzyme(c, p[0], p[1], z * 0.95); c.restore(); }
      });
    }

    /* ---- words */
    function words(){
      var cs = cells(S.st), sg = sug(S.st), m = X.chain(cs, sg, 0), two = cs.length > 1; var few = function(x){ return two && narrow() && window.innerWidth < 700 ? x.filter(function(z, i){ return !i || i === x.length - 1; }) : x; }; if(!S.q){ c1.set(few(m), two ? 'Chromosome:' : ''); c2.el.hidden = !two; if(two) c2.set(few(X.chain(cs, sg, 1)), 'F′:'); }
      var r = N.res, t = ''; cs.forEach(function(c, i){ t += (i ? 'F′: ' : 'Chromosome: ') + (N.hide && !i && S.q && /find|twin/.test(S.q.p.type) ? 'alleles not known. ' : X.say(c) + '. '); }); t += cap1(X.sugarText(sg)) + '. ';
      if(!N.hide) t += r.copies.map(function(q, i){ return (i ? 'F′' : 'Chromosome') + ' ' + (q.level ? 'on, ' + X.LEVEL[q.level] : 'off') + (q.by ? ', repressor on the operator' : ''); }).join('; ') + '. β-galactosidase ' + X.LEVEL[r.Z] + ', permease ' + X.LEVEL[r.Y] + '.';
      cv.setAttribute('aria-label', 'A cell with the lac region. ' + t); if(!S.q || S.q.show) say((two ? c1.text() + ' ' + c2.text() : S.q ? '' : c1.text()) + ' β-galactosidase ' + X.LEVEL[r.Z] + ', permease ' + X.LEVEL[r.Y] + '.'); refLater();
    }
    function cap1(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
    function narrow(){ return window.innerWidth < 1000; }
    function see(){ if(!narrow()) return; requestAnimationFrame(function(){ var vh = window.innerHeight, d = scene.getBoundingClientRect().bottom + 8 - vh; if(d > 1 && scene.getBoundingClientRect().height < vh) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function at(b){ var r = b.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 20]; }
    var cue = K.cue(layer, { key: 'gen-lac-sugar', text: 'Add lactose', side: 'below', at: function(){ return at(bL); } });
    var cue2 = K.cue(layer, { key: 'gen-lac-part', text: 'Tap a part to break it', side: 'below', at: function(){ return at(parts[2].el); } });
    var tour = K.tour({ key: 'gen-lac', label: 'Show me how', steps: [
      { id: 'lac', text: 'Add lactose. The repressor lets go of the operator, and the genes are read.', target: function(){ return bL; } },
      { id: 'part', text: 'Tap a part of the DNA to break it. Tap again for the next change, or to repair it.', target: function(){ return parts[2].el; } },
      { id: 'two', text: 'Add a second copy on an F′ plasmid. See which breaks reach both copies and which act only on their own.', target: function(){ return bF; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q && (S.st.lac || S.st.two)){ S.st.lac = S.st.two = false; paintParts(); change(0.1, { grow: A.two > 0 }); } tour.start(true); } // its steps add lactose and the second copy, so both start off
    var ref = el('div', 'lo-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function lvl(l){ return '<span class="lo-lv is-' + l + '">' + X.LEVEL[l] + '</span>'; }
    function refHtml(){
      var cs = cells(S.st), q = S.q, o = q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This cell in every medium</h3><p>' + X.cellHtml(cs) + '</p>' + T.dataTable(['Medium', 'β-galactosidase', 'Permease'], [[0, 0], [0, 1], [1, 0], [1, 1]].map(function(m){ var sg = { lac: !!m[0], glu: !!m[1] }, r = X.state(cs, sg); return [cap1(X.sugarText(sg)), lvl(r.Z), lvl(r.Y)]; }), 'Worked out for the cell on the picture');
      ref.innerHTML = o + '<h3 class="ls-title-l">What the parts do</h3>' + T.dataTable(['Change', 'What it does', 'Reaches'], [[X.partHtml('I', '-'), 'no working repressor', 'its protein is missing; a good <i>I</i> on the other copy makes up for it'], [X.partHtml('I', 's'), 'superrepressor: it cannot bind the inducer, so it never lets go', 'both copies (trans)'], [X.partHtml('O', 'c'), 'no repressor can bind this operator', 'its own copy (cis)'], [X.partHtml('P', '-'), 'polymerase cannot bind this promoter', 'its own copy (cis)'], [X.partHtml('Z', '-') + ', ' + X.partHtml('Y', '-'), 'a dead enzyme, a dead permease', 'that one protein']], 'Changes you can make') +
        '<h3 class="ls-title-l">Reading the picture</h3><p>The cell turns part of the lactose into allolactose, the inducer. It binds the repressor, which then loses its grip on the operator. Without glucose there is much cyclic AMP (yellow). CAP carrying it binds beside the promoter and helps the polymerase.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Lactose counts as inducer inside the cell in every strain, also when <i>Z</i> or <i>Y</i> is broken. The lab gets the same effect with IPTG. Without it, a cell with no permease or no β-galactosidase could not make its own inducer.</p><p>“Off” means a trickle: a few molecules are always made. Real cells hold more repressors than are drawn, and losing the enzymes takes many minutes. Two working copies are not drawn as twice the amount. The <i>lac</i> region has two more weak operators, which are left out.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'lo-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = S.q = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; openQ(); }
    function table(t, capt){ var v = function(x){ return '<td><span class="lo-lv is-' + x + '">' + (x ? 'made' : 'not made') + '</span></td>'; }; return '<table class="lo-t"><caption>' + capt + '</caption><tr><td></td><th scope="col">no lactose</th><th scope="col">lactose</th></tr><tr><th scope="row">β-galactosidase</th>' + t.Z.map(v).join('') + '</tr><tr><th scope="row">permease</th>' + t.Y.map(v).join('') + '</tr></table>'; }
    function radios(name, label, items, cls){ // a row of choices; get() -> value or null
      var f = el('fieldset', 'lo-seg ' + (cls || '')); f.appendChild(el('legend', '', label)); var box = el('div', 'lo-segb'); f.appendChild(box);
      items.forEach(function(o){ var l = el('label', 'lo-so'), i = el('input'); i.type = 'radio'; i.name = name; i.value = o[0]; l.appendChild(i); l.appendChild(el('span', '', o[1])); box.appendChild(l); });
      return { el: f, get: function(){ var i = f.querySelector('input:checked'); return i ? +i.value : null; }, set: function(v){ var i = f.querySelector('input[value="' + v + '"]'); if(i) i.checked = true; }, off: function(){ f.querySelectorAll('input').forEach(function(i){ i.disabled = true; }); }, mark: function(c){ f.classList.remove('is-no', 'is-ok'); if(c) f.classList.add(c); } };
    }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make', two = p.cells.length > 1, sg = p.sugars || { lac: false, glu: false };
      S.st = { c: [make ? X.wt() : X.clone(p.cells[0]), X.clone(two ? p.cells[1] : X.wt())], two: two, lac: sg.lac, glu: sg.glu }; q.st = S.st;
      wipe(); A.two = two ? 1 : 0; G = null; paintParts(); N = null; layout(true); s.done(false, 'quiz');
      var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'lo-form'), msg = el('div', 'lo-msg'), sol = el('ol', 'lo-sol'), act = el('div', 'lo-act'), ops = [], F = {};
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); Object.keys(F).forEach(function(k){ F[k].mark(''); }); };
      if(p.type === 'predict') ['Z', 'Y'].forEach(function(k){ F[k] = radios('lo-' + k, X.PN[k], [[0, 'off'], [1, 'low'], [2, 'high']]); form.appendChild(F[k].el); });
      else if(p.type === 'diploid') ['Z', 'Y'].forEach(function(k){ var w = el('div', 'lo-pair', '<p class="lo-pk">' + X.PN[k] + '</p>'); [0, 1].forEach(function(c){ F[k + c] = radios('lo-' + k + c, c ? 'with lactose' : 'without lactose', [[0, 'not made'], [1, 'made']]); w.appendChild(F[k + c].el); }); form.appendChild(w); });
      else if(p.options){
        form.appendChild(el('div', 'lo-ts', p.type === 'twin' ? table(p.table, 'The mutant alone') + table(p.table2, 'The mutant with the F′') : table(p.table, 'The strain')));
        var fs = el('fieldset', 'lo-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'lo-op'), i = el('input'); i.type = 'radio'; i.name = 'lo-op'; i.value = o.key; l.appendChild(i); l.appendChild(el('span', '', o.t + (o.mut ? ' <small>' + X.NAME[o.mut[0]] + '</small>' : ''))); l.o = o; l.inp = i; fs.appendChild(l); ops.push(l); }); form.appendChild(fs);
      }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri lo-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; // once answered, the verdict stands right under the picture
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show && !q.done) q.show = false; };
      function answer(){ if(p.type === 'predict') return { Z: F.Z.get(), Y: F.Y.get() }; if(p.type === 'diploid') return { Z: [F.Z0.get(), F.Z1.get()], Y: [F.Y0.get(), F.Y1.get()] }; if(make) return S.st.c[0]; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + (v.why.length > 1 ? '<ul><li>' + v.why.join('</li><li>') + '</li></ul>' : v.why[0]) + '</div>';
        if(v.bad) Object.keys(F).forEach(function(k){ F[k].mark(v.bad[k] ? 'is-no' : ''); }); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(make){ q.show = true; commit(); seeTop(); }
      });
      function finish(shown){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(p.type === 'predict') ['Z', 'Y'].forEach(function(k){ F[k].set(p.key[k]); F[k].off(); F[k].mark('is-ok'); }); if(p.type === 'diploid') ['Z', 'Y'].forEach(function(k){ [0, 1].forEach(function(c){ F[k + c].set(p.key[k][c]); F[k + c].off(); F[k + c].mark('is-ok'); }); });
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(make && shown) S.st.c[0] = X.clone(p.cells[0]); if(!p.sugars) S.st.lac = true;
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.type === 'predict' ? 'β-galactosidase ' + X.LEVEL[p.key.Z] + ', permease ' + X.LEVEL[p.key.Y] : p.type === 'diploid' ? X.words(X.tableOf(p.cells)) : make ? X.html(S.st.c[0]) : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        var so = p.solution; if(make && !shown) so = X.explain(S.st.c).concat(so[3]); sol.innerHTML = so.map(function(x){ return '<li>' + X.cap(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Open this cell in Explore', 'lo-quiet', function(){ EX = { c: [X.clone(S.st.c[0]), X.clone(S.st.c[1])], two: two, lac: S.st.lac, glu: S.st.glu }; go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'lo-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record('lac-operon', [{ id: 'lac-operon:' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('genetics-drill-check', { tool: 'lac-operon', type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        paintParts(); q.place(); sugars(); commit(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }
    function wipe(){ A.reps = []; A.caps = []; A.wait = []; A.pols = [[], []]; A.mr = []; A.fly = []; A.sug = []; A.n = { Z: 0, Y: 0 }; A.next = [0, 0]; pend = null; }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; clearTimeout(cueT); cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ var keep = Z.cur.p.type === 'make' && Z.cur.st ? X.clone(Z.cur.st.c[0]) : null; S.q = Z.cur; S.q.show = false; openQ(); if(keep){ S.st.c[0] = keep; paintParts(); commit(true); } } else newProblem(); }
      else { S.q = null; S.st = EX; wipe(); A.two = EX.two ? 1 : 0; N = null; paintParts(); layout(true); cue.show(); }
      refHtml(); if(user) T.event('genetics-tool-mode', { tool: 'lac-operon', mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'lo-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); paintParts(); layout(true); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, show: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); paintParts(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden){ last = 0; run(); } });

    // read by the checks, never by the page
    window.__lo = { S: S, N: function(){ return N; }, A: A, G: function(){ return G; }, busy: function(){ return !!pend || A.two !== (S.st.two ? 1 : 0); }, raf: function(){ return !!raf; }, q: function(){ return S.q; }, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); } };
  });
})();
