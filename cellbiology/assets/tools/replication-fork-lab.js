/* Replication Fork Lab (cellbiology/tools/replication-fork-lab.html): docs/tools-v2-replication-fork-lab-brief.md. OWNED BY
   THIS TOOL ONLY. One idea: both new strands are built 5' to 3', so one of them is made in pieces.
   Three pictures on one canvas: the fork (Copy DNA, Stop a protein), a chromosome end letter by letter (The end), and strands
   of letters for the base problems. Time is one knob on a rail; on the first tab it lies right beside the fork, and the fork
   itself can be grabbed.

   Everything is drawn from CelMath.replicationForkLab.state(t) or endState(s), so a drag back is the same film backward and no
   label can disagree with the DNA. (u, v) are places on the DNA: u along it in nucleotides from the origin, v in pixels away
   from the middle, + on the lagging side. at(u, v) puts them on the screen: the fork runs right on a wide picture and down on a
   narrow one (turned, never mirrored, so the helix stays right handed); problems may turn it round or show it from behind. */
(function(){
  'use strict';
  var T = window.CelTools, M = window.CelMath, K = window.LevlKit2, X = M && M.replicationForkLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, SLUG = 'replication-fork-lab', Q = X.K;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea, [light, mid, deep]: old strands blue gray, the leading strand green, the lagging strand orange, RNA pink,
     telomerase's repeats purple. Proteins each have their own. */
  var COL = { old: ['#B9CBDD', '#5F7F9F', '#2F4A66'], lead: ['#A9EBC8', '#23A065', '#0F5B38'], lag: ['#FFD09A', '#E27A14', '#8A4306'], rna: ['#FFC0DA', '#DE3A80', '#8B1249'], te: ['#DCC8FF', '#8A5AD6', '#4A2590'],
    helicase: ['#CDBBF7', '#7D5BD0', '#46298F'], topo: ['#A8D8F0', '#3384B4', '#134A6C'], ssb: ['#F4F0D8', '#C9BC7C', '#7A6C30'], primase: ['#FFC3D6', '#D9537F', '#852145'], pol3: ['#A7DDE0', '#2E8F97', '#0F4F56'], clamp: ['#FFE9A0', '#DDA817', '#7F5B00'], pol1: ['#E0D0B0', '#A07B43', '#5C421A'], ligase: ['#C9EBA6', '#6AA52E', '#365E0E'] };
  var BASE = { A: '#F3B8A8', T: '#F5DE9C', G: '#B5DDC4', C: '#B4CFF0', U: '#F7C8E2' };
  var C = {
    light: { b0: '#EDF5F8', b1: '#CFE2EA', lab: '#0B1B33', pill: 'rgba(255,255,255,.95)', pillS: '#8FA6B8', drop: 'rgba(255,255,255,.55)', dropS: 'rgba(90,140,160,.28)', rail: '#7E95A6', bad: '#B3261E', sh: 'rgba(20,45,65,.22)', nuc: 0.5, ink: '#0B1B33' },
    dark: { b0: '#1E333E', b1: '#12212A', lab: '#F4F7F8', pill: 'rgba(16,30,38,.94)', pillS: '#6F8A9A', drop: 'rgba(255,255,255,.045)', dropS: 'rgba(160,205,225,.16)', rail: '#8FA9B7', bad: '#FF9A8F', sh: 'rgba(0,0,0,.4)', nuc: 0.42, ink: '#F4F7F8' }
  }, P;

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { copy: { t: 3000 }, out: { id: null, t: 3000 }, end: { s: 8, telo: false, n: 0 } }, tab = 'copy', S = { mode: 'explore', q: null, view: 'fork' }, G = null, dpr = 1, font = 'sans-serif', bg = null;

    /* ---- the stage */
    var WHY = { copy: 'New DNA grows one way only, so one side is made in pieces', out: 'Stop one protein and see what goes wrong', end: 'The last primer cannot be replaced, so ends get shorter' };
    var stage = el('div', 'rf-stage'), head = K.head({ purpose: WHY.copy, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'copy', items: [{ value: 'copy', label: 'Copy DNA' }, { value: 'out', label: 'Stop a protein', short: 'Stop one' }, { value: 'end', label: 'Chromosome end', short: 'The end' }], onChange: function(v){ setTab(v); } });
    var chips = el('div', 'rf-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Protein to stop');
    var scene = el('div', 'rf-scene', '<svg class="rf-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="rf-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var age = el('div', 'rf-age'), below = el('div', 'rf-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the picture looks like this' }), why = el('div', 'rf-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, chips, scene, age, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0, said = ''; function say(t){ clearTimeout(sayT); if(t === said) return; sayT = setTimeout(function(){ said = t; live.textContent = t; }, 500); }
    function button(cls, html, label, fn){ var b = el('button', cls, html); b.type = 'button'; if(label){ b.setAttribute('aria-label', label); b.title = label; } b.addEventListener('click', fn); return b; }

    X.PROTEINS.forEach(function(p){ var b = button('rf-chip', '<i></i><span class="rf-l">' + (p.id === 'ssb' ? 'Binding protein' : p.name.replace('DNA p', 'P').replace('DNA l', 'L')) + '</span>', '', function(){ stopOne(p.id); }); b.dataset.p = p.id; b.style.setProperty('--p', COL[p.id][1]); b.setAttribute('aria-label', p.name); chips.appendChild(b); });
    function stopOne(id){ var x = EX.out; first(); tour.did('stop'); x.id = x.id === id ? null : id; x.t = Math.min(x.id ? Q.OUT - 260 : 3000, Q.T1); A.t = x.t; pl.stop(); sync(); words(); kick(); T.event('cellbiology-tool-set', { tool: SLUG, what: 'stop', id: x.id || 'none' }); if(x.id){ if(K.reduced()){ x.t = Q.T1; change(); } else pl.start(); } }

    /* ---- controls on the picture */
    var bar = el('div', 'rf-bar'); layer.el.appendChild(bar);
    var pl = K.player({ min: 0, max: 1, speed: function(){ var r = range(); return (tab === 'end' ? 7 : tab === 'out' ? 620 : 400) / (r[1] - r[0]); }, get: function(){ var r = range(); return (val() - r[0]) / (r[1] - r[0]); }, set: function(v){ var r = range(); setVal(r[0] + v * (r[1] - r[0])); }, stops: function(){ return stopsAt(); }, hold: 0, onStart: function(){ first(); tour.did('play'); T.event('cellbiology-tool-set', { tool: SLUG, what: 'play' }); }, labels: { play: 'Play', again: 'Play again' } });
    var bReset = button('rf-b is-ic', K.icon('again'), 'Start over', function(){ pl.stop(); if(tab === 'copy') EX.copy.t = 3000; else if(tab === 'out') EX.out = { id: null, t: 3000 }; else EX.end = { s: 8, telo: false, n: 0 }; sync(); change(); });
    var tel = el('div', 'rf-pair'); tel.setAttribute('role', 'group'); tel.setAttribute('aria-label', 'Telomerase');
    [[false, 'No telomerase'], [true, 'Telomerase']].forEach(function(o){ var b = button('rf-p', o[1], '', function(){ var x = EX.end; if(x.telo === o[0]) return; first(); x.telo = o[0]; tour.did('telo'); if(!x.telo) x.s = Math.min(x.s, Q.SG); sync(); change(); T.event('cellbiology-tool-set', { tool: SLUG, what: 'telomerase' }); if(x.telo && x.s >= Q.SG - 0.5 && !K.reduced()) pl.start(); }); b.dataset.v = String(o[0]); tel.appendChild(b); });
    [pl.el, bReset, tel].forEach(function(x){ bar.appendChild(x); });
    // where a press of Play stops when motion is off
    function stopsAt(){ var r = range(), l = S.view === 'end' ? [30, 36, 55, 63, 72, 78, 106, 119] : S.view === 'fork' ? [2420, 3540, 4300, 5700] : []; return l.filter(function(x){ return x > r[0] && x < r[1]; }).map(function(x){ return (x - r[0]) / (r[1] - r[0]); }); }
    function range(){ return tab === 'end' ? [0, EX.end.telo ? Q.S1 : Q.SG] : [Q.T0, Q.T1]; }
    function val(){ return tab === 'end' ? EX.end.s : EX[tab].t; }
    function setVal(v){ var r = range(); v = clamp(v, r[0], r[1]); if(tab === 'end') EX.end.s = v; else EX[tab].t = v; knob.value(v); change(true); }

    /* ---- the knob on the rail */
    var knob = K.handle(layer, { key: 'cel-rf-time', label: 'Time', value: 1900, min: 0, step: 50, chip: false,
      at: function(v){ return G && !S.q ? railAt(v) : null; }, dir: function(){ return G && G.ver ? 90 : 0; },
      pick: function(x, y){ if(!G) return null; var r = range(), a = ((G.ver ? y : x) - G.a0) / G.L; return clamp(tab === 'end' ? Math.round(a * Q.S1 * 4) / 4 : Math.round(a * Q.U / 10) * 10, r[0], r[1]); },
      keys: function(v, key, big){ var st = tab === 'end' ? 1 : 50, d = /^Arrow(Right|Down)$/.test(key) ? 1 : /^Arrow(Left|Up)$/.test(key) ? -1 : key === 'PageUp' ? 10 : key === 'PageDown' ? -10 : 0, r = range(); if(key === 'Home') return r[0]; if(key === 'End') return r[1]; return d ? clamp(v + d * st * (big && Math.abs(d) < 10 ? 10 : 1), r[0], r[1]) : undefined; },
      valuetext: function(v){ return tab === 'end' ? X.chainEnd(v, EX.end.telo).map(function(c){ return c.t; }).join(', ') : secs(v) + ' seconds'; }, tag: function(v){ return tab === 'end' ? '' : secs(v) + ' s'; }, tagSide: function(v){ return G && G.ver ? 'up' : v > 6300 ? 'left' : 'right'; },
      onStart: function(){ pl.stop(); }, onInput: function(v){ first(); pl.stop(); tour.did('drag'); setVal(v); } });
    function secs(v){ return M.fixed((v - Q.T0) / 1000, 1); }
    function railAt(v){ var a = G.a0 + (tab === 'end' ? v / Q.S1 : v / Q.U) * G.L; return G.ver ? [G.rail, a] : [a, G.rail]; }
    scene.addEventListener('pointerdown', function(e){ // the fork itself can be taken hold of
      if(!G || S.q || S.view !== 'fork' || e.target.closest('button,.tk2-handle')) return; var p = local(e), f = at(X.state(A.t, outId(), outAt()).f, 0); if(tab === 'copy' && Math.hypot(p[0] - f[0], p[1] - f[1]) < 52) knob.grab(e);
    });
    function local(e){ var r = scene.getBoundingClientRect(), k = r.width / G.W || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    scene.addEventListener('click', function(e){ if(!G || S.q || tab === 'end' || e.target.closest('button,.tk2-handle')) return; var p = local(e), hit = null; hits.forEach(function(h){ if(p[0] > h.b[0] - 6 && p[0] < h.b[2] + 6 && p[1] > h.b[1] - 6 && p[1] < h.b[3] + 6) hit = h.id; }); if(!hit) return; if(tab === 'out') stopOne(hit); else { pl.stop(); cause.take(jobText(hit)); say(jobText(hit)); } });
    // on the first tab a tap on a protein or its name says what it does, until the fork moves again
    function jobText(id){ var p = X.protein(id); return p.name + ': ' + p.job.charAt(0).toLowerCase() + p.job.slice(1) + '.'; }
    scene.addEventListener('pointermove', function(e){ if(e.pointerType !== 'mouse' || !G || S.q || tab === 'end') return; var p = local(e), on = hits.some(function(h){ return p[0] > h.b[0] && p[0] < h.b[2] && p[1] > h.b[1] && p[1] < h.b[3]; }); scene.style.cursor = on ? 'pointer' : ''; });

    /* ---- divisions: how long the telomeres are by now */
    age.innerHTML = '<label class="rf-al" for="rf-n">Divisions <b></b></label><input id="rf-n" type="range" min="0" max="' + Q.AGE.max + '" step="1" value="0"><span class="rf-chr" aria-hidden="true"><i class="rf-t"></i><i class="rf-c"></i><i class="rf-t"></i></span><span class="rf-at"></span>';
    var nIn = age.querySelector('input'); nIn.addEventListener('input', function(){ EX.end.n = +nIn.value; first(); sync(); words(); });
    function ageSet(){ var x = EX.end, L = X.telomere(x.n, x.telo), w = (L - 4000) / 3500; age.querySelector('b').textContent = x.n; nIn.value = x.n; nIn.setAttribute('aria-valuetext', x.n + ' divisions'); age.querySelectorAll('.rf-t').forEach(function(t){ t.style.width = (6 + 42 * w) + 'px'; }); var stop = !x.telo && x.n >= Q.AGE.max; age.classList.toggle('is-stop', stop); age.querySelector('.rf-at').innerHTML = 'Telomeres <b>' + M.fixed(L / 1000, 1) + ' kb</b>' + (stop ? '<em>The cell stops dividing</em>' : ''); }

    function outId(){ return S.q ? S.fig && S.fig.out || null : tab === 'out' ? EX.out.id : null; }
    function outAt(){ return S.q && S.fig ? S.fig.at : Q.OUT; }
    function sync(){
      var q = !!S.q; bar.hidden = q; chips.hidden = q || tab !== 'out'; age.hidden = q || tab !== 'end'; tel.hidden = tab !== 'end'; knob.hide(q);
      if(q) return; var r = range(); knob.knob.setAttribute('aria-valuemin', String(r[0])); knob.knob.setAttribute('aria-valuemax', String(r[1])); knob.value(val()); pl.paint();
      chips.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.p === EX.out.id)); }); tel.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.v === String(EX.end.telo))); }); ageSet();
    }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600, seqv = S.view === 'seq'; if(vh <= 540 && vw > vh){ scene.style.height = (S.q ? seqv ? 280 : 350 : clamp(vh - 14, tab === 'copy' ? 340 : 376, 480)) + 'px'; return; } // a phone on its side: the whole picture fits the screen
      if(S.q){ scene.style.height = (seqv ? ph ? 210 : 280 : ph ? 480 : 520) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0), rest = tab === 'end' ? 130 : 64; scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.4) - (ph ? 20 : rest)), ph ? 520 : 480, ph ? 600 : 640) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(W > 900 ? 1.75 : 2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var ver = W < 700 && H > W * 0.75 && S.view !== 'seq', q = !!S.q, g = { W: W, H: H, ver: ver, q: q, sm: ver || W < 900 };
      if(ver){ g.a0 = q ? 26 : 74; g.L = H - g.a0 - (q ? 26 : 22); g.rail = W - 27; g.mid = q ? W * 0.5 : W * 0.46; g.S = clamp(W * 0.145, 44, 82); g.h = clamp(g.S * 0.36, 17, 26); g.w = 34; g.a = 8; g.per = 44; g.z = clamp(g.S / 82, 0.6, 0.9); }
      else { var top = q ? 8 : 52, bot = q ? 10 : 52; g.a0 = 26; g.L = W - 52; g.rail = H - 27; g.mid = top + (H - top - bot) / 2; g.S = clamp(Math.min((H - top - bot) * 0.3, (H - top - bot) / 2 - 62), 58, q ? 165 : 132); g.h = clamp(g.S * 0.27, 20, 30); g.w = 84; g.a = clamp(g.S * 0.14, 10, 15); g.per = 70; g.z = clamp(g.S / 100, 0.72, 1.1); }
      G = g; bg = null; labs = {}; layer.el.classList.toggle('is-ver', ver); place(); paint(); requestAnimationFrame(place); kick();
    }
    function place(){ if(!G) return; if(!knob.el.hidden) knob.place(); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); }

    /* ================================================================ places */
    var V = { k: 1, sx: 1, sv: 1, U: Q.U, f: 0, open: 0, w: 84, S: 90, h: 24, a: 12, tw: 0, out: 0 }; // the picture now
    function at(u, v){ var a = V.sx > 0 ? G.a0 + u * V.k : G.a0 + G.L - u * V.k, d = v * V.sv; return G.ver ? [G.mid - d, a] : [a, G.mid + d]; }
    // how far apart the old strands are at u, and where each strand lies: side -1 leading, 1 lagging
    function apart(u){ var o = smooth((V.f - u) * V.k / V.w); return V.a + (V.S - V.a) * Math.max(o, V.open); }
    function old(u, side){ return side * apart(u); }
    function nu(u, side){ var x = apart(u); return side * Math.max(x - V.h, 3); }
    function line(fn, u0, u1, px){ var n = Math.max(2, Math.ceil(Math.abs(u1 - u0) * V.k / (px || 5))), o = [], i; for(i = 0; i <= n; i++){ var u = mix(u0, u1, i / n), p = fn(u); o.push(at(p.length ? p[0] : u, p.length ? p[1] : p)); } return o; }

    /* ================================================================ pens. Light always comes from the top left of the screen. */
    function trace(c, p){ c.beginPath(); c.moveTo(p[0][0], p[0][1]); for(var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); }
    function tube(c, p, w, col, cap){
      c.lineCap = cap || 'round'; c.lineJoin = 'round'; trace(c, p); c.lineWidth = w + 2.4; c.strokeStyle = col[2]; c.stroke(); c.lineWidth = w; c.strokeStyle = col[1]; c.stroke();
      c.save(); c.translate(-w * 0.14, -w * 0.2); trace(c, p); c.lineWidth = w * 0.34; c.strokeStyle = col[0]; c.globalAlpha *= 0.9; c.stroke(); c.restore();
    }
    function arrow(c, p, q, w, col){ // a head at p, coming from q
      var a = Math.atan2(p[1] - q[1], p[0] - q[0]), r = w * 1.55; c.save(); c.translate(p[0], p[1]); c.rotate(a); c.beginPath(); c.moveTo(r * 1.15, 0); c.lineTo(-r * 0.5, -r); c.lineTo(-r * 0.15, 0); c.lineTo(-r * 0.5, r); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 2; c.strokeStyle = col[2]; c.stroke(); c.fillStyle = col[1]; c.fill(); c.restore();
    }
    // a soft closed shape through points
    function closed(c, p){ var n = p.length, m = function(i){ var a = p[i % n], b = p[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, s0 = m(n - 1); c.beginPath(); c.moveTo(s0[0], s0[1]); for(var i = 0; i < n; i++){ var e = m(i); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); }
    function solid(c, p, col, o){
      o = o || {}; var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; p.forEach(function(q){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); var w = x1 - x0, h = y1 - y0, r = Math.max(w, h);
      if(!o.flat){ c.save(); c.translate(2.5, 4); closed(c, p); c.fillStyle = P.sh; c.fill(); c.restore(); }
      var g = c.createRadialGradient(x0 + w * 0.32, y0 + h * 0.26, r * 0.04, x0 + w * 0.45, y0 + h * 0.45, r * 0.72); g.addColorStop(0, col[0]); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[2]); closed(c, p); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = col[2]; c.stroke();
    }
    // a body at a place on the DNA: pts are [along, out]; along + is the way it moves, out + is away from the middle
    function body(c, u, v, side, dir, pts, col, o){ var b = at(u, v); solid(c, pts.map(function(q){ return off(b, q[0] * dir, q[1] * side); }), col, o); }
    function off(b, al, out){ al *= V.sx; out *= V.sv; return G.ver ? [b[0] - out, b[1] + al] : [b[0] + al, b[1] + out]; }
    function scale(p, k){ return p.map(function(q){ return [q[0] * k, q[1] * k]; }); }
    function ball(c, x, y, r, col){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, col[0]); g.addColorStop(0.6, col[1]); g.addColorStop(1, col[2]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); }
    // half a ring round a strand: front true draws the near half
    function ring(c, u, v, rx, ry, w, col, front){ var b = at(u, v), p = [], i; for(i = 0; i <= 16; i++){ var a = (front ? 0 : PI) + PI * i / 16; p.push(off(b, Math.sin(a) * rx, Math.cos(a) * ry)); } tube(c, p, w, col, 'butt'); }

    var letters = 'ACGT';
    function baseAt(i){ return letters[Math.floor(rnd(i, 4) * 4) & 3]; }
    function fade(c, a, fn){ if(a <= 0.01) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); }

    /* ================================================================ the paired DNA ahead: a right handed helix */
    function helix(c, u0, u1){
      if(u1 - u0 < 1) return; var tw = V.tw, per = (G.ver ? G.per : G.per) / (1 + 1.5 * tw) / V.k, wr = function(u){ return V.tw ? V.tw * (G.ver ? 9 : 17) * Math.sin((u - u0) * V.k / (G.ver ? 17 : 26)) * smooth((u - u0) * V.k / 40) : 0; }, ph = function(u){ return 2 * PI * (u - u0) / per; }, w = G.sm ? 4.6 : 6.5;
      function vof(u, side){ return side * V.a * Math.cos(ph(u)) + wr(u); }
      var half = per / 2, i, n = Math.ceil((u1 - u0) / half);
      function strand(side, near){ for(i = 0; i < n; i++){ var front = (side < 0) === (V.sx * V.sv > 0) ? i % 2 === 0 : i % 2 === 1; if(front !== near) continue; var a = u0 + i * half, b = Math.min(u1, a + half); tube(c, line(function(u){ return vof(u, side); }, a, b, 3), w, COL.old, 'round'); } }
      strand(-1, false); strand(1, false);
      var st = (G.sm ? 6 : 8.5) / V.k, j = 0; for(var u = u0 + st / 2; u < u1; u += st, j++){ var a = vof(u, -1), b = vof(u, 1), m = (a + b) / 2, p = at(u, a), q = at(u, b), o = at(u, m), nn = S.view === 'end' ? X.gBase(Math.floor(u)) : baseAt(Math.floor(u / st)); c.lineWidth = G.sm ? 2.2 : 3.2; c.lineCap = 'butt'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(o[0], o[1]); c.strokeStyle = BASE[X.COMP[nn]]; c.stroke(); c.beginPath(); c.moveTo(o[0], o[1]); c.lineTo(q[0], q[1]); c.strokeStyle = BASE[nn]; c.stroke(); }
      strand(-1, true); strand(1, true);
    }
    // bases between an old strand and its new partner. have(u): 0 bare, 1 DNA, 2 RNA
    function rungs(c, side, u0, u1, have){
      var st = S.view === 'end' ? 1 : (G.sm ? 7 : 9.5) / V.k, w = S.view === 'end' ? Math.max(3, V.k * 0.62) : G.sm ? 3 : 4.2, big = S.view === 'end' && V.k >= 9.5; c.lineCap = 'butt';
      for(var i = Math.ceil(u0 / st); (i + 0.5) * st < u1; i++){
        var u = (i + 0.5) * st; if(u < u0) continue; var x = apart(u); if(x < V.h * 0.8) continue; var g = S.view === 'end' ? X.gBase(i) : baseAt(i * 2 + (side > 0 ? 1 : 0)), t = side > 0 ? g : X.COMP[g], k = have(u), nb = X.COMP[t]; if(k === 2 && nb === 'T') nb = 'U';
        var p = at(u, side * x), m = at(u, side * (x - V.h * 0.5)), q = at(u, side * (x - V.h)); c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(m[0], m[1]); c.strokeStyle = BASE[t]; c.stroke(); if(k){ c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(q[0], q[1]); c.strokeStyle = BASE[nb]; c.stroke(); }
        if(big){ var a = at(u, side * (x - V.h * 0.32)), b = at(u, side * (x - V.h * 0.7)); txt(c, a[0], a[1] + 0.5, t, { s: Math.min(13, V.k * 0.95), w: 900, fg: '#22323F' }); if(k) txt(c, b[0], b[1] + 0.5, nb, { s: Math.min(13, V.k * 0.95), w: 900, fg: '#22323F' }); }
      }
    }

    /* ================================================================ proteins. back and front halves, so the DNA runs through them */
    var POL = [[-36, -18], [-30, -40], [-4, -48], [20, -42], [30, -20], [27, 6], [12, 20], [-14, 21], [-34, 10]], THUMB = [[-36, -16], [-31, -36], [-16, -42], [-9, -24], [-12, -4], [-10, 14], [-24, 18], [-35, 6]];
    var BLOB = [[-22, -6], [-14, -20], [6, -22], [21, -10], [20, 8], [6, 19], [-13, 17]], CLAW = [[-20, 4], [-16, -16], [4, -21], [20, -10], [19, 3], [8, -5], [-4, -5], [-9, 5], [2, 11], [15, 9], [17, 17], [0, 23], [-15, 18]];
    function pol(c, u, side, dir, col, o){ // o: lift away from the DNA, alpha
      fade(c, o.a, function(){ if(o.front) body(c, u, old(u, side) + side * o.lift, side, dir, scale(THUMB, G.z), col, { flat: true }); else body(c, u, old(u, side) + side * o.lift, side, dir, scale(POL, G.z), col); });
    }
    function helicase(c, u, side, f, front, a, lift){ // six parts round one old strand, turning as the fork moves
      fade(c, a, function(){ var R = 21 * G.z, v = old(u, side) + side * (lift || 0), b = at(u, v), i, l = []; for(i = 0; i < 6; i++){ var t = f + i * PI / 3; l.push([Math.sin(t), Math.cos(t)]); } l.filter(function(q){ return front ? q[0] >= 0 : q[0] < 0; }).sort(function(p, q){ return p[0] - q[0]; }).forEach(function(q){ var p = off(b, 11 * G.z * q[0], R * q[1] * side); ball(c, p[0] + 1.5, p[1] + 3, 11.5 * G.z, [P.sh, P.sh, 'rgba(0,0,0,0)']); ball(c, p[0], p[1], 11.5 * G.z, COL.helicase); }); });
    }

    /* ================================================================ labels: names in lanes beside the DNA, slid apart so none touch */
    var labs = {}, hits = [], names = [], beads = [];
    function name(id, t, u, v, o){ o = o || {}; names.push({ id: id, t: t, p: at(u, v), side: (o.side || (v < 0 ? -1 : 1)) * V.sv, col: o.col, bad: o.bad, pri: o.pri || 1, prot: o.prot, inn: !!o.inn }); }
    function drawNames(c, dt){
      var fs = G.ver ? 12 : G.sm ? 13 : 14.5, h = G.ver ? 21 : 27, ver = G.ver; hits = hits.filter(function(x){ return x.keep; });
      [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(function(ln){
        var sd = ln[0], inn = !!ln[1] && !ver, l = names.filter(function(n){ return n.side === sd && (ver ? !ln[1] : n.inn === !!ln[1]); }), lim = ver ? [G.a0 - 4, G.a0 + G.L + 10] : [10, G.W - 10], fx = at(V.f, 0)[0], gap = 5; if(inn){ if(V.sx > 0) lim[1] = Math.max(fx - 84, 330); else lim[0] = Math.min(fx + 84, G.W - 330); }
        l.forEach(function(n){ n.w = textW(n.t, fs) + (ver ? 14 : 20); n.len = (ver ? h : n.w) + gap; n.c = ver ? n.p[1] : n.p[0]; });
        l.sort(function(a, b){ return b.pri - a.pri; }); var sum = 0, room = lim[1] - lim[0]; l = l.filter(function(n){ sum += n.len; return sum < room; }); spread(l, lim);
        l.forEach(function(n){
          var d = V.S + (ver ? 15 : 32) + (inn || sd * V.sv < 0 ? 0 : V.out), y, m = labs[n.id]; if(ver){ y = G.mid - sd * (d + n.w / 2); y = clamp(y, n.w / 2 + 3, G.W - n.w / 2 - (G.q ? 3 : 46)); } else y = G.mid + sd * (inn ? Math.max(V.S - V.h - 50, 16) : d + h / 2);
          var tx = ver ? y : n.x, ty = ver ? n.x : y; if(!m || K.reduced() || !dt || m.sd !== sd) m = labs[n.id] = { x: tx, y: ty, sd: sd }; else { var k = 1 - Math.exp(-dt * 14); m.x = mix(m.x, tx, k); m.y = mix(m.y, ty, k); } m.on = true;
          var ex = ver ? m.x + (G.mid > m.x ? 1 : -1) * n.w / 2 : clamp(n.p[0], m.x - n.w / 2 + 14, m.x + n.w / 2 - 14), ey = ver ? m.y : m.y - sd * (inn ? -1 : 1) * h / 2; if(Math.hypot(ex - n.p[0], ey - n.p[1]) > 7){ c.beginPath(); c.moveTo(ex, ey); c.lineTo(n.p[0], n.p[1]); c.lineWidth = 1.6; c.strokeStyle = n.bad ? P.bad : P.pillS; c.stroke(); c.beginPath(); c.arc(n.p[0], n.p[1], 2.4, 0, 7); c.fillStyle = n.bad ? P.bad : P.pillS; c.fill(); }
          m.n = n; if(n.prot) hits.push({ id: n.prot, b: [m.x - n.w / 2, m.y - h / 2, m.x + n.w / 2, m.y + h / 2] });
        });
        l.forEach(function(n){ var m = labs[n.id]; rr(c, m.x - n.w / 2, m.y - h / 2, n.w, h, h / 2); c.fillStyle = n.bad ? '#B3261E' : P.pill; c.fill(); c.lineWidth = 2; c.strokeStyle = n.bad ? '#fff' : n.col ? n.col[1] : P.pillS; c.stroke(); txt(c, m.x, m.y + 0.5, n.t, { s: fs, w: 900, fg: n.bad ? '#fff' : P.lab }); });
      });
      Object.keys(labs).forEach(function(k){ if(!labs[k].on) delete labs[k]; else labs[k].on = false; });
    }
    // each name as near its own place as the others allow: neighbors that would touch share the shift
    function spread(l, lim){
      l.sort(function(a, b){ return a.c - b.c || (a.id < b.id ? -1 : 1); }); var g = []; function fit(q){ var x = 0; q.pos = clamp(q.want / q.n.length, lim[0] + q.len / 2, lim[1] - q.len / 2); q.n.forEach(function(n){ n.x = q.pos - q.len / 2 + x + n.len / 2; x += n.len; }); }
      l.forEach(function(n){ var q = { n: [n], len: n.len, want: n.c }; fit(q); while(g.length && g[g.length - 1].pos + g[g.length - 1].len / 2 > q.pos - q.len / 2){ var p = g.pop(); q = { n: p.n.concat(q.n), len: p.len + q.len, want: 0 }; var x = 0, L = q.len; q.n.forEach(function(m){ q.want += m.c - (x + m.len / 2 - L / 2); x += m.len; }); fit(q); } g.push(q); });
    }
    function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); }
    var TW = {}; function textW(t, fs){ var k = fs + font + t; if(TW[k] == null){ cx.font = '900 ' + fs + 'px ' + font; TW[k] = cx.measureText(t).width; } return TW[k]; }
    function tag(c, u, v, t, col){ var p = at(u, v), r = G.sm ? 9.5 : 12; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fillStyle = P.pill; c.fill(); c.lineWidth = 1.8; c.strokeStyle = col ? col[1] : P.pillS; c.stroke(); txt(c, p[0] + 0.5, p[1] + 0.5, t, { s: G.sm ? 11 : 13.5, w: 900 }); }

    /* ================================================================ the fork */
    // how far the names below move down for what hangs there, as far as the rail allows
    function hang(want, clear){ return G.q ? want : clamp(G.rail - clear - 59 - G.mid - G.S, 0, want); }
    function goneOf(st, id){ return st.broken && st.out === id ? clamp((st.t - st.at) / 380, 0, 1) : 0; }
    function drawFork(c, dt, still){
      var fig = S.fig, st = X.state(A.t, outId(), outAt()), full = !fig || !fig.plain || S.q && S.q.done && fig.show !== false, prot = !fig || !fig.plain && !fig.bareOnly || S.q && S.q.done && !fig.out && !fig.bareOnly;
      V.U = Q.U; V.k = G.L / Q.U; V.f = st.f; V.open = 0; V.w = G.w; V.S = G.S; V.h = G.h; V.a = G.a; V.tw = clamp(st.turns / 67, 0, 1); V.out = st.fold * (G.ver ? 12 : hang(24, 14)); var k = V.k, wd = G.sm ? 5 : 7, f = st.f, nk = (G.sm ? 2.6 : 3.6) / k, pw = c0(st), bareOnly = fig && fig.bareOnly;
      var newest = st.frags[st.frags.length - 1], c2 = st.cycle, tip = st.lead.tip, gone = function(id){ return goneOf(st, id); };
      // how far a protein that has stopped has floated off
      function lift(id){ return gone(id) * 58 * G.z; } function al(id){ return prot ? 1 - gone(id) : 0; }
      var lagU = c2.lag.x, lagOn = lagU > -60, clampOff = st.broken && st.out === 'clamp' ? 15 + 13 * Math.sin((A.t - st.at) / 45) : 0, hop = c2.lag.hop * 34 * G.z + clampOff;
      var hu = f - 31 * G.z / k, room = (Q.U - f) * k, tu = f + Math.min((G.ver ? 62 : 108) * (1 - 0.3 * V.tw), room * 0.62) / k, topoA = clamp((room - 34) / 24, 0, 1), rest = 1 - (c2.lag.rest || 0);
      // behind the DNA
      if(prot){
        fade(c, al('topo') * topoA, function(){ body(c, tu, -lift('topo'), -1, 1, scale(BLOB, 1.15 * G.z), COL.topo); });
        helicase(c, hu, 1, f * 0.007, false, al('helicase'), lift('helicase'));
        if(tip > 0){ ring(cFade(c, al('clamp')), tip - 46 * G.z / k, nu(tip - 46 * G.z / k, -1) - V.h / 2 - lift('clamp'), 6 * G.z, V.h / 2 + 12 * G.z, 7 * G.z, COL.clamp, false); c.globalAlpha = 1; pol(c, tip, -1, 1, COL.pol3, { a: al('pol3'), lift: lift('pol3') + clampOff }); }
        if(lagOn){ ring(cFade(c, al('clamp') * rest), lagU + 46 * G.z / k, nu(lagU + 46 * G.z / k, 1) + V.h / 2 + hop + lift('clamp'), 6 * G.z, V.h / 2 + 12 * G.z, 7 * G.z, COL.clamp, false); c.globalAlpha = 1; pol(c, lagU, 1, -1, COL.pol3, { a: al('pol3') * rest * (c2.lag.hop ? 0.92 : 1), lift: hop + lift('pol3') }); }
        if(c2.pol1) fade(c, al('pol1'), function(){ var sd = c2.pol1.lead ? -1 : 1; body(c, c2.pol1.x, nu(c2.pol1.x, sd) + sd * 5, sd, -sd, scale(BLOB, 1.12 * G.z), COL.pol1); });
        if(c2.ligase) fade(c, al('ligase') * clamp(c2.ligase.on * 5, 0, 1), function(){ var sd = c2.ligase.lead ? -1 : 1; body(c, c2.ligase.x, nu(c2.ligase.x, sd), sd, 1, scale(CLAW, G.z), COL.ligase); });
      }
      helix(c, f, V.U);
      // the old strands behind the fork, with their bases
      var bare = st.bare, has = function(u){ if(bareOnly) return 0; for(var i = 0; i < st.frags.length; i++){ var q = st.frags[i], lo = q.laid < 1 ? q.x - Q.P * q.laid : q.tip; if(u <= q.x && u >= lo){ return u > q.x - Q.P && u < q.x - Q.P + q.rna ? 2 : 1; } } return 0; };
      var hasL = function(u){ return bareOnly || u > tip ? 0 : u < Q.P && u > Q.P * st.first.swap ? 2 : 1; };
      rungs(c, -1, 0, f - 6 / k, hasL); if(!st.fold) rungs(c, 1, 0, f - 6 / k, has); else rungs(c, 1, 0, f - 6 / k, function(u){ return has(u); });
      tube(c, line(function(u){ return old(u, -1); }, 0, f), wd, COL.old);
      if(st.fold) folded(c, st, wd); else tube(c, line(function(u){ return old(u, 1); }, 0, f), wd, COL.old);
      if(!bareOnly){
        // the leading strand
        if(tip > 0){ var r0 = Q.P * st.first.swap; if(r0 < Q.P) tube(c, line(function(u){ return nu(u, -1); }, r0, Q.P), wd, COL.rna, 'butt'); if(r0 > 4) tube(c, line(function(u){ return nu(u, -1); }, 0, r0 - (st.first.sealed ? 0 : nk)), wd, COL.lead, 'butt'); var ls = line(function(u){ return nu(u, -1); }, Q.P - (st.first.sealed ? 1 : 0), tip); tube(c, ls, wd, COL.lead, 'butt'); arrow(c, ls[ls.length - 1], ls[ls.length - 2], wd, COL.lead); }
        // the pieces, oldest first
        st.frags.forEach(function(q){
          var jn = st.joins.filter(function(j){ return j.k === q.k - 1; })[0], own = st.joins.filter(function(j){ return j.k === q.k; })[0], sealed = own && own.sealed, dna0 = q.x - Q.P, end = q.done ? jn.at : q.tip; if(q.laid < 1){ tube(c, line(function(u){ return nu(u, 1); }, q.x, q.x - Q.P * q.laid), wd, COL.rna, 'butt'); return; }
          var gapL = q.done && !jn.sealed ? nk : 0, d = line(function(u){ return nu(u, 1); }, dna0 + (sealed ? 2 : 0), Math.max(end + gapL, 0)); tube(c, d, wd, COL.lag, 'butt'); if(q.rna > 1) tube(c, line(function(u){ return nu(u, 1); }, q.x - nk * (own ? 0.4 : 0), q.x - Q.P), wd, COL.rna, 'butt');
          if(own && own.swap > 0 && own.swap < 1) tube(c, line(function(u){ return nu(u, 1); }, q.x + 4, own.at), wd, COL.lag, 'butt');
          if(!q.done && end > 0) arrow(c, d[d.length - 1], d[d.length - 2], wd, COL.lag);
        });
        // open breaks
        st.joins.forEach(function(j){ if(!j.sealed){ var p = at(j.at, nu(j.at, 1)), a = off(p, 0, wd), b = off(p, 0, -wd); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = G.sm ? 3 : 4; c.lineCap = 'butt'; c.strokeStyle = P.b0; c.stroke(); } });
      }
      // single-strand binding protein, bead by bead on fixed places
      if(prot || full && !bareOnly && prot){
        beads = []; var sp = (G.sm ? 13 : 21) / k, sa = al('ssb'); if(sa > 0.01) bare.concat([[Math.max(tip + 40 / k * G.z, 0), f - 60 * G.z / k, -1]]).forEach(function(b){ var sd = b[2] || 1; for(var i = Math.ceil((b[0] + sp * 0.35) / sp); i * sp < Math.min(b[1], f - 58 * G.z / k); i++){ var u = i * sp; if(u < 0) continue; if(sd > 0 && (Math.abs(u - pw) * k < 17 * G.z || lagOn && c2.lag.on && al('pol3') > 0.5 && Math.abs(u - lagU) * k < 34 * G.z)) continue; if(sd > 0) beads.push(u); var w = K.reduced() ? 0 : Math.sin(clock * 2.1 + i * 1.7) * 1.1, age2 = clamp((f - 58 * G.z / k - u) / 60, 0, 1), p = at(u, old(u, sd) + w - sd * V.h * 0.16 + sd * lift('ssb') * (0.6 + rnd(i, 2))); fade(c, sa * age2, function(){ ball(c, p[0], p[1], (G.sm ? 6.4 : 10.5), COL.ssb); }); } });
      }
      if(prot){
        fade(c, al('primase'), function(){ body(c, pw, nu(pw, 1) + 6 * G.z + lift('primase'), 1, -1, scale(BLOB, 0.82 * G.z), COL.primase); });
        helicase(c, hu, 1, f * 0.007, true, al('helicase'), lift('helicase'));
        fade(c, al('topo') * topoA, function(){ body(c, tu, -lift('topo'), -1, 1, scale([[-24, -20], [-10, -29], [8, -28], [24, -17], [18, -9], [0, -13], [-17, -9]], G.z), COL.topo, { flat: true }); });
        if(tip > 0){ ring(cFade(c, al('clamp')), tip - 46 * G.z / k, nu(tip - 46 * G.z / k, -1) - V.h / 2 - lift('clamp'), 6 * G.z, V.h / 2 + 12 * G.z, 7 * G.z, COL.clamp, true); c.globalAlpha = 1; pol(c, tip, -1, 1, COL.pol3, { a: al('pol3') * 0.9, lift: lift('pol3') + clampOff, front: true }); feed(c, tip, -1, 1, st); }
        if(lagOn){ ring(cFade(c, al('clamp') * rest), lagU + 46 * G.z / k, nu(lagU + 46 * G.z / k, 1) + V.h / 2 + hop + lift('clamp'), 6 * G.z, V.h / 2 + 12 * G.z, 7 * G.z, COL.clamp, true); c.globalAlpha = 1; pol(c, lagU, 1, -1, COL.pol3, { a: al('pol3') * 0.9 * rest, lift: hop + lift('pol3'), front: true }); if(c2.lag.on) feed(c, lagU, 1, -1, st); }
      }
      // 5' and 3' ends
      var ends = !fig || full || bareOnly || fig.ends; if(ends){ var o2 = G.sm ? 13 : 17, e0 = 2 / k; tag(c, e0, -V.S, '3′'); tag(c, e0, V.S, '5′'); if(V.U - f > 260){ tag(c, V.U - e0, -o2, '5′'); tag(c, V.U - e0, o2, '3′'); } if(!bareOnly && !mk.length){ if(tip > 700) tag(c, tip + 16 / k * G.z, nu(tip, -1) + o2 * 1.35, '3′', COL.lead); if(newest && newest.laid >= 1){ tag(c, newest.x + (G.ver ? 4 : 15) / k, nu(newest.x, 1) - o2 * 1.25, '5′', COL.rna); if(newest.tip > 60 && !st.joins.some(function(j){ return j.k === newest.k - 1 && j.sealed; })) tag(c, newest.tip - (G.ver ? 6 : 8) / k, nu(newest.tip, 1) - o2 * 1.25, '3′', COL.lag); } } }
      // names
      names = []; hits = []; if(full && !fig || fig && S.q && S.q.done || fig && fig.names) nameFork(st, { topoA: topoA, rest: rest, pw: pw, hu: hu, tu: tu, lagU: lagU, hop: hop, tip: tip, prot: prot, al: al });
      drawNames(c, still ? 0 : dt);
      if(prot && !S.q) [[hu, old(hu, 1), 'helicase', 26], [tu, 0, 'topo', 26], [tip, -V.S + V.h / 2, 'pol3', 30], [lagU, V.S, 'pol3', 30], [pw, nu(pw, 1), 'primase', 16]].forEach(function(z){ var p = at(z[0], z[1]), r = z[3] * G.z; hits.push({ id: z[2], b: [p[0] - r, p[1] - r, p[0] + r, p[1] + r] }); });
      if(fig && fig.flag) flag(c, A.t, 'healthy fork'); else if(!S.q && tab === 'out' && st.broken && st.t - st.f > 330) flag(c, A.t, 'healthy fork');
      if(bareOnly || fig && fig.plain) way(c, st);
      return st;
    }
    // primase rides beside the helicase and steps to the place where it lays a primer
    function c0(st){ var p = st.cycle.primase, wait = st.f - 80 * G.z / V.k; if(p.on) return p.x; var q = st.frags[st.frags.length - 1], a = q ? clamp((st.t - q.start - Q.LAY - 60) / 260, 0, 1) : 1; return q ? mix(q.x - Q.P * 0.6, wait, smooth(a)) : wait; }
    function cFade(c, a){ c.globalAlpha = a; return c; }
    function way(c, st){ // which way the fork moves
      var u = Math.min(st.f + 90 / V.k * G.z, Q.U - 60 / V.k), v = -(V.a + (G.ver ? 26 : 34)), p = at(u, v), q = off(p, 46, 0); tube(c, [p, q], 4, COL.old); arrow(c, q, p, 5.5, COL.old);
    }
    function flag(c, u, t){ var a = at(u, -V.S * 0.62), b = at(u, V.S * 0.62), ver = G.ver; c.save(); c.setLineDash([5, 6]); c.lineWidth = 2.5; c.strokeStyle = P.bad; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.restore(); var fs = G.sm ? 12 : 14, w = textW(t, fs) + 16, p = ver ? [Math.max(Math.min(a[0], b[0]) - w / 2 - 5, w / 2 + 4), a[1]] : [clamp(a[0], w / 2 + 6, G.W - w / 2 - 6), Math.min(a[1], b[1]) - 13]; rr(c, p[0] - w / 2, p[1] - 11, w, 22, 11); c.fillStyle = P.pill; c.fill(); c.lineWidth = 1.6; c.strokeStyle = P.bad; c.stroke(); txt(c, p[0], p[1] + 0.5, t, { s: fs, w: 900, fg: P.bad }); }
    // the next nucleotide on its way into polymerase, only while the strand grows
    function feed(c, u, side, dir, st){ if(!moving || K.reduced() || st.broken && /pol3|clamp|helicase|ssb|topo/.test(st.out) && st.t > st.at + 500) return; var q = (A.t / 90) % 1, b = at(u, nu(u, side) + side * V.h * 0.1), p = off(b, dir * (24 - 18 * q) * G.z, -side * (30 - 30 * q) * G.z); nucleotide(c, p[0], p[1], (G.sm ? 5 : 7), 'ACGT'[Math.floor(A.t / 90) & 3], 1); }
    function nucleotide(c, x, y, r, b, a){ c.save(); c.globalAlpha *= a; c.lineWidth = 1.4; c.strokeStyle = '#6C8193'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - r * 2.9, y - r * 1.0); c.stroke(); for(var i = 0; i < 3; i++){ c.beginPath(); c.arc(x - r * (1.2 + i * 0.88), y - r * (0.42 + i * 0.3), r * 0.44, 0, 7); c.fillStyle = '#F0B429'; c.fill(); } c.beginPath(); for(i = 0; i < 5; i++){ var t = -PI / 2 + i * 2 * PI / 5; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, y + Math.sin(t) * r); } c.closePath(); c.fillStyle = BASE[b]; c.fill(); c.strokeStyle = 'rgba(60,80,95,.65)'; c.stroke(); c.restore(); }
    // without binding protein, the bare template folds back on itself
    function folded(c, st, wd){
      var pts = [], ks = [], i, k = V.k, big = G.ver ? 26 : Math.min(46, (16 + hang(24, 14)) / 0.72), need = (G.ver ? 34 : 62) / k; st.bare.forEach(function(b){ var lo = Math.max(b[0], 0), hi = b[1] - 50 / k * G.z, n = Math.floor((hi - lo) / need); for(i = 0; i < n; i++) ks.push(lo + (hi - lo) * (i + 0.5) / n); });
      var u = 0, f = st.f, H = big * st.fold; function add(u2){ line(function(x){ return old(x, 1); }, u, u2).forEach(function(p){ pts.push(p); }); u = u2; }
      ks.forEach(function(m){ var g = (G.ver ? 4.5 : 6.5) / k; add(m - g); var b = at(m, old(m, 1)), w = G.ver ? 4.5 : 6.5, j; if(H > 3){ pts.push(off(b, -w, H * 0.62)); for(j = 0; j <= 8; j++){ var a = PI - PI * j / 8 * 1; pts.push(off(b, Math.cos(a) * w * 1.7, H * 0.72 + Math.sin(a) * w * 1.9)); } pts.push(off(b, w, H * 0.62)); for(j = 1; j < 6; j++){ var y = H * 0.62 * j / 6, p = off(b, -w, y), q = off(b, w, y); c.lineWidth = 2.6; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.strokeStyle = BASE[letters[j & 3]]; c.stroke(); } } u = m + g; }); add(f); tube(c, pts, wd, COL.old);
    }
    function nameFork(st, o){
      var k = V.k, c2 = st.cycle, ver = G.ver, f = st.f, al = o.al, sh = ver || G.W < 900, n = st.frags.length, q = st.frags[n - 1], br = st.broken ? st.out : null;
      function pr(id, t, u, v, side, pri){ if(o.prot && al(id) > 0.6 && !(cue.active() && G.H < 480 && !ver && /ssb|primase/.test(id))) name(id + (side || ''), t, u, v, { col: COL[id], prot: id, side: side, pri: pri || 2 }); }
      if(o.tip > 900) name('lead', 'Leading strand', o.tip * 0.4, nu(o.tip * 0.4, -1), { col: COL.lead, pri: 6, inn: true }); if(q) name('lag', 'Lagging strand', clamp(st.frags[0].x - 420, 240, 700), nu(500, 1), { col: COL.lag, pri: 6, inn: true });
      pr('pol3', sh ? 'Polymerase III' : 'DNA polymerase III', o.tip, old(o.tip, -1) - 8, -1, 4); pr('clamp', sh ? 'Clamp' : 'Sliding clamp', o.tip - 46 * G.z / k, old(o.tip - 46 * G.z / k, -1) - 12 * G.z, -1, 2); if(!(ver && cue.active()) && o.topoA > 0.6) pr('topo', 'Topoisomerase', o.tu, -20 * G.z, -1, 3);
      pr('helicase', 'Helicase', o.hu, old(o.hu, 1) + 26 * G.z, 1, 5); pr('primase', 'Primase', o.pw, nu(o.pw, 1) + 14 * G.z, 1, c2.primase.on ? 5 : 3); if(o.lagU > 60 && o.rest > 0.5) pr('pol3', sh ? 'Polymerase III' : 'DNA polymerase III', o.lagU, V.S + o.hop + 12 * G.z, 1, 4);
      if(c2.pol1) pr('pol1', sh ? 'Polymerase I' : 'DNA polymerase I', c2.pol1.x, (c2.pol1.lead ? -1 : 1) * V.S, 0, 4); if(c2.ligase && c2.ligase.on > 0.15) pr('ligase', 'Ligase', c2.ligase.x, (c2.ligase.lead ? -1 : 1) * V.S, 0, 4);
      if(beads.length > 1 && al('ssb') > 0.6){ var bu = beads[beads.length >> 1]; pr('ssb', sh ? 'Binding protein' : 'Single-strand binding protein', bu, V.S + 6, 1, 2); }
      if(q && q.laid >= 1 && q.rna > 30 && !(br === 'pol1')) name('rna', 'RNA primer', q.x - 80, nu(q.x - 80, 1) + 3, { col: COL.rna, pri: 5, side: 1, inn: true });
      // what goes wrong
      if(br && st.t - st.at > 420){ var J = st.joins, B = { helicase: ['The fork does not move', f - 20 / k, old(f, -1), -1], topo: ['Twist piles up: ' + Math.round(st.turns) + ' turns', f + 170 / k * G.z, -V.a - 8, -1], ssb: ['Bare DNA has folded', st.bare[0] ? mix(st.bare[0][0], st.bare[0][1], 0.45) : 0, V.S + 26, 1], primase: ['No new pieces', mix(900, f, 0.5), V.S, 1], pol3: ['Both strands stopped', o.tip, -V.S + V.h, -1], clamp: ['Polymerase falls off', o.tip, -V.S, -1], pol1: J.length ? ['RNA still there', J[J.length - 1].x - 80, V.S - V.h, 1] : null, ligase: J.filter(function(j){ return j.open; }).length ? ['Break stays open', J.filter(function(j){ return j.open; }).pop().at, V.S - V.h, 1] : null }[br]; if(B) name('bad', B[0], B[1], B[2], { bad: true, pri: 9, side: B[3] }); }
    }

    /* ================================================================ the end of a chromosome, letter by letter */
    function drawEnd(c, dt, still){
      var fig = S.fig, o = X.endState(A.s, S.q ? !!(fig && fig.telo) : EX.end.telo), plain = fig && fig.plain && !(S.q && S.q.done), prot = !plain; V.U = Q.EU; V.k = G.L / Q.EU; V.f = o.f; V.open = smooth(o.off); V.w = G.w; V.S = G.S; V.h = G.ver ? G.h * 1.35 : clamp(G.S * 0.4, 30, 40); V.a = G.a; V.tw = 0; V.out = o.te ? o.te.a * (G.ver ? 14 : hang(22, 21)) : 0;
      var k = V.k, wd = G.sm ? 5 : 7, f = o.f, E = Q.E, tip = o.leadTip, L = o.last, hs = 1 - o.off, hu = f - 40 * G.z / k;
      // in our cells the helicase rides the leading template
      if(prot && hs > 0) helicase(c, hu + o.off * 14, -1, A.s * 0.5, false, hs, 30 * o.off);
      var up = o.fill && o.fill.rnaLaid > 0 && o.fill.tip > E - Q.RP ? o.fill.tip : L.laid >= 1 && L.tip > Q.X0 && L.tip < E - Q.RP ? L.tip : null;
      if(prot && tip > 1 && A.s < 34) pol(c, tip, -1, 1, COL.pol3, { a: hs, lift: 40 * o.off }); if(prot && up != null) pol(c, up, 1, -1, COL.pol3, { a: 1, lift: 0 });
      if(o.te && prot) telom(c, o, false);
      if(f < E) helix(c, f, E);
      rungs(c, -1, 0, Math.min(f, E) - (f < E ? 1.2 : 0), function(u){ return u < tip ? 1 : 0; });
      var hasG = function(u){ if(o.fill && u > E - Q.RP){ var e2 = E + Q.ADD; if(o.fill.rnaLaid > 0 && u > e2 - Q.RP) return u < e2 - Q.RP + Q.RP * Math.min(o.fill.rnaLaid, o.fill.rna / Q.RP) ? 2 : 0; return o.fill.rnaLaid >= 1 && u > o.fill.tip && u < e2 - Q.RP ? 1 : 0; } if(u > E - Q.RP) return u < E && L.laid > 0 && u > E - Q.RP * L.laid && u < E - Q.RP + L.rna ? 2 : 0; if(L.laid >= 1 && u > L.tip && u > Q.X0) return 1; if(u < Q.X0 && o.prev.laid) return u > 12 && u < 12 + o.prev.rna ? 2 : 1; return 0; };
      rungs(c, 1, 0, (f < E ? f - 1.2 : o.end), hasG);
      tube(c, line(function(u){ return old(u, -1); }, 0, f), wd, COL.old); tube(c, line(function(u){ return old(u, 1); }, 0, Math.min(f, E)), wd, COL.old, o.end > E ? 'butt' : 'round'); if(o.end > E) tube(c, line(function(u){ return old(u, 1); }, E, o.end), wd, COL.te, 'butt');
      var N = function(sd){ return function(u){ return nu(u, sd); }; }, d;
      if(tip > 0.6){ d = line(N(-1), 0, tip); tube(c, d, wd, COL.lead, 'butt'); if(tip < E) arrow(c, d[d.length - 1], d[d.length - 2], wd, COL.lead); }
      if(o.prev.laid){ var pd = 12; tube(c, line(N(1), 0, pd), wd, COL.lag, 'butt'); if(o.prev.rna > 0.2) tube(c, line(N(1), pd, pd + o.prev.rna), wd, COL.rna, 'butt'); }
      if(L.laid > 0){ if(L.rna > 0.2) tube(c, line(N(1), L.laid < 1 ? E - Q.RP * L.laid : E - Q.RP, L.laid < 1 ? E : E - Q.RP + L.rna), wd, COL.rna, 'butt'); if(L.laid >= 1 && L.tip < E - Q.RP - 0.1){ var to = L.tip <= Q.X0 ? 12 + o.prev.rna + (o.prev.sealed ? 0 : 0.35) : L.tip; d = line(N(1), E - Q.RP, to); tube(c, d, wd, COL.lag, 'butt'); if(L.tip > Q.X0) arrow(c, d[d.length - 1], d[d.length - 2], wd, COL.lag); } }
      if(o.fill && o.fill.rnaLaid > 0){ var e2 = E + Q.ADD, F2 = o.fill; if(F2.rna > 0.2) tube(c, line(N(1), F2.rnaLaid < 1 ? e2 - Q.RP * F2.rnaLaid : e2 - Q.RP, F2.rnaLaid < 1 ? e2 : e2 - Q.RP + F2.rna), wd, COL.rna, 'butt'); if(F2.tip < e2 - Q.RP - 0.1){ d = line(N(1), e2 - Q.RP, F2.tip + (F2.sealed ? 0 : 0.35)); tube(c, d, wd, COL.lag, 'butt'); if(F2.tip > E - Q.RP + 0.1) arrow(c, d[d.length - 1], d[d.length - 2], wd, COL.lag); } }
      if(prot && hs > 0) helicase(c, hu + o.off * 14, -1, A.s * 0.5, true, hs, 30 * o.off);
      if(prot && tip > 1 && A.s < 34) pol(c, tip, -1, 1, COL.pol3, { a: 0.9 * hs, lift: 40 * o.off, front: true }); if(prot && up != null) pol(c, up, 1, -1, COL.pol3, { a: 0.9, lift: 0, front: true });
      if(o.te && prot) telom(c, o, true);
      // the gap: nothing to build on
      var gapNow = o.gap && o.end <= E && !(o.fill && o.fill.rnaLaid > 0) && !(o.te && o.te.a > 0.3); if(gapNow && !plain){ var a = at(E - Q.RP + 0.4, nu(E, 1)), b = at(E, nu(E, 1)); c.save(); c.setLineDash([5, 5]); c.lineWidth = wd * 0.7; c.lineCap = 'butt'; c.strokeStyle = P.bad; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.restore(); }
      if(!plain){ var g = 13 / k; tag(c, -8 / k, -V.S, '3′'); tag(c, -8 / k, V.S, '5′'); if(f < E){ tag(c, E + g, -14, '5′'); tag(c, E + g, 14, '3′'); } else { tag(c, E + g, -V.S, '5′'); tag(c, o.end + g, V.S, '3′'); if(tip >= E) tag(c, E + g, nu(E, -1) + (G.ver ? 0 : 4), '3′', COL.lead); if(L.laid >= 1) tag(c, o.lagEnd + g, nu(E, 1) - (G.ver ? 0 : 4), '5′', L.rna > 0.2 || o.fill && o.fill.rna > 0.2 && o.fill.rnaLaid ? COL.rna : COL.lag); } }
      names = []; hits = []; if(!plain){
        if(tip > 14) name('lead', 'Leading copy', 8, nu(8, -1), { col: COL.lead, pri: 6, inn: true }); name('lag', 'Lagging copy', 7, nu(7, 1), { col: COL.lag, pri: 6, inn: true });
        if(hs > 0.6) name('hel', 'Helicase', hu, old(hu, -1) - 26 * G.z, { col: COL.helicase, pri: 5 }); if(A.s < 31 && tip > 1) name('pol', 'DNA polymerase', tip, -V.S, { col: COL.pol3, pri: 4 }); if(up != null) name('pol2', 'DNA polymerase', up, V.S + 10, { col: COL.pol3, pri: 4 });
        if(L.laid >= 1 && L.rna > 3) name('rna', 'Last primer', E - 6, nu(E - 6, 1), { col: COL.rna, pri: 7, inn: true }); if(gapNow) name('bad', G.ver ? '12 letters short' : 'Nothing behind it: 12 letters short', E - 6, nu(E - 6, 1), { bad: true, pri: 9, inn: true });
        if(o.te && o.te.a > 0.5) name('te', 'Telomerase', o.te.at + 2, V.S + 22 * G.z, { col: COL.te, pri: 8 }); if(o.end > E + 5) name('rep', G.ver ? '+ GGTTAG' : 'New repeats: GGTTAG', (E + o.end) / 2, V.S + 3, { col: COL.te, pri: 7 }); if(o.fill && o.fill.rnaLaid >= 1 && o.fill.rna > 3) name('rna2', 'New primer', E + Q.ADD - 6, nu(E, 1), { col: COL.rna, pri: 7, inn: true });
      }
      drawNames(c, still ? 0 : dt);
    }
    var TB = [[-46, 4], [-40, 30], [-14, 42], [20, 40], [44, 24], [46, -8], [38, -40], [14, -54], [-16, -52], [-40, -34]], TF = [[-44, 8], [-38, 30], [-14, 42], [20, 40], [44, 24], [42, 8], [16, 12], [-14, 12]];
    function telom(c, o, front){ // a protein with a strip of RNA in it: the RNA pairs with the last letters, and the rest is copied
      var t = o.te, u = t.at + 3, lift = (1 - t.a) * 60, sc = G.ver ? 0.62 : clamp(V.k / 11.5, 0.85, 1.15); fade(c, t.a, function(){
        if(!front){ body(c, u, old(Q.E, 1) + lift, 1, 1, scale(TB, sc), COL.te); return; }
        body(c, u, old(Q.E, 1) + lift, 1, 1, scale(TF, sc), COL.te, { flat: true });
        var r = 'CAAUCCCAAUC' /* 3' to 5'; Feng 1995, Science 269:1236: 5'-CUAACCCUAAC */, x = V.S - V.h + lift; tube(c, line(function(){ return x; }, t.at, t.at + 11), G.sm ? 4 : 6, COL.rna, 'butt'); for(var i = 0; i < 11; i++){ var a = at(t.at + i + 0.5, x), b = at(t.at + i + 0.5, x + V.h * 0.5); c.lineWidth = Math.max(3, V.k * 0.62); c.lineCap = 'butt'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = BASE[r[i]]; c.stroke(); if(V.k >= 9.5){ var m = at(t.at + i + 0.5, x + V.h * 0.3); txt(c, m[0], m[1] + 0.5, r[i], { s: Math.min(13, V.k * 0.95), w: 900, fg: '#22323F' }); } }
      });
    }

    /* ================================================================ strands of letters, for the base problems */
    function drawSeq(c){
      var p = S.q.p, l = p.strands, done = S.q.done, n = l[0].t.length, W = G.W, H = G.H, lab = G.sm ? 0 : 120, cw = Math.min((W - 90 - lab) / n, 64), x0 = (W - lab - cw * n) / 2 + lab, wd = G.sm ? 6 : 9, bh = Math.min(H * 0.17, 56), y1 = H * 0.5 - bh - wd * 0.6 - 2, y2 = H * 0.5 + bh + wd * 0.6 + 2, rnaT = /RNA/.test(l[0].n), fs = Math.min(26, cw * 0.62);
      function row(y, dir, t, from, col, a, b, nm, isNew){ if(!t.length) return; var x = x0 + from * cw, w = t.length * cw; tube(c, [[x, y], [x + w, y]], wd, col, 'butt'); for(var i = 0; i < t.length; i++){ rr(c, x + i * cw + cw * 0.12, dir > 0 ? y + wd * 0.6 : y - wd * 0.6 - bh, cw * 0.76, bh, 5); c.fillStyle = BASE[t[i]]; c.fill(); txt(c, x + (i + 0.5) * cw, y + dir * (wd * 0.6 + bh / 2) + 1, t[i], { s: fs, w: 900, fg: '#22323F' }); } if(a) stag(x - 20, y, a); if(b) stag(x + w + 20, y, b); txt(c, G.sm ? x0 : 14, G.sm ? y - dir * (wd + 13) : y, nm, { s: G.sm ? 13 : 15, w: 900, al: 'left' }); }
      function stag(x, y, t){ c.beginPath(); c.arc(x, y, 13, 0, 7); c.fillStyle = P.pill; c.fill(); c.lineWidth = 2; c.strokeStyle = P.pillS; c.stroke(); txt(c, x + 0.5, y + 0.5, t + '′', { s: 14, w: 900 }); }
      row(y1, 1, l[0].t, 0, rnaT ? COL.rna : COL.old, l[0].a, l[0].b, G.sm ? l[0].n : l[0].n.replace('Telomerase ', ''));
      var five = l[0].a === 5; if(p.sub === 'next'){ var g = l[1], add = done ? p.key.slice(0, Math.round(p.key.length * A.fade)) : '', full = g.side === 'right' ? X.rev(add) + g.t : g.t + add, from = g.side === 'right' ? n - full.length : 0; row(y2, -1, full, from, COL.lead, g.a, g.b, g.n); }
      else if(done){ var k = Math.round(p.key.length * A.fade), t = p.key.slice(0, k); if(five) row(y2, -1, X.rev(t), n - k, p.sub === 'primer' ? COL.rna : p.sub === 'telo' ? COL.te : COL.lead, 3, 5, p.sub === 'telo' ? 'Repeat' : p.sub === 'primer' ? 'RNA primer' : 'New strand'); else row(y2, -1, t, 0, p.sub === 'primer' ? COL.rna : p.sub === 'telo' ? COL.te : COL.lead, 5, 3, p.sub === 'telo' ? 'Repeat' : p.sub === 'primer' ? 'RNA primer' : 'New strand'); }
    }

    /* ================================================================ paint */
    var A = { t: 3000, s: 8, fade: 1 }, raf = 0, last = 0, clock = 0, moving = false, seen = true, frame = 0;
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, g, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.b0); g.addColorStop(1, P.b1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for(i = 0; i < 22; i++){ var x = rnd(i, 1) * W, y = rnd(i, 2) * H, r = 14 + rnd(i, 3) * 60; g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, P.drop); g.addColorStop(1, 'rgba(255,255,255,0)'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); }
      return v;
    }
    function rail(c){
      if(S.q || !G) return; var r = range(), a = railAt(r[0]), b = railAt(r[1]), end = railAt(tab === 'end' ? Q.S1 : Q.T1); c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = P.rail; c.globalAlpha = 0.35; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(end[0], end[1]); c.stroke(); c.globalAlpha = 1; var v = railAt(tab === 'end' ? A.s : A.t); c.strokeStyle = COL.helicase[1]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(v[0], v[1]); c.stroke();
      if(tab === 'end' && !EX.end.telo){ c.beginPath(); if(G.ver){ c.moveTo(b[0] - 9, b[1] + 3); c.lineTo(b[0] + 9, b[1] + 3); } else { c.moveTo(b[0] + 3, b[1] - 9); c.lineTo(b[0] + 3, b[1] + 9); } c.lineWidth = 4; c.strokeStyle = P.rail; c.stroke(); if(!G.ver) txt(c, (b[0] + end[0]) / 2, b[1] - 15, 'only with telomerase', { s: 13, w: 800 }); }
      if(tab === 'out' && EX.out.id){ var m = railAt(Q.OUT); c.beginPath(); if(G.ver){ c.moveTo(m[0] - 11, m[1]); c.lineTo(m[0] + 11, m[1]); } else { c.moveTo(m[0], m[1] - 11); c.lineTo(m[0], m[1] + 11); } c.lineWidth = 5; c.strokeStyle = P.bad; c.stroke(); if(!G.ver) txt(c, m[0] - 10, m[1] + 16, 'stops here', { s: 13, w: 900, fg: P.bad, al: 'right' }); }
      if(tab !== 'end' && !G.ver){ // the knob belongs to the fork: a thin line joins them
        var p = at(tab === 'copy' ? A.t : A.t, 0), q = railAt(A.t); if(tab === 'copy'){ c.save(); c.setLineDash([2, 7]); c.lineWidth = 2.5; c.strokeStyle = P.pillS; c.beginPath(); c.moveTo(q[0], q[1] - 22); c.lineTo(p[0], p[1] + 34 * G.z); c.stroke(); c.restore(); } }
    }
    function drift(c){ if(S.view === 'seq') return; var n = G.sm ? 11 : 24, i; for(i = 0; i < n; i++){ var t = K.reduced() ? 0 : clock, x = (rnd(i, 6) * 1.1 + 0.02 * Math.sin(t * 0.21 + i) + t * 0.0035 * (rnd(i, 9) - 0.4)) % 1.1, y = rnd(i, 7) + 0.03 * Math.sin(t * 0.33 + i * 2.1); if(x < 0) x += 1.1; nucleotide(c, x * G.W, 40 + y * (G.H - 90), G.sm ? 4 : 6, letters[i & 3], P.nuc); } }
    function paint(dt){
      if(!G) return; if(!bg) bg = drawBg(); var c = cx, v = S.q ? S.fig.v || { sx: 1, sv: 1 } : { sx: 1, sv: 1 }; V.sx = v.sx; V.sv = v.sv; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); drift(c);
      if(S.view === 'seq') drawSeq(c); else { if(S.view === 'end') drawEnd(c, dt || 0, !dt); else drawFork(c, dt || 0, !dt); rail(c); } if(S.q) markPlace();
    }
    function kick(){ if(!raf && !document.hidden && seen){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden || !scene.isConnected) return; var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016, red = K.reduced(), busy = false; last = t; clock += dt; frame++;
      var wt = S.q ? S.fig.t : EX[tab] && tab !== 'end' ? EX[tab].t : A.t, ws = S.q ? S.fig.s : EX.end.s, t0 = A.t, s0 = A.s;
      if(wt != null){ if(red || Math.abs(wt - A.t) < 2) A.t = wt; else { A.t = mix(A.t, wt, 1 - Math.exp(-dt * 20)); busy = true; } } if(ws != null){ if(red || Math.abs(ws - A.s) < 0.03) A.s = ws; else { A.s = mix(A.s, ws, 1 - Math.exp(-dt * 20)); busy = true; } } if(A.fade < 1){ A.fade = red ? 1 : Math.min(1, A.fade + dt * 1.1); busy = true; }
      moving = A.t > t0 + 0.5 || A.s > s0 + 0.01; if(busy || moving || pl.playing() || frame % 2 === 0 || red) paint(dt);
      if((busy || !red || pl.playing()) && !document.hidden && seen) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) kick(); }).observe(scene);

    /* ---- words */
    function change(){ words(); pl.paint(); kick(); }
    function words(){
      var t; if(S.q){ var p = S.q.p; t = p.strands ? p.strands.map(function(l){ return l.n + ': ' + l.a + ' prime end, ' + l.t.split('').join(' ') + ', ' + l.b + ' prime end'; }).join('. ') : figText(p); }
      else if(tab === 'end'){ cause.set(X.chainEnd(EX.end.s, EX.end.telo)); t = 'The end of a human chromosome being copied. ' + cause.text(); }
      else { var st = X.state(EX[tab].t, outId()); cause.set(tab === 'copy' ? X.chain(st.t) : EX.out.id ? X.chainOut(EX.out.id, st.t) : [{ t: 'Every protein here has one job', role: 'o' }, { t: 'choose one to stop', role: 'b' }]); t = 'A replication fork moving away from the origin. The leading strand grows toward the fork without a break. The lagging strand has ' + st.frags.length + ' piece' + (st.frags.length === 1 ? '' : 's') + ', each growing away from the fork' + (st.loose ? ', ' + st.loose + ' not joined yet' : '') + '. ' + cause.text(); }
      cv.setAttribute('aria-label', t); if(!S.q && !pl.playing()) say(cause.text()); refLater();
    }
    // what a mark or a failed fork looks like, in words, for a student who cannot see the picture
    function figText(p){ var f = p.fig; if(!f) return 'A healthy replication fork, for reference.'; if(f.view === 'end') return 'A chromosome end just after copying. ' + (f.marks || []).map(function(m){ return 'Mark ' + m.l + ': ' + m.w + '.'; }).join(' '); var dir = f.v.sx > 0 ? 'right' : 'left'; if(p.sub === 'side') return 'A fork moving to the ' + dir + '. ' + f.marks.map(function(m){ return 'Strand ' + m.l + ' has its ' + (m.on === 'leadT' ? '3′' : '5′') + ' end behind the fork.'; }).join(' '); if(p.sub === 'picture') return 'A fork that moved to the ' + dir + ' and went wrong. ' + p.hints[1]; if(p.sub === 'order') return 'Three pieces of the lagging strand. ' + f.marks.map(function(m){ return 'Mark ' + m.l + ' is ' + ['farthest from', 'between the others, next nearest to', 'nearest'][m.id - Math.min.apply(null, f.marks.map(function(x){ return x.id; }))] + ' the fork.'; }).join(' '); return 'A fork moving to the ' + dir + '. ' + (f.marks || []).map(function(m){ return 'Mark ' + m.l + ': ' + m.w.replace(/3′ end|5′ end/g, 'end') + '.'; }).join(' '); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    var cue = K.cue(layer, { key: 'cel-rf-drag', text: 'Drag to move the fork', get side(){ return G && G.ver ? 'below' : 'above'; }, at: function(){ if(!G) return [0, 0]; var p = railAt(val()); return G.ver ? [p[0], p[1] + 2] : [p[0], p[1] - 2]; } });
    var cue2 = K.cue(layer, { key: 'cel-rf-stop', text: 'Pick a protein to stop', side: 'below', at: function(){ return G ? [G.W * 0.74, -24] : [0, 0]; } });
    function chipEl(id){ return chips.querySelector('[data-p="' + id + '"]'); }
    var tour = K.tour({ key: 'cel-rf', label: 'Show me how', steps: [
      { id: 'drag', text: 'Drag the knob. The fork opens more DNA, and both sides are copied.', target: function(){ return knob.knob; } },
      { id: 'play', text: 'Or press Play. Watch the green strand grow in one run and the orange one in pieces.', target: function(){ return pl.el; } },
      { id: 'stop', text: 'Under “Stop a protein”, pick one to see what goes wrong without it.', target: function(){ return tab === 'out' ? chipEl('primase') : tabs.el.querySelectorAll('button')[1]; } },
      { id: 'telo', text: 'Under “Chromosome end”, see why ends get shorter, and turn telomerase on.', target: function(){ return tab === 'end' ? tel : tabs.el.querySelectorAll('button')[2]; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first2(); if(!S.q && tab !== 'copy'){ tabs.value('copy'); setTab('copy', true); } tour.start(true); }
    function first2(){ cue.hide(false); cue2.hide(false); }
    function setTab(v, keep){ if(v === tab && !S.q && G && !keep) return; pl.stop(); tab = v; if(S.q) return; if(!keep && tour.active && tour.active()){ if(v === 'out' || v === 'end') tour.did(v === 'out' ? 'play' : 'stop'); } first2(); head.purpose(WHY[v]); show(); cueOn(); refHtml(); T.event('cellbiology-tool-mode', { tool: SLUG, mode: v }); }
    function cueOn(){ if(tab === 'out'){ if(!EX.out.id) cue2.show(); } else if(tab === 'copy') cue.show(); }
    function show(){ S.view = tab === 'end' ? 'end' : 'fork'; S.fig = null; A.fade = 1; if(tab === 'end') A.s = EX.end.s; else A.t = EX[tab].t; G = null; sync(); layout('x'); sync(); place(); words(); }
    var ref = el('div', 'rf-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      if(ref._k === S.mode) return; ref._k = S.mode;
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">Who does what (<i>E. coli</i>)</h3>' + T.dataTable(['Protein', 'Job', 'Without it'], X.PROTEINS.map(function(p){ return [p.name, p.job, p.gone]; }), 'Proteins at the fork') +
        '<h3 class="ls-title-l">Telling the two sides apart</h3><p>1. Find which way the fork moves. 2. New DNA grows 5′ to 3′ and runs opposite to its old strand. 3. If that takes it toward the fork, it is the leading strand. If it takes it away, it is the lagging strand, in Okazaki fragments.</p>' +
        '<h3 class="ls-title-l">Two cells, two sets of proteins</h3><p>The fork shows <i>E. coli</i>: about 1,000 bp a second and pieces of 1,000 to 2,000 nucleotides. Its helicase rides the lagging template. The chromosome end is human. There the pieces are only 100 to 200 nucleotides, the fork is far slower, and the helicase rides the leading template. Other enzymes take the primers out, not polymerase I.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Behind the fork the DNA is drawn flat, so that you can follow each strand. Really it winds into a helix again. Primers are drawn longer than they are (about 10 nucleotides). Behind the first primers, DNA comes from the other fork, off the picture.</p><p>In the cell the polymerases stay together at the fork, and the lagging template loops out so that both can work side by side. Here the loop is left out, and the lagging polymerase is seen going to each new primer.</p><p>One protein stops at once and the rest carry on. How far a fork gets after that is an example, not a measurement. The one measured value is the crawl: without polymerase, <i>E. coli</i> helicase opens only about 35 bp a second. In living cells the breaks and leftover RNA would soon cause more harm.</p><p>In the label problems half of the new DNA starts in short pieces. In real cells more of it does, because repair cuts the leading strand too.</p><p>At the chromosome end, the primer is drawn at the last letter and the copy ends up 12 letters short. Real ends lose 50 to 200 bp at each division, because the last primer often lies farther in and because enzymes trim the ends. The counter uses the lesson’s numbers: 7.5 kb at the start, 70 bp lost each time, a stop near 5.0 kb. With telomerase it holds the length steady. Real lengths rise and fall a little.</p><p>The repeat is usually written TTAGGG. Telomerase copies its RNA from another starting letter, so each round reads GGTTAG. The strand is the same.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(function(){ if(S.mode !== 'explore') go2('explore', true); startTour(); }, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0, last: '' }, card = el('div', 'rf-q'), det = el('div', 'ls-drill-det'), pick = null, mk = [];
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ var p, sd, n = 0; do { sd = seed || 10000 + Math.floor(Math.random() * 89999); p = X.generate(M.rng(sd), Z.type || undefined); } while(!seed && p.sub === Z.last && ++n < 6); Z.last = p.sub; Z.cur = { p: p, seed: sd, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function figOf(p){ if(p.fig) return p.fig; if(p.strands) return { view: 'seq' }; return p.type === 'ends' ? { view: 'end', s: Q.SG, v: { sx: 1, sv: 1 } } : { view: 'fork', t: 4250, v: { sx: 1, sv: 1 }, names: true }; }
    function markBtns(p){ mk.forEach(function(m){ m.el.remove(); }); mk = []; (p.fig && p.fig.marks || []).forEach(function(m){ var b = button('rf-mark', m.l, 'Choose ' + (p.sub === 'side' ? 'strand ' : 'mark ') + m.l, function(){ var o = card.querySelector('input[value="' + m.l + '"]') || below.querySelector('input[value="' + m.l + '"]'); if(o && !o.disabled){ o.checked = true; o.dispatchEvent(new Event('change', { bubbles: true })); } }); if(p.sub === 'three'){ b = el('span', 'rf-mark is-still', m.l); } layer.el.appendChild(b); mk.push({ m: m, el: b }); }); }
    function markPlace(){ // a mark sits beside its place, joined to it by a short stem, clear of the other marks and their places
      if(!mk.length) return; var c = cx, gap = G.ver ? 27 : 34, end = S.view === 'end', put = [], pts = mk.map(function(k){ var m = k.m, sd = /lead/.test(m.on) ? -1 : 1, tpl = /T$/.test(m.on), u = end ? m.x : Math.max(m.x, 26 / V.k), v = m.on === 'ahead' ? 0 : tpl ? old(u, sd) : nu(u, sd), p = at(u, v); return { k: k, m: m, sd: sd, tpl: tpl, p: end ? off(p, 2, 0) : p }; });
      pts.forEach(function(o){
        var out = o.m.on === 'ahead' ? gap + V.a : o.tpl ? o.sd * gap : -o.sd * gap, far = o.m.on === 'ahead' ? -gap - V.a : o.tpl ? out : o.sd * (gap + V.h), best = null; (end ? [[gap, 0]] : [[0, out], [0, far]]).forEach(function(d, i){ [0, 34, -34, 68, -68].forEach(function(sh){
          var q = off(o.p, d[0] + sh, d[1]), cost = Math.abs(sh) * 0.5 + i * 12; put.forEach(function(z){ if(Math.hypot(z[0] - q[0], z[1] - q[1]) < 35) cost += 200; }); pts.forEach(function(z){ if(z !== o && Math.hypot(z.p[0] - q[0], z.p[1] - q[1]) < 23) cost += 90; }); if(q[0] < 17 || q[0] > G.W - 17 || q[1] < 17 || q[1] > G.H - 17) cost += 60; if(!best || cost < best.c) best = { c: cost, q: q }; }); });
        var q = best.q, p = o.p; put.push(q); c.lineWidth = 2.5; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(p[0], p[1]); c.stroke(); c.beginPath(); c.arc(p[0], p[1], 3.6, 0, 7); c.fillStyle = P.ink; c.fill(); o.k.el.style.left = clamp(q[0], 17, G.W - 17) + 'px'; o.k.el.style.top = clamp(q[1], 17, G.H - 17) + 'px'; });
    }
    function openQ(){
      var q = S.q, p = q.p; pl.stop(); S.fig = figOf(p); S.view = S.fig.view; if(S.fig.t != null) A.t = S.fig.t; if(S.fig.s != null) A.s = S.fig.s; A.fade = 1;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; var ask = p.text, lead = '', sp = p.text.length > 120 && /^(.*[.!?)]) ([^.?]+\?)$/.exec(p.text); if(sp){ ask = sp[2]; lead = sp[1] + ' '; } // a long story reads better under its question
      s.task({ kicker: ty.label, title: ask, todo: lead + p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; markBtns(p); G = null; sync(); layout('x'); words();
      var form = el('form', 'rf-form'), msg = el('div', 'rf-msg'), sol = el('ol', 'rf-sol'), act = el('div', 'rf-act'), ops = [], inp = null, num = null, tb = p.table ? el('div', 'rf-tb', T.dataTable(p.table.head, p.table.rows, 'Results')) : null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); mk.forEach(function(m){ var o = ops.filter(function(l){ return l.inp.checked; })[0]; m.el.classList.toggle('is-on', !!o && o.o.key === m.m.l); m.el.classList.remove('is-no'); }); };
      if(!p.options){ num = el('label', 'rf-num' + (p.type === 'bases' ? ' is-w' : ''), '<span class="rf-lab">Your answer</span><span class="rf-in"><input type="text" autocomplete="off" autocapitalize="' + (p.type === 'bases' ? 'characters' : 'off') + '" spellcheck="false" enterkeyhint="done"' + (p.type === 'bases' ? '' : ' inputmode="decimal"') + '><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'rf-ops' + (p.options.every(function(o){ return o.t.length < 13; }) ? ' is-row' : '')); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'rf-op', '<input type="radio" name="rf-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri rf-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, tb, sol, act] : [tb, form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return x && !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var c0 = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, inp ? inp.value : c0 ? c0.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); if(c0) c0.classList.add('is-no'); mk.forEach(function(m){ if(c0 && m.m.l === c0.o.key) m.el.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = p.type === 'bases' ? p.key : X.answerText(p).replace(/ \D+$/, ''); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); mk.forEach(function(m){ m.el.classList.remove('is-no', 'is-on'); m.el.classList.add(p.answer && p.answer.indexOf(m.m.l) >= 0 && p.answer.length < 3 ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++; A.fade = p.strands ? 0 : 1;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + X.answerText(p) + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(p.sub === 'picture') act.appendChild(btn('Watch this in Explore', 'rf-quiet', function(){ tab = 'out'; EX.out = { id: p.id, t: Q.T1 }; tabs.value('out'); go2('explore', true); })); if(p.sub === 'where') act.appendChild(btn('Watch this in Explore', 'rf-quiet', function(){ tab = 'end'; EX.end = { s: Q.SG, telo: false, n: 0 }; tabs.value('end'); go2('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'rf-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('cellbiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout('x'); words(); kick(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go2(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; pl.stop(); first2(); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; markBtns({}); head.purpose(WHY[tab]); show(); cueOn(); }
      refHtml(); if(user) T.event('cellbiology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'rf-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go2(v, true); } });
    s.mode('explore'); var tq = /[?&]tab=(out|end)\b/.exec(location.search); if(tq){ tab = tq[1]; tabs.value(tab); head.purpose(WHY[tab]); } show(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go2('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go2('quiz', false); else cueOn();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ TW = {}; layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) kick(); });

    // read by the checks, never by the page
    window.__rf = { S: S, A: A, V: V, EX: EX, G: function(){ return G; }, at: at, old: old, nu: nu, names: function(){ return names; }, labs: function(){ return labs; }, q: function(){ return S.q; }, marks: function(){ return mk; }, set: setVal, problem: function(sd2, t, sub){ Z.type = t || ''; if(sub){ for(var i = sd2; ; i++) if(X.generate(M.rng(i), t).sub === sub){ sd2 = i; break; } } newProblem(sd2); return S.q.p; }, pl: pl };
  });
})();
