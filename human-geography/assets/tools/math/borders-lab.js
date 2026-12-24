/* Borders lab model: ApHugMath.bordersLab (docs/aphug-architecture.md, "Tools"; tools v2:
   docs/tools-v2-aphug-borders-lab-brief.md). Pure functions, no DOM, so the validator
   (scripts/lib/aphug-tool-checks/borders-lab.mjs) and the tests run exactly this code, and the page draws
   Explore and Test yourself from the same facts.

   What it knows:
     BTYPES    boundary types by origin (the CED's 4.4 terms): antecedent, subsequent, consequent,
               superimposed, relict. A boundary is antecedent or subsequent by WHEN it was drawn, and may also be
               consequent, superimposed or relict.
     FORMS     boundary types by form: geometric (a straight line), physical (a river or ridge), cultural (where
               languages or religions meet). Every story has exactly one form and at most one extra origin type.
     VARIANTS  the six histories a border can have here (antecedent, antecedent then relict, subsequent, consequent,
               superimposed, subsequent then relict), each with the forms it can take.
     history(r) -> facts { v, when, extra, form, line, feature, peoples, empire, settled, drawn, joined, trace };
               story(f) -> sentences. Explore draws the same facts (EXPLORE_HISTORIES).
     SHAPES    compact, elongated, prorupted, perforated, fragmented: outline(r, kind) draws a fresh invented
               state (a capital, pieces, a state inside), metrics(o) measures it (pieces, hole, stretch, solidity).
     FORCES    centripetal scenes keyed to the CED 4.10 outcomes, centrifugal scenes keyed to the CED 4.8 factors,
               written from templates on Country A's eight provinces.
     DISPUTES  definitional, locational, operational, allocational: 40 templates, each with its neutral sentence and two
               near misses that lean one way (and two real cases, dated, whose near misses name no country).
     GOV       sovereignty, unitary and federal states, devolution, supranationalism: 40 scenes (GT), each naming who
               holds which power (HOLD).
     ZONES     UNCLOS 1982 from the baseline: territorial sea 12 nautical miles, contiguous zone 24, EEZ 200.

   generate(r, ctx, type) -> one drill problem for ApHugTools.drill:
     boundary    an invented history drawn on a map: antecedent or subsequent, its form, its other type, its function
     shape       a fresh invented outline: its shape, its usual challenge, a real state often classed that way
     dispute     an invented (or dated real) dispute: its type, then the neutral way to state it
     forces      a scene in Country A: centripetal or centrifugal, then the outcome or the devolution factor
     governance  a scene of who governs: the term, then who holds one power the scene names
     sea         the zones as a model item, a ship's distance (the rights there), an overlap of two EEZs */
