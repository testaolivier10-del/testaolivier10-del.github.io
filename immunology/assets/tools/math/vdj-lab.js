/* V(D)J Lab model: ImmMath.vdjLab (docs/tools-v2-vdj-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no
   DOM: the page, the validator (scripts/lib/immunology-tool-checks/vdj-lab.mjs) and the test all run this code.

   One idea: choice makes thousands, the ragged seam makes the rest, and two joints in three are unreadable.

   A locus drawn along a chromosome: V segments, D segments (heavy chain only), J segments, then the constant
   exons. Beside every segment is a recombination signal: a block of 7, a spacer of 12 or 23 base pairs, a block
   of 9. RAG holds one 12 and one 23 and nothing else, which is the 12/23 rule, and it is why a heavy chain
   always takes a D and a kappa chain does not.

     the joint     the DNA between the two signals loops out and leaves as a circle with the signal joint on it.
                   The coding ends are hairpins. Artemis opens each one a little off center, so the end gains a
                   palindrome of its own last bases: these are the P nucleotides. A trimmed end shows none,
                   because the palindrome was at the tip that was removed. TdT then adds bases at random, the N
                   nucleotides, and ligase seals the coding joint.
     the frame     the seam is the only part no inherited segment spells out, and the number of bases in it is
                   random. Only a remainder of zero keeps J in frame. About one joint in three can be read
                   through, and stop codons spoil some more, so one in three is an upper limit.

   Where the numbers come from (each one is on the tool's "?" sheet with its source): the signals and their
   spacers, the 12/23 rule and the table of which signal sits where, the four steps of the joint, P and N
   nucleotides and what trimming does to P, the one in three and the 5/9 of two tries, the IMGT segment counts
   (heavy 38 to 46 V, 23 D, 6 J; kappa 34 to 38 V and 5 J; lambda 29 to 33 V and 4 or 5 J), TdT adding up to
   about 20 bases, and reading a TREC ratio as 2^n: the course notes, V(D)J gene segments, RAG and V(D)J
   recombination, and Receptor diversity.
   Chosen for this tool, not measured: the segment sequences, which are representative and are not copied from any
   database, and the small kit drawn on screen (a real locus has tens of V segments). Each segment here is written
   so that an untrimmed joint with no added bases is in frame, which makes the remainder the only thing that
   decides it. All of that is named on "?".

     LOCI, locus(id), join(o) -> { ok, why, seam, parts, extra, inFrame, circle, ... }
     combos(kit), tries(n), trecDivisions(ratio), pOf(end, side)
     TYPES, generate(rng, type), grade(p, answer)                                                              */
