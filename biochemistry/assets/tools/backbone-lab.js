/* Backbone Lab (biochemistry/tools/backbone-lab.html): docs/tools-v2-backbone-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: two angles set the backbone, clashes rule most pairs out, and one pair repeated makes a helix or a strand.
   Tab 1: one residue between its two flat peptide groups, in 3D, beside its map; atoms that come too close swell to their real size and
   glow. Tab 2: the same pair given to ten residues in a row, with the hydrogen bonds that form and, for a strand, a second strand.

   S is what is set; A is what the picture shows now. A.phi and A.psi run to S.st.phi and S.st.psi, and the atoms, the glow, the point and
   the numbers all read A, so they never disagree. The cause line names where it ends.
   3D: every atom comes from the model as x, y, z in Å (right handed axes); view() turns it and paint() draws far to near on a 2D canvas,
   x to the right, y up, z toward the viewer, so a right-handed helix stays right-handed. No 3D library.
   Model: BchMath.backboneLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BchTools, M = window.BchMath, K = window.LevlKit2, X = M && M.backboneLab;
  if(!T || !X) return;
  var esc = T.esc, SLUG = 'backbone-lab', NRES = 10, NTWO = 8;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea, as in the notes' figures: orange phi, violet psi, blue open, crimson clash, green the hydrogen bonds. */
  var C = {
    light: { w0: '#F6F9FA', w1: '#DCE6EA', lab: '#0B1B33', halo: 'rgba(255,255,255,.94)', panel: '#FFFFFF', pS: '#5B6B78', pT: '#0B1B33', mut: '#55636D', grid: 'rgba(60,80,95,.22)', open: [150, 196, 230], shut: [238, 239, 236], phi: '#A8480B', phiF: '#FCE9DA', psi: '#6A3FA0', psiF: '#F1EAFA', bad: '#B3122F', badF: '#FBE0E5', ok: '#1A5F9C', okF: '#E1EEFA', hb: '#1F6340', hbF: '#E2F4E9', fog: '#E6EEF1', rib: '#4E9C86', rib2: '#7A86B8', dot: 'rgba(20,45,60,.14)' },
    dark: { w0: '#22313A', w1: '#16222A', lab: '#F6F3EA', halo: 'rgba(16,26,33,.92)', panel: '#16232C', pS: '#8FA3B1', pT: '#F4F7F8', mut: '#B4C1CA', grid: 'rgba(200,220,230,.2)', open: [52, 104, 145], shut: [33, 45, 53], phi: '#F5B07A', phiF: '#4A3018', psi: '#CBB0F2', psiF: '#36284C', bad: '#FF9AAA', badF: '#50202B', ok: '#9CCBF5', okF: '#1D3850', hb: '#A9E0BD', hbF: '#1E3D2C', fog: '#1C2932', rib: '#5FB79E', rib2: '#8E9BD0', dot: 'rgba(0,0,0,.3)' }
  }, P;
  var ATOM = { C: ['#B4BBC0', '#525B61', '#262C31'], O: ['#FFA398', '#D23B2A', '#8A1C10'], N: ['#A6BBFF', '#3F5FD0', '#1E3277'], H: ['#FFFFFF', '#DDE3E6', '#7D8A92'], R: ['#A6E3C1', '#2F9163', '#14533A'] };
  var BALL = { C: 0.40, O: 0.40, N: 0.40, H: 0.25, R: 0.52 }, REAL = { C: 1.45, O: 1.25, N: 1.25, H: 0.9 }, STICK = 0.17;
  function hex(h){ return [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16); }); }
  function blend(a, b, t){ var x = hex(a), y = hex(b); return 'rgb(' + x.map(function(v, i){ return Math.round(mix(v, y[i], t)); }).join(',') + ')'; }
  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  var SHAPES = [{ id: 'alpha', at: [-60, -45], t: 'α helix', s: 'α helix' }, { id: 'beta', at: [-120, 130], t: 'β strand', s: 'β strand' }, { id: 'left', at: [60, 45], t: 'Left-handed helix', s: 'Left helix' }];
  var KINDS = [{ k: 'A', t: 'Alanine', n: 'side chain CH₃' }, { k: 'G', t: 'Glycine', n: 'side chain H' }, { k: 'P', t: 'Proline', n: 'a ring' }];

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var START = { one: function(){ return { kind: 'one', k: 'A', phi: -120, psi: 130 }; }, rep: function(){ return { kind: 'rep', k: 'A', phi: -60, psi: -45, two: false }; } };
    var EX = { one: START.one(), rep: START.rep() }, tab = 'one', S = { mode: 'explore', q: null, st: EX.one, real: false }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {}, MAPS = {};
    var HOME = { one: { yaw: 0.42, pitch: -0.05 }, rep: { yaw: 0.12, pitch: 0.22 } }, V = { one: { yaw: 0.42, pitch: -0.05 }, rep: { yaw: 0.12, pitch: 0.22 } };

    /* ---- the stage */
    var stage = el('div', 'bb-stage'), WHY = { one: 'Turn φ and ψ. Atoms that would overlap close most of the map', rep: 'Give every residue the same φ and ψ, and a shape appears' };
    var head = K.head({ purpose: WHY.one, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'one', items: [{ value: 'one', label: 'Turn one residue', short: 'One residue' }, { value: 'rep', label: 'Repeat it into a chain', short: 'A chain' }], onChange: function(v){ setTab(v); } });
    var row = el('div', 'bb-row'), chips = el('div', 'bb-chips'); chips.setAttribute('role', 'group'); row.appendChild(chips);
    var bS = el('button', 'bb-b bb-tog'); bS.type = 'button'; bS.addEventListener('click', function(){ if(S.st.kind === 'one'){ S.real = !S.real; drawChips(); run(); paint(); } else { S.st.two = !S.st.two; drawChips(); change(); tour.did('two'); } }); row.appendChild(bS);
    var bR = el('button', 'bb-b', K.icon('again') + '<span>Start over</span>'); bR.type = 'button'; bR.setAttribute('aria-label', 'Start over'); bR.addEventListener('click', function(){ S.real = false; V[tab] = { yaw: HOME[tab].yaw, pitch: HOME[tab].pitch }; EX[tab] = START[tab](); show(EX[tab]); }); row.appendChild(bR);
    var scene = el('div', 'bb-scene', '<svg class="bb-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="bb-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), orb = el('div', 'bb-orb'), hit = el('div', 'bb-hit'); layer.el.appendChild(orb); layer.el.appendChild(hit);
    orb.tabIndex = 0; orb.setAttribute('role', 'group'); orb.setAttribute('aria-label', 'The molecule. Arrow keys turn the view.');
    var bV = el('button', 'bb-view', K.icon('again') + '<span>Reset view</span>'); bV.type = 'button'; bV.hidden = true; bV.addEventListener('click', function(){ var k = S.st.kind; V[k] = { yaw: HOME[k].yaw, pitch: HOME[k].pitch }; bV.hidden = true; run(); paint(); try{ orb.focus({ preventScroll: true }); }catch(e){} }); scene.appendChild(bV);
    var below = el('div', 'bb-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why this pair is open or closed' }), why = el('div', 'bb-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls */
    function chipBtn(html, on, fn){ var e = el('button', 'bb-chip', html); e.type = 'button'; if(on != null) e.setAttribute('aria-pressed', String(on)); e.addEventListener('click', fn); chips.appendChild(e); return e; }
    function canTwo(){ return S.st.kind === 'rep' && X.form(S.st.phi, S.st.psi) === 'beta' && X.open('A', S.st.phi, S.st.psi); }
    function drawChips(){
      var had = document.activeElement && chips.contains(document.activeElement) ? document.activeElement.dataset.c : null, st = S.st, one = st.kind === 'one'; chips.innerHTML = '';
      if(one){ chips.setAttribute('aria-label', 'Residue in the middle'); KINDS.forEach(function(d){ var e = chipBtn('<b>' + d.t + '</b><small>' + d.n + '</small>', st.k === d.k, function(){ if(st.k === d.k) return; S.st.k = d.k; A.glow = {}; shot(); drawChips(); change(); tour.did('kind'); }); e.dataset.c = d.k; }); }
      else { chips.setAttribute('aria-label', 'Pairs to try'); SHAPES.forEach(function(d){ var e = chipBtn('<b><span class="bb-l">' + d.t + '</span><span class="bb-s">' + d.s + '</span></b><small>' + X.deg(d.at[0]) + ', ' + X.deg(d.at[1]) + '</small>', st.phi === d.at[0] && st.psi === d.at[1], function(){ goTo(d.at[0], d.at[1]); tour.did('shape'); }); e.dataset.c = d.id; }); }
      bS.innerHTML = one ? '<span class="bb-l">Real atom size</span><span class="bb-s">Real size</span>' : '<span class="bb-l">Second strand</span><span class="bb-s">2nd strand</span>'; bS.setAttribute('aria-pressed', String(one ? S.real : !!st.two)); bS.hidden = !one && !canTwo(); bR.hidden = !!S.q;
      if(had){ var f = chips.querySelector('[data-c="' + had + '"]'); if(f) try{ f.focus({ preventScroll: true }); }catch(e){} }
    }
    var kx = K.drag(layer, { key: 'bch-bb-phi', label: 'φ, the bond from N to the α-carbon', min: -180, max: 180, step: 1, value: -120, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return 'φ ' + X.deg(v); }, onInput: function(v){ set(v, S.st.psi); tour.did('phi'); } }); kx.el.classList.add('is-phi');
    var ky = K.drag(layer, { key: 'bch-bb-psi', label: 'ψ, the bond from the α-carbon to C', min: -180, max: 180, step: 1, value: 130, track: [0, 1, 0, 0], chip: false, valuetext: function(v){ return 'ψ ' + X.deg(v); }, onInput: function(v){ set(S.st.phi, v); tour.did('psi'); } }); ky.el.classList.add('is-psi');
    function set(f, q){ S.st.phi = Math.round(f); S.st.psi = Math.round(q); A.tw = null; first(); if(S.q) S.q.touched(); if(S.st.kind === 'rep' && !S.q) drawChips(); kx.value(S.st.phi); ky.value(S.st.psi); change(); }
    function goTo(f, q){ S.st.phi = f; S.st.psi = q; first(); kx.value(f); ky.value(q); if(!S.q) drawChips(); if(K.reduced() || A.phi == null){ change(); return; } var d = Math.hypot(f - A.phi, q - A.psi); A.tw = { f0: A.phi, q0: A.psi, u: 0, T: clamp(d / 150, 0.5, 2.1) }; change(); }
    function knobsOn(){ return !S.q || (S.q.p.type === 'free' || S.q.p.type === 'shape') && !S.q.done; }
    function mapOn(){ return knobsOn() && !(S.q && S.q.p.type === 'free'); } // undoing a clash is about one bond, so only the two knobs turn it
    function sync(){ var on = knobsOn(); kx.hide(!on); ky.hide(!on); hit.hidden = !mapOn(); kx.value(S.st.phi); ky.value(S.st.psi); place(); }
    function first(){ moved = true; cue.hide(true); cue2.hide(true); }
    // drag anywhere on the map
    var hp = null; function hitTo(e){ var r = hit.getBoundingClientRect(); set(clamp((e.clientX - r.left) / r.width, 0, 1) * 360 - 180, 180 - clamp((e.clientY - r.top) / r.height, 0, 1) * 360); }
    hit.addEventListener('pointerdown', function(e){ if(e.pointerType === 'mouse' && e.button) return; hp = e.pointerId; try{ hit.setPointerCapture(hp); }catch(x){} hitTo(e); tour.did('phi'); try{ kx.input.focus({ preventScroll: true }); }catch(x){} e.preventDefault(); });
    hit.addEventListener('pointermove', function(e){ if(e.pointerId === hp) hitTo(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ hit.addEventListener(n, function(){ hp = null; }); });
    // drag the molecule to look around it
    var op = null, moved = false, looked = false; function turnView(dx, dy){ looked = true; var v = V[S.st.kind]; v.yaw += dx; v.pitch = clamp(v.pitch + dy, -1.5, 1.5); bV.hidden = false; if(!raf) paint(); }
    orb.addEventListener('pointerdown', function(e){ if(e.pointerType === 'mouse' && e.button) return; op = { id: e.pointerId, x: e.clientX, y: e.clientY }; try{ orb.setPointerCapture(e.pointerId); }catch(x){} orb.classList.add('is-drag'); });
    orb.addEventListener('pointermove', function(e){ if(!op || e.pointerId !== op.id) return; turnView((e.clientX - op.x) * 0.009, (e.clientY - op.y) * 0.009); op.x = e.clientX; op.y = e.clientY; }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ orb.addEventListener(n, function(){ op = null; orb.classList.remove('is-drag'); }); });
    orb.addEventListener('keydown', function(e){ var k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key]; if(k){ e.preventDefault(); turnView(k[0], k[1]); } });

    /* ================================================================ layout */
    function side(){ return window.innerWidth < 1000 && window.innerHeight < 540 && window.innerWidth > window.innerHeight; } // a phone on its side
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      if(side()){ scene.style.height = clamp(vh - 24, 290, 400) + 'px'; return; } var ph = vw < 600; if(S.q){ scene.style.height = (ph ? 560 : 760) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 540 : 740, ph ? 640 : 880) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, low = H < 430, stk = W < 860 && H > W * 0.75, on = knobsOn(), g = { W: W, H: H, nar: nar, low: low, stk: stk, sm: nar || low }, pad = g.sm ? 6 : 14, corner = S.q && window.innerWidth >= 1000 ? 30 : 0;
      var rl = on ? (g.sm ? 66 : 84) : (g.sm ? 54 : 68), rb = on ? (g.sm ? 54 : 72) : (g.sm ? 30 : 40), hd = g.sm ? 34 : 48, rp = g.sm ? 10 : 18, m;
      if(stk){ m = Math.min(W - 2 * pad - rl - rp, (nar ? H * 0.58 : H * 0.56) - hd - rb - pad); g.gh = hd + m + rb; g.gw = W - 2 * pad; g.gx = pad; g.gy = H - g.gh - pad; g.fw = W; g.fh = g.gy - 2; g.x0 = g.gx + rl + (g.gw - rl - rp - m) / 2; }
      else { m = Math.min(H - 2 * pad - corner - hd - rb, W * (S.q ? (S.st.kind === 'rep' ? 0.41 : 0.46) : 0.46) - rl - rp); g.gw = Math.max(rl + m + rp, g.sm ? 300 : 340); g.gh = Math.min(H - 2 * pad - corner, hd + m + rb + 8); g.gx = W - g.gw - pad; g.gy = pad + (H - 2 * pad - corner - g.gh) / 2; g.fw = g.gx - 4; g.fh = H; g.x0 = g.gx + rl + (g.gw - rl - rp - m) / 2; }
      g.m = m; g.y0 = g.gy + hd; g.x1 = g.x0 + m; g.y1 = g.y0 + m; g.kY = g.y1 + (g.sm ? 34 : 46); g.kX = g.x0 - (g.sm ? 46 : 60); g.tk = g.sm ? 11.5 : 13.5;
      G = g; bg = null; SPR = {}; place(); if(A.phi == null) snap(); paint();
    }
    function px(f){ return G.x0 + (f + 180) / 360 * G.m; }
    function py(q){ return G.y0 + (180 - q) / 360 * G.m; }
    function place(){
      if(!G) return; kx.place([G.x0, G.kY, G.x1, G.kY]); ky.place([G.kX, G.y1, G.kX, G.y0]); var k = layer.scale ? layer.scale() || 1 : 1; function box(e, x, y, w, h){ e.style.left = x * k + 'px'; e.style.top = y * k + 'px'; e.style.width = w * k + 'px'; e.style.height = h * k + 'px'; }
      box(hit, G.x0, G.y0, G.m, G.m); box(orb, 0, 0, G.fw, G.fh); bV.style.left = (G.sm ? 6 : 12) * k + 'px'; bV.style.top = (G.sm ? 6 : 12) * k + 'px'; [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ what moves */
    var A = { phi: null, psi: null, tw: null, two: 0, glow: {}, u: 0, spin: 0, cam: null, snap: null, sa: 0 }, raf = 0, last = 0, seen = true, PQ = null;
    // what a question keeps back until it is answered
    function hide(k){ var q = S.q; if(!q || q.done) return false; return { map: /free|who|table/, letters: /who|table|shape|see|free/, state: /who|table|see/, clash: /who|table/, point: /see/, facts: /see|helix/, area: /./ }[k].test(q.p.type); }
    function snap(){ A.phi = S.st.phi; A.psi = S.st.psi; A.tw = null; A.two = S.st.two ? 1 : 0; A.cam = null; }
    function shot(){ if(!G || A.phi == null || K.reduced()) return; var v = document.createElement('canvas'); v.width = cv.width; v.height = cv.height; v.getContext('2d').drawImage(cv, 0, 0); A.snap = v; A.sa = 1; }
    function change(jump){ words(); if(jump || K.reduced()){ snap(); paint(); if(K.reduced()) return; } run(); }
    function run(){ if(K.reduced()){ A.sa = 0; A.snap = null; snap(); paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function busy(){ return A.tw || Math.abs(A.phi - S.st.phi) > 1e-6 || Math.abs(A.psi - S.st.psi) > 1e-6 || A.sa > 0 || Math.abs(A.two - (S.st.two && canTwo() ? 1 : 0)) > 1e-3 || A.glowing || A.moving; }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; var st = S.st;
      if(A.tw){ var w = A.tw; w.u = Math.min(1, w.u + dt / w.T); var e = ease(w.u); A.phi = mix(w.f0, st.phi, e); A.psi = mix(w.q0, st.psi, e); if(w.u >= 1){ A.tw = null; A.phi = st.phi; A.psi = st.psi; } }
      else ['phi', 'psi'].forEach(function(k){ var gap = st[k] - A[k], go = Math.max(Math.abs(gap) * (1 - Math.exp(-dt * 16)), dt * 30); A[k] = Math.abs(gap) <= go ? st[k] : A[k] + (gap < 0 ? -go : go); });
      var tt = st.two && canTwo() ? 1 : 0; A.two = tt > A.two ? Math.min(1, A.two + dt / 0.9) : Math.max(0, A.two - dt / 0.4); if(A.sa > 0){ A.sa -= dt / 0.3; if(A.sa <= 0) A.snap = null; }
      paint(dt); if(busy() && seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo !== false){ c.lineWidth = o.hw || 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function wid(c, t, z){ c.font = '900 ' + z + 'px ' + font; return c.measureText(t).width; }
    function pill(c, x, y, t, z, fg, fill, al){ var w = wid(c, t, z) + z * 1.1, h = z * 1.65, l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2; rr(c, l, y - h / 2, w, h, h / 2.6); c.fillStyle = fill; c.fill(); c.lineWidth = 1.7; c.strokeStyle = fg; c.stroke(); txt(c, l + w / 2, y + 0.5, t, { s: z, w: 900, halo: false, fg: fg }); return w; }
    function backdrop(){
      var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); var x = G.fw / 2, y = G.fh * 0.45, g = c.createRadialGradient(x, y, 10, x, y, Math.max(G.W, G.H) * 0.75); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H); return v;
    }
    /* a ball, painted once for each color, size and depth of fog */
    function ball(c, x, y, r, e, fog){
      var f = Math.round(clamp(fog, 0, 0.6) * 10), key = e + '|' + Math.round(r * 2) + '|' + f, v = SPR[key], q; if(!v){ var R = Math.max(2, Math.round(r * 2) / 2), n = Math.ceil((R + 2) * 2 * dpr), a = ATOM[e].map(function(h){ return blend(h, P.fog, f / 10); }); v = SPR[key] = document.createElement('canvas'); v.width = v.height = n; v.r = n / dpr / 2; q = v.getContext('2d'); q.scale(dpr, dpr); q.translate(v.r, v.r); var g = q.createRadialGradient(-R * 0.36, -R * 0.42, R * 0.08, 0, 0, R * 1.05); g.addColorStop(0, a[0]); g.addColorStop(0.55, a[1]); g.addColorStop(1, a[2]); q.beginPath(); q.arc(0, 0, R, 0, 7); q.fillStyle = g; q.fill(); q.lineWidth = Math.max(0.6, R * 0.06); q.strokeStyle = a[2]; q.stroke(); }
      c.drawImage(v, x - v.r, y - v.r, v.r * 2, v.r * 2);
    }
    /* view: turn, then a mild perspective */
    function camera(w, u, x, y){ var a = Math.cos(w.yaw), b = Math.sin(w.yaw), p = Math.cos(w.pitch), q = Math.sin(w.pitch), D = 26; return function(v){ var X1 = a * v[0] + b * v[2], Z = -b * v[0] + a * v[2], Y = p * v[1] - q * Z, Z1 = q * v[1] + p * Z, k = D / (D - Z1); return [x + X1 * u * k, y - Y * u * k, Z1, k]; }; }
    function fogOf(z, span){ return clamp((span * 0.35 - z) / (span * 2.4), 0, 0.5); }
    function stick(L, a, b, col, w, o){ // a bond in two halves, each at its own depth
      o = o || {}; var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; [[a, m, col[0]], [b, m, col[1]]].forEach(function(h){ L.push({ z: (h[0][2] + m[2]) / 2 - 0.05, f: function(c){ var fg = o.fog ? o.fog(h[0][2]) : 0, dx = h[1][0] - h[0][0], dy = h[1][1] - h[0][1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n; c.lineCap = 'butt'; (o.dbl ? [-1, 1] : [0]).forEach(function(z){ var ox = nx * z * w * 0.62, oy = ny * z * w * 0.62, ww = o.dbl ? w * 0.62 : w; [[1, blend(h[2], '#0A1016', 0.42)], [0.72, h[2]], [0.26, blend(h[2], '#FFFFFF', 0.45)]].forEach(function(q, i){ c.strokeStyle = fg ? blend2(q[1], fg) : q[1]; c.lineWidth = ww * q[0]; var sh = i === 2 ? -ww * 0.16 : 0; c.beginPath(); c.moveTo(h[0][0] + ox + sh * Math.abs(nx), h[0][1] + oy + sh * Math.abs(ny)); c.lineTo(h[1][0] + ox + sh * Math.abs(nx), h[1][1] + oy + sh * Math.abs(ny)); c.stroke(); }); }); } }); });
    }
    function blend2(rgb, t){ var x = /^#/.test(rgb) ? hex(rgb) : rgb.match(/\d+/g).map(Number), y = hex(P.fog); return 'rgb(' + x.map(function(v, i){ return Math.round(mix(v, y[i], t)); }).join(',') + ')'; }
    var BONDC = '#8C979E';
    function cloud(L, p, r, a, col){ L.push({ z: p[2] + 0.02, f: function(c){ var g = c.createRadialGradient(p[0] - r * 0.25, p[1] - r * 0.3, r * 0.1, p[0], p[1], r); g.addColorStop(0, 'rgba(' + col + ',' + 0.18 * a + ')'); g.addColorStop(0.75, 'rgba(' + col + ',' + 0.34 * a + ')'); g.addColorStop(1, 'rgba(' + col + ',' + 0.62 * a + ')'); c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(' + col + ',' + 0.9 * a + ')'; c.stroke(); } }); }
    var RED = '205,20,55';
    function burst(c, x, y, r, a){ c.save(); c.globalAlpha = a; c.translate(x, y); c.beginPath(); for(var i = 0; i < 16; i++){ var q = i * Math.PI / 8, R = i % 2 ? r * 0.5 : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(q) * R, Math.sin(q) * R); } c.closePath(); c.fillStyle = '#FFE45C'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#B3122F'; c.lineJoin = 'round'; c.stroke(); c.restore(); }
    /* clash glow grows and fades with time, so a clash is seen to come and go */
    function glow(list, dt){ var g = A.glow, on = {}, still = K.reduced(); list.forEach(function(q){ on[q.a + q.b] = q; }); Object.keys(on).forEach(function(k){ if(!g[k]) g[k] = { v: 0 }; g[k].q = on[k]; }); A.glowing = false; Object.keys(g).forEach(function(k){ var w = on[k] ? clamp(0.45 + (on[k].need - on[k].d) * 1.4, 0.45, 1) : 0, v = g[k].v; v = still || !dt ? w : v < w ? Math.min(w, v + dt * 6) : Math.max(w, v - dt * 7); g[k].v = v; if(Math.abs(v - w) > 1e-3) A.glowing = true; if(v <= 0 && !on[k]) delete g[k]; }); return g; }

    function paint(dt){
      if(!G || A.phi == null) return; if(!bg) bg = backdrop(); var c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(S.st.kind === 'one') single(c, dt); else many(c, dt); panel(c);
      if(A.snap && A.sa > 0){ c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ease(A.sa); c.drawImage(A.snap, 0, 0, cv.width, cv.height); c.globalAlpha = 1; }
    }
    function draw(c, L){ L.sort(function(a, b){ return a.z - b.z; }).forEach(function(q){ q.f(c); }); c.globalAlpha = 1; }

    /* ---- one residue, its two flat peptide groups as plates */
    var F0 = (function(){ var N = [0, 0, 0], a = X.residue('A', 0, 0).CA, c = X.residue('A', 0, 0).C, d = Math.hypot(c[0], c[1]), x = [c[0] / d, c[1] / d], y = [-x[1], x[0]], sg = (a[0] * y[0] + a[1] * y[1]) > 0 ? 1 : -1; // N to C runs left to right, the alpha carbon on top
      return function(v){ var q = [v[0] - a[0], v[1] - a[1], v[2]]; return [q[0] * x[0] + q[1] * x[1], sg * (q[0] * y[0] + q[1] * y[1]), sg * q[2]]; }; })();
    function single(c, dt){
      var st = S.st, k = st.k, o = X.residue(k, A.phi, A.psi), sm = G.sm, big0 = S.real ? 1.2 : 1, u = Math.min(G.fw / 9.2, (G.fh - (sm ? 34 : 56)) / 6.5) / big0, w = V.one, cam = camera(w, u, G.fw / 2, (G.fh - (sm ? 28 : 46) - 6.4 * u) / 2 + (S.real ? 2.4 : 2.2) * u), L = [], p = {}, n, lab = !hide('clash');
      for(n in o) p[n] = cam(F0(o[n])); var fog = function(z){ return fogOf(z, 4.5); };
      // the plates: what phi swings and what psi swings
      [['C0', ['CA0', 'O0', 'CA', k === 'P' ? 'CD' : 'H'], 'N', P.phi], ['C', ['CA', 'O', 'CA2', 'H2'], 'N2', P.psi]].forEach(function(q){ var pts = q[1].map(function(z){ return p[z]; }), m = [0, 1, 2].map(function(i){ return (pts[0][i] + pts[1][i] + pts[2][i] + pts[3][i]) / 4; }); L.push({ z: m[2] - 0.7, f: function(c){ c.beginPath(); pts.forEach(function(z, i){ var x = m[0] + (z[0] - m[0]) * 1.14, y = m[1] + (z[1] - m[1]) * 1.14; if(i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); c.lineJoin = 'round'; c.globalAlpha = 0.17; c.fillStyle = q[3]; c.strokeStyle = q[3]; c.lineWidth = u * 0.42; c.stroke(); c.fill(); c.globalAlpha = 0.55; c.lineWidth = 1.4; c.stroke(); c.globalAlpha = 1; } }); });
      X.BONDS[k].forEach(function(b){ var x = b[0] + b[1], col = x === 'NCA' ? [P.phi, P.phi] : x === 'CAC' ? [P.psi, P.psi] : [BONDC, BONDC], big = x === 'NCA' || x === 'CAC'; if(dark() && big) col = x === 'NCA' ? ['#D9772F', '#D9772F'] : ['#9A72D0', '#9A72D0']; stick(L, p[b[0]], p[b[1]], col, u * STICK * (big ? 1.7 : 1.15), { dbl: b[1] === 'O' || b[1] === 'O0', fog: fog }); });
      Object.keys(p).forEach(function(z){ var e = z === 'CB' ? 'R' : X.ELEMENT(z), r = BALL[e] * u * p[z][3]; if(z === 'HA2') r = BALL.H * u * 1.2; L.push({ z: p[z][2], f: function(c){ ball(c, p[z][0], p[z][1], r, z === 'HA2' ? 'R' : e, fog(p[z][2])); } }); });
      if(S.real) Object.keys(p).forEach(function(z){ if(z === 'CG') return; var e = X.ELEMENT(z); cloud(L, p[z], REAL[e] * u * p[z][3], 0.42, { C: '96,108,116', O: '214,72,52', N: '70,104,214', H: '150,165,175' }[e]); });
      // the arrows round the two bonds that turn, pointing the way the angle grows
      ring(L, o, cam, 'N', 'CA', 'phi', u); ring(L, o, cam, 'CA', 'C', 'psi', u);
      var hits = lab ? (function(){ var h = X.clashes(k, A.phi, A.psi); return h; })() : [], g = glow(hits.slice(0, 2), dt), worst = null, big = {}; Object.keys(g).forEach(function(q){ var h = g[q].q, v = g[q].v; if(v <= 0 || !p[h.a] || !p[h.b]) return; var R0 = h.ring ? [0.8, 0.8] : [REAL[X.ELEMENT(h.a)], REAL[X.ELEMENT(h.b)]], f = h.ring ? 1 : h.need / (R0[0] + R0[1]); [[h.a, R0[0] * f], [h.b, R0[1] * f]].forEach(function(z){ var q = big[z[0]] || (big[z[0]] = { r: 0, v: 0 }); q.r = Math.max(q.r, z[1]); q.v = Math.max(q.v, v); }); if(!worst && hits[0] && hits[0].a === h.a && hits[0].b === h.b) worst = { h: h, v: v }; }); Object.keys(big).forEach(function(z){ cloud(L, p[z], big[z].r * u * p[z][3], big[z].v, RED); });
      draw(c, L);
      // the letters go over the bonds, but not over a nearer atom that covers this one
      Object.keys(p).forEach(function(z){
        var e = z === 'CB' || z === 'HA2' ? 'R' : X.ELEMENT(z), r = BALL[z === 'HA2' ? 'H' : e] * u * p[z][3], t = z === 'CB' ? (k === 'P' ? '' : 'CH₃') : /^CA/.test(z) ? 'Cα' : z === 'CG' || z === 'CD' ? '' : X.ELEMENT(z);
        if(!t || r <= 6.5 || Object.keys(p).some(function(y){ return y !== z && p[y][2] > p[z][2] && Math.hypot(p[y][0] - p[z][0], p[y][1] - p[z][1]) < BALL[y === 'CB' ? 'R' : X.ELEMENT(y)] * u * p[y][3] * 1.1; })) return;
        letter(c, p[z][0], p[z][1] + 0.5, t, clamp(r * (t.length > 2 ? 0.78 : t.length > 1 ? 0.92 : 1.12), 8, 19), e);
      });
      if(worst){ var a = p[worst.h.a], b = p[worst.h.b], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; burst(c, mx, my, sm ? 9 : 14, worst.v); }
      hint(c, sm ? 8 : 16, sm ? 15 : 24, G.fw / 2);
      // the names, over everything
      var z1 = sm ? 13 : 16, by = G.fh - (sm ? 14 : 24), a1 = p.N, a2 = p.CA, a3 = p.C; tag(c, a1, a2, a3, 'φ', P.phi, P.phiF, u, z1); tag(c, a3, a2, a1, 'ψ', P.psi, P.psiF, u, z1);
      if(worst && !worst.h.ring) pill(c, G.fw / 2, by, sm ? M.fixed(worst.h.d, 1) + ' Å apart, too close (' + M.fixed(worst.h.need, 1) + ' needed)' : 'Too close: ' + M.fixed(worst.h.d, 1) + ' Å apart, ' + M.fixed(worst.h.need, 1) + ' Å needed', sm ? 12.5 : 15.5, P.bad, P.badF); else if(worst) pill(c, G.fw / 2, by, 'The ring cannot close at this φ', sm ? 12.5 : 15.5, P.bad, P.badF); else if(lab) pill(c, G.fw / 2, by, 'No atoms too close', sm ? 12.5 : 15.5, P.ok, P.okF);
    }
    function letter(c, x, y, t, z, e){ c.font = '900 ' + z + 'px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, z * 0.24); c.strokeStyle = e === 'H' ? '#fff' : ATOM[e][2]; c.strokeText(t, x, y); c.fillStyle = e === 'H' ? '#1B2A33' : '#fff'; c.fillText(t, x, y); }
    // after the first drag on the map, until the molecule itself has been turned once
    function hint(c, x, y, room){ if(S.q || !moved || looked || !bV.hidden) return; var t = 'Drag to look around', z = G.sm ? 12 : 14; if(wid(c, t, z) + 10 < room) txt(c, x, y, t, { al: 'left', s: z, w: 800, fg: P.mut }); }
    function tag(c, a, m, o, t, fg, fill, u, z){ // the letter of an angle beside its bond, on the side away from the other bond
      var x = (a[0] + m[0]) / 2, y = (a[1] + m[1]) / 2, dx = a[0] - o[0], dy = a[1] - o[1], ux = a[0] - m[0], uy = a[1] - m[1], n = Math.hypot(ux, uy) || 1, nx = -uy / n, ny = ux / n; if(nx * dx + ny * dy < 0 || Math.abs(nx * dx + ny * dy) < 1 && ny > 0){ nx = -nx; ny = -ny; } pill(c, x + nx * u * 1.02, y + ny * u * 1.02, t, z, fg, fill);
    }
    function ring(L, o, cam, a, b, which, u){
      var A1 = F0(o[a]), B1 = F0(o[b]), ax = [0, 1, 2].map(function(i){ return B1[i] - A1[i]; }), n = Math.hypot(ax[0], ax[1], ax[2]), m = [0, 1, 2].map(function(i){ return mix(A1[i], B1[i], 0.5); }); ax = ax.map(function(v){ return v / n; }); var e1 = [ax[1], -ax[0], 0], q = Math.hypot(e1[0], e1[1]) || 1; e1 = e1.map(function(v){ return v / q; }); var e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]];
      var name = which === 'phi' ? 'O0' : 'O', o2 = X.residue('G', A.phi + (which === 'phi' ? 1 : 0), A.psi + (which === 'psi' ? 1 : 0)), p0 = F0(X.residue('G', A.phi, A.psi)[name]), p1 = F0(o2[name]), r = [0, 1, 2].map(function(i){ return p0[i] - A1[i]; }), d = [0, 1, 2].map(function(i){ return p1[i] - p0[i]; }), cr = [ax[1] * r[2] - ax[2] * r[1], ax[2] * r[0] - ax[0] * r[2], ax[0] * r[1] - ax[1] * r[0]], sg = cr[0] * d[0] + cr[1] * d[1] + cr[2] * d[2] > 0 ? 1 : -1, R = 0.56, N = 26, pts = [], i, col = which === 'phi' ? P.phi : P.psi;
      for(i = 0; i <= N; i++){ var t = sg * (0.5 + i / N * 5.0); pts.push(cam([0, 1, 2].map(function(j){ return m[j] + R * (Math.cos(t) * e1[j] + Math.sin(t) * e2[j]); }))); }
      pts.forEach(function(p, j){ if(!j) return; var q1 = pts[j - 1]; L.push({ z: (p[2] + q1[2]) / 2, f: function(c){ c.lineCap = 'round'; c.lineWidth = Math.max(2, u * 0.075); c.strokeStyle = col; c.beginPath(); c.moveTo(q1[0], q1[1]); c.lineTo(p[0], p[1]); c.stroke(); } }); });
      var e = pts[N], f = pts[N - 3]; L.push({ z: e[2] + 0.05, f: function(c){ var g = Math.atan2(e[1] - f[1], e[0] - f[0]), h = Math.max(7, u * 0.26); c.fillStyle = col; c.beginPath(); c.moveTo(e[0] + Math.cos(g) * h, e[1] + Math.sin(g) * h); c.lineTo(e[0] + Math.cos(g + 2.3) * h * 0.8, e[1] + Math.sin(g + 2.3) * h * 0.8); c.lineTo(e[0] + Math.cos(g - 2.3) * h * 0.8, e[1] + Math.sin(g - 2.3) * h * 0.8); c.closePath(); c.fill(); } });
    }

    /* ---- ten residues with the same pair, lying along the picture; or two strands of eight */
    function strands(){ var key = Math.round(A.phi) + ',' + Math.round(A.psi); if(!PQ || PQ.key !== key){ var B = X.chain('A', A.phi, A.psi, NTWO), r = X.partner(B, PQ && PQ.near ? PQ.q : null); if(r.bonds.length < 2 && PQ) r = X.partner(B); PQ = { key: key, q: r.q, bonds: r.bonds, B: r.chain, near: r.bonds.length >= 4 }; } return PQ; }
    function many(c, dt){
      var two = A.two > 0, n = two ? NTWO : NRES, Q = X.chain('A', A.phi, A.psi, n), h = X.helix(A.phi, A.psi), sm = G.sm, sp = 0.6, B = null, bonds = X.hbonds(Q).map(function(b){ return { a: Q[b.o].O, b: Q[b.h].H, o: b.o, h: b.h }; }), a2 = ease(A.two), wv = null;
      if(two){ var r = strands(), wq = [-Math.sin(r.q[0]) * Math.sign(r.q[2]), 0, Math.cos(r.q[0]) * Math.sign(r.q[2])], sh = (1 - a2) * 5; wv = Math.atan2(wq[2], wq[0]); B = r.B.map(function(z){ var o = {}, k; for(k in z) o[k] = [z[k][0] + wq[0] * sh, z[k][1], z[k][2] + wq[2] * sh]; return o; }); if(a2 > 0.92) bonds = r.bonds.map(function(b){ var don = b.from ? B[b.h] : Q[b.h], acc = b.from ? Q[b.o] : B[b.o]; return { a: acc.O, b: don.H }; }); }
      // turn about its own axis: the second strand is laid above the first. Two strands lie edge on to nobody: their sheet faces us
      var goal = two ? wv - Math.PI / 2 : sp, d = goal - A.spin; d = Math.atan2(Math.sin(d), Math.cos(d)); A.moving = Math.abs(d) > 0.004; if(K.reduced() || !dt) A.spin = goal; else A.spin += d * (1 - Math.exp(-dt * 7)); var cs = Math.cos(A.spin), sn = Math.sin(A.spin), mid = two ? 2.4 * a2 : 0;
      function lay(v){ return [v[1], -v[0] * sn + v[2] * cs - 0, v[0] * cs + v[2] * sn]; } // the axis runs left to right. A turn, not a mirror
      function lay2(v){ var q = lay(v); return [q[0] - ctr, q[1] - mid, q[2]]; }
      var ctr = 0, rad = 0, bx = [1e9, -1e9, 1e9, -1e9]; [Q].concat(B && tt2() ? [B] : []).forEach(function(R){ R.forEach(function(z){ ['O', 'CB', 'CA', 'N'].forEach(function(k){ var q = lay2(z[k]); rad = Math.max(rad, Math.abs(q[2])); bx = [Math.min(bx[0], q[0]), Math.max(bx[1], q[0]), Math.min(bx[2], q[1]), Math.max(bx[3], q[1])]; }); }); });
      function tt2(){ return S.st.two; }
      var top = sm ? 36 : 54, bot = sm ? 30 : 44, ry = Math.max(bx[3], -bx[2]), u1 = Math.min((G.fw - 12) / (bx[1] - bx[0] + 3.7), (G.fh - top - bot) / (2 * ry + 1.5), sm ? 30 : 46), k1 = !dt || A.cam == null ? 1 : 1 - Math.exp(-dt * 9); if(A.cam == null) A.cam = [u1, 0]; A.cam = [mix(A.cam[0], u1, k1), mix(A.cam[1], (bx[0] + bx[1]) / 2, k1)]; if(Math.abs(A.cam[0] - u1) > 0.05) A.moving = true; ctr = A.cam[1]; var u = A.cam[0], cam = camera(V.rep, u, G.fw / 2, top + (G.fh - top - bot) / 2), L = [], fog = function(z){ return fogOf(z, rad + 1.5); };
      function chain(R, rib, al){
        var P1 = R.map(function(z){ var o = {}, k; for(k in z) o[k] = cam(lay2(z[k])); return o; }), ca = R.map(function(z){ return z.CA; }), i, j;
        function at(i, t){ var a = ca[Math.max(0, i - 1)], b = ca[i], d1 = ca[Math.min(ca.length - 1, i + 1)], e = ca[Math.min(ca.length - 1, i + 2)]; return [0, 1, 2].map(function(k){ return 0.5 * (2 * b[k] + (d1[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d1[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d1[k] + e[k]) * t * t * t); }); }
        for(i = 0; i < ca.length - 1; i++) for(j = 0; j < 7; j++) (function(p, q){ L.push({ z: (p[2] + q[2]) / 2 - 0.55, f: function(c){ c.globalAlpha = 0.5 * al; c.lineCap = 'round'; c.lineWidth = u * 1.05; c.strokeStyle = blend2(rib, fog(p[2])); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.globalAlpha = 1; } }); })(cam(lay2(at(i, j / 7))), cam(lay2(at(i, (j + 1) / 7))));
        P1.forEach(function(z, i){ var bs = [['N', 'CA'], ['CA', 'C'], ['C', 'O'], ['N', 'H'], ['CA', 'CB']]; bs.forEach(function(b){ stick(L, z[b[0]], z[b[1]], b[0] + b[1] === 'NCA' ? [P.phi, P.phi] : b[0] + b[1] === 'CAC' ? [P.psi, P.psi] : [BONDC, BONDC], Math.max(1.8, u * STICK * 1.35), { fog: fog, dbl: b[1] === 'O' && u > 16 }); }); if(P1[i + 1]) stick(L, z.C, P1[i + 1].N, [BONDC, BONDC], Math.max(1.8, u * STICK * 1.35), { fog: fog });
          ['N', 'CA', 'C', 'O', 'H', 'CB'].forEach(function(k){ var e = k === 'CB' ? 'R' : X.ELEMENT(k), r = BALL[e] * u * z[k][3] * (k === 'CB' ? 1.25 : 0.95); if(k === 'CB') r = Math.max(r, sm ? 6.5 : 8.5); L.push({ z: z[k][2], f: function(c){ c.globalAlpha = al; ball(c, z[k][0], z[k][1], r, e, fog(z[k][2])); if(k === 'CB') txt(c, z[k][0], z[k][1] + 0.5, String(i + 1), { s: clamp(r * 1.15, 9, 15), w: 900, halo: false, fg: '#fff' }); c.globalAlpha = 1; } }); }); }); return P1;
      }
      var P1 = chain(Q, P.rib, 1); if(B) chain(B, P.rib2, a2);
      bonds.forEach(function(b){ var p = cam(lay2(b.a)), q = cam(lay2(b.b)); L.push({ z: Math.max(p[2], q[2]) + 0.1, f: function(c){ c.setLineDash([Math.max(3, u * 0.17), Math.max(3, u * 0.13)]); c.lineCap = 'butt'; [[P.halo, u * 0.2 + 2.5], [dark() ? '#8FE3AF' : '#178A4C', Math.max(2.4, u * 0.13)]].forEach(function(z, i){ if(!i) c.setLineDash([]); else c.setLineDash([Math.max(3, u * 0.17), Math.max(3, u * 0.13)]); c.globalAlpha = i ? 1 : 0.55; c.strokeStyle = z[0]; c.lineWidth = z[1]; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }); c.setLineDash([]); c.globalAlpha = 1; } }); });
      // a pair that is closed is closed at every residue: glow at each; or the chain meets itself farther on
      var loc = X.clashes('A', A.phi, A.psi), hits = loc.slice(0, 1), self = null, show = []; if(!loc.length){ self = X.selfHit(Q); if(self) hits = [{ a: 's' + self.x, b: self.y, d: self.d, need: self.need, self: self }]; }
      var g = glow(hits, dt), MAP = { C0: [-1, 'C'], CA0: [-1, 'CA'], O0: [-1, 'O'], N2: [1, 'N'], CA2: [1, 'CA'], H2: [1, 'H'] }; Object.keys(g).forEach(function(k){ var q = g[k].q, v = g[k].v; if(v <= 0) return; for(var i = 0; i < n; i++){ var a = q.self ? [i, q.self.x] : MAP[q.a] ? [i + MAP[q.a][0], MAP[q.a][1]] : [i, q.a], b = q.self ? [i + q.self.j, q.self.y] : MAP[q.b] ? [i + MAP[q.b][0], MAP[q.b][1]] : [i, q.b], pa = P1[a[0]] && P1[a[0]][a[1]], pb = P1[b[0]] && P1[b[0]][b[1]]; if(!pa || !pb) continue; var ra = REAL[a[1].charAt(0)], rb = REAL[b[1].charAt(0)], f = q.need / (ra + rb); cloud(L, pa, ra * f * u, v * 0.8, RED); cloud(L, pb, rb * f * u, v * 0.8, RED); } });
      // which atoms share each bond, each letter at its atom's depth so that nearer atoms cover it
      bonds.forEach(function(b){ [[b.a, 'O'], [b.b, 'H']].forEach(function(z){ var q = cam(lay2(z[0])), r = BALL[z[1]] * u * q[3] * 0.95; if(r >= 7.5) L.push({ z: q[2] + 0.12, f: function(c){ letter(c, q[0], q[1] + 0.5, z[1], clamp(r * 1.1, 9, 16), z[1]); } }); }); });
      draw(c, L);
      hint(c, sm ? 8 : 16, G.fh - (sm ? 12 : 22), G.fw / 2 - 62);
      // a ruler under the coil: one turn, or one residue of a strand. Only while the chain is seen from the side
      var z1 = sm ? 12 : 15, bad = hits.length, facts = !hide('facts');
      if(facts && Math.abs(V.rep.yaw) < 0.4 && !bad){ var turn = h.per > 2.6, w = turn ? h.pitch : h.rise, y = G.fh - bot + (sm ? 0 : 6), xm = G.fw / 2, t = turn ? 'one turn: ' + M.fixed(w, 1) + ' Å' : 'one residue: ' + M.fixed(w, 1) + ' Å', hw = w * u / 2; if(two && a2 > 0.9) y += 2; c.strokeStyle = P.lab; c.lineWidth = 2.2; c.lineCap = 'butt'; c.beginPath(); c.moveTo(xm - hw, y); c.lineTo(xm + hw, y); c.moveTo(xm - hw, y - 5); c.lineTo(xm - hw, y + 5); c.moveTo(xm + hw, y - 5); c.lineTo(xm + hw, y + 5); c.stroke(); txt(c, xm, y + (sm ? 13 : 18), t, { s: z1, w: 900 }); }
      if(facts){ var fm = X.form(Math.round(A.phi), Math.round(A.psi)), T1 = bad ? [[loc.length ? 'Closed: atoms too close' : 'The chain runs into itself', P.bad, P.badF]] : [[fm === 'beta' ? (two ? 'Two strands' : 'Stretched') : h.hand === 'R' ? 'Right-handed' : 'Left-handed', P.ok, P.okF], [X.trim(h.per) + (sm ? ' per turn' : ' residues per turn'), P.lab, P.panel], [(two ? r.bonds.length : bonds.length) + (sm ? ' H-bonds' : ' hydrogen bonds'), P.hb, P.hbF]], wd = T1.map(function(q){ return wid(c, q[0], z1) + z1 * 1.1; }), gap = sm ? 5 : 9, tot = wd.reduce(function(a, b){ return a + b; }, 0) + gap * (T1.length - 1), off = !bV.hidden && G.fw < tot + 250, x = (G.fw - tot) / 2, y1 = (sm ? 17 : 26) + (off ? 0 : 0); if(!bV.hidden) x = Math.max(x, sm ? 44 : 150); T1.forEach(function(q, i){ pill(c, x, y1, q[0], z1, q[1], q[2], 'left'); x += wd[i] + gap; }); }
    }

    /* ---- the map */
    function mapPic(k){ var key = k + (dark() ? 'd' : 'l'); if(MAPS[key]) return MAPS[key]; var m = X.map(k), v = document.createElement('canvas'), q, d, i, j; v.width = v.height = 361; q = v.getContext('2d'); d = q.createImageData(361, 361); for(j = 0; j <= 360; j++) for(i = 0; i <= 360; i++){ var on = m[(360 - j) * 361 + i], col = on ? P.open : P.shut, z = (j * 361 + i) * 4; d.data[z] = col[0]; d.data[z + 1] = col[1]; d.data[z + 2] = col[2]; d.data[z + 3] = 255; } q.putImageData(d, 0, 0); MAPS[key] = v; return v; }
    function panel(c){
      var g = G, sm = g.sm, st = S.st, on = knobsOn(), f = A.phi, q = A.psi, k = st.kind === 'rep' ? 'A' : st.k, i, x, y, hd = g.y0 - g.gy, noM = hide('map'), noP = hide('point');
      c.save(); c.shadowColor = 'rgba(8,24,40,.28)'; c.shadowBlur = 12; c.shadowOffsetY = 3; rr(c, g.gx, g.gy, g.gw, g.gh, sm ? 13 : 18); c.fillStyle = P.panel; c.fill(); c.restore(); rr(c, g.gx, g.gy, g.gw, g.gh, sm ? 13 : 18); c.lineWidth = 2; c.strokeStyle = P.pS; c.stroke();
      c.save(); rr(c, g.x0, g.y0, g.m, g.m, 4); c.clip(); if(noM){ c.fillStyle = 'rgb(' + P.shut + ')'; c.fillRect(g.x0, g.y0, g.m, g.m); } else { c.imageSmoothingEnabled = true; c.drawImage(mapPic(k), g.x0, g.y0, g.m, g.m); } c.lineWidth = 1; c.strokeStyle = P.grid; for(i = -90; i <= 90; i += 90){ c.beginPath(); c.moveTo(px(i), g.y0); c.lineTo(px(i), g.y1); c.moveTo(g.x0, py(i)); c.lineTo(g.x1, py(i)); c.stroke(); } c.restore(); rr(c, g.x0, g.y0, g.m, g.m, 4); c.lineWidth = 1.6; c.strokeStyle = P.pS; c.stroke();
      for(i = -180; i <= 180; i += 90){ var t = i > 0 ? '+' + i : i < 0 ? '−' + -i : '0', e = i === -180 ? 'left' : i === 180 ? 'right' : 'center'; if(g.m < 200 && Math.abs(i) === 90) continue; txt(c, px(i) + (e === 'left' ? -4 : e === 'right' ? 4 : 0), g.y1 + (sm ? 9 : 12), t, { al: e, s: g.tk, w: 700, halo: false, fg: P.pT }); txt(c, g.x0 - (sm ? 4 : 7), py(i) + (i === 180 ? 5 : i === -180 ? -5 : 0), t, { al: 'right', s: g.tk, w: 700, halo: false, fg: P.pT }); }
      if(noM) txt(c, (g.x0 + g.x1) / 2, g.y0 + g.m * 0.5, '?', { s: g.m * 0.24, w: 900, halo: false, fg: P.pS });
      else if(!hide('letters')) [[-60, -45, 'α'], [-120, 130, 'β']].concat(k === 'P' ? [] : [[60, 45, 'αL']]).forEach(function(z){ if(k === 'P' && z[2] === 'β') z = [-66, 140, 'β']; var near = Math.hypot(z[0] - f, z[1] - q) < 24 && !noP, X1 = px(z[0]) + (near ? g.m * (z[0] > 0 ? 0.075 : -0.075) : 0), Y1 = py(z[1]) - (near ? g.m * 0.07 : 0); if(z[2] === 'αL'){ var zz = sm ? 15 : 21, wa = txt(c, X1 - 3, Y1, 'α', { s: zz, w: 900, hw: 3 }); txt(c, X1 - 3 + wa / 2 + 3, Y1 + zz * 0.3, 'L', { s: zz * 0.62, w: 900, hw: 3 }); } else txt(c, X1, Y1, z[2], { s: sm ? 17 : 24, w: 900, hw: 3 }); });
      if(!noP){
        x = px(f); y = py(q); [[P.phi, x, y, x, g.y1], [P.psi, g.x0, y, x, y]].forEach(function(z){ c.setLineDash([4, 4]); c.lineWidth = 2; c.strokeStyle = z[0]; c.beginPath(); c.moveTo(z[1], z[2]); c.lineTo(z[3], z[4]); c.stroke(); c.setLineDash([]); });
        var bad = !hide('state') && !X.open(k, f, q), r = sm ? 10 : 13; c.save(); c.shadowColor = 'rgba(5,20,30,.45)'; c.shadowBlur = 6; c.shadowOffsetY = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore(); c.lineWidth = sm ? 3.4 : 4.4; c.strokeStyle = bad ? '#C4163A' : hide('state') ? '#5B6B78' : '#1A5F9C'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
        if(mapOn()){ c.fillStyle = '#33424D'; for(i = 0; i < 4; i++){ c.save(); c.translate(x, y); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(r * 0.62, 0); c.lineTo(r * 0.28, -r * 0.24); c.lineTo(r * 0.28, r * 0.24); c.closePath(); c.fill(); c.restore(); } }
      }
      var z2 = sm ? 13 : 16.5, yy = g.gy + hd / 2 + 1, xl = on ? Math.max(g.gx + 9, g.kX + (sm ? 25 : 27)) : g.gx + (sm ? 9 : 14); if(!noP){ xl += pill(c, xl, yy, 'φ ' + X.deg(f), z2, P.phi, P.phiF, 'left') + 6; xl += pill(c, xl, yy, 'ψ ' + X.deg(q), z2, P.psi, P.psiF, 'left') + 6; }
      if(!hide('state')){ var op = X.open(k, f, q); pill(c, g.gx + g.gw - (sm ? 9 : 14), yy, op ? 'Open' : 'Closed', z2, op ? P.ok : P.bad, op ? P.okF : P.badF, 'right'); }
      else if(noP) txt(c, g.gx + g.gw / 2, yy, 'φ and ψ hidden', { s: z2, w: 900, halo: false, fg: P.pT });
      if(!on){ txt(c, (g.x0 + g.x1) / 2, g.y1 + (sm ? 22 : 28), 'φ (degrees)', { s: g.tk, w: 900, halo: false, fg: P.phi }); c.save(); c.translate(g.x0 - (sm ? 42 : 54), (g.y0 + g.y1) / 2); c.rotate(-Math.PI / 2); txt(c, 0, 0, 'ψ (degrees)', { s: g.tk, w: 900, halo: false, fg: P.psi }); c.restore(); }
      else { txt(c, g.x0 - (sm ? 14 : 18), g.kY, 'φ', { s: sm ? 17 : 21, w: 900, halo: false, fg: P.phi }); txt(c, g.kX, g.y1 + (sm ? 17 : 22), 'ψ', { s: sm ? 17 : 21, w: 900, halo: false, fg: P.psi }); }
    }

    /* ---- words */
    function words(){
      var st = S.st, q = S.q, rep = st.kind === 'rep', L = X.cause(st.phi, st.psi, rep ? 'A' : st.k, rep, st.two && canTwo()); if(!q) cause.set(L);
      var pr = 'φ ' + X.deg(st.phi) + ', ψ ' + X.deg(st.psi), hid = q && !q.done; cv.setAttribute('aria-label', (rep ? 'A chain of residues that all have the same φ and ψ, in three dimensions, and the Ramachandran map of alanine.' : 'One ' + X.RES[st.k] + ' between two flat peptide groups, in three dimensions, and its Ramachandran map.') + (hide('point') ? ' The angles are hidden. ' + seeText() : ' ' + pr + '.') + (hid ? '' : ' ' + L.slice(2).map(function(z){ return z.t; }).join(', ') + '.'));
      if(!q) say(cause.text()); else if(!q.done && knobsOn()) say(pr + '. ' + (q.p.type === 'free' ? L.slice(2).map(function(z){ return z.t; }).join(', ') : rep ? shapeText() : '') + '.'); refLater();
    }
    function shapeText(){ var h = X.helix(S.st.phi, S.st.psi); return (X.open('A', S.st.phi, S.st.psi) ? '' : 'Atoms too close, ') + X.trim(h.per) + ' residues in a turn, ' + M.fixed(h.rise, 1) + ' ångströms each'; }
    function seeText(){ var h = X.helix(S.st.phi, S.st.psi); return h.per > 2.6 && h.rise < 2 ? 'The chain is a tight coil. Seen from either end it turns ' + (h.hand === 'R' ? 'clockwise' : 'counterclockwise') + ' as it goes away.' : 'The chain is stretched out, with side chains pointing ' + (h.per < 2.6 ? 'to two sides in turn.' : 'three ways in turn.'); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function atPt(){ return G ? [px(S.st.phi), py(S.st.psi) + 14] : [0, 0]; }
    var cue = K.cue(layer, { key: 'bch-bb-pt', text: 'Drag this point', side: 'below', at: atPt });
    var cue2 = K.cue(layer, { key: 'bch-bb-rep', text: 'Drag the point to reshape the chain', side: 'above', at: function(){ return G ? [px(S.st.phi), py(S.st.psi) - 14] : [0, 0]; } });
    var tour = K.tour({ key: 'bch-bb', label: 'Show me how', steps: [
      { id: 'phi', text: 'Drag φ. The orange plate swings around one bond. Watch for atoms that glow: they are too close.', target: function(){ return knobEl(kx); } },
      { id: 'psi', text: 'Drag ψ. The violet plate swings around the other bond.', target: function(){ return knobEl(ky); } },
      { id: 'kind', text: 'Try glycine. With no side chain, far more of the map is open.', target: function(){ return chips.querySelector('[data-c="G"]') || chips; } },
      { id: 'shape', text: 'Now give ten residues the same pair. Try the α helix, then the β strand.', target: function(){ return S.st.kind === 'rep' ? chips.querySelector('[data-c="beta"]') : tabs.el.querySelector('[data-v="rep"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ EX.one = START.one(); S.real = false; if(tab !== 'one'){ tabs.value('one'); setTab('one'); cue.hide(false); } else show(EX.one); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); (v === 'rep' ? cue2 : cue).show(); if(tour.active()) tour.place(); T.event('biochemistry-tool-mode', { tool: SLUG, mode: v }); }
    function show(st){ shot(); S.st = st; A.glow = {}; PQ = null; A.phi = null; bV.hidden = V[st.kind].yaw === HOME[st.kind].yaw && V[st.kind].pitch === HOME[st.kind].pitch; if(!S.q) drawChips(); G = null; layout(true); sync(); words(); run(); }
    var ref = el('div', 'bb-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, q = S.q, o = ''; if(!q){
        o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>';
        if(st.kind === 'one'){ var c = X.clashes(st.k, st.phi, st.psi); o += '<h3 class="ls-title-l">' + X.RES[st.k].charAt(0).toUpperCase() + X.RES[st.k].slice(1) + ' at φ ' + X.deg(st.phi) + ', ψ ' + X.deg(st.psi) + '</h3>' + (c.length ? T.dataTable(['What meets', 'Distance (Å)', 'Needed (Å)'], c.slice(0, 6).map(function(z){ return [X.clashText(z), M.fixed(z.d, 2), M.fixed(z.need, 2)]; }), 'Atoms too close') : '<p>No atoms are too close.</p>'); }
        else { var h = X.helix(st.phi, st.psi); o += '<h3 class="ls-title-l">Every residue at φ ' + X.deg(st.phi) + ', ψ ' + X.deg(st.psi) + '</h3>' + T.dataTable(['Measure', 'This chain', 'α helix', 'β strand'], [['Residues per turn', X.trim(h.per), '3.6', 'about 2'], ['Length per residue', M.fixed(h.rise, 1) + ' Å', '1.5 Å', 'about 3.5 Å'], ['Length per turn', M.fixed(h.pitch, 1) + ' Å', '5.4 Å', 'about 7 Å']], 'This chain beside the two shapes'); }
      }
      ref.innerHTML = o + '<h3 class="ls-title-l">The two angles</h3><p><b>φ</b> turns the bond from N to the α-carbon. <b>ψ</b> turns the bond from the α-carbon to C. The third bond, C to N, is the peptide bond. It stays flat, near 180°.</p><p>Each arrow points the way its angle grows. The rule: look along the bond, near end first. A clockwise turn of the far part is positive. +180° and −180° are the same position, so the edges of the map meet.</p>' +
        '<h3 class="ls-title-l">Pairs to know</h3>' + T.dataTable(['Shape', 'φ', 'ψ'], [['α helix', '−60', '−45'], ['β strand', '−120', '+130'], ['Left-handed helix or turn (αL)', '+60', '+45']], 'About these values') + '<p>A 3₁₀ helix is tighter than an α helix: 3 residues in a turn, and hydrogen bonds 3 residues on. Real helices and strands spread around these numbers. Proline is held near φ −65 by its ring.</p>' +
        '<h3 class="ls-title-l">Which way does a helix turn?</h3><p>Drag the chain until you look along it from one end. If it goes away from you clockwise, it is right-handed. It does not matter which end you choose.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Gray is carbon, blue nitrogen, red oxygen, white hydrogen. Green is the side chain. The balls are small so that you can see. When two atoms come too close, they swell to their real size and glow. <b>Real atom size</b> shows all of them that way.</p><p>In a chain, green dashes are hydrogen bonds from a C=O to an N–H. The numbers count the residues.</p>' +
        '<h3 class="ls-title-l">How the map is made</h3><p>For each of 129,600 pairs, one degree apart, the tool builds the residue and measures the atoms. Blue means that none are closer than the limit for their pair. Open here: alanine ' + M.fixed(X.share('A'), 0) + '%, glycine ' + M.fixed(X.share('G'), 0) + '%, proline ' + M.fixed(X.share('P'), 0) + '%.</p>' + T.dataTable(['Two atoms', 'Limit (Å)'], [['C and C', '2.9'], ['C and N', '2.7'], ['C and O', '2.6'], ['O and O, N and O, N and N', '2.5'], ['H and C, N or O', '2.1'], ['H and H', '1.8']], 'Closest they may come') +
        '<h3 class="ls-title-l">What is simplified</h3><p>Atoms are hard balls, and bond lengths and angles never bend. The limits are the outer ones of Ramachandran’s 1963 work, eased by 0.1 Å. The map in the notes is this same map.</p><p>Real residues do not fill the blue evenly. They crowd around the helix and the strand, because hydrogen bonds and charges matter too. A few sit just outside it. In a real chain the neighbors differ, and the residue before a proline has less room.</p><p>The second strand is put where it makes the most hydrogen bonds. At some pairs its ends touch a little. Strands can also run in the same direction. That is not shown.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'bb-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; V.one = { yaw: HOME.one.yaw, pitch: HOME.one.pitch }; V.rep = { yaw: HOME.rep.yaw, pitch: HOME.rep.pitch }; S.real = false; openQ(); }
    function stateOf(p){ return { kind: p.rep ? 'rep' : 'one', k: p.type === 'who' ? 'G' : p.type === 'table' ? p.rows[0].k : p.k, phi: p.phi, psi: p.psi, two: false }; }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = stateOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; row.hidden = true; show(q.st);
      var form = el('form', 'bb-form'), msg = el('div', 'bb-msg'), sol = el('ol', 'bb-sol'), act = el('div', 'bb-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ if(q.done) return; msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.label){ num = el('label', 'bb-num', '<span class="bb-lab">' + p.label + '</span><span class="bb-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" inputmode="decimal"></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'bb-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'bb-op', '<input type="radio" name="bb-op" value="' + esc(o.key) + '"><span>' + o.t + (o.sub ? ' <small>' + o.sub + '</small>' : '') + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); if(p.type === 'table') l.inp.addEventListener('change', function(){ if(!q.done) pose(o.key); }); }); form.appendChild(fs); }
      function pose(key){ var x = p.rows.filter(function(z){ return z.show === key; })[0]; if(S.st.k !== x.k){ S.st.k = q.done || p.ask !== 'gly' ? x.k : 'A'; } goTo(x.phi, x.psi); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri bb-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(!inp && !p.options) return [S.st.phi, S.st.psi]; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = X.trim(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        var mine = [S.st.phi, S.st.psi], drag = p.type === 'free' || p.type === 'shape', at = drag ? (shown ? p.key : mine) : null, ans = drag ? 'φ ' + X.deg(at[0]) + ', ψ ' + X.deg(at[1]) + (p.type === 'free' ? ' has no clash' : ' does it') : p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : X.trim(p.key) + (p.unit ? ' ' + p.unit : '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(!inp) act.appendChild(btn('Open this pair in Explore', 'bb-quiet', function(){ var st = S.st; tab = st.kind; EX[tab] = { kind: tab, k: st.k, phi: st.phi, psi: st.psi, two: false }; tabs.value(tab); go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'bb-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('biochemistry-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        // now the picture shows why: the map comes back, and the residue that matters stands at the pair
        shot(); if(p.type === 'who'){ S.st.k = p.answer === 'G' ? 'A' : p.answer === 'none' ? 'G' : 'P'; row.hidden = false; bS.hidden = false; drawChips(); }
        if(p.type === 'table'){ var hit = p.rows.filter(function(z){ return z.show === p.answer; })[0]; S.st.k = p.ask === 'odd' || p.ask === 'gly' ? 'A' : hit.k; if(p.ask === 'gly'){ row.hidden = false; drawChips(); } goTo(hit.phi, hit.psi); }
        q.place(); G = null; layout(true); sync(); if(drag && shown) goTo(p.key[0], p.key[1]); else change(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); (tab === 'rep' ? cue2 : cue).show(); }
      refHtml(); if(user) T.event('biochemistry-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'bb-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.one); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__bb = { S: S, A: A, G: function(){ return G; }, V: V, busy: function(){ return !!raf && !!busy(); }, q: function(){ return S.q; }, set: set, goTo: goTo, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