(function(root){
  'use strict';
  var M = root.ApHugMath;
  if(!M) return;
  function Calc(){ return root.ApHugCalc; }

  /* ------------------------------------------------------------ helpers */
  function opt(t, ok, why){ return { t: t, ok: ok, why: why }; }
  // Options are shown in a fresh order every time (the drill shuffles a step that is not fixed).
  function choice(key, label, opts, practice, level){
    var c = -1; opts.forEach(function(o, i){ if(o.ok) c = i; });
    return { key: key, kind: 'choice', label: label, options: opts.map(function(o){ return o.t; }), why: opts.map(function(o){ return (o.ok ? 'Yes. ' : 'Not this one. ') + o.why; }), correct: c, practice: practice || '1.A', level: level || 'apply' };
  }
  function shuffled(r, list){ return M.shuffle(r, list.slice()); }
  /* n wrong options from a pool of { t, why }: one longer and one shorter than the key where the pool has them, so
     the key's length gives nothing away. */
  function around(r, key, pool, n){
    var k = key.length, out = [], longer = pool.filter(function(x){ return x.t.length > k; }), shorter = pool.filter(function(x){ return x.t.length < k; });
    if(longer.length && r() < 0.85) out.push(r.pick(longer));
    if(shorter.length && r() < 0.85) out.push(r.pick(shorter));
    shuffled(r, pool).forEach(function(x){ if(out.length < n && out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  function article(s){ return (/^[AEIOU]/i.test(s) ? 'an ' : 'a ') + s; }
  function ord(n){ var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function fill(t, o){ return t.replace(/\{(\w+)\}/g, function(m, k){ return o[k] != null ? o[k] : m; }); }

  /* ------------------------------------------------------ boundary types */
  var BTYPES = {
    antecedent: { name: 'Antecedent', def: 'An antecedent boundary was drawn before many people lived in the area.' },
    subsequent: { name: 'Subsequent', def: 'A subsequent boundary was drawn after people had settled the area.' },
    consequent: { name: 'Consequent', def: 'A consequent boundary is a subsequent boundary drawn to follow a cultural divide, such as where one language gives way to another.' },
    superimposed: { name: 'Superimposed', def: 'A superimposed boundary is forced on an area by an outside power, often cutting across a people who already live there.' },
    relict: { name: 'Relict', def: 'A relict boundary no longer works as a border, but traces of it remain in the landscape.' }
  };
  var FORMS = {
    geometric: { name: 'Geometric', def: 'A geometric boundary is a straight line, such as a line of latitude or a line between two survey points, that ignores the land and the people.' },
    physical: { name: 'Physical', def: 'A physical boundary follows a natural feature, such as a river or the crest of a range of hills.' },
    cultural: { name: 'Cultural', def: 'A cultural boundary follows where cultures meet, such as where one language or religion gives way to another.' }
  };
  var EXTRA = ['consequent', 'superimposed', 'relict'];
  // The six histories. w: how often each comes up (so every keyed answer comes up often).
  var VARIANTS = [
    { v: 'ant', when: 'antecedent', extra: null, forms: ['physical', 'geometric'], w: 0.12 },
    { v: 'antRel', when: 'antecedent', extra: 'relict', forms: ['physical', 'geometric'], w: 0.12 },
    { v: 'sub', when: 'subsequent', extra: null, forms: ['physical', 'geometric'], w: 0.14 },
    { v: 'con', when: 'subsequent', extra: 'consequent', forms: ['cultural'], w: 0.26 },
    { v: 'sup', when: 'subsequent', extra: 'superimposed', forms: ['geometric', 'physical'], w: 0.2 },
    { v: 'subRel', when: 'subsequent', extra: 'relict', forms: ['physical', 'geometric'], w: 0.16 }
  ];
  var PEOPLES = ['Ardic', 'Bessan', 'Corlan', 'Dovic', 'Elmar', 'Feyric', 'Haldic', 'Jorvan', 'Kelsic']; // invented names
  var EMPIRES = ['Corvia', 'Ostrand', 'Velmar', 'Taurin', 'Morrand'];
  var RIVERS = ['Tarn', 'Ostra', 'Mell', 'Varn', 'Lisk', 'Dorn', 'Sable'];
  var RIDGES = ['Kell Hills', 'Brant Hills', 'Sorrel Hills', 'Ashby Hills'];
  var TRACES = ['a row of old customs posts still stands along it', 'parts of an old border wall still run across the fields', 'the old crossing stations are now small museums', 'many roads still stop short of the old line'];
  function pickW(r, list){ var t = 0, x = r(); for(var i = 0; i < list.length; i++){ t += list[i].w; if(x < t) return list[i]; } return list[list.length - 1]; }
  /* One history, every fact drawn from the seed. */
  function history(r, want){
    var V = want ? VARIANTS.filter(function(x){ return x.v === want; })[0] : pickW(r, VARIANTS);
    var form = r.pick(V.forms), sh = shuffled(r, PEOPLES), f = { v: V.v, when: V.when, extra: V.extra, form: form, peoples: [sh[0], sh[1]], empire: r.pick(EMPIRES) };
    if(form === 'physical'){ f.line = r() < 0.65 ? 'river' : 'ridge'; f.feature = f.line === 'river' ? r.pick(RIVERS) + ' River' : 'the ' + r.pick(RIDGES); }
    else if(form === 'geometric'){ f.line = r() < 0.6 ? 'parallel' : 'survey'; f.feature = f.line === 'parallel' ? 'the ' + ord(r.int(38, 49)) + ' parallel' : 'two survey markers'; }
    else { f.line = 'culture'; f.feature = 'the language divide'; }
    // antecedent farms from 1780, so the border (30 to 80 years earlier) is never before 1700, where the time bar starts
    f.settled = (V.when === 'antecedent' ? r.int(178, 188) : r.int(170, 188)) * 10;
    f.drawn = V.when === 'antecedent' ? f.settled - r.int(3, 8) * 10 : f.settled + r.int(4, 9) * 10;
    if(V.extra === 'relict'){ f.joined = Math.max(f.settled, f.drawn) + r.int(4, 11) * 10; if(f.joined > 1990) f.joined = 1990; f.trace = r.pick(TRACES); }
    return f;
  }
  function lineWords(f){
    if(f.line === 'river') return 'along the ' + f.feature;
    if(f.line === 'ridge') return 'along the crest of ' + f.feature;
    if(f.line === 'parallel') return 'along ' + f.feature + ', a straight line of latitude across hills and rivers alike';
    if(f.line === 'survey') return 'as a straight line between two survey markers, across hills and rivers alike';
    return 'that winds between the villages, following the line where most villages stop speaking ' + f.peoples[0] + ' and start speaking ' + f.peoples[1];
  }
  /* The story of a boundary from its facts. Years and names are invented. */
  function story(f){
    var s = [], P = f.peoples;
    if(f.when === 'antecedent'){
      s.push('In ' + f.drawn + ', Country A and Country B agreed on a border ' + lineWords(f) + '.');
      s.push('Almost no one lived there then. From about ' + f.settled + ', farmers from Country A settled north of the line and farmers from Country B settled south of it.');
    } else if(f.extra === 'consequent'){
      s.push('From about ' + f.settled + ', ' + P[0] + '-speaking villages filled the north of the valley and ' + P[1] + '-speaking villages the south.');
      s.push('In ' + f.drawn + ', Country A and Country B agreed on a border ' + lineWords(f) + '.');
    } else if(f.extra === 'superimposed'){
      s.push('From about ' + f.settled + ', the ' + P[0] + ' people farmed the land on both sides of ' + (f.form === 'physical' ? 'the ' + f.feature.replace(/^the /, '') : 'the valley') + '.');
      s.push('In ' + f.drawn + ', officials of ' + f.empire + ', an empire that ruled the region from far away, drew a border ' + lineWords(f) + ', cutting the ' + P[0] + ' homeland in two. Country A and Country B later took over the line.');
    } else {
      s.push('From about ' + f.settled + ', farm towns grew up across the valley' + (f.line === 'river' ? ' of the ' + f.feature : f.line === 'ridge' ? ' beside ' + f.feature : '') + '.');
      s.push('In ' + f.drawn + ', Country A and Country B agreed on a border ' + lineWords(f) + '.');
    }
    if(f.extra === 'relict') s.push('In ' + f.joined + ', the two countries joined into one. The old border no longer divides anyone, but ' + f.trace + '.');
    return s;
  }
  var WHEN_SLIP = {
    antecedent: 'Subsequent means drawn after people settled. Here the border came first, in {d}, and the farms came later, from about {s}.',
    subsequent: 'Antecedent means drawn before many people lived there. Here people lived there from about {s}, before the border of {d}.'
  };
  var FUNC = {
    works: 'Yes: it still divides two states as before',
    relict: 'No: it splits no states, but traces remain',
    never: 'No: it was never more than a line on a map',
    moved: 'No: it was moved to another place long ago'
  };
  function genBoundary(r, ctx){
    var f = history(r), rel = f.extra === 'relict', yearsT = 'the farms from about ' + f.settled;
    var s1 = choice('when', 'Was this border drawn before or after most people settled there?', ['antecedent', 'subsequent'].map(function(k){
      return opt(BTYPES[k].name + (k === 'antecedent' ? ': drawn before people settled' : ': drawn after people settled'), k === f.when, k === f.when ? BTYPES[k].def + ' Border ' + f.drawn + ', ' + yearsT + '.' : WHEN_SLIP[f.when].replace('{d}', f.drawn).replace('{s}', f.settled));
    }), '1.D', 'apply');
    var FW = { geometric: 'Geometric: a straight line', physical: 'Physical: a natural feature', cultural: 'Cultural: where cultures meet' };
    var formWhy = { geometric: 'The line is straight and ignores the land and the people.', physical: 'The line follows ' + (f.line === 'river' ? 'a river' : 'the crest of a range of hills') + '.', cultural: 'The line follows the language divide.' };
    var s2 = choice('form', 'By its form, what kind of boundary is it?', ['geometric', 'physical', 'cultural'].map(function(k){
      return opt(FW[k], k === f.form, k === f.form ? FORMS[k].def + ' ' + formWhy[k] : FORMS[k].def + ' ' + formWhy[f.form]);
    }), '1.D', 'apply');
    var steps = [s1, s2];
    if(f.extra){
      var SLIP = {
        consequent: 'A consequent line follows a cultural divide.',
        superimposed: 'A superimposed line is drawn by an outside power.',
        relict: 'A relict line no longer works as a border.'
      };
      var NOT = { consequent: 'Nothing here follows a language divide.', superimposed: 'No outside power drew this line: the two countries agreed on it themselves.', relict: 'Nothing says this border stopped working.' };
      if(f.extra === 'superimposed') NOT.consequent = 'This line cuts through one people\'s land instead of following a divide between peoples.';
      steps.push(choice('extra', 'A boundary can fit more than one type. Which other type does this one fit?', EXTRA.map(function(k){
        return opt(BTYPES[k].name, k === f.extra, k === f.extra ? BTYPES[k].def : SLIP[k] + ' ' + NOT[k]);
      }), '1.D', 'analyze'));
    }
    steps.push(choice('function', 'Does it still work as a border at the end of the story?', [
      opt(FUNC.works, !rel, !rel ? 'Nothing says it was given up, so it still divides two states and controls who and what crosses.' : 'The two countries joined in ' + f.joined + ', so it divides no one now.'),
      opt(FUNC.relict, rel, rel ? 'That is what makes it relict: the countries joined, yet ' + f.trace + '.' : 'Nothing says the countries joined or gave the border up.'),
      opt(FUNC.never, false, 'It was agreed and used as a border; the story says so.'),
      opt(FUNC.moved, false, 'Nothing says it moved; changing a border takes an agreement or force.')
    ], '2.B', 'analyze'));
    return {
      type: 'boundary', ctx: ctx.id, topic: ctx.topic, given: f,
      text: '<p>Invented case. ' + story(f).join(' ') + '</p>',
      steps: steps,
      solution: [BTYPES[f.when].name + ': ' + (f.when === 'antecedent' ? 'drawn in ' + f.drawn + ', before the farms that came from about ' + f.settled + '.' : 'people lived there from about ' + f.settled + ', before the border of ' + f.drawn + '.'),
        FORMS[f.form].name + ' by its form. ' + formWhy[f.form]].concat(f.extra ? ['It is also ' + article(BTYPES[f.extra].name.toLowerCase()) + ' boundary. ' + BTYPES[f.extra].def] : []).concat([
        rel ? 'It no longer divides two states; its traces are part of the cultural landscape.' : 'It still divides two states, so it controls who and what crosses.']),
      figure: { kind: 'boundary', facts: f }
    };
  }
  /* The five histories Explore draws (one per origin type), with the forms each may take. */
  var EXPLORE_HISTORIES = {
    antecedent: { v: 'ant', when: 'antecedent', extra: null, forms: ['physical', 'geometric'], settled: 1820, drawn: 1760 },
    subsequent: { v: 'sub', when: 'subsequent', extra: null, forms: ['physical', 'geometric'], settled: 1790, drawn: 1870 },
    consequent: { v: 'con', when: 'subsequent', extra: 'consequent', forms: ['cultural'], settled: 1790, drawn: 1880 },
    superimposed: { v: 'sup', when: 'subsequent', extra: 'superimposed', forms: ['geometric', 'physical'], settled: 1780, drawn: 1885 },
    relict: { v: 'subRel', when: 'subsequent', extra: 'relict', forms: ['geometric', 'physical'], settled: 1790, drawn: 1870, joined: 1960 }
  };

  /* ---------------------------------------------------------- state shapes */
  var SHAPES = {
    compact: { name: 'Compact', def: 'A compact state is about as wide as it is long, so no part is far from the center.', challenge: 'Few: every edge is close to the capital, so it is easier to govern and connect',
      ex: ['Poland', 'Uruguay', 'Zimbabwe'] },
    elongated: { name: 'Elongated', def: 'An elongated state is long and thin.', challenge: 'Its far ends are a long way from the capital, so they are hard to reach and govern',
      ex: ['Chile', 'Norway', 'Malawi', 'Viet Nam'] },
    prorupted: { name: 'Prorupted', def: 'A prorupted state is compact with one long arm, a proruption, reaching out.', challenge: 'Its narrow arm is hard to defend and connect, though it may reach a river or a sea',
      ex: ['Thailand', 'Namibia', 'Afghanistan', 'the Democratic Republic of the Congo'] },
    perforated: { name: 'Perforated', def: 'A perforated state completely surrounds another state.', challenge: 'The state inside must cross it to trade, so the two depend on good relations',
      ex: ['South Africa'], note: { 'South Africa': 'it surrounds Lesotho' } },
    fragmented: { name: 'Fragmented', def: 'A fragmented state is split into pieces, such as islands, with no land link between them.', challenge: 'Its pieces have no land link, so travel, trade and a shared identity are harder',
      ex: ['Indonesia', 'the Philippines', 'Malaysia'] }
  };
  var SHAPE_IDS = Object.keys(SHAPES);
  // A blob: n points round (cx, cy), radii rx, ry, each pushed in or out by up to j, turned by a.
  function blob(r, cx, cy, rx, ry, n, j, a){
    var p = [], a0 = r() * Math.PI * 2;
    for(var i = 0; i < n; i++){ var t = a0 + i * 2 * Math.PI / n, k = 1 + (r() * 2 - 1) * j, x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k; p.push([cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]); }
    return p;
  }
  function rd(p){ return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]; }
  /* A fresh invented state of a kind, in a 200 x 140 box: { kind, pieces: [[pts]], inner: [pts] | null, cap: [x, y] }.
     Elongated: a bent ribbon at least six times as long as it is wide. Prorupted: a compact body with one arm.
     Perforated: a compact body round a smaller state. Fragmented: three to six islands, none touching. */
  function outline(r, kind){
    var o = { kind: kind, pieces: [], inner: null, cap: null }, i;
    if(kind === 'compact'){ var R = 48 + r() * 8; o.pieces.push(blob(r, 100, 70, R, R * (0.86 + r() * 0.14), r.int(9, 13), 0.1, r() * Math.PI)); o.cap = [100 + r.int(-8, 8), 70 + r.int(-8, 8)]; }
    else if(kind === 'elongated'){
      var len = 168 + r() * 16, wd = 13 + r() * 7, bend = (r() * 2 - 1) * 18, ang = (r() * 2 - 1) * 0.35, top = [], bot = [], n = 9;
      for(i = 0; i <= n; i++){ var u = i / n - 0.5, cx = u * len, cy = bend * (1 - 4 * u * u), w = wd * (0.8 + r() * 0.4) / 2; top.push([cx, cy - w]); bot.push([cx, cy + w]); }
      var pts = top.concat(bot.reverse()).map(function(q){ return [100 + q[0] * Math.cos(ang) - q[1] * Math.sin(ang), 70 + q[0] * Math.sin(ang) + q[1] * Math.cos(ang)]; });
      o.pieces.push(pts); var cu = r.pick([-0.3, -0.15, 0.1]), ccx = cu * len, ccy = bend * (1 - 4 * cu * cu); o.cap = [100 + ccx * Math.cos(ang) - ccy * Math.sin(ang), 70 + ccx * Math.sin(ang) + ccy * Math.cos(ang)];
    }
    else if(kind === 'prorupted'){
      // one outline: the body's edge all the way round, then the arm out to its tip and back
      var bx = 72, by = 70, BR = 40 + r() * 6, aa = (r() * 2 - 1) * 0.5, al = 62 + r() * 22, aw = 9 + r() * 5, dd = Math.asin(aw / 2 / BR), nb = 12, pp = [], jit = [];
      for(i = 0; i < nb; i++) jit.push(1 + (r() * 2 - 1) * 0.07);
      for(i = 0; i <= nb; i++){ var tt = aa + dd + (2 * Math.PI - 2 * dd) * i / nb, kk = (i === 0 || i === nb) ? 1 : jit[i]; pp.push([bx + BR * kk * Math.cos(tt), by + BR * kk * Math.sin(tt)]); }
      var ca = Math.cos(aa), sa = Math.sin(aa), Lc = function(x, y){ return [bx + x * ca - y * sa, by + x * sa + y * ca]; }, b0 = BR * Math.cos(dd);
      pp.push(Lc(b0 + al * 0.5, -aw / 2 * 0.9), Lc(b0 + al, -aw / 2 * 0.8), Lc(b0 + al + 3, 0), Lc(b0 + al, aw / 2 * 0.8), Lc(b0 + al * 0.5, aw / 2 * 0.9));
      o.pieces.push(pp); o.cap = [bx - 6 + r.int(-5, 5), by + r.int(-6, 6)];
    }
    else if(kind === 'perforated'){
      var PR = 52 + r() * 6; o.pieces.push(blob(r, 100, 70, PR, PR * (0.88 + r() * 0.12), 12, 0.08, r() * Math.PI));
      var ia = r() * Math.PI * 2, id = r() * 14; o.inner = blob(r, 100 + Math.cos(ia) * id, 70 + Math.sin(ia) * id, 13 + r() * 5, 11 + r() * 4, 8, 0.12, r() * Math.PI);
      o.cap = [100 - Math.cos(ia) * 30, 70 - Math.sin(ia) * 26];
    }
    else {
      var nI = r.int(3, 6), spots = [], tries = 0;
      while(spots.length < nI && tries < 400){ tries++; var c = [24 + r() * 152, 22 + r() * 96], rr = 11 + r() * 13; if(spots.every(function(s){ return Math.hypot(s[0] - c[0], s[1] - c[1]) > s[2] + rr + 12; })) spots.push([c[0], c[1], rr]); }
      if(spots.length < 3) spots = [[45, 50, 20], [110, 85, 22], [165, 40, 15]];
      spots.forEach(function(s){ o.pieces.push(blob(r, s[0], s[1], s[2], s[2] * (0.7 + r() * 0.3), 8, 0.14, r() * Math.PI)); });
      var big = spots.slice().sort(function(a, b){ return b[2] - a[2]; })[0]; o.cap = [big[0], big[1]];
    }
    // turn and flip, then fit the whole state into the box
    var rot = r.int(0, 11) * 30 * Math.PI / 180, flip = r() < 0.5, all = o.pieces.concat(o.inner ? [o.inner] : [], [[o.cap]]);
    var T = function(q){ var x = (q[0] - 100) * (flip ? -1 : 1), y = q[1] - 70; return [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]; };
    all = all.map(function(poly){ return poly.map(T); });
    var xs = [], ys = []; all.forEach(function(poly){ poly.forEach(function(q){ xs.push(q[0]); ys.push(q[1]); }); });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), k = Math.min(184 / (x1 - x0), 124 / (y1 - y0));
    var F = function(q){ return rd([8 + (q[0] - x0) * k + (184 - (x1 - x0) * k) / 2, 8 + (q[1] - y0) * k + (124 - (y1 - y0) * k) / 2]); };
    var j = 0; o.pieces = all.slice(j, j += o.pieces.length).map(function(p){ return p.map(F); });
    if(o.inner) o.inner = all[j++].map(F);
    o.cap = F(all[j][0]);
    return o;
  }
  /* ---- measuring an outline (the validator does the same with its own code) */
  function area(p){ var a = 0; for(var i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(a) / 2; }

  /* -------------------------------------------------------------- forces */
  var PROV = [
    { id: 'north', name: 'the Northern Hills' }, { id: 'northeast', name: 'the Lake District' }, { id: 'east', name: 'the Eastern Plains' },
    { id: 'west', name: 'the Western Uplands' }, { id: 'central', name: 'the Central Valley' }, { id: 'south', name: 'the Southern Forest' }, { id: 'coast', name: 'the South Coast' }
  ];
  var FACTORS = {
    physical: { name: 'Physical geography', def: 'Mountains, seas or distance cut a region off from the rest of the state.' },
    separatism: { name: 'Ethnic separatism', def: 'An ethnic group wants its own state or self-rule for its region.' },
    terrorism: { name: 'Terrorism', def: 'A group uses violence against people to force political change.' },
    economic: { name: 'Economic and social problems', def: 'Unequal wealth, jobs or services make one region feel left behind.' },
    irredentism: { name: 'Irredentism', def: 'A state claims land in another state because people there share its culture.' }
  };
  var FIDS = Object.keys(FACTORS);
  var OUTCOMES = {
    transport: { name: 'Better transportation and communication', def: 'Roads, rail and networks that reach every region tie a state together.' },
    cohesion: { name: 'Stronger cultural cohesion', def: 'Shared symbols, stories and events make people feel part of one nation.' },
    equality: { name: 'Greater equality between regions', def: 'Spreading jobs, money and services evenly keeps regions from feeling left out.' },
    ethnonation: { name: 'Ethnonationalism', def: 'A strong sense of national identity tied to a shared ethnicity, such as one language and heritage.' }
  };
  var OIDS = Object.keys(OUTCOMES);
  var CP = { // centripetal templates: {p} a province, {y} a year
    transport: ['In {y}, Country A opened a rail line that links {p} to the capital, with trains every hour.', 'By {y}, a national phone and internet network reached every village in {p}.', 'In {y}, a new bridge and highway joined {p} to the rest of Country A for the first time.', 'Since {y}, a national bus company has run daily routes from {p} to every other province.'],
    cohesion: ['Since {y}, every school in Country A, including those in {p}, has taught the same national history, and a holiday honors the country\'s founding.', 'In {y}, Country A\'s national football team, with players from {p} and every other province, reached a world final; crowds celebrated in every region.', 'Since {y}, a national festival has toured every province, {p} included, with music and food from all of Country A\'s regions.', 'In {y}, Country A chose a new flag and anthem with ideas sent in from every province, {p} included.'],
    equality: ['Since {y}, taxes from the rich Capital Region have paid for clinics and schools in {p}, one of the poorest provinces.', 'Since {y}, pensions and health care in {p} have been the same as in the capital.', 'In {y}, Country A began paying teachers in {p} the same as teachers in the capital, so schools there could fill their posts.', 'Since {y}, Country A has spent the same amount per person on schools and clinics in {p} as in the Capital Region.'],
    ethnonation: ['Almost everyone in Country A speaks Ardic and shares one heritage. Since {y}, the government has stressed that shared heritage in speeches, holidays and schools.', 'Most people in Country A see themselves as one Ardic nation with one language and history; in {y}, a national museum of that heritage opened in the capital.', 'Since {y}, Country A has celebrated an Ardic Heritage Day, and most people, from {p} to the capital, say a shared Ardic identity unites them.']
  };
  var CF = {
    physical: { prov: ['west', 'north', 'coast', 'south'], t: ['Mountains cut {p} off from the capital for five months a year, and people there say the government forgets them.', 'A wide, stormy lake lies between {p} and the capital; the only ferry often stops in winter, and people there feel cut off.', 'Dense forest and no paved road separate {p} from the capital; a trip takes three days, and few officials ever come.', 'A high range of hills walls {p} off from the rest of Country A; in {y}, its leaders said the capital had never felt so far away.'] },
    separatism: { prov: ['east', 'northeast', 'south', 'coast'], t: ['Most people in {p} speak Bessan, not the national language. A Bessan movement has asked for its own state since {y}.', 'In {y}, a party in {p} won the regional election promising a vote on leaving Country A to form a Bessan state.', 'Since {y}, a Bessan-speaking group in {p} has asked to rule its own region, with its own laws and police.', 'Many people in {p} see themselves as Bessan, not as citizens of Country A; in {y}, thousands marched for independence.'] },
    terrorism: { prov: ['east', 'south', 'coast', 'west', 'north'], t: ['Since {y}, an armed group has bombed rail lines in {p} to try to force the government out of the province.', 'In {y}, an armed group attacked a market in {p}, saying it would keep attacking until the province broke away.', 'An armed group in {p} has attacked police stations since {y}, demanding that the province leave Country A.'] },
    economic: { prov: ['south', 'west', 'north', 'coast', 'east', 'central'], t: ['Almost every new factory and road in Country A is in the Capital Region; incomes in {p} have fallen every year since {y}.', 'Since {y}, half the young people of {p} have left to find work in the capital, and its schools and clinics have closed.', 'In {y}, a report found that people in {p} earn a third of what people in the capital earn and wait twice as long for a doctor.', 'Since {y}, the mines of {p} have closed one by one, and people there say the capital spends nothing to replace the jobs.'] },
    irredentism: { prov: ['northeast', 'east', 'south', 'north'], t: ['Since {y}, Country B has claimed {p} of Country A, because most people there speak Country B\'s language.', 'In {y}, Country B\'s leaders said {p} should be part of Country B, since its people share Country B\'s language and history.', 'Country B\'s maps have shown {p} as part of Country B since {y}, because many people there share Country B\'s culture.'] }
  };
  function genForces(r, ctx){
    var cp = r() < 0.45, y = r.int(196, 202) * 10 + r.int(0, 9), steps, text, key;
    if(y > 2025) y = 2025;
    if(cp){
      key = r.pick(OIDS); var p = r.pick(PROV.filter(function(x){ return x.id !== 'central' || key !== 'equality'; }));
      text = fill(r.pick(CP[key]), { p: p.name, y: y });
    } else {
      key = r.pick(FIDS); var pc = r.pick(CF[key].prov), pn = PROV.filter(function(x){ return x.id === pc; })[0].name;
      text = fill(r.pick(CF[key].t), { p: pn, y: y });
    }
    text = cap(text);
    var s1 = choice('force', 'Is this a centripetal or a centrifugal force for Country A?', [
      opt('Centripetal: it pulls the state together', cp, cp ? 'A centripetal force unifies the people of a state.' : 'A centripetal force unites people. This one divides a region from the rest of the state.'),
      opt('Centrifugal: it pulls the state apart', !cp, !cp ? 'A centrifugal force divides a state.' : 'A centrifugal force divides people. This one gives every region something in common.')
    ], '1.D', 'apply');
    if(cp){
      // cohesion and ethnonationalism are never offered together (a shared heritage day could read as either);
      // a consequence of centrifugal forces fills the place
      var NEAR = { cohesion: 'ethnonation', ethnonation: 'cohesion' }, oo = OIDS.filter(function(o){ return o !== NEAR[key]; });
      if(oo.indexOf('cohesion') >= 0 && oo.indexOf('ethnonation') >= 0) oo.splice(oo.indexOf(r() < 0.5 ? 'cohesion' : 'ethnonation'), 1);
      var CFO = r.pick([{ t: 'Uneven development', why: 'Uneven development, with some regions far richer than others, is a consequence of centrifugal forces, the opposite of this scene.' }, { t: 'A failed state', why: 'A failed state, whose government loses control of its land, is a consequence of centrifugal forces, the opposite of this scene.' }]);
      var oopts = oo.slice(0, 4).map(function(o){ return opt(OUTCOMES[o].name, o === key, OUTCOMES[o].def + (o === key ? '' : ' That is not what the scene shows.')); });
      if(oopts.length < 4) oopts.push(opt(CFO.t, false, CFO.why));
      steps = [s1, choice('outcome', 'Which consequence of a centripetal force does the scene show?', shuffled(r, oopts), '2.C', 'analyze')];
    } else {
      var picks = [key].concat(shuffled(r, FIDS.filter(function(x){ return x !== key; })).slice(0, 3));
      steps = [s1, choice('factor', 'Which devolution factor does the scene show?', picks.map(function(x){
        return opt(FACTORS[x].name, x === key, FACTORS[x].def + (x === key ? '' : ' That is not what the scene describes.'));
      }), '1.D', 'apply')];
    }
    return {
      type: 'forces', ctx: ctx.id, topic: ctx.topic, given: { force: cp ? 'centripetal' : 'centrifugal', key: key, scene: text },
      text: '<p>Invented case. ' + text + '</p>',
      steps: steps,
      solution: [cp ? 'Centripetal: it unifies the state.' : 'Centrifugal: it divides the state.', cp ? OUTCOMES[key].name + '. ' + OUTCOMES[key].def : FACTORS[key].name + '. ' + FACTORS[key].def + ' Devolution moves power from the central government to regions, and centrifugal forces like this one can push for it.'],
      figure: { kind: 'forces', force: cp ? 'centripetal' : 'centrifugal' }
    };
  }

  /* ----------------------------------------------------------- disputes */
  var DISPUTES = {
    definitional: { name: 'Definitional', def: 'A definitional dispute is over the words of the border treaty: the two sides read them differently.' },
    locational: { name: 'Locational', def: 'A locational dispute is over where the line actually lies on the ground, often after a river moves or maps disagree.' },
    operational: { name: 'Operational', def: 'An operational dispute is over how the border is run: crossings, trade, migration or patrols.' },
    allocational: { name: 'Allocational', def: 'An allocational dispute is over a resource that lies across the border, such as oil, water or fish.' }
  };
  var DIDS = Object.keys(DISPUTES);
  // {r} river, {h} hills, {y} year, {i} island, {t} town, {n} a number. Each: the text, the neutral sentence, then two
  // near misses that restate the same facts (place, year, what each side says) in other words and then lean one way
  // (Country A's side, then Country B's), so word overlap with the case does not single out the neutral one.
  var DT = {
    definitional: [
      ['The {y} treaty between Country A and Country B says the border follows "the main channel" of the {r}. The river splits around {i} Island, and each country says a different channel is the main one.', 'Each country reads "the main channel" in the {y} treaty to mean a different channel, so both claim {i} Island.',
        'Under the {y} treaty both countries claim {i} Island, each reading "the main channel" its own way, but Country A\'s channel is plainly the main one.', 'Both countries claim {i} Island because each reads "the main channel" in the {y} treaty differently, and Country B\'s reading is the right one.'],
      ['The {y} treaty says the border runs along "the crest of the {h}". Where the hills have two ridges, Country A says the treaty means the northern ridge and Country B the southern one.', 'Each country reads "the crest" in the {y} treaty to mean a different ridge, so both claim the land between them.',
        'Both claim the land between the ridges, each reading "the crest" in the {y} treaty as a different ridge, but the northern ridge is plainly the one meant.', 'Each side reads "the crest" in the {y} treaty as a different ridge and claims the land between, but Country B rightly says it is the southern one.'],
      ['The {y} treaty was written in two languages. In one version the border follows "the river\'s bank"; in the other, "the river\'s middle". Each country uses the version that gives it more land.', 'The two language versions of the {y} treaty say different things, and each country follows a different one.',
        'Each country follows a different language version of the {y} treaty, and the version Country A follows is the only true one.', 'The {y} treaty\'s two language versions differ and each country follows one, but Country A wrongly picks the one that gives it more land.'],
      ['The {y} treaty puts the border at "the source of the {r}". Two streams feed the river: Country A says the longer stream is the source, and Country B says the larger one is.', 'Country A and Country B read "the source of the {r}" in the {y} treaty differently: the longer stream or the larger one.',
        'Each country reads "the source of the {r}" in the {y} treaty differently, the longer stream or the larger one, and the longer stream is plainly right.', 'Country A says the longer stream and Country B the larger one is "the source of the {r}" in the {y} treaty, and Country B is right.'],
      ['A treaty of {y} gives Country A "the islands near its coast". Country A says {i} Island, {n} km offshore, is near its coast; Country B says it is too far out to count.', 'The two countries disagree whether {i} Island, {n} km offshore, counts as "near" Country A\'s coast under the {y} treaty.',
        'Whether {i} Island, {n} km offshore, is "near" Country A\'s coast under the {y} treaty is disputed, but it clearly is, so it is Country A\'s.', 'The two countries dispute whether {i} Island, {n} km offshore, is "near" Country A\'s coast under the {y} treaty, and it is plainly too far out.'],
      ['The {y} treaty says the border follows "the old trade road" across the {h}. Two old roads cross the hills, and each country says the treaty meant the road that gives it the valley between them.', 'Each country says "the old trade road" in the {y} treaty means a different road, so both claim the valley between them.',
        'Each country says "the old trade road" in the {y} treaty means a different road and claims the valley, but Country A\'s road is obviously the one meant.', 'Both claim the valley, each saying "the old trade road" in the {y} treaty is a different road, but Country A is wrongly stretching the words.'],
      ['The {y} treaty splits the lake between Country A and Country B "equally". Country A says this means equal areas of water; Country B says it means equal lengths of shore.', 'Country A reads "equally" in the {y} treaty as equal areas of water, and Country B as equal lengths of shore.',
        'Country A reads "equally" in the {y} treaty as equal water and Country B as equal shore, and equal water is the only fair reading.', 'Under the {y} treaty Country A wants equal areas of water and Country B equal lengths of shore, and Country B\'s split by shore is the fair one.'],
      ['The {y} treaty draws the border "along the foot of the {h}". Country A says the foot is where the slope begins; Country B says it is the edge of the old flood plain, {n} km farther out.', 'The two countries read "the foot of the {h}" in the {y} treaty differently, and their lines lie about {n} km apart.',
        'The two countries read "the foot of the {h}" in the {y} treaty differently, about {n} km apart, and Country A\'s line where the slope begins is right.', 'The countries\' readings of "the foot of the {h}" in the {y} treaty lie about {n} km apart, and Country B\'s flood plain line is the one truly meant.'],
      ['The {y} treaty gives the town of {t} to "the country its people choose". A vote was held, but Country A says only adults born in {t} could vote, and Country B says every adult living there could.', 'The two countries disagree over who counts as "its people" in the {y} treaty, so each claims {t}.',
        'Each country claims {t}, disagreeing over who counts as "its people" in the {y} treaty, but only people born in {t} rightly count.', 'The countries disagree over who counts as "its people" of {t} in the {y} treaty, and Country A should accept the vote of everyone living there.'],
      ['The {y} treaty says the border follows "the watershed" of the {h}. Country A says this means the line where rain runs off one way or the other; Country B says it means the line of the highest peaks, about {n} km away.', 'Country A reads "the watershed" in the {y} treaty as the line where rain divides, and Country B as the line of the highest peaks, about {n} km away.',
        'Country A reads "the watershed" in the {y} treaty as the rain divide and Country B as the highest peaks, about {n} km away, and the rain divide is plainly right.', 'Country B reads "the watershed" in the {y} treaty as the line of the highest peaks, about {n} km from Country A\'s rain divide, and Country B is right.']
    ],
    locational: [
      ['After a flood in {y}, the {r} moved south, so the town of {t} now lies north of the river. Country A says the border moved with the river; Country B says it stayed on the old riverbed.', 'Both countries claim the land around {t}: Country A says the line moved with the {r} in {y}, and Country B says it did not.',
        'Country A says the line moved with the {r} in {y} and Country B says it did not, so both claim {t}, and Country A is right.', 'Both claim the land around {t} since the {r} moved in {y}, but the line rightly stayed on the old riverbed, as Country B says.'],
      ['Old maps from {y} put the border on the east side of a valley; a newer survey puts it on the west side. Both countries claim the strip of about {n} square km between the two lines.', 'Both countries claim a strip of about {n} square km, because the {y} maps and the newer survey put the line in different places.',
        'The {y} maps and the newer survey put the line in different places, so both claim the strip of about {n} square km, and the newer survey is plainly right.', 'Both countries claim about {n} square km between the {y} maps and the newer survey, and the {y} maps are the true record, so Country B should keep it.'],
      ['The border markers set in {y} have been lost in the {h}. Country A and Country B each say the line runs where their own maps show it, about {n} km apart.', 'The {y} markers are lost, and the two countries\' maps put the line about {n} km apart; both claim the land between.',
        'With the {y} markers lost, the countries\' maps put the line about {n} km apart and both claim the land, but Country A\'s maps are the right ones.', 'Both claim the land between maps about {n} km apart since the {y} markers were lost, and Country B\'s maps are plainly the accurate ones.'],
      ['In {y}, an earthquake shifted the course of the {r}, which forms the border. Country A says the border follows the river\'s new course; Country B says it stays where the river ran before.', 'Since the earthquake of {y}, Country A has said the border follows the {r}\'s new course, and Country B that it stays on the old one.',
        'Country A says the border follows the {r}\'s new course since the earthquake of {y}, Country B says the old one, and the new course is rightly the border.', 'Since the earthquake of {y} the two countries have placed the border on the {r}\'s new or old course, and Country A is wrongly using it to take land.'],
      ['A border pillar set in {y} on the crest of the {h} was moved during a road project. Country A says it was moved {n} m into its land; Country B says it stands where it always stood.', 'The two countries disagree whether the pillar set in {y} on the {h} was moved, and so where the line lies there.',
        'Whether the pillar set in {y} on the {h} was moved, and so where the line lies, is disputed, but Country B clearly moved it {n} m into Country A.', 'The two countries dispute whether the pillar set in {y} on the {h} was moved, and it plainly stands where it always stood, as Country B says.'],
      ['The {y} treaty map draws the border through the village of {t}, but no one ever marked the line on the ground. Today Country A and Country B each say the line passes on the other side of the village.', 'Both countries claim {t}, because the line on the {y} map was never marked on the ground and each places it differently.',
        'The line on the {y} map was never marked on the ground, so both claim {t}, but the village is plainly on Country A\'s side.', 'Both countries claim {t}, each placing the unmarked line of the {y} map differently, and Country A has placed it wrongly.'],
      ['Silt has built a new sandbank of about {n} square km where the {r} meets the sea. Country A and Country B each say the border runs on the other side of it, since the treaty of {y} drew the line before the sandbank formed.', 'Both countries claim the new sandbank at the mouth of the {r}, because the line of {y} was drawn before it formed.',
        'Both claim the new sandbank at the mouth of the {r}, drawn after the line of {y}, but it is clearly on Country A\'s side.', 'The line of {y} came before the new sandbank at the mouth of the {r} and both claim it, but Country A has no fair claim to it.'],
      ['By {y}, a glacier that marked the border high in the {h} had melted back. Country A and Country B now each say the line follows a different ridge of bare rock.', 'Since the glacier melted back by {y}, the two countries have placed the border on different ridges of the {h}.',
        'The two countries have placed the border on different ridges of the {h} since the glacier melted back by {y}, and Country A\'s ridge is obviously right.', 'Since the glacier melted back by {y}, both countries have named different ridges of the {h} as the border, and Country A is wrongly moving the line.'],
      ['Two surveys of the {h}, one by each country in {y}, put the border about {n} km apart, because they started from different points.', 'The two countries\' surveys of {y} started from different points and put the line about {n} km apart, and both claim the land between.',
        'The two countries\' surveys of {y} put the line about {n} km apart and both claim the land, but Country A\'s survey started from the right point.', 'Both claim the land between the two surveys of {y}, about {n} km apart, and Country B\'s survey is the accurate one, so Country A should give way.'],
      ['Fences that farmers built in {y} have served as the border near {t} for decades, but an old map puts the line {n} km to the east. Country A follows the fences; Country B follows the map.', 'Near {t}, Country A treats the farmers\' fences of {y} as the line, and Country B the old map, {n} km to the east.',
        'Near {t}, Country A follows the farmers\' fences of {y} and Country B the old map, {n} km east, and decades of use rightly make the fences the border.', 'Country B follows the old map, {n} km east of the farmers\' fences of {y} near {t}, and the map is plainly the legal line.']
    ],
    operational: [
      ['Country A wants more crossing points on its border with Country B so farmers can sell in Country B\'s markets. Since {y}, Country B has refused, saying more crossings would let smuggling grow.', 'Since {y}, Country A has asked for more crossing points and Country B has refused, citing smuggling.',
        'Country A has asked for more crossing points since {y} and Country B has refused, citing smuggling, but that is plainly a weak excuse.', 'Since {y}, Country B has refused the extra crossing points Country A asks for, citing smuggling, and it is wise to refuse.'],
      ['Since {y}, thousands of people have crossed from Country A to work in Country B each day. Country B wants a new permit for every worker; Country A says the old agreement allows free crossing.', 'Since {y}, workers have crossed daily: Country B wants permits for them, and Country A cites the old agreement.',
        'Workers have crossed daily since {y}; Country A cites the old agreement and Country B wants permits, but Country B is plainly breaking the agreement.', 'Country B wants permits for the workers who have crossed daily since {y}, Country A cites the old agreement, and Country B is right.'],
      ['A bridge joins Country A and Country B across the {r}. Since {y}, each has said it should run the checkpoint on the bridge, and trucks wait for hours.', 'Since {y}, both countries have said they should run the checkpoint on the {r} bridge.',
        'Both countries have said since {y} that they should run the checkpoint on the {r} bridge, and the checkpoint is rightly Country A\'s to run.', 'Since {y}, each country has claimed the checkpoint on the {r} bridge, and Country A should let Country B run it.'],
      ['Since {y}, Country A has patrolled the border with armed guards. Country B says the patrols come too close to its villages; Country A says they keep to its side.', 'Since {y}, Country B has said Country A\'s border patrols come too close to its villages, and Country A says they keep to its side.',
        'Country B has said since {y} that Country A\'s patrols come too close to its villages, but the patrols rightly keep to Country A\'s side.', 'Since {y}, Country A\'s armed patrols have come close to Country B\'s villages, Country A says they keep to its side, but they plainly do not.'],
      ['Herders from Country B have crossed into Country A each winter for centuries. Since {y}, Country A has asked them for passports, and Country B says the old custom lets them cross freely.', 'Since {y}, Country A has asked Country B\'s herders for passports, and Country B says the old custom lets them cross freely.',
        'Country B says the old custom lets its herders cross freely, but since {y} Country A has had every right to ask them for passports.', 'Since {y}, Country A has asked Country B\'s herders for passports, though the old custom they are owed lets them cross freely.'],
      ['A railway runs from Country A into Country B. Since {y}, Country B has wanted all goods checked at the border, while Country A wants them checked at the end of the line to save time.', 'Since {y}, Country B has wanted goods on the railway checked at the border, and Country A at the end of the line.',
        'Country B has wanted railway goods checked at the border since {y}, Country A at the end of the line, and Country B\'s checks slow trains for no good reason.', 'Since {y}, Country A has wanted railway goods checked at the end of the line instead of at Country B\'s border, and Country B is right to insist.'],
      ['Since {y}, Country A has closed its border crossings every night, and traders in Country B say they lose a day\'s sales each week. Country A says night crossings cannot be checked safely.', 'Since {y}, Country A has closed its crossings at night, citing safety, and Country B\'s traders say they lose sales.',
        'Country B\'s traders say they lose sales because Country A has closed its crossings at night since {y}, but Country A is right about safety.', 'Since {y}, Country A has closed its crossings at night, citing safety, and Country B\'s traders are plainly losing sales on purpose.'],
      ['Students from the town of {t} in Country A have gone to school across the border in Country B for years. In {y}, Country B began charging them fees; Country A says the old school agreement makes school free.', 'Since {y}, Country B has charged fees to students from {t}, and Country A says the old school agreement makes school free for them.',
        'Country A says the old school agreement makes school free for students from {t}, and Country B has wrongly charged them fees since {y}.', 'Since {y}, Country B has charged fees to the students from {t}, Country A cites the old school agreement, and Country B has every right to.'],
      ['Since {y}, Country B has built a fence along its border with Country A. Country A says the fence cuts farmers off from their fields across the line; Country B says it stops unlawful crossing.', 'Since {y}, Country B has built a border fence it says stops unlawful crossing, and Country A says it cuts farmers off from their fields.',
        'Country A says Country B\'s border fence, built since {y}, cuts farmers off from their fields; Country B says it stops unlawful crossing, but it serves no good reason.', 'Since {y}, Country B\'s fence has cut farmers off, Country A says, but it rightly stops unlawful crossing, as Country B says.'],
      ['Fishing boats from both countries use the {r} where it forms the border. Since {y}, each country has said its own police should inspect boats on the whole river.', 'Since {y}, both countries have said their own police should inspect boats on the whole of the {r}.',
        'Each country has said since {y} that its own police should inspect boats on the whole of the {r}, and Country A\'s police are rightly the ones.', 'Since {y}, both countries have claimed to inspect boats on the whole of the {r}, and Country B should be the one to do it.']
    ],
    allocational: [
      ['An oil field lies under the border between Country A and Country B. Since {y}, Country B has pumped oil from wells near the line, and Country A says oil from its side is being drained away.', 'Since {y}, Country A has said Country B\'s wells near the line drain oil from its side of a shared field; Country B says it pumps only its own oil.',
        'Country B says it pumps only its own oil, but its wells near the line have plainly drained oil from Country A\'s side of the shared field since {y}.', 'Country A has said since {y} that Country B\'s wells near the line drain its side of the shared field, but Country B rightly pumps only its own oil.'],
      ['The {r} flows from Country B into Country A. In {y}, Country B built a dam upstream, and Country A says the river now carries too little water for its farms.', 'Since Country B\'s dam on the {r} opened in {y}, the two countries have disagreed over how much water should flow on to Country A.',
        'The two countries have disagreed since Country B\'s dam on the {r} opened in {y}, and it plainly keeps back water Country A\'s farms are owed.', 'Since Country B\'s dam on the {r} opened in {y}, the countries have disagreed over the water flowing on, and Country B may rightly use it as it likes.'],
      ['A gas field was found in {y} under a lake that Country A and Country B share. Both want to drill, and they cannot agree how to split the gas.', 'Since {y}, the two countries have not agreed how to split the gas under the lake they share.',
        'The two countries have not agreed since {y} how to split the gas under the lake they share, and Country A should fairly get most of it.', 'Since {y}, the countries sharing the lake have not agreed how to split its gas, because Country A has blocked a fair split.'],
      ['Fish that hatch in Country A\'s rivers swim out to feed in waters off Country B. Since {y}, Country B\'s fleets have caught more of them each year, and Country A says too few now return to spawn.', 'Since {y}, Country A has said Country B\'s fleets catch too many of the fish that hatch in its rivers; the two have not agreed on limits.',
        'Country A has said since {y} that Country B\'s fleets catch too many of the fish hatched in its rivers, and those fleets are plainly overfishing them.', 'Since {y}, Country B\'s fleets have caught fish that hatch in Country A\'s rivers, Country A objects, and Country B has every right to them.'],
      ['A layer of groundwater lies under the border. Since {y}, Country A has drilled wells that lower the water table, and Country B says its own wells are drying up.', 'Since {y}, Country B has said Country A\'s wells are lowering the shared groundwater and drying up its own wells.',
        'Country B has said since {y} that Country A\'s wells lower the shared groundwater and dry up its own, but Country A rightly drills only its own water.', 'Since {y}, Country A\'s wells have lowered the shared groundwater and dried up Country B\'s wells, plainly taking water owed to Country B.'],
      ['A copper deposit found in {y} runs under the {h}, across the border. Both countries want to mine it, and they cannot agree how to share the profits.', 'Since {y}, the two countries have not agreed how to share the profits from the copper under the {h}.',
        'The two countries have not agreed since {y} how to share the copper under the {h}, but Country A found it and should fairly keep most of it.', 'Since {y}, the countries have not agreed how to share the profits from the copper under the {h}, because Country A wants more than its fair share.'],
      ['The {r} flows along the border. Since {y}, Country A has pumped water from it to irrigate new farms, and Country B says the river now runs too low for its boats in summer.', 'Since {y}, Country B has said Country A\'s pumping for new farms leaves the {r} too low for boats in summer.',
        'Country B has said since {y} that Country A\'s pumping for new farms leaves the {r} too low for boats, but Country A rightly takes only its fair share.', 'Since {y}, Country A\'s pumping for new farms has left the {r} too low for Country B\'s boats in summer, taking water they are owed.'],
      ['The border crosses a bay where both countries fish. Since {y}, Country A and Country B have each sold fishing licences for the whole bay, and they disagree over how many boats each may send.', 'Since {y}, the two countries have disagreed over how many fishing boats each may send into the bay the border crosses.',
        'The two countries have disagreed since {y} over how many boats each may send into the bay the border crosses, and Country B plainly sends too many.', 'Since {y}, the two countries have disputed how many fishing boats may enter the bay the border crosses, and Country B should send as many as it likes.'],
      ['Melting snow on the {h} feeds a stream that both countries use. In {y}, Country A built a reservoir near the source, and Country B says the stream now dries up each August.', 'Since Country A built a reservoir near the source in {y}, Country B has said the stream dries up each August.',
        'Country B has said the stream dries up each August since Country A built its reservoir near the source in {y}, but the reservoir rightly keeps only what is owed.', 'Since Country A built a reservoir near the source in {y}, the stream both use has dried up each August, and Country A is plainly to blame.'],
      ['Herders from both countries have shared the grazing land on the {h} for generations. Since {y}, Country A has fenced part of it for its own herds, and Country B says its herders have lost pasture.', 'Since {y}, Country A has fenced part of the shared grazing land on the {h}, and Country B says its herders have lost pasture.',
        'Country A has fenced part of the shared grazing land on the {h} since {y}, and Country B\'s herders say they lost pasture, but the land is rightly Country A\'s.', 'Since {y}, Country A has fenced part of the shared grazing land on the {h}, plainly taking pasture Country B\'s herders are owed.']
    ]
  };
  // Real cases (dated, neutral, keyed only to the dispute type; docs/aphug-needs-author.md hug-lean3-v2). Their near
  // misses either misstate the case while naming the countries (mis), or give a verdict naming no country (near), so no
  // real country is shown a verdict and the key is not the only option that names a country.
  var DREAL = [
    { type: 'locational', text: 'Floods in the 1860s moved the Rio Grande south near El Paso, Texas, so a strip of land called El Chamizal ended up north of the river. The United States and Mexico disagreed over where the border lay there until a treaty in 1963.',
      neutral: 'The United States and Mexico disagreed over whether the border moved with the Rio Grande at El Chamizal, until the 1963 treaty settled it.',
      mis: ['The United States and Mexico agreed in the 1860s that the border moved with the Rio Grande at El Chamizal, so no treaty was needed.', 'The United States and Mexico never disagreed over El Chamizal; the 1963 treaty only renamed the strip.'],
      near: ['From the 1860s, one side was plainly right about El Chamizal, as the 1963 treaty finally showed.', 'One side took El Chamizal unfairly after the 1860s floods and kept it until 1963.'] },
    { type: 'allocational', text: 'Ethiopia began building a large dam on the Blue Nile in 2011. Egypt and Sudan, downstream, negotiated with Ethiopia on and off over how the dam is filled and run, and how much water flows on. Talks broke down in late 2023 with no agreement, and Ethiopia inaugurated the dam in 2025.',
      neutral: 'Ethiopia, Egypt and Sudan negotiated on and off from 2011 over how the Blue Nile dam is filled and run, without reaching an agreement.',
      mis: ['Ethiopia, Egypt and Sudan agreed in 2011 on how the Blue Nile dam would be filled and run, so there was nothing to negotiate.', 'Egypt and Sudan, upstream of the dam, negotiated with Ethiopia from 2011 over how much water reaches them.'],
      near: ['Since 2011, one side has had the only fair claim to the Blue Nile\'s water, whatever the others say.', 'The dam opened in 2025 settled the Blue Nile question in favor of one side.'] }
  ];
  var ISLANDS = ['Kessa', 'Moran', 'Pell', 'Tovin', 'Usk'], TOWNS_B = ['Halden', 'Rocca', 'Mirow', 'Fenna', 'Galt'];
  function genDispute(r, ctx){
    var real = r() < 0.08 ? r.pick(DREAL) : null, type, text, neutral, near;
    if(real){ type = real.type; text = real.text; neutral = real.neutral; near = real.mis.concat([r.pick(real.near)]); }
    else {
      type = r.pick(DIDS); var tp = r.pick(DT[type]), o = { r: r.pick(RIVERS) + ' River', h: r.pick(RIDGES), y: r.int(188, 201) * 10 + r.int(0, 9), i: r.pick(ISLANDS), t: r.pick(TOWNS_B), n: r.int(2, 9) * 5 };
      text = 'Invented case. ' + fill(tp[0], o); neutral = fill(tp[1], o);
      // two near misses: the case's two leaning sentences, each with its date and words (one leans to each side)
      near = [fill(tp[2], o), fill(tp[3], o)];
    }
    var s1 = choice('dispute', 'What type of boundary dispute is this?', DIDS.map(function(k){
      return opt(DISPUTES[k].name, k === type, DISPUTES[k].def + (k === type ? '' : ' That is not what this one is about.'));
    }), '1.D', 'apply');
    // real countries are never shown a verdict, not even as a wrong option
    var SIDE = 'That takes one side. A neutral sentence says what each side claims, with the date, and gives no verdict.', NONE = 'The case says the two sides disagree.';
    var NEAR = 'Close, but it leans one way: it gives a verdict instead of saying what each side claims.';
    var pool = real ? [
      { t: 'One side is plainly right, so the other should give way', why: SIDE },
      { t: 'One side has the stronger case by far, and the other side should simply drop its claim and accept the result', why: SIDE },
      { t: 'The two sides never made any claims, so there was never anything to settle', why: 'The case says the two sides disagreed and negotiated.' },
      { t: 'Everyone agreed from the start, and no talks were needed', why: NONE },
      { t: 'One side has always had the only fair claim, so the other should stop arguing and accept whatever the first side decides, whatever any treaty or talks may say', why: SIDE }
    ] : [
      { t: 'Country A is right, so Country B should give way', why: SIDE },
      { t: 'Country B broke the law, and Country A must win the dispute in the end, whatever Country B says about it', why: SIDE },
      { t: 'Everyone agrees here, so nothing is in dispute', why: NONE },
      { t: 'The two countries settled this long ago, and neither has raised it since then', why: NONE },
      { t: 'Country A has the only fair claim here, because its maps and its people were there first, so Country B should stop arguing and accept whatever Country A decides about it', why: SIDE },
      { t: 'Both countries signed papers long ago that settled every question between them, so there has been nothing left to argue about between Country A and Country B for many years now', why: NONE }
    ];
    var nearO = near.map(function(t){ return { t: t, why: real && real.mis.indexOf(t) >= 0 ? 'The case says otherwise: it misstates what happened, though it names no side as right.' : NEAR }; });
    var w = real ? nearO : nearO.concat(around(r, neutral, pool, 1));
    var s2 = choice('neutral', 'Which sentence describes the dispute neutrally?', [opt(neutral, true, 'It says what each side claims, with the date, and takes no side.')].concat(w.map(function(x){ return opt(x.t, false, x.why); })), '2.B', 'analyze');
    return {
      type: 'dispute', ctx: ctx.id, topic: ctx.topic, given: { type: type, real: !!real },
      text: '<p>' + text + '</p>', steps: [s1, s2],
      solution: [DISPUTES[type].name + '. ' + DISPUTES[type].def, 'Neutral: ' + neutral],
      figure: null
    };
  }

  /* --------------------------------------------------------- governance */
  var GOV = {
    sovereignty: { name: 'Sovereignty', def: 'Sovereignty is a state\'s power to govern its own territory, free of control from outside, as other states recognize.' },
    unitary: { name: 'Unitary state', def: 'In a unitary state, the national government holds almost all power; regions carry out its laws.' },
    federal: { name: 'Federal state', def: 'In a federal state, power is shared between a national government and regional governments, each with powers of its own.' },
    devolution: { name: 'Devolution', def: 'Devolution moves power from the central government to regions inside the state.' },
    supranational: { name: 'Supranationalism', def: 'Supranationalism is states joining a body above them and giving it some of their powers.' }
  };
  var GIDS = Object.keys(GOV);
  // who can hold a power in a scene; the second step asks who holds one power the scene names
  var HOLD = { national: 'National government', region: 'Regional government', union: 'A union above the states', own: 'The new state\'s own government', former: 'The state that ruled it before' };
  /* Eight scenes a term, each a different situation: { t: the scene ({y} year, {n} new state, {e} former ruler, {k} how
     many provinces or states, {p} a province), q: [question, holder] for each power the scene names }. Every term has
     scenes where the asked power sits at different levels (a unitary state's councils run what the capital lets them
     and can take back; a federal state, devolution and a union split powers), so the second step needs the scene. */
  var GT = {
    sovereignty: [
      { t: 'In {y}, the islands of {n} became independent of {e}: their own government now makes their laws, and the UN admitted them as a member.', q: [['Who makes the laws of {n} now?', 'own'], ['Before {y}, who ruled the islands of {n}?', 'former']] },
      { t: 'After a vote in {y}, the colony of {n} left {e} and became an independent country with its own government, army and seat at the UN.', q: [['Who commands the army of {n} now?', 'own'], ['Who ruled {n} before the vote of {y}?', 'former']] },
      { t: 'In {y}, {n} won independence from {e}, which had ruled it for a century; most states soon recognized its new government and borders.', q: [['Who governs {n} now?', 'own'], ['Who ruled {n} for the century before {y}?', 'former']] },
      { t: 'In {y}, {e} handed control of {n}\'s ports, customs and courts to a new government in {n}\'s own capital, and {n} joined the UN as an independent state.', q: [['Who runs the ports and customs of {n} now?', 'own'], ['Who ran the ports and customs of {n} before {y}?', 'former']] },
      { t: 'In {y}, {n} split peacefully from {e} after a vote; it now prints its own money, and other states have opened embassies in its capital.', q: [['Who decides what money {n} uses now?', 'own'], ['Before {y}, which state was {n} part of?', 'former']] },
      { t: 'Until {y}, governors sent from {e} ran {n}. That year {n} became independent, and its own elected parliament now passes its laws.', q: [['Who passes the laws of {n} now?', 'own'], ['Who ran {n} until {y}?', 'former']] },
      { t: 'In {y}, {e} withdrew its last troops from {n}, which had declared independence; {n}\'s own government now guards its borders, and its neighbors recognize them.', q: [['Who guards the borders of {n} now?', 'own'], ['Whose troops left {n} in {y}?', 'former']] },
      { t: 'In {y}, a treaty ended {e}\'s rule over {n}. Since then, {n} has signed its own trade deals and sent its own team to the Olympic Games.', q: [['Who signs trade deals for {n} now?', 'own'], ['Whose rule over {n} did the treaty of {y} end?', 'former']] }
    ],
    unitary: [
      { t: 'In Country A, the national government in the capital makes almost every law; the {k} provinces carry out its decisions and cannot pass laws of their own.', q: [['Who makes the laws in Country A?', 'national']] },
      { t: 'Country A\'s capital appoints every provincial governor, and the {k} provinces have no parliaments of their own.', q: [['Who chooses the governor of each province?', 'national']] },
      { t: 'In Country A, schools, police and roads in all {k} provinces are run by ministries in the capital.', q: [['Who runs the police in the provinces?', 'national'], ['Who runs the schools in the provinces?', 'national']] },
      { t: 'In Country A, the parliament in the capital sets one school program for all {k} provinces; provincial councils hire the teachers, but only as the national ministry directs, and it can overrule them at any time.', q: [['Who decides what is taught in every province?', 'national'], ['Who carries out the hiring of teachers, as the ministry directs?', 'region']] },
      { t: 'In {y}, Country A\'s parliament merged its provinces into {k} larger ones and redrew their borders without asking them, as the constitution allows.', q: [['Who decides where the provinces\' borders run?', 'national']] },
      { t: 'The elected councils of Country A\'s {k} provinces run parks and rubbish collection, but only as the national ministries direct, and a law passed in the capital can abolish the councils at any time.', q: [['Who does the day-to-day work of running the parks, as the ministries direct?', 'region'], ['Who can abolish the provincial councils?', 'national']] },
      { t: 'In Country A, a law passed in the capital applies the same way in all {k} provinces; provincial councils may only advise the national government.', q: [['Who has the final say on the laws in every province?', 'national']] },
      { t: 'In Country A, the councils of the {k} provinces fix local roads, but only under rules set by the national government, which can change those rules at any time.', q: [['Who sets the rules for local roads?', 'national'], ['Who carries out the repairs to local roads, under the national rules?', 'region']] }
    ],
    federal: [
      { t: 'Country A\'s constitution gives its {k} states their own parliaments, with power over schools and police, while the national government runs the army and money.', q: [['Who runs the police?', 'region'], ['Who runs the army?', 'national']] },
      { t: 'In Country A, the national government and the governments of its {k} states each make laws in their own areas, as the constitution divides them: the states over health and roads, the nation over trade and foreign affairs.', q: [['Who makes the laws on roads?', 'region'], ['Who makes the laws on foreign affairs?', 'national']] },
      { t: 'Each of Country A\'s {k} states elects its own governor and sets its own taxes, while the national government handles defense and trade.', q: [['Who sets each state\'s own taxes?', 'region'], ['Who handles defense?', 'national']] },
      { t: 'In Country A, each of the {k} states writes its own criminal laws and runs its own courts for them, while a national supreme court settles cases between states.', q: [['Who writes the criminal laws?', 'region'], ['Who settles cases between two states?', 'national']] },
      { t: 'Country A\'s {k} states run their own universities and set their own school year, while the national government prints the money and runs the post.', q: [['Who sets the school year?', 'region'], ['Who prints the money?', 'national']] },
      { t: 'Under Country A\'s constitution, neither the national government nor the {k} state governments can take away the other\'s powers: the states keep their police, the nation its army.', q: [['Who keeps the police?', 'region'], ['Who keeps the army?', 'national']] },
      { t: 'In Country A, each of the {k} states decides its own driving age and speed limits, while the national government signs treaties with other countries.', q: [['Who sets the speed limits?', 'region'], ['Who signs treaties with other countries?', 'national']] },
      { t: 'Country A\'s {k} states each have a parliament that manages their forests and water, while the national parliament manages immigration and the borders.', q: [['Who manages the forests and water?', 'region'], ['Who manages immigration?', 'national']] }
    ],
    devolution: [
      { t: 'In {y}, Country A\'s parliament gave {p} its own elected assembly, with power over schools and roads that the capital used to hold. The army stays with the capital.', q: [['After {y}, who holds power over the schools in {p}?', 'region'], ['After {y}, who holds power over the army?', 'national']] },
      { t: 'In {y}, Country A moved control of health care and transport from the capital to a new government for {p}; foreign affairs stay in the capital.', q: [['After {y}, who runs health care in {p}?', 'region'], ['After {y}, who runs foreign affairs?', 'national']] },
      { t: 'After a vote in {y}, {p} gained its own assembly and the right to set some taxes, powers that had been held in the capital; the national government still sets the main income tax.', q: [['After {y}, who sets some of the taxes in {p}?', 'region'], ['After {y}, who sets the main income tax?', 'national']] },
      { t: 'In {y}, after years of protest, Country A let {p} make its own language the official one in its schools and courts, a choice the capital used to make; the capital still runs the police.', q: [['After {y}, who decides the language of the schools in {p}?', 'region'], ['After {y}, who runs the police?', 'national']] },
      { t: 'In {y}, Country A handed {p} control over its farming and fishing rules, which ministries in the capital had set; trade deals with other countries stay with the national government.', q: [['After {y}, who sets the farming rules in {p}?', 'region'], ['After {y}, who makes trade deals with other countries?', 'national']] },
      { t: 'In {y}, Country A\'s parliament created an elected government for {p} with power over housing and planning, which the capital had held; the currency stays national.', q: [['After {y}, who holds power over housing in {p}?', 'region'], ['After {y}, who controls the currency?', 'national']] },
      { t: 'Since {y}, {p} has run its own police and prisons, powers a new law moved there from the capital, while border control stays with the national government.', q: [['Since {y}, who runs the police in {p}?', 'region'], ['Since {y}, who controls the borders?', 'national']] },
      { t: 'In {y}, Country A gave {p} its own parliament and the power to manage the oil found off its coast, which the capital used to control; defense stays with the capital.', q: [['After {y}, who manages the oil off {p}\'s coast?', 'region'], ['After {y}, who holds power over defense?', 'national']] }
    ],
    supranational: [
      { t: 'In {y}, Country A and four neighbors formed a union with a shared parliament, a shared currency and free movement of people between them; each still runs its own police.', q: [['Who controls the shared currency?', 'union'], ['Who runs the police in Country A?', 'national']] },
      { t: 'In {y}, Country A joined a union of states whose court can overrule some of Country A\'s own laws on trade; Country A still writes its own laws on schools.', q: [['Who has the final say on trade laws?', 'union'], ['Who writes Country A\'s laws on schools?', 'national']] },
      { t: 'In {y}, Country A and six other states agreed to let a shared council set their trade rules and remove tariffs between them; each still sets its own income taxes.', q: [['Who sets the trade rules?', 'union'], ['Who sets Country A\'s income taxes?', 'national']] },
      { t: 'In {y}, Country A joined a union whose shared agency sets fishing limits in all its members\' waters; Country A\'s own navy still guards its coast.', q: [['Who sets the fishing limits in Country A\'s waters?', 'union'], ['Who guards Country A\'s coast?', 'national']] },
      { t: 'Since {y}, a union of eight states, Country A among them, has set food safety rules that every member must follow; each member still runs its own hospitals.', q: [['Who sets the food safety rules?', 'union'], ['Who runs Country A\'s hospitals?', 'national']] },
      { t: 'In {y}, Country A gave up its own currency for one run by the central bank of a union of states; Country A\'s parliament still sets its own budget.', q: [['Who runs the currency Country A uses?', 'union'], ['Who sets Country A\'s budget?', 'national']] },
      { t: 'In {y}, Country A joined a union whose members let each other\'s citizens live and work anywhere in it, under rules set by the union\'s parliament; each state still decides who becomes its citizen.', q: [['Who sets the rules for living and working anywhere in the union?', 'union'], ['Who decides who becomes a citizen of Country A?', 'national']] },
      { t: 'Since {y}, Country A and its neighbors have let a shared commission set limits on factory smoke for all of them; each still runs its own army.', q: [['Who sets the limits on factory smoke?', 'union'], ['Who runs Country A\'s army?', 'national']] }
    ]
  };
  var NEWS = ['Maren', 'Talo', 'Sefir', 'Orrin', 'Kesh', 'Lunara'];
  function genGovern(r, ctx){
    var key = r.pick(GIDS), y = r.int(194, 202) * 10 + r.int(0, 9); if(y > 2025) y = 2025;
    if(key === 'sovereignty' && y < 1946) y = r.int(1946, 1959); // the UN admits members from 1946
    var sc = r.pick(GT[key]), o = { y: y, n: r.pick(NEWS), e: r.pick(EMPIRES), k: r.int(6, 16), p: r.pick(PROV).name };
    var text = cap(fill(sc.t, o));
    var picks = [key].concat(shuffled(r, GIDS.filter(function(x){ return x !== key; })).slice(0, 3));
    var s1 = choice('term', 'Which term names what the scene describes?', picks.map(function(x){ return opt(GOV[x].name, x === key, GOV[x].def + (x === key ? '' : ' That is not what the scene describes.')); }), '1.A', 'apply');
    // the second step: who holds one power the scene names. After independence the new state's own government is its
    // national government, so "National government" is never offered beside it.
    var qq = r.pick(sc.q), who = qq[1], q = fill(qq[0], o);
    var others = key === 'sovereignty' ? ['own', 'former', 'region', 'union'] : ['national', 'region', 'union'].concat([r.pick(['own', 'former'])]);
    var hs = [who].concat(shuffled(r, others.filter(function(h){ return h !== who; })).slice(0, 3));
    var WHY = { national: 'The scene gives this power to the national government.', region: 'The scene gives this power to the regional government (a province or state).', union: 'The scene gives this power to the body the states joined.', own: 'The scene gives this power to the new state\'s own government.', former: 'The scene says this state ruled it before.' };
    var s2 = choice('holder', q, hs.map(function(h){
      var yes = key === 'unitary' && who === 'region' ? 'The provincial councils carry this out, but only as the national government directs, and it can overrule or change them: in a unitary state, regions carry out the capital\'s decisions.' : WHY[who] + ' ' + GOV[key].def;
      return opt(HOLD[h], h === who, h === who ? yes : 'Not in this scene. ' + (key === 'unitary' && who === 'region' ? 'The provincial councils carry this out, as the national government directs.' : WHY[who]));
    }), '1.B', 'analyze');
    return { type: 'governance', ctx: ctx.id, topic: ctx.topic, given: { key: key, holder: who }, text: '<p>Invented case. ' + text + '</p>', steps: [s1, s2],
      solution: [GOV[key].name + '. ' + GOV[key].def, q + ' ' + HOLD[who] + '. ' + (key === 'unitary' && who === 'region' ? 'The provincial councils carry this out, but only as the national government directs, and it can overrule or change them.' : WHY[who])], figure: null };
  }

  /* ------------------------------------------------------------ shapes */
  function genShape(r, ctx){
    var k = r.pick(SHAPE_IDS), S = SHAPES[k], o = outline(r, k);
    var s1 = choice('shape', 'Which shape is this invented state?', SHAPE_IDS.map(function(id){
      return opt(SHAPES[id].name, id === k, SHAPES[id].def + (id === k ? '' : ' That does not match this outline.'));
    }), '2.A', 'apply');
    var others = shuffled(r, SHAPE_IDS.filter(function(id){ return id !== k; })).slice(0, 3);
    var s2 = choice('challenge', 'What challenge does a state with this shape most often face?', [k].concat(others).map(function(id){
      return opt(SHAPES[id].challenge, id === k, id === k ? S.def : 'That fits ' + article(SHAPES[id].name.toLowerCase()) + ' state. ' + SHAPES[id].def);
    }), '2.B', 'analyze');
    var ex = r.pick(S.ex), exo = shuffled(r, SHAPE_IDS.filter(function(id){ return id !== k; })).slice(0, 3).map(function(id){ return { id: id, t: r.pick(SHAPES[id].ex) }; });
    var s3 = choice('example', 'Which real state is often classed as ' + S.name.toLowerCase() + '?', [opt(cap(ex), true, cap(ex) + ' is often given as ' + article(S.name.toLowerCase()) + ' state' + (S.note && S.note[ex] ? ': ' + S.note[ex] : '') + '.')].concat(exo.map(function(x){ return opt(cap(x.t), false, cap(x.t) + ' is usually classed as ' + SHAPES[x.id].name.toLowerCase() + '.'); })), '1.A', 'recall');
    return {
      type: 'shape', ctx: ctx.id, topic: ctx.topic, given: { shape: k, outline: o },
      text: '<p>Invented case. The outline shows an invented state, its capital marked with a star' + (k === 'perforated' ? ', and the smaller state inside it (shaded lighter)' : '') + '. State shapes are an older way to classify states that many classes still use.</p>',
      steps: [s1, s2, s3],
      solution: [S.name + '. ' + S.def, S.challenge + '.', cap(ex) + ' is often classed as ' + S.name.toLowerCase() + (S.note && S.note[ex] ? ' (' + S.note[ex] + ')' : '') + '.'],
      figure: { kind: 'shape', shape: k, outline: o }
    };
  }

  /* --------------------------------------------------------------- the sea */
  // UNCLOS (1982): limits in nautical miles from the baseline.
  var ZONES = [
    { id: 'ts', name: 'Territorial sea', to: 12, rights: 'The coastal state\'s laws apply, as on land; foreign ships may pass through peacefully (innocent passage).' },
    { id: 'cz', name: 'Contiguous zone', to: 24, rights: 'The coastal state may enforce its customs, tax, immigration and health laws.' },
    { id: 'eez', name: 'Exclusive economic zone', to: 200, rights: 'Out to 200 nautical miles from the baseline, beyond the territorial sea (so its first part overlaps the contiguous zone): the coastal state controls the fish, oil, gas and other resources; ships of every country may sail through.' },
    { id: 'hs', name: 'High seas', to: Infinity, rights: 'No state controls them; they are open to every country (international waters).' }
  ];
  function zoneAt(nm){ for(var i = 0; i < ZONES.length; i++) if(nm <= ZONES[i].to) return ZONES[i]; return ZONES[3]; }
  function seaModel(){
    return { layout: 'stages', title: 'Zones of the sea, from the coast outward (UNCLOS)', unit: 'zone',
      slots: [{ id: 'z1', name: 'Baseline to 12 nautical miles' }, { id: 'z2', name: '12 to 24 nautical miles' }, { id: 'z3', name: '12 to 200 nautical miles (overlaps the contiguous zone out to 24)' }, { id: 'z4', name: 'Beyond 200 nautical miles' }],
      pieces: [{ id: 'ts', text: 'Territorial sea' }, { id: 'cz', text: 'Contiguous zone' }, { id: 'eez', text: 'Exclusive economic zone' }, { id: 'hs', text: 'High seas' }, { id: 'dmz', text: 'Demilitarized zone' }],
      key: { z1: 'ts', z2: 'cz', z3: 'eez', z4: 'hs' },
      slips: [{ piece: 'eez', slot: 'z1', why: 'The EEZ reaches out to 200 nautical miles. The first 12, where the state\'s laws apply in full, are the territorial sea.' },
        { piece: 'ts', slot: 'z3', why: 'The territorial sea is only the first 12 nautical miles. The exclusive economic zone runs from the edge of the territorial sea out to 200.' },
        { piece: 'dmz', slot: 'z4', why: 'A demilitarized zone is a strip where armies may not go, usually on land. Beyond 200 nautical miles are the high seas.' }] };
  }
  var SHIPS = [
    { what: 'a foreign cargo ship sailing straight through without stopping', ask: 'Which rule lets the ship sail on?' },
    { what: 'a foreign fishing boat hauling in nets', ask: 'Who controls the fish there?' },
    { what: 'a boat it suspects of smuggling goods past customs', ask: 'What may Country A do?' },
    { what: 'a foreign company starting to drill for oil in the seabed', ask: 'Who controls the oil there?' }
  ];
  var SHIP_A = [
    { ts: 'Innocent passage: it may cross Country A\'s waters peacefully', other: 'Freedom of navigation: these waters are open to all ships', fills: ['A permit from Country A, which every foreign ship must ask for before it enters', 'None: Country A may turn it away'] },
    { ts: 'Country A: the fish within 200 nautical miles are its own', hs: 'No state: fish on the high seas are open to all', fills: ['Whichever boat reaches the fish first, wherever that boat happens to come from', 'The boat\'s home country'] },
    { ts: 'Stop and search it to enforce its customs laws', other: 'Nothing under customs law: that reach ends at 24 nautical miles', fills: ['Sink it at once, without any warning and without first trying to stop it', 'Ask its home country first'] },
    { ts: 'Country A: the seabed within 200 nautical miles is its own', hs: 'Not Country A: the seabed out there lies beyond its zones', fills: ['The company that drills first, since the seabed belongs to whoever reaches it', 'Whoever buys the oil'] }
  ];
  function shipAnswer(z, ship){
    var A = SHIP_A[ship];
    if(ship === 0) return z.id === 'ts' ? A.ts : A.other;
    if(ship === 2) return z.id === 'ts' || z.id === 'cz' ? A.ts : A.other;
    return z.id === 'hs' ? A.hs : A.ts;
  }
  function genSea(r, ctx){
    var C = Calc(), shipI = r.int(0, 3), nm;
    // distances that land in every zone, and the customs boat often near 24
    var band = r.pick(['ts', 'cz', 'eez', 'eez', 'hs']);
    nm = band === 'ts' ? r.int(2, 11) : band === 'cz' ? r.int(14, 23) : band === 'eez' ? r.pick([r.int(26, 60), r.int(61, 190)]) : r.int(215, 340);
    if(shipI === 3 && nm > 200) nm = r.int(360, 420); // beyond any continental shelf claim (up to 350 nm)
    var z = zoneAt(nm), ship = SHIPS[shipI], right = shipAnswer(z, shipI), A = SHIP_A[shipI];
    var all = [A.ts, A.other || A.hs].concat(A.fills);
    var s2 = choice('ship', 'Country A\'s coast guard sees ' + ship.what + ' ' + nm + ' nautical miles from Country A\'s baseline. ' + ship.ask, all.map(function(a){
      return opt(a, a === right, nm + ' nautical miles out is in the ' + z.name.toLowerCase() + '. ' + z.rights);
    }), '2.B', 'apply');
    var D = r.int(21, 39) * 10 + r.pick([0, 0, 5]);
    var ov = C.evaluate({ fn: 'sub', args: [{ fn: 'mul', args: [2, 200] }, D] });
    var s3 = { key: 'overlap', kind: 'num', label: 'Country A and Country B face each other across a sea ' + D + ' nautical miles wide. Each claims an exclusive economic zone of 200 nautical miles. How many nautical miles wide is the strip both claim?', hint: 'Add the two zones, then subtract the width of the sea.', unit: 'nautical miles', d: 0, practice: '2.A', level: 'apply',
      cell: M.cell(ov, 0.0005, [{ value: C.evaluate({ fn: 'sub', args: [D, 200] }), why: 'That is how far Country A\'s zone ends from Country B\'s coast. Add both zones (400) and subtract the width of the sea.' }, { value: C.evaluate({ fn: 'div', args: [D, 2] }), why: 'That is the halfway line, often used to split an overlap. The question asks how wide the overlap is.' }, { value: 400, why: 'That is the two zones together. Subtract the width of the sea.' }].filter(function(m){ return Math.abs(m.value - ov) > 0.5; }), 0.5) };
    return {
      type: 'sea', ctx: ctx.id, topic: ctx.topic, given: { nm: nm, ship: shipI, D: D },
      text: '<p>Invented case. Country A has a long coast. The UN Convention on the Law of the Sea (UNCLOS, 1982) sets zones measured from a coast\'s baseline in nautical miles (one nautical mile is about 1.85 km).</p>',
      steps: [{ key: 'zones', kind: 'model', label: 'Place each zone of the sea, from the coast outward.', model: seaModel(), practice: '1.A', level: 'recall' }, s2, s3],
      solution: ['From the baseline: territorial sea to 12 nautical miles, contiguous zone to 24, exclusive economic zone to 200, then the high seas.',
        nm + ' nautical miles out is in the ' + z.name.toLowerCase() + '. ' + z.rights,
        'Overlap = 200 + 200 − ' + D + ' = ' + M.fixed(ov, 0) + ' nautical miles. The two states must agree on a line; a line halfway between the coasts is common.'],
      figure: { kind: 'sea', nm: nm }
    };
  }

  /* --------------------------------------------------------- real cases ("?" only, never keyed) */
  var REAL = [
    { name: 'Canada and the United States, west of the Great Lakes', types: ['geometric', 'antecedent'], text: 'Agreed in 1818 and 1846 along the 49th parallel, a line of latitude, before most settlers arrived in the West. Often classed as geometric and antecedent.' },
    { name: 'The Pyrenees, between France and Spain', types: ['physical'], text: 'Most of the border has followed the crest of the Pyrenees mountains since the Treaty of the Pyrenees in 1659. Often classed as physical.' },
    { name: 'The former border between East and West Germany', types: ['relict'], text: 'Drawn between occupation zones after 1945 and fortified until 1989. Germany reunified in 1990; parts of the fence and watchtowers remain as memorials. Often classed as relict.' },
    { name: 'Straight borders across the Sahara (Libya, Chad, Niger)', types: ['geometric', 'superimposed'], text: 'Drawn by European colonial powers in the late 1800s and early 1900s (a line agreed by Britain and France in 1899 became the long straight part of the Chad and Libya border), with little regard for the peoples who lived there. Often classed as geometric and superimposed.' },
    { name: 'India and Pakistan in Punjab', types: ['superimposed', 'consequent'], text: 'Drawn in 1947 by a commission of the departing British government, told to follow, with other factors, where areas with a Muslim majority met areas without one. Often classed as superimposed and consequent.' },
    { name: 'Hadrian\'s Wall, northern England', types: ['relict'], text: 'Built by the Roman Empire from about AD 122 as the northern edge of its province of Britain; it has divided no states for centuries, but long stretches still stand. Often given as a relict boundary.' }
  ];

  var GEN = { boundary: genBoundary, shape: genShape, dispute: genDispute, forces: genForces, governance: genGovern, sea: genSea };
  var TYPES = Object.keys(GEN);
  function generate(r, ctx, type){
    var t = type || r.pick(ctx.types || TYPES);
    if(!GEN[t]) throw new Error('borders-lab: unknown type ' + t);
    return GEN[t](r, ctx);
  }

  M.register('bordersLab', {
    BTYPES: BTYPES, FORMS: FORMS, EXTRA: EXTRA, VARIANTS: VARIANTS, EXPLORE_HISTORIES: EXPLORE_HISTORIES, PEOPLES: PEOPLES, SHAPES: SHAPES, SHAPE_IDS: SHAPE_IDS,
    FACTORS: FACTORS, FIDS: FIDS, OUTCOMES: OUTCOMES, OIDS: OIDS, CP: CP, CF: CF, PROV: PROV, DISPUTES: DISPUTES, DIDS: DIDS, DREAL: DREAL, GOV: GOV, GIDS: GIDS, HOLD: HOLD,
    ZONES: ZONES, SHIPS: SHIPS, REAL: REAL, FUNC: FUNC, banks: { DT: DT, GT: GT },
    history: history, story: story, lineWords: lineWords, outline: outline, area: area, zoneAt: zoneAt, seaModel: seaModel, shipAnswer: shipAnswer, TYPES: TYPES, generate: generate
  });
})(typeof window !== 'undefined' ? window : globalThis);