(function(G){
  'use strict';
  var M = G.ImmMath;
  if(!M) return;

  var P = {
    PLEN: 2,          // how many bases a P nucleotide run holds here (Artemis opens the hairpin off center)
    NMAX: 10,         // how many bases TdT may add in this tool (the notes say up to about 20 in life)
    TRIMMAX: 3,
    REAL: { heavy: { V: '38 to 46', D: '23', J: '6' }, kappa: { V: '34 to 38', J: '5' }, lambda: { V: '29 to 33', J: '4 or 5' } }
  };
  /* The segments drawn on screen. Sequences are representative, written for this tool.
     rss: the spacer beside the segment, 12 or 23. V and J of the heavy chain carry 23 and D carries 12 on both
     sides, so the only legal route from V to J runs through D. Kappa carries 12 at V and 23 at J. */
  var LOCI = {
    heavy: {
      id: 'heavy', label: 'Heavy chain', chrom: '14', hasD: true,
      V: [{ n: 'V1', seq: 'TGTGCGAGA', rss: 23 }, { n: 'V2', seq: 'TGTGCAAGG', rss: 23 },
        { n: 'V3', seq: 'TGTACGAGA', rss: 23 }, { n: 'V4', seq: 'TGTGCGAAA', rss: 23 }],
      D: [{ n: 'D1', seq: 'GGTATAACT', rss: 12 }, { n: 'D2', seq: 'GTATTACGG', rss: 12 }, { n: 'D3', seq: 'AGGATATTG', rss: 12 }],
      J: [{ n: 'J1', seq: 'TGGGGCCAAGGA', rss: 23 }, { n: 'J2', seq: 'TACTTTGACTAC', rss: 23 },
        { n: 'J3', seq: 'TGGTTCGACCCC', rss: 23 }, { n: 'J4', seq: 'TACTGGGGCCAA', rss: 23 }]
    },
    kappa: {
      id: 'kappa', label: 'Kappa light chain', chrom: '2', hasD: false,
      V: [{ n: 'V1', seq: 'TGTCAGCAG', rss: 12 }, { n: 'V2', seq: 'TGTCAACAG', rss: 12 },
        { n: 'V3', seq: 'TGTCAGCAA', rss: 12 }, { n: 'V4', seq: 'TGTCTACAG', rss: 12 }],
      J: [{ n: 'J1', seq: 'TGGACGTTCGGC', rss: 23 }, { n: 'J2', seq: 'CTCACTTTCGGC', rss: 23 },
        { n: 'J3', seq: 'TGGACGTTTGGC', rss: 23 }, { n: 'J4', seq: 'TTCGGCCAAGGG', rss: 23 }]
    }
  };
  function locus(id){ return LOCI[id] || LOCI.heavy; }
  function segOf(L, kind, name){ return (L[kind] || []).filter(function(s){ return s.n === name; })[0]; }

  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  var COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
  function revComp(s){ return s.split('').reverse().map(function(c){ return COMP[c] || c; }).join(''); }
  /* the P nucleotides an untrimmed end gains: the mirror image of its own last bases */
  function pOf(seq, side, trim, k){
    if(trim > 0) return '';                       // a trimmed end shows no P: the palindrome was at the tip
    k = k || P.PLEN;
    return side === 'left' ? revComp(seq.slice(-k)) : revComp(seq.slice(0, k));
  }
  function trimSeq(seq, side, trim){ return trim <= 0 ? seq : side === 'left' ? seq.slice(0, Math.max(0, seq.length - trim)) : seq.slice(Math.min(trim, seq.length)); }
  function nBases(r, n){ var o = '', i, a = 'ACGT'; for(i = 0; i < n; i++) o += a.charAt(r.int(0, 3)); return o; }

  /* is this pair legal? RAG holds one signal of each length and nothing else */
  function legal(a, b){ return !!a && !!b && a.rss !== b.rss; }

  /* Build one joint from two units. a and b are { n, seq, rss } and may be units the page has already merged,
     which carry rightSeq and leftSeq: the ends they still have. */
  function joinOn(a, b, o){
    o = o || {};
    var out = { left: a && a.n, right: b && b.n, ok: false, why: '', a: a, b: b };
    if(!a || !b){ out.why = 'no such segment'; return out; }
    if(!legal(a, b)){
      out.why = 'both signals have a spacer of ' + a.rss + ' base pairs. RAG holds one 12 and one 23, so it will not hold this pair';
      return out;
    }
    var trimL = clamp(o.trimL || 0, 0, P.TRIMMAX), trimR = clamp(o.trimR || 0, 0, P.TRIMMAX);
    var nAdd = clamp(o.n == null ? 0 : o.n, 0, P.NMAX);
    var r = M.rng(o.seed == null ? 1 : o.seed);
    var aSeq = a.rightSeq || a.seq, bSeq = b.leftSeq || b.seq;
    var leftKept = trimSeq(aSeq, 'left', trimL), rightKept = trimSeq(bSeq, 'right', trimR);
    var pL = pOf(aSeq, 'left', trimL), pR = pOf(bSeq, 'right', trimR), n = nBases(r, nAdd);
    out.ok = true;
    out.pL = pL; out.pR = pR; out.n = n; out.trimL = trimL; out.trimR = trimR;
    out.leftKept = leftKept; out.rightKept = rightKept;
    out.parts = [
      { t: 'seg', who: a.n, s: leftKept }, { t: 'p', who: a.n, s: pL }, { t: 'n', who: '', s: n },
      { t: 'p', who: b.n, s: pR }, { t: 'seg', who: b.n, s: rightKept }
    ].filter(function(q){ return q.s.length; });
    out.seam = pL + n + pR;
    out.extra = out.seam.length;
    out.lost = trimL + trimR;
    out.shift = ((out.extra - out.lost) % 3 + 3) % 3;
    out.inFrame = out.shift === 0;
    out.seq = out.parts.map(function(q){ return q.s; }).join('');
    out.circle = 'the DNA between them leaves as a circle, with the signal joint on it, joined exactly block of 7 to block of 7';
    return out;
  }

  /* Build one joint. o: { locus, left: name, right: name, trimL, trimR, n, seed } */
  function join(o){
    var L = locus(o.locus);
    var kindOf = function(name){ return name.charAt(0) === 'V' ? 'V' : name.charAt(0) === 'D' ? 'D' : 'J'; };
    var a = segOf(L, kindOf(o.left), o.left), b = segOf(L, kindOf(o.right), o.right);
    var out = { locus: L.id, left: o.left, right: o.right, ok: false, why: '', a: a, b: b };
    if(!a || !b) { out.why = 'no such segment'; return out; }
    if(kindOf(o.left) === kindOf(o.right)){ out.why = 'two segments of the same kind are never joined to each other'; return out; }
    if(!legal(a, b)){
      out.why = 'both signals have a spacer of ' + a.rss + ' base pairs. RAG holds one 12 and one 23, so it will not hold this pair';
      return out;
    }
    var made = joinOn(a, b, o);
    made.locus = L.id;
    return made;
  }

  /* counting */
  function combos(kit){
    // kit: { hv, hd, hj, kv, kj, lv, lj }
    var heavy = (kit.hv || 0) * (kit.hd || 1) * (kit.hj || 0);
    var kappa = (kit.kv || 0) * (kit.kj || 0), lambda = (kit.lv || 0) * (kit.lj || 0);
    var light = kappa + lambda;                     // a light chain is kappa OR lambda, so add
    return { heavy: heavy, kappa: kappa, lambda: lambda, light: light, whole: heavy * light };
  }
  function tries(n){
    // the share of cells with at least one productive joint, if each try works one time in three
    return 1 - Math.pow(2 / 3, n);
  }
  function trecDivisions(ratio){ return Math.log2(ratio); }

  /* ---------------------------------------------------------------- words */
  function num(x, d){ return String(+(+x).toFixed(d == null ? 1 : d)); }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function pc(x){ return num(x * 100, x * 100 % 1 ? 1 : 0) + '%'; }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [
    { value: 'seam', label: 'Name every extra base' },
    { value: 'frame', label: 'Is this joint productive' },
    { value: 'tries', label: 'Two tries on two chromosomes' },
    { value: 'combos', label: 'Count the receptors' },
    { value: 'rule', label: 'Will RAG hold this pair' },
    { value: 'left', label: 'What is left on the chromosome' },
    { value: 'trec', label: 'Divisions from the circles' },
    { value: 'who', label: 'Which enzyme, which joint' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level, hints: [], solution: [] }; }
  function shuffle(r, list){ var a = list.slice(), i, j, z; for(i = a.length - 1; i > 0; i--){ j = r.int(0, i); z = a[i]; a[i] = a[j]; a[j] = z; } return a; }
  // a why is the reason an option is wrong, so the right one never carries one (it would read as its opposite)
  function opts(r, list){ return shuffle(r, list).map(function(o, i){ return { id: 'o' + i, t: o.t, why: o.ok ? '' : o.why, ok: !!o.ok }; }); }
  function pickOk(q){ q.answer = q.options.filter(function(o){ return o.ok; })[0].id; return q; }

  /* a legal pair to build a joint from: kappa joins V to J, the heavy chain joins V to D or D to J */
  function legalPair(r, L){
    if(!L.hasD) return [r.pick(L.V), r.pick(L.J)];
    return r.pick([0, 1]) ? [r.pick(L.V), r.pick(L.D)] : [r.pick(L.D), r.pick(L.J)];
  }

  /* 1. the notes' own seam problem, generated fresh: which extra bases are P and which are N */
  function genSeam(r){
    var q = base('seam', 'receptor-diversity', '4', 'analyze');
    var L = locus(r.pick(['heavy', 'kappa'])), pair = legalPair(r, L), a = pair[0], b = pair[1];
    var trimL = r.pick([0, 0, 0, 1, 2]), trimR = r.pick([0, 0, 0, 1, 2]);
    var nAdd = r.int(1, 4), seed = r.int(1000, 9999);
    var j = join({ locus: L.id, left: a.n, right: b.n, trimL: trimL, trimR: trimR, n: nAdd, seed: seed });
    // ask for the number of N nucleotides, which can only be found by taking the P runs off the extra bases
    q.j = { locus: L.id, left: a.n, right: b.n, trimL: trimL, trimR: trimR, n: nAdd, seed: seed };
    q.left = j.parts.filter(function(x){ return x.t === 'seg' && x.who === a.n; })[0].s;
    q.right = j.parts.filter(function(x){ return x.t === 'seg' && x.who === b.n; })[0].s;
    q.seam = j.seam; q.pL = j.pL; q.pR = j.pR; q.nSeq = j.n;
    q.key = j.n.length; q.unit = 'N nucleotides'; q.tol = 0.001;
    q.text = 'A ' + (L.id === 'heavy' ? 'heavy' : 'kappa') + ' chain joint between ' + a.n + ' and ' + b.n + ' reads <b>' + q.left + '</b> from ' + a.n +
      ', then <b>' + (j.seam || 'nothing') + '</b>, then <b>' + q.right + '</b> from ' + b.n + '. ' +
      (trimL ? a.n + ' was trimmed by ' + trimL + ' base' + (trimL > 1 ? 's' : '') + '. ' : '') +
      (trimR ? b.n + ' was trimmed by ' + trimR + ' base' + (trimR > 1 ? 's' : '') + '. ' : '') +
      'How many of the extra bases were added by TdT?';
    q.todo = 'Type how many N nucleotides there are.';
    q.hints = ['A P nucleotide is the mirror image of the end beside it: read that end backwards and swap each base for its partner.',
      'A trimmed end has no P nucleotides at all, because the palindrome was at the tip that was taken off. Everything left over is N.'];
    q.solution = [
      '<b>Next to ' + a.n + ':</b> ' + (j.pL ? 'the end reads ' + q.left.slice(-2) + ', and its mirror image is ' + j.pL + '. The first ' + j.pL.length + ' extra bases are P nucleotides.' :
        a.n + ' was trimmed, so there are no P nucleotides on that side.'),
      '<b>Next to ' + b.n + ':</b> ' + (j.pR ? 'the segment starts ' + q.right.slice(0, 2) + ', and its mirror image is ' + j.pR + '. The last ' + j.pR.length + ' extra bases are P nucleotides.' :
        b.n + ' was trimmed, so there are no P nucleotides on that side.'),
      '<b>What is left:</b> ' + (j.seam.length ? j.seam.length + ' extra bases in all, minus ' + (j.pL.length + j.pR.length) + ' that are P, leaves <b>' + j.n.length + '</b> that TdT added.' :
        'no extra bases at all, so none of them came from TdT.') + ' P can be predicted from the segment beside it. N cannot.'];
    return q;
  }

  /* 2. productive or not */
  function genFrame(r){
    var q = base('frame', 'receptor-diversity', '5', 'analyze');
    var L = locus(r.pick(['heavy', 'kappa'])), pair = legalPair(r, L), a = pair[0], b = pair[1];
    var trimL = r.pick([0, 1, 2]), trimR = r.pick([0, 1, 2]), nAdd = r.int(0, 6), seed = r.int(1000, 9999);
    var j = join({ locus: L.id, left: a.n, right: b.n, trimL: trimL, trimR: trimR, n: nAdd, seed: seed });
    q.j = { locus: L.id, left: a.n, right: b.n, trimL: trimL, trimR: trimR, n: nAdd, seed: seed };
    q.extra = j.extra; q.lost = j.lost; q.shift = j.shift; q.inFrame = j.inFrame;
    q.text = 'At this joint ' + (j.extra ? j.extra + ' base' + (j.extra > 1 ? 's were' : ' was') + ' added' : 'nothing was added') +
      ' and ' + (j.lost ? j.lost + ' base' + (j.lost > 1 ? 's were' : ' was') + ' trimmed away' : 'nothing was trimmed away') +
      '. Every segment in this locus is written so that an untouched joint reads through. Can this one be read through to the end of the gene?';
    q.todo = 'Choose whether the joint is productive.';
    q.options = opts(r, [
      { t: 'Yes: the bases gained and lost come to a multiple of three, so J stays in frame', ok: j.inFrame,
        why: 'Count again: ' + j.extra + ' added minus ' + j.lost + ' trimmed leaves ' + j.shift + ' over when divided by three, so the frame is shifted.' },
      { t: 'No: the count is one base off a multiple of three, so everything after it is read wrongly', ok: !j.inFrame && j.shift === 1,
        why: j.shift === 2 ? 'The count is off, but by two, not one.' : 'The count comes to a multiple of three, so the frame holds.' },
      { t: 'No: the count is two bases off a multiple of three, so everything after it is read wrongly', ok: !j.inFrame && j.shift === 2,
        why: j.shift === 1 ? 'The count is off, but by one, not two.' : 'The count comes to a multiple of three, so the frame holds.' },
      { t: 'It cannot be told without knowing which V and J were used', ok: false,
        why: 'Here it can: every segment in this locus reads through when nothing is added or trimmed, so only the seam decides it.' }
    ]);
    q.hints = ['Bases come in threes. Count what the seam gained and what the trimming took away.',
      (j.extra || 0) + ' added minus ' + (j.lost || 0) + ' trimmed = ' + (j.extra - j.lost) + '. What is left over when you divide that by three?'];
    q.solution = ['<b>Gained:</b> ' + j.extra + ' base' + (j.extra === 1 ? '' : 's') + ' in the seam (P and N together).',
      '<b>Lost:</b> ' + j.lost + ' base' + (j.lost === 1 ? '' : 's') + ' trimmed off the ends.',
      '<b>Left over:</b> ' + (j.extra - j.lost) + ' divided by 3 leaves ' + j.shift + '. ' +
        (j.inFrame ? 'A remainder of zero keeps J in frame, so this joint is productive. About one joint in three comes out this way, and stop codons spoil some more.' :
          'Only a remainder of zero keeps J in frame, so this joint is not productive, and the cell must try the other chromosome.')];
    return pickOk(q);
  }

  /* 3. two tries on two chromosomes */
  function genTries(r){
    var q = base('tries', 'receptor-diversity', '4', 'apply');
    var n = r.pick([1, 2, 2, 2, 3]), ask = r.pick(['share', 'fail', 'count', 'count']);
    var cells = r.int(3, 40) * 90;
    q.n = n; q.ask = ask; q.cells = cells;
    var good = tries(n), bad = 1 - good;
    q.key = ask === 'count' ? Math.round(cells * good) : (ask === 'share' ? good : bad) * 100;
    q.unit = ask === 'count' ? 'cells' : '%'; q.tol = 0.02;
    q.text = 'A developing cell can try its locus on one chromosome and, if that fails, on the other. Count a joint as good if it is in frame, which happens one time in three. ' +
      (ask === 'count' ? 'Of ' + com(cells) + ' developing cells, how many end up with a good joint after ' + (n === 1 ? 'one try' : n + ' tries') + '?' :
        n === 1 ? (ask === 'fail' ? 'What share of cells fails on a single try?' : 'What share of cells gets a good joint on a single try?') :
        'With ' + n + ' tries, what share of cells ' + (ask === 'share' ? 'ends up with a good joint' : 'fails every time') + '?');
    q.todo = ask === 'count' ? 'Type how many cells.' : 'Type the share, as a percent.';
    q.hints = ['One try works one time in three, so it fails two times in three.',
      n === 1 ? (ask === 'fail' ? 'One try fails two times in three.' : 'One try is just 1/3.') : 'Every try must fail for the cell to fail: (2/3)' + (n > 1 ? ' multiplied by itself ' + n + ' times' : '') + '.'];
    q.solution = ['<b>Count the failures:</b> a try fails 2 times in 3, so ' + n + ' tr' + (n === 1 ? 'y fails' : 'ies all fail') +
      ' (2/3)' + (n > 1 ? '^' + n : '') + ' = ' + num(Math.pow(2 / 3, n) * 100, 1) + '% of the time.',
      '<b>So a good joint comes:</b> ' + num(good * 100, 1) + '% of the time.' + (n === 2 ? ' That is the notes\u2019 5/9: 1/3 on the first try, plus 2/3 x 1/3 = 2/9 on the second.' : ''),
      '<b>Read it:</b> ' + (ask === 'count' ? com(Math.round(cells * good)) + ' of the ' + com(cells) + ' cells' : (ask === 'share' ? num(good * 100, 1) : num(bad * 100, 1)) + '%') + ' is the answer here. The one in three counts the frame alone; stop codons spoil some more, so it is an upper limit.'];
    return q;
  }

  /* 4. counting receptors from a kit */
  function genCombos(r){
    var q = base('combos', 'vdj-gene-segments', '2', 'apply');
    var kit = { hv: r.int(5, 20), hd: r.int(2, 8), hj: r.int(2, 6), kv: r.int(4, 16), kj: r.int(2, 5), lv: r.int(3, 12), lj: r.int(2, 4) };
    var ask = r.pick(['heavy', 'light', 'whole']);
    var c = combos(kit);
    q.kit = kit; q.ask = ask;
    q.key = ask === 'heavy' ? c.heavy : ask === 'light' ? c.light : c.whole;
    q.unit = ask === 'whole' ? 'antibodies' : 'chains'; q.tol = 0.001;
    q.text = 'An imaginary animal has ' + kit.hv + ' V, ' + kit.hd + ' D and ' + kit.hj + ' J segments for its heavy chain, ' +
      kit.kv + ' V and ' + kit.kj + ' J for kappa, and ' + kit.lv + ' V and ' + kit.lj + ' J for lambda. ' +
      (ask === 'heavy' ? 'How many different heavy chains can it make by choosing segments?' :
        ask === 'light' ? 'How many different light chains can it make?' : 'How many different antibodies can it make by choosing segments?');
    q.todo = 'Type the number of ' + (ask === 'whole' ? 'antibodies' : 'chains') + '.';
    q.hints = ['"And" means multiply, "or" means add.',
      ask === 'light' ? 'A light chain is kappa or lambda, so work the two out and add them.' :
        ask === 'heavy' ? 'A heavy chain takes one V and one D and one J.' : 'Any heavy chain can meet any light chain.'];
    q.solution = ['<b>Heavy chains:</b> ' + kit.hv + ' x ' + kit.hd + ' x ' + kit.hj + ' = ' + com(c.heavy) + '.',
      '<b>Light chains:</b> kappa ' + kit.kv + ' x ' + kit.kj + ' = ' + com(c.kappa) + ', lambda ' + kit.lv + ' x ' + kit.lj + ' = ' + com(c.lambda) +
        '. A light chain is kappa <i>or</i> lambda, so add: ' + com(c.light) + '.',
      '<b>Whole antibodies:</b> ' + com(c.heavy) + ' x ' + com(c.light) + ' = ' + com(c.whole) +
        '. Choosing alone turns ' + (kit.hv + kit.hd + kit.hj + kit.kv + kit.kj + kit.lv + kit.lj) + ' segments into ' + com(c.whole) +
        ' receptors, and the seams multiply that again. In real cells a few pairs fit badly, so this is an upper limit.'];
    return q;
  }

  /* 5. the 12/23 rule */
  function genRule(r){
    var q = base('rule', 'rag-recombination', '5', 'analyze');
    var ask = r.pick(['pair', 'whyD', 'kappa', 'read']);
    var lead = r.pick(['In a developing B cell in the bone marrow, ', 'In a thymocyte, ', 'In a developing lymphocyte, ', '', '']);
    q.ask = ask; q.lead = lead;
    if(ask === 'pair'){
      var a = r.pick([12, 23]), b = r.pick([12, 23]);
      q.a = a; q.b = b;
      var ok = a !== b;
      q.text = lead + (lead ? 'RAG' : 'RAG') + ' has hold of two recombination signals. One has a spacer of ' + a + ' base pairs and the other has a spacer of ' + b +
        ' base pairs. Will it cut?';
      q.todo = 'Choose what RAG does.';
      q.options = opts(r, [
        { t: 'Yes: one signal of each length is exactly what it takes', ok: ok,
          why: 'Both of these have a spacer of ' + a + ' base pairs, and RAG takes one of each length.' },
        { t: 'No: it takes one 12 and one 23, and these are both ' + a, ok: !ok,
          why: 'These are ' + a + ' and ' + b + ', which is one of each, so RAG will hold them.' },
        { t: 'Yes, but only if the two segments are of the same kind', ok: false,
          why: 'Two segments of the same kind are never joined to each other, whatever their signals say.' },
        { t: 'No: RAG cuts only where the spacer sequences match', ok: false,
          why: 'The sequence of the spacer matters little. Its length is what the enzyme feels, because it sets how far apart the two blocks lie.' }
      ]);
      q.hints = ['The rule is one of each, not either one.',
        'One turn of the helix is about 10.5 base pairs, so a 12 spacer puts the two blocks about one turn apart and a 23 about two.'];
      q.solution = ['<b>The rule:</b> RAG holds one signal with a 12 spacer and one with a 23. That is the 12/23 rule.',
        '<b>Here:</b> ' + a + ' and ' + b + ', so ' + (ok ? 'it cuts.' : 'it does not.'),
        '<b>Why it is built that way:</b> the spacer sets how far the block of 7 and the block of 9 lie apart, about one turn of the helix or two. Reading 12/23 as "12 or 23" is the commonest slip here.'];
      return pickOk(q);
    }
    if(ask === 'whyD'){
      q.text = lead + (lead ? 'in' : 'In') + ' the heavy chain locus, V and J both carry a 23 spacer and D carries a 12 on both sides. Why does a heavy chain always take a D segment?';
      q.todo = 'Choose the reason.';
      q.options = opts(r, [
        { t: 'V to J would be 23 with 23, which RAG will not hold, while V to D is 12 with 23 and so is D to J', ok: true },
        { t: 'Because a heavy chain needs a longer variable region than a light chain', ok: false,
          why: 'Length is not what decides it. The signals are.' },
        { t: 'Because D segments carry the parts that bind antigen', ok: false,
          why: 'The seam around D is in the middle of the binding site, but that is not why the D has to be used. The signals are.' },
        { t: 'Because TdT works only at a D segment', ok: false, why: 'TdT adds bases at both joints of a heavy chain.' }
      ]);
      q.hints = ['Write the spacers out: V 23, D 12 on both sides, J 23.',
        'Try V to J first, and see what that pair would be.'];
      q.solution = ['<b>V to J:</b> 23 with 23. Two long spacers: not allowed.',
        '<b>D to J:</b> D has a 12 on its J side, J has a 23. Allowed. <b>V to DJ:</b> D still has its other 12, V has a 23. Allowed.',
        '<b>So:</b> the only legal route from V to J runs through D. Kappa can join V to J directly, because there V carries a 12 and J a 23.'];
      return pickOk(q);
    }
    if(ask === 'kappa'){
      q.text = lead + (lead ? 'a' : 'A') + ' kappa light chain joins V straight to J, with no D segment in between. What makes that legal?';
      q.todo = 'Choose what makes it legal.';
      q.options = opts(r, [
        { t: 'In the kappa locus V carries a 12 spacer and J carries a 23, so the pair is one of each', ok: true },
        { t: 'Light chains have no recombination signals at all', ok: false, why: 'Every V, D and J segment has one. That is how RAG finds them.' },
        { t: 'RAG is not needed for light chains', ok: false, why: 'The same enzyme builds both, and without it neither B cells nor T cells develop.' },
        { t: 'The 12/23 rule applies only to heavy chains', ok: false, why: 'It applies wherever RAG works.' }
      ]);
      q.hints = ['The rule never changes. What changes is which spacer sits beside which segment.',
        'Look up the kappa row: V 12, J 23.'];
      q.solution = ['<b>Kappa:</b> V carries a 12 spacer and J a 23, so V to J is one of each.',
        '<b>Heavy:</b> V 23 and J 23, so V to J is barred and the D has to come in between.',
        '<b>The rule itself:</b> one 12 and one 23, always. Only the table of which signal sits where differs between loci.'];
      return pickOk(q);
    }
    var sp = r.pick([12, 23]);
    q.text = lead + (lead ? 'a' : 'A') + ' recombination signal has a block of 7 bases, a spacer of ' + sp + ' base pairs, and a block of 9. What does the spacer do?';
    q.todo = 'Choose what the spacer does.';
    q.options = opts(r, [
      { t: 'It sets how far the two blocks lie apart, about one turn of the helix for 12 and two for 23', ok: true },
      { t: 'It is read by RAG as a code that names the segment', ok: false, why: 'Its sequence matters little. Its length is what counts.' },
      { t: 'It becomes the seam between the two segments', ok: false, why: 'The seam is built from the coding ends. The signals leave on the circle.' },
      { t: 'It is where TdT adds its bases', ok: false, why: 'TdT works at the coding joint, not at the signal.' }
    ]);
    q.hints = ['One turn of the DNA helix is about 10.5 base pairs.',
      'Think about what RAG has to feel to tell a 12 from a 23.'];
    q.solution = ['<b>The parts:</b> a block of 7 right against the segment, a spacer of 12 or 23, and a block of 9.',
      '<b>What the spacer does:</b> it holds the two blocks about one turn apart (12) or about two turns apart (23), and the enzyme feels that difference.',
      '<b>What it does not do:</b> its own sequence matters little, and it never ends up in the finished gene: the signals leave on the circle.'];
    return pickOk(q);
  }

  /* 6. what is left on the chromosome */
  function genLeft(r){
    var q = base('left', 'vdj-gene-segments', '6', 'analyze');
    var nv = r.int(4, 6), nj = r.int(3, 4);
    var vi = r.int(2, nv - 1), ji = r.int(1, nj - 1);     // the first joint, 1-based: V[vi] to J[ji]
    var ask = r.pick(['second', 'gone']);
    q.nv = nv; q.nj = nj; q.vi = vi; q.ji = ji; q.ask = ask;
    var lead = 'A light chain locus reads ' + Array.apply(null, Array(nv)).map(function(x, i){ return 'V' + (i + 1); }).join(', ') +
      ', then ' + Array.apply(null, Array(nj)).map(function(x, i){ return 'J' + (i + 1); }).join(', ') + ', then C. A cell joins V' + vi + ' to J' + ji + '. ';
    if(ask === 'second'){
      var v2 = vi - 1, j2 = ji + 1;                        // one on each side of the first joint: still possible
      q.v2 = v2; q.j2 = j2;
      q.text = lead + 'Can the same chromosome later join V' + v2 + ' to J' + j2 + '?';
      q.todo = 'Choose the answer.';
      q.options = opts(r, [
        { t: 'Yes: both lie outside the piece that was removed, one on each side of the first joint', ok: true },
        { t: 'No: everything between V1 and C has gone', ok: false, what: '', why: 'Only what lies between the two joined segments is lost. What lies outside them stays.' },
        { t: 'No: a chromosome can only ever make one joint', ok: false, why: 'A second joint is possible as long as both segments are still there, and it removes the first one.' },
        { t: 'Yes, but only if the first joint was out of frame', ok: false, why: 'The DNA does not know whether the first joint could be read. What matters is which segments are still on the chromosome.' }
      ]);
      q.hints = ['Find the piece that is removed: it runs from just after the V that was used to just before the J that was used.',
        'Then ask whether the two segments in the question are inside that piece or outside it.'];
      q.solution = ['<b>What is removed:</b> everything between V' + vi + ' and J' + ji + ', which is V' + (vi + 1) + ' to V' + nv +
        ' and J1 to J' + (ji - 1) + (ji > 1 ? '' : ' (no J in this case)') + '.',
        '<b>What stays:</b> V1 to V' + (vi - 1) + ', the joined V' + vi + 'J' + ji + ', then J' + (ji + 1) + ' to J' + nj + ' and C.',
        '<b>So:</b> V' + v2 + ' and J' + j2 + ' are both still there, on either side of the first joint, so yes, and the second joint removes V' + vi + 'J' + ji + '.'];
      return pickOk(q);
    }
    var vGone = vi + 1;
    q.vGone = vGone;
    q.text = lead + 'Can the same chromosome later join V' + vGone + ' to J' + nj + '?';
    q.todo = 'Choose the answer.';
    q.options = opts(r, [
      { t: 'No: V' + vGone + ' lay between the two joined segments, so it has gone with the circle', ok: true },
      { t: 'Yes: J' + nj + ' is still there, and that is enough', ok: false, why: 'Both partners have to be there. J' + nj + ' is, and V' + vGone + ' is not.' },
      { t: 'Yes: the DNA between the joined segments is only flipped over, never lost', ok: false,
        why: 'That happens where two segments point in opposite ways, as in part of the kappa locus. For most problems, what lies between is lost.' },
      { t: 'No: the constant exon has gone too', ok: false, why: 'C lies outside the joint, so it stays. It is joined to J later, in the RNA, by splicing.' }
    ]);
    q.hints = ['Draw the line from just after V' + vi + ' to just before J' + ji + '. Everything in it leaves on the circle.',
      'Is V' + vGone + ' inside that line?'];
    q.solution = ['<b>What is removed:</b> the piece from just after V' + vi + ' to just before J' + ji + '.',
      '<b>V' + vGone + ':</b> it lies inside that piece, so it left on the circle, and a circle has no way to be copied.',
      '<b>So:</b> no. A second joint is only possible between segments that are both still on the chromosome.'];
    return pickOk(q);
  }

  /* 7. divisions from the circles */
  function genTrec(r){
    var q = base('trec', 'rag-recombination', '4', 'apply');
    var n = r.int(2, 8), ratio = Math.pow(2, n), ask = r.pick(['div', 'div', 'cells', 'per']);
    q.n = n; q.ratio = ratio; q.ask = ask;
    if(ask === 'per'){
      var sample = ratio * r.int(4, 60);   // a whole number of circles
      q.sample = sample; q.key = sample / ratio; q.unit = 'circles'; q.tol = 0.02;
      q.text = 'T cells in a sample have divided ' + n + ' times since their circles were made, and no cell has died. In ' + com(sample) +
        ' of those cells, how many circles are left?';
      q.todo = 'Type how many circles.';
      q.hints = ['After n divisions there are 2 to the power n cells for each circle.',
        'So divide ' + com(sample) + ' by 2^' + n + ' = ' + com(ratio) + '.'];
      q.solution = ['<b>Cells per circle:</b> 2^' + n + ' = ' + com(ratio) + '.',
        '<b>Circles in ' + com(sample) + ' cells:</b> ' + com(sample) + ' / ' + com(ratio) + ' = ' + com(sample / ratio) + '.',
        '<b>Read it:</b> the circle is not copied, so it is diluted by every division while the joined gene is copied every time.'];
      return q;
    }
    if(ask === 'cells'){
      q.key = ratio; q.unit = 'cells'; q.tol = 0.001;
      q.text = 'A founding T cell carries one circle, and the circle is not copied when the cell divides. After ' + n +
        ' divisions, and with no cell dying, how many cells are there for each circle?';
      q.todo = 'Type how many cells there are per circle.';
      q.hints = ['Each division doubles the cells, and leaves the one circle with one daughter.',
        'After n divisions there are 2 to the power n cells for each circle.'];
      q.solution = ['<b>One division:</b> 2 cells for the one circle.',
        '<b>After ' + n + ':</b> 2^' + n + ' = ' + com(ratio) + ' cells for each circle.',
        '<b>Read it:</b> the joined gene is part of a chromosome and is copied every time, while the circle is not, so circles get rarer with every division. Newborn screening counts these circles in a dried blood spot.'];
      return q;
    }
    q.key = n; q.unit = 'divisions'; q.tol = 0.001;
    q.text = 'A sample of T cells has 1 circle for every ' + com(ratio) + ' cells. Each founding cell had one circle, and no cell died. How many divisions have there been?';
    q.todo = 'Type the number of divisions.';
    q.hints = ['Each division doubles the cells but not the circles.', 'Solve 2 to the power n = ' + com(ratio) + '.'];
    q.solution = ['<b>The rule:</b> after n divisions there are 2^n cells for each circle.',
      '<b>Solve:</b> 2^n = ' + com(ratio) + ', so n = ' + n + '.',
      '<b>Read it:</b> hardly any circles means hardly any new T cells, which is what newborn screening for SCID looks for. By the end of 2018 all 50 US states had added the test.'];
    return q;
  }

  /* 8. which enzyme, which joint */
  function genWho(r){
    var q = base('who', 'rag-recombination', '3', 'recall');
    var which = r.pick(['rag', 'tdt', 'artemis', 'joints', 'scid', 'circle', 'seal', 'splice']);
    q.which = which;
    var sets = {
      rag: { text: 'What does RAG do?', todo: 'Choose what RAG does.', list: [
        { t: 'It binds the two signals and makes the breaks', ok: true },
        { t: 'It adds bases at random to the open ends', ok: false, why: 'That is TdT. RAG cuts; it adds nothing.' },
        { t: 'It opens the hairpins at the coding ends', ok: false, why: 'That is Artemis.' },
        { t: 'It seals the two ends together', ok: false, why: 'That is DNA ligase IV and its partners, part of nonhomologous end joining.' }],
        sol: ['<b>RAG:</b> two proteins, RAG1 and RAG2, made only by developing lymphocytes. It binds one 12 signal and one 23, loops the DNA between them out and nicks the strands.',
          '<b>What it leaves:</b> hairpins at the coding ends and blunt ends at the signals.',
          '<b>The trap:</b> RAG is not a repair enzyme. It makes the breaks, and the cell\u2019s ordinary repair pathway mends them.'] },
      tdt: { text: 'What does terminal deoxynucleotidyl transferase (TdT) do at a joint?', todo: 'Choose what TdT does.', list: [
        { t: 'It adds bases at random to the open ends, the N nucleotides', ok: true },
        { t: 'It makes the palindrome at an untrimmed end', ok: false, why: 'That is what opening the hairpin off center does, and those bases are P, not N.' },
        { t: 'It chews bases back off the ends', ok: false, why: 'That is trimming, done by other enzymes.' },
        { t: 'It joins J to C', ok: false, why: 'J and C are joined in the RNA, by splicing, not in the DNA.' }],
        sol: ['<b>TdT:</b> adds bases to an open end without reading any template, often up to about 20 of them. N stands for nontemplated.',
          '<b>Where it matters:</b> the seam codes for CDR3, the loop in the middle of the binding site, so receptors differ most exactly where they touch antigen.',
          '<b>The trap:</b> P can be predicted from the segment beside it. N cannot, and crediting RAG with the added bases is the other common slip.'] },
      artemis: { text: 'A coding end is a closed hairpin. What opens it, and what does that leave behind?', todo: 'Choose what happens.', list: [
        { t: 'Artemis opens it, often off center, so one strand is longer and its extra bases mirror the end: the P nucleotides', ok: true },
        { t: 'RAG opens it, leaving a blunt end every time', ok: false, why: 'RAG makes the hairpin; it does not open it. And an end opened exactly at the tip would leave no P nucleotides.' },
        { t: 'TdT opens it and fills it in', ok: false, why: 'TdT only adds bases to an end that is already open.' },
        { t: 'It is never opened: the hairpin is sealed as it is', ok: false, why: 'Then nothing could be joined. Without Artemis the ends are left unjoined and no B or T cells develop.' }],
        sol: ['<b>Artemis:</b> opens the hairpin, often a little off center.',
          '<b>What that leaves:</b> one strand longer than the other, and its extra bases are the mirror image of the end. An end that reads GA gains TC, so the seam reads GATC, a palindrome. That is what P stands for.',
          '<b>And then:</b> enzymes may trim, TdT may add, and ligase IV seals. A trimmed end shows no P, because the palindrome was at the tip that went.'] },
      joints: { text: 'What is the difference between the coding joint and the signal joint?', todo: 'Choose the difference.', list: [
        { t: 'The coding joint holds the segments, is ragged and is kept; the signal joint holds the two signal blocks, is exact and usually leaves on the circle', ok: true },
        { t: 'The coding joint is exact and the signal joint is ragged', ok: false, why: 'It is the other way round. The raggedness of the coding joint is where junctional diversity comes from.' },
        { t: 'Both are kept in the chromosome', ok: false, why: 'If the two segments point the same way, the DNA between them leaves as a circle, and the signal joint goes with it.' },
        { t: 'The signal joint is what the T cell receptor reads', ok: false, why: 'The receptor is made from the coding joint. The signal joint codes for nothing.' }],
        sol: ['<b>Coding joint:</b> segment to segment, trimmed and added to, kept in the chromosome, and it codes for CDR3.',
          '<b>Signal joint:</b> block of 7 to block of 7, joined exactly, on the circle.',
          '<b>Why the circle matters:</b> it is not copied when the cell divides, so counting circles tells you how many divisions have happened since.'] },
      scid: { text: 'A child inherits two broken copies of the RAG gene. What is found?', todo: 'Choose what is found.', list: [
        { t: 'No B cells and no T cells, because no antigen receptor gene can be built; natural killer cells are still there', ok: true },
        { t: 'No lymphocytes of any kind, natural killer cells included', ok: false, why: 'Natural killer cells do not use rearranged receptors, so they develop.' },
        { t: 'Normal B cells but no T cells', ok: false, why: 'The same enzyme builds both receptors, so both are missing.' },
        { t: 'Cells that are very sensitive to X-rays as well', ok: false, why: 'That is what a broken Artemis or ligase IV gives, because those mend ordinary DNA breaks all over the body. RAG works only in lymphocytes.' }],
        sol: ['<b>No RAG:</b> no breaks, no joints, no antigen receptors, so no B cells and no T cells. This is a form of severe combined immunodeficiency.',
          '<b>Still there:</b> natural killer cells, which do not rearrange a receptor.',
          '<b>Tell it from the others:</b> without Artemis or ligase IV the ends are cut but not joined, and because those proteins mend breaks in every tissue, the patient is also very sensitive to X-rays.'] },
      circle: { text: 'What happens to the DNA that lies between two segments that are joined, when they point the same way?', todo: 'Choose what happens.', list: [
        { t: 'It leaves as a circle, carrying the signal joint, and is not copied when the cell divides', ok: true },
        { t: 'It is flipped over and stays in the chromosome', ok: false, why: 'That happens where the two segments point in opposite ways, as in part of the kappa locus.' },
        { t: 'It is copied into RNA and spliced out', ok: false, why: 'Splicing removes the intron between J and C in the RNA. This is a change in the DNA itself.' },
        { t: 'It stays where it is, and the two segments are read across it', ok: false, why: 'The segments are joined in the DNA, and the change is permanent: both daughters of that cell inherit it.' }],
        sol: ['<b>The circle:</b> it carries the signal joint, joined exactly block of 7 to block of 7.',
          '<b>Why it fades:</b> a circle has no way to be copied, so one daughter gets it and the other does not.',
          '<b>What stays:</b> the joined gene, part of a chromosome, copied every time the cell divides.'] },
      seal: { text: 'Which pathway seals the cut ends of a coding joint?', todo: 'Choose the pathway.', list: [
        { t: 'Nonhomologous end joining, with DNA ligase IV and Ku, the pathway every cell uses when no matching copy is at hand', ok: true },
        { t: 'Crossing over, as in meiosis', ok: false, why: 'That needs long matching sequences and happens in germ cells. This happens in lymphocytes, at short signals.' },
        { t: 'Splicing, as in any other gene', ok: false, why: 'Splicing works on RNA. This is a change in the DNA.' },
        { t: 'RAG itself seals what it cut', ok: false, why: 'RAG makes the breaks. The cell\u2019s own repair pathway mends them.' }],
        sol: ['<b>The pathway:</b> nonhomologous end joining, the one every cell uses to mend a break with no matching copy at hand.',
          '<b>Its parts here:</b> Ku grips the broken ends, Artemis opens the hairpins, DNA ligase IV and its partners seal.',
          '<b>Why it matters:</b> break one of those and the breaks are made but never joined, so no B or T cells develop and ordinary tissues mend their DNA poorly too.'] },
      splice: { text: 'What joins J to the constant region?', todo: 'Choose what joins them.', list: [
        { t: 'Splicing, in the RNA: a stretch of intron still lies between J and C in the DNA', ok: true },
        { t: 'RAG, in the DNA, at a third recombination signal', ok: false, why: 'There is no signal between J and C, and the constant exons are never joined in the DNA at this stage.' },
        { t: 'Ligase IV, right after the coding joint is sealed', ok: false, why: 'Ligase IV seals the coding joint between V, D and J, not J to C.' },
        { t: 'Nothing: J and C are already next to each other', ok: false, why: 'An intron lies between them, and it is removed from the RNA like any other.' }],
        sol: ['<b>In the DNA:</b> V, D and J are joined, permanently. The constant exons stay where they are, with an intron between J and C.',
          '<b>In the RNA:</b> that intron is spliced out, as in any other gene.',
          '<b>The trap:</b> saying that splicing joins V to J. Splicing connects J to C; V, D and J are joined in the DNA.'] }
    };
    var s2 = sets[which];
    q.text = s2.text; q.todo = s2.todo;
    q.options = opts(r, s2.list);
    q.hints = ['Keep the four steps apart: bind and cut, open, trim and add, seal.',
      'Then ask which protein does that step, and what it leaves behind.'];
    q.solution = s2.sol;
    return pickOk(q);
  }

  function generate(r, type){
    if(type === 'frame') return genFrame(r);
    if(type === 'tries') return genTries(r);
    if(type === 'combos') return genCombos(r);
    if(type === 'rule') return genRule(r);
    if(type === 'left') return genLeft(r);
    if(type === 'trec') return genTrec(r);
    if(type === 'who') return genWho(r);
    return genSeam(r);
  }

  function grade(p, a){
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose one answer.'] };
      var o = p.options.filter(function(x){ return x.id === a; })[0];
      return { ok: !!(o && o.ok), why: [o && o.why ? o.why : 'Not that one.'] };
    }
    if(!a || a.v == null || !isFinite(a.v)) return { blank: true, why: ['Type a number.'] };
    var v = a.v, key = p.key, tol = p.tol == null ? 0.02 : p.tol;
    if(Math.abs(key) < 1e-9 ? Math.abs(v) < 1e-9 : Math.abs(v / key - 1) <= tol) return { ok: true, why: [] };
    if(p.type === 'seam'){
      if(v === p.seam.length) return { ok: false, why: ['That is every extra base. Some of them are P nucleotides, which were not added by TdT.'] };
      if(v === p.pL.length + p.pR.length) return { ok: false, why: ['That is the P nucleotides. The question asks for the ones TdT added.'] };
      return { ok: false, why: ['Not yet. Take the P runs off both ends, and what is left is N.'] };
    }
    if(p.type === 'combos'){
      var c = combos(p.kit);
      if(Math.abs(v - c.kappa * c.lambda) < 0.5) return { ok: false, why: ['You multiplied kappa by lambda. A light chain is kappa or lambda, so add them.'] };
      if(Math.abs(v - (c.kappa + c.lambda + c.heavy)) < 0.5) return { ok: false, why: ['Adding the heavy chains in is not right: any heavy chain can meet any light chain, so those multiply.'] };
      return { ok: false, why: ['Not yet. "And" means multiply, "or" means add.'] };
    }
    if(p.type === 'tries'){
      if(Math.abs(v - 100 / 3 * p.n) < 1) return { ok: false, why: ['Shares do not add like that. Count the failures instead: every try has to fail.'] };
      if(Math.abs(v - (100 - p.key)) < 1) return { ok: false, why: ['That is the other side of it. Read the question again: it asks for the ' + (p.ask === 'share' ? 'cells that end up with a good joint' : 'cells that fail every time') + '.'] };
      return { ok: false, why: ['Not yet. A try fails two times in three, and every try must fail for the cell to fail.'] };
    }
    if(p.type === 'trec'){
      if(p.ask === 'div' && Math.abs(v - p.ratio) < 0.5) return { ok: false, why: ['That is the number of cells per circle. The question asks how many divisions made it.'] };
      return { ok: false, why: ['Not yet. After n divisions there are 2 to the power n cells for each circle.'] };
    }
    return { ok: false, why: ['Not yet. Check what the question is counting.'] };
  }

  M.register('vdjLab', { P: P, LOCI: LOCI, locus: locus, segOf: segOf, join: join, joinOn: joinOn, legal: legal, pOf: pOf,
    revComp: revComp, trimSeq: trimSeq, combos: combos, tries: tries, trecDivisions: trecDivisions,
    num: num, com: com, pc: pc, TYPES: TYPES, generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
