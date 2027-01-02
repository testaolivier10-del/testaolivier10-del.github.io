/* Income and Wealth Lab (sociology/tools/income-wealth-lab.html): docs/tools-v2-income-wealth-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: income flows in, wealth is what has piled up, so the same pay can sit on very different ground.
   Tabs 1 and 2: two apartments cut open. Pay comes down a pipe as coins, most of it runs out again as spending, and what is kept drops
   into a tank under the floor. Debt is a pit below the zero line. The coins move only when time does (their place is a function of D.t),
   so nothing flows on the picture that does not change the tanks. Tab 3: a hundred households in line and a hundred coins behind them.

   Every number on the picture is worked out from D (what is drawn), also in the middle of a change. Model: SgyMath.incomeWealthLab.
   Invented households, sourced US shares. People: the drawn cast (assets/course/people/, scripts/people/drawn), shirts recolored here as in
   crime-count-lab.js; who lives where is chance. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.SgyTools, M = window.SgyMath, K = window.LevlKit2, X = M && M.incomeWealthLab, CAST = window.LevlCast;
  if(!T || !X || !CAST) return;
  var SLUG = 'income-wealth-lab', esc = T.esc, PI = Math.PI, BASE = ((document.querySelector('script[src*="people/cast.js"]') || {}).src || '').replace(/[^\/]*$/, '');
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2A33', INC = '#8A5A00', GOLD = '#F0B429', WEA = '#0E6E78', OUT = '#5A6570', DEBT = '#A8321F', C1 = '#0E6E78', C2 = '#1F97A1', C3 = '#7AD3D6'; // income (gold), wealth (teal: from the start, saved, earned by itself), spending, debt
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }

  /* ================================================================ the people: 24 looks */
  var WHO = ['adult', 'female2', 'adult3', 'female', 'adult2', 'adultold'], ORDER = [[0, 1, 2, 3, 4, 5], [3, 4, 5, 1, 0, 2], [1, 5, 3, 0, 2, 4], [5, 1, 0, 3, 4, 2]]; // every six in line hold all six looks
  var SHIRT = { adult: [217, 0.5, 26, 0.7], female2: [44, 0.5, 13, 0.62], female: [338, 0.3, 24, 0.5], adult2: [157, 0.25, 32, 0.3], adultold: [212, 0.2, 26, 0.36], adult3: [46, 0, 40, 0.16] }; // hue of the shirt, least saturation, width, its usual saturation
  var DYE = [null, ['#C8553D', '#4C7A3D', '#7A5AA8'], ['#2E7D8C', '#B5487A', '#C7962B'], ['#6B7A89', '#3E6FB0', '#A0522D']];
  var IMG = {}, SP = {}, waiting = [];
  function load(){ WHO.forEach(function(w){ if(IMG[w]) return; var i = new Image(); IMG[w] = i; i.onload = function(){ i.ok = true; waiting.forEach(function(f){ f(); }); }; i.src = BASE + 'cast-' + w + '.webp'; }); }
  function lookOf(id){ var b = Math.floor(id / 6), w = WHO[ORDER[b][id % 6]]; return { w: w, dye: b ? DYE[b][(id + b) % 3] : null }; }
  function frame(id, pose){ // one person in one pose, their shirt dyed: a canvas at the strip's own size
    var L = lookOf(id), C = CAST[L.w], P = C.p; if(!P[pose]) pose = pose === 'write' ? 'book' : pose === 'cross' || pose === 'phone' ? 'stand' : 'sit'; if(!P[pose]) pose = 'sit';
    var key = L.w + pose + L.dye; if(SP[key]) return SP[key]; if(!IMG[L.w] || !IMG[L.w].ok) return null;
    var v = document.createElement('canvas'), c = v.getContext('2d', { willReadFrequently: true }); v.width = C.w; v.height = C.h; c.drawImage(IMG[L.w], P[pose][0] * C.w, 0, C.w, C.h, 0, 0, C.w, C.h);
    if(L.dye){ try{ dye(c, C, P[pose], SHIRT[L.w], L.dye); }catch(e){} }
    return (SP[key] = { cv: v, C: C, P: P[pose], pose: pose });
  }
  function dye(c, C, P, S, col){
    var im = c.getImageData(0, 0, C.w, C.h), d = im.data, t = [1, 3, 5].map(function(k){ return parseInt(col.substr(k, 2), 16); }), foot = C.h * (1 - 0.12 / C.H), y1 = foot - (P[5] - (P[5] > 0.45 ? 0.112 : 0.058)) / C.s * C.h, y0 = foot - (P[4] + 0.035) / C.s * C.h, x, y, i, r, g, b, mx, mn, s, h;
    var sit = P[5] < 0.45; for(y = Math.max(0, Math.floor(y0)); y < Math.min(C.h, y1); y++) for(x = 0; x < C.w; x++){
      i = (y * C.w + x) * 4; if(d[i + 3] < 8) continue; r = d[i]; g = d[i + 1]; b = d[i + 2]; mx = Math.max(r, g, b); mn = Math.min(r, g, b); if(mx < 26) continue; s = (mx - mn) / mx;
      h = mx === mn ? S[0] : mx === r ? 60 * (((g - b) / (mx - mn)) % 6) : mx === g ? 60 * ((b - r) / (mx - mn) + 2) : 60 * ((r - g) / (mx - mn) + 4); if(h < 0) h += 360; var dh = Math.abs(h - S[0]); if(dh > 180) dh = 360 - dh;
      if(S[1] === 0 ? s > 0.3 || mx < 60 || dh > S[2] && s > 0.12 : s < S[1] || dh > S[2]) continue; if(S[3] === 0.36 && mx < 118) continue; if(sit && y > y1 - 40 && S[0] > 200 && S[0] < 225 && s < 0.55 && S[1] > 0.4) continue;
      var k = S[1] === 0 ? mx / 215 : mx / (S[3] > 0.6 ? 200 : 190); d[i] = clamp(t[0] * k, 0, 255); d[i + 1] = clamp(t[1] * k, 0, 255); d[i + 2] = clamp(t[2] * k, 0, 255);
    }
    c.putImageData(im, 0, 0);
  }
  /* feet at (x, y), h: standing height. o: flip, walk (phase in turns, legs lift in turn), alpha */
  function person(c, id, pose, x, y, h, o){
    var F = frame(id, pose); if(!F) return; o = o || {}; var C = F.C, H = h * C.s, w = H * C.w / C.h, ax = w * C.x, top = H * (1 - 0.12 / C.H), hip = F.P[5] * h, sit = F.P[5] < 0.45;
    c.save(); c.translate(x, y); if(o.alpha != null) c.globalAlpha *= o.alpha; if(!o.noShade){ c.fillStyle = 'rgba(14,30,24,.2)'; c.beginPath(); c.ellipse(sit ? h * 0.1 : 0, -h * 0.004, h * (sit ? 0.2 : 0.14), h * 0.02, 0, 0, 7); c.fill(); } if(o.flip) c.scale(-1, 1);
    if(o.walk != null){
      var ph = o.walk * 2 * PI, bob = Math.abs(Math.sin(ph)) * h * 0.022, cut = (top - hip) / H * C.h, legH = C.h - cut, mid = C.w * C.x, sl = [Math.max(0, Math.sin(ph)), Math.max(0, -Math.sin(ph))];
      [0, 1].forEach(function(k){ var sx = k ? mid : 0, sw = k ? C.w - mid : mid, z = 1 - sl[k] * 0.17; c.save(); c.translate(0, -hip - bob); c.rotate((k ? 1 : -1) * 0.02 + (sl[k] - sl[1 - k]) * 0.05); c.drawImage(F.cv, sx, cut, sw, legH, (k ? 0 : -ax), -1, sw / C.w * w, legH / C.h * H * z); c.restore(); });
      c.save(); c.translate(0, -hip - bob); c.rotate(Math.sin(ph) * 0.018); c.drawImage(F.cv, 0, 0, C.w, cut + 2, -ax, -(top - hip), w, (cut + 2) / C.h * H); c.restore();
    } else { c.drawImage(F.cv, -ax, -top, w, H); }
    c.restore();
  }

  function coin(c, x, y, r, teal){ c.fillStyle = teal ? '#0A555D' : '#A86F08'; c.beginPath(); c.arc(x, y + r * 0.16, r, 0, 7); c.fill(); c.fillStyle = teal ? '#2AA3AD' : GOLD; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = teal ? '#8FE0E3' : '#FFE08A'; c.lineWidth = Math.max(0.7, r * 0.2); c.beginPath(); c.arc(x, y, r * 0.64, 0, 7); c.stroke(); }
  function hex(a, b, t){ var o = '#', i; for(i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function disc(c, x, y, d, t, k){ // a coin lying flat, seen from the side; k: 0 gold, 1 teal
    var w = d * 0.47, e = Math.min(t * 0.42, d * 0.13); c.fillStyle = hex('#C48A12', '#0B626B', k); c.beginPath(); c.moveTo(x - w, y - t + e); c.lineTo(x - w, y - e); c.ellipse(x, y - e, w, e, 0, PI, 0, true); c.lineTo(x + w, y - t + e); c.closePath(); c.fill(); c.fillStyle = hex('#F7C94F', '#46BAC2', k); c.beginPath(); c.ellipse(x, y - t + e, w, e, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(40,25,0,.28)'; c.lineWidth = 0.8; c.stroke();
  }
  function tree(c, x, y, h){ c.fillStyle = 'rgba(30,50,40,.16)'; c.beginPath(); c.ellipse(x, y, h * 0.24, h * 0.035, 0, 0, 7); c.fill(); c.fillStyle = '#6F5138'; c.fillRect(x - h * 0.03, y - h * 0.42, h * 0.06, h * 0.42); [[0, -0.7, 0.25, '#4F8A52'], [-0.15, -0.55, 0.19, '#437A48'], [0.15, -0.54, 0.2, '#5B9A5B'], [0.03, -0.84, 0.17, '#6BAA68']].forEach(function(b){ c.fillStyle = b[3]; c.beginPath(); c.arc(x + b[0] * h, y + b[1] * h, b[2] * h, 0, 7); c.fill(); }); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    load();
    var TABS = [{ value: 'years', label: 'Same pay', short: 'Same pay' }, { value: 'stop', label: 'The pay stops', short: 'No pay' }, { value: 'line', label: 'A hundred households', short: 'All shares' }];
    function byId(L, id){ return L.filter(function(q){ return q.id === id; })[0]; }
    // what each tab holds in Explore, so that coming back finds it as it was left
    var EX = { tab: 'years', years: { kind: 'years', L: X.LIVES[0], t: 0, max: X.YEARS, rate: X.RATE }, stop: { kind: 'stop', L: X.STOPS[0], t: 0, max: X.MONTHS }, line: { kind: 'line', what: 'income', g: X.GROUPS.income, n: 20 } };
    var S = { mode: 'explore', q: null, v: EX.years }, G = null, dpr = 1, font = 'sans-serif', bg = null, now0 = 0, raf = 0, last = 0, seen = true, FADE = null, play = null, spoke = true, PEOPLE = {};
    var D = { t: 0, open: 1, veil: 20, show: 1, coins: [], teal: 0 }; // time as drawn; hidden tanks filling (0 to 1); households lit; readouts; the 100 coins

    /* ---- the stage */
    var WHY = { years: 'See how the same pay ends in different wealth', stop: 'See who can live on what, once the pay stops', line: 'See how income and wealth are shared' };
    var stage = el('div', 'iw-stage'), head = K.head({ purpose: WHY.years, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'Three ways to look', value: 'years', items: TABS, big: true, onChange: function(v){ goTab(v); T.event('sociology-tool-use', { tool: SLUG, what: 'tab-' + v }); } });
    var scene = el('div', 'iw-scene', '<svg class="iw-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="iw-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'iw-below'); below.hidden = true;
    var cause = K.cause({ label: 'What happened, and why' }), why = el('div', 'iw-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'iw-bar'), sel = el('select', 'iw-sel'), run1 = el('button', 'iw-play'), seg = el('div', 'iw-seg', '<button type="button" data-k="equal">All equal</button><button type="button" data-k="income">Income</button><button type="button" data-k="wealth">Wealth</button>'); sel.setAttribute('aria-label', 'Two households to compare'); run1.type = 'button'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'What the coins show'); [sel, run1, seg].forEach(function(x){ bar.appendChild(x); }); layer.el.appendChild(bar);
    sel.addEventListener('change', function(){ halt(); first(); var v = S.v; v.L = byId(v.kind === 'years' ? X.LIVES : X.STOPS, sel.value); v.t = 0; D.t = 0; layout(true); change(); T.event('sociology-tool-use', { tool: SLUG, what: 'preset-' + sel.value }); });
    run1.addEventListener('click', function(){ if(play){ halt(); sync(); return; } first(); var v = S.v; if(v.t >= v.max){ v.t = 0; D.t = 0; } if(K.reduced()){ v.t = v.max; tour.did('t'); change(); return; } play = { v: v }; tour.did('t'); sync(); run(); });
    function halt(){ play = null; }
    seg.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; first(); var v = S.v, k = b.getAttribute('data-k'); if(v.what === k) return; v.what = k; v.g = X.GROUPS[k]; var E = X.edges(v.g); v.n = E.reduce(function(p, q){ return Math.abs(q - v.n) < Math.abs(p - v.n) ? q : p; }); tour.did('seg'); change(); T.event('sociology-tool-use', { tool: SLUG, what: 'line-' + k }); });
    var kT = K.drag(layer, { key: 'sgy-iw-time', label: 'Time', min: 0, max: X.YEARS, step: 1, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return S.v.kind === 'stop' ? X.mon(v) : X.yrs(v); }, onInput: function(v){ halt(); first(); S.v.t = v; tour.did('t'); change(); } }); kT.el.classList.add('is-time');
    var kM = K.drag(layer, { key: 'sgy-iw-time', label: 'Months without pay', min: 0, max: X.MONTHS, step: 0.5, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v ? X.mon(v) : '0 months'; }, onInput: function(v){ halt(); first(); S.v.t = v; tour.did('t'); change(); } }); kM.el.classList.add('is-time');
    var kL = K.handle(layer, { key: 'sgy-iw-line', label: 'Households counted from the poorest', min: 0, max: 100, step: 1, value: 20, chip: false, at: function(v){ return G && G.line ? [G.line.x0 + v / 100 * G.line.L, G.line.rule] : [0, 0]; }, pick: function(x){ return snap((x - G.line.x0) / G.line.L * 100); }, keys: function(v, k){ var E = X.edges(S.v.g), i = E.indexOf(v); return k === 'ArrowRight' || k === 'ArrowUp' ? E[Math.min(E.length - 1, i + 1)] : k === 'ArrowLeft' || k === 'ArrowDown' ? E[Math.max(0, i - 1)] : k === 'Home' ? E[0] : k === 'End' ? E[E.length - 1] : null; }, valuetext: function(v){ return v + ' households: ' + X.pc(X.upTo(S.v.g || X.GROUPS.income, v)); }, onInput: function(v){ if(S.v.kind !== 'line') return; first(); S.v.n = v; tour.did('line'); change(); } }); kL.el.classList.add('is-line');
    function snap(v){ var E = X.edges(S.v.g); return E.reduce(function(p, q){ return Math.abs(q - v) < Math.abs(p - v) ? q : p; }); }
    function first(){ cue.hide(true); }
    function sync(){
      var v = S.v, ex = !S.q, time = v.kind === 'years' || v.kind === 'stop'; bar.hidden = !ex; sel.hidden = !time; run1.hidden = !time; seg.hidden = v.kind !== 'line'; kT.hide(!ex || v.kind !== 'years'); kM.hide(!ex || v.kind !== 'stop'); kL.hide(!ex || v.kind !== 'line'); if(!ex) return;
      if(time){ var L = v.kind === 'years' ? X.LIVES : X.STOPS; if(sel.getAttribute('data-k') !== v.kind){ sel.setAttribute('data-k', v.kind); sel.innerHTML = L.map(function(q){ return '<option value="' + q.id + '">' + q.chip + '</option>'; }).join(''); } sel.value = v.L.id; (v.kind === 'years' ? kT : kM).value(v.t); run1.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (play ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' : '<path d="M7 4.5v15l12.5-7.5z"/>') + '</svg><span>' + (play ? 'Stop' : v.kind === 'years' ? 'Play 30 years' : 'Play 18 months') + '</span>'; }
      else { seg.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-k') === v.what)); }); kL.value(v.n); }
    }
    function goTab(t){ halt(); EX.tab = t; S.v = EX[t]; tabs.value(t); head.purpose(WHY[t]); show(); cue.hide(false); if(!K.used(t === 'line' ? 'sgy-iw-line' : 'sgy-iw-time')) cue.show(); refHtml(); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(land){ scene.style.height = '400px'; return; }
      if(S.q){ scene.style.height = (S.v.kind === 'line' ? (ph ? 400 : 470) : ph ? 440 : 540) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.4) - (ph ? 96 : 104)), ph ? 570 : 620, ph ? 640 : 780) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var v = S.v, ex = !S.q, land = W >= 700 && (window.innerHeight || 800) < 540, wide = W >= 900 || land, g = { W: W, H: H, nar: W < 620, ex: ex }, bh = bar.hidden ? 0 : bar.offsetHeight + 10; bar.classList.toggle('is-land', land); g.time = ex && (v.kind === 'years' || v.kind === 'stop'); g.ky = wide ? 52 : bh + 46; g.kx = wide ? [bar.offsetLeft + bar.offsetWidth + 60, W - 60] : [g.nar ? 40 : 56, W - (g.nar ? 40 : 60)]; g.top = !ex ? 8 : v.kind === 'line' ? bh + 6 : wide ? 82 : g.ky + 26; g.foot = S.q && window.innerWidth >= 1000 ? 6 : 0;
      if(v.kind === 'line'){ var pad = g.nar ? 14 : 34, L = W - 2 * pad, ph = clamp(L / 100 * 3.9, g.nar ? 34 : 40, 62); g.line = { x0: pad, L: L, h: ph, rule: H - g.foot - (ex ? 27 : 18), feet: H - g.foot - (ex ? 56 : 34) }; g.line.wall = g.line.feet - ph * 1.1; g.line.d = L / (g.nar ? 23 : 25); var most = ex ? 30 : 1, cn = X.coins(v.g); if(!ex) v.g.forEach(function(q, i){ most = Math.max(most, Math.ceil(cn[i] / Math.max(1, Math.floor(q[0] / 100 * L / g.line.d + 0.01))) + 1); }); g.line.th = Math.min(g.line.d * 0.62, (g.line.wall - g.top - (g.nar ? 76 : 84)) / most); }
      else { var solo = !v.L.b, bw = solo ? Math.min(W - 16, 620) : W - (g.nar ? 8 : 28), x0 = (W - bw) / 2, gap = g.nar ? 5 : 12, aw = solo ? bw : (bw - gap) / 2, y0 = g.top + (g.nar ? 6 : 14), y1 = H - g.foot - (g.nar ? 5 : 10), hh = y1 - y0, kit = clamp(hh * 0.5, 190, 360); if(kit > hh * 0.56) kit = hh * 0.56; g.ap = (solo ? [v.L.a] : [v.L.a, v.L.b]).map(function(h, i){ return { h: h, i: i, x: x0 + i * (aw + gap), w: aw, y0: y0, fl: y0 + kit, y1: y1, sm: aw < 330 || kit < 205 }; }); g.gy = y0 + kit; g.kit = kit; }
      G = g; bg = null; place(); if(v.kind === 'line' && !D.coins.length) deal(true); else if(v.kind === 'line') deal(true); paint();
    }
    function place(){ if(!G) return; [kT, kM].forEach(function(k){ k.place([G.kx[0], G.ky, G.kx[1], G.ky]); }); kL.place(); if(cue.active()) cue.place(); }

    /* ================================================================ change */
    function deal(jump){ // where each of the 100 coins lies: in the heap of its group
      var L = G.line, g = S.v.g, n = X.coins(g), k = 0, x = 0, C = D.coins, i, j; g.forEach(function(q, gi){ var a = L.x0 + x / 100 * L.L, b = L.x0 + (x + q[0]) / 100 * L.L, cols = Math.max(1, Math.floor((b - a) / L.d + 0.01)), use = Math.min(cols, n[gi]), mid = Math.min((a + b) / 2, L.x0 + L.L + L.d * 0.35 - use * L.d / 2); if(gi === g.length - 2 && g[gi + 1][0] <= 2) mid = Math.min(mid, L.x0 + L.L - L.d * 1.05 - use * L.d / 2); x += q[0]; for(j = 0; j < n[gi]; j++, k++){ var row = Math.floor(j / use), left = n[gi] - row * use, inRow = Math.min(use, left), col = j % use; i = k; C[i] = C[i] || {}; C[i].tx = mid + (col - (inRow - 1) / 2) * L.d; C[i].ty = L.wall - row * L.th; C[i].g = gi; } });
      C.forEach(function(c, i){ if(jump || c.x == null){ c.x = c.tx; c.y = c.ty; c.k = 1; } else if(Math.abs(c.x - c.tx) > 0.5 || Math.abs(c.y - c.ty) > 0.5){ c.fx = c.x; c.fy = c.y; c.k = 0; c.w = rnd(i, 3) * 0.45; } });
    }
    function goalT(){ return S.v.t || 0; }
    function settled(){ var v = S.v; if(play) return false; if(v.kind === 'line') return D.coins.every(function(c){ return c.k >= 1; }) && D.veil === v.n && D.teal === (v.what === 'wealth' ? 1 : 0); return D.t === goalT() && D.open >= 1; }
    function change(all){
      sync(); if(!G) layout(true); if(!G) return; var v = S.v, still = K.reduced(); if(still && !all){ var q = document.createElement('canvas'); q.width = cv.width; q.height = cv.height; q.getContext('2d').drawImage(cv, 0, 0); FADE = { v: q, t: 0 }; }
      if(v.kind === 'line'){ deal(all || still); if(all || still){ D.veil = v.n; D.teal = v.what === 'wealth' ? 1 : 0; } } else if(all || still){ D.t = goalT(); if(still || all) D.open = 1; }
      aria(); if(all || still) told(); else if(!S.q && !settled()) cause.say(v.kind === 'line' ? 'The coins are moving.' : v.kind === 'years' ? 'The years pass.' : 'The months pass without pay.'); paint(); spoke = !!(all || still); run();
    }
    function told(){ if(S.q) return; var v = S.v, l = v.kind === 'years' ? X.lineYears(v.L, v.t) : v.kind === 'stop' ? X.lineStop(v.L, v.t) : X.lineLine(v.what, v.n); cause.say(l); say(X.plain(l)); refLater(); aria(); }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(v, g, d){ return v < g ? Math.min(g, v + d) : Math.max(g, v - d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var still = K.reduced(), done = settled(); if(done && !FADE && last && t - last < 40){ raf = requestAnimationFrame(tick); return; }
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, v = S.v; last = t; if(!still) now0 += dt; if(FADE){ FADE.t += dt / 0.32; if(FADE.t >= 1) FADE = null; }
      if(play && play.v === v){ var stp = v.kind === 'years' ? 1 : 0.5; D.t = Math.min(v.max, D.t + dt * v.max / (v.kind === 'years' ? 8 : 9)); var w = Math.floor(D.t / stp + 1e-6) * stp; if(w !== v.t){ v.t = w; (v.kind === 'years' ? kT : kM).value(w); } if(D.t >= v.max){ halt(); v.t = v.max; sync(); } spoke = false; }
      else if(!done){
        if(v.kind === 'line'){ D.coins.forEach(function(c){ if(c.k >= 1) return; if(c.w > 0){ c.w -= dt; return; } c.k = Math.min(1, c.k + dt / 0.8); var e = ease(c.k); c.x = mix(c.fx, c.tx, e); c.y = mix(c.fy, c.ty, e) - Math.sin(e * PI) * Math.min(90, Math.abs(c.fx - c.tx) * 0.3 + 12); if(c.k >= 1){ c.x = c.tx; c.y = c.ty; } }); D.veil = near(D.veil, v.n, Math.max(40, Math.abs(v.n - D.veil) * 5) * dt); D.teal = near(D.teal, v.what === 'wealth' ? 1 : 0, dt / 0.9); }
        else { var g = goalT(), m = v.max || Math.max(1, g); D.open = near(D.open, 1, dt / 0.9); if(D.open >= 1) D.t = near(D.t, g, Math.max(m / 5, Math.abs(g - D.t) * 4) * dt); }
      }
      if(!spoke && settled()){ spoke = true; if(!still) told(); }
      paint(); if(seen && !document.hidden && (!still || FADE)) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting: words */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = Math.max(3, px * 0.28); c.strokeStyle = 'rgba(255,255,255,.9)'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wd(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function fit(c, t, px, w){ while(px > 9.5 && wd(c, t, px) > w) px -= 0.5; return px; }
    function pill(c, t, x, y, px, bgc, col, ln, max, al){ px = fit(c, t, px, (max || 999) - px * 1.1); var w = wd(c, t, px) + px * 1.1, h = px * 1.6; if(al === 'left') x += w / 2; if(al === 'right') x -= w / 2; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = bgc; c.fill(); if(ln){ c.lineWidth = 2; c.strokeStyle = ln; c.stroke(); } text(c, t, x, y + 0.5, px, col, 'center'); return w; }
    function cloud(c, x, y, w){ var k = w / 100; c.fillStyle = 'rgba(255,255,255,.9)'; [[20, -13, 14], [44, -22, 18], [66, -24, 18], [86, -10, 11]].forEach(function(b){ c.beginPath(); c.arc(x + b[0] * k, y + b[1] * k, b[2] * k, 0, 7); c.fill(); }); rr(c, x + 6 * k, y - 18 * k, 90 * k, 18 * k, 9 * k); c.fill(); }
    function canvas(w, h, f){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); f(c); return v; }

    /* ================================================================ painting: two apartments, cut open */
    function geo(a){ // the places inside one apartment
      var sm = a.sm, px = sm ? 8 : 13, o = { px: px, pay: a.x + a.w * (sm ? 0.13 : 0.12), hd: sm ? 36 : 44, sl: sm ? 9 : 14 }; o.run = a.fl - o.sl - px - (sm ? 5 : 8); o.exit = a.x + a.w - 2; o.tx0 = a.x + a.w * 0.045; o.tx1 = a.x + a.w * 0.955; o.ty0 = a.fl + (sm ? 13 : 20); o.ty1 = a.y1 - (sm ? 9 : 14); return o;
    }
    function scaleOf(){ // dollars to pixels, the same for both tanks
      var v = S.v, hi = 1, lo = 0; G.ap.forEach(function(a){ var h = a.h; if(v.kind === 'years'){ [0, v.max].forEach(function(t){ var w = X.wealth(h, t, v.rate); hi = Math.max(hi, w); lo = Math.max(lo, -w); }); } else if(v.kind === 'stop') hi = Math.max(hi, h.cash + h.house); else if(h.w != null){ hi = Math.max(hi, h.w); lo = Math.max(lo, -h.w); } });
      if(v.kind === 'spots'){ hi = 100; lo = 45; } var o = geo(G.ap[0]), H = o.ty1 - o.ty0, top = G.ap[0].sm ? 22 : 30, f = lo ? clamp(lo / (lo + hi), 0.2, 0.7) : 0, z = lo ? o.ty1 - (H - top) * f : o.ty1 - 1; return { z: z, k: Math.min((z - o.ty0 - top) / hi, lo ? (o.ty1 - z - 4) / lo : 1e9), hi: hi, lo: lo };
    }
    function layers(h){ // what stands in the tank now: from the floor up
      var v = S.v, t = D.t, o = D.open; if(v.kind === 'years'){ var p = X.wealth(h, t, v.rate), k = X.kept(h) * t, e = p - h.w0 - k; if(p < 0) return { debt: -p * o, list: [] }; if(h.w0 < 0) return { debt: 0, list: [[p * o, C2, 'saved']] }; return { debt: 0, list: [[h.w0 * o, C1, 'from the start'], [k * o, C2, 'saved from pay'], [e * o, C3, 'earned by itself']].filter(function(q){ return q[0] > 0.5; }) }; }
      if(v.kind === 'stop' && !v.hide) return { debt: 0, list: [[h.house, 'brick', 'in the house'], [X.cash(h, t) * o, C2, 'in the bank']].filter(function(q){ return q[0] > 0.5; }) };
      if(v.kind === 'spots') return { debt: 40, list: [[70, C2, '']] }; if(v.hide) return { debt: 0, list: [], ask: 1 }; return h.w < 0 ? { debt: -h.w * o, list: [] } : { debt: 0, list: [[h.w * o, C2, '']] };
    }
    function bricks(c, x, y, w, h, u){ c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#B9694D'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,235,220,.26)'; var r = 0, yy; for(yy = y + h; yy > y; yy -= u){ c.fillRect(x, yy - 1.4, w, 1.4); for(var q = x + (r % 2 ? u : 0); q < x + w; q += u * 2) c.fillRect(q, yy - u, 1.4, u); r++; } c.restore(); }
    function backdrop(){
      return canvas(G.W, G.H, function(c){
        var W = G.W, H = G.H, i; if(S.v.kind === 'line'){ var L = G.line; c.fillStyle = lg(c, 0, 0, 0, L.wall, ['#8FC6E8', '#D8EDF5', '#FBF3DE']); c.fillRect(0, 0, W, H); c.fillStyle = '#B4CCAA'; c.beginPath(); c.moveTo(0, L.wall); for(i = 0; i <= 14; i++) c.lineTo(i * W / 14, L.wall - 34 - rnd(i, 4) * 34); c.lineTo(W, L.wall); c.fill();
          c.fillStyle = lg(c, 0, L.wall, 0, L.feet, ['#CDBFA6', '#B5A588']); c.fillRect(0, L.wall, W, L.feet - L.wall); c.fillStyle = '#E8DCC4'; c.fillRect(0, L.wall, W, 6); c.fillStyle = 'rgba(90,70,40,.18)'; for(i = 0; i < W / 46; i++){ c.fillRect(i * 46 + 20, L.wall + 6, 1.5, (L.feet - L.wall) * 0.5); c.fillRect(i * 46 + 43, L.wall + 6 + (L.feet - L.wall) * 0.5, 1.5, (L.feet - L.wall) * 0.5); } c.fillRect(0, L.wall + 6 + (L.feet - L.wall) * 0.5, W, 1.5); c.fillStyle = lg(c, 0, L.feet - 5, 0, H, ['#D9CEB8', '#EFE8D8']); c.fillRect(0, L.feet - 5, W, H); return; }
        c.fillStyle = lg(c, 0, 0, 0, G.gy, ['#8FC6E8', '#D8EDF5', '#F6F0DD']); c.fillRect(0, 0, W, H); c.fillStyle = '#A9C79D'; c.fillRect(0, G.gy - 16, W, 20); c.fillStyle = lg(c, 0, G.gy, 0, H, ['#8A6B4C', '#5F4833']); c.fillRect(0, G.gy, W, H); for(i = 0; i < W / 9; i++){ c.fillStyle = i % 3 ? 'rgba(40,25,12,.22)' : 'rgba(235,215,185,.16)'; c.beginPath(); c.ellipse(rnd(i, 1) * W, G.gy + 8 + rnd(i, 2) * (H - G.gy), 2 + rnd(i, 3) * 4, 1.5 + rnd(i, 4) * 2, 0, 0, 7); c.fill(); }
        var a = G.ap[0], b = G.ap[G.ap.length - 1]; if(a.x > 60){ tree(c, a.x * 0.45, G.gy - 4, Math.min(a.x * 0.9, 170)); tree(c, W - a.x * 0.5, G.gy - 4, Math.min(a.x * 0.8, 150)); }
        c.fillStyle = '#7C4A38'; rr(c, a.x - (G.nar ? 3 : 9), a.y0 - (G.nar ? 4 : 8), b.x + b.w - a.x + (G.nar ? 6 : 18), G.gy - a.y0 + (G.nar ? 6 : 12), G.nar ? 6 : 10); c.fill(); G.ap.forEach(function(q){ room(c, q); });
      });
    }
    function room(c, a){ // a kitchen: wall, window, shelf, stove, table; its header; the basement below
      var o = geo(a), sm = a.sm, x = a.x, w = a.w, y0 = a.y0, fl = a.fl - o.sl, h = fl - y0 - o.hd, y = y0 + o.hd, i, u = h / 100; c.save(); rr(c, x, y0, w, a.fl - y0, sm ? 5 : 8); c.clip(); c.fillStyle = lg(c, 0, y, 0, fl, a.i ? ['#E9EEDC', '#D5DFC4'] : ['#F5E7D3', '#EAD3B5']); c.fillRect(x, y, w, a.fl - y); c.fillStyle = 'rgba(255,255,255,.35)'; for(i = 0; i < w / 26; i++) c.fillRect(x + i * 26, y, 11, h);
      var wx = x + w * (sm ? 0.5 : 0.42), ww = w * 0.16, wy = y + h * 0.13, wh = h * 0.4; c.fillStyle = '#fff'; c.fillRect(wx - 4, wy - 4, ww + 8, wh + 8); c.fillStyle = lg(c, 0, wy, 0, wy + wh, ['#9FD0EC', '#E3F3F6']); c.fillRect(wx, wy, ww, wh); c.fillStyle = '#9BC08C'; c.fillRect(wx, wy + wh * 0.74, ww, wh * 0.26); c.fillStyle = '#fff'; c.fillRect(wx + ww / 2 - 1.5, wy, 3, wh); c.fillStyle = a.i ? '#D98B7A' : '#7FA7BF'; [0, 1].forEach(function(k){ c.beginPath(); c.moveTo(wx + (k ? ww + 6 : -6), wy - 6); c.lineTo(wx + (k ? ww * 0.72 : ww * 0.28), wy - 6); c.quadraticCurveTo(wx + (k ? ww * 0.96 : ww * 0.04), wy + wh * 0.5, wx + (k ? ww + 6 : -6), wy + wh + 6); c.closePath(); c.fill(); });
      if(!sm){ var kx = x + w * 0.62, kw = w * 0.13; c.fillStyle = '#C9A77D'; c.fillRect(kx, y + h * 0.3, kw, 5); ['#5B8C78', '#D9A441', '#B4562F', '#6D88A6'].forEach(function(q, i){ c.fillStyle = q; rr(c, kx + 6 + i * kw * 0.24, y + h * 0.3 - h * 0.1, kw * 0.17, h * 0.1, 3); c.fill(); }); }
      c.fillStyle = lg(c, 0, fl - h * 0.12, 0, fl, ['#B98E60', '#A3784C']); c.fillRect(x, fl - h * 0.13, w, h * 0.13); c.fillStyle = 'rgba(60,35,15,.2)'; c.fillRect(x, fl - h * 0.13, w, 2.5); c.fillStyle = '#5B4636'; c.fillRect(x, fl, w, o.sl);
      c.fillStyle = '#7C4A38'; c.fillRect(x, y0, w, o.hd); c.restore(); // header: who lives here
      var v = S.v, t1 = v.kind === 'two' ? 'Household ' + (a.i + 1) : v.L.b ? 'Apartment ' + (a.i + 1) : 'One household', tag = a.h.tag; text(c, t1, x + w / 2, y0 + (tag ? o.hd * 0.33 : o.hd * 0.5), sm ? 13 : 18, '#fff', 'center'); if(tag) text(c, tag, x + w / 2, y0 + o.hd * 0.72, fit(c, tag, sm ? 11.5 : 15, w - 10), '#F9DFC6', 'center');
      c.fillStyle = '#3E3227'; rr(c, o.tx0 - 5, o.ty0 - 3, o.tx1 - o.tx0 + 10, o.ty1 - o.ty0 + 8, 6); c.fill(); c.fillStyle = lg(c, 0, o.ty0, 0, o.ty1, ['#EAF4F4', '#CFE3E4']); c.fillRect(o.tx0, o.ty0, o.tx1 - o.tx0, o.ty1 - o.ty0);
    }
    function pipe(c, pts, w){ c.lineJoin = 'round'; c.lineCap = 'butt'; [[w * 2 + 3, '#5D5347'], [w * 2, '#C9BBA2'], [w * 1.45, '#F2EBDC']].forEach(function(q){ c.lineWidth = q[0]; c.strokeStyle = q[1]; c.beginPath(); pts.forEach(function(p, i){ c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.stroke(); }); }
    function stream(c, pts, r, per, phase, share, teal){ // coins along a pipe. per: coins on it; phase: how far they have come; share: of the coins, which part is there
      var L = [0], i, k; for(i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); var all = L[L.length - 1], n = Math.max(1, Math.round(all / (r * 2.5))); if(share <= 0) return; for(k = -1; k <= n; k++){ var id = k - Math.floor(phase), f = (k + phase - Math.floor(phase)) / n * all; if(f < 0 || f > all) continue; if(share < 1 && ((id * 0.618034) % 1 + 1) % 1 >= share) continue; for(i = 1; i < pts.length - 1 && L[i] < f; i++); var u = (f - L[i - 1]) / (L[i] - L[i - 1] || 1); coin(c, mix(pts[i - 1][0], pts[i][0], u), mix(pts[i - 1][1], pts[i][1], u), r, teal); }
    }
    function people2(c, a, o, gone){ var h = (a.fl - o.sl - a.y0 - o.hd) * (a.sm ? 0.64 : 0.8), y = a.fl - o.sl - (a.sm ? 1 : 2), x = a.x + a.w * (a.sm ? 0.47 : 0.43), k = (S.q ? S.q.seed : 3) + a.i * 5, i1 = (k * 7) % 24, i2 = (k * 11 + 9) % 24, sw = K.reduced() ? 0 : Math.sin(now0 * 1.1 + a.i * 2) * 0.5; if(lookOf(i1).w === lookOf(i2).w) i2 = (i2 + 1) % 24; var tx = x + a.w * (a.sm ? 0.135 : 0.1), tw = h * 0.42, th = h * 0.42; c.fillStyle = 'rgba(40,25,10,.2)'; c.beginPath(); c.ellipse(tx, y, tw * 0.55, 3, 0, 0, 7); c.fill(); c.fillStyle = '#7B5432'; c.fillRect(tx - tw * 0.4, y - th, tw * 0.07, th); c.fillRect(tx + tw * 0.33, y - th, tw * 0.07, th); rr(c, tx - tw / 2, y - th - 3, tw, th * 0.13, 3); c.fillStyle = '#A9784A'; c.fill(); if(!gone){ c.fillStyle = '#E8E2D6'; c.beginPath(); c.arc(tx, y - th - 4, tw * 0.2, 0, PI); c.fill(); [['#C8402F', -0.1], ['#E0A92E', 0.02], ['#5F9A4A', 0.12]].forEach(function(q){ c.fillStyle = q[0]; c.beginPath(); c.arc(tx + q[1] * tw, y - th - 6 - tw * 0.03, tw * 0.075, 0, 7); c.fill(); }); } person(c, i1, gone ? 'cross' : 'stand', x - h * 0.02 + sw, y, h, {}); person(c, i2, gone ? 'sit' : 'hold', x + a.w * (a.sm ? 0.27 : 0.2) - sw, y + 1, h * 0.97, { flip: true }); }
    function calendar(c, a, o, v){ // on the wall: which year, or which month
      var sm = a.sm, w = sm ? 40 : 70, h = sm ? 38 : 60, x = a.x + a.w * (sm ? 0.97 : 0.975) - w, y = a.y0 + o.hd + (sm ? 5 : 10); c.fillStyle = 'rgba(40,30,20,.2)'; c.fillRect(x + 2, y + 3, w, h); c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.fillStyle = '#B23A2E'; c.fillRect(x, y, w, h * 0.32); var t = v.kind === 'years' ? 'Year' : 'Month', n = v.kind === 'years' ? String(Math.round(D.t)) : X.num(Math.round(D.t * 2) / 2); text(c, t, x + w / 2, y + h * 0.17, sm ? 9.5 : 14, '#fff', 'center'); text(c, n, x + w / 2, y + h * 0.68, sm ? 16 : 27, INK, 'center');
    }
    function bills(c, x, y, u, n){ for(var i = 0; i < n; i++){ c.save(); c.translate(x + (rnd(i, 7) - 0.5) * u * 0.7, y - i * u * 0.24); c.rotate((rnd(i, 8) - 0.5) * 0.3); c.fillStyle = i % 2 ? '#fff' : '#F6EFE2'; c.fillRect(-u, -u * 0.5, u * 2, u); c.strokeStyle = DEBT; c.lineWidth = 1; c.strokeRect(-u, -u * 0.5, u * 2, u); c.beginPath(); c.moveTo(-u, -u * 0.5); c.lineTo(0, u * 0.12); c.lineTo(u, -u * 0.5); c.stroke(); c.restore(); } }
    function cash1(v){ return S.q && S.q.done && settled() ? X.usd(v) : X.near(v); } // the exact amount once a problem is solved
    function nb(t){ return String(t).replace(/−\$/g, '−\u2060$'); } // a minus sign stays with its amount
    function flat(c, a, sc){
      var v = S.v, h = a.h, o = geo(a), sm = a.sm, r = o.px * 0.72, stop = v.kind === 'stop', yr = v.kind === 'years', two = v.kind === 'two', spots = v.kind === 'spots', Lr = layers(h), sum = Lr.list.reduce(function(q, l){ return q + l[0]; }, 0), topY = sc.z - sum * sc.k, j = [o.pay, o.run], P1 = [[o.pay, a.y0 + o.hd], j], P2 = [j, [o.exit, o.run]], P3 = [j, [o.pay, o.ty0 + 6]], P4 = [[o.pay, o.ty0 + 6], j, [o.exit, o.run]], ph = D.t * (stop ? 7 : 5), gone = stop && h.cash > 0 && D.t >= X.lasts(h) - 1e-6 && D.open >= 1, helped = stop && h.help && D.t < h.helpFor && D.t > 0 || stop && h.help && D.t === 0, px = sm ? 11.5 : 15;
      // the tank: glass, water, pit
      var x0 = o.tx0, x1 = o.tx1, i; c.save(); c.beginPath(); c.rect(x0, o.ty0, x1 - x0, o.ty1 - o.ty0); c.clip(); if(sc.lo){ c.fillStyle = lg(c, 0, sc.z, 0, o.ty1, ['#4A3626', '#2F2117']); c.fillRect(x0, sc.z, x1 - x0, o.ty1 - sc.z); if(Lr.debt > 0){ var dh = Lr.debt * sc.k; c.fillStyle = lg(c, 0, sc.z, 0, sc.z + dh, ['#C9462F', '#8E2415']); c.fillRect(x0, sc.z, x1 - x0, dh); c.fillStyle = 'rgba(255,255,255,.12)'; for(i = 0; i < 9; i++) c.fillRect(x0 + i * (x1 - x0) / 9, sc.z, 6, dh); } }
      var y = sc.z; Lr.list.forEach(function(l, n){ var hh = l[0] * sc.k, yy = y - hh, topmost = n === Lr.list.length - 1; if(l[1] === 'brick') bricks(c, x0, yy, x1 - x0, hh, sm ? 8 : 13); else { c.fillStyle = lg(c, 0, yy, 0, y, [l[1], hex(l[1], '#063F46', 0.28)]); c.beginPath(); c.moveTo(x0, y + 1); c.lineTo(x0, yy); for(i = 0; i <= 12; i++) c.lineTo(x0 + i * (x1 - x0) / 12, yy + (topmost && hh > 4 && !K.reduced() ? Math.sin(now0 * 1.8 + i * 0.9 + a.i) * (sm ? 0.9 : 1.6) : 0)); c.lineTo(x1, y + 1); c.closePath(); c.fill(); if(topmost){ c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x0, yy, x1 - x0, Math.min(2, hh)); } if(l[1] === C3 && !K.reduced() && hh > 12) for(i = 0; i < 6; i++){ var bu = (now0 * 0.22 + rnd(i, 5)) % 1; c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x0 + (0.1 + 0.8 * rnd(i, 6 + a.i)) * (x1 - x0), y - bu * hh, sm ? 1.6 : 2.8, 0, 7); c.fill(); } } y = yy; }); c.restore();
      // the ruler on the glass
      if(!spots && !Lr.ask){ var st = [500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 250000].filter(function(q){ return (sc.z - o.ty0) / sc.k / q <= (sm ? 4.6 : 6); })[0] || 500000, q; for(q = 0; q * st * sc.k < sc.z - o.ty0 - 8; q++){ var ty = sc.z - q * st * sc.k, on = ty > topY - 5 && (q > 0 || sum * sc.k > 18); c.fillStyle = on && sum > 0 ? 'rgba(255,255,255,.75)' : 'rgba(30,60,66,.55)'; c.fillRect(x1 - (sm ? 6 : 11), ty - 0.7, sm ? 6 : 11, 1.5); if(q === 0 && !sc.lo) continue; var pale = Lr.list.length && Lr.list[Lr.list.length - 1][1] === C3 && ty < topY + Lr.list[Lr.list.length - 1][0] * sc.k + 4; text(c, !q ? '$0' : q * st >= 1e6 ? '$' + X.num(q * st / 1e6) + 'M' : '$' + X.num(q * st / 1000) + 'k', x1 - (sm ? 8 : 15), q ? ty : ty - (sm ? 7 : 9), sm ? 9.5 : 12, on && sum > 0 && !pale ? '#fff' : '#2C5258', 'right'); } }
      if(sc.lo){ c.fillStyle = '#F6E3C0'; c.fillRect(x0, sc.z - 1.2, x1 - x0, 2.4); }
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = sm ? 1.5 : 2.5; c.strokeRect(x0, o.ty0, x1 - x0, o.ty1 - o.ty0);
      // words in the water, where there is room
      y = sc.z; if(!spots) Lr.list.forEach(function(l){ var hh = l[0] * sc.k, lp = sm ? 11.5 : 15; if(l[2] && hh > lp * 1.25 && (yr || stop)){ var t = l[2] + (sm ? '' : ': ' + cash1(l[0])); text(c, t, x0 + (sm ? 8 : 16), y - hh / 2, fit(c, t, lp, (x1 - x0) * 0.72), l[1] === C3 ? '#06393F' : '#fff', 'left', false); } y -= hh; });
      // pipes in front of the wall
      pipe(c, P3, o.px * 0.8); pipe(c, [[o.pay, a.y0 + o.hd - 1], j, [o.exit, o.run]], o.px);
      if(yr || two || spots || v.kind === 'tank'){ var keep = clamp((h.pay - h.spend) / h.pay, 0, 1), fat = clamp(h.pay / 60000 / (two ? 0.1 : 1), 0.6, 1); stream(c, P1, r, 0, ph, 1); stream(c, P2, r, 0, ph, 1 - keep); stream(c, P3, r * 0.92, 0, ph, keep); }
      if(stop){ if(helped) stream(c, P1, r, 0, ph, 0.5); if(!gone && D.open >= 1){ stream(c, P4, r, 0, ph, 1 - (helped ? 0.5 : 0), true); if(helped) stream(c, P2, r * 0.9, 0, ph + 0.5, 0.5); } if(!helped){ c.fillStyle = '#4A555C'; rr(c, o.pay - o.px * 1.7, a.y0 + o.hd + (sm ? 44 : 74), o.px * 3.4, o.px * 0.9, 3); c.fill(); c.fillStyle = DEBT; c.beginPath(); c.arc(o.pay, a.y0 + o.hd + (sm ? 44 : 74) + o.px * 0.45, o.px * 0.95, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(o.pay - o.px * 0.4, a.y0 + o.hd + (sm ? 44 : 74) + o.px * 0.05); c.lineTo(o.pay + o.px * 0.4, a.y0 + o.hd + (sm ? 44 : 74) + o.px * 0.85); c.moveTo(o.pay + o.px * 0.4, a.y0 + o.hd + (sm ? 44 : 74) + o.px * 0.05); c.lineTo(o.pay - o.px * 0.4, a.y0 + o.hd + (sm ? 44 : 74) + o.px * 0.85); c.stroke(); } }
      people2(c, a, o, gone); if(yr || stop) calendar(c, a, o, v);
      if(gone){ c.save(); rr(c, a.x, a.y0 + o.hd, a.w, a.fl - o.sl - a.y0 - o.hd, 2); c.fillStyle = 'rgba(22,28,48,.42)'; c.fill(); c.restore(); bills(c, a.x + a.w * (sm ? 0.32 : 0.3), a.fl - o.sl - 6, sm ? 8 : 14, Math.min(7, 1 + Math.floor((D.t - X.lasts(h)) * 1))); }
      // the flows in numbers
      var un = stop || two || spots && 0 ? ' a month' : ' a year', ly = a.y0 + o.hd + (sm ? 13 : 22), lx = o.pay + (sm ? -o.px * 1.6 : o.px * 2), mw = a.w * (sm ? 0.6 : 0.34);
      if(spots){ [['flows in', INC, lx, ly], ['flows out', OUT, a.x + a.w - 8, o.run - o.px * 2.3, 'right'], ['is owned', WEA, (x0 + x1) / 2, sc.z - 35 * sc.k, 'center'], ['is owed', DEBT, (x0 + x1) / 2, (sc.z + o.ty1) / 2, 'center']].forEach(function(q){ pill(c, q[0], q[2], q[3], sm ? 13 : 17, '#fff', q[1], q[1], 200, q[4] || 'left'); }); if(S.q && S.q.done){ var at = { income: [o.pay + a.w * 0.12, ly], spend: [a.x + a.w * 0.82, o.run - o.px], wealth: [(x0 + x1) / 2, sc.z - 35 * sc.k], debt: [(x0 + x1) / 2, (sc.z + o.ty1) / 2] }[S.q.p.answer], pu = K.reduced() ? 1 : 0.7 + 0.3 * Math.sin(now0 * 4); c.lineWidth = 6; c.strokeStyle = 'rgba(242,178,27,' + pu + ')'; c.beginPath(); c.ellipse(at[0], at[1], sm ? 62 : 92, sm ? 24 : 34, 0, 0, 7); c.stroke(); } return; }
      if(h.pay || stop && h.help){ var pt = stop ? (helped ? 'Help: ' + X.usd(h.help) + un : gone || D.t > 0 || !h.help ? 'No pay' : 'No pay') : 'Paid ' + X.usd(h.pay) + (sm && yr ? ' a year' : un); pill(c, pt, lx, ly, px, stop && !helped ? '#4A555C' : '#FFF4D2', stop && !helped ? '#fff' : INC, stop && !helped ? '#fff' : INC, mw + (sm ? 20 : 30), 'left'); }
      if(h.spend != null){ var sp = gone ? 'Bills not paid' : (sm ? 'Spent ' : 'Spent: ') + X.usd(h.spend) + un; pill(c, sp, a.x + a.w - (sm ? 4 : 10), o.run - o.px * (sm ? 2.4 : 2.3), px, gone ? DEBT : '#fff', gone ? '#fff' : OUT, gone ? '#fff' : OUT, a.w * (sm ? 0.86 : 0.5), 'right'); }
      // what is there
      var tl, val = Lr.debt ? -Lr.debt : stop ? X.cash(h, D.t) : sum; if(Lr.ask) tl = '?'; else if(Lr.debt) tl = 'Owes ' + cash1(Lr.debt); else if(stop) tl = gone ? (h.house ? 'Bank empty' : 'Nothing left') : cash1(val) + (h.house ? ' in the bank' : ''); else tl = cash1(val); var vy = Lr.debt ? sc.z + Lr.debt * sc.k + (sm ? 14 : 19) : Math.min(topY - (sm ? 13 : 18), sc.z - (sm ? 14 : 20)); if(Lr.debt && vy > o.ty1 - 10) vy = sc.z - (sm ? 13 : 18); vy = clamp(vy, o.ty0 + (sm ? 12 : 16), o.ty1 - (sm ? 11 : 14)); if(Lr.ask) vy = (o.ty0 + sc.z) / 2; pill(c, tl, (x0 + x1) / 2, vy, Lr.ask ? 26 : sm ? 14 : 21, Lr.debt || gone ? DEBT : WEA, '#fff', '#fff', (x1 - x0) * 0.86);
    }

    /* ================================================================ painting: a hundred households in line */
    function lineUp(c){
      var L = G.line, v = S.v, i, key = L.L + '|' + L.h + '|' + L.x0; if(PEOPLE.key !== key || !PEOPLE.ok){ var ok = WHO.every(function(w){ return IMG[w] && IMG[w].ok; }); PEOPLE = { key: key, ok: ok, v: canvas(G.W, L.h * 1.3, function(q){ for(i = 0; i < 100; i++) person(q, (i * 7 + 3) % 24, ['stand', 'stand', 'cross', 'hold'][(i * 5) % 4], L.x0 + (i + 0.5) / 100 * L.L, L.h * 1.2 - (i % 2 ? 2 : 0), L.h * (0.95 + 0.08 * rnd(i, 6)), { noShade: true }); }) }; }
      c.drawImage(PEOPLE.v, 0, L.feet - L.h * 1.2, G.W, L.h * 1.3);
      var C = D.coins.slice().sort(function(a, b){ return b.y - a.y || a.x - b.x; }); C.forEach(function(q){ disc(c, q.x, q.y + 3, L.d, L.th, D.teal); });
      var quiet = S.q && !S.q.done, nx = L.x0 + D.veil / 100 * L.L, g = v.g, nn = X.coins(g), x = 0, calm = D.coins.every(function(q){ return q.k >= 1; }); 
      if(!quiet){ c.fillStyle = 'rgba(28,38,60,.32)'; if(D.veil < 99.9){ c.save(); c.beginPath(); c.rect(nx, G.top - 2, G.W - nx, L.feet + 4 - G.top); c.clip(); c.fillRect(nx, G.top - 2, G.W - nx, L.feet + 6 - G.top); c.restore(); c.fillStyle = '#fff'; c.fillRect(nx - 1.5, G.top + (G.nar ? 34 : 40), 3, L.feet - G.top - (G.nar ? 34 : 40)); } }
      if(calm){ g.forEach(function(q, gi){ var a = L.x0 + x / 100 * L.L, b = L.x0 + (x + q[0]) / 100 * L.L, list = D.coins.filter(function(u){ return u.g === gi; }), top = Math.min.apply(0, list.map(function(u){ return u.y; })) - L.th, mid = list.reduce(function(m, u){ return m + u.x; }, 0) / list.length, col = v.what === 'income' || v.kindIn ? INC : v.what === 'wealth' ? WEA : INK, sm = G.nar, w = b - a, lab = q[0] + (q[0] === 1 ? ' household: ' : ' households: ') + X.pc(q[1]), px = sm ? 11.5 : 15; x += q[0]; if(w > 30 && w < (g.length === 5 ? wd(c, '20 households: 38.5%', px) : wd(c, lab, px)) + px * 1.1 + 4) lab = X.pc(q[1]); var W = wd(c, lab, px) + px * 1.1; pill(c, lab, clamp(mid, W / 2 + 5, G.W - W / 2 - 5), top - px * 1.1, px, '#fff', col, col); }); }
      // the ruler under their feet
      c.fillStyle = '#6A5B44'; c.fillRect(L.x0, L.rule - 1.5, L.L, 3); X.edges(g).concat([0]).forEach(function(e){ if(G.nar && e === 99) return; var px = L.x0 + e / 100 * L.L; c.fillRect(px - 1, L.rule - 7, 2, 14); }); var ty = G.ex ? L.rule - 17 : L.rule + 10; text(c, 'poorest', L.x0, ty, G.nar ? 11.5 : 14, '#4C3F2B', 'left', true); text(c, 'richest', L.x0 + L.L, ty, G.nar ? 11.5 : 14, '#4C3F2B', 'right', true);
      if(!quiet && D.veil === v.n){ var s1 = X.upTo(g, v.n), t1 = (G.nar ? '' : 'Poorest ') + v.n + ': ' + X.pc(s1), t2 = (G.nar ? '' : 'The other ') + (100 - v.n) + ': ' + X.pc(Math.round((100 - s1) * 10) / 10), p2 = G.nar ? 14 : 20, w1 = wd(c, t1, p2) + p2 * 1.1, w2 = wd(c, t2, p2) + p2 * 1.1, yy = G.top + (G.nar ? 16 : 20), col2 = D.teal > 0.5 ? WEA : v.what === 'equal' ? INK : INC; if(v.n >= 100) pill(c, 'All 100: 100%', G.W / 2, yy, p2, col2, '#fff', '#fff'); else { var xb = clamp(nx, w1 + 8, G.W - w2 - 8); pill(c, t1, xb - 4, yy, p2, col2, '#fff', '#fff', 999, 'right'); pill(c, t2, xb + 4, yy, p2, '#3A4654', '#fff', '#fff', 999, 'left'); } }
    }

    function paint(){
      if(!G) return; var c = cx, v = S.v, i; if(!bg) bg = backdrop(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(v.kind === 'line'){ c.save(); c.beginPath(); c.rect(0, 0, G.W, G.line.wall - 30); c.clip(); for(i = 0; i < 3; i++) cloud(c, ((rnd(i, 2) + i * 0.36) * G.W + now0 * (4 + i * 2)) % (G.W + 160) - 130, 70 + i * 34, 70 + i * 22); c.restore(); lineUp(c); }
      else { if(G.top > 40){ c.save(); c.beginPath(); c.rect(0, 0, G.W, G.top + 4); c.clip(); for(i = 0; i < 3; i++) cloud(c, ((rnd(i, 2) + i * 0.36) * G.W + now0 * (4 + i * 2)) % (G.W + 160) - 130, G.top - 8 - i * 11, 70 + i * 22); c.restore(); } var sc = scaleOf(); G.ap.forEach(function(a){ flat(c, a, sc); }); }
      if(G.time) text(c, v.kind === 'years' ? 'Years: ' + v.t : 'Months without pay: ' + X.num(v.t), G.kx[0] - (G.nar ? 26 : 30), G.ky - 33, G.nar ? 14 : 17, INK, 'left', true);
      if(FADE){ c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - ease(FADE.t); c.drawImage(FADE.v, 0, 0, cv.width, cv.height); c.globalAlpha = 1; }
    }

    /* ---- words */
    function aria(){ var v = S.v, m = ''; if(v.kind === 'line') m = 'A hundred households in line, poorest first, and a hundred coins in heaps behind them. ' + v.g.map(function(q){ return q[0] + ' households: ' + X.pc(q[1]); }).join(', ') + '.'; else if(v.kind === 'years') m = 'Two apartments with a tank of wealth under each. Year ' + v.t + ': ' + G_ap().map(function(h){ return X.near(X.wealth(h, S.q && !S.q.done ? 0 : v.t, v.rate)); }).join(' and ') + '.'; else if(v.kind === 'stop' && v.hide) m = 'The pay has stopped. How much must be in the bank is the question.'; else if(v.kind === 'stop') m = 'The pay has stopped. Money in the bank after ' + X.mon(S.q && !S.q.done ? 0 : v.t) + ': ' + G_ap().map(function(h){ return X.near(X.cash(h, S.q && !S.q.done ? 0 : v.t)); }).join(' and ') + '.'; else m = 'An apartment with a pipe for income, a pipe for spending, a tank for what is owned and a pit for what is owed.'; cv.setAttribute('aria-label', m); }
    function G_ap(){ return S.v.L.b ? [S.v.L.a, S.v.L.b] : [S.v.L.a]; }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 4]; }
    function knob(){ var v = S.v.kind; return (v === 'line' ? kL.el : v === 'stop' ? kM.el : kT.el).querySelector('.tk2-knob'); }
    var cueT = K.cue(layer, { key: 'sgy-iw-time', text: 'Drag: let time pass', side: 'right', at: function(){ var p = at(knob()), h = knob().getBoundingClientRect().height / 2 - 4; return [p[0], p[1] - h * (G ? G.W : 1) / (scene.clientWidth || 1)]; } }), cueL = K.cue(layer, { key: 'sgy-iw-line', text: 'Drag along the line', side: 'above', at: function(){ var p = at(knob()); return [p[0], p[1] - 44]; } });
    function theCue(){ return S.v.kind === 'line' ? cueL : cueT; }
    var cue = { hide: function(u){ if(u) theCue().hide(true); else { cueT.hide(false); cueL.hide(false); } }, show: function(){ theCue().show(); }, active: function(){ return theCue().active(); }, place: function(){ theCue().place(); } };
    var led = false; // Next, without opening the tab, opens it once: the step after it would point at nothing
    var tour = K.tour({ key: 'sgy-iw', label: 'Show me how', steps: [
      { id: 't', text: 'Let the years pass. Both get the same pay. Watch the two tanks.', target: knob },
      { id: 'tab', text: 'Now open “A hundred households”.', target: function(){ return tabs.el.querySelectorAll('.tk2-tab')[2]; } },
      { id: 'seg', text: 'Turn income into wealth. Where do the coins go?', target: function(){ if(!led && !S.q && EX.tab !== 'line'){ led = true; goTab('line'); cue.hide(false); } return seg; } },
      { id: 'line', text: 'Drag along the line, from the poorest to the richest, and read what they hold together.', target: knob }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    tabs.el.addEventListener('click', function(){ if(EX.tab === 'line') tour.did('tab'); });
    function startTour(){ led = false; cue.hide(false); if(!S.q){ EX.years.L = X.LIVES[0]; EX.years.t = 0; EX.line.what = 'income'; EX.line.g = X.GROUPS.income; EX.line.n = 20; goTab('years'); cue.hide(false); } tour.start(true); }
    var ref = el('div', 'iw-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var v = S.v, o = ''; if(!S.q){ o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">The numbers on the picture</h3>';
        if(v.kind === 'years') o += T.dataTable(['After ' + X.yrs(v.t), 'Apartment 1', 'Apartment 2'], [['Pay a year', X.usd(v.L.a.pay), X.usd(v.L.b.pay)], ['Kept a year', X.usd(X.kept(v.L.a)), X.usd(X.kept(v.L.b))], ['From the start', X.usd(v.L.a.w0), X.usd(v.L.b.w0)], ['Saved from pay', X.usd(X.kept(v.L.a) * v.t), X.usd(X.kept(v.L.b) * v.t)], ['Growth, or interest on the debt', X.usd(X.parts(v.L.a, v.t).earned), X.usd(X.parts(v.L.b, v.t).earned)], ['Wealth', X.usd(X.wealth(v.L.a, v.t)), X.usd(X.wealth(v.L.b, v.t))]]);
        else if(v.kind === 'stop') o += T.dataTable(['', 'Apartment 1', 'Apartment 2'], [['Spending a month', X.usd(v.L.a.spend), X.usd(v.L.b.spend)], ['In the bank at the start', X.usd(v.L.a.cash), X.usd(v.L.b.cash)], ['In the house', X.usd(v.L.a.house), X.usd(v.L.b.house)], ['The bank money lasts', X.mon(X.lasts(v.L.a)), X.mon(X.lasts(v.L.b))]]);
        else o += T.dataTable(['Households in 100', 'Share', 'Coins'], v.g.map(function(q, i){ return [q[0], X.pc(q[1]), X.coins(v.g)[i]]; })); }
      ref.innerHTML = o + '<h3 class="ls-title-l">The words</h3><p><b>Income</b> flows in over time: wages, rent, interest, a pension. <b>Wealth</b>, or net worth, is there at one moment: all that is owned minus all that is owed. Income becomes wealth only if some of it is kept.</p>' +
        '<h3 class="ls-title-l">Where the shares come from</h3><p>Income: US Census Bureau, report P60-286, money income before taxes in 2024. Wealth: Federal Reserve, Distributional Financial Accounts, third quarter of 2026, published on December 18, 2026. That release was the first to use the 2025 Survey of Consumer Finances, and it changed the estimates for earlier quarters too. That is why older texts may give the top 1% nearly a third. The shares are rounded to whole coins that add up to 100.</p><p>The line is sorted again for each view. The household with the most income is not always the one with the most wealth. For a curve of the same shares, see the notes on the Lorenz curve.</p>' +
        '<h3 class="ls-title-l">How many could last three months?</h3><p>In a Federal Reserve survey for 2025, 55% of adults said that they had set aside money for three months of expenses. Among those with a family income under $25,000 it was 21%, and at $100,000 or more it was 75%.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The households are invented. Wealth earns 4% a year after prices, and a debt costs the same 4%. Real returns jump up and down, and many debts cost more. Pay and spending stay the same for 30 years. Nobody falls ill, moves in or out, or pays tax on what the wealth earns.</p><p>The tool does not say how much inequality is fair, and it is not advice about money. The notes cover why wealth differs between groups, and what law and history had to do with it.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'iw-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function viewOf(p){ // the picture of a problem, before the answer
      if(p.pic === 'line') return { kind: 'line', what: p.kind, g: p.groups, n: p.at }; if(p.pic === 'spots') return { kind: 'spots', L: { a: { pay: 60000, spend: 48000 } }, t: 0 };
      if(p.pic === 'tank') return { kind: 'tank', L: { a: { w: p.w } }, t: 0, hide: true }; if(p.pic === 'stop') return { kind: 'stop', hide: p.ask === 'need', L: { a: p.h }, t: 0, max: Math.max(1, p.m) };
      if(p.pic === 'two') return { kind: 'two', hide: true, t: 0, L: { a: { pay: p.a.pay, spend: p.a.spend, w: p.a.cash + p.a.house - p.a.owe }, b: { pay: p.b.pay, spend: p.b.spend, w: p.b.cash + p.b.house - p.b.owe } } };
      var h = p.h; return p.ask === 'gap' ? { kind: 'years', rate: p.rate, t: 0, max: p.n, L: { a: { pay: h.pay, spend: h.spend, w0: 0, tag: 'starts with nothing' }, b: { pay: h.pay, spend: h.spend, w0: h.w0, tag: 'starts with ' + X.usd(h.w0) } } } : { kind: 'years', rate: p.rate, t: 0, max: p.n, L: { a: h } };
    }
    function show(){ G = null; D.coins = []; D.t = S.v.t || 0; D.open = 1; if(S.v.kind === 'line'){ D.veil = S.v.n; D.teal = S.v.what === 'wealth' ? 1 : 0; } sync(); layout(true); change(true); }
    function openQ(){
      var q = S.q, p = q.p; halt(); s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; S.v = viewOf(p); show();
      var form = el('form', 'iw-form'), msg = el('div', 'iw-msg'), sol = el('ol', 'iw-sol'), act = el('div', 'iw-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.table) form.appendChild(el('div', 'iw-table', T.dataTable(p.table.cols, p.table.rows, p.table.cap)));
      if(!p.options){ num = el('label', 'iw-num', '<span class="iw-lab">Your answer</span><span class="iw-in"><input type="text" inputmode="text" autocomplete="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'iw-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'iw-op', '<input type="radio" name="iw-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri iw-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = inp ? null : ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function word(v){ return p.unit === 'dollars' ? X.usd(v) : X.num(v, p.unit === 'times' && v >= 100 ? 0 : 1) + (p.unit === 'percent' ? '%' : p.unit === 'times' ? ' times' : p.unit === 'months' ? (v === 1 ? ' month' : ' months') : ' years'); }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = p.unit === 'dollars' ? X.usd(p.key).replace('$', '') : X.num(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        q.place(); var v = S.v; if(v.kind === 'years') v.t = p.n; else if(v.kind === 'stop'){ v.t = p.m; v.hide = false; } else if(v.hide){ v.hide = false; if(!K.reduced()) D.open = 0; } if(v.kind === 'line' && !K.reduced()) D.veil = 0; // the picture plays the answer: time passes, a tank fills, the line lights up
        G = null; layout(true); change();
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + (p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : word(p.key)) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + nb(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'iw-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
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
    s.add('about', el('div', 'iw-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); waiting.push(function(){ paint(); });
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else goTab('years');
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__iw = { S: S, D: D, EX: EX, G: function(){ return G; }, busy: function(){ return !settled(); }, q: function(){ return S.q; }, layers: layers, drawn: function(){ return G.ap ? G.ap.map(function(a){ return a.h; }) : []; } };
  });
})();
