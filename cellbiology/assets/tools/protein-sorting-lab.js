/* Protein Sorting Lab (cellbiology/tools/protein-sorting-lab.html): docs/tools-v2-protein-sorting-lab-brief.md. OWNED BY THIS
   TOOL ONLY. One idea: a protein goes where its signals send it, and with none it stays in the cytosol, where it was made.
   Four tabs on one canvas. Build a protein: signals dropped on a chain, and the protein travels. Find the signal: cut a piece out,
   or give it to GFP. Break a part: seven kinds of protein in a cell without one of its parts. Membrane protein: the chain weaves.

   Where a protein goes is decided only by CelMath.proteinSortingLab.route(p, broken), and topology only by membrane(m). The picture
   is a function of (protein, route, seconds): pose() places 24 beads of the chain, so folding, threading and travel are one motion
   and a step back is the same film backward. Places are given for a wide and a tall cell in geo(); sizes follow k. */
(function(){
  'use strict';
  var T = window.CelTools, M = window.CelMath, K = window.LevlKit2, X = M && M.proteinSortingLab;
  if(!T || !X) return;
  var esc = T.esc, PI = Math.PI, SLUG = 'protein-sorting-lab', NB = 24;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function smooth(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function part(u, a, b){ return clamp((u - a) / (b - a), 0, 1); }
  function lerp(p, q, t){ return [mix(p[0], q[0], t), mix(p[1], q[1], t)]; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* A signal has the color of the place it leads to, [light, mid, deep]. The protein is yellow. */
  var COL = { er: ['#FFC48F', '#C85A06', '#7A3500'], kdel: ['#8FE0D8', '#0F7F78', '#064A46'], patch: ['#EFA9E0', '#A23A8E', '#5E1752'], nls: ['#B9B9FF', '#5151C6', '#2A2A7E'], nes: ['#A8DCF7', '#1F7BAE', '#0B4566'], mt: ['#FFB19E', '#BC4227', '#6E1E0C'], skl: ['#B4E3A5', '#3B7F30', '#1C4A15'], prot: ['#FFF0B8', '#F0B429', '#8A6200'],
    ribo: ['#F3E2C2', '#C9A66B', '#75582A'], srp: ['#D9E3EA', '#7F97A8', '#3D5362'], gfp: ['#E4FFB0', '#8CCB1E', '#486F05'], none: ['#E3E8EB', '#9FAFB9', '#55656F'] };
  var CCOL = { sec: 'er', erp: 'kdel', lyso: 'patch', nucl: 'nls', shut: 'nes', mito: 'mt', pero: 'skl' };
  var C = {
    light: { o0: '#F6F1E7', o1: '#E9DFCC', c0: '#E9F5F2', c1: '#CBE3DE', pm: ['#C9DDE8', '#7FA3B8', '#3F6377'], nu: ['#E9E6FA', '#CFC9F0'], ne: ['#CFC8EF', '#8E83C9', '#544A92'], er: ['#C2ECE6', '#5DB5AB', '#1F6E66'], erL: '#EAFBF8', go: ['#FBE3B2', '#DDA540', '#8B5E10'], goL: '#FFF7E3', mi: ['#F7C6B8', '#D0715A', '#8A3522'], miL: '#FFF1EC', px: ['#CFEBC4', '#7DB46D', '#3D6F31'], pxL: '#F3FBEF', ly: ['#EDC6E4', '#B567A5', '#6E2B60'], lyL: '#FBEFF8', lab: '#0B1B33', soft: '#33475A', halo: 'rgba(255,255,255,.88)', pill: 'rgba(255,255,255,.97)', pillS: '#8FA6B8', sh: 'rgba(20,45,65,.2)', dot: 'rgba(60,100,110,.16)', bad: '#B3261E', lip: ['#F6D9A8', '#D9A24E', '#8E6117'], tail: '#E2C48F', lum: '#D8F3EE', out: '#F3EBDB' },
    dark: { o0: '#2A2620', o1: '#1F1C17', c0: '#1B3036', c1: '#13242A', pm: ['#7FA0B2', '#4D7084', '#26404E'], nu: ['#2E2C4C', '#232140'], ne: ['#8D82C4', '#5B5194', '#352D63'], er: ['#5FAEA5', '#2F7F77', '#134943'], erL: '#173B3A', go: ['#D6A851', '#9A6D1E', '#5B3E0A'], goL: '#3A2F17', mi: ['#D08370', '#96432E', '#592113'], miL: '#3A211C', px: ['#8CC07D', '#4E8440', '#2A4F20'], pxL: '#1F3320', ly: ['#C07FB2', '#84407A', '#4C1D45'], lyL: '#351F32', lab: '#F4F7F8', soft: '#D2DEE5', halo: 'rgba(14,26,32,.85)', pill: 'rgba(14,26,34,.96)', pillS: '#7F9AAA', sh: 'rgba(0,0,0,.38)', dot: 'rgba(170,215,225,.1)', bad: '#FF9A8F', lip: ['#D9B26C', '#9C6F26', '#5B3E0E'], tail: '#6F5932', lum: '#17363A', out: '#2B2720' }
  }, P;
  // seconds each step takes
  var DUR = { make: 2.8, srp: 1.5, enter: 4.4, stay: 1.4, golgi: 2.8, back: 2.8, out: 2.6, lys: 2.6, ves: 2.2, tom: 3.8, nuc: 3, exit: 3, px: 2.8 };

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { p: X.make(), w: null, t: 0, q: null, tests: {}, now: null, broken: null, m: { cut: true, n: 1, plus: 'before' }, surf: false }, tab = 'build', S = { mode: 'explore', q: null, view: 'cell' }, G = null, dpr = 1, font = 'sans-serif', bg = null;
    EX.w = X.route(EX.p); newMystery(3);
    function newMystery(seed){ EX.q = X.mystery(M.rng(seed), seed === 3 ? { to: 'nuc', kind: 'prop' } : null); EX.tests = {}; EX.now = null; }

    /* ---- the stage */
    var WHY = { build: 'Give a protein signals and see where they send it', find: 'Which piece is the signal? Test if it is needed, and enough', 'break': 'Break one part: only the proteins that use it go astray', mem: 'Each hydrophobic stretch crosses once, so the sides alternate' };
    var stage = el('div', 'ps-stage'), head = K.head({ purpose: WHY.build, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'build', items: [{ value: 'build', label: 'Build a protein', short: 'Build' }, { value: 'find', label: 'Find the signal', short: 'Find' }, { value: 'break', label: 'Break a part', short: 'Break' }, { value: 'mem', label: 'Membrane', short: 'Weave' }], onChange: function(v){ setTab(v); } });
    var prot = el('div', 'ps-prot'), chips = el('div', 'ps-chips'), parts = el('div', 'ps-chips is-parts'), find = el('div', 'ps-find'), low = el('div', 'ps-low'), steps = el('ol', 'ps-steps'), key = el('ul', 'ps-key'), below = el('div', 'ps-below'); below.hidden = true;
    [[prot, 'The protein, from its start to its end'], [chips, 'Signals to add'], [parts, 'Part to break'], [find, 'Two tests for five pieces'], [low, 'The membrane protein']].forEach(function(x){ x[0].setAttribute('role', 'group'); x[0].setAttribute('aria-label', x[1]); }); steps.setAttribute('aria-label', 'Steps of the journey'); key.setAttribute('aria-label', 'Where each protein is');
    var scene = el('div', 'ps-scene', '<svg class="ps-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="ps-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var cause = K.cause({ label: 'Why it ends up there' }), why = el('div', 'ps-why'), sayP = el('p', 'ps-say'); why.appendChild(cause.el); why.appendChild(sayP);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, prot, chips, parts, find, low, scene, steps, key, why, below, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0, said = ''; function say(t){ clearTimeout(sayT); if(t === said) return; sayT = setTimeout(function(){ said = t; live.textContent = t; }, 500); }
    function button(cls, html, label, fn){ var b = el('button', cls, html); b.type = 'button'; if(label){ b.setAttribute('aria-label', label); b.title = label; } b.addEventListener('click', fn); return b; }
    function tint(e, id){ var c = COL[id] || COL.none; e.style.setProperty('--m', c[1]); e.style.setProperty('--d', c[2]); return e; }
    function two(l, sh){ return '<span class="is-l">' + l + '</span><span class="is-s">' + sh + '</span>'; }

    /* ================================================================ Build a protein: chips, places, drag */
    var SHORT = { er: 'ER signal', kdel: 'KDEL', patch: 'Lysosome', nls: 'NLS', nes: 'NES', mt: 'Mito', skl: 'SKL' }, slots = {}, menu = null;
    X.ORDER.forEach(function(id){ var b = tint(button('ps-chip', '<i></i>' + two(X.SIG[id].name, SHORT[id]), X.SIG[id].name + ', ' + X.SIG[id].what, function(){ if(dg.just) return; toggleSig(id); }), id); b.dataset.g = id; dragFrom(b, id, null); chips.appendChild(b); });
    chips.appendChild(button('ps-chip is-clear', 'Clear', 'Take all signals off', function(){ first(); setProtein(X.make()); }));
    function toggleSig(id){ var p = X.make(EX.p), on = X.SLOTS.filter(function(k){ return p[k] === id; }); first(); if(on.length) on.forEach(function(k){ p[k] = null; }); else p[free(p, id)] = id; setProtein(p); }
    // where a tapped signal goes: its usual place, or another place it can have if that one is taken
    function free(p, id){ var g = X.SIG[id], h = g.home; if(!p[h] || g.at.length === 1 || h === 'e') return h; var o = ['a', 'b'].filter(function(k){ return g.at.indexOf(k) >= 0 && !p[k]; }); return o[0] || h; }
    function setProtein(p, stayPut){ closeMenu(); EX.p = p; EX.w = X.route(p); EX.t = K.reduced() ? total() : 0; pl.stop(); strip(); sync(); words(); kick(); tour.did('sig'); T.event('cellbiology-tool-set', { tool: SLUG, what: 'protein', id: X.SLOTS.map(function(k){ return p[k] || '-'; }).join('.') }); if(!K.reduced()) pl.start(); }

    function strip(){ // the chain as buttons; in Test yourself it only shows
      var q = S.q, find0 = q ? q.p.pieces : tab === 'find', p = q ? q.p.p : EX.p, w = q ? null : EX.w; prot.innerHTML = ''; slots = {}; prot.classList.toggle('is-still', !!q || find0);
      if(!p && !find0) return; prot.appendChild(el('span', 'ps-cap', 'Start'));
      if(find0){ // five pieces; a piece that is cut out is gone and its neighbors join, a piece on GFP comes alone
        var now = q ? null : EX.now, l = X.PIECES.map(function(L, i){ return { t: L, i: i, m: ['#55708A', '#7A5C99', '#2F7D74', '#96603A', '#8A4664'][i], d: '#22323F' }; }); if(now) l = l.filter(function(x){ return now.how === 'cut' ? x.i !== now.i : x.i === now.i; }); if(now && now.how === 'gfp') l[now.i === 0 ? 'push' : 'unshift']({ t: 'GFP', m: '#4F7E07', d: '#2C4703' });
        l.forEach(function(x, i){ var d = el('span', 'ps-slot is-on', x.t); d.style.setProperty('--m', x.m); d.style.setProperty('--d', x.d); if(i) prot.appendChild(el('span', 'ps-bead')); prot.appendChild(d); }); prot.appendChild(el('span', 'ps-cap is-e', 'End')); return;
      }
      X.SLOTS.forEach(function(k, i){
        if(i) prot.appendChild(el('span', 'ps-bead')); var id = p[k], b, t = id ? X.SIG[id].short : { s: 'start', a: 'inside', b: 'inside', e: 'end' }[k];
        if(q) b = el('span', 'ps-slot', id ? t : ''); else { b = button('ps-slot', id ? t : '+ ' + t, (id ? X.SIG[id].name : 'Empty place') + ' ' + X.PLACE[k] + (id && w.unread.indexOf(id) >= 0 ? ', not read on this route' : '') + '. Change', function(){ if(dg.just) return; openMenu(k); }); if(id) dragFrom(b, id, k); }
        if(id){ tint(b, id); b.classList.add('is-on'); } slots[k] = b; b.dataset.k = k; prot.appendChild(b);
      });
      prot.appendChild(el('span', 'ps-cap is-e', 'End'));
    }
    function closeMenu(focus){ if(menu){ var k = menu.k; menu.el.remove(); menu = null; if(focus && slots[k]) slots[k].focus(); } }
    function openMenu(k){
      if(menu && menu.k === k){ closeMenu(true); return; } closeMenu(); first(); pl.stop(); var m = el('div', 'ps-menu'); m.setAttribute('role', 'group'); m.setAttribute('aria-label', 'Put here');
      X.ORDER.filter(function(id){ return X.SIG[id].at.indexOf(k) >= 0; }).forEach(function(id){ var b = tint(button('ps-chip', '<i></i>' + two(X.SIG[id].name, SHORT[id]), '', function(){ var p = X.make(EX.p); X.SLOTS.forEach(function(j){ if(p[j] === id) p[j] = null; }); p[k] = id; setProtein(p); if(slots[k]) slots[k].focus(); }), id); b.setAttribute('aria-pressed', String(EX.p[k] === id)); m.appendChild(b); });
      if(EX.p[k]) m.appendChild(button('ps-chip', 'Take it off', '', function(){ var p = X.make(EX.p); p[k] = null; setProtein(p); if(slots[k]) slots[k].focus(); }));
      prot.appendChild(m); var r = slots[k].getBoundingClientRect(), o = prot.getBoundingClientRect(); m.style.left = clamp(r.left - o.left, 0, Math.max(0, o.width - m.offsetWidth)) + 'px'; menu = { k: k, el: m }; m.querySelector('button').focus();
    }
    document.addEventListener('pointerdown', function(e){ if(menu && !e.target.closest('.ps-menu,.ps-slot')) closeMenu(); });
    stage.addEventListener('keydown', function(e){ if(e.key === 'Escape' && menu){ e.stopPropagation(); closeMenu(true); } });
    // drag a signal onto the chain, along it, or off it
    var dg = { on: false, just: false };
    function dragFrom(b, id, from){
      b.addEventListener('pointerdown', function(e){ if(e.button || S.q) return; dg.id = id; dg.from = from; dg.b = b; dg.x = e.clientX; dg.y = e.clientY; dg.pid = e.pointerId; dg.on = false; });
    }
    function over(x, y){ var best = null, bd = 40; X.SLOTS.forEach(function(k){ var r = slots[k] && slots[k].getBoundingClientRect && slots[k].getBoundingClientRect(); if(!r) return; var dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(dx, dy); if(d < bd && X.SIG[dg.id].at.indexOf(k) >= 0){ bd = d; best = k; } }); return best; }
    window.addEventListener('pointermove', function(e){
      if(!dg.b || e.pointerId !== dg.pid) return; if(!dg.on){ if(Math.hypot(e.clientX - dg.x, e.clientY - dg.y) < 8) return; if(e.pointerType === 'touch' && dg.from == null){ dg.b = null; return; } /* by touch a signal in the row is tapped, never dragged: the row scrolls and the tap always lands */ dg.on = true; first(); closeMenu(); dg.g = tint(el('div', 'ps-ghost', X.SIG[dg.id].name), dg.id); document.body.appendChild(dg.g); dg.b.classList.add('is-drag'); X.SLOTS.forEach(function(k){ slots[k].classList.toggle('is-no', X.SIG[dg.id].at.indexOf(k) < 0); }); }
      dg.g.style.left = e.clientX + 'px'; dg.g.style.top = e.clientY + 'px'; var k = over(e.clientX, e.clientY); X.SLOTS.forEach(function(j){ slots[j].classList.toggle('is-over', j === k); });
    });
    function endDrag(e, cancel){
      if(!dg.b || e.pointerId !== dg.pid) return; var b = dg.b; dg.b = null; if(!dg.on) return; dg.on = false; dg.g.remove(); b.classList.remove('is-drag'); X.SLOTS.forEach(function(k){ slots[k].classList.remove('is-over', 'is-no'); }); dg.just = true; setTimeout(function(){ dg.just = false; }, 60); if(cancel) return;
      var k = over(e.clientX, e.clientY), p = X.make(EX.p); if(k == null){ if(dg.from == null) return; var r = prot.getBoundingClientRect(); if(e.clientY > r.top - 20 && e.clientY < r.bottom + 20) return; p[dg.from] = null; } else { if(k === dg.from) return; X.SLOTS.forEach(function(j){ if(p[j] === dg.id) p[j] = null; }); p[k] = dg.id; } setProtein(p);
    }
    window.addEventListener('pointerup', function(e){ endDrag(e); }); window.addEventListener('pointercancel', function(e){ endDrag(e, true); });
    chips.addEventListener('touchmove', function(e){ if(dg.on) e.preventDefault(); }, { passive: false });

    /* ================================================================ the other tabs' controls */
    X.PARTS.forEach(function(x){ var b = button('ps-chip is-x', x.name, X.cap(x.the) + ' ' + x.job, function(){ first(); EX.broken = EX.broken === x.id ? null : x.id; tour.did('part'); rerun(); T.event('cellbiology-tool-set', { tool: SLUG, what: 'break', id: EX.broken || 'none' }); }); b.dataset.x = x.id; parts.appendChild(b); });
    X.CARGO.forEach(function(c){ var li = tint(el('li', '', '<i></i><div>' + c.name + ' <span></span></div>'), CCOL[c.id]); li.dataset.c = c.id; key.appendChild(li); });
    var tBtn = {}, bNew = button('ps-b ps-new', two('New protein', 'New'), 'New protein', function(){ first(); newMystery(10 + Math.floor(Math.random() * 1e6)); strip(); rerun(); }); find.appendChild(bNew); X.PIECES.forEach(function(L){ find.appendChild(el('b', '', L)); });
    [['cut', 'Cut it out', 'Cut out piece '], ['gfp', 'Join it to GFP', 'Join to GFP piece ']].forEach(function(r){ find.appendChild(el('span', '', r[1])); X.PIECES.forEach(function(L, i){ var b = button('ps-t', 'Test', r[2] + L, function(){ first(); tour.did('test'); EX.now = EX.now && EX.now.how === r[0] && EX.now.i === i ? null : { how: r[0], i: i }; EX.tests[r[0] + i] = 1; /* the same test again shows the whole protein */ strip(); rerun(); T.event('cellbiology-tool-set', { tool: SLUG, what: 'test', id: r[0] }); }); tBtn[r[0] + i] = b; find.appendChild(b); }); });
    var bCut = button('ps-b', 'Cut signal at the start', '', function(){ mem(function(m){ m.cut = !m.cut; }); }), bLess = button('ps-b', '−', 'One stretch fewer', function(){ mem(function(m){ m.n--; }); }), bMore = button('ps-b', '+', 'One stretch more', function(){ mem(function(m){ m.n++; }); }), nOut = el('output', '', '1');
    var setN = el('span', 'ps-set', '<span>Stretches</span>'); [bLess, nOut, bMore].forEach(function(b){ setN.appendChild(b); });
    function pair(label, l, fn){ var w = el('span', 'ps-set', '<span>' + label + '</span>'), g = el('span', 'ps-pair'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); l.forEach(function(o){ var b = button('ps-b', o[1], '', function(){ fn(o[0]); }); b.dataset.v = String(o[0]); g.appendChild(b); }); w.appendChild(g); w.set = function(v){ g.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.v === String(v))); }); }; return w; }
    var setP = pair('Positive charges', [['before', 'Before'], ['after', 'After']], function(v){ if(EX.m.plus !== v) mem(function(m){ m.plus = v; }); }), setS = pair('See it', [[false, 'In the ER'], [true, 'At the surface']], function(v){ first(); EX.surf = v; tour.did('surf'); A.surfT = 0; pl.stop(); EX.t = total(); sync(); words(); kick(); });
    [bCut, setN, setP, setS].forEach(function(x){ low.appendChild(x); });
    function mem(f){ first(); tour.did('mem'); var m = { cut: EX.m.cut, n: EX.m.n, plus: EX.m.plus }; f(m); m.n = clamp(m.n, 0, 7); EX.m = m; EX.surf = false; rerun(); T.event('cellbiology-tool-set', { tool: SLUG, what: 'membrane', id: (m.cut ? 'c' : m.plus[0]) + m.n }); }
    function rerun(){ pl.stop(); EX.t = K.reduced() ? total() : 0; pop = null; sync(); words(); kick(); if(!K.reduced()) pl.start(); }

    /* ---- time */
    var bar = el('div', 'ps-bar'); layer.el.appendChild(bar);
    function fig(){ var q = S.q; if(q) return q.done ? q.fig : null; return tab === 'build' ? { p: EX.p, w: EX.w } : null; }
    function stepT(w){ var a = 0; return w.steps.map(function(x){ var d = x.id === 'make' && w.steps[1] && w.steps[1].id === 'srp' ? 1.5 : DUR[x.id], o = { id: x.id, a: a, b: a + d }; a += d; return o; }); }
    function total(){ var v = S.q ? S.view : tab; if(v === 'build' || v === 'cell'){ var f = fig(); if(!f) return 1; var l = stepT(f.w); return l[l.length - 1].b + 0.9; } return v === 'mem' ? 1.2 + 0.9 * (S.q ? S.q.m || EX.m : EX.m).n : 4; }
    var pl = K.player({ min: 0, max: 1, speed: function(){ return 1 / total(); }, get: function(){ return EX.t / total(); }, set: function(v){ EX.t = v * total(); stepMark(); kick(); if(EX.t >= total() - 0.01) ended(); }, stops: function(){ var f = fig(), m = total(); return f ? stepT(f.w).map(function(x){ return (x.b - 0.02) / m; }) : []; }, hold: 0, onStart: function(){ first(); tour.did('play'); }, labels: { play: 'Play', again: 'Play again' } });
    bar.appendChild(pl.el);
    var stepB = [];
    function stepSync(){ var f = tab === 'build' && !S.q ? fig() : null; steps.hidden = !f; stepB = []; if(!f){ steps.innerHTML = ''; return; } steps.innerHTML = ''; var l = stepT(f.w); f.w.steps.forEach(function(x, i){ var li = el('li'), b = button('ps-st', two(x.name, x.short), x.name, function(){ first(); pl.stop(); EX.t = K.reduced() ? l[i].b - 0.02 : l[i].a; pl.paint(); stepMark(); kick(); if(!K.reduced()) pl.start(); }); li.appendChild(b); steps.appendChild(li); stepB.push(b); }); stepMark(); }
    function stepMark(){ var f = fig(); if(!f || !stepB.length) return; stepT(f.w).forEach(function(x, i, l){ var now = EX.t >= x.a && (EX.t < x.b || i === l.length - 1), b = stepB[i]; if(!b) return; b.classList.toggle('is-past', EX.t >= x.b); b.classList.toggle('is-now', now); if(now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
    function ended(){ if(!S.q) sayWhy(); }

    function sync(){
      var q = !!S.q, t = tab; stage.dataset.tab = q ? 'quiz' : t; bar.hidden = !q && t === 'build' && cue.active() || q && !(S.q.done && (S.view === 'cell' && S.q.fig || S.view === 'mem')); prot.hidden = q ? !(S.q.p.pieces || S.q.p.p && !S.q.tube && (!S.q.p.late || S.q.done)) : !(t === 'build' || t === 'find'); chips.hidden = q || t !== 'build'; parts.hidden = q || t !== 'break'; find.hidden = q || t !== 'find'; low.hidden = q || t !== 'mem'; key.hidden = q || t !== 'break'; why.hidden = q;
      stepSync(); if(q){ pl.paint(); return; } pl.paint();
      chips.querySelectorAll('[data-g]').forEach(function(b){ b.setAttribute('aria-pressed', String(X.has(EX.p, b.dataset.g))); }); parts.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.x === EX.broken)); });
      [bCut, setN, setS].forEach(function(b){ b.hidden = t !== 'mem'; }); setP.hidden = t !== 'mem' || EX.m.cut || EX.m.n === 0;
      bCut.setAttribute('aria-pressed', String(EX.m.cut)); nOut.textContent = EX.m.n; bLess.disabled = EX.m.n === 0; bMore.disabled = EX.m.n === 7; setP.set(EX.m.plus); setS.set(EX.surf); setS.hidden = t !== 'mem' || !X.membrane(EX.m).enters;
      X.PIECES.forEach(function(L, i){ ['cut', 'gfp'].forEach(function(h){ var b = tBtn[h + i], d = EX.tests[h + i], y = h === 'cut' ? X.without(EX.q, i) : X.alone(EX.q, i); b.textContent = d ? (y ? 'Arrives' : 'Stays') : 'Test'; b.classList.toggle('is-yes', !!d && y); b.classList.toggle('is-not', !!d && !y); b.setAttribute('aria-pressed', String(!!EX.now && EX.now.how === h && EX.now.i === i)); b.setAttribute('aria-label', (h === 'cut' ? 'Cut out piece ' : 'Join to GFP piece ') + L + (d ? ': ' + (y ? 'it arrives' : 'it stays in the cytosol') : '')); }); });
      if(t === 'break'){ var c = X.cell(EX.broken); key.querySelectorAll('li').forEach(function(li){ var o = c[li.dataset.c]; li.classList.toggle('is-moved', o.moved); li.querySelector('span').textContent = X.endName(o.dest).replace(/^In /, 'in ').replace(/^Outside/, 'outside').replace(/^Unf/, 'unf').replace('in the mitochondrial matrix', 'in mitochondria').replace('in a ', 'in ').replace(/(peroxisome|lysosome)$/, '$1s').replace('in vesicles under the cell surface', 'in vesicles'); }); }
      if(t === 'build') X.SLOTS.forEach(function(k){ if(slots[k]) slots[k].classList.toggle('is-idle', !!EX.p[k] && EX.w.unread.indexOf(EX.p[k]) >= 0); });
    }
    function first(){ var on = cue.active(); cue.hide(true); if(on) bar.hidden = false; }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600; if(vh <= 540 && vw > vh){ scene.style.height = clamp(vh - (tab === 'build' && !S.q || S.q && !prot.hidden ? 70 : 14), 290, 480) + 'px'; return; } // a phone on its side: the protein and the whole picture fit the screen
      if(S.view === 'mem'){ scene.style.height = (ph ? 380 : 470) + 'px'; return; } if(S.q){ scene.style.height = (ph ? 470 : 520) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.42) - 70), 470, ph ? 520 : 600) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(W > 900 ? 1.75 : 2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      G = geo(W, H); bg = null; pop = null; paint(); requestAnimationFrame(place); kick();
    }
    function place(){ if(G && cue.active()) cue.place(); }

    /* every place in the cell, for a wide picture (1000 by 540) and a tall one (390 by 540) */
    function geo(W, H){
      var tall = W < H * 1.12 && W < 760, k = tall ? clamp(Math.min(W / 390, H / 540), 0.72, 1.5) : clamp(Math.min(W / 1000, H / 540 * 1.3), 0.56, 1.3), f = tall ? function(x, y){ return [x * W / 390, y * H / 540]; } : function(x, y){ return [x * W / 1000, y * H / 540]; }, g = { W: W, H: H, tall: tall, k: k, f: f };
      if(tall){
        g.nu = f(64, 176); g.nr = 56 * k; g.erx = [130, 153, 176]; g.er = f(212, 0)[0]; g.y0 = f(0, 104)[1]; g.y1 = f(0, 268)[1]; g.R = f(312, 78); g.dir = [-0.3, 0.95]; g.CH = [g.er + 24 * k, f(0, 146)[1]]; g.L = [g.er, f(0, 178)[1]]; g.X = [g.er, g.y1 - 8 * k]; g.go = f(202, 346); g.gt = 1; g.mi = f(318, 262); g.mw = 58 * k; g.mh = 31 * k; g.px = f(348, 170); g.pr = 25 * k; g.ly = f(322, 392); g.lr = 30 * k; g.pm = f(0, 462)[1];
        g.SP = [f(196, 0)[0], g.pm]; g.O = f(196, 508); g.pa = -0.85; g.pb = 0.95; g.nway = [f(250, 74), f(150, 66)]; g.C2 = f(60, 296);
        g.cyt = [[262, 58], [366, 118], [262, 206], [246, 296], [300, 322], [364, 332], [40, 290], [98, 268], [30, 340], [120, 420], [262, 424], [186, 428], [22, 78], [96, 74], [176, 62], [374, 436], [272, 384], [92, 400], [284, 128], [368, 60], [30, 420]].map(function(q){ return f(q[0], q[1]); });
        g.names = [['Nucleus', g.nu[0], g.nu[1] + g.nr * 0.6], ['ER', f(152, 0)[0], g.y0 - 16 * k], ['Golgi', g.go[0] - 84 * k, g.go[1] - 6], ['Mitochondrion', g.mi[0] - 2 * k, g.mi[1] + g.mh + 15], ['Peroxisome', g.px[0] + 2, g.px[1] + g.pr + 13], ['Lysosome', g.ly[0], g.ly[1] + g.lr + 14], ['Cytosol', f(66, 0)[0], f(0, 376)[1]], ['Outside the cell', f(72, 0)[0], f(0, 520)[1]]];
      } else {
        g.nu = f(128, 292); g.nr = Math.min(104 * k, 112 * W / 1000); g.erx = [252, 284, 316]; g.er = f(376, 0)[0]; g.y0 = f(0, 166)[1]; g.y1 = f(0, 412)[1]; g.R = f(520, 84); g.dir = [-0.16, 0.987]; g.CH = [g.er + 32 * k, f(0, 226)[1]]; g.L = [g.er, f(0, 264)[1]]; g.X = [g.er, g.y1 - 30 * k]; g.go = f(610, 344); g.gt = 0; g.mi = f(738, 128); g.mw = 94 * k; g.mh = 47 * k; g.px = f(486, 474); g.pr = 34 * k; g.ly = f(738, 452); g.lr = 40 * k; g.pm = f(872, 0)[0];
        g.SP = [g.pm, f(0, 330)[1]]; g.O = [f(938, 0)[0], g.SP[1]]; g.pa = -0.8; g.pb = 0.85; g.nway = [f(430, 104), f(262, 96)]; g.C2 = f(258, 478);
        g.cyt = [[452, 156], [470, 250], [476, 390], [616, 214], [690, 236], [800, 300], [566, 196], [640, 500], [576, 500], [352, 484], [256, 474], [818, 372], [600, 60], [240, 84], [342, 86], [424, 44], [410, 500], [690, 344], [130, 60], [60, 470], [812, 480]].map(function(q){ return f(q[0], q[1]); });
        g.names = [['Nucleus', g.nu[0], g.nu[1] + g.nr * 0.56], ['ER', f(322, 0)[0], g.y1 + 33 * k], ['Golgi', g.go[0], g.go[1] + 104 * k], ['Mitochondrion', g.mi[0], g.mi[1] - g.mh - 13], ['Peroxisome', g.px[0], g.px[1] - g.pr - 13], ['Lysosome', g.ly[0], g.ly[1] - g.lr - 13], ['Cytosol', f(806, 0)[0], f(0, 262)[1]], ['Outside', f(940, 0)[0], f(0, 40)[1]]];
      }
      g.po = function(a, d){ return [g.nu[0] + Math.cos(a) * (g.nr + d), g.nu[1] + Math.sin(a) * (g.nr + d)]; }; g.N = [g.nu[0] - g.nr * 0.12, g.nu[1] - g.nr * 0.36]; g.F = [g.R[0] + g.dir[0] * 98 * k, g.R[1] + g.dir[1] * 98 * k];
      g.GC = g.gt ? [g.go[0], g.go[1] - 34 * k] : [g.go[0] - 42 * k, g.go[1]]; g.GT = g.gt ? [g.go[0], g.go[1] + 34 * k] : [g.go[0] + 42 * k, g.go[1]]; g.ME = [g.mi[0] - g.mw + 2 * k, g.mi[1] + 2 * k]; g.MC = [g.mi[0] + g.mw * 0.14, g.mi[1]];
      return g;
    }

    /* ================================================================ pens. Light always comes from the top left. */
    function trace(c, p){ c.beginPath(); c.moveTo(p[0][0], p[0][1]); for(var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); }
    function ball(c, x, y, r, col, ring){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, col[0]); g.addColorStop(0.6, col[1]); g.addColorStop(1, col[2]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); if(ring){ c.lineWidth = ring; c.strokeStyle = col[2]; c.stroke(); } }
    function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if(o.halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); }
    var TW = {}; function textW(t, fs){ var q = fs + font + t; if(TW[q] == null){ cx.font = '900 ' + fs + 'px ' + font; TW[q] = cx.measureText(t).width; } return TW[q]; }
    var pills = [];
    function pill(c, x, y, t, o){ // a name on the picture, kept inside it and off the pills already there
      o = o || {}; var fs = o.s || (G.tall || G.W < 900 ? 12 : 14), w = textW(t, fs) + 18, h = fs + 12, i, j; x = clamp(x, w / 2 + 4, G.W - w / 2 - 4); y = clamp(y, h / 2 + 4, G.H - h / 2 - 4);
      if(!bar.hidden && y < 56 + h / 2 && x - w / 2 < 158) y = 58 + h / 2;
      for(j = 0; j < 6; j++){ var hit = null; for(i = 0; i < pills.length; i++){ var b = pills[i]; if(Math.abs(b[0] - x) < (b[2] + w) / 2 + 3 && Math.abs(b[1] - y) < (b[3] + h) / 2 + 3) hit = b; } if(!hit) break; y = hit[1] + (o.up ? -1 : 1) * ((hit[3] + h) / 2 + 4); }
      pills.push([x, y, w, h, t]); c.save(); if(o.a != null) c.globalAlpha *= o.a; if(o.to){ c.beginPath(); c.moveTo(x, y); c.lineTo(o.to[0], o.to[1]); c.lineWidth = 1.8; c.strokeStyle = o.bad ? P.bad : o.col ? o.col[1] : P.pillS; c.stroke(); } rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = o.bad ? '#B3261E' : o.fill || P.pill; c.fill(); c.lineWidth = 2; c.strokeStyle = o.bad ? '#fff' : o.col ? o.col[1] : P.pillS; c.stroke(); txt(c, x, y + 0.5, t, { s: fs, w: 900, fg: o.bad ? '#fff' : o.fg || P.lab }); c.restore();
    }
    // sacs of membrane: every line stroked in layers, so lines that touch join up
    function sac(c, lines, w, col, lum, k){ c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.save(); c.translate(2, 5 * k); c.strokeStyle = P.sh; lines.forEach(function(l){ trace(c, l.p); c.lineWidth = (l.w || w) + 5; c.stroke(); }); c.restore(); [[5, col[2]], [2.4, col[1]], [-3.4 * k, col[0]], [-6.4 * k, lum]].forEach(function(q){ c.strokeStyle = q[1]; lines.forEach(function(l){ trace(c, l.p); c.lineWidth = Math.max(1, (l.w || w) + q[0]); c.stroke(); }); }); c.restore(); }
    function wave(x0, y0, x1, y1, a, n, ph){ var o = [], i, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); for(i = 0; i <= 26; i++){ var t = i / 26, d = Math.sin(t * PI * n + (ph || 0)) * a; o.push([x0 + dx * t - dy / L * d, y0 + dy * t + dx / L * d]); } return o; }

    function drawCell(){ // the cell, drawn once per size and theme
      var v = document.createElement('canvas'), c = v.getContext('2d'), g = G, k = g.k, W = g.W, H = g.H, i, q, a; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      q = c.createLinearGradient(0, 0, W, H); q.addColorStop(0, P.o0); q.addColorStop(1, P.o1); c.fillStyle = q; c.fillRect(0, 0, W, H);
      // plasma membrane: a gently waving edge with proteins in it
      var edge = [], n = 60; for(i = 0; i <= n; i++){ var t = i / n; edge.push(g.tall ? [t * W, g.pm + Math.sin(t * 9) * 4 * k + Math.pow(Math.abs(t - 0.5) * 2, 3) * -16 * k] : [g.pm + Math.sin(t * 9) * 5 * k - Math.pow(Math.abs(t - 0.55) * 2, 3) * 26 * k, t * H]); }
      c.beginPath(); c.moveTo(0, 0); if(g.tall){ edge.slice().reverse().forEach(function(p){ c.lineTo(p[0], p[1]); }); if(g.tall){ c.lineTo(0, 0); c.lineTo(W, 0); c.lineTo(W, edge[n][1]); } } else edge.forEach(function(p){ c.lineTo(p[0], p[1]); }); if(!g.tall) c.lineTo(0, H); c.closePath(); q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, P.c0); q.addColorStop(1, P.c1); c.fillStyle = q; c.fill();
      if(g.tall){ c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); edge.slice().reverse().forEach(function(p){ c.lineTo(p[0], p[1]); }); c.closePath(); c.fill(); }
      [[11 * k, P.pm[2]], [8.5 * k, P.pm[1]], [3 * k, P.pm[0]]].forEach(function(l){ trace(c, edge); c.lineWidth = l[0]; c.strokeStyle = l[1]; c.stroke(); });
      for(i = 0; i < 90; i++){ var x = rnd(i, 1) * W, y = rnd(i, 2) * H; if(g.tall ? y > g.pm - 10 : x > g.pm - 34) continue; c.beginPath(); c.arc(x, y, (1.6 + rnd(i, 3) * 4.4) * k, 0, 7); c.fillStyle = P.dot; c.fill(); }
      // nucleus: envelope of two membranes with pores, chromatin inside
      c.beginPath(); c.arc(g.nu[0] + 2, g.nu[1] + 5 * k, g.nr + 6 * k, 0, 7); c.fillStyle = P.sh; c.fill();
      q = c.createRadialGradient(g.nu[0] - g.nr * 0.35, g.nu[1] - g.nr * 0.4, g.nr * 0.1, g.nu[0], g.nu[1], g.nr); q.addColorStop(0, P.nu[0]); q.addColorStop(1, P.nu[1]); c.beginPath(); c.arc(g.nu[0], g.nu[1], g.nr, 0, 7); c.fillStyle = q; c.fill();
      c.lineCap = 'round'; c.globalAlpha = 0.5; for(i = 0; i < 9; i++){ a = i * 0.7 + 0.35; var r0 = g.nr * (0.6 + 0.16 * rnd(i, 5)), p0 = [g.nu[0] + Math.cos(a) * r0, g.nu[1] + Math.sin(a) * r0]; trace(c, wave(p0[0] - 12 * k, p0[1], p0[0] + 13 * k, p0[1] + (rnd(i, 6) - 0.5) * 22 * k, 5 * k, 3, i)); c.lineWidth = 4 * k; c.strokeStyle = P.ne[1]; c.stroke(); } c.globalAlpha = 1;
      var holes = [g.pa, g.pb], np = 4; for(i = 0; i < np; i++) holes.push(PI * 0.66 + i * 0.62); holes = holes.map(function(z){ return ((z % (2 * PI)) + 2 * PI) % (2 * PI); }).sort(function(x1, y1){ return x1 - y1; });
      var gap = Math.max(0.12, 13 * k / g.nr); holes.forEach(function(h, j){ var e = holes[(j + 1) % holes.length] + (j === holes.length - 1 ? 2 * PI : 0); [-1, 1].forEach(function(sd){ [[4.4, P.ne[2]], [2.6, P.ne[1]]].forEach(function(l){ c.beginPath(); c.arc(g.nu[0], g.nu[1], g.nr + sd * 4 * k, h + gap, e - gap); c.lineWidth = l[0] * k; c.strokeStyle = l[1]; c.stroke(); }); }); [h + gap, h - gap].forEach(function(z){ ball(c, g.nu[0] + Math.cos(z) * g.nr, g.nu[1] + Math.sin(z) * g.nr, 6 * k, P.ne); }); });
      // ER: sheets joined at both ends, the front one wide enough to look into, tied to the nuclear envelope
      var y0 = g.y0, y1 = g.y1, l = [], e0 = g.f(g.erx[0], 0)[0], e1 = g.f(g.erx[2], 0)[0], fw = (g.tall ? 48 : 64) * k, yn = g.nu[1]; g.erx.forEach(function(s0, j){ var sx = g.f(s0, 0)[0]; l.push({ p: wave(sx, y0 + 6 * k, sx, y1 - 6 * k, 4 * k, 4, 0), w: 14 * k }); });
      l.push({ p: wave(e0, y0 + 4 * k, g.er, y0 + 12 * k, 3 * k, 2), w: 15 * k }, { p: wave(e0, y1 - 4 * k, g.er, y1 - 12 * k, 3 * k, 2, 1), w: 15 * k }, { p: wave(e0, yn, e1, yn + 10 * k, 2 * k, 1), w: 13 * k }, { p: [[g.nu[0] + g.nr + 5 * k, yn], [e0, yn]], w: 12 * k }, { p: wave(g.er, y0 + fw * 0.34, g.er, y1 - fw * 0.34, 2.5 * k, 3), w: fw }); sac(c, l, 15 * k, P.er, P.erL, k);
      for(i = 0; i < 26; i++){ var yy = mix(y0 + 22 * k, y1 - 20 * k, rnd(i, 8)), xx = i % 2 ? e1 + 10.5 * k : e0 - 10.5 * k; if(i % 5 === 4) xx = e1 - 10 * k; ribo(c, xx, yy, 0.23 * k, 0); }
      // Golgi: four curved sacs, receiving side first
      l = []; for(i = 0; i < 4; i++){ var o = (i - 1.5) * 23 * k, hl = (g.tall ? 60 - i * 5 : 78 - i * 7) * k, pts = []; for(var j2 = 0; j2 <= 20; j2++){ var u = j2 / 10 - 1, bow = -u * u * 13 * k; pts.push(g.gt ? [g.go[0] + u * hl, g.go[1] + o + bow] : [g.go[0] + o + bow, g.go[1] + u * hl]); } l.push({ p: pts, w: 14 * k }); } l.forEach(function(z){ sac(c, [z], 14 * k, P.go, P.goL, k); });
      // mitochondrion: outer membrane, inner membrane with folds
      blobShape(c, g.mi, g.mw, g.mh, P.mi, P.miL, k); c.lineCap = 'round'; for(i = 0; i < 6; i++){ var mx = g.mi[0] - g.mw * 0.42 + i * g.mw * 0.25, top = i % 2 === 0, yb = g.mi[1] + (top ? -1 : 1) * g.mh * 0.82 * Math.sqrt(Math.max(0, 1 - Math.pow((mx - g.mi[0]) / g.mw, 2))), ye = g.mi[1] + (top ? -1 : 1) * g.mh * 0.5; [[7, P.mi[2]], [4.4, P.mi[1]]].forEach(function(z){ c.beginPath(); c.moveTo(mx, yb); c.lineTo(mx, ye); c.lineWidth = z[0] * k; c.strokeStyle = z[1]; c.stroke(); }); }
      // the two gates
      [0, 1].forEach(function(j){ [-1, 1].forEach(function(sd){ ball(c, g.ME[0] + (j ? 13 : 1) * k, g.ME[1] + sd * 7.5 * k, 5.4 * k, j ? COL.mt : ['#FFD9A8', '#C98A2E', '#744B0E'], 1); }); });
      // peroxisome and lysosome: one membrane each
      round(c, g.px, g.pr, P.px, P.pxL, k); rr(c, g.px[0] + g.pr * 0.2, g.px[1] + g.pr * 0.24, g.pr * 0.5, g.pr * 0.36, 2); c.globalAlpha = 0.35; c.fillStyle = P.px[1]; c.fill(); c.globalAlpha = 1;
      round(c, g.ly, g.lr, P.ly, P.lyL, k); for(i = 0; i < 7; i++){ a = i * 0.9; ball(c, g.ly[0] + Math.cos(a) * g.lr * 0.55, g.ly[1] + Math.sin(a) * g.lr * 0.52, 2.6 * k, P.ly); }
      // the channel in the ER membrane
      [-1, 1].forEach(function(sd){ ball(c, g.CH[0] - 1 * k, g.CH[1] + sd * 9.5 * k, 7 * k, ['#CFE6F5', '#4C86AE', '#1E4C6D'], 1); });
      return v;
    }
    function round(c, p, r, col, lum, k){ blobShape(c, p, r, r, col, lum, k, true); }
    function blobShape(c, p, w, h, col, lum, k, one){ c.beginPath(); c.ellipse(p[0] + 2, p[1] + 5 * k, w + 1, h + 1, 0, 0, 7); c.fillStyle = P.sh; c.fill(); c.beginPath(); c.ellipse(p[0], p[1], w, h, 0, 0, 7); var g = c.createRadialGradient(p[0] - w * 0.4, p[1] - h * 0.5, 2, p[0], p[1], w); g.addColorStop(0, one ? lum : col[0]); g.addColorStop(1, one ? col[0] : col[1]); c.fillStyle = g; c.fill(); c.lineWidth = 4.6 * k; c.strokeStyle = col[2]; c.stroke(); c.lineWidth = 2.6 * k; c.strokeStyle = col[1]; c.stroke(); if(!one){ c.beginPath(); c.ellipse(p[0], p[1], w - 8.5 * k, h - 8.5 * k, 0, 0, 7); c.fillStyle = lum; c.fill(); c.lineWidth = 4 * k; c.strokeStyle = col[2]; c.stroke(); c.lineWidth = 2.2 * k; c.strokeStyle = col[1]; c.stroke(); } }
    function ribo(c, x, y, k, rot, a){ c.save(); if(a != null) c.globalAlpha *= a; c.translate(x, y); c.rotate(rot || 0); var g = c.createRadialGradient(-8 * k, -14 * k, 2 * k, 0, 0, 30 * k); g.addColorStop(0, COL.ribo[0]); g.addColorStop(0.6, COL.ribo[1]); g.addColorStop(1, COL.ribo[2]); c.beginPath(); c.ellipse(0, -15 * k, 21 * k, 11 * k, 0, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = 1.4 * Math.max(k, 0.5); c.strokeStyle = COL.ribo[2]; c.stroke(); c.beginPath(); c.ellipse(0, 4 * k, 26 * k, 16 * k, 0, 0, 7); c.fill(); c.stroke(); if(k > 0.4){ c.beginPath(); c.moveTo(-46 * k, -10 * k); c.quadraticCurveTo(-20 * k, -2 * k, 0, -5.5 * k); c.quadraticCurveTo(22 * k, -9 * k, 46 * k, -4 * k); c.lineWidth = 3 * k; c.strokeStyle = '#DE3A80'; c.stroke(); } c.restore(); }

    /* ================================================================ the protein: 24 beads */
    var RNG = { s: [0, 3], a: [7, 10], b: [13, 16], e: [21, 23] }, AT = { s: 3.6, a: -1.15, b: 0.35, e: 1.9 };
    function slotOf(i){ for(var q in RNG) if(i >= RNG[q][0] && i <= RNG[q][1]) return q; return null; }
    function foldAt(i, ctr, r, p){ var q = slotOf(i); if(q && p[q]){ var j = i - RNG[q][0] - 1, a = AT[q] + j * 0.2; return [ctr[0] + Math.cos(a) * r * 1.02, ctr[1] + Math.sin(a) * r * 1.02]; } var a2 = i * 2.4, d = r * 0.82 * Math.sqrt((i % 12 + 1) / 13); return [ctr[0] + Math.cos(a2) * d, ctr[1] + Math.sin(a2) * d]; }
    function along(pts, t){ var L = [], sum = 0, i; for(i = 1; i < pts.length; i++){ var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); sum += d; } var x = clamp(t, 0, 1) * sum; for(i = 0; i < L.length; i++){ if(x <= L[i] || i === L.length - 1) return lerp(pts[i], pts[i + 1], L[i] ? clamp(x / L[i], 0, 1) : 0); x -= L[i]; } return pts[0]; }

    /* where everything is, t seconds into the journey of protein p along route w */
    function pose(p, w, t){
      var g = G, k = g.k, sp = 5.6 * k, l = stepT(w), i = 0, R = { b: [], f: 0, r: 16.5 * k, cut: 0, tag: 0, help: [], ribo: null, ves: null, ctr: null, name: null }, last = l[l.length - 1]; while(i < l.length - 1 && t >= l[i].b) i++; var st = l[i], u = part(t, st.a, st.b), id = st.id, er = !!w.steps[1] && w.steps[1].id === 'srp', ids = w.steps.map(function(x){ return x.id; }), j;
      R.step = id; R.u = u; R.over = t >= last.b - 0.01;
      function chain(n, o, d){ for(j = 0; j < NB; j++){ var x = (n - j) * sp; R.b[j] = j < n ? [o[0] + d[0] * x - d[1] * Math.sin(x / (15 * k) + t * 1.6) * 3.4 * k, o[1] + d[1] * x + d[0] * Math.sin(x / (15 * k) + t * 1.6) * 3.4 * k] : null; } }
      function folded(ctr, f, r){ R.ctr = ctr; R.f = f; for(j = 0; j < NB; j++) R.b[j] = foldAt(j, ctr, r || R.r, p); }
      function ex(o, d){ return [o[0] + d[0] * 16 * k, o[1] + d[1] * 16 * k]; }
      var dir = g.dir, rot = Math.atan2(dir[1], dir[0]) - PI / 2, E = ex(g.R, dir), kMt = p.s === 'mt' && w.cut === 'mt', loose = p.s === 'mt';
      if(id === 'make'){ var n = er ? Math.floor(u * 9) : Math.floor(u * 25); chain(Math.min(n, NB), E, dir); R.ribo = { p: g.R, rot: rot }; R.name = ['Ribosome', [g.R[0] + 34 * k, g.R[1] - 8 * k], null]; return R; }
      if(id === 'stay'){ chain(NB, E, dir); var c0 = R.b.slice(), f = smooth(part(u, 0.1, 0.85)) * (loose ? 0.45 : 1); folded(g.F, loose ? 0 : f); R.b = R.b.map(function(q, m){ return lerp(c0[m], q, f); }); if(loose) R.f = 0; R.ribo = { p: lerp(g.R, [g.R[0], g.R[1] - 16 * k], u), rot: rot, a: 1 - smooth(part(u, 0.3, 0.9)) }; return R; }
      if(id === 'srp'){ chain(9, E, dir); var tip = R.b[1], far = [tip[0] + 90 * k, tip[1] + 34 * k]; R.ribo = { p: g.R, rot: rot }; R.help.push({ id: 'srp', p: lerp(far, tip, smooth(part(u, 0, 0.55))), a: part(u, 0, 0.15), t: 'SRP' }); if(u > 0.55) R.name = ['Translation slows', [g.R[0], g.R[1] - 34 * k], null]; return R; }
      if(id === 'enter'){
        var mv = smooth(part(u, 0, 0.26)), dock = [g.CH[0] + 27 * k, g.CH[1]], o = lerp(g.R, dock, mv), a0 = Math.atan2(dir[1], dir[0]), a1 = PI, a = mix(a0, a1, mv), d = [Math.cos(a), Math.sin(a)], n2 = 9 + Math.floor(part(u, 0.3, 0.8) * 15.99), lp = smooth(part(u, 0.28, 0.42)), fo = smooth(part(u, 0.82, 0.98));
        chain(n2, ex(o, d), d); var c1 = R.b.slice(), reach = Math.min((n2 - 4) * sp * 0.42, (g.tall ? 24 : 34) * k), droop = Math.min((n2 - 4) * sp * 0.75, 70 * k), xl = g.CH[0] - 11 * k, yl = g.CH[1], p0 = [xl, yl - 7 * k], p1 = [xl - reach * 1.3, yl - 12 * k], p2 = [xl - reach * 1.3, yl + droop], p3 = [xl, yl + 5 * k];
        for(j = 0; j < NB; j++){ if(!c1[j]) continue; var q2; if(j < 4) q2 = [g.CH[0] + (8 - j * 6) * k, yl - 7 * k]; else { var z = (j - 4) / Math.max(1, n2 - 4), y = 1 - z; q2 = [y * y * y * p0[0] + 3 * y * y * z * p1[0] + 3 * y * z * z * p2[0] + z * z * z * p3[0], y * y * y * p0[1] + 3 * y * y * z * p1[1] + 3 * y * z * z * p2[1] + z * z * z * p3[1] + Math.sin(j * 1.3 + t * 2) * 1.8 * k]; if(fo > 0) q2 = lerp(q2, foldAt(j, g.L, R.r, p), fo); } R.b[j] = lerp(c1[j], q2, lp); }
        R.f = fo; R.ctr = g.L; R.cut = part(u, 0.62, 0.8); R.ribo = { p: u > 0.84 ? [dock[0] + part(u, 0.84, 1) * 50 * k, dock[1]] : o, rot: a - PI / 2, a: 1 - part(u, 0.86, 1) }; if(u < 0.4) R.help.push({ id: 'srp', p: u < 0.27 && R.b[1] ? [mix(R.b[1][0], o[0] + 4 * k, smooth(part(u, 0.12, 0.27))), mix(R.b[1][1], o[1] - 30 * k, smooth(part(u, 0.12, 0.27)))] : [o[0] + 4 * k + part(u, 0.27, 0.4) * 60 * k, o[1] - 30 * k - part(u, 0.27, 0.4) * 34 * k], a: 1 - part(u, 0.3, 0.4), t: 'SRP' });
        if(u > 0.42 && u < 0.62) R.name = ['Channel', [g.CH[0] + 4 * k, g.CH[1] - 44 * k], [g.CH[0], g.CH[1] - 14 * k]]; else if(u >= 0.62) R.name = ['Signal cut off', [g.CH[0] + 8 * k, g.CH[1] - 44 * k], [g.CH[0], g.CH[1] - 14 * k]]; return R;
      }
      R.cut = w.cut && ids.indexOf(w.cut === 'er' ? 'enter' : 'tom') < i ? 1 : 0; var tagged = ids.indexOf('lys') >= 0;
      function sail(a2, b2, m, u0){ var c = along(m ? [a2, m, b2] : [a2, b2], smooth(u0)); folded(c, 1, R.r * 0.86); R.ves = { p: c, a: 1 }; }
      var bud = g.tall ? [g.X[0], g.X[1] + 30 * k] : [g.CH[0] + 22 * k, g.X[1]], gIn = g.GC, gOut = g.GT;
      if(id === 'golgi'){ if(u < 0.3) folded(along([g.L, g.X], smooth(u / 0.3)), 1); else if(u < 0.4){ folded(lerp(g.X, bud, smooth(part(u, 0.3, 0.4))), 1, R.r * 0.9); R.ves = { p: R.ctr, a: part(u, 0.3, 0.38), coat: true }; } else if(u < 0.74){ sail(bud, gIn, null, part(u, 0.4, 0.74)); R.ves.coat = u < 0.6; R.name = ['Vesicle', [R.ctr[0], R.ctr[1] - 38 * k], null]; } else { var kd = ids.indexOf('back') >= 0; folded(lerp(gIn, kd ? gIn : gOut, smooth(part(u, 0.76, 1))), 1, R.r * 0.84); R.ves = { p: gIn, a: 1 - part(u, 0.74, 0.84) }; if(kd) R.help.push({ id: 'kdelr', p: R.ctr, a: part(u, 0.8, 0.95), t: 'KDEL receptor' }); if(tagged){ R.tag = part(u, 0.8, 0.9); if(R.tag) R.name = ['Tag added', [R.ctr[0], R.ctr[1] - (g.tall ? 38 : 92) * k], [R.ctr[0], R.ctr[1] - 16 * k]]; } } return R; }
      if(id === 'back'){ if(u < 0.62){ sail(gIn, bud, null, part(u, 0.08, 0.62)); R.ves.a = part(u, 0, 0.1); R.help.push({ id: 'kdelr', p: R.ctr, a: 1, t: 'KDEL receptor' }); } else { folded(along([bud, g.X, g.L], smooth(part(u, 0.62, 1))), 1, mix(R.r * 0.86, R.r, part(u, 0.62, 0.8))); R.ves = { p: bud, a: 1 - part(u, 0.62, 0.7) }; } return R; }
      R.tag = tagged ? 1 : 0;
      if(id === 'out' || id === 'ves'){ var near = g.tall ? [g.SP[0], g.pm - 27 * k] : [g.pm - 30 * k, g.SP[1]]; if(id === 'ves' || u < 0.6) sail(gOut, near, null, part(u, 0.02, id === 'ves' ? 0.9 : 0.6)); else { folded(lerp(near, g.O, smooth(part(u, 0.62, 1))), 1, mix(R.r * 0.86, R.r, part(u, 0.62, 0.8))); R.ves = { p: near, a: 1 - part(u, 0.62, 0.72), open: part(u, 0.6, 0.7) }; } return R; }
      if(id === 'lys'){ var pre = lerp(gOut, g.ly, 1 - (g.lr + 16 * k) / Math.hypot(g.ly[0] - gOut[0], g.ly[1] - gOut[1])); if(u < 0.68){ sail(gOut, pre, null, part(u, 0.02, 0.68)); R.help.push({ id: 'm6pr', p: R.ctr, a: 1, t: 'Tag receptor' }); } else { folded(lerp(pre, g.ly, smooth(part(u, 0.7, 1))), 1, mix(R.r * 0.86, R.r, part(u, 0.7, 0.9))); R.ves = { p: pre, a: 1 - part(u, 0.68, 0.8) }; } return R; }
      if(id === 'tom'){
        var hold = [g.ME[0] - 34 * k, g.ME[1] + (g.tall ? -4 : 6) * k], go = smooth(part(u, 0, 0.24)), adv = mix(-8 * k, NB * sp + 74 * k, part(u, 0.24, 0.94)), cM = lerp(g.F, hold, go); R.cut = part(u, 0.5, 0.62); R.ctr = cM;
        for(j = 0; j < NB; j++){ var xi = adv - j * sp, lo = foldAt(j, cM, R.r * 1.05, p), on = [g.ME[0] + xi, g.ME[1]], inn = foldAt(j, g.MC, R.r, p), th = part(u, 0.2, 0.28); if(xi < -12 * k) on = lerp(on, lo, smooth(part(-xi, 12 * k, 42 * k))); if(xi > g.mw * 0.55) on = lerp(on, inn, smooth(part(xi, g.mw * 0.55, g.mw * 1.15))); R.b[j] = lerp(lo, on, th); if(j < 4 && R.cut > 0 && kMt) R.b[j] = [g.ME[0] + g.mw * 0.42 + j * 4 * k, g.ME[1] - 13 * k]; }
        R.f = smooth(part(u, 0.86, 1)); if(R.f > 0) R.ctr = g.MC; if(u > 0.26 && u < 0.52) R.name = ['TOM and TIM23', [g.ME[0] - 6 * k, g.ME[1] - 40 * k], [g.ME[0] + 5 * k, g.ME[1] - 10 * k]]; else if(u >= 0.52 && u < 0.99) R.name = ['Signal cut off', [g.ME[0] - 6 * k, g.ME[1] - 40 * k], [g.ME[0] + g.mw * 0.42, g.ME[1] - 14 * k]]; return R;
      }
      if(id === 'nuc'){ var way = [g.F].concat(g.nway, [g.po(g.pa, 22 * k), g.po(g.pa, -24 * k), g.N]); folded(along(way, smooth(part(u, 0.14, 0.9))), 1); var back = part(u, 0.88, 1); R.help.push({ id: 'imp', p: back ? lerp(g.N, g.po(g.pa, -20 * k), back) : lerp([g.F[0] + 60 * k, g.F[1] - 20 * k], R.ctr, smooth(part(u, 0, 0.13))), a: part(u, 0, 0.1) * (1 - part(back, 0.5, 1)), t: 'Importin' }); return R; }
      if(id === 'exit'){ folded(along([g.N, g.po(g.pb, -24 * k), g.po(g.pb, 22 * k), g.C2], smooth(part(u, 0.18, 0.92))), 1); R.help.push({ id: 'exp', p: lerp([g.N[0] - 40 * k, g.N[1] + 20 * k], R.ctr, smooth(part(u, 0, 0.16))), a: part(u, 0, 0.1) * (1 - part(u, 0.92, 1)), t: 'Exportin' }); R.twin = part(u, 0.6, 1); return R; }
      if(id === 'px'){ var ed = lerp(g.F, g.px, 1 - (g.pr + 18 * k) / Math.hypot(g.px[0] - g.F[0], g.px[1] - g.F[1])), wy = g.tall ? [g.F, [g.px[0] - g.pr - 18 * k, g.px[1]]] : [g.F, g.f(494, 260), g.f(488, 400), [g.px[0], g.px[1] - g.pr - 18 * k]]; ed = wy[wy.length - 1]; folded(u < 0.76 ? along(wy, smooth(part(u, 0.14, 0.74))) : lerp(ed, g.px, smooth(part(u, 0.76, 0.96))), 1); R.help.push({ id: 'pex', p: u < 0.76 ? lerp([g.F[0] + 60 * k, g.F[1] - 20 * k], R.ctr, smooth(part(u, 0, 0.13))) : ed, a: part(u, 0, 0.1) * (1 - part(u, 0.86, 1)), t: 'SKL receptor' }); return R; }
      folded(g.F, 1); return R;
    }

    /* the carriers: a claw in the color of the signal it reads */
    function claw(c, p, r, col, a, w0){ c.save(); c.globalAlpha *= a; c.lineCap = 'round'; [[w0 + 3, col[2]], [w0, col[1]], [w0 * 0.35, col[0]]].forEach(function(z){ c.beginPath(); c.arc(p[0], p[1], r, 2.1, 5.2); c.lineWidth = z[0]; c.strokeStyle = z[1]; c.stroke(); }); c.restore(); }
    function drawHelper(c, h, R){
      var k = G.k; if(h.a <= 0.01) return; if(h.id === 'srp'){ c.save(); c.globalAlpha *= h.a; ball(c, h.p[0] + 9 * k, h.p[1] - 8 * k, 10 * k, COL.srp, 1.2); ball(c, h.p[0] + 20 * k, h.p[1] - 15 * k, 7.5 * k, COL.srp, 1.2); c.restore(); claw(c, h.p, 10 * k, COL.srp, h.a, 7 * k); }
      else claw(c, h.p, R.r * 1.42, COL[{ imp: 'nls', exp: 'nes', pex: 'skl', kdelr: 'kdel', m6pr: 'patch' }[h.id]], h.a, 7 * k);
    }
    function sigCol(p, i){ var q = slotOf(i); return q && p[q] ? COL[p[q]] : null; }
    function drawProtein(c, p, R, w){
      var k = G.k, i, f = R.f; if(f > 0 && R.ctr){ c.save(); c.globalAlpha *= f; c.beginPath(); c.arc(R.ctr[0] + 1.5, R.ctr[1] + 4 * k, R.r, 0, 7); c.fillStyle = P.sh; c.fill(); ball(c, R.ctr[0], R.ctr[1], R.r, COL.prot, 1.4); c.restore(); }
      var line = []; for(i = 0; i < NB; i++){ if(!R.b[i] || i < 4 && R.cut > 0 && p.s && (w.cut)) continue; line.push(R.b[i]); }
      if(line.length > 1 && f < 1){ c.save(); c.globalAlpha *= 1 - f; c.lineJoin = 'round'; c.lineCap = 'round'; trace(c, line); c.lineWidth = 9.4 * k; c.strokeStyle = COL.prot[2]; c.stroke(); trace(c, line); c.lineWidth = 6.8 * k; c.strokeStyle = COL.prot[1]; c.stroke(); c.restore(); }
      for(i = 0; i < NB; i++){ var b = R.b[i], q = sigCol(p, i); if(!b) continue; if(i < 4 && R.cut > 0 && p.s && w.cut){ c.save(); c.globalAlpha *= 1 - smooth(part(R.cut, 0.4, 1)); ball(c, b[0], b[1], 5.4 * k, COL[p.s], 1); c.restore(); continue; } if(!q){ if(f < 1){ c.save(); c.globalAlpha *= (1 - f); ball(c, b[0], b[1], 4.2 * k, COL.prot); c.restore(); } continue; } ball(c, b[0], b[1], mix(5.8, 5.2, f) * k, q, 1); }
      if(R.tag && R.ctr){ var tp = [R.ctr[0] + Math.cos(AT.b) * R.r * 1.5, R.ctr[1] + Math.sin(AT.b) * R.r * 1.5 + 2 * k]; c.save(); c.globalAlpha *= R.tag; ball(c, tp[0], tp[1], 7.5 * k, ['#FFE9A0', '#FFC928', '#8A5B00'], 1.2); txt(c, tp[0], tp[1] + 0.5, 'P', { s: Math.max(9, 11 * k), w: 900, fg: '#22323F' }); c.restore(); }
    }
    function vesicle(c, v){ var k = G.k, r = 23 * k, i; if(v.a <= 0.01) return; c.save(); c.globalAlpha *= v.a; c.beginPath(); c.arc(v.p[0], v.p[1], r, 0, 7); c.fillStyle = P.erL; c.globalAlpha *= 0.75; c.fill(); c.globalAlpha = v.a; [[4.6, P.er[2]], [2.6, P.er[1]]].forEach(function(z){ c.lineWidth = z[0] * k; c.strokeStyle = z[1]; c.stroke(); }); if(v.coat) for(i = 0; i < 14; i++){ var a = i * PI / 7; ball(c, v.p[0] + Math.cos(a) * (r + 5 * k), v.p[1] + Math.sin(a) * (r + 5 * k), 3.4 * k, COL.srp); } c.restore(); }

    var DP = { cyt: 'F', nuc: 'N', mat: 'MC', px: 'px', er: 'L', out: 'O', lys: 'ly' };
    function drawJourney(c, f, still){
      var g = G, k = g.k, w = f.w, R = pose(f.p, w, still ? 0.02 : A.t); if(still){ R.b = []; }
      if(R.ves && !(R.step === 'golgi' && R.u < 0.3)) vesicle(c, R.ves); if(R.twin){ var tw = { b: [], f: 1, r: R.r, cut: 0, ctr: g.N }; for(var j = 0; j < NB; j++) tw.b[j] = foldAt(j, g.N, R.r, f.p); c.save(); c.globalAlpha = R.twin; drawProtein(c, f.p, tw, w); c.restore(); }
      if(R.ribo) ribo(c, R.ribo.p[0], R.ribo.p[1], k * 0.92, R.ribo.rot, R.ribo.a); drawProtein(c, f.p, R, w); R.help.forEach(function(h){ drawHelper(c, h, R); });
      if(still){ pill(c, g.R[0], g.R[1] + 42 * k, 'Made here', { to: null }); return R; }
      if(R.over){
        if(w.open){ var from = R.ctr || g.F; w.routes.forEach(function(d){ var q = g[DP[d]]; if(Math.hypot(q[0] - from[0], q[1] - from[1]) > 20){ c.save(); c.setLineDash([4, 7]); c.lineCap = 'round'; c.lineWidth = 3.4; c.strokeStyle = P.lab; c.beginPath(); c.moveTo(from[0], from[1]); c.quadraticCurveTo((from[0] + q[0]) / 2, Math.min(from[1], q[1]) - 34 * k, q[0], q[1]); c.stroke(); c.restore(); } pill(c, q[0], q[1], '?', { s: 17, col: COL.prot }); }); }
        else { var z = w.dest === 'both' ? g.C2 : R.ctr || (R.b[0] || g.F), sp = w.dest === 'ribo' ? [g.R[0], g.R[1] + 4] : z, pu = K.reduced() ? 1 : clamp((A.t - (total() - 0.9)) / 0.8, 0, 1); c.beginPath(); c.arc(sp[0], sp[1], mix(18, 31, pu) * k, 0, 7); c.lineWidth = 3.4; c.strokeStyle = w.stuck ? P.bad : dark() ? '#FFD84A' : '#8A6200'; c.stroke(); var up = sp[1] > g.H * 0.5 || w.dest === 'nuc'; pill(c, sp[0], sp[1] + (up ? -1 : 1) * 50 * k, w.dest === 'both' ? 'Goes in and out' : w.stuck ? X.cap(w.chain[w.chain.length - 1].t) : 'Ends up ' + { cyt: 'in the cytosol', nuc: 'in the nucleus', mat: 'in the matrix', px: 'in a peroxisome', er: 'in the ER', out: 'outside', lys: 'in a lysosome' }[w.dest], { up: up, bad: w.stuck, fill: dark() ? '#4A3A08' : '#FFF0C2', col: COL.prot }); }
      } else { R.help.forEach(function(h){ if(h.a > 0.5) pill(c, h.p[0], h.p[1] - 38 * k, h.t, { up: true, col: h.id === 'srp' ? COL.srp : COL[{ imp: 'nls', exp: 'nes', pex: 'skl', kdelr: 'kdel', m6pr: 'patch' }[h.id]] }); }); if(R.name) pill(c, R.name[1][0] + (R.name[0] === 'Ribosome' ? textW('Ribosome', 13) / 2 + 12 : 0), R.name[1][1], R.name[0], { up: true, to: R.name[2] }); }
      return R;
    }

    /* ================================================================ many proteins at once: a broken cell, and the glow of GFP */
    var pop = null;
    function spots(d, i, n){ var g = G, k = g.k, a = rnd(i, n + 1), b = rnd(i, n + 5), q; switch(d){
      case 'cyt': return g.cyt[(i * 5 + n * 3) % g.cyt.length].map(function(v, j){ return v + (rnd(i + n * 7, j) - 0.5) * 14 * k; }); case 'nuc': q = g.nr * 0.68 * Math.sqrt((i + 0.6) / 5 % 1 || 0.9); return [g.nu[0] + Math.cos(i * 2.4 + n) * q, g.nu[1] - g.nr * 0.12 + Math.sin(i * 2.4 + n) * q * 0.85]; case 'mat': return [g.mi[0] + (a - 0.44) * g.mw * 1.2, g.mi[1] + (b - 0.5) * g.mh * 0.75]; case 'px': return [g.px[0] + Math.cos(i * 1.7) * g.pr * 0.5, g.px[1] + Math.sin(i * 1.7) * g.pr * 0.5]; case 'er': return [g.er + (a - 0.5) * (g.tall ? 20 : 30) * k, mix(g.y0 + 26 * k, g.y1 - 26 * k, (i * 0.31 + n * 0.13 + 0.06) % 1)]; case 'lys': return [g.ly[0] + Math.cos(i * 1.6 + 0.4) * g.lr * 0.5, g.ly[1] + Math.sin(i * 1.6 + 0.4) * g.lr * 0.5];
      case 'out': return g.tall ? [g.f(150 + ((i * 0.29 + n * 0.17) % 1) * 220, 0)[0], g.f(0, 494 + b * 30)[1]] : [g.f(908 + a * 60, 0)[0], g.f(0, 90 + ((i * 0.27 + n * 0.19) % 1) * 400)[1]]; case 'ves': return g.tall ? [g.f(110 + i * 58, 0)[0], g.pm - 26 * k] : [g.pm - 34 * k, g.f(0, 200 + i * 78)[1]]; case 'ribo': return [g.R[0] + ((i + n * 4) % 4 - 1.5) * 34 * k, g.R[1] + (Math.floor((i + n * 1.5) % 3) - 0.6) * 30 * k]; } }
    function pathTo(d, end, i){ var g = G, s0 = [g.R[0] + (rnd(i, 2) - 0.5) * 70 * g.k, g.R[1] + (rnd(i, 3) - 0.5) * 40 * g.k], ch = [g.CH[0] + 14 * g.k, g.CH[1]], bd = g.tall ? [g.X[0], g.X[1] + 30 * g.k] : [g.CH[0] + 22 * g.k, g.X[1]], er = [s0, ch, g.L]; return d === 'cyt' || d === 'ribo' ? [s0, end] : d === 'nuc' ? [s0].concat(g.nway, [g.po(g.pa, 20 * g.k), g.po(g.pa, -20 * g.k), end]) : d === 'mat' ? [s0, [g.ME[0] - 24 * g.k, g.ME[1]], [g.ME[0] + 26 * g.k, g.ME[1]], end] : d === 'px' ? g.tall ? [s0, [g.px[0] - g.pr - 12 * g.k, g.px[1]], end] : [s0, g.f(488, 380), end] : d === 'er' ? er.concat([end]) : er.concat([g.X, bd, g.GC, g.GT]).concat(d === 'out' ? [g.SP, end] : [end]); }
    function makePop(){
      var o = [], q = S.q, i; if((q ? S.view : tab) === 'find'){ var on = q ? true : !EX.now ? true : EX.now.how === 'cut' ? X.without(EX.q, EX.now.i) : X.alone(EX.q, EX.now.i), to = q ? q.p.q ? q.p.q.to : 'nuc' : EX.q.to; for(i = 0; i < 16; i++){ var d = on ? to : 'cyt', e = spots(d, i, 0); o.push({ c: !q && EX.now && EX.now.how === 'gfp' ? 'gfp' : 'prot', p: pathTo(d, e, i), d: i * 0.05 }); } return { l: o, to: on ? to : 'cyt' }; }
      var br = q ? q.p.sub === 'pile' ? q.p.id : null : EX.broken, L = X.cell(br); X.CARGO.forEach(function(c, n){ var r = L[c.id]; for(i = 0; i < 4; i++){ var d = r.dest === 'both' ? i % 2 ? 'nuc' : 'cyt' : r.dest; o.push({ c: CCOL[c.id], p: pathTo(d, spots(d, i, n), i + n * 9), d: i * 0.1 + (n % 4) * 0.08, bad: r.moved, ribo: d === 'ribo', ves: d === 'ves' }); } }); return { l: o, cell: L, br: br };
    }
    function drawPop(c, names){
      var g = G, k = g.k, pr; if(!pop) pop = makePop(); pr = clamp(A.t / 3.2, 0, 1); var rad = (pop.cell ? 7.2 : 8) * Math.max(k, 0.8);
      pop.l.forEach(function(o, i){ var u = smooth(part(pr, o.d * 0.6, o.d * 0.6 + 0.66)), q = along(o.p, u); if(o.ves && u > 0.8) vesicle(c, { p: q, a: part(u, 0.8, 1) }); if(o.ribo){ ribo(c, q[0], q[1] - 9 * k, 0.36 * k, 0); } if(!pop.cell){ var gl = c.createRadialGradient(q[0], q[1], 1, q[0], q[1], rad * 2.6); gl.addColorStop(0, o.c === 'gfp' ? 'rgba(160,230,40,.6)' : 'rgba(255,205,60,.6)'); gl.addColorStop(1, 'rgba(255,230,80,0)'); c.fillStyle = gl; c.beginPath(); c.arc(q[0], q[1], rad * 2.6, 0, 7); c.fill(); } ball(c, q[0], q[1], rad, COL[o.c], 1.3); if(o.bad && u > 0.9 && !S.q){ c.beginPath(); c.arc(q[0], q[1], rad + 3.4, 0, 7); c.lineWidth = 2.4; c.strokeStyle = P.bad; c.stroke(); } });
      names(); if(pop.cell){ if(pop.br && (!S.q || S.q.done)){ var at = { srp: [g.R[0], g.R[1] + 50 * k], sr: [g.CH[0] + 12 * k, g.CH[1]], copii: g.tall ? [g.X[0], g.X[1] + 26 * k] : [g.CH[0] + 14 * k, g.X[1]], kdelr: g.GC, tag: g.go, snare: g.SP, imp: g.po(g.pa, 8 * k), exp: g.po(g.pb, 8 * k), tom: g.ME, pex: g.tall ? [g.px[0] - g.pr, g.px[1]] : [g.px[0], g.px[1] - g.pr] }[pop.br]; c.lineCap = 'round'; [[8, '#fff'], [4.6, '#B3261E']].forEach(function(z){ c.lineWidth = z[0]; c.strokeStyle = z[1]; [[-1, -1], [-1, 1]].forEach(function(m){ c.beginPath(); c.moveTo(at[0] + 9 * m[0], at[1] + 9 * m[1]); c.lineTo(at[0] - 9 * m[0], at[1] - 9 * m[1]); c.stroke(); }); }); var nm = X.part(pop.br).name; var side = pop.br === 'copii' && !g.tall; pill(c, at[0] + (pop.br === 'snare' && !g.tall ? -20 : side ? 72 : 0), at[1] + (side ? 0 : at[1] < 80 || /copii|exp|snare|kdelr/.test(pop.br) ? 30 : -27), 'No ' + (/^(SRP|KDEL|SKL|TOM|COPII)/.test(nm) ? nm : nm.charAt(0).toLowerCase() + nm.slice(1)), { bad: true, up: at[1] >= 80 && !/copii|exp|snare|kdelr/.test(pop.br) }); } }
      else if(!S.q && pr > 0.8){ var ok = pop.to !== 'cyt', L = EX.now ? X.PIECES[EX.now.i] : ''; pill(c, g.tall ? g.W / 2 + 40 : Math.max(g.f(330, 0)[0], 290), 24, !EX.now ? 'Whole protein: ' + { nuc: 'in the nucleus', mat: 'in mitochondria', px: 'in peroxisomes' }[EX.q.to] : (EX.now.how === 'cut' ? 'Without ' + L : 'GFP with ' + L) + (ok ? ': arrives' : ': stays in the cytosol'), { fill: dark() ? '#4A3A08' : '#FFF0C2', col: COL.prot }); }
    }

    /* ================================================================ Membrane protein */
    function memPath(m){ // the chain as points; h: number of the helix a point belongs to, or -1
      var x = X.membrane(m), g = G, k = clamp(Math.min(g.W / 700, g.H / 420), 0.62, 1.25), y0 = g.H * 0.5, hb = 30 * k, n = m.n, l = [], i, j, pad = g.W < 600 ? 50 : 110, xs = [], amp = Math.min(g.H * 0.5 - hb - 30, 92 * k), step = n > 1 ? Math.min((g.W - 2 * pad - (m.cut ? 34 * k : 0)) / (n - 1), 150 * k) : 0, x0 = g.W / 2 - step * (n - 1) / 2 + (m.cut ? 20 * k : 0); for(i = 0; i < n; i++) xs.push(x0 + i * step);
      function Y(sd, d){ return sd === 'cyt' ? y0 - hb - d : y0 + hb + d; } function push(a, b, h){ l.push({ p: [a, b], h: h }); }
      var tx = Math.min(64 * k, (g.W < 600 ? 34 : 64)), side = x.loops[0]; if(n){ for(j = 0; j <= 16; j++){ var t = j / 16; push(xs[0] - tx * (1 - t) * (1 - t * 0.2) + Math.sin(t * PI * 2.4) * 7 * k * (1 - t), Y(side, amp * 0.72 * (1 - t) * (1 - t) + 2), -1); }
        for(i = 0; i < n; i++){ var s1 = x.loops[i], s2 = x.loops[i + 1]; for(j = 0; j <= 8; j++) push(xs[i], mix(Y(s1, 0), Y(s2, 0), j / 8), i); if(i < n - 1){ var a = Math.min(amp * 0.7, step * 0.62 + 12 * k); for(j = 1; j < 18; j++){ var z = j / 18 * PI; push(mix(xs[i], xs[i + 1], (1 - Math.cos(z)) / 2), Y(s2, Math.sin(z) * a), -1); } } }
        side = x.loops[n]; for(j = 1; j <= 16; j++){ t = j / 16; push(xs[n - 1] + tx * t * (0.8 + t * 0.2) + Math.sin(t * PI * 2.4) * 7 * k * t, Y(side, amp * 0.72 * t * t + 2), -1); } }
      return { l: l, xs: xs, y0: y0, hb: hb, k: k, x: x, Y: Y, amp: amp };
    }
    function drawMem(c, m, prog, o){
      o = o || {}; var g = G, D = m ? memPath(m) : memPath({ cut: true, n: 0 }), k = D.k, y0 = D.y0, hb = D.hb, i, W = g.W, x = D.x, sf = o.surf, fs = g.W < 600 ? 13 : 15;
      var q = c.createLinearGradient(0, 0, 0, y0); q.addColorStop(0, P.c0); q.addColorStop(1, P.c1); c.fillStyle = q; c.fillRect(0, 0, W, y0); c.fillStyle = P.lum; c.fillRect(0, y0, W, g.H - y0); if(sf > 0){ c.save(); c.globalAlpha = sf; c.fillStyle = P.out; c.fillRect(0, y0, W, g.H - y0); c.restore(); }
      var gone = function(xx){ return D.xs.some(function(v, j){ return Math.abs(xx - v) < 15 * k && (prog >= 1 || headX >= v - 2); }) || m && m.cut && Math.abs(xx - cutX) < 13 * k && cutA > 0.3; }, L = D.l, nP = L.length, hi = Math.floor(clamp(prog, 0, 1) * (nP - 1)), hd = nP ? L[hi].p : [W / 2, y0], headX = hd[0], cutX = (D.xs.length ? D.xs[0] : W / 2) - (g.W < 600 ? 40 : 66) * k - 6, cutA = m && m.cut ? (sf > 0.5 ? 0 : 1) : 0;
      for(i = 0; i < W; i += 11 * k) [-1, 1].forEach(function(sd){ if(gone(i)) return; c.lineWidth = 2 * k; c.strokeStyle = P.tail; [-2.2, 2.2].forEach(function(dx){ c.beginPath(); c.moveTo(i + dx * k, y0 + sd * (hb - 8 * k)); c.lineTo(i + dx * k, y0 + sd * 2 * k); c.stroke(); }); }); for(i = 0; i < W; i += 11 * k) [-1, 1].forEach(function(sd){ if(!gone(i)) ball(c, i, y0 + sd * (hb - 5 * k), 5.6 * k, sf > 0.5 ? P.pm : P.er); });
      txt(c, 12, bar.hidden ? 20 : 72, o.tube ? 'Test tube (the cytosol side)' : 'Cytosol', { s: fs, al: 'left', w: 900, halo: true }); txt(c, 12, g.H - 18, o.tube ? 'Inside a microsome' : sf > 0.5 ? 'Outside the cell' : 'Inside the ER', { s: fs, al: 'left', w: 900, halo: true }); if(!m) return;
      if(o.flat){ drawFlat(c, m, D, o); return; }
      var wd = 9 * k, done = prog >= 1;
      if(cutA){ var ca = nP ? 1 : 1; c.save(); c.globalAlpha = 0.95 * ca; helix(c, cutX, y0, hb, COL.er, k, ''); c.restore(); if(done || prog > 0.25) pill(c, cutX - 8 * k, y0 - hb - 26 * k - 8, 'Signal, cut off', { up: true, col: COL.er, to: [cutX, y0 - hb] }); }
      if(!nP){ var ctr = x.enters ? [W / 2, mix(y0, y0 + hb + 70 * k, smooth(prog))] : [W / 2, y0 - hb - 64 * k]; ball(c, ctr[0], ctr[1], 24 * k, COL.prot, 1.5); if(done) pill(c, ctr[0], ctr[1] + 42 * k, o.mix ? { ok: 'Safe inside', det: 'Detergent let the protease in', late: 'Never got in', nosig: 'Never got in' }[o.mix] : x.enters ? (sf > 0.5 ? 'Outside, not in the membrane' : 'Inside the ER, not in the membrane') : 'Stays in the cytosol', { fill: dark() ? '#4A3A08' : '#FFF0C2', col: COL.prot }); return; }
      // the chain so far, loops first and then the stretches in the membrane
      var seg = [], cur = null; for(i = 0; i <= hi; i++){ if(L[i].h < 0){ if(!cur){ cur = i && L[i - 1] ? [L[i - 1].p] : []; seg.push(cur); } cur.push(L[i].p); } else { if(cur) cur.push(L[i].p); cur = null; } }
      c.lineCap = 'round'; c.lineJoin = 'round'; seg.forEach(function(z){ if(z.length < 2) return; [[wd + 3, COL.prot[2]], [wd, COL.prot[1]], [wd * 0.3, COL.prot[0]]].forEach(function(y){ trace(c, z); c.lineWidth = y[0]; c.strokeStyle = y[1]; c.stroke(); }); });
      for(i = 0; i < m.n; i++){ var from = L.findIndex(function(z){ return z.h === i; }), pr = clamp((hi - from) / 8, 0, 1); if(hi < from) break; var sg = x.loops[i] === 'cyt' ? 1 : -1; helix(c, D.xs[i], y0, hb, x.kinds[i] === 'stop' ? COL.nes : COL.mt, k, pr >= 1 ? String(i + 1) : '', pr, sg); }
      if(!m.cut){ var sd2 = m.plus === 'before' ? x.loops[0] : x.loops[1], bx = D.xs[0]; if(hi > 18) [0, 1, 2].forEach(function(j){ plus(c, bx + (m.plus === 'before' ? -1 : 1) * (13 + j * 13) * k, D.Y(sd2, 9 * k + j * 4 * k), k); }); }
      if(!done){ var ry = y0 - hb - 20 * k; [-1, 1].forEach(function(sd){ ball(c, headX + sd * 13 * k, y0, 1, COL.srp); rr(c, headX + sd * 14 * k - 6 * k, y0 - hb, 12 * k, hb * 2, 6 * k); c.fillStyle = '#4C86AE'; c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1; }); if(hd[1] > y0 - hb){ [[wd + 3, COL.prot[2]], [wd, COL.prot[1]]].forEach(function(y){ c.beginPath(); c.moveTo(headX, ry); c.lineTo(headX, hd[1]); c.lineWidth = y[0]; c.strokeStyle = y[1]; c.stroke(); }); } ribo(c, headX, ry - 2 * k, k * 0.95, 0); }
      var a = L[0].p, e = L[nP - 1].p; endTag(c, a, 'Start', x.N, k); if(done) endTag(c, e, 'End', x.C, k);
    }
    function endTag(c, p, t, side, k){ var up = side === 'cyt'; pill(c, p[0], p[1] + (up ? -17 : 17) * Math.max(k, 0.8), t, { up: up, fill: dark() ? '#4A3A08' : '#FFF0C2', col: COL.prot }); }
    function plus(c, x, y, k){ ball(c, x, y, 7.4 * k, ['#CFE6FF', '#2F6FC4', '#143C73'], 1); c.lineWidth = 2.2; c.strokeStyle = '#fff'; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x - 4 * k, y); c.lineTo(x + 4 * k, y); c.moveTo(x, y - 4 * k); c.lineTo(x, y + 4 * k); c.stroke(); }
    function helix(c, x, y, hb, col, k, t, pr, sg){ // a stretch in the membrane: a cylinder with a wound ribbon
      pr = pr == null ? 1 : pr; sg = sg || 1; var w = 12.5 * k, h = hb * 2 + 4 * k, y0 = y - h / 2, i; c.save(); if(pr < 1){ c.beginPath(); c.rect(x - 30 * k, sg > 0 ? y0 - 4 : y0 + h * (1 - pr), 60 * k, h * pr + 4); c.clip(); } var g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, col[1]); g.addColorStop(0.35, col[0]); g.addColorStop(1, col[2]); rr(c, x - w, y0, w * 2, h, w * 0.9); c.fillStyle = g; c.fill(); c.lineWidth = 1.6; c.strokeStyle = col[2]; c.stroke(); c.save(); c.clip(); c.lineWidth = 3 * k; c.strokeStyle = col[2]; c.globalAlpha = 0.4; for(i = -1; i < 7; i++){ c.beginPath(); c.moveTo(x - w, y0 + (i + 0.9) * 12 * k); c.lineTo(x + w, y0 + (i + 0.2) * 12 * k); c.stroke(); } c.restore(); if(t){ c.beginPath(); c.arc(x, y, 9.6 * k, 0, 7); c.fillStyle = P.pill; c.fill(); txt(c, x, y + 0.5, t, { s: Math.max(11, 13 * k), w: 900 }); } c.restore();
    }
    function drawFlat(c, m, D, o){ // the chain as a line, before it is folded through the membrane
      var g = G, k = D.k, y = D.y0 - D.hb - Math.min(60 * k, (D.y0 - D.hb) * 0.42), n = m.n + (m.cut ? 1 : 0), x0 = g.W < 600 ? 24 : 60, x1 = g.W - x0, i, wd = 9 * k, dx = (x1 - x0) / (n + 1), hw = Math.min(20 * k, dx * 0.33); c.lineCap = 'round'; [[wd + 3, COL.prot[2]], [wd, COL.prot[1]]].forEach(function(z){ c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineWidth = z[0]; c.strokeStyle = z[1]; c.stroke(); });
      for(i = 0; i < n; i++){ var sig = m.cut && i === 0, xx = sig ? x0 + hw + 8 : m.cut ? x0 + dx * (i + 0.9) : x0 + dx * (i + 1), num = m.cut ? i : i + 1; rr(c, xx - hw, y - 11 * k, hw * 2, 22 * k, 8 * k); c.fillStyle = sig && !o.plot ? COL.er[1] : '#5E7384'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#22323F'; c.stroke(); if(!o.plot) txt(c, xx, y + 0.5, sig ? '' : String(num), { s: Math.max(11, 13 * k), w: 900, fg: '#fff' }); if(num === 1 && !m.cut && !o.hidePlus) [0, 1, 2].forEach(function(j){ plus(c, xx + (m.plus === 'before' ? -1 : 1) * (hw + (10 + j * 13) * k), y + 16 * k, k); }); if(sig && !o.plot) pill(c, xx + 24, y - 30 * k, 'Cut off later', { col: COL.er, up: true }); }
      pill(c, x0 + 10, y + (m.cut || m.plus === 'after' || o.hidePlus ? 32 : 42) * k, 'Start', {}); pill(c, x1 - 10, y + 32 * k, 'End', {});
    }

    /* ================================================================ paint */
    var A = { t: 0, surf: 0 }, raf = 0, last = 0, seen = true;
    function paint(){
      if(!G) return; var c = cx, v = S.q ? S.view : tab; pills = []; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if(v !== 'mem'){ if(!bg) bg = drawCell(); c.drawImage(bg, 0, 0); } c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(v === 'mem'){ if(S.q){ var p = S.q.p, d = S.q.done, md = S.q.m; if(d && p.sub === 'mix' && p.id === 'late') md = { cut: false, n: 0, plus: 'before' }; drawMem(c, p.late && !d && !S.q.tube ? null : md, d ? A.t / total() : 0, { tube: S.q.tube, mix: d ? p.id : '', flat: !d, surf: d && p.surf && A.t >= total() ? 1 : 0, plot: p.sub === 'count' && !d, hidePlus: p.hidePlus }); } else drawMem(c, EX.m, A.t / total() * 1.001, { surf: A.surf }); return; }
      var names = function(){ G.names.forEach(function(n){ var fs = G.tall || G.W < 900 ? 12 : 14; txt(c, clamp(n[1], textW(n[0], fs) / 2 + 5, G.W - textW(n[0], fs) / 2 - 5), clamp(n[2], 12, G.H - 10), n[0], { s: fs, w: 800, halo: true, fg: P.soft }); }); }; if(v !== 'find' && v !== 'break') names();
      if(v === 'find' || v === 'break') drawPop(c, names); else { var f = S.q ? S.q.fig && S.q.done ? S.q.fig : null : fig(); if(f) drawJourney(c, f); else if(S.q){ ribo(c, G.R[0], G.R[1], G.k * 0.92, Math.atan2(G.dir[1], G.dir[0]) - PI / 2); } }
    }
    function kick(){ if(!raf && !document.hidden && seen){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden || !scene.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, busy = false, to = EX.surf ? 1 : 0; last = t; A.t = EX.t; if(K.reduced()) A.surf = to; else if(A.surf !== to){ A.surf = to > A.surf ? Math.min(1, A.surf + dt * 2.4) : Math.max(0, A.surf - dt * 2.4); busy = true; }
      paint(); if((busy || pl.playing()) && !document.hidden && seen) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) kick(); }).observe(scene);

    /* ---- words */
    function sayWhy(){ var t = '';
      if(tab === 'build'){ t = EX.w.why; }
      else if(tab === 'break') t = EX.broken ? X.cap(X.part(EX.broken).the) + ' ' + X.part(EX.broken).job + '. ' + X.BRK[EX.broken] : 'A healthy cell. Every protein is where its signals send it.';
      else if(tab === 'find') t = EX.now ? X.verdict(EX.q, EX.now.i, EX.tests['cut' + EX.now.i], EX.tests['gfp' + EX.now.i]) : 'One piece of this protein is its signal. Test the pieces to find it. (A protein can also have two.)';
      else t = X.memWhy(EX.m) + (EX.surf ? ' Vesicles do not turn a protein round: inside the ER becomes outside the cell.' : '');
      sayP.textContent = t; return t; }
    function words(){
      var t, v = tab; if(S.q){ var q = S.q.p; cv.setAttribute('aria-label', q.p && (!q.late || S.q.done) ? 'A cell. The protein has ' + X.tell(q.p) + '.' : q.m && (!q.late || S.q.done) ? 'A chain with ' + X.memText(q.m) + '.' : 'A picture of the cell.'); return; }
      t = sayWhy(); if(v === 'build'){ cause.set(EX.w.chain); t = 'The protein has ' + X.tell(EX.p) + '. It ends up here: ' + (EX.w.open ? 'no general answer' : X.endName(EX.w.dest).toLowerCase()) + '. ' + t; } else if(v === 'mem'){ var x = X.membrane(EX.m), L = EX.surf ? 'outside the cell' : 'inside the ER', z = { cyt: 'in the cytosol', lum: L }; cause.set([{ t: 'Start ' + z[x.N], role: 'end' }, { t: x.n === 1 ? '1 crossing' : x.n + ' crossings', role: 'plain' }, { t: 'End ' + z[x.C], role: 'end' }]); }
      cause.el.hidden = !(v === 'build' || v === 'mem'); cv.setAttribute('aria-label', t); say(t);
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = (prot.hidden ? scene : prot).getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    var cue = K.cue(layer, { key: 'cel-ps-sig', text: 'Tap a signal above to add it', side: 'below', at: function(){ return G ? [G.W * (G.tall ? 0.42 : 0.3), 4] : [0, 0]; } });
    var tour = K.tour({ key: 'cel-ps', label: 'Show me how', steps: [
      { id: 'sig', text: 'Tap a signal to put it on the protein. The protein then travels.', target: function(){ return chips; } },
      { id: 'slot', text: 'Tap a place on the chain to put another signal there. Some work in one place only.', target: function(){ return prot; } },
      { id: 'play', text: 'Tap a step to see it again.', target: function(){ return steps; } },
      { id: 'part', text: 'The other tabs: find a hidden signal, break a part of the cell, weave a protein through a membrane.', target: function(){ return tabs.el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q && tab !== 'build'){ tabs.value('build'); setTab('build', true); } tour.start(true); }
    function setTab(v, keep){ if(v === tab && !S.q && G && !keep) return; pl.stop(); closeMenu(); tab = v; if(S.q) return; if(!keep && v !== 'build' && tour.active && tour.active()) tour.did('part'); cue.hide(false); head.purpose(WHY[v]); show(); T.event('cellbiology-tool-mode', { tool: SLUG, mode: v }); }
    function show(){ S.view = tab; EX.t = total(); A.t = EX.t; G = null; pop = null; strip(); sync(); layout('x'); words(); if(tab === 'build' && !K.reduced()){ EX.t = 0; pl.paint(); stepMark(); } if(tab === 'build' && !S.q){ cue.show(); bar.hidden = cue.active(); } kick(); }
    var ref = el('div', 'ps-ref');
    ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">The signals</h3>' + T.dataTable(['Signal', 'Where it works', 'Read by', 'Cut off?'], [['ER signal', 'At the start', 'SRP, while the chain is made', 'Yes'], ['KDEL', 'The very end', 'A receptor in the Golgi', 'No'], ['Lysosome patch', 'On the folded surface', 'An enzyme in the Golgi, which adds mannose 6-phosphate', 'No'], ['NLS', 'Almost anywhere', 'Importin', 'No'], ['NES', 'Almost anywhere', 'Exportin', 'No'], ['Mitochondrial signal', 'At the start', 'TOM, after the chain is finished', 'Yes'], ['SKL', 'The very end', 'A receptor in the cytosol', 'No']], 'Seven signals') +
      '<h3 class="ls-title-l">Which signal wins?</h3><p>The ER signal is read first, because it is read while the chain is still being made. What is inside the ER never meets the receptors of the cytosol.</p><p>Two signals that are both read after the chain is finished have no general answer. It depends on how strong they are and on the state of the cell. The tool then says so.</p>' +
      '<h3 class="ls-title-l">Needed or enough</h3><p>Cut a piece out: if the protein no longer arrives, the piece is needed. Join it to GFP: if GFP arrives, the piece is enough. GFP here is three copies in a row, too large to leak into the nucleus.</p>' +
      '<h3 class="ls-title-l">What is simplified</h3><p>All proteins here are large, so none slips through a nuclear pore alone. The ER and mitochondrial signals are only offered at the start. Inside a chain an ER signal can still work, but then it stays on as an anchor: see the last tab.</p><p>Without SRP, living cells do a little better than shown. In yeast some proteins with a cut ER signal still enter after they are finished, and other proteins end up in mitochondria. Cells also break down much of what is in the wrong place.</p><p>Not every ER signal is destroyed after it is cut off, and a few have a second job.</p><p>The lysosome patch stands for parts of the chain that lie side by side only in the folded protein. A few lysosomal proteins get there without the tag.</p>' +
      '<h3 class="ls-title-l">Membrane proteins</h3><p>Each hydrophobic stretch is long enough to cross here. Real proteins also have short or half hidden stretches that do not. The rule of the positive charges is strong but not perfect. A stretch at the very end of the chain is put in after the protein is finished, by other helpers. That case is left out.</p><p>Red stretches start a transfer, blue ones stop it.</p>';
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(function(){ if(S.mode !== 'explore') go2('explore', true); startTour(); }, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0, last: '' }, card = el('div', 'ps-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ var p, sd, n = 0; do { sd = seed || 10000 + Math.floor(Math.random() * 89999); p = X.generate(M.rng(sd), Z.type || undefined); } while(!seed && p.sub === Z.last && ++n < 6); Z.last = p.sub; Z.cur = { p: p, seed: sd, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; S.view = p.m || p.sub === 'mix' ? 'mem' : p.sub === 'pile' ? 'break' : p.pieces ? 'find' : 'cell'; pl.stop(); q.fig = p.p ? { p: p.p, w: X.route(p.p, p.sub === 'predict' ? p.id : null) } : p.sub === 'drug' ? { p: X.make({ a: p.id === 'nls' ? null : 'nls', b: p.id === 'nes' ? null : 'nes' }) } : null; if(p.sub === 'drug') q.fig.w = X.route(q.fig.p, 'exp'); q.m = p.m || (p.sub === 'mix' ? { cut: p.id !== 'nosig', n: 0, plus: 'before' } : null); q.tube = p.sub === 'mix' || p.sub === 'protease'; if(p.sub === 'mix' || p.sub === 'band' && p.er) q.fig = null; EX.t = p.sub === 'pile' || p.pieces ? 4 : 0; A.t = EX.t;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; var ask = p.text, lead = '', sp = p.text.length > 120 && /^(.*[.!?)]) ([^.?]+\?)$/.exec(p.text); if(sp){ ask = sp[2]; lead = sp[1] + ' '; } // a long story reads better under its question
      s.task({ kicker: ty.label, title: ask, todo: lead + p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; G = null; strip(); sync(); layout('x'); words();
      var form = el('form', 'ps-form'), msg = el('div', 'ps-msg'), sol = el('ol', 'ps-sol'), act = el('div', 'ps-act'), ops = [], inp = null, num = null, tb = p.table ? el('div', 'ps-tb', T.dataTable(p.table.head, p.table.rows, 'Results')) : null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(!p.options){ num = el('label', 'ps-num', '<span class="ps-lab">Your answer</span><span class="ps-in"><input type="text" autocomplete="off" spellcheck="false" enterkeyhint="done" inputmode="decimal"><span>' + (p.unit || '') + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      else { var fs = el('fieldset', 'ps-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ps-op', '<input type="radio" name="ps-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri ps-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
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
        if(inp){ if(shown) inp.value = X.answerText(p).replace(/ [a-z].*$/i, ''); inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + X.answerText(p) + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        var see = p.m ? 'mem' : p.sub === 'pile' || p.sub === 'predict' ? 'break' : p.type === 'where' ? 'build' : p.sub === 'table' ? 'find' : p.sub === 'drug' ? 'break' : ''; if(see) act.appendChild(btn('Try this in Explore', 'ps-quiet', function(){ tab = see; if(see === 'mem') EX.m = { cut: p.m.cut, n: p.m.n, plus: p.m.plus }; else if(see === 'break') EX.broken = p.sub === 'drug' ? 'exp' : p.id; else if(see === 'build'){ EX.p = X.make(p.p); EX.w = X.route(EX.p); } else { EX.q = p.q; EX.tests = {}; EX.now = null; } EX.surf = false; tabs.value(tab); go2('explore', true); cue.hide(false); rerun(); }));
        if(Z.n > 1) act.appendChild(el('p', 'ps-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('cellbiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        var anim = q.fig || q.m; EX.t = K.reduced() || !anim ? total() : 0; A.t = EX.t; if(p.sub === 'pile' || p.pieces) EX.t = A.t = 4; q.place(); strip(); sync(); layout('x'); words(); kick(); if(anim && !K.reduced()) pl.start(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go2(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; pl.stop(); closeMenu(); cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(); }
      if(user) T.event('cellbiology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ps-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go2(v, true); } });
    s.mode('explore'); var tq = /[?&]tab=(find|break|mem)\b/.exec(location.search); if(tq){ tab = tq[1]; tabs.value(tab); head.purpose(WHY[tab]); } show();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go2('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go2('quiz', false);
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ TW = {}; layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) kick(); });

    // read by the checks, never by the page
    window.__ps = { S: S, A: A, EX: EX, X: X, G: function(){ return G; }, pills: function(){ return pills; }, q: function(){ return S.q; }, tab: function(){ return tab; }, total: total, at: function(t){ pl.stop(); EX.t = A.t = clamp(t, 0, total()); stepMark(); pl.paint(); paint(); }, protein: function(o){ setProtein(X.make(o)); pl.stop(); }, brk: function(id){ EX.broken = id; rerun(); pl.stop(); }, mem: function(m){ EX.m = m; EX.surf = false; rerun(); pl.stop(); }, problem: function(sd2, t, sub){ Z.type = t || ''; if(sub){ for(var i = sd2; ; i++) if(X.generate(M.rng(i), t).sub === sub){ sd2 = i; break; } } newProblem(sd2); return S.q.p; }, pose: function(t){ return pose(EX.p, EX.w, t); }, pl: pl };
  });
})();
