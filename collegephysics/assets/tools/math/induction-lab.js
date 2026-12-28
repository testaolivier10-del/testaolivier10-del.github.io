/* Induction Lab model: CphMath.inductionLab (docs/tools-v2-induction-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM:
   the page, the validator (scripts/lib/collegephysics-tool-checks/induction-lab.mjs) and the test run this code.

   Lengths in cm, speeds in cm/s, B in T, time in s; flux in Wb, emf in V, current in A.
   Signs, everywhere: + is a current that runs counterclockwise as you see it, and a field that points toward you. For the ring
   you look from its right side, so + is a field to the right.

   ring  { view: 'ring', pole: 1 | -1 (1: the N end points right), mx, rx (centers of magnet and ring), vm, vr }
         The magnet is two poles 10 cm apart (its flux spreads evenly from each), the ring has a radius of 5 cm.
   face  { view: 'face', field, k (share by which the field changes each second), loop: { shape, cx, cy, w, h }, v: [vx, vy], gw }
         field: { kind: 'box', x0, y0, x1, y1, B } | { kind: 'wide', B } | { kind: 'wire', dir: 'h' | 'v', pos, I } |
         { kind: 'coil', R, I }. gw: speed of the right side, when the loop is stretched.
   graph { view: 'graph', t: [], y: [] }  flux (mWb) against time (s), straight stretches

     at(st, t)      the same set-up t seconds later
     flux(st), rate(st), sense(st)   the flux, its change each second, and the sign of the current
     force(st, I)   newtons on the loop with I amps in it, from F = I L x B on every side
     lines(n)       field lines of the magnet, each with the same share of its flux; linked(line, X) is 1 if it passes the ring
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.CphMath;
  if(!M) return;
  var PI = Math.PI, MU = 4e-7 * PI, RING = { a: 5, h: 5, phi0: 6.4e-4, R: 7.5e-4 }, LOOP = { R: 7.2e-4 }, WORD = { '1': 'counterclockwise', '-1': 'clockwise', '0': 'none' };
  function clone(o){ return JSON.parse(JSON.stringify(o)); }
  function sgn(x){ return x > 0 ? 1 : x < 0 ? -1 : 0; }
  function g(u){ return u / Math.sqrt(u * u + RING.a * RING.a); }
  function k3(u){ return RING.a * RING.a / Math.pow(u * u + RING.a * RING.a, 1.5); }
  /* flux through the ring with the magnet's center x cm to its right: the inside of the bar less what comes back */
  function ringFlux(pole, x){ return pole * RING.phi0 / 2 * (g(x + RING.h) - g(x - RING.h)); }
  function ringSlope(pole, x){ return pole * RING.phi0 / 2 * (k3(x + RING.h) - k3(x - RING.h)); } // Wb for each cm

  function at(st, t){
    var s = clone(st); if(st.view === 'ring'){ s.mx += st.vm * t; s.rx += st.vr * t; }
    if(st.view === 'face'){ var L = s.loop, f = 1 + (st.k || 0) * t; L.cx += st.v[0] * t + (st.gw || 0) * t / 2; L.cy += st.v[1] * t; L.w += (st.gw || 0) * t; if(s.field.I != null) s.field.I *= f; else s.field.B *= f; if(st.k) s.k = st.k / f; }
    return s;
  }
  function poly(L){ // the corners, counterclockwise
    var x = L.w / 2, y = L.h / 2, o = [], i; if(L.shape === 'circle'){ for(i = 0; i < 48; i++) o.push([L.cx + x * Math.cos(i * PI / 24), L.cy + y * Math.sin(i * PI / 24)]); return o; }
    return L.shape === 'tri' ? [[L.cx + x, L.cy], [L.cx - x, L.cy + y], [L.cx - x, L.cy - y]] : [[L.cx - x, L.cy - y], [L.cx + x, L.cy - y], [L.cx + x, L.cy + y], [L.cx - x, L.cy + y]];
  }
  function area(p){ var s = 0; p.forEach(function(a, i){ var b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return s / 2; }
  function clip(p, f){ // the part of the loop inside the box
    [[0, f.x0, 1], [0, f.x1, -1], [1, f.y0, 1], [1, f.y1, -1]].forEach(function(e){ var o = [], k = e[0]; p.forEach(function(a, i){ var b = p[(i + 1) % p.length], A = (a[k] - e[1]) * e[2], B = (b[k] - e[1]) * e[2]; if(A >= 0) o.push(a); if(A * B < 0){ var t = A / (A - B); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); p = o; }); return p;
  }
  function field(st, x, y){ // toward you, in T
    var f = st.field; if(f.kind === 'wide') return f.B; if(f.kind === 'box') return x > f.x0 && x < f.x1 && y > f.y0 && y < f.y1 ? f.B : 0; if(f.kind === 'coil') return MU * f.I / (2 * f.R / 100);
    return f.dir === 'h' ? MU * f.I / (2 * PI * (y - f.pos) / 100) : -MU * f.I / (2 * PI * (x - f.pos) / 100);
  }
  function flux(st){
    if(st.view === 'ring') return ringFlux(st.pole, st.mx - st.rx); var f = st.field, L = st.loop;
    if(f.kind === 'wire'){ var c = f.dir === 'h' ? L.cy : L.cx, e = (f.dir === 'h' ? L.h : L.w) / 2, l = f.dir === 'h' ? L.w : L.h, d = Math.abs(c - f.pos), s = sgn(c - f.pos) * (f.dir === 'h' ? 1 : -1); return s * MU * f.I / (2 * PI) * l / 100 * Math.log((d + e) / (d - e)); }
    return (f.kind === 'box' ? f.B * area(clip(poly(L), f)) : field(st) * area(poly(L))) * 1e-4;
  }
  function size(st){ // a flux to compare with, so a change of nothing is nothing
    return st.view === 'ring' ? RING.phi0 : Math.max(1e-30, Math.abs(st.field.kind === 'wire' ? flux(st) : (st.field.B || field(st)) * area(poly(st.loop)) * 1e-4));
  }
  function rate(st){
    if(st.view === 'ring') return ringSlope(st.pole, st.mx - st.rx) * (st.vm - st.vr); var h = 1e-4, r = (flux(at(st, h)) - flux(at(st, -h))) / (2 * h); return Math.abs(r) < 1e-6 * size(st) ? 0 : r;
  }
  function sense(st){ var r = rate(st); return Math.abs(r) < 1e-6 * size(st) ? 0 : -sgn(r); }
  function grows(st){ return sgn(rate(st) * flux(st)); } // 1 the flux grows, -1 it shrinks
  function force(st, I){
    var F = [0, 0], p = poly(st.loop); if(st.view !== 'face') return F; p.forEach(function(a, i){ var b = p[(i + 1) % p.length], n = 160, dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n; for(var j = 0; j < n; j++){ var B = field(st, a[0] + dx * (j + 0.5), a[1] + dy * (j + 0.5)); F[0] += I * dy / 100 * B; F[1] -= I * dx / 100 * B; } }); return F;
  }

  /* ---- field lines of the bar: line i of n leaves the N pole at the angle that shares its flux evenly */
  function lines(n){ // traced to the middle, then mirrored
    var out = [], h = RING.h; for(var i = 0; i < n; i++){
      var th = Math.acos(1 - 2 * (i + 0.5) / n), x = h + 0.3 * Math.cos(th), r = 0.3 * Math.sin(th), L = [[h, 0], [x, r]], s = 0.2;
      for(var j = 0; j < 3000 && x > 0; j++){ var a = dir(x, r), b = dir(x + a[0] * s / 2, r + a[1] * s / 2); x += b[0] * s; r += b[1] * s; if(j % 2 && x > 0) L.push([x, r]); if(Math.hypot(x, r) > 70) break; }
      out.push(L.concat(L.slice().reverse().map(function(p){ return [-p[0], p[1]]; })));
    } return out;
    function dir(x, r){ var p = Math.pow(Math.hypot(x - h, r), 3), q = Math.pow(Math.hypot(x + h, r), 3), X = (x - h) / p - (x + h) / q, Y = r / p - r / q, m = Math.hypot(X, Y) || 1; return [X / m, Y / m]; }
  }
  function linked(L, X){ // the ring is X cm to the right of the magnet's center
    var n = Math.abs(X) < RING.h ? 1 : 0; for(var i = 1; i < L.length; i++){ var a = L[i - 1], b = L[i]; if((a[0] - X) * (b[0] - X) < 0 || a[0] === X){ if(a[0] === b[0]) continue; if(a[1] + (b[1] - a[1]) * (X - a[0]) / (b[0] - a[0]) < RING.a) n += b[0] > a[0] ? 1 : -1; } } return n;
  }

  /* ---- words */
  function amps(x){ x = Math.abs(x); return x < 0.995 ? M.fixed(x, 2) + ' A' : M.fixed(x, 1) + ' A'; }
  function toward(st, s){ return st.view === 'ring' ? (s > 0 ? 'right' : 'left') : s > 0 ? 'out of the page' : 'into the page'; }
  function chain(st, moving, brief){ // Explore: what the flux does, what the ring answers, now
    var ring = st.view === 'ring', F = flux(st), s = sense(st), f = sgn(F), who = ring ? 'ring' : 'loop', none = Math.abs(F) < 1e-9; if(none && !s) return [{ t: 'no field in the loop', role: 'flux' }, { t: 'no current', role: 'off' }];
    if(!s) return (brief ? [] : [{ t: moving ? 'it moves, but' : 'nothing moves', role: 'off' }]).concat({ t: ring && moving ? 'the flux holds still for a moment' : 'the flux stays the same', role: 'flux' }, { t: 'no current', role: 'off' }); var up = grows(st) > 0;
    return brief ? [{ t: 'flux ' + (up ? 'grows' : 'shrinks'), role: 'flux' }, { t: 'its own field: ' + (ring ? toward(st, s) : s > 0 ? 'out' : 'in'), role: 'own' }, { t: WORD[s], role: 'cur' }]
      : [{ t: 'flux ' + (ring ? 'to the ' : '') + toward(st, f) + (up ? ' grows' : ' shrinks'), role: 'flux' }, { t: 'the ' + who + '’s own field points ' + toward(st, s) + (up ? ', against it' : ', to keep it up'), role: 'own' }, { t: 'so the current is ' + WORD[s], role: 'cur' }];
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'ring', label: 'Magnet and ring' }, { value: 'loop', label: 'Loop in a field' }, { value: 'wire', label: 'Loop near a current' }, { value: 'back', label: 'Work backward' }, { value: 'force', label: 'Which way is the push?' }, { value: 'graph', label: 'Read the flux graph' }, { value: 'emf', label: 'How large is the emf?' }];
  var T1 = 'lenz-law', T2 = 'magnetic-flux-faraday', T0 = 1.8, D4 = [[1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'up'], [0, -1, 'down']];
  function base(type, o){ o.type = type; o.topic = type === 'graph' || type === 'emf' ? T2 : T1; return o; }
  function pick1(r, a, b){ return +(a + r() * (b - a)).toFixed(1); }
  function three(){ return [{ key: '1', t: 'Counterclockwise' }, { key: '-1', t: 'Clockwise' }, { key: '0', t: 'No current' }]; }
  /* the four steps of the notes, for one set-up */
  function four(st, why, first){
    var ring = st.view === 'ring', who = ring ? 'ring' : 'loop', f = sgn(flux(st)), s = sense(st), up = grows(st) > 0, o = [first || (ring ? 'The magnet’s field goes from N to S around the bar and on through it. Through the ring it points ' + toward(st, f) + '.' : 'The field through the loop points ' + toward(st, f) + '.'), why];
    if(!s) return o.concat('No change of flux, no current.'); return o.concat('The ' + who + '’s own field must point ' + toward(st, s) + (up ? ', against the growth.' : ', to make up for the loss.'), 'Point your right thumb ' + (ring ? (s > 0 ? 'to the right' : 'to the left') : s > 0 ? 'toward you' : 'away from you') + ' through the ' + who + '. Your fingers curl ' + WORD[s] + '.');
  }
  function wrong(st, key, why){ var s = sense(st); if(!s) return 'A current needs a flux that changes. ' + why; if(key === '0') return 'The flux does change here. ' + why; return grows(st) > 0 ? 'That current’s field would point the same way as the flux and help it grow. It has to work against the growth.' : 'The flux shrinks here, so the current’s field points the same way as the flux, to keep it up.'; }
  function dirQ(type, st, o){ // the current's direction, three answers
    var s = sense(st), op = three(); op.forEach(function(z){ if(+z.key !== s) z.why = wrong(st, z.key, o.why); });
    return base(type, { st: st, kind: o.kind, answer: String(s), options: op, practice: '6', level: 'analyze', diff: o.diff || 2, text: o.text, todo: o.todo || 'Clockwise or counterclockwise as you see it in the picture.', hints: o.hints || ['First: does the flux through the ' + (st.view === 'ring' ? 'ring' : 'loop') + ' grow, shrink or stay the same?', !s ? 'Compare the flux now with the flux a moment later.' : grows(st) > 0 ? 'It grows. So its own field points against the field that is there.' : 'It shrinks. So its own field points the same way as the field that is there.'], solution: four(st, o.why, o.first) });
  }

  function ringCase(r, kind){ // kind: in out ringin ringout still both chase
    var side = r() < 0.5 ? 1 : -1, pole = r() < 0.5 ? 1 : -1, go = pick1(r, 3, 5), far = pick1(r, 11.5, 13.5), nearX = pick1(r, 7, 8.5), v = +(go / T0).toFixed(2), away = /out/.test(kind), st = { view: 'ring', pole: pole, mx: side * (away ? nearX : far), rx: 0, vm: 0, vr: 0 }, w = side > 0 ? 'right' : 'left', why, text;
    if(kind === 'in'){ st.vm = -side * v; text = 'The magnet moves toward the ring.'; why = 'The magnet comes closer, so the flux through the ring grows.'; }
    else if(kind === 'out'){ st.vm = side * v; text = 'The magnet moves away from the ring.'; why = 'The magnet goes away, so the flux through the ring shrinks.'; }
    else if(kind === 'ringin'){ st.vr = side * v; text = 'The magnet rests. The ring moves toward it.'; why = 'The ring comes closer to the magnet, so its flux grows. It does not matter which one moves.'; }
    else if(kind === 'ringout'){ st.vr = -side * v; text = 'The magnet rests. The ring moves away from it.'; why = 'The ring gets farther from the magnet, so its flux shrinks. It does not matter which one moves.'; }
    else if(kind === 'still'){ st.mx = side * nearX; text = 'A strong magnet rests close to the ring.'; why = 'There is flux, but nothing moves, so it stays the same.'; }
    else if(kind === 'both'){ var d = r() < 0.5 ? 1 : -1; st.vm = st.vr = d * v; st.mx = side * nearX; text = 'The magnet and the ring move to the ' + (d > 0 ? 'right' : 'left') + ' together, at the same speed.'; why = 'The distance between them stays the same, so the flux stays the same.'; }
    else { var e = r() < 0.5 ? 1 : -1, closer = e === -side; st.mx = side * (closer ? far : nearX); st.vm = +(e * v * 1.6).toFixed(2); st.vr = +(e * v * 0.6).toFixed(2); st.rx = 0; text = 'Both move to the ' + (e > 0 ? 'right' : 'left') + ', but the magnet is faster.'; why = 'The magnet ' + (closer ? 'catches up with the ring, so the flux grows.' : 'runs away from the ring, so the flux shrinks.'); }
    return { st: st, text: text, why: why, side: w, kind: kind };
  }
  function boxCase(r, kind, o){ // a loop and a bounded field
    o = o || {}; var B = (r() < 0.5 ? 1 : -1) * pick1(r, 0.2, 0.8), d = o.d || r.pick(D4), L = { shape: o.shape || r.pick(['rect', 'rect', 'circle', 'tri']), w: pick1(r, 5, 7), h: pick1(r, 4.4, 6), cx: 0, cy: 0 }, F = { kind: 'box', x0: -6, x1: 6, y0: -5, y1: 5, B: B }, st = { view: 'face', field: F, k: 0, loop: L, v: [0, 0] }, H = d[0] ? 6 : 5, why, text, into = B < 0 ? 'into the page' : 'out of the page'; if(L.shape === 'circle') L.h = L.w = Math.min(L.w, L.h + 0.6, 5.8);
    var S = d[0] ? L.w : L.h, c, go = 0.55 * S; if(kind === 'enter'){ c = -(H + S / 2 - 0.18 * S); text = 'The loop moves ' + d[2] + ', into the field.'; why = 'More and more of the loop is in the field, so the flux grows.'; } else if(kind === 'leave'){ c = H - S / 2 + 0.18 * S; text = 'The loop moves ' + d[2] + ', out of the field.'; why = 'Less and less of the loop is in the field, so the flux shrinks.'; }
    else if(kind === 'inside'){ c = -0.8; go = 1.6; text = 'The loop moves ' + d[2] + '. All of it stays inside the field.'; why = 'The field is the same everywhere in the loop, before and after, so the flux stays the same.'; } else if(kind === 'edge'){ c = -0.8; go = 1.6; text = 'Only part of the loop is in the field. It moves ' + d[2] + ' along the edge.'; why = 'The share of the loop in the field stays the same, so the flux does too.'; }
    else { c = 0; go = 0; text = kind === 'up' ? 'The loop rests in the field, and the field gets stronger.' : kind === 'down' ? 'The loop rests in the field, and the field gets weaker.' : 'The loop rests in a strong, steady field.'; why = kind === 'up' ? 'The field gets stronger, so the flux grows.' : kind === 'down' ? 'The field gets weaker, so the flux shrinks.' : 'The flux is large, but it stays the same.'; st.k = kind === 'up' ? 0.5 : kind === 'down' ? -0.35 : 0; }
    L.cx = d[0] * c; L.cy = d[1] * c; if(kind === 'edge' || o.half){ var e = o.half || (r() < 0.5 ? 1 : -1); if(d[0]) L.cy = e * 5; else L.cx = e * 6; } st.v = [+(d[0] * go / T0).toFixed(3), +(d[1] * go / T0).toFixed(3)]; return { st: st, text: text, why: why, d: d, kind: kind, into: into };
  }
  function wideCase(r, kind){ var B = (r() < 0.5 ? 1 : -1) * pick1(r, 0.2, 0.8), w = pick1(r, 5, 8), g0 = pick1(r, 2, 3.4), wide = kind === 'wider', st = { view: 'face', field: { kind: 'wide', B: B }, k: 0, loop: { shape: 'rect', cx: 0, cy: 0, w: wide ? w : w + g0, h: pick1(r, 4.5, 6) }, v: [0, 0], gw: +((wide ? g0 : -g0) / T0).toFixed(3) }; return { st: st, kind: kind, text: 'The field is steady. The right side of the loop slides ' + (wide ? 'outward, so the loop gets wider.' : 'inward, so the loop gets narrower.'), why: wide ? 'The loop’s area grows, so the flux grows.' : 'The loop’s area shrinks, so the flux shrinks.' }; }
  function wireCase(r, kind){
    var I = (r() < 0.5 ? 1 : -1) * r.int(4, 20), h = r() < 0.5, s = r() < 0.5 ? 1 : -1, w = pick1(r, 5, 7), t = pick1(r, 3.4, 4.4), d0 = kind === 'toward' ? pick1(r, 4.2, 5) : pick1(r, 1.4, 1.9), c = s * (d0 + t / 2), st = { view: 'face', field: { kind: 'wire', dir: h ? 'h' : 'v', pos: 0, I: I }, k: 0, loop: h ? { shape: 'rect', cx: 0, cy: c, w: w, h: t } : { shape: 'rect', cx: c, cy: 0, w: t, h: w }, v: [0, 0] }, way = h ? (I > 0 ? 'right' : 'left') : I > 0 ? 'up' : 'down', v = 2.9 / T0, why, text;
    text = 'A long straight wire carries a current ' + (h ? 'to the ' + way : way + 'ward') + '. '; if(kind === 'rise'){ st.k = 0.5; text += 'The current rises.'; why = 'More current makes a stronger field, so the flux grows.'; } else if(kind === 'fall'){ st.k = -0.35; text += 'The current falls.'; why = 'Less current makes a weaker field, so the flux shrinks.'; } else if(kind === 'steady'){ text += 'The current is large and steady, and the loop rests.'; why = 'A steady current makes a steady field, so the flux stays the same.'; }
    else if(kind === 'away' || kind === 'toward'){ var m = (kind === 'away' ? 1 : -1) * s * v; st.v = h ? [0, +m.toFixed(3)] : [+m.toFixed(3), 0]; text += 'It is steady. The loop moves ' + (kind === 'away' ? 'away from the wire.' : 'toward the wire.'); why = kind === 'away' ? 'The field is weaker farther from the wire, so the flux shrinks.' : 'The field is stronger closer to the wire, so the flux grows.'; }
    else { var q = r() < 0.5 ? 1 : -1; st.v = h ? [q * 1.1, 0] : [0, q * 1.1]; text += 'It is steady. The loop moves along the wire.'; why = 'The distance to the wire stays the same, so the flux does too.'; }
    return { st: st, text: text, why: why, kind: kind, first: 'Right-hand rule: thumb along the wire’s current. Its field points ' + toward(st, sgn(flux(st))) + ' where the loop is.' };
  }
  function coilCase(r, kind){ var I = (r() < 0.5 ? 1 : -1) * r.int(1, 9), st = { view: 'face', field: { kind: 'coil', R: pick1(r, 5.6, 6.4), I: I }, k: kind === 'rise' ? 0.5 : kind === 'fall' ? -0.35 : 0, loop: { shape: 'circle', cx: 0, cy: 0, w: pick1(r, 5, 6.4), h: 0 }, v: [0, 0] }; st.loop.h = st.loop.w; return { st: st, kind: 'coil-' + kind, text: 'The large coil carries a ' + (I > 0 ? 'counterclockwise' : 'clockwise') + ' current that ' + (kind === 'rise' ? 'rises.' : kind === 'fall' ? 'falls.' : 'is steady.'), why: kind === 'rise' ? 'Its field gets stronger, so the flux through the small ring grows.' : kind === 'fall' ? 'Its field gets weaker, so the flux through the small ring shrinks.' : 'Its field is steady, so the flux through the small ring stays the same.', first: 'Right-hand rule: the large coil’s field points ' + (I > 0 ? 'out of' : 'into') + ' the page inside it.' }; }

  function numeric(key, unit, slips){ return { cell: M.cell(key, 0.025, slips), unit: unit }; }
  function n3(x){ return M.fmt(x, 3).replace(/\.?0*e([+-]?\d+)$/, function(_, e){ return ' × 10' + String(+e).replace(/./g, function(c){ return c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+c); }); }); }
  var GEN = {
    ring: function(r){ var c = ringCase(r, r.pick(['in', 'in', 'out', 'out', 'ringin', 'ringout', 'still', 'both', 'chase', 'chase'])); return dirQ('ring', c.st, { kind: c.kind, why: c.why, diff: c.kind === 'chase' ? 3 : 2, text: c.text + ' Which way does the current in the ring flow?', todo: 'You look at the ring from its right side. Clockwise or counterclockwise as you see it.' }); },
    loop: function(r){ var k = r.pick(['enter', 'enter', 'leave', 'leave', 'inside', 'edge', 'up', 'down', 'steady', 'wider', 'narrower']), c = /wider|narrower/.test(k) ? wideCase(r, k) : boxCase(r, k); return dirQ('loop', c.st, { kind: k, why: c.why, text: c.text + ' Which way does the current in the loop flow?', todo: 'Dots: the field points toward you. Crosses: away from you.' }); },
    wire: function(r){ var coil = r() < 0.35, k = r.pick(coil ? ['rise', 'fall', 'steady'] : ['rise', 'rise', 'fall', 'fall', 'steady', 'away', 'toward', 'along']), c = coil ? coilCase(r, k) : wireCase(r, k); return dirQ('wire', c.st, { kind: c.kind, why: c.why, first: c.first, diff: 3, text: c.text + ' Which way does the induced current flow in the ' + (coil ? 'small ring?' : 'loop?') }); },
    back: function(r){
      for(;;){
        var ring = r() < 0.45, ev = [], st0, B; if(ring){ var pole = r() < 0.5 ? 1 : -1, side = r() < 0.5 ? 1 : -1, x = pick1(r, 9, 10.5); st0 = { view: 'ring', pole: pole, mx: side * x, rx: 0, vm: 0, vr: 0 }; var v = 1.7; ev = [['The magnet moves toward the ring', { vm: -side * v }], ['The magnet moves away from the ring', { vm: side * v }], ['The ring moves toward the magnet', { vr: side * v }], ['The ring moves away from the magnet', { vr: -side * v }], ['Both move to the right at the same speed', { vm: v, vr: v }], ['Nothing moves', {}]]; }
        else { var e = r.pick(D4); st0 = boxCase(r, 'steady', { shape: r.pick(['rect', 'circle']) }).st; st0.loop.cx = e[0] * 6; st0.loop.cy = e[1] * 5; var u = 1.1, op = { right: 'left', left: 'right', up: 'down', down: 'up' }, al = e[0] ? D4[r.int(2, 3)] : D4[r.int(0, 1)]; ev = [['The loop moves ' + e[2], { v: [e[0] * u, e[1] * u] }], ['The loop moves ' + op[e[2]], { v: [-e[0] * u, -e[1] * u] }], ['The loop moves ' + al[2], { v: [al[0] * 0.5, al[1] * 0.5] }], ['The field gets stronger', { k: 0.5 }], ['The field gets weaker', { k: -0.35 }], ['The loop and the field stay as they are', {}]]; }
        ev = ev.map(function(q){ var s = clone(st0); for(var k in q[1]) s[k] = q[1][k]; return { t: q[0], st: s, s: sense(s) }; }); var want = r() < 0.5 ? 1 : -1, yes = r.pick(ev.filter(function(q){ return q.s === want; })), no = ev.filter(function(q){ return q.s === -want; }), nil = r.pick(ev.filter(function(q){ return !q.s; })); if(!yes || no.length < 2) continue;
        var list = M.shuffle(r, [yes, no[0], no[1], nil]).map(function(q, i){ return { key: 'e' + (i + 1), t: q.t, st: q.st, why: q === yes ? undefined : q.s ? 'Then the flux would ' + (grows(q.st) > 0 ? 'grow' : 'shrink') + ', and the current would run the other way.' : 'Then the flux would stay the same, and there would be no current.' }; }), ans = list.filter(function(q){ return q.t === yes.t; })[0], f = sgn(flux(st0)), up = want !== f;
        return base('back', { st: st0, after: yes.st, shown: want, answer: ans.key, options: list, practice: '2', level: 'analyze', diff: 3, text: 'The current in the ' + (ring ? 'ring' : 'loop') + ' is ' + WORD[want] + ', as drawn. What is happening?', todo: ring ? 'You look at the ring from its right side.' : 'Dots: the field points toward you. Crosses: away from you.', hints: ['Curl your right fingers along the current. The thumb shows the field that the current makes.', 'Its own field points ' + (up ? 'against' : 'the same way as') + ' the field that is there. When does that happen?'], solution: ['The current is ' + WORD[want] + ', so its own field points ' + toward(st0, want) + '.', 'The field that is there points ' + toward(st0, f) + ': ' + (up ? 'the opposite way. So the flux must be growing.' : 'the same way. So the flux must be shrinking.'), yes.t + ': that makes the flux ' + (up ? 'grow.' : 'shrink.')] });
      }
    },
    force: function(r){
      for(;;){
        var wire = r() < 0.3, k = r.pick(wire ? ['away', 'toward', 'rise', 'fall', 'steady'] : ['enter', 'enter', 'leave', 'leave', 'inside', 'halfup', 'halfdown']), c, ax; if(wire){ c = wireCase(r, k); ax = c.st.field.dir === 'h' ? 1 : 0; } else if(/half/.test(k)){ var e = r.pick(D4), up = k === 'halfup'; c = boxCase(r, up ? 'up' : 'down', { shape: r.pick(['rect', 'circle']) }); c.st.loop.cx = e[0] * 6; c.st.loop.cy = e[1] * 5; c.text = 'Only half of the loop is in the field. The field gets ' + (up ? 'stronger.' : 'weaker.'); ax = e[0] ? 0 : 1; } else { c = boxCase(r, k); ax = c.d[0] ? 0 : 1; }
        var s = sense(c.st), F = force(c.st, s), f = F[ax], mx = Math.abs(field(c.st, c.st.loop.cx, c.st.loop.cy) || 0.5) * 0.05, z = Math.abs(f) < 1e-3 * mx, key = z ? 'none' : ax ? (f > 0 ? 'up' : 'down') : f > 0 ? 'right' : 'left', two = ax ? ['up', 'down'] : ['left', 'right'], mv = c.st.v[ax] ? (ax ? (c.st.v[1] > 0 ? 'up' : 'down') : c.st.v[0] > 0 ? 'right' : 'left') : '';
        var opts = two.map(function(w){ return { key: w, t: w.charAt(0).toUpperCase() + w.slice(1) }; }).concat({ key: 'none', t: 'No push' }), why2 = z ? (s ? 'The pushes on the sides cancel.' : 'Without a current there is no push.') : mv ? 'The push is against the motion.' : grows(c.st) > 0 ? 'The push is toward where the field is weaker, so that less flux gets in.' : 'The push is toward where the field is stronger, so that the flux is kept up.';
        opts.forEach(function(o){ if(o.key !== key) o.why = z ? 'The flux does not change, so there is no current to push on.' : o.key === 'none' ? 'There is a current here: the flux changes. The field pushes on it.' : mv ? 'That would speed the loop up and give energy for free. The push works against the change.' : 'That would help the change along. The push works against it.'; });
        return base('force', { st: c.st, kind: k, ax: ax, answer: key, options: opts, practice: '6', level: 'analyze', diff: 3, text: c.text + ' Which way is the loop pushed, all in all?', todo: 'Think of the push of the field on the induced current.', hints: ['Is there a current? Only if the flux changes.', z ? 'Look at the flux: does it change?' : 'The push works against the change that makes the current.'], solution: [c.why, s ? 'So a current flows, ' + WORD[s] + '.' : 'So there is no current.', why2] });
      }
    },
    graph: function(r){
      for(var guard = 0; ; guard++){
        var y = [r.int(0, 3)], t = [0], i; for(i = 0; i < 4; i++){ var dt = r.int(1, 3); t.push(t[i] + dt); y.push(r() < 0.28 ? y[i] : r.int(0, 8)); } var m = [0, 1, 2, 3].map(function(j){ return (y[j + 1] - y[j]) / (t[j + 1] - t[j]); }), flat = m.filter(function(x){ return !x; }).length, ab = m.map(Math.abs), top = Math.max.apply(null, ab), ask = r.pick(['max', 'zero', 'same', 'min']), k, op, ref = 0, q, sol, hint; if(flat > 1 || !top || m.some(function(x, j){ return j && Math.abs(x - m[j - 1]) < 0.7; })) continue; op = [0, 1, 2, 3]; var high = op.map(function(j){ return (y[j] + y[j + 1]) / 2; }), hi = high.indexOf(Math.max.apply(null, high));
        if(ask === 'max'){ k = ab.indexOf(top); if(ab.some(function(x, j){ return j !== k && x > top / 1.3; }) || k === hi) continue; q = 'In which stretch is the current largest?'; hint = 'The current follows how fast the flux changes: the steepness of the line.'; }
        else if(ask === 'zero'){ if(flat !== 1) continue; k = m.indexOf(0); if(y[k] < 2) continue; q = 'In which stretch is there no current?'; hint = 'Look for a flux that stays the same, whatever its size.'; }
        else if(ask === 'min'){ if(flat) continue; var lo = Math.min.apply(null, ab); k = ab.indexOf(lo); if(ab.some(function(x, j){ return j !== k && x < lo * 1.3; }) || high.indexOf(Math.min.apply(null, high)) === k) continue; q = 'In which stretch is the current smallest?'; hint = 'The current follows the steepness of the line, not its height.'; }
        else { ref = r.int(0, 3); if(!m[ref]) continue; var S = op.filter(function(j){ return j !== ref && sgn(m[j]) === sgn(m[ref]); }); if(S.length !== 1) continue; k = S[0]; op = op.filter(function(j){ return j !== ref; }); q = 'In which stretch does the current flow the same way as in stretch ' + (ref + 1) + '?'; hint = 'The flux grows on a rising line and shrinks on a falling one. The current turns around when growing becomes shrinking.'; }
        var opts = op.map(function(j){ return { key: 's' + (j + 1), t: 'Stretch ' + (j + 1), why: j === k ? undefined : ask === 'max' ? (high[j] > high[k] ? 'The flux is higher there, but it changes more slowly. Height is not steepness.' : 'The line is less steep there.') : ask === 'min' ? 'The line is steeper there, so the current is larger. How high the flux is does not matter.' : ask === 'zero' ? 'The flux changes there, so a current flows.' : m[j] ? 'There the flux ' + (m[j] > 0 ? 'grows' : 'shrinks') + ', and in stretch ' + (ref + 1) + ' it ' + (m[ref] > 0 ? 'grows' : 'shrinks') + '.' : 'The flux is steady there, so there is no current.' }; });
        return base('graph', { st: { view: 'graph', t: t, y: y }, ask: ask, ref: ask === 'same' ? ref + 1 : 0, answer: 's' + (k + 1), options: opts, practice: '5', level: 'analyze', diff: ask === 'same' ? 3 : 2, text: 'The graph shows the flux through a loop. ' + q, todo: 'The line has four straight stretches.', hints: [hint, 'Divide the change of flux by the time for each stretch.'], solution: ['The emf is the change of flux divided by the time: the slope of the line.', 'Slopes: ' + m.map(function(x, j){ return 'stretch ' + (j + 1) + ': ' + (x > 0 ? '+' : '') + M.fmt(x, 2); }).join(', ') + ' mWb/s.', ask === 'zero' ? 'Stretch ' + (k + 1) + ' is flat: there is flux, but it does not change.' : ask === 'same' ? 'Stretch ' + (k + 1) + ' has the same sign as stretch ' + (ref + 1) + ', so the current flows the same way.' : 'Stretch ' + (k + 1) + ' is the ' + (ask === 'max' ? 'steepest' : 'least steep') + ', so its current is the ' + (ask === 'max' ? 'largest.' : 'smallest.')] });
      }
    },
    emf: function(r){
      var k = r.pick(['db', 'db', 'pull', 'mot', 'mot']), B = pick1(r, 0.2, 0.9), w = r.int(4, 12), h = r.int(4, 10), A = w * h * 1e-4, s = r() < 0.5 ? 1 : -1, N, t, key, unit, sl, ask, text, sol, st, hints, E, R;
      if(k === 'mot'){ var v = r.int(2, 30) * 10, V = v / 100; E = B * h / 100 * V; ask = r.pick(['emf', 'cur', 'v']); R = r.int(2, 40) / 1000; st = { view: 'face', field: { kind: 'box', x0: -w * 0.65, x1: w * 0.9, y0: -h * 0.8, y1: h * 0.8, B: s * B }, k: 0, loop: { shape: 'rect', w: w, h: h, cx: -w * 1.02, cy: 0 }, v: [+(w * 0.55 / T0).toFixed(3), 0] };
        text = 'A single loop, ' + w + ' cm long and ' + h + ' cm high, moves right into a field of ' + M.fixed(B, 1) + ' T'; if(ask === 'v'){ text += '. The emf is ' + n3(E * 1000) + ' mV. How fast is the loop?'; key = M.sig(E, 3) / (B * h / 100); unit = 'm/s'; sl = [{ value: E / (B * w / 100), why: 'You used the length along the motion. The side that cuts across the field is ' + h + ' cm.' }, { value: E * 1000 / (B * h / 100), why: 'Change millivolts to volts first.' }, { value: E / (B * h), why: 'Change centimeters to meters.' }, { value: E / (B * A), why: 'Use the height of the loop, not its area.' }]; sol = ['The front side cuts the field: emf = BLv, with L the height, ' + n3(h / 100) + ' m.', 'v = emf / (BL) = ' + n3(E) + ' / (' + M.fixed(B, 1) + ' × ' + n3(h / 100) + ') = ' + n3(key) + ' m/s.']; }
        else { text += ' at ' + n3(V) + ' m/s.' + (ask === 'emf' ? ' What is the emf while it enters?' : ' Its resistance is ' + n3(R * 1000) + ' mΩ. What current flows while it enters?'); key = ask === 'emf' ? E : E / R; unit = ask === 'emf' ? 'V' : 'A'; var q = ask === 'emf' ? 1 : 1 / R; sl = [{ value: B * w / 100 * V * q, why: 'You used the length along the motion. The side that cuts across the field is ' + h + ' cm.' }, { value: B * h * V * q, why: 'Change centimeters to meters.' }, { value: B * A * V * q, why: 'BLv needs the height of the loop, not its area.' }, { value: ask === 'cur' ? E : NaN, why: 'That is the emf. Divide it by the resistance.' }, { value: ask === 'cur' ? E * R : NaN, why: 'Divide the emf by the resistance.' }, { value: ask === 'cur' ? E / (R * 1000) : NaN, why: 'Change milliohms to ohms.' }]; sol = ['The front side cuts the field: emf = BLv, with L the height, ' + n3(h / 100) + ' m.', M.fixed(B, 1) + ' × ' + n3(h / 100) + ' × ' + n3(V) + ' = ' + n3(E) + ' V.'].concat(ask === 'cur' ? ['I = emf / R = ' + n3(E) + ' / ' + n3(R) + ' = ' + n3(key) + ' A.'] : []); }
        hints = ['In each second the loop gains an area of L times v. Which side is L?', 'L is the side across the motion, ' + h + ' cm.']; }
      else { N = r.pick([1, 10, 20, 50, 100, 200, 250, 400]); t = r.pick([0.02, 0.05, 0.1, 0.2, 0.25, 0.4, 0.5]); var B2 = k === 'pull' ? 0 : pick1(r, 0.1, 1.4), dB = Math.abs(B2 - B); if(dB < 0.15){ B2 = +(B + 0.4).toFixed(1); dB = 0.4; } E = N * A * dB / t; ask = r.pick(['emf', 'emf', 't', 'N']); if(N === 1 && ask === 'N') ask = 'emf'; st = k === 'pull' ? { view: 'face', field: { kind: 'box', x0: -w * 0.9, x1: w * 0.6, y0: -h * 0.8, y1: h * 0.8, B: s * B }, k: 0, loop: { shape: 'rect', w: w, h: h, cx: w * 0.08, cy: 0 }, v: [+(w * 1.1 / T0).toFixed(3), 0] } : { view: 'face', field: { kind: 'wide', B: s * (B || 0.1) }, k: B2 > B ? 0.5 : -0.35, loop: { shape: 'rect', w: w, h: h, cx: 0, cy: 0 }, v: [0, 0] };
        var who = N === 1 ? 'A single loop' : ask === 'N' ? 'A coil' : 'A coil of ' + N + ' turns', act = k === 'pull' ? ' lies in a field of ' + M.fixed(B, 1) + ' T, face on. It is pulled out' : ' lies face on in a field that goes from ' + M.fixed(B, 1) + ' T to ' + M.fixed(B2, 1) + ' T', Es = M.sig(E, 3); text = who + ', ' + w + ' cm by ' + h + ' cm,' + act;
        if(ask === 'emf'){ text += ' in ' + t + ' s. What is the average emf?'; key = E; unit = 'V'; sl = [{ value: E / N, why: 'Each turn adds its own emf. Multiply by the number of turns.' }, { value: E * 1e4, why: 'Change square centimeters to square meters: 1 cm² is 10⁻⁴ m².' }, { value: E * 100, why: '1 cm² is 10⁻⁴ m², not 10⁻².' }, { value: k === 'pull' ? NaN : N * A * B2 / t, why: 'Use the change of the field, not its last value.' }, { value: E * t, why: 'That is the change of flux. Divide it by the time.' }, { value: E * t * t, why: 'Divide by the time.' }]; }
        else if(ask === 't'){ text += '. The average emf is ' + n3(E) + ' V. How long does it take?'; key = N * A * dB / Es; unit = 's'; sl = [{ value: key / N, why: 'Each turn adds its own emf. The turns belong in it too.' }, { value: 1 / key, why: 'Turn it over: time is the change of flux divided by the emf.' }, { value: key * 1e4, why: 'Change square centimeters to square meters: 1 cm² is 10⁻⁴ m².' }, { value: key * 100, why: '1 cm² is 10⁻⁴ m², not 10⁻².' }]; }
        else { text += ' in ' + t + ' s. The average emf is ' + n3(E) + ' V. How many turns does it have?'; key = Es * t / (A * dB); unit = 'turns'; sl = [{ value: 1 / key, why: 'Turn it over: divide the emf by the emf of one turn.' }, { value: key / 1e4, why: 'Change square centimeters to square meters: 1 cm² is 10⁻⁴ m².' }, { value: key / 100, why: '1 cm² is 10⁻⁴ m², not 10⁻².' }, { value: Es / (A * dB), why: 'Multiply by the time too.' }]; }
        hints = ['emf = N × (change of flux) / time. The flux is B times the area.', 'Area: ' + n3(A) + ' m². The field changes by ' + n3(dB) + ' T.']; sol = ['Area: ' + n3(w / 100) + ' × ' + n3(h / 100) + ' = ' + n3(A) + ' m².', 'Change of flux in each turn: ' + n3(dB) + ' × ' + n3(A) + ' = ' + n3(dB * A) + ' Wb.', ask === 'emf' ? 'emf = ' + (N > 1 ? N + ' × ' : '') + n3(dB * A) + ' / ' + t + ' = ' + n3(E) + ' V.' : ask === 't' ? 'Time = ' + (N > 1 ? N + ' × ' : '') + n3(dB * A) + ' / ' + n3(E) + ' = ' + n3(key) + ' s.' : 'One turn gives ' + n3(dB * A / t) + ' V, so N = ' + n3(E) + ' / ' + n3(dB * A / t) + ' = ' + n3(key) + '.']; }
      sl = sl.filter(function(q){ return isFinite(q.value) && q.value > 0; });
      text = text.replace(/(\d) (T|V|s|cm|m\/s|mV|mΩ)(?![a-z])/g, '$1\u00a0$2');
      return base('emf', { st: st, kind: k, ask: ask, d: { N: N || 1, w: w, h: h, B: B, B2: B2, t: t, v: V, R: R, E: E }, key: key, num: numeric(key, unit, sl), practice: '4', level: 'apply', diff: ask === 'emf' ? 2 : 3, text: text, todo: 'Type it in ' + (unit === 'V' ? 'volts or millivolts' : unit === 'A' ? 'amps' : unit === 's' ? 'seconds' : unit === 'm/s' ? 'meters per second' : 'whole turns') + '.', hints: hints, solution: sol });
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }

  function readN(raw, unit){ // null blank, NaN not a number. 0.024 | 24 mV | 2.4e-2 | 2.4 x 10^-2 | 50 cm/s
    var t = String(raw == null ? '' : raw).trim(), k = 1; if(!t) return null; t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function(s){ return '^' + s.replace(/./g, function(c){ return c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); }); }).replace(/[−–—]/g, '-').replace(/\s+/g, '');
    var re = { V: /(k|m|μ|µ|u)?(v|volts?)$/i, A: /(k|m|μ|µ|u)?(a|amps?|amperes?)$/i, s: /(m|μ|µ|u)?(s|sec|seconds?)$/i, 'm/s': /(c)?(m\/s|mps)$/i, turns: /()(turns?|loops?)$/i }[unit], z = re.exec(t); if(z){ var p = z[1] || ''; k = p === 'k' || p === 'K' ? 1e3 : p === 'm' ? 1e-3 : p === 'c' || p === 'C' ? 0.01 : p ? 1e-6 : 1; t = t.slice(0, z.index); }
    if(/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); t = t.replace(',', '.').replace(/(\*|x|×|·)10\^?\(?([+-]?\d+)\)?$/i, 'e$2').replace(/^10\^\(?([+-]?\d+)\)?$/, '1e$1'); return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) ? +t * k : NaN;
  }
  function check(p, a){
    if(!p.num){ if(!a) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] }; return { ok: false, why: [p.options.filter(function(z){ return z.key === a; })[0].why] }; }
    var u = p.num.unit, x = readN(a, u); if(x == null) return { blank: true, why: ['Type a number' + (u === 'turns' ? '.' : ' in ' + u + '.')] }; if(isNaN(x)) return { blank: true, why: ['Type one number' + (u === 'V' ? ', such as 0.024 or 24 mV.' : u === 'A' ? ', such as 0.35 or 350 mA.' : '.')] };
    var g2 = M.diagnose(p.num.cell, Math.abs(x)); return g2.ok ? { ok: true, why: [] } : { ok: false, why: [g2.why && !/percent|100 times|sign/.test(g2.why) ? g2.why : p.kind === 'mot' ? 'Not yet. emf = BLv, in teslas, meters and meters per second.' : 'Not yet. Find the change of flux first: the change of B times the area in m².'] };
  }
  M.register('inductionLab', { RING: RING, LOOP: LOOP, WORD: WORD, MU: MU, T0: T0, clone: clone, sgn: sgn, at: at, poly: poly, area: area, clip: clip, field: field, flux: flux, rate: rate, sense: sense, grows: grows, force: force, ringFlux: ringFlux, ringSlope: ringSlope, lines: lines, linked: linked, amps: amps, toward: toward, chain: chain, TYPES: TYPES, generate: generate, readN: readN, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
