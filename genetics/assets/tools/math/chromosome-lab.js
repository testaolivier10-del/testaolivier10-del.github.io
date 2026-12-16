/* Chromosome Lab model: GenMath.chromosomeLab (docs/tools-v2-genetics-chromosome-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/genetics-tool-checks/chromosome-lab.mjs) and the test run
   this code.

   MEIOSIS. Homologs are numbers: 0 and 1 are pair 1, 2 and 3 are pair 2; even = from the mother, odd = from the father.
     run({ mi: [0, 0], mii: [0, 0, 0, 0], face: [0, 0], side: [0, 0], sideII: [0, 0, 0, 0], pairs: 2 })
       mi[p]: pair p stays together in meiosis I (both homologs go to cell side[p]).
       mii[h]: the sister chromatids of homolog h stay together in meiosis II (both go to gamete sideII[h] of their cell).
       face[p]: 0 = the mother's homolog faces the left pole.
       -> { mid: [[h], [h]], gam: [[h] x 4] } (gam lists one h per chromatid; gametes 0 and 1 come from cell 0)
     nLabel(g, pairs)  'n', 'n + 1', 'n − 1', 'n + 1 − 1' (one extra, one missing)
     origins(mo, fa, kid)  every parent and division that gives this child with three copies: ['mo1', 'fa2', ...]
   INVERSION. conf = { seq: ['o', 'A', 'B', ...], i0, i1 }: 'o' is the centromere; items i0 to i1 are turned around on the
     other homolog. Homolog 0 is the normal one, 1 the inverted one; a place u on a homolog is measured in items from its
     left end (item k sits at k + 0.5).
     order(conf, h), spots(conf) -> [{ g, inside }] (a crossover between items g and g + 1 of the normal order)
     cross(conf, g | null) -> four chromatids [{ pieces: [{ h, a, b }], items: [{ h, c }], fate }], in the order normal,
       recombinant, recombinant, inverted. fate: { ok, kind: 'normal' | 'inverted' | 'cross' | 'two' | 'none' | 'dup', twice, none }
   TRANSLOCATION. conf = { arms: [A, B, C, D] }, each arm listed from its tip to the break (A and C hold the centromere).
     CHR: N1 = A + B, N2 = C + D, T1 = A + D, T2 = C + B.
     SEG: alternate, adj1, adj2 -> two kinds of gamete. dose(list) -> copies of each arm.
   generate(r, type) -> one problem; check(p, answer) -> { ok, why }. Types: TYPES. */
