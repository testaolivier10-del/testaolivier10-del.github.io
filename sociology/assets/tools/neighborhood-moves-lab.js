/* Neighborhood Moves Lab (sociology/tools/neighborhood-moves-lab.html): docs/tools-v2-neighborhood-moves-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a sorted map does not tell you its cause. Mild wishes can draw one, and so can a rule that shuts a door.
   One town of 144 houses seen from above. A household is its flag, blue or orange (never a kind of person); vans carry it from house to house, and an
   empty house stands dark with a sign. Tab 1: every household wants some neighbors with its flag. Tab 2: nobody wishes anything, but a law, deeds or
   lenders close one side to orange flags. The board at the foot says what US cities did; it is part of the picture on purpose.
   On a narrow screen the same town is drawn turned (rows and columns swapped), so every house keeps its neighbors.
   Model: SgyMath.neighborhoodMovesLab. The numbers are counted from the households that stand in a house (hh). Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.SgyTools, M = window.SgyMath, K = window.LevlKit2, X = M && M.neighborhoodMovesLab;
  if(!T || !X) return;
  var SLUG = 'neighborhood-moves-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2A33', FLAG = ['#2563C9', '#F07C1E'], FDK = ['#173F86', '#A94E08'], PAT = '#5B3A8E', DOOR = '#A8261C'; // two flags, the pattern (violet), the closed door (red)
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }
  function tree(c, x, y, h, k){ c.fillStyle = 'rgba(30,60,30,.22)'; c.beginPath(); c.ellipse(x + h * 0.1, y, h * 0.36, h * 0.1, 0, 0, 7); c.fill(); c.fillStyle = '#6F5138'; c.fillRect(x - h * 0.05, y - h * 0.4, h * 0.1, h * 0.4); [[0, -0.68, 0.3, '#4B8550'], [-0.17, -0.52, 0.22, '#3F7546'], [0.17, -0.52, 0.23, '#5A985B'], [0.03, -0.84, 0.19, '#6CAB69']].forEach(function(b, i){ c.fillStyle = b[3]; c.beginPath(); c.arc(x + b[0] * h, y + b[1] * h, b[2] * h * (k || 1), 0, 7); c.fill(); }); }
  function house(c, w, h, i, home){ // front of a house, feet on y = 0, from x = 0 to w; home: somebody lives here
    var body = [['#F3E7D3', '#D9C7A8'], ['#E9DCD3', '#CBB8AB'], ['#EFEBDD', '#CFC8B2'], ['#DDE3E0', '#BAC4C0'], ['#EBD9C4', '#CDB493']][i % 5], roof = ['#7B4A3C', '#5E5A63', '#8A5B40', '#4E5F6B', '#6B4B4B'][(i * 3) % 5], eh = h * 0.56, two = i % 3 === 0; if(!home){ body = ['#CFCBC2', '#AFAAA0']; roof = '#77736E'; }
    c.fillStyle = 'rgba(25,45,25,.24)'; c.beginPath(); c.ellipse(w * 0.54, 0, w * 0.54, h * 0.07, 0, 0, 7); c.fill(); if(i % 2){ c.fillStyle = roof; c.fillRect(w * 0.7, -h * 0.98, w * 0.1, h * 0.3); }
    c.fillStyle = lg(c, 0, 0, w, 0, body); c.fillRect(w * 0.06, -eh, w * 0.88, eh); c.fillStyle = lg(c, 0, -h, 0, -eh, [roof, roof]); c.beginPath(); c.moveTo(-w * 0.02, -eh); if(two){ c.lineTo(w * 0.5, -h * 0.98); } else { c.lineTo(w * 0.2, -h * 0.9); c.lineTo(w * 0.8, -h * 0.9); } c.lineTo(w * 1.02, -eh); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, -eh - h * 0.05, w, h * 0.03);
    c.fillStyle = home ? '#5A3B2A' : '#6E6A64'; c.fillRect(w * 0.41, -eh * 0.68, w * 0.17, eh * 0.68); [0.14, 0.68].forEach(function(q){ c.fillStyle = '#fff'; c.fillRect(w * q - 0.8, -eh * 0.76, w * 0.19 + 1.6, eh * 0.4); c.fillStyle = home ? '#FFE28C' : '#59636B'; c.fillRect(w * q, -eh * 0.76 + 0.8, w * 0.19, eh * 0.4 - 1.6); if(!home){ c.strokeStyle = '#9A9489'; c.lineWidth = Math.max(0.8, w * 0.025); c.beginPath(); c.moveTo(w * q, -eh * 0.74); c.lineTo(w * (q + 0.19), -eh * 0.38); c.stroke(); } });
  }
  function pennant(c, x, y, h, f, t){ // a pole with a flag that waves
    var w = h * 0.62, a = Math.sin(t) * h * 0.045; c.strokeStyle = '#5B4A3A'; c.lineWidth = Math.max(1.1, h * 0.05); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.fillStyle = FLAG[f]; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(1, h * 0.05); c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + w * 0.5, y - h - h * 0.07 + a, x + w, y - h + a); c.lineTo(x + w, y - h * 0.54 + a); c.quadraticCurveTo(x + w * 0.5, y - h * 0.62 + a, x, y - h * 0.52); c.closePath(); c.stroke(); c.fill();
  }
  function van(c, x, y, h, f, left, t){ var w = h * 1.75; c.save(); c.translate(x, y + Math.sin(t * 22) * h * 0.015); if(left) c.scale(-1, 1); c.fillStyle = 'rgba(20,30,30,.28)'; c.beginPath(); c.ellipse(0, 0, w * 0.54, h * 0.1, 0, 0, 7); c.fill(); rr(c, -w * 0.5, -h, w * 0.68, h * 0.84, h * 0.07); c.fillStyle = '#FBFAF5'; c.fill(); c.strokeStyle = 'rgba(40,50,60,.45)'; c.lineWidth = Math.max(0.7, h * 0.03); c.stroke(); c.fillStyle = FLAG[f]; c.fillRect(-w * 0.5, -h * 0.72, w * 0.68, h * 0.32); c.beginPath(); c.moveTo(w * 0.19, -h * 0.76); c.lineTo(w * 0.36, -h * 0.76); c.lineTo(w * 0.5, -h * 0.42); c.lineTo(w * 0.5, -h * 0.16); c.lineTo(w * 0.19, -h * 0.16); c.closePath(); c.fillStyle = FDK[f]; c.fill(); c.fillStyle = '#CDE8F3'; c.beginPath(); c.moveTo(w * 0.24, -h * 0.68); c.lineTo(w * 0.34, -h * 0.68); c.lineTo(w * 0.44, -h * 0.43); c.lineTo(w * 0.24, -h * 0.43); c.closePath(); c.fill(); [-0.3, 0.32].forEach(function(q){ c.fillStyle = '#20282E'; c.beginPath(); c.arc(w * q, -h * 0.13, h * 0.15, 0, 7); c.fill(); c.fillStyle = '#B9C2C8'; c.beginPath(); c.arc(w * q, -h * 0.13, h * 0.06, 0, 7); c.fill(); }); c.restore(); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var TABS = [{ value: 'wish', label: 'Wishes', short: 'Wishes' }, { value: 'years', label: 'A closed door', short: 'A closed door' }];
    function byId(L, id){ return L.filter(function(q){ return q.id === id; })[0]; }
    var EX = { tab: 'wish', wish: { kind: 'wish', w: 0.3, from: 'mixed', seed: 1, m: 0 }, years: { kind: 'years', door: 'deed', end: 'stays', seed: 1, t: 0 } };
    function prep(v){ if(v.kind === 'wish') v.run = X.wishRun(v.seed, v.w, v.from); if(v.kind === 'years') v.run = X.yearRun(v.seed, v.door, v.end); return v; } prep(EX.wish); prep(EX.years);
    var S = { mode: 'explore', q: null, v: EX.wish }, G = null, dpr = 1, font = 'sans-serif', bg = null, ART = {}, now0 = 0, raf = 0, last = 0, seen = true, FADE = null, spoke = true, play = null, hh = [], tap = -1;
    for(var i0 = 0; i0 < X.H; i0++) hh.push({ lot: -1, van: null });

    /* ---- the stage */
    var WHY = { wish: 'See how mild wishes can divide a town', years: 'See how a closed door divides a town where nobody minds' };
    var stage = el('div', 'nm-stage'), head = K.head({ purpose: WHY.wish, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'Two causes', value: 'wish', items: TABS, big: true, onChange: function(v){ goTab(v); T.event('sociology-tool-use', { tool: SLUG, what: 'tab-' + v }); } });
    var scene = el('div', 'nm-scene', '<svg class="nm-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="nm-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'nm-below'); below.hidden = true;
    var cause = K.cause({ label: 'What happened, and why' }), why = el('div', 'nm-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'nm-bar'), sel = el('select', 'nm-sel'), sel2 = el('select', 'nm-sel nm-sel2'), run1 = el('button', 'nm-play'), again = el('button', 'nm-again', 'Another town'); run1.type = again.type = 'button'; [sel, sel2, again, run1].forEach(function(x){ bar.appendChild(x); }); layer.el.appendChild(bar); sel2.setAttribute('aria-label', 'How long the rule lasts'); sel2.innerHTML = X.ENDS.map(function(q){ return '<option value="' + q.id + '">' + q.chip + '</option>'; }).join('');
    var plq = el('div', 'nm-plaque', '<p></p><button type="button">See a closed door</button>'); layer.el.appendChild(plq); plq.querySelector('button').addEventListener('click', function(){ goTab('years'); T.event('sociology-tool-use', { tool: SLUG, what: 'plaque' }); });
    sel.addEventListener('change', function(){ halt(); first(); var v = S.v; if(v.kind === 'wish'){ var q = byId(X.CASES, sel.value); if(!q) return; v.w = q.w; v.from = q.from; v.m = 0; } else { v.door = sel.value; v.t = 0; } prep(v); change('swap'); T.event('sociology-tool-use', { tool: SLUG, what: 'preset-' + sel.value }); });
    sel2.addEventListener('change', function(){ halt(); first(); S.v.end = sel2.value; prep(S.v); change(); T.event('sociology-tool-use', { tool: SLUG, what: 'end-' + sel2.value }); });
    again.addEventListener('click', function(){ halt(); first(); var v = S.v; v.seed = v.seed % 60 + 1; v.m = 0; prep(v); change('swap'); T.event('sociology-tool-use', { tool: SLUG, what: 'another-town' }); });
    run1.addEventListener('click', function(){ if(play){ halt(); sync(); told2(); return; } first(); var v = S.v, w = v.kind === 'wish'; K.markUsed && K.markUsed('sgy-nm-go'); tour.did(w ? 'go' : 't'); if(w ? v.m >= v.run.moves.length : v.t >= X.YEARS){ v.m = v.t = 0; if(!K.reduced()) change('swap'); } if(K.reduced()){ if(w) v.m = v.run.moves.length; else v.t = X.YEARS; change(); return; } var n = v.run.moves.length; aim(0.25); play = { v: v, c: w ? v.m : v.t, rate: w ? n / clamp(n * 0.17, 2.5, 8.5) : X.YEARS / 15 }; spoke = false; sync(); run(); });
    function halt(){ play = null; }
    function told2(){ spoke = false; run(); }
    var kW = K.drag(layer, { key: 'sgy-nm-wish', label: 'Like neighbors each household wants', min: 0, max: 0.5, step: 0.1, value: 0.3, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v ? 'at least ' + X.tenths(Math.round(v * 10) / 10) : 'none'; }, onInput: function(v){ if(S.v.kind !== 'wish') return; halt(); first(); var q = S.v; q.w = Math.round(v * 10) / 10; q.m = 0; prep(q); tour.did('w'); change('swap'); } }); kW.el.classList.add('is-wish');
    var kT = K.drag(layer, { key: 'sgy-nm-years', label: 'Years', min: 0, max: X.YEARS, step: 1, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v + ' years'; }, onInput: function(v){ if(S.v.kind !== 'years') return; halt(); first(); S.v.t = v; tour.did('t'); change(); } }); kT.el.classList.add('is-years');
    function first(){ cue.hide(true); tap = -1; }
    function sync(){
      var v = S.v, ex = !S.q, w = v.kind === 'wish'; bar.hidden = !ex; plq.hidden = !ex; sel2.hidden = w; again.hidden = !w; kW.hide(!ex || !w); kT.hide(!ex || w); if(!ex) return;
      if(sel.getAttribute('data-k') !== v.kind){ sel.setAttribute('data-k', v.kind); sel.setAttribute('aria-label', w ? 'A town to start from' : 'What closes Oak Side'); sel.innerHTML = (w ? X.CASES : X.DOORS).map(function(q){ return '<option value="' + q.id + '">' + q.chip + '</option>'; }).join('') + (w ? '<option value="own" hidden>Your own wish</option>' : ''); }
      if(w){ var c = X.CASES.filter(function(q){ return q.w === v.w && q.from === v.from; })[0]; sel.value = c ? c.id : 'own'; kW.value(v.w); } else { sel.value = v.door; sel2.value = v.end; sel2.disabled = v.door === 'none'; kT.value(v.t); }
      run1.disabled = w && !v.run.moves.length; run1.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (play ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' : '<path d="M7 4.5v15l12.5-7.5z"/>') + '</svg><span>' + (play ? 'Stop' : w ? run1.disabled ? 'Nobody moves' : 'Let them move' : 'Play 40 years') + '</span>';
      var real = w ? 'This town has only wishes. In US cities laws, deeds and lenders kept Black families out of most areas for decades.' : v.door !== 'none' && v.end !== 'stays' && v.t > X.END ? X.REAL.ended : X.REAL[v.door], p = plq.querySelector('p'); if(p.textContent !== real) p.textContent = real; plq.querySelector('button').hidden = !w;
    }
    function goTab(t){ halt(); tap = -1; EX.tab = t; S.v = EX[t]; tabs.value(t); head.purpose(WHY[t]); show(); cue.hide(false); if(!K.used(t === 'wish' ? 'sgy-nm-go' : 'sgy-nm-years')) cue.show(); refHtml(); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(land){ scene.style.height = '430px'; return; }
      if(S.q){ scene.style.height = (ph ? 580 : 520) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = (ph ? 748 : clamp(Math.round(vh - Math.min(top, vh * 0.4) - 104), 600, 700)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var v = S.v, ex = !S.q, yrs = v.kind === 'years', low = (window.innerHeight || 800) < 540, land = W >= 700 && low, wide = W >= 960 || land, g = { W: W, H: H, nar: W < 620, ex: ex, flip: W < 620, land: land, idx: v.kind === 'index' }; bar.classList.toggle('is-land', land);
      if(ex){ var pp = plq.querySelector('p'), said = pp.textContent, tall = 0; plq.style.minHeight = ''; (yrs ? ['law', 'deed', 'loan', 'none', 'ended'].map(function(k){ return X.REAL[k]; }) : [said]).forEach(function(t){ pp.textContent = t; tall = Math.max(tall, plq.offsetHeight); }); pp.textContent = said; plq.style.minHeight = tall + 'px'; } // room for the longest text, so that the town never shifts
      var up = g.nar && ex ? plq.offsetHeight + 6 : 0; plq.style.top = up ? '6px' : ''; plq.style.bottom = up ? 'auto' : ''; bar.style.top = up ? up + 6 + 'px' : ''; // on a phone the board stands on top, or it would lie under the fold
      var bh = bar.hidden ? 0 : bar.offsetHeight + 10 + up; g.knob = ex; g.ky = wide ? 52 : bh + 44; g.kx = wide ? [bar.offsetLeft + bar.offsetWidth + 56, W - 60] : [g.nar ? 40 : 56, W - (g.nar ? 40 : 60)]; g.pills = ex ? (wide ? Math.max(82, bh) : g.ky + 24) : 6; g.names = !g.flip && (yrs || g.idx || v.door) || g.flip && g.idx; g.full = S.q && window.innerWidth >= 1000 ? 46 : 0;
      g.y0 = g.pills + (ex ? (g.nar ? 28 : 36) : 4) + (g.names ? (g.nar ? 18 : 26) : 0) + (g.nar ? 2 : 6); g.y1 = H - (ex && !up ? plq.offsetHeight + 12 : g.nar ? 6 : 12); g.x0 = g.nar ? 5 : 16; g.x1 = W - (g.nar ? 5 : 16) - g.full;
      var st = g.nar ? 9 : 18, mid = g.flip ? (yrs || v.door ? 24 : g.idx ? 18 : 12) : 40, cs = g.flip && g.idx ? 18 : st, gc = function(c){ return (c > 3 ? cs : 0) + (c > 7 ? mid : 0) + (c > 11 ? cs : 0); }, gr = function(r){ return (r > 2 ? st : 0) + (r > 5 ? st : 0); }, LC = 2 * cs + mid, LR = 2 * st, wx = g.x1 - g.x0, hy = g.y1 - g.y0;
      g.cw = g.flip ? (wx - LR) / X.R : (wx - LC) / X.C; g.ch = g.flip ? (hy - LC) / X.C : (hy - LR) / X.R; g.lot = []; for(var j = 0; j < X.N; j++){ var c = j % X.C, r = Math.floor(j / X.C); g.lot.push(g.flip ? { x: g.x0 + r * g.cw + gr(r), y: g.y0 + c * g.ch + gc(c) } : { x: g.x0 + c * g.cw + gc(c), y: g.y0 + r * g.ch + gr(r) }); }
      g.vs = g.flip ? [3, 6].map(function(r){ return g.x0 + r * g.cw + gr(r) - st / 2; }) : [4, 8, 12].map(function(c){ return g.x0 + c * g.cw + gc(c) - (c === 8 ? mid : cs) / 2; }); g.hs = g.flip ? [4, 8, 12].map(function(c){ return g.y0 + c * g.ch + gc(c) - (c === 8 ? mid : cs) / 2; }) : [3, 6].map(function(r){ return g.y0 + r * g.ch + gr(r) - st / 2; }); g.st = st; g.mid = mid; g.cs = cs; g.hh = Math.min(g.ch * 0.8, g.cw * 0.8); g.hw = Math.min(g.cw * 0.54, g.hh * 1.2); g.fl = Math.min(g.hh * 0.98, g.cw * 0.6);
      var had = !!G; G = g; bg = null; ART = {}; place(); if(had) hh.forEach(function(q){ if(q.van) q.van.r = route(q.van.from, q.van.to); }); else aim(0, true); paint(); // a new height does not stop the vans
    }
    function foot(j){ var q = G.lot[j]; return [q.x + G.cw * 0.5, q.y + G.ch * 0.93]; }
    function place(){ if(!G) return; [kW, kT].forEach(function(k){ k.place([G.kx[0], G.ky, G.kx[1], G.ky]); }); if(cue.active()) cue.place(); }

    /* ================================================================ who lives where, and who is on the road */
    function goal(){ var v = S.v; if(v.kind === 'wish') return X.at(v.run, v.m); if(v.kind === 'years') return X.at(v.run, v.run.upto[v.t]); return v.pos; }
    function route(a, b){ var p = foot(a), q = foot(b), m = (p[0] + q[0]) / 2, xs = G.vs.reduce(function(u, x){ return Math.abs(x - m) < Math.abs(u - m) ? x : u; }), pts = Math.abs(p[1] - q[1]) < 1 ? [p, q] : [p, [xs, p[1]], [xs, q[1]], q], L = 0; for(var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return { pts: pts, L: L }; }
    function aim(late, jump){ // send every household that is not where it should be
      if(!G) return; var pos = goal(); hh.forEach(function(q, h){ var to = pos[h] == null ? -1 : pos[h]; if(jump || to < 0 || q.lot < 0){ q.lot = to; q.van = null; return; } var dest = q.van ? q.van.to : q.lot; if(dest === to) return; q.van = { from: q.van ? q.van.from : q.lot, to: to, k: 0, w: late ? rnd(h, 5) * late : 0, d: 0.95 }; if(q.van.from === to){ q.lot = to; q.van = null; return; } q.van.r = route(q.van.from, to); });
    }
    function rest(){ var L = []; for(var j = 0; j < X.N; j++) L.push(-1); hh.forEach(function(q, h){ if(q.lot >= 0 && !(q.van && q.van.w <= 0)) L[q.lot] = h; }); return L; } // who stands in which house now
    function moving(){ return hh.some(function(q){ return q.van; }); }
    function settled(){ return !play && !moving(); }

    /* ================================================================ change */
    function change(all){ // all: true, at once; 'swap', another town or a fresh start fades in (nobody drives, since nobody moved)
      sync(); if(!G) layout(true); if(!G) return; var still = K.reduced() || all === 'swap'; if(still && all !== true){ var q = document.createElement('canvas'); q.width = cv.width; q.height = cv.height; q.getContext('2d').drawImage(cv, 0, 0); FADE = { v: q, t: 0 }; }
      aim(0.5, all || still); aria(); if(all || still) told(); else if(!S.q && !settled()) cause.say('Families are moving.'); paint(); spoke = !!(all || still); run();
    }
    function told(){ if(S.q) return; var v = S.v, pos = goal(), l; if(v.kind === 'wish') l = X.lineWish(v.w, v.from, v.m, v.run.moves.length, X.share(v.run.start), X.share(pos), X.unhappy(pos, v.w).length); else l = X.lineYears(v.door, v.end, v.t, X.share(v.run.start), X.share(pos), X.share(X.at(v.run, v.run.upto[X.END]))); cause.say(l); say(X.plain(l)); aria(); }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var still = K.reduced(), done = settled(); if(done && !FADE && last && t - last < 40){ raf = requestAnimationFrame(tick); return; }
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, v = S.v; last = t; if(!still) now0 += dt; if(FADE){ FADE.t += dt / 0.32; if(FADE.t >= 1) FADE = null; }
      hh.forEach(function(q){ var a = q.van; if(!a) return; if(a.w > 0){ a.w -= dt; return; } a.k = Math.min(1, a.k + dt / a.d); if(a.k >= 1){ q.lot = a.to; q.van = null; } });
      if(play && play.v === v){ play.c += dt * play.rate; var w = v.kind === 'wish', top = w ? v.run.moves.length : X.YEARS, n = Math.min(top, Math.floor(play.c)); if(n !== (w ? v.m : v.t)){ if(w) v.m = n; else v.t = n; aim(w ? 0 : 0.35); if(!w){ kT.value(n); if(n === X.END + 1) sync(); } cause.say(w ? 'Families are moving.' : 'The years pass, and families move.'); } if(n >= top){ halt(); sync(); } }
      if(!spoke && settled()){ spoke = true; told(); }
      paint(); if(seen && !document.hidden && (!still || FADE || !settled())) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting: words */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = Math.max(3, px * 0.28); c.strokeStyle = 'rgba(255,255,255,.9)'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wd(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function fit(c, t, px, w){ while(px > 9.5 && wd(c, t, px) > w) px -= 0.5; return px; }
    function pill(c, t, x, y, px, bgc, col, ln, max, al){ px = fit(c, t, px, (max || 999) - px * 1.1); var w = wd(c, t, px) + px * 1.1, h = px * 1.6; if(al === 'left') x += w / 2; if(al === 'right') x -= w / 2; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = bgc; c.fill(); if(ln){ c.lineWidth = 2; c.strokeStyle = ln; c.stroke(); } text(c, t, x, y + 0.5, px, col, 'center'); return w; }
    function canvas(w, h, f){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); f(c); return v; }
    function art(key, w, h, f){ return ART[key] || (ART[key] = { v: canvas(w, h, f), w: w, h: h }); }

    /* ================================================================ painting: the town */
    function ground(){
      return canvas(G.W, G.H, function(c){
        var W = G.W, H = G.H, i, j; c.fillStyle = lg(c, 0, 0, 0, H, ['#BFE0EF', '#A9CF9B', '#94C283']); c.fillRect(0, 0, W, H); if(!S.q){ c.fillStyle = lg(c, 0, 0, 0, G.pills + 20, ['#8EC8E8', '#CFE9F2']); c.fillRect(0, 0, W, G.pills - 6); c.fillStyle = '#A8CDA0'; c.beginPath(); c.moveTo(0, G.pills + 8); for(i = 0; i <= W; i += 14) c.lineTo(i, G.pills - 8 - Math.sin(i / W * 9) * 5 - Math.sin(i / W * 23) * 3); c.lineTo(W, G.pills + 8); c.closePath(); c.fill(); }
        for(i = 0; i < 260; i++){ c.fillStyle = i % 2 ? 'rgba(255,255,220,.13)' : 'rgba(40,90,40,.1)'; c.beginPath(); c.ellipse(rnd(i, 1) * W, G.pills + 8 + rnd(i, 2) * (H - G.pills), 5 + rnd(i, 3) * 16, 2 + rnd(i, 4) * 4, 0, 0, 7); c.fill(); }
        // lanes in front of every row, then the streets
        c.fillStyle = '#C9C3B4'; for(j = 0; j < (G.flip ? X.C : X.R); j++){ var q = G.lot[G.flip ? j : j * X.C]; c.fillRect(0, q.y + G.ch * 0.88, W, G.ch * 0.13); }
        function road(x, y, w, h, big){ c.fillStyle = '#7C858B'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,255,255,.35)'; if(w > h){ c.fillRect(x, y, w, 1); c.fillRect(x, y + h - 1, w, 1); } else { c.fillRect(x, y, 1, h); c.fillRect(x + w - 1, y, 1, h); } c.strokeStyle = big ? '#FFE9A8' : 'rgba(255,255,255,.75)'; c.lineWidth = big ? 2 : 1.2; c.setLineDash([8, 7]); c.beginPath(); if(w > h){ c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); } else { c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); } c.stroke(); c.setLineDash([]); }
        var t0 = G.y0 - 4, tb = S.q ? H - t0 : H - t0; G.hs.forEach(function(y, k){ var m = G.flip && k === 1, w = (m ? G.mid : G.flip ? G.cs : G.st) - 4; road(0, y - w / 2, W, w, m); }); G.vs.forEach(function(x, k){ var m = !G.flip && k === 1, w = (m ? G.mid : G.flip ? G.st : G.cs) - 4; road(x - w / 2, t0, w, tb, m); });
        if(!G.flip) for(i = 0; i < 9; i++) tree(c, G.vs[1], G.lot[i * X.C].y + G.ch * 0.9, Math.min(G.ch * 0.62, 34));
      });
    }
    function lotPaint(c, j, h, sad){
      var q = G.lot[j], x = q.x, y = q.y, w = G.cw, hg = G.ch, f = h >= 0 ? X.flag(h) : -1, by = y + hg * 0.84, hx = x + Math.max(w * 0.09, (w - G.hw - G.fl * 0.62) / 2); rr(c, x + 1.5, y + hg * 0.12, w - 3, hg * 0.76, Math.min(6, hg * 0.14)); c.fillStyle = f < 0 ? 'rgba(214,204,176,.75)' : f ? 'rgba(255,176,102,.62)' : 'rgba(126,172,240,.62)'; c.fill();
      if(rnd(j, 8) < 0.5 && !sad){ var th = Math.min(hg, w * 0.8) * (0.36 + rnd(j, 7) * 0.14), B1 = art('t' + j, th * 1.2, th * 1.25, function(k){ tree(k, th * 0.6, th * 1.12, th); }); c.drawImage(B1.v, x + th * 0.42 - th * 0.6, y + hg * 0.62 - th * 1.12, B1.w, B1.h); }
      var A = art('h' + (j % 15) + (f >= 0), G.hw * 1.2, G.hh * 1.12, function(k){ k.translate(G.hw * 0.08, G.hh * 1.04); house(k, G.hw, G.hh, j % 15, f >= 0); }); c.drawImage(A.v, hx - G.hw * 0.08, by - G.hh * 1.04, A.w, A.h);
      if(f >= 0) pennant(c, hx + G.hw * 1.03, by, G.fl, f, now0 * 2.2 + j); else { var sw = Math.min(w * 0.3, hg * 0.42), sx = hx + G.hw * 1.02; c.fillStyle = '#6B5A48'; c.fillRect(sx + sw * 0.42, by - hg * 0.3, Math.max(1, sw * 0.1), hg * 0.3); rr(c, sx, by - hg * 0.46, sw, hg * 0.24, 1.5); c.fillStyle = '#FFFDF4'; c.fill(); c.strokeStyle = '#7A6A58'; c.lineWidth = 0.8; c.stroke(); c.fillStyle = '#7A6A58'; c.fillRect(sx + sw * 0.2, by - hg * 0.36, sw * 0.6, Math.max(1, hg * 0.04)); }
      if(sad){ var b = Math.min(hg * 0.3, w * 0.2), bx = x + w * 0.1, hop = K.reduced() ? 0 : Math.max(0, Math.sin(now0 * 5 + j)) * b * 0.12; [[0, 0, 1], [b * 0.92, 0, 0.8], [b * 0.2, -b * 0.95, 0.75]].forEach(function(k){ var s1 = b * k[2]; c.fillStyle = '#C98F4E'; c.fillRect(bx + k[0], by - s1 + k[1] - hop, s1, s1); c.strokeStyle = '#6E4720'; c.lineWidth = Math.max(0.7, b * 0.07); c.strokeRect(bx + k[0], by - s1 + k[1] - hop, s1, s1); c.fillStyle = '#EBD3A8'; c.fillRect(bx + k[0] + s1 * 0.38, by - s1 + k[1] - hop, s1 * 0.24, s1); }); }
    }
    function deedOn(c, j){ var q = G.lot[j], u = Math.min(G.ch * 0.4, G.cw * 0.26), x = q.x + G.cw * 0.03, y = q.y + G.ch * 0.42; rr(c, x, y, u * 0.86, u, 1.5); c.fillStyle = '#FFFBEA'; c.fill(); c.strokeStyle = DOOR; c.lineWidth = Math.max(1, u * 0.1); c.stroke(); c.fillStyle = '#8C7B62'; for(var i = 0; i < 2; i++) c.fillRect(x + u * 0.16, y + u * (0.22 + i * 0.2), u * 0.54, Math.max(0.8, u * 0.07)); c.fillStyle = DOOR; c.beginPath(); c.arc(x + u * 0.6, y + u * 0.78, u * 0.14, 0, 7); c.fill(); }
    function half(o){ var a = G.lot[o ? 8 : 0], b = G.lot[(X.R - 1) * X.C + (o ? 15 : 7)]; return [a.x - 3, a.y - 2, b.x + G.cw + 3, b.y + G.ch + 2]; }
    function gates(c){ // what shuts Oak Side, drawn where it works
      var v = S.v, d = v.door, i, on = d && d !== 'none' && (v.kind !== 'years' || v.end === 'stays' || v.t <= X.END), yr = v.kind === 'years' ? v.t : v.year || 0; if(!d || d === 'none' || S.q && !v.gate) return on;
      if(on && d === 'deed'){ for(i = 0; i < X.N; i++) if(X.shut('deed', i, yr)) deedOn(c, i); return on; }
      if(on && d === 'loan'){ var m = half(0); c.fillStyle = 'rgba(190,30,20,.13)'; rr(c, m[0], m[1], m[2] - m[0], m[3] - m[1], 8); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = G.nar ? 5 : 7; c.stroke(); c.strokeStyle = '#C8231A'; c.lineWidth = G.nar ? 3 : 4.5; c.stroke(); return on; }
      var n = G.flip ? 6 : 6, k; for(k = 0; k < n; k++){ var x = G.flip ? G.x0 + (k + 0.5) / n * (G.x1 - G.x0) : G.vs[1] + G.mid * 0.32, y = G.flip ? G.hs[1] + G.mid * 0.46 : G.y0 + (k + 0.6) / n * (G.y1 - G.y0), L = G.flip ? (G.x1 - G.x0) / n * 0.72 : G.ch * 0.9; if(!on) continue; c.save(); c.translate(x, y); if(!G.flip) c.rotate(PI / 2); rr(c, -L / 2, -3.5, L, 7, 3); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = DOOR; for(i = -L / 2; i < L / 2; i += 12){ c.beginPath(); c.moveTo(i, 4); c.lineTo(i + 6, 4); c.lineTo(i + 10, -4); c.lineTo(i + 4, -4); c.closePath(); c.fill(); } c.restore(); c.strokeStyle = 'rgba(60,10,5,.7)'; c.lineWidth = 1; rr(c, -L / 2, -3.5, L, 7, 3); c.stroke(); c.restore(); } return on;
    }
    function ring(c, j, col, lw){ var q = G.lot[j]; rr(c, q.x + 1, q.y + 1, G.cw - 2, G.ch - 1, 6); c.strokeStyle = '#fff'; c.lineWidth = lw + 2.5; c.stroke(); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
    function around(c, j){ var x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; [j].concat(X.NB[j]).forEach(function(k){ var q = G.lot[k]; x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x + G.cw); y1 = Math.max(y1, q.y + G.ch); }); rr(c, x0 - 1, y0, x1 - x0 + 2, y1 - y0 + 1, 9); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = G.nar ? 4 : 5.5; c.stroke(); c.strokeStyle = PAT; c.lineWidth = G.nar ? 2 : 3; c.setLineDash([7, 5]); c.stroke(); c.setLineDash([]); }
    function paint(){
      if(!G) return; var c = cx, v = S.v, i, L = rest(), done = S.q && S.q.done, on; if(!bg) bg = ground(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var sad = {}; if(v.kind === 'wish') L.forEach(function(h, j){ if(h >= 0 && X.short(X.around(L, j, X.flag(h)), v.w)) sad[j] = 1; }); var ord = G.ord || (G.ord = G.lot.map(function(q, j){ return j; }).sort(function(a, b){ return G.lot[a].y - G.lot[b].y || a - b; })); ord.forEach(function(j){ lotPaint(c, j, L[j], sad[j]); }); on = gates(c);
      if(tap >= 0 && !S.q){ around(c, tap); ring(c, tap, PAT, 3); } if(v.mark) v.mark.forEach(function(j){ around(c, j); }); if(v.who != null && !done){ i = hh[v.who].lot; ring(c, i, INK, 3); }
      hh.forEach(function(q, h){ var a = q.van; if(!a || a.w > 0) return; var d = ease(a.k) * a.r.L, p = a.r.pts, k; for(k = 1; k < p.length; k++){ var l = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); if(d <= l || k === p.length - 1){ var u = l ? clamp(d / l, 0, 1) : 1; q.px = mix(p[k - 1][0], p[k][0], u); q.py = mix(p[k - 1][1], p[k][1], u); van(c, q.px, q.py + 2, clamp(G.ch * 0.52, 13, 26), X.flag(h), p[k][0] < p[k - 1][0] || p[k][0] === p[k - 1][0] && a.r.pts[p.length - 1][0] < p[0][0], now0 + h); break; } d -= l; } });
      words(c, L, sad, on);
      if(FADE){ c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - ease(FADE.t); c.drawImage(FADE.v, 0, 0, cv.width, cv.height); c.globalAlpha = 1; }
    }
    function shareNow(L){ var s1 = 0, n = 0; L.forEach(function(h, j){ if(h < 0) return; var q = X.around(L, j, X.flag(h)); if(q.all){ s1 += q.same / q.all; n++; } }); return n ? s1 / n : 0; }
    function words(c, L, sad, on){
      var v = S.v, sm = G.nar, px = sm ? 13.5 : 18, y = G.pills + (sm ? 12 : 16), mid = G.ex && v.kind === 'wish' && G.W >= 960 ? G.W * 0.68 : G.W / 2;
      if(G.ex){ var a = (sm ? 'Same flag: ' : 'Neighbors with the same flag: ') + X.pct(shareNow(L)); if(v.kind === 'wish'){ var b = 'Want to move: ' + Object.keys(sad).length, w1 = wd(c, a, px), w2 = wd(c, b, px), m = mid + (w1 - w2) / 2; pill(c, a, m - 6, y, px, PAT, '#fff', '#fff', 999, 'right'); pill(c, b, m + 6, y, px, '#fff', '#7A4A14', '#9A6530', 999, 'left'); } else pill(c, a, mid, y, px, PAT, '#fff', '#fff');
        var kx = G.kx, lab = v.kind === 'wish' ? 'Each household wants: ' + (v.w ? (sm ? '' : 'at least ') + X.tenths(v.w) + ' alike' : 'nothing') : 'Years: ' + v.t; if(kx[0] - 30 + wd(c, lab, sm ? 14 : 17) > G.W - 8) lab = lab.replace('Each household wants', 'Wants').replace('at least ', ''); text(c, lab, kx[0] - (sm ? 26 : 30), G.ky - 32, sm ? 14 : 17, INK, 'left', true); if(v.kind === 'years' && v.end !== 'stays' && v.door !== 'none'){ var zx = mix(kx[0], kx[1], X.END / X.YEARS); c.fillStyle = DOOR; c.fillRect(zx - 1.5, G.ky - 10, 3, 20); text(c, 'rule ends', zx, G.ky + (sm ? 17 : 18), sm ? 11 : 12.5, DOOR, 'center', true); } }
      if((v.kind === 'years' || v.door) && !G.idx){ var D = byId(X.DOORS, v.door), sign = v.kind === 'years' ? on ? D.sign : v.door === 'none' ? '' : v.end === 'gap' ? 'open, but few can pay' : 'open to all' : v.gate && on ? D.sign : '', p2 = sm ? 12 : 15.5; if(G.flip){ var ym = G.hs[1]; pill(c, '↑ Mill Side', G.x0 + 2, ym, p2, '#fff', INK, INK, 999, 'left'); pill(c, 'Oak Side ↓' + (sign ? ' ' + sign : ''), G.x1 - 2, ym, p2, on ? DOOR : '#fff', on ? '#fff' : INK, on ? '#fff' : INK, G.W * 0.72, 'right'); } else { var yy = G.y0 - 18, h0 = half(0), h1 = half(1), red = on && v.door === 'loan'; pill(c, red ? 'Mill Side: red line, no loans here' : 'Mill Side', (h0[0] + h0[2]) / 2, yy, p2, red ? DOOR : '#fff', red ? '#fff' : INK, red ? '#fff' : INK, G.W * 0.45); pill(c, 'Oak Side' + (sign ? ': ' + sign : ''), (h1[0] + h1[2]) / 2, yy, p2, on ? DOOR : '#fff', on ? '#fff' : INK, on ? '#fff' : INK, G.W * 0.45); } }
      if(G.idx) v.names.forEach(function(n, i){ var a1 = G.lot[i * 4], b1 = G.lot[i * 4 + 3], o = 0, b = 0; L.forEach(function(h, j){ if(h >= 0 && Math.floor(j % X.C / 4) === i){ if(X.flag(h)) o++; else b++; } }); var t = n + ': ' + o + ' orange, ' + b + ' blue'; if(G.flip) pill(c, t, G.W / 2, a1.y - 8, 11.5, '#fff', INK, INK); else pill(c, G.W < 900 ? n + ': ' + o + ' | ' + b : t, (a1.x + b1.x + G.cw) / 2, G.y0 - 17, 15, '#fff', INK, INK, G.cw * 4); });
      if(tap >= 0 && !S.q){ var h = L[tap], q = G.lot[tap], n1 = h >= 0 ? X.around(L, tap, X.flag(h)) : null, t1 = n1 ? n1.same + ' of ' + n1.all + ' alike' + (v.kind === 'wish' ? sad[tap] ? ': wants to move' : ': stays' : '') : 'empty house', w3 = wd(c, t1, px) + px * 1.2, fy = Math.min.apply(0, X.NB[tap].concat(tap).map(function(k){ return G.lot[k].y; })), fb = Math.max.apply(0, X.NB[tap].concat(tap).map(function(k){ return G.lot[k].y; })) + G.ch; pill(c, t1, clamp(q.x + G.cw / 2, w3 / 2 + 4, G.W - w3 / 2 - 4), fy - px < G.y0 - 4 ? fb + px * 0.9 : fy - px * 0.9, px, INK, '#fff', '#fff'); }
      if(v.mark) v.mark.forEach(function(j, i){ var q = G.lot[j], r = sm ? 11 : 15, ok = S.q.done && S.q.p.answer === 'ABCD'[i], x = q.x + G.cw * 0.5, y1 = q.y + G.ch * 0.42; c.beginPath(); c.arc(x, y1, r, 0, 7); c.fillStyle = ok ? '#1F7A45' : INK; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); text(c, 'ABCD'[i], x, y1 + 0.5, r * 1.25, '#fff', 'center'); });
      if(v.who != null && !S.q.done){ var z = G.lot[hh[v.who].lot]; pill(c, 'must move', clamp(z.x + G.cw / 2, 46, G.W - 46), z.y + (z.y - G.y0 < 14 ? G.ch * 1.2 : -4), sm ? 12 : 14.5, '#fff', INK, INK); }
    }
    scene.addEventListener('click', function(e){ if(S.q || !G || e.target.closest('button,select,input,.tk2-drag,.nm-bar,.nm-plaque')) return; var r = cv.getBoundingClientRect(), z = r.width / G.W, x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z, hit = -1; G.lot.forEach(function(q, j){ if(x >= q.x && x < q.x + G.cw && y >= q.y && y < q.y + G.ch) hit = j; }); tap = hit === tap ? -1 : hit; paint(); if(hit >= 0) T.event('sociology-tool-use', { tool: SLUG, what: 'look-at-house' }); });

    /* ---- words */
    function aria(){ var v = S.v, m = 'A town of 144 houses seen from above, 63 households with a blue flag, 63 with an orange one. '; if(v.kind === 'index') m = 'A town with four districts: ' + v.names.map(function(n, i){ return n + ', ' + v.o[i] + ' orange and ' + v.b[i] + ' blue'; }).join('; ') + '.'; else if(!S.q) m += X.pct(X.share(goal())) + ' of neighbors share a flag.'; else if(v.about) m += v.about; cv.setAttribute('aria-label', m); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 2]; }
    var cueW = K.cue(layer, { key: 'sgy-nm-go', text: 'Tap: let them move', side: 'below', at: function(){ return at(run1); } }), cueT = K.cue(layer, { key: 'sgy-nm-years', text: 'Drag: let the years pass', side: 'below', at: function(){ return at(kT.el.querySelector('.tk2-knob')); } });
    function theCue(){ return S.v.kind === 'years' ? cueT : cueW; }
    var cue = { hide: function(u){ if(u) theCue().hide(true); else { cueW.hide(false); cueT.hide(false); } }, show: function(){ theCue().show(); }, active: function(){ return theCue().active(); }, place: function(){ theCue().place(); } };
    var tour = K.tour({ key: 'sgy-nm', label: 'Show me how', steps: [
      { id: 'go', text: 'Boxes on the lawn: this household has too few like neighbors. Let them move.', target: function(){ return run1; } },
      { id: 'w', text: 'Now change how many like neighbors each one wants, and try again.', target: function(){ return kW.el.querySelector('.tk2-knob'); } },
      { id: 'tab', text: 'Open “A closed door”. There nobody wishes anything.', target: function(){ return tabs.el.querySelectorAll('.tk2-tab')[1]; } },
      { id: 't', text: 'Let the years pass. What does the rule do to the map?', target: function(){ return kT.el.querySelector('.tk2-knob'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    tabs.el.addEventListener('click', function(){ if(EX.tab === 'years') tour.did('tab'); });
    function startTour(){ cue.hide(false); if(!S.q){ var v = EX.wish; v.w = 0.3; v.from = 'mixed'; v.m = 0; prep(v); EX.years.t = 0; goTab('wish'); cue.hide(false); } tour.start(true); }
    var ref = el('div', 'nm-ref'); function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button> You can also tap any house to count its neighbors.</p>') +
        '<h3 class="ls-title-l">What happened in US cities</h3><p>Wishes about neighbors were at work, but for most of the 1900s many families had no choice. <b>Laws:</b> Baltimore in 1910 and Richmond in 1911 set aside blocks by race; the Supreme Court ended such laws in 1917 (Buchanan v. Warley). <b>Deeds:</b> restrictive covenants spread in the early 1900s and were enforced by courts until 1948 (Shelley v. Kraemer). <b>Lenders:</b> from 1934 the Federal Housing Administration avoided Black districts and advised covenants. <b>Violence</b> met many who moved anyway. The Fair Housing Act of 1968 banned discrimination in sales, rents and loans.</p><p>The index of dissimilarity between Black and white residents, averaged over metropolitan areas, was 72.7 in 1980 and 55.2 in 2020 (Logan and Stults). How large the part of each cause was cannot be read from a map, and the tool does not say.</p>' +
        '<h3 class="ls-title-l">How the town works</h3><p>126 households, half with each flag, and 18 empty houses. Neighbors are the households in the up to eight houses around. <b>Wishes</b> (after Thomas Schelling, 1971): one household with too few like neighbors moves to an empty house that suits it, then the next, until all are content. <b>A closed door:</b> eight households a year move for reasons of their own, to any empty house that is open to them. A law shuts all of Oak Side to orange flags. Deeds shut two houses in five at first, and all after 12 years. Lenders shut Oak Side to orange flags and draw blue ones there. With the money gap, an orange household can pay for Oak Side once in seven tries after the rule has ended.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The town, the flags and every number in it are invented. The two flags are equally many and equally rich. There are no schools, prices, children or fear, and nobody leaves town. Real people differ in what they want: in surveys Black Americans tend to prefer mixed neighborhoods. Above one half, wishes never come to rest in this small town, so the knob ends there.</p><p>The notes tell the history, and what living apart does to wealth, schools and health.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'nm-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function sortedAt(r){ return X.at(r, 1e9); }
    function viewOf(p){ // the picture of a problem, before the answer
      if(p.pic === 'town') return { kind: 'still', pos: p.pos, mark: p.mark }; if(p.pic === 'open') return { kind: 'still', pos: p.pos, mark: p.mark, who: p.who, door: p.door === 'none' ? '' : p.door, gate: true, year: p.year };
      if(p.pic === 'run') return { kind: 'still', pos: X.town(p.seed) }; if(p.pic === 'sorted') return { kind: 'still', pos: sortedAt(p.rule ? X.yearRun(p.seed, 'law', 'stays') : X.wishRun(p.seed, 0.3)) };
      var pos = [], free = [0, 1, 2, 3].map(function(d){ return M.shuffle(M.rng(p.seed + d), G4(d)); }), h; for(h = 0; h < X.H; h++) pos.push(-1); var a = 0, b = X.B; p.b.forEach(function(n, d){ while(n--) pos[a++] = free[d].pop(); }); p.o.forEach(function(n, d){ while(n--) pos[b++] = free[d].pop(); }); return { kind: 'index', pos: pos, o: p.o, b: p.b, names: p.names, free: free };
    }
    function G4(d){ var o = []; for(var j = 0; j < X.N; j++) if(Math.floor(j % X.C / 4) === d) o.push(j); return o; }
    function answered(v, p){ // the picture plays the answer
      v.pos = v.pos.slice(); if(p.pic === 'open') v.pos[p.who] = p.to; if(p.pic === 'run') v.pos = sortedAt(X.wishRun(p.seed, p.w)); if(p.pic === 'index'){ var O = p.o.reduce(function(a, b){ return a + b; }, 0), Q = p.b.reduce(function(a, b){ return a + b; }, 0), want = p.b.map(function(n){ return Math.round(n * O / Q); }), have = p.o.slice(); for(var h = X.B; h < X.H; h++){ if(v.pos[h] < 0) continue; var d = Math.floor(v.pos[h] % X.C / 4); if(have[d] <= want[d]) continue; var e = [0, 1, 2, 3].filter(function(k){ return have[k] < want[k] && v.free[k].length; })[0]; if(e == null) break; have[d]--; have[e]++; v.pos[h] = v.free[e].pop(); } v.o = have; }
    }
    function show(){ G = null; sync(); layout(true); change(true); }
    function openQ(){
      var q = S.q, p = q.p; halt(); tap = -1; s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; S.v = viewOf(p); show();
      var form = el('form', 'nm-form'), msg = el('div', 'nm-msg'), sol = el('ol', 'nm-sol'), act = el('div', 'nm-act'), ops = [], inp = null, num = null, mk = false; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = q.touched = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.table) form.appendChild(el('div', 'nm-table', T.dataTable(p.table.cols, p.table.rows, p.table.cap)));
      if(p.options){ var fs = el('fieldset', 'nm-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'nm-op', '<input type="radio" name="nm-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else if(!mk){ num = el('label', 'nm-num', '<span class="nm-lab">Your answer</span><span class="nm-in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri nm-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (q.done || mk), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = inp || mk ? null : ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, mk ? S.v.g : inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function word(v){ return X.num(v) + (p.unit === 'percent' ? '%' : ' ' + p.unit); }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        q.place(); var v = S.v; answered(v, p); layout(); change();
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + (p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t.replace(/\.$/, '') : word(p.key)) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'nm-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('sociology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; halt(); cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; goTab(EX.tab); } refHtml(); if(user) T.event('sociology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'nm-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore');
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else goTab('wish');
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__nm = { S: S, EX: EX, hh: hh, G: function(){ return G; }, busy: function(){ return !settled(); }, q: function(){ return S.q; }, rest: rest, share: function(){ return shareNow(rest()); } };
  });
})();
