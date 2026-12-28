/* Electric Field Lab model: CphMath.electricFieldLab (docs/tools-v2-electric-field-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure
   functions, no DOM: the page, the validator (scripts/lib/collegephysics-tool-checks/electric-field-lab.mjs) and the test run
   this code. Lengths in cm (x right, y up), charges in nC, fields in N/C, forces in N, time in s.

   A set-up is { balls: [{ q, x, y }], p: { x, y } }, or { uni: { x, y } } for one field everywhere (a force problem).

     one(b, x, y)         the field of one ball at a point, from Coulomb's law (CphCalc.field): { x, y, E }
     field(st, x, y)      the vector sum of them
     parts(st)            each ball's field at p, and the total
     lines(st, box)       field lines for the picture: [[ [x, y] ... ]], from + balls to - balls or the edge
     fall(st, s, dt)      one step of a free bead's motion, a = qE / m (velocity Verlet with small steps)
     chain(st, brief)     why, in words
     readN(text, unit)    a typed number with powers of ten and units
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.CphMath;
  if(!M) return;
  var RB = 0.75, RP = 0.3, MASS = 2e-4, QB = 1, NEAR = 1.15; // radius of a ball and of the bead (cm), the bead's mass (kg) and charge (nC), closest a point may come to a ball
  var K1 = 0; function k1(){ return K1 || (K1 = M.Calc().field(1e-9, 0.01)); } // 1 nC at 1 cm
  function one(b, x, y){ var dx = x - b.x, dy = y - b.y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2), E = k1() * b.q / r2; return { x: E * dx / r, y: E * dy / r, E: Math.abs(E), r: r }; }
  function field(st, x, y){ if(st.uni) return { x: st.uni.x, y: st.uni.y }; var X = 0, Y = 0; st.balls.forEach(function(b){ if(!b.q) return; var f = one(b, x, y); X += f.x; Y += f.y; }); return { x: X, y: Y }; }
  function parts(st){ var L = (st.balls || []).map(function(b){ return one(b, st.p.x, st.p.y); }), t = field(st, st.p.x, st.p.y); return { each: L, total: { x: t.x, y: t.y, E: Math.hypot(t.x, t.y) }, max: L.reduce(function(a, f){ return Math.max(a, f.E); }, 0) }; }
  function zero(q){ return q.max > 0 && q.total.E < 0.03 * q.max; }
  function clone(st){ return JSON.parse(JSON.stringify(st)); }

  /* ---- a bead let go from rest: s = { x, y, vx, vy, t, q } */
  function fall(st, s, dt){
    var c = s.q * 1e-9 / MASS * 100, n, h, a = field(st, s.x, s.y); // cm/s2 for each N/C
    while(dt > 1e-9){ var A = c * Math.hypot(a.x, a.y), v = Math.hypot(s.vx, s.vy); h = Math.min(dt, 0.004, 0.02 / (v + 1e-6), Math.sqrt(0.02 / (Math.abs(A) + 1e-6))); s.vx += c * a.x * h / 2; s.vy += c * a.y * h / 2; s.x += s.vx * h; s.y += s.vy * h; a = field(st, s.x, s.y); s.vx += c * a.x * h / 2; s.vy += c * a.y * h / 2; s.t += h; dt -= h; n = hit(st, s); if(n) return n; }
    return 0;
  }
  function hit(st, s){ for(var i = 0; i < st.balls.length; i++) if(Math.hypot(s.x - st.balls[i].x, s.y - st.balls[i].y) < RB + RP) return i + 1; return 0; }

  /* ---- field lines: as many leave a + ball as its charge asks for, and a - ball takes in about as many
     (in a flat slice the count can be off by one or two) */
  var PER = 4;
  function lines(st, box){
    var out = [], got = st.balls.map(function(){ return []; }), far = Math.max(box[2] - box[0], box[3] - box[1]) * 1.2;
    function trace(x, y, s){ var L = [[x, y]], i, end = -1; for(i = 0; i < 900; i++){ var f = field(st, x, y), E = Math.hypot(f.x, f.y); if(E < 1) break; var h = 0.07 * s, f2 = field(st, x + f.x / E * h / 2, y + f.y / E * h / 2), E2 = Math.hypot(f2.x, f2.y); if(E2 < 1) break; x += f2.x / E2 * h; y += f2.y / E2 * h; L.push([x, y]); if(Math.abs(x) > far || Math.abs(y) > far) break; for(var j = 0; j < st.balls.length; j++) if(st.balls[j].q * s < 0 && Math.hypot(x - st.balls[j].x, y - st.balls[j].y) < RB){ end = j; break; } if(end >= 0) break; } return { L: L, end: end }; }
    st.balls.forEach(function(b){ if(b.q <= 0) return; var n = Math.round(PER * b.q), a0 = 0.13; for(var i = 0; i < n; i++){ var a = a0 + 2 * Math.PI * (i + 0.5) / n, t = trace(b.x + Math.cos(a) * RB, b.y + Math.sin(a) * RB, 1); out.push(t.L); if(t.end >= 0){ var e = t.L[t.L.length - 1], z = st.balls[t.end]; got[t.end].push(Math.atan2(e[1] - z.y, e[0] - z.x)); } } });
    st.balls.forEach(function(b, j){ if(b.q >= 0) return; var need = Math.round(-PER * b.q) - got[j].length, A = got[j].slice(); while(need-- > 0){ var a = 0.13; if(A.length){ A.sort(function(x, y){ return x - y; }); var g = -1, at = 0; A.forEach(function(v, i){ var w = (i + 1 < A.length ? A[i + 1] : A[0] + 2 * Math.PI) - v; if(w > g){ g = w; at = v + w / 2; } }); a = at; } A.push(Math.atan2(Math.sin(a), Math.cos(a))); var u = trace(b.x + Math.cos(a) * RB, b.y + Math.sin(a) * RB, -1); if(u.end < 0) /* one that leads back to a + ball is already drawn from there */ out.push(u.L.reverse()); } });
    return out;
  }

  /* ---- words */
  function num(x){ // three figures, with commas
    var v = M.sig(x, 3); if(!v) return '0'; if(Math.abs(v) < 100) return M.fmt(v, 3); return M.minus(String(Math.round(v))).replace(/\B(?=(\d{3})+$)/g, ',');
  }
  function sci(x){ var v = M.sig(x, 3), e = Math.floor(Math.log(Math.abs(v)) / Math.LN10 + 1e-9), m = String(+(v / Math.pow(10, e)).toFixed(2)); return m + ' × 10' + String(e).replace(/./g, function(c){ return { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }[c]; }); }
  function micro(F){ return M.fmt(F * 1e6, 3) + ' μN'; }
  function nC(q){ return (q > 0 ? '+' : q < 0 ? '−' : '') + M.fmt(Math.abs(q), 3) + ' nC'; }
  function cm(x){ return M.fmt(x, 3) + ' cm'; }
  function deg(x, y){ return Math.atan2(y, x) * 180 / Math.PI; }
  function apart(a, b){ var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
  var DIR8 = ['right', 'up and right', 'up', 'up and left', 'left', 'down and left', 'down', 'down and right'];
  function dirWord(x, y){ return DIR8[(Math.round(deg(x, y) / 45) + 8) % 8]; }
  function chain(st, brief){
    var q = parts(st), L = [], live = st.balls.map(function(b, i){ return { b: b, i: i, f: q.each[i] }; }).filter(function(z){ return z.b.q; });
    if(!live.length) return [{ t: 'no charge on any ball', role: 'off' }, { t: 'no field anywhere', role: 'sum' }];
    live.forEach(function(z, k){ L.push({ t: 'ball ' + (z.i + 1) + (brief || live.length > 2 ? ': ' + num(z.f.E) : z.b.q > 0 ? ' pushes away: ' + num(z.f.E) : ' pulls in: ' + num(z.f.E)), role: z.b.q > 0 ? 'pos' : 'neg', join: k ? '+' : undefined }); });
    L.push(zero(q) ? { t: live.length > 1 ? 'they cancel: about zero here' : 'about zero', role: 'sum' } : { t: (live.length > 1 ? (brief ? 'as arrows: ' : 'added as arrows: ') : 'field here: ') + num(q.total.E) + ' N/C' + (brief ? '' : ', ' + dirWord(q.total.x, q.total.y)), role: 'sum' }); return L;
  }
  function chainGo(st, q){ // tab 2, before the bead is let go
    var f = field(st, st.p.x, st.p.y), E = Math.hypot(f.x, f.y); if(E < 1) return [{ t: 'no field here', role: 'sum' }, { t: 'no force: it stays', role: 'force' }];
    return [{ t: 'field points ' + dirWord(f.x, f.y), role: 'sum' }, { t: q > 0 ? '+ goes along it' : '− goes against it', role: q > 0 ? 'pos' : 'neg' }, { t: 'force ' + dirWord(f.x * q, f.y * q) + ', ' + micro(E * Math.abs(q) * 1e-9), role: 'force' }];
  }
  var START = { one: { label: 'One ball', st: { balls: [{ q: 3, x: 0, y: 0 }], p: { x: 3, y: 2 } } }, unlike: { label: 'Unlike pair', st: { balls: [{ q: 4, x: -3.5, y: -1 }, { q: -4, x: 3.5, y: -1 }], p: { x: 0, y: 2.5 } } }, like: { label: 'Like pair', st: { balls: [{ q: 4, x: -3, y: -2 }, { q: 4, x: 3, y: -2 }], p: { x: 1, y: 0.8 } } }, uneven: { label: 'Big and small', st: { balls: [{ q: 5, x: -3, y: 0 }, { q: -1, x: 1.5, y: 0 }], p: { x: 4, y: 2 } } }, three: { label: 'Three balls', st: { balls: [{ q: 3, x: -3.5, y: -2 }, { q: 3, x: 3.5, y: -2 }, { q: -3, x: 0, y: 3 }], p: { x: 0, y: 0 } } }, four: { label: 'Four corners', st: { balls: [{ q: 3, x: -3.5, y: 2.5 }, { q: -3, x: 3.5, y: 2.5 }, { q: 3, x: 3.5, y: -2.5 }, { q: -3, x: -3.5, y: -2.5 }], p: { x: 1.5, y: 0 } } } };
  function start(k){ return clone(START[k].st); }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'arrow', label: 'Draw the total' }, { value: 'zero', label: 'Find the zero spot' }, { value: 'change', label: 'What changes the field?' }, { value: 'single', label: 'One charge' }, { value: 'line', label: 'Two on a line' }, { value: 'corner', label: 'Two at an angle' }, { value: 'force', label: 'Force on a charge' }];
  var T = 'electric-field';
  function base(type, o){ o.type = type; o.topic = T; return o; }
  function numeric(key, unit, slips, rel){ return { cell: M.cell(key, rel || 0.025, slips), unit: unit }; }
  function half(r, a, b){ return a + 0.5 * r.int(0, Math.round((b - a) * 2)); }
  function sgn(r){ return r() < 0.5 ? -1 : 1; }
  function eq(q, rr){ return '(8.99 × 10⁹)(' + M.fmt(Math.abs(q), 3) + ' × 10⁻⁹) / (' + M.fmt(rr / 100, 3) + ')²'; }
  function away(b){ return b.q > 0 ? 'away from' : 'toward'; }
  var GEN = {
    arrow: function(r){
      for(;;){
        var n = r.pick([2, 2, 2, 3]), st = { balls: [], p: { x: half(r, -1.5, 1.5), y: half(r, -1, 1) } }, i, ok = true; for(i = 0; i < n; i++) st.balls.push({ q: sgn(r) * r.int(1, 5), x: half(r, -5, 5), y: half(r, -3.5, 3.5) });
        st.balls.forEach(function(b, k){ var d = Math.hypot(b.x - st.p.x, b.y - st.p.y); if(d < 2.4 || d > 5.5) ok = false; for(var j = 0; j < k; j++) if(Math.hypot(b.x - st.balls[j].x, b.y - st.balls[j].y) < 2) ok = false; }); if(!ok) continue;
        var q = parts(st), t = q.total, big = q.each.reduce(function(a, f){ return f.E > a.E ? f : a; }); if(t.E < 0.3 * q.max || q.each.some(function(f){ return f.E < 0.18 * q.max; })) continue;
        var A = deg(t.x, t.y), S = [], un = function(f){ return field({ balls: st.balls.map(f) }, st.p.x, st.p.y); }, put = function(v, why){ var d = deg(v.x, v.y); if(Math.hypot(v.x, v.y) > 1 && apart(d, A) > 32 && !S.some(function(z){ return apart(z.a, d) < 16; })) S.push({ a: d, why: why }); };
        put({ x: -t.x, y: -t.y }, 'That is exactly backwards. The field points the way a positive charge would be pushed.');
        put(un(function(b){ return { q: Math.abs(b.q), x: b.x, y: b.y }; }), 'That has every ball pushing away. A negative ball pulls: its arrow points toward it.');
        put(un(function(b){ return { q: b.q > 0 ? 1 : -1, x: b.x, y: b.y }; }), 'That gives each ball the same charge. A bigger charge makes a longer arrow.');
        put(big, 'That is the strongest arrow alone. The other ball counts too, however weak it is.');
        q.each.forEach(function(f, k){ put(f, 'That is the arrow of ball ' + (k + 1) + ' alone. Add the others to it, tip to tail.'); });
        return base('arrow', { st: st, key: A, tol: 15, slips: S, practice: '2', level: 'analyze', diff: n > 2 ? 3 : 2, text: 'Which way does the total field point here?', todo: 'Turn the arrow by its tip, then press Check. Only the direction counts.',
          hints: ['Think of one arrow for each ball. Away from a + ball, toward a − ball. Closer or more charge means longer.', st.balls.map(function(b, k){ return 'Ball ' + (k + 1) + ': about ' + num(M.sig(q.each[k].E, 2)) + ' N/C, ' + dirWord(q.each[k].x, q.each[k].y) + '.'; }).join(' ')],
          solution: st.balls.map(function(b, k){ return 'Ball ' + (k + 1) + ' (' + nC(b.q) + ', ' + cm(q.each[k].r) + ' away): ' + num(q.each[k].E) + ' N/C, ' + away(b) + ' it.'; }).concat('Added tip to tail: ' + num(t.E) + ' N/C, ' + dirWord(t.x, t.y) + '.') });
      }
    },
    zero: function(r){
      for(;;){
        var a = r.int(1, 9) * sgn(r), b = r.int(1, 9) * sgn(r), d = half(r, 3, 9), x1 = half(r, -5, 1), x2 = x1 + d, k = Math.sqrt(Math.abs(a / b)), x0, like = a * b > 0; if(Math.abs(a) === Math.abs(b) && !(like && r() < 0.3)) continue; if(x2 > 5) continue;
        if(like) x0 = x1 + d * k / (1 + k); else x0 = Math.abs(a) < Math.abs(b) ? x1 - d * k / (1 - k) : x2 + d / (k - 1); if(Math.abs(x0) > 6.2 || Math.abs(x0 - x1) < 1.35 || Math.abs(x0 - x2) < 1.35) continue;
        var from = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5].filter(function(z){ return Math.abs(z - x1) > 1.5 && Math.abs(z - x2) > 1.5 && Math.abs(z - x0) > 0.7; })[0]; if(from == null) continue; // where the point starts
        var sm = Math.abs(a) < Math.abs(b) ? 1 : 2, D1 = Math.abs(x0 - x1), D2 = Math.abs(x0 - x2);
        return base('zero', { st: { balls: [{ q: a, x: x1, y: 0 }, { q: b, x: x2, y: 0 }], p: { x: from, y: 0 } }, x: x0, key: x0, tol: 0.35, like: like, small: sm, practice: '2', level: 'analyze', diff: 3, text: 'Where on this line is the field zero?', todo: 'The balls are ' + cm(d) + ' apart. Drag the point there (within 3 mm), then press Check.',
          hints: ['The two arrows must point opposite ways and be equally long. ' + (like ? 'For like charges that happens only between the balls.' : 'For unlike charges they point the same way between the balls, so look outside.'), Math.abs(a) === Math.abs(b) ? 'Equal charges need equal distances.' : 'It is closer to the smaller charge. The distances must be in the ratio √(' + Math.max(Math.abs(a), Math.abs(b)) + ' / ' + Math.min(Math.abs(a), Math.abs(b)) + ') = ' + M.fmt(Math.max(k, 1 / k), 3) + '.'],
          solution: [like ? 'Like charges: the arrows are opposite only between the balls.' : 'Unlike charges: the arrows are opposite only outside the balls, on the side of the smaller charge.', 'Equal lengths need |q₁| / r₁² = |q₂| / r₂², so r₁ / r₂ = √(' + Math.abs(a) + ' / ' + Math.abs(b) + ') = ' + M.fmt(k, 3) + '.', 'That is ' + cm(D1) + ' from ball 1 and ' + cm(D2) + ' from ball 2.'] });
      }
    },
    change: function(r){
      for(;;){
        var x = half(r, 2, 4), q = sgn(r) * r.int(1, 5), kind = r.pick(['far', 'near', 'charge', 'both', 'test', 'flip', 'mirror', 'mirror2', 'beside']), a = { balls: [{ q: q, x: -x, y: 0 }], p: { x: 0, y: 0 } }, b = clone(a), n = r.pick([2, 3]), m = r.pick([2, 3, 4]), E = parts(a).total.E, t, why, f;
        if(kind === 'far'){ if(x * n > 6.5) continue; b.balls[0].x = -x * n; t = 'The ball is moved to ' + (n === 2 ? 'twice' : 'three times') + ' the distance.'; f = 1 / n / n; why = 'The field goes as 1/r². ' + n + ' times the distance gives 1/' + n * n + ' of the field.'; }
        else if(kind === 'near'){ if(x / 2 < 1.2) continue; n = 2; b.balls[0].x = -x / 2; t = 'The ball is moved to half the distance.'; f = 4; why = 'The field goes as 1/r². Half the distance gives 4 times the field.'; }
        else if(kind === 'charge'){ b.balls[0].q = q * m; t = 'The ball’s charge is made ' + m + ' times as large.'; f = m; why = 'The field goes as the source charge: ' + m + ' times the charge, ' + m + ' times the field.'; }
        else if(kind === 'both'){ if(x * n > 6.5) continue; b.balls[0].q = q * m; b.balls[0].x = -x * n; t = 'The ball’s charge is made ' + m + ' times as large, and it is moved to ' + (n === 2 ? 'twice' : 'three times') + ' the distance.'; f = m / n / n; why = m + ' times for the charge and 1/' + n * n + ' for the distance.'; }
        else if(kind === 'test'){ t = r.pick(['A test charge at the point is swapped for one ' + m + ' times as large.', 'The test charge at the point is swapped for a negative one of the same size.', 'The test charge at the point is taken away.']); f = 1; why = 'The field is made by the ball, not by the test charge. The force on the test charge changes, the field does not.'; }
        else if(kind === 'flip'){ b.balls[0].q = -q; t = 'The ball’s charge changes sign, and keeps its size.'; f = 1; why = 'The size depends on |q| and r, which are the same. Only the direction turns around.'; }
        else if(kind === 'mirror'){ b.balls.push({ q: q, x: x, y: 0 }); t = 'An identical ball is put on the other side of the point, at the same distance.'; f = 0; why = 'The two arrows are equally long and point opposite ways, so they cancel.'; }
        else if(kind === 'mirror2'){ b.balls.push({ q: -q, x: x, y: 0 }); t = 'A ball with the opposite charge is put on the other side of the point, at the same distance.'; f = 2; why = 'One ball pushes and the other pulls, the same way. The two equal arrows add.'; }
        else { b.balls.push({ q: q, x: 0, y: x }); t = 'An identical ball is put above the point, at the same distance.'; f = Math.SQRT2; why = 'Two equal arrows at a right angle: √(1² + 1²) = 1.41 times one of them.'; }
        E = M.sig(E, 3); var key = num(E * f); if(num(parts(b).total.E) !== key) continue; // the picture shows the true field, so the rounded sum must match it
        var opts = [{ key: 'k', t: key + ' N/C', f: f }]; M.shuffle(r, [1, 2, 0, 4, 1 / 4, 1 / 2, 3, 1 / 9, 1 / 3, m, 1 / n, m / n, m * n, 1 / n / n]).concat([5, 6]).forEach(function(g){ var s = num(E * g) + ' N/C'; if(opts.length < 4 && !opts.some(function(o){ return o.t === s; })) opts.push({ key: 'x' + opts.length, t: s, f: g }); });
        // the two slips people really make come first
        var want = { far: [1 / n, 1], near: [2, 1], charge: [m * m, 1], both: [m / n, m], test: [m, 0], flip: [0, 2], mirror: [2, 1], mirror2: [0, 1], beside: [2, 1] }[kind]; want.forEach(function(g, i){ var s = num(E * g) + ' N/C'; if(!opts.some(function(o){ return o.t === s; })) opts[i + 1] = { key: 'x' + (i + 1), t: s, f: g }; });
        return base('change', { st: a, after: b, kind: kind, factor: f, E: E, answer: 'k', options: M.shuffle(r, opts), practice: '6', level: 'analyze', diff: kind === 'both' || kind === 'beside' ? 3 : 2, text: 'The field at the point is ' + num(E) + ' N/C. ' + t + ' How strong is the field at the point now?', todo: 'Compare. You do not need the charge or the distance.',
          hints: ['E = k|q| / r². The q is the charge that makes the field, and r is its distance from the point.', /mirror|beside/.test(kind) ? 'Draw both arrows at the point. Do they point the same way, opposite ways, or at a right angle?' : 'Which of q and r changed, and by what factor? Remember that r is squared.'], solution: [why, num(E) + (f === 1 ? ' N/C stays ' : f === 0 ? ' − ' + num(E) + ' = ' : ' × ' + M.fmt(f, 3) + ' = ') + key + ' N/C.'] });
      }
    },
    single: function(r){
      var q = half(r, 1, 9) * sgn(r), d = half(r, 2, 10), E = k1() * Math.abs(q) / d / d, ask = r() < 0.7 ? 'E' : 'q', Es = M.sig(E, 3), st = { balls: [{ q: q, x: -d / 2, y: 0 }], p: { x: d / 2, y: 0 } };
      if(ask === 'E') return base('single', { st: st, ask: ask, r: d, key: E, num: numeric(E, 'N/C', [{ value: E * d / 100, why: 'You divided by r once. Square the distance.' }, { value: E / 1e4, why: 'Change centimeters to meters before you square them.' }, { value: E / 100, why: 'Change centimeters to meters: ' + cm(d) + ' is ' + M.fmt(d / 100, 3) + ' m.' }, { value: E * 1e9, why: 'You left out the “nano”. 1 nC is 10⁻⁹ C.' }, { value: E * 4, why: 'Use the whole distance from the ball to the point.' }]), practice: '4', level: 'apply', diff: 2, text: 'A ball carries ' + nC(q) + '. How strong is its field at the point, ' + cm(d) + ' away?', todo: 'Give the size in N/C. You can type 1.8e4 or 18000.',
        hints: ['E = k|q| / r², with k = 8.99 × 10⁹ N·m²/C².', 'q = ' + M.fmt(Math.abs(q), 3) + ' × 10⁻⁹ C and r = ' + M.fmt(d / 100, 3) + ' m, so r² = ' + sci(d * d / 1e4) + ' m².'], solution: ['E = ' + eq(q, d) + ' = ' + sci(E) + ' N/C.', 'It points ' + (q > 0 ? 'away from the ball, because the ball is positive.' : 'toward the ball, because the ball is negative.')] });
      return base('single', { st: st, ask: ask, r: d, key: Math.abs(q), num: numeric(Math.abs(q), 'nC', [{ value: Math.abs(q) / (d / 100), why: 'You used r once. Square the distance.' }, { value: Math.abs(q) * 1e4, why: 'Change centimeters to meters before you square them.' }]), practice: '4', level: 'apply', diff: 3, text: 'At the point, ' + cm(d) + ' from the ball, the field is ' + num(Es) + ' N/C. How much charge is on the ball?', todo: 'Give the size in nC.',
        hints: ['Turn E = k|q| / r² around: |q| = E r² / k.', 'r = ' + M.fmt(d / 100, 3) + ' m, so r² = ' + sci(d * d / 1e4) + ' m².'], solution: ['|q| = E r² / k = (' + num(Es) + ')(' + M.fmt(d / 100, 3) + ')² / (8.99 × 10⁹) = ' + sci(Math.abs(q) * 1e-9) + ' C.', 'That is ' + M.fmt(Math.abs(q), 3) + ' nC.'] });
    },
    line: function(r){
      for(;;){
        var xs = M.shuffle(r, [half(r, -5.5, -2), half(r, -1.5, 1.5), half(r, 2, 5.5)]), a = r.int(1, 6) * sgn(r), b = r.int(1, 6) * sgn(r), st = { balls: [{ q: a, x: xs[0], y: 0 }, { q: b, x: xs[1], y: 0 }], p: { x: xs[2], y: 0 } }, q = parts(st), t = q.total.x, E1 = q.each[0], E2 = q.each[1]; if(E1.r < 1.9 || E2.r < 1.9 || Math.abs(xs[0] - xs[1]) < 1.9) continue; if(Math.abs(t) < 0.12 * q.max || Math.min(E1.E, E2.E) < 0.08 * q.max) continue;
        var same = E1.x * E2.x > 0, dir = t > 0 ? 'right' : 'left', d12 = Math.abs(xs[0] - xs[1]), w = function(f){ return f.x > 0 ? 'right' : 'left'; };
        return base('line', { st: st, key: { v: Math.abs(t), dir: dir }, num: numeric(Math.abs(t), 'N/C', [{ value: Math.abs(Math.abs(E1.x) + (same ? -1 : 1) * Math.abs(E2.x)), why: same ? 'You subtracted. Here both arrows point the same way, so they add.' : 'You added the sizes. Here the arrows point opposite ways, so subtract.' }, { value: E1.E, why: 'That is ball 1 alone. Ball 2 makes a field here too.' }, { value: E2.E, why: 'That is ball 2 alone. Ball 1 makes a field here too.' }, { value: k1() * Math.abs(a + b) / d12 / d12, why: 'That uses the distance between the balls. Use the distance from each ball to the point.' }]), r1: E1.r, r2: E2.r, practice: '3', level: 'analyze', diff: 3, text: 'Ball 1 is ' + cm(E1.r) + ' from the point and ball 2 is ' + cm(E2.r) + ' from it. What is the total field at the point?', todo: 'Give the size in N/C and the direction.',
          hints: ['Find the field of each ball at the point. Then ask which way each arrow points: away from +, toward −.', 'Ball 1: ' + num(E1.E) + ' N/C to the ' + w(E1) + '. Now ball 2.'], solution: ['Ball 1: ' + eq(a, E1.r) + ' = ' + num(E1.E) + ' N/C, to the ' + w(E1) + '.', 'Ball 2: ' + eq(b, E2.r) + ' = ' + num(E2.E) + ' N/C, to the ' + w(E2) + '.', (same ? 'Same way, so add: ' : 'Opposite ways, so subtract: ') + num(Math.max(E1.E, E2.E)) + (same ? ' + ' : ' − ') + num(Math.min(E1.E, E2.E)) + ' = ' + num(Math.abs(t)) + ' N/C, to the ' + dir + (num(+num(Math.max(E1.E, E2.E)).replace(/,/g, '') + (same ? 1 : -1) * +num(Math.min(E1.E, E2.E)).replace(/,/g, '')) === num(Math.abs(t)) ? '.' : ' (subtracted before rounding).'.replace('subtracted', same ? 'added' : 'subtracted'))] });
      }
    },
    corner: function(r){
      for(;;){
        var st, a, b, sym = r() < 0.4, sol, q, key, sl, h2;
        if(sym){ var tr = r.pick([[3, 4], [4, 3], [1.5, 2], [2, 1.5]]), w = tr[0], h = tr[1] * (r() < 0.5 ? 1 : -1), R = Math.hypot(w, h), c0 = -h / 2; a = half(r, 1, 6); b = r() < 0.6 ? a : -a; if(r() < 0.5){ a = -a; b = -b; } st = { balls: [{ q: a, x: -w, y: c0 }, { q: b, x: w, y: c0 }], p: { x: 0, y: c0 + h } }; q = parts(st); var e = q.each[0].E, s = (a === b ? Math.abs(h) : w) / R; key = q.total.E;
          sl = [{ value: 2 * e, why: 'You added the sizes. The arrows are not parallel, so add their parts.' }, { value: 2 * e * (a === b ? w : Math.abs(h)) / R, why: 'Those are the parts that cancel. Keep the other ones.' }, { value: 0, why: 'Only some of the parts cancel.' }, { value: e, why: 'That is one ball alone.' }]; h2 = 'Each ball makes ' + num(e) + ' N/C. The ' + (a === b ? 'sideways' : 'up and down') + ' parts cancel. The other part is ' + M.fmt(s, 3) + ' of each arrow.';
          sol = ['Each distance is ' + cm(R) + ', so each field is ' + eq(a, R) + ' = ' + num(e) + ' N/C.', 'The ' + (a === b ? 'sideways' : 'up and down') + ' parts cancel. The ' + (a === b ? 'up and down' : 'sideways') + ' part of each is ' + M.fmt(a === b ? Math.abs(h) : w, 3) + '/' + M.fmt(R, 3) + ' of it: ' + num(e * s) + ' N/C.', 'Two of them: ' + num(key) + ' N/C, ' + dirWord(q.total.x, q.total.y) + '.']; }
        else { a = r.int(1, 6) * sgn(r); b = r.int(1, 6) * sgn(r); var X = half(r, 2, 5) * sgn(r), Y = half(r, 2, 5) * sgn(r), px = -X / 2, py = -Y / 2; st = { balls: [{ q: a, x: px + X, y: py }, { q: b, x: px, y: py + Y }], p: { x: px, y: py } }; q = parts(st); var e1 = q.each[0].E, e2 = q.each[1].E; if(Math.min(e1, e2) < 0.2 * Math.max(e1, e2)) continue; key = q.total.E;
          sl = [{ value: e1 + e2, why: 'You added the sizes. The arrows are at a right angle: use √(E₁² + E₂²).' }, { value: Math.abs(e1 - e2), why: 'You subtracted. The arrows are at a right angle: use √(E₁² + E₂²).' }, { value: e1, why: 'That is ball 1 alone.' }, { value: e2, why: 'That is ball 2 alone.' }, { value: e1 * e1 + e2 * e2, why: 'Take the square root at the end.' }]; h2 = 'Ball 1 makes ' + num(e1) + ' N/C along the line to it. Ball 2’s arrow is at a right angle to that.';
          sol = ['Ball 1: ' + eq(a, Math.abs(X)) + ' = ' + num(e1) + ' N/C.', 'Ball 2: ' + eq(b, Math.abs(Y)) + ' = ' + num(e2) + ' N/C, at a right angle.', 'Total: √(' + num(e1) + '² + ' + num(e2) + '²) = ' + num(key) + ' N/C, ' + dirWord(q.total.x, q.total.y) + '.']; }
        return base('corner', { st: st, sym: sym, key: key, show: true, num: numeric(key, 'N/C', sl), practice: '4', level: 'analyze', diff: 3, text: 'How strong is the total field at the point?', todo: 'The distances are on the picture. Give the size in N/C.', hints: ['Find the size of each field from its own distance. Then draw the two arrows and add them as arrows.', h2], solution: sol });
      }
    },
    force: function(r){
      var E = r.int(10, 99) * r.pick([100, 1000]), D = r.pick([['right', 1, 0], ['left', -1, 0], ['up', 0, 1], ['down', 0, -1]]), k = r(), el = k < 0.2, pr = !el && k < 0.3, q = el ? -1.602e-10 : pr ? 1.602e-10 : r.int(1, 9) * sgn(r), F = Math.abs(q) * 1e-9 * E, dir = q > 0 ? D[0] : { right: 'left', left: 'right', up: 'down', down: 'up' }[D[0]], who = el ? 'An electron' : pr ? 'A proton' : 'A bead with ' + nC(q), qs = el || pr ? '1.60 × 10⁻¹⁹' : M.fmt(Math.abs(q), 3) + ' × 10⁻⁹';
      return base('force', { st: { uni: { x: E * D[1], y: E * D[2] }, balls: [], p: { x: 0, y: 0 } }, q: q, key: { v: F, dir: dir }, num: numeric(F, 'N', [{ value: E / (Math.abs(q) * 1e-9), why: 'You divided. F = qE, so multiply.' }, { value: (Math.abs(q) * 1e-9) / E, why: 'You divided. F = qE, so multiply.' }, { value: Math.abs(q) * E, why: 'You left out the “nano”. 1 nC is 10⁻⁹ C.' }], 0.03), practice: '4', level: 'apply', diff: 2, text: who + ' is put where the field is ' + num(E) + ' N/C, pointing ' + D[0] + '. What force does it feel?', todo: el || pr ? 'Give the size in N, such as 3.2e-16, and the direction. e = 1.60 × 10⁻¹⁹ C.' : 'Give the size in N or μN, such as 3.6e-5 or 36 μN, and the direction.',
        hints: ['F = qE. The field is the force on each coulomb.', q > 0 ? 'A positive charge is pushed along the field.' : 'A negative charge is pushed against the field.'], solution: ['F = (' + qs + ' C)(' + num(E) + ' N/C) = ' + sci(F) + ' N' + (el || pr ? '' : ', or ' + micro(F)) + '.', 'It is ' + (q > 0 ? 'positive, so the force is along the field: ' : 'negative, so the force is against the field: ') + dir + '.'] });
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }

  function readN(raw, unit){ // null blank, NaN not a number. 18000 | 18,000 | 1.8e4 | 1.8 x 10^4 | 1.8 × 10⁴ | 36 μN | 18 kN/C
    var t = String(raw == null ? '' : raw).trim(), k = 1, m; if(!t) return null; t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function(s){ return '^' + s.replace(/./g, function(c){ return c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); }); }).replace(/[−–—]/g, '-').replace(/\s+/g, '');
    m = /(n\/c|v\/m|n|nc|c)$/i.exec(t.replace(/e-?\d+$/i, '')); var u = unit === 'N/C' ? /(k|m|μ|µ|u)?(n\/c|v\/m)$/i : unit === 'nC' ? /(n|μ|µ|u|m)?c$/i : /(k|m|μ|µ|u|n)?n$/i, z = u.exec(t);
    if(z){ var p = z[1] || ''; k = p === 'k' || p === 'K' ? 1e3 : p === 'm' ? 1e-3 : /[μµu]/i.test(p) && p ? 1e-6 : p === 'n' ? 1e-9 : 1; if(p === 'M') k = 1e6; t = t.slice(0, z.index); if(unit === 'nC') k *= 1e9; } else if(m) return NaN;
    if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); t = t.replace(',', '.').replace(/(\*|x|×|·)10\^?\(?([+-]?\d+)\)?$/i, 'e$2').replace(/^10\^\(?([+-]?\d+)\)?$/, '1e$1'); return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) ? +t * k : NaN;
  }
  function check(p, a){
    if(p.type === 'arrow'){ if(a == null || isNaN(a)) return { blank: true, why: ['Turn the arrow first.'] }; if(apart(a, p.key) <= p.tol) return { ok: true, why: [] }; var s = p.slips.filter(function(z){ return apart(z.a, a) <= 12; })[0]; return { ok: false, why: [s ? s.why : apart(a, p.key) < 35 ? 'Close. Compare the lengths again: the total leans toward the longer arrow.' : 'Not yet. Draw one arrow for each ball in your head, then add them tip to tail.'] }; }
    if(p.type === 'zero'){ if(a == null) return { blank: true, why: ['Drag the point first.'] }; if(Math.abs(a - p.x) <= p.tol + 1e-9) return { ok: true, why: [] }; var B = p.st.balls, mid = a > B[0].x && a < B[1].x; if(mid !== p.like) return { ok: false, why: [p.like ? 'Out here both balls push or pull the same way. The arrows cannot cancel.' : 'Between unlike balls both arrows point the same way. They cannot cancel here.'] }; var small = B[p.small - 1]; if(!p.like && (a < B[0].x) !== (p.x < B[0].x)) return { ok: false, why: ['On this side the larger charge is also the closer one, so it always wins.'] }; var f = one(B[0], a, 0).E, g = one(B[1], a, 0).E; return { ok: false, why: ['Here ball ' + (f > g ? 1 : 2) + ' makes the longer arrow. Move ' + (Math.abs(p.x - small.x) < Math.abs(a - small.x) ? 'closer to' : 'farther from') + ' ball ' + p.small + '.'] }; }
    if(p.type === 'change'){ if(!a) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] }; var o = p.options.filter(function(z){ return z.key === a; })[0]; return { ok: false, why: [p.kind === 'test' ? 'Does the test charge make this field? Think about what E = k|q| / r² uses for q.' : p.kind === 'flip' ? 'The sign sets the direction. Does it change the size?' : /mirror|beside/.test(p.kind) ? 'Draw both arrows at the point: away from +, toward −. Then add them.' : p.kind === 'charge' ? 'The charge is not squared in E = k|q| / r².' : o.f === p.factor * 1 ? '' : 'The distance is squared in E = k|q| / r². Try again with that.'] }; }
    var two = p.type === 'line' || p.type === 'force', v = two ? (a || {}).v : a, u = p.num.unit, x = readN(v, u), ok, g2; if(x == null) return { blank: true, why: ['Type a number in ' + u + '.'] }; if(isNaN(x)) return { blank: true, why: ['Type one number' + (u === 'N' ? ', such as 3.6e-5 or 36 μN.' : u === 'nC' ? ' in nC, such as 4.5.' : ', such as 1.8e4 or 18000.')] }; if(two && !a.dir) return { blank: true, why: ['Choose the direction too.'] };
    g2 = M.diagnose(p.num.cell, x); ok = g2.ok; var W = []; if(!ok) W.push(g2.why && !/percent|100 times/.test(g2.why) ? g2.why : p.type === 'force' ? 'The size is not right yet. Multiply the charge in coulombs by the field.' : p.type === 'single' ? 'Not yet. Put q in coulombs and r in meters, and square r.' : 'The size is not right yet. Find each ball’s field first, from its own distance.');
    if(two && a.dir !== p.key.dir) W.push(p.type === 'force' ? 'The direction is not right. A positive charge goes along the field, a negative one against it.' : 'The direction is not right. Which of the two arrows is longer, and which way does it point?');
    return { ok: ok && (!two || a.dir === p.key.dir), why: W, bad: { v: !ok, dir: two && a.dir !== p.key.dir } };
  }
  M.register('electricFieldLab', { RB: RB, RP: RP, MASS: MASS, QB: QB, NEAR: NEAR, START: START, start: start, clone: clone, one: one, field: field, parts: parts, zero: zero, fall: fall, lines: lines, num: num, sci: sci, micro: micro, nC: nC, cm: cm, deg: deg, apart: apart, dirWord: dirWord, chain: chain, chainGo: chainGo, TYPES: TYPES, generate: generate, readN: readN, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
