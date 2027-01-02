/* Circuit Lab model: CphMath.circuitLab (docs/tools-v2-circuit-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM:
   the page, the validator (scripts/lib/collegephysics-tool-checks/circuit-lab.mjs) and the test run this code.

   The board has 12 posts, 4 across (i) and 3 down (j), post n = 4j + i. An edge joins two neighbors: h<i><j> runs right from
   (i, j), v<i><j> runs down from it. The battery holds edge v01 for good, + at its upper post. Every other edge is empty or
   holds one part: { k: 'wire' | 'bulb' | 'res' | 'switch', R (res), open (switch), out (bulb unscrewed) }.
   A circuit is { V, parts: { edge: part } }.

     solve(st)        Kirchhoff's rules for any board: the currents at every free post add to zero (junction rule), solved for
                      the voltage of each post, so the drops around every loop add to zero (loop rule).
                      { state: 'ok' | 'open' | 'short', v: [volts or null], i: { edge: amps, + along the edge }, I, Req }
     junction(st, s)  the busiest post where the current splits: { node, into: [], out: [] } or null
     loops(st, s)     the ways round, + to -: [[{ e, dir }]], shortest first
     steps(st)        total resistance of a ladder, worked in words
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.CphMath;
  if(!M) return;
  var W = 4, H = 3, BAT = 'v01', PLUS = 4, MINUS = 8, RB = 10, RW = 1e-5, EPS = 1e-3, EDGES = {}, IDS = [];
  (function(){ var i, j; for(j = 0; j < H; j++) for(i = 0; i < W - 1; i++) add('h' + i + j, j * W + i, j * W + i + 1); for(j = 0; j < H - 1; j++) for(i = 0; i < W; i++) add('v' + i + j, j * W + i, (j + 1) * W + i); function add(id, a, b){ EDGES[id] = { id: id, a: a, b: b, i: +id[1], j: +id[2], hor: id[0] === 'h' }; IDS.push(id); } })();
  var SLOTS = IDS.filter(function(e){ return e !== BAT; }), VOLTS = [3, 4.5, 6, 9, 12], OHMS = [5, 10, 20, 30];
  // the order parts are numbered in: along the top, down each rung, back along the bottom
  var ORDER = ['v00', 'h00', 'v10', 'v11', 'h10', 'v20', 'v21', 'h20', 'v30', 'v31', 'h22', 'h12', 'h02', 'h01', 'h11', 'h21'];

  function clone(st){ var p = {}; Object.keys(st.parts).forEach(function(e){ var q = st.parts[e], o = {}; for(var k in q) o[k] = q[k]; p[e] = o; }); return { V: st.V, parts: p }; }
  function ohms(p){ if(!p) return Infinity; if(p.k === 'wire') return RW; if(p.k === 'switch') return p.open ? Infinity : RW; if(p.k === 'bulb') return p.out ? Infinity : RB; return p.R; }
  function isLoad(p){ return !!p && (p.k === 'bulb' || p.k === 'res'); }

  function solve(st){
    var g = [], E = [], n, v = [], cur = {}, k;
    for(n = 0; n < W * H; n++) g.push([]);
    SLOTS.forEach(function(id){ cur[id] = 0; var R = ohms(st.parts[id]); if(R < Infinity){ var e = EDGES[id]; E.push(id); g[e.a].push([e.b, 1 / R, R]); g[e.b].push([e.a, 1 / R, R]); } });
    function reach(from, only){ var seen = {}, q = [from]; seen[from] = 1; while(q.length) g[q.pop()].forEach(function(x){ if((!only || x[2] <= RW) && !seen[x[0]]){ seen[x[0]] = 1; q.push(x[0]); } }); return seen; }
    for(n = 0; n < W * H; n++) v.push(null);
    var up = reach(PLUS), dn = reach(MINUS);
    if(!up[MINUS]){ for(n in up) v[n] = st.V; for(n in dn) v[n] = 0; return { state: 'open', v: v, i: cur, I: 0, Req: Infinity }; }
    if(reach(PLUS, true)[MINUS]) return { state: 'short', v: v, i: cur, I: 0, Req: 0 }; // the breaker has opened
    // the junction rule at every free post: sum of (v_n - v_m) / R = 0
    var free = [], at = {}; for(n = 0; n < W * H; n++) if(up[n] && n !== PLUS && n !== MINUS){ at[n] = free.length; free.push(n); }
    var A = free.map(function(q){ var row = free.map(function(){ return 0; }).concat(0); g[q].forEach(function(x){ row[at[q]] += x[1]; if(x[0] === PLUS) row[free.length] += st.V * x[1]; else if(x[0] !== MINUS) row[at[x[0]]] -= x[1]; }); return row; });
    var N = free.length, c, r, m, t; for(c = 0; c < N; c++){ m = c; for(r = c + 1; r < N; r++) if(Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; t = A[c]; A[c] = A[m]; A[m] = t; for(r = c + 1; r < N; r++){ var f = A[r][c] / A[c][c]; if(f) for(k = c; k <= N; k++) A[r][k] -= f * A[c][k]; } }
    var x = []; for(r = N - 1; r >= 0; r--){ t = A[r][N]; for(k = r + 1; k < N; k++) t -= A[r][k] * x[k]; x[r] = t / A[r][r]; }
    v[PLUS] = st.V; v[MINUS] = 0; free.forEach(function(q, z){ v[q] = x[z]; });
    var I = 0; E.forEach(function(id){ var e = EDGES[id]; if(v[e.a] == null || v[e.b] == null) return; var y = (v[e.a] - v[e.b]) / ohms(st.parts[id]); if(Math.abs(y) < 1e-4) y = 0; cur[id] = y; if(e.a === PLUS) I += y; if(e.b === PLUS) I -= y; });
    return { state: 'ok', v: v, i: cur, I: I, Req: st.V / I };
  }
  function power(st, s, e){ var p = st.parts[e]; return isLoad(p) ? s.i[e] * s.i[e] * (p.k === 'bulb' ? RB : p.R) : 0; }
  function drop(st, s, e){ var p = st.parts[e]; return isLoad(p) ? Math.abs(s.i[e]) * (p.k === 'bulb' ? RB : p.R) : 0; }
  function bulbs(st){ return ORDER.filter(function(e){ return st.parts[e] && st.parts[e].k === 'bulb'; }); }
  function loads(st){ return ORDER.filter(function(e){ return isLoad(st.parts[e]); }); }
  function nameOf(st, e){ var p = st.parts[e]; return e === BAT ? 'the battery' : !p ? 'the gap' : p.k === 'bulb' ? 'bulb ' + (bulbs(st).indexOf(e) + 1) : p.k === 'res' ? 'the ' + p.R + ' Ω resistor' : p.k === 'switch' ? 'the switch' : 'the wire'; }

  /* ---- what the picture points at */
  function junction(st, s){
    var best = null; if(s.state !== 'ok') return null;
    for(var n = 0; n < W * H; n++){ var into = [], out = []; if(n === PLUS) into.push(s.I); if(n === MINUS) out.push(s.I);
      IDS.forEach(function(id){ var y = s.i[id]; if(!y || Math.abs(y) < EPS) return; var e = EDGES[id]; if(e.a === n) (y > 0 ? out : into).push(Math.abs(y)); if(e.b === n) (y > 0 ? into : out).push(Math.abs(y)); });
      if(into.length && out.length > 1){ var t = into.reduce(function(a, b){ return a + b; }, 0); if(!best || t > best.t + 1e-6) best = { node: n, into: into, out: out.sort(function(a, b){ return b - a; }), t: t }; } }
    return best;
  }
  function loops(st, s){
    var out = []; if(s.state !== 'ok') return out;
    (function walk(n, path, seen){ if(out.length >= 40) return; if(n === MINUS){ out.push(path); return; }
      ORDER.forEach(function(id){ var e = EDGES[id], y = s.i[id], m; if(!y || Math.abs(y) < EPS) return; if(e.a === n && y > 0) m = e.b; else if(e.b === n && y < 0) m = e.a; else return; if(seen[m]) return; var z = {}; for(var k in seen) z[k] = 1; z[m] = 1; walk(m, path.concat({ e: id, dir: e.a === n ? 1 : -1 }), z); });
    })(PLUS, [], (function(){ var z = {}; z[PLUS] = 1; return z; })());
    return out.sort(function(a, b){ return a.length - b.length; });
  }

  /* ---- words. A = amps to two decimals, volts to one */
  function amps(x){ return M.fixed(x, 2) + ' A'; }
  function volts(x){ return M.fixed(x, 1) + ' V'; }
  function ohm(x){ return M.fmt(x, 3) + ' Ω'; }
  // two decimals may miss the total by 0.01: then the line says so
  function parts(j){ var o = j.out.map(function(x){ return M.fixed(x, 2); }), a = sum(o.map(Number)), b = sum(j.into.map(function(x){ return +M.fixed(x, 2); })); return o.join(' + ') + ' A' + (Math.abs(a - b) > 0.001 ? ' (rounded)' : ''); }
  function chain(st, s, brief){ // the junction rule, now; brief on a phone
    if(s.state === 'short') return [{ t: 'wire alone joins + to −', role: 'v' }, { t: 'nothing limits the current', role: 'i' }, { t: 'the breaker opens', role: 'off' }];
    if(brief && s.state === 'ok'){ var b = junction(st, s); return b ? [{ t: b.into.map(amps).join(' + ') + ' in', role: 'i' }, { t: 'splits ' + parts(b), role: 'i' }, { t: amps(s.I) + ' comes back', role: 'i' }] : [{ t: 'one path', role: 'off' }, { t: 'the same ' + amps(s.I) + ' everywhere', role: 'i' }, { t: 'none used up', role: 'i' }]; }
    if(s.state === 'open') return [{ t: 'there is a gap', role: 'off' }, { t: 'no way back to the battery', role: 'off' }, { t: 'no charge flows anywhere', role: 'i' }];
    var j = junction(st, s); if(!j) return [{ t: 'one path', role: 'off' }, { t: amps(s.I) + ' in every part of it', role: 'i' }, { t: amps(s.I) + ' comes back: none is used up', role: 'i' }];
    return [{ t: j.into.map(amps).join(' and ') + ' reaches the junction', role: 'i' }, { t: 'it splits: ' + parts(j), role: 'i' }, { t: amps(s.I) + ' comes back to the battery', role: 'i' }];
  }
  function ledger(st, s, L, upto){ // the loop rule for one way round, as far as part number `upto`
    var parts = [{ t: '+' + volts(st.V) + ' in the battery', role: 'v' }], left = st.V; L.forEach(function(q, k){ if(k > upto || !isLoad(st.parts[q.e])) return; var d = drop(st, s, q.e); left -= d; parts.push({ t: '−' + volts(d) + ' in ' + nameOf(st, q.e), role: st.parts[q.e].k }); });
    parts.push({ t: Math.abs(left) < 0.05 ? '0 V left' : volts(left) + ' left', role: 'left' }); return parts;
  }

  /* ---- starting boards */
  function board(V, o){ var st = { V: V, parts: {} }; o.split(' ').forEach(function(t){ if(!t) return; var q = t.split(':'), x = q[1] || 'w'; st.parts[q[0]] = x === 'w' ? { k: 'wire' } : x === 'b' ? { k: 'bulb' } : x === 's' ? { k: 'switch', open: false } : x === 'o' ? { k: 'switch', open: true } : { k: 'res', R: +x }; }); return st; }
  var START = { one: { label: 'One bulb', st: board(9, 'v00 h00 h10 v20:b v21 h12 h02') }, series: { label: 'Series', st: board(9, 'v00 h00:b h10 h20:b v30 v31 h22 h12 h02') }, parallel: { label: 'Parallel', st: board(9, 'v00 h00 v10:b v11 h10 v20:b v21 h02 h12') }, mixed: { label: 'Mixed', st: board(9, 'v00 h00:b v10:b v11 h10 h20 v30:b v31 h22 h12 h02') }, uneven: { label: 'Unequal branches', st: board(12, 'v00 h00 v10:20 v11 h10 v20:b v21 h20 v30:5 v31:5 h22 h12 h02') }, sw: { label: 'With a switch', st: board(9, 'v00 h00:b v10:b v11 h10:o h20 v30:b v31 h22 h12 h02') }, bridge: { label: 'Bridge', st: board(12, 'v00 h00 h10:5 v10:20 h11:b v20:b v11:10 v21:20 h12 h02') } };
  function start(k){ return clone(START[k].st); }

  /* ================================================================ random ladders for Test yourself: a line out along the top, one
     to three rungs, a line back along the bottom */
  function ladder(r, o){
    for(var guard = 0; guard < 400; guard++){
      var last = o.last || r.pick([2, 3, 3]), rungs = [], i, st = { V: o.V || r.pick(o.volts || [6, 9, 12]), parts: {} };
      for(i = 1; i < last; i++) if(r() < 0.6) rungs.push(i); rungs.push(last); if(o.rungs && o.rungs.indexOf(rungs.length) < 0) continue;
      st.parts.v00 = { k: 'wire' }; for(i = 0; i < last; i++){ st.parts['h' + i + '0'] = { k: 'wire' }; st.parts['h' + i + '2'] = { k: 'wire' }; } rungs.forEach(function(c){ st.parts['v' + c + '0'] = { k: 'wire' }; st.parts['v' + c + '1'] = { k: 'wire' }; });
      var n = r.pick(o.n), left = n, put = function(e){ st.parts[e] = r() < (o.res || 0) ? { k: 'res', R: r.pick(o.ohms || OHMS) } : { k: 'bulb' }; left--; };
      if(n < rungs.length) continue; rungs.forEach(function(c){ put('v' + c + r.pick([0, 1])); });
      var room = Object.keys(st.parts).filter(function(e){ return st.parts[e].k === 'wire' && e !== 'v00'; }); room = M.shuffle(r, room); while(left > 0 && room.length) put(room.pop());
      if(left) continue; st.rungs = rungs; var s = solve(st); if(s.state !== 'ok') continue; if(!o.ok || o.ok(st, s)) return st;
    }
    throw new Error('no circuit found');
  }
  function rOf(st, list){ return list.map(function(e){ return st.parts[e]; }).filter(isLoad).map(function(p){ return p.k === 'bulb' ? RB : p.R; }); }
  function sum(a){ return a.reduce(function(x, y){ return x + y; }, 0); }
  function rungOf(c){ return ['v' + c + '0', 'v' + c + '1']; }
  function lineTo(rungs, k){ var a = k ? rungs[k - 1] : 0, out = [], i; for(i = a; i < rungs[k]; i++) out.push('h' + i + '0', 'h' + i + '2'); return out; }
  function add(list){ return list.length > 1 ? list.join(' + ') + ' = ' + M.fmt(sum(list), 3) + ' Ω' : M.fmt(list[0], 3) + ' Ω'; }
  function steps(st){ // from the far end back to the battery
    var g = st.rungs, out = [], k = g.length - 1, far = rOf(st, rungOf(g[k])).concat(rOf(st, lineTo(g, k))), X = sum(far);
    if(!k){ out.push(far.length > 1 ? 'One path, so the resistances add: ' + add(far) + '.' : 'One path with ' + add(far) + ' in it.'); return { text: out, R: X }; }
    if(far.length > 1) out.push('The far branch is in series: ' + add(far) + '.');
    for(k = k - 1; k >= 0; k--){ var b = rOf(st, rungOf(g[k])), B = sum(b), t = rOf(st, lineTo(g, k)), P = 1 / (1 / X + 1 / B); var one = k === g.length - 2; if(b.length > 1) out.push((one ? far.length > 1 ? 'The branch next to it' : 'One branch' : 'The next branch back') + ' is in series: ' + add(b) + '.'); out.push((one ? 'The two branches are in parallel: 1/' : 'That and the next branch back are in parallel: 1/') + M.fmt(X, 3) + ' + 1/' + M.fmt(B, 3) + ' = 1/' + M.fmt(P, 3) + ', so ' + ohm(P) + '.'); X = P; if(t.length){ out.push('Add what is in line with them: ' + [M.fmt(P, 3)].concat(t).join(' + ') + ' = ' + ohm(P + sum(t)) + '.'); X = P + sum(t); } }
    return { text: out, R: X };
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'rank', label: 'Rank the bulbs' }, { value: 'change', label: 'Predict the change' }, { value: 'junction', label: 'Current at a junction' }, { value: 'loop', label: 'Voltage around a loop' }, { value: 'solve', label: 'Solve the circuit' }, { value: 'build', label: 'Build it' }];
  var T1 = 'series-parallel', T2 = 'kirchhoffs-rules';
  function base(type, topic, o){ o.type = type; o.topic = topic; return o; }
  function order(st, val){ // "1 = 2 > 3" from a brightness for each bulb
    var b = bulbs(st).map(function(e, i){ return { n: i + 1, p: val(e, i) }; }).sort(function(x, y){ return Math.abs(x.p - y.p) < 1e-3 * (Math.abs(x.p) + Math.abs(y.p)) ? x.n - y.n : y.p - x.p; }), t = '' + b[0].n;
    for(var i = 1; i < b.length; i++) t += (Math.abs(b[i].p - b[i - 1].p) < 1e-3 * (Math.abs(b[i].p) + Math.abs(b[i - 1].p)) ? ' = ' : ' > ') + b[i].n; return t;
  }
  function halves(st){ // "it splits in half at every junction", a common wrong rule
    var g = st.rungs, I = 1, c = {}; g.forEach(function(q, k){ lineTo(g, k).forEach(function(e){ c[e] = I; }); if(k < g.length - 1) I /= 2; rungOf(q).forEach(function(e){ c[e] = I; }); }); return c;
  }
  function depth(st){ // how far along the way round: "the first bulb uses some up"
    var c = {}; ORDER.forEach(function(e, i){ c[e] = 100 - i; }); return c;
  }
  function numeric(key, unit, slips, rel, abs){ return { cell: M.cell(key, rel, slips, abs), unit: unit }; }
  function lit(s, e){ return Math.abs(s.i[e]) > EPS; }

  var GEN = {
    rank: function(r){
      for(;;){
        var st = ladder(r, { n: [3, 3, 4], rungs: [1, 2, 2, 3] }), s = solve(st), b = bulbs(st), key = order(st, function(e){ return power(st, s, e); }), hv = halves(st), dp = depth(st);
        var lv = b.map(function(e){ return Math.abs(s.i[e]); }).sort(function(x, y){ return x - y; }); if(lv.some(function(x, i){ return i && x - lv[i - 1] > 1e-6 && x / lv[i - 1] < 1.2; })) continue;
        if(st.rungs.length === 1 && r() < 0.7) continue;
        var opts = [{ key: key, t: key }], push = function(k, why){ if(opts.length < 4 && !opts.some(function(o){ return o.key === k; })) opts.push({ key: k, t: k, why: why }); };
        push(order(st, function(e){ return dp[e]; }), 'That makes each bulb use up some of the current. Current is not used up: whatever goes into a bulb comes out of it.');
        push(order(st, function(){ return 1; }), 'All equal would need the same current in every bulb. Here the current splits at a junction.');
        push(order(st, function(e){ return hv[e]; }), 'That splits the current in half at each junction. The branch with less resistance takes more.');
        push(order(st, function(e){ return -power(st, s, e); }), 'That is the wrong way round. More current through the same kind of bulb makes it brighter.');
        var g = 0; while(opts.length < 4 && g++ < 60){ var o2 = {}; b.forEach(function(e){ o2[e] = r.int(1, b.length); }); push(order(st, function(e){ return o2[e]; }), 'Follow the current from the battery. Bulbs on the same path with no junction between them carry the same current.'); }
        if(opts.length < 4) continue; var w = steps(st);
        return base('rank', T1, { st: st, answer: key, options: M.shuffle(r, opts), practice: '2', level: 'analyze', diff: b.length > 3 ? 3 : 2, text: 'The bulbs are identical. Rank them from brightest to dimmest.', todo: '“>” means brighter than. “=” means equally bright.',
          hints: ['A bulb is brighter when more current goes through it. Trace the path from + to −. Where does the current split?', st.rungs.length > 1 ? 'At a junction, compare the resistance of the ways on. The way with less resistance takes more current.' : 'There is no junction, so there is only one current.'],
          solution: (st.rungs.length > 1 ? ['Take each bulb as 10 Ω. ' + w.text[0]].concat(w.text.slice(1)) : ['There is one path and no junction.']).concat('The currents: ' + b.map(function(e, i){ return 'bulb ' + (i + 1) + ' ' + amps(Math.abs(s.i[e])); }).join(', ') + '.', 'Same bulbs, so more current means brighter: ' + key + '.') });
      }
    },
    change: function(r){
      for(;;){
        var a = ladder(r, { n: [2, 3, 3, 4], res: 0.12 }), b = clone(a), B = bulbs(a); b.rungs = a.rungs; if(!B.length) continue;
        var kind = r.pick(['out', 'out', 'close', 'close', 'wire', 'swap', 'volt']), e, t, act;
        if(kind === 'out'){ e = r.pick(B); act = 'Bulb ' + (B.indexOf(e) + 1) + ' burns out.'; b.parts[e].out = true; }
        else if(kind === 'close'){ if(a.rungs.length < 2) continue; var c = r.pick(a.rungs), free = rungOf(c).filter(function(x){ return a.parts[x].k === 'wire'; }); if(!free.length) continue; e = free[0]; a.parts[e] = { k: 'switch', open: true }; b.parts[e] = { k: 'switch', open: false }; if(r() < 0.35){ var z = a.parts[e]; a.parts[e] = b.parts[e]; b.parts[e] = z; act = 'The switch is opened.'; } else act = 'The switch is closed.'; }
        else if(kind === 'wire'){ e = r.pick(B); act = 'Bulb ' + (B.indexOf(e) + 1) + ' is taken out and a plain wire is put in its place.'; b.parts[e] = { k: 'wire' }; }
        else if(kind === 'swap'){ e = r.pick(B); act = 'Bulb ' + (B.indexOf(e) + 1) + ' is swapped for a 30 Ω resistor.'; b.parts[e] = { k: 'res', R: 30 }; }
        else { b.V = r.pick(VOLTS.filter(function(x){ return x !== a.V; })); act = 'The battery is changed from ' + a.V + ' V to ' + b.V + ' V.'; }
        var sa = solve(a), sb = solve(b); if(sa.state !== 'ok' || sb.state === 'short') continue;
        t = r() < 0.35 ? BAT : r.pick(B); if(t === e || t !== BAT && !lit(sa, t) && r() < 0.6) continue;
        var ia = t === BAT ? sa.I : Math.abs(sa.i[t]), ib = t === BAT ? sb.I : Math.abs(sb.i[t]), q = ib / (ia || 1e-9), key = ib < EPS ? (ia < EPS ? 'same' : 'zero') : Math.abs(ib - ia) < 1e-3 ? 'same' : ib > ia ? 'up' : 'down'; if(ia < EPS && ib < EPS) continue;
        if(key === 'up' && q < 1.1 || key === 'down' && q > 0.9) continue; if(kind === 'volt' && r() < 0.6) continue;
        var bat = t === BAT, who = bat ? 'the current through the battery' : 'bulb ' + (B.indexOf(t) + 1), R = function(s){ return s.state === 'ok' ? ohm(s.Req) : 'no complete path'; };
        return base('change', T1, { st: a, after: b, act: kind, changed: e || BAT, mark: t, answer: key, before: ia, now: ib, practice: '6', level: 'analyze', diff: 2, text: act + ' What happens to ' + who + '?', todo: 'Each bulb is 10 Ω. The battery keeps its voltage.',
          options: bat ? [{ key: 'up', t: 'It rises' }, { key: 'down', t: 'It falls' }, { key: 'same', t: 'It stays the same' }, { key: 'zero', t: 'It drops to zero' }] : [{ key: 'up', t: ia < EPS ? 'It lights up' : 'It gets brighter' }, { key: 'down', t: 'It gets dimmer' }, { key: 'same', t: 'It stays the same' }, { key: 'zero', t: 'It goes out' }],
          hints: ['Go in order: the total resistance first, then the current from the battery, then the part you are asked about.', 'Total resistance: ' + R(sa) + ' before, ' + R(sb) + ' after.'],
          solution: [R(sa) === R(sb) ? 'The total resistance stays ' + R(sa) + '.' : 'The total resistance goes from ' + R(sa) + ' to ' + R(sb) + '.', 'The battery holds ' + (a.V === b.V ? a.V + ' V' : b.V + ' V now') + ', so its current goes from ' + amps(sa.I) + ' to ' + amps(sb.I) + '.'].concat(bat ? [] : [(key === 'same' ? 'Bulb ' + (B.indexOf(t) + 1) + ' still has the same voltage across it, so its current stays ' + amps(ia) + '.' : 'The current in ' + who + ' goes from ' + amps(ia) + ' to ' + amps(ib) + '.')]) });
      }
    },
    junction: function(r){
      for(;;){
        var st = ladder(r, { n: [2, 3, 4, 5], rungs: [1, 2, 2, 2, 3, 3], res: 0.65, volts: [3, 4.5, 6, 9, 12] }), s = solve(st), g = st.rungs, m = g.length - 1, J = g.map(function(c){ return +M.fixed(Math.abs(s.i['v' + c + '0']), 2); }), T = J.map(function(x, k){ return +M.fixed(sum(J.slice(k)), 2); });
        if(!m && r() < 0.75) continue; if(J.some(function(x){ return x < 0.08; }) || Math.abs(T[0] - s.I) > 0.011) continue;
        var tk = r.int(0, m), kind = r.pick(!m ? ['back'] : ['line', 'back', 'rung', 'rung', 'bat']), top = function(k){ return 'h' + (g[k] - 1) + '0'; }, bot = function(k){ return 'h' + (g[k] - 1) + '2'; }, rung = function(k){ return rungOf(g[k]).filter(function(e){ return isLoad(st.parts[e]); })[0]; }, given = {}, key, mark, why, k;
        if(kind === 'bat'){ mark = BAT; key = T[0]; for(k = 0; k <= m; k++) given[rung(k)] = J[k]; why = J.map(function(x){ return M.fixed(x, 2); }).join(' + ') + ' = ' + M.fixed(key, 2) + ' A. All of it left the battery, and all of it comes back.'; }
        else if(kind === 'line'){ if(tk === m) tk = 0; mark = top(tk); key = T[tk]; for(k = tk; k <= m; k++) given[rung(k)] = J[k]; why = 'Everything in the branches past this point comes through it: ' + J.slice(tk).map(function(x){ return M.fixed(x, 2); }).join(' + ') + ' = ' + M.fixed(key, 2) + ' A.'; }
        else if(kind === 'back'){ if(!m){ mark = bot(0); key = T[0]; given[top(0)] = T[0]; why = 'There is no junction between the two places, so the same ' + M.fixed(key, 2) + ' A passes both.'; } else { if(tk === m) tk = m - 1; mark = bot(tk); key = T[tk]; for(k = tk; k <= m; k++) given[rung(k)] = J[k]; why = 'The branches join again on the way back: ' + J.slice(tk).map(function(x){ return M.fixed(x, 2); }).join(' + ') + ' = ' + M.fixed(key, 2) + ' A.'; } }
        else { tk = Math.min(tk, m - 1); var far = r() < 0.4 && tk === m - 1; if(far){ mark = rung(m); key = J[m]; given[rung(tk)] = J[tk]; } else { mark = rung(tk); key = J[tk]; if(m - tk > 1) given[top(tk + 1)] = T[tk + 1]; else given[rung(m)] = J[m]; } given[top(tk)] = T[tk]; if(tk && r() < 0.5) given[rung(0)] = J[0]; why = 'In equals out at the junction: ' + M.fixed(T[tk], 2) + ' − ' + M.fixed(far ? J[tk] : T[tk + 1], 2) + ' = ' + M.fixed(key, 2) + ' A.'; }
        if(given[mark] != null) continue; var L = Object.keys(given).map(function(e){ return given[e]; }), sl = [];
        if(m){ sl.push({ value: L.reduce(function(a, b){ return a + b; }, 0), why: kind === 'rung' ? 'That adds the current coming in to a current going out. In must equal out.' : 'One of those readings is already part of another.' }, { value: Math.max.apply(null, L) / 2, why: 'The current splits in half only when the two ways on have equal resistance.' }, { value: s.I / g.length, why: 'The branches do not share equally here. Their resistances differ.' }); L.forEach(function(x){ sl.push({ value: x, why: 'That is one of the readings. There is a junction between it and the marked place.' }); }); }
        return base('junction', T2, { st: st, given: given, mark: mark, key: key, num: numeric(key, 'A', sl, 0.004, 0.006), practice: '3', level: 'apply', diff: m > 1 ? 3 : 2, text: 'Some currents are measured. What is the current at the place marked “?”', todo: 'Type it in amps.',
          hints: ['At every junction, the current in equals the current out. No charge is lost or stored.', m ? 'Find the junction next to “?”. List what comes in and what goes out.' : 'Is there any junction between the reading and the “?”'], solution: [m ? 'Junction rule: current in = current out.' : 'One path, one current.', why] });
      }
    },
    loop: function(r){
      for(;;){
        var st = ladder(r, { n: [3, 4, 5], rungs: [1, 2, 2, 3], res: 0.7, volts: [6, 9, 12] }), s = solve(st), L = loops(st, s), P = r.pick(L), on = P.map(function(q){ return q.e; }).filter(function(e){ return isLoad(st.parts[e]); }); if(on.length < 2) continue;
        var d = {}; loads(st).forEach(function(e){ d[e] = +M.fixed(drop(st, s, e), 1); }); var bad = L.some(function(q){ return Math.abs(sum(q.map(function(x){ return d[x.e] || 0; })) - st.V) > 0.051; }); if(bad || loads(st).some(function(e){ return d[e] < 0.4; })) continue;
        var ask = r() < 0.25 ? BAT : r.pick(on), given = {}, others = on.filter(function(e){ return e !== ask; }), key = ask === BAT ? st.V : +M.fixed(st.V - sum(others.map(function(e){ return d[e]; })), 1); others.forEach(function(e){ given[e] = d[e]; }); if(ask !== BAT) given[BAT] = st.V;
        if(ask === BAT && Math.abs(sum(others.map(function(e){ return d[e]; })) - st.V) > 0.001) continue; // the readings must add up exactly
        var extra = loads(st).filter(function(e){ return on.indexOf(e) < 0; }), x = extra.length && r() < 0.6 ? r.pick(extra) : null; if(x) given[x] = d[x];
        // the marked part must follow from the loop shown, whichever loop the student takes
        var S1 = sum(others.map(function(e){ return d[e]; })), all = S1 + (x ? d[x] : 0), n = others.map(function(e){ return M.fixed(d[e], 1); });
        var sl = [{ value: ask === BAT ? all : st.V - all, why: 'That uses a part from another branch. Stay on one path from + to −.' }, { value: ask === BAT ? Math.max.apply(null, others.map(function(e){ return d[e]; })) : st.V, why: ask === BAT ? 'That is only one of the drops on the path.' : 'The other parts on this path take some of the battery’s voltage.' }, { value: st.V / (ask === BAT ? 1 : on.length), why: 'The parts share the voltage equally only if their resistances are equal.' }, { value: ask === BAT ? NaN : S1, why: 'That is what the other parts on this path take. How much is left for this one?' }, { value: ask === BAT ? NaN : st.V + S1, why: 'The battery raises the voltage, and each part lowers it. Subtract.' }];
        return base('loop', T2, { st: st, given: given, mark: ask, path: P, key: key, num: numeric(key, 'V', sl.filter(function(q){ return isFinite(q.value) && q.value > 0; }), 0.005, 0.06), practice: '3', level: 'apply', diff: x ? 3 : 2, text: ask === BAT ? 'Some voltages are measured. What is the voltage of the battery?' : 'Some voltages are measured. What is the voltage across the part marked “?”', todo: 'Type it in volts.',
          hints: ['Walk one way round, from + back to −. The drops on that path add up to the battery’s voltage.', 'Use a path that goes through ' + (ask === BAT ? 'the parts whose readings you know' : 'the “?”') + '. Leave out parts that are not on it.'], solution: ['Loop rule: the battery’s rise equals the drops on any one path.', ask === BAT ? n.join(' + ') + ' = ' + M.fixed(key, 1) + ' V.' : st.V + ' − ' + n.join(' − ') + ' = ' + M.fixed(key, 1) + ' V.'].concat(x ? [M.fixed(d[x], 1) + ' V belongs to another branch, so it does not count here.'] : []) });
      }
    },
    solve: function(r){
      for(;;){
        var st = ladder(r, { n: [2, 3, 3, 4], rungs: [1, 2, 2, 3], res: 1, volts: [3, 4.5, 6, 9, 12] }), s = solve(st), w = steps(st), ask = r.pick(['Req', 'I', 'part', 'part', 'volt']), L = loads(st), e = r.pick(L), key, unit, text, sl, sol = w.text.slice(), Rs = L.map(function(x){ return st.parts[x].R; }), m = st.rungs.length;
        if(m === 1 && r() < 0.6) continue; var S = sum(Rs), P = 1 / sum(Rs.map(function(x){ return 1 / x; })), Re = st.parts[e].R, Ie = Math.abs(s.i[e]), same = Math.abs(Ie - s.I) < 1e-6; if(ask === 'part' && Ie < 0.05) continue;
        sol.push('Total current: ' + st.V + ' V / ' + ohm(s.Req) + ' = ' + M.fmt(s.I, 3) + ' A.');
        if(ask === 'Req'){ key = s.Req; unit = 'Ω'; text = 'What is the total resistance the battery sees?'; sol[sol.length - 1] = 'So the battery sees ' + ohm(s.Req) + ' in all.'; sl = [{ value: S, why: 'That adds them all, as if they were in series. Parts of this circuit are in parallel.' }, { value: P, why: 'That treats them all as parallel. Trace the path: some parts carry the same current.' }, { value: 1 / s.Req, why: 'You found 1/R. Turn it over.' }]; }
        else if(ask === 'I'){ key = s.I; unit = 'A'; text = 'What is the current through the battery?'; sl = [{ value: st.V / S, why: 'That adds all the resistances. Parts of this circuit are in parallel.' }, { value: st.V / P, why: 'That treats every resistor as parallel.' }, { value: s.Req, why: 'That is the total resistance. Divide the voltage by it.' }, { value: st.V * s.Req, why: 'That multiplies. I = V / R.' }]; }
        else if(ask === 'part'){ key = Ie; unit = 'A'; text = 'What is the current through the marked resistor?'; sl = [{ value: st.V / Re, why: 'That puts the whole battery voltage across this resistor. Other parts may take some of it.' }, { value: s.I, why: 'That is the current through the battery. It splits before it gets here.' }, { value: s.I / m, why: 'The current splits equally only between branches of equal resistance.' }, { value: Ie * Re, why: 'That is the voltage across it. Divide by its resistance.' }]; sol.push(same ? 'There is no split before the marked resistor, so it carries all of it: ' + M.fmt(Ie, 3) + ' A.' : 'Both ways on from a junction have the same voltage, so the smaller resistance takes more. The marked ' + Re + ' Ω has ' + M.fmt(Ie * Re, 3) + ' V across it: ' + M.fmt(Ie, 3) + ' A.'); }
        else { key = Ie * Re; unit = 'V'; text = 'What is the voltage across the marked resistor?'; sl = [{ value: st.V, why: 'That is the battery’s voltage. Other parts on the path take some of it.' }, { value: s.I * Re, why: 'That uses the battery’s current. It splits before it gets here.' }, { value: Ie, why: 'That is the current through it. Multiply by its resistance.' }, { value: st.V - Ie * Re, why: 'That is what the rest of the path takes.' }]; sol.push('The marked ' + Re + ' Ω carries ' + M.fmt(Ie, 3) + ' A, so its voltage is ' + M.fmt(Ie, 3) + ' × ' + Re + ' = ' + M.fmt(key, 3) + ' V.'); }
        return base('solve', T1, { st: st, ask: ask, mark: ask === 'part' || ask === 'volt' ? e : ask === 'I' ? BAT : null, key: key, num: numeric(key, unit, sl, 0.021), practice: '4', level: 'apply', diff: m > 1 ? 3 : 2, text: text, todo: 'The resistances are on the picture. Give two or three figures.',
          hints: [w.text[0], ask === 'Req' ? 'Work from the far end back to the battery, one pair at a time.' : 'The total resistance is ' + ohm(s.Req) + '.'], solution: sol });
      }
    },
    build: function(r){
      var way = ladder(r, { n: [2, 3, 3, 4], volts: VOLTS, last: 3, res: 0, rungs: [1, 2, 2, 3, 3] }), fix = null, n;
      if(r() < 0.6){ fix = r.pick(loads(way)); way.parts[fix] = { k: 'res', R: r.pick(OHMS) }; if(!bulbs(way).length) fix = null; }
      n = bulbs(way).length; var s = solve(way), st = { V: way.V, parts: { v00: { k: 'wire' }, h02: { k: 'wire' } } }; if(way.parts.h02.k !== 'wire') st.parts = { v00: { k: 'wire' } }; if(fix) st.parts[fix] = { k: 'res', R: way.parts[fix].R };
      var target = +M.fixed(s.I, 2), one = solve({ V: way.V, parts: START.one.st.parts }).I;
      return base('build', T1, { st: st, way: way, n: n, fix: fix, target: target, key: target, practice: '3', level: 'analyze', diff: 3, text: 'Build a circuit with exactly ' + n + (n > 1 ? ' bulbs' : ' bulb') + (fix ? ' and the ' + way.parts[fix].R + '\u00a0Ω resistor' : '') + ' that takes ' + amps(target) + ' from the battery.', todo: 'Everything must carry current. Each bulb is 10 Ω. Then press Check.',
        hints: ['One bulb alone would take ' + amps(one) + ' from this battery. Do you need more current than that, or less?', 'You need a total of ' + M.fixed(way.V, way.V % 1 ? 1 : 0) + ' V / ' + amps(target) + ' = ' + ohm(way.V / target) + '. A part in series adds resistance. A new branch lowers it.'], solution: steps(way).text.concat('Then ' + way.V + ' V / ' + ohm(s.Req) + ' = ' + amps(target) + '.') });
    }
  };
  function generate(r, type){ var t = type || r.pick(TYPES).value; return GEN[t](r); }

  function read(raw, unit){ // null blank, NaN not a number; a unit is welcome, milli too
    var t = String(raw == null ? '' : raw).trim().replace(/[−–—]/g, '-').replace(/,/g, '.').replace(/\s+/g, ''), k = 1, u; if(!t) return null;
    u = /^([+-]?(?:\d+\.?\d*|\.\d+))(m|k)?(a|amps?|amperes?|v|volts?|ω|ohms?)?$/i.exec(t); if(!u) return NaN; if(u[3]){ var w = u[3][0].toLowerCase(), want = { A: 'a', V: 'v', 'Ω': 'ω' }[unit]; if(w === 'o') w = 'ω'; if(w !== want) return NaN; } if(u[2]){ if(!u[3]) return NaN; k = u[2].toLowerCase() === 'm' ? 0.001 : 1000; } return +u[1] * k;
  }
  function check(p, a){
    if(p.num){ var u = p.num.unit, x = read(a, u), g; if(x == null) return { blank: true, why: ['Type a number' + (u === 'A' ? ' of amps.' : u === 'V' ? ' of volts.' : ' of ohms.')] }; if(isNaN(x)) return { blank: true, why: ['Type one number in ' + u + ', such as 0.45.'] };
      g = M.diagnose(p.num.cell, x); return g.ok ? { ok: true, why: [] } : { ok: false, why: [g.why && !/percent|100 times/.test(g.why) ? g.why : p.type === 'junction' ? 'Not yet. At each junction, what comes in must equal what goes out.' : p.type === 'loop' ? 'Not yet. Walk one path from + to −: the drops on it add up to the battery’s voltage.' : 'Not yet. Combine the resistors one pair at a time, from the far end back to the battery.'] }; }
    if(p.type === 'build'){
      var s = solve(a), n = bulbs(a).length, L = loads(a), dead = L.filter(function(e){ return !lit(s, e); });
      if(p.fix && !(a.parts[p.fix] && a.parts[p.fix].k === 'res' && a.parts[p.fix].R === p.way.parts[p.fix].R)) return { ok: false, s: s, why: ['Keep the ' + p.way.parts[p.fix].R + ' Ω resistor where it was.'] };
      if(s.state === 'short') return { ok: false, s: s, why: ['Wire alone joins + to −, so the breaker opened. Put a part in every path.'] };
      if(s.state === 'open') return { ok: false, s: s, why: ['There is no complete path from + back to − yet.'] };
      if(n !== p.n) return { ok: false, s: s, why: ['You used ' + n + ' bulb' + (n === 1 ? '' : 's') + '. The task asks for exactly ' + p.n + '.'] };
      if(dead.length) return { ok: false, s: s, why: [nameOf(a, dead[0]).replace(/^./, function(c){ return c.toUpperCase(); }) + ' carries no current. Every part has to be on a path from + to −, with no bare wire around it.'] };
      if(Math.abs(s.I - p.target) <= 0.0101) return { ok: true, s: s, why: [] };
      return { ok: false, s: s, why: ['The battery gives ' + amps(s.I) + ', and you want ' + amps(p.target) + '. ' + (s.I > p.target ? 'You need more resistance: put something in series.' : 'You need less resistance: put something in parallel.')] };
    }
    if(!a) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] };
    if(p.type === 'rank') return { ok: false, why: [p.options.filter(function(o){ return o.key === a; })[0].why] };
    if(p.mark === BAT && a === 'same') return { ok: false, why: ['A battery keeps its voltage, not its current. Did the total resistance change?'] };
    if(a === 'zero') return { ok: false, why: ['Is there still a complete path through it from + to −?'] };
    if(p.answer === 'same') return { ok: false, why: ['Look at the voltage across it. Does the change touch that?'] };
    if(p.answer === 'zero') return { ok: false, why: ['Trace the path through it. Is it still complete, with no bare wire around it?'] };
    return { ok: false, why: ['Go in order: total resistance, then the battery’s current, then how it divides. A change anywhere is felt everywhere.'] };
  }
  M.register('circuitLab', { W: W, H: H, EDGES: EDGES, IDS: IDS, SLOTS: SLOTS, ORDER: ORDER, BAT: BAT, PLUS: PLUS, MINUS: MINUS, RB: RB, EPS: EPS, VOLTS: VOLTS, OHMS: OHMS, START: START, start: start, clone: clone, board: board, isLoad: isLoad, solve: solve, power: power, drop: drop, bulbs: bulbs, loads: loads, nameOf: nameOf, junction: junction, loops: loops, chain: chain, ledger: ledger, amps: amps, volts: volts, ohm: ohm, steps: steps, ladder: ladder, TYPES: TYPES, generate: generate, read: read, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
