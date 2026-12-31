/* Drawn body parts for the Human Physiology tools: window.HphBody. Canvas only, no state. A page asks for it with "body": true in
   data/pages.json. Blood Flow Lab and Blood Pressure Lab use it; the kidney tools can too. Original art, drawn in code.
     heart(c, x, y, s, squeeze)      a heart cut open from the front, about 200 by 230 units times s; squeeze 0 to 1 (ventricles)
     heartPort(name)                 where a vessel meets it, in heart units: cava, lungOut, lungIn, aorta
     lung(c, x, y, s, side, fill)    one lung, about 120 by 240 units; side -1 on the left of the picture, 1 on the right; fill 0 to 1
     organ(c, id, x, y, w, h)        brain, heart, gut, kidneys, muscle, skin, in a box w by h around x, y
     tube(c, pts, r, wall, lumen)    a vessel along points; line(c, pts, w, col); smooth(pts) a curve through points, long(pts) with lengths, at(P, d)
     arteriole(c, x0, x1, y, r, rest, dir)  a ring of muscle around a channel of radius r (rest: its usual one)
     cell(c, x, y, r, o)             a red cell; o 1 bright (oxygen) to 0 dark
     dial(c, x, y, r, v, o)          a round gauge: o { max, step, rest, unit, label, hide }
     text, wid, pill                 lettering */