(function(G){
  'use strict';
  var M = G.GenMath;
  if(!M) return;

  /* ---------------------------------------------------------------- meiosis */
  function run(o){
    var P = o.pairs || 2, mid = [[], []], gam = [[], [], [], []], p, h;
    for(p = 0; p < P; p++){
      if(o.mi && o.mi[p]){ var c = (o.side || [])[p] ? 1 : 0; mid[c].push(2 * p, 2 * p + 1); }
      else { var f = (o.face || [])[p] ? 1 : 0; mid[0].push(2 * p + f); mid[1].push(2 * p + 1 - f); }
    }
    mid.forEach(function(list, c){
      list.forEach(function(h){
        if(o.mii && o.mii[h]){ var s = (o.sideII || [])[h] ? 1 : 0; gam[2 * c + s].push(h, h); }
        else { gam[2 * c].push(h); gam[2 * c + 1].push(h); }
      });
    });
    return { mid: mid, gam: gam };
  }
  function perPair(g, P){ var n = []; for(var p = 0; p < P; p++) n.push(g.filter(function(h){ return h >> 1 === p; }).length); return n; }
  function nLabel(g, P){
    var up = 0, dn = 0; perPair(g, P || 2).forEach(function(c){ if(c > 1) up += c - 1; else if(!c) dn++; });
    return 'n' + (up ? ' + ' + up : '') + (dn ? ' − ' + dn : '');
  }
  function sortS(a){ return a.slice().sort().join(' '); }
  var ORI = ['mo1', 'mo2', 'fa1', 'fa2'];
  var ORI_T = { mo1: 'The mother, meiosis I', mo2: 'The mother, meiosis II', fa1: 'The father, meiosis I', fa2: 'The father, meiosis II' };
  function kidsOf(who, div, mo, fa){
    var two = who === 'mo' ? mo : fa, one = who === 'mo' ? fa : mo, pairs = div === 1 ? [[two[0], two[1]]] : [[two[0], two[0]], [two[1], two[1]]], out = [];
    pairs.forEach(function(t){ one.forEach(function(x){ out.push(t.concat(x)); }); });
    return out;
  }
  function origins(mo, fa, kid){
    var k = sortS(kid);
    return ORI.filter(function(o){ return kidsOf(o.slice(0, 2), +o[2], mo, fa).some(function(x){ return sortS(x) === k; }); });
  }

  /* ---------------------------------------------------------------- inversions */
  function order(c, h){
    if(!h) return c.seq.slice();
    return c.seq.slice(0, c.i0).concat(c.seq.slice(c.i0, c.i1 + 1).reverse(), c.seq.slice(c.i1 + 1));
  }
  function peri(c){ var k = c.seq.indexOf('o'); return k >= c.i0 && k <= c.i1; }
  // Between two items, never on a break of the inversion. A crossover past the last item is kept only when nothing else lies outside the loop.
  function spots(c){
    var out = [], L = c.seq.length;
    for(var g = 0; g < L - 1; g++) if(g !== c.i0 - 1 && g !== c.i1) out.push({ g: g, inside: g >= c.i0 && g < c.i1 });
    if(!out.some(function(s){ return !s.inside; })) out.push({ g: L - 1, inside: false });
    return out;
  }
  // an item of homolog h at place k: the letter, small on the inverted one
  function show(h, x){ return x === 'o' ? '○' : h ? x.toLowerCase() : x; }
  function itemsOf(c, pieces){
    var out = [];
    pieces.forEach(function(q){
      var o = order(c, q.h), k;
      if(q.a < q.b) for(k = q.a; k < q.b; k++) out.push({ h: q.h, c: o[k] });
      else for(k = q.a - 1; k >= q.b; k--) out.push({ h: q.h, c: o[k] });
    });
    return out;
  }
  function fateOf(c, items, kind){
    var cen = items.filter(function(x){ return x.c === 'o'; }).length, twice = [], none = [];
    c.seq.forEach(function(x){ if(x === 'o') return; var n = items.filter(function(y){ return y.c === x; }).length; if(n > 1) twice.push(x); if(!n) none.push(x); });
    if(cen > 1) return { ok: false, kind: 'two', twice: twice, none: none };
    if(!cen) return { ok: false, kind: 'none', twice: twice, none: none };
    if(twice.length || none.length) return { ok: false, kind: 'dup', twice: twice, none: none };
    return { ok: true, kind: kind, twice: twice, none: none };
  }
  function cross(c, g){
    var L = c.seq.length, full = function(h){ return [{ h: h, a: 0, b: L }]; }, r1, r2, at = null;
    if(g == null){ r1 = full(0); r2 = full(1); }
    else if(g >= c.i0 && g < c.i1){ // inside: the two homologs run opposite ways here
      at = c.i0 + c.i1 - g; r1 = [{ h: 0, a: 0, b: g + 1 }, { h: 1, a: at, b: 0 }]; r2 = [{ h: 1, a: L, b: at }, { h: 0, a: g + 1, b: L }];
    } else { at = g + 1; r1 = [{ h: 0, a: 0, b: at }, { h: 1, a: at, b: L }]; r2 = [{ h: 1, a: 0, b: at }, { h: 0, a: at, b: L }]; }
    return [[full(0), 'normal'], [r1, g == null ? 'normal' : 'cross'], [r2, g == null ? 'inverted' : 'cross'], [full(1), 'inverted']].map(function(q){
      var it = itemsOf(c, q[0]); return { pieces: q[0], items: it, fate: fateOf(c, it, q[1]) };
    });
  }
  function text(items){ return items.map(function(x){ return show(x.h, x.c); }).join(' '); }
  function say(items){ return items.map(function(x){ return x.c === 'o' ? 'centromere' : show(x.h, x.c); }).join(' '); }
  function fateText(f){ return f.kind === 'two' ? 'two centromeres' : f.kind === 'none' ? 'no centromere' : f.kind === 'dup' ? dupText(f.twice, f.none) : 'balanced'; }
  function dupText(tw, no){ return (tw.length ? tw.join('') + ' twice' : '') + (tw.length && no.length ? ', ' : '') + (no.length ? 'no ' + no.join('') : ''); }
  var PARA = { seq: ['o', 'A', 'B', 'C', 'D', 'E'], i0: 2, i1: 4 }, PERI = { seq: ['A', 'B', 'o', 'C', 'D'], i0: 1, i1: 3 };

  /* ---------------------------------------------------------------- translocations */
  var CHR = { N1: [0, 1], N2: [2, 3], T1: [0, 3], T2: [2, 1] };
  var SEG = {
    alternate: { name: 'Alternate', pairs: [['N1', 'N2'], ['T1', 'T2']] },
    adj1: { name: 'Adjacent-1', pairs: [['N1', 'T2'], ['N2', 'T1']] },
    adj2: { name: 'Adjacent-2', pairs: [['N1', 'T1'], ['N2', 'T2']] }
  };
  var TRANS = { arms: [['A', 'o'], ['B'], ['C', 'o'], ['D']], names: ['A', 'B', 'C', 'D'] }; // names: each arm's letters in reading order
  function dose(list){ var n = [0, 0, 0, 0]; list.forEach(function(k){ CHR[k].forEach(function(a){ n[a]++; }); }); return n; }
  function transFate(c, list){
    var d = dose(list), tw = [], no = [];
    d.forEach(function(n, a){ if(n > 1) tw.push(c.names[a]); if(!n) no.push(c.names[a]); });
    return { ok: !tw.length, kind: tw.length ? 'dup' : 'balanced', twice: tw, none: no };
  }
  function segOf(list){ var k = list.slice().sort().join(); return Object.keys(SEG).filter(function(s){ return SEG[s].pairs.some(function(p){ return p.slice().sort().join() === k; }); })[0]; }
  // left to right: from the tip of the first arm to the tip of the second
  function chrItems(c, k){ return c.arms[CHR[k][0]].concat(c.arms[CHR[k][1]].slice().reverse()); }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [
    { value: 'lineup', label: 'Read the line-up (Chapter 1)' },
    { value: 'make', label: 'Make the mistake' },
    { value: 'origin', label: 'Find where it went wrong' },
    { value: 'strand', label: 'Follow the strand' },
    { value: 'fate', label: 'Fate of the recombinants' },
    { value: 'trans', label: 'Read a translocation gamete' }
  ];
  var LET = 'ABDEGHKLMNRT'.split('');
  function tagsOf(r){ var a = r.int(0, LET.length - 2), b = r.int(a + 1, LET.length - 1); return [LET[a], LET[a].toLowerCase(), LET[b], LET[b].toLowerCase()]; }
  function it(x){ return '<i>' + x + '</i>'; }
  function set(g, t){ return g.map(function(h){ return it(t[h]); }).join(' '); }
  function opts(r, right, wrong){
    var seen = {}, list = [right].concat(M.shuffle(r, wrong)).filter(function(o){ if(seen[o.key]) return false; seen[o.key] = 1; return true; }).slice(0, 4);
    return M.shuffle(r, list);
  }
  var FATES = [
    { key: 'break', t: 'One has two centromeres and the other has none' },
    { key: 'dup', t: 'Each has one centromere, with one region twice and another missing' },
    { key: 'ok', t: 'Both are balanced' }
  ];

  function genLineup(r){
    var t = tagsOf(r), face = [r.int(0, 1), r.int(0, 1)], g = run({ face: face }).gam, can = [g[0], g[2]];
    var right = can[r.int(0, 1)], other = [[0, 2], [0, 3], [1, 2], [1, 3]].filter(function(x){ return !can.some(function(y){ return sortS(y) === sortS(x); }); });
    var O = function(h, why){ h = h.slice().sort(); return { key: h.join(), hs: h, t: set(h, t), say: h.map(function(x){ return t[x]; }).join(' '), why: why }; };
    var two = 'The two homologs of a pair go to opposite poles in meiosis I, so no gamete gets both ' + it(t[0]) + ' and ' + it(t[1]) + ' without a mistake.';
    var list = opts(r, O(right), [O(other[r.int(0, 1)], 'That gamete needs the other line-up. Here ' + set(can[0], t) + ' face one pole and ' + set(can[1], t) + ' face the other.'), O([0, 1], two + ' It also needs one chromosome of each pair.'), O([right[0], right[1], right[1] ^ 1], 'That has three chromosomes. Each gamete gets one of each pair.')]);
    return { type: 'lineup', topic: 'meiosis-variation', practice: '1', level: 'apply', diff: 1, tags: t, face: face, options: list, answer: O(right).key,
      text: 'The pairs are lined up like this. Which gamete can this cell make?', todo: 'No mistake happens. Ignore crossing over.',
      hints: ['In meiosis I the homolog on the left goes left and the one on the right goes right.', 'Read one side of the line-up from top to bottom.'],
      solution: ['Meiosis I: ' + set(can[0], t) + ' go to one cell, ' + set(can[1], t) + ' to the other.', 'Meiosis II only separates sister chromatids, so each cell makes two gametes alike.', 'The four gametes: ' + g.map(function(x){ return set(x, t); }).join(', ') + '.'] };
  }
  /* The mistake is set by tapping. Right answers are every setting with one mistake whose gametes can hold the target
     (which pole a stuck set goes to is chance, so either pole counts). */
  function mistakes(){ return [{ mi: 0 }, { mi: 1 }, { mii: 0 }, { mii: 1 }, { mii: 2 }, { mii: 3 }]; }
  function applyM(m){ var o = { mi: [0, 0], mii: [0, 0, 0, 0] }; if(m.mi != null) o.mi[m.mi] = 1; else o.mii[m.mii] = 1; return o; }
  function makeSides(face, o, target){
    for(var k = 0; k < 64; k++){
      var s = { face: face, mi: o.mi, mii: o.mii, side: [k & 1, k >> 1 & 1], sideII: [k >> 2 & 1, k >> 3 & 1, k >> 4 & 1, k >> 5 & 1] };
      if(run(s).gam.some(function(g){ return sortS(g) === sortS(target); })) return s;
    }
    return null;
  }
  function nameM(m, t){ return m.mi != null ? 'the pair ' + it(t[2 * m.mi]) + ' ' + it(t[2 * m.mi + 1]) + ' stays together in meiosis I' : 'the two ' + it(t[m.mii]) + ' chromatids stay together in meiosis II'; }
  function genMake(r){
    var t = tagsOf(r), face = [r.int(0, 1), r.int(0, 1)], m = r.pick(mistakes()), o = applyM(m);
    o.face = face; o.side = [r.int(0, 1), r.int(0, 1)]; o.sideII = [r.int(0, 1), r.int(0, 1), r.int(0, 1), r.int(0, 1)];
    var target = run(o).gam.filter(function(g){ return g.length === 3; })[0].slice().sort(), p = perPair(target, 2)[0] === 2 ? 0 : 1;
    var two = target.filter(function(h){ return h >> 1 === p; }), diff = two[0] !== two[1];
    return { type: 'make', topic: 'aneuploidy-nondisjunction', practice: '3', level: 'analyze', diff: 2, tags: t, face: face, target: target, mistake: m,
      text: 'Make a gamete with ' + target.map(function(h){ return it(t[h]); }).join(', ') + '.', todo: 'One mistake happened. Tap what stayed together.',
      hints: ['Find the pair that is there twice: ' + set(two, t) + '. Are they two different homologs, or the same one twice?', diff ? 'Two different homologs never meet again after meiosis I, so they must have stayed together in meiosis I.' : 'The same homolog twice means that its two sister chromatids stayed together, in meiosis II.'],
      solution: ['The extra chromosome: the gamete has ' + set(two, t) + '.', diff ? 'They are two different homologs. Homologs separate in meiosis I, so that is where the pair stayed together.' : 'They are copies of one homolog. Sister chromatids separate in meiosis II, so that is where they stayed together.', 'So ' + nameM(m, t) + '.'] };
  }
  function genOrigin(r){
    var fam, guard = 0, want = r() < 0.22;
    do {
      var mo = [r.int(1, 6), r.int(1, 6)].sort(), fa = [r.int(1, 6), r.int(1, 6)].sort(), o = r.pick(ORI), k = r.pick(kidsOf(o.slice(0, 2), +o[2], mo, fa));
      fam = { mo: mo, fa: fa, kid: k.slice().sort(), fits: origins(mo, fa, k) };
    } while((mo[0] === mo[1] || fa[0] === fa[1] || (fam.fits.length > 1) !== want) && guard++ < 400);
    var ans = fam.fits.length === 1 ? fam.fits[0] : 'open', chr = r.pick([13, 18, 21]);
    var sh = function(l){ return l.join(' and '); }, f = fam.fits, who = ans.slice(0, 2), par = who === 'mo' ? fam.mo : fam.fa, oth = who === 'mo' ? fam.fa : fam.mo, two = ans === 'open' ? [] : twoFrom(fam, ans);
    var P = who === 'mo' ? 'mother' : 'father', Q = who === 'mo' ? 'father' : 'mother';
    return { type: 'origin', topic: 'aneuploidy-nondisjunction', practice: '3', level: 'analyze', diff: ans === 'open' ? 3 : 2, mo: fam.mo, fa: fam.fa, kid: fam.kid, fits: f, answer: ans, chr: chr,
      options: ORI.map(function(x){ return { key: x, t: ORI_T[x], why: whyNot(fam, x) }; }).concat([{ key: 'open', t: 'These alleles cannot tell', why: ans === 'open' ? '' : 'Try all four. Only one of them can give ' + sh(fam.kid) + '.' }]),
      text: 'A child has three copies of chromosome ' + chr + '. Where did chromosomes fail to separate?', todo: 'The numbers are alleles of a marker right beside the centromere.',
      hints: ['Two of the three alleles came from one parent. Which parent could give two of ' + fam.kid.join(', ') + ', with the other parent giving the third?', 'Two different alleles from one parent: both homologs, so meiosis I. The same allele twice: two copies of one homolog, so meiosis II.'],
      solution: ans === 'open'
        ? ['Try each origin in turn.', 'These fit: ' + f.map(function(x){ return lower(ORI_T[x]) + ' (' + twoFrom(fam, x).join(' ') + ' plus ' + restFrom(fam, x) + ')'; }).join('; ') + '.', 'More than one fits, so this marker cannot tell. A second marker is needed.']
        : ['The ' + P + ' is ' + par.join(' ') + ' and the ' + Q + ' is ' + oth.join(' ') + '.', 'The child is ' + fam.kid.join(' ') + '. Only this split works: ' + two.join(' ') + ' from the ' + P + ' and ' + restFrom(fam, ans) + ' from the ' + Q + '.', two[0] === two[1] ? 'The same allele twice: two copies of one homolog. That is meiosis II.' : 'Two different alleles: both homologs. That is meiosis I.'] };
  }
  function lower(s){ return s.charAt(0).toLowerCase() + s.slice(1); }
  function twoFrom(f, o){ var k = kidsOf(o.slice(0, 2), +o[2], f.mo, f.fa).filter(function(x){ return sortS(x) === sortS(f.kid); })[0]; return k.slice(0, 2).sort(); }
  function restFrom(f, o){ return kidsOf(o.slice(0, 2), +o[2], f.mo, f.fa).filter(function(x){ return sortS(x) === sortS(f.kid); })[0][2]; }
  function whyNot(f, o){
    if(f.fits.length > 1 && f.fits.indexOf(o) >= 0) return 'That fits, but so does another origin. Check the rest.';
    var who = o.slice(0, 2), a = who === 'mo' ? f.mo : f.fa, b = who === 'mo' ? f.fa : f.mo, n = who === 'mo' ? 'mother' : 'father', m = who === 'mo' ? 'father' : 'mother';
    return 'A mistake in the ' + n + '’s ' + (o[2] === '1' ? 'meiosis I gives ' + a[0] + ' and ' + a[1] + ' together' : 'meiosis II gives ' + a[0] + ' ' + a[0] + ' or ' + a[1] + ' ' + a[1]) + '. Add ' + b[0] + ' or ' + b[1] + ' from the ' + m + ': that never makes ' + f.kid.join(' ') + '.';
  }
  // a random gene order with a random inversion; per: the centromere is inside the turned piece
  function randConf(r, per){
    var n = r.int(5, 6), L = 'ABCDEF'.slice(0, n).split(''), len, i0, i1, k, seq;
    if(per){
      len = r.int(2, 3); i0 = r.int(1, n - len - 1); k = i0 + r.int(1, len - 1); seq = L.slice(0, k).concat('o', L.slice(k)); i1 = i0 + len;
    } else {
      len = 3; i0 = r.int(1, n - len - 1); seq = ['o'].concat(L); i0++; i1 = i0 + len - 1;
      if(r() < 0.35 && i0 > 2){ seq = ['A', 'o'].concat(L.slice(1)); }
    }
    return { seq: seq, i0: i0, i1: i1 };
  }
  function betw(c, g){ var a = c.seq[g], b = c.seq[g + 1], n = function(x){ return x === 'o' ? 'the centromere' : it(x); }; return b == null ? 'past ' + n(a) : 'between ' + n(a) + ' and ' + n(b); }
  function canon(s){ var b = s.split(' ').reverse().join(' '); return s < b ? s : b; }
  function genStrand(r){
    var per = r() < 0.45, c = randConf(r, per), sp = r.pick(spots(c).filter(function(s){ return s.inside; })), X = cross(c, sp.g), pick = X[r.int(1, 2)], I = order(c, 1), g = sp.g, at = c.i0 + c.i1 - g, L = c.seq.length;
    var mk = function(h, list){ return list.map(function(x){ return { h: h, c: x }; }); }, real = {};
    X.forEach(function(q){ real[canon(text(q.items))] = 1; });
    var O = function(items, why){ return { key: canon(text(items)), items: items, t: text(items), say: say(items), why: why }; };
    var wrong = [
      O(mk(0, c.seq.slice(0, g + 1)).concat(mk(1, I.slice(g + 1))), 'That swaps as if the two homologs lay in the same order. In the loop, the inverted one runs the other way past the crossover.'),
      O(mk(0, c.seq.slice(0, g + 1)).concat(mk(1, I.slice(at))), 'That turns back at the crossover: ' + it(c.seq[g]) + ' comes twice in a row. After the switch, keep going the same way round the loop.'),
      O(mk(1, I.slice(0, g + 1)).concat(mk(0, c.seq.slice(g + 1))), 'That swaps as if the two homologs lay in the same order. In the loop they run opposite ways.'),
      O(mk(0, c.seq.slice(0, g + 1)).concat(mk(1, I.slice(0, at))), 'The switch is in the right place, but the piece after it is written backward. Read it in the order you meet it going round the loop.'),
      O(mk(1, I.slice(0, at)).concat(mk(0, c.seq.slice(0, g + 1).reverse())).reverse().slice(0, -1), 'That strand stops before its end. Follow it to the end of the chromosome.')
    ].filter(function(o){ return !real[o.key]; });
    var list = opts(r, O(pick.items), wrong);
    return { type: 'strand', topic: 'inversions-translocations', practice: '3', level: 'analyze', diff: 3, conf: c, g: g, options: list, answer: canon(text(pick.items)),
      text: 'Which chromatid comes out of this crossover?', todo: 'The crossover falls ' + betw(c, g) + '. ○ is the centromere.',
      hints: ['Put a finger on one end of a chromatid that crosses. Follow it to the crossover, switch to the other color, and keep going the same way round.', 'From the ' + it(c.seq[0] === 'o' ? '○' : c.seq[0]) + ' end of the normal one: ' + it(text(mk(0, c.seq.slice(0, g + 1)))) + ', then switch. The next one you meet is ' + it(show(1, c.seq[g + 1])) + '. An answer can be read from either end.'],
      solution: ['Start on the normal homolog: ' + it(text(mk(0, c.seq.slice(0, g + 1)))) + ', then the crossover.', 'Keep going the same way on the inverted one, to its end: ' + it(text(X[1].items)) + '.', 'The other recombinant is what is left: ' + it(text(X[2].items)) + '.', 'Result: ' + (X[1].fate.kind === 'two' || X[1].fate.kind === 'none' ? 'one has two centromeres and one has none.' : 'one has ' + dupText(X[1].fate.twice, X[1].fate.none) + ', the other has ' + dupText(X[2].fate.twice, X[2].fate.none) + '.')] };
  }
  function genFate(r){
    var want = r.pick(['break', 'dup', 'ok']), per = want === 'dup' || (want === 'ok' && r() < 0.5), c, sp, guard = 0;
    do { c = randConf(r, per); sp = spots(c).filter(function(s){ return s.inside === (want !== 'ok') && s.g < c.seq.length - 1; }); } while(!sp.length && guard++ < 200);
    sp = r.pick(sp); var X = cross(c, sp.g), key = X[1].fate.ok ? 'ok' : X[1].fate.kind === 'dup' ? 'dup' : 'break';
    var why = { 'break': per ? 'The centromere is inside the turned piece, so each recombinant gets one.' : 'That needs a crossover inside the loop.', dup: per ? 'That needs a crossover inside the loop.' : 'The centromere is outside the turned piece here. Follow a strand from one centromere: do you meet another?', ok: 'The crossover is inside the loop, where the homologs run opposite ways. Follow one strand to its end and count.' };
    if(key === 'ok') why['break'] = why.dup = 'This crossover is outside the loop, where both homologs run the same way. Follow one strand to its end.';
    return { type: 'fate', topic: 'inversions-translocations', practice: '1', level: 'analyze', diff: 2, conf: c, g: sp.g, answer: key,
      options: FATES.map(function(f){ return { key: f.key, t: f.t, why: why[f.key] }; }),
      text: 'What do the two recombinant chromatids look like?', todo: 'The crossover falls ' + betw(c, sp.g) + '. ○ is the centromere.',
      hints: ['Two questions: is the crossover inside the loop? Is the centromere inside the loop?', 'Follow one crossed strand from end to end. Count the centromeres and the letters.'],
      solution: [key === 'ok' ? 'The crossover is outside the loop. Both homologs run the same way there, so they swap matching ends.' : 'The crossover is inside the loop, where the homologs run opposite ways.', per ? 'The centromere is in the turned piece, so the inversion is pericentric.' : 'The centromere is outside the turned piece, so the inversion is paracentric.', 'The recombinants: ' + it(text(X[1].items)) + ' and ' + it(text(X[2].items)) + '.', key === 'break' ? 'Two centromeres pull one apart until it breaks. With none, the other is lost.' : key === 'dup' ? 'One has ' + dupText(X[1].fate.twice, X[1].fate.none) + '. The other has ' + dupText(X[2].fate.twice, X[2].fate.none) + '.' : 'Each has every region once and one centromere.'] };
  }
  function genTrans(r){
    var a = r.int(1, 2), b = r.int(1, 2), c = r.int(1, 2), d = r.int(1, 2), L1 = 'ABCD'.split(''), L2 = 'PQRS'.split('');
    var conf = { arms: [L1.slice(0, a).concat('o'), L1.slice(a, a + b).reverse(), L2.slice(0, c).concat('o'), L2.slice(c, c + d).reverse()] };
    // an arm is listed from its tip inward, and named in reading order
    conf.names = [L1.slice(0, a).join(''), L1.slice(a, a + b).join(''), L2.slice(0, c).join(''), L2.slice(c, c + d).join('')];
    var seg = r.pick(['alternate', 'adj1', 'adj1', 'adj2', 'adj2']), list = r.pick(SEG[seg].pairs), f = transFate(conf, list), key = f.ok ? 'ok' : dupText(f.twice, f.none);
    var N = conf.names, all = [[1, 3], [3, 1], [0, 2], [2, 0]].map(function(q){ return { key: dupText([N[q[0]]], [N[q[1]]]), t: dupText([it(N[q[0]])], [it(N[q[1]])]), say: dupText([N[q[0]]], [N[q[1]]]) }; });
    var bal = { key: 'ok', t: 'Every region once: balanced' }, o = key === 'ok' ? [bal].concat(M.shuffle(r, all).slice(0, 3)) : [bal, all.filter(function(x){ return x.key === key; })[0]].concat(M.shuffle(r, all.filter(function(x){ return x.key !== key; })).slice(0, 2));
    var D = dose(list), cnt = [0, 1, 2, 3].map(function(k){ return it(N[k]) + ' ' + (D[k] === 2 ? 'twice' : D[k] ? 'once' : 'not at all'); }).join(', ');
    o.forEach(function(x){ x.why = 'Count each arm on the two bright chromosomes: ' + cnt + '.'; });
    return { type: 'trans', topic: 'inversions-translocations', practice: '1', level: 'analyze', diff: 2, conf: conf, seg: seg, list: list, answer: key, options: [bal].concat(M.shuffle(r, o.slice(1))),
      text: 'The two bright chromosomes go to the same pole. What does that gamete carry?', todo: 'Read the letters along both. ○ is the centromere.',
      hints: ['A balanced gamete has each of the four arms once.', 'One bright chromosome has ' + CHR[list[0]].map(function(k){ return it(N[k]); }).join(' and ') + '. Which arms does the other have?'],
      solution: ['The two chromosomes carry ' + list.map(function(k){ return CHR[k].map(function(q){ return it(N[q]); }).join(' with '); }).join(', and ') + '.', 'Count the arms: ' + cnt + '.', (f.ok ? 'Both are normal, or both are translocated. That is alternate segregation, and it is always balanced.' : 'One normal and one translocated chromosome went together. ' + (seg === 'adj1' ? 'Their centromeres are different, so this is adjacent-1.' : 'Their centromeres are a matching pair, so this is adjacent-2.'))] };
  }
  var GEN = { lineup: genLineup, make: genMake, origin: genOrigin, strand: genStrand, fate: genFate, trans: genTrans };
  function generate(r, type){ var t = GEN[type] ? type : r.pick(['lineup', 'make', 'origin', 'strand', 'fate', 'trans']); return GEN[t](r); }
  /* answer: an option's key, or for "make" the settings { mi, mii } */
  function check(p, a){
    if(p.type !== 'make'){
      if(a == null) return { ok: false, blank: true, why: 'Choose an answer first.' };
      if(a === p.answer) return { ok: true };
      return { ok: false, why: (p.options.filter(function(o){ return o.key === a; })[0] || {}).why || '' };
    }
    var n = a.mi.concat(a.mii).filter(Boolean).length, t = p.tags;
    if(!n) return { ok: false, blank: true, why: 'Tap a pair in the first cell, or a chromosome in the second row.' };
    if(n > 1) return { ok: false, blank: true, why: 'Only one mistake happened. Tap one of them again to free it.' };
    var s = makeSides(p.face, a, p.target);
    if(s) return { ok: true, sides: s };
    var m = a.mi[0] ? { mi: 0 } : a.mi[1] ? { mi: 1 } : { mii: a.mii.indexOf(1) }, o = applyM(m); o.face = p.face;
    var g = run(o).gam.filter(function(x){ return x.length === 3; })[0];
    return { ok: false, why: 'If ' + nameM(m, t) + ', the gamete with an extra chromosome holds ' + set(g.slice().sort(), t) + ', not ' + set(p.target, t) + '.' };
  }

  M.register('chromosomeLab', {
    run: run, nLabel: nLabel, perPair: perPair, origins: origins, kidsOf: kidsOf, ORI: ORI, ORI_T: ORI_T,
    order: order, peri: peri, spots: spots, cross: cross, show: show, text: text, say: say, fateText: fateText, dupText: dupText, betw: betw, canon: canon, PARA: PARA, PERI: PERI,
    CHR: CHR, SEG: SEG, TRANS: TRANS, dose: dose, transFate: transFate, segOf: segOf, chrItems: chrItems,
    TYPES: TYPES, generate: generate, check: check, makeSides: makeSides, mistakes: mistakes, applyM: applyM, set: set
  });
})(typeof window !== 'undefined' ? window : globalThis);
