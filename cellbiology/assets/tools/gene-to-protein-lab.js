/* Gene to Protein Lab (cellbiology/tools/gene-to-protein-lab.html): docs/tools-v2-gene-to-protein-lab-brief.md. OWNED BY THIS
   TOOL ONLY. One idea: a change in DNA matters only through what it does to the RNA, and then to the protein.
   Three pictures on one canvas. Change a base: DNA, pre-mRNA, mRNA and protein as rows of letters, each row slid so that the chosen
   base is in the middle; what it becomes lies straight below it. Run the gene: the same gene copied, spliced, exported and read.
   Copy the DNA: the same gene before a cell divides. Test yourself adds strands of letters and bars of lengths.

   Everything is drawn from CelMath.geneToProteinLab.express(gene, bases) and run(e, s), so no label can disagree with the bases.
   The coding strand is always drawn 5' to 3' from left to right with the template under it, so every RNA reads 5' to 3' to the right. */
(function(){
  'use strict';
  var T = window.CelTools, M = window.CelMath, K = window.LevlKit2, X = M && M.geneToProteinLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, SLUG = 'gene-to-protein-lab';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea, [light, mid, deep]: DNA blue gray, RNA pink (its intron pale), protein teal, new DNA green, promoter purple.
     Orange is only ever "this is changed". Same DNA, RNA and new DNA colors as the Replication Fork Lab. */
  var COL = { dna: ['#B9CBDD', '#5F7F9F', '#2F4A66'], neo: ['#A9EBC8', '#23A065', '#0F5B38'], rna: ['#FFC0DA', '#DE3A80', '#8B1249'], intron: ['#F3E3EA', '#C39BAE', '#7E5A6B'], prot: ['#B5E8E6', '#1F8F92', '#0B4C50'], pro: ['#DCC8FF', '#8A5AD6', '#4A2590'], pol: ['#BFD2FF', '#5574CC', '#283E86'], dpol: ['#A7DDE0', '#2E8F97', '#0F4F56'], big: ['#F6E7C6', '#D3B276', '#7E6130'], small: ['#EAD2B0', '#BC9258', '#6A4C22'], trna: ['#D9F0B8', '#7FAE3A', '#456714'], rel: ['#F6B6AC', '#C9483A', '#7A1C13'], sp: ['#E3D9F6', '#A48FD3', '#5C4A8A'], heli: ['#CDBBF7', '#7D5BD0', '#46298F'], cap: ['#FFE9A0', '#DDA817', '#7F5B00'] };
  var BASE = { A: '#F3B8A8', T: '#F5DE9C', G: '#B5DDC4', C: '#B4CFF0', U: '#F7C8E2' }, CH = '#E8720C', TIL = '#22323F';
  var C = {
    light: { n0: '#EFEFFA', n1: '#DAD9F0', c0: '#E9F4F1', c1: '#CBE1DB', env: ['#E8E2F7', '#A79AD0', '#6C5DA0'], lab: '#0B1B33', soft: '#40536A', pill: 'rgba(255,255,255,.96)', pillS: '#8FA6B8', drop: 'rgba(255,255,255,.55)', rail: '#7E95A6', bad: '#B3261E', good: '#17603F', ch: '#A34700', sh: 'rgba(20,45,65,.22)', path: 'rgba(255,208,54,.55)', pathS: '#B98500', seg: '#A9BBCB' },
    dark: { n0: '#26263F', n1: '#1A1A2E', c0: '#1B302F', c1: '#122221', env: ['#8E80BD', '#5E5190', '#392F5E'], lab: '#F4F7F8', soft: '#C2D0DA', pill: 'rgba(16,26,36,.95)', pillS: '#6F8A9A', drop: 'rgba(255,255,255,.04)', rail: '#8FA9B7', bad: '#FF9A8F', good: '#8FE0B6', ch: '#FFB36B', sh: 'rgba(0,0,0,.4)', path: 'rgba(255,208,54,.36)', pathS: '#FFD84A', seg: '#5D7386' }
  }, P;

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { g: null, e0: null, e: null, b: null, eds: [], hist: [], sel: 0, tried: '', s: 0, f: 0 }, tab = 'edit', S = { mode: 'explore', q: null, view: 'edit' }, G = null, dpr = 1, font = 'sans-serif', bg = null;
    function setGene(seed){ var g, n = seed, ok; do { g = X.makeGene(M.rng(n++), seed === 4 ? { phase: 0 } : null); ok = X.TRY.every(function(t){ return X.tryEdits(g, t.id); }); } while(!ok); EX.g = g; EX.e0 = X.express(g); EX.b = g.bases; EX.e = EX.e0; EX.eds = []; EX.hist = []; EX.tried = ''; EX.sel = g.L.atg + 11; EX.s = 0; EX.f = 0; EX.d = X.compare(EX.e0, EX.e); }
    setGene(4);

    /* ---- the stage */
    var WHY = { edit: 'Change a base of the DNA and follow it down to the protein', run: 'Watch the gene being copied into RNA and read', copy: 'Copying DNA is not using it: every base is copied, no protein is made' };
    var stage = el('div', 'gp-stage'), head = K.head({ purpose: WHY.edit, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'edit', items: [{ value: 'edit', label: 'Change a base', short: 'Change' }, { value: 'run', label: 'Run the gene', short: 'Run' }, { value: 'copy', label: 'Copy the DNA', short: 'Copy' }], onChange: function(v){ setTab(v); } });
    var chips = el('div', 'gp-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Try a change');
    var scene = el('div', 'gp-scene', '<svg class="gp-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="gp-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var low = el('div', 'gp-low'), table = el('div', 'gp-code'), below = el('div', 'gp-below'); table.hidden = true; below.hidden = true; table.id = 'gp-code';
    var cause = K.cause({ label: 'What the change does' }), why = el('div', 'gp-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    /* a broken splice signal: this gene has one intron, so the intron stays. With an intron on both sides the exon is more often skipped: said and drawn right here */
    var skip = el('div', 'gp-skip', '<svg viewBox="0 0 236 62" role="img" aria-label="A gene with three exons and a broken signal at the end of exon 2: the mRNA has exon 1 joined to exon 3"><path class="i" d="M8 14H228"/><g class="x"><rect x="8" y="4" width="50" height="20" rx="4"/><rect x="178" y="4" width="50" height="20" rx="4"/><rect x="66" y="40" width="50" height="20" rx="4"/><rect x="116" y="40" width="50" height="20" rx="4"/></g><rect class="o" x="93" y="4" width="50" height="20" rx="4"/><path class="b" d="M144 8l12 12M156 8l-12 12"/><path class="l" d="M33 26L88 38M203 26L144 38"/><g class="t"><text x="33" y="18.5">1</text><text x="118" y="18.5" class="k">2</text><text x="203" y="18.5">3</text><text x="91" y="54.5">1</text><text x="141" y="54.5">3</text></g></svg><p><b>With more introns, the exon is usually skipped.</b> This gene has only one intron, so here the intron stays in. In a real cell, much of such RNA never leaves the nucleus.</p>'); skip.hidden = true;
    [head.el, tabs.el, chips, scene, low, table, why, skip, below, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0, said = ''; function say(t){ clearTimeout(sayT); if(t === said) return; sayT = setTimeout(function(){ said = t; live.textContent = t; }, 500); }
    function button(cls, html, label, fn){ var b = el('button', cls, html); b.type = 'button'; if(label){ b.setAttribute('aria-label', label); b.title = label; } b.addEventListener('click', fn); return b; }

    X.TRY.forEach(function(t){ var b = button('gp-chip', t.label, t.name, function(){ tryOne(t.id); }); b.dataset.t = t.id; chips.appendChild(b); });
    function tryOne(id){
      first(); tour.did('try'); T.event('cellbiology-tool-set', { tool: SLUG, what: 'try', id: id }); if(EX.tried === id){ change([], ''); after(); return; }
      var eds = X.tryEdits(EX.g, id); if(eds) change(eds, id, eds[0].id); after();
      function after(){ if(tab === 'run'){ EX.s = 0; A.s = 0; sync(); pl.stop(); if(EX.tried) pl.start(); } }
    }

    /* ---- the letters to choose from, on the picture over the chosen base */
    var ebar = el('div', 'gp-ebar'); ebar.setAttribute('role', 'group'); ebar.setAttribute('aria-label', 'Change the chosen base of the coding strand');
    'ACGT'.split('').forEach(function(L){ var b = button('gp-l', L, 'Make it ' + L, function(){ var i = selIdx(), x = EX.b[i]; if(!x || x.b === L) return; first(); tour.did('base'); change(EX.eds.filter(function(e){ return !(e.op === 'sub' && e.id === x.id); }).concat(orig(x.id) === L ? [] : x.id % 1 ? [{ op: 'sub', id: x.id, b: L }] : [{ op: 'sub', id: x.id, b: L }]), '', x.id); T.event('cellbiology-tool-set', { tool: SLUG, what: 'sub' }); }); b.dataset.l = L; b.style.setProperty('--b', BASE[L]); ebar.appendChild(b); });
    ebar.appendChild(button('gp-l is-w', 'Add', 'Add a base after this one', function(){ var i = selIdx(), x = EX.b[i], y = EX.b[i + 1], L = 'CTGA'.split('').filter(function(c){ return c !== x.b && (!y || c !== y.b); })[0]; first(); tour.did('base'); change(EX.eds.concat([{ op: 'add', id: x.id, b: L }]), '', x.id, 1); T.event('cellbiology-tool-set', { tool: SLUG, what: 'add' }); }));
    ebar.appendChild(button('gp-l is-w', 'Delete', 'Take this base out', function(){ var i = selIdx(), x = EX.b[i]; if(EX.b.length < 120) return; first(); tour.did('base'); change(EX.eds.concat([{ op: 'del', id: x.id }]), '', x.id); T.event('cellbiology-tool-set', { tool: SLUG, what: 'delete' }); }));
    layer.el.appendChild(ebar);
    function orig(id){ var b = EX.g.bases[id]; return b ? b.b : null; }
    function selIdx(){ return clamp(X.firstFrom(EX.b, EX.sel), 0, EX.b.length - 1); }

    /* a new list of changes. Every row then turns over in order, DNA first */
    function change(eds, tried, sel, step, back){
      var was = { b: EX.b, e: EX.e, d: EX.d }; if(!back) EX.hist.push({ eds: EX.eds, tried: EX.tried, sel: EX.sel }); EX.eds = eds; EX.tried = tried || ''; EX.b = X.applyAll(EX.g, eds); EX.e = X.express(EX.g, EX.b); EX.d = X.compare(EX.e0, EX.e); if(sel != null) EX.sel = sel; if(step){ var i = selIdx(); EX.sel = EX.b[Math.min(EX.b.length - 1, i + step)].id; }
      if(EX.tried === '' && !eds.length) EX.hist = []; EX.s = Math.min(EX.s, X.runEnd(EX.e)); A.was = was; A.t = K.reduced() ? 9 : 0; A.s = EX.s; sync(); clearTimeout(change.t); change.t = setTimeout(words, K.reduced() || tab !== 'edit' ? 0 : 1100); kick();
    }
    var bUndo = button('gp-b', K.icon('undo') || '', 'Undo', function(){ var h = EX.hist.pop(); if(h) change(h.eds, h.tried, h.sel, 0, true); }), bReset = button('gp-b', 'Normal gene', 'Back to the normal gene', function(){ change([], ''); if(tab === 'run'){ pl.stop(); EX.s = 0; sync(); } }), bNew = button('gp-b', 'New gene', 'A new gene', function(){ pl.stop(); setGene(10 + Math.floor(Math.random() * 1e6)); A.was = null; A.s = 0; A.f = 0; A.c = null; sync(); words(); kick(); T.event('cellbiology-tool-set', { tool: SLUG, what: 'new-gene' }); }), bCode = button('gp-b', 'Code table', '', function(){ codeOpen(table.hidden); T.event('cellbiology-tool-set', { tool: SLUG, what: 'code-table' }); });
    bUndo.textContent = 'Undo'; bCode.setAttribute('aria-expanded', 'false'); bCode.setAttribute('aria-controls', 'gp-code'); [bUndo, bReset, bNew, bCode].forEach(function(b){ low.appendChild(b); });
    /* ---- the genetic code, one tap away: boxes by first and second base, as in the lesson */
    (function(){
      var h = '<p class="gp-ch">Codons of the mRNA, read 5′ to 3′</p><div class="gp-cg">'; X.ORDER.split('').forEach(function(a){ X.ORDER.split('').forEach(function(b){ var l = [], last = null; X.ORDER.split('').forEach(function(c){ var k = a + b + c, m = X.CODE[k]; if(last && last.m === m) last.c.push(k); else l.push(last = { m: m, c: [k] }); }); h += '<div class="gp-cb">' + l.map(function(x){ return '<p' + (x.m === '*' ? ' class="is-stop"' : '') + '><span>' + x.c.map(function(k){ return '<i data-c="' + k + '">' + k + '</i>'; }).join(' ') + '</span> <b>' + X.THREE[x.m] + '</b></p>'; }).join('') + '</div>'; }); }); table.innerHTML = h + '</div>';
    })();
    function codeOpen(on){ table.hidden = !on; stage.classList.toggle('is-code', on); bCode.setAttribute('aria-expanded', String(on)); codeMark(); requestAnimationFrame(function(){ layout(); if(on && window.innerWidth < 1000) table.scrollIntoView({ block: 'nearest', behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function codeMark(){ if(table.hidden) return; var c = ''; if(!S.q && tab === 'edit'){ var k = X.codonAt(EX.e, X.inMrna(EX.e, selIdx())); if(k) c = EX.e.mrna.substr(k.at, 3); } else if(!S.q && tab === 'run'){ var o = X.run(EX.e, EX.s); if(o.id === 'read') c = EX.e.codons[Math.min(EX.e.codons.length - 1, Math.floor(o.codon + 1e-9) + 1)].c; else if(o.id === 'stop') c = EX.e.mrna.substr(EX.e.stop, 3); } table.querySelectorAll('i').forEach(function(i){ i.classList.toggle('is-on', i.dataset.c === c); }); }

    /* ---- play, for the two films */
    var bar = el('div', 'gp-bar'); layer.el.appendChild(bar);
    var pl = K.player({ min: 0, max: 1, speed: function(){ var o = tab === 'run' ? X.run(EX.e, EX.s).id : ''; return (tab === 'copy' ? 34 : o === 'copy' ? 30 : o === 'read' ? 7 : 15) / range()[1]; }, get: function(){ return val() / range()[1]; }, set: function(v){ setVal(v * range()[1]); }, stops: function(){ var m = range()[1]; if(tab === 'copy') return [60 / m, EX.b.length / m]; var l = []; X.phases(EX.e).forEach(function(p){ if(p.id === 'copy'){ var st = EX.e.stop >= 0 ? EX.e.map[EX.e.stop + 2] - EX.e.t0 + 8 : 0; l.push(p.a + 40, p.a + st); } if(p.id === 'splice') l.push((p.a + p.b) / 2); l.push(p.b - 0.01); }); return l.map(function(x){ return x / m; }).filter(function(x){ return x > 0 && x < 0.999; }); }, hold: 0, onStart: function(){ first(); tour.did('play'); T.event('cellbiology-tool-set', { tool: SLUG, what: 'play' }); }, labels: { play: 'Play', again: 'Play again' } });
    bar.appendChild(pl.el);
    function range(){ return tab === 'edit' ? [0, EX.b.length - 1] : tab === 'copy' ? [0, X.copyEnd(EX.b.length)] : [0, X.runEnd(EX.e)]; }
    function val(){ return tab === 'edit' ? selIdx() : tab === 'copy' ? EX.f : EX.s; }
    function setVal(v){ var r = range(); v = clamp(v, r[0], r[1]); if(tab === 'edit'){ EX.sel = EX.b[Math.round(v)].id; ebarSync(); codeMark(); } else if(tab === 'copy') EX.f = v; else EX.s = v; knob.value(v); words(); pl.paint(); kick(); }

    var knob = K.handle(layer, { key: 'cel-gp-knob', label: 'Place', value: 10, min: 0, step: 1, chip: false, quiet: true,
      at: function(v){ return G && !S.q ? [railX(v), G.rail] : null; }, dir: function(){ return 0; },
      pick: function(x){ if(!G) return null; var r = range(), a = (x - G.r0) / (G.r1 - G.r0) * r[1]; return clamp(tab === 'edit' ? Math.round(a) : Math.round(a * 2) / 2, r[0], r[1]); },
      keys: function(v, key, big){ var d = /^Arrow(Right|Down)$/.test(key) ? 1 : /^Arrow(Left|Up)$/.test(key) ? -1 : key === 'PageUp' ? 10 : key === 'PageDown' ? -10 : 0, r = range(); if(key === 'Home') return r[0]; if(key === 'End') return r[1]; return d ? clamp(v + d * (tab === 'edit' ? 1 : 2) * (big && Math.abs(d) < 10 ? 10 : 1), r[0], r[1]) : undefined; },
      valuetext: function(v){ return tab === 'edit' ? placeText() : cause.text(); }, tag: function(){ return ''; }, tagSide: function(){ return 'right'; },
      onStart: function(){ pl.stop(); }, onInput: function(v){ first(); pl.stop(); tour.did('drag'); setVal(v); } });
    function railX(v){ return mix(G.r0, G.r1, v / range()[1]); }
    // in words: where the chosen base is and what it is part of
    var REG = { up: 'before the promoter', box: 'in the TATA box', spacer: 'between the TATA box and the first RNA base', utr5: 'in exon 1', ex1: 'in exon 1', intron: 'in the intron', ex2: 'in exon 2', stop: 'in exon 2', utr3: 'in exon 2', sig: 'in the tail signal', utr3b: 'in exon 2', down: 'after the end of the RNA' };
    function placeText(){ var i = selIdx(), x = EX.b[i], e = EX.e, m = X.inMrna(e, i), k = X.codonAt(e, m), c = k && e.mrna.substr(k.at, 3); return 'Base ' + x.b + ', ' + REG[X.region(EX.g, x.id)] + (k ? ', codon ' + (k.k + 1) + ', ' + c + ', ' + (k.stop ? 'stop' : X.FULL[X.CODE[c]]) : ''); }

    /* ---- drag the letters sideways, or tap one */
    var dg = null; function local(e){ var r = scene.getBoundingClientRect(), k = r.width / (G ? G.W : r.width) || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    scene.addEventListener('pointerdown', function(e){ if(!G || S.q || tab !== 'edit' || e.target.closest('button,.tk2-handle')) return; var p = local(e); if(p[1] < G.yd - 22) return; dg = { x: p[0], y: p[1], c: A.c ? A.c.d : selIdx(), on: false, id: e.pointerId }; });
    window.addEventListener('pointermove', function(e){ if(!dg || e.pointerId !== dg.id) return; var p = local(e); if(!dg.on && Math.abs(p[0] - dg.x) > 7){ dg.on = true; first(); try{ scene.setPointerCapture(dg.id); }catch(_){} } if(dg.on){ var v = clamp(Math.round(dg.c - (p[0] - dg.x) / G.cw), 0, EX.b.length - 1); if(v !== selIdx()){ tour.did('drag'); setVal(v); } } });
    window.addEventListener('pointerup', function(e){ if(!dg || e.pointerId !== dg.id) return; var d = dg; dg = null; if(d.on) return; var i = hit(d.x, d.y); if(i != null){ first(); tour.did('drag'); setVal(i); } });
    window.addEventListener('pointercancel', function(){ dg = null; });
    function hit(x, y){ var e = EX.e, i; if(y < G.yp + G.th + 14) i = Math.round(A.c.d + (x - G.cx) / G.cw); else { var m = Math.round(A.c.m + (x - G.cx) / G.cw); i = e.map[m]; if(y > G.ya - 24){ var k = X.codonAt(e, m); if(k) i = e.map[k.at + 1]; } } return i == null || i < 0 || i >= EX.b.length ? null : i; }

    function ebarSync(){ var x = EX.b[selIdx()]; ebar.querySelectorAll('[data-l]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.l === x.b)); }); }
    function sync(){
      var q = !!S.q, ed = tab === 'edit'; bar.hidden = q || ed; ebar.hidden = q || !ed; chips.hidden = q || tab === 'copy'; knob.hide(q); [bUndo, bReset].forEach(function(b){ b.hidden = q || tab === 'copy'; }); bNew.hidden = q; bCode.hidden = q ? !(S.q.p.type === 'protein' && !S.q.p.map || S.q.p.type === 'change' && S.q.p.sub !== 'indel' && S.q.p.sub !== 'near') : tab === 'copy'; low.hidden = [bUndo, bReset, bNew, bCode].every(function(b){ return b.hidden; }); if(bCode.hidden && !table.hidden) codeOpen(false);
      var sk = q || tab === 'copy' || !EX.e.fail || !!EX.e.few; if(skip.hidden !== sk){ skip.hidden = sk; requestAnimationFrame(function(){ layout(); }); }
      if(q) return; var r = range(); knob.knob.setAttribute('aria-valuemin', '0'); knob.knob.setAttribute('aria-valuemax', String(Math.round(r[1]))); knob.knob.setAttribute('aria-label', ed ? 'Place on the gene' : 'Time'); knob.value(val()); pl.paint(); ebarSync(); codeMark();
      bUndo.disabled = !EX.hist.length; bReset.disabled = !EX.eds.length; chips.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.t === EX.tried)); });
    }
    function first(){ cue.hide(true); cue2.hide(true); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600, side = vh < 540 && vw > vh;
      if(S.q){ scene.style.height = (S.view === 'map' ? S.q.p.map ? 210 : rowsOn() ? 300 : 170 : S.q.p.sub === 'after' && S.q.done && ph ? 370 : S.q.p.strands.length > 1 || S.q.p.type === 'change' && S.q.done || S.q.p.strands[0].t.length > 18 && ph ? 280 : 220) + 'px'; return; }
      if(side){ scene.style.height = clamp(vh - 62, 292, 360) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.4) - (ph ? 20 : 120)), ph ? 440 : 480, ph ? 540 : 640) + 'px';
    }
    function rowsOn(){ return S.q.p.type === 'where' || S.q.done; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 150) return; if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(W > 900 ? 1.75 : 2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var g = { W: W, H: H, sm: W < 640, side: W >= 640, low: H < 370 };
      if(S.view === 'edit'){ // rows of letters: th the height of one letter
        g.lw = g.side ? 132 : 0; g.x0 = g.lw + 26; g.x1 = W - 26; g.cx = Math.round((g.x0 + g.x1) / 2); g.cw = g.side ? clamp((g.x1 - g.x0) / 29, 22, 33) : clamp((g.x1 - g.x0) / 12, 23, 30); g.r0 = 22; g.r1 = W - 22; g.ov = g.low ? 23 : 30; g.rail = g.ov + (g.low ? 20 : 25); g.by = g.rail + (g.low ? 17 : 22);
        var top = g.by + (g.low ? 47 : 51), lab = g.side ? 0 : 19, reg = 27, fix = reg + 4 * lab + 4 * 7 + 22, av = H - top - 10 - fix; g.th = clamp(av / (g.low ? 5.8 : 7.6), 17, 32); var left = Math.max(0, av - g.th * 5.6), gp = left / 4.4;
        g.lab = lab; g.yd = top + reg + lab; g.yt = g.yd + 7 + g.th * 2 + 9; g.yp = g.yt + gp + lab + 9; g.ye = g.yp + g.th + 7 + gp * 0.62 + 4; g.ym = g.ye + gp * 0.62 + lab + 9; g.ya = g.ym + g.th + 10 + gp * 0.7 + lab + g.th * 0.8; g.ar = clamp(g.th * 0.78, 15, 24);
      } else if(S.view === 'run'){ g.x0 = 14; g.x1 = W - 14; g.r0 = g.low ? 176 : 26; g.r1 = W - 26; g.rail = H - 25; g.yd = g.low ? 62 : g.sm ? 98 : 92; g.yr = g.yd + (g.low ? 40 : clamp(H * 0.14, 62, 84)); g.ye = g.yr + (g.low ? 34 : clamp(H * 0.105, 46, 62)); g.ym = H - (g.low ? 70 : clamp(H * 0.21, 100, 134)); g.z = clamp(H / 480, 0.62, 1.25) * (g.sm ? 0.8 : 1); }
      else if(S.view === 'copy'){ g.x0 = 34; g.x1 = W - 34; g.r0 = g.low ? 176 : 26; g.r1 = W - 26; g.rail = H - 25; g.mid = g.low ? (H - 48) / 2 : (48 + H - 50) / 2 + 4; g.S = clamp((H - 100) * 0.26, 38, 104); g.z = clamp(H / 520, 0.62, 1.1) * (g.sm ? 0.86 : 1); }
      G = g; bg = null; bar.classList.toggle('is-r', g.low); ebar.style.top = (g.by || 0) + 'px'; ebar.style.left = (g.cx || 0) + 'px'; place(); paint(0); requestAnimationFrame(place); kick();
    }
    function place(){ if(!G) return; if(!knob.el.hidden) knob.place(); [cue, cue2].forEach(function(c){ if(c.active()) c.place(); }); }

    /* ================================================================ pens. Light always comes from the top left. */
    function trace(c, p){ c.beginPath(); c.moveTo(p[0][0], p[0][1]); for(var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); }
    function tube(c, p, w, col, cap){ if(p.length < 2) return; c.lineCap = cap || 'round'; c.lineJoin = 'round'; trace(c, p); c.lineWidth = w + 2.2; c.strokeStyle = col[2]; c.stroke(); c.lineWidth = w; c.strokeStyle = col[1]; c.stroke(); c.save(); c.translate(-w * 0.12, -w * 0.2); trace(c, p); c.lineWidth = w * 0.34; c.strokeStyle = col[0]; c.globalAlpha *= 0.9; c.stroke(); c.restore(); }
    function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); }
    var TW = {}; function textW(t, fs){ var k = fs + font + t; if(TW[k] == null){ cx.font = '900 ' + fs + 'px ' + font; TW[k] = cx.measureText(t).width; } return TW[k]; }
    function closed(c, p){ var n = p.length, m = function(i){ var a = p[i % n], b = p[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, s0 = m(n - 1); c.beginPath(); c.moveTo(s0[0], s0[1]); for(var i = 0; i < n; i++){ var e = m(i); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); }
    function solid(c, x, y, k, pts, col, o){ o = o || {}; var p = pts.map(function(q){ return [x + q[0] * k * (o.sx || 1), y + q[1] * k]; }), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; p.forEach(function(q){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); var w = x1 - x0, h = y1 - y0, r = Math.max(w, h); if(!o.flat){ c.save(); c.translate(2, 4); closed(c, p); c.fillStyle = P.sh; c.fill(); c.restore(); } var g = c.createRadialGradient(x0 + w * 0.32, y0 + h * 0.22, r * 0.04, x0 + w * 0.45, y0 + h * 0.45, r * 0.75); g.addColorStop(0, col[0]); g.addColorStop(0.55, col[1]); g.addColorStop(1, col[2]); closed(c, p); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = col[2]; c.stroke(); }
    function ball(c, x, y, r, col){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, col[0]); g.addColorStop(0.6, col[1]); g.addColorStop(1, col[2]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); }
    function fade(c, a, fn){ if(a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); }
    function end(c, x, y, t, col){ var r = G.sm || G.low ? 9.5 : 11.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = P.pill; c.fill(); c.lineWidth = 1.8; c.strokeStyle = col ? col[1] : P.pillS; c.stroke(); txt(c, x + 0.5, y + 0.5, t, { s: G.sm || G.low ? 11 : 13, w: 900 }); }
    // a name with a short line to what it names. tone: a color set, 'bad' or 'ch'
    function lab(c, t, x, y, tx, ty, tone, fs){ fs = fs || (G.sm || G.low ? 12 : 14); var h = fs + 10, w = textW(t, fs) + 18, bad = tone === 'bad'; x = clamp(x, w / 2 + 5, G.W - w / 2 - 5); if(tx != null){ var ex = clamp(tx, x - w / 2 + 12, x + w / 2 - 12), ey = ty > y ? y + h / 2 : y - h / 2; if(Math.hypot(ex - tx, ey - ty) > 5){ c.beginPath(); c.moveTo(ex, ey); c.lineTo(tx, ty); c.lineWidth = 1.7; c.strokeStyle = bad ? P.bad : P.soft; c.stroke(); c.beginPath(); c.arc(tx, ty, 2.5, 0, 7); c.fillStyle = bad ? P.bad : P.soft; c.fill(); } } rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = bad ? '#B3261E' : P.pill; c.fill(); c.lineWidth = 2; c.strokeStyle = bad ? '#fff' : tone === 'ch' ? CH : tone ? tone[1] : P.pillS; c.stroke(); txt(c, x, y + 0.5, t, { s: fs, w: 900, fg: bad ? '#fff' : P.lab }); names.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2, t]); }
    var names = [];
    // a base of the coding strand, or an RNA base from it, is changed when it is new or not the letter it was
    function isNew(x){ return x.id % 1 !== 0 || EX.g.bases[x.id].b !== x.b; }

    /* ================================================================ Change a base: four rows, the chosen base in the middle of each */
    function center(b, e, sel){ var i = clamp(X.firstFrom(b, sel), 0, b.length - 1), m = X.inMrna(e, i); if(m == null) m = i < e.t0 ? i - e.t0 : e.spliced && i >= e.i0 && i < e.i1 ? e.jct - 0.5 : i - e.t0 - (e.spliced ? e.i1 - e.i0 : 0); return { i: i, d: i, m: m }; }
    // how far a row has turned over at column k: 0 the old letter, 1 the new one
    function turn(row, col){ return clamp((A.t - row * 0.26 - Math.min(Math.abs(col), 16) * 0.018) / 0.24, 0, 1); }
    function tile(c, x, y, w, h, t, ch, k, o){ // k below 1: the tile is turning over
      var sy = k >= 1 ? 1 : Math.max(0.04, Math.abs(1 - 2 * k)), yc = y + h / 2; c.save(); c.translate(x, yc); c.scale(1, sy); rr(c, -w / 2, -h / 2, w, h, 5); c.fillStyle = o && o.pale ? (dark() ? '#4A4350' : '#EFE6EB') : BASE[t]; c.fill(); if(ch){ c.lineWidth = 3; c.strokeStyle = CH; c.stroke(); } txt(c, 0, 1, t, { s: Math.min(h * 0.68, w * 0.86, 21), w: 900, fg: o && o.pale && dark() ? '#E8DDE4' : TIL }); c.restore();
    }
    function drawEdit(c, dt){
      var g = EX.g, e = EX.e, was = A.t < 2.2 && A.was ? A.was : null, now = center(EX.b, e, EX.sel), tw = g.L, cw = G.cw, th = G.th, w = cw * 0.86, tb = G.sm || G.low ? 5 : 6.5, x0 = G.x0, x1 = G.x1; if(!A.c || K.reduced()) A.c = { d: now.d, m: now.m }; if(was && !was.c) was.c = center(was.b, was.e, EX.sel);
      if(dt && !K.reduced()){ var f = 1 - Math.exp(-dt * 16); A.c.d = Math.abs(now.d - A.c.d) < 0.01 ? now.d : mix(A.c.d, now.d, f); A.c.m = Math.abs(now.m - A.c.m) < 0.01 ? now.m : mix(A.c.m, now.m, f); }
      var od = now.d - A.c.d, om = now.m - A.c.m, half = Math.ceil((x1 - x0) / 2 / cw) + 1, xd = function(k){ return G.cx + (k + od) * cw; }, xm = function(k){ return G.cx + (k + om) * cw; }, d = shown(), few = d.pre.state === 'few', k, x, L = Math.floor(now.m), fr = now.m - L; // fr: half a column at a splice joint
      overview(c, now.d);
      c.save(); c.beginPath(); c.rect(x0 - 3, 0, x1 - x0 + 6, G.H); c.clip();
      // the path of the chosen base, straight down
      var i = now.i, inP = i >= e.t0 && i < e.t1, mi = X.inMrna(e, i), ck = X.codonAt(e, mi), yb = !inP ? G.yt + 3 : mi == null ? G.yp + th + 6 : !ck ? G.ym + th + 7 : G.ya, fl = K.reduced() || A.t > 1.3 ? 1 : 0.5;
      if(A.t > 1.1 || A.t < 0.01 || !was){ c.fillStyle = P.path; rr(c, G.cx - cw / 2 - 2, G.yd - 6, cw + 4, (ck ? G.ym + th + 8 : yb) - G.yd + 6, 9); c.fill(); if(ck && !ck.stop || ck){ var bx = xm(ck.at + 1 - now.m); c.beginPath(); c.moveTo(G.cx - cw / 2 - 2, G.ym + th + 6); c.lineTo(G.cx + cw / 2 + 2, G.ym + th + 6); c.lineTo(bx + 9, G.ya); c.lineTo(bx - 9, G.ya); c.closePath(); c.fill(); } } else { var yy = G.yd + (G.ya - G.yd) * clamp(A.t / 1.1, 0, 1); c.fillStyle = P.path; rr(c, G.cx - cw / 2 - 2, G.yd - 6, cw + 4, Math.min(yy, yb) - G.yd + 6, 9); c.fill(); }
      // the parts of the gene, named over the DNA
      var runs = [], nm = function(id){ var r = X.region(g, id); return r === 'box' ? 'TATA box' : r === 'intron' ? 'Intron' : r === 'sig' ? 'Tail signal' : /up|spacer|down/.test(r) ? '' : id < tw.don ? 'Exon 1' : 'Exon 2'; }; for(k = -half; k <= half; k++){ var y = EX.b[now.d + k]; if(!y) continue; var n1 = nm(y.id), last = runs[runs.length - 1]; if(last && last.n === n1) last.b = k; else runs.push({ n: n1, a: k, b: k }); }
      runs.forEach(function(u){ if(!u.n) return; var a = Math.max(x0, xd(u.a) - cw / 2 + 2), b = Math.min(x1, xd(u.b) + cw / 2 - 2), col = u.n === 'TATA box' ? COL.pro : u.n === 'Intron' ? COL.intron : COL.rna; if(b - a < 6) return; rr(c, a, G.yd - 11, b - a, 5, 2.5); c.fillStyle = col[1]; c.fill(); var fs = 12.5; if(textW(u.n, fs) < b - a - 4 && (!cue.active() || true)) txt(c, (a + b) / 2, G.yd - 21, u.n, { s: fs, w: 900 }); });
      // DNA
      var dl = Math.max(x0 - 3, xd(-now.d) - cw / 2), dr = Math.min(x1 + 3, xd(EX.b.length - 1 - now.d) + cw / 2); tube(c, [[dl, G.yd], [dr, G.yd]], tb, COL.dna, 'butt'); tube(c, [[dl, G.yt], [dr, G.yt]], tb, COL.dna, 'butt');
      for(k = -half; k <= half; k++){ var a1 = EX.b[now.d + k], q = turn(0, k), a0 = was ? was.b[was.c.d + k] : a1; if(!was) q = 1; var u = q < 0.5 ? a0 : a1; if(!u) continue; if(a0 && a1 && a0.b === a1.b) q = 1; var ch = isNew(u); tile(c, xd(k), G.yd + tb / 2 + 1, w, th, u.b, ch, q); tile(c, xd(k), G.yt - tb / 2 - 1 - th, w, th, X.COMP[u.b], ch, q); }
      gaps(c, now.d, xd, G.yd - 4, G.yt + 4, function(j){ return j; }, half);
      // pre-mRNA, right under the DNA it was copied from
      fade(c, few ? 0.38 : 1, function(){
        var pe = q1(1) ? e : was.e, pb = pe === e ? EX.b : was.b, pc = pe === e ? now.d : was.c.d, y = G.yp + th + tb / 2 + 1; [[pe.t0, pe.i0, COL.rna], [pe.i0, pe.i1, COL.intron], [pe.i1, pe.t1, COL.rna]].forEach(function(z){ var a = Math.max(x0 - 3, xd(z[0] - pc) - cw / 2), b = Math.min(x1 + 3, xd(z[1] - 1 - pc) + cw / 2); if(b > a) tube(c, [[a, y], [b, y]], tb, z[2], 'butt'); });
        for(k = -half; k <= half; k++){ var o1 = rnaAt(EX.b, e, now.d + k), q = was ? turn(1, k) : 1, o0 = was ? rnaAt(was.b, was.e, was.c.d + k) : o1, u = q < 0.5 ? o0 : o1; if(o0 && o1 && o0.t === o1.t) q = 1; if(u) tile(c, xd(k), G.yp, w, th, u.t, u.ch, q, { pale: u.intron }); }
      });
      // mRNA with its cap, tail and codons; the ribosome's chain under it
      fade(c, few || d.mrna.state === 'few' ? 0.38 : 1, function(){
        var me = q1(2) ? e : was.e, mc = me === e ? now.m : was.c.m, n = me.mrna.length, y = G.ym, X0 = function(j){ return xm(j - mc); }, a = Math.max(x0 - 3, X0(0) - cw / 2), b = Math.min(x1 + 3, X0(n - 1 + (me.tail ? 60 : 0)) + cw / 2), ty = y + tb / 2 + 1; if(b > a) tube(c, [[a, y], [b, y]], tb, COL.rna, 'butt');
        if(me.jct > 0){ var jx = X0(me.jct) - cw / 2; if(jx > x0 && jx < x1){ c.beginPath(); c.moveTo(jx, y - 9); c.lineTo(jx, y + 7); c.lineWidth = 3; c.strokeStyle = P.lab; c.stroke(); } }
        me.codons.concat(me.stop >= 0 ? [{ at: me.stop, stop: true }] : []).forEach(function(z, j){ var l = X0(z.at) - cw / 2 + 2, r = X0(z.at + 2) + cw / 2 - 2, yy = ty + th + 5; if(r < x0 || l > x1) return; c.beginPath(); c.moveTo(l, yy - 3); c.lineTo(l, yy); c.lineTo(r, yy); c.lineTo(r, yy - 3); c.lineWidth = 2; c.strokeStyle = z.stop ? P.bad : P.soft; c.stroke(); });
        var k0 = Math.ceil(mc - half - 1), k1 = Math.floor(mc + half + 1); for(var j = k0; j <= k1; j++){ var col = j - mc, o1 = mAt(EX.b, e, now.m + col), q = was ? turn(2, col) : 1, o0 = was ? mAt(was.b, was.e, was.c.m + col) : o1, u = q < 0.5 ? o0 : o1; if(o0 && o1 && o0.t === o1.t) q = 1; if(u) tile(c, xm(col), ty, w, th, u.t, u.ch, q, { pale: u.tail }); }
        if(X0(0) > x0 - 20 && X0(0) < x1 + 60){ var cxx = X0(0) - cw / 2 - 12; ball(c, cxx, y + 2, 11, COL.cap); lab0(c, 'Cap', cxx, y - 15, 'center'); }
      });
      fade(c, few || d.protein.state === 'few' ? 0.38 : 1, function(){
        var pe = q1(3) ? e : was.e, mc = pe === e ? now.m : was.c.m, dp = pe === e ? EX.d.protein : was.d.protein, X0 = function(j){ return xm(j - mc); }, n = pe.codons.length, R = G.ar, r3 = Math.min(cw * 1.5, R * 1.5), from = dp.i == null ? n : dp.i, to = dp.j == null ? n : n - dp.j, sq = was ? turn(3, 0) : 1, ky = sq < 1 ? Math.max(0.05, Math.abs(1 - 2 * sq)) : 1, p0 = EX.e0.codons;
        if(n){ var a = clamp(X0(pe.codons[0].at + 1), x0 - 3, x1 + 3), b = clamp(X0(pe.codons[n - 1].at + 1), x0 - 3, x1 + 3); if(b > a) tube(c, [[a, G.ya], [b, G.ya]], 5, COL.prot, 'butt'); }
        pe.codons.forEach(function(z, j){ var x = X0(z.at + 1), diff = j >= from && j < to && dp.state === 'changed' && dp.kind !== 'short'; if(x < x0 - 40 || x > x1 + 40) return; c.beginPath(); c.moveTo(x, G.ym + tb / 2 + th + 7); c.lineTo(x, G.ya - R); c.lineWidth = 1.6; c.strokeStyle = P.soft; c.globalAlpha *= 0.6; c.stroke(); c.globalAlpha /= 0.6; c.save(); c.translate(x, G.ya); c.scale(1, ky); ball(c, 0, 0, R, COL.prot); if(diff){ c.beginPath(); c.arc(0, 0, R + 1.5, 0, 7); c.lineWidth = 3.4; c.strokeStyle = CH; c.stroke(); } txt(c, 0, 0.5, X.THREE[z.a], { s: Math.min(14, R * 0.78), w: 900, fg: '#fff' }); c.restore(); if(diff && dp.kind === 'one' && p0[j] && !G.low) txt(c, x, G.ya + R + 10, 'was ' + X.THREE[p0[j].a], { s: 12.5, w: 900, fg: P.ch }); else if(j === 0 && !G.low && x > x0 + 16 && x < x1 - 16) txt(c, x, G.ya + R + 10, 'start', { s: 12.5, w: 900 }); });
        if(pe.stop >= 0){ var sx = X0(pe.stop + 1); if(sx > x0 - 30 && sx < x1 + 30){ c.beginPath(); c.moveTo(sx, G.ym + tb / 2 + th + 7); c.lineTo(sx, G.ya - R); c.lineWidth = 1.6; c.strokeStyle = P.bad; c.stroke(); octagon(c, sx, G.ya, R + 1); txt(c, sx, G.ya + 0.5, 'Stop', { s: Math.min(13, R * 0.72), w: 900, fg: '#fff' }); } }
      });
      c.restore();
      // the ends of each strand at the edge of the window
      var l = x0 - 13, r = x1 + 13, LE = function(x){ return clamp(x - cw / 2 - 13, l, r + 99); }, RE = function(x){ return clamp(x + cw / 2 + 13, l - 99, r); }, d0 = LE(xd(-now.d)), d1 = RE(xd(EX.b.length - 1 - now.d)); end(c, d0, G.yd + tb + 3, '5′'); end(c, d1, G.yd + tb + 3, '3′'); end(c, d0, G.yt - tb - 3, '3′'); end(c, d1, G.yt - tb - 3, '5′');
      if(xd(e.t0 - now.d) < x1 - 10 && xd(e.t1 - 1 - now.d) > x0 + 10){ var yq = G.yp + th / 2; end(c, LE(xd(e.t0 - now.d)), yq, '5′', COL.rna); end(c, RE(xd(e.t1 - 1 - now.d)), yq, '3′', COL.rna); } var mend = xm(e.mrna.length - 1 + (e.tail ? 60 : 0) - now.m); if(xm(-now.m) < x1 - 10 && mend > x0 + 10){ end(c, xm(-now.m) - cw / 2 - 12 > l + 6 ? xm(-now.m) - cw / 2 - 36 : l, G.ym + th / 2 + 2, '5′', COL.rna); end(c, RE(mend), G.ym + th / 2 + 2, '3′', COL.rna); }
      // where the path stops short
      var py = function(yy, t, tone){ lab(c, t, G.cx, yy, null, null, tone, 12.5); }; if(!was || A.t > 1.2){ if(!inP) py(G.yp + th * 0.5, i < e.t0 ? 'Not copied. The RNA starts farther right' : 'Not copied. The RNA has ended', null); else if(mi == null) py(G.ym - (G.low ? 9 : 14), 'Cut out with the intron', null); else if(!ck && !few) py(Math.min(G.H - 14, G.ya + (G.low ? 0 : G.ar + 11)), e.start < 0 ? 'No start codon, no protein' : mi < e.start ? 'Before the start codon' : 'After the stop codon', null); }
      // row names, and what has happened to each molecule
      [['DNA', 'dna', G.yd + th + 4, G.yd - 38], ['Pre-mRNA', 'pre', G.yp + th / 2, G.yp - 12], ['mRNA', 'mrna', G.ym + th / 2, G.ym - 14], ['Protein', 'protein', G.ya, G.ya - G.ar - 12]].forEach(function(z){ var D = d[z[1]], on = EX.eds.length || was; if(G.side){ txt(c, 14, z[2] - (on ? 10 : 0), z[0], { s: 15.5, w: 900, al: 'left' }); if(on) pill(c, 12, z[2] + 11, D, 'left'); } else { var yy = z[3]; txt(c, 8, yy, z[0], { s: 13.5, w: 900, al: 'left' }); if(on) pill(c, G.W - 7, yy, D, 'right'); } });
    }
    function lab0(c, t, x, y, al){ txt(c, x, y, t, { s: 12.5, w: 900, al: al }); }
    function q1(row){ return !(A.t < 2.2 && A.was) || turn(row, 0) >= 0.5; }
    function rnaAt(b, e, i){ return i >= e.t0 && i < e.t1 ? { t: X.rna(b[i].b), ch: isNew(b[i]), intron: i >= e.i0 && i < e.i1 } : null; }
    function mAt(b, e, m){ m = Math.round(m); if(m < 0) return null; if(m < e.mrna.length) return { t: e.mrna[m], ch: isNew(b[e.map[m]]) }; return e.tail && m < e.mrna.length + 60 ? { t: 'A', tail: true } : null; }
    function shown(){ var d = EX.d, w = A.t < 2.2 && A.was ? A.was.d : null; if(!w) return d; return { dna: q1(0) ? d.dna : w.dna, pre: q1(1) ? d.pre : w.pre, mrna: q1(2) ? d.mrna : w.mrna, protein: q1(3) ? d.protein : w.protein }; }
    function octagon(c, x, y, r){ c.beginPath(); for(var i = 0; i < 8; i++){ var a = PI / 8 + i * PI / 4; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = '#B3261E'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); }
    function pill(c, x, y, D, al){ var fs = 12.5, st = D.state, t = D.text, mx = al === 'left' ? G.lw - 4 : 210, col; while(textW(t, fs) + 14 > mx && fs > 10) fs -= 0.5; var w = textW(t, fs) + 14, l = al === 'left' ? x : x - w; col = st === 'same' ? P.good : st === 'changed' ? P.ch : P.bad; rr(c, l, y - 10, w, 20, 10); c.fillStyle = P.pill; c.fill(); c.lineWidth = 1.8; c.strokeStyle = col; c.stroke(); txt(c, l + w / 2, y + 0.5, t, { s: fs, w: 900, fg: col }); }
    // a small orange wedge where bases were taken out
    function gaps(c, d0, xf, ya, yb, idx, half){ var ids = EX.b.map(function(x){ return x.id; }), have = {}; ids.forEach(function(i){ have[i] = 1; }); if(A.t < 0.25 && A.was) return; EX.b.forEach(function(x, i){ var nx = EX.b[i + 1]; if(!nx || Math.abs(i - d0) > half) return; var lost = 0, z = Math.floor(x.id) + 1; for(; z < nx.id; z++) if(!have[z]) lost++; if(!lost) return; var X1 = xf(i - d0 + 0.5); c.fillStyle = CH; [[ya, -1], [yb, 1]].forEach(function(v){ c.beginPath(); c.moveTo(X1 - 7, v[0] + v[1] * 9); c.lineTo(X1 + 7, v[0] + v[1] * 9); c.lineTo(X1, v[0]); c.closePath(); c.fill(); }); }); }
    // the whole gene, small: exons as blocks (thin where not translated in the normal gene), the window as a frame
    function overview(c, i){
      var L = EX.g.L, n = EX.b.length, x = function(id){ return mix(G.r0, G.r1, (X.firstFrom(EX.b, id) - 0.5) / (n - 1)); }, y = G.ov, h = G.low ? 11 : 13, fs = 12; c.lineCap = 'butt'; c.lineWidth = 3; c.strokeStyle = COL.dna[1]; c.beginPath(); c.moveTo(G.r0, y); c.lineTo(G.r1, y); c.stroke();
      [[L.box, L.box + 6, COL.pro, h], [L.tss, L.atg, COL.rna, h * 0.55], [L.atg, L.don, COL.rna, h], [L.acc, L.stop + 3, COL.rna, h], [L.stop + 3, L.cut + 1, COL.rna, h * 0.55], [L.don, L.acc, COL.intron, 5]].forEach(function(z){ var a = x(z[0]), b = x(z[1]); rr(c, a, y - z[3] / 2, b - a, z[3], 2.5); c.fillStyle = z[2][1]; c.fill(); });
      var hw = (G.x1 - G.x0) / 2 / G.cw * (G.r1 - G.r0) / (n - 1), px = railX(i); rr(c, clamp(px - hw, G.r0 - 8, G.r1), y - h / 2 - 4, Math.min(px + hw, G.r1 + 8) - Math.max(px - hw, G.r0 - 8), h + 8, 5); c.fillStyle = P.path; c.fill(); c.lineWidth = 2; c.strokeStyle = P.pathS; c.stroke();
      EX.b.forEach(function(b, k){ if(isNew(b)){ c.beginPath(); c.arc(railX(k), y, 4.5, 0, 7); c.fillStyle = CH; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); } }); for(var k = 0; k < n - 1; k++) if(Math.floor(EX.b[k + 1].id - 1e-6) > Math.floor(EX.b[k].id) && Math.ceil(EX.b[k + 1].id) - Math.floor(EX.b[k].id) > 1){ c.beginPath(); c.arc(railX(k + 0.5), y, 4.5, 0, 7); c.fillStyle = CH; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); }
      if(cue.active()) return; [['Promoter', L.box, L.box + 6], ['Exon 1', L.tss, L.don], ['Intron', L.don, L.acc], ['Exon 2', L.acc, L.cut + 1]].forEach(function(z){ var a = x(z[1]), b = x(z[2]), m = (a + b) / 2; if(z[0] === 'Promoter') m = Math.max(m, textW(z[0], fs) / 2 + 4); txt(c, m, y - h / 2 - (G.low ? 9 : 12), z[0], { s: fs, w: 900 }); });
      c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = P.rail; c.globalAlpha = 0.4; c.beginPath(); c.moveTo(G.r0, G.rail); c.lineTo(G.r1, G.rail); c.stroke(); c.globalAlpha = 1;
    }

    /* ================================================================ Run the gene */
    // the double helix of the whole gene, right handed. open(i): 0 paired, 1 apart. Marks lie behind it
    function helix(c, xf, y, i0, i1, a, w, open){
      if(i1 - i0 < 0.5) return; var per = 10.5, kx = Math.abs(xf(1) - xf(0)), ph = function(u){ return 2 * PI * u / per; }, v = function(u, sd){ var o = open ? open(u) : 0; return y + sd * a * mix(Math.cos(ph(u)), 1.55, o); }, half = per / 2, i, st = Math.max(0.35, 2.4 / kx);
      function strand(sd, near){ for(i = Math.floor(i0 / half); i * half < i1; i++){ var fr = sd < 0 ? i % 2 === 0 : i % 2 !== 0; if(fr !== near) continue; var p = [], A0 = Math.max(i0, i * half), B0 = Math.min(i1, (i + 1) * half), n = Math.max(2, Math.ceil((B0 - A0) / st)); if(B0 - A0 < 0.02) continue; for(var j = 0; j <= n; j++){ var u = mix(A0, B0, j / n); p.push([xf(u), v(u, sd)]); } tube(c, p, w, COL.dna); } }
      strand(-1, false); strand(1, false); c.lineCap = 'butt'; for(i = Math.ceil(i0); i < i1; i++){ var u = i + 0.5; if(u > i1 || kx < 3 && i % 2) continue; var L = EX.b[Math.min(EX.b.length - 1, i)].b, p = v(u, -1), q = v(u, 1), m = (p + q) / 2, o = open ? open(u) : 0, x = xf(u), ga = o * a * 0.9; c.lineWidth = clamp(kx * 0.6, 1.8, 4); c.beginPath(); c.moveTo(x, p); c.lineTo(x, m + (p < q ? -ga : ga)); c.strokeStyle = BASE[L]; c.stroke(); c.beginPath(); c.moveTo(x, q); c.lineTo(x, m + (p < q ? ga : -ga)); c.strokeStyle = BASE[X.COMP[L]]; c.stroke(); } strand(-1, true); strand(1, true);
    }
    function marks(c, xf, y, h, names0, upTo, from){ // colored bands behind the DNA: promoter, exons, intron, tail signal
      var L = EX.g.L, x = function(id){ return xf(X.firstFrom(EX.b, id)); }; [['Promoter', L.box - 2, L.box + 7, COL.pro], ['Exon 1', L.tss, L.don, COL.rna], ['Intron', L.don, L.acc, COL.intron], ['Exon 2', L.acc, L.cut + 1, COL.rna]].forEach(function(z){ var a = x(z[1]), b = Math.min(x(z[2]), upTo == null ? 1e9 : xf(upTo)); if(b <= a) return; var cutOff = from != null && xf(from) > a + 2; c.globalAlpha = dark() ? 0.42 : 0.3; rr(c, a, y - h, b - a, 2 * h, 7); c.fillStyle = z[3][1]; c.fill(); c.globalAlpha = 1; if(names0 && !cutOff && (z[0] === 'Promoter' || b - a > textW(z[0], 12) * 0.55)){ var m = z[0] === 'Promoter' ? Math.max((a + b) / 2, textW(z[0], 12.5) / 2 + 5) : (a + b) / 2; txt(c, m, y + names0, z[0], { s: 12.5, w: 900 }); } });
      EX.b.forEach(function(b, k){ if(isNew(b) && (upTo == null || k < upTo)) dot(c, xf(k + 0.5), y - h); }); for(var k = 0; k < EX.b.length - 1; k++) if(Math.ceil(EX.b[k + 1].id) - Math.floor(EX.b[k].id) > 1 && (upTo == null || k < upTo)) dot(c, xf(k + 1), y - h);
    }
    function dot(c, x, y){ c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fillStyle = CH; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); }
    var BLOB = [[-50, -6], [-44, -30], [-18, -42], [14, -40], [42, -28], [54, -4], [46, 22], [20, 36], [-14, 34], [-42, 20]], SMALL = [[-46, 0], [-40, -11], [-10, -10], [14, -12], [40, -10], [47, 2], [38, 16], [6, 21], [-30, 17]], LARGE = [[-52, -4], [-54, -30], [-40, -58], [-18, -68], [2, -74], [24, -66], [44, -54], [54, -26], [50, -3], [20, 2], [-20, 2]];
    function mark(c, x, y, k, on){ c.save(); c.translate(x, y); c.lineWidth = 2; ball(c, 0, 0, 8 * k, on); c.restore(); }
    // a transfer RNA: an L shape on end, its anticodon at the bottom, an amino acid on top
    function trna(c, x, y, h, w, a, turnA){ fade(c, a, function(){ c.save(); c.translate(x, y); c.rotate(turnA || 0); tube(c, [[0, 0], [0, -h * 0.42], [-w * 0.32, -h * 0.55], [0, -h * 0.68], [w * 0.1, -h]], Math.max(3, w * 0.36), COL.trna); tube(c, [[-w * 0.36, -2], [w * 0.36, -2]], 3.4, COL.trna); c.restore(); }); }
    function aaBall(c, x, y, r, a, ch){ ball(c, x, y, r, COL.prot); if(ch){ c.beginPath(); c.arc(x, y, r + 1, 0, 7); c.lineWidth = 2.6; c.strokeStyle = CH; c.stroke(); } txt(c, x, y + 0.5, X.THREE[a], { s: r * 0.84, w: 900, fg: '#fff' }); }
    function drawRun(c){
      var e = EX.e, o = X.run(e, A.s), n = EX.b.length, kx = (G.x1 - G.x0) / n, xf = function(i){ return G.x0 + i * kx; }, L = EX.g.L, z = G.z, a = G.low ? 7 : G.sm ? 8.5 : 14, wd = G.sm || G.low ? 3.4 : 5.6, rw = G.sm || G.low ? 4.6 : 7, few = e.few, ph = o.id, pol = o.pol, polOn = o.bind > 0 && !(o.pol >= e.t1 + 13 && ph !== 'copy'), y = G.yd, yR = G.yr, red = K.reduced();
      // DNA with its marks; polymerase holds about 14 bases open
      marks(c, xf, y, a + 9, -(a + 19)); var bub = polOn && e.box && o.bind >= 1 ? function(u){ return smooth(1 - Math.abs(u - pol + 3) / 9); } : null, away = ph === 'copy' || ph === 'bind' || ph === 'leave' ? 0 : 1, px = xf(pol), py = y + 4;
      if(ph === 'bind') { var bk = smooth(o.bind); px = xf(e.t0) + (1 - bk) * 60 * z; py = y - (1 - bk) * (y + 40); } if(ph === 'leave'){ var lk = smooth(o.leave); px = xf(e.t0) + lk * 90 * z; py = y - lk * (y + 60); } var pa = away ? 0 : 1;
      if(away && o.pol >= 0){ var since = A.s - o.list.filter(function(q){ return q.id === 'copy'; })[0].b, u2 = clamp(since / 14, 0, 1); pa = 1 - u2; px = xf(pol) + u2 * 30; py = y - u2 * 60; bub = null; }
      if(o.bind > 0.25 && ph !== 'leave' && !away && pol < e.t0 + 22 && e.box) solid(c, xf(L.box + 3), y, 0.36 * z, BLOB, COL.pro); // the factor on the TATA box
      fade(c, pa, function(){ solid(c, px, py, 0.92 * z, BLOB, COL.pol); });
      helix(c, xf, y, 0, n, a, wd, bub); end(c, 9, y - a - 3, '5′'); end(c, 9, y + a + 3, '3′'); end(c, G.W - 9, y - a - 3, '3′'); end(c, G.W - 9, y + a + 3, '5′');
      fade(c, pa * 0.45, function(){ solid(c, px, py, 0.92 * z, BLOB, COL.pol, { flat: true }); });
      // pre-mRNA: it peels off the template inside polymerase and hangs under the DNA it came from, its 5' end first
      var N = e.t1 - e.t0, made = o.made, hx = function(i){ return xf(e.t0 + i); }, still = !o.cut && ph === 'copy', drop = e.tail && ph === 'copy' ? smooth((o.pol - e.t1 - 6) / 6) : 1, pyAt = function(i){ var d = made - i; return still || drop < 1 ? mix(yR, y + a * 1.55 + 9, (1 - smooth((d - 7) / Math.max(9, 34 / kx))) * (still ? 1 : 1 - drop)) : yR; };
      function rnaLine(i0, i1, fx, fy){ var p = [], m = Math.max(2, Math.ceil((i1 - i0) * Math.max(kx, 1.2) / 4)); for(var j = 0; j <= m; j++){ var u = mix(i0, i1, j / m); p.push([fx(u), fy(u)]); } return p; }
      function rnaPart(i0, i1, fx, fy, col){ if(i1 - i0 < 0.05) return; tube(c, rnaLine(i0, i1, fx, fy), rw, col, 'butt'); }
      function rungs(i0, i1, fx, fy, len){ c.lineCap = 'butt'; for(var i = Math.ceil(i0); i < i1; i++){ if(kx < 3 && i % 2) continue; var x = fx(i + 0.5), yy = fy(i + 0.5); c.beginPath(); c.moveTo(x, yy); c.lineTo(x, yy - (len || 7)); c.lineWidth = clamp(kx * 0.6, 1.8, 4); c.strokeStyle = BASE[X.rna(EX.b[e.t0 + i].b)]; c.stroke(); } }
      function mdots(fx, fy, f){ for(var i = e.t0; i < e.t0 + made; i++) if(isNew(EX.b[i]) && (!f || f(i - e.t0))) dot(c, fx(i - e.t0 + 0.5), fy(i - e.t0 + 0.5)); }
      var ia = e.i0 - e.t0, ib = e.i1 - e.t0, sp = o.splice, exporting = o.exp > 0, dk = ph === 'decay' ? o.decay : 0;
      if(made > 0.3 && !exporting){
        fade(c, 1 - dk, function(){
          if(sp <= 0){ rungs(0, made, hx, pyAt, 7); rnaPart(0, Math.min(made, ia), hx, pyAt, COL.rna); rnaPart(ia, Math.min(made, ib), hx, pyAt, COL.intron); rnaPart(ib, made, hx, pyAt, COL.rna); mdots(hx, pyAt); }
          else spliceDraw();
        });
        if(dk > 0) for(var q0 = 0; q0 < 26; q0++) fade(c, dk * (1 - dk) * 3, function(){ ball(c, hx(N * q0 / 26) + (rnd(q0, 2) - 0.5) * 40 * dk, yR + rnd(q0, 3) * 50 * dk, 3, COL.rna); });
        var x5 = sp > 0 && e.spliced ? hx(0) + (ib - ia) * kx * smooth((sp - 0.12) / 0.8) : hx(0); if(made > 25) ball(c, x5 - 4, pyAt(0), 6.5, COL.cap); if(made > 4 && dk < 0.5){ end(c, x5 - (made > 25 ? 19 : 13), pyAt(0) + (G.sm ? 6 : 0), '5′', COL.rna); if(ph !== 'copy' || o.cut) end(c, hx(N) + (o.tail > 0 ? 18 * kx * o.tail : 0) + 13, yR, '3′', COL.rna); }
        if(o.tail > 0) tailLine(hx(N), yR, o.tail, kx);
      }
      function tailLine(x, yy, k, kk){ var p = [], m = 18 * k; for(var j = 0; j <= 12; j++) p.push([x + m * kk * j / 12, yy + Math.sin(j * 1.1) * 2.2]); tube(c, p, rw * 0.8, COL.intron, 'butt'); }
      function spliceDraw(){ // step 1: A attacks the intron's start (a loop with a tail); step 2: exon 1 joins exon 2
        var g1 = (ib - ia) * kx, mv = g1 * smooth((sp - 0.12) / 0.8), fx = function(i){ return hx(i) + mv; }, cu = smooth(sp / 0.46), br = e.branch - e.t0, ll = br - ia, tl = ib - br, off = smooth((sp - 0.72) / 0.28), R = ll * kx / (2 * PI) * 1.15, bx = hx(ib) - tl * kx, cy0 = yR + R + 6, dx = off * 14, dy = off * 26;
        fade(c, Math.min(1, sp * 8) * (1 - off), function(){ solid(c, mix(hx((ia + ib) / 2), hx(ib) - g1 * 0.3, cu), yR + 9, clamp(g1 / 105, 0.55, G.low ? 0.8 : 1.2), BLOB, COL.sp, { flat: true }); });
        rungs(0, ia, fx, function(){ return yR; }); rungs(ib, N, hx, function(){ return yR; }); rnaPart(0, ia, fx, function(){ return yR; }, COL.rna); rnaPart(ib, N, hx, function(){ return yR; }, COL.rna);
        var pt = function(u){ var s0 = [hx(u), yR], L1; if(u <= br){ var th = (br - u) / ll * 2 * PI; L1 = [bx - Math.sin(th) * R, cy0 - Math.cos(th) * R]; } else L1 = [mix(bx, hx(ib), (u - br) / tl), yR + 6 * (1 - (u - br) / tl)]; return [mix(s0[0], L1[0], cu) - dx, mix(s0[1], L1[1], cu) + dy]; }; fade(c, 1 - off, function(){ var p = []; for(var j = 0; j <= 60; j++) p.push(pt(mix(ia, ib, j / 60))); tube(c, p, rw * 0.85, COL.intron, 'round'); var bq = pt(br); ball(c, bq[0], bq[1], 6, COL.sp); if(sp < 0.72) txt(c, bq[0], bq[1] + 0.5, 'A', { s: 9.5, w: 900, fg: '#fff' }); });
        mdots(fx, function(){ return yR; }, function(i){ return i < ia; }); mdots(hx, function(){ return yR; }, function(i){ return i >= ib; });
      }
      // the nucleus ends here
      // mRNA: 5' end first through the pore, then along the cytosol
      var Mn = e.mrna.length, km = Math.max((G.W - 60) / (Mn + 24), G.low ? 10 : G.sm ? 10 : 17), bh = G.low ? 13 : G.sm ? 15 : 21, full = (Mn + 24) * km, reading = o.scan > 0, site, cpos;
      if(exporting){
        var P0 = e.codons.length, cc = Math.max(0, o.codon), fl = Math.floor(cc + 1e-9), fc = cc - fl, ps = Math.min(P0 - 1, fl + smooth((fc - 0.62) / 0.36)); if(P0 === 0) ps = 0; var jp = o.scan < 1 || e.start < 0 ? mix(2, e.start < 0 ? Mn - 6 : e.start + 1, smooth(o.scan)) : e.start + 1 + 3 * ps + (ph === 'stuck' ? 14 * o.stuck + (Mn - e.start - 3 * P0) * o.stuck : 0); cpos = jp;
        var pan = clamp((jp + 1.5) * km - G.W * 0.56 + 30, 0, Math.max(0, full - G.W + 56)); if(o.scan <= 0) pan = 0; var X0 = 32 - pan + Math.max(0, (G.W - 56 - full) / 2), bx = function(j){ return X0 + j * km; }, sx = function(j){ var i = j < e.jct || e.jct < 0 ? j : j + (ib - ia); return e.spliced && j < ia ? hx(i) + (ib - ia) * kx : hx(i); }, xp = G.W * 0.5;
        var mp = function(j){ var t = clamp(o.exp * 1.75 - 0.75 * j / (Mn + 18), 0, 1); if(t >= 1) return [bx(j), G.ym]; var A1 = [j > Mn ? hx(N) + (j - Mn) * kx : sx(j), yR]; if(t <= 0) return A1; var u = smooth(t), B1 = [bx(j), G.ym], q = Math.pow(1 - Math.abs(2 * u - 1), 0.7); return [mix(mix(A1[0], B1[0], u), xp, q), u < 0.5 ? mix(yR, G.ye, u * 2) : mix(G.ye, G.ym, u * 2 - 1)]; };
        var pth = function(j0, j1){ var p = [], m = Math.ceil((j1 - j0) * 1.2); for(var j = 0; j <= m; j++) p.push(mp(mix(j0, j1, j / m))); return p; }; var gone = ph === 'stuck' ? smooth((o.stuck - 0.6) / 0.4) : 0;
        fade(c, 1 - gone, function(){
          if(o.exp >= 1 && km >= 5) for(var j = 0; j < Mn; j++){ var bxx = bx(j + 0.5); if(bxx < -10 || bxx > G.W + 10) continue; var on = e.start >= 0 && j >= e.start && j < (e.stop >= 0 ? e.stop + 3 : Mn); c.fillStyle = BASE[e.mrna[j]]; c.globalAlpha = on ? 1 : 0.5; rr(c, bxx - km * 0.43, G.ym - rw / 2 - bh, km * 0.86, bh, 2); c.fill(); if(on) txt(c, bxx, G.ym - rw / 2 - bh / 2 + 0.6, e.mrna[j], { s: Math.min(bh * 0.8, km * 1.05), w: 900, fg: TIL }); c.globalAlpha = 1; }
          tube(c, pth(0, Mn), rw, COL.rna, 'butt'); tube(c, pth(Mn, Mn + 18), rw * 0.8, COL.intron, 'butt'); var h0 = mp(0); ball(c, h0[0] - 4, h0[1], 7, COL.cap); end(c, h0[0] - 19, h0[1], '5′', COL.rna); var h1 = mp(Mn + 18); end(c, h1[0] + 12, h1[1], '3′', COL.rna); for(j = 0; j < Mn; j++) if(isNew(EX.b[e.map[j]])){ var w0 = mp(j + 0.5); dot(c, w0[0], w0[1] + rw); }
        });
        if(reading && !red || reading) ribo(jp, gone);
      }
      function ribo(jp, gone){
        var y0 = G.ym, r = G.low ? 10 : G.sm ? 12.5 : 17, k = Math.min(z * (G.low ? 0.8 : G.sm ? 1.12 : 1.5), (y0 - G.ye - 22 - 2 * r - (G.sm ? r * 1.8 : 0)) / 76), xr = bx(jp + (o.scan >= 1 ? 2 : 0.5)), join = e.start < 0 ? 0 : clamp((A.s - scanEnd() + 5) / 6, 0, 1), part = ph === 'done' ? smooth(o.done * 1.6) : e.start < 0 && ph === 'nostart' ? smooth(o.k) : 0, H1 = 60 * k, cw3 = 3 * km, tw = Math.min(cw3 * 0.9, 22 * k), n2 = e.codons.length, cc = Math.max(0, o.codon), dp = EX.d.protein, sxw = clamp(cw3 * 3.6 / 104 / k, 0.9, 1.6);
        fade(c, (1 - gone) * (1 - part), function(){ solid(c, xr, y0 + rw + 9 * k + part * 22, k, SMALL, COL.small, { sx: sxw }); }); fade(c, join * (1 - gone) * (1 - part), function(){ solid(c, xr, y0 - 9 - (1 - join) * 40 - part * 26, k, LARGE, COL.big, { sx: sxw }); });
        // letters again over the body, so the codon being read can be seen
        fade(c, 1 - gone, function(){ for(var j = Math.max(0, Math.floor(jp - 7)); j < Math.min(Mn, jp + 9); j++){ var x = bx(j + 0.5); rr(c, x - km * 0.43, y0 - rw / 2 - bh, km * 0.86, bh, 2); c.fillStyle = BASE[e.mrna[j]]; c.fill(); txt(c, x, y0 - rw / 2 - bh / 2 + 0.6, e.mrna[j], { s: Math.min(bh * 0.8, km * 1.05), w: 900, fg: TIL }); } tube(c, [[bx(Math.max(0, jp - 7)), y0], [bx(Math.min(Mn, jp + 9)), y0]], rw, COL.rna, 'butt'); });
        if(e.start < 0 || o.scan < 0.82) return; var yb = y0 - rw / 2 - bh - 1, held = null, top = yb - H1 * 0.72;
        for(var q = 0; q < n2; q++){ var ar = q === 0 ? 1 : smooth((cc - (q - 1)) / 0.32), lv = smooth((cc - (q + 1)) / 0.4); if(ar <= 0 || lv >= 1 || ph === 'done') continue; if(q > 0 && o.codon < 0) continue; var x = bx(e.codons[q].at + 1.5) + (1 - ar) * 46 * k - lv * 40 * k, yy = yb - (1 - ar) * 46 * k - lv * 46 * k, has = o.codon < 0 ? q === 0 : q === o.aas - 1; trna(c, x, yy, H1 * 0.62, tw, (ar < 1 ? Math.min(1, ar * 2) : 1 - lv) * (1 - gone), (1 - ar) * 0.35 - lv * 0.35); if(has) held = [x, yy - H1 * 0.62]; else if(q >= o.aas && q > 0) fade(c, Math.min(1, ar * 2), function(){ aaBall(c, x + 2, yy - H1 * 0.62 - r * 0.6, r, e.codons[q].a, chAt(q)); }); }
        if(ph === 'stop'){ var rk = smooth(o.stopK * 2.2), rx = bx(e.stop + 1.5) + (1 - rk) * 50, ry = yb - (1 - rk) * 50; solid(c, rx, ry - H1 * 0.3, k * 0.34, [[-26, 60], [-40, 10], [-24, -50], [14, -60], [36, -10], [22, 60]], COL.rel); }
        var count = Math.max(o.codon < 0 ? 1 : o.aas, 1), rel = ph === 'done' ? smooth(o.done * 1.5) : 0, head0 = held || [bx(e.codons[n2 - 1].at + 1.5), top], pos = [], i, topY = y0 - 9 - 74 * k - r - 1, dir = -1, xx = xr - 6, yy2 = topY, lim0 = r + 5, ord = [];
        // newest first: up the tunnel, then out to the left, turning back at the edge
        for(i = 0; i < count; i++){ if(i === 0) pos.push([head0[0] + 2, head0[1] - r * 0.6]); else { var need = Math.max(1, Math.round((head0[1] - r * 0.6 - topY) / (r * 1.75))); if(i < need) pos.push([mix(head0[0], xx, i / need), mix(head0[1] - r * 0.6, topY, i / need)]); else { if(i > need){ xx += dir * r * 1.85; if(xx < lim0 && dir < 0){ xx = lim0 + r * 0.6; yy2 -= r * 1.8; dir = 1; } } pos.push([xx, yy2 + Math.sin(i * 1.3) * 2]); } } }
        if(rel > 0) pos = pos.map(function(p0, i){ var a0 = G.ye + 12 + r, b0 = y0 - bh - 8 - r, hh = Math.min((b0 - a0) / 2, r * 1.4 * Math.sqrt(count)), b = i * 2.4, R2 = Math.sqrt((i + 0.4) / count), t = [G.W * 0.5 + Math.cos(b) * R2 * Math.max(hh, r * 1.4 * Math.sqrt(count)) * 1.15, (a0 + b0) / 2 + Math.sin(b) * R2 * hh]; return [mix(p0[0], t[0], rel), mix(p0[1], t[1], rel)]; });
        fade(c, 1 - gone, function(){ if(pos.length > 1) tube(c, pos, 3.4, COL.prot); for(i = pos.length - 1; i >= 0; i--) aaBall(c, pos[i][0], pos[i][1], r, e.codons[count - 1 - i].a, chAt(count - 1 - i)); });
        function chAt(q){ return dp.state === 'changed' && dp.kind !== 'short' && dp.kind !== 'lost' && q >= dp.i && q < n2 - (dp.j || 0); } S.pos = pos;
      }
      function scanEnd(){ return o.list.filter(function(q){ return q.id === 'scan'; })[0].b; }
      // names, few at a time
      var up = y - a - (G.low ? 40 : 46), nl = function(t, x, yy, tx, ty, col){ lab(c, t, x, yy, tx, ty, col); };
      if(ph === 'bind' && o.bind > 0.6){ nl('RNA polymerase II', px + 74 * z, y + a + 36, px + 20, py + 26 * z, COL.pol); } if(ph === 'leave') nl('Hardly any RNA', G.W * 0.55, yR + 10, null, null, 'bad');
      if(ph === 'copy'){ var st = e.stop >= 0 ? e.map[e.stop + 2] : null; if(!o.cut && made < N) nl('RNA polymerase II', px + (px > G.W * 0.6 ? -96 : 30) * z, yR + (G.low || G.sm ? 27 : 40), px, y + 32 * z, COL.pol); else nl('Cut after the tail signal', hx(N) - 70, yR + 26, hx(N), yR + 5, COL.rna); if(st != null && pol > st + 3 && made < N) nl('Stop codon: copied, not obeyed', xf(st) - 40, yR - (G.low ? 0 : 0) - (G.low ? 14 : 24), xf(st), pyAt(st - e.t0), 'bad'); else if(made > 32 && made < (G.sm ? 52 : 72) && px - hx(0) > 96) nl('Cap', hx(0) + 6, yR + 24, hx(0) - 4, yR + 6, COL.cap); }
      if(ph === 'splice') { nl(sp < 0.5 ? 'Branch point A' : sp < 0.8 ? 'Exon 1 joins exon 2' : 'The intron is broken down', sp < 0.5 ? hx(e.branch - e.t0) + 60 : hx(ib) + 40, yR - 25, sp < 0.5 ? null : hx(ib), yR - 6, sp < 0.5 ? COL.sp : COL.rna); } if(ph === 'keep') nl({ start: 'No GU: the intron stays', end: 'No AG: the intron stays', branch: 'No branch point A: the intron stays' }[e.fail], hx((ia + ib) / 2), yR + 26, hx((ia + ib) / 2), yR + 4, 'bad');
      if(ph === 'decay') nl('No tail: broken down', G.W / 2, yR + 30, null, null, 'bad'); if(ph === 'tail') nl('Tail: about 200 A', hx(N) - 30, yR + 27, hx(N) + 6 * kx, yR + 4, COL.rna); if(ph === 'export') nl('Pore', xp + 62, G.ye - 1, xp + 26, G.ye, P.env); if(ph === 'scan') nl(o.scan < 0.85 ? 'Small subunit looks for AUG' : 'AUG: start', bx(cpos) + 40, G.ym + (G.low ? 28 : 46) * 1, bx(cpos), G.ym + 22 * z, COL.small);
      if(ph === 'nostart') nl('No good AUG: no protein', G.W / 2, G.ym - 40, null, null, 'bad'); if(ph === 'read'){ var qn = Math.min(e.codons.length - 1, Math.floor(o.codon + 1e-9) + 1), cd = e.codons[qn]; nl(cd.c + ' = ' + X.THREE[cd.a], bx(cd.at + 1.5) + (G.sm ? 56 : 76) * z, G.ym + (G.low ? 28 : 44), bx(cd.at + 1.5), G.ym + rw, COL.prot); } if(ph === 'stop') nl(e.mrna.substr(e.stop, 3) + ' = stop', bx(e.stop + 1.5) + 50, G.ym + (G.low ? 28 : 44), bx(e.stop + 1.5), G.ym + rw, 'bad'); if(ph === 'stuck') nl('No stop: both are destroyed', G.W / 2, G.ym + (G.low ? 28 : 44), null, null, 'bad');
      if(ph === 'done' && o.done > 0.5) nl('Protein: ' + EX.d.protein.text.replace(/^Same$/, EX.eds.length ? 'same as before' : 'finished').replace(/^([A-Z])(?=[a-z]+ (short|from))/, function(m){ return m.toLowerCase(); }), G.W / 2, G.ym + (G.low ? 22 : 36), null, null, EX.d.protein.state === 'same' ? COL.prot : 'ch');
    }

    /* ================================================================ Copy the DNA: the same gene before a cell divides */
    function drawCopy(c){
      var n = EX.b.length, kx = (G.x1 - G.x0) / n, xf = function(i){ return G.x0 + i * kx; }, f = Math.min(A.f, n), z = G.z, a = G.low ? 7 : G.sm ? 8 : 11, wd = G.sm || G.low ? 3.8 : 5.4, S0 = G.S, y = G.mid, w0 = clamp(60 / kx, 8, 30), st = X.copyState(n, A.f - w0 + 8), gp = (G.sm || G.low ? 13 : 19), ap = function(u){ return mix(a, S0, smooth((A.f - u) / w0)); }, i, old = function(sd){ return function(u){ return y + sd * ap(u); }; }, neo = function(sd){ return function(u){ return y + sd * Math.max(2, ap(u) - gp); }; }, L = EX.g.L, lead = Math.min(st.lead, n);
      function ln(fy, i0, i1){ var p = [], m = Math.max(2, Math.ceil((i1 - i0) * kx / 5)); for(var j = 0; j <= m; j++){ var u = mix(i0, i1, j / m); p.push([xf(u), fy(u)]); } return p; }
      // bands on both copies as soon as they are apart
      [-1, 1].forEach(function(sd){ var lim = clamp(A.f - w0, 0, n); marks(c, xf, y + sd * (S0 - gp / 2), gp / 2 + 7, sd * (gp / 2 + 18), lim); }); if(f < n){ c.save(); c.beginPath(); c.rect(xf(f), 0, G.W, G.H); c.clip(); marks(c, xf, y, a + 9, a + 21, null, f); c.restore(); }
      var rung = function(sd, u, both){ var L1 = EX.b[Math.min(n - 1, u)].b, t = sd < 0 ? L1 : X.COMP[L1], x = xf(u + 0.5), p = old(sd)(u + 0.5), q = neo(sd)(u + 0.5), m = (p + q) / 2; c.lineWidth = clamp(kx * 0.6, 1.8, 4); c.beginPath(); c.moveTo(x, p); c.lineTo(x, m); c.strokeStyle = BASE[t]; c.stroke(); if(both){ c.beginPath(); c.moveTo(x, m); c.lineTo(x, q); c.strokeStyle = BASE[X.COMP[t]]; c.stroke(); } }; c.lineCap = 'butt';
      for(i = 0; i < f - 2; i++){ if(kx < 3 && i % 2) continue; rung(1, i, i < lead); rung(-1, i, st.lag.some(function(g){ return i >= g.tip && i < g.b; })); }
      if(f < n) helix(c, xf, y, f, n, a, wd); if(f > 1) [-1, 1].forEach(function(sd){ tube(c, ln(old(sd), 0, f), wd, COL.dna); });
      function head1(p, q, col){ var t = Math.atan2(p[1] - q[1], p[0] - q[0]), r = wd * 1.6; c.save(); c.translate(p[0], p[1]); c.rotate(t); c.beginPath(); c.moveTo(r * 1.2, 0); c.lineTo(-r * 0.5, -r); c.lineTo(-r * 0.1, 0); c.lineTo(-r * 0.5, r); c.closePath(); c.fillStyle = col[1]; c.fill(); c.lineWidth = 1.6; c.strokeStyle = col[2]; c.stroke(); c.restore(); }
      if(lead > 1){ var p1 = ln(neo(1), 0, lead); tube(c, p1, wd, COL.neo, 'butt'); if(lead < n) head1(p1[p1.length - 1], p1[p1.length - 2], COL.neo); } st.lag.forEach(function(g){ if(g.b - g.tip < 0.6) return; var p = ln(neo(-1), g.tip + (g.sealed ? 0 : 0.6), g.b); tube(c, p, wd, COL.neo, 'butt'); if(!g.sealed) head1(p[0], p[1], COL.neo); });
      var busy = lead < n, cur = st.lag.filter(function(g){ return !g.sealed; })[0]; if(busy && f > 2){ solid(c, xf(lead), neo(1)(lead) + gp * 0.4, 0.44 * z, BLOB, COL.dpol, { flat: true }); if(f < n) [0, 1, 2, 3, 4, 5].forEach(function(j){ var t = j * PI / 3 + A.f * 0.25; ball(c, xf(f) + Math.sin(t) * 7 * z - 4, y + Math.cos(t) * 15 * z, 8 * z, COL.heli); }); } if(cur && f > 2) solid(c, xf(cur.tip), neo(-1)(cur.tip) - gp * 0.4, 0.44 * z, BLOB, COL.dpol, { flat: true });
      // ends: each old strand keeps its own, each new strand runs the other way
      end(c, 14, y - ap(0), '5′'); end(c, 14, y + ap(0), '3′'); if(ap(0) > a + gp + 8){ if(st.lag.length && st.lag[0].sealed) end(c, 14, neo(-1)(0) + (G.low ? 5 : 3), '3′', COL.neo); if(lead > 6) end(c, 14, neo(1)(0) - (G.low ? 5 : 3), '5′', COL.neo); } if(f >= n){ var ar = ap(n); end(c, G.W - 14, y - ar, '3′'); end(c, G.W - 14, y + ar, '5′'); if(ar > a + gp + 8 && !busy && st.lag.length === Math.ceil(n / X.OKA)){ end(c, G.W - 14, neo(-1)(n) + (G.low ? 5 : 3), '5′', COL.neo); end(c, G.W - 14, neo(1)(n) - (G.low ? 5 : 3), '3′', COL.neo); } } else { end(c, G.W - 14, y - a - 5, '3′'); end(c, G.W - 14, y + a + 5, '5′'); }
      if(busy && lead > 14 && !(f >= n)) lab(c, 'DNA polymerase', xf(lead) - 46, y + 2, xf(lead), neo(1)(lead) - 10 * z, COL.dpol); else if(!busy && !cur && A.f > n + X.OKA){ lab(c, 'Two copies of the whole gene', G.W / 2, y - (G.low ? 13 : 17), null, null, COL.neo); lab(c, EX.eds.length ? 'Your change is in both. No RNA, no protein' : 'No RNA message, no protein', G.W / 2, y + (G.low ? 13 : 17), null, null, EX.eds.length ? 'ch' : null); }
    }

    /* ================================================================ Test yourself: strands of letters */
    function seqRows(p, done){
      var l = p.strands, a = l[0], one = function(o, x){ return Object.assign({ n: o.n, t: o.t, a: o.a, b: o.b, k: o.k, step: o.step, mark: o.mark }, x || {}); }, R3 = 'rna', out;
      if(p.sub === 'temp' || p.sub === 'dna' || p.sub === 'anti'){ var full = p.sub === 'dna' ? p.m.all : p.key, l5 = a.a === 3; out = [one(a)]; if(done) out.push({ n: p.sub !== 'anti' ? 'RNA' : p.back ? 'Codon' : 'Anticodon', t: l5 ? full : X.rev(full), a: l5 ? 5 : 3, b: l5 ? 3 : 5, k: R3, up: true, grow: l5 ? 1 : -1 }); if(done && p.sub === 'dna'){ if(!l5) out.push({ n: 'RNA turned round, 5′ first', t: full, a: 5, b: 3, k: R3, from: full.indexOf('AUG'), aa: p.key }); else Object.assign(out[1], { from: full.indexOf('AUG'), aa: p.key }); } return out; }
      if(p.sub === 'coding'){ out = [one(a)]; if(done) out.push({ n: 'RNA', t: a.a === 5 ? p.key : X.rev(p.key), a: a.a, b: a.b, k: R3 }); return out; }
      if(p.sub === 'which'){ out = [one(a), one(l[1], { up: true })]; if(done){ var c5 = p.answer === 'bottom' ? a.a === 5 : l[1].a === 5; out.push({ n: 'RNA', t: c5 ? p.rna : X.rev(p.rna), a: c5 ? 5 : 3, b: c5 ? 3 : 5, k: R3 }); } return out; }
      if(p.type === 'protein') return [one(a, done ? { from: p.m.lead, aa: p.m.p, stop: true } : null)];
      if(p.sub === 'near') return [one(a, { from: 0, aa: '***' })];
      if(p.sub === 'indel') return [one(a)]; var N = p.sub === 'sub' ? p.s.slice(0, p.i) + p.b + p.s.slice(p.i + 1) : p.now, aas = function(s){ return s.match(/.../g).map(function(x){ return X.CODE[x]; }).join(''); }; out = [one(a, done ? { from: 0, aa: aas(p.s) } : null)]; if(done) out.push({ n: 'Now', t: N, a: 5, b: 3, k: R3, step: 3, from: 0, aa: aas(N), ch: p.sub === 'sub' ? p.i : p.op === 'add' ? p.i + 1 : null }); return out;
    }
    function drawSeq(c){
      var p = S.q.p, done = S.q.done, rows = seqRows(p, done), W = G.W, H = G.H, wd = 6, un = 0; rows.forEach(function(r){ r.u = function(i){ return i + (r.step ? Math.floor(i / r.step) * 0.45 : 0); }; un = Math.max(un, r.u(r.t.length - 1) + 1); });
      var cw = Math.min((W - 84) / un, W > 700 ? 58 : 44), two = cw < 17.5; if(two) cw = Math.min((W - 84) / (Math.ceil(un / 2) + 1.5), 30); var th = clamp(cw * 1.05, 20, W > 700 ? 50 : 38), items = []; // two: a long strand is written on two lines
      rows.forEach(function(r){ var n = r.t.length, h = r.step ? Math.ceil(n / 2 / r.step) * r.step : Math.ceil(n / 2), L = two && !r.up ? [[0, h], [h, n]] : [[0, n]]; L.forEach(function(z, k){ items.push({ r: r, i0: z[0], i1: z[1], first: k === 0, last: k === L.length - 1, top: k === 0 && !r.up ? r.mark != null ? 32 : 22 : r.up ? 0 : 8, h: (k === 0 && !r.up ? r.mark != null ? 32 : 22 : r.up ? 0 : 8) + wd + th + (r.up ? 20 : 0) + (r.aa ? 52 : 6) }); }); });
      var tot = items.reduce(function(a, b){ return a + b.h; }, 0) + (rows.length - 1) * (G.H > 300 ? 20 : 6), y = Math.max(6, (H - tot) / 2), fd = done ? A.fade : 1;
      items.forEach(function(z, qi){
        var r = z.r, col = r.k === 'dna' ? COL.dna : COL.rna, w = (r.u(z.i1 - 1) - r.u(z.i0) + 1) * cw, x0 = (W - w) / 2, xc = function(i){ return x0 + (r.u(i) - r.u(z.i0) + 0.5) * cw; }, isAns = qi && done && r !== items[0].r && !(p.sub === 'which' && r.up), al = isAns ? smooth(fd * 1.6) : 1; if(z.first && qi) y += r.up ? -4 : G.H > 300 ? 20 : 6;
        fade(c, al, function(){
          if(z.first && !r.up){ txt(c, x0, y + 9, r.n, { s: 14, w: 900, al: 'left' }); } var yt = y + z.top, line = r.up ? yt + th + 3 : yt, ty = r.up ? yt : yt + 4; tube(c, [[x0, line], [x0 + w, line]], wd, col, 'butt');
          for(var i = z.i0; i < z.i1; i++) tile(c, xc(i), ty, cw * 0.86, th, r.t[i], r.ch === i, 1); if(r.mark != null && r.mark >= z.i0 && r.mark < z.i1){ var mx = xc(r.mark); c.beginPath(); c.moveTo(mx - 8, yt - 14); c.lineTo(mx + 8, yt - 14); c.lineTo(mx, yt - 4); c.closePath(); c.fillStyle = CH; c.fill(); rr(c, mx - cw * 0.43 - 1, ty - 1, cw * 0.86 + 2, th + 2, 6); c.lineWidth = 3; c.strokeStyle = CH; c.stroke(); }
          if(r.a && z.first) end(c, x0 - 17, line, r.a + '′', col); if(r.b && z.last) end(c, x0 + w + 17, line, r.b + '′', col); if(r.up) txt(c, x0, line + 17, r.n, { s: 14, w: 900, al: 'left' });
          if(r.aa) fade(c, smooth(fd * 1.6 - 0.4), function(){ var R = clamp(cw * 0.95, 13, W > 700 && G.H > 400 ? 22 : 17), by = r.up ? line + 36 : ty + th + 8 + R; for(var k = 0; k <= r.aa.length; k++){ var at = r.from + k * 3, m = at + 1; if(m < z.i0 || m >= z.i1 || at + 3 > r.t.length) continue; var A1 = r.aa[k], stop = k === r.aa.length || A1 === '*'; if(k === r.aa.length && X.CODE[r.t.substr(at, 3)] !== '*') continue; if(!r.up){ var l0 = xc(Math.max(at, z.i0)) - cw * 0.4, l1 = xc(Math.min(at + 2, z.i1 - 1)) + cw * 0.4; c.beginPath(); c.moveTo(l0, ty + th + 3); c.lineTo(l1, ty + th + 3); c.lineWidth = 2; c.strokeStyle = stop ? P.bad : P.soft; c.stroke(); } if(stop){ octagon(c, xc(m), by, R); txt(c, xc(m), by + 0.5, 'Stop', { s: R * 0.7, w: 900, fg: '#fff' }); if(A1 === '*' && p.sub !== 'near') break; } else { ball(c, xc(m), by, R, COL.prot); txt(c, xc(m), by + 0.5, X.THREE[A1], { s: R * 0.8, w: 900, fg: '#fff' }); } } });
        }); y += z.h - (0);
      });
    }
    // bars: a gene with a marked place, or the parts of an RNA with their lengths
    var PIN = { box: 0.125, pro: 0.125, utr5: 0.235, don: 0.425, intron: 0.52, code: 0.70, stop: 0.80, utr3: 0.85, next: 0.965 };
    function drawMap(c){
      var p = S.q.p, done = S.q.done, W = G.W, H = G.H, x0 = p.map ? 32 : 14, w = W - 2 * x0, y = H * (p.map ? 0.36 : 0.52), fs = G.sm ? 12 : 14, bh = W > 700 && H > 400 ? 38 : 24;
      if(p.map){
        var pw = p.map.map(function(m){ return Math.pow(m[1], 0.6); }), sum = pw.reduce(function(a, b){ return a + b; }, 0), min = G.sm ? 44 : 62, ws = pw.map(function(v){ return Math.max(min, v / sum * w); }), sw = ws.reduce(function(a, b){ return a + b; }, 0), x = x0; ws = ws.map(function(v){ return v * w / sw; }); var segs = p.map.map(function(m, i){ var o = { x: x, w: ws[i], k: m[0], n: m[1], t: m[2] }; x += ws[i]; return o; });
        var bar1 = function(list, yy){ list.forEach(function(q){ var col = q.k === 'in' ? COL.intron : COL.rna, hh = q.k === 'utr' ? bh * 0.6 : q.k === 'in' ? 9 : bh; rr(c, q.x + 1, yy - hh / 2, q.w - 2, hh, 4); var g = c.createLinearGradient(0, yy - hh / 2, 0, yy + hh / 2); g.addColorStop(0, col[0]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g; c.fill(); }); };
        bar1(segs, y); segs.forEach(function(q, i){ var t = q.t, f1 = fs; if(p.sub === 'count' && G.sm) t = ['Before', 'Start to stop', 'After'][i]; else if(textW(t, f1) > q.w - 2) t = t.replace('Exon ', 'E').replace('Intron ', 'I'); txt(c, q.x + q.w / 2, y - bh / 2 - 13, t, { s: f1, w: 900 }); txt(c, q.x + q.w / 2, y + bh / 2 + 14, p.sub === 'count' && q.k === 'code' && !done ? '?' : X.comma(q.n), { s: f1, w: 900, fg: P.soft }); }); end(c, 15, y, '5′', COL.rna); end(c, W - 15, y, '3′', COL.rna);
        if(p.sub === 'long'){ var sx = segs[0].x + segs[0].w * clamp((p.given.u5 + p.given.st * 3) / p.given.e1, 0.1, 0.94); octagon(c, sx, y, 10); }
        if(done && p.sub !== 'count'){ var gv = p.given, ask = gv.ask, keep = ask === 'pre' ? segs : segs.filter(function(q, i){ return q.k === 'ex' ? !(ask === 'skip' && i === gv.skip * 2) : ask === 'keep' && i === gv.j * 2 + 1; }), kw = keep.reduce(function(a, q){ return a + q.w; }, 0), xx = (W - kw) / 2, k = smooth(A.fade), y2 = y + Math.min(H * 0.42, 150); fade(c, k, function(){ var mv = keep.map(function(q){ var o = { x: mix(q.x, xx, k), w: q.w, k: q.k }; xx += q.w; return o; }); bar1(mv, mix(y, y2, k)); if(p.sub === 'long' && ask !== 'pre') octagon(c, mv[0].x + mv[0].w * clamp((gv.u5 + gv.st * 3) / gv.e1, 0.1, 0.94), mix(y, y2, k), 10); txt(c, W / 2, y2 + bh / 2 + 14, ask === 'protein' ? 'The mRNA. The ribosome stops at the red mark' : (ask === 'pre' ? 'Pre-mRNA: ' : 'mRNA: ') + X.comma(p.key) + ' bases', { s: fs, w: 900 }); }); }
        return;
      }
      // the gene, and under it what a normal cell makes from it. Once a place question is done, the rows show what the change did
      var X1 = function(f){ return x0 + f * w; }, on = rowsOn(), gp = on ? Math.min((H - 96) / 3, 120) : 0; y = on ? (H - gp * 3) / 2 + 14 : H * 0.56; var seg = function(yy, a, b, col, hh){ rr(c, a, yy - hh / 2, b - a, hh, 4); var g = c.createLinearGradient(0, yy - hh / 2, 0, yy + hh / 2); g.addColorStop(0, col[0]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g; c.fill(); }; if(gp && gp < 74) bh = 18;
      tube(c, [[X1(0), y - 5], [X1(1), y - 5]], 5, COL.dna, 'butt'); tube(c, [[X1(0), y + 5], [X1(1), y + 5]], 5, COL.dna, 'butt'); seg(y, X1(0.09), X1(0.17), COL.pro, bh); var exs = function(yy, f, k){ [[0.2, 0.27, 0.6, 0], [0.27, 0.42, 1, 0], [0.62, 0.8, 1, 1], [0.8, 0.91, 0.6, 1]].forEach(function(z){ seg(yy, X1(f(z[0], z[3])), X1(f(z[1], z[3])), COL.rna, bh * z[2]); }); if(k) seg(yy, X1(f(0.42, 0)), X1(f(0.62, 1)), COL.intron, bh * 0.45); }, id0 = function(v){ return v; }; exs(y, id0, true);
      [['Promoter', 0.13], ['Exon 1', 0.31], ['Intron', 0.52], ['Exon 2', 0.755]].forEach(function(z){ txt(c, Math.max(X1(z[1]), textW(z[0], fs) / 2 + 6), y + bh / 2 + (gp && gp < 74 ? 11 : 15), z[0], { s: fs, w: 900 }); }); c.beginPath(); c.moveTo(X1(0.27), y - bh / 2); c.lineTo(X1(0.27), y + bh / 2); c.lineWidth = 3; c.strokeStyle = '#17603F'; c.stroke(); octagon(c, X1(0.8), y, bh * 0.3); if(!p.pin || p.late){ txt(c, X1(0.27), y - bh / 2 - 12, 'start', { s: fs - 1, w: 900 }); txt(c, X1(0.8), y - bh / 2 - 12, 'stop', { s: fs - 1, w: 900 }); }
      if(on){
        var ef = done && p.sub === 'site' ? X.SITE[p.site].eff : '', al = p.type === 'where' ? 1 : smooth(A.fade), few = ef === 'few' ? mix(1, 0.22, smooth(A.fade)) : 1, y2 = y + gp, y3 = y + gp * 2, y4 = y + gp * 3, long = ef === 'long' ? smooth(A.fade) : 0, sh = function(v, e2){ return v + (e2 ? -0.1 : 0.1) * (1 - long); }, stopAt = ef === 'short' ? 0.70 : ef === 'longp' ? 0.85 : 0.8, name = function(t, yy, ch){ if(G.sm) txt(c, 8, yy - bh / 2 - 9, t, { s: fs, w: 900, al: 'left', fg: ch ? P.ch : P.lab }); else txt(c, 14, yy, t, { s: fs, w: 900, al: 'left', fg: ch ? P.ch : P.lab }); };
        fade(c, al, function(){ fade(c, few, function(){ exs(y2, id0, true); c.save(); c.setLineDash([4, 5]); c.lineWidth = 1.6; c.strokeStyle = P.soft; [[0.2, 0], [0.42, 0], [0.62, 1], [0.91, 1]].forEach(function(z){ c.beginPath(); c.moveTo(X1(z[0]), y2 + bh / 2 + 2); c.lineTo(X1(sh(z[0], z[1])), y3 - bh / 2 - 2); c.stroke(); }); c.restore(); exs(y3, sh, long > 0); ball(c, X1(sh(0.2, 0)) - 5, y3, 7, COL.cap); octagon(c, X1(sh(ef === 'longp' ? 0.85 : 0.8, 1)), y3, bh * 0.3); if(ef === 'short') octagon(c, X1(sh(0.7, 1)), y3, bh * 0.3);
            var a = X1(sh(0.27, 0)), b = long ? X1(0.5) : X1(sh(stopAt, 1)), rb = clamp((b - a) / 30, 5, 10), nb = Math.max(2, Math.round((b - a) / (rb * 2.1))), nn = X1(sh(0.42, 0)), sp = X1(sh(0.8, 1)); tube(c, [[a, y4], [a + (nb - 1) * rb * 2.1, y4]], 3, COL.prot); for(var q = 0; q < nb; q++){ var bx = a + q * rb * 2.1; ball(c, bx, y4, rb, COL.prot); if(long && bx > nn || ef === 'longp' && bx > sp - rb){ c.beginPath(); c.arc(bx, y4, rb + 0.5, 0, 7); c.lineWidth = 2.4; c.strokeStyle = CH; c.stroke(); } } });
          name('Pre-mRNA', y2, ef === 'few'); name(ef === 'long' ? 'mRNA, longer' : ef === 'few' ? 'mRNA, hardly any' : 'mRNA', y3, ef === 'long' || ef === 'few'); name(ef === 'short' ? 'Protein, shorter' : ef === 'longp' ? 'Protein, longer' : ef === 'long' ? 'Protein, wrong' : ef === 'few' ? 'Protein, hardly any' : 'Protein', y4, /short|long|few/.test(ef)); if(p.sub === 'site' && p.site !== 'box' && done){ dot(c, X1(PIN[p.pin]), y2 - bh / 2); if(p.site !== 'intron') dot(c, X1(sh(PIN[p.pin], PIN[p.pin] > 0.5 ? 1 : 0)), y3 - bh / 2); } });
      }
      if(p.pin && (!p.late || done)){ var px = X1(PIN[p.pin]); lab(c, done && p.late ? 'Here' : 'Changed here', px, y - bh / 2 - (gp && gp < 74 ? 20 : 34), px, y - bh / 2 - 1, 'ch'); }
    }

    /* ================================================================ paint */
    var A = { s: 0, f: 0, t: 9, fade: 1, c: null, was: null }, raf = 0, last = 0, clock = 0, seen = true, frame = 0;
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, g, i; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); var ye = G.ye || H + 40; g = c.createLinearGradient(0, 0, 0, ye); g.addColorStop(0, P.n0); g.addColorStop(1, P.n1); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if(G.ye){ g = c.createLinearGradient(0, ye, 0, H); g.addColorStop(0, P.c0); g.addColorStop(1, P.c1); c.fillStyle = g; c.fillRect(0, ye, W, H - ye); }
      for(i = 0; i < 20; i++){ var x = rnd(i, 1) * W, y = rnd(i, 2) * H, r = 14 + rnd(i, 3) * 54; g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, P.drop); g.addColorStop(1, 'rgba(255,255,255,0)'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); }
      if(G.ye){ // the nuclear envelope: two membranes, joined at each pore
        var gx = S.view === 'run' ? W * 0.5 : G.cx, d = G.low || G.sm ? 3.6 : 5, hole = S.view === 'run' ? 20 : 17, seg = function(a, b){ [-1, 1].forEach(function(k){ tube(c, [[a, ye + k * d], [b, ye + k * d]], d * 0.9, P.env, 'butt'); }); [[a, a > 0], [b, b < W]].forEach(function(z){ if(z[1]){ c.beginPath(); c.arc(z[0], ye, d * 1.45, 0, 7); c.fillStyle = P.env[1]; c.fill(); c.strokeStyle = P.env[2]; c.lineWidth = 1.2; c.stroke(); } }); }; seg(0, gx - hole); seg(gx + hole, W); [-1, 1].forEach(function(k){ ball(c, gx + k * hole, ye - d * 1.9, d * 1.1, P.env); ball(c, gx + k * hole, ye + d * 1.9, d * 1.1, P.env); });
        if(S.view === 'run' || G.side && G.H > 480){ var fs = G.low ? 11.5 : 13, lf = S.view === 'edit', xr = lf ? 14 : W - 10; if(!lf || ye - 22 > G.yp + G.th / 2 + 22 && ye + 23 < G.ym + G.th / 2 - 19){ txt(c, xr, ye - 14, 'Nucleus', { s: fs, w: 800, al: lf ? 'left' : 'right', fg: P.soft }); txt(c, xr, ye + 15, 'Cytosol', { s: fs, w: 800, al: lf ? 'left' : 'right', fg: P.soft }); } }
      }
      return v;
    }
    function rail(c){ if(S.q || tab === 'edit') return; c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = P.rail; c.globalAlpha = 0.35; c.beginPath(); c.moveTo(G.r0, G.rail); c.lineTo(G.r1, G.rail); c.stroke(); c.globalAlpha = 1; var v = railX(tab === 'copy' ? A.f : A.s); c.strokeStyle = tab === 'copy' ? COL.neo[1] : COL.pol[1]; c.beginPath(); c.moveTo(G.r0, G.rail); c.lineTo(v, G.rail); c.stroke(); if(tab === 'run') X.phases(EX.e).forEach(function(q, i){ if(!i) return; c.beginPath(); c.arc(railX(q.a), G.rail, 3.4, 0, 7); c.fillStyle = P.pill; c.fill(); c.lineWidth = 1.6; c.strokeStyle = P.rail; c.stroke(); }); }
    function paint(dt){
      if(!G) return; if(!bg) bg = drawBg(); var c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); names = [];
      if(S.view === 'seq') drawSeq(c); else if(S.view === 'map') drawMap(c); else if(S.view === 'run'){ rail(c); drawRun(c); } else if(S.view === 'copy'){ rail(c); drawCopy(c); } else drawEdit(c, dt || 0);
    }
    function kick(){ if(!raf && !document.hidden && seen){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden || !scene.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, red = K.reduced(), busy = false; last = t; clock += dt; frame++;
      if(red){ A.s = EX.s; A.f = EX.f; A.t = 9; A.fade = 1; } else { ['s', 'f'].forEach(function(k){ if(Math.abs(EX[k] - A[k]) < 0.05) A[k] = EX[k]; else { A[k] = mix(A[k], EX[k], 1 - Math.exp(-dt * 22)); busy = true; } }); if(A.t < 3){ A.t += dt; busy = true; } else A.was = null; if(A.fade < 1){ A.fade = Math.min(1, A.fade + dt * 0.9); busy = true; } if(S.view === 'edit' && A.c){ var w = center(EX.b, EX.e, EX.sel); if(w.d !== A.c.d || w.m !== A.c.m) busy = true; } }
      paint(dt); if((busy || pl.playing()) && !document.hidden && seen) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) kick(); }).observe(scene);

    /* ---- words */
    function words(){
      var t; if(S.q){ var p = S.q.p; t = p.strands ? p.strands.map(function(l){ return l.n + ': ' + (l.a ? l.a + ' prime end, ' : '') + l.t.split('').join(' ') + (l.b ? ', ' + l.b + ' prime end' : '') + (l.mark != null ? '. Marked: base ' + (l.mark + 1) + ', ' + l.t[l.mark] : ''); }).join('. ') : p.map ? p.map.map(function(m){ return m[2] + (p.sub === 'count' && m[0] === 'code' ? '' : ' ' + m[1] + ' bases'); }).join(', ') : 'A gene: promoter, exon 1, intron, exon 2.'; cv.setAttribute('aria-label', t); return; }
      if(tab === 'edit'){ cause.set(X.chain(EX.g, EX.eds, EX.e0, EX.e)); var d = EX.d; t = placeText() + '. ' + (EX.eds.length ? 'DNA: ' + d.dna.text + '. Pre-mRNA: ' + d.pre.text + '. mRNA: ' + d.mrna.text + '. Protein: ' + d.protein.text + '. ' : '') + cause.text(); }
      else if(tab === 'run'){ cause.set(X.runChain(EX.e, EX.s)); t = 'The gene at work. ' + cause.text(); } else { cause.set(X.copyChain(EX.b.length, EX.f, EX.eds.length)); t = 'The DNA being copied. ' + cause.text(); }
      codeMark(); cv.setAttribute('aria-label', t); if(!pl.playing()) say(t);
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    var cue = K.cue(layer, { key: 'cel-gp-base', text: 'Tap a letter to change this base', side: 'above', at: function(){ return G ? [G.cx, G.by] : [0, 0]; } });
    var cue2 = K.cue(layer, { key: 'cel-gp-play', text: 'Press Play', side: 'right', at: function(){ var b = pl.el.getBoundingClientRect(), r = scene.getBoundingClientRect(); return [b.right - r.left + 2, b.top - r.top + b.height / 2]; } });
    var tourAt = ''; // 'edit' while a step points at something only the first tab has
    var tour = K.tour({ key: 'cel-gp', label: 'Show me how', steps: [
      { id: 'base', text: 'Tap a letter to change the yellow base. The rows below follow, one after the other.', target: function(){ tourAt = 'edit'; return ebar; } },
      { id: 'drag', text: 'Drag the letters sideways, or this knob, to choose another base.', target: function(){ tourAt = 'edit'; return knob.knob; } },
      { id: 'try', text: 'Or pick a ready made change here.', target: function(){ tourAt = ''; return chips; } },
      { id: 'play', text: 'Under “Run the gene”, see the same change at work in the cell.', target: function(){ return tab === 'run' ? pl.el : tabs.el.querySelectorAll('button')[1]; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first2(); if(!S.q && tab !== 'edit'){ tabs.value('edit'); setTab('edit', true); } tour.start(true); }
    function first2(){ cue.hide(false); cue2.hide(false); }
    function setTab(v, keep){ if(v === tab && !S.q && G && !keep) return; pl.stop(); tab = v; if(S.q) return; if(!keep && v !== 'edit' && tour.active()){ if(tourAt === 'edit' || v === 'copy') tour.stop(); else tour.did('try'); } first2(); head.purpose(WHY[v]); show(); cueOn(); refHtml(); T.event('cellbiology-tool-mode', { tool: SLUG, mode: v }); }
    function cueOn(){ if(tab === 'edit') cue.show(); else cue2.show(); if(tab === 'edit') kick(); }
    function show(){ S.view = tab; A.fade = 1; A.t = 9; A.was = null; A.s = EX.s; A.f = EX.f; A.c = null; G = null; sync(); layout('x'); sync(); place(); words(); }
    var ref = el('div', 'gp-ref');
    function refHtml(){
      if(ref._k) return; ref._k = 1;
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">Three machines, three stretches of the gene</h3>' + T.dataTable(['Process', 'Machine', 'Starts', 'Stops'], [['Replication (makes DNA)', 'DNA polymerase', 'At origins, once before a cell divides', 'When all the DNA is copied'], ['Transcription (makes RNA)', 'RNA polymerase II', 'At the first RNA base, placed by the promoter', 'After the tail signal. It does not read codons'], ['Translation (makes protein)', 'Ribosome', 'At the first good AUG', 'At the first stop codon in step']], 'Where each machine starts and stops') +
        '<h3 class="ls-title-l">Which strand?</h3><p>The upper strand is the coding strand, written 5′ to 3′. RNA polymerase reads the lower one, the template, from 3′ to 5′. So the RNA reads like the coding strand, with U for T.</p>' +
        '<h3 class="ls-title-l">The rules this tool follows</h3><p>The promoter works while its TATA box reads TATAAA or TATATA. The intron is cut out while it has GU at its start, AG at its end and the branch point A. The RNA is cut 15 bases after AAUAAA (AUUAAA works too). The ribosome starts at the first AUG that has an A or G three bases before it or a G right after it.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The gene is invented and very short. Real human genes are often thousands of bases long, and real introns are longer than this one. Many human promoters have no TATA box.</p><p>In the cell the RNA is capped and mostly spliced while it is still being copied. Here one step follows the other.</p><p>A broken splice signal has several possible results. In human genes the most common one is that the cell skips the whole exon beside it. That needs an intron on both sides of the exon, and this gene has only one intron. The cell may also use another GU or AG nearby, or leave the intron in, as shown here. RNA that still holds an intron is mostly held back in the nucleus and broken down. A change deep in an intron can make a new splice site. That is left out here.</p><p>A broken TATA box or tail signal is shown as “hardly any”. How much is left differs from gene to gene.</p><p>Cells often destroy an mRNA with an early stop codon. This check, called nonsense-mediated decay, needs a splice joint more than about 50 bases after the stop. In this short gene no stop lies that far ahead. In a long gene such a change often lowers the amount of mRNA as well.</p><p>One amino acid fewer or another one can matter a lot or not at all. The letters alone do not tell you how well a protein works.</p><p>When the DNA is copied, one fork is shown, coming from the left. The Replication Fork Lab shows its proteins.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(function(){ if(S.mode !== 'explore') go2('explore', true); startTour(); }, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0, last: '' }, card = el('div', 'gp-q'), det = el('div', 'ls-drill-det'), pick = null, mk = [];
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ var p, sd, n = 0; do { sd = seed || 10000 + Math.floor(Math.random() * 89999); p = X.generate(M.rng(sd), Z.type || undefined); } while(!seed && p.sub === Z.last && ++n < 6); Z.last = p.sub; Z.cur = { p: p, seed: sd, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
        function openQ(){
      var q = S.q, p = q.p; pl.stop(); S.view = p.strands ? 'seq' : 'map'; A.fade = 1; codeOpen(false);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; var ask = p.text, lead = '', sp = p.text.length > 120 && /^(.*[.!?)]) ([^.?]+\?)$/.exec(p.text); if(sp){ ask = sp[2]; lead = sp[1] + ' '; } // a long story reads better under its question
      s.task({ kicker: ty.label, title: ask, todo: lead + p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; G = null; sync(); layout('x'); words();
      var form = el('form', 'gp-form'), msg = el('div', 'gp-msg'), sol = el('ol', 'gp-sol'), act = el('div', 'gp-act'), ops = [], inp = null, num = null, tb = p.table ? el('div', 'gp-tb', T.dataTable(p.table.head, p.table.rows, 'Results')) : null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!p.options){ num = el('label', 'gp-num' + (p.strands ? ' is-w' : ''), '<span class="gp-lab">Your answer</span><span class="gp-in"><input type="text" autocomplete="off" autocapitalize="' + (p.strands && !p.aa ? 'characters' : 'off') + '" spellcheck="false" enterkeyhint="done"' + (p.strands ? '' : ' inputmode="decimal"') + '><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'gp-ops' + (p.options.every(function(o){ return o.t.length < 13; }) ? ' is-row' : '')); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'gp-op', '<input type="radio" name="gp-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri gp-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, tb, sol, act] : [tb, form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return x && !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var c0 = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, inp ? inp.value : c0 ? c0.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); if(c0) c0.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = p.aa ? X.names(p.key) : p.strands ? p.key : X.comma(p.key); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++; A.fade = K.reduced() ? 1 : 0;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + X.answerText(p) + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); var see = p.sub === 'site' && { box: ['box', 'run'], intron: ['intron', 'edit'], gu: ['splice', 'run'], third: ['third', 'edit'], early: ['stop', 'run'] }[p.site] || p.sub === 'long' && ['stop', 'run'] || p.sub === 'data' && { box: ['box', 'run'], gu: ['splice', 'run'], early: ['stop', 'run'], intron: ['intron', 'edit'] }[p.id] || p.type === 'copy' && p.sub === 'cells' && p.ask === 'div' && ['', 'copy']; if(see) act.appendChild(btn('Watch this in Explore', 'gp-quiet', function(){ tab = see[1]; if(see[0]){ var ed = X.tryEdits(EX.g, see[0]); change(ed, see[0], ed[0].id); } EX.s = EX.f = A.s = A.f = 0; tabs.value(tab); go2('explore', true); if(tab !== 'edit' && !K.reduced()) pl.start(); }));
        if(Z.n > 1) act.appendChild(el('p', 'gp-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('cellbiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout('x'); words(); kick(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go2(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; pl.stop(); first2(); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); codeOpen(false); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(); cueOn(); }
      refHtml(); if(user) T.event('cellbiology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'gp-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go2(v, true); } });
    s.mode('explore'); var tq = /[?&]tab=(run|copy)\b/.exec(location.search); if(tq){ tab = tq[1]; tabs.value(tab); head.purpose(WHY[tab]); } show(); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go2('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go2('quiz', false); else cueOn();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ TW = {}; layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) kick(); });

    // read by the checks, never by the page
    window.__gp = { S: S, A: A, EX: EX, X: X, G: function(){ return G; }, names: function(){ return names; }, q: function(){ return S.q; }, tab: function(){ return tab; }, set: setVal, edit: change, tryOne: tryOne, gene: function(n){ setGene(n); A.was = null; A.c = null; sync(); words(); kick(); }, problem: function(sd2, t, sub){ Z.type = t || ''; if(sub){ for(var i = sd2; ; i++) if(X.generate(M.rng(i), t).sub === sub){ sd2 = i; break; } } newProblem(sd2); return S.q.p; }, pl: pl };
  });
})();
