/* Third Variable Lab (intropsychology/tools/third-variable-lab.html): docs/tools-v2-third-variable-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: one cloud of dots can come from three stories. Hold the third thing still and see which survives.

   48 drawn towns (children, fires, players, streets) stand on the ground, which is the graph: further right is more A, further up
   more B. A gate keeps only some sizes; the others sink into mist. In the second tab a coin sets A, and B follows or does not.
   U holds what is drawn (g: 0 in the mist to 1 there; t: how far the coin has set A). The line and r are computed from the same
   things, weighted by g, so picture and number agree at every moment of a change.
   Model: IpsMath.confounding (shared with other courses) and IpsMath.thirdVariableLab. Kit: LevlKit2 on the Tool Studio.
   To adapt it: change CASES and words in the math file, and PAINT here. */
(function(){
  'use strict';
  var T = window.IpsTools, M = window.IpsMath, K = window.LevlKit2, C = M && M.confounding, X = M && M.thirdVariableLab;
  if(!T || !X) return;
  var SLUG = 'third-variable-lab', PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2230', LINK = '#5B2A86', ZED = '#B24A00', HEADS = '#C98A00', TAILS = '#56636F'; // the link, the third variable, the two sides of the coin: one color each. A picture keeps its colors in dark mode.

  /* ================================================================ PAINT: the things. Each is painted once per size, feet at (0, 0), in its own units */
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, p, col){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, rx, ry == null ? rx : ry, 0, 0, 7); c.fillStyle = col; c.fill(); }
  var WALL = ['#FFF3DC', '#F7DFC2', '#F3E9E0', '#FFE7B8', '#E9EEF2'], ROOF = ['#C4532F', '#A8402A', '#8E4B32', '#D06A3A', '#6D5A78'];
  function house(c, x, y, w, h, i, night){ // front wall, side wall, two roof faces
    var d = w * 0.3, wa = night ? '#6C6A8C' : WALL[i % 5], ro = night ? '#3E3A5C' : ROOF[i % 5]; box(c, x, y - h, w, h, wa); poly(c, [x + w, y, x + w + d, y - d * 0.4, x + w + d, y - h - d * 0.4, x + w, y - h], night ? '#55527A' : '#D9C3A2');
    poly(c, [x - 1, y - h, x + w / 2, y - h - w * 0.52, x + w + 1, y - h], wa); poly(c, [x + w / 2, y - h - w * 0.52, x + w / 2 + d, y - h - w * 0.52 - d * 0.4, x + w + d + 1, y - h - d * 0.4, x + w + 1.5, y - h + 0.5], ro); c.strokeStyle = ro; c.lineWidth = Math.max(1, w * 0.1); c.beginPath(); c.moveTo(x - 1.5, y - h + 0.5); c.lineTo(x + w / 2, y - h - w * 0.52); c.lineTo(x + w + 1, y - h + 0.5); c.stroke();
    box(c, x + w * 0.14, y - h * 0.72, w * 0.24, h * 0.34, night ? '#FFD66B' : '#6FA9CC'); box(c, x + w * 0.58, y - h * 0.62, w * 0.26, h * 0.62, night ? '#2C2947' : '#7A4A2B');
  }
  function block(c, x, y, w, h, i){ var d = w * 0.35, j, k, col = ['#C9D6E2', '#E3D7C6', '#B9C8D8', '#DDE4EA'][i % 4]; box(c, x, y - h, w, h, col); poly(c, [x + w, y, x + w + d, y - d * 0.4, x + w + d, y - h - d * 0.4, x + w, y - h], '#93A5B6'); poly(c, [x, y - h, x + d, y - h - d * 0.4, x + w + d, y - h - d * 0.4, x + w, y - h], '#F1F5F8'); for(j = 0; j < Math.floor(h / 6) - 1; j++) for(k = 0; k < 3; k++) box(c, x + w * (0.12 + 0.3 * k), y - h + 4 + j * 6, w * 0.17, 3, (i + j + k) % 4 ? '#4F789B' : '#FFE08A'); }
  function tree(c, x, y, h){ box(c, x - h * 0.06, y - h * 0.4, h * 0.12, h * 0.4, '#6E4C2E'); dot(c, x, y - h * 0.62, h * 0.3, h * 0.36, '#3E7D3C'); dot(c, x - h * 0.08, y - h * 0.72, h * 0.19, h * 0.2, '#6FAE55'); }
  function church(c, x, y, s){ box(c, x, y - 20 * s, 9 * s, 20 * s, '#FFF8EA'); poly(c, [x - 1, y - 20 * s, x + 4.5 * s, y - 36 * s, x + 9 * s + 1, y - 20 * s], '#4C6C86'); box(c, x + 9 * s, y - 13 * s, 14 * s, 13 * s, '#F4E8D2'); poly(c, [x + 8 * s, y - 13 * s, x + 12 * s, y - 20 * s, x + 22 * s, y - 20 * s, x + 25 * s, y - 13 * s], '#A8402A'); dot(c, x + 4.5 * s, y - 15 * s, 1.8 * s, 2.3 * s, '#5D88A8'); }
  var TW = [46, 66, 90, 118, 146], TH = [34, 46, 60, 78, 98];
  function town(c, k, v){
    var w = TW[k], i, rows = [1, 2, 2, 3, 3][k], n = [2, 2, 4, 5, 6][k], b = 0; dot(c, 0, -w * 0.1, w * 0.5, w * 0.16, 'rgba(24,50,20,.28)'); dot(c, 0, -w * 0.12, w * 0.48, w * 0.145, k > 2 ? '#C9C2A6' : '#B9CF86');
    for(var r = rows - 1; r >= 0; r--){ var y = -w * 0.045 - r * [0, 9, 10, 9, 10][k], span = w * (0.8 - r * 0.08), m = n - (r % 2); for(i = 0; i < m; i++){ var x = -span / 2 + span * (i + 0.5) / m - 7 + (rnd(i + r * 7 + v * 13, k) - 0.5) * 3, q = rnd(i * 3 + r + v, k + 4); b++;
      if(k >= 3 && r > 0 && Math.abs(i - m / 2 + 0.5) < (k === 4 ? 2.1 : 1)) block(c, x, y, 11, (k === 4 ? 34 : 24) + q * (k === 4 ? 32 : 12) + (r === 2 && k === 4 ? 8 : 0), b + v); else if(k === 2 && r === 1 && i === 1) church(c, x, y, 0.95); else if(q < 0.16) tree(c, x + 6, y, 15); else house(c, x, y, 10.5, 8.5, b + v); } }
    tree(c, w * 0.42, -w * 0.05, 14); if(k !== 0) tree(c, -w * 0.44, -w * 0.08, 13);
  }
  function flame(c, x, y, h, f, i){ var w = h * 0.42, s = Math.sin(f * 2.1 + i * 1.7) * w * 0.3; [['#E8451C', 1], ['#FF9320', 0.72], ['#FFE36B', 0.42]].forEach(function(q){ var a = q[1]; c.beginPath(); c.moveTo(x - w * 0.5 * a, y); c.bezierCurveTo(x - w * 0.9 * a, y - h * 0.4 * a, x - w * 0.15 * a + s * 0.3, y - h * 0.5 * a, x + s * a, y - h * a); c.bezierCurveTo(x + w * 0.2 * a + s * 0.3, y - h * 0.6 * a, x + w * 0.95 * a, y - h * 0.35 * a, x + w * 0.5 * a, y); c.closePath(); c.fillStyle = q[0]; c.fill(); }); }
  function fire(c, k, v, f){
    var i, w = [16, 26, 32, 40, 54][k], h = [15, 14, 20, 30, 52][k], n = [1, 1, 2, 3, 4][k], F = [17, 22, 27, 34, 42][k]; dot(c, 0, -1, w * 0.85, w * 0.2, 'rgba(20,10,5,.35)');
    for(i = 0; i < k + 1; i++) dot(c, -w * 0.3 + i * w * 0.18 + Math.sin(f + i) * 2, -h - F * (0.7 + i * 0.22), (5 + i * 2.2) * (0.7 + k * 0.14), null, 'rgba(60,54,60,' + (0.42 - i * 0.05) + ')');
    if(k === 0){ poly(c, [-7, -14, 7, -14, 5.5, 0, -5.5, 0], '#5D6F7C'); box(c, -8, -16, 16, 3, '#43535F'); flame(c, 0, -14, F, f, v); return; }
    if(k === 4) block(c, -w / 2, 0, w * 0.8, h, v); else house(c, -w / 2, 0, w * 0.8, h * 0.8, v); for(i = 0; i < n; i++) flame(c, -w * 0.32 + i * w * 0.72 / Math.max(1, n - 0.6), -h * (i % 2 ? 0.95 : 0.62), F * (0.85 + rnd(i, v) * 0.4), f, i + v); flame(c, w * 0.05, -2, F * 0.5, f, 9);
  }
  function lamp(c, x, y, h){ box(c, x - 0.9, y - h, 1.8, h, '#1E2036'); box(c, x - 3, y - 1.5, 6, 1.5, '#1E2036'); poly(c, [x - 3.4, y - h + 1, x - 2.2, y - h - 6, x + 2.2, y - h - 6, x + 3.4, y - h + 1], '#8D90B4'); box(c, x - 3, y - h - 7.6, 6, 1.8, '#1E2036'); }
  function street(c, k, v){ var n = k + 1, w = n * 24, i; dot(c, 0, -2, w * 0.56 + 6, 6, 'rgba(12,14,40,.4)'); box(c, -w / 2 - 6, -3, w + 12, 3.4, '#4A4A66'); for(i = 0; i < n; i++) house(c, -w / 2 + i * 24 + 2, -3, 14, 15, i + v, true); for(i = 0; i < n; i++) lamp(c, -w / 2 + i * 24 + 21.5, -1, 22); }
  function road(c, k, v){ var n = k + 1, w = n * 24, i; dot(c, 0, -2, w * 0.56 + 6, 7, 'rgba(24,50,20,.25)'); box(c, -w / 2 - 6, -3, w + 12, 3.6, '#A9A595'); for(i = 0; i < n; i++){ house(c, -w / 2 + i * 24 + 2, -3, 14, 14, i + v); if((i + v) % 2) tree(c, -w / 2 + i * 24 + 22, -2, 15); } }
  function day(c, k, v){ dot(c, 0, -1, 17, 3.4, 'rgba(20,30,40,.25)'); box(c, -15, -38, 30, 37, '#FFFDF6'); box(c, -15, -38, 30, 10, '#B4413C'); c.strokeStyle = '#7B8794'; c.lineWidth = 1.2; c.strokeRect(-15, -38, 30, 37); [-8, 8].forEach(function(x){ box(c, x - 1.3, -42, 2.6, 7, '#5C6873'); }); c.fillStyle = '#2B3743'; c.font = '900 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(1 + (v * 7 + k * 5) % 28), 0, -14); }
  function hall(c, k){ var s = 0.75 + k * 0.13; c.save(); c.scale(s, s); dot(c, 0, -1, 32, 6, 'rgba(20,30,20,.28)'); box(c, -27, -24, 54, 23, '#F1E3C6'); poly(c, [-31, -24, 0, -40, 31, -24], '#D8BF93'); poly(c, [-24, -26, 0, -37, 24, -26], '#EFE0C2'); for(var i = 0; i < 5; i++){ box(c, -24 + i * 10.6, -23, 5, 21, '#FFFBF0'); if(i < 4) box(c, -18.6 + i * 10.6, -20, 4.6, i === 1 || i === 2 ? 18 : 10, i === 1 || i === 2 ? '#7A4A2B' : '#6FA9CC'); } box(c, -31, -3, 62, 3, '#C9B58E'); c.restore(); }
  // drawn people (assets/course/people/, scripts/people/drawn) with something in their hands
  var BASE = (function(){ var s = document.querySelector('script[src*="scene-fx"]'); return (s ? s.src : '../../assets/course/').replace(/scene-fx.*$/, '') + 'people/'; })(), PIC = {}, LOADED = null; // LOADED: paint again once a person's picture is there
  function pic(n){ var p = PIC[n]; if(!p){ p = PIC[n] = new Image(); p.onload = function(){ if(LOADED) LOADED(); }; p.src = BASE + n + '.webp'; } return p.complete && p.naturalWidth ? p : null; }
  var FOLK = { reader: [['child-cK', 'girl-cL', 'child-cK']], player: [['child-cK', 'girl-cL', 'child-cK'], ['female-cF', 'adult-cA', 'female2-cG'], ['adult2-cC', 'female2-cF', 'adult-cB'], ['adult3-cD', 'female-cH', 'adult3-cE'], ['adultold-cE', 'femaleold-cH', 'adultold-cE']], ages: [['female-cF', 'adult-cA', 'female2-cG'], ['adult2-cC', 'female2-cF', 'adult-cB'], ['adult3-cD', 'female-cH', 'adult3-cE'], ['adultold-cE', 'femaleold-cH', 'adultold-cE'], ['femaleold-cH', 'adultold-cE', 'femaleold-cH']], adults: [['adult-cA', 'female2-cG', 'adult2-cC', 'female-cF', 'adult3-cD', 'female2-cF', 'adult-cB', 'female-cH']], young: [['girl-cL', 'child-cK', 'adult-cA', 'female-cF', 'female2-cG', 'child-cK']], old: [['adultold-cE', 'femaleold-cH']] };
  function folk(c, name, h){ var im = pic(name); dot(c, 0, -1, h * 0.17, h * 0.035, 'rgba(14,30,24,.3)'); if(im) c.drawImage(im, -h * im.naturalWidth / im.naturalHeight / 2, -h, h * im.naturalWidth / im.naturalHeight, h); }
  function reader(c, k, v){ var h = [48, 56, 64, 73, 82][k], y = -h * 0.56, w = h * 0.2, col = ['#2F6690', '#B4413C', '#3E7D3C'][v % 3]; folk(c, FOLK.reader[0][v % 3], h); poly(c, [-w - 1.5, y - w * 0.7, 0, y - w * 0.45, w + 1.5, y - w * 0.7, w + 1.5, y + w * 0.75, 0, y + w, -w - 1.5, y + w * 0.75], col); poly(c, [-w, y - w * 0.85, 0, y - w * 0.55, 0, y + w * 0.75, -w, y + w * 0.5], '#FFFDF4'); poly(c, [w, y - w * 0.85, 0, y - w * 0.55, 0, y + w * 0.75, w, y + w * 0.5], '#EFE9D6'); }
  function kid(c, k, v){ folk(c, FOLK.reader[0][v % 3], [48, 56, 64, 73, 82][k]); }
  function player(c, k, v){ var h = [58, 80, 82, 82, 80][k]; folk(c, FOLK.player[k][v % 3], h); var x = h * 0.1, y = -h * 0.7, s = h / 80; c.save(); c.translate(x, y); c.rotate(-0.5); c.scale(s, s); box(c, 6, -1.6, 15, 3.2, '#3A2113'); dot(c, -5, 0, 7.4, 6.2, '#A5521F'); dot(c, 4, 0, 5.8, 5, '#B8622A'); dot(c, -5, 0, 3.6, 2.8, '#C97A3C'); c.strokeStyle = '#F6E8C8'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-8, 0); c.lineTo(19, 0); c.stroke(); c.strokeStyle = '#4A2A14'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-3, -15); c.lineTo(3, 17); c.stroke(); c.restore(); }
  var HOWBIG = { town: [TW, TH], fire: [[30, 40, 50, 62, 84], [44, 52, 66, 90, 132]], reader: [[40, 44, 48, 52, 56], [52, 60, 68, 77, 86]], player: [[48, 56, 56, 56, 56], [62, 84, 86, 86, 84]], ages: [[46, 46, 46, 46, 46], [84, 84, 84, 84, 84]], person: [[46, 46, 46, 46, 46], [84, 84, 84, 84, 84]], street: [[42, 66, 90, 114, 138], [44, 44, 44, 44, 44]], road: [[42, 66, 90, 114, 138], [36, 36, 36, 36, 36]], kid: [[24, 28, 32, 36, 40], [52, 60, 68, 77, 86]], day: [[36, 36, 36, 36, 36], [44, 44, 44, 44, 44]], home: [[34, 34, 34, 34, 34], [32, 32, 32, 32, 32]], hall: [[50, 58, 66, 74, 82], [34, 39, 44, 50, 55]] };
  function draw(art, c, k, v, f, who){
    if(art === 'town') town(c, k, v); else if(art === 'fire') fire(c, k, v, f); else if(art === 'reader') reader(c, k, v); else if(art === 'player') player(c, k, v); else if(art === 'street') street(c, k, v); else if(art === 'road') road(c, k, v); else if(art === 'kid') kid(c, k, v); else if(art === 'day') day(c, k, v); else if(art === 'hall') hall(c, k);
    else if(art === 'home'){ dot(c, 4, -1, 17, 4, 'rgba(20,40,20,.28)'); house(c, -12, 0, 21, 17, v); tree(c, 15, 0, 16); }
    else if(art === 'ages') folk(c, FOLK.ages[k][v % 3], 80); else { var L = FOLK[who][0]; folk(c, L[(v * 5 + k * 3) % L.length], /child|girl/.test(L[(v * 5 + k * 3) % L.length]) ? (who === 'young' ? 74 : 62) : 80); }
  }
  var LAND = { town: { sky: ['#8EC9E8', '#E3F3F2'], hill: '#7FAE6B', g: ['#A9C879', '#8DB35E'], kind: 'field' }, reader: { sky: ['#7A5132', '#8D6240'], g: ['#F1DEBB', '#E2C798'], kind: 'floor', shelf: 1 }, fire: { sky: ['#4A3A56', '#E8935B'], hill: '#5A4650', g: ['#C9AE8C', '#A68A6B'], kind: 'field' }, player: { sky: ['#6B1F2A', '#8E2F38'], g: ['#E3B981', '#C99658'], kind: 'floor', drape: 1 }, street: { sky: ['#0F1238', '#1C2150'], g: ['#1C2150', '#E0A272'], kind: 'dusk', stars: 1 }, plain: { sky: ['#CFE3EE', '#EEF6F6'], hill: '#A9C6B4', g: ['#E4EBDD', '#CBD8C2'], kind: 'field' } };

  LAND.road = LAND.town; LAND.kid = LAND.reader;

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var tab = 'gate', caseAt = 0, S = { mode: 'explore', q: null, st: null }, dpr = 1, font = 'sans-serif', bg = null;
    function live0(c, cloud){ return { c: c, cloud: cloud || X.make(c), lo: 0, hi: 4, t: 0, tab: 'gate' }; }
    var EX = X.CASES.map(function(c){ return live0(c); }); S.st = EX[0];

    /* ---- the stage */
    var WHY = { gate: 'They go together. But why?', step: 'Let a coin decide, and see what follows' };
    var stage = el('div', 'tv-stage'), head = K.head({ purpose: WHY.gate, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'gate', items: [{ value: 'gate', label: 'Hold it still', short: 'Hold it still' }, { value: 'step', label: 'Step in', short: 'Step in' }], onChange: function(v){ setTab(v); } });
    var row = el('div', 'tv-cases'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'What to look at');
    X.CASES.forEach(function(c, i){ var b = el('button', 'tv-case', c.chip); b.type = 'button'; b.setAttribute('aria-pressed', i ? 'false' : 'true'); b.addEventListener('click', function(){ pickCase(i); }); row.appendChild(b); });
    var again = el('button', 'tv-case tv-again', K.icon('again') + '<span>Start again</span>'); again.type = 'button'; again.setAttribute('aria-label', 'Start again'); again.addEventListener('click', function(){ var o = S.st; o.lo = 0; o.hi = 4; o.t = 0; first(); sync(); go2(); }); row.appendChild(again);
    var scene = el('div', 'tv-scene', '<svg class="tv-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="tv-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var signs = el('div', 'tv-signs'), SG = {}; signs.setAttribute('role', 'group'); signs.setAttribute('aria-label', 'Three stories that could make the link'); signs.appendChild(el('p', 'tv-signs-h', 'Which story fits?'));
    function DIA(k){ var a = [13, 38], b = [51, 38], z = [32, 11], L = { ab: [[21, 38, 41, 38]], ba: [[43, 38, 23, 38]], z: [[26, 17, 17, 29], [38, 17, 47, 29]] }[k]; return '<svg class="tv-dia" viewBox="0 0 64 50" aria-hidden="true">' + (k === 'z' ? '<circle cx="' + z[0] + '" cy="' + z[1] + '" r="7.5" class="z"/>' : '') + '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="7.5"/><rect x="' + (b[0] - 7) + '" y="' + (b[1] - 7) + '" width="14" height="14" rx="3"/>' + L.map(function(q){ var t = Math.atan2(q[3] - q[1], q[2] - q[0]), x = q[2], y = q[3]; return '<path d="M' + q[0] + ' ' + q[1] + 'L' + x + ' ' + y + 'M' + (x - 7 * Math.cos(t - 0.6)) + ' ' + (y - 7 * Math.sin(t - 0.6)) + 'L' + x + ' ' + y + 'L' + (x - 7 * Math.cos(t + 0.6)) + ' ' + (y - 7 * Math.sin(t + 0.6)) + '"/>'; }).join('') + '</svg>'; }
    ['ab', 'ba', 'z'].forEach(function(k){ var d = el('div', 'tv-sign is-' + k); d.innerHTML = DIA(k) + '<span class="tv-sg-w"><span class="tv-sg-t"></span><em></em></span>'; signs.appendChild(d); SG[k] = d; }); scene.appendChild(signs);
    var below = el('div', 'tv-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'tv-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- the controls on the picture: two gate posts, and the coin */
    function post(which, label, a, b){ return K.drag(layer, { key: 'ips-tv-gate', label: label, min: 0, max: 4, step: 1, value: which === 'lo' ? 0 : 4, track: [a, 0, b, 0], chip: false, valuetext: function(v){ return stepName(v); }, onInput: function(v){ var o = S.st; v = which === 'lo' ? Math.min(v, o.hi) : Math.max(v, o.lo); if(o[which] !== v){ o[which] = v; touched(); go2(); } (which === 'lo' ? kL : kR).value(v); if(o.lo === o.hi) tour.did('gate'); } }); }
    var kL = post('lo', 'Left gate post: the smallest kept', 0, 1), kR = post('hi', 'Right gate post: the largest kept', 0, 1);
    var kT = K.drag(layer, { key: 'ips-tv-coin', label: 'Who decides, from as it was to set by the coin', min: 0, max: 10, step: 1, value: 0, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v === 0 ? 'as it was' : v === 10 ? 'set by the coin' : v * 10 + ' percent set by the coin'; }, onInput: function(v){ S.st.t = v / 10; touched(); if(v === 10) tour.did('coin'); go2(); } });
    kL.el.classList.add('is-gate'); kR.el.classList.add('is-gate'); kT.el.classList.add('is-coin');
    function stepName(k){ var c = S.st.c; return c.steps ? c.steps[k] : String(k + 1); }
    function touched(){ first(); if(S.q) S.q.touched(); }
    function first(){ cue.hide(true); cue2.hide(true); }
    function lanes(){ var q = S.q; if(q) return q.p.type === 'mystery' ? ['gate', 'coin'] : q.p.type === 'inside' ? ['gate'] : []; return [tab === 'gate' ? 'gate' : 'coin']; }
    function knobs(){ var q = S.q; if(q) return q.p.type === 'mystery' || q.p.type === 'inside' && q.done; return true; }
    function sync(){ var L = lanes(), on = knobs(), o = S.st; kL.hide(!on || L.indexOf('gate') < 0); kR.hide(!on || L.indexOf('gate') < 0); kT.hide(!on || L.indexOf('coin') < 0); kL.value(o.lo); kR.value(o.hi); kT.value(Math.round(o.t * 10)); place(); }

    /* ================================================================ layout */
    var G = null, SPR = {}; LOADED = function(){ SPR = {}; if(G) paint(); };
    function narrow(){ return window.innerWidth < 1000; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600, n = lanes().length;
      if(S.q){ scene.style.height = ((ph ? 268 : 380) + n * (ph ? 86 : 112)) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.4) - (ph ? 88 : 96)), ph ? 470 : 520, ph ? 600 : 760) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, L = lanes(), g = { W: W, H: H, nar: nar, L: L }, sg = !S.q, col = sg && W >= 760, lh = nar ? 86 : 112; signs.hidden = !sg; signs.classList.toggle('is-col', col);
      var right = col ? 232 : 0, foot = sg && !col ? (nar ? 104 : 92) : 0; g.lane = {}; L.forEach(function(n, i){ g.lane[n] = { y: i * lh, h: lh }; }); g.top = L.length * lh;
      g.x0 = 0; g.x1 = W - right; g.y0 = g.top; g.y1 = H - foot; g.row = nar ? 34 : 42; g.foot = nar ? 28 : 34; g.fx0 = nar ? 12 : 26; g.fx1 = g.x1 - (nar ? 12 : 26); g.fy0 = g.y0 + g.row + (nar ? 10 : 14); g.fy1 = g.y1 - g.foot - 4;
      g.u = clamp(Math.sqrt((g.fx1 - g.fx0) * (g.fy1 - g.fy0)) / 940, 0.4, 0.86);
      if(col){ signs.style.cssText = 'right:0;top:' + g.y0 + 'px;bottom:0;width:' + right + 'px'; } else signs.style.cssText = 'left:0;right:0;bottom:0;height:' + foot + 'px';
      if(g.lane.gate){ var y = g.lane.gate.y, a = nar ? 26 : W < 900 ? 200 : 260, b = W - (nar ? 26 : 34); g.gx0 = a; g.gw = (b - a) / 5; g.gy = y + (nar ? 54 : 58); }
      if(g.lane.coin){ g.cy = g.lane.coin.y + (nar ? 54 : 56); g.cx0 = nar ? 92 : 400; g.cx1 = W - (nar ? 74 : 190); }
      G = g; bg = null; SPR = {}; place(); paint(); showSigns();
    }
    function sX(x){ return mix(G.fx0, G.fx1, (x + 2.75) / 5.5); }
    function sY(y){ var m = A.yr; return mix(G.fy1, G.fy0, (y + m) / (2 * m)); }
    function place(){ if(!G) return; if(G.lane.gate){ kL.place([G.gx0, G.gy, G.gx0 + 4 * G.gw, G.gy]); kR.place([G.gx0 + G.gw, G.gy, G.gx0 + 5 * G.gw, G.gy]); } if(G.lane.coin) kT.place([G.cx0, G.cy, G.cx1, G.cy]); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); }

    /* ================================================================ what is drawn, on its way to what is set */
    var A = { yr: 2.5, u: [], t: 0, lo: 0, hi: 5 }, raf = 0, last = 0, now0 = 0, seen = true, wordsAt = 0, was = true;
    function goal(u){ var o = S.st; return u.k >= o.lo && u.k <= o.hi ? 1 : 0; }
    function reset(){ var o = S.st; A.yr = Math.max.apply(null, o.cloud.concat(C.push(o.cloud, 1)).map(function(u){ return Math.abs(u.y); })) + 0.22; A.u = o.cloud.map(function(u){ return { u: u, g: goal(u), w: 0, r: rnd(u.i, 7) }; }); A.t = o.t; A.lo = o.lo; A.hi = o.hi + 1; }
    function now(){ var P = C.push(S.st.cloud, ease(A.t)), L = A.u.map(function(a){ var p = P[a.u.i]; return { x: p.x, y: p.y, k: p.k, coin: p.coin, i: p.i, g: a.g }; }); return L; }
    function W8(u){ return u.g; }
    function settled(){ return A.t === S.st.t && A.lo === S.st.lo && A.hi === S.st.hi + 1 && A.u.every(function(a){ return a.g === goal(a.u); }); }
    function go2(){ A.u.forEach(function(a){ a.w = now0 + a.r * 0.28; }); if(K.reduced()){ reset(); paint(); words(); return; } was = false; run(); words(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(v, t, d){ return v < t ? Math.min(t, v + d) : Math.max(t, v - d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt; var o = S.st;
      A.t = near(A.t, o.t, dt / 0.9); A.lo = near(A.lo, o.lo, dt * 9); A.hi = near(A.hi, o.hi + 1, dt * 9); A.u.forEach(function(a){ var q = goal(a.u); if(a.g !== q && now0 >= a.w) a.g = near(a.g, q, dt / 0.55); });
      paint(); var ok = settled(); if(ok !== was || (!ok && now0 - wordsAt > 0.12)){ was = ok; wordsAt = now0; words(); } if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }

    /* ---- words: the line under the picture and the three signs say only what the picture shows at this moment */
    function words(){
      var o = S.st, r = C.corr(now(), W8), c = o.c; cv.setAttribute('aria-label', describe(r)); if(S.q) return; o.tab = tab;
      cause.say(X.sentence(c, o.cloud, { tab: tab, t: o.t, lo: tab === 'step' ? 0 : o.lo, hi: tab === 'step' ? 4 : o.hi, moving: !settled() }, r));
      showSigns(); if(settled()) say(cause.el.textContent);
    }
    function showSigns(){
      if(S.q) return; var o = S.st, c = o.c, E = settled() ? X.stories(o.cloud, tab === 'step' ? { t: o.t } : { lo: o.lo, hi: o.hi }) : { ab: 'ok', ba: 'ok', z: 'ok' }, R = C.read(o.cloud, o.lo, o.hi), step = tab === 'step' && o.t === 1;
      var W = { ok: 'possible', yes: 'shown', part: R.verdict === 'turned' ? 'hid the link' : 'one part of it', out: step ? 'ruled out' : 'not needed' };
      SG.ab.querySelector('.tv-sg-t').innerHTML = '<b class="is-a">' + c.a + '</b> <i>→</i> <b class="is-b">' + c.b + '</b>'; SG.ba.querySelector('.tv-sg-t').innerHTML = '<b class="is-b">' + c.b + '</b> <i>→</i> <b class="is-a">' + c.a + '</b>'; SG.z.querySelector('.tv-sg-t').innerHTML = '<b class="is-z">' + c.z + '</b> <i>→</i> <b>both</b>';
      ['ab', 'ba', 'z'].forEach(function(k){ var d = SG[k], v = E[k]; d.setAttribute('data-v', v); d.querySelector('em').textContent = k === 'z' && v === 'yes' ? 'made the link' : k === 'z' && v === 'out' ? 'not the reason' : W[v]; });
    }
    function describe(r){ var o = S.st, c = o.c, n = Math.round(A.u.reduce(function(a, b){ return a + b.g; }, 0)); return 'A graph on the ground: ' + n + ' ' + (c.who || 'cases') + '. To the right: ' + c.ax + '. Up: ' + c.ay + '. Correlation r = ' + X.f2(r) + '.'; }

    /* ================================================================ painting */
    function sprite(art, k, v, f, who){
      var id = art + k + '|' + v + '|' + f + who; if(SPR[id]) return SPR[id]; var B = HOWBIG[art], u = G.u, w = B[0][k] * u + 10, h = B[1][k] * u + 10, c0 = document.createElement('canvas'), c = c0.getContext('2d'); c0.width = Math.ceil(w * dpr); c0.height = Math.ceil(h * dpr);
      c.scale(dpr, dpr); c.translate(w / 2, h - 5); c.scale(u, u); draw(art, c, k, v, f, who); return (SPR[id] = { c: c0, w: w, h: h, up: B[1][k] * u });
    }
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; }
    function pill(c, t, x, y, px, col, side, solid){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.3, h = px * 1.75, x0 = clamp(side > 0 ? x : side < 0 ? x - w : x - w / 2, 3, G.W - w - 3); c.beginPath(); c.roundRect(x0, y - h / 2, w, h, h / 2); c.fillStyle = solid ? col : '#FFFDF6'; c.fill(); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); c.fillStyle = solid ? '#fff' : col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x0 + px * 0.65, y + 0.7); return [x0, x0 + w]; }
    function stroke(c, p, col, w, dash){ c.beginPath(); c.setLineDash(dash || []); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); c.setLineDash([]); }
    function art(){ return S.st.c.art; }
    function whoOf(){ var w = S.st.c.who; return /children/.test(w) ? 'young' : /teen|student/.test(w) ? 'young' : /older/.test(w) ? 'old' : 'adults'; }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, L = LAND[art()] || LAND.plain, i, j, g, y0 = G.y0, y1 = G.y1; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, Math.max(40, y0)); g.addColorStop(0, L.sky[0]); g.addColorStop(1, L.sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, y0 + 2);
      if(L.stars) for(i = 0; i < W / 9; i++) dot(c, rnd(i, 1) * W, rnd(i, 2) * (y0 + (y1 - y0) * 0.35), 0.6 + rnd(i, 3), null, 'rgba(255,255,255,' + (0.3 + rnd(i, 4) * 0.6) + ')');
      if(L.hill && y0){ c.fillStyle = L.hill; c.beginPath(); c.moveTo(0, y0 + 2); for(i = 0; i <= 12; i++) c.quadraticCurveTo(W * (i - 0.5) / 12, y0 - 8 - rnd(i, 6) * 24, W * i / 12, y0 - 6 - rnd(i, 7) * 8); c.lineTo(W, y0 + 2); c.fill(); }
      if(L.shelf) for(i = 0; i < W / 9; i++){ var bh = 20 + rnd(i, 3) * 12; box(c, i * 9, y0 - bh, 7.6, bh, ['#B4413C', '#2F6690', '#3E7D3C', '#D9A441', '#6D5A78', '#E6D3AE'][Math.floor(rnd(i, 5) * 6)]); }
      if(L.drape) for(i = 0; i < W / 26; i++){ g = c.createLinearGradient(i * 26, 0, i * 26 + 26, 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(0.5, 'rgba(255,170,170,.16)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = g; c.fillRect(i * 26, 0, 26, y0); }
      c.save(); c.beginPath(); c.rect(0, y0, W, H - y0); c.clip(); g = c.createLinearGradient(0, y0, 0, L.kind === 'dusk' ? y1 : H); g.addColorStop(0, L.g[0]); if(L.kind === 'dusk') g.addColorStop(0.55, '#6B5689'); g.addColorStop(1, L.g[1]); c.fillStyle = g; c.fillRect(0, y0, W, H - y0);
      if(L.kind === 'field'){ // soft fields with furrows, hedges between them, tufts of grass
        var bw = W / 5, bh = (H - y0) / 3, jx, m; for(i = 0; i < 24; i++){ var cxp = (i % 6 + (Math.floor(i / 6) % 2) * 0.45 - 0.45) * bw, cyp = y0 + Math.floor(i / 6) * bh, sk = bw * 0.12, q = rnd(i, 4); c.save(); c.beginPath(); c.moveTo(cxp + sk, cyp); c.lineTo(cxp + bw + sk, cyp); c.lineTo(cxp + bw - sk, cyp + bh); c.lineTo(cxp - sk, cyp + bh); c.closePath(); c.clip(); c.fillStyle = q < 0.3 ? 'rgba(255,232,140,.2)' : q < 0.6 ? 'rgba(30,95,30,.08)' : 'rgba(255,255,255,.06)'; c.fillRect(cxp - sk, cyp, bw + 2 * sk, bh); if(q < 0.55){ c.strokeStyle = q < 0.3 ? 'rgba(150,110,20,.13)' : 'rgba(20,70,20,.1)'; c.lineWidth = 2; for(j = -2; j < 18; j++){ c.beginPath(); c.moveTo(cxp + j * bw / 14 + sk, cyp); c.lineTo(cxp + j * bw / 14 - sk, cyp + bh); c.stroke(); } } c.restore(); for(m = 0; m < 9; m++) dot(c, cxp + sk - m / 9 * 2 * sk + (rnd(i, m) - 0.5) * 4, cyp + (m + 0.5) / 9 * bh, 4.5 + rnd(m, i) * 3, 3.6, 'rgba(45,95,45,.2)'); }
        c.strokeStyle = 'rgba(40,60,20,.16)'; c.lineWidth = 1.5; for(i = 0; i < 90; i++){ var gx = rnd(i, 8) * W, gy = y0 + rnd(i, 9) * (H - y0); c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - 2, gy - 5); c.moveTo(gx + 3, gy); c.lineTo(gx + 4, gy - 5); c.stroke(); } }
      if(L.kind === 'floor'){ c.strokeStyle = 'rgba(90,50,15,.17)'; c.lineWidth = 1.2; for(i = 1; i * 24 < H - y0; i++){ c.beginPath(); c.moveTo(0, y0 + i * 24); c.lineTo(W, y0 + i * 24); for(j = 0; j < W / 190; j++){ var jx = (j + rnd(i, j + 2)) * 190; c.moveTo(jx, y0 + i * 24); c.lineTo(jx, y0 + i * 24 - 24); } c.stroke(); } }
      // the ground is a graph: two axes with arrows
      var dk = L.kind === 'dusk', ink = dk ? 'rgba(255,250,235,.9)' : 'rgba(35,30,25,.62)', ax = G.fx0 - (G.nar ? 4 : 10), ay = G.fy1 + (G.nar ? 4 : 7); stroke(c, [ax, G.fy0 - 2, ax, ay, G.fx1 + 4, ay], ink, 2.5); stroke(c, [ax - 5, G.fy0 + 6, ax, G.fy0 - 3, ax + 5, G.fy0 + 6], ink, 2.5); stroke(c, [G.fx1 - 4, ay - 5, G.fx1 + 5, ay, G.fx1 - 4, ay + 5], ink, 2.5); c.restore(); return v;
    }
    function paintGate(c){
      var o = S.st, y = G.lane.gate.y, h = G.lane.gate.h, nar = G.nar, base = y + h - (nar ? 9 : 12), i, A0 = art(), xl = G.gx0 + A.lo * G.gw, xr = G.gx0 + A.hi * G.gw, z = o.c.z, max = HOWBIG[A0], k = Math.min(1.1, G.gw * 0.86 / max[0][4], (nar ? 46 : 84) / max[1][4]);
      var bx = nar ? 8 : 14, by = y + (nar ? 25 : 8), bw = G.W - 2 * bx, cut = nar ? bx : G.gx0 - 20, bh = h - (nar ? 29 : 14), gr = c.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, '#FFF7E6'); gr.addColorStop(0.62, '#FFE9CC'); gr.addColorStop(0.63, '#DDBB86'); gr.addColorStop(1, '#C99F63');
      c.save(); c.beginPath(); c.roundRect(bx, by, bw, bh, 14); c.clip(); c.fillStyle = gr; c.fillRect(bx, by, bw, bh); c.fillStyle = 'rgba(255,255,255,.4)'; for(i = 0; i < 40; i++) dot(c, bx + rnd(i, 2) * bw, by + bh * (0.68 + rnd(i, 3) * 0.3), 2 + rnd(i, 4) * 3, 1, 'rgba(110,70,25,.2)');
      if(!nar){ c.fillStyle = '#FFFDF6'; c.fillRect(bx, by, cut - bx, bh); } c.fillStyle = 'rgba(236,240,242,.72)'; c.fillRect(cut, by, xl - cut, bh); c.fillRect(xr, by, bx + bw - xr, bh); c.restore();
      for(i = 0; i < 5; i++){ var on = i + 0.5 > A.lo && i + 0.5 < A.hi, w = whoOf(); c.save(); c.translate(G.gx0 + (i + 0.5) * G.gw, base - 1); c.scale(k, k); c.globalAlpha = on ? 1 : 0.28; draw(A0, c, i, 1, 0, w); c.restore(); }
      [xl, xr].forEach(function(x){ box(c, x - 3.5, y + (nar ? 27 : 10), 7, h - (nar ? 34 : 20), '#8A4B1C'); box(c, x - 3.5, y + (nar ? 27 : 10), 2.5, h - (nar ? 34 : 20), '#C27A3C'); dot(c, x, y + (nar ? 26 : 9), 5, null, '#D98F4A'); });
      var full = o.lo === 0 && o.hi === 4, t = X_cap(z) + ': ', q = full ? 'all kept' : o.lo === o.hi ? 'only ' + o.c.steps[o.lo] : o.c.steps[o.lo] + ' to ' + o.c.steps[o.hi], hal = null;
      if(nar) pill(c, t + q, 8, y + 12.5, 13.5, ZED, 1); else { text(c, X_cap(z), 28, y + h / 2 - 11, 18, ZED, 'left', hal); text(c, q, 28, y + h / 2 + 12, W_fit(c, q, G.gx0 - 62, 15), INK, 'left', hal); }
    }
    function W_fit(c, t, w, px){ c.font = '900 ' + px + 'px ' + font; return Math.max(11, Math.min(px, px * w / c.measureText(t).width)); }
    function X_cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
    function coin(c, x, y, r, side, turn){ var w = Math.max(0.12, Math.abs(Math.cos(turn || 0))); c.save(); c.translate(x, y); c.scale(w, 1); dot(c, 0, r * 0.1, r, r, 'rgba(0,0,0,.25)'); dot(c, 0, 0, r, null, side > 0 ? '#8F5F00' : '#3F4A54'); dot(c, 0, 0, r * 0.86, null, side > 0 ? '#FFC93C' : '#C9D3DB'); if(r > 7){ c.font = '900 ' + r * 1.15 + 'px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = side > 0 ? '#6B4500' : '#2E3942'; c.fillText(side > 0 ? 'H' : 'T', 0, r * 0.08); } c.restore(); }
    function paintCoin(c){
      var o = S.st, y = G.lane.coin.y, h = G.lane.coin.h, nar = G.nar, t = A.t, moving = A.t !== o.t, r = nar ? 20 : 27, cxn = nar ? 40 : 52, turn = moving ? now0 * 14 : 0;
      c.fillStyle = 'rgba(255,253,246,.93)'; c.beginPath(); c.roundRect(nar ? 8 : 14, y + (nar ? 25 : 8), G.W - (nar ? 16 : 28), h - (nar ? 29 : 14), 14); c.fill();
      coin(c, cxn, G.cy, r, Math.cos(turn) >= 0 ? 1 : -1, turn);
      var lab = 'Who decides about ' + (o.c.a || 'it') + '?'; if(nar) pill(c, lab, 8, y + 12.5, 13.5, '#7A5200', 1); else text(c, lab, 94, G.cy, W_fit(c, lab, G.cx0 - 94 - 118, 17), INK);
      stroke(c, [G.cx0, G.cy, G.cx1, G.cy], '#B9A98C', 5); stroke(c, [G.cx0, G.cy, mix(G.cx0, G.cx1, t), G.cy], HEADS, 5);
      if(nar){ text(c, 'coin', G.W - 16, G.cy, 13, INK, 'right'); } else { text(c, 'they did', G.cx0 - 28, G.cy, 15, INK, 'right'); text(c, 'the coin', G.cx1 + 30, G.cy, 15, INK); }
    }
    function paint(){
      if(!G) return; var c = cx, o = S.st, L = now(), a0 = art(), nar = G.nar, still = K.reduced(), i, hid = S.q && !S.q.done; if(!bg || bg.k !== a0){ bg = drawBg(); bg.k = a0; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // cloud shadows drift over the land
      if(!still && (LAND[a0] === LAND.town || !LAND[a0])){ c.save(); c.beginPath(); c.rect(0, G.y0, G.W, G.H - G.y0); c.clip(); for(i = 0; i < 3; i++){ var sx = ((now0 * 9 + i * 470) % (G.W + 500)) - 250; dot(c, sx, G.y0 + (G.y1 - G.y0) * (0.25 + i * 0.26), 130, 30, 'rgba(20,50,20,.07)'); } c.restore(); }
      var all = C.line(o.cloud), ln = C.line(L, W8), r = C.corr(L, W8), out = L.some(function(u){ return u.g < 0.5; });
      function seg(q, sd){ var x0 = q.x - sd * q.sd, x1 = q.x + sd * q.sd; return [sX(x0), sY(q.m * x0 + q.k), sX(x1), sY(q.m * x1 + q.k)]; }
      L.sort(function(p, q){ return q.y - p.y; }); var who = whoOf(), tt = ease(A.t);
      L.forEach(function(u){
        var f = a0 === 'fire' && !still ? Math.floor(now0 * 7 + u.i * 1.3) % 4 : 0, S0 = sprite(a0, u.k, u.i % 3, f, who), x = sX(u.x), y = sY(u.y) + S0.up * 0.5, g = u.g, sway = !still && /reader|kid|player|ages|person/.test(a0) ? Math.sin(now0 * (1.1 + rnd(u.i, 3) * 0.7) + u.i) * 0.03 : 0;
        if(g < 1){ c.globalAlpha = 0.1; c.drawImage(S0.c, x - S0.w / 2, y - S0.h + 5, S0.w, S0.h); var pf = window.LevlFx && window.LevlFx.puff ? window.LevlFx.puff('#ffffff') : null, pr = 22 + S0.w * 0.3; if(pf){ c.globalAlpha = (1 - g) * (a0 === 'street' ? 0.22 : 0.42); c.drawImage(pf, x - pr + (still ? 0 : Math.sin(now0 * 0.5 + u.i) * 6), y - S0.up * 0.4 - pr * 0.6, pr * 2, pr * 1.2); } }
        if(g > 0){ c.globalAlpha = g; c.save(); c.translate(x, y + (1 - g) * 10); if(sway) c.rotate(sway); c.drawImage(S0.c, -S0.w / 2, -S0.h + 5, S0.w, S0.h);
          if(a0 === 'street'){ var n = u.k + 1, w = n * 24, lit = clamp((u.x + 2) / 4, 0, 1) * n; for(i = 0; i < n; i++){ var q = clamp(lit - i, 0, 1); if(q > 0.02){ var lx = (-w / 2 + i * 24 + 21.5) * G.u, ly = -26 * G.u, R = 17 * G.u, gr = c.createRadialGradient(lx, ly, 0, lx, ly, R); gr.addColorStop(0, 'rgba(255,244,190,' + q + ')'); gr.addColorStop(0.3, 'rgba(255,214,107,' + q * 0.75 + ')'); gr.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = gr; c.fillRect(lx - R, ly - R, R * 2, R * 2); } } }
          if(tt > 0) { c.globalAlpha = g * Math.min(1, tt * 2.5); coin(c, S0.w * 0.28, -2, nar ? 5 : 8, u.coin, 0); }
          c.restore(); }
      }); c.globalAlpha = 1;
      if(out){ var qa = seg(all, 2.1); stroke(c, qa, 'rgba(255,255,255,.75)', 5, [2, 10]); stroke(c, qa, '#4B4260', 2.6, [2, 10]); }
      if(ln.sd > 0.05){ var qn = seg(ln, tt > 0.6 ? 1.6 : 2); stroke(c, qn, '#fff', nar ? 7.5 : 9.5); stroke(c, qn, LINK, nar ? 4 : 5.5); }
      // the two halves, once the coin has set them: where each stands on average
      var px = nar ? 13 : 15.5, yR = G.y0 + G.row / 2 + 2; if(tt > 0.9 || S.q && o.c.coin){ [[1, HEADS, o.c.heads], [-1, TAILS, o.c.tails]].forEach(function(h){ var m = 0, n = 0; L.forEach(function(u){ if(u.coin === h[0]){ m += u.y * u.g; n += u.g; } }); m /= n || 1; var a = sX(h[0] * C.LEVEL - 0.75), b = sX(h[0] * C.LEVEL + 0.75); c.globalAlpha = S.q && o.c.coin ? 1 : (tt - 0.9) * 10; stroke(c, [a, sY(m), b, sY(m)], '#fff', nar ? 6 : 7.5, [7, 9]); stroke(c, [a, sY(m), b, sY(m)], h[1], nar ? 3.5 : 4.5, [7, 9]); pill(c, X_cap(h[2]), sX(h[0] * C.LEVEL), G.fy1 - (nar ? 6 : 8), nar ? 11.5 : 14, h[1] === HEADS ? '#7A5200' : TAILS, 0); }); c.globalAlpha = 1; }
      // labels: up, right and r
      var yb = G.fy1 + G.foot / 2 + (nar ? 5 : 6), rt = 'r = ' + X.f2(r); var yp = pill(c, '↑ ' + o.c.ay, G.fx0 - (nar ? 6 : 14), yR, px, INK, 1); pill(c, o.c.ax + ' →', G.fx1 + (S.q && window.innerWidth >= 1000 ? (nar ? -40 : -26) : nar ? 6 : 14), yb, px, INK, -1); // the frame's full screen button sits in that corner in Test yourself
      var rx = nar ? pill(c, rt, G.fx1 + 6, yR, 15, LINK, -1, true) : pill(c, rt, yp[1] + 12, yR, 20, LINK, 1, true); if(!nar) pill(c, { strong: 'a strong link', medium: 'a medium link', weak: 'a weak link', 'almost none': 'almost no link' }[X.word(r)], rx[1] + 8, yR, 14, LINK, 1);
      if(G.lane.gate) paintGate(c); if(G.lane.coin) paintCoin(c);
    }

    /* ---- cues, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 4]; }
    var cue = K.cue(layer, { key: 'ips-tv-gate', text: 'Drag a gate post: keep one size', side: 'below', at: function(){ return at(knobEl(kR)); } });
    var cue2 = K.cue(layer, { key: 'ips-tv-coin', text: 'Drag: let the coin decide', side: 'below', at: function(){ return at(knobEl(kT)); } });
    var tour = K.tour({ key: 'ips-tv', label: 'Show me how', steps: [
      { id: 'gate', text: 'Drag a gate post until one town size is left. Now size is the same for all. Is there still a link?', target: function(){ return knobEl(kR); } },
      { id: 'case', text: 'Try Fires and Music. The same steep line, and something else happens each time.', target: function(){ return row.children[2]; } },
      { id: 'coin', text: 'In Step in, a coin sets one of the two. Does the other one follow?', target: function(){ return tab === 'step' ? knobEl(kT) : tabs.el.querySelector('[data-v="step"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); if(!S.q){ EX[0] = live0(X.CASES[0]); if(tab !== 'gate'){ tabs.value('gate'); tab = 'gate'; head.purpose(WHY.gate); } pickCase(0, true); } tour.start(true); }
    function pickCase(i, quiet){ caseAt = i; Array.prototype.forEach.call(row.children, function(b, j){ if(j < X.CASES.length) b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); S.st = EX[i]; if(!quiet){ if(i) tour.did('case'); T.event('intropsychology-tool-use', { tool: SLUG, what: 'case-' + X.CASES[i].id }); } show(); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(); head.purpose(WHY[v]); (v === 'step' ? cue2 : cue).show(); if(tour.active()) tour.place(); T.event('intropsychology-tool-mode', { tool: SLUG, mode: v }); }
    function show(){ if(!S.q){ var o = S.st; if(tab === 'gate') o.t = 0; else { o.lo = 0; o.hi = 4; } } reset(); was = true; sync(); layout(true); words(); refLater(); run(); }
    var ref = el('div', 'tv-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var o = S.st, c = o.c, t = ''; if(!S.q){ t = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">' + X_cap(c.a) + ' and ' + c.b + ' in numbers</h3>' + T.dataTable(['Kept', 'How many', 'r'], [['All ' + c.who, '48', X.f2(C.corr(o.cloud))]].concat(c.steps.map(function(n, k){ return ['Only ' + n, String(C.N[k]), X.f2(C.read(o.cloud, k, k).now)]; })), 'Invented data'); }
      ref.innerHTML = t + '<h3 class="ls-title-l">The three stories</h3><p>When A and B go together, A may affect B, B may affect A, or something else may affect both (a <b>third variable</b>). Often more than one is true at once.</p><p><b>Hold it still.</b> Compare only cases where the third variable is the same. If the link is gone, that variable made it. If it stays, that variable was not the reason.</p><p><b>Step in.</b> Let chance decide who gets more of A. Then nothing else can stand behind A, and if B follows, A causes B. That is an experiment.</p>' +
        '<h3 class="ls-title-l">What to be careful with</h3><p>Holding one thing still rules out that one thing. Something that nobody measured can still stand behind both.</p><p>With few cases r jumps around by luck. Real groups as small as these would jump more. We drew ours so that each size shows what a large group would.</p><p>Often nobody may or can step in: you cannot send too few engines to a fire to see what happens. Then many studies of different kinds have to agree.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All data here is invented, and all links are straight lines. The coins are tossed again until both halves start level. In a real study a small gap from luck remains.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'tv-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st){ q.st = live0(p.pic, p.pic.cloud); if(p.pic.coin) q.st.t = 1; } S.st = q.st;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; show();
      var form = el('form', 'tv-form'), msg = el('div', 'tv-msg'), sol = el('ol', 'tv-sol'), act = el('div', 'tv-act'), ops = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); }
      var fs = el('fieldset', 'tv-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'tv-op', '<input type="radio" name="tv-op" value="' + o.key + '"><span>' + X_cap(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri tv-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){};
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; k.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + X_cap(p.options.filter(function(o){ return o.key === p.answer; })[0].t) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'tv-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('intropsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        sync(); q.place(); if(p.type === 'inside'){ S.st.lo = S.st.hi = p.keep; sync(); go2(); } else paint(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX[caseAt]; head.purpose(WHY[tab]); show(); (tab === 'step' ? cue2 : cue).show(); }
      refHtml(); if(user) T.event('intropsychology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'tv-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); words(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__tv = { S: S, A: A, G: function(){ return G; }, now: now, settled: settled, r: function(){ return C.corr(now(), W8); }, tab: function(){ return tab; } };
  });
})();
