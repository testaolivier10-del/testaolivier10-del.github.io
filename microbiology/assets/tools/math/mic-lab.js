/* MIC Lab model: MbiMath.micLab (docs/tools-v2-mic-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the page,
   the validator (scripts/lib/microbiology-tool-checks/mic-lab.mjs) and the test run this code. Every drug, strain and cutoff
   here is made up. Concentrations in mg/L (= µg per mL), lengths in mm, time in hours.

   A drug is { id, load (µg in the disk), D (mm²/h in agar), S, R (MIC cutoffs: susceptible at S or less, resistant at R or
   more), a, b (kill: log10 drop at the MIC, and more per doubling) }.

     conc(d, r, t), reach(d, c, t)   the drug in the agar, r mm from the middle of the disk, t hours after it is laid down
     zone(d, mic)                  the clear zone in mm across, disk included; 6 (the disk) when there is none
     cuts(d), report(d, mm)        the zone cutoffs that go with the MIC cutoffs; 'S' | 'I' | 'R'
     tubes(row, mic, d, N0)        what each tube holds after the night: { c, clear, alive, col }
     readMic(tubes), readMbc(tubes, start)   index of the tube, or 'low' | 'high' (off the row); null
     chainPlate, chainTubes        why: [{ t, role, say }]
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.MbiMath;
  if(!M) return;
  var DISK = 6, DEPTH = 4, EDGE_H = 8, NIGHT = 18; // disk across, agar depth, when the edge is set, when it is read
  var STOPS = [0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32, 64], ROW = [0, 0.25, 0.5, 1, 2, 4, 8, 16], N0 = 2e5, PLATED = 0.1, FULL = 1e9;
  var DRUGS = [
    { id: 'A', load: 100, D: 0.5, S: 1, R: 4, a: 1.6, b: 1.5, mic: 2 },
    { id: 'B', load: 10, D: 0.45, S: 1, R: 4, a: 3.4, b: 1.5, mic: 0.5 },
    { id: 'C', load: 10, D: 0.35, S: 0.25, R: 1, a: 0.8, b: 1.15, mic: 1 },
    { id: 'D', load: 30, D: 0.15, S: 2, R: 8, a: 0.4, b: 0.15, mic: 1 }
  ];
  var WORD = { S: 'susceptible', I: 'intermediate', R: 'resistant' };

  /* ---- the plate. A thin layer of agar; the disk (6 mm) lets its drug go at the start, and it spreads sideways. The exact
     solution for a round source: a sum over rings of the disk, with the Bessel function I0 (scaled by its own growth). */
  function i0e(x){ // exp(-x) I0(x), Abramowitz and Stegun 9.8.1 and 9.8.2
    var t; if(x < 3.75){ t = x / 3.75; t *= t; return Math.exp(-x) * (1 + t * (3.5156229 + t * (3.0899424 + t * (1.2067492 + t * (0.2659732 + t * (0.0360768 + t * 0.0045813)))))); }
    t = 3.75 / x; return (0.39894228 + t * (0.01328592 + t * (0.00225319 + t * (-0.00157565 + t * (0.00916281 + t * (-0.02057706 + t * (0.02635537 + t * (-0.01647633 + t * 0.00392377)))))))) / Math.sqrt(x);
  }
  function conc(d, r, t){
    var w = 4 * d.D * t, a = DISK / 2, n = 24, h = a / n, sum = 0, i, q; // Simpson over the rings of the disk
    for(i = 1; i <= n; i++){ q = i * h; sum += (i === n ? 1 : i % 2 ? 4 : 2) * q * Math.exp(-(r - q) * (r - q) / w) * i0e(2 * r * q / w); }
    return 1000 * d.load / (Math.PI * a * a * DEPTH) * 2 / w * sum * h / 3;
  }
  function reach(d, c, t){ // how far out the drug is still at c or more
    if(conc(d, 0, t) <= c) return 0; var lo = 0, hi = 60, k, m; for(k = 0; k < 30; k++){ m = (lo + hi) / 2; if(conc(d, m, t) > c) lo = m; else hi = m; } return (lo + hi) / 2;
  }
  var KEPT = {}; // each zone is worked out once
  function zone(d, mic){ var k = d.load + '|' + d.D + '|' + mic; return KEPT[k] || (KEPT[k] = Math.max(DISK, 2 * reach(d, mic, EDGE_H))); }
  function mm(z){ return Math.round(z); }
  function cuts(d){ return { S: mm(zone(d, d.S)), R: mm(zone(d, d.R)) }; }
  function report(d, z){ var c = cuts(d); return mm(z) >= c.S ? 'S' : mm(z) <= c.R ? 'R' : 'I'; }

  /* ---- the tubes */
  function drop(d, c, mic){ return d.a + d.b * Math.log(c / mic) / Math.LN2; }
  function tubes(row, mic, d, start){
    start = start || N0;
    return row.map(function(c){
      if(c < mic) return { c: c, clear: false, alive: FULL * (1 - 0.6 * c / mic), col: null };
      var n = Math.round(start * PLATED * Math.pow(10, -drop(d, c, mic))); return { c: c, clear: true, alive: n / PLATED, col: n };
    });
  }
  function readMic(L){ var i = L.findIndex(function(t){ return t.clear && t.c > 0; }); return i < 0 ? 'high' : i <= 1 ? 'low' : i; }
  function firstClear(L){ return L.findIndex(function(t){ return t.clear && t.c > 0; }); }
  function cutoff(start){ return start * PLATED / 1000; }
  function readMbc(L, start){ var i = firstClear(L), k = cutoff(start || N0), j; if(i < 0) return null; for(j = i; j < L.length; j++) if(L[j].col <= k) return j; return 'high'; }

  /* ---- words */
  function num(x){ return String(+x.toFixed(4)); }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function colonies(n){ return n > 300 ? 'over 300' : String(n); }
  function micWord(L){ var i = readMic(L); return i === 'high' ? 'above ' + num(L[L.length - 1].c) : i === 'low' ? num(L[1].c) + ' or less' : num(L[i].c); }
  function chainPlate(d, mic){
    var z = mm(zone(d, mic)), c = cuts(d), r = report(d, z), none = z <= DISK;
    return [{ t: 'MIC ' + num(mic) + ' mg/L', role: 'mic' }, none ? { t: 'the drug is never that strong outside the disk', role: 'drug' } : { t: 'growth starts where the drug thins out to ' + num(mic), role: 'drug' },
      { t: none ? 'no zone' : 'zone ' + z + ' mm', role: 'zone' }, { t: 'drug ' + d.id + ' needs ' + c.S + ' mm: ' + WORD[r], role: r }];
  }
  function kills(ratio){ return ratio <= 4; }
  function chainTubes(L, done, last, start){ // done: { index: true } plated; last: the tube plated last
    start = start || N0; var i = firstClear(L), m = readMbc(L, start), k = cutoff(start), out = [];
    if(i < 0){ out = [{ t: 'every tube is cloudy', role: 'grow' }, { t: 'MIC above ' + num(L[L.length - 1].c) + ' mg/L', role: 'mic' }]; if(last != null) out.push({ t: 'cloudy tubes cover their plates', role: 'grow' }); return out; }
    var mw = micWord(L), head = { t: 'MIC ' + (/ or less$/.test(mw) ? mw.replace(' or less', ' mg/L or less') : mw + ' mg/L'), role: 'mic' }, all = found(L, done, start);
    if(all && m === 'high'){ var top = L[L.length - 1].c / L[i].c; return [head, { t: 'even ' + num(L[L.length - 1].c) + ' mg/L leaves too many alive', role: 'grow' }, { t: 'MBC above ' + num(L[L.length - 1].c), role: 'mbc' }, i > 1 && top >= 4 ? { t: 'bacteriostatic: it mostly stops this strain', role: 'mbc' } : { t: 'stronger tubes are needed to say more', role: 'off' }]; }
    if(all){ if(i <= 1) return [head, { t: 'MBC ' + num(L[m].c) + ' mg/L', role: 'mbc' }, { t: 'weaker tubes are needed to compare them', role: 'off' }]; var q = L[m].c / L[i].c; return [head, { t: 'MBC ' + num(L[m].c) + ' mg/L', role: 'mbc' }, { t: q === 1 ? 'the same tube' : num(q) + ' times the MIC', role: 'mbc' }, { t: kills(q) ? 'bactericidal: it kills this strain' : 'bacteriostatic: it mostly stops this strain', role: 'mbc' }]; }
    if(last == null) return [{ t: num(L[i].c) + ' mg/L is the weakest clear tube', role: 'mic' }, head, { t: 'clear means growth stopped, not that cells are dead', role: 'grow' }];
    var t = L[last]; if(!t.clear) return [{ t: 'a cloudy tube is full of living cells', role: 'grow' }, { t: 'they cover the plate', role: 'grow' }];
    return [{ t: num(t.c) + ' mg/L: ' + colonies(t.col) + ' of ' + com(start * PLATED) + ' cells lived', role: 'grow' }, t.col > k ? { t: 'more than ' + num(k) + ', so not 99.9% dead', role: 'grow' } : { t: num(k) + ' or fewer: 99.9% dead', role: 'mbc' }, t.col > k ? { t: 'try a stronger tube', role: 'mbc' } : { t: 'does a weaker tube do it too?', role: 'mbc' }];
  }
  /* The MBC is found once its plate and the plate of the clear tube just below it are there (or, off the row, the last plate). */
  function found(L, done, start){ var i = firstClear(L), m = readMbc(L, start); if(i < 0) return false; if(m === 'high') return !!done[L.length - 1]; return !!done[m] && (m === i || !!done[m - 1]); }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'mic', label: 'Find the MIC' }, { value: 'mbc', label: 'Find the MBC' }, { value: 'kill', label: 'Kills or only stops' }, { value: 'report', label: 'Read a zone' }, { value: 'pick', label: 'Which drug?' }, { value: 'compare', label: 'Compare two zones' }];
  var TOPIC = 'susceptibility-testing';
  function base(type, o){ o.type = type; o.topic = TOPIC; return o; }
  function row(top){ var a = [0]; for(var i = 6; i >= 0; i--) a.push(top / Math.pow(2, i)); return a; }
  function deal(r, top, i, m, start){ // a row whose first clear tube is i and whose MBC tube is m (8: off the row)
    var L = row(top).map(function(c, j){ return { c: c, clear: j >= i, alive: j < i ? FULL * (1 - 0.6 * c / (top / Math.pow(2, 7 - i))) : 0, col: null }; }), k = cutoff(start), j, n;
    n = Math.round(k * (0.3 + r() * 0.5)); for(j = m; j < 8; j++){ L[j].col = n; n = Math.floor(n * r() * 0.3); }
    n = Math.round(k * (1.6 + r() * 1.6)); for(j = Math.min(m, 8) - 1; j >= i; j--){ L[j].col = n; n = Math.round(n * (2.2 + r() * 5)); }
    L.forEach(function(t){ if(t.clear) t.alive = t.col / PLATED; }); return L;
  }
  function drugOf(r, id){
    for(;;){ var s = r.pick([1, 2, 3, 4, 5]), wide = r() < 0.3 ? 8 : 4, d = { id: id, load: r.pick([5, 10, 15, 30, 50, 100]), D: r.pick([0.13, 0.16, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.54]), S: STOPS[s], R: STOPS[s] * wide, a: 1, b: 1, mic: r.pick(STOPS) }, c = cuts(d), z = mm(zone(d, d.mic));
      if(c.R < 8 || c.S - c.R < 2 || c.S > 26 || z > 26 || z === 7) continue; d.z = z; d.rep = report(d, z); if(d.rep === (d.mic <= d.S ? 'S' : d.mic >= d.R ? 'R' : 'I')) return d; } // the zone and the MIC must agree
  }
  function set4(r, ok){ for(;;){ var L = ['A', 'B', 'C', 'D'].map(function(id){ return drugOf(r, id); }), z = L.map(function(d){ return d.z; }); if(new Set(z).size === 4 && z.filter(function(x){ return x <= DISK; }).length < 2 && ok(L)) return L; } }
  function cutText(d){ var c = cuts(d); return 'susceptible at ' + c.S + ' mm or more, resistant at ' + c.R + ' mm or less'; }
  function tubeNames(L){ return L.map(function(t, j){ return { key: j, t: j ? num(t.c) + ' mg/L' : 'no drug' }; }); }
  function micSlips(L, i, j){ if(j === 0) return 'That tube has no drug. It only shows that the bacteria were alive.'; return j === i - 1 ? 'That tube is cloudy: the strain still grew. The MIC is the first clear one.' : j < i ? 'That tube is cloudy, so the drug is too weak there.' : 'It is clear, but a weaker tube is clear too. Look for the lowest one.'; }
  var GEN = {
    mic: function(r){
      var i = r.int(2, 6), top = r.pick([8, 16, 32, 64]), L = deal(r, top, i, Math.min(8, i + r.int(0, 3)), N0);
      return base('mic', { tubes: L, start: N0, plates: false, answer: i, practice: '5', level: 'apply', diff: 1,
        text: 'A made-up strain spent the night in these tubes. What is the MIC?', todo: 'Tap the tube that shows it, then press Check.',
        hints: ['Cloudy means the strain grew. Clear means it did not.', 'The MIC is the <b>lowest</b> amount of drug with no visible growth. ' + num(L[i - 1].c) + ' mg/L is still cloudy.'],
        solution: ['The tube with no drug is cloudy, so the strain was alive and the test counts.', num(L[i - 1].c) + ' mg/L is cloudy and ' + num(L[i].c) + ' mg/L is clear.', 'The MIC is ' + num(L[i].c) + ' mg/L.'] });
    },
    mbc: function(r){
      var i = r.int(2, 4), m = r.int(i + 1, Math.min(7, i + 3)), start = r.pick([1e5, 2e5, 3e5, 4e5, 5e5]), top = r.pick([8, 16, 32, 64]), L = deal(r, top, i, m, start), k = cutoff(start);
      return base('mbc', { tubes: L, start: start, plates: true, answer: m, practice: '4', level: 'analyze', diff: 3,
        text: 'Each tube started with ' + com(start) + ' cells per mL. After the night, 0.1 mL from each clear tube went on a plate without drug. The colonies are counted. What is the MBC?', todo: 'Tap the tube or its plate, then press Check.',
        hints: ['The MBC is the lowest amount that kills at least 99.9%, so 0.1% or less may be left.', '0.1 mL held ' + com(start * PLATED) + ' cells at the start. 0.1% of that is ' + num(k) + ' colonies.'],
        solution: ['Cells in 0.1 mL at the start: ' + com(start) + ' × 0.1 = ' + com(start * PLATED) + '.', '0.1% of ' + com(start * PLATED) + ' is ' + num(k) + '. A plate with ' + num(k) + ' colonies or fewer means 99.9% dead.', num(L[m - 1].c) + ' mg/L left ' + colonies(L[m - 1].col) + ', too many. ' + num(L[m].c) + ' mg/L left ' + L[m].col + '.', 'The MBC is ' + num(L[m].c) + ' mg/L.'] });
    },
    kill: function(r){
      var e = r.pick([1, 2, 3, 4, 5]), i = r.int(2, 7 - e), m = i + e, q = Math.pow(2, e), top = r.pick([8, 16, 32, 64]), L = deal(r, top, i, m, N0), ok = kills(q), W = function(x, y){ return 'MBC / MIC = ' + x + '. ' + (y ? 'Bactericidal: it kills.' : 'Bacteriostatic: it mostly stops growth.'); };
      return base('kill', { tubes: L, start: N0, plates: true, answer: ok ? 'kills' : 'stops', ratio: q, mic: L[i].c, mbc: L[m].c, practice: '5', level: 'analyze', diff: 3,
        text: 'Tubes started with 200,000 cells per mL, and 0.1 mL of each clear tube was plated. Does this made-up drug kill the strain, or mostly just stop it?', todo: 'Use the common rule: it kills when MBC / MIC is 4 or less.',
        options: M.shuffle(r, [{ key: ok ? 'kills' : 'stops', t: W(q, ok) }, { key: 'verdict', t: W(q, !ok), why: 'The ratio is right. By the rule, 4 or less means it kills, and more than 4 means it mostly stops growth.' },
          { key: 'cloudy', t: W(2 * q, kills(2 * q)), why: 'You took the last cloudy tube as the MIC. It is the first clear one.' }, { key: 'clear', t: W(1, true), why: 'Clear only means that growth stopped. The plates show who is still alive: 20 colonies or fewer means 99.9% dead.' }]),
        hints: ['Find the MIC in the tubes and the MBC on the plates. 200,000 per mL puts 20,000 cells on a plate, and 0.1% of that is 20.', 'The MIC is ' + num(L[i].c) + ' mg/L. The lowest plate with 20 colonies or fewer is ' + num(L[m].c) + ' mg/L.'],
        solution: ['MIC: the first clear tube, ' + num(L[i].c) + ' mg/L.', 'MBC: the lowest plate with 20 colonies or fewer, ' + num(L[m].c) + ' mg/L.', num(L[m].c) + ' / ' + num(L[i].c) + ' = ' + q + (ok ? ', which is 4 or less: it kills this strain.' : ', which is more than 4: it mostly stops growth.')] });
    },
    report: function(r){
      var want = r.pick(['S', 'I', 'I', 'R']), L = set4(r, function(L){ return L.some(function(d){ return d.rep === want && d.z > DISK; }); }), d = r.pick(L.filter(function(x){ return x.rep === want && x.z > DISK; })), c = cuts(d), w = d.rep;
      var why = { S: 'Susceptible needs ' + c.S + ' mm or more. This zone is ' + d.z + ' mm.', R: 'Resistant means ' + c.R + ' mm or less. This zone is ' + d.z + ' mm.', I: d.z + ' mm does not lie between ' + c.R + ' and ' + c.S + ' mm.' };
      return base('report', { drugs: L, ask: d.id, answer: w, practice: '5', level: 'apply', diff: 2,
        text: 'Four made-up drugs on one strain. What does the lab report for drug ' + d.id + '?', todo: 'Its zone is measured on the plate. Compare it with its own cutoffs.',
        options: ['S', 'I', 'R'].map(function(k){ return { key: k, t: WORD[k].charAt(0).toUpperCase() + WORD[k].slice(1), why: k === w ? undefined : why[k] }; }),
        hints: ['Use the row of drug ' + d.id + ' only. Other drugs have other cutoffs.', 'The zone is ' + d.z + ' mm. Drug ' + d.id + ' is ' + cutText(d) + '.'],
        solution: ['Zone of drug ' + d.id + ': ' + d.z + ' mm, disk included.', 'Its cutoffs: ' + cutText(d) + '.', d.z + (w === 'S' ? ' is ' + c.S + ' or more' : w === 'R' ? ' is ' + c.R + ' or less' : ' lies between ' + c.R + ' and ' + c.S) + ', so ' + WORD[w] + '.'] });
    },
    pick: function(r){
      var L = set4(r, function(L){ var s = L.filter(function(d){ return d.rep === 'S'; }), b = Math.max.apply(null, L.map(function(d){ return d.z; })); return s.length === 1 && s[0].z < b && b > DISK; }), d = L.filter(function(x){ return x.rep === 'S'; })[0], big = L.slice().sort(function(a, b){ return b.z - a.z; })[0];
      return base('pick', { drugs: L, answer: d.id, practice: '5', level: 'analyze', diff: 2,
        text: 'The strain counts as susceptible to only one of these made-up drugs. Which one?', todo: 'Compare each zone with the cutoffs in its row.',
        options: L.map(function(x){ var c = cuts(x); return { key: x.id, t: 'Drug ' + x.id + (x.z <= DISK ? ', no zone' : ', zone ' + x.z + ' mm'), why: x === d ? undefined : (x === big ? 'It has the largest zone, but size alone does not decide. ' : '') + 'Drug ' + x.id + ' needs ' + c.S + ' mm, and ' + (x.z <= DISK ? 'it has no zone.' : 'its zone is ' + x.z + ' mm.') }; }),
        hints: ['The largest zone is a trap. Each drug has its own cutoff.', 'Drug ' + big.id + ' needs ' + cuts(big).S + ' mm and has ' + big.z + ' mm. Check the other three the same way.'],
        solution: L.map(function(x){ return 'Drug ' + x.id + ': ' + (x.z <= DISK ? 'no zone' : x.z + ' mm') + ', and it needs ' + cuts(x).S + '. ' + (x === d ? 'Susceptible.' : 'Not susceptible.'); }) });
    },
    compare: function(r){
      var kind = r.pick(['strains', 'strains', 'drugs', 'depth']), d, e, a, b, z1, z2;
      for(;;){ d = drugOf(r, 'A'); a = r.pick(STOPS); b = r.pick(STOPS); e = kind === 'drugs' ? drugOf(r, 'B') : d; z1 = mm(zone(d, a));
        if(kind === 'depth'){ if(b > a) continue; e = { id: 'A', load: d.load / 2, D: d.D, S: d.S, R: d.R }; } // twice the agar, half as strong: strain 2 is stopped at least as easily, and still has the smaller zone
        z2 = mm(zone(e, b)); if(z1 > DISK + 2 && z2 > DISK + 2 && z1 <= 26 && z2 <= 26 && (kind === 'depth' ? z1 > z2 : Math.abs(z1 - z2) >= 3)) break; }
      var ans = kind === 'strains' ? z1 > z2 ? 'one' : 'two' : 'none', who = kind === 'drugs' ? ['Drug A', 'Drug B'] : ['Strain 1', 'Strain 2'], head = { strains: 'Two made-up strains are tested with the same drug, the same disks and the same kind of plate.', drugs: 'Two made-up drugs are tested on one strain.', depth: 'Two made-up strains are tested with the same drug and the same disks. But the agar on the second plate was poured twice as deep.' }[kind];
      var small = 'A smaller zone means it takes more drug to stop the strain. That is a higher MIC.', no = { drugs: 'Zone size ranks strains for <b>one</b> drug. Two drugs spread at different speeds, and their disks hold different amounts.', depth: 'In deeper agar the drug also spreads downward, which shrinks the zone. So the smaller zone may come from the plate, not from the strain.' }[kind];
      return base('compare', { pair: kind, drugs: [{ id: 'A', load: d.load, D: d.D, S: d.S, R: d.R, mic: a, z: z1 }, { id: kind === 'drugs' ? 'B' : 'A', load: e.load, D: e.D, S: e.S, R: e.R, mic: b, z: z2 }], answer: ans, practice: '6', level: 'analyze', diff: 2,
        text: head + ' The zones are ' + z1 + ' mm and ' + z2 + ' mm. ' + (kind === 'drugs' ? 'Which drug has the lower MIC for the strain?' : 'Which strain has the lower MIC?'), todo: 'Ask what else could change the size of a zone.',
        options: [{ key: 'one', t: who[0] + ' (' + z1 + ' mm)' }, { key: 'two', t: who[1] + ' (' + z2 + ' mm)' }, { key: 'none', t: 'The zones cannot tell' }].map(function(o){ if(o.key !== ans) o.why = kind !== 'strains' ? no : o.key === 'none' ? 'Here only the strain differs, so the zones can be compared.' : small; return o; }),
        hints: ['A zone depends on the MIC, the drug, the disk and the agar. Which of these are the same here?', kind === 'strains' ? 'Only the strain differs. The edge sits where the drug has thinned out to the MIC.' : kind === 'drugs' ? 'The two drugs may spread at different speeds.' : 'The drug has more agar to spread into on the second plate.'],
        solution: kind === 'strains' ? ['The drug, the disks and the plates are the same.', 'A larger zone means the strain is stopped farther out, where there is less drug.', who[z1 > z2 ? 0 : 1] + ' has the larger zone, so it has the lower MIC.'] : [no.replace(/<\/?b>/g, ''), kind === 'drugs' ? 'The larger zone can belong to the drug with the higher MIC.' : 'Labs use one fixed depth (4 mm), so that zones can be compared.', 'A tube test for each would give the MICs.'] });
    }
  };
  function generate(r, type){ type = type || r.pick(TYPES).value; return GEN[type](r); }
  /* { ok, why: [...] } or { blank: true, why } */
  function check(p, a){
    if(a == null || a === '') return { blank: true, ok: false, why: [p.tubes && !p.options ? 'Tap a tube first.' : 'Pick an answer first.'] };
    if(a === p.answer) return { ok: true, why: [] };
    if(p.type === 'mic') return { ok: false, why: [micSlips(p.tubes, p.answer, a)] };
    if(p.type === 'mbc'){ var t = p.tubes[a], k = cutoff(p.start), c = com(p.start * PLATED); return { ok: false, why: [!t.clear ? 'That tube is cloudy. It is full of living cells.' : t.col > k ? colonies(t.col) + ' of ' + c + ' cells lived. That is more than 0.1%.' : 'That one kills 99.9% too, but a weaker tube already does.'] }; }
    var o = p.options.filter(function(x){ return x.key === a; })[0]; return { ok: false, why: [o && o.why || 'Not that one.'] };
  }

  M.register('micLab', { DISK: DISK, DEPTH: DEPTH, EDGE_H: EDGE_H, NIGHT: NIGHT, STOPS: STOPS, ROW: ROW, N0: N0, PLATED: PLATED, DRUGS: DRUGS, WORD: WORD, TYPES: TYPES, conc: conc, reach: reach, zone: zone, mm: mm, cuts: cuts, report: report, tubes: tubes,
    readMic: readMic, readMbc: readMbc, firstClear: firstClear, cutoff: cutoff, found: found, kills: kills, num: num, com: com, colonies: colonies, micWord: micWord, chainPlate: chainPlate, chainTubes: chainTubes, tubeNames: tubeNames, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