(function(){
  'use strict';
  var PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function lin(c, x0, y0, x1, y1, st){ var g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(function(q, i){ g.addColorStop(st.length > 1 ? i / (st.length - 1) : 0, q); }); return g; }
  function rad(c, x, y, r0, r1, st){ var g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(function(q, i){ g.addColorStop(i / (st.length - 1), q); }); return g; }
  function rr(c, x, y, w, h, r){ c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
  function dot(c, x, y, rx, ry, col, a){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), a || 0, 0, 2 * PI); c.fillStyle = col; c.fill(); }
  function line(c, P, w, col, cap){ c.beginPath(); P.forEach(function(p, i){ if(i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.lineWidth = w; c.strokeStyle = col; c.lineCap = cap || 'round'; c.lineJoin = 'round'; c.stroke(); }
  function smooth(P){ var o = [], i, t; for(i = 0; i < P.length - 1; i++){ var a = P[Math.max(0, i - 1)], b = P[i], e = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for(t = 0; t < 1; t += 0.1){ var u = t * t, v = u * t; o.push([0, 1].map(function(k){ return 0.5 * (2 * b[k] + (e[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * e[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * e[k] + d[k]) * v); })); } } o.push(P[P.length - 1]); return o; }
  function long(P){ var l = [0], i; for(i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); P.len = l; P.all = l[l.length - 1]; return P; }
  function at(P, d, o){ var i = 1, n = P.length - 1; if(P.all > 0){ i = clamp(Math.floor(d / P.all * n), 1, n); while(i > 1 && P.len[i - 1] > d) i--; while(i < n && P.len[i] < d) i++; } var a = P[i - 1], b = P[i], L = P.len[i] - P.len[i - 1] || 1, t = clamp((d - P.len[i - 1]) / L, 0, 1); o = o || []; o[0] = a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * (o.off || 0); o[1] = a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * (o.off || 0); return o; }

  function tube(c, P, r, wall, lumen){ line(c, P, r * 2 + 5, wall); line(c, P, r * 2, lumen); }
  /* ---- a small artery cut lengthwise: a pale channel in a ring of smooth muscle. The amount of muscle stays the same, so a tight ring is thick. */
  function arteriole(c, x0, x1, y, r, rest){
    var a = Math.min(x0, x1), b = Math.max(x0, x1), n = Math.max(5, Math.round((b - a) / 11)), e = Math.min(14, (b - a) * 0.16), area = Math.pow(rest * 2.05, 2) - rest * rest, out = Math.sqrt(r * r + area), out0 = rest * 1.25, i, x, w = (b - a) / n;
    function edge(x, R, R0){ var d = Math.min(x - a, b - x), t = clamp(d / e, 0, 1); t = t * t * (3 - 2 * t); return mix(R0, R, t); }
    for(var s = -1; s <= 1; s += 2) for(i = 0; i < n; i++){ // muscle cells, seen end on, plump when tight
      x = a + w * (i + 0.5); var o = edge(x, out, out0), q = edge(x, r, rest * 0.95), h = Math.max(1.5, (o - q) / 2); c.beginPath(); c.ellipse(x, y + s * (q + h), w * 0.6, h, 0, 0, 2 * PI); c.fillStyle = i % 2 ? '#C9584F' : '#D8695D'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(110,24,28,.75)'; c.stroke(); if(h > 3.2) dot(c, x, y + s * (q + h), w * 0.17, Math.min(h * 0.4, 2.2), '#7E1F2A'); }
    c.beginPath(); for(x = a - 1; x <= b + 1; x += 3) c.lineTo(x, y - Math.max(0.01, edge(x, r, rest * 0.95))); for(x = b + 1; x >= a - 1; x -= 3) c.lineTo(x, y + Math.max(0.01, edge(x, r, rest * 0.95))); c.closePath(); c.fillStyle = '#FFE1D6'; c.fill(); if(r > 0.4){ c.lineWidth = 1.4; c.strokeStyle = '#F8B9A8'; c.stroke(); }
    return out;
  }
  function cell(c, x, y, r, o){ var A = [128, 58, 120], B = [226, 44, 40], k = A.map(function(v, i){ return Math.round(mix(v, B[i], o)); }); dot(c, x, y, r, r * 0.86, 'rgb(' + k + ')'); dot(c, x, y, r * 0.48, r * 0.38, 'rgba(70,6,22,.32)'); dot(c, x - r * 0.3, y - r * 0.36, r * 0.26, r * 0.16, 'rgba(255,235,225,.6)'); }

  /* ================================================================ the heart, cut open, as if you face the person */
  var PORT = { cava: [-80, 44], cavaIn: [-62, -22], lungOut: [-8, -88], lungIn: [58, -52], aorta: [16, -96] };
  function heart(c, x, y, s, q){
    q = q || 0; c.save(); c.translate(x, y); c.scale(s, s); var g, k = 1 - q * 0.05;
    // the great vessels at the back
    line(c, [[10, -20], [14, -100]], 34, '#8E1D23'); line(c, [[10, -20], [14, -100]], 27, '#E0635A');
    line(c, [[-66, -10], [-68, -92]], 28, '#27406F'); line(c, [[-66, -10], [-68, -92]], 21, '#6E90C8');
    c.save(); c.translate(-8, 10); c.scale(k, k); c.translate(8, -10);
    c.beginPath(); c.moveTo(-78, -50); c.bezierCurveTo(-112, -22, -104, 44, -58, 82); c.bezierCurveTo(-22, 110, 26, 132, 56, 116); c.bezierCurveTo(98, 94, 112, 34, 100, -14); c.bezierCurveTo(92, -56, 62, -78, 22, -70); c.bezierCurveTo(-8, -82, -48, -80, -78, -50); c.closePath();
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 16 * s; c.shadowOffsetY = 5 * s; c.fillStyle = lin(c, -90, -60, 90, 110, ['#E58277', '#C24A45', '#8F2A30']); c.fill(); c.restore(); c.lineWidth = 3; c.strokeStyle = '#6E1B22'; c.stroke();
    // fat and small vessels on the rim
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,205,120,.75)'; c.beginPath(); c.moveTo(-88, 2); c.bezierCurveTo(-60, 16, -40, 8, -24, -2); c.moveTo(94, -8); c.bezierCurveTo(74, 4, 56, 4, 40, -4); c.stroke();
    // the four rooms: blue side on the left of the picture, red on the right
    c.beginPath(); c.moveTo(-76, -44); c.bezierCurveTo(-96, -22, -92, -2, -70, 2); c.bezierCurveTo(-46, 6, -26, -8, -28, -30); c.bezierCurveTo(-32, -58, -58, -62, -76, -44); c.closePath(); c.fillStyle = rad(c, -60, -32, 4, 46, ['#8FAEE0', '#4D70B4']); c.fill();
    c.beginPath(); c.moveTo(82, -42); c.bezierCurveTo(96, -20, 88, -6, 66, -4); c.bezierCurveTo(46, -2, 34, -14, 36, -34); c.bezierCurveTo(42, -58, 68, -60, 82, -42); c.closePath(); c.fillStyle = rad(c, 60, -30, 4, 42, ['#FF9C8C', '#DB4A44']); c.fill();
    var v = 1 - q * 0.32; // the ventricles get narrower as they squeeze
    c.save(); c.translate(-34, 50); c.scale(v, 1 - q * 0.12); c.translate(34, -50); c.beginPath(); c.moveTo(-74, 14); c.bezierCurveTo(-72, 44, -34, 82, 14, 96); c.bezierCurveTo(4, 68, -8, 34, -14, 4); c.bezierCurveTo(-20, -40, -2, -46, -6, -64); c.lineTo(-24, -64); c.bezierCurveTo(-24, -30, -34, 8, -74, 14); c.closePath(); c.fillStyle = lin(c, -60, 0, 0, 90, ['#7F9FD6', '#3E5FA3']); c.fill(); c.restore();
    c.save(); c.translate(44, 50); c.scale(v, 1 - q * 0.12); c.translate(-44, -50); c.beginPath(); c.moveTo(72, 10); c.bezierCurveTo(82, 40, 74, 82, 48, 96); c.bezierCurveTo(24, 74, 14, 38, 14, 8); c.lineTo(12, -44); c.lineTo(28, -44); c.bezierCurveTo(28, -10, 44, 4, 72, 10); c.closePath(); c.fillStyle = lin(c, 20, 0, 60, 96, ['#FF8D7E', '#C9362F']); c.fill(); c.restore();
    // valves between the rooms: shut in a squeeze
    var o = q > 0.25 ? 0 : 1; c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = '#FFF1DC'; c.beginPath(); c.moveTo(-72, 6); c.lineTo(-58 - o * 6, 12 + o * 12); c.moveTo(-36, -2); c.lineTo(-52 + o * 12, 11 + o * 8); c.moveTo(38, -2); c.lineTo(53 - o * 11, 9 + o * 10); c.moveTo(74, 2); c.lineTo(56 + o * 10, 10 + o * 11); c.stroke();
    c.restore();
    // the pulmonary trunk crosses in front and splits
    line(c, [[-16, -52], [-8, -92]], 31, '#27406F'); line(c, [[-62, -112], [-8, -96], [56, -108]], 25, '#27406F'); line(c, [[-16, -52], [-8, -92]], 24, '#6E90C8'); line(c, [[-62, -112], [-8, -96], [56, -108]], 18, '#6E90C8');
    c.restore();
  }
  /* ---- a lung with its airways */
  var LUNG = [[-6, -122, 34, -118, 50, -70], [66, -10, 62, 70, 50, 104], [26, 122, -28, 96, -46, 78], [-38, 40, -46, -20, -40, -46], [-36, -92, -26, -112, -6, -122]];
  function lung(c, x, y, s, side, fill){
    c.save(); c.translate(x, y); c.scale(s * side * (1 + 0.035 * fill), s * (1 + 0.03 * fill)); c.beginPath(); c.moveTo(-6, -122); LUNG.forEach(function(b){ c.bezierCurveTo.apply(c, b); }); c.closePath();
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14 * s; c.fillStyle = rad(c, -6, -10, 10, 140, ['#F6B9B4', '#E08E90', '#B5606C']); c.fill(); c.restore(); c.lineWidth = 2.4; c.strokeStyle = '#8A3F50'; c.stroke(); c.save(); c.clip();
    for(var i = 0; i < 150; i++){ var a = -70 + rnd(i, 1) * 145, b = -124 + rnd(i, 2) * 240; dot(c, a, b, 3 + rnd(i, 3) * 4, null, i % 2 ? 'rgba(255,226,220,.32)' : 'rgba(150,60,80,.14)'); }
    c.strokeStyle = 'rgba(138,63,80,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-46, 8); c.quadraticCurveTo(10, 14, 66, 62); c.stroke();
    c.restore(); (function branch(x0, y0, an, l, w, d){ var x1 = x0 + Math.cos(an) * l, y1 = y0 + Math.sin(an) * l; line(c, [[x0, y0], [x1, y1]], w, 'rgba(255,246,236,.78)'); if(d) [-0.55, 0.5].forEach(function(t, i){ branch(x1, y1, an + t, l * (0.74 + 0.08 * i), w * 0.66, d - 1); }); })(-44, -26, 0.25, 34, 7, 4); c.restore();
  }

  /* ================================================================ organs, each in a box 160 by 80 around 0, 0 */
  var FOLD = null; function folds(){ // the folds of the brain: waves of one length in many directions; their zero lines are the grooves
    if(FOLD) return FOLD; var W = 190, H = 130, v = document.createElement('canvas'), c = v.getContext('2d'), im = c.createImageData(W, H), h = new Float32Array(W * H), D = [], i, x, y; v.width = W; v.height = H;
    for(i = 0; i < 22; i++){ var a = PI * (i + rnd(i, 1)) / 22, k = 0.3 * (0.9 + rnd(i, 2) * 0.2); D.push([Math.cos(a) * k, Math.sin(a) * k, rnd(i, 3) * 6.283]); }
    for(y = 0; y < H; y++) for(x = 0; x < W; x++){ var s = 0; for(i = 0; i < 22; i++) s += Math.cos((x + 5 * Math.sin(y * 0.06)) * D[i][0] + (y + 5 * Math.sin(x * 0.05)) * D[i][1] + D[i][2]); s /= 3.3; h[y * W + x] = 1 - Math.exp(-s * s * 3.2); }
    for(y = 0; y < H; y++) for(x = 0; x < W; x++){ var p = y * W + x, dx = h[y * W + Math.min(W - 1, x + 1)] - h[y * W + Math.max(0, x - 1)], dy = h[Math.min(H - 1, y + 1) * W + x] - h[Math.max(0, y - 1) * W + x], l = clamp(0.62 + h[p] * 0.4 - dx * 0.5 - dy * 0.65, 0.25, 1.16), q = p * 4; im.data[q] = clamp(240 * l + 8, 0, 255); im.data[q + 1] = clamp(186 * l, 0, 255); im.data[q + 2] = clamp(178 * l + 4, 0, 255); im.data[q + 3] = 255; }
    c.putImageData(im, 0, 0); return (FOLD = v);
  }
  var ART = {
    brain: function(c){
      c.fillStyle = lin(c, 6, 20, 26, 42, ['#E7B79B', '#B97F68']); c.beginPath(); c.moveTo(-4, 16); c.quadraticCurveTo(4, 30, 2, 41); c.lineTo(16, 41); c.quadraticCurveTo(18, 26, 24, 16); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.ellipse(34, 23, 19, 12, -0.15, 0, 2 * PI); c.fillStyle = '#C98274'; c.fill(); c.clip(); for(var i = 0; i < 9; i++) line(c, [[14, 13 + i * 3], [34, 11.5 + i * 3], [56, 12 + i * 3]], 1, 'rgba(110,40,46,.6)'); c.restore();
      c.beginPath(); c.moveTo(-50, 8); c.bezierCurveTo(-56, -22, -26, -41, 4, -39); c.bezierCurveTo(36, -38, 58, -20, 56, 4); c.bezierCurveTo(54, 18, 36, 16, 22, 17); c.bezierCurveTo(8, 30, -20, 28, -26, 16); c.bezierCurveTo(-36, 18, -47, 18, -50, 8); c.closePath(); c.save(); c.clip(); c.drawImage(folds(), -58, -42, 118, 80);
      c.fillStyle = rad(c, -6, -22, 8, 66, ['rgba(255,250,240,.3)', 'rgba(150,50,60,0)', 'rgba(90,18,40,.55)']); c.fillRect(-60, -44, 124, 90); line(c, smooth([[-30, 14], [-8, 4], [18, -2], [30, -8]]), 2.6, 'rgba(100,28,44,.7)'); c.restore(); c.lineWidth = 1.6; c.strokeStyle = '#8A3B47'; c.stroke();
    },
    heart: function(c){
      c.save(); c.scale(0.36, 0.36); c.translate(0, 0); line(c, [[2, -40], [6, -104], [40, -112]], 30, '#8E1D23'); line(c, [[2, -40], [6, -104], [40, -112]], 23, '#E0635A'); line(c, [[-60, -20], [-60, -100]], 24, '#3E5C97'); line(c, [[24, -50], [40, -88], [84, -92]], 24, '#3E5C97');
      c.beginPath(); c.moveTo(-78, -50); c.bezierCurveTo(-112, -22, -104, 44, -58, 82); c.bezierCurveTo(-22, 110, 26, 132, 56, 116); c.bezierCurveTo(98, 94, 112, 34, 100, -14); c.bezierCurveTo(92, -56, 62, -78, 22, -70); c.bezierCurveTo(-8, -82, -48, -80, -78, -50); c.closePath(); c.fillStyle = rad(c, -20, -20, 10, 150, ['#F08C7C', '#CC4C45', '#7F2028']); c.fill(); c.lineWidth = 4; c.strokeStyle = '#6E1B22'; c.stroke(); c.clip();
      c.lineWidth = 2; c.strokeStyle = 'rgba(120,24,28,.35)'; for(var i = -8; i < 12; i++){ c.beginPath(); c.moveTo(-120, i * 18 - 20); c.quadraticCurveTo(0, i * 18 + 30, 120, i * 18 - 30); c.stroke(); }
      [[[2, -62], [-40, -40], [-82, -6], [-74, 40], [-40, 76]], [[4, -60], [22, -20], [34, 40], [46, 108]], [[22, -20], [64, 0], [84, 40]], [[32, 26], [66, 46], [72, 82]], [[30, 20], [4, 46], [-4, 84]], [[-78, 10], [-50, 24], [-30, 46]]].forEach(function(P, i){ P = smooth(P); line(c, P, i < 2 ? 11 : 8, '#8E1220'); line(c, P, i < 2 ? 7 : 4.5, '#FF5D4E'); }); c.restore();
    },
    gut: function(c){
      // liver above, stomach tucked under it, the small bowel in loops inside the frame of the colon
      c.beginPath(); c.moveTo(-72, -14); c.bezierCurveTo(-74, -44, -20, -42, 34, -34); c.bezierCurveTo(28, -18, -10, -16, -24, -8); c.bezierCurveTo(-42, 4, -68, 4, -72, -14); c.closePath(); c.fillStyle = lin(c, -60, -40, 0, 6, ['#B0634C', '#7C352C']); c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#5A211E'; c.stroke();
      c.beginPath(); c.moveTo(24, -40); c.bezierCurveTo(56, -42, 66, -18, 44, -8); c.bezierCurveTo(28, 0, 6, -2, 0, -10); c.bezierCurveTo(18, -12, 24, -20, 24, -40); c.closePath(); c.fillStyle = lin(c, 10, -36, 50, 0, ['#F2B0A0', '#CF7A70']); c.fill(); c.strokeStyle = '#8E423F'; c.stroke();
      var col = [[-54, 34], [-58, 18], [-54, 6], [-30, 4], [0, 8], [34, 4], [58, 4], [62, 20], [58, 34]]; line(c, smooth(col), 14, '#8E4A3E'); line(c, smooth(col), 11, '#D99A7E'); smooth(col).forEach(function(p, i){ if(i % 6 === 3) dot(c, p[0], p[1], 1.6, 5, 'rgba(120,56,44,.5)', i > 12 && i < 62 ? 0 : PI / 2); });
      var L = []; for(var i = 0; i <= 26; i++) L.push([-40 + i * 3.15, 25 + (i % 2 ? 9 : -7) + Math.sin(i * 1.7) * 2]); L = smooth(L); line(c, L, 9.5, '#97434A'); line(c, L, 7, '#F0A49A'); line(c, L.map(function(p){ return [p[0] - 0.8, p[1] - 1.2]; }), 1.6, 'rgba(255,240,230,.7)');
    },
    kidneys: function(c){
      [-1, 1].forEach(function(d){ c.save(); c.translate(d * 36, 0); c.scale(d, 1); c.beginPath(); c.moveTo(-10, -9); c.bezierCurveTo(-16, -30, 0, -40, 14, -36); c.bezierCurveTo(38, -28, 38, 28, 14, 36); c.bezierCurveTo(0, 40, -16, 30, -10, 9); c.bezierCurveTo(-4, 4, -4, -4, -10, -9); c.closePath();
        c.fillStyle = rad(c, 14, -10, 4, 44, ['#D8705E', '#A83E3B', '#742428']); c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#5A1A20'; c.stroke();
        if(d > 0){ c.save(); c.clip(); c.beginPath(); c.ellipse(8, 0, 21, 30, 0, 0, 2 * PI); c.fillStyle = '#E9A07F'; c.fill(); [-68, -34, 0, 34, 68].forEach(function(a){ c.save(); c.translate(-2, 0); c.rotate(a * PI / 180); c.beginPath(); c.moveTo(9, 0); c.lineTo(29, -7.4); c.quadraticCurveTo(32, 0, 29, 7.4); c.closePath(); c.fillStyle = '#B4433F'; c.fill(); for(var i = -2; i <= 2; i++) line(c, [[12, i * 0.8], [28, i * 2.8]], 0.8, 'rgba(255,205,180,.6)'); c.restore(); }); c.restore(); c.beginPath(); c.moveTo(-14, -3); c.quadraticCurveTo(4, -14, 9, 0); c.quadraticCurveTo(4, 14, -14, 3); c.closePath(); c.fillStyle = '#F5D88A'; c.fill(); }
        else { c.globalAlpha = 0.35; dot(c, 20, -16, 5, 11, '#FFD9CC', -0.4); c.globalAlpha = 1; }
        line(c, [[-10, 3], [-17, 12], [-19, 38]], 4.4, '#E8C872'); c.restore(); });
      line(c, [[-22, -5], [22, -5]], 6, '#C6362F'); line(c, [[-22, 2], [22, 2]], 6, '#4D70B4');
    },
    muscle: function(c){
      c.beginPath(); c.moveTo(-76, -3); c.bezierCurveTo(-50, -8, -34, -36, 4, -36); c.bezierCurveTo(40, -36, 52, -8, 76, -3); c.lineTo(76, 6); c.bezierCurveTo(52, 10, 40, 36, 4, 36); c.bezierCurveTo(-34, 36, -50, 10, -76, 6); c.closePath(); c.fillStyle = lin(c, 0, -36, 0, 36, ['#E88373', '#C24740', '#8A2429']); c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#651A20'; c.stroke(); c.save(); c.clip();
      for(var i = -7; i <= 7; i++){ var P = []; for(var x = -76; x <= 76; x += 4){ var w = Math.pow(Math.cos(x / 76 * PI / 2), 0.8); P.push([x, 1.5 + i * 5 * w]); } line(c, P, 1.5, 'rgba(94,18,24,.6)'); line(c, P.map(function(p){ return [p[0], p[1] - 1.7]; }), 1, 'rgba(255,200,186,.45)'); }
      c.fillStyle = '#F6E8D2'; [[-80, -56], [56, 80]].forEach(function(q){ c.fillStyle = lin(c, q[0], 0, q[1], 0, q[0] < 0 ? ['#FBF0DC', 'rgba(248,232,208,0)'] : ['rgba(248,232,208,0)', '#FBF0DC']); c.fillRect(q[0], -14, 24, 30); }); c.restore();
    },
    skin: function(c){
      c.save(); rr(c, -64, -34, 128, 70, 9); c.clip(); c.fillStyle = '#E9A996'; c.fillRect(-64, -34, 128, 70);
      c.fillStyle = '#F3CE6E'; c.fillRect(-64, 12, 128, 26); for(var i = 0; i < 46; i++) { c.beginPath(); c.arc(-64 + rnd(i, 1) * 128, 14 + rnd(i, 2) * 24, 4 + rnd(i, 3) * 3, 0, 2 * PI); c.fillStyle = i % 2 ? '#FBE09A' : '#EFC45C'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = 'rgba(160,110,30,.5)'; c.stroke(); }
      c.beginPath(); c.moveTo(-64, -34); c.lineTo(64, -34); c.lineTo(64, -18); for(var x = 64; x >= -64; x -= 4) c.lineTo(x, -17 + Math.sin(x * 0.45) * 3.4); c.closePath(); c.fillStyle = '#B9745A'; c.fill(); c.fillStyle = '#E8B596'; c.fillRect(-64, -34, 128, 8);
      [-38, 14, 46].forEach(function(x){ line(c, [[x, 6], [x + 5, -34]], 3, '#5A3826'); dot(c, x, 8, 4.6, 6, '#7C4C38'); });
      var S = smooth([[-12, -34], [-9, -26], [-14, -20], [-9, -14], [-13, -6], [-10, 2]]); line(c, S, 2, '#F9E9DD'); [[-12, 4], [-7, 6], [-13, 8], [-8, 10]].forEach(function(p){ dot(c, p[0], p[1], 3, null, '#F9E9DD'); }); c.restore(); rr(c, -64, -34, 128, 70, 9); c.lineWidth = 1.8; c.strokeStyle = '#7C4634'; c.stroke();
      line(c, [[-38, -34], [-34, -42]], 2.6, '#5A3826'); line(c, [[14, -34], [18, -42]], 2.6, '#5A3826'); line(c, [[46, -34], [50, -42]], 2.6, '#5A3826');
    }
  };
  function organ(c, id, x, y, w, h){ var k = Math.min(w / 160, h / 84); c.save(); c.translate(x, y); c.scale(k, k); ART[id](c); c.restore(); }

  /* ================================================================ lettering and the gauge */
  function text(c, t, x, y, px, col, al, font, w){ c.font = (w || 900) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
  function wid(c, t, px, font){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
  function pill(c, t, x, y, px, col, bg, al, font){ var w = wid(c, t, px, font) + px * 1.15, h = px * 1.7, x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2; rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = bg; c.fill(); text(c, t, x0 + px * 0.575, y + 0.6, px, col, 'left', font); return w; }
  function dial(c, x, y, r, v, o){
    var a0 = PI * 0.75, a1 = PI * 2.25, an = function(q){ return mix(a0, a1, clamp(q / o.max, 0, 1)); }, i, f = o.font;
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = r * 0.16; c.shadowOffsetY = r * 0.05; dot(c, x, y, r, r, '#5B4327'); c.restore(); c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fillStyle = lin(c, x - r, y - r, x + r, y + r, ['#F2D594', '#B98A3E', '#7C5722']); c.fill(); dot(c, x, y, r * 0.9, null, '#FFFDF6'); c.beginPath(); c.arc(x, y, r * 0.9, 0, 2 * PI); c.lineWidth = 1.5; c.strokeStyle = '#7C5722'; c.stroke();
    for(i = 0; i <= o.max + 0.01; i += o.step / 2){ var a = an(i), big = Math.abs(i / o.step - Math.round(i / o.step)) < 0.01, q = r * (big ? 0.7 : 0.76); line(c, [[x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(a) * r * 0.83, y + Math.sin(a) * r * 0.83]], big ? 2.4 : 1.3, '#3A3128', 'butt'); if(big && r > 50) text(c, String(i), x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, Math.max(10, r * 0.135), '#3A3128', 'center', f, 800); }
    if(o.rest != null){ var b = an(o.rest); c.beginPath(); c.moveTo(x + Math.cos(b) * r * 0.82, y + Math.sin(b) * r * 0.82); c.lineTo(x + Math.cos(b - 0.09) * r * 0.99, y + Math.sin(b - 0.09) * r * 0.99); c.lineTo(x + Math.cos(b + 0.09) * r * 0.99, y + Math.sin(b + 0.09) * r * 0.99); c.closePath(); c.fillStyle = '#1D6B4F'; c.fill(); }
    if(!o.hide){ var n = an(v); c.save(); c.translate(x, y); c.rotate(n); c.beginPath(); c.moveTo(-r * 0.16, -r * 0.035); c.lineTo(r * 0.74, 0); c.lineTo(-r * 0.16, r * 0.035); c.closePath(); c.fillStyle = '#C2242B'; c.fill(); c.restore(); }
    dot(c, x, y, r * 0.075, null, '#3A3128'); var px = Math.max(13, r * 0.25); text(c, o.hide ? '?' : String(Math.round(v)), x, y + r * 0.4, px, '#B1121C', 'center', f); text(c, o.unit, x, y + r * 0.4 + px * 0.78, Math.max(10, r * 0.125), '#5A5046', 'center', f, 800);
  }
  window.HphBody = { clamp: clamp, mix: mix, rnd: rnd, lin: lin, rad: rad, rr: rr, dot: dot, line: line, smooth: smooth, long: long, at: at, tube: tube, arteriole: arteriole, cell: cell, heart: heart, PORT: PORT, lung: lung, organ: organ, text: text, wid: wid, pill: pill, dial: dial };
})();
