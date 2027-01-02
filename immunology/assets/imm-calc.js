/* Immunology calculations: ImmCalc (docs/college-courses-3.md). Pure, no DOM; runs in the browser and in node.

   A recipe is { fn, args, pick? }: fn names one of the functions below, args its arguments (an argument may itself be a recipe, and
   a fraction may be typed "3/4"), pick a path into an object result.
     Acids       ph(h) hFromPh(pH) hh(pKa, base, acid) ratio(pH, pKa) fractionBase fractionAcid bicarbonatePh(HCO3 mM, pCO2 mmHg)
     Binding     bound(L, Kd) hill(x, half, n) mm(Vmax, Km, S) mixed(Vmax, Km, S, I, Kic, Kiu) beerLambert(A, epsilon, path)
     Energy      dG(dG0, Q, T) transportDG(cTo, cFrom, z, volts, T) in kJ/mol
     Growth      generations(N0, N) grow(N0, t, g) rate(cases, people, per) herd(R0) pcr(N0, cycles, eff) ddCt fold yieldPct
     Antibodies  kdFromRates(koff, kon) ka(Kd) titer(first dilution, step, tubes after it) foldRise(before, after)
                 vj(V, J) vdj(V, D, J)
     Cells       divide(N0, divisions) divisionsNeeded(N0, N) precursor(specific, all) halfLife(C0, t, half) timeToLevel(C0, C, half)
     Assays      specificLysis(experimental, spontaneous, maximum) in %; ofParent(gate %, gate %, ..) in % of all cells
                 cellCount(all cells, [gate %, ..]) linear(signal, slope, intercept) = x on a standard line
     People      efficacy(cases vaccinated, n, cases control, n) coverage(R0, efficacy) siblingMatch(siblings) = at least one HLA identical
                 sensitivity(TP, FN) specificity(TN, FP) ppv(prevalence, sens, spec) npv(same)
     Arithmetic  add sub mul div pow sqrt exp ln log10 round min max mean pct(part, whole) */
