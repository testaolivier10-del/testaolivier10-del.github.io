/* Three-Point Mapper model: GenMath.threePointMapper (docs/tools-v2-three-point-mapper-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/genetics-tool-checks/three-point-mapper.mjs) and the test
   run this code.

   Genes are always listed R, D, T (0, 1, 2); their order on the chromosome is `order`, such as [0, 2, 1].
   A class (the gamete of the heterozygous parent) is a number 0 to 7, bits R D T from high to low, 1 = dominant allele.
   Its mirror image is 7 - c. `pA` is the class on the parent's first homolog; the other homolog is 7 - pA.
   r1, r2 = recombination frequencies of the first and second interval in map order, doubles counted in both.
   coin = coefficient of coincidence (1 = the two intervals are independent).

     kind(c, pA, order)       0 no crossover, 1 first interval, 2 second interval, 3 both
     classOf(x1, x2, side, pA, order)   the class a gamete gets
     expected(m, N)           8 expected counts for m = { pA, order, r1, r2, coin }
     analyse(counts)          the procedure of the notes: { par, dco, mid, order, pA, r1, r2, outer, D, expD, coin, interf, N }
     generate(r, type)        one problem; grade*(p, answer) -> { ok, why: [html], blank? }
   Types: steps (the whole procedure, one question at a time), middle, whole, back (from a map to the offspring). */
