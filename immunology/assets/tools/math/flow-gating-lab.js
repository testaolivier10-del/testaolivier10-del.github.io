/* Flow Gating Lab model: ImmMath.flowGatingLab (docs/tools-v2-flow-gating-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/immunology-tool-checks/flow-gating-lab.mjs) and the
   test all run this code.

   One idea: a percentage means nothing until you say what it is a percentage of.

   A sample is a mixture of clouds in log space. Every cell is drawn once, from a seed, so the tool, the validator and
   the test see the same cells, and every percentage the tool shows is counted from the cells that are drawn, never
   printed over them.

     axes          fsc (size) and ssc (granularity) on 0 to 1000 channels; each marker a brightness from 1 to 1e6,
                   drawn on a log axis, as a cytometer does
     gate          a rectangle on two of those axes. A daughter plot shows only the cells inside it, and its
                   percentage is of its parent, never of everything
     controls      unstained cells carry only autofluorescence; an isotype control adds what sticks by chance. The
                   positive line sits above both
     spill         with no compensation a detector also reads a share of the CD3 dye (chosen, not measured)

     SAMPLES, cells(id), inGate(c, g), count(cells, g), quads(cells, g, x, y, cut)
     TYPES, generate(rng, type), grade(p, answer)                                                                */
(function(G){
  'use strict';
  var M = G.ImmMath;
  if(!M) return;

  var P = {
    N: 1200,                 // cells drawn per sample on screen (a real run records tens of thousands)
    AUTO: 60,                // autofluorescence: where an unstained cell sits
    ISO: 130,                // where an isotype control sits: what sticks by chance
    CUT: 400,                // the positive line, set above both controls
    SPILL: 0.18,             // share of the CD3 dye that the CD4 detector also reads, with no compensation (chosen)
    LYMPH: { cd4: [500, 1500] }  // a healthy adult's CD4 count per microliter, from the course notes
  };
  /* Each population: its share, where it sits (fsc, ssc on 0 to 1000; markers as brightness) and how wide it is.
     The scatter positions follow the course notes: lymphocytes small and smooth, monocytes larger, neutrophils
     granular. The marker sets are the notes' own: CD3 with CD4 or CD8 on T cells, CD19 on B cells, CD56 without
     CD3 on natural killer cells. */
  function pop(name, share, fsc, ssc, m, o){ o = o || {}; return { name: name, share: share, fsc: fsc, ssc: ssc, m: m, sd: o.sd || 42, lsd: o.lsd || 0.26, kind: o.kind || 'lymph' }; }
  function T4(s){ return pop('Helper T cell', s, 300, 150, { CD3: 9000, CD4: 7000, CD8: 90, CD19: 70, CD56: 80 }); }
  function T8(s){ return pop('Killer T cell', s, 310, 155, { CD3: 9500, CD4: 90, CD8: 11000, CD19: 70, CD56: 80 }); }
  function B(s){ return pop('B cell', s, 320, 160, { CD3: 80, CD4: 80, CD8: 80, CD19: 8000, CD56: 80 }); }
  function NK(s){ return pop('Natural killer cell', s, 360, 230, { CD3: 85, CD4: 80, CD8: 250, CD19: 70, CD56: 6000 }); }
  function MONO(s){ return pop('Monocyte', s, 560, 330, { CD3: 90, CD4: 900, CD8: 85, CD19: 80, CD56: 110 }, { sd: 62, kind: 'mono' }); }
  function NEUT(s){ return pop('Neutrophil', s, 600, 720, { CD3: 85, CD4: 95, CD8: 85, CD19: 80, CD56: 95 }, { sd: 70, kind: 'neut' }); }
  function DEBRIS(s){ return pop('Debris', s, 70, 80, { CD3: 70, CD4: 70, CD8: 70, CD19: 70, CD56: 70 }, { sd: 34, kind: 'debris' }); }

  var SAMPLES = {
    healthy: { id: 'healthy', t: 'Healthy blood', short: 'Healthy', lymphPerUl: 2000, wbc: 'from an invented healthy adult',
      pops: [T4(0.2), T8(0.11), B(0.045), NK(0.035), MONO(0.08), NEUT(0.49), DEBRIS(0.04)] },
    lowcd4: { id: 'lowcd4', t: 'Far fewer helper T cells', short: 'Fewer CD4', lymphPerUl: 1200, wbc: 'from an invented patient',
      pops: [T4(0.035), T8(0.15), B(0.05), NK(0.045), MONO(0.09), NEUT(0.59), DEBRIS(0.04)] },
    doublet: { id: 'doublet', t: 'Two cells stuck together', short: 'Doublets', lymphPerUl: 2000, wbc: 'from an invented healthy adult',
      pops: [T4(0.17), T8(0.1), B(0.04), NK(0.03), MONO(0.07), NEUT(0.45), DEBRIS(0.04),
        pop('Two cells stuck together', 0.1, 640, 330, { CD3: 8000, CD4: 6000, CD8: 85, CD19: 7000, CD56: 90 }, { sd: 70, kind: 'doublet' })] },
    control: { id: 'control', t: 'Unstained and isotype controls', short: 'Controls', lymphPerUl: 2000, wbc: 'from an invented healthy adult',
      control: true, pops: [T4(0.2), T8(0.11), B(0.045), NK(0.035), MONO(0.08), NEUT(0.49), DEBRIS(0.04)] },
    spill: { id: 'spill', t: 'One color spilling into the next', short: 'Spill', lymphPerUl: 2000, wbc: 'from an invented healthy adult',
      spill: true, pops: [T4(0.2), T8(0.11), B(0.045), NK(0.035), MONO(0.08), NEUT(0.49), DEBRIS(0.04)] }
  };
  var ORDER = ['healthy', 'lowcd4', 'doublet', 'control', 'spill'];
  var MARKERS = ['CD3', 'CD4', 'CD8', 'CD19', 'CD56'];

  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  /* every cell of a sample, drawn once and kept: the tool, the validator and the test see the same cells */
  var CACHE = {};
  function cells(id, mode){
    var key = id + '|' + (mode || '');
    if(CACHE[key]) return CACHE[key];
    var S = SAMPLES[id] || SAMPLES.healthy, r = M.rng(hash(key)), out = [], i, k, cum = 0, pick = [];
    S.pops.forEach(function(p){ cum += p.share; pick.push(cum); });
    for(i = 0; i < P.N; i++){
      var u = r() * cum, j = 0;
      while(j < pick.length - 1 && u > pick[j]) j++;
      var p = S.pops[j], c = { pop: p.name, kind: p.kind, i: i,
        fsc: clamp(p.fsc + M.normal(r, 0, p.sd), 5, 995), ssc: clamp(p.ssc + M.normal(r, 0, p.sd * 0.8), 5, 995) };
      MARKERS.forEach(function(m){ c[m] = Math.pow(10, Math.log(p.m[m]) / Math.LN10 + M.normal(r, 0, p.lsd)); });
      // a doublet goes through the beam as one long event: the area doubles while the height hardly changes
      c.fscH = p.kind === 'doublet' ? c.fsc * 0.56 : c.fsc * (0.94 + 0.04 * (c.i % 3) / 2);
      if(mode === 'unstained') MARKERS.forEach(function(m){ c[m] = Math.pow(10, Math.log(P.AUTO) / Math.LN10 + M.normal(r, 0, 0.2)); });
      else if(mode === 'isotype') MARKERS.forEach(function(m){ c[m] = Math.pow(10, Math.log(P.ISO) / Math.LN10 + M.normal(r, 0, 0.22)); });
      out.push(c);
    }
    CACHE[key] = out;
    return out;
  }
  /* a small invented sample for a question: lymphocytes only, in the given shares */
  function mix(r, parts, n){
    var mk = { T4: T4, T8: T8, B: B, NK: NK }, out = [];
    ['T4', 'T8', 'B', 'NK'].forEach(function(k){
      if(!parts[k]) return;
      var p = mk[k](1), m = Math.round(n * parts[k] / 100), i;
      if(k === 'NK') p.m.CD8 = 90;                       // the faint CD8 of some NK cells would blur a question's empty corner
      for(i = 0; i < m; i++){ var c = { pop: p.name, kind: p.kind, i: out.length }; MARKERS.forEach(function(x){ c[x] = parts.dark ? Math.pow(10, Math.log(P.AUTO) / Math.LN10 + M.normal(r, 0, 0.2)) : Math.pow(10, Math.log(p.m[x]) / Math.LN10 + M.normal(r, 0, p.lsd)); }); out.push(c); }
    });
    return out;
  }
  function hash(s){ var h = 2166136261, i; for(i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 100000; }
  /* what a detector reads: with no compensation, the PE detector also reads a share of the FITC dye */
  function reads(c, ch, spill){ return spill && ch === 'CD4' ? c.CD4 + P.SPILL * c.CD3 : c[ch]; }

  function inGate(c, g, spill){
    if(!g) return true;
    var x = g.x === 'fscH' ? c.fscH : g.x === 'fsc' || g.x === 'ssc' ? c[g.x] : reads(c, g.x, spill);
    var y = g.y === 'fscH' ? c.fscH : g.y === 'fsc' || g.y === 'ssc' ? c[g.y] : reads(c, g.y, spill);
    return x >= g.x0 && x <= g.x1 && y >= g.y0 && y <= g.y1;
  }
  function gated(list, g, spill){ return g ? list.filter(function(c){ return inGate(c, g, spill); }) : list; }
  function count(list, g, spill){ return gated(list, g, spill).length; }
  /* the four corners of a two-marker plot, each as a share of what went into it */
  function quads(list, x, y, cut, spill){
    var n = list.length, o = { nn: 0, xn: 0, ny: 0, xy: 0, n: n };
    list.forEach(function(c){
      var a = reads(c, x, spill) >= cut, b = reads(c, y, spill) >= cut;
      o[a && b ? 'xy' : a ? 'xn' : b ? 'ny' : 'nn']++;
    });
    ['nn', 'xn', 'ny', 'xy'].forEach(function(k){ o[k + 'P'] = n ? 100 * o[k] / n : 0; });
    return o;
  }
  function median(list, ch, spill){
    if(!list.length) return 0;
    var v = list.map(function(c){ return reads(c, ch, spill); }).sort(function(a, b){ return a - b; });
    var h = Math.floor(v.length / 2);
    return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2;
  }
  // the lymphocyte gate each sample is read with (scatter: small and smooth)
  var LGATE = { x: 'fsc', y: 'ssc', x0: 180, x1: 460, y0: 40, y1: 300 };

  /* ---------------------------------------------------------------- problems */
  function num(x, d){ return String(+(+x).toFixed(d == null ? 1 : d)); }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var TYPES = [
    { value: 'parent', label: 'Percent of what' },
    { value: 'read', label: 'Count what is in the gate' },
    { value: 'perul', label: 'Cells per microliter' },
    { value: 'which', label: 'Which plot is which' },
    { value: 'pos', label: 'Positive, or just bright' },
    { value: 'what', label: 'Share or brightness' },
    { value: 'scatter', label: 'Forward or side scatter' },
    { value: 'doublet', label: 'Two cells at once' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level, hints: [], solution: [] }; }
  function opts(r, list){ return M.shuffle(r, list).map(function(o, i){ return { id: 'o' + i, t: o.t, why: o.ok ? '' : o.why, ok: !!o.ok }; }); }   // a why says what is wrong with a choice, so the right one carries none
  function pickOk(q){ q.answer = q.options.filter(function(o){ return o.ok; })[0].id; return q; }

  /* 1. the notes' own problem: the same cells are 12% and 3% */
  function genParent(r){
    var q = base('parent', 'flow-cytometry', '4', 'apply');
    var rec = r.pick([40000, 50000, 60000, 80000, 100000, 120000]), lym = r.pick([18, 20, 22, 25, 28, 30, 35]), sub = r.pick([4, 6, 8, 10, 12, 15, 18, 22, 25, 40, 55]);
    var mk = r.pick([['CD19', 'B cells'], ['CD4', 'helper T cells'], ['CD8', 'killer T cells'], ['CD3', 'T cells']]);
    q.rec = rec; q.lym = lym; q.sub = sub; q.ask = r.pick(['count', 'all', 'count']);
    q.key = q.ask === 'count' ? rec * lym / 100 * sub / 100 : lym * sub / 100;
    q.unit = q.ask === 'count' ? 'cells' : '%'; q.tol = 0.02;
    q.text = 'Of ' + com(rec) + ' recorded cells, ' + lym + '% fall in the lymphocyte gate. Of those, ' + sub + '% are ' + mk[0] + ' positive. ' +
      (q.ask === 'count' ? 'How many ' + mk[1] + ' were recorded?' : 'What share of all the recorded cells are ' + mk[1] + '?');
    q.todo = q.ask === 'count' ? 'Type the number of cells.' : 'Type a percentage.';
    q.hints = ['Write down the parent of each percentage. The ' + sub + '% is of the lymphocytes, not of everything.',
      q.ask === 'count' ? 'Take ' + lym + '% of ' + com(rec) + ' first, then ' + sub + '% of that.' : 'Multiply the two shares: ' + lym + '% of 100% and then ' + sub + '% of that.'];
    q.solution = ['<b>In the gate:</b> ' + com(rec) + ' x ' + num(lym / 100, 2) + ' = ' + com(rec * lym / 100) + ' lymphocytes.',
      '<b>Of those:</b> ' + com(rec * lym / 100) + ' x ' + num(sub / 100, 2) + ' = ' + com(rec * lym / 100 * sub / 100) + ' ' + mk[1] + '.',
      '<b>The two numbers:</b> the same cells are ' + sub + '% of the lymphocytes and ' + num(lym * sub / 100, 2) + '% of everything recorded. Always write down the parent.'];
    return q;
  }

  /* 2. a drawn plot: count what falls inside the gate (the dots are the data) */
  function genRead(r){
    var q = base('read', 'flow-cytometry', '5', 'apply');
    var id = r.pick(['healthy', 'healthy', 'lowcd4', 'doublet']), list = cells(id), g;
    var which = r.pick(['lymph', 'lymph', 'mono', 'neut']); if(which === 'mono' && id === 'doublet'){ id = 'healthy'; list = cells(id); } /* pairs of stuck cells lie among the monocytes there */ var w = r.int(-30, 30), h = r.int(-25, 25);
    g = which === 'lymph' ? { x: 'fsc', y: 'ssc', x0: 180 + w, x1: 460 + h, y0: 40, y1: 300 + w }
      : which === 'mono' ? { x: 'fsc', y: 'ssc', x0: 450 + w, x1: 700 + h, y0: 180, y1: 470 + w }
      : { x: 'fsc', y: 'ssc', x0: 440 + w, x1: 780 + h, y0: 480, y1: 990 };
    q.id = id; q.g = g; q.which = which; q.n = list.length; q.in = count(list, g);
    q.ask = r.pick(['pc', 'pc', 'n']);
    q.key = q.ask === 'pc' ? 100 * q.in / q.n : q.in; q.unit = q.ask === 'pc' ? '%' : 'cells'; q.tol = q.ask === 'pc' ? 0.02 : Math.max(0.004, 1.2 / q.in);
    var name = which === 'lymph' ? 'small, smooth cells' : which === 'mono' ? 'larger cells with a little more inside' : 'large cells full of granules';
    q.text = 'Every dot is one cell, and ' + com(q.n) + ' were recorded. A gate is drawn around the ' + name + '. ' +
      (q.ask === 'pc' ? 'It holds ' + com(q.in) + ' cells. What share of the recorded cells is that?' : 'It holds ' + num(100 * q.in / q.n, 1) + '% of the recorded cells. How many cells is that?');
    q.todo = q.ask === 'pc' ? 'Type a percentage, to one decimal.' : 'Type the number of cells.';
    q.hints = ['The gate is a count of cells, not a rule about them. Share = cells inside over cells recorded.',
      q.ask === 'pc' ? com(q.in) + ' of ' + com(q.n) + ', as a percentage.' : num(100 * q.in / q.n, 1) + '% of ' + com(q.n) + '.'];
    q.solution = ['<b>Inside the gate:</b> ' + com(q.in) + ' cells.', '<b>Recorded:</b> ' + com(q.n) + ' cells.',
      '<b>So:</b> ' + com(q.in) + ' / ' + com(q.n) + ' = ' + num(100 * q.in / q.n, 1) + '%. Every later percentage on this sample is of these ' + com(q.in) + ', not of the ' + com(q.n) + ', unless you say otherwise.'];
    return q;
  }

  /* 3. from shares to cells per microliter */
  function genPerul(r){
    var q = base('perul', 'flow-cytometry', '4', 'analyze');
    var lym = r.pick([900, 1100, 1200, 1500, 1600, 1800, 2000, 2400]), sub = r.pick([4, 6, 8, 12, 18, 25, 30, 35, 45, 52]);
    var mk = r.pick([['CD4', 'helper T cells'], ['CD19', 'B cells'], ['CD8', 'killer T cells']]);
    q.lym = lym; q.sub = sub; q.mk = mk[0]; q.key = lym * sub / 100; q.unit = 'per microliter'; q.tol = 0.02;
    q.extra = r.pick([20, 25, 30]);
    q.text = 'A blood count gives ' + com(lym) + ' lymphocytes per microliter. The cytometer recorded ' + com(r.pick([60000, 80000, 100000])) + ' cells, of which ' + q.extra +
      '% fell in the lymphocyte gate, and ' + sub + '% of those are ' + mk[0] + ' positive. How many ' + mk[1] + ' are there per microliter of blood?';
    q.todo = 'Type the number per microliter.';
    q.hints = ['Two of the three numbers are shares of the same thing, and one of them is not needed.',
      'The ' + com(lym) + ' are already lymphocytes, so the ' + q.extra + '% of recorded cells does no work here.'];
    q.solution = ['<b>Start from blood, not from the machine:</b> ' + com(lym) + ' lymphocytes per microliter.',
      '<b>The share that counts:</b> ' + sub + '% of the lymphocytes are ' + mk[0] + ' positive.',
      '<b>So:</b> ' + com(lym) + ' x ' + num(sub / 100, 2) + ' = ' + com(q.key) + ' per microliter.' +
      (q.mk === 'CD4' ? ' A healthy adult usually has about ' + com(P.LYMPH.cd4[0]) + ' to ' + com(P.LYMPH.cd4[1]) + ' CD4 cells per microliter, so this is ' + (q.key < P.LYMPH.cd4[0] ? 'below that range.' : q.key > P.LYMPH.cd4[1] ? 'above it.' : 'inside it.') : '')];
    return q;
  }

  /* 4. which plot belongs to this invented patient */
  function genWhich(r){
    var q = base('which', 'flow-cytometry', '5', 'analyze'), v = function(a, b){ return r.int(a, b); };
    q.set = r.pick(['tb', 'tb', 'cd']); q.ch = q.set === 'tb' ? ['CD3', 'CD19'] : ['CD4', 'CD8'];
    var K2 = q.set === 'tb' ? {
      all: { p: { T4: v(44, 52), T8: v(24, 30), B: v(9, 16), NK: v(7, 12) }, x: 'An invented healthy adult. T cells are the largest group of lymphocytes, and there are B cells and natural killer cells too.', d: 'cells in three corners: CD3 alone, CD19 alone, and neither' },
      noT: { p: { B: v(52, 72), NK: v(20, 34) }, x: 'An invented baby whose IL-7 receptor does not work. T cells cannot develop. B cells and natural killer cells can.', d: 'nothing bright for CD3, with a full CD19 group and some cells bright for neither' },
      noB: { p: { T4: v(48, 56), T8: v(26, 34), NK: v(8, 14) }, x: 'An invented boy whose B cells stop developing in the bone marrow. His T cells and natural killer cells are normal.', d: 'nothing bright for CD19, with a full CD3 group' },
      nk: { p: { NK: v(82, 96) }, x: 'An invented baby without RAG. No receptor gene can be built, so there are no T cells and no B cells. Natural killer cells are left.', d: 'only cells bright for neither marker' }
    } : {
      norm: { p: { T4: v(46, 54), T8: v(24, 30), B: 12, NK: 9 }, x: 'An invented healthy adult. More of the lymphocytes are helper T cells than killer T cells.', d: 'the CD4 group fuller than the CD8 group' },
      low4: { p: { T4: v(3, 9), T8: v(50, 62), B: 14, NK: 12 }, x: 'An invented adult whose helper T cells have been falling for years. Killer T cells are still there.', d: 'only a few cells bright for CD4 beside a full CD8 group' },
      no8: { p: { T4: v(58, 70), B: 14, NK: 12 }, x: 'An invented child whose cells cannot load peptides onto MHC class I. Killer T cells hardly develop. Helper T cells do.', d: 'a full CD4 group and nothing bright for CD8' },
      dark: { p: { T4: 50, T8: 27, B: 13, NK: 10, dark: 1 }, x: 'An invented tube to which no antibody was added. It shows only the light that cells give off by themselves.', d: 'nothing bright at all' }
    };
    var ids = M.shuffle(r, Object.keys(K2)); q.right = r.pick(ids); q.ids = ids;
    q.plots = ids.map(function(id){ return mix(r, K2[id].p, 230); });
    q.text = K2[q.right].x + ' Which plot is this sample?'; q.todo = 'Read the four plots, then choose one. The corner percentages are hidden.';
    q.options = ids.map(function(id, i){ return { id: 'o' + i, t: 'Plot ' + (i + 1), ok: id === q.right, why: id === q.right ? '' : 'That plot shows ' + K2[id].d + '.' }; });
    q.hints = q.set === 'tb' ? ['T cells carry CD3, so they sit to the right. B cells carry CD19, so they sit at the top.', 'Natural killer cells carry neither, so they sit low on the left.'] :
      ['Helper T cells carry CD4, so they sit to the right. Killer T cells carry CD8, so they sit at the top.', 'B cells and natural killer cells carry neither, so they stay low on the left.'];
    q.solution = ['<b>What the plot must show:</b> ' + K2[q.right].d + '.', '<b>Where to look:</b> ' + q.ch[0] + ' runs across and ' + q.ch[1] + ' runs up. A cell without either stays in the lower left corner.',
      '<b>Careful:</b> ' + (q.right === 'dark' ? 'an empty corner can also mean that a stain was forgotten, which is why a control is run.' : 'an empty corner is a finding only if the stain worked. A healthy sample stained the same way shows that it did.')];
    return pickOk(q);
  }

  /* 5. positive, or just brighter than nothing */
  function genPos(r){
    var q = base('pos', 'flow-cytometry', '5', 'analyze');
    if(r() < 0.5) return genPosCells(r, q);
    var which = r.pick(['iso', 'faint', 'cut', 'auto', 'line']);
    var S = {
      iso: { x: 'An isotype control was run beside the stained tube. Why?', l: [
        ['It shows how much antibody sticks without fitting anything, so the positive line is drawn above that', 1],
        ['It shows the brightest the cells can be', 0, 'It has no target at all, so it can only show the bottom of the scale.'],
        ['It stains a second marker on the same cells', 0, 'An isotype control is the same class and the same dye, and it fits nothing on the cells.'],
        ['It replaces the unstained tube', 0, 'The unstained tube shows the light cells give off by themselves; the isotype adds what sticks by chance. They answer different questions.']],
        s: ['<b>Unstained:</b> the light the cells give off by themselves.', '<b>Isotype:</b> the same class and dye, fitting nothing, so it adds what sticks through Fc receptors and by chance.',
          '<b>So:</b> the line for positive goes above the control, and cells below it are not called positive however many there are.'] },
      faint: { x: 'A cell sits a little above the unstained cloud, but inside the isotype control cloud. Is it positive?', l: [
        ['No: the control shows that cells can be that bright without carrying the marker', 1],
        ['Yes: it is brighter than an unstained cell', 0, 'Brighter than nothing is not the same as positive. The isotype control is exactly what that argument misses.'],
        ['Yes, if the gate was drawn around it', 0, 'A gate decides which cells are looked at. It does not decide what counts as bright.'],
        ['It cannot be said without a second marker', 0, 'The control and this one marker are enough to answer it.']],
        s: ['<b>The question:</b> is this brightness more than the control can explain?', '<b>Here:</b> no, it sits inside the control cloud.', '<b>So:</b> not positive. Calling every faint cell positive is the usual way to invent a population that is not there.'] },
      cut: { x: 'The line between negative and positive is moved to the right, and nothing else is changed. What happens?', l: [
        ['Fewer cells are counted as positive, and the ones still counted are the brighter ones', 1],
        ['The cells become dimmer', 0, 'The cells are unchanged. Only where you draw the line changes.'],
        ['The median brightness of all the cells falls', 0, 'Every cell keeps its brightness, so the median of the whole sample is the same.'],
        ['Nothing changes: the percentage is a property of the cells', 0, 'The percentage is a property of the cells and the line together. That is why controls matter.']],
        s: ['<b>What a line does:</b> it sorts cells into two groups, nothing more.', '<b>Move it up:</b> fewer cells clear it.',
          '<b>So:</b> two labs with different lines can report different percentages from the same blood, which is why the control is reported with the result.'] },
      auto: { x: 'An unstained tube shows a cloud at a low brightness rather than at zero. Why?', l: [
        ['Cells give off a little light by themselves', 1],
        ['Some antibody got in anyway', 0, 'Nothing was added to this tube at all.'],
        ['The detector is broken', 0, 'This is normal and expected, and it is the reason the tube is run.'],
        ['The cells are dead', 0, 'Dead cells do hold on to antibody, which is a different problem, and no antibody was added here.']],
        s: ['<b>Autofluorescence:</b> cells carry molecules that glow a little under the laser.', '<b>Which is why:</b> the unstained tube is used to set the voltages and the bottom of the scale.',
          '<b>And:</b> some cells, such as monocytes, glow more than others, so the bottom is not the same for every group.'] },
      line: { x: 'Two labs report the same blood as 18% and 24% CD4 positive. The cells and the machines are the same. What is the most likely reason?', l: [
        ['They drew the lymphocyte gate or the positive line differently', 1],
        ['One lab recorded more cells', 0, 'More cells make a percentage steadier. They do not move it by six points.'],
        ['One lab used a brighter dye', 0, 'A brighter dye moves the cloud, and the line would be set against its own control.'],
        ['The blood changed between the two labs', 0, 'That is possible in general, but the question says the cells are the same.']],
        s: ['<b>A percentage has two halves:</b> what was counted, and what it was counted out of.',
          '<b>Both are drawn by hand:</b> the gate picks the parent, the line picks the positive.', '<b>So:</b> report the gate and the control with the number, or the number means little.'] }
    };
    var s2 = S[which]; q.which = which;
    q.text = s2.x; q.todo = 'Choose the best answer.'; q.options = opts(r, s2.l.map(function(o){ return { t: o[0], ok: !!o[1], why: o[2] }; }));
    q.hints = ['Ask what the control tube can explain by itself.', 'A cell is positive only when it is brighter than the control can account for.'];
    q.solution = s2.s;
    return pickOk(q);
  }

  /* 6. the share, or how much each cell carries */
  function genWhat(r){
    var q = base('what', 'flow-cytometry', '5', 'analyze'), kind = r.pick(['median', 'share', 'both', 'neither']);
    var s0 = r.int(35, 70), m0 = r.pick([6000, 8000, 12000, 16000, 20000]), s1 = s0, m1 = m0;
    if(kind === 'share' || kind === 'both') s1 = Math.round(s0 * r.pick([0.35, 0.4, 0.45, 0.5]));
    if(kind === 'median' || kind === 'both') m1 = Math.round(m0 / r.pick([4, 5, 6]) / 100) * 100;
    q.a = { s: s0, m: m0 }; q.b = { s: s1, m: m1 }; q.kind = kind;
    q.what = r.pick(['a drug that is being tested', 'an antibody given to patients', 'three days in culture', 'a new medium for the cells']);
    q.text = 'The same number of cells was stained for one marker before and after ' + q.what + '. What changed?';
    q.todo = 'Compare the two curves, then choose.';
    var saw = 'The bright peak ' + (kind === 'median' ? 'moved to the left and holds as many cells as before.' : kind === 'share' ? 'stayed in place and holds fewer cells.' : kind === 'both' ? 'moved to the left and holds fewer cells.' : 'is where it was and holds as many cells.');
    q.options = opts(r, [
      { t: 'Fewer cells carry the marker, and each carries as much as before', ok: kind === 'share', why: saw },
      { t: 'As many cells carry the marker, and each carries less of it', ok: kind === 'median', why: saw },
      { t: 'Fewer cells carry the marker, and each carries less of it', ok: kind === 'both', why: saw },
      { t: 'Nothing changed', ok: kind === 'neither', why: saw }]);
    q.hints = ['Two questions: how many cells are in the bright peak, and how bright are they?', 'The size of the peak answers the first. Its place along the axis answers the second.'];
    q.solution = ['<b>Percentage positive:</b> ' + s0 + '% before, ' + s1 + '% after' + (s0 === s1 ? ', the same.' : '.'), '<b>Median brightness of those cells:</b> ' + com(m0) + ' before, ' + com(m1) + ' after' + (m0 === m1 ? ', the same.' : '.'),
      '<b>Read it:</b> ' + { median: 'every cell lost part of the marker. A report with the percentage alone would say that nothing happened.', share: 'some cells lost the marker or were lost themselves, and the rest look as before.', both: 'both numbers fell, so both have to be reported.', neither: 'both numbers held. That is a result too.' }[kind]];
    return pickOk(q);
  }

  /* 7. which scatter is which */
  function genScatter(r){
    var q = base('scatter', 'flow-cytometry', '2', 'recall');
    if(r() < 0.6) return genScatterCell(r, q);
    var which = r.pick(['neut', 'lymph', 'axes', 'dot', 'debris']);
    var S = {
      neut: { x: 'Neutrophils are full of granules. Where do they sit on a scatter plot?', l: [
        ['Far out on side scatter, and fairly far out on forward scatter', 1],
        ['Low on side scatter and high on forward scatter', 0, 'That would be a large cell with little inside it.'],
        ['Low on both', 0, 'Low on both is a small, smooth cell, or debris.'],
        ['It cannot be seen without a marker', 0, 'Scatter alone splits the three main groups of white cells; a marker is needed to go further.']],
        s: ['<b>Forward scatter:</b> roughly how large the cell is.', '<b>Side scatter:</b> how much structure is inside it.', '<b>So:</b> granules throw light sideways, and a neutrophil sits high on side scatter.'] },
      lymph: { x: 'Which group sits lowest on side scatter of the three main white cell groups?', l: [
        ['Lymphocytes', 1], ['Monocytes', 0, 'They sit between the other two: larger than lymphocytes, less granular than neutrophils.'],
        ['Neutrophils', 0, 'Granules are exactly what side scatter measures.'], ['They all sit at the same height', 0, 'If they did, scatter alone could not separate them, and it can.']],
        s: ['<b>Lymphocytes:</b> small and smooth.', '<b>Monocytes:</b> larger, a little more inside.', '<b>Neutrophils:</b> large and granular, so highest on side scatter.'] },
      axes: { x: 'What does forward scatter measure?', l: [
        ['Roughly how large the cell is', 1], ['How much of a labeled marker it carries', 0, 'That is fluorescence, read by its own detector.'],
        ['How granular the inside is', 0, 'That is side scatter, measured at 90 degrees.'], ['Whether the cell is alive', 0, 'A dye for dead cells answers that, and it is read as fluorescence.']],
        s: ['<b>Forward scatter:</b> light that carries on nearly straight past the cell, which goes with its size.', '<b>Side scatter:</b> light thrown out at 90 degrees, which goes with structure inside.',
          '<b>Together:</b> the two split white cells into three groups before any antibody is used.'] },
      dot: { x: 'What is one dot on a flow cytometry plot?', l: [
        ['One cell as it passed the laser', 1], ['One molecule of the marker', 0, 'Brightness stands for how many molecules a cell carries; the dot is the cell.'],
        ['One sample', 0, 'A sample gives thousands of dots, one for each event recorded.'], ['One field of view, as in a microscope', 0, 'There is no picture here. Each cell passes a beam in single file and gives one reading.']],
        s: ['<b>One event, one dot:</b> a cell passes the beam and its signals are recorded at that moment.', '<b>What the axes mean:</b> each is one signal from that cell.',
          '<b>Which is why:</b> a dense corner is many cells that are alike, not a brighter one.'] },
      debris: { x: 'A cloud sits close to the origin, low on both scatter axes, and shows no marker at all. What is it usually?', l: [
        ['Debris and broken cells, which are gated out', 1], ['The brightest cells in the sample', 0, 'Brightness is on the fluorescence axes, not on scatter.'],
        ['Natural killer cells', 0, 'They are lymphocytes, in the lymphocyte cloud, and they carry CD56.'],
        ['Two cells stuck together', 0, 'Those are large, so they sit high on forward scatter, not at the origin.']],
        s: ['<b>Near the origin:</b> small, with nothing inside.', '<b>And unstained:</b> nothing for an antibody to bind.', '<b>So:</b> debris. The first gate on nearly every sample leaves it out, which is itself a choice of parent.'] }
    };
    var s2 = S[which]; q.which = which;
    q.text = s2.x; q.todo = 'Choose the best answer.'; q.options = opts(r, s2.l.map(function(o){ return { t: o[0], ok: !!o[1], why: o[2] }; }));
    q.hints = ['Forward is for size, side is for what is inside.', 'A dot is a cell, and the axes are what that cell did at the beam.'];
    q.solution = s2.s;
    return pickOk(q);
  }

  /* 8. two cells at once */
  function genDoublet(r){
    var q = base('doublet', 'flow-cytometry', '6', 'analyze');
    if(r() < 0.6) return genPulse(r, q);
    var which = r.pick(['what', 'find', 'why', 'effect']);
    var S = {
      what: { x: 'Some events are bright for CD4 and CD19 at once. No single cell carries both. What are they most likely to be?', l: [
        ['Two cells stuck together, passing the beam as one event', 1],
        ['A new kind of cell', 0, 'Before inventing a cell, rule out the common artifact: two cells through the beam at once.'],
        ['Cells that have swapped markers', 0, 'Cells do not hand their surface molecules to each other in a tube.'],
        ['Antibody that did not wash off', 0, 'That would raise everything a little, not make a group bright for two markers at once.']],
        s: ['<b>One event, one reading:</b> the machine cannot tell one long cell from two short ones.', '<b>So:</b> a T cell and a B cell together read as bright for both.',
          '<b>Which is why:</b> markers that should exclude each other are the first sign of a doublet.'] },
      find: { x: 'How are two cells stuck together told apart from one cell?', l: [
        ['By comparing the area of the pulse with its height: a doublet has about twice the area at a similar height', 1],
        ['By their color', 0, 'Both cells are stained normally; it is the event that is wrong.'],
        ['By running the sample more slowly', 0, 'That makes doublets rarer. It does not label the ones you have.'],
        ['They cannot be told apart', 0, 'Every pulse is recorded as area, height and width, which is exactly what tells them apart.']],
        s: ['<b>A pulse:</b> the signal rises and falls as the cell crosses the beam.', '<b>Two cells in a row:</b> the pulse lasts about twice as long, so the area doubles while the top stays about the same.',
          '<b>So:</b> plot area against height, and the doublets sit off the line that single cells make.'] },
      why: { x: 'Why does leaving doublets in matter for a percentage?', l: [
        ['They are counted as cells that carry marker sets no cell has, so a group appears that is not there', 1],
        ['They make the sample dimmer', 0, 'Two cells give more signal, not less.'],
        ['They change the blood count', 0, 'The blood count is measured separately.'],
        ['They only matter when sorting', 0, 'They matter there too, since a wanted cell drags an unwanted one with it. They matter in reading as well.']],
        s: ['<b>What a doublet reports:</b> the sum of two cells as one.', '<b>What that looks like:</b> a small group in the corner of a two-marker plot.',
          '<b>So:</b> gate them out first, or report a population that does not exist.'] },
      effect: { x: 'A sample is run twice, once quickly and once slowly, with everything else the same. The quick run shows more events bright for two markers that exclude each other. Why?', l: [
        ['More cells crossed the beam together, so there were more doublets', 1],
        ['The dye faded during the slow run', 0, 'Nothing in the question says time passed, and the slow run shows fewer of these events, not dimmer ones.'],
        ['The laser was weaker in the quick run', 0, 'Then everything would be dimmer, not doubled up.'],
        ['The cells divided during the slow run', 0, 'Cells do not divide in a tube on the machine.']],
        s: ['<b>A faster stream:</b> more cells a second, so more chances that two arrive together.',
          '<b>What that gives:</b> more events with two cells in them.', '<b>The fix:</b> run slower, mix well, and gate on area against height.'] }
    };
    var s2 = S[which]; q.which = which;
    q.text = s2.x; q.todo = 'Choose the best answer.'; q.options = opts(r, s2.l.map(function(o){ return { t: o[0], ok: !!o[1], why: o[2] }; }));
    q.hints = ['The machine records one event, not one cell: they are the same thing only when cells arrive one at a time.',
      'Ask what two cells together would do to the pulse and to the markers.'];
    q.solution = s2.s;
    return pickOk(q);
  }

  /* four cells and a control: only one is brighter than the control can explain */
  function genPosCells(r, q){
    var iso = r.int(9, 30) * 10, line = Math.round(iso * r.pick([2.6, 3, 3.4]) / 10) * 10, auto = Math.round(iso * 0.45 / 5) * 5;
    var good = Math.round(line * r.pick([1.8, 2.5, 4, 8, 15]) / 10) * 10, bad = [Math.round(line * 0.86 / 5) * 5, Math.round(iso * 1.3 / 5) * 5, Math.round((auto + iso) / 2 / 5) * 5];
    q.which = 'cells'; q.line = line; q.iso = iso; q.auto = auto; q.good = good; q.bad = bad;
    q.text = 'Unstained cells have a median brightness of ' + com(auto) + '. With an isotype control the median is ' + com(iso) + ', and 99% of the cells lie below ' + com(line) + '. Which of these stained cells would you call positive?';
    q.todo = 'Choose the brightness of the positive cell.';
    q.options = opts(r, [{ t: com(good), ok: true, why: '' }].concat(bad.map(function(b){ return { t: com(b), ok: false, why: com(b) + ' lies below ' + com(line) + ', where 99% of the control cells lie too. The control explains it.' }; })));
    q.hints = ['Brighter than an unstained cell is not enough.', 'Ask which cell is brighter than nearly every cell of the isotype control.'];
    q.solution = ['<b>The line:</b> ' + com(line) + ', because 99% of the control cells stay below it.', '<b>Above it:</b> only ' + com(good) + '.', '<b>The others:</b> ' + bad.map(com).join(', ') + ' are brighter than most unstained cells, and the control shows that sticking by chance can do that.'];
    return pickOk(q);
  }
  /* one event by its two scatter readings */
  function genScatterCell(r, q){
    var L = [['A lymphocyte', 300, 150, 'small, with little inside'], ['A monocyte', 560, 330, 'larger, with somewhat more inside'], ['A neutrophil', 600, 720, 'large and full of granules'], ['Debris', 70, 80, 'far too small for a whole cell']], k = r.int(0, 3), c = L[k];
    q.which = 'cell'; q.pick = k; q.f = Math.round(c[1] + r.int(-26, 26)); q.s = Math.round(c[2] + r.int(-26, 26)); q.level = 'apply'; q.practice = '5';
    q.text = 'One event reads ' + q.f + ' on forward scatter and ' + q.s + ' on side scatter. In this sample of white blood cells, what is it most likely to be?'; q.todo = 'Find its place on the plot, then choose.';
    q.options = opts(r, L.map(function(z, i){ return { t: z[0], ok: i === k, why: z[0] + ' would sit near ' + z[1] + ' on forward and ' + z[2] + ' on side scatter: ' + z[3] + '.' }; }));
    q.hints = ['Forward scatter runs across the plot and goes with size. Side scatter runs up and goes with what is inside.', 'Go to ' + q.f + ' across, then up to ' + q.s + '. Which cloud are you in?'];
    q.solution = ['<b>Size:</b> ' + q.f + ' on forward scatter.', '<b>Inside:</b> ' + q.s + ' on side scatter.', '<b>So:</b> ' + c[3] + '. ' + (k === 3 ? 'That is debris, and the first gate leaves it out.' : c[0] + ' fits. Scatter gives the group; a marker is needed to go further.')];
    return pickOk(q);
  }
  /* four pulses: the doublet has the height of one cell and the area of two */
  function genPulse(r, q){
    var h = r.int(24, 40) * 10, A = [], i; q.which = 'pulse'; q.level = 'apply'; q.practice = '5';
    [1, 0.8, 1.25].forEach(function(f){ var hh = Math.round(h * f / 5) * 5; A.push([Math.round(hh * (1 + r.int(-3, 4) / 100)), hh]); });
    var hd = Math.round(h * r.pick([0.9, 1.05, 1.1]) / 5) * 5, d = [Math.round(hd * (1.9 + r.int(0, 15) / 100)), hd]; q.events = [d].concat(A); q.dbl = d;
    q.text = 'Four events were recorded, each with the area and the height of its pulse. For single cells of this sample the two numbers are about equal. Which event is two cells stuck together?'; q.todo = 'Choose the event.';
    function t(e){ return 'Area ' + com(e[0]) + ', height ' + com(e[1]); }
    q.options = opts(r, [{ t: t(d), ok: true }].concat(A.map(function(e){ return { t: t(e), ok: false, why: 'Area over height is ' + num(e[0] / e[1], 2) + ' here, as for a single cell. ' + (e[1] > hd ? 'A tall pulse is a bright or large cell, not two.' : 'Look for an area that is too large for its height.') }; })));
    q.hints = ['Two cells in a row make a pulse that lasts longer, not one that is taller.', 'Divide area by height for each event. One of them is far from 1.'];
    q.solution = ['<b>Single cells:</b> area over height is about 1.', '<b>This event:</b> ' + com(d[0]) + ' / ' + com(d[1]) + ' = ' + num(d[0] / d[1], 2) + '.', '<b>So:</b> about twice the area at the height of one cell. A gate on area against height leaves such events out.'];
    return pickOk(q);
  }

  var GEN = { parent: genParent, read: genRead, perul: genPerul, which: genWhich, pos: genPos, what: genWhat, scatter: genScatter, doublet: genDoublet };
  function generate(r, type){ return (GEN[type] || genParent)(r); }

  function grade(p, a){
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose one answer.'] };
      var o = p.options.filter(function(x){ return x.id === a; })[0];
      return { ok: !!(o && o.ok), why: [o && o.why ? o.why : 'Not that one.'] };
    }
    if(!a || a.v == null || !isFinite(a.v)) return { blank: true, why: ['Type a number.'] };
    var v = a.v, key = p.key, tol = p.tol == null ? 0.02 : p.tol;
    if(p.unit === '%' && a.frac && a.unit !== '%') v *= 100;
    if(Math.abs(key) < 1e-9 ? Math.abs(v) < 1e-9 : Math.abs(v / key - 1) <= tol || (p.unit === '%' && Math.abs(v - key) <= 0.06)) return { ok: true, why: [] };
    if(p.type === 'parent'){
      if(Math.abs(v - p.rec * p.sub / 100) < 1) return { ok: false, why: ['That takes the second share out of every recorded cell. It is a share of the lymphocytes.'] };
      if(Math.abs(v - (p.lym + p.sub)) < 0.5) return { ok: false, why: ['Shares of different parents do not add. The second is a share of the first.'] };
      if(Math.abs(v - p.rec * p.lym / 100) < 1) return { ok: false, why: ['That is the whole lymphocyte gate. Take the second share of it.'] };
      return { ok: false, why: ['Not yet. Work down one parent at a time: all recorded cells, then the gate, then the marker.'] };
    }
    if(p.type === 'perul'){
      if(Math.abs(v - p.lym * p.extra / 100 * p.sub / 100) < 1) return { ok: false, why: ['The gate share was used twice. The blood count already gives lymphocytes, so that share is not needed.'] };
      return { ok: false, why: ['Not yet. Start from the lymphocytes per microliter and take the marker\u2019s share of them.'] };
    }
    if(p.type === 'read'){
      if(Math.abs(v - p.n) < 1) return { ok: false, why: ['That is every recorded cell. The question asks about the gate.'] };
      return { ok: false, why: ['Not yet. Compare what is inside the gate with what was recorded.'] };
    }
    return { ok: false, why: ['Not yet. Check which number is the parent.'] };
  }

  M.register('flowGatingLab', { P: P, SAMPLES: SAMPLES, ORDER: ORDER, MARKERS: MARKERS, LGATE: LGATE, cells: cells, mix: mix, reads: reads,
    inGate: inGate, gated: gated, count: count, quads: quads, median: median, num: num, com: com,
    TYPES: TYPES, generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
