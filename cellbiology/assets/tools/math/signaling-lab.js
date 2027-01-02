/* Signaling Lab model: CelMath.signalingLab (docs/tools-v2-signaling-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no
   DOM: the page, the validator (scripts/lib/cellbiology-tool-checks/signaling-lab.mjs) and the test run this code.

   A signal path is a row of switches. Each step is on or off, and its effect on the next is +1 (turns it on) or -1 (turns it
   off). A step can be broken (always off) or stuck on, whatever comes before it: the null and constitutive mutants of Avery and
   Wasserman 1992 (PMC3955268). An enzyme chain passes a molecule on; what counts there is which molecule piles up.

   path  { kind: 'signal' | 'enzyme', signal, out, on, off, nodes: [{ id, name, s, brake?, jam? }], s0 }   s: effect on the next step
   set   { id: 'off' | 'on' }                    changed steps
     run(path, set, sig)    { act: { id: bool, pip3? }, out }
     look(path, set)        [without the signal, with it]; cls(look): 'on' | 'off' | 'ok' | 'rev'
     flow(path, set)        an enzyme chain: { pile: compound index (last = the end product), thru: [bool] }
     pair(path, set)        the verdict on two changes: { a, b, both, like, same, t }
     chain(path, set, sig)  why, now: [{ t, role, at }]
     fits(genes, rows)      every straight path of these genes that explains every row
     generate(r, type), check(p, answer). Types: TYPES. */
