/* Ecology calculations: EcoCalc (docs/college-courses-3.md). Pure, no DOM; runs in the browser and in node.

   A recipe is { fn, args, pick? }: fn names one of the functions below, args its arguments (an argument may itself be a recipe, and
   a fraction may be typed "3/4"), pick a path into an object result.
     Growth      expGrow(N0, r, t) geoGrow(N0, lambda, t) rFromLambda lambdaFromR rFromCounts(N0, N, t) doubling(r)
                 logisticRate(r, N, K) logistic(N0, r, K, t) markRecapture(marked, caught, recaptured) chapman(same)
     Diversity   shannon(counts), natural log; simpsonD = sum p^2; simpsonIndex = 1 - D; inverseSimpson; species(c, A, z)
     Energy      transferPct(level, level below) q10(rate1, rate2, t1, t2) decay(n, half life, t) age(n0, n, half life)
                 evenness(counts) = H / ln S; jaccard(shared, a, b) sorensen(same) betaWhittaker(gamma, alpha) brayCurtis([..], [..])
     Life tables R0life(lx, mx) genTime(lx, mx, ages?) rApprox(same) = ln R0 / T; eulerR(same) exact; lifeExp(lx) in age steps
                 project(matrix, vector, steps, class?) total or one class (0 first); lambdaMatrix(matrix)
     Species     lvRate(r1, N1, N2, K1, alpha12) lvCoexist1(K1, K2, a12, a21) = equilibrium N1; preyEq(m, a, c) = m/(a c) and
                 predEq(r, a) = r/a for dN/dt = rN - aNP, dP/dt = caNP - mP; typeII(a, h, N) typeIII(a, h, N)
                 epiR0(beta, S, loss) herd(R0) marginal(E, handling, search)
     Space       levins(c, e) = 1 - e/c; islandS(I, E, P) for straight lines; varianceMean([..]); hawkDove(V, C) hamilton(r, b, c)
     Ecosystems  beer(I0, k, z) npp(GPP, R) residence(pool, flux) litter(X0, k, t) msy(r, K) allometry(a, M, b)
     Genetics    alleleFreq hw harmonicN driftHet fst effectiveN(males, females); chiSquare chiTerm df criticalValue pValue
     Arithmetic  add sub mul div pow sqrt exp ln log10 round min max mean([..]) variance([..]) sd([..]) pct(part, whole) */
