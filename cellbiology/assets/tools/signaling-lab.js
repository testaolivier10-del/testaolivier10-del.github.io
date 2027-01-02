/* Signaling Lab (cellbiology/tools/signaling-lab.html): docs/tools-v2-signaling-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: break a step or jam it on, and see what still gets through. The pair of changes tells the order.
   A cell with a signal running from its receptor to its genes (or to its ribosomes); every step is a tap. Third tab: a chain of
   enzymes, where the same question has the other answer.

   S.st = { path, set, sig } is all that is set; everything drawn or written is worked out from it (CelMath.signalingLab). A only
   eases what is drawn: a change runs down the path step by step, and the cause line comes in with it. Kit: LevlKit2. */
(function(){
  'use strict';
  var T = window.CelTools, M = window.CelMath, K = window.LevlKit2, X = M && M.signalingLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, NAME = 'signaling-lab';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function sm(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function hex(h){ return [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16); }); }
  function blend(a, b, t){ var p = hex(a), q = hex(b); return 'rgb(' + p.map(function(v, i){ return Math.round(mix(v, q[i], t)); }).join(',') + ')'; }

  /* One color per idea: amber on, gray resting, red broken and "turns off", green "turns on", purple stuck on, teal the signal */
  var CO = { off: ['#F4F7FA', '#B4C0CB', '#5D6C7B'], on: ['#FFF0BE', '#F0B02C', '#8A5A00'], brk: ['#EDE7E5', '#C2B6B3', '#7B6B68'], sig: ['#C9F0F0', '#2FA3AC', '#0E5A62'], P: ['#F9A48C', '#CF4522', '#7C2008'] };
  var MOL = { yel: ['#FFF0A8', '#EBC02E', '#8A6900'], pin: ['#FBC7DE', '#E0649B', '#8C2355'], bro: ['#C99B74', '#7A4A26', '#40220C'], blu: ['#C2DAF7', '#4583CF', '#1C4680'], gre: ['#C7EBC4', '#4DA64A', '#1E5E1D'] };
  var C = { light: { f0: '#D6EDF3', f1: '#EAF6F8', c0: '#FFF8E8', c1: '#F6E3BC', head: ['#FFE2B8', '#E09A55', '#96571C'], tail: '#CFA069', org: '#D79B6D', org2: '#A9683C', nu0: '#E9ECFA', nu1: '#C9D1EC', nuS: '#6F7DB0', ly0: '#EADCF2', ly1: '#C9ADDA', lyS: '#8A64A3', lab: '#0B1B33', pill: 'rgba(255,255,255,.94)', pillS: 'rgba(60,45,20,.28)', ok: '#23804E', no: '#C2331A', idle: '#9B917D', jam: '#6F35A5', sh: 'rgba(70,45,10,.26)' },
    dark: { f0: '#12303A', f1: '#193C47', c0: '#4B4130', c1: '#352D20', head: ['#F0C695', '#B97C42', '#6B3F16'], tail: '#8C6A43', org: '#8E603F', org2: '#C08B63', nu0: '#444C70', nu1: '#30375A', nuS: '#98A4D4', ly0: '#5B4668', ly1: '#46354F', lyS: '#B690CB', lab: '#F7F3EA', pill: 'rgba(20,24,30,.9)', pillS: 'rgba(255,255,255,.22)', ok: '#6FD39C', no: '#FF8A72', idle: '#8D8470', jam: '#C99BF2', sh: 'rgba(0,0,0,.4)' } }, P = C.light;
  var IC = { lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5" y="11" width="14" height="9" rx="2.5" fill="currentColor"/></svg>',
    go: '<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h20M15 4l8 8-8 8"/></svg>', stop: '<svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M3 12h20M23 3v18"/></svg>' };

  /* ---- small pictures: a dish of cells, a row of jars */
  var DOTS = (function(){ var r = M.rng(8), o = [], i; for(i = 0; i < 11; i++){ var a = i * 2.4, d = 3.4 * Math.sqrt(i + 0.3); o.push([20 + d * Math.cos(a), 20 + d * Math.sin(a), 2.5 + r() * 0.9]); } return o; })();
  function dish(on, col){ return '<svg class="sl-dish" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="17.6" fill="#0B1B33" opacity=".16"/><circle cx="20" cy="20" r="17.6" fill="#F3F6F2" stroke="#8FA3AE" stroke-width="1.8"/><circle cx="20" cy="20" r="14.6" fill="' + (on ? '#FFF7E0' : '#E9EEEA') + '" stroke="#C6D1D2" stroke-width="1"/>' + (on ? '<circle cx="20" cy="20" r="13" fill="' + col + '" opacity=".22"/>' : '') + DOTS.map(function(d){ return '<circle cx="' + d[0].toFixed(1) + '" cy="' + d[1].toFixed(1) + '" r="' + d[2].toFixed(1) + '" fill="' + (on ? col : '#FFFFFF') + '" stroke="' + (on ? '#3B2A08' : '#98A7AB') + '" stroke-width="' + (on ? 0.5 : 0.8) + '"/>'; }).join('') + '<path d="M8.5 14a13 13 0 0 1 9-7.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>'; }
  function jars(cmp, pile){ return '<span class="sl-jars" aria-hidden="true">' + cmp.map(function(c, i){ var end = i === cmp.length - 1, k = MOL[c.col], h = pile === i ? (end ? 9 : 19) : pile === cmp.length - 1 && !end || i < pile ? 2.5 : 0; return '<svg viewBox="0 0 22 30">' + (h ? '<path d="M3.4 ' + (27 - h) + 'h15.2v' + (h - 3) + 'a3 3 0 0 1-3 3H6.4a3 3 0 0 1-3-3z" fill="' + k[1] + '"/><path d="M3.4 ' + (27 - h) + 'h15.2" stroke="' + k[0] + '" stroke-width="1.6"/>' : '') + '<path d="M2.6 6v18.5A3.5 3.5 0 0 0 6 28h10a3.5 3.5 0 0 0 3.4-3.5V6M1.4 5.4h19.2" fill="none" stroke="#6E8390" stroke-width="1.7" stroke-linecap="round"/><path d="M6 10v10" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></svg>'; }).join('') + '</span>'; }
  function jar1(col){ return '<span class="sl-jars" aria-hidden="true"><svg viewBox="0 0 22 30">' + (col == null ? '' : '<path d="M3.4 8h15.2v16a3 3 0 0 1-3 3H6.4a3 3 0 0 1-3-3z" fill="' + MOL[col][1] + '"/><path d="M3.4 8h15.2" stroke="' + MOL[col][0] + '" stroke-width="1.6"/>') + '<path d="M2.6 6v18.5A3.5 3.5 0 0 0 6 28h10a3.5 3.5 0 0 0 3.4-3.5V6M1.4 5.4h19.2" fill="none" stroke="#6E8390" stroke-width="1.7" stroke-linecap="round"/></svg></span>'; }
  var COLS = ['yel', 'pin', 'bro', 'blu', 'gre'];

  T.mount(NAME, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function fresh(path, set, sig){ return { path: path, set: set || {}, sig: sig !== false, last: null }; }
    var EX = { grow: fresh(X.PATHS.grow), ins: fresh(X.PATHS.ins), enz: fresh(X.PATHS.enz) }, tab = 'grow', S = { mode: 'explore', q: null, st: EX.grow }, G = null, dpr = 1, font = 'sans-serif', bg = null;
    function chg(st){ return X.changed(st.path, st.set); }

    /* ---- the stage */
    var stage = el('div', 'sl-stage'), WHY = { grow: 'Break a step, or jam it on. What still gets through?', ins: 'Some steps turn the next one OFF. What gets through now?', enz: 'Enzymes pass a molecule along. Break one: what piles up?' };
    var head = K.head({ purpose: WHY.grow, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'Which path', big: true, value: 'grow', items: [{ value: 'grow', label: 'Growth signal', short: 'Growth' }, { value: 'ins', label: 'Insulin signal', short: 'Insulin' }, { value: 'enz', label: 'Enzyme chain', short: 'Enzymes' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'sl-scene', '<svg class="sl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="sl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var strip = el('div', 'sl-strip'), extra = el('div', 'sl-extra'), below = el('div', 'sl-below'); below.hidden = true; extra.hidden = true;
    var cause = K.cause({ label: 'Why this happens' }), why = el('div', 'sl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, why, strip, extra, below, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls on the picture */
    function mk(cls, html, fn){ var b = el('button', 'sl-b' + (cls ? ' ' + cls : ''), html); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var bS = mk('is-sig', '', function(){ first(); S.st.sig = !S.st.sig; changedNow(); tour.did('sig'); T.event('cellbiology-tool-set', { tool: NAME, what: 'signal' }); }); bS.setAttribute('role', 'switch');
    var bR = mk('is-re', K.icon('again') + '<span>Mend all</span>', function(){ S.st.set = locked(); S.st.last = null; changedNow(); try{ bS.focus({ preventScroll: true }); }catch(e){} });
    layer.el.appendChild(bS); layer.el.appendChild(bR);
    var taps = {}, arrows = [];
    function locked(){ var o = {}, q = S.q; if(q && !q.done && q.p.type === 'make') for(var k in q.p.set) o[k] = q.p.set[k]; return o; }
    function stateW(st, id){ return st.set[id] === 'on' ? 'stuck on' : st.set[id] === 'off' ? 'broken' : 'normal'; }
    function tapNode(id){
      var st = S.st, q = S.q; first(); if(q && q.p.type === 'order' && !q.done){ q.unplace(id); return; }
      var n = X.node(st.path, id), now = st.set[id], jam = st.path.kind === 'signal' && !n.side;
      if(!now) st.set[id] = 'off'; else if(now === 'off' && jam) st.set[id] = 'on'; else delete st.set[id];
      st.last = st.set[id] ? id : null; if(q) q.touched && q.touched(); changedNow(); tour.did('tap'); if(!q && st.set[id] === 'off' && jam) cue2.show(); else cue2.hide(st.set[id] === 'on');
      T.event('cellbiology-tool-set', { tool: NAME, what: n.name + ':' + (st.set[id] || 'normal') });
    }
    function buildTaps(){
      Object.keys(taps).forEach(function(k){ taps[k].el.remove(); }); taps = {}; arrows.forEach(function(b){ b.remove(); }); arrows = []; var p = S.st.path, q = S.q, open = q && q.p.type === 'order' && !q.done;
      p.nodes.forEach(function(n, i){ taps[n.id] = K.tap(layer, { key: 'cel-sl-step', label: n.name, box: [0, 0, 10, 10], chip: false, onClick: function(){ tapNode(n.id); } }); });
      if(open) for(var i = 0; i <= p.nodes.length; i++) (function(i){ var b = el('button', 'sl-arrow'); b.type = 'button'; b.addEventListener('click', function(){ first(); q.signs[i] *= -1; q.moved(); }); layer.el.appendChild(b); arrows.push(b); })(i);
    }
    function tapsOn(){ var q = S.q; if(!q) return true; if(q.p.type === 'order' || q.p.type === 'make') return true; return q.done; }
    function sigOn(){ return S.st.path.kind === 'signal' && (!S.q || S.q.done || S.q.p.type === 'make'); }
    function syncBtns(){
      var st = S.st, p = st.path, q = S.q, open = q && q.p.type === 'order' && !q.done; bS.hidden = !sigOn(); bS.innerHTML = '<i></i><span>' + esc(p.signal || '') + '</span>'; bS.setAttribute('aria-checked', String(st.sig)); bS.setAttribute('aria-label', (p.signal || '') + (st.sig ? ': on' : ': off'));
      bR.hidden = !tapsOn() || open || chg(st).length <= chg({ path: p, set: locked() }).length;
      p.nodes.forEach(function(n){ var t = taps[n.id]; if(!t) return; t.el.hidden = !tapsOn(); if(open){ t.el.setAttribute('aria-label', q.slot(n.id)); t.el.removeAttribute('aria-pressed'); return; } var w = stateW(st, n.id), lk = !!q && !q.done && q.p.type === 'make' && q.p.lock.indexOf(n.id) >= 0; t.el.disabled = lk; t.el.classList.toggle('is-lock', lk); t.pressed(!!st.set[n.id]); t.el.setAttribute('aria-label', n.name + ': ' + w + (lk ? '. Leave this one.' : '. Tap to ' + (w === 'normal' ? 'break it' : w === 'broken' && p.kind === 'signal' && !n.side ? 'jam it on' : 'mend it'))); });
      if(open) arrows.forEach(function(b, i){ var on = q.signs[i] > 0; b.className = 'sl-arrow' + (on ? ' is-go' : ' is-stop'); b.innerHTML = (on ? IC.go : IC.stop); b.setAttribute('aria-label', q.linkName(i) + (on ? ' turns on ' : ' turns off ') + q.linkName(i + 1) + '. Tap to change.'); });
    }
    function first(){ cue.hide(true); }
    function changedNow(){ syncBtns(); wave = true; done = -1; if(K.reduced()){ snap(); fade(); } words(true); refLater(); run(); }
    function fade(){ if(!K.reduced()) return; scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }

    /* ================================================================ layout: where each step sits */
    var LAY = {
      grow: { w: { mem: 0.27, N: { R: [0.13, 0.27], Ras: [0.315, 0.39], Raf: [0.47, 0.49], MEK: [0.6, 0.66], ERK: [0.735, 0.47] }, out: [0.89, 0.68] }, n: { mem: 0.225, N: { R: [0.2, 0.225], Ras: [0.72, 0.33], Raf: [0.76, 0.53], MEK: [0.4, 0.49], ERK: [0.19, 0.68] }, out: [0.63, 0.83] } },
      ins: { w: { mem: 0.27, N: { R: [0.11, 0.27], PI3K: [0.265, 0.42], pip3: [0.41, 0.3], PTEN: [0.41, 0.68], Akt: [0.55, 0.42], TSC: [0.68, 0.64], mTOR: [0.8, 0.42] }, out: [0.905, 0.74] }, n: { mem: 0.225, N: { R: [0.17, 0.225], PI3K: [0.445, 0.39], pip3: [0.64, 0.25], PTEN: [0.86, 0.4], Akt: [0.645, 0.52], TSC: [0.22, 0.61], mTOR: [0.55, 0.735] }, out: [0.8, 0.89] } } };
    function place0(p, W, H, nar){
      var o = {}, i, n = p.nodes.length; if(LAY[p.id]){ var L = LAY[p.id][nar ? 'n' : 'w'], r = rad(W, H, nar), my = Math.max(L.mem * H, 56 + r * 1.72 + clamp(H * 0.052, 17, 30) / 2), Y = function(y){ return my + (y - L.mem) / (1 - L.mem) * (H - my); }; /* the receptor stays clear of the switch above it */ for(var k in L.N) o[k] = [L.N[k][0] * W, Y(L.N[k][1])]; o.out = [L.out[0] * W, Y(L.out[1])]; o.sig = [o.R[0], 0]; if(o.pip3) o.pip3[1] = my + clamp(H * 0.052, 17, 30) * 0.5 + 12; return { N: o, mem: my }; }
      if(p.kind === 'enzyme'){ var pools = [], a, m = 2 * n + 1; for(i = 0; i <= n; i++){ a = (2 * i + 1) / (m + 1); var zz = clamp((H - W * 0.38) * 0.55, 0, H * 0.18) * (i % 2 ? 1 : -1); /* a tall picture: the chain goes up and down */ pools.push(nar ? [W * 0.6, H * mix(0.005, 0.97, a)] : [W * mix(-0.01, 1.01, a), H * 0.5 + zz]); } p.nodes.forEach(function(x, j){ o[x.id] = [(pools[j][0] + pools[j + 1][0]) / 2, (pools[j][1] + pools[j + 1][1]) / 2]; }); return { N: o, pools: pools }; }
      var ids = p.nodes.map(function(x){ return x.id; }); if(nar){ var Y = n < 4 ? [[0.3, 0.35], [0.74, 0.47], [0.24, 0.6]] : [[0.28, 0.335], [0.74, 0.44], [0.27, 0.555], [0.75, 0.665]]; ids.forEach(function(d, j){ o[d] = [Y[j][0] * W, Y[j][1] * H]; }); o.out = [(n < 4 ? 0.71 : 0.29) * W, H - clamp(W * 0.19, 60, 78) - 7]; o.sig = [0.3 * W, 0.085 * H]; return { N: o, mem: 0.19 * H }; }
      ids.forEach(function(d, j){ o[d] = [W * mix(0.2, 0.655, n < 2 ? 0 : j / (n - 1)), H * (j % 2 ? 0.7 : 0.52)]; }); o.out = [W * 0.885, H * 0.62]; o.sig = [W * 0.075, H * 0.14]; return { N: o, mem: 0.27 * H };
    }
    function rad(W, H, nar){ return nar ? clamp(Math.min(W * 0.074, H * 0.066), 21, 31) : clamp(Math.min(W * 0.042, H * 0.094), 24, 50); }
    function hideScene(){ return !!S.q && /tell|settle/.test(S.q.p.type); }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, q = S.q, w = scene.clientWidth; scene.hidden = hideScene(); if(scene.hidden) return; if(vw >= 1000){ scene.style.height = ''; var enzq = S.st.path.kind === 'enzyme'; var low = q && (q.p.type === 'fault' || q.p.type === 'order' && !q.done); /* the blot or the dishes have to share the first screen with the picture */
        scene.style.minHeight = w < 560 ? (enzq ? 440 : !q || q.p.type === 'make' || q.p.type === 'double' ? 470 : q.p.type === 'fault' ? 350 : 390) + 'px' : (low ? (vh < 820 ? 236 : 310) : vh < 820 ? 316 : 350) + 'px'; return; } scene.style.minHeight = '';
      var enz = S.st.path.kind === 'enzyme'; if(vh <= 540 && vw > vh){ scene.style.height = clamp(vh - 14, 300, 400) + 'px'; return; } // a phone on its side: the whole picture fits the screen
      if(w >= 620){ scene.style.height = (q ? 380 : 440) + 'px'; return; } scene.style.height = (enz ? 520 : q && !q.done && q.p.type === 'fault' ? 420 : clamp(Math.round(vh * 0.58), 470, 540)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !stage.isConnected) return; fitHeight(); if(scene.hidden) return;
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H && G.p === S.st.path) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(W > 900 ? 1.75 : 2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 560, L = place0(S.st.path, W, H, nar), enz = S.st.path.kind === 'enzyme', n = S.st.path.nodes.length;
      G = { p: S.st.path, W: W, H: H, nar: nar, N: L.N, mem: L.mem, pools: L.pools, enz: enz, r: enz ? (nar ? Math.min(25, H / (n * 11)) : Math.min(W / (n * 8.6 + 5) * (H > W * 0.5 ? 1.25 : 1), H * 0.15, 48)) : rad(W, H, nar) }; G.k = G.r / 40; G.or = nar ? clamp(W * 0.19, 60, 78) : Math.min(W * 0.1, H * 0.25, 118);
      if(!enz) G.th = clamp(H * 0.052, 17, 30); scene.classList.toggle('is-nar', nar); scene.classList.toggle('is-enz', enz); bg = null; place(); if(!A.ready) snap(); paint(); requestAnimationFrame(place);
    }
    function place(){
      if(!G || scene.hidden) return; var p = S.st.path; p.nodes.forEach(function(n){ var t = taps[n.id], a = G.N[n.id]; if(!t || !a) return; var r = G.r, w = Math.max(62, r * 2.7), h = r * 2 + (G.nar ? 34 : 44); if(G.enz && G.nar){ var hh = Math.max(r, 23); t.place([a[0] - r - 82, a[1] - hh - 3, r * 2 + 90, hh * 2 + 6]); return; } t.place(n.id === 'R' && !G.enz ? [a[0] - w / 2, Math.max(56, a[1] - r * 1.75), w, r * 3.4 + 40] : [a[0] - w / 2, a[1] - r - 7, w, h + 6]); });
      var k = layer.scale ? layer.scale() : 1; arrows.forEach(function(b, i){ var l = linkEnds(i); if(!l) return; b.style.left = (l[0][0] + l[1][0]) / 2 * k + 'px'; b.style.top = (l[0][1] + l[1][1]) / 2 * k + 'px'; b.style.setProperty('--a', Math.atan2(l[1][1] - l[0][1], l[1][0] - l[0][0]) + 'rad'); });
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }
    function linkEnds(i){ var p = S.st.path, ids = ['sig'].concat(p.nodes.map(function(n){ return n.id; }), ['out']); return edge(ids[i], ids[i + 1]); }
    function radius(id){ return id === 'out' ? G.or * 0.86 : id === 'sig' ? 18 : id === 'pip3' ? G.r * 0.5 : G.r * 1.12; }
    function edge(a, b){ var p = G.N[a], q = G.N[b]; if(!p || !q) return null; if(a === 'R' && !G.enz) p = [p[0] + G.r * 0.4, p[1] + G.r * 1.55]; var dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, ra = radius(a) + 5, rb = radius(b) + 8, lab = 0; if(dy / d > 0.5 && a !== 'sig' && a !== 'pip3') lab = 25 * (dy / d); /* start below the name */ return [[p[0] + dx / d * (ra + lab), p[1] + dy / d * (ra + lab)], [q[0] - dx / d * rb, q[1] - dy / d * rb]]; }

    /* ================================================================ what eases: a change runs down the path, one step after the other */
    var A = { v: {}, b: {}, j: {}, t: 0, ready: false }, raf = 0, last = 0, seen = true, wave = false, done = 99;
    function seq(){ var p = S.st.path, o = p.kind === 'enzyme' ? [] : ['sig']; p.nodes.forEach(function(n, i){ if(n.id === 'Akt') o.push('pip3'); o.push(n.id); }); o.push('out'); return o; }
    function goal(){
      var st = S.st, p = st.path, g = {}, q = S.q; if(q && q.p.type === 'order' && !q.done){ p.nodes.forEach(function(n){ g[n.id] = 0; }); g.sig = 1; g.out = 0; return g; }
      if(p.kind === 'enzyme'){ var f = X.flow(p, st.set); p.nodes.forEach(function(n, i){ g[n.id] = f.thru[i] ? 1 : 0; }); g.pile = f.pile; g.out = f.pile === p.nodes.length ? 1 : 0; return g; }
      var R = X.run(p, st.set, st.sig); for(var k in R.act) g[k] = R.act[k] ? 1 : 0; g.sig = st.sig ? 1 : 0; g.out = R.out ? 1 : 0; return g;
    }
    function easeAll(dt){
      var g = goal(), st = S.st, Q = seq(), k = function(a, b, r){ a = a || 0; return a + clamp(b - a, -dt * r, dt * r); }, ok = true, i; done = 99;
      for(i = 0; i < Q.length; i++){ var id = Q[i], fix = !!st.set[id] || id === 'PTEN' || id === 'sig'; if(ok || fix) A.v[id] = k(A.v[id], g[id], 3.6); if(Math.abs((A.v[id] || 0) - g[id]) > 0.12){ if(ok) done = X.idx(st.path, id === 'pip3' ? 'PTEN' : id) - 0.5; if(id === 'out' && ok) done = 50; if(id === 'sig') done = -1; if(id !== 'PTEN') ok = false; } }
      st.path.nodes.forEach(function(n){ var c = st.set[n.id]; A.b[n.id] = k(A.b[n.id], c === 'off' ? 1 : 0, 5); A.j[n.id] = k(A.j[n.id], c === 'on' ? 1 : 0, 5); });
      if(G && G.enz){ A.n = A.n || []; st.path.cmp.forEach(function(c, j){ var end = j === st.path.nodes.length, to = j === g.pile ? (end ? 9 : 27) : j < g.pile ? 4 : 0; var wt = j > 0 && A.n[j] == null; A.n[j] = wt ? to : (A.n[j] == null ? to : A.n[j] + clamp(to - A.n[j], -dt * 16, dt * 13)); }); if(Math.abs(A.n[g.pile] - (g.pile === st.path.nodes.length ? 9 : 27)) > 1) done = Math.min(done, -1); }
      return done;
    }
    function snap(){ A.ready = true; A.v = {}; A.n = null; for(var i = 0; i < 24; i++) easeAll(1); paint(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden && !scene.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden || scene.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; A.t += dt; var d0 = done; easeAll(dt); if(wave && (d0 !== done)) words(); if(wave && done === 99){ wave = false; words(); } paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick); }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ pens */
    function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function ball(c, x, y, r, k){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(0.8, r * 0.13); c.strokeStyle = k[2]; c.stroke(); }
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); }
    function outline(c, x, y, r, seed, kind){ // a folded protein: 0 a lump, 1 a kinase of two lobes with its cleft on the right, 2 long
      var n = 56, i; c.beginPath(); for(i = 0; i <= n; i++){ var a = i / n * 2 * PI, q = r * (1 + 0.055 * Math.sin(a * 3 + seed) + 0.04 * Math.sin(a * 5 + seed * 2.3)), dx = 0; if(kind === 1){ q *= 1 - 0.36 * Math.exp(-Math.pow((((a + PI) % (2 * PI)) - PI + 0.35) / 0.26, 2)) - 0.14 * Math.exp(-Math.pow((a - PI + 0.35) / 0.3, 2)); } var px = q * Math.cos(a) * (kind === 2 ? 1.28 : 1), py = q * Math.sin(a) * (kind === 1 ? 1.06 : kind === 2 ? 0.8 : 0.93); c[i ? 'lineTo' : 'moveTo'](x + px, y + py); } c.closePath();
    }
    function cols(id){ var v = sm(A.v[id] || 0), b = sm(A.b[id] || 0); return [0, 1, 2].map(function(i){ return blend('#' + hexOf(blend(CO.off[i], CO.on[i], v)), CO.brk[i], b); }); }
    function hexOf(rgb){ return rgb.match(/\d+/g).map(function(v){ return ('0' + (+v).toString(16)).slice(-2); }).join(''); }
    function protein(c, x, y, r, id, seed, kind){
      var b = sm(A.b[id] || 0), k = cols(id), v = (A.v[id] || 0) * (1 - b); if(v > 0.05){ var g0 = c.createRadialGradient(x, y, r * 0.7, x, y, r * 1.75); g0.addColorStop(0, 'rgba(255,196,60,' + 0.55 * v + ')'); g0.addColorStop(1, 'rgba(255,196,60,0)'); c.fillStyle = g0; c.beginPath(); c.arc(x, y, r * 1.75, 0, 7); c.fill(); }
      function body(){ c.save(); c.shadowColor = P.sh; c.shadowBlur = 9; c.shadowOffsetY = 4; outline(c, x, y, r, seed, kind); c.fillStyle = k[1]; c.fill(); c.restore(); var g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r * 1.2); g.addColorStop(0, k[0]); g.addColorStop(0.75, k[1]); g.addColorStop(1, k[1]); outline(c, x, y, r, seed, kind); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1.5, r * 0.065); c.lineJoin = 'round'; c.strokeStyle = k[2]; c.stroke(); }
      if(b < 0.02) body(); else [-1, 1].forEach(function(d){ // two halves that come apart along a crack
        c.save(); c.translate(d * b * r * 0.17, d * b * r * 0.06); c.rotate(0); var z = [[0.12, -1.7], [-0.12, -0.6], [0.16, -0.25], [-0.14, 0.15], [0.12, 0.55], [-0.06, 1.7]]; c.beginPath(); z.forEach(function(q, i){ c[i ? 'lineTo' : 'moveTo'](x + q[0] * r, y + q[1] * r); }); c.lineTo(x + d * r * 2, y + r * 1.7); c.lineTo(x + d * r * 2, y - r * 1.7); c.closePath(); c.clip(); body(); c.restore(); });
    }
    function badge(c, x, y, id){ var r = clamp(G.r * 0.33, 9.5, 13), b = sm(A.b[id] || 0), j = sm(A.j[id] || 0); if(b > 0.05){ c.save(); c.translate(x, y); c.scale(b, b); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = '#C2331A'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r * 0.28; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.38, -r * 0.38); c.lineTo(r * 0.38, r * 0.38); c.moveTo(r * 0.38, -r * 0.38); c.lineTo(-r * 0.38, r * 0.38); c.stroke(); c.restore(); }
      if(j > 0.05){ c.save(); c.translate(x, y); c.scale(j, j); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = '#6F35A5'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r * 0.2; c.beginPath(); c.arc(0, -r * 0.12, r * 0.3, PI, 0); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-r * 0.45, -r * 0.1, r * 0.9, r * 0.6); c.restore(); } }
    function pill(c, x, y, t, o){ // a name on a pill; second line its state
      o = o || {}; var fs = o.s || (G.nar ? 13 : 15), t2 = o.sub; c.font = '900 ' + fs + 'px ' + font; var w = c.measureText(t).width; if(t2){ c.font = '800 ' + (fs - 1.5) + 'px ' + font; w = Math.max(w, c.measureText(t2).width); } w += 14; var h = t2 ? fs * 2 + 7 : fs + 8, x0 = clamp(x - w / 2, 3, G.W - w - 3); y = Math.min(y, G.H - h - 2); rr(c, x0, y, w, h, 9); c.fillStyle = P.pill; c.fill(); c.lineWidth = o.ring ? 2.4 : 1; c.strokeStyle = o.ring || P.pillS; c.stroke(); txt(c, x0 + w / 2, y + fs / 2 + 4.5, t, { s: fs, w: 900 }); if(t2) txt(c, x0 + w / 2, y + fs * 1.5 + 4, t2, { s: fs - 1.5, w: 800, fg: o.fg || P.lab }); return h;
    }
    function name(c, id, x, y){ var st = S.st, n = X.node(st.path, id), w = st.set[id], q = S.q; if(q && q.p.type === 'order' && !q.done && n.empty){ return; } pill(c, x, y, n.name, w ? { sub: w === 'on' ? 'Stuck on' : 'Broken', fg: w === 'on' ? P.jam : P.no, ring: w === 'on' ? P.jam : P.no } : {}); }
    // a link: v how active its source is; sign +1 an arrow with sparks running along it, -1 a bar that presses on the next step
    function link(c, a, b, sign, v, o){
      var e = edge(a, b), x0 = e[0][0], y0 = e[0][1], x1 = e[1][0], y1 = e[1][1], an = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), q = S.q, open = q && q.p.type === 'order' && !q.done; if(L < 8) return; if(open) v = 0;
      var w = clamp(G.r * 0.13, 3.4, 5.6), col = sign > 0 ? blend('#' + hexOf2(P.idle), P.ok, sm(v)) : blend('#' + hexOf2(P.idle), P.no, 0.35 + 0.65 * sm(v)); c.save(); c.translate(x0, y0); c.rotate(an); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.globalAlpha = 0.5 + 0.5 * sm(v); c.lineWidth = w;
      if(sign > 0){ var h = w * 2.1; c.beginPath(); c.moveTo(0, 0); c.lineTo(L - h * 0.7, 0); c.stroke(); c.beginPath(); c.moveTo(L, 0); c.lineTo(L - h * 1.35, -h * 0.85); c.lineTo(L - h * 1.35, h * 0.85); c.closePath(); c.fillStyle = col; c.fill(); }
      else { var back = (1 - sm(v)) * Math.min(12, L * 0.25); c.beginPath(); c.moveTo(0, 0); c.lineTo(L - back, 0); c.stroke(); c.lineWidth = w * 1.45; c.beginPath(); c.moveTo(L - back, -w * 3.1); c.lineTo(L - back, w * 3.1); c.stroke(); }
      c.globalAlpha = 1; if(v > 0.3 && sign > 0 && !K.reduced()) for(var i = 0; i < 2; i++){ var u = ((A.t * 0.75 + i / 2) % 1), al = Math.sin(u * PI); c.globalAlpha = al * sm(v); if(o && o.erk) { c.save(); c.translate(u * L, 0); c.rotate(-an); ball(c, 0, 0, G.r * 0.24, CO.on); c.restore(); } else ball(c, u * L, 0, w * 1.05, ['#FFFDF0', '#FFC93B', '#8A5A00']); }
      c.restore();
    }
    function hexOf2(h){ return h.slice(1); }

    /* ---- the still parts: fluid, membrane, organelles, nucleus */
    function memY(x){ return G.mem + Math.sin(x / G.W * PI * 2.2 + 0.4) * G.H * 0.008; }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, r = M.rng(7), i, g; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.c0); g.addColorStop(1, P.c1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = dark() ? '#fff' : '#B98A3E'; for(i = 0; i < W * H / 3300; i++){ c.globalAlpha = 0.05 + r() * 0.06; c.beginPath(); c.arc(r() * W, r() * H, 1 + r() * 2.2, 0, 7); c.fill(); } c.globalAlpha = 1;
      function mito(x, y, a, k){ c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.globalAlpha = dark() ? 0.35 : 0.42; rr(c, -30, -13, 60, 26, 13); c.fillStyle = P.org; c.fill(); c.lineWidth = 2; c.strokeStyle = P.org2; c.stroke(); c.lineWidth = 2.2; c.beginPath(); for(var j = -20; j <= 20; j += 10){ c.moveTo(j, j / 10 % 2 ? -11 : 11); c.lineTo(j + 2, j / 10 % 2 ? 4 : -4); } c.stroke(); c.restore(); }
      if(G.enz){ [[0.06, 0.12, 0.4], [0.93, 0.1, -0.3], [0.5, 0.93, 0.1], [0.05, 0.9, -0.5], [0.95, 0.9, 0.4]].forEach(function(m, j){ if(!G.nar || j < 2 || j > 2) mito(m[0] * W, m[1] * H, m[2], G.nar ? 0.7 : 1.1); }); return v; }
      var N = G.N; (G.nar ? [[0.08, 0.93, 0.5], [0.93, 0.64, 1.3]] : [[0.1, 0.8, 0.3], [0.27, 0.9, -0.2], [0.6, 0.93, 0.1]]).forEach(function(m){ mito(m[0] * W, m[1] * H, m[2], G.nar ? 0.62 : 1.05); });
      // outside
      c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, memY(W)); for(i = W; i >= 0; i -= 8) c.lineTo(i, memY(i)); c.lineTo(0, memY(0)); c.closePath(); g = c.createLinearGradient(0, 0, 0, G.mem); g.addColorStop(0, P.f0); g.addColorStop(1, P.f1); c.fillStyle = g; c.fill();
      // the membrane: two rows of lipids
      var th = G.th, st = clamp(th * 0.42, 7.5, 12), hr = st * 0.47; c.lineWidth = 1.5; c.strokeStyle = P.tail; for(i = -st; i < W + st; i += st){ var y = memY(i); c.beginPath(); [-2, 2].forEach(function(d){ c.moveTo(i + d, y - th / 2 + hr); c.quadraticCurveTo(i + d * 1.6, y - th * 0.2, i + d * 0.4, y - 1); c.moveTo(i + d, y + th / 2 - hr); c.quadraticCurveTo(i + d * 0.4, y + th * 0.2, i + d * 1.5, y + 1); }); c.stroke(); }
      for(i = -st; i < W + st; i += st){ ball(c, i, memY(i) - th / 2, hr, P.head); ball(c, i, memY(i) + th / 2, hr, P.head); }
      // where the answer happens
      var o = N.out, R = G.or; if(S.st.path.id === 'ins'){ var m = N.mTOR, lr = G.r * 1.7; c.save(); c.shadowColor = P.sh; c.shadowBlur = 10; g = c.createRadialGradient(m[0] - lr * 0.3, m[1] + lr * 0.4, lr * 0.1, m[0], m[1] + lr * 0.75, lr); g.addColorStop(0, P.ly0); g.addColorStop(1, P.ly1); c.beginPath(); c.arc(m[0] + lr * 0.3, m[1] + lr * 0.75, lr, 0, 7); c.fillStyle = g; c.fill(); c.restore(); c.lineWidth = 3; c.strokeStyle = P.lyS; c.stroke(); return v; }
      c.save(); c.shadowColor = P.sh; c.shadowBlur = 14; c.shadowOffsetY = 4; g = c.createRadialGradient(o[0] - R * 0.3, o[1] - R * 0.35, R * 0.1, o[0], o[1], R); g.addColorStop(0, P.nu0); g.addColorStop(1, P.nu1); c.beginPath(); c.arc(o[0], o[1], R, 0, 7); c.fillStyle = g; c.fill(); c.restore();
      c.lineWidth = 6; c.strokeStyle = P.nuS; for(i = 0; i < 12; i++){ c.beginPath(); c.arc(o[0], o[1], R, i * PI / 6 + 0.06, (i + 1) * PI / 6 - 0.06); c.stroke(); } return v;
    }

    /* ---- the parts that move */
    function ligand(c, x, y, r){ if(S.st.path.id === 'ins'){ ball(c, x - r * 0.35, y, r * 0.75, CO.sig); ball(c, x + r * 0.45, y + r * 0.2, r * 0.62, CO.sig); } else ball(c, x, y, r, CO.sig); }
    function receptor(c){
      var a = G.N.R, r = G.r, v = sm(A.sig2 = A.v.sig || 0), on = sm(A.v.R || 0), ins = S.st.path.id === 'ins', x = a[0], my = memY(x), th = G.th, jam = sm(A.j.R || 0), gap = ins ? r * 0.5 : mix(r * 0.86, r * 0.5, Math.max(v, jam)), b = sm(A.b.R || 0), k = cols('R'), ey = my - th / 2 - r * 0.62, iy = my + th / 2 + r * 0.82;
      if(on > 0.05){ var g0 = c.createRadialGradient(x, iy, r * 0.4, x, iy, r * 1.8); g0.addColorStop(0, 'rgba(255,196,60,' + 0.5 * on * (1 - b) + ')'); g0.addColorStop(1, 'rgba(255,196,60,0)'); c.fillStyle = g0; c.beginPath(); c.arc(x, iy, r * 1.8, 0, 7); c.fill(); }
      [-1, 1].forEach(function(d){ var cxx = x + d * gap, base = CO.off; c.lineCap = 'round'; c.beginPath(); c.moveTo(cxx, ey + r * 0.3); c.lineTo(cxx, iy - r * 0.3); c.lineWidth = r * 0.3 + 2.5; c.strokeStyle = k[2]; c.stroke(); c.lineWidth = r * 0.3; c.strokeStyle = k[1]; c.stroke();
        c.save(); c.translate(cxx, ey); c.rotate(d * 0.32); outline(c, 0, 0, r * 0.46, 1.3 + d, 0); var g = c.createRadialGradient(-r * 0.15, -r * 0.2, 1, 0, 0, r * 0.55); g.addColorStop(0, base[0]); g.addColorStop(1, base[1]); c.fillStyle = g; c.fill(); c.lineWidth = 1.8; c.strokeStyle = base[2]; c.stroke(); c.restore();
        c.save(); c.translate(cxx + d * b * r * 0.18, iy + b * r * 0.1 * (d + 1)); c.rotate(d * b * 0.4); outline(c, 0, 0, r * 0.52, 2.2 + d * 2, 0); g = c.createRadialGradient(-r * 0.15, -r * 0.2, 1, 0, 0, r * 0.6); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.fillStyle = g; c.fill(); c.lineWidth = 1.8; c.strokeStyle = k[2]; c.stroke(); c.restore();
        var ph = on * (1 - b); if(ph > 0.1) phos(c, cxx + d * r * 0.56, iy + r * 0.3, ph); });
      if(v > 0.02){ c.save(); c.globalAlpha = v; if(ins) ligand(c, x, mix(ey - r * 1.6, ey - r * 0.32, v), r * 0.34); else { ligand(c, x, mix(ey - r * 1.6, ey - r * 0.1, v), r * 0.3); } c.restore(); }
      badge(c, x + gap + r * 0.6, iy - r * 0.45, 'R'); name(c, 'R', x, iy + r * 0.68);
    }
    function phos(c, x, y, k){ var r = clamp(G.r * 0.24, 6.5, 9.5) * sm(k); if(r < 2) return; ball(c, x, y, r, CO.P); if(r > 5) txt(c, x, y + 0.5, 'P', { s: r * 1.45, w: 900, fg: '#fff' }); }
    function outside(c){ // the signal drifting outside
      var v = A.v.sig || 0; if(v < 0.03 || LAY[S.st.path.id] == null && S.st.path.kind !== 'signal') return; c.save(); c.globalAlpha = v; for(var i = 0; i < (G.nar ? 6 : 15); i++){ var x = G.W * (0.3 + 0.68 * ((i * 0.618) % 1)) + Math.sin(A.t * 0.5 + i * 2) * 9, y = G.mem * (0.16 + 0.5 * ((i * 0.37) % 1)) + Math.cos(A.t * 0.6 + i) * 5; ligand(c, x, y, G.r * 0.26); } c.restore();
    }
    function drawGenes(c, col){ // DNA in the nucleus, and RNA leaving it when the genes are on
      var o = G.N.out, R = G.or, v = sm(A.v.out || 0), i, n = 46, L = R * 1.42, amp = R * 0.15, y0 = o[1] - R * 0.2; if(v > 0.03){ var g = c.createRadialGradient(o[0], y0, 2, o[0], y0, R * 0.9); g.addColorStop(0, 'rgba(255,205,80,' + 0.7 * v + ')'); g.addColorStop(1, 'rgba(255,205,80,0)'); c.fillStyle = g; c.beginPath(); c.arc(o[0], y0, R * 0.9, 0, 7); c.fill(); }
      c.lineWidth = 2; for(i = 1; i < n; i += 2){ var x = o[0] - L / 2 + L * i / n, s1 = Math.sin(i / n * PI * 5) * amp; c.strokeStyle = i % 4 === 1 ? '#8C7CC4' : '#B7A6DE'; c.beginPath(); c.moveTo(x, y0 - s1); c.lineTo(x, y0 + s1); c.stroke(); }
      [1, -1].forEach(function(d){ c.beginPath(); for(i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](o[0] - L / 2 + L * i / n, y0 + d * Math.sin(i / n * PI * 5) * amp); c.lineWidth = 5.6; c.strokeStyle = d > 0 ? '#3D358C' : '#4B2F85'; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = d > 0 ? '#8579D6' : '#A07BD6'; c.stroke(); });
      if(v > 0.05) for(i = 0; i < 4; i++){ var u = K.reduced() ? (i + 0.6) / 4.6 : (A.t * 0.22 + i / 4) % 1, xx = o[0] + (i - 1.5) * R * 0.3 + Math.sin(u * 5 + i) * 4, yy = y0 - amp - u * R * 0.75; c.save(); c.globalAlpha = v * Math.min(1, 5 * (1 - u)) * Math.min(1, u * 6); c.beginPath(); for(var j = 0; j <= 14; j++) c[j ? 'lineTo' : 'moveTo'](xx + (j - 7) * R * 0.024, yy + Math.sin(j * 0.95 + A.t * 2 + i) * R * 0.045); c.lineWidth = 4.8; c.lineCap = 'round'; c.strokeStyle = 'rgba(60,20,10,.55)'; c.stroke(); c.lineWidth = 3; c.strokeStyle = col; c.stroke(); c.restore(); }
      outPill(c, o[0], o[1] + R * 0.18);
    }
    function outPill(c, x, y){ var p = S.st.path, q = S.q, open = q && !q.done && /order|double|fault/.test(q.p.type), v = A.v.out || 0, on = v > 0.5; pill(c, x, y, p.out, open ? {} : { sub: on ? cap(p.on) : cap(p.off), fg: on ? (dark() ? '#FFD37A' : '#7A4E00') : (dark() ? '#B9C5D0' : '#4B5A68') }); }
    function drawRibo(c){ // ribosomes on an mRNA, each with the chain it is making
      var o = G.N.out, R = G.or, v = sm(A.v.out || 0), n = 4, L = R * (G.nar ? 1.5 : 1.7), i, y0 = o[1] - R * 0.02; if(v > 0.03){ var g = c.createRadialGradient(o[0], y0, 2, o[0], y0, R); g.addColorStop(0, 'rgba(255,205,80,' + 0.6 * v + ')'); g.addColorStop(1, 'rgba(255,205,80,0)'); c.fillStyle = g; c.beginPath(); c.arc(o[0], y0, R, 0, 7); c.fill(); } A.rb = (A.rb || 0) + (A.t - (A.rt || 0)) * mix(0.03, 0.26, v); A.rt = A.t;
      c.beginPath(); for(i = 0; i <= 40; i++) c[i ? 'lineTo' : 'moveTo'](o[0] - L / 2 + L * i / 40, y0 + Math.sin(i * 0.5) * 2.5); c.lineWidth = 4; c.strokeStyle = '#C5662B'; c.lineCap = 'round'; c.stroke();
      for(i = 0; i < n; i++){ if(v < 0.5 && i % 3) { if(v < 0.05) continue; c.save(); c.globalAlpha = v; } else c.save(); var u = (A.rb + i / n) % 1, x = o[0] - L / 2 + L * mix(0.04, 0.96, u), rr0 = R * 0.15, m = Math.round(u * 8), j; c.globalAlpha *= Math.min(1, u * 9, (1 - u) * 9); for(j = 0; j < m; j++) ball(c, x + Math.sin(j * 1.1 + i) * rr0 * 0.55, y0 - rr0 * 1.35 - j * rr0 * 0.5, rr0 * 0.34, ['#D6EFC9', '#5FA544', '#2B5E17']); ball(c, x, y0 - rr0 * 0.45, rr0 * 1.05, ['#D9E4EE', '#7E9AB5', '#3D566E']); ball(c, x, y0 + rr0 * 0.72, rr0 * 0.72, ['#D9E4EE', '#93ABC2', '#3D566E']); c.restore(); }
      outPill(c, o[0], y0 + R * 0.27);
    }
    function drawPip(c){
      var a = G.N.pip3, v = sm(A.v.pip3 || 0), n = 7, st = G.r * 0.42, i, y; for(i = 0; i < n; i++){ var x = a[0] + (i - 3) * st; y = memY(x) + G.th / 2 + 5; ball(c, x, y, st * 0.42, ['#F4E9FF', '#B08BD8', '#5C3B85']); if(v > 0.05) phos1(c, x + (i % 2 ? -1 : 1) * st * 0.12, y + st * 0.72, v * (i % 2 ? sm(v * 1.6 - 0.6) : 1)); }
      pill(c, a[0], memY(a[0]) - G.th / 2 - (G.nar ? 27 : 31), 'PIP3', { sub: null, s: G.nar ? 12.5 : 14 });
    }
    function phos1(c, x, y, k){ var r = G.r * 0.17 * k; if(r > 1) ball(c, x, y, r, CO.P); }
    var SHAPE = { Ras: [0, 3.1, 0.9], Raf: [1, 1.2, 1], MEK: [1, 4.4, 0.94], ERK: [1, 2.7, 0.94], PI3K: [2, 0.6, 1], PTEN: [0, 5.2, 0.86], Akt: [1, 5.6, 0.95], TSC: [2, 3.9, 0.96], mTOR: [2, 1.9, 1.05] };
    function drawStep(c, id, i){
      var a = G.N[id], r = G.r, sh = SHAPE[id] || [1, 1.2 + i * 1.7, 1], x = a[0], y = a[1], v = sm(A.v[id] || 0) * (1 - sm(A.b[id] || 0)), st = S.st;
      if(id === 'Ras'){ c.beginPath(); c.moveTo(x - r * 0.2, y - r * 0.5); c.bezierCurveTo(x - r * 0.9, y - r * 1.4, x + r * 0.4, y - r * 1.2, x - r * 0.15, memY(x) + G.th * 0.1); c.lineWidth = 4; c.strokeStyle = dark() ? '#D9B98B' : '#7A5520'; c.stroke(); }
      if(id === 'TSC' || id === 'mTOR') { c.save(); protein(c, x + r * 0.42, y + r * 0.16, r * 0.62, id, 6, 0); c.restore(); }
      protein(c, x, y, r * sh[2], id, sh[1], sh[0]);
      if(id === 'Ras'){ var w = r * 1.2, h = Math.max(15, r * 0.5), on = (A.v.Ras || 0) > 0.5 && !(A.b.Ras > 0.5); rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = on ? '#8A5A00' : '#5D6C7B'; c.fill(); txt(c, x, y + 0.5, on ? 'GTP' : 'GDP', { s: h * 0.74, w: 900, fg: '#fff' }); }
      else if(/Raf|MEK|ERK|Akt/.test(id) && v > 0.1){ phos(c, x - r * 0.72, y - r * 0.52, v); if(id !== 'Raf') phos(c, x - r * 0.3, y - r * 0.83, v); }
      badge(c, x + r * 0.82, y - r * 0.72, id); name(c, id, x, y + r * 0.98 + 3);
    }
    /* ---- the enzyme chain */
    function mol(c, x, y, r, k, a){ var i; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); for(i = 0; i < 6; i++) c[i ? 'lineTo' : 'moveTo'](r * Math.cos(i * PI / 3), r * Math.sin(i * PI / 3)); c.closePath(); var g = c.createRadialGradient(-r * 0.3, -r * 0.4, 0.5, 0, 0, r); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = k[2]; c.stroke(); c.restore(); ball(c, x + r * 1.35 * Math.cos(a), y + r * 1.35 * Math.sin(a), r * 0.42, k); }
    function drawEnz(c){
      var p = S.st.path, n = p.nodes.length, q = G.pools, mr = G.nar ? clamp(G.H / (n * 27), 4.6, 6.4) : clamp(G.r * 0.24, 6, 11), i, j, ver = G.nar, open = S.q && !S.q.done; if(!A.n) easeAll(0.01);
      for(i = 0; i < n; i++){ // the path from pool to pool
        var a = q[i], b = q[i + 1], v = A.v[p.nodes[i].id] || 0; c.save(); c.globalAlpha = 0.35 + 0.5 * v; c.lineWidth = G.r * 0.3; c.lineCap = 'round'; c.strokeStyle = dark() ? 'rgba(255,240,210,.2)' : 'rgba(150,105,40,.24)'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.restore();
      }
      p.cmp.forEach(function(m, i){ // the pools
        var N = A.n[i] || 0, o = q[i], sp = mr * 1.36, k = MOL[m.col], big = sm((N - 9) / 14); if(big > 0.02 && i < n){ c.save(); c.globalAlpha = 0.3 * big; c.translate(o[0], o[1]); c.scale(ver ? 1.6 : 1, ver ? 0.72 : 1); ball(c, 0, 0, sp * Math.sqrt(27) * 1.12, k); c.restore(); }
        for(j = 0; j < Math.ceil(N); j++){ var t = j * 2.39996, d = sp * Math.sqrt(j + 0.4) * (ver ? 1 : 1), jig = K.reduced() ? 0 : 1; c.save(); c.globalAlpha = clamp(N - j, 0, 1); mol(c, o[0] + d * Math.cos(t) * (ver ? 1.55 : 1) + jig * Math.sin(A.t * 1.7 + j) * 1.3, o[1] + d * Math.sin(t) * (ver ? 0.62 : 1) + jig * Math.cos(A.t * 1.4 + j * 2) * 1.3, mr, k, j * 1.3); c.restore(); } });
      for(i = 0; i < n; i++){ var id = p.nodes[i].id, e = G.N[id], v2 = (A.v[id] || 0), kA = MOL[p.cmp[i].col], kB = MOL[p.cmp[i + 1].col], r = G.r;
        if(v2 > 0.4 && !K.reduced()) for(j = 0; j < 2; j++){ var u = (A.t * 0.3 + j / 2 + i * 0.23) % 1, x = mix(q[i][0], q[i + 1][0], u), y = mix(q[i][1], q[i + 1][1], u); if(Math.abs(u - 0.5) * Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) > r * 0.6) mol(c, x, y, mr, u < 0.5 ? kA : kB, u * 9); }
        c.save(); if(ver){ c.translate(e[0], e[1]); c.rotate(0); c.translate(-e[0], -e[1]); } protein(c, e[0], e[1], r, id, 1.4 + i * 1.9, 1); c.restore(); if(v2 > 0.5) mol(c, e[0] + r * 0.72, e[1] - r * 0.12, mr * 0.95, (A.t * 0.6 + i * 0.4) % 1 < 0.5 ? kA : kB, A.t);
        badge(c, e[0] + r * 0.8, e[1] - r * 0.78, id); var w = S.st.set[id]; if(ver) sidePill(c, e[0] - r * 1.3, e[1], X.node(p, id).name, w); else name(c, id, e[0], e[1] + r + 5); }
      p.cmp.forEach(function(m, i){ var o = q[i], N = A.n[i] || 0, pl = i < n && N > 18, top = mr * 1.36 * Math.sqrt(Math.max(N, 5)) + 14; if(ver){ sidePill(c, o[0] - 74, o[1], m.name.length > 14 ? 'Fumaryl-|acetoacetate' : m.name, null, pl); } else { var lng = m.name.length > 14; pill(c, o[0], Math.max(8, o[1] - top - (pl ? 42 : 26)), lng && G.W < 690 ? 'Fumarylaceto.' : m.name, pl ? { sub: 'piles up', fg: P.no, ring: P.no } : {}); } });
    }
    function sidePill(c, x, y, t, w, pl){ // to the left of the chain on a phone; right edge at x
      var L = t.split('|'), fs = 13, sub = w ? 'Broken' : pl ? 'piles up' : null, i; if(sub) L = L.concat([sub]); c.font = '900 ' + fs + 'px ' + font; var ww = Math.max.apply(null, L.map(function(z){ return c.measureText(z).width; })) + 14, h = L.length * (fs + 2) + 8, x0 = Math.max(4, x - ww), y0 = y - h / 2; rr(c, x0, y0, ww, h, 9); c.fillStyle = P.pill; c.fill(); c.lineWidth = sub ? 2.4 : 1; c.strokeStyle = sub ? P.no : P.pillS; c.stroke(); for(i = 0; i < L.length; i++) txt(c, x0 + ww / 2, y0 + 5 + (fs + 2) * (i + 0.5), L[i], { s: i === L.length - 1 && sub ? 12 : fs, w: 900, fg: i === L.length - 1 && sub ? P.no : P.lab });
    }
    function drawGenSig(c){ var a = G.N.sig, p = S.st.path, v = A.v.sig || 0; if(!a) return; c.save(); c.globalAlpha = 0.35 + 0.65 * v; for(var i = 0; i < 5; i++) ligand(c, a[0] + (i - 2) * G.r * 0.62 + Math.sin(A.t + i * 2) * 3, a[1] + Math.cos(A.t * 0.8 + i * 1.7) * 5 + (G.nar ? 12 : 26), G.r * 0.24); c.restore(); if(bS.hidden) pill(c, a[0] + (G.nar ? 0 : 6), Math.max(5, a[1] - (G.nar ? 26 : 22)), p.signal, {}); }
    function paint(){
      if(!G || !cv.width || scene.hidden) return; if(!bg) bg = drawBg(); var c = cx, st = S.st, p = st.path, q = S.q; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.scale(dpr, dpr);
      if(G.enz){ drawEnz(c); aria(); return; }
      if(LAY[p.id]) outside(c); else drawGenSig(c); if(p.id === 'ins') drawPip(c);
      var ids = p.nodes.filter(function(n){ return !n.side; }).map(function(n){ return n.id; }), i;
      if(p.id === 'ins'){ link(c, 'R', 'PI3K', 1, A.v.R); link(c, 'PI3K', 'pip3', 1, A.v.PI3K); link(c, 'PTEN', 'pip3', -1, A.v.PTEN); link(c, 'pip3', 'Akt', 1, A.v.pip3); link(c, 'Akt', 'TSC', -1, A.v.Akt); link(c, 'TSC', 'mTOR', -1, A.v.TSC); link(c, 'mTOR', 'out', 1, A.v.mTOR); drawRibo(c); }
      else { if(!LAY[p.id]) link(c, 'sig', ids[0], p.s0, A.v.sig); p.nodes.forEach(function(n, j){ link(c, n.id, j < ids.length - 1 ? ids[j + 1] : 'out', n.s, A.v[n.id], { erk: n.id === 'ERK' }); }); drawGenes(c, p.id === 'gen' && q ? q.p.ctx ? q.p.ctx.col : '#D9632B' : '#D9632B'); }
      if(q && !q.done && q.p.type === 'fault') pill(c, G.nar ? 70 : 84, 9, 'A normal cell', {});
      p.nodes.forEach(function(n, j){ if(n.id === 'R' && LAY[p.id]) receptor(c); else if(n.empty) emptySlot(c, n.id, j); else drawStep(c, n.id, j); }); aria();
    }
    function emptySlot(c, id, j){ var a = G.N[id]; outline(c, a[0], a[1], G.r, 1.2 + j * 1.7, 1); c.save(); c.setLineDash([7, 6]); c.lineWidth = 2.6; c.strokeStyle = P.lab; c.globalAlpha = 0.65; c.stroke(); c.globalAlpha = 0.12; c.fillStyle = P.lab; c.fill(); c.restore(); txt(c, a[0], a[1] + 1, '?', { s: G.r * 0.95, w: 900 }); }
    var ariaK = ''; function aria(){ var st = S.st, k = JSON.stringify([st.path.id, st.set, st.sig, S.q && S.q.done]); if(k === ariaK) return; ariaK = k; var p = st.path, q = S.q; cv.setAttribute('aria-label', q && !q.done && q.p.type !== 'make' ? 'A cell with the steps of the path in a row' : p.kind === 'enzyme' ? 'A chain of enzymes. ' + X.chain(p, st.set).map(function(x){ return x.t; }).join(', ') : 'A cell. ' + X.chain(p, st.set, st.sig).map(function(x){ return x.t; }).join(', ')); }

    /* ================================================================ words: the cause line, the cells compared */
    function words(now){
      var st = S.st, p = st.path; if(!S.q){ var L = X.chain(p, st.set, st.sig), d = K.reduced() || !wave ? 99 : done, show = L.filter(function(x){ return d === 99 || (x.at <= d && x.at !== 99); }); if(!show.length) show = [L[0].role === 'brk' || L[0].role === 'jam' ? L[0] : { t: p.kind === 'enzyme' ? 'the chain changes' : st.sig ? p.sigw : 'no ' + p.sigw, role: 'off' }]; cause.set(show); if(now) say(X.chain(p, st.set, st.sig).map(function(x){ return x.t; }).join(', ')); }
      cells(K.reduced() || !wave || done === 99);
    }
    function look2(p, set, cur, wait){ // the two dishes of one kind of cell
      var l = X.look(p, set), col = p.id === 'gen' ? S.q && S.q.p.ctx ? S.q.p.ctx.col : '#D9632B' : p.id === 'ins' ? '#5FA544' : '#D9632B', wd = p.id === 'gen' && S.q && S.q.p.ctx ? S.q.p.ctx : p; return '<span class="sl-two">' + l.map(function(on, i){ return '<span class="sl-one' + (cur != null && !!i === cur ? ' is-now' : '') + '">' + (wait ? '<span class="sl-wait">…</span>' : dish(on, col)) + '<small>' + (i ? 'signal' : 'no signal') + '</small><b>' + (wait ? '&nbsp;' : wd[on ? 'on' : 'off']) + '</b></span>'; }).join('') + '</span>';
    }
    function cardOf(t, body, cls){ return '<div class="sl-card' + (cls ? ' ' + cls : '') + '"><p>' + t + '</p>' + body + '</div>'; }
    function cells(ready){
      var st = S.st, p = st.path, c = chg(st), q = S.q, h = '', E = p.kind === 'enzyme'; strip.hidden = !!q && !(q.done && /double|make|fault|order/.test(q.p.type)); if(strip.hidden) return;
      function one(set, cur, wait){ if(!E) return look2(p, set, cur, wait); var f = X.flow(p, set).pile; return '<span class="sl-jw">' + (wait ? '<span class="sl-wait">…</span>' : jars(p.cmp, f) + '<b>' + (f === p.nodes.length ? 'no pile' : p.cmp[f].w) + '</b>') + '</span>'; }
      var cur = E ? null : st.sig, note = '';
      if(!c.length) h = cardOf('Normal cell', one({}, cur, !ready)) + '<div class="sl-card is-ask">' + (E ? 'Tap an enzyme to break it.' : 'Tap a step to change it.') + '</div>';
      else if(c.length === 1) h = cardOf('Normal cell', one({}, null)) + cardOf(X.state(p, st.set, c[0]), one(st.set, cur, !ready), 'is-this') + '<div class="sl-card is-ask">Now change a second one.</div>';
      else if(c.length === 2){ var v = X.pair(p, st.set); h = c.map(function(id){ return cardOf(X.state(p, st.set, id), one(X.only(st.set, id), null), ready && v.like === id ? 'is-like' : ''); }).join('') + cardOf('Both', one(st.set, cur, !ready), 'is-this' + (ready && v.like ? ' is-like' : '')); note = ready ? '<p class="sl-verdict' + (v.like ? '' : ' is-none') + '">' + esc(v.t).replace(/(LATER|EARLIER)/, '<b>$1</b>') + '</p>' : '<p class="sl-verdict is-none">&nbsp;</p>'; }
      else h = cardOf('This cell', one(st.set, cur, !ready), 'is-this') + '<div class="sl-card is-ask">' + c.length + ' changes at once. Mend all but two to compare them.</div>';
      var real = '', id = st.last && st.set[st.last] ? st.last : c[c.length - 1], n = id && X.node(p, id); if(!q && n && (n.brk || n.jam)) real = '<p class="sl-real"><b>Real cells:</b> ' + (E && st.set.HPD && st.set.HGD ? 'this pair is a treatment. In alkaptonuria (no HGD), nitisinone blocks HPD, so homogentisate no longer piles up. Tyrosine does.' : n[st.set[id] === 'on' ? 'jam' : 'brk']) + '</p>';
      strip.innerHTML = note + '<div class="sl-cards">' + h + '</div>' + real; // the verdict first: it stays in view on a small laptop
    }

    /* ---- cues, tour, "?" */
    function above(id, d){ var a = G && G.N[id]; return a ? [a[0], d ? a[1] + G.r + 30 : a[1] - G.r - 8] : [NaN, NaN]; }
    var cue = K.cue(layer, { key: 'cel-sl-tap', text: 'Tap Raf to break it', side: 'above', at: function(){ return above('Raf'); } });
    var cueB = K.cue(layer, { key: 'cel-sl-tap', text: 'Tap Raf to break it', side: 'below', at: function(){ return above('Raf', true); } }), show0 = cue.show, hide0 = cue.hide, cueA = cue; // on a phone below the name, clear of Ras
    cue = { show: function(){ if(G && G.nar) cueB.show(); else show0(); }, hide: function(u){ hide0(u); cueB.hide(u); }, active: function(){ return cueA.active() || cueB.active(); }, place: function(){ if(cueA.active()) cueA.place(); if(cueB.active()) cueB.place(); } };
    var cue2 = K.cue(layer, { key: 'cel-sl-jam', text: 'Tap again to jam it on', side: 'below', at: function(){ var a = G && G.N[S.st.last]; return a ? [a[0], a[1] + (S.st.last === 'R' ? G.r * 3.3 : G.r * 1.1) + 42] : [NaN, NaN]; } });
    var tour = K.tour({ key: 'cel-sl', label: 'Show me how', steps: [
      { id: 'tap', text: 'Tap a step to break it. Tap again to jam it on, and once more to mend it.', target: function(){ return (taps.Raf || taps.Akt || taps.HGD).el; } },
      { id: 'sig', text: 'Take the signal away and bring it back. Does the cell still listen?', target: function(){ return bS.hidden ? tabs.el : bS; } },
      { id: 'pair', text: 'Change two steps. The cells below show which change has the last word.', target: function(){ return strip; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q && tab === 'enz'){ tabs.value('grow'); setTab('grow'); cue.hide(false); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); head.purpose(WHY[v]); if(v === 'grow') cue.show(); if(tour.active()) tour.place(); T.event('cellbiology-tool-mode', { tool: NAME, mode: v }); }
    function show(st){ S.st = st; G = null; A.ready = false; wave = false; buildTaps(); syncBtns(); layout(true); words(); refLater(); run(); }
    var ref = el('div', 'sl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 250); }
    function refHtml(){
      var rowsOf = function(p){ return p.nodes.map(function(n){ return [n.name, n.brk || '', n.jam || (p.kind === 'enzyme' ? '' : 'Always at work already')]; }); };
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">One question for both kinds of path</h3><p><b>With both steps changed, what still gets through?</b></p>' +
        T.dataTable(['', 'Path of switches', 'Chain of enzymes'], [['What is passed on', 'On or off', 'A molecule'], ['What you look at', 'Is the last step on?', 'What piles up?'], ['The pair looks like', 'The LATER step', 'The EARLIER block'], ['Why', 'A stuck switch does not care what comes before it', 'Nothing reaches the second block']]) +
        '<p>To order two switches, their effects must be opposite. Two that look the same alone tell you nothing.</p><h3 class="ls-title-l">Real cases: growth signal</h3>' + T.dataTable(['Step', 'Off', 'Stuck on'], rowsOf(X.PATHS.grow)) + '<h3 class="ls-title-l">Real cases: insulin signal</h3>' + T.dataTable(['Step', 'Off', 'Stuck on'], rowsOf(X.PATHS.ins)) +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Amber is on, gray is resting. A green arrow turns the next step on. A red bar holds the next step off. A red ball marked P is a phosphate. PIP3 is a lipid in the membrane: PI3K makes it, PTEN erases it.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Each step is only on or off. Real signals have strengths, side roads and feedback: rapamycin, for example, often raises P-Akt a little. Grb2 and Sos, which link the receptor to Ras, are not drawn, and neither is Rheb between TSC and mTORC1. “Broken” means no activity at all, like a null mutant or a full dose of a drug. If some activity is left, the pair can mislead you.</p><p>Without PTEN, the little PIP3 that a resting PI3K makes adds up, so the path is on even without insulin. In real cells it is weaker without a signal than with one. Amino acids, which mTORC1 also needs, are taken as present.</p><p>The enzyme chain leaves two steps out. The one between tyrosine and HPD runs both ways, so a block at HPD raises tyrosine itself. The other turns the maleylacetoacetate that HGD makes into fumarylacetoacetate.</p><p>The genes named by letters in Test yourself, and their dishes, are invented.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'sl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function cur(p, seed){ return { p: p, seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); S.q = Z.cur = cur(X.generate(M.rng(seed), Z.type || undefined), seed); openQ(); }
    function narrow(){ return (window.innerWidth || 1024) < 1000; }
    function rowHtml(w, i, ctx, bad){ // one kind of cell: name, two dishes or a jar
      var h = '<div class="sl-row' + (bad ? ' is-bad' : '') + (Object.keys(w.set).length > 1 ? ' is-pair' : '') + '"><span class="sl-rn">' + esc(w.name) + '</span>'; if(w.look) h += w.look.map(function(on, j){ return '<span class="sl-rd">' + dish(on, ctx.col) + '<span class="sl-rw"><small>' + (j ? '' : 'no ') + (ctx.sw || ctx.sigw) + '</small><b>' + ctx[on ? 'on' : 'off'] + '</b></span></span>'; }).join(''); else h += '<span class="sl-rd is-jar">' + jar1(w.pile < 0 ? null : COLS[w.pile]) + '<b>' + (w.pile < 0 ? 'no pile' : X.COLN[w.pile] + ' piles up') + '</b></span>'; return h + '</div>';
    }
    function pathHtml(h, ctx){ var o = ['<span class="sl-pg is-end">' + esc(ctx.sigw) + '</span>']; h.signs.forEach(function(q, i){ o.push('<span class="sl-pa ' + (q > 0 ? 'is-go' : 'is-stop') + '" role="img" aria-label="' + (q > 0 ? 'turns on' : 'turns off') + '">' + (q > 0 ? IC.go : IC.stop) + '</span>', i < h.order.length ? '<span class="sl-pg">' + h.order[i] + '</span>' : '<span class="sl-pg is-end">' + esc(ctx.outw) + '</span>'); }); return '<span class="sl-path">' + o.join('') + '</span>'; }
    function blotHtml(p){ var P1 = X.PATHS[p.path], hd = ['no ' + P1.sigw, P1.sigw].concat(p.drug ? [P1.sigw + ' + ' + (p.drug[0] === 'MK-2206' ? p.drug[0] : p.drug[0].toLowerCase())] : []); return '<table class="sl-blot"><thead><tr><td></td>' + hd.map(function(x){ return '<th scope="col">' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + p.blot.map(function(w){ return '<tr><th scope="row">' + w.name.replace('PIP3', 'PIP3 (a lipid)') + '</th>' + w.v.map(function(on, i){ return '<td><i class="' + (on ? 'is-dk' : w.prot ? 'is-no' : 'is-ft') + '" style="--w:' + (76 + (i * 7 + w.name.length * 3) % 15) + '%"></i><span class="tk2-sr">' + (on ? 'dark' : w.prot ? 'missing' : 'faint') + '</span></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
    function extras(){ // what stands under or instead of the picture
      var q = S.q, p = q.p, h = ''; extra.hidden = false; stage.classList.toggle('is-blot', p.type === 'fault'); // the blot is what the question is about: it comes first
      if(p.type === 'order' && !q.done) h += '<div class="sl-tray" role="group" aria-label="Genes to place">' + p.genes.map(function(g){ var used = q.order.indexOf(g) >= 0; return '<button type="button" class="sl-gene" data-g="' + g + '"' + (used ? ' disabled' : '') + '>' + g + '</button>'; }).join('') + '<span class="sl-key"><i class="is-go">' + IC.go + '</i> turns on <i class="is-stop">' + IC.stop + '</i> turns off</span></div>';
      if(p.type === 'settle') h += '<div class="sl-paths">' + p.two.map(function(t, i){ return '<div class="sl-pc"><b>Path ' + (i + 1) + '</b>' + pathHtml(t, p.ctx) + '</div>'; }).join('') + '</div>';
      if(p.rows){ var rows = p.rows.map(function(w, i){ return rowHtml(w, i, p.ctx, q.bad === i); }); if(p.type === 'settle' && q.done){ var w = p.exps.filter(function(e){ return JSON.stringify(e) === JSON.stringify(p.options.filter(function(o){ return o.key === p.answer; })[0].set); })[0]; p.two.forEach(function(t, i){ rows.push('<div class="sl-pred"><b>Path ' + (i + 1) + ' predicts</b>' + rowHtml({ set: w, name: X.rowName(w), look: X.look(X.mk(t.order, t.signs, p.ctx), w) }, 0, p.ctx) + '</div>'); }); } h += '<div class="sl-rows' + (p.enz ? ' is-jars' : '') + (p.type === 'order' ? '' : ' is-big') + '">' + rows.join('') + '</div>'; }
      if(p.type === 'tell' && q.done && !p.enz){ var F = X.fits(p.genes, p.rows); h += '<div class="sl-paths"><p>' + (F.length > 1 ? 'Paths that fit every dish: ' + F.length : 'The only path that fits every dish') + '</p>' + F.map(function(t){ return '<div class="sl-pc">' + pathHtml(t, p.ctx) + '</div>'; }).join('') + '</div>'; }
      if(p.type === 'fault') h += blotHtml(p); if(!h) extra.hidden = true; extra.innerHTML = h;
    }
    extra.addEventListener('click', function(e){ var b = e.target.closest('.sl-gene'), q = S.q; if(!b || !q || q.done) return; var i = q.order.indexOf(null); if(i < 0) return; q.order[i] = b.dataset.g; q.moved(); var nx = extra.querySelector('.sl-gene:not([disabled])') || arrows[0]; try{ nx.focus({ preventScroll: true }); }catch(x){} });
    function guess(q){ var used = {}; q.ids = q.order.map(function(g, i){ return g || 'slot' + i; }); return { id: 'gen', kind: 'signal', signal: q.p.ctx.sig, sigw: q.p.ctx.sigw, out: q.p.ctx.out, outw: q.p.ctx.outw, on: 'on', off: 'off', s0: q.signs[0], nodes: q.ids.map(function(g, i){ return { id: g, name: q.order[i] || 'Empty', empty: !q.order[i], s: q.signs[i + 1] }; }) }; }
    function startQ(q){
      var p = q.p; if(p.type === 'order'){ q.order = q.order || p.genes.map(function(){ return null; }); q.signs = q.signs || p.truth.signs.map(function(){ return 1; }); return fresh(guess(q)); }
      if(p.type === 'double') return fresh(typeof p.path === 'string' ? X.PATHS[p.path] : p.path); if(p.type === 'fault') return fresh(X.PATHS[p.path], {}, false); if(p.type === 'make'){ var o = {}; for(var k in p.set) o[k] = p.set[k]; return fresh(X.PATHS[p.path], o); } return fresh(X.PATHS.grow);
    }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = startQ(q); q.bad = null;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'sl-form'), msg = el('div', 'sl-msg'), sol = el('ol', 'sl-sol'), act = el('div', 'sl-act'), ops = [], clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(q.bad != null){ q.bad = null; extras(); } };
      q.slot = function(id){ var i = q.ids.indexOf(id); return 'Place ' + (i + 1) + ': ' + (q.order[i] ? q.order[i] + '. Tap to take it out.' : 'empty'); }; q.linkName = function(i){ return i === 0 ? p.ctx.sig : i > p.genes.length ? p.ctx.outw : q.order[i - 1] || 'place ' + i; };
      q.moved = function(){ clear(); var f = document.activeElement, ai = arrows.indexOf(f); q.st = S.st = fresh(guess(q)); G = null; buildTaps(); syncBtns(); layout(true); extras(); if(ai >= 0) try{ arrows[ai].focus({ preventScroll: true }); }catch(e){} run(); };
      q.unplace = function(id){ var i = q.ids.indexOf(id); if(q.order[i]){ q.order[i] = null; q.moved(); } }; q.touched = clear;
      show(q.st); extras();
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){ var fs = el('fieldset', 'sl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'sl-op', '<input type="radio" name="sl-op" value="' + esc(o.key) + '"><span>' + esc(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri sl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints.filter(Boolean), answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done || /tell|settle|fault/.test(p.type)); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, p.type === 'order' ? { order: q.order, signs: q.signs } : p.type === 'make' ? S.st.set : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(v.bad){ q.bad = v.bad[0].i; extras(); }
      });
      function finish(shown){
        q.done = true; q.bad = null; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(p.type === 'order') q.st = fresh(X.mk(p.truth.order, p.truth.signs, p.ctx)); else if(p.type === 'make'){ if(shown){ q.st = fresh(X.PATHS[p.path], copy(p.way)); } } else if(p.type === 'double' || p.type === 'fault') q.st = fresh(typeof p.path === 'string' ? X.PATHS[p.path] : p.path, copy(p.set));
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.type === 'order' ? p.truth.order.join(', then ') : p.type === 'make' ? (shown ? X.nm(X.PATHS[p.path], p.ways[0][0]) + (p.ways[0][1] === 'on' ? ' stuck on' : ' broken') : 'That does it') : p.options.filter(function(o){ return o.key === p.answer; })[0].t; ans = ans.charAt(0).toUpperCase() + ans.slice(1);
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + esc(ans) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(/make|fault/.test(p.type) || p.drug && p.type === 'double') act.appendChild(btn('Open this cell in Explore', 'sl-quiet', function(){ var id = p.path; EX[id] = fresh(X.PATHS[id], copy(S.st.set), S.st.sig); tab = id; tabs.value(id); go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'sl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(NAME, [{ id: NAME + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('cellbiology-drill-check', { tool: NAME, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); var st = q.st; if(!hideScene()){ show(st); if(p.type !== 'make' || shown){ var keep = st.set; st.set = p.type === 'make' ? copy(p.set) : {}; st.sig = true; snap(); st.set = keep; changedNow(); if(K.reduced()) fade(); } } extras(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
      if(q.done) finish(false);
    }
    function copy(o){ var c = {}; for(var k in o) c[k] = o[k]; return c; }
    function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
    function seeTop(){ if(!narrow()) return; var r = stage.getBoundingClientRect(); if(r.top < 0 || r.top > (window.innerHeight || 800) * 0.5) stage.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var d = s.root.querySelector('.ls-dock'); if(narrow() && d && d.scrollIntoView) d.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz; extra.hidden = !quiz; stage.classList.remove('is-blot');
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; scene.hidden = false; head.purpose(WHY[tab]); show(EX[tab]); if(tab === 'grow') cue.show(); }
      refHtml(); if(user) T.event('cellbiology-tool-mode', { tool: NAME, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'sl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.grow); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty0 = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty0 && X.TYPES.some(function(t){ return t.value === ty0[1]; })){ Z.type = ty0[1]; pick.value(ty0[1]); } Z.cur = cur(X.generate(M.rng(+sd[1]), Z.type || undefined), +sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__sl = { S: S, A: A, X: X, G: function(){ return G; }, paint: paint, goal: goal, set: function(o, sig){ S.st.set = o; if(sig != null) S.st.sig = sig; S.st.last = null; changedNow(); }, wave: function(){ return wave; } };
  });
})();
