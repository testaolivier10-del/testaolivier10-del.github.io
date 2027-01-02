/* Human Physiology calculations: HphCalc (docs/college-courses-3.md). Pure, no DOM; runs in the browser and in node.

   A recipe is { fn, args, pick? }: fn names one of the functions below, args its arguments (an argument may itself be a recipe, and
   a fraction may be typed "3/4"), pick a path into an object result.
     Acids       ph(h) hFromPh(pH) hh(pKa, base, acid) ratio(pH, pKa) fractionBase fractionAcid bicarbonatePh(HCO3 mM, pCO2 mmHg)
     Binding     bound(L, Kd) hill(x, half, n) mm(Vmax, Km, S) mixed(Vmax, Km, S, I, Kic, Kiu) beerLambert(A, epsilon, path)
     Energy      dG(dG0, Q, T) transportDG(cTo, cFrom, z, volts, T) in kJ/mol
     Growth      generations(N0, N) grow(N0, t, g) rate(cases, people, per) herd(R0) pcr(N0, cycles, eff) ddCt fold yieldPct
     Membranes   equilibriumMv(z, out, in, T) and ghk([pK, pNa, pCl], [K, Na, Cl] out, [K, Na, Cl] in, T) in mV, 310.15 K if left out
                 chord([g..], [E..]) drivingForce(Vm, E) ohmCurrent(g, Vm, E) spread(V0, x, lambda) charge(Vmax, t, tau)
                 fick(D, A, dC, dx) osmolarity([[mM, particles], ..]) dilutionVolume(amount, conc)
     Circulation cardiacOutput(beats/min, mL) L/min; strokeVolume(EDV, ESV) ejectionFraction(same) map(sys, dia) flow(dP, R)
                 tpr(MAP, CVP, CO) series(..) parallel(..) radiusFlow(ratio) = ratio^4; fickOutput(VO2, CaO2, CvO2) compliance(dV, dP)
                 laplace(T, r, k = 2) = kT/r; starling(Kf, Pc, Pi, sigma, oncotic c, oncotic i)
     Breathing   minuteVent(VT, f) alveolarVent(VT, VD, f) bohrDeadSpace(VT, PaCO2, PECO2) partial(fraction, PB, water = 0)
                 alveolarO2(FiO2, PB, PaCO2, RQ = 0.8), water 47; alveolarCO2(VCO2 mL/min, VA mL/min) with 863
                 hbSat(PO2, P50 = 26.8, n = 2.7) o2content(Hb g/dL, saturation 0 to 1, PO2) with 1.34 and 0.003
     Kidney      clearance(U, V, P) netFiltration(PGC, PBS, oncotic GC) filtrationFraction(GFR, RPF) rbf(RPF, Hct)
                 filteredLoad(GFR, P) excretion(U, V) fracExcretion(Ux, Px, Ucr, Pcr) freeWater(V, Uosm, Posm)
     Acid-base   anionGap(Na, Cl, HCO3) winters(HCO3) = expected PCO2, plus or minus 2
     Whole body  rq(CO2, O2) q10(rate1, rate2, t1, t2) halfLife(C0, t, half) volDistribution(amount, conc) bmi(kg, m)
     Arithmetic  add sub mul div pow sqrt exp ln log10 round min max mean pct(part, whole) */
