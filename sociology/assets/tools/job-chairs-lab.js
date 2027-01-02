/* Job Chairs Lab (sociology/tools/job-chairs-lab.html): docs/tools-v2-job-chairs-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: what a person does can decide who is left without a job; the number of jobs, and whether they fit, decides how many.
   Twenty people, an arcade of 22 work places whose shutters roll up and down, a bench on the pavement for those left out.

   Every person walks to where the model puts them (SgyMath.jobChairsLab.place), so the picture is the model's answer. The sign
   by the bench counts the people whose place is the bench. People differ in look; certificates are never tied to look.
   People: the drawn cast (assets/course/people/, scripts/people/drawn), shirts recolored here. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.SgyTools, M = window.SgyMath, K = window.LevlKit2, X = M && M.jobChairsLab, CAST = window.LevlCast;
  if(!T || !X || !CAST) return;
  var SLUG = 'job-chairs-lab', esc = T.esc, PI = Math.PI, N = X.N, BASE = ((document.querySelector('script[src*="people/cast.js"]') || {}).src || '').replace(/[^\/]*$/, '');
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2A33', JOB = '#0A5F73', LEFT = '#A83E00', GOLD = '#F4B92E', GINK = '#6E4700'; // one color per idea; the picture keeps its colors in dark mode
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(s.length < 2 ? 0 : i / (s.length - 1), v); }); return g; }

  /* ================================================================ the people: six drawn adults, each with other shirts */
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
  /* feet at (x, y), h: standing height. o: flip, walk (phase in turns, legs lift in turn), alpha, cert (a rosette on the chest) */
  function person(c, id, pose, x, y, h, o){
    var F = frame(id, pose); if(!F) return; o = o || {}; var C = F.C, H = h * C.s, w = H * C.w / C.h, ax = w * C.x, top = H * (1 - 0.12 / C.H), hip = F.P[5] * h, sit = F.P[5] < 0.45;
    c.save(); c.translate(x, y); if(o.alpha != null) c.globalAlpha *= o.alpha; if(!o.noShade){ c.fillStyle = 'rgba(14,30,24,.2)'; c.beginPath(); c.ellipse(sit ? h * 0.1 : 0, -h * 0.004, h * (sit ? 0.2 : 0.14), h * 0.02, 0, 0, 7); c.fill(); } if(o.flip) c.scale(-1, 1);
    if(o.walk != null){
      var ph = o.walk * 2 * PI, bob = Math.abs(Math.sin(ph)) * h * 0.022, cut = (top - hip) / H * C.h, legH = C.h - cut, mid = C.w * C.x, sl = [Math.max(0, Math.sin(ph)), Math.max(0, -Math.sin(ph))];
      [0, 1].forEach(function(k){ var sx = k ? mid : 0, sw = k ? C.w - mid : mid, z = 1 - sl[k] * 0.17; c.save(); c.translate(0, -hip - bob); c.rotate((k ? 1 : -1) * 0.02 + (sl[k] - sl[1 - k]) * 0.05); c.drawImage(F.cv, sx, cut, sw, legH, (k ? 0 : -ax), -1, sw / C.w * w, legH / C.h * H * z); c.restore(); });
      c.save(); c.translate(0, -hip - bob); c.rotate(Math.sin(ph) * 0.018); c.drawImage(F.cv, 0, 0, C.w, cut + 2, -ax, -(top - hip), w, (cut + 2) / C.h * H); c.restore(); rosette(o.cert, bob);
    } else { c.drawImage(F.cv, -ax, -top, w, H); rosette(o.cert, 0); }
    function rosette(on, b){ if(!on) return; badge(c, h * (sit ? 0.045 : 0.035), -F.P[4] * h + h * 0.115 - b, Math.max(5.5, h * 0.062)); }
    c.restore();
  }
  function badge(c, x, y, r){ // the certificate: a gold rosette, the same on people and on jobs
    c.fillStyle = '#C23B22'; c.beginPath(); c.moveTo(x - r * 0.75, y); c.lineTo(x - r * 0.85, y + r * 2.1); c.lineTo(x - r * 0.3, y + r * 1.65); c.lineTo(x, y + r); c.lineTo(x + r * 0.3, y + r * 1.65); c.lineTo(x + r * 0.85, y + r * 2.1); c.lineTo(x + r * 0.75, y); c.closePath(); c.fill();
    c.beginPath(); for(var i = 0; i < 20; i++){ var a = i * PI / 10, q = i % 2 ? r * 0.86 : r * 1.12; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = GOLD; c.fill(); c.lineWidth = Math.max(0.8, r * 0.13); c.strokeStyle = '#8A5A00'; c.stroke(); c.beginPath(); c.arc(x, y, r * 0.55, 0, 7); c.fillStyle = '#FFF3CC'; c.fill(); c.stroke();
  }

  /* ================================================================ the work places. w x h, floor at h; u: a hundredth of a person */
  var KINDS = ['bakery', 'bus', 'clinic', 'workshop', 'shop'], ACC = { bakery: '#C8743A', bus: '#2F6DA3', clinic: '#3B9A86', workshop: '#8A6A3F', shop: '#9A5A8C' };
  function kindOf(i, cols){ return KINDS[(i + Math.floor(i / cols) * 2) % 5]; }
  function room(c, kind, w, h, u){
    var W = { bakery: ['#F7E3C3', '#E9C693'], bus: ['#D3E5F1', '#A9C9DD'], clinic: ['#E6F4EF', '#BFE0D5'], workshop: ['#EADFCB', '#CDB992'], shop: ['#F1E2EC', '#D9BCCF'] }[kind], fl = h - 9 * u, cx = w / 2, i;
    c.fillStyle = lg(c, 0, 0, 0, h, W); c.fillRect(0, 0, w, h); c.fillStyle = lg(c, 0, fl, 0, h, ['#8C6B4A', '#6E5238']); c.fillRect(0, fl, w, h - fl); c.fillStyle = 'rgba(60,40,20,.25)'; c.fillRect(0, fl - 1.6 * u, w, 1.6 * u);
    var by = h - 84 * u; // things hang on the back wall between the lamp and the head
    c.save(); c.translate(cx + 14 * u, 0);
    if(kind === 'bakery'){ rr(c, -6 * u, h - 78 * u, 40 * u, 30 * u, 5 * u); c.fillStyle = '#A24E2A'; c.fill(); rr(c, -1 * u, h - 71 * u, 30 * u, 20 * u, 9 * u); c.fillStyle = lg(c, 0, h - 71 * u, 0, h - 51 * u, ['#3A1408', '#F58A2B']); c.fill(); }
    if(kind === 'bus'){ rr(c, -26 * u, h - 90 * u, 66 * u, 38 * u, 6 * u); c.fillStyle = '#F4C53A'; c.fill(); rr(c, -21 * u, h - 86 * u, 26 * u, 27 * u, 3 * u); c.fillStyle = lg(c, 0, h - 86 * u, 0, h - 60 * u, ['#7FC0E6', '#D6EEF7']); c.fill(); rr(c, 9 * u, h - 86 * u, 26 * u, 27 * u, 3 * u); c.fill(); c.fillStyle = '#5B8F4B'; c.beginPath(); c.ellipse(24 * u, h - 59 * u, 11 * u, 6 * u, 0, PI, 0); c.fill(); }
    if(kind === 'clinic'){ rr(c, 4 * u, by, 26 * u, 26 * u, 4 * u); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#2C8F78'; c.fillRect(14 * u, by + 5 * u, 6 * u, 16 * u); c.fillRect(9 * u, by + 10 * u, 16 * u, 6 * u); }
    if(kind === 'workshop'){ rr(c, -8 * u, by, 44 * u, 28 * u, 2 * u); c.fillStyle = '#B08D57'; c.fill(); c.strokeStyle = '#54606A'; c.lineCap = 'round'; c.lineWidth = 3 * u; for(i = 0; i < 4; i++){ c.beginPath(); c.moveTo((-1 + i * 10) * u, by + 8 * u); c.lineTo((-1 + i * 10) * u, by + (18 + (i % 2) * 4) * u); c.stroke(); c.beginPath(); if(i % 2) c.arc((-1 + i * 10) * u, by + 7 * u, 3 * u, 0, 7); else { c.moveTo((-5 + i * 10) * u, by + 7 * u); c.lineTo((3 + i * 10) * u, by + 7 * u); } c.stroke(); } }
    if(kind === 'shop'){ [0, 15].forEach(function(dy, r){ c.fillStyle = '#7C5B45'; c.fillRect(-8 * u, by + (14 + dy) * u, 46 * u, 2.4 * u); for(i = 0; i < 6; i++){ var q = 6 + rnd(i, r + 3) * 6; c.fillStyle = ['#D9694F', '#4E8FB5', '#E3B341', '#6BA368', '#8E6BB0'][(i + r * 2) % 5]; c.fillRect((-6 + i * 7.3) * u, by + (14 + dy - q) * u, 5.6 * u, q * u); } }); }
    c.restore();
    c.strokeStyle = '#4B4238'; c.lineWidth = Math.max(1, 1.2 * u); c.beginPath(); c.moveTo(cx - 14 * u, 0); c.lineTo(cx - 14 * u, h - 100 * u); c.stroke();
  }
  function lamp(c, w, h, u, on){ var x = w / 2 - 14 * u, y = h - 100 * u; if(on > 0){ var g = c.createRadialGradient(x, y, 0, x, y + 10 * u, 60 * u); g.addColorStop(0, 'rgba(255,236,170,' + 0.55 * on + ')'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } c.fillStyle = '#3E5560'; c.beginPath(); c.moveTo(x - 9 * u, y + 7 * u); c.quadraticCurveTo(x, y - 9 * u, x + 9 * u, y + 7 * u); c.closePath(); c.fill(); c.fillStyle = on > 0.3 ? '#FFF2BD' : '#C9C4B4'; c.beginPath(); c.ellipse(x, y + 7.5 * u, 5 * u, 2.6 * u, 0, 0, PI); c.fill(); }
  function stool(c, x, y, u){ c.fillStyle = '#5A4632'; c.fillRect(x - 9 * u, y - 27 * u, 3 * u, 27 * u); c.fillRect(x + 6 * u, y - 27 * u, 3 * u, 27 * u); rr(c, x - 12 * u, y - 30 * u, 24 * u, 4.6 * u, 2 * u); c.fillStyle = '#7B5E40'; c.fill(); rr(c, x - 14 * u, y - 58 * u, 4 * u, 31 * u, 2 * u); c.fill(); }
  function table(c, kind, x, y, u, t, busy){ // in front of the knees; its top at the hands
    var x0 = x + 25 * u, y0 = y - 41 * u, w = 37 * u; c.fillStyle = 'rgba(30,20,10,.18)'; c.beginPath(); c.ellipse(x0 + w / 2, y, w * 0.6, 2.4 * u, 0, 0, 7); c.fill();
    if(kind === 'bus'){ c.fillStyle = '#3E4E5C'; rr(c, x0 + 12 * u, y0 + 4 * u, 26 * u, 37 * u, 4 * u); c.fill(); c.fillStyle = '#5C7080'; rr(c, x0 + 12 * u, y0 + 4 * u, 26 * u, 8 * u, 4 * u); c.fill(); c.save(); c.translate(x0 + 11 * u, y0 - 3 * u); c.rotate(-0.5); c.strokeStyle = '#1F2A33'; c.lineWidth = 3 * u; c.beginPath(); c.ellipse(0, 0, 5 * u, 13 * u, 0, 0, 7); c.stroke(); var a = busy ? Math.sin(t * 1.3) * 0.9 : 0; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(-5 * u * Math.sin(a), -13 * u * Math.cos(a)); c.lineTo(5 * u * Math.sin(a), 13 * u * Math.cos(a)); c.stroke(); c.restore(); return; }
    c.fillStyle = '#8A6843'; c.fillRect(x0 + 3 * u, y0, 3.4 * u, 41 * u); c.fillRect(x0 + w - 6 * u, y0, 3.4 * u, 41 * u); rr(c, x0, y0, w, 5 * u, 1.6 * u); c.fillStyle = lg(c, 0, y0, 0, y0 + 5 * u, ['#C79C68', '#9C754A']); c.fill();
    var m = busy ? Math.sin(t * 2.6) : 0, i;
    if(kind === 'bakery'){ for(i = 0; i < 3; i++){ c.fillStyle = ['#C98237', '#DFA04E', '#B97029'][i]; c.beginPath(); c.ellipse(x0 + (9 + i * 10) * u, y0 - 3.6 * u, 6.6 * u, (4.6 + (i === 0 ? m * 0.7 : 0)) * u, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,45,10,.5)'; c.lineWidth = 0.9 * u; c.beginPath(); c.moveTo(x0 + (7 + i * 10) * u, y0 - 6.4 * u); c.lineTo(x0 + (10 + i * 10) * u, y0 - 3 * u); c.stroke(); } }
    if(kind === 'clinic'){ c.fillStyle = '#2B3A45'; rr(c, x0 + 17 * u, y0 - 21 * u, 4.4 * u, 18 * u, 1.5 * u); c.fill(); c.fillRect(x0 + 17 * u, y0 - 3 * u, 11 * u, 3 * u); c.strokeStyle = '#2C8F78'; c.lineWidth = 1.5 * u; c.fillStyle = '#fff'; c.fillRect(x0 + 3 * u, y0 - 1.6 * u, 12 * u, 1.6 * u); c.fillStyle = 'rgba(120,220,200,' + (0.35 + 0.2 * m) + ')'; c.beginPath(); c.moveTo(x0 + 17 * u, y0 - 20 * u); c.lineTo(x0 + 6 * u, y0 - 16 * u); c.lineTo(x0 + 6 * u, y0 - 7 * u); c.lineTo(x0 + 17 * u, y0 - 4 * u); c.closePath(); c.fill(); }
    if(kind === 'workshop'){ c.save(); c.translate(x0 + 20 * u, y0 - 12 * u); c.rotate(busy ? t * 2.2 : 0.4); c.strokeStyle = '#27323A'; c.lineWidth = 2.6 * u; c.beginPath(); c.arc(0, 0, 10.5 * u, 0, 7); c.stroke(); c.strokeStyle = '#8B99A4'; c.lineWidth = 0.9 * u; for(i = 0; i < 4; i++){ c.beginPath(); c.moveTo(Math.cos(i * PI / 4) * 10 * u, Math.sin(i * PI / 4) * 10 * u); c.lineTo(-Math.cos(i * PI / 4) * 10 * u, -Math.sin(i * PI / 4) * 10 * u); c.stroke(); } c.restore(); }
    if(kind === 'shop'){ rr(c, x0 + 14 * u, y0 - 12 * u, 17 * u, 12 * u, 2 * u); c.fillStyle = '#5A6E7E'; c.fill(); rr(c, x0 + 17 * u, y0 - 18 * u, 11 * u, 7 * u, 1.5 * u); c.fillStyle = '#BFE6D8'; c.fill(); c.fillStyle = '#E3B341'; c.fillRect(x0 + 3 * u, y0 - (7 + m * 0.6) * u, 7 * u, 7 * u); }
  }
  function awning(c, w, h, cert, u){ // teal: open to all; gold with the rosette: asks for a certificate
    var n = Math.max(4, Math.round(w / (h * 0.62))), k = w / n, i; for(i = 0; i < n; i++){ c.fillStyle = cert ? (i % 2 ? '#FFF0C2' : '#E3A412') : (i % 2 ? '#E8F4F5' : '#1E8296'); c.beginPath(); c.moveTo(i * k, 0); c.lineTo((i + 1) * k, 0); c.lineTo((i + 1) * k, h * 0.7); c.arc((i + 0.5) * k, h * 0.7, k / 2, 0, PI); c.closePath(); c.fill(); }
    c.fillStyle = lg(c, 0, 0, 0, h, ['rgba(0,0,0,.18)', 'rgba(255,255,255,.12)', 'rgba(0,0,0,.05)']); c.fillRect(0, 0, w, h * 0.7); if(cert) badge(c, w / 2, h * 0.42, Math.max(6.5, h * 0.33));
  }
  function shutter(c, w, h, s, down){ if(down <= 0.002) return; var y = h * down, i, st = Math.max(5, h / 20); c.save(); c.beginPath(); c.rect(0, 0, w, y); c.clip(); c.fillStyle = lg(c, 0, 0, w, 0, ['#8D989F', '#B9C2C7', '#96A1A8']); c.fillRect(0, 0, w, h); for(i = y; i > -st; i -= st){ c.fillStyle = 'rgba(40,55,65,.28)'; c.fillRect(0, i - st, w, st * 0.22); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(0, i - st * 0.7, w, st * 0.16); } c.fillStyle = '#5F6C74'; c.fillRect(0, y - st * 0.6, w, st * 0.6); c.fillStyle = '#3E4A52'; rr(c, w / 2 - w * 0.09, y - st * 1.1, w * 0.18, st * 0.45, 2); c.fill(); c.restore(); c.fillStyle = 'rgba(20,30,40,.25)'; c.fillRect(0, y, w, 3); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    load();
    var PRE = [{ v: 'few', t: 'Too few jobs', J: 14, c: 0, n: 0 }, { v: 'cert', t: 'Jobs that need a certificate', J: 20, c: 8, n: 2 }, { v: 'both', t: 'Both at once', J: 16, c: 6, n: 3 }, { v: 'close', t: 'A big shop closes', J: 20, c: 0, n: 0, then: 14 }, { v: 'enough', t: 'More jobs than people', J: 22, c: 0, n: 0 }];
    var TR0 = [16, 5, 11, 2, 8, 19, 13, 0, 7, 10, 4, 17]; // who has a certificate in a preset: spread along the line and over the looks
    function pre(v){ var p = PRE.filter(function(q){ return q.v === v; })[0]; return { J: p.J, c: p.c, tr: TR0.slice(0, p.n).sort(function(a, b){ return a - b; }), star: -1, name: '' }; }
    var EX = pre('few'), S = { mode: 'explore', q: null, st: EX }, G = null, dpr = 1, font = 'sans-serif', bg = null, ROOM = {}, P = [], B = [], backA = 0, now0 = 0, raf = 0, last = 0, seen = true, timer = 0;
    for(var i0 = 0; i0 < N; i0++) P.push({ id: i0, x: 0, y: 0, at: null, path: null, k: 0, wait: 0, seat: -1, slot: -1, dir: 1, fade: 1 }); for(i0 = 0; i0 < X.HI; i0++) B.push({ down: 1, gold: 0 });

    /* ---- the stage */
    var WHY = 'See what changes who is left out, and what changes how many';
    var stage = el('div', 'jc-stage'), head = K.head({ purpose: WHY, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'jc-scene', '<svg class="jc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="jc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'jc-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why this many people are left out' }), why = el('div', 'jc-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }

    /* ---- controls on the picture */
    var bar = el('div', 'jc-bar'), sel = el('select', 'jc-sel'); sel.setAttribute('aria-label', 'A town to start from'); sel.innerHTML = PRE.map(function(p){ return '<option value="' + p.v + '">' + p.t + '</option>'; }).join('') + '<option value="own" hidden>Your own town</option>'; bar.appendChild(sel); layer.el.appendChild(bar);
    sel.addEventListener('change', function(){ var p = PRE.filter(function(q){ return q.v === sel.value; })[0]; if(!p) return; clearTimeout(timer); first(); EX = S.st = pre(p.v); change(p.then ? null : 'set'); T.event('sociology-tool-use', { tool: SLUG, what: 'preset-' + p.v }); if(p.then){ timer = setTimeout(function(){ if(S.st === EX && !S.q){ EX.J = p.then; change('jobs'); } }, K.reduced() ? 900 : 2600); } });
    function stepper(cls, label, short, lo, hi, get, set){
      var e = el('div', 'jc-st ' + cls, '<span class="jc-l"><canvas width="44" height="60" aria-hidden="true"></canvas><span class="jc-lt">' + label + '</span><span class="jc-ls">' + short + '</span></span><button type="button" aria-label="Fewer: ' + label + '">−</button><output aria-label="' + label + '"></output><button type="button" aria-label="More: ' + label + '">+</button>'), b = e.querySelectorAll('button'), o = e.querySelector('output'), c = e.querySelector('canvas').getContext('2d'); badge(c, 22, 21, 16);
      b[0].addEventListener('click', function(){ if(get() > lo) set(-1); }); b[1].addEventListener('click', function(){ if(get() < hi()) set(1); }); bar.appendChild(e);
      return { el: e, paint: function(){ o.textContent = get(); b[0].disabled = get() <= lo; b[1].disabled = get() >= hi(); } };
    }
    var sT = stepper('is-tr', 'People with a certificate', 'People', 0, function(){ return N; }, function(){ return S.st.tr.length; }, function(d){ train(d > 0 ? nextUp() : S.st.tr.length ? lastIn() : -1); });
    var sC = stepper('is-ce', 'Jobs that need one', 'Jobs', 0, function(){ return Math.min(X.CMAX, S.st.J); }, function(){ return Math.min(S.st.c, S.st.J); }, function(d){ var a = snap(); S.st.c = clamp(Math.min(S.st.c, S.st.J) + d, 0, X.CMAX); own(); change(d > 0 ? 'cert' : 'uncert', a); });
    var kJ = K.drag(layer, { key: 'sgy-jc-jobs', label: 'Jobs open', min: X.LO, max: X.HI, step: 1, value: 14, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return v + ' jobs'; }, onInput: function(v){ clearTimeout(timer); S.st.J = v; own(); tour.did('jobs'); change('jobs'); } });
    kJ.el.classList.add('is-jobs');
    var trainOrder = []; function nextUp(){ var l = X.place(S.st.J, S.st.c, S.st.tr).left.filter(function(p){ return S.st.tr.indexOf(p) < 0; }); if(l.length) return l[0]; for(var i = N - 1; i >= 0; i--) if(S.st.tr.indexOf(i) < 0) return i; return -1; }
    function lastIn(){ for(var i = trainOrder.length - 1; i >= 0; i--) if(S.st.tr.indexOf(trainOrder[i]) >= 0) return trainOrder[i]; return S.st.tr[S.st.tr.length - 1]; }
    function train(id){ if(id < 0) return; var a = snap(), st = S.st, k = st.tr.indexOf(id); st.tr = k >= 0 ? st.tr.filter(function(p){ return p !== id; }) : st.tr.concat([id]).sort(function(p, q){ return p - q; }); if(k < 0) trainOrder.push(id); own(); tour.did('train'); change(k >= 0 ? 'untrain' : 'train', a); }
    function snap(){ return { h: hall(), left: X.place(S.st.J, S.st.c, S.st.tr).left }; }
    function hall(st){ st = st || S.st; return X.hall(st.J, st.c, st.tr.length); }
    function own(){ first(); if(!S.q) sel.value = 'own'; if(S.q) S.q.touched(); }
    function first(){ cue.hide(true); }
    function lock(){ return S.q ? (S.q.p.type === 'make' && !S.q.done ? S.q.p.lock : 'all') : ''; }
    function sync(){ var l = lock(), job = l !== 'all' && l !== 'jobs', ppl = l !== 'all' && l !== 'people'; bar.hidden = l === 'all'; sel.hidden = !!S.q; sT.el.hidden = !ppl; sC.el.hidden = !job; kJ.hide(!job); kJ.value(S.st.J); sT.paint(); sC.paint(); bar.classList.toggle('is-one', job !== ppl); bar.classList.toggle('is-q', !!S.q); scene.classList.toggle('is-tap', ppl); }
    // a tap on a person gives them a certificate, or takes it back
    function hit(e){ if(!G || G.kase || scene.classList.contains('is-tap') === false) return -1; var r = cv.getBoundingClientRect(), z = r.width / G.W, x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z, best = -1, bd = 1e9; P.forEach(function(p){ var h = G.h, top = p.at === 'walk' || G.wait ? 1 : 0.76, dx = x - p.x - (top < 1 ? h * 0.06 : 0), dy = p.y - y; if(Math.abs(dx) < h * 0.24 && dy > -6 && dy < h * top){ var d = Math.abs(dx) - p.y * 0.01; if(d < bd){ bd = d; best = p.id; } } }); return best; }
    scene.addEventListener('click', function(e){ if(e.target.closest('button,select,input,.tk2-drag,.jc-bar')) return; var id = hit(e); if(id >= 0) train(id); });
    scene.addEventListener('pointermove', function(e){ scene.style.cursor = e.target.closest('button,select,input') ? '' : hit(e) >= 0 ? 'pointer' : ''; });

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600;
      if(S.q){ scene.style.height = (S.q.p.type === 'case' ? (ph ? 330 : 420) : ph ? (S.q.p.type === 'make' && !S.q.done ? 590 : 500) : vh < 540 && vw >= 700 ? 350 : 600) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), vh < 540 && vw >= 700 ? 350 : ph ? 580 : 600, vh < 540 && vw >= 700 ? 350 : ph ? 660 : 800) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var g = { W: W, H: H, nar: W < 620, kase: !!(S.q && S.q.p.type === 'case'), wait: !!(S.q && S.q.p.wait && !S.q.done) }, l = lock(), knob = l !== 'all' && l !== 'jobs', land = W >= 700 && (window.innerHeight || 800) < 540, wide = W >= 960 || land; bar.classList.toggle('is-land', land);
      var bh = bar.hidden ? 0 : bar.offsetHeight + 10; g.ky = wide ? 50 : bh + 46; g.kx = wide ? [bar.offsetLeft + bar.offsetWidth + 60, W - 60] : [g.nar ? 40 : 56, W - (g.nar ? 40 : 60)]; g.roof = (knob ? (wide ? Math.max(bh, land ? 68 : 78) : g.ky + 30) : Math.max(bh, 16)) + (g.nar ? 8 : 14); g.knob = knob;
      g.foot = S.q && window.innerWidth >= 1000 ? 10 : 0; var Hb = H - g.roof - g.foot, best = null; g.lift = g.nar ? 26 : 46; g.pad = g.nar ? 5 : 14;
      for(var rows = 2; rows <= 4; rows++){ var cols = Math.ceil(X.HI / rows), cw = (W - 2 * g.pad - g.lift) / cols, h = Math.min(cw / 0.86, (Hb - 22) / (rows * 1.17 + 1.36), 170); if(!best || h > best.h) best = { rows: rows, cols: cols, cw: cw, h: h }; }
      g.rows = best.rows; g.cols = best.cols; g.cw = best.cw; g.h = best.h; g.pave = g.h * 1.36 + 22; g.ch = Math.min((Hb - g.pave) / g.rows, g.h * 1.42); g.roof = H - g.foot - g.pave - g.ch * g.rows; g.slab = Math.max(4, g.h * 0.06); g.aw = g.h * 0.2; g.u = g.h / 100; g.liftX = W - g.pad - g.lift / 2; g.y0 = g.roof + g.ch * g.rows;
      g.sign = g.nar ? 62 : clamp(g.h * 0.95, 84, 118); g.bx = g.pad + g.sign + g.h * 0.24; g.per = 10; g.gap = Math.min(g.h * 0.6, (W - g.bx - g.pad - g.h * 0.2) / 10.3); G = g; bg = null; ROOM = {}; place(); targets(true); paint();
    }
    function cell(i){ var r = Math.floor(i / G.cols), k = i % G.cols; return { x: G.pad + k * G.cw, y: G.roof + r * G.ch, r: r, w: G.cw, h: G.ch - G.slab }; }
    function seatOf(i){ var b = cell(i); return [b.x + b.w / 2 - 22 * G.u, b.y + b.h - 4 * G.u]; }
    function slotOf(k){ var back = k >= G.per; return [G.bx + (k % G.per) * G.gap + (back ? G.gap * 0.5 : 0) + G.h * 0.05, G.H - G.foot - 14 - (back ? G.h * 0.3 : 0)]; }
    function place(){ if(!G) return; kJ.place([G.kx[0], G.ky, G.kx[1], G.ky]); if(cue.active()) cue.place(); }

    /* ================================================================ who goes where */
    function targets(fast){
      var st = S.st, w, used = {}, job = {}, i; G.wait = !!(S.q && S.q.p.wait && !S.q.done);
      if(G.wait){ P.forEach(function(p){ p.seat = -1; p.slot = p.id; send(p, slotOf(p.id), true, 0); }); return; }
      w = X.place(st.J, st.c, st.tr); var cert = {}, C = Math.min(st.c, st.J); w.cert.forEach(function(p){ cert[p] = 1; }); w.left.forEach(function(p){ job[p] = -1; });
      function fits(p, b){ return b >= 0 && b < st.J && (b < C) === !!cert[p]; }
      P.forEach(function(p){ if(job[p.id] !== -1 && fits(p.id, p.seat) && !used[p.seat]){ job[p.id] = p.seat; used[p.seat] = 1; } });
      P.forEach(function(p){ if(job[p.id] != null) return; for(i = cert[p.id] ? 0 : C; i < st.J; i++) if(!used[i]){ job[p.id] = i; used[i] = 1; break; } });
      var sl = {}, free = []; P.forEach(function(p){ if(job[p.id] === -1 && p.seat < 0 && p.slot >= 0 && !fast && p.slot < Math.max(G.per, w.left.length)){ sl[p.slot] = 1; } else p.slot = -1; }); for(i = 0; i < N; i++) if(!sl[i]) free.push(i);
      var n = 0; P.forEach(function(p){ var b = job[p.id]; if(b >= 0){ var mv = p.seat !== b; p.seat = b; p.slot = -1; send(p, seatOf(b), fast, mv ? n++ * 0.07 : 0); } else { p.seat = -1; if(p.slot < 0) p.slot = free.shift(); send(p, slotOf(p.slot), fast, 0.12 * rnd(p.id, 3)); } });
    }
    function floorOf(y){ if(y > G.y0 + 2) return G.rows; return clamp(Math.round((y - G.roof) / G.ch - 1), 0, G.rows - 1); }
    function send(p, to, fast, wait){
      if(fast){ p.x = to[0]; p.y = to[1]; p.path = null; p.at = 'there'; p.fade = 1; return; } if(p.path){ var e = p.path[p.path.length - 1]; if(Math.abs(e[0] - to[0]) + Math.abs(e[1] - to[1]) < 1) return; } else if(Math.abs(p.x - to[0]) + Math.abs(p.y - to[1]) < 1) return;
      if(K.reduced()){ p.x = to[0]; p.y = to[1]; p.path = null; p.at = 'there'; p.fade = 0; p.mark = 1; return; }
      var ys = G.y0 + G.h * 0.34, a = floorOf(p.y), b = floorOf(to[1]), pts = [[p.x, p.y]], L = 0, i, up = p.lift; 
      if(a === b && !up){ if(a < G.rows) pts.push(to); else pts.push(to); }
      else { // the lift joins the floors; the ground floor also opens to the pavement
        if(up) pts = [[p.x, p.y]]; else if(a >= G.rows - 1){ if(b >= G.rows - 1){ pts.push(a === G.rows ? [to[0], p.y] : [p.x, to[1]]); } else { if(a < G.rows) pts.push([p.x, ys]); pts.push([G.liftX, ys]); } } else pts.push([G.liftX, p.y]);
        if(!(a >= G.rows - 1 && b >= G.rows - 1) || up){ pts.push([G.liftX, b === G.rows || b === G.rows - 1 ? ys : to[1]]); if(b === G.rows - 1) pts.push([to[0], ys]); } pts.push(to);
      }
      for(i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); p.path = pts; p.len = L; p.k = 0; p.wait = wait || 0; p.v = Math.max(G.h * 2.6, L / 2.3); p.at = 'walk'; p.shown = 0;
    }
    function settled(){ return P.every(function(p){ return !p.path && p.fade >= 1; }) && B.every(function(b, i){ return b.down === (i < S.st.J ? 0 : 1) && b.gold === (i < Math.min(S.st.c, S.st.J) ? 1 : 0); }); }
    function move(p, dt){
      if(p.fade < 1) p.fade = Math.min(1, p.fade + dt / 0.35); if(p.mark && p.fade >= 1) p.mark = Math.max(0, p.mark - dt / 1.6); if(!p.path) return; if(p.wait > 0){ p.wait -= dt; return; }
      p.k += p.v * dt; var d = p.k, i, q = p.path; for(i = 1; i < q.length; i++){ var l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if(d <= l){ var t = l ? d / l : 1; p.x = mix(q[i - 1][0], q[i][0], t); p.y = mix(q[i - 1][1], q[i][1], t); var dx = q[i][0] - q[i - 1][0]; if(Math.abs(dx) > 1) p.dir = dx > 0 ? 1 : -1; p.lift = Math.abs(dx) < 1 && Math.abs(q[i][0] - G.liftX) < 1 && l > G.h * 0.8; return; } d -= l; }
      var e = q[q.length - 1]; p.x = e[0]; p.y = e[1]; p.path = null; p.lift = false; p.at = 'there'; p.dir = 1;
    }
    function boothsTo(dt){ var bk = hall().left > 10 ? 1 : 0; backA = dt == null ? bk : backA < bk ? Math.min(bk, backA + dt / 0.5) : Math.max(bk, backA - dt / 0.5); B.forEach(function(b, i){ var d = i < S.st.J ? 0 : 1, g = i < Math.min(S.st.c, S.st.J) ? 1 : 0, k = dt == null ? 1 : dt / 0.55; b.down = b.down < d ? Math.min(d, b.down + k) : Math.max(d, b.down - k); b.gold = b.gold < g ? Math.min(g, b.gold + k) : Math.max(g, b.gold - k); }); }

    function change(what, a){
      sync(); if(!G){ layout(true); } if(G) targets(false); if(K.reduced()) boothsTo(); words(what, a); run();
    }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, still = K.reduced(); last = t; if(!still) now0 += dt; P.forEach(function(p){ move(p, dt); }); if(!still) boothsTo(dt); if(S.q && S.q.grow != null && S.q.grow < 1) S.q.grow = still ? 1 : Math.min(1, S.q.grow + dt / 1.1);
      paint(); arrived(); if(seen && !document.hidden && (!still || P.some(function(p){ return p.fade < 1 || p.mark > 0; }))) raf = requestAnimationFrame(tick);
    }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo !== false){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function cloud(c, x, y, w){ var k = w / 100; c.fillStyle = 'rgba(255,255,255,.92)'; [[20, -13, 14], [44, -22, 18], [66, -24, 18], [86, -10, 11]].forEach(function(b){ c.beginPath(); c.arc(x + b[0] * k, y + b[1] * k, b[2] * k, 0, 7); c.fill(); }); rr(c, x + 6 * k, y - 18 * k, 90 * k, 18 * k, 9 * k); c.fill(); }
    function tree(c, x, y, h, i){ var u = h / 100, sw = Math.sin(now0 * 0.9 + i) * 1.6 * u; c.fillStyle = '#6E4F33'; c.beginPath(); c.moveTo(x - 4 * u, y); c.lineTo(x - 2 * u, y - 48 * u); c.lineTo(x + 2 * u, y - 48 * u); c.lineTo(x + 4 * u, y); c.fill(); [['#3C7A38', [[-15, -52, 15], [15, -53, 16], [0, -62, 22]]], ['#5A9E47', [[-9, -66, 15], [9, -68, 15], [1, -79, 14]]], ['#86C05F', [[-7, -77, 7], [-15, -62, 5], [7, -73, 5]]]].forEach(function(l, k){ c.fillStyle = l[0]; l[1].forEach(function(b){ c.beginPath(); c.arc(x + b[0] * u + sw * (k + 1) * 0.5, y + b[1] * u, b[2] * u, 0, 7); c.fill(); }); }); }
    function backdrop(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i, x; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      var kase = G.kase, y0 = kase ? H * 0.72 : G.y0; c.fillStyle = lg(c, 0, 0, 0, y0, ['#8CC4E6', '#CFE8F3', '#F4F1DE']); c.fillRect(0, 0, W, H);
      if(kase){ for(i = 0; i < 11; i++){ var bw = W / 9, h = H * (0.16 + rnd(i, 2) * 0.2); x = i * bw * 0.86 - 10; c.fillStyle = ['#C9B79C', '#B9A3A0', '#A9B7BE', '#CDBFA0'][i % 4]; c.fillRect(x, y0 - h, bw * 0.84, h); c.beginPath(); c.moveTo(x - 4, y0 - h); c.lineTo(x + bw * 0.42, y0 - h - bw * 0.3); c.lineTo(x + bw * 0.88, y0 - h); c.fillStyle = ['#9A5B45', '#6F7E88', '#8A5A4A'][i % 3]; c.fill(); for(var a = 0; a < 2; a++) for(var b = 0; b < Math.floor(h / 26); b++){ c.fillStyle = 'rgba(255,248,214,.75)'; c.fillRect(x + bw * (0.16 + a * 0.36), y0 - h + 9 + b * 25, bw * 0.17, 13); } } }
      else {
        var r = G.roof, x1 = W - 4; c.fillStyle = '#9FB9A0'; c.beginPath(); c.moveTo(0, r + 40); for(i = 0; i <= 12; i++) c.lineTo(i * W / 12, r - 6 - rnd(i, 7) * 20); c.lineTo(W, r + 40); c.fill();
        c.fillStyle = lg(c, 0, r, 0, G.y0, ['#D9C7A8', '#C4AE8A']); c.fillRect(4, r - 4, W - 8, G.y0 - r + 4); c.fillStyle = '#B09871'; c.fillRect(0, r - 12, W, 9); c.fillStyle = '#EADBC0'; c.fillRect(0, r - 12, W, 3); for(i = 0; i < W / 14; i++){ c.fillStyle = '#A28A64'; c.fillRect(i * 14 + 3, r - 3, 6, 3); }
        c.fillStyle = '#45606B'; c.fillRect(G.liftX - G.lift / 2 + 2, r, G.lift - 4, G.y0 - r); c.fillStyle = lg(c, G.liftX - G.lift / 2, 0, G.liftX + G.lift / 2, 0, ['rgba(190,225,235,.55)', 'rgba(235,248,250,.2)', 'rgba(190,225,235,.5)']); c.fillRect(G.liftX - G.lift / 2 + 2, r, G.lift - 4, G.y0 - r); c.strokeStyle = 'rgba(20,35,45,.7)'; c.lineWidth = 1.5; [-0.2, 0.2].forEach(function(k){ c.beginPath(); c.moveTo(G.liftX + k * G.lift, r); c.lineTo(G.liftX + k * G.lift, G.y0); c.stroke(); });
        for(i = 0; i < G.rows; i++){ var y = r + (i + 1) * G.ch; c.fillStyle = '#EFE2C9'; c.fillRect(4, y - G.slab, W - 8 - G.lift, G.slab); c.fillStyle = '#9C8460'; c.fillRect(4, y - G.slab * 0.3, W - 8 - G.lift, G.slab * 0.3); }
        for(i = X.HI; i < G.rows * G.cols; i++) entrance(c, cell(i));
      }
      c.fillStyle = lg(c, 0, y0, 0, H, ['#B8BDBE', '#D5D6D1']); c.fillRect(0, y0, W, H - y0); c.strokeStyle = 'rgba(70,80,85,.2)'; c.lineWidth = 1; for(i = 1; i < 5; i++){ x = y0 + (H - y0) * Math.pow(i / 5, 1.35); c.beginPath(); c.moveTo(0, x); c.lineTo(W, x); c.stroke(); } for(i = -4; i < 24; i++){ c.beginPath(); c.moveTo(W * 0.5 + (i - 10) * W / 18, y0); c.lineTo(W * 0.5 + (i - 10) * W / 11, H); c.stroke(); } c.fillStyle = 'rgba(40,50,55,.22)'; c.fillRect(0, y0, W, 5);
      return v;
    }
    function entrance(c, b){ var w = b.w, u = G.u; c.fillStyle = '#8E7550'; c.fillRect(b.x + 2, b.y, w - 4, b.h); rr(c, b.x + w * 0.16, b.y + b.h * 0.2, w * 0.68, b.h * 0.8, [w * 0.3, w * 0.3, 0, 0]); c.fillStyle = lg(c, 0, b.y, 0, b.y + b.h, ['#4F7C6A', '#2F5548']); c.fill(); c.fillStyle = 'rgba(230,245,240,.5)'; rr(c, b.x + w * 0.24, b.y + b.h * 0.3, w * 0.23, b.h * 0.34, 3); c.fill(); rr(c, b.x + w * 0.53, b.y + b.h * 0.3, w * 0.23, b.h * 0.34, 3); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(b.x + w * 0.5 + 3 * u, b.y + b.h * 0.72, 1.6 * u, 0, 7); c.fill(); }
    function sprite(key, w, h, fn){ if(ROOM[key]) return ROOM[key]; var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); fn(c); return (ROOM[key] = v); }
    function booth(c, i){
      var b = cell(i), st = B[i], k = kindOf(i, G.cols), u = G.u, x = b.x + 2, w = b.w - 4, who = null, C = i < Math.min(S.st.c, S.st.J), aw = G.aw; P.forEach(function(p){ if(p.seat === i) who = p; }); var here = who && !who.path;
      c.save(); c.beginPath(); c.rect(x, b.y, w, b.h); c.clip();
      if(st.down < 1){
        c.drawImage(sprite('r' + k, w, b.h, function(q){ room(q, k, w, b.h, u); }), x, b.y, w, b.h); c.save(); c.translate(x, b.y); lamp(c, w, b.h, u, here ? 1 : 0.15); c.restore();
        var q = seatOf(i); stool(c, q[0] + 2 * u, q[1], u);
        if(here){ var t = now0 + who.id * 1.7, pose = (t % 7) < 5.2 ? 'write' : 'sit', bob = K.reduced() ? 0 : Math.sin(t * 2.6) * 0.5 * u; person(c, who.id, pose, q[0], q[1] + bob, G.h, { noShade: true, cert: S.st.tr.indexOf(who.id) >= 0, alpha: who.fade }); }
        table(c, k, q[0], q[1], u, now0 + i, here && !K.reduced());
        if(!who && !G.wait){ var a = K.reduced() ? 0.5 : 0.5 + 0.5 * Math.sin(now0 * 2.4); c.lineWidth = 3; c.strokeStyle = C ? 'rgba(200,130,0,' + (0.45 + a * 0.5) + ')' : 'rgba(10,95,115,' + (0.35 + a * 0.45) + ')'; rr(c, x + 3, b.y + aw * 0.9, w - 6, b.h - aw * 0.9 - 4, 6); c.stroke(); var px = G.nar ? 11.5 : clamp(b.w * 0.15, 12, 15); c.font = '900 ' + px + 'px ' + font; var tw = c.measureText('empty').width + 12, ty = b.y + aw + (b.h - aw) * 0.32; rr(c, x + w / 2 - tw / 2, ty - px * 0.8, tw, px * 1.6, 5); c.fillStyle = '#FFFDF4'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = C ? '#8A5A00' : JOB; c.stroke(); c.fillStyle = C ? GINK : JOB; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('empty', x + w / 2, ty + 0.5); }
      }
      c.translate(x, b.y); shutter(c, w, b.h, G.h, ease(st.down)); c.globalAlpha = 1 - 0.55 * st.down;
      c.drawImage(sprite('a0', w, aw, function(q){ awning(q, w, aw, false, u); }), 0, 0, w, aw); if(st.gold > 0){ c.globalAlpha *= st.gold; c.drawImage(sprite('a1', w, aw, function(q){ awning(q, w, aw, true, u); }), 0, 0, w, aw); }
      c.restore();
    }
    function lampPost(c, x, y, h){ var u = h / 100; c.fillStyle = 'rgba(20,30,30,.16)'; c.beginPath(); c.ellipse(x, y, 7 * u, 1.6 * u, 0, 0, 7); c.fill(); c.fillStyle = '#33434C'; c.fillRect(x - 1.3 * u, y - 88 * u, 2.6 * u, 88 * u); rr(c, x - 3.4 * u, y - 8 * u, 6.8 * u, 8 * u, 1.5 * u); c.fill(); c.fillRect(x - 7 * u, y - 88 * u, 14 * u, 2 * u); c.fillStyle = '#FFF0B8'; c.beginPath(); c.arc(x, y - 93 * u, 5.4 * u, 0, 7); c.fill(); c.strokeStyle = '#33434C'; c.lineWidth = 1.2 * u; c.stroke(); }
    function planter(c, x, y, h, i){ tree(c, x, y - h * 0.12, h, i); var u = h / 100; c.fillStyle = lg(c, 0, y - 15 * u, 0, y, ['#A56A48', '#7C4A30']); c.beginPath(); c.moveTo(x - 13 * u, y - 16 * u); c.lineTo(x + 13 * u, y - 16 * u); c.lineTo(x + 10 * u, y); c.lineTo(x - 10 * u, y); c.closePath(); c.fill(); c.fillStyle = '#BC7E58'; c.fillRect(x - 14.5 * u, y - 18 * u, 29 * u, 4 * u); }
    function furniture(c){ var x0 = slotOf(2 * G.per - 1)[0] + G.h * 0.34, room = G.W - 8 - x0, y = G.y0 + G.pave * 0.5; if(room > G.h * 0.7) planter(c, x0 + G.h * 0.36, y + G.h * 0.2, G.h * 1.12, 1); if(room > G.h * 1.6) lampPost(c, x0 + G.h * 1.05, y + G.h * 0.12, G.h * 1.3); if(room > G.h * 2.2) planter(c, x0 + G.h * 1.75, y + G.h * 0.32, G.h * 1.2, 4); }
    function bench(c, back){ var a = slotOf(back ? G.per : 0), b = slotOf(back ? 2 * G.per - 1 : G.per - 1), x0 = a[0] - G.h * 0.16, x1 = b[0] + G.h * 0.14, y = a[1], u = G.u, i; c.fillStyle = 'rgba(20,30,30,.16)'; c.fillRect(x0, y - 2 * u, x1 - x0, 3 * u); c.fillStyle = '#48545B'; for(i = 0; i < 4; i++) c.fillRect(mix(x0 + 5 * u, x1 - 8 * u, i / 3), y - 28 * u, 3.4 * u, 28 * u); c.fillStyle = lg(c, 0, y - 31 * u, 0, y - 26 * u, ['#C28B55', '#8E5F35']); c.fillRect(x0, y - 31 * u, x1 - x0, 5 * u); c.fillStyle = '#A87443'; c.fillRect(x0, y - 52 * u, x1 - x0, 5 * u); c.fillRect(x0, y - 43 * u, x1 - x0, 5 * u); }
    function pill(c, t, x, y, bgc, col, px, al){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.1, h = px * 1.65, x0 = clamp(al === 'left' ? x : al === 'right' ? x - w : x - w / 2, 3, G.W - w - 3); rr(c, x0, y - h / 2, w, h, h / 2); c.fillStyle = bgc; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x0 + px * 0.55, y + 0.5); return [x0, y - h / 2, w, h]; }
    function name(c, p){ var h = G.h, y = p.y - h * (p.path || G.wait ? 1.06 : 0.8), a = K.reduced() ? 0 : Math.sin(now0 * 3) * 2; c.fillStyle = '#5B2A86'; c.beginPath(); c.moveTo(p.x + h * 0.03 - 6, y - 7 + a); c.lineTo(p.x + h * 0.03 + 6, y - 7 + a); c.lineTo(p.x + h * 0.03, y + 2 + a); c.fill(); pill(c, S.st.name, p.x + h * 0.03, y - 15 + a, '#5B2A86', '#fff', G.nar ? 12.5 : 14); }
    function street(c, p){
      var tr = S.st.tr.indexOf(p.id) >= 0, h = G.h; if(p.path){ var w = p.wait > 0 ? null : p.lift ? null : (p.k / (h * 0.62)) % 1; if(p.lift){ c.fillStyle = '#E8B84A'; c.fillRect(G.liftX - G.lift * 0.42, p.y, G.lift * 0.84, 4); } person(c, p.id, 'stand', p.x, p.y, h, { walk: w, flip: p.dir < 0, cert: tr }); return; }
      if(G.wait){ var id = (p.id * 7) % 5, sw = K.reduced() ? 0 : Math.sin(now0 * 1.1 + p.id * 2) * 0.6 * G.u; person(c, p.id, id === 1 ? 'cross' : id === 3 ? 'phone' : 'stand', p.x + sw, p.y, h, { cert: tr }); return; }
      person(c, p.id, 'sit-w', p.x, p.y, h, { cert: tr, alpha: p.fade });
    }
    function seated(){ return P.filter(function(p){ return (!p.path || p.wait > 0) && p.y > G.y0 + G.h * 0.6; }).length; } // who sits on the bench right now
    function sign(c, n, q){ // the count follows the bench, also in the middle of a change
      var w = G.sign, x = G.pad, y1 = G.H - G.foot - 10, h = clamp(G.h * 0.86, 58, 104), y = y1 - h - G.h * 0.2, zero = n === 0; c.fillStyle = '#48545B'; c.fillRect(x + w * 0.2, y + h, 5, y1 - y - h); c.fillRect(x + w * 0.76, y + h, 5, y1 - y - h); rr(c, x, y, w, h, 10); c.fillStyle = q ? '#46525A' : zero ? JOB : LEFT; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(h * 0.5) + 'px ' + font; c.fillText(q ? '?' : String(n), x + w / 2, y + h * 0.37); c.font = '900 ' + (G.nar ? 12.5 : clamp(w * 0.155, 13, 17)) + 'px ' + font; c.fillText(q || n !== 1 ? 'left out' : 'left out', x + w / 2, y + h * 0.78);
    }
    function paint(){
      if(!G) return; var c = cx, W = G.W, i, q = S.q; if(!bg) bg = backdrop(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(!G.kase){ c.save(); c.beginPath(); c.rect(0, 0, W, G.roof - 12); c.clip(); } if(G.kase || G.roof > 60) for(i = 0; i < 3; i++) cloud(c, ((rnd(i, 2) + i * 0.36) * W + now0 * (4 + i * 2)) % (W + 160) - 130, (G.kase ? 60 : G.roof - 14) - i * 13, 86 + i * 26); if(!G.kase) c.restore();
      if(G.kase){ boards(c); return; }
      for(i = 0; i < X.HI; i++) booth(c, i);
      furniture(c); if(!G.wait && backA > 0){ c.globalAlpha = backA; bench(c, true); c.globalAlpha = 1; } var row = P.filter(function(p){ return p.seat < 0 || p.path; }).sort(function(a, b){ return a.y - b.y || a.x - b.x; }), y1 = slotOf(0)[1], drawn = false;
      row.forEach(function(p){ if(!drawn && p.y > y1 - G.h * 0.15){ if(!G.wait) bench(c, false); drawn = true; } street(c, p); }); if(!drawn && !G.wait) bench(c, false);
      P.forEach(function(p){ if(p.mark > 0){ c.globalAlpha = Math.min(1, p.mark * 2); c.lineWidth = 3; c.strokeStyle = p.seat < 0 ? LEFT : JOB; c.beginPath(); c.ellipse(p.x + G.h * 0.06, p.y - G.h * 0.36, G.h * 0.3, G.h * 0.44, 0, 0, 7); c.stroke(); c.globalAlpha = 1; } });
      sign(c, seated(), G.wait); if(S.st.star >= 0) name(c, P[S.st.star]);
      if(G.knob){ var px = G.nar ? 14 : 16; text(c, 'Jobs open: ' + S.st.J, G.kx[0] - (G.nar ? 26 : 30), G.ky - 33, px, INK, 'left', 900); }
    }
    function boards(c){ // Trouble or issue: two boards on the street, counts first, people out of a hundred once it is answered
      var b = S.q.p.board, W = G.W, H = G.H, nar = G.nar, two = b.y1 != null, w = Math.min(nar ? W * 0.47 : 420, two ? W * 0.46 : W * 0.7), y = nar ? 10 : 22, done = S.q.done, gr = done ? (S.q.grow == null ? 1 : S.q.grow) : 0, h0 = nar ? 108 : 150, h = h0 + ((w - 28) / 25 * 7.6 + (nar ? 30 : 42)) * ease(gr * 2), fmt = function(v){ return String(v).replace(/\B(?=(\d{3})+$)/g, ','); }, f = nar ? 0.8 : 1;
      [[b.y1, b.a1, b.n1, b.r1], [b.y2, b.a2, b.n2, b.r2]].forEach(function(d, k){
        var x = two ? (k ? W * 0.75 - w / 2 : W * 0.25 - w / 2) : W / 2 - w / 2, y1 = H * 0.86; if(!two && !k) return; c.fillStyle = '#5B4A38'; c.fillRect(x + w * 0.14, y + h - 4, 8, y1 - y - h + 4); c.fillRect(x + w * 0.82, y + h - 4, 8, y1 - y - h + 4); rr(c, x, y, w, h, 12); c.fillStyle = '#FFFDF4'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#7B5E40'; c.stroke(); rr(c, x + 5, y + 5, w - 10, 30 * f + 4, 8); c.fillStyle = k ? '#5B2A86' : '#46525A'; c.fill();
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + 20 * f + 'px ' + font; c.fillText(String(d[0]), x + w / 2, y + 7 + 16 * f); c.fillStyle = INK; c.font = '900 ' + (nar ? 20 : 31) + 'px ' + font; c.fillText(fmt(d[1]) + ' of ' + fmt(d[2]), x + w / 2, y + (nar ? 54 : 70)); c.font = '800 ' + (nar ? 12.5 : 17) + 'px ' + font; c.fillText(b.who, x + w / 2, y + (nar ? 76 : 102)); c.fillText(b.what, x + w / 2, y + (nar ? 93 : 126));
        if(gr > 0.4){ var top = y + (nar ? 106 : 146), n = 100, cols = 25, dx = (w - 28) / cols, dy = dx * 1.85, i, on = Math.round(d[3]); for(i = 0; i < n; i++){ var px = x + 14 + (i % cols + 0.5) * dx, py = top + (Math.floor(i / cols) + 0.5) * dy, lit = i < on && gr > i / Math.max(1, on) * 0.8; c.globalAlpha = Math.min(1, (gr - 0.4) * 5); c.fillStyle = lit ? LEFT : '#B9C3C8'; c.beginPath(); c.arc(px, py - dy * 0.22, dx * 0.2, 0, 7); c.fill(); rr(c, px - dx * 0.28, py - dy * 0.03, dx * 0.56, dy * 0.42, dx * 0.2); c.fill(); } c.globalAlpha = 1; text(c, M.fixed(d[3], 1) + '%: about ' + on + ' in 100', x + w / 2, y + h - (nar ? 13 : 16), nar ? 12 : 16, LEFT, 'center', 900, false); }
      });
      var yf = H - 8 - G.foot, ph = Math.min(H * (nar ? 0.27 : 0.3), (yf - y - h - 34) / 1.03); if(two) tree(c, W * 0.5, H * 0.79, Math.min(H * 0.34, (H * 0.79 - y - h) * 1.05), 1); else { tree(c, W * 0.1, H * 0.8, H * 0.4, 2); tree(c, W * 0.9, H * 0.8, H * 0.38, 5); } for(var i = 0; i < 4; i++){ var dir = i % 2 ? 1 : -1, sp = 22 + i * 5, x = ((rnd(i, 5) * W + now0 * sp) % (W + 80)) - 40; if(dir < 0) x = W - x; person(c, (S.q.seed + 5 * i + 3) % N, 'stand', x, yf - 16 - i * 3, ph * 0.86, { walk: K.reduced() ? null : (now0 * sp / (ph * 0.5)) % 1, flip: dir < 0 }); }
      person(c, S.q.seed % N, 'stand', W / 2, yf, ph, {}); pill(c, S.q.p.person, W / 2, yf - ph * 1.02 - (nar ? 16 : 22), '#5B2A86', '#fff', nar ? 13 : 15);
    }

    /* ---- words */
    var later = ''; function arrived(){ if(later && !S.q && settled()){ cause.say(later); later = ''; } }
    function words(what, a){
      var st = S.st, h = hall(), q = S.q, t = N + ' people look for work. ' + X.pl(st.J, 'job') + ' open, ' + h.c + ' of them for people with a certificate. ' + X.pl(h.T, 'person has', 'people have') + ' one.';
      if(q && q.p.type === 'case'){ var b = q.p.board; cv.setAttribute('aria-label', 'Boards on a street. ' + (b.y1 ? b.y1 + ': ' + b.a1 + ' of ' + b.n1 + ' ' + b.who + ' ' + b.what + '. ' : '') + b.y2 + ': ' + b.a2 + ' of ' + b.n2 + ' ' + b.who + ' ' + b.what + '.'); return; }
      if(!(q && q.p.wait && !q.done)) t += ' ' + X.pl(h.filled, 'job is', 'jobs are') + ' filled, ' + h.empty + ' empty, and ' + X.pl(h.left, 'person is', 'people are') + ' left out.'; cv.setAttribute('aria-label', 'An arcade of work places and a bench outside. ' + t); if(q) return;
      var m = a && /train|cert/.test(what) ? X.after(a.h, h, !X.same(a.left, X.place(st.J, st.c, st.tr).left), what) : X.line(h); say(X.plain(m)); refLater();
      // the verdict waits until everybody has arrived; until then only what the student did
      if(settled()){ later = ''; cause.say(m); } else { later = m; cause.say(a && /train|cert/.test(what) ? m.split(/[,.] /)[0].replace(/\.$/, '') + '.' : 'Now there are [[job|' + st.J + ' jobs]] for ' + N + ' people.'); }
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k - 4]; }
    var cue = K.cue(layer, { key: 'sgy-jc-jobs', text: 'Drag to open or close jobs', side: 'below', at: function(){ return at(kJ.el.querySelector('.tk2-knob')); } });
    var tour = K.tour({ key: 'sgy-jc', label: 'Show me how', steps: [
      { id: 'train', text: 'Give one more person a certificate. Watch who goes in, who comes out, and the number on the sign.', target: function(){ return sT.el; } },
      { id: 'jobs', text: 'Now open more jobs. What happens to the number?', target: function(){ return kJ.el.querySelector('.tk2-knob'); } },
      { id: 'cert', text: 'Try “Jobs that need a certificate”, and train people again. This time the number moves. Why?', target: function(){ return sel; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ clearTimeout(timer); sel.value = 'few'; EX = S.st = pre('few'); change('set'); } tour.start(true); }
    var ref = el('div', 'jc-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var h = hall(), o = ''; if(!S.q) o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This town in numbers</h3>' + T.dataTable(['', 'Number'], [['People looking for work', N], ['Jobs open', h.J], ['Jobs that need a certificate', h.c], ['People with a certificate', h.T], ['Jobs filled', h.filled], ['Jobs empty', h.empty], ['Left out', h.left], ['Left out even if everyone had a certificate', h.least]]);
      ref.innerHTML = o + '<h3 class="ls-title-l">Two questions</h3><p><b>Who is left out?</b> A certificate moves one person ahead of another. That can change a life.</p><p><b>How many are left out?</b> That changes when more jobs are <b>filled</b>: because there are more of them, or because people and jobs fit better.</p><p>The first question looks for causes close to a person, the second for causes in how work is arranged. The sociological imagination asks both.</p>' +
        '<h3 class="ls-title-l">In the real world</h3><p>The Bureau of Labor Statistics compares unemployed people with job openings in the United States. In July 2009 there were 6.5 unemployed people for each opening, in April 2020 there were 5.0, in December 2022 only 0.5, and in January 2025 there were 0.9. The people did not change that fast.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Certificate jobs take only people with a certificate. The other jobs take them first as well, then go down the line. That order is our choice; real employers choose in many ways, and not always fairly. Nobody has a worse chance here because of who they are, which is not true everywhere.</p><p>Left out: pay, hours, moving to another town, and time. Over the years trained people may start firms or draw new employers to a town, so training can also add jobs. Economists study how much. This hall shows one moment, with the jobs that exist that day.</p><p>The town, its people and its numbers are invented.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'jc-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function copy(t){ return { J: t.J, c: t.c, tr: t.tr.slice(), star: t.star, name: t.name }; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function show(st){ S.st = st; sync(); G = null; layout(true); boothsTo(); targets(true); paint(); words(); run(); }
    function openQ(){
      var q = S.q, p = q.p, make = p.type === 'make'; if(!q.st) q.st = p.st ? copy(p.st) : copy(EX); clearTimeout(timer);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'jc-form'), msg = el('div', 'jc-msg'), sol = el('ol', 'jc-sol'), act = el('div', 'jc-act'), ops = [], inp = null, num = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!make && !p.options){ num = el('label', 'jc-num', '<span class="jc-lab">Your answer</span><span class="jc-in"><input type="text" inputmode="numeric" autocomplete="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'jc-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'jc-op', '<input type="radio" name="jc-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri jc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function answer(){ if(make) return S.st; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(p.type === 'remedy'){ play(p.to[answer()]); seeTop(); }
      });
      function play(to){ S.st = q.st = Object.assign(copy(to), { star: p.st.star, name: p.st.name }); change(); }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = p.key; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        var h, ans = p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : inp ? p.key + (p.unit === 'percent' ? '%' : ' ' + (p.key === 1 ? { people: 'person', jobs: 'job' }[p.unit] : p.unit)) : null, kase = p.type === 'case'; sync();
        // the rest of the picture answers too: the doors open, or the change plays
        if(!kase){ G.wait = false; if(p.type === 'which') play(p.to); else if(p.type === 'remedy') play(p.to[p.answer]); else if(make && shown) play(p.way); }
        q.place(); layout(); if(kase){ q.grow = 0; run(); } else change(); h = hall(); if(make) ans = h.left + ' left out' + (p.goal.empty != null ? ', ' + h.empty + ' jobs empty' : '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        var so = make && !shown ? [h.J + ' jobs, ' + h.c + ' with a certificate, ' + h.T + ' trained: ' + h.filled + ' filled, ' + h.empty + ' empty, ' + h.left + ' left out.', p.solution[1]] : p.solution; sol.innerHTML = so.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'jc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('sociology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; show(EX); cue.show(); } refHtml(); if(user) T.event('sociology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'jc-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX); refHtml(); waiting.push(function(){ paint(); });
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__jc = { S: S, P: P, B: B, G: function(){ return G; }, hall: hall, busy: function(){ return !settled(); }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
