/* Biostatistics calculations: BstCalc (docs/college-courses-3.md). Pure, no DOM; runs in the browser and in node.

   A recipe is { fn, args, pick? }: fn names one of the functions below, args its arguments (an argument may itself be a recipe, and
   a fraction may be typed "3/4"), pick a path into an object result.
     Chance      product sum complement atLeastOne conditional choose factorial binomial(n, k, p) binomialRange poisson(k, mean)
                 normCdf(x, mean, sd) invNorm(p, mean, sd) zscore(x, mean, sd) ppv(prevalence, sens, spec) npv(same)
     Summaries   mean variance sd median cv(%) of [..]; summary([..]) pick n mean sd min q1 med q3 max iqr; se(s, n)
     p and cuts  zP(z, tail) tP(t, df, tail) with tail 'two' (default) 'less' 'greater'; chi2Sf(x, df) fP(F, df1, df2); zCrit(level)
                 tCrit(level, df) chiCrit(alpha, df) fCrit(alpha, df1, df2) tukeyCrit(alpha, groups, df) tukeyP(q, groups, df)
     One, two    t1(mean, mu0, s, n) t2(m1, s1, n1, m2, s2, n2) Welch; pick t se df p.two; pooledT(same) pairedT([..], [..]) pick t df p
                 z1prop z2prop(x1, n1, x2, n2); ci1mean(m, s, n, level) ci2mean ci1prop ci2prop: pick lo hi me; cohenD(m1, m2, s)
     ANOVA       anova([[..], ..]) anovaSummary(means, sds, ns) pick ssb ssw dfb dfw msb msw f p eta2; anova2(cells[a][b]) blocks(rows)
                 hsd(q, msw, n per group) bonferroni(alpha, m) familyError(alpha, m)
     Counts      chiSquare(observed, ratio) df chi2table(rows) pick chi2 df p expected.0.1; mcnemar(b, c) fisher(a, b, c, d) two sided
     2 by 2      a b exposed with, without the outcome; c d unexposed: riskRatio oddsRatio riskDiff nnt ciRR ciOR(.., level) pick lo hi
                 sensitivity(TP, FN) specificity(TN, FP) rate(cases, people, per)
     Lines       regress(xs, ys) pick a b r r2 s seb t df p; predict(xs, ys, x) seFit(xs, ys, x, one new value?) rTest(r, n) spearman
                 adjR2(r2, n, predictors) logit(p) expit(x)
     Ranks       mannU(xs, ys) pick U z p (exact, no ties); signedRank(differences) pick W p; signTest(k, n) kruskal([[..], ..]) pick H p
     Survival    kaplan([[deaths, at risk], ..]) logrank([[d1, n1, d2, n2], ..]) pick chi2 p
     Planning    nMean(sigma, margin, level) nProp(p, margin, level) nTwoMeans(sigma, delta, alpha, power) powerZ(delta, sigma, n, alpha)
     Arithmetic  add sub mul div pow sqrt exp ln log10 round min max mean([..]) variance([..]) sd([..]) pct(part, whole) */