(function(root){
  'use strict';

  var R = 0.008314462618, FAR = 96.48533212;
  function fail(m){ throw new Error('HphCalc: ' + m); }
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
  /* Human Physiology */
  function mvT(T){ return T == null ? 310.15 : kelvin(T); }
  F.sqrt = function(a){ return Math.sqrt(nonneg(a)); }; F.exp = function(a){ return Math.exp(num(a)); }; F.ln = function(a){ return Math.log(pos(a)); };
  /* GHK for K, Na, Cl: [pK, pNa, pCl], outside [K, Na, Cl], inside [K, Na, Cl] */
  F.ghk = function(P, o, i, T){ return 1000 * R * mvT(T) / FAR * Math.log((P[0] * o[0] + P[1] * o[1] + (P[2] || 0) * (i[2] || 0)) / (P[0] * i[0] + P[1] * i[1] + (P[2] || 0) * (o[2] || 0))); };
  F.chord = function(g, E){ if(g.length !== E.length) fail('chord: one potential for each conductance'); return total(g.map(function(x, k){ return nonneg(x) * num(E[k]); })) / total(g); };
  F.drivingForce = function(Vm, E){ return num(Vm) - num(E); };
  F.ohmCurrent = function(g, Vm, E){ return nonneg(g) * (num(Vm) - num(E)); };
  F.spread = function(V0, x, lambda){ return num(V0) * Math.exp(-nonneg(x) / pos(lambda)); };
  F.charge = function(Vmax, t, tau){ return num(Vmax) * (1 - Math.exp(-nonneg(t) / pos(tau))); };
  F.fick = function(D, A, dC, dx){ return pos(D) * pos(A) * num(dC) / pos(dx); };
  F.osmolarity = function(list){ return total(list.map(function(p){ return nonneg(p[0]) * pos(p[1]); })); };
  F.dilutionVolume = function(amount, conc){ return pos(amount) / pos(conc); };
  F.cardiacOutput = function(hr, sv){ return pos(hr) * pos(sv) / 1000; };
  F.strokeVolume = function(edv, esv){ return pos(edv) - nonneg(esv); };
  F.ejectionFraction = function(edv, esv){ return (pos(edv) - nonneg(esv)) / edv; };
  F.map = function(sys, dia){ return num(dia) + (num(sys) - num(dia)) / 3; };
  F.flow = function(dP, resist){ return num(dP) / pos(resist); };
  F.tpr = function(map, cvp, co){ return (num(map) - num(cvp)) / pos(co); };
  F.series = function(){ return total(nums(arguments)); };
  F.parallel = function(){ return 1 / total(nums(arguments).map(function(x){ return 1 / pos(x); })); };
  F.radiusFlow = function(ratio){ return Math.pow(pos(ratio), 4); };
  F.fickOutput = function(vo2, ca, cv){ return pos(vo2) / (num(ca) - num(cv)); };
  F.compliance = function(dV, dP){ return num(dV) / num(dP); };
  F.laplace = function(T, r, k){ return (k == null ? 2 : k) * pos(T) / pos(r); };
  F.starling = function(Kf, Pc, Pi, sigma, pc, pi){ return pos(Kf) * ((num(Pc) - num(Pi)) - num(sigma) * (num(pc) - num(pi))); };
  F.minuteVent = function(vt, f){ return pos(vt) * pos(f); };
  F.alveolarVent = function(vt, vd, f){ return (pos(vt) - nonneg(vd)) * pos(f); };
  F.bohrDeadSpace = function(vt, pa, pe){ return pos(vt) * (pos(pa) - num(pe)) / pa; };
  F.partial = function(frac, pb, water){ return nonneg(frac) * (pos(pb) - (water == null ? 0 : nonneg(water))); };
  F.alveolarO2 = function(fio2, pb, paco2, rq){ return nonneg(fio2) * (pos(pb) - 47) - pos(paco2) / (rq == null ? 0.8 : pos(rq)); };
  F.alveolarCO2 = function(vco2, va){ return 863 * pos(vco2) / pos(va); };
  F.hbSat = function(po2, p50, n){ var a = Math.pow(nonneg(po2), n || 2.7); return a / (a + Math.pow(p50 == null ? 26.8 : pos(p50), n || 2.7)); };
  F.o2content = function(hb, sat, po2){ return 1.34 * nonneg(hb) * nonneg(sat) + 0.003 * nonneg(po2); };
  F.clearance = function(U, V, P){ return nonneg(U) * nonneg(V) / pos(P); };
  F.netFiltration = function(Pgc, Pbs, pigc){ return num(Pgc) - num(Pbs) - num(pigc); };
  F.filtrationFraction = function(gfr, rpf){ return pos(gfr) / pos(rpf); };
  F.rbf = function(rpf, hct){ return pos(rpf) / (1 - nonneg(hct)); };
  F.filteredLoad = function(gfr, P){ return pos(gfr) * nonneg(P); };
  F.excretion = function(U, V){ return nonneg(U) * nonneg(V); };
  F.fracExcretion = function(Ux, Px, Ucr, Pcr){ return (nonneg(Ux) * pos(Pcr)) / (pos(Px) * pos(Ucr)); };
  F.freeWater = function(V, Uosm, Posm){ return num(V) - nonneg(Uosm) * V / pos(Posm); };
  F.anionGap = function(na, cl, hco3){ return num(na) - num(cl) - num(hco3); };
  F.winters = function(hco3){ return 1.5 * pos(hco3) + 8; };
  F.rq = function(co2, o2){ return pos(co2) / pos(o2); };
  F.q10 = function(r1, r2, t1, t2){ return Math.pow(pos(r2) / pos(r1), 10 / (num(t2) - num(t1))); };
  F.halfLife = function(c0, t, half){ return nonneg(c0) * Math.pow(0.5, nonneg(t) / pos(half)); };
  F.volDistribution = function(amount, conc){ return pos(amount) / pos(conc); };
  F.bmi = function(kg, m){ return pos(kg) / (pos(m) * m); };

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

  root.HphCalc = { FNS: FNS, evaluate: evaluate, run: run, isRecipe: isRecipe };
  FNS.forEach(function(k){ root.HphCalc[k] = F[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
