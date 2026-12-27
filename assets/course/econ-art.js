/* The drawn town of the economics tools (AP® Macroeconomics and Microeconomics): people, buildings, ships and
   landscape as SVG strings, so every economics tool shares one good set of pictures (docs/econ-art.md).
   Each function takes stage pixels and returns markup; nothing here reads the page, so a tool can call it in any frame.
   Colors live in econ-art.css (light and dark). `cls` goes on the outer group: the tools' own state classes and the
   sweeps' counts keep working. A person drawn with o.state keeps the group's fill as the shirt, for tools where the
   color of a person means something (hired, idle, with a shot). */
(function(root){
  'use strict';
  var HERE = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  function f(v){ return String(Math.round(v * 10) / 10); }
  function g(cls, s){ return '<g class="ea' + (cls ? ' ' + cls : '') + '">' + s + '</g>'; }
  function R(c, x, y, w, h, r){ return w > 0 && h > 0 ? '<rect class="' + c + '" x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '"' + (r ? ' rx="' + f(r) + '"' : '') + '/>' : ''; }
  function P(c, d){ return '<path class="' + c + '" d="' + d + '"/>'; }
  function C(c, x, y, r){ return '<circle class="' + c + '" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '"/>'; }
  function hash(i){ return ((i * 2654435761) >>> 0) % 997; }

  /* the same person as one of the rendered people (assets/course/people/, scripts/people/). A state person wears the white
     shirt picture with the group's fill multiplied through the shirt's own mask, so the folds stay and the color still
     carries the state; a hat or an apron is drawn on. */
  var FOLK = ['adult-cA', 'female2-cG', 'adult3-cE', 'female-cF', 'adult2-cC', 'adultold-cE', 'female2-cF', 'adult3-cD', 'femaleold-cH', 'adult-cB', 'female-cH', 'adult2-cJ'],
    STATE = ['adult-cW', 'female2-cX', 'adult2-cW', 'female-cX'], CREW = ['adult-cP', 'adult3-cP'], KITCHEN = ['adult-cW', 'female2-cX', 'adult2-cW', 'female-cX'];
  function real(x, y, h, i, o){
    var list = o.state ? STATE : o.hat === 'hard' ? CREW : o.hat === 'baker' ? KITCHEN : FOLK, who = list[i % list.length], H = h * 1.02, w = H * 0.4, u = h / 100, s = root.LevlFx.art.person(x, y, h, 0, { who: who, exact: 1, noShade: o.noshadow });
    if(o.state) s = '<g style="isolation:isolate">' + s + '<rect class="ea-shs" style="mix-blend-mode:multiply" mask="url(#ea-m-' + who.split('-')[0] + ')" x="' + f(x - w / 2) + '" y="' + f(y - H) + '" width="' + f(w) + '" height="' + f(H) + '"/></g>';
    if(o.apron) s += P('ea-apron', 'M' + f(x - 7.5 * u) + ' ' + f(y - 76 * u) + 'h' + f(15 * u) + 'l' + f(4.5 * u) + ' ' + f(38 * u) + 'q' + f(-12 * u) + ' ' + f(4 * u) + ' ' + f(-24 * u) + ' 0z');
    if(o.hat) s += hat(o.hat, x, y - 93 * u, 7 * u);
    return g(o.cls, s);
  }

  /* feet at (x, y), h tall. i picks skin, hair and clothes. o: cls, state (shirt takes the group's fill), hat 'baker'
     or 'hard', apron, bag, face (dir -1 left, 1 right) */
  function person(x, y, h, i, o){
    o = o || {}; i = Math.abs(i || 0);
    if(h >= 20 && root.LevlFx && root.LevlFx.art && root.LevlFx.art.person) return real(x, y, h, i, o);
    var k = hash(i + 3), sk = 'ea-sk' + [0, 2, 1, 3, 4][i % 5], hr = 'ea-hr' + [0, 1, 0, 2, 0, 3, 1][k % 7], sh = o.state ? 'ea-shs' : 'ea-sh' + (o.shirt != null ? o.shirt : (i * 3 + 1) % 7), tr = 'ea-tr' + (i % 3), long = k % 3 === 1;
    var u = h / 100, s = '', hy = y - 86 * u, r = 12.5 * u;
    if(h < 20){
      s += P(tr, 'M' + f(x - 13 * u) + ' ' + f(y) + 'v' + f(-46 * u) + 'h' + f(26 * u) + 'v' + f(46 * u) + 'h' + f(-10 * u) + 'v' + f(-30 * u) + 'h' + f(-6 * u) + 'v' + f(30 * u) + 'z');
      s += P(sh, 'M' + f(x - 18 * u) + ' ' + f(y - 40 * u) + 'v' + f(-20 * u) + 'q0 ' + f(-13 * u) + ' ' + f(18 * u) + ' ' + f(-13 * u) + 't' + f(18 * u) + ' ' + f(13 * u) + 'v' + f(20 * u) + 'z');
      s += C(sk, x, hy, r * 1.12) + (o.hat ? hat(o.hat, x, hy, r * 1.12) : P(hr, 'M' + f(x - r * 1.18) + ' ' + f(hy) + 'a' + f(r * 1.18) + ' ' + f(r * 1.18) + ' 0 0 1 ' + f(r * 2.36) + ' 0q' + f(-r * 1.1) + ' ' + f(-r * 0.7) + ' ' + f(-r * 2.36) + ' 0z'));
      return g(o.cls, s);
    }
    if(!o.noshadow) s += '<ellipse class="ea-shadow" cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(20 * u) + '" ry="' + f(3.6 * u) + '"/>';
    if(long && !o.hat) s += P(hr, 'M' + f(x - r * 1.16) + ' ' + f(hy) + 'v' + f(r * 1.75) + 'q' + f(r * 1.16) + ' ' + f(r * 0.7) + ' ' + f(r * 2.32) + ' 0v' + f(-r * 1.75) + 'z');
    // legs and shoes
    s += P(tr, 'M' + f(x - 12.5 * u) + ' ' + f(y - 3 * u) + 'L' + f(x - 13 * u) + ' ' + f(y - 45 * u) + 'h' + f(26 * u) + 'L' + f(x + 12.5 * u) + ' ' + f(y - 3 * u) + 'h' + f(-9.5 * u) + 'l' + f(-3 * u) + ' ' + f(-30 * u) + 'l' + f(-3 * u) + ' ' + f(30 * u) + 'z');
    s += P('ea-shoe', 'M' + f(x - 15 * u) + ' ' + f(y) + 'q0 ' + f(-5 * u) + ' ' + f(5 * u) + ' ' + f(-5 * u) + 'h' + f(7 * u) + 'v' + f(5 * u) + 'zM' + f(x + 15 * u) + ' ' + f(y) + 'q0 ' + f(-5 * u) + ' ' + f(-5 * u) + ' ' + f(-5 * u) + 'h' + f(-7 * u) + 'v' + f(5 * u) + 'z');
    // arms (behind the body), hands
    var ax = 18 * u;
    if(o.state) s += P(sh, 'M' + f(x - 14 * u) + ' ' + f(y - 72 * u) + 'q' + f(-5 * u) + ' ' + f(2 * u) + ' ' + f(-6 * u) + ' ' + f(9 * u) + 'l' + f(-5 * u) + ' ' + f(18 * u) + 'l' + f(7 * u) + ' ' + f(2 * u) + 'l' + f(6 * u) + ' ' + f(-20 * u) + 'zM' + f(x + 14 * u) + ' ' + f(y - 72 * u) + 'q' + f(5 * u) + ' ' + f(2 * u) + ' ' + f(6 * u) + ' ' + f(9 * u) + 'l' + f(5 * u) + ' ' + f(18 * u) + 'l' + f(-7 * u) + ' ' + f(2 * u) + 'l' + f(-6 * u) + ' ' + f(-20 * u) + 'z') + C(sk, x - ax * 1.22, y - 41 * u, 4 * u) + C(sk, x + ax * 1.22, y - 41 * u, 4 * u);
    else if(o.up){ s += '<path class="' + sh + ' ea-arm" style="stroke-width:' + f(7.6 * u) + 'px" d="M' + f(x - ax * 0.85) + ' ' + f(y - 66 * u) + 'L' + f(x - ax * 1.25) + ' ' + f(y - 46 * u) + 'M' + f(x + ax * 0.85) + ' ' + f(y - 66 * u) + 'L' + f(x + ax * 1.5) + ' ' + f(y - 84 * u) + '"/>' + C(sk, x - ax * 1.27, y - 42 * u, 4 * u) + C(sk, x + ax * 1.6, y - 88 * u, 4 * u); }
    else s += '<path class="' + sh + ' ea-arm" style="stroke-width:' + f(7.6 * u) + 'px" d="M' + f(x - ax * 0.85) + ' ' + f(y - 66 * u) + 'L' + f(x - ax * 1.2) + ' ' + f(y - 46 * u) + 'M' + f(x + ax * 0.85) + ' ' + f(y - 66 * u) + 'L' + f(x + ax * 1.2) + ' ' + f(y - 46 * u) + '"/>' + C(sk, x - ax * 1.22, y - 42.5 * u, 4 * u) + C(sk, x + ax * 1.22, y - 42.5 * u, 4 * u);
    // neck, body, a soft shade down one side
    s += R(sk, x - 4.4 * u, y - 78 * u, 8.8 * u, 9 * u);
    s += P(sh, 'M' + f(x - 15.5 * u) + ' ' + f(y - 40 * u) + 'L' + f(x - 17.5 * u) + ' ' + f(y - 63 * u) + 'Q' + f(x - 16.5 * u) + ' ' + f(y - 72.5 * u) + ' ' + f(x - 6 * u) + ' ' + f(y - 73.5 * u) + 'q' + f(6 * u) + ' ' + f(4.5 * u) + ' ' + f(12 * u) + ' 0Q' + f(x + 16.5 * u) + ' ' + f(y - 72.5 * u) + ' ' + f(x + 17.5 * u) + ' ' + f(y - 63 * u) + 'L' + f(x + 15.5 * u) + ' ' + f(y - 40 * u) + 'z');
    s += P('ea-shade', 'M' + f(x + 5 * u) + ' ' + f(y - 40 * u) + 'V' + f(y - 72 * u) + 'Q' + f(x + 16.5 * u) + ' ' + f(y - 72 * u) + ' ' + f(x + 17.5 * u) + ' ' + f(y - 63 * u) + 'L' + f(x + 15.5 * u) + ' ' + f(y - 40 * u) + 'z');
    if(o.apron) s += P('ea-apron', 'M' + f(x - 9 * u) + ' ' + f(y - 66 * u) + 'h' + f(18 * u) + 'l' + f(3.5 * u) + ' ' + f(40 * u) + 'h' + f(-25 * u) + 'z');
    // head, hair, face
    s += C(sk, x, hy, r);
    if(o.hat) s += hat(o.hat, x, hy, r);
    else s += P(hr, 'M' + f(x - r * 1.1) + ' ' + f(hy + r * 0.12) + 'C' + f(x - r * 1.35) + ' ' + f(hy - r * 1.55) + ' ' + f(x + r * 1.35) + ' ' + f(hy - r * 1.55) + ' ' + f(x + r * 1.1) + ' ' + f(hy + r * 0.12) + 'Q' + f(x + r * 0.75) + ' ' + f(hy - r * 0.55) + ' ' + f(x + (long ? 0 : r * 0.1)) + ' ' + f(hy - r * 0.55) + 'Q' + f(x - r * 0.8) + ' ' + f(hy - r * 0.5) + ' ' + f(x - r * 1.1) + ' ' + f(hy + r * 0.12) + 'z');
    if(h >= 40){ s += C('ea-eye', x - r * 0.36, hy + r * 0.12, r * 0.11) + C('ea-eye', x + r * 0.36, hy + r * 0.12, r * 0.11) + '<path class="ea-mouth" style="stroke-width:' + f(Math.max(0.8, r * 0.11)) + 'px" d="M' + f(x - r * 0.3) + ' ' + f(hy + r * 0.48) + 'q' + f(r * 0.3) + ' ' + f((o.sad ? -0.2 : 0.24) * r) + ' ' + f(r * 0.6) + ' 0"/>'; }
    return g(o.cls, s);
  }
  function hat(kind, x, hy, r){
    if(kind === 'baker') return P('ea-white', 'M' + f(x - r * 0.95) + ' ' + f(hy - r * 0.35) + 'v' + f(-r * 0.75) + 'c' + f(-r * 0.9) + ' ' + f(-r * 0.2) + ' ' + f(-r * 0.4) + ' ' + f(-r * 1.4) + ' ' + f(r * 0.35) + ' ' + f(-r * 1.05) + 'q' + f(r * 0.6) + ' ' + f(-r * 0.75) + ' ' + f(r * 1.2) + ' 0c' + f(r * 0.75) + ' ' + f(-r * 0.35) + ' ' + f(r * 1.25) + ' ' + f(r * 0.85) + ' ' + f(r * 0.35) + ' ' + f(r * 1.05) + 'v' + f(r * 0.75) + 'z') + P('ea-crease', 'M' + f(x - r * 0.95) + ' ' + f(hy - r * 0.72) + 'h' + f(r * 1.9));
    return P('ea-hard', 'M' + f(x - r * 1.25) + ' ' + f(hy - r * 0.22) + 'h' + f(r * 2.5) + 'q0 ' + f(-r * 0.2) + ' ' + f(-r * 0.22) + ' ' + f(-r * 0.2) + 'a' + f(r * 1.03) + ' ' + f(r * 1.03) + ' 0 0 0 ' + f(-r * 2.06) + ' 0q' + f(-r * 0.22) + ' 0 ' + f(-r * 0.22) + ' ' + f(r * 0.2) + 'z');
  }

  function win(x, y, w, h, lit, cls){ return R('ea-win' + (lit ? ' is-lit' : '') + (cls ? ' ' + cls : ''), x, y, w, h, Math.min(1.5, w * 0.1)) + (w > 9 && h > 9 ? P('ea-sash', 'M' + f(x + w / 2) + ' ' + f(y) + 'v' + f(h) + 'M' + f(x) + ' ' + f(y + h * 0.45) + 'h' + f(w)) + R('ea-sill', x - 1.2, y + h, w + 2.4, Math.max(1.4, h * 0.07)) : ''); }
  function door(x, y1, w, h, cls){ var s = R('ea-frame', x - w * 0.09, y1 - h - w * 0.09, w * 1.18, h + w * 0.09, w * 0.06) + R('ea-door' + (cls ? ' ' + cls : ''), x, y1 - h, w, h, w * 0.05); if(w > 9) s += R('ea-dpane', x + w * 0.18, y1 - h * 0.88, w * 0.64, h * 0.36, w * 0.04) + R('ea-dpan', x + w * 0.18, y1 - h * 0.42, w * 0.64, h * 0.3, w * 0.04) + C('ea-knob', x + w * 0.85, y1 - h * 0.46, Math.max(0.9, w * 0.05)); return s; }
  // a striped awning with a scalloped edge; k picks its color
  function awning(x, y, w, d, k){
    var n = Math.max(4, Math.round(w / Math.max(7, d * 0.62))); if(n % 2 === 0) n++;
    var sw = w / n, inset = Math.min(d * 0.32, w * 0.06), a = '', b = '', tw = (w - 2 * inset) / n;
    for(var i = 0; i < n; i++){ var p = 'M' + f(x + inset + i * tw) + ' ' + f(y) + 'h' + f(tw) + 'L' + f(x + (i + 1) * sw) + ' ' + f(y + d * 0.78) + 'a' + f(sw / 2) + ' ' + f(d * 0.24) + ' 0 0 1 ' + f(-sw) + ' 0z'; if(i % 2) b += p; else a += p; }
    return P('ea-aw' + (k % 5), a) + P('ea-awb', b) + P('ea-awsh', 'M' + f(x + inset) + ' ' + f(y) + 'h' + f(w - 2 * inset) + 'l' + f(inset * 0.3) + ' ' + f(d * 0.2) + 'h' + f(-(w - 1.4 * inset)) + 'z');
  }
  /* a shop: feet of the building at y1. o: cls, k (wall and awning colors), goods (draw bread or boxes in the window),
     door false, plain true (no window: the tool draws in it), awn = awning height share */
  function shop(x, y1, w, h, o){
    o = o || {}; var k = o.k || 0, y = y1 - h, s = '', par = Math.max(2, h * 0.07), ay = y + h * (o.at || 0.24), ad = h * (o.awn || 0.17);
    s += R('ea-wl' + (k % 5), x, y, w, h) + R('ea-shade', x + w * 0.86, y, w * 0.14, h) + R('ea-corn', x - 1.5, y - 1, w + 3, par, 1) + R('ea-base', x, y1 - Math.max(2, h * 0.06), w, Math.max(2, h * 0.06));
    if(!o.plain){
      var hasD = o.door !== false && w > 26, dw = hasD ? Math.min(w * 0.26, h * 0.32) : 0, wx = x + w * 0.09, ww = w * 0.82 - (hasD ? dw + w * 0.07 : 0), wy = ay + ad * 0.7, wh = y1 - h * 0.12 - wy;
      s += R('ea-frame', wx - 1.4, wy - 1.4, ww + 2.8, wh + 2.8, 1) + R('ea-glass', wx, wy, ww, wh) + P('ea-glint', 'M' + f(wx + ww * 0.12) + ' ' + f(wy + wh) + 'l' + f(ww * 0.2) + ' ' + f(-wh) + 'h' + f(ww * 0.13) + 'l' + f(-ww * 0.2) + ' ' + f(wh) + 'z');
      if(hasD) s += door(x + w * 0.91 - dw, y1, dw, Math.min(h * 0.58, y1 - ay - ad * 0.6), 'is-' + (k % 3));
    }
    s += awning(x - w * 0.03, ay, w * 1.06, ad, k);
    return g(o.cls, s);
  }
  /* a market stall: counter, posts and awning, open inside (the tool draws the goods at counterY) */
  function stall(x, y1, w, h, o){
    o = o || {}; var y = y1 - h, ch = h * (o.counter || 0.42), s = '', pw = Math.max(2, w * 0.03);
    s += R('ea-stallin', x + pw, y + h * 0.14, w - 2 * pw, h * 0.86 - ch * 0.4) + R('ea-post', x, y + h * 0.1, pw, h * 0.9) + R('ea-post', x + w - pw, y + h * 0.1, pw, h * 0.9);
    s += R('ea-plank', x + pw * 0.5, y1 - ch, w - pw, ch); var n = Math.max(3, Math.round(w / 16)), d = '';
    for(var i = 1; i < n; i++) d += 'M' + f(x + i * w / n) + ' ' + f(y1 - ch + 2) + 'V' + f(y1);
    s += P('ea-plankl', d) + R('ea-top', x - w * 0.025, y1 - ch - Math.max(3, h * 0.05), w * 1.05, Math.max(3, h * 0.06), 1.5);
    s += awning(x - w * 0.06, y, w * 1.12, h * (o.awn || 0.2), o.k || 0);
    return g(o.cls, s);
  }
  /* a stone building with columns: a bank, a central bank, a treasury. o: cls, dome, n columns, tint 'v'|'l'|'' */
  function bank(x, y1, w, h, o){
    o = o || {}; var n = o.n || (w > 150 ? 6 : 4), st = h * 0.07, top = y1 - h * 0.7, s = '', t = o.tint ? ' is-' + o.tint : '', bh = y1 - st - top, ent = h * 0.075;
    s += R('ea-stone' + t, x, top, w, bh) + R('ea-stoned' + t, x + w * 0.06, top + ent * 1.6, w * 0.88, bh - ent * 1.6);
    if(w > 34) s += door(x + w / 2 - w * 0.055, y1 - st, w * 0.11, bh * 0.62, 'is-1');
    var cw = w * 0.42 / n, gap = (w * 0.94 - n * cw) / (n - 1), cy = top + ent * 1.5, cb = y1 - st;
    for(var i = 0; i < n; i++){ var cx = x + w * 0.03 + i * (cw + gap); s += R('ea-col' + t, cx, cy, cw, cb - cy) + R('ea-colsh', cx + cw * 0.62, cy, cw * 0.38, cb - cy) + R('ea-cap' + t, cx - cw * 0.16, cy - 0.5, cw * 1.32, Math.max(1.4, h * 0.03)) + R('ea-cap' + t, cx - cw * 0.16, cb - Math.max(1.4, h * 0.03), cw * 1.32, Math.max(1.4, h * 0.03)); }
    s += R('ea-cap' + t, x - w * 0.015, top, w * 1.03, ent * 1.4);
    if(o.dome){ var dx = x + w / 2, dr = w * 0.2, dy = top - h * 0.03; s += R('ea-stone' + t, dx - dr * 1.05, dy - h * 0.05, dr * 2.1, h * 0.09) + P('ea-dome', 'M' + f(dx - dr) + ' ' + f(dy - h * 0.05) + 'C' + f(dx - dr) + ' ' + f(dy - h * 0.28) + ' ' + f(dx + dr) + ' ' + f(dy - h * 0.28) + ' ' + f(dx + dr) + ' ' + f(dy - h * 0.05) + 'z') + R('ea-cap', dx - 0.8, y1 - h * 1.02, 1.6, h * 0.09); }
    else s += P('ea-ped' + t, 'M' + f(x - w * 0.035) + ' ' + f(top) + 'L' + f(x + w / 2) + ' ' + f(y1 - h) + 'L' + f(x + w * 1.035) + ' ' + f(top) + 'z') + P('ea-pedin' + t, 'M' + f(x + w * 0.09) + ' ' + f(top - h * 0.035) + 'L' + f(x + w / 2) + ' ' + f(y1 - h * 0.945) + 'L' + f(x + w * 0.91) + ' ' + f(top - h * 0.035) + 'z') + (w > 44 ? C('ea-seal', x + w / 2, top - h * 0.1, Math.min(h * 0.055, w * 0.05)) : '');
    s += R('ea-step' + t, x - w * 0.025, y1 - st, w * 1.05, st / 2) + R('ea-step2' + t, x - w * 0.05, y1 - st / 2, w * 1.1, st / 2);
    return g(o.cls, s);
  }
  /* a brick factory with a sawtooth glass roof. o: cls, stacks [[at, height share]], rows/cols/lit windows, bare (no windows) */
  function factory(x, y1, w, h, o){
    o = o || {}; var saw = h * 0.22, y = y1 - h + saw, n = o.teeth || 3, tw = w / n, s = '', i;
    (o.stacks || []).forEach(function(q){ var cw = Math.max(4, w * 0.075), ch = h * q[1], cx = x + w * q[0]; s += P('ea-chim', 'M' + f(cx) + ' ' + f(y + 2) + 'l' + f(cw * 0.12) + ' ' + f(-ch) + 'h' + f(cw * 0.76) + 'l' + f(cw * 0.12) + ' ' + f(ch) + 'z') + R('ea-chimb', cx + cw * 0.04, y - ch + ch * 0.1, cw * 0.92, Math.max(2, ch * 0.07)) + R('ea-chimb', cx + cw * 0.02, y - ch - 0.5, cw * 0.96, Math.max(1.6, ch * 0.045));
      if(FX() && o.smoke) for(var z = 0; z < 4; z++) s += '<circle class="fx-rise ea-smoke" style="--fx-d:4s;--fx-l:-' + z + 's;--fx-x:' + f(-ch * 0.7 - 10) + 'px;--fx-o:.6" cx="' + f(cx + cw * 0.5 + z * cw * 0.25) + '" cy="' + f(y - ch - cw * 0.4) + '" r="' + f(cw * (0.42 + 0.14 * (z % 3))) + '"/>'; });
    for(i = 0; i < n; i++){ var tx = x + i * tw; s += P('ea-saw', 'M' + f(tx) + ' ' + f(y + 1) + 'V' + f(y - saw) + 'L' + f(tx + tw) + ' ' + f(y + 1) + 'z') + P('ea-sawg', 'M' + f(tx + tw * 0.03) + ' ' + f(y - saw * 0.12) + 'v' + f(-saw * 0.7) + 'l' + f(tw * 0.07) + ' ' + f(saw * 0.07) + 'v' + f(saw * 0.63) + 'z'); }
    s += '<rect class="ea-brick" x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(y1 - y) + '"/><rect fill="url(#ea-bricks)" x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(y1 - y) + '"/>' + R('ea-shade', x + w * 0.9, y, w * 0.1, y1 - y) + R('ea-corn', x - 1.5, y - 1, w + 3, Math.max(2, h * 0.03)) + R('ea-base', x, y1 - Math.max(2, h * 0.05), w, Math.max(2, h * 0.05));
    if(o.cols){ var ww = w / o.cols, rh = (y1 - y) * (o.part || 0.86) / o.rows, c = 0; for(var r = 0; r < o.rows; r++) for(var q = 0; q < o.cols; q++) s += win(x + q * ww + ww * 0.22, y + rh * (r + 0.24), ww * 0.56, rh * 0.62, c++ < o.lit, o.wcls); }
    return g(o.cls, s);
  }
  /* an office block: a grid of windows, the first `lit` of them lit. k picks the wall */
  function office(x, y1, w, h, o){
    o = o || {}; var y = y1 - h, s = R('ea-of' + ((o.k || 0) % 4), x, y, w, h, 1) + R('ea-shade', x + w * 0.84, y, w * 0.16, h) + R('ea-corn', x - 1, y - 1, w + 2, Math.max(2, h * 0.035)), rows = o.rows, cols = o.cols, lit = o.lit || 0, n = 0;
    var wh = (h * 0.92 - (o.foot || 0)) / rows, ww = w * 0.9 / cols;
    for(var r = 0; r < rows; r++) for(var c = 0; c < cols; c++) s += R('ea-win' + (n++ < lit ? ' is-lit' : '') + (o.wcls ? ' ' + o.wcls : ''), x + w * 0.05 + c * ww + ww * 0.17, y + h * 0.06 + r * wh + wh * 0.12, ww * 0.66, Math.min(wh * 0.7, 13), 0.8);
    return g(o.cls, s);
  }
  /* a house: k picks wall and roof */
  function house(x, y1, w, h, o){
    o = o || {}; var k = o.k || 0, rh = o.roof || w * 0.45, y = y1 - h, s = '';
    s += R('ea-chim', x + w * 0.7, y - rh * 0.88, w * 0.11, rh * 0.7) + R('ea-hw' + (k % 5), x, y, w, h) + R('ea-shade', x + w * 0.82, y, w * 0.18, h);
    s += P('ea-rf' + (k % 4), 'M' + f(x - w * 0.09) + ' ' + f(y + 0.8) + 'L' + f(x + w / 2) + ' ' + f(y - rh) + 'L' + f(x + w * 1.09) + ' ' + f(y + 0.8) + 'z') + P('ea-rfl', 'M' + f(x - w * 0.09) + ' ' + f(y + 0.8) + 'L' + f(x + w / 2) + ' ' + f(y - rh) + 'l' + f(w * 0.06) + ' ' + f(rh * 0.1) + 'L' + f(x + w * 0.02) + ' ' + f(y + 0.8) + 'z');
    if(!o.bare){ if(w < 26) s += R('ea-win is-lit', x + w * 0.16, y1 - h * 0.72, w * 0.24, h * 0.3) + R('ea-door is-' + (k % 3), x + w * 0.54, y1 - h * 0.62, w * 0.26, h * 0.62);
      else { var dh = Math.min(h * 0.6, w * 0.62), dw = Math.min(w * 0.24, dh * 0.5); s += door(x + w * 0.5 - dw / 2, y1, dw, dh, 'is-' + (k % 3)) + win(x + w * 0.1, y1 - Math.min(h * 0.72, w * 0.72), w * 0.2, Math.min(h * 0.3, w * 0.26), true) + win(x + w * 0.7, y1 - Math.min(h * 0.72, w * 0.72), w * 0.2, Math.min(h * 0.3, w * 0.26), k % 2 === 0); } }
    return g(o.cls, s);
  }
  function tree(x, y1, h, k){ if(FX()) return g('', FX().tree(x, y1, h, (k || 0) % 3 === 2 ? 'pine' : 'oak', 1, Math.round(x) % 17)); var r = h * 0.24, s = P('ea-trunk', 'M' + f(x - h * 0.035) + ' ' + f(y1) + 'l' + f(h * 0.015) + ' ' + f(-h * 0.5) + 'h' + f(h * 0.04) + 'l' + f(h * 0.015) + ' ' + f(h * 0.5) + 'z');
    s += P('ea-leaf' + ((k || 0) % 3), 'M' + f(x - r * 1.35) + ' ' + f(y1 - h * 0.42) + 'a' + f(r * 0.72) + ' ' + f(r * 0.72) + ' 0 0 1 ' + f(-r * 0.05) + ' ' + f(-r * 1.25) + 'a' + f(r * 0.95) + ' ' + f(r * 0.95) + ' 0 0 1 ' + f(r * 1.4) + ' ' + f(-r * 0.92) + 'a' + f(r * 0.95) + ' ' + f(r * 0.95) + ' 0 0 1 ' + f(r * 1.4) + ' ' + f(r * 0.92) + 'a' + f(r * 0.72) + ' ' + f(r * 0.72) + ' 0 0 1 ' + f(-r * 0.05) + ' ' + f(r * 1.25) + 'z');
    s += P('ea-leafl', 'M' + f(x - r * 1.1) + ' ' + f(y1 - h * 0.42 - r * 1.1) + 'a' + f(r * 0.95) + ' ' + f(r * 0.95) + ' 0 0 1 ' + f(r * 1.2) + ' ' + f(-r * 0.85) + 'a' + f(r * 1.1) + ' ' + f(r * 1.1) + ' 0 0 0 ' + f(-r * 1.2) + ' ' + f(r * 0.85) + 'z');
    return g('', s); }
  function FX(){ return root.LevlFx && root.LevlFx.art; }
  function cloud(x, y, r){ if(FX()) return FX().cloud(x - 3 * r, y, 5.8 * r, { i: Math.round(x) % 4, op: 0.92 }); return P('ea-cloud', 'M' + f(x - 3 * r) + ' ' + f(y) + 'a' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(1.2 * r) + ' ' + f(-r) + 'a' + f(1.5 * r) + ' ' + f(1.5 * r) + ' 0 0 1 ' + f(2.7 * r) + ' ' + f(-0.3 * r) + 'a' + f(r * 1.1) + ' ' + f(r * 1.1) + ' 0 0 1 ' + f(1.7 * r) + ' ' + f(1.3 * r) + 'z'); }
  function sun(x, y, r){ if(FX()) return FX().sun(x, y, r, { glow: 2.6 }); return C('ea-halo', x, y, r * 2.1) + C('ea-sun', x, y, r); }
  /* rolling land from x0 to x1 standing on yb: a far and a near line of hills, h tall, with a few far trees */
  function hills(x0, x1, yb, h){
    var W = x1 - x0, s = P('ea-hill2', 'M' + f(x0) + ' ' + f(yb) + 'V' + f(yb - h * 0.62) + 'C' + f(x0 + W * 0.16) + ' ' + f(yb - h * 1.12) + ' ' + f(x0 + W * 0.3) + ' ' + f(yb - h * 0.95) + ' ' + f(x0 + W * 0.46) + ' ' + f(yb - h * 0.6) + 'S' + f(x0 + W * 0.82) + ' ' + f(yb - h * 1.1) + ' ' + f(x1) + ' ' + f(yb - h * 0.7) + 'V' + f(yb) + 'z');
    return s + P('ea-hill1', 'M' + f(x0) + ' ' + f(yb) + 'V' + f(yb - h * 0.34) + 'C' + f(x0 + W * 0.2) + ' ' + f(yb - h * 0.2) + ' ' + f(x0 + W * 0.34) + ' ' + f(yb - h * 0.62) + ' ' + f(x0 + W * 0.58) + ' ' + f(yb - h * 0.42) + 'S' + f(x0 + W * 0.9) + ' ' + f(yb - h * 0.3) + ' ' + f(x1) + ' ' + f(yb - h * 0.44) + 'V' + f(yb) + 'z');
  }
  /* a cargo ship on the waterline yw, dir 1 sails right: hull, bridge and funnel at the stern. Crates are the tool's. */
  function ship(x0, x1, yw, hh, dir, cls){
    var bow = dir > 0 ? x1 : x0, st = dir > 0 ? x0 : x1, L = x1 - x0, s = '', yd = yw - hh, bw = L * 0.13, bx = dir > 0 ? st + L * 0.015 : st - L * 0.015 - bw, bh = Math.max(12, hh * 1.25);
    s += R('ea-white', bx, yd - bh, bw, bh + 1, 1) + R('ea-win', bx + bw * 0.12, yd - bh * 0.86, bw * 0.76, bh * 0.2) + R('ea-win', bx + bw * 0.12, yd - bh * 0.5, bw * 0.76, bh * 0.14) + R('ea-funnel', bx + bw * 0.3, yd - bh * 1.38, bw * 0.4, bh * 0.4, 1);
    s += P('ea-hull', 'M' + f(st) + ' ' + f(yd) + 'L' + f(bow + dir * hh * 0.95) + ' ' + f(yd - hh * 0.16) + 'Q' + f(bow + dir * hh * 0.35) + ' ' + f(yw - hh * 0.35) + ' ' + f(bow - dir * hh * 0.1) + ' ' + f(yw) + 'L' + f(st + dir * hh * 0.28) + ' ' + f(yw) + 'z');
    s += P('ea-keel', 'M' + f(st + dir * hh * 0.19) + ' ' + f(yw - hh * 0.32) + 'L' + f(bow + dir * hh * 0.24) + ' ' + f(yw - hh * 0.32) + 'Q' + f(bow) + ' ' + f(yw - hh * 0.1) + ' ' + f(bow - dir * hh * 0.1) + ' ' + f(yw) + 'L' + f(st + dir * hh * 0.28) + ' ' + f(yw) + 'z') + P('ea-foam', 'M' + f(x0 - hh * 0.3) + ' ' + f(yw) + 'q' + f(L * 0.06) + ' ' + f(-hh * 0.14) + ' ' + f(L * 0.13) + ' 0t' + f(L * 0.13) + ' 0t' + f(L * 0.13) + ' 0t' + f(L * 0.13) + ' 0t' + f(L * 0.13) + ' 0t' + f(L * 0.13) + ' 0t' + f(L * 0.13) + ' 0t' + f(L * 0.13) + ' 0');
    return g(cls, '<g class="fx-bob" style="--fx-x:2.5px;--fx-d:4.5s">' + s + '</g>');
  }
  function waves(x0, x1, y0, y1){ var d = '', W = x1 - x0, i = 0; for(var y = y0 + 12; y < y1 - 3; y += 15, i++) for(var x = x0 + 14 + (i * 53) % 70; x < x1 - 34; x += 92) d += 'M' + f(x) + ' ' + f(y) + 'q6 -4 12 0t12 0'; return P('ea-wave fx-drift', d); }
  function crate(cls, x, y, w, h){ return R(cls, x, y, w, h, 1) + (w > 7 ? P('ea-crl', 'M' + f(x + w * 0.33) + ' ' + f(y + 1) + 'v' + f(h - 2) + 'M' + f(x + w * 0.67) + ' ' + f(y + 1) + 'v' + f(h - 2)) : ''); }
  function sack(cls, x, y, w, h){ return P(cls, 'M' + f(x + w * 0.3) + ' ' + f(y) + 'q' + f(w * 0.2) + ' ' + f(h * 0.14) + ' ' + f(w * 0.4) + ' 0q' + f(-w * 0.06) + ' ' + f(h * 0.18) + ' ' + f(w * 0.12) + ' ' + f(h * 0.28) + 'Q' + f(x + w * 1.08) + ' ' + f(y + h) + ' ' + f(x + w * 0.8) + ' ' + f(y + h) + 'H' + f(x + w * 0.2) + 'Q' + f(x - w * 0.08) + ' ' + f(y + h) + ' ' + f(x + w * 0.18) + ' ' + f(y + h * 0.28) + 'q' + f(w * 0.18) + ' ' + f(-h * 0.1) + ' ' + f(w * 0.12) + ' ' + f(-h * 0.28) + 'z') + P('ea-tie', 'M' + f(x + w * 0.27) + ' ' + f(y + h * 0.2) + 'h' + f(w * 0.46)); }
  function car(x, y, w, k){ var h = w * 0.3; return P('ea-car' + (k % 4), 'M' + f(x) + ' ' + f(y) + 'v' + f(-h * 0.75) + 'q' + f(w * 0.02) + ' ' + f(-h * 0.25) + ' ' + f(w * 0.12) + ' ' + f(-h * 0.3) + 'l' + f(w * 0.12) + ' ' + f(-h * 0.62) + 'q' + f(w * 0.03) + ' ' + f(-h * 0.13) + ' ' + f(w * 0.1) + ' ' + f(-h * 0.13) + 'h' + f(w * 0.26) + 'q' + f(w * 0.06) + ' 0 ' + f(w * 0.1) + ' ' + f(h * 0.13) + 'l' + f(w * 0.13) + ' ' + f(h * 0.62) + 'q' + f(w * 0.15) + ' ' + f(h * 0.06) + ' ' + f(w * 0.17) + ' ' + f(h * 0.35) + 'V' + f(y) + 'z') + P('ea-carw', 'M' + f(x + w * 0.2) + ' ' + f(y - h * 1.05) + 'l' + f(w * 0.09) + ' ' + f(-h * 0.52) + 'h' + f(w * 0.14) + 'v' + f(h * 0.52) + 'zM' + f(x + w * 0.47) + ' ' + f(y - h * 1.05) + 'v' + f(-h * 0.52) + 'h' + f(w * 0.15) + 'l' + f(w * 0.11) + ' ' + f(h * 0.52) + 'z') + C('ea-tyre', x + w * 0.22, y, w * 0.1) + C('ea-hub', x + w * 0.22, y, w * 0.045) + C('ea-tyre', x + w * 0.79, y, w * 0.1) + C('ea-hub', x + w * 0.79, y, w * 0.045); }
  function puff(cls, x, y, r){ return P(cls + ' fx-drift', 'M' + f(x - r) + ' ' + f(y + r * 0.45) + 'a' + f(r * 0.55) + ' ' + f(r * 0.55) + ' 0 0 1 ' + f(r * 0.12) + ' ' + f(-r * 0.98) + 'a' + f(r * 0.66) + ' ' + f(r * 0.66) + ' 0 0 1 ' + f(r * 1.2) + ' ' + f(-r * 0.2) + 'a' + f(r * 0.6) + ' ' + f(r * 0.6) + ' 0 0 1 ' + f(r * 0.55) + ' ' + f(r * 1.18) + 'z'); }
  function crane(x, y1, w, h){ var y = y1 - h, m = w * 0.16, s = '', d = '', n = Math.max(3, Math.round(h / 16)); for(var i = 0; i < n; i++){ var a = y1 - i * h / n, b = y1 - (i + 1) * h / n; d += 'M' + f(x) + ' ' + f(a) + 'L' + f(x + m) + ' ' + f(b); } s += P('ea-crane', 'M' + f(x) + ' ' + f(y1) + 'V' + f(y) + 'M' + f(x + m) + ' ' + f(y1) + 'V' + f(y) + d + 'M' + f(x - w * 0.18) + ' ' + f(y) + 'H' + f(x + w) + 'M' + f(x + m / 2) + ' ' + f(y - h * 0.13) + 'L' + f(x + w * 0.92) + ' ' + f(y) + 'M' + f(x + m / 2) + ' ' + f(y - h * 0.13) + 'L' + f(x - w * 0.16) + ' ' + f(y)) + R('ea-hard', x - w * 0.02, y, m * 1.25, h * 0.11, 1) + P('ea-cable', 'M' + f(x + w * 0.8) + ' ' + f(y) + 'V' + f(y + h * 0.3)) + R('ea-beam', x + w * 0.66, y + h * 0.3, w * 0.28, Math.max(2.5, h * 0.045)); return s; }
  /* the street in front of the buildings: a pavement, a road with a dashed line and cars (n), from y0 to y1; a shallow
     strip stays pavement only */
  function road(x0, x1, y0, y1, n){
    var H = y1 - y0, W = x1 - x0; if(H < 46) return R('ea-pave', x0, y0, W, Math.min(H, 9));
    var ry = y0 + Math.min(26, H * 0.24), rh = Math.min(58, H * 0.46), s = R('ea-pave', x0, y0, W, ry - y0) + R('gsx-road', x0, ry, W, rh) + P('ea-dash', 'M' + f(x0) + ' ' + f(ry + rh / 2) + 'H' + f(x1)), cw = Math.min(62, rh * 1.05);
    for(var i = 0; i < (n || 0); i++) s += car(x0 + W * (0.1 + 0.36 * i), ry + rh * (i % 2 ? 0.92 : 0.42), cw, i + 1);
    return s;
  }
  // a frame going up: posts and floors
  function frame(x, y1, w, h){ return P('ea-steel', 'M' + f(x) + ' ' + f(y1) + 'V' + f(y1 - h) + 'M' + f(x + w / 2) + ' ' + f(y1) + 'V' + f(y1 - h) + 'M' + f(x + w) + ' ' + f(y1) + 'V' + f(y1 - h * 0.62) + 'M' + f(x) + ' ' + f(y1 - h * 0.31) + 'H' + f(x + w) + 'M' + f(x) + ' ' + f(y1 - h * 0.62) + 'H' + f(x + w) + 'M' + f(x) + ' ' + f(y1 - h) + 'H' + f(x + w / 2)); }

  // shared gradients and the brick pattern, once per page
  function defs(){
    if(typeof document === 'undefined' || document.getElementById('ea-sky')) return;
    var d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    function lg(id, a){ return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' + a.map(function(s, i){ return '<stop offset="' + s + '" class="' + id + '-' + i + '"/>'; }).join('') + '</linearGradient>'; }
    d.innerHTML = '<svg width="0" height="0" focusable="false"><defs>' + lg('ea-sky', [0, 0.7, 1]) + lg('ea-sea', [0, 1]) + lg('ea-land', [0, 1]) + lg('ea-gls', [0, 1]) + lg('ea-gold', [0, 0.5, 1]) + '<pattern id="ea-bricks" width="14" height="9" patternUnits="userSpaceOnUse"><path class="ea-mortar" d="M0 .5H14M0 5H14M3.5 .5V5M10.5 5V9.5"/></pattern>' + ['adult', 'female2', 'adult2', 'female'].map(function(w){ return '<mask id="ea-m-' + w + '" maskUnits="objectBoundingBox" x="0" y="0" width="1" height="1" maskContentUnits="objectBoundingBox"><image href="' + HERE + 'people/' + w + '-shirt.webp" width="1" height="1" preserveAspectRatio="none"/></mask>'; }).join('') + '</defs></svg>';
    document.body.appendChild(d);
  }
  if(typeof document !== 'undefined'){ if(document.body) defs(); else document.addEventListener('DOMContentLoaded', defs); }
  root.EconArt = { person: person, shop: shop, stall: stall, bank: bank, factory: factory, office: office, house: house, tree: tree, cloud: cloud, sun: sun, hills: hills, ship: ship, waves: waves, crate: crate, sack: sack, car: car, puff: puff, crane: crane, frame: frame, road: road, glyph: { shade: function(x, y, w, h){ return R('ea-shade', x, y, w, h); }, corn: function(x, y, w, h){ return R('ea-corn', x, y, w, h, 1); }, base: function(x, y, w, h){ return R('ea-base', x, y, w, h); } }, win: win, door: door, awning: awning, defs: defs };
  if(typeof module !== 'undefined' && module.exports) module.exports = root.EconArt;
})(typeof window !== 'undefined' ? window : globalThis);