(function(G){
  'use strict';
  var M = G.CelMath;
  if(!M) return;
  var GROW = { id: 'grow', kind: 'signal', signal: 'Growth factor', sigw: 'growth factor', out: 'Growth genes', outw: 'growth genes', on: 'on', off: 'off', s0: 1, nodes: [
    { id: 'R', name: 'Receptor', s: 1, brk: 'Erlotinib blocks the EGF receptor.', jam: 'Some lung cancers have an EGF receptor that is stuck on (L858R).' },
    { id: 'Ras', name: 'Ras', s: 1, brk: 'Sotorasib holds Ras off, but only the K-Ras with a cysteine at position 12.', jam: 'A Ras changed at position 12, 13 or 61 cannot split its GTP. About 19% of cancers have one.' },
    { id: 'Raf', name: 'Raf', s: 1, brk: 'Vemurafenib blocks B-Raf changed at position 600. In cells with normal B-Raf it can raise the signal instead.', jam: 'B-Raf V600E, common in melanoma, no longer needs Ras.' },
    { id: 'MEK', name: 'MEK', s: 1, brk: 'Trametinib blocks MEK.', jam: 'Made in the lab: a MEK that no longer needs Raf.' },
    { id: 'ERK', name: 'ERK', s: 1, brk: 'Ulixertinib blocks ERK.', jam: 'Made in the lab: an ERK that no longer needs MEK.' }] };
  var INS = { id: 'ins', kind: 'signal', signal: 'Insulin', sigw: 'insulin', out: 'Protein making', outw: 'protein making', on: 'fast', off: 'slow', s0: 1, nodes: [
    { id: 'R', name: 'Receptor', s: 1, brk: 'Some people inherit an insulin receptor that hardly works.', jam: 'Made in the lab: a receptor that does not need insulin.' },
    { id: 'PI3K', name: 'PI3K', s: 1, brk: 'Pictilisib blocks PI3K.', jam: 'PI3K changed at position 1047 is stuck on in many breast cancers.' },
    { id: 'PTEN', name: 'PTEN', s: -1, side: true, brk: 'Many tumors have lost PTEN.' },
    { id: 'Akt', name: 'Akt', s: -1, brk: 'MK-2206 blocks Akt.', jam: 'Akt1 E17K, found in some tumors, sits on the membrane without a signal.' },
    { id: 'TSC', name: 'TSC', s: -1, brk: 'In tuberous sclerosis, cells that lose TSC grow into benign tumors.', jam: 'Made in the lab: a TSC that Akt cannot switch off.' },
    { id: 'mTOR', name: 'mTORC1', s: 1, brk: 'Rapamycin blocks mTORC1.', jam: 'Some kidney tumors have an mTOR that is stuck on.' }] };
  var ENZ = { id: 'enz', kind: 'enzyme', cmp: [{ name: 'Tyrosine', w: 'tyrosine', col: 'yel' }, { name: 'Homogentisate', w: 'homogentisate', col: 'bro' }, { name: 'Fumarylacetoacetate', w: 'fumarylacetoacetate', col: 'pin' }, { name: 'Fuel', w: 'fuel', col: 'gre' }], nodes: [
    { id: 'HPD', name: 'HPD', brk: 'Nitisinone blocks HPD.' },
    { id: 'HGD', name: 'HGD', brk: 'No working HGD is alkaptonuria: homogentisate darkens urine and stiffens joints.' },
    { id: 'FAH', name: 'FAH', brk: 'No working FAH is tyrosinemia type 1: fumarylacetoacetate harms the liver.' }] };
  var PATHS = { grow: GROW, ins: INS, enz: ENZ };
  var DRUGS = { grow: [['Erlotinib', 'R'], ['Trametinib', 'MEK'], ['Ulixertinib', 'ERK']], ins: [['Pictilisib', 'PI3K'], ['MK-2206', 'Akt'], ['Rapamycin', 'mTOR']] };

  /* ================================================================ the model */
  function node(p, id){ return p.nodes.filter(function(n){ return n.id === id; })[0]; }
  function clamp1(st, v){ return st === 'off' ? false : st === 'on' ? true : v; }
  function run(p, set, sig){
    var act = {}, x = p.s0 > 0 ? !!sig : !sig;
    p.nodes.forEach(function(n){
      if(n.side) return; // PTEN: always at work, no matter the signal
      if(n.id === 'Akt'){ // PI3K makes PIP3, PTEN erases it. With no PTEN the little that a resting PI3K makes adds up
        var pt = act.PTEN = set.PTEN !== 'off'; x = act.pip3 = set.PI3K !== 'off' && (act.PI3K || !pt);
      }
      act[n.id] = clamp1(set[n.id], x); x = n.s > 0 ? act[n.id] : !act[n.id];
    });
    return { act: act, out: x };
  }
  function look(p, set){ return [run(p, set, false).out, run(p, set, true).out]; }
  function cls(l){ return l[0] ? l[1] ? 'on' : 'rev' : l[1] ? 'ok' : 'off'; }
  function flow(p, set){ var thru = [], ok = true, pile = p.nodes.length; p.nodes.forEach(function(n, i){ if(ok && set[n.id] === 'off'){ ok = false; pile = i; } thru.push(ok); }); return { pile: pile, thru: thru }; }
  function changed(p, set){ return p.nodes.filter(function(n){ return set[n.id]; }).map(function(n){ return n.id; }); }
  function only(set, id){ var o = {}; o[id] = set[id]; return o; }
  function same(a, b){ return a[0] === b[0] && a[1] === b[1]; }
  function nm(p, id){ return id === 'R' ? 'the receptor' : node(p, id).name; }
  function state(p, set, id){ return node(p, id).name + (set[id] === 'on' ? ' stuck on' : ' broken'); }

  function pair(p, set){ // what two changes together say
    var c = changed(p, set); if(c.length !== 2) return null; var a = c[0], b = c[1], na = nm(p, a), nb = nm(p, b);
    if(p.kind === 'enzyme'){ var fa = flow(p, only(set, a)).pile, fb = flow(p, only(set, b)).pile, f = flow(p, set).pile; return { a: a, b: b, la: fa, lb: fb, both: f, like: f === fa ? a : b, t: 'Both together look like ' + (f === fa ? na : nb) + ' broken alone. In a chain of enzymes, the EARLIER block decides.' }; }
    var la = look(p, only(set, a)), lb = look(p, only(set, b)), l = look(p, set), o = { a: a, b: b, la: la, lb: lb, both: l };
    if(same(la, lb)){ o.like = null; o.t = 'Alone, each one gives ' + PLAIN[cls(la)] + '. So the pair cannot show which acts later. Pick two with opposite effects.'; return o; }
    o.like = same(l, la) ? a : b; var w = o.like === a ? na : nb, u = o.like === a ? nb : na;
    if(a === 'PI3K' && b === 'PTEN') o.t = 'Both together look like PI3K broken alone. PI3K makes the PIP3 that PTEN erases: none made, nothing to erase.';
    else o.t = 'Both together look like ' + nm(p, o.like) + (set[o.like] === 'on' ? ' stuck on' : ' broken') + ' alone. ' + cap(w) + ' acts LATER than ' + u + '.';
    return o;
  }
  var PLAIN = { on: '“always on”', off: '“always off”', ok: 'the normal response', rev: 'the reverse of normal' };

  /* ---- why, now: at is the step (index) whose change makes the words true, so the page can bring them in with the wave */
  function chain(p, set, sig){
    var o = [], n = p.nodes, c = changed(p, set), i;
    if(p.kind === 'enzyme'){
      var f = flow(p, set), k = f.pile; if(k === n.length) return [{ t: 'every enzyme works', role: 'on', at: 0 }, { t: 'nothing piles up', role: 'on', at: 1 }, { t: 'fuel is made', role: 'on', at: 3 }];
      o.push({ t: n[k].name + ' broken', role: 'brk', at: k }, { t: p.cmp[k].w + ' piles up', role: 'pile', at: k }); if(c.length > 1) o.push({ t: 'nothing reaches ' + list(c.slice(1).map(function(x){ return node(p, x).name; })), role: 'off', at: k }); else if(k < n.length - 1) o.push({ t: 'nothing is made after it', role: 'off', at: k }); else o.push({ t: 'no fuel', role: 'off', at: k }); return o;
    }
    var R = run(p, set, sig), last = c.length ? c[c.length - 1] : null, L = last ? idx(p, last) : -1, end = { t: p.outw + ' ' + (R.out ? p.on : p.off), role: R.out ? 'on' : 'off', at: 99 };
    if(!last){
      if(p.id === 'grow') return sig ? [{ t: 'growth factor pairs two receptors', role: 'sig', at: 0 }, { t: 'each step turns on the next', role: 'on', at: 4 }, end] : [{ t: 'no growth factor', role: 'off', at: 0 }, { t: 'every step rests', role: 'off', at: 4 }, end];
      return sig ? [{ t: 'insulin', role: 'sig', at: 0 }, { t: 'PI3K makes PIP3', role: 'on', at: 1 }, { t: 'Akt holds TSC off', role: 'on', at: 4 }, { t: 'mTORC1 is free', role: 'on', at: 5 }, end] : [{ t: 'no insulin', role: 'off', at: 0 }, { t: 'Akt rests', role: 'off', at: 3 }, { t: 'TSC blocks mTORC1', role: 'on', at: 5 }, end];
    }
    if(c.length > 1){ var u = c[c.length - 2]; o.push({ t: state(p, set, u), role: set[u] === 'on' ? 'jam' : 'brk', at: idx(p, u) }); if(u === 'PI3K' && last === 'PTEN'){ o.push({ t: 'no PIP3, so nothing for PTEN to erase', role: 'off', at: 2 }); L = 2; } }
    if(!(set.PI3K === 'off' && last === 'PTEN')){
      var hadBefore = c.length > 1; o.push({ t: state(p, set, last), role: set[last] === 'on' ? 'jam' : 'brk', at: L });
      if(last === 'PTEN') o.push({ t: 'PIP3 adds up', role: 'on', at: 2 }); else if(hadBefore && L < n.length - 1) o.push({ t: 'what came before no longer matters', role: 'off', at: L });
    }
    var rest = n.slice(L + 1).filter(function(x){ return !x.side; });
    if(p.id === 'grow'){ if(rest.length) o.push({ t: list(rest.map(function(x){ return x.name; })) + (R.act[rest[0].id] ? ' on' : ' off'), role: R.act[rest[0].id] ? 'on' : 'off', at: n.length - 1 }); }
    else rest.forEach(function(x){ if(x.id === 'TSC') o.push({ t: R.act.TSC ? 'TSC blocks mTORC1' : 'TSC held off', role: R.act.TSC ? 'on' : 'off', at: 4 }); else if(x.id === 'mTOR'){ if(!R.act.TSC || L >= 4) o.push({ t: 'mTORC1 ' + (R.act.mTOR ? 'on' : 'off'), role: R.act.mTOR ? 'on' : 'off', at: 5 }); } else if(L < 2 || last === 'PTEN') o.push({ t: x.name + (R.act[x.id] ? ' on' : ' off'), role: R.act[x.id] ? 'on' : 'off', at: idx(p, x.id) }); });
    o.push(end); return o;
  }
  function idx(p, id){ for(var i = 0; i < p.nodes.length; i++) if(p.nodes[i].id === id) return i; return -1; }
  function list(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  /* ================================================================ unknown paths */
  function perms(a){ if(a.length < 2) return [a.slice()]; var o = []; a.forEach(function(x, i){ perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function(q){ o.push([x].concat(q)); }); }); return o; }
  // a straight path: order of the genes and the signs of its links (signal to first, ..., last to output)
  function mk(order, signs, ctx){ ctx = ctx || CTX[0]; return { id: 'gen', kind: 'signal', signal: ctx.sig, sigw: ctx.sigw, out: ctx.out, outw: ctx.outw, on: 'on', off: 'off', s0: signs[0], nodes: order.map(function(g, i){ return { id: g, name: g, s: signs[i + 1] }; }) }; }
  var ALL = {};
  function all(genes){ // every straight path in which normal cells answer the signal
    var key = genes.join(''); if(ALL[key]) return ALL[key]; var o = [], n = genes.length + 1, m, i; perms(genes).forEach(function(g){ for(m = 0; m < 1 << n; m++){ var s = [], q = 1; for(i = 0; i < n; i++){ s.push(m >> i & 1 ? -1 : 1); q *= s[i]; } if(q > 0) o.push({ order: g, signs: s }); } }); return ALL[key] = o;
  }
  function fits(genes, rows){ return all(genes).filter(function(h){ var p = mk(h.order, h.signs); return rows.every(function(w){ return same(look(p, w.set), w.look); }); }); }
  function net(h, i){ var q = 1; for(var j = i + 1; j < h.signs.length; j++) q *= h.signs[j]; return q; } // +1: a helper of the output

  var CTX = [
    { sig: 'Light', sigw: 'light', out: 'Orange color', outw: 'orange color', who: 'A fungus turns orange in the light.', on: 'orange', off: 'white', col: '#E8842B' },
    { sig: 'Pheromone', sigw: 'pheromone', out: 'Mating genes', outw: 'mating genes', who: 'A yeast turns on its mating genes when it senses a pheromone.', on: 'on', off: 'off', col: '#8E5BC0' },
    { sig: 'Growth factor', sigw: 'growth factor', sw: 'factor', out: 'Division', outw: 'division', who: 'Animal cells in a dish divide when they get a growth factor.', on: 'dividing', off: 'resting', col: '#2C97A0' },
    { sig: 'Humid air', sigw: 'humid air', out: 'Open pores', outw: 'open pores', who: 'A leaf opens its pores in humid air.', on: 'open', off: 'closed', col: '#4E9F3D' },
    { sig: 'Cold', sigw: 'cold', out: 'Antifreeze', outw: 'antifreeze', who: 'A plant makes an antifreeze protein in the cold.', on: 'made', off: 'none', col: '#3F7FC4' },
    { sig: 'Salt', sigw: 'salt', out: 'Salt pumps', outw: 'salt pumps', who: 'An alga makes salt pumps when the water gets salty.', on: 'made', off: 'none', col: '#C7568F' },
    { sig: 'Sugar', sigw: 'sugar', out: 'Glow', outw: 'glow', who: 'A yeast with a reporter gene glows when it senses a sugar.', on: 'glows', off: 'dark', col: '#C49A12' },
    { sig: 'Touch', sigw: 'touch', out: 'Curling', outw: 'curling', who: 'A tendril curls when it is touched.', on: 'curls', off: 'straight', col: '#A9662F' }];
  var POOL = ['F', 'H', 'J', 'K', 'L', 'P', 'T', 'V', 'W'];
  function genes(r, n){ return M.shuffle(r, POOL).slice(0, n).sort(); }
  function name1(g, st){ return st === 'on' ? g + ' stuck on' : 'No ' + g; }
  function rowName(set){ var k = Object.keys(set); return k.length ? k.map(function(g, i){ var t = name1(g, set[g]); return i ? t.replace(/^No /, 'no ') : t; }).join(', ') : 'Normal'; }
  function row(p, set){ return { set: set, name: rowName(set), look: look(p, set) }; }
  function setOf(a){ var o = {}; a.forEach(function(x){ o[x[0]] = x[1]; }); return o; }
  function key(set){ return Object.keys(set).sort().map(function(k){ return k + set[k]; }).join('|'); }
  function sorted(set){ var o = {}; Object.keys(set).sort().forEach(function(k){ o[k] = set[k]; }); return o; }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'order', label: 'Order the steps' }, { value: 'tell', label: 'Can the data tell?' }, { value: 'double', label: 'Predict the pair' }, { value: 'settle', label: 'Pick the next experiment' }, { value: 'fault', label: 'Find the fault' }, { value: 'make', label: 'Change the cell' }];
  var EP = 'pathway-epistasis', LOOKS = [['off', 'Always off'], ['on', 'Always on'], ['ok', 'On only with the signal (normal)'], ['rev', 'On only without the signal']];
  function opts(l){ return l.map(function(o){ return { key: o[0], t: o[1] }; }); }
  function base(type, o){ o.type = type; o.level = o.level || 'analyze'; return o; }
  function job(q){ return q > 0 ? 'helper' : 'brake'; }
  function likeLine(p, set){ var v = pair(p, set), w = v.like, u = w === v.a ? v.b : v.a; return rowName(set) + ': looks like ' + rowName(only(set, w)).replace(/^No /, 'no ') + ' alone. So ' + w + ' acts later than ' + u + '.'; }
  function signLines(h, ctx){ return h.signs.map(function(q, i){ var a = i ? h.order[i - 1] : null, b = h.order[i]; return a ? b ? a + ' turns ' + b + (q > 0 ? ' on' : ' off') : a + (q > 0 ? ' turns on the ' : ' turns off the ') + ctx.outw : cap(ctx.sigw) + ' turns ' + b + (q > 0 ? ' on' : ' off'); }); }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }

  var GEN = {
    order: function(r){
      var n = r() < 0.72 ? 3 : 4, ctx = r.pick(CTX), g = genes(r, n), H, p, i, tries = 0;
      do { H = r.pick(all(g)); tries++; } while(tries < 40 && (H.signs.filter(function(x){ return x < 0; }).length < 2 && r() < 0.7)); // most have a step that turns the next one off
      p = mk(H.order, H.signs, ctx); var single = {}, pairs = [];
      g.forEach(function(x){ single[x + 'off'] = setOf([[x, 'off']]); });
      for(i = 0; i < n - 1; i++){ var a = H.order[i], b = H.order[i + 1], d; if(net(H, i) !== net(H, i + 1)) d = [[a, 'off'], [b, 'off']]; else { var j = r() < 0.5 ? a : b; d = [[a, a === j ? 'on' : 'off'], [b, b === j ? 'on' : 'off']]; single[j + 'on'] = setOf([[j, 'on']]); } pairs.push(sorted(setOf(d))); }
      var rows = [row(p, {})].concat(Object.keys(single).sort(function(x, y){ return (x.length - y.length) * -1 || (x < y ? -1 : 1); }).map(function(k){ return row(p, single[k]); }), M.shuffle(r, pairs).map(function(d){ return row(p, d); }));
      var kinds = { helper: [], brake: [] }; H.order.forEach(function(x, k){ kinds[job(net(H, k))].push(x); }); kinds.helper.sort(); kinds.brake.sort();
      var sol = [(kinds.helper.length ? 'Loss of ' + list(kinds.helper) + ' gives always off: ' + (kinds.helper.length > 1 ? 'helpers' : 'a helper') + '. ' : '') + (kinds.brake.length ? 'Loss of ' + list(kinds.brake) + ' gives always on: ' + (kinds.brake.length > 1 ? 'brakes' : 'a brake') + '.' : '')].concat(pairs.map(function(d){ return likeLine(p, d); }), ['Order: ' + H.order.join(', then ') + '.', 'Two helpers or two brakes in a row: the first turns the second on. A helper next to a brake: the first turns the second off.', signLines(H, ctx).join('. ') + '.']);
      return base('order', { genes: g, ctx: ctx, truth: H, rows: rows, topic: EP, practice: '5', diff: n > 3 ? 3 : 2, text: ctx.who + ' ' + cap(NUM[n]) + ' genes pass the signal on, one after the other. Put them in order.', todo: 'Tap a gene to place it. Tap an arrow to change “turns on” to “turns off”.',
        hints: ['Start with one gene missing. Always off means the gene helps. Always on means it holds back.', 'Now a pair. Find the single change it looks like. In a path of switches, that gene acts later.', pairs.length ? likeLine(p, pairs[0]) : ''], solution: sol });
    },
    tell: function(r){
      var enz = r() < 0.36, g = genes(r, 2), a = g[0], b = g[1], k, rows, ans, sol, ctx, q;
      if(enz){
        var cols = M.shuffle(r, [0, 1, 2, 3]).slice(0, 2), ord = r() < 0.5 ? [a, b] : [b, a], give = r() < 0.72, pileOf = {}; pileOf[ord[0]] = cols[0]; pileOf[ord[1]] = cols[1];
        rows = [{ set: {}, name: 'Normal', pile: -1 }, { set: setOf([[a, 'off']]), name: 'No ' + a, pile: pileOf[a] }, { set: setOf([[b, 'off']]), name: 'No ' + b, pile: pileOf[b] }]; if(give) rows.push({ set: setOf([[a, 'off'], [b, 'off']]), name: 'No ' + a + ', no ' + b, pile: pileOf[ord[0]] });
        ans = give ? ord[0] : 'no'; var cn = COLN[pileOf[ord[0]]];
        sol = give ? ['Without ' + ord[0] + ', ' + cn + ' piles up. Without ' + ord[1] + ', ' + COLN[pileOf[ord[1]]] + ' does.', 'Without both, ' + cn + ' piles up. The material never gets as far as ' + ord[1] + '.', 'So ' + ord[0] + ' works first. In a chain of enzymes the pair looks like the EARLIER block.'] : ['Each enzyme leaves its own starting material in a pile.', 'But nothing here says which of the two materials is made first.', 'Break both at once: the pile you then see lies before the first block.'];
        return base('tell', { enz: true, genes: g, rows: rows, answer: ans, topic: EP, practice: '5', diff: 2, text: 'Two enzymes, ' + a + ' and ' + b + ', work one after the other in a chain that builds a product. The jars show what piles up. Which enzyme works first?', todo: 'Use only what the jars show.', options: opts([[a, a + ' works first'], [b, b + ' works first'], ['no', 'These data cannot tell']]), hints: ['With both enzymes missing, what is the last thing the cell can still make?', give ? 'The pair piles up the same as one of the single losses. Does the material get past that enzyme?' : 'Is there a row with both enzymes missing?'], solution: sol });
      }
      ctx = r.pick(CTX); k = r.pick(['opp', 'opp', 'gf', 'gf', 'same', 'same', 'single']); var H, p, tries = 0;
      do { H = r.pick(all(g)); q = net(H, 0) === net(H, 1); } while((k === 'opp' ? q : k === 'gf' || k === 'same' ? !q : false) && tries++ < 60); p = mk(H.order, H.signs, ctx);
      rows = [row(p, {})]; var da = 'off', db = 'off'; if(k === 'gf'){ if(r() < 0.5) da = 'on'; else db = 'on'; } rows.push(row(p, setOf([[a, da]])), row(p, setOf([[b, db]]))); if(k !== 'single') rows.push(row(p, setOf([[a, da], [b, db]])));
      var f = fits(g, rows), firsts = f.map(function(h){ return h.order[0]; }).filter(function(x, i, l){ return l.indexOf(x) === i; }); ans = firsts.length === 1 ? firsts[0] : 'no';
      if(ans !== 'no') sol = [rows[1].name + ' gives ' + LOOKW[cls(rows[1].look)] + '. ' + rows[2].name + ' gives ' + LOOKW[cls(rows[2].look)] + '.', likeLine(p, rows[3].set), 'So ' + ans + ' acts first. In a path of switches the pair looks like the LATER step.'];
      else sol = k === 'same' ? ['Each loss alone gives ' + LOOKW[cls(rows[1].look)] + '.', 'So the pair looks like both of them, and nothing is hidden.', 'To order them, use two changes with opposite effects: ' + a + ' missing with ' + b + ' stuck on.'] : ['One change at a time tells you what each gene does: ' + a + ' is a ' + job(net(H, H.order.indexOf(a))) + ', ' + b + ' is a ' + job(net(H, H.order.indexOf(b))) + '.', 'It does not tell you which one comes first.', 'You need cells with both changes at once.'];
      return base('tell', { genes: g, ctx: ctx, rows: rows, answer: ans, topic: EP, practice: '5', diff: 3, text: ctx.who + ' Genes ' + a + ' and ' + b + ' are two steps of one path that carries this signal. Which one acts first?', todo: 'Use only what the dishes show.', options: opts([[a, a + ' acts first'], [b, b + ' acts first'], ['no', 'These data cannot tell']]), hints: ['Look at the two single changes. Do they have opposite effects?', ans === 'no' ? 'Can you find a pair that looks like ONE of its single changes, and not like the other?' : 'The pair looks like one of the single changes. That step has the last word.'], solution: sol });
    },
    double: function(r){
      var k = r.pick(['sig', 'sig', 'enz', 'enz', 'drug']), p, set, ids, ans, hints, sol, v;
      if(k === 'enz'){
        var n = r.pick([3, 3, 4]), g = M.shuffle(r, POOL).slice(0, n), cols = M.shuffle(r, [0, 1, 2, 3, 4]).slice(0, n + 1), m; p = mkE(g, cols); var two = M.shuffle(r, g.map(function(x, i){ return i; })).slice(0, 2).sort(); set = setOf([[g[two[0]], 'off'], [g[two[1]], 'off']]); ans = String(flow(p, set).pile);
        v = pair(p, set); return base('double', { path: p, set: set, answer: ans, topic: EP, practice: '6', diff: 2, text: 'These enzymes work one after the other. A cell has lost both ' + g[two[0]] + ' and ' + g[two[1]] + '. What piles up?', todo: 'Look at the chain, then choose.', options: opts(p.cmp.map(function(c, i){ return [String(i), i === n ? 'Nothing: ' + c.w + ' is made as usual' : cap(c.w)]; })), hints: ['Follow one molecule from the start. How far does it get?', 'It stops at the first missing enzyme, ' + g[two[0]] + '.'], solution: ['The material reaches ' + g[two[0]] + ' and stops there, as ' + p.cmp[two[0]].w + '.', g[two[1]] + ' never gets anything to work on, so its loss does not show.', 'In a chain of enzymes the pair looks like the EARLIER block.'] });
      }
      if(k === 'drug'){
        var id = r.pick(['grow', 'ins']), d = r.pick(DRUGS[id]), F = p = PATHS[id], c = r.pick(F.nodes.filter(function(x){ return x.id !== d[1]; })), st = c.side || c.id === 'TSC' ? 'off' : 'on'; set = {}; F.nodes.forEach(function(x){ if(x.id === c.id) set[x.id] = st; if(x.id === d[1]) set[x.id] = 'off'; }); ans = cls(look(p, set)); v = pair(p, set);
        return base('double', { path: id, set: set, answer: ans, drug: d[0], topic: id === 'grow' ? 'rtk-ras-mapk' : 'pi3k-akt', practice: '6', diff: 3, text: 'In these cells ' + (st === 'on' ? nm(p, c.id) + ' is stuck on' : c.name + ' is lost') + '. You add ' + dname(d[0]) + ', which blocks ' + nm(p, d[1]) + '. What do ' + (id === 'grow' ? 'the growth genes' : 'the protein makers') + ' do?', todo: 'Choose, then watch the cell do it.', options: opts(id === 'grow' ? [['off', 'Always off'], ['on', 'Always on'], ['ok', 'On only with growth factor'], ['rev', 'On only without growth factor']] : [['off', 'Always slow'], ['on', 'Always fast'], ['ok', 'Fast only with insulin'], ['rev', 'Fast only without insulin']]), hints: ['Which of the two steps comes later in the path?', c.id === 'PTEN' && d[1] === 'PI3K' ? 'PI3K makes PIP3, and PTEN erases it. With no PI3K, is there any PIP3?' : 'Start at the later one, ' + nm(p, laterOf(p, c.id, d[1])) + ', and go on from there.'], solution: solDrug(p, set, c.id, d) });
      }
      var n2 = r.pick([3, 3, 4]), g2 = genes(r, n2), H, tries = 0, ctx = r.pick(CTX), pick;
      do { H = r.pick(all(g2)); pick = M.shuffle(r, H.order.map(function(x, i){ return i; })).slice(0, 2).sort(); ids = [H.order[pick[0]], H.order[pick[1]]]; p = mk(H.order, H.signs, ctx); set = setOf([[ids[0], r() < 0.3 ? 'on' : 'off'], [ids[1], r() < 0.3 ? 'on' : 'off']]); v = pair(p, set); } while((!v.like && r() < 0.9 || H.signs.indexOf(-1) < 0 && r() < 0.8) && tries++ < 60);
      ans = cls(look(p, set)); var L = ids[1], q = net(H, pick[1]);
      return base('double', { path: p, set: set, answer: ans, topic: EP, practice: '6', diff: 2, text: 'This is a path of switches. Now a cell has ' + words(set, ids) + '. What does it do?', todo: 'Choose, then watch the cell do it.', options: opts([['off', 'Always off'], ['on', 'Always on'], ['ok', 'On only with ' + ctx.sigw + ', as normal'], ['rev', 'On only without ' + ctx.sigw]]), hints: ['Start at the later of the two changes. Does it care what comes before it?', L + ' is ' + (set[L] === 'on' ? 'always on' : 'always off') + '. Follow the arrows from ' + L + ' to the end.'],
        solution: [L + ' comes later, and it is ' + (set[L] === 'on' ? 'always on' : 'always off') + ' whatever ' + ids[0] + ' does.', trace(H, pick[1], set[L] === 'on', ctx), v.like ? 'In a path of switches the pair looks like the LATER step.' : 'Here each change alone gives the same result, so this pair would not show the order.'] });
    },
    settle: function(r){
      for(var guard = 0; guard < 400; guard++){
        var g = genes(r, 3), ctx = r.pick(CTX), H = r.pick(all(g)), p = mk(H.order, H.signs, ctx), rows = [row(p, {})].concat(g.map(function(x){ return row(p, setOf([[x, 'off']])); }));
        if(H.signs.indexOf(-1) < 0) continue; var F = fits(g, rows).filter(function(h){ return h.order.join() !== H.order.join(); }); if(!F.length) continue;
        var h2 = r.pick(F), p2 = mk(h2.order, h2.signs, ctx), ex = []; [[0, 1], [0, 2], [1, 2]].forEach(function(q){ [['off', 'off'], ['on', 'off'], ['off', 'on']].forEach(function(z){ ex.push(setOf([[g[q[0]], z[0]], [g[q[1]], z[1]]])); }); });
        var yes = ex.filter(function(e){ return !same(look(p, e), look(p2, e)); }), no = ex.filter(function(e){ return same(look(p, e), look(p2, e)); }); if(!yes.length || no.length < 3) continue;
        var w = r.pick(yes), o = M.shuffle(r, [w].concat(M.shuffle(r, no).slice(0, 3))), two = M.shuffle(r, [H, h2]), P1 = mk(two[0].order, two[0].signs, ctx), P2 = mk(two[1].order, two[1].signs, ctx);
        return base('settle', { genes: g, ctx: ctx, rows: rows, two: two, exps: o, answer: key(w), topic: EP, practice: '3', diff: 3, text: ctx.who + ' Two paths, 1 and 2, both explain the dishes. Which cells would show you which path is right?', todo: 'Work out what each path predicts. You need cells where they differ.', options: o.map(function(e){ return { key: key(e), t: rowName(e), set: e }; }), hints: ['Where do the two paths put the genes in a different order? Test those genes.', 'The two changes must have opposite effects on their own.'],
          solution: ['Path 1 predicts ' + LOOKW[cls(look(P1, w))] + ' for “' + rowName(w) + '”. Path 2 predicts ' + LOOKW[cls(look(P2, w))] + '.', 'So one dish decides.', 'For the other three, both paths predict the same.'] });
      }
      throw new Error('settle: no problem found');
    },
    fault: function(r){
      var id = r.pick(['grow', 'ins', 'ins']), p = PATHS[id], c = r.pick(FAULTS[id]), set = setOf([c]), up = cls(look(p, set)) === 'on', dr = null;
      if(up && r() < 0.75) dr = r.pick(BLOTD[id].filter(function(d){ return !(d[1] === c[0] && (c[0] === 'Akt' || c[0] === 'ERK')); }));
      var B = blot(id, set, dr), sc = blot(id, {}), first = null; B.some(function(w, i){ if(w.v[0] !== sc[i].v[0] || w.v[1] !== sc[i].v[1]){ first = w; return true; } return false; });
      var sol = ['Every line above ' + first.name + ' is normal.', first.name + (first.lost ? ' is missing.' : ' is ' + (first.v[0] ? 'dark even without ' + p.sigw : 'faint even with ' + p.sigw) + '.') + (first.by ? ' ' + first.by : ''), 'The fault: ' + faultName(id, c) + '.'];
      if(first === B[0]) sol.shift();
      if(dr) sol.push(cap(dname(dr[0])) + ' blocks ' + nm(p, dr[1]) + '. ' + (run(p, setOf([c, [dr[1], 'off']]), true).out ? 'That is before the fault, so the last line stays dark.' : c[0] === dr[1] ? 'That is the faulty step itself, so the last line goes faint.' : c[0] === 'PTEN' && dr[1] === 'PI3K' ? 'Without new PIP3 there is nothing for PTEN to erase, so the last line goes faint.' : 'That is after the fault, so the last line goes faint.'));
      return base('fault', { path: id, set: set, drug: dr, blot: B, first: first.name, answer: c[0] + c[1], topic: id === 'grow' ? 'rtk-ras-mapk' : 'pi3k-akt', practice: '5', diff: 3, text: 'One step of this path is faulty. The blot shows the same cells without ' + p.sigw + (dr ? ', with it, and with it plus ' + dname(dr[0]) + ', which blocks ' + nm(p, dr[1]) : ' and with it') + '. Which fault explains it?', todo: 'Go down the blot. Find the first line that is wrong.', options: opts(FAULTS[id].filter(function(x){ return cls(look(p, setOf([x]))) === cls(look(p, set)) || x[0] === c[0]; }).map(function(x){ return [x[0] + x[1], faultName(id, x)]; })),
        hints: ['In normal cells every ' + (id === 'grow' ? '' : 'P or PIP3 ') + 'band is faint without ' + p.sigw + ' and dark with it.', 'The first wrong line is ' + first.name + '. ' + (first.by && !/^It/.test(first.by) ? 'What makes that mark?' : 'What does that say?')], solution: sol });
    },
    make: function(r){
      var T = tasks(), t = r.pick(T), p = PATHS[t.path], pt = t.start[0] === 'PTEN', S = cap(nm(p, t.start[0])), s1 = nm(p, t.start[0]), on = t.goal === 'on';
      var lock = t.lock ? ' Leave ' + nm(p, t.lock) + ' alone.' : '';
      return base('make', { path: t.path, set: setOf([t.start]), goal: t.goal, lock: [t.start[0]].concat(t.lock ? [t.lock] : []), way: setOf([t.start, t.ways[0]]), ways: t.ways, topic: t.path === 'grow' ? 'rtk-ras-mapk' : 'pi3k-akt', practice: '6', diff: 3, text: S + ' is ' + (t.start[1] === 'on' ? 'stuck on' : t.start[0] === 'PTEN' || t.start[0] === 'TSC' ? 'lost' : 'broken') + ' in this cell. Change ONE other step so that ' + p.outw + ' ' + (t.path === 'grow' ? 'stay ' + (on ? 'on' : 'off') : 'stays ' + (on ? 'fast' : 'slow')) + ', with or without ' + p.sigw + '.' + lock, todo: 'Tap a step to break it. Tap again to jam it on. Then check.',
        hints: [pt ? 'Without PTEN, PIP3 adds up. Stop it from being made, or change a later step.' : 'A change BEFORE ' + s1 + ' cannot help. ' + S + ' does not listen.', 'Try ' + nm(p, t.ways[0][0]) + '.'], solution: [pt ? 'Without PTEN, PIP3 adds up even when PI3K rests.' : S + ' is ' + (t.start[1] === 'on' ? 'always on' : 'always off') + ', so nothing before it matters.', (pt ? 'Stop PIP3 from being made, or act after it: ' : 'The new change has to act after it: ') + list(t.ways.map(function(w){ return nm(p, w[0]) + ' ' + (w[1] === 'on' ? 'stuck on' : 'broken'); })).replace(/ and ([^,]*)$/, ' or $1') + '.'] });
    }
  };
  var NUM = { 2: 'two', 3: 'three', 4: 'four' }, LOOKW = { on: 'always on', off: 'always off', ok: 'the normal response', rev: 'the reverse of normal' }, COLN = ['yellow', 'pink', 'brown', 'blue', 'green'], COLK = ['yel', 'pin', 'bro', 'blu', 'gre'];
  function mkE(g, cols){ return { id: 'genE', kind: 'enzyme', cmp: cols.map(function(c){ return { name: cap(COLN[c]), w: COLN[c], col: COLK[c] }; }), nodes: g.map(function(x){ return { id: x, name: x }; }) }; }
  function dname(d){ return d === 'MK-2206' ? d : d.toLowerCase(); }
  function laterOf(p, a, b){ return idx(p, a) > idx(p, b) ? a : b; }
  function words(set, ids){ return ids.map(function(g){ return set[g] === 'on' ? g + ' stuck on' : 'no ' + g; }).join(' and '); }
  function trace(H, i, on, ctx){ var t = [], v = on; for(var j = i + 1; j < H.signs.length; j++){ v = H.signs[j] > 0 ? v : !v; t.push(j < H.order.length ? H.order[j] + ' is ' + (v ? 'on' : 'off') : 'the output is ' + (v ? 'always on' : 'always off')); } return cap(list(t)) + '.'; }
  function solDrug(p, set, c, d){
    if(c === 'PTEN' && d[1] === 'PI3K') return ['PTEN erases PIP3, and PI3K makes it.', 'With PI3K blocked there is no new PIP3, so there is nothing left to erase.', 'Akt stays off, TSC blocks mTORC1, and protein making is slow.'];
    var L = laterOf(p, c, d[1]), n = nm(p, L), R = run(p, set, true); return [cap(n) + ' comes later, and it is ' + (set[L] === 'on' ? 'always on' : 'always off') + '.', 'From ' + n + ' on, ' + nm(p, L === c ? d[1] : c) + ' no longer matters.', (L === c ? 'The drug acts before the fault, so it cannot help. ' : 'The drug acts after the fault, so it works. ') + cap(p.outw) + (p.id === 'grow' ? ' are ' : ' is ') + (R.out ? p.on : p.off) + '.'];
  }

  /* ---- blots: each line shows one mark, without and with the signal. A step that "cannot work" is there, but never switches on */
  var FAULTS = { grow: [['R', 'off'], ['Ras', 'off'], ['Raf', 'off'], ['MEK', 'off'], ['ERK', 'off'], ['R', 'on'], ['Ras', 'on'], ['Raf', 'on'], ['MEK', 'on'], ['ERK', 'on']], ins: [['R', 'off'], ['PI3K', 'off'], ['Akt', 'off'], ['mTOR', 'off'], ['R', 'on'], ['PI3K', 'on'], ['PTEN', 'off'], ['Akt', 'on'], ['TSC', 'off'], ['mTOR', 'on']] };
  function faultName(id, x){ var n = node(PATHS[id], x[0]).name; return x[0] === 'PTEN' || x[0] === 'TSC' ? 'Lost ' + n : x[1] === 'on' ? n + ' stuck on' : n + ' that cannot switch on'; }
  var BLOTD = { grow: [['Erlotinib', 'R'], ['Ulixertinib', 'ERK']], ins: DRUGS.ins };
  function blot(id, set, dr){ // v: [without the signal, with it, with it and a drug]
    var p = PATHS[id], a = run(p, set, false).act, b = run(p, set, true).act, sd = {}; for(var k0 in set) sd[k0] = set[k0]; if(dr) sd[dr[1]] = 'off'; var c = run(p, sd, true).act, L = id === 'grow' ? [['P-receptor', 'R', 'The receptor marks itself.'], ['Ras with GTP', 'Ras', ''], ['P-MEK', 'Raf', 'Raf puts the P on MEK.'], ['P-ERK', 'MEK', 'MEK puts the P on ERK.'], ['P-RSK', 'ERK', 'ERK puts the P on RSK.']] : [['P-receptor', 'R', 'The receptor marks itself.'], ['PTEN protein', 'PTEN', ''], ['PIP3', 'pip3', 'PI3K makes PIP3, and PTEN erases it.'], ['P-Akt', 'Akt', 'It shows an Akt that is switched on.'], ['TSC2 protein', '-TSC', ''], ['P-S6K', 'mTOR', 'mTORC1 puts the P on S6K.']];
    return L.map(function(w){ var prot = / protein$/.test(w[0]), k = w[1].replace('-', ''), v = prot ? [set[k] !== 'off', set[k] !== 'off'] : [!!a[k], !!b[k]]; if(dr) v.push(prot ? v[0] : !!c[k]); return { name: w[0], v: v, by: w[2], prot: prot, lost: prot && !v[0] }; });
  }

  /* ---- Change the cell: every start, goal and locked step that leaves at least one right answer and one trap */
  var TK = null;
  function moves(p){ var o = []; p.nodes.forEach(function(n){ o.push([n.id, 'off']); if(!n.side) o.push([n.id, 'on']); }); return o; }
  function tasks(){
    if(TK) return TK; TK = []; ['grow', 'ins'].forEach(function(id){ var p = PATHS[id]; moves(p).forEach(function(s){ var now = cls(look(p, setOf([s]))), goal = now === 'on' ? 'off' : 'on'; [null].concat(p.nodes.map(function(n){ return n.id; })).forEach(function(k){
      if(k === s[0]) return; var ways = moves(p).filter(function(m){ return m[0] !== s[0] && m[0] !== k && cls(look(p, setOf([s, m]))) === goal; }), without = moves(p).filter(function(m){ return m[0] !== s[0] && cls(look(p, setOf([s, m]))) === goal; });
      if(!ways.length || k && ways.length === without.length) return; TK.push({ path: id, start: s, goal: goal, lock: k, ways: ways }); }); }); }); return TK;
  }

  function generate(r, type){ var t = type && GEN[type] ? type : r.pick(['order', 'order', 'tell', 'double', 'double', 'settle', 'fault', 'make']); return GEN[t](r); }
  function txt(l){ return LOOKW[cls(l)]; }
  /* answer: an option's key; order: { order: [ids or null], signs: [1 | -1] }; make: a set */
  function check(p, a){
    if(p.type === 'order'){
      if(!a || a.order.some(function(x){ return !x; })) return { ok: false, blank: true, why: ['Place every gene first.'] };
      var h = mk(a.order, a.signs, p.ctx), bad = []; p.rows.forEach(function(w, i){ var l = look(h, w.set); if(!same(l, w.look)) bad.push({ i: i, look: l }); });
      if(!bad.length) return { ok: true, why: [] };
      var b = bad[0], w = p.rows[b.i]; return { ok: false, bad: bad, why: [(w.name === 'Normal' ? 'Normal cells' : '“' + w.name + '”') + ': your path gives ' + txt(b.look) + ', the dishes show ' + txt(w.look) + '.'] };
    }
    if(p.type === 'make'){
      var P = PATHS[p.path], extra = changed(P, a).filter(function(k){ return a[k] !== p.set[k]; }), kept = Object.keys(p.set).every(function(k){ return a[k] === p.set[k]; });
      if(!extra.length) return { ok: false, blank: true, why: ['Change one step on the picture first.'] };
      if(!kept || extra.some(function(k){ return p.lock.indexOf(k) >= 0; })) return { ok: false, why: ['That step has to stay as it was.'] };
      if(extra.length > 1) return { ok: false, why: ['Change only one step. Mend the others.'] };
      var c = cls(look(P, a)); if(c === p.goal) return { ok: true, why: [] };
      var s0 = Object.keys(p.set)[0], x = extra[0], before = idx(P, x) < idx(P, s0) && !(s0 === 'PTEN' && x === 'PI3K'); return { ok: false, why: [before && s0 === 'PTEN' ? 'Even a resting PI3K makes a little PIP3. Without PTEN it adds up.' : before ? cap(nm(P, x)) + ' acts before ' + nm(P, s0) + ', and ' + nm(P, s0) + ' does not listen to it.' : 'Now ' + P.outw + (P.id === 'grow' ? ' are ' : ' is ') + (c === 'on' ? 'always ' + P.on : c === 'off' ? 'always ' + P.off : 'still set by ' + P.sigw) + '.'] };
    }
    if(a == null || a === '') return { ok: false, blank: true, why: ['Choose an answer first.'] };
    if(a === p.answer) return { ok: true, why: [] };
    var o = p.options.filter(function(q){ return q.key === a; })[0]; if(!o) return { ok: false, blank: true, why: ['Choose an answer first.'] };
    return { ok: false, why: [WHY[p.type](p, a, o)] };
  }
  var WHY = {
    tell: function(p, a){
      var last = p.rows[3]; if(a === 'no') return p.enz ? 'They can. Compare the last row with the two single losses.' : 'They can. The last row looks like only one of the single changes.';
      if(!last) return 'That is a guess. No cells here have both changes at once.';
      if(p.answer === 'no') return 'If ' + (a === p.genes[0] ? p.genes[1] : p.genes[0]) + ' acted first, the dishes would look exactly the same.';
      return p.enz ? 'Then the pair would pile up ' + COLN[p.rows[1 + p.genes.indexOf(a)].pile] + ', the material in front of ' + a + '.' : 'Then ' + (p.genes[0] === a ? p.genes[1] : a === p.genes[1] ? p.genes[0] : '') + ' would act last, and the pair would look like ' + p.rows[1 + (1 - p.genes.indexOf(a))].name.replace(/^No /, 'no ') + ' alone.';
    },
    double: function(p, a){
      var P = typeof p.path === 'string' ? PATHS[p.path] : p.path, v = pair(P, p.set);
      if(P.kind === 'enzyme'){ if(String(v.lb) === a && v.lb !== v.both) return 'That is what no ' + v.b + ' alone gives. Does any material still reach ' + v.b + '?'; return +a > v.both ? +a === P.nodes.length ? 'Two enzymes of the chain are missing. The product cannot be made.' : 'The chain is blocked before ' + P.cmp[+a].w + ' can be made.' : 'The enzyme that uses ' + P.cmp[+a].w + ' still works, so it does not pile up.'; }
      var u = v.like === v.a ? v.b : v.a, lu = v.like === v.a ? v.lb : v.la; if(v.like && cls(lu) === a) return 'That is what ' + (nm(P, u) + (p.set[u] === 'on' ? ' stuck on' : ' broken')) + ' alone gives. ' + (P.id === 'ins' && v.a === 'PI3K' && v.b === 'PTEN' ? 'Is there any PIP3 left to erase?' : 'What does the later step make of it?');
      return a === 'ok' || a === 'rev' ? 'One step no longer listens, so the signal cannot matter.' : 'Follow the arrows from the later change to the end, one by one.';
    },
    settle: function(p, a, o){ var q = mk(p.two[0].order, p.two[0].signs, p.ctx); return 'Both paths predict ' + txt(look(q, o.set)) + ' for these cells. They would not tell you anything.'; },
    fault: function(p, a){
      var P = PATHS[p.path], x = FAULTS[p.path].filter(function(f){ return f[0] + f[1] === a; })[0], B = blot(p.path, setOf([x]), p.drug), d = null; B.some(function(w, i){ if(w.v[0] !== p.blot[i].v[0] || w.v[1] !== p.blot[i].v[1] || w.v[2] !== p.blot[i].v[2]){ d = [w, p.blot[i]]; return true; } return false; }); if(!d) return 'Compare the blot line by line.';
      var s = function(w){ return w.prot ? w.v[0] ? 'there' : 'missing' : w.v[0] ? 'dark in both lanes' : w.v[1] ? 'dark only with ' + P.sigw : 'faint in both lanes'; }; return 'Then ' + d[0].name + ' would be ' + s(d[0]) + '. Here it is ' + s(d[1]) + '.';
    }
  };

  M.register('signalingLab', { PATHS: PATHS, DRUGS: DRUGS, CTX: CTX, TYPES: TYPES, FAULTS: FAULTS, LOOKW: LOOKW, COLN: COLN, run: run, look: look, cls: cls, flow: flow, pair: pair, chain: chain, changed: changed, node: node, idx: idx, mk: mk, mkE: mkE, all: all, fits: fits, net: net, rowName: rowName, only: only, state: state, blot: blot, tasks: tasks, faultName: faultName, nm: nm, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
