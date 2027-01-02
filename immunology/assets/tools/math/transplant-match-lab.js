/* Transplant Match Lab model: ImmMath.transplantMatchLab (docs/tools-v2-transplant-match-lab-brief.md). OWNED BY
   THIS TOOL ONLY. Pure functions, no DOM: the page, the validator
   (scripts/lib/immunology-tool-checks/transplant-match-lab.mjs) and the test all run this code.

   One idea: a match compares genes, a crossmatch looks for antibody, and only the second (with the blood group) can
   stop an operation. Everyone here is invented.

     blood group     a donor's red cell antigens (A, B, both, none) against the antibodies a person without them makes
     crossmatch      the patient's serum on the donor's cells: positive when an antibody fits any donor HLA type and
                     there is enough of it for the test in use. Amounts are 1 (faint), 2 (moderate), 3 (strong); the
                     bead test sees 1, the flow crossmatch 2, the cytotoxic crossmatch 3. The ORDER of the three tests is
                     sourced (course notes; PMC8428642); the three steps are chosen.
     HLA mismatch    a type the donor has and the patient lacks, over HLA-A, -B and -DR: 0 to 6, donor to patient
     cPRA            the share of a pool of donors with at least one unwanted type. The pool is 100 invented people drawn
                     once (seed POOLSEED) from measured allele frequencies, two independent draws a gene:
                     312 European Americans of the San Francisco Bay area, PMC2742900 table 2, column "Elsewhere".

     people, cases:  CASES, person(id)
     compat(d, p), shared(d, p), mism(d, p), cross(d, abs, test), verdict(d, p, test)
     POOL, cpra(types), atLeast(share, n), sibs(k)
     TYPES, generate(rng, type), grade(p, answer)                                                                */