(function(root){
  'use strict';

  function fail(m){ throw new Error('BstCalc: ' + m); }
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
  /* Biostatistics */
  /* The distribution code of AP Statistics (statistics/assets/stat-dist.js), kept in its own scope. Checked against SciPy there. */
  var D = (function(){
    /* ---------------------------------------------------------- special functions */
    var LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    function lgamma(x){
      if(x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
      x -= 1;
      var a = LANCZOS[0], t = x + 7.5;
      for(var i = 1; i < 9; i++) a += LANCZOS[i] / (x + i);
      return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
    }
    // Complementary error function (Cody), relative error about 1e-15.
    function erfc(x){
      var z = Math.abs(x), r;
      if(z < 0.5){
        r = 1 - erfSmall(z);
      } else if(z < 4){
        var P = [3.004592610201616005e2, 4.519189537118729422e2, 3.393208167343436870e2, 1.529892850469404039e2,
          4.316222722205673530e1, 7.211758250883093659e0, 5.641955174789739711e-1, -1.368648573827167067e-7];
        var Q = [3.004592609569832933e2, 7.909509253278980272e2, 9.313540948506096211e2, 6.389802644656311665e2,
          2.775854447439876434e2, 7.700015293522947295e1, 1.278272731962942351e1, 1];
        var num = 0, den = 0;
        for(var i = 7; i >= 0; i--){ num = num * z + P[i]; den = den * z + Q[i]; }
        r = Math.exp(-z * z) * num / den;
      } else {
        var P2 = [-2.99610707703542174e-3, -4.94730910623250734e-2, -2.26956593539686930e-1, -2.78661308609647788e-1, -2.23192459734184686e-2];
        var Q2 = [1.06209230528467918e-2, 1.91308926107829841e-1, 1.05167510706793207e0, 1.98733201817135256e0, 1];
        var zi = 1 / (z * z), n2 = 0, d2 = 0;
        for(var j = 4; j >= 0; j--){ n2 = n2 * zi + P2[j]; d2 = d2 * zi + Q2[j]; }
        r = Math.exp(-z * z) / z * (1 / Math.sqrt(Math.PI) + zi * n2 / d2);
      }
      return x < 0 ? 2 - r : r;
    }
    function erfSmall(z){
      var P = [3.209377589138469473e3, 3.774852376853020208e2, 1.138641541510501556e2, 3.161123743870565597e0, 1.857777061846031527e-1];
      var Q = [2.844236833439170622e3, 1.282616526077372276e3, 2.440246379344441733e2, 2.360129095234412093e1, 1];
      var z2 = z * z, n = 0, d = 0;
      for(var i = 4; i >= 0; i--){ n = n * z2 + P[i]; d = d * z2 + Q[i]; }
      return z * n / d;
    }
    // Regularized lower incomplete gamma P(a, x).
    function gammaP(a, x){
      if(x <= 0) return 0;
      if(x < a + 1){
        var sum = 1 / a, del = sum, ap = a;
        for(var n = 0; n < 1000; n++){ ap++; del *= x / ap; sum += del; if(Math.abs(del) < Math.abs(sum) * 1e-16) break; }
        return sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
      }
      return 1 - gammaQcf(a, x);
    }
    function gammaQcf(a, x){
      var FPMIN = 1e-300, b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
      for(var i = 1; i < 1000; i++){
        var an = -i * (i - a); b += 2;
        d = an * d + b; if(Math.abs(d) < FPMIN) d = FPMIN;
        c = b + an / c; if(Math.abs(c) < FPMIN) c = FPMIN;
        d = 1 / d; var del = d * c; h *= del;
        if(Math.abs(del - 1) < 1e-16) break;
      }
      return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
    }
    function gammaQ(a, x){ return x <= 0 ? 1 : x < a + 1 ? 1 - gammaP(a, x) : gammaQcf(a, x); }
    // Regularized incomplete beta I_x(a, b).
    function betacf(a, b, x){
      var FPMIN = 1e-300, qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
      if(Math.abs(d) < FPMIN) d = FPMIN;
      d = 1 / d; var h = d;
      for(var m = 1; m < 1000; m++){
        var m2 = 2 * m, aa = m * (b - m) * x / ((qam + m2) * (a + m2));
        d = 1 + aa * d; if(Math.abs(d) < FPMIN) d = FPMIN;
        c = 1 + aa / c; if(Math.abs(c) < FPMIN) c = FPMIN;
        d = 1 / d; h *= d * c;
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
        d = 1 + aa * d; if(Math.abs(d) < FPMIN) d = FPMIN;
        c = 1 + aa / c; if(Math.abs(c) < FPMIN) c = FPMIN;
        d = 1 / d; var del = d * c; h *= del;
        if(Math.abs(del - 1) < 1e-16) break;
      }
      return h;
    }
    function betaI(x, a, b){
      if(x <= 0) return 0;
      if(x >= 1) return 1;
      var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
      return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
    }

    /* ---------------------------------------------------------- normal */
    function normCdf(x, mu, sd){
      var z = mu == null ? x : (x - mu) / sd;
      return 0.5 * erfc(-z / Math.SQRT2);
    }
    function normPdf(x, mu, sd){
      mu = mu || 0; sd = sd || 1;
      var z = (x - mu) / sd;
      return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
    }
    // Acklam's rational approximation, then two Newton steps on normCdf.
    function invNorm(p, mu, sd){
      if(!(p > 0 && p < 1)) return p === 0 ? -Infinity : p === 1 ? Infinity : NaN;
      var a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239e0];
      var b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
      var c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0, -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0];
      var d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0, 3.754408661907416e0];
      var q, r, x, pl = 0.02425;
      if(p < pl){ q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      else if(p <= 1 - pl){ q = p - 0.5; r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
      else { q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      for(var i = 0; i < 2; i++){ var e = normCdf(x) - p; x -= e / normPdf(x); }
      return mu == null ? x : mu + sd * x;
    }

    /* ---------------------------------------------------------- t */
    function tCdf(t, df){
      if(!isFinite(t)) return t > 0 ? 1 : 0;
      if(df === Infinity) return normCdf(t);
      var x = df / (df + t * t), tail = 0.5 * betaI(x, df / 2, 0.5);
      return t > 0 ? 1 - tail : tail;
    }
    function tPdf(t, df){
      return Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2) - 0.5 * Math.log(df * Math.PI) - (df + 1) / 2 * Math.log(1 + t * t / df));
    }
    function invT(p, df){
      if(df === Infinity) return invNorm(p);
      if(!(p > 0 && p < 1)) return p === 0 ? -Infinity : p === 1 ? Infinity : NaN;
      // Bisection on a bracket, then Newton polish: robust for small df.
      var lo = -1, hi = 1;
      while(tCdf(lo, df) > p) lo *= 2;
      while(tCdf(hi, df) < p) hi *= 2;
      for(var i = 0; i < 200 && hi - lo > 1e-13 * Math.max(1, Math.abs(lo)); i++){ var mid = (lo + hi) / 2; if(tCdf(mid, df) < p) lo = mid; else hi = mid; }
      var x = (lo + hi) / 2;
      for(var j = 0; j < 2; j++){ var f = tPdf(x, df); if(f > 1e-300) x -= (tCdf(x, df) - p) / f; }
      return x;
    }

    /* ---------------------------------------------------------- chi-square */
    function chi2Cdf(x, df){ return x <= 0 ? 0 : gammaP(df / 2, x / 2); }
    function chi2Sf(x, df){ return x <= 0 ? 1 : gammaQ(df / 2, x / 2); }
    function chi2Pdf(x, df){
      if(x < 0) return 0;
      if(x === 0) return df === 2 ? 0.5 : df < 2 ? Infinity : 0;
      return Math.exp((df / 2 - 1) * Math.log(x) - x / 2 - df / 2 * Math.LN2 - lgamma(df / 2));
    }
    function invChi2(p, df){
      if(!(p > 0 && p < 1)) return p === 0 ? 0 : p === 1 ? Infinity : NaN;
      var lo = 0, hi = Math.max(1, df);
      while(chi2Cdf(hi, df) < p) hi *= 2;
      for(var i = 0; i < 300 && hi - lo > 1e-13 * Math.max(1, hi); i++){ var mid = (lo + hi) / 2; if(chi2Cdf(mid, df) < p) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    }

    /* ---------------------------------------------------------- binomial */
    function lchoose(n, k){ return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1); }
    function binomPmf(k, n, p){
      if(k < 0 || k > n || k !== Math.floor(k)) return 0;
      if(p === 0) return k === 0 ? 1 : 0;
      if(p === 1) return k === n ? 1 : 0;
      if(n <= 60){
        // Exact product for small n: matches the reference sheet's formula.
        var c = 1, kk = Math.min(k, n - k);
        for(var i = 1; i <= kk; i++) c = c * (n - kk + i) / i;
        return c * Math.pow(p, k) * Math.pow(1 - p, n - k);
      }
      return Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
    }
    // P(X <= k).
    function binomCdf(k, n, p){
      if(k < 0) return 0;
      if(k >= n) return 1;
      var s = 0;
      for(var i = 0; i <= Math.floor(k); i++) s += binomPmf(i, n, p);
      return Math.min(1, s);
    }

    /* ---------------------------------------------------------- inference */
    function tails(stat, cdf){
      var less = cdf(stat), greater = 1 - less;
      return { less: less, greater: greater, two: Math.min(1, 2 * Math.min(less, greater)) };
    }
    function crit(level, df){
      var q = 1 - (1 - level) / 2;
      return df == null ? invNorm(q) : invT(q, df);
    }
    function z1prop(phat, p0, n){
      var se = Math.sqrt(p0 * (1 - p0) / n), z = (phat - p0) / se;
      return { z: z, se: se, p: tails(z, normCdf) };
    }
    function z2prop(x1, n1, x2, n2){
      var p1 = x1 / n1, p2 = x2 / n2, pc = (x1 + x2) / (n1 + n2);
      var se = Math.sqrt(pc * (1 - pc) * (1 / n1 + 1 / n2)), z = (p1 - p2) / se;
      return { z: z, se: se, pc: pc, p1: p1, p2: p2, p: tails(z, normCdf) };
    }
    function welchDf(s1, n1, s2, n2){
      var a = s1 * s1 / n1, b = s2 * s2 / n2;
      return (a + b) * (a + b) / (a * a / (n1 - 1) + b * b / (n2 - 1));
    }
    function t1(xbar, mu0, s, n){
      var se = s / Math.sqrt(n), t = (xbar - mu0) / se, df = n - 1;
      return { t: t, se: se, df: df, dfCons: df, p: tails(t, function(v){ return tCdf(v, df); }) };
    }
    function t2(x1, s1, n1, x2, s2, n2){
      var se = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2), t = (x1 - x2) / se, df = welchDf(s1, n1, s2, n2), dfCons = Math.min(n1, n2) - 1;
      return { t: t, se: se, df: df, dfCons: dfCons, p: tails(t, function(v){ return tCdf(v, df); }),
        pCons: tails(t, function(v){ return tCdf(v, dfCons); }) };
    }
    function interval(est, se, c, extra){
      var me = c * se, out = { est: est, lo: est - me, hi: est + me, me: me, crit: c, se: se };
      for(var k in extra) out[k] = extra[k];
      return out;
    }
    function ci1prop(phat, n, level){ return interval(phat, Math.sqrt(phat * (1 - phat) / n), crit(level)); }
    function ci2prop(p1, n1, p2, n2, level){ return interval(p1 - p2, Math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2), crit(level)); }
    function ci1mean(xbar, s, n, level){ var df = n - 1; return interval(xbar, s / Math.sqrt(n), crit(level, df), { df: df }); }
    function ci2mean(x1, s1, n1, x2, s2, n2, level){
      var df = welchDf(s1, n1, s2, n2), dfCons = Math.min(n1, n2) - 1, se = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2);
      var out = interval(x1 - x2, se, crit(level, df), { df: df, dfCons: dfCons });
      out.cons = interval(x1 - x2, se, crit(level, dfCons), { df: dfCons });
      return out;
    }
    function chi2table(obs){
      var R = obs.length, C = obs[0].length, rows = [], cols = [], N = 0, i, j;
      for(i = 0; i < R; i++){ rows[i] = 0; for(j = 0; j < C; j++){ rows[i] += obs[i][j]; } N += rows[i]; }
      for(j = 0; j < C; j++){ cols[j] = 0; for(i = 0; i < R; i++) cols[j] += obs[i][j]; }
      var expected = [], components = [], chi2 = 0, minExpected = Infinity;
      for(i = 0; i < R; i++){
        expected[i] = []; components[i] = [];
        for(j = 0; j < C; j++){
          var e = rows[i] * cols[j] / N, c = (obs[i][j] - e) * (obs[i][j] - e) / e;
          expected[i][j] = e; components[i][j] = c; chi2 += c; if(e < minExpected) minExpected = e;
        }
      }
      var df = (R - 1) * (C - 1);
      return { expected: expected, components: components, chi2: chi2, df: df, p: chi2Sf(chi2, df), rowTotals: rows, colTotals: cols, total: N, minExpected: minExpected };
    }

    /* ---------------------------------------------------------- descriptive */
    function mean(xs){ var s = 0; for(var i = 0; i < xs.length; i++) s += xs[i]; return s / xs.length; }
    function sd(xs){
      var m = mean(xs), s = 0;
      for(var i = 0; i < xs.length; i++) s += (xs[i] - m) * (xs[i] - m);
      return Math.sqrt(s / (xs.length - 1));
    }
    function medianSorted(a){ var n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }
    function summary(xs){
      var a = xs.slice().sort(function(x, y){ return x - y; }), n = a.length, h = Math.floor(n / 2);
      var lower = a.slice(0, h), upper = a.slice(n % 2 ? h + 1 : h);
      var q1 = n > 1 ? medianSorted(lower) : a[0], q3 = n > 1 ? medianSorted(upper) : a[0], iqr = q3 - q1;
      var fences = [q1 - 1.5 * iqr, q3 + 1.5 * iqr];
      return { n: n, mean: mean(a), sd: n > 1 ? sd(a) : 0, min: a[0], q1: q1, med: medianSorted(a), q3: q3, max: a[n - 1],
        iqr: iqr, range: a[n - 1] - a[0], fences: fences,
        outliers: a.filter(function(x){ return x < fences[0] || x > fences[1]; }) };
    }
    function lsrl(xs, ys){
      var n = xs.length, mx = mean(xs), my = mean(ys), sxy = 0, sxx = 0, syy = 0, i;
      for(i = 0; i < n; i++){ sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); }
      var b = sxy / sxx, a = my - b * mx, r = sxy / Math.sqrt(sxx * syy), res = [], sse = 0;
      for(i = 0; i < n; i++){ var e = ys[i] - (a + b * xs[i]); res.push(e); sse += e * e; }
      return { a: a, b: b, r: r, r2: r * r, s: n > 2 ? Math.sqrt(sse / (n - 2)) : NaN, residuals: res,
        predict: function(x){ return a + b * x; } };
    }

    /* ---------------------------------------------------------- the table route
       What a student reads from the reference sheet, so a grader can accept
       it beside the technology value (docs/apstat-spec.md section 7, rule 2).
         ('normal', z)        -> P(Z < z) with z rounded to two decimals (Table A)
         ('tdf', df)          -> the Table B row: df itself up to 30, else the
                                 next row down (40, 50, 60, 80, 100, 1000)
         ('tcrit', level, df) -> t* from that row
         ('tbracket', t, df)  -> [lo, hi] one-tail probabilities from that row
         ('chi2bracket', x, df) -> [lo, hi] upper-tail probabilities (Table C) */
    var TB_ROWS = [40, 50, 60, 80, 100, 1000];
    var TAILS = [0.25, 0.20, 0.15, 0.10, 0.05, 0.025, 0.02, 0.01, 0.005, 0.0025, 0.001, 0.0005];
    function tableDf(df){
      df = Math.floor(df);
      if(df <= 30) return Math.max(1, df);
      var row = 30;
      for(var i = 0; i < TB_ROWS.length; i++) if(TB_ROWS[i] <= df) row = TB_ROWS[i];
      return row;
    }
    function bracket(stat, upper){
      // upper(tailP) -> the critical value with that upper-tail probability.
      var lo = 0, hi = 1;
      for(var i = 0; i < TAILS.length; i++){
        var cv = upper(TAILS[i]);
        if(stat >= cv){ hi = TAILS[i]; lo = i + 1 < TAILS.length ? TAILS[i + 1] : 0; }
      }
      if(hi === 1) lo = TAILS[0];
      return [lo, hi];
    }
    function tableRoute(kind, a, b){
      if(kind === 'normal') return normCdf(Math.round(a * 100) / 100);
      if(kind === 'tdf') return tableDf(a);
      if(kind === 'tcrit') return invT(1 - (1 - a) / 2, tableDf(b));
      if(kind === 'tbracket'){ var d = tableDf(b), t = Math.abs(a); return bracket(t, function(p){ return invT(1 - p, d); }); }
      if(kind === 'chi2bracket') return bracket(a, function(p){ return invChi2(1 - p, b); });
      throw new Error('tableRoute: unknown kind ' + kind);
    }

    return { betaI: betaI, normCdf: normCdf, invNorm: invNorm, tCdf: tCdf, invT: invT, chi2Sf: chi2Sf, invChi2: invChi2, binomPmf: binomPmf, binomCdf: binomCdf,
      z1prop: z1prop, z2prop: z2prop, t1: t1, t2: t2, welchDf: welchDf, ci1prop: ci1prop, ci2prop: ci2prop, ci1mean: ci1mean, ci2mean: ci2mean, chi2table: chi2table, lsrl: lsrl, summary: summary, lgamma: lgamma, normPdf: normPdf };
  })();
  ['normCdf', 'invNorm', 'tCdf', 'invT', 'chi2Sf', 'binomPmf', 'binomCdf', 'z1prop', 'z2prop', 't1', 't2', 'welchDf', 'ci1prop', 'ci2prop', 'ci1mean', 'ci2mean', 'chi2table', 'summary'].forEach(function(k){ F[k] = D[k]; });
  F.pct = function(a, b){ return 100 * num(a) / pos(b); };
  F.median = function(xs){ return D.summary(xs).med; };
  F.cv = function(xs){ return 100 * Math.sqrt(variance(xs)) / mean(xs); };
  F.se = function(s, n){ return nonneg(s) / Math.sqrt(pos(n)); };
  F.zscore = function(x, m, s){ return (num(x) - num(m)) / pos(s); };
  F.tP = function(t, df, tail){ var g = 1 - D.tCdf(num(t), pos(df)); return tail === 'greater' ? g : tail === 'less' ? 1 - g : 2 * Math.min(g, 1 - g); };
  F.zP = function(z, tail){ var g = 1 - D.normCdf(num(z)); return tail === 'greater' ? g : tail === 'less' ? 1 - g : 2 * Math.min(g, 1 - g); };
  F.tCrit = function(level, df){ return D.invT(1 - (1 - prob(level)) / 2, pos(df)); };
  F.zCrit = function(level){ return D.invNorm(1 - (1 - prob(level)) / 2); };
  F.chiCrit = function(alpha, df){ return D.invChi2(1 - prob(alpha), pos(df)); };
  F.fP = function(f, d1, d2){ return f <= 0 ? 1 : D.betaI(pos(d2) / (d2 + pos(d1) * num(f)), d2 / 2, d1 / 2); };
  F.fCrit = function(alpha, d1, d2){ var lo = 0, hi = 1; while(F.fP(hi, d1, d2) > alpha) hi *= 2; for(var k = 0; k < 200; k++){ var m = (lo + hi) / 2; if(F.fP(m, d1, d2) > alpha) lo = m; else hi = m; } return (lo + hi) / 2; };
  F.pooledT = function(m1, s1, n1, m2, s2, n2){ var df = n1 + n2 - 2, sp2 = ((n1 - 1) * s1 * s1 + (n2 - 1) * s2 * s2) / df, se = Math.sqrt(sp2 * (1 / n1 + 1 / n2)), t = (m1 - m2) / se; return { t: t, df: df, sp2: sp2, se: se, p: F.tP(t, df) }; };
  F.pairedT = function(a, b){ if(a.length !== b.length) fail('pairedT: pairs need two lists of the same length'); var d = a.map(function(x, i){ return num(x) - num(b[i]); }), s = Math.sqrt(variance(d)), se = s / Math.sqrt(d.length), t = mean(d) / se; return { mean: mean(d), sd: s, se: se, t: t, df: d.length - 1, p: F.tP(t, d.length - 1) }; };
  F.anova = function(groups){ var k = groups.length, all = [].concat.apply([], groups), N = all.length, gm = mean(all), ssb = 0, ssw = 0;
    groups.forEach(function(g){ var m = mean(g); ssb += g.length * (m - gm) * (m - gm); g.forEach(function(x){ ssw += (num(x) - m) * (x - m); }); });
    var d1 = k - 1, d2 = N - k, f = (ssb / d1) / (ssw / d2); return { ssb: ssb, ssw: ssw, sst: ssb + ssw, dfb: d1, dfw: d2, msb: ssb / d1, msw: ssw / d2, f: f, p: F.fP(f, d1, d2), eta2: ssb / (ssb + ssw) }; };
  F.anovaSummary = function(means, sds, ns){ var N = total(ns), gm = total(means.map(function(m, i){ return m * ns[i]; })) / N, ssb = total(means.map(function(m, i){ return ns[i] * (m - gm) * (m - gm); })), ssw = total(sds.map(function(s, i){ return (ns[i] - 1) * s * s; })), d1 = means.length - 1, d2 = N - means.length, f = (ssb / d1) / (ssw / d2); return { ssb: ssb, ssw: ssw, sst: ssb + ssw, dfb: d1, dfw: d2, msb: ssb / d1, msw: ssw / d2, f: f, p: F.fP(f, d1, d2), eta2: ssb / (ssb + ssw) }; };
  /* two factors, the same n in each cell: cells[a][b] = [values] */
  F.anova2 = function(cells){ var a = cells.length, b = cells[0].length, n = cells[0][0].length, all = [], ssw = 0, ssc = 0;
    cells.forEach(function(r){ r.forEach(function(c){ if(c.length !== n) fail('anova2: every cell needs the same n'); all = all.concat(c); }); });
    var gm = mean(all); cells.forEach(function(r){ r.forEach(function(c){ var m = mean(c); ssc += n * (m - gm) * (m - gm); c.forEach(function(x){ ssw += (x - m) * (x - m); }); }); });
    var ssa = total(cells.map(function(r){ var m = mean([].concat.apply([], r)); return b * n * (m - gm) * (m - gm); })), ssb = 0; for(var j = 0; j < b; j++){ var col = []; cells.forEach(function(r){ col = col.concat(r[j]); }); var cm = mean(col); ssb += a * n * (cm - gm) * (cm - gm); }
    var ssi = ssc - ssa - ssb, dw = a * b * (n - 1), ms = ssw / dw, o = { ssa: ssa, ssb: ssb, ssi: ssi, ssw: ssw, dfa: a - 1, dfb: b - 1, dfi: (a - 1) * (b - 1), dfw: dw, msw: ms };
    o.fa = ssa / o.dfa / ms; o.fb = ssb / o.dfb / ms; o.fi = ssi / o.dfi / ms; o.pa = F.fP(o.fa, o.dfa, dw); o.pb = F.fP(o.fb, o.dfb, dw); o.pi = F.fP(o.fi, o.dfi, dw); return o; };
  /* randomized blocks: rows are blocks, columns treatments */
  F.blocks = function(rows){ var b = rows.length, k = rows[0].length, all = [].concat.apply([], rows), gm = mean(all), sst = total(all.map(function(x){ return (x - gm) * (x - gm); })), ssblock = total(rows.map(function(r){ var m = mean(r); return k * (m - gm) * (m - gm); })), sstr = 0; for(var j = 0; j < k; j++){ var m = mean(rows.map(function(r){ return r[j]; })); sstr += b * (m - gm) * (m - gm); } var sse = sst - ssblock - sstr, de = (b - 1) * (k - 1), f = (sstr / (k - 1)) / (sse / de); return { sstr: sstr, ssblock: ssblock, sse: sse, sst: sst, dftr: k - 1, dfblock: b - 1, dfe: de, f: f, p: F.fP(f, k - 1, de) }; };
  F.bonferroni = function(alpha, m){ return prob(alpha) / whole(m); };
  F.familyError = function(alpha, m){ return 1 - Math.pow(1 - prob(alpha), whole(m)); };
  /* studentized range: upper tail, by Gauss style sums over s and z */
  function rangeCdf(w, k){ if(w <= 0) return 0; var s = 0, h = 0.05; for(var z = -8; z <= 8; z += h) s += k * D.normPdf(z) * Math.pow(D.normCdf(z) - D.normCdf(z - w), k - 1) * h; return Math.min(1, s); }
  F.tukeyP = function(q, k, df){ pos(df); if(q <= 0) return 1; var lc = Math.log(2) + (df / 2) * Math.log(df / 2) - D.lgamma(df / 2), s = 0, n = 240, sd_ = 1 / Math.sqrt(2 * df), lo = Math.max(1e-6, 1 - 9 * sd_), hi = 1 + 9 * sd_, h = (hi - lo) / n; for(var i = 0; i <= n; i++){ var u = lo + i * h, w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; s += w * Math.exp(lc + (df - 1) * Math.log(u) - df * u * u / 2) * rangeCdf(q * u, k); } return Math.max(0, 1 - s * h / 3); };
  F.tukeyCrit = function(alpha, k, df){ var lo = 0, hi = 100; for(var i = 0; i < 40; i++){ var m = (lo + hi) / 2; if(F.tukeyP(m, k, df) > alpha) lo = m; else hi = m; } return (lo + hi) / 2; };
  F.hsd = function(q, msw, n){ return pos(q) * Math.sqrt(pos(msw) / pos(n)); };
  F.regress = function(xs, ys){ var f = D.lsrl(xs, ys), n = xs.length, mx = mean(xs), sxx = total(xs.map(function(x){ return (x - mx) * (x - mx); })), sb = f.s / Math.sqrt(sxx), t = f.b / sb; return { a: f.a, b: f.b, r: f.r, r2: f.r2, s: f.s, seb: sb, sea: f.s * Math.sqrt(1 / n + mx * mx / sxx), t: t, df: n - 2, p: F.tP(t, n - 2), sxx: sxx, xbar: mx }; };
  F.predict = function(xs, ys, x){ var f = F.regress(xs, ys); return f.a + f.b * num(x); };
  F.seFit = function(xs, ys, x, one){ var f = F.regress(xs, ys); return f.s * Math.sqrt((one ? 1 : 0) + 1 / xs.length + (x - f.xbar) * (x - f.xbar) / f.sxx); };
  F.rTest = function(r, n){ return num(r) * Math.sqrt((n - 2) / (1 - r * r)); };
  F.adjR2 = function(r2, n, k){ return 1 - (1 - num(r2)) * (n - 1) / (n - k - 1); };
  function ranks(xs){ var s = xs.slice().sort(function(a, b){ return a - b; }); return xs.map(function(x){ return (s.indexOf(x) + s.lastIndexOf(x)) / 2 + 1; }); }
  F.spearman = function(xs, ys){ return D.lsrl(ranks(xs), ranks(ys)).r; };
  /* 2 by 2: a exposed with the outcome, b exposed without, c unexposed with, d unexposed without */
  F.riskRatio = function(a, b, c, d){ return (a / (a + b)) / (c / (c + d)); };
  F.oddsRatio = function(a, b, c, d){ return num(a) * num(d) / (pos(b) * pos(c)); };
  F.riskDiff = function(a, b, c, d){ return a / (a + b) - c / (c + d); };
  F.nnt = function(a, b, c, d){ return 1 / Math.abs(F.riskDiff(a, b, c, d)); };
  F.ciRR = function(a, b, c, d, level){ var e = Math.log(F.riskRatio(a, b, c, d)), se = Math.sqrt(1 / a - 1 / (a + b) + 1 / c - 1 / (c + d)), z = F.zCrit(level); return { lo: Math.exp(e - z * se), hi: Math.exp(e + z * se), se: se }; };
  F.ciOR = function(a, b, c, d, level){ var e = Math.log(F.oddsRatio(a, b, c, d)), se = Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d), z = F.zCrit(level); return { lo: Math.exp(e - z * se), hi: Math.exp(e + z * se), se: se }; };
  F.rate = function(cases, people, per){ return nonneg(cases) / pos(people) * (per == null ? 1 : pos(per)); };
  F.sensitivity = function(tp, fn){ return pos(tp) / (tp + nonneg(fn)); };
  F.specificity = function(tn, fp){ return pos(tn) / (tn + nonneg(fp)); };
  F.ppv = function(prev, sens, spec){ return prev * sens / (prev * sens + (1 - prev) * (1 - spec)); };
  F.npv = function(prev, sens, spec){ return (1 - prev) * spec / ((1 - prev) * spec + prev * (1 - sens)); };
  F.mcnemar = function(b, c){ return (b - c) * (b - c) / (b + c); };
  F.fisher = function(a, b, c, d){ var r = a + b, n = a + b + c + d, k = a + c, p = function(x){ return choose(r, x) * choose(n - r, k - x) / choose(n, k); }, p0 = p(a), s = 0; for(var x = Math.max(0, k - (n - r)); x <= Math.min(r, k); x++) if(p(x) <= p0 * (1 + 1e-7)) s += p(x); return Math.min(1, s); };
  F.mannU = function(xs, ys){ var r = ranks(xs.concat(ys)), R1 = total(r.slice(0, xs.length)), n1 = xs.length, n2 = ys.length, U1 = R1 - n1 * (n1 + 1) / 2, U = Math.min(U1, n1 * n2 - U1), z = (U - n1 * n2 / 2) / Math.sqrt(n1 * n2 * (n1 + n2 + 1) / 12); return { R1: R1, R2: total(r) - R1, U1: U1, U2: n1 * n2 - U1, U: U, z: z, p: mwExact(U, n1, n2) }; };
  function mwExact(U, n1, n2){ var memo = {}; function f(u, a, b){ if(u < 0) return 0; if(a === 0 || b === 0) return u === 0 ? 1 : 0; var k = u + ',' + a + ',' + b; return k in memo ? memo[k] : (memo[k] = f(u - b, a - 1, b) + f(u, a, b - 1)); } var s = 0; for(var u = 0; u <= Math.floor(U); u++) s += f(u, n1, n2); return Math.min(1, 2 * s / choose(n1 + n2, n1)); }
  F.signedRank = function(d){ var a = d.filter(function(x){ return num(x) !== 0; }), r = ranks(a.map(Math.abs)), wp = 0, wm = 0, n = a.length; a.forEach(function(x, i){ if(x > 0) wp += r[i]; else wm += r[i]; }); var W = Math.min(wp, wm), c = [1], m = n * (n + 1) / 2; for(var i = 1; i <= n; i++){ var e = []; for(var j = 0; j <= m; j++) e[j] = (c[j] || 0) + (j >= i ? c[j - i] || 0 : 0); c = e; } return { plus: wp, minus: wm, W: W, n: n, p: Math.min(1, 2 * total(c.slice(0, Math.floor(W) + 1)) / Math.pow(2, n)) }; };
  F.signTest = function(k, n){ return Math.min(1, 2 * D.binomCdf(Math.min(k, n - k), n, 0.5)); };
  F.kruskal = function(groups){ var all = [].concat.apply([], groups), r = ranks(all), N = all.length, i = 0, s = 0; groups.forEach(function(g){ var R = total(r.slice(i, i + g.length)); i += g.length; s += R * R / g.length; }); var h = 12 / (N * (N + 1)) * s - 3 * (N + 1); return { H: h, df: groups.length - 1, p: D.chi2Sf(h, groups.length - 1) }; };
  /* survival: rows of [deaths, at risk] at each event time */
  F.kaplan = function(rows){ return rows.reduce(function(s, r){ return s * (1 - nonneg(r[0]) / pos(r[1])); }, 1); };
  /* rows of [d1, n1, d2, n2] at each event time */
  F.logrank = function(rows){ var O = 0, E = 0, V = 0; rows.forEach(function(r){ var d = r[0] + r[2], n = r[1] + r[3]; O += r[0]; E += d * r[1] / n; if(n > 1) V += d * (r[1] / n) * (r[3] / n) * (n - d) / (n - 1); }); var x = (O - E) * (O - E) / V; return { O: O, E: E, V: V, chi2: x, p: D.chi2Sf(x, 1) }; };
  F.logit = function(p){ return Math.log(prob(p) / (1 - p)); };
  F.expit = function(x){ return 1 / (1 + Math.exp(-num(x))); };
  F.cohenD = function(m1, m2, s){ return (num(m1) - num(m2)) / pos(s); };
  F.nMean = function(sigma, E, level){ return Math.ceil(Math.pow(F.zCrit(level) * pos(sigma) / pos(E), 2) - 1e-9); };
  F.nProp = function(p, E, level){ return Math.ceil(prob(p) * (1 - p) * Math.pow(F.zCrit(level) / pos(E), 2) - 1e-9); };
  F.nTwoMeans = function(sigma, delta, alpha, power){ var z = F.zCrit(1 - alpha) + D.invNorm(prob(power)); return Math.ceil(2 * Math.pow(z * pos(sigma) / pos(delta), 2) - 1e-9); };
  F.powerZ = function(delta, sigma, n, alpha){ var s = pos(delta) / (pos(sigma) * Math.sqrt(2 / pos(n))), c = F.zCrit(1 - alpha); return 1 - D.normCdf(c - s) + D.normCdf(-c - s); };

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

  root.BstCalc = { FNS: FNS, evaluate: evaluate, run: run, isRecipe: isRecipe };
  FNS.forEach(function(k){ root.BstCalc[k] = F[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
