/* Lac Operon model: GenMath.lacOperon (docs/tools-v2-genetics-lac-operon-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/genetics-tool-checks/lac-operon.mjs) and the test run
   this code.

   A copy of the lac region is { I: '+' | '-' | 's', P: '+' | '-', O: '+' | 'c', Z: '+' | '-', Y: '+' | '-' }. A cell has one
   copy or two (chromosome, F'). Sugars are { lac, glu } (true = present). "Lactose" counts as inducer inside the cell in
   every strain, as in the standard tables (the lab uses IPTG).

     pool(copies)             { normal, sup }: which repressor proteins the whole cell holds
     state(copies, sugars)    -> { pool, cap, copies: [{ by: null | 'normal' | 'sup', pol: 'runs' | 'blocked' | 'none', level: 0 | 1 | 2 }], Z, Y }
                              level 0 off, 1 low, 2 high; Z and Y are the best result of any copy
     pattern(copies)          -> { Z: [without, with lactose], Y: [...] } with no glucose; kind(list) 'never' | 'lactose' | 'always'
     text(copy), html(copy), cellHtml(copies)
     chain(copies, sugars, k) why copy k is on or off: [{ t, role }]
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.GenMath;
  if(!M) return;
  var PARTS = ['I', 'P', 'O', 'Z', 'Y'], AL = { I: ['+', '-', 's'], P: ['+', '-'], O: ['+', 'c'], Z: ['+', '-'], Y: ['+', '-'] };
  var NAME = { I: 'repressor gene', P: 'promoter', O: 'operator', Z: 'β-galactosidase gene', Y: 'permease gene' };
  var WORD = { I: { '+': 'normal repressor', '-': 'no working repressor', s: 'superrepressor: cannot bind the inducer' }, P: { '+': 'working', '-': 'polymerase cannot bind' }, O: { '+': 'working', c: 'repressor cannot bind' }, Z: { '+': 'working', '-': 'dead enzyme' }, Y: { '+': 'working', '-': 'dead permease' } };
  var LEVEL = ['off', 'low', 'high'];
  function wt(){ return { I: '+', P: '+', O: '+', Z: '+', Y: '+' }; }
  function clone(g){ var o = {}; PARTS.forEach(function(k){ o[k] = g[k]; }); return o; }
  function withA(g, k, v){ var o = clone(g); o[k] = v; return o; }
  function next(k, v){ var a = AL[k]; return a[(a.indexOf(v) + 1) % a.length]; }
  function pool(cs){ return { normal: cs.some(function(c){ return c.I === '+'; }), sup: cs.some(function(c){ return c.I === 's'; }) }; }
  function state(cs, s){
    var p = pool(cs), cap = !s.glu;
    var out = cs.map(function(c){
      var by = c.O === 'c' ? null : p.normal && !s.lac ? 'normal' : p.sup ? 'sup' : null, pol = c.P === '-' ? 'none' : by ? 'blocked' : 'runs';
      return { by: by, pol: pol, level: pol !== 'runs' ? 0 : cap ? 2 : 1 };
    });
    var best = function(k){ return cs.reduce(function(m, c, i){ return c[k] === '+' ? Math.max(m, out[i].level) : m; }, 0); };
    return { pool: p, cap: cap, copies: out, Z: best('Z'), Y: best('Y') };
  }
  function pattern(cs){ var a = state(cs, { lac: false, glu: false }), b = state(cs, { lac: true, glu: false }); return { Z: [a.Z, b.Z], Y: [a.Y, b.Y] }; }
  function kind(l){ return l[0] && l[1] ? 'always' : l[1] ? 'lactose' : 'never'; }
  var KIND = { never: 'never', lactose: 'only with lactose', always: 'always' };
  function same(a, b){ return JSON.stringify(pattern(a)) === JSON.stringify(pattern(b)); }
  function sup(v){ return v === '-' ? '−' : v; }
  function partHtml(k, v){ return '<i>' + k + '<sup>' + sup(v) + '</sup></i>'; }
  function html(g){ return '<span class="lo-gt">' + PARTS.map(function(k){ return partHtml(k, g[k]); }).join(' ') + '</span>'; }
  function cellHtml(cs){ return cs.map(html).join(' / '); }
  var SAY = { '+': 'plus', '-': 'minus', s: 'S', c: 'C' };
  function say(g){ return PARTS.map(function(k){ return k + ' ' + SAY[g[k]]; }).join(', '); }
  function diff(g){ return PARTS.filter(function(k){ return g[k] !== '+'; }); }
  function sugarText(s){ return s.lac ? s.glu ? 'lactose and glucose' : 'lactose, no glucose' : s.glu ? 'glucose, no lactose' : 'no lactose, no glucose'; }

  /* ---- why */
  function chain(cs, s, k){
    var st = state(cs, s), c = cs[k], me = st.copies[k], out = [];
    if(c.P === '-') return [{ t: 'promoter broken', role: 'brk' }, { t: 'polymerase cannot bind', role: 'pro' }, { t: 'off', role: 'off' }];
    if(c.O === 'c') out.push({ t: 'no repressor can bind here', role: 'rep' });
    else if(me.by === 'sup') out.push({ t: 'superrepressor won’t let go', role: 'rep' });
    else if(me.by) out.push({ t: 'repressor on the operator', role: 'rep' });
    else if(!st.pool.normal && !st.pool.sup) out.push({ t: 'no repressor in the cell', role: 'rep' });
    else out.push({ t: 'lactose frees the operator', role: 'rep' });
    if(me.by) out.push({ t: 'polymerase blocked', role: 'pro' }, { t: 'off', role: 'off' });
    else out.push(st.cap ? { t: 'CAP helps (no glucose)', role: 'cap' } : { t: 'no CAP (glucose)', role: 'cap' }, st.cap ? { t: 'on, high', role: 'on' } : { t: 'on, low', role: 'on' });
    return out;
  }
  function poolText(cs){
    var p = pool(cs);
    return p.sup ? 'There is an ' + partHtml('I', 's') + ', so the cell holds superrepressor. It covers every normal operator, with or without lactose.' : p.normal ? (cs.length > 1 ? 'At least one copy is ' + partHtml('I', '+') + ', so' : 'The gene is ' + partHtml('I', '+') + ', so') + ' the cell holds normal repressor. It covers normal operators without lactose and lets go with lactose.' : (cs.length > 1 ? 'No copy has a working ' : 'There is no working ') + '<i>I</i>, so there is no repressor at all.';
  }
  var CN = ['The chromosome', 'The F′'];
  function copyText(cs, k){
    var c = cs[k], p = pool(cs), n = cs.length > 1 ? CN[k] : 'The operon', z = [];
    if(c.P === '-') return n + ': the promoter is broken, so it makes no mRNA and nothing from its genes.';
    var a = state(cs, { lac: false }).copies[k].level, b = state(cs, { lac: true }).copies[k].level;
    if(c.Z === '+') z.push('β-galactosidase'); if(c.Y === '+') z.push('permease');
    return n + ': ' + (a && b ? (c.O === 'c' ? 'its operator cannot hold a repressor, so it is read all the time.' : 'nothing covers its operator, so it is read all the time.') : b ? 'it is read only with lactose.' : 'its operator is always covered, so it is never read.') + (b ? ' It can make ' + (z.length ? z.join(' and ') : 'neither protein') + '.' : '');
  }
  function whyP(cs, s, pr, name){ // the reason for one protein, in one condition
    var st = state(cs, s), has = cs.map(function(c, i){ return c[pr] === '+' ? i : -1; }).filter(function(i){ return i >= 0; });
    if(!has.length) return 'No copy has a working <i>' + pr + '</i>, so no ' + name + ' is ever made.';
    var on = has.filter(function(i){ return st.copies[i].level; }), w = function(i){ return CN[i].replace('The', 'the'); };
    if(cs.length < 2) return '<i>' + pr + '</i> works, ' + (on.length ? 'and the operon is' : 'but the operon is not') + ' read here: ' + chain(cs, s, 0).slice(0, -1).map(function(x){ return x.t; }).join(', ') + '.';
    if(on.length) return 'A working <i>' + pr + '</i> is on ' + w(on[0]) + ', and that copy is read here: ' + chain(cs, s, on[0]).slice(0, -1).map(function(x){ return x.t; }).join(', ') + '.';
    var i = has[0], r = has.map(function(k){ return chain(cs, s, k).slice(0, -1).map(function(x){ return x.t; }).join(', '); });
    return 'The working <i>' + pr + '</i> is on ' + (has.length > 1 ? 'both copies' : w(i)) + ', but ' + (has.length > 1 ? 'neither is' : 'it is not') + ' read here: ' + (r.length > 1 && r[0] !== r[1] ? r[0] + ' on the chromosome; ' + r[1] + ' on the F′' : r[0]) + '.';
  }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [
    { value: 'predict', label: 'Predict one strain' },
    { value: 'diploid', label: 'Predict a partial diploid' },
    { value: 'find', label: 'Find the mutation' },
    { value: 'twin', label: 'Tell two mutations apart' },
    { value: 'make', label: 'Build the cell' }
  ];
  var PN = { Z: 'β-galactosidase', Y: 'permease' };
  var MUT = [['I', '-'], ['I', 's'], ['P', '-'], ['O', 'c'], ['Z', '-'], ['Y', '-']];
  function mutName(m){ return m ? m[0] + m[1] : 'wt'; }
  function mutHtml(m){ return m ? partHtml(m[0], m[1]) : 'no mutation (wild type)'; }
  function ofMut(m){ return m ? withA(wt(), m[0], m[1]) : wt(); }
  function tableOf(cs){ var p = pattern(cs); return { Z: p.Z.slice(), Y: p.Y.slice() }; }
  function words(t){ return 'β-galactosidase ' + KIND[kind(t.Z)] + ', permease ' + KIND[kind(t.Y)]; }
  function randCopy(r, n){ var g = wt(); for(var i = 0; i < n; i++){ var m = r.pick(MUT); g[m[0]] = m[1]; } return g; }
  var ASSUME = 'Lactose counts as inducer inside the cell in every strain.';

  function genPredict(r){
    var g, s, n = 0; do { g = randCopy(r, r.pick([0, 1, 1, 2, 2])); s = { lac: r() < 0.65, glu: r() < 0.45 }; n++; } while(n < 40 && r() < 0.5 && state([g], s).Z === 0 && state([g], s).Y === 0);
    var st = state([g], s), c = [g];
    return { type: 'predict', topic: diff(g).length ? 'lac-mutants' : 'lac-operon', practice: '6', level: 'apply', diff: 1, cells: c, sugars: s, key: { Z: st.Z, Y: st.Y },
      text: 'How much of each protein does this strain make?', todo: html(g) + ', grown with <b>' + sugarText(s) + '</b>. ' + ASSUME,
      hints: ['First the operator: is a repressor on it here? ' + (g.O === 'c' ? 'Look at the operator’s own allele too.' : 'Read <i>I</i>, then the sugar.'), 'Then CAP: it helps only without glucose. Last, check that the promoter and each gene work.'],
      solution: [poolText(c), g.P === '-' ? 'The promoter is broken, so the polymerase does not bind.' : st.copies[0].by ? 'Here the operator is covered, so the polymerase cannot get past.' : g.O === 'c' ? 'But this operator is ' + partHtml('O', 'c') + ': no repressor can bind it, so the genes are read.' : 'Here the operator is free, so the genes are read.', st.copies[0].level ? (s.glu ? 'There is glucose, so cAMP is low and CAP does not bind: the rate is low.' : 'There is no glucose, so CAP with cAMP is bound: the rate is high.') : 'With no mRNA, CAP makes no difference: off.', 'β-galactosidase: ' + LEVEL[st.Z] + '. Permease: ' + LEVEL[st.Y] + '.' + (st.copies[0].level && st.Z !== st.Y ? ' A dead gene makes no working protein, however much mRNA there is.' : '')] };
  }
  function genDiploid(r){
    var a, b, t, n = 0;
    do { a = randCopy(r, r.int(1, 3)); b = randCopy(r, r.int(1, 2)); t = tableOf([a, b]); n++; } while(n < 200 && (JSON.stringify(a) === JSON.stringify(b) || diff(a).length + diff(b).length < 2 || (kind(t.Z) === kind(t.Y) && r() < 0.75) || (kind(t.Z) === 'never' && kind(t.Y) === 'never')));
    var c = [a, b];
    return { type: 'diploid', topic: 'lac-mutants', practice: '6', level: 'analyze', diff: 3, cells: c, key: { Z: t.Z.map(Boolean).map(Number), Y: t.Y.map(Boolean).map(Number) },
      text: 'When does this partial diploid make each protein?', todo: cellHtml(c) + '. No glucose. ' + ASSUME,
      hints: ['Step 1: settle the repressor for the whole cell. ' + (pool(c).sup ? 'One of the <i>I</i> alleles decides it alone.' : 'Look at both <i>I</i> alleles.'), 'Step 2: take each copy alone. Is its promoter working, and is its operator covered? Only then read its <i>Z</i> and <i>Y</i>.'],
      solution: [poolText(c), copyText(c, 0), copyText(c, 1), 'Read the cell as the best of both: ' + words(t) + '.'] };
  }
  // a strain with one mutation: exactly one of the listed mutations fits its table
  function genFind(r){
    var all = [null].concat(MUT), m = r.pick(all), t = tableOf([ofMut(m)]), fits = function(x){ return same([ofMut(x)], [ofMut(m)]); };
    var o = M.shuffle(r, [m].concat(M.shuffle(r, all.filter(function(x){ return !fits(x); })).slice(0, 3))), twin = all.filter(function(x){ return fits(x) && mutName(x) !== mutName(m); })[0];
    return { type: 'find', topic: 'lac-mutants', practice: '3', level: 'analyze', diff: 2, cells: [ofMut(m)], mut: mutName(m), table: t, answer: mutName(m),
      options: o.map(function(x){ var q = tableOf([ofMut(x)]); return { key: mutName(x), t: mutHtml(x), mut: x, why: cap(x ? mutHtml(x) + ' alone' : 'wild type') + ' gives ' + words(q) + '. Compare that with the table.' }; }),
      text: 'Which of these strains gives this table?', todo: 'One copy of the lac region, at most one mutation. No glucose. ' + ASSUME,
      hints: ['Compare the two proteins first. ' + (kind(t.Z) === kind(t.Y) ? 'They behave the same, so look at the switch (<i>I</i>, <i>P</i>, <i>O</i>), not at <i>Z</i> or <i>Y</i>.' : 'They differ, so the switch works and <i>Z</i> or <i>Y</i> is broken.'), kind(t.Z) === kind(t.Y) ? 'The pattern is: ' + KIND[kind(t.Z)] + '. What would keep the operon ' + (kind(t.Z) === 'always' ? 'on all the time' : kind(t.Z) === 'never' ? 'off even with lactose' : 'working normally') + '?' : 'Which protein is missing even with lactose?'],
      solution: ['The table says: ' + words(t) + '.', m == null ? 'Both proteins appear only with lactose. That is the wild type.' : cap(NAME[m[0]]) + ' (' + WORD[m[0]][m[1]].replace(/:.*/, '') + '): ' + mutHtml(m) + ' gives exactly this.', twin ? mutHtml(twin) + ' would give the same table in a cell with one copy. It is not in the list. A second copy tells the two apart.' : 'No other single mutation gives this table.'] };
  }
  /* A mutant alone, then with an F'. The pair that one copy cannot tell apart (I- and Oc, Is and P-) are both listed, and
     exactly one listed mutation fits both tables. */
  function genTwin(r){
    var pairs = [[['I', '-'], ['O', 'c']], [['I', 's'], ['P', '-']]], pr = r.pick(pairs), k = r.int(0, 1), m = pr[k], tw = pr[1 - k], f, guard = 0;
    do { f = randCopy(r, r.int(0, 2)); guard++; } while(guard < 400 && same([ofMut(m), f], [ofMut(tw), f]));
    var A = [ofMut(m)], B = [ofMut(m), f], others = M.shuffle(r, MUT.filter(function(x){ return mutName(x) !== mutName(m) && mutName(x) !== mutName(tw); })).slice(0, 2);
    var o = M.shuffle(r, [m, tw].concat(others)), t1 = tableOf(A), t2 = tableOf(B), tt = tableOf([ofMut(tw), f]);
    return { type: 'twin', topic: 'lac-mutants', practice: '3', level: 'analyze', diff: 3, cells: B, mut: mutName(m), twin: mutName(tw), table: t1, table2: t2, f: f, answer: mutName(m),
      options: o.map(function(x){ var q1 = tableOf([ofMut(x)]), q2 = tableOf([ofMut(x), f]), ok1 = same([ofMut(x)], A); return { key: mutName(x), t: mutHtml(x), mut: x, why: ok1 ? cap(mutHtml(x)) + ' fits the strain alone. With this F′ it would give ' + words(q2) + '. That is not the second table.' : cap(x ? mutHtml(x) : 'the wild type') + ' alone gives ' + words(q1) + '. That is not the first table.' }; }),
      text: 'Where is the mutation on the chromosome?', todo: 'The mutant has one mutation. The F′ is ' + html(f) + '. No glucose. ' + ASSUME,
      hints: ['The strain alone fits two of the four. Which two?', 'The F′ brings ' + (pool([f]).sup ? 'superrepressor' : pool([f]).normal ? 'working repressor' : 'no repressor') + '. Repressor reaches both copies. An operator or promoter acts only on its own copy.'],
      solution: ['Alone: ' + words(t1) + '. Both ' + mutHtml(m) + ' and ' + mutHtml(tw) + ' do that.', 'With this F′, ' + mutHtml(tw) + ' would give ' + words(tt) + '.', 'With this F′, ' + mutHtml(m) + ' gives ' + words(t2) + ', as in the second table.', m[0] === 'I' ? '<i>I</i> makes a protein that reaches every copy, so it acts in trans.' : 'The ' + NAME[m[0]] + ' is a site on the DNA. It changes only the copy it sits on: it acts in cis.'] };
  }
  function genos(){ var l = [{}]; PARTS.forEach(function(k){ var o = []; l.forEach(function(g){ AL[k].forEach(function(v){ var c = {}; for(var q in g) c[q] = g[q]; c[k] = v; o.push(c); }); }); l = o; }); return l; }
  // the F' is fixed, the student sets the chromosome: every chromosome that gives the target is right
  function genMake(r){
    var all = genos(), f, pick, t, w, n = 0;
    do { f = randCopy(r, r.int(0, 3)); pick = r.pick(all.filter(function(g){ var d = diff(g).length; return d >= 1 && d <= 2; })); t = tableOf([pick, f]); w = all.filter(function(g){ return same([g, f], [pick, f]); }); n++; } while(n < 300 && (same([wt(), f], [pick, f]) || w.length > 24));
    var min = w.slice().sort(function(a, b){ return diff(a).length - diff(b).length; })[0];
    return { type: 'make', topic: 'lac-mutants', practice: '3', level: 'analyze', diff: 3, f: f, target: t, cells: [min, f], ways: w.length,
      text: 'Break the chromosome so the cell does this:', todo: goal(t) + ' The F′ stays ' + html(f) + '. No glucose.',
      hints: ['What does the F′ alone already give? ' + cap(words(tableOf([f]))) + '.', 'Something that acts on both copies must come from <i>I</i>. Something that acts on one copy only: its operator, promoter or genes.'],
      solution: [poolText([min, f]), copyText([min, f], 0), copyText([min, f], 1), 'Together: ' + words(t) + '. ' + (w.length > 1 ? w.length + ' different chromosomes would do; all count as right.' : 'No other chromosome does this.')] };
  }
  function goal(t){ return 'β-galactosidase <b>' + KIND[kind(t.Z)] + '</b>, permease <b>' + KIND[kind(t.Y)] + '</b>.'; }
  function cap(t){ return /^[<β]/.test(t) ? t : t.charAt(0).toUpperCase() + t.slice(1); }

  var GEN = { predict: genPredict, diploid: genDiploid, find: genFind, twin: genTwin, make: genMake };
  function generate(r, type){ return GEN[GEN[type] ? type : r.pick(['predict', 'diploid', 'diploid', 'find', 'twin', 'make'])](r); }
  /* answer: predict { Z: 0..2, Y: 0..2 }; diploid { Z: [0 | 1, 0 | 1], Y: [...] }; find and twin an option's key; make a copy */
  function check(p, a){
    var why = [], bad = {};
    if(p.type === 'predict'){
      if(!a || a.Z == null || a.Y == null) return { ok: false, blank: true, why: ['Choose a level for both proteins.'] };
      ['Z', 'Y'].forEach(function(k){ if(a[k] !== p.key[k]){ bad[k] = 1; var w = whyP(p.cells, p.sugars, k, PN[k]); why.push(cap(PN[k]) + ': ' + (a[k] && p.key[k] ? 'it is made, but CAP sets how much. ' + (p.sugars.glu ? 'With glucose there is no CAP on the DNA.' : 'Without glucose CAP is bound.') : w)); } });
      return { ok: !why.length, why: why, bad: bad };
    }
    if(p.type === 'diploid'){
      if(!a || [a.Z[0], a.Z[1], a.Y[0], a.Y[1]].some(function(x){ return x == null; })) return { ok: false, blank: true, why: ['Fill in all four boxes.'] };
      ['Z', 'Y'].forEach(function(k){ [0, 1].forEach(function(c){ if(a[k][c] !== p.key[k][c]){ bad[k + c] = 1; why.push(cap(PN[k]) + (c ? ' with lactose: ' : ' without lactose: ') + whyP(p.cells, { lac: !!c, glu: false }, k, PN[k])); } }); });
      return { ok: !why.length, why: why.slice(0, 2), bad: bad };
    }
    if(p.type === 'make'){
      if(!diff(a).length) return { ok: false, blank: true, why: ['Tap a part of the chromosome to break it first.'] };
      if(same([a, p.f], p.cells)) return { ok: true, why: [] };
      var t = tableOf([a, p.f]); return { ok: false, why: ['This cell makes ' + words(t) + '. The target is ' + words(p.target) + '.'] };
    }
    if(a == null) return { ok: false, blank: true, why: ['Choose an answer first.'] };
    return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [(p.options.filter(function(o){ return o.key === a; })[0] || {}).why || ''] };
  }

  M.register('lacOperon', { PARTS: PARTS, AL: AL, NAME: NAME, WORD: WORD, LEVEL: LEVEL, KIND: KIND, PN: PN, MUT: MUT, TYPES: TYPES, wt: wt, clone: clone, withA: withA, next: next, pool: pool, state: state, pattern: pattern, kind: kind, html: html, cellHtml: cellHtml, partHtml: partHtml, say: say, sugarText: sugarText, diff: diff,
    chain: chain, words: words, tableOf: tableOf, genos: genos, ofMut: ofMut, mutName: mutName, generate: generate, check: check, cap: cap,
    explain: function(cs){ return [poolText(cs)].concat(cs.map(function(c, k){ return copyText(cs, k); })); } });
})(typeof window !== 'undefined' ? window : globalThis);
