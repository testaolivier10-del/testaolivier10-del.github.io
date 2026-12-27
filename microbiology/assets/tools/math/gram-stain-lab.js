/* Gram Stain Lab: the model and the problems (MbiMath.gramStainLab). Pure functions, no DOM.
   docs/tools-v2-gram-stain-lab-brief.md. OWNED BY THIS TOOL ONLY.

   A stain is st = { t: [crystal violet, iodine, alcohol, safranin] in seconds (0: left out), old }. For each kind of wall:
     dye taken up    a = 1 - exp(-t / 3)
     dye in clumps   c = 1 - exp(-t / 3), with iodine
     what a wash leaves: exp(-(t / tau)^n), one tau for clumps and one for free dye. A thick mesh lets clumps go last.
     safranin        s = 1 - exp(-t / 5)
   The times are set so that the usual protocol works and the known slips do what the notes say. They are a teaching model, not
   measured rates ("?" says so). Cells differ a little (f), and the walls of an old culture differ a lot, so it comes out mixed. */
(function(G){
  'use strict';
  var M = G.MbiMath;
  var STEPS = [
    { id: 'cv', name: 'Crystal violet', low: 'crystal violet', stops: [0, 5, 10, 15, 30, 45, 60, 90, 120], def: 60, usual: [15, 60] },
    { id: 'iod', name: 'Iodine', low: 'iodine', stops: [0, 5, 10, 15, 30, 45, 60, 90, 120], def: 60, usual: [15, 60] },
    { id: 'alc', name: 'Alcohol', low: 'alcohol', stops: [0, 1, 2, 3, 5, 8, 10, 15, 20, 30, 45, 60], def: 10, usual: [5, 15] },
    { id: 'saf', name: 'Safranin', low: 'safranin', stops: [0, 5, 10, 15, 30, 45, 60, 90, 120], def: 60, usual: [30, 60] }];
  var DEF = STEPS.map(function(s){ return s.def; });
  // tau in seconds and the exponent, for clumps and for free dye
  var WALL = {
    pos: { clump: [35, 4], free: [2, 1.5], spread: [0.87, 1.15] },
    neg: { clump: [3.4, 2], free: [1.5, 1.5], spread: [0.87, 1.15] },
    weak: { clump: [10, 4], free: [1.5, 1.5], spread: [0.35, 2.7] },
    none: { clump: [2, 2], free: [1.5, 1.5], spread: [0.87, 1.15] }
  };
  var N = 24;
  function pow(t, k, f){ return Math.exp(-Math.pow(t / (k[0] * f), k[1])); }
  function factor(kind, i, n){ var s = WALL[kind].spread, u = n > 1 ? ((i * 7) % n) / (n - 1) : 0.5; return s[0] * Math.pow(s[1] / s[0], u); } // dealt evenly, in a fixed order
  /* one cell: purple dye left (0 to 1), safranin taken up, clumped share */
  function cell(kind, t, f){
    var w = WALL[kind], a = 1 - Math.exp(-t[0] / 3), c = 1 - Math.exp(-t[1] / 3);
    return { a: a, c: c, p: a * (c * pow(t[2], w.clump, f || 1) + (1 - c) * pow(t[2], w.free, f || 1)), s: 1 - Math.exp(-t[3] / 5) };
  }
  function colorOf(q){ return q.p >= 0.5 ? 'purple' : q.s >= 0.5 ? 'pink' : q.p >= 0.3 ? 'purple' : 'colorless'; }
  function kindOf(g, old){ return g === 'pos' && old ? 'weak' : g; }
  /* a field of cells of one kind: one color, or two when they differ */
  function field(kind, t){
    var n = {}, i, p = 0, k; for(i = 0; i < N; i++){ var q = cell(kind, t, factor(kind, i, N)); k = colorOf(q); n[k] = (n[k] || 0) + 1; p += q.p / N; }
    var ks = Object.keys(n).sort(function(a, b){ return n[b] - n[a]; }), one = n[ks[0]] >= 0.95 * N;
    return { color: one ? ks[0] : 'mixed', parts: ks, n: n, p: p, words: one ? ks[0] : ['purple', 'pink', 'colorless'].filter(function(x){ return n[x]; }).join(' and ') };
  }
  function result(st){ var p = field(kindOf('pos', st.old), st.t), n = field('neg', st.t); return { pos: p, neg: n, ok: p.color === 'purple' && n.color === 'pink' }; }
  function sec(v){ return v + ' s'; }

  /* THE CAUSE LINE: what happened, then the color of each kind. up: how many steps the slide is through. */
  function why(st, up){
    var t = st.t, r = result(st), a = cell('pos', t), out = [];
    if(!up) return [{ t: 'No dye yet', role: 'off' }];
    if(up === 1) return [t[0] ? { t: 'Crystal violet sticks to every cell', role: 'cv' } : { t: 'No crystal violet', role: 'off' }];
    if(a.a < 0.3) out.push({ t: 'No crystal violet to hold', role: 'cv' });
    else if(up === 2) out.push(a.c >= 0.3 ? { t: 'Iodine ties the dye into clumps', role: 'iod' } : { t: 'No iodine: the dye stays loose', role: 'iod' });
    else {
      if(a.c < 0.3) out.push({ t: 'No iodine, so no clumps', role: 'iod' });
      if(!t[2]) out.push({ t: 'No alcohol: nothing is washed out', role: 'alc' });
      else if(r.neg.n.purple) out.push({ t: 'Too little alcohol', role: 'alc' });
      else if(a.c >= 0.3 && !st.old && r.pos.n.purple !== N) out.push({ t: 'Too much alcohol: even the thick mesh lets go', role: 'alc' });
      else if(a.c >= 0.3 && st.old) out.push({ t: r.pos.n.purple !== N ? 'Damaged old walls let go' : 'These old walls still hold', role: 'pos' });
      else if(a.c >= 0.3) out.push({ t: 'Thick mesh traps clumps', role: 'pos' }, { t: 'thin mesh lets go', role: 'neg', join: '+' });
    }
    if(up === 4 && a.s < 0.5) out.push({ t: 'no safranin', role: 'saf', join: out.length ? '+' : undefined });
    return out;
  }
  function verdict(st){ return result(st).ok ? { t: 'trust this slide', role: 'trust' } : { t: 'misleading slide', role: 'wrong' }; }
  function chain(st, up){
    var r = result(st), o = why(st, up), same = r.pos.words === r.neg.words;
    if(same) o.push({ t: 'both kinds ' + r.pos.words, role: r.pos.color });
    else o.push({ t: 'gram-positive ' + r.pos.words, role: r.pos.color }, { t: 'gram-negative ' + r.neg.words, role: r.neg.color, join: '+' });
    if(up === 4) o.push(verdict(st));
    return o;
  }

  /* ---------------------------------------------------------------- the cells on a slide */
  var SPEC = {
    staph: { n: '<i>Staphylococcus aureus</i>', g: 'pos', shape: 'cluster', w: 'spheres in clusters', s: 'spheres' },
    strep: { n: '<i>Streptococcus pyogenes</i>', g: 'pos', shape: 'chain', w: 'spheres in chains', s: 'chains' },
    baci: { n: '<i>Bacillus subtilis</i>', g: 'pos', shape: 'bigrod', w: 'large rods', s: 'rods' },
    coli: { n: '<i>Escherichia coli</i>', g: 'neg', shape: 'rod', w: 'short rods', s: 'rods' },
    neis: { n: '<i>Neisseria</i>', g: 'neg', shape: 'pair', w: 'spheres in pairs', s: 'pairs' },
    vib: { n: '<i>Vibrio cholerae</i>', g: 'neg', shape: 'curve', w: 'curved rods', s: 'curved rods' }
  };
  var PAIRS = [['staph', 'coli'], ['strep', 'coli'], ['baci', 'neis'], ['staph', 'vib'], ['strep', 'vib'], ['staph', 'coli']];
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function low1(s){ return s.charAt(0).toLowerCase() + s.slice(1); }
  function protocol(t){ return STEPS.map(function(s, i){ return s.low + ' ' + (t[i] ? 'for ' + sec(t[i]) : '<b>left out</b>'); }).join(', '); }
  function pairText(pr){ return 'gram-positive ' + SPEC[pr[0]].w + ' and gram-negative ' + SPEC[pr[1]].w; }
  function say2(pr, r){ return cap(SPEC[pr[0]].s) + ' ' + r.pos.words + ', ' + SPEC[pr[1]].s + ' ' + r.neg.words; }
  function two(a, b){ return { pos: { words: a }, neg: { words: b } }; }
  function code(r){ return r.pos.color + '/' + r.neg.color; }

  var TYPES = [{ value: 'look', label: 'Predict the slide' }, { value: 'slip', label: 'Find the slip' }, { value: 'unknown', label: 'Read an unknown' }, { value: 'wall', label: 'A different wall' }, { value: 'make', label: 'Set the steps' }];
  function base(type, o){ o.type = type; o.topic = type === 'wall' ? 'bacterial-cell-walls' : 'staining'; return o; }
  function usual(r){ return [r.pick([15, 30, 45, 60]), r.pick([15, 30, 45, 60]), r.pick([8, 10]), r.pick([30, 45, 60])]; }

  /* every wrong turn a student can take; f changes the usual times */
  var SLIPS = [
    { id: 'short', f: function(t){ t[2] = 1; }, t: function(t){ return 'The alcohol stayed on for only ' + sec(t[2]); }, why: 'With so little alcohol, even a thin mesh still has its clumps.' },
    { id: 'noalc', f: function(t){ t[2] = 0; }, t: function(){ return 'The alcohol was left out'; }, why: 'Nothing washed the dye out, so both kinds keep it.' },
    { id: 'long', f: function(t){ t[2] = 60; }, t: function(t){ return 'The alcohol stayed on for ' + sec(t[2]); }, why: 'After such a long wash even the thick mesh has lost its clumps.' },
    { id: 'noiod', f: function(t){ t[1] = 0; }, t: function(){ return 'The iodine was left out'; }, why: 'Without iodine there are no clumps, and loose dye washes out of any wall.' },
    { id: 'nocv', f: function(t){ t[0] = 0; }, t: function(){ return 'The crystal violet was left out'; }, why: 'There was never any purple to hold. Safranin is the only dye on the slide.' },
    { id: 'nosaf', f: function(t){ t[3] = 0; }, t: function(){ return 'The safranin was left out'; }, why: 'The gram-negative cells lost the purple and never got a second dye.' },
    { id: 'old', f: function(){}, old: true, t: function(){ return 'The gram-positive cells came from an old culture'; }, why: 'In an old culture many walls are damaged. Those cells lose the clumps, and others keep them.' },
    { id: 'ilong', f: function(t){ t[1] = 120; }, t: function(){ return 'The iodine stayed on for 120 s'; }, why: 'More time with iodine does no harm. The clumps have already formed.' },
    { id: 'clong', f: function(t){ t[0] = 120; }, t: function(){ return 'The crystal violet stayed on for 120 s'; }, why: 'More time with crystal violet changes nothing. Alcohol still empties the thin mesh.' }
  ];
  function slipOf(id){ return SLIPS.filter(function(x){ return x.id === id; })[0]; }
  function withSlip(id, t, r){ var u = t.slice(), s = slipOf(id); s.f(u, r); return { t: u, old: !!s.old }; }
  var LOOK = [[], ['short'], ['noalc'], ['long'], ['noiod'], ['nocv'], ['nosaf'], ['ilong'], ['clong'], ['noalc', 'nosaf'], ['noiod', 'nosaf'], ['long', 'nosaf'], ['nocv', 'nosaf'], ['noiod', 'noalc'], ['short', 'nosaf']];
  var LOOKS = [['purple', 'pink'], ['purple', 'purple'], ['pink', 'pink'], ['purple', 'colorless'], ['colorless', 'colorless'], ['pink', 'purple']];

  function trace(t, old){ // what each step did, one line each
    var o = [], r1 = result({ t: [t[0], t[1], 0, 0], old: old }), r3 = result({ t: [t[0], t[1], t[2], 0], old: old }), r = result({ t: t, old: old });
    o.push(!t[0] ? 'No crystal violet: no cell turns purple.' : 'Crystal violet: every cell turns purple. ' + (t[1] ? 'Iodine then forms clumps with the dye.' : 'Without iodine the dye forms no clumps.'));
    if(t[0]) o.push(t[2] ? 'Alcohol for ' + sec(t[2]) + ': ' + (r3.pos.words === r3.neg.words ? 'both kinds are now ' + r3.pos.words + '.' : 'gram-positive cells are now ' + r3.pos.words + ', gram-negative cells ' + r3.neg.words + '.') : 'No alcohol: both kinds stay ' + r1.pos.words + '.');
    o.push(t[3] ? 'Safranin: ' + (r3.pos.color === 'purple' && r3.neg.color === 'purple' ? 'the pink hardly shows on purple cells.' : 'colorless cells turn pink.') : 'No safranin: colorless cells stay colorless.');
    return o;
  }
  var GEN = {
    look: function(r){
      var pr = r.pick(PAIRS), t = usual(r), ids = r.pick(LOOK), st = { t: t, old: false }; ids.forEach(function(id){ st.t = withSlip(id, st.t, r).t; });
      var res = result(st), key = code(res), opts = [{ key: key, t: say2(pr, res) }];
      M.shuffle(r, LOOKS.filter(function(x){ return x.join('/') !== key; })).slice(0, 3).forEach(function(x){ opts.push({ key: x.join('/'), t: say2(pr, two(x[0], x[1])) }); });
      return base('look', { pair: pr, st: st, up: 4, options: opts, answer: key, slips: ids, practice: '6', level: 'apply', diff: ids.length > 1 ? 3 : 2,
        text: 'A slide of fresh ' + pairText(pr) + ' gets ' + protocol(st.t) + '. What do you see?', todo: 'Go through the steps in order. Ask at each one who still has the purple.',
        hints: ['After the alcohol, ask two things: were there clumps, and did the wash last long enough, but not too long?', trace(st.t).slice(0, 2).join(' ')], solution: trace(st.t).concat('So you see: ' + low1(say2(pr, res)) + '.') });
    },
    slip: function(r){
      var pr = r.pick(PAIRS), t = usual(r), id = r.pick(['short', 'noalc', 'long', 'noiod', 'nocv', 'nosaf', 'nosaf', 'old', 'old']), st = withSlip(id, t, r), res = result(st), key = code(res);
      var rest = M.shuffle(r, SLIPS.filter(function(s){ return s.id !== id; })), opts = [id], seen = {};
      rest.forEach(function(s){ var k = code(result(withSlip(s.id, t, r))); if(k === key || opts.length > 3 || (seen[k] || 0) >= 2) return; seen[k] = (seen[k] || 0) + 1; opts.push(s.id); });
      var states = {}; opts.forEach(function(x){ states[x] = withSlip(x, t, r); });
      return base('slip', { pair: pr, st: st, up: 4, answer: id, states: states, practice: '5', level: 'analyze', diff: 2,
        options: opts.map(function(x){ return { key: x, t: slipOf(x).t(states[x].t) }; }),
        text: 'This slide holds ' + pairText(pr) + '. Everything was done as usual, except for one thing. Which one explains the colors?', todo: 'Compare the slide with purple gram-positive and pink gram-negative cells.',
        hints: [key === 'purple/purple' ? 'The gram-negative cells kept the purple. Which step should have taken it out?' : key === 'pink/pink' ? 'The gram-positive cells have no purple. Either it was never there, or it was not held.' : key === 'purple/colorless' ? 'The gram-positive cells are right. What do the others lack?' : 'Some gram-positive cells held the dye and some did not, on the same slide. So the steps were the same for all of them. What differs?', 'Go through the four choices. For each, say what color both kinds would have.'],
        solution: ['The slide shows ' + low1(say2(pr, res)) + '.', slipOf(id).why, 'With the other three, the colors would be different.'] });
    },
    unknown: function(r){
      var pr = r.pick(PAIRS), t = usual(r), way = r.pick(['pos', 'neg', 'short', 'lost']), st = { t: t, old: false };
      if(way === 'short') st = withSlip(r.pick(['short', 'noalc']), t, r); if(way === 'lost') st = withSlip(r.pick(['long', 'noiod']), t, r);
      var used = [SPEC[pr[0]].shape, SPEC[pr[1]].shape], g = way === 'pos' || way === 'neg' ? way : r.pick(['pos', 'neg']);
      var sh = r.pick([['cluster', 'spheres in clusters'], ['chain', 'spheres in chains'], ['pair', 'spheres in pairs'], ['rod', 'short rods'], ['bigrod', 'large rods'], ['curve', 'curved rods']].filter(function(x){ return used.indexOf(x[0]) < 0 && !(x[0] === 'bigrod' && used.indexOf('rod') >= 0) && !(x[0] === 'rod' && used.indexOf('bigrod') >= 0); }));
      var res = result(st), u = field(g, st.t), key = way;
      return base('unknown', { pair: pr, st: st, up: 4, unknown: { g: g, shape: sh[0], w: sh[1] }, answer: key, practice: '5', level: 'analyze', diff: 3,
        options: [{ key: 'pos', t: 'The unknown is gram-positive' }, { key: 'neg', t: 'The unknown is gram-negative' }, { key: 'short', t: 'No result: too little dye was washed out' }, { key: 'lost', t: 'No result: too much dye was washed out' }],
        text: 'A fresh unknown, ' + sh[1] + ', was stained beside known cells: ' + pairText(pr) + '. What can you say about the unknown?', todo: 'Check the known cells first.',
        hints: ['The known cells tell you if the stain worked. They should be purple (gram-positive) and pink (gram-negative).', 'On this slide the known cells are ' + (res.pos.words === res.neg.words ? 'both ' + res.pos.words : res.pos.words + ' and ' + res.neg.words) + '. ' + (res.ok ? 'That is right, so read the unknown.' : 'One of them is wrong.')],
        solution: res.ok ? ['The known cells are right: gram-positive purple, gram-negative pink.', 'So the slide can be trusted. The unknown is ' + u.words + ', and that means gram-' + (g === 'pos' ? 'positive' : 'negative') + '.'] :
          [way === 'short' ? 'The known gram-negative cells are purple. The alcohol did not take their dye out.' : 'The known gram-positive cells are pink. They lost a dye that they should hold.', 'The unknown is ' + u.words + ', but on this slide every cell is. That says nothing about its wall.', 'Repeat the stain' + (way === 'short' ? ' with a full wash.' : ' with iodine, and count the seconds of the wash.')] });
    },
    wall: function(r){
      var c = r.pick(CASES), t = usual(r), g = SPEC[c.sp ? r.pick(c.sp) : 'staph']; if(c.f) c.f(t);
      var f = field(c.kind, t), key = f.color;
      return base('wall', { one: { kind: c.kind, look: c.look || c.kind, shape: c.shape || g.shape, name: c.name || cap(g.w) }, id: c.id, st: { t: t, old: false }, up: 4, answer: key, practice: '6', level: 'analyze', diff: 3,
        options: [{ key: 'purple', t: 'Purple' }, { key: 'pink', t: 'Pink' }, { key: 'mixed', t: 'Some purple, some pink' }, { key: 'colorless', t: 'Colorless' }],
        text: c.t.replace('{n}', g.n) + ' ' + (c.f ? 'Otherwise the stain is done as usual.' : 'The stain is done as usual.') + ' What color are the cells at the end?', todo: 'The wall is on the picture. Ask what it can hold during the wash.',
        hints: ['Purple stays only where a thick, whole mesh traps the clumps during the wash.', c.h], solution: c.w.concat('So the cells are ' + f.words + '.') });
    },
    make: function(r){
      var c = r.pick(MAKES), t = usual(r), pr = r.pick(PAIRS), s0 = t.slice(); if(c.from) s0 = withSlip(c.from, t, r).t;
      if(c.lock === 2) s0[2] = 10; var way = s0.slice(); c.way(way);
      return base('make', { pair: pr, st: { t: s0, old: false }, up: 4, want: c.want, lock: c.lock == null ? -1 : c.lock, way: way, answer: c.want.join('/'), practice: '6', level: 'analyze', diff: c.want[0] === 'purple' ? 2 : 3,
        text: 'The slide holds ' + pairText(pr) + '. Set the steps so that ' + (c.want[0] === c.want[1] ? 'both kinds end up <b>' + c.want[0] + '</b>' : 'the gram-positive cells end up <b>' + c.want[0] + '</b> and the gram-negative cells <b>' + c.want[1] + '</b>') + (c.lock != null ? ', <b>without changing the ' + STEPS[c.lock].low + '</b>' : '') + '.',
        todo: 'Tap a bottle, set its time (0 s leaves it out), then press Check.', hints: c.h,
        solution: ['One way: ' + protocol(way) + '.'].concat(c.w) });
    }
  };
  var CASES = [
    { id: 'lysozyme', kind: 'none', sp: ['staph', 'baci'], shape: 'cluster', name: 'Cells without their wall', t: 'Fresh {n}, a gram-positive species, is treated with an enzyme that removes its whole wall. A sugar solution keeps the cells from bursting.', h: 'The species is gram-positive, but the dye is held by the mesh, and the mesh is gone.', w: ['Crystal violet and iodine still color the cells.', 'In the alcohol nothing holds the clumps, and they wash out. Safranin then colors the cells.', 'Gram-positive is not a color that the species owns. It is what its wall does.'] },
    { id: 'myco', kind: 'none', shape: 'cluster', name: 'Mycoplasma', t: '<i>Mycoplasma</i> has a cell membrane and no wall at all.', h: 'No mesh means nothing to trap the clumps.', w: ['The clumps wash out in the alcohol.', 'Safranin colors what is left. In real life these cells are so small and faint that they are often missed.'] },
    { id: 'noom', kind: 'neg', look: 'noom', sp: ['coli'], t: 'Suppose the outer membrane of {n} is stripped off before the stain, and the thin mesh stays.', h: 'The outer membrane is not what holds the purple. Alcohol opens it anyway.', w: ['Alcohol damages the outer membrane in any gram-negative cell, so taking it off first changes little.', 'The mesh is still thin, and the clumps wash out. Safranin colors the cells.'] },
    { id: 'heat', kind: 'pos', sp: ['staph', 'strep', 'baci'], t: 'Fresh {n} is killed by gentle heat a minute before the stain.', h: 'Does the cell have to be alive for the mesh to hold clumps?', w: ['Killing the cells does not take the wall away. Fixing a slide with heat kills most cells anyway.', 'The thick mesh is whole and traps the clumps.'] },
    { id: 'old', kind: 'weak', sp: ['staph', 'baci'], t: '{n}, a gram-positive species, comes from a culture that is four days old. Many cells are dying, and their walls are damaged.', h: 'Not every cell in an old culture is in the same state.', w: ['Cells with a whole wall keep the clumps.', 'Cells with a damaged wall lose them, and safranin colors those cells.', 'That is why labs stain young cultures.'] },
    { id: 'moredye', kind: 'neg', sp: ['coli', 'vib', 'neis'], f: function(t){ t[0] = 120; t[1] = 120; }, t: 'To help {n} keep the purple, a student doubles the time in crystal violet and in iodine, to 120 s each.', h: 'More dye goes in. What decides how much stays?', w: ['The cells are deep purple before the wash, but they were that at 60 s too.', 'The thin mesh cannot hold the clumps, however many there are.'] },
    { id: 'water', kind: 'neg', sp: ['coli', 'vib', 'neis'], f: function(t){ t[2] = 0; }, t: 'The alcohol bottle is empty, so {n}, a gram-negative species, is rinsed with water instead.', h: 'Water does not open the outer membrane, and it does not wash the clumps out.', w: ['Without alcohol the clumps stay in both kinds of wall.', 'Safranin is added, but it hardly shows on purple cells. The slide would be read wrongly.'] },
    { id: 'nosaf', kind: 'neg', sp: ['coli', 'vib', 'neis'], f: function(t){ t[3] = 0; }, t: 'The safranin is left out for {n}, a gram-negative species.', h: 'What color are these cells right after the alcohol?', w: ['The clumps wash out of the thin mesh.', 'No second dye is added, so the cells have no color and are easy to miss.'] },
    { id: 'nosafpos', kind: 'pos', sp: ['staph', 'strep', 'baci'], f: function(t){ t[3] = 0; }, t: 'The safranin is left out for fresh {n}, a gram-positive species.', h: 'Safranin colors cells that have lost the purple. Have these?', w: ['The thick mesh keeps the clumps through the wash.', 'Safranin would hardly have shown on these cells anyway.'] }
  ];
  var PP = ['purple', 'purple'], KK = ['pink', 'pink'], OK = ['purple', 'pink'], PC = ['purple', 'colorless'], CC = ['colorless', 'colorless'];
  var MAKES = [
    { want: PP, way: function(t){ t[2] = 0; }, h: ['Which step takes the purple out of the gram-negative cells?', 'Shorten the alcohol to 1 s, or leave it out.'], w: ['The clumps never leave the thin mesh. This is what a wash that is too short does.'] },
    { want: KK, way: function(t){ t[2] = 60; }, h: ['The gram-positive cells must lose their purple, or never get it.', 'A very long wash does it. So does a stain without clumps.'], w: ['Leaving out the iodine, or the crystal violet, gives the same colors.'] },
    { want: KK, lock: 2, way: function(t){ t[1] = 0; }, h: ['The wash lasts 10 s. What makes the dye easy to wash out?', 'Without clumps, 10 s of alcohol empties even a thick mesh.'], w: ['Loose dye washes out of both walls. Without crystal violet the slide would look the same.'] },
    { want: PC, way: function(t){ t[3] = 0; }, h: ['The first three steps are fine. Which one gives the pink?', 'Leave out the safranin.'], w: ['The gram-negative cells have lost the purple, and nothing colors them again.'] },
    { want: CC, way: function(t){ t[1] = 0; t[3] = 0; }, h: ['Nobody may keep the purple, and nobody may get the pink. That takes two changes.', 'Leave out the safranin. Then make the dye easy to wash out, or leave it out as well.'], w: ['Without clumps the alcohol empties both walls, and without safranin they stay that way.'] },
    { want: CC, lock: 0, way: function(t){ t[1] = 0; t[3] = 0; }, h: ['The purple goes in. Now make both walls lose it, and add no second dye.', 'Leave out the iodine and the safranin.'], w: ['A long wash in place of the missing iodine works too.'] },
    { want: OK, from: 'long', way: function(t){ t[2] = 10; }, h: ['One of the times is far from the usual one.', 'The alcohol is on for a full minute. A few seconds are enough.'], w: ['Between 5 and 15 s, the thin mesh is empty and the thick one still full.'] },
    { want: OK, from: 'short', way: function(t){ t[2] = 10; }, h: ['One of the times is far from the usual one.', 'One second of alcohol is too short to empty the thin mesh.'], w: ['Between 5 and 15 s, the thin mesh is empty and the thick one still full.'] },
    { want: OK, from: 'noiod', way: function(t){ t[1] = 60; }, h: ['One step is missing. Which cells does that harm?', 'Put the iodine back, so that clumps form.'], w: ['Only clumps are large enough to be trapped in the thick mesh.'] },
    { want: PP, from: 'nosaf', way: function(t){ t[2] = 0; }, h: ['Which step takes the purple out of the gram-negative cells?', 'Shorten the alcohol to 1 s, or leave it out. Safranin makes no difference then.'], w: ['With the clumps still inside, safranin would hardly show.'] }
  ];

  function generate(r, type){
    var p = GEN[type || r.pick(TYPES).value](r); if(p.options && !/unknown|wall/.test(p.type)) p.options = M.shuffle(r, p.options); return p;
  }
  /* a: the key of a choice, or the times for "Set the steps" */
  function check(p, a){
    if(p.type === 'make'){
      var r = result({ t: a, old: false }); if(p.lock >= 0 && a[p.lock] !== p.st.t[p.lock]) return { ok: false, res: r, why: ['Leave the ' + STEPS[p.lock].low + ' at ' + sec(p.st.t[p.lock]) + '.'] };
      if(code(r) === p.answer) return { ok: true, res: r, why: [] };
      var w = []; [['pos', 'gram-positive', 0], ['neg', 'gram-negative', 1]].forEach(function(g){ if(r[g[0]].color !== p.want[g[2]]) w.push('Your ' + g[1] + ' cells come out ' + r[g[0]].words + ', not ' + p.want[g[2]] + '.'); });
      return { ok: false, res: r, why: [w.join(' ') + ' ' + tip(p, r, a)] };
    }
    if(!a) return { blank: true, why: ['Choose an answer.'] };
    if(a === p.answer) return { ok: true, why: [] };
    if(p.type === 'look') return { ok: false, why: [lookTip(p, a)] };
    if(p.type === 'slip'){ var q = result(p.states[a]); return { ok: false, why: ['With that, you would see: ' + low1(say2(p.pair, q)) + '. The slide shows something else.'] }; }
    if(p.type === 'unknown'){ var res = result(p.st); return { ok: false, why: [a === 'pos' || a === 'neg' ? (res.ok ? 'The known cells are right, so you can read the unknown. Which known cells does it match?' : 'Look at the known cells first. Both kinds have the same color, so the stain did not tell them apart.') : res.ok ? 'The known gram-positive cells are purple and the gram-negative ones pink. That is how it should be.' : 'The stain did fail, but the other way. Which known cells have the wrong color?'] }; }
    return { ok: false, why: [p.answer === 'colorless' ? 'Which step would give these cells that color? Look at the times.' : a === 'colorless' ? 'Safranin is used here, so cells without purple take up pink.' : p.answer === 'mixed' ? 'Think of many cells, each with a wall in a different state.' : a === 'mixed' ? 'These cells all have the same wall, so they all do the same.' : p.answer === 'purple' ? 'Ask if anything takes the clumps out of these cells.' : 'Ask what is left to trap the clumps during the wash.'] };
  }
  function tip(p, r, a){
    if(p.want[0] !== 'purple' && r.pos.color === 'purple') return 'The thick mesh still holds its clumps.';
    if(p.want[1] === 'purple' && r.neg.color !== 'purple') return 'The alcohol is still emptying the thin mesh.';
    if(p.want[0] === 'purple' && r.pos.color !== 'purple') return a[0] < 5 ? 'There is no purple dye to hold.' : a[1] < 5 ? 'Without clumps the dye washes out.' : 'The wash is too long for the thick mesh.';
    if(p.want[1] === 'pink' && r.neg.color === 'purple') return 'The thin mesh still holds its clumps.';
    return p.want[1] === 'colorless' ? 'Something is still coloring the cells.' : 'Cells without purple need a second dye.';
  }
  function lookTip(p, a){
    var t = p.st.t, r = result(p.st), w = a.split('/');
    if(/pink/.test(a) && !t[3]) return 'Pink comes from safranin. Was it used?';
    if(/purple/.test(a) && !t[0]) return 'Purple comes from crystal violet. Was it used?';
    if(/colorless/.test(a) && t[3]) return 'Safranin is used here, so cells that lost the purple do not stay colorless.';
    if(w[0] !== r.pos.color) return r.pos.color === 'purple' ? 'Look again at the gram-positive cells. Does anything empty the thick mesh here?' : 'Look again at the gram-positive cells. Can the thick mesh hold the dye here?';
    return r.neg.color === 'purple' ? 'Look again at the gram-negative cells. Is there enough alcohol to empty the thin mesh?' : 'Look again at the gram-negative cells. Can the thin mesh hold the dye through this wash?';
  }
  M.register('gramStainLab', { STEPS: STEPS, DEF: DEF, WALL: WALL, SPEC: SPEC, PAIRS: PAIRS, SLIPS: SLIPS, CASES: CASES, MAKES: MAKES, TYPES: TYPES, factor: factor, cell: cell, colorOf: colorOf, kindOf: kindOf, field: field, result: result, why: why, chain: chain, verdict: verdict, code: code, sec: sec, cap: cap, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