(function(root){
  'use strict';

  var R = 0.008314462618, FAR = 96.48533212;
  function fail(m){ throw new Error('ImmCalc: ' + m); }
  function num(x, name){ if(typeof x !== 'number' || !isFinite(x)) fail((name || 'argument') + ' must be a finite number, got ' + JSON.stringify(x)); return x; }
  function pos(x, name){ if(!(num(x, name) > 0)) fail((name || 'argument') + ' must be above 0, got ' + x); return x; }
  function nonneg(x, name){ if(num(x, name) < 0) fail((name || 'argument') + ' cannot be negative, got ' + x); return x; }
  function total(a){ return a.reduce(function(s, v){ return s + v; }, 0); }
  function flat(args){ return args.length === 1 && Array.isArray(args[0]) ? args[0] : [].slice.call(args); }
  function nums(args){ var a = flat(args); if(!a.length) fail('no numbers given'); return a.map(function(x){ return num(x); }); }
  function log10(x){ return Math.log(pos(x, 'the number in the log')) / Math.LN10; }
  function kelvin(T){ if(T == null) return 298.15; if(!(num(T, 'temperature') > 200)) fail('temperature is in kelvin, got ' + T); return T; }
  function fractionBase(pH, pKa){ return 1 / (1 + Math.pow(10, num(pKa, 'pKa') - num(pH, 'pH'))); }
  function hh(pKa, base, acid){ return num(pKa, 'pKa') + log10(pos(base, 'base') / pos(acid, 'acid')); }
  function dG0(K, T){ return -R * kelvin(T) * Math.log(pos(K, 'Keq')); }

  var F = {
    /* acids and buffers */
    ph: function(h){ return -log10(h); },
    hFromPh: function(pH){ return Math.pow(10, -num(pH)); },
    weakAcidPh: function(C, pKa){ pos(C, 'concentration'); var K = Math.pow(10, -num(pKa, 'pKa')); return -log10((-K + Math.sqrt(K * K + 4 * K * C)) / 2); },
    hh: hh,
    ratio: function(pH, pKa){ return Math.pow(10, num(pH) - num(pKa)); },
    fractionBase: fractionBase,
    fractionAcid: function(pH, pKa){ return 1 - fractionBase(pH, pKa); },
    addAcid: function(pKa, base, acid, added){ if(!(nonneg(added) < base)) fail('addAcid: the acid uses up all the conjugate base'); return hh(pKa, base - added, acid + added); },
    addBase: function(pKa, base, acid, added){ if(!(nonneg(added) < acid)) fail('addBase: the base uses up all the weak acid'); return hh(pKa, base + added, acid - added); },
    bicarbonatePh: function(hco3, pco2){ return hh(6.1, hco3, 0.03 * pos(pco2, 'pCO2')); },
    netCharge: function(pH, acids, bases){ return total(bases.map(function(k){ return 1 - fractionBase(pH, k); })) - total(acids.map(function(k){ return fractionBase(pH, k); })); },
    pI: function(a, b){ return (num(a) + num(b)) / 2; },
    /* proteins */
    beerLambert: function(A, e, l){ return nonneg(A) / (pos(e) * pos(l)); },
    specificActivity: function(units, mg){ return nonneg(units) / pos(mg); },
    fold: function(a, b){ return nonneg(a) / pos(b); },
    yieldPct: function(a, b){ return 100 * nonneg(a) / pos(b); },
    /* binding */
    bound: function(L, Kd){ return nonneg(L, 'ligand') / (L + pos(Kd, 'Kd')); },
    hill: function(x, half, n){ var a = Math.pow(nonneg(x), pos(n, 'n')); return a / (a + Math.pow(pos(half), n)); },
    /* enzymes */
    mm: function(V, Km, S){ return pos(V, 'Vmax') * nonneg(S, 'S') / (pos(Km, 'Km') + S); },
    kcat: function(V, E){ return pos(V, 'Vmax') / pos(E, 'total enzyme'); },
    mixed: function(V, Km, S, I, Kic, Kiu){
      nonneg(I, 'inhibitor');
      if(Kic == null && Kiu == null) fail('mixed: give at least one Ki');
      var a = Kic == null ? 1 : 1 + I / pos(Kic, 'Ki'), b = Kiu == null ? 1 : 1 + I / pos(Kiu, "Ki'");
      return { v: pos(V) * nonneg(S) / (a * pos(Km) + b * S), vmaxApp: V / b, kmApp: Km * a / b, alpha: a, alphaPrime: b };
    },
    /* energy */
    dG0: dG0,
    keq: function(g, T){ return Math.exp(-num(g) / (R * kelvin(T))); },
    dG: function(g, Q, T){ return num(g) + R * kelvin(T) * Math.log(pos(Q, 'Q')); },
    redoxDG: function(n, dE){ return -pos(n, 'electrons') * FAR * num(dE); },
    nernst: function(E0, n, ox, red, T){ return num(E0) + R * kelvin(T) / (pos(n) * FAR) * Math.log(pos(ox) / pos(red)); },
    transportDG: function(cTo, cFrom, z, volts, T){ return R * kelvin(T) * Math.log(pos(cTo) / pos(cFrom)) + num(z == null ? 0 : z) * FAR * num(volts == null ? 0 : volts); },
    /* microscopes, growth, killing and epidemiology */
    magnify: function(ocular, objective){ return pos(ocular) * pos(objective); },
    realSize: function(image, mag){ return pos(image) / pos(mag); },
    surfaceToVolume: function(r){ return 3 / pos(r, 'radius'); },
    generations: function(N0, N){ return Math.log(pos(N) / pos(N0)) / Math.LN2; },
    generationTime: function(t, N0, N){ var n = Math.log(pos(N) / pos(N0)) / Math.LN2; if(!(n > 0)) fail('generationTime: no growth'); return pos(t) / n; },
    grow: function(N0, t, g){ return pos(N0) * Math.pow(2, nonneg(t) / pos(g)); },
    cfu: function(colonies, dilution, mL){ if(!(pos(dilution) <= 1)) fail('cfu: the dilution is a fraction such as 0.0001'); return nonneg(colonies) / (dilution * pos(mL)); },
    dValue: function(t, N0, N){ return pos(t) / log10(pos(N0) / pos(N)); },
    survivors: function(N0, t, D){ return pos(N0) * Math.pow(10, -nonneg(t) / pos(D)); },
    rate: function(cases, people, per){ return nonneg(cases) / pos(people) * (per == null ? 1 : pos(per)); },
    herd: function(R0){ if(!(num(R0) > 1)) fail('herd: R0 must be above 1'); return 1 - 1 / R0; },
    /* molecular and cell measurements */
    pcr: function(N0, cycles, eff){ return pos(N0) * Math.pow(1 + (eff == null ? 1 : eff), nonneg(cycles)); },
    ddCt: function(targetT, refT, targetC, refC){ return Math.pow(2, -((num(targetT) - num(refT)) - (num(targetC) - num(refC)))); },
    frap: function(before, bleached, plateau){ return (num(plateau) - num(bleached)) / (num(before) - num(bleached)); },
    equilibriumMv: function(z, out, inside, T){ return 1000 * R * (T == null ? 310.15 : kelvin(T)) / (num(z) * FAR) * Math.log(pos(out) / pos(inside)); },
    /* arithmetic, for nesting */
    add: function(){ return total(nums(arguments)); },
    sub: function(a, b){ return num(a) - num(b); },
    mul: function(){ return nums(arguments).reduce(function(a, x){ return a * x; }, 1); },
    div: function(a, b){ if(num(b) === 0) fail('div: division by 0'); return num(a) / b; },
    pow: function(a, b){ return Math.pow(num(a), num(b)); },
    log10: log10,
    round: function(a, d){ var k = Math.pow(10, d || 0); return Math.round(num(a) * k) / k; },
    min: function(){ return Math.min.apply(null, nums(arguments)); },
    max: function(){ return Math.max.apply(null, nums(arguments)); },
    mean: function(){ var a = nums(arguments); return total(a) / a.length; },
    pct: function(a, b){ return 100 * num(a) / pos(b); }
  };
  /* Immunology */
  F.sqrt = function(a){ return Math.sqrt(nonneg(a)); }; F.exp = function(a){ return Math.exp(num(a)); }; F.ln = function(a){ return Math.log(pos(a)); };
  F.kdFromRates = function(koff, kon){ return pos(koff) / pos(kon); };
  F.ka = function(Kd){ return 1 / pos(Kd, 'Kd'); };
  F.titer = function(first, step, n){ return pos(first) * Math.pow(pos(step), nonneg(n)); };
  F.foldRise = function(a, b){ return pos(b) / pos(a); };
  F.vj = function(V, J){ return pos(V) * pos(J); };
  F.vdj = function(V, D, J){ return pos(V) * pos(D) * pos(J); };
  F.divide = function(N0, n){ return pos(N0) * Math.pow(2, nonneg(n)); };
  F.divisionsNeeded = function(N0, N){ return Math.log(pos(N) / pos(N0)) / Math.LN2; };
  F.halfLife = function(c0, t, half){ return nonneg(c0) * Math.pow(0.5, nonneg(t) / pos(half)); };
  F.timeToLevel = function(c0, c, half){ return pos(half) * Math.log(pos(c0) / pos(c)) / Math.LN2; };
  F.specificLysis = function(exp, spont, max){ return 100 * (num(exp) - num(spont)) / (num(max) - num(spont)); };
  F.ofParent = function(){ return nums(arguments).reduce(function(a, x){ return a * x / 100; }, 100); };
  F.cellCount = function(total_, pcts){ return pos(total_) * F.ofParent(pcts) / 100; };
  F.linear = function(y, slope, b){ return (num(y) - num(b)) / num(slope); };
  F.efficacy = function(casesV, nV, casesC, nC){ return 1 - (nonneg(casesV) / pos(nV)) / (pos(casesC) / pos(nC)); };
  F.coverage = function(R0, eff){ return (1 - 1 / pos(R0)) / pos(eff); };
  F.siblingMatch = function(n){ return 1 - Math.pow(0.75, pos(n)); };
  F.sensitivity = function(tp, fn){ return pos(tp) / (tp + nonneg(fn)); };
  F.specificity = function(tn, fp){ return pos(tn) / (tn + nonneg(fp)); };
  F.ppv = function(prev, sens, spec){ return prev * sens / (prev * sens + (1 - prev) * (1 - spec)); };
  F.npv = function(prev, sens, spec){ return (1 - prev) * spec / ((1 - prev) * spec + prev * (1 - sens)); };
  F.precursor = function(a, b){ return nonneg(a) / pos(b); };

  var FNS = Object.keys(F);

  function isRecipe(x){ return x && typeof x === 'object' && !Array.isArray(x) && typeof x.fn === 'string'; }
  function run(recipe){
    if(!isRecipe(recipe)) fail('a recipe is { fn, args, pick? }');
    var f = Object.prototype.hasOwnProperty.call(F, recipe.fn) ? F[recipe.fn] : null;
    if(!f) fail('unknown recipe "' + recipe.fn + '" (one of ' + FNS.join(', ') + ')');
    // "3/4" is the number.
    var args = (recipe.args || []).map(function a(x){
      if(isRecipe(x)) return evaluate(x);
      if(Array.isArray(x)) return x.map(a);
      var m = typeof x === 'string' && /^\s*(\d+)\s*\/\s*([1-9]\d*)\s*$/.exec(x);
      return m ? +m[1] / +m[2] : x;
    });
    var v = f.apply(null, args);
    if(recipe.pick != null && recipe.pick !== ''){
      // A dotted path.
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

  root.ImmCalc = { FNS: FNS, evaluate: evaluate, run: run, isRecipe: isRecipe };
  FNS.forEach(function(k){ root.ImmCalc[k] = F[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