(function(G){
  'use strict';
  var M = G.ImmMath;
  if(!M) return;

  var LOCI = ['A', 'B', 'DR'];
  var GROUPS = ['O', 'A', 'B', 'AB'];
  var TESTS = { cdc: { id: 'cdc', name: 'Cytotoxic crossmatch', short: 'Cytotoxic', need: 3 },
    flow: { id: 'flow', name: 'Flow crossmatch', short: 'Flow', need: 2 },
    bead: { id: 'bead', name: 'Single antigen beads', short: 'Beads', need: 1 } };

  /* allele frequencies per chromosome (PMC2742900, table 2, "Elsewhere": N = 312). "other" is what is left over. */
  var FREQ = {
    A: { 1: 0.172, 2: 0.289, 3: 0.111, 11: 0.069, 23: 0.034, 24: 0.083, 25: 0.022, 26: 0.034, 29: 0.039, 30: 0.030, 31: 0.018, 32: 0.026, 33: 0.018, 68: 0.050 },
    B: { 7: 0.130, 8: 0.096, 13: 0.019, 14: 0.042, 15: 0.074, 18: 0.055, 27: 0.037, 35: 0.093, 37: 0.018, 38: 0.018, 40: 0.067, 44: 0.130, 49: 0.021, 51: 0.058, 52: 0.016, 55: 0.037, 57: 0.027 },
    DR: { 1: 0.104, 3: 0.131, 4: 0.149, 7: 0.117, 8: 0.035, 9: 0.010, 10: 0.013, 11: 0.103, 12: 0.018, 13: 0.141, 14: 0.026, 15: 0.135, 16: 0.019 }
  };
  var POOLSEED = 26, POOLN = 100;

  function hap(a, b, dr){ return { A: 'A' + a, B: 'B' + b, DR: 'DR' + dr }; }
  /* in number order, as a lab reports them: the card never shows which two share a chromosome */
  function typesAt(p, l){ var a = p.haps[0][l], b = p.haps[1][l]; return a === b ? [a] : sortT([a, b]); }
  function types(p){ var o = []; LOCI.forEach(function(l){ o = o.concat(typesAt(p, l)); }); return o; }
  function locusOf(t){ return t.replace(/\d+$/, ''); }
  function sortT(list){ return list.slice().sort(function(a, b){ return LOCI.indexOf(locusOf(a)) - LOCI.indexOf(locusOf(b)) || (+a.replace(/\D/g, '')) - (+b.replace(/\D/g, '')); }); }

  /* ---- the three questions */
  function bloodAnti(g){ return g === 'O' ? ['A', 'B'] : g === 'A' ? ['B'] : g === 'B' ? ['A'] : []; }
  function bloodAg(g){ return g === 'O' ? [] : g === 'AB' ? ['A', 'B'] : [g]; }
  function bloodHit(d, p){ var an = bloodAnti(p); return bloodAg(d).filter(function(x){ return an.indexOf(x) >= 0; }); }
  function compat(d, p){ return bloodHit(d, p).length === 0; }
  function newTypes(d, p){ var has = types(p); return types(d).filter(function(t){ return has.indexOf(t) < 0; }); }
  function mism(d, p){ return newTypes(d, p).length; }
  /* abs: { A2: 3, B44: 2 }. What binds at all, and what this test can see */
  function bound(d, abs){ return types(d).filter(function(t){ return (abs || {})[t] > 0; }); }
  function cross(d, abs, test){
    var need = TESTS[test || 'cdc'].need, b = bound(d, abs), top = 0;
    b.forEach(function(t){ top = Math.max(top, abs[t]); });
    var seen = b.filter(function(t){ return abs[t] >= need; });
    return { positive: seen.length > 0, seen: seen, bound: b, level: top };
  }
  function verdict(d, p, test){
    var hit = bloodHit(d.blood, p.blood), x = cross(d, p.abs, test), n = newTypes(d, p);
    return { blood: hit.length === 0, hit: hit, cross: x, fresh: n, count: n.length,
      stop: hit.length ? 'blood' : x.positive && test !== 'bead' && x.level >= TESTS.cdc.need ? 'cross' : x.positive ? 'warn' : '' };
  }

  /* ---- the people of each case (all invented) */
  var M1 = hap(1, 8, 3), M2 = hap(3, 7, 15), F1 = hap(2, 44, 4), F2 = hap(11, 35, 1);
  var W1 = hap(1, 8, 3), W2 = hap(3, 7, 15), H1 = hap(2, 44, 4), H2 = hap(24, 35, 1);
  function P(id, name, the, who, blood, h1, h2, abs){ return { id: id, name: name, the: the, who: who, blood: blood, haps: [h1, h2], abs: abs || {} }; }
  var CASES = [
    { id: 'family', t: 'A family', short: 'Family',
      patients: [P('pt', 'Patient', 'the patient', 'female-cF', 'O', M1, F1)],
      donors: [P('mo', 'Mother', 'the mother', 'femaleold-cH', 'O', M1, M2), P('fa', 'Father', 'the father', 'adultold-cE', 'A', F1, F2),
        P('si', 'Sister', 'the sister', 'female-cH', 'O', M1, F1), P('br', 'Brother', 'the brother', 'adult-cB', 'O', M2, F2),
        P('fr', 'Friend', 'the friend', 'adult2-cC', 'O', hap(1, 8, 7), hap(24, 57, 7))] },
    { id: 'preg', t: 'After three pregnancies', short: 'Pregnancies',
      patients: [P('pt', 'Patient', 'the patient', 'female2-cG', 'A', W1, W2, { A2: 3, B44: 2 })],
      donors: [P('hu', 'Husband', 'the husband', 'adult2-cJ', 'O', H1, H2), P('da', 'Daughter', 'the daughter', 'female2-cF', 'A', W1, H1),
        P('so', 'Son', 'the son', 'adult2-cC', 'O', W2, H2), P('co', 'Coworker', 'the coworker', 'adult3-cD', 'O', hap(1, 8, 13), hap(29, 44, 7))] },
    { id: 'wrong', t: 'Perfect HLA, wrong blood', short: 'Wrong blood',
      patients: [P('pt', 'Patient', 'the patient', 'adult3-cE', 'O', hap(2, 7, 15), hap(24, 40, 9))],
      donors: [P('si', 'Sister', 'the sister', 'female-cX', 'A', hap(2, 7, 15), hap(24, 40, 9)),
        P('ng', 'Neighbor', 'the neighbor', 'adult-cA', 'O', hap(1, 8, 3), hap(11, 35, 1))] },
    { id: 'faint', t: 'A faint antibody', short: 'Faint antibody', pick: 'co', test: 'cdc', from: 'preg' },
    { id: 'swap', t: 'Two couples swap', short: 'Swap',
      patients: [P('p1', 'Patient 1', 'patient 1', 'adult-cW', 'O', hap(2, 44, 4), hap(3, 7, 15)),
        P('p2', 'Patient 2', 'patient 2', 'female2-cX', 'A', hap(1, 8, 3), hap(11, 35, 1), { A24: 3 })],
      donors: [P('d1', 'Partner of 1', 'the partner of patient 1', 'female-cH', 'A', hap(1, 57, 7), hap(29, 44, 7)),
        P('d2', 'Partner of 2', 'the partner of patient 2', 'adult2-cC', 'O', hap(24, 51, 11), hap(2, 18, 11))] }
  ];
  function caseOf(id){ var c = CASES.filter(function(x){ return x.id === id; })[0] || CASES[0]; if(c.from){ var b = caseOf(c.from); return { id: c.id, t: c.t, short: c.short, patients: b.patients, donors: b.donors, pick: c.pick, test: c.test }; } return c; }

  /* ---- a pool of donors, and how hard the search is */
  function draw(r, l){ var x = r(), f = FREQ[l], k, s = 0; for(k in f){ s += f[k]; if(x < s) return l + k; } return l + 'x'; }
  function pool(seed, n){
    var r = M.rng(seed), out = [], i;
    for(i = 0; i < n; i++) out.push({ id: i, haps: [0, 1].map(function(){ return { A: draw(r, 'A'), B: draw(r, 'B'), DR: draw(r, 'DR') }; }) });
    return out;
  }
  var POOL = pool(POOLSEED, POOLN);
  function blocked(d, list){ var t = types(d); return list.some(function(x){ return t.indexOf(x) >= 0; }); }
  function cpra(list){ return POOL.filter(function(d){ return blocked(d, list); }).length / POOL.length; }
  function carriers(t){ return cpra([t]); }
  /* at least one of n donors free of the unwanted types */
  function atLeast(share, n){ return 1 - Math.pow(share, n); }
  function sibs(k){ return 1 - Math.pow(0.75, k); }

  /* ---------------------------------------------------------------- problems */
  function num(x, d){ return String(+(+x).toFixed(d == null ? 1 : d)); }
  var TYPES = [
    { value: 'count', label: 'Count the mismatches' },
    { value: 'stop', label: 'What stops this kidney' },
    { value: 'serum', label: 'Compare two lists' },
    { value: 'swap', label: 'Check a swap' },
    { value: 'haplo', label: 'Find the haplotype' },
    { value: 'sibs', label: 'A match among siblings' },
    { value: 'cpra', label: 'How hard is the search' },
    { value: 'tests', label: 'Which test, what it says' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level, hints: [], solution: [] }; }
  // a why is the reason an option is wrong, so the right one never carries one (it would read as its opposite)
  function opts(r, list){ return M.shuffle(r, list).map(function(o, i){ return { id: 'o' + i, t: o.t, why: o.ok ? '' : o.why, ok: !!o.ok }; }); }
  function pickOk(q){ q.answer = q.options.filter(function(o){ return o.ok; })[0].id; return q; }
  function list(a){ return a.length < 2 ? (a[0] || 'none') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function rows(p){ return LOCI.map(function(l){ var t = typesAt(p, l); return t.length > 1 ? t.join(', ') : t[0] + ' (both copies)'; }).join('; '); }
  var COMMON = { A: [1, 2, 3, 11, 24, 29, 68], B: [7, 8, 35, 40, 44, 51, 57, 18], DR: [1, 3, 4, 7, 11, 13, 15] };
  function rhap(r, not){
    var h = {}; LOCI.forEach(function(l){ var c, g = 0; do { c = l + r.pick(COMMON[l]); } while(g++ < 40 && (not || []).some(function(o){ return o[l] === c; })); h[l] = c; }); return h;
  }
  function rperson(r, id, name, blood, h1, h2){ return { id: id, name: name, the: name, blood: blood, haps: [h1, h2 || rhap(r, [h1])], abs: {} }; }

  /* 1. how many new types does this donor bring */
  function genCount(r){
    var q = base('count', 'hla-matching-crossmatch', '4', 'apply'), rel = r.pick(['parent', 'cousin', 'friend', 'friend', 'sibling']);
    var a = rhap(r), b = rhap(r, [a]), p = rperson(r, 'pt', 'Patient', 'O', a, b), d1, d2, g = 0;
    do {
      d1 = rel === 'friend' ? rhap(r) : a; d2 = rel === 'sibling' ? rhap(r, [a, b]) : rhap(r);
      if(r() < 0.45){ var l = r.pick(LOCI); d2 = { A: d2.A, B: d2.B, DR: d2.DR }; d2[l] = d1[l]; }           // one gene with two equal copies
      if(rel !== 'friend' && r() < 0.35){ var l2 = r.pick(LOCI); d2 = { A: d2.A, B: d2.B, DR: d2.DR }; d2[l2] = b[l2]; }
      q.d = rperson(r, 'dn', 'Donor', 'O', d1, d2);
    } while(g++ < 30 && mism(q.d, p) < 1);
    q.p = p; q.rel = rel; q.key = mism(q.d, p); q.back = mism(p, q.d); q.shared = types(q.d).length - q.key;
    var who = { parent: 'A parent', cousin: 'A cousin', friend: 'A friend', sibling: 'A brother who shares one haplotype' }[rel];
    q.text = who + ' offers a kidney. The two typing cards are drawn. How many HLA mismatches does this kidney have?';
    q.todo = 'Type a number from 0 to 6.'; q.unit = ''; q.tol = 0.001;
    q.hints = ['Go through the donor\u2019s card, not the patient\u2019s. For each type ask: does the patient have it?',
      'Only a type that is new to the patient counts. A type the patient has and the donor lacks does no harm to a kidney.',
      'Two equal copies are one type, so they can add only one.'];
    q.solution = LOCI.map(function(l){
      var dt = typesAt(q.d, l), nw = dt.filter(function(t){ return typesAt(p, l).indexOf(t) < 0; });
      return '<b>HLA-' + l + ':</b> the donor has ' + list(dt) + '. ' + (nw.length ? 'New to the patient: ' + list(nw) + ', so ' + nw.length + '.' : 'The patient has ' + (dt.length > 1 ? 'both' : 'it') + ', so 0.');
    }).concat(['<b>Sum:</b> ' + q.key + ' of 6.' + (rel === 'parent' ? ' A parent and a child share one haplotype, so 3 is the most to expect.' : '')]);
    return q;
  }

  /* 2. three results on the bench: does anything stop this kidney? */
  function genStop(r){
    var q = base('stop', 'hla-matching-crossmatch', '5', 'analyze'), want = r.pick(['blood', 'cross', 'go', 'go0', 'both']);
    var p = r.pick(GROUPS), d, bad = want === 'blood' || want === 'both', g = 0;
    do { p = r.pick(GROUPS); d = r.pick(GROUPS); } while(g++ < 200 && compat(d, p) === bad);
    q.d = d; q.p = p; q.want = want; q.cross = want === 'cross' || want === 'both'; q.n = want === 'go0' ? 0 : want === 'blood' ? r.pick([0, 0, 1, 2]) : r.int(1, 6);
    q.text = 'Donor: blood group ' + d + '. Patient: blood group ' + p + '. Cytotoxic crossmatch of the patient\u2019s serum on the donor\u2019s cells: ' + (q.cross ? 'positive' : 'negative') +
      '. HLA mismatches: ' + q.n + ' of 6. What does the lab say about this kidney?';
    q.todo = 'Choose the lab\u2019s answer.';
    var an = list(bloodHit(d, p).map(function(x){ return 'anti-' + x; }));
    var L = [
      { t: 'The blood groups fit and no antibody was found: nothing here rules it out', ok: !bad && !q.cross, why: bad ? 'Check the first question: the patient makes ' + an + ', and the donor\u2019s cells carry it.' : 'The crossmatch is positive. That means antibody was found, and the vessels of the graft would be attacked at once.' },
      { t: 'The blood groups do not fit, and that alone rules it out', ok: bad && !q.cross, why: bad ? 'True as far as it goes, but look at the crossmatch too: a second thing rules it out.' : 'Group ' + d + ' into group ' + p + ' is allowed: the patient has no antibody against this donor\u2019s red cells.' },
      { t: 'The blood groups fit, but the crossmatch rules it out', ok: !bad && q.cross, why: bad ? 'The blood groups do not fit: the patient makes ' + an + '.' : 'The crossmatch is negative: no antibody was found.' },
      { t: 'Both the blood groups and the crossmatch rule it out', ok: bad && q.cross, why: !bad ? 'Group ' + d + ' into group ' + p + ' is allowed.' : 'The crossmatch is negative, so only one thing rules it out.' }];
    q.options = opts(r, L);
    q.hints = ['Take the three results in order: blood group, antibody, number of types.',
      'Group O gives to all, group AB takes from all. A positive crossmatch means that antibody was found.', 'The number of mismatches shifts the odds. It does not stop an operation.'];
    q.solution = ['<b>Blood group:</b> ' + d + ' into ' + p + (bad ? ' does not fit, because the patient makes ' + an + '.' : ' fits.'),
      '<b>Crossmatch:</b> ' + (q.cross ? 'positive, so the patient\u2019s serum already holds antibody against the donor\u2019s HLA.' : 'negative, so no antibody that kills was found.'),
      '<b>Mismatches:</b> ' + q.n + ' of 6. ' + (q.n === 0 ? 'A full match, and it still cannot rescue a kidney that fails either of the first two.' : 'This tells how strong the T cell answer may be. Drugs can hold it down, so it does not decide alone.')];
    return pickOk(q);
  }

  /* 3. the virtual crossmatch: two lists compared */
  function genSerum(r){
    var q = base('serum', 'hla-matching-crossmatch', '5', 'apply'), n = r.int(2, 4), all = [], ab = [], g = 0;
    LOCI.forEach(function(l){ COMMON[l].forEach(function(k){ all.push(l + k); }); });
    all = M.shuffle(r, all); ab = sortT(all.slice(0, n));
    q.ab = ab; q.ask = r.pick(['free', 'out']);
    function make(hit){ var d, k = 0; do { d = rperson(r, 'x', 'x', 'O', rhap(r)); if(hit){ var t = r.pick(ab), l = locusOf(t); d.haps[r.int(0, 1)][l] = t; } } while(k++ < 400 && (blocked(d, ab) !== hit)); return d; }
    var one = q.ask === 'free' ? make(false) : make(true), rest = [0, 1, 2].map(function(){ return make(q.ask === 'free'); });
    q.ds = [one].concat(rest);
    // the same card twice would make two right answers
    if(new Set(q.ds.map(rows)).size < 4 || q.ds.some(function(d, i){ return blocked(d, ab) !== (q.ask === 'free' ? i > 0 : i === 0); })) return genSerum(r);
    q.text = 'A patient\u2019s serum holds antibodies against ' + list(ab) + '. ' + (q.ask === 'free' ? 'Which donor passes the virtual crossmatch?' : 'Three of these donors pass the virtual crossmatch. Which one is ruled out before the organ travels?');
    q.todo = 'Choose the donor by the typing card.';
    q.options = opts(r, q.ds.map(function(d, i){
      var hit = types(d).filter(function(t){ return ab.indexOf(t) >= 0; });
      return { t: rows(d), ok: i === 0, why: hit.length ? 'This donor carries ' + list(hit) + ', which the serum attacks.' : 'None of this donor\u2019s types is on the list of antibodies, so this one passes.' };
    }));
    q.hints = ['Nothing is mixed in a virtual crossmatch. Two lists are compared: antibodies on one side, donor types on the other.',
      'One shared entry is enough to rule a donor out. How many types are new to the patient does not matter here.'];
    var h = types(one).filter(function(t){ return ab.indexOf(t) >= 0; });
    q.solution = ['<b>The list to avoid:</b> ' + list(ab) + '.',
      '<b>This donor:</b> ' + rows(one) + '. ' + (h.length ? 'It carries ' + list(h) + '.' : 'None of the unwanted types is there.'),
      '<b>Read it:</b> ' + (h.length ? 'one hit is enough, so this donor is ruled out within minutes, before the organ leaves its city.' : 'the forecast is negative. The other three each carry at least one unwanted type.')];
    return pickOk(q);
  }

  /* 4. two couples: each arrow is checked alone */
  function genSwap(r){
    var q = base('swap', 'hla-matching-crossmatch', '6', 'analyze'), want = r.pick(['ok', 'b1', 'b2', 'x1', 'x2', 'two']), g = 0, v1, v2, tag;
    do {
      var a = [0, 1].map(function(i){
        var pt = rperson(r, 'p' + i, 'Patient ' + (i + 1), r.pick(['O', 'A', 'B', 'AB']), rhap(r)), k = r.int(0, 2), j;
        for(j = 0; j < k; j++){ var l = r.pick(LOCI), t = l + r.pick(COMMON[l]); if(types(pt).indexOf(t) < 0) pt.abs[t] = 3; }
        return pt;
      });
      var b = [0, 1].map(function(i){ return rperson(r, 'd' + i, 'Donor ' + (i + 1), r.pick(['O', 'O', 'A', 'B', 'AB']), rhap(r)); });
      q.pts = a; q.dns = b;
      v1 = verdict(b[0], a[1], 'cdc'); v2 = verdict(b[1], a[0], 'cdc');
      tag = !v1.stop && !v2.stop ? 'ok' : v1.stop && v2.stop ? 'two' : v1.stop === 'blood' && !v1.cross.positive ? 'b1' : v1.stop === 'cross' ? 'x1' : v2.stop === 'blood' && !v2.cross.positive ? 'b2' : v2.stop === 'cross' ? 'x2' : 'no';
    } while(g++ < 6000 && (tag !== want || !(verdict(b[0], a[0], 'cdc').stop && verdict(b[1], a[1], 'cdc').stop)));
    q.want = tag;
    q.text = 'Neither patient can take a kidney from their own partner. Donor 1 would give to patient 2, and donor 2 to patient 1. Read the picture. Does the swap work?';
    q.todo = 'Check each arrow alone, blood group first, then antibodies.';
    var L = [
      { t: 'Yes, both arrows pass', k: 'ok' },
      { t: 'No: donor 1 to patient 2 fails on ' + (tag === 'x1' ? 'antibodies' : tag === 'b1' ? 'blood group' : r.pick(['antibodies', 'blood group'])), k: '1' },
      { t: 'No: donor 2 to patient 1 fails on ' + (tag === 'x2' ? 'antibodies' : tag === 'b2' ? 'blood group' : r.pick(['antibodies', 'blood group'])), k: '2' },
      { t: 'No: both arrows fail', k: 'two' }];
    var w1 = say(v1, b[0], a[1]), w2 = say(v2, b[1], a[0]);
    function say(v, d, p){ return v.stop === 'blood' ? 'group ' + d.blood + ' into group ' + p.blood + ' does not fit' : v.stop === 'cross' ? 'the blood groups fit, but the patient has antibody against ' + list(v.cross.seen) : 'group ' + d.blood + ' into group ' + p.blood + ' fits, and no antibody meets a donor type'; }
    L.forEach(function(o){ o.ok = tag === 'ok' ? o.k === 'ok' : o.k === (tag === 'two' ? 'two' : tag.slice(1)); o.why = o.k === '1' && v1.stop === '' ? 'Look again at that arrow: ' + w1 + '.' : o.k === '2' && v2.stop === '' ? 'Look again at that arrow: ' + w2 + '.' : 'Not so. Donor 1 to patient 2: ' + w1 + '. Donor 2 to patient 1: ' + w2 + '.'; });
    q.options = opts(r, L);
    q.hints = ['Follow the kidneys, not the couples: donor 1 to patient 2, donor 2 to patient 1.', 'For each arrow ask two things. Does the blood group fit? Does the donor carry a type this patient has antibody against?'];
    q.solution = ['<b>Donor 1 to patient 2:</b> ' + w1 + '.', '<b>Donor 2 to patient 1:</b> ' + w2 + '.',
      '<b>So:</b> ' + (tag === 'ok' ? 'both pass, and each patient gets a kidney that their own partner could not give.' : (tag === 'two' ? 'both arrows fail' : 'one arrow fails, and one is enough') + ', so the swap as proposed does not work. A computer would look for a longer loop.')];
    return pickOk(q);
  }

  /* 5. which block of types came from which parent */
  function genHaplo(r){
    var q = base('haplo', 'hla-genetics', '5', 'analyze'), g = 0, m1, m2, f1, f2;
    m1 = rhap(r); m2 = rhap(r, [m1]); f1 = rhap(r, [m1, m2]); f2 = rhap(r, [m1, m2, f1]);
    q.ask = r.pick(['father', 'mother', 'motherOther']);
    q.mo = rperson(r, 'mo', 'Mother', 'O', m1, m2); q.fa = rperson(r, 'fa', 'Father', 'O', f1, f2); q.ch = rperson(r, 'ch', 'Child', 'O', m1, f1);
    q.m = [m1, m2]; q.f = [f1, f2];
    function h(x){ return x.A + ', ' + x.B + ', ' + x.DR; }
    function mixh(a, b, k){ return { A: k === 0 ? b.A : a.A, B: k === 1 ? b.B : a.B, DR: k === 2 ? b.DR : a.DR }; }
    var right, wrong;
    if(q.ask === 'father'){ right = f1; wrong = [[f2, 'The child has none of these, so this is the block the father kept.'], [m1, 'The mother has all of these, so they came from the other side.'], [mixh(f1, f2, r.int(0, 2)), 'One of these is not in the child. Genes this close travel together.']]; }
    else if(q.ask === 'mother'){ right = m1; wrong = [[m2, 'The child has none of these, so this is the block the mother kept.'], [f1, 'These are not in the mother at all: the father gave them.'], [mixh(m1, m2, r.int(0, 2)), 'One of these is not in the child. The three genes lie close together and travel as a block.']]; }
    else { right = m2; wrong = [[m1, 'This is the block she passed on. The question asks for the other one.'], [f2, 'These belong to the father.'], [mixh(m2, m1, r.int(0, 2)), 'One of these is in the child, so it sits on the block that was passed on.']]; }
    q.right = right;
    q.text = 'The typing cards of a mother, a father and their child are drawn. ' + (q.ask === 'father' ? 'Which haplotype did the father pass on?' : q.ask === 'mother' ? 'Which haplotype did the mother pass on?' : 'Which haplotype did the mother <i>not</i> pass on?') + ' No crossover took place.';
    q.todo = 'Choose three types that sit on one chromosome.';
    q.options = opts(r, [{ t: h(right), ok: true }].concat(wrong.map(function(w){ return { t: h(w[0]), ok: false, why: w[1] }; })));
    q.hints = ['Look at the child first. For each gene, one type must come from each parent.', 'Cross off the child\u2019s types that only the father can have given. What is left came from the mother.'];
    q.solution = ['<b>Only the father has:</b> ' + h(f1) + ' of the child\u2019s types. That is the block he passed on.', '<b>The rest came from the mother:</b> ' + h(m1) + '.',
      '<b>Her other block:</b> ' + h(m2) + '. Typing her alone could not tell which types share a chromosome. The child shows it.'];
    return pickOk(q);
  }

  /* 6. a match among siblings */
  function genSibs(r){
    var q = base('sibs', 'hla-genetics', '4', 'apply'); q.k = r.int(1, 6); q.ask = r.pick(['any', 'none', 'half', 'zero']);
    if(q.ask === 'half' || q.ask === 'zero') q.k = r.int(1, 3);
    var k = q.k, s = k === 1 ? 'one sibling' : k + ' siblings', key = q.ask === 'any' ? sibs(k) : q.ask === 'none' ? Math.pow(0.75, k) : q.ask === 'half' ? Math.pow(0.5, k) : Math.pow(0.25, k);
    q.key = key * 100; q.unit = '%'; q.tol = 0.02;
    q.text = 'A patient has ' + s + ' with the same two parents. What is the chance that ' + (q.ask === 'any' ? (k === 1 ? 'the sibling matches' : 'at least one matches') + ' at both haplotypes?' : q.ask === 'none' ? (k === 1 ? 'the sibling does not match' : 'none of them matches') + ' at both haplotypes?' :
      q.ask === 'half' ? (k === 1 ? 'the sibling shares exactly one haplotype?' : 'every one of them shares exactly one haplotype?') : (k === 1 ? 'the sibling shares no haplotype?' : 'none of them shares any haplotype?'));
    q.todo = 'Type a percentage, or a fraction such as 3/16.';
    q.hints = ['Each parent hands down one of two blocks, so four kinds of children are equally likely.', 'Share both: 1/4. Share one: 1/2. Share none: 1/4.', k > 1 ? 'The siblings are independent, so multiply. For "at least one", work out "none" first.' : 'There is one sibling, so one of those three shares is the answer.'];
    var fr = { any: '1 \u2212 (3/4)^' + k, none: '(3/4)^' + k, half: '(1/2)^' + k, zero: '(1/4)^' + k }[q.ask];
    q.solution = ['<b>One sibling:</b> 1/4 share both haplotypes, 1/2 share one, 1/4 share none.', '<b>' + (k > 1 ? 'All ' + k : 'Here') + ':</b> ' + fr + ' = ' + num(q.key, 1) + '%.',
      '<b>Read it:</b> ' + (q.ask === 'any' ? 'even with several siblings a full match is never certain, which is why registries exist.' : q.ask === 'none' ? 'the chance falls by a quarter with each further sibling.' : q.ask === 'half' ? 'half of all siblings share one haplotype. That is a half match, not a match.' : 'a brother or sister can be as different at HLA as a stranger.')];
    return q;
  }

  /* 7. reading a cPRA */
  function genCpra(r){
    var q = base('cpra', 'hla-matching-crossmatch', '4', 'analyze'); q.ask = r.pick(['any', 'any', 'expect', 'need']);
    q.c = r.pick([20, 40, 50, 60, 70, 80, 85, 90, 92, 95, 97, 98, 99, 99.5]); q.n = r.pick([5, 10, 20, 30, 40, 50, 60, 80, 100]);
    var c = q.c / 100, one = num(100 - q.c, 1);
    if(q.ask === 'any'){
      if(atLeast(c, q.n) > 0.985){ q.c = r.pick([95, 97, 98, 99, 99.5]); c = q.c / 100; one = num(100 - q.c, 1); q.n = r.pick([10, 20, 30, 40, 50, 60]); }
      q.key = atLeast(c, q.n) * 100; q.unit = '%'; q.tol = 0.025;
      q.text = 'A patient has a cPRA of ' + q.c + '%. How likely is it that at least one of the next ' + q.n + ' donors with a fitting blood group is free of the unwanted HLA types?'; q.todo = 'Type a percentage.';
      q.hints = ['The cPRA is the share of donors the patient has antibodies against. So one donor fits with a chance of ' + one + '%.', 'Work out the chance that none of the ' + q.n + ' fits, then take it from 1.'];
      q.solution = ['<b>One donor fails:</b> ' + num(c, 3) + '.', '<b>All ' + q.n + ' fail:</b> ' + num(c, 3) + '^' + q.n + ' = ' + num(Math.pow(c, q.n), 3) + '.', '<b>At least one fits:</b> 1 \u2212 ' + num(Math.pow(c, q.n), 3) + ' = ' + num(q.key, 1) + '%.'];
    } else if(q.ask === 'expect'){
      q.n = r.pick([200, 400, 600, 1000, 2000]); q.key = q.n * (1 - c); q.unit = 'donors'; q.tol = 0.02;
      q.text = 'A patient has a cPRA of ' + q.c + '%. Of ' + q.n.toLocaleString('en-US') + ' donors with a fitting blood group, about how many are free of the unwanted HLA types?'; q.todo = 'Type the number of donors.';
      q.hints = ['The cPRA counts the donors that are ruled out.', 'What is left is 100 \u2212 ' + q.c + ' = ' + one + '%.'];
      q.solution = ['<b>Ruled out:</b> ' + q.c + '%.', '<b>Left:</b> ' + one + '% of ' + q.n.toLocaleString('en-US') + ' = ' + num(q.key, 1) + '.', '<b>Read it:</b> cPRA says who is ruled out by antibody. It says nothing about how many types are mismatched.'];
    } else {
      q.k = r.pick([2, 4, 5, 10, 20, 25, 50, 100, 200]); q.key = 100 - 100 / q.k; q.unit = '%'; q.tol = 0.004;
      q.text = 'Only 1 in ' + q.k + ' donors with a fitting blood group carries none of the types a patient has antibodies against. What is this patient\u2019s cPRA?'; q.todo = 'Type a percentage.';
      q.hints = ['cPRA is the share that is ruled out, not the share that fits.', 'Turn 1 in ' + q.k + ' into a percentage, then take it from 100%.'];
      q.solution = ['<b>Fits:</b> 1/' + q.k + ' = ' + num(100 / q.k, 1) + '%.', '<b>Ruled out:</b> 100 \u2212 ' + num(100 / q.k, 1) + ' = ' + num(q.key, 1) + '%.', '<b>Read it:</b> near the top, each further percent matters more. From 98% to 99% the number of donors who fit is cut in half.'];
    }
    return q;
  }

  /* 8. which test, and what its result says */
  function genTests(r){
    var q = base('tests', 'hla-matching-crossmatch', '1', 'recall');
    var hla = r.pick(['A2', 'B7', 'B44', 'DR4', 'A24', 'B8']), who = r.pick(['kidney', 'heart', 'pancreas']);
    var S = {
      way: { x: 'What is mixed in a crossmatch before a ' + who + ' transplant?', l: [
        ['Serum of the patient with cells of the donor', 1], ['Serum of the donor with cells of the patient', 0, 'The wrong way around: the danger is the antibody already in the patient, meeting the graft.'],
        ['T cells of the patient with T cells of the donor', 0, 'That is a mixed lymphocyte reaction. It takes days and measures the T cell answer, not antibody.'], ['DNA of the patient with DNA of the donor', 0, 'Comparing genes is typing. It finds mismatches, not antibodies.']],
        s: ['<b>The danger:</b> antibody that is ready in the patient\u2019s blood.', '<b>Its target:</b> HLA on the donor\u2019s cells.', '<b>So:</b> patient serum on donor cells, the same meeting that would take place in the graft\u2019s vessels.'] },
      weak: { x: 'The cytotoxic crossmatch is negative and the flow crossmatch is positive, against the same donor. What fits best?', l: [
        ['Antibody binds the donor\u2019s cells, but too little of it to kill them with complement', 1], ['The donor\u2019s cells carry no HLA', 0, 'Then nothing could bind, and the flow test would be negative too.'],
        ['The patient and the donor have the same HLA types', 0, 'A crossmatch does not compare types. With equal types there would be no antibody to find.'], ['The two samples must have been swapped', 0, 'No error is needed: the flow test sees smaller amounts of antibody.']],
        s: ['<b>Cytotoxic:</b> needs enough antibody to fire complement and kill.', '<b>Flow:</b> shows antibody that binds, even a little.', '<b>So:</b> a small amount, or a kind that starts complement poorly. The risk is raised, though less than with a positive cytotoxic test.'] },
      zero: { x: 'Donor and patient have 0 mismatches at HLA-A, B and DR. The crossmatch is still positive. Which explanation can be right?', l: [
        ['The antibody is against something the six places do not cover, such as HLA-C or HLA-DQ', 1], ['A positive crossmatch means a good match', 0, 'Positive means that antibody was found. It is bad news.'],
        ['Zero mismatches means that no antibody can exist', 0, 'The count covers three genes. A patient can have antibody against others.'], ['The T cells of the patient killed the donor\u2019s cells', 0, 'There are no T cells of the patient in the well, only serum.']],
        s: ['<b>What was counted:</b> three genes, six places.', '<b>What a serum can hold:</b> antibody against any HLA, C, DQ and DP included.', '<b>So:</b> match and crossmatch answer two questions, and one cannot stand in for the other.'] },
      six: { x: 'A donor brings 5 new HLA types. The blood groups fit and every crossmatch is negative. What does the 5 tell you?', l: [
        ['The T cell answer may be stronger, so the odds are less good, but it does not rule the kidney out', 1], ['The kidney will be lost within minutes', 0, 'That is hyperacute rejection, and it needs antibody that is already there. The crossmatch found none.'],
        ['The patient has five antibodies against this donor', 0, 'New types are not antibodies. The patient has never met them.'], ['Nothing at all: mismatches never matter for a kidney', 0, 'They matter less than they once did. A better match still means fewer rejections and longer function.']],
        s: ['<b>New types:</b> what T cells can react to after the operation.', '<b>Drugs:</b> hold that answer down, which is why few kidneys in the United States come with no mismatch.', '<b>So:</b> the count shifts the odds. Blood group and antibody are what can stop it.'] },
      where: { x: 'A patient has never had a transplant and has strong antibody against HLA-' + hla + '. Where can it have come from?', l: [
        ['A pregnancy or a transfusion', 1], ['It arose by itself, like anti-A and anti-B', 0, 'Blood group antibodies arise without any transfusion. HLA antibodies need a meeting with foreign HLA.'],
        ['The patient\u2019s own cells carry ' + hla, 0, 'Then the patient would be tolerant to it. People make antibody to types they lack.'], ['A close match with the donor', 0, 'A match is about genes. It does not make antibody.']],
        s: ['<b>Three roads:</b> pregnancy, transfusion, an earlier transplant.', '<b>In a pregnancy:</b> cells of the baby carry types from the father.', '<b>Compare:</b> anti-A and anti-B arise in anyone who lacks that sugar.'] },
      bead: { x: 'Which test names the exact HLA types a patient has antibody against?', l: [
        ['The single antigen bead test', 1], ['The cytotoxic crossmatch', 0, 'It tells that something on this donor is attacked, not which type.'], ['The flow crossmatch', 0, 'It is more sensitive, but it also uses whole donor cells with all their types.'],
        ['The mixed lymphocyte reaction', 0, 'That measures how T cells respond, and it names no antibody.']],
        s: ['<b>Beads:</b> each carries one HLA type, so a glowing bead names the antibody.', '<b>Cells:</b> carry all of a donor\u2019s types at once.', '<b>Use:</b> with this list, any new donor can be checked on paper: the virtual crossmatch.'] },
      dead: { x: 'In a cytotoxic crossmatch most donor cells take up the dye. What does that mean?', l: [
        ['Antibody in the serum bound them and complement killed them: positive', 1], ['The cells are healthy: negative', 0, 'Healthy cells keep the dye out. Only dead cells take it up.'], ['The donor and the patient are well matched', 0, 'Positive is not good. It means that antibody was found.'],
        ['The T cells of the patient attacked', 0, 'Only serum was added, with no cells of the patient.']],
        s: ['<b>In the well:</b> patient serum, donor cells, complement, a dye.', '<b>Dye inside:</b> the membrane has holes, so the cell is dead.', '<b>So:</b> positive. The same would happen on the vessel walls of the graft.'] },
      fast: { x: 'A graft turns dark within minutes of being joined. Which test before the operation is meant to prevent this?', l: [
        ['The crossmatch, together with the blood group', 1], ['HLA typing with a count of mismatches', 0, 'A count tells about T cells, which need days.'], ['The mixed lymphocyte reaction', 0, 'It measures T cells, and it takes days itself.'],
        ['A biopsy of the donor\u2019s kidney', 0, 'The organ is healthy. The weapon is in the patient\u2019s blood.']],
        s: ['<b>Minutes:</b> only antibody that is already there can act so fast.', '<b>Its targets:</b> HLA and blood group sugars on the vessel wall.', '<b>So:</b> blood group and crossmatch look for it in time.'] }
    };
    q.which = r.pick(Object.keys(S)); var s = S[q.which]; q.hla = hla;
    q.text = s.x; q.todo = 'Choose the best answer.';
    q.options = opts(r, s.l.map(function(o){ return { t: o[0], ok: !!o[1], why: o[2] }; }));
    q.hints = ['Keep two questions apart: which genes differ, and which antibodies are there.', 'Then ask what was put into the well, and whose it was.'];
    q.solution = s.s;
    return pickOk(q);
  }

  var GEN = { count: genCount, stop: genStop, serum: genSerum, swap: genSwap, haplo: genHaplo, sibs: genSibs, cpra: genCpra, tests: genTests };
  function generate(r, type){ return (GEN[type] || genCount)(r); }

  function grade(p, a){
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose one answer.'] };
      var o = p.options.filter(function(x){ return x.id === a; })[0];
      return { ok: !!(o && o.ok), why: [o && o.why ? o.why : 'Not that one.'] };
    }
    if(!a || a.v == null || !isFinite(a.v)) return { blank: true, why: ['Type a number.'] };
    var v = a.v, key = p.key, tol = p.tol == null ? 0.02 : p.tol;
    if(p.unit === '%' && a.frac && a.unit !== '%') v *= 100;                                    // 3/16 is 18.75%
    if(p.unit === '%' && !a.frac && a.unit !== '%' && v > 0 && v <= 1 && key > 1.5 && Math.abs(v * 100 / key - 1) <= tol) v *= 100;      // 0.1875 too
    if(Math.abs(key) < 1e-9 ? Math.abs(v) < 1e-9 : Math.abs(v / key - 1) <= tol || (p.unit === '%' && Math.abs(v - key) <= 0.06)) return { ok: true, why: [] };
    if(p.type === 'count'){
      if(v === p.back) return { ok: false, why: ['That counts what the patient has and the donor lacks. Go the other way: what does the donor bring that is new?'] };
      if(v === p.shared) return { ok: false, why: ['That is the number of shared types. Count the new ones.'] };
      return { ok: false, why: ['Not yet. Take the donor\u2019s types one by one and count those the patient does not have.'] };
    }
    if(Math.abs(v - (p.unit === '%' ? 100 - key : NaN)) < 0.6) return { ok: false, why: [p.type === 'cpra' && p.ask === 'need' ? 'That is the share that fits. The cPRA is the share that is ruled out.' : 'That is the chance of the opposite. Read the question again.'] };
    if(p.type === 'sibs') return { ok: false, why: ['Not yet. One sibling shares both haplotypes with a chance of 1/4, one of them 1/2, none 1/4.'] };
    if(p.ask === 'any' && Math.abs(v - p.n * (100 - p.c)) < 0.5) return { ok: false, why: ['Chances do not add up like that: it could pass 100%. Multiply the failures instead.'] };
    if(p.ask === 'expect' && Math.abs(v - p.n * p.c / 100) < 0.5) return { ok: false, why: ['That is how many are ruled out.'] };
    return { ok: false, why: ['Not yet. The cPRA is the share of donors that is ruled out. Start from what is left.'] };
  }

  M.register('transplantMatchLab', { LOCI: LOCI, GROUPS: GROUPS, TESTS: TESTS, FREQ: FREQ, POOL: POOL, POOLSEED: POOLSEED, CASES: CASES, caseOf: caseOf,
    typesAt: typesAt, types: types, locusOf: locusOf, sortT: sortT, bloodAnti: bloodAnti, bloodAg: bloodAg, bloodHit: bloodHit, compat: compat, newTypes: newTypes, mism: mism,
    bound: bound, cross: cross, verdict: verdict, blocked: blocked, cpra: cpra, carriers: carriers, atLeast: atLeast, sibs: sibs, num: num, list: list, rows: rows,
    TYPES: TYPES, generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
