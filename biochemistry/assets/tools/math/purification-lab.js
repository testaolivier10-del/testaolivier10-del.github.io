/* Purification Lab model: BchMath.purificationLab (docs/tools-v2-purification-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/biochemistry-tool-checks/purification-lab.mjs) and the
   test run this code.

   The idea: a crude extract holds six proteins. Each step picks a property the enzyme has and the others lack, splits
   the mix over 24 collected slices, and the student pools a run of them. Pooling wide keeps the enzyme (yield) and the
   junk with it (purity); pooling narrow is the other way round. Specific activity, yield and fold purification follow
   the course's definitions in purification-tables.

     PROT          the cast, with subunit mass, native mass and pI (sources in SRC)
     MIXES         three crude extracts: which proteins, how many mg of each, 2400 units in 800 mg (the notes' crude row)
     STEPS         the four steps, with the settings each one takes
     start(mix)    the crude state { mix, mg: { id: mg }, units, rows: [] }
     slices(state, step)  -> { amt: { id: [24 numbers] }, tot: [24], tgt: [24], label(i), bound, peak }
     pool(sl, lo, hi)     -> { id: mg } summed over slices lo..hi
     after(state, step, lo, hi) -> the next state, with the row filled in
     table(state)  -> the rows as numbers; sa, keep (yield) and fold are worked out here only
     gelMm(kDa, cal), gelMass(mm, cal)   the log(mass) line of an SDS-PAGE or a size-exclusion column
     TYPES, generate(r, type), check(p, answer), readNum                                                       */