(function(root){
  'use strict';

  function fail(m){ throw new Error('EcoCalc: ' + m); }
  function num(x, name){ if(typeof x !== 'number' || !isFinite(x)) fail((name || 'argument') + ' must be a finite number, got ' + JSON.stringify(x)); return x; }
  function prob(x, name){ num(x, name); if(x < 0 || x > 1) fail((name || 'probability') + ' must be between 0 and 1, got ' + x); return x; }
  function whole(x, name){ num(x, name); if(x < 0 || Math.floor(x) !== x) fail((name || 'argument') + ' must be a whole number, got ' + x); return x; }
  function list(x, name){ if(!Array.isArray(x) || !x.length) fail((name || 'argument') + ' must be a list of numbers'); x.forEach(function(v){ if(num(v, name) < 0) fail((name || 'argument') + ' cannot be negative'); }); return x; }
  function total(a){ return a.reduce(function(s, v){ return s + v; }, 0); }
  function flat(args){ return args.length === 1 && Array.isArray(args[0]) ? args[0] : [].slice.call(args); }

  /* ------------------------------------------------------------ genotypes */
  /* "Aa Bb" -> [['A','a'],['B','b']]. Genes are split by spaces (";" and "," are read as spaces). */
  function genes(s, name){
    var toks = String(s == null ? '' : s).replace(/[;,]/g, ' ').trim().split(/\s+/).filter(Boolean);
    if(!toks.length) fail((name || 'genotype') + ' is empty');
    return toks.map(function(t){
      var a = t.indexOf('/') > -1 ? t.split('/') : t.length === 2 ? [t[0], t[1]] : null;
      if(!a || a.length !== 2 || !a[0] || !a[1]) fail('"' + t + '" is not a genotype: write two alleles ("Aa"), or "C1/C2" for longer names');
      return a;
    });
  }
  function isWild(x){ return x === '_' || x === '-'; }
  function parent(s, name){
    var g = genes(s, name);
    g.forEach(function(p){ if(isWild(p[0]) || isWild(p[1])) fail((name || 'parent') + ' needs both alleles of every gene, got "' + s + '"'); });
    return g;
  }
  /* The gene an allele belongs to: its letters without case ("A" and "a", "C1" and "C2"). */
  function locus(a){ return a.replace(/[^A-Za-z].*$/, '').toLowerCase() || a; }
  function sameGene(p, q){ return p.some(function(x){ return q.some(function(y){ return locus(x) === locus(y); }); }); }
  function pairs(p, q){ var out = []; p.forEach(function(x){ q.forEach(function(y){ out.push([x, y]); }); }); return out; }
  function crossProb(p1, p2, target){
    var A = parent(p1, 'the first parent'), B = parent(p2, 'the second parent'), T = genes(target, 'the target');
    if(A.length !== B.length) fail('the parents "' + p1 + '" and "' + p2 + '" do not have the same genes');
    A.forEach(function(g, i){ if(!sameGene(g, B[i])) fail('the parents list their genes in a different order ("' + p1 + '", "' + p2 + '")'); });
    var used = {};
    return T.reduce(function(acc, t){
      var known = t.filter(function(x){ return !isWild(x); });
      if(!known.length) return acc;   // "__": any genotype
      var i = -1;
      A.forEach(function(g, k){ if(i < 0 && !used[k] && sameGene(known, g.concat(B[k]))) i = k; });
      if(i < 0) fail('the target "' + target + '" names a gene the parents do not have, or names it twice');
      used[i] = 1;
      var all = A[i].concat(B[i]);
      known.forEach(function(x){ if(all.indexOf(x) < 0 && all.every(function(y){ return locus(y) !== locus(x); })) fail('allele "' + x + '" is not one of this gene\'s'); });
      var ps = pairs(A[i], B[i]), hit = ps.filter(function(o){
        return known.length === 1 ? o.indexOf(known[0]) > -1 : (o[0] === t[0] && o[1] === t[1]) || (o[0] === t[1] && o[1] === t[0]);
      }).length;
      return acc * hit / ps.length;
    }, 1);
  }
  /* Dominant first, so "aA" and "Aa" are one genotype. */
  function sorted(o){ return o.slice().sort(function(x, y){ var ux = x[0] === x[0].toUpperCase(), uy = y[0] === y[0].toUpperCase(); return ux === uy ? (x < y ? -1 : x > y ? 1 : 0) : ux ? -1 : 1; }); }
  function offspring(p1, p2, kind){
    if(kind != null && kind !== 'phenotype' && kind !== 'genotype') fail('offspring kind must be phenotype or genotype');
    var A = parent(p1), B = parent(p2), out = { '': 1 };
    if(A.length !== B.length) fail('the parents do not have the same genes');
    A.forEach(function(g, i){
      var by = {};
      pairs(g, B[i]).forEach(function(o){
        var s = sorted(o), slash = s[0].length > 1 || s[1].length > 1, k;
        if(kind === 'genotype') k = s.join(slash ? '/' : '');
        else k = s[0][0] !== s[0][0].toLowerCase() ? s[0] + (slash ? '/_' : '_') : s.join(slash ? '/' : '');
        by[k] = (by[k] || 0) + 0.25;
      });
      var next = {};
      Object.keys(out).forEach(function(a){ Object.keys(by).forEach(function(b){ next[a ? a + ' ' + b : b] = out[a] * by[b]; }); });
      out = next;
    });
    return out;
  }
  function hets(x){ return typeof x === 'string' ? parent(x).filter(function(g){ return g[0] !== g[1]; }).length : whole(x, 'the number of heterozygous genes'); }

  /* ------------------------------------------------------------- counting */
  function choose(n, k){
    whole(n, 'n'); whole(k, 'k');
    if(k > n) return 0;
    k = Math.min(k, n - k);
    var r = 1;
    for(var i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r);
  }
  function factorial(n){ whole(n, 'n'); if(n > 170) fail('factorial: n is too large'); var r = 1; for(var i = 2; i <= n; i++) r *= i; return r; }
  function binomial(n, k, p){ whole(n, 'n'); whole(k, 'k'); prob(p, 'p'); if(k > n) fail('binomial: k is larger than n (the order is n, k, p)'); return choose(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k); }
  function multinomial(counts, probs){
    list(counts, 'counts').forEach(function(c){ whole(c, 'a count'); }); list(probs, 'probs');
    if(counts.length !== probs.length) fail('multinomial: one probability per count');
    var t = total(probs);
    if(!(t > 0)) fail('multinomial: the probabilities add to 0');
    if(t < 1 - 1e-9) fail('multinomial: the probabilities add to ' + t + '; give every class (or a ratio such as [9, 3, 3, 1])');
    var left = total(counts), r = 1;
    counts.forEach(function(c, i){ r *= choose(left, c) * Math.pow(probs[i] / t, c); left -= c; });
    return r;
  }

  /* ----------------------------------------------------------- chi-square */
  function chiTerm(o, e){ num(o, 'observed'); if(!(num(e, 'expected') > 0)) fail('an expected count must be above 0'); return (o - e) * (o - e) / e; }
  function chiSquare(obs, ratio){
    list(obs, 'observed'); list(ratio, 'ratio');
    if(obs.length !== ratio.length) fail('chiSquare: one expected value per observed class');
    var n = total(obs), t = total(ratio);
    return obs.reduce(function(s, o, i){ return s + chiTerm(o, n * ratio[i] / t); }, 0);
  }
  function lnGamma(x){
    var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5, s = 1.000000000190015;
    t -= (x + 0.5) * Math.log(t);
    for(var j = 0; j < 6; j++) s += c[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  /* The upper tail of chi-square: 1 - P(df/2, x/2), by series or continued fraction. */
  function pValue(x, k){
    num(x, 'chi-square'); whole(k, 'df');
    if(k < 1) fail('pValue: df must be at least 1');
    if(x <= 0) return 1;
    var a = k / 2, z = x / 2, i, g = lnGamma(a);
    if(z < a + 1){
      var ap = a, sum = 1 / a, del = sum;
      for(i = 0; i < 1000; i++){ ap++; del *= z / ap; sum += del; if(Math.abs(del) < Math.abs(sum) * 1e-15) break; }
      return 1 - sum * Math.exp(-z + a * Math.log(z) - g);
    }
    var b = z + 1 - a, c = 1e300, d = 1 / b, h = d;
    for(i = 1; i < 1000; i++){
      var an = -i * (i - a); b += 2;
      d = an * d + b; if(Math.abs(d) < 1e-300) d = 1e-300;
      c = b + an / c; if(Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d; var dl = d * c; h *= dl;
      if(Math.abs(dl - 1) < 1e-15) break;
    }
    return Math.exp(-z + a * Math.log(z) - g) * h;
  }
  function criticalValue(k, alpha){
    whole(k, 'df'); if(k < 1) fail('criticalValue: df must be at least 1');
    if(!(num(alpha, 'alpha') > 0 && alpha < 1)) fail('criticalValue: alpha must be between 0 and 1 (the order is df, alpha)');
    var lo = 0, hi = 10;
    while(pValue(hi, k) > alpha) hi *= 2;
    for(var i = 0; i < 200; i++){ var m = (lo + hi) / 2; if(pValue(m, k) > alpha) lo = m; else hi = m; }
    return Math.round((lo + hi) / 2 * 1000) / 1000;
  }

  var F = {
    product: function(){ return flat(arguments).reduce(function(a, p){ return a * prob(p); }, 1); },
    sum: function(){ var s = total(flat(arguments).map(function(p){ return prob(p); })); if(s > 1 + 1e-9) fail('sum: the chances add to ' + s + ', more than 1, so they are not exclusive (use add for plain numbers)'); return Math.min(1, s); },
    complement: function(p){ return 1 - prob(p); },
    atLeastOne: function(p, n){ prob(p, 'p'); return 1 - Math.pow(1 - p, whole(n, 'n')); },
    conditional: function(part, all){ prob(part, 'the part'); if(!(prob(all, 'the whole') > 0)) fail('conditional: the whole is 0'); if(part > all + 1e-12) fail('conditional: the part is larger than the whole (the order is part, whole)'); return part / all; },
    choose: choose,
    factorial: factorial,
    binomial: binomial,
    binomialRange: function(n, from, to, p){
      whole(from, 'from'); whole(to, 'to'); if(from > to || to > n) fail('binomialRange: the order is n, from, to, p');
      var s = 0; for(var k = from; k <= to; k++) s += binomial(n, k, p); return s;
    },
    multinomial: multinomial,
    gameteTypes: function(x){ return Math.pow(2, hets(x)); },
    genotypeCount: function(x){ return Math.pow(3, hets(x)); },
    phenotypeCount: function(x){ return Math.pow(2, hets(x)); },
    crossProb: crossProb,
    offspring: offspring,
    ratioExpected: function(n, ratio, i){
      num(n, 'the total'); list(ratio, 'ratio'); whole(i, 'index');
      if(i >= ratio.length) fail('ratioExpected: the index counts from 0, and the ratio has ' + ratio.length + ' classes');
      return n * ratio[i] / total(ratio);
    },
    chiTerm: chiTerm,
    chiSquare: chiSquare,
    df: function(classes, estimated){ var d = whole(classes, 'classes') - 1 - whole(estimated == null ? 0 : estimated, 'estimated'); if(d < 1) fail('df: ' + d + ' degrees of freedom'); return d; },
    criticalValue: criticalValue,
    pValue: pValue,
    add: function(){ return total(flat(arguments).map(function(x){ return num(x); })); },
    sub: function(a, b){ return num(a) - num(b); },
    mul: function(){ return flat(arguments).reduce(function(a, x){ return a * num(x); }, 1); },
    div: function(a, b){ if(num(b) === 0) fail('div: division by 0'); return num(a) / b; },
    pow: function(a, b){ return Math.pow(num(a), num(b)); },
    round: function(a, d){ var k = Math.pow(10, d || 0); return Math.round(num(a) * k) / k; },
    min: function(){ return Math.min.apply(null, flat(arguments).map(function(x){ return num(x); })); },
    max: function(){ return Math.max.apply(null, flat(arguments).map(function(x){ return num(x); })); }
  };

  /* ------------------------------------------------------------ linkage (Chapter 6) */
  function rf(r){ num(r, 'recombination frequency'); if(r < 0 || r > 0.5) fail('a recombination frequency is between 0 and 0.5, got ' + r); return r; }
  // Testcross classes [["A B C", 412], ...] (the gamete from the heterozygous parent) for exactly three genes.
  // Parental = the largest reciprocal pair, double crossovers = the smallest; the gene that switches is in the middle.
  function threePoint(classes){
    if(!Array.isArray(classes) || !classes.length) fail('threePoint: give [["A B C", count], ...]');
    var by = {}, n = 0;
    classes.forEach(function(c){
      var g = String(c[0]).trim().split(/\s+/), k = whole(c[1], 'count');
      if(g.length !== 3) fail('threePoint: "' + c[0] + '" is not three alleles');
      by[g.join(' ')] = (by[g.join(' ')] || 0) + k; n += k;
    });
    var al = [0, 1, 2].map(function(i){ var s = {}; Object.keys(by).forEach(function(x){ s[x.split(' ')[i]] = 1; }); var a = Object.keys(s); if(a.length !== 2) fail('threePoint: gene ' + (i + 1) + ' needs two alleles'); return a; });
    function flip(x){ return x.split(' ').map(function(a, i){ return al[i][0] === a ? al[i][1] : al[i][0]; }).join(' '); }
    var pairs = [], seen = {};
    [0, 1].forEach(function(b){ [0, 1].forEach(function(c){ var x = [al[0][0], al[1][b], al[2][c]].join(' '); if(!seen[x]){ seen[x] = 1; pairs.push([x, (by[x] || 0) + (by[flip(x)] || 0)]); } }); });
    pairs.sort(function(a, b){ return b[1] - a[1]; });
    if(pairs[0][1] === pairs[1][1] || pairs[2][1] === pairs[3][1]) fail('threePoint: the parental or double crossover pair is tied');
    var P = pairs[0][0].split(' '), D = pairs[3][0].split(' '), d = [0, 1, 2].filter(function(i){ return P[i] !== D[i]; });
    var mid = d.length === 1 ? d[0] : [0, 1, 2].filter(function(i){ return d.indexOf(i) < 0; })[0];
    var out = [0, 1, 2].filter(function(i){ return i !== mid; });
    function rec(i, j){ var s = 0; pairs.forEach(function(p){ var x = p[0].split(' '); if((x[i] === P[i]) !== (x[j] === P[j])) s += p[1]; }); return s / n; }
    var r1 = rec(out[0], mid), r2 = rec(mid, out[1]), dco = pairs[3][1], exp = r1 * r2 * n;
    return { total: n, middle: mid, r1: r1, r2: r2, d1: 100 * r1, d2: 100 * r2, length: 100 * (r1 + r2), outer: 100 * rec(out[0], out[1]), parental: pairs[0][1], dco: dco, expectedDco: exp, coincidence: dco / exp, interference: 1 - dco / exp };
  }
  function lod(rec, non, t){
    whole(rec, 'recombinants'); whole(non, 'nonrecombinants'); rf(t);
    if(t === 0 && rec > 0) fail('lod: theta 0 is impossible once a recombinant is seen');
    return (rec ? rec * Math.log(t) : 0) / Math.LN10 + non * Math.log(1 - t) / Math.LN10 + (rec + non) * Math.log(2) / Math.LN10;
  }
  /* ------------------------------------------------------------ populations (Chapter 12) */
  function three(c, name){ list(c, name); if(c.length !== 3) fail(name + ': three genotype values, in the order AA, Aa, aa'); return c; }
  function freqA(c){ three(c, 'genotype counts'); return (2 * c[0] + c[1]) / (2 * total(c)); }
  function hw(p){ prob(p, 'p'); return { AA: p * p, Aa: 2 * p * (1 - p), aa: (1 - p) * (1 - p) }; }
  function wbar(p, w){ three(w, 'fitness'); var h = hw(p); return h.AA * w[0] + h.Aa * w[1] + h.aa * w[2]; }
  function mean(a){ list(a, 'values'); return total(a) / a.length; }
  function variance(a){ var m = mean(a); if(a.length < 2) fail('variance needs two values or more'); return total(a.map(function(x){ return (x - m) * (x - m); })) / (a.length - 1); }

  var G = {
    /* linkage */
    mapDistance: function(rec, n){ whole(rec, 'recombinants'); whole(n, 'total'); return 100 * rf(rec / n); },                // cM by the plain count
    linkedClass: function(n, r, kind){ rf(r); if(kind !== 'parental' && kind !== 'recombinant') fail('linkedClass: kind is "parental" or "recombinant"'); return num(n) * (kind === 'parental' ? (1 - r) / 2 : r / 2); }, // ONE of the two classes; n = 1 gives its chance
    threePoint: threePoint,                                                                                                  // object: use pick
    expectedDco: function(n, r1, r2){ return num(n) * rf(r1) * rf(r2); },
    coincidence: function(seen, n, r1, r2){ return num(seen) / (num(n) * rf(r1) * rf(r2)); },
    interference: function(seen, n, r1, r2){ return 1 - num(seen) / (num(n) * rf(r1) * rf(r2)); },
    haldane: function(r){ rf(r); if(r === 0.5) fail('haldane: 0.5 has no finite distance'); return -50 * Math.log(1 - 2 * r); },          // r to cM
    haldaneR: function(cM){ return 0.5 * (1 - Math.exp(-2 * num(cM) / 100)); },                                              // cM to r
    kosambi: function(r){ rf(r); if(r === 0.5) fail('kosambi: 0.5 has no finite distance'); return 25 * Math.log((1 + 2 * r) / (1 - 2 * r)); },
    lod: lod,                                                                                                                // phase known
    lodPhaseUnknown: function(a, b, t){ return Math.log((Math.pow(10, lod(a, b, t)) + Math.pow(10, lod(b, a, t))) / 2) / Math.LN10; },
    /* bacteria, phage, molecules */
    titer: function(count, dilution, mL){ if(!(num(dilution) > 0 && dilution <= 1)) fail('titer: the dilution is a fraction such as 0.000001'); return num(count) / (dilution * num(mL)); },
    cotransduction: function(both, all){ if(num(both) > num(all)) fail('cotransduction: the order is both, all selected'); return both / all; },
    phageRf: function(wildOnSelective, allOnPermissive){ return 2 * num(wildOnSelective) / num(allOnPermissive); },           // double mutants are not seen, so × 2
    poisson: function(k, m){ whole(k, 'k'); return Math.exp(-num(m, 'mean')) * Math.pow(m, k) / factorial(k); },
    pcrCopies: function(start, cycles){ return num(start) * Math.pow(2, whole(cycles, 'cycles')); },
    /* populations */
    alleleFreq: function(AA, Aa, aa){ return freqA([AA, Aa, aa]); },                                                         // frequency of A from counts
    hw: function(p){ return hw(p); },                                                                                        // { AA, Aa, aa }: use pick
    hwQ: function(aa){ return Math.sqrt(prob(aa, 'the frequency of aa')); },
    hwCarrier: function(aa){ var q = Math.sqrt(prob(aa)); return 2 * q * (1 - q); },
    hwCarrierUnaffected: function(aa){ var q = Math.sqrt(prob(aa)); return 2 * q / (1 + q); },                               // carrier chance once known to be unaffected
    hwChiSquare: function(counts){ var p = freqA(counts), n = total(counts), h = hw(p); return chiSquare(counts, [h.AA * n, h.Aa * n, h.aa * n]); }, // df 1
    inbredHet: function(p, f){ prob(p); prob(f, 'F'); return 2 * p * (1 - p) * (1 - f); },
    inbredHom: function(q, f){ prob(q); prob(f, 'F'); return q * q + q * (1 - q) * f; },
    inbreedingF: function(paths){ return total(list(paths, 'paths').map(function(n){ return Math.pow(0.5, whole(n)); })); },   // people in each loop, the inbred child left out; ancestors not inbred
    fFromHet: function(seen, expected){ return 1 - num(seen) / num(expected); },
    selfingHet: function(h0, g){ return prob(h0) * Math.pow(0.5, whole(g, 'generations')); },
    migrate: function(p, pm, m){ return prob(p) * (1 - prob(m, 'm')) + prob(pm) * m; },
    driftHet: function(h0, N, g){ return prob(h0) * Math.pow(1 - 1 / (2 * num(N)), whole(g, 'generations')); },
    effectiveN: function(males, females){ return 4 * num(males) * num(females) / (males + females); },
    meanFitness: function(p, w){ return wbar(p, w); },                                                                       // w = [wAA, wAa, waa]
    selectNext: function(p, w){ var h = hw(p); return (h.AA * w[0] + h.Aa * w[1] / 2) / wbar(p, w); },                        // next frequency of A
    hetAdvantage: function(s, t){ return prob(t, 't') / (prob(s, 's') + t); },                                               // equilibrium A when wAA = 1 - s, waa = 1 - t
    balanceRecessive: function(mu, s){ return Math.sqrt(prob(mu) / prob(s)); },
    balanceDominant: function(mu, s){ return prob(mu) / prob(s); },
    /* evolution: Fst, selection over time, molecular change, behavior, dating */
    fst: function(ht, hs){ return (prob(ht, 'HT') - prob(hs, 'HS')) / ht; },
    nmFromFst: function(f){ return (1 / prob(f, 'FST') - 1) / 4; },                                                          // island model
    harmonicN: function(){ var a = flat(arguments); return a.length / total(a.map(function(n){ return 1 / num(n); })); },     // Ne over changing sizes
    selectFor: function(p, w, g){ for(var i = 0; i < whole(g, 'generations'); i++){ var h = hw(p); p = (h.AA * w[0] + h.Aa * w[1] / 2) / wbar(p, w); } return p; },
    jukesCantor: function(p){ if(prob(p, 'the share of sites that differ') >= 0.75) fail('jukesCantor: 0.75 or more is saturated'); return -0.75 * Math.log(1 - 4 * p / 3); },
    clockAge: function(d, rate){ return num(d) / (2 * num(rate)); },                                                          // two lineages, so 2 rt
    neutralHet: function(N, mu){ var t = 4 * num(N) * num(mu); return t / (1 + t); },                                         // infinite alleles
    ldR2: function(pAB, pA, pB){ var d = prob(pAB) - prob(pA) * prob(pB); return d * d / (pA * (1 - pA) * pB * (1 - pB)); },
    ldDecay: function(d, r, g){ return num(d) * Math.pow(1 - prob(r, 'r'), whole(g, 'generations')); },
    hamilton: function(r, b, c){ return prob(r, 'relatedness') * num(b) - num(c); },                                          // favored above 0
    hawkDove: function(v, c){ return num(v) >= num(c) ? 1 : v / c; },                                                         // share of hawks at the stable point
    decay: function(n, half, t){ return num(n) * Math.pow(0.5, num(t) / num(half)); },
    age: function(n0, n, half){ return num(half) * Math.log(num(n0) / num(n)) / Math.LN2; },
    sqrt: function(a){ return Math.sqrt(num(a)); }, exp: function(a){ return Math.exp(num(a)); }, ln: function(a){ return Math.log(num(a)); }, log10: function(a){ return Math.log(num(a)) / Math.LN10; },
    /* quantitative traits */
    mean: mean, variance: variance, sd: function(a){ return Math.sqrt(variance(a)); },                                       // sample variance, n - 1
    broadH: function(vg, ve){ return num(vg) / (num(vg) + num(ve)); },
    narrowH: function(va, vp){ return num(va) / num(vp); },
    response: function(h2, S){ return prob(h2, 'heritability') * num(S); },
    realizedH: function(R, S){ return num(R) / num(S); },
    extremeFraction: function(genes){ return Math.pow(0.25, whole(genes, 'genes')); },                                       // F2 like one parent, additive genes
    ldD: function(pAB, pA, pB){ return prob(pAB) - prob(pA) * prob(pB); }
  };
  Object.keys(G).forEach(function(k){ if(F[k]) fail('recipe name used twice: ' + k); F[k] = G[k]; });

  function pos(x, name){ if(!(num(x, name) > 0)) fail((name || 'argument') + ' must be above 0, got ' + x); return x; }
  function nonneg(x, name){ if(num(x, name) < 0) fail((name || 'argument') + ' cannot be negative, got ' + x); return x; }
  /* Ecology */
  F.pct = function(a, b){ return 100 * num(a) / pos(b); };
  F.expGrow = function(N0, r, t){ return pos(N0, 'N0') * Math.exp(num(r, 'r') * num(t, 't')); };
  F.geoGrow = function(N0, lam, t){ return pos(N0, 'N0') * Math.pow(pos(lam, 'lambda'), num(t, 't')); };
  F.rFromLambda = function(lam){ return Math.log(pos(lam, 'lambda')); };
  F.lambdaFromR = function(r){ return Math.exp(num(r, 'r')); };
  F.rFromCounts = function(N0, N, t){ return Math.log(pos(N) / pos(N0)) / pos(t, 't'); };
  F.doubling = function(r){ return Math.LN2 / pos(r, 'r'); };
  F.logisticRate = function(r, N, K){ return num(r, 'r') * nonneg(N, 'N') * (1 - N / pos(K, 'K')); };
  F.logistic = function(N0, r, K, t){ return pos(K, 'K') / (1 + (K / pos(N0, 'N0') - 1) * Math.exp(-num(r, 'r') * num(t, 't'))); };
  F.markRecapture = function(M, C, R){ return pos(M, 'marked') * pos(C, 'caught') / pos(R, 'recaptured'); };
  F.chapman = function(M, C, R){ return (pos(M) + 1) * (pos(C) + 1) / (nonneg(R) + 1) - 1; };
  F.shannon = function(counts){ var n = total(list(counts, 'counts')); return total(counts.map(function(c){ var p = c / n; return p > 0 ? -p * Math.log(p) : 0; })); };
  F.simpsonD = function(counts){ var n = total(list(counts, 'counts')); return total(counts.map(function(c){ return c * c / (n * n); })); };
  F.simpsonIndex = function(counts){ return 1 - F.simpsonD(counts); };
  F.inverseSimpson = function(counts){ return 1 / F.simpsonD(counts); };
  F.q10 = function(r1, r2, t1, t2){ return Math.pow(pos(r2) / pos(r1), 10 / (num(t2) - num(t1))); };
  F.transferPct = function(up, down){ return 100 * nonneg(up) / pos(down); };
  F.species = function(c, A, z){ return pos(c) * Math.pow(pos(A, 'area'), num(z, 'z')); };

  F.evenness = function(counts){ var s = counts.filter(function(c){ return c > 0; }).length; if(s < 2) fail('evenness needs 2 species'); return F.shannon(counts) / Math.log(s); };
  F.jaccard = function(shared, a, b){ return nonneg(shared) / (nonneg(a) + nonneg(b) - shared); };
  F.sorensen = function(shared, a, b){ return 2 * nonneg(shared) / (nonneg(a) + nonneg(b)); };
  F.betaWhittaker = function(gamma, alpha){ return pos(gamma) / pos(alpha); };
  F.brayCurtis = function(a, b){ if(a.length !== b.length) fail('brayCurtis: two lists of the same length'); return total(a.map(function(x, i){ return Math.abs(num(x) - num(b[i])); })) / total(a.concat(b)); };
  /* life table: lx survivorship, mx daughters per female, ages x = 0, 1, 2 ... unless given */
  function lt(lx, mx){ if(!Array.isArray(lx) || !Array.isArray(mx) || lx.length !== mx.length) fail('life table: lx and mx need the same length'); return lx.map(function(l, i){ return nonneg(l) * nonneg(mx[i]); }); }
  F.R0life = function(lx, mx){ return total(lt(lx, mx)); };
  F.genTime = function(lx, mx, x){ var a = lt(lx, mx); return total(a.map(function(v, i){ return v * (x ? num(x[i]) : i); })) / total(a); };
  F.rApprox = function(lx, mx, x){ return Math.log(F.R0life(lx, mx)) / F.genTime(lx, mx, x); };
  F.eulerR = function(lx, mx, x){ var a = lt(lx, mx), lo = -5, hi = 5; for(var k = 0; k < 200; k++){ var m = (lo + hi) / 2, s = total(a.map(function(v, i){ return v * Math.exp(-m * (x ? x[i] : i)); })); if(s > 1) lo = m; else hi = m; } return (lo + hi) / 2; };
  F.lifeExp = function(lx){ var e = 0; for(var i = 0; i < lx.length; i++) e += (num(lx[i]) + (i + 1 < lx.length ? num(lx[i + 1]) : 0)) / 2; return e / pos(lx[0]); };
  /* Leslie or stage matrix: rows, then a vector */
  F.project = function(M, n, t, i){ var v = n.slice(); for(var k = 0; k < (t == null ? 1 : whole(t)); k++) v = M.map(function(r){ return total(r.map(function(a, j){ return num(a) * v[j]; })); }); return i == null ? total(v) : v[whole(i)]; };
  F.lambdaMatrix = function(M){ var v = M.map(function(){ return 1; }), sum = 0, logs = 0, n = 4000; for(var k = 0; k < n; k++){ v = M.map(function(r){ return total(r.map(function(a, j){ return num(a) * v[j]; })); }); sum = total(v); if(!(sum > 0)) fail('lambdaMatrix: the population dies out'); if(k >= n / 2) logs += Math.log(sum); v = v.map(function(x){ return x / sum; }); } return Math.exp(logs / (n / 2)); };
  F.lvRate = function(r, N1, N2, K, alpha){ return num(r) * nonneg(N1) * (1 - (N1 + num(alpha, 'alpha') * nonneg(N2)) / pos(K)); };
  F.lvCoexist1 = function(K1, K2, a12, a21){ return (pos(K1) - num(a12) * pos(K2)) / (1 - num(a12) * num(a21)); };
  F.preyEq = function(m, a, c){ return pos(m) / (pos(a) * pos(c)); };
  F.predEq = function(r, a){ return pos(r) / pos(a); };
  F.typeII = function(a, h, N){ return pos(a) * nonneg(N) / (1 + a * nonneg(h) * N); };
  F.typeIII = function(a, h, N){ return pos(a) * N * N / (1 + a * nonneg(h) * N * N); };
  F.levins = function(c, e){ return 1 - num(e, 'e') / pos(c, 'c'); };
  F.islandS = function(I, E, P){ return pos(I) * pos(P) / (I + pos(E)); };
  F.epiR0 = function(beta, S, loss){ return pos(beta) * pos(S) / pos(loss); };
  F.herd = function(R0){ if(!(num(R0) > 1)) fail('herd: R0 must be above 1'); return 1 - 1 / R0; };
  F.marginal = function(E, h, s){ return nonneg(E) / (nonneg(h) + nonneg(s)); };
  F.beer = function(I0, k, z){ return pos(I0) * Math.exp(-nonneg(k) * nonneg(z)); };
  F.npp = function(gpp, r){ return num(gpp) - num(r); };
  F.residence = function(pool, flux){ return pos(pool) / pos(flux); };
  F.litter = function(X0, k, t){ return pos(X0) * Math.exp(-nonneg(k) * nonneg(t)); };
  F.msy = function(r, K){ return pos(r) * pos(K) / 4; };
  F.allometry = function(a, M, b){ return pos(a) * Math.pow(pos(M), num(b)); };
  F.varianceMean = function(xs){ return variance(xs) / mean(xs); };

  var FNS = Object.keys(F);

  function isRecipe(x){ return x && typeof x === 'object' && !Array.isArray(x) && typeof x.fn === 'string'; }
  function run(recipe){
    if(!isRecipe(recipe)) fail('a recipe is { fn, args, pick? }');
    var f = Object.prototype.hasOwnProperty.call(F, recipe.fn) ? F[recipe.fn] : null;
    if(!f) fail('unknown recipe "' + recipe.fn + '" (one of ' + FNS.join(', ') + ')');
    // "3/4" is the number; a genotype ("Aa", "C1/C2") has letters and stays text.
    var args = (recipe.args || []).map(function a(x){
      if(isRecipe(x)) return evaluate(x);
      if(Array.isArray(x)) return x.map(a);
      var m = typeof x === 'string' && /^\s*(\d+)\s*\/\s*([1-9]\d*)\s*$/.exec(x);
      return m ? +m[1] / +m[2] : x;
    });
    var v = f.apply(null, args);
    if(recipe.pick != null && recipe.pick !== ''){
      // A class name ("A_ bb") is one key, never split; anything else is a dotted path.
      var key = String(recipe.pick), path = v && Object.prototype.hasOwnProperty.call(Object(v), key) ? [key] : key.split('.');
      path.forEach(function(k){ if(v == null || !Object.prototype.hasOwnProperty.call(Object(v), k)) fail('pick "' + recipe.pick + '" is not in the result of ' + recipe.fn); v = v[k]; });
    }
    return v;
  }
  function evaluate(recipe){
    var v = run(recipe);
    if(typeof v !== 'number' || !isFinite(v)) fail('recipe ' + recipe.fn + ' does not give a number' + (v && typeof v === 'object' ? ' (use pick)' : ''));
    return v === 0 ? 0 : Number(v.toPrecision(12));
  }

  root.EcoCalc = { FNS: FNS, evaluate: evaluate, run: run, isRecipe: isRecipe };
  FNS.forEach(function(k){ root.EcoCalc[k] = F[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
