/* Sensation trainer page, tools v2 (docs/tools-v2-appsych-sensation-brief.md; standard docs/tools-v2-standard.md).
   OWNED BY THIS TOOL ONLY. Mounts into #app with ApPsychTools.kit2 (psy-tools.js): Explore is this tool's own stage on
   the shared kit (assets/course/tool-kit2.js), full width; Test yourself is the step drill (record ids
   sensation:<context>:<step>, ?seed= and #quiz). The model is ApPsychMath.sensation (psychology/assets/tools/math/
   sensation.js); the content psychology/data/tools/sensation.json.

   Explore, seven tabs, one idea each, the control on the picture:
     1 Detect     a beach from a lifeguard tower; the clipboard's two curves (just waves, a swimmer) and the whistle line
                  (the criterion, dragged); Watch 20 moments drops each moment on the curves and into the four bins (hit,
                  miss, false alarm, correct rejection: a swimmer is a circle, a wave a triangle, filled when whistled).
                  Fog (quiet) moves the curves together.
     2 Threshold  a listener in a booth; the point dragged along the detection curve; Play 10 beeps raises a hand for each
                  beep heard; the absolute threshold marked where the curve crosses 50%.
     3 Weber      two lamps; extra light dragged on the right lamp until it looks brighter; the start (quiet) on the left;
                  a ruler with the JND as the start's 8% end band, and the Weber line of every start tried.
     4 Adapt      a hand in a pool, a receptor and the nerve's pulses; minutes dragged on the graph (the water flat, the
                  firing falling); Move your hand brings the firing back.
     5 Eye        the light dragged from starlight to sunlight; the scene as seen (gray to full color), the eye and the
                  retina up close with rods and three kinds of cones lit by what fires.
     6 Color      the wavelength dragged on a rainbow; three cone bars, two opposite pairs, the color seen; a stare test.
     7 Ear        the pitch dragged (log); the basilar membrane unrolled with the place that bends most, and three nerve
                  fibers firing with the wave, taking turns, or losing the timing.
   Every number, word and cause line is read from the state drawn at that moment. */
