/* Scene art and motion for every tool (docs/scene-fx.md). window.LevlFx:
     live(host)            CSS motion classes (scene-fx.css: fx-drift, fx-sway, fx-swim ...) inside host keep one clock, so a tool
                           that redraws its SVG while a knob is dragged never makes a cloud or a fish jump back.
     canvas(host, o)       a canvas over (or under) a scene for what SVG draws badly: smoke, haze, rain, spray. o.draw(c, w, h, t, dt);
                           stops off screen, in a hidden tab and with motion off (one still frame is drawn instead).
     puff(color)           a soft smoke sprite; Smoke, Rain: small particle systems on it.
     art.*                 drawn scenery as SVG strings (clouds, ridges, trees, fish, houses' smoke, sun, grass, water line).
   It draws. No science, numbers or grading live here, and nothing here reads or changes a tool's state. */
(function(root){
  'use strict';
  function reduced(){ try{ if(root.LevlMotion && root.LevlMotion.reduced) return !!root.LevlMotion.reduced(); return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
  function f(v){ return String(Math.round(v * 10) / 10); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function hex(c){ if(Array.isArray(c)) return c; var n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function mix(a, b, t){ a = hex(a); b = hex(b); return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')'; }

  /* one clock for every looping animation in a scene */
  function live(host){
    if(!host || host._fxlive) return; host._fxlive = true;
    host.classList.add('fx-live');
    var q = 0;
    function sync(){ q = 0; if(!host.getAnimations) return;
      host.getAnimations({ subtree: true }).forEach(function(a){ if(a.animationName && a.animationName.indexOf('fx-') === 0 && a.startTime !== 0) try{ a.startTime = 0; }catch(e){} }); }
    function ask(){ if(!q) q = requestAnimationFrame(sync); }
    if(root.MutationObserver) new MutationObserver(ask).observe(host, { childList: true, subtree: true });
    if(root.IntersectionObserver) new IntersectionObserver(function(es){ host.classList.toggle('fx-off', !es[es.length - 1].isIntersecting); }).observe(host);
    ask();
  }

  function canvas(host, o){
    var cv = document.createElement('canvas'), c = cv.getContext('2d'), w = 0, h = 0, dpr = 1, raf = 0, last = 0, t = o.t0 || 0, seen = true, on = true;
    cv.className = 'fx-canvas' + (o.cls ? ' ' + o.cls : ''); cv.setAttribute('aria-hidden', 'true');
    if(o.before) host.insertBefore(cv, o.before); else host.appendChild(cv);
    function size(){ var W = host.clientWidth, H = host.clientHeight, d = Math.min(root.devicePixelRatio || 1, W > 900 ? 1.25 : 1.75); if(W === w && H === h && d === dpr) return; w = W; h = H; dpr = d; cv.width = Math.max(1, Math.round(W * d)); cv.height = Math.max(1, Math.round(H * d)); }
    function draw(dt){ size(); if(!w || !h) return; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; o.draw(c, w, h, t, dt); }
    function run(){ return on && seen && !document.hidden && !reduced(); }
    function frame(ts){ raf = 0; if(!run()) return; var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts; t += dt; draw(dt); raf = requestAnimationFrame(frame); }
    // still: motion off. The systems are run ahead a few seconds unseen, so the still frame shows full smoke, not a bare stack
    function still(){ if(!on) return; size(); for(var i = 0; i < 90; i++){ t += 0.05; if(o.step) o.step(0.05, t); } draw(0); }
    function kick(){ if(run()){ if(!raf){ last = 0; raf = requestAnimationFrame(frame); } } else if(on && !document.hidden) still(); }
    if(root.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) kick(); }).observe(host);
    document.addEventListener('visibilitychange', kick);
    kick();
    return { el: cv, kick: kick, show: function(v){ on = v; cv.style.display = v ? '' : 'none'; if(v) kick(); }, warm: function(s){ for(var i = 0; i < s * 20; i++){ t += 0.05; if(o.step) o.step(0.05, t); } } };
  }

  /* a soft, slightly lumpy puff in one color */
  var PUFF = {};
  function puff(col){
    if(PUFF[col]) return PUFF[col];
    var S = 96, e = document.createElement('canvas'); e.width = e.height = S; var c = e.getContext('2d');
    for(var i = 0; i < 9; i++){ var a = rnd(i, 3) * 6.283, d = i ? rnd(i, 5) * 17 : 0, r = i ? 15 + rnd(i, 7) * 13 : 32, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, g = c.createRadialGradient(x, y, 0, x, y, r);
      var k = hex(col); g.addColorStop(0, 'rgba(' + k + ',.42)'); g.addColorStop(0.55, 'rgba(' + k + ',.18)'); g.addColorStop(1, 'rgba(' + k + ',0)'); c.fillStyle = g; c.fillRect(0, 0, S, S); }
    return (PUFF[col] = e);
  }
  /* smoke from a point. o: rate (puffs a second), life, r0, r1, vx, vy, spread, color, alpha, ceil (a lid it flattens under), max */
  function Smoke(o){ this.o = o; this.p = []; this.acc = 0; this.n = 0; }
  Smoke.prototype.step = function(dt, x, y, over){
    var o = over ? Object.assign({}, this.o, over) : this.o, p = this.p, i;
    this.acc += o.rate * dt;
    while(this.acc >= 1){ this.acc -= 1; this.n++; var k = this.n; p.push({ x: x + (rnd(k, 1) - 0.5) * o.r0, y: y, a: 0, r: rnd(k, 2), vx: o.vx * (0.75 + rnd(k, 3) * 0.5), vy: o.vy * (0.75 + rnd(k, 4) * 0.5), s: rnd(k, 5) * 6.28 }); }
    for(i = p.length - 1; i >= 0; i--){ var q = p[i]; q.a += dt / o.life; if(q.a >= 1){ p.splice(i, 1); continue; }
      var slow = 1 - q.a * 0.55; q.x += (q.vx * (0.35 + q.a * 0.9) + Math.sin(q.s + q.a * 7) * (o.spread || 4)) * dt; q.y += q.vy * slow * dt;
      if(o.ceil != null){ var rr = lerp(o.r0, o.r1, Math.pow(q.a, 0.7)) * 0.42; if(q.y < o.ceil + rr){ q.y = lerp(q.y, o.ceil + rr, Math.min(1, dt * 6)); q.x += (q.s > 3.14 ? 1 : -0.7) * (o.flat || 16) * dt; } } }
  };
  Smoke.prototype.draw = function(c, over){
    var o = over ? Object.assign({}, this.o, over) : this.o, sp = puff(o.color);
    for(var i = 0; i < this.p.length; i++){ var q = this.p[i], r = lerp(o.r0, o.r1, Math.pow(q.a, 0.7)) * (0.8 + q.r * 0.4), al = o.alpha * Math.min(1, q.a * 9) * Math.pow(1 - q.a, 0.8); if(al < 0.01) continue; c.globalAlpha = al; c.drawImage(sp, q.x - r, q.y - r, r * 2, r * 2); }
    c.globalAlpha = 1;
  };
  /* rain falling from y0 to ground(x); splash rings where it lands. o: color, speed, len, slant */
  function Rain(o){ this.o = o; this.d = []; this.s = []; this.k = 0; }
  Rain.prototype.step = function(dt, n, x0, x1, y0, ground){
    var d = this.d, o = this.o, i;
    while(d.length < n){ this.k++; d.push({ x: lerp(x0, x1, rnd(this.k, 1)), y: lerp(y0, ground(x0), rnd(this.k, 2)), v: o.speed * (0.8 + rnd(this.k, 3) * 0.4) }); }
    if(d.length > n) d.length = n;
    for(i = 0; i < d.length; i++){ var q = d[i]; q.y += q.v * dt; q.x += (o.slant || 0) * q.v * dt; if(q.y > ground(q.x)){ if(this.s.length < 40) this.s.push({ x: q.x, y: ground(q.x), a: 0 }); this.k++; q.x = lerp(x0, x1, rnd(this.k, 1)); q.y = y0 + rnd(this.k, 2) * 14; } }
    for(i = this.s.length - 1; i >= 0; i--){ this.s[i].a += dt * 2.6; if(this.s[i].a >= 1) this.s.splice(i, 1); }
  };
  Rain.prototype.draw = function(c, col){
    var o = this.o, i, L = o.len; c.strokeStyle = col || o.color; c.lineCap = 'round'; c.lineWidth = o.w || 1.8; c.globalAlpha = o.alpha || 0.8; c.beginPath();
    for(i = 0; i < this.d.length; i++){ var q = this.d[i]; c.moveTo(q.x, q.y); c.lineTo(q.x - (o.slant || 0) * L, q.y - L); } c.stroke();
    c.lineWidth = 1.2; for(i = 0; i < this.s.length; i++){ var s = this.s[i]; c.globalAlpha = (1 - s.a) * 0.75; c.beginPath(); c.ellipse(s.x, s.y, 2 + s.a * 8, 0.8 + s.a * 2.2, 0, 0, 6.3); c.stroke(); } c.globalAlpha = 1;
  };

  /* ---------------------------------------------------------------- drawn scenery (SVG strings) */
  var A = {}, uid = 0;
  A.uid = function(){ return 'fxg' + (++uid); };
  A.grad = function(id, stops, o){ o = o || {}; return '<linearGradient id="' + id + '" x1="' + (o.x1 || 0) + '" y1="' + (o.y1 || 0) + '" x2="' + (o.x2 || 0) + '" y2="' + (o.y2 == null ? 1 : o.y2) + '">' + stops.map(function(s){ return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>'; };
  A.rad = function(id, stops, o){ o = o || {}; return '<radialGradient id="' + id + '" cx="' + (o.cx || '50%') + '" cy="' + (o.cy || '50%') + '" r="' + (o.r || '50%') + '">' + stops.map(function(s){ return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</radialGradient>'; };
  /* a cloud, w wide, its flat foot at y. o: top, foot (colors), o.op, drift (class), i (which of four shapes) */
  A.cloud = function(x, y, w, o){
    o = o || {}; var k = w / 100, id = A.uid(), i = (o.i || 0) % 4;
    var B = [[[18, -14, 15], [38, -25, 20], [62, -21, 18], [82, -11, 12]], [[16, -10, 12], [33, -20, 16], [55, -30, 21], [79, -14, 15]], [[20, -13, 14], [44, -20, 17], [68, -26, 19], [86, -10, 10]], [[14, -9, 10], [30, -16, 14], [50, -19, 15], [72, -17, 14], [88, -8, 9]]][i];
    var s = B.map(function(b){ return '<circle cx="' + f(b[0] * k) + '" cy="' + f(b[1] * k) + '" r="' + f(b[2] * k) + '"/>'; }).join('') + '<rect x="' + f(3 * k) + '" y="' + f(-19 * k) + '" width="' + f(94 * k) + '" height="' + f(19 * k) + '" rx="' + f(9.5 * k) + '"/>';
    var hi = B.map(function(b){ return '<circle cx="' + f((b[0] - b[2] * 0.2) * k) + '" cy="' + f((b[1] - b[2] * 0.22) * k) + '" r="' + f(b[2] * 0.68 * k) + '"/>'; }).join('');
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g class="' + (o.cls == null ? 'fx-drift' : o.cls) + '"' + (o.op != null ? ' opacity="' + o.op + '"' : '') + ' style="--fx-d:' + (16 + i * 5) + 's;--fx-x:' + f(o.amp == null ? w * 0.16 : o.amp) + 'px"><g fill="' + (o.foot || '#E2ECF4') + '">' + s + '</g><g fill="' + (o.top || '#FFFFFF') + '" opacity="' + (o.hi == null ? 0.8 : o.hi) + '">' + hi + '</g></g></g>';
  };
  /* a mountain or hill line from x0 to x1: sharp (peaks) or soft; returns the path's d, closed at y1 */
  A.ridge = function(x0, x1, y, amp, n, seed, y1, soft){
    var p = [], i, w = (x1 - x0) / n; for(i = 0; i <= n; i++){ var up = i % 2 ? 1 : 0.35; p.push([x0 + i * w + (i && i < n ? (rnd(i, seed) - 0.5) * w * 0.5 : 0), y - amp * (up * (0.6 + 0.4 * rnd(i, seed + 2)))]); }
    var d = 'M' + f(x0) + ' ' + f(y1) + 'L' + f(p[0][0]) + ' ' + f(p[0][1]);
    for(i = 1; i <= n; i++){ if(soft){ var mx = (p[i - 1][0] + p[i][0]) / 2; d += 'C' + f(mx) + ' ' + f(p[i - 1][1]) + ' ' + f(mx) + ' ' + f(p[i][1]) + ' ' + f(p[i][0]) + ' ' + f(p[i][1]); } else { var ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1]; d += 'L' + f(lerp(ax, bx, 0.45)) + ' ' + f(lerp(ay, by, 0.45) + (rnd(i, seed + 5) - 0.3) * amp * 0.12) + 'L' + f(bx) + ' ' + f(by); } }
    return d + 'L' + f(x1) + ' ' + f(y1) + 'Z';
  };
  /* a tree standing at (x, y), h tall. kind 'pine' | 'oak' | 'birch' | 'palm'; health 1 (full) to 0 (bare, gray) */
  A.tree = function(x, y, h, kind, health, i){
    health = health == null ? 1 : health; i = i || 0; var u = h / 100, o = '', lf = kind === 'pine' ? ['#1F5B45', '#2F7A58', '#4C9A70'] : ['#3C7A38', '#5A9E47', '#86C05F'], dead = kind === 'pine' ? ['#6E6048', '#8A7A5C', '#A39475'] : ['#8A7440', '#A98F52', '#C4AC6C'];
    var L = lf.map(function(c, j){ return mix(dead[j], c, clamp(health * 1.25 - 0.15, 0, 1)); }), op = clamp(health * 1.6, 0.0, 1), sk = 0.62 + 0.38 * health;
    var s = '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><ellipse cx="0" cy="0" rx="' + f(22 * u) + '" ry="' + f(4 * u) + '" fill="#0E2A18" opacity=".16"/><g class="fx-sway" style="--fx-d:' + f(4.5 + rnd(i, 4) * 2.5) + 's;--fx-l:' + f(-rnd(i, 6) * 5) + 's">';
    if(kind === 'pine'){
      s += '<path fill="#6B4E33" d="M' + f(-3 * u) + ' 0L' + f(-1.2 * u) + ' ' + f(-90 * u) + 'h' + f(2.4 * u) + 'L' + f(3 * u) + ' 0z"/>';
      if(health < 0.75) s += '<path stroke="#6B4E33" stroke-width="' + f(1.6 * u) + '" fill="none" d="M0 ' + f(-28 * u) + 'l' + f(-15 * u) + ' ' + f(-5 * u) + 'M0 ' + f(-40 * u) + 'l' + f(14 * u) + ' ' + f(-6 * u) + 'M0 ' + f(-54 * u) + 'l' + f(-11 * u) + ' ' + f(-5 * u) + 'M0 ' + f(-66 * u) + 'l' + f(8 * u) + ' ' + f(-5 * u) + '"/>';
      [[-14, 27, 34], [-36, 22, 30], [-56, 16, 27], [-74, 10, 26]].forEach(function(t, j){ var w = t[1] * sk; s += '<g opacity="' + f(op * 10) / 10 + '"><path fill="' + L[j < 2 ? 0 : 1] + '" d="M' + f(-w * u) + ' ' + f(t[0] * u) + 'Q' + f(-w * 0.35 * u) + ' ' + f((t[0] - t[2] * 0.55) * u) + ' 0 ' + f((t[0] - t[2]) * u) + 'Q' + f(w * 0.35 * u) + ' ' + f((t[0] - t[2] * 0.55) * u) + ' ' + f(w * u) + ' ' + f(t[0] * u) + 'Q' + f(w * 0.5 * u) + ' ' + f((t[0] + 5) * u) + ' 0 ' + f((t[0] + 2) * u) + 'Q' + f(-w * 0.5 * u) + ' ' + f((t[0] + 5) * u) + ' ' + f(-w * u) + ' ' + f(t[0] * u) + 'z"/><path fill="' + L[2] + '" opacity=".55" d="M' + f(-w * 0.8 * u) + ' ' + f((t[0] - 1) * u) + 'Q' + f(-w * 0.3 * u) + ' ' + f((t[0] - t[2] * 0.55) * u) + ' 0 ' + f((t[0] - t[2]) * u) + 'L' + f(-w * 0.12 * u) + ' ' + f((t[0] - 4) * u) + 'z"/></g>'; });
    } else if(kind === 'palm'){
      s += '<path fill="none" stroke="#9A7448" stroke-width="' + f(5 * u) + '" stroke-linecap="round" d="M0 0Q' + f(9 * u) + ' ' + f(-45 * u) + ' ' + f(2 * u) + ' ' + f(-80 * u) + '"/>';
      [-170, -140, -100, -60, -25, 8].forEach(function(a, j){ var r = a * Math.PI / 180, X = Math.cos(r) * 36, Y = Math.sin(r) * 22; s += '<path fill="' + L[j % 3] + '" d="M' + f(2 * u) + ' ' + f(-80 * u) + 'Q' + f((2 + X * 0.5) * u) + ' ' + f((-90 + Y) * u) + ' ' + f((2 + X) * u) + ' ' + f((-68 + Y * 0.7) * u) + 'Q' + f((2 + X * 0.5) * u) + ' ' + f((-80 + Y) * u) + ' ' + f(2 * u) + ' ' + f(-80 * u) + 'z"/>'; });
    } else {
      s += '<path fill="' + (kind === 'birch' ? '#E9E4D8' : '#73502F') + '" d="M' + f(-4 * u) + ' 0Q' + f(-2.5 * u) + ' ' + f(-24 * u) + ' ' + f(-2.5 * u) + ' ' + f(-46 * u) + 'h' + f(5 * u) + 'Q' + f(2.5 * u) + ' ' + f(-24 * u) + ' ' + f(4 * u) + ' 0z"/><path fill="none" stroke="' + (kind === 'birch' ? '#CFC8B8' : '#73502F') + '" stroke-width="' + f(2.6 * u) + '" stroke-linecap="round" d="M0 ' + f(-36 * u) + 'l' + f(-14 * u) + ' ' + f(-18 * u) + 'M0 ' + f(-42 * u) + 'l' + f(13 * u) + ' ' + f(-20 * u) + 'M0 ' + f(-46 * u) + 'v' + f(-24 * u) + '"/>';
      s += '<g opacity="' + op.toFixed(2) + '"><g fill="' + L[0] + '"><circle cx="' + f(-15 * u) + '" cy="' + f(-52 * u) + '" r="' + f(15 * sk * u) + '"/><circle cx="' + f(15 * u) + '" cy="' + f(-53 * u) + '" r="' + f(16 * sk * u) + '"/><circle cx="0" cy="' + f(-62 * u) + '" r="' + f(22 * sk * u) + '"/></g><g fill="' + L[1] + '"><circle cx="' + f(-9 * u) + '" cy="' + f(-66 * u) + '" r="' + f(15 * sk * u) + '"/><circle cx="' + f(9 * u) + '" cy="' + f(-68 * u) + '" r="' + f(15 * sk * u) + '"/><circle cx="' + f(1 * u) + '" cy="' + f(-79 * u) + '" r="' + f(14 * sk * u) + '"/></g><g fill="' + L[2] + '" opacity=".75"><circle cx="' + f(-7 * u) + '" cy="' + f(-77 * u) + '" r="' + f(7.5 * sk * u) + '"/><circle cx="' + f(-15 * u) + '" cy="' + f(-62 * u) + '" r="' + f(5.5 * sk * u) + '"/><circle cx="' + f(7 * u) + '" cy="' + f(-73 * u) + '" r="' + f(5 * sk * u) + '"/></g></g>';
    }
    return s + '</g></g>';
  };
  /* a fish, nose to the left, len long, centred at 0,0; its tail beats (fx-tail) */
  var FISH = { bass: ['#6F8F4E', '#A9BE7E', '#F0EBCB', '#3F5A2C'], trout: ['#7D6A4B', '#C39A6B', '#F3DFC0', '#5B3D25'], perch: ['#9A8A2E', '#E0C24A', '#FBF1C4', '#4B4A1E'], blue: ['#2F6FA8', '#6FB0DC', '#E6F4FB', '#1D4B78'], orange: ['#D9692A', '#F3A04A', '#FFE7C2', '#9A4215'], silver: ['#6F8796', '#B9CBD6', '#F2F7FA', '#48606E'] };
  A.fish = function(kind, len, o){
    o = o || {}; var c = FISH[kind] || FISH.silver, u = len / 100, id = A.uid(), s = '', deep = kind === 'trout' ? 0.82 : 1;
    s += '<defs>' + A.grad(id, [[0, c[0]], [0.45, c[1]], [1, c[2]]]) + '</defs>';
    function p(d){ return d.replace(/-?\d+(\.\d+)?/g, function(n){ return f(n * u); }); }
    s += '<g transform="translate(' + f(28 * u) + ' 0)"><path class="fx-tail" fill="' + c[0] + '" d="' + p('M0 0 Q10 -5 24 -19 Q19 -5 20 0 Q19 5 24 19 Q10 5 0 0 Z') + '"/></g>';
    s += '<path fill="' + c[3] + '" opacity=".85" d="' + p('M-16 -13 Q-4 -30 16 -14 L12 -9 L-14 -11 Z M-2 13 Q4 25 14 20 L10 10 Z') + '"/>';
    s += '<g transform="scale(1 ' + deep + ')"><path fill="url(#' + id + ')" stroke="' + c[3] + '" stroke-width="' + f(Math.max(0.8, 1.6 * u)) + '" d="' + p('M-48 1 Q-30 -20 -4 -19 Q20 -16 34 -4 Q36 0 34 4 Q18 18 -6 18 Q-32 18 -48 1 Z') + '"/>';
    if(kind === 'perch') s += '<path stroke="' + c[3] + '" stroke-width="' + f(4 * u) + '" stroke-linecap="round" opacity=".7" d="' + p('M-14 -15 L-12 4 M-2 -16 L0 7 M10 -13 L11 6 M21 -9 L22 4') + '"/>';
    if(kind === 'bass') s += '<path stroke="' + c[3] + '" stroke-width="' + f(5 * u) + '" stroke-linecap="round" stroke-dasharray="' + f(7 * u) + ' ' + f(3 * u) + '" opacity=".65" d="' + p('M-24 0 L30 0') + '"/>';
    if(kind === 'trout') for(var i = 0; i < 12; i++) s += '<circle cx="' + f((-20 + rnd(i, 1) * 48) * u) + '" cy="' + f((-13 + rnd(i, 2) * 15) * u) + '" r="' + f(1.6 * u) + '" fill="' + (i % 3 || o.plain ? c[3] : '#C8452F') + '"/>';
    s += '<path fill="none" stroke="' + c[3] + '" stroke-width="' + f(1.6 * u) + '" opacity=".6" d="' + p('M-27 -14 Q-20 0 -27 13') + '"/></g>';
    s += '<path class="fx-fin" fill="' + c[3] + '" opacity=".75" d="' + p('M-16 3 Q-6 4 -2 13 Q-12 12 -16 3 Z') + '"/><circle cx="' + f(-37 * u) + '" cy="' + f(-4 * u) + '" r="' + f(4 * u) + '" fill="#fff"/><circle cx="' + f(-37.6 * u) + '" cy="' + f(-4 * u) + '" r="' + f(2.4 * u) + '" fill="#14202B"/><path fill="none" stroke="' + c[3] + '" stroke-width="' + f(1.4 * u) + '" stroke-linecap="round" d="' + p('M-47 3 Q-43 5 -39 4') + '"/>';
    return s;
  };
  /* water plants on a bed */
  A.weed = function(x, y, h, i, col){ var s = '', n = 3; for(var j = 0; j < n; j++){ var dx = (j - 1) * h * 0.13, hh = h * (0.65 + rnd(i * 3 + j, 2) * 0.35), b = (rnd(i + j, 5) - 0.5) * h * 0.3; s += '<path d="M' + f(dx) + ' 0C' + f(dx - b) + ' ' + f(-hh * 0.35) + ' ' + f(dx + b) + ' ' + f(-hh * 0.65) + ' ' + f(dx + b * 0.4) + ' ' + f(-hh) + 'C' + f(dx + b + h * 0.07) + ' ' + f(-hh * 0.6) + ' ' + f(dx - b + h * 0.09) + ' ' + f(-hh * 0.35) + ' ' + f(dx + h * 0.07) + ' 0z"/>'; } return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g class="fx-weed" style="--fx-l:' + f(-rnd(i, 9) * 5) + 's" fill="' + (col || '#3C8A57') + '">' + s + '</g></g>'; };
  /* a moving water line between x0 and x1: two wave periods wider than it needs, sliding by one (clip it) */
  /* a person standing with their feet at (x, y), h tall: one of the rendered people (assets/course/people/, MakeHuman, CC0) */
  var CROWD = ['adult-cA', 'female2-cG', 'child-cK', 'female-cF', 'adult2-cC', 'adultold-cE', 'girl-cL', 'adult3-cD', 'femaleold-cH', 'adult-cB', 'female2-cF', 'toddler-cK', 'adult3-cE', 'female-cH', 'adult2-cJ'],
    SIZE = { child: 0.74, girl: 0.72, toddler: 0.52, female: 0.94, female2: 0.94, femaleold: 0.91 }, HERE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  A.CROWD = CROWD;
  A.person = function(x, y, h, i, o){
    o = o || {}; var n = o.who || CROWD[((i || 0) % CROWD.length + CROWD.length) % CROWD.length], w = n.split('-')[0], k = o.exact ? 1 : SIZE[w] || 1, H = h * k * 1.02, W = H * ({ child: 530, girl: 530, toddler: 548 }[w] || 480) / 1200;
    return '<g class="fx-person">' + (o.noShade ? '' : '<ellipse cx="' + f(x) + '" cy="' + f(y - H * 0.008) + '" rx="' + f(W * 0.3) + '" ry="' + f(H * 0.02) + '" fill="#0E1E18" opacity=".2"/>') + '<image href="' + HERE + 'people/' + n + '.webp" x="' + f(x - W / 2) + '" y="' + f(y - H) + '" width="' + f(W) + '" height="' + f(H) + '"/></g>';
  };
  /* an animal facing left (flip: facing right), feet at (x, y), h tall (its whole picture). 'deer-graze', 'deer-walk',
     'wolf-walk' and 'cow-graze' are moving strips. Rendered from Quaternius's models (CC0): scripts/scene-art/animals.py */
  var ANIMALS = {"cow-graze":[173,105,12],"cow":[296,189],"deer-graze":[105,93,12],"deer-walk":[104,93,10],"deer":[179,181],"fox":[281,152],"frog":[222,158],"horse":[205,186],"pig":[348,178],"sheep":[246,196],"stag":[198,221],"wolf-walk":[159,84,10],"wolf":[294,166],"zebra":[258,216]};
  A.animal = function(kind, x, y, h, o){
    o = o || {}; var a = ANIMALS[kind], n = a[2] || 1, w = h * a[0] / a[1], u = HERE + 'animals/' + kind + '.webp', t = '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (o.flip ? ' scale(-1 1)' : '') + '">' + (o.noShade ? '' : '<ellipse cy="' + f(-h * 0.02) + '" rx="' + f(w * 0.42) + '" ry="' + f(h * 0.05) + '" fill="#12240F" opacity=".22"/>');
    if(n < 2) return t + '<image href="' + u + '" x="' + f(-w / 2) + '" y="' + f(-h) + '" width="' + f(w) + '" height="' + f(h) + '"/></g>';
    return t + '<svg x="' + f(-w / 2) + '" y="' + f(-h) + '" width="' + f(w) + '" height="' + f(h) + '" viewBox="0 0 ' + a[0] + ' ' + a[1] + '" overflow="hidden"><image class="fx-strip" style="--fx-x:' + (-a[0] * n) + 'px;--fx-d:' + (o.d || (/walk/.test(kind) ? 1.1 : 6)) + 's;--fx-l:' + (o.l || 0) + 's;animation-timing-function:steps(' + n + ')" href="' + u + '" width="' + a[0] * n + '" height="' + a[1] + '"/></svg></g>';
  };
  /* a figure doing something: one of the rendered strips (assets/course/people/act-<name>.webp, scripts/people/acts.py),
     h the picture's height, its anchor (feet, or the hands for push and pull) at (x, y). o.f picks a frame, o.row a row;
     without o.f the strip plays. info: [w, h, frames, columns, anchor x share] */
  A.act = function(name, info, x, y, h, o){
    o = o || {}; var w = h * info[0] / info[1], n = info[2], c = info[3], play = o.f == null && n > 1, fr = o.f || 0, X = (fr % c) * info[0], Y = Math.floor(fr / c) * info[1];
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (o.flip ? ' scale(-1 1)' : '') + (o.rot ? ' rotate(' + f(o.rot) + ')' : '') + '"><svg x="' + f(-w * info[4]) + '" y="' + f(-h * 0.993) + '" width="' + f(w) + '" height="' + f(h) + '" viewBox="' + (play ? 0 : X) + ' ' + (play ? 0 : Y) + ' ' + info[0] + ' ' + info[1] + '" overflow="hidden"><image' + (play ? ' class="fx-strip" style="--fx-x:' + -info[0] * n + 'px;--fx-d:' + (o.d || 1.1) + 's;--fx-l:' + (o.l || 0) + 's;animation-timing-function:steps(' + n + ')"' : '') + ' href="' + HERE + 'people/act-' + name + '.webp" width="' + info[0] * c + '" height="' + info[1] * Math.ceil(n / c) + '"/></svg></g>';
  };
  /* one of the psychology cast (assets/course/people/cast-<who>.webp, scripts/people/cast.py) in a pose. CASTS is filled by
     people/cast.js. o: x, y (feet, hips above x), h (standing height), age, pose, face, facing, look, skin index si, long (hair).
     Returns { svg, geo }: geo has the hands, head and shoulders for a prop. null when the cast is not loaded. */
  A.cast = function(o){
    var T = root.LevlCast; if(!T) return null;
    var a = o.age == null ? 30 : o.age, who = o.who || (o.pose === 'baby' || a < 1.5 ? 'infant' : a < 4 ? 'toddler' : a < 13 ? 'child' : a >= 60 || o.gray && a >= 45 ? 'adultold' : o.long ? (o.si > 1 ? 'female2' : 'female') : o.si > 1 ? 'adult2' : o.si === 0 ? 'adult3' : 'adult'), C = T[who];
    if(!C) return null;
    var bad = /worried|sad|cry/.test(o.face || ''), P = C.p, pose = o.look === 'away' ? 'away' : o.pose === 'baby' || o.floor ? 'floor' : o.pose || 'stand';
    if(o.face === 'cry' && P.shout && pose === 'stand') pose = 'shout'; else if(o.face === 'cry' && P.up && pose !== 'floor') pose = 'up'; else if(bad && P[pose + '-w']) pose += '-w';
    if(!P[pose]) pose = P[pose.replace('-w', '')] ? pose.replace('-w', '') : /sit|write|book/.test(pose) && P.sit ? 'sit' : P.stand ? 'stand' : Object.keys(P)[0];
    var q = P[pose], n = Object.keys(P).length, h = o.h * (o.pose === 'baby' ? 1.75 : 1), H = h * C.s, w = H * C.w / C.h, fl = (o.facing || 1) < 0 ? -1 : 1, up = function(v){ return o.y - v * h; };
    var svg = '<g class="fx-person" data-pose="' + pose + '" transform="translate(' + f(o.x) + ' ' + f(o.y) + ')' + (fl < 0 ? ' scale(-1 1)' : '') + '"><ellipse rx="' + f(h * (pose === 'floor' ? 0.24 : 0.13)) + '" ry="' + f(h * 0.018) + '" fill="#0E1E18" opacity=".2"/><svg x="' + f(-w * C.x) + '" y="' + f(-H * (1 - 0.12 / (C.H || 17))) + '" width="' + f(w) + '" height="' + f(H) + '" viewBox="' + q[0] * C.w + ' 0 ' + C.w + ' ' + C.h + '" overflow="hidden"><image href="' + HERE + 'people/cast-' + who + '.webp" width="' + C.w * n + '" height="' + C.h + '"/></svg></g>';
    var hx = o.x + fl * q[3][0] * h, hands = [q[1], q[2]].map(function(v){ return [o.x + fl * v[0] * h, up(v[1])]; }); if((hands[0][0] - hands[1][0]) * fl < 0) hands.reverse();
    return { svg: svg, who: who, pose: pose, geo: { x: o.x, hx: hx, hy: up(q[3][1]), R: q[3][2] * h * 0.86, HH: q[3][2] * h * 1.7, sw: h * 0.115, shY: up(q[4]), hipY: up(q[5]), hand: hands[0], far: hands[1], fc: fl, h: h } };
  };
  /* a quiet physics classroom behind an experiment: wall, window with a moving sky, board, shelf. The bench (or floor) line
     is at y. Pale on purpose: labels sit straight on it. o.win / o.board / o.shelf: shares of the width, or null to leave out */
  A.lab = function(W, y, o){
    o = o || {}; var k = clamp(Math.min(W / 900, y / 300), 0.45, 1.15), s = '', id = A.uid(), wx = (o.win == null ? 0.08 : o.win) * W, ww = 150 * k, wh = Math.min(116 * k, y * 0.5), wy = y * 0.14;
    s += '<g class="fx-lab"><rect width="' + f(W) + '" height="' + f(y) + '" class="fx-labw"/><rect y="' + f(y * 0.72) + '" width="' + f(W) + '" height="' + f(y * 0.28) + '" class="fx-labd"/><rect y="' + f(y * 0.72 - 3) + '" width="' + f(W) + '" height="4" class="fx-labr"/>';
    if(o.win !== null) s += '<defs><clipPath id="' + id + '"><rect x="' + f(wx) + '" y="' + f(wy) + '" width="' + f(ww) + '" height="' + f(wh) + '"/></clipPath></defs><g clip-path="url(#' + id + ')"><rect x="' + f(wx) + '" y="' + f(wy) + '" width="' + f(ww) + '" height="' + f(wh) + '" class="fx-labs"/>' + A.cloud(wx + ww * 0.1, wy + wh * 0.46, ww * 0.5, { i: 1, amp: 30 * k, op: 0.9 }) + '<path class="fx-labh" d="' + A.ridge(wx - 4, wx + ww + 4, wy + wh * 0.86, wh * 0.24, 4, 2, wy + wh, 1) + '"/>' + A.tree(wx + ww * 0.8, wy + wh * 1.04, wh * 0.56, 'oak', 1, 1) + '</g><path class="fx-labf" style="stroke-width:' + f(5 * k) + 'px" d="M' + f(wx) + ' ' + f(wy) + 'h' + f(ww) + 'v' + f(wh) + 'h' + f(-ww) + 'zM' + f(wx + ww / 2) + ' ' + f(wy) + 'v' + f(wh) + 'M' + f(wx) + ' ' + f(wy + wh / 2) + 'h' + f(ww) + '"/><rect x="' + f(wx - 6 * k) + '" y="' + f(wy + wh) + '" width="' + f(ww + 12 * k) + '" height="' + f(6 * k) + '" class="fx-labr"/>';
    if(o.shelf !== null){ var sx = (o.shelf || 0.8) * W, sy = y * 0.52, B = [[0, 11, 40, '#C8553D'], [12, 9, 34, '#2F6690'], [22, 13, 44, '#588157'], [36, 9, 37, '#E9B44C']]; s += B.map(function(b){ return '<rect x="' + f(sx + b[0] * k) + '" y="' + f(sy - b[2] * k) + '" width="' + f(b[1] * k) + '" height="' + f(b[2] * k) + '" rx="1" fill="' + b[3] + '"/>'; }).join('') +
      '<path fill="#7FB7DB" d="M' + f(sx + 62 * k) + ' ' + f(sy - 40 * k) + 'h' + f(9 * k) + 'v' + f(13 * k) + 'l' + f(12 * k) + ' ' + f(27 * k) + 'h' + f(-33 * k) + 'l' + f(12 * k) + ' ' + f(-27 * k) + 'z"/><circle cx="' + f(sx + 106 * k) + '" cy="' + f(sy - 22 * k) + '" r="' + f(16 * k) + '" fill="#6FA9D6"/><path fill="#7FB069" d="M' + f(sx + 98 * k) + ' ' + f(sy - 32 * k) + 'q' + f(8 * k) + ' ' + f(-4 * k) + ' ' + f(12 * k) + ' ' + f(4 * k) + 'q' + f(-2 * k) + ' ' + f(10 * k) + ' ' + f(-8 * k) + ' ' + f(10 * k) + 'z"/><path stroke="#8A6A45" stroke-width="' + f(3 * k) + '" d="M' + f(sx + 106 * k) + ' ' + f(sy - 6 * k) + 'v' + f(6 * k) + 'M' + f(sx + 98 * k) + ' ' + f(sy) + 'h' + f(16 * k) + '"/><rect x="' + f(sx - 8 * k) + '" y="' + f(sy) + '" width="' + f(140 * k) + '" height="' + f(6 * k) + '" class="fx-labr"/>'; }
    return s + '</g>';
  };
  /* wood grain for a bench top or its front, from y0 to y1 */
  A.grain = function(W, y0, y1, seed){ var d = '', n = Math.max(1, Math.round((y1 - y0) / 7)); for(var i = 0; i < n; i++) for(var x = -rnd(i, seed || 1) * 90; x < W; x += 170 + rnd(i, x) * 90) d += 'M' + f(x) + ' ' + f(y0 + 4 + i * 7) + 'q' + f(40) + ' ' + f((rnd(i, x + 1) - 0.5) * 4) + ' ' + f(80 + rnd(i, x + 2) * 60) + ' 0'; return '<path class="fx-grain" d="' + d + '"/>'; };
  A.wave = function(x0, x1, y, amp, per, y1, attrs, o){ o = o || {}; var d = 'M' + f(x0 - per) + ' ' + f(y); for(var x = x0 - per; x < x1 + per; x += per) d += 'q' + f(per / 4) + ' ' + f(-amp) + ' ' + f(per / 2) + ' 0t' + f(per / 2) + ' 0'; if(y1 != null) d += 'V' + f(y1) + 'H' + f(x0 - per) + 'Z'; return '<path class="fx-wave' + (o.back ? ' is-back' : '') + '" style="--fx-x:' + f(per) + 'px;--fx-d:' + (o.d || 6) + 's" d="' + d + '" ' + (attrs || '') + '/>'; };
  A.sun = function(x, y, r, o){ o = o || {}; var id = A.uid(), s = '<defs>' + A.rad(id, [[0, '#FFF6CF', 0.95], [0.3, '#FFE08A', 0.5], [1, '#FFD261', 0]]) + '</defs><g transform="translate(' + f(x) + ' ' + f(y) + ')"><circle class="fx-glow" r="' + f(r * (o.glow || 3)) + '" fill="url(#' + id + ')"/>'; return s + '<circle r="' + f(r) + '" fill="#FFD75E"/><circle r="' + f(r * 0.8) + '" cx="' + f(-r * 0.08) + '" cy="' + f(-r * 0.08) + '" fill="#FFE99A" opacity=".85"/></g>'; };
  A.grass = function(x0, x1, y, h, n, seed, cols){ var a = ['', '']; cols = cols || ['#4C8B3B', '#6BAA4C']; for(var i = 0; i < n; i++){ var x = lerp(x0, x1, (i + rnd(i, seed)) / n), hh = h * (0.5 + rnd(i, seed + 1) * 0.5), b = (rnd(i, seed + 2) - 0.5) * h * 0.7; a[i % 2] += 'M' + f(x) + ' ' + f(y) + 'q' + f(b * 0.2) + ' ' + f(-hh * 0.6) + ' ' + f(b) + ' ' + f(-hh) + 'q' + f(-b * 0.5 + h * 0.08) + ' ' + f(hh * 0.4) + ' ' + f(-b + h * 0.16) + ' ' + f(hh) + 'z'; } return '<path fill="' + cols[0] + '" d="' + a[0] + '"/><path fill="' + cols[1] + '" d="' + a[1] + '"/>'; };
  A.stars = function(W, H, n, seed){ var s = ''; for(var i = 0; i < n; i++) s += '<circle class="' + (i % 4 ? '' : 'fx-twinkle') + '" style="--fx-l:' + f(-rnd(i, 8) * 4) + 's" cx="' + f(rnd(i, seed) * W) + '" cy="' + f(rnd(i, seed + 1) * H) + '" r="' + f(0.5 + rnd(i, seed + 2) * 1.1) + '" fill="#fff" opacity="' + (0.35 + rnd(i, 4) * 0.6).toFixed(2) + '"/>'; return s; };
  /* a molecule as shaded balls: list of [x, y, r, color], bonds between neighbours drawn under them */
  A.mol = function(atoms, bonds){ var s = ''; (bonds || []).forEach(function(b){ var a = atoms[b[0]], c = atoms[b[1]]; s += '<path stroke="#8A97A3" stroke-width="' + f(Math.min(a[2], c[2]) * 0.55) + '" d="M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(c[0]) + ' ' + f(c[1]) + '"/>'; }); atoms.forEach(function(a){ s += '<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="' + f(a[2]) + '" fill="' + a[3] + '" stroke="' + mix(a[3], '#0B1722', 0.35) + '" stroke-width="' + f(Math.max(0.6, a[2] * 0.12)) + '"/><circle cx="' + f(a[0] - a[2] * 0.3) + '" cy="' + f(a[1] - a[2] * 0.32) + '" r="' + f(a[2] * 0.3) + '" fill="#fff" opacity=".6"/>'; }); return s; };

  root.LevlFx = { live: live, canvas: canvas, puff: puff, Smoke: Smoke, Rain: Rain, art: A, rnd: rnd, clamp: clamp, lerp: lerp, mix: mix, reduced: reduced };
})(window);
