/* Titration Lab: the model and the problems (GchMath.titrationLab). Pure functions, no DOM.
   docs/tools-v2-titration-lab-brief.md. OWNED BY THIS TOOL ONLY.

   A titration is { kind, pKa, C, V, Ct }: kind 'sa' (strong acid with NaOH), 'wa' (weak acid with NaOH) or 'wb' (weak base with HCl;
   pKa is that of its conjugate acid), C and V (mL) of the sample, Ct of the titrant. pH solves the full charge balance at 25 °C.
   What the flask holds comes from the reaction in moles, which goes to the end: HA + OH- -> A- + H2O. */
(function(G){
  'use strict';
  var M = G.GchMath, KW = 1e-14, N = 20; // N drawn particles stand for the whole sample

  /* ---- the three flasks of Explore: 25.0 mL of 0.100 M with 0.100 M titrant, so one drawn particle is 0.125 mmol */
  var FLASKS = [
    { value: 'wa', label: 'Weak acid', kind: 'wa', pKa: -Math.log10(1.8e-5), name: 'acetic acid', HA: 'CH_3COOH', A: 'CH_3COO^-', ha: 'acetic acid', a: 'acetate', tit: 'NaOH' },
    { value: 'sa', label: 'Strong acid', kind: 'sa', pKa: null, name: 'hydrochloric acid', HA: 'H_3O^+', A: 'Cl^-', ha: 'H₃O⁺', a: 'Cl⁻', tit: 'NaOH' },
    { value: 'wb', label: 'Weak base', kind: 'wb', pKa: 14 + Math.log10(1.8e-5), name: 'ammonia', HA: 'NH_4^+', A: 'NH_3', ha: 'ammonium', a: 'ammonia', tit: 'HCl' }
  ];
  function sys(v){ var f = FLASKS.filter(function(q){ return q.value === v; })[0]; return { kind: f.kind, pKa: f.pKa, C: 0.1, V: 25, Ct: 0.1, f: f }; }
  var VMAX = 37.5;
  function veq(s){ return s.C * s.V / s.Ct; }
  function pH(s, v){
    var tot = s.V + v, n = s.C * s.V / tot, t = s.Ct * v / tot, Ka = s.kind === 'sa' ? null : Math.pow(10, -s.pKa), lo = -2, hi = 16, i, m, h, q;
    for(i = 0; i < 70; i++){ m = (lo + hi) / 2; h = Math.pow(10, -m); // q > 0: too much positive charge, so the pH must be higher
      q = s.kind === 'sa' ? h + t - KW / h - n : s.kind === 'wa' ? h + t - KW / h - n * Ka / (Ka + h) : h + n * h / (h + Ka) - KW / h - t; if(q > 0) lo = m; else hi = m; } return (lo + hi) / 2;
  }
  /* What is in the flask, in shares of the sample: left (not yet reacted), made, extra (titrant with nothing to react with). */
  function has(s, v){ var x = v / veq(s); return { left: Math.max(0, 1 - x), made: Math.min(1, x), extra: Math.max(0, x - 1) }; }
  /* The same in N drawn particles. The last one goes only at the equivalence point, the first extra one comes right after it. */
  function drawn(s, v){ var x = v / veq(s) * N, k = Math.min(N, Math.floor(x + 1e-9)), e = Math.max(0, Math.ceil(x - N - 1e-9)); return { left: N - k, made: k, extra: e }; }
  function stage(s, v){ var x = v / veq(s); return x < 1e-9 ? 'start' : Math.abs(x - 1) < 1e-6 ? 'eq' : x > 1 ? 'after' : Math.abs(x - 0.5) < 1e-6 && s.kind !== 'sa' ? 'half' : 'between'; }

  function f1(v){ return M.fixed(v, 1); }
  function f2(v){ return M.minus(M.fixed(v, 2)); }
  function chain(st, v){
    var s = sys(st), d = drawn(s, v), g = stage(s, v), p = f2(pH(s, v)), sa = st === 'sa', wb = st === 'wb', L = wb ? 'NH₃' : sa ? 'H₃O⁺' : 'CH₃COOH', R = wb ? 'NH₄⁺' : 'CH₃COO⁻', x = v / veq(s);
    if(sa){
      if(g === 'start') return [{ t: 'Full of H₃O⁺', role: 'l' }, { t: 'pH ' + p, role: 'ph' }];
      if(g === 'eq') return [{ t: 'No acid left, no base extra', role: 'r' }, { t: 'only Na⁺ and Cl⁻: pH 7.00', role: 'ph' }];
      if(g === 'after') return [{ t: 'Extra OH⁻', role: 'x' }, { t: 'pH ' + p, role: 'ph' }];
      return x > 0.89 ? [{ t: 'Almost no H₃O⁺ left', role: 'l' }, { t: 'one tenth as much adds 1 to the pH', role: 'off' }] : [{ t: d.left + ' of 20 H₃O⁺ left', role: 'l' }, { t: 'still plenty, so the pH creeps: ' + p, role: 'ph' }];
    }
    if(g === 'start') return [{ t: 'Only ' + L, role: 'l' }, { t: (wb ? 'a weak base' : 'a weak acid') + ': pH ' + p, role: 'ph' }];
    if(g === 'half') return [{ t: '10 ' + L, role: 'l' }, { t: '10 ' + R, role: 'r', join: '+' }, { t: 'equal, so pH = pKa = ' + p, role: 'ph' }];
    if(g === 'eq') return [{ t: 'Only ' + R, role: 'r' }, { t: (wb ? 'a weak acid' : 'a weak base') + ': pH ' + p + ', not 7', role: 'ph' }];
    if(g === 'after') return [{ t: (wb ? 'Extra H₃O⁺' : 'Extra OH⁻') + ' next to ' + R, role: 'x' }, { t: 'the strong one decides: pH ' + p, role: 'ph' }];
    if(x > 0.94) return [{ t: 'The last ' + L + ' is going', role: 'l' }, { t: 'the buffer gives way, the pH ' + (wb ? 'drops' : 'jumps'), role: 'ph' }];
    if(!d.made) return [{ t: 'The first ' + (wb ? 'acid' : 'base') + ' goes in', role: 'x' }, { t: 'it makes some ' + R + ': pH ' + p, role: 'ph' }];
    return [{ t: d.left + ' ' + L, role: 'l' }, { t: d.made + ' ' + R, role: 'r', join: '+' }, { t: 'a buffer, so the pH ' + (wb ? 'falls' : 'climbs') + ' slowly: ' + p, role: 'ph' }];
  }
  // acids of the notes, for the second tab: how weak is this one?
  var LIKE = [['hydrofluoric acid', 3.19], ['formic acid', 3.74], ['benzoic acid', 4.20], ['acetic acid', 4.74], ['hypochlorous acid', 7.54], ['the ammonium ion', 9.25]];
  function like(pKa){ var b = LIKE.reduce(function(m, q){ return Math.abs(q[1] - pKa) < Math.abs(m[1] - pKa) ? q : m; }); return Math.abs(b[1] - pKa) < 0.26 ? b[0] : ''; }
  function weak(pKa){ return { kind: 'wa', pKa: pKa, C: 0.1, V: 25, Ct: 0.1 }; }
  function chainWeak(pKa){ var s = weak(pKa), k = pKa > 4.76 ? 1 : pKa < 4.66 ? -1 : 0; return [{ t: k > 0 ? 'Weaker acid, stronger base A⁻' : k ? 'Stronger acid, weaker base A⁻' : 'Weak acid, weak base A⁻', role: 'l' }, { t: 'pH ' + f2(pH(s, 25)) + ' at the jump, still 25.0 mL', role: 'r' }]; }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'flask', label: 'What is in the flask?' }, { value: 'spot', label: 'Find the point' }, { value: 'plan', label: 'Which calculation?' }, { value: 'ph', label: 'Work out the pH' }, { value: 'read', label: 'Read the curve' }, { value: 'two', label: 'Compare two curves' }];
  var AC = [['acetic acid', 'CH_3COOH', 'CH_3COO^-', 1.8e-5], ['formic acid', 'HCOOH', 'HCOO^-', 1.8e-4], ['benzoic acid', 'C_6H_5COOH', 'C_6H_5COO^-', 6.3e-5], ['hydrofluoric acid', 'HF', 'F^-', 6.4e-4], ['hypochlorous acid', 'HClO', 'ClO^-', 2.9e-8]];
  var BA = [['ammonia', 'NH_3', 'NH_4^+', 1.8e-5], ['methylamine', 'CH_3NH_2', 'CH_3NH_3^+', 4.4e-4], ['pyridine', 'C_5H_5N', 'C_5H_5NH^+', 1.7e-9]];
  var STR = [['hydrochloric acid', 'HCl', 'Cl^-'], ['nitric acid', 'HNO_3', 'NO_3^-'], ['hydrobromic acid', 'HBr', 'Br^-']];
  function html(t){ return t.replace(/_(\d+)/g, '<sub>$1</sub>').replace(/\^(\d*[+\-−])/g, function(_, q){ return '<sup>' + q.replace('-', '−') + '</sup>'; }); }
  function sci(v){ var e = Math.floor(Math.log10(v) + 1e-9), m = M.sig(v / Math.pow(10, e), 3); if(m >= 10){ m = 1; e++; } return M.fixed(m, 1) + ' × 10<sup>' + M.minus(e) + '</sup>'; }
  function sc3(v){ if(v >= 0.001 && v < 1000) return p3(v); var e = Math.floor(Math.log10(v) + 1e-9), m = M.sig(v / Math.pow(10, e), 3); if(m >= 10){ m = 1; e++; } return m.toFixed(2) + ' × 10<sup>' + M.minus(e) + '</sup>'; }
  function p3(v){ return M.minus(Number(v).toPrecision(3)); }
  function base(type, o){ o.type = type; o.topic = 'weak-titrations'; return o; }
  function phOne(r){
      var g = r.pick(['between', 'between', 'eq', 'eq', 'after', 'start', 'sa']), z = draw(r, g === 'sa' ? ['sa'] : ['wa', 'wa', 'wb']), sa = g === 'sa', wb = z.s.kind === 'wb', v = at(r, z, sa ? r.pick(['between', 'after']) : g), guard = 0, ans, sol, hints, mis, nt, tot, L, R, pk, c, x, q;
      while(g === 'between' && guard++ < 40 && Math.abs(pH(z.s, v) - z.s.pKa - (wb ? -1 : 1) * Math.log10(v / (z.ve - v))) > 0.03){ z = draw(r, ['wa', 'wb']); wb = z.s.kind === 'wb'; v = at(r, z, g); } // the ratio is a good answer only for a real buffer
      nt = mol(z, v); tot = z.s.V + v; L = html(z.b[1]); R = html(z.b[2]); pk = z.s.pKa;
      var given = sa ? '' : ' (<i>K</i><sub>' + (wb ? 'b' : 'a') + '</sub> = ' + sci(z.K) + ')', pKaT = wb ? '<i>K</i><sub>a</sub> of ' + R + ' = 1.0 × 10<sup>−14</sup> ÷ ' + sci(z.K) + ', so p<i>K</i><sub>a</sub> = ' + f2(pk) : 'p<i>K</i><sub>a</sub> = ' + f2(pk);
      if(sa || g === 'after'){
        var ex = Math.abs(nt - z.n), acid = sa ? nt < z.n : wb; c = ex / tot; x = -Math.log10(c); ans = acid ? x : 14 - x;
        mis = [{ value: acid ? 14 - x : x, why: acid ? 'That is the pOH side. Strong acid is left over, so take −log directly.' : 'That is the pOH. Take it from 14.' }, { value: acid ? -Math.log10(ex / z.s.V) : 14 + Math.log10(ex / z.s.V), why: 'Divide by the total volume. The titrant adds volume too.' }];
        hints = ['Take the mmol away from each other. What is left over?', p3(ex) + ' mmol of strong ' + (acid ? 'acid' : 'base') + ' is left in ' + ml(tot) + ' mL.']; sol = ['Sample ' + p3(z.n) + ' mmol, added ' + p3(nt) + ' mmol. Left over: ' + p3(ex) + ' mmol of strong ' + (acid ? 'acid' : 'base') + '.', p3(ex) + ' mmol ÷ ' + ml(tot) + ' mL = ' + sc3(c) + ' M.', acid ? 'pH = −log(' + sc3(c) + ') = ' + f2(ans) + '.' : 'pOH = ' + f2(x) + ', so pH = ' + f2(ans) + '.'];
      } else if(g === 'between'){
        var A = wb ? z.n - nt : nt, HA = wb ? nt : z.n - nt; ans = pk + Math.log10(A / HA); mis = [{ value: pk - Math.log10(A / HA), why: 'The ratio is upside down. The base form goes on top.' }, { value: 14 - ans, why: 'That is the pOH.' }, { value: pk, why: 'That is the p<i>K</i><sub>a</sub>. It is the pH only at the halfway point.' }].concat(wb ? [{ value: 14 - pk + Math.log10(A / HA), why: 'You used p<i>K</i><sub>b</sub>. The formula needs the p<i>K</i><sub>a</sub> of ' + R + '.' }] : []);
        hints = ['It is before the equivalence point, so both ' + L + ' and ' + R + ' are there: a buffer.', p3(z.n - nt) + ' mmol of ' + L + ' are left and ' + p3(nt) + ' mmol of ' + R + ' have formed. ' + pKaT.charAt(0) + pKaT.slice(1) + '.']; sol = ['Sample ' + p3(z.n) + ' mmol, added ' + p3(nt) + ' mmol. So ' + p3(z.n - nt) + ' mmol of ' + L + ' and ' + p3(nt) + ' mmol of ' + R + '.', pKaT + '.', 'pH = ' + f2(pk) + ' + log(' + p3(A) + ' ÷ ' + p3(HA) + ') = ' + f2(ans) + '.'];
      } else {
        var st = g === 'start'; c = z.n / tot; var K = st ? z.K : KW / z.K, baseForm = st === wb; x = Math.sqrt(K * c); q = (-K + Math.sqrt(K * K + 4 * K * c)) / 2; var big = x / c > 0.05, x1 = x; if(big) x = q; ans = baseForm ? 14 + Math.log10(x) : -Math.log10(x); var Kn = '<i>K</i><sub>' + (baseForm ? 'b' : 'a') + '</sub>', W = st ? L : R;
        mis = (st ? [{ value: baseForm ? 14 + Math.log10(c) : -Math.log10(c), why: 'That would be a strong ' + (wb ? 'base' : 'acid') + '. This one is weak, so use ' + Kn + '.' }] : [{ value: 7, why: 'It is 7 only when both are strong. ' + R + ' reacts with water.' }, { value: baseForm ? 14 + Math.log10(Math.sqrt(z.K * c)) : -Math.log10(Math.sqrt(z.K * c)), why: 'You used the constant of ' + L + '. The flask holds ' + R + ' now.' }, { value: baseForm ? 14 + Math.log10(Math.sqrt(K * z.s.C)) : -Math.log10(Math.sqrt(K * z.s.C)), why: 'The volume has grown. Divide the mmol by the total volume.' }]).concat([{ value: 14 - ans, why: baseForm ? 'That is the pOH. Take it from 14.' : 'That is the pOH side.' }]);
        hints = [st ? 'Nothing has been added yet. The flask holds only ' + L + '.' : 'This is the equivalence point: all of it has become ' + R + ', a weak ' + (wb ? 'acid' : 'base') + '.', st ? 'Use √(' + Kn + '<i>C</i>).' : R + ': ' + p3(z.n) + ' mmol in ' + ml(tot) + ' mL, and ' + Kn + ' = 1.0 × 10<sup>−14</sup> ÷ ' + sci(z.K) + '.'];
        sol = [st ? 'Only ' + L + ' is there, at ' + mM(c) + ' M.' : 'Added ' + p3(nt) + ' mmol, the same as the sample. Only ' + R + ' is left: ' + p3(z.n) + ' mmol ÷ ' + ml(tot) + ' mL = ' + sc3(c) + ' M.', (st ? '' : Kn + ' of ' + R + ' = 1.0 × 10<sup>−14</sup> ÷ ' + sci(z.K) + ' = ' + sci(K) + '. ') + '[' + (baseForm ? 'OH<sup>−</sup>' : 'H<sub>3</sub>O<sup>+</sup>') + '] = √(' + sci(K) + ' × ' + sc3(c) + ') = ' + sc3(x1) + ' M.' + (big ? ' That is ' + M.fixed(100 * x1 / c, 0) + '% of the start, too much for the shortcut. The quadratic gives ' + sc3(x) + ' M.' : ''), baseForm ? 'pOH = ' + f2(-Math.log10(x)) + ', so pH = ' + f2(ans) + '.' : 'pH = ' + f2(ans) + '.'];
      }
      return base('ph', { s: z.s, v: v, ve: z.ve, at: sa ? 'sa' : g, names: [z.b[1], z.b[2]], unit: '', cell: M.cell(ans, 0, mis, 0.045), label: 'pH', answerText: 'pH ' + f2(ans), practice: '4', level: 'apply', diff: 3,
        text: 'You titrate ' + words(z) + given + '. What is the pH ' + (v ? 'after <b>' + ml(v) + ' mL</b>' : '<b>before</b> any ' + (wb ? 'HCl' : 'NaOH') + ' goes in') + '?', todo: 'Moles first. What is left decides the calculation.', hints: hints, solution: sol });
  }
  function draw(r, kinds){ // a titration with friendly numbers: whole mmol steps, an equivalence volume of 10 to 40 mL
    for(var i = 0; i < 500; i++){ var kind = r.pick(kinds), C = r.pick([0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.16, 0.2, 0.25]), V = r.pick([20, 25, 30, 40, 50]), Ct = r.pick([0.1, 0.12, 0.125, 0.15, 0.2, 0.25]), ve = C * V / Ct; if(ve < 9.9 || ve > 40.1 || Math.abs(ve * 10 - Math.round(ve * 10)) > 1e-6) continue; ve = M.round(ve, 1);
      var b = r.pick(kind === 'wb' ? BA : kind === 'sa' ? STR : AC), s = { kind: kind, pKa: kind === 'sa' ? null : kind === 'wb' ? 14 + Math.log10(b[3]) : -Math.log10(b[3]), C: C, V: V, Ct: Ct }; return { s: s, b: b, ve: ve, K: b[3], n: M.round(C * V, 4) }; }
  }
  function mM(v){ return Number(v).toPrecision(3); } // molarity, three figures
  function words(z){ return M.fixed(z.s.V, 1) + ' mL of ' + mM(z.s.C) + ' M ' + z.b[0] + ' (' + html(z.b[1]) + ') with ' + mM(z.s.Ct) + ' M ' + (z.s.kind === 'wb' ? 'HCl' : 'NaOH'); }
  function at(r, z, g){ var ve = z.ve; return g === 'start' ? 0 : g === 'half' ? M.round(ve / 2, 2) : g === 'eq' ? ve : g === 'after' ? M.round(ve * r.pick([1.1, 1.2, 1.25, 1.4, 1.5]), 1) : M.round(ve * r.pick([0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8]), 1); }
  function ml(v){ return Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 ? M.fixed(v, 1) : M.fixed(v, 2); }
  function mol(z, v){ return M.round(z.s.Ct * v, 4); }
  function opts(list, k){ return list.map(function(q){ return { key: q[0], t: q[1] }; }); }

  var GEN = {
    flask: function(r){ // count in moles first
      var z = draw(r, ['wa', 'wa', 'wb', 'sa']), g = r.pick(['between', 'between', 'eq', 'after', 'half']), v = at(r, z, g), sa = z.s.kind === 'sa', wb = z.s.kind === 'wb', L = sa ? 'H<sub>3</sub>O<sup>+</sup>' : html(z.b[1]), R = html(z.b[2]), X = wb ? 'H<sub>3</sub>O<sup>+</sup>' : 'OH<sup>−</sup>', nt = mol(z, v), key = v < z.ve - 1e-6 ? 'both' : v > z.ve + 1e-6 ? 'over' : 'made', T = wb ? 'HCl' : 'NaOH';
      if(sa && key === 'both' && g === 'half') g = 'between';
      return base('flask', { s: z.s, v: v, ve: z.ve, names: [z.b[1], z.b[2]], key0: key, options: opts([['both', L + ' and ' + R], ['made', 'Only ' + R], ['over', R + ' and extra ' + X], ['left', L + ' and extra ' + X]]), answer: key, practice: '2', level: 'apply', diff: 2,
        text: 'You titrate ' + words(z) + '. You have added <b>' + ml(v) + ' mL</b>. What is in the flask now, besides water and the ' + (wb ? 'Cl<sup>−</sup>' : 'Na<sup>+</sup>') + ' that came with the ' + T + '?', todo: 'Count in millimoles what you had and what you added.',
        hints: ['mL × M gives mmol. Do it for the sample and for the ' + T + '.', 'Sample: ' + p3(z.n) + ' mmol. ' + T + ' added: ' + p3(nt) + ' mmol. They react one to one.'],
        solution: ['Sample: ' + M.fixed(z.s.V, 1) + ' mL × ' + mM(z.s.C) + ' M = ' + p3(z.n) + ' mmol. Added: ' + ml(v) + ' mL × ' + mM(z.s.Ct) + ' M = ' + p3(nt) + ' mmol.', sa ? (key === 'both' ? 'All the NaOH reacts. It turns ' + p3(nt) + ' mmol of ' + L + ' into water and leaves ' + p3(z.n - nt) + ' mmol.' : key === 'made' ? 'They match exactly. All the ' + L + ' has become water, and only ' + R + ' is still there.' : 'All the ' + L + ' has become water, and ' + p3(nt - z.n) + ' mmol of ' + X + ' found nothing to react with.') : key === 'both' ? 'All the ' + T + ' reacts. It makes ' + p3(nt) + ' mmol of ' + R + ' and leaves ' + p3(z.n - nt) + ' mmol of ' + L + '.' : key === 'made' ? 'They match exactly, so all of it has become ' + R + '.' : 'All of the sample has become ' + R + ', and ' + p3(nt - z.n) + ' mmol of ' + X + ' found nothing to react with.', (sa || key !== 'both' ? { both: 'Acid is left over, so the pH is still low.', made: sa ? R + ' does nothing to water, so the pH is 7.00.' : 'That is a weak ' + (wb ? 'acid' : 'base') + ', so the pH is ' + (wb ? 'below' : 'above') + ' 7.', over: 'The extra strong ' + (wb ? 'acid' : 'base') + ' decides the pH.' }[key] : 'Both halves of a pair are there: a buffer.')] });
    },
    spot: function(r){ // the flask is drawn; where on the curve is it?
      var kind = r.pick(['wa', 'wa', 'wb', 'sa']), b = r.pick(kind === 'wb' ? BA.slice(0, 2) : kind === 'sa' ? STR : AC), s = { kind: kind, pKa: kind === 'sa' ? null : kind === 'wb' ? 14 + Math.log10(b[3]) : -Math.log10(b[3]), C: 0.1, V: 25, Ct: 0.1 }, k = r.pick([0, 20, 20, 10, 10, r.int(2, 8), r.int(2, 8), r.int(12, 17), r.int(12, 17), r.int(22, 28), r.int(22, 28)]), ve = 5 * r.int(3, 6), way = ve * k / 20; s.C = ve * s.Ct / s.V;
      var d = { left: Math.max(0, 20 - k), made: Math.min(20, k), extra: Math.max(0, k - 20) }, L = kind === 'sa' ? 'H<sub>3</sub>O<sup>+</sup>' : html(b[1]), R = html(b[2]), X = kind === 'wb' ? 'H<sub>3</sub>O<sup>+</sup>' : 'OH<sup>−</sup>';
      var tol = k === 0 || k === 20 ? 0.8 : k > 20 ? 1.6 : 1.3, say = kind === 'sa' ? (d.left ? d.left + ' of 20 ' + L + ' left' : d.extra ? 'no ' + L + ', and ' + d.extra + ' extra ' + X : 'no ' + L + ' and no ' + X) : d.extra ? d.made + ' ' + R + ' and ' + d.extra + ' extra ' + X : d.left && d.made ? d.left + ' ' + L + ' and ' + d.made + ' ' + R : d.left ? 'only ' + L : 'only ' + R;
      return base('spot', { set: true, s: s, k: k, d: d, ve: ve, vmax: ve * 1.5, names: [b[1], b[2]], tol: tol * ve / 20, way: M.round(way, 3), answerText: ml(way) + ' mL (' + say + ')', practice: '2', level: 'analyze', diff: 3,
        text: 'The flask shows a moment of this titration of ' + b[0] + ': <b>' + say + '</b>. Which point on the curve is it?', todo: 'Drag the mark along the curve, then press Check.',
        hints: ['First find the equivalence point on the curve. There, all of the sample has just reacted.', 'The equivalence point is at ' + ml(ve) + ' mL. Here ' + (k > 20 ? 'you are ' + d.extra + '/20 of that past it.' : d.made + ' of 20 have reacted.')],
        solution: ['The steep part is at ' + ml(ve) + ' mL. That is where all 20 have reacted.', k > 20 ? 'The ' + d.extra + ' extra ones came after that: ' + ml(ve) + ' + ' + d.extra + '/20 × ' + ml(ve) + ' = ' + ml(way) + ' mL.' : k ? 'Here ' + d.made + ' of 20 have reacted: ' + d.made + '/20 × ' + ml(ve) + ' = ' + ml(way) + ' mL.' : 'Here none has reacted, so nothing has been added yet.'].concat(k === 10 && kind !== 'sa' ? ['It is halfway, so the pH there is the pKa.'] : []) });
    },
    plan: function(r){
      var z = draw(r, ['wa', 'wa', 'wb']), g = r.pick(['start', 'half', 'between', 'between', 'eq', 'eq', 'after']), v = at(r, z, g), wb = z.s.kind === 'wb', L = html(z.b[1]), R = html(z.b[2]), key = g === 'half' ? 'between' : g;
      var O = [['start', 'Weak ' + (wb ? 'base' : 'acid') + ': ' + L + ' with its <i>K</i><sub>' + (wb ? 'b' : 'a') + '</sub>'], ['between', 'Buffer: the ratio of ' + (wb ? L + ' to ' + R : R + ' to ' + L)], ['eq', 'Weak ' + (wb ? 'acid' : 'base') + ': ' + R + ' with its <i>K</i><sub>' + (wb ? 'a' : 'b') + '</sub>'], ['after', 'Extra strong ' + (wb ? 'acid' : 'base') + ' only']], nt = mol(z, v);
      return base('plan', { s: z.s, v: v, ve: z.ve, names: [z.b[1], z.b[2]], options: opts(O), answer: key, practice: '4', level: 'apply', diff: 3, text: 'You titrate ' + words(z) + '. Which calculation gives the pH ' + (v ? 'after <b>' + ml(v) + ' mL</b>' : '<b>before</b> any ' + (wb ? 'HCl' : 'NaOH') + ' goes in') + '?', todo: 'First say what is in the flask. That picks the calculation.',
        hints: ['Find the equivalence volume: mmol of sample ÷ ' + mM(z.s.Ct) + ' M.', 'It is ' + ml(z.ve) + ' mL. ' + (key === 'start' ? 'Here nothing has gone in yet.' : 'So ' + ml(v) + ' mL is ' + { between: 'before it.', eq: 'exactly there.', after: 'past it.' }[key])],
        solution: ['The equivalence point is at ' + p3(z.n) + ' mmol ÷ ' + mM(z.s.Ct) + ' M = ' + ml(z.ve) + ' mL.', { start: 'Nothing has been added. The flask holds only ' + L + ', a weak ' + (wb ? 'base' : 'acid') + '.', between: 'Before it, some ' + L + ' is left and some ' + R + ' has formed. That is a buffer' + (g === 'half' ? ', and with equal amounts pH = pKa.' : '.'), eq: 'All of it is ' + R + ' now. That is a weak ' + (wb ? 'acid' : 'base') + ', in ' + ml(z.s.V + v) + ' mL.', after: p3(nt - z.n) + ' mmol of strong ' + (wb ? 'acid' : 'base') + ' are left over. Next to it, ' + R + ' does not matter.' }[key]] });
    },
    ph: function(r){ // only problems where the hand calculation and the meter in the picture show the same two decimals
      for(var i = 0, p; i < 200; i++){ p = phOne(r); if(f2(pH(p.s, p.v)) === f2(p.cell.answer)) return p; } return p;
    },
    read: function(r){ // an unknown acid: what does its curve tell you?
      var ask = r.pick(['pka', 'pka', 'ka', 'veq', 'conc', 'mass']), wb = ask !== 'mass' && ask !== 'ka' && r() < 0.3, ve = 2 * r.int(6, 18), pk = M.round(wb ? r.between(6, 10.4, 3) : r.between(3, 8.4, 3), 1), Ct = r.pick([0.1, 0.12, 0.15, 0.2]), V = r.pick([20, 25, 40, 50]), n = ve * Ct, s = { kind: wb ? 'wb' : 'wa', pKa: pk, C: n / V, V: V, Ct: Ct }, S = wb ? 'base' : 'acid', T = wb ? 'HCl' : 'NaOH', q, ans, mis, sol, hint2, unit = '', lab, rel = 0, ab;
      var hp = pH(s, ve), half = ml(ve / 2), txt = 'The curve is for ' + M.fixed(V, 1) + ' mL of an unknown weak ' + S + ' with ' + mM(Ct) + ' M ' + T + '. ';
      if(ask === 'pka' || ask === 'ka'){ q = ask === 'pka' ? 'What is the p<i>K</i><sub>a</sub> of the ' + (wb ? 'conjugate acid' : 'acid') + '?' : 'What is the <i>K</i><sub>a</sub> of the acid?'; ans = ask === 'pka' ? pk : Math.pow(10, -pk); ab = ask === 'pka' ? 0.3 : 0; rel = 0; lab = ask === 'pka' ? 'p<i>K</i><sub>a</sub>' : '<i>K</i><sub>a</sub>';
        mis = [{ value: hp, why: 'You read the pH at the equivalence point. Go to half of that volume.' }, { value: pH(s, 0), why: 'That is the pH at the start. Go to the halfway point.' }, { value: 7, why: 'The halfway point has nothing to do with 7.' }, { value: ve / 2, why: 'That is the volume. Read the pH there.' }]; if(ask === 'ka') mis = [{ value: Math.pow(10, -hp), why: 'You read the pH at the equivalence point. Go to half of that volume.' }, { value: pk, why: 'That is the p<i>K</i><sub>a</sub>. Now take 10 to the minus that.' }];
        hint2 = 'Halfway is ' + half + ' mL. Read the pH there.'; sol = ['The steep part is at ' + ml(ve) + ' mL, so halfway is ' + half + ' mL.', 'There, half has reacted. Equal amounts of both forms mean pH = p<i>K</i><sub>a</sub>.', 'The curve reads about ' + f1(pk) + ' there.'].concat(ask === 'ka' ? ['<i>K</i><sub>a</sub> = 10<sup>−' + f1(pk) + '</sup> = ' + sci(ans) + '.'] : []); }
      else if(ask === 'veq'){ q = 'How many mL of ' + T + ' reach the equivalence point?'; ans = ve; ab = 0.8; unit = 'mL'; lab = 'Volume'; mis = [{ value: ve / 2, why: 'That is halfway, in the flat part. The equivalence point is in the steep part.' }, { value: ve * 1.5, why: 'That is the end of the graph.' }, { value: V, why: 'That is the volume of the sample.' }]; hint2 = 'Look for the middle of the steep part.'; sol = ['The curve is steepest at ' + ml(ve) + ' mL.', 'There, ' + p3(n) + ' mmol of ' + T + ' have met ' + p3(n) + ' mmol of the ' + S + '.']; }
      else if(ask === 'conc'){ q = 'What was the concentration of the ' + S + '?'; ans = n / V; rel = 0.05; ab = 0; unit = 'M'; lab = 'Concentration'; mis = [{ value: Ct * V / ve, why: 'Upside down. Moles of titrant go on top, the volume of the sample below.' }, { value: n / (V + ve), why: 'That is after mixing. The question is about the sample before.' }, { value: n / 2 / V, why: 'You used the halfway volume. Use the steep part.' }, { value: n, why: 'That is mmol. Divide by the volume of the sample.' }]; hint2 = 'The steep part is at ' + ml(ve) + ' mL: ' + ml(ve) + ' mL × ' + mM(Ct) + ' M = ' + p3(n) + ' mmol.'; sol = ['The steep part is at ' + ml(ve) + ' mL: ' + p3(n) + ' mmol of ' + T + '.', 'So there were ' + p3(n) + ' mmol of the ' + S + ' in ' + M.fixed(V, 1) + ' mL.', p3(n) + ' ÷ ' + M.fixed(V, 1) + ' = ' + p3(ans) + ' M.']; }
      else { var MM = r.int(60, 210), mg = M.round(n * MM, 0); ans = mg / n; rel = 0.05; ab = 0; unit = 'g/mol'; lab = 'Molar mass'; txt = 'You dissolve <b>' + mg + ' mg</b> of an unknown weak acid (one proton) in water and titrate it with ' + mM(Ct) + ' M NaOH. '; q = 'What is its molar mass?'; mis = [{ value: mg / (n / 2), why: 'You used the halfway volume. Use the steep part.' }, { value: mg / ve, why: 'Turn the mL into mmol first.' }, { value: n / mg * 1000, why: 'Upside down. Molar mass is mass ÷ moles.' }]; hint2 = 'The steep part is at ' + ml(ve) + ' mL: ' + p3(n) + ' mmol of NaOH.'; sol = ['The steep part is at ' + ml(ve) + ' mL: ' + ml(ve) + ' × ' + mM(Ct) + ' = ' + p3(n) + ' mmol of NaOH.', 'One proton each, so also ' + p3(n) + ' mmol of acid.', mg + ' mg ÷ ' + p3(n) + ' mmol = ' + p3(ans) + ' g/mol.']; }
      return base('read', { ask: ask, s: s, ve: ve, vmax: ve * 1.5, unit: unit, cell: ask === 'ka' ? M.cell(ans, 0, mis, 0) : M.cell(ans, rel, mis, ab), logTol: ask === 'ka' ? 0.3 : 0, pk: pk, label: lab, answerText: ask === 'pka' ? 'about ' + f1(pk) : ask === 'ka' ? 'about ' + sci(ans) : ask === 'veq' ? ml(ve) + ' mL' : ask === 'conc' ? p3(ans) + ' M' : p3(ans) + ' g/mol', practice: '5', level: 'analyze', diff: ask === 'veq' ? 2 : 3, text: txt + q, todo: ask === 'pka' || ask === 'ka' ? 'Which point of the curve shows it directly?' : 'Find the equivalence point on the curve.', hints: [ask === 'pka' || ask === 'ka' ? 'First find the equivalence volume. Then go to half of it.' : 'The equivalence point is in the middle of the steep part.', hint2], solution: sol });
    },
    two: function(r){ // two acids of 25.0 mL each, same NaOH
      var nm = r.pick([['P', 'Q'], ['X', 'Y'], ['R', 'S']]), ask = r.pick(['weak', 'strongacid', 'conc', 'eqph', 'conj', 'vol']), i = 0, a, b;
      function one(){ var st = r() < 0.2; return { kind: st ? 'sa' : 'wa', pKa: st ? null : M.round(r.between(3, 8.6, 3), 1), C: r.pick([0.06, 0.08, 0.1, 0.12, 0.14]), V: 25, Ct: 0.1 }; }
      do { a = one(); b = one(); if(r() < 0.3) b.C = a.C; if(r() < 0.2){ b.pKa = a.pKa; b.kind = a.kind; } i++; } while(i < 900 && (a.kind === 'sa' && b.kind === 'sa' || (ask !== 'conc' && ask !== 'vol' && a.kind === b.kind && Math.abs(a.pKa - b.pKa) < 1.2) || (a.kind === 'wa' && b.kind === 'wa' && a.pKa !== b.pKa && Math.abs(a.pKa - b.pKa) < 1.2) || (a.C === b.C && a.pKa === b.pKa) || (ask === 'strongacid' && a.kind === b.kind) || (ask === 'conj' && a.kind !== b.kind)));
      var pa = a.kind === 'sa' ? -3 : a.pKa, pb = b.kind === 'sa' ? -3 : b.pKa, key, text, hints, sol, W = nm[pa > pb ? 0 : 1], O = nm.map(function(n){ return { key: n, t: 'Acid ' + n }; }).concat([{ key: '=', t: 'Both the same' }]), va = a.C * 250, vb = b.C * 250;
      if(ask === 'weak'){ key = W; text = 'Which acid is <b>weaker</b>?'; } else if(ask === 'conj'){ key = W; text = 'Which acid has the <b>stronger</b> conjugate base?'; } else if(ask === 'eqph'){ key = W; text = 'Which flask is <b>more basic</b> at its own equivalence point?'; } else if(ask === 'strongacid'){ key = nm[a.kind === 'sa' ? 0 : 1]; text = 'One of the two is a <b>strong</b> acid. Which one?'; } else if(ask === 'conc'){ key = a.C === b.C ? '=' : nm[a.C > b.C ? 0 : 1]; text = 'Which acid was <b>more concentrated</b>?'; } else { key = a.C === b.C ? '=' : nm[a.C > b.C ? 0 : 1]; text = 'Which acid needs <b>more NaOH</b> to react completely?'; }
      var str = ask !== 'conc' && ask !== 'vol', hs = function(s, n, v){ return s.kind === 'sa' ? n + ' has no flat buffer part and passes the middle of its steep part at 7' : n + ' reads about ' + f1(s.pKa) + ' at ' + ml(v / 2) + ' mL'; };
      hints = str ? ['Strength shows in the pH, not in the volume.', ask === 'strongacid' ? 'A strong acid starts lowest and is at pH 7 in the middle of the steep part.' : ask === 'eqph' ? 'Look at the middle of each steep part.' : 'Compare the pH of each one halfway to its own steep part.'] : ['Volume counts moles. It does not care about strength.', 'Read where each steep part is: ' + ml(va) + ' mL for ' + nm[0] + ' and ' + ml(vb) + ' mL for ' + nm[1] + '.'];
      sol = str ? [ask === 'eqph' ? 'In the middle of the steep part, ' + nm[0] + ' is at pH ' + f1(pH(a, va)) + ' and ' + nm[1] + ' at pH ' + f1(pH(b, vb)) + '.' : hs(a, nm[0], va) + '. ' + hs(b, nm[1], vb) + '.', ask === 'strongacid' ? 'So ' + key + ' is the strong one.' : ask === 'conj' ? 'A higher p<i>K</i><sub>a</sub> means a weaker acid, and the weaker acid has the stronger conjugate base: ' + key + '.' : ask === 'eqph' ? 'The weaker acid leaves the stronger base behind.' : 'A higher p<i>K</i><sub>a</sub> means a weaker acid: ' + key + '.'] : ['The steep parts are at ' + ml(va) + ' mL for ' + nm[0] + ' and ' + ml(vb) + ' mL for ' + nm[1] + '.', a.C === b.C ? 'Same volume, same moles, same 25.0 mL sample. The strength makes no difference.' : 'Both samples were 25.0 mL, so more NaOH means more moles and a higher concentration.'];
      return base('two', { ask: ask, two: [{ n: nm[0], s: a, ve: va }, { n: nm[1], s: b, ve: vb }], vmax: 40, options: O, answer: key, practice: '5', level: 'analyze', diff: 3, text: 'Two acids, 25.0 mL of each, are titrated with the same 0.100 M NaOH. ' + text, todo: str ? 'Look at the heights of the curves.' : 'Look along the bottom axis.', hints: hints, solution: sol });
    }
  };
  function generate(r, type){ var p = GEN[type || r.pick(TYPES).value](r); if(p.options && p.type !== 'two') p.options = M.shuffle(r, p.options); return p; }

  function num(s){ // any fair way of writing a number: "4.74", "4,74", "1.8 x 10^-5", "1.8e-5", "24 mL"
    s = String(s == null ? '' : s).trim().replace(/−/g, '-'); if(!s) return null; s = s.replace(/^p[HK]a?\s*=?\s*/i, ''); s = s.replace(/(\d)\s*[x×*·]\s*10\s*\^?\s*([-+]?\d+)/i, '$1e$2'); if(/^\D*\d+,\d{1,3}(\D|$)/.test(s) && s.indexOf('.') < 0) s = s.replace(',', '.'); var m = /[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s); return m ? { v: parseFloat(m[0]), rest: s.slice(m.index + m[0].length).trim().toLowerCase() } : null;
  }
  function check(p, a){
    if(p.type === 'spot'){
      if(a == null) return { blank: true, why: ['Drag the mark along the curve first.'] }; if(Math.abs(a - p.way) <= p.tol + 1e-9) return { ok: true, why: [] };
      var q = drawn(p.s, a), sa = p.s.kind === 'sa', L = sa ? 'H<sub>3</sub>O<sup>+</sup>' : html(p.names[0]), R = html(p.names[1]), X = p.s.kind === 'wb' ? 'H<sub>3</sub>O<sup>+</sup>' : 'OH<sup>−</sup>'; if(a < 1e-9) return { ok: false, why: ['Nothing has been added there, so ' + (sa ? 'all 20 ' + L + ' would be left.' : 'the flask would hold only ' + L + '.')] };
      if(sa) return { ok: false, why: ['At that point ' + (q.extra ? 'no ' + L + ' would be left, and ' + q.extra + ' extra ' + X + ' would be there.' : q.left ? q.left + ' of 20 ' + L + ' would be left.' : 'no ' + L + ' would be left, and no extra ' + X + ' yet.')] };
      return { ok: false, why: ['At that point the flask would hold ' + (q.extra ? q.made + ' ' + R + ' and ' + q.extra + ' extra ' + X : q.left ? q.left + ' ' + L + ' and ' + q.made + ' ' + R : 'only ' + R) + '.'] };
    }
    if(p.cell){
      var v = num(a); if(!v) return { blank: true, why: ['Type a number.'] }; if(p.unit === 'M' && /^mm/.test(v.rest)) v.v /= 1000; if(p.unit === 'mL' && /^l/.test(v.rest)) v.v *= 1000;
      if(p.logTol){ if(v.v > 0 && Math.abs(Math.log10(v.v) + p.pk) <= p.logTol + 1e-9) return { ok: true, why: [] }; var hit = p.cell.mistakes.filter(function(m){ return m.value > 0 && v.v > 0 && (m.value > 1 ? Math.abs(m.value - v.v) < 0.35 : Math.abs(Math.log10(m.value / v.v)) < 0.3); })[0]; return { ok: false, why: [hit ? hit.why : 'Not yet. Read the pH at the halfway point, then take 10 to the minus that.'] }; }
      var d = M.diagnose(p.cell, v.v); return { ok: !!d.ok, why: d.ok ? [] : [p.type === 'ph' && d.why && /Off by|times too|sign is/.test(d.why) ? 'Not yet. Start with what is left in the flask.' : d.why || (p.type === 'read' ? 'Not yet. Find the steep part of the curve first.' : 'Not yet. Start with what is left in the flask.')] };
    }
    if(a == null) return { blank: true, why: ['Choose an answer.'] };
    if(a === p.answer) return { ok: true, why: [] };
    if(p.type === 'flask') return { ok: false, why: [a === 'left' ? 'Those two react with each other, so they cannot both stay.' : a === 'made' ? 'That is true only when the mmol match exactly. Do they?' : a === 'both' ? 'Is any of the sample still left? Compare the mmol.' : 'Is there more titrant than sample? Compare the mmol.'] };
    if(p.type === 'plan') return { ok: false, why: [a === 'start' ? 'That fits only before anything is added.' : a === 'between' ? 'A buffer needs both forms at once. Are both there?' : a === 'eq' ? 'That fits only when all of it has just reacted.' : 'Has more titrant gone in than there was sample?'] };
    return { ok: false, why: [p.ask === 'conc' || p.ask === 'vol' ? 'Do not look at the heights. How far along is each steep part?' : 'The volume does not tell you about strength. Compare the heights.'] };
  }
  M.register('titrationLab', { FLASKS: FLASKS, TYPES: TYPES, N: N, VMAX: VMAX, sys: sys, veq: veq, pH: pH, has: has, drawn: drawn, stage: stage, chain: chain, chainWeak: chainWeak, weak: weak, like: like, html: html, sci: sci, p3: p3, f1: f1, f2: f2, ml: ml, num: num, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
