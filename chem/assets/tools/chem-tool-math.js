/* AP® Chemistry tool math: window.ApChemMath. Pure functions, no DOM, so the
   validators (scripts/lib/apchem-tool-checks/_shared.mjs) recompute every
   authored number with the same code students run (as ApBioMath does for
   AP® Biology; docs/apchem-architecture.md, "Tools").

   Constants are the equations and constants sheet's values (2024 edition),
   so a seeded drill and the exam agree to the digit:
     R = 8.314 J/(mol·K) = 0.08206 L·atm/(mol·K), F = 96,485 C/mol e⁻,
     h = 6.626 × 10⁻³⁴ J·s, c = 2.998 × 10⁸ m/s, NA = 6.022 × 10²³ mol⁻¹,
     Kw = 1.0 × 10⁻¹⁴ at 25 °C, K = °C + 273.15.

   Phase 0 holds the shared pieces the trainers and drills will need; each
   drill adds its own model here, with tests, when it is built. */
(function(){
  var C = {
    R_J: 8.314, R_LATM: 0.08206, F: 96485, h: 6.626e-34, c: 2.998e8, NA: 6.022e23, Kw: 1.0e-14, T0: 273.15
  };

  /* Rounding. round(x, d) to d decimals; fixed() as a string; sig(x, n) to n
     significant figures (the number, not a string). */
  function round(x, d){ var k = Math.pow(10, d || 0); return Math.round((x + (x >= 0 ? 1e-12 : -1e-12)) * k) / k; }
  function fixed(x, d){ var r = round(x, d); if(Object.is(r, -0) || r === 0) r = 0; return r.toFixed(d); }
  function sig(x, n){ if(!x) return 0; return Number(Number(x).toPrecision(n)); }

  /* A seeded random source (mulberry32), so a drill's numbers come back the
     same for the same seed: rng(seed)() in [0, 1); .int(a, b); .pick(list). */
  function rng(seed){
    var s = (seed >>> 0) || 1;
    function next(){ s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    next.int = function(a, b){ return a + Math.floor(next() * (b - a + 1)); };
    next.pick = function(a){ return a[Math.floor(next() * a.length)]; };
    return next;
  }

  /* Acids and bases at 25 °C. */
  function pH(h){ return -Math.log10(h); }
  function hFromPH(p){ return Math.pow(10, -p); }
  /* A weak acid HA at concentration c with Ka: [H3O+] solved exactly from
     x² / (c − x) = Ka (no small-x approximation), and the approximation for
     comparison. */
  function weakAcid(c, Ka){
    var x = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2;
    return { h: x, pH: pH(x), approx: Math.sqrt(Ka * c), percent: 100 * x / c };
  }
  /* Henderson-Hasselbalch: pH = pKa + log([A−]/[HA]) (base-10 log). */
  function hh(pKa, base, acid){ return pKa + Math.log10(base / acid); }

  /* Free energy, equilibrium and cell potential (consistent units: J, K). */
  function dG(dH_kJ, T, dS_J){ return dH_kJ - T * dS_J / 1000; }           // kJ/mol
  function KfromDG(dG_kJ, T){ return Math.exp(-dG_kJ * 1000 / (C.R_J * T)); }
  function dGfromE(n, E){ return -n * C.F * E / 1000; }                      // kJ/mol

  var base = {
    C: C, round: round, fixed: fixed, sig: sig, rng: rng,
    pH: pH, hFromPH: hFromPH, weakAcid: weakAcid, hh: hh,
    dG: dG, KfromDG: KfromDG, dGfromE: dGfromE
  };
  // The drills' models and seeded generators (below) extend this object.
  window.ApChemMath = base;
})();


/* ===================================================================
   Drill models and seeded generators (Units 3, 4, 7, 8 and the math
   chapter): ICE tables, Q vs K, buffers, titration curves, particle
   pictures, units and significant figures. Pure: no DOM, strings only, so
   the validators (scripts/lib/apchem-tool-checks/<slug>.mjs) and the node
   tests run exactly this code. Every generator takes a seeded rng
   (ApChemMath.rng) and a context from the tool's data file and returns a
   problem whose every number was computed here.

   A numeric answer is a "cell": { answer, rel, abs?, mistakes: [{ value,
   why }] }. diagnose(cell, x) says whether x is right and, when x matches a
   known slip, which one. A mistake that would be accepted as the answer is
   dropped when the cell is made, so feedback never contradicts the grade. */
(function(){
  'use strict';
  var M = window.ApChemMath;
  var SUPD = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  function sup(n){ return String(n).replace(/[0-9-]/g, function(c){ return SUPD[c]; }); }
  function minus(s){ return String(s).replace(/^-/, '−'); }
  function F(x, d){ return minus(M.fixed(x, d)); }
  /* x to n significant figures: plain from 0.001 to 9999, else a × 10ⁿ. */
  /* Rounds to n significant figures, half up on the decimal value: 327.95 (stored as 327.9499…) gives 328.0 and
     2.315 gives 2.32, as a person rounding the written number would (depth review, 2026-12-16). */
  function sigSafe(x, n){
    var a = Math.abs(x), k = Math.floor(Math.log10(a)) - n + 1, sc = Number((a / Math.pow(10, k)).toPrecision(12)), r = Math.floor(sc + 0.5);
    return (x < 0 ? -1 : 1) * Number((r * Math.pow(10, k)).toPrecision(n));
  }
  function fmt(x, n){
    n = n || 3;
    if(!isFinite(x)) return String(x);
    if(x === 0) return '0';
    var v = sigSafe(x, n), e = Math.floor(Math.log10(Math.abs(v)) + 1e-12);
    if(e < -3 || e >= 4 || e >= n){
      var c = v / Math.pow(10, e);
      return minus(c.toFixed(n - 1)) + ' × 10' + sup(e);
    }
    return minus(v.toFixed(Math.max(0, n - 1 - e)));
  }
  function between(r, a, b, n){ return M.sig(a + r() * (b - a), n || 3); }
  function logBetween(r, a, b, n){ return M.sig(Math.pow(10, a + r() * (b - a)), n || 2); }
  function near(x, a, rel, abs){ return Math.abs(x - a) <= (rel || 0) * Math.abs(a) + (abs || 0) + 1e-12 * Math.abs(a) + 1e-300; }
  function cell(answer, rel, mistakes, abs){
    var seen = [];
    var ms = (mistakes || []).filter(function(m){
      if(!isFinite(m.value) || near(m.value, answer, 2.5 * rel, 2.5 * (abs || 0))) return false;
      if(seen.some(function(v){ return near(m.value, v, 2 * rel, 2 * (abs || 0)); })) return false;
      seen.push(m.value); return true;
    });
    var c = { answer: answer, rel: rel, mistakes: ms };
    if(abs) c.abs = abs;
    return c;
  }
  function diagnose(c, x){
    if(typeof x !== 'number' || !isFinite(x)) return { ok: false, blank: true };
    if(near(x, c.answer, c.rel, c.abs)) return { ok: true };
    for(var i = 0; i < c.mistakes.length; i++) if(near(x, c.mistakes[i].value, c.rel, c.abs)) return { ok: false, why: c.mistakes[i].why };
    if(c.answer && near(-x, c.answer, c.rel, c.abs)) return { ok: false, why: 'The size is right but the sign is wrong.' };
    if(c.answer && (near(x / 1000, c.answer, c.rel, c.abs) || near(x * 1000, c.answer, c.rel, c.abs))) return { ok: false, why: 'Off by a factor of 1000: check a kilo or milli conversion.' };
    return { ok: false };
  }
  function shuffleWith(r, a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function list(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  /* --------------------------------------------- equilibrium core */
  /* A reaction is a list of species { html, nu, phase? }: nu < 0 for a
     reactant, > 0 for a product. Solids and liquids are left out of Q and K. */
  function inQ(s){ return s.phase !== 's' && s.phase !== 'l'; }
  function Q(sp, c){ var q = 1; sp.forEach(function(s, i){ if(inQ(s)) q *= Math.pow(c[i], s.nu); }); return q; }
  function Qflat(sp, c){ var q = 1; sp.forEach(function(s, i){ if(inQ(s)) q *= Math.pow(c[i], s.nu > 0 ? 1 : -1); }); return q; }
  function at(sp, c0, x){ return sp.map(function(s, i){ return c0[i] + s.nu * x; }); }
  /* The exact extent x where Q = K: bisection on ln Q, which rises with x. */
  function solveExtent(sp, c0, K){
    var lo = -Infinity, hi = Infinity, lk = Math.log(K);
    sp.forEach(function(s, i){ if(!inQ(s)) return; if(s.nu < 0) hi = Math.min(hi, c0[i] / -s.nu); else lo = Math.max(lo, -c0[i] / s.nu); });
    for(var i = 0; i < 400; i++){
      var mid = (lo + hi) / 2, c = at(sp, c0, mid), lq = 0, inf = 0;
      sp.forEach(function(s, j){ if(!inQ(s)) return; if(c[j] <= 0) inf += s.nu < 0 ? 1 : -1; else lq += s.nu * Math.log(c[j]); });
      if(inf > 0 || (inf === 0 && lq > lk)) hi = mid; else lo = mid;
    }
    return (lo + hi) / 2;
  }
  /* Small-x: products start at zero and x is dropped next to every
     reactant's initial amount. noCoef is the slip of writing x for a product
     formed with coefficient 2 (x², not (2x)²). */
  function smallX(sp, c0, K, noCoef){
    var pow = 0, rhs = K;
    sp.forEach(function(s, i){
      if(!inQ(s)) return;
      if(s.nu < 0) rhs *= Math.pow(c0[i], -s.nu);
      else { pow += s.nu; if(!noCoef) rhs /= Math.pow(s.nu, s.nu); }
    });
    return Math.pow(rhs, 1 / pow);
  }
  function eqHtml(sp){
    var side = function(sg){ return sp.filter(function(s){ return sg * s.nu > 0; }).map(function(s){ var n = Math.abs(s.nu); return (n > 1 ? n + ' ' : '') + s.html + (s.phase ? '(' + s.phase + ')' : ''); }).join(' + '); };
    return side(-1) + ' ⇌ ' + side(1);
  }
  function exprHtml(sp, Kp){
    var term = function(s){ var n = Math.abs(s.nu); return (Kp ? 'P<sub>' + s.html + '</sub>' : '[' + s.html + ']') + (n > 1 ? '<sup>' + n + '</sup>' : ''); };
    var top = sp.filter(function(s){ return s.nu > 0 && inQ(s); }), bot = sp.filter(function(s){ return s.nu < 0 && inQ(s); });
    var t = top.map(term).join(''), b = bot.map(term).join('');
    return (t || '1') + (b ? ' / ' + (bot.length > 1 ? '(' + b + ')' : b) : '');
  }

  /* ------------------------------------------------ 1. ICE tables */
  /* ctx: { id, K: 'Kc'|'Kp', species, types: ['findK'|'smallx'|'square'],
     c0: [lo, hi] (M or atm), moles?: true (Kc: give moles and a volume),
     withProduct?: true (findK: a product may start above zero),
     Ksmall: [log lo, log hi] (smallx), Kfail?: [log lo, log hi] (smallx where
     the 5% check fails; the exact equation must be a quadratic),
     Ksq: [log lo, log hi] (square: A + B ⇌ products with K a perfect square),
     Kfix?: a measured K used for every problem of the context (findK data
     are built to give it within 3%; square uses it), with T, the temperature
     it was measured at, named in the problem text } */
  var ICE_TOPIC = { findK: 'calculating-k', smallx: 'equilibrium-concentrations', square: 'equilibrium-concentrations' };
  var VOLS = [1.00, 2.00, 0.500, 5.00, 4.00];
  function iceGenerate(r, ctx, type){
    type = type && ctx.types.indexOf(type) > -1 ? type : r.pick(ctx.types);
    for(var tries = 0; tries < 200; tries++){ var p = iceTry(r, ctx, type); if(p) return p; }
    throw new Error('ice: no problem for ' + ctx.id + ' ' + type);
  }
  function iceTry(r, ctx, type){
    var sp = ctx.species, Kp = ctx.K === 'Kp', u = Kp ? 'atm' : 'M';
    var c0 = sp.map(function(){ return 0; }), mol = null, V = null, reac = [], prod = [];
    sp.forEach(function(s, i){ (s.nu < 0 ? reac : prod).push(i); });
    var lo = ctx.c0[0], hi = ctx.c0[1];
    if(type === 'square'){ var cs = between(r, lo, hi, 3); reac.forEach(function(i){ c0[i] = cs; }); }
    else reac.forEach(function(i){ c0[i] = between(r, lo, hi, 3); });
    var useMol = !Kp && ctx.moles && type !== 'square' && r() < 0.6;
    if(useMol){ V = r.pick(VOLS); mol = c0.map(function(c){ return M.sig(c * V, 3); }); c0 = mol.map(function(m){ return m / V; }); }
    if(type === 'findK' && ctx.withProduct && r() < 0.35){
      var jp = r.pick(prod); c0[jp] = between(r, lo / 4, hi / 3, 3);
      if(mol){ mol[jp] = M.sig(c0[jp] * V, 3); c0[jp] = mol[jp] / V; }
    }
    var x, K, meas = null, mj = null, pct = null, ok = null, xa = null, xEx = null, fail = false;
    if(type === 'findK'){
      var xmax = Math.min.apply(null, reac.map(function(i){ return c0[i] / -sp[i].nu; }));
      x = ctx.Kfix ? solveExtent(sp, c0, ctx.Kfix) : (0.15 + 0.5 * r()) * xmax;
      mj = r.pick(prod);
      meas = M.sig(c0[mj] + sp[mj].nu * x, 3);
      x = (meas - c0[mj]) / sp[mj].nu;
      if(!(x > 0)) return null;
      K = Q(sp, at(sp, c0, x));
      // Rounding the measured amount to three figures moves K a little; keep
      // the data close to the measured constant.
      if(ctx.Kfix && Math.abs(K / ctx.Kfix - 1) > 0.03) return null;
    } else if(type === 'smallx'){
      fail = !!(ctx.Kfail && r() < 0.3);
      var kr = fail ? ctx.Kfail : ctx.Ksmall;
      K = logBetween(r, kr[0], kr[1], 2);
      xa = smallX(sp, c0, K);
      pct = Math.max.apply(null, reac.map(function(i){ return 100 * -sp[i].nu * xa / c0[i]; }));
      ok = pct <= 5;
      if(fail ? (pct < 7 || pct > 45) : pct > 4.6) return null;
      xEx = solveExtent(sp, c0, K);
      x = ok ? xa : xEx;
    } else {
      K = ctx.Kfix || logBetween(r, ctx.Ksq[0], ctx.Ksq[1], 3);
      var P = 1; prod.forEach(function(i){ P *= Math.pow(sp[i].nu, sp[i].nu); });
      x = c0[reac[0]] * Math.sqrt(K) / (Math.sqrt(P) + Math.sqrt(K));
      xEx = solveExtent(sp, c0, K);
      if(Math.abs(x - xEx) > 1e-9 * c0[reac[0]]) return null;
    }
    var E = at(sp, c0, x);
    // Every reactant keeps at least 8% of its start, so rounding to three
    // figures cannot move K by more than the tolerance.
    if(reac.some(function(i){ return E[i] < 0.08 * c0[i]; })) return null;
    if(prod.some(function(i){ return E[i] <= 0; })) return null;
    return iceBuild({ type: type, ctx: ctx, sp: sp, c0: c0, mol: mol, V: V, x: x, K: K, E: E, meas: meas, mj: mj, pct: pct, ok: ok, xa: xa, xEx: xEx, Kp: Kp, u: u, reac: reac, prod: prod });
  }
  function iceBuild(o){
    var sp = o.sp, Kname = o.Kp ? 'K<sub>p</sub>' : 'K<sub>c</sub>', u = o.u, R = 0.02;
    var name = function(i){ return o.Kp ? 'P<sub>' + sp[i].html + '</sub>' : '[' + sp[i].html + ']'; };
    var start = sp.map(function(s, i){
      if(o.mol) return o.mol[i] ? fmt(o.mol[i], 3) + ' mol ' + s.html : null;
      return o.c0[i] ? (o.Kp ? s.html + ' at ' + fmt(o.c0[i], 3) + ' atm' : fmt(o.c0[i], 3) + ' M ' + s.html) : null;
    }).filter(Boolean);
    var vessel = o.mol ? 'a ' + fmt(o.V, 3) + ' L flask' : o.Kp ? 'a rigid vessel' : 'a sealed flask';
    var text = '<p class="bt-eq">' + eqHtml(sp) + '</p><p>A mixture of ' + list(start) + ' is placed in ' + vessel + (o.ctx.T ? ' and held at ' + o.ctx.T + '. ' : ' at constant temperature. ');
    text += o.type === 'findK' ? 'At equilibrium, ' + name(o.mj) + ' = ' + fmt(o.meas, 3) + ' ' + u + '. Find ' + Kname + '.</p>'
      : Kname + ' = ' + fmt(o.K, o.type === 'square' ? 3 : 2) + ' at this temperature. Find the equilibrium ' + (o.Kp ? 'partial pressures' : 'concentrations') + '.</p>';
    var I = sp.map(function(s, i){
      var ms = [];
      if(o.mol && o.mol[i]) ms.push({ value: o.mol[i], why: 'That is the amount in moles. An ICE table for K<sub>c</sub> needs concentrations: ' + fmt(o.mol[i], 3) + ' mol ÷ ' + fmt(o.V, 3) + ' L.' });
      return o.c0[i] ? cell(o.c0[i], R, ms) : cell(0, 0, [], 1e-9);
    });
    var C = sp.map(function(s){
      var ms = [{ value: -s.nu, why: 'Wrong sign. The reaction runs forward here (Q < K at the start), so reactants are used up (−) and products form (+).' }];
      if(Math.abs(s.nu) !== 1) ms.push({ value: s.nu > 0 ? 1 : -1, why: 'The change follows the coefficients: ' + Math.abs(s.nu) + ' ' + s.html + ' ' + (s.nu > 0 ? 'form' : 'react') + ' for every x, so the change is ' + (s.nu > 0 ? '+' : '−') + Math.abs(s.nu) + 'x.' });
      return cell(s.nu, 0, ms, 1e-9);
    });
    var xm = [];
    if(o.type === 'findK'){
      if(Math.abs(sp[o.mj].nu) !== 1) xm.push({ value: o.meas - o.c0[o.mj], why: 'That is the change in ' + name(o.mj) + ', which is +' + sp[o.mj].nu + 'x. Divide by ' + sp[o.mj].nu + ' to get x.' });
      if(o.c0[o.mj]) xm.push({ value: o.meas / sp[o.mj].nu, why: name(o.mj) + ' did not start at 0: subtract its initial ' + fmt(o.c0[o.mj], 3) + ' ' + u + ' first.' });
    }
    if(o.type === 'smallx' && !o.ok) xm.push({ value: o.xa, why: 'That is the small-x value, but the 5% check fails, so it is not accurate enough. Solve the full equation with the quadratic formula.' });
    if(o.type === 'square'){
      var P = 1; o.prod.forEach(function(i){ P *= Math.pow(sp[i].nu, sp[i].nu); });
      xm.push({ value: o.c0[o.reac[0]] * Math.sqrt(o.K / P), why: 'K is not small here, so x cannot be dropped next to the initial amount. Keep (initial − x) and take the square root of both sides.' });
      xm.push({ value: o.c0[o.reac[0]] * o.K / (Math.sqrt(P) + o.K), why: 'Take the square root of K too: √K equals the square root of the right side.' });
    }
    var noCoef = { value: smallX(sp, o.c0, o.K, true), why: 'Each product term is (coefficient × x), and the whole term is raised to the coefficient: (2x)², not x².' };
    var X = cell(o.x, R, o.type === 'smallx' && o.ok ? xm.concat([noCoef]) : xm);
    var E = sp.map(function(s, i){
      var ms = [{ value: o.c0[i] - s.nu * o.x, why: 'Equilibrium = initial + change. Check the sign of the change for ' + s.html + '.' }];
      if(Math.abs(s.nu) !== 1) ms.push({ value: o.c0[i] + (s.nu > 0 ? 1 : -1) * o.x, why: 'The change for ' + s.html + ' is ' + (s.nu > 0 ? '+' : '−') + Math.abs(s.nu) + 'x, not ' + (s.nu > 0 ? '+' : '−') + 'x.' });
      if(o.c0[i]) ms.push({ value: o.c0[i], why: 'That is the initial amount. Add the change row.' });
      return cell(o.E[i], R, ms);
    });
    var steps = [
      { key: 'I', kind: 'row', row: 'I', label: 'Initial row (I)', hint: (o.mol ? 'Concentrations in mol/L (moles ÷ liters).' : 'In ' + u + '.') + ' A species not added starts at 0.', cells: I, practice: '5.F' },
      { key: 'C', kind: 'coef', row: 'C', label: 'Change row (C)', hint: 'Write each change in terms of x: −x, +2x and so on.', cells: C, practice: '5.F' }
    ];
    var Erow = { key: 'E', kind: 'row', row: 'E', label: 'Equilibrium row (E)', hint: 'Initial + change, with the value of x.', cells: E, practice: '5.F' };
    if(o.type === 'findK'){
      steps.push({ key: 'x', kind: 'num', label: 'Find x from the measured ' + name(o.mj), hint: fmt(o.c0[o.mj], 3) + ' + ' + sp[o.mj].nu + 'x = ' + fmt(o.meas, 3), cell: X, unit: u, practice: '5.F' });
      steps.push(Erow);
      var Km = [
        { value: 1 / o.K, why: 'That is the expression upside down: products go on top, reactants on the bottom.' },
        { value: Qflat(sp, o.E), why: 'Raise each concentration to its coefficient in the balanced equation.' }
      ];
      if(o.c0.every(function(c){ return c > 0; })) Km.push({ value: Q(sp, o.c0), why: 'K uses the equilibrium row, not the initial row.' });
      steps.push({ key: 'K', kind: 'num', label: 'Calculate ' + Kname + ' = ' + exprHtml(sp, o.Kp), cell: cell(o.K, 0.04, Km), unit: '', practice: '5.F' });
    } else if(o.type === 'smallx'){
      steps.push({ key: 'xa', kind: 'num', label: 'Solve for x, assuming x is small next to each initial amount', hint: Kname + ' = ' + exprHtml(sp, o.Kp) + ', with the E row in terms of x.', cell: cell(o.xa, R, [noCoef]), unit: u, practice: '5.F' });
      steps.push({ key: 'pct', kind: 'num', label: 'The 5% check: the change in the reactant as a percent of its initial amount', hint: '(change ÷ initial) × 100, for the reactant with the largest percent.', cell: cell(o.pct, 0.05, [], 0.3), unit: '%', practice: '5.F' });
      steps.push({ key: 'okay', kind: 'choice', label: 'Does the approximation hold?', options: ['Yes: under 5%, keep the small-x value', 'No: over 5%, solve exactly'], correct: o.ok ? 0 : 1, fixed: true, practice: '6.D',
        why: ['The change is ' + F(o.pct, 1) + '% of the initial amount.', 'The change is ' + F(o.pct, 1) + '% of the initial amount.'] });
      if(!o.ok) steps.push({ key: 'x', kind: 'num', label: 'Solve exactly (quadratic formula) for x', hint: 'Keep x next to the initial amount; take the root that keeps every concentration positive.', cell: X, unit: u, practice: '5.F' });
      steps.push(Erow);
    } else {
      steps.push({ key: 'x', kind: 'num', label: 'Solve for x (take the square root of both sides)', hint: 'Both reactants start equal, so ' + exprHtml(sp, o.Kp) + ' is a perfect square.', cell: X, unit: u, practice: '5.F' });
      steps.push(Erow);
    }
    return {
      kind: 'ice', type: o.type, ctx: o.ctx.id, topic: ICE_TOPIC[o.type], Kp: o.Kp, unit: u, T: o.ctx.T || null,
      species: sp.map(function(s){ return { html: s.html, nu: s.nu }; }), equation: eqHtml(sp), expr: exprHtml(sp, o.Kp),
      text: text, c0: o.c0, x: o.x, K: o.K, E: o.E, pct: o.pct, ok: o.ok, xApprox: o.xa, xExact: o.xEx, steps: steps,
      solution: iceSolution(o)
    };
  }
  function iceSolution(o){
    var sp = o.sp, u = o.u, s = [];
    s.push('I: ' + sp.map(function(x, i){ return x.html + ' ' + fmt(o.c0[i], 3); }).join(', ') + ' ' + u + (o.mol ? ' (moles ÷ ' + fmt(o.V, 3) + ' L)' : '') + '.');
    s.push('C: ' + sp.map(function(x){ return x.html + ' ' + (x.nu > 0 ? '+' : '−') + (Math.abs(x.nu) > 1 ? Math.abs(x.nu) : '') + 'x'; }).join(', ') + ', from the coefficients.');
    if(o.type === 'findK') s.push('x = (' + fmt(o.meas, 3) + ' − ' + fmt(o.c0[o.mj], 3) + ') ÷ ' + sp[o.mj].nu + ' = ' + fmt(o.x, 3) + ' ' + u + '.');
    if(o.type === 'smallx'){
      s.push('Drop x next to each initial amount: x ≈ ' + fmt(o.xa, 3) + ' ' + u + '.');
      s.push('Check: ' + F(o.pct, 1) + '% of the initial amount, ' + (o.ok ? 'under 5%, so the approximation holds.' : 'over 5%, so solve the quadratic exactly: x = ' + fmt(o.xEx, 3) + ' ' + u + '.'));
    }
    if(o.type === 'square') s.push('Take the square root of both sides, then solve the linear equation: x = ' + fmt(o.x, 3) + ' ' + u + '.');
    s.push('E: ' + sp.map(function(x, i){ return x.html + ' ' + fmt(o.E[i], 3); }).join(', ') + ' ' + u + '.');
    s.push((o.Kp ? 'K<sub>p</sub>' : 'K<sub>c</sub>') + ' = ' + exprHtml(sp, o.Kp) + ' = ' + fmt(Q(sp, o.E), 3) + (o.type === 'findK' ? '.' : '; putting the E row back into the expression returns K, a check on the work.'));
    return s;
  }

  /* ------------------------------------------------ 2. Q vs K */
  /* ctx: { id, topic?, K: 'Kc'|'Kp', species (with draw: a particle template
     key in particles mode), mode: 'numbers'|'particles', c: [lo, hi]
     (numbers), per: M per particle and max count (particles) } */
  function qkGenerate(r, ctx){
    for(var t = 0; t < 200; t++){ var p = qkTry(r, ctx); if(p) return p; }
    throw new Error('q-vs-k: no problem for ' + ctx.id);
  }
  function qkTry(r, ctx){
    var sp = ctx.species, Kp = ctx.K === 'Kp', u = Kp ? 'atm' : 'M', parts = ctx.mode === 'particles';
    var roll = r(), dir = roll < 0.18 ? 'eq' : roll < 0.59 ? 'f' : 'r';
    var counts = null, c;
    if(parts){ counts = sp.map(function(s){ return inQ(s) ? r.int(1, ctx.max || 8) : 0; }); c = counts.map(function(n){ return M.round(n * ctx.per, 6); }); }
    else c = sp.map(function(s){ return inQ(s) ? between(r, ctx.c[0], ctx.c[1], 2) : 0; });
    var q = Q(sp, c), K;
    if(dir === 'eq'){ K = M.sig(q, 2); if(Math.abs(K - q) / q > 0.02) return null; }
    else { var f = Math.pow(10, 0.5 + r()); K = M.sig(dir === 'f' ? q * f : q / f, 2); }
    var Kname = ctx.K === 'Ksp' ? 'K<sub>sp</sub>' : Kp ? 'K<sub>p</sub>' : 'K<sub>c</sub>';
    var qm = [
      { value: 1 / q, why: 'That is the expression upside down: products over reactants, as for K.' },
      { value: Qflat(sp, c), why: 'Raise each concentration to its coefficient, as in the K expression.' }
    ];
    if(parts) qm.push({ value: Q(sp, counts), why: 'Those are particle counts. Turn each count into a concentration first: each particle stands for ' + fmt(ctx.per, 2) + ' M.' });
    var cmp = dir === 'eq' ? 2 : dir === 'f' ? 0 : 1, qs = fmt(q, 2), ks = fmt(K, 2), big = K > 1;
    var kOnly = 'K = ' + ks + ' is ' + (big ? 'greater' : 'less') + ' than 1, so ' + (big ? 'products are favored and the reaction moves forward.' : 'reactants are favored and the reaction moves in reverse.');
    var J = {
      f: ['Q = ' + qs + ' is less than K = ' + ks + ', so the reaction proceeds forward, toward products, until Q increases to equal K.',
        'Q = ' + qs + ' is less than K = ' + ks + ', so the reaction shifts toward reactants until Q equals K.', kOnly,
        'There are more reactant particles than product particles, so the forward reaction is faster and products form.'],
      r: ['Q = ' + qs + ' is greater than K = ' + ks + ', so the reaction proceeds in reverse, toward reactants, until Q decreases to equal K.',
        'Q = ' + qs + ' is greater than K = ' + ks + ', so the reaction shifts toward products until Q equals K.', kOnly,
        'The products are crowded, so the reverse reaction is faster and reactants form.'],
      eq: ['Q = ' + qs + ' equals K = ' + ks + ', so the mixture is at equilibrium: the forward and reverse rates are equal and there is no net change.',
        'Q = ' + qs + ' equals K = ' + ks + ', so the reaction proceeds forward until the reactants are used up.', kOnly,
        'Q equals K, so both reactions have stopped and nothing happens at the particle level.']
    }[dir];
    var why = [
      'This earns the point: it states both values, compares Q with K, and names the direction that brings Q to K.',
      dir === 'eq' ? 'When Q = K there is no net change; nothing drives the reaction forward.' : 'The direction is backward. ' + (dir === 'f' ? 'Q < K, so Q must rise: products must form.' : 'Q > K, so Q must fall: reactants must form.'),
      'The size of K alone never gives the direction; only comparing Q with K does.',
      dir === 'eq' ? 'Equilibrium is dynamic: both reactions continue at equal rates. "Stopped" loses the point.' : 'A rate argument without comparing Q and K does not earn the point; readers want Q compared with K.'
    ];
    var others = sp.filter(function(s){ return !inQ(s); });
    var mix = parts ? 'The box shows a mixture at one moment. Each particle represents ' + fmt(ctx.per, 2) + ' ' + u + '.'
      : 'At one moment a mixture has ' + list(sp.map(function(s, i){ return inQ(s) ? (Kp ? 'P<sub>' + s.html + '</sub> = ' : '[' + s.html + '] = ') + fmt(c[i], 2) + ' ' + u : null; }).filter(Boolean)) + (others.length ? ', with some ' + others.map(function(s){ return s.html + '(' + s.phase + ')'; }).join(' and ') + ' present' : '') + '.';
    return {
      kind: 'qk', ctx: ctx.id, topic: ctx.topic || 'q-and-k', mode: parts ? 'particles' : 'numbers', Kp: Kp, unit: u,
      species: sp.map(function(s){ return { html: s.html, nu: s.nu, phase: s.phase || '', draw: s.draw || null }; }),
      equation: eqHtml(sp), expr: exprHtml(sp, Kp), counts: counts, c: c, per: ctx.per || null, Q: q, K: K, dir: dir,
      text: '<p class="bt-eq">' + eqHtml(sp) + ' &nbsp; ' + Kname + ' = ' + ks + '</p><p>' + mix + '</p>',
      steps: [
        // Within 5%: the amounts are given to 2 significant figures, and a Q
        // rounded to 2 figures can sit up to 5% from the exact value.
        { key: 'Q', kind: 'num', label: 'Calculate Q = ' + exprHtml(sp, Kp), hint: (parts ? 'Concentration = count × ' + fmt(ctx.per, 2) + ' ' + u + '. ' : '') + (others.length ? 'Leave solids and liquids out.' : 'Same form as K, with the amounts right now.'), cell: cell(q, 0.05, qm), unit: '', practice: '5.F' },
        { key: 'cmp', kind: 'choice', label: 'Compare Q with K', options: ['Q < K', 'Q > K', 'Q = K'], correct: cmp, fixed: true, practice: '6.D', why: ['Q is ' + qs + ', K is ' + ks + '.', 'Q is ' + qs + ', K is ' + ks + '.', 'Q is ' + qs + ', K is ' + ks + '.'] },
        { key: 'dir', kind: 'choice', label: 'Which way does the reaction go?', options: ['Forward, toward products', 'In reverse, toward reactants', 'No net change: already at equilibrium'], correct: cmp, fixed: true, practice: '6.D',
          why: ['Q < K: products form, raising Q to K.', 'Q > K: reactants form, lowering Q to K.', 'Q = K: the mixture is at equilibrium.'] },
        { key: 'just', kind: 'choice', label: 'Which justification earns the point?', options: J, correct: 0, practice: '6.D', why: why }
      ],
      solution: [
        'Q = ' + exprHtml(sp, Kp) + (parts ? ' with each count × ' + fmt(ctx.per, 2) + ' ' + u : '') + (others.length ? ' (solids and liquids are left out)' : '') + ' = ' + fmt(q, 3) + '.',
        'Q ' + (dir === 'f' ? '<' : dir === 'r' ? '>' : '=') + ' K = ' + ks + '.',
        J[0]
      ]
    };
  }

  /* ------------------------------------------------ 3. Buffers */
  /* ctx: { id, acid: { name, HA, A, Ka } | base: { name, B, BH, Kb },
     types: ['ph','ratio','add','capacity'], c: [lo, hi] } */
  var BUF_TOPIC = { ph: 'henderson-hasselbalch', ratio: 'henderson-hasselbalch', add: 'buffer-properties', capacity: 'buffer-limits' };
  function bufGenerate(r, ctx, type){
    type = type && ctx.types.indexOf(type) > -1 ? type : r.pick(ctx.types);
    for(var t = 0; t < 200; t++){ var p = bufTry(r, ctx, type); if(p) return p; }
    throw new Error('buffer: no problem for ' + ctx.id + ' ' + type);
  }
  function bufTry(r, ctx, type){
    var isBase = !!ctx.base, a = ctx.acid || {}, b = ctx.base || {};
    var Ka = isBase ? M.C.Kw / b.Kb : a.Ka, pKa = -Math.log10(Ka), pKb = isBase ? -Math.log10(b.Kb) : null;
    var HA = isBase ? b.BH : a.HA, A = isBase ? b.B : a.A, nm = isBase ? b.name : a.name;
    var lead = '<p>' + nm + ': ' + (isBase ? 'K<sub>b</sub> of ' + b.B + ' = ' + fmt(b.Kb, 2) : 'K<sub>a</sub> of ' + a.HA + ' = ' + fmt(a.Ka, 2)) + ' at 25 °C.</p>';
    var pkaStep = { key: 'pKa', kind: 'num', label: 'pK<sub>a</sub> of ' + HA, hint: isBase ? 'pK<sub>a</sub> + pK<sub>b</sub> = 14.00 at 25 °C.' : 'pK<sub>a</sub> = −log K<sub>a</sub>.', d: 2, practice: '5.F',
      cell: cell(pKa, 0, isBase ? [{ value: pKb, why: 'That is pK<sub>b</sub> of ' + b.B + '. Henderson-Hasselbalch needs pK<sub>a</sub> of the conjugate acid ' + b.BH + ': 14.00 − pK<sub>b</sub>.' }] : [{ value: -Math.log(Ka), why: 'pK<sub>a</sub> uses the base-10 log, not ln.' }], 0.02) };
    var steps = [], sol = [], text;
    if(type === 'ph'){
      var cA = between(r, ctx.c[0], ctx.c[1], 3), cH = between(r, ctx.c[0], ctx.c[1], 3), ratio = cA / cH;
      if(Math.abs(Math.log10(ratio)) < 0.12 || !hhOk(Ka, cA, cH)) return null;
      var pH = pKa + Math.log10(ratio);
      text = lead + '<p>A buffer is ' + fmt(cH, 3) + ' M ' + HA + ' and ' + fmt(cA, 3) + ' M ' + A + '. Find its pH.</p>';
      var ms = [
        { value: pKa + Math.log(ratio), why: 'Henderson-Hasselbalch uses log (base 10), not ln.' },
        { value: pKa - Math.log10(ratio), why: 'The ratio is upside down: base over acid, [' + A + '] / [' + HA + '].' }
      ];
      if(isBase) ms.push({ value: pKb + Math.log10(ratio), why: 'You used pK<sub>b</sub>. For a weak-base buffer use pK<sub>a</sub> of ' + b.BH + ' = 14.00 − pK<sub>b</sub>.' });
      if(isBase) ms.push({ value: 14 - (pKb + Math.log10(ratio)), why: 'pOH = pK<sub>b</sub> + log([' + HA + '] / [' + A + ']); this used the ratio the wrong way round for pOH.' });
      steps.push(pkaStep, { key: 'pH', kind: 'num', label: 'pH of the buffer', hint: 'pH = pK<sub>a</sub> + log([' + A + '] / [' + HA + '])', cell: cell(pH, 0, ms, 0.02), d: 2, practice: '5.F' });
      sol.push('pK<sub>a</sub> = ' + (isBase ? '14.00 − ' + F(pKb, 2) + ' = ' : '−log(' + fmt(Ka, 2) + ') = ') + F(pKa, 2) + '.');
      sol.push('pH = ' + F(pKa, 2) + ' + log(' + fmt(cA, 3) + ' / ' + fmt(cH, 3) + ') = ' + F(pKa, 2) + ' + (' + F(Math.log10(ratio), 3) + ') = ' + F(pH, 2) + '.');
      return bufOut(ctx, type, text, steps, sol, { pKa: pKa, pH: pH, ratio: ratio, cA: cA, cH: cH });
    }
    if(type === 'ratio'){
      var off = (r() < 0.5 ? -1 : 1) * (0.15 + 0.8 * r()), target = M.round(pKa + off, 2), rat = Math.pow(10, target - pKa);
      if(Math.abs(target - pKa) < 0.12) return null;
      text = lead + '<p>You need a buffer at pH ' + F(target, 2) + ' made from ' + HA + ' and ' + A + '. What ratio [' + A + '] / [' + HA + '] do you need?</p>';
      // Within 5%, plus 0.006 so a ratio worked from the two-decimal pKa and
      // rounded to two decimal places (as the answer is shown) still counts.
      steps.push(pkaStep, { key: 'ratio', kind: 'num', label: 'Ratio [' + A + '] / [' + HA + ']', hint: 'Rearrange: log([' + A + '] / [' + HA + ']) = pH − pK<sub>a</sub>.', d: 2, practice: '5.F', cell: cell(rat, 0.05, [
        { value: 1 / rat, why: 'That is [' + HA + '] / [' + A + ']: upside down. A pH ' + (target > pKa ? 'above' : 'below') + ' pK<sub>a</sub> needs ' + (target > pKa ? 'more base than acid' : 'more acid than base') + '.' },
        { value: Math.exp(target - pKa), why: 'Undo a base-10 log with 10<sup>x</sup>, not e<sup>x</sup>.' },
        { value: target - pKa, why: 'That is the log of the ratio. Raise 10 to that power.' }
      ], 0.006) });
      steps.push({ key: 'more', kind: 'choice', label: 'Which form must be present in the larger amount?', options: [A + ' (the base form)', HA + ' (the acid form)'], correct: target > pKa ? 0 : 1, fixed: true, practice: '6.D',
        why: ['pH above pK<sub>a</sub> means [base] > [acid].', 'pH below pK<sub>a</sub> means [acid] > [base].'] });
      sol.push('pK<sub>a</sub> = ' + F(pKa, 2) + '.');
      sol.push('log([' + A + '] / [' + HA + ']) = ' + F(target, 2) + ' − ' + F(pKa, 2) + ' = ' + F(target - pKa, 2) + ', so the ratio = 10<sup>' + F(target - pKa, 2) + '</sup> = ' + fmt(rat, 2) + '.');
      return bufOut(ctx, type, text, steps, sol, { pKa: pKa, target: target, ratio: rat });
    }
    var Vb = r.pick([50.0, 100.0, 200.0, 250.0]) / 1000;
    var cA2 = between(r, ctx.c[0], ctx.c[1], 3), cH2 = between(r, ctx.c[0], ctx.c[1], 3);
    var nA = cA2 * Vb, nH = cH2 * Vb, vol = fmt(Vb * 1000, 3) + ' mL';
    if(type === 'add'){
      var acidAdded = r() < 0.5, cap = acidAdded ? nA : nH;
      var nAdd = M.sig(cap * (0.15 + 0.55 * r()), 2);
      var nA2 = acidAdded ? nA - nAdd : nA + nAdd, nH2 = acidAdded ? nH + nAdd : nH - nAdd;
      var pH0 = pKa + Math.log10(nA / nH), pH1 = pKa + Math.log10(nA2 / nH2);
      if(Math.abs(pH1 - pH0) < 0.08 || !hhOk(Ka, cA2, cH2) || !hhOk(Ka, nA2 / Vb, nH2 / Vb)) return null;
      var who = acidAdded ? 'HCl' : 'NaOH', wA = acidAdded ? nA + nAdd : nA - nAdd, wH = acidAdded ? nH - nAdd : nH + nAdd;
      text = lead + '<p>' + vol + ' of a buffer is ' + fmt(cH2, 3) + ' M ' + HA + ' and ' + fmt(cA2, 3) + ' M ' + A + '. You add ' + fmt(nAdd, 2) + ' mol of ' + who + ' (no volume change). Find the new pH.</p>';
      steps.push({ key: 'nA', kind: 'num', label: 'Moles of ' + A + ' after the reaction', unit: 'mol', practice: '5.F',
        hint: 'Start: ' + fmt(nA, 3) + ' mol ' + A + ' (M × L). ' + (acidAdded ? 'H₃O⁺ reacts with the base: ' + A + ' + H₃O⁺ → ' + HA + '.' : 'OH⁻ reacts with the acid: ' + HA + ' + OH⁻ → ' + A + ' + H₂O.'),
        cell: cell(nA2, 0.02, [
          { value: wA, why: acidAdded ? 'Added acid is used up by the base form, so ' + A + ' goes down, not up.' : 'Added base turns ' + HA + ' into ' + A + ', so ' + A + ' goes up.' },
          { value: nA, why: 'Do the stoichiometry first: the strong ' + (acidAdded ? 'acid' : 'base') + ' reacts completely with the buffer.' },
          { value: cA2, why: 'That is a concentration. Moles = M × L.' }]) });
      steps.push({ key: 'nH', kind: 'num', label: 'Moles of ' + HA + ' after the reaction', unit: 'mol', practice: '5.F', hint: 'Start: ' + fmt(nH, 3) + ' mol ' + HA + '.',
        cell: cell(nH2, 0.02, [
          { value: wH, why: acidAdded ? 'The reaction makes ' + HA + ', so it goes up.' : 'OH⁻ uses up ' + HA + ', so it goes down.' },
          { value: nH, why: 'Do the stoichiometry first: the strong ' + (acidAdded ? 'acid' : 'base') + ' reacts completely.' }]) });
      steps.push({ key: 'pH', kind: 'num', label: 'The new pH', hint: 'Henderson-Hasselbalch with moles: the volume cancels in the ratio.', d: 2, practice: '5.F',
        cell: cell(pH1, 0, [
          { value: pKa + Math.log10(wA / wH), why: 'The changes went the wrong way: added ' + (acidAdded ? 'acid lowers' : 'base raises') + ' the pH a little.' },
          { value: pH0, why: 'That is the pH before the addition.' },
          { value: pKa + Math.log(nA2 / nH2), why: 'Use log (base 10), not ln.' },
          { value: pKa - Math.log10(nA2 / nH2), why: 'The ratio is upside down: base over acid.' }], 0.02) });
      sol.push((acidAdded ? A + ' + H₃O⁺ → ' + HA : HA + ' + OH⁻ → ' + A + ' + H₂O') + ': all ' + fmt(nAdd, 2) + ' mol of ' + who + ' reacts.');
      sol.push(A + ': ' + fmt(nA, 3) + ' ' + (acidAdded ? '−' : '+') + ' ' + fmt(nAdd, 2) + ' = ' + fmt(nA2, 3) + ' mol. ' + HA + ': ' + fmt(nH, 3) + ' ' + (acidAdded ? '+' : '−') + ' ' + fmt(nAdd, 2) + ' = ' + fmt(nH2, 3) + ' mol.');
      sol.push('pH = ' + F(pKa, 2) + ' + log(' + fmt(nA2, 3) + ' / ' + fmt(nH2, 3) + ') = ' + F(pH1, 2) + '. It was ' + F(pH0, 2) + ': a buffer changes pH only a little.');
      return bufOut(ctx, type, text, steps, sol, { pKa: pKa, pH0: pH0, pH: pH1, nA: nA2, nH: nH2, added: nAdd, acidAdded: acidAdded, cA: cA2, cH: cH2, L: Vb });
    }
    var k = r.pick([2, 3, 4, 5]), high = { cH: M.sig(cH2 * k, 3), cA: M.sig(cA2 * k, 3) }, low = { cH: cH2, cA: cA2 };
    if(Math.abs(high.cA / high.cH - low.cA / low.cH) > 1e-9 * low.cA / low.cH) return null;
    var vsAcid = r() < 0.5, firstHigh = r() < 0.5, X1 = firstHigh ? high : low, X2 = firstHigh ? low : high;
    var capMol = (vsAcid ? high.cA : high.cH) * Vb, form = vsAcid ? A : HA, oth = vsAcid ? HA : A;
    text = lead + '<p>Buffer 1 is ' + fmt(X1.cH, 3) + ' M ' + HA + ' and ' + fmt(X1.cA, 3) + ' M ' + A + '. Buffer 2 is ' + fmt(X2.cH, 3) + ' M ' + HA + ' and ' + fmt(X2.cA, 3) + ' M ' + A + '. Each is ' + vol + '.</p>';
    steps.push({ key: 'same', kind: 'choice', label: 'How do the pH values of the two buffers compare?', options: ['They are the same', 'Buffer 1 has the higher pH', 'Buffer 2 has the higher pH'], correct: 0, fixed: true, practice: '6.D',
      why: ['Both have the same ratio [' + A + '] / [' + HA + '], and the pH depends only on the ratio and pK<sub>a</sub>.', 'The pH depends on the ratio, not on how concentrated the buffer is.', 'The pH depends on the ratio, not on how concentrated the buffer is.'] });
    steps.push({ key: 'which', kind: 'choice', label: 'Which buffer can neutralize more added strong ' + (vsAcid ? 'acid' : 'base') + ' before its pH changes sharply?', options: ['Buffer 1', 'Buffer 2'], correct: firstHigh ? 0 : 1, fixed: true, practice: '6.D',
      why: [firstHigh ? 'It has more moles of ' + form + ' to react with the added ' + (vsAcid ? 'acid' : 'base') + ': greater capacity.' : 'Same ratio, but fewer moles of each component: less capacity.',
        firstHigh ? 'Same ratio, but fewer moles of each component: less capacity.' : 'It has more moles of ' + form + ' to react with the added ' + (vsAcid ? 'acid' : 'base') + ': greater capacity.'] });
    steps.push({ key: 'cap', kind: 'num', label: 'In all, how many moles of strong ' + (vsAcid ? 'acid' : 'base') + ' can the more concentrated buffer neutralize?', unit: 'mol', practice: '5.F',
      hint: 'Added ' + (vsAcid ? 'H₃O⁺ reacts with ' + A : 'OH⁻ reacts with ' + HA) + ' until that component runs out.',
      cell: cell(capMol, 0.02, [
        { value: (vsAcid ? high.cH : high.cA) * Vb, why: 'Added ' + (vsAcid ? 'acid reacts with the base form, ' + A : 'base reacts with the acid form, ' + HA) + ', so ' + form + ' sets the limit, not ' + oth + '.' },
        { value: vsAcid ? high.cA : high.cH, why: 'That is a concentration. Moles = M × L.' }]) });
    sol.push('Both ratios are ' + fmt(cA2 / cH2, 3) + ', so the pH values are equal.');
    sol.push('Capacity depends on the amounts: the more concentrated buffer has ' + k + ' times as much of each component.');
    sol.push('It neutralizes up to ' + fmt(vsAcid ? high.cA : high.cH, 3) + ' M × ' + fmt(Vb, 3) + ' L = ' + fmt(capMol, 3) + ' mol of strong ' + (vsAcid ? 'acid' : 'base') + ', when its ' + form + ' runs out.');
    return bufOut(ctx, type, text, steps, sol, { pKa: pKa, cap: capMol, high: firstHigh ? 1 : 2, b1: X1, b2: X2, L: Vb, vsAcid: vsAcid });
  }
  /* The exact pH of a buffer (charge balance with water), to keep only
     problems where Henderson-Hasselbalch, the method the exam expects, is
     within 0.02 of the truth: neither component so dilute next to [H₃O⁺] or
     [OH⁻] that the ratio shifts. */
  function bufExactPH(Ka, cA, cH){
    var lo = -14, hi = 0, Kw = M.C.Kw;
    for(var i = 0; i < 100; i++){ var m = (lo + hi) / 2, h = Math.pow(10, m), oh = Kw / h; if(h * (cA + h - oh) - Ka * (cH - h + oh) > 0) hi = m; else lo = m; }
    return -(lo + hi) / 2;
  }
  function hhOk(Ka, cA, cH){ var r = cA / cH; return r >= 0.1 && r <= 10 && Math.abs(bufExactPH(Ka, cA, cH) - (-Math.log10(Ka) + Math.log10(r))) <= 0.02; }
  function bufOut(ctx, type, text, steps, sol, v){ return { kind: 'buffer', type: type, ctx: ctx.id, topic: BUF_TOPIC[type], text: text, steps: steps, solution: sol, values: v }; }

  /* ------------------------------------------------ 4. Titration curves */
  /* sys: { kind: 'sa'|'wa'|'wb'|'di', Ca (M), Va (mL), Ct (M), Ka: [..]
     (acids), Kb (wb) }. pH at a volume of titrant from the exact charge
     balance, solved by bisection on log[H₃O⁺]: every point on the curve is
     the equilibrium math, with no approximations. */
  function nbar(h, Ka){
    // Average number of protons an acid molecule has lost (0..n).
    var n = Ka.length, prod = 1, s = Math.pow(h, n), num = 0;
    for(var k = 1; k <= n; k++){ prod *= Ka[k - 1]; var t = prod * Math.pow(h, n - k); s += t; num += k * t; }
    return num / s;
  }
  function titrationPH(sys, v){
    var V = sys.Va + v, Kw = M.C.Kw, CA = sys.Ca * sys.Va / V, CT = sys.Ct * v / V, f;
    if(sys.kind === 'wb'){ var Ka = Kw / sys.Kb; f = function(h){ return h + CA * h / (h + Ka) - Kw / h - CT; }; }
    else if(sys.kind === 'sa') f = function(h){ return h + CT - Kw / h - CA; };
    else f = function(h){ return h + CT - Kw / h - CA * nbar(h, sys.Ka); };
    var lo = -16, hi = 1.5;
    for(var i = 0; i < 100; i++){ var mid = (lo + hi) / 2; if(f(Math.pow(10, mid)) > 0) hi = mid; else lo = mid; }
    return -(lo + hi) / 2;
  }
  function titrationEq(sys){ var n = sys.Ca * sys.Va / sys.Ct; return sys.kind === 'di' ? [n, 2 * n] : [n]; }
  function titrationCurve(sys, vmax, step){
    var pts = [], st = step || vmax / 240;
    for(var v = 0; v <= vmax + 1e-9; v += st) pts.push(M.round(v, 4));
    titrationEq(sys).forEach(function(e){ for(var d = -1; d <= 1.0001; d += 0.05){ var w = M.round(e + d, 4); if(w > 0 && w < vmax) pts.push(w); } });
    pts.sort(function(a, b){ return a - b; });
    return pts.filter(function(v, i){ return !i || v - pts[i - 1] > 1e-6; }).map(function(v){ return [v, titrationPH(sys, v)]; });
  }
  var INDICATORS = [
    { name: 'Methyl orange', lo: 3.1, hi: 4.4 },
    { name: 'Methyl red', lo: 4.4, hi: 6.2 },
    { name: 'Bromothymol blue', lo: 6.0, hi: 7.6 },
    { name: 'Phenolphthalein', lo: 8.2, hi: 10.0 },
    { name: 'Alizarin yellow R', lo: 10.1, hi: 12.0 }
  ];
  /* ctx: { id, kind, analyte, titrant, HA?, A?, HA1? (diprotic middle form),
     B?, BH?, Ka?: [..], pKa1?: [lo, hi], gap?: [lo, hi] (diprotic: pKa2 −
     pKa1), Kb?, Ca: [lo, hi], Va: [mL...], Ct: [lo, hi] } */
  function titGenerate(r, ctx){
    for(var t = 0; t < 300; t++){ var p = titTry(r, ctx); if(p) return p; }
    throw new Error('titration: no curve for ' + ctx.id);
  }
  function titTry(r, ctx){
    var sys = { kind: ctx.kind, Ca: between(r, ctx.Ca[0], ctx.Ca[1], 3), Va: r.pick(ctx.Va), Ct: between(r, ctx.Ct[0], ctx.Ct[1], 3) };
    if(ctx.Ka) sys.Ka = ctx.Ka.slice();
    if(ctx.kind === 'di'){
      var p1 = M.round(ctx.pKa1[0] + (ctx.pKa1[1] - ctx.pKa1[0]) * r(), 2), p2 = M.round(p1 + ctx.gap[0] + (ctx.gap[1] - ctx.gap[0]) * r(), 2);
      sys.Ka = [M.sig(Math.pow(10, -p1), 2), M.sig(Math.pow(10, -p2), 2)];
    }
    if(ctx.Kb) sys.Kb = ctx.Kb;
    var eqs = titrationEq(sys), e1 = eqs[0], last = eqs[eqs.length - 1];
    if(e1 < 10 || last > 45) return null;
    var vmax = Math.ceil(last * 1.6 / 5) * 5;
    var pKa = sys.kind === 'wb' ? 14 + Math.log10(sys.Kb) : sys.kind === 'sa' ? null : -Math.log10(sys.Ka[0]);
    var pKa2 = sys.kind === 'di' ? -Math.log10(sys.Ka[1]) : null;
    var half = sys.kind === 'sa' ? null : e1 / 2, phHalf = half == null ? null : titrationPH(sys, half);
    if(pKa != null && Math.abs(phHalf - pKa) > 0.05) return null;
    var half2 = sys.kind === 'di' ? 1.5 * e1 : null, phHalf2 = half2 == null ? null : titrationPH(sys, half2);
    if(pKa2 != null && Math.abs(phHalf2 - pKa2) > 0.05) return null;
    var phEq = titrationPH(sys, last);
    var fits = INDICATORS.map(function(d, i){ return d.lo <= phEq && phEq <= d.hi ? i : -1; }).filter(function(i){ return i > -1; });
    if(fits.length !== 1) return null;
    // The jump is steep: 0.5 mL either side of the last equivalence point
    // spans at least 2 pH units.
    if(Math.abs(titrationPH(sys, last + 0.5) - titrationPH(sys, last - 0.5)) < 2) return null;
    var regions = sys.kind === 'sa' ? ['start', 'before', 'eq', 'after'] : sys.kind === 'di' ? ['start', 'buffer1', 'eq1', 'buffer2', 'eq2', 'after'] : ['start', 'buffer', 'half', 'eq', 'after'];
    var reg = r.pick(regions);
    var spot = { start: 0, before: e1 * (0.3 + 0.4 * r()), buffer: e1 * (0.15 + 0.2 * r()), half: half, eq: e1, after: last * (1.2 + 0.25 * r()),
      buffer1: e1 * (0.25 + 0.15 * r()), eq1: e1, buffer2: e1 * (1.6 + 0.15 * r()), eq2: last }[reg];
    spot = M.round(spot, 2);
    var T = titSpecies(ctx, sys);
    var p = {
      kind: 'titration', ctx: ctx.id, topic: ctx.topic || 'acid-base-titrations', sys: sys, vmax: vmax, eqs: eqs,
      half: half, half2: half2, pKa: pKa, pKa2: pKa2, phHalf: phHalf, phHalf2: phHalf2, phEq: phEq, phEqs: eqs.map(function(e){ return titrationPH(sys, e); }),
      indicator: fits[0], curve: titrationCurve(sys, vmax),
      text: '<p>' + fmt(sys.Va, 3) + ' mL of ' + fmt(sys.Ca, 3) + ' M ' + ctx.analyte + ' is titrated with ' + fmt(sys.Ct, 3) + ' M ' + ctx.titrant + '.</p>',
      point: { region: reg, v: spot, pH: titrationPH(sys, spot), options: T.order.map(function(k){ return T.text[k]; }), correct: T.order.indexOf(reg), why: T.order.map(function(k){ return T.why[k]; }) }
    };
    titSteps(p, ctx);
    return p;
  }
  /* The reader's steps. Volumes are read off the graph, so they count within
     0.6 mL; pK<sub>a</sub> within 0.15 of the pH at half-equivalence. */
  function titSteps(p, ctx){
    var sys = p.sys, e = p.eqs, V = 0.6, di = sys.kind === 'di', wb = sys.kind === 'wb', S = [], sol = [];
    var eqName = di ? 'the first equivalence point' : 'the equivalence point';
    var volCell = function(v, ms){ return cell(v, 0, ms, V); };
    S.push({ key: 'eq', kind: 'vol', max: p.vmax, label: 'Volume of titrant at ' + eqName, hint: 'The middle of the steepest part of the curve.', unit: 'mL', practice: '5.D',
      cell: volCell(e[0], (p.half != null ? [{ value: p.half, why: 'That is the half-equivalence point, halfway to the equivalence point. The equivalence point is the middle of the steep rise.' }] : []).concat([{ value: p.vmax, why: 'That is the total volume on the axis, not the equivalence volume.' }])) });
    if(di) S.push({ key: 'eq2', kind: 'vol', max: p.vmax, label: 'Volume of titrant at the second equivalence point', hint: 'A diprotic acid gives two jumps; the second needs twice the volume of the first.', unit: 'mL', practice: '5.D',
      cell: volCell(e[1], [{ value: e[0], why: 'That is the first equivalence point. The second comes at twice that volume.' }, { value: p.half2, why: 'That is halfway between the two equivalence points, where pH = pK<sub>a2</sub>.' }]) });
    if(p.half != null){
      S.push({ key: 'half', kind: 'vol', max: p.vmax, label: 'Volume at the half-equivalence point' + (di ? ' (first proton)' : ''), hint: 'Half the volume needed to reach ' + eqName + '.', unit: 'mL', practice: '5.D',
        cell: volCell(p.half, [{ value: e[0], why: 'That is the equivalence point itself. Half-equivalence is at half that volume.' }, { value: e[0] * 2, why: 'Halve the equivalence volume; do not double it.' }]) });
      var pk = wb ? 'pK<sub>a</sub> of ' + ctx.BH : di ? 'pK<sub>a1</sub>' : 'pK<sub>a</sub> of ' + ctx.HA;
      S.push({ key: 'pKa', kind: 'num', label: 'Read ' + pk + ' from the curve', hint: 'At half-equivalence, [acid] = [conjugate base], so pH = pK<sub>a</sub>.', d: 2, practice: '5.D',
        cell: cell(p.phHalf, 0, [{ value: p.phEqs[0], why: 'That is the pH at the equivalence point. pK<sub>a</sub> equals the pH at the half-equivalence point.' }].concat(wb ? [{ value: 14 - p.phHalf, why: 'That is pK<sub>b</sub> of ' + ctx.B + '. The curve gives pK<sub>a</sub> of ' + ctx.BH + ' directly: pH at half-equivalence.' }] : []), 0.15) });
    }
    if(di) S.push({ key: 'pKa2', kind: 'num', label: 'Read pK<sub>a2</sub> from the curve', hint: 'Halfway between the two equivalence points, [' + ctx.HA1 + '] = [' + ctx.A + '].', d: 2, practice: '5.D',
      cell: cell(p.phHalf2, 0, [{ value: p.phHalf, why: 'That is pK<sub>a1</sub>. pK<sub>a2</sub> is the pH halfway between the two equivalence points.' }, { value: p.phEqs[0], why: 'That is the pH at the first equivalence point.' }], 0.15) });
    var ind = INDICATORS[p.indicator], last = e[e.length - 1];
    // Volume at which the curve crosses a pH near the last equivalence point
    // (the curve rises for an acid analyte, falls for a base).
    var crossAt = function(ph){
      var lo = Math.max(0, last - 0.25 * last), hi = last + 0.25 * last, up = !wb;
      for(var j = 0; j < 60; j++){ var m = (lo + hi) / 2, y = titrationPH(sys, m); if(up ? y < ph : y > ph) lo = m; else hi = m; }
      return (lo + hi) / 2;
    };
    // An indicator whose whole range sits on the steep jump changes color
    // within a drop or two (0.1 mL) of equivalence: not the best match, but not
    // wrong in practice, and the feedback says so.
    var inJump = function(d){ return Math.max(Math.abs(crossAt(d.lo) - last), Math.abs(crossAt(d.hi) - last)) <= 0.1; };
    S.push({ key: 'indicator', kind: 'choice', label: 'Which indicator fits ' + (di ? 'the second equivalence point' : 'this titration') + ' best? Use the table of color-change ranges.', options: INDICATORS.map(function(d){ return d.name + ' (pH ' + F(d.lo, 1) + '–' + F(d.hi, 1) + ')'; }), correct: p.indicator, fixed: true, practice: '2.B',
      why: INDICATORS.map(function(d, i){
        if(i === p.indicator) return 'Its range, pH ' + F(d.lo, 1) + '–' + F(d.hi, 1) + ', contains the pH at the equivalence point (' + F(p.phEq, 2) + '), so it changes color on the steep part.';
        var base = 'Its range, pH ' + F(d.lo, 1) + '–' + F(d.hi, 1) + ', does not contain the pH at the equivalence point (' + F(p.phEq, 2) + ')';
        return inJump(d) ? base + ', so it is not the best match. The jump here is so steep that it would still change color within a drop or two of the equivalence point, but the best choice is the indicator whose range contains the equivalence pH.'
          : base + ': it would change color ' + ((wb ? d.lo > p.phEq : d.hi < p.phEq) ? 'too early' : 'too late') + '.';
      }) });
    S.push({ key: 'species', kind: 'choice', label: 'The dot on the curve is at ' + F(p.point.v, 2) + ' mL. Which species are present in the largest amounts there?', options: p.point.options, correct: p.point.correct, fixed: true, practice: '1.B', why: p.point.why });
    sol.push('Equivalence: moles of titrant = moles of ' + (wb ? 'base' : 'acid') + (di ? ' (per proton)' : '') + ': V = ' + fmt(sys.Ca, 3) + ' M × ' + fmt(sys.Va, 3) + ' mL ÷ ' + fmt(sys.Ct, 3) + ' M = ' + F(e[0], 1) + ' mL' + (di ? '; the second at ' + F(e[1], 1) + ' mL' : '') + '.');
    if(p.half != null) sol.push('Half-equivalence at ' + F(p.half, 1) + ' mL, where pH = ' + F(p.phHalf, 2) + ' = pK<sub>a</sub>' + (di ? '1' : '') + (wb ? ' of ' + ctx.BH + ' (pK<sub>b</sub> = 14.00 − ' + F(p.phHalf, 2) + ' = ' + F(14 - p.phHalf, 2) + ')' : '') + '.');
    if(di) sol.push('Halfway between the equivalence points (' + F(p.half2, 1) + ' mL), pH = ' + F(p.phHalf2, 2) + ' = pK<sub>a2</sub>.');
    sol.push('pH at ' + (di ? 'the second' : 'the') + ' equivalence point = ' + F(p.phEq, 2) + (sys.kind === 'sa' ? ' (neutral salt)' : wb ? ' (the conjugate acid makes it acidic)' : ' (the conjugate base makes it basic)') + ', inside the range of ' + ind.name + ' (' + F(ind.lo, 1) + '–' + F(ind.hi, 1) + ').');
    sol.push('At ' + F(p.point.v, 2) + ' mL: ' + p.point.why[p.point.correct]);
    p.steps = S; p.solution = sol; p.last = last;
  }
  function titSpecies(ctx, sys){
    var T = {};
    if(sys.kind === 'sa'){
      T.order = ['start', 'before', 'eq', 'after'];
      T.text = { start: 'H₃O⁺ and Cl⁻, no Na⁺ yet', before: 'H₃O⁺ in excess, with Na⁺ and Cl⁻', eq: 'Na⁺ and Cl⁻ only (pH 7)', after: 'OH⁻ in excess, with Na⁺ and Cl⁻' };
      T.why = { start: 'Before any base is added, HCl is fully ionized: H₃O⁺ and Cl⁻.', before: 'Some H₃O⁺ has been neutralized; the rest is still in excess.', eq: 'Every H₃O⁺ has been neutralized, and neither Na⁺ nor Cl⁻ reacts with water.', after: 'Past equivalence, added OH⁻ has nothing left to react with.' };
      return T;
    }
    if(sys.kind === 'wb'){
      var B = ctx.B, BH = ctx.BH;
      T.order = ['start', 'buffer', 'half', 'eq', 'after'];
      T.text = { start: B + ' and water only, mostly un-ionized', buffer: 'More ' + B + ' than ' + BH + ' (a buffer)', half: B + ' and ' + BH + ' in equal amounts', eq: BH + ' and Cl⁻, no ' + B + ' left', after: 'H₃O⁺ in excess, with ' + BH + ' and Cl⁻' };
      T.why = { start: 'No acid added yet: a weak base is mostly un-ionized.', buffer: 'Less than half the base has become ' + BH + ': a buffer with more base.', half: 'Half the base has been converted, so pH = pK<sub>a</sub> of ' + BH + '.', eq: 'All the base has become its conjugate acid, so the solution is acidic.', after: 'Past equivalence, added H₃O⁺ is in excess and sets the pH.' };
      return T;
    }
    if(sys.kind === 'di'){
      var H2 = ctx.HA, H1 = ctx.HA1, A2 = ctx.A;
      T.order = ['start', 'buffer1', 'eq1', 'buffer2', 'eq2', 'after'];
      T.text = { start: H2 + ', mostly un-ionized', buffer1: H2 + ' and ' + H1, eq1: H1 + ' (with Na⁺)', buffer2: H1 + ' and ' + A2, eq2: A2 + ' (with Na⁺)', after: A2 + ' and excess OH⁻' };
      T.why = { start: 'No base added: the weak acid is mostly un-ionized.', buffer1: 'Before the first equivalence point, some ' + H2 + ' has become ' + H1 + '.', eq1: 'At the first equivalence point each ' + H2 + ' has lost one proton.', buffer2: 'Between the equivalence points, ' + H1 + ' is being converted to ' + A2 + '.', eq2: 'At the second equivalence point each molecule has lost both protons.', after: 'Past the second equivalence point, OH⁻ is in excess.' };
      return T;
    }
    var HA = ctx.HA, A = ctx.A;
    T.order = ['start', 'buffer', 'half', 'eq', 'after'];
    T.text = { start: HA + ' and water only, mostly un-ionized', buffer: 'More ' + HA + ' than ' + A + ' (a buffer)', half: HA + ' and ' + A + ' in equal amounts', eq: A + ' and Na⁺, no ' + HA + ' left', after: 'OH⁻ in excess, with ' + A + ' and Na⁺' };
    T.why = { start: 'No base added: a weak acid is mostly un-ionized.', buffer: 'Less than half the acid has become ' + A + ': a buffer with more acid.', half: 'Half the acid has been converted, so [' + HA + '] = [' + A + '] and pH = pK<sub>a</sub>.', eq: 'All the acid has become its conjugate base, so the solution is basic.', after: 'Past equivalence, added OH⁻ is in excess and sets the pH.' };
    return T;
  }

  /* ------------------------------------------------ 5. Particle pictures */
  /* Molecules are drawn from atoms { el, dx, dy, r?, label? }. Every atom
     carries its symbol, so color is never the only cue, and every picture
     has a text alternative built from the same counts it draws. */
  var TEMPL = {
    A: [{ el: 'A', dx: 0, dy: 0 }], B: [{ el: 'B', dx: 0, dy: 0 }],
    A2: [{ el: 'A', dx: -9, dy: 0 }, { el: 'A', dx: 9, dy: 0 }], B2: [{ el: 'B', dx: -9, dy: 0 }, { el: 'B', dx: 9, dy: 0 }],
    AB: [{ el: 'A', dx: -9, dy: 0 }, { el: 'B', dx: 9, dy: 0 }],
    H2: [{ el: 'H', dx: -6, dy: 0, r: 6 }, { el: 'H', dx: 6, dy: 0, r: 6 }],
    O2: [{ el: 'O', dx: -9, dy: 0 }, { el: 'O', dx: 9, dy: 0 }], N2: [{ el: 'N', dx: -9, dy: 0 }, { el: 'N', dx: 9, dy: 0 }],
    Cl2: [{ el: 'Cl', dx: -10, dy: 0, r: 10 }, { el: 'Cl', dx: 10, dy: 0, r: 10 }],
    CO: [{ el: 'C', dx: -9, dy: 0 }, { el: 'O', dx: 9, dy: 0 }],
    H2O: [{ el: 'O', dx: 0, dy: 0 }, { el: 'H', dx: -9, dy: 8, r: 6 }, { el: 'H', dx: 9, dy: 8, r: 6 }],
    NH3: [{ el: 'N', dx: 0, dy: 0 }, { el: 'H', dx: -11, dy: 6, r: 6 }, { el: 'H', dx: 11, dy: 6, r: 6 }, { el: 'H', dx: 0, dy: -12, r: 6 }],
    CO2: [{ el: 'O', dx: -17, dy: 0 }, { el: 'C', dx: 0, dy: 0 }, { el: 'O', dx: 17, dy: 0 }],
    HCl: [{ el: 'H', dx: -10, dy: 0, r: 6 }, { el: 'Cl', dx: 5, dy: 0, r: 10 }],
    HA: [{ el: 'H', dx: -10, dy: 0, r: 6 }, { el: 'A', dx: 5, dy: 0, r: 10 }],
    'A-': [{ el: 'A', dx: 0, dy: 0, r: 10, label: 'A⁻' }],
    'H3O+': [{ el: 'O', dx: 0, dy: 0, label: 'O⁺' }, { el: 'H', dx: -10, dy: 7, r: 6 }, { el: 'H', dx: 10, dy: 7, r: 6 }, { el: 'H', dx: 0, dy: -12, r: 6 }],
    // Gas-phase species the equilibrium tools draw. Flat projections with the
    // real shapes: NO₂, SO₂ and NOCl bent, SO₃ trigonal planar, PCl₃ a
    // pyramid seen from above, PCl₅ a trigonal bipyramid (one equatorial Cl
    // behind P). z orders atoms back to front.
    I2: [{ el: 'I', dx: -11, dy: 0, r: 12 }, { el: 'I', dx: 11, dy: 0, r: 12 }],
    HI: [{ el: 'H', dx: -13, dy: 0, r: 6 }, { el: 'I', dx: 4, dy: 0, r: 12 }],
    NO: [{ el: 'N', dx: -8, dy: 0 }, { el: 'O', dx: 8, dy: 0 }],
    NO2: [{ el: 'O', dx: -13, dy: 6 }, { el: 'O', dx: 13, dy: 6 }, { el: 'N', dx: 0, dy: -2, z: 1 }],
    N2O4: [{ el: 'O', dx: -17, dy: -9, r: 8 }, { el: 'O', dx: -17, dy: 9, r: 8 }, { el: 'O', dx: 17, dy: -9, r: 8 }, { el: 'O', dx: 17, dy: 9, r: 8 }, { el: 'N', dx: -7, dy: 0, r: 8, z: 1 }, { el: 'N', dx: 7, dy: 0, r: 8, z: 1 }],
    SO2: [{ el: 'O', dx: -14, dy: 7 }, { el: 'O', dx: 14, dy: 7 }, { el: 'S', dx: 0, dy: -2, r: 11, z: 1 }],
    SO3: [{ el: 'O', dx: 0, dy: -16 }, { el: 'O', dx: -14, dy: 8 }, { el: 'O', dx: 14, dy: 8 }, { el: 'S', dx: 0, dy: 0, r: 10, z: 1 }],
    NOCl: [{ el: 'O', dx: -14, dy: 6 }, { el: 'Cl', dx: 15, dy: 6, r: 10 }, { el: 'N', dx: 0, dy: -2, z: 1 }],
    PCl3: [{ el: 'Cl', dx: 0, dy: -16, r: 9 }, { el: 'Cl', dx: -14, dy: 8, r: 9 }, { el: 'Cl', dx: 14, dy: 8, r: 9 }, { el: 'P', dx: 0, dy: 0, r: 10, z: 1 }],
    PCl5: [{ el: 'Cl', dx: 7, dy: -7, r: 8 }, { el: 'P', dx: 0, dy: 0, r: 10, z: 1 }, { el: 'Cl', dx: 0, dy: -17, r: 8, z: 2 }, { el: 'Cl', dx: 0, dy: 17, r: 8, z: 2 }, { el: 'Cl', dx: -17, dy: 2, r: 8, z: 2 }, { el: 'Cl', dx: 15, dy: 7, r: 8, z: 2 }]
  };
  var ELCLS = { A: 'pa', B: 'pb', H: 'ph', O: 'po', N: 'pn', Cl: 'pcl', C: 'pc', I: 'pi', S: 'ps', P: 'pp', cat: 'pcat', ani: 'pani' };
  var NAMES = { I2: 'I₂', HI: 'HI', NO: 'NO', NO2: 'NO₂', N2O4: 'N₂O₄', SO2: 'SO₂', SO3: 'SO₃', NOCl: 'NOCl', PCl3: 'PCl₃', PCl5: 'PCl₅', A: 'A', B: 'B', A2: 'A₂', B2: 'B₂', AB: 'AB', H2: 'H₂', O2: 'O₂', N2: 'N₂', Cl2: 'Cl₂', CO: 'CO', H2O: 'H₂O', NH3: 'NH₃', CO2: 'CO₂', HCl: 'HCl', HA: 'HA', 'A-': 'A⁻', 'H3O+': 'H₃O⁺' };
  function rot(dx, dy, a){ var c = Math.cos(a), s = Math.sin(a); return [dx * c - dy * s, dx * s + dy * c]; }
  function atomSvg(x, y, at){
    var rr = at.r || 9, lab = at.label || at.el, fs = rr < 7 ? 9 : lab.length > 1 ? 9.5 : 11;
    // A space-filling sphere: the colored body, a soft shadow on the lower
    // right and a specular highlight on the upper left (no gradients, so the
    // markup works in any SVG it is pasted into). The circle comes first:
    // scripts/lib/apchem-tool-checks/particle-diagrams.mjs reads its cx/cy.
    var X = x.toFixed(1), Y = y.toFixed(1);
    return '<g class="pt-atom ' + (ELCLS[at.el] || 'pa') + '"><circle cx="' + X + '" cy="' + Y + '" r="' + rr + '"/>' +
      '<path class="pt-shade" d="M' + (x - rr * 0.707).toFixed(1) + ' ' + (y + rr * 0.707).toFixed(1) + 'A' + rr + ' ' + rr + ' 0 0 0 ' + (x + rr * 0.707).toFixed(1) + ' ' + (y - rr * 0.707).toFixed(1) + 'A' + (rr * 1.15).toFixed(1) + ' ' + (rr * 1.15).toFixed(1) + ' 0 0 1 ' + (x - rr * 0.707).toFixed(1) + ' ' + (y + rr * 0.707).toFixed(1) + 'Z"/>' +
      '<ellipse class="pt-hi" cx="' + (x - rr * 0.36).toFixed(1) + '" cy="' + (y - rr * 0.4).toFixed(1) + '" rx="' + (rr * 0.36).toFixed(1) + '" ry="' + (rr * 0.24).toFixed(1) + '" transform="rotate(-35 ' + (x - rr * 0.36).toFixed(1) + ' ' + (y - rr * 0.4).toFixed(1) + ')"/>' +
      '<text x="' + X + '" y="' + (y + fs * 0.36).toFixed(1) + '" text-anchor="middle" font-size="' + fs + '">' + lab + '</text></g>';
  }
  function molSvg(kind, x, y, a){
    var t = TEMPL[kind] || TEMPL.A;
    return '<g class="pt-mol">' + t.slice().sort(function(p, q){ return (p.z || 0) - (q.z || 0) || (q.r || 9) - (p.r || 9); }).map(function(at){ var p = rot(at.dx, at.dy, a || 0); return atomSvg(x + p[0], y + p[1], at); }).join('') + '</g>';
  }
  function describe(counts, names){
    names = names || {};
    var k = Object.keys(counts).filter(function(x){ return counts[x] > 0; });
    if(!k.length) return 'nothing';
    return list(k.map(function(x){ return counts[x] + ' ' + (names[x] || NAMES[x] || x); }));
  }
  /* A box of particles, laid out on a jittered grid from a seeded rng so the
     same problem always draws the same picture. */
  function boxSvg(counts, seed, o){
    o = o || {};
    var W = o.w || 220, H = o.h || 150, r = M.rng(seed || 1), items = [];
    Object.keys(counts).forEach(function(k){ for(var i = 0; i < counts[k]; i++) items.push(k); });
    var n = items.length, cols = Math.max(3, Math.ceil(Math.sqrt(n * W / H))), rows = Math.max(2, Math.ceil(n / cols));
    var cw = (W - 20) / cols, ch = (H - 20) / rows, slots = [];
    for(var i = 0; i < cols * rows; i++) slots.push(i);
    slots = shuffleWith(r, slots).slice(0, n);
    items = shuffleWith(r, items);
    var g = items.map(function(k, j){
      var s = slots[j], cx = 10 + cw * (s % cols + 0.5) + (r() - 0.5) * cw * 0.2, cy = 10 + ch * (Math.floor(s / cols) + 0.5) + (r() - 0.5) * ch * 0.2;
      return molSvg(k, cx, cy, (r() - 0.5) * 2.2);
    }).join('');
    var label = o.label || 'A box containing ' + describe(counts, o.names);
    return '<svg class="chem-svg pt-box" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + label + '"><rect class="pt-frame" x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="10"/>' + g + '</svg>';
  }
  /* An ion and six water molecules. orient: 'O-in' (oxygen toward the ion),
     'H-in' (hydrogens toward it), 'mixed' (no pattern). */
  function hydrationSvg(ion, orient, seed, nw){
    var W = 200, H = 180, cx = 100, cy = 90, r = M.rng(seed || 3), g = [], NW = nw || 6;
    for(var i = 0; i < NW; i++){
      var a = i * 2 * Math.PI / NW + 0.3, x = cx + 54 * Math.cos(a), y = cy + 54 * Math.sin(a);
      var o = orient === 'mixed' ? (i % 2 ? 'O-in' : 'H-in') : orient;
      // The water template has O at the origin and both H toward +y. Rotating
      // by ang turns +y to (−sin ang, cos ang); point it away from the ion for
      // O-in and toward the ion for H-in.
      var out = Math.atan2(y - cy, x - cx), face = o === 'O-in' ? out : out + Math.PI;
      var ang = face - Math.PI / 2 + (orient === 'mixed' ? (r() - 0.5) * 1.2 : 0);
      g.push(molSvg('H2O', x, y, ang));
    }
    var lab = ion.name + ' (' + ion.label + ') with ' + ['', '', '', 'three', 'four', 'five', 'six'][NW] + ' water molecules around it, ' + (orient === 'O-in' ? 'each with its oxygen end pointing toward the ion' : orient === 'H-in' ? 'each with its hydrogen ends pointing toward the ion' : 'in no pattern: some point oxygen and some point hydrogen toward the ion');
    return '<svg class="chem-svg pt-box" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + lab + '"><rect class="pt-frame" x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" rx="10"/>' + g.join('') +
      atomSvg(cx, cy, { el: ion.charge > 0 ? 'cat' : 'ani', r: 18, label: ion.label }).replace('font-size="9"', 'font-size="11"') + '</svg>';
  }
  /* ctx: { id, topic, kind: 'hydration' (ions: [{ name, label, el, charge }])
     | 'acid' (acids: [{ name, formula, anion, strong?, Ka?, c }])
     | 'limiting' (reactions: [{ equation, species: [{ k, nu }] }])
     | 'equilibrium' } */
  /* The AP drawing convention for a weak acid, used by Test yourself and Explore alike: draw mostly HA and at least
     one ion pair, so the picture shows that the acid ionizes (a picture with no ions shows no acid behavior; one with
     many shows a strong acid). The count is the nearest whole number of the real share, but never zero, so for most
     weak acids it overstates the share and the text gives the real percent. pctText: two significant figures,
     never "0.0%". */
  // "about 1 in N": N to two significant figures above 100, with thousands commas (1 in 29,000)
  function oneIn(pct){ var n = 100 / pct, v = n >= 100 ? sigSafe(n, 2) : Math.round(n); return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function weakPairs(pct, N){ return Math.max(1, Math.round(N * pct / 100)); }
  function pctText(pct){ return pct >= 100 ? '100' : fmt(pct, 2); }
  function ptGenerate(r, ctx){
    for(var t = 0; t < 200; t++){ var p = ptTry(r, ctx); if(p) return p; }
    throw new Error('particles: no problem for ' + ctx.id);
  }
  function ptTry(r, ctx){
    var seed = r.int(1, 999999);
    if(ctx.kind === 'hydration'){
      var ion = r.pick(ctx.ions), cat = ion.charge > 0, ors = [cat ? 'O-in' : 'H-in', cat ? 'H-in' : 'O-in', 'mixed'], nw = r.pick(ctx.waters || [6]);
      return ptOut(ctx, 'hydration', '<p>Which picture shows how water molecules surround ' + ion.name + ' (' + ion.label + ') in water?</p>',
        ors.map(function(o, i){ return { svg: hydrationSvg(ion, o, seed + i, nw), key: o }; }), 0, [
          'Right: ' + (cat ? 'the partially negative oxygen end of each water molecule is attracted to the positive ion.' : 'the partially positive hydrogen ends of each water molecule are attracted to the negative ion.') + ' This is an ion-dipole attraction.',
          cat ? 'The hydrogen ends of water are partially positive, so they are repelled by a cation, not drawn to it.' : 'The oxygen end of water is partially negative, so it is repelled by an anion, not drawn to it.',
          'Water molecules around an ion are not random: the ion-dipole attraction lines up each dipole the same way.'
        ], '1.A', { ion: ion.label, cation: cat, waters: nw });
    }
    if(ctx.kind === 'acid'){
      var acid0 = r.pick(ctx.acids), N = r.pick(ctx.counts || [6]), c0 = [].concat(acid0.c), acid = Object.assign({}, acid0, { c: r.pick(c0) });
      var pct = acid.strong ? 100 : M.weakAcid(acid.c, acid.Ka).percent;
      // The keyed weak acid picture is one ion pair in N (weakPairs: the AP convention, at least one pair). One pair may
      // overstate the share (it does for every acid here) but must not understate it: above 100/N percent, two or more
      // pairs would be the closer picture, so that acid and N are skipped.
      if(!acid.strong && weakPairs(pct, N) !== 1) return null;
      var pics = [{ 'H3O+': N, 'A-': N }, { HA: N - 1, 'H3O+': 1, 'A-': 1 }, { HA: N }, { HA: N / 2, 'H3O+': N / 2, 'A-': N / 2 }];
      var names = { HA: acid.formula + ' molecules', 'A-': acid.anion + ' ions', 'H3O+': 'H₃O⁺ ions' };
      return ptOut(ctx, 'acid', '<p>Which picture best represents ' + fmt(acid.c, 2) + ' M ' + acid.name + ' (' + acid.formula + (acid.strong ? ', a strong acid' : ', K<sub>a</sub> = ' + fmt(acid.Ka, 2)) + ')? Water molecules are left out. In the pictures, HA is ' + acid.formula + ' and A⁻ is ' + acid.anion + '.</p>',
        pics.map(function(p, i){ return { svg: boxSvg(p, seed + i, { names: names }), key: i }; }), acid.strong ? 0 : 1, [
          acid.strong ? 'Right: a strong acid ionizes completely. Every molecule has given its proton to water, leaving only H₃O⁺ and ' + acid.anion + '.' : 'This shows complete ionization, which is a strong acid. A weak acid is mostly un-ionized.',
          acid.strong ? 'This shows a weak acid, with most molecules intact. A strong acid ionizes completely.' : 'Right: a weak acid is mostly un-ionized. At this concentration only about ' + pctText(pct) + '% of the molecules ionize, so most stay as ' + acid.formula + '. The one H₃O⁺ and ' + acid.anion + ' pair is drawn to show that it ionizes slightly; ' + (pct < 100 / N / 1.5 ? 'it overstates the real share (about 1 in ' + oneIn(pct) + ').' : 'about 1 in ' + N + ' is close to the real share.'),
          acid.strong ? 'A strong acid ionizes completely: no molecules are left, and a picture with no ions shows no acid behavior at all.' : 'Only ' + pctText(pct) + '% ionize, but a picture with no ions shows no acid behavior at all. The convention is mostly ' + acid.formula + ' with a few ions drawn, so the picture shows the acid ionizes slightly.',
          acid.strong ? 'A strong acid ionizes completely, not halfway.' : 'Half ionized is far too much: about ' + pctText(pct) + '% ionize. Equal amounts of HA and A⁻ is a buffer at pH = pK<sub>a</sub>.'
        ], '1.B', { pct: pct, strong: !!acid.strong, N: N, c: acid.c, formula: acid.formula });
    }
    if(ctx.kind === 'dissolve'){
      // n formula units of an ionic compound dissolved: separated ions in the formula's ratio (water left out)
      var salt = r.pick(ctx.salts), n = r.pick(ctx.units || [2, 3, 4]), cK = 'ion:' + salt.cat, aK = 'ion:' + salt.an, uK = 'unit:' + salt.formula, nK = 'atom:' + salt.catEl, mK = 'atom:' + salt.anEl;
      ionTemplates(salt);
      var right = {}, pairs = {}, swap = {}, atoms = {};
      right[cK] = n * salt.nc; right[aK] = n * salt.na;
      pairs[uK] = n;
      if(salt.nc === salt.na){ swap[cK] = n; swap[aK] = 2 * n; } else { swap[cK] = n * salt.na; swap[aK] = n * salt.nc; }
      atoms[nK] = n * salt.nc; atoms[mK] = n * salt.na;
      var sname = salt.formula.replace(/\d/g, function(d){ return '₀₁₂₃₄₅₆₇₈₉'.charAt(+d); });
      return ptOut(ctx, 'dissolve', '<p>Which picture best represents ' + n + ' formula units of ' + salt.name + ' (' + sname + ') dissolved in water? Water molecules are left out.</p>',
        [right, pairs, swap, atoms].map(function(c, i){ return { svg: boxSvg(c, seed + i), key: i }; }), 0, [
          'Right: an ionic compound dissolves into separate ions, ' + salt.nc + ' ' + salt.cat + ' for every ' + salt.na + ' ' + salt.an + ' (' + (n * salt.nc) + ' and ' + (n * salt.na) + ' here), each surrounded by water.',
          'These are whole formula units. In water the ions separate: ' + sname + ' is a strong electrolyte, so no ' + sname + ' units are left.',
          'The ions are in the wrong ratio: ' + sname + ' has ' + salt.nc + ' ' + salt.cat + ' for every ' + salt.na + ' ' + salt.an + ', so the charges balance.',
          'These are neutral atoms. Dissolving separates ions that are already charged; no electrons move back.'
        ], '1.B', { salt: salt.formula, n: n, cat: n * salt.nc, an: n * salt.na });
    }
    if(ctx.kind === 'limiting'){
      var rx = r.pick(ctx.reactions), sp = rx.species, reac = sp.filter(function(s){ return s.nu < 0; }), prod = sp.filter(function(s){ return s.nu > 0; });
      var st = {}; reac.forEach(function(s){ st[s.k] = r.int(2, 7); });
      var ext = Math.min.apply(null, reac.map(function(s){ return Math.floor(st[s.k] / -s.nu); }));
      if(ext < 1) return null;
      var after = {}; sp.forEach(function(s){ after[s.k] = (st[s.k] || 0) + s.nu * ext; });
      var gone = reac.filter(function(s){ return after[s.k] === 0; }), left = reac.filter(function(s){ return after[s.k] > 0; });
      if(gone.length !== 1 || left.length !== 1) return null;
      var lim = gone[0], exc = left[0];
      var noLeft = {}, wrongLeft = {}, noCoef = {};
      sp.forEach(function(s){
        noLeft[s.k] = s.nu > 0 ? after[s.k] : 0;
        wrongLeft[s.k] = s === exc ? 0 : s === lim ? after[exc.k] : after[s.k];
        noCoef[s.k] = s.nu > 0 ? ext : after[s.k];
      });
      var cands = [after, noLeft, wrongLeft, noCoef], keys = cands.map(function(c){ return JSON.stringify(c); });
      if(keys.some(function(k, i){ return keys.indexOf(k) !== i; })) return null;
      var nm = function(s){ return NAMES[s.k] || s.k; };
      return ptOut(ctx, 'limiting', '<p class="bt-eq">' + rx.equation + '</p><p>The first box shows the reactants before the reaction. Which box shows the contents after the reaction has gone to completion?</p>',
        cands.map(function(c, i){ return { svg: boxSvg(c, seed + i), key: i }; }), 0, [
          'Right: ' + ext + ' reaction event' + (ext === 1 ? '' : 's') + ' use up all the ' + nm(lim) + ' (limiting), leave ' + after[exc.k] + ' ' + nm(exc) + ' (in excess) and make ' + prod.map(function(s){ return after[s.k] + ' ' + nm(s); }).join(' and ') + '. Every atom is accounted for.',
          'Atoms are not conserved: the reactant in excess does not disappear. Some ' + nm(exc) + ' must be left over.',
          'The leftover is the wrong reactant: ' + nm(lim) + ' runs out first.',
          'Products form in the ratio of the coefficients: each reaction event makes ' + prod.map(function(s){ return s.nu + ' ' + nm(s); }).join(' and ') + '.'
        ], '1.B', { before: boxSvg(st, seed + 9, { label: 'Before the reaction: a box containing ' + describe(st) }), start: st, after: after });
    }
    // equilibrium: A₂ + B₂ ⇌ 2 AB. Δn = 0, so K is the ratio of particle counts.
    var a0 = r.int(3, 6), b0 = r.int(3, 6), full = Math.min(a0, b0), x = r.int(1, full - 1);
    var mk = function(y){ return { A2: a0 - y, B2: b0 - y, AB: 2 * y }; };
    var alt = x + 1 < full ? x + 1 : x - 1;
    if(alt < 1) return null;
    var xs = [x, full, 0, alt], e = mk(x), K = e.AB * e.AB / (e.A2 * e.B2);
    var Qof = function(y){ var c = mk(y); return c.A2 * c.B2 === 0 ? Infinity : c.AB * c.AB / (c.A2 * c.B2); };
    var qs = function(y){ var q = Qof(y); return isFinite(q) ? fmt(q, 3) : 'not defined, because a reactant is gone'; };
    return ptOut(ctx, 'equilibrium', '<p class="bt-eq">A₂ + B₂ ⇌ 2 AB &nbsp; K = ' + fmt(K, 3) + '</p><p>The first box shows the mixture before any reaction. Every particle stands for the same concentration, and the number of gas particles does not change, so K can be worked out from particle counts. Which box shows the mixture at equilibrium?</p>',
      xs.map(function(y, i){ return { svg: boxSvg(mk(y), seed + i), key: y }; }), 0, [
        'Right: Q = (' + e.AB + ')² / (' + e.A2 + ' × ' + e.B2 + ') = ' + qs(x) + ', equal to K. Some of every species remains.',
        'That is complete reaction, limiting-reactant thinking. An equilibrium mixture keeps some of every species; here Q is ' + qs(full) + '.',
        'No reaction has happened: Q = 0, far below K, so the reaction must go forward.',
        'For this box Q = ' + qs(alt) + ', not equal to K = ' + fmt(K, 3) + '.'
      ], '6.E', { before: boxSvg(mk(0), seed + 9, { label: 'Before any reaction: a box containing ' + describe(mk(0)) }), K: K, x: x, eq: e });
  }
  var PT_LABEL = { hydration: 'Choose the picture', acid: 'Choose the picture', dissolve: 'Choose the picture', limiting: 'Choose the box after the reaction', equilibrium: 'Choose the equilibrium box' };
  // the ions, a formula unit and the neutral atoms of a salt, as particle templates (labels carry the charge)
  function ionTemplates(salt){
    var cr = salt.catR || 10, ar = salt.anR || 12;
    TEMPL['ion:' + salt.cat] = [{ el: 'cat', dx: 0, dy: 0, r: cr, label: salt.cat }];
    TEMPL['ion:' + salt.an] = [{ el: 'ani', dx: 0, dy: 0, r: ar, label: salt.an }];
    TEMPL['atom:' + salt.catEl] = [{ el: 'A', dx: 0, dy: 0, r: cr, label: salt.catEl }];
    TEMPL['atom:' + salt.anEl] = [{ el: 'B', dx: 0, dy: 0, r: ar, label: salt.anEl }];
    var u = [], k;
    if(salt.nc === 1){ u.push({ el: 'cat', dx: 0, dy: 0, r: cr, label: salt.cat, z: 1 }); for(k = 0; k < salt.na; k++){ var a = salt.na === 1 ? 0 : -Math.PI / 2 + k * 2 * Math.PI / salt.na; u.push({ el: 'ani', dx: +((cr + ar - 2) * Math.cos(a)).toFixed(1), dy: +((cr + ar - 2) * Math.sin(a)).toFixed(1), r: ar, label: salt.an }); } }
    else { u.push({ el: 'ani', dx: 0, dy: 0, r: ar, label: salt.an, z: 1 }); for(k = 0; k < salt.nc; k++){ var b = k * Math.PI; u.push({ el: 'cat', dx: +((cr + ar - 2) * Math.cos(b)).toFixed(1), dy: 0, r: cr, label: salt.cat }); } }
    TEMPL['unit:' + salt.formula] = u;
    NAMES['ion:' + salt.cat] = salt.cat + ' ions'; NAMES['ion:' + salt.an] = salt.an + ' ions'; NAMES['unit:' + salt.formula] = salt.formula.replace(/\d/g, function(d){ return '₀₁₂₃₄₅₆₇₈₉'.charAt(+d); }) + ' formula units (ions still together)';
    NAMES['atom:' + salt.catEl] = 'neutral ' + salt.catEl + ' atoms'; NAMES['atom:' + salt.anEl] = 'neutral ' + salt.anEl + ' atoms';
  }
  function ptOut(ctx, type, text, opts, correct, why, practice, extra){
    extra = extra || {};
    var alt = function(svg){ var m = /aria-label="([^"]*)"/.exec(svg); return m ? m[1] : ''; };
    var steps = [{ key: type, kind: 'choice', label: PT_LABEL[type], options: opts.map(function(o){ return alt(o.svg); }), optionsHtml: opts.map(function(o){ return o.svg; }), correct: correct, why: why, practice: practice }];
    var sol = [why[correct]];
    if(type === 'limiting'){
      var rs = Object.keys(extra.start), lim = rs.filter(function(k){ return extra.after[k] === 0; })[0];
      steps.push({ key: 'limiting-reactant', kind: 'choice', label: 'Which reactant is limiting?', options: rs.map(function(k){ return NAMES[k] || k; }), correct: rs.indexOf(lim), fixed: true, practice: '5.F',
        why: rs.map(function(k){ return k === lim ? 'It runs out first: ' + extra.start[k] + ' particles are used up while the other reactant is left over.' : 'Some ' + (NAMES[k] || k) + ' is left over, so it is in excess.'; }) });
      sol.push('The limiting reactant is the one with none left: ' + (NAMES[lim] || lim) + '.');
    }
    if(type === 'acid') sol.push(extra.strong ? 'Strong acids (HCl, HBr, HI, HNO₃, HClO₄, H₂SO₄ for its first proton) ionize completely in water.' : 'Percent ionization = [H₃O⁺] ÷ initial concentration × 100 = ' + pctText(extra.pct) + '%, worked out exactly from K<sub>a</sub>. The picture draws one ion pair anyway, so it shows that the acid ionizes.');
    return { kind: 'particles', type: type, ctx: ctx.id, topic: ctx.topic, text: text, options: opts, correct: correct, why: why, practice: practice, extra: extra, steps: steps, solution: sol };
  }

  /* ------------------------------------------------ 6. Units and sig figs */
  /* Each problem is one bank-format item (ids "<slug>:<context>:<kind>"),
     graded by ApChemQuestions on value, units and significant figures
     separately. ctx: { id, topic, kind: 'muldiv'|'addsub'|'gas'|'calorimetry'|'pH'|'rchoice' } */
  function sfOf(str){ var d = String(str).replace(/^[-−]/, ''); var dot = d.indexOf('.') > -1, all = d.replace('.', '').replace(/^0+/, ''); return dot ? all.length : all.replace(/0+$/, '').length; }
  function decOf(str){ var d = String(str); return d.indexOf('.') > -1 ? d.split('.')[1].length : 0; }
  function meas(r, a, b, places){ return (a + r() * (b - a)).toFixed(places); }
  function ulp(ans, sf){ return Math.pow(10, Math.floor(Math.log10(Math.abs(ans))) - sf + 1); }
  /* The key written with sf significant figures can be read back with sf
     figures (no ambiguous trailing zeros such as "20"). */
  function clean(ans, sf){ var s = Math.abs(sigSafe(ans, sf)).toPrecision(sf); return s.indexOf('e') < 0 && sfOf(s) === sf; }
  function unGenerate(r, ctx){
    for(var t = 0; t < 200; t++){ var p = unTry(r, ctx); if(p) return p; }
    throw new Error('units: no problem for ' + ctx.id);
  }
  /* Depth (owner 2026-12-16): each kind draws one of several stories, so the sentence changes, not just the
     numbers (docs/tools-v2-units-sig-figs-brief.md, "Depth"). Every item carries data: { story, values } for the
     validator, which recomputes the answer and its significant figures from those values with its own formulas and
     checks each value is written in the stem. */
  var R_TORR = 62.36;
  var COMPOUNDS = [['sodium chloride', 'NaCl', '58.44'], ['water', 'H₂O', '18.02'], ['carbon dioxide', 'CO₂', '44.01'], ['potassium chloride', 'KCl', '74.55'],
    ['sodium hydroxide', 'NaOH', '40.00'], ['glucose', 'C₆H₁₂O₆', '180.16'], ['calcium carbonate', 'CaCO₃', '100.09'], ['ammonia', 'NH₃', '17.03']];
  var VESSELS = ['A sealed flask', 'A weather balloon', 'A glass syringe', 'A steel tank', 'A bicycle tire', 'A gas collection tube'];
  var RSETS = [
    { p: 'atm', v: 'liters', k: 0, why: 'Atmospheres and liters go with R = 0.08206 L·atm/(mol·K).' },
    { p: 'kPa', v: 'liters', k: 1, why: '1 kPa·L = 1 J, so R = 8.314 J/(mol·K) is also 8.314 L·kPa/(mol·K).' },
    { p: 'torr', v: 'liters', k: 2, why: 'Torr and liters go with R = 62.36 L·torr/(mol·K).' },
    { p: 'mmHg', v: 'liters', k: 2, why: '1 mmHg = 1 torr, so millimeters of mercury and liters go with R = 62.36 L·torr/(mol·K).' },
    { p: 'atm', v: 'milliliters', k: 0, why: 'Convert milliliters to liters first; then atmospheres and liters go with R = 0.08206 L·atm/(mol·K).' },
    { p: 'kPa', v: 'milliliters', k: 1, why: 'Convert milliliters to liters first; then 1 kPa·L = 1 J, so R = 8.314 J/(mol·K) is also 8.314 L·kPa/(mol·K).' },
    { p: 'torr', v: 'milliliters', k: 2, why: 'Convert milliliters to liters first; then torr and liters go with R = 62.36 L·torr/(mol·K).' },
    { p: 'pascals', v: 'cubic meters', k: 1, why: '1 Pa·m³ = 1 J, so pascals and cubic meters go with R = 8.314 J/(mol·K).' }
  ];
  var RENERGY = [
    { q: 'You are finding ΔG° in joules per mole from an equilibrium constant with ΔG° = −RT ln K. Which value of R goes in the equation?', why: 'Energy in joules goes with R = 8.314 J/(mol·K).' },
    { q: 'You are finding K from ΔG° (given in joules per mole) with K = e^(−ΔG°/RT). Which value of R goes in the equation?', why: 'ΔG° in joules per mole needs R in joules: 8.314 J/(mol·K).' }
  ];
  var ROPTS = ['0.08206 L·atm/(mol·K)', '8.314 J/(mol·K)', '62.36 L·torr/(mol·K)', '1.987 cal/(mol·K)'];
  var ROPT_WHY = ['This value fits pressure in atm and volume in L.', 'This value fits energy in joules, and L·kPa, since 1 L·kPa = 1 J (and 1 Pa·m³ = 1 J).', 'This value fits pressure in torr (or mmHg) and volume in L.', 'Calories are not used on the exam; energy is in joules.'];
  function num(q, ans, sf, unit, extra){ var n = { answer: ans, tol: ulp(ans, sf), unit: unit, askUnit: true, sigfigs: sf, mistakes: [] }; for(var k in extra || {}) n[k] = extra[k]; return n; }
  function unTry(r, ctx){
    var q, slug = ctx.slug || 'units-sig-figs', setup = null, data;
    // setup (tools upgrade): the quantities a student multiplies or divides,
    // as written in the stem, with units and significant figures, so the page
    // can let them build the setup and cancel units. place: 1 on top, -1 below,
    // 0 a distractor that belongs nowhere. sf null for exact numbers (n: their value).
    if(ctx.kind === 'muldiv'){
      var st = r.pick(['metal-density', 'liquid-density', 'molarity-L', 'molarity-mL', 'moles-from-mass', 'mass-from-moles']), ans, sf, a, b, cp;
      if(st === 'metal-density' || st === 'liquid-density'){
        if(st === 'metal-density'){ a = meas(r, 10, 99, r.pick([1, 2, 3])); b = meas(r, 5, 49, r.pick([1, 2])); }
        else { b = meas(r, 5, 25, r.pick([1, 2])); a = meas(r, +b * 0.7, +b * 1.6, r.pick([2, 3])); }
        sf = Math.min(sfOf(a), sfOf(b)); ans = +a / +b;
        if(!clean(ans, sf)) return null;
        setup = { target: 'g/mL', factors: [{ label: 'mass', v: a, u: 'g', place: 1, sf: sfOf(a) }, { label: 'volume', v: b, u: 'mL', place: -1, sf: sfOf(b) }] };
        q = { q: st === 'metal-density' ? 'A metal sample has a mass of ' + a + ' g and a volume of ' + b + ' mL. What is its density?' : 'A student delivers ' + b + ' mL of an unknown liquid into a beaker and finds its mass is ' + a + ' g. What is the density of the liquid?',
          numeric: num(q, ans, sf, 'g/mL', { units: ['g/cm^3'], mistakes: [{ value: +b / +a, why: 'Density is mass ÷ volume, not volume ÷ mass.' }] }),
          why: { correct: 'd = m / V = ' + a + ' g ÷ ' + b + ' mL = ' + fmt(ans, sf) + ' g/mL. When you multiply or divide, keep the fewest significant figures in the data: ' + sfOf(a) + ' and ' + sfOf(b) + ', so ' + sf + '.' } };
        data = { story: st, values: { m: a, V: b } };
      } else if(st === 'molarity-L' || st === 'molarity-mL'){
        cp = r.pick(COMPOUNDS.filter(function(c){ return c[1] !== 'CO₂' && c[1] !== 'CaCO₃'; }));
        a = meas(r, 0.01, 0.9, r.pick([3, 4])); if(sfOf(a) < 2) return null;
        b = st === 'molarity-L' ? meas(r, 0.1, 2, r.pick([2, 3])) : meas(r, 50, 500, r.pick([0, 1]));
        if(st === 'molarity-mL' && b.indexOf('.') < 0 && /0$/.test(b)) b = b + '.';
        sf = Math.min(sfOf(a), sfOf(b)); ans = st === 'molarity-L' ? +a / +b : +a / (+b / 1000);
        if(!clean(ans, sf)) return null;
        setup = { target: 'mol/L', factors: [{ label: 'moles', v: a, u: 'mol', place: 1, sf: sfOf(a) }, { label: 'volume', v: b, u: st === 'molarity-L' ? 'L' : 'mL', place: -1, sf: sfOf(b) }]
          .concat(st === 'molarity-mL' ? [{ label: 'mL per L', v: '1000 mL / 1 L', u: 'mL/L', n: 1000, place: 1, sf: null }] : [{ label: 'molar mass', v: cp[2], u: 'g/mol', place: 0, sf: sfOf(cp[2]), why: 'The amount is already in moles: the molar mass is not needed.' }]) };
        q = { q: a + ' mol of ' + cp[0] + ' is dissolved in water to make ' + b + (st === 'molarity-L' ? ' L' : ' mL') + ' of solution. What is the molarity of the solution?',
          numeric: num(q, ans, sf, 'mol/L', { units: ['M'], mistakes: st === 'molarity-mL' ? [{ value: +a / +b, why: 'Molarity is moles per liter: convert ' + b + ' mL to ' + fmt(+b / 1000, sfOf(b)) + ' L first.' }] : [{ value: +b / +a, why: 'Molarity is moles ÷ liters, not liters ÷ moles.' }] }),
          why: { correct: 'M = n / V = ' + a + ' mol ÷ ' + (st === 'molarity-L' ? b + ' L' : fmt(+b / 1000, sfOf(b)) + ' L (' + b + ' mL × 1 L/1000 mL, an exact factor, keeps ' + sfOf(b) + ' significant figures)') + ' = ' + fmt(ans, sf) + ' mol/L. Keep the fewest significant figures in the data: ' + sfOf(a) + ' and ' + sfOf(b) + ', so ' + sf + '.' } };
        data = { story: st, values: { n: a, V: b } };
      } else {
        cp = r.pick(COMPOUNDS);
        if(st === 'moles-from-mass'){ a = meas(r, 1, 99, r.pick([1, 2, 3])); ans = +a / +cp[2]; }
        else { a = meas(r, 0.05, 2.5, r.pick([2, 3])); if(sfOf(a) < 2) return null; ans = +a * +cp[2]; }
        sf = Math.min(sfOf(a), sfOf(cp[2]));
        if(!clean(ans, sf)) return null;
        setup = st === 'moles-from-mass' ? { target: 'mol', factors: [{ label: 'mass', v: a, u: 'g', place: 1, sf: sfOf(a) }, { label: 'molar mass', v: cp[2], u: 'g/mol', place: -1, sf: sfOf(cp[2]) }] }
          : { target: 'g', factors: [{ label: 'moles', v: a, u: 'mol', place: 1, sf: sfOf(a) }, { label: 'molar mass', v: cp[2], u: 'g/mol', place: 1, sf: sfOf(cp[2]) }] };
        q = { q: st === 'moles-from-mass' ? 'How many moles are in ' + a + ' g of ' + cp[0] + ' (' + cp[1] + ', molar mass ' + cp[2] + ' g/mol)?' : 'What is the mass of ' + a + ' mol of ' + cp[0] + ' (' + cp[1] + ', molar mass ' + cp[2] + ' g/mol)?',
          numeric: num(q, ans, sf, st === 'moles-from-mass' ? 'mol' : 'g', { mistakes: st === 'moles-from-mass' ? [{ value: +a * +cp[2], why: 'Multiplying gives g²/mol. Divide the mass by the molar mass so grams cancel.' }] : [{ value: +a / +cp[2], why: 'Dividing gives mol²/g. Multiply the moles by the molar mass so moles cancel.' }] }),
          why: { correct: (st === 'moles-from-mass' ? 'n = m ÷ M = ' + a + ' g ÷ ' + cp[2] + ' g/mol = ' + fmt(ans, sf) + ' mol.' : 'm = n × M = ' + a + ' mol × ' + cp[2] + ' g/mol = ' + fmt(ans, sf) + ' g.') + ' The data have ' + sfOf(a) + ' and ' + sfOf(cp[2]) + ' significant figures, so ' + sf + '.' } };
        data = { story: st, values: st === 'moles-from-mass' ? { m: a, MM: cp[2] } : { n: a, MM: cp[2] } };
      }
    } else if(ctx.kind === 'addsub'){
      var sa = r.pick(['mass-by-difference', 'temperature-change', 'solution-mass', 'combined-samples', 'buret']), p1, p2, x1, x2, sum, shown, sf2, dp, lab, unit, op;
      if(sa === 'buret'){ p1 = 2; p2 = 2; x1 = meas(r, 15, 45, 2); x2 = meas(r, 0.1, 9.9, 2); op = '−'; unit = 'mL'; lab = ['final reading', '− initial reading']; }
      else {
        p1 = r.pick([1, 2, 3]); p2 = r.pick([1, 2, 3]);
        if(p1 === p2) return null;
        if(sa === 'mass-by-difference'){ x1 = meas(r, 40, 99, p1); x2 = meas(r, +x1 - 9.5, +x1 - 1.2, p2); op = '−'; unit = 'g'; lab = ['beaker + sample', '− empty beaker']; }
        else if(sa === 'temperature-change'){ x1 = meas(r, 24, 40, p1); x2 = meas(r, 18, +x1 - 2, p2); op = '−'; unit = '°C'; lab = ['final temperature', '− initial temperature']; }
        else if(sa === 'solution-mass'){ x1 = meas(r, 40, 99, p1); x2 = meas(r, 0.5, 9.9, p2); op = '+'; unit = 'g'; lab = ['water', '+ solute']; }
        else { x1 = meas(r, 10, 60, p1); x2 = meas(r, 10, 60, p2); op = '+'; unit = 'g'; lab = ['first sample', '+ second sample']; }
      }
      dp = Math.min(p1, p2); sum = op === '+' ? +x1 + +x2 : +x1 - +x2; shown = M.fixed(sum, dp); sf2 = sfOf(shown);
      if(!(sum > 0) || Math.min(sfOf(x1), sfOf(x2)) === sf2) return null;
      setup = { addsub: [x1, x2], places: [decOf(x1), decOf(x2)], result: shown, op: op, unit: unit, labels: lab, sumLabel: { 'mass-by-difference': '= sample', 'temperature-change': '= change', 'solution-mass': '= solution', 'combined-samples': '= total', buret: '= delivered' }[sa] };
      var STEM = {
        'mass-by-difference': 'A beaker with a sample in it has a mass of ' + x1 + ' g. The empty beaker is ' + x2 + ' g. What is the mass of the sample?',
        'temperature-change': 'A digital probe reads the starting temperature of a solution as ' + x2 + ' °C. After a reaction, a thermometer reads ' + x1 + ' °C. What is the temperature change?',
        'solution-mass': 'A student weighs ' + x1 + ' g of water on one balance and ' + x2 + ' g of a salt on another, then dissolves the salt in the water. What is the mass of the solution?',
        'combined-samples': 'Two pieces of the same metal have masses of ' + x1 + ' g and ' + x2 + ' g, measured on different balances. What is their total mass?',
        'buret': 'A buret reads ' + x2 + ' mL before a titration and ' + x1 + ' mL after it. What volume was delivered?'
      };
      q = { q: STEM[sa],
        numeric: { answer: sum, tol: Math.pow(10, -dp) / 2, unit: unit, askUnit: true, sigfigs: sf2, mistakes: [] },
        why: { correct: x1 + ' ' + unit + ' ' + op + ' ' + x2 + ' ' + unit + ' = ' + shown + ' ' + unit + '. When you add or subtract, keep the fewest decimal places (' + decOf(x1) + ' and ' + decOf(x2) + ', so ' + dp + '), not the fewest significant figures. Here that leaves ' + sf2 + ' significant figures.' } };
      data = { story: sa, values: { a: x1, b: x2 }, op: op };
    } else if(ctx.kind === 'gas'){
      var sg = r.pick(['P-atm', 'V-L', 'n-mol', 'P-kPa', 'P-torr']);
      var n = meas(r, 0.1, 0.9, 3), T = meas(r, 15, 95, 1), Tk = +T + M.C.T0, V = meas(r, 1, 9, r.pick([1, 2])), P = meas(r, 0.5, 2.5, r.pick([2, 3]));
      var Rv = sg === 'P-kPa' ? M.C.R_J : sg === 'P-torr' ? R_TORR : M.C.R_LATM, Rs = sg === 'P-kPa' ? '8.314' : sg === 'P-torr' ? '62.36' : '0.08206', Ru = sg === 'P-kPa' ? 'L·kPa/(mol·K)' : sg === 'P-torr' ? 'L·torr/(mol·K)' : 'L·atm/(mol·K)';
      var pU = sg === 'P-kPa' ? 'kPa' : sg === 'P-torr' ? 'torr' : 'atm', wrongR = sg === 'P-atm' || sg === 'V-L' || sg === 'n-mol' ? { v: '8.314', u: 'J/(mol·K)', n: M.C.R_J, why: 'This R is in joules: with L and atm the units do not cancel to ' + (sg === 'V-L' ? 'L' : sg === 'n-mol' ? 'mol' : 'atm') + '.' } : { v: '0.08206', u: 'L·atm/(mol·K)', n: M.C.R_LATM, why: 'This R is for atmospheres: it does not give ' + pU + '.' };
      var Tf = { label: 'T', v: M.fixed(Tk, 2), u: 'K', sf: 4, note: T + ' + 273.15; the sum keeps one decimal place, so it counts as 4 significant figures (the extra digit is carried)' };
      var ans3, sf3, unit3, qs, fac, mk = [], wr;
      if(sg === 'V-L'){
        ans3 = +n * Rv * Tk / +P; sf3 = Math.min(sfOf(n), sfOf(P)); unit3 = 'L';
        fac = [{ label: 'n', v: n, u: 'mol', place: 1, sf: sfOf(n) }, { label: 'R', v: Rs, u: Ru, place: 1, sf: 4, constant: true }, Object.assign({ place: 1 }, Tf), { label: 'P', v: P, u: 'atm', place: -1, sf: sfOf(P) }];
        qs = 'A gas sample of ' + n + ' mol is at ' + P + ' atm and ' + T + ' °C. What volume does it occupy, in liters?';
        mk = [{ value: +n * Rv * +T / +P, why: 'Gas laws need kelvin: T = ' + T + ' + 273.15 = ' + fmt(Tk, 4) + ' K.' }, { value: +n * M.C.R_J * Tk / +P, why: 'With P in atm and V in L, use R = 0.08206 L·atm/(mol·K).' }];
      } else if(sg === 'n-mol'){
        ans3 = +P * +V / (Rv * Tk); sf3 = Math.min(sfOf(P), sfOf(V)); unit3 = 'mol';
        fac = [{ label: 'P', v: P, u: 'atm', place: 1, sf: sfOf(P) }, { label: 'V', v: V, u: 'L', place: 1, sf: sfOf(V) }, { label: 'R', v: Rs, u: Ru, place: -1, sf: 4, constant: true }, Object.assign({ place: -1 }, Tf)];
        qs = 'A ' + V + ' L tank holds a gas at ' + P + ' atm and ' + T + ' °C. How many moles of gas are in the tank?';
        mk = [{ value: +P * +V / (Rv * +T), why: 'Gas laws need kelvin: T = ' + T + ' + 273.15 = ' + fmt(Tk, 4) + ' K.' }, { value: +P * +V / (M.C.R_J * Tk), why: 'With P in atm and V in L, use R = 0.08206 L·atm/(mol·K).' }];
      } else {
        ans3 = +n * Rv * Tk / +V; sf3 = Math.min(sfOf(n), sfOf(V)); unit3 = pU;
        fac = [{ label: 'n', v: n, u: 'mol', place: 1, sf: sfOf(n) }, { label: 'R', v: Rs, u: Ru, place: 1, sf: 4, constant: true }, Object.assign({ place: 1 }, Tf), { label: 'V', v: V, u: 'L', place: -1, sf: sfOf(V) }];
        qs = sg === 'P-atm' ? 'A ' + V + ' L flask holds ' + n + ' mol of an ideal gas at ' + T + ' °C. What is the pressure in atmospheres?'
          : sg === 'P-kPa' ? n + ' mol of nitrogen gas fills a ' + V + ' L container at ' + T + ' °C. What is the pressure in kilopascals?'
          : 'A ' + V + ' L bulb contains ' + n + ' mol of neon at ' + T + ' °C. What is the pressure in torr?';
        mk = [{ value: +n * Rv * +T / +V, why: 'Gas laws need kelvin: T = ' + T + ' + 273.15 = ' + fmt(Tk, 4) + ' K. With degrees Celsius the pressure comes out wrong.' },
          { value: +n * wrongR.n * Tk / +V, why: sg === 'P-atm' ? 'With P in atm and V in L, use R = 0.08206 L·atm/(mol·K). R = 8.314 J/(mol·K) gives kilopascals here, not atmospheres.' : 'That R gives atmospheres. For ' + pU + ', use R = ' + Rs + ' ' + Ru + '.' }];
      }
      if(!clean(ans3, sf3)) return null;
      setup = { target: unit3, factors: fac.concat([{ label: 'T in °C', v: T, u: '°C', place: 0, sf: sfOf(T), why: 'Gas laws need kelvin; °C does not cancel the K in R.' }, { label: 'R', v: wrongR.v, u: wrongR.u, place: 0, sf: 4, constant: true, why: wrongR.why }]) };
      q = { q: qs, numeric: num(q, ans3, sf3, unit3, { mistakes: mk }),
        why: { correct: (sg === 'V-L' ? 'V = nRT / P' : sg === 'n-mol' ? 'n = PV / (RT)' : 'P = nRT / V') + ', with R = ' + Rs + ' ' + Ru + ' and T = ' + T + ' + 273.15 = ' + fmt(Tk, 4) + ' K (273.15 is exact), gives ' + fmt(ans3, sf3) + ' ' + unit3 + '. The measured data have ' + (sg === 'n-mol' ? sfOf(P) + ' and ' + sfOf(V) : sg === 'V-L' ? sfOf(n) + ' and ' + sfOf(P) : sfOf(n) + ' and ' + sfOf(V)) + ' significant figures and the kelvin temperature has 4, so ' + sf3 + '.' } };
      data = { story: sg, values: sg === 'V-L' ? { n: n, T: T, P: P } : sg === 'n-mol' ? { P: P, V: V, T: T } : { n: n, T: T, V: V } };
    } else if(ctx.kind === 'calorimetry'){
      var sc = r.pick(['dissolving', 'neutralization', 'heat-J', 'heat-kJ', 'specific-heat']);
      var mass = meas(r, 50, 150, 1), dT = meas(r, 2, 9, 2), mol = meas(r, 0.02, 0.09, 4), ans4, sf4, unit4, qJ;
      // neutralization of a strong acid by a strong base releases about 56 kJ per mole of water: the moles are
      // chosen so the result lands between −50 and −58 kJ/mol
      if(sc === 'neutralization'){ mol = (+mass * 4.18 * +dT / 1000 / (50 + 8 * r())).toFixed(4); if(sfOf(mol) < 3 || +mol < 0.005) return null; }
      if(sc === 'dissolving' || sc === 'neutralization'){
        qJ = +mass * 4.18 * +dT; ans4 = -qJ / 1000 / +mol; sf4 = Math.min(sfOf(mass), sfOf(dT), sfOf(mol), 3); unit4 = 'kJ/mol';
        if(!clean(ans4, sf4) || (sc === 'neutralization' && !(ans4 <= -50 && ans4 >= -58))) return null;
        setup = { target: 'kJ/mol', sign: true, signWhy: sc === 'dissolving' ? 'The water warmed, so dissolving released heat: ΔH is negative.' : 'The solution warmed, so neutralization released heat: ΔH is negative.', factors: [{ label: 'mass', v: mass, u: 'g', place: 1, sf: sfOf(mass) }, { label: 'c', v: '4.18', u: 'J/(g·°C)', place: 1, sf: 3 },
          { label: 'ΔT', v: dT, u: '°C', place: 1, sf: sfOf(dT) }, { label: 'kJ per J', v: '1 kJ / 1000 J', u: 'kJ/J', n: 0.001, place: 1, sf: null }, { label: 'moles', v: mol, u: 'mol', place: -1, sf: sfOf(mol) }] };
        q = { q: sc === 'dissolving' ? 'Dissolving ' + mol + ' mol of a salt in ' + mass + ' g of water raises the temperature by ' + dT + ' °C. Take c = 4.18 J/(g·°C) for the solution and ignore the heat absorbed by the cup. What is ΔH of dissolution in kJ/mol?'
            : 'Mixing an acid and a base forms ' + mol + ' mol of water and raises the temperature of the ' + mass + ' g of solution by ' + dT + ' °C. Take c = 4.18 J/(g·°C) and ignore the heat absorbed by the cup. What is ΔH of neutralization in kJ per mole of water formed?',
          numeric: num(q, ans4, sf4, unit4, { mistakes: [
            { value: -qJ / +mol, why: 'That is in J/mol. Divide by 1000 to report kJ/mol.' },
            { value: qJ / 1000 / +mol, why: 'The solution warmed up, so the process released heat: ΔH is negative (exothermic).' },
            { value: -qJ / 1000, why: 'ΔH is per mole: divide the heat by the moles.' }] }),
          why: { correct: 'q = mcΔT = ' + mass + ' g × 4.18 J/(g·°C) × ' + dT + ' °C = ' + fmt(qJ, 4) + ' J = ' + fmt(qJ / 1000, 4) + ' kJ released. ΔH = −' + fmt(qJ / 1000, 4) + ' kJ ÷ ' + mol + ' mol = ' + fmt(ans4, sf4) + ' kJ/mol, to ' + sf4 + ' significant figures (c has 3).' } };
        data = { story: sc, values: { m: mass, dT: dT, n: mol } };
      } else if(sc === 'heat-J' || sc === 'heat-kJ'){
        qJ = +mass * 4.18 * +dT; ans4 = sc === 'heat-J' ? qJ : qJ / 1000; sf4 = Math.min(sfOf(mass), sfOf(dT), 3); unit4 = sc === 'heat-J' ? 'J' : 'kJ';
        if(!clean(ans4, sf4)) return null;
        setup = { target: unit4, factors: [{ label: 'mass', v: mass, u: 'g', place: 1, sf: sfOf(mass) }, { label: 'c', v: '4.18', u: 'J/(g·°C)', place: 1, sf: 3 }, { label: 'ΔT', v: dT, u: '°C', place: 1, sf: sfOf(dT) }]
          .concat(sc === 'heat-kJ' ? [{ label: 'kJ per J', v: '1 kJ / 1000 J', u: 'kJ/J', n: 0.001, place: 1, sf: null }] : [{ label: 'kJ per J', v: '1 kJ / 1000 J', u: 'kJ/J', n: 0.001, place: 0, sf: null, why: 'The answer is asked in joules: no conversion to kJ.' }]) };
        q = { q: sc === 'heat-J' ? 'A hot plate warms ' + mass + ' g of water by ' + dT + ' °C. Take c = 4.18 J/(g·°C). How much heat did the water absorb, in joules?' : 'A reaction in a coffee cup calorimeter warms ' + mass + ' g of water by ' + dT + ' °C. Take c = 4.18 J/(g·°C). How much heat did the water absorb, in kilojoules?',
          numeric: num(q, ans4, sf4, unit4, { mistakes: [{ value: sc === 'heat-J' ? qJ / 1000 : qJ, why: sc === 'heat-J' ? 'That is in kJ; the question asks for joules.' : 'That is in J. Divide by 1000 to report kJ.' }, { value: +mass * +dT / 4.18 / (sc === 'heat-J' ? 1 : 1000), why: 'q = mcΔT: multiply by c, do not divide.' }] }),
          why: { correct: 'q = mcΔT = ' + mass + ' g × 4.18 J/(g·°C) × ' + dT + ' °C = ' + fmt(qJ, sf4) + ' J' + (sc === 'heat-kJ' ? ' = ' + fmt(ans4, sf4) + ' kJ (1 kJ = 1000 J exactly)' : '') + '. The mass and ΔT have ' + sfOf(mass) + ' and ' + sfOf(dT) + ' significant figures and c has 3, so ' + sf4 + '.' } };
        data = { story: sc, values: { m: mass, dT: dT } };
      } else {
        var mm = meas(r, 10, 99, r.pick([1, 2])), qq = meas(r, 100, 999, r.pick([0, 1])); if(qq.indexOf('.') < 0 && /0$/.test(qq)) qq += '.';
        var dT2 = meas(r, 5, 40, 1);
        ans4 = +qq / (+mm * +dT2); sf4 = Math.min(sfOf(mm), sfOf(qq), sfOf(dT2)); unit4 = 'J/(g·°C)';
        if(!(ans4 > 0.1 && ans4 < 1.5) || !clean(ans4, sf4)) return null;
        setup = { target: 'J/(g·°C)', factors: [{ label: 'heat', v: qq, u: 'J', place: 1, sf: sfOf(qq) }, { label: 'mass', v: mm, u: 'g', place: -1, sf: sfOf(mm) }, { label: 'ΔT', v: dT2, u: '°C', place: -1, sf: sfOf(dT2) }] };
        q = { q: 'A ' + mm + ' g piece of metal absorbs ' + qq + ' J of heat, and its temperature rises by ' + dT2 + ' °C. What is the specific heat of the metal?',
          numeric: num(q, ans4, sf4, unit4, { units: ['J/(g·K)'], mistakes: [{ value: +qq * +mm * +dT2, why: 'c = q ÷ (mΔT): divide the heat by the mass and the temperature change.' }, { value: +qq / +mm, why: 'Divide by the temperature change too: c = q ÷ (mΔT).' }] }),
          why: { correct: 'c = q ÷ (mΔT) = ' + qq + ' J ÷ (' + mm + ' g × ' + dT2 + ' °C) = ' + fmt(ans4, sf4) + ' J/(g·°C). The data have ' + sfOf(qq) + ', ' + sfOf(mm) + ' and ' + sfOf(dT2) + ' significant figures, so ' + sf4 + '.' } };
        data = { story: sc, values: { q: qq, m: mm, dT: dT2 } };
      }
    } else if(ctx.kind === 'pH'){
      var sp = r.pick(['pH-from-H', 'pOH-from-OH', 'pH-from-OH', 'H-from-pH']), sf5 = sp === 'pH-from-OH' ? 2 : r.pick([2, 3]), ex = r.int(2, 5);
      if(sp === 'H-from-pH'){
        var phs = (r.int(2, 5) + r()).toFixed(sf5), h5 = Math.pow(10, -phs);
        q = { q: 'A solution has a pH of ' + phs + '. What is its [H₃O⁺]?',
          numeric: { answer: h5, tol: ulp(h5, sf5), unit: 'M', units: ['mol/L'], sigfigs: sf5, mistakes: [{ value: Math.pow(10, -(14 - phs)), why: 'That is [OH⁻]. [H₃O⁺] = 10<sup>−pH</sup>.' }, { value: Math.exp(-phs), why: 'Use 10<sup>−pH</sup>, not e<sup>−pH</sup>.' }] },
          why: { correct: '[H₃O⁺] = 10<sup>−' + phs + '</sup> = ' + fmt(h5, sf5) + ' M. The pH has ' + sf5 + ' decimal places, so the concentration has ' + sf5 + ' significant figures (the digits before the decimal point only set the power of ten).' } };
        data = { story: sp, values: { pH: phs } };
      } else {
        var coef = (1 + 8.9 * r()).toFixed(sf5 - 1), c5 = +coef * Math.pow(10, -ex), pv = -Math.log10(c5), ans5 = sp === 'pH-from-OH' ? 14 - pv : pv;
        var ion = sp === 'pH-from-H' ? '[H₃O⁺]' : '[OH⁻]', what = sp === 'pOH-from-OH' ? 'pOH' : 'pH';
        q = { q: (sp === 'pH-from-H' ? 'A strong acid solution has ' : 'A strong base solution has ') + ion + ' = ' + coef + ' × 10<sup>−' + ex + '</sup> M. What is its ' + what + (sp === 'pH-from-OH' ? ' at 25 °C' : '') + '?',
          numeric: { answer: ans5, tol: Math.pow(10, -sf5), places: sf5, mistakes: sp === 'pH-from-OH' ? [{ value: pv, why: 'That is the pOH. At 25 °C, pH = 14.00 − pOH.' }, { value: 14 + Math.log(c5), why: 'pOH uses the base-10 log, not ln.' }]
            : [{ value: -Math.log(c5), why: what + ' uses the base-10 log, not ln.' }, { value: 14 - pv, why: 'That is the ' + (what === 'pH' ? 'pOH' : 'pH') + '. ' + what + ' = −log' + ion + '.' }] },
          why: { correct: (sp === 'pH-from-OH' ? 'pOH = −log(' + coef + ' × 10' + sup(-ex) + ') = ' + pv.toFixed(sf5) + ', so pH = 14.00 − ' + pv.toFixed(sf5) + ' = ' + ans5.toFixed(sf5) + '.' : what + ' = −log(' + coef + ' × 10' + sup(-ex) + ') = ' + ans5.toFixed(sf5) + '.') + ' For a logarithm, the number of decimal places equals the significant figures in the concentration (' + sf5 + ').' } };
        data = { story: sp, values: { coef: coef, ex: ex } };
      }
    } else {
      if(r() < 0.75){
        var rs = r.pick(RSETS), vs = r.pick(VESSELS);
        q = { type: 'single', q: vs + ' holds a gas. Its pressure is measured in ' + rs.p + ' and its volume in ' + rs.v + '. Which value of R goes in PV = nRT?', options: ROPTS.slice(), correct: rs.k, fixed: true, why: { correct: rs.why, options: ROPT_WHY.slice() } };
        data = { story: 'gas-units', values: { p: rs.p, v: rs.v } };
      } else {
        var re = r.pick(RENERGY);
        q = { type: 'single', q: re.q, options: ROPTS.slice(), correct: 1, fixed: true, why: { correct: re.why, options: ROPT_WHY.slice() } };
        data = { story: 'energy', values: {} };
      }
    }
    q.id = slug + ':' + ctx.id + ':' + ctx.kind;
    q.type = q.type || 'numeric'; q.topic = ctx.topic; q.practice = ctx.kind === 'rchoice' ? '5.B' : '5.F'; q.level = 'apply'; q.diff = 2;
    if(q.numeric) q.numeric.mistakes = q.numeric.mistakes.filter(function(mk){ return Math.abs(mk.value - q.numeric.answer) > 2.5 * q.numeric.tol; });
    q.data = data;
    return { kind: 'units', ctx: ctx.id, topic: ctx.topic, item: q, setup: setup };
  }

  /* Explore (tools v2, docs/tools-v2-units-sig-figs-brief.md). Pure, tested in
     scripts/test/apchem-explore.test.mjs and recomputed by the tool's validator.

     sigText(x, sf): x written with sf significant figures the way a chemist
     writes it, as an array of { t, sup } pieces joined by the page: plain
     from 0.001 to 9999 (a trailing decimal point when a last zero counts:
     250. is three figures), otherwise c × 10ⁿ. text(): the same as one string. */
  function sigText(x, sf){
    if(!isFinite(x)) return String(x);
    if(x === 0) return '0';
    var v = M.sig(x, sf), e = Math.floor(Math.log10(Math.abs(v)) + 1e-12);
    if(e < -3 || e >= 4 || e >= sf + 1){ var c = v / Math.pow(10, e); return minus(c.toFixed(sf - 1)) + ' × 10' + sup(e); }
    var s = v.toFixed(Math.max(0, sf - 1 - e));
    // a whole number whose last written digit is a significant zero ("250" read as 3 figures) gets its point
    if(s.indexOf('.') < 0 && /0$/.test(s) && sfOf(s) < sf) s += '.';
    return minus(s);
  }
  /* chain(start, cards): a quantity times conversion factors, the factor-label way.
     start { v, u, sf }; cards [{ top: [v, u], bot: [v, u], sf (null: exact), flip }].
     Units are paired in chain order: a unit on the bottom cancels the same unit on top
     earlier in the chain, and a unit on top cancels the same unit on the bottom earlier
     (as a student strikes them through by hand). Returns { value, sf, pairs: [{ u, a, b }]
     where a and b are { card (0 = the start), half: 'top' | 'bot' as the card is shown, turned over or not }, left (unit map),
     unit (the unit text left over), text (value and unit) }. */
  function chain(start, cards){
    var toks = [{ u: start.u, top: true, card: 0, half: 'top' }], value = +start.v, sfs = [start.sf];
    var pairs = [];
    cards.forEach(function(c, i){
      var t = c.flip ? c.bot : c.top, b = c.flip ? c.top : c.bot;
      value = value * +t[0] / +b[0];
      if(c.sf != null) sfs.push(c.sf);
      [[b, false, 'bot'], [t, true, 'top']].forEach(function(x){
        var tok = { u: x[0][1], top: x[1], card: i + 1, half: x[2] };
        var m = toks.filter(function(o){ return !o.gone && o.u === tok.u && o.top !== tok.top && o.card < tok.card; })[0];
        if(m){ m.gone = tok.gone = true; pairs.push({ u: tok.u, a: { card: m.card, half: m.half }, b: { card: tok.card, half: tok.half } }); }
        toks.push(tok);
      });
    });
    var left = {};
    toks.forEach(function(o){ if(!o.gone) left[o.u] = (left[o.u] || 0) + (o.top ? 1 : -1); });
    Object.keys(left).forEach(function(k){ if(!left[k]) delete left[k]; });
    var sf = Math.min.apply(null, sfs), unit = unitText(left);
    return { value: value, sf: sf, pairs: pairs, left: left, unit: unit, text: sigText(value, sf) + (unit ? ' ' + unit : '') };
  }
  /* read(v, inst): reading a scale whose finest marks are inst.every apart (1 mL, 10 mL): the digits read
     from the marks plus one estimated digit, one place finer than the marks. Returns { shown, digits:
     [{ ch, k: 'c' (certain) | 'e' (estimated) | 'p' (point) }], sf, certain, est, places, low, high }
     with low and high the marks the level sits between. */
  function read(v, inst){
    var p = Math.round(Math.log10(inst.every)), q = Math.pow(10, p - 1), places = Math.max(0, 1 - p);
    var r = Math.round(v / q) * q, shown = r.toFixed(places);
    if(shown.indexOf('.') < 0 && /0$/.test(shown)) shown += '.';
    var ds = shown.split(''), lastDigit = -1;
    ds.forEach(function(ch, i){ if(/\d/.test(ch)) lastDigit = i; });
    var digits = ds.map(function(ch, i){ return { ch: ch, k: ch === '.' ? 'p' : i === lastDigit ? 'e' : 'c' }; });
    var lead = true;
    digits.forEach(function(d){ if(d.k === 'c' && lead && d.ch === '0') d.k = 'z'; else if(d.k !== 'p') lead = false; });
    var sf = digits.filter(function(d){ return d.k === 'c' || d.k === 'e'; }).length;
    var low = Math.floor(v / inst.every + 1e-9) * inst.every;
    return { shown: shown, digits: digits, sf: sf, certain: digits.filter(function(d){ return d.k === 'c'; }).map(function(d){ return d.ch; }).join(''),
      est: ds[lastDigit], places: places, low: M.round(low, 6), high: M.round(low + inst.every, 6), value: r };
  }

  /* A change-row entry typed by a student: "−2x", "+x", "x", "0" -> the
     coefficient of x (NaN when it is not a multiple of x). */
  function parseCoef(s){
    s = String(s || '').replace(/[−–]/g, '-').replace(/\s+/g, '').toLowerCase();
    if(s === '0' || s === '+0' || s === '-0') return 0;
    var m = /^([+-]?)(\d*\.?\d*)\*?x$/.exec(s);
    if(!m || m[2] === '.') return NaN;
    var n = m[2] === '' ? 1 : parseFloat(m[2]);
    return m[1] === '-' ? -n : n;
  }
  function coefText(n){ return n === 0 ? '0' : (n > 0 ? '+' : '−') + (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'x'; }

  /* ===================================================================
     Explore models (tools upgrade Phase 2, docs/tools-upgrade-notes/chem.md).
     Pure, tested in scripts/test/apchem-explore.test.mjs. */

  /* Titration: millimoles of each species at v mL of titrant, from the
     exact pH (titrationPH) and the acid's distribution fractions. Spectator
     ions (Na⁺, Cl⁻) are left out. Keys: H3O, OH, and HA, A (weak acid),
     H2A, HA, A (diprotic), B, BH (weak base). */
  function titrationSpecies(sys, v){
    var V = sys.Va + v, pH = titrationPH(sys, v), h = Math.pow(10, -pH), Kw = M.C.Kw, n0 = sys.Ca * sys.Va;
    var out = { pH: pH, V: V, H3O: h * V, OH: Kw / h * V };
    if(sys.kind === 'sa') return out;
    if(sys.kind === 'wb'){ var Kb = Kw / sys.Kb; out.BH = n0 * h / (h + Kb); out.B = n0 - out.BH; return out; }
    var Ka = sys.Ka, n = Ka.length, t = [], s = 0, prod = 1;
    for(var k = 0; k <= n; k++){ if(k) prod *= Ka[k - 1]; var x = prod * Math.pow(h, n - k); t.push(x); s += x; }
    if(n === 1){ out.HA = n0 * t[0] / s; out.A = n0 * t[1] / s; }
    else { out.H2A = n0 * t[0] / s; out.HA = n0 * t[1] / s; out.A = n0 * t[2] / s; }
    return out;
  }
  /* Where a volume sits on the curve: 'start' (nothing added), a landmark
     ('half', 'eq'; diprotic 'half1', 'eq1', 'half2', 'eq2'): a half point
     within 2% of the first equivalence volume (at least 0.1 mL), an
     equivalence point within 0.1 mL (two drops; the pH jumps there), or
     the stretch between:
     strong acid 'before'/'after'; weak acid or base 'acid-rich' (before
     half-equivalence), 'base-rich' (between half and equivalence), 'after';
     diprotic 'b1a', 'b1b', 'b2a', 'b2b', 'after'. */
  function titrationRegion(sys, v){
    var e = titrationEq(sys), tol = Math.max(0.1, 0.02 * e[0]), at = function(w, t){ return Math.abs(v - w) <= (t || tol) + 1e-9; };
    if(v <= 1e-9) return 'start';
    if(sys.kind === 'sa') return at(e[0], 0.1) ? 'eq' : v < e[0] ? 'before' : 'after';
    if(sys.kind === 'di'){
      var marks = [[e[0] / 2, 'half1', 'b1a'], [e[0], 'eq1', 'b1b', 0.1], [1.5 * e[0], 'half2', 'b2a'], [e[1], 'eq2', 'b2b', 0.1]];
      for(var i = 0; i < marks.length; i++){ if(at(marks[i][0], marks[i][3])) return marks[i][1]; if(v < marks[i][0]) return marks[i][2]; }
      return 'after';
    }
    if(at(e[0] / 2)) return 'half';
    if(v < e[0] / 2) return 'acid-rich';
    if(at(e[0], 0.1)) return 'eq';
    return v < e[0] ? 'base-rich' : 'after';
  }
  /* The volume at which the curve first reaches pH ph (curves are monotonic:
     rising for an acid analyte, falling for a base): 0 when the start is
     already past it, Infinity when it is never reached by vmax. */
  function titrationCross(sys, ph, vmax){
    var up = sys.kind !== 'wb', f = function(v){ return titrationPH(sys, v); };
    var past = function(y){ return up ? y >= ph : y <= ph; };
    if(past(f(0))) return 0;
    if(!past(f(vmax))) return Infinity;
    var lo = 0, hi = vmax;
    for(var i = 0; i < 60; i++){ var m = (lo + hi) / 2; if(past(f(m))) hi = m; else lo = m; }
    return (lo + hi) / 2;
  }

  /* Buffer taking strong acid or base, in moles, with no volume change.
     o: { Ka, nHA, nA (mol at the start), V (L), b (mol of strong base added;
     negative for strong acid) }. Stoichiometry first (the strong species
     reacts completely), then the pH two ways:
       pH        exact, from the charge balance with water (any amount added):
                 [H₃O⁺] − Kw/[H₃O⁺] + (nA + b)/V − C·Ka/([H₃O⁺] + Ka) = 0,
                 C = (nHA + nA)/V. The same equation holds for a weak-base
                 buffer (HA = BH⁺, A = B, Ka = Kw/Kb, the salt's Cl⁻ in place
                 of Na⁺).
       method    how the exam expects it: 'hh' (both forms left, ratio 0.1-10),
                 'hh-edge' (both left, ratio outside 0.1-10), 'weak-base' /
                 'weak-acid' (exactly one form left), 'excess-base' /
                 'excess-acid' (capacity passed: pH from the leftover strong
                 species alone), with pHmethod its value.
     water: the pH the same addition gives in pure water (exact). */
  function bufferState(o){
    var Kw = M.C.Kw, Ka = o.Ka, V = o.V, b = o.b || 0, eps = 1e-9 * (o.nHA + o.nA);
    var r = { nHA: o.nHA, nA: o.nA, exOH: 0, exH: 0 };
    if(b >= 0){ var u = Math.min(b, o.nHA); r.nHA = o.nHA - u; r.nA = o.nA + u; r.exOH = b - u; }
    else { var w = Math.min(-b, o.nA); r.nA = o.nA - w; r.nHA = o.nHA + w; r.exH = -b - w; }
    ['nHA', 'nA', 'exOH', 'exH'].forEach(function(k){ if(Math.abs(r[k]) < eps) r[k] = 0; });
    var C = (o.nHA + o.nA) / V, Na = (o.nA + b) / V, lo = -15, hi = 1;
    for(var i = 0; i < 100; i++){ var m = (lo + hi) / 2, h = Math.pow(10, m); if(h - Kw / h + Na - C * Ka / (h + Ka) > 0) hi = m; else lo = m; }
    r.pH = -(lo + hi) / 2;
    if(r.exOH > 0){ r.method = 'excess-base'; r.pHmethod = 14 + Math.log10(r.exOH / V); }
    else if(r.exH > 0){ r.method = 'excess-acid'; r.pHmethod = -Math.log10(r.exH / V); }
    else if(r.nHA > 0 && r.nA > 0){ var q = r.nA / r.nHA; r.method = q >= 0.1 && q <= 10 ? 'hh' : 'hh-edge'; r.pHmethod = -Math.log10(Ka) + Math.log10(q); }
    else if(r.nA > 0){ r.method = 'weak-base'; r.pHmethod = 14 - M.weakAcid(r.nA / V, Kw / Ka).pH; }
    else { r.method = 'weak-acid'; r.pHmethod = M.weakAcid(r.nHA / V, Ka).pH; }
    var cb = b / V;
    // [H₃O⁺] − [OH⁻] = −cb, written without cancellation for either sign.
    var root = Math.sqrt(cb * cb + 4 * Kw);
    r.water = -Math.log10(cb > 0 ? 2 * Kw / (cb + root) : (root - cb) / 2);
    return r;
  }

  /* The buffers tool's pH meter (tools v2, docs/tools-v2-chem-buffers-brief.md), from what is drawn: o = { Ka, h, a
     (mmol of the acid and base forms), oh, h3o (mmol of strong base or acid left over), V (mL) }. While both forms are
     there in a ratio from 1 : 10 to 10 : 1 it reads the Henderson-Hasselbalch pH (the exam's method; the exact pH
     differs by under 0.01 there); everywhere else the exact pH from bufferState (charge balance with water). water(net,
     V): the exact pH of pure water given net mmol of strong base (negative: acid) in V mL. */
  function bufferMeter(o){
    var s = bufferState({ Ka: o.Ka, nHA: o.h / 1000, nA: o.a / 1000, V: o.V / 1000, b: ((o.oh || 0) - (o.h3o || 0)) / 1000 });
    if(o.h > 0 && o.a > 0){ var q = o.a / o.h; if(q >= 0.1 - 1e-12 && q <= 10 + 1e-12) return { pH: -Math.log10(o.Ka) + Math.log10(q), how: 'hh', exact: s.pH, ratio: q }; }
    return { pH: s.pH, how: 'exact', exact: s.pH, ratio: o.h > 0 ? o.a / o.h : Infinity };
  }
  bufferMeter.water = function(net, V){ var cb = net / V, Kw = M.C.Kw, root = Math.sqrt(cb * cb + 4 * Kw); return -Math.log10(cb > 0 ? 2 * Kw / (cb + root) : (root - cb) / 2); };

  /* Q vs K with amounts: n (mol per species) in V liters. equilibrate()
     returns the amounts once the net reaction has run until Q = K. */
  function concOf(n, V){ return n.map(function(x){ return x / V; }); }
  /* Solids and liquids stay out of Q but still limit how far the reaction
     can run: if a solid runs out first, the run stops there (Q has not
     reached K, and no more can react). Extent in mol, by bisection on ln Q. */
  function equilibrate(sp, n, V, K){
    var lo = -Infinity, hi = Infinity, lk = Math.log(K);
    sp.forEach(function(s, i){ if(s.nu < 0) hi = Math.min(hi, n[i] / -s.nu); else lo = Math.max(lo, -n[i] / s.nu); });
    var lnQ = function(x){ var q = 0, inf = 0; sp.forEach(function(s, i){ if(!inQ(s)) return; var c = (n[i] + s.nu * x) / V; if(c <= 0) inf += s.nu < 0 ? 1 : -1; else q += s.nu * Math.log(c); }); return inf > 0 ? Infinity : inf < 0 ? -Infinity : q; };
    var a = lo, b = hi;
    for(var i = 0; i < 300; i++){ var m = (a + b) / 2; if(lnQ(m) > lk) b = m; else a = m; }
    var x = (a + b) / 2;
    return sp.map(function(s, i){ var v = n[i] + s.nu * x; return Math.abs(v) < 1e-12 * (Math.abs(n[i]) + 1e-12) ? 0 : v; });
  }

  /* Atoms in a set of particle counts ({ H2: 3, O2: 1 } -> { H: 6, O: 2 }),
     from the same templates the pictures draw. */
  function atomsOf(counts){
    var out = {};
    Object.keys(counts).forEach(function(k){ (TEMPL[k] || []).forEach(function(at){ out[at.el] = (out[at.el] || 0) + (counts[k] || 0); }); });
    return out;
  }

  /* Units as exponent maps: 'L·atm/(mol·K)' -> { L: 1, atm: 1, mol: -1, K: -1 }.
     unitMul(list) multiplies [{ u, p }] (p = +1 on top, −1 below);
     unitText(map) writes the leftover unit, '' when everything cancels. */
  function unitParse(u){
    var out = {}, s = String(u || '').replace(/[()\s]/g, ''), parts = s.split('/');
    parts.forEach(function(part, i){ part.split(/[·*]/).forEach(function(t){
      if(!t || t === '1') return;
      var m = /^(.*?)\^?(-?\d+)?$/.exec(t), name = m[1], e = m[2] ? +m[2] : 1;
      out[name] = (out[name] || 0) + (i ? -e : e);
    }); });
    return out;
  }
  function unitMul(list){
    var out = {};
    list.forEach(function(f){ var m = unitParse(f.u); Object.keys(m).forEach(function(k){ out[k] = (out[k] || 0) + f.p * m[k]; }); });
    Object.keys(out).forEach(function(k){ if(!out[k]) delete out[k]; });
    return out;
  }
  function unitText(map){
    var pow = function(k, e){ return k + (e > 1 ? '^' + e : ''); };
    var top = Object.keys(map).filter(function(k){ return map[k] > 0; }).map(function(k){ return pow(k, map[k]); });
    var bot = Object.keys(map).filter(function(k){ return map[k] < 0; }).map(function(k){ return pow(k, -map[k]); });
    if(!top.length && !bot.length) return '';
    return (top.join('·') || '1') + (bot.length ? '/' + (bot.length > 1 ? '(' + bot.join('·') + ')' : bot[0]) : '');
  }
  function unitSame(a, b){ var x = unitMul([{ u: a, p: 1 }, { u: b, p: -1 }]); return !Object.keys(x).length; }

  var D = {
    fmt: fmt, sup: sup, cell: cell, diagnose: diagnose, near: near, list: list, parseCoef: parseCoef, coefText: coefText,
    bufferState: bufferState, bufferMeter: bufferMeter, equilibrate: equilibrate, concOf: concOf, atomsOf: atomsOf,
    unitParse: unitParse, unitMul: unitMul, unitText: unitText, unitSame: unitSame,
    Q: Q, Qflat: Qflat, at: at, inQ: inQ, solveExtent: solveExtent, smallX: smallX, eqHtml: eqHtml, exprHtml: exprHtml,
    ice: { generate: iceGenerate },
    qk: { generate: qkGenerate },
    buffer: { generate: bufGenerate },
    titration: { generate: titGenerate, pH: titrationPH, curve: titrationCurve, eq: titrationEq, nbar: nbar, INDICATORS: INDICATORS,
      species: titrationSpecies, region: titrationRegion, cross: titrationCross },
    particles: { weakPairs: weakPairs, pctText: pctText, oneIn: oneIn, generate: ptGenerate, box: boxSvg, hydration: hydrationSvg, mol: molSvg, describe: describe, has: function(k){ return !!TEMPL[k]; }, templ: TEMPL },
    units: { generate: unGenerate, sigFigsOf: sfOf, decimalsOf: decOf, sigText: sigText, chain: chain, read: read }
  };
  for(var k in D) M[k] = D[k];
})();


/* ===================================================================
   Periodic trends and photoelectron spectra (Unit 1): ApChemMath.trends.
   Pure: the element data comes from the tool's data file
   (chem/data/tools/periodic-trends-pes.json, sources in its "sources"
   field) and is passed in, so the page, the validator and the tests all
   read the same numbers.

     parseConf('[Ne] 3s2 3p')  -> [['1s',2],['2s',2],['2p',6],['3s',2],['3p',1]]
     confHtml('[Ne] 3s2 3p')   -> '[Ne] 3s² 3p¹'
     outerShell(el), coreCount(el), zeffRough(el)
       the AP "rough" effective nuclear charge: protons minus the electrons
       in inner shells (every shell below the outermost occupied one)
     value(el, key)  key: r | ie | en | ea (null when not defined)
     ruleSays(a, b, key) -> a, b or null: what the across/down rule predicts
       for two main-group elements in one period or one group
     why(a, b, key)  -> the Coulomb's-law reasoning naming both atoms
     pesSvg(el, o), shellSvg(el, o): the spectrum and a shell picture
     generate(rng, ctx, els, ions)  seeded predict-then-reveal problems
   =================================================================== */
(function(){
  'use strict';
  var M = window.ApChemMath;
  var CORE = { He: '1s2', Ne: '[He] 2s2 2p6', Ar: '[Ne] 3s2 3p6', Kr: '[Ar] 3d10 4s2 4p6', Xe: '[Kr] 4d10 5s2 5p6', Rn: '[Xe] 4f14 5d10 6s2 6p6' };
  var ORDER = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p', '4d', '4f', '5s', '5p', '5d', '5f', '6s', '6p', '6d', '7s', '7p'];
  function parseConf(s){
    var out = {};
    (function walk(t){
      String(t).trim().split(/\s+/).forEach(function(tok){
        var m = /^\[(\w+)\]$/.exec(tok);
        if(m){ walk(CORE[m[1]]); return; }
        var k = /^(\d)([spdf])(\d*)$/.exec(tok);
        if(k) out[k[1] + k[2]] = (out[k[1] + k[2]] || 0) + (k[3] ? +k[3] : 1);
      });
    })(s);
    // Shell order (1s 2s 2p 3s 3p 3d 4s ...): the order the PES lists them.
    return Object.keys(out).sort(function(a, b){ return +a[0] - +b[0] || 'spdf'.indexOf(a[1]) - 'spdf'.indexOf(b[1]); }).map(function(k){ return [k, out[k]]; });
  }
  void ORDER;
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function confHtml(s){ return String(s).replace(/(\d[spdf])(\d*)/g, function(m, sh, n){ return sh + String(n || '1').replace(/\d/g, function(d){ return SUP[d]; }); }); }
  function electrons(el){ return parseConf(el.conf).reduce(function(n, x){ return n + x[1]; }, 0); }
  function outerShell(el){ return parseConf(el.conf).reduce(function(n, x){ return Math.max(n, +x[0][0]); }, 0); }
  function coreCount(el){ var n = outerShell(el); return parseConf(el.conf).reduce(function(c, x){ return c + (+x[0][0] < n ? x[1] : 0); }, 0); }
  function valence(el){ return el.z - coreCount(el); }
  function zeffRough(el){ return el.z - coreCount(el); }
  function mainGroup(el){ return el.g === 1 || el.g === 2 || (el.g >= 13 && el.g <= 18); }
  function value(el, key){ var v = el[key]; return v == null ? null : v; }
  var PROP = {
    r: { name: 'atomic radius', short: 'Radius', unit: 'pm', more: 'larger', less: 'smaller', across: -1, down: 1 },
    ie: { name: 'first ionization energy', short: 'Ionization energy', unit: 'kJ/mol', more: 'higher', less: 'lower', across: 1, down: -1 },
    en: { name: 'electronegativity', short: 'Electronegativity', unit: '', more: 'higher', less: 'lower', across: 1, down: -1 },
    ea: { name: 'electron affinity', short: 'Electron affinity', unit: 'kJ/mol', more: 'larger', less: 'smaller', across: 1, down: -1 }
  };
  /* What the across/down rule predicts: the element the rule says has the
     MORE of the property, or null when the two are not in one period or one
     group of the main groups. */
  function ruleSays(a, b, key){
    var P = PROP[key];
    if(!mainGroup(a) || !mainGroup(b) || a.z === b.z) return null;
    if(a.p === b.p) return (a.z > b.z) === (P.across > 0) ? a : b;
    if(a.g === b.g) return (a.p > b.p) === (P.down > 0) ? a : b;
    return null;
  }
  function relation(a, b){ return a.p === b.p ? 'period' : a.g === b.g ? 'group' : 'other'; }
  /* The reasoning that earns the point: both atoms, protons, shells
     (distance) and core electrons (shielding). For a property that grows
     with the attraction (IE, EN, EA), the atom with the stronger pull has
     more; for radius, less. */
  function pull(a, b){
    // The atom whose outer electrons feel the stronger attraction.
    if(a.p === b.p) return a.z > b.z ? a : b;
    return a.p < b.p ? a : b;
  }
  function why(a, b, key){
    var s = pull(a, b), w = s === a ? b : a, n1 = outerShell(s), n2 = outerShell(w), c1 = coreCount(s), c2 = coreCount(w);
    var what = key === 'r' ? 'so its outer electrons are pulled closer and ' + s.s + ' is smaller'
      : key === 'ie' ? 'so more energy is needed to remove one of them'
      : key === 'en' ? 'so it attracts the electrons in a bond more strongly'
      : 'so an added electron is attracted more strongly and more energy is released';
    if(relation(a, b) === 'period') return s.s + ' and ' + w.s + ' both have their outer electrons in shell ' + n1 + ', shielded by the same ' + c1 + ' core electrons. ' + s.s + ' has more protons (' + s.z + ' vs ' + w.z + '), so its outer electrons feel a larger effective nuclear charge (about +' + zeffRough(s) + ' vs +' + zeffRough(w) + ') at a similar distance, ' + what + '.';
    return s.s + '’s outer electrons are in shell ' + n1 + ', closer to the nucleus than ' + w.s + '’s in shell ' + n2 + ', and shielded by fewer core electrons (' + c1 + ' vs ' + c2 + '). ' + w.s + ' has more protons (' + w.z + ' vs ' + s.z + '), but its extra core electrons cancel most of them, so ' + s.s + '’s outer electrons are attracted more strongly, ' + what + '.';
  }

  /* ------------------------------------------ Explore's cause lines (pure, so the node tests check every pair)
     ionConf(el, ion): the subshell counts of an atom or its main-group ion (a cation empties its outer shell
     from the top, an anion adds to the outer p subshell). drawnValue / valText: the value the page shows.
     exploreCause(a, b, key, ia, ib): the Trends tab's cause line for two drawn atoms (or ions), as parts
     [{ t, role }]. The reasoning part (more protons, one more shell) is printed only when the data shown agree
     with what it predicts; otherwise the line names the exception and its reason (a new p subshell, paired p
     electrons, 3d electrons that shield poorly) or says "exception: compare the data". Equal values (as
     shown) never print larger or smaller. specCompare(a, b): the Spectrum tab's line for a step from a to b. */
  function ionConf(el, ion){
    var conf = parseConf(el.conf).map(function(x){ return [x[0], x[1]]; });
    if(!ion) return conf;
    var q = ion.q, maxn = Math.max.apply(null, conf.map(function(x){ return +x[0][0]; }));
    if(q > 0){
      for(var k = conf.length - 1; k >= 0 && q > 0; k--){ if(+conf[k][0][0] !== maxn) continue; var take = Math.min(q, conf[k][1]); conf[k][1] -= take; q -= take; }
      return conf.filter(function(x){ return x[1] > 0; });
    }
    var last = conf[conf.length - 1], pkey = last[0][0] + 'p', pe = conf.filter(function(x){ return x[0] === pkey; })[0];
    if(pe) pe[1] += -q; else conf.push([pkey, -q]);
    return conf;
  }
  function shellN(el, ion){ return Math.max.apply(null, ionConf(el, ion).map(function(x){ return +x[0][0]; })); }
  function drawnValue(el, ion, key){ if(ion) return key === 'r' ? ion.r : null; if(key === 'en' && el.g === 18) return null; return el[key] != null ? el[key] : null; }
  function valText(el, ion, key){
    var v = drawnValue(el, ion, key);
    if(v == null) return key === 'r' ? (el.g === 18 && !ion ? 'no bonded radius' : '') : key === 'en' ? 'no value' : (ion ? 'ion' : '');
    return key === 'r' ? Math.round(v) + ' pm' : key === 'ie' ? Math.round(v) + ' kJ/mol' : v.toFixed(2);
  }
  function shownNum(el, ion, key){ var v = drawnValue(el, ion, key); return v == null ? null : parseFloat(valText(el, ion, key)); }
  function nameOf(el, ion){ return ion ? ion.s : el.s; }
  function hasD(el){ return parseConf(el.conf).some(function(x){ return x[0][1] === 'd' && +x[0][0] < outerShell(el); }); }
  function exploreCause(a, b, key, ia, ib){
    var na = nameOf(a, ia), nb = nameOf(b, ib), va = shownNum(a, ia, key), vb = shownNum(b, ib, key);
    var dir = va == null || vb == null ? null : vb > va ? 1 : vb < va ? -1 : 0;
    var res = dir == null ? { t: (key === 'r' ? 'no bonded radius for ' : 'no value for ') + (va == null ? na : nb), role: 'val' }
      : { t: (dir === 0 ? 'same' : key === 'r' ? (dir > 0 ? 'larger' : 'smaller') : (dir > 0 ? 'higher' : 'lower')) + ': ' + na + ' ' + valText(a, ia, key).replace(/ .*/, '') + ' → ' + nb + ' ' + valText(b, ib, key), role: 'val' };
    var ea = a.z - (ia ? ia.q : 0), eb = b.z - (ib ? ib.q : 0), dp = b.z - a.z;
    var prot = function(d){ return (d > 0 ? '+' : '−') + Math.abs(d) + ' proton' + (Math.abs(d) === 1 ? '' : 's'); };
    // claim: [fact part, reasoning part], and pull: +1 when the reasoning says b's outer electrons feel the stronger pull
    var fact, reason, pull = 0;
    if(a.z === b.z){
      var de = eb - ea, gone = shellN(b, ib) < shellN(a, ia), back = shellN(b, ib) > shellN(a, ia);
      fact = { t: nb + ': ' + Math.abs(de) + ' ' + (de > 0 ? 'more' : 'fewer') + ' electron' + (Math.abs(de) === 1 ? '' : 's') + ', same ' + a.z + ' protons', role: 'prot' };
      reason = { t: de > 0 ? (back ? 'outer shell back' : 'more repulsion') : gone ? 'outer shell gone' : 'less repulsion', role: 'pull' };
      pull = de > 0 ? -1 : 1;
    } else if(ea === eb){
      fact = { t: nb + ': ' + prot(dp) + ', same e⁻', role: 'prot' }; reason = { t: dp > 0 ? 'stronger pull' : 'weaker pull', role: 'pull' }; pull = dp > 0 ? 1 : -1;
    } else if(ia || ib){
      var Na = shellN(a, ia), Nb = shellN(b, ib);
      return [{ t: nb + ': ' + (Na === Nb ? 'same shells, ' + prot(dp) : Nb > Na ? 'more shells' : 'fewer shells'), role: 'prot' }, { t: 'compare the data', role: 'pull' }, res];
    } else if(a.p === b.p){
      fact = { t: nb + ': ' + prot(dp) + ', same shell', role: 'prot' }; reason = { t: dp > 0 ? 'stronger pull' : 'weaker pull', role: 'pull' }; pull = dp > 0 ? 1 : -1;
    } else if(a.g === b.g){
      var up = b.p > a.p, ds = Math.abs(b.p - a.p);
      fact = { t: nb + ': ' + ds + ' ' + (up ? 'more' : 'fewer') + ' shell' + (ds === 1 ? '' : 's'), role: 'shell' }; reason = { t: up ? 'farther, weaker pull' : 'closer, stronger pull', role: 'pull' }; pull = up ? -1 : 1;
    } else {
      var A = COLS8.indexOf(a.g), B = COLS8.indexOf(b.g), downB = b.p > a.p, rightB = A > -1 && B > -1 ? B > A : b.g > a.g, same = downB !== rightB;
      fact = { t: nb + ': ' + (same ? (downB ? 'more shells, farther left' : 'fewer shells, farther right') : 'one change each way'), role: 'shell' };
      if(!same) return [fact, { t: 'compare the data', role: 'pull' }, res];
      reason = { t: downB ? 'weaker pull' : 'stronger pull', role: 'pull' }; pull = downB ? -1 : 1;
    }
    var want = key === 'r' ? -pull : pull;   // the change in the value the reasoning predicts for b
    if(dir == null || dir === want) return [fact, reason, res];
    if(dir === 0) return [fact, { t: 'exception: compare the data', role: 'pull' }, res];
    // the data go against the reasoning: name the exception
    var lo = a.z < b.z ? a : b, hi = lo === a ? b : a;
    if(!ia && !ib && a.g === b.g){
      // down a group across the d block: the heavier atom's ten 3d electrons shield poorly, so it pulls harder
      var hv = a.p > b.p ? a : b, lt = hv === a ? b : a, hvMore = key === 'r' ? (hv === b ? dir < 0 : dir > 0) : (hv === b ? dir > 0 : dir < 0);
      if(hasD(hv) && !hasD(lt) && hvMore) return [{ t: hv.s + ': ten ' + (hv.p - 1) + 'd electrons in its core', role: 'shell' }, { t: 'exception: d electrons shield poorly, so ' + hv.s + ' pulls harder', role: 'pull' }, res];
    }
    if(!ia && !ib && key === 'ie'){
      // the atom whose first ionization energy is lower than the reasoning predicts
      var low = dir > 0 ? a : b;
      if(a.p === b.p && hi.g === 13 && (lo.g === 1 || lo.g === 2) && low === hi) return [{ t: hi.s + ': new ' + hi.p + 'p subshell', role: 'sub' }, { t: 'farther, shielded by ' + hi.p + 's', role: 'pull' }, res];
      if(a.p === b.p && hi.g === 16 && lo.g === 15 && low === hi) return [{ t: hi.s + ': two ' + hi.p + 'p electrons pair up', role: 'sub' }, { t: 'they repel', role: 'pull' }, res];
      if(a.p !== b.p && low.g === 13) return [fact, { t: 'exception: ' + low.s + '’s lone ' + low.p + 'p electron is easier to remove', role: 'pull' }, res];
      if(a.p !== b.p && low.g === 16) return [fact, { t: 'exception: ' + low.s + '’s paired ' + low.p + 'p electrons repel', role: 'pull' }, res];
    }
    return [fact, { t: 'exception: compare the data', role: 'pull' }, res];
  }
  var COLS8 = [1, 2, 13, 14, 15, 16, 17, 18];
  function specCompare(a, b){
    var d = b.z - a.z, more = d > 0, A = {}, out = [{ t: a.s + ' → ' + b.s, role: 'ink' }];
    (a.pes || []).forEach(function(p){ A[p[0]] = p[1]; });
    var shared = (b.pes || []).filter(function(p){ return A[p[0]] != null; });
    var against = shared.filter(function(p){ return more ? !(p[1] > A[p[0]]) : !(p[1] < A[p[0]]); });
    var pn = Math.abs(d) + ' ' + (more ? 'more' : 'fewer') + ' proton' + (Math.abs(d) === 1 ? '' : 's');
    var E = function(v){ return v >= 100 ? String(Math.round(v)) : M.fmt(v, 3); }, mv = more ? 'left' : 'right', back = more ? 'right' : 'left', first = shared[0];
    if(!against.length){ out.push({ t: pn, role: 'prot' }, { t: (shared.length > 1 ? 'every shared peak moves ' : 'the peak moves ') + mv + ' (' + first[0] + ' ' + E(A[first[0]]) + ' → ' + E(first[1]) + ')', role: 'pull' }); return out; }
    var lo = more ? a : b, hi = more ? b : a, x = against[0], pc = function(e, sub){ var c = parseConf(e.conf).filter(function(q){ return q[0] === sub; })[0]; return c ? c[1] : 0; };
    var pair = against.length === 1 && x[0][1] === 'p' && x[0] === (hi.pes[hi.pes.length - 1] || [])[0] && pc(lo, x[0]) === 3 && pc(hi, x[0]) === 4;
    out.push({ t: pn + ': inner peaks move ' + mv, role: 'prot' });
    if(pair) out.push({ t: x[0] + ' moves ' + back + ' (' + E(A[x[0]]) + ' → ' + E(x[1]) + '): ' + (more ? b.s + '’s paired ' + x[0] + ' electrons repel' : b.s + ' has no paired ' + x[0] + ' electrons'), role: 'pull' });
    else out.push({ t: against.map(function(p){ return p[0]; }).join(', ') + ' ' + (against.length === 1 ? 'does' : 'do') + ' not: compare the peaks', role: 'pull' });
    return out;
  }

  /* -------------------------------------------- pictures (SVG strings) */
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fx(x){ return (+x).toFixed(1); }
  /* A photoelectron spectrum: one peak per subshell, height = electrons,
     binding energy on a log axis that DEcreases to the right (the usual
     convention). o: { w, h, lo, hi (MJ/mol range), mark: subshell, compact,
     noSub: label each peak with its height instead of its subshell (a
     quiz that asks for the subshell) } */
  function pesSvg(el, o){
    o = o || {};
    var W = o.w || 560, H = o.h || 260, L = 18, R = 18, T = 44, B = 40, pw = W - L - R, ph = H - T - B;
    var peaks = el.pes || [];
    var hi = o.hi || peaks[0][1] * 2.2, lo = o.lo || Math.min(0.1, peaks[peaks.length - 1][1] / 3);
    var lhi = Math.log10(hi), llo = Math.log10(lo);
    var X = function(e){ return L + (lhi - Math.log10(e)) / (lhi - llo) * pw; };
    var maxN = Math.max.apply(null, peaks.map(function(p){ return p[2]; }).concat([o.yMax || 2]));
    var Y = function(n){ return T + ph - n / maxN * ph * 0.92; };
    var p = ['<rect class="pes-bg" x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '" rx="6"/>'];
    // Decades: 1000, 100, 10, 1, 0.1 MJ/mol
    for(var d = Math.ceil(llo); d <= Math.floor(lhi); d++){
      var e = Math.pow(10, d), x = X(e);
      p.push('<line class="pes-grid" x1="' + fx(x) + '" x2="' + fx(x) + '" y1="' + T + '" y2="' + (T + ph) + '"/><text class="pes-tick" x="' + fx(x) + '" y="' + (T + ph + 15) + '" text-anchor="' + (d === Math.ceil(llo) ? 'end' : d === Math.floor(lhi) ? 'start' : 'middle') + '">' + String(e) + '</text>');
    }
    p.push('<line class="pes-axis" x1="' + L + '" x2="' + (L + pw) + '" y1="' + (T + ph) + '" y2="' + (T + ph) + '"/>');
    var labels = [];
    peaks.forEach(function(pk, i){
      if(pk[1] > hi || pk[1] < lo) return;
      var x = X(pk[1]), y = Y(pk[2]), n = +pk[0][0], sub = pk[0][1], mk = o.mark === pk[0];
      // Peak half-width: narrow enough that neighbors (2s and 2p) stay apart.
      var gapL = i > 0 ? Math.abs(x - X(peaks[i - 1][1])) : 99, gapR = i < peaks.length - 1 ? Math.abs(X(peaks[i + 1][1]) - x) : 99;
      var bw = Math.max(3, Math.min(14, pw / 44, Math.min(gapL, gapR) / 3.4));
      // A smooth peak (a narrow bell), not a bar: real spectra have width.
      var path = 'M' + fx(x - bw * 1.6) + ' ' + (T + ph) + ' C' + fx(x - bw * 0.7) + ' ' + (T + ph) + ' ' + fx(x - bw * 0.55) + ' ' + fx(y) + ' ' + fx(x) + ' ' + fx(y) + ' C' + fx(x + bw * 0.55) + ' ' + fx(y) + ' ' + fx(x + bw * 0.7) + ' ' + (T + ph) + ' ' + fx(x + bw * 1.6) + ' ' + (T + ph) + 'Z';
      p.push('<g class="pes-pk ' + (o.noSub ? 'pes-q' : 'pes-n' + n + ' pes-' + sub) + (mk ? ' is-mark' : '') + '"' + (o.noSub ? '' : ' data-sub="' + pk[0] + '"') + ' data-i="' + i + '"><path d="' + path + '"/>' +
        '<rect class="pes-hit" x="' + fx(x - 14) + '" y="' + T + '" width="28" height="' + ph + '" fill="transparent"/></g>');
      labels.push({ x: x, y: y, t: pk[0], v: pk[1], n: pk[2], mk: mk });
    });
    // Labels: subshell over each peak, staggered when two are close.
    // Two peaks closer than a label's width (2s/2p, 3s/3p): their labels
    // move apart sideways, each pointing at its own peak.
    labels.forEach(function(lb, i){
      var prev = labels[i - 1], next = labels[i + 1];
      if(next && next.x - lb.x < 40) lb.dx = -Math.max(0, (40 - (next.x - lb.x)) / 2 + 2);
      if(prev && lb.x - prev.x < 40) lb.dx = Math.max(0, (40 - (lb.x - prev.x)) / 2 + 2);
    });
    labels.forEach(function(lb){
      var ly = Math.max(T - 16, lb.y - 20), up = 0;
      if(lb.dx){ var tx = lb.x + lb.dx; p.push('<line class="pes-lead" x1="' + fx(lb.x) + '" y1="' + fx(lb.y - 2) + '" x2="' + fx(tx) + '" y2="' + fx(ly + 15) + '"/>'); lb.x = tx; }
      if(!o.noSub) p.push('<text class="pes-lab' + (lb.mk ? ' is-mark' : '') + '" x="' + fx(lb.x) + '" y="' + fx(ly) + '" text-anchor="middle">' + lb.t + '</text>');
      else p.push('<text class="pes-lab" x="' + fx(lb.x) + '" y="' + fx(ly) + '" text-anchor="middle">' + lb.n + '</text>');
      if(!o.compact) p.push('<text class="pes-val" x="' + fx(lb.x) + '" y="' + fx(ly + 12) + '" text-anchor="middle">' + (lb.v >= 100 ? Math.round(lb.v) : M.fmt(lb.v, 3)) + '</text>');
    });
    p.push('<text class="pes-axl" x="' + (L + pw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">Binding energy (MJ/mol), log scale, decreasing →</text>');
    var label = 'Photoelectron spectrum of ' + el.n + ': ' + peaks.map(function(pk){ return pk[0] + ' peak at ' + pk[1] + ' MJ/mol, height ' + pk[2]; }).join('; ') + '.';
    return '<svg class="chem-svg pes-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || label) + '">' + p.join('') + '</svg>';
  }
  /* A shell picture: the nucleus (+Z) and one ring per shell, each electron
     a dot colored by its subshell (the same colors as the spectrum). A
     schematic: real electrons are not on circles, and rings are not to
     scale. */
  function shellSvg(el, o){
    o = o || {};
    var S = o.size || 220, c = S / 2, conf = parseConf(el.conf), nMax = outerShell(el);
    var r0 = S * 0.11, step = (c - r0 - 10) / Math.max(1, nMax);
    var p = ['<circle class="sh-nuc" cx="' + c + '" cy="' + c + '" r="' + fx(r0) + '"/><text class="sh-z" x="' + c + '" y="' + fx(c + 4.5) + '" text-anchor="middle">+' + el.z + '</text>'];
    for(var n = 1; n <= nMax; n++){
      var rr = r0 + step * n, list = conf.filter(function(x){ return +x[0][0] === n; });
      p.push('<circle class="sh-ring' + (n === nMax ? ' is-out' : '') + '" cx="' + c + '" cy="' + c + '" r="' + fx(rr) + '"/>');
      var dots = [];
      list.forEach(function(x){ for(var k = 0; k < x[1]; k++) dots.push(x[0]); });
      dots.forEach(function(sub, k){
        var a = -Math.PI / 2 + 2 * Math.PI * k / dots.length + n * 0.4;
        p.push('<circle class="sh-e sh-' + sub[1] + (o.mark === sub ? ' is-mark' : '') + '" data-sub="' + sub + '" cx="' + fx(c + rr * Math.cos(a)) + '" cy="' + fx(c + rr * Math.sin(a)) + '" r="' + fx(Math.max(3, Math.min(6.5, step * 0.22))) + '"/>');
      });
    }
    return '<svg class="chem-svg sh-svg" viewBox="0 0 ' + S + ' ' + S + '" role="img" aria-label="' + esc('Shell model of ' + el.n + ': nucleus with ' + el.z + ' protons; ' + conf.map(function(x){ return x[1] + ' in ' + x[0]; }).join(', ') + '. Schematic, not to scale.') + '">' + p.join('') + '</svg>';
  }

  /* ------------------------------------------ seeded predict-then-reveal */
  /* ctx.kind: radius | ie | ie-dip | en | ion | pes-id | pes-cmp. Every key
     is read from the data; the validator checks the data agrees with the
     rule the reasoning states. */
  var KEYOF = { radius: 'r', ie: 'ie', en: 'en' };
  function byZ(els){ var m = {}; els.forEach(function(e){ m[e.z] = e; }); return m; }
  function okPair(a, b, key){
    var va = value(a, key), vb = value(b, key);
    if(va == null || vb == null) return false;
    var rule = ruleSays(a, b, key);
    if(!rule) return false;
    var big = va > vb ? a : b;
    // The data must agree with the rule and not be a near tie.
    return big === rule && Math.abs(va - vb) / Math.max(va, vb) >= 0.03;
  }
  function pairPool(els, key){
    // Main-group atoms of periods 2-5, no noble gases (no radius or
    // electronegativity to compare); a pair in one period must share its
    // core (Ca and Ga do not: Ga adds ten 3d electrons), so "the same core
    // electrons" in the reasoning is true.
    var pool = [], ok = function(e){ return mainGroup(e) && e.g !== 18 && e.p >= 2 && e.p <= 5 && value(e, key) != null; };
    els.filter(ok).forEach(function(a){ els.filter(ok).forEach(function(b){
      if(a.z < b.z && (a.g === b.g || (a.p === b.p && coreCount(a) === coreCount(b))) && okPair(a, b, key)){
        // Leave the ionization dips to their own kind.
        if(key === 'ie' && a.p === b.p && ((a.g === 2 && b.g === 13) || (a.g === 15 && b.g === 16))) return;
        pool.push([a, b]);
      }
    }); });
    return pool;
  }
  // The first ionization energy dips of the main groups that the CED explains (a new p subshell, or the first paired p
  // electron): periods 2 to 4 (As → Se is the period 4 paired electron dip; Ca → Ga, 590 → 579 kJ/mol, is the period 4
  // new p subshell dip: Ga's 4p electron is shielded by 4s and 3d, so the eleven extra protons do not win).
  var DIPS = [[4, 5], [12, 13], [20, 31], [7, 8], [15, 16], [33, 34]];
  function shuffle(r, a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function choiceStep(r, key, label, opts, why, practice){
    // opts[0] is right; shuffled here, the drill does not reshuffle (fixed).
    var idx = shuffle(r, opts.map(function(x, i){ return i; }));
    return { key: key, kind: 'choice', label: label, options: idx.map(function(i){ return opts[i]; }), why: idx.map(function(i){ return why[i]; }), correct: idx.indexOf(0), fixed: true, practice: practice || '4.A' };
  }
  function fmtV(el, key){ var v = value(el, key), P = PROP[key]; return v == null ? 'not defined' : (key === 'en' ? v.toFixed(2) : String(v)) + (P.unit ? ' ' + P.unit : ''); }
  function trendProblem(r, ctx, els){
    var key = KEYOF[ctx.kind], P = PROP[key], pr = r.pick(pairPool(els, key));
    var ab = r() < 0.5 ? pr : [pr[1], pr[0]], a = ab[0], b = ab[1];
    var big = value(a, key) > value(b, key) ? a : b, small = big === a ? b : a, rel = relation(a, b);
    var Q = 'Which has the ' + (key === 'r' ? 'larger atomic radius' : 'higher ' + P.name) + ', ' + a.n + ' (' + a.s + ') or ' + b.n + ' (' + b.s + ')?';
    var good = why(a, b, key);
    var s = pull(a, b), w = s === a ? b : a;
    var wrong = [
      big.s + ' has the ' + (big.z > small.z ? 'larger' : 'smaller') + ' molar mass, and ' + P.name + ' follows the mass of the atom.',
      rel === 'period' ? 'Both atoms have the same number of shells, so the one with more electrons has more electron repulsion, which ' + (key === 'r' ? 'makes it larger' : 'makes its electrons easier to remove') + '.'
        : w.s + ' has more protons (' + w.z + ' vs ' + s.z + '), so its nucleus pulls harder on every electron.',
      key === 'r' ? small.s + ' is closer to a full octet, so it holds its electrons in a smaller space.' : big.s + ' is closer to a full octet, and atoms near a full octet want to keep or gain electrons.'
    ];
    var steps = [
      choiceStep(r, 'pick', Q, [big.n + ' (' + big.s + ')', small.n + ' (' + small.s + ')'], ['Right: ' + big.s + ' ' + fmtV(big, key) + ', ' + small.s + ' ' + fmtV(small, key) + '.', 'Not this one: ' + small.s + ' ' + fmtV(small, key) + ', ' + big.s + ' ' + fmtV(big, key) + '.'], '4.A'),
      choiceStep(r, 'why', 'Which explanation earns the point?', [good].concat(wrong), [
        'Earns the point: it names both atoms, the protons, the shell (distance) and the core electrons (shielding).',
        'Mass does not set ' + P.name + '; the readers reject a molar-mass argument every year.',
        rel === 'period' ? 'Across a period the added electrons go into the same shell and barely shield each other; the extra proton wins.' : 'Down a group the added protons are canceled out by added core electrons; the extra shell (distance) wins.',
        'Atoms do not "want" electrons. Explain with the attraction between the nucleus and the electrons.'
      ], '6.E')
    ];
    return { kind: 'trends', type: ctx.kind, ctx: ctx.id, topic: ctx.topic, pair: [a.z, b.z], key: key, answer: big.z,
      text: '<p>' + Q + '</p>', steps: steps,
      solution: [P.short + ': ' + a.s + ' ' + fmtV(a, key) + '; ' + b.s + ' ' + fmtV(b, key) + '.', good] };
  }
  function dipProblem(r, ctx, els){
    var Z = byZ(els), d = r.pick(DIPS), a = Z[d[0]], b = Z[d[1]], pB = b.g === 13;
    var Q = 'The first ionization energy usually rises across a period, but ' + b.n + ' (' + b.s + ', ' + b.ie + ' kJ/mol) is lower than ' + a.n + ' (' + a.s + ', ' + a.ie + ' kJ/mol). Why?';
    var good = pB ? b.s + '’s outermost electron is in a ' + b.p + 'p subshell, which is higher in energy (farther out on average) than ' + a.s + '’s ' + a.p + 's electrons and partly shielded by them, so it is easier to remove even though ' + b.s + ' has ' + (b.z - a.z === 1 ? 'one more proton' : (b.z - a.z) + ' more protons') + (b.z - a.z > 1 ? ' (ten of them are offset by the ten 3d electrons that fill in between)' : '') + '.'
      : b.s + ' has four ' + b.p + 'p electrons, so two of them share an orbital; the repulsion between that paired electrons makes one easier to remove, even though ' + b.s + ' has one more proton than ' + a.s + '.';
    good = good.replace('that paired', 'the paired');
    // Four forms (review fix 2026-12-19, depth): explain the dip; rank three or four neighbours across it (lowest to
    // highest first ionization energy) and then explain it; or, for the paired electron dips, read it off the spectra
    // (the outer p peak sits right of the neighbour's although the atom has one more proton).
    var period = els.filter(function(e){ return e.p === a.p && mainGroup(e) && e.g !== 18 && e.ie != null; }).sort(function(x, y){ return x.z - y.z; });
    var at = period.indexOf(a), wins = function(n){ var out = []; for(var i0 = at + 1 - (n - 1); i0 <= at; i0++){ var w = period.slice(i0, i0 + n); if(i0 >= 0 && w.length === n && w.indexOf(b) > -1) out.push(w); } return out; };
    var forms = ['why'].concat(wins(3).length ? ['rank3'] : [], wins(4).length ? ['rank4'] : [], !pB && a.pes && b.pes ? ['spec'] : []);
    var form = r.pick(forms), rank = form === 'rank3' || form === 'rank4', tri = null, rankStep = null;
    if(rank){
      tri = r.pick(wins(form === 'rank3' ? 3 : 4));
      var ord = function(list){ return list.map(function(e){ return e.s; }).join(' < '); };
      var right = tri.slice().sort(function(x, y){ return x.ie - y.ie; }), smooth = tri.slice().sort(function(x, y){ return x.z - y.z; });
      var permsOf = function(n){ if(n === 1) return [[0]]; var out = []; permsOf(n - 1).forEach(function(q){ for(var k = 0; k <= q.length; k++){ var c = q.slice(); c.splice(k, 0, n - 1); out.push(c); } }); return out; };
      var perms = permsOf(tri.length).map(function(q){ return q.map(function(i){ return tri[i]; }); })
        .filter(function(l){ return ord(l) !== ord(right) && ord(l) !== ord(smooth); });
      var others = shuffle(r, perms).slice(0, 2);
      var RQ = 'Rank ' + tri.map(function(e){ return e.n + ' (' + e.s + ')'; }).join(', ') + ' from lowest to highest first ionization energy.';
      rankStep = choiceStep(r, 'rank', RQ, [ord(right), ord(smooth)].concat(others.map(ord)), ['Right: ' + right.map(function(e){ return e.s + ' ' + e.ie; }).join(', ') + ' kJ/mol. ' + b.s + ' breaks the rise across the period.',
        'That is the simple trend; ' + b.s + ' (' + b.ie + ' kJ/mol) is lower than ' + a.s + ' (' + a.ie + ' kJ/mol).'].concat(others.map(function(){ return 'The data: ' + right.map(function(e){ return e.s + ' ' + e.ie; }).join(', ') + ' kJ/mol.'; })), '4.A');
      Q = RQ;
    }
    if(form === 'spec'){
      var sub = b.p + 'p', pa = a.pes.filter(function(x){ return x[0] === sub; })[0], pb2 = b.pes.filter(function(x){ return x[0] === sub; })[0];
      Q = 'On their photoelectron spectra, ' + b.n + '’s ' + sub + ' peak (' + pb2[1] + ' MJ/mol) sits to the right of ' + a.n + '’s (' + pa[1] + ' MJ/mol), at a lower binding energy, although ' + b.s + ' has one more proton. Why?';
    }
    var whyLabel = rank ? 'Why is ' + b.s + '’s first ionization energy lower than ' + a.s + '’s?' : Q;
    if(form === 'spec') good = good.replace('makes one easier to remove', 'makes one easier to remove, so that peak sits at a lower binding energy');
    var steps = [choiceStep(r, 'why', whyLabel, [good,
      b.s + ' has a larger atomic radius than ' + a.s + ', because it is to the right of ' + a.s + ' in the period.',
      pB ? b.s + ' has a half-filled ' + b.p + 'p subshell, which is especially stable.' : a.s + ' has a completely filled ' + a.p + 'p subshell, which is especially stable.',
      b.s + ' has more protons, and more protons always lower the ionization energy.'], [
      'Earns the point: it names the subshell the electron leaves from (and why that matters) for both atoms.',
      'Radius falls across a period; ' + b.s + ' is smaller, not larger.',
      pB ? b.s + ' (' + b.p + 'p¹) is not half filled.' : 'A ' + a.p + 'p³ subshell is half filled, not completely filled. "Stability" alone does not earn the point; name the paired-electron repulsion.',
      'More protons raise the ionization energy; the dip happens despite the extra proton.'], '6.E')];
    if(rankStep) steps.unshift(rankStep);
    return { kind: 'trends', type: 'ie-dip', form: form, ctx: ctx.id, topic: ctx.topic, pair: [a.z, b.z], tri: tri ? tri.map(function(e){ return e.z; }) : null, key: 'ie', answer: a.z, text: '<p>' + Q + '</p>', steps: steps,
      solution: (tri ? ['First ionization energies: ' + tri.map(function(e){ return e.s + ' ' + e.ie; }).join(', ') + ' kJ/mol.'] : []).concat([good]) };
  }
  function ionProblem(r, ctx, els, ions){
    var Z = {}; els.forEach(function(e){ Z[e.s] = e; });
    var iso = r() < 0.5, a, b, big, good, wrong, Q;
    if(iso){
      // Two ions with the same number of electrons.
      var pairs = [];
      ions.forEach(function(x){ ions.forEach(function(y){ var ex = Z[x.el].z - x.q, ey = Z[y.el].z - y.q; if(x.s < y.s && ex === ey) pairs.push([x, y]); }); });
      var pr = r.pick(pairs); a = pr[0]; b = pr[1];
      big = a.r > b.r ? a : b; var sm = big === a ? b : a, ne = Z[a.el].z - a.q;
      Q = 'Which ion is larger, ' + a.s + ' or ' + b.s + '? (Both have ' + ne + ' electrons.)';
      good = 'Both ions have ' + ne + ' electrons in the same shells. ' + big.s + ' has fewer protons (' + Z[big.el].z + ' vs ' + Z[sm.el].z + '), so each electron is attracted less strongly and the electron cloud spreads out farther.';
      wrong = [big.s + ' has the larger charge, and a larger charge always makes an ion larger.', big.s + ' has more electrons than ' + sm.s + ', so its electron cloud is bigger.', big.s + ' has the greater molar mass, so it takes up more space.'];
      return { kind: 'trends', type: 'ion', ctx: ctx.id, topic: ctx.topic, ions: [a.s, b.s], answer: big.s, text: '<p>' + Q + '</p>',
        steps: [choiceStep(r, 'pick', Q, [big.s, sm.s], ['Right: ' + big.s + ' ' + big.r + ' pm, ' + sm.s + ' ' + sm.r + ' pm.', 'Not this one: ' + sm.s + ' ' + sm.r + ' pm, ' + big.s + ' ' + big.r + ' pm.'], '4.A'),
          choiceStep(r, 'why', 'Which explanation earns the point?', [good].concat(wrong), ['Earns the point: same electrons, different numbers of protons pulling on them.', 'Charge alone is not the cause; compare the protons pulling on the same number of electrons.', 'They have the same number of electrons.', 'Mass does not set size.'], '6.E')],
        solution: ['Ionic radii: ' + a.s + ' ' + a.r + ' pm, ' + b.s + ' ' + b.r + ' pm (six-coordinate).', good] };
    }
    var ion = r.pick(ions), at = Z[ion.el], cat = ion.q > 0;
    Q = 'Which is larger, ' + (/^[aeiou]/i.test(at.n) ? 'an ' : 'a ') + at.n.toLowerCase() + ' atom (' + at.s + ') or the ' + ion.s + ' ion?';
    big = cat ? at : ion;
    good = cat ? at.s + ' loses ' + (ion.q === 1 ? 'its outer electron' : 'its ' + ion.q + ' outer electrons') + ', so ' + ion.s + ' has no electrons left in shell ' + outerShell(at) + ': its outermost electrons are in a shell closer to the nucleus, attracted by the same ' + at.z + ' protons.'
      : ion.s + ' has ' + (-ion.q === 1 ? 'one more electron' : (-ion.q) + ' more electrons') + ' than ' + at.s + ' but the same ' + at.z + ' protons, so the electron-electron repulsion is greater and each electron is held less strongly: the electron cloud spreads out.';
    wrong = cat ? [ion.s + ' has a positive charge, which repels its electrons outward.', 'Losing electrons leaves fewer protons, so the nucleus pulls less.', at.s + ' and ' + ion.s + ' have the same number of protons, so they are the same size.']
      : ['Gaining an electron adds a proton, which pulls the cloud in.', ion.s + ' has a complete octet, and a complete octet is always smaller.', at.s + ' and ' + ion.s + ' have the same number of protons, so they are the same size.'];
    var bigName = cat ? at.n + ' atom (' + at.s + ')' : ion.s + ' ion', smName = cat ? ion.s + ' ion' : at.n + ' atom (' + at.s + ')';
    var vs = at.s + ' ' + at.r + ' pm (' + (at.rk === 'm' ? 'metallic' : 'covalent') + ' radius), ' + ion.s + ' ' + ion.r + ' pm.';
    return { kind: 'trends', type: 'ion', ctx: ctx.id, topic: ctx.topic, ions: [at.s, ion.s], answer: cat ? at.s : ion.s, text: '<p>' + Q + '</p>',
      steps: [choiceStep(r, 'pick', Q, [bigName, smName], ['Right: ' + vs, 'Not this one: ' + vs], '4.A'),
        choiceStep(r, 'why', 'Which explanation earns the point?', [good].concat(wrong), ['Earns the point: it says what changes (electrons, shells) and what stays the same (protons).', cat ? 'A positive ion pulls its electrons in more, not out.' : 'Gaining an electron does not change the number of protons.', cat ? 'Protons are not lost when an atom ionizes.' : 'An octet does not set size; compare protons with electrons.', 'Same protons, but a different number of electrons, so the sizes differ.'], '6.E')],
      solution: [vs, good] };
  }
  function pesPool(els){ return els.filter(function(e){ return e.pes && e.z >= 3; }); }
  function pesIdProblem(r, ctx, els){
    // Cr and Cu are Aufbau exceptions, which the CED excludes from testing.
    var Z = byZ(els), pool = pesPool(els).filter(function(e){ return (e.z <= 30 || mainGroup(e)) && e.z !== 24 && e.z !== 29; }), el = r.pick(pool);
    var cands = [el.z - 1, el.z + 1, el.z + (el.p <= 3 ? 8 : 18), el.z - (el.p <= 3 ? 8 : 18), el.z + 2, el.z - 2]
      .filter(function(z, i, a){ return Z[z] && Z[z].pes && z >= 1 && z !== 24 && z !== 29 && a.indexOf(z) === i; });
    var opts = [el].concat(shuffle(r, cands).slice(0, 3).map(function(z){ return Z[z]; }));
    var peaks = el.pes, idx = r.int(1, peaks.length - 1), pk = peaks[idx];
    var subOpts = [pk[0]].concat(shuffle(r, peaks.filter(function(x){ return x[0] !== pk[0]; }).map(function(x){ return x[0]; })).slice(0, 3));
    var total = electrons(el);
    var steps = [
      choiceStep(r, 'pick', 'Which element gives this spectrum?', opts.map(function(e){ return e.n + ' (' + e.s + ')'; }), opts.map(function(e, i){
        return i === 0 ? 'Right: the peak heights add up to ' + total + ' electrons (' + peaks.map(function(x){ return x[2]; }).join(' + ') + '), so Z = ' + total + ', ' + confHtml(el.conf) + '.'
          : 'Not this one: ' + e.s + ' has ' + e.z + ' electrons, but the peaks add up to ' + total + '.';
      }), '5.D'),
      choiceStep(r, 'sub', 'Which subshell gives the peak at ' + pk[1] + ' MJ/mol (height ' + pk[2] + ')?', subOpts, subOpts.map(function(s, i){
        return i === 0 ? 'Right: reading from the left (highest binding energy) the peaks are ' + peaks.map(function(x){ return x[0]; }).join(', ') + '.' : 'Not this one: the ' + s + ' peak is at ' + peaks.filter(function(x){ return x[0] === s; })[0][1] + ' MJ/mol.';
      }), '1.A')
    ];
    return { kind: 'trends', type: 'pes-id', ctx: ctx.id, topic: ctx.topic, el: el.z, answer: el.z, text: '<p>The photoelectron spectrum of a neutral gaseous atom is shown. Heights are proportional to the number of electrons.</p>', steps: steps,
      solution: ['Total electrons = ' + peaks.map(function(x){ return x[2]; }).join(' + ') + ' = ' + total + ', so the element is ' + el.n + ', ' + confHtml(el.conf) + '.', 'Peaks from left to right: ' + peaks.map(function(x){ return x[0] + ' (' + x[1] + ' MJ/mol, ' + x[2] + ')'; }).join(', ') + '.'] };
  }
  /* Compare one inner (core) peak of two atoms (review fix 2026-12-19, depth): the 1s, 2p or 3s peak, of neighbours or
     of atoms up to eight apart, as long as that subshell is a core subshell of both (so the "same distance, more
     protons" reasoning holds; N → O's 2p, a valence peak, is the dip and never asked here). */
  var CMP_SUBS = { '1s': { n: 1, inner: 0 }, '2p': { n: 2, inner: 2 }, '3s': { n: 3, inner: 10 } };
  function cmpPool(els, sub){ return pesPool(els).filter(function(e){ return e.z < 36 && mainGroup(e) && e.g !== 18 && outerShell(e) > CMP_SUBS[sub].n && e.pes.some(function(x){ return x[0] === sub; }); }); }
  function peakOf(e, sub){ return e.pes.filter(function(x){ return x[0] === sub; })[0][1]; }
  function pesCmpProblem(r, ctx, els){
    var sub = r.pick(Object.keys(CMP_SUBS)), S0 = CMP_SUBS[sub], pool = cmpPool(els, sub), a = r.pick(pool);
    var ups = pool.filter(function(e){ return e.z > a.z && e.z - a.z <= 8; });
    if(!ups.length) return pesCmpProblem(r, ctx, els);
    var b = r.pick(ups), ab = r() < 0.5 ? [a, b] : [b, a], dz = b.z - a.z, Ea = peakOf(a, sub), Eb = peakOf(b, sub);
    var Q = 'Compare the ' + sub + ' peaks of ' + ab[0].n + ' (' + ab[0].s + ') and ' + ab[1].n + ' (' + ab[1].s + '). Which atom’s ' + sub + ' electrons have the higher binding energy?';
    var more = dz === 1 ? 'one more proton' : dz + ' more protons';
    var good = 'The ' + sub + ' electrons are inner (core) electrons in both atoms, in shell ' + S0.n + (S0.inner ? ', shielded by the same ' + S0.inner + ' electrons closer in' : ' with no electrons between them and the nucleus') + ', so they are at about the same distance. ' + b.s + ' has ' + more + ' (' + b.z + ' vs ' + a.z + '), so by Coulomb’s law it attracts them more strongly and its ' + sub + ' peak is at a higher binding energy (' + Eb + ' vs ' + Ea + ' MJ/mol).';
    var steps = [
      choiceStep(r, 'pick', Q, [b.n + ' (' + b.s + ')', a.n + ' (' + a.s + ')'], ['Right: ' + b.s + ' ' + sub + ' at ' + Eb + ' MJ/mol, ' + a.s + ' at ' + Ea + '.', 'Not this one: ' + a.s + ' ' + sub + ' at ' + Ea + ' MJ/mol, ' + b.s + ' at ' + Eb + '.'], '5.D'),
      choiceStep(r, 'why', 'Which explanation earns the point?', [good,
        b.s + ' has more electrons, and the extra electrons repel the ' + sub + ' electrons, so they are harder to remove.',
        b.s + (outerShell(b) > outerShell(a) ? ' has more shells than ' + a.s + ', so its ' + sub + ' electrons are better shielded.' : ' has more outer electrons than ' + a.s + ', and they shield its ' + sub + ' electrons.'),
        b.s + '’s ' + sub + ' peak is taller, so its ' + sub + ' electrons are held more tightly.'], [
        'Earns the point: same distance and shielding, more protons, both atoms named.',
        'Repulsion from added electrons would make electrons easier to remove, not harder; the cause is the extra protons.',
        'Electrons farther out barely shield an inner electron; the shielding of the ' + sub + ' electrons is the same in both atoms.',
        'Height counts electrons (' + (sub === '2p' ? 6 : 2) + ' for every ' + sub + ' peak); position shows the energy.'], '6.E')
    ];
    return { kind: 'trends', type: 'pes-cmp', sub: sub, ctx: ctx.id, topic: ctx.topic, pair: [ab[0].z, ab[1].z], answer: b.z, text: '<p>' + Q + '</p>', steps: steps, solution: [good] };
  }
  function generate(r, ctx, els, ions){
    if(ctx.kind === 'ie-dip') return dipProblem(r, ctx, els);
    if(ctx.kind === 'ion') return ionProblem(r, ctx, els, ions);
    if(ctx.kind === 'pes-id') return pesIdProblem(r, ctx, els);
    if(ctx.kind === 'pes-cmp') return pesCmpProblem(r, ctx, els);
    return trendProblem(r, ctx, els);
  }
  M.trends = { PROP: PROP, parseConf: parseConf, confHtml: confHtml, electrons: electrons, outerShell: outerShell, coreCount: coreCount, valence: valence,
    zeffRough: zeffRough, mainGroup: mainGroup, value: value, ruleSays: ruleSays, relation: relation, pull: pull, why: why,
    pesSvg: pesSvg, shellSvg: shellSvg, pairPool: pairPool, DIPS: DIPS, generate: generate,
    ionConf: ionConf, drawnValue: drawnValue, valText: valText, exploreCause: exploreCause, specCompare: specCompare };
})();


/* ===================================================================
   Equilibrium and kinetics at the particle level (Units 5 and 7):
   ApChemMath.eqk. Pure; reactions come from the tool's data file
   (chem/data/tools/equilibrium-kinetics.json, sources in "sources").

     Kp(rx, T), Kc(rx, T)    van 't Hoff from (Kp, Tref, ΔH°), Kc = Kp/(RT)^Δn
     rates(rx, c, T, cat)    { kf, kr, f, r }: f = kf Π[reactant]^n, r = kr Π[product]^n,
                             kf = kfRef e^(−Ea/R (1/T − 1/Tref)) (catalyst lowers Ea
                             by catDrop kJ/mol), kr = kf / Kc, so f = r exactly at Q = K
     step(rx, c, T, cat, dt) one integration step (semi-implicit, extent-limited)
     equilibrium(rx, c, T)   the exact concentrations where Q = Kc
     mb(E, T), mbAbove(Ea, T) Maxwell-Boltzmann energy distribution (per mol)
     shift(rx, stress, c, T) what a stress does: { Qafter, K, dir }
     generate(rng, ctx, rx)  seeded predict-then-run problems
   =================================================================== */
(function(){
  'use strict';
  var M = window.ApChemMath, R = 8.314, RL = 0.08206;
  function dn(rx){ return rx.species.reduce(function(n, s){ return n + s.nu; }, 0); }
  function Kp(rx, T){ return rx.Kp * Math.exp(-rx.dH * 1000 / R * (1 / T - 1 / rx.Tref)); }
  function Kc(rx, T){ return Kp(rx, T) / Math.pow(RL * T, dn(rx)); }
  function Qc(rx, c){ return M.Q(rx.species, c); }
  function Ea(rx, cat){ return rx.Ea - (cat ? rx.catDrop : 0); }
  /* Arrhenius with the same A: kf(T) = kfRef e^(−Ea/R (1/T − 1/Tref)); a
     catalyst lowers Ea by catDrop, multiplying kf by e^(catDrop/RT). */
  function kf(rx, T, cat){ return rx.kfRef * Math.exp(-rx.Ea * 1000 / R * (1 / T - 1 / rx.Tref)) * (cat ? Math.exp(rx.catDrop * 1000 / (R * T)) : 1); }
  function rates(rx, c, T, cat){
    var a = kf(rx, T, cat), b = a / Kc(rx, T), f = a, r = b;
    rx.species.forEach(function(s, i){ if(s.nu < 0) f *= Math.pow(Math.max(0, c[i]), -s.nu); else r *= Math.pow(Math.max(0, c[i]), s.nu); });
    return { kf: a, kr: b, f: f, r: r };
  }
  /* The exact equilibrium from c: the extent where Q = Kc (shared bisection). */
  function equilibrium(rx, c, T){ var x = M.solveExtent(rx.species, c, Kc(rx, T)); return M.at(rx.species, c, x); }
  /* One step: the net rate times dt, never past equilibrium (the extent is
     clamped between now and the exact equilibrium extent), so the run
     approaches Q = K smoothly from either side and never overshoots. */
  function step(rx, c, T, cat, dt){
    var r = rates(rx, c, T, cat), net = (r.f - r.r) * dt;
    var xe = M.solveExtent(rx.species, c, Kc(rx, T));
    var x = net > 0 ? Math.min(net, xe) : Math.max(net, xe);
    if(Math.abs(xe) < 1e-15) x = 0;
    return { c: M.at(rx.species, c, x), f: r.f, r: r.r };
  }
  /* Maxwell-Boltzmann distribution of kinetic energy, per kJ/mol: E and Ea in
     kJ/mol. mbAbove: the fraction with E ≥ Ea. */
  function mb(E, T){ var rt = R * T / 1000; return 2 * Math.sqrt(E / Math.PI) * Math.pow(rt, -1.5) * Math.exp(-E / rt); }
  function erfc(x){ var t = 1 / (1 + 0.5 * Math.abs(x)), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; }
  function mbAbove(EaKJ, T){ var x = EaKJ * 1000 / (R * T); return erfc(Math.sqrt(x)) + 2 * Math.sqrt(x / Math.PI) * Math.exp(-x); }
  /* A stress applied to a mixture at equilibrium (c, T). Returns the state
     just after it, the new K, and the direction the mixture shifts. */
  function apply(rx, stress, c, T, V){
    var sp = rx.species, c2 = c.slice(), T2 = T, f = 1;
    var pick = function(sign){ for(var i = 0; i < sp.length; i++) if(sign * sp[i].nu > 0) return i; return 0; };
    if(stress === 'heat') T2 = T + 30;
    else if(stress === 'cool') T2 = T - 30;
    else if(stress === 'addR'){ var i = pick(-1); c2[i] += Math.max(c[i], 0.05) * 0.6; }
    else if(stress === 'removeR'){ var j = pick(-1); c2[j] *= 0.4; }
    else if(stress === 'addP'){ var k = pick(1); c2[k] += Math.max(c[k], 0.05) * 0.6; }
    else if(stress === 'removeP'){ var l = pick(1); c2[l] *= 0.4; }
    else if(stress === 'compress'){ f = 2; c2 = c.map(function(x){ return x * f; }); }
    else if(stress === 'expand'){ f = 0.5; c2 = c.map(function(x){ return x * f; }); }
    var K2 = Kc(rx, T2), q = Qc(rx, c2), r = K2 / q;
    var dir = stress === 'catalyst' || Math.abs(Math.log(r)) < 1e-9 ? 'none' : r > 1 ? 'f' : 'r';
    return { c: c2, T: T2, V: V ? V / f : null, K: K2, Q: q, dir: dir };
  }
  var STRESS = {
    heat: 'The vessel is heated by 30 K', cool: 'The vessel is cooled by 30 K',
    addR: 'More of a reactant is injected', removeR: 'Some of a reactant is removed',
    addP: 'More of a product is injected', removeP: 'Some of a product is removed',
    compress: 'The volume is halved (the gases are compressed)', expand: 'The volume is doubled',
    catalyst: 'A catalyst is added'
  };

  /* ---------------------------------------------------------------- Test yourself (tools v2)
     docs/tools-v2-chem-equilibrium-kinetics-brief.md. Three kinds of problem, each generated so it does not run out:
       shift    a stress on a mixture at equilibrium: what changes (Q or K), Q right after (when Q changes), the
                direction, and the forward and reverse rates right after. Contexts name a reaction of the data file;
                the two Explore reactions (n2o4, hi) are at a named temperature with the model's K, the others at
                "a constant temperature" with K = Q of the concentrations shown (so no K is claimed for a temperature).
       energy   a reaction energy diagram drawn to scale: Ea forward, ΔH, Ea reverse and the catalyzed path; or a
                two-step mechanism with its rate-determining step (CED 5.6, 5.10, 5.11).
       collide  Maxwell-Boltzmann histograms of N molecules (whole counts): how many have at least Ea at two
                temperatures, or with Ea lowered by a catalyst, the ratio and why (CED 5.5; no Arrhenius equation).
     Every problem is { kind, type, ctx, topic, text, steps, solution, fig }: fig is what the page draws. */
  var RATE_OPTS = ['Both rates increase', 'Both rates decrease', 'Only the forward rate increases at first', 'Only the reverse rate increases at first',
    'Only the forward rate decreases at first', 'Only the reverse rate decreases at first', 'Neither rate changes'];
  var QK_OPTS = ['K changes; Q has not changed yet', 'Q changes; K stays the same', 'Neither Q nor K changes'];
  var DIR_OPTS = ['Forward, toward products', 'In reverse, toward reactants', 'No shift'];
  function gasOf(s){ return s.phase !== 's' && s.phase !== 'l'; }
  function dnGas(sp){ return sp.reduce(function(n, s){ return n + (gasOf(s) ? s.nu : 0); }, 0); }
  function sideGas(sp, sign){ return sp.some(function(s){ return gasOf(s) && sign * s.nu > 0; }); }
  function spName(s){ return s.html + (s.phase ? '(' + s.phase + ')' : ''); }
  function dHtext(dH){ return (dH > 0 ? '+' : '−') + String(Math.abs(dH)) + ' kJ/mol'; }
  function signed(n){ return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); }
  function factorWord(f){ return f === 2 ? 'halved' : f === 3 ? 'reduced to one third' : f === 1.5 ? 'reduced to two thirds of what it was' : f === 0.5 ? 'doubled' : f === 1 / 3 ? 'tripled' : f === 2 / 3 ? 'increased to 1.5 times what it was' : 'changed'; }
  /* The extent where Q = K (bisection on ln Q), with a finite bound where a side holds only solids. */
  function extentTo(sp, c, K){
    var lo = -1e3, hi = 1e3, lk = Math.log(K);
    sp.forEach(function(s, i){ if(!gasOf(s)) return; if(s.nu < 0) hi = Math.min(hi, c[i] / -s.nu); else lo = Math.max(lo, -c[i] / s.nu); });
    for(var k = 0; k < 200; k++){
      var mid = (lo + hi) / 2, lq = 0, bad = 0;
      sp.forEach(function(s, i){ if(!gasOf(s)) return; var v = c[i] + s.nu * mid; if(v <= 0) bad += s.nu < 0 ? 1 : -1; else lq += s.nu * Math.log(v); });
      if(bad > 0 || (bad === 0 && lq > lk)) hi = mid; else lo = mid;
    }
    return (lo + hi) / 2;
  }
  function genShift(r, ctx, rx){
    var sp = rx.species, named = !!ctx.namedT, g = dnGas(sp), gi = [], K, T = null, c0;
    sp.forEach(function(s, i){ if(gasOf(s)) gi.push(i); });
    if(named){
      var Ts = []; for(var t = ctx.T[0]; t <= ctx.T[1] + 1e-9; t += ctx.T[2]) Ts.push(t);
      T = r.pick(Ts);
      var s0 = 0.6 + 1.2 * r(), start = rx.start.map(function(c){ return c * s0; });
      c0 = equilibrium(rx, start, T).map(function(c, i){ return gasOf(sp[i]) ? M.sig(c, 3) : 0; });
      K = Kc(rx, T);
    } else {
      c0 = sp.map(function(s, i){ var lo = (ctx.c[i] || ctx.c[0])[0], hi = (ctx.c[i] || ctx.c[0])[1]; return gasOf(s) ? M.sig(lo + r() * (hi - lo), 3) : 0; });
      K = M.Q(sp, c0);
    }
    if(c0.some(function(c, i){ return gasOf(sp[i]) && !(c > 0); })) return null;
    var q0 = M.Q(sp, c0);
    if(named && Math.abs(q0 / K - 1) > 0.008) return null;   // the three-figure mixture reads within 0.8% of K
    // K at the named temperature is stated as Q of the printed mixture (review 2026-12-22, must fix 4), so every Q a
    // student works from the printed numbers agrees with it; a new temperature's K stays the model's (van 't Hoff).
    if(named) K = q0;
    var stress = r.pick(ctx.stresses), c2 = c0.slice(), dT = 0, f = 1, who = -1, solid = -1, sentence = '';
    // heat or cool alone, or with a volume change for Δn = 0 reactions (heatCompress, coolExpand: K moves, Q does not)
    var combo = stress === 'heatCompress' || stress === 'coolExpand', hot = stress === 'heat' || stress === 'heatCompress', isT = hot || stress === 'cool' || stress === 'coolExpand';
    if(combo && g !== 0) return null;
    var reacG = gi.filter(function(i){ return sp[i].nu < 0; }), prodG = gi.filter(function(i){ return sp[i].nu > 0; });
    var nm = function(i){ return sp[i].html; }, br = function(i){ return '[' + sp[i].html + ']'; };
    if(isT){
      dT = r.pick(named ? [10, 15, 20, 25, 30] : [10, 15, 20, 25, 30, 40, 50]);
      if(combo){ f = hot ? r.pick([2, 3, 1.5]) : r.pick([0.5, 1 / 3]); c2 = c0.map(function(c, i){ return gasOf(sp[i]) ? c * f : 0; }); }
      sentence = 'The vessel is ' + (hot ? 'heated' : 'cooled') + (named ? ' from ' + T + ' K to ' + (T + (hot ? dT : -dT)) + ' K' : ' by ' + dT + ' K') + (combo ? ', and its volume is ' + factorWord(f) + '.' : ' at constant volume.');
    } else if(/^(add|remove)[RP]$/.test(stress)){
      var pool = /R$/.test(stress) ? reacG : prodG;
      if(!pool.length) return null;
      who = r.pick(pool);
      var add = /^add/.test(stress);
      c2[who] = M.sig(c0[who] * (add ? 1.4 + 0.9 * r() : 0.3 + 0.4 * r()), 3);
      if(c2[who] === c0[who]) return null;
      sentence = (add ? 'More ' + nm(who) + ' is injected' : 'Some ' + nm(who) + ' is removed') + ' at constant volume and temperature: ' + br(who) + ' ' + (add ? 'rises' : 'falls') + ' at once from ' + M.fmt(c0[who], 3) + ' M to ' + M.fmt(c2[who], 3) + ' M.';
    } else if(stress === 'compress' || stress === 'expand'){
      f = stress === 'compress' ? r.pick([2, 3, 1.5]) : r.pick([0.5, 1 / 3]);
      c2 = c0.map(function(c, i){ return gasOf(sp[i]) ? c * f : 0; });
      sentence = 'At constant temperature, the volume of the vessel is ' + factorWord(f) + '.';
    } else if(stress === 'inertP'){
      f = r.pick([0.5, 1 / 3, 2 / 3]);
      c2 = c0.map(function(c, i){ return gasOf(sp[i]) ? c * f : 0; });
      sentence = 'Argon, which does not react, is added at constant total pressure and temperature, so the vessel expands: its volume is ' + factorWord(f) + '.';
    } else if(stress === 'inert'){
      sentence = 'Argon, which does not react, is added at constant volume and temperature.';
    } else if(stress === 'catalyst'){
      sentence = 'A catalyst for this reaction is added at constant temperature.';
    } else if(stress === 'addSolid' || stress === 'removeSolid'){
      var sol = []; sp.forEach(function(s, i){ if(!gasOf(s)) sol.push(i); });
      solid = r.pick(sol);
      sentence = stress === 'addSolid' ? 'More ' + spName(sp[solid]) + ' is added at constant temperature.' : 'Some ' + spName(sp[solid]) + ' is removed at constant temperature (some of it remains).';
    }
    var K2 = K;
    if(named && dT) K2 = Kc(rx, T + (hot ? dT : -dT));
    var volCh = stress === 'compress' || stress === 'expand' || stress === 'inertP';
    var q2 = M.Q(sp, c2), qChanges = /^(add|remove)[RP]$/.test(stress) || (volCh && g !== 0);
    var what = dT ? 0 : qChanges ? 1 : 2, endo = rx.dH > 0;
    var dir = dT ? (hot === endo ? 'f' : 'r') : qChanges ? (q2 < q0 ? 'f' : 'r') : 'none';
    var dirIdx = dir === 'f' ? 0 : dir === 'r' ? 1 : 2;
    var Kname = 'K<sub>c</sub>', Ks = M.fmt(K, 3), q2s = M.fmt(q2, 3);
    var fstr = f === 0.5 ? '½' : f === 1 / 3 ? '⅓' : String(f);
    var fpow = function(){ return fstr + (g === 1 ? '' : '<sup>' + signed(g) + '</sup>') + (g === 1 ? '' : ' = ' + M.fmt(Math.pow(f, g), 3)); };
    var reason;
    if(dT){
      reason = 'The forward reaction is ' + (endo ? 'endothermic' : 'exothermic') + ' (ΔH° = ' + dHtext(rx.dH) + '), so ' + (hot ? 'heating' : 'cooling') + ' ' + (hot === endo ? 'raises K' : 'lowers K') +
        (named ? ' (from ' + Ks + ' to ' + M.fmt(K2, 3) + ')' : '') + '.' + (combo ? ' The volume change multiplies every concentration by ' + fstr + ', but both sides have the same number of moles of gas (Δn = 0), so Q is unchanged.' : '') + ' Q has not changed, so Q ' + (dir === 'f' ? '<' : '>') + ' K and the net reaction runs ' + (dir === 'f' ? 'forward, toward products' : 'in reverse, toward reactants') + ', until Q = K.';
    } else if(/^(add|remove)[RP]$/.test(stress)){
      reason = (/^add/.test(stress) ? 'Raising ' : 'Lowering ') + br(who) + ' makes Q = ' + q2s + (dir === 'f' ? ' less than ' : ' greater than ') + 'K = ' + Ks + ', so the net reaction runs ' + (dir === 'f' ? 'forward, toward products' : 'in reverse, toward reactants') + ' until Q = K.';
    } else if(volCh){
      reason = (stress === 'inertP' ? 'At constant total pressure the argon makes the vessel bigger, so the reacting gases are diluted. ' : '') + (g === 0 ? 'Both sides have the same number of moles of gas (Δn = 0), so ' + (f > 1 ? 'multiplying' : 'dividing') + ' every concentration by the same factor leaves Q equal to K: no shift.'
        : 'Every gas concentration is multiplied by ' + fstr + ' and Δn(gas) = ' + signed(g) + ', so Q is multiplied by ' + fpow() + ': Q = ' + q2s + (dir === 'f' ? ' < ' : ' > ') + 'K = ' + Ks + '. The net reaction runs ' + (dir === 'f' ? 'forward' : 'in reverse') + ', toward the side with ' + (f > 1 ? 'fewer' : 'more') + ' moles of gas (' + (dir === 'f' ? 'products' : 'reactants') + ').');
    } else if(stress === 'inert'){
      reason = 'Argon at constant volume changes no concentration in the K expression, so Q stays equal to K: no shift.';
    } else if(stress === 'catalyst'){
      reason = 'A catalyst speeds the forward and reverse reactions by the same factor; it changes neither Q nor K, so there is no shift (equilibrium is only reached sooner).';
    } else {
      reason = 'A pure solid is left out of Q and K (its concentration does not change), so ' + (stress === 'addSolid' ? 'adding' : 'removing some') + ' ' + spName(sp[solid]) + ' leaves Q equal to K: no shift, as long as some of each solid remains.';
    }
    var steps = [];
    steps.push({ key: 'qk', kind: 'choice', label: 'Right after the change, what is different?', practice: '6.D', fixed: true, options: QK_OPTS.slice(), correct: what,
      why: [what === 0 ? 'Right: only a temperature change changes K.' + (combo ? ' The volume change moves every concentration, but with Δn = 0 the factor cancels in Q.' : '') : 'Not this: only a temperature change changes K, and the temperature did not change.',
        what === 1 ? 'Right: the change moved a concentration in the K expression, so Q changed; K depends only on temperature.' : what === 0 ? (combo ? 'Not this: the concentrations change, but with Δn = 0 the volume factor cancels in Q, so Q is the same right after; the temperature changed, so K changes.' : 'Not this: heating or cooling at constant volume does not change the concentrations, so Q is the same right after; K changes.') : 'Not this: ' + (stress === 'catalyst' ? 'a catalyst changes no concentration.' : stress === 'inert' ? 'argon at constant volume changes no concentration in Q.' : /Solid$/.test(stress) ? 'a pure solid is not in Q.' : stress === 'inertP' ? 'the argon dilutes every gas by the same factor, and with Δn = 0 the factor cancels in Q.' : 'with Δn = 0 the factor cancels in Q.'),
        what === 2 ? 'Right: ' + (stress === 'catalyst' ? 'a catalyst changes neither Q nor K.' : stress === 'inert' ? 'argon at constant volume changes no concentration in Q, and the temperature is the same.' : /Solid$/.test(stress) ? 'a pure solid is not in Q or K, and the temperature is the same.' : stress === 'inertP' ? 'the argon dilutes every gas by the same factor; with Δn = 0 the factor cancels in Q, and the temperature is the same.' : 'with Δn = 0 the volume factor cancels in Q, and the temperature is the same.') : 'Not this: ' + (what === 0 ? 'the temperature changed, so K changed.' : 'a concentration in the K expression changed, so Q changed.')] });
    // named temperature, heated or cooled: the new K is given, and Q ÷ K says how far and which way (review 2026-12-22)
    var ratioStep = named && dT ? { key: 'ratio', kind: 'num', label: 'At ' + (T + (hot ? dT : -dT)) + ' K, ' + Kname + ' = ' + M.fmt(K2, 3) + '. Calculate Q ÷ K right after the change.', hint: 'Q right after is the Q of the mixture right after the change; K is the new value.',
      cell: M.cell(q2 / K2, 0.02, [{ value: K2 / q2, why: 'That is K ÷ Q, upside down.' }, { value: 1, why: 'Q no longer equals K: K moved with the temperature and Q did not.' }, { value: q2 / K, why: 'Use K at the new temperature, not the old one.' }]), unit: '', practice: '5.F' } : null;
    if(what === 1 || f !== 1){
      var qm = [{ value: q0, why: 'That is Q before the change (equal to K). Use the concentrations right after the change.' }, { value: 1 / q2, why: 'That is the expression upside down: products over reactants.' },
        { value: M.Qflat(sp, c2), why: 'Raise each concentration to its coefficient in the balanced equation.' }];
      if(who > -1){ var cw = c0.slice(); cw[who] = Math.abs(c2[who] - c0[who]); qm.push({ value: M.Q(sp, cw), why: 'Use the new total ' + br(who) + ' (' + M.fmt(c2[who], 3) + ' M), not the change.' }); }
      if(f !== 1){ gi.forEach(function(i){ var cw2 = c0.slice(); cw2[i] = c0[i] * f; qm.push({ value: M.Q(sp, cw2), why: 'Changing the volume changes every gas concentration by the same factor, not only ' + br(i) + '.' }); });
        qm.push({ value: M.Q(sp, c0.map(function(c, i){ return gasOf(sp[i]) ? c / f : 0; })), why: 'A smaller volume raises each concentration; a larger one lowers it. The factor goes the other way.' }); }
      steps.push({ key: 'qnew', kind: 'num', label: 'Calculate Q right after the change', hint: 'Q = ' + M.exprHtml(sp, false) + ', with the concentrations right after the change' + (f !== 1 ? ' (each gas concentration × ' + fstr + ')' : '') + '.', cell: M.cell(q2, 0.02, qm), unit: '', practice: '5.F' });
    }
    if(ratioStep) steps.push(ratioStep);
    steps.push({ key: 'dir', kind: 'choice', label: 'Which way does the mixture shift to reach equilibrium again?', practice: '6.D', fixed: true, options: DIR_OPTS.slice(), correct: dirIdx,
      why: [dirIdx === 0 ? 'Right. ' + reason : 'Not forward. ' + reason, dirIdx === 1 ? 'Right. ' + reason : 'Not in reverse. ' + reason, dirIdx === 2 ? 'Right. ' + reason : 'It does shift. ' + reason] });
    var rateKey = null, rateWhy = '';
    if(!/Solid$/.test(stress)){
      var fwdG = sideGas(sp, -1), revG = sideGas(sp, 1);
      if(stress === 'heatCompress'){ rateKey = 0; rateWhy = 'Heating raises the share of collisions with at least the activation energy, and the smaller volume makes collisions more frequent, so both rates increase.'; }
      else if(stress === 'coolExpand'){ rateKey = 1; rateWhy = 'Cooling lowers the share of collisions with at least the activation energy, and the larger volume makes collisions less frequent, so both rates decrease.'; }
      else if(stress === 'heat'){ rateKey = 0; rateWhy = 'Heating raises the share of collisions with at least the activation energy in both directions, so both rates increase (the ' + (endo ? 'forward, endothermic' : 'reverse, endothermic') + ' direction more).'; }
      else if(stress === 'cool'){ rateKey = 1; rateWhy = 'Cooling lowers the share of collisions with at least the activation energy in both directions, so both rates decrease.'; }
      else if(stress === 'catalyst'){ rateKey = 0; rateWhy = 'The catalyst gives a path with a lower activation energy for both directions, so both rates increase by the same factor.'; }
      else if(stress === 'inert'){ rateKey = 6; rateWhy = 'At constant volume argon changes no concentration of a reacting gas, so neither rate changes.'; }
      else if(stress === 'compress'){ rateKey = fwdG && revG ? 0 : fwdG ? 2 : 3; rateWhy = 'Every gas concentration rises, so collisions are more frequent in each direction whose reactants include a gas' + (fwdG && revG ? ': both rates increase.' : fwdG ? '; the reverse reaction starts from solids only, so only the forward rate increases.' : '; the forward reaction starts from a solid only, so only the reverse rate increases.'); }
      else if(stress === 'expand' || stress === 'inertP'){ rateKey = fwdG && revG ? 1 : fwdG ? 4 : 5; rateWhy = (stress === 'inertP' ? 'At constant pressure the argon makes the vessel bigger: e' : 'E') + 'very reacting gas concentration falls, so collisions are less frequent in each direction whose reactants include a gas' + (fwdG && revG ? ': both rates decrease.' : fwdG ? '; the reverse reaction starts from solids only, so only the forward rate decreases.' : '; the forward reaction starts from a solid only, so only the reverse rate decreases.'); }
      else if(stress === 'addR'){ rateKey = 2; rateWhy = 'More ' + nm(who) + ' collides more often, so the forward rate rises at once; the products have not changed yet, so the reverse rate has not.'; }
      else if(stress === 'removeR'){ rateKey = 4; rateWhy = 'Less ' + nm(who) + ' means fewer forward collisions, so the forward rate drops at once; the reverse rate has not changed yet.'; }
      else if(stress === 'addP'){ rateKey = 3; rateWhy = 'More ' + nm(who) + ' collides more often, so the reverse rate rises at once; the reactants have not changed yet, so the forward rate has not.'; }
      else if(stress === 'removeP'){ rateKey = 5; rateWhy = 'Less ' + nm(who) + ' means fewer reverse collisions, so the reverse rate drops at once; the forward rate has not changed yet.'; }
      var prefer = { 0: [0, 1, 2, 3], 1: [1, 0, 4, 5], 2: [2, 0, 3, 4], 3: [3, 0, 2, 5], 4: [4, 1, 5, 2], 5: [5, 1, 4, 3], 6: [6, 0, 1, 2] }[rateKey];
      if(stress === 'catalyst') prefer = [0, 2, 6, 3];
      if(stress === 'inert') prefer = [6, 0, 1, 3];
      var pool2 = prefer.slice().sort(function(a, b){ return a - b; });
      steps.push({ key: 'rate', kind: 'choice', label: 'Right after the change, what happens to the forward and reverse rates?', practice: '4.A', fixed: true,
        options: pool2.map(function(i){ return RATE_OPTS[i]; }), correct: pool2.indexOf(rateKey),
        why: pool2.map(function(i){ return (i === rateKey ? 'Right. ' : 'Not this. ') + rateWhy; }) });
    }
    var eq = M.eqHtml(sp.map(function(s){ return { html: s.html, nu: s.nu, phase: s.phase || 'g' }; }));
    var amounts = gi.map(function(i){ return br(i) + ' = ' + M.fmt(c0[i], 3) + ' M'; });
    var solids = sp.filter(function(s){ return !gasOf(s); }).map(function(s){ return s.html; });
    var text = '<p class="bt-eq">' + eq + ' &nbsp; ΔH°&nbsp;=&nbsp;' + dHtext(rx.dH).replace(' ', '&nbsp;') + '</p><p>' + (solids.length ? 'Solid ' + M.list(solids) + ' and gaseous ' : 'A mixture of ') + M.list(gi.map(nm)) + (solids.length ? ' are' : ' is') + ' at equilibrium in a sealed vessel ' + (named ? 'at ' + T + ' K' : 'at a constant temperature') + ': ' + M.list(amounts) + ' (' + Kname + ' = ' + Ks + '). ' + sentence + '</p>';
    var newEq = null;
    if(what !== 0 || named){
      var Kt = what === 0 ? K2 : K;
      newEq = what === 2 ? c2.slice() : M.at(sp, c2, extentTo(sp, c2, Kt)).map(function(c, i){ return gasOf(sp[i]) ? c : 0; });
    }
    var sol = ['Before: Q = ' + Kname + ' = ' + Ks + (named ? ' at ' + T + ' K' : '') + '.'];
    if(what === 0) sol.push('Right after: Q is still ' + M.fmt(q2, 3) + '; K ' + (hot === endo ? 'rises' : 'falls') + (named ? ' to ' + M.fmt(K2, 3) + ' at ' + (T + (hot ? dT : -dT)) + ' K, so Q ÷ K = ' + M.fmt(q2 / K2, 3) : '') + '.');
    else if(what === 1) sol.push('Right after: Q = ' + M.exprHtml(sp, false) + ' = ' + q2s + '; K is still ' + Ks + '.');
    else sol.push(f !== 1 ? 'Right after: Q = ' + M.exprHtml(sp, false) + ' = ' + q2s + ' (Δn = 0, the volume factor cancels); K is still ' + Ks + '.' : 'Right after: Q and K are both still ' + Ks + '.');
    sol.push(reason);
    if(rateWhy) sol.push(rateWhy);
    return { kind: 'eqk', type: 'shift', ctx: ctx.id, topic: ctx.topic, reaction: rx.id, stress: stress, T: T, dT: dT, f: f, who: who, solid: solid,
      c0: c0, K: K, after: { c: c2, Q: q2, K: K2, T: named && dT ? T + (hot ? dT : -dT) : T, dir: dir }, dir: dir, what: what, newEq: newEq,
      text: text, steps: steps, solution: sol,
      fig: { kind: 'shift', species: sp.map(function(s){ return { html: s.html, nu: s.nu, phase: s.phase || 'g', draw: s.draw || null }; }), c0: c0, c2: c2, newEq: newEq, K: K, K2: K2, q2: q2, dir: dir, what: what } };
  }

  /* energy: a reaction energy diagram drawn to scale (kJ/mol, multiples of 5) */
  var CAT_OPTS = ['It lowers the activation energy of the forward and the reverse reaction by the same amount; ΔH and K do not change.',
    'It lowers the activation energy of the forward reaction only, so the equilibrium shifts toward products.',
    'It makes ΔH more negative, so more product forms at equilibrium.',
    'It gives the reactant molecules more kinetic energy, so more of them reach the same activation energy.'];
  var CAT_WHY = ['Right: a catalyst opens a path with a lower peak, and the same lower peak serves both directions; the reactant and product energies, and so ΔH and K, stay the same.',
    'Not this: the same lower peak serves both directions, so both activation energies fall by the same amount and the equilibrium does not move.',
    'Not this: the reactants and products sit at the same energies with or without the catalyst, so ΔH is unchanged.',
    'Not this: a catalyst does not heat the molecules; it lowers the barrier, so more of the molecules already present have enough energy.'];
  function genEnergy(r, ctx){
    var five = function(a, b){ return 5 * r.int(a, b); };
    if(ctx.steps === 2){
      var R0 = five(4, 24), I0 = R0 + five(-6, 10), P0 = R0 + five(-20, 16);
      if(I0 < 5 || P0 < 5) return null;
      var first = r() < 0.5;   // which step is rate-determining
      var eaBig = five(14, 30), eaSmall = five(4, Math.floor(eaBig / 5) - 4);
      var ea1 = first ? eaBig : eaSmall, ea2 = first ? eaSmall : eaBig, T1 = R0 + ea1, T2 = I0 + ea2;
      // The larger Ea is also the higher peak (both readings agree), and each peak clears both of its neighbours.
      if(first ? !(T1 > T2 + 10) : !(T2 > T1 + 10)) return null;
      if(T1 < Math.max(R0, I0) + 15 || T2 < Math.max(I0, P0) + 15) return null;
      var dH2 = P0 - R0, labels = ['A + B', 'I', 'C'];
      var steps2 = [
        { key: 'ea1', kind: 'num', label: 'Activation energy of step 1', hint: 'From the reactants up to the first peak.', unit: 'kJ/mol', practice: '5.F',
          cell: M.cell(ea1, 0, [{ value: T1, why: 'That is the energy of the first peak. Subtract the energy of the reactants.' }, { value: T1 - I0, why: 'That is the barrier from the intermediate back over the first peak. Step 1 starts at the reactants.' }], 0.5) },
        { key: 'ea2', kind: 'num', label: 'Activation energy of step 2', hint: 'From the intermediate up to the second peak.', unit: 'kJ/mol', practice: '5.F',
          cell: M.cell(ea2, 0, [{ value: T2 - R0, why: 'Step 2 starts at the intermediate, not at the reactants.' }, { value: T2, why: 'That is the energy of the second peak. Subtract the energy of the intermediate.' }, { value: T2 - P0, why: 'That is the barrier back from the products. Step 2 starts at the intermediate.' }], 0.5) },
        { key: 'rds', kind: 'choice', label: 'Which step is the rate-determining (slowest) step?', practice: '6.D', fixed: true, options: ['Step 1', 'Step 2'], correct: first ? 0 : 1,
          why: [first ? 'Right: step 1 has the larger activation energy (' + ea1 + ' against ' + ea2 + ' kJ/mol), so fewer collisions have enough energy for it: it is the slowest step.' : 'Not step 1: its activation energy (' + ea1 + ' kJ/mol) is smaller than step 2\'s (' + ea2 + ' kJ/mol).',
            first ? 'Not step 2: its activation energy (' + ea2 + ' kJ/mol) is smaller than step 1\'s (' + ea1 + ' kJ/mol).' : 'Right: step 2 has the larger activation energy (' + ea2 + ' against ' + ea1 + ' kJ/mol), so fewer collisions have enough energy for it: it is the slowest step.'] },
        { key: 'dH', kind: 'num', label: 'ΔH of the overall reaction', hint: 'Energy of the products minus energy of the reactants (negative if the products are lower).', unit: 'kJ/mol', practice: '5.F',
          cell: M.cell(dH2, 0, [{ value: -dH2, why: 'Wrong sign: ΔH = products − reactants, ' + (dH2 < 0 ? 'negative because the products are lower (exothermic).' : 'positive because the products are higher (endothermic).') }, { value: I0 - R0, why: 'That is the change to the intermediate. The overall ΔH ends at the products.' }], 0.5) }
      ];
      return { kind: 'eqk', type: 'energy', ctx: ctx.id, topic: ctx.topic, text: '<p>The reaction A + B → C happens in two steps through the intermediate I. The diagram shows its energy (kJ/mol) as the reaction proceeds.</p>',
        steps: steps2, fig: { kind: 'energy2', R: R0, I: I0, P: P0, T1: T1, T2: T2, labels: labels },
        solution: ['Step 1: E<sub>a</sub> = ' + T1 + ' − ' + R0 + ' = ' + ea1 + ' kJ/mol. Step 2: E<sub>a</sub> = ' + T2 + ' − ' + I0 + ' = ' + ea2 + ' kJ/mol.', 'The step with the larger activation energy, step ' + (first ? 1 : 2) + ', is the slowest, so it determines the rate.', 'ΔH = ' + P0 + ' − ' + R0 + ' = ' + signed(dH2) + ' kJ/mol (' + (dH2 < 0 ? 'exothermic' : 'endothermic') + ').'] };
    }
    var R = five(2, 30), endo = r() < 0.5, d = five(2, 24) * (endo ? 1 : -1), P = R + d;
    if(P < 5) return null;
    var eaF = five(Math.max(3, Math.ceil((Math.max(d, 0) + 20) / 5)), 40), Tp = R + eaF;
    if(Tp - Math.max(R, P) < 20) return null;
    var cMax = Math.floor((Tp - Math.max(R, P) - 10) / 5);
    if(cMax < 2) return null;
    var c = five(2, Math.min(cMax, 14)), Tc = Tp - c, eaR = Tp - P, askRev = r() < 0.5;
    var catAns = askRev ? Tc - P : Tc - R;
    var steps = [
      { key: 'eaF', kind: 'num', label: 'Activation energy of the forward reaction (no catalyst)', hint: 'From the reactants up to the peak.', unit: 'kJ/mol', practice: '5.F',
        cell: M.cell(eaF, 0, [{ value: Tp, why: 'That is the energy of the peak. Subtract the energy of the reactants.' }, { value: eaR, why: 'That is the barrier from the products: the reverse reaction. The forward reaction starts at the reactants.' }], 0.5) },
      { key: 'dH', kind: 'num', label: 'ΔH of the reaction', hint: 'Energy of the products minus energy of the reactants (negative if the products are lower).', unit: 'kJ/mol', practice: '5.F',
        cell: M.cell(d, 0, [{ value: -d, why: 'Wrong sign: ΔH = products − reactants, ' + (d < 0 ? 'negative because the products are lower (exothermic).' : 'positive because the products are higher (endothermic).') }, { value: eaF, why: 'That is the activation energy. ΔH compares the products with the reactants, ignoring the peak.' }], 0.5) },
      { key: 'eaR', kind: 'num', label: 'Activation energy of the reverse reaction (no catalyst)', hint: 'From the products up to the same peak: E<sub>a, reverse</sub> = E<sub>a, forward</sub> − ΔH.', unit: 'kJ/mol', practice: '5.F',
        cell: M.cell(eaR, 0, [{ value: eaF, why: 'That is the forward barrier. The reverse reaction climbs the same peak from the products.' }, { value: eaF + d, why: 'Sign slip: E<sub>a, reverse</sub> = E<sub>a, forward</sub> − ΔH, not + ΔH.' }, { value: Tp, why: 'That is the energy of the peak. Subtract the energy of the products.' }], 0.5) },
      { key: 'eaCat', kind: 'num', label: 'Activation energy of the ' + (askRev ? 'reverse' : 'forward') + ' reaction with the catalyst', hint: 'The catalyzed path has the lower peak (' + Tc + ' kJ/mol).', unit: 'kJ/mol', practice: '5.F',
        cell: M.cell(catAns, 0, [{ value: askRev ? eaR : eaF, why: 'That is the barrier without the catalyst. Use the lower, catalyzed peak.' }, { value: c, why: 'That is how much the catalyst lowers the peak, not the new activation energy.' }, { value: askRev ? Tc - R : Tc - P, why: 'That is the other direction. The ' + (askRev ? 'reverse reaction starts at the products.' : 'forward reaction starts at the reactants.') }], 0.5) },
      { key: 'catWhat', kind: 'choice', label: 'What does the catalyst do?', practice: '6.D', options: CAT_OPTS.slice(), correct: 0, why: CAT_WHY.slice() }
    ];
    return { kind: 'eqk', type: 'energy', ctx: ctx.id, topic: ctx.topic, text: '<p>The diagram shows the energy (kJ/mol) of the one-step reaction X + Y → Z as it proceeds, without a catalyst and with one (the lower path).</p>',
      steps: steps, fig: { kind: 'energy', R: R, P: P, T: Tp, Tc: Tc, labels: ['X + Y', 'Z'] },
      solution: ['E<sub>a, forward</sub> = ' + Tp + ' − ' + R + ' = ' + eaF + ' kJ/mol.', 'ΔH = ' + P + ' − ' + R + ' = ' + signed(d) + ' kJ/mol (' + (d < 0 ? 'exothermic' : 'endothermic') + ').', 'E<sub>a, reverse</sub> = ' + Tp + ' − ' + P + ' = ' + eaR + ' kJ/mol (= E<sub>a, forward</sub> − ΔH).',
        'With the catalyst the peak is ' + Tc + ' kJ/mol: E<sub>a, ' + (askRev ? 'reverse' : 'forward') + '</sub> = ' + Tc + ' − ' + (askRev ? P : R) + ' = ' + catAns + ' kJ/mol. Both directions drop by ' + c + ' kJ/mol; ΔH and K do not change.'] };
  }

  /* collide: whole-molecule Maxwell-Boltzmann histograms (bins of w kJ/mol; the counts are the distribution's
     shares of N, rounded by largest remainder so they add up to N) */
  function histogram(N, T, w, nb){
    var F = function(e){ return 1 - mbAbove(e, T); }, p = [], cum = 0;
    for(var i = 0; i < nb; i++){ var hi = i === nb - 1 ? 1 : F((i + 1) * w), q = hi - cum; p.push(q); cum = hi; }
    var raw = p.map(function(q){ return q * N; }), n = raw.map(Math.floor), left = N - n.reduce(function(a, b){ return a + b; }, 0);
    raw.map(function(v, i){ return { i: i, f: v - Math.floor(v) }; }).sort(function(a, b){ return b.f - a.f || a.i - b.i; }).slice(0, left).forEach(function(o){ n[o.i]++; });
    return n;
  }
  function above(n, w, Ea){ var k = Math.round(Ea / w); return n.slice(k).reduce(function(a, b){ return a + b; }, 0); }
  var WHY_HEAT = ['At the higher temperature a larger share of the molecules have at least E<sub>a</sub>, so a larger share of the collisions can react.',
    'Heating lowers the activation energy, so more molecules can get over it.',
    'Collisions are more frequent at the higher temperature, and that alone explains the whole increase.',
    'Every molecule has more energy at the higher temperature, so every collision now reacts.'];
  var WHY_HEAT_E = ['Right: the histogram spreads to higher energies, so more molecules reach E<sub>a</sub>; the barrier itself is the same.',
    'Not this: E<sub>a</sub> is the same line in both histograms. What changed is how many molecules reach it.',
    'Not this: collisions are a little more frequent, but the large increase comes from the larger share with at least E<sub>a</sub> (count them).',
    'Not this: most molecules still have less than E<sub>a</sub>; only the bars past the line can react.'];
  var WHY_CAT = ['The catalyst lowers E<sub>a</sub>, so more of the same molecules have at least the activation energy; their energies do not change.',
    'The catalyst gives the molecules more kinetic energy, so the histogram moves to higher energies.',
    'The catalyst raises the temperature of the gas.',
    'The catalyst makes every collision react, whatever its energy.'];
  var WHY_CAT_E = ['Right: the histogram is the same; only the line moves left, so more bars are past it.',
    'Not this: the histogram is unchanged at the same temperature; the catalyst moves the E<sub>a</sub> line, not the molecules.',
    'Not this: the temperature is the same, so the histogram is the same.',
    'Not this: collisions with less than the lowered E<sub>a</sub> still do not react; count the bars left of the new line.'];
  function genCollide(r, ctx){
    var cat = ctx.variant === 'catalyst', w = 2, N = r.pick([100, 150, 200, 250, 300, 400]), T1 = 10 * r.int(20, 40), T2 = cat ? T1 : T1 + 10 * r.int(5, 20);
    var ks = [];
    for(var k = 3; k < 40; k++){ var s = mbAbove(k * w, T1); if(s >= 0.03 && s <= 0.2) ks.push(k); }
    if(!ks.length) return null;
    var Ea = r.pick(ks) * w, Ea2 = cat ? Ea - w * r.int(1, 3) : Ea;
    if(Ea2 < 2 * w) return null;
    var nb = 4; while(N * mbAbove(nb * w, T2) > 0.3) nb++;
    var h1 = histogram(N, T1, w, nb), h2 = cat ? h1 : histogram(N, T2, w, nb);
    var n1 = above(h1, w, Ea), n2 = above(h2, w, Ea2);
    if(n1 < 2 || n2 <= n1) return null;
    var ratio = n2 / n1, lab2 = cat ? 'with the catalyst (E<sub>a</sub> = ' + Ea2 + ' kJ/mol)' : 'at ' + T2 + ' K';
    var steps = [
      { key: 'n1', kind: 'num', label: 'How many of the ' + N + ' molecules have at least E<sub>a</sub> ' + (cat ? 'without the catalyst (' + Ea + ' kJ/mol)' : 'at ' + T1 + ' K') + '?', hint: 'Add the bars at or past the E<sub>a</sub> line' + (cat ? ' (no catalyst)' : ' in the ' + T1 + ' K histogram') + '.', d: 0, unit: 'molecules', practice: '5.B',
        cell: M.cell(n1, 0, [{ value: N - n1, why: 'Those are the molecules below E<sub>a</sub>. Count the bars at or past the line.' }].concat(cat ? [{ value: n2, why: 'That uses the catalyzed line. Without the catalyst, count from ' + Ea + ' kJ/mol.' }] : [{ value: n2, why: 'That is the ' + T2 + ' K histogram. Use the ' + T1 + ' K one.' }]), 0.5) },
      { key: 'n2', kind: 'num', label: 'How many have at least E<sub>a</sub> ' + lab2 + '?', hint: cat ? 'Same histogram; count from the catalyzed line.' : 'Add the bars at or past the line in the ' + T2 + ' K histogram.', d: 0, unit: 'molecules', practice: '5.B',
        cell: M.cell(n2, 0, [{ value: N - n2, why: 'Those are the molecules below E<sub>a</sub>. Count the bars at or past the line.' }, { value: n1, why: cat ? 'That is the count past the old line. The catalyzed line sits further left.' : 'That is the ' + T1 + ' K count.' }], 0.5) },
      { key: 'ratio', kind: 'num', label: 'How many times as many molecules can react ' + (cat ? 'with the catalyst' : 'at ' + T2 + ' K') + '?', hint: 'Divide the second count by the first.', unit: '', practice: '5.F',
        cell: M.cell(ratio, 0.03, [{ value: n1 / n2, why: 'That is the ratio upside down: ' + (cat ? 'with the catalyst' : 'the hotter count') + ' ÷ the first count.' }, { value: n2 - n1, why: 'That is how many more molecules, not how many times as many.' }]) },
      { key: 'why', kind: 'choice', label: cat ? 'Why does the catalyst speed up the reaction?' : 'Why is the reaction faster at ' + T2 + ' K?', practice: '6.D', options: (cat ? WHY_CAT : WHY_HEAT).slice(), correct: 0, why: (cat ? WHY_CAT_E : WHY_HEAT_E).slice() }
    ];
    var gasText = cat ? 'A gas at ' + T1 + ' K reacts on collision only with at least E<sub>a</sub> = ' + Ea + ' kJ/mol. A catalyst opens a path with E<sub>a</sub> = ' + Ea2 + ' kJ/mol.' : 'A gas reacts on collision only with at least E<sub>a</sub> = ' + Ea + ' kJ/mol. The histograms show the kinetic energies of the same ' + N + ' molecules at ' + T1 + ' K and at ' + T2 + ' K.';
    return { kind: 'eqk', type: 'collide', ctx: ctx.id, topic: ctx.topic, text: '<p>' + gasText + ' Each bar counts the molecules with energies in a ' + w + ' kJ/mol range.</p>', steps: steps,
      fig: { kind: 'collide', cat: cat, N: N, w: w, T1: T1, T2: T2, Ea: Ea, Ea2: Ea2, h1: h1, h2: h2, n1: n1, n2: n2 },
      solution: [(cat ? 'Without the catalyst, ' : 'At ' + T1 + ' K, ') + n1 + ' of ' + N + ' molecules have at least ' + Ea + ' kJ/mol.', (cat ? 'With it, ' + n2 + ' have at least ' + Ea2 + ' kJ/mol.' : 'At ' + T2 + ' K, ' + n2 + ' of the same ' + N + ' do.'), n2 + ' ÷ ' + n1 + ' = ' + M.fmt(ratio, 3) + ' times as many can react.', (cat ? WHY_CAT : WHY_HEAT)[0]] };
  }
  /* generate(r, ctx, rx): one problem of the context's kind (rx: the context's reaction, for shift). Old drill links
     open a context with no kind: shift. */
  /* Explore, Shift: the drawn molecules follow the exact extent X one whole reaction at a time (review 2026-12-22,
     must fix 2). drawTarget: the whole-reaction count to draw now: round(X), never past the nearest step ne in the
     direction the mixture moves (toward xe), and ne itself once X has reached xe. So the drawing moves one way only
     and stops at ne. shiftWord: what the cause line may say for drawn extent k: 'at' once k is ne, else the way to
     ne ('f' forward, 'r' reverse), which is the way Q compares with K (Q is monotone in k and ne is nearest K). */
  function drawTarget(X, xe, ne){
    if(Math.abs(X - xe) < 0.02) return ne;
    var t = Math.round(X);
    return xe >= 0 ? Math.min(t, Math.max(ne, 0)) : Math.max(t, Math.min(ne, 0));
  }
  function shiftWord(k, ne){ return k === ne ? 'at' : k < ne ? 'f' : 'r'; }
  /* Particle counts for the drill's live beaker (review 2026-12-22, must fix 1). One particle stands for `per` M; the
     scale is searched so that Q worked from the counts (count × per) is within `tol` of the Q printed at every state
     shown, with at most `max` particles in any state (the beaker scales larger totals down, which would break the
     ratios). states: [{ c: [concentrations], Q: printed Q }]. Returns { per, counts: [one object per state], err }, or
     null when no scale works: the page then captions the beaker "not to scale" and states no M per particle. */
  function beakerCounts(sp, states, max, tol){
    max = max || 30; tol = tol == null ? 0.1 : tol;
    var gi = []; sp.forEach(function(s, i){ if(gasOf(s)) gi.push(i); });
    var mx = 0; states.forEach(function(st){ gi.forEach(function(i){ mx = Math.max(mx, st.c[i] || 0); }); });
    if(!(mx > 0)) return null;
    var best = null;
    for(var m = 1.5; m <= max; m += 0.01){
      var per = mx / m, worst = 0, big = 0, ok = true, out = [];
      for(var k = 0; k < states.length && ok; k++){
        var st = states[k], n = sp.map(function(s, i){ return gasOf(s) ? Math.max(st.c[i] > 0 ? 1 : 0, Math.round(st.c[i] / per)) : 0; });
        var tot = gi.reduce(function(t, i){ return t + n[i]; }, 0);
        if(tot > max){ ok = false; m = max + 1; break; }
        var q = M.Q(sp, n.map(function(x){ return x * per; })), e = Math.abs(q / st.Q - 1);
        if(!isFinite(e) || e > tol){ ok = false; break; }
        worst = Math.max(worst, e); big = Math.max(big, tot); out.push(n);
      }
      if(!ok) continue;
      var score = worst + 0.003 * big;
      if(!best || score < best.score) best = { per: per, counts: out, err: worst, score: score };
    }
    return best ? { per: best.per, counts: best.counts, err: best.err } : null;
  }
  function generate(r, ctx, rx){
    var kind = (ctx.types && ctx.types[0]) || 'shift';
    for(var t = 0; t < 200; t++){
      var p = kind === 'energy' ? genEnergy(r, ctx) : kind === 'collide' ? genCollide(r, ctx) : genShift(r, ctx, rx);
      if(p) return p;
    }
    throw new Error('eqk: no problem for ' + ctx.id);
  }
  M.eqk = { dn: dn, Kp: Kp, Kc: Kc, Q: Qc, Ea: Ea, kf: kf, rates: rates, step: step, equilibrium: equilibrium, mb: mb, mbAbove: mbAbove, erfc: erfc, apply: apply, STRESS: STRESS, generate: generate, histogram: histogram, above: above, dnGas: dnGas, RATE_OPTS: RATE_OPTS, beakerCounts: beakerCounts, drawTarget: drawTarget, shiftWord: shiftWord };
})();

/* ===================================================================
   Buffer calculations (tools v2, docs/tools-v2-chem-buffer-drills-brief.md; the page chem/tools/buffer-calculations.html,
   data chem/data/tools/buffer-calculations.json). Pure, like the blocks above: the validator
   (scripts/lib/apchem-tool-checks/buffer-calculations.mjs) and the depth test run exactly this code.
   ApChemMath.bufcalc:
     pair(ctx)            the conjugate pair of a context: { isB, Ka, pKa, pK2 (pKa as written, two decimals), HA, A,
                          name, kText (the K the problem gives), pKb }
     method(o)            the pH the exam's method gives for o = { Ka, nHA, nA, exOH, exH, V (L) } (moles after the
                          reaction): Henderson-Hasselbalch with pKa as written while both forms are there in a ratio from
                          1 : 10 to 10 : 1 (outside it, the exact pH, as ApChemMath.bufferMeter), a weak acid or
                          weak base alone, or the strong acid or base left over; with the exact pH (charge balance) for
                          comparison. { pH, how, exact, ratio }
     react(o)             moles after strong acid or base reacts: o = { nHA, nA, add (mol; + base, − acid) } ->
                          { nHA, nA, exOH, exH, used }
     generate(r, ctx, type, pool)   five kinds: hh (pH from the amounts, or the ratio for a pH, or Ka from a measured
                          pH), add (strong acid or base added: moles first), capacity (held or exceeded), half (the
                          half-equivalence point of a titration curve), choose (pick a buffer by pKa and mix it).
   Numeric cells accept the key within two units in its last written digit, widened by the gap to the same answer
   worked from pKa as written (two decimals), so a student who rounds honestly is never marked wrong. */
(function(){
  'use strict';
  var M = window.ApChemMath, Kw = M.C.Kw;
  function minus(s){ return String(s).replace(/^-/, '−'); }
  function F(x, d){ return minus(M.fixed(x, d)); }
  function fmt(x, n){ return M.fmt(x, n); }
  function sg(x, n){ return M.sig(x, n || 3); }
  function between(r, a, b, n){ return sg(a + r() * (b - a), n || 3); }
  // two units in the third significant figure of x (the sig fig rule's tolerance for a three-figure answer)
  function two(x, n){ if(!x) return 1e-12; var e = Math.floor(Math.log10(Math.abs(x)) + 1e-12); return 2 * Math.pow(10, e - ((n || 3) - 1)); }
  function numCell(ans, alt, ms, n){ var t = two(ans, n); return M.cell(ans, 0, ms || [], Math.max(t, alt == null ? 0 : Math.abs(alt - ans) + t / 2)); }
  function phCell(ans, alt, ms){ return M.cell(ans, 0, ms || [], Math.max(0.02, alt == null ? 0 : Math.abs(alt - ans) + 0.01)); }
  function relCell(ans, alt, ms, rel){ return M.cell(ans, Math.max(rel, alt == null ? 0 : Math.abs(alt - ans) / Math.abs(ans) + 0.005), ms || []); }

  var PAIRS = {};
  function pair(ctx){
    if(PAIRS[ctx.id]) return PAIRS[ctx.id];
    var isB = !!ctx.base, a = ctx.acid || {}, b = ctx.base || {};
    var Ka = isB ? Kw / b.Kb : a.Ka, pKa = -Math.log10(Ka);
    var p = { id: ctx.id, isB: isB, Ka: Ka, pKa: pKa, pK2: M.round(pKa, 2), HA: isB ? b.BH : a.HA, A: isB ? b.B : a.A, name: isB ? b.name : a.name,
      pKb: isB ? -Math.log10(b.Kb) : null, K: isB ? b.Kb : a.Ka, Kname: isB ? 'K<sub>b</sub>' : 'K<sub>a</sub>', Kof: isB ? b.B : a.HA,
      saltA: (isB ? null : a.salt) || null, saltHA: (isB ? b.salt : null) || null };
    p.kText = p.Kname + ' of ' + p.Kof + ' = ' + fmt(p.K, 2);
    p.pkaHint = isB ? 'pK<sub>a</sub> of ' + p.HA + ' = 14.00 − pK<sub>b</sub> of ' + p.A + '.' : 'pK<sub>a</sub> = −log K<sub>a</sub>.';
    PAIRS[ctx.id] = p;
    return p;
  }
  function react(o){
    var r = { nHA: o.nHA, nA: o.nA, exOH: 0, exH: 0, used: 0 }, n = o.add || 0, eps = 1e-12 * (o.nHA + o.nA + Math.abs(n) + 1);
    if(n >= 0){ r.used = Math.min(n, o.nHA); r.nHA -= r.used; r.nA += r.used; r.exOH = n - r.used; }
    else { r.used = Math.min(-n, o.nA); r.nA -= r.used; r.nHA += r.used; r.exH = -n - r.used; }
    ['nHA', 'nA', 'exOH', 'exH'].forEach(function(k){ if(Math.abs(r[k]) < eps) r[k] = 0; });
    return r;
  }
  function method(o){
    var s = M.bufferState({ Ka: o.Ka, nHA: o.nHA, nA: o.nA, V: o.V, b: (o.exOH || 0) - (o.exH || 0) });
    var out = { exact: s.pH, ratio: o.nHA > 0 ? o.nA / o.nHA : Infinity };
    if(o.exOH > 0){ out.how = 'excess-base'; out.pH = 14 + Math.log10(o.exOH / o.V); }
    else if(o.exH > 0){ out.how = 'excess-acid'; out.pH = -Math.log10(o.exH / o.V); }
    else if(o.nHA > 0 && o.nA > 0){ var q = o.nA / o.nHA; out.how = q >= 0.1 - 1e-12 && q <= 10 + 1e-12 ? 'hh' : 'hh-edge'; out.pH = out.how === 'hh' ? M.round(-Math.log10(o.Ka), 2) + Math.log10(q) : s.pH; }
    else if(o.nA > 0){ out.how = 'weak-base'; out.pH = 14 - M.weakAcid(o.nA / o.V, Kw / o.Ka).pH; }
    else if(o.nHA > 0){ out.how = 'weak-acid'; out.pH = M.weakAcid(o.nHA / o.V, o.Ka).pH; }
    else { out.how = 'water'; out.pH = 7; }
    return out;
  }
  // Henderson-Hasselbalch is the exam's method and within 0.02 of the exact pH here (charge balance with water)
  function hhOk(Ka, nA, nHA, V){
    var q = nA / nHA; if(!(q >= 0.1 && q <= 10)) return false;
    var s = M.bufferState({ Ka: Ka, nHA: nHA, nA: nA, V: V, b: 0 });
    return Math.abs(s.pH - (-Math.log10(Ka) + Math.log10(q))) <= 0.02;
  }
  function lead(p){ return '<p>' + p.name + ' buffer: ' + p.kText + ' at 25 °C.</p>'; }
  function pkaStep(p){
    var ms = p.isB ? [{ value: p.pKb, why: 'That is pK<sub>b</sub> of ' + p.A + '. Henderson-Hasselbalch needs pK<sub>a</sub> of the conjugate acid ' + p.HA + ': 14.00 − pK<sub>b</sub>.' }, { value: -Math.log(p.Ka), why: 'pK<sub>a</sub> uses the base-10 log, not ln.' }]
      : [{ value: -Math.log(p.Ka), why: 'pK<sub>a</sub> uses the base-10 log, not ln.' }, { value: Math.log10(p.Ka), why: 'The sign: pK<sub>a</sub> = −log K<sub>a</sub>, a positive number here.' }];
    return { key: 'pKa', kind: 'num', label: 'pK<sub>a</sub> of ' + p.HA, hint: p.pkaHint, d: 2, practice: '5.F', cell: phCell(p.pKa, p.pK2, ms) };
  }
  function phMistakes(p, q){
    var ms = [{ value: p.pKa + Math.log(q), why: 'Henderson-Hasselbalch uses log (base 10), not ln.' },
      { value: p.pKa - Math.log10(q), why: 'The ratio is upside down: base over acid, [' + p.A + '] / [' + p.HA + '].' }];
    if(p.isB) ms.push({ value: p.pKb + Math.log10(q), why: 'You used pK<sub>b</sub>. For a weak-base buffer use pK<sub>a</sub> of ' + p.HA + ' = 14.00 − pK<sub>b</sub>.' });
    return ms;
  }
  function out(ctx, type, variant, topic, text, steps, sol, v){ return { kind: 'bufcalc', type: type, variant: variant, ctx: ctx.id, topic: topic, text: text, steps: steps, solution: sol, values: v }; }
  var TOPIC = { hh: 'henderson-hasselbalch', add: 'buffer-properties', capacity: 'buffer-limits', half: 'acid-base-titrations', choose: 'henderson-hasselbalch' };
  var VOLS = [50.0, 100.0, 150.0, 200.0, 250.0, 500.0];
  var ACIDS = [['HCl', 'H₃O⁺'], ['HNO₃', 'H₃O⁺']], BASES = [['NaOH', 'OH⁻'], ['KOH', 'OH⁻']];

  /* ---- hh: pH from the amounts (concentrations, moles, a mixture), the ratio for a target pH, Ka from a measured pH */
  function hhTry(r, ctx, p){
    var v = r.pick(['conc', 'conc', 'mol', 'mix', 'mix', 'target', 'ka']), steps = [], sol = [], text;
    if(v === 'conc'){
      var cH = between(r, 0.0500, 0.500), cA = between(r, 0.0500, 0.500), q = cA / cH;
      if(Math.abs(Math.log10(q)) < 0.08 || !hhOk(p.Ka, cA, cH, 1)) return null;
      var pH = p.pKa + Math.log10(q);
      text = lead(p) + '<p>A buffer is ' + fmt(cH, 3) + ' M ' + p.HA + ' and ' + fmt(cA, 3) + ' M ' + p.A + '. Find its pH.</p>';
      steps.push(pkaStep(p), { key: 'pH', kind: 'num', label: 'pH of the buffer', hint: 'pH = pK<sub>a</sub> + log([' + p.A + '] / [' + p.HA + ']).', d: 2, practice: '5.F', cell: phCell(pH, p.pK2 + Math.log10(q), phMistakes(p, q)) });
      sol.push('pK<sub>a</sub> = ' + (p.isB ? '14.00 − ' + F(p.pKb, 2) : '−log(' + fmt(p.Ka, 2) + ')') + ' = ' + F(p.pKa, 2) + '.');
      sol.push('pH = ' + F(p.pKa, 2) + ' + log(' + fmt(cA, 3) + ' / ' + fmt(cH, 3) + ') = ' + F(p.pKa, 2) + ' + (' + F(Math.log10(q), 3) + ') = ' + F(pH, 2) + '.');
      return out(ctx, 'hh', v, TOPIC.hh, text, steps, sol, { pH: pH, cA: cA, cH: cH, ratio: q, final: pH });
    }
    if(v === 'mol'){
      var VmL = r.pick(VOLS), nH = between(r, 0.0100, 0.200), nA = between(r, 0.0100, 0.200), q2 = nA / nH;
      if(Math.abs(Math.log10(q2)) < 0.08 || !hhOk(p.Ka, nA, nH, VmL / 1000)) return null;
      var pH2 = p.pKa + Math.log10(q2);
      text = lead(p) + '<p>' + F(VmL, 1) + ' mL of a buffer holds ' + fmt(nH, 3) + ' mol ' + p.HA + ' and ' + fmt(nA, 3) + ' mol ' + p.A + '. Find its pH.</p>';
      steps.push(pkaStep(p));
      steps.push({ key: 'ratio', kind: 'num', label: 'The ratio [' + p.A + '] / [' + p.HA + ']', hint: 'Both are in the same volume, so the ratio of moles is the ratio of concentrations.', practice: '5.F',
        cell: numCell(q2, null, [{ value: 1 / q2, why: 'Upside down: the base form goes on top, ' + p.A + ' over ' + p.HA + '.' }]) });
      steps.push({ key: 'pH', kind: 'num', label: 'pH of the buffer', hint: 'pH = pK<sub>a</sub> + log(ratio).', d: 2, practice: '5.F', cell: phCell(pH2, p.pK2 + Math.log10(q2), phMistakes(p, q2)) });
      sol.push('pK<sub>a</sub> = ' + F(p.pKa, 2) + '.');
      sol.push('Ratio = ' + fmt(nA, 3) + ' mol / ' + fmt(nH, 3) + ' mol = ' + fmt(q2, 3) + ' (the volume cancels).');
      sol.push('pH = ' + F(p.pKa, 2) + ' + log(' + fmt(q2, 3) + ') = ' + F(pH2, 2) + '.');
      return out(ctx, 'hh', v, TOPIC.hh, text, steps, sol, { pH: pH2, nA: nA, nH: nH, ratio: q2, final: pH2 });
    }
    if(v === 'mix'){
      var V1 = r.pick([25.0, 50.0, 75.0, 100.0, 150.0]), V2 = r.pick([25.0, 50.0, 75.0, 100.0, 150.0]), c1 = between(r, 0.100, 0.500), c2 = between(r, 0.100, 0.500);
      if(V1 === V2) return null;
      var n1 = c1 * V1 / 1000, n2 = c2 * V2 / 1000, q3 = n2 / n1, Vt = (V1 + V2) / 1000;
      if(Math.abs(Math.log10(q3)) < 0.08 || !hhOk(p.Ka, n2, n1, Vt) || Math.abs(Math.log10(c2 / c1) - Math.log10(q3)) < 0.05) return null;
      var pH3 = p.pKa + Math.log10(q3), sHA = p.saltHA ? p.saltHA + ' (' + p.HA + ')' : p.HA, sA = p.saltA ? p.saltA + ' (' + p.A + ')' : p.A;
      text = lead(p) + '<p>You mix ' + F(V1, 1) + ' mL of ' + fmt(c1, 3) + ' M ' + sHA + ' with ' + F(V2, 1) + ' mL of ' + fmt(c2, 3) + ' M ' + sA + '. Find the pH of the buffer.</p>';
      steps.push({ key: 'nHA', kind: 'num', label: 'Moles of ' + p.HA, unit: 'mol', hint: 'Moles = M × L.', practice: '5.F', cell: numCell(n1, null, [{ value: c1, why: 'That is the concentration. Moles = M × L: ' + fmt(c1, 3) + ' M × ' + fmt(V1 / 1000, 3) + ' L.' }, { value: c1 * V1, why: 'Change mL to L first: ' + fmt(V1, 3) + ' mL = ' + fmt(V1 / 1000, 3) + ' L.' }]) });
      steps.push({ key: 'nA', kind: 'num', label: 'Moles of ' + p.A, unit: 'mol', hint: 'Moles = M × L.', practice: '5.F', cell: numCell(n2, null, [{ value: c2, why: 'That is the concentration. Moles = M × L.' }, { value: c2 * V2, why: 'Change mL to L first.' }]) });
      var ms3 = phMistakes(p, q3); ms3.push({ value: p.pKa + Math.log10(c2 / c1), why: 'Those are the concentrations before mixing. The two volumes differ, so use moles (or the new concentrations).' });
      steps.push({ key: 'pH', kind: 'num', label: 'pH of the buffer', hint: 'pH = pK<sub>a</sub> + log(mol ' + p.A + ' / mol ' + p.HA + '). pK<sub>a</sub> first: ' + p.pkaHint, d: 2, practice: '5.F', cell: phCell(pH3, p.pK2 + Math.log10(q3), ms3) });
      sol.push(p.HA + ': ' + fmt(c1, 3) + ' M × ' + fmt(V1 / 1000, 3) + ' L = ' + fmt(n1, 3) + ' mol. ' + p.A + ': ' + fmt(c2, 3) + ' M × ' + fmt(V2 / 1000, 3) + ' L = ' + fmt(n2, 3) + ' mol.');
      sol.push('pK<sub>a</sub> = ' + F(p.pKa, 2) + '; pH = ' + F(p.pKa, 2) + ' + log(' + fmt(n2, 3) + ' / ' + fmt(n1, 3) + ') = ' + F(pH3, 2) + '. Both share the mixed volume, so it cancels.');
      return out(ctx, 'hh', v, TOPIC.hh, text, steps, sol, { pH: pH3, nA: n2, nH: n1, ratio: q3, final: pH3 });
    }
    if(v === 'target'){
      var off = (r() < 0.5 ? -1 : 1) * (0.12 + 0.82 * r()), target = M.round(p.pKa + off, 2), rat = Math.pow(10, target - p.pKa);
      if(Math.abs(target - p.pKa) < 0.1) return null;
      text = lead(p) + '<p>You need a buffer at pH ' + F(target, 2) + ' made from ' + p.HA + ' and ' + p.A + '. What ratio [' + p.A + '] / [' + p.HA + '] do you need?</p>';
      steps.push(pkaStep(p));
      steps.push({ key: 'ratio', kind: 'num', label: 'Ratio [' + p.A + '] / [' + p.HA + ']', hint: 'log(ratio) = pH − pK<sub>a</sub>; then ratio = 10<sup>(pH − pK<sub>a</sub>)</sup>.', practice: '5.F',
        cell: relCell(rat, Math.pow(10, target - p.pK2), [{ value: 1 / rat, why: 'Upside down: that is [' + p.HA + '] / [' + p.A + ']. A pH ' + (target > p.pKa ? 'above' : 'below') + ' pK<sub>a</sub> needs ' + (target > p.pKa ? 'more base than acid' : 'more acid than base') + '.' },
          { value: Math.exp(target - p.pKa), why: 'Undo a base-10 log with 10<sup>x</sup>, not e<sup>x</sup>.' }, { value: target - p.pKa, why: 'That is log(ratio). Raise 10 to that power.' }], 0.03) });
      sol.push('pK<sub>a</sub> = ' + F(p.pKa, 2) + '.');
      sol.push('log(ratio) = ' + F(target, 2) + ' − ' + F(p.pKa, 2) + ' = ' + F(target - p.pKa, 2) + ', so the ratio = 10<sup>' + F(target - p.pKa, 2) + '</sup> = ' + fmt(rat, 2) + ' (' + (rat > 1 ? 'more ' + p.A + ' than ' + p.HA : 'more ' + p.HA + ' than ' + p.A) + ').');
      return out(ctx, 'hh', v, TOPIC.hh, text, steps, sol, { target: target, ratio: rat, final: rat });
    }
    // ka: a measured pH gives pKa, then K
    var cH4 = between(r, 0.0500, 0.400), cA4 = between(r, 0.0500, 0.400), q4 = cA4 / cH4;
    if(Math.abs(Math.log10(q4)) < 0.08 || !hhOk(p.Ka, cA4, cH4, 1)) return null;
    var meas = M.round(p.pKa + Math.log10(q4), 2), pk4 = meas - Math.log10(q4), K4 = p.isB ? Math.pow(10, -(14 - pk4)) : Math.pow(10, -pk4);
    text = '<p>A buffer is ' + fmt(cH4, 3) + ' M ' + p.HA + ' and ' + fmt(cA4, 3) + ' M ' + p.A + ' at 25 °C. Its pH is measured: ' + F(meas, 2) + '. Find ' + (p.isB ? 'K<sub>b</sub> of ' + p.A : 'K<sub>a</sub> of ' + p.HA) + '.</p>';
    steps.push({ key: 'pKa', kind: 'num', label: 'pK<sub>a</sub> of ' + p.HA, hint: 'Rearrange: pK<sub>a</sub> = pH − log([' + p.A + '] / [' + p.HA + ']).', d: 2, practice: '5.F',
      cell: phCell(pk4, null, [{ value: meas + Math.log10(q4), why: 'Subtract the log term: pK<sub>a</sub> = pH − log(ratio).' }, { value: meas - Math.log(q4), why: 'Use log (base 10), not ln.' }]) });
    steps.push({ key: 'K', kind: 'num', label: p.isB ? 'K<sub>b</sub> of ' + p.A : 'K<sub>a</sub> of ' + p.HA, hint: p.isB ? 'pK<sub>b</sub> = 14.00 − pK<sub>a</sub>; K<sub>b</sub> = 10<sup>−pK<sub>b</sub></sup>.' : 'K<sub>a</sub> = 10<sup>−pK<sub>a</sub></sup>.', practice: '5.F',
      cell: relCell(K4, p.isB ? Math.pow(10, -(14 - M.round(pk4, 2))) : Math.pow(10, -M.round(pk4, 2)), p.isB ? [{ value: Math.pow(10, -pk4), why: 'That is K<sub>a</sub> of ' + p.HA + '. K<sub>b</sub> of ' + p.A + ' = K<sub>w</sub> / K<sub>a</sub>.' }] : [{ value: Math.pow(10, pk4), why: 'K<sub>a</sub> = 10<sup>−pK<sub>a</sub></sup>: the exponent is negative.' }], 0.03) });
    sol.push('pK<sub>a</sub> = ' + F(meas, 2) + ' − log(' + fmt(cA4, 3) + ' / ' + fmt(cH4, 3) + ') = ' + F(meas, 2) + ' − (' + F(Math.log10(q4), 3) + ') = ' + F(pk4, 2) + '.');
    sol.push(p.isB ? 'pK<sub>b</sub> = 14.00 − ' + F(pk4, 2) + ' = ' + F(14 - pk4, 2) + ', so K<sub>b</sub> = 10<sup>−' + F(14 - pk4, 2) + '</sup> = ' + fmt(K4, 2) + '.' : 'K<sub>a</sub> = 10<sup>−' + F(pk4, 2) + '</sup> = ' + fmt(K4, 2) + '.');
    return out(ctx, 'hh', v, TOPIC.hh, text, steps, sol, { meas: meas, K: K4, cA: cA4, cH: cH4, final: K4 });
  }

  /* ---- the buffer and the strong acid or base added (shared by add and capacity) */
  function bufferGiven(r, p, lo, hi){
    var VmL = r.pick(VOLS), asConc = r() < 0.5, c1, c2, nH, nA;
    if(asConc){ c1 = between(r, lo, hi); c2 = between(r, lo, hi); nH = c1 * VmL / 1000; nA = c2 * VmL / 1000; }
    else { nH = between(r, lo * VmL / 1000, hi * VmL / 1000); nA = between(r, lo * VmL / 1000, hi * VmL / 1000); c1 = nH / (VmL / 1000); c2 = nA / (VmL / 1000); }
    var desc = asConc ? F(VmL, 1) + ' mL of a buffer that is ' + fmt(c1, 3) + ' M ' + p.HA + ' and ' + fmt(c2, 3) + ' M ' + p.A
      : F(VmL, 1) + ' mL of a buffer holding ' + fmt(nH, 3) + ' mol ' + p.HA + ' and ' + fmt(nA, 3) + ' mol ' + p.A;
    return { VmL: VmL, asConc: asConc, cH: c1, cA: c2, nH: nH, nA: nA, desc: desc };
  }
  function tableFig(p, B, who, ion, added, after, ex){ return { kind: 'table', HA: p.HA, A: p.A, ion: ion, who: who, base: ion === 'OH⁻', before: [B.nH, added, B.nA], after: after, excess: ex || 0 }; }

  /* ---- add: moles first, then the new ratio */
  function addTry(r, ctx, p){
    var B = bufferGiven(r, p, 0.100, 0.500), acid = r() < 0.5, s = r.pick(acid ? ACIDS : BASES), who = s[0], ion = s[1];
    var cap = acid ? B.nA : B.nH, asSol = r() < 0.5, n, Vadd = 0, Cadd = 0;
    if(asSol){ Cadd = r.pick([0.500, 1.00, 2.00]); Vadd = between(r, 0.15 * cap / Cadd * 1000, 0.7 * cap / Cadd * 1000); n = Cadd * Vadd / 1000; }
    else n = between(r, 0.15 * cap, 0.7 * cap, 2);
    var R = react({ nHA: B.nH, nA: B.nA, add: acid ? -n : n }), Vt = (B.VmL + Vadd) / 1000;
    if(!(R.nHA > 0 && R.nA > 0) || !hhOk(p.Ka, B.nA, B.nH, B.VmL / 1000) || !hhOk(p.Ka, R.nA, R.nHA, Vt)) return null;
    var q0 = B.nA / B.nH, q1 = R.nA / R.nHA, pH0 = p.pKa + Math.log10(q0), pH1 = p.pKa + Math.log10(q1);
    if(Math.abs(pH1 - pH0) < 0.05) return null;
    var wA = acid ? B.nA + n : B.nA - n, wH = acid ? B.nH - n : B.nH + n;
    if(!(wA > 0 && wH > 0)) return null;
    var steps = [], sol = [];
    var text = lead(p) + '<p>' + B.desc + '. You add ' + (asSol ? fmt(Vadd, 3) + ' mL of ' + fmt(Cadd, 3) + ' M ' + who : fmt(n, 2) + ' mol of ' + who + ' (no volume change)') + '. Find the new pH.</p>';
    if(asSol) steps.push({ key: 'nAdd', kind: 'num', label: 'Moles of ' + ion + ' added', unit: 'mol', hint: 'Moles = M × L.', practice: '5.F',
      cell: numCell(n, null, [{ value: Cadd * Vadd, why: 'Change mL to L first: ' + fmt(Vadd, 3) + ' mL = ' + fmt(Vadd / 1000, 3) + ' L.' }, { value: Cadd, why: 'That is the concentration. Moles = M × L.' }]) });
    var nAh = 'Start: ' + (B.asConc ? fmt(B.cA, 3) + ' M × ' + fmt(B.VmL / 1000, 3) + ' L = ' : '') + fmt(B.nA, 3) + ' mol ' + p.A + '. ' + (acid ? ion + ' reacts with the base form: ' + p.A + ' + H₃O⁺ → ' + p.HA + (p.isB ? '' : ' + H₂O') + '.' : 'OH⁻ reacts with the acid form: ' + p.HA + ' + OH⁻ → ' + p.A + ' + H₂O.');
    steps.push({ key: 'nA', kind: 'num', label: 'Moles of ' + p.A + ' after the reaction (the After row)', unit: 'mol', hint: nAh, practice: '5.F',
      cell: numCell(R.nA, null, [{ value: wA, why: acid ? 'Added acid uses up the base form, so ' + p.A + ' goes down.' : 'Added base turns ' + p.HA + ' into ' + p.A + ', so ' + p.A + ' goes up.' },
        { value: B.nA, why: 'Do the stoichiometry first: the strong ' + (acid ? 'acid' : 'base') + ' reacts completely with the buffer.' }, { value: B.cA, why: 'That is a concentration. Moles = M × L.' }]) });
    steps.push({ key: 'nHA', kind: 'num', label: 'Moles of ' + p.HA + ' after the reaction', unit: 'mol', hint: 'Start: ' + fmt(B.nH, 3) + ' mol ' + p.HA + '. It changes by the same amount the other way.', practice: '5.F',
      cell: numCell(R.nHA, null, [{ value: wH, why: acid ? 'The reaction makes ' + p.HA + ', so it goes up.' : 'OH⁻ uses up ' + p.HA + ', so it goes down.' }, { value: B.nH, why: 'Do the stoichiometry first: the strong ' + (acid ? 'acid' : 'base') + ' reacts completely.' }]) });
    var ms = phMistakes(p, q1); ms.push({ value: p.pKa + Math.log10(wA / wH), why: 'The changes went the wrong way: added ' + (acid ? 'acid lowers' : 'base raises') + ' the pH.' }, { value: pH0, why: 'That is the pH before the addition.' });
    steps.push({ key: 'pH', kind: 'num', label: 'The new pH', hint: 'Henderson-Hasselbalch with the moles in the After row: the volume cancels in the ratio.', d: 2, practice: '5.F', cell: phCell(pH1, p.pK2 + Math.log10(q1), ms) });
    if(asSol) sol.push(ion + ' added: ' + fmt(Cadd, 3) + ' M × ' + fmt(Vadd / 1000, 3) + ' L = ' + fmt(n, 3) + ' mol.');
    sol.push((acid ? p.A + ' + H₃O⁺ → ' + p.HA : p.HA + ' + OH⁻ → ' + p.A + ' + H₂O') + ': all ' + fmt(n, 3) + ' mol reacts (Change row).');
    sol.push('After: ' + p.A + ' ' + fmt(B.nA, 3) + ' ' + (acid ? '−' : '+') + ' ' + fmt(n, 3) + ' = ' + fmt(R.nA, 3) + ' mol; ' + p.HA + ' ' + fmt(B.nH, 3) + ' ' + (acid ? '+' : '−') + ' ' + fmt(n, 3) + ' = ' + fmt(R.nHA, 3) + ' mol.');
    sol.push('pH = ' + F(p.pKa, 2) + ' + log(' + fmt(R.nA, 3) + ' / ' + fmt(R.nHA, 3) + ') = ' + F(pH1, 2) + ' (it was ' + F(pH0, 2) + ').');
    return out(ctx, 'add', asSol ? 'solution' : 'moles', TOPIC.add, text, steps, sol,
      { pH0: pH0, pH: pH1, n: n, acid: acid, nA: R.nA, nH: R.nHA, B: B, Vadd: Vadd, Cadd: Cadd, final: pH1, fig: tableFig(p, B, who, ion, n, [R.nHA, 0, R.nA]) });
  }

  /* ---- capacity: is it exceeded? moles first, then the leftover strong acid or base sets the pH */
  function capTry(r, ctx, p){
    var B = bufferGiven(r, p, 0.0500, 0.300), acid = r() < 0.5, s = r.pick(acid ? ACIDS : BASES), who = s[0], ion = s[1];
    var cap = acid ? B.nA : B.nH, held = r() < 0.5, f = held ? 0.55 + 0.33 * r() : 1.12 + 0.6 * r();
    var Cadd = r.pick([0.500, 1.00, 2.00, 3.00]), Vadd = sg(f * cap / Cadd * 1000, 3), n = Cadd * Vadd / 1000;
    if(held ? n > 0.9 * cap : n < 1.1 * cap) return null;
    var R = react({ nHA: B.nH, nA: B.nA, add: acid ? -n : n }), Vt = (B.VmL + Vadd) / 1000;
    if(!hhOk(p.Ka, B.nA, B.nH, B.VmL / 1000)) return null;
    var m = method({ Ka: p.Ka, nHA: R.nHA, nA: R.nA, exOH: R.exOH, exH: R.exH, V: Vt }), left = R.exOH || R.exH;
    if(held && (m.how !== 'hh' || !hhOk(p.Ka, R.nA, R.nHA, Vt))) return null;
    if(!held && (Math.abs(m.pH - m.exact) > 0.02 || left / Vt < 0.002)) return null;
    var pHx = held ? p.pKa + Math.log10(R.nA / R.nHA) : m.pH, steps = [], sol = [], form = acid ? p.A : p.HA;
    var text = lead(p) + '<p>' + B.desc + '. You add ' + fmt(Vadd, 3) + ' mL of ' + fmt(Cadd, 3) + ' M ' + who + '. Find the pH after the addition.</p>';
    steps.push({ key: 'cap', kind: 'num', label: 'The most ' + ion + ' this buffer can neutralize (its capacity for ' + (acid ? 'acid' : 'base') + ')', unit: 'mol', practice: '5.F',
      hint: 'Added ' + (acid ? 'H₃O⁺ reacts with ' + p.A : 'OH⁻ reacts with ' + p.HA) + ' until that form runs out.',
      cell: numCell(cap, null, [{ value: acid ? B.nH : B.nA, why: 'Added ' + (acid ? 'acid reacts with the base form, ' + p.A : 'base reacts with the acid form, ' + p.HA) + ', so ' + form + ' sets the limit.' }, { value: acid ? B.cA : B.cH, why: 'That is a concentration. Moles = M × L.' }]) });
    steps.push({ key: 'left', kind: 'num', label: 'Moles of ' + ion + ' left over after the reaction (type 0 if none)', unit: 'mol', practice: '5.F',
      hint: 'Added: ' + fmt(Cadd, 3) + ' M × ' + fmt(Vadd / 1000, 3) + ' L. Whatever the buffer cannot take stays as ' + ion + '.',
      cell: M.cell(left, 0, held ? [{ value: cap - n, why: 'That is the ' + form + ' still left. The buffer took all the ' + ion + ', so none is left over.' }] : [{ value: n, why: 'Part of it reacted: subtract the ' + fmt(cap, 3) + ' mol of ' + form + ' that took it.' }, { value: 0, why: 'More was added than the buffer can take: ' + fmt(n, 3) + ' mol is more than ' + fmt(cap, 3) + ' mol of ' + form + '.' }], two(held ? cap : left)) });
    var ms;
    if(held){ ms = phMistakes(p, R.nA / R.nHA); ms.push({ value: p.pKa + Math.log10(B.nA / B.nH), why: 'That is the pH before the addition.' }); }
    else {
      var cOld = left / (B.VmL / 1000), base = !!R.exOH;
      ms = [{ value: base ? 14 + Math.log10(cOld) : -Math.log10(cOld), why: 'Use the total volume after mixing: ' + F(B.VmL, 1) + ' + ' + fmt(Vadd, 3) + ' mL.' },
        { value: base ? -Math.log10(left / Vt) : 14 + Math.log10(left / Vt), why: base ? 'That is pOH. pH = 14.00 − pOH.' : 'That is pOH, not pH. The leftover H₃O⁺ gives the pH directly.' },
        { value: base ? 14 + Math.log10(n / Vt) : -Math.log10(n / Vt), why: 'Only the leftover ' + ion + ' sets the pH, not all that was added.' },
        { value: p.pKa + 1 * (base ? 1 : -1), why: 'Henderson-Hasselbalch needs both forms; one is gone, so the leftover strong ' + (base ? 'base' : 'acid') + ' sets the pH.' }];
    }
    steps.push({ key: 'pH', kind: 'num', label: 'The pH after the addition', hint: held ? 'Both forms are left: Henderson-Hasselbalch with the moles after.' : 'One form is gone: the leftover ' + ion + ' in the total volume sets the pH.', d: 2, practice: '5.F',
      cell: phCell(pHx, held ? p.pK2 + Math.log10(R.nA / R.nHA) : null, ms) });
    sol.push('Capacity for ' + (acid ? 'acid' : 'base') + ': the moles of ' + form + ' = ' + fmt(cap, 3) + ' mol.');
    sol.push(ion + ' added: ' + fmt(Cadd, 3) + ' M × ' + fmt(Vadd / 1000, 3) + ' L = ' + fmt(n, 3) + ' mol, ' + (held ? 'less than the capacity: it all reacts and ' + fmt(cap - n, 3) + ' mol ' + form + ' is left.' : 'more than the capacity: ' + fmt(n, 3) + ' − ' + fmt(cap, 3) + ' = ' + fmt(left, 3) + ' mol ' + ion + ' is left over.'));
    if(held) sol.push('pH = ' + F(p.pKa, 2) + ' + log(' + fmt(R.nA, 3) + ' / ' + fmt(R.nHA, 3) + ') = ' + F(pHx, 2) + '.');
    else sol.push('[' + ion + '] = ' + fmt(left, 3) + ' mol / ' + fmt(Vt, 3) + ' L = ' + fmt(left / Vt, 3) + ' M, so ' + (R.exOH ? 'pOH = ' + F(-Math.log10(left / Vt), 2) + ' and pH = ' + F(pHx, 2) : 'pH = ' + F(pHx, 2)) + '. The buffer is used up: its pH jumped.');
    return out(ctx, 'capacity', held ? 'held' : 'exceeded', TOPIC.capacity, text, steps, sol,
      { held: held, n: n, cap: cap, left: left, pH: pHx, exact: m.exact, acid: acid, B: B, Vadd: Vadd, Cadd: Cadd, final: pHx, fig: tableFig(p, B, who, ion, n, [R.nHA, left, R.nA], left) });
  }

  /* ---- half: the half-equivalence point of a titration curve */
  function sysOf(p, Va, Ca, Ct){ return p.isB ? { kind: 'wb', Va: Va, Ca: Ca, Ct: Ct, Kb: Kw / p.Ka } : { kind: 'wa', Va: Va, Ca: Ca, Ct: Ct, Ka: [p.Ka] }; }
  function halfTry(r, ctx, p){
    var Va = r.pick([20.0, 25.0, 30.0, 40.0, 50.0]), Ca = between(r, 0.0500, 0.200), Ct = r.pick([0.100, 0.150, 0.200, 0.250]);
    var Veq = Ca * Va / Ct;
    if(Veq < 8 || Veq > 40) return null;
    var sys = sysOf(p, Va, Ca, Ct), tit = p.isB ? 'HCl' : 'NaOH', half = Veq / 2, phHalf = M.titration.pH(sys, half);
    if(Math.abs(phHalf - p.pKa) > 0.03) return null;
    var read = r() < 0.5, steps = [], sol = [], vmax = Math.ceil(Veq * 1.6 / 5) * 5, text, rows = null;
    text = '<p>' + fmt(Va, 3) + ' mL of ' + fmt(Ca, 3) + ' M ' + (p.isB ? p.A : p.HA) + ' is titrated with ' + fmt(Ct, 3) + ' M ' + tit + ' at 25 °C. The curve is drawn below.' + (read ? '' : ' ' + p.kText + '.') + '</p>';
    steps.push({ key: 'veq', kind: 'num', label: 'Volume of ' + tit + ' at the equivalence point', unit: 'mL', hint: 'Moles of ' + tit + ' = moles of ' + (p.isB ? 'base' : 'acid') + ': V = M<sub>a</sub> × V<sub>a</sub> / M<sub>t</sub>.', practice: '5.F',
      cell: numCell(Veq, null, [{ value: Ct * Va / Ca, why: 'Upside down: V = ' + fmt(Ca, 3) + ' M × ' + fmt(Va, 3) + ' mL ÷ ' + fmt(Ct, 3) + ' M.' }, { value: half, why: 'That is the half-equivalence volume; the equivalence point needs all of it.' }]) });
    steps.push({ key: 'vhalf', kind: 'num', label: 'Volume of ' + tit + ' at the half-equivalence point', unit: 'mL', hint: 'Half of the equivalence volume: half the ' + (p.isB ? 'base' : 'acid') + ' has been converted.', practice: '5.D',
      cell: numCell(half, sg(Veq, 3) / 2, [{ value: Veq, why: 'That is the equivalence point. Halfway there, half the ' + (p.isB ? p.A : p.HA) + ' has reacted.' }, { value: Veq * 2, why: 'Half the equivalence volume, not twice it.' }]) });
    var vals;
    if(read){
      // a table of meter readings, the half-equivalence volume among them (the pH as the curve gives it, two decimals)
      var vs = [0, M.round(Veq * (0.2 + 0.1 * r()), 2), M.round(half, 2), M.round(Veq * (0.75 + 0.1 * r()), 2), M.round(Veq, 2), M.round(Veq * (1.2 + 0.15 * r()), 2)];
      rows = vs.map(function(v){ return [v, M.round(M.titration.pH(sys, v), 2)]; });
      var phRead = rows[2][1], pkRead = phRead, Kread = p.isB ? Math.pow(10, -(14 - pkRead)) : Math.pow(10, -pkRead);
      text += '<p>pH meter readings: ' + rows.map(function(x){ return F(x[0], 2) + ' mL, pH ' + F(x[1], 2); }).join('; ') + '.</p>';
      steps.push({ key: 'pka', kind: 'num', label: 'pK<sub>a</sub> of ' + p.HA + ', read from the curve', hint: 'At the half-equivalence point [' + p.HA + '] = [' + p.A + '], so pH = pK<sub>a</sub>.', d: 2, practice: '5.D',
        cell: phCell(pkRead, null, [{ value: rows[4][1], why: 'That is the pH at the equivalence point. pH = pK<sub>a</sub> at the half-equivalence point.' }, { value: 14 - pkRead, why: 'That is pK<sub>b</sub>. The pH at half-equivalence is pK<sub>a</sub> of ' + p.HA + '.' }, { value: rows[0][1], why: 'That is the pH before any titrant: no ' + p.A + ' yet.' }]) });
      steps.push({ key: 'K', kind: 'num', label: p.isB ? 'K<sub>b</sub> of ' + p.A : 'K<sub>a</sub> of ' + p.HA, hint: p.isB ? 'pK<sub>b</sub> = 14.00 − pK<sub>a</sub>; K<sub>b</sub> = 10<sup>−pK<sub>b</sub></sup>.' : 'K<sub>a</sub> = 10<sup>−pK<sub>a</sub></sup>.', practice: '5.F',
        cell: relCell(Kread, null, p.isB ? [{ value: Math.pow(10, -pkRead), why: 'That is K<sub>a</sub> of ' + p.HA + '. K<sub>b</sub> = K<sub>w</sub> / K<sub>a</sub>.' }] : [{ value: Math.pow(10, -rows[4][1]), why: 'Read the pH at the half-equivalence point, not at the equivalence point.' }], 0.03) });
      vals = { read: true, rows: rows, pk: pkRead, K: Kread, final: Kread };
      sol.push('Equivalence: ' + fmt(Ca, 3) + ' M × ' + fmt(Va, 3) + ' mL ÷ ' + fmt(Ct, 3) + ' M = ' + fmt(Veq, 3) + ' mL; half of it is ' + fmt(half, 3) + ' mL.');
      sol.push('The reading at ' + F(rows[2][0], 2) + ' mL is pH ' + F(pkRead, 2) + ': there [' + p.HA + '] = [' + p.A + '], so pK<sub>a</sub> = ' + F(pkRead, 2) + '.');
      sol.push(p.isB ? 'K<sub>b</sub> of ' + p.A + ' = 10<sup>−(14.00 − ' + F(pkRead, 2) + ')</sup> = ' + fmt(Kread, 2) + '.' : 'K<sub>a</sub> = 10<sup>−' + F(pkRead, 2) + '</sup> = ' + fmt(Kread, 2) + '.');
    } else {
      steps.push({ key: 'phhalf', kind: 'num', label: 'pH at the half-equivalence point', hint: 'Half the ' + (p.isB ? 'base' : 'acid') + ' converted: [' + p.HA + '] = [' + p.A + '], so pH = pK<sub>a</sub> of ' + p.HA + '. ' + p.pkaHint, d: 2, practice: '5.F',
        cell: phCell(p.pKa, p.pK2, (p.isB ? [{ value: p.pKb, why: 'That is pK<sub>b</sub>. The pH at half-equivalence is pK<sub>a</sub> of ' + p.HA + ' = 14.00 − pK<sub>b</sub>.' }] : [{ value: Math.log10(p.Ka), why: 'pK<sub>a</sub> = −log K<sub>a</sub>: a positive number.' }]).concat([{ value: -Math.log(p.Ka), why: 'Use log (base 10), not ln.' }, { value: M.titration.pH(sys, Veq), why: 'That is the pH at the equivalence point.' }])) });
      // then the pH at another volume in the buffer region: the ratio from the volumes (moles of titrant used)
      var fx = r() < 0.5 ? 0.12 + 0.3 * r() : 0.58 + 0.3 * r(), Vx = sg(Veq * fx, 3), qx = p.isB ? (Veq - Vx) / Vx : Vx / (Veq - Vx), phx = p.pKa + Math.log10(qx);
      if(Math.abs(Vx - half) < 0.06 * Veq || !(qx >= 0.1 && qx <= 10) || Math.abs(M.titration.pH(sys, Vx) - phx) > 0.02) return null;
      steps.push({ key: 'phx', kind: 'num', label: 'pH after ' + fmt(Vx, 3) + ' mL of ' + tit, hint: 'Moles of ' + tit + ' added turn that much ' + (p.isB ? p.A + ' into ' + p.HA : p.HA + ' into ' + p.A) + '; the volumes are in proportion to the moles, so ratio = ' + (p.isB ? '(V<sub>eq</sub> − V) / V' : 'V / (V<sub>eq</sub> − V)') + '.', d: 2, practice: '5.F',
        cell: phCell(phx, (function(){ var Ve = sg(Veq, 3), q2 = p.isB ? (Ve - Vx) / Vx : Vx / (Ve - Vx), a1 = p.pK2 + Math.log10(qx), a2 = p.pK2 + Math.log10(q2); return Math.abs(a2 - phx) > Math.abs(a1 - phx) ? a2 : a1; })(), [{ value: p.pKa - Math.log10(qx), why: 'The ratio is upside down: ' + p.A + ' over ' + p.HA + '. ' + (p.isB ? 'Each mL of HCl turns ' + p.A + ' into ' + p.HA + '.' : 'Each mL of NaOH turns ' + p.HA + ' into ' + p.A + '.') }, { value: p.pKa, why: 'That is the pH at the half-equivalence point; at ' + fmt(Vx, 3) + ' mL the two forms are not equal.' }, { value: p.pKa + Math.log(qx), why: 'Use log (base 10), not ln.' }]) });
      vals = { read: false, pk: p.pKa, Vx: Vx, phx: phx, final: phx };
      sol.push('Equivalence: ' + fmt(Ca, 3) + ' M × ' + fmt(Va, 3) + ' mL ÷ ' + fmt(Ct, 3) + ' M = ' + fmt(Veq, 3) + ' mL; half of it is ' + fmt(half, 3) + ' mL.');
      sol.push('At ' + fmt(half, 3) + ' mL half the ' + (p.isB ? p.A : p.HA) + ' has become ' + (p.isB ? p.HA : p.A) + ', so [' + p.HA + '] = [' + p.A + '] and pH = pK<sub>a</sub> = ' + (p.isB ? '14.00 − ' + F(p.pKb, 2) + ' = ' : '−log(' + fmt(p.Ka, 2) + ') = ') + F(p.pKa, 2) + '.');
      sol.push('At ' + fmt(Vx, 3) + ' mL: ratio [' + p.A + '] / [' + p.HA + '] = ' + (p.isB ? '(' + fmt(Veq, 3) + ' − ' + fmt(Vx, 3) + ') / ' + fmt(Vx, 3) : fmt(Vx, 3) + ' / (' + fmt(Veq, 3) + ' − ' + fmt(Vx, 3) + ')') + ' = ' + fmt(qx, 3) + ', so pH = ' + F(p.pKa, 2) + ' + log(' + fmt(qx, 3) + ') = ' + F(phx, 2) + '.');
    }
    vals.Veq = Veq; vals.half = half; vals.Va = Va; vals.Ca = Ca; vals.Ct = Ct;
    vals.fig = { kind: 'curve', sys: sys, vmax: vmax, Veq: Veq, half: half, tit: tit, rows: rows, isB: p.isB, HA: p.HA, A: p.A };
    return out(ctx, 'half', read ? 'read' : 'given', TOPIC.half, text, steps, sol, vals);
  }

  /* ---- choose: the buffer whose pKa is nearest the target, then the ratio and the mix */
  function pairLabel(p){ return p.HA + ' / ' + p.A; }
  function chooseTry(r, ctx, p, pool){
    var off = (r() < 0.5 ? -1 : 1) * (0.06 + 0.8 * r()), target = M.round(p.pKa + off, 2), gap = Math.abs(target - p.pKa);
    if(target < 2.5 || target > 11.5) return null;
    var others = pool.map(pair).filter(function(q){ return q.id !== p.id && Math.abs(q.pKa - target) >= gap + 0.5; });
    if(others.length < 3) return null;
    var picked;
    var sh = others.slice(); for(var i = sh.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)); var t = sh[i]; sh[i] = sh[j]; sh[j] = t; }
    picked = sh.slice(0, 3);
    var cands = [p].concat(picked);
    // the order the table lists them in: by name (never by pKa, so the table's order gives nothing away)
    var list = cands.slice().sort(function(a, b){ return a.name < b.name ? -1 : 1; });
    var rat = Math.pow(10, target - p.pKa), VA = 100 * rat / (1 + rat), steps = [], sol = [];
    var text = '<p>You need 100.0 mL of a buffer at pH ' + F(target, 2) + '. On the shelf: 0.100 M solutions of each form of these pairs (25 °C):</p><ul class="bc-list">' +
      list.map(function(q){ return '<li>' + q.name + ': ' + q.kText + '</li>'; }).join('') + '</ul><p>Pick the best pair, then mix its two 0.100 M solutions.</p>';
    steps.push({ key: 'pick', kind: 'choice', label: 'Which pair makes the best buffer at pH ' + F(target, 2) + '?', options: cands.map(pairLabel), correct: 0, practice: '6.F',
      why: cands.map(function(q, k){ var pk = F(q.pKa, 2); return k === 0 ? 'Its pK<sub>a</sub> (' + pk + ') is nearest the target, so the ratio it needs is closest to 1: the most capacity both ways.'
        : 'Its pK<sub>a</sub> is ' + pk + (q.isB ? ' (14.00 − pK<sub>b</sub>)' : '') + ', ' + F(Math.abs(q.pKa - target), 2) + ' from the target' + (Math.abs(q.pKa - target) > 1 ? ': outside its useful range, pK<sub>a</sub> ± 1.' : ': it would work, but less well than a pair with pK<sub>a</sub> nearer ' + F(target, 2) + '.'); }) });
    var pk = pkaStep(p); pk.label = 'pK<sub>a</sub> of ' + p.HA + ' (the pair you picked)';
    steps.push(pk);
    steps.push({ key: 'ratio', kind: 'num', label: 'Ratio [' + p.A + '] / [' + p.HA + '] for pH ' + F(target, 2), hint: 'ratio = 10<sup>(pH − pK<sub>a</sub>)</sup>.', practice: '5.F',
      cell: relCell(rat, Math.pow(10, target - p.pK2), [{ value: 1 / rat, why: 'Upside down: base form over acid form.' }, { value: Math.exp(target - p.pKa), why: 'Undo a base-10 log with 10<sup>x</sup>, not e<sup>x</sup>.' }, { value: target - p.pKa, why: 'That is log(ratio). Raise 10 to that power.' }], 0.03) });
    var VA2 = 100 * Math.pow(10, target - p.pK2) / (1 + Math.pow(10, target - p.pK2));
    steps.push({ key: 'vol', kind: 'num', label: 'mL of 0.100 M ' + p.A + ' in the 100.0 mL (the rest is 0.100 M ' + p.HA + ')', unit: 'mL', hint: 'Same concentrations, so the volumes are in the ratio: V(' + p.A + ') = 100.0 mL × ratio / (1 + ratio).', practice: '5.F',
      cell: numCell(VA, VA2, [{ value: 100 - VA, why: 'That is the volume of ' + p.HA + '. The base form takes ratio / (1 + ratio) of the total.' }, { value: 100 * rat, why: 'The two volumes add to 100.0 mL: V(' + p.A + ') = 100.0 × ratio / (1 + ratio).' }, { value: 50, why: 'Equal volumes give pH = pK<sub>a</sub>, not pH ' + F(target, 2) + '.' }]) });
    sol.push('pK<sub>a</sub> values: ' + cands.slice().sort(function(a, b){ return a.pKa - b.pKa; }).map(function(q){ return q.HA + ' ' + F(q.pKa, 2); }).join(', ') + '. Nearest ' + F(target, 2) + ': ' + p.HA + ' / ' + p.A + '.');
    sol.push('Ratio = 10<sup>(' + F(target, 2) + ' − ' + F(p.pKa, 2) + ')</sup> = ' + fmt(rat, 3) + '.');
    sol.push('V(' + p.A + ') = 100.0 mL × ' + fmt(rat, 3) + ' / ' + fmt(1 + rat, 3) + ' = ' + fmt(VA, 3) + ' mL, and ' + fmt(100 - VA, 3) + ' mL of ' + p.HA + '.');
    return out(ctx, 'choose', 'pick', TOPIC.choose, text, steps, sol, { target: target, ratio: rat, VA: VA, cands: cands.map(function(q){ return q.id; }), final: VA,
      fig: { kind: 'ruler', target: target, cands: cands.map(function(q){ return { id: q.id, HA: q.HA, A: q.A, pKa: q.pKa }; }) } });
  }

  function generate(r, ctx, type, pool){
    var types = ctx.types || ['hh', 'add', 'capacity', 'half', 'choose'];
    type = type && types.indexOf(type) > -1 ? type : r.pick(types);
    var p = pair(ctx), fn = { hh: hhTry, add: addTry, capacity: capTry, half: halfTry, choose: chooseTry }[type];
    for(var t = 0; t < 300; t++){ var x = fn(r, ctx, p, pool || [ctx]); if(x) return x; }
    throw new Error('bufcalc: no problem for ' + ctx.id + ' ' + type);
  }
  M.bufcalc = { pair: pair, react: react, method: method, hhOk: hhOk, generate: generate, two: two, sysOf: sysOf };
})();