(function(G){
  'use strict';
  var M = G.GenMath;
  if(!M) return;
  var GENES = [
    { L: 'R', l: 'r', name: 'petal color', dom: 'red', rec: 'white' },
    { L: 'D', l: 'd', name: 'center', dom: 'dark', rec: 'yellow' },
    { L: 'T', l: 't', name: 'petal edge', dom: 'toothed', rec: 'smooth' }
  ];
  var TYPES = [{ value: 'steps', label: 'One step at a time' }, { value: 'middle', label: 'Find the middle gene' }, { value: 'whole', label: 'Whole problem' }, { value: 'back', label: 'From a map to offspring' }];
  var STEPS = ['par', 'dco', 'mid', 'd1', 'd2', 'intf'];
  function bit(c, g){ return (c >> (2 - g)) & 1; }
  function al(c, g){ return bit(c, g) ? GENES[g].L : GENES[g].l; }
  function text(c, order){ return (order || [0, 1, 2]).map(function(g){ return al(c, g); }).join(' '); }
  function html(c, order){ return '<i>' + text(c, order).replace(/ /g, '\u00a0') + '</i>'; }
  function gene(g){ return '<i>' + GENES[g].L + '</i>'; }
  function looks(c){ return GENES[0][bit(c, 0) ? 'dom' : 'rec'] + ', ' + GENES[1][bit(c, 1) ? 'dom' : 'rec'] + ' center, ' + GENES[2][bit(c, 2) ? 'dom' : 'rec']; }
  function flip(c, g){ return c ^ (4 >> g); }
  function diff(a, b){ return [0, 1, 2].filter(function(g){ return bit(a, g) !== bit(b, g); }); }
  function kind(c, pA, order){
    var o = order.map(function(g){ return bit(c, g) === bit(pA, g) ? 0 : 1; });
    return (o[0] !== o[1] ? 1 : 0) + (o[1] !== o[2] ? 2 : 0);
  }
  function classOf(x1, x2, side, pA, order){
    var c = side ? 7 - pA : pA;
    if(x1 && x2) return flip(c, order[1]);
    if(x1) return flip(c, order[0]);
    if(x2) return flip(c, order[2]);
    return c;
  }
  function kindProbs(m){
    var d = (m.coin == null ? 1 : m.coin) * m.r1 * m.r2;
    return [1 - m.r1 - m.r2 + d, m.r1 - d, m.r2 - d, d];
  }
  function expected(m, N){
    var k = kindProbs(m), out = [];
    for(var c = 0; c < 8; c++) out.push(N * k[kind(c, m.pA, m.order)] / 2);
    return out;
  }
  function sum(l){ return l.reduce(function(a, b){ return a + b; }, 0); }
  function pairs(counts){ return [4, 5, 6, 7].map(function(c){ return { c: c, n: counts[c] + counts[7 - c] }; }).sort(function(a, b){ return b.n - a.n || b.c - a.c; }); }
  function rec(counts, pA, g, h){ return counts.reduce(function(s, n, c){ return s + ((bit(c, g) === bit(pA, g)) !== (bit(c, h) === bit(pA, h)) ? n : 0); }, 0); }
  function analyse(counts){
    var N = sum(counts), p = pairs(counts), pA = p[0].c, dc = p[3].c, d = diff(pA, dc), mid;
    if(d.length === 1) mid = d[0]; else mid = [0, 1, 2].filter(function(g){ return d.indexOf(g) < 0; })[0];
    var out = [0, 1, 2].filter(function(g){ return g !== mid; }), R1 = rec(counts, pA, out[0], mid), R2 = rec(counts, pA, mid, out[1]), D = p[3].n, e = R1 * R2 / N;
    return { N: N, pA: pA, par: [pA, 7 - pA], dco: [flip(pA, mid), 7 - flip(pA, mid)], mid: mid, order: [out[0], mid, out[1]], R1: R1, R2: R2, r1: R1 / N, r2: R2 / N,
      outer: rec(counts, pA, out[0], out[1]) / N, D: D, expD: e, coin: D / e, interf: 1 - D / e,
      clear: p[0].n > p[1].n && p[2].n > p[3].n };
  }
  // the classes with a crossover in interval k (1 or 2), singles then doubles, in the order their jars stand
  function recClasses(counts, a, k){
    var s = classOf(k === 1, k === 2, 0, a.pA, a.order), d = classOf(1, 1, 0, a.pA, a.order);
    return [Math.max(s, 7 - s), Math.min(s, 7 - s), Math.max(d, 7 - d), Math.min(d, 7 - d)];
  }
  function cm(r){ return M.fixed(100 * r, 1); }
  function num(n){ return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function dec(x, d){ return String(+M.fixed(x, d)); }

  /* ---------------------------------------------------------------- problems */
  function split(r, n, taken){
    // a pair's count as two unequal classes, about as uneven as chance makes them
    if(!n) return [0, 0];
    for(var t = 0; t < 40; t++){
      var k = Math.max(1, Math.round(r() * Math.sqrt(n) * 0.8)), a = Math.ceil(n / 2) + k - (n % 2 ? 1 : 0), b = n - a;
      if(b > 0 && a !== b && taken.indexOf(a) < 0 && taken.indexOf(b) < 0){ var o = r() < 0.5 ? [a, b] : [b, a]; taken.push(a, b); return o; }
    }
    return null;
  }
  function makeOrder(r){ var mid = r.int(0, 2), out = [0, 1, 2].filter(function(g){ return g !== mid; }); return [out[0], mid, out[1]]; }
  function makeCounts(r, missing){
    for(var t = 0; t < 4000; t++){
      // 500 or 1,000: one decimal is exact, and a flower per offspring stays big enough to see on a phone
      var N = r.pick([500, 1000, 1000]), order = makeOrder(r), pA = 4 + r.int(0, 3);
      var lo = missing ? 0.045 : 0.05, hi = missing ? 0.11 : 0.28;
      var R1 = Math.round((lo + r() * (hi - lo)) * N), R2 = Math.round((lo + r() * (hi - lo)) * N), e = R1 * R2 / N, D;
      if(missing){ if(e < 2) continue; D = 0; }
      else { if(e < 8) continue; D = Math.round(e * (0.25 + r() * 0.6)); if(D < 4) continue; }
      var S1 = R1 - D, S2 = R2 - D, P = N - S1 - S2 - D, taken = [], k;
      if(Math.abs(S1 - S2) < Math.max(6, 0.015 * N)) continue;
      var sp = [split(r, P, taken), split(r, S1, taken), split(r, S2, taken), split(r, D, taken)];
      if(sp.some(function(x){ return !x; })) continue;
      var ds = Math.max.apply(null, sp[3]), ss = sp[1].concat(sp[2]);
      if(Math.min.apply(null, ss) < Math.max(ds + 5, 1.8 * ds) || Math.min.apply(null, sp[0]) < Math.max.apply(null, ss) * 1.25) continue;
      var counts = [0, 0, 0, 0, 0, 0, 0, 0];
      for(k = 4; k < 8; k++){ var q = sp[kind(k, pA, order)]; counts[k] = q[0]; counts[7 - k] = q[1]; }
      var a = analyse(counts);
      if(a.mid !== order[1] || a.pA !== pA || a.D !== D || a.R1 !== R1 || a.R2 !== R2) continue;
      return { N: N, order: order, pA: pA, counts: counts, missing: missing, a: a };
    }
    throw new Error('three-point-mapper: no data found');
  }
  function jarOrder(r){ return M.shuffle(r, [0, 1, 2, 3, 4, 5, 6, 7]); }
  function generate(r, type){
    if(!type) type = r.pick(['steps', 'steps', 'middle', 'whole', 'back']);
    var p;
    if(type === 'back'){
      for(var t = 0; t < 4000; t++){
        var r1 = 0.05 * r.int(1, 6), r2 = 0.05 * r.int(1, 6), I = r.pick([0, 0, 0.2, 0.4, 0.5, 0.6]), N = r.pick([1000, 2000, 2000, 4000]);
        if(Math.abs(r1 - r2) < 0.01) continue;
        var m = { order: makeOrder(r), pA: 4 + r.int(0, 3), r1: M.round(r1, 2), r2: M.round(r2, 2), coin: 1 - I }, e = expected(m, N);
        if(e.some(function(x){ return Math.abs(x - Math.round(x)) > 1e-6; })) continue;
        e = e.map(Math.round);
        if(Math.min.apply(null, e) < 2 || new Set(e).size !== 4) continue;
        p = { type: type, N: N, order: m.order, pA: m.pA, r1: m.r1, r2: m.r2, I: I, m: m, key: e };
        break;
      }
      // one class of each mirror pair is asked, in a fixed order that says nothing about its kind
      p.ask = M.shuffle(r, [4, 5, 6, 7]).map(function(c){ return r() < 0.5 ? c : 7 - c; });
      p.steps = ['back']; p.topic = I ? 'interference' : 'three-point-crosses';
    } else {
      p = makeCounts(r, r() < 0.2);
      p.type = type; p.steps = type === 'steps' ? STEPS.slice() : type === 'middle' ? ['mid'] : ['whole']; p.topic = 'three-point-crosses';
    }
    p.jars = jarOrder(r);
    return p;
  }

  /* ---------------------------------------------------------------- what a step asks and why its answer is right */
  function iv(a, k){ return [a.order[k - 1], a.order[k]]; }
  function ivText(a, k){ var q = iv(a, k); return gene(q[0]) + ' to ' + gene(q[1]); }
  function rule(x){ return '<b>' + x + '</b>'; }
  function near(a, dc){ return diff(a.pA, dc).length === 1 ? a.pA : 7 - a.pA; }
  function ask(p, step){
    var a = p.a;
    switch(step){
      case 'par': return { kicker: 'Step 1 of 6', title: 'Which two classes are ' + rule('parental') + '?', todo: 'Tap two jars, then check.' };
      case 'dco': return { kicker: 'Step 2 of 6', title: 'Which two are the ' + rule('double crossovers') + '?', todo: 'Tap two jars, then check.' };
      case 'mid': return { kicker: p.type === 'middle' ? 'Find the middle gene' : 'Step 3 of 6', title: 'Which gene is in the ' + rule('middle') + '?', todo: p.missing && p.type === 'middle' ? 'Two classes never appeared.' : '' };
      case 'd1': case 'd2': var k = step === 'd1' ? 1 : 2; return { kicker: 'Step ' + (3 + k) + ' of 6', title: 'How far is ' + rule(ivText(a, k)) + '?', todo: 'In cM. There are ' + num(a.N) + ' offspring.' };
      case 'intf': return { kicker: 'Step 6 of 6', title: 'What is the ' + rule('interference') + '?', todo: 'Two decimals. The distances are on the map.' };
      case 'whole': return { kicker: 'Whole problem', title: 'Map the three genes.', todo: num(a.N) + ' offspring.' + (p.missing ? ' Two classes never appeared.' : '') };
      default: return { kicker: 'From a map to offspring', title: 'How many of each class do you expect in ' + rule(num(p.N) + ' offspring') + '?', todo: 'Interference is ' + p.I + '.' };
    }
  }
  function plus(l){ return l.map(num).join(' + '); }
  function distLine(p, k){
    var a = p.a, R = k === 1 ? a.R1 : a.R2, l = recClasses(p.counts, a, k).map(function(c){ return p.counts[c]; });
    return '(' + plus(l) + ') ÷ ' + num(a.N) + ' = ' + num(R) + ' ÷ ' + num(a.N) + ' = ' + cm(R / a.N) + ' cM';
  }
  function why(p, step){
    var a = p.a, c;
    switch(step){
      case 'par': return [rule('Parental: ') + html(a.par[0]) + ' and ' + html(a.par[1]) + ' (' + p.counts[a.par[0]] + ' and ' + p.counts[a.par[1]] + ').', 'Most gametes have no crossover between these genes, so the two largest classes are the parent’s own chromosomes.'];
      case 'dco': return [rule('Double crossovers: ') + html(a.dco[0]) + ' and ' + html(a.dco[1]) + ' (' + p.counts[a.dco[0]] + ' and ' + p.counts[a.dco[1]] + ').', a.D ? 'A gamete needs two separate crossovers to become one of these, so they are the rarest.' : 'A class with no offspring is the rarest of all. Write it in with a count of 0.'];
      case 'mid': c = near(a, a.dco[0]); return [rule('Compare: ') + html(c) + ' is parental and ' + html(a.dco[0]) + ' is a double crossover. Only ' + gene(a.mid) + ' differs.', 'Two crossovers swap the piece between them, so the gene that changed is in the middle: ' + a.order.map(gene).join(', ') + '.'];
      case 'd1': case 'd2': var k = step === 'd1' ? 1 : 2; return [rule('Count every class with a crossover from ' + ivText(a, k) + ': ') + recClasses(p.counts, a, k).map(function(x){ return html(x, a.order); }).join(', ') + '.', rule(ivText(a, k) + ': ') + distLine(p, k) + '. The double crossovers count here too.'];
      case 'intf': return [rule('Expected doubles: ') + dec(a.r1, 4) + ' × ' + dec(a.r2, 4) + ' × ' + num(a.N) + ' = ' + dec(a.expD, 1) + '.', rule('Seen ÷ expected: ') + a.D + ' ÷ ' + dec(a.expD, 1) + ' = ' + dec(a.coin, 2) + ', the coefficient of coincidence.', rule('Interference: ') + '1 − ' + dec(a.coin, 2) + ' = ' + dec(a.interf, 2) + '. ' + (a.D ? Math.round(100 * a.interf) + '% of the expected doubles are missing.' : 'No doubles were seen. With only ' + dec(a.expD, 1) + ' expected, that could be luck.')];
      case 'whole': return why(p, 'par').slice(0, 1).concat(why(p, 'dco').slice(0, 1), why(p, 'mid').slice(0, 1), [rule('Order: ') + a.order.map(gene).join(', ') + '.', rule(ivText(a, 1) + ': ') + distLine(p, 1) + '.', rule(ivText(a, 2) + ': ') + distLine(p, 2) + '.'], why(p, 'intf'));
    }
    // back
    var N = p.N, e2 = p.r1 * p.r2 * N, K = kindProbs(p.m).map(function(x){ return Math.round(x * N); }), o = p.order, pa = p.pA;
    function cl(x1, x2){ var x = classOf(x1, x2, 0, pa, o); return html(x, o) + ' and ' + html(7 - x, o); }
    return [rule('Doubles first: ') + p.r1 + ' × ' + p.r2 + ' × ' + num(N) + ' = ' + dec(e2, 1) + (p.I ? '. Interference ' + p.I + ' leaves ' + dec(1 - p.I, 2) + ' of them: ' + K[3] : '') + '. They are ' + cl(1, 1) + ', ' + K[3] / 2 + ' each.',
      rule(gene(o[0]) + ' to ' + gene(o[1]) + ' alone: ') + num(Math.round(p.r1 * N)) + ' − ' + K[3] + ' = ' + num(K[1]) + '. They are ' + cl(1, 0) + ', ' + K[1] / 2 + ' each.',
      rule(gene(o[1]) + ' to ' + gene(o[2]) + ' alone: ') + num(Math.round(p.r2 * N)) + ' − ' + K[3] + ' = ' + num(K[2]) + '. They are ' + cl(0, 1) + ', ' + K[2] / 2 + ' each.',
      rule('Parental: ') + 'the rest, ' + num(N) + ' − ' + num(K[1]) + ' − ' + num(K[2]) + ' − ' + K[3] + ' = ' + num(K[0]) + '. They are ' + cl(0, 0) + ', ' + num(K[0] / 2) + ' each.'];
  }
  function answer(p, step){
    var a = p.a;
    switch(step){
      case 'par': return html(a.par[0]) + ' and ' + html(a.par[1]);
      case 'dco': return html(a.dco[0]) + ' and ' + html(a.dco[1]);
      case 'mid': return gene(a.mid) + ' is in the middle';
      case 'd1': return cm(a.r1) + ' cM'; case 'd2': return cm(a.r2) + ' cM';
      case 'intf': return 'Interference ' + dec(a.interf, 2);
      case 'whole': return gene(a.order[0]) + ', ' + cm(a.r1) + ' cM, ' + gene(a.mid) + ', ' + cm(a.r2) + ' cM, ' + gene(a.order[2]) + ', interference ' + dec(a.interf, 2);
      default: return p.ask.map(function(c){ return html(c, p.order) + '\u00a0' + num(p.key[c]); }).join(', ');
    }
  }
  function hints(p, step){
    var a = p.a;
    switch(step){
      case 'par': return ['No crossover is the most common result.', 'Look for the two tallest piles.'];
      case 'dco': return ['Two crossovers in one gamete are rare.', p.missing ? 'A class that never appeared counts as 0. That is the smallest.' : 'Look for the two smallest piles.'];
      case 'mid': return p.type === 'middle' ? ['Find the two largest classes and the two smallest.', 'Compare a smallest class with the largest class most like it. Which one gene differs?'] : ['Compare ' + html(a.dco[0]) + ' with the parental class most like it.', 'Exactly one gene should differ. That gene is in the middle.'];
      case 'd1': case 'd2': var k = step === 'd1' ? 1 : 2, q = iv(a, k), x = bit(a.pA, q[0]), y = bit(a.pA, q[1]); return ['The parent had ' + '<i>' + al(a.pA, q[0]) + '</i> with <i>' + al(a.pA, q[1]) + '</i>. Find every class where they are no longer together.', 'That is four classes, double crossovers included. Add them and divide by ' + num(a.N) + '.'];
      case 'intf': return ['Expected doubles = ' + dec(a.r1, 4) + ' × ' + dec(a.r2, 4) + ' × ' + num(a.N) + '.', 'Interference = 1 − seen ÷ expected. You saw ' + a.D + '.'];
      case 'whole': return ['Largest pair: parental. Smallest pair: double crossovers. They differ at the middle gene.', 'Each distance counts the double crossovers too. Interference = 1 − seen ÷ expected doubles.'];
      default: return ['Start with the doubles: ' + p.r1 + ' × ' + p.r2 + ' × ' + num(p.N) + (p.I ? ', then keep ' + dec(1 - p.I, 2) + ' of them' : '') + '. Split them between two classes.', 'Each distance includes the doubles, so take them away to get the singles. Parentals are the rest.'];
    }
  }

  /* ---------------------------------------------------------------- grading */
  // "12.4", "12.4 cM", "12.4%", "0.124" all say the same distance
  function readNum(raw, parse){ var t = String(raw == null ? '' : raw).trim().replace(/\s*(cm|centimorgans?|map units?|m\.?u\.?|%|offspring)\s*$/i, '').replace(/,(?=\d{3}\b)/g, ''); if(!t) return null; var v = parse ? parse(t) : Number(t); return v == null || !isFinite(v) ? null : v; }
  // a typed unit settles it: "0.5 cM" is half a centimorgan, never 50
  function hasUnit(raw){ return /(cm|centimorgans?|map units?|m\.?u\.?|%)\s*$/i.test(String(raw == null ? '' : raw).trim()); }
  function same(a, b, tol){ return Math.abs(a - b) <= tol + 1e-9; }
  function gradePair(p, step, pick){
    if(!pick || pick.length !== 2) return { ok: false, blank: true, why: ['Tap two jars first.'] };
    var a = p.a, want = step === 'par' ? a.par : a.dco;
    if(want.indexOf(pick[0]) > -1 && want.indexOf(pick[1]) > -1) return { ok: true, why: [] };
    var sh = [0, 1, 2].filter(function(g){ return bit(pick[0], g) === bit(pick[1], g); });
    if(step === 'dco' && a.par.indexOf(pick[0]) > -1 && a.par.indexOf(pick[1]) > -1) return { ok: false, why: ['Those are the parental classes. Double crossovers are the rarest.'] };
    if(step === 'dco' && p.missing && pick.some(function(c){ return p.counts[c]; })) return { ok: false, why: ['Two classes never appeared at all. A count of 0 is the smallest.'] };
    if(sh.length) return { ok: false, why: ['These two share ' + sh.map(function(g){ return '<i>' + al(pick[0], g) + '</i>'; }).join(' and ') + '. The two classes of a pair are mirror images: they differ at every gene.'] };
    return { ok: false, why: [step === 'par' ? 'Another pair is larger. Parental classes are the most common.' : 'Another pair is smaller. Double crossovers are the rarest.'] };
  }
  function gradeMid(p, g){
    if(g == null) return { ok: false, blank: true, why: ['Pick a gene first.'] };
    var a = p.a; if(g === a.mid) return { ok: true, why: [] };
    return { ok: false, why: ['If ' + gene(g) + ' were in the middle, ' + html(flip(a.pA, g)) + ' and ' + html(7 - flip(a.pA, g)) + ' would be the rarest classes. Here they are ' + p.counts[flip(a.pA, g)] + ' and ' + p.counts[7 - flip(a.pA, g)] + '.'] };
  }
  function gradeDist(p, k, x, unit){
    var a = p.a, R = k === 1 ? a.R1 : a.R2, N = a.N, v = 100 * R / N, t = 0.051;
    if(x == null) return { ok: false, blank: true, why: ['Type a number in cM.'] };
    if(same(x, v, t) || (!unit && same(100 * x, v, t))) return { ok: true, why: [] };
    var y = x < 1 && !unit ? 100 * x : x;
    if(a.D && same(y, 100 * (R - a.D) / N, t)) return { ok: false, why: ['You left out the double crossovers. Each one had a crossover here too, so add them.'] };
    if(same(y, 100 * (k === 1 ? a.R2 : a.R1) / N, t)) return { ok: false, why: ['That is the other interval. Here, look for classes where the alleles of ' + gene(iv(a, k)[0]) + ' and ' + gene(iv(a, k)[1]) + ' are no longer together.'] };
    if(same(y, 100 * a.outer, t)) return { ok: false, why: ['That is the distance between the two outer genes. Use only ' + ivText(a, k) + '.'] };
    if(same(x, R, 0.5)) return { ok: false, why: ['That is the number of recombinants. Divide it by ' + num(N) + ' and multiply by 100.'] };
    if(same(y, 50 * R / N, t)) return { ok: false, why: ['That is half of them. Each kind of crossover makes two mirror classes.'] };
    if(same(y, 100 - v, t)) return { ok: false, why: ['That is the share that kept the parent’s combination. Count the recombinants instead.'] };
    if(y !== v && same(y, Math.round(v), 1e-6)) return { ok: false, blank: true, why: ['Close. Give one decimal, such as 8.3.'] };
    return { ok: false, why: ['Not this one. Add the four classes where ' + gene(iv(a, k)[0]) + ' and ' + gene(iv(a, k)[1]) + ' were separated, then divide by ' + num(N) + '.'] };
  }
  function gradeIntf(p, x){
    var a = p.a, t = 0.0151;
    if(x == null) return { ok: false, blank: true, why: ['Type a number, such as 0.35.'] };
    if(same(x, a.interf, t) || (x > 1.5 && same(x / 100, a.interf, t))) return { ok: true, why: [] };
    if(same(x, a.coin, t)) return { ok: false, why: ['That is the coefficient of coincidence, seen ÷ expected. Interference is 1 minus it.'] };
    if(a.D){
      var s1 = (a.R1 - a.D) / a.N, s2 = (a.R2 - a.D) / a.N;
      if(same(x, 1 - a.D / (s1 * s2 * a.N), t)) return { ok: false, why: ['Your two distances leave out the double crossovers, so the expected number is too small.'] };
      if(same(x, 1 - a.D / 2 / a.expD, t)) return { ok: false, why: ['You used only one of the two double crossover classes. Add both.'] };
    }
    return { ok: false, why: ['Not this one. Expected doubles = ' + dec(a.r1, 4) + ' × ' + dec(a.r2, 4) + ' × ' + num(a.N) + '. Then 1 − seen ÷ expected.'] };
  }
  // whole: { mid, d1, d2, i }. The fields name the gene pairs once a middle gene is picked.
  function gradeWhole(p, x){
    if(x.mid == null || x.d1 == null || x.d2 == null || x.i == null) return { ok: false, blank: true, why: ['Pick the middle gene and fill in all three numbers.'] };
    var m = gradeMid(p, x.mid); if(!m.ok) return { ok: false, why: m.why, bad: ['mid'] };
    var w = [], bad = [], q = [['d1', gradeDist(p, 1, x.d1, x.u1)], ['d2', gradeDist(p, 2, x.d2, x.u2)], ['i', gradeIntf(p, x.i)]];
    q.forEach(function(y, i){ if(!y[1].ok){ bad.push(y[0]); w.push('<b>' + (i < 2 ? ivText(p.a, i + 1) : 'Interference') + ':</b> ' + y[1].why[0]); } });
    var soft = q.filter(function(y){ return !y[1].ok; }).every(function(y){ return y[1].blank; });
    return { ok: !w.length, blank: !!w.length && soft, why: w, bad: bad };
  }
  function gradeBack(p, l){
    if(l.some(function(x){ return x == null; })) return { ok: false, blank: true, why: ['Type a number for all four classes.'] };
    var bad = [], w = [], K = kindProbs(p.m);
    p.ask.forEach(function(c, i){ if(!same(l[i], p.key[c], 0.5)) bad.push(i); });
    if(!bad.length) return { ok: true, why: [] };
    if(p.ask.every(function(c, i){ return same(l[i], 2 * p.key[c], 0.5); })) return { ok: false, bad: bad, why: ['Those are the totals for each pair. Split each one between its two mirror classes.'] };
    bad.forEach(function(i){
      var c = p.ask[i], k = kind(c, p.pA, p.order), n = '<b>' + html(c, p.order) + ':</b> ';
      if(k === 3) w.push(n + (p.I && same(l[i], p.r1 * p.r2 * p.N / 2, 0.5) ? 'interference is missing. Only ' + dec(1 - p.I, 2) + ' of the doubles happen.' : 'this is a double crossover. Multiply the two distances first.'));
      else if(k) w.push(n + (same(l[i], (k === 1 ? p.r1 : p.r2) * p.N / 2, 0.5) ? 'the distance includes the doubles. Take them away.' : 'this is a single crossover from ' + gene(p.order[k - 1]) + ' to ' + gene(p.order[k]) + '.'));
      else w.push(n + 'this is parental, the rest once all crossovers are taken away.');
    });
    return { ok: false, bad: bad, why: w };
  }

  /* ---------------------------------------------------------------- Explore: genes at places on a chromosome (cM) */
  var MAX = 42, GAP = 6;
  function orderOf(at){ return [0, 1, 2].sort(function(a, b){ return at[a] - at[b]; }); }
  function mapOf(at){ var o = orderOf(at); return { order: o, pA: 7, r1: (at[o[1]] - at[o[0]]) / 100, r2: (at[o[2]] - at[o[1]]) / 100, coin: 1 }; }
  // the nearest place gene g may sit: GAP from the other two, on the chromosome. dir: only that way.
  function place(at, g, v, dir){
    var best = null, o = [0, 1, 2].filter(function(i){ return i !== g; });
    for(var x = 0; x <= MAX; x++){
      if(o.some(function(i){ return Math.abs(at[i] - x) < GAP; }) || (dir && (x - at[g]) * dir <= 0)) continue;
      if(best == null || Math.abs(x - v) < Math.abs(best - v)) best = x;
    }
    return best;
  }
  // an offspring is three fixed draws; which class it is depends on where the genes sit
  function draw(r){ return { u: r(), v: r(), s: r() < 0.5 ? 0 : 1 }; }
  function classAt(o, m){ return classOf(o.u < m.r1, o.v < m.r2, o.s, m.pA, m.order); }

  M.register('threePointMapper', { GENES: GENES, TYPES: TYPES, STEPS: STEPS, MAX: MAX, GAP: GAP, bit: bit, al: al, text: text, html: html, gene: gene, looks: looks, flip: flip, diff: diff, kind: kind,
    classOf: classOf, kindProbs: kindProbs, expected: expected, sum: sum, pairs: pairs, analyse: analyse, recClasses: recClasses, cm: cm, num: num, dec: dec, generate: generate,
    ask: ask, why: why, answer: answer, hints: hints, distLine: distLine, iv: iv, ivText: ivText, readNum: readNum, hasUnit: hasUnit, gradePair: gradePair, gradeMid: gradeMid, gradeDist: gradeDist, gradeIntf: gradeIntf, gradeWhole: gradeWhole, gradeBack: gradeBack,
    orderOf: orderOf, mapOf: mapOf, place: place, draw: draw, classAt: classAt });
})(typeof window !== 'undefined' ? window : globalThis);
