/* PCR Lab, the model and the problems (docs/tools-v2-pcr-lab-brief.md): CelMath.pcrLab. Pure functions, no DOM. OWNED BY
   THIS TOOL ONLY.

   THE STRANDS. A strand is { d, a, b }: d = 1 reads 5' to 3' from left to right (like the top strand), d = -1 the other way;
   a and b are its left and right ends. copy() is the only way to make one: a primer pairs with the strand if its whole place
   is there, and the new strand runs from the primer's 5' end to the end of its template. Nothing else is assumed: which
   strands have the target length, and when they appear, is counted from the strands (tree, census), never from a formula.
   THE PRIMERS are 18 or so letters on two real human genes (fits, outcome), with the notes' rule for the melting temperature,
   2 for each A or T and 4 for each G or C, and 5 degrees off for each letter that does not match.
   THE CURVES: copies = start x 2^cycle, a line at 6.55e10 copies (so 1,000,000 copies cross at cycle 16, as in the notes). */
(function(G){
  'use strict';
  var M = G.CelMath; if(!M) return;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  // coding sequences, read from NCBI on 2026-12-28 (accessions in the brief)
  var GENES = {
    HBB: { name: 'human β-globin', s: 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAGAGGTTCTTTGAGTCCTTTGGGGATCTGTCCACTCCTGATGCTGTTATGGGCAACCCTAAGGTGAAGGCTCATGGCAAGAAAGTGCTCGGTGCCTTTAGTGATGGCCTGGCTCACCTGGACAACCTCAAGGGCACCTTTGCCACACTGAGTGAGCTGCACTGTGACAAGCTGCACGTGGATCCTGAGAACTTCAGGCTCCTGGGCAACGTGCTGGTCTGTGTGCTGGCCCATCACTTTGGCAAAGAATTCACCCCACCAGTGCAGGCTGCCTATCAGAAAGTGGTGGCTGGTGTGGCTAATGCCCTGGCCCACAAGTATCACTAA' },
    HBD: { name: 'human δ-globin', s: 'ATGGTGCATCTGACTCCTGAGGAGAAGACTGCTGTCAATGCCCTGTGGGGCAAAGTGAACGTGGATGCAGTTGGTGGTGAGGCCCTGGGCAGATTACTGGTGGTCTACCCTTGGACCCAGAGGTTCTTTGAGTCCTTTGGGGATCTGTCCTCTCCTGATGCTGTTATGGGCAACCCTAAGGTGAAGGCTCATGGCAAGAAGGTGCTAGGTGCCTTTAGTGATGGCCTGGCTCACCTGGACAACCTCAAGGGCACTTTTTCTCAGCTGAGTGAGCTGCACTGTGACAAGCTGCACGTGGATCCTGAGAACTTCAGGCTCTTGGGCAATGTGCTGGTGTGTGTGCTGGCCCGCAACTTTGGCAAGGAATTCACCCCACAAATGCAGGCTGCCTATCAGAAGGTGGTGGCTGGTGTGGCTAATGCCCTGGCTCACAAGTACCATTGA' },
    INS: { name: 'human insulin', s: 'ATGGCCCTGTGGATGCGCCTCCTGCCCCTGCTGGCGCTGCTGGCCCTCTGGGGACCTGACCCAGCCGCAGCCTTTGTGAACCAACACCTGTGCGGCTCACACCTGGTGGAAGCTCTCTACCTAGTGTGCGGGGAACGAGGCTTCTTCTACACACCCAAGACCCGCCGGGAGGCAGAGGACCTGCAGGTGGGGCAGGTGGAGCTGGGCGGGGGCCCTGGTGCAGGCAGCCTGCAGCCCTTGGCCCTGGAGGGGTCCCTGCAGAAGCGTGGCATTGTGGAACAATGCTGTACCAGCATCTGCTCCCTCTACCAGCTGGAGAACTACTGCAACTAG' },
    GAPDH: { name: 'human GAPDH', s: 'ATGGGGAAGGTGAAGGTCGGAGTCAACGGATTTGGTCGTATTGGGCGCCTGGTCACCAGGGCTGCTTTTAACTCTGGTAAAGTGGATATTGTTGCCATCAATGACCCCTTCATTGACCTCAACTACATGGTTTACATGTTCCAATATGATTCCACCCATGGCAAATTCCATGGCACCGTCAAGGCTGAGAACGGGAAGCTTGTCATCAATGGAAATCCCATCACCATCTTCCAGGAGCGAGATCCCTCCAAAATCAAGTGGGGCGATGCTGGCGCTGAGTACGTCGTGGAGTCCACTGGCGTCTTCACCACCATGGAGAAGGCTGGGGCTCATTTGCAGGGGGGAGCCAAAAGGGTCATCATCTCTGCCCCCTCTGCTGATGCCCCCATGTTCGTCATGGGTGTGAACCATGAGAAGTATGACAACAGCCTCAAGATCATCAGCAATGCCTCCTGCACCACCAACTGCTTAGCACCCCTGGCCAAGGTCATCCATGACAACTTTGGTATCGTGGAAGGACTCATGACCACAGTCCATGCCATCACTGCCACCCAGAAGACTGTGGATGGCCCCTCCGGGAAACTGTGGCGTGATGGCCGCGGGGCTCTCCAGAACATCATCCCTGCCTCTACTGGCGCTGCCAAGGCTGTGGGCAAGGTCATCCCTGAGCTGAACGGGAAGCTCACTGGCATGGCCTTCCGTGTCCCCACTGCCAACGTGTCAGTGGTGGACCTGACCTGCCGTCTAGAAAAACCTGCCAAATATGATGACATCAAGAAGGTGGTGAAGCAGGCGTCGGAGGGCCCCCTCAAGGGCATCCTGGGCTACACTGAGCACCAGGTGGTCTCCTCTGACTTCAACAGCGACACCCACTCCTCCACCTTTGACGCTGGGGCTGGCATTGCCCTCAACGACCACTTTGTCAAGCTCATTTCCTGGTATGACAACGAATTTGGCTACAGCAACAGGGTGGTGGACCTCATGGCCCACATGGCCTCCAAGGAGTAA' },
    GFP: { name: 'jellyfish GFP', s: 'ATGAGTAAAGGAGAAGAACTTTTCACTGGAGTTGTCCCAATTCTTGTTGAATTAGATGGTGATGTTAATGGGCACAAATTTTCTGTCAGTGGAGAGGGTGAAGGTGATGCAACATACGGAAAACTTACCCTTAAATTTATTTGCACTACTGGAAAACTACCTGTTCCATGGCCAACACTTGTCACTACTTTCTCTTATGGTGTTCAATGCTTTTCAAGATACCCAGATCATATGAAACAGCATGACTTTTTCAAGAGTGCCATGCCCGAAGGTTATGTACAGGAAAGAACTATATTTTTCAAAGATGACGGGAACTACAAGACACGTGCTGAAGTCAAGTTTGAAGGTGATACCCTTGTTAATAGAATCGAGTTAAAAGGTATTGATTTTAAAGAAGATGGAAACATTCTTGGACACAAATTGGAATACAACTATAACTCACACAATGTATACATCATGGCAGACAAACAAAAGAATGGAATCAAAGTTAACTTCAAAATTAGACACAACATTGAAGATGGAAGCGTTCAACTAGCAGACCATTATCAACAAAATACTCCAATTGGCGATGGCCCTGTCCTTTTACCAGACAACCATTACCTGTCCACACAATCTGCCCTTTCGAAAGATCCCAACGAAAAGAGAGACCACATGGTCCTTCTTGAGTTTGTAACAGCTGCTGGGATTACACATGGCATGGATGAACTATACAAATAA' }
  };
  var COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
  function rev(s){ return s.split('').reverse().join(''); }
  function comp(s){ return s.split('').map(function(c){ return COMP[c]; }).join(''); }
  function rc(s){ return rev(comp(s)); }
  function gc(s){ return s.replace(/[AT]/g, '').length; }
  function tm(s){ return 2 * (s.length - gc(s)) + 4 * gc(s); }

  /* ---------------------------------------------------------------- the strands, copied one by one */
  var W = { L: 1000, a: 300, b: 700, p: 60 }; // the starting piece, the target in it, a primer as drawn (really about 20)
  function kind(s, w){ w = w || W; return s.old ? 'old' : s.a === w.a && s.b === w.b ? 'target' : 'long'; }
  // which: 'both', 'F' or 'R', the primers in the tube
  function copy(s, w, which){
    w = w || W;
    if(s.d === 1) return which !== 'F' && s.a <= w.b - w.p && s.b >= w.b ? { d: -1, a: s.a, b: w.b } : null;
    return which !== 'R' && s.a <= w.a && s.b >= w.a + w.p ? { d: 1, a: w.a, b: s.b } : null;
  }
  // the double strands after c cycles, top to bottom: each one's upper strand and its copy, then its lower strand and its copy
  var TREE = {};
  function tree(c, w, which){
    var key = !w && !which && c; if(key !== false && TREE[key]) return TREE[key]; w = w || W;
    var l = [{ top: { d: 1, a: 0, b: w.L, old: true, at: 0 }, bot: { d: -1, a: 0, b: w.L, old: true, at: 0 } }], i;
    for(i = 1; i <= c; i++){ var n = []; l.forEach(function(x){ if(x.top) n.push({ top: x.top, bot: made(copy(x.top, w, which), i), fresh: 'bot' }); if(x.bot) n.push({ top: made(copy(x.bot, w, which), i), bot: x.bot, fresh: 'top' }); }); l = n; }
    if(key !== false) TREE[key] = l; return l;
  }
  function made(s, i){ if(s) s.at = i; return s; }
  // the same thing counted in classes of equal strands, so that 30 cycles are no work: strands and double strands of each kind
  function census(c, w, which){
    w = w || W; var S = {}, i, D = { target: 0, other: 1 }; function key(s){ return [s.d, s.a, s.b, s.old ? 1 : 0].join(); }
    function add(m, s, n){ var k = key(s); if(!m[k]) m[k] = { s: s, n: 0 }; m[k].n += n; }
    add(S, { d: 1, a: 0, b: w.L, old: true }, 1); add(S, { d: -1, a: 0, b: w.L, old: true }, 1);
    for(i = 0; i < c; i++){ var add2 = [], pairs = 0, all = 0; Object.keys(S).forEach(function(k){ var x = S[k], y = copy(x.s, w, which); all += x.n; if(y){ add2.push([y, x.n]); if(kind(x.s, w) === 'target' && kind(y, w) === 'target') pairs += x.n; } }); add2.forEach(function(q){ add(S, q[0], q[1]); }); D = { target: pairs, other: all - pairs }; }
    var o = { c: c, old: 0, long: 0, target: 0, all: 0, dsTarget: D.target, ds: D.target + D.other }; Object.keys(S).forEach(function(k){ o[kind(S[k].s, w)] += S[k].n; o.all += S[k].n; }); return o;
  }

  /* one cycle, u from 0 to 1: the temperature, and how far apart, landed and copied everything is */
  var CYC = 4, PILE = 1.5, END = CYC + PILE, LAST = 30, PH = { h0: 0.1, h1: 0.27, c1: 0.41, l1: 0.57, w1: 0.67, e1: 0.97 };
  function seg(u, a, b){ return clamp((u - a) / (b - a), 0, 1); }
  function phase(u, first){
    var T0 = first ? 55 : 72, T = u < PH.h0 ? T0 + (95 - T0) * seg(u, 0, PH.h0) : u < PH.h1 ? 95 : u < PH.c1 ? 95 - 35 * seg(u, PH.h1, PH.c1) : u < PH.l1 ? 60 : u < PH.w1 ? 60 + 12 * seg(u, PH.l1, PH.w1) : 72;
    return { T: T, part: seg(u, 0.085, PH.h1), land: seg(u, PH.c1, PH.l1 - 0.02), ext: seg(u, PH.w1 - 0.01, PH.e1), name: u < PH.h1 ? 'hot' : u < PH.l1 ? 'cool' : 'warm' };
  }
  // how much of a new strand is there: every polymerase works at the same speed, so the short ones are done first
  function grown(s, ext, w){ w = w || W; var len = Math.min(s.b - s.a, w.p + ext * (Math.max(w.L - w.a, w.b) - w.p)); return s.d === 1 ? { d: 1, a: s.a, b: s.a + len } : { d: -1, a: s.b - len, b: s.b }; }
  function run(v, w){
    v = clamp(v, 0, END); if(v > CYC + 1e-6){ var n = CYC + (v - CYC) / PILE * (LAST - CYC); return { v: v, pile: true, cyc: n, done: Math.floor(n + 1e-6) }; }
    // until the pairs part, a cycle's last picture stays
    var c = Math.min(CYC - 1, Math.floor(v + 1e-9)), u = clamp(v - c, 0, 1), p = phase(u, c === 0); if(c > 0 && u < 0.07){ var t = p.T; c--; u = 1; p = phase(1); p.T = t; } p.v = v; p.c = c; p.u = u; p.done = u >= PH.e1 ? c + 1 : c; p.tree = tree(c, w); p.next = tree(c + 1, w); return p;
  }
  function comma(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function chain(v){
    var r = run(v), c = r.c; if(r.pile){ var n = census(r.done); return [{ t: 'Too long: only 2 more in each cycle', role: 'l' }, { t: 'target length: ' + (r.done < 7 ? 'taking over' : 'about twice as many'), role: 't' }]; }
    if(v <= 0.001) return [{ t: 'One piece of DNA', role: 'o' }, { t: 'the yellow part is the target', role: 't' }];
    if(r.u >= PH.e1) return [[{ t: 'Both copies run past the target', role: 'l' }, { t: 'nothing told them to stop', role: 'l' }], [{ t: 'Copying a long strand stops at its end', role: 'l' }, { t: 'the first 2 strands of target length', role: 't' }], [{ t: 'Target strands were copied too', role: 't' }, { t: 'the first 2 double strands of target length', role: 't' }], [{ t: '8 of 16 pieces are the target now', role: 't' }, { t: 'and they are the ones that double', role: 't' }]][c];
    if(r.name === 'hot' && r.T < 88) return [{ t: 'The tube heats up', role: 'h' }, { t: 'the base pairs still hold', role: 'o' }];
    if(r.name === 'cool' && r.T > 62) return [{ t: 'The tube cools', role: 'p' }, { t: 'soon primers can hold on', role: 'p' }];
    if(r.name === 'warm' && r.T < 70) return [{ t: 'Primers sit in place', role: 'p' }, { t: 'the tube warms to 72 °C', role: 'h' }];
    if(r.name === 'hot') return [{ t: '95 °C breaks the base pairs', role: 'h' }, { t: 'the strands come apart', role: 'o' }];
    if(r.name === 'cool') return [{ t: '60 °C lets primers pair', role: 'p' }, { t: 'one on each strand, pointing at each other', role: 'p' }];
    return [{ t: '72 °C: polymerase works', role: 'h' }, { t: 'it adds letters to each primer’s 3′ end', role: 'n' }, { t: c === 0 ? 'and runs on past the target' : 'until the template stops', role: c === 0 ? 'l' : 't' }];
  }

  /* ---------------------------------------------------------------- two primers on beta-globin, and its near twin */
  var N = GENES.HBB.s.length, MIN = 15, MAX = 22, GAP = 30, OFF = 5, T0 = 30, T1 = 75;
  function start(){ return { F: { x: 22, n: 18, out: false }, R: { x: 268, n: 18, out: false }, T: 50 }; }
  // x is the end that marks the piece: the left end of the forward primer's place, the right end of the reverse primer's
  function primer(st, k){
    var p = st[k], a = k === 'F' ? p.x : p.x - p.n, b = a + p.n, s = GENES.HBB.s.slice(a, b), d = (k === 'F') === !p.out ? 1 : -1;
    var q = { k: k, a: a, b: b, n: p.n, d: d, on: d === 1 ? 'bottom' : 'top', seq: d === 1 ? s : rc(s) }; q.tm = tm(q.seq); return q;
  }
  function fits(st, k, gene){
    var q = primer(st, k), g = GENES[gene].s, h = GENES.HBB.s, miss = [], i; for(i = q.a; i < q.b; i++) if(g[i] !== h[i]) miss.push(i);
    var last = q.d === 1 ? q.b - 1 : q.a, t = q.tm - OFF * miss.length, lands = st.T <= t; return { miss: miss, tm: t, lands: lands, end: miss.indexOf(last) < 0, grows: lands && miss.indexOf(last) < 0 };
  }
  function outcome(st, gene){
    var f = fits(st, 'F', gene), r = fits(st, 'R', gene), F = primer(st, 'F'), R = primer(st, 'R'), n = (f.grows ? 1 : 0) + (r.grows ? 1 : 0), face = F.d === 1 && R.d === -1;
    return { F: f, R: r, how: n === 2 && face ? 'double' : n ? 'line' : 'none', grows: n, face: face, bp: R.b - F.a };
  }
  function limits(st, k){ return k === 'F' ? [0, st.R.x - st.R.n - GAP - st.F.n] : [st.F.x + st.F.n + GAP + st.R.n, N]; }
  function chainPrimers(st){
    var b = outcome(st, 'HBB'), d = outcome(st, 'HBD'), F = primer(st, 'F'), R = primer(st, 'R');
    if(!b.F.lands && !b.R.lands) return [{ t: st.T + ' °C is too hot for both primers', role: 'h' }, { t: 'nothing to build on', role: 'o' }, { t: 'no copies', role: 'b' }];
    if(!b.F.lands || !b.R.lands) return [{ t: st.T + ' °C is too hot for the ' + (b.F.lands ? 'reverse' : 'forward') + ' primer', role: 'h' }, { t: 'only one strand is copied', role: 'l' }, { t: 'no doubling', role: 'b' }];
    if(!b.face) return F.d === R.d ? [{ t: 'Both primers sit on the ' + F.on + ' strand', role: 'p' }, { t: 'the other strand is never copied', role: 'l' }, { t: 'no doubling', role: 'b' }] : [{ t: 'The primers point away from each other', role: 'p' }, { t: 'the piece between them is not copied', role: 'l' }, { t: 'no doubling', role: 'b' }];
    var head = { t: 'The primers face each other', role: 'p' }, mid = { t: 'the ' + b.bp + ' bp between them doubles', role: 't' };
    if(d.how === 'double') return [mid0(st, d), { t: 'the twin gene is copied too', role: 'b' }]; if(d.how === 'line') return [head, mid, { t: 'one primer also starts on the twin', role: 'l' }]; return [head, mid, { t: 'the twin gene is left alone', role: 'o' }];
  }
  function mid0(st, d){ var n = d.F.miss.length + d.R.miss.length; return n ? { t: st.T + ' °C is cool enough for a poor match', role: 'h' } : { t: 'Both genes have the same letters here', role: 'p' }; }

  /* ---------------------------------------------------------------- qPCR */
  var LINE = 1e6 * 65536, TOP = 10, CMAX = 40;
  function ct(n0, eff){ return Math.log(LINE / n0) / Math.log(1 + (eff == null ? 1 : eff)); }
  function startOf(c){ return LINE / Math.pow(2, c); }
  function glow(n0, c){ var x = n0 * Math.pow(2, c) / LINE; return x / (1 + x / TOP); } // 1 is about the line; levels off at 10
  function glowAt(c0, c, f){ if(c0 == null) return 0; var x = Math.pow(f || 2, c - c0); return x / (1 + x / TOP); } // the same, from the crossing cycle
  var GLINE = 1 / (1 + 1 / TOP);
  function chainCt(a, b){ var d = Math.abs(a - b), n = M.fixed(d, 1).replace(/\.0$/, ''), k = Math.pow(2, d), hi = a < b ? 'A' : 'B'; if(d < 0.05) return [{ t: 'Both cross at cycle ' + M.fixed(a, 1), role: 'o' }, { t: 'the same amount at the start', role: 't' }]; return [{ t: hi + ' crosses ' + n + (n === '1' ? ' cycle' : ' cycles') + ' sooner', role: hi === 'A' ? 'a' : 'c' }, { t: '2 to the power ' + n + ' is ' + times(k), role: 'o' }, { t: hi + ' began with ' + times(k) + ' times as much', role: 't' }]; }
  function times(k){ return k < 10 ? M.fmt(k, 2) : k < 1000 ? M.fmt(k, 2) : comma(+k.toPrecision(2)); }

  /* ================================================================ problems */
  var TYPES = [{ value: 'design', label: 'Design primers' }, { value: 'melt', label: 'Pick a temperature' }, { value: 'cycles', label: 'Count the strands' }, { value: 'ct', label: 'Read a qPCR' }, { value: 'fold', label: 'Compare samples' }];
  var TOPIC = 'pcr-qpcr';
  function base(type, practice, level, diff, o){ o.type = type; o.topic = TOPIC; o.practice = practice; o.level = level; o.diff = diff; if(o.slips && typeof o.key === 'number') o.slips = o.slips.filter(function(x){ return Math.abs(x.v - o.key) > 2 * Math.max(o.rel * Math.abs(o.key), o.abs || 0, 1e-9); }); return o; } // a slip that lands on the right number is no slip
  function choice(r, list){ return M.shuffle(r, list).map(function(x){ return { key: x[0], t: x[1], why: x[2] || '' }; }); }
  function marks(r, list){ list = M.shuffle(r, list); return list.map(function(m, i){ m.l = 'ABCD'[i]; return m; }); }
  function at(ms, id){ return ms.filter(function(m){ return m.id === id; })[0].l; }
  function ok5(s){ return !/(.)\1\1\1/.test(s) && s !== rc(s) && s !== rev(s) && s !== comp(s); }
  // a window of a real gene, whose first and last n letters make primers that no slip can hit by chance
  function windowOf(r, len, n, gene){
    for(;;){ var k = gene || r.pick(['HBB', 'INS', 'GAPDH', 'GFP']), g = GENES[k], x = r.int(0, g.s.length - len), t = g.s.slice(x, x + len), a = t.slice(0, n), b = t.slice(-n), l = [a, rev(a), comp(a), rc(a), b, rev(b), comp(b), rc(b)]; if(ok5(a) && ok5(b) && new Set(l).size === 8 && new Set(a.split('')).size > 2 && new Set(b.split('')).size > 2) return { gene: k, name: g.name, x: x, t: t }; }
  }
  function five(s){ return '5′-' + s + '-3′'; }
  function many(n, w){ return comma(n) + ' ' + w + (n === 1 ? '' : 's'); }
  var SEQT = 'Type it from its 5′ end. Spaces and small letters are fine.';

  var DESIGN = {
    fwd: function(r){
      var n = r.int(8, 10), w = windowOf(r, 16, n), key = w.t.slice(0, n);
      return base('design', '4', 'apply', 2, { sub: 'fwd', dna: true, fig: { view: 'seq', t: w.t, from: 0, n: n, side: 'F' }, gene: w.gene, key: key, text: 'The piece to copy starts at the left end of this top strand, from ' + w.name + '. Write the forward primer, ' + n + ' letters long.', todo: SEQT,
        slips: [{ v: comp(key), why: 'That is the bottom strand’s sequence. A primer like that would not pair with the bottom strand. It is the bottom strand.' }, { v: rc(key), why: 'That pairs with the top strand and points left, away from the piece.' }, { v: rev(key), why: 'The letters are right, but backward. The top strand is written from its 5′ end already.' }, { v: rc(w.t.slice(-n)), why: 'That is a reverse primer for the other end.' }],
        hints: ['The forward primer must point right, into the piece. So it pairs with the bottom strand.', 'What pairs with the bottom strand is what the top strand already says.'],
        solution: ['The forward primer pairs with the bottom strand and grows to the right.', 'So it reads the same as the top strand: the first ' + n + ' letters, ' + five(key) + '.'] });
    },
    rev: function(r){
      var n = r.int(8, 10), w = windowOf(r, 16, n), end = w.t.slice(-n), key = rc(end);
      return base('design', '4', 'apply', 3, { sub: 'rev', dna: true, fig: { view: 'seq', t: w.t, from: 16 - n, n: n, side: 'R' }, gene: w.gene, key: key, text: 'The piece to copy ends at the right end of this top strand, from ' + w.name + '. Write the reverse primer, ' + n + ' letters long.', todo: SEQT,
        slips: [{ v: end, why: 'That is the top strand itself. It would pair with the bottom strand and point right, away from the piece.' }, { v: comp(end), why: 'You took the partner letters. They pair, but you wrote them from the 3′ end. Now turn the word round.' }, { v: rev(end), why: 'You turned the letters round but kept them. Swap each for its partner as well.' }, { v: w.t.slice(0, n), why: 'That is a forward primer for the other end.' }],
        hints: ['The reverse primer pairs with the top strand and points left, into the piece.', 'Take the last ' + n + ' letters: ' + end + '. Write the partner of each. Then read the result from right to left.'],
        solution: ['Last ' + n + ' letters of the top strand: ' + five(end) + '.', 'Partner letters under them: 3′-' + comp(end) + '-5′.', 'Read from the 5′ end: ' + five(key) + '.'] });
    },
    pick: function(r){
      var n = r.int(9, 11), w = windowOf(r, n + 6, n), end = w.t.slice(-n), key = rc(end);
      return base('design', '4', 'apply', 2, { sub: 'pick', fig: { view: 'seq', t: w.t, from: 6, n: n, side: 'R' }, gene: w.gene, end: end, text: 'The piece to copy ends at the right end of this top strand. Which one is the reverse primer?', todo: 'All four are written 5′ to 3′.', mono: true,
        options: choice(r, [['ok', key], ['same', end, 'That is the top strand itself. It pairs with the bottom strand and points away from the piece.'], ['comp', comp(end), 'These are the partner letters, but written from the 3′ end. Written 5′ to 3′, this does not pair.'], ['back', rev(end), 'That is the top strand backward. Its letters are not the partners.']]), answer: 'ok',
        hints: ['It must pair with the top strand, so first find the partner of each letter.', 'The two strands run opposite ways. So the partner’s 5′ end lies under the last letter.'],
        solution: ['Partner letters: 3′-' + comp(end) + '-5′.', 'From the 5′ end that reads ' + five(key) + '.'] });
    },
    pair: function(r){
      var a = r.int(20, 30) / 100, b = r.int(68, 78) / 100, flip = r() < 0.5, mid = r.int(44, 54) / 100;
      var W2 = { ok: '', away: 'Both point away from the piece. What they copy lies outside it, and the copies never meet.', same: 'Both sit on the same strand. The other strand is never copied, so nothing doubles.', part: 'These two do double something, but only part of the piece: one starts in the middle.' };
      var l = [{ id: 'ok', F: [a, 1], R: [b, -1] }, { id: 'away', F: [a, -1], R: [b, 1] }, { id: 'same', F: [a, flip ? 1 : -1], R: [b, flip ? 1 : -1] }, { id: 'part', F: [flip ? mid : a, 1], R: [flip ? b : mid, -1] }], ms = marks(r, l);
      return base('design', '3', 'apply', 2, { sub: 'pair', fig: { view: 'pairs', a: a, b: b, rows: ms }, text: 'Which pair of primers doubles the whole yellow piece?', todo: 'Each arrow head is a primer’s 3′ end.',
        options: ms.map(function(m){ return { key: m.l, t: 'Pair ' + m.l, why: W2[m.id] }; }), answer: at(ms, 'ok'), hints: ['Copying starts at a primer’s 5′ end and runs the way its arrow points.', 'Each new strand must run across the piece, so that the other primer finds its place on it.'],
        solution: ['The left primer must point right and the right primer must point left.', 'They must also sit at the two ends of the piece. That is pair ' + at(ms, 'ok') + '.'] });
    },
    size: function(r){
      for(;;){ var g = r.pick(['HBB', 'INS', 'GAPDH', 'GFP']), L = GENES[g].s.length, a = r.int(5, 90), n = r.int(18, 22), m = r.int(18, 22), b = r.int(a + 110, L - 4), key = b - a + 1, inn = key - n - m; if(b <= L && inn > 40) break; }
      return base('design', '4', 'apply', 2, { sub: 'size', fig: { view: 'pairs', one: true, a: (a - 1) / L, b: b / L, rows: [{ F: [(a - 1) / L, 1, n / L], R: [b / L, -1, m / L] }], nums: [a, a + n - 1, b - m + 1, b] }, given: { a: a, n: n, b: b, m: m }, key: key, unit: 'bp', rel: 0.0005, text: 'On ' + GENES[g].name + ', the forward primer covers letters ' + a + ' to ' + (a + n - 1) + '. The reverse primer covers letters ' + (b - m + 1) + ' to ' + b + '. How long is the product?', todo: 'Count both end letters.',
        slips: [{ v: inn, why: 'That is the gap between the primers. The primers are part of the product.' }, { v: key - 1, why: 'One short. Letters ' + a + ' to ' + b + ' include both ends, so add 1.' }, { v: b - m + 1 - a, why: 'The product ends at the far end of the reverse primer, its 5′ end.' }, { v: b, why: 'That counts from letter 1. The product starts at letter ' + a + '.' }],
        hints: ['The product runs from the 5′ end of one primer to the 5′ end of the other.', 'The first letter is ' + a + ' and the last is ' + b + '.'], solution: ['The primers mark the outer ends: letters ' + a + ' and ' + b + '.', b + ' − ' + a + ' + 1 = ' + key + ' bp.'] });
    },
    fault: function(r){
      var n = 9, w; do { w = windowOf(r, 40, n); } while([w.t.slice(0, n), w.t.slice(-n)].some(function(q){ return w.t.split(q).length !== 2 || [rc(q), rev(q), comp(q)].some(function(z){ return w.t.indexOf(z) >= 0; }); })); var A = w.t.slice(0, n), B = w.t.slice(-n), id = r.pick(['same', 'comp', 'ok', 'away', 'same', 'comp']), f = id === 'away' ? rc(A) : A, v = id === 'same' || id === 'away' ? B : id === 'comp' ? comp(B) : rc(B);
      var T = { ok: 'Nothing: they copy the piece', same: 'Both primers pair with the bottom strand', comp: 'The reverse primer does not pair', away: 'The primers point away from each other' };
      var Y = { ok: 'Check the reverse primer: is it the partner of the last letters, read from its 5′ end?', same: 'Primer 2 would have to match the top strand for that.', comp: 'Look for primer 2, or its partner, in the top strand. It does find a place.', away: 'For that, primer 1 would have to be the partner of the first letters.' }; if(id === 'comp') Y.same = 'Primer 2 is not the top strand’s sequence, so it does not pair with the bottom strand.'; if(id === 'same') Y.ok = 'Primer 2 is the same as the end of the top strand. Which strand does that pair with?'; if(id === 'away') Y.same = 'Only primer 2 matches the top strand. Primer 1 is the partner of the first letters.'; if(id === 'same') Y.away = 'Primer 2 does point away, but primer 1 is the start of the top strand and points into the piece.';
      return base('design', '6', 'analyze', 3, { sub: 'fault', id: id, seq: w.t, f: f, v: v, fig: { view: 'seq2', t: w.t, n: n }, gene: w.gene, text: 'A tube holds primer 1, ' + five(f) + ', and primer 2, ' + five(v) + '. What goes wrong?', todo: 'The top strand of the piece to copy is on the picture. These primers are short, for practice.',
        options: choice(r, Object.keys(T).map(function(k){ return [k, T[k], k === id ? '' : Y[k]]; })), answer: id, hints: ['Look for each primer in the top strand. If it is there, it pairs with the bottom strand and points right.', 'A reverse primer is never there as written. Its partner letters, read backward, are.'],
        solution: [id === 'away' ? 'Primer 1 is the reverse complement of the first letters. It pairs with the top strand and points left, out of the piece.' : 'Primer 1 is the start of the top strand. It pairs with the bottom strand and points right: good.', { ok: 'Primer 2 is the reverse complement of the last letters. It pairs with the top strand and points left: good.', same: 'Primer 2 is also written as in the top strand. It pairs with the bottom strand too. It should be ' + five(rc(B)) + '.', comp: 'Primer 2 has the partner letters but starts from the wrong end. It should be ' + five(rc(B)) + '.', away: 'Primer 2 is written as in the top strand, so it points right, out of the piece too.' }[id]] });
    }
  };

  function primerOf(r, lo, hi, n){ for(;;){ var k = r.pick(['HBB', 'INS', 'GAPDH', 'GFP']), g = GENES[k].s, m = n || r.int(17, 21), x = r.int(0, g.length - m), s = g.slice(x, x + m); if(r() < 0.5) s = rc(s); var t = tm(s); if(t >= lo && t <= hi && ok5(s) && !/(.)\1\1\1/.test(s)) return s; } }
  var MELT = {
    tm: function(r){
      var s = primerOf(r, 46, 68), g = gc(s), a = s.length - g, key = tm(s);
      return base('melt', '4', 'apply', 1, { sub: 'tm', given: { s: s }, key: key, unit: '°C', rel: 0.002, text: 'A primer reads ' + five(s) + '. What is its melting temperature?', fig: { view: 'bond', rows: [s] }, todo: 'Use the 2 + 4 rule: 2 °C for each A or T, 4 °C for each G or C.',
        slips: [{ v: 4 * a + 2 * g, why: 'Swap the two numbers. G and C hold on with three hydrogen bonds, so they count 4.' }, { v: 2 * s.length, why: 'G and C count 4, not 2.' }, { v: 4 * s.length, why: 'A and T count 2, not 4.' }, { v: key - 5, why: 'That is a good temperature for the pairing step. The question asks for the melting temperature.' }], hints: ['Count G and C first. The rest are A and T.', 'There are ' + g + ' G or C and ' + a + ' A or T.'],
        solution: [g + ' G or C: ' + g + ' × 4 = ' + 4 * g + '. ' + a + ' A or T: ' + a + ' × 2 = ' + 2 * a + '.', 4 * g + ' + ' + 2 * a + ' = ' + key + ' °C.'] });
    },
    anneal: function(r){
      var a, b, x, y; do { a = primerOf(r, 50, 64); b = primerOf(r, 50, 64); x = tm(a); y = tm(b); } while(Math.abs(x - y) < 2 || Math.abs(x - y) > 8 || a === b); var lo = Math.min(x, y), hi = Math.max(x, y), key = lo - 5;
      return base('melt', '4', 'apply', 2, { sub: 'anneal', given: { a: a, b: b }, fig: { view: 'bond', rows: [a, b] }, key: key, unit: '°C', rel: 0.002, text: 'Two primers: ' + five(a) + ' and ' + five(b) + '. At what temperature should they pair?', todo: 'Use the 2 + 4 rule. Then go 5 °C below the lower of the two.',
        slips: [{ v: hi - 5, why: 'That is 5 below the higher one. The other primer would hardly hold on.' }, { v: lo, why: 'That is the lower melting temperature itself. Go 5 °C below it, so that most of the primer is paired.' }, { v: (x + y) / 2 - 5, why: 'Do not take the average. The weaker primer decides.' }, { v: lo + 5, why: 'Go below, not above. Above it the primer comes off.' }], hints: ['Work out both melting temperatures first.', 'They melt at ' + x + ' and ' + y + ' °C. Which one lets go first?'],
        solution: ['The primers melt at ' + x + ' °C and ' + y + ' °C.', 'The weaker one decides: ' + lo + ' − 5 = ' + key + ' °C.'] });
    },
    longer: function(r){
      var s = primerOf(r, 46, 56, 18), g = gc(s), T = tm(s), add = r.pick(['A or T', 'G or C']), k = add[0] === 'A' ? 2 : 4, up = k * r.int(1, 3), key = up / k;
      return base('melt', '4', 'apply', 2, { sub: 'longer', given: { up: up, k: k, s: s, T: T }, fig: { view: 'bond', rows: [s], more: 4 }, key: key, unit: 'letters', rel: 0.002, text: 'A primer of 18 letters melts at ' + T + ' °C. You need ' + (T + up) + ' °C. The next letters of the template are all ' + add + '. How many more letters should the primer have?', todo: 'Use the 2 + 4 rule: 2 °C for each A or T, 4 °C for each G or C.',
        slips: [{ v: up / (6 - k), why: add + ' counts ' + k + ', not ' + (6 - k) + '.' }, { v: up, why: 'That is the rise in degrees. Each ' + add + ' is worth ' + k + ' °C.' }, { v: 18 + key, why: 'That is the new length. The question asks how many letters to add.' }], hints: ['How many degrees are missing?', 'Each ' + add + ' adds ' + k + ' °C.'], solution: ['Missing: ' + (T + up) + ' − ' + T + ' = ' + up + ' °C.', up + ' ÷ ' + k + ' = ' + key + '.'] });
    },
    diag: function(r){
      var hot = r() < 0.5, T = r.pick([56, 58, 60]), t = hot ? T + r.int(9, 12) : T - r.int(16, 22), bp = r.int(18, 60) * 10, x = [r.int(7, 9) * 100, r.int(10, 14) * 100, r.int(8, 14) * 10];
      return base('melt', '6', 'analyze', 2, { sub: 'diag', given: { T: T, t: t }, fig: { view: 'gel', bands: hot ? [] : [bp].concat(x.slice(0, 2)) }, table: { head: ['Tube', 'Product on the gel'], rows: [['The sample', hot ? 'none' : bp + ', ' + x[0] + ' and ' + x[1] + ' bp'], ['Water instead of DNA', 'none']] }, text: 'Both primers melt at ' + T + ' °C, and the product should be ' + bp + ' bp. The primers were left to pair at ' + t + ' °C. What should change?', todo: 'The same primers and DNA worked well last week.',
        options: choice(r, [[hot ? 'down' : 'up', hot ? 'Pair at a lower temperature' : 'Pair at a higher temperature'], [hot ? 'up' : 'down', hot ? 'Pair at a higher temperature' : 'Pair at a lower temperature', hot ? 'Above their melting temperature the primers already come off. More heat makes it worse.' : 'Cooler still, primers would hold on to even more wrong places.'], ['more', 'Run ten more cycles', hot ? 'Without paired primers there is nothing to double, however many cycles you run.' : 'The wrong products would be doubled as well.'], ['one', 'Leave out one primer', 'Then nothing doubles at all.']]), answer: hot ? 'down' : 'up',
        hints: ['Compare the pairing temperature with the melting temperature.', hot ? 'It is ' + (t - T) + ' °C above. Do the primers stay on?' : 'It is ' + (T - t) + ' °C below. Would a primer with a few wrong letters stay on too?'],
        solution: [hot ? t + ' °C is above ' + T + ' °C, so the primers hardly pair and nothing is copied.' : t + ' °C is far below ' + T + ' °C, so primers also hold on to places that match only partly.', 'About 5 °C below the melting temperature is a good start: ' + (T - 5) + ' °C.'] });
    },
    twin: function(r){
      var h = GENES.HBB.s, e = GENES.HBD.s, n = 18, l = [], x, m, i; function miss(q){ var o = []; for(i = q; i < q + n; i++) if(h[i] !== e[i]) o.push(i - q); return o; }
      var good, bad = []; do { x = r.int(18, h.length - n - 2); m = miss(x); } while(m.length < 3 || m.indexOf(n - 1) < 0 || tm(h.slice(x, x + n)) < 50 || tm(h.slice(x, x + n)) > 60); good = x; while(bad.length < 3){ x = r.int(2, h.length - n - 2); m = miss(x); if(m.length > (bad.length < 1 ? 1 : 0) || m.length < (bad.length < 1 ? 1 : 0) || m.indexOf(n - 1) >= 0 || m.length && m[0] > 6 || Math.abs(tm(h.slice(x, x + n)) - 55) > 5 || bad.some(function(y){ return Math.abs(y - x) < 6; })) continue; bad.push(x); }
      var ops = [['ok', good, '']].concat(bad.map(function(b, j){ var c = miss(b).length; return ['b' + j, b, c ? 'Only one letter differs, and it is near the 5′ end. The primer would still pair with the twin and grow.' : 'The twin has exactly the same letters here, so the primer copies both genes.']; }));
      return base('melt', '6', 'analyze', 3, { sub: 'twin', fig: { view: 'bond', rows: [], twin: true }, at: ops.map(function(o){ return [o[0], o[1]]; }), n: n, text: 'You want to copy human β-globin but not its near twin, δ-globin. Which forward primer is best?', todo: 'Each option shows the primer, with the δ-globin letters under it where they differ.',
        options: M.shuffle(r, ops).map(function(o){ return { key: o[0], t: h.slice(o[1], o[1] + n), sub: h.slice(o[1], o[1] + n).split('').map(function(c, j){ return e[o[1] + j] === c ? '·' : e[o[1] + j]; }).join(''), why: o[2] }; }), answer: 'ok', mono: true,
        hints: ['The primer must fit one gene and not the other. So look for differences.', 'Polymerase builds onto the 3′ end, on the right. A wrong letter there hurts most.'], solution: ['This primer has ' + miss(good).length + ' letters that do not match δ-globin.', 'One of them is the last, at the 3′ end. Even if the primer sits down there, polymerase can hardly start.'] });
    }
  };

  var CYCLES = {
    copies: function(r){
      var n0 = r.pick([1, 5, 10, 20, 25, 40, 50, 100, 200]), n = r.int(8, 30), key = n0 * Math.pow(2, n);
      return base('cycles', '4', 'apply', 1, { sub: 'copies', given: { n0: n0, n: n }, key: key, unit: 'copies', rel: 0.02, text: 'A tube starts with ' + (n0 === 1 ? 'one copy' : n0 + ' copies') + ' of a piece of DNA. How many copies are there after ' + n + ' perfect cycles?', todo: 'You can type 4200000, 4.2e6 or 4.2 million.',
        slips: [{ v: n0 * 2 * n, why: 'Each cycle doubles what is there. So multiply by 2 again and again: 2 to the power ' + n + '.' }, { v: n0 * n, why: 'The new copies are copied too. So it is a doubling, not an addition.' }, { v: n0 * Math.pow(2, n + 1), why: 'One doubling too many.' }, { v: n0 * Math.pow(2, n - 1), why: 'One doubling too few.' }, { v: Math.pow(2, n), why: 'That is right for one starting copy. There were ' + n0 + '.' }, { v: n0 * n * n, why: 'It is 2 to the power ' + n + ', not ' + n + ' squared.' }].filter(function(x){ return Math.abs(x.v / key - 1) > 0.05; }),
        hints: ['Each cycle multiplies the copies by 2.', 'So the number is ' + n0 + ' × 2 to the power ' + n + '.'], solution: ['2 to the power ' + n + ' is ' + comma(Math.pow(2, n)) + '.', n0 === 1 ? 'With one copy at the start, that is the answer.' : 'Times ' + n0 + ': ' + comma(key) + '.'] });
    },
    need: function(r){
      var k = r.pick([3, 4, 5, 6, 7, 8, 9, 10]), f = Math.pow(2, k), a = r.pick([10, 50, 100, 500, 1000]);
      return base('cycles', '4', 'apply', 2, { sub: 'need', given: { a: a, b: a * f }, key: k, unit: 'cycles', rel: 0.002, text: 'How many perfect cycles turn ' + comma(a) + ' copies into ' + comma(a * f) + '?', todo: 'Count the doublings.', slips: [{ v: f, why: 'That is how many times more there are. Now count how often you double to get there.' }, { v: f / 2, why: 'Each cycle doubles. It does not add the same amount each time.' }, { v: k + 1, why: 'One too many. After one cycle there are ' + comma(2 * a) + '.' }].filter(function(x){ return x.v !== k; }), hints: ['How many times more is that?', 'It is ' + f + ' times more. Keep doubling: 2, 4, 8 and so on.'], solution: [comma(a * f) + ' ÷ ' + comma(a) + ' = ' + f + '.', f + ' is 2 multiplied by itself ' + k + ' times, so ' + k + ' cycles.'] });
    },
    ds: function(r){
      var n = r.int(3, 6), c = census(n), key = c.dsTarget; return base('cycles', '4', 'analyze', 3, { sub: 'ds', given: { n: n }, key: key, unit: 'pieces', rel: 0.002, text: 'PCR starts from one long double strand. After ' + n + ' cycles, how many double strands have both strands at target length?', todo: 'Draw the strands, or count the ones that are too long.',
        slips: [{ v: c.ds, why: 'That is all of them. Some still hold a strand that is too long.' }, { v: c.target, why: 'That is the number of single strands of target length.' }, { v: c.ds - 2, why: 'Only the two old strands are left out. The long copies made on them count as too long as well.' }, { v: census(n - 1).dsTarget, why: 'That is one cycle earlier.' }].filter(function(x){ return x.v !== key && x.v > 0; }), hints: ['Every strand that is not of target length has a partner. How many such strands are there?', 'There are 2 old strands. Each cycle adds 2 more that are too long. The last two of those sit on the old strands. Every other one has a partner of its own.'],
        solution: ['All double strands: 2 to the power ' + n + ' = ' + c.ds + '.', 'The 2 old strands were copied in the last cycle: 2 double strands. The ' + (2 * (n - 1)) + ' long copies made before that were copied too: ' + (2 * (n - 1)) + ' more.', c.ds + ' − 2 − ' + (2 * (n - 1)) + ' = ' + key + '.'] });
    },
    first: function(r){
      var ask = r.pick(['ss', 'ds', 'ds']), key = ask === 'ss' ? '2' : '3', Y = { ss: { 1: 'In cycle 1 the templates are the long old strands. Copies run on to the end of them.', 3: 'Look one cycle earlier. What is copied from the strands made in cycle 1?', 4: 'Look earlier. Follow a strand made in cycle 1.' }, ds: { 1: 'In cycle 1 nothing marks the far end, so both copies are too long.', 2: 'Cycle 2 makes the first single strands of target length. But each is paired with its longer template.', 4: 'One cycle earlier. Copy a strand of target length and see what you get.' } }[ask];
      return base('cycles', '3', 'analyze', 2, { sub: 'first', ask: ask, text: 'PCR starts from a long piece of DNA. In which cycle ' + (ask === 'ss' ? 'is the first single strand of exactly target length made?' : 'does the first double strand of exactly target length appear?'), todo: 'Follow the strands from cycle 1.', options: ['1', '2', '3', '4'].map(function(k){ return { key: k, t: 'Cycle ' + k, why: k === key ? '' : Y[k] }; }), answer: key,
        hints: ['A copy starts at its primer and runs to the end of its template.', 'In cycle 1 the template runs past the target. In cycle 2 some templates start at a primer.'], solution: ['Cycle 1: copies start at a primer but run past the target.', 'Cycle 2: those copies are templates. A new strand on one stops where it began, so it has target length. Its partner is still too long.'].concat(ask === 'ds' ? ['Cycle 3: a strand of target length is copied. Now both strands have target length.'] : []) });
    },
    long: function(r){
      var n = r.int(5, 30), key = census(n).long; return base('cycles', '4', 'analyze', 3, { sub: 'long', given: { n: n }, key: key, unit: 'strands', rel: 0.002, text: 'PCR starts from one long double strand. How many new strands that are too long have been made after ' + n + ' cycles?', todo: 'Which templates give a copy that is too long?', slips: [{ v: Math.pow(2, n), why: 'Those double. The ones that are too long are made only on the two old strands.' }, { v: n, why: 'There are two old strands, and each is copied in every cycle.' }, { v: key + 2, why: 'That counts the two old strands as well. The question asks for new ones.' }, { v: 2, why: 'Two are made in each cycle, not only in the first.' }], hints: ['Only an old strand runs past the far primer.', 'There are always just two old strands. Each is copied once per cycle.'], solution: ['Each cycle copies the two old strands once: 2 strands that are too long.', '2 × ' + n + ' = ' + key + '. Meanwhile the target strands keep doubling.'] });
    },
    one: function(r){
      var n = r.int(15, 35), n0 = r.pick([1, 10, 100, 1000]), key = n0 * n; return base('cycles', '4', 'apply', 2, { sub: 'one', given: { n: n, n0: n0 }, key: key, unit: 'strands', rel: 0.002, text: 'Someone forgets the reverse primer. The tube starts with ' + many(n0, 'double strand') + '. How many new strands are there after ' + n + ' cycles?', todo: 'Which strands can the forward primer pair with?', slips: [{ v: n0 * Math.pow(2, n), why: 'That needs both primers. The new strands here have no place for the forward primer.' }, { v: 2 * key, why: 'Only the bottom strands have a place for the forward primer.' }], hints: ['The forward primer pairs with bottom strands only.', 'It makes top strands. Can those be copied without a reverse primer?'], solution: ['In each cycle the ' + (n0 === 1 ? 'one old bottom strand is' : comma(n0) + ' old bottom strands are') + ' copied once. The copies are top strands, which no primer fits.', comma(n0) + ' × ' + n + ' = ' + comma(key) + ': an addition in each cycle, not a doubling.'] });
    },
    which: function(r){
      var w = { L: 1000, a: r.int(24, 34) * 10, b: r.int(64, 76) * 10, p: 60 }, t = tree(2, w), S = { old: [], long: [], target: [] }; t.forEach(function(x, i){ ['top', 'bot'].forEach(function(k){ S[kind(x[k], w)].push({ row: i, side: k }); }); });
      var ask = r.pick(['target', 'target', 'old']), l; if(ask === 'target') l = [r.pick(S.target)].concat(M.shuffle(r, S.long).slice(0, 2), [r.pick(S.old)]); else l = [r.pick(S.old)].concat(M.shuffle(r, S.long).slice(0, 2), [r.pick(S.target)]);
      var W3 = { old: 'That strand was there at the start. It runs past both ends of the target.', long: 'That copy starts at a primer but runs past the other end.', target: 'That copy starts at one primer and stops where its template began. It was made in cycle 2.' };
      l.forEach(function(m, i){ m.id = i ? 'x' + i : 'ok'; m.kind = kind(t[m.row][m.side], w); }); var ms = marks(r, l);
      return base('cycles', '3', 'apply', 2, { sub: 'which', fig: { view: 'cyc', v: 2, w: w, marks: ms, plain: true }, text: ask === 'target' ? 'Two cycles are done. Which marked strand has exactly the target length?' : 'Two cycles are done. Which marked strand was in the tube at the start?', todo: 'Tap a mark on the picture, or choose its letter.', options: ms.map(function(m){ return { key: m.l, t: 'Strand ' + m.l, why: m.id === 'ok' ? '' : W3[m.kind] }; }), answer: at(ms, 'ok'),
        hints: ['The yellow band shows the target. Compare each strand’s two ends with it.', ask === 'target' ? 'The right strand starts and stops exactly at the band’s edges.' : 'No primer made it, so neither end lies at an edge of the band.'], solution: [W3[ask === 'target' ? 'target' : 'old'], 'That is strand ' + at(ms, 'ok') + '.'] });
    },
    grow: function(r){
      var w = { L: 1000, a: r.int(26, 34) * 10, b: r.int(66, 74) * 10, p: 60 }, side = r.pick(['F', 'R']), ms = marks(r, [{ id: 'ok', row: side === 'F' ? 1 : 0, side: side === 'F' ? 'top' : 'bot', end: 3 }, { id: 'five', row: side === 'F' ? 1 : 0, side: side === 'F' ? 'top' : 'bot', end: 5 }, { id: 'other', row: side === 'F' ? 0 : 1, side: side === 'F' ? 'bot' : 'top', end: 3 }, { id: 'tmpl', row: side === 'F' ? 1 : 0, side: side === 'F' ? 'bot' : 'top', end: 3 }]);
      var Y = { five: 'That is the primer’s 5′ end. Polymerase never adds there. It marks the edge of the product for good.', other: 'That is the 3′ end of the other primer.', tmpl: 'That is the end of the old strand. There is nothing beside it to copy.' };
      return base('cycles', '3', 'apply', 2, { sub: 'grow', ask: side, fig: { view: 'cyc', v: 0.66, w: w, marks: ms, plain: true }, text: 'The primers have just landed. Where is the first letter added to the ' + (side === 'F' ? 'primer on the bottom strand' : 'primer on the top strand') + '?', todo: 'Tap a mark on the picture, or choose its letter.', options: ms.map(function(m){ return { key: m.l, t: 'At ' + m.l, why: Y[m.id] || '' }; }), answer: at(ms, 'ok'),
        hints: ['Polymerase adds only to a 3′ end that is paired.', side === 'F' ? 'The bottom strand runs 5′ to 3′ from right to left. Its primer runs the other way.' : 'The top strand runs 5′ to 3′ from left to right. Its primer runs the other way.'], solution: ['The primer runs opposite to the strand it sits on, so its 3′ end is on the ' + (side === 'F' ? 'right' : 'left') + '.', 'Letters are added there, at ' + at(ms, 'ok') + ', across the target.'] });
    }
  };

  function c1(x){ return M.fixed(x, 1); }
  function curves(r, cts){ return { view: 'q', cts: cts, names: cts.map(function(_, i){ return 'ABCD'[i]; }) }; }
  var CTS = {
    read: function(r){
      var l = [], hi = r() < 0.6; while(l.length < 4){ var c = r.int(28, 60) / 2; if(l.every(function(y){ return Math.abs(y - c) >= 2; })) l.push(c); } var key = 'ABCD'[l.indexOf((hi ? Math.min : Math.max).apply(null, l))], far = 'ABCD'[l.indexOf((hi ? Math.max : Math.min).apply(null, l))];
      return base('ct', '5', 'apply', 1, { sub: 'read', ask: hi ? 'most' : 'least', fig: curves(r, l), text: 'Four samples were run together. Which one held the ' + (hi ? 'most' : 'least') + ' target DNA at the start?', todo: 'The dashed line is the threshold.', options: 'ABCD'.split('').map(function(k){ return { key: k, t: 'Sample ' + k, why: k === key ? '' : k === far ? 'It crosses the line ' + (hi ? 'last' : 'first') + '. A late crossing means that little was there at the start.' : 'Another curve crosses the line ' + (hi ? 'sooner' : 'later') + '.' }; }), answer: key,
        hints: ['All four end at the same height. Look at where they cross the line.', 'More DNA at the start needs fewer doublings to reach the line.'], solution: ['The crossings are at ' + l.map(function(c, i){ return c1(c) + ' (' + 'ABCD'[i] + ')'; }).join(', ') + '.', key + ' crosses ' + (hi ? 'first' : 'last') + ', so it held the ' + (hi ? 'most' : 'least') + '.'] });
    },
    fold: function(r){
      var d = r.pick([1, 2, 3, 4, 5, 6, 7]), a = r.int(15, 24), b = a + d, sw = r() < 0.5, key = Math.pow(2, d), l = sw ? [b, a] : [a, b], hi = sw ? 'B' : 'A', lo = sw ? 'A' : 'B';
      return base('ct', '4', 'apply', 2, { sub: 'fold', fig: curves(r, l), given: { d: d }, key: key, unit: 'times', rel: 0.02, text: 'How many times as much target DNA did ' + hi + ' have at the start as ' + lo + '?', todo: 'Read both crossings on the axis. Each cycle doubles.', slips: [{ v: d, why: 'That is the difference in cycles. Each cycle is a doubling, so raise 2 to it.' }, { v: 2 * d, why: 'Multiply 2 by itself ' + d + ' times. Do not multiply it by ' + d + '.' }, { v: b / a, why: 'Do not divide the two cycle numbers. Subtract them, then raise 2 to the result.' }, { v: 1 / key, why: 'That is ' + lo + ' compared with ' + hi + '.' }].filter(function(x){ return Math.abs(x.v / key - 1) > 0.05; }), hints: ['The crossings are at cycles ' + a + ' and ' + b + '.', lo + ' needed ' + d + ' more doubling' + (d === 1 ? '' : 's') + '.'], solution: ['Difference: ' + b + ' − ' + a + ' = ' + d + (d === 1 ? ' cycle.' : ' cycles.'), '2 to the power ' + d + ' = ' + key + '. ' + hi + ' began with ' + key + ' times as much.'] });
    },
    dilute: function(r){
      var k = r.pick([2, 4, 8, 16, 32, 10, 100, 1000]), a = r.int(150, 220) / 10, up = Math.log(k) / Math.LN2, key = a + up;
      return base('ct', '4', 'apply', 2, { sub: 'dilute', given: { k: k, a: a }, fig: { view: 'q', cts: [a], after: [a, key], names: ['A', 'B'] }, key: key, unit: 'cycles', abs: 0.11, rel: 0.004, text: 'A sample crosses the line at cycle ' + c1(a) + '. You dilute it ' + comma(k) + ' times and run it again. At which cycle does it cross now?', todo: 'Assume perfect doubling. One decimal place is enough.', slips: [{ v: a - up, why: 'Less DNA needs more cycles, not fewer.' }, { v: a + k, why: 'A ' + comma(k) + ' times dilution costs as many cycles as it takes to double up to ' + comma(k) + '.' }, { v: a * k, why: 'The cycle number is not multiplied. Each doubling costs one cycle.' }, { v: a + k / 2, why: 'Count doublings: 2, 4, 8 and so on.' }].filter(function(x){ return Math.abs(x.v - key) > 0.3; }), hints: ['How many doublings make up for a ' + comma(k) + ' times dilution?', k % 10 ? '2 to the power ' + up + ' is ' + k + '.' : 'A tenfold dilution costs 3.32 cycles.'], solution: [k % 10 ? k + ' is 2 to the power ' + up + ', so it costs ' + up + (up === 1 ? ' cycle.' : ' cycles.') : comma(k) + ' is ' + Math.round(Math.log(k) / Math.LN10) + ' tenfold step' + (k === 10 ? '' : 's') + ' of 3.32 cycles: ' + c1(up) + ' cycles.', c1(a) + ' + ' + c1(up) + ' = ' + c1(key) + '.'] });
    },
    std: function(r){
      var s = r.pick([3.3, 3.4, 3.5]), top = r.int(6, 7), c0 = r.int(140, 170) / 10, st = [0, 1, 2].map(function(i){ return [top - i, +(c0 + s * i).toFixed(1)]; }), u = +(c0 + s * r.pick([0.4, 0.6, 1.3, 1.5, 1.7]) ).toFixed(1), p = top - (u - c0) / s, key = Math.pow(10, p), near = st.filter(function(x){ return x[1] <= u; }).pop();
      return base('ct', '4', 'analyze', 3, { sub: 'std', given: { top: top, c0: c0, s: s, u: u }, fig: { view: 'q', cts: st.map(function(x){ return x[1]; }).concat([u]), names: ['1', '2', '3', '?'], f: Math.pow(10, 1 / s), note: '1, 2 and 3: the known tubes, from the top' }, key: key, unit: 'copies', rel: 0.06, table: { head: ['Known copies', 'Crosses at cycle'], rows: st.map(function(x){ return [comma(Math.pow(10, x[0])), c1(x[1])]; }) }, text: 'Tubes with known amounts gave the results below. An unknown crosses at cycle ' + c1(u) + '. How many copies did it hold?', todo: 'You can type 39000, 3.9e4 or 39 thousand.', slips: [{ v: Math.pow(10, top + (u - c0) / s), why: 'A later crossing means fewer copies, not more.' }, { v: Math.pow(10, near[0]) / Math.pow(2, 0) - (u - near[1]) / s * 9 * Math.pow(10, near[0] - 1), why: 'Do not draw a straight line between copy numbers. Equal steps in cycles are equal factors.' }, { v: Math.pow(10, near[0]), why: 'That is the nearest known tube. The unknown crosses later than that one.' }].filter(function(x){ return x.v > 0 && Math.abs(x.v / key - 1) > 0.15; }), hints: ['How many cycles does a tenfold step cost here?', 'It costs ' + s + ' cycles. The unknown is ' + c1(u - near[1]) + ' cycles later than the ' + comma(Math.pow(10, near[0])) + ' tube.'], solution: ['A tenfold step costs ' + s + ' cycles.', c1(u - near[1]) + ' ÷ ' + s + ' = ' + M.fixed((u - near[1]) / s, 2) + ' of a step below ' + comma(Math.pow(10, near[0])) + '.', '10 to the power ' + M.fixed(p, 2) + ' is about ' + comma(+key.toPrecision(2)) + '.'] });
    },
    eff: function(r){
      var s = r.pick([3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 4.0]), key = Math.pow(10, 1 / s); return base('ct', '4', 'analyze', 3, { sub: 'eff', given: { s: s }, fig: { view: 'q', cts: [15, 15 + s, 15 + 2 * s], names: ['1', '2', '3'], f: key, note: 'each tube is 10 times thinner than the one before' }, key: key, unit: 'times', rel: 0.006, text: 'In a row of tenfold dilutions, each step crosses ' + c1(s) + ' cycles later. By what factor does the DNA grow in each cycle?', todo: 'Two decimal places are enough.', slips: [{ v: 10 / s, why: 'The factor works again in every cycle. So take a root, not a division.' }, { v: 2, why: 'Perfect doubling would give 3.32 cycles for a tenfold step. Here it takes longer.' }, { v: key - 1, why: 'That is the part that was copied in each cycle. The question asks for the factor.' }], hints: ['After ' + c1(s) + ' cycles the DNA has grown 10 times.', 'So the factor to the power ' + c1(s) + ' is 10. Take 10 to the power 1 ÷ ' + c1(s) + '.'], solution: ['Factor to the power ' + c1(s) + ' = 10.', '10 to the power ' + M.fixed(1 / s, 3) + ' = ' + M.fixed(key, 2) + '. In each cycle about ' + Math.round((key - 1) * 100) + '% of the pieces are copied.'] });
    },
    end: function(r){
      var c = r.int(16, 20), e = r.int(26, 31); return base('ct', '6', 'apply', 2, { sub: 'end', fig: curves(r, [c, e]), text: 'After 40 cycles both tubes glow equally. What can you say about the DNA at the start?', todo: 'Look at the whole curves.', options: choice(r, [['ok', 'A held far more than B'], ['same', 'A and B held the same', 'The ends are equal because both tubes ran out of supplies. The crossings are not.'], ['less', 'B held far more than A', 'B crosses later, so it needed more doublings.'], ['none', 'Nothing can be said', 'The end tells you little, but the crossings tell you a lot.']]), answer: 'ok', hints: ['Why do both curves go flat?', 'Read where each one crosses the line.'], solution: ['At the end both tubes have run out of supplies, so the height says little.', 'A crosses ' + (e - c) + ' cycles sooner. That is about ' + comma(Math.pow(2, e - c)) + ' times more at the start.'] });
    }
  };

  var GN = ['gene K', 'a heat shock gene', 'a gene for a potassium channel', 'a gene for an iron carrier', 'gene R'], TR = [['Untreated', 'Treated'], ['20 °C', '4 °C'], ['Fed', 'Fasted'], ['Day 0', 'Day 3'], ['Plain water', 'Salt water']];
  // gene and reference curves of two samples: G and R, one color per sample
  function pairFig(names, l){ return { view: 'q', cts: l, names: ['G', 'R', 'G', 'R'], cols: [0, 0, 1, 1], dash: [0, 1, 0, 1], key: names }; }
  var FOLD = {
    ddct: function(r){
      var d = r.pick([-5, -4, -3, -2, -1, 1, 2, 3]), a = r.int(170, 185) / 10, b = a + r.pick([-1.5, -1, -0.5, 0.5, 1, 1.5]), dc = r.int(60, 100) / 10, c = a + dc, t = b + dc + d, key = Math.pow(2, -d), n = r.pick(TR), raw = Math.pow(2, c - t), g = r.pick(GN);
      return base('fold', '4', 'apply', 3, { sub: 'ddct', given: { t: t, b: b, c: c, a: a }, fig: pairFig(n, [c, a, t, b]), key: key, unit: 'times', rel: 0.03, table: { head: ['', 'Gene', 'Reference'], rows: [[n[0], c1(c), c1(a)], [n[1], c1(t), c1(b)]] }, text: 'The table gives the crossing cycles for ' + g + ' and for a reference gene. How many times as much of its mRNA does “' + n[1] + '” hold as “' + n[0] + '”?', todo: 'If there is less, give a number below 1, such as 0.5 or 1/2.', slips: [{ v: 1 / key, why: 'The direction is turned round. Fewer cycles after the correction means more mRNA.' }, { v: Math.abs(d), why: 'That is the difference in cycles. Raise 2 to it.' }, { v: raw, why: 'You left out the reference gene. The two samples did not hold the same amount of RNA.' }, { v: 2 * Math.abs(d), why: 'Raise 2 to the power ' + Math.abs(d) + '. Do not multiply.' }].filter(function(x){ return Math.abs(x.v / key - 1) > 0.08; }), hints: ['In each sample, subtract the reference from the gene.', 'That gives ' + c1(c - a) + ' and ' + c1(t - b) + '. Now subtract the first from the second.'],
        solution: [n[0] + ': ' + c1(c) + ' − ' + c1(a) + ' = ' + c1(c - a) + '. ' + n[1] + ': ' + c1(t) + ' − ' + c1(b) + ' = ' + c1(t - b) + '.', 'Difference: ' + c1(t - b) + ' − ' + c1(c - a) + ' = ' + (d < 0 ? '−' : '') + c1(Math.abs(d)) + '.', '2 to the power ' + (d < 0 ? Math.abs(d) : '−' + d) + ' = ' + M.fmt(key, 3) + ': ' + (d < 0 ? 'more' : 'less') + ' mRNA in “' + n[1] + '”.'] });
    },
    load: function(r){
      var k = r.pick([1, 2, 3]), a = r.int(170, 190) / 10, g = r.int(240, 270) / 10; return base('fold', '5', 'analyze', 2, { sub: 'load', given: { k: k }, fig: pairFig(['Sample 1', 'Sample 2'], [g, a, g - k, a - k]), table: { head: ['', 'Gene', 'Reference'], rows: [['Sample 1', c1(g), c1(a)], ['Sample 2', c1(g - k), c1(a - k)]] }, text: 'The gene crosses ' + (k === 1 ? 'one cycle' : k + ' cycles') + ' sooner in sample 2. What does the table show?', todo: 'The reference gene is known to be steady.', options: choice(r, [['ok', 'More RNA went into tube 2'], ['up', 'The gene is ' + Math.pow(2, k) + ' times more active in sample 2', 'The reference gene came sooner by just as much. So the whole sample was larger.'], ['down', 'The gene is less active in sample 2', 'After the correction the two samples are equal.'], ['bad', 'Tube 2 is contaminated', 'A signal in a control without DNA would show that. This table has none.']]), answer: 'ok', hints: ['Look at the reference gene as well.', 'Subtract the reference from the gene in each row.'], solution: ['Gene minus reference is ' + c1(g - a) + ' in both samples.', 'So per amount of RNA nothing changed. Sample 2 simply held about ' + Math.pow(2, k) + ' times more RNA.'] });
    },
    control: function(r){
      var id = r.pick(['ntc', 'nort', 'pos']), c = r.int(200, 230) / 10, w = r.int(210, 240) / 10, R = { ntc: [['Sample', c1(c)], ['Water instead of DNA', c1(w)], ['DNA known to hold the target', '19.0']], nort: [['cDNA from the sample', c1(c)], ['RNA without reverse transcriptase', c1(c + 0.4)], ['Water', 'no crossing']], pos: [['Sample', 'no crossing'], ['Water instead of DNA', 'no crossing'], ['DNA known to hold the target', 'no crossing']] }[id];
      var T = { ntc: 'A solution is contaminated', nort: 'Leftover genomic DNA is being copied', pos: 'The reaction itself failed', real: id === 'pos' ? 'The sample does not hold the target' : 'The sample holds a lot of the target' }, Y = { ntc: id === 'pos' ? 'Then the water would cross the line.' : 'The water stayed empty, so the solutions are clean.', nort: id === 'ntc' ? 'Water holds no genomic DNA. Something got into the solutions.' : 'Nothing at all was copied here.', pos: 'The tubes do give a signal, so the reaction runs.', real: { ntc: 'The water gives nearly the same signal. So you cannot tell.', nort: 'The tube without reverse transcriptase gives nearly the same signal. So most of it is not from mRNA.', pos: 'You cannot know: the tube that must give a signal gave none either.' }[id] };
      return base('fold', '5', 'analyze', 2, { sub: 'control', id: id, fig: { view: 'q', cts: R.map(function(x){ return /no/.test(x[1]) ? null : +x[1]; }), names: ['1', '2', '3'], note: '1, 2 and 3: the tubes, from the top' }, table: { head: ['Tube', 'Crosses at cycle'], rows: R }, text: 'What is the best reading of this run?', todo: 'Read the controls before the sample.', options: choice(r, ['ntc', 'nort', 'pos', 'real'].map(function(k){ return [k, T[k], k === id ? '' : Y[k]]; })), answer: id, hints: ['Which tubes should give a signal, and which should not?', { ntc: 'Water holds no DNA. It should never cross.', nort: 'PCR copies DNA, not RNA. So what is copied in the second tube?', pos: 'One tube surely holds the target. What did it do?' }[id]], solution: [{ ntc: 'The water tube should stay empty, but it crosses at ' + c1(w) + '.', nort: 'Without reverse transcriptase there is no cDNA. Yet that tube crosses at ' + c1(c + 0.4) + '.', pos: 'The tube with known target should cross, but nothing does.' }[id], T[id] + '. The run must be ' + (id === 'nort' ? 'repeated after a treatment that removes DNA.' : 'repeated.')] });
    },
    ref: function(r){
      var up = r() < 0.5, k = r.pick([2, 4]), f = r.pick([8, 16, 32]), key = up ? f * k : f / k; return base('fold', '6', 'analyze', 3, { sub: 'ref', given: { up: up, k: k, f: f }, fig: pairFig(['No drug', 'Drug'], [26, 18, 26 - Math.log(key) / Math.LN2, up ? 18 - Math.log(k) / Math.LN2 : 18 + Math.log(k) / Math.LN2]), key: key, unit: 'times', rel: 0.02, text: 'After correction with a reference gene, a drug raises a gene’s mRNA ' + f + ' times. Later you learn that the drug also makes the reference gene’s own mRNA ' + (up ? '' : 'fall to 1/') + k + (up ? ' times as high' : '') + '. How many times did the gene’s mRNA really rise?', todo: 'Correcting means dividing by the change in the reference gene.', slips: [{ v: up ? f / k : f * k, why: up ? 'The reference rose, so the correction took away too much. The true rise is larger.' : 'The reference fell, so the correction gave too much. The true rise is smaller.' }, { v: f, why: 'The correction assumed a steady reference. It was not steady.' }, { v: f + k, why: 'These are factors, so multiply or divide.' }].filter(function(x){ return Math.abs(x.v / key - 1) > 0.05; }), hints: ['The result is the gene’s change divided by the reference’s change.', 'So the gene’s own change is ' + f + ' times the reference’s change, which is ' + (up ? k : '1/' + k) + '.'], solution: ['Measured = true change ÷ change of the reference.', 'True change = ' + f + ' × ' + (up ? k : '1/' + k) + ' = ' + key + '.'] });
    }
  };
  var SETS = { design: [DESIGN, ['rev', 'rev', 'fwd', 'pick', 'pair', 'size', 'fault', 'fault']], melt: [MELT, ['tm', 'anneal', 'longer', 'diag', 'twin']], cycles: [CYCLES, ['copies', 'need', 'ds', 'first', 'long', 'one', 'which', 'which', 'grow']], ct: [CTS, ['read', 'fold', 'fold', 'dilute', 'std', 'eff', 'end']], fold: [FOLD, ['ddct', 'ddct', 'load', 'control', 'ref']] };
  function generate(r, type, sub){ var S = SETS[type || r.pick(TYPES).value], k = sub || r.pick(S[1]); return S[0][k](r); }

  /* ---- reading what is typed: 5'-ACGT-3', a c g t, or 3'-TGCA-5' (turned round); 4.2e9, 4.2 x 10^9, 4.2 billion, 1/2, 2^10 */
  function readBases(a){ var t = String(a == null ? '' : a).toUpperCase().replace(/[’′‘`´]/g, "'"); if(!t.trim()) return null; var back = /^\s*3\s*'?/.test(t) || /5\s*'?\s*$/.test(t), b = t.replace(/[35]\s*'?/g, '').replace(/[\s,;.\-–—−|]+/g, ''); if(!b || /[^ACGTU]/.test(b)) return NaN; return back ? rev(b) : b; }
  var SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  function readNum(a, unit){
    var t = String(a == null ? '' : a).toLowerCase().replace(/[−–]/g, '-').replace(/[⁰¹²³⁴-⁹]+/g, function(s){ return '^' + s.split('').map(function(c){ return SUP[c]; }).join(''); }).trim().replace(/^(\D*\d+),(\d{1,2})(?!\d)/, '$1.$2'); if(!t) return null; // 1,9 is 1.9 and 1,900 is 1900
    var num = '(-?(?:\\d{1,3}(?:[ ,]\\d{3})+(?:\\.\\d+)?|\\d*\\.?\\d+))', n = function(x){ return parseFloat(x.replace(/[ ,]/g, '')); }, m;
    if(m = new RegExp('^\\D*?' + num + '\\s*(?:x|×|\\*|·)\\s*(10|2)\\s*(?:\\^|\\*\\*)\\s*(-?\\d+(?:\\.\\d+)?)').exec(t)) return n(m[1]) * Math.pow(+m[2], +m[3]); if(m = new RegExp('^[^\\d-]*?' + num + '\\s*(?:\\^|\\*\\*)\\s*\\(?(-?\\d+(?:\\.\\d+)?)').exec(t)) return Math.pow(n(m[1]), +m[2]); if(m = /(-?\d*\.?\d+)e([+-]?\d+)/.exec(t)) return parseFloat(m[0]); if(m = new RegExp(num + '\\s*/\\s*' + num).exec(t)) return n(m[1]) / n(m[2]);
    m = new RegExp(num + '\\s*(billion|bn|b(?![a-z])|million|m(?![a-z])|thousand|k(?![a-z])|kb|%)?').exec(t); if(!m) return NaN; var u = m[2] || ''; return n(m[1]) * (/^b/.test(u) ? 1e9 : /^m/.test(u) ? 1e6 : /^(t|k)/.test(u) ? 1e3 : 1);
  }
  var NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  function near(x, k, p){ return Math.abs(x - k) <= Math.max(p.rel * Math.abs(k), p.abs || 0) + 1e-9 * Math.abs(k); }
  function check(p, a){
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; if(a === p.answer) return { ok: true, why: [] }; var o = p.options.filter(function(x){ return x.key === a; })[0]; return { ok: false, why: [(o && o.why) || 'Not that one.'] }; }
    if(p.dna){
      var b = readBases(a); if(b == null) return { blank: true, why: ['Type the primer first.'] }; if(typeof b !== 'string') return { blank: true, why: ['Use only the letters A, C, G and T.'] };
      if(b === p.key) return { ok: true, why: [] }; if(/U/.test(b)) return { ok: false, why: ['A PCR primer is DNA, so it has T, not U.'] }; var h = p.slips.filter(function(m){ return m.v === b; })[0]; if(h) return { ok: false, why: [h.why] };
      if(b.length !== p.key.length) return { ok: false, why: ['You have ' + b.length + ' letter' + (b.length === 1 ? '' : 's') + '. The primer has ' + p.key.length + '.'] };
      var i = 0; while(b[i] === p.key[i]) i++; return { ok: false, why: [i ? 'The first ' + (i === 1 ? 'letter is' : NUM[i] + ' are') + ' right. Check letter ' + (i + 1) + '.' : p.hints[0]] };
    }
    var x = readNum(a, p.unit); if(x == null) return { blank: true, why: ['Type a number.'] }; if(typeof x !== 'number' || !isFinite(x)) return { blank: true, why: ['Type one number, such as ' + (p.key > 1e5 ? '3.5e6' : p.key > 100 ? '250' : '25') + '.'] };
    if(near(x, p.key, p)) return { ok: true, why: [] }; var s = p.slips.filter(function(m){ return near(x, m.v, p); })[0]; if(s) return { ok: false, why: [s.why] };
    if(p.rel > 0.003 && Math.abs(x - p.key) <= 2.5 * Math.max(p.rel * Math.abs(p.key), p.abs || 0)) return { ok: false, why: ['Close. Round only at the end.'] }; if(p.key > 200 && [10, 100, 1000].some(function(k){ return near(x * k, p.key, p) || near(x / k, p.key, p); })) return { ok: false, why: ['The digits are right. Count the zeros again.'] };
    return { ok: false, why: ['Not yet. ' + p.hints[0]] };
  }
  function show(p){ var k = p.key; return p.sub === 'std' ? comma(+k.toPrecision(2)) : p.unit === 'times' ? M.fmt(k, 3) : p.sub === 'dilute' ? c1(k) : comma(k); }
  function answerText(p){ if(p.options){ var o = p.options.filter(function(x){ return x.key === p.answer; })[0]; return p.mono ? five(o.t) : o.t; } if(p.dna) return five(p.key); return p.sub === 'dilute' ? 'cycle ' + show(p) : show(p) + ' ' + (p.key === 1 ? p.unit.replace(/s$/, '') : p.unit); }

  M.register('pcrLab', { GENES: GENES, W: W, K: { CYC: CYC, PILE: PILE, END: END, LAST: LAST, PH: PH, N: N, MIN: MIN, MAX: MAX, GAP: GAP, OFF: OFF, T0: T0, T1: T1, LINE: LINE, TOP: TOP, GLINE: GLINE, CMAX: CMAX }, comp: comp, rev: rev, rc: rc, tm: tm, gc: gc, kind: kind, copy: copy, tree: tree, census: census, phase: phase, grown: grown, run: run, chain: chain, start: start, primer: primer, fits: fits, outcome: outcome, limits: limits, chainPrimers: chainPrimers, ct: ct, startOf: startOf, glow: glow, glowAt: glowAt, chainCt: chainCt, times: times, comma: comma, five: five, TYPES: TYPES, SUBS: SETS, generate: generate, check: check, readBases: readBases, readNum: readNum, answerText: answerText });
})(typeof window !== 'undefined' ? window : globalThis);
