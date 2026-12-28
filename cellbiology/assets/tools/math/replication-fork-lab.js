/* Replication Fork Lab, the model and the problems (docs/tools-v2-replication-fork-lab-brief.md): CelMath.replicationForkLab.
   Pure functions, no DOM. OWNED BY THIS TOOL ONLY.

   THE FORK. Places are nucleotides from the origin (0, the left edge of the picture); the fork runs right. The leading
   template reads 3' to 5' from left to right, the lagging template 5' to 3'. So the leading strand grows to the right, after
   the fork, and every piece of the lagging strand grows to the left, away from it. Nothing here ever grows from its 5' end.
   Time t is counted in the nucleotides a healthy fork opens (1,000 = one second), so state(t) is a plain function of t: a
   drag back is the same film backward. `out` is a protein that stops working at `at`.
   THE END (endState) is the same thing at a human chromosome end, letter by letter: step s runs 0 to 126. */
(function(G){
  'use strict';
  var M = G.CelMath; if(!M) return;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  // F one piece, X1 the first primer's place, GAP how far behind the fork a primer is laid, P a primer as drawn (really about 10)
  var F = 1200, X1 = 900, GAP = 320, P = 160, T0 = 500, T1 = 7100, OUT = 2000, U = 7500, LAY = 60, LEAD = 300;
  var RATE = (F - P) / (F - LAY - 80), SWAP0 = 180, SWAP = 420, SEAL0 = 40, SEAL = 200, SLOW = 0.035; // helicase alone: about 35 of 1,000 a second
  var DT = { topo: 700, ssb: 420 };
  var PROTEINS = [
    { id: 'helicase', name: 'Helicase', job: 'Pulls the two strands apart, using ATP', gone: 'The fork does not move' },
    { id: 'topo', name: 'Topoisomerase', job: 'Takes out the twist that builds up ahead of the fork', gone: 'Twist builds up until the fork stalls' },
    { id: 'ssb', name: 'Single-strand binding protein', job: 'Covers bare strands so that they stay open', gone: 'Bare strands pair up with themselves and block the way' },
    { id: 'primase', name: 'Primase', job: 'Lays the short RNA primers', gone: 'No new pieces can start' },
    { id: 'pol3', name: 'DNA polymerase III', job: 'Builds both new strands, onto 3′ ends', gone: 'Neither new strand can grow' },
    { id: 'clamp', name: 'Sliding clamp', job: 'A ring that holds polymerase on the DNA', gone: 'Polymerase falls off after a short stretch' },
    { id: 'pol1', name: 'DNA polymerase I', job: 'Takes the RNA primers out and fills in DNA', gone: 'RNA stays in the new strand' },
    { id: 'ligase', name: 'DNA ligase', job: 'Seals the last break between two pieces', gone: 'The lagging strand stays in pieces' }
  ];
  function protein(id){ return PROTEINS.filter(function(p){ return p.id === id; })[0] || null; }

  /* where the fork is at time t, and when it gets to a place (Infinity: never) */
  function forkAt(t, out, at){
    if(!out || t <= at) return t; var a = t - at;
    if(out === 'helicase') return at; if(DT[out]) return at + DT[out] * (1 - Math.exp(-a / DT[out])); if(out === 'clamp' || out === 'pol3') return at + SLOW * a; return t;
  }
  function whenAt(f, out, at){
    if(!out || f <= at) return f; var a = f - at;
    if(out === 'helicase') return Infinity; if(DT[out]) return a < DT[out] * 0.985 ? at - DT[out] * Math.log(1 - a / DT[out]) : Infinity; if(out === 'clamp' || out === 'pol3') return at + a / SLOW; return f;
  }
  // how long polymerase has really worked between a and t
  function worked(a, t, out, at){
    if(t <= a) return 0; if(!/pol3|clamp|ssb/.test(out || '')) return t - a;
    var stop = out === 'ssb' ? at + 300 : at, w = Math.max(0, Math.min(t, stop) - Math.min(a, stop)); return out === 'clamp' ? w + 0.02 * Math.max(0, t - Math.max(a, at)) : w;
  }
  function state(t, out, at){
    t = clamp(t, T0, T1); out = out || null; if(at == null) at = OUT; var f = forkAt(t, out, at), broken = !!out && t > at, s = { t: t, f: f, out: out, at: at, broken: broken, frags: [], joins: [] }, k, dead = function(id){ return out === id; };
    // the leading strand: one run, just behind the fork
    var tip = f - LEAD; if(broken && (out === 'pol3' || out === 'clamp')) tip = Math.min(tip, at - LEAD + (out === 'clamp' ? 0.02 * (t - at) : 0));
    s.lead = { from: 0, tip: tip };
    // the pieces: k = 1 lies nearest the origin
    var prev = null;
    for(k = 1; ; k++){
      var x = X1 + F * (k - 1), st = whenAt(x + GAP, out, at); if(!(st < t) || dead('primase') && st > at) break;
      var laid = clamp((t - st) / LAY, 0, 1), end = k === 1 ? -Infinity : x - F, len = RATE * worked(st + LAY, t, out, at), fr = { k: k, x: x, laid: laid, tip: Math.max(end, x - P - len), end: end, start: st, rna: P * laid };
      fr.done = k > 1 && fr.tip <= end + 1e-6; if(fr.done){ var need = (F - P) / RATE; fr.doneAt = !broken || !/pol3|clamp|ssb/.test(out) ? st + LAY + need : doneTime(st + LAY, need, out, at); }
      s.frags.push(fr); if(prev && fr.done) s.joins.push(join(prev, fr.doneAt, prev.x)); prev = fr;
    }
    // the leading strand's own primer: the piece that comes from the other fork replaces it, from the left
    s.first = swap(1100 - SWAP0, t); s.frags.forEach(function(q){ var j = s.joins.filter(function(y){ return y.k === q.k; })[0]; if(j) q.rna = P * (1 - j.swap); });
    function doneTime(a, need, o, z){ if(o === 'clamp' || o === 'pol3' || o === 'ssb'){ var stop = o === 'ssb' ? z + 300 : z; return a + need <= stop ? a + need : t; } return a + need; }
    function swap(d, now){
      var a = d + SWAP0, tt = dead('pol1') ? Math.min(now, Math.max(at, 0)) : now, sw = clamp((tt - a) / SWAP, 0, 1); if(dead('pol1') && now > at && a + SWAP > at) sw = clamp((at - a) / SWAP, 0, 1);
      var b = a + SWAP + SEAL0, sealed = sw >= 1 && now >= b + SEAL && !(dead('ligase') && b + SEAL > at);
      return { from: a, swap: sw, sealing: sw >= 1 && now >= a + SWAP && !sealed && !(dead('ligase') && now > at) ? clamp((now - b) / SEAL, 0.001, 1) : 0, sealed: sealed, open: sw >= 1 && !sealed };
    }
    function join(fr, d, px){ var j = swap(d, t); j.k = fr.k; j.x = px; j.at = px - P * j.swap; return j; }
    s.bare = bare(s); s.turns = out === 'topo' && broken ? (f - at) / 10.5 : 0; s.fold = out === 'ssb' && broken ? clamp((t - at) / 320, 0, 1) : 0;
    s.loose = s.joins.filter(function(j){ return !j.sealed; }).length; s.cycle = cycle(s);
    return s;
  }
  // stretches of the lagging template with no partner, [from, to]
  function bare(s){
    var o = [], top = s.f - 30, last = s.frags[s.frags.length - 1]; if(!last) return top > 0 ? [[0, top]] : [];
    if(top > last.x) o.push([last.x, top]); s.frags.forEach(function(q, i){ var lo = i ? s.frags[i - 1].x : 0, hi = q.laid < 1 ? q.x - P * q.laid : q.tip; if(hi - lo > 1 && q.tip > lo) o.push([lo, hi]); }); return o;
  }
  // who is at work: places of the proteins that move, and how sure they sit (on: 1 at work, 0 waiting)
  function cycle(s){
    var t = s.t, n = s.frags.length, q = s.frags[n - 1], c = {}, next = X1 + F * n;
    c.primase = q && t < q.start + LAY + 60 ? { x: q.x - P * q.laid * 0.6, on: 1 } : { x: s.f - 60, on: 0 };
    // one lagging polymerase: it finishes a piece, lets go and goes to the next primer
    if(!q) c.lag = { x: Math.min(s.f - 80, X1 - P), on: 0, hop: 0.6 }; else if(q.laid < 1 && n === 1) c.lag = { x: q.x - P, on: 0, hop: 0.6 * (1 - q.laid) }; else if(q.laid < 1) c.lag = hop(s.frags[n - 2], q); else if(!q.done && q.tip > -400) c.lag = { x: q.tip, on: 1, hop: 0 }; else c.lag = { x: q.done ? q.end : 0, on: 0, hop: 0.6, wait: next };
    if(q && q.done) c.lag = hop(q, { x: q.x + F, start: whenAt(q.x + F + GAP, s.out, s.at) });
    if(q && q.k === 1 && q.tip <= 0) c.lag = hop({ x: q.x, end: 0, doneAt: q.start + LAY + (q.x - P) / RATE }, { x: q.x + F, start: whenAt(q.x + F + GAP, s.out, s.at) });
    function hop(a, b){ var from = a.end === -Infinity ? 0 : a.end == null ? 0 : a.end, d = a.doneAt == null ? a.start + LAY + (a.x - P) / RATE : a.doneAt, to = b.x - P, e = b.start + LAY, u; if(!isFinite(e) || s.broken && /primase/.test(s.out)){ u = clamp((t - d) / 500, 0, 1); return { x: from + (s.f - 750 - from) * ease(u), on: 0, rest: u, hop: 1.6 * Math.sin(Math.PI * Math.min(u, 0.5)) }; } u = clamp((t - d) / Math.max(1, e - d), 0, 1); return { x: from + (to - from) * ease(u), on: 0, hop: Math.sin(Math.PI * u) }; }
    c.pol1 = null; c.ligase = null; s.joins.concat([{ x: P, first: true, swap: s.first.swap, from: s.first.from, sealing: s.first.sealing, sealed: s.first.sealed }]).forEach(function(j){ if(j.swap > 0 && j.swap < 1 && !(s.out === 'pol1' && s.broken)) c.pol1 = j.first ? { x: P * j.swap, lead: true } : { x: j.x - P * j.swap }; if(j.sealing) c.ligase = j.first ? { x: P, on: j.sealing, lead: true } : { x: j.x - P, on: j.sealing }; });
    return c;
  }
  function ease(u){ return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }

  /* words under the picture */
  var NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  function lc(x){ return /^[A-Z]{2}/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1); }
  function many(n, w){ return (NUM[n] || n) + ' ' + w + (n === 1 ? '' : 's'); }
  function chain(t){ var n = state(t).frags.length; return [{ t: 'The old strands run opposite ways', role: 'o' }, { t: 'new DNA grows only 5′ to 3′', role: 'n' }, { t: 'so one side is made in pieces: ' + n + ' so far', role: 'g' }]; }
  var CH = {
    helicase: ['No helicase', 'the strands stay paired', 'nothing new to copy'], topo: ['No topoisomerase', 'the DNA ahead winds up', 'the fork stalls'],
    ssb: ['Bare strands uncovered', 'they fold and pair up', 'the way is blocked'], primase: ['No primase', 'no new RNA primers', 'the lagging side stays bare'],
    pol3: ['No polymerase III', 'both new strands stop', 'the fork only crawls'], clamp: ['No clamp', 'polymerase keeps falling off', 'copying crawls'],
    pol1: ['No polymerase I', 'the RNA stays in', 'the pieces cannot be joined'], ligase: ['No ligase', 'RNA is replaced by DNA', 'but the breaks stay open']
  };
  function chainOut(id, t, at){ if(t <= (at == null ? OUT : at)) return [{ t: 'All proteins at work', role: 'n' }, { t: lc(protein(id).name) + ' stops at the red mark', role: 'b' }]; return CH[id].map(function(x, i){ return { t: x, role: i === 2 ? 'b' : 'o' }; }); }

  /* ---------------------------------------------------------------- the end of a human chromosome, letter by letter */
  var E = 72, RP = 12, ADD = 18, X0 = 22, S0 = 0, SG = 72, S1 = 126, EU = 104;
  function seg(s, a, b){ return clamp((s - a) / (b - a), 0, 1); }
  /* G strand (the lagging template), 5' to 3' to the right; the chromosome ends in ...GGTTAG-3', and telomerase adds GGTTAG */
  function gBase(i){ return 'GATTGG'[(((E - 1 - i) % 6) + 6) % 6]; }
  var COMP = { A: 'T', T: 'A', G: 'C', C: 'G', U: 'A' };
  function endState(s, telo){
    s = clamp(s, S0, telo ? S1 : SG); var o = { s: s, telo: !!telo }, i;
    o.f = s < 30 ? 16 + (E - 16) * seg(s, 0, 30) : E; o.off = seg(s, 30, 34); o.open = s < 30 ? 0 : 1;
    o.leadTip = s < 30 ? o.f - 5 : E - 5 + 5 * seg(s, 30, 33); if(o.leadTip < 0) o.leadTip = 0;
    // the piece before the last one, with its primer at X0; then the last piece, with its primer at the very end
    var pv = o.f - 6 >= X0 ? 1 : 0; o.prev = { x: X0, laid: pv, rna: 10 * (1 - seg(s, 56, 61)), sealed: s >= 63 };
    o.last = { x: E, laid: seg(s, 33, 36), tip: E - RP - (E - RP - X0) * seg(s, 38, 55), rna: RP * (1 - seg(s, 64, 69)) };
    o.gap = s >= 69; o.end = E; o.lagEnd = o.last.rna > 0 ? E : E - RP; // where the lagging copy ends
    // telomerase
    o.te = null; o.fill = null;
    if(telo && s > SG){
      o.te = { a: seg(s, 72, 77) * (1 - seg(s, 103, 107)), at: E - 5, n: 0, shift: 0 }; var len = 0;
      for(i = 0; i < 3; i++){ var a = 78 + i * 8.5; len += 6 * seg(s, a, a + 5.5); if(i < 2) o.te.at += 6 * seg(s, a + 6, a + 8.2); if(s >= a) o.te.n = i + 1; } o.end = E + Math.floor(len + 1e-6);
      var e2 = E + ADD; o.fill = { rnaLaid: seg(s, 107, 110), tip: e2 - RP - (ADD) * seg(s, 111, 117), rna: RP * (1 - seg(s, 121, 125)), sealed: s >= 119 }; if(s >= 107) o.lagEnd = o.fill.rna > 0 && s < 121 ? e2 : s >= 125 ? e2 - RP : e2 - RP + o.fill.rna;
    }
    return o;
  }
  function chainEnd(s, telo){
    if(s < 30) return [{ t: 'The fork runs to the end', role: 'o' }, { t: 'the leading copy can reach the last letter', role: 'g' }];
    if(s < 38) return [{ t: 'The last piece needs a primer too', role: 'o' }, { t: 'it lies at the very end', role: 'r' }];
    if(s < 56) return [{ t: 'DNA grows from the last primer', role: 'n' }, { t: 'back to the piece before', role: 'n' }];
    if(s < 64) return [{ t: 'The earlier primer comes out', role: 'r' }, { t: 'the piece behind it fills the gap', role: 'n' }];
    if(s < 69) return [{ t: 'The last primer comes out', role: 'r' }, { t: 'no piece lies behind it', role: 'o' }];
    if(!telo || s <= SG) return [{ t: 'The last primer is gone', role: 'r' }, { t: 'no 3′ end to build on', role: 'o' }, { t: 'this copy is shorter', role: 'b' }];
    if(s < 78) return [{ t: 'Telomerase brings its own RNA', role: 't' }, { t: 'it pairs with the 3′ end', role: 't' }];
    if(s < 107) return [{ t: 'It copies its RNA into DNA', role: 't' }, { t: 'GGTTAG, again and again', role: 'g' }, { t: 'the long strand gets longer', role: 'g' }];
    if(s < 119) return [{ t: 'Now there is room for a primer', role: 'r' }, { t: 'polymerase fills in the other strand', role: 'n' }];
    return [{ t: 'A bit still hangs over', role: 'o' }, { t: 'but nothing was lost', role: 'g' }];
  }
  var AGE = { start: 7500, loss: 70, stop: 5000, max: 36 };
  function telomere(n, on){ return on ? AGE.start : AGE.start - AGE.loss * n; }

  /* ================================================================ problems */
  var TYPES = [{ value: 'fork', label: 'Read a fork' }, { value: 'missing', label: 'Which protein failed' }, { value: 'bases', label: 'Write the bases' }, { value: 'count', label: 'Pieces, time and twist' }, { value: 'ends', label: 'Chromosome ends' }];
  function comma(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function rev(s){ return s.split('').reverse().join(''); }
  function comp(s, rna){ return s.split('').map(function(c){ var d = COMP[c]; return rna && d === 'T' ? 'U' : d; }).join(''); }
  function seq(r, n){ for(;;){ var s = '', i; for(i = 0; i < n; i++) s += r.pick(['A', 'C', 'G', 'T']); if(!/(.)\1\1/.test(s) && s !== rev(comp(s)) && s !== rev(s) && /A/.test(s) && new Set(s.split('')).size > 2 && comp(s) !== rev(comp(s))) return s; } }
  function base(type, topic, practice, level, diff, o){ o.type = type; o.topic = topic; o.practice = practice; o.level = level; o.diff = diff; return o; }
  function choice(r, list){ return M.shuffle(r, list).map(function(x){ return { key: x[0], t: x[1], why: x[2] || '' }; }); }
  // marks A to D, in the order they lie on the picture, so a letter says nothing about the answer
  function marks(r, list){ list = M.shuffle(r, list); return list.map(function(m, i){ m.l = 'ABCD'[i]; return m; }); }
  function markOpts(ms, whys){ return ms.map(function(m){ return { key: m.l, t: m.l, why: whys(m) }; }); }
  function view(r){ return { sx: r.pick([1, -1]), sv: r.pick([1, -1]) }; }

  function grow(r, n){ var k = n || r.int(3, 5); return X1 + F * (k - 1) + GAP + LAY + r.int(420, 900); } // a moment in the middle of piece k
  var FORK = {
    three: function(r){
      var t = grow(r), v = view(r), s = state(t), q = s.frags[s.frags.length - 1], pool = M.shuffle(r, [{ on: 'leadT', x: 0, three: true, w: 'the old strand that the leading strand is built on' }, { on: 'lagT', x: 0, three: false, w: 'the old strand under the pieces' }, { on: 'lead', x: s.lead.tip, three: true, w: 'the growing end of the leading strand' }, { on: 'lag', x: q.tip, three: true, w: 'the growing end of the newest piece' }, { on: 'lag', x: q.x, three: false, w: 'the primer end of the newest piece' }]);
      var ms, n; do { pool = M.shuffle(r, pool); ms = pool.slice(0, 4); n = ms.filter(function(m){ return m.three; }).length; } while(n !== 2); ms = marks(r, ms);
      var key = ms.filter(function(m){ return m.three; }).map(function(m){ return m.l; }), pairs = []; 'ABCD'.split('').forEach(function(a, i){ 'ABCD'.split('').slice(i + 1).forEach(function(b){ pairs.push([a, b]); }); });
      var ops = [key].concat(M.shuffle(r, pairs.filter(function(p){ return p.join() !== key.join(); })).slice(0, 3)).sort(function(a, b){ return a.join() < b.join() ? -1 : 1; });
      return base('fork', 'replication-fork', '3', 'analyze', 3, { sub: 'three', fig: { view: 'fork', t: t, v: v, marks: ms, plain: true }, text: 'The fork is moving. Which two of the marked ends are 3′ ends?', todo: 'Find the strand that is made in pieces first.',
        options: ops.map(function(p){ var bad = ms.filter(function(m){ return p.indexOf(m.l) >= 0 && !m.three; })[0]; return { key: p.join(''), t: p.join(' and '), why: bad ? bad.l + ' is ' + bad.w + '. That is a 5′ end.' : '' }; }), answer: key.join(''),
        hints: ['New DNA grows at its 3′ end. The strand in one long run grows toward the fork. The pieces grow away from it.', 'Two paired strands run in opposite directions. So once you know one end, you know its partner’s.'],
        solution: ms.map(function(m){ return m.l + ' is ' + m.w + ': ' + (m.three ? '3′' : '5′') + '.'; }) });
    },
    side: function(r){
      var v = view(r), t = r.int(1500, 3000), ms = [{ on: 'leadT', x: t * 0.45, arm: true }, { on: 'lagT', x: t * 0.45, arm: true }]; if(r() < 0.5) ms.reverse(); ms.forEach(function(m, i){ m.l = 'AB'[i]; }); var key = ms.filter(function(m){ return m.on === 'lagT'; })[0].l, ask = r() < 0.6 ? 'lag' : 'lead', ans = ask === 'lag' ? key : key === 'A' ? 'B' : 'A';
      return base('fork', 'replication-fork', '3', 'apply', 2, { sub: 'side', fig: { view: 'fork', t: t, v: v, marks: ms, plain: true, bareOnly: true }, text: 'The new strands are not drawn. ' + (ask === 'lag' ? 'Which old strand will be copied in pieces?' : 'Which old strand will be copied in one run?'), todo: 'Use the 5′ and 3′ labels and the way the fork moves.',
        options: [{ key: 'A', t: 'Strand A' }, { key: 'B', t: 'Strand B' }, { key: 'both', t: 'Both of them' }, { key: 'none', t: 'It cannot be told' }].map(function(o){ o.why = o.key === 'both' ? 'The two old strands run in opposite directions, so only one can be copied in the direction the fork moves.' : o.key === 'none' ? 'The end labels tell you. New DNA grows 5′ to 3′, so it reads the old strand from 3′ to 5′.' : 'On that strand the new DNA would have to grow ' + (ask === 'lag' ? 'toward the fork, which it can do in one run.' : 'away from the fork.'); return o; }), answer: ans,
        hints: ['New DNA grows 5′ to 3′ and runs opposite to its template. So polymerase walks along the old strand from 3′ to 5′.', 'If that walk goes the way the fork moves, one run is enough. If it goes the other way, new starts are needed.'],
        solution: ['Polymerase reads an old strand from its 3′ end toward its 5′ end.', 'On strand ' + (key === 'A' ? 'B' : 'A') + ' that is the way the fork moves: one run, the leading strand.', 'On strand ' + key + ' it is the other way: pieces, the lagging strand.'] });
    },
    add: function(r){
      var k = r.int(3, 5), t = grow(r, k), v = view(r), s = state(t), q = s.frags[k - 1], o = s.frags[k - 2], ask = r() < 0.7 ? 'lag' : 'lead', ms = marks(r, [{ id: 'lag', on: 'lag', x: q.tip, w: 'the 3′ end of the newest piece' }, { id: 'lead', on: 'lead', x: s.lead.tip, w: 'the 3′ end of the leading strand' }, { id: 'five', on: 'lag', x: q.x, w: 'the 5′ end of the newest piece' }, { id: 'old', on: 'lag', x: o.x, w: 'the 5′ end of the piece before' }]);
      return base('fork', 'replication-fork', '3', 'apply', 2, { sub: 'add', fig: { view: 'fork', t: t, v: v, marks: ms, plain: true }, text: 'Where is the next DNA nucleotide added to the ' + (ask === 'lag' ? 'lagging' : 'leading') + ' strand?', todo: 'Tap a mark on the picture, or choose its letter.',
        options: markOpts(ms, function(m){ return m.id === ask ? '' : m.id === 'five' || m.id === 'old' ? 'That is ' + m.w + '. Polymerase never adds to a 5′ end.' : 'That is ' + m.w + '. The question asks about the other strand.'; }), answer: ms.filter(function(m){ return m.id === ask; })[0].l,
        hints: ['Polymerase adds only to a 3′ end.', ask === 'lag' ? 'The pieces grow away from the fork. Find the newest one, then its end that lies farther from the fork.' : 'The leading strand is the one without breaks. Its 3′ end is right behind the fork.'],
        solution: [ask === 'lag' ? 'The lagging strand is the one in pieces. The newest piece lies nearest the fork.' : 'The leading strand is the one without breaks.', 'Its 3′ end is at ' + ms.filter(function(m){ return m.id === ask; })[0].l + ', ' + (ask === 'lag' ? 'on the side away from the fork.' : 'right behind the fork.')] });
    },
    primer: function(r){
      var k = r.int(3, 4), t = X1 + F * k + GAP - r.int(110, 300), v = view(r), s = state(t), q = s.frags[k - 1], o = s.frags[k - 2], ms = marks(r, [{ id: 'new', on: 'lagT', x: Math.min(s.f - LEAD - 40, X1 + F * k), w: 'bare template right behind the fork' }, { id: 'tip', on: 'lag', x: q.tip, w: 'where the last piece is growing' }, { id: 'lead', on: 'lead', x: s.lead.tip, w: 'the end of the leading strand, which already has a 3′ end to add to' }, { id: 'ahead', on: 'ahead', x: s.f + 330, w: 'DNA that is still paired' }]);
      return base('fork', 'replication-fork', '3', 'apply', 2, { sub: 'primer', fig: { view: 'fork', t: t, v: v, marks: ms, plain: true }, text: 'Where will primase lay the next RNA primer?', todo: 'Tap a mark on the picture, or choose its letter.',
        options: markOpts(ms, function(m){ return m.id === 'new' ? '' : 'That is ' + m.w + '.'; }), answer: ms.filter(function(m){ return m.id === 'new'; })[0].l,
        hints: ['A primer is needed where a new piece must start: on open template that has no partner yet.', 'The bare stretch is on the lagging side, between the newest piece and the fork.'],
        solution: ['The leading strand has a 3′ end already, so it needs no new primer.', 'The fork has opened more of the lagging template. The next piece starts there, near the fork, at ' + ms.filter(function(m){ return m.id === 'new'; })[0].l + '.'] });
    },
    order: function(r){
      var k = r.int(4, 5), t = grow(r, k), v = view(r), s = state(t), ask = r() < 0.5 ? 'last' : 'first', ks = [k, k - 1, k - 2], ms = marks(r, ks.map(function(i){ var a = s.frags[i - 1]; return { id: i, on: 'lag', x: (Math.max(a.tip, 0) + a.x) / 2, piece: true }; })), key = ask === 'last' ? k : k - 2;
      return base('fork', 'replication-fork', '3', 'apply', 2, { sub: 'order', fig: { view: 'fork', t: t, v: v, marks: ms, plain: true, apart: true }, text: 'Which of the three marked pieces was started ' + ask + '?', todo: 'Tap a mark on the picture, or choose its letter.',
        options: markOpts(ms, function(m){ return m.id === key ? '' : ask === 'last' ? 'A newer piece lies closer to the fork.' : 'An older piece lies farther from the fork.'; }), answer: ms.filter(function(m){ return m.id === key; })[0].l,
        hints: ['A piece can start only after the fork has opened its template.', 'The fork moves on all the time. So where is the template that opened ' + (ask === 'last' ? 'last' : 'first') + '?'],
        solution: ['Each piece starts next to the fork as it was at that moment.', 'The fork has moved on since. So the ' + (ask === 'last' ? 'newest piece is the one nearest the fork' : 'oldest piece is the one farthest from the fork') + ', ' + ms.filter(function(m){ return m.id === key; })[0].l + '.'] });
    },
    seal: function(r){
      var k = r.int(3, 4), v = view(r), t = X1 + F * (k - 1) + GAP + LAY + (F - P) / RATE + SWAP0 + SWAP + r.int(5, 45), s = state(t), j = s.joins[s.joins.length - 1], q = s.frags[s.frags.length - 1], ms = marks(r, [{ id: 'nick', on: 'lag', x: j.x - P, w: 'a break between DNA and DNA' }, { id: 'tip', on: 'lag', x: q.tip, w: 'the growing end of the newest piece, with bare template in front of it' }, { id: 'rna', on: 'lag', x: q.x, w: 'the RNA primer of the newest piece, with no piece on its other side yet' }, { id: 'lead', on: 'lead', x: s.lead.tip, w: 'the growing end of the leading strand' }]);
      return base('fork', 'replication-fork', '3', 'analyze', 3, { sub: 'seal', fig: { view: 'fork', t: t, v: v, marks: ms, plain: true }, text: 'At this moment, which place can DNA ligase seal?', todo: 'Tap a mark on the picture, or choose its letter.',
        options: markOpts(ms, function(m){ return m.id === 'nick' ? '' : 'That is ' + m.w + '.'; }), answer: ms.filter(function(m){ return m.id === 'nick'; })[0].l,
        hints: ['Ligase joins the 3′ end of one DNA piece to the 5′ end of the next. The two must lie side by side.', 'Look for a break with no RNA next to it and no missing nucleotides.'],
        solution: ['Ligase needs two DNA ends that touch, with the RNA already replaced.', 'Only ' + ms.filter(function(m){ return m.id === 'nick'; })[0].l + ' is such a break.'] });
    }
  };
  var LOOK = { // what each failure leaves on the picture, and which others look different enough to stand beside it
    helicase: { saw: 'The fork has hardly moved. The DNA ahead is not wound up, and the bare part has not folded.', not: ['topo', 'ssb', 'primase', 'ligase', 'pol1'] }, topo: { saw: 'The DNA ahead of the fork is wound up tight, and the fork has stalled.', not: ['helicase', 'ssb', 'primase', 'ligase', 'pol1'] },
    ssb: { saw: 'The bare template has folded and paired with itself.', not: ['helicase', 'topo', 'primase', 'ligase', 'pol1'] }, primase: { saw: 'The fork went on and the leading strand is long. But no new primers were laid, so the lagging side is bare.', not: ['helicase', 'topo', 'ligase', 'pol1', 'ssb'] },
    pol1: { saw: 'New pieces keep starting, but their RNA primers are still there.', not: ['ligase', 'primase', 'topo', 'helicase', 'ssb'] }, ligase: { saw: 'The RNA between the pieces has been replaced by DNA, but the breaks are still open.', not: ['pol1', 'primase', 'topo', 'helicase', 'ssb'] }
  };
  function low(id){ return id === 'clamp' ? 'the sliding clamp' : lc(protein(id).name); }
  function protOpts(r, ans, others, whys){ return choice(r, [ans].concat(M.shuffle(r, others).slice(0, 3)).map(function(id){ return [id, protein(id).name, id === ans ? '' : (whys && whys[id]) || 'Without ' + low(id) + ': ' + lc(protein(id).gone) + '.']; })); }
  var MISS = {
    picture: function(r){
      var id = r.pick(Object.keys(LOOK)), at = r.pick(id === 'pol1' || id === 'ligase' ? [2000, 2600] : [2000, 3150, 3900]), t = r.int(id === 'pol1' || id === 'ligase' ? 6250 : 6000, 6900), L = LOOK[id];
      return base('missing', 'replication-fork', '6', 'analyze', 3, { sub: 'picture', fig: { view: 'fork', t: t, v: view(r), out: id, at: at, marks: [], plain: true, flag: true }, id: id, text: 'One protein stopped working partway. Which one?', todo: 'Only DNA and RNA are drawn. The flag shows where a healthy fork would be by now.',
        options: protOpts(r, id, L.not), answer: id, hints: ['Compare the fork with the flag. Then look at the DNA ahead, the bare parts, the primers and the breaks.', L.saw],
        solution: [L.saw, protein(id).name + ': ' + lc(protein(id).job) + '. Without it, ' + lc(protein(id).gone) + '.'] });
    },
    pulse: function(r){
      var id = r.pick(['ligase', 'primase', 'pol1', 'topo']), hot = r.pick([40, 42, 43]), j = function(a, b){ return r.int(a, b); }, n = [100, j(47, 53), j(2, 5)], m, extra = '', sec = r.pick([2, 3, 5]), min = r.pick([5, 10]);
      if(id === 'ligase'){ m = [j(92, 101), j(47, 53), j(43, 49)]; extra = 'The pieces that are left are DNA from end to end.'; } else if(id === 'pol1'){ m = [j(90, 100), j(47, 53), j(42, 48)]; extra = 'The pieces that are left still start with a few RNA nucleotides.'; }
      else if(id === 'primase'){ m = [j(46, 54), j(1, 3), j(1, 3)]; extra = 'The label that goes in is in long strands.'; } else { m = [j(4, 9), j(47, 53), j(3, 6)]; extra = 'Copying starts again when an enzyme that relaxes twisted DNA is added.'; }
      var W = { ligase: 'Pieces without ligase would be DNA from end to end, and there would be as many as usual.', pol1: 'Without polymerase I the pieces would stay, with RNA at one end.', primase: 'Without primase no short pieces would form at all.', topo: 'Without topoisomerase the fork stalls, so little label goes in.', helicase: 'Helicase opens the strands. Relaxing the DNA would not bring copying back.' };
      if(id === 'ligase' || id === 'pol1') W.helicase = 'Without helicase the fork does not move, so little label would go in.'; if(id === 'primase') W.helicase = 'Long strands still grow, so the fork is still opening.'; if(id === 'ligase') W.pol1 = 'Without polymerase I the RNA would still be there. These pieces are all DNA.'; if(id === 'pol1') W.ligase = 'Ligase seals DNA to DNA. These pieces still carry RNA, so the step before ligase failed.';
      return base('missing', 'replication-fork', '5', 'analyze', 3, { sub: 'pulse', id: id, n: n, m: m, table: { head: ['', '30 °C', hot + ' °C'], rows: [['Label taken up', '100', String(m[0])], ['In short pieces, after ' + sec + ' s', n[1] + '%', m[1] + '%'], ['In short pieces, ' + min + ' min later', n[2] + '%', m[2] + '%']] }, text: 'A bacterial strain copies DNA normally at 30 °C. At ' + hot + ' °C one protein fails. The cells get labeled nucleotides for ' + sec + ' s, then plain ones for ' + min + ' min. ' + extra + ' Which protein fails?', todo: 'Invented data, modeled on the Okazaki experiments.',
        options: protOpts(r, id, ['ligase', 'primase', 'pol1', 'topo', 'helicase'].filter(function(x){ return x !== id; }), W), answer: id,
        hints: ['Ask three things. Is DNA still made? Do short pieces form? Do they turn into long strands?', id === 'ligase' || id === 'pol1' ? 'The pieces form and are never joined. The last line about them decides between two proteins.' : id === 'primase' ? 'Long strands form, but short pieces never do. What does each piece need to start?' : 'Almost no DNA is made. What helps the fork start again?'],
        solution: [id === 'ligase' || id === 'pol1' ? 'Label goes in as usual and short pieces form. They never become long, so the joining fails.' : id === 'primase' ? 'About half the label goes in, and all of it is in long strands: the leading strand grows, and the lagging strand is not made.' : 'Little label goes in, so the fork itself is stuck.', id === 'ligase' ? 'The RNA is gone, so only the last bond is missing. That is ligase’s job.' : id === 'pol1' ? 'The RNA is still there, so the step before ligase failed: polymerase I takes RNA out.' : id === 'primase' ? 'Each piece needs a new primer. The leading strand had its primer before the cells were warmed.' : 'Relaxing the twist brings copying back, so the missing job is topoisomerase’s.'] });
    },
    tube: function(r){
      var id = r.pick(['clamp', 'ssb', 'helicase', 'primase', 'pol1', 'topo']), n = r.int(2, 6) * 10, T = { clamp: ['the new strands are only about ' + n + ' nucleotides long, and polymerase lets go again and again', 'Polymerase works but does not stay on. The ring that holds it is missing.'], ssb: ['the opened strands fold into hairpins, and polymerase stops at them', 'Bare strands pair with themselves when nothing covers them.'], helicase: ['ATP is not used up at the fork, and the two old strands never come apart', 'Pulling the strands apart is the step that uses ATP at the fork.'], primase: ['one new strand grows long, and no RNA is found anywhere on the other old strand', 'Without RNA primers the lagging strand has no starts.'], pol1: ['every short stretch of RNA is still there after an hour', 'The RNA is made, but nothing takes it out.'], topo: ['a circle of DNA is copied for a few hundred base pairs, and the part ahead of the fork becomes wound up', 'Opening the helix winds up the part ahead. Nothing takes that twist out.'] };
      var others = { clamp: ['helicase', 'primase', 'ligase', 'topo'], ssb: ['topo', 'ligase', 'pol1', 'clamp'], helicase: ['primase', 'ligase', 'pol1', 'clamp'], primase: ['ligase', 'pol1', 'topo', 'clamp'], pol1: ['primase', 'ligase', 'clamp', 'topo'], topo: ['helicase', 'primase', 'ssb', 'ligase'] };
      return base('missing', 'replication-fork', '6', 'apply', 2, { sub: 'tube', id: id, text: 'You mix the pure <i>E. coli</i> proteins of the fork with DNA that already has one primer, and leave one protein out. In this tube, ' + T[id][0] + '. Which protein did you leave out?', todo: 'Match what goes wrong to one job.', options: protOpts(r, id, others[id]), answer: id,
        hints: ['Say what is still working. Then name the one job that is not done.', T[id][1]], solution: [T[id][1], protein(id).name + ': ' + lc(protein(id).job) + '.'] });
    }
  };
  var BASES = {
    next: function(r){
      var n = r.int(4, 6), a = seq(r, r.int(3, 4)), b = seq(r, n), full = a + b, flip = r() < 0.5, tpl = comp(full), key = b; // the new strand 5' a b 3'; the template runs 3' to 5' beside it
      return base('bases', 'replication-fork', '3', 'apply', 2, { sub: 'next', strands: [{ n: 'Template', t: flip ? rev(tpl) : tpl, a: flip ? 5 : 3, b: flip ? 3 : 5 }, { n: 'New strand', t: flip ? rev(a) : a, a: flip ? 3 : 5, b: flip ? 5 : 3, side: flip ? 'right' : 'left' }], key: key, dna: true, slips: [{ v: tpl.slice(a.length), why: 'Those are the bases of the template. Write their partners.' }, { v: rev(key), why: 'Those are the right bases in the wrong order. The first one added sits next to the 3′ end.' }],
        text: 'Which ' + NUM[n] + ' nucleotides does DNA polymerase add next, in order?', todo: 'Type the first one added first, such as ACGT.', hints: ['Polymerase adds to the 3′ end. That is the ' + (flip ? 'left' : 'right') + ' end of the new strand here.', 'Go ' + (flip ? 'left' : 'right') + ' from there along the template, and write each partner: A with T, G with C.'],
        solution: ['The new strand grows at its 3′ end, so it grows to the ' + (flip ? 'left' : 'right') + '.', 'The template there reads ' + tpl.slice(a.length).split('').join(', ') + '.', 'The partners are ' + key.split('').join(', ') + '.'] });
    },
    primer: function(r){
      var n = r.int(6, 8), t = seq(r, n), five = r() < 0.6, key = rev(comp(t, true)); // t is written 5' to 3'
      return base('bases', 'replication-fork', '3', 'apply', 3, { sub: 'primer', strands: [{ n: 'Template', t: five ? t : rev(t), a: five ? 5 : 3, b: five ? 3 : 5 }], key: key, slips: [{ v: key.replace(/U/g, 'T'), why: 'A primer is RNA, so it has U where DNA has T.' }, { v: rev(key), why: 'Those are the right bases, but written from 3′ to 5′. Start at the primer’s 5′ end.' }, { v: rev(key).replace(/U/g, 'T'), why: 'Two things to fix: a primer is RNA, and the answer starts at its 5′ end.' }],
        text: 'Primase copies this stretch of template. Write the RNA primer, 5′ to 3′.', todo: 'Type the bases from the 5′ end, such as ACGU.', hints: ['The primer runs opposite to the template. Its 5′ end pairs with the template’s 3′ end.', 'Start at the template’s 3′ end, on the ' + (five ? 'right' : 'left') + '. In RNA, U pairs with A.'],
        solution: ['Read the template from its 3′ end: ' + rev(t).split('').join(', ') + '.', 'Write the RNA partners: ' + key.split('').join(', ') + '.', 'So the primer is 5′-' + key + '-3′.'] });
    },
    strand: function(r){
      var n = r.int(7, 9), t = seq(r, n), key = rev(comp(t));
      return base('bases', 'replication-fork', '3', 'apply', 2, { sub: 'strand', strands: [{ n: 'Template', t: t, a: 5, b: 3 }], key: key, dna: true, slips: [{ v: rev(key), why: 'Those are the right bases, but written from 3′ to 5′. Start at the new strand’s 5′ end.' }, { v: rev(t), why: 'That is the template read backward. Write the partners.' }, { v: t, why: 'That is the template itself. Write its partner.' }],
        text: 'Write the new DNA strand made on this template, 5′ to 3′.', todo: 'Type the bases from the 5′ end.', hints: ['The two strands run in opposite directions.', 'Start at the template’s 3′ end, on the right, and write each partner.'], solution: ['Read the template from its 3′ end: ' + rev(t).split('').join(', ') + '.', 'The partners give 5′-' + key + '-3′.'] });
    },
    telo: function(r){
      var K = r.pick([['Human', 'GGTTAG'], ['Tetrahymena', 'GGGGTT'], ['Arabidopsis', 'GGGTTTA'], ['Changed human', null], ['Changed human', null]]), rep = K[1], was = ''; if(!rep){ var i = r.int(0, 5), h = 'GGTTAG'; do { rep = h.slice(0, i) + r.pick(['A', 'C', 'G', 'T']) + h.slice(i + 1); } while(rep === h || rep === rev(rep)); was = ' One base of it was changed in the lab.'; }
      var rna = comp(rep, true), three = r() < 0.6; // rna is written 3' to 5'
      return base('bases', 'telomeres-telomerase', '3', 'apply', 3, { sub: 'telo', strands: [{ n: 'Telomerase RNA', t: three ? rna : rev(rna), a: three ? 3 : 5, b: three ? 5 : 3 }], key: rep, dna: true, slips: [{ v: rev(rep), why: 'Those are the right bases, but written from 3′ to 5′. DNA grows from 5′ to 3′.' }, { v: rep.replace(/T/g, 'U'), why: 'Telomerase makes DNA, so write T, not U.' }],
        text: 'Telomerase copies this part of its own RNA (' + (was || K[0] === 'Human' ? 'human' : '<i>' + K[0] + '</i>') + ').' + was + ' Which repeat does it add, 5′ to 3′?', todo: 'Type the bases from the 5′ end.', hints: ['Telomerase copies RNA into DNA. The DNA runs opposite to the RNA.', 'Start at the RNA’s 3′ end, on the ' + (three ? 'left' : 'right') + '. A pairs with T, and U pairs with A.'],
        solution: ['Read the RNA from its 3′ end: ' + rna.split('').join(', ') + '.', 'The DNA partners give 5′-' + rep + '-3′.', was ? 'A change in the RNA changes the repeat. That shows the RNA is the template.' : 'The same repeat is added again and again.'] });
    }
  };
  function num(topic, diff, o){ o.rel = o.rel || 0.03; o.slips = (o.slips || []).filter(function(m){ return Math.abs(m.v / o.key - 1) > 2.2 * o.rel; }); return base('count', topic, '4', 'apply', diff, o); }
  var COUNT = {
    pieces: function(r){ var kb = r.int(3, 40) * 30, f = r.pick([1000, 1200, 1500, 2000]), key = kb * 1000 / f; return num('replication-fork', 2, { sub: 'pieces', unit: 'pieces', key: key, given: { kb: kb, f: f }, text: 'One fork in E. coli copies ' + comma(kb) + ' kb. The pieces are ' + comma(f) + ' nucleotides long. About how many pieces does it make?', todo: 'Type a number.', slips: [{ v: key * 2, why: 'Only one of the two new strands is made in pieces.' }, { v: key / 1000, why: '1 kb is 1,000 nucleotides.' }, { v: key / 2, why: 'The lagging strand is as long as the whole stretch, not half of it.' }], hints: ['How long is the lagging strand after the fork has copied ' + comma(kb) + ' kb?', 'Divide ' + comma(kb * 1000) + ' by ' + comma(f) + '.'], solution: ['The lagging strand is ' + comma(kb) + ' kb, or ' + comma(kb * 1000) + ' nucleotides.', comma(kb * 1000) + ' / ' + comma(f) + ' = ' + comma(key) + ' pieces.'] }); },
    circle: function(r){ var mb = r.int(18, 80) / 10, f = r.pick([1000, 1250, 1500, 2000]), key = mb * 1e6 / f; return num('replication-origins', 3, { sub: 'circle', unit: 'pieces', key: key, given: { mb: mb, f: f }, text: 'A bacterium has one circular chromosome of ' + mb.toFixed(1) + ' million bp. Two forks leave one origin and meet on the far side. With pieces of ' + comma(f) + ' nucleotides, about how many are made in one round?', todo: 'Type a number.', slips: [{ v: key * 2, why: 'Each fork copies half the circle, and only one new strand at each fork is in pieces.' }, { v: key / 2, why: 'That is one fork. There are two.' }], hints: ['Each fork copies half the circle. On that half, one new strand is made in pieces.', 'Two halves make one whole length: ' + mb.toFixed(1) + ' million nucleotides in pieces.'], solution: ['Each fork makes ' + (mb / 2).toFixed(2) + ' million nucleotides in pieces. Two forks make ' + mb.toFixed(1) + ' million.', comma(mb * 1e6) + ' / ' + comma(f) + ' = about ' + comma(key) + ' pieces.'] }); },
    time: function(r){ var mb = r.int(18, 80) / 10, v = r.pick([600, 700, 800, 900, 1000]), key = mb * 1e6 / 2 / v / 60; return num('replication-origins', 2, { sub: 'time', unit: 'min', key: key, given: { mb: mb, v: v }, text: 'A circular chromosome has ' + mb.toFixed(1) + ' million bp and one origin. Each fork copies ' + comma(v) + ' bp a second. How long does one round take?', todo: 'Answer in minutes.', slips: [{ v: key * 2, why: 'Two forks leave the origin, so each one copies only half.' }, { v: key * 60, why: 'That is in seconds. Divide by 60.' }, { v: key / 2, why: 'You halved the distance twice. Two forks share it once.' }], hints: ['Two forks share the work.', 'One fork copies ' + (mb / 2).toFixed(2) + ' million bp. Divide by the speed, then by 60.'], solution: ['Each fork copies ' + (mb / 2).toFixed(2) + ' million bp.', comma(mb * 5e5) + ' / ' + comma(v) + ' = ' + comma(mb * 5e5 / v) + ' s.', 'Divide by 60: about ' + M.fmt(key, 3) + ' min.'] }); },
    twist: function(r){ var bp = r.int(4, 60) * 1050, key = bp / 10.5; return num('replication-fork', 2, { sub: 'twist', unit: 'turns', key: key, given: { bp: bp }, text: 'The double helix makes one turn every 10.5 bp. A fork opens ' + comma(bp) + ' bp of DNA whose ends cannot turn. How many extra turns would pile up ahead of it without topoisomerase?', todo: 'Type a number.', slips: [{ v: key * 2, why: 'Each turn of the helix that is opened is one turn to take out, not two.' }, { v: bp * 10.5, why: 'Divide by 10.5. Each turn holds 10.5 pairs.' }], hints: ['Every turn that the fork opens is pushed into the DNA ahead.', 'How many stretches of 10.5 bp are there in ' + comma(bp) + ' bp?'], solution: ['One turn for every 10.5 bp opened.', comma(bp) + ' / 10.5 = ' + comma(key) + ' turns.'] }); },
    second: function(r){ var v = r.pick([800, 900, 1000]), s = r.int(6, 30), f = r.pick([1000, 1500, 2000]), key = v * s / f; if(key !== Math.round(key)) return COUNT.second(r); return num('replication-fork', 2, { sub: 'second', unit: 'primers', key: key, given: { v: v, s: s, f: f }, text: 'A fork moves ' + comma(v) + ' bp a second, and its pieces are ' + comma(f) + ' nucleotides long. How many new primers does the lagging strand need in ' + s + ' s?', todo: 'Type a number.', slips: [{ v: v * s, why: 'That is how far the fork moves. How many pieces fit in that length?' }, { v: v / f, why: 'That is for one second.' }, { v: key * 2, why: 'The leading strand needs no new primers. Count one strand.' }], hints: ['How far does the fork move in ' + s + ' s?', 'Each piece needs one primer. Divide the distance by the length of a piece.'], solution: ['The fork moves ' + comma(v) + ' × ' + s + ' = ' + comma(v * s) + ' bp.', comma(v * s) + ' / ' + comma(f) + ' = ' + comma(key) + ' pieces, and each one needs a primer.'] }); },
    human: function(r){ var kb = r.int(4, 40) * 15, f = r.pick([100, 120, 150, 200]), b = 1500, key = kb * 1000 / f; return num('replication-fork', 2, { sub: 'human', unit: 'pieces', key: key, given: { kb: kb, f: f }, text: 'In a human cell, one fork copies ' + comma(kb) + ' kb before it meets the next one. Pieces are about ' + f + ' nucleotides long there. About how many pieces does it make?', todo: 'Type a number.', slips: [{ v: kb * 1000 / b, why: 'That uses the long pieces of bacteria. Here they are ' + f + ' nucleotides.' }, { v: key * 2, why: 'Only one of the two new strands is made in pieces.' }, { v: key / 1000, why: '1 kb is 1,000 nucleotides.' }], hints: ['The lagging strand of this fork is ' + comma(kb) + ' kb long in all.', 'Divide ' + comma(kb * 1000) + ' by ' + f + '.'], solution: [comma(kb) + ' kb is ' + comma(kb * 1000) + ' nucleotides of lagging strand.', comma(kb * 1000) + ' / ' + f + ' = ' + comma(key) + ' pieces.'] }); }
  };
  function tel(practice, level, diff, o){ if(o.key != null && !o.options){ o.rel = o.rel || 0.03; o.slips = (o.slips || []).filter(function(m){ return Math.abs(m.v / o.key - 1) > 2.2 * o.rel; }); } return base('ends', 'telomeres-telomerase', practice, level, diff, o); }
  var kb1 = function(x){ return M.fixed(x / 1000, 1); };
  var ENDS = {
    left: function(r){ var loss = r.int(5, 20) * 10, n = r.int(12, 60), stop = r.pick([4000, 4500, 5000, 5500]), a = stop + loss * n; if(a > 13000 || a % 100) return ENDS.left(r); return tel('4', 'apply', 2, { sub: 'left', unit: 'divisions', key: n, given: { a: a, loss: loss, stop: stop }, text: 'Cells without telomerase have telomeres of ' + kb1(a) + ' kb. They lose ' + loss + ' bp at each division and stop at an average of ' + kb1(stop) + ' kb. How many divisions are left?', todo: 'Type a number.', slips: [{ v: a / loss, why: 'The cells stop at ' + kb1(stop) + ' kb, not at zero.' }, { v: stop / loss, why: 'Divide what can be lost, not what is left at the stop.' }], hints: ['How many bp can be lost before the cells stop?', 'Divide ' + comma(a - stop) + ' by ' + loss + '.'], solution: ['What can be lost: ' + comma(a) + ' − ' + comma(stop) + ' = ' + comma(a - stop) + ' bp.', comma(a - stop) + ' / ' + loss + ' = ' + n + ' divisions.'] }); },
    after: function(r){ var a = r.int(80, 140) * 100, loss = r.int(5, 15) * 10, n = r.int(2, 5) * 10, key = (a - loss * n) / 1000; return tel('4', 'apply', 2, { sub: 'after', unit: 'kb', key: key, rel: 0.012, given: { a: a, loss: loss, n: n }, text: 'Telomeres of ' + kb1(a) + ' kb lose ' + loss + ' bp at each division. How long are they after ' + n + ' divisions, without telomerase?', todo: 'Answer in kb.', slips: [{ v: loss * n / 1000, why: 'That is what was lost. Take it from the start.' }, { v: (a + loss * n) / 1000, why: 'Without telomerase they get shorter, not longer.' }, { v: a / 1000 - loss * n / 100, why: 'Check the units: 1 kb is 1,000 bp.' }], hints: ['How many bp are lost in all?', loss + ' × ' + n + ' = ' + comma(loss * n) + ' bp. Turn that into kb.'], solution: [loss + ' × ' + n + ' = ' + comma(loss * n) + ' bp lost, or ' + M.fixed(loss * n / 1000, 1) + ' kb.', kb1(a) + ' − ' + M.fixed(loss * n / 1000, 1) + ' = ' + M.fixed(key, 1) + ' kb.'] }); },
    rate: function(r){ var loss = r.int(5, 19) * 10, d1 = r.int(1, 3) * 10, d2 = d1 + r.int(2, 4) * 10, b = r.int(60, 75) * 100, a = b + loss * (d2 - d1); return tel('4', 'apply', 2, { sub: 'rate', unit: 'bp', key: loss, given: { a: a, b: b, d1: d1, d2: d2 }, text: 'Telomeres average ' + kb1(a) + ' kb after ' + d1 + ' divisions and ' + kb1(b) + ' kb after ' + d2 + '. How much is lost at each division?', todo: 'Answer in bp.', slips: [{ v: (a - b) / d2, why: 'The loss happened between the two measurements. Divide by ' + (d2 - d1) + ' divisions.' }, { v: a - b, why: 'That is the loss over all ' + (d2 - d1) + ' divisions.' }, { v: loss / 1000, why: 'That is in kb. The answer should be in bp.' }], hints: ['How much was lost, and over how many divisions?', comma(a - b) + ' bp over ' + (d2 - d1) + ' divisions.'], solution: ['Lost: ' + comma(a) + ' − ' + comma(b) + ' = ' + comma(a - b) + ' bp.', 'Divisions between: ' + d2 + ' − ' + d1 + ' = ' + (d2 - d1) + '.', comma(a - b) + ' / ' + (d2 - d1) + ' = ' + loss + ' bp each.'] }); },
    where: function(r){
      var v = view(r), ask = r.pick(['short', 'short', 'telo']), ms = marks(r, [{ id: 'lag', on: 'lag', x: E - RP, w: 'the lagging copy, whose last primer was removed' }, { id: 'lagT', on: 'lagT', x: E, w: 'the 3′ end of the old strand that hangs over' }, { id: 'lead', on: 'lead', x: E, w: 'the leading copy, which ran to the last letter' }, { id: 'leadT', on: 'leadT', x: E, w: 'the 5′ end of the other old strand' }]), key = ask === 'short' ? 'lag' : 'lagT', L = ms.filter(function(m){ return m.id === key; })[0].l;
      return tel('3', 'apply', 2, { sub: 'where', fig: { view: 'end', s: SG, v: v, marks: ms, plain: true }, options: markOpts(ms, function(m){ return m.id === key ? '' : 'That is ' + m.w + '.'; }), answer: L, text: ask === 'short' ? 'The end of a chromosome has just been copied. Which strand is too short?' : 'The end of a chromosome has just been copied. Which end does telomerase make longer?', todo: 'Tap a mark on the picture, or choose its letter.', hints: ask === 'short' ? ['The strand made in pieces needs a primer for every piece, the last one too.', 'Where the last primer was, no piece lies behind it to fill the gap.'] : ['Telomerase makes DNA, so it can add only to a 3′ end.', 'It works on the longer strand, the one that hangs over.'], solution: ask === 'short' ? ['The last primer of the lagging copy was removed.', 'Polymerase needs a 3′ end behind the gap, and there is none. So ' + L + ' stays short.'] : ['The old strand that hangs over ends in 3′, at ' + L + '.', 'Telomerase pairs its RNA with that end and adds repeats to it. The short strand is filled in afterward.'] });
    },
    read: function(r){
      var id = r.pick(['on', 'off', 'late']), a = r.int(70, 100) * 100, l = r.int(5, 9) * 10, step = 20, y = [0, 1, 2, 3].map(function(i){ var d = i * step, e = r.int(-1, 1) * 100; return id === 'on' ? a + e : id === 'off' ? a - l * d : a - l * Math.min(d, 40) + (d > 40 ? 100 : 0); }), T = { on: 'Telomerase was active from the start', off: 'Telomerase was not active', late: 'Telomerase became active after about 40 divisions', dead: 'The cells died after 40 divisions' };
      return tel('5', 'analyze', 2, { sub: 'read', id: id, y: y, table: { head: ['Divisions', '0', '20', '40', '60'], rows: [['Telomeres (kb)'].concat(y.map(kb1))] }, options: choice(r, Object.keys(T).map(function(k){ return [k, T[k], k === id ? '' : k === 'on' ? 'Then the length would hold steady from the start.' : k === 'off' ? 'Then the length would keep falling to the last count.' : k === 'late' ? 'Then the length would fall at first and hold steady later.' : 'Dead cells do not divide, and these reached 60 divisions.']; })), answer: id, text: 'Human cells in a dish are counted and their telomeres measured. What fits these results best?', todo: 'Invented data.', hints: ['Look at the change from one count to the next.', 'A steady loss means that nothing is adding repeats. A steady length means that something is.'], solution: [id === 'on' ? 'The length hardly changes over 60 divisions, though each division takes a little away.' : id === 'off' ? 'The length falls by about ' + kb1(l * step) + ' kb in every 20 divisions, to the end.' : 'The length falls until 40 divisions, then stops falling.', T[id] + '.'] });
    },
    why: function(r){
      var Q = r.pick([
        ['A bacterium copies its circular chromosome ' + r.int(20, 90) + ' times. How much does the circle lose from its ends?', 'none', [['none', 'Nothing', ''], ['bit', 'A little, at every round', 'A circle has no end, so there is always a piece behind each primer to fill the gap.'], ['one', 'A little, but only on the lagging strand', 'On a circle every lagging piece has a neighbor, so every primer can be replaced.'], ['all', 'Too much, so bacteria need telomerase', 'Bacteria with circular chromosomes have no telomeres and no need for telomerase.']], ['What stops the last primer on a line from being replaced?', 'Is there a last piece on a circle?'], ['The problem comes from the last primer, which has no piece behind it.', 'A circle has no end, so every primer has a piece behind it and nothing is lost.']],
        ['A drug blocks telomerase in tumor cells whose telomeres are ' + r.int(4, 7) + ' kb above the stopping length. What do you expect?', 'slow', [['slow', 'They divide many more times before they stop', ''], ['now', 'They stop dividing at once', 'Nothing is short yet. Only a little is lost at each division.'], ['never', 'Nothing ever changes', 'Without telomerase each division takes a little away, so the telomeres run down.'], ['fork', 'Their forks stall', 'Telomerase works only at the ends. Forks do not need it.']], ['How much is lost at each division: some bp or some kb?', 'The loss is 50 to 200 bp at a time.'], ['Each division takes only 50 to 200 bp.', 'So several kb last for many divisions. The drug acts slowly.']],
        ['Cells get a TERT protein with a dead active site. What happens to their telomeres?', 'fall', [['fall', 'They keep getting shorter', ''], ['hold', 'They hold their length', 'Holding the length takes new repeats, and this enzyme cannot make them.'], ['grow', 'They get longer', 'This enzyme binds but cannot add repeats.'], ['gone', 'They are lost at the first division', 'Each division takes only a little.']], ['What does the active site of telomerase do?', 'Without new repeats, what does each division do?'], ['The active site copies the RNA into DNA. Without it no repeats are added.', 'So the telomeres shorten as in cells without telomerase. This makes it a good control.']]
      ]);
      return tel('6', 'apply', 2, { sub: 'why', options: choice(r, Q[2]), answer: Q[1], text: Q[0], todo: 'Choose the best answer.', hints: Q[3], solution: Q[4] });
    }
  };
  var SETS = { fork: [FORK, ['three', 'side', 'add', 'primer', 'order', 'seal']], missing: [MISS, ['picture', 'picture', 'pulse', 'tube']], bases: [BASES, ['next', 'primer', 'strand', 'telo']], count: [COUNT, ['pieces', 'circle', 'time', 'twist', 'second', 'human']], ends: [ENDS, ['left', 'after', 'rate', 'where', 'where', 'read', 'why']] };
  function generate(r, type, sub){ var S = SETS[type || r.pick(TYPES).value], k = sub || r.pick(S[1]); return S[0][k](r); }

  /* ---- reading what is typed */
  // bases: spaces, dashes, 5' and 3' are fine; a strand typed as 3'-...-5' is turned round
  function readBases(a){ var t = String(a == null ? '' : a).toUpperCase().replace(/[’′‘`´]/g, "'"); if(!t.trim()) return null; var back = /^\s*3\s*'?/.test(t) || /5\s*'?\s*$/.test(t); var b = t.replace(/[35]\s*'?/g, '').replace(/[\s,;.\-–—−|]+/g, ''); if(!b || /[^ACGTU]/.test(b)) return NaN; return back ? rev(b) : b; }
  function readNum(a, unit){ var t = String(a == null ? '' : a).toLowerCase().replace(/[−–]/g, '-').trim(); if(!t) return null; var m = /-?(\d{1,3}(?:[ ,]\d{3})+(?:\.\d+)?|\d*\.?\d+)\s*(million|mb|m(?![a-z])|kb|k(?![a-z])|thousand|bp|nt|min|s(?:ec)?(?![a-z])|h)?/.exec(t); if(!m) return NaN; var v = parseFloat(m[1].replace(/[ ,]/g, '')), u = m[2] || ''; if(/^-/.test(m[0])) v = -v;
    if(unit === 'kb') return /^(bp|nt)$/.test(u) ? v / 1000 : v; if(unit === 'bp') return u === 'kb' ? v * 1000 : v; if(unit === 'min') return /^s/.test(u) ? v / 60 : u === 'h' ? v * 60 : v; if(/million|mb|^m$/.test(u)) return v * 1e6; if(/^k|thousand/.test(u)) return v * 1000; return v; }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] }; var o = p.options.filter(function(x){ return x.key === a; })[0]; return { ok: false, why: [(o && o.why) || 'Not that one.'] }; }
    if(p.type === 'bases'){
      var b = readBases(a); if(b == null) return { blank: true, why: ['Type the bases first.'] }; if(typeof b !== 'string') return { blank: true, why: ['Use only the letters A, C, G and ' + (p.dna ? 'T' : 'U') + '.'] };
      if(b === p.key) return { ok: true, why: [] }; var h = p.slips.filter(function(m){ return m.v === b; })[0]; if(h) return { ok: false, why: [h.why] };
      if(b.length !== p.key.length) return { ok: false, why: ['You have ' + b.length + ' base' + (b.length === 1 ? '' : 's') + '. The answer has ' + p.key.length + '.'] };
      if(p.dna && /U/.test(b)) return { ok: false, why: ['This strand is DNA, so it has T, not U.'] }; if(!p.dna && /T/.test(b)) return { ok: false, why: ['This strand is RNA, so it has U, not T.'] };
      var i = 0; while(b[i] === p.key[i]) i++; return { ok: false, why: [(i ? 'The first ' + (i === 1 ? 'base is' : NUM[i] + ' are') + ' right. Check base ' + (i + 1) + '.' : 'Start again from the other strand’s 3′ end.') + ' A pairs with ' + (p.dna ? 'T' : 'U') + ', G with C.'] };
    }
    var x = readNum(a, p.unit); if(x == null) return { blank: true, why: ['Type a number.'] }; if(typeof x !== 'number' || !isFinite(x)) return { blank: true, why: ['Type one number, such as ' + (p.key > 1000 ? '1,500' : '25') + '.'] };
    if(Math.abs(x / p.key - 1) <= p.rel + 1e-9) return { ok: true, why: [] }; var s = p.slips.filter(function(m){ return Math.abs(x / m.v - 1) <= p.rel; })[0]; if(s) return { ok: false, why: [s.why] };
    if(Math.abs(x / p.key - 1) <= 2 * p.rel) return { ok: false, why: ['Close. Round only at the end.'] }; if([10, 100, 1000].some(function(k){ return Math.abs(x * k / p.key - 1) < p.rel || Math.abs(x / k / p.key - 1) < p.rel; })) return { ok: false, why: ['The digits are right. Count the zeros again.'] };
    return { ok: false, why: ['Not yet. ' + p.hints[0]] };
  }
  function answerText(p){ if(p.options){ var o = p.options.filter(function(x){ return x.key === p.answer; })[0]; return o.t; } if(p.type === 'bases') return p.sub === 'next' ? p.key.split('').join(', ') : '5′-' + p.key + '-3′'; return (p.unit === 'min' ? M.fmt(p.key, 3) : p.unit === 'kb' ? M.fixed(p.key, 1) : comma(p.key)) + ' ' + p.unit; }

  M.register('replicationForkLab', { K: { F: F, X1: X1, GAP: GAP, P: P, T0: T0, T1: T1, OUT: OUT, U: U, LAY: LAY, LEAD: LEAD, RATE: RATE, SWAP0: SWAP0, SWAP: SWAP, SEAL0: SEAL0, SEAL: SEAL, E: E, RP: RP, ADD: ADD, X0: X0, SG: SG, S1: S1, EU: EU, AGE: AGE }, PROTEINS: PROTEINS, protein: protein, forkAt: forkAt, whenAt: whenAt, state: state, chain: chain, chainOut: chainOut, endState: endState, chainEnd: chainEnd, gBase: gBase, COMP: COMP, telomere: telomere, comma: comma, comp: comp, rev: rev, TYPES: TYPES, SUBS: SETS, generate: generate, check: check, readBases: readBases, readNum: readNum, answerText: answerText });
})(typeof window !== 'undefined' ? window : globalThis);
