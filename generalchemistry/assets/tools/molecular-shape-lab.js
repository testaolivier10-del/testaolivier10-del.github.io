/* Molecular Shape Lab (generalchemistry/tools/molecular-shape-lab.html): docs/tools-v2-molecular-shape-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: electron groups push apart, lone pairs push harder, and the shape then decides polarity.
   A ball model in space. Every group is a point on a sphere with a spring to its place in the arrangement, so adding, pulling and
   letting go really move the others. Angles are measured from what is drawn. The second tab puts an arrow on every bond of a real
   molecule and lays them tip to tail; an electric field turns the molecule only if something is left over.

   S.st is what is set. A.g are the groups as drawn; names and angles are read from them. Model: GchMath.molecularShapeLab. */
(function(){
  'use strict';
  var T = window.GchTools, M = window.GchMath, K = window.LevlKit2, X = M && M.molecularShapeLab;
  if(!T || !X) return;
  var esc = T.esc, ID = 'molecular-shape-lab';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  // element colors as in most model kits: [light, middle, edge, radius, letter]
  var EL = { H: ['#FFFFFF', '#D9E1E8', '#7A8996', 0.72, '#1B2A38'], C: ['#8D98A2', '#414C56', '#171D23', 1, '#fff'], N: ['#94B6FF', '#2F62D0', '#15337A', 0.98, '#fff'], O: ['#FF9384', '#D8321F', '#7F150A', 0.96, '#fff'], F: ['#E4FBC0', '#9CCB3B', '#4F7312', 0.92, '#1E2C06'], Cl: ['#A8E58A', '#3E9E35', '#1C5718', 1.14, '#fff'], B: ['#FFDCC9', '#E9A07F', '#9A5636', 0.98, '#3A1706'], S: ['#FFE98A', '#E0B21A', '#7C5D00', 1.1, '#2E2300'], P: ['#FFC68F', '#EC8420', '#8B4406', 1.1, '#2E1500'], Xe: ['#A9ECEC', '#2F9AA3', '#0F4F57', 1.24, '#fff'], Br: ['#E3A08E', '#9C3A22', '#54180A', 1.2, '#fff'], I: ['#D0A6F0', '#7E3FB4', '#421A66', 1.28, '#fff'], Be: ['#E8F0C0', '#A9BC4E', '#5C6A1C', 0.96, '#20260A'], Si: ['#EBD9B8', '#BE9B62', '#6E5226', 1.12, '#241806'], A: ['#B7A6FF', '#6B4FD8', '#332083', 1.1, '#fff'], X: ['#E6ECF2', '#9FB0C0', '#566777', 0.94, '#13202C'], Q: ['#C9D3DD', '#8496A8', '#465868', 1.1, '#fff'] };
  function look(e){ return e === 'C' && dark() ? DARKC : EL[e] || EL.Q; }
  var DARKC = ['#C3CCD4', '#74818D', '#36414B', 1, '#fff']; // carbon would vanish on the dark ground
  var LIGHT = { r0: '#EAF0F8', r1: '#CBD8E6', floor: 'rgba(40,62,92,.16)', lab: '#0B1B33', halo: 'rgba(255,255,255,.94)', panel: '#FFFFFF', line: '#B4C2D0', mute: '#4A5A69', g: '#8A5200', s: '#1D4FA8', net: '#0F6B3C', bond: '#8A97A5', bond2: '#D9E1E8', dip: '#1D4FA8', bad: '#7A8794', paper: '#FFFDF6' };
  var DARK = { r0: '#24303F', r1: '#121A25', floor: 'rgba(0,0,0,.35)', lab: '#F2F6FA', halo: 'rgba(12,18,28,.9)', panel: '#1B2634', line: '#4C5E72', mute: '#B9C6D4', g: '#FFC46B', s: '#9CC4FF', net: '#86E0A9', bond: '#7D8A99', bond2: '#C5D0DB', dip: '#9CC4FF', bad: '#8896A5', paper: '#F7F3E6' }, P = LIGHT;
  function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  /* ---- vectors and turns */
  function dot(a, b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a){ var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mul(R, v){ return [dot(R[0], v), dot(R[1], v), dot(R[2], v)]; }
  function mm(A, B){ return A.map(function(r){ return [0, 1, 2].map(function(k){ return r[0] * B[0][k] + r[1] * B[1][k] + r[2] * B[2][k]; }); }); }
  function rot(ax, a){ var u = unit(ax), c = Math.cos(a), s = Math.sin(a), t = 1 - c, x = u[0], y = u[1], z = u[2]; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; }
  function ortho(R){ var a = unit(R[0]), b = R[1], d = dot(a, b); b = unit([b[0] - d * a[0], b[1] - d * a[1], b[2] - d * a[2]]); return [a, b, cross(a, b)]; }
  function back(R, v){ return [R[0][0] * v[0] + R[1][0] * v[1] + R[2][0] * v[2], R[0][1] * v[0] + R[1][1] * v[1] + R[2][1] * v[2], R[0][2] * v[0] + R[1][2] * v[1] + R[2][2] * v[2]]; }
  // the turn that best lays the points A on the points B (Horn's quaternion method, by power iteration)
  function fitTurn(A, B, w){ var S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], i, k, j; for(i = 0; i < A.length; i++) for(j = 0; j < 3; j++) for(k = 0; k < 3; k++) S[j][k] += (w ? w[i] : 1) * A[i][j] * B[i][k];
    var N = [[S[0][0] + S[1][1] + S[2][2], S[1][2] - S[2][1], S[2][0] - S[0][2], S[0][1] - S[1][0]], [S[1][2] - S[2][1], S[0][0] - S[1][1] - S[2][2], S[0][1] + S[1][0], S[2][0] + S[0][2]], [S[2][0] - S[0][2], S[0][1] + S[1][0], -S[0][0] + S[1][1] - S[2][2], S[1][2] + S[2][1]], [S[0][1] - S[1][0], S[2][0] + S[0][2], S[1][2] + S[2][1], -S[0][0] - S[1][1] + S[2][2]]], q = [1, 0.13, 0.07, 0.05], sh = 2 * A.length + 1, l = 0;
    for(i = 0; i < 26; i++){ var n = N.map(function(r, a){ return r[0] * q[0] + r[1] * q[1] + r[2] * q[2] + r[3] * q[3] + sh * q[a]; }); l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2] + n[3] * n[3]); q = n.map(function(x){ return x / l; }); }
    var a = q[0], x = q[1], y = q[2], z = q[3]; return { s: l - sh, R: [[1 - 2 * (y * y + z * z), 2 * (x * y - a * z), 2 * (x * z + a * y)], [2 * (x * y + a * z), 1 - 2 * (x * x + z * z), 2 * (y * z - a * x)], [2 * (x * z - a * y), 2 * (y * z + a * x), 1 - 2 * (x * x + y * y)]] }; }
  function perms(L){ if(L.length < 2) return [L.slice()]; var o = []; L.forEach(function(x, i){ perms(L.slice(0, i).concat(L.slice(i + 1))).forEach(function(p){ o.push([x].concat(p)); }); }); return o; }

  T.mount(ID, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var tab = 'build', S = { mode: 'explore', q: null, st: null }, G = null, dpr = 1, font = 'sans-serif', bg = null, V0 = mm(rot([1, 0, 0], 0.32), rot([0, 1, 0], -0.5));
    function baseOf(id){ return X.BASES.filter(function(b){ return b.id === id; })[0]; }
    var EX = { build: { b: 4, l: 0, hide: false }, polar: { id: 'CF4', o: ['F', 'F', 'F', 'F'], field: false } };

    /* ---- the stage */
    var stage = el('div', 'msl-stage'), WHY = { build: 'Groups of electrons push apart, and lone pairs push harder', polar: 'A molecule is polar when its bond arrows do not cancel' };
    var head = K.head({ purpose: WHY.build, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'build', items: [{ value: 'build', label: 'Push groups apart', short: 'Shape' }, { value: 'polar', label: 'Is it polar?', short: 'Is it polar?' }], onChange: function(v){ setTab(v); } });
    var picks = el('div', 'msl-picks'); picks.setAttribute('role', 'group'); picks.setAttribute('aria-label', 'Molecule');
    X.BASES.forEach(function(x){ var b = el('button', 'msl-pick', X.html(x.id)); b.type = 'button'; b.setAttribute('data-id', x.id); b.addEventListener('click', function(){ hideCues(false); show({ id: x.id, o: x.o.slice(), field: S.st.field }); T.event('generalchemistry-tool-set', { tool: ID, what: x.id }); }); picks.appendChild(b); });
    var scene = el('div', 'msl-scene', '<svg class="msl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="msl-cv" role="img" tabindex="0"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'msl-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why this shape' }), why = el('div', 'msl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, picks, scene, below, why, live].forEach(function(x){ stage.appendChild(x); }); var TOP_ROWS = [head.el, tabs.el, picks, why];
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 700); }

    /* ---- controls on the picture */
    var steps = el('div', 'msl-steps'), stp = {}; layer.el.appendChild(steps);
    [['b', 'atom', 'atoms'], ['l', 'lone pair', 'lone pairs']].forEach(function(q){ var w = el('div', 'msl-st is-' + q[0]), m = el('button', 'msl-pm', '−'), n = el('span', 'msl-n'), p = el('button', 'msl-pm', '+'); m.type = p.type = 'button'; m.setAttribute('aria-label', 'Take away one ' + q[1]); p.setAttribute('aria-label', 'Add one ' + q[1]); w.setAttribute('role', 'group'); w.setAttribute('aria-label', X.cap(q[2])); w.appendChild(m); w.appendChild(n); w.appendChild(p); steps.appendChild(w); m.addEventListener('click', function(){ step(q[0], -1); }); p.addEventListener('click', function(){ step(q[0], 1); }); stp[q[0]] = { w: w, m: m, n: n, p: p, one: q[1], many: q[2] }; });
    var bHide = el('button', 'msl-b', '<span></span>'); bHide.type = 'button'; bHide.addEventListener('click', function(){ S.st.hide = !S.st.hide; sync(); words(); run(); }); layer.el.appendChild(bHide);
    var bField = el('button', 'msl-b', '<span>Electric field</span>'); bField.type = 'button'; bField.addEventListener('click', function(){ hideCues(false); S.st.field = !S.st.field; tour.did('field'); if(K.reduced()) still(); sync(); words(); run(); }); layer.el.appendChild(bField);
    var swaps = el('div', 'msl-swaps'); layer.el.appendChild(swaps); // the outer atoms as real buttons, for the keyboard; they follow the drawn atoms
    function step(k, d){ hideCues(true); var q = S.q; if(q && (q.done || q.p.type !== 'build')) return; var b = S.st.b + (k === 'b' ? d : 0), l = S.st.l + (k === 'l' ? d : 0); if(!X.can(b, l)) return; S.st.b = b; S.st.l = l; if(q) q.touched(); if(k === 'l' && d > 0) S.st.hide = false; tour.did(k === 'l' ? 'lone' : 'atom'); groupsTo(false); sync(); words(); run(); }
    function swap(i){ var B = baseOf(S.st.id); if(S.q || tab !== 'polar' || !B.sw) return; hideCues(true); tour.did('swap'); S.st.o[i] = B.sw[(B.sw.indexOf(S.st.o[i]) + 1) % B.sw.length]; var g = A.g.filter(function(x){ return x.i === i && !x.dead; })[0]; if(g){ g.el = S.st.o[i]; g.pop = K.reduced() ? 1 : 0; } A.sum = K.reduced() ? 1 : 0; if(K.reduced()) still(); sync(); words(); run(); }
    function mol(){ var B = baseOf(S.st.id); return { c: B.c, o: S.st.o, l: B.l }; }

    /* ---- what each screen shows */
    function kind(){ return S.q ? S.q.p.type : tab; }
    function view(){ var k = kind(), q = S.q; return { steps: k === 'build', model: !q || k === 'build' || k === 'shape' || k === 'polar' || k === 'part', many: k === 'odd' || k === 'angle', dip: !q && k === 'polar' || q && k === 'polar' && q.done, inset: k === 'polar', hide: !q && k === 'build', field: !q && k === 'polar' }; }
    function centerEl(){ var q = S.q; if(!q) return tab === 'polar' ? baseOf(S.st.id).c : 'A'; return q.p.s ? X.spec(q.p.s).c : 'A'; }
    function setNow(){ // the groups that should be there: [kind, element, bond order]
      var q = S.q, o = [], i, L; if(!q && tab === 'polar'){ var B = baseOf(S.st.id); B.o.forEach(function(e, k){ o.push(['b', S.st.o[k], B.ord || 1]); }); for(i = 0; i < B.l; i++) o.push(['l']); return o; }
      if(q && (q.p.type === 'shape' || q.p.type === 'polar')){ L = X.spec(q.p.s); L.o.forEach(function(e){ o.push(['b', e[0], e[1]]); }); for(i = 0; i < L.l; i++) o.push(['l']); return o; } if(q && q.p.type === 'part'){ for(i = 0; i < q.p.b; i++) o.push(['b', 'X', 1]); for(i = 0; i < q.p.l; i++) o.push(['l']); return o; } if(q && q.p.type !== 'build') return o;
      for(i = 0; i < S.st.b; i++) o.push(['b', 'X', 1]); for(i = 0; i < S.st.l; i++) o.push(['l']); return o; }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, ph = vw < 640; if(vw >= 1000){ scene.style.height = ''; return; }
      if(S.q){ scene.style.height = (S.q.p.type === 'build' ? (ph ? 420 : 520) : S.q.p.type === 'polar' && S.q.done ? (ph ? 460 : 480) : ph ? 300 : 400) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - 96), ph ? 440 : 520, ph ? 540 : 700) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      P = dark() ? DARK : LIGHT; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var V = view(), nar = W < 640, pad = nar ? 10 : 18, g = { W: W, H: H, nar: nar, pad: pad, V: V }, top = V.steps && !S.q ? (nar ? 62 : 30) : S.q ? 12 : nar ? 46 : 20, bot = V.steps ? (nar ? 74 : 84) : 14, x0 = 0, x1 = W;
      if(V.inset && (V.dip || !S.q)){ if(W < 700){ var ih = clamp(H * 0.34, 130, 200); g.in = [pad, H - ih - pad, W - 2 * pad, ih]; bot = ih + pad + 8; } else { var iw = clamp(W * 0.31, 210, 380); g.in = [W - iw - pad, pad + (V.field ? 54 : 0), iw, H - 2 * pad - (V.field ? 54 : 0)]; x1 = W - iw - pad; } }
      g.x = (x0 + x1) / 2; g.y = top + (H - top - bot) / 2; g.L = Math.min((H - top - bot) / 2.95, (x1 - x0) / 3.1, 210); g.top = top; G = g; bg = null; sync(); if(A.new){ A.new = false; groupsTo(true); } [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); if(tour.active()) tour.place(); paint();
    }
    function sync(){ // the buttons say what is set
      if(!G) return; var V = G.V, q = S.q, k; steps.hidden = !V.steps; bHide.hidden = !V.hide; bField.hidden = !V.field; if(V.steps){ ['b', 'l'].forEach(function(n){ var o = stp[n], v = S.st[n]; o.n.innerHTML = '<b>' + v + '</b> ' + (v === 1 ? o.one : o.many); o.m.disabled = !!(q && q.done) || !X.can(S.st.b - (n === 'b' ? 1 : 0), S.st.l - (n === 'l' ? 1 : 0)); o.p.disabled = !!(q && q.done) || !X.can(S.st.b + (n === 'b' ? 1 : 0), S.st.l + (n === 'l' ? 1 : 0)); }); }
      if(V.hide){ bHide.firstChild.textContent = S.st.hide ? 'Show lone pairs' : 'Hide lone pairs'; bHide.disabled = !S.st.l; bHide.style.right = G.pad - 2 + 'px'; bHide.style.top = (G.nar ? 50 : G.pad) + 'px'; } if(V.field){ bField.setAttribute('aria-pressed', String(!!S.st.field)); bField.style.right = G.pad - 2 + 'px'; bField.style.top = (G.nar ? 6 : G.pad - 4) + 'px'; }
      var B = !q && tab === 'polar' && baseOf(S.st.id), n = B && B.sw ? S.st.o.length : 0; while(swaps.children.length > n) swaps.lastChild.remove(); while(swaps.children.length < n) (function(i){ var b = el('button', 'msl-sw'); b.type = 'button'; b.addEventListener('click', function(){ swap(i); }); b.addEventListener('focus', function(){ paint(); }); swaps.appendChild(b); })(swaps.children.length); for(k = 0; k < n; k++) swaps.children[k].setAttribute('aria-label', 'Swap outer atom ' + (k + 1) + ', now ' + S.st.o[k]);
      [].forEach.call(picks.children, function(b){ b.setAttribute('aria-pressed', String(!q && tab === 'polar' && b.getAttribute('data-id') === S.st.id)); });
    }

    /* ================================================================ what moves */
    var A = { g: [], R: V0, spin: [0, 0, 0], sum: 1, rv: 0, field: 0, hide: 0, new: true, drag: null, t: 0, arcs: [], id: 0 }, raf = 0, last = 0, seen = true, rnd = M.rng(5);
    function alive(){ return A.g.filter(function(g){ return !g.dead; }); }
    function flatDirs(n){ return n === 2 ? [[-1, 0, 0], [1, 0, 0]] : n === 3 ? [[-1, 0, 0], [1, 0, 0], [0, 1, 0]] : n === 4 ? [[-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 0]] : Array.from({ length: n }, function(_, i){ var a = Math.PI / 2 + i * 2 * Math.PI / n; return [Math.cos(a), Math.sin(a), 0]; }); }
    function isFlat(){ var q = S.q; return !!q && !q.done && (q.p.type === 'shape' || q.p.type === 'polar'); }
    function groupsTo(fast){ // match what is set: groups fade out, new ones grow in, all get a place
      var want = setNow(), L = alive(), b = want.filter(function(x){ return x[0] === 'b'; }), l = want.length - b.length, k, have; if(fast){ A.g = []; L = []; }
      ['b', 'l'].forEach(function(t){ have = L.filter(function(g){ return g.k === t; }); var n = t === 'b' ? b.length : l; for(k = have.length - 1; k >= n; k--) have[k].dead = true; for(k = have.length; k < n; k++){ var v = fresh(); A.g.push({ id: ++A.id, k: t, i: k, el: 'X', ord: 1, v: v, w: [0, 0, 0], s: fast ? 1 : 0, pop: 1, to: v }); } });
      alive().forEach(function(g){ if(g.k === 'b'){ g.el = b[g.i][1]; g.ord = b[g.i][2]; } });
      if(isFlat()){ var F = flatDirs(want.length); alive().forEach(function(g, i){ g.v = g.to = F[g.k === 'b' ? g.i : b.length + g.i].slice(); }); A.R = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; A.arcs = []; return; }
      place(fast); if(fast) alive().forEach(function(g){ g.v = g.to.slice(); }); pickArcs(); if(K.reduced() && !fast) still();
    }
    function fresh(){ var L = alive(), best = null, bd = -1; for(var i = 0; i < 40; i++){ var a = unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), d = 9; L.forEach(function(g){ d = Math.min(d, 1 - dot(a, g.v)); }); d = Math.min(d, 0.75) + rnd() * 0.05; if(d > bd){ bd = d; best = a; } } return best; }
    function place(fast){ // the arrangement, turned so that every group has the shortest way
      var L = alive(), B = L.filter(function(g){ return g.k === 'b'; }).sort(function(p, q){ return p.i - q.i; }), O = L.filter(function(g){ return g.k === 'l'; }).sort(function(p, q){ return p.i - q.i; }), D = X.dirs(B.length, O.length), i; if(!D) return;
      if(fast || !B.length || S.q && S.q.p.type === 'polar' || !S.q && tab === 'polar'){ var F = L.length && !fast ? fitTurn(B.concat(O).map(function(g, k){ return D[k]; }), B.concat(O).map(function(g){ return g.v; })).R : [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; B.concat(O).forEach(function(g, k){ g.to = mul(F, D[k]); }); return; }
      var pb = perms(B.map(function(_, k){ return k; })), pl2 = perms(O.map(function(_, k){ return k; })), best = null; if(pb.length > 120){ var step = Math.ceil(pb.length / 120); pb = pb.filter(function(_, k){ return k % step === 0; }); } var cur = B.concat(O).map(function(g){ return g.v; });
      pb.forEach(function(p){ pl2.forEach(function(q){ var T2 = p.map(function(k){ return D[k]; }).concat(q.map(function(k){ return D[B.length + k]; })), f = fitTurn(T2, cur); if(!best || f.s > best.s) best = { s: f.s, R: f.R, T: T2 }; }); }); for(i = 0; i < cur.length; i++) B.concat(O)[i].to = mul(best.R, best.T[i]);
    }
    function pickArcs(){ // one arc for each kind of angle between neighbors, where it faces the reader best
      var B = alive().filter(function(g){ return g.k === 'b'; }), L = [], R = A.R; for(var i = 0; i < B.length; i++) for(var j = 0; j < i; j++){ var a = X.angle(B[i].to, B[j].to); L.push({ a: B[i], b: B[j], v: a, f: Math.abs(cross(mul(R, B[i].to), mul(R, B[j].to))[2]) / Math.max(0.05, Math.sin(a * Math.PI / 180)) }); } L.sort(function(p, q){ return p.v - q.v; }); A.arcs = []; if(!L.length) return; var mn = L[0].v, kinds = [L.filter(function(x){ return x.v < mn + 6; })]; var mid = L.filter(function(x){ return x.v > mn + 8 && x.v < 130; }); if(mid.length) kinds.push(mid); var used = null; A.arcs = kinds.map(function(k, n){ k.forEach(function(x){ var u = mul(R, x.a.to), v = mul(R, x.b.to), m = x.v > 176 ? [0, 1, 0] : unit([u[0] + v[0], u[1] + v[1], u[2] + v[2]]), q = [m[0] * (n ? 0.82 : 0.7), m[1] * (n ? 0.82 : 0.7)], d = used ? Math.hypot(q[0] - used[0], q[1] - used[1]) * 0.7 : 9; B.forEach(function(g){ var w = mul(R, g.to), t = clamp((q[0] * w[0] + q[1] * w[1]) / Math.max(0.01, w[0] * w[0] + w[1] * w[1]), 0, 1); d = Math.min(d, Math.hypot(q[0] - w[0] * t, q[1] - w[1] * t)); }); x.q = q; x.c = d; x.g = x.f + 3 * Math.min(d, 0.35); }); k.sort(function(p, q){ return q.g - p.g; }); if(n && k[0].c < 0.15) return null; used = k[0].q; return k[0]; }).filter(Boolean);
    }
    function off(){ var m = 0; alive().forEach(function(g){ m = Math.max(m, X.angle(g.v, g.to), (1 - g.s) * 20); }); return m; }
    function settled(){ return off() < 0.6 && !A.drag && A.g.every(function(g){ return !g.dead; }) && A.sum === 1 && (!S.q || A.rv === (S.q.done ? 1 : 0)); }
    function near(){ return off() < 7; }
    function still(){ if(A.g.length){ A.g = alive(); A.g.forEach(function(g){ g.v = g.to.slice(); g.w = [0, 0, 0]; g.s = 1; g.pop = 1; }); } A.sum = 1; A.rv = S.q && S.q.done ? 1 : 0; A.field = !S.q && S.st.field ? 1 : 0; A.hide = S.st && S.st.hide ? 1 : 0; if(A.field){ var d = X.dipoles(mol()); if(d.polar){ var F = netDir(), c = cross(F, [1, 0, 0]), an = Math.acos(clamp(F[0], -1, 1)); if(an > 0.01) A.R = ortho(mm(rot(Math.abs(an - Math.PI) < 0.01 ? [0, 0, 1] : c, an), A.R)); } } pickArcs(); paint(); }
    function fade(){ if(cv.animate) cv.animate([{ opacity: 0.35 }, { opacity: 1 }], 220); }
    function netVec(){ var c = centerEl(), n = [0, 0, 0]; alive().forEach(function(g){ if(g.k !== 'b') return; var d = (X.EN[g.el] || 0) - (X.EN[c] || 0); g.v.forEach(function(x, k){ n[k] += x * d; }); }); return n; }
    function netDir(){ return mul(A.R, unit(netVec())); }
    function run(){ if(K.reduced()){ if(!A.drag) still(); else paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.04, (t - last) / 1000) : 0.016, was = settled(), wasN = near(); last = t; A.t += dt; var L = alive(), D = A.drag && A.drag.g;
      A.g.forEach(function(g){ g.s = clamp(g.s + (g.dead ? -1 : 1) * dt * 3.2, 0, 1); g.pop = Math.min(1, g.pop + dt * 3); }); A.g = A.g.filter(function(g){ return !g.dead || g.s > 0; });
      if(!isFlat()) for(var n = 0; n < 2; n++) L.forEach(function(g){ if(g === D) return; var h = dt / 2, f = [0, 0, 0], k; for(k = 0; k < 3; k++) f[k] = (g.to[k] - g.v[k]) * 60; if(D){ var d = [g.v[0] - D.v[0], g.v[1] - D.v[1], g.v[2] - D.v[2]], q = Math.max(0.35, Math.sqrt(dot(d, d))), p = 26 * (D.k === 'l' ? 1.5 : 1) / Math.pow(q, 5); for(k = 0; k < 3; k++) f[k] += d[k] * p; } // a pulled group pushes the others
          for(k = 0; k < 3; k++) g.w[k] = (g.w[k] + f[k] * h) * Math.exp(-7 * h); var r = dot(g.w, g.v); for(k = 0; k < 3; k++) g.w[k] -= r * g.v[k]; g.v = unit([g.v[0] + g.w[0] * h, g.v[1] + g.w[1] * h, g.v[2] + g.w[2] * h]); });
      A.rv = clamp(A.rv + (S.q && S.q.done ? 1 : -1) * dt * 1.7, 0, 1); A.hide = clamp(A.hide + (S.st && S.st.hide ? 1 : -1) * dt * 3.5, 0, 1); var fo = !S.q && tab === 'polar' && S.st.field; A.field = clamp(A.field + (fo ? 1 : -1) * dt * 2.5, 0, 1); if(near()) A.sum = Math.min(1, A.sum + dt / 1.5);
      if(fo && !(A.drag && !D)){ var N = netVec(), m = Math.sqrt(dot(N, N)); if(m > 0.02){ var u = mul(A.R, [N[0] / m, N[1] / m, N[2] / m]), tq = cross(u, [1, 0, 0]); if(u[0] < -0.98) tq = [0, 0, 0.3]; for(var a = 0; a < 3; a++) A.spin[a] = (A.spin[a] + tq[a] * 11 * dt) ; } }
      var sp = Math.sqrt(dot(A.spin, A.spin)); if(sp > 1e-4){ if(!(A.drag && !D)) A.R = ortho(mm(rot(A.spin, sp * dt), A.R)); var kd = Math.exp(-2.6 * dt); A.spin = A.spin.map(function(x){ return x * kd; }); if(sp < 0.02 && !fo) { A.spin = [0, 0, 0]; pickArcs(); } }
      if(was !== settled() || wasN !== near()) words(); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ---- pull a group, or turn the model */
    function sway(){ return K.reduced() || isFlat() || A.drag ? A.R : mm(rot([0, 1, 0], 0.13 * Math.sin(A.t * 0.7)), A.R); }
    function proj(v, r){ var z = v[2] * r, f = 1 / (1 - z / G.L * 0.11); return [G.x + v[0] * r * f, G.y - v[1] * r * f, z, f]; }
    function hit(x, y){ var best = null, bz = -1e9; if(!G.V.model || isFlat()) return null; var R = sway(); alive().forEach(function(g){ if(g.k === 'l' && A.hide > 0.5) return; var p = proj(mul(R, g.v), g.k === 'b' ? G.L : G.L * 0.66), r = g.k === 'b' ? look(g.el)[3] * G.L * 0.31 : G.L * 0.3; if(Math.hypot(x - p[0], y - p[1]) < Math.max(r * p[3], 20) && p[2] > bz){ bz = p[2]; best = g; } }); return best; }
    function pt(e){ var r = scene.getBoundingClientRect(), k = r.width / G.W || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    cv.addEventListener('pointerdown', function(e){ if(!G || !G.V.model || isFlat() || e.button > 0) return; var p = pt(e), g = hit(p[0], p[1]), z = g && mul(A.R, g.v)[2]; A.R = sway(); A.t = 0; A.drag = { g: g && (kind() === 'build') ? g : null, tap: g, p: p, q: p, z: z < -0.15 ? -1 : 1, moved: 0 }; A.spin = [0, 0, 0]; try{ cv.setPointerCapture(e.pointerId); }catch(x){} run(); });
    cv.addEventListener('pointermove', function(e){
      if(!G) return; var p = pt(e), d = A.drag; if(!d){ var h = hit(p[0], p[1]); cv.style.cursor = h && kind() === 'build' ? 'grab' : h && h.k === 'b' && !S.q && tab === 'polar' && baseOf(S.st.id).sw ? 'pointer' : G.V.model && !isFlat() ? 'move' : ''; return; } var dx = p[0] - d.q[0], dy = p[1] - d.q[1]; d.moved += Math.abs(dx) + Math.abs(dy); d.q = p; if(d.moved < 5) return; hideCues(true);
      if(d.g){ var r = G.L * (d.g.k === 'b' ? 1 : 0.66), x = (p[0] - G.x) / r, y = -(p[1] - G.y) / r, m = Math.hypot(x, y); if(m > 0.999){ x /= m / 0.999; y /= m / 0.999; } d.g.v = unit(back(A.R, [x, y, d.z * Math.sqrt(Math.max(0, 1 - x * x - y * y))])); d.g.w = [0, 0, 0]; tour.did('pull'); } else { var a = Math.hypot(dx, dy) / G.L * 0.9; if(a){ A.R = ortho(mm(rot([dy, dx, 0], a), A.R)); A.spin = [dy, dx, 0].map(function(v){ return v / G.L * 14; }); } } run(); if(K.reduced()) paint();
    });
    function up(){ var d = A.drag; if(!d) return; A.drag = null; if(d.moved < 5){ if(d.tap && d.tap.k === 'b' && !S.q && tab === 'polar') swap(d.tap.i); return; } if(d.g){ place(false); } pickArcs(); words(); run(); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('keydown', function(e){ var k = { ArrowLeft: [0, -1, 0], ArrowRight: [0, 1, 0], ArrowUp: [-1, 0, 0], ArrowDown: [1, 0, 0] }[e.key]; if(!k || !G || !G.V.model || isFlat()) return; e.preventDefault(); A.R = ortho(mm(rot(k, 0.2), A.R)); pickArcs(); paint(); run(); });

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo){ c.lineWidth = 4.5; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function wid(c, t, sz, w){ c.font = (w || 900) + ' ' + sz + 'px ' + font; return c.measureText(t).width; }
    function drawBg(){ var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, g; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); g = c.createRadialGradient(G.x, G.y * 0.8, 10, G.x, G.y, Math.max(W, H) * 0.8); g.addColorStop(0, P.r0); g.addColorStop(1, P.r1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if(G.in){ var n = G.in; c.save(); c.shadowColor = 'rgba(8,24,40,.25)'; c.shadowBlur = 12; c.shadowOffsetY = 4; rr(c, n[0], n[1], n[2], n[3], G.nar ? 12 : 18); c.fillStyle = P.panel; c.fill(); c.restore(); c.lineWidth = 1.5; c.strokeStyle = P.line; c.stroke(); txt(c, n[0] + 12, n[1] + (G.nar ? 15 : 20), 'The arrows, tip to tail', { al: 'left', s: G.nar ? 13 : 15, w: 900, fg: P.dip }); } return v; }
    function sphere(c, x, y, r, e, a, letter){ var q = look(e), g = c.createRadialGradient(x - r * 0.36, y - r * 0.4, r * 0.08, x, y, r * 1.02); g.addColorStop(0, q[0]); g.addColorStop(0.55, q[1]); g.addColorStop(1, q[2]); c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); if(letter && r > 7) txt(c, x, y + 0.5, letter, { s: Math.max(11, r * 0.95), w: 900, fg: q[4] }); c.globalAlpha = 1; }
    function stick(c, p, q, ord, w, a){ var dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, k; c.globalAlpha = a; c.lineCap = 'round'; for(k = 0; k < ord; k++){ var o = (k - (ord - 1) / 2) * w * 1.25, ww = ord > 1 ? w * 0.72 : w; [[P.bond, ww, 0], [P.bond2, ww * 0.42, -ww * 0.16]].forEach(function(s2){ c.beginPath(); c.moveTo(p[0] + nx * (o + s2[2]), p[1] + ny * (o + s2[2])); c.lineTo(q[0] + nx * (o + s2[2]), q[1] + ny * (o + s2[2])); c.lineWidth = s2[1]; c.strokeStyle = s2[0]; c.stroke(); }); } c.globalAlpha = 1; }
    function lobe(c, x0, y0, v, L, a){ var f = Math.sqrt(Math.max(0, 1 - v[2] * v[2])), an = Math.atan2(-v[1], v[0]), cxx = x0 + v[0] * L * 0.62, cyy = y0 - v[1] * L * 0.62, la = L * mix(0.3, 0.42, f), lb = L * 0.3 * (1 + v[2] * 0.1); c.save(); c.globalAlpha = a; c.translate(cxx, cyy); c.rotate(an); var g = c.createRadialGradient(la * 0.1, -lb * 0.3, lb * 0.1, 0, 0, la * 1.05); g.addColorStop(0, 'rgba(255,240,170,.96)'); g.addColorStop(0.6, 'rgba(255,196,64,.84)'); g.addColorStop(1, 'rgba(214,132,0,.72)'); c.beginPath(); c.moveTo(-la * 1.25 * Math.max(f, 0.35), 0); c.bezierCurveTo(-la * 0.4, -lb * 1.25, la, -lb * 1.2, la, 0); c.bezierCurveTo(la, lb * 1.2, -la * 0.4, lb * 1.25, -la * 1.25 * Math.max(f, 0.35), 0); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(160,95,0,.7)'; c.stroke(); c.fillStyle = '#5A3300'; var r = Math.max(2.2, L * 0.035); [-1, 1].forEach(function(k){ c.beginPath(); c.arc(la * 0.25, k * lb * 0.36, r, 0, 7); c.fill(); }); c.restore(); }
    /* one ball model: gs groups with their directions already turned */
    function model(c, x, y, L, cen, gs, a, letter){
      var it = [{ z: 0, f: function(){ sphere(c, x, y, L * 0.3 * look(cen)[3], cen, a, letter ? cen : ''); } }]; gs.forEach(function(g){ var v = g.d, sc = ease(g.s), pr = 1 / (1 - v[2] * 0.11); if(g.k === 'b'){ var r = L * sc, q = [x + v[0] * r * pr, y - v[1] * r * pr], pop = 1 + 0.25 * Math.sin(Math.PI * (g.pop == null ? 1 : g.pop)); it.push({ z: v[2] * 0.5, f: function(){ var o = 0.24 * look(cen)[3], e = Math.max(o, sc * (1 - 0.25 * look(g.el)[3])) * pr; stick(c, [x + v[0] * L * o, y - v[1] * L * o], [x + v[0] * L * e, y - v[1] * L * e], g.ord || 1, L * 0.11, a * sc); } }); it.push({ z: v[2], f: function(){ sphere(c, q[0], q[1], L * 0.31 * look(g.el)[3] * pr * (0.5 + 0.5 * sc) * pop, g.el, a * sc, letter ? g.el : ''); } }); } else it.push({ z: v[2] * 0.62, f: function(){ lobe(c, x, y, v, L * sc, a * sc * (g.h == null ? 1 : g.h)); } }); }); it.sort(function(p, q){ return p.z - q.z; }).forEach(function(q){ q.f(); });
    }
    function arrow(c, x0, y0, x1, y1, col, w, tail, a){ var dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if(l < 2) return; var ux = dx / l, uy = dy / l, h = Math.min(w * 3.1, l * 0.6); c.globalAlpha = a == null ? 1 : a; c.lineCap = 'butt'; [[P.halo, w + 3.5], [col, w]].forEach(function(s2, i){ c.strokeStyle = c.fillStyle = s2[0]; c.lineWidth = s2[1]; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - ux * h * 0.8, y1 - uy * h * 0.8); if(tail && l > w * 4){ var tx = x0 + ux * w * 1.6, ty = y0 + uy * w * 1.6; c.moveTo(tx - uy * w * 1.7, ty + ux * w * 1.7); c.lineTo(tx + uy * w * 1.7, ty - ux * w * 1.7); } c.stroke(); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - ux * h - uy * h * 0.55, y1 - uy * h + ux * h * 0.55); c.lineTo(x1 - ux * h + uy * h * 0.55, y1 - uy * h - ux * h * 0.55); c.closePath(); if(i) c.fill(); else { c.lineWidth = 3.5; c.lineJoin = 'round'; c.stroke(); } }); c.globalAlpha = 1; }
    function arcs(c, R, a){ if(a <= 0) return; A.arcs.forEach(function(q, n){ if(q.a.dead || q.b.dead) return; var u = mul(R, q.a.v), v = mul(R, q.b.v), an = X.angle(q.a.v, q.b.v), th = an * Math.PI / 180, r = G.L * (n ? 0.62 : 0.5), i, p, md; if(an > 176){ var e = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; e = unit(cross(cross(u, e), u)); md = e; } else md = unit([u[0] + v[0], u[1] + v[1], u[2] + v[2]]); for(var ps = 0; ps < 2; ps++){ c.beginPath(); for(i = 0; i <= 24; i++){ var t = i / 24, w; if(an > 176){ var al = Math.PI * t; w = [0, 1, 2].map(function(k){ return u[k] * Math.cos(al) + md[k] * Math.sin(al); }); } else { var s0 = Math.sin((1 - t) * th) / Math.sin(th), s1 = Math.sin(t * th) / Math.sin(th); w = [0, 1, 2].map(function(k){ return u[k] * s0 + v[k] * s1; }); } p = proj(w, r); if(i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.globalAlpha = a; c.lineWidth = ps ? 2.4 : 6; c.strokeStyle = ps ? P.s : P.halo; c.stroke(); } p = proj(md, r + G.L * 0.2); var lp = alive().filter(function(g){ return g.k === 'l'; }).length, tot = alive().length, tx = near() && !A.drag ? String(+an.toFixed(1)) : String(Math.round(an)); if(S.q && lp && !(lp === 3 || tot === 6 && lp === 2)) tx = 'less than ' + (tot === 3 ? 120 : tot === 4 ? 109.5 : an > 95 ? 120 : 90); txt(c, p[0], p[1], tx + '°', { s: G.nar ? 15 : 19, w: 900, fg: P.s, halo: true }); c.globalAlpha = 1; }); }
    function flat(c, x, y, L, sp, gs, a, pairs){ // the drawing as it stands in a notebook: letters, lines and dots, all angles wrong
      c.save(); c.globalAlpha = a; c.strokeStyle = '#1C2733'; var sz = clamp(L * 0.3, 13, 34); gs.forEach(function(g){ var v = g.d, k; if(g.k === 'b'){ var x0 = x + v[0] * L * 0.26, y0 = y - v[1] * L * 0.26, x1 = x + v[0] * L * 0.74, y1 = y - v[1] * L * 0.74; for(k = 0; k < g.ord; k++){ var o = (k - (g.ord - 1) / 2) * Math.max(5, L * 0.07); c.lineWidth = Math.max(2, L * 0.025); c.beginPath(); c.moveTo(x0 - v[1] * o, y0 - v[0] * o); c.lineTo(x1 - v[1] * o, y1 - v[0] * o); c.stroke(); } c.fillStyle = '#1C2733'; txt(c, x + v[0] * L, y - v[1] * L, g.el, { s: sz, w: 900, fg: '#1C2733' }); } else if(pairs){ c.fillStyle = '#B06A00'; [-1, 1].forEach(function(m){ c.beginPath(); c.arc(x + v[0] * L * 0.3 - v[1] * m * L * 0.08, y - v[1] * L * 0.3 - v[0] * m * L * 0.08, Math.max(2.4, L * 0.03), 0, 7); c.fill(); }); } }); txt(c, x, y, sp.c, { s: sz, w: 900, fg: '#1C2733' }); c.restore(); }
    function paper(c, x, y, w, h, a){ c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(8,24,40,.25)'; c.shadowBlur = 10; c.shadowOffsetY = 3; rr(c, x, y, w, h, 12); c.fillStyle = P.paper; c.fill(); c.restore(); }
    function chargeText(q){ return q ? (Math.abs(q) > 1 ? '⁰¹²³⁴'.charAt(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻') : ''; }
    function dipole(c, R, a){ // an arrow beside every bond, the sum through the middle, and the same arrows tip to tail in the panel
      var cen = centerEl(), B = alive().filter(function(g){ return g.k === 'b'; }).sort(function(p, q){ return p.i - q.i; }), n = G.in, k = G.L * 0.5, w = G.nar ? 3.4 : 5, sum = [0, 0, 0], ch = [], u = A.sum, i; if(!B.length) return;
      B.forEach(function(g){ var d = X.EN[g.el] - X.EN[cen], v = mul(R, g.v), from = sum.slice(); sum = sum.map(function(x, j){ return x + v[j] * d; }); ch.push({ g: g, d: d, v: v, from: from, to: sum.slice() }); });
      ch.forEach(function(q){ var l = Math.abs(q.d) * k * 0.62, mid = 0.56, sx = q.v[0], sy = -q.v[1], h = Math.hypot(sx, sy) || 1, sd = G.L * 0.17, ox = -sy / h * sd * Math.min(1, h * 2), oy = sx / h * sd * Math.min(1, h * 2), m = [G.x + sx * G.L * mid + ox, G.y + sy * G.L * mid + oy], s2 = q.d < 0 ? -1 : 1; q.b0 = [m[0] - sx * l / 2 * s2, m[1] - sy * l / 2 * s2]; q.b1 = [m[0] + sx * l / 2 * s2, m[1] + sy * l / 2 * s2]; arrow(c, q.b0[0], q.b0[1], q.b1[0], q.b1[1], P.dip, w, true, a); });
      var net = Math.sqrt(dot(sum, sum)), polar = net >= 0.05, done = u >= 1; if(polar && done && a > 0.5){ var e = [sum[0] / net, -sum[1] / net], nl = clamp(net * k * 0.75, G.L * 0.4, G.L * 1.25), f = Math.hypot(e[0], e[1]), ax = [G.x - e[0] * nl * 0.5, G.y - e[1] * nl * 0.5], bx = [G.x + e[0] * nl * 0.5, G.y + e[1] * nl * 0.5]; if(f > 0.12){ arrow(c, ax[0], ax[1], bx[0], bx[1], P.net, w * 1.9, true, 0.92); var ds = { s: G.nar ? 15 : 19, w: 900, fg: P.net, halo: true }, dd = G.nar ? 13 : 17; txt(c, bx[0] + e[0] / f * dd, bx[1] + e[1] / f * dd, 'δ−', ds); txt(c, ax[0] - e[0] / f * dd, ax[1] - e[1] / f * dd, 'δ+', ds); } }
      if(!n || a < 0.5) return; var th = G.nar ? 26 : 34, fo = G.W < 700 ? 6 : 60, ex = [0, 0, 0, 0]; ch.forEach(function(q){ ex[0] = Math.min(ex[0], q.to[0]); ex[1] = Math.max(ex[1], q.to[0]); ex[2] = Math.min(ex[2], -q.to[1]); ex[3] = Math.max(ex[3], -q.to[1]); }); var most = Math.max.apply(null, ch.map(function(q){ return Math.abs(q.d); })), wide = W2(), kk = Math.min((wide - 50) / Math.max(ex[1] - ex[0], most * 2.1), (n[3] - th - fo - (G.nar ? 18 : 26)) / Math.max(ex[3] - ex[2], most * 1.7), G.L * 1.15), px = n[0] + wide / 2 - kk * (ex[0] + ex[1]) / 2, py = n[1] + th + (n[3] - th - fo) / 2 - kk * (ex[2] + ex[3]) / 2; function W2(){ return G.W < 700 ? n[2] * 0.6 : n[2]; }
      ch.forEach(function(q, j){ var t = ease(clamp(u * (ch.length + 1.4) - j, 0, 1.4) / 1.4), p0 = [px + q.from[0] * kk, py - q.from[1] * kk], p1 = [px + q.to[0] * kk, py - q.to[1] * kk]; if(q.d < 0){ var z = q.b0; void z; } if(t > 0) arrow(c, mix(q.b0[0], p0[0], t), mix(q.b0[1], p0[1], t), mix(q.b1[0], p1[0], t), mix(q.b1[1], p1[1], t), P.dip, w * 0.85, true, 1); }); c.beginPath(); c.arc(px, py, G.nar ? 4.5 : 6, 0, 7); c.fillStyle = P.lab; c.fill();
      if(done){ if(polar) arrow(c, px, py, px + sum[0] * kk, py - sum[1] * kk, P.net, w * 1.5, false, 0.95); var bx2 = G.W < 700 ? n[0] + n[2] * 0.8 : n[0] + n[2] / 2, by = G.W < 700 ? n[1] + n[3] * 0.42 : n[1] + n[3] - 40, F = X.formula(cen, B.map(function(g){ return g.el; })), db = !S.q ? X.DEBYE[F] : X.DEBYE[S.q.p.s], sz = G.nar ? 16 : 20; txt(c, bx2, by, polar ? 'Sum: polar' : 'Sum: zero', { s: sz, w: 900, fg: polar ? P.net : P.mute }); txt(c, bx2, by + sz * 1.25, db != null ? (db ? 'measured ' + db.toFixed(2) + ' D' : 'measured 0 D') : polar ? 'the arrows do not close' : 'back at the start', { s: G.nar ? 12.5 : 14, w: 700, fg: P.mute }); }
    }
    function plates(c){ var a = A.field; if(a <= 0) return; var x1 = G.in && G.W >= 700 ? G.in[0] - 14 : G.W, y0 = G.top + 4, y1 = G.in && G.W < 700 ? G.in[1] - 12 : G.H - 16, w = G.nar ? 13 : 18, i, n = G.nar ? 5 : 7; c.globalAlpha = a; [[G.pad - 4, '#3F6FD1', '−'], [x1 - w - (G.in && G.W >= 700 ? 2 : G.pad - 4), '#C8413A', '+']].forEach(function(p){ var g = c.createLinearGradient(p[0], 0, p[0] + w, 0); g.addColorStop(0, p[1]); g.addColorStop(0.5, '#DDE5EE'); g.addColorStop(1, p[1]); rr(c, p[0], y0, w, y1 - y0, 5); c.fillStyle = g; c.fill(); for(i = 0; i < n; i++) txt(c, p[0] + w / 2, y0 + (y1 - y0) * (i + 0.5) / n, p[2], { s: G.nar ? 15 : 19, w: 900, fg: '#0B1B33' }); }); c.globalAlpha = 1; }
    function names(c){ // the two names, side by side: groups in amber, atoms in blue
      var b = S.st.b, l = S.st.l, ok = near() && !A.drag, x = G.pad + 2, sz = G.nar ? 14 : 18, y = G.nar ? 20 : G.pad + 12, dy = G.nar ? 20 : 27; txt(c, x, y, 'Atoms: ' + (ok ? X.shape(b, l) : 'moving apart'), { al: 'left', s: sz + 1, w: 900, fg: P.s, halo: true }); txt(c, x, y + dy, 'Electron groups: ' + (ok ? X.GROUPS[b + l] : '...'), { al: 'left', s: sz - 1, w: 800, fg: P.g, halo: true }); if(ok) txt(c, x, y + dy * 2, 'like ' + X.EX[b + '+' + l], { al: 'left', s: sz - 1.5, w: 700, fg: P.mute, halo: true });
    }
    function many(c){ // three or four molecules side by side
      var q = S.q.p, L = q.L, n = L.length, cols = G.nar || n === 4 ? 2 : 3, rows = Math.ceil(n / cols), gp = G.nar ? 8 : 14, w = (G.W - 2 * G.pad - gp * (cols - 1)) / cols, h = (G.H - 2 * G.pad - gp * (rows - 1)) / rows, a = A.rv; L.forEach(function(id, i){ var sp = X.spec(id), x = G.pad + (i % cols) * (w + gp), y = G.pad + Math.floor(i / cols) * (h + gp), best = id === q.answer, nm = sp.u, lh = G.nar ? 20 : 28, R = Math.min(w, h - lh) / 3.1, xm = x + w / 2, ym = y + (h - lh) / 2 + 2, D = X.dirs(sp.o.length, sp.l), F = flatDirs(sp.o.length).concat(Array.from({ length: sp.l }, function(){ return [0, 0, 0]; })), gs = function(V, tr){ return sp.o.map(function(e, k){ return { k: 'b', el: e[0], ord: e[1], s: 1, d: tr ? mul(tr, V[k]) : V[k] }; }).concat(Array.from({ length: sp.l }, function(_, k){ return { k: 'l', s: 1, d: tr ? mul(tr, V[sp.o.length + k]) : V[sp.o.length + k] }; })); }; if(a < 1) paper(c, x, y, w, h, 1 - a); if(a > 0){ c.globalAlpha = a; rr(c, x, y, w, h, 12); c.fillStyle = P.panel; c.fill(); c.lineWidth = best ? 3.5 : 1.3; c.strokeStyle = best ? P.net : P.line; c.stroke(); c.globalAlpha = 1; } if(a < 1) flat(c, xm, ym, R * 1.05, sp, gs(F), 1 - a, false); if(a > 0){ var tr = mm(rot([0, 1, 0], K.reduced() ? 0 : 0.25 * Math.sin(A.t * 0.8 + i)), V0); model(c, xm, ym, R, sp.c, gs(D, tr), a, R > 30); }
        txt(c, xm, y + h - lh / 2, nm + (a > 0.6 ? q.type === 'angle' ? ': ' + X.ANG.filter(function(z){ return z[1].indexOf(id) >= 0; })[0][0] + '°' : X.POLAR.indexOf(id) >= 0 ? ': polar' : ': not polar' : ''), { s: G.nar ? 14 : 17, w: 900, fg: a > 0.6 ? best ? P.net : P.lab : '#1C2733' }); }); }
    function paint(){
      if(!G) return; if(!bg) bg = drawBg(); var c = cx, V = G.V, q = S.q; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); if(V.many){ many(c); return; }
      var R = sway(), cen = centerEl(), gs = A.g.map(function(g){ return { k: g.k, el: g.el, ord: g.ord, s: g.s, pop: g.pop, h: 1 - A.hide, d: mul(R, g.v) }; }), fl = q && (q.p.type === 'shape' || q.p.type === 'polar'), a = fl ? A.rv : q && q.p.type === 'part' ? A.rv : 1, letters = !(!q && tab === 'build') || true;
      if(fl && a < 1){ var sp = X.spec(q.p.s), pw = Math.min(G.W - 2 * G.pad, 560), ph = G.H - 2 * G.pad; paper(c, G.W / 2 - pw / 2, G.pad, pw, ph, 1 - a); if(!q.done) flat(c, G.W / 2, G.H / 2, Math.min(ph / 2.7, 150), sp, gs, 1, !q.p.hide); else flat(c, G.x, G.y, G.L, sp, gs, 1 - a, true); if(sp.q) txt(c, G.W / 2 + pw / 2 - 26, G.pad + 26, chargeText(sp.q), { s: 24, w: 900, fg: '#1C2733' }); if(q.p.hide && sp.l === sp.l && !q.done) txt(c, G.W / 2, G.H - G.pad - 14, 'lone pairs not drawn', { s: 13, w: 700, fg: '#5B6470' }); }
      if(q && q.p.type === 'part' && a < 1){ txt(c, G.x, G.y - 8, X.uni(q.p.mol.split('/')[0]).replace(/^./, function(x){ return x.toUpperCase(); }), { s: G.nar ? 24 : 32, w: 900, fg: P.lab }); txt(c, G.x, G.y + (G.nar ? 22 : 30), q.p.mol.split('/')[1].replace(/<sub>(\d)<\/sub>/g, function(_, d){ return '₀₁₂₃₄₅₆₇₈₉'.charAt(+d); }), { s: G.nar ? 14 : 18, w: 700, fg: P.mute }); }
      if(a > 0 && V.model){ c.globalAlpha = a; c.beginPath(); c.ellipse(G.x, G.y + G.L * 1.36, G.L * 0.95, G.L * 0.1, 0, 0, 7); c.fillStyle = P.floor; c.fill(); c.globalAlpha = 1; if(!q && tab === 'polar') plates(c); model(c, G.x, G.y, G.L, cen, gs, a, letters); if(V.dip) dipole(c, R, a); else if(!q || q.p.type !== 'build' || q.done) arcs(c, R, q ? (A.rv - 0.6) / 0.4 : 1); if(!q && tab === 'build') names(c); if(!q && tab === 'polar') txt(c, G.pad + (G.nar ? 14 : 26), G.nar ? 22 : G.pad + 12, X.uni(X.formula(cen, S.st.o)), { al: 'left', s: G.nar ? 21 : 28, w: 900, halo: true }); }
      if(q && q.done && a > 0.6 && V.model) txt(c, G.pad + 2, G.nar ? 20 : 28, X.cap(X.shape(alive().filter(function(g){ return g.k === 'b'; }).length, alive().filter(function(g){ return g.k === 'l'; }).length)), { al: 'left', s: G.nar ? 17 : 22, w: 900, fg: P.s, halo: true });
      var fk = [].indexOf.call(swaps.children, document.activeElement); alive().forEach(function(g){ if(g.k !== 'b' || !swaps.children[g.i]) return; var p = proj(mul(R, g.v), G.L), r = look(g.el)[3] * G.L * 0.31 * p[3], b = swaps.children[g.i]; b.style.left = p[0] - r + 'px'; b.style.top = p[1] - r + 'px'; b.style.width = b.style.height = 2 * r + 'px'; void fk; });
    }

    /* ---- words */
    function words(){
      if(!G || !S.st) return; var q = S.q, L = '', k = kind(); if(!q){ var ok = near(), pr = k === 'build' ? X.chainBuild(S.st.b, S.st.l) : X.chainPolar(mol()); if(!ok) pr[pr.length - 1] = { t: 'moving apart', role: 'off' }; else if(k === 'polar' && A.sum < 1) pr[pr.length - 1] = { t: 'adding the arrows', role: 'off' }; cause.set(pr); if(settled()) say(cause.text()); }
      if(k === 'build') L = 'A central atom with ' + X.pl(S.st.b, 'atom') + ' and ' + X.pl(S.st.l, 'lone pair') + '. ' + (q && !q.done ? '' : 'The electron groups are ' + X.GROUPS[S.st.b + S.st.l] + ', the atoms ' + X.shape(S.st.b, S.st.l) + ', angles ' + X.angleWord(S.st.b, S.st.l) + '.') + ' Arrow keys turn the model.'; else if(!q) L = X.formula(mol().c, S.st.o) + ', ' + X.shape(S.st.o.length, mol().l) + '. ' + cause.text() + (S.st.field ? ' In the electric field it ' + (X.dipoles(mol()).polar ? 'turns until its negative end faces the positive plate.' : 'does not turn.') : '') + ' Arrow keys turn the model.';
      else { var p = q.p; if(p.type === 'shape' || p.type === 'polar'){ var sp = X.spec(p.s); L = q.done ? 'A model of ' + sp.name + ': ' + X.shape(sp.o.length, sp.l) + '.' : 'A flat drawing of ' + sp.name + ': ' + sp.c + ' in the middle, bonded to ' + sp.o.map(function(e){ return e[0] + (e[1] > 1 ? ' by a ' + (e[1] === 2 ? 'double' : 'triple') + ' bond' : ''); }).join(', ') + '. ' + (p.hide ? 'Lone pairs are not drawn.' : X.pl(sp.l, 'lone pair') + ' on ' + sp.c + '.'); } else if(p.type === 'part') L = q.done ? 'A model of the atom: ' + X.shape(p.b, p.l) + '.' : 'The molecule ' + p.mol.split('/')[0] + '.'; else L = 'Drawings of ' + p.L.map(function(id){ return X.spec(id).name; }).join(', ') + '.'; }
      cv.setAttribute('aria-label', L);
    }

    /* ---- cues, tour, "?" */
    var cue = K.cue(layer, { key: 'gch-msl-a', text: 'Add a lone pair', side: 'above', at: function(){ var r = stp.l.p.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k - 2]; } });
    var cue2 = K.cue(layer, { key: 'gch-msl-b', text: 'Tap an atom to swap it', side: 'below', at: function(){ if(!G || !A.g.length) return [0, 0]; var t = -1e9, x = G.x; alive().forEach(function(g){ if(g.k !== 'b') return; var p = proj(mul(A.R, g.v), G.L), y = p[1] + look(g.el)[3] * G.L * 0.31; if(y > t){ t = y; x = p[0]; } }); return [x, t + 2]; } });
    function hideCues(u){ cue.hide(u); cue2.hide(u); }
    var tour = K.tour({ key: 'gch-msl', label: 'Show me how', steps: [
      { id: 'lone', text: 'Add a lone pair. It pushes the atoms closer together.', target: function(){ return stp.l.w; } },
      { id: 'pull', text: 'Pull an atom out of place and let go. The other groups push it back. Drag beside the model to turn it.', target: function(){ return scene; } },
      { id: 'atom', text: 'Change the number of atoms. The shape is named after the atoms only.', target: function(){ return stp.b.w; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ hideCues(false); if(!S.q && tab !== 'build'){ tabs.value('build'); setTab('build'); hideCues(false); } tour.start(true); }
    function setTab(v, quiet){ tab = v; if(S.q) return; hideCues(false); head.purpose(WHY[v]); show(EX[v]); if(v === 'build') cue.show(); else cue2.show(); refHtml(); if(!quiet) T.event('generalchemistry-tool-mode', { tool: ID, mode: v }); }
    function show(st){ S.st = st; picks.hidden = !!S.q || tab !== 'polar'; if(!S.q) EX[tab] = st; A.new = true; A.g = []; A.R = V0; A.spin = [0, 0, 0]; A.t = 0; A.rv = 0; A.sum = K.reduced() || S.q ? 1 : 0; if(tab === 'build' && !S.q) A.sum = 1; A.field = 0; A.hide = st.hide ? 1 : 0; A.drag = null; G = null; layout(true); if(K.reduced()) still(); words(); run(); }
    function quizState(p){ return p.type === 'build' ? { b: 2, l: 0 } : {}; }
    function made(){ return [S.st.b, S.st.l]; }
    function wrong(){}
    function answerText(p){ return X.pl(p.want[0], 'atom') + ' and ' + (p.want[1] ? X.pl(p.want[1], 'lone pair') : 'no lone pair') + ', ' + X.shape(p.want[0], p.want[1]); }
    function reveal(q, shown){ if(q.p.type === 'build'){ if(shown){ S.st.b = q.p.want[0]; S.st.l = q.p.want[1]; } groupsTo(false); G = null; layout(true); } else { A.R = V0; A.sum = K.reduced() ? 1 : 0; G = null; var keep = A.g; layout(true); A.g = keep; if(q.p.type === 'part') groupsTo(true); else if(keep.length){ place(false); pickArcs(); } } if(K.reduced()){ still(); fade(); } sync(); words(); run(); }
    var ref = el('div', 'msl-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">From a formula to a shape</h3><p>1. Count the valence electrons and draw the Lewis structure.<br>2. Count the groups around the central atom. A lone pair is one group. So is a bond, single, double or triple.<br>3. The groups point as far apart as they can.<br>4. Name the shape by the atoms alone.</p>' + T.dataTable(['Groups', 'Lone pairs', 'Shape of the atoms', 'Example'], Object.keys(X.SHAPE).map(function(k){ var p = k.split('+'); return [+p[0] + +p[1] + ', ' + X.GROUPS[+p[0] + +p[1]], p[1], X.SHAPE[k], X.EX[k]]; }), 'All the shapes') +
        '<h3 class="ls-title-l">Polar or not</h3><p>Each arrow points to the more electronegative atom, and its cross marks the δ+ end. Lay the arrows tip to tail. If you end where you started, the molecule is not polar.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The angles in the first tab are measured ones of the example named there. Other molecules with the same groups differ, so Test yourself says only "less than". In PCl₃ the angle is 100°, in NH₃ 107°.</p><p>A swapped atom keeps the angles of the first molecule. Real angles shift by a few degrees. Some of the mixed molecules you can build are hard to make or do not last.</p><p>The arrows show only the difference in electronegativity. Lone pairs add to the real dipole moment as well. In NF₃ the lone pair points against the bond arrows, so its dipole moment is only 0.24 D.</p><p>In a real field, molecules are knocked about by their neighbors and line up only a little on average.</p>';
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'msl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make1(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, first: null }; }
    function newProblem(seed){ Z.cur = make1(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, mk = !p.options && !p.cell; if(!q.st) q.st = quizState(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'msl-form'), msg = el('div', 'msl-msg'), sol = el('ol', 'msl-sol'), act = el('div', 'msl-act'), ops = [], inp = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      if(p.options){ var fs = el('fieldset', 'msl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'msl-op', '<input type="radio" name="msl-op" value="' + esc(o.key) + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      if(p.cell){ var lb = el('label', 'msl-num', '<span>' + X.cap(p.ask) + '</span><span class="msl-in"><input type="text" ' + (p.unit === 'nm' || !p.unit ? 'inputmode="decimal" ' : '') + 'autocomplete="off" autocapitalize="off" spellcheck="false"><b>' + p.unit + '</b></span>'); inp = lb.querySelector('input'); form.appendChild(lb); inp.addEventListener('input', clear); if(p.unit && p.unit !== 'nm') lb.appendChild(el('small', 'msl-tip', 'Powers of ten: 4.5e-7 or 4.5 x 10^-7')); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri msl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (mk || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, mk ? made() : inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(mk){ wrong(v); seeTop(); }
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); if(inp){ inp.disabled = true; inp.closest('label').hidden = true; }
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = mk ? answerText(p) : p.cell ? p.answerText : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'msl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(ID, [{ id: ID + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('generalchemistry-drill-check', { tool: ID, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); reveal(q, shown); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; hideCues(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); TOP_ROWS.forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; setTab(tab, true); }
      refHtml(); if(user) T.event('generalchemistry-tool-mode', { tool: ID, mode: m });
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'msl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore');
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make1(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else setTab(tab, true);
    refHtml();
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });
    // read by the checks, never by the page
    window.__msl = { S: S, A: A, G: function(){ return G; }, settled: settled, tab: function(){ return tab; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
