/* Membrane Potential Lab model: CelMath.membranePotentialLab (docs/tools-v2-membrane-potential-lab-brief.md). OWNED BY THIS
   TOOL ONLY. Pure functions, no DOM: the page, the validator (scripts/lib/cellbiology-tool-checks/membrane-potential-lab.mjs)
   and the test run this code. Voltages are inside minus outside, in mV, at 37 °C, as in the Chapter 9 notes.

   A cell is { K: [out, in], Na: [out, in], Cl: [out, in], n: { K, Na, Cl } }: mM, and open channels of each kind (0 to 100).
   Every open channel counts as equally leaky, so n is the relative permeability.

     nernst(ion, out, in)   equilibrium potential (the course's recipe CelCalc.equilibriumMv)
     goldman(cell)          the voltage with no net current; null when no channel is open
     flux(ion, V, out, in, n)   Goldman-Hodgkin-Katz flux of particles, + = out of the cell (relative units)
     chain(cell, V), chainOne(ion, out, in)   why: [{ t, role, say }]
     readMv(text)           a typed voltage; null when blank, NaN when it is not a number
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.CelMath;
  if(!M) return;
  var ION = {
    K: { z: 1, h: 'K<sup>+</sup>', t: 'K⁺', b: 'K', s: '+', name: 'potassium' }, Na: { z: 1, h: 'Na<sup>+</sup>', t: 'Na⁺', b: 'Na', s: '+', name: 'sodium' },
    Cl: { z: -1, h: 'Cl<sup>−</sup>', t: 'Cl⁻', b: 'Cl', s: '−', name: 'chloride' }, Ca: { z: 2, h: 'Ca<sup>2+</sup>', t: 'Ca²⁺', b: 'Ca', s: '2+', name: 'calcium' }
  }, IONS = ['K', 'Na', 'Cl'];
  // how many channels a knob can open (close together at the low end, where a few make a big difference)
  var STOPS = [0, 1, 2, 3, 4, 6, 8, 10, 15, 20, 30, 40, 50, 60, 80, 100];
  // concentrations a knob can set, mM
  var CONC = [1, 1.5, 2, 3, 4, 5, 8, 12, 15, 20, 30, 40, 50, 80, 100, 110, 120, 140, 145, 150], CA_OUT = [0.1, 0.2, 0.5, 1, 1.2, 2, 5], CA_IN = [0.0001, 0.001, 0.01, 0.1, 1];
  function stops(ion, side){ return ion === 'Ca' ? side ? CA_IN : CA_OUT : CONC; }
  function rest(){ return { K: [4, 140], Na: [145, 12], Cl: [110, 8], n: { K: 80, Na: 3, Cl: 0 } }; }
  function clone(c){ return { K: c.K.slice(), Na: c.Na.slice(), Cl: c.Cl.slice(), n: { K: c.n.K, Na: c.n.Na, Cl: c.n.Cl } }; }
  function nernst(ion, out, inn){ return M.Calc().equilibriumMv(ION[ion].z, out, inn); }
  function step10(){ return M.Calc().equilibriumMv(1, 10, 1); }
  function goldman(c){
    var n = c.n; if(!(n.K + n.Na + n.Cl)) return null;
    return step10() * Math.log((n.K * c.K[0] + n.Na * c.Na[0] + n.Cl * c.Cl[1]) / (n.K * c.K[1] + n.Na * c.Na[1] + n.Cl * c.Cl[0])) / Math.LN10;
  }
  function flux(ion, V, out, inn, n){ var u = ION[ion].z * V / (step10() / Math.LN10); return n * (Math.abs(u) < 1e-6 ? inn - out : u * (inn - out * Math.exp(-u)) / (1 - Math.exp(-u))); }

  /* ---- words */
  function mv(v, d){ var s = M.fixed(v, d || 0); return (+s > 0 ? '+' : '') + M.minus(s) + ' mV'; }
  function num(v, d){ var s = M.fixed(v, d || 0); return (+s > 0 ? '+' : '') + M.minus(s); }
  function conc(x){ return String(+x.toFixed(5)); }
  function times(x){ return x >= 100 ? String(M.sig(x, 2)).replace(/\B(?=(\d{3})+$)/g, ',') : M.fmt(x, 2); }
  function chain(c, V){
    var on = IONS.filter(function(k){ return c.n[k] > 0; }).sort(function(a, b){ return c.n[b] - c.n[a]; }), E = function(k){ return num(nernst(k, c[k][0], c[k][1])); };
    if(!on.length) return [{ t: 'every channel is closed', role: 'off' }, { t: 'no ion can cross', role: 'off' }, { t: 'the voltage stays at ' + mv(V), role: 'v' }];
    var g = mv(goldman(c)), a = on[0], b = on[1];
    if(on.length === 1) return [{ t: 'only ' + ION[a].t + ' can cross', role: a }, { t: 'it flows until it is balanced', role: a }, { t: 'settles at ' + g, role: 'v' }];
    if(on.length === 3) return on.map(function(k, i){ return { t: ION[k].t + (i ? ' toward ' : c.n[a] >= 3 * c.n[b] ? ' pulls hardest, toward ' : ' pulls toward ') + E(k), role: k, join: i ? '+' : undefined }; }).concat({ t: 'settles in between, at ' + g, role: 'v' });
    if(c.n[a] >= 3 * c.n[b]) return [{ t: ION[a].t + ' crosses most easily', role: a }, { t: 'it pulls toward ' + E(a), role: a }, { t: (c.n[a] >= 10 * c.n[b] ? 'a little ' : '') + ION[b].t + ' pulls toward ' + E(b), role: b, join: '+' }, { t: 'settles at ' + g, role: 'v' }];
    return [{ t: ION[a].t + ' pulls toward ' + E(a), role: a }, { t: ION[b].t + ' pulls toward ' + E(b), role: b, join: '+' }, { t: 'settles in between, at ' + g, role: 'v' }];
  }
  function chainOne(ion, out, inn){
    var I = ION[ion], E = nernst(ion, out, inn);
    if(Math.abs(out - inn) < 1e-9) return [{ t: 'as much ' + I.t + ' inside as outside', role: ion }, { t: 'nothing pushes it', role: ion }, { t: 'no voltage: 0 mV', role: 'v' }];
    var inside = inn > out, r = inside ? inn / out : out / inn;
    return [{ t: times(r) + ' times more ' + I.t + (inside ? ' inside' : ' outside'), role: ion }, { t: 'a few ions run ' + (inside ? 'out' : 'in'), role: ion }, { t: 'the inside turns ' + (E < 0 ? 'negative' : 'positive'), role: 'v' }, { t: 'balanced at ' + mv(E, 1), role: 'v' }];
  }
  function readMv(raw){
    var s = String(raw == null ? '' : raw).trim().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/millivolts?/i, 'mV').replace(/volts?$/i, 'V'); if(!s) return null;
    var k = 1; if(/mv$/i.test(s)) s = s.slice(0, -2); else if(/v$/i.test(s)){ s = s.slice(0, -1); k = 1000; }
    s = s.replace(',', '.'); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s * k : NaN;
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'nernst', label: 'Equilibrium potential' }, { value: 'drive', label: 'Driving force' }, { value: 'goldman', label: 'Two ions at once' }, { value: 'change', label: 'Predict the change' }, { value: 'patch', label: 'Which ion does it pass?' }, { value: 'make', label: 'Set the voltage' }];
  var TOPIC = 'membrane-potential', TOL = 2;
  function concs(ion, out, inn){ return conc(out) + ' mM ' + ION[ion].h + ' outside and ' + conc(inn) + ' mM inside'; }
  function log(x){ return Math.log(x) / Math.LN10; }
  function eqWork(ion, out, inn){ // one line of working
    var z = ION[ion].z, l = log(out / inn), f = z === 1 ? '61.5' : z === -1 ? '−61.5' : '30.8';
    return f + ' × log(' + conc(out) + ' / ' + conc(inn) + ') = ' + f + ' × ' + (l < 0 ? '(' + M.minus(M.fixed(l, 2)) + ')' : M.fixed(l, 2)) + ' = ' + mv(nernst(ion, out, inn));
  }
  function slips(key, list){ return list.filter(function(m){ return isFinite(m.value) && Math.abs(m.value - key) > 2.2 * TOL; }); }
  var POOL = { K: [[2, 3, 4, 4.5, 5, 6, 8, 10, 15], [100, 110, 120, 130, 140, 150]], Na: [[100, 110, 120, 130, 140, 145, 150], [5, 8, 10, 12, 14, 15, 20]], Cl: [[100, 105, 110, 115, 120, 130], [4, 5, 8, 10, 15, 20, 30]], Ca: [[1, 1.2, 1.5, 2, 2.5], [0.0001, 0.0002, 0.0005, 0.001]] };
  function pickIon(r, lipo){ // an ion with its two concentrations; a liposome may hold them either way round
    for(;;){
      var ion = r.pick(['K', 'Na', 'Cl', 'K', 'Na', 'Cl', 'Ca']), out = r.pick(POOL[ion][0]), inn = r.pick(POOL[ion][1]);
      if(lipo && ion !== 'Ca' && r() < 0.6){ var t = out; out = inn; inn = t; }
      if(Math.abs(nernst(ion, out, inn)) >= 25) return { ion: ion, out: out, inn: inn };
    }
  }
  function base(type, o){ o.type = type; o.topic = TOPIC; return o; }
  var GEN = {
    nernst: function(r){
      var lipo = r() < 0.5, q = pickIon(r, lipo), I = ION[q.ion], E = nernst(q.ion, q.out, q.inn);
      return base('nernst', { one: { ion: q.ion, out: q.out, inn: q.inn }, key: E, practice: '4', level: 'apply', diff: I.z === 1 ? 2 : 3,
        text: (lipo ? 'A liposome' : 'A cell') + ' at 37 °C has ' + concs(q.ion, q.out, q.inn) + '. What is the equilibrium potential of ' + I.h + '?', todo: 'Type it in mV, inside minus outside. Include the sign.',
        slips: slips(E, [
          { value: nernst(q.ion, q.inn, q.out), why: 'The size is right and the sign is not. ' + (I.z < 0 ? 'Outside goes on top, and the charge of ' + I.h + ' is −1, which turns the sign around.' : 'Outside goes on top of the ratio.') },
          { value: E * I.z, why: 'You left out the charge. Divide 61.5 by z, which is ' + (I.z < 0 ? '−1' : '+' + I.z) + ' here.' },
          { value: E * Math.LN10, why: 'That uses the natural log. 61.5 goes with the ordinary log (base 10).' }, { value: E * 59.16 / step10(), why: 'That uses 59, the number for 25 °C. At 37 °C it is 61.5.' }]),
        hints: ['Use E = (61.5 / z) × log(outside / inside). For ' + I.h + ', z = ' + (I.z < 0 ? '−1' : '+' + I.z) + '.', 'The ratio is ' + conc(q.out) + ' / ' + conc(q.inn) + ', and its log is about ' + M.minus(M.fixed(log(q.out / q.inn), 2)) + '.'],
        solution: ['z = ' + (I.z < 0 ? '−1' : '+' + I.z) + ', and outside goes on top.', 'E = ' + eqWork(q.ion, q.out, q.inn) + '.', 'Check the sign: ' + I.h + ' is higher ' + (q.inn > q.out ? 'inside' : 'outside') + ' and has a ' + (I.z < 0 ? 'negative' : 'positive') + ' charge, so a ' + (E < 0 ? 'negative' : 'positive') + ' inside holds it in place.'] });
    },
    drive: function(r){
      for(;;){
        var q = pickIon(r, false), I = ION[q.ion], E = nernst(q.ion, q.out, q.inn), V = r.pick([-90, -80, -75, -72, -70, -65, -60, -50, -40, -20, 10, 20, 30, 40]), Er = Math.round(E), D = V - E;
        if(Math.abs(D) < 12) continue;
        var out = D * I.z > 0;
        return base('drive', { one: { ion: q.ion, out: q.out, inn: q.inn, hold: V }, key: { mv: D, dir: out ? 'out' : 'in' }, practice: '4', level: 'analyze', diff: 3,
          text: 'A cell at 37 °C sits at ' + mv(V) + '. It has ' + concs(q.ion, q.out, q.inn) + '. What is the driving force on ' + I.h + ', and which way does it flow through an open channel?', todo: 'Driving force = membrane potential minus equilibrium potential.',
          slips: slips(D, [{ value: E - V, why: 'That is the equilibrium potential minus the membrane potential. Take them in the other order.' }, { value: V + E, why: 'Subtracting a negative number adds it. Subtracting a positive one makes the result more negative.' }, { value: E, why: 'That is the equilibrium potential. Now take it away from the membrane potential.' }, { value: V - nernst(q.ion, q.inn, q.out), why: 'Your equilibrium potential has the wrong sign.' }, { value: V - E * I.z, why: 'Your equilibrium potential leaves out the charge of ' + I.h + '.' }]),
          hints: ['First find the equilibrium potential of ' + I.h + ' from its concentrations.', 'It is ' + mv(E) + '. Take that away from ' + mv(V) + '. ' + (I.z < 0 ? 'For a negative ion, a positive driving force means inward flow.' : 'For a positive ion, a positive driving force means outward flow.')],
          solution: ['E = ' + eqWork(q.ion, q.out, q.inn) + '.', 'Driving force = ' + M.minus(V) + ' − (' + num(Er) + ') = ' + mv(V - Er) + '.', 'It is ' + (D > 0 ? 'positive' : 'negative') + ' and the ion is ' + (I.z < 0 ? 'negative' : 'positive') + ', so ' + I.h + ' flows ' + (out ? 'out of' : 'into') + ' the cell.'] });
      }
    },
    goldman: function(r){
      for(;;){
        var c = cellOf(r); c.n = { K: r.pick([100, 80, 50, 40, 20, 10, 4, 2]), Na: r.pick([1, 2, 4, 8, 10, 20, 40, 100]), Cl: 0 };
        var p = c.n.Na / c.n.K, V = goldman(c), EK = nernst('K', c.K[0], c.K[1]), EN = nernst('Na', c.Na[0], c.Na[1]); if(p < 0.0099 || p > 50 || Math.abs(V) < 12) continue;
        var a = p * c.Na[0], b = p * c.Na[1], P = M.fmt(p, 3), top = c.K[0] + a, bot = c.K[1] + b;
        return base('goldman', { cell: c, key: V, practice: '4', level: 'apply', diff: 3,
          text: 'A patch of membrane at 37 °C has ' + c.n.K + ' open K<sup>+</sup> channel' + (c.n.K === 1 ? '' : 's') + ' and ' + c.n.Na + ' open Na<sup>+</sup> channel' + (c.n.Na === 1 ? '' : 's') + ', all equally leaky. The cell has ' + concs('K', c.K[0], c.K[1]) + ', and ' + concs('Na', c.Na[0], c.Na[1]) + '. Where does the voltage settle?', todo: 'Use the Goldman equation. Type the answer in mV, with its sign.',
          slips: slips(V, [{ value: -V, why: 'The size is right and the sign is not. Outside goes on top of the ratio.' }, { value: step10() * log((c.K[0] + c.Na[0]) / (c.K[1] + c.Na[1])), why: 'That gives both ions the same say. Multiply the Na<sup>+</sup> terms by p = ' + P + '.' }, { value: step10() * log((c.K[0] + c.Na[0] / p) / (c.K[1] + c.Na[1] / p)), why: 'You turned p over. It is Na<sup>+</sup> channels divided by K<sup>+</sup> channels.' }, { value: (EK + EN) / 2, why: 'That is halfway between the two equilibrium potentials. The ion that crosses more easily pulls harder.' }, { value: (EK + p * EN) / (1 + p), why: 'That averages the two voltages. The Goldman equation adds up the concentrations first, then takes one log.' }, { value: EK, why: 'That is the value for K<sup>+</sup> alone. Na<sup>+</sup> crosses too.' }, { value: EN, why: 'That is the value for Na<sup>+</sup> alone. K<sup>+</sup> crosses too.' }]),
          hints: ['p is how easily Na<sup>+</sup> crosses compared with K<sup>+</sup>: ' + c.n.Na + ' / ' + c.n.K + ' = ' + P + '.', 'V = 61.5 × log of (K<sup>+</sup> outside + p × Na<sup>+</sup> outside) over (K<sup>+</sup> inside + p × Na<sup>+</sup> inside). The top is ' + M.fmt(top, 3) + ' and the bottom is ' + M.fmt(bot, 3) + '.'],
          solution: ['p = ' + c.n.Na + ' / ' + c.n.K + ' = ' + P + '.', 'Top: ' + conc(c.K[0]) + ' + ' + P + ' × ' + conc(c.Na[0]) + ' = ' + M.fmt(top, 3) + '. Bottom: ' + conc(c.K[1]) + ' + ' + P + ' × ' + conc(c.Na[1]) + ' = ' + M.fmt(bot, 3) + '.', 'V = 61.5 × log(' + M.fmt(top, 3) + ' / ' + M.fmt(bot, 3) + ') = ' + mv(V) + '.', 'It lies between ' + mv(EK) + ' (K<sup>+</sup>) and ' + mv(EN) + ' (Na<sup>+</sup>), as it must.'] });
      }
    },
    change: function(r){
      for(;;){
        var a = cellOf(r); a.n = { K: r.pick([80, 80, 60, 100]), Na: r.pick([2, 3, 4]), Cl: 0 }; if(r() < 0.35) a.Cl[1] = r.pick([4, 30]);
        var ch = r.pick(CHANGES), b = clone(a); ch.f(b, r); var V0 = goldman(a), V1 = goldman(b), d = V1 - V0; if(V0 > -58) continue;
        var key = Math.abs(d) <= 4 ? 'same' : d < 0 ? 'more' : V1 > 0 ? 'above' : 'less';
        if(Math.abs(d) > 4 && Math.abs(d) < 8 || Math.abs(V1) < 10) continue;
        var tell = ch.why(a, b);
        return base('change', { cell: a, after: b, change: ch.id, key: key, answer: key, before: V0, now: V1, practice: '6', level: 'analyze', diff: 2,
          text: 'A cell at 37 °C rests at ' + mv(V0) + '. ' + a.n.K + ' K<sup>+</sup> channels and ' + a.n.Na + ' Na<sup>+</sup> channels are open, and no Cl<sup>−</sup> channels. ' + ch.t(a, b) + ' Where does the voltage go?', todo: 'The concentrations are on the picture. Estimate which value pulls harder now.',
          options: OPT.map(function(o){ return { key: o[0], t: o[1] }; }),
          hints: ['Ask two things: did the push on an ion that <b>can</b> cross change, and did the number of open channels change?', tell],
          solution: [tell, 'Before: ' + mv(V0) + '. After: ' + mv(V1) + '. ' + (key === 'same' ? 'That is almost no change.' : key === 'more' ? 'That is more negative.' : key === 'less' ? 'That is less negative, a depolarization.' : 'The inside is now positive.')] });
      }
    },
    patch: function(r){
      for(;;){
        var c = cellOf(r); c.Cl = [r.pick([100, 110, 120, 130]), r.pick([15, 20, 30, 40, 50])]; c.n = { K: 0, Na: 0, Cl: 0 };
        var v = { K: nernst('K', c.K[0], c.K[1]), Na: nernst('Na', c.Na[0], c.Na[1]), Cl: nernst('Cl', c.Cl[0], c.Cl[1]), KNa: step10() * log((c.K[0] + c.Na[0]) / (c.K[1] + c.Na[1])) }, ks = Object.keys(v);
        if(ks.some(function(x, i){ return ks.some(function(y, j){ return j > i && Math.abs(v[x] - v[y]) < 15; }); })) continue;
        var key = r.pick(ks), V = Math.round(v[key]), N = { K: 'K<sup>+</sup> only', Na: 'Na<sup>+</sup> only', Cl: 'Cl<sup>−</sup> only', KNa: 'K<sup>+</sup> and Na<sup>+</sup> equally well' };
        return base('patch', { cell: c, V: V, answer: key, key: key, values: v, practice: '5', level: 'analyze', diff: 3,
          text: 'A patch clamp holds the voltage and records the current through one open channel at 37 °C. The current is zero at ' + mv(V) + '. Which ions does this channel pass?', todo: 'The concentrations are on the picture.',
          options: ks.map(function(k){ return { key: k, t: N[k] }; }),
          hints: ['The current is zero where the ions that pass are balanced. Work out that voltage for each choice.', 'K<sup>+</sup>: ' + mv(v.K) + '. Na<sup>+</sup>: ' + mv(v.Na) + '. Now do the other two. For K<sup>+</sup> and Na<sup>+</sup> together, add them up on each side.'],
          solution: ['K<sup>+</sup>: ' + eqWork('K', c.K[0], c.K[1]) + '.', 'Na<sup>+</sup>: ' + eqWork('Na', c.Na[0], c.Na[1]) + '.', 'Cl<sup>−</sup>: ' + eqWork('Cl', c.Cl[0], c.Cl[1]) + '.', 'Both K<sup>+</sup> and Na<sup>+</sup>: 61.5 × log(' + conc(c.K[0] + c.Na[0]) + ' / ' + conc(c.K[1] + c.Na[1]) + ') = ' + mv(v.KNa) + '.'] });
      }
    },
    make: function(r){
      var c = cellOf(r); if(r() < 0.4) c.Cl[1] = r.pick([4, 30]); c.n = { K: 80, Na: 3, Cl: 0 };
      var T = r.pick([-50, -45, -40, -30, -25, -20, -10, 0, 10, 20, 30, 40, 50]), from = goldman(c), EK = nernst('K', c.K[0], c.K[1]), EN = nernst('Na', c.Na[0], c.Na[1]);
      // one way to do it, for "Show the answer": the K and Na stops that land closest, with the most channels open
      var best = null; STOPS.forEach(function(k){ STOPS.forEach(function(n){ var q = clone(c); q.n = { K: k, Na: n, Cl: 0 }; var V = goldman(q); if(V == null || !k || !n) return; var e = Math.max(0, Math.abs(V - T) - 2) * 100 - (k + n) / 100; if(!best || e < best.e) best = { e: e, n: q.n, V: V }; }); });
      return base('make', { cell: c, target: T, tol: 5, way: best.n, wayV: best.V, key: T, practice: '6', level: 'analyze', diff: 2,
        text: 'This cell rests at ' + mv(from) + '. Open and close channels until the voltage settles at ' + mv(T) + ', give or take 5 mV.', todo: 'Set the channels on the picture, then press Check.',
        hints: ['K<sup>+</sup> pulls toward ' + mv(EK) + ' and Na<sup>+</sup> toward ' + mv(EN) + '. What counts is how many channels of one are open for each of the other.', 'Try about ' + best.n.K + ' K<sup>+</sup> channels and ' + best.n.Na + ' Na<sup>+</sup> channels.'],
        solution: ['K<sup>+</sup> alone would give ' + mv(EK) + ', and Na<sup>+</sup> alone ' + mv(EN) + '.', best.n.K + ' K<sup>+</sup> and ' + best.n.Na + ' Na<sup>+</sup> channels settle at ' + mv(best.V) + '.', 'Only the ratio matters: half as many of both gives the same voltage.'] });
    }
  };
  function cellOf(r){ return { K: [r.pick([3, 4, 4.5, 5, 6]), r.pick([120, 130, 140, 150])], Na: [r.pick([130, 140, 145, 150]), r.pick([8, 10, 12, 14, 15])], Cl: [r.pick([105, 110, 115, 120]), r.pick([7, 8, 9])], n: { K: 80, Na: 3, Cl: 0 } }; }
  var OPT = [['more', 'It becomes more negative'], ['same', 'It hardly moves (less than 5 mV)'], ['less', 'It becomes less negative but stays below 0'], ['above', 'It rises above 0']];
  function e(k, c){ return mv(nernst(k, c[k][0], c[k][1])); }
  var KH = ION.K.h, NH = ION.Na.h, CH = ION.Cl.h;
  var CHANGES = [
    { id: 'spike', f: function(b){ b.n.Na = 100; b.n.K = 4; }, t: function(){ return 'Now 100 ' + NH + ' channels open, and all but 4 of the ' + KH + ' channels close.'; }, why: function(a, b){ return NH + ' now crosses most easily, so the voltage goes toward ' + e('Na', b) + '.'; } },
    { id: 'blockK', f: function(b){ b.n.K = 0; }, t: function(){ return 'A poison closes every ' + KH + ' channel.'; }, why: function(a, b){ return 'Only the few ' + NH + ' channels are left. However few they are, ' + NH + ' is now the only ion that can cross, so it goes to its own value, ' + e('Na', b) + '.'; } },
    { id: 'someNa', f: function(b){ b.n.Na = 20; }, t: function(){ return 'Now 20 ' + NH + ' channels are open.'; }, why: function(a, b){ return NH + ' pulls harder toward ' + e('Na', b) + ', but ' + KH + ' still crosses more easily.'; } },
    { id: 'blockNa', f: function(b){ b.n.Na = 0; }, t: function(){ return 'A drug closes every ' + NH + ' channel.'; }, why: function(a, b){ return 'Nothing pulls against ' + KH + ' any more, so the voltage goes all the way to its value, ' + e('K', b) + '.'; } },
    { id: 'openCl', f: function(b){ b.n.Cl = 100; }, t: function(){ return 'Now 100 ' + CH + ' channels open.'; }, why: function(a, b){ return CH + ' pulls toward its own value, ' + e('Cl', b) + '. Compare that with where the cell already is.'; } },
    { id: 'highK', f: function(b){ b.K[0] = 40; }, t: function(a){ return 'The ' + KH + ' outside rises from ' + conc(a.K[0]) + ' to 40 mM.'; }, why: function(a, b){ return KH + ' crosses most easily, and its equilibrium potential moves from ' + e('K', a) + ' to ' + e('K', b) + '. The voltage follows.'; } },
    { id: 'lowK', f: function(b){ b.K[0] = 0.5; }, t: function(a){ return 'The ' + KH + ' outside falls from ' + conc(a.K[0]) + ' to 0.5 mM.'; }, why: function(a, b){ return 'The equilibrium potential of ' + KH + ' moves from ' + e('K', a) + ' to ' + e('K', b) + '. The voltage goes the same way, less far, because ' + NH + ' leaks in.'; } },
    { id: 'lowNa', f: function(b){ b.Na[0] = 15; }, t: function(a){ return 'The ' + NH + ' outside is cut from ' + conc(a.Na[0]) + ' to 15 mM.'; }, why: function(a, b){ return 'Less ' + NH + ' leaks in, so it pulls less against ' + KH + '. The voltage moves toward ' + e('K', b) + '.'; } },
    { id: 'naIn', f: function(b){ b.Na[1] = 30; }, t: function(a){ return 'The ' + NH + ' inside rises from ' + conc(a.Na[1]) + ' to 30 mM.'; }, why: function(){ return 'Hardly any ' + NH + ' can cross, and the little that leaks still comes from the high side outside. ' + KH + ' still sets the voltage.'; } },
    { id: 'clOut', f: function(b){ b.Cl[0] = 10; }, t: function(a){ return 'The ' + CH + ' outside is cut from ' + conc(a.Cl[0]) + ' to 10 mM.'; }, why: function(){ return 'No ' + CH + ' channel is open. An ion that cannot cross has no say, whatever its gradient.'; } },
    { id: 'pump', f: function(){}, t: function(){ return 'A drug stops the sodium-potassium pump, and you read the voltage one second later.'; }, why: function(){ return 'The pump builds the gradients, and in one second they hardly run down. Its own charge movement adds only a few mV.'; } },
    { id: 'fewerK', f: function(b){ b.n.K = 15; }, t: function(){ return 'A drug closes all but 15 of the ' + KH + ' channels.'; }, why: function(a, b){ return KH + ' pulls less hard, so the same few ' + NH + ' channels count for more. ' + KH + ' still crosses more easily.'; } }
  ];

  function generate(r, type){ var t = type || r.pick(TYPES).value, p = GEN[t](r); if(p.options){ if(t === 'patch') p.options = M.shuffle(r, p.options); } return p; }
  function numeric(key, sl, raw, none){
    var x = readMv(raw); if(x == null) return { blank: true, why: [none || 'Type a voltage in mV.'] }; if(isNaN(x)) return { blank: true, why: ['Type one number, such as −61.5.'] };
    if(Math.abs(x - key) <= TOL) return { ok: true, why: [] };
    if(Math.abs(x * 1000 - key) <= TOL) return { ok: false, why: ['That looks like volts. Multiply by 1000 to get mV.'] };
    var s = sl.filter(function(m){ return Math.abs(x - m.value) <= TOL; })[0]; if(s) return { ok: false, why: [s.why] };
    if(Math.abs(x - key) <= 2.2 * TOL) return { ok: false, why: ['Close. Keep two decimals in the log, and round at the end.'] };
    return { ok: false, why: [''] };
  }
  function check(p, a){
    if(p.type === 'nernst'){ var g = numeric(p.key, p.slips, a); if(!g.ok && !g.why[0]) g.why = ['Not yet. Write the ratio with outside on top, take its log, and multiply by 61.5 / z.']; return g; }
    if(p.type === 'goldman'){ g = numeric(p.key, p.slips, a); if(!g.ok && !g.why[0]) g.why = ['Not yet. Work out the top and the bottom of the ratio first, with p in front of both Na<sup>+</sup> terms.']; return g; }
    if(p.type === 'drive'){
      a = a || {}; g = numeric(p.key.mv, p.slips, a.mv, 'Type the driving force in mV.'); if(g.blank) return g; if(!a.dir) return { blank: true, why: ['Choose which way the ion flows.'] };
      var w = [], d = a.dir === p.key.dir, neg = ION[p.one.ion].z < 0; if(!g.ok) w.push(g.why[0] || 'The driving force is not right yet. Find the equilibrium potential first, then take it away from the membrane potential.');
      if(!d) w.push('The direction is not right. ' + (neg ? 'This ion is negative, so a positive driving force sends it in and a negative one sends it out.' : 'For a positive ion, a positive driving force means out and a negative one means in.'));
      return { ok: g.ok && d, why: w, bad: { mv: !g.ok, dir: !d } };
    }
    if(p.type === 'make'){
      var V = a ? goldman(a) : null; if(V == null) return { ok: false, V: null, why: ['Every channel is closed. No ion can cross, so nothing can move the voltage. Open some.'] };
      if(Math.abs(V - p.target) <= p.tol) return { ok: true, V: V, why: [] };
      return { ok: false, V: V, why: ['It settles at ' + mv(V) + ', and you want ' + mv(p.target) + '. ' + (V < p.target ? 'Make it less negative: open more Na<sup>+</sup> channels, or close K<sup>+</sup> channels.' : 'Make it more negative: open more K<sup>+</sup> channels, or close Na<sup>+</sup> channels.')] };
    }
    if(!a) return { blank: true, why: ['Choose an answer.'] };
    if(a === p.answer) return { ok: true, why: [] };
    if(p.type === 'patch') return { ok: false, why: ['With that channel the current would be zero at ' + mv(p.values[a]) + ', not at ' + mv(p.V) + '.'] };
    return { ok: false, why: [p.key === 'same' ? 'Something changed, but does it change what the ions that can cross are doing? Look at which channels are open.' : a === 'same' ? 'It does move. Look at what changed for an ion that can cross.' : p.now < p.before === (a === 'more') ? 'The direction is right. Now ask how far: which ion crosses most easily after the change?' : 'It goes the other way. Find the value each ion pulls toward, then ask which one pulls harder than before.'] };
  }
  M.register('membranePotentialLab', { ION: ION, IONS: IONS, STOPS: STOPS, stops: stops, rest: rest, clone: clone, nernst: nernst, goldman: goldman, flux: flux, mv: mv, num: num, conc: conc, chain: chain, chainOne: chainOne, readMv: readMv, TYPES: TYPES, TOL: TOL, CHANGES: CHANGES, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
