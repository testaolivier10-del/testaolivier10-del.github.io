/* Cell and Molecular Biology calculations: CelCalc (docs/cellbiology-spec.md). Pure, no DOM: it runs in the browser (questions,
   tools) and in node (the generator, the content check and the tests load this very file), so every numeric key and
   every written problem's "check my number" is recomputed by the same code from a recipe.

   A recipe is { fn, args, pick? }: fn names one of the functions below, args its arguments (an argument may itself
   be a recipe, and a fraction may be typed "3/4"), pick a path into an object result.

   Any two concentrations or amounts must share a unit; energies are kJ/mol; temperatures kelvin (298.15 if left
   out); potentials volts. R = 0.008314462618 kJ/(mol K), F = 96.48533212 kJ/(V mol).

     Acids       ph(h) hFromPh(pH) weakAcidPh(C, pKa) hh(pKa, base, acid) ratio(pH, pKa) = base/acid
                 fractionBase(pH, pKa) fractionAcid(pH, pKa) addAcid(pKa, base, acid, added) addBase(same)
                 bicarbonatePh(HCO3 mM, pCO2 mmHg) netCharge(pH, [acid pKas], [base pKas]) pI(pKa1, pKa2)
     Proteins    beerLambert(A, epsilon, path) specificActivity(units, mg) fold(final, first) yieldPct(final, first)
     Binding     bound(L, Kd) hill(x, half, n)
     Enzymes     mm(Vmax, Km, S) kcat(Vmax, Et) mixed(Vmax, Km, S, I, Kic, Kiu): competitive when Kiu is null,
                 uncompetitive when Kic is null; pick v, vmaxApp, kmApp, alpha or alphaPrime
     Energy      dG0(Keq, T) keq(dG0, T) dG(dG0, Q, T) redoxDG(n, dE) nernst(E0, n, ox, red, T)
                 transportDG(cTo, cFrom, z, volts, T): volts is the side moved to minus the side it left
     Microbes    magnify realSize surfaceToVolume generations(N0, N) generationTime(t, N0, N) grow(N0, t, g) cfu(colonies,
                 dilution, mL) dValue(t, N0, N) survivors(N0, t, D) rate(cases, people, per) herd(R0)
     Cells       pcr(N0, cycles, eff) ddCt(target, ref, control target, control ref) frap(before, bleached, plateau)
                 equilibriumMv(z, out, in, T): 310.15 K if left out
     Arithmetic  add sub mul div pow log10 round min max mean pct(part, whole) */
(function(root){
  'use strict';

  var R = 0.008314462618, FAR = 96.48533212;
  function fail(m){ throw new Error('CelCalc: ' + m); }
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

  root.CelCalc = { FNS: FNS, evaluate: evaluate, run: run, isRecipe: isRecipe };
  FNS.forEach(function(k){ root.CelCalc[k] = F[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
