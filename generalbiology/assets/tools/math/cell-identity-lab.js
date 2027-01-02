/* Cell Identity Lab model: GbiMath.cellIdentityLab (docs/tools-v2-cell-identity-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/generalbiology-tool-checks/cell-identity-lab.mjs) and the test run
   this code. Logic, not rates.

   Make a cell: one genome, five genes, eight transcription factors. Each special gene has a switch (an enhancer) with a place for
   two factors: none bound 0 (silent), one 1 (a trickle), both 2 (runs strongly). GAPDH, which every cell needs, is always on.
   The pairs, each opened 2026-12-31: insulin PDX1 + MAFA (PMC5667467), beta-globin GATA1 + KLF1 (PMC3882320), rhodopsin CRX + NRL
   (PMC3937059: together ten times more than the two added up), muscle creatine kinase MYOD1 + MEF2 (PMC3157005).
   Break a switch: BCL11A has a switch that only red cells in the making use (Bauer and others 2013, PMC4018826).
     GENES, TFS, level(gene, set), cell(set), line(o), made(cell, cuts), line2(cuts), generate(r, type), check(p, answer) */
(function(W){
  'use strict';
  var M = W.GbiMath;
  if(!M) return;
  var GENES = [
    { id: 'ins', gene: 'INS', name: 'insulin', tf: ['PDX1', 'MAFA'], cell: 'beta', cname: 'beta cell' },
    { id: 'hbb', gene: 'HBB', name: 'beta-globin', tf: ['GATA1', 'KLF1'], cell: 'red', cname: 'red cell in the making' },
    { id: 'rho', gene: 'RHO', name: 'rhodopsin', tf: ['CRX', 'NRL'], cell: 'rod', cname: 'rod cell' },
    { id: 'ckm', gene: 'CKM', name: 'creatine kinase', tf: ['MYOD1', 'MEF2'], cell: 'muscle', cname: 'muscle fiber' },
    { id: 'gap', gene: 'GAPDH', name: 'GAPDH', tf: [], cell: null, cname: 'every cell' }
  ];
  var TFS = []; GENES.forEach(function(g){ g.tf.forEach(function(t){ TFS.push(t); }); });
  var PRESETS = [
    { id: 'beta', label: 'Beta cell', short: 'Beta', set: ['PDX1', 'MAFA'] }, { id: 'red', label: 'Red cell in the making', short: 'Red', set: ['GATA1', 'KLF1'] },
    { id: 'rod', label: 'Rod cell', short: 'Rod', set: ['CRX', 'NRL'] }, { id: 'muscle', label: 'Muscle fiber', short: 'Muscle', set: ['MYOD1', 'MEF2'] }, { id: 'miss', label: 'One factor missing', short: '1 missing', set: ['PDX1'] }];
  function has(set, t){ return set.indexOf(t) >= 0; }
  function level(g, set){ return g.tf.length ? g.tf.filter(function(t){ return has(set, t); }).length : 2; }
  function full(set){ return GENES.filter(function(g){ return g.tf.length && level(g, set) === 2; }); }
  function low(set){ return GENES.filter(function(g){ return g.tf.length && level(g, set) === 1; }); }
  function cell(set){ var f = full(set); return f.length === 1 ? f[0].cell : f.length ? 'mixed' : 'none'; }

  /* ---- words */
  function and(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function an(w){ return (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w; }
  var NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  /* the line under Make a cell. o: { set, did: [name, true when added] or null } */
  function line(o){
    var f = full(o.set), l = low(o.set), n = function(a){ return and(a.map(function(g){ return g.name; })); }, lead = o.did && !o.did[1] ? 'You took ' + o.did[0] + ' away. ' : '', one;
    if(!f.length && !l.length) return lead + 'Without these factors the four special genes [[off|stay silent]]. They are all still there. Only GAPDH runs, the gene that every cell needs.';
    if(!f.length){ one = l[0].tf.filter(function(t){ return has(o.set, t); })[0]; return lead + (l.length === 1 ? one + ' sits on the [[tf|' + l[0].name + ' switch]], but it is alone there. The gene gives [[low|only a trickle]], and the cell gets no type.' : 'Each of these factors [[tf|sits alone]] on its switch, so ' + n(l) + ' give [[low|only a trickle]]. The cell gets no type.'); }
    if(f.length === 1) return lead + and(f[0].tf) + ' [[tf|share the ' + f[0].name + ' switch]]. The DNA loops over, the gene [[on|runs strongly]], and you get ' + an(f[0].cname) + '. The other special genes are ' + (l.length ? 'nearly silent.' : 'there too, [[off|silent]].');
    return lead + 'This cell makes [[on|' + n(f) + ']] at once. Its DNA allows that, but no healthy cell of your body holds these [[tf|sets of factors]] together.';
  }

  /* the line while the picture is still on its way there */
  function going(view, did){
    if(view === 'sw') return 'You changed the same DNA in all three cells. Watch which cell is affected.';
    if(!did) return 'Another set of factors moves in. The DNA stays the same.';
    var g = GENES.filter(function(x){ return has(x.tf, did[0]); })[0]; return did[1] ? 'You put ' + did[0] + ' in. Its place is on the [[tf|' + g.name + ' switch]].' : 'You took ' + did[0] + ' away. The ' + g.name + ' gene has one factor less.';
  }

  /* ---- Break a switch: one gene, BCL11A, in three cells */
  var USERS = [{ id: 'red', name: 'red cell', short: 'Red cell' }, { id: 'bcell', name: 'B cell', short: 'B cell' }, { id: 'nerve', name: 'nerve cell', short: 'Nerve cell' }];
  function made(id, cuts){ return !has(cuts, 'gene') && !has(cuts, id); }
  function line2(cuts){
    var lost = USERS.filter(function(u){ return !made(u.id, cuts); }), kept = USERS.filter(function(u){ return made(u.id, cuts); }), nm = function(a){ return and(a.map(function(u){ return 'the ' + u.name; })); }, fet = ' Red cells now make [[fet|fetal hemoglobin]] again.';
    if(!cuts.length) return 'The same gene is [[on|on in all three cells]], but each cell turns it on with [[tf|its own switch]], the one that fits its factors.';
    if(has(cuts, 'gene')) return 'You cut out the gene itself, from every cell. No switch can help now: [[off|none of the three]] makes BCL11A.' + fet;
    if(lost.length === 3) return 'All three switches are gone. The gene is whole, but [[off|no cell can turn it on]].' + fet;
    return 'You cut out ' + nm(lost).replace(/the (\w+ cell)/g, 'the $1 switch') + ' in all three cells. Only [[off|' + nm(lost) + ']] ' + (lost.length > 1 ? 'stop' : 'stops') + ' making BCL11A. ' + cap(nm(kept)) + (kept.length > 1 ? ' never used it.' : ' never used ' + (lost.length > 1 ? 'them.' : 'it.')) + (made('red', cuts) ? '' : fet);
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'genes', label: 'Which genes run?' }, { value: 'factors', label: 'Which factors are there?' }, { value: 'same', label: 'Same or different?' }, { value: 'cut', label: 'Cut a switch' }, { value: 'read', label: 'Read the experiment' }, { value: 'set', label: 'Make the cell' }];
  var TR = 'transcription-factors-rna-control', DS = 'differentiation-stem-cells', TOPIC = { genes: TR, factors: TR, same: DS, cut: TR, read: TR, set: DS };
  function base(type, o){ o.type = type; o.topic = TOPIC[type]; return o; }
  function mix(a, b){ Object.keys(b).forEach(function(k){ a[k] = b[k]; }); return a; }
  function choose(r, right, bad){ // [text, why] each; the right one is 'ok'
    var o = [{ key: 'ok', t: right }], w = {}, seen = {}; seen[right] = 1; bad.filter(function(b){ if(seen[b[0]]) return false; seen[b[0]] = 1; return true; }).slice(0, 3).forEach(function(b, i){ o.push({ key: 'w' + i, t: b[0] }); w['w' + i] = b[1]; });
    return { options: M.shuffle(r, o), whys: w, answer: 'ok', key: 'ok' };
  }
  function some(r, a, n){ return M.shuffle(r, a.slice()).slice(0, n); }
  function key(a){ return a.slice().sort().join(); }
  function list(a, none){ return a.length ? cap(and(a)) : none; }
  var SPECIAL = GENES.slice(0, 4);
  // cells with a gene that marks each (general knowledge, textbook level)
  var KINDS = [{ id: 'beta', n: 'beta cell', p: 'insulin' }, { id: 'red', n: 'red cell in the making', p: 'beta-globin' }, { id: 'rod', n: 'rod cell', p: 'rhodopsin' }, { id: 'muscle', n: 'muscle fiber', p: 'creatine kinase' }, { id: 'nerve', n: 'nerve cell', p: 'neurofilament' }, { id: 'bcell', n: 'B cell', p: 'CD19' }];
  var TISSUES = ['limb', 'jaw', 'brain', 'eye', 'heart', 'gut', 'skin', 'kidney', 'lung', 'ear'], ANIMALS = ['mouse', 'chick', 'zebrafish', 'frog', 'lizard'];

  var GEN = {
    genes: function(r){
      var o = { practice: '3', level: 'apply', diff: 3, view: 'nuc', todo: 'A gene runs strongly only when all of its factors are there.' }, genes, set, i;
      if(r() < 0.4){ // the real four
        do { set = some(r, TFS, r.int(3, 6)); } while(!full(set).length || full(set).length === 4); genes = SPECIAL.map(function(g){ return { n: g.name, tf: g.tf }; }); o.id = 'real';
        o.text = 'A cell’s nucleus holds ' + and(set) + '. ' + genes.map(function(g){ return cap(g.n) + ' needs ' + and(g.tf); }).join('. ').replace(/$/, '. ') + 'Which of these genes run strongly?';
      } else {
        var L = ['a', 'b', 'c', 'd', 'e'], N = some(r, ['F', 'G', 'H', 'K', 'M', 'P', 'Q', 'R', 'T'], 3).sort(), ks; do { genes = N.map(function(n){ return { n: 'gene ' + n, tf: some(r, L, r.int(2, 3)).sort() }; }); ks = genes.map(function(g){ return key(g.tf); }); set = some(r, L, r.int(2, 4)).sort(); } while(ks[0] === ks[1] || ks[1] === ks[2] || ks[0] === ks[2] || !genes.some(function(g){ return on(g, set); }) || genes.every(function(g){ return on(g, set); }) || !genes.some(function(g){ return !on(g, set) && g.tf.some(function(t){ return has(set, t); }); })); o.id = 'rule';
        o.text = genes.map(function(g){ return cap(g.n) + ' needs factors ' + and(g.tf); }).join('. ') + '. ' + cap(an(r.pick(['liver', 'skin', 'kidney', 'gut', 'lung', 'bone']))) + ' cell has ' + and(set) + '. Which genes run strongly in it?';
      }
      function on(g, s){ return g.tf.every(function(t){ return has(s, t); }); }
      var yes = genes.filter(function(g){ return on(g, set); }).map(function(g){ return g.n; }), part = genes.filter(function(g){ return !on(g, set) && g.tf.some(function(t){ return has(set, t); }); }), none = genes.filter(function(g){ return !g.tf.some(function(t){ return has(set, t); }); }), miss = function(g){ return g.tf.filter(function(t){ return !has(set, t); }); }, all = genes.map(function(g){ return g.n; }), bad = [];
      if(part.length) bad.push([list(genes.filter(function(g){ return yes.indexOf(g.n) >= 0 || part.indexOf(g) >= 0; }).map(function(g){ return g.n; })), cap(part[0].n) + ' lacks ' + and(miss(part[0])) + '. With part of its set it gives a trickle at most.']);
      bad.push([list(all), 'All of them are in the DNA of this cell. They run only where their factors are.']); if(yes.length > 1) bad.push([list(yes.slice(0, 1)), cap(yes[1]) + ' has its full set as well.']);
      genes.forEach(function(g){ if(yes.indexOf(g.n) < 0) bad.push([list([g.n]), cap(g.n) + ' lacks ' + and(miss(g)) + '.']); }); bad.push(['None of them', cap(yes[0]) + ' has all of its factors: check it once more.']);
      o.genes = genes; o.set = set; o.hints = ['Take one gene at a time. Is each factor on its list in the cell?', cap(genes[0].n) + ' needs ' + and(genes[0].tf) + '. The cell ' + (on(genes[0], set) ? 'has them all.' : 'lacks ' + and(miss(genes[0])) + '.')];
      o.solution = genes.map(function(g){ return cap(g.n) + ': ' + (on(g, set) ? and(g.tf) + ' are there, so it runs strongly.' : 'no ' + and(miss(g)).replace(/ and /, ' or ') + ', so ' + (none.indexOf(g) >= 0 ? 'it stays silent.' : 'a trickle at most.')); }); o.yes = yes;
      return base('genes', mix(o, choose(r, list(yes), bad)));
    },

    factors: function(r){
      if(r() < 0.72){ // invented genes, read backward: which set fits what is made?
        var L = ['a', 'b', 'c', 'd', 'e'], N = some(r, ['F', 'G', 'H', 'K', 'M', 'P', 'Q', 'R', 'T'], 3).sort(), gs, yes2, no2, right, runs = function(x, S){ return x.tf.every(function(t){ return has(S, t); }); }, fits = function(S){ return yes2.every(function(x){ return runs(x, S); }) && no2.every(function(x){ return !runs(x, S); }); }, tries = 0;
        do { gs = N.map(function(n){ return { n: 'gene ' + n, tf: some(r, L, r.int(2, 3)).sort() }; }); right = some(r, L, r.int(2, 4)).sort(); yes2 = gs.filter(function(x){ return runs(x, right); }); no2 = gs.filter(function(x){ return !runs(x, right); }); } while(!yes2.length || !no2.length || key(gs[0].tf) === key(gs[1].tf) || key(gs[1].tf) === key(gs[2].tf) || key(gs[0].tf) === key(gs[2].tf));
        var bd = [], seen = {}; seen[key(right)] = 1; while(bd.length < 3 && tries++ < 400){ var S2 = some(r, L, r.int(2, tries > 200 ? 5 : 4)).sort(); if(seen[key(S2)] || fits(S2)) continue; seen[key(S2)] = 1; var y = yes2.filter(function(x){ return !runs(x, S2); })[0], z = no2.filter(function(x){ return runs(x, S2); })[0]; bd.push(['Factors ' + and(S2), y ? cap(y.n) + ' runs, so ' + and(y.tf) + ' must all be there. This set lacks ' + and(y.tf.filter(function(t){ return !has(S2, t); })) + '.' : 'With this set ' + z.n + ' would run as well, and it does not.']); }
        var nm2 = function(a, w){ return a.map(function(x){ return x.n; }).join(w); }; return base('factors', mix({ id: 'rule', practice: '3', level: 'analyze', diff: 4, view: 'nuc', genes: gs, set: right, hide: true, todo: 'A gene runs strongly only with all of its factors.', text: gs.map(function(x){ return cap(x.n) + ' needs factors ' + and(x.tf); }).join('. ') + '. In one cell ' + nm2(yes2, ' and ') + (yes2.length > 1 ? ' run' : ' runs') + ' strongly, but ' + nm2(no2, ' and ') + (no2.length > 1 ? ' do' : ' does') + ' not. Which factors could this cell hold?',
          hints: ['Start with what runs. All of its factors must be there.', cap(yes2[0].n) + ' runs, so ' + and(yes2[0].tf) + ' are there. Which of the sets has them, and does not complete ' + no2[0].n + '?'], solution: yes2.map(function(x){ return cap(x.n) + ' runs, so ' + and(x.tf) + ' are there.'; }).concat(no2.map(function(x){ return cap(x.n) + ' does not run: ' + and(x.tf.filter(function(t){ return !has(right, t); })) + (x.tf.filter(function(t){ return !has(right, t); }).length > 1 ? ' are' : ' is') + ' missing.'; })) }, choose(r, 'Factors ' + and(right), bd)));
      }
      var o = { id: 'real', practice: '3', level: 'analyze', diff: 3, view: 'nuc', todo: 'Two factors for each gene: both give a lot, one gives a trickle.' }, lv, i, W2 = ['none', 'a little', 'a lot of']; do { lv = SPECIAL.map(function(){ return r.pick([0, 0, 1, 2, 2]); }); } while(lv.filter(function(v){ return v; }).length < 1 || lv.filter(function(v){ return v; }).length > 3 || lv.indexOf(2) < 0);
      function setOf(f){ var a = []; SPECIAL.forEach(function(g, k){ var v = f(lv[k], k); if(v === 2) a = a.concat(g.tf); if(v === 1) a.push('either ' + g.tf.join(' or ')); }); return a; } function say(a){ return a.length ? cap(and(a)) : 'None of the eight'; }
      var two = lv.indexOf(2), ones = lv.indexOf(1), zero = lv.indexOf(0), A = ' (', got = SPECIAL.map(function(g, k){ return [W2[lv[k]], g]; }), yes = got.filter(function(q){ return q[0] !== 'none'; }), no = got.filter(function(q){ return q[0] === 'none'; });
      o.lv = lv; o.text = 'A lab measures the proteins of one cell. It finds ' + and(yes.map(function(q){ return q[0] + ' ' + q[1].name; })) + ', but no ' + and(no.map(function(q){ return q[1].name; })).replace(/ and ([^ ]*( kinase)?)$/, ' or $1') + '. Which factors does its nucleus hold?';
      var bad = []; if(ones >= 0) bad.push([say(setOf(function(v){ return v === 1 ? 2 : v; })), 'With both of its factors, ' + SPECIAL[ones].name + ' would be made in large amounts, not a little.'], [say(setOf(function(v){ return v === 1 ? 0 : v; })), 'Then there would be no ' + SPECIAL[ones].name + ' at all. A little means that one factor is there.']);
      bad.push([say(setOf(function(v, k){ return k === two ? 1 : v; })), 'One factor alone gives a trickle. This cell makes a lot of ' + SPECIAL[two].name + '.'], [say(setOf(function(v, k){ return k === zero ? 2 : v; })), 'Then it would also make ' + SPECIAL[zero].name + ', and it makes none.'], ['All eight, because every cell has all the genes', 'Every cell has the genes for all eight factors. Which of these proteins it makes differs from cell to cell.'], [say(setOf(function(v, k){ return k === two ? 0 : k === zero ? 2 : v; })), 'That set runs the ' + SPECIAL[zero].name + ' gene. Look up which pair belongs to ' + SPECIAL[two].name + '.']);
      o.genes = SPECIAL.map(function(g){ return { n: g.name, tf: g.tf }; }); o.set = []; SPECIAL.forEach(function(g, k){ if(lv[k]) o.set.push(g.tf[0]); if(lv[k] === 2) o.set.push(g.tf[1]); }); o.hide = true;
      o.hints = ['Go backward: a lot of a protein means that its gene has both factors.', cap(SPECIAL[two].name) + ' is made in large amounts. So ' + and(SPECIAL[two].tf) + ' are both there.']; o.solution = SPECIAL.map(function(g, k){ return cap(g.name) + ', ' + W2[lv[k]].replace(' of', '') + ': ' + (lv[k] === 2 ? and(g.tf) + ' are both there.' : lv[k] ? 'only one of ' + and(g.tf) + ' is there.' : 'neither ' + g.tf.join(' nor ') + ' is there.'); });
      return base('factors', mix(o, choose(r, say(setOf(function(v){ return v; })), M.shuffle(r, bad))));
    },

    same: function(r){
      var q = some(r, KINDS, 2), A = q[0], B = q[1], id = r.pick(['copies', 'copies', 'test', 'test', 'why', 'half']), o = { id: id, practice: '2', level: 'apply', diff: 2, view: 'pair', pair: [A.id, B.id], todo: 'Choose the best answer. Both cells come from one person.' }, c, n = r.int(2, 60) * 10, wh = r.pick(['stained tissue', 'a blood and tissue sample', 'a tissue sample', 'a biopsy']);
      if(id === 'copies'){ var at = r.pick([A, B]), of = at === A ? B : A; o.practice = '4'; o.n = n; o.text = 'A lab takes ' + n + ' resting ' + A.n.replace(/^red cell in/, 'red cells in').replace(/(cell|fiber)$/, '$1s').replace(/fibers/, 'fiber nuclei') + ' and ' + n + ' resting ' + B.n.replace(/^red cell in/, 'red cells in').replace(/(cell|fiber)$/, '$1s').replace(/fibers/, 'fiber nuclei') + ' from one person. How many copies of the ' + of.p + ' gene are in the DNA of the ' + at.n.replace(/^red cell in/, 'red cells in').replace(/(cell|fiber)$/, '$1s').replace(/fibers/, 'fiber nuclei') + '?';
        c = choose(r, 2 * n + ': two in every nucleus', M.shuffle(r, [['0: ' + an(at.n) + ' makes no ' + of.p, 'It makes none, but the gene is there. Every nucleus has the whole genome, once from each parent.'], [n + ': one in every nucleus', 'Body cells have two sets of chromosomes, one from each parent. That makes two copies.'], [4 * n + ': two in each strand of the DNA', 'The two strands together are one copy. Two chromosomes carry the gene, so there are two copies.'], ['A few, since it is hardly used here', 'A cell does not lose the genes that it does not use. It has them all, twice.']]));
        o.hints = ['Does a cell lose the genes that it does not use?', 'A resting body cell has two sets of chromosomes.']; o.solution = ['Every nucleus of the body has the same genes, used or not.', 'Two copies in each of ' + n + ' nuclei: 2 × ' + n + ' = ' + 2 * n + '.']; }
      else if(id === 'test'){ var g = r.pick([A, B]), t = r.pick(['dna', 'rna', 'pro']), other = g === A ? B : A; o.t = t; o.text = 'From ' + wh + ' of one person you get ' + an(A.n) + ' and ' + an(B.n) + '. You test both for ' + { dna: 'the DNA of the ' + g.p + ' gene', rna: 'mRNA of the ' + g.p + ' gene', pro: 'the ' + g.p + ' protein' }[t] + '. What do you find?';
        var both = 'It is in both, in like amounts', first = 'Much of it in the ' + g.n + ', almost none in the ' + other.n, rev = 'Much of it in the ' + other.n + ', almost none in the ' + g.n;
        c = t === 'dna' ? choose(r, both, [[first, 'That would be true of its mRNA or protein. The gene itself is in every nucleus.'], [rev, 'Every nucleus holds this gene, whichever cell uses it.'], ['It is in neither, since DNA is only in eggs and sperm', 'Every cell with a nucleus has DNA, and it is the whole set.']]) : choose(r, first, [[both, 'The gene is in both. But only the ' + g.n + ' has the factors that turn it on.'], [rev, 'It is the ' + g.n + ' that makes ' + g.p + '.'], ['It is in neither, since the gene is switched on only in the embryo', 'Cells go on using the genes of their type for as long as they live and work.']]);
        o.hints = ['What is the same in every cell of one person: DNA, RNA or protein?', t === 'dna' ? 'You test for the gene, not for what is made from it.' : 'You test for what is made from the gene. Which cell uses it?']; o.solution = [t === 'dna' ? 'Both nuclei hold the same DNA, so the gene is in both.' : 'Both nuclei hold the gene, but only the ' + g.n + ' has the factors that turn it on.', t === 'dna' ? 'A test for mRNA or protein would tell the two cells apart.' : 'So ' + (t === 'rna' ? 'its mRNA' : 'its protein') + ' tells the two cells apart. A test of the DNA would not.']; }
      else if(id === 'why'){ o.practice = '1'; o.text = cap(an(A.n)) + ' makes ' + A.p + '. ' + cap(an(B.n)) + ' of the same person makes ' + B.p + ' instead. Which sentence gives the reason?'; o.todo = 'Choose the reason.';
        c = choose(r, 'They hold different sets of transcription factors', M.shuffle(r, [['Each has only the genes for its own proteins', 'Both have all the genes. Each uses its own share of them.'], ['The ' + B.n + ' lost the ' + A.p + ' gene as it developed', 'Genes are turned off, not thrown out.'], ['Mutations made their genes different', 'A mutation here or there does not make a cell type. The two have practically the same DNA.'], ['The ' + A.n + ' has more genes than the ' + B.n, 'Both have the same genes, about 20,000 kinds.'], ['Their ribosomes read the genetic code differently', 'The code is the same in both. What differs is which mRNAs reach the ribosomes.']]));
        o.hints = ['What is the same in the two cells, and what is not?', 'Something decides which genes run. Is it DNA or protein?']; o.solution = ['Both cells have the same genes.', 'Each has its own transcription factors, and these decide which genes run.']; }
      else { o.practice = '3'; o.level = 'analyze'; o.diff = 3; o.todo = 'Think of the experiments with frogs and sheep.'; var hr = r.int(2, 40); o.text = 'The nucleus of ' + an(A.n) + ' is put into an egg cell whose own nucleus was taken out ' + hr + ' minutes earlier. The egg starts to divide. Can one of the new cells become ' + an(B.n) + '?';
        c = choose(r, 'Yes: the nucleus still has the genes for it', [['No: the ' + A.n + ' has lost the genes for ' + B.p, 'It turned them off. Dolly the sheep came from the nucleus of an udder cell, so nothing was lost.'], ['No: the nucleus can only make more of its own kind', 'In the egg it meets other factors, and these can switch its genes anew.'], ['Yes: the egg brings the genes for ' + B.p, 'The nucleus of the egg was taken out. The genes come from the ' + A.n + '.']]);
        o.hints = ['Did the ' + A.n + ' lose genes when it got its type?', 'The cytoplasm of an egg is full of proteins. What can they do to the genes?']; o.solution = ['The nucleus has every gene, also the one for ' + B.p + '.', 'Factors in the egg set the genes back to the start. It works only now and then, but it works.']; }
      return base('same', mix(o, c));
    },

    cut: function(r){
      var N = r.int(3, 4), T = some(r, TISSUES, N), id = r.pick(['one', 'one', 'two', 'gene', 'fix', 'which']), an0 = r.pick(ANIMALS), g = r.pick(['D', 'E', 'K', 'N', 'S', 'V']), o = { id: id, practice: '3', level: 'analyze', diff: 3, view: 'strip', T: T, g: g, todo: 'Each switch works only in the part it is named for.' }, c, cutT, left;
      var head = 'In ' + an(an0) + ', gene ' + g + ' has ' + NUM[N] + ' switches, for ' + and(T) + '. '; function tis(a){ return a.length ? cap(and(a)) : 'Nowhere'; }
      if(id === 'one' || id === 'two'){ cutT = some(r, T, id === 'one' ? 1 : 2); left = T.filter(function(t){ return !has(cutT, t); }); o.cuts = cutT; o.text = head + 'You cut the ' + and(cutT) + ' switch' + (cutT.length > 1 ? 'es' : '') + ' out of a fertilized egg, on both chromosomes. Where will the grown animal still make protein ' + g + '?';
        c = choose(r, tis(left), M.shuffle(r, [[tis(T), 'Without its switch the gene stays silent in the ' + cutT[0] + '.'], [tis(cutT), 'That is where the protein is lost. Elsewhere other switches work.'], ['Nowhere', 'The gene itself is whole, and the other switches still turn it on.'], [tis(left.slice(0, -1)), 'The ' + left[left.length - 1] + ' has its own switch, and that one is still there.']].filter(function(b){ return b[0] !== 'Nowhere' || left.length; })));
        o.hints = ['Every cell of the animal lacks the piece. In which part was it used?', 'Go through the parts one by one: is the switch for it still there?']; o.solution = ['The cut is in every cell, but it matters only where that switch was used: ' + and(cutT) + '.', 'In ' + and(left) + ' the gene still has a switch that works.']; }
      else if(id === 'gene'){ var pr = r() < 0.5; o.cuts = [pr ? 'promoter' : 'gene']; o.text = head + 'You cut out ' + (pr ? 'the promoter, the place where RNA polymerase starts,' : 'the part that codes for the protein') + ' on both chromosomes of a fertilized egg. The switches are whole. Where will the grown animal still make protein ' + g + '?';
        c = choose(r, 'Nowhere', [[tis(T), 'The switches are there, but ' + (pr ? 'polymerase has no place to start.' : 'there is nothing left to read.')], [tis(T.slice(0, 1)), 'All the switches act on the same gene. Without ' + (pr ? 'its start' : 'it') + ' none of them helps.'], [tis(T.slice(1)), 'All the switches act on the same gene. Without ' + (pr ? 'its start' : 'it') + ' none of them helps.']]);
        o.hints = ['What do all the switches need in order to do anything?', pr ? 'Polymerase starts at the promoter, in every part of the body.' : 'The switches only say when to read. What is read is gone.']; o.solution = [pr ? 'Every part of the body uses the same promoter.' : 'Every part of the body uses the same coding part.', 'Without it, no switch can bring about the protein.']; }
      else if(id === 'fix'){ var t = r.pick(T), al = T.filter(function(x){ return x !== t; }); o.cuts = [t]; o.hideCut = true; o.text = head + 'One ' + an0 + ' makes the protein everywhere but in the ' + t + '. The coding part is normal. What is the best guess?';
        c = choose(r, 'The ' + t + ' switch is broken', M.shuffle(r, [['The promoter is missing', 'Every part uses the same promoter. Without it the protein would be missing everywhere.'], ['Its ' + t + ' cells have lost the gene', 'Cells do not throw out genes as they take on their type.'], ['The ' + al[0] + ' switch is broken', 'Then the protein would be missing in the ' + al[0] + ', and there it is made.'], ['The protein has a wrong amino acid', 'That would be a change in the coding part, and it is normal.']]));
        o.hints = ['Only one part is affected. Which piece of DNA is used in that part alone?', 'The promoter and the coding part serve every tissue.']; o.solution = ['The protein is made in other parts, so the gene and its promoter work.', 'Only the piece used in the ' + t + ' alone can explain it: its switch.']; }
      else { var X2 = r.pick(T); o.cuts = [X2]; o.hideCut = true; o.text = head + 'A lab wants to study life without protein ' + g + ' in the ' + X2 + ', while the ' + and(T.filter(function(x){ return x !== X2; })) + ' stay normal. What should it cut out?';
        c = choose(r, 'The ' + X2 + ' switch', M.shuffle(r, [['The coding part', 'Then the protein is missing in all ' + NUM[N] + ' parts.'], ['The promoter', 'All ' + NUM[N] + ' parts use the same promoter.'], ['Every switch but the one for ' + X2, 'That does the opposite: the protein would be left in the ' + X2 + ' only.'], ['The genes for general transcription factors', 'Nearly every gene needs those. No cell could live without them.']]));
        o.hints = ['Which piece is used in the ' + X2 + ' and nowhere else?', 'Cutting the coding part hits every tissue.']; o.solution = ['The ' + X2 + ' switch is used only in the ' + X2 + '.', 'Without it the gene is silent there and works as before in the rest.']; }
      return base('cut', mix(o, c));
    },

    read: function(r){
      var id = r.pick(['map', 'map', 'pair', 'pair']), o = { id: id, practice: '5', level: 'analyze', diff: 4, view: 'table' }, c;
      function near(v, s){ return Math.max(0, Math.round(v + (r() - 0.5) * 2 * s)); }
      if(id === 'map'){
        var L = ['A', 'B', 'C', 'D', 'E'].slice(0, r.int(4, 5)), T = some(r, TISSUES, 2), pos = some(r, L, 2), off = L.filter(function(x){ return !has(pos, x); }), ask = r.pick([0, 1]), g = r.pick(['D', 'E', 'K', 'N', 'S', 'V']); o.todo = 'The table gives mRNA in % of the whole DNA. Each row lacks one piece.'; o.pos = pos; o.T = T; o.ask = ask;
        o.table = { head: ['DNA', cap(T[0]), cap(T[1])], rows: [['whole', '100', '100']].concat(L.map(function(x){ return ['without ' + x, String(x === pos[0] ? near(6, 5) : near(97, 6)), String(x === pos[1] ? near(6, 5) : near(97, 6))]; })) };
        o.text = 'Pieces ' + and(L) + ' lie in front of gene ' + g + '. A lab cuts them out one at a time and measures its mRNA in ' + and(T) + '. Which piece holds the ' + T[ask] + ' switch?';
        c = choose(r, 'Piece ' + pos[ask], [['Piece ' + pos[1 - ask], 'Without it the ' + T[1 - ask] + ' loses its mRNA. The ' + T[ask] + ' does not.'], ['Piece ' + off[0], 'Without it both numbers stay near 100, so it is not needed in either.'], ['Pieces ' + and(pos.slice().sort()) + ' together', 'Each loss touches one tissue only. The ' + T[ask] + ' needs just one of them.']]);
        o.hints = ['Read down the column for ' + T[ask] + '.', 'In which row does it fall far below 100?']; o.solution = ['In the ' + T[ask] + ' column only the row without ' + pos[ask] + ' falls, to ' + o.table.rows[1 + L.indexOf(pos[ask])][1 + ask] + '%.', 'So this piece is needed there: it holds the switch.'];
      } else {
        var F = r.pick([['a', 'b'], ['c', 'd'], ['e', 'f'], ['k', 'm'], ['p', 'q'], ['s', 't']]), way = r.pick(['both', 'both', 'either', 'block', 'onlyA']), hi = r.int(40, 95), t0 = r.pick(['skin', 'kidney', 'gut', 'bone']), v = { both: [1, near(5, 2) + 1, near(6, 3) + 1, hi], either: [1, hi - r.int(1, 6), hi - r.int(1, 6), hi], block: [1, hi, 1 + r.int(0, 1), near(4, 2) + 1], onlyA: [1, hi, 1 + r.int(0, 1), hi - r.int(0, 4)] }[way]; o.way = way; o.F = F; o.todo = 'The table gives mRNA of the gene, in units.';
        o.table = { head: ['Factors added', 'mRNA'], rows: [['none', String(v[0])], [F[0] + ' only', String(v[1])], [F[1] + ' only', String(v[2])], [F[0] + ' and ' + F[1], String(v[3])]] };
        o.text = 'A lab puts factor ' + F[0] + ', factor ' + F[1] + ' or both into ' + t0 + ' cells that have neither, and measures the mRNA of one gene. What do the numbers say?';
        var S = { both: ['The gene runs strongly only with both factors', 'Then each factor alone would give little, and the two together a lot.'], either: ['Either factor is enough on its own', 'Then each factor alone would give nearly as much as both.'], block: ['Factor ' + F[0] + ' turns the gene on, and ' + F[1] + ' blocks it', 'Then adding ' + F[1] + ' to ' + F[0] + ' would bring the mRNA down.'], onlyA: ['Factor ' + F[0] + ' turns the gene on, and ' + F[1] + ' does nothing here', 'Then ' + F[0] + ' alone and both together would give the same, and ' + F[1] + ' alone nothing.'], zz: ['Neither factor acts on this gene', 'Then all four numbers would be alike.'] };
        c = choose(r, S[way][0], M.shuffle(r, Object.keys(S).filter(function(k){ return k !== way; }).map(function(k){ return S[k]; }))); o.hints = ['Compare each factor alone with the two together.', F[0] + ' alone gives ' + v[1] + ', ' + F[1] + ' alone ' + v[2] + ', both ' + v[3] + '.']; o.solution = [cap(F[0]) + ' alone: ' + v[1] + '. ' + cap(F[1]) + ' alone: ' + v[2] + '. Both: ' + v[3] + '. Neither: ' + v[0] + '.', { both: 'Each alone gives a trickle. Together they give far more than the sum: the gene needs the pair.', either: 'Each alone does nearly as much as both, so one is enough.', block: 'With ' + F[1] + ' in the cell, ' + F[0] + ' can no longer turn the gene on. So ' + F[1] + ' is a repressor here.', onlyA: 'Adding ' + F[1] + ' changes nothing. Only ' + F[0] + ' matters for this gene.' }[way]]; o.vals = v;
      }
      return base('read', mix(o, c));
    },

    /* the student taps factors in or out. The picture keeps the genes still until Check */
    set: function(r){
      var want, st, o = { view: 'nuc', practice: '6', level: 'analyze', diff: 3, todo: 'Tap factors in or out of the nucleus, then press Check.', tray: true }; do { want = SPECIAL.map(function(){ return r.pick([0, 0, 0, 1, 2, 2]); }); st = some(r, TFS, r.int(1, 5)); } while(want.indexOf(2) < 0 || want.filter(function(v){ return v; }).length > 3 || okSet(want, st));
      var f = SPECIAL.filter(function(g, k){ return want[k] === 2; }), l = SPECIAL.filter(function(g, k){ return want[k] === 1; }), z = SPECIAL.filter(function(g, k){ return !want[k]; }), nm = function(a, w){ return and(a.map(function(g){ return g.name; })).replace(/ and (?=[^,]*$)/, ' ' + (w || 'and') + ' '); };
      o.genes = SPECIAL.map(function(g){ return { n: g.name, tf: g.tf }; }); o.want = want; o.set = st; o.start = st.slice().sort(); o.way = []; SPECIAL.forEach(function(g, k){ if(want[k]) o.way.push(g.tf[0]); if(want[k] === 2) o.way.push(g.tf[1]); });
      o.text = (f.length === 1 && !l.length ? 'Turn this cell into ' + an(f[0].cname) + ': ' : 'Set up a cell with ') + 'a lot of ' + nm(f) + (l.length ? ', only a trickle of ' + nm(l) : '') + (z.length ? ', and no ' + nm(z, 'or') : '') + '.';
      o.key = 'set'; o.hints = ['A lot needs both factors of a gene, a trickle needs one, and none needs both gone.', cap(f[0].name) + ' needs ' + and(f[0].tf) + '. Now look at what else is in the nucleus.']; o.solution = ['One way: ' + and(o.way) + '.', 'The genes were there all along. You changed only which proteins sit on their switches.']; return base('set', o);
    }
  };
  function okSet(want, set){ return SPECIAL.every(function(g, k){ return level(g, set) === want[k]; }); }
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function check(p, a){
    if(p.type === 'set'){ if(okSet(p.want, a)) return { ok: true, why: [] }; var k = 0; while(level(SPECIAL[k], a) === p.want[k]) k++; var g = SPECIAL[k], n = level(g, a), W3 = ['none', 'only a trickle', 'a lot']; return { ok: false, why: ['Of ' + g.name + ' this cell makes ' + W3[n] + '. You want ' + W3[p.want[k]] + '. ' + (n > p.want[k] ? 'Which of its factors should go?' : 'Which of its factors is missing?')] }; }
    if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] };
  }
  M.register('cellIdentityLab', { GENES: GENES, SPECIAL: SPECIAL, TFS: TFS, PRESETS: PRESETS, KINDS: KINDS, USERS: USERS, TISSUES: TISSUES, level: level, cell: cell, line: line, going: going, made: made, line2: line2, okSet: okSet, TYPES: TYPES, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
