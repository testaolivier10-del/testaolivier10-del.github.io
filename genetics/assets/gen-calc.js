/* Genetics calculations: GenCalc (docs/genetics-architecture.md "Calculations"). Pure, no DOM: it runs in the
   browser (questions, tools) and in node (the generator, the content check and the tests load this very file), so
   every numeric key, every written problem's "check my number" and every tool drill is recomputed by the same code
   from a recipe.

   A recipe is { fn, args, pick? }: fn names one of the functions below, args its arguments (an argument may itself
   be a recipe, so recipes nest, and a fraction may be typed "3/4"), pick a path into an object result. evaluate(recipe) gives the number (12
   significant digits, so no floating-point noise reaches a key).

     product(p1, p2, ...)               "and": independent chances multiplied (also product([p1, p2]))
     sum(p1, p2, ...)                   "or": exclusive chances added (also sum([p1, p2])); more than 1 throws
     complement(p)                      1 - p
     atLeastOne(p, n)                   1 - (1 - p)^n
     conditional(part, whole)           part / whole: the chance once you know the whole (2/3 of carriers)
     choose(n, k)  factorial(n)         ways to pick; n!
     binomial(n, k, p)                  exactly k of n: C(n,k) p^k (1-p)^(n-k)
     binomialRange(n, from, to, p)      from to to of n, both ends included
     multinomial(counts[], probs[])     n!/(a! b! ...) × p1^a p2^b ...; probs may be a ratio ([9,3,3,1])
     gameteTypes(nHet | "Aa Bb CC")     2^n kinds of gamete (independent assortment)
     genotypeCount(nHet | genotype)     3^n kinds of offspring genotype when it is selfed
     phenotypeCount(nHet | genotype)    2^n kinds of offspring phenotype (complete dominance)
     crossProb(p1, p2, target)          the chance of target, gene by gene, unlinked. Genotypes are "Aa Bb";
                                        target genes are a genotype ("aa") or a phenotype ("A_": at least one A).
                                        A gene target does not name is free. Long allele names take a slash: "C1/C2"
     offspring(p1, p2, kind?)           every offspring class: { 'A_ bb': 3/16, ... }; kind 'phenotype' (default,
                                        uppercase dominant) or 'genotype'; use pick
     ratioExpected(total, ratio[], i)   the expected COUNT of class i (0 first) under a ratio
     chiTerm(observed, expected)        (O - E)² / E
     chiSquare(observed[], ratio[])     the sum of the terms; the second list is a ratio or expected counts, scaled
                                        to the observed total
     df(classes, estimated?)            classes - 1 - parameters estimated from the data (0)
     criticalValue(df, alpha)           the chi-square table value, to 3 decimals (3.841 for 1, 0.05)
     pValue(chi, df)                    the chance of a deviation this large or larger if the hypothesis is true
     add sub mul div pow round min max  arithmetic, for nesting

   To add (named in the architecture doc, not here yet, so an unknown name throws): map distance, coincidence and
   interference, LOD, Hardy-Weinberg, selection, inbreeding, heritability. */
(function(root){
  'use strict';

  function fail(m){ throw new Error('GenCalc: ' + m); }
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

  root.GenCalc = { FNS: FNS, evaluate: evaluate, run: run, isRecipe: isRecipe };
  FNS.forEach(function(k){ root.GenCalc[k] = F[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
