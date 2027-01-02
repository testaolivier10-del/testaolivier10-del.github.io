/* True n Lab (biostatistics/tools/true-n-lab.html): docs/tools-v2-true-n-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: n counts what got the treatment, not what was measured.

   A greenhouse with 30 plants on each side. A pack that does nothing goes to whole chambers on the left side. The knob spreads the same plants over
   more chambers; under the greenhouse two judges test the same plants, one counting plants, one counting chambers, and 100 studies fill their trays.
   S.g holds the study that is set; A holds what is still moving toward it. Heights, averages, p-values, trays and the sentence all read S.
   Model: BstMath.trueNLab. People: assets/course/people/cast-*.webp (drawn: scripts/people/drawn). Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BstTools, M = window.BstMath, K = window.LevlKit2, X = M && M.trueNLab;
  if(!T || !X) return;
  var SLUG = 'true-n-lab', esc = T.esc;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function hex(a, b, t){ var o = '#'; for(var i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(t, 0, 1))).toString(16)).slice(-2); return o; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1F2A33', BAD = '#A93A12', GOOD = '#0B6A5E'; // counting what was measured, counting what got the treatment

  /* ================================================================ things that are painted */
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, p, col){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); c.fillStyle = col; c.fill(); }
  function rr(c, x, y, w, h, r, col){ c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); c.fillStyle = col; c.fill(); }
  function lin(c, y0, y1, st){ var g = c.createLinearGradient(0, y0, 0, y1); st.forEach(function(q){ g.addColorStop(q[0], q[1]); }); return g; }
  function leaf(c, x, y, l, a, col){ c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.45, l * 0.3, 0, 0); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.45, -l * 0.06, 0, 0); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); c.restore(); }
  function plant(c, x, y, h, w, i, sw){ // a bean plant in a pot; h from the soil to the tip, w the room it has
    var p = clamp(w * 0.2, 4, 13), l = clamp(w * 0.34, 5, 24); dot(c, x, y, p * 1.2, p * 0.28, 'rgba(20,20,10,.28)'); var by = y - p * 1.25, n = Math.max(2, Math.round(h / Math.max(9, l * 0.62))), k, d = (rnd(i, 1) - 0.5) * w * 0.14; function sx(t){ return x + d * t * t + sw * t * t; }
    c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x + d * 0.1, by - h * 0.5, sx(1), by - h); c.lineWidth = clamp(w * 0.05, 1.4, 3.2); c.strokeStyle = '#4C8A3A'; c.lineCap = 'round'; c.stroke();
    for(k = 1; k <= n; k++){ var t = k / n * 0.96, z = l * mix(1.05, 0.62, t) * Math.min(1, h / (l * 1.5)), s = k % 2 ? 1 : -1, col = ['#5DA544', '#4E9640', '#6DB352'][(i + k) % 3]; leaf(c, sx(t), by - h * t, z, s > 0 ? -0.42 : Math.PI + 0.42, col); if(k < n) leaf(c, sx(t), by - h * t, z * 0.82, s > 0 ? Math.PI + 0.25 : -0.25, col); } leaf(c, sx(1), by - h, l * 0.5 * Math.min(1, h / l), -1.2, '#8CCB6A');
    poly(c, [x - p, by, x + p, by, x + p * 0.72, y, x - p * 0.72, y], '#C06A3E'); poly(c, [x + p * 0.2, by, x + p, by, x + p * 0.72, y, x + p * 0.2, y], '#A3532C'); rr(c, x - p * 1.14, by - p * 0.18, p * 2.28, p * 0.42, 1.5, '#D88256');
  }
  function fish(c, x, y, L, i, wag, dir){ var col = ['#E58F3C', '#E07A32', '#EDA24E'][i % 3]; c.save(); c.translate(x, y); c.scale(dir, 1); poly(c, [-L * 0.3, 0, -L * 0.54, -L * 0.17 + wag, -L * 0.48, wag * 0.7, -L * 0.54, L * 0.17 + wag], '#C9601F'); poly(c, [-L * 0.1, -L * 0.13, L * 0.08, -L * 0.27, L * 0.16, -L * 0.12], '#C9601F'); dot(c, 0, 0, L * 0.38, L * 0.17, col); dot(c, L * 0.02, L * 0.06, L * 0.3, L * 0.09, 'rgba(255,240,215,.55)'); dot(c, L * 0.24, -L * 0.04, Math.max(1.1, L * 0.035), null, '#1B1B22'); c.beginPath(); c.arc(L * 0.1, 0, L * 0.13, -1, 1); c.lineWidth = Math.max(0.8, L * 0.02); c.strokeStyle = 'rgba(120,50,10,.55)'; c.stroke(); c.restore(); }
  function mouse(c, x, y, L, i, wig){ var col = ['#B9A797', '#A99685', '#C7B7A7'][i % 3], d = i % 2 ? 1 : -1; c.save(); c.translate(x, y); c.scale(d, 1); dot(c, 0, 0, L * 0.42, L * 0.07, 'rgba(40,25,10,.3)'); c.beginPath(); c.moveTo(-L * 0.3, -L * 0.1); c.quadraticCurveTo(-L * 0.6, -L * 0.02 + wig, -L * 0.56, -L * 0.26 + wig); c.lineWidth = Math.max(1, L * 0.035); c.strokeStyle = '#D9A79B'; c.stroke(); dot(c, -L * 0.04, -L * 0.17, L * 0.31, L * 0.18, col); dot(c, L * 0.26, -L * 0.17, L * 0.16, L * 0.125, col); dot(c, L * 0.17, -L * 0.29, L * 0.085, null, col); dot(c, L * 0.17, -L * 0.29, L * 0.05, null, '#E9B9AF'); dot(c, L * 0.3, -L * 0.2, Math.max(1, L * 0.024), null, '#17171C'); dot(c, L * 0.42, -L * 0.155, L * 0.024, null, '#D98B84'); dot(c, -L * 0.06, -L * 0.23, L * 0.2, L * 0.07, 'rgba(255,255,255,.2)'); c.restore(); }
  // what else gets measured: apples, photos of cells, brain slices, readings, jars of soil, tubes. (x, y) is the middle, s the size
  var ITEM = {
    apple: function(c, x, y, s, i){ dot(c, x - s * 0.12, y + s * 0.03, s * 0.25, s * 0.3, i % 3 ? '#C9302C' : '#D8542F'); dot(c, x + s * 0.12, y + s * 0.03, s * 0.25, s * 0.3, i % 3 ? '#B92623' : '#C7451F'); dot(c, x - s * 0.16, y - s * 0.08, s * 0.07, s * 0.1, 'rgba(255,255,255,.55)'); c.beginPath(); c.moveTo(x, y - s * 0.2); c.quadraticCurveTo(x + s * 0.02, y - s * 0.36, x + s * 0.09, y - s * 0.42); c.lineWidth = Math.max(1, s * 0.05); c.strokeStyle = '#5B3A1C'; c.stroke(); leaf(c, x + s * 0.03, y - s * 0.32, s * 0.26, -0.3, '#5DA544'); },
    photo: function(c, x, y, s, i){ c.save(); c.translate(x, y); c.rotate((rnd(i, 1) - 0.5) * 0.14); rr(c, -s * 0.43, -s * 0.4, s * 0.88, s * 0.84, s * 0.03, 'rgba(20,30,50,.22)'); rr(c, -s * 0.44, -s * 0.43, s * 0.88, s * 0.84, s * 0.03, '#FFFFFF'); box(c, -s * 0.37, -s * 0.36, s * 0.74, s * 0.6, '#17324A'); for(var k = 0; k < 9; k++){ var a = -s * 0.3 + rnd(k, i) * s * 0.6, b = -s * 0.3 + rnd(k, i + 9) * s * 0.48; dot(c, a, b, s * 0.075, s * 0.06, k % 3 ? '#57C7A2' : '#7EE0C0'); dot(c, a, b, s * 0.026, null, '#17324A'); } c.restore(); },
    slice: function(c, x, y, s, i){ rr(c, x - s * 0.46, y - s * 0.27, s * 0.92, s * 0.58, s * 0.05, 'rgba(205,228,242,.95)'); box(c, x - s * 0.46, y - s * 0.27, s * 0.17, s * 0.58, '#F7FAFD'); c.save(); c.translate(x + s * 0.09, y + s * 0.02); [-1, 1].forEach(function(d){ dot(c, d * s * 0.13, 0, s * 0.16, s * 0.21, '#E3A7A9'); dot(c, d * s * 0.13, s * 0.02, s * 0.085, s * 0.13, '#C97F88'); dot(c, d * s * 0.12, -s * 0.05, s * 0.05, s * 0.03, '#F6D7D6'); }); c.restore(); },
    gauge: function(c, x, y, s, i){ dot(c, x, y + s * 0.38, s * 0.3, s * 0.06, 'rgba(20,30,50,.22)'); dot(c, x, y, s * 0.4, null, '#3F5568'); dot(c, x, y, s * 0.34, null, '#FFFFFF'); for(var k = 0; k <= 8; k++){ var a = Math.PI * (0.8 + k * 0.175); c.beginPath(); c.moveTo(x + Math.cos(a) * s * 0.3, y + Math.sin(a) * s * 0.3); c.lineTo(x + Math.cos(a) * s * 0.24, y + Math.sin(a) * s * 0.24); c.lineWidth = Math.max(1, s * 0.025); c.strokeStyle = '#5B6B78'; c.stroke(); } var n = Math.PI * (1.15 + rnd(i, 2) * 0.4); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(n) * s * 0.25, y + Math.sin(n) * s * 0.25); c.lineWidth = Math.max(1.4, s * 0.045); c.strokeStyle = '#C9302C'; c.stroke(); dot(c, x, y, s * 0.045, null, '#22303A'); },
    jar: function(c, x, y, s, i){ dot(c, x, y + s * 0.42, s * 0.3, s * 0.06, 'rgba(20,15,5,.3)'); rr(c, x - s * 0.28, y - s * 0.3, s * 0.56, s * 0.72, s * 0.08, 'rgba(225,240,246,.95)'); rr(c, x - s * 0.25, y - s * 0.08, s * 0.5, s * 0.47, s * 0.06, '#6B4527'); for(var k = 0; k < 3; k++){ var a = x - s * 0.15 + k * s * 0.14, b = y + s * (0.06 + rnd(k, i) * 0.22); c.beginPath(); c.moveTo(a - s * 0.06, b); c.quadraticCurveTo(a, b - s * 0.08, a + s * 0.07, b + s * 0.01); c.lineWidth = Math.max(1.4, s * 0.045); c.strokeStyle = '#E3A093'; c.lineCap = 'round'; c.stroke(); } rr(c, x - s * 0.31, y - s * 0.41, s * 0.62, s * 0.13, s * 0.03, '#B7C1C9'); box(c, x - s * 0.2, y - s * 0.24, s * 0.06, s * 0.55, 'rgba(255,255,255,.4)'); },
    tube: function(c, x, y, s, i){ dot(c, x, y + s * 0.44, s * 0.16, s * 0.04, 'rgba(20,30,50,.25)'); c.beginPath(); c.roundRect(x - s * 0.13, y - s * 0.42, s * 0.26, s * 0.85, [2, 2, s * 0.13, s * 0.13]); c.fillStyle = 'rgba(225,238,248,.95)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#8FA3B5'; c.stroke(); c.beginPath(); c.roundRect(x - s * 0.11, y - s * (0.02 + rnd(i, 3) * 0.12), s * 0.22, s * (0.43 + rnd(i, 3) * 0.12), [1, 1, s * 0.11, s * 0.11]); c.fillStyle = '#B9303B'; c.fill(); rr(c, x - s * 0.17, y - s * 0.46, s * 0.34, s * 0.1, 2, '#5B7CA6'); box(c, x - s * 0.08, y - s * 0.34, s * 0.04, s * 0.62, 'rgba(255,255,255,.55)'); }
  };
  function sack(c, x, y, s){ // the pack: it marks what got the treatment
    dot(c, x, y, s * 0.5, s * 0.12, 'rgba(20,15,5,.35)'); c.beginPath(); c.moveTo(x - s * 0.42, y); c.quadraticCurveTo(x - s * 0.52, y - s * 0.5, x - s * 0.2, y - s * 0.78); c.lineTo(x + s * 0.2, y - s * 0.78); c.quadraticCurveTo(x + s * 0.52, y - s * 0.5, x + s * 0.42, y); c.closePath(); c.fillStyle = '#F2B33D'; c.fill(); c.lineWidth = Math.max(1, s * 0.06); c.strokeStyle = '#7A4E0C'; c.stroke(); poly(c, [x - s * 0.2, y - s * 0.78, x + s * 0.2, y - s * 0.78, x + s * 0.3, y - s * 1.02, x - s * 0.3, y - s * 1.02], '#D8952A'); box(c, x - s * 0.24, y - s * 0.82, s * 0.48, s * 0.1, '#7A4E0C'); dot(c, x, y - s * 0.36, s * 0.19, null, '#FFF6DC');
  }
  // drawn people, for classrooms, wards and villages
  var BASE = (function(){ var s = document.querySelector('script[src*="scene-fx"]'); return (s ? s.src : '../../assets/course/').replace(/scene-fx.*$/, '') + 'people/'; })(), PIC = {}, LOADED = null, WHO = [['female2', 219, 74], ['adult', 240, 81], ['adult3', 243, 82], ['female', 220, 75], ['adult2', 245, 82]];
  function person(c, x, y, h, i){ var w = WHO[i % 5], p = PIC[w[0]]; if(!p){ p = PIC[w[0]] = new Image(); p.onload = function(){ if(LOADED) LOADED(); }; p.src = BASE + 'cast-' + w[0] + '.webp'; } dot(c, x, y, h * 0.18, h * 0.045, 'rgba(25,25,15,.3)'); if(!p.complete || !p.naturalWidth) return; var k = h / 322; c.drawImage(p, 0, 0, w[1], 330, x - w[2] * k, y - 330 * k, w[1] * k, 330 * k); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', q: null, art: 'plant', k: 1, m: 30, icc: 0.3, L: null, g: null, runs: null, set: X.SETS[0], live: true }, EX = null, dpr = 1, font = 'sans-serif', seedAt = 7;
    function fresh(){ seedAt = (seedAt * 48271 + 11) % 2147483647; return M.rng(seedAt); }
    function fromSet(k){ return { art: k.kind, k: k.k, m: X.N / k.k, icc: k.icc, L: X.fromSeed(k.seed), runs: null, set: k, live: true }; }
    function load(o){ ['art', 'k', 'm', 'icc', 'L', 'runs', 'set', 'live'].forEach(function(x){ S[x] = o[x]; }); regrow(); } function keep(){ if(!S.q){ EX = {}; ['art', 'k', 'm', 'icc', 'L', 'runs', 'set', 'live'].forEach(function(x){ EX[x] = S[x]; }); } }
    function regrow(){ S.g = S.live ? X.grow(S.k, S.icc, S.L, S.art) : null; }
    function W(){ return X.KINDS[S.art] || X.KINDS.plant; }

    /* ---- the stage */
    var stage = el('div', 'tn-stage'), head = K.head({ purpose: 'The pack does nothing. Which count is fooled by it?', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var row = el('div', 'tn-row'), pre = el('div', 'tn-pre'), acts = el('div', 'tn-acts');
    function rb(t, icon, fn){ var b = el('button', 'tn-b', K.icon(icon) + '<span>' + t + '</span>'); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var bAgain = rb('Grow again', 'again', function(){ first(); S.L = X.luck(fresh()); S.runs = null; regrow(); keep(); A.th.forEach(function(p){ p.h *= 0.12; }); kick(); use('again'); }), bRun = rb('Run it 100 times', 'play', function(){ first(); hundred(); tour.did('run'); use('hundred'); }); acts.appendChild(bAgain); acts.appendChild(bRun); row.appendChild(pre); row.appendChild(acts);
    var scene = el('div', 'tn-scene', '<svg class="tn-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="tn-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'tn-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the two counts say' }), why = el('div', 'tn-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 500); }
    function use(w){ T.event('biostatistics-tool-use', { tool: SLUG, what: w }); }
    function first(){ cue.hide(true); }
    function rails(){ return !S.q; } function boards(){ return S.live; }
    function change(){ S.runs = null; regrow(); first(); keep(); sync(); kick(); }
    var hK = K.handle(layer, { key: 'bst-tn-k', label: 'How many chambers the 30 plants of each side are spread over', chip: false, min: 0, max: 5, step: 1, value: 0, at: function(v){ return G && rails() ? [railX(G.r1, v), G.r1[1]] : null; }, pick: function(x){ return clamp(Math.round((x - G.r1[0]) / (G.r1[2] - G.r1[0]) * 5), 0, 5); }, valuetext: function(v){ var k = X.KS[v]; return k + ' ' + (k === 1 ? W().u : W().us) + ' on each side, ' + X.N / k + ' in each'; }, onInput: function(v){ S.k = X.KS[v]; S.m = X.N / S.k; change(); tour.did('k'); } });
    var hI = K.handle(layer, { key: 'bst-tn-i', quiet: true, label: 'How much the chambers differ', chip: false, min: 0, max: 5, step: 1, value: 3, at: function(v){ return G && rails() ? [railX(G.r2, v), G.r2[1]] : null; }, pick: function(x){ return clamp(Math.round((x - G.r2[0]) / (G.r2[2] - G.r2[0]) * 5), 0, 5); }, valuetext: function(v){ return v ? v * 10 + ' percent of the scatter lies between ' + W().us : 'all alike'; }, onInput: function(v){ S.icc = X.ICC[v]; change(); tour.did('i'); } });
    function railX(R, v){ return mix(R[0], R[2], v / 5); }
    function pickSet(id){ var k = X.SETS.filter(function(q){ return q.id === id; })[0]; first(); load(fromSet(k)); keep(); knobs(); sync(); kick(); use('set-' + id); }
    function knobs(){ hK.value(X.KS.indexOf(S.k)); hI.value(Math.round(S.icc * 10)); }

    /* ---- 100 studies: each one drops a peg into both trays */
    function hundred(){ var r = fresh(), L = [], i, g; for(i = 0; i < 100; i++){ g = X.study(S.k, S.icc, r, S.art); L.push({ a: g.a.p, b: g.b ? g.b.p : null, g: i % 5 ? null : g }); } S.runs = L; A.run = K.reduced() ? 100 : 0; keep(); words(); kick(); }

    /* ================================================================ layout */
    var G = null; LOADED = function(){ if(G) paint(); };
    function narrow(){ return window.innerWidth < 1000; } function short(){ return window.innerWidth < 1240; }
    function fitHeight(){ var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600, H = (ph ? 300 : 340) + (boards() ? 140 : 0) + (rails() ? ph ? 104 : 104 : 0); if(!S.q) H = Math.max(H, Math.min(ph ? 640 : 800, vh - 260)); scene.style.height = H + 'px'; }
    var ASP = { plant: 0.6, fish: 1.5, mouse: 1.45, person: 0.42, apple: 1, photo: 1, slice: 1.25, gauge: 1, jar: 0.8, tube: 0.62 };
    function TOP(k){ return k > 12 ? 0.1 : 0.15; }
    function arrange(k, m, w, h, art){ // boxes and what stands in them, so that everything is drawn as large as it can be
      var best = null, uc, tc, a = ASP[art], pad = G.nar ? 3 : 5, top = TOP(k); for(uc = 1; uc <= k; uc++){ var ur = Math.ceil(k / uc), bw = w / uc - pad, bh = h / ur - pad; if(bw < 14 || bh < 18) continue; for(tc = 1; tc <= m; tc++){ var tr = Math.ceil(m / tc), z = Math.min((bw - 6) / tc / a, (bh * (1 - top) - 4) / tr); if(k % uc) z *= 0.86; if(m % tc) z *= 0.94; if(!best || z > best.z) best = { z: z, uc: uc, ur: ur, tc: tc, tr: tr, bw: bw, bh: bh }; } }
      var o = { boxes: [], pts: [], z: best.z, cw: (best.bw - 6) / best.tc, ch: (best.bh * (1 - top) - 4) / best.tr }; for(var u = 0; u < k; u++){ var x = (u % best.uc) * w / best.uc + pad / 2, y = Math.floor(u / best.uc) * h / best.ur + pad / 2, last = Math.floor(u / best.uc) === best.ur - 1 && k % best.uc ? (best.uc - k % best.uc) * w / best.uc / 2 : 0; o.boxes.push([x + last, y, best.bw, best.bh, best.tr]); for(var i = 0; i < m; i++){ var rw = Math.floor(i / best.tc), inRow = rw === best.tr - 1 && m % best.tc ? m % best.tc : best.tc, cwid = (best.bw - 6) / best.tc; o.pts.push([x + last + best.bw / 2 + (i % best.tc - (inRow - 1) / 2) * cwid, y + best.bh * top + 2 + (rw + 1) * o.ch]); } } return o;
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(w < 240 || H < 160) return; if(!force && G && G.W === w && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); cv.style.width = w + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + w + ' ' + H); svg.setAttribute('width', w); svg.setAttribute('height', H);
      var nar = w < 620, cb = w < 880, bh = boards() ? cb ? 138 : H < 470 ? 96 : 112 : 0, rh = rails() ? nar || w < 760 ? 100 : 56 : 0, hh = nar ? 44 : 38, gap = nar ? 8 : 18, g = { W: w, H: H, nar: nar, cb: cb, hh: hh, bh: bh, rh: rh, gap: gap }; g.by = H - bh; g.ry = g.by - rh; g.sw = (w - gap - (nar ? 8 : 20)) / 2; g.sx = [nar ? 4 : 10, (nar ? 4 : 10) + g.sw + gap]; g.sy = hh; g.sh = g.ry - hh - (nar ? 6 : 10); g.px = nar ? 12 : w < 900 ? 13 : 14.5;
      var one = rh > 60, lb = nar ? 114 : 146; g.r1 = one ? [lb + 16, g.ry + 19, w - 28] : [lb + 18, g.ry + 21, w * 0.56]; g.r2 = one ? [lb + 16, g.ry + 68, w - 28] : [w * 0.56 + (w < 1000 ? 158 : 165), g.ry + 21, w - 40]; g.lx = [nar ? 8 : 14, one ? nar ? 8 : 14 : w * 0.56 + 38]; G = g; hK.place(); hI.place(); jump(); if(cue.active()) cue.place(); paint();
    }

    /* ================================================================ what is still moving */
    var A = { th: [], boxes: [], old: [], fade: 1, run: 100, sack: 1, lit: [0, 0] }, raf = 0, last = 0, now0 = 0, seen = true, key0 = '';
    function shown(){ return S.runs && A.run < 100 ? S.runs[Math.floor(A.run / 5) * 5].g : S.g; } // while the studies run, the plants are those of the study that runs
    function frac(side, i, g){ if(g) return g.v[side][i] / (W().mean + 2.7 * W().sd); var p = S.q.p.pic, u = Math.floor(i / S.m), b = 0.68; if(p.means){ var all = p.means[0].concat(p.means[1]), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all); b = 0.45 + 0.42 * (p.means[side][u] - lo) / Math.max(1, hi - lo); } return clamp(b + (rnd(i + side * 97, p.seed % 1000) - 0.5) * 0.2, 0.2, 0.98); }
    function aim(){ // boxes and places for what is set now
      var o = arrange(S.k, S.m, G.sw, G.sh, S.art), key = [S.k, S.m, S.art, G.W, G.H].join(), n = S.k * S.m; if(key !== key0){ A.old = A.boxes; A.boxes = o.boxes; A.fade = 0; key0 = key; } A.o = o; if(A.th.length !== 2 * n) A.th = []; for(var j = 0; j < 2; j++) for(var i = 0; i < n; i++){ var q = A.th[j * n + i]; if(!q) q = A.th[j * n + i] = { x: o.pts[i][0], y: o.pts[i][1], h: 0 }; q.tx = o.pts[i][0]; q.ty = o.pts[i][1]; }
    }
    function jump(){ if(!G) return; key0 = ''; aim(); A.old = []; A.fade = 1; heights(1, true); A.sack = sacks() ? 1 : 0; if(S.runs && K.reduced()) A.run = 100; }
    function heights(f, now){ var g = shown(), n = S.k * S.m, on = false; A.th.forEach(function(q, i){ var t = frac(i < n ? 0 : 1, i % n, g); if(now || Math.abs(t - q.h) < 0.003) q.h = t; else { q.h += (t - q.h) * f; on = true; } if(now || Math.abs(q.tx - q.x) + Math.abs(q.ty - q.y) < 0.4){ q.x = q.tx; q.y = q.ty; } else { q.x += (q.tx - q.x) * f; q.y += (q.ty - q.y) * f; on = true; } }); return on; }
    function sacks(){ return !S.q || S.live || S.q.done && S.q.p.type !== 'rep' && S.q.p.type !== 'pay'; }
    function settled(){ var n = S.k * S.m, g = shown(); return A.fade >= 1 && (!S.runs || A.run >= 100) && A.sack === (sacks() ? 1 : 0) && A.th.every(function(q, i){ return q.x === q.tx && q.y === q.ty && q.h === frac(i < n ? 0 : 1, i % n, g); }); }
    function kick(){ if(!G) return; if(K.reduced()) jump(); else { aim(); } words(); hK.place(); hI.place(); run(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ jump(); paint(); return; } var idle = settled(); if(last && idle && (t - last < 30 || !S.live && S.k * S.m > 30)){ raf = requestAnimationFrame(tick); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt;
      if(A.fade < 1) A.fade = Math.min(1, A.fade + dt / 0.5); var tg = sacks() ? 1 : 0; A.sack = tg > A.sack ? Math.min(1, A.sack + dt / 0.7) : Math.max(tg, A.sack - dt / 0.2);
      if(S.runs && A.run < 100){ A.run = Math.min(100, A.run + dt * 26); if(A.run >= 100) words(); } heights(Math.min(1, dt * (S.runs && A.run < 100 ? 14 : 6)), false); paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ---- words and controls */
    function words(){
      var w = W(), g = S.g; if(!S.q) cause.say(S.runs ? A.run < 100 ? 'A hundred new studies, one after the other. Each drops a peg into both trays.' : X.sayMany(S.runs, S.k, S.art) : X.say(g, S.art));
      cv.setAttribute('aria-label', S.live ? 'Two sides with 30 ' + w.ts + ' each, spread over ' + S.k + ' ' + (S.k === 1 ? w.u : w.us) + ' a side. Average ' + w.what + ': ' + M.fixed(X.avg(g.v[0]), 1) + ' ' + w.unit + ' with ' + w.got + ', ' + M.fixed(X.avg(g.v[1]), 1) + ' without. ' + (S.q ? '' : 'Counting ' + w.ts + ': p ' + pt(g.a.p) + '. Counting ' + w.us + ': ' + (g.b ? 'p ' + pt(g.b.p) : 'no test') + '.') : 'Two groups of ' + S.k + ' ' + unitWord() + ' with ' + S.m + ' in each.');
      if(!S.q) say(cause.el.textContent);
    }
    function pt(p){ var t = X.p3(p); return /less/.test(t) ? t.replace('less than ', '< ') : '= ' + t; }
    function unitWord(){ var p = S.q && S.q.p.pic; return p && p.us ? S.k === 1 ? p.u : p.us : 'units'; }
    function sync(){
      if(!S.q){ var id = S.set.id, foc = pre.contains(document.activeElement); pre.innerHTML = ''; if(short()){ var e = el('select', 'tn-sel', X.SETS.map(function(k){ return '<option value="' + k.id + '"' + (k.id === id ? ' selected' : '') + '>' + esc(k.tab) + '</option>'; }).join('')); e.setAttribute('aria-label', 'Example'); e.addEventListener('change', function(){ pickSet(e.value); }); pre.appendChild(e); } else { pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Example'); X.SETS.forEach(function(k){ var b = el('button', 'tn-chip', esc(k.tab)); b.type = 'button'; b.setAttribute('aria-pressed', String(k.id === id)); b.addEventListener('click', function(){ pickSet(k.id); }); pre.appendChild(b); }); } if(foc){ var f = pre.querySelector('select,[aria-pressed="true"]'); if(f) f.focus({ preventScroll: true }); } head.purpose(S.art === 'plant' ? 'The pack does nothing. Which count is fooled by it?' : S.art === 'fish' ? 'The powder does nothing. Which count is fooled by it?' : 'The mothers got drops that do nothing. Which count is fooled?'); }
      bAgain.querySelector('span').textContent = S.art === 'plant' ? 'Grow again' : 'New study'; hK.hide(!rails()); hI.hide(!rails());
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wid(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function fit(c, t, w, px){ var k = wid(c, t, px); return k > w ? px * w / k : px; }
    function chip(c, t, x, y, px, col, solid){ var w = wid(c, t, px) + px, h = px * 1.55; rr(c, x - w / 2, y - h / 2, w, h, h / 2, solid ? col : '#FFFDF6'); c.lineWidth = 1.6; c.strokeStyle = solid ? 'rgba(255,255,255,.9)' : col; c.stroke(); text(c, t, x, y + 0.6, px, solid ? '#fff' : col, 'center'); }
    function lightOf(side, u){ if(!S.live) return 0.58; var g = shown(); return clamp(0.5 + g.c[side][u] * 0.4, 0.04, 1); }
    function chamber(c, x, y, w, h, rows, b, al){ // a glass case: how bright its lamp is, how clear its water, how rich its nest
      c.save(); c.globalAlpha = al; var r = Math.min(8, w * 0.12), big = w > 46, tp = Math.max(4, h * 0.05), i; rr(c, x, y, w, h, r, '#5C6B78'); var x1 = x + (big ? 3 : 2), w1 = w - (big ? 6 : 4), y1 = y + (big ? 3 : 2), h1 = h - (big ? 6 : 4); c.beginPath(); c.roundRect(x1, y1, w1, h1, r * 0.7); c.clip();
      if(S.art === 'plant' && !(S.q && S.q.p.pic.bench)){ c.fillStyle = lin(c, y1, y1 + h1, [[0, hex('#5A6F88', '#FFFBE0', b)], [1, hex('#3C4C5F', '#F3DE95', b)]]); c.fillRect(x1, y1, w1, h1); var g = c.createRadialGradient(x + w / 2, y1 + tp, 2, x + w / 2, y1 + tp, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(255,252,215,' + (0.15 + 0.75 * b) + ')'); g.addColorStop(1, 'rgba(255,252,215,0)'); c.fillStyle = g; c.fillRect(x1, y1, w1, h1); rr(c, x + w * 0.18, y1, w * 0.64, tp, 2, hex('#8E99A6', '#FFFFFF', b)); }
      else if(S.art === 'plant'){ c.fillStyle = lin(c, y1, y1 + h1, [[0, '#DDF0F6'], [0.8, '#EAF5E4'], [0.81, '#B98A55'], [1, '#94683A']]); c.fillRect(x1, y1, w1, h1); }
      else if(S.art === 'jar'){ c.fillStyle = lin(c, y1, y1 + h1, [[0, '#BFE0EF'], [0.2, '#E3F1E6'], [0.21, '#9DBB6A'], [1, '#6F8E45']]); c.fillRect(x1, y1, w1, h1); c.strokeStyle = 'rgba(70,95,35,.4)'; c.lineWidth = 2; for(i = -6; i < 7; i++){ c.beginPath(); c.moveTo(x + w / 2 + i * w * 0.05, y1 + h1 * 0.21); c.lineTo(x + w / 2 + i * w * 0.2, y1 + h1); c.stroke(); } }
      else if(S.art === 'apple'){ c.fillStyle = lin(c, y1, y1 + h1, [[0, '#BFE0EF'], [0.86, '#E6F3E2'], [0.87, '#86B45E'], [1, '#6B9A47']]); c.fillRect(x1, y1, w1, h1); box(c, x + w * 0.46, y1 + h1 * 0.6, w * 0.08, h1 * 0.33, '#7A5636'); for(i = 0; i < 26; i++) dot(c, x + w * (0.5 + (rnd(i, 1) - 0.5) * 0.86), y1 + h1 * (0.46 + (rnd(i, 2) - 0.5) * 0.74), w * 0.15, h1 * 0.13, ['#4E9150', '#438246', '#5CA25C'][i % 3]); }
      else if(S.art === 'fish'){ c.fillStyle = lin(c, y1, y1 + h1, [[0, '#EAF6FB'], [0.09, '#EAF6FB'], [0.1, hex('#3D6F93', '#A5EBE4', b)], [1, hex('#1F4663', '#4FBFC0', b)]]); c.fillRect(x1, y1, w1, h1); box(c, x1, y1 + h1 * 0.095, w1, 1.6, 'rgba(255,255,255,.8)'); for(i = 0; i < w1 / 7; i++) dot(c, x1 + i * 7 + 3, y1 + h1 - 1, 4.5, 3, i % 2 ? '#B9A582' : '#9C8865'); }
      else if(S.art === 'mouse'){ c.fillStyle = lin(c, y1, y1 + h1, [[0, hex('#7A6A5A', '#FBEFD2', b)], [1, hex('#5E4C3B', '#E9C987', b)]]); c.fillRect(x1, y1, w1, h1); c.lineWidth = 1.1; for(i = 0; i < w1 * h1 / 260; i++){ var a = rnd(i, 3) * 3, sx = x1 + rnd(i, 1) * w1, sy = y1 + h1 * (0.25 + 0.75 * rnd(i, 2)); c.strokeStyle = i % 2 ? 'rgba(255,236,180,.5)' : 'rgba(110,75,30,.3)'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a) * 8, sy + Math.sin(a) * 4); c.stroke(); } }
      else if(S.art === 'person'){ c.fillStyle = lin(c, y1, y1 + h1, [[0, '#F6EBD6'], [0.62, '#EBDCC0'], [0.63, '#C9A779'], [1, '#B08C5E']]); c.fillRect(x1, y1, w1, h1); if(w > 60 && h > 60){ rr(c, x + w * 0.62, y1 + h1 * 0.1, w * 0.24, h1 * 0.2, 2, '#9ED1E8'); } }
      else { c.fillStyle = lin(c, y1, y1 + h1, [[0, '#EAF1F7'], [1, '#D3DFEA']]); c.fillRect(x1, y1, w1, h1); }
      if(!/fish|mouse|apple|jar/.test(S.art)) for(i = 1; i <= rows; i++){ if(i === rows && /plant|person/.test(S.art)) break; var sy2 = y + h * TOP(S.k) + 2 + i * (h * (1 - TOP(S.k)) - 4) / rows; box(c, x1, sy2, w1, 2.4, S.art === 'plant' ? 'rgba(70,85,98,.75)' : S.art === 'person' ? 'rgba(140,105,60,.45)' : '#B98A55'); } c.restore();
    }
    function glass(c, x, y, w, h, al){ c.save(); c.globalAlpha = al * 0.55; poly(c, [x + w * 0.08, y + h * 0.94, x + w * 0.2, y + h * 0.94, x + w * 0.42, y + h * 0.05, x + w * 0.3, y + h * 0.05], 'rgba(255,255,255,.22)'); c.restore(); }
    function side(c, j){
      var x0 = G.sx[j], y0 = G.sy, n = S.k * S.m, o = A.o, still = K.reduced() || !S.live && S.k * S.m > 30, i, q = S.q, w = W(), g = shown(); c.save(); c.translate(x0, y0); if(A.fade < 1) A.old.forEach(function(b){ chamber(c, b[0], b[1], b[2], b[3], b[4], 0.5, 1 - A.fade); }); A.boxes.forEach(function(b, u){ chamber(c, b[0], b[1], b[2], b[3], b[4], lightOf(j, u), A.fade); });
      var hl = q && q.done && q.p.type === 'rep' ? q.p.answer : ''; for(i = 0; i < n; i++){ var t = A.th[j * n + i], z = o.z, cw = o.cw, ch = o.ch, sw = still ? 0 : Math.sin(now0 * 1.1 + i * 1.7 + j) * Math.min(2.2, cw * 0.05), id = i + j * 40; if(S.art === 'plant') plant(c, t.x, t.y - 1, Math.max(2, (ch - 6 - clamp(cw * 0.2, 4, 13) * 1.3) * t.h), Math.min(cw, ch * 0.75), id, sw); else if(S.art === 'fish'){ var fl = Math.min(cw * 1.06, z * 1.5) * t.h, dx = still ? 0 : Math.sin(now0 * 0.7 + i * 2.1) * Math.max(0, (cw - fl) / 2 + 2); fish(c, t.x + dx, t.y - ch * 0.5 + (still ? 0 : Math.sin(now0 + i) * 1.5), fl, id, still ? 0 : Math.sin(now0 * 7 + i) * fl * 0.05, Math.cos(now0 * 0.7 + i * 2.1) >= 0 ? 1 : -1); } else if(S.art === 'mouse') mouse(c, t.x, t.y - ch * 0.12, Math.min(cw * 1.02, z * 1.5) * t.h, id, still ? 0 : Math.sin(now0 * 2 + i) * 2); else if(S.art === 'person') person(c, t.x, t.y - 3, Math.min(ch * 0.94, cw * 2.3) * mix(0.88, 1, t.h), id * 3 + 1); else ITEM[S.art](c, t.x, t.y - ch * 0.5, Math.min(cw / Math.min(1, ASP[S.art]), ch, 96) * 0.86, id); }
      if(S.art === 'fish' && !still) A.boxes.forEach(function(b, u){ for(var k = 0; k < 3; k++){ var f = (now0 * 0.35 + k / 3 + rnd(u, 4)) % 1; dot(c, b[0] + b[2] * (0.12 + 0.05 * k), b[1] + b[3] * (0.94 - 0.8 * f), 1.6, null, 'rgba(255,255,255,' + 0.7 * (1 - f) + ')'); } });
      A.boxes.forEach(function(b, u){ glass(c, b[0], b[1], b[2], b[3], A.fade); }); var B = A.boxes[0], sz = clamp(Math.min(B[2] * 0.26, B[3] * 0.2), 9, 34);
      if(hl) A.boxes.forEach(function(b, u){ var on = hl === 'group' ? j === 1 : j === 0; if(!on) return; if(hl === 'tech'){ if(u === 0) for(i = 0; i < S.m; i++){ var p = A.th[i]; c.beginPath(); c.arc(p.x, p.y - o.ch * 0.5, Math.min(o.cw, o.ch) * 0.46, 0, 7); c.lineWidth = 4; c.strokeStyle = '#F2B33D'; c.stroke(); } } else { c.beginPath(); c.roundRect(b[0] + 2, b[1] + 2, b[2] - 4, b[3] - 4, 8); c.lineWidth = 5; c.strokeStyle = '#F2B33D'; c.stroke(); } });
      if(j === 0 && A.sack > 0) A.boxes.forEach(function(b, u){ var f = clamp(A.sack * 1.6 - u / S.k * 0.6, 0, 1), e = 1 - (1 - f) * (1 - f); c.globalAlpha = Math.min(1, f * 2); sack(c, b[0] + sz * 0.5 + 5, b[1] + sz * 1.05 + 5 - (1 - e) * sz * 2, sz); c.globalAlpha = 1; });
      if(q && q.done && !S.live && q.p.type !== 'rep' && !q.p.pic.means) A.boxes.forEach(function(b, u){ var nm = q.p.pic.u + ' ' + (u + 1), px = G.nar ? 11 : 13; if(wid(c, nm, px) + px + sz * (j ? 0 : 1) + 12 > b[2]) nm = String(u + 1); chip(c, nm, b[0] + b[2] - (wid(c, nm, px) + px) / 2 - 5, b[1] + (G.nar ? 12 : 15), px, GOOD); });
      var tags = q && q.p.pic.means ? q.p.pic.means[j] : S.live && g && B[2] > (G.nar ? 50 : 62) && S.k < 16 && !(q && !q.done) ? g.u[j] : null; if(tags && A.fade >= 1) A.boxes.forEach(function(b, u){ var px = G.nar ? 11.5 : 13, tt = (B[2] > 170 && !q ? 'average ' : '') + (q && q.p.pic.means ? tags[u] : M.fixed(tags[u], 1)); chip(c, tt, b[0] + b[2] - (wid(c, tt, px) + px) / 2 - 5, b[1] + (G.nar ? 13 : 16), px, GOOD); }); c.restore();
      // the name of the side, and how many units it really has
      var story = !S.live, uw = story ? unitWord() : S.k === 1 ? w.u : w.us, l1 = story ? q && q.p.type === 'rep' ? j ? 'Another treatment' : 'One treatment' : j ? 'Without it' : 'With the treatment' : j ? X.cap(w.none) : 'Got ' + w.got, l2 = story ? q && q.p.type === 'rep' ? '' : q && (q.done || q.p.type === 'pay' || q.p.type === 'avg') ? S.k + ' ' + uw : S.k * S.m + ' ' + q.p.pic.ts : S.k + ' ' + uw + (G.nar ? '' : S.k === 1 ? ' with 30' : ', ' + S.m + ' in each'), av = S.live && !(q && !q.done) && g ? M.fixed(X.avg(g.v[j]), 1) + ' ' + w.unit : '';
      if(G.nar){ text(c, l1, x0 + 3, 13, 13.5, '#17341C'); text(c, l2 + (av ? (l2 ? ': ' : '') + av : ''), x0 + 3, 31, fit(c, l2 + ': ' + av, G.sw - 6, 12), '#2E4A2A'); } else { var px = G.W < 760 ? 13.5 : 16; text(c, l1, x0 + 4, 20, px, '#17341C'); var ww = wid(c, l1, px); if(l2) text(c, l2, x0 + 4 + ww + 12, 20.5, px * 0.88, '#2E4A2A'); if(av && G.W > 700) text(c, 'average ' + av, x0 + G.sw - 4, 20.5, px * 0.88, '#2E4A2A', 'right'); }
    }
    function siren(c, x, y, r, on){ if(on){ var g = c.createRadialGradient(x, y - r * 0.4, r * 0.2, x, y - r * 0.4, r * 2.1); g.addColorStop(0, 'rgba(255,90,50,.75)'); g.addColorStop(1, 'rgba(255,90,50,0)'); c.fillStyle = g; c.fillRect(x - r * 2.2, y - r * 2.6, r * 4.4, r * 4); } c.beginPath(); c.arc(x, y - r * 0.1, r * 0.72, Math.PI, 0); c.lineTo(x + r * 0.72, y + r * 0.35); c.lineTo(x - r * 0.72, y + r * 0.35); c.closePath(); c.fillStyle = on ? '#E8401C' : '#A9B4BE'; c.fill(); dot(c, x - r * 0.26, y - r * 0.36, r * 0.16, r * 0.24, 'rgba(255,255,255,.65)'); rr(c, x - r, y + r * 0.35, r * 2, r * 0.42, 2, '#4A5561'); }
    function board(c, j){ // one judge: what it counts, its p-value and alarm, and its tray of 100 studies
      var w = W(), g = shown(), nar = G.cb, bw = G.W / 2, x = j * bw, y = G.by, col = j ? GOOD : BAD, t = j ? g.b : g.a, ask = S.q && !S.q.done, runs = S.runs, k = runs ? Math.min(100, Math.floor(A.run + 1e-6)) : 0, on = !!t && t.p < 0.05 && !ask, px = nar ? 12 : 14, name = 'Count the ' + (j ? w.us : w.ts), n = j ? S.k : 30; if(j) box(c, x - 1, y + 10, 2, G.bh - 20, '#D8C9A2');
      var lx = nar ? x + 20 : x + 38, tx = nar ? x + 8 : x + 74, r = nar ? 10 : 17; siren(c, nar ? x + bw - 20 : lx, nar ? y + 20 : y + G.bh * 0.46, r, on); text(c, name, tx, y + (nar ? 15 : G.bh * 0.2), nar ? fit(c, name, bw - 44, 13.5) : 16, col);
      var l1 = 'n = ' + n + ' a side' + (ask ? '' : t ? (nar ? ', p ' : ',  p ') + pt(t.p) : ''), l2 = ask ? '' : !t ? 'no test is possible' : on ? 'finds an effect: false alarm' : 'finds no effect'; text(c, l1, tx, y + (nar ? 33 : G.bh * 0.46), fit(c, l1, nar ? bw - 36 : 200, px), INK); text(c, l2, tx, y + (nar ? 50 : G.bh * 0.7), fit(c, l2, nar ? bw - 14 : 200, px), on ? '#B32A0C' : INK);
      var cols = nar ? 20 : 25, rows = 100 / cols, pw = nar ? bw - 16 : Math.min(bw - 296, 420), s0 = Math.min(pw / cols, nar ? 11 : (G.bh - 44) / rows), gx = nar ? x + (bw - s0 * cols) / 2 : x + bw - s0 * cols - 16, gy = nar ? y + 62 : y + 12; if(!nar && pw < 120) return; rr(c, gx - 4, gy - 4, s0 * cols + 8, s0 * rows + 8, 6, '#8A6A3C'); rr(c, gx - 2, gy - 2, s0 * cols + 4, s0 * rows + 4, 5, '#A98654'); var bad = 0;
      for(var i = 0; i < 100; i++){ var cxx = gx + (i % cols + 0.5) * s0, cyy = gy + (Math.floor(i / cols) + 0.5) * s0; dot(c, cxx, cyy, s0 * 0.36, null, 'rgba(50,30,8,.4)'); if(i < k){ var p = runs[i][j ? 'b' : 'a'], hit = p !== null && p < 0.05, f = K.reduced() || i < k - 3 ? 1 : 0.75; if(hit) bad++; if(p === null) continue; dot(c, cxx, cyy - (f < 1 ? 4 : 0), s0 * (hit ? 0.42 : 0.36), null, hit ? '#E8401C' : '#EFE3C6'); if(hit && s0 > 9) dot(c, cxx - s0 * 0.1, cyy - s0 * 0.14, s0 * 0.12, null, 'rgba(255,255,255,.7)'); } }
      var cap = !k ? ask ? '' : 'tray for 100 studies' : j && S.k === 1 ? 'no fair count here' : bad + ' false alarm' + (bad === 1 ? '' : 's') + ' in ' + k; text(c, cap, gx + s0 * cols / 2, gy + s0 * rows + (nar ? 15 : 17), fit(c, cap, nar ? bw - 12 : 260, px), k && bad ? '#B32A0C' : INK, 'center');
    }
    function rail(c, R, lx, label, sub, marks){ var px = G.px; text(c, label, lx, R[1] - (G.nar ? 7 : 8), fit(c, label, R[0] - lx - 18, px), INK); text(c, sub, lx, R[1] + (G.nar ? 9 : 10), fit(c, sub, R[0] - lx - 18, px * 0.88), '#5B4A28'); rr(c, R[0] - 5, R[1] - 3, R[2] - R[0] + 10, 6, 3, '#C9AE78'); marks.forEach(function(m, i){ var x = railX(R, i); rr(c, x - 1.5, R[1] - 7, 3, 14, 1.5, '#8A744A'); if(m) text(c, m, x, R[1] + (G.nar ? 25 : 26), px, INK, i === 0 && m.length > 4 ? 'left' : i === 5 && m.length > 4 ? 'right' : 'center'); }); }
    function paint(){
      if(!G || !A.o) return; var c = cx, i, w = W(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = lin(c, 0, G.ry, [[0, '#DDF0D2'], [0.12, '#CBE5BC'], [1, '#93B98B']]); c.fillRect(0, 0, G.W, G.ry);
       side(c, 0); side(c, 1);
      if(G.rh || G.bh){ c.fillStyle = lin(c, G.ry, G.H, [[0, '#FFF9EA'], [1, '#F1E3C2']]); c.fillRect(0, G.ry, G.W, G.H - G.ry); box(c, 0, G.ry, G.W, 3, '#B9975A'); }
      if(G.rh){ rail(c, G.r1, G.lx[0], X.cap(w.us) + ' a side', 'same 60 ' + w.ts, X.KS.map(String)); rail(c, G.r2, G.lx[1], X.cap(w.us) + ' differ', S.icc ? Math.round(S.icc * 100) + '% of scatter' : 'all alike', ['not at all', '', '', '', '', 'a lot']); }
      if(G.bh){ if(G.rh) box(c, 0, G.by - 1, G.W, 2, '#DCCB9F'); board(c, 0); board(c, 1); }
    }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'bst-tn-k', text: 'Drag: same plants, more chambers', side: 'above', at: function(){ return G ? [railX(G.r1, X.KS.indexOf(S.k)), G.r1[1] - 14] : [0, 0]; } });
    var tour = K.tour({ key: 'bst-tn', label: 'Show me how', steps: [
      { id: 'k', text: 'Drag to spread the same plants over more chambers. Watch what each count says.', target: function(){ return hK.knob; } },
      { id: 'run', text: 'Run 100 studies. Each red peg is a study that found an effect where there is none.', target: function(){ return bRun; } },
      { id: 'i', text: 'Make all lamps alike. Now sharing a chamber does no harm, but in life you never know that.', target: function(){ return hI.knob; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ load(fromSet(X.SETS[0])); keep(); show(); } tour.start(true); }
    function show(){ sync(); if(S.live) knobs(); G = null; layout(true); words(); refHtml(); run(); }
    var ref = el('div', 'tn-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">What counts</h3><p>n is the number of things that <b>got the treatment on their own</b>, by lot. If a chamber gets the pack, its plants share the pack, the lamp and the air. They are one unit. Counting them one by one is called pseudoreplication.</p><p>The simple cure: average the plants of each chamber, then compare the averages. More plants make each average more exact. They do not make more chambers.</p>' +
        '<h3 class="ls-title-l">False alarms in 100 when plants are counted</h3>' + T.dataTable(['Chambers a side', 'All alike', '10% of scatter', '30%', '50%'], X.KS.map(function(k, i){ return [String(k)].concat([0, 1, 3, 5].map(function(j){ return String(X.ALARM[j][i]); })); }), 'The pack does nothing, 30 plants a side, α = 0.05') + '<p>Counting chambers stays near 5 everywhere. With one chamber a side there is no test at all. (20,000 studies for each number.)</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All studies are invented. Plants and chambers scatter in the shape of a normal curve, and every chamber holds equally many plants. The share of the scatter that lies between chambers (the intraclass correlation) runs from 0 to 50%. Real shares differ from study to study. A brighter lamp, clearer water or a lighter nest marks a chamber, tank or litter where everything grows better.</p><p>Both judges use a pooled t-test. A mixed model that is told which plants belong together would do as well as averaging.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'tn-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function hides(p){ return /what|can|slip/.test(p.type); } // the picture must not count the units for the student: they stand together until the answer, then the walls go up
    function openQ(){
      var q = S.q, p = q.p, c = p.pic, num = null, inp = null, typed = !p.options; load(c.live ? { art: c.kind, k: c.k, m: X.N / c.k, icc: c.icc, L: X.fromSeed(c.seed), runs: null, set: null, live: true } : { art: c.art, k: q.done || !hides(p) ? c.k : 1, m: q.done || !hides(p) ? c.m : c.k * c.m, icc: 0, L: null, runs: null, set: null, live: false });
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'tn-form'), msg = el('div', 'tn-msg'), sol = el('ol', 'tn-sol'), act = el('div', 'tn-act'), ops = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; if(num) num.classList.remove('is-no'); ops.forEach(function(l){ l.classList.remove('is-no'); }); }
      if(typed){ num = el('label', 'tn-num', '<span class="tn-lab">' + (p.type === 'what' ? 'Units in each group' : { t: 't', df: 'Degrees of freedom', se: 'Standard error' }[p.ask]) + '</span><span class="tn-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></span>'); inp = num.querySelector('input'); form.appendChild(num); form.addEventListener('input', clear); }
      else { var fs = el('fieldset', 'tn-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'tn-op', '<input type="radio" name="tn-op" value="' + o.key + '"><span>' + X.cap(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); if(o.k) l.inp.addEventListener('change', function(){ see(o); }); }); form.appendChild(fs); } form.addEventListener('change', clear);
      function see(o){ if(S.q !== q) return; S.k = o.k; S.m = o.m; if(A.th.length !== 2 * o.k * o.m) A.th = []; kick(); } // a plan that is tapped is built in the picture
      var chk = el('button', 'tk2-btn tk2-btn-pri tn-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); A.th = []; show();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, typed ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(num) num.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        var kt = typed ? p.tol < 0.02 ? String(p.key) : M.fixed(p.key, 2) : ''; if(typed){ if(shown) inp.value = kt; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } var right = typed ? null : p.options.filter(function(o){ return o.key === p.answer; })[0], ans = typed ? kt + (p.type === 'what' ? ' ' + p.pic.us : '') : X.cap(right.t);
        Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'tn-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('biostatistics-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(right && right.k && (S.k !== right.k || S.m !== right.m)) see(right); if(hides(p)){ S.k = p.pic.k; S.m = p.pic.m; } if(p.pic.live) hundred(); else kick(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); if(!S.q) keep(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; A.th = []; load(EX); if(S.runs) A.run = 100; show(); cue.show(); }
      if(user) T.event('biostatistics-tool-mode', { tool: SLUG, mode: m });
    }
    load(fromSet(X.SETS[0])); keep();
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'tn-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    var wasShort = short(); window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); if(wasShort !== short()){ wasShort = short(); sync(); } layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__tn = { S: S, A: A, G: function(){ return G; }, settled: settled };
  });
})();
