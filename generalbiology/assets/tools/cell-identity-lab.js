/* Cell Identity Lab (generalbiology/tools/cell-identity-lab.html): docs/tools-v2-cell-identity-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: every cell has the same genes; its own set of transcription factors decides which run. Two tabs: Make a cell, one
   nucleus with the same five genes in every state and the cell that comes of it, and Break a switch, one gene in three cells
   with pieces of its DNA cut out of all three.

   The logic is GbiMath.cellIdentityLab (level, cell, made). V is what is drawn now and follows it in order: the factor flies to
   its switch (V.f), the DNA bends (V.k), RNA runs, the protein fills the cell (V.p), the cell takes its shape (V.w). The names
   under the cell are read from V, so picture and labels agree also in mid change. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GbiTools, M = window.GbiMath, K = window.LevlKit2, X = M && M.cellIdentityLab;
  if(!T || !X) return;
  var SLUG = 'cell-identity-lab', COURSE = 'generalbiology', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; t = clamp(t, 0, 1); for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  // one color per gene and all that belongs to it (its factors, switch, RNA and protein), in both themes
  var COL = { ins: '#0E7F78', hbb: '#C23A2E', rho: '#6A49BF', ckm: '#A85E0B', gap: '#54656F', red: '#C23A2E', bcell: '#1F62A5', nerve: '#2E7D3A', bcl: '#2F4FA8', fet: '#C2417C' }, PAL = ['#0E7F78', '#A85E0B', '#6A49BF', '#1F62A5', '#C23A2E'], INK = '#1B2A33', PAPER = '#FFFCF1';
  var CUTS = [{ v: 'red', t: 'Red cell switch' }, { v: 'bcell', t: 'B cell switch' }, { v: 'nerve', t: 'Nerve cell switch' }, { v: 'gene', t: 'The gene itself' }];

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function real(){ return X.GENES.map(function(g){ return { n: g.name, tf: g.tf, col: COL[g.id], id: g.id }; }); }
    var EXN = { view: 'nuc', genes: real(), set: ['PDX1', 'MAFA'], id: 'beta', did: null, run: true }, EXC = { view: 'sw', cuts: [] }, S = { mode: 'explore', tab: 'nuc', q: null, st: EXN }, G = null, dpr = 1, font = 'sans-serif', bg = null, V = { f: {}, k: [], p: [], w: {} };

    /* ---- the stage */
    var PUR = { nuc: 'See why cells differ', sw: 'See what one switch does' };
    var stage = el('div', 'ci-stage'), head = K.head({ purpose: PUR.nuc, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', items: [{ value: 'nuc', label: 'Make a cell' }, { value: 'sw', label: 'Break a switch' }], value: 'nuc', onChange: function(v){ setTab(v); } });
    var row = el('div', 'ci-row'), pre = el('div', 'ci-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Cells to look at');
    X.PRESETS.forEach(function(p){ var b = el('button', 'ci-p', '<span class="ci-long">' + p.label + '</span><span class="ci-short">' + p.short + '</span>'); b.type = 'button'; b.dataset.id = p.id; b.setAttribute('aria-label', p.label); b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b); });
    row.appendChild(tabs.el); row.appendChild(pre);
    var scene = el('div', 'ci-scene', '<svg class="ci-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ci-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'ci-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the factors do' }), why = el('div', 'ci-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 450); }

    /* ---- the tray on the picture: transcription factors, or the pieces to cut out */
    function shapeSvg(k, col){ return '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="' + OUT[k] + '" fill="' + col + '" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'; }
    var OUT = ['M-9 -3A9 9 0 1 1 9 -3Q9 6 3 6L0 10L-3 6Q-9 6 -9 -3Z', 'M-8 -9H8Q10 -9 10 -6V3Q10 6 7 6H4Q4 10 0 10Q-4 10 -4 6H-7Q-10 6 -10 3V-6Q-10 -9 -8 -9Z', 'M0 -10L9 -4V5L4 6L2 10H-2L-4 6L-9 5V-4Z', 'M-10 6L-6 -8Q0 -11 6 -8L10 6H5L3 10H-3L-5 6Z', 'M0 -10Q11 -9 10 0Q9 6 4 6L4 10H-4V6Q-9 6 -10 0Q-11 -9 0 -10Z'];
    var tray = el('div', 'ci-tray'), trayT = el('span', 'ci-tray-t'), tfs = el('div', 'ci-chips'), cutsEl = el('div', 'ci-chips is-cuts'), chips = {}; tfs.setAttribute('role', 'group'); cutsEl.setAttribute('role', 'group'); tfs.setAttribute('aria-label', 'Transcription factors: tap to add or remove'); cutsEl.setAttribute('aria-label', 'Pieces of DNA: tap to cut out of every cell');
    X.TFS.forEach(function(t, i){ var g = X.GENES[i >> 1], b = el('button', 'ci-chip', shapeSvg(i % 2, COL[g.id]) + '<span>' + t + '</span>'); b.type = 'button'; b.style.setProperty('--cc', COL[g.id]); b.addEventListener('click', function(){ toggle(t); }); tfs.appendChild(b); chips[t] = b; });
    CUTS.forEach(function(c){ var b = el('button', 'ci-chip is-cut', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 8.2L20 19M8.2 15.8L20 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="6" cy="6.5" r="3" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="6" cy="17.5" r="3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg><span>' + c.t + '</span>'); b.type = 'button'; b.style.setProperty('--cc', c.v === 'gene' ? COL.bcl : COL[c.v]); b.setAttribute('aria-label', 'Cut out: ' + c.t.toLowerCase()); b.addEventListener('click', function(){ snip(c.v); }); cutsEl.appendChild(b); chips[c.v] = b; });
    [trayT, tfs, cutsEl].forEach(function(x){ tray.appendChild(x); }); layer.el.appendChild(tray);
    function toggle(t){
      var st = S.st, i = st.set.indexOf(t), add = i < 0; first(); if(S.q && S.q.done) return; if(add) st.set.push(t); else st.set.splice(i, 1); st.id = null; st.did = [t, add]; if(S.q) S.q.touched(); tour.did(add ? 'add' : 'take'); sync(); words(); run(); if(K.reduced()) fade(); T.event(COURSE + '-tool-use', { tool: SLUG, what: (add ? 'add-' : 'take-') + t });
    }
    function snip(v){ var c = EXC.cuts, i = c.indexOf(v); first(); if(i < 0) c.push(v); else c.splice(i, 1); tour.did('cut'); sync(); words(); run(); if(K.reduced()) fade(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'cut-' + v }); }
    function first(){ cue.hide(true); }
    function sync(){
      var st = S.st, q = S.q, n = st.view === 'nuc' && (!q || q.p.tray && !q.done), c = st.view === 'sw' && !q; tabs.value(S.tab); tray.hidden = !(n || c); tfs.hidden = !n; cutsEl.hidden = !c; pre.hidden = S.tab !== 'nuc'; trayT.textContent = n ? 'Tap to put a transcription factor in or take it out' : 'Tap to cut a piece out of all three cells';
      if(n) X.TFS.forEach(function(t){ var on = st.set.indexOf(t) >= 0; chips[t].classList.toggle('is-on', on); chips[t].setAttribute('aria-pressed', on ? 'true' : 'false'); }); if(c) CUTS.forEach(function(x){ var on = st.cuts.indexOf(x.v) >= 0; chips[x.v].classList.toggle('is-on', on); chips[x.v].setAttribute('aria-pressed', on ? 'true' : 'false'); });
      [].forEach.call(pre.children, function(b){ var on = EXN.id === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 600, land = vh <= 540 && vw >= 640 && vw < 1000, v = S.st.view; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q){ scene.style.height = (v === 'nuc' ? (S.q.p.tray && !S.q.done ? 420 : S.st.genes.length * (ph ? 62 : 86) + 34) : v === 'table' ? (ph ? 290 : 380) : v === 'strip' ? (ph ? 210 : 290) : ph ? 240 : 330) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.42) - (ph ? 116 : 96)), land ? 360 : ph ? 460 : 600, land ? 360 : ph ? 570 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 150) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.25, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      sync(); var nar = W < 620, g = { W: W, H: H, nar: nar }, th = tray.hidden ? 0 : tray.offsetHeight + (nar ? 8 : 14), m = nar ? 6 : 18, v = S.st.view; g.b = H - th; bg = null;
      if(v === 'nuc'){ var pw = S.q ? (nar ? 16 : 44) : nar ? W * 0.27 : clamp(W * 0.27, 190, 370); g.nu = { x: m, y: m, w: W - pw - m * 2 - (nar ? 4 : 16), h: g.b - m * 2 }; g.po = { x: W - pw / 2 - (nar ? 5 : 14), y: (g.b - (nar ? 56 : 78)) / 2 + 6, w: Math.min(pw - (nar ? 6 : 26), (g.b - (nar ? 66 : 96)) * 0.98), h: g.b - (nar ? 66 : 96) }; }
      else if(v === 'sw'){ var rh = (g.b - m - (nar ? 4 : 8)) / 3; g.rows = [0, 1, 2].map(function(i){ return { y: m + rh * i, h: rh - (nar ? 6 : 10) }; }); }
      G = g; if(!tray.hidden){ var r0 = cv.getBoundingClientRect(), f = r0.width ? W / r0.width : 1; g.chip = {}; X.TFS.forEach(function(t){ var r = chips[t].getBoundingClientRect(); g.chip[t] = [(r.left + r.width / 2 - r0.left) * f, (r.top + 8 - r0.top) * f]; }); }
      paint(); if(cue.active()) cue.place();
    }

    /* ================================================================ motion */
    var raf = 0, last = 0, clock = 0, seen = true;
    function live0(){ return S.st.run || S.q && S.q.done; } // in a question nothing binds before it is answered
    function goals(){ var st = S.st, o = { f: {}, k: [], p: [], w: {} }; if(st.view === 'sw'){ X.USERS.forEach(function(u, i){ var on = X.made(u.id, st.cuts), sw = st.cuts.indexOf(u.id) < 0; o.k[i] = sw && st.cuts.indexOf('gene') < 0 ? 1 : 0; o.p[i] = on ? 1 : 0; }); return o; }
      if(st.view !== 'nuc') return o; st.set.forEach(function(t){ o.f[t] = 1; }); st.genes.forEach(function(g, i){ var n = g.tf.filter(function(t){ return st.set.indexOf(t) >= 0; }).length, all = n === g.tf.length; o.k[i] = !live0() || !g.tf.length ? 0 : all ? 1 : 0; o.p[i] = !live0() ? 0 : all ? 1 : n ? 0.16 : 0; }); var c = live0() ? X.cell(st.set) : 'none'; o.w[c === 'mixed' ? 'none' : c] = 1; return o; }
    var ART = ['none', 'beta', 'red', 'rod', 'muscle'];
    function cut(){ var o = goals(); V.f = {}; V.b = {}; Object.keys(o.f).forEach(function(t){ V.f[t] = 1; }); V.k = o.k.slice(); V.p = o.p.slice(); V.w = {}; ART.forEach(function(a){ V.w[a] = o.w[a] || 0; }); }
    function fade(){ scene.classList.remove('is-fade'); void scene.offsetWidth; scene.classList.add('is-fade'); }
    function run(){ if(K.reduced()){ cut(); clock = 2.2; paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function to(v, g, r, dt){ v = v || 0; var d = r * dt; return Math.abs(g - v) <= d ? g : v + (g > v ? d : -d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ run(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; clock += dt; var o = goals(), st = S.st;
      if(st.view === 'nuc'){ X.TFS.concat(['a', 'b', 'c', 'd', 'e']).forEach(function(n){ var v = to(V.f[n], o.f[n] || 0, 1.35, dt); if(v > 0) V.f[n] = v; else delete V.f[n]; }); }
      o.k.forEach(function(g, i){ var ready = st.view !== 'nuc' || !g || st.genes[i].tf.every(function(x){ return (V.f[x] || 0) >= 1; }); V.k[i] = to(V.k[i], ready ? g : 0, 1.7, dt); });
      o.p.forEach(function(g, i){ var ok = st.view === 'nuc' && !st.genes[i].tf.length || g < (V.p[i] || 0) || (st.view === 'sw' ? V.k[i] >= 1 : g < 0.5 ? st.genes[i].tf.some(function(x){ return (V.f[x] || 0) >= 1; }) : V.k[i] >= 1); if(ok) V.p[i] = to(V.p[i], g, 0.55, dt); });
      if(st.view === 'nuc' && !S.q) ART.forEach(function(a){ var i = ['', 'beta', 'red', 'rod', 'muscle'].indexOf(a) - 1, g = o.w[a] || 0; if(g && i >= 0 && V.p[i] < 0.4) g = 0; if(a === 'none' && !g && !ART.some(function(b, j){ return j && o.w[b] && V.p[j - 1] >= 0.4; })) g = 1; V.w[a] = to(V.w[a], g, 1.8, dt); });
      paint(); var mv = moving(); if(was && !mv && !S.q) words(); was = mv; if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    /* has the picture arrived at what the state says? Until then the line under it says only what is on its way */
    var was = false; function moving(){
      if(K.reduced() || S.q) return false; var o = goals(), st = S.st; if(o.k.some(function(g, i){ return V.k[i] !== g; }) || o.p.some(function(g, i){ return (V.p[i] > 0.5) !== (g > 0.5) || g > 0 && g < 0.5 && V.p[i] !== g || !g && V.p[i] > 0.05 && st.view === 'nuc'; })) return true;
      if(st.view !== 'nuc') return false; return X.TFS.some(function(t){ return (V.f[t] || 0) !== (o.f[t] || 0); }) || ART.some(function(a){ return (V.w[a] > 0.5) !== (o.w[a] > 0.5); });
    }
    function preset(id){ first(); var p = X.PRESETS.filter(function(q){ return q.id === id; })[0]; EXN.set = p.set.slice(); EXN.id = id; EXN.did = null; S.st = EXN; tour.did('preset'); sync(); words(); run(); if(K.reduced()) fade(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'preset-' + id }); }
    function setTab(v){ if(S.q || S.tab === v) return; first(); S.tab = v; S.st = v === 'sw' ? EXC : EXN; head.purpose(PUR[v]); tour.stop && tour.stop(); tour.did('tab'); cut(); G = null; layout(true); words(); refHtml(); run(); T.event(COURSE + '-tool-use', { tool: SLUG, what: 'tab-' + v }); }

    /* ================================================================ painting */
    function round(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else c.rect(x, y, w, h); }
    function text(c, t, x, y, px, col, al, w){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function pill(c, t, x, y, col, al, px, ink){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.3, h = px * 1.75, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x; x0 = clamp(x0, 4, G.W - w - 4); round(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = ink || '#fff'; c.fillText(t, x0 + px * 0.65, y + 0.6); return w; }
    function card(c, x, y, w, h, r, col){ c.save(); c.shadowColor = 'rgba(8,16,24,.35)'; c.shadowBlur = 13 * dpr; c.shadowOffsetY = 4 * dpr; round(c, x, y, w, h, r); c.fillStyle = col; c.fill(); c.restore(); }
    function lg(c, x0, y0, x1, y1, a){ var g = c.createLinearGradient(x0, y0, x1, y1); a.forEach(function(v, i){ g.addColorStop(i / (a.length - 1), v); }); return g; }
    function ball(c, x, y, r, col){ var g = c.createRadialGradient(x - r * 0.36, y - r * 0.42, r * 0.08, x, y, r); g.addColorStop(0, hex(col, '#FFFFFF', 0.72)); g.addColorStop(0.45, col); g.addColorStop(1, hex(col, '#0A1420', 0.42)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    var P2 = OUT.map(function(d){ return typeof Path2D === 'function' ? new Path2D(d) : null; });
    function factor(c, x, y, r, col, k, name, rot){ c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(r / 10, r / 10); c.save(); c.shadowColor = 'rgba(10,20,40,.45)'; c.shadowBlur = 5 * dpr; c.shadowOffsetY = 2 * dpr; c.fillStyle = lg(c, -8, -10, 8, 10, [hex(col, '#FFFFFF', 0.45), col, hex(col, '#0A1420', 0.3)]); c.fill(P2[k]); c.restore(); c.lineWidth = 1.1; c.strokeStyle = '#fff'; c.stroke(P2[k]); c.restore(); if(name){ c.save(); c.shadowColor = 'rgba(10,20,40,.6)'; c.shadowBlur = 3 * dpr; text(c, name, x, y - r * 0.12, Math.min(r * 0.62, name.length > 4 ? r * 0.50 : 99), '#fff', 'center', 900); c.restore(); } }
    function socket(c, x, y, r, col, k){ c.save(); c.translate(x, y); c.scale(r / 10, r / 10); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill(P2[k]); c.setLineDash([2.6, 2]); c.lineWidth = 1.5; c.strokeStyle = col; c.stroke(P2[k]); c.restore(); }

    /* one gene with its switches, on a thread of DNA. o: { x0, x1, y, h (room above for the loop), sw: [{ x, w, col, socks: [{ n, k, col }], cut, lab }], used, k (0 straight, 1 bent),
       px (promoter), gx0, gx1, col, name, gcut, pcut, lv (how strongly it runs, 0 to 1), t0, to: [x, y] where its RNA goes, from (the right wall of the nucleus) }. Returns the sockets' places */
    function gene(c, o){
      var n = G.nar, amp = clamp(o.h * 0.10, 2.6, 6), k = ease(o.k || 0), pw = clamp((o.gx1 - o.gx0) * 0.10, 9, 22), u = o.used >= 0 ? o.sw[o.used] : null, pts = [], i, out = [], E, B = [o.px - pw / 2 - 2, o.y], y = o.y;
      function add(x, yy, tag){ pts.push([x, yy, tag]); } var sx = u ? mix(u.x, B[0] - u.w / 2 - 1, k) : 0, rides = u ? o.sw.filter(function(w){ return w.x > u.x; }).length : 0, D = o.h * (rides ? 1.35 : 0.75), Lh = o.h * (rides ? 1.75 : 1.22);
      if(u){ E = [sx + u.w / 2, y]; for(i = 0; i <= 40; i++) add(mix(o.x0, E[0], i / 40), y); var c1 = [mix(mix(E[0], B[0], 1 / 3), E[0] + D, k), mix(y, y - Lh, k)], c2 = [mix(mix(E[0], B[0], 2 / 3), B[0] - D, k), mix(y, y - Lh, k)]; for(i = 1; i <= 60; i++){ var q = i / 60, v = 1 - q; add(v * v * v * E[0] + 3 * v * v * q * c1[0] + 3 * v * q * q * c2[0] + q * q * q * B[0], v * v * v * E[1] + 3 * v * v * q * c1[1] + 3 * v * q * q * c2[1] + q * q * q * B[1], q); } for(i = 1; i <= 50; i++) add(mix(B[0], o.x1, i / 50), y); }
      else for(i = 0; i <= 150; i++) add(mix(o.x0, o.x1, i / 150), y);
      var L = [0]; for(i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); function at(d){ var lo = 0, hi = pts.length - 1; while(hi - lo > 1){ var m = (lo + hi) >> 1; if(L[m] <= d) lo = m; else hi = m; } var f = (d - L[lo]) / ((L[hi] - L[lo]) || 1), dx = pts[hi][0] - pts[lo][0], dy = pts[hi][1] - pts[lo][1], l = Math.hypot(dx, dy) || 1; return [mix(pts[lo][0], pts[hi][0], f), mix(pts[lo][1], pts[hi][1], f), -dy / l, dx / l, Math.atan2(dy, dx)]; }
      // the two strands and their rungs
      var len = L[L.length - 1], st = n ? 3 : 3.4, fr = 0.052 * 6 / amp * 1.35, A = [], C2 = [], d, p; for(d = 0; d <= len; d += st){ p = at(d); var a = Math.sin(d * fr) * amp; A.push([p[0] + p[2] * a, p[1] + p[3] * a]); C2.push([p[0] - p[2] * a, p[1] - p[3] * a]); } c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(70,86,130,.45)'; c.lineWidth = n ? 0.9 : 1.2; c.beginPath(); for(i = 1; i < A.length; i += 2){ c.moveTo(A[i][0], A[i][1]); c.lineTo(C2[i][0], C2[i][1]); } c.stroke();
      [[A, '#33508F'], [C2, '#6F8CCB']].forEach(function(z){ c.beginPath(); z[0].forEach(function(p, i){ c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.lineWidth = n ? 1.7 : 2.5; c.strokeStyle = z[1]; c.stroke(); });
      // promoter and gene
      var gh = clamp(o.h * 0.42, 13, 28); if(o.gcut) ghost(o.gx0, o.gx1, gh); else { round(c, o.gx0, y - gh / 2, o.gx1 - o.gx0, gh, 6); c.fillStyle = lg(c, 0, y - gh / 2, 0, y + gh / 2, [hex(o.col, '#FFFFFF', 0.30), o.col, hex(o.col, '#0A1420', 0.18)]); c.globalAlpha = 0.95; c.fill(); c.globalAlpha = 1; c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); var fs = clamp(gh * 0.56, 10, 14.5); c.font = '900 ' + fs + 'px ' + font; while(c.measureText(o.name).width > o.gx1 - o.gx0 + 14 && fs > 9){ fs -= 0.5; c.font = '900 ' + fs + 'px ' + font; } text(c, o.name, (o.gx0 + o.gx1) / 2, y + gh * 0.66 + fs * 0.62, fs, hex(o.col, '#10181F', 0.25), 'center', 900); }
      if(o.pcut) ghost(o.px - pw / 2, o.px + pw / 2, gh); else { round(c, o.px - pw / 2, y - gh * 0.5, pw, gh, 4); c.fillStyle = '#FFD65A'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#8A6500'; c.stroke(); c.beginPath(); c.moveTo(o.px, y - gh / 2); c.lineTo(o.px, y - gh * 0.5 - 6); c.lineTo(o.px + pw * 0.55, y - gh * 0.5 - 6); c.strokeStyle = '#8A6500'; c.lineWidth = 1.8; c.stroke(); }
      function ghost(a, b, h){ c.save(); round(c, a, y - h / 2, b - a, h, 5); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); c.setLineDash([5, 4]); c.lineWidth = 1.8; c.strokeStyle = '#6B5A60'; c.stroke(); c.restore(); if(b - a > 26) text(c, 'cut out', (a + b) / 2, y, clamp((b - a) * 0.2, 8.5, 13), '#5B4A50', 'center', 900); }
      // switches: the one in use ends beside the promoter, the ones between ride on the loop
      o.sw.forEach(function(w, i){
        var pos; if(u && i !== o.used && w.x > u.x && k > 0.02){ // carried up by the loop: drawn along it, its places folded away
          var fa = (w.x - w.w / 2 - u.x - u.w / 2) / (B[0] - u.x - u.w / 2), fb = (w.x + w.w / 2 - u.x - u.w / 2) / (B[0] - u.x - u.w / 2), da = mix(L[40], L[100], mix(fa, 0.16 + fa * 0.68, k)), db = mix(L[40], L[100], mix(fb, 0.16 + fb * 0.68, k)), th = gh * 0.82 * mix(1, 0.72, k), curve = function(){ c.beginPath(); for(var z = 0; z <= 14; z++){ var q = at(mix(da, db, z / 14)); c[z ? 'lineTo' : 'moveTo'](q[0], q[1]); } }; c.save(); c.lineCap = 'butt'; if(w.cut) c.setLineDash([5, 4]); curve(); c.lineWidth = th + 3; c.strokeStyle = w.col; if(!w.cut) c.stroke(); curve(); c.lineWidth = w.cut ? 2.5 : th; c.strokeStyle = w.cut ? w.col : hex(w.col, '#FFFFFF', 0.50); c.stroke(); c.restore();
          c.save(); c.globalAlpha = clamp(1 - k * 3, 0, 1); if(c.globalAlpha > 0 && !w.cut) (w.socks || []).forEach(function(z, j){ var q = at((da + db) / 2), m = w.socks.length, r = o.r; socket(c, q[0] + (j - (m - 1) / 2) * Math.min(w.w / m, r * 2.15), q[1] - gh * 0.29 - r * 0.72, r, z.col, z.k); }); c.restore(); return; }
        if(u && i === o.used) pos = [sx, y, 0]; else if(u && w.x > u.x){ var f = clamp((w.x - u.x - u.w / 2) / (B[0] - u.x - u.w / 2), 0.03, 0.97), q = at(mix(L[40], L[100], f)); pos = [q[0], q[1], q[4]]; } else pos = [u ? o.x0 + (w.x - o.x0) * (E[0] - o.x0) / (u.x + u.w / 2 - o.x0) : w.x, y, 0];
        c.save(); c.translate(pos[0], pos[1]); c.rotate(pos[2]); var h = gh * 0.82, W1 = w.w; if(w.cut){ round(c, -W1 / 2, -h / 2, W1, h, 5); c.fillStyle = 'rgba(255,255,255,.94)'; c.fill(); c.setLineDash([5, 4]); c.lineWidth = 1.8; c.strokeStyle = w.col; c.stroke(); c.setLineDash([]); if(W1 > 26) text(c, W1 > 44 ? 'cut out' : 'cut', 0, 0.5, clamp(W1 * 0.2, 8.5, 12.5), '#5B4A50', 'center', 900); }
        else { round(c, -W1 / 2, -h / 2, W1, h, 5); c.fillStyle = hex(w.col, '#FFFFFF', 0.45); c.globalAlpha = 0.80; c.fill(); c.globalAlpha = 1; c.lineWidth = 1.8; c.strokeStyle = w.col; c.stroke(); if(w.txt) text(c, w.txt, 0, 0.5, h * 0.7, INK, 'center', 900); }
        c.restore(); (w.socks || []).forEach(function(z, j){ var m = w.socks.length, r = o.r, dx = (j - (m - 1) / 2) * Math.min(W1 / m, r * 2.15), X0 = pos[0] + Math.cos(pos[2]) * dx + Math.sin(pos[2]) * (h * 0.35 + r * 0.72), Y0 = pos[1] + Math.sin(pos[2]) * dx - Math.cos(pos[2]) * (h * 0.35 + r * 0.72); if(!w.cut) socket(c, X0, Y0, r, z.col, z.k); out.push({ n: z.n, x: X0, y: Y0, r: r, col: z.col, k: z.k, sw: i, cut: w.cut }); });
      });
      // polymerases run along the gene and pull a strand of RNA; the finished strand leaves
      if(o.lv > 0.02 && !o.gcut && !o.pcut){ var t = clock, N = o.lv > 0.5 ? 3 : 1, T1 = o.lv > 0.5 ? 4.2 : 7.5; for(i = 0; i < N; i++){ var f = ((t / T1 + i / N + (o.t0 || 0)) % 1), al = clamp(o.lv > 0.5 ? (o.lv - 0.3) * 3 : o.lv * 7, 0, 1); if(f < 0.55){ var g = f / 0.55, X1 = mix(o.gx0, o.gx1 - 4, g); c.globalAlpha = al * clamp(g * 12, 0, 1); rna(c, X1, y - gh * 0.5, X1 - 10 - g * (o.gx1 - o.gx0) * 0.35, y - gh * 0.5 - o.h * 0.50 * Math.min(1, g * 2.4) - 3, o.col, g * 4 + 1); c.beginPath(); c.ellipse(X1, y - 1, gh * 0.56, gh * 0.66, 0, 0, 7); c.fillStyle = 'rgba(214,226,232,.94)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#4D606B'; c.stroke(); } else if(o.to){ g = (f - 0.55) / 0.45; var a0 = [o.gx1 - 12, y - gh * 0.5 - o.h * 0.26], w1 = [o.wall, y], g1 = clamp(g / 0.45, 0, 1), g2 = clamp((g - 0.45) / 0.55, 0, 1), P = g < 0.45 ? [mix(a0[0], w1[0], ease(g1)), mix(a0[1], w1[1], ease(g1))] : [mix(w1[0], o.to[0], ease(g2)), mix(w1[1], o.to[1], ease(g2))]; c.globalAlpha = al * clamp((1 - g) * 6, 0, 1); rna(c, P[0] + 9, P[1], P[0] - (n ? 9 : 15), P[1] + 2, o.col, 3); } c.globalAlpha = 1; } }
      return out;
    }
    function rna(c, x0, y0, x1, y1, col, tw){ var i, m = 16, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, am = G.nar ? 2 : 3; c.beginPath(); for(i = 0; i <= m; i++){ var f = i / m, a = Math.sin(f * tw * 4 + clock * 3) * am * Math.min(1, f * 3); c[i ? 'lineTo' : 'moveTo'](x0 + dx * f - dy / l * a, y0 + dy * f + dx / l * a); } c.lineCap = 'round'; c.strokeStyle = '#fff'; c.lineWidth = G.nar ? 4 : 5.6; c.stroke(); c.strokeStyle = col; c.lineWidth = G.nar ? 2.2 : 3.2; c.stroke(); }

    /* the cells, each drawn as itself. s: half the box's width; amt: how much of its own protein it holds */
    function nucleusOf(c, x, y, rx, ry, dark){ var g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 1, x, y, Math.max(rx, ry)); g.addColorStop(0, dark ? '#8E74B8' : '#D9CBF2'); g.addColorStop(1, dark ? '#4A3277' : '#8C74C4'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#4A3277'; c.stroke(); }
    function skin(c, fill, edge){ c.save(); c.shadowColor = 'rgba(10,20,40,.35)'; c.shadowBlur = 12 * dpr; c.shadowOffsetY = 4 * dpr; c.fillStyle = fill; c.fill(); c.restore(); c.lineWidth = G.nar ? 2 : 3; c.strokeStyle = edge; c.stroke(); }
    var CELL = {
      none: function(c, s, hh, amt, t){ c.beginPath(); for(var i = 0; i <= 40; i++){ var a = i / 40 * 2 * PI, r = 1 + 0.035 * Math.sin(a * 3 + t * 0.8) + 0.02 * Math.sin(a * 5 - t); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * s * 0.86 * r, Math.sin(a) * s * 0.98 * r); } c.closePath(); skin(c, lg(c, 0, -s, 0, s, ['#FBF2E2', '#EBD9BC']), '#A88C62'); nucleusOf(c, 0, 0, s * 0.34, s * 0.34); return [0, 0]; },
      beta: function(c, s, hh, amt, t){ var p = [[-0.55, -1.05], [0.5, -1.0], [0.92, -0.25], [0.8, 0.75], [0.1, 1.12], [-0.8, 0.8], [-0.95, -0.2]], i; c.beginPath(); p.forEach(function(q, i){ var n = p[(i + 1) % 7], a = [(q[0] + n[0]) / 2 * s, (q[1] + n[1]) / 2 * s]; if(!i) c.moveTo((p[6][0] + q[0]) / 2 * s, (p[6][1] + q[1]) / 2 * s); c.quadraticCurveTo(q[0] * s, q[1] * s, a[0], a[1]); }); c.closePath(); skin(c, lg(c, 0, -s, 0, s, ['#E4F7F3', '#B4E0D8']), '#0E7F78'); nucleusOf(c, -s * 0.22, -s * 0.34, s * 0.32, s * 0.32); for(i = 0; i < 46 * amt; i++){ var a = rnd(i, 1) * 2 * PI, d = Math.sqrt(rnd(i, 2)) * 0.80, x = Math.cos(a) * d * s * 0.92, y = Math.sin(a) * d * s; if(Math.hypot(x + s * 0.22, y + s * 0.34) < s * 0.42) y += s * 0.75; if(y > s * 0.85) continue; x += Math.sin(t * 0.9 + i) * 1.4; y += Math.cos(t * 0.8 + i * 2) * 1.4; var r = s * 0.062; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#0E7F78'; c.stroke(); ball(c, x, y, r * 0.58, '#0B5F5A'); } return [-s * 0.22, -s * 0.34]; },
      red: function(c, s, hh, amt, t){ c.beginPath(); c.arc(0, 0, s * 0.88, 0, 7); skin(c, lg(c, 0, -s, 0, s, [hex('#F7E3E6', '#F08A7C', amt), hex('#E3C6CF', '#C23A2E', amt)]), '#8E241B'); for(var i = 0; i < 60 * amt; i++){ var a = rnd(i, 1) * 2 * PI, d = (0.42 + 0.5 * Math.sqrt(rnd(i, 2))) * s * 0.84, x = Math.cos(a) * d + Math.sin(t + i) * 1.2, y = Math.sin(a) * d + Math.cos(t * 0.9 + i) * 1.2, r = s * 0.026; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(q){ c.fillStyle = '#9E1F17'; c.beginPath(); c.arc(x + q[0] * r * 0.8, y + q[1] * r * 0.8, r, 0, 7); c.fill(); }); } nucleusOf(c, 0, 0, s * 0.27, s * 0.27, true); return [0, 0]; },
      rod: function(c, s, hh, amt, t){ var h = Math.min(hh, s * 2.5), w = s * 0.42, y0 = -h * 0.98, y1 = -h * 0.10, i; c.beginPath(); c.moveTo(-w * 0.35, y1 + h * 0.06); c.bezierCurveTo(-w * 1.5, h * 0.05, -w * 1.5, h * 0.30, -w * 1.15, h * 0.42); c.bezierCurveTo(-w * 1.1, h * 0.62, -w * 0.3, h * 0.62, -w * 0.25, h * 0.74); c.bezierCurveTo(-w * 0.5, h * 0.80, -w * 1.1, h * 0.88, -w * 0.95, h * 0.98); c.lineTo(w * 0.95, h * 0.98); c.bezierCurveTo(w * 1.1, h * 0.88, w * 0.5, h * 0.80, w * 0.25, h * 0.74); c.bezierCurveTo(w * 0.3, h * 0.62, w * 1.1, h * 0.62, w * 1.15, h * 0.42); c.bezierCurveTo(w * 1.5, h * 0.30, w * 1.5, h * 0.05, w * 0.35, y1 + h * 0.06); c.closePath(); skin(c, lg(c, 0, 0, 0, h, ['#F0EAFB', '#CFC0EC']), '#6A49BF');
        round(c, -w, y0, w * 2, y1 - y0 + h * 0.07, w * 0.7); skin(c, '#F4EFFC', '#6A49BF'); var nd = Math.floor((y1 - y0) / (G.nar ? 6 : 9)); for(i = 0; i < nd; i++){ var y = mix(y0 + w * 0.42, y1, i / (nd - 1)); c.globalAlpha *= 0.25 + 0.75 * clamp(amt * 1.5 - (nd - i) / nd * 0.5, 0, 1); round(c, -w * 0.82, y, w * 1.64, (y1 - y0) / nd * 0.55, 3); c.fillStyle = lg(c, -w, 0, w, 0, ['#8C6FDB', '#B49AF0', '#6A49BF']); c.fill(); c.globalAlpha = ALP; } for(i = 0; i < 5; i++){ c.save(); c.translate((i % 2 ? 1 : -1) * w * 0.45, h * (0.06 + i * 0.035)); c.rotate(0.4 * (i % 2 ? 1 : -1)); c.beginPath(); c.ellipse(0, 0, w * 0.34, w * 0.15, 0, 0, 7); c.fillStyle = '#E79A5B'; c.fill(); c.strokeStyle = '#A85E0B'; c.lineWidth = 1; c.stroke(); c.restore(); } nucleusOf(c, 0, h * 0.42, w * 0.78, w * 0.74); return [0, h * 0.42]; },
      muscle: function(c, s, hh, amt, t){ var h = Math.min(hh, s * 2.5), w = s * 0.62, i, y; round(c, -w, -h, w * 2, h * 2, w * 0.5); skin(c, lg(c, -w, 0, w, 0, ['#E9A98C', '#F8D2BE', '#DD8F70']), '#8A3E24'); c.save(); round(c, -w, -h, w * 2, h * 2, w * 0.5); c.clip(); var st = Math.max(8, h * 0.075), sh = Math.sin(t * 0.9) * st * 0.10; for(y = -h; y < h; y += st){ c.globalAlpha = ALP * (0.30 + 0.70 * amt); c.fillStyle = 'rgba(150,66,40,.62)'; c.fillRect(-w, y + sh * (y / h), w * 2, st * 0.42); c.fillStyle = 'rgba(90,30,16,.55)'; c.fillRect(-w, y + st * 0.70 + sh * (y / h), w * 2, 1.4); c.globalAlpha = ALP; } for(i = 1; i < 5; i++){ c.strokeStyle = 'rgba(255,240,230,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-w + i * w * 0.4, -h); c.lineTo(-w + i * w * 0.4, h); c.stroke(); } for(i = 0; i < 30 * amt; i++) ball(c, (rnd(i, 1) - 0.5) * w * 1.7, (rnd(i, 2) - 0.5) * h * 1.8 + Math.sin(t + i) * 2, s * 0.045, '#D98A1C'); c.restore(); [[-0.82, -0.6], [0.82, -0.15], [-0.82, 0.35], [0.82, 0.75]].forEach(function(q){ nucleusOf(c, q[0] * w, q[1] * h, w * 0.13, h * 0.095); }); return [w * 0.82, -h * 0.15]; },
      bcell: function(c, s, hh, amt, t){ var i; for(i = 0; i < 14; i++){ var a = i / 14 * 2 * PI + Math.sin(t * 0.5) * 0.03; c.save(); c.rotate(a); c.translate(0, -s * 0.80); c.strokeStyle = '#1F62A5'; c.lineWidth = G.nar ? 1.8 : 2.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.10); c.lineTo(-s * 0.06, -s * 0.18); c.moveTo(0, -s * 0.10); c.lineTo(s * 0.06, -s * 0.18); c.stroke(); c.restore(); } c.beginPath(); c.arc(0, 0, s * 0.80, 0, 7); skin(c, lg(c, 0, -s, 0, s, ['#E6F0FB', '#B7D2EE']), '#1F62A5'); nucleusOf(c, 0, s * 0.04, s * 0.58, s * 0.56); return [0, 0]; },
      nerve: function(c, s, hh, amt, t){ var i, h = Math.min(hh, s * 1.9), col = '#2E7D3A', sy = -h * 0.30; function br(x, y, a, l, w, d){ var x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; [[w + 2.2, '#245F2D'], [w, '#A9DDB0']].forEach(function(z){ c.strokeStyle = z[1]; c.lineWidth = z[0]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + 0.3) * l * 0.5, y + Math.sin(a + 0.3) * l * 0.5, x2, y2); c.stroke(); }); if(d) [-0.45, 0.5].forEach(function(q){ br(x2, y2, a + q, l * 0.62, w * 0.6, d - 1); }); } c.lineCap = 'round'; [-2.7, -2.0, -1.2, -0.45, 0.25, 2.85].forEach(function(a){ br(Math.cos(a) * s * 0.3, sy + Math.sin(a) * s * 0.3, a, s * 0.36, s * 0.09, 1); }); [[s * 0.15 + 2.4, '#245F2D'], [s * 0.15, '#A9DDB0']].forEach(function(z){ c.strokeStyle = z[1]; c.lineWidth = z[0]; c.beginPath(); c.moveTo(0, sy + s * 0.3); c.bezierCurveTo(s * 0.12, h * 0.2, -s * 0.12, h * 0.5, 0, h * 0.86); c.stroke(); }); [-0.9, 0, 0.9].forEach(function(q){ br(0, h * 0.84, PI / 2 + q, s * 0.24, s * 0.06, 0); ball(c, Math.cos(PI / 2 + q) * s * 0.24, h * 0.84 + Math.sin(PI / 2 + q) * s * 0.24, s * 0.06, col); }); c.beginPath(); c.arc(0, sy, s * 0.40, 0, 7); skin(c, lg(c, 0, sy - s * 0.4, 0, sy + s * 0.4, ['#E2F5E4', '#A9DDB0']), '#245F2D'); nucleusOf(c, 0, sy, s * 0.21, s * 0.21); return [0, sy]; }
    }, ALP = 1;
    function drawCell(c, k, x, y, sw, sh, amt, al){ var r; c.save(); ALP = al; c.globalAlpha = al; c.translate(x, y); r = CELL[k](c, sw, sh, amt, K.reduced() ? 0 : clock); c.restore(); ALP = 1; return [x + r[0], y + r[1]]; }

    /* ---- behind the picture: the inside of a tissue, soft */
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); c.fillStyle = lg(c, 0, 0, W, H, ['#DDEAF0', '#CFDFEA', '#D9D6EC']); c.fillRect(0, 0, W, H);
      for(i = 0; i < 34; i++){ var x = rnd(i, 1) * W, y = rnd(i, 2) * H, r = 30 + rnd(i, 3) * 60; c.beginPath(); c.ellipse(x, y, r, r * (0.7 + rnd(i, 4) * 0.4), rnd(i, 5) * 3, 0, 7); c.fillStyle = 'rgba(255,255,255,.20)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(120,150,180,.20)'; c.stroke(); c.beginPath(); c.arc(x + 5, y - 4, r * 0.28, 0, 7); c.fillStyle = 'rgba(140,116,196,.13)'; c.fill(); }
      return v;
    }
    function nucleusPanel(c, x, y, w, h, pores){ var r = Math.min(h * 0.24, 56); card(c, x, y, w, h, r, '#8C74C4'); round(c, x + 4, y + 4, w - 8, h - 8, r - 3); var g = c.createRadialGradient(x + w * 0.45, y + h * 0.35, 10, x + w / 2, y + h / 2, w * 0.65); g.addColorStop(0, '#FBF8FF'); g.addColorStop(1, '#E3D9F5'); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#B7A6DF'; c.stroke(); (pores || []).forEach(function(q){ c.fillStyle = '#E9E1F8'; c.fillRect(x + w - 7, q - 8, 10, 16); c.fillStyle = '#5C4596'; [q - 11, q + 7].forEach(function(z){ round(c, x + w - 10, z, 15, 5, 2.5); c.fill(); }); }); }

    /* ---- Make a cell */
    function shapeOf(st, g, j){ return st.genes === EXN.genes || S.q && S.q.p.id !== 'rule' ? j : 'abcde'.indexOf(g.tf[j]); }
    function colOf(st, g, i, j){ return S.q && S.q.p.id === 'rule' ? PAL['abcde'.indexOf(g.tf[j])] : g.col; }
    function nucOf(c){
      var st = S.st, u = G.nu, n = G.nar, m = st.genes.length, top = n ? 17 : 26, rh = (u.h - top - (n ? 11 : 8)) / m, q = S.q, i, pores = st.genes.map(function(g, i){ return u.y + top + rh * (i + 0.70); }), p = G.po, cxy = [p.x, p.y], at = [], hide = q && q.p.hide && !q.done;
      var W2 = [0, 0], tw = 0; // the cell itself, and the cone of the magnifier from its nucleus
      if(!q){ var big = ART.filter(function(a){ return V.w[a] > 0.01; }), pos = {}; big.forEach(function(a){ var f = { none: [0, 0], beta: [-0.22, -0.34], red: [0, 0], rod: [0, 0.42 * Math.min(p.h / 2, p.w * 1.25) / (p.w / 2)], muscle: [0.51, -0.15 * Math.min(p.h / 2, p.w * 1.25) / (p.w / 2)] }[a]; W2[0] += f[0] * p.w / 2 * V.w[a]; W2[1] += f[1] * p.w / 2 * V.w[a]; tw += V.w[a]; }); W2 = [p.x + W2[0] / (tw || 1), p.y + W2[1] / (tw || 1)]; }
      if(!q){ ART.forEach(function(a, k){ var w = V.w[a]; if(w > 0.01) drawCell(c, a, p.x, p.y, p.w / 2 * (0.9 + 0.1 * ease(w)), p.h / 2, k ? V.p[k - 1] : 0, ease(w)); });
        // proteins that are not this cell's own mark, and the one that every cell makes
        st.genes.forEach(function(g, i){ var own = ART[i + 1] && V.w[ART[i + 1]] || 0, N = i === 4 ? 7 : Math.round(V.p[i] * (V.p[i] > 0.5 ? 20 : 19) * (1 - own)), rr = p.w * (n ? 0.040 : 0.028); for(var j = 0; j < N; j++){ var a = (0.06 + 0.88 * rnd(j + i * 31, 7)) * PI, d = 0.45 + 0.40 * rnd(j + i * 31, 8), sx = V.w.rod > 0.5 ? 0.16 : V.w.muscle > 0.5 ? 0.24 : 0.36; var rod = V.w.rod > 0.5; ball(c, p.x + (rod ? (rnd(j, 11) - 0.5) * p.w * 0.36 : Math.cos(a) * d * p.w * sx * 1.05), p.y + (rod ? (0.02 + 0.15 * rnd(j, 12)) * Math.min(p.h / 2, p.w * 1.25) : Math.sin(a) * d * p.w * (sx + 0.08)) + Math.sin(clock + j) * 1.5, rr, g.col); } });
        c.beginPath(); c.moveTo(W2[0], W2[1]); c.lineTo(u.x + u.w - 3, u.y + 26); c.lineTo(u.x + u.w - 3, u.y + u.h - 26); c.closePath(); c.fillStyle = lg(c, W2[0], 0, u.x + u.w, 0, ['rgba(140,116,196,.40)', 'rgba(140,116,196,.10)']); c.fill(); }
      nucleusPanel(c, u.x, u.y, u.w, u.h, pores); var sx0 = u.x + u.w * 0.045, sw0 = u.w * (n ? 0.255 : 0.215), swx = u.x + u.w * (n ? 0.185 : 0.17), px = u.x + u.w * 0.60, g0 = px + u.w * 0.035, g1 = u.x + u.w * 0.925, hx = n ? 10.5 : 14; text(c, 'switch', swx, u.y + top * 0.62, hx, '#4A3277', 'center', 900); text(c, 'start', px, u.y + top * 0.62, hx, '#6E5200', 'center', 900); text(c, 'gene', (g0 + g1) / 2, u.y + top * 0.62, hx, '#4A3277', 'center', 900);
      st.genes.forEach(function(g, i){ var full = g.tf.length && V.k[i] > 0, r = clamp(rh * 0.24, 8.5, n ? 13.5 : 24); r = Math.min(r, sw0 / Math.max(2, g.tf.length) * 0.47); var y = pores[i];
        gene(c, { x0: sx0, x1: u.x + u.w * 0.955, y: y, h: rh * 0.62, r: r, sw: g.tf.length ? [{ x: swx, w: sw0, col: q && q.p.id === 'rule' ? '#7A6A9E' : g.col, socks: g.tf.map(function(t, j){ return { n: t, k: shapeOf(st, g, j), col: colOf(st, g, i, j) }; }) }] : [], used: g.tf.length ? 0 : -1, k: V.k[i], px: px, gx0: g0, gx1: g1, col: g.col, name: g.n, lv: V.p[i] * (g.tf.length && V.p[i] > 0.5 ? V.k[i] : 1), t0: i * 0.21, wall: u.x + u.w, to: q ? [u.x + u.w + 26, y] : [p.x - p.w * 0.10, p.y] }).forEach(function(z){ z.g = i; at.push(z); }); if(!g.tf.length) pill(c, n ? 'always on' : 'on in every cell', swx + (n ? 6 : 8), y - rh * 0.02 - (n ? 0 : 2), COL.gap, 'center', n ? 9.5 : 13); });
      // the factors: from the tray to their switches; in a question they drift until it is answered
      var names = {}; at.forEach(function(z){ (names[z.n] = names[z.n] || []).push(z); }); Object.keys(V.f).forEach(function(t, k){ var f = V.f[t], l = names[t], none = !l; if(hide || none && (!q || !at.length)) return; if(none) l = [{ r: at[0].r, col: PAL['abcde'.indexOf(t)] || '#4A5B66', k: Math.max(0, 'abcde'.indexOf(t)) }]; /* a factor that fits none of these switches keeps drifting */ var e = ease(f), src = G.chip && G.chip[t] && !tray.hidden ? G.chip[t] : [u.x + u.w * (0.2 + 0.1 * k), G.b + 20];
        if(!live0() || none){ var z = l[0], idx = st.set.indexOf(t), a = idx < 0 ? 0 : idx, N = Math.max(1, st.set.length), hx2 = u.x + u.w * (0.40 + 0.055 * (a % 3)) + Math.sin(clock * 0.8 + a * 2) * 5, hy = u.y + top + (u.h - top - z.r * 2) * (a + 0.5) / N + z.r * 0.4 + Math.cos(clock * 0.7 + a) * 4; if(none && pores.length > 1){ hx2 = u.x + u.w * 0.345 + Math.sin(clock * 0.8 + a * 2) * 5; hy = (pores[0] + pores[1]) / 2 - z.r * 0.3 + Math.cos(clock * 0.7 + a) * 3; } /* between two genes, on no switch */ factor(c, mix(src[0], hx2, q.p.tray ? e : 1), mix(src[1], hy, q.p.tray ? e : 1), z.r, z.col, z.k, z.r > 13 || q.p.id === 'rule' ? t : '', Math.sin(clock + a) * 0.12); return; }
        l.forEach(function(z){ var w = (1 - f) * 16; factor(c, mix(src[0], z.x, e) + Math.sin(f * 9) * w, mix(src[1], z.y, e), z.r, z.col, z.k, z.r > 13 || q && q.p.id === 'rule' ? t : '', (1 - e) * Math.sin(f * 10) * 0.5); }); });
      if(!q){ var ty = X.PRESETS, w = ART.filter(function(a){ return V.w[a] > 0.5; })[0], full = [0, 1, 2, 3].filter(function(i){ return V.p[i] > 0.5; }), lab = w && w !== 'none' ? { beta: 'Beta cell', red: n ? 'Red cell' : 'Red cell in the making', rod: 'Rod cell', muscle: 'Muscle fiber' }[w] : full.length > 1 ? (n ? 'Mixed' : 'Mixed programs') : n ? 'No type' : 'No type yet', by = G.b - (n ? 40 : 50);
        pill(c, lab, p.x, by, w && w !== 'none' ? st.genes[ART.indexOf(w) - 1].col : '#4A5B66', 'center', n ? 12 : 17); var mk = full.map(function(i){ return st.genes[i].n; }); if(mk.length < 3) text(c, mk.length ? (n ? mk[0] + (mk.length > 1 ? ' +' : '') : 'makes ' + mk.join(' and ')) : n ? '' : 'makes nothing special', p.x, by + (n ? 19 : 27), n ? 10.5 : 14, INK, 'center', 800); }
    }

    /* ---- Break a switch: the same stretch of DNA in three cells */
    function swOf(c){
      var st = S.st, n = G.nar, W = G.W, F = { red: [['GATA1', 0], ['TAL1', 1]], bcell: [['', 2], ['', 3]], nerve: [['', 4], ['', 2]] };
      X.USERS.forEach(function(u, i){
        var r = G.rows[i], cwid = n ? 50 : clamp(W * 0.13, 100, 160), ox = n ? 78 : clamp(W * 0.17, 130, 230), nx = (n ? 6 : 18) + cwid + (n ? 4 : 14), nw = W - nx - ox - (n ? 8 : 18), y = r.y + r.h * (n ? 0.74 : 0.76), cs = Math.min(cwid / 2, r.h * 0.40), px = nx + nw * 0.665, w = nw * (n ? 0.135 : 0.13), out;
        c.beginPath(); c.moveTo((n ? 6 : 18) + cwid / 2, r.y + r.h * 0.42); c.lineTo(nx + 6, r.y + 16); c.lineTo(nx + 6, r.y + r.h - 16); c.closePath(); c.fillStyle = 'rgba(140,116,196,.22)'; drawCell(c, u.id, (n ? 6 : 18) + cwid / 2, r.y + r.h * (u.id === 'nerve' ? 0.41 : 0.43), cs * (u.id === 'nerve' ? 0.92 : 1), r.h * (u.id === 'nerve' ? 0.33 : 0.40), 1, 1); c.fill(); if(!n || r.h > 90) text(c, u.short, (n ? 6 : 18) + cwid / 2, r.y + r.h - (n ? 5 : 9), n ? 10.5 : 14.5, INK, 'center', 900);
        nucleusPanel(c, nx, r.y, nw, r.h, [y]); out = gene(c, { x0: nx + nw * 0.03, x1: nx + nw * 0.965, y: y, h: r.h * (n ? 0.44 : 0.46), r: clamp(r.h * 0.12, 7, n ? 9 : 19), sw: X.USERS.map(function(v, j){ return { x: nx + nw * (0.125 + 0.175 * j), w: w, col: COL[v.id], cut: st.cuts.indexOf(v.id) >= 0, socks: F[v.id].map(function(z){ return { n: z[0], k: z[1], col: COL[v.id], id: v.id }; }) }; }), used: i, k: V.k[i], px: px, gx0: px + nw * 0.03, gx1: nx + nw * 0.93, col: COL.bcl, name: 'BCL11A', gcut: st.cuts.indexOf('gene') >= 0, lv: V.p[i], t0: i * 0.27, wall: nx + nw, to: [W - ox / 2 - 6, y - 6] });
        out.forEach(function(z){ if(z.sw !== i) return; var lost = z.cut, dy = lost ? -z.r * 1.4 + Math.sin(clock * 1.2 + z.k) * 4 : 0; factor(c, z.x + (lost ? Math.cos(clock * 0.9 + z.k) * 6 : 0), z.y + dy, z.r, z.col, z.k, z.r > 13 ? z.n : '', lost ? Math.sin(clock) * 0.2 : 0); });
        // what the cell makes of it
        var ax = W - ox / 2 - (n ? 5 : 12), N = Math.round(V.p[i] * 12), ay = r.y + r.h * (n ? 0.36 : 0.36), rr = n ? 5.6 : clamp(r.h * 0.052, 7, 10); for(var j = 0; j < N; j++){ var gx = ax + ((j % 6) - 2.5) * rr * 2.15 + Math.sin(clock + j) * 1, gy = ay + (Math.floor(j / 6) - 0.5) * rr * 2.3 + Math.cos(clock * 0.9 + j * 2) * 1; ball(c, gx, gy, rr, COL.bcl); }
        var red = u.id === 'red', f = red ? clamp(1 - V.p[i] * 1.6, 0, 1) : 0; if(red && f > 0.02) for(j = 0; j < 12 * f; j++){ gx = ax + ((j % 6) - 2.5) * rr * 2.15 + Math.sin(clock + j) * 1; gy = ay + (Math.floor(j / 6) - 0.5) * rr * 2.3 + Math.cos(clock * 0.9 + j) * 1; [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(function(q){ ball(c, gx + q[0] * rr * 0.85, gy + q[1] * rr * 0.85, rr * 0.55, COL.fet); }); }
        if(V.p[i] > 0.5) pill(c, n ? 'BCL11A' : 'makes BCL11A', ax, r.y + r.h * 0.80, COL.bcl, 'center', n ? 10.5 : 14); else { pill(c, n ? 'no BCL11A' : 'no BCL11A', ax, r.y + r.h * (red ? 0.90 : 0.80) - (red && !n ? 4 : 0), '#4A5B66', 'center', n ? 10 : 13.5); if(red && f > 0.6) text(c, n ? 'fetal Hb' : 'fetal hemoglobin', ax, r.y + r.h * 0.64, n ? 11 : 14, '#8E1F55', 'center', 900); }
      });
    }

    /* ---- Test yourself: one gene and its switches, and a table */
    function stripOf(c, y0, y1){
      var p = S.q.p, d = S.q.done, n = G.nar, W = G.W, m = n ? 8 : 26, N = p.T.length, h = y1 - y0, y = y0 + h * 0.62, left = p.T.filter(function(t){ return p.cuts.indexOf(t) < 0; }), dead = p.cuts.indexOf('gene') >= 0 || p.cuts.indexOf('promoter') >= 0, show = !p.hideCut || d, ph = (clock / 3.2) % Math.max(1, left.length), cur = left[Math.floor(ph)], f = ph % 1, k = d && !dead && cur ? (K.reduced() ? 1 : clamp(Math.min(f * 5, (1 - f) * 5), 0, 1)) : 0, nw = W - 2 * m, w = nw * 0.52 / N * 0.72;
      nucleusPanel(c, m, y0, nw, h, []); var px = m + nw * 0.70, out = gene(c, { x0: m + nw * 0.02, x1: m + nw * 0.98, y: y, h: h * 0.42, r: clamp(w * 0.24, 8, 22), sw: p.T.map(function(t, j){ return { x: m + nw * (0.05 + 0.55 * (j + 0.5) / N), w: w, col: PAL[j], cut: show && p.cuts.indexOf(t) >= 0, socks: [{ n: t, k: j, col: PAL[j] }] }; }), used: k > 0 ? p.T.indexOf(cur) : 0, k: k, px: px, gx0: px + nw * 0.035, gx1: m + nw * 0.95, col: COL.bcl, name: n ? p.g : 'gene ' + p.g, gcut: show && p.cuts.indexOf('gene') >= 0, pcut: show && p.cuts.indexOf('promoter') >= 0, lv: k > 0.9 ? 1 : 0, t0: 0 });
      out.forEach(function(z){ if(k > 0.05 && z.n === cur) factor(c, z.x, z.y, z.r, z.col, z.k, ''); }); if(k < 0.05 || K.reduced()) p.T.forEach(function(t, j){ text(c, t, m + nw * (0.05 + 0.55 * (j + 0.5) / N), y + h * 0.20 + (n ? 4 : 8), n ? 12 : 17, PAL[j], 'center', 900); });
      return { left: left, dead: dead, cur: k > 0.3 ? cur : null };
    }
    function stripView(c){
      var p = S.q.p, d = S.q.done, n = G.nar, H = G.H, y1 = H * 0.70, o = stripOf(c, n ? 8 : 20, y1), N = p.T.length, w = (G.W - (n ? 16 : 60)) / N; if(!d){ text(c, 'switches', G.W * 0.33, n ? 24 : 44, n ? 12 : 16, '#4A3277', 'center', 900); }
      p.T.forEach(function(t, i){ var on = !o.dead && p.cuts.indexOf(t) < 0, x = (n ? 8 : 30) + w * (i + 0.5), y = (y1 + H) / 2; card(c, x - w / 2 + 4, y - (n ? 22 : 32), w - 8, n ? 44 : 64, 12, '#fff'); if(o.cur === t){ round(c, x - w / 2 + 4, y - (n ? 22 : 32), w - 8, n ? 44 : 64, 12); c.lineWidth = 3; c.strokeStyle = PAL[i]; c.stroke(); } text(c, cap(t), x, y - (n ? 9 : 12), n ? 13 : 18, PAL[i], 'center', 900); text(c, d ? (on ? 'protein made' : 'none') : '?', x, y + (n ? 10 : 14), n ? 11 : 15, d ? (on ? '#1B6B3A' : '#5B4A50') : '#5B6A74', 'center', 800); });
    }
    function tableView(c){
      var p = S.q.p, d = S.q.done, n = G.nar, W = G.W, H = G.H, R0 = p.table.rows, hh = p.table.head, cols = hh.length, y1 = H * 0.40, m = n ? 8 : 26, nw = W - 2 * m, i, map = p.id === 'map'; nucleusPanel(c, m, n ? 6 : 18, nw, y1 - (n ? 6 : 18), []); var y = mix(n ? 6 : 18, y1, 0.66), h = y1 - 18, px = m + nw * 0.70;
      if(map){ var L = R0.slice(1).map(function(r){ return r[0].slice(-1); }); gene(c, { x0: m + nw * 0.02, x1: m + nw * 0.98, y: y, h: h * 0.42, r: 1, sw: L.map(function(x, j){ return { x: m + nw * (0.05 + 0.56 * (j + 0.5) / L.length), w: nw * 0.46 / L.length, col: d && x === p.pos[p.ask] ? COL.fet : '#7A6A9E', txt: x, socks: [] }; }), used: -1, k: 0, px: px, gx0: px + nw * 0.035, gx1: m + nw * 0.95, col: COL.bcl, name: 'gene', lv: 0 }); }
      else { var on = d, z = gene(c, { x0: m + nw * 0.02, x1: m + nw * 0.98, y: y, h: h * 0.42, r: clamp(h * 0.13, 10, 24), sw: [{ x: m + nw * 0.25, w: nw * 0.24, col: '#7A6A9E', socks: [{ n: p.F[0], k: 0, col: PAL[0] }, { n: p.F[1], k: 1, col: PAL[1] }] }], used: 0, k: 0, px: px, gx0: px + nw * 0.035, gx1: m + nw * 0.95, col: COL.bcl, name: 'gene', lv: 0 }); z.forEach(function(q, j){ factor(c, q.x + (d ? 0 : (j ? 1 : -1) * nw * 0.02 + Math.sin(clock + j) * 3), q.y - (d ? 0 : h * 0.14 + Math.cos(clock + j) * 3), q.r, q.col, q.k, q.n); }); }
      var tw = Math.min(W - 2 * m, n ? 340 : 520), tx = (W - tw) / 2, ty = y1 + (n ? 8 : 16), th = H - ty - (n ? 8 : 18), rh = th / (R0.length + 1), fs = clamp(rh * 0.50, 11, 18); card(c, tx, ty, tw, th, 9, PAPER); [hh].concat(R0).forEach(function(r, i){ var yy = ty + rh * (i + 0.5); if(!i){ c.fillStyle = 'rgba(74,50,119,.10)'; c.fillRect(tx, ty + 2, tw, rh - 2); } else { c.strokeStyle = 'rgba(60,70,90,.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(tx + 10, yy - rh / 2); c.lineTo(tx + tw - 10, yy - rh / 2); c.stroke(); } if(d && map && i && r[0].slice(-1) === p.pos[p.ask] && i > 1){ c.fillStyle = 'rgba(194,65,124,.16)'; c.fillRect(tx + 3, yy - rh / 2 + 1, tw - 6, rh - 2); } r.forEach(function(t, j){ text(c, t, j ? tx + tw * (cols === 2 ? 0.80 : j === 1 ? 0.58 : 0.86) : tx + 14, yy, fs, INK, j ? 'center' : 'left', i && j ? 800 : 900); }); });
    }
    function pairView(c){
      var p = S.q.p, d = S.q.done, n = G.nar, W = G.W, H = G.H; p.pair.forEach(function(k, i){ var x = W * (i ? 0.72 : 0.28), s = Math.min(W * 0.17, H * 0.27), y = H * 0.44, q = drawCell(c, k, x, y, s, H * 0.36, 1, 1); pill(c, { beta: 'Beta cell', red: n ? 'Red cell in the making' : 'Red cell in the making', rod: 'Rod cell', muscle: 'Muscle fiber', bcell: 'B cell', nerve: 'Nerve cell' }[k], x, H - (n ? 17 : 28), INK, 'center', n ? 11.5 : 16); });
      if(d) pill(c, 'the same genes', W / 2, H * 0.12, '#4A3277', 'center', n ? 13 : 17);
    }
    function paint(){
      if(!G) return; var c = cx, v = S.st.view; if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(v === 'nuc' && G.nu) nucOf(c); else if(v === 'sw' && G.rows) swOf(c); else if(v === 'strip') stripView(c); else if(v === 'table') tableView(c); else if(v === 'pair') pairView(c);
    }

    /* ---- words */
    function words(){
      var st = S.st, q = S.q, a; if(q){ var p = q.p; cv.setAttribute('aria-label', st.view === 'nuc' ? 'A nucleus with ' + st.genes.map(function(g){ return g.n + ', switch for ' + g.tf.join(' and '); }).join('; ') + '.' + (p.hide && !q.done ? '' : ' In it: ' + (st.set.join(', ') || 'none of these factors') + '.') : st.view === 'table' ? 'A table. ' + [p.table.head].concat(p.table.rows).map(function(r){ return r.join(', '); }).join('. ') + '.' : st.view === 'strip' ? 'Gene ' + p.g + ' with switches for ' + p.T.join(', ') + '.' : 'Two cells side by side.'); return; }
      if(moving()){ was = true; cause.say(X.going(st.view, st.did)); return; }
      if(st.view === 'sw'){ cause.say(X.line2(st.cuts)); a = 'The BCL11A gene and its three switches in a red cell in the making, a B cell and a nerve cell. ' + X.USERS.map(function(u){ return cap(u.name) + (X.made(u.id, st.cuts) ? ' makes BCL11A' : ' makes none'); }).join('. ') + '.'; }
      else { cause.say(X.line({ set: st.set, did: st.did })); a = 'A nucleus with five genes. Factors in it: ' + (st.set.join(', ') || 'none') + '. ' + st.genes.map(function(g, i){ return cap(g.n) + (['silent', 'a trickle', 'runs strongly'][X.level(X.GENES[i], st.set)] === 'silent' ? ' is silent' : [' ', ' gives a trickle', ' runs strongly'][X.level(X.GENES[i], st.set)]); }).join('. ') + '.'; }
      cv.setAttribute('aria-label', a); say(cause.text());
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'gbi-ci-tray', text: 'Tap a factor', side: 'above', at: function(){ var t = S.st.set && S.st.set.indexOf('GATA1') < 0 ? 'GATA1' : 'CRX'; return G && G.chip ? [G.chip[t][0], G.chip[t][1] - 26] : [0, 0]; } });
    var tour = K.tour({ key: 'gbi-ci', label: 'Show me how', steps: [
      { id: 'take', text: 'Take MAFA out. Is the insulin gene gone, or only quiet?', target: function(){ return chips.MAFA; } },
      { id: 'preset', text: 'Now make another cell. Watch which genes stay in the nucleus.', target: function(){ return pre.querySelector('[data-id="rod"]'); } },
      { id: 'tab', text: 'Open “Break a switch” and cut one piece out of three cells.', target: function(){ return tabs.el.querySelector('[data-v="sw"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ if(S.tab !== 'nuc') setTab('nuc'); preset('beta'); } tour.start(true); }
    var ref = el('div', 'ci-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">The words</h3><p><b>Transcription factor:</b> a protein that sits on DNA and changes how much a gene is read.</p><p><b>Enhancer:</b> a stretch of DNA, here called a switch, where such factors sit. It can lie far from its gene. The DNA loops, so that they touch.</p><p><b>Promoter:</b> the start of the gene, where RNA polymerase begins.</p>' +
        '<h3 class="ls-title-l">Which factors for which gene</h3>' + T.dataTable(['Gene', 'Factors here', 'Cell'], X.SPECIAL.map(function(g){ return [cap(g.name), g.tf.join(', '), cap(g.cname)]; }), 'Pairs from research papers') + '<p>GAPDH is needed to break down sugar, so practically every cell makes it.</p>' +
        '<h3 class="ls-title-l">BCL11A</h3><p>This protein holds back the gene for fetal hemoglobin. Red cells in the making use a switch of their own inside the gene. In mice, cells without that switch lost BCL11A if they were red cells, but not if they were B cells (Bauer and others, 2013). A treatment for sickle cell disease approved in the United States in December 2023 breaks this switch in a patient’s blood stem cells.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Real switches hold more than two factors, often about ten, and many genes have several switches. Some of these factors also work in other cells: CRX in cones, MEF2 in the heart. One factor alone may do a little more or less than the trickle shown. The chromatin must be open too. In a real cell factors turn on the genes for other factors, so adding two to a grown cell seldom changes its type.</p><p>Where the BCL11A switches for B cells and nerve cells lie is drawn freely. All sizes are chosen so that you can see them.</p><p>“The same genes” has exceptions: finished red cells have no nucleus, and B and T cells cut and join the genes for their antibodies and receptors.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same pictures */
    var Z = { type: '', cur: null, n: 0, right: 0 }, qc = el('div', 'ci-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function nb(t){ return t.replace(/(\d) (?=(g|mg|mL|MPa|m\/h|m|hours?|days?|weeks?)\b)/g, '$1\u00A0'); }
function stOf(p){ return p.view === 'nuc' ? { view: 'nuc', set: p.set.slice(), genes: p.genes.map(function(g, i){ var r = p.id === 'rule' ? null : X.SPECIAL[i]; return { n: g.n, tf: g.tf, col: r ? COL[r.id] : ['#33508F', '#8A3E24', '#4A5B66'][i] }; }) } : { view: p.view }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function show(st){ S.st = st; cut(); G = null; bg = null; layout(true); words(); run(); }
    function openQ(){
      var q = S.q, p = q.p, set = p.type === 'set'; if(!q.st) q.st = stOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      qc.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'ci-form'), msg = el('div', 'ci-msg'), sol = el('ol', 'ci-sol'), act = el('div', 'ci-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!set && !p.options){ num = el('label', 'ci-num', '<span class="ci-lab">Your answer</span><span class="ci-in"><input type="text" inputmode="' + (p.signed ? 'text' : 'decimal') + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'ci-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ci-op', '<input type="radio" name="ci-op" value="' + o.key + '"><span>' + nb(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri ci-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done || p.view === 'table'), h = on ? below : qc, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(set) return S.st.set.slice(); if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kv = p.options || set ? '' : (Math.abs(p.key - Math.round(p.key)) < 0.0005 ? String(Math.round(p.key)) : M.fixed(p.key, Math.abs(p.key) < 0.5 && p.unit === 'g/mL' ? 3 : 2).replace(/0+$/, '')).replace('-', '−');
        if(inp){ if(shown) inp.value = kv; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(set && shown) S.st.set = p.way.slice(); Z.n++; if(q.first && !shown) Z.right++;
        var ans = set ? (shown ? p.solution[0].replace(/^One way: /, '').replace(/\.$/, '') : 'this set of factors does it') : inp ? kv + (p.unit ? (p.unit === '%' ? '%' : ' ' + p.unit) : '') : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans.charAt(0).toUpperCase() + ans.slice(1) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'ci-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event(COURSE + '-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout(true); sync(); fade(); run(); words(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){} Z.cur = null;
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; show(S.tab === 'sw' ? EXC : EXN); if(S.tab === 'nuc') cue.show(); }
      refHtml(); if(user) T.event(COURSE + '-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', qc, { mode: 'quiz' });
    s.add('about', el('div', 'ci-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EXN); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__ci = { S: S, G: function(){ return G; }, V: V, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, preset: preset, tab: setTab, toggle: toggle, snip: snip, solve: function(w){ S.st.set = w.slice(); sync(); words(); run(); } };
  });
})();