(function(G){
  'use strict';
  var M = G.BchMath;
  if(!M) return;
  var N = 24, AS_STEP = 4; // 24 collected slices; the salt cut moves 4 % saturation a slice

  /* ---- the cast. Subunit mass, native mass and pI are the standard calibration proteins' published values (SRC).
     "as" is the ammonium sulfate saturation at which half of it comes out of solution: chosen for this tool. */
  var PROT = {
    lyz: { name: 'Lysozyme', from: 'hen egg white', kDa: 14.3, native: 14.3, pI: 11.35, as: 76 },
    cyc: { name: 'Cytochrome c', from: 'horse heart', kDa: 12.4, native: 12.4, pI: 10.2, as: 88 },
    cga: { name: 'Chymotrypsinogen A', from: 'bovine pancreas', kDa: 25.0, native: 25.0, pI: 9.5, as: 64 },
    myo: { name: 'Myoglobin', from: 'horse heart', kDa: 17.0, native: 17.0, pI: 7.2, as: 72 },
    con: { name: 'Conalbumin', from: 'hen egg white', kDa: 77.0, native: 77.0, pI: 6.3, as: 52 },
    car: { name: 'Carbonic anhydrase', from: 'bovine', kDa: 29.0, native: 29.0, pI: 5.9, as: 60 },
    ald: { name: 'Aldolase', from: 'rabbit muscle', kDa: 39.0, native: 158.0, pI: 8.3, as: 44 },
    adh: { name: 'Alcohol dehydrogenase', from: "baker's yeast", kDa: 36.0, native: 141.0, pI: 5.4, as: 40 },
    ova: { name: 'Ovalbumin', from: 'hen egg white', kDa: 44.3, native: 44.3, pI: 4.6, as: 56 },
    bsa: { name: 'Serum albumin', from: 'bovine', kDa: 66.4, native: 66.4, pI: 4.7, as: 48 },
    sti: { name: 'Trypsin inhibitor', from: 'soybean', kDa: 20.1, native: 20.1, pI: 4.5, as: 68 },
    bga: { name: 'β-galactosidase', from: 'E. coli', kDa: 116.0, native: 465.0, pI: 4.6, as: 32 }
  };
  Object.keys(PROT).forEach(function(k){ PROT[k].id = k; });
  var SRC = 'Masses and pI values are the ones sold with gel filtration and isoelectric focusing calibration kits (Cytiva, Bio-Rad and Sigma standards); aldolase, which no pI kit carries, is 8.3 from the measured 8.2 to 8.6 for rabbit muscle aldolase A. A reported pI moves by a few tenths between methods, so treat it as a guide, not a constant.';

  var MIXES = [
    { id: 'adh', name: 'Yeast extract', short: 'Yeast', target: 'adh', tag: false, units: 2400,
      mg: { adh: 24, lyz: 96, cyc: 60, myo: 140, ova: 230, bsa: 250 } },
    { id: 'car', name: 'Red cell extract', short: 'Red cell', target: 'car', tag: false, units: 2400,
      mg: { car: 20, lyz: 110, cga: 90, con: 180, sti: 150, bga: 250 } },
    { id: 'ald', name: 'Tagged aldolase', short: 'Tagged', target: 'ald', tag: true, units: 2400,
      mg: { ald: 16, cyc: 70, myo: 120, car: 150, ova: 194, bsa: 250 } }
  ];
  function mixOf(id){ return MIXES.filter(function(m){ return m.id === id; })[0] || MIXES[0]; }
  function listOf(mix){ var t = mix.target; return [t].concat(Object.keys(mix.mg).filter(function(k){ return k !== t; }).sort(function(a, b){ return PROT[b].native - PROT[a].native; })); }

  /* ---- the four steps. Every one keeps less than all of what goes on: rec is what comes off the column at all. */
  var STEPS = [
    { value: 'as', label: 'Salt cut', full: 'Ammonium sulfate cut', uses: 'how easily it falls out of solution', brief: 'solubility', rec: 0.90, unit: '% saturation', item: 'cut' },
    { value: 'iex', label: 'Ion exchange', full: 'Ion exchange', uses: 'net charge', brief: 'charge', rec: 0.92, unit: 'fraction', item: 'fraction' },
    { value: 'sec', label: 'Size exclusion', full: 'Size exclusion', uses: 'the size of the folded protein', brief: 'size', rec: 0.95, unit: 'fraction', item: 'fraction' },
    { value: 'aff', label: 'Affinity', full: 'Ni affinity', uses: 'the His tag', brief: 'His tag', rec: 0.85, unit: 'fraction', item: 'fraction' }
  ];
  function stepOf(v){ return STEPS.filter(function(s){ return s.value === v; })[0]; }
  var SEC_HI = 600, SEC_LO = 10, SEC_I0 = 3, SEC_I1 = 21; // the void and the total volume of the column drawn

  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function sum(a){ return a.reduce(function(x, y){ return x + y; }, 0); }
  function logistic(x){ return 1 / (1 + Math.exp(-x)); }

  /* where a protein comes off, in slices, and how wide its peak is */
  function peakOf(p, step){
    var v = step.value;
    if(v === 'sec'){ var t = clamp((Math.log(SEC_HI) - Math.log(p.native)) / (Math.log(SEC_HI) - Math.log(SEC_LO)), 0, 1); return { peak: SEC_I0 + t * (SEC_I1 - SEC_I0), w: 1.6, bound: true }; }
    if(v === 'aff'){ return p.tagged ? { peak: 19, w: 0.9, bound: true } : { peak: 2, w: 1.2, bound: false }; }
    var d = p.pI - step.pH, pull = step.resin === 'cation' ? d : -d; // a cation exchanger has negative beads and holds positive proteins
    if(pull < 0.4) return { peak: 2, w: 1.1, bound: false };
    return { peak: 7 + clamp((pull - 0.4) / 3.6, 0, 1) * 15, w: 1.3, bound: true };
  }
  function bell(peak, w){ var a = [], i; for(i = 0; i < N; i++) a.push(Math.exp(-0.5 * Math.pow((i - peak) / w, 2))); var s = sum(a); return a.map(function(x){ return x / s; }); }
  function asShare(p){ // the share of a protein that has come out of solution by the top of each slice
    var a = [], i, lo = logistic((0 - p.as) / 4.2), hi = logistic((N * AS_STEP - p.as) / 4.2), span = hi - lo;
    for(i = 0; i < N; i++) a.push((logistic(((i + 1) * AS_STEP - p.as) / 4.2) - logistic((i * AS_STEP - p.as) / 4.2)) / span);
    return a;
  }

  /* the step laid out over the 24 slices: how many mg of each protein land in each one */
  function slices(state, step){
    var o = { amt: {}, tot: [], tgt: [], bound: {}, peak: {}, step: step }, ids = Object.keys(state.mg), i;
    ids.forEach(function(id){
      var p = PROT[id], mg = state.mg[id], a;
      if(step.value === 'as'){ a = asShare(p); o.bound[id] = true; o.peak[id] = clamp(p.as / AS_STEP - 0.5, 0, N - 1); }
      else { var q = peakOf({ pI: p.pI, native: p.native, tagged: id === state.mix.target && state.mix.tag }, step); o.bound[id] = q.bound; o.peak[id] = q.peak; a = bell(q.peak, q.w);
        if(step.value === 'aff' && !q.bound){ var c = bell(19, 0.9); a = a.map(function(x, j){ return 0.98 * x + 0.02 * c[j]; }); } } // a little of everything sticks to the beads
      o.amt[id] = a.map(function(x){ return x * mg * step.rec; });
    });
    for(i = 0; i < N; i++){ o.tot.push(sum(ids.map(function(id){ return o.amt[id][i]; }))); o.tgt.push(o.amt[state.mix.target][i]); }
    o.label = function(j){ return step.value === 'as' ? (j * AS_STEP) + '–' + ((j + 1) * AS_STEP) + '%' : 'Fraction ' + (j + 1); };
    return o;
  }
  function pool(sl, lo, hi){ var out = {}; Object.keys(sl.amt).forEach(function(id){ var s = 0; for(var i = lo; i <= hi; i++) s += sl.amt[id][i]; out[id] = s; }); return out; }

  function start(mixId){ var mix = mixOf(mixId), mg = {}; Object.keys(mix.mg).forEach(function(k){ mg[k] = mix.mg[k]; }); return { mix: mix, mg: mg, units: mix.units, rows: [] }; }
  function after(state, step, lo, hi){
    var sl = slices(state, step), mg = pool(sl, lo, hi), t = state.mix.target,
      units = state.units * (state.mg[t] > 0 ? mg[t] / state.mg[t] : 0); // the enzyme keeps all its activity: units follow its protein
    return { mix: state.mix, mg: mg, units: units, rows: state.rows.concat([{ step: step.value, label: step.label, set: setText(step), cfg: { value: step.value, resin: step.resin || null, pH: step.pH == null ? null : step.pH }, lo: lo, hi: hi, mg: totalMg(mg), units: units }]) };
  }
  function totalMg(mg){ return sum(Object.keys(mg).map(function(k){ return mg[k]; })); }
  function setText(step){ return step.value === 'iex' ? (step.resin === 'cation' ? 'negative beads' : 'positive beads') + ', pH ' + M.fixed(step.pH, 1) : step.value === 'as' ? 'the pellet' : step.value === 'sec' ? 'one column volume' : 'imidazole'; }

  /* the purification table, worked out the way purification-tables does it */
  function table(state){
    var mix = state.mix, out = [{ name: 'Crude extract', set: '', mg: totalMg(mix.mg), units: mix.units }],
      s = start(mix.id), i;
    state.rows.forEach(function(r){ out.push({ name: r.label, set: r.set, mg: r.mg, units: r.units }); });
    out.forEach(function(r){ r.sa = r.mg > 0 ? r.units / r.mg : 0; });
    var sa0 = out[0].sa, u0 = out[0].units;
    out.forEach(function(r){ r.keep = r.units / u0; r.fold = sa0 > 0 ? r.sa / sa0 : 0; });
    for(i = 1; i < out.length; i++){ out[i].stepKeep = out[i - 1].units > 0 ? out[i].units / out[i - 1].units : 0; out[i].stepFold = out[i - 1].sa > 0 ? out[i].sa / out[i - 1].sa : 0; }
    return out;
  }
  function purity(state){ var t = state.mix.target, tot = totalMg(state.mg); return tot > 0 ? state.mg[t] / tot : 0; }

  /* ---- an SDS-PAGE gel, and a size-exclusion column, are both a straight line in log(mass) */
  function gelMm(kDa, cal){ var a = cal[0], b = cal[1]; return a[1] + (Math.log10(a[0]) - Math.log10(kDa)) * (b[1] - a[1]) / (Math.log10(a[0]) - Math.log10(b[0])); }
  function gelMass(mm, cal){ var a = cal[0], b = cal[1]; return Math.pow(10, Math.log10(a[0]) - (mm - a[1]) * (Math.log10(a[0]) - Math.log10(b[0])) / (b[1] - a[1])); }

  /* ---- words */
  function fx(x, d){ return M.fixed(x, d); }
  function pc(x){ return M.fixed(100 * x, 0) + '%'; }
  function sig(x){ return x >= 100 ? M.fixed(x, 0) : x >= 10 ? M.fixed(x, 1) : M.fixed(x, 2); }
  function b(s){ return '<b>' + s + '</b>'; }
  function nameOf(id){ return PROT[id].name; }
  function listNames(ids){ var a = ids.map(nameOf); return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function cause(state, step, sl, lo, hi){
    var t = state.mix.target, mg = pool(sl, lo, hi), tot = totalMg(mg), keep = state.mg[t] > 0 ? mg[t] / state.mg[t] : 0,
      p0 = purity(state), p1 = tot > 0 ? mg[t] / tot : 0, gain = p0 > 0 ? p1 / p0 : 0;
    return [{ t: step.label + ': ' + step.uses, role: 'step' }, { t: 'kept ' + pc(keep) + ' of the enzyme', role: keep > 0.6 ? 'ok' : 'warn' },
      { t: pc(p1) + ' pure', role: 'pure', join: '+' }, { t: (gain >= 0.995 ? '×' + sig(gain) : '×' + sig(gain)) + ' this step', role: gain >= 1.5 ? 'ok' : gain >= 1.05 ? 'warn' : 'bad' }];
  }

  function readNum(raw){
    var s = String(raw == null ? '' : raw).trim().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/,/g, '.');
    if(!s) return null;
    s = s.replace(/^(sa|yield|fold|mass|m)=?/i, '').replace(/(units\/mg|unitspermg|u\/mg|kda|mg|%|x|×|fold)$/i, '').replace(/^[x×]/i, '');
    if(!s) return null;
    var m = /^([+-]?(?:\d+\.?\d*|\.\d+))(?:e|x10\^|×10\^)([+-]?\d+)$/i.exec(s); if(m) return +m[1] * Math.pow(10, +m[2]);
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
  }

  /* ================================================================ Test yourself */
  var TYPES = [
    { value: 'table', label: 'Fill in the table' }, { value: 'units', label: 'Absorbance to units' }, { value: 'read', label: 'Read the table' },
    { value: 'beads', label: 'Choose the column' }, { value: 'sec', label: 'Read a size column' }, { value: 'gel', label: 'Read a gel' },
    { value: 'pool', label: 'Pool the fractions' }, { value: 'plan', label: 'Plan the steps' }
  ];
  function base(type, o){ o.type = type; if(!o.topic) o.topic = 'purification-tables'; return o; }
  function slips(key, tol, list){ var seen = []; return list.filter(function(m){ if(m.value == null || !isFinite(m.value) || Math.abs(m.value - key) <= 2.2 * tol || seen.some(function(v){ return Math.abs(v - m.value) <= 2 * tol; })) return false; seen.push(m.value); return true; }); }
  var STEPNAMES = ['Ammonium sulfate', 'Ion exchange', 'Size exclusion', 'Affinity', 'Hydroxyapatite', 'Second ion exchange'];
  function pick1(r, kinds){ var v = r.pick(kinds), s = {}; Object.keys(stepOf(v)).forEach(function(k){ s[k] = stepOf(v)[k]; }); if(v === 'iex'){ s.resin = r.pick(['cation', 'anion']); s.pH = r.pick([4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10]); } return s; }
  function runName(s){ return s.value === 'as' ? 'an ammonium sulfate cut' : s.value === 'iex' ? 'an ion exchanger with ' + (s.resin === 'cation' ? 'negative' : 'positive') + ' beads at pH ' + fx(s.pH, 1) : s.value === 'sec' ? 'a size-exclusion column' : 'a nickel column'; }
  function bestWin(sl, state, tgt, floor){ var best = null, i, j; for(i = 0; i < N; i++) for(j = i; j < Math.min(N, i + 9); j++){ var mg = pool(sl, i, j), tot = totalMg(mg), keep = state.mg[tgt] > 0 ? mg[tgt] / state.mg[tgt] : 0, pu = tot > 0 ? mg[tgt] / tot : 0; if(keep < floor) continue; if(!best || pu > best.pu) best = { lo: i, hi: j, keep: keep, pu: pu }; } return best; }

  function randTable(r){ // a crude row and 2 or 3 steps, each with its own mg and units
    var mg0 = r.pick([400, 500, 600, 800, 1000, 1200]), u0 = r.pick([1800, 2000, 2400, 3000, 3600, 4800]), n = r.int(2, 3), rows = [{ name: 'Crude extract', mg: mg0, units: u0 }], names = M.shuffle(r, STEPNAMES.slice(0, 4)).slice(0, n), i;
    for(i = 0; i < n; i++){
      var prev = rows[i], mg = Math.round(prev.mg * r.pick([0.04, 0.06, 0.08, 0.1, 0.15, 0.2, 0.25]) * 10) / 10, u = Math.round(prev.units * r.pick([0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9]) / 10) * 10;
      if(mg < 0.6 || u < 60) return null;
      mg = mg >= 10 ? Math.round(mg) : Math.round(mg * 10) / 10;
      rows.push({ name: names[i], mg: mg, units: u });
    }
    rows.forEach(function(x){ x.sa = x.units / x.mg; x.keep = x.units / u0; x.fold = x.sa / rows[0].sa; });
    return rows;
  }
  function tableHtml(rows, hideRow, hideCol){
    var cols = ['Step', 'Protein (mg)', 'Units', 'Units/mg', 'Yield', 'Fold'];
    return { cols: cols, rows: rows.map(function(x, i){
      var cell = function(c, v){ return i === hideRow && c === hideCol ? '?' : v; };
      return [x.name, String(x.mg), String(x.units), cell('sa', sig(x.sa)), cell('keep', pc(x.keep)), cell('fold', sig(x.fold))];
    }) };
  }

  var GEN = {
    table: function(r){
      for(;;){
        var rows = randTable(r); if(!rows) continue;
        var i = r.int(1, rows.length - 1), col = r.pick(['sa', 'keep', 'fold', 'fold', 'keep']), x = rows[i], prev = rows[i - 1], c0 = rows[0];
        var key = col === 'sa' ? x.sa : col === 'keep' ? 100 * x.keep : x.fold, tol = col === 'keep' ? 1.2 : Math.max(0.05, key * 0.025);
        if(col !== 'keep' && (key < 1.2 || key > 4000)) continue;
        var ask = col === 'sa' ? 'specific activity (units/mg)' : col === 'keep' ? 'overall yield, as a percentage' : 'fold purification';
        var S = col === 'sa' ? [{ value: x.mg / x.units, why: 'That is milligrams per unit. Specific activity is units <b>divided by</b> milligrams.' },
            { value: x.units / c0.mg, why: 'You used the crude extract\u2019s protein. Use this row\u2019s own ' + x.mg + ' mg.' },
            { value: c0.units / x.mg, why: 'You used the crude extract\u2019s units. Use this row\u2019s own ' + x.units + ' units.' }]
          : col === 'keep' ? [{ value: 100 * x.mg / c0.mg, why: 'That is how much protein is left. Yield follows the <b>units</b>: you want to lose protein.' },
            { value: 100 * x.units / prev.units, why: 'That is the gain of this one step. Overall yield compares with the crude extract.' },
            { value: 100 * (1 - x.units / c0.units), why: 'That is how much was lost. Yield is how much you kept.' },
            { value: 100 * x.fold, why: 'That is the fold purification, not the yield.' }]
          : [{ value: x.sa / prev.sa, why: 'That is the gain of this one step. Fold purification compares with the crude extract.' },
            { value: c0.sa / x.sa, why: 'You divided the wrong way round. Fold is this row\u2019s units/mg over the crude extract\u2019s.' },
            { value: c0.mg / x.mg, why: 'That is how much protein you lost. Fold follows the units per milligram.' },
            { value: 100 * x.keep, why: 'That is the yield, not the fold purification.' }];
        var T1 = tableHtml(rows, i, col);
        return base('table', { rows: rows, row: i, col: col, key: key, tol: tol, label: col === 'keep' ? 'Yield (%)' : col === 'sa' ? 'Units/mg' : 'Fold', practice: '4', level: 'apply', diff: col === 'sa' ? 1 : 2,
          text: 'In this purification table, what is the ' + ask + ' after ' + b(x.name) + '?', todo: col === 'keep' ? 'A whole percent is close enough.' : 'Two useful digits is close enough.',
          cols: T1.cols, body: T1.rows, slips: slips(key, tol, S),
          hints: [col === 'sa' ? 'Divide along the row: units ÷ milligrams.' : col === 'keep' ? 'Yield = units now ÷ units in the crude extract.' : 'Fold = units/mg now ÷ units/mg in the crude extract.',
            col === 'sa' ? x.units + ' units in ' + x.mg + ' mg.' : col === 'keep' ? x.units + ' units out of ' + c0.units + '.' : 'Here units/mg is ' + sig(x.sa) + ', and the crude extract was ' + sig(c0.sa) + '.'],
          solution: col === 'sa' ? ['Specific activity is units per milligram of protein.', fx(x.units, 0) + ' ÷ ' + x.mg + ' = ' + b(sig(x.sa)) + ' units/mg.']
            : col === 'keep' ? ['Yield follows the units, never the protein.', fx(x.units, 0) + ' ÷ ' + fx(c0.units, 0) + ' = ' + b(pc(x.keep)) + '.']
            : ['Crude extract: ' + fx(c0.units, 0) + ' ÷ ' + c0.mg + ' = ' + sig(c0.sa) + ' units/mg.', x.name + ': ' + fx(x.units, 0) + ' ÷ ' + x.mg + ' = ' + sig(x.sa) + ' units/mg.', sig(x.sa) + ' ÷ ' + sig(c0.sa) + ' = ' + b(sig(x.fold)) + '.'] });
      }
    },
    units: function(r){
      for(;;){
        var eps = r.pick([4500, 5200, 6200, 7500, 9000, 11000, 12000, 14000, 16500, 18000, 21000]), dA = r.pick([0.06, 0.09, 0.12, 0.15, 0.18, 0.21, 0.24, 0.27, 0.3, 0.36, 0.42, 0.45]), vol = r.pick([1.0, 1.5, 2.0, 2.5, 3.0]), samp = r.pick([5, 10, 20, 25, 40, 50, 100, 200]);
        var umolMin = dA / eps * 1000 * vol, key = umolMin / (samp / 1000); // µmol a minute in the cell, then units in each mL of sample
        if(key < 0.05 || key > 400) continue;
        key = +key.toPrecision(6);
        var tol = Math.max(0.004, key * 0.02);
        return base('units', { topic: 'purification-tables', eps: eps, dA: dA, vol: vol, samp: samp, key: key, tol: tol, label: 'Units/mL', practice: '4', level: 'apply', diff: 2,
          text: 'A product has ε = ' + fx(eps, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' M⁻¹cm⁻¹. With ' + samp + ' µL of enzyme in a ' + fx(vol, 1) + ' mL reaction, the absorbance in a 1 cm cell rises by ' + fx(dA, 2) + ' each minute. How many units are in each mL of the enzyme sample?',
          todo: 'One unit makes 1 µmol of product a minute. Two useful digits is close enough.',
          slips: slips(key, tol, [{ value: umolMin * 1000, why: 'You scaled by the sample volume in milliliters the wrong way. ' + samp + ' µL is ' + fx(samp / 1000, 3) + ' mL, so divide by that.' },
            { value: umolMin, why: 'That is the number of units in the cell. The question asks for units in each mL of the sample.' },
            { value: dA / eps * 1e6, why: 'That is the concentration made each minute in µM. Multiply by the reaction volume to get an amount.' },
            { value: key / vol, why: 'You left out the reaction volume, or used 1 mL. The reaction is ' + fx(vol, 1) + ' mL.' },
            { value: key * samp, why: 'Check the units of the sample volume: ' + samp + ' µL = ' + fx(samp / 1000, 3) + ' mL.' }]),
          hints: ['Beer-Lambert: c = A / (ε l). Work out the concentration made each minute first.', 'Then amount = concentration × reaction volume, and scale from ' + samp + ' µL up to 1 mL.'],
          solution: ['Concentration each minute: ' + fx(dA, 2) + ' ÷ ' + fx(eps, 0) + ' = ' + sig(dA / eps * 1e6) + ' µM.',
            'Amount each minute: ' + sig(dA / eps * 1e6) + ' µmol/L × ' + fx(vol / 1000, 4) + ' L = ' + sig(umolMin) + ' µmol. That is ' + sig(umolMin) + ' units in the cell.',
            'The cell got ' + fx(samp / 1000, 3) + ' mL of sample, so ' + sig(umolMin) + ' ÷ ' + fx(samp / 1000, 3) + ' = ' + b(sig(key) + ' units/mL') + '.'] });
      }
    },
    read: function(r){
      var CASES = [
        { k: 'good', mg: [1, 0.08], u: [1, 0.78], t: 'Units/mg went up a lot and you kept most of the units.', a: 'A good step: it threw away protein and kept the enzyme.' },
        { k: 'pure', mg: [1, 0.72], u: [1, 0.74], t: 'A new kind of step barely changed units/mg.', a: 'The enzyme is close to pure, so there is little left to take away.' },
        { k: 'dead', mg: [1, 0.98], u: [1, 0.41], t: 'Units fell by more than half and the protein hardly changed.', a: 'The enzyme is losing its shape: activity is going, protein is not.' },
        { k: 'over', mg: [1, 0.3], u: [1, 1.35], t: 'The step came out with more units than went in.', a: 'The step removed something that was holding the enzyme back.' },
        { k: 'dilute', mg: [1, 1], u: [1, 1], t: 'You added three volumes of buffer. Units per mL fell to a quarter.', a: 'Nothing was purified or lost: the table uses totals, not concentrations.' }
      ];
      var c = r.pick(CASES), opts = M.shuffle(r, CASES.map(function(x){ return { key: x.k, t: x.a }; }));
      var mg0 = r.pick([120, 200, 280, 400, 500, 600, 750, 900, 1100]), u0 = r.pick([900, 1200, 1800, 2400, 3000, 3600, 4200]),
        jm = c.k === 'dilute' ? 1 : 1 + r.int(-12, 12) / 100, ju = c.k === 'dilute' ? 1 : 1 + r.int(-8, 8) / 100,
        mg1 = Math.round(mg0 * c.mg[1] * jm * 10) / 10, u1 = Math.round(u0 * c.u[1] * ju / 10) * 10, nm = c.k === 'dilute' ? 'After buffer' : r.pick(STEPNAMES);
      var rows = [{ name: 'Before', mg: mg0, units: u0 }, { name: nm, mg: mg1, units: u1 }];
      rows.forEach(function(x){ x.sa = x.units / x.mg; x.keep = x.units / u0; x.fold = x.sa / rows[0].sa; });
      var T1 = tableHtml(rows, -1, '');
      return base('read', { topic: 'purification-tables', answer: c.k, options: opts, cols: T1.cols, body: T1.rows, rows: rows, practice: '5', level: 'analyze', diff: 2,
        text: 'What does this step most likely mean?', todo: c.t,
        hints: ['Compare the two things that are measured: total protein and total units.', 'Protein going down with units staying up is purification. Units going down on their own is damage.'],
        solution: ['Protein: ' + mg0 + ' mg to ' + mg1 + ' mg. Units: ' + u0 + ' to ' + u1 + '.', 'Units per milligram went from ' + sig(rows[0].sa) + ' to ' + sig(rows[1].sa) + '.', b(c.a)] });
    },
    beads: function(r){
      for(;;){
        var ids = M.shuffle(r, Object.keys(PROT)), tgt = PROT[ids[0]], con = PROT[ids[1]];
        if(Math.abs(tgt.pI - con.pI) < 1.6) continue;
        var lo = Math.min(tgt.pI, con.pI), hi = Math.max(tgt.pI, con.pI), pH = Math.round((lo + hi) / 2 * 2) / 2;
        if(pH < 4 || pH > 9.5 || pH - lo < 0.7 || hi - pH < 0.7) continue;
        // at this pH the one with the higher pI is positive and sticks to negative beads
        var tgtPos = tgt.pI > pH, want = tgtPos ? 'cation' : 'anion', wrongPh = Math.round((tgtPos ? hi + 1.5 : lo - 1.5) * 2) / 2;
        if(wrongPh < 2 || wrongPh > 12) continue;
        var opts = M.shuffle(r, [
          { key: 'ok', t: (tgtPos ? 'Negative beads (cation exchanger)' : 'Positive beads (anion exchanger)') + ' at pH ' + fx(pH, 1) },
          { key: 'swap', t: (tgtPos ? 'Positive beads (anion exchanger)' : 'Negative beads (cation exchanger)') + ' at pH ' + fx(pH, 1) },
          { key: 'ph', t: (tgtPos ? 'Negative beads (cation exchanger)' : 'Positive beads (anion exchanger)') + ' at pH ' + fx(wrongPh, 1) },
          { key: 'pi', t: 'Either kind of beads at pH ' + fx(tgt.pI, 1) + ', the enzyme\u2019s own pI' }
        ]);
        return base('beads', { topic: 'protein-chromatography', answer: 'ok', options: opts, tgt: tgt.id, con: con.id, pH: pH, want: want, practice: '6', level: 'analyze', diff: 2,
          text: 'Your enzyme has a pI of ' + fx(tgt.pI, 2).replace(/0$/, '') + ' and is stable from pH 4 to 10. The main contaminant has a pI of ' + fx(con.pI, 2).replace(/0$/, '') + '. Which column and pH would hold your enzyme and let the contaminant run through?',
          todo: 'Above its pI a protein is negative; below it, positive.',
          hints: ['Work out the sign of each protein at the pH on offer. Above its pI a protein is negative.', 'A cation exchanger has negative beads and holds positive proteins. Name the beads, not the ions.'],
          solution: ['At pH ' + fx(pH, 1) + ' your enzyme is ' + (tgtPos ? 'positive' : 'negative') + ' (pH is ' + (tgtPos ? 'below' : 'above') + ' its pI of ' + fx(tgt.pI, 2).replace(/0$/, '') + ').',
            'The contaminant is ' + (tgtPos ? 'negative' : 'positive') + ' there, so it runs straight through.',
            b((tgtPos ? 'Negative beads, a cation exchanger' : 'Positive beads, an anion exchanger')) + ', at pH ' + fx(pH, 1) + ': your enzyme sticks, and salt brings it off later.'] });
      }
    },
    sec: function(r){
      for(;;){
        var m1 = r.pick([670, 440, 200, 150, 158]), m2 = r.pick([17, 15, 13.7, 12.4, 29]), v1 = r.int(44, 58), v2 = v1 + r.int(14, 26), v = v1 + r.int(3, v2 - v1 - 3);
        var key = gelMass(v, [[m1, v1], [m2, v2]]);
        if(key < m2 * 1.15 || key > m1 * 0.87) continue;
        key = +key.toPrecision(3);
        var tol = Math.max(0.6, key * 0.07), lin = m1 + (v - v1) / (v2 - v1) * (m2 - m1);
        return base('sec', { topic: 'protein-chromatography', m1: m1, m2: m2, v1: v1, v2: v2, v: v, key: key, tol: tol, label: 'Mass (kDa)', practice: '5', level: 'apply', diff: 2,
          text: 'On a size-exclusion column a ' + m1 + ' kDa protein comes off at ' + v1 + ' mL and a ' + m2 + ' kDa protein at ' + v2 + ' mL. Your protein comes off at ' + v + ' mL. How large is it?',
          todo: 'Over the working range, log(mass) falls in a straight line with volume. Answer in kDa.',
          slips: slips(key, tol, [{ value: lin, why: 'You went straight down in mass. The straight line is in <b>log</b>(mass), not in mass.' },
            { value: gelMass(v1 + v2 - v, [[m1, v1], [m2, v2]]), why: 'That is the mass at the volume measured from the other end. Large proteins come off first, at the small volume.' },
            { value: Math.sqrt(m1 * m2), why: 'That is halfway between the two markers. Your protein is at ' + v + ' mL, not in the middle.' }]),
          hints: ['Work out how much log(mass) falls per mL between the two markers.', 'log(' + m1 + ') = ' + fx(Math.log10(m1), 2) + ' and log(' + m2 + ') = ' + fx(Math.log10(m2), 2) + ', over ' + (v2 - v1) + ' mL.'],
          solution: ['Slope: log(mass) falls from ' + fx(Math.log10(m1), 2) + ' to ' + fx(Math.log10(m2), 2) + ' over ' + (v2 - v1) + ' mL, so ' + fx((Math.log10(m1) - Math.log10(m2)) / (v2 - v1), 4) + ' for each mL.',
            'At ' + v + ' mL you are ' + (v - v1) + ' mL past the first marker, so log(mass) falls by ' + fx((v - v1) * (Math.log10(m1) - Math.log10(m2)) / (v2 - v1), 3) + '.',
            'log M = ' + fx(Math.log10(m1), 2) + ' − ' + fx((v - v1) * (Math.log10(m1) - Math.log10(m2)) / (v2 - v1), 3) + ' = ' + fx(Math.log10(key), 2) + ', so M = ' + b(sig(key) + ' kDa') + '.',
            'This is the size of the folded protein with all its subunits.'] });
      }
    },
    gel: function(r){
      if(r() < 0.45){ // put the protein together from three measurements
        var a = r.pick([60, 55, 50, 45, 40]), z = r.pick([30, 28, 25, 22, 20]), n = r.pick([2, 2, 3]);
        var pair = a + z, whole = pair * n;
        var right = n === 2 ? 'Four chains: two pairs, each a ' + a + ' kDa joined to a ' + z + ' kDa by a disulfide bond, and the pairs held together by noncovalent contacts.'
          : 'Six chains: three pairs, each a ' + a + ' kDa joined to a ' + z + ' kDa by a disulfide bond, held together by noncovalent contacts.';
        var opts = M.shuffle(r, [{ key: 'ok', t: right },
          { key: 'nos', t: 'Two chains of ' + pair + ' kDa, each folded on itself, with no disulfide bonds between chains.' },
          { key: 'one', t: 'One chain of ' + whole + ' kDa that the gel cut into pieces.' },
          { key: 'flat', t: n * 2 + ' separate chains, ' + n + ' of ' + a + ' kDa and ' + n + ' of ' + z + ' kDa, with no disulfide bonds at all.' }]);
        return base('gel', { topic: 'protein-electrophoresis', ask: 'build', answer: 'ok', options: opts, a: a, z: z, n: n, practice: '5', level: 'analyze', diff: 3,
          text: 'Size exclusion gives ' + whole + ' kDa. An SDS gel with the disulfide bonds left alone gives one band at ' + pair + ' kDa. The reducing gel gives bands at ' + a + ' and ' + z + ' kDa. What is the protein made of?',
          todo: 'Start with the single chains, then add the disulfide bonds back, then the noncovalent contacts.',
          hints: ['The reducing gel shows the single chains. How many kinds are there?', a + ' + ' + z + ' = ' + pair + ', the band on the gel that kept its disulfide bonds. Now compare ' + pair + ' with ' + whole + '.'],
          solution: ['Single chains: two kinds, ' + a + ' kDa and ' + z + ' kDa.', 'With the disulfide bonds back: ' + a + ' + ' + z + ' = ' + pair + ' kDa, so one of each is joined by S–S.',
            'With the noncovalent contacts back: ' + whole + ' ÷ ' + pair + ' = ' + n + ', so ' + n + ' of those units stick together.', b(right)] });
      }
      for(;;){
        var k1 = r.pick([97, 80, 75, 66, 60]), k2 = r.pick([25, 22, 20, 18, 14.4]), d1 = r.int(14, 24), d2 = d1 + r.int(18, 30), d = d1 + r.int(4, d2 - d1 - 4);
        var key2 = gelMass(d, [[k1, d1], [k2, d2]]);
        if(key2 < k2 * 1.15 || key2 > k1 * 0.87) continue;
        key2 = +key2.toPrecision(3);
        var tol2 = Math.max(0.5, key2 * 0.07), mean = (k1 + k2) / 2, lin2 = k1 + (d - d1) / (d2 - d1) * (k2 - k1);
        return base('gel', { topic: 'protein-electrophoresis', ask: 'mass', k1: k1, k2: k2, d1: d1, d2: d2, d: d, key: key2, tol: tol2, label: 'Mass (kDa)', practice: '5', level: 'apply', diff: 2,
          text: 'On an SDS gel a ' + k1 + ' kDa chain moved ' + d1 + ' mm and a ' + k2 + ' kDa chain moved ' + d2 + ' mm. Your band moved ' + d + ' mm. What is its mass?',
          todo: 'log(mass) falls in a nearly straight line with distance. Answer in kDa.',
          slips: slips(key2, tol2, [{ value: lin2, why: 'You went straight down in mass. Average the <b>logs</b>, not the masses.' },
            { value: mean, why: 'That is the plain average of the two markers, and it is too high. Work in log(mass).' },
            { value: gelMass(d1 + d2 - d, [[k1, d1], [k2, d2]]), why: 'You measured from the wrong end. On a gel the small chains move farthest.' }]),
          hints: ['Find where your band sits between the two markers, as a share of the distance between them.', 'log(' + k1 + ') = ' + fx(Math.log10(k1), 2) + ' and log(' + k2 + ') = ' + fx(Math.log10(k2), 2) + '.'],
          solution: ['Your band is ' + (d - d1) + ' mm past the ' + k1 + ' kDa marker, out of ' + (d2 - d1) + ' mm between the markers.',
            'log M = ' + fx(Math.log10(k1), 2) + ' − ' + fx((d - d1) / (d2 - d1), 3) + ' × (' + fx(Math.log10(k1), 2) + ' − ' + fx(Math.log10(k2), 2) + ') = ' + fx(Math.log10(key2), 2) + '.',
            '10^' + fx(Math.log10(key2), 2) + ' = ' + b(sig(key2) + ' kDa') + '. This is one chain: SDS has taken the subunits apart.'] });
      }
    },
    pool: function(r){
      for(;;){
        var mix = r.pick(MIXES), st = start(mix.id), kinds = mix.tag ? ['iex', 'sec', 'aff'] : ['iex', 'sec', 'as'], before = null;
        if(r() < 0.55){ before = pick1(r, kinds); var bl = slices(st, before), bw = bestWin(bl, st, mix.target, 0.65);
          if(!bw) continue; st = after(st, before, bw.lo, bw.hi); kinds = kinds.filter(function(k){ return k !== before.value; }); }
        var step = pick1(r, kinds), sl = slices(st, step), best = null, i, j;
        for(i = 0; i < N; i++) for(j = i; j < Math.min(N, i + 9); j++){ var mg = pool(sl, i, j), tot = totalMg(mg), keep = mg[mix.target] / st.mg[mix.target], pu = tot > 0 ? mg[mix.target] / tot : 0;
          if(keep < 0.6) continue; var sc = pu; if(!best || sc > best.sc) best = { lo: i, hi: j, sc: sc, keep: keep, pu: pu }; }
        if(!best || best.pu < 0.12 || best.pu / purity(st) < 1.6) continue;
        var want = Math.round(Math.min(best.pu * 0.9, best.pu - 0.02) * 100) / 100;
        if(want < 0.15) continue;
        return base('pool', { topic: 'protein-chromatography', mix: mix.id, before: before ? { value: before.value, resin: before.resin || null, pH: before.pH == null ? null : before.pH, lo: st.rows[0].lo, hi: st.rows[0].hi } : null,
          sv: step.value, resin: step.resin || null, pH: step.pH == null ? null : step.pH, key: [best.lo, best.hi], want: want, keepMin: 0.6, practice: '5', level: 'analyze', diff: 3,
          text: 'The ' + mix.name.toLowerCase() + (before ? ', already through ' + runName(before) + ',' : '') + ' has been run on ' + runName(step) + '. Pool it so you keep at least 60% of the ' + nameOf(mix.target).toLowerCase() + ' and come out at least ' + pc(want) + ' pure.',
          todo: 'Drag the two ends of the bracket, then press Check. Widening keeps more enzyme and more junk with it.',
          hints: ['Find where the enzyme comes off, then look at what comes off with it.', 'Take the slices under the enzyme\u2019s peak, and stop where the neighboring protein starts.'],
          solution: ['The enzyme comes off around ' + sl.label(Math.round(sl.peak && sl.peak[mix.target] != null ? sl.peak[mix.target] : best.lo)) + '.',
            'Pooling ' + sl.label(best.lo) + ' to ' + sl.label(best.hi) + ' keeps ' + pc(best.keep) + ' of it at ' + pc(best.pu) + ' pure.',
            'Wider keeps more enzyme and more of its neighbors; narrower is purer and throws enzyme away.'] });
      }
    },
    plan: function(r){
      if(r() < 0.5){ // several steps, each keeping a share: what is left at the end
        var n = r.int(2, 6), each = r.pick([0.6, 0.65, 0.7, 0.72, 0.75, 0.78, 0.8, 0.82, 0.85, 0.88, 0.9, 0.92]), key = 100 * Math.pow(each, n), tol = 1.2;
        return base('plan', { ask: 'chain', n: n, each: each, key: key, tol: tol, label: 'Overall yield (%)', practice: '4', level: 'apply', diff: 2,
          text: 'A purification has ' + n + ' steps. Each one keeps ' + pc(each) + ' of the enzyme. What is the overall yield?', todo: 'A whole percent is close enough.',
          slips: slips(key, tol, [{ value: 100 * each * n, why: 'Steps multiply, they do not add. Each step takes its share of what is left.' },
            { value: 100 * (1 - n * (1 - each)), why: 'You added the losses. Multiply the shares kept instead.' },
            { value: 100 * Math.pow(each, n - 1), why: 'That is ' + (n - 1) + ' steps. There are ' + n + '.' },
            { value: 100 * Math.pow(each, n + 1), why: 'That is ' + (n + 1) + ' steps. There are ' + n + '.' },
            { value: 100 * each, why: 'That is one step. Every later step takes its share of what is left.' }]),
          hints: ['Each step keeps a share of what came into it, not of the start.', fx(each, 2) + ' multiplied by itself ' + n + ' times.'],
          solution: ['After one step: ' + pc(each) + '. After two: ' + pc(each * each) + '.', fx(each, 2) + '^' + n + ' = ' + b(pc(key / 100)) + '.', 'Each step costs enzyme, so use few steps and choose ones that remove a lot.'] });
      }
      var P = [['Ion exchange at pH 8', 'charge'], ['Ion exchange at pH 5', 'charge'], ['Size exclusion', 'size'], ['A second size-exclusion column', 'size'], ['Ni affinity', 'binding'], ['Ammonium sulfate cut', 'solubility']];
      var first = r.pick(P), same = M.shuffle(r, P.filter(function(x){ return x[1] === first[1] && x[0] !== first[0]; }))[0];
      if(!same) return GEN.plan(r);
      var diff = M.shuffle(r, P.filter(function(x){ return x[1] !== first[1]; })).slice(0, 2);
      var opts = M.shuffle(r, [{ key: 'ok', t: diff[0][0] }, { key: 'same', t: same[0] }, { key: 'repeat', t: first[0] + ' again' }, { key: 'alt', t: diff[1][0] }]);
      return base('plan', { topic: 'protein-chromatography', ask: 'pair', answer: 'ok', options: opts, first: first[0], practice: '6', level: 'analyze', diff: 2,
        text: 'Your first step is ' + b(first[0]) + '. Which second step adds the most?', todo: 'After a step, ask what the proteins that are left still differ in.',
        hints: ['Two steps that sort on the same property add little: the second one finds the same differences gone.', 'The first step already sorted by ' + first[1] + '.'],
        solution: ['The first step sorted by ' + first[1] + ', so what is left is alike in ' + first[1] + '.', 'Sorting by ' + first[1] + ' again finds almost nothing new.', b(diff[0][0]) + ' uses a different property, so it cuts the mixture a different way.'] });
    }
  };
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }

  function check(p, a){
    if(p.type === 'pool'){
      var v = a || {}, keep = v.keep, pu = v.purity;
      if(keep == null) return { blank: true, why: ['Drag the bracket over some fractions first.'] };
      if(keep >= p.keepMin - 1e-9 && pu >= p.want - 1e-9) return { ok: true, why: [] };
      if(keep < p.keepMin - 1e-9) return { ok: false, why: ['That pool keeps only ' + pc(keep) + ' of the enzyme, and you need ' + pc(p.keepMin) + '. Widen the bracket over the enzyme\u2019s peak.'] };
      return { ok: false, why: ['That pool is ' + pc(pu) + ' pure, and you need ' + pc(p.want) + '. Narrow it, or move it off the protein that comes off beside the enzyme.'] };
    }
    if(p.options){
      if(!a) return { blank: true, why: ['Choose an answer.'] };
      if(a === p.answer) return { ok: true, why: [] };
      var W = {
        swap: 'An exchanger is named after the ions it holds, so those beads carry the opposite charge. Work out the sign of your enzyme first.',
        ph: 'At that pH both proteins have the same sign, so both do the same thing. Choose a pH between the two pI values.',
        pi: 'At its own pI a protein has no net charge, so it binds to neither kind of beads.',
        nos: 'A band that moves on the reducing gel and not on the other one means a disulfide bond was holding chains together.',
        one: 'SDS does not cut chains. Every band on a reducing gel is a whole chain.',
        flat: 'The gel that kept its disulfide bonds showed a single joined band, so two chains are tied together.',
        same: 'That sorts on the same property as the first step, so it finds the differences already used up.',
        repeat: 'Running the same column again finds the same differences, which the first run has already used.',
        alt: 'That would work, but another one on the list cuts the mixture on a property the first step left alone.',
        good: 'Losing almost no units while the protein falls is purification, not damage.',
        pure: 'Units per milligram hardly moving after a new kind of step means there is little junk left to remove.',
        dead: 'Units falling on their own, with the protein unchanged, is the enzyme unfolding.',
        over: 'More units out than in happens when a step takes away something that was holding the enzyme back.',
        dilute: 'Adding buffer changes units per mL and leaves the totals alone.'
      };
      return { ok: false, why: [W[a] || 'Not that one. Read what each number did between the two rows.'] };
    }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number.'] };
    if(isNaN(n)) return { blank: true, why: ['Type one number, such as ' + (p.label === 'Yield (%)' || p.label === 'Overall yield (%)' ? '63' : '38') + '.'] };
    if(Math.abs(n - p.key) <= p.tol + 1e-9) return { ok: true, why: [] };
    var m = (p.slips || []).filter(function(s){ return Math.abs(n - s.value) <= p.tol; })[0]; if(m) return { ok: false, why: [m.why] };
    if(Math.abs(n - p.key) <= 2.4 * p.tol) return { ok: false, why: ['Close. Keep more digits and round at the end.'] };
    return { ok: false, why: [p.type === 'table' ? 'Not yet. Divide along the row for units/mg, and compare with the crude extract for yield and fold.'
      : p.type === 'units' ? 'Not yet. Concentration first, then amount, then scale to 1 mL of sample.'
      : p.type === 'plan' ? 'Not yet. Each step keeps its share of what the one before it handed over.'
      : 'Not yet. Work in log(mass): it is the log, not the mass, that falls in a straight line.'] };
  }

  M.register('purificationLab', { PROT: PROT, MIXES: MIXES, STEPS: STEPS, SRC: SRC, N: N, AS_STEP: AS_STEP, SEC: [SEC_HI, SEC_LO, SEC_I0, SEC_I1],
    mixOf: mixOf, listOf: listOf, stepOf: stepOf, start: start, slices: slices, pool: pool, after: after, table: table, totalMg: totalMg, purity: purity, setText: setText,
    peakOf: peakOf, gelMm: gelMm, gelMass: gelMass, cause: cause, pc: pc, sig: sig, fx: fx, nameOf: nameOf, listNames: listNames,
    readNum: readNum, TYPES: TYPES, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