(function(){
  'use strict';
  var T = window.ApPsychTools, M = window.ApPsychMath, P = window.ApPsychPlot;
  if(!T || !M || !M.sensation || M.sensation.stub) return;
  var X = M.sensation, esc = T.esc;
  function r1(v){ return Math.round(v * 10) / 10; }
  function pt(x, y){ return r1(x) + ',' + r1(y); }
  function pc(v){ return M.fixed(v, 0) + '%'; }

  function weberArt(x0, y0, w, h, o){
    var g = [], fs = o.fs || 13, k = o.k || 0.08, I = o.I, I2 = I + o.add, j = I * k, noticed = o.add >= j - 1e-9;
    var ph = o.graph === false ? h - fs * 3 : Math.min(h * 0.46, 220), pw = Math.min((w - 30) / 2, ph * 1.3), gap = Math.max(18, w * 0.05);
    var px0 = x0 + (w - pw * 2 - gap) / 2, py = y0 + fs * 1.6;
    var lum = function(v){ return Math.max(6, Math.min(94, 8 + v * 0.4)); };
    [[I, 'Starting'], [I2, 'Comparison']].forEach(function(p, i){
      var xx = px0 + i * (pw + gap);
      g.push('<rect class="wb-patch" x="' + r1(xx) + '" y="' + r1(py) + '" width="' + r1(pw) + '" height="' + r1(ph) + '" rx="14" style="fill:hsl(45 30% ' + r1(lum(p[0])) + '%)"/>');
      g.push('<text class="wb-t" x="' + r1(xx + pw / 2) + '" y="' + r1(py - 6) + '" text-anchor="middle" font-size="' + fs + '">' + p[1] + ': ' + M.fmt(p[0], 4) + '</text>');
    });
    if(o.graph !== false){
      var gTop = py + ph + fs * 3, L = x0 + 46, R = x0 + w - (o.enl ? 58 : 16), bot = y0 + h - fs * 2.2, xm = 220, ym = xm * k * 1.6;
      var sxx = function(v){ return L + v / xm * (R - L); }, syy = function(v){ return bot - v / ym * (bot - gTop); };
      g.push('<rect class="wb-plot" x="' + r1(L) + '" y="' + r1(gTop) + '" width="' + r1(R - L) + '" height="' + r1(bot - gTop) + '" rx="4"/>');
      g.push('<polygon class="wb-zone" points="' + pt(sxx(0), syy(0)) + ' ' + pt(sxx(xm), syy(xm * k)) + ' ' + pt(sxx(xm), syy(ym)) + ' ' + pt(sxx(0), syy(ym)) + '"/>');
      g.push('<line class="wb-law" x1="' + r1(sxx(0)) + '" y1="' + r1(syy(0)) + '" x2="' + r1(sxx(xm)) + '" y2="' + r1(syy(xm * k)) + '"/>');
      for(var t = 0; t <= xm; t += 50) g.push('<text class="wb-tk" x="' + r1(sxx(t)) + '" y="' + r1(bot + fs * 1.1) + '" text-anchor="middle" font-size="' + (fs * 0.85) + '">' + t + '</text>');
      [0, Math.round(ym / 2), Math.round(ym)].forEach(function(v){ g.push('<text class="wb-tk" x="' + r1(L - 6) + '" y="' + r1(syy(v) + 4) + '" text-anchor="end" font-size="' + (fs * 0.85) + '">' + v + '</text>'); });
      g.push('<text class="wb-t" x="' + r1(L) + '" y="' + r1(gTop - 6) + '" font-size="' + (fs * 0.9) + '">change needed to notice (JND) vs starting brightness</text>');
      g.push('<text class="wb-zone-t" x="' + r1(sxx(8)) + '" y="' + r1(gTop + fs * 1.2) + '" font-size="' + (fs * 0.85) + '">noticed</text><text class="wb-law-t" x="' + r1(sxx(xm * 0.62)) + '" y="' + r1(syy(xm * 0.62 * k) + fs * 1.3) + '" font-size="' + (fs * 0.85) + '">JND = ' + M.fmt(k * 100, 2) + '% of the start</text>');
      var dy = Math.min(ym, o.add);
      g.push('<line class="wb-guide" x1="' + r1(sxx(I)) + '" x2="' + r1(sxx(I)) + '" y1="' + r1(syy(0)) + '" y2="' + r1(syy(ym)) + '"/>');
      g.push('<circle class="wb-jnd" cx="' + r1(sxx(I)) + '" cy="' + r1(syy(j)) + '" r="5"/><circle class="wb-now ' + (noticed ? 'is-yes' : 'is-no') + '" cx="' + r1(sxx(I)) + '" cy="' + r1(syy(dy)) + '" r="7"/>');
    }
    return { svg: g.join(''), j: j, noticed: noticed };
  }
  /* The flag (or a square) and its afterimage. o: { pic, phase: 'stare' |
     'white' | 'shown' | 'side', fs } */
  /* A depth-cue scene. show: draw what the brain uses. */
  function depthArt(x0, y0, w, h, cue, show, fs){
    var g = [], hz = y0 + h * 0.42, L = x0, R = x0 + w, B = y0 + h, cx = x0 + w / 2;
    var sky = '<rect class="dp-sky" x="' + r1(L) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(hz - y0) + '"/>', ground = '<rect class="dp-ground" x="' + r1(L) + '" y="' + r1(hz) + '" width="' + r1(w) + '" height="' + r1(B - hz) + '"/>';
    function tree(x, base, s){ return '<g class="dp-tree"><rect x="' + r1(x - 4 * s) + '" y="' + r1(base - 34 * s) + '" width="' + r1(8 * s) + '" height="' + r1(34 * s) + '" class="dp-trunk"/><ellipse cx="' + r1(x) + '" cy="' + r1(base - 52 * s) + '" rx="' + r1(26 * s) + '" ry="' + r1(30 * s) + '" class="dp-crown"/><ellipse cx="' + r1(x - 10 * s) + '" cy="' + r1(base - 60 * s) + '" rx="' + r1(12 * s) + '" ry="' + r1(12 * s) + '" class="dp-crown2"/></g>'; }
    var lab = function(x, y, t, a){ return '<text class="dp-show" x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (a || 'middle') + '" font-size="' + fs + '">' + t + '</text>'; };
    if(cue === 'linear-perspective'){
      g.push(sky, ground);
      var vx = cx, vy = hz, rl = cx - w * 0.36, rr = cx + w * 0.36;
      g.push('<polygon class="dp-road" points="' + pt(vx - 2, vy) + ' ' + pt(vx + 2, vy) + ' ' + pt(rr, B) + ' ' + pt(rl, B) + '"/>');
      for(var i = 0; i < 7; i++){ var t0 = Math.pow(i / 7, 1.8), t1 = Math.pow((i + 0.5) / 7, 1.8); g.push('<line class="dp-dash" x1="' + r1(vx) + '" y1="' + r1(vy + (B - vy) * t0) + '" x2="' + r1(vx) + '" y2="' + r1(vy + (B - vy) * t1) + '" stroke-width="' + r1(1 + 5 * t1) + '"/>'); }
      for(var p = 0; p < 6; p++){ var tt = Math.pow((p + 1) / 7, 1.6), px = vx + (rr + 30 - vx) * tt, py = vy + (B - vy) * tt; g.push('<line class="dp-pole" x1="' + r1(px) + '" y1="' + r1(py) + '" x2="' + r1(px) + '" y2="' + r1(py - 70 * tt) + '" stroke-width="' + r1(1 + 4 * tt) + '"/>'); }
      if(show){ g.push('<line class="dp-guide" x1="' + r1(rl) + '" y1="' + r1(B) + '" x2="' + r1(vx) + '" y2="' + r1(vy) + '"/><line class="dp-guide" x1="' + r1(rr) + '" y1="' + r1(B) + '" x2="' + r1(vx) + '" y2="' + r1(vy) + '"/><circle class="dp-vp" cx="' + r1(vx) + '" cy="' + r1(vy) + '" r="6"/>'); g.push(lab(vx, vy - 12, 'parallel edges meet far away')); }
    } else if(cue === 'relative-size'){
      g.push(sky, ground);
      g.push(tree(x0 + w * 0.28, B - 14, Math.min(2.3, h / 120)), tree(x0 + w * 0.72, hz + 22, 0.55));
      if(show){ g.push(lab(x0 + w * 0.28, B - h * 0.62, 'same tree, big image: near'), lab(x0 + w * 0.72, hz - 24, 'small image: far')); }
    } else if(cue === 'interposition'){
      g.push(sky, ground);
      var sx2 = x0 + w * 0.58, sw = w * 0.11, sh2 = h * 0.5, sb = hz + h * 0.22;
      if(show) g.push('<rect class="dp-hidden" x="' + r1(sx2) + '" y="' + r1(sb - sh2) + '" width="' + r1(sw) + '" height="' + r1(sh2) + '" rx="' + r1(sw / 2) + '"/>');
      g.push('<rect class="dp-silo" x="' + r1(sx2) + '" y="' + r1(sb - sh2) + '" width="' + r1(sw) + '" height="' + r1(sh2) + '" rx="' + r1(sw / 2) + '"/>');
      var bx = x0 + w * 0.32, bw = w * 0.36, bh = h * 0.3, bb = B - h * 0.12;
      g.push('<polygon class="dp-barn" points="' + pt(bx, bb) + ' ' + pt(bx, bb - bh) + ' ' + pt(bx + bw / 2, bb - bh - h * 0.14) + ' ' + pt(bx + bw, bb - bh) + ' ' + pt(bx + bw, bb) + '"/><rect class="dp-door" x="' + r1(bx + bw * 0.38) + '" y="' + r1(bb - bh * 0.6) + '" width="' + r1(bw * 0.24) + '" height="' + r1(bh * 0.6) + '"/>');
      if(show) g.push(lab(sx2 + sw / 2, sb - sh2 - 10, 'partly hidden: behind'));
    } else if(cue === 'texture-gradient'){
      g.push(sky, ground);
      for(var row = 0; row < 16; row++){
        var tr = Math.pow(row / 15, 2.2), yy = hz + 6 + (B - hz - 10) * tr, rr2 = 1 + 7 * tr, gap = 6 + 40 * tr;
        for(var xx = L + ((row % 2) * gap / 2); xx < R; xx += gap) g.push('<ellipse class="dp-flower" cx="' + r1(xx) + '" cy="' + r1(yy) + '" rx="' + r1(rr2) + '" ry="' + r1(rr2 * 0.7) + '"/>');
      }
      if(show){ g.push(lab(cx, B - 10, 'coarse, spaced out: near'), lab(cx, hz - 10, 'fine, crowded: far')); }
    } else if(cue === 'relative-clarity'){
      g.push('<rect class="dp-haze" x="' + r1(L) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(h) + '"/>');
      [[0.22, 0.25, 'dp-m3'], [0.42, 0.55, 'dp-m2'], [0.62, 0.9, 'dp-m1']].forEach(function(m, i){
        var top = y0 + h * m[0], pts = [pt(L, B)];
        for(var k2 = 0; k2 <= 10; k2++) pts.push(pt(L + w * k2 / 10, top + (k2 % 2 ? 0.12 : 0) * h * (1 - i * 0.2) + Math.sin(k2 * (i + 2)) * 10));
        pts.push(pt(R, B)); g.push('<polygon class="' + m[2] + '" points="' + pts.join(' ') + '"/>');
      });
      if(show){ g.push(lab(cx, y0 + h * 0.18, 'hazy, faint: far'), lab(cx, B - 12, 'sharp, clear: near')); }
    } else if(cue === 'retinal-disparity' || cue === 'convergence'){
      g.push('<rect class="dp-room" x="' + r1(L) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(h) + '"/>');
      var ey = B - h * 0.14, ex1 = cx - 34, ex2 = cx + 34, near = y0 + h * 0.42, far = y0 + h * 0.1;
      [ex1, ex2].forEach(function(ex){ g.push('<circle class="dp-eye" cx="' + r1(ex) + '" cy="' + r1(ey) + '" r="14"/><circle class="dp-pupil" cx="' + r1(ex + (cx - ex) * 0.25) + '" cy="' + r1(ey - 8) + '" r="5"/>'); });
      g.push('<circle class="dp-obj" cx="' + r1(cx) + '" cy="' + r1(near) + '" r="10"/>' + (cue === 'convergence' ? '<circle class="dp-obj is-far" cx="' + r1(cx) + '" cy="' + r1(far) + '" r="8"/>' : ''));
      g.push('<line class="dp-ray" x1="' + r1(ex1) + '" y1="' + r1(ey - 12) + '" x2="' + r1(cx) + '" y2="' + r1(near) + '"/><line class="dp-ray" x1="' + r1(ex2) + '" y1="' + r1(ey - 12) + '" x2="' + r1(cx) + '" y2="' + r1(near) + '"/>');
      if(cue === 'convergence') g.push('<line class="dp-ray is-far" x1="' + r1(ex1) + '" y1="' + r1(ey - 12) + '" x2="' + r1(cx) + '" y2="' + r1(far) + '"/><line class="dp-ray is-far" x1="' + r1(ex2) + '" y1="' + r1(ey - 12) + '" x2="' + r1(cx) + '" y2="' + r1(far) + '"/>');
      if(cue === 'retinal-disparity'){
        var bw2 = Math.min(w * 0.3, 150), bh2 = bw2 * 0.6, by2 = y0 + 10;
        [[x0 + 10, 'Left eye sees', -1], [R - 10 - bw2, 'Right eye sees', 1]].forEach(function(v){ g.push('<rect class="dp-view" x="' + r1(v[0]) + '" y="' + r1(by2 + fs * 1.4) + '" width="' + r1(bw2) + '" height="' + r1(bh2) + '" rx="8"/><text class="dp-t" x="' + r1(v[0] + bw2 / 2) + '" y="' + r1(by2 + fs) + '" text-anchor="middle" font-size="' + fs + '">' + v[1] + '</text><circle class="dp-obj" cx="' + r1(v[0] + bw2 / 2 - v[2] * bw2 * 0.18) + '" cy="' + r1(by2 + fs * 1.4 + bh2 / 2) + '" r="9"/><rect class="dp-bg" x="' + r1(v[0] + bw2 / 2 - 4) + '" y="' + r1(by2 + fs * 1.4 + 8) + '" width="8" height="' + r1(bh2 - 16) + '"/>'); });
        if(show) g.push(lab(cx, B - 4, 'two views differ: the object is close'));
      } else if(show) g.push(lab(cx + 60, near + 4, 'eyes turn in more: close', 'start'), lab(cx + 60, far + 4, 'less: far', 'start'));
    }
    return g.join('');
  }
  /* A Gestalt figure. show: draw the organization the brain adds. */
  function gestaltArt(x0, y0, w, h, law, show, fs){
    var g = [], cx = x0 + w / 2, cy = y0 + h / 2, s = Math.min(w, h);
    if(law === 'closure'){
      var R = s * 0.3, rr = s * 0.11, pts = [0, 1, 2].map(function(i){ var a = -Math.PI / 2 + i * 2 * Math.PI / 3; return [cx + Math.cos(a) * R, cy + 14 + Math.sin(a) * R]; });
      pts.forEach(function(p, i){ var a0 = Math.atan2(cy + 14 - p[1], cx - p[0]), sp = Math.PI / 6; g.push('<path class="gs-ink" d="M' + pt(p[0], p[1]) + ' L' + pt(p[0] + Math.cos(a0 + sp) * rr, p[1] + Math.sin(a0 + sp) * rr) + ' A' + rr + ' ' + rr + ' 0 1 0 ' + pt(p[0] + Math.cos(a0 - sp) * rr, p[1] + Math.sin(a0 - sp) * rr) + ' Z"/>'); });
      if(show) g.push('<polygon class="gs-show" points="' + pts.map(function(p){ return pt(p[0], p[1]); }).join(' ') + '"/>');
    } else if(law === 'figure-ground'){
      var vh = s * 0.8, vw = s * 0.62, top = cy - vh / 2, prof = [[0.30, 0], [0.30, 0.08], [0.18, 0.16], [0.14, 0.28], [0.24, 0.40], [0.12, 0.48], [0.16, 0.58], [0.08, 0.66], [0.20, 0.80], [0.30, 1]];
      var right = prof.map(function(q){ return [cx + q[0] * vw, top + q[1] * vh]; }), left = prof.slice().reverse().map(function(q){ return [cx - q[0] * vw, top + q[1] * vh]; });
      g.push('<rect class="gs-ground" x="' + r1(cx - vw * 0.5) + '" y="' + r1(top) + '" width="' + r1(vw) + '" height="' + r1(vh) + '"/>');
      g.push('<path class="gs-vase" d="M' + right.concat(left).map(function(p){ return pt(p[0], p[1]); }).join(' L') + 'Z"/>');
      if(show) g.push('<text class="gs-lab" x="' + r1(cx) + '" y="' + r1(top + vh + fs * 1.4) + '" text-anchor="middle" font-size="' + fs + '">a vase (figure) or two faces (the ground becomes the figure)</text>');
    } else if(law === 'proximity'){
      var dx = s * 0.08, gp = s * 0.2, sx0 = cx - (4 * dx + 3 * gp) / 2 + dx / 2;
      for(var i2 = 0; i2 < 4; i2++) for(var j2 = 0; j2 < 2; j2++){ var xx = sx0 + i2 * (dx + gp) + j2 * dx; g.push('<circle class="gs-dot" cx="' + r1(xx) + '" cy="' + r1(cy) + '" r="' + r1(s * 0.025) + '"/>'); }
      if(show) for(var k = 0; k < 4; k++) g.push('<ellipse class="gs-show" cx="' + r1(sx0 + k * (dx + gp) + dx / 2) + '" cy="' + r1(cy) + '" rx="' + r1(dx * 0.95) + '" ry="' + r1(s * 0.06) + '"/>');
    } else {
      var n = 6, st = s * 0.11, gx0 = cx - st * (n - 1) / 2, gy0 = cy - st * (n - 1) / 2;
      for(var a = 0; a < n; a++) for(var b = 0; b < n; b++) g.push('<circle class="gs-dot' + (a % 2 ? ' is-hollow' : '') + '" cx="' + r1(gx0 + b * st) + '" cy="' + r1(gy0 + a * st) + '" r="' + r1(st * 0.28) + '"/>');
      if(show) for(var a2 = 0; a2 < n; a2 += 2) g.push('<rect class="gs-show" x="' + r1(gx0 - st * 0.45) + '" y="' + r1(gy0 + a2 * st - st * 0.45) + '" width="' + r1(st * (n - 1) + st * 0.9) + '" height="' + r1(st * 0.9) + '" rx="' + r1(st * 0.45) + '"/>');
    }
    return g.join('');
  }
  /* The psychometric curve (drill): detection data, with the 50% line only
     once the threshold is answered. */
  function psychoArt(x0, y0, w, h, o){
    var g = [], fs = o.fs || 13, L = x0 + 44, R = x0 + w - 12, top = y0 + 14, bot = y0 + h - 30, lv = o.levels, lo = lv[0], hi = lv[lv.length - 1];
    var sx = function(v){ return L + (v - lo) / (hi - lo) * (R - L); }, sy = function(v){ return bot - v / 100 * (bot - top); };
    g.push('<rect class="wb-plot" x="' + r1(L) + '" y="' + r1(top) + '" width="' + r1(R - L) + '" height="' + r1(bot - top) + '" rx="4"/>');
    [0, 50, 100].forEach(function(v){ g.push('<line class="sd-grid" x1="' + r1(L) + '" x2="' + r1(R) + '" y1="' + r1(sy(v)) + '" y2="' + r1(sy(v)) + '"/><text class="wb-tk" x="' + r1(L - 6) + '" y="' + r1(sy(v) + 4) + '" text-anchor="end" font-size="' + (fs * 0.9) + '">' + v + '%</text>'); });
    lv.forEach(function(v){ g.push('<text class="wb-tk" x="' + r1(sx(v)) + '" y="' + r1(bot + fs * 1.2) + '" text-anchor="middle" font-size="' + (fs * 0.9) + '">' + v + '</text>'); });
    g.push('<text class="wb-t" x="' + r1(R) + '" y="' + r1(bot + fs * 2.3) + '" text-anchor="end" font-size="' + (fs * 0.9) + '">intensity (' + esc(o.unit) + ')</text>');
    g.push('<polyline class="ps-line" points="' + lv.map(function(v, i){ return pt(sx(v), sy(o.pct[i])); }).join(' ') + '"/>');
    lv.forEach(function(v, i){ g.push('<circle class="ps-pt" cx="' + r1(sx(v)) + '" cy="' + r1(sy(o.pct[i])) + '" r="5"/>'); });
    if(o.T != null) g.push('<line class="ps-t" x1="' + r1(L) + '" x2="' + r1(sx(o.T)) + '" y1="' + r1(sy(50)) + '" y2="' + r1(sy(50)) + '"/><line class="ps-t" x1="' + r1(sx(o.T)) + '" x2="' + r1(sx(o.T)) + '" y1="' + r1(sy(50)) + '" y2="' + r1(bot) + '"/><text class="ps-tt" x="' + r1(sx(o.T) + 6) + '" y="' + r1(sy(50) - 6) + '" font-size="' + fs + '">threshold</text>');
    return g.join('');
  }

  /* ================================================================ tools v2 Explore */
  var TABS = [{ value: 'detect', label: 'Detect', short: 'Detect' }, { value: 'thresh', label: 'Threshold', short: 'Threshold' }, { value: 'weber', label: 'Weber', short: 'Weber' },
    { value: 'adapt', label: 'Adapt', short: 'Adapt' }, { value: 'eye', label: 'Eye', short: 'Eye' }, { value: 'color', label: 'Color', short: 'Color' }, { value: 'ear', label: 'Ear', short: 'Ear' }];
  var PURPOSE = { detect: 'See how where you draw the line trades hits for false alarms.', thresh: 'See what the absolute threshold means.', weber: 'See why a change must grow with what is already there.',
    adapt: 'See why a steady feeling fades.', eye: 'See which cells work in dim and in bright light.', color: 'See how three cones become opposite pairs.', ear: 'See how the ear signals low and high pitches.' };
  var HASH = { detect: 'detect', thresh: 'threshold', weber: 'weber', adapt: 'adapt', eye: 'eye', color: 'color', ear: 'ear' };
  var MEAS = null;
  function tw(t, size, weight){
    try{ if(!MEAS) MEAS = document.createElement('canvas').getContext('2d'); MEAS.font = (weight || 800) + ' ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif'); return MEAS.measureText(String(t)).width; }
    catch(e){ return String(t).length * size * 0.58; }
  }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function txt(x, y, s, cls, anchor, extra){ return '<text class="' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + '>' + esc(s) + '</text>'; }
  function pill(x, y, s, cls, fs, anchor){
    fs = fs || 13; var w = Math.ceil(tw(s, fs, 800)) + 16, h = fs + 11, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    return { svg: '<g class="sn2-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '"/>' + txt(x0 + w / 2, y + fs * 0.36, s, '', 'middle', ' font-size="' + fs + '"') + '</g>', w: w, h: h, x0: x0, box: [x0, y - h / 2, x0 + w, y + h / 2] };
  }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function normal(){ var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  /* light of a wavelength as a screen color (a standard approximation, for drawing only) */
  function nmColor(nm){
    var r = 0, g = 0, b = 0;
    if(nm < 440){ r = -(nm - 440) / 60; b = 1; } else if(nm < 490){ g = (nm - 440) / 50; b = 1; } else if(nm < 510){ g = 1; b = -(nm - 510) / 20; }
    else if(nm < 580){ r = (nm - 510) / 70; g = 1; } else if(nm < 645){ r = 1; g = -(nm - 645) / 65; } else r = 1;
    var f = nm < 420 ? 0.35 + 0.65 * (nm - 380) / 40 : nm > 680 ? 0.35 + 0.65 * (720 - nm) / 40 : 1;
    function c(v){ return Math.round(255 * Math.pow(clamp(v * f, 0, 1), 0.8)); }
    return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')';
  }
  /* the opposite pairs follow the cones: a light the cones hardly catch moves the pairs hardly at all */
  function coneSum(nm){ var c = X.cones(nm); return Math.min(1, (c.S + c.M + c.L) / 0.6); }
  function oppNow(nm){ var o = X.opponentOf(nm), k = coneSum(nm); return { rg: o.rg * k, by: o.by * k, k: k }; }
  function seenWord(nm){ var k = coneSum(nm); return (k < 0.3 ? 'a dim ' : '') + hueName(nm); }
  function hueName(nm){ return nm < 450 ? 'violet' : nm < 490 ? 'blue' : nm < 505 ? 'blue-green' : nm < 560 ? 'green' : nm < 572 ? 'yellow-green' : nm < 590 ? 'yellow' : nm < 620 ? 'orange' : 'red'; }
  function hz(f){ return f >= 1000 ? (f % 1000 === 0 ? (f / 1000) + ',000' : M.fmt(f, 3).replace(/(\d)(\d{3})$/, '$1,$2')) + ' Hz' : Math.round(f) + ' Hz'; }
  function hzS(f){ f = Math.round(f); return (f >= 1000 ? String(f).replace(/(\d)(\d{3})$/, '$1,$2') : String(f)) + ' Hz'; }
  var LIGHT = ['Starlight', 'Moonlight', 'Dusk', 'Indoors', 'Sunlight'];
  function rodAct(v){ return v <= 2 ? 0.35 + 0.275 * v : Math.max(0.08, 0.9 - 0.41 * (v - 2)); }
  function coneAct(v){ return v <= 1 ? 0.04 * v : v <= 3 ? 0.04 + 0.405 * (v - 1) : Math.min(1, 0.85 + 0.15 * (v - 3)); }
  var TH = { T: 12, s: 1.6, max: 30 };

  function explore2(app, data, ctx, K){
    var st = { tab: 'detect', mode: 'explore' };
    var h0 = (location.hash.match(/^#(detect|threshold|weber|adapt|eye|color|ear)\b/) || [])[1];
    if(h0) st.tab = { detect: 'detect', threshold: 'thresh', weber: 'weber', adapt: 'adapt', eye: 'eye', color: 'color', ear: 'ear' }[h0];
    var Dt = { c: 0.8, d: 1.8, dDrawn: 1.8, trials: [], run: null, t: 0, last: null, raf: 0 };
    var Th = { I: 8, beeps: [], i: -1, timer: 0 };
    var Wb = { base: 100, add: 4, seen: [100] };
    var Ad = { t: 0, ev: [{ t: 0, r0: 100 }] };
    var Ey = { v: 3 };
    var Co = { nm: 580, phase: 'idle', left: 0, timer: 0, fade: 0 };
    var Ea = { f: 500 };
    var G = null, timers = [];

    var stage = document.createElement('div'); stage.className = 'sn2'; stage.setAttribute('data-tab', st.tab);
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: TABS, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'sn2-scene';
    sceneBox.innerHTML = '<svg class="sn2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="sn2-static"></g><g class="sn2-dyn"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gStatic = svg.querySelector('.sn2-static'), gDyn = svg.querySelector('.sn2-dyn');
    var layer = K.layer(sceneBox);
    var lines = document.createElement('div'); lines.className = 'sn2-lines';
    var cause = K.cause({ label: 'Why' }); lines.appendChild(cause.el);
    var side = document.createElement('div'); side.className = 'sn2-side'; lines.appendChild(side);
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }
    function btn(cls, text, fn, parent){ var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', fn); (parent || layer.el).appendChild(b); return b; }
    function setTimer(fn, ms){ var t = setTimeout(function(){ timers.splice(timers.indexOf(t), 1); fn(); }, ms); timers.push(t); return t; }
    function clearTimers(){ timers.forEach(clearTimeout); timers = []; }

    /* ---------------------------------------------------------------- controls */
    // Detect: the lifeguard's line (main), visibility (quiet), Watch 20 moments
    var hCrit = K.handle(layer, { key: 'appsych-sn-crit', label: 'Whistle line: how sure the lifeguard must be', value: Dt.c, min: -1.5, max: 4, step: 0.05, chip: false,
      at: function(v){ return G && G.dp ? [G.dp.X(v), G.dp.y0 + 4] : [0, 0]; },
      pick: function(x){ return G && G.dp ? Math.round(clamp(G.dp.V(x), -1.5, 4) * 20) / 20 : null; },
      dir: function(){ return 0; }, valuetext: function(v){ var r = X.sdt(Dt.d, v); return critWord(v) + ' line: hits ' + Math.round(r.hit) + '%, false alarms ' + Math.round(r.fa) + '%'; },
      tag: function(){ return G && G.ph ? 'Whistle line' : 'Whistle if past here'; }, tagSide: function(){ return 'up'; },
      bounds: function(){ return G && G.dp ? [G.dp.bx0, 0, G.dp.bx1, G.H] : [0, 0, 1, 1]; },
      onStart: function(){ untake(); hideCue(true); tourDid('crit'); Dt.from = Dt.c; }, onInput: function(v){ Dt.c = v; Dt.dir = v > Dt.from ? 1 : v < Dt.from ? -1 : 0; paint(); sayDetect(); } });
    var hVis = K.handle(layer, { key: null, quiet: true, label: 'Visibility: fog to clear (signal strength)', value: Dt.d, min: 0.5, max: 3, step: 0.1,
      at: function(v){ return G && G.vis ? [lerp(G.vis.x0, G.vis.x1, (v - 0.5) / 2.5), G.vis.y] : [0, 0]; },
      pick: function(x){ return G && G.vis ? Math.round(clamp(0.5 + 2.5 * (x - G.vis.x0) / (G.vis.x1 - G.vis.x0), 0.5, 3) * 10) / 10 : null; },
      dir: function(){ return 0; }, valuetext: function(v){ return visWord(v) + ': the swimmer is ' + (v >= 2.2 ? 'easy' : v >= 1.2 ? 'harder' : 'hard') + ' to tell from a wave'; },
      tag: function(v){ return visWord(v); }, tagSide: function(){ return 'down'; },
      onStart: function(){ untake(); hideCue(true); stopRun(); }, onInput: function(v){ Dt.d = v; Dt.trials = []; animD(); } });
    var runB = btn('tk2-btn tk2-btn-pri sn2-run', 'Watch 20 moments', function(){ untake(); hideCue(true); tourDid('run'); startRun(); });
    // Threshold: loudness (main) on the curve, Play 10 beeps
    var hLoud = K.handle(layer, { key: 'appsych-sn-loud', label: 'Tone loudness in decibels', value: Th.I, min: 0, max: TH.max, step: 1, chip: false,
      at: function(v){ return G && G.tp ? [G.tp.X(v), G.tp.Y(X.detect(v, TH.T, TH.s))] : [0, 0]; },
      pick: function(x){ return G && G.tp ? Math.round(clamp(G.tp.V(x), 0, TH.max)) : null; },
      dir: function(v){ if(!G || !G.tp) return 0; var a = [G.tp.X(v - 0.5), G.tp.Y(X.detect(v - 0.5, TH.T, TH.s))], b = [G.tp.X(v + 0.5), G.tp.Y(X.detect(v + 0.5, TH.T, TH.s))]; return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; },
      valuetext: function(v){ return v + ' decibels: heard on ' + Math.round(X.detect(v, TH.T, TH.s)) + '% of beeps'; },
      onStart: function(){ untake(); hideCue(true); tourDid('loud'); stopBeeps(); }, onInput: function(v){ Th.I = v; Th.beeps = []; paint(); sayThresh(); } });
    var beepB = btn('tk2-btn sn2-small sn2-beep', 'Play 10 beeps', function(){ untake(); hideCue(true); tourDid('beep'); playBeeps(); });
    // Weber: extra light (main), start brightness (quiet)
    var hAdd = K.handle(layer, { key: 'appsych-sn-add', label: 'Extra light on the right lamp', value: Wb.add, min: 0, max: 40, step: 0.5, chip: false,
      at: function(v){ return G && G.wb ? [G.wb.aX(v), G.wb.aY] : [0, 0]; },
      pick: function(x){ return G && G.wb ? Math.round(clamp(G.wb.aV(x), 0, 40) * 2) / 2 : null; },
      dir: function(){ return 0; }, valuetext: function(v){ return 'Extra light ' + M.fmt(v, 3) + ': ' + (v >= X.jnd(Wb.base, 0.08) - 1e-9 ? 'looks brighter, at least half the time' : 'looks the same, most of the time'); },
      tag: function(v){ return '+' + M.fmt(v, 3); }, tagSide: function(){ return 'down'; },
      onStart: function(){ untake(); hideCue(true); tourDid('add'); }, onInput: function(v){ Wb.add = v; paint(); sayWeber(); } });
    var hBase = K.handle(layer, { key: null, quiet: true, label: 'Starting brightness of both lamps', value: Wb.base, min: 20, max: 400, step: 10,
      at: function(v){ return G && G.wb ? [G.wb.bX(v), G.wb.bY] : [0, 0]; },
      pick: function(x){ return G && G.wb ? Math.round(clamp(G.wb.bV(x), 20, 400) / 10) * 10 : null; },
      dir: function(){ return 0; }, valuetext: function(v){ return 'Start ' + v + ': the just noticeable difference is ' + M.fmt(X.jnd(v, 0.08), 3); },
      tag: function(v){ return 'Start ' + v; }, tagSide: function(){ return 'down'; },
      onStart: function(){ untake(); hideCue(true); tourDid('base'); }, onInput: function(v){ Wb.base = v; if(Wb.seen.indexOf(v) < 0){ Wb.seen.push(v); if(Wb.seen.length > 12) Wb.seen.shift(); } paint(); sayWeber(); } });
    // Adapt: minutes in the water (main), Watch 10 minutes, Move your hand
    var hTime = K.handle(layer, { key: 'appsych-sn-time', label: 'Minutes in the water', value: Ad.t, min: 0, max: 10, step: 0.1, chip: false,
      at: function(v){ return G && G.ap ? [G.ap.X(v), G.ap.y1] : [0, 0]; },
      pick: function(x){ return G && G.ap ? Math.round(clamp(G.ap.V(x), 0, 10) * 10) / 10 : null; },
      dir: function(){ return 0; }, valuetext: function(v){ return M.fmt(v, 2) + ' minutes: nerve firing ' + Math.round(rate(v)) + '% of the first moment; feels ' + feel(rate(v)); },
      onStart: function(){ untake(); hideCue(true); tourDid('time'); if(adPlayer.playing()) adPlayer.stop(); }, onInput: function(v){ Ad.t = v; Ad.ev = Ad.ev.filter(function(e){ return e.t <= v + 1e-9; }); paint(); sayAdapt(); } });
    var adPlayer = K.player({ min: 0, max: 10, speed: 1.6, get: function(){ return Ad.t; }, set: function(v){ Ad.t = Math.round(v * 100) / 100; hTime.value(Ad.t); paint(); },
      onStart: function(){ untake(); hideCue(true); if(Ad.t >= 10){ Ad.t = 0; Ad.ev = [{ t: 0, r0: 100 }]; } }, onEnd: function(){ paint(); take('The water never changed: the receptors stopped reporting it, so the cold faded.'); sayAdapt(); }, labels: { play: 'Watch 10 minutes', again: 'Watch again' } });
    adPlayer.el.classList.add('is-sm'); side.appendChild(adPlayer.el);
    var moveB = btn('tk2-btn sn2-small', 'Move your hand', function(){ untake(); hideCue(true); tourDid('move'); if(adPlayer.playing()) adPlayer.stop(); if(Ad.t >= 9.9) return; Ad.ev = Ad.ev.filter(function(e){ return e.t < Ad.t - 1e-9; }); Ad.ev.push({ t: Ad.t, r0: Math.max(rate(Ad.t), 62) }); paint(); sayAdapt('You moved: new water on the skin.'); }, side);
    // Eye: the light (main)
    var hLight = K.handle(layer, { key: 'appsych-sn-light', label: 'How much light: starlight to sunlight', value: Ey.v, min: 0, max: 4, step: 0.05, chip: false,
      at: function(v){ return G && G.ey ? [lerp(G.ey.lx0, G.ey.lx1, v / 4), G.ey.ly] : [0, 0]; },
      pick: function(x){ return G && G.ey ? Math.round(clamp(4 * (x - G.ey.lx0) / (G.ey.lx1 - G.ey.lx0), 0, 4) * 20) / 20 : null; },
      keys: function(v, k){ if(k === 'ArrowRight' || k === 'ArrowUp') return Math.min(4, Math.floor(v + 1e-6) + 1); if(k === 'ArrowLeft' || k === 'ArrowDown') return Math.max(0, Math.ceil(v - 1e-6) - 1); return undefined; },
      dir: function(){ return 0; }, valuetext: function(v){ return lightName(v) + ': rods ' + actWord(rodAct(v)) + ', cones ' + actWord(coneAct(v)); },
      tag: function(v){ return lightName(v); }, tagSide: function(){ return 'down'; },
      onStart: function(){ untake(); hideCue(true); tourDid('light'); }, onInput: function(v){ Ey.v = v; paint(); sayEye(); } });
    // Color: wavelength (main), stare
    var hNm = K.handle(layer, { key: 'appsych-sn-nm', label: 'Color of the light, by wavelength in nanometers', value: Co.nm, min: 400, max: 700, step: 5, chip: false,
      at: function(v){ return G && G.co ? [lerp(G.co.wx0, G.co.wx1, (v - 400) / 300), G.co.wy] : [0, 0]; },
      pick: function(x){ return G && G.co ? Math.round(clamp(400 + 300 * (x - G.co.wx0) / (G.co.wx1 - G.co.wx0), 400, 700) / 5) * 5 : null; },
      dir: function(){ return 0; }, valuetext: function(v){ var c = X.cones(v); return v + ' nanometers, seen as ' + seenWord(v) + '. Cones: short ' + Math.round(100 * c.S) + '%, medium ' + Math.round(100 * c.M) + '%, long ' + Math.round(100 * c.L) + '%.'; },
      tag: function(v){ return v + ' nm'; }, tagSide: function(){ return 'down'; },
      onStart: function(){ untake(); hideCue(true); tourDid('nm'); }, onInput: function(v){ Co.nm = v; paint(); sayColor(); } });
    var stareB = btn('tk2-btn sn2-small sn2-stare', 'Stare at the dot: 20 s', function(){ untake(); hideCue(true); tourDid('stare'); if(Co.phase === 'stare'){ endStare(true); } else startStare(); });
    // Ear: pitch (main)
    var hPitch = K.handle(layer, { key: 'appsych-sn-pitch', label: 'Pitch of the tone in hertz', value: Math.log10(Ea.f), min: Math.log10(20), max: Math.log10(20000), step: 0.01, chip: false,
      at: function(v){ return G && G.ea ? [lerp(G.ea.px0, G.ea.px1, (v - Math.log10(20)) / 3), G.ea.py] : [0, 0]; },
      pick: function(x){ return G && G.ea ? clamp(Math.log10(20) + 3 * (x - G.ea.px0) / (G.ea.px1 - G.ea.px0), Math.log10(20), Math.log10(20000)) : null; },
      keys: function(v, k){ var L = [20, 50, 100, 200, 500, 1000, 2000, 4000, 8000, 16000, 20000].map(Math.log10); if(k === 'ArrowRight' || k === 'ArrowUp') return L.filter(function(x){ return x > v + 1e-6; })[0] || v; if(k === 'ArrowLeft' || k === 'ArrowDown') return L.filter(function(x){ return x < v - 1e-6; }).pop() || v; return undefined; },
      dir: function(){ return 0; }, valuetext: function(v){ var f = snapF(Math.pow(10, v)); return hzS(f) + ': peak ' + placeWord(X.membranePeak(f)) + '; ' + fireWord(X.firing(f)); },
      tag: function(v){ return hzS(snapF(Math.pow(10, v))); }, tagSide: function(){ return 'down'; },
      onStart: function(){ untake(); hideCue(true); tourDid('pitch'); }, onInput: function(v){ Ea.f = snapF(Math.pow(10, v)); paint(); sayEar(); } });
    function snapF(f){ var k = f < 100 ? 5 : f < 1000 ? 10 : f < 10000 ? 100 : 500; return Math.round(f / k) * k; }

    /* ---------------------------------------------------------------- words, all read from the drawn state */
    function critWord(c){ return c >= 2 ? 'Very strict' : c >= 1.2 ? 'Strict' : c >= 0.3 ? 'Middle' : c >= -0.5 ? 'Lenient' : 'Very lenient'; }
    function visWord(d){ return d >= 2.2 ? 'Clear day' : d >= 1.2 ? 'Haze' : 'Fog'; }
    function lightName(v){ return LIGHT[Math.round(clamp(v, 0, 4))]; }
    function actWord(a){ return a >= 0.6 ? 'firing a lot' : a >= 0.25 ? 'firing some' : a >= 0.08 ? 'barely firing' : 'silent'; }
    function placeWord(p){ return p < 0.25 ? 'near the base' : p > 0.75 ? 'near the apex' : 'in the middle'; }
    function fireWord(m){ return m === 'each' ? 'one nerve fiber fires with each wave' : m === 'volley' ? 'fibers take turns to keep up with the waves' : 'too fast for the nerve to follow'; }
    function rate(t){ var e = Ad.ev.filter(function(x){ return x.t <= t + 1e-9; }).pop() || Ad.ev[0]; return X.adaptRate((t - e.t) / 1, e.r0, 14, 1.6); }
    function feel(r){ return r >= 70 ? 'cold' : r >= 38 ? 'cool' : 'comfortable'; }

    /* ================================================================ geometry */
    function geo(W, H){
      var g = { W: W, H: H, ph: W < 560, tab: st.tab }, pad = g.ph ? 12 : 22; g.pad = pad;
      if(st.tab === 'detect'){
        g.seaY = g.ph ? 150 : Math.round(H * 0.42); g.sand = g.seaY + 14;
        g.tower = g.ph ? [pad + 26, g.seaY + 6] : [pad + 54, g.seaY + 10];
        g.spot = g.ph ? [W * 0.62, g.seaY * 0.55] : [W * 0.56, g.seaY * 0.58];
        g.vis = g.ph ? { x0: W - pad - 140, x1: W - pad - 56, y: 26 } : { x0: W - pad - 200, x1: W - pad - 60, y: 34 };
        var px0, px1, py0, py1;
        if(g.ph){ px0 = pad + 26; px1 = W - pad - 26; py0 = g.seaY + 64; py1 = H - 156; g.tray = { x0: pad, x1: W - pad, y0: H - 118, y1: H - 8, cols: 2 }; }
        else { px0 = Math.max(g.tower[0] + 90, W * 0.2); px1 = W * 0.66; py0 = g.seaY + 62; py1 = H - 54; g.tray = { x0: W * 0.69, x1: W - pad, y0: g.seaY + 30, y1: H - 18, cols: 1 }; }
        var lo = -3, hi = 6;
        g.dp = { x0: px0, x1: px1, y0: py0, y1: py1, bx0: px0 - 10, bx1: px1 + 10, X: function(v){ return px0 + (px1 - px0) * (v - lo) / (hi - lo); }, V: function(x){ return lo + (hi - lo) * (x - px0) / (px1 - px0); },
          Y: function(p){ return py1 - (py1 - py0 - 34) * p / 0.4; } };
        g.runAt = g.ph ? [pad + 108, 88] : [(g.tray.x0 + g.tray.x1) / 2, g.tray.y0 + 30]; if(!g.ph) g.tray.top = 56;
      } else if(st.tab === 'thresh'){
        if(g.ph){ g.booth = [pad, 10, W - 2 * pad, 170]; g.tp = { x0: pad + 40, x1: W - pad - 14, y0: 230, y1: H - 50 }; }
        else { var bw = Math.min(420, W * 0.38); g.booth = [pad, pad, bw, H - 2 * pad]; g.tp = { x0: pad + bw + 80, x1: W - pad - 30, y0: pad + 56, y1: H - pad - 60 }; }
        var p = g.tp; p.X = function(v){ return p.x0 + (p.x1 - p.x0) * v / TH.max; }; p.V = function(x){ return TH.max * (x - p.x0) / (p.x1 - p.x0); }; p.Y = function(q){ return p.y1 - (p.y1 - p.y0) * q / 100; };
      } else if(st.tab === 'weber'){
        var wb = {};
        if(g.ph){ wb.room = [0, 0, W, 392]; wb.lamps = [W * 0.27, W * 0.73]; wb.lampY = 70; wb.tableY = 206; wb.bY = 250; wb.aY = 250; wb.bx = [pad + 10, W / 2 - 14]; wb.ax = [W / 2 + 14, W - pad - 10];
          wb.bar = { x0: pad + 4, x1: W - pad - 4, y: 336 }; wb.gr = { x0: pad + 44, x1: W - pad - 16, y0: 440, y1: H - 66 }; }
        else { var rw = W * 0.6; wb.room = [0, 0, rw, H]; wb.lamps = [rw * 0.3, rw * 0.72]; wb.lampY = Math.max(70, H * 0.14); wb.tableY = H * 0.56; wb.bY = H * 0.56 + 52; wb.aY = wb.bY; wb.bx = [rw * 0.3 - 110, rw * 0.3 + 110]; wb.ax = [rw * 0.72 - 110, rw * 0.72 + 110];
          wb.bar = { x0: pad + 30, x1: rw - pad - 30, y: H - 70 }; wb.gr = { x0: rw + 70, x1: W - pad - 20, y0: pad + 60, y1: H - pad - 70 }; }
        wb.bX = function(v){ return lerp(wb.bx[0], wb.bx[1], (v - 20) / 380); }; wb.bV = function(x){ return 20 + 380 * (x - wb.bx[0]) / (wb.bx[1] - wb.bx[0]); };
        wb.aX = function(v){ return lerp(wb.ax[0], wb.ax[1], v / 40); }; wb.aV = function(x){ return 40 * (x - wb.ax[0]) / (wb.ax[1] - wb.ax[0]); };
        g.wb = wb;
      } else if(st.tab === 'adapt'){
        if(g.ph){ g.pool = [0, 0, W, 250]; g.ap = { x0: pad + 40, x1: W - pad - 14, y0: 300, y1: H - 76 }; }
        else { g.pool = [0, 0, W * 0.52, H]; g.ap = { x0: W * 0.52 + 70, x1: W - pad - 24, y0: pad + 64, y1: H - pad - 82 }; }
        var a = g.ap; a.X = function(t){ return a.x0 + (a.x1 - a.x0) * t / 10; }; a.V = function(x){ return 10 * (x - a.x0) / (a.x1 - a.x0); }; a.Y = function(q){ return a.y1 - (a.y1 - a.y0) * q / 110; };
      } else if(st.tab === 'eye'){
        var e = {};
        e.sky = [0, 0, W, g.ph ? 74 : 86]; e.lx0 = g.ph ? pad + 30 : pad + 90; e.lx1 = W - (g.ph ? pad + 30 : pad + 90); e.ly = g.ph ? 40 : 46;
        if(g.ph){ e.see = [pad, 96, W * 0.44 - pad, 120]; e.eye = [W * 0.72, 156, 58]; e.ret = { x0: pad, x1: W - pad, y0: 250, y1: H - 14 }; }
        else { e.see = [pad, 112, Math.min(260, W * 0.22), Math.min(190, (H - 140) * 0.48)]; var er = Math.min(120, (H - 150) * 0.36); e.eye = [e.see[0] + e.see[2] + 40 + er, 120 + (H - 130) / 2, er]; e.ret = { x0: e.eye[0] + er + 60, x1: W - pad, y0: 120, y1: H - pad }; }
        g.ey = e;
      } else if(st.tab === 'color'){
        var c = {};
        if(g.ph){ c.lamp = [pad + 36, 50]; c.wx0 = pad + 24; c.wx1 = W - pad - 24; c.wy = 116; c.cones = { x0: pad, x1: W - pad, y0: 160, y1: 280 }; c.opp = { x0: pad, x1: W - pad, y0: 298, y1: 432 }; c.card = [W / 2 - 110, 474, 220, 120]; }
        else { var cw = W * 0.6; c.lamp = [pad + 60, 90]; c.wx0 = pad + 40; c.wx1 = cw * 0.46; c.wy = 168; c.cones = { x0: cw * 0.5, x1: cw - 10, y0: pad + 20, y1: H * 0.46 }; c.opp = { x0: pad + 20, x1: cw - 10, y0: H * 0.52, y1: H - pad - 10 }; var cdw = Math.min(W - cw - 2 * pad - 30, 380); c.card = [cw + (W - cw - cdw) / 2, Math.max(70, H / 2 - cdw * 0.4), cdw, cdw * 0.62]; }
        g.co = c;
      } else {
        var r = {};
        if(g.ph){ r.spk = [pad + 30, 60]; r.ear = null; r.px0 = pad + 24; r.px1 = W - pad - 24; r.py = 132; r.mem = { x0: pad + 8, x1: W - pad - 8, y: 250 }; r.nerve = { x0: pad + 60, x1: W - pad - 8, y0: 356, y1: H - 20 }; }
        else { r.spk = [pad + 60, 110]; r.ear = [pad + 150, 70, Math.min(260, W * 0.2), 160]; r.px0 = pad + 40; r.px1 = W * 0.42; r.py = 250; r.mem = { x0: W * 0.47, x1: W - pad - 20, y: 140 }; r.nerve = { x0: W * 0.47 + 80, x1: W - pad - 20, y0: H * 0.5, y1: H - pad - 20 }; }
        g.ea = r;
      }
      return g;
    }

    /* ================================================================ static drawing */
    var DEFS = '<defs><linearGradient id="sn2g-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sn2s-sea0"/><stop offset="1" class="sn2s-sea1"/></linearGradient>' +
      '<linearGradient id="sn2g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sn2s-sky0"/><stop offset="1" class="sn2s-sky1"/></linearGradient>' +
      '<linearGradient id="sn2g-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sn2s-sand0"/><stop offset="1" class="sn2s-sand1"/></linearGradient>' +
      '<linearGradient id="sn2g-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sn2s-wall0"/><stop offset="1" class="sn2s-wall1"/></linearGradient>' +
      '<linearGradient id="sn2g-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sn2s-w0"/><stop offset="1" class="sn2s-w1"/></linearGradient>' +
      '<linearGradient id="sn2g-rain" x1="0" y1="0" x2="1" y2="0">' + [400, 430, 460, 490, 520, 550, 580, 610, 640, 670, 700].map(function(n, i){ return '<stop offset="' + (i / 10) + '" stop-color="' + nmColor(n) + '"/>'; }).join('') + '</linearGradient>' +
      '<radialGradient id="sn2g-glow" cx=".5" cy=".5" r=".5"><stop offset="0" class="sn2s-g0"/><stop offset="1" class="sn2s-g1"/></radialGradient>' +
      '<filter id="sn2f-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-opacity=".18"/></filter>' +
      '<filter id="sn2f-blur"><feGaussianBlur stdDeviation="6"/></filter></defs>';
    function paperRect(x, y, w, h, cls){ return '<rect class="' + (cls || 'sn2-paper') + '" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="12" filter="url(#sn2f-sh)"/>'; }
    function personSvg(x, y, s, o){
      o = o || {};
      // the listener, head and shoulders: a drawn figure (assets/course/people/act-hear.webp), hand up when he hears a beep
      var id = 'sn2-pc' + (personSvg.n = (personSvg.n || 0) + 1), m = 242 * s, yb = y - 8 * s + 1.645 * m;
      return '<g class="sn2-person' + (o.cls ? ' ' + o.cls : '') + '"><clipPath id="' + id + '"><rect x="' + r1(x - 90 * s) + '" y="' + r1(y - 110 * s) + '" width="' + r1(180 * s) + '" height="' + r1((o.cut || 172) * s) + '"/></clipPath><g clip-path="url(#' + id + ')">' + window.LevlFx.art.act('hear', [328, 760, 2, 2, 0.5, 0.8263], x, yb, 1.75 / [328, 760, 2, 2, 0.5, 0.8263][5] * m, { f: o.up ? 1 : 0 }) + '</g></g>';
      o = o || {};
      var out = '<g class="sn2-person' + (o.cls ? ' ' + o.cls : '') + '">';
      out += '<path class="sn2-shirt" d="M' + r1(x - 34 * s) + ' ' + r1(y + 60 * s) + ' Q' + r1(x - 34 * s) + ' ' + r1(y + 18 * s) + ' ' + r1(x) + ' ' + r1(y + 16 * s) + ' Q' + r1(x + 34 * s) + ' ' + r1(y + 18 * s) + ' ' + r1(x + 34 * s) + ' ' + r1(y + 60 * s) + ' Z"/>';
      out += '<circle class="sn2-skin" cx="' + r1(x) + '" cy="' + r1(y - 8 * s) + '" r="' + r1(20 * s) + '"/><circle class="sn2-eyes" cx="' + r1(x - 7 * s) + '" cy="' + r1(y - 8 * s) + '" r="' + r1(2.2 * s) + '"/><circle class="sn2-eyes" cx="' + r1(x + 7 * s) + '" cy="' + r1(y - 8 * s) + '" r="' + r1(2.2 * s) + '"/><path class="sn2-mouth" d="M' + r1(x - 6 * s) + ' ' + r1(y + 2 * s) + ' q' + r1(6 * s) + ' ' + r1(4 * s) + ' ' + r1(12 * s) + ' 0"/><path class="sn2-hairp" d="M' + r1(x - 20 * s) + ' ' + r1(y - 12 * s) + ' Q' + r1(x - 18 * s) + ' ' + r1(y - 32 * s) + ' ' + r1(x) + ' ' + r1(y - 30 * s) + ' Q' + r1(x + 20 * s) + ' ' + r1(y - 30 * s) + ' ' + r1(x + 20 * s) + ' ' + r1(y - 10 * s) + ' Q' + r1(x + 8 * s) + ' ' + r1(y - 22 * s) + ' ' + r1(x - 20 * s) + ' ' + r1(y - 12 * s) + ' Z"/>';
      return out + '</g>';
    }
    function drawStatic(){
      var g = G, out = [DEFS], W = g.W, H = g.H;
      if(st.tab === 'detect'){
        out.push('<rect class="sn2-skyr" x="0" y="0" width="' + W + '" height="' + r1(g.seaY * 0.32) + '"/>');
        out.push('<rect fill="url(#sn2g-sea)" x="0" y="' + r1(g.seaY * 0.32) + '" width="' + W + '" height="' + r1(g.seaY * 0.68) + '"/>');
        for(var k = 0; k < 7; k++){ var yy = g.seaY * 0.32 + (k + 0.6) * g.seaY * 0.68 / 7, amp = 2 + k * 0.6, ph = k * 37;
          var d = 'M0 ' + r1(yy); for(var x = 0; x <= W; x += 24) d += ' Q' + r1(x + 6) + ' ' + r1(yy - amp) + ' ' + r1(x + 12) + ' ' + r1(yy) + ' T' + r1(x + 24) + ' ' + r1(yy);
          out.push('<path class="sn2-wave" transform="translate(' + (-(ph % 24)) + ' 0)" d="' + d + '"/>'); }
        out.push('<path fill="url(#sn2g-sand)" d="M0 ' + r1(g.seaY) + ' Q' + r1(W * 0.3) + ' ' + r1(g.seaY - 8) + ' ' + r1(W * 0.6) + ' ' + r1(g.seaY + 2) + ' T' + W + ' ' + r1(g.seaY - 4) + ' V' + H + ' H0 Z"/>');
        out.push('<path class="sn2-foam" d="M0 ' + r1(g.seaY + 1) + ' Q' + r1(W * 0.3) + ' ' + r1(g.seaY - 7) + ' ' + r1(W * 0.6) + ' ' + r1(g.seaY + 3) + ' T' + W + ' ' + r1(g.seaY - 3) + '"/>');
        // the tower
        var tx = g.tower[0], ty = g.tower[1], s = g.ph ? 0.85 : 1.25;
        out.push('<g class="sn2-tower"><path class="sn2-wood" d="M' + r1(tx - 30 * s) + ' ' + r1(ty + 70 * s) + ' L' + r1(tx - 20 * s) + ' ' + r1(ty) + ' M' + r1(tx + 30 * s) + ' ' + r1(ty + 70 * s) + ' L' + r1(tx + 20 * s) + ' ' + r1(ty) + ' M' + r1(tx - 26 * s) + ' ' + r1(ty + 38 * s) + ' L' + r1(tx + 26 * s) + ' ' + r1(ty + 38 * s) + '"/>' +
          '<rect class="sn2-hut" x="' + r1(tx - 32 * s) + '" y="' + r1(ty - 44 * s) + '" width="' + r1(64 * s) + '" height="' + r1(44 * s) + '" rx="4"/><path class="sn2-roof" d="M' + r1(tx - 42 * s) + ' ' + r1(ty - 40 * s) + ' L' + r1(tx) + ' ' + r1(ty - 64 * s) + ' L' + r1(tx + 42 * s) + ' ' + r1(ty - 40 * s) + ' Z"/>' +
          personSvg(tx, ty - 22 * s, 0.5 * s, { cls: 'is-guard', cut: 150 }) + '<rect class="sn2-binoc" x="' + r1(tx - 9 * s) + '" y="' + r1(ty - 34 * s) + '" width="' + r1(18 * s) + '" height="' + r1(7 * s) + '" rx="3"/>' + '<rect class="sn2-hutf" x="' + r1(tx - 32 * s) + '" y="' + r1(ty - 14 * s) + '" width="' + r1(64 * s) + '" height="' + r1(14 * s) + '" rx="3"/></g>');
        // the clipboard
        var p = g.dp;
        out.push(paperRect(p.x0 - 24, p.y0 - 30, p.x1 - p.x0 + 48, p.y1 - p.y0 + 66));
        out.push('<rect class="sn2-clip" x="' + r1((p.x0 + p.x1) / 2 - 30) + '" y="' + r1(p.y0 - 38) + '" width="60" height="14" rx="4"/>');
        out.push('<line class="sn2-axis" x1="' + r1(p.x0) + '" y1="' + r1(p.y1) + '" x2="' + r1(p.x1) + '" y2="' + r1(p.y1) + '"/>');
        out.push(txt((p.x0 + p.x1) / 2, p.y1 + 22, g.ph ? 'Looks more like a swimmer →' : 'How much it looks like a swimmer →', 'sn2-axt', 'middle'));
        // tray
        var t = g.tray;
        out.push(paperRect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0, 'sn2-tray'));
      } else if(st.tab === 'thresh'){
        var b = g.booth;
        out.push('<rect class="sn2-boothbg" x="' + r1(b[0]) + '" y="' + r1(b[1]) + '" width="' + r1(b[2]) + '" height="' + r1(b[3]) + '" rx="14"/>');
        var cols = Math.floor(b[2] / 28), rows = Math.floor(b[3] / 28);
        for(var i = 0; i < cols; i++) for(var j = 0; j < rows; j++) out.push('<path class="sn2-foamp" d="M' + r1(b[0] + 6 + i * 28) + ' ' + r1(b[1] + 6 + j * 28) + ((i + j) % 2 ? ' h16 l-8 16 z' : ' l8 16 h-16 z') + '"/>');
        var tp = g.tp;
        out.push(paperRect(tp.x0 - 58, tp.y0 - 40, tp.x1 - tp.x0 + 84, tp.y1 - tp.y0 + 92));
        [0, 50, 100].forEach(function(v){ out.push('<line class="sn2-grid" x1="' + r1(tp.x0) + '" y1="' + r1(tp.Y(v)) + '" x2="' + r1(tp.x1) + '" y2="' + r1(tp.Y(v)) + '"/>' + txt(tp.x0 - 8, tp.Y(v) + 4, v + '%', 'sn2-tick', 'end')); });
        for(var v = 0; v <= TH.max; v += (g.ph ? 10 : 5)) out.push(txt(tp.X(v), tp.y1 + 18, String(v), 'sn2-tick', 'middle'));
        out.push(txt((tp.x0 + tp.x1) / 2, tp.y1 + 40, 'Loudness of the tone (dB)', 'sn2-axt', 'middle'));
        out.push(txt(tp.x0 - 50, tp.y0 - 18, 'Beeps heard', 'sn2-axt', 'start'));
        var cv = ''; for(var q = 0; q <= 120; q++){ var vv = TH.max * q / 120; cv += (q ? 'L' : 'M') + r1(tp.X(vv)) + ' ' + r1(tp.Y(X.detect(vv, TH.T, TH.s))); }
        out.push('<path class="sn2-pcurve" d="' + cv + '"/>');
        out.push('<line class="sn2-thr" x1="' + r1(tp.X(TH.T)) + '" y1="' + r1(tp.Y(50)) + '" x2="' + r1(tp.X(TH.T)) + '" y2="' + r1(tp.y1) + '"/>');
      } else if(st.tab === 'weber'){
        var wb = g.wb, R = wb.room;
        out.push('<rect fill="url(#sn2g-wall)" x="' + R[0] + '" y="' + R[1] + '" width="' + r1(R[2]) + '" height="' + r1(R[3]) + '" rx="' + (g.ph ? 0 : 14) + '"/>');
        out.push('<rect class="sn2-table" x="' + r1(R[0] + 10) + '" y="' + r1(wb.tableY) + '" width="' + r1(R[2] - 20) + '" height="18" rx="6"/>');
        out.push('<rect class="sn2-tabled" x="' + r1(R[0] + 10) + '" y="' + r1(wb.tableY + 18) + '" width="' + r1(R[2] - 20) + '" height="6" rx="3"/>');
        [['b', wb.bx], ['a', wb.ax]].forEach(function(z){ out.push('<line class="sn2-track' + (z[0] === 'a' ? ' is-main' : '') + '" x1="' + r1(z[1][0]) + '" y1="' + r1(z[0] === 'a' ? wb.aY : wb.bY) + '" x2="' + r1(z[1][1]) + '" y2="' + r1(z[0] === 'a' ? wb.aY : wb.bY) + '"/>'); });
        if(!g.ph || true){ var gr = wb.gr;
          out.push(paperRect(gr.x0 - 56, gr.y0 - 44, gr.x1 - gr.x0 + 74, gr.y1 - gr.y0 + 96));
          [0, 16, 32].forEach(function(v){ var y = gr.y1 - (gr.y1 - gr.y0) * v / 32; out.push('<line class="sn2-grid" x1="' + r1(gr.x0) + '" y1="' + r1(y) + '" x2="' + r1(gr.x1) + '" y2="' + r1(y) + '"/>' + txt(gr.x0 - 8, y + 4, String(v), 'sn2-tick', 'end')); });
          [0, 200, 400].forEach(function(v){ out.push(txt(gr.x0 + (gr.x1 - gr.x0) * v / 400, gr.y1 + 18, String(v), 'sn2-tick', 'middle')); });
          out.push(txt((gr.x0 + gr.x1) / 2, gr.y1 + 40, 'Starting brightness', 'sn2-axt', 'middle'));
          out.push(txt(gr.x0 - 48, gr.y0 - 22, 'Just noticeable difference', 'sn2-axt', 'start'));
          out.push('<line class="sn2-wline" x1="' + r1(gr.x0) + '" y1="' + r1(gr.y1) + '" x2="' + r1(gr.x1) + '" y2="' + r1(gr.y0) + '"/>');
        }
      } else if(st.tab === 'adapt'){
        var P0 = g.pool, wy = P0[1] + (g.ph ? 70 : P0[3] * 0.28);
        out.push('<rect class="sn2-air" x="' + P0[0] + '" y="' + P0[1] + '" width="' + r1(P0[2]) + '" height="' + r1(wy - P0[1]) + '"/>');
        out.push('<rect fill="url(#sn2g-water)" x="' + P0[0] + '" y="' + r1(wy) + '" width="' + r1(P0[2]) + '" height="' + r1(P0[3] - (wy - P0[1])) + '"/>');
        out.push('<path class="sn2-surf" d="M' + P0[0] + ' ' + r1(wy) + ' q12 -4 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0"/>');
        for(var tl = 0; tl < 6; tl++) out.push('<line class="sn2-tile" x1="' + r1(P0[0]) + '" y1="' + r1(wy + (tl + 1) * (P0[3] - wy) / 6.5) + '" x2="' + r1(P0[0] + P0[2]) + '" y2="' + r1(wy + (tl + 1) * (P0[3] - wy) / 6.5) + '"/>');
        g.wy = wy;
        var ap = g.ap;
        out.push(paperRect(ap.x0 - 56, ap.y0 - 44, ap.x1 - ap.x0 + 76, ap.y1 - ap.y0 + 112));
        [0, 50, 100].forEach(function(v){ out.push('<line class="sn2-grid" x1="' + r1(ap.x0) + '" y1="' + r1(ap.Y(v)) + '" x2="' + r1(ap.x1) + '" y2="' + r1(ap.Y(v)) + '"/>' + txt(ap.x0 - 8, ap.Y(v) + 4, v + '%', 'sn2-tick', 'end')); });
        for(var m = 0; m <= 10; m += (g.ph ? 5 : 2)) out.push(txt(ap.X(m), ap.y1 + 28, String(m), 'sn2-tick', 'middle'));
        out.push(txt((ap.x0 + ap.x1) / 2, ap.y1 + 56, 'Minutes in the water', 'sn2-axt', 'middle'));
        out.push(txt(ap.x0 - 48, ap.y0 - 22, 'Nerve firing', 'sn2-axt', 'start'));
      } else if(st.tab === 'eye'){
        // sky band drawn in paint (its color follows the light)
      } else if(st.tab === 'color'){
        var co = g.co;
        out.push('<rect class="sn2-rain" fill="url(#sn2g-rain)" x="' + r1(co.wx0) + '" y="' + r1(co.wy - 7) + '" width="' + r1(co.wx1 - co.wx0) + '" height="14" rx="7"/>');
        [400, 500, 600, 700].forEach(function(n){ out.push(txt(lerp(co.wx0, co.wx1, (n - 400) / 300), co.wy - 16, String(n), 'sn2-tick', 'middle')); });
        out.push(txt(co.wx0, co.wy - 38, 'Wavelength (nm)', 'sn2-axt', 'start'));
        out.push(paperRect(co.cones.x0, co.cones.y0, co.cones.x1 - co.cones.x0, co.cones.y1 - co.cones.y0, 'sn2-panel'));
        out.push(paperRect(co.opp.x0, co.opp.y0, co.opp.x1 - co.opp.x0, co.opp.y1 - co.opp.y0, 'sn2-panel'));
      } else {
        var ea = g.ea, mm = ea.mem;
        out.push('<line class="sn2-track is-main" x1="' + r1(ea.px0) + '" y1="' + r1(ea.py) + '" x2="' + r1(ea.px1) + '" y2="' + r1(ea.py) + '"/>');
        [20, 100, 1000, 4000, 20000].forEach(function(f){ if(g.ph && (f === 100 || f === 4000)) return; out.push(txt(lerp(ea.px0, ea.px1, (Math.log10(f) - Math.log10(20)) / 3), ea.py - 16, hzS(f), 'sn2-tick', f === 20 ? 'start' : f === 20000 ? 'end' : 'middle')); });
        out.push(txt(ea.px0, ea.py - 38, 'Pitch of the tone', 'sn2-axt', 'start'));
        out.push(paperRect(ea.nerve.x0 - (g.ph ? 52 : 80), ea.nerve.y0 - 34, ea.nerve.x1 - ea.nerve.x0 + (g.ph ? 60 : 92), ea.nerve.y1 - ea.nerve.y0 + 44));
        if(ea.ear) out.push(earSvg(ea.ear));
      }
      gStatic.innerHTML = out.join('');
    }
    function earSvg(b){
      var x = b[0], y = b[1], w = b[2], h = b[3], o = '<g class="sn2-earx">';
      o += '<path class="sn2-pinna" d="M' + r1(x) + ' ' + r1(y + h * 0.1) + ' C' + r1(x - w * 0.18) + ' ' + r1(y + h * 0.3) + ' ' + r1(x - w * 0.12) + ' ' + r1(y + h * 0.8) + ' ' + r1(x + w * 0.05) + ' ' + r1(y + h * 0.92) + ' L' + r1(x + w * 0.1) + ' ' + r1(y + h * 0.6) + ' L' + r1(x + w * 0.1) + ' ' + r1(y + h * 0.38) + ' Z"/>';
      o += '<rect class="sn2-canal" x="' + r1(x + w * 0.08) + '" y="' + r1(y + h * 0.42) + '" width="' + r1(w * 0.38) + '" height="' + r1(h * 0.14) + '" rx="6"/>';
      o += '<line class="sn2-drum" x1="' + r1(x + w * 0.46) + '" y1="' + r1(y + h * 0.36) + '" x2="' + r1(x + w * 0.48) + '" y2="' + r1(y + h * 0.62) + '"/>';
      o += '<path class="sn2-bone" d="M' + r1(x + w * 0.49) + ' ' + r1(y + h * 0.5) + ' l' + r1(w * 0.08) + ' -' + r1(h * 0.08) + ' l' + r1(w * 0.06) + ' ' + r1(h * 0.1) + ' l' + r1(w * 0.06) + ' -' + r1(h * 0.02) + '"/>';
      var cx = x + w * 0.8, cy = y + h * 0.5, R = Math.min(w * 0.15, h * 0.3), sp = 'M' + r1(cx + R) + ' ' + r1(cy);
      for(var a = 0; a <= 4.5 * Math.PI; a += 0.2){ var rr = R * (1 - a / (5.5 * Math.PI)); sp += ' L' + r1(cx + rr * Math.cos(a)) + ' ' + r1(cy + rr * Math.sin(a)); }
      o += '<path class="sn2-coch" d="' + sp + '"/>';
      o += txt(cx, cy + R + 18, 'Cochlea', 'sn2-lab2', 'middle') + txt(x + w * 0.47, y + h * 0.3, 'Eardrum', 'sn2-lab2', 'middle');
      return o + '</g>';
    }

    /* ================================================================ dynamic painting, per tab */
    var taken = null;
    function take(t){ taken = { tab: st.tab, t: t }; cause.take(t); }
    function untake(){ taken = null; }
    function paint(){
      if(!G) return;
      var f = { detect: paintDetect, thresh: paintThresh, weber: paintWeber, adapt: paintAdapt, eye: paintEye, color: paintColor, ear: paintEar }[st.tab];
      gDyn.innerHTML = f();
      placeControls();
      causeNow();
    }
    /* ---- 1 detect */
    function dShown(){ return Dt.run ? Dt.trials.filter(function(t, i){ return i < Dt.run.shown; }) : Dt.trials; }
    function outOf(t){ var yes = t.x >= Dt.c; return t.sig ? (yes ? 'hit' : 'miss') : (yes ? 'fa' : 'cr'); }
    function counts(list){ var n = { hit: 0, miss: 0, fa: 0, cr: 0 }; list.forEach(function(t){ if(t.landed) n[outOf(t)]++; }); return n; }
    function swimmerSvg(x, y, s, sig, alpha){
      var o = '<g class="sn2-moment" style="opacity:' + r1(alpha * 100) / 100 + '">';
      if(sig){ o += '<circle class="sn2-skin" cx="' + r1(x) + '" cy="' + r1(y - 6 * s) + '" r="' + r1(9 * s) + '"/><path class="sn2-arm" d="M' + r1(x + 6 * s) + ' ' + r1(y - 2 * s) + ' L' + r1(x + 16 * s) + ' ' + r1(y - 26 * s) + '"/><circle class="sn2-skin" cx="' + r1(x + 17 * s) + '" cy="' + r1(y - 28 * s) + '" r="' + r1(3.5 * s) + '"/>'; }
      o += '<path class="sn2-crest" d="M' + r1(x - 26 * s) + ' ' + r1(y + 4 * s) + ' Q' + r1(x - 10 * s) + ' ' + r1(y - (sig ? 4 : 12) * s) + ' ' + r1(x + 2 * s) + ' ' + r1(y + 2 * s) + ' Q' + r1(x + 14 * s) + ' ' + r1(y - (sig ? 3 : 10) * s) + ' ' + r1(x + 26 * s) + ' ' + r1(y + 4 * s) + '"/>';
      return o + '</g>';
    }
    function iconSvg(x, y, sig, yes, r){
      var cls = 'sn2-ic is-' + (sig ? (yes ? 'hit' : 'miss') : (yes ? 'fa' : 'cr'));
      if(sig) return '<circle class="' + cls + '" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r + '"/>';
      return '<path class="' + cls + '" d="M' + r1(x - r) + ' ' + r1(y + r * 0.8) + ' L' + r1(x) + ' ' + r1(y - r) + ' L' + r1(x + r) + ' ' + r1(y + r * 0.8) + ' Z"/>';
    }
    function paintDetect(){
      var g = G, p = g.dp, out = [], d = Dt.dDrawn, c = Dt.c, r = X.sdt(d, c), sh = dShown();
      // fog over the sea
      out.push('<rect class="sn2-fog" x="0" y="0" width="' + g.W + '" height="' + r1(g.seaY) + '" style="opacity:' + r1((3 - d) / 2.5 * 0.62 * 100) / 100 + '"/>');
      out.push(txt(g.vis.x0 - 10, g.vis.y + 5, 'Fog', 'sn2-lab', 'end') + txt(g.vis.x1 + 10, g.vis.y + 5, 'Clear', 'sn2-lab', 'start'));
      out.push('<line class="sn2-track" x1="' + r1(g.vis.x0) + '" y1="' + r1(g.vis.y) + '" x2="' + r1(g.vis.x1) + '" y2="' + r1(g.vis.y) + '"/>');
      // the moment now in the sea
      if(Dt.run && Dt.run.cur){ var t = Dt.run.cur; out.push(swimmerSvg(g.spot[0], g.spot[1], g.ph ? 1 : 1.4, t.sig, Dt.run.alpha)); if(Dt.run.whistle) out.push(whistleSvg()); }
      // curves
      function curve(mu, a, b){ var s = ''; for(var i = 0; i <= 90; i++){ var v = a + (b - a) * i / 90; s += (i ? 'L' : 'M') + r1(p.X(v)) + ' ' + r1(p.Y(X.pdf(v, mu))); } return s; }
      function area(mu, a, b){ if(b <= a) return ''; return curve(mu, a, b) + 'L' + r1(p.X(b)) + ' ' + r1(p.y1) + 'L' + r1(p.X(a)) + ' ' + r1(p.y1) + 'Z'; }
      out.push('<path class="sn2-a-fa" d="' + area(0, Math.max(-3, c), 3.5) + '"/>');
      out.push('<path class="sn2-a-hit" d="' + area(d, Math.max(-3, c), Math.min(6, d + 3.5)) + '"/>');
      out.push('<path class="sn2-c-noise" d="' + curve(0, -3, 3.5) + '"/><path class="sn2-c-sig" d="' + curve(d, Math.max(-3, d - 3.5), Math.min(6, d + 3.5)) + '"/>');
      // curve names at their peaks; rates over the right tails (the shaded areas)
      var lN = pill(p.X(0), p.Y(0.4) - 16, g.ph ? 'Waves' : 'Just waves', 'is-noise', 12.5), lS = pill(p.X(d), p.Y(0.4) - 16, 'Swimmer', 'is-sig', 12.5);
      if(lS.box[0] < lN.box[2] + 6){ var mid = (lN.box[2] + lS.box[0]) / 2, need = (lN.w + lS.w) / 2 + 6; lN = pill(mid - need / 2 - 0.5, p.Y(0.4) - 16, g.ph ? 'Waves' : 'Just waves', 'is-noise', 12.5); lS = pill(mid + need / 2 + 0.5, p.Y(0.4) - 16, 'Swimmer', 'is-sig', 12.5); }
      out.push(lN.svg, lS.svg);
      // criterion line
      var cx = p.X(c);
      out.push('<line class="sn2-crit" x1="' + r1(cx) + '" y1="' + r1(p.y0 + 6) + '" x2="' + r1(cx) + '" y2="' + r1(p.y1) + '"/>');
      // the trial dots above the axis, stacked by column
      var colW = 12, stacks = {};
      sh.forEach(function(t){ if(t.drop == null) return; var k = Math.round(p.X(t.x) / colW), n = stacks[k] = (stacks[k] || 0) + 1; var y = lerp(p.y0 - 10, p.y1 - 7 - (n - 1) * 13, t.drop); out.push(iconSvg(clamp(k * colW, p.x0, p.x1), y, t.sig, t.x >= c, 5.5)); });
      // rates (the model), placed in the right tail, clear of each other
      var hy = p.y1 - 26, fy = p.y1 - 52, hx = Math.min(p.x1 - 4, Math.max(cx + 8, p.X(d + 0.8))), fx = Math.min(p.x1 - 4, Math.max(cx + 8, p.X(0.9)));
      var ph = pill(hx, hy, (g.ph ? 'Hits ' : 'Hit rate ') + Math.round(r.hit) + '%', 'is-sig is-solid', 12.5, 'start'), pf = pill(fx, fy, (g.ph ? 'FA ' : 'False alarms ') + Math.round(r.fa) + '%', 'is-fa is-solid', 12.5, 'start');
      if(ph.box[2] > p.x1 + 20) ph = pill(p.x1 + 20, hy, (g.ph ? 'Hits ' : 'Hit rate ') + Math.round(r.hit) + '%', 'is-sig is-solid', 12.5, 'end');
      if(pf.box[2] > p.x1 + 20) pf = pill(p.x1 + 20, fy, (g.ph ? 'FA ' : 'False alarms ') + Math.round(r.fa) + '%', 'is-fa is-solid', 12.5, 'end');
      out.push(pf.svg, ph.svg);
      // the tray of outcomes
      out.push(traySvg(counts(sh)));
      return out.join('');
    }
    function whistleSvg(){ var g = G, x = g.tower[0] + (g.ph ? 16 : 24), y = g.tower[1] - (g.ph ? 30 : 42); return '<g class="sn2-whistle"><path d="M' + r1(x) + ' ' + r1(y - 8) + ' q8 8 0 16 M' + r1(x + 8) + ' ' + r1(y - 14) + ' q12 14 0 28"/></g>'; }
    var BINS = [['hit', 'Hit', true, true], ['miss', 'Miss', true, false], ['fa', 'False alarm', false, true], ['cr', 'Correct rejection', false, false]];
    function traySvg(n){
      var t = G.tray, out = [], pad = 12, top = t.top || 0, cols = t.cols === 1 ? 1 : 2, rows = 4 / cols, bw = (t.x1 - t.x0 - pad * (cols + 1)) / cols, bh = (t.y1 - t.y0 - top - pad * (rows + 1)) / rows;
      BINS.forEach(function(b, i){
        var cx = t.x0 + pad + (i % cols) * (bw + pad), cy = t.y0 + top + pad + Math.floor(i / cols) * (bh + pad);
        out.push('<g class="sn2-bin is-' + b[0] + '"><rect x="' + r1(cx) + '" y="' + r1(cy) + '" width="' + r1(bw) + '" height="' + r1(bh) + '" rx="10"/>');
        var nm = G.ph && b[0] === 'cr' ? 'Correct rej.' : b[1];
        out.push(txt(cx + 10, cy + 19, nm, 'sn2-binl', 'start') + txt(cx + bw - 10, cy + 19, String(n[b[0]]), 'sn2-binn', 'end'));
        var per = Math.max(1, Math.floor((bw - 16) / 15));
        for(var k = 0; k < n[b[0]]; k++){ out.push(iconSvg(cx + 14 + (k % per) * 15, cy + 36 + Math.floor(k / per) * 15, b[2], b[3], 5.5)); }
        out.push('</g>');
      });
      if(!Dt.trials.length) out.push(txt((t.x0 + t.x1) / 2, t.y1 + (G.ph ? -2 : 0) - 4 - (G.ph ? 0 : 0), '', 'sn2-note', 'middle'));
      return out.join('');
    }
    /* ---- 2 threshold */
    function paintThresh(){
      var g = G, b = g.booth, tp = g.tp, out = [], I = Th.I, pd = X.detect(I, TH.T, TH.s);
      var cx = b[0] + b[2] * 0.5, cy = b[1] + b[3] * (g.ph ? 0.58 : 0.5), s = g.ph ? 1.05 : Math.min(2.1, b[3] / 220);
      var beep = Th.i >= 0 && Th.beeps[Th.i], heard = beep && beep.heard, on = beep && beep.on;
      out.push(personSvg(cx, cy, s, { cls: 'is-listen', up: on && heard, cut: 190 }));
      // headphones
      out.push('<path class="sn2-band" d="M' + r1(cx - 25 * s) + ' ' + r1(cy - 12 * s) + ' C' + r1(cx - 31 * s) + ' ' + r1(cy - 76 * s) + ' ' + r1(cx + 31 * s) + ' ' + r1(cy - 76 * s) + ' ' + r1(cx + 25 * s) + ' ' + r1(cy - 12 * s) + '"/><rect class="sn2-cup" x="' + r1(cx - 30 * s) + '" y="' + r1(cy - 20 * s) + '" width="' + r1(9 * s) + '" height="' + r1(20 * s) + '" rx="4"/><rect class="sn2-cup" x="' + r1(cx + 21 * s) + '" y="' + r1(cy - 20 * s) + '" width="' + r1(9 * s) + '" height="' + r1(20 * s) + '" rx="4"/>');
      // sound rings sized by loudness (only while a beep plays, or faint as a still mark of the setting)
      var n = Math.max(1, Math.round(I / 8)), amp = 0.2 + 0.8 * I / TH.max;
      for(var k = 0; k < n; k++) out.push('<path class="sn2-ring' + (on ? ' is-on' : '') + '" style="opacity:' + r1((on ? 0.9 : 0.35) * amp * 100) / 100 + '" d="M' + r1(cx + (34 + k * 9) * s) + ' ' + r1(cy - (14 + k * 4) * s) + ' q' + r1(7 * s) + ' ' + r1((10 + k * 4) * s) + ' 0 ' + r1((20 + k * 8) * s) + '"/>');
      // the hand: up for a beep heard
      var hx = cx - 30 * s, up = on && heard;
      void up; void hx;
      // tally of this run
      if(Th.beeps.length){
        var heardN = Th.beeps.filter(function(q, i){ return i <= Th.i && q.heard; }).length, done = Th.i + 1;
        var ty = b[1] + b[3] - (g.ph ? 20 : 34), dx = Math.min(18, (b[2] - 40) / 10);
        Th.beeps.forEach(function(q, i){ var x = b[0] + 20 + i * dx + dx / 2; out.push(i <= Th.i ? '<circle class="sn2-tally' + (q.heard ? ' is-heard' : '') + '" cx="' + r1(x) + '" cy="' + r1(ty) + '" r="6"/>' : '<circle class="sn2-tally is-wait" cx="' + r1(x) + '" cy="' + r1(ty) + '" r="3"/>'); });
        out.push(txt(b[0] + 20, ty - 16, 'This run: ' + heardN + ' of ' + done + ' heard', 'sn2-lab', 'start'));
      }
      // threshold mark and the point
      var tl = pill(tp.X(TH.T) + 8, tp.Y(50) - 16, g.ph ? 'Threshold ' + TH.T + ' dB' : 'Absolute threshold: ' + TH.T + ' dB', 'is-thr', 12.5, 'start');
      out.push('<circle class="sn2-thrdot" cx="' + r1(tp.X(TH.T)) + '" cy="' + r1(tp.Y(50)) + '" r="5"/>', tl.svg);
      var px = tp.X(I), py = tp.Y(pd), left = I > TH.T + 3;
      var hs = 'Heard on ' + Math.round(pd) + '% of beeps', lab = null;
      function clash(a, b){ return !(a.box[2] + 4 <= b.box[0] || b.box[2] + 4 <= a.box[0] || a.box[3] + 4 <= b.box[1] || b.box[3] + 4 <= a.box[1]); }
      [[left ? -22 : 22, pd > 70 ? 22 : -24], [left ? -22 : 22, pd > 70 ? -24 : 22], [left ? 22 : -22, pd > 70 ? 22 : -24], [left ? 22 : -22, pd > 70 ? -24 : 22], [left ? -22 : 22, pd > 70 ? 50 : -52]].some(function(o2){
        var c2 = pill(px + o2[0], py + o2[1], hs, 'is-sig', 13, o2[0] < 0 ? 'end' : 'start');
        if(c2.box[0] < tp.x0 - 50 || c2.box[2] > tp.x1 + 20 || c2.box[1] < tp.y0 - 36 || c2.box[3] > tp.y1 - 2 || clash(c2, tl)){ lab = lab || c2; return false; }
        lab = c2; return true; });
      out.push('<line class="sn2-drop" x1="' + r1(px) + '" y1="' + r1(py) + '" x2="' + r1(px) + '" y2="' + r1(tp.y1) + '"/>', lab.svg);
      return out.join('');
    }
    /* ---- 3 weber */
    function lampSvg(x, y, bright, s, label){
      var glow = clamp(bright / 440, 0.05, 1), R = (g0() ? 70 : 110) * s * (0.6 + 0.6 * glow);
      var o = '<g class="sn2-lamp"><circle fill="url(#sn2g-glow)" cx="' + r1(x) + '" cy="' + r1(y + 26 * s) + '" r="' + r1(R) + '" style="opacity:' + r1(glow * 100) / 100 + '"/>';
      o += '<path class="sn2-shade" d="M' + r1(x - 30 * s) + ' ' + r1(y + 18 * s) + ' L' + r1(x - 16 * s) + ' ' + r1(y - 14 * s) + ' L' + r1(x + 16 * s) + ' ' + r1(y - 14 * s) + ' L' + r1(x + 30 * s) + ' ' + r1(y + 18 * s) + ' Z"/>';
      o += '<circle class="sn2-bulb" cx="' + r1(x) + '" cy="' + r1(y + 26 * s) + '" r="' + r1(10 * s) + '" style="fill-opacity:' + r1((0.25 + 0.75 * glow) * 100) / 100 + '"/>';
      o += '<rect class="sn2-pole" x="' + r1(x - 3 * s) + '" y="' + r1(y + 36 * s) + '" width="' + r1(6 * s) + '" height="' + r1(G.wb.tableY - y - 44 * s) + '"/><rect class="sn2-base" x="' + r1(x - 24 * s) + '" y="' + r1(G.wb.tableY - 10) + '" width="' + r1(48 * s) + '" height="10" rx="3"/>';
      return o + txt(x, y - 24 * s, label, 'sn2-lab', 'middle') + '</g>';
    }
    function g0(){ return G && G.ph; }
    function paintWeber(){
      var g = G, wb = g.wb, out = [], base = Wb.base, add = Wb.add, j = X.jnd(base, 0.08), seen = add >= j - 1e-9, s = g.ph ? 0.8 : 1.15;
      out.push(lampSvg(wb.lamps[0], wb.lampY, base, s, 'Start: ' + base));
      out.push(lampSvg(wb.lamps[1], wb.lampY, base + add, s, base + ' + ' + M.fmt(add, 3)));
      // the JND tick on the extra-light track
      var jx = wb.aX(j);
      out.push('<line class="sn2-jtick" x1="' + r1(jx) + '" y1="' + r1(wb.aY - 12) + '" x2="' + r1(jx) + '" y2="' + r1(wb.aY + 12) + '"/>' + txt(jx, wb.aY - 18, 'JND ' + M.fmt(j, 3), 'sn2-jt', 'middle'));
      out.push(txt(wb.ax[0] - 14, wb.aY + 5, g.ph ? '' : 'Extra', 'sn2-lab2', 'end') + txt(wb.bx[0] - 14, wb.bY + 5, g.ph ? '' : 'Start', 'sn2-lab2', 'end'));
      // the verdict between the lamps
      var vy = wb.lampY + (g.ph ? 100 : 150) * (g.ph ? 1 : 1);
      out.push(pill((wb.lamps[0] + wb.lamps[1]) / 2, Math.min(vy, wb.tableY - 30), seen ? 'Looks brighter' : 'Looks the same', seen ? 'is-sig is-solid' : 'is-mute', g.ph ? 13 : 15).svg);
      // the ruler: start drawn to scale, the JND as its 8% end band, the extra laid over it
      var br = wb.bar, k = (br.x1 - br.x0) / 440, bx0 = br.x0, bl = base * k;
      out.push('<rect class="sn2-rul" x="' + r1(bx0) + '" y="' + r1(br.y - 10) + '" width="' + r1(bl) + '" height="20" rx="4"/>');
      out.push('<rect class="sn2-rulj" x="' + r1(bx0 + bl) + '" y="' + r1(br.y - 10) + '" width="' + r1(Math.max(1.5, j * k)) + '" height="20"/>');
      out.push('<rect class="sn2-rula" x="' + r1(bx0 + bl) + '" y="' + r1(br.y - 4) + '" width="' + r1(add * k) + '" height="8" rx="2"/>');
      out.push(txt(bx0, br.y - 18, 'Start ' + base, 'sn2-lab2', 'start') + txt(Math.min(br.x1, bx0 + bl + j * k + 6), br.y + 30, 'JND = 8% of the start', 'sn2-jt', Math.min(br.x1, bx0 + bl + j * k + 6) > br.x1 - 160 ? 'end' : 'start'));
      // the Weber line: every start tried, and the current one
      var gr = wb.gr;
      function gp(b0){ return [gr.x0 + (gr.x1 - gr.x0) * b0 / 400, gr.y1 - (gr.y1 - gr.y0) * X.jnd(b0, 0.08) / 32]; }
      Wb.seen.forEach(function(b0){ var q = gp(b0); out.push('<circle class="sn2-wseen" cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="4"/>'); });
      var q = gp(base);
      out.push('<circle class="sn2-wnow" cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="7"/>');
      var wl = pill(q[0] + (base > 260 ? -12 : 12), q[1] - 20, 'Start ' + base + ': JND ' + M.fmt(j, 3), 'is-sig', 12.5, base > 260 ? 'end' : 'start');
      out.push(wl.svg);
      return out.join('');
    }
    /* ---- 4 adapt */
    function paintAdapt(){
      var g = G, P0 = g.pool, ap = g.ap, out = [], t = Ad.t, rt = rate(t), wy = g.wy;
      // the arm into the water, a receptor at the fingertip, the nerve up the arm with its spikes
      var ax0 = P0[0] + P0[2] * 0.2, ay0 = P0[1] - 4, fx = P0[0] + P0[2] * (g.ph ? 0.46 : 0.5), fy = wy + (P0[3] - wy) * 0.55, sw = g.ph ? 26 : 38;
      var armD = 'M' + r1(ax0) + ' ' + r1(ay0 - 10) + ' Q' + r1(ax0 + 16) + ' ' + r1(wy - 14) + ' ' + r1(fx) + ' ' + r1(fy);
      out.push('<path class="sn2-arm2o" style="stroke-width:' + (sw + 3) + '" d="' + armD + '"/><path class="sn2-arm2" style="stroke-width:' + sw + '" d="' + armD + '"/>');
      var ang = Math.atan2(fy - (wy - 14), fx - (ax0 + 16)) * 180 / Math.PI;
      out.push('<g transform="translate(' + r1(fx) + ' ' + r1(fy) + ') rotate(' + r1(ang) + ')"><rect class="sn2-palm" x="-4" y="' + r1(-sw * 0.62) + '" width="' + r1(sw * 1.3) + '" height="' + r1(sw * 1.24) + '" rx="' + r1(sw * 0.45) + '"/>' +
        [-0.42, -0.14, 0.14, 0.42].map(function(o2){ return '<rect class="sn2-palm" x="' + r1(sw * 1.1) + '" y="' + r1(o2 * sw - sw * 0.11) + '" width="' + r1(sw * 0.75) + '" height="' + r1(sw * 0.22) + '" rx="' + r1(sw * 0.11) + '"/>'; }).join('') + '</g>');
      fx = fx + Math.cos(ang * Math.PI / 180) * sw * 0.5; fy = fy + Math.sin(ang * Math.PI / 180) * sw * 0.5;
      out.push('<path class="sn2-under" d="M' + r1(P0[0]) + ' ' + r1(wy) + ' H' + r1(P0[0] + P0[2]) + ' V' + r1(P0[3]) + ' H' + r1(P0[0]) + ' Z" />');
      var nerve = 'M' + r1(fx) + ' ' + r1(fy) + ' Q' + r1(ax0 + 22) + ' ' + r1(wy - 6) + ' ' + r1(ax0) + ' ' + r1(ay0 + 2);
      out.push('<path class="sn2-nerve" d="' + nerve + '"/>');
      // spikes: one mark per pulse in flight, as many as the firing rate (out of 16 at the first moment)
      var nS = Math.round(16 * rt / 100);
      for(var k = 0; k < nS; k++){ var u = (k + 0.5) / nS; var bx = (1 - u) * (1 - u) * fx + 2 * (1 - u) * u * (ax0 + 22) + u * u * ax0, by = (1 - u) * (1 - u) * fy + 2 * (1 - u) * u * (wy - 6) + u * u * (ay0 + 2); out.push('<circle class="sn2-spike" cx="' + r1(bx) + '" cy="' + r1(by) + '" r="' + (g.ph ? 3.2 : 4) + '"/>'); }
      out.push('<circle class="sn2-rec" cx="' + r1(fx) + '" cy="' + r1(fy) + '" r="' + (g.ph ? 8 : 11) + '"/>');
      out.push(txt(fx + (g.ph ? 14 : 18), fy + 5, 'Skin receptor', 'sn2-lab', 'start'));
      // thermometer: the water never changes
      var thx = P0[0] + P0[2] - (g.ph ? 40 : 60), thy = wy + 20, thh = (P0[3] - wy) * 0.6;
      out.push('<rect class="sn2-therm" x="' + r1(thx - 7) + '" y="' + r1(thy) + '" width="14" height="' + r1(thh) + '" rx="7"/><rect class="sn2-merc" x="' + r1(thx - 3) + '" y="' + r1(thy + thh * 0.45) + '" width="6" height="' + r1(thh * 0.55 - 4) + '" rx="3"/><circle class="sn2-merc" cx="' + r1(thx) + '" cy="' + r1(thy + thh) + '" r="10"/>');
      out.push(txt(thx + 12, thy - 10, 'Water 24 °C', 'sn2-lab', 'end'));
      // what it feels like
      var fw = feel(rt), bub = pill(ax0 + sw + 12, ay0 + (g.ph ? 22 : 34), 'Feels ' + fw, fw === 'cold' ? 'is-cold is-solid' : fw === 'cool' ? 'is-cold' : 'is-mute', g.ph ? 13 : 15, 'start');
      out.push(bub.svg);
      out.push(txt(ax0 + sw + 12, ay0 + (g.ph ? 52 : 66), nS + ' pulses on the nerve', 'sn2-lab2', 'start'));
      // the graph: the water (flat) and the nerve (falling), up to now
      out.push('<line class="sn2-temp" x1="' + r1(ap.X(0)) + '" y1="' + r1(ap.Y(100)) + '" x2="' + r1(ap.X(10)) + '" y2="' + r1(ap.Y(100)) + '"/>');
      out.push(txt(ap.X(10), ap.Y(100) - 8, 'Water temperature: steady', 'sn2-lab2', 'end'));
      var dd = ''; for(var i = 0; i <= 200; i++){ var tt = 10 * i / 200; if(tt > t + 1e-9) break; dd += (i ? 'L' : 'M') + r1(ap.X(tt)) + ' ' + r1(ap.Y(rate(tt))); }
      dd += 'L' + r1(ap.X(t)) + ' ' + r1(ap.Y(rt));
      out.push('<path class="sn2-fire" d="' + dd + '"/>');
      out.push('<circle class="sn2-firedot" cx="' + r1(ap.X(t)) + '" cy="' + r1(ap.Y(rt)) + '" r="6"/>');
      var fl = pill(ap.X(t) + (t > 6 ? -12 : 12), ap.Y(rt) - 20 < ap.Y(100) + 16 ? ap.Y(rt) + 22 : ap.Y(rt) - 20, 'Nerve firing ' + Math.round(rt) + '%', 'is-sig', 12.5, t > 6 ? 'end' : 'start');
      out.push(fl.svg);
      out.push('<line class="sn2-track is-main" x1="' + r1(ap.x0) + '" y1="' + r1(ap.y1) + '" x2="' + r1(ap.x1) + '" y2="' + r1(ap.y1) + '"/>');
      return out.join('');
    }
    /* ---- 5 eye */
    function paintEye(){
      var g = G, e = g.ey, out = [], v = Ey.v, ra = rodAct(v), ca = coneAct(v), day = v / 4;
      out.push('<rect class="sn2-skyband" x="0" y="0" width="' + g.W + '" height="' + e.sky[3] + '" style="fill:' + skyCol(day) + '"/>');
      out.push('<line class="sn2-track is-main" x1="' + r1(e.lx0) + '" y1="' + r1(e.ly) + '" x2="' + r1(e.lx1) + '" y2="' + r1(e.ly) + '"/>');
      out.push(txt(e.lx0 - 10, e.ly + 5, g.ph ? '☾' : 'Dim', 'sn2-lab sn2-onsky', 'end') + txt(e.lx1 + 10, e.ly + 5, g.ph ? '☀' : 'Bright', 'sn2-lab sn2-onsky', 'start'));
      // the scene the eye looks at, as seen: color only as far as the cones work
      var S = e.see, sat = ca, lum = clamp(0.25 + 0.75 * Math.max(ra * 0.55, ca), 0.15, 1);
      out.push('<g class="sn2-see"><rect class="sn2-seebg" x="' + r1(S[0]) + '" y="' + r1(S[1]) + '" width="' + r1(S[2]) + '" height="' + r1(S[3]) + '" rx="10" style="fill:' + mixGray('#7FB3D9', sat, lum) + '"/>');
      out.push('<rect x="' + r1(S[0]) + '" y="' + r1(S[1] + S[3] * 0.62) + '" width="' + r1(S[2]) + '" height="' + r1(S[3] * 0.38) + '" style="fill:' + mixGray('#4E9A3E', sat, lum) + '"/>');
      [['#E0342F', 0.2], ['#F2C230', 0.45], ['#3B6FD8', 0.7], ['#D55AB0', 0.88]].forEach(function(fl, i){ var fx = S[0] + S[2] * fl[1], fy = S[1] + S[3] * 0.6 - (i % 2) * 8, rr = Math.min(S[2], S[3]) * 0.09;
        out.push('<line x1="' + r1(fx) + '" y1="' + r1(fy) + '" x2="' + r1(fx) + '" y2="' + r1(S[1] + S[3] - 4) + '" style="stroke:' + mixGray('#2E6B2A', sat, lum) + ';stroke-width:3"/>');
        for(var pp = 0; pp < 5; pp++){ var a = pp * 1.2566; out.push('<circle cx="' + r1(fx + rr * Math.cos(a)) + '" cy="' + r1(fy + rr * Math.sin(a)) + '" r="' + r1(rr * 0.7) + '" style="fill:' + mixGray(fl[0], sat, lum) + '"/>'); }
        out.push('<circle cx="' + r1(fx) + '" cy="' + r1(fy) + '" r="' + r1(rr * 0.5) + '" style="fill:' + mixGray('#F7E27A', sat, lum) + '"/>'); });
      out.push('<rect class="sn2-seeframe" x="' + r1(S[0]) + '" y="' + r1(S[1]) + '" width="' + r1(S[2]) + '" height="' + r1(S[3]) + '" rx="10"/></g>');
      out.push(txt(S[0] + 4, S[1] + S[3] + 18, ca < 0.08 ? 'You see: shapes, no color' : ca < 0.6 ? 'You see: faint colors' : 'You see: full color', 'sn2-lab', 'start'));
      // the eye
      var ex = e.eye[0], ey = e.eye[1], er = e.eye[2];
      out.push('<g class="sn2-eyeball"><circle class="sn2-sclera" cx="' + r1(ex) + '" cy="' + r1(ey) + '" r="' + r1(er) + '"/>' +
        '<path class="sn2-cornea" d="M' + r1(ex - er * 0.93) + ' ' + r1(ey - er * 0.36) + ' Q' + r1(ex - er * 1.22) + ' ' + r1(ey) + ' ' + r1(ex - er * 0.93) + ' ' + r1(ey + er * 0.36) + '"/>' +
        '<ellipse class="sn2-lens" cx="' + r1(ex - er * 0.68) + '" cy="' + r1(ey) + '" rx="' + r1(er * 0.13) + '" ry="' + r1(er * 0.3) + '"/>' +
        '<path class="sn2-retina" d="M' + r1(ex + er * 0.2) + ' ' + r1(ey - er * 0.92) + ' A' + r1(er * 0.94) + ' ' + r1(er * 0.94) + ' 0 0 1 ' + r1(ex + er * 0.2) + ' ' + r1(ey + er * 0.92) + '"/>' +
        '<path class="sn2-optic" d="M' + r1(ex + er * 0.86) + ' ' + r1(ey + er * 0.25) + ' L' + r1(ex + er * 1.25) + ' ' + r1(ey + er * 0.4) + '"/></g>');
      // light rays into the eye, as bright as the light
      out.push('<path class="sn2-ray" style="opacity:' + r1((0.15 + 0.6 * day) * 100) / 100 + '" d="M' + r1(ex - er * 1.6) + ' ' + r1(ey - er * 0.3) + ' L' + r1(ex - er * 0.68) + ' ' + r1(ey) + ' L' + r1(ex + er * 0.93) + ' ' + r1(ey) + ' M' + r1(ex - er * 1.6) + ' ' + r1(ey + er * 0.3) + ' L' + r1(ex - er * 0.68) + ' ' + r1(ey) + '"/>');
      out.push('<circle class="sn2-fovea" cx="' + r1(ex + er * 0.93) + '" cy="' + r1(ey) + '" r="4"/>');
      if(!g.ph) out.push(txt(ex + er * 0.93 - 8, ey + er + 22, 'Fovea: cones packed', 'sn2-lab2', 'middle'), txt(ex - er * 0.68, ey - er - 10, 'Lens', 'sn2-lab2', 'middle'));
      // the retina up close
      var R0 = e.ret, nRec = g.ph ? 18 : 22, rw = (R0.x1 - R0.x0 - 20) / nRec, ry0 = R0.y0 + (g.ph ? 62 : 74), ry1 = R0.y1 - (g.ph ? 64 : 96);
      out.push(paperRect(R0.x0, R0.y0, R0.x1 - R0.x0, R0.y1 - R0.y0, 'sn2-panel'));
      out.push(txt(R0.x0 + 12, R0.y0 + 20, 'The retina, up close', 'sn2-axt', 'start'));
      var cones = ['L', 'M', 'L', 'S', 'M', 'L'], ci = 0;
      for(var i = 0; i < nRec; i++){
        var x = R0.x0 + 10 + (i + 0.5) * rw, isCone = i % 3 === 1, h = ry1 - ry0;
        if(isCone){ var ty = cones[ci++ % cones.length]; out.push('<path class="sn2-cone is-' + ty + '" style="fill-opacity:' + r1((0.25 + 0.75 * ca) * 100) / 100 + '" d="M' + r1(x - rw * 0.34) + ' ' + r1(ry1) + ' L' + r1(x) + ' ' + r1(ry0 + h * 0.38) + ' L' + r1(x + rw * 0.34) + ' ' + r1(ry1) + ' Z"/>'); if(ca > 0.08) out.push('<circle class="sn2-glow is-cone" cx="' + r1(x) + '" cy="' + r1(ry0 + h * 0.52) + '" r="' + r1(rw * 0.3 * ca + 1) + '"/>'); }
        else { out.push('<rect class="sn2-rod" style="fill-opacity:' + r1((0.25 + 0.75 * ra) * 100) / 100 + '" x="' + r1(x - rw * 0.16) + '" y="' + r1(ry0) + '" width="' + r1(rw * 0.32) + '" height="' + r1(h) + '" rx="' + r1(rw * 0.16) + '"/>'); if(ra > 0.08) out.push('<circle class="sn2-glow is-rod" cx="' + r1(x) + '" cy="' + r1(ry0 + h * 0.3) + '" r="' + r1(rw * 0.26 * ra + 1) + '"/>'); }
      }
      // nerve fibers out to the optic nerve, with pulses for what fires
      var ny = ry1 + (g.ph ? 24 : 36);
      out.push('<line class="sn2-fiber" x1="' + r1(R0.x0 + 14) + '" y1="' + r1(ny) + '" x2="' + r1(R0.x1 - 12) + '" y2="' + r1(ny) + '"/>');
      var pulses = Math.round(10 * Math.max(ra, ca)); for(var k2 = 0; k2 < pulses; k2++) out.push('<circle class="sn2-spike" cx="' + r1(R0.x0 + 24 + k2 * (R0.x1 - R0.x0 - 48) / 10) + '" cy="' + r1(ny) + '" r="3.5"/>');
      out.push(txt(R0.x1 - 14, ny + 22, 'To the brain: ' + pulses + ' pulses', 'sn2-lab2', 'end'));
      // labels on the cells: what each kind is doing now
      var lr = pill(R0.x0 + 14, ry0 - 20, 'Rods: ' + actWord(ra), 'is-rod' + (ra >= 0.6 ? ' is-solid' : ''), g.ph ? 12 : 13, 'start');
      var lc = pill(R0.x1 - 14, ry0 - 20, 'Cones: ' + actWord(ca), 'is-cone' + (ca >= 0.6 ? ' is-solid' : ''), g.ph ? 12 : 13, 'end');
      if(lr.box[2] + 6 > lc.box[0]){ lr = pill(R0.x0 + 14, ry0 - 46, 'Rods: ' + actWord(ra), 'is-rod' + (ra >= 0.6 ? ' is-solid' : ''), 12, 'start'); }
      out.push(lr.svg, lc.svg);
      return out.join('');
    }
    function skyCol(t){ var a = [12, 20, 46], b = [126, 186, 232]; return 'rgb(' + a.map(function(x, i){ return Math.round(lerp(x, b[i], Math.pow(t, 0.9))); }).join(',') + ')'; }
    function mixGray(hex, sat, lum){ var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16), y = 0.3 * r + 0.59 * g + 0.11 * b; function c(v){ return Math.round(clamp((y + (v - y) * sat) * lum, 0, 255)); } return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')'; }
    /* ---- 6 color */
    var FLAG3 = ['green', 'black', 'yellow'];
    function paintColor(){
      var g = G, co = g.co, out = [], nm = Co.nm, cn = X.cones(nm), op = oppNow(nm), col = nmColor(nm);
      // the lamp and its beam
      var lx = co.lamp[0], ly = co.lamp[1], s = g.ph ? 0.8 : 1.1;
      out.push('<path class="sn2-beam" style="fill:' + col + '" d="M' + r1(lx + 20 * s) + ' ' + r1(ly - 12 * s) + ' L' + r1(g.ph ? co.cones.x0 + 40 : co.cones.x0) + ' ' + r1(g.ph ? co.cones.y0 : co.cones.y0 + 40) + ' L' + r1(g.ph ? co.cones.x0 + 120 : co.cones.x0) + ' ' + r1(g.ph ? co.cones.y0 : co.cones.y1 - 40) + ' L' + r1(lx + 20 * s) + ' ' + r1(ly + 12 * s) + ' Z"/>');
      out.push('<g class="sn2-flash"><rect class="sn2-fbody" x="' + r1(lx - 34 * s) + '" y="' + r1(ly - 12 * s) + '" width="' + r1(50 * s) + '" height="' + r1(24 * s) + '" rx="6"/><path class="sn2-fhead" d="M' + r1(lx + 14 * s) + ' ' + r1(ly - 16 * s) + ' L' + r1(lx + 26 * s) + ' ' + r1(ly - 20 * s) + ' L' + r1(lx + 26 * s) + ' ' + r1(ly + 20 * s) + ' L' + r1(lx + 14 * s) + ' ' + r1(ly + 16 * s) + ' Z" style="fill:' + col + '"/></g>');
      // three cones with their response bars
      var C = co.cones, cw = (C.x1 - C.x0 - 40) / 3;
      out.push(txt(C.x0 + 14, C.y0 + 20, g.ph ? 'Three kinds of cones' : 'Three kinds of cones respond', 'sn2-axt', 'start'));
      [['S', 'Short', cn.S], ['M', 'Medium', cn.M], ['L', 'Long', cn.L]].forEach(function(q, i){
        var x = C.x0 + 20 + i * cw + cw / 2, yb = C.y1 - 16, hmax = C.y1 - C.y0 - 64, h = hmax * q[2];
        out.push('<rect class="sn2-cbar0" x="' + r1(x - cw * 0.18) + '" y="' + r1(yb - hmax) + '" width="' + r1(cw * 0.36) + '" height="' + r1(hmax) + '" rx="5"/>');
        out.push('<rect class="sn2-cbar is-' + q[0] + '" x="' + r1(x - cw * 0.18) + '" y="' + r1(yb - h) + '" width="' + r1(cw * 0.36) + '" height="' + r1(h) + '" rx="5"/>');
        out.push(txt(x, yb - h - 6, Math.round(100 * q[2]) + '%', 'sn2-tick', 'middle'));
        out.push(txt(x - cw * 0.18 - 6, yb - hmax * 0.5, q[0], 'sn2-cname is-' + q[0], 'end'));
        if(!g.ph) out.push(txt(x, yb + 18, q[1], 'sn2-tick', 'middle'));
      });
      // the two opponent pairs
      var O = co.opp, mx = (O.x0 + O.x1) / 2, bw = Math.min(O.x1 - O.x0 - 150, 420);
      out.push(txt(O.x0 + 14, O.y0 + 20, g.ph ? 'Opposite pairs, after the cones' : 'Cells after the cones pair colors as opposites', 'sn2-axt', 'start'));
      [['Red', 'Green', op.rg, '#C0392B', '#1E8E4E'], ['Blue', 'Yellow', op.by, '#1F5FBF', '#D9A400']].forEach(function(q, i){
        var y = O.y0 + (g.ph ? 46 : 62) + i * (g.ph ? 32 : 48), x0 = mx - bw / 2, x1 = mx + bw / 2, v = q[2];
        out.push('<line class="sn2-obar" x1="' + r1(x0) + '" y1="' + r1(y) + '" x2="' + r1(x1) + '" y2="' + r1(y) + '"/>');
        out.push('<line class="sn2-omid" x1="' + r1(mx) + '" y1="' + r1(y - 9) + '" x2="' + r1(mx) + '" y2="' + r1(y + 9) + '"/>');
        out.push('<line class="sn2-ofill" style="stroke:' + (v >= 0 ? q[3] : q[4]) + '" x1="' + r1(mx) + '" y1="' + r1(y) + '" x2="' + r1(mx + (v >= 0 ? -1 : 1) * bw / 2 * Math.abs(v)) + '" y2="' + r1(y) + '"/>');
        out.push('<circle class="sn2-oneedle" cx="' + r1(mx + (v >= 0 ? -1 : 1) * bw / 2 * Math.abs(v)) + '" cy="' + r1(y) + '" r="7"/>');
        out.push(txt(x0 - 8, y + 5, q[0], 'sn2-oname', 'end') + txt(x1 + 8, y + 5, q[1], 'sn2-oname', 'start'));
      });
      var sy = O.y1 - (g.ph ? 14 : 22);
      out.push('<rect class="sn2-swatch" x="' + r1(mx - 70) + '" y="' + r1(sy - 18) + '" width="24" height="24" rx="5" style="fill:' + col + '"/>' + txt(mx - 38, sy, 'You see: ' + seenWord(nm), 'sn2-lab', 'start'));
      // the stare card
      var cd = co.card, fx = cd[0], fy = cd[1], fw = cd[2], fh = cd[3];
      if(Co.phase === 'after'){
        out.push('<rect class="sn2-white" x="' + r1(fx) + '" y="' + r1(fy) + '" width="' + r1(fw) + '" height="' + r1(fh) + '" rx="8"/>');
        if(Co.fade < 1) FLAG3.forEach(function(c2, i){ out.push('<rect x="' + r1(fx + i * fw / 3) + '" y="' + r1(fy) + '" width="' + r1(fw / 3 + 0.5) + '" height="' + r1(fh) + '" style="fill:' + X.HEX[c2] + ';opacity:' + r1((1 - Co.fade) * 100) / 100 + '"/>'); });
      } else FLAG3.forEach(function(c2, i){ out.push('<rect x="' + r1(fx + i * fw / 3) + '" y="' + r1(fy) + '" width="' + r1(fw / 3 + 0.5) + '" height="' + r1(fh) + '" style="fill:' + X.HEX[c2] + '"/>'); });
      out.push('<rect class="sn2-cardframe" x="' + r1(fx) + '" y="' + r1(fy) + '" width="' + r1(fw) + '" height="' + r1(fh) + '" rx="8"/>');
      var dcx = fx + fw / 2, dcy = fy + fh / 2;
      out.push('<circle class="sn2-stdot" cx="' + r1(dcx) + '" cy="' + r1(dcy) + '" r="5"/>');
      if(Co.phase === 'stare'){ var fr = Co.left / 20, a = -Math.PI / 2 + (1 - fr) * 2 * Math.PI, R = 16; out.push('<circle class="sn2-ring0" cx="' + r1(dcx) + '" cy="' + r1(dcy) + '" r="' + R + '"/>' + (fr < 1 ? '<path class="sn2-ring1" d="M' + r1(dcx) + ' ' + r1(dcy - R) + ' A' + R + ' ' + R + ' 0 ' + (1 - fr > 0.5 ? 1 : 0) + ' 1 ' + r1(dcx + R * Math.cos(a)) + ' ' + r1(dcy + R * Math.sin(a)) + '"/>' : '')); }
      var cap = Co.phase === 'stare' ? 'Keep looking at the dot: ' + Math.ceil(Co.left) + ' s' : Co.phase === 'after' ? (Co.fade >= 1 ? 'Most people now see red, white and blue stripes' : 'Keep looking at the dot') : g.ph ? 'Stare test: green, black, yellow' : 'Stare test: a green, black and yellow flag';
      out.push(txt(dcx, fy - 12, cap, 'sn2-lab', 'middle'));
      return out.join('');
    }
    /* ---- 7 ear */
    function paintEar(){
      var g = G, ea = g.ea, out = [], f = Ea.f, pk = X.membranePeak(f), mode = X.firing(f), mm = ea.mem;
      // the speaker and its sound waves, spaced by pitch (log)
      var sx = ea.spk[0], sy = ea.spk[1], s = g.ph ? 0.8 : 1;
      out.push('<g class="sn2-spk"><rect class="sn2-spkb" x="' + r1(sx - 26 * s) + '" y="' + r1(sy - 30 * s) + '" width="' + r1(36 * s) + '" height="' + r1(60 * s) + '" rx="8"/><circle class="sn2-cone2" cx="' + r1(sx - 8 * s) + '" cy="' + r1(sy) + '" r="' + r1(14 * s) + '"/></g>');
      var gap = clamp(30 - 7.5 * (Math.log10(f) - 1.3), 4, 30) * s, nW = g.ph ? Math.floor((g.W * 0.5) / gap) : Math.floor(((ea.ear ? ea.ear[0] : g.W * 0.4) - sx - 20) / gap);
      for(var k = 0; k < Math.min(nW, 40); k++) out.push('<path class="sn2-swave" d="M' + r1(sx + 16 * s + k * gap) + ' ' + r1(sy - 22 * s) + ' q' + r1(6 * s) + ' ' + r1(22 * s) + ' 0 ' + r1(44 * s) + '"/>');
      // the membrane, unrolled: narrow and stiff at the base, wide and floppy at the apex
      var x0 = mm.x0, x1 = mm.x1, y = mm.y, len = x1 - x0;
      // drawn apex on the left and base on the right, so the peak moves the same way as the pitch slider above it
      // (review 2026-12-23): low pitches left, high pitches right
      out.push('<path class="sn2-mem" d="M' + r1(x0) + ' ' + r1(y - 16) + ' L' + r1(x1) + ' ' + r1(y - 5) + ' L' + r1(x1) + ' ' + r1(y + 5) + ' L' + r1(x0) + ' ' + r1(y + 16) + ' Z"/>');
      // the traveling wave's envelope, peaking at the place for this pitch (low pitches: broad, reaching the apex)
      var px = x1 - pk * len, wid = 0.08 + 0.22 * pk, env = '', env2 = '', amp = g.ph ? 34 : 54;
      for(var i = 0; i <= 120; i++){ var u = i / 120, xx = x1 - u * len, e2 = u <= pk ? Math.exp(-Math.pow((u - pk) / (wid * 1.8), 2)) : Math.exp(-Math.pow((u - pk) / (wid * 0.45), 2)); env += (i ? 'L' : 'M') + r1(xx) + ' ' + r1(y - 18 - amp * e2); env2 += (i ? 'L' : 'M') + r1(xx) + ' ' + r1(y + 18 + amp * e2); }
      out.push('<path class="sn2-env" d="' + env + '"/><path class="sn2-env" d="' + env2 + '"/>');
      // hair cells: the ones at the peak fire
      var nH = g.ph ? 24 : 40;
      for(var hcell = 0; hcell < nH; hcell++){ var u2 = (hcell + 0.5) / nH, a = Math.exp(-Math.pow((u2 - pk) / (wid * (u2 <= pk ? 1.8 : 0.45)), 2)); out.push('<circle class="sn2-hc' + (a > 0.6 ? ' is-on' : '') + '" cx="' + r1(x1 - u2 * len) + '" cy="' + r1(y) + '" r="' + (a > 0.6 ? 4.5 : 3) + '"/>'); }
      out.push('<circle class="sn2-peak" cx="' + r1(px) + '" cy="' + r1(y - 18 - amp) + '" r="5"/>');
      // on a phone the label sits beside the peak, below the pitch tag (high pitches peak right under the slider's thumb)
      var pkl = g.ph ? pill(px - 10, y - 18 - amp, 'Peak', 'is-sig is-solid', 12.5, 'end') : pill(px, y - 18 - amp - 18, 'Bends most here', 'is-sig is-solid', 12.5);
      if(g.ph && pkl.box[0] < x0) pkl = pill(px + 10, y - 18 - amp, 'Peak', 'is-sig is-solid', 12.5, 'start');
      if(!g.ph && pkl.box[0] < x0) pkl = pill(x0, y - 18 - amp - 18, 'Bends most here', 'is-sig is-solid', 12.5, 'start');
      if(!g.ph && pkl.box[2] > x1) pkl = pill(x1, y - 18 - amp - 18, 'Bends most here', 'is-sig is-solid', 12.5, 'end');
      out.push(pkl.svg);
      out.push(txt(x0, y + 18 + amp + 22, g.ph ? 'Apex: low' : 'Apex: low pitches', 'sn2-lab2', 'start') + txt(x1, y + 18 + amp + 22, g.ph ? 'Base: high' : 'Base: high pitches', 'sn2-lab2', 'end'));
      if(!g.ph) out.push(txt((x0 + x1) / 2, y + 18 + amp + 22, 'Basilar membrane, unrolled', 'sn2-lab2', 'middle'));
      // the nerve: the sound wave over 10 ms and three fibers' pulses
      var N = ea.nerve, wy = N.y0 + 14, cyc = f / 100, nd = Math.min(cyc, 60), wave = '';
      out.push(txt(N.x0 - (g.ph ? 46 : 72), wy + 5, 'Wave', 'sn2-lab2', 'start'));
      if(cyc <= 60){ for(var q = 0; q <= 400; q++){ var tt = q / 400; wave += (q ? 'L' : 'M') + r1(N.x0 + tt * (N.x1 - N.x0)) + ' ' + r1(wy - 10 * Math.sin(2 * Math.PI * cyc * tt)); } out.push('<path class="sn2-wavel" d="' + wave + '"/>'); }
      else out.push('<rect class="sn2-waveblur" x="' + r1(N.x0) + '" y="' + r1(wy - 10) + '" width="' + r1(N.x1 - N.x0) + '" height="20" rx="4"/>');
      out.push(txt(N.x1, N.y0 - 12, '10 ms shown', 'sn2-tick', 'end'));
      var rows = 3, rh = (N.y1 - wy - 44) / rows, seedR = Math.floor(f);
      function rnd(n){ var x2 = Math.sin(seedR * 12.9898 + n * 78.233) * 43758.5453; return x2 - Math.floor(x2); }
      for(var rr = 0; rr < rows; rr++){
        var ry = wy + 34 + rr * rh;
        out.push('<line class="sn2-fiber" x1="' + r1(N.x0) + '" y1="' + r1(ry) + '" x2="' + r1(N.x1) + '" y2="' + r1(ry) + '"/>' + txt(N.x0 - (g.ph ? 46 : 72), ry + 5, 'Fiber ' + (rr + 1), 'sn2-lab2', 'start'));
        var spikes = [];
        if(mode === 'each'){ if(rr === 0) for(var c1 = 0; c1 < cyc; c1++) spikes.push((c1 + 0.25) / cyc); else for(var c2 = 0; c2 < cyc; c2++) if(rnd(c2 * 7 + rr) < 0.5) spikes.push((c2 + 0.25) / cyc); }
        else if(mode === 'volley'){ for(var c3 = rr; c3 < Math.min(cyc, 60); c3 += 3) spikes.push((c3 + 0.25) / cyc); }
        else { var nn = 8 + Math.floor(rnd(rr) * 4); for(var c4 = 0; c4 < nn; c4++) spikes.push(rnd(c4 * 13 + rr * 101)); }
        spikes.forEach(function(u){ if(u > 1) return; out.push('<line class="sn2-sp" x1="' + r1(N.x0 + u * (N.x1 - N.x0)) + '" y1="' + r1(ry - 9) + '" x2="' + r1(N.x0 + u * (N.x1 - N.x0)) + '" y2="' + r1(ry + 9) + '"/>'); });
      }
      out.push(txt((N.x0 + N.x1) / 2, N.y1 + 4, mode === 'each' ? 'A fiber fires with each wave' : mode === 'volley' ? (g.ph ? 'Fibers take turns' : 'Fibers take turns: together, one pulse per wave') : (g.ph ? 'Too fast: timing lost' : 'Too fast: the pulses no longer follow the waves'), 'sn2-lab', 'middle'));
      return out.join('');
    }

    /* ================================================================ controls: place and show */
    function placeControls(){
      var t = st.tab, k = layer.scale();
      hCrit.hide(t !== 'detect'); hVis.hide(t !== 'detect'); runB.hidden = t !== 'detect';
      hLoud.hide(t !== 'thresh'); beepB.hidden = t !== 'thresh';
      hAdd.hide(t !== 'weber'); hBase.hide(t !== 'weber');
      hTime.hide(t !== 'adapt'); adPlayer.el.hidden = t !== 'adapt'; moveB.hidden = t !== 'adapt';
      hLight.hide(t !== 'eye');
      hNm.hide(t !== 'color'); stareB.hidden = t !== 'color';
      hPitch.hide(t !== 'ear');
      if(t === 'detect'){ hCrit.place(); hVis.place(); var bw = G.ph ? 200 : 210; runB.style.left = (G.runAt[0] - bw / 2) * k + 'px'; runB.style.top = (G.runAt[1] - 22) * k + 'px'; runB.style.width = bw * k + 'px'; runB.disabled = !!Dt.run; runB.textContent = Dt.run ? 'Watching…' : Dt.trials.length ? 'Watch 20 more' : 'Watch 20 moments'; }
      if(t === 'thresh'){ hLoud.place(); var b = G.booth, w2 = 150; beepB.style.left = (b[0] + b[2] - w2 - 12) * k + 'px'; beepB.style.top = (b[1] + 12) * k + 'px'; beepB.style.width = w2 * k + 'px'; beepB.disabled = Th.i >= 0 && Th.i < 9 && !!Th.timer; }
      if(t === 'weber'){ hAdd.place(); hBase.place(); }
      if(t === 'adapt') hTime.place();
      if(t === 'eye') hLight.place();
      if(t === 'color'){ hNm.place(); var cd = G.co.card, w3 = Math.min(cd[2], 220); stareB.style.left = (cd[0] + (cd[2] - w3) / 2) * k + 'px'; stareB.style.top = (cd[1] + cd[3] + 14) * k + 'px'; stareB.style.width = w3 * k + 'px'; stareB.textContent = Co.phase === 'stare' ? 'Stop staring' : Co.phase === 'after' ? 'Stare again: 20 s' : 'Stare at the dot: 20 s'; }
      if(t === 'ear') hPitch.place();
      sceneBox.setAttribute('aria-label', sceneLabel());
    }
    function sceneLabel(){
      var r;
      switch(st.tab){
        case 'detect': r = X.sdt(Dt.d, Dt.c); return 'A beach from a lifeguard tower, ' + visWord(Dt.d) + '. Clipboard: the waves curve and the swimmer curve, with the whistle line. Hit rate ' + Math.round(r.hit) + '%, false alarms ' + Math.round(r.fa) + '%.';
        case 'thresh': return 'A listener in a hearing booth. The tone is ' + Th.I + ' decibels, heard on ' + Math.round(X.detect(Th.I, TH.T, TH.s)) + '% of beeps; the absolute threshold is ' + TH.T + ' decibels.';
        case 'weber': return 'Two lamps start at ' + Wb.base + '; the right one has ' + M.fmt(Wb.add, 3) + ' extra. The just noticeable difference is ' + M.fmt(X.jnd(Wb.base, 0.08), 3) + '.';
        case 'adapt': return 'A hand in 24 degree water for ' + M.fmt(Ad.t, 2) + ' minutes; nerve firing ' + Math.round(rate(Ad.t)) + '% of the first moment.';
        case 'eye': return lightName(Ey.v) + '. Rods ' + actWord(rodAct(Ey.v)) + ', cones ' + actWord(coneAct(Ey.v)) + '.';
        case 'color': return 'Light of ' + Co.nm + ' nanometers, seen as ' + hueName(Co.nm) + '.';
        default: return 'A ' + hzS(Ea.f) + ' tone: the basilar membrane bends most ' + placeWord(X.membranePeak(Ea.f)) + '; ' + fireWord(X.firing(Ea.f)) + '.';
      }
    }

    /* ================================================================ cause lines */
    function causeNow(){
      if(taken && taken.tab === st.tab){ cause.take(taken.t); return; }
      switch(st.tab){
        case 'detect': {
          var r = X.sdt(Dt.d, Dt.c), w = critWord(Dt.c);
          if(Dt.run) return cause.set([{ t: 'Moment ' + Math.min(20, Dt.run.shown) + ' of 20', role: 'sig' }, { t: Dt.run.cur ? (Dt.run.cur.sig ? 'a swimmer' : 'just a wave') : '…', role: Dt.run.cur && Dt.run.cur.sig ? 'sig' : 'ink' }, { t: Dt.run.cur && Dt.run.cur.landed ? (Dt.run.cur.x >= Dt.c ? 'whistle' : 'no whistle') : 'is it past the line?', role: 'ink' }]);
          if(Dt.dir > 0) return cause.set([{ t: 'Stricter line', role: 'ink' }, { t: 'false alarms ' + Math.round(r.fa) + '%', role: 'fa' }, { t: 'but hits ' + Math.round(r.hit) + '%', role: 'sig' }]);
          if(Dt.dir < 0) return cause.set([{ t: 'More lenient line', role: 'ink' }, { t: 'hits ' + Math.round(r.hit) + '%', role: 'sig' }, { t: 'but false alarms ' + Math.round(r.fa) + '%', role: 'fa' }]);
          return cause.set([{ t: w + ' line', role: 'ink' }, { t: 'hits ' + Math.round(r.hit) + '%', role: 'sig' }, { t: 'false alarms ' + Math.round(r.fa) + '%', role: 'fa' }]);
        }
        case 'thresh': { var p = Math.round(X.detect(Th.I, TH.T, TH.s)); return cause.set([{ t: 'Tone at ' + Th.I + ' dB', role: 'sig' }, { t: 'heard on ' + p + '% of beeps', role: 'sig' }, { t: Th.I < TH.T ? 'below the threshold' : Th.I > TH.T ? 'above the threshold' : 'the absolute threshold', role: 'ink' }]); }
        case 'weber': { var j = X.jnd(Wb.base, 0.08), seen = Wb.add >= j - 1e-9; return cause.set([{ t: 'Start ' + Wb.base, role: 'ink' }, { t: 'JND ' + M.fmt(j, 3) + ' (8%)', role: 'sig' }, { t: '+' + M.fmt(Wb.add, 3) + (seen ? ': noticed' : ': not noticed'), role: seen ? 'sig' : 'ink' }]); }
        case 'adapt': { var rt = rate(Ad.t); return cause.set([{ t: 'Water stays 24 °C', role: 'ink' }, { t: 'nerve firing ' + Math.round(rt) + '%', role: 'sig' }, { t: 'feels ' + feel(rt), role: feel(rt) === 'comfortable' ? 'ink' : 'cold' }]); }
        case 'eye': { var ra = rodAct(Ey.v), ca = coneAct(Ey.v); return cause.set([{ t: lightName(Ey.v), role: 'ink' }, { t: ra >= ca ? 'rods do the work' : 'cones do the work', role: ra >= ca ? 'rod' : 'cone' }, { t: ca < 0.08 ? 'shapes, no color' : ca < 0.6 ? 'faint colors' : 'color and detail', role: 'ink' }]); }
        case 'color': {
          if(Co.phase === 'stare') return cause.set([{ t: 'Staring', role: 'ink' }, { t: 'the green, black and yellow cells tire', role: 'ink' }]);
          if(Co.phase === 'after') return cause.set([{ t: 'Tired cells rest', role: 'ink' }, { t: 'their opposites win', role: 'sig' }, { t: 'red, white, blue', role: 'ink' }]);
          var c = X.cones(Co.nm), top = [['S', c.S], ['M', c.M], ['L', c.L]].sort(function(a, b){ return b[1] - a[1]; });
          return cause.set([{ t: Co.nm + ' nm', role: 'ink' }, { t: top[0][0] + (top[1][1] > 0.3 ? ' and ' + top[1][0] : '') + ' cones fire most', role: 'sig' }, { t: 'seen as ' + seenWord(Co.nm), role: 'ink' }]);
        }
        default: { var f = Ea.f, m = X.firing(f), pk = X.membranePeak(f); return cause.set([{ t: hzS(f), role: 'ink' }, { t: 'peak ' + placeWord(pk), role: 'sig' }, { t: f < 500 ? 'frequency theory' : f > 4000 ? 'place theory' : 'both theories', role: 'ink' }]); }
      }
    }
    function sayDetect(){ var r = X.sdt(Dt.d, Dt.c); say(critWord(Dt.c) + ' line. Hit rate ' + Math.round(r.hit) + '%, false alarm rate ' + Math.round(r.fa) + '%.' + (Dt.trials.length ? ' This run: ' + counts(Dt.trials).hit + ' hits, ' + counts(Dt.trials).fa + ' false alarms.' : '')); }
    function sayThresh(){ say(Th.I + ' decibels: heard on ' + Math.round(X.detect(Th.I, TH.T, TH.s)) + '% of beeps.'); }
    function sayWeber(){ var j = X.jnd(Wb.base, 0.08); say('Start ' + Wb.base + ', just noticeable difference ' + M.fmt(j, 3) + '. Extra ' + M.fmt(Wb.add, 3) + ': ' + (Wb.add >= j - 1e-9 ? 'looks brighter.' : 'looks the same.')); }
    function sayAdapt(pre){ var rt = rate(Ad.t); say((pre ? pre + ' ' : '') + M.fmt(Ad.t, 2) + ' minutes: nerve firing ' + Math.round(rt) + '%, feels ' + feel(rt) + '.'); }
    function sayEye(){ say(lightName(Ey.v) + ': rods ' + actWord(rodAct(Ey.v)) + ', cones ' + actWord(coneAct(Ey.v)) + '.'); }
    function sayColor(){ say(Co.nm + ' nanometers, seen as ' + seenWord(Co.nm) + '.'); }
    function sayEar(){ say(hzS(Ea.f) + ': bends most ' + placeWord(X.membranePeak(Ea.f)) + '; ' + fireWord(X.firing(Ea.f)) + '.'); }

    /* ================================================================ animations */
    function animD(){
      cancelAnimationFrame(Dt.raf);
      var from = Dt.dDrawn, to = Dt.d;
      if(K.reduced() || Math.abs(from - to) < 1e-6){ Dt.dDrawn = to; paint(); sayDetect(); return; }
      var t0 = performance.now();
      (function fr(t){ var u = clamp((t - t0) / 350, 0, 1); Dt.dDrawn = lerp(from, to, ease(u)); paint(); if(u < 1) Dt.raf = requestAnimationFrame(fr); else sayDetect(); })(t0);
    }
    function startRun(){
      stopRun();
      var sig = []; for(var i = 0; i < 20; i++) sig.push(i < 10);
      for(var k = sig.length - 1; k > 0; k--){ var j = Math.floor(Math.random() * (k + 1)), tmp = sig[k]; sig[k] = sig[j]; sig[j] = tmp; }
      Dt.trials = sig.map(function(s){ return { sig: s, x: (s ? Dt.d : 0) + normal(), drop: null, landed: false }; });
      if(K.reduced()){ Dt.trials.forEach(function(t){ t.drop = 1; t.landed = true; }); paint(); take(takeDetect()); sayDetect(); return; }
      if(window.innerWidth <= 640) try{ sceneBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }catch(e){}
      Dt.run = { shown: 0, cur: null, alpha: 0, whistle: false };
      var STEP = 600, t0 = performance.now();
      (function fr(t){
        if(!Dt.run) return;
        var el = Math.max(0, t - t0), i = Math.min(19, Math.floor(el / STEP)), u = (el - i * STEP) / STEP;
        Dt.run.shown = i + 1; var cur = Dt.trials[i]; Dt.run.cur = cur;
        for(var q = 0; q < i; q++){ Dt.trials[q].drop = 1; Dt.trials[q].landed = true; }
        Dt.run.alpha = u < 0.2 ? u / 0.2 : u > 0.85 ? (1 - u) / 0.15 : 1;
        cur.drop = clamp((u - 0.25) / 0.4, 0, 1); cur.drop = ease(cur.drop); if(u < 0.25) cur.drop = null;
        cur.landed = u >= 0.65; Dt.run.whistle = cur.landed && cur.x >= Dt.c && u < 0.95;
        paint();
        if(el < 20 * STEP) Dt.raf = requestAnimationFrame(fr);
        else { Dt.trials.forEach(function(tq){ tq.drop = 1; tq.landed = true; }); Dt.run = null; paint(); take(takeDetect()); sayDetect(); }
      })(t0);
    }
    function takeDetect(){ var n = counts(Dt.trials); return n.hit + ' swimmers spotted, ' + n.miss + ' missed, ' + n.fa + ' false alarms. Drag the line: the same moments sort again.'; }
    function stopRun(){ cancelAnimationFrame(Dt.raf); if(Dt.run){ Dt.trials.forEach(function(t){ t.drop = 1; t.landed = true; }); Dt.run = null; } Dt.dDrawn = Dt.d; }
    function playBeeps(){
      stopBeeps(); var p = X.detect(Th.I, TH.T, TH.s) / 100;
      Th.beeps = []; for(var i = 0; i < 10; i++) Th.beeps.push({ heard: Math.random() < p, on: false });
      Th.i = -1;
      if(K.reduced()){ Th.i = 9; paint(); sayThresh(); return; }
      (function next(){
        Th.i++; if(Th.i >= 10){ Th.i = 9; Th.timer = 0; Th.beeps.forEach(function(b){ b.on = false; }); paint(); var h = Th.beeps.filter(function(b){ return b.heard; }).length; take('This run: ' + h + ' of 10 beeps heard. At the absolute threshold it would be about half.'); return; }
        Th.beeps[Th.i].on = true; paint();
        Th.timer = setTimer(function(){ Th.beeps[Th.i].on = false; paint(); Th.timer = setTimer(next, 220); }, 480);
      })();
    }
    function stopBeeps(){ clearTimers(); Th.timer = 0; if(Th.i >= 0 && Th.i < 9){ Th.beeps = []; Th.i = -1; } else Th.beeps.forEach(function(b){ b.on = false; }); }
    function startStare(){
      stopStare(); Co.phase = 'stare'; Co.left = 20; Co.fade = 0; paint();
      var t0 = performance.now();
      Co.timer = setInterval(function(){ Co.left = Math.max(0, 20 - (performance.now() - t0) / 1000); if(Co.left <= 0){ clearInterval(Co.timer); Co.timer = 0; afterImage(); } else paint(); }, 200);
    }
    function afterImage(){
      Co.phase = 'after'; Co.fade = 0;
      var t0 = performance.now(), D = K.reduced() ? 250 : 600;
      (function fr(t){ Co.fade = clamp((t - t0) / D, 0, 1); paint(); if(Co.fade < 1 && Co.phase === 'after') Co.raf = requestAnimationFrame(fr); else sayColor2(); })(t0);
    }
    function sayColor2(){ say('Keep looking at the dot on the white card. Most people see red, white and blue stripes: the opposites of green, black and yellow.'); take('Each color’s opposite shows up: green to red, black to white, yellow to blue.'); }
    function endStare(){ stopStare(); Co.phase = 'idle'; paint(); }
    function stopStare(){ if(Co.timer){ clearInterval(Co.timer); Co.timer = 0; } cancelAnimationFrame(Co.raf); }

    /* ================================================================ cue and tour */
    var CUE = {
      detect: { text: 'Drag the whistle line', at: function(){ return G && G.dp ? (G.ph ? [G.dp.X(Dt.c), G.dp.y0 - 30] : [G.dp.X(Dt.c) + 14, (G.dp.y0 + G.dp.y1) / 2]) : [0, 0]; }, side: function(){ return G && G.ph ? 'above' : 'right'; } },
      // a shorter cue on a phone, so it stays clear of the 50% label (review 2026-12-23)
      thresh: { text: (window.innerWidth || 1280) < 700 ? 'Drag the point' : 'Drag the loudness point', at: function(){ return G && G.tp ? [G.tp.X(Th.I), G.tp.Y(X.detect(Th.I, TH.T, TH.s)) - 34] : [0, 0]; }, side: 'above' },
      weber: { text: 'Drag the extra light', at: function(){ return G && G.wb ? [G.wb.aX(Wb.add), G.wb.aY + 56] : [0, 0]; }, side: 'below' },
      adapt: { text: 'Drag the time', at: function(){ return G && G.ap ? [G.ap.X(Ad.t), G.ap.y1 - 16] : [0, 0]; }, side: 'above' },
      eye: { text: 'Drag the light', at: function(){ return G && G.ey ? [lerp(G.ey.lx0, G.ey.lx1, Ey.v / 4), G.ey.ly + 50] : [0, 0]; }, side: 'below' },
      color: { text: 'Drag the color of the light', at: function(){ return G && G.co ? [lerp(G.co.wx0, G.co.wx1, (Co.nm - 400) / 300), G.co.wy + 52] : [0, 0]; }, side: 'below' },
      ear: { text: 'Drag the pitch', at: function(){ return G && G.ea ? [lerp(G.ea.px0, G.ea.px1, (Math.log10(Ea.f) - Math.log10(20)) / 3), G.ea.py + 52] : [0, 0]; }, side: 'below' } };
    var cues = {};
    TABS.forEach(function(t){ var co = { key: 'appsych-sn-' + t.value, text: CUE[t.value].text, at: function(){ return CUE[t.value].at(); } };
      Object.defineProperty(co, 'side', { get: function(){ var sd = CUE[t.value].side; return typeof sd === 'function' ? sd() : sd; } });
      cues[t.value] = K.cue(layer, co); });
    function hideCue(used){ var c = cues[st.tab]; if(c && c.active()) c.hide(used); }
    function showCue(){ if(st.mode !== 'explore') return; var c = cues[st.tab]; if(!c) return; if(c.active()) c.place(); else c.show(); }
    stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
    var TOUR = {
      detect: [{ id: 'crit', text: 'The whistle line: the lifeguard whistles for anything past it.', target: function(){ return hCrit.knob; } },
        { id: 'run', text: 'Watch 20 moments: each lands as a hit, miss, false alarm or correct rejection.', target: function(){ return runB; } },
        { id: 'vis', text: 'Fog makes the swimmer harder to tell from a wave: the curves overlap more.', target: function(){ return hVis.knob; } }],
      thresh: [{ id: 'loud', text: 'Drag the point along the curve to change how loud the tone is.', target: function(){ return hLoud.knob; } },
        { id: 'beep', text: 'Play 10 beeps: the listener raises a hand for each one heard.', target: function(){ return beepB; } }],
      weber: [{ id: 'add', text: 'Add light to the right lamp until it looks brighter.', target: function(){ return hAdd.knob; } },
        { id: 'base', text: 'Start both lamps brighter: the change you need grows too.', target: function(){ return hBase.knob; } }],
      adapt: [{ id: 'time', text: 'Drag through the minutes: the water stays the same, the nerve slows down.', target: function(){ return hTime.knob; } },
        { id: 'move', text: 'Move your hand: a change wakes the receptors up again.', target: function(){ return moveB; } }],
      eye: [{ id: 'light', text: 'Drag from starlight to sunlight and watch which cells fire.', target: function(){ return hLight.knob; } }],
      color: [{ id: 'nm', text: 'Drag the color of the light: three cones answer, then two opposite pairs.', target: function(){ return hNm.knob; } },
        { id: 'stare', text: 'Stare at the dot for 20 seconds, then keep looking as the flag turns white.', target: function(){ return stareB; } }],
      ear: [{ id: 'pitch', text: 'Drag the pitch: watch where the membrane bends and how the nerve fires.', target: function(){ return hPitch.knob; } }] };
    var tours = {};
    TABS.forEach(function(t){ tours[t.value] = K.tour({ key: 'appsych-sn-' + t.value, label: 'Show me how', steps: TOUR[t.value], onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } }); });
    function tourDid(id){ var tr = tours[st.tab]; if(tr && tr.active()) tr.did(id); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tours[st.tab].start(true); }

    /* ================================================================ tabs, layout, modes */
    function stopAll(){
      stopRun(); stopBeeps(); if(adPlayer.playing()) adPlayer.stop(); if(Co.phase === 'stare' || Co.phase === 'after'){ stopStare(); Co.phase = 'idle'; }
      TABS.forEach(function(t){ if(tours[t.value].active()) tours[t.value].stop(); });
    }
    function setTab(v){
      if(v === st.tab) return;
      stopAll(); hideCue(false);
      st.tab = v; stage.setAttribute('data-tab', v); head.purpose(PURPOSE[v]); Dt.dir = 0; untake();
      try{ history.replaceState(null, '', location.pathname + location.search + '#' + HASH[v]); }catch(e){}
      layoutNow(true); showCue();
    }
    function layoutNow(force){
      if(stage.hidden) return;
      var r = sceneBox.getBoundingClientRect();
      if(!r.width || !r.height || sceneBox.offsetParent === null) return;
      var Wd = Math.max(300, Math.round(r.width)), H = Math.max(300, Math.round(r.height));
      if(!force && G && G.W === Wd && G.H === H && G.tab === st.tab) return;
      svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + H); svg.setAttribute('width', Wd); svg.setAttribute('height', H);
      G = geo(Wd, H); drawStatic(); paint();
      var c = cues[st.tab]; if(c && c.active()) c.place();
    }
    var ref = document.createElement('div'); ref.className = 'ls-sec sn2-ref';
    ref.innerHTML = refHtml();
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio && ctx.studio.close) try{ ctx.studio.close(); }catch(x){} if(st.mode !== 'explore' && ctx.go) ctx.go('explore'); setTimeout(startTour, 60); });
    function shown(mode){
      st.mode = mode;
      if(mode !== 'explore'){ stopAll(); hideCue(false); return; }
      setTimeout(function(){ layoutNow(true); showCue(); }, 30);
    }
    if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(false); }, 60); }).observe(sceneBox); }
    else window.addEventListener('resize', function(){ layoutNow(false); });
    document.addEventListener('visibilitychange', function(){ if(document.hidden){ stopAll(); paint(); } });
    try{ new MutationObserver(function(){ if(G){ drawStatic(); paint(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layoutNow(true); });

    // for the sweep (scripts/tools-v2/appsych-sensation-sweep.mjs)
    window.__sn2 = { S: function(){ return { tab: st.tab, c: Dt.c, d: Dt.d, dDrawn: Dt.dDrawn, trials: Dt.trials.map(function(t){ return { sig: t.sig, x: t.x, landed: t.landed }; }), running: !!Dt.run, I: Th.I, beeps: Th.beeps.slice(), bi: Th.i, base: Wb.base, add: Wb.add, t: Ad.t, ev: Ad.ev.slice(), v: Ey.v, nm: Co.nm, phase: Co.phase, f: Ea.f }; },
      G: function(){ return G; }, X: X, rate: rate, rodAct: rodAct, coneAct: coneAct, outOf: outOf, TH: TH,
      busy: function(){ return !!Dt.run || Math.abs(Dt.dDrawn - Dt.d) > 1e-6 || (Th.i >= 0 && Th.i < 9 && !!Th.timer) || adPlayer.playing() || (Co.phase === 'stare' && !!Co.timer) || (Co.phase === 'after' && Co.fade < 1); },
      set: function(o){
        if(!o.keepTake) untake();
        if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.c != null){ Dt.c = o.c; hCrit.value(o.c); }
        if(o.d != null){ stopRun(); Dt.d = o.d; Dt.dDrawn = o.d; Dt.trials = []; hVis.value(o.d); }
        if(o.trials){ stopRun(); Dt.trials = o.trials.map(function(t){ return { sig: t.sig, x: t.x, drop: 1, landed: true }; }); }
        if(o.run) startRun();
        if(o.dir != null) Dt.dir = o.dir;
        if(o.I != null){ stopBeeps(); Th.I = o.I; Th.beeps = []; Th.i = -1; hLoud.value(o.I); }
        if(o.beeps){ stopBeeps(); Th.beeps = o.beeps.map(function(h){ return { heard: h, on: false }; }); Th.i = 9; }
        if(o.base != null){ Wb.base = o.base; hBase.value(o.base); if(Wb.seen.indexOf(o.base) < 0) Wb.seen.push(o.base); }
        if(o.add != null){ Wb.add = o.add; hAdd.value(o.add); }
        if(o.t != null){ if(adPlayer.playing()) adPlayer.stop(); Ad.t = o.t; Ad.ev = o.ev || [{ t: 0, r0: 100 }]; hTime.value(o.t); }
        if(o.v != null){ Ey.v = o.v; hLight.value(o.v); }
        if(o.nm != null){ Co.nm = o.nm; hNm.value(o.nm); }
        if(o.phase){ stopStare(); Co.phase = o.phase; Co.fade = o.phase === 'after' ? 1 : 0; Co.left = o.left == null ? 20 : o.left; }
        if(o.f != null){ Ea.f = o.f; hPitch.value(Math.log10(o.f)); }
        paint();
      } };
    return { stage: stage, ref: ref, shown: shown };
  }
  function refHtml(){
    var w = X.WEBER;
    return '<p class="sn2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this tab, step by step.</p>' +
      '<h3 class="ls-title-l">Detect: signal detection</h3><p>Whether you report a faint signal depends on two things: how strong it is compared with the noise (how far apart the two curves sit) and where you set your <b>criterion</b>, the line past which you say yes. Saying yes when the signal is there is a <b>hit</b>; saying no then is a <b>miss</b>; saying yes when it is not there is a <b>false alarm</b>; saying no then is a <b>correct rejection</b>. A stricter criterion gives fewer false alarms and more misses; a more lenient one, more hits and more false alarms. Costs, expectations and motivation move the criterion; only a clearer signal (or sharper senses) raises hits without raising false alarms.</p>' +
      '<p class="bt-small">The curves are the textbook model: the sense of “swimmer” on each moment is a normal curve, centered at 0 for a wave and further right for a swimmer, both with a standard deviation of 1. The percents are the shaded areas, exact for the model; the 20 moments are random draws from it, so a run’s counts vary around those percents.</p>' +
      '<h3 class="ls-title-l">Threshold: the absolute threshold</h3><p>The <b>absolute threshold</b> is the weakest stimulus a person detects half the time. Detection does not jump from never to always: it rises along a curve, so the threshold is defined at 50%. Stimuli below it can still be noticed now and then. Thresholds differ between people and change with fatigue and attention.</p><p class="bt-small">This listener’s curve is a model with a threshold of ' + TH.T + ' dB.</p>' +
      '<h3 class="ls-title-l">Weber: the just noticeable difference</h3><p>The <b>difference threshold</b>, or just noticeable difference (JND), is the smallest change noticed half the time. <b>Weber’s law</b>: the JND is a constant fraction of the starting stimulus, so a brighter start needs a bigger change. Typical textbook fractions: brightness about ' + w.brightness.pct + '%, loudness about ' + w.loudness.pct + '%, lifted weight about ' + w.weight.pct + '%. Real fractions vary between people and conditions.</p>' +
      '<h3 class="ls-title-l">Adapt: sensory adaptation</h3><p><b>Sensory adaptation</b>: under constant stimulation, receptors respond less and less, so a steady sensation fades (cool water feels comfortable, a watch disappears from your wrist). A change wakes them up again. <b>Habituation</b> is different: you stop paying attention to a repeated stimulus you can still sense when you listen for it.</p><p class="bt-small">The firing curve is a sketch of the shape, not a measurement.</p>' +
      '<h3 class="ls-title-l">Eye: transduction, rods and cones</h3><p><b>Transduction</b> turns light into nerve signals in the retina. <b>Rods</b> work in dim light and see no color; they are spread away from the center of the retina, which is why a faint star is easier to see slightly to the side. <b>Cones</b> need brighter light and give color and fine detail; they are packed in the <b>fovea</b>. In bright light the rods are swamped and the cones do the work.</p>' +
      '<h3 class="ls-title-l">Color: two theories that work together</h3><p><b>Trichromatic theory</b> (Young and Helmholtz): three kinds of cones, most sensitive to short, medium and long wavelengths; every color is a pattern across the three, and if one kind is missing, some colors look alike. <b>Opponent-process theory</b> (Hering): after the cones, cells pair colors as opposites (red against green, blue against yellow, black against white). Staring tires one side, so its opposite shows up as an <b>afterimage</b>: a green, black and yellow flag leaves a red, white and blue one.</p><p class="bt-small">The cone curves are bell shapes at the usual peaks (420, 534 and 564 nm); the opposite pairs are drawn from where people see pure blue, green and yellow. Both are sketches. The stare test changes no colors by itself and never flashes.</p>' +
      '<h3 class="ls-title-l">Ear: place and frequency theory</h3><p>Sound waves move the eardrum, three small bones and the fluid in the <b>cochlea</b>, where hair cells on the basilar membrane turn the motion into nerve signals. <b>Place theory</b>: each pitch bends the membrane most at its own place, high pitches near the base and low pitches toward the apex; it explains high pitches best. <b>Frequency theory</b>: the nerve fires at the same rate as the sound wave; it explains low pitches, up to about 1,000 Hz for one fiber. With the <b>volley principle</b>, fibers take turns and keep pace up to about 4,000 Hz. The middle range uses both.</p><p class="bt-small">The peak follows Greenwood’s map of the human cochlea; the pulses are a sketch.</p>' +
      '<h3 class="ls-title-l">Perception (in Test yourself)</h3><p>Depth cues (monocular: relative size, interposition, linear perspective, texture gradient, relative clarity; binocular: retinal disparity, convergence) and the Gestalt principles (closure, figure-ground, proximity, similarity) are practiced in Test yourself.</p>' +
      '<p class="bt-small">Sources: OpenStax Psychology 2e, 5.1 to 5.6; Green and Swets (1966); Bowmaker and Dartnall (1980); Greenwood (1990); the AP® Psychology course framework, topics 1.6 and 2.1.</p>' +
      '<p class="ml-notes">Notes for this topic: <a href="../notes/sensation.html">Sensation</a></p>';
  }

  /* ------------------------------------------------------------ mount */
  T.mount('sensation', function(app, data){
    var ctx = { studio: null, go: null }, ex = null;
    var md = T.kit2(app, { slug: 'sensation',
      explore: function(host){
        ex = explore2(app, data, ctx, window.LevlKit2);
        host.appendChild(ex.stage); host.appendChild(ex.ref);
        return { stage: ex.stage, ref: ex.ref, shown: function(m){ ex.shown(m); }, ready: function(s){ ctx.studio = s; } };
      },
      quiz: function(host){ quiz(host, data); } });
    ctx.go = function(m){ md.show(m, true); };
  });

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'sensation', noun: 'drill',
      generate: function(r, ctx, type){ return X.generate(r, ctx, type); },
      types: [{ value: 'sdt', label: 'Signal detection' }, { value: 'threshold', label: 'Absolute threshold' }, { value: 'weber', label: 'Weber’s law' }, { value: 'adapt', label: 'Adaptation and theories' },
        { value: 'vision', label: 'Rods, cones and color theories' }, { value: 'afterimage', label: 'Afterimages' }, { value: 'hearing', label: 'Place and frequency theory' }, { value: 'depth', label: 'Depth cues' }, { value: 'gestalt', label: 'Gestalt' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { sdt: 'Signal detection', weber: 'Weber’s law', threshold: 'The absolute threshold', afterimage: 'An afterimage', adapt: 'Which concept?', vision: 'Which cells or theory?', hearing: 'Which theory of pitch?', depth: 'Which depth cue?', gestalt: 'Which Gestalt principle?' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st); }
    });
  }
  /* the afterimage figure: the shape the story names, in its color on a white card; after the answer, its afterimage */
  function shapePath(sh, cx, cy, R){
    var i, a, d = '';
    if(sh === 'circle') return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(R) + '"/>';
    if(sh === 'square') return '<rect x="' + r1(cx - R * 0.85) + '" y="' + r1(cy - R * 0.85) + '" width="' + r1(R * 1.7) + '" height="' + r1(R * 1.7) + '" rx="4"/>';
    if(sh === 'diamond') return '<path d="M' + r1(cx) + ' ' + r1(cy - R) + ' L' + r1(cx + R) + ' ' + r1(cy) + ' L' + r1(cx) + ' ' + r1(cy + R) + ' L' + r1(cx - R) + ' ' + r1(cy) + ' Z"/>';
    if(sh === 'triangle') return '<path d="M' + r1(cx) + ' ' + r1(cy - R) + ' L' + r1(cx + R * 0.95) + ' ' + r1(cy + R * 0.75) + ' L' + r1(cx - R * 0.95) + ' ' + r1(cy + R * 0.75) + ' Z"/>';
    if(sh === 'cross') return '<path d="M' + r1(cx - R * 0.3) + ' ' + r1(cy - R) + ' h' + r1(R * 0.6) + ' v' + r1(R * 0.7) + ' h' + r1(R * 0.7) + ' v' + r1(R * 0.6) + ' h' + r1(-R * 0.7) + ' v' + r1(R * 0.7) + ' h' + r1(-R * 0.6) + ' v' + r1(-R * 0.7) + ' h' + r1(-R * 0.7) + ' v' + r1(-R * 0.6) + ' h' + r1(R * 0.7) + ' Z"/>';
    if(sh === 'arrow') return '<path d="M' + r1(cx - R) + ' ' + r1(cy - R * 0.28) + ' h' + r1(R * 1.1) + ' v' + r1(-R * 0.45) + ' L' + r1(cx + R) + ' ' + r1(cy) + ' L' + r1(cx + R * 0.1) + ' ' + r1(cy + R * 0.73) + ' v' + r1(-R * 0.45) + ' h' + r1(-R * 1.1) + ' Z"/>';
    if(sh === 'heart') return '<path d="M' + r1(cx) + ' ' + r1(cy + R * 0.9) + ' C' + r1(cx - R * 1.4) + ' ' + r1(cy - R * 0.1) + ' ' + r1(cx - R * 0.7) + ' ' + r1(cy - R * 1.1) + ' ' + r1(cx) + ' ' + r1(cy - R * 0.4) + ' C' + r1(cx + R * 0.7) + ' ' + r1(cy - R * 1.1) + ' ' + r1(cx + R * 1.4) + ' ' + r1(cy - R * 0.1) + ' ' + r1(cx) + ' ' + r1(cy + R * 0.9) + ' Z"/>';
    if(sh === 'star'){ for(i = 0; i < 10; i++){ a = -Math.PI / 2 + i * Math.PI / 5; var rr = i % 2 ? R * 0.45 : R; d += (i ? 'L' : 'M') + r1(cx + rr * Math.cos(a)) + ' ' + r1(cy + rr * Math.sin(a)); } return '<path d="' + d + 'Z"/>'; }
    return '<text x="' + r1(cx) + '" y="' + r1(cy + R * 0.7) + '" text-anchor="middle" font-size="' + r1(R * 2) + '" font-weight="900">A</text>';
  }
  function afterFig(W, H, col, shape, shown, fs){
    var g = [], cw = shown ? Math.min((W - 40) / 2, H * 1.2) : Math.min(W - 20, H * 1.3), ch = Math.min(H - fs * 3, cw * 0.72), y = (H - ch) / 2 + fs * 0.6, R = Math.min(cw, ch) * 0.32;
    var x1 = shown ? (W - 2 * cw - 30) / 2 : (W - cw) / 2, x2 = x1 + cw + 30;
    g.push('<rect class="af-white" x="' + r1(x1) + '" y="' + r1(y) + '" width="' + r1(cw) + '" height="' + r1(ch) + '" rx="8"/>');
    g.push('<g style="fill:' + X.HEX[col] + '">' + shapePath(shape, x1 + cw / 2, y + ch / 2, R) + '</g>');
    g.push('<text class="af-t" x="' + r1(x1 + cw / 2) + '" y="' + r1(y - 8) + '" text-anchor="middle" font-size="' + fs + '">Stare at this</text>');
    if(shown){
      g.push('<rect class="af-white" x="' + r1(x2) + '" y="' + r1(y) + '" width="' + r1(cw) + '" height="' + r1(ch) + '" rx="8"/>');
      var opp = X.AFTER[col];
      g.push('<g class="af-ghost" style="fill:' + (opp === 'white' ? '#FFFFFF' : X.HEX[opp]) + ';opacity:' + (opp === 'white' ? 1 : 0.55) + '">' + (opp === 'white' ? '<rect x="' + r1(x2 + 6) + '" y="' + r1(y + 6) + '" width="' + r1(cw - 12) + '" height="' + r1(ch - 12) + '" rx="6" style="fill:#D9DDE2"/>' : '') + shapePath(shape, x2 + cw / 2, y + ch / 2, R) + '</g>');
      g.push('<text class="af-t" x="' + r1(x2 + cw / 2) + '" y="' + r1(y - 8) + '" text-anchor="middle" font-size="' + fs + '">Afterimage on white</text>');
    }
    g.push('<rect class="af-frame" x="' + r1(x1) + '" y="' + r1(y) + '" width="' + r1(cw) + '" height="' + r1(ch) + '" rx="8"/>');
    return g.join('');
  }
  function figure(el, p, st){
    st = st || {};
    var g = p.figure; if(!g){ el.innerHTML = ''; return; }
    var phone = (window.innerWidth || 1280) <= 640, W = phone ? 340 : 600, H = phone ? 240 : 300, fs = phone ? 12 : 13, out = '', label = '';
    if(g.kind === 'sdtgrid'){
      var cw = (W - 110) / 2, rh = (H - 40) / 2, cells = [[['hit', 'Hits', g.hits], ['miss', 'Misses', g.misses]], [['fa', 'False alarms', g.fas], ['cr', 'Correct rejections', g.crs]]];
      out += '<text class="sd-gh" x="' + r1(110 + cw / 2) + '" y="20" text-anchor="middle" font-size="' + fs + '">Said yes</text><text class="sd-gh" x="' + r1(110 + cw * 1.5) + '" y="20" text-anchor="middle" font-size="' + fs + '">Said no</text>';
      cells.forEach(function(row, ri){ out += '<text class="sd-gh" x="6" y="' + r1(40 + ri * rh + rh / 2 + 4) + '" font-size="' + fs + '">' + (ri ? 'No signal' : 'Signal') + '</text>'; row.forEach(function(c, ci){ var x = 110 + ci * cw, y = 34 + ri * rh; out += '<rect class="sd-cell is-' + c[0] + '" x="' + r1(x + 3) + '" y="' + r1(y + 3) + '" width="' + r1(cw - 6) + '" height="' + r1(rh - 6) + '" rx="10"/><text class="sd-cell-t" x="' + r1(x + cw / 2) + '" y="' + r1(y + rh / 2 - 4) + '" text-anchor="middle" font-size="' + fs + '">' + (phone && c[0] === 'cr' ? 'Correct rej.' : c[1]) + '</text><text class="sd-cell-v" x="' + r1(x + cw / 2) + '" y="' + r1(y + rh / 2 + 18) + '" text-anchor="middle" font-size="' + (fs * 1.3) + '">' + c[2] + '</text>'; }); });
      label = 'Outcome table (invented): ' + g.hits + ' hits, ' + g.misses + ' misses, ' + g.fas + ' false alarms, ' + g.crs + ' correct rejections.';
    } else if(g.kind === 'weber'){
      out = weberArt(4, 4, W - 8, H - 8, { I: g.I, add: st.notice ? g.add : 0, k: X.WEBER[g.sense].k, fs: fs, graph: false }).svg;
      label = 'Two patches: the starting stimulus ' + g.I + (st.notice ? ' and the comparison ' + (g.I + g.add) : '') + '.';
    } else if(g.kind === 'psycho'){
      out = psychoArt(4, 4, W - 8, H - 8, { levels: g.levels, pct: g.pct, unit: g.unit, T: st.thresh ? (g.T != null ? g.T : g.levels[3]) : null, fs: fs });
      label = 'Detection curve (invented data): ' + g.levels.map(function(v, i){ return v + ' ' + g.unit + ', ' + g.pct[i] + '%'; }).join('; ') + '.';
    } else if(g.kind === 'after'){
      out = afterFig(W, H, g.color, g.shape || 'square', !!st.color, fs);
      label = 'A ' + g.color + ' ' + (g.shape || 'square') + ' on a white card' + (st.color ? ', and its afterimage on white: ' + (g.color === 'black' ? 'light' : X.AFTER[g.color]) + '.' : '.');
    } else if(g.kind === 'depth'){
      out = depthArt(4, 4, W - 8, H - 8, g.cue, !!st.cue, fs);
      label = 'A scene showing a depth cue' + (st.cue ? ': ' + X.DEPTH[g.cue].name + '.' : '.');
    } else if(g.kind === 'gestalt'){
      out = gestaltArt(4, 4, W - 8, H - 8, g.law, !!st.law, fs);
      label = 'A figure' + (st.law ? ' showing ' + X.GESTALT[g.law].name.toLowerCase() + '.' : '.');
    }
    el.innerHTML = '<figure class="cd-fig sn-qfig"><svg class="sn-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + out + '</svg></figure>';
  }
})();
