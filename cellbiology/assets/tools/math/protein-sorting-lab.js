/* Protein Sorting Lab, the model and the problems (docs/tools-v2-protein-sorting-lab-brief.md): CelMath.proteinSortingLab.
   Pure functions, no DOM. OWNED BY THIS TOOL ONLY.

   A PROTEIN is four places in a chain, from its start (N) to its end (C): { s, a, b, e }, each null or the id of a signal.
   route(p, broken) follows it through the cell and is the only place that decides where it goes. The rules (sources in the brief):
     1 the ER signal is read by SRP while the chain is still being made, so it wins over every signal read later
     2 the ER signal and the mitochondrial signal are only offered at the start, the lysosome patch only inside
     3 KDEL and SKL work only as the very end of the chain; nuclear signals work anywhere
     4 KDEL and the lysosome patch are read inside the ER and Golgi, so they do nothing without an ER signal;
       signals read in the cytosol do nothing for a protein that is inside the ER
     5 two signals that compete after the chain is finished (or KDEL with the lysosome patch) have no general answer: open
   membrane(m) decides the topology: each hydrophobic stretch crosses once, so the sides alternate. */
(function(G){
  'use strict';
  var M = G.CelMath; if(!M) return;
  var SLOTS = ['s', 'a', 'b', 'e'], PLACE = { s: 'at the start', a: 'inside the chain', b: 'inside the chain', e: 'at the end' };
  var SIG = {
    er: { name: 'ER signal', short: 'ER signal', word: 'an ER signal', at: ['s'], home: 's', what: 'hydrophobic stretch at the start', cut: true },
    mt: { name: 'Mitochondrial signal', short: 'Mito signal', word: 'a mitochondrial signal', at: ['s'], home: 's', what: 'helix with positive charges on one side', cut: true },
    nls: { name: 'Nuclear import (NLS)', short: 'NLS', word: 'a nuclear import signal (NLS)', at: ['s', 'a', 'b', 'e'], home: 'a', what: 'patch of lysine and arginine' },
    nes: { name: 'Nuclear export (NES)', short: 'NES', word: 'a nuclear export signal (NES)', at: ['s', 'a', 'b', 'e'], home: 'b', what: 'spaced hydrophobic amino acids' },
    patch: { name: 'Lysosome patch', short: 'Lysosome', word: 'a lysosome patch', at: ['a', 'b'], home: 'b', what: 'surface patch that gets the mannose 6-phosphate tag' },
    kdel: { name: 'KDEL', short: 'KDEL', word: 'KDEL', at: ['s', 'a', 'b', 'e'], home: 'e', what: 'the last four amino acids' },
    skl: { name: 'SKL', short: 'SKL', word: 'SKL', at: ['s', 'a', 'b', 'e'], home: 'e', what: 'the last three amino acids' }
  };
  var ORDER = ['er', 'kdel', 'patch', 'nls', 'nes', 'mt', 'skl'];
  var DEST = {
    cyt: 'the cytosol', nuc: 'the nucleus', both: 'nucleus and cytosol, back and forth', mat: 'the mitochondrial matrix', px: 'a peroxisome', er: 'the ER', out: 'outside the cell', lys: 'a lysosome',
    ribo: 'on the ribosome, unfinished', ves: 'vesicles under the cell surface'
  };
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function has(p, id){ return SLOTS.some(function(k){ return p[k] === id; }); }
  function make(o){ var p = { s: null, a: null, b: null, e: null }; for(var k in o || {}) p[k] = o[k]; return p; }
  function legal(p){ return SLOTS.every(function(k){ return !p[k] || SIG[p[k]].at.indexOf(k) >= 0; }); }

  /* ---- the parts of the cell that can be broken */
  var PARTS = [
    { id: 'srp', the: 'SRP', name: 'SRP', job: 'finds the ER signal on the growing chain' },
    { id: 'sr', the: 'the SRP receptor', name: 'SRP receptor', job: 'takes SRP and its ribosome to the ER membrane' },
    { id: 'copii', the: 'the COPII coat', name: 'COPII coat', job: 'shapes the vesicles that leave the ER' },
    { id: 'kdelr', the: 'the KDEL receptor', name: 'KDEL receptor', job: 'brings escaped ER proteins back from the Golgi' },
    { id: 'tag', the: 'the tagging enzyme', name: 'Tagging enzyme', job: 'starts the mannose 6-phosphate tag in the Golgi' },
    { id: 'snare', the: 'the surface SNAREs', pl: true, name: 'Surface SNAREs', job: 'fuse vesicles with the cell surface' },
    { id: 'imp', the: 'importin', name: 'Importin', job: 'carries NLS proteins into the nucleus' },
    { id: 'exp', the: 'exportin', name: 'Exportin', job: 'carries NES proteins out of the nucleus' },
    { id: 'tom', the: 'the TOM complex', name: 'TOM complex', job: 'is the gate in the outer mitochondrial membrane' },
    { id: 'pex', the: 'the SKL receptor', name: 'SKL receptor', job: 'binds SKL and brings the protein to a peroxisome' }
  ];
  function low(t){ return /^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function part(id){ return PARTS.filter(function(x){ return x.id === id; })[0]; }

  /* route(p, broken) -> { dest, steps: [{ id, name, at }], chain (for the cause line), why, open, unread: [ids], cut: id|null }
     steps[0] is always the ribosome: every one of these proteins starts in the cytosol. */
  function route(p, broken){
    var er = p.s === 'er', mt = p.s === 'mt', nls = has(p, 'nls'), nes = has(p, 'nes'), patch = has(p, 'patch'), kdel = p.e === 'kdel', skl = p.e === 'skl', st = [{ id: 'make', name: 'Made in the cytosol', short: 'Made' }], ch = [], used = [];
    function step(id, name, short){ st.push({ id: id, name: name, short: short || name }); }
    function out(dest, why, o){ o = o || {}; var un = SLOTS.map(function(k){ return p[k]; }).filter(function(x, i, l){ return x && used.indexOf(x) < 0 && l.indexOf(x) === i; }); return { dest: dest, steps: st, chain: ch.concat([{ t: o.end || cap(DEST[dest]), role: o.role || 'end' }]), why: why, open: !!o.open, stuck: !!o.stuck, unread: un, cut: o.cut || null, routes: o.routes || null }; }
    function stuck(dest, why, end, o){ o = o || {}; o.stuck = true; o.role = 'bad'; o.end = end; return out(dest, why, o); }
    if(er){
      used.push('er'); ch.push({ t: 'ER signal', role: 'er' });
      if(broken === 'srp'){ ch.push({ t: 'no SRP', role: 'bad' }); step('stay', 'Stays in the cytosol', 'Cytosol'); return stuck('cyt', 'Without SRP nothing brings this ribosome to the ER. The protein is finished in the cytosol.', 'Finished in the cytosol'); }
      step('srp', 'SRP binds', 'SRP'); ch.push({ t: 'SRP, while it is made', role: 'plain' });
      if(broken === 'sr'){ ch.push({ t: 'no SRP receptor', role: 'bad' }); return stuck('ribo', 'SRP holds translation back and has nowhere to deliver the ribosome. The protein is not finished.', 'Stuck on the ribosome'); }
      step('enter', 'Into the ER', 'ER'); ch.push({ t: 'ER', role: 'kdel' });
      if(kdel && patch){ used.push('kdel', 'patch'); return out('er', 'Both signals are read in the Golgi, and there is no general rule for which one wins. One protein was tested: cathepsin D with KDEL stayed in the ER.', { open: true, cut: 'er', end: 'No general answer', role: 'open', routes: ['er', 'lys'] }); }
      if(kdel) used.push('kdel');
      if(patch) used.push('patch');
      if(broken === 'copii'){ ch.push({ t: 'no COPII', role: 'bad' }); return stuck('er', kdel ? 'It belongs in the ER, so little changes.' : 'No vesicles leave the ER, so the protein piles up there.', kdel ? 'Stays in the ER' : 'Piles up in the ER', { cut: 'er' }); }
      step('golgi', 'Golgi'); ch.push({ t: 'Golgi', role: 'plain' });
      if(kdel){
        if(broken === 'kdelr'){ ch.push({ t: 'no KDEL receptor', role: 'bad' }); step('out', 'Out of the cell', 'Outside'); return stuck('out', 'Nothing in the Golgi catches it, so it leaves the cell little by little.', 'Leaks out of the cell', { cut: 'er' }); }
        step('back', 'Sent back to the ER', 'Back'); ch.push({ t: 'KDEL', role: 'kdel' });
        return out('er', 'KDEL does not hold it in the ER. If it slips out, a receptor in the Golgi sends it back.', { cut: 'er', end: 'Back in the ER' });
      }
      if(patch){
        if(broken === 'tag'){ ch.push({ t: 'no tag', role: 'bad' }); step('out', 'Out of the cell', 'Outside'); return stuck('out', 'Without the tag, the enzyme is treated like any other secreted protein.', 'Secreted by mistake', { cut: 'er' }); }
        step('lys', 'Lysosome'); ch.push({ t: 'mannose 6-phosphate tag', role: 'patch' });
        return out('lys', 'An enzyme in the Golgi reads the patch and adds the tag. A receptor sorts by the tag.', { cut: 'er' });
      }
      if(broken === 'snare'){ ch.push({ t: 'no fusion', role: 'bad' }); step('ves', 'Vesicle under the surface', 'Vesicle'); return stuck('ves', 'Vesicles reach the cell surface and cannot fuse with it.', 'Piles up in vesicles', { cut: 'er' }); }
      step('out', 'Out of the cell', 'Outside'); var late = ['nls', 'nes', 'skl'].filter(function(x){ return has(p, x); })[0];
      return out('out', late ? 'The ER signal is read first, while the chain is being made. ' + SIG[late].short + ' is only read in the cytosol, and this protein never gets there.' : has(p, 'kdel') ? 'KDEL works only as the very end of the chain. Here nothing calls the protein back.' : 'With no further signal, a protein that entered the ER is carried on and out.', { cut: 'er' });
    }
    if(mt){
      used.push('mt'); ch.push({ t: 'mitochondrial signal', role: 'mt' });
      var riv = nls ? 'nls' : skl ? 'skl' : null;
      if(riv){ used.push(riv); step('stay', 'Finished in the cytosol', 'Finished'); return out('cyt', riv === 'nls' ? 'Both signals are read after the protein is finished, and there is no general rule for which one wins. The worm protein ATFS-1 has both. It goes to mitochondria, and to the nucleus when import there is slow.' : 'Both signals are read after the protein is finished, and there is no general rule for which one wins. Some real proteins with both end up in both places.', { open: true, end: 'No general answer', role: 'open', routes: ['mat', riv === 'nls' ? 'nuc' : 'px'] }); }
      ch.push({ t: 'finished, kept unfolded', role: 'plain' }); step('stay', 'Finished, kept loose', 'Finished');
      if(broken === 'tom'){ ch.push({ t: 'no TOM', role: 'bad' }); return stuck('cyt', 'The gate in the outer membrane is gone. The protein stays in the cytosol with its signal still on.', 'Stays in the cytosol'); }
      step('tom', 'Threaded through two gates', 'Two gates'); ch.push({ t: 'TOM and TIM23', role: 'plain' });
      return out('mat', 'The finished chain is threaded through both membranes. Inside, the signal is cut off and the protein folds.', { cut: 'mt' });
    }
    if(nls && skl){ used.push('nls', 'skl'); ch.push({ t: 'NLS', role: 'nls' }, { t: 'SKL', role: 'skl' }); step('stay', 'Finished in the cytosol', 'Finished'); return out('cyt', 'Both signals are read after the protein is finished, and there is no general rule for which one wins. Some plant proteins that end in a peroxisomal signal are found in the nucleus as well.', { open: true, end: 'No general answer', role: 'open', routes: ['nuc', 'px'] }); }
    step('stay', 'Finished and folded', 'Finished');
    if(nls){
      used.push('nls'); ch.push({ t: 'NLS', role: 'nls' });
      if(broken === 'imp'){ if(nes) used.push('nes'); ch.push({ t: 'no importin', role: 'bad' }); return stuck('cyt', 'Nothing carries it through the pore. It is too large to slip through alone.', 'Stays in the cytosol'); }
      ch.push({ t: 'importin', role: 'plain' }); step('nuc', 'Into the nucleus, folded', 'Nucleus');
      if(nes){ used.push('nes');
        if(broken === 'exp'){ ch.push({ t: 'no exportin', role: 'bad' }); return stuck('nuc', 'It still gets in and can no longer get out, so it piles up in the nucleus.', 'Trapped in the nucleus'); }
        ch.push({ t: 'NES', role: 'nes' }, { t: 'exportin', role: 'plain' }); step('exit', 'Back to the cytosol', 'Out again');
        return out('both', 'It has a ticket in and a ticket out, so it keeps going round. How much is on each side depends on the two signals.', { end: 'In and out of the nucleus' }); }
      return out('nuc', 'Importin carries the folded protein through a pore. The signal stays on.');
    }
    if(skl){
      used.push('skl'); ch.push({ t: 'SKL', role: 'skl' });
      if(broken === 'pex'){ ch.push({ t: 'no receptor', role: 'bad' }); return stuck('cyt', 'Nothing reads SKL, so the protein stays in the cytosol.', 'Stays in the cytosol'); }
      ch.push({ t: 'SKL receptor', role: 'plain' }); step('px', 'Into a peroxisome, folded', 'Peroxisome');
      return out('px', 'The receptor brings the folded protein into the peroxisome. SKL is not cut off.');
    }
    ch.push({ t: 'no signal that is read', role: 'plain' });
    var w = has(p, 'kdel') ? (p.e === 'kdel' ? 'KDEL is read in the Golgi. Without an ER signal this protein never gets there.' : 'KDEL works only at the very end, and only for a protein that entered the ER.') : patch ? 'The lysosome patch is read in the Golgi. Without an ER signal this protein never gets there.' : has(p, 'skl') ? 'SKL works only as the very end of the chain.' : nes ? 'An export signal takes a protein out of the nucleus. This one is too large to get in by itself.' : 'No signal is needed to stay in the cytosol. It is where the protein was made.';
    return out('cyt', w, { end: 'Stays in the cytosol' });
  }

  /* ---- the proteins of the "Break a part" cell */
  var CARGO = [
    { id: 'sec', name: 'Secreted', like: 'a hormone', p: make({ s: 'er' }) }, { id: 'erp', name: 'ER helper', like: 'a chaperone of the ER', p: make({ s: 'er', e: 'kdel' }) }, { id: 'lyso', name: 'Lysosomal enzyme', like: 'a lysosomal enzyme', p: make({ s: 'er', b: 'patch' }) },
    { id: 'nucl', name: 'Nuclear', like: 'a nuclear enzyme', p: make({ a: 'nls' }) }, { id: 'shut', name: 'Shuttling', like: 'a regulator with NLS and NES', p: make({ a: 'nls', b: 'nes' }) }, { id: 'mito', name: 'Mitochondrial', like: 'an enzyme of the matrix', p: make({ s: 'mt' }) }, { id: 'pero', name: 'Peroxisomal', like: 'a peroxisomal enzyme', p: make({ e: 'skl' }) }
  ];
  function cargo(id){ return CARGO.filter(function(x){ return x.id === id; })[0]; }
  // { cargo id: { dest, home, moved } }
  function cell(broken){ var o = {}; CARGO.forEach(function(c){ var h = route(c.p).dest, r = route(c.p, broken); o[c.id] = { dest: r.dest, home: h, moved: r.dest !== h, why: r.why }; }); return o; }
  var BRK = {
    srp: 'Proteins with an ER signal are now finished in the cytosol. All other routes still work.', sr: 'SRP still stops the ribosomes and cannot deliver them. Proteins with an ER signal are not finished.', copii: 'Nothing leaves the ER, so secreted proteins and lysosomal enzymes pile up in it.', kdelr: 'ER helpers that slip out are no longer brought back. They leak out of the cell.', tag: 'Lysosomal enzymes get no tag and are secreted. People with I-cell disease have this fault.', snare: 'Vesicles with secreted proteins pile up under the cell surface.', imp: 'Everything that needs an NLS to enter the nucleus now stays outside.', exp: 'The shuttling protein still gets in and cannot get out. The drug leptomycin B does this.', tom: 'Proteins for the matrix stay in the cytosol, with their signal still on.', pex: 'Proteins that end in SKL stay in the cytosol. Peroxisomes are left without them.'
  };

  /* ================================================================ membrane proteins
     m: { cut: a signal at the start that is cut off, n: hydrophobic stretches after it, plus: 'before' | 'after' the first stretch }
     loops: the side of each part between crossings, first to last, 'cyt' or 'lum'. */
  function membrane(m){
    var n = m.n, enters = !!m.cut || n > 0, side = m.cut ? 'lum' : n === 0 ? 'cyt' : m.plus === 'after' ? 'lum' : 'cyt', loops = [side], kinds = [], i;
    for(i = 0; i < n; i++){ kinds.push(!m.cut && i === 0 ? 'anchor' : side === 'cyt' ? 'start' : 'stop'); side = side === 'cyt' ? 'lum' : 'cyt'; loops.push(side); }
    return { enters: enters, loops: loops, kinds: kinds, N: loops[0], C: loops[n], n: n };
  }
  var SIDE = { cyt: 'in the cytosol', lum: 'inside the ER' };
  function memWhy(m){
    var x = membrane(m); if(!x.enters) return 'With no signal and no hydrophobic stretch, the ribosome never goes to the ER.';
    if(m.n === 0) return 'The signal started the transfer and was cut off. Nothing stopped it, so the whole protein is inside the ER.';
    if(m.n === 1) return m.cut ? 'The cut signal started the transfer. The stretch stopped it and stays in the membrane.' : 'The stretch brings the ribosome to the ER and stays in the membrane. The side with more positive charges, here the ' + (m.plus === 'after' ? 'end' : 'start') + ', stays in the cytosol.';
    return 'Each stretch crosses once, so the sides alternate. ' + m.n + ' stretches, ' + (m.n % 2 ? 'an odd number: the two ends are on opposite sides.' : 'an even number: both ends are on the same side.');
  }

  /* ================================================================ Find the signal
     Five pieces, A to E. A piece can be needed (cut it out and the protein no longer arrives) and it can be enough (joined to a
     neutral protein it brings that one along). kinds: one = one signal; prop = also a piece the fold needs; two = two copies. */
  var PIECES = ['A', 'B', 'C', 'D', 'E'];
  function mystery(r, o){
    o = o || {}; var to = o.to || r.pick(['nuc', 'mat', 'px']), kind = o.kind || r.pick(to === 'nuc' ? ['one', 'prop', 'two'] : ['one', 'prop', 'prop']), sig = to === 'mat' ? [0] : to === 'px' ? [4] : [r.int(0, 4)], prop = null, k;
    if(kind === 'two'){ do k = r.int(0, 4); while(k === sig[0]); sig.push(k); sig.sort(); }
    if(kind === 'prop'){ do prop = r.int(0, 4); while(sig.indexOf(prop) >= 0); }
    return { to: to, kind: kind, sig: sig, prop: prop };
  }
  // the protein without piece i: does it still arrive? and the neutral protein with piece i
  function without(q, i){ return q.prop !== i && q.sig.some(function(k){ return k !== i; }); }
  function alone(q, i){ return q.sig.indexOf(i) >= 0; }
  function verdict(q, i, cutDone, gfpDone){
    var n = cutDone ? !without(q, i) : null, e = gfpDone ? alone(q, i) : null, L = 'Piece ' + PIECES[i];
    if(n === null && e === null) return ''; if(e === null) return L + (n ? ' is needed. Is it the signal? Join it to GFP.' : ' is not needed: the protein still arrives. It could still be a second copy of the signal.');
    if(n === null) return L + (e ? ' is enough: it brings GFP along. It is a sorting signal.' : ' is not enough: GFP stays in the cytosol.');
    return L + (n && e ? ' is needed and enough. It is the signal.' : n ? ' is needed but not enough. The protein may misfold without it, for example. It is not the signal.' : e ? ' is enough but not needed. It is a signal, and there must be another one.' : ' is neither needed nor enough.');
  }

  /* ================================================================ problems */
  var TYPES = [{ value: 'where', label: 'Where does it go?' }, { value: 'signal', label: 'Needed or enough?' }, { value: 'broken', label: 'What is broken?' }, { value: 'membrane', label: 'Membrane proteins' }, { value: 'route', label: 'Made where, moved how' }];
  function base(type, topic, practice, level, diff, o){ o.type = type; o.topic = topic; o.practice = practice; o.level = level; o.diff = diff; return o; }
  function choice(r, list){ return M.shuffle(r, list).map(function(x){ return { key: x[0], t: x[1], why: x[2] || '' }; }); }
  function comma(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function plural(n, w){ return n + ' ' + w + (n === 1 ? '' : 's'); }
  function dec(x){ return String(Math.round(x * 10) / 10); }
  function list(l){ return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
  // a protein in words, read from its start to its end
  function tell(p){ var o = []; if(p.s) o.push(SIG[p.s].word + ' at the start'); ['a', 'b'].forEach(function(k){ if(p[k]) o.push(SIG[p[k]].word + ' inside the chain'); }); if(p.e) o.push(SIG[p.e].word + ' at the very end'); return o.length ? list(o) : 'no sorting signal'; }
  function same(p, q){ return SLOTS.every(function(k){ return p[k] === q[k]; }); }
  function anyProtein(r, dense){ // every legal protein can come up; most have one to three signals
    for(;;){ var p = make(); SLOTS.forEach(function(k){ if(r() < (dense || 0.52)) p[k] = r.pick(ORDER.filter(function(x){ return SIG[x].at.indexOf(k) >= 0; })); }); var l = SLOTS.map(function(k){ return p[k]; }).filter(Boolean); if(l.length > 3 || new Set(l).size !== l.length) continue; return p; }
  }
  function settled(r, f){ for(var i = 0; i < 4000; i++){ var p = anyProtein(r), w = route(p); if(!w.open && (!f || f(p, w))) return p; } throw new Error('protein-sorting-lab: no protein found'); }
  // why a wrong place is wrong for this protein
  function notThere(p, d){
    var w = route(p), er = p.s === 'er';
    if(d === 'cyt') return er ? 'The ER signal takes it into the ER while it is being made.' : p.s === 'mt' ? 'The mitochondrial signal at its start is read once it is finished.' : 'It has a signal that is read in the cytosol: ' + SIG[w.dest === 'px' ? 'skl' : 'nls'].short + '.';
    if(d === 'nuc') return er && has(p, 'nls') ? 'The ER signal is read first, while the chain is made. Then the NLS is inside the ER, where importin is not.' : w.dest === 'both' ? 'It gets in, and its NES takes it out again.' : has(p, 'nls') ? 'Another signal is read here.' : 'That takes an NLS. This protein has none.';
    if(d === 'both') return has(p, 'nls') && has(p, 'nes') ? 'Both signals are there, but the ER signal is read first.' : 'That takes an import signal and an export signal, both read in the cytosol and nucleus.';
    if(d === 'mat') return 'That takes a mitochondrial signal at the start.';
    if(d === 'px') return p.e === 'skl' ? 'SKL is read in the cytosol. The ER signal is read earlier, and the protein never gets there.' : has(p, 'skl') ? 'SKL works only at the very end of the chain.' : 'That takes SKL at the very end.';
    if(d === 'er') return p.e === 'kdel' ? 'KDEL only calls back proteins that entered the ER. Look at the start of this one.' : has(p, 'kdel') ? 'KDEL works only at the very end of the chain.' : er ? 'It enters the ER, but nothing calls it back. It moves on.' : 'Nothing takes this protein into the ER.';
    if(d === 'out') return er ? (p.e === 'kdel' ? 'KDEL at its end calls it back from the Golgi.' : 'It has a patch that is read in the Golgi. That sends it elsewhere.') : 'Secreted proteins first enter the ER. That takes an ER signal at the start.';
    if(d === 'lys') return has(p, 'patch') ? 'The patch is read in the Golgi. Look at the start: does this protein get there?' : 'That takes the lysosome patch, and an ER signal to reach the Golgi.';
    return 'Follow it from the ribosome.';
  }
  var ENDS = ['cyt', 'nuc', 'both', 'mat', 'px', 'er', 'out', 'lys'];
  function endName(d){ return { cyt: 'In the cytosol', nuc: 'In the nucleus', both: 'In and out of the nucleus', mat: 'In the mitochondrial matrix', px: 'In a peroxisome', er: 'In the ER', out: 'Outside the cell', lys: 'In a lysosome', ribo: 'Unfinished, on ribosomes', ves: 'In vesicles under the cell surface' }[d]; }
  function tempting(p){ var o = []; if(p.s === 'er') o.push('out', 'er'); if(has(p, 'nls')) o.push('nuc'); if(has(p, 'nes')) o.push('both'); if(has(p, 'skl')) o.push('px'); if(has(p, 'kdel')) o.push('er', 'out'); if(has(p, 'patch')) o.push('lys'); if(p.s === 'mt') o.push('mat'); o.push('cyt'); return o; }
  function places(r, p, n){ var k = route(p).dest, l = [k]; tempting(p).concat(M.shuffle(r, ENDS)).forEach(function(d){ if(l.length < (n || 4) && l.indexOf(d) < 0) l.push(d); }); return choice(r, l.map(function(d){ return [d, endName(d), d === k ? '' : notThere(p, d)]; })); }
  function topicOf(p, w){ return w.dest === 'nuc' || w.dest === 'both' ? 'nuclear-transport' : w.dest === 'mat' ? 'mitochondrial-import' : p.s === 'er' ? 'er-translocation' : 'sorting-signals'; }

  var WHERE = {
    place: function(r){
      var want = r.pick(['out', 'out', 'er', 'lys', 'cyt', 'cyt', 'nuc', 'both', 'mat', 'px']), p = settled(r, function(q, w){ return w.dest === want && (w.unread.length || r() < 0.35); }), w = route(p), one = !w.unread.length;
      return base('where', topicOf(p, w), '1', 'apply', one ? 1 : 2, { sub: 'place', p: p, text: 'A large protein has ' + tell(p) + '. Where does it end up?', todo: 'Its chain is drawn over the cell. Follow it from the ribosome.', options: places(r, p), answer: w.dest,
        hints: ['Read the start of the chain first. An ER signal is read before the protein is finished.', p.s === 'er' ? 'It enters the ER. What is read inside the ER and the Golgi?' : 'It is finished in the cytosol. Which of its signals is read there?'], solution: solve(p, w) });
    },
    edit: function(r){
      var p, q, w, v, k, x, how, g = 0; do { p = settled(r); w = route(p); q = make(p); how = r.pick(['drop', 'drop', 'add', 'end']); if(how === 'drop'){ k = r.pick(SLOTS.filter(function(i){ return p[i]; }).concat(p.s ? ['s'] : []).concat(['s'])); x = p[k]; q[k] = null; } else if(how === 'add'){ k = r.pick(SLOTS); x = r.pick(ORDER.filter(function(i){ return SIG[i].at.indexOf(k) >= 0 && !has(p, i); })); if(p[k]) x = null; else q[k] = x; } else { k = 'e'; x = p.e; q.e = null; if(x !== 'kdel' && x !== 'skl') x = null; } v = x ? route(q) : null; } while((!x || v.open || same(p, q) || v.dest === w.dest && r() < 0.75) && ++g < 5000);
      var ch = how === 'drop' ? 'You delete ' + SIG[x].word.replace(/^an? /, 'the ') + (x === 'kdel' || x === 'skl' ? ' from its ' + (k === 'e' ? 'end' : 'chain') : '') + '.' : how === 'add' ? 'You add ' + SIG[x].word + ' ' + (k === 'e' ? 'at the very end' : k === 's' ? 'at the start' : 'inside the chain') + '.' : 'You add 20 amino acids after ' + SIG[x].short + ', so it is no longer the end.';
      var opts = places(r, q, 5), l = [opts.filter(function(o){ return o.key === v.dest; })[0]], old = opts.filter(function(o){ return o.key === w.dest; })[0]; if(old && l.indexOf(old) < 0) l.push(old); opts.forEach(function(o){ if(l.length < 4 && l.indexOf(o) < 0) l.push(o); }); if(!old && w.dest !== v.dest) l[l.length - 1] = { key: w.dest, t: endName(w.dest), why: 'That is where it went before the change. ' + notThere(q, w.dest) };
      return base('where', topicOf(q, v), '5', 'analyze', 2, { sub: 'edit', was: p, p: q, how: how, x: x, k: k, text: 'A large protein has ' + tell(p) + '. ' + ch + ' Where does it end up now?', todo: 'The chain over the cell shows it after the change.', options: choice(r, l.map(function(o){ return [o.key, o.t, o.why]; })), answer: v.dest,
        hints: ['Before the change it ended up here: ' + endName(w.dest).toLowerCase() + '.', how === 'end' ? SIG[x].short + ' is read only when it is the very end of the chain.' : v.unread.length ? 'Ask of each signal left: does the protein get to where that signal is read?' : 'Ask which signals are left and where each one is read.'], solution: [how === 'end' ? 'Hidden behind 20 amino acids, ' + SIG[x].short + ' is not read any more.' : 'After the change the protein has ' + tell(q) + '.'].concat(solve(q, v).slice(-2)) });
    },
    pick: function(r){
      var d = r.pick(['out', 'er', 'lys', 'nuc', 'mat', 'px', 'cyt']), ok = settled(r, function(p, w){ return w.dest === d && (w.unread.length || r() < 0.4); }), l = [ok], g = 0; while(l.length < 4 && g++ < 3000){ var q = settled(r), w = route(q); if(w.dest !== d && (tempting(q).indexOf(d) >= 0 || g > 900) && l.every(function(x){ return !same(x, q) && tell(x) !== tell(q); })) l.push(q); }
      return base('where', topicOf(ok, route(ok)), '1', 'analyze', 3, { sub: 'pick', dest: d, ps: l, p: ok, late: true, text: 'Which of these large proteins ends up ' + { out: 'outside the cell', er: 'in the ER', lys: 'in a lysosome', nuc: 'in the nucleus', mat: 'in the mitochondrial matrix', px: 'in a peroxisome', cyt: 'in the cytosol' }[d] + '?', todo: 'Each answer lists the signals of one protein.', options: choice(r, l.map(function(p, i){ return ['p' + i, cap(tell(p)), i ? 'This one ends up here: ' + endName(route(p).dest).toLowerCase() + '. ' + route(p).why : '']; })), answer: 'p0',
        hints: ['Look at the start of each chain first.', { out: 'It must enter the ER, and nothing may send it elsewhere.', er: 'It must enter the ER and end in KDEL.', lys: 'It must enter the ER and carry the lysosome patch.', nuc: 'It must be finished in the cytosol and carry an NLS, with no NES.', mat: 'It needs the mitochondrial signal at the start.', px: 'It must be finished in the cytosol and end in SKL.', cyt: 'No signal may be read. A signal in the wrong place does not count.' }[d]], solution: solve(ok, route(ok)) });
    }
  };
  function solve(p, w){
    var o = [p.s === 'er' ? 'The ER signal is read first, by SRP, while the chain is still being made. The protein enters the ER.' : 'There is no ER signal at the start, so the protein is finished in the cytosol.']; o.push(w.why); var un = w.unread.filter(function(x){ return w.why.indexOf(SIG[x].short) < 0; });
    if(un.length) o.push('Not read on this route: ' + list(un.map(function(x){ return SIG[x].name; })) + '.'); return o;
  }

  var ORG = { nuc: ['the nucleus', 'nucleus', 'nuclei'], mat: ['mitochondria', 'mitochondria', 'mitochondria'], px: ['peroxisomes', 'peroxisomes', 'peroxisomes'] };
  var SIGNAL = {
    table: function(r){
      var q = mystery(r), O = ORG[q.to], rows = PIECES.map(function(L, i){ return [L, without(q, i) ? 'Yes' : 'No', alone(q, i) ? 'Yes' : 'No']; }), key = q.kind === 'two' ? 'two' : 'p' + q.sig[0], cand = [];
      if(q.kind !== 'two'){ cand.push([key, 'Piece ' + PIECES[q.sig[0]], '']); if(q.prop != null) cand.push(['p' + q.prop, 'Piece ' + PIECES[q.prop], 'It is needed, but on its own it does not take GFP anywhere. It may hold the protein in shape.'], ['pp', 'Pieces ' + list([PIECES[Math.min(q.prop, q.sig[0])], PIECES[Math.max(q.prop, q.sig[0])]]) + ' together', 'One piece alone brings GFP to ' + O[0] + '. The other is needed for something else.']); cand.push(['none', 'No piece is a signal', 'One piece brings GFP along. That is what a signal does.']); M.shuffle(r, [0, 1, 2, 3, 4]).forEach(function(i){ if(cand.length < 4 && i !== q.prop && q.sig.indexOf(i) < 0) cand.push(['p' + i, 'Piece ' + PIECES[i], 'Without it the protein still arrives, and GFP with it does not.']); }); }
      else cand = [['two', 'Pieces ' + PIECES[q.sig[0]] + ' and ' + PIECES[q.sig[1]] + ', each on its own', ''], ['none', 'No piece, because none is needed', 'Two pieces bring GFP along. Neither is needed because the other does the job.'], ['pp', 'Pieces ' + PIECES[q.sig[0]] + ' and ' + PIECES[q.sig[1]] + ', only together', 'Each one alone already brings GFP along.'], ['p' + q.sig[0], 'Only piece ' + PIECES[q.sig[0]], 'Piece ' + PIECES[q.sig[1]] + ' brings GFP along too.']];
      return base('signal', q.to === 'nuc' ? 'nuclear-transport' : q.to === 'mat' ? 'mitochondrial-import' : 'sorting-signals', '5', 'analyze', q.kind === 'one' ? 1 : 2, { sub: 'table', q: q, pieces: true, table: { head: ['Piece', 'Protein without it arrives?', 'Large GFP with it arrives?'], rows: rows }, text: 'A protein goes to ' + O[0] + '. You cut out one piece at a time, and you join each piece to large GFP. Which piece is the sorting signal?', todo: 'Large GFP alone stays in the cytosol.', options: choice(r, cand), answer: key,
        hints: ['The middle column shows which pieces are needed. The last column shows which are enough.', q.kind === 'two' ? 'Two pieces are enough. Why is neither needed?' : 'A signal brings another protein along.'], solution: q.kind === 'two' ? ['Pieces ' + PIECES[q.sig[0]] + ' and ' + PIECES[q.sig[1]] + ' each bring GFP to ' + O[0] + ', so each is a signal.', 'Take one away, and the other still works. So neither is needed.'] : ['Only piece ' + PIECES[q.sig[0]] + ' brings GFP to ' + O[0] + ': it is enough.'].concat(q.prop != null ? ['Piece ' + PIECES[q.prop] + ' is needed but not enough. Without it the protein may misfold.'] : ['The protein also needs it. Both tests agree.']) });
    },
    claim: function(r){
      var a = r.int(3, 30) * 10, b = a + r.int(2, 5) * 10, O = ORG[r.pick(['nuc', 'mat', 'px'])], cutTest = r() < 0.5, arr = r() < 0.6, k = cutTest ? (arr ? 'lost' : 'fine') : (arr ? 'enough' : 'notenough'), S = 'amino acids ' + a + ' to ' + b;
      var A = { lost: ['need', 'They are needed for the protein to get there'], fine: ['notneed', 'They are not needed for the protein to get there'], enough: ['enough', 'They are enough to bring a protein there'], notenough: ['notenough', 'They are not enough to bring a protein there'] }, W = { need: 'To show that, cut the piece out of the protein and look whether it still arrives.', notneed: 'To show that, cut the piece out and see the protein still arrive.', enough: 'To show that, join the piece to a neutral protein and see that one arrive.', notenough: 'To show that, join the piece to a neutral protein.', both: 'One test never shows both. Cutting out tests “needed”. Joining to GFP tests “enough”.' };
      var o = [[A[k][0], A[k][1], '']].concat(M.shuffle(r, ['lost', 'fine', 'enough', 'notenough'].filter(function(x){ return x !== k && (k === 'lost' || k === 'fine' ? x !== 'lost' && x !== 'fine' || r() < 0.5 : x !== 'enough' && x !== 'notenough' || r() < 0.5); })).slice(0, 2).map(function(x){ return [A[x][0], A[x][1], W[A[x][0]]]; })).concat([['both', 'They are the signal: needed and enough', W.both]]);
      return base('signal', 'sorting-signals', '5', 'analyze', 2, { sub: 'claim', k: k, range: [a, b], text: (cutTest ? 'A protein of ' + O[0] + ' loses ' + S + '. It ' + (arr ? 'now stays in the cytosol.' : 'still gets there.') : cap(S) + ' of a protein of ' + O[0] + ' are joined to large GFP. The GFP ' + (arr ? 'now goes there.' : 'stays in the cytosol.')) + ' What does this one result show about these amino acids?', todo: 'Choose what this test can show, and no more.', options: choice(r, o), answer: A[k][0],
        hints: ['Was the piece taken away or was it given to another protein?', cutTest ? 'Taking a piece away tests whether it is needed.' : 'Giving a piece to a neutral protein tests whether it is enough.'], solution: [cutTest ? 'Cutting a piece out tests whether it is needed.' : 'Joining a piece to a neutral protein tests whether it is enough.', { lost: 'The protein no longer arrives, so the piece is needed. It could be the signal, or it could only keep the protein in shape.', fine: 'The protein still arrives, so the piece is not needed. A second copy of the signal could still hide in it.', enough: 'GFP arrives, so the piece is enough. Whether this protein also needs it is a second question.', notenough: 'GFP does not arrive. The piece is not a signal that works by itself.' }[k]] });
    },
    next: function(r){
      var a = r.int(2, 30) * 10, len = r.int(2, 4) * 10, O = ORG[r.pick(['mat', 'px', 'nuc'])], first = r() < 0.5, S = 'amino acids ' + a + ' to ' + (a + len), key = first ? 'gfp' : 'cut';
      var L = { gfp: ['Join ' + S + ' to large GFP and look where it goes', 'That was already done. It showed that the piece is enough.'], cut: ['Remove ' + S + ' from the protein and look where it goes', 'That was already done. It showed that the piece is needed.'], more: ['Make ten times more of the protein', 'That tests whether a receptor runs out. It says nothing about which piece is the signal.'], size: ['Measure the size of the protein on a gel', 'A size does not tell where a protein goes.'], fresh: ['Remove ' + len + ' other amino acids and look where the protein goes', 'That is a useful control. It does not show whether this piece can do the job alone.'] };
      return base('signal', 'sorting-signals', '5', 'apply', 2, { sub: 'next', first: first, text: first ? 'Without ' + S + ', a protein no longer reaches ' + O[0] + '. Which experiment shows whether this piece alone can bring a protein there?' : 'Joined to ' + S + ' of a protein, large GFP goes to ' + O[0] + '. Which experiment shows whether the protein needs this piece?', todo: 'One test is done. The other one is missing.', options: choice(r, [[key, L[key][0], '']].concat([first ? 'cut' : 'gfp', 'more', first ? 'fresh' : 'size'].map(function(x){ return [x, L[x][0], L[x][1]]; }))), answer: key,
        hints: ['One test takes the piece away. The other gives it to a neutral protein.', first ? '“Alone” means without the rest of the protein.' : '“Needs” means: what happens without it?'], solution: [first ? 'Removing the piece showed that it is needed.' : 'GFP showed that the piece is enough.', first ? 'To see whether it is enough, give it to a protein that has no address.' : 'To see whether it is needed, take it out of its own protein.'] });
    },
    full: function(r){
      var lo = r.int(2, 9) * 10000, f = r.pick([5, 8, 10]), hi = lo * f, pl = r.int(90, 98), inl = lo * pl / 100, gain = r.int(15, 30) / 10, ph = Math.round(inl * gain / hi * 100), inh = hi * ph / 100, key = Math.round(inh);
      return base('signal', 'sorting-signals', '4', 'apply', 2, { sub: 'full', given: { lo: lo, hi: hi, pl: pl, ph: ph }, unit: 'copies', key: key, slips: [{ v: Math.round(hi * (100 - ph) / 100), why: 'That is how many stayed in the cytosol.' }, { v: Math.round(inl), why: 'That is the number inside the first cells.' }], text: 'Cells make ' + comma(lo) + ' copies of a protein that ends in SKL, and ' + pl + '% are in peroxisomes. Other cells make ' + comma(hi) + ' copies, and ' + ph + '% are in peroxisomes. How many copies are in the peroxisomes of the second cells?', todo: 'Type the number of copies.', hints: ['Take the percentage of the copies made in the second cells.', comma(hi) + ' × ' + (ph / 100) + '.'],
        solution: [comma(hi) + ' × ' + (ph / 100) + ' = ' + comma(key) + ' copies.', 'The first cells have ' + comma(lo) + ' × ' + (pl / 100) + ' = ' + comma(inl) + ' inside.', f + ' times more was made, and only about ' + dec(key / inl) + ' times more got in. Something is filling up. It could be the receptor or a later step.'] });
    }
  };

  function seenAs(c, d){ return { cyt: 'in the cytosol', ribo: 'unfinished, on ribosomes', er: 'in the ER', out: 'outside the cell', ves: 'in vesicles under the surface', nuc: c === 'shut' ? 'only in the nucleus' : 'in the nucleus', lys: 'in lysosomes', mat: 'in mitochondria', px: 'in peroxisomes', both: 'in nucleus and cytosol' }[d]; }
  var BROKEN = {
    pile: function(r){
      var id = r.pick(PARTS).id, L = cell(id), rest = M.shuffle(r, PARTS.filter(function(x){ return x.id !== id; })), near = { srp: ['sr', 'copii', 'imp'], sr: ['srp', 'copii'], copii: ['snare', 'srp'], kdelr: ['tag', 'copii'], tag: ['kdelr', 'snare'], snare: ['copii', 'tag'], imp: ['exp', 'pex'], exp: ['imp'], tom: ['pex', 'srp'], pex: ['tom', 'imp'] }[id], l = [part(id)]; near.map(part).concat(rest).forEach(function(x){ if(l.length < 4 && l.indexOf(x) < 0) l.push(x); });
      return base('broken', { imp: 'nuclear-transport', exp: 'nuclear-transport', tom: 'mitochondrial-import', srp: 'er-translocation', sr: 'er-translocation' }[id] || 'sorting-signals', '5', 'analyze', 3, { sub: 'pile', id: id, table: { head: ['Protein', 'Normal cell', 'Mutant'], rows: CARGO.map(function(c){ return [c.name, cap(seenAs(c.id, L[c.id].home)), cap(seenAs(c.id, L[c.id].dest))]; }) }, text: 'The picture shows a mutant cell. Which part does not work?', todo: 'Compare with the normal cell in the table. Find what the misplaced proteins share.', options: choice(r, l.map(function(x){ var a = cell(x.id), m = CARGO.filter(function(c){ return a[c.id].moved; }), w = m.map(function(c){ return low(c.name) + ' proteins ' + seenAs(c.id, a[c.id].dest); }); return [x.id, x.name, x.id === id ? '' : 'Then you would find ' + list(w).replace(/enzyme proteins/g, 'enzymes').replace(/helper proteins/g, 'helpers') + '.']; })), answer: id,
        hints: ['Which proteins are not in their usual place? The other routes still work.', 'The misplaced: ' + list(CARGO.filter(function(c){ return L[c.id].moved; }).map(function(c){ return low(c.name); })) + '. How far do they get?'], solution: ['Misplaced: ' + list(CARGO.filter(function(c){ return L[c.id].moved; }).map(function(c){ return low(c.name) + ' (' + seenAs(c.id, L[c.id].dest) + ')'; })) + '.', cap(part(id).the) + ' ' + part(id).job + '.', BRK[id]] });
    },
    predict: function(r){
      var id, c, L, g = 0; do { id = r.pick(PARTS).id; c = r.pick(CARGO); L = cell(id)[c.id]; } while(!L.moved && r() < 0.7 && ++g < 99);
      var pool = { sec: ['out', 'er', 'cyt', 'ves', 'ribo', 'lys'], erp: ['er', 'out', 'cyt', 'ribo', 'lys'], lyso: ['lys', 'out', 'er', 'cyt', 'ribo'], nucl: ['nuc', 'cyt', 'er', 'out'], shut: ['both', 'nuc', 'cyt', 'er'], mito: ['mat', 'cyt', 'px', 'nuc'], pero: ['px', 'cyt', 'mat', 'out'] }[c.id], l = [L.dest]; if(L.home !== L.dest) l.push(L.home); M.shuffle(r, pool).forEach(function(d){ if(l.length < 4 && l.indexOf(d) < 0) l.push(d); });
      var wrong = function(d){ if(d === L.home) return 'That is its usual place. This route needs ' + part(id).the + '.'; return L.moved ? 'It does not get that far, or it is not sent there. Ask at which step ' + part(id).the + (part(id).pl ? ' work.' : ' works.') : 'Its route does not use ' + part(id).the + ', so nothing changes for it.'; };
      return base('broken', c.p.s === 'er' ? 'er-translocation' : c.id === 'mito' ? 'mitochondrial-import' : c.id === 'pero' ? 'sorting-signals' : 'nuclear-transport', '6', 'analyze', 2, { sub: 'predict', id: id, c: c.id, p: c.p, text: 'In a cell, ' + part(id).the + (part(id).pl ? ' do' : ' does') + ' not work. Where do you find newly made copies of a protein with ' + tell(c.p) + '?', todo: cap(part(id).the) + ' ' + part(id).job + '.', options: choice(r, l.map(function(d){ return [d, endName(d), d === L.dest ? '' : wrong(d)]; })), answer: L.dest,
        hints: ['Write down the normal route of this protein, step by step.', L.moved ? 'One step of it fails now. The protein is found where it waits or where it goes instead.' : 'Does that route use ' + part(id).the + ' at all?'], solution: ['Normally it ends up here: ' + endName(L.home).toLowerCase() + '.', L.moved ? L.why : 'Its route does not use ' + part(id).the + ', so nothing changes.'] });
    },
    drug: function(r){
      var id = r.pick(['nls', 'nes', 'nls', 'nes', 'none']), n0 = r.int(78, 90), d0 = r.int(84, 95), m0, m1; if(id === 'nes'){ m0 = 100 - r.int(90, 97); m1 = 100 - r.int(91, 97); } else if(id === 'nls'){ m0 = r.int(95, 99); m1 = r.int(95, 99); } else { m0 = n0 + r.int(-2, 2); m1 = 100 - d0 + r.int(-2, 2); }
      var rows = [['Normal protein', n0 + '%', (100 - d0) + '%'], ['Mutant', m0 + '%', m1 + '%']];
      return base('broken', 'nuclear-transport', '4', 'analyze', 3, { sub: 'drug', id: id, d: [n0, 100 - d0, m0, m1], table: { head: ['Share in the cytosol', 'No drug', 'Export blocked'], rows: rows }, text: 'A large protein has an NLS and an NES. A drug, leptomycin B, blocks the main exportin. Which signal does the mutant lack?', todo: 'Invented data. Compare both columns.', options: choice(r, [['nls', 'The import signal (NLS)', id === 'nls' ? '' : id === 'nes' ? 'Without an NLS it would stay in the cytosol, with the drug and without it.' : 'Without an NLS the drug would change nothing. Here it does.'], ['nes', 'The export signal (NES)', id === 'nes' ? '' : id === 'nls' ? 'Without an NES it would sit in the nucleus even without the drug.' : 'Without an NES it would sit in the nucleus even without the drug.'], ['none', 'Neither: both still work', id === 'none' ? '' : 'Then the mutant would look like the normal protein in both columns.'], ['two', 'Both signals', 'Without either signal it could not enter. ' + (id === 'nls' ? 'The normal NES is not tested here, but one missing signal already explains the result.' : 'The mutant is found in the nucleus, so it gets in.')]].filter(function(x){ return !(id === 'nls' && x[0] === 'two'); }).concat(id === 'nls' ? [['size', 'None: it is just too large for the pore', 'The normal protein is just as large and gets in. It is carried.']] : [])), answer: id,
        hints: ['The drug closes the way out. A protein that can enter then piles up in the nucleus.', id === 'nls' ? 'The drug does not trap the mutant. Does it ever get in?' : id === 'nes' ? 'The mutant is in the nucleus even without the drug.' : 'Compare the mutant with the normal protein, column by column.'], solution: [{ nls: 'With the way out closed, ' + m1 + '% is still in the cytosol. It never went in.', nes: 'Even without the drug only ' + m0 + '% is in the cytosol. It gets in and does not come out.', none: 'It leaves the nucleus without the drug and is trapped with it, like the normal protein.' }[id], { nls: 'So the import signal is lost.', nes: 'So the export signal is lost.', none: 'So it goes in and out: both signals work. A few percent up or down is only scatter.' }[id]] });
    }
  };

  function memText(m){ return m.cut ? 'a signal at the start that is cut off' + (m.n ? ', then ' + (m.n === 1 ? 'one hydrophobic stretch' : m.n + ' hydrophobic stretches') : ' and no other hydrophobic stretch') : 'no signal that is cut off, and ' + (m.n === 1 ? 'one hydrophobic stretch' : m.n + ' hydrophobic stretches') + '. There are more positive charges just ' + m.plus + ' the first one'; }
  function randMem(r, lo, hi){ var c = r() < 0.5; return { cut: c, n: r.int(lo, hi), plus: r() < 0.65 ? 'before' : 'after' }; }
  var SIDES = { 'lum-lum': 'Both inside the ER', 'cyt-cyt': 'Both in the cytosol', 'lum-cyt': 'Start inside the ER, end in the cytosol', 'cyt-lum': 'Start in the cytosol, end inside the ER' };
  var MEM = {
    ends: function(r){
      var m = randMem(r, 1, 7), x = membrane(m), k = x.N + '-' + x.C, sf = r() < 0.4, S2 = { 'lum-lum': 'Both outside the cell', 'cyt-cyt': 'Both in the cytosol', 'lum-cyt': 'Start outside, end in the cytosol', 'cyt-lum': 'Start in the cytosol, end outside' };
      return base('membrane', 'membrane-topology', '1', 'apply', 2, { sub: 'ends', m: m, surf: sf, text: 'A protein has ' + memText(m) + '. All stretches cross the membrane. Where are the start and the end of the finished protein' + (sf ? ', once it is at the cell surface' : '') + '?', todo: 'The chain is drawn as a line. ' + (sf ? 'What was inside the ER ends up outside the cell.' : 'Fold it through the membrane in your head.'), answer: k, options: choice(r, Object.keys(SIDES).map(function(q){ var a = q.split('-'); return [q, (sf ? S2 : SIDES)[q], q === k ? '' : a[0] !== x.N ? (m.cut ? 'A signal that is cut off leaves the new start inside the ER.' : 'More positive charges ' + m.plus + ' the first stretch keep that side in the cytosol. So look at the start again.') : 'The start is right. Now count: each stretch changes the side once, and there ' + (m.n === 1 ? 'is 1.' : 'are ' + m.n + '.')]; })),
        hints: [m.cut ? 'The signal starts the transfer and is cut off. The start of the finished protein is inside the ER.' : 'Positive charges stay in the cytosol. They lie ' + m.plus + ' the first stretch.', 'Each stretch changes the side. After ' + m.n + ', where is the end?'], solution: [m.cut ? 'The cut signal is not in the finished protein. Its new start is inside the ER.' : 'The positive side of the first stretch stays in the cytosol. So the start is ' + SIDE[x.N] + '.', m.n + (m.n === 1 ? ' crossing' : ' crossings') + ': the end is ' + SIDE[x.C] + '.'].concat(sf ? ['Vesicles do not turn a protein round. Inside the ER becomes outside the cell.'] : []) });
    },
    count: function(r){
      var n = r.int(1, 7), cut = r() < 0.7; return base('membrane', 'membrane-topology', '4', 'apply', 2, { sub: 'count', m: { cut: cut, n: n, plus: 'before' }, plot: n + (cut ? 1 : 0), hidePlus: true, unit: 'crossings', key: n, exact: true, slips: cut ? [{ v: n + 1, why: 'One of the peaks is the signal that is cut off. It is not in the finished protein.' }] : [{ v: n - 1, why: 'No signal is cut off here. The first stretch stays in the membrane as an anchor.' }],
        text: 'A hydropathy plot shows ' + (n + (cut ? 1 : 0) === 1 ? 'one peak, ' : plural(n + (cut ? 1 : 0), 'peak') + ', the first ') + (cut ? 'at the very start' : 'about 60 amino acids in') + '. In the ER the protein becomes ' + (cut ? 'about 2.5 kDa smaller. No sugars are added.' : 'no smaller, even after all sugars are removed.') + ' Every remaining peak crosses the membrane. How many times does the finished protein cross?', todo: 'Type a number.', hints: ['Does the finished protein still have all its peaks?', cut ? 'A loss of 2.5 kDa is about 23 amino acids: a signal sequence.' : 'Nothing was cut off, so every peak is still there.'], solution: cut ? ['The protein lost about 23 amino acids: the signal at the start.', (n + 1) + ' peaks − 1 cut signal = ' + n + '.'] : ['Nothing was cut off, so the first stretch is an anchor that stays.', plural(n, 'peak') + ', ' + plural(n, 'crossing') + '.'] });
    },
    loop: function(r){
      var m = randMem(r, 2, 6), x = membrane(m), k = r.int(1, m.n - 1), d = x.loops[k]; return base('membrane', 'membrane-topology', '1', 'apply', 2, { sub: 'loop', m: m, k: k, text: 'A protein has ' + memText(m) + '. All stretches cross. On which side is the loop between stretch ' + k + ' and stretch ' + (k + 1) + '?', todo: 'Count the stretches from the start. A cut signal is not counted.', answer: d, options: choice(r, [['cyt', 'In the cytosol', d === 'cyt' ? '' : 'Start with the first part, which is ' + SIDE[x.N] + '. Then change the side ' + (k === 1 ? 'once.' : k + ' times.')], ['lum', 'Inside the ER', d === 'lum' ? '' : 'Start with the first part, which is ' + SIDE[x.N] + '. Then change the side ' + (k === 1 ? 'once.' : k + ' times.')], ['mem', 'In the middle of the membrane', 'Loops are not hydrophobic. They lie in the water on one side.']]),
        hints: ['Which side is the first part on?', 'It is ' + SIDE[x.N] + '. Each stretch changes the side.'], solution: ['The first part is ' + SIDE[x.N] + '.', 'After ' + plural(k, 'crossing') + ' the chain is ' + SIDE[d] + '.'] });
    },
    kind: function(r){
      var o, f, l, g = 0, want = r.pick(['lum-cyt', 'cyt-lum', 'cyt-cyt', 'lum-lum']); f = function(m){ var x = membrane(m); return x.N + '-' + x.C; }; do o = randMem(r, 1, 4); while(f(o) !== want); l = [o]; while(l.length < 4 && g++ < 900){ var q = randMem(r, 1, 4); if(f(q) !== want && l.every(function(y){ return memText(y) !== memText(q); }) && l.filter(function(y){ return f(y) === f(q); }).length < 2) l.push(q); }
      return base('membrane', 'membrane-topology', '6', 'analyze', 3, { sub: 'kind', m: o, ms: l, want: want, late: true, text: 'You want a membrane protein with its ' + { 'lum-cyt': 'start inside the ER and its end in the cytosol', 'cyt-lum': 'start in the cytosol and its end inside the ER', 'cyt-cyt': 'start and its end both in the cytosol', 'lum-lum': 'start and its end both inside the ER' }[want] + '. Which design gives that?', todo: 'All hydrophobic stretches cross the membrane.', answer: 'm0', options: choice(r, l.map(function(m, i){ return ['m' + i, cap(memText(m)), i ? 'This gives: ' + SIDES[f(m)].toLowerCase().replace(/\ber\b/g, 'ER') + '.' : '']; })),
        hints: ['Decide the side of the start first: cut signal, or charges.', want === 'cyt-cyt' || want === 'lum-lum' ? 'Both ends on one side takes an even number of crossings.' : 'Ends on opposite sides take an odd number of crossings.'], solution: [o.cut ? 'A cut signal leaves the start inside the ER.' : 'Positive charges ' + o.plus + ' the first stretch put the start ' + SIDE[membrane(o).N] + '.', plural(o.n, 'crossing') + ' then put the end ' + SIDE[membrane(o).C] + '.'] });
    },
    protease: function(r){
      var m = { cut: r() < 0.5, n: 1, plus: r() < 0.6 ? 'before' : 'after' }, x = membrane(m), a = r.int(8, 40), b = r.int(8, 40), g = 0; while(Math.abs(a - b) < 5 && g++ < 50) b = r.int(8, 40); var hel = 2, inN = x.N === 'lum', key = (inN ? a : b) + hel, tot = a + b + hel; // kDa: before the stretch, after it
      return base('membrane', 'membrane-topology', '4', 'analyze', 3, { sub: 'protease', m: m, given: { a: a, b: b, h: hel }, unit: 'kDa', key: key, exact: true, slips: [{ v: inN ? b : a, why: 'That is the part in the cytosol. The protease reaches it and cuts it up.' }, { v: (inN ? b : a) + hel, why: 'That is the side the protease can reach. Microsomes keep the ER side safe.' }, { v: inN ? a : b, why: 'The stretch in the membrane is protected too. Add its ' + hel + ' kDa.' }, { v: tot, why: 'The part in the cytosol is cut away.' }],
        text: 'A membrane protein is made with microsomes. It has ' + memText(m) + '. The finished protein has ' + a + ' kDa before the stretch, ' + hel + ' kDa in it and ' + b + ' kDa after it, and no sugars. You add a protease outside. How large is the piece that is left?', todo: 'The outside of a microsome is the cytosol side.', hints: ['Which part is inside the microsome? The protease cannot get there.', 'The ' + (inN ? 'start' : 'end') + ' is inside. The stretch in the membrane is safe as well.'], solution: [m.cut ? 'The cut signal leaves the start inside.' : 'The positive side (' + m.plus + ' the stretch) stays in the cytosol, so the ' + (inN ? 'start' : 'end') + ' is inside.', 'Safe: ' + (inN ? a : b) + ' + ' + hel + ' = ' + key + ' kDa.', 'The other ' + (inN ? b : a) + ' kDa are cut away.'] });
    },
    sugar: function(r){
      var m = randMem(r, 2, 5), x = membrane(m), sites = x.loops.map(function(){ return r.pick([0, 0, 1, 1, 2]); }), all = sites.reduce(function(a, b){ return a + b; }, 0), key, g = 0; key = sites.reduce(function(s, v, i){ return s + (x.loops[i] === 'lum' ? v : 0); }, 0); if((!key || key === all) && g++ < 1) return MEM.sugar(r);
      var nm = function(i){ return i === 0 ? 'before stretch 1' : i === m.n ? 'after stretch ' + m.n : 'in loop ' + i; };
      return base('membrane', 'membrane-topology', '4', 'analyze', 3, { sub: 'sugar', m: m, sites: sites, unit: 'kDa', key: key * 2.5, exact: true, slips: [{ v: all * 2.5, why: 'That counts every site. Only sites inside the ER get a sugar block.' }, { v: (all - key) * 2.5, why: 'Those sites are in the cytosol. The enzyme works inside the ER.' }, { v: key, why: 'That is the number of sugar blocks. Each adds 2.5 kDa.' }],
        text: 'A protein has ' + memText(m) + '. Good Asn-X-Ser sites, all far enough from the membrane: ' + list(sites.map(function(v, i){ return v ? v + ' ' + nm(i) : ''; }).filter(Boolean)) + '. How much mass do the sugars add?', todo: 'Loop 1 lies between stretch 1 and 2. Each sugar block adds 2.5 kDa.', hints: ['Sugar blocks are added only inside the ER. Which parts are there?', 'Inside the ER: ' + list(x.loops.map(function(s, i){ return s === 'lum' ? nm(i) : ''; }).filter(Boolean)) + '.'], solution: ['The first part is ' + SIDE[x.N] + ', and the sides alternate.', 'Sites inside the ER: ' + key + '.', key + ' × 2.5 kDa = ' + dec(key * 2.5) + ' kDa.'] });
    }
  };

  var FACT = { // how a protein gets in: finished first? folded? membrane crossed? signal cut?
    out: { fin: false, fold: false, how: 'enter' }, er: { fin: false, fold: false, how: 'enter' }, lys: { fin: false, fold: false, how: 'enter' }, nuc: { fin: true, fold: true, how: 'pore' }, mat: { fin: true, fold: false, how: 'gates' }, px: { fin: true, fold: true, how: 'folded' }, cyt: { fin: true, fold: true, how: 'none' }
  };
  var THING = { out: ['an antibody', 'collagen', 'albumin, a blood protein'], er: ['BiP, a chaperone of the ER', 'an ER enzyme that ends in KDEL'], lys: ['a lysosomal enzyme', 'cathepsin D, a lysosomal enzyme'], nuc: ['a DNA polymerase of the nucleus', 'a transcription factor with an NLS', 'an RNA polymerase of the nucleus'], mat: ['an enzyme of the mitochondrial matrix', 'a matrix enzyme whose gene is in the nucleus'], px: ['a peroxisomal enzyme', 'an enzyme that ends in SKL'], cyt: ['an enzyme of glycolysis', 'an enzyme of the cytosol'] };
  var ROUTE = {
    start: function(r){
      var d = r.pick(['out', 'er', 'lys', 'nuc', 'mat', 'px', 'cyt']), t = r.pick(THING[d]), n = r.pick(['liver', 'human', 'animal']), er = d === 'out' || d === 'er' || d === 'lys', first = r() < 0.5, key = first ? 'cyt' : er ? 'erm' : 'free';
      return base('route', er ? 'er-translocation' : 'sorting-signals', '1', 'recall', 1, { sub: 'start', dest: d, ask: first ? 'first' : 'finish', p: like(d), late: true, text: first ? 'A' + (n === 'animal' ? 'n animal' : ' ' + n) + ' cell makes ' + t + '. Where does the ribosome that makes it start?' : 'A cell makes ' + t + '. Where is the ribosome when it finishes this protein?', todo: 'Its mRNA comes from a gene in the nucleus.', answer: key,
        options: choice(r, first ? [['cyt', 'Free in the cytosol', ''], ['erm', 'Already on the ER', er ? 'It gets there only after the ER signal has come out of the ribosome.' : 'This protein has no ER signal, so its ribosome never goes there.'], ['org', d === 'mat' ? 'Inside the mitochondrion' : d === 'nuc' ? 'Inside the nucleus' : d === 'px' ? 'Inside the peroxisome' : d === 'lys' ? 'Inside the lysosome' : 'Inside the nucleus', 'Where a protein works is not where it is made. ' + (d === 'mat' ? 'Mitochondria have ribosomes, but they make only a few proteins of their own.' : 'No ribosome makes proteins in there.')], ['two', 'It depends: there are two kinds of ribosome', 'There is one kind. The chain it makes decides where it works.']] : [['erm', 'On the ER membrane', er ? '' : 'Only a chain with an ER signal brings its ribosome to the ER.'], ['free', 'Free in the cytosol', er ? 'Its ER signal brought the ribosome to the ER before the chain was finished.' : ''], ['org', d === 'nuc' ? 'In the nucleus' : d === 'mat' ? 'In the mitochondrial matrix' : 'In the Golgi', 'No ribosome makes this protein there. The finished protein travels.']]),
        hints: ['Ribosomes start on every one of these mRNAs in the same place.', first ? 'The signal can act only once it sticks out of the ribosome.' : er ? 'This protein has an ER signal. When is it read?' : 'Does this protein have an ER signal?'], solution: first ? ['Every ribosome starts free in the cytosol.', er ? 'The ER signal then brings it to the ER, while the chain grows.' : d === 'cyt' ? 'This one also finishes there, and the protein stays.' : 'This one also finishes there. The protein is sent on afterward.'] : [er ? 'SRP finds the ER signal on the growing chain and brings the ribosome to the ER.' : 'No ER signal, so the ribosome stays free in the cytosol to the end.', er ? 'The ribosome finishes on the ER membrane.' : 'Finished here does not mean staying here: ' + (d === 'cyt' ? 'this protein stays because it has no signal.' : 'its own signal is read afterward.')] });
    },
    how: function(r){
      var d = r.pick(['out', 'nuc', 'mat', 'px', 'lys', 'mat', 'px']), T = { enter: 'Threaded in as a loose chain, while it is being made', pore: 'Finished and folded, through a water-filled pore', gates: 'Finished but kept loose, threaded through two membranes', folded: 'Finished and folded, across one membrane' }, W = { enter: 'That is how proteins enter the ER.', pore: 'That is how proteins enter the nucleus.', gates: 'That is how proteins reach the mitochondrial matrix.', folded: 'That is how peroxisomes take up proteins.' }, k = FACT[d].how, t = r.pick(THING[d]);
      return base('route', d === 'nuc' ? 'nuclear-transport' : d === 'mat' ? 'mitochondrial-import' : d === 'px' ? 'sorting-signals' : 'er-translocation', '2', 'apply', 2, { sub: 'how', dest: d, p: like(d), late: true, text: 'A cell makes ' + t + '. How does it leave the cytosol?', todo: 'Think of its shape and of whether it is finished.', answer: k, options: choice(r, Object.keys(T).map(function(x){ return [x, T[x], x === k ? '' : W[x]]; })), hints: ['Is it sent off during translation or after?', { enter: 'Its ER signal is read on the growing chain.', pore: 'It uses importin and a nuclear pore.', gates: 'It passes TOM and TIM23.', folded: 'It is bound by the receptor for its signal and taken in whole.' }[k]], solution: [FACT[d].fin ? 'It is finished in the cytosol first.' : 'It is sent off while the ribosome still makes it.', T[k] + '.'] });
    },
    band: function(r){
      var aa = r.int(18, 30), tot = r.int(180, 620), er = r() < 0.6, su = er ? r.int(0, 4) : 0, key = Math.round((tot - aa) * 0.11 * 10 + su * 25) / 10, full = Math.round(tot * 1.1) / 10;
      return base('route', er ? 'er-translocation' : 'mitochondrial-import', '4', 'apply', 2, { sub: 'band', er: er, given: { aa: aa, tot: tot, su: su }, p: make({ s: er ? 'er' : 'mt' }), late: true, unit: 'kDa', key: key, tol: 0.11, slips: [{ v: Math.round(((tot * 0.11) + su * 2.5) * 10) / 10, why: 'That still counts the signal. It is cut off inside.' }].concat(su ? [{ v: Math.round((tot - aa) * 1.1) / 10, why: 'Do not forget the sugars: 2.5 kDa for each block.' }] : []), text: 'A protein is made with ' + tot + ' amino acids. Its first ' + aa + ' are ' + (er ? 'an ER signal. In the ER it gets ' + (su ? plural(su, 'sugar block') : 'no sugars') + '.' : 'a mitochondrial signal.') + ' How large is it ' + (er ? 'inside the ER' : 'in the matrix') + '?', todo: 'Use 0.11 kDa for each amino acid' + (su ? ' and 2.5 kDa for each sugar block' : '') + '. One decimal is enough.', hints: ['Which part is cut off on arrival?', '(' + tot + ' − ' + aa + ') × 0.11' + (su ? ' + ' + su + ' × 2.5' : '') + '.'], solution: ['The signal is cut off: ' + tot + ' − ' + aa + ' = ' + (tot - aa) + ' amino acids.', (tot - aa) + ' × 0.11 = ' + dec((tot - aa) * 0.11) + ' kDa.'].concat(su ? ['Sugars: ' + su + ' × 2.5 = ' + dec(su * 2.5) + ' kDa. Together ' + dec(key) + ' kDa.'] : ['Before the cut it was ' + dec(full) + ' kDa.']) });
    },
    mix: function(r){
      var S = [{ id: 'late', w: 'Microsomes are added only after the protein is finished', big: 1, safe: 0, y: 'The signal must be read while the chain is being made.' }, { id: 'ok', w: 'Microsomes and SRP are there from the start', big: 0, safe: 1, y: 'The chain enters as it is made, and the signal is cut off inside.' }, { id: 'nosig', w: 'Microsomes and SRP are there, but the protein has lost its ER signal', big: 2, safe: 0, y: 'Nothing on the chain calls SRP.' }, { id: 'det', w: 'Microsomes and SRP are there from the start. Then a protease is added together with a detergent', big: 0, safe: 0, y: 'It entered and was cut. Detergent then opens the microsomes, and the protease gets in.' }], q = r.pick(S), aa = r.int(18, 28), tot = r.int(12, 40) * 10;
      var O = { ok: 'Signal cut off, and safe from the protease', late: 'Signal still on, and destroyed by the protease', det: 'Signal cut off, but destroyed by the protease', odd: 'Signal still on, but safe from the protease', nosig: 'No signal to cut, and destroyed by the protease' }, key = q.id, l = [key].concat(M.shuffle(r, Object.keys(O).filter(function(k){ return k !== key && (q.id === 'nosig' ? k !== 'late' && k !== 'odd' || k === 'ok' : k !== 'nosig'); })).slice(0, 3)); if(q.id === 'nosig') l = ['nosig', 'ok', 'det', 'late'];
      return base('route', 'er-translocation', '5', 'analyze', 3, { sub: 'mix', id: q.id, p: make({ s: q.id === 'nosig' ? null : 'er' }), late: true, text: 'A secreted protein of ' + tot + ' amino acids (signal: the first ' + aa + ') is made in a test tube. ' + q.w + (q.id === 'det' ? '. What do you find?' : '. Then a protease is added. What do you find?'), todo: 'Microsomes are small closed pieces of ER. SRP is in the mix.', answer: key, options: choice(r, l.map(function(k){ return [k, O[k], k === key ? '' : { ok: 'That needs entry into closed microsomes. ' + q.y, late: q.id === 'nosig' ? 'This protein has no signal any more.' : 'The signal stays on only if the chain does not enter. ' + q.y, det: q.id === 'late' || q.id === 'nosig' ? 'The signal is cut off only inside. This chain does not get in.' : 'Nothing has opened the microsomes, so the protease cannot reach it.', odd: 'What is safe is inside, and inside the signal is cut off.', nosig: 'This protein still has its signal when translation starts.' }[k]]; })),
        hints: ['Does the chain enter the microsomes in this mix?', 'The signal is cut off only inside. The protease cannot pass a closed membrane.'], solution: [q.y, O[key] + '.'] });
    }
  };
  function like(d){ return make({ out: { s: 'er' }, er: { s: 'er', e: 'kdel' }, lys: { s: 'er', b: 'patch' }, nuc: { a: 'nls' }, mat: { s: 'mt' }, px: { e: 'skl' }, cyt: {} }[d]); }

  var SETS = { where: [WHERE, ['place', 'place', 'edit', 'edit', 'pick']], signal: [SIGNAL, ['table', 'table', 'claim', 'next', 'full']], broken: [BROKEN, ['pile', 'pile', 'predict', 'drug']], membrane: [MEM, ['ends', 'ends', 'count', 'loop', 'kind', 'protease', 'sugar']], route: [ROUTE, ['start', 'how', 'band', 'mix']] };
  function generate(r, type, sub){ var S = SETS[type || r.pick(TYPES).value], k = sub || r.pick(S[1]), p = S[0][k](r); if(p.slips) p.slips = p.slips.filter(function(x, i, l){ return Math.abs(x.v - p.key) > (p.tol || 0) + 0.06 && x.v > 0 && l.map(function(y){ return y.v; }).indexOf(x.v) === i; }); return p; }

  function readNum(a){ var t = String(a == null ? '' : a).toLowerCase().trim(); if(!t) return null; var W = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, once: 1, twice: 2 }; for(var w in W) if(new RegExp('^' + w + '\\b').test(t)) return W[w]; if(/^\d+,\d{1,2}$/.test(t)) t = t.replace(',', '.'); var m = /(\d{1,3}(?:[ ,]\d{3})+(?:\.\d+)?|\d*\.?\d+)\s*(million|k(?![a-z]))?/.exec(t); if(!m) return NaN; return parseFloat(m[1].replace(/[ ,]/g, '')) * (m[2] === 'million' ? 1e6 : m[2] ? 1000 : 1); }
  function tolOf(p){ return p.tol || (p.exact ? 0.051 : Math.max(0.5, p.key * 0.01)); }
  function check(p, a){
    var no = function(w){ return { ok: false, why: [w] }; }, blank = function(w){ return { blank: true, why: [w] }; }, h;
    if(p.options){ if(!a) return blank('Choose an answer.'); if(a === p.answer) return { ok: true, why: [] }; h = p.options.filter(function(x){ return x.key === a; })[0]; return no((h && h.why) || 'Not that one.'); }
    var x = readNum(a); if(x == null) return blank('Type a number.'); if(!isFinite(x)) return blank('Type one number, such as 25.'); if(Math.abs(x - p.key) <= tolOf(p)) return { ok: true, why: [] }; h = p.slips.filter(function(m){ return Math.abs(m.v - x) <= Math.min(0.11, tolOf(p)) || p.key > 1000 && Math.abs(m.v - x) <= m.v * 0.005; })[0]; return no(h ? h.why : 'Not yet. ' + p.hints[0]);
  }
  function answerText(p){ if(p.options) return p.options.filter(function(x){ return x.key === p.answer; })[0].t; return (p.key >= 1000 ? comma(p.key) : dec(p.key)) + ' ' + (p.key === 1 && /s$/.test(p.unit) && p.unit !== 'kDa' ? p.unit.slice(0, -1) : p.unit); }

  M.register('proteinSortingLab', { SLOTS: SLOTS, PLACE: PLACE, SIG: SIG, ORDER: ORDER, DEST: DEST, PARTS: PARTS, CARGO: CARGO, BRK: BRK, PIECES: PIECES, SIDE: SIDE, TYPES: TYPES, SUBS: SETS, make: make, has: has, legal: legal, route: route, part: part, cargo: cargo, cell: cell, membrane: membrane, memWhy: memWhy, memText: memText,
    mystery: mystery, without: without, alone: alone, verdict: verdict, tell: tell, endName: endName, like: like, generate: generate, check: check, readNum: readNum, answerText: answerText, cap: cap, comma: comma, plural: plural });
})(typeof window !== 'undefined' ? window : globalThis);
