/* Peptide Charge Lab (biochemistry/tools/peptide-charge-lab.html): docs/tools-v2-peptide-charge-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: each group gains or loses its H+ at its own pKa, and the charges add up; the net is zero at the pI.
   Tab 1: a close look at one peptide, its H+ hopping on and off, above a tank where many copies drift in a field, and beside it
   the graph of net charge against pH. Tab 2: three peptides on a gel at one pH, each going its own way.

   S is what is set; A is what the picture shows now. A.pH runs to S.pH, and the numbers, the drift, the bands and the point on
   the graph all read A.pH, so they never disagree. The H+ drawn on a group comes and goes with the share of time it is on;
   the number beside it is the average. The cause line names where it ends.
   Model: BchMath.peptideChargeLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.BchTools, M = window.BchMath, K = window.LevlKit2, X = M && M.peptideChargeLab;
  if(!T || !X) return;
  var esc = T.esc, SLUG = 'peptide-charge-lab';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* One color per idea, as in the notes' figures: blue plus, red minus, violet the pH, green the pI; the H+ is a yellow ball. */
  var C = {
    light: { w0: '#F3F7F8', w1: '#DFE9EC', t0: '#D9B98A', t1: '#B98F5A', lab: '#0B1B33', halo: 'rgba(255,255,255,.94)', panel: '#FFFFFF', pS: '#5B6B78', pT: '#0B1B33', grid: '#E3E9EC', ax: '#5B6B78', ph: '#6A3FA0', pos: '#1A5F9C', neg: '#B33A1C', posF: '#E1EEFA', negF: '#FBE3DB', zero: '#1F6340', zeroF: '#E2F4E9', mut: '#55636D', lens0: '#FBFDFE', lens1: '#E4F1F6', liq0: '#D9EDF5', liq1: '#B9DAE7', gel0: '#F4FAFC', gel1: '#DCEBF1', well: '#8FA6B2', bond: '#59646B', pep: ['#0B7A75', '#A8560B', '#A02A78', '#4A5B23'] },
    dark: { w0: '#22313A', w1: '#1A262D', t0: '#7D6240', t1: '#5F4828', lab: '#F6F3EA', halo: 'rgba(16,26,33,.92)', panel: '#16232C', pS: '#8FA3B1', pT: '#F4F7F8', grid: '#27363F', ax: '#9FB0BB', ph: '#CBB0F2', pos: '#9CCBF5', neg: '#F7AC95', posF: '#1D3850', negF: '#4B281F', zero: '#A9E0BD', zeroF: '#1E3D2C', mut: '#B4C1CA', lens0: '#1D2C36', lens1: '#182730', liq0: '#2B4654', liq1: '#213945', gel0: '#25363F', gel1: '#1E2F38', well: '#0C151A', bond: '#9AA8B1', pep: ['#6FD3CD', '#F2B274', '#EE9BCB', '#C4D691'] }
  }, P;
  var ATOM = { C: ['#A9B1B6', '#4D565C', '#2B3237'], O: ['#FF9A8D', '#D23B2A', '#8A1C10'], N: ['#9DB4FF', '#3F5FD0', '#22387F'], S: ['#FFF0A0', '#D9B81F', '#8A7410'] }, HB = ['#FFF6C2', '#F2C53D', '#8A6D0C'];

  /* The chain laid flat, heavy atoms only, in bond lengths. Side chains point up and down in turn, as in a stretched chain.
     A side chain: atoms [element, x, away from the chain], bonds (-1 is the alpha carbon), and for a group that can hold H+
     the atom it sits on and where the H+ is drawn. */
  var SC = {
    G: { a: [], b: [] }, A: { a: [['C', 0, 1]], b: [[-1, 0]] }, S: { a: [['C', 0, 1], ['O', 0.5, 1.87]], b: [[-1, 0], [0, 1]] },
    V: { a: [['C', 0, 1], ['C', -0.87, 1.5], ['C', 0.87, 1.5]], b: [[-1, 0], [0, 1], [0, 2]] }, L: { a: [['C', 0, 1], ['C', 0.5, 1.87], ['C', 1.4, 1.87], ['C', 0, 2.73]], b: [[-1, 0], [0, 1], [1, 2], [1, 3]] },
    N: { a: [['C', 0, 1], ['C', 0.5, 1.87], ['O', 1.45, 1.87], ['N', 0, 2.73]], b: [[-1, 0], [0, 1], [1, 2], [1, 3]] }, Q: { a: [['C', 0, 1], ['C', 0.5, 1.87], ['C', 0, 2.73], ['O', -0.95, 2.73], ['N', 0.5, 3.6]], b: [[-1, 0], [0, 1], [1, 2], [2, 3], [2, 4]] },
    F: { a: [['C', 0, 1], ['C', 0, 2], ['C', 0.87, 2.5], ['C', 0.87, 3.5], ['C', 0, 4], ['C', -0.87, 3.5], ['C', -0.87, 2.5]], b: [[-1, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]] },
    Y: { a: [['C', 0, 1], ['C', 0, 2], ['C', 0.87, 2.5], ['C', 0.87, 3.5], ['C', 0, 4], ['C', -0.87, 3.5], ['C', -0.87, 2.5], ['O', 0, 5]], b: [[-1, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1], [4, 7]], on: 7, h: [0.72, 5.25] },
    H: { a: [['C', 0, 1], ['C', 0, 2], ['C', 0.81, 2.59], ['N', 0.5, 3.54], ['C', -0.5, 3.54], ['N', -0.81, 2.59]], b: [[-1, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1]], on: 3, h: [0.95, 4.2] },
    D: { a: [['C', 0, 1], ['C', 0.5, 1.87], ['O', 1.45, 1.87], ['O', 0, 2.73]], b: [[-1, 0], [0, 1], [1, 2], [1, 3]], on: 3, h: [-0.6, 3.25] }, E: { a: [['C', 0, 1], ['C', 0.5, 1.87], ['C', 0, 2.73], ['O', -0.95, 2.73], ['O', 0.5, 3.6]], b: [[-1, 0], [0, 1], [1, 2], [2, 3], [2, 4]], on: 4, h: [1.15, 4.05] },
    C: { a: [['C', 0, 1], ['S', 0.5, 1.95]], b: [[-1, 0], [0, 1]], on: 1, h: [-0.05, 2.68] },
    K: { a: [['C', 0, 1], ['C', 0.5, 1.87], ['C', 0, 2.73], ['C', 0.5, 3.6], ['N', 0, 4.46]], b: [[-1, 0], [0, 1], [1, 2], [2, 3], [3, 4]], on: 4, h: [0.6, 5.0] },
    R: { a: [['C', 0, 1], ['C', 0.5, 1.87], ['C', 0, 2.73], ['N', 0.5, 3.6], ['C', 0, 4.46], ['N', -0.95, 4.46], ['N', 0.5, 5.33]], b: [[-1, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6]], on: 6, h: [1.2, 5.75] }
  };
  function shape(seq){ // atoms, bonds, sites and letters of the whole chain; y grows downward
    var a = [], b = [], site = {}, let1 = [], n = seq.length, gs = X.groups(seq), w = 0.866, up = [0, 0], i, k; function yk(k){ return k % 2 ? -0.25 : 0.25; }
    for(k = 0; k < 3 * n; k++){ a.push([['N', 'C', 'C'][k % 3], w * k, yk(k)]); if(k) b.push([k - 1, k]); }
    for(i = 0; i < n; i++){ var c = 3 * i + 2, d = yk(c) > 0 ? 1 : -1; a.push(['O', w * c, yk(c) + d]); b.push([c, a.length - 1, 1]); }
    a.push(['O', w * 3 * n, yk(3 * n)]); b.push([3 * n - 1, a.length - 1]); var ox = w * 3 * n, od = yk(3 * n) > 0 ? 1 : -1; // the second oxygen of the carboxyl end
    site.nt = { x: 0, y: 0.25, hx: -0.62, hy: 0.78, bx: -1.1, by: 1.65, d: 1, end: -1 }; site.ct = { x: ox, y: yk(3 * n), hx: ox + 0.78, hy: yk(3 * n) + 0.15 * od, bx: ox + 0.9, by: -od * 1.7, d: -od, end: 1 };
    for(i = 0; i < n; i++){
      var l = seq[i], s = SC[l], ca = 3 * i + 1, dir = yk(ca) > 0 ? 1 : -1, fx = i === n - 1 && n > 1 ? -1 : 1, x0 = w * ca, y0 = yk(ca), o = a.length, top = 0; s.a.forEach(function(q){ a.push([q[0], x0 + fx * q[1], y0 + dir * q[2]]); top = Math.max(top, q[2]); }); s.b.forEach(function(q){ b.push([q[0] < 0 ? ca : o + q[0], o + q[1]]); });
      let1.push({ l: l, x: x0 - 0.3, y: y0 - dir * 1.2, k: X.AA[l].kind }); if(s.h){ top = Math.max(top, s.h[1]); var g = gs.filter(function(q){ return q.pos === i && q.aa; })[0]; site[g.id] = { x: a[o + s.on][1], y: a[o + s.on][2], hx: x0 + fx * s.h[0], hy: y0 + dir * s.h[1], bx: x0, by: y0 + dir * (top + 0.75), d: dir }; }
      up[dir < 0 ? 0 : 1] = Math.max(up[dir < 0 ? 0 : 1], 0.25 + top + 0.4); up[dir < 0 ? 1 : 0] = Math.max(up[dir < 0 ? 1 : 0], 1.75);
    }
    var bd = [0, 0], bu = [0, 0]; gs.forEach(function(g){ var q = site[g.id], j = q.d < 0 ? 0 : 1; if(q.end) return; bd[j] = 1; bu[j] = Math.max(bu[j], Math.abs(q.by)); }); return { a: a, b: b, site: site, let1: let1, up: up, bu: bu, bd: bd, w: ox, gs: gs };
  }

  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ball(c, x, y, r, q){ var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, q[0]); g.addColorStop(1, q[1]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(0.7, r * 0.14); c.strokeStyle = q[2]; c.stroke(); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { one: { kind: 'one', seqs: ['DAKC'], pH: 7 }, mix: { kind: 'mix', id: 'three', seqs: X.MIXES[0].list, pH: 7 } }, tab = 'one', build = false, S = { mode: 'explore', q: null, st: EX.one }, G = null, dpr = 1, font = 'sans-serif', bg = null, over = null, overKey = '', SPR = {}, CV = {};

    /* ---- the stage */
    var stage = el('div', 'pc-stage'), WHY = { one: 'Each group loses its H⁺ at its own pKa, and the charges add up', mix: 'The net charge decides which way each peptide goes' };
    var head = K.head({ purpose: WHY.one, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'one', items: [{ value: 'one', label: 'Charge one peptide', short: 'One peptide' }, { value: 'mix', label: 'Separate a mixture', short: 'A mixture' }], onChange: function(v){ setTab(v); } });
    var row = el('div', 'pc-row'), chips = el('div', 'pc-chips'); chips.setAttribute('role', 'group'); row.appendChild(chips);
    var bA = el('button', 'pc-b', K.icon('play') + '<span>Run again</span>'); bA.type = 'button'; bA.setAttribute('aria-label', 'Run the gel again'); bA.addEventListener('click', function(){ runGel(); }); row.appendChild(bA);
    var bR = el('button', 'pc-b', K.icon('again') + '<span>Start over</span>'); bR.type = 'button'; bR.setAttribute('aria-label', 'Start over'); bR.addEventListener('click', function(){ build = false; if(tab === 'one') EX.one = { kind: 'one', seqs: ['DAKC'], pH: 7 }; else EX.mix = { kind: 'mix', id: 'three', seqs: X.MIXES[0].list, pH: 7 }; show(EX[tab]); }); row.appendChild(bR);
    var scene = el('div', 'pc-scene', '<svg class="pc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="pc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), hit = el('div', 'pc-hit'); layer.el.appendChild(hit);
    var below = el('div', 'pc-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why it moves the way it does' }), why = el('div', 'pc-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }

    /* ---- controls: which peptide (picked, random or built) and the pH */
    function chipBtn(html, on, fn, cls){ var e = el('button', 'pc-chip' + (cls ? ' ' + cls : ''), html); e.type = 'button'; if(on != null) e.setAttribute('aria-pressed', String(on)); e.addEventListener('click', fn); chips.appendChild(e); return e; }
    function seed(){ return M.rng(1 + Math.floor(Math.random() * 1e9)); }
    function setSeq(q){ EX.one = { kind: 'one', seqs: [q], pH: S.st.pH }; show(EX.one); }
    function count(q){ return X.groups(q).length + ' groups'; }
    function drawChips(focus){
      chips.innerHTML = ''; bA.hidden = tab !== 'mix'; row.classList.toggle('is-build', build && tab === 'one');
      if(tab === 'mix'){
        chips.setAttribute('aria-label', 'Mixture to run'); X.MIXES.forEach(function(m){ var e = chipBtn('<b class="pc-l">' + m.name + '</b><b class="pc-s">' + m.short + '</b>', S.st.id === m.id, function(){ if(S.st.id === m.id) return; EX.mix = { kind: 'mix', id: m.id, seqs: m.list, pH: S.st.pH }; show(EX.mix); runGel(); }); e.dataset.m = m.id; });
        chipBtn('<b>Random</b>', S.st.id === 'random', function(){ var r = seed(), L = [], t = 0; while(L.length < 3 && t++ < 500){ var q = X.randomSeq(r, { n: 5, k: r.int(1, 3) }); if(L.every(function(x){ return Math.abs(X.zero(x) - X.zero(q)) > 1.2; })) L.push(q); } EX.mix = { kind: 'mix', id: 'random', seqs: L, pH: S.st.pH }; show(EX.mix); runGel(); }); return;
      }
      var cur = S.st.seqs[0];
      if(build){
        chips.setAttribute('aria-label', 'Build a peptide: add a letter to its end');
        (X.KEYS + 'AGNQ').split('').forEach(function(l){ var a = X.AA[l], e = chipBtn('<b>' + l + '</b>', null, function(){ add(l); }, 'pc-aa' + (a.kind ? ' is-' + a.kind : '')); e.dataset.l = l; e.setAttribute('aria-label', 'Add ' + a.name + (a.pk ? ', pKa ' + X.ph(a.pk) : ', no charge')); e.title = a.name.charAt(0).toUpperCase() + a.name.slice(1); e.disabled = cur.length >= X.MAX; });
        var bk = chipBtn('<b>⌫</b>', null, function(){ if(cur.length > 1){ setSeq(cur.slice(0, -1)); refocus('[data-l="back"]'); } }, 'pc-aa'); bk.dataset.l = 'back'; bk.setAttribute('aria-label', 'Take off the last letter'); bk.title = 'Take off the last letter'; bk.disabled = cur.length < 2;
        var dn = chipBtn('<b>Done</b>', null, function(){ build = false; drawChips(); refocus('[data-b="build"]'); }, 'pc-aa pc-done'); dn.dataset.l = 'done'; return;
      }
      chips.setAttribute('aria-label', 'Peptide'); X.PICKS.forEach(function(q){ var e = chipBtn('<b>' + q + '</b><small>' + count(q) + '</small>', cur === q, function(){ if(cur === q) return; setSeq(q); tour.did('pick'); }); e.dataset.b = q; });
      var own = X.PICKS.indexOf(cur) < 0; chipBtn('<b>' + (own ? cur : 'Random') + '</b><small>' + (own ? 'New random' : 'surprise me') + '</small>', own, function(){ var r = seed(), q; do q = X.randomSeq(r, { min: 4, max: 7, k: r.int(2, 4) }); while(q === cur); setSeq(q); tour.did('pick'); refocus('[data-b="random"]'); }).dataset.b = 'random';
      var e = chipBtn('<b>Build<span class="pc-l"> your own</span></b><small>add letters</small>', null, function(){ build = true; drawChips(); refocus('[data-l="K"]'); T.event('biochemistry-tool-set', { tool: SLUG, what: 'build' }); }); e.dataset.b = 'build';
    }
    function refocus(q){ var e = chips.querySelector(q); if(e && e.disabled) e = chips.querySelector('[data-l="done"]') || chips.querySelector('button:not(:disabled)'); if(e) try{ e.focus({ preventScroll: true }); }catch(x){} }
    function add(l){ var cur = S.st.seqs[0]; if(cur.length >= X.MAX) return; setSeq(cur + l); refocus('[data-l="' + l + '"]'); tour.did('pick'); }
    chips.addEventListener('keydown', function(e){ if(!build || tab !== 'one' || e.ctrlKey || e.metaKey || e.altKey) return; var l = e.key.toUpperCase(); if(l.length === 1 && X.AA[l]){ e.preventDefault(); add(l); } else if(e.key === 'Backspace'){ e.preventDefault(); chips.querySelector('[data-l="back"]').click(); } });

    var kx = K.drag(layer, { key: 'bch-pc-ph', label: 'pH', min: 0, max: 14, step: 0.1, value: 7, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return 'pH ' + X.ph(v); }, onInput: function(v){ setPh(v); } }); kx.el.classList.add('is-x');
    function setPh(v){ S.st.pH = Math.round(v * 10) / 10; first(); if(S.q) S.q.touched(); tour.did(tab === 'one' ? 'push' : 'mix'); change(); }
    function knobsOn(){ return !S.q || (S.q.p.type === 'sep' || S.q.p.type === 'match') && !S.q.done; }
    function syncKnobs(){ var on = knobsOn(); kx.hide(!on); hit.hidden = !on; if(S.st.pH != null) kx.value(S.st.pH); place(); }
    function first(){ cue.hide(true); cue2.hide(true); }
    // a press anywhere on the graph sets the pH too
    var hp = null; function hitTo(e){ var r = hit.getBoundingClientRect(), v = clamp((e.clientX - r.left - 6 * (r.width / (G.x1 - G.x0 + 12))) / (r.width * (G.x1 - G.x0) / (G.x1 - G.x0 + 12)), 0, 1) * 14; kx.value(Math.round(v * 10) / 10, true); }
    hit.addEventListener('pointerdown', function(e){ if(e.pointerType === 'mouse' && e.button) return; hp = e.pointerId; try{ hit.setPointerCapture(hp); }catch(x){} hitTo(e); if(kx.input) try{ kx.input.focus({ preventScroll: true }); }catch(x){} if(e.pointerType === 'mouse') e.preventDefault(); });
    hit.addEventListener('pointermove', function(e){ if(e.pointerId === hp) hitTo(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function(n){ hit.addEventListener(n, function(){ hp = null; }); });

    /* ================================================================ layout */
    function flat(){ return window.innerWidth < 1000 && window.innerHeight <= 540 && window.innerWidth > window.innerHeight; } // a phone on its side: picture and graph side by side, on one screen
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } if(flat()){ scene.style.height = clamp(vh - 16, 310, 420) + 'px'; return; }
      var ph = vw < 600; if(S.q){ scene.style.height = (ph ? 560 : 740) + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), ph ? 540 : 740, ph ? 620 : 840) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var fl = flat(), nar = W < 620 || fl, stk = W < 860 && !fl, on = knobsOn(), g = { W: W, H: H, nar: nar, stk: stk, one: S.st.kind === 'one' }, pad = nar ? 5 : 14, corner = S.q && window.innerWidth >= 1000 ? 34 : 0; g.pad = pad; // the frame's full screen button has the corner
      if(stk){ g.gh = Math.round(clamp(H * (nar ? 0.45 : 0.42), nar ? 232 : 250, 350)); g.gy = H - g.gh - pad; g.gx = pad; g.gw = W - 2 * pad; g.fw = W; g.fh = g.gy - (nar ? 4 : 8); } else { g.gw = Math.round(fl ? W * 0.46 : clamp(W * 0.42, 380, 600)); g.gx = W - g.gw - pad; g.gy = pad; g.gh = H - 2 * pad - corner; g.fw = g.gx - 6; g.fh = H; }
      g.x0 = g.gx + (nar ? 32 : 48); g.x1 = g.gx + g.gw - (nar ? 14 : 24); g.y0 = g.gy + (nar ? 42 : 58); g.kY = on ? g.gy + g.gh - (nar ? 36 : 46) : 0; g.y1 = on ? g.kY - (nar ? 40 : 46) : g.gy + g.gh - (nar ? 38 : 50); g.capY = g.gy + g.gh - (nar ? 10 : 15);
      // left: the lens over the tank, or the gel
      g.bench = nar ? 26 : clamp(H * 0.085, 34, 50); g.tb = g.fh - g.bench; g.th = nar ? 50 : clamp(g.fh * 0.17, 62, 100); g.tt = g.tb - g.th; g.lx = pad; g.lw = g.fw - 2 * pad; g.ly = nar ? 5 : 14; g.lh = g.tt - g.ly - (nar ? 13 : 24);
      G = g; bg = over = null; SPR = {}; geo(); place(); snap(); paint();
    }
    function geo(){ // the size of the chain in the lens
      if(!G.one) return; var q = S.st.seqs[0], m = G.m = shape(q), nar = G.nar, sm = G.sm = nar || G.lh < 300, bh = G.bh = nar ? 18 : sm ? 23 : 36, bot = nar ? 21 : 26, ew = nar ? 50 : sm ? 104 : 106, u0 = nar ? 26 : 40, hd = nar ? 28 : 42;
      function fit(top){ var hIn = G.lh - top - bot - 8, u = u0, ext, side, wide; for(;; u -= 0.25){ side = m.w * u + 2 * (ew + 1.4 * u) + 10 <= G.lw; wide = side || (m.w + 3) * u + ew <= G.lw; ext = [0, 1].map(function(j){ return Math.max(m.up[j] * u, m.bd[j] ? m.bu[j] * u + bh : 0, side ? 0 : m.gs.some(function(g){ var z = m.site[g.id]; return z.end && (z.d > 0 ? 1 : 0) === j; }) ? 1.75 * u + bh : 0); }); if(ext[0] + ext[1] <= hIn && wide || u < 7.5) break; } G.side = side; G.u = u; G.cx0 = G.lx + G.lw / 2 - m.w * u / 2; G.cy = G.ly + top + 4 + ext[0] + Math.max(0, (hIn - ext[0] - ext[1]) / 2); }
      fit(nar ? 4 : 10); // the middle of the header is free: a tall side chain may use it, one under the words may not
      var clash = m.gs.some(function(g){ var z = m.site[g.id]; if(z.d > 0 || z.end) return false; var x = px(z.bx), y = py(z.by) - bh, hw = nar ? 24 : 42; return y < G.ly + hd + 4 && (x - hw < G.lx + (nar ? 78 : 120) || x + hw > G.lx + G.lw - (nar ? 150 : 216)); }); clash = clash || m.a.some(function(a){ var x = px(a[1]), r1 = G.u * 0.3; return py(a[2]) - r1 < G.ly + hd && (x - r1 < G.lx + (nar ? 78 : 120) || x + r1 > G.lx + G.lw - (nar ? 150 : 216)); }); if(clash) fit(hd - 6);
    }
    function px(x){ return G.cx0 + x * G.u; }
    function py(y){ return G.cy + y * G.u; }
    function xOf(p){ return mix(G.x0, G.x1, p / 14); }
    function range(){ var hi = 1, lo = -1; S.st.seqs.forEach(function(q){ var t = X.steps(q); hi = Math.max(hi, t[0].from); lo = Math.min(lo, t[t.length - 1].to); }); if(hide('curve')) return [-6.35, 6.35]; /* never a hint of how many groups there are */ return [lo - 0.35, hi + 0.35]; }
    function yOf(q){ var r = G.rg || (G.rg = range()); return mix(G.y1, G.y0, (q - r[0]) / (r[1] - r[0])); }
    function place(){
      if(!G) return; kx.place([G.x0, G.kY, G.x1, G.kY]); var k = layer.scale ? layer.scale() || 1 : 1; hit.style.left = (G.x0 - 6) * k + 'px'; hit.style.width = (G.x1 - G.x0 + 12) * k + 'px'; hit.style.top = (G.y0 - 24) * k + 'px'; hit.style.height = (G.y1 - G.y0 + 24) * k + 'px'; [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }

    /* ================================================================ the still picture */
    function wallBench(c){
      var W = G.W, by = G.tb, g = c.createLinearGradient(0, 0, 0, by); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); c.fillStyle = g; c.fillRect(0, 0, W, G.H);
      c.strokeStyle = P.pS; c.globalAlpha = 0.1; c.lineWidth = 1; var t = G.nar ? 34 : 56; for(var x = t / 2; x < W; x += t){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, by); c.stroke(); } for(var y = by - t; y > 0; y -= t){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.globalAlpha = 1;
      var e = G.nar ? 4 : 10; g = c.createLinearGradient(0, by, 0, by + 60); g.addColorStop(0, P.t0); g.addColorStop(1, P.t1); c.fillStyle = g; c.fillRect(0, by - e, W, G.H - by + e); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, by - e, W, 2);
    }
    function plate(c, x, y, h, sign){ // an electrode: a metal plate with its sign
      var w = G.nar ? 7 : 11, g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#EEF2F4'); g.addColorStop(1, '#7E8C95'); rr(c, x - w / 2, y, w, h, 3); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#4A5B68'; c.stroke();
      var r = G.nar ? 9.5 : 14, cy = y + h / 2, col = sign > 0 ? '#1A5F9C' : '#B33A1C'; c.beginPath(); c.arc(x, cy, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = G.nar ? 2.4 : 3.4; c.lineCap = 'round'; var k = r * 0.5; c.beginPath(); c.moveTo(x - k, cy); c.lineTo(x + k, cy); if(sign > 0){ c.moveTo(x, cy - k); c.lineTo(x, cy + k); } c.stroke();
    }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), g, nar = G.nar; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr); wallBench(c);
      if(!G.one){ gelBox(c); return v; }
      var x = G.lx, w = G.lw, y = G.tt, h = G.th; c.save(); c.shadowColor = 'rgba(10,20,30,.35)'; c.shadowBlur = 12; c.shadowOffsetY = 5; rr(c, x, y, w, h, nar ? 8 : 12); c.fillStyle = P.liq1; c.fill(); c.restore();
      rr(c, x, y, w, h, nar ? 8 : 12); c.save(); c.clip(); g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, P.liq0); g.addColorStop(1, P.liq1); c.fillStyle = g; c.fillRect(x, y + (nar ? 5 : 10), w, h); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x, y + (nar ? 5 : 10), w, 1.6); c.restore(); rr(c, x, y, w, h, nar ? 8 : 12); c.lineWidth = nar ? 2 : 3; c.strokeStyle = P.pS; c.stroke();
      plate(c, plateX(0), y + (nar ? 7 : 12), h - (nar ? 13 : 24), -1); plate(c, plateX(1), y + (nar ? 7 : 12), h - (nar ? 13 : 24), 1);
      // the close look: a cone from one peptide in the tank up to the lens
      var mx = G.lx + G.lw / 2, my = y + h / 2 + 2, r = nar ? 13 : 20; c.beginPath(); c.moveTo(mx - r, my); c.lineTo(mx - G.lw * 0.3, G.ly + G.lh - 2); c.lineTo(mx + G.lw * 0.3, G.ly + G.lh - 2); c.lineTo(mx + r, my); c.closePath(); g = c.createLinearGradient(0, my, 0, G.ly + G.lh); g.addColorStop(0, dark() ? 'rgba(150,180,195,.32)' : 'rgba(255,255,255,.85)'); g.addColorStop(1, dark() ? 'rgba(150,180,195,.14)' : 'rgba(255,255,255,.5)'); c.fillStyle = g; c.fill();
      c.beginPath(); c.arc(mx, my, r, 0, 7); c.fillStyle = P.lens0; c.fill(); c.lineWidth = nar ? 2 : 3; c.strokeStyle = P.pS; c.stroke();
      c.save(); c.shadowColor = 'rgba(8,24,40,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 4; rr(c, G.lx, G.ly, G.lw, G.lh, nar ? 16 : 26); c.fillStyle = P.lens0; c.fill(); c.restore(); g = c.createRadialGradient(mx, G.cy, 20, mx, G.cy, G.lw * 0.6); g.addColorStop(0, P.lens0); g.addColorStop(1, P.lens1); rr(c, G.lx, G.ly, G.lw, G.lh, nar ? 16 : 26); c.fillStyle = g; c.fill(); c.lineWidth = nar ? 3 : 5; c.strokeStyle = P.pS; c.stroke();
      if(!hide('mol')) molecule(c); return v;
    }
    function plateX(t){ return t ? G.lx + G.lw - (G.nar ? 16 : 26) : G.lx + (G.nar ? 16 : 26); }
    function molecule(c){ // bonds, then atoms, then the letters
      var m = G.m, u = G.u; c.lineCap = 'round'; c.strokeStyle = P.bond; m.b.forEach(function(q){ var a = m.a[q[0]], b = m.a[q[1]], x0 = px(a[1]), y0 = py(a[2]), x1 = px(b[1]), y1 = py(b[2]); if(q[2]){ c.lineWidth = Math.max(1.2, u * 0.09); [-1, 1].forEach(function(z){ var o = z * u * 0.09; c.beginPath(); c.moveTo(x0 + o, y0); c.lineTo(x1 + o, y1); c.stroke(); }); return; } c.lineWidth = Math.max(1.6, u * 0.15); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); });
      m.a.forEach(function(a){ ball(c, px(a[1]), py(a[2]), u * (a[0] === 'S' ? 0.32 : a[0] === 'C' ? 0.24 : 0.28), ATOM[a[0]]); });
      var r = Math.max(G.nar ? 8.5 : 10, Math.min(15, u * 0.46)), pl = hide('charges') && S.q.p.type === 'groups'; m.let1.forEach(function(l){ var k = pl ? null : l.k; c.beginPath(); c.arc(px(l.x), py(l.y), r, 0, 7); c.fillStyle = k === 'base' ? P.posF : k === 'acid' ? P.negF : P.panel; c.fill(); c.lineWidth = 1.6; c.strokeStyle = k === 'base' ? P.pos : k === 'acid' ? P.neg : P.pS; c.stroke(); txt(c, px(l.x), py(l.y) + 0.5, l.l, { s: r * 1.25, w: 900, halo: false, fg: P.pT }); });
    }
    /* the gel from above: a tray of buffer with a wire at each end, a slab with one well per lane */
    function gelGeo(){ var nar = G.nar, y = nar ? 24 : 40, o = { x: G.lx, y: y, w: G.lw, h: G.tb - y - (nar ? 4 : 10), r: nar ? 24 : 58 }; o.gx = o.x + o.r; o.gw = o.w - 2 * o.r; o.gy = o.y + (nar ? 7 : 14); o.gh = o.h - (nar ? 14 : 28); o.mid = o.gx + o.gw / 2; o.lanes = laneList(); o.lh = o.gh / o.lanes.length; var mx = 1; S.st.seqs.forEach(function(q){ mx = Math.max(mx, X.net(q, 1), -X.net(q, 13)); }); o.k = (o.gw / 2 - (nar ? 16 : 30)) / Math.max(2.5, mx); return o; }
    function laneList(){ var L = S.st.seqs.map(function(q, i){ return [i]; }); return S.q ? L : [S.st.seqs.map(function(q, i){ return i; })].concat(L); }
    function gelBox(c){
      var o = G.gel = gelGeo(), nar = G.nar, g; c.save(); c.shadowColor = 'rgba(10,20,30,.4)'; c.shadowBlur = 14; c.shadowOffsetY = 6; rr(c, o.x, o.y, o.w, o.h, nar ? 10 : 18); c.fillStyle = P.liq1; c.fill(); c.restore(); rr(c, o.x, o.y, o.w, o.h, nar ? 10 : 18); g = c.createLinearGradient(o.x, 0, o.x + o.w, 0); g.addColorStop(0, P.liq1); g.addColorStop(0.5, P.liq0); g.addColorStop(1, P.liq1); c.fillStyle = g; c.fill(); c.lineWidth = nar ? 2 : 3; c.strokeStyle = P.pS; c.stroke();
      c.save(); c.shadowColor = 'rgba(10,30,45,.28)'; c.shadowBlur = 8; c.shadowOffsetY = 2; rr(c, o.gx, o.gy, o.gw, o.gh, 6); g = c.createLinearGradient(0, o.gy, 0, o.gy + o.gh); g.addColorStop(0, P.gel0); g.addColorStop(1, P.gel1); c.fillStyle = g; c.fill(); c.restore(); c.lineWidth = 1.2; c.strokeStyle = P.pS; rr(c, o.gx, o.gy, o.gw, o.gh, 6); c.stroke();
      o.lanes.forEach(function(L, i){ var y = o.gy + o.lh * i, h = Math.min(o.lh * 0.6, 60); if(i){ c.globalAlpha = 0.22; c.lineWidth = 1; c.strokeStyle = P.pS; c.beginPath(); c.moveTo(o.gx + 6, y); c.lineTo(o.gx + o.gw - 6, y); c.stroke(); c.globalAlpha = 1; } rr(c, o.mid - 4, y + (o.lh - h) / 2 - 3, 8, h + 6, 3); c.fillStyle = P.well; c.fill(); });
      txt(c, o.mid, o.y - (nar ? 11 : 17), '↓ loaded here', { s: nar ? 12.5 : 15, w: 900 });
      plate(c, o.x + o.r / 2, o.gy + 4, o.gh - 8, -1); plate(c, o.x + o.w - o.r / 2, o.gy + 4, o.gh - 8, 1);
    }

    /* ================================================================ what moves */
    var A = { pH: null, hold: {}, fly: [], swarm: [], snap: null, sa: 0, run: 1, slow: 0 }, raf = 0, last = 0, now0 = 0, seen = true, rnd = M.rng(41);
    // what a question keeps back until it is answered
    function hide(k){ var q = S.q; if(!q || q.done) return false; var t = q.p.type; if(q.show && k === 'way') return false; return { charges: /./, mol: /match/, curve: /groups|whole|charge|pi|move|sep|amino/, marks: /./, pka: /groups|match/, name: /match/, way: /groups|whole|charge|pi|move|amino|sep/, ph: /groups|pi/ }[k].test(t) || k === 'ph' && S.st.pH == null; }
    function snap(){ // everything in its place at once
      if(S.st.pH == null) A.pH = 7; else A.pH = S.st.pH; A.fly = []; if(!G) return; if(G.one){ var h = {}; G.m.gs.forEach(function(g){ var f = X.share(g, A.pH); h[g.id] = { on: f >= 0.5, a: f >= 0.5 ? 1 : 0 }; }); A.hold = h; }
      var n = G.nar ? 9 : 16; A.swarm = Array.from({ length: n }, function(_, i){ return { x: (i + 0.5) / n, y: 0.16 + 0.68 * ((i * 0.618) % 1), p: i * 1.9 }; });
    }
    function change(jump){ words(); if(jump || K.reduced()){ snap(); paint(); if(K.reduced()) return; } run(); }
    function runGel(){ if(K.reduced()){ A.run = 1; paint(); return; } A.run = 0; run(); }
    function run(){ if(K.reduced()){ A.sa = 0; A.snap = null; A.run = 1; paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, to = S.st.pH == null ? A.pH : S.st.pH, gap = to - A.pH, busy = Math.abs(gap) > 1e-6; last = t; now0 += dt;
      if(busy){ var go1 = A.slow ? A.slow * dt : Math.max(Math.abs(gap) * (1 - Math.exp(-dt * 8)), dt * 1.2); A.pH = Math.abs(gap) <= go1 ? to : A.pH + (gap < 0 ? -go1 : go1); if(A.pH === to) A.slow = 0; }
      if(A.run < 1) A.run = Math.min(1, A.run + dt / 1.7);
      if(G.one){
        var hid = hide('charges'), q = X.net(S.st.seqs[0], A.pH), v = hide('way') ? 0 : clamp(q * 0.045, -0.2, 0.2); G.m.gs.forEach(function(g){ // each group swaps H+ with the water; how long it holds it is its share
          var h = A.hold[g.id], f = X.share(g, A.pH), k = busy ? 9 : 1.5, want = h.on; if(f > 0.985) want = true; else if(f < 0.015) want = false; else if(rnd() < dt * k * (h.on ? 1 - f : f)) want = !h.on;
          if(want !== h.on){ h.on = want; if(!hid && A.fly.length < 12) A.fly.push({ id: g.id, d: want ? -1 : 1, u: 0, z: rnd() - 0.5 }); else h.a = want ? 1 : 0; } h.a = clamp(h.a + (h.on ? dt * 2.6 : -dt * 7), 0, 1); });
        A.fly.forEach(function(o){ o.u += dt / 0.55; }); A.fly = A.fly.filter(function(o){ return o.u < 1; }); A.swarm.forEach(function(o){ o.x += v * dt; if(o.x > 1) o.x -= 1; if(o.x < 0) o.x += 1; });
      }
      if(A.sa > 0){ A.sa -= dt / 0.3; if(A.sa <= 0) A.snap = null; }
      paint(); if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo !== false){ c.lineWidth = o.hw || 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function wid(c, t, s){ c.font = '900 ' + s + 'px ' + font; return c.measureText(t).width; }
    function pill(c, x, y, w, h, fill, edge){ rr(c, x - w / 2, y - h / 2, w, h, h / 2.6); c.fillStyle = fill; c.fill(); c.lineWidth = 1.6; c.strokeStyle = edge; c.stroke(); }
    function tone(q){ var w = X.way(q); return w === 'stay' ? [P.zero, P.zeroF] : q > 0 ? [P.pos, P.posF] : [P.neg, P.negF]; }
    function near0(q){ return Math.abs(q) < 0.005; }
    function hball(c, x, y, r, a){ c.globalAlpha = a; ball(c, x, y, r, HB); c.globalAlpha = a * (r > 5 ? 1 : 0); c.font = '900 ' + Math.max(7, r * 1.25) + 'px ' + font; c.fillStyle = '#3B2E05'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', x, y + r * 0.08); c.globalAlpha = 1; }
    function paint(){
      if(!G || A.pH == null) return; if(!bg) bg = drawBg(); var c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(G.one){ tank(c); lens(c); } else gel(c); graph(c);
      if(A.snap && A.sa > 0){ c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ease(A.sa); c.drawImage(A.snap, 0, 0, cv.width, cv.height); c.globalAlpha = 1; }
    }
    function tank(c){ // copies of the same peptide, drifting to the electrode that pulls them
      var q = X.net(S.st.seqs[0], A.pH), hid = hide('way'), T1 = hid ? [P.mut, P.panel] : tone(q), x0 = plateX(0) + (G.nar ? 15 : 24), x1 = plateX(1) - (G.nar ? 15 : 24), y = G.tt + (G.nar ? 11 : 20), h = G.th - (G.nar ? 20 : 36), mx = G.lx + G.lw / 2, my = G.tt + G.th / 2 + 2, wob = K.reduced() ? 0 : 1, L = G.nar ? 10 : 17, r0 = G.nar ? 17 : 26;
      function bead(x, y, a, ph){ c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = G.nar ? 2.6 : 4; c.strokeStyle = T1[0]; c.beginPath(); for(var i = 0; i <= 8; i++){ var t = i / 8, X1 = x + (t - 0.5) * L, Y1 = y + Math.sin(t * 9 + ph + now0 * 1.6 * wob) * (G.nar ? 1.8 : 3); if(i) c.lineTo(X1, Y1); else c.moveTo(X1, Y1); } c.stroke(); c.globalAlpha = 1; }
      A.swarm.forEach(function(o){ var x = mix(x0, x1, o.x) + wob * Math.sin(now0 * 0.9 + o.p) * 2, yy = y + h * o.y + wob * Math.cos(now0 * 1.1 + o.p * 2) * 2; if(Math.abs(x - mx) < r0 && Math.abs(yy - my) < r0) return; bead(x, yy, clamp(Math.min(o.x, 1 - o.x) * 16, 0, 1), o.p); }); bead(mx, my, 1, 0.4);
      // which way, and how hard: the length of the arrow is the net charge
      var by = G.tb + G.bench / 2 - (G.stk ? 1 : 3), fs = G.nar ? 13 : 16, t = hid ? '' : X.way(q) === 'stay' ? (near0(q) ? 'net 0' : 'almost 0') + ': it stays put' : q > 0 ? 'to the − electrode' : 'to the + electrode'; if(!t) return; var w = wid(c, t, fs), ar = clamp(Math.abs(q) * (G.nar ? 18 : 30), 0, G.lw / 2 - w / 2 - 24), d = q > 0 ? -1 : 1; pill(c, mx, by, w + 22, fs * 1.65, T1[1], T1[0]); txt(c, mx, by + 0.5, t, { s: fs, w: 900, halo: false, fg: T1[0] }); if(X.way(q) === 'stay') return;
      var ax = mx + d * (w / 2 + 14), bx = ax + d * (ar + 10); [[P.halo, 9], [T1[0], G.nar ? 4 : 5]].forEach(function(z){ c.strokeStyle = z[0]; c.lineWidth = z[1]; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(ax, by); c.lineTo(bx, by); c.moveTo(bx - d * 8, by - 7); c.lineTo(bx, by); c.lineTo(bx - d * 8, by + 7); c.stroke(); });
    }
    function lens(c){
      var st = S.st, nar = G.nar, m = G.m, u = G.u, seq = st.seqs[0], hidC = hide('charges'), still = K.reduced(), some = false, fy = {}, ty = G.ly + (nar ? 15 : 22);
      if(hide('mol')){ txt(c, G.lx + G.lw / 2, G.ly + G.lh / 2, '?', { s: nar ? 60 : 110, w: 900, halo: false, fg: P.pS }); }
      else {
        A.fly.forEach(function(f){ fy[f.id] = 1; });
        m.gs.forEach(function(g){
          var q = m.site[g.id], f = X.share(g, A.pH), h = A.hold[g.id], x = px(q.x), y = py(q.y), on = still ? f : h.a, ch = g.kind === 'acid' ? 1 - on : on; if(hidC) return; if(f > 0.03 && f < 0.97) some = true;
          if(ch > 0.02){ var gr = c.createRadialGradient(x, y, u * 0.2, x, y, u * 0.95); gr.addColorStop(0, g.kind === 'acid' ? 'rgba(214,72,38,.75)' : 'rgba(38,120,200,.75)'); gr.addColorStop(1, g.kind === 'acid' ? 'rgba(214,72,38,0)' : 'rgba(38,120,200,0)'); c.globalAlpha = ch; c.beginPath(); c.arc(x, y, u * 0.95, 0, 7); c.fillStyle = gr; c.fill(); c.globalAlpha = 1; ball(c, x, y, u * (g.aa === 'C' ? 0.32 : 0.28), ATOM[g.kind === 'base' ? 'N' : g.aa === 'C' ? 'S' : 'O']); }
          if(on > 0.02 && !(fy[g.id] && h.on && !still)){ var hx = px(q.hx), hy = py(q.hy); c.strokeStyle = P.bond; c.globalAlpha = on; c.lineWidth = Math.max(1.4, u * 0.12); c.beginPath(); c.moveTo(x + (hx - x) * 0.4, y + (hy - y) * 0.4); c.lineTo(hx, hy); c.stroke(); hball(c, hx, hy, Math.max(nar ? 5.2 : 7, u * 0.33), on); }
        });
        A.fly.forEach(function(f){ var q = m.site[f.id]; if(!q) return; var t = f.d > 0 ? ease(f.u) : 1 - ease(f.u), side = q.hx >= q.x ? 1 : -1, x = px(q.hx) + t * u * (1.5 * side + f.z), y = py(q.hy) + t * u * (0.5 * q.d + f.z * 0.8); hball(c, x, y, Math.max(nar ? 5.2 : 7, u * 0.33), 1 - 0.85 * t); });
        if(!hide('pka')) m.gs.forEach(function(g){ badge(c, g, m.site[g.id], hidC); });
      }
      var s1 = nar ? 13 : 17, left = hide('name') ? 'Unknown peptide' : seq.length === 1 ? 'Free ' + X.AA[seq].name : seq, q1 = X.net(seq, A.pH), tn = tone(q1); txt(c, G.lx + (nar ? 13 : 22), ty, left, { al: 'left', s: s1, w: 900, halo: false, fg: P.pT });
      if(!(hidC && S.q.p.type !== 'match')){ var t2 = X.qf(q1), s2 = nar ? 16 : 23, w2 = wid(c, t2, s2), xr = G.lx + G.lw - (nar ? 12 : 20); pill(c, xr - w2 / 2 - 8, ty + 1, w2 + 18, s2 * 1.35, tn[1], tn[0]); txt(c, xr - 8, ty + 2, t2, { al: 'right', s: s2, w: 900, halo: false, fg: tn[0] }); txt(c, xr - w2 - 25, ty + 1, 'net charge', { al: 'right', s: s1, w: 900, halo: false, fg: P.pT }); }
      if(some) txt(c, G.lx + G.lw / 2, G.ly + G.lh - (nar ? 11 : 16), nar ? 'H⁺ hop on and off. The numbers are averages.' : 'H⁺ hop on and off all the time. The numbers are averages.', { s: nar ? 11.5 : 14, w: 800, fg: P.mut });
    }
    function badge(c, g, q, pkOnly){
      var nar = G.nar, sm = G.sm && !nar, v = X.charge(g, A.pH), col = pkOnly || near0(v) ? [P.pS, P.panel] : v > 0 ? [P.pos, P.posF] : [P.neg, P.negF], end = !g.aa, h = G.bh, sd = q.end && G.side, x = px(q.bx), y = sd ? py(q.y) : py(q.by) + q.d * h / 2, a, b, s = nar ? 12 : 15, w; if(nar){ a = pkOnly ? 'pKa ' + X.ph(g.pk) : X.qf(v); s = pkOnly ? 11 : 12.5; w = wid(c, a, s) + 10; } else if(sm){ a = (g.aa || g.short) + (pkOnly ? ' ' + X.ph(g.pk) : ' ' + X.qf(v)); s = 13.5; w = wid(c, a, s) + 12; } else { a = pkOnly ? g.short : g.short + ' '; b = 'pKa ' + X.ph(g.pk); w = Math.max(wid(c, a, end ? 13 : s) + (pkOnly ? 0 : wid(c, X.qf(v), 16)), wid(c, b, 12)) + 14; }
      if(sd) x = px(q.x) + q.end * (1.35 * G.u + w / 2); x = clamp(x, G.lx + w / 2 + (nar ? 4 : 8), G.lx + G.lw - w / 2 - (nar ? 4 : 8)); rr(c, x - w / 2, y - h / 2, w, h, nar ? 7 : 10); c.fillStyle = col[1]; c.fill(); c.lineWidth = nar ? 1.5 : 2; c.strokeStyle = col[0]; c.stroke();
      if(nar || sm){ txt(c, x, y + 0.5, a, { s: s, w: 900, halo: false, fg: pkOnly || near0(v) ? P.pT : col[0] }); return; }
      if(pkOnly) txt(c, x, y - 8, a, { s: end ? 13 : 15, w: 900, halo: false, fg: P.pT }); else { var t = X.qf(v), w1 = wid(c, a, end ? 13 : s), w2 = wid(c, t, 16), l = x - (w1 + w2) / 2; txt(c, l, y - 8, a, { al: 'left', s: end ? 13 : s, w: 900, halo: false, fg: P.pT }); txt(c, l + w1, y - 8, t, { al: 'left', s: 16, w: 900, halo: false, fg: near0(v) ? P.pT : col[0] }); } txt(c, x, y + 9, b, { s: 12, w: 800, halo: false, fg: P.mut });
    }
    function gel(c){
      var o = G.gel, nar = G.nar, seqs = S.st.seqs, hid = hide('way'), run1 = hid ? 0 : ease(A.run), fs = nar ? 12.5 : 16; if(!o) return;
      o.lanes.forEach(function(L, i){
        var cy = o.gy + o.lh * (i + 0.5), h = Math.min(o.lh * 0.56, 56), solo = L.length === 1; L.forEach(function(j){
          var q = X.net(seqs[j], A.pH), x = o.mid + clamp(-q, -99, 99) * o.k * run1, w = (nar ? 9 : 15) * (1 + 0.35 * run1 * Math.min(1, Math.abs(q))), col = P.pep[j]; c.save(); c.fillStyle = col; [[1.25, 0.16], [0.95, 0.24], [0.7, 0.4], [0.42, 0.75]].forEach(function(z){ c.globalAlpha = z[1]; rr(c, x - w * z[0], cy - h / 2 - 2 + 3 * (1 - z[0]), 2 * w * z[0], h + 4 - 6 * (1 - z[0]), 5); c.fill(); }); c.restore(); if(!solo) return;
          var stay = X.way(q) === 'stay', left = !hid && !stay && q > 0, sgn = left ? 1 : -1, tx = o.mid + sgn * (nar ? 14 : 24), wn = txt(c, tx, cy, seqs[j], { al: left ? 'left' : 'right', s: fs, w: 900, fg: col }); if(!hid) txt(c, tx + sgn * (wn + (nar ? 7 : 12)), cy, X.qf(q), { al: left ? 'left' : 'right', s: fs, w: 900, fg: tone(q)[0] });
        }); if(!solo) txt(c, o.gx + (nar ? 5 : 12), cy - o.lh / 2 + (nar ? 9 : 14), 'Mixture', { al: 'left', s: nar ? 11.5 : 14, w: 900, fg: P.mut });
      });
      var t = hid ? '' : nar ? 'farther = more charge' : 'Same time for all: farther means more charge'; if(t) txt(c, G.lx + G.lw / 2, G.tb + G.bench / 2, t, { s: nar ? 12 : 15, w: 900 });
    }

    /* ---- the graph */
    function curveOf(q){ if(!CV[q]){ CV[q] = []; for(var i = 0; i <= 280; i++) CV[q].push([i / 20, X.net(q, i / 20)]); } return CV[q]; }
    function line(c, pts){ c.beginPath(); pts.forEach(function(p, i){ if(i) c.lineTo(xOf(p[0]), yOf(p[1])); else c.moveTo(xOf(p[0]), yOf(p[1])); }); }
    function colOf(i){ return S.st.kind === 'one' ? P.ph : P.pep[i]; }
    function graphBase(c){
      var nar = G.nar, st = S.st, r = G.rg = range(), i, fs = nar ? 11.5 : 14; c.save(); c.shadowColor = 'rgba(8,24,40,.28)'; c.shadowBlur = 12; c.shadowOffsetY = 3; rr(c, G.gx, G.gy, G.gw, G.gh, nar ? 13 : 18); c.fillStyle = P.panel; c.fill(); c.restore(); rr(c, G.gx, G.gy, G.gw, G.gh, nar ? 13 : 18); c.lineWidth = 2; c.strokeStyle = P.pS; c.stroke();
      if(!hide('curve') && G.one){ c.globalAlpha = 0.45; c.fillStyle = P.posF; c.fillRect(G.x0, G.y0, G.x1 - G.x0, yOf(0) - G.y0); c.fillStyle = P.negF; c.fillRect(G.x0, yOf(0), G.x1 - G.x0, G.y1 - yOf(0)); c.globalAlpha = 1; }
      var two = yOf(0) - yOf(1) < fs * 1.05; c.lineWidth = 1; for(i = Math.ceil(r[0]); i <= r[1]; i++){ if(two && i % 2) continue; c.strokeStyle = P.grid; c.beginPath(); c.moveTo(G.x0, yOf(i)); c.lineTo(G.x1, yOf(i)); c.stroke(); txt(c, G.x0 - (nar ? 5 : 9), yOf(i), X.qf(i), { al: 'right', s: fs, w: 800, halo: false, fg: i > 0 ? P.pos : i < 0 ? P.neg : P.pT }); }
      for(i = 0; i <= 14; i += 2){ var x = xOf(i); c.strokeStyle = P.grid; c.beginPath(); c.moveTo(x, G.y0); c.lineTo(x, G.y1); c.stroke(); c.strokeStyle = P.ax; c.beginPath(); c.moveTo(x, G.y1); c.lineTo(x, G.y1 + 5); c.stroke(); txt(c, x, G.y1 + (nar ? 13 : 17), String(i), { s: fs, w: 700, halo: false, fg: P.pT }); }
      c.strokeStyle = P.ax; c.lineWidth = 2; c.beginPath(); c.moveTo(G.x0, G.y0); c.lineTo(G.x0, G.y1); c.lineTo(G.x1, G.y1); c.stroke(); c.lineWidth = 1.8; c.beginPath(); c.moveTo(G.x0, yOf(0)); c.lineTo(G.x1, yOf(0)); c.stroke();
      txt(c, G.gx + (nar ? 9 : 14), G.gy + (nar ? 13 : 20), 'Net charge', { al: 'left', s: nar ? 12.5 : 16, w: 900, halo: false, fg: P.pT }); var ce = G.stk && S.q && window.innerWidth >= 1000 ? 30 : 0;
      txt(c, G.x0, G.capY, '← lower pH, H⁺ on', { al: 'left', s: nar ? 12 : 15, w: 900, halo: false, fg: P.ph }); txt(c, G.x1 - ce, G.capY, 'higher pH, H⁺ off →', { al: 'right', s: nar ? 12 : 15, w: 900, halo: false, fg: P.ph });
      if(hide('curve')){ txt(c, (G.x0 + G.x1) / 2, mix(G.y0, G.y1, 0.27), '?', { s: nar ? 40 : 64, w: 900, halo: false, fg: P.pS }); return; }
      c.save(); c.beginPath(); c.rect(G.x0 - 1, G.y0 - 2, G.x1 - G.x0 + 3, G.y1 - G.y0 + 4); c.clip(); c.lineJoin = 'round'; st.seqs.forEach(function(q, i){ line(c, curveOf(q)); c.lineWidth = nar ? 4.5 : 6.5; c.strokeStyle = P.panel; c.stroke(); line(c, curveOf(q)); c.lineWidth = nar ? 3 : 4; c.strokeStyle = colOf(i); c.stroke(); }); c.restore();
      if(!G.one && !hide('marks')) mixNames(c);
    }
    function mixNames(c){ // names in a row at the top right, in the curves' colors
      var nar = G.nar, s = nar ? 12 : 15, x = G.x1, y = G.gy + (nar ? 13 : 20), L = S.st.seqs.slice(); if(L.length > 3 || L.join('  ').length > (nar ? 24 : 34)){ L.forEach(function(q, i){ txt(c, G.x1 - 4, G.y0 + (nar ? 9 : 13) + i * (nar ? 14 : 19), q, { al: 'right', s: s, w: 900, fg: colOf(i), hw: 6 }); }); return; }
      for(var i = L.length - 1; i >= 0; i--) x -= txt(c, x, y, L[i], { al: 'right', s: s, w: 900, halo: false, fg: colOf(i) }) + (nar ? 8 : 14);
    }
    /* the flags: one for each group at its own pKa, low ones along the foot and high ones along the top, where the curve is not */
    function flags(){
      var gs = G.m.gs.slice().sort(function(a, b){ return a.pk - b.pk; }), many = {}, nar = G.nar, h = nar ? 16 : 22, s = nar ? 11.5 : 14, rows = { 0: [], 1: [] }, st1 = S.st.seqs[0].length === 1; gs = gs.filter(function(g){ if(!g.aa) return true; many[g.aa] = (many[g.aa] || 0) + 1; return many[g.aa] === 1; }); /* one flag for all of a kind: they flip together */ return gs.map(function(g){ var t = g.aa && many[g.aa] > 1 ? g.aa + ' ×' + many[g.aa] : g.aa || (st1 ? g.short : g.id === 'nt' ? (nar ? 'N end' : 'N-term') : (nar ? 'C end' : 'C-term')), w = wid(cx, t, s) + (nar ? 9 : 14), x = xOf(g.pk), up = g.pk >= 7 ? 1 : 0, r = 0, L = rows[up], l = clamp(x - w / 2, G.x0 + 2, G.x1 - w); while(L[r] != null && l < L[r] + 3) r++; L[r] = l + w; return { g: g, t: t, w: w, h: h, s: s, x: x, cx: l + w / 2, y: up ? G.y0 + h / 2 + 3 + r * (h + 3) : G.y1 - h / 2 - 4 - r * (h + 3) }; });
    }
    function graph(c){
      var st = S.st, nar = G.nar, key = JSON.stringify([st.seqs, S.q ? [S.q.done, S.q.p.type] : 0, dark()]);
      if(!over || key !== overKey){ over = document.createElement('canvas'); var pad = 14; over.x = G.gx - pad; over.y = G.gy - pad; over.w = G.gw + 2 * pad; over.h = G.gh + 2 * pad; over.width = Math.ceil(over.w * dpr); over.height = Math.ceil(over.h * dpr); var oc = over.getContext('2d'); oc.scale(dpr, dpr); oc.translate(-over.x, -over.y); graphBase(oc); overKey = key; if(G.one) G.fl = flags(); } c.drawImage(over, over.x, over.y, over.width / dpr, over.height / dpr);
      var hc = hide('curve'), x = xOf(A.pH);
      if(!hide('ph')){ c.setLineDash([3, 5]); c.lineWidth = 2; c.strokeStyle = P.ph; c.beginPath(); c.moveTo(x, G.y0); c.lineTo(x, G.y1); c.stroke(); c.setLineDash([]); }
      if(G.one && !hc && !hide('marks')) G.fl.forEach(function(f){ var v = X.charge(f.g, A.pH), on = X.share(f.g, A.pH), col = near0(v) ? [P.pS, P.panel] : v > 0 ? [P.pos, P.posF] : [P.neg, P.negF], y = yOf(X.net(st.seqs[0], f.g.pk)), up = f.y < y ? 1 : -1; c.setLineDash([2, 4]); c.lineWidth = 1.4; c.strokeStyle = P.pS; c.beginPath(); c.moveTo(f.x, f.y + up * f.h / 2); c.lineTo(f.x, y); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(f.x, y, nar ? 2.6 : 3.6, 0, 7); c.fillStyle = P.pT; c.fill(); if(on > 0.03 && on < 0.97) f.live = 1; else f.live = 0; });
      if(G.one && !hc && !hide('marks')) G.fl.forEach(function(f){ var v = X.charge(f.g, A.pH), col = near0(v) ? [P.pS, P.panel] : v > 0 ? [P.pos, P.posF] : [P.neg, P.negF]; pill(c, f.cx, f.y, f.w, f.h, col[1], col[0]); if(f.live){ c.lineWidth = 3; c.strokeStyle = '#E0AE1C'; rr(c, f.cx - f.w / 2 - 2, f.y - f.h / 2 - 2, f.w + 4, f.h + 4, f.h / 2.4); c.stroke(); } txt(c, f.cx, f.y + 0.5, f.t, { s: f.s, w: 900, halo: false, fg: near0(v) ? P.pT : col[0] }); });
      if(!hc && !hide('marks') && st.seqs.length < 4) st.seqs.forEach(function(q, i){ var o = X.pI(q), X1 = xOf(o.exact), Y1 = yOf(0); if(G.one){ var e = nar ? 5 : 8, xa = xOf(o.a), xb = xOf(o.b); c.lineCap = 'round'; c.lineWidth = nar ? 3 : 4; c.strokeStyle = P.zero; c.beginPath(); c.moveTo(xa, Y1); c.lineTo(xb, Y1); c.moveTo(xa, Y1 - e); c.lineTo(xa, Y1 + e); c.moveTo(xb, Y1 - e); c.lineTo(xb, Y1 + e); c.stroke(); } c.beginPath(); c.arc(X1, Y1, nar ? 5 : 7, 0, 7); c.fillStyle = P.panel; c.fill(); c.lineWidth = 3; c.strokeStyle = G.one ? P.zero : colOf(i); c.stroke(); });
      if(hide('ph')) return;
      if(!hc) st.seqs.forEach(function(q, i){ var y = yOf(X.net(q, A.pH)); c.beginPath(); c.arc(x, y, G.one ? (nar ? 7 : 10) : nar ? 5.5 : 7.5, 0, 7); c.fillStyle = colOf(i); c.fill(); c.lineWidth = nar ? 2.5 : 3.5; c.strokeStyle = P.panel; c.stroke(); });
      var t = 'pH ' + X.ph(A.pH), s = nar ? 13 : 16, w = wid(c, t, s) + 16, px1 = clamp(x, G.x0 + w / 2 - 6, G.x1 - w / 2 + 6), yy = G.y0 - (nar ? 10 : 15); rr(c, px1 - w / 2, yy - s * 0.85, w, s * 1.7, s * 0.85); c.fillStyle = '#6A3FA0'; c.fill(); c.lineWidth = 2; c.strokeStyle = P.panel; c.stroke(); txt(c, px1, yy + 0.5, t, { s: s, w: 900, halo: false, fg: '#fff' });
      if(G.one && !hc && !hide('marks')){ var o = X.pI(st.seqs[0]), X2 = xOf(o.exact), tx = 'pI ' + (nar ? o.text.replace('about', '≈') : o.text), lf = X2 - wid(c, tx, nar ? 13 : 16) - 10 > G.x0 + 4; txt(c, X2 + (lf ? -8 : 9), yOf(0) + (lf ? 1 : -1) * (nar ? 14 : 19), tx, { al: lf ? 'right' : 'left', s: nar ? 13 : 16, w: 900, fg: P.zero, hw: 5 }); } // left of the pI the curve is above zero, so below it is free
    }

    /* ---- words */
    function words(){
      var st = S.st, q = S.q, pH = st.pH, ch = pH == null ? [] : st.kind === 'one' ? X.chain(st.seqs[0], pH) : X.chainMix(st.seqs, pH); if(!q) cause.set(ch);
      cv.setAttribute('aria-label', (st.kind === 'one' ? 'A close look at ' + (hide('name') ? 'an unknown peptide' : 'the peptide ' + st.seqs[0]) + ' in a tank between a minus and a plus electrode, and a graph of net charge against pH.' : 'A gel between a minus and a plus electrode with the peptides ' + st.seqs.join(', ') + ', and a graph of net charge against pH.') + (pH == null || hide('ph') ? '' : ' pH ' + X.ph(pH) + '.') + (hide('curve') ? ' The charges are hidden.' : st.kind === 'one' ? ' Net charge ' + X.qf(X.net(st.seqs[0], pH)) + '.' + (hide('charges') ? '' : ' ' + X.groups(st.seqs[0]).map(function(g){ return g.name + ' ' + X.qf(X.charge(g, pH)); }).join(', ') + '.') : ' ' + st.seqs.map(function(s1){ return s1 + ' ' + X.qf(X.net(s1, pH)); }).join(', ') + '.')); if(!q) say(cause.text()); else if(q.show) say(st.seqs.map(function(z){ return z + ' ' + X.qf(X.net(z, pH)); }).join(', ') + '.'); else if(q.p.type === 'match' && !q.done) say('pH ' + X.ph(pH) + ', net charge ' + X.qf(X.net(st.seqs[0], pH)) + '.');
      refLater();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function knobEl(d){ return d && d.el.querySelector('.tk2-knob'); }
    function atK(){ if(!G) return [0, 0]; var x = xOf(S.st.pH == null ? 7 : S.st.pH), k = layer.scale ? layer.scale() || 1 : 1, low = G.stk && window.scrollY < 8 && scene.getBoundingClientRect().top + G.kY * k > window.innerHeight - 8; return [x, low ? G.y0 - 22 : G.kY - 16]; } // below the first screen the cue points at the pH label, which drags too
    var cue = K.cue(layer, { key: 'bch-pc-push', text: 'Drag to change the pH', side: 'above', at: atK });
    var cue2 = K.cue(layer, { key: 'bch-pc-mix', text: 'Drag the pH to pull them apart', side: 'above', at: atK });
    var tour = K.tour({ key: 'bch-pc', label: 'Show me how', steps: [
      { id: 'push', text: 'Drag the pH up. The H⁺ come off one group at a time, and the net charge falls from plus to minus.', target: function(){ return knobEl(kx); } },
      { id: 'pick', text: 'Try another peptide, or build your own. Other letters, other pI.', target: function(){ return chips.querySelector('[data-b="EAKHGR"]') || chips; } },
      { id: 'mix', text: 'Run three peptides together. Find a pH where they all go different ways.', target: function(){ return S.st.kind === 'mix' ? knobEl(kx) : tabs.el.querySelector('[data-v="mix"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ build = false; EX.one = { kind: 'one', seqs: ['DAKC'], pH: 7 }; if(tab !== 'one'){ tabs.value('one'); setTab('one'); cue.hide(false); } else show(EX.one); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); show(EX[v]); if(v === 'mix') runGel(); head.purpose(WHY[v]); (v === 'mix' ? cue2 : cue).show(); if(tour.active()) tour.place(); T.event('biochemistry-tool-mode', { tool: SLUG, mode: v }); }
    function show(st){ // another peptide: the old picture fades out over the new one
      if(G && A.pH != null && !K.reduced()){ var v = document.createElement('canvas'); v.width = cv.width; v.height = cv.height; v.getContext('2d').drawImage(cv, 0, 0); A.snap = v; A.sa = 1; }
      S.st = st; A.slow = 0; A.run = 1; G = null; if(!S.q) drawChips(); layout(true); syncKnobs(); words(); run();
    }
    var ref = el('div', 'pc-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, q = S.q, o = '', K1 = 'p<i>K</i><sub>a</sub>', H = 'H<sup>+</sup>';
      if(!q){
        o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>'; if(st.kind === 'one'){ var seq = st.seqs[0], p = X.pI(seq); o += '<h3 class="ls-title-l">' + (seq.length === 1 ? 'Free ' + X.AA[seq].name : seq) + ' at pH ' + X.ph(st.pH) + '</h3>' + T.dataTable(['Group', K1, 'Holds ' + H, 'Charge'], X.groups(seq).map(function(g){ return [g.aa ? g.aa + ', ' + X.AA[g.aa].name : g.name, X.ph(g.pk), M.fixed(100 * X.share(g, st.pH), 0) + '%', X.qf(X.charge(g, st.pH))]; }).concat([['Net', '', '', X.qf(X.net(seq, st.pH))]]), 'Average over many molecules') + '<p>By hand: with every ' + H + ' on the charge is ' + X.qf(X.steps(seq)[0].from) + '. The zero form lies between ' + X.ph(p.a) + ' and ' + X.ph(p.b) + ', so pI = ' + X.trim(p.avg) + '.' + (Math.abs(p.avg - p.exact) > 0.05 ? ' The curve crosses zero at ' + M.fixed(p.exact, 1) + ', because other groups are close by.' : '') + '</p>'; }
        else o += '<h3 class="ls-title-l">On the gel at pH ' + X.ph(st.pH) + '</h3>' + T.dataTable(['Peptide', 'pI', 'Net charge', 'Goes to'], st.seqs.map(function(x){ var n = X.net(x, st.pH); return [x, X.pI(x).text, X.qf(n), { minus: '− electrode', plus: '+ electrode', stay: 'stays put' }[X.way(n)]]; }), 'Net charge by peptide');
      }
      ref.innerHTML = o + '<h3 class="ls-title-l">The ' + K1 + ' values</h3>' + T.dataTable(['Group', K1, 'With ' + H, 'Without'], [['C-terminus', '3.3', '0', '−1'], ['D', '3.7', '0', '−1'], ['E', '4.2', '0', '−1'], ['H', '6.0', '+1', '0'], ['N-terminus', '8.0', '+1', '0'], ['C', '8.2', '0', '−1'], ['Y', '10.1', '0', '−1'], ['K', '10.5', '+1', '0'], ['R', '12.5', '+1', '0']], 'In a chain') + '<p>A free amino acid has 2.2 for its carboxyl group and 9.5 for its amino group. Build a peptide of one letter to see it.</p>' +
        '<h3 class="ls-title-l">The charge at a pH</h3><p>The share of a group that holds its ' + H + ' is 1 / (1 + 10<sup>pH − ' + K1 + '</sup>). More than 2 units from the ' + K1 + ', call it all on or all off.</p><h3 class="ls-title-l">The pI by hand</h3><p>Start with every ' + H + ' on. Take them off, lowest ' + K1 + ' first, until the charge is 0. Average the ' + K1 + ' before that form and the one after it.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Yellow balls are the ' + H + ' that can leave. Gray, red, blue and yellow-green balls in the chain are carbon, oxygen, nitrogen and sulfur. Its other hydrogens are not drawn. A blue glow is a plus charge, a red glow a minus charge.</p><p>On the graph each flag marks a group at its ' + K1 + '; ×2 means two of that kind. A yellow ring means that group is changing now. The green bar on the zero line runs between the two ' + K1 + ' values around the zero form. The pI is in its middle, or close to it.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The ' + K1 + ' values are the ones in this course. In a real peptide, neighbors shift them by a few tenths, and more in a folded protein. Real ' + H + ' hop far faster than drawn.</p><p>The speed in the field is shown by net charge alone. On a real gel, size and shape matter too, which is why each mixture has peptides of one length. The slow flow of the buffer itself is left out.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'pc-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function stateOf(p){ var gelQ = p.type === 'sep' || p.ask === 'far'; return { kind: gelQ ? 'mix' : 'one', id: 'quiz', seqs: p.was ? [p.was] : p.seqs, pH: p.pH }; }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = stateOf(p);
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'pc-form'), msg = el('div', 'pc-msg'), sol = el('ol', 'pc-sol'), act = el('div', 'pc-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ if(q.done) return; msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.label){ num = el('label', 'pc-num', '<span class="pc-lab">' + p.label + '</span><span class="pc-in"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"' + (p.sign ? '' : ' inputmode="decimal"') + '></span>'); inp = num.querySelector('input'); form.appendChild(num);
        if(p.sign){ var sg = el('button', 'pc-sg', '+ / −'); sg.type = 'button'; sg.setAttribute('aria-label', 'Change the sign'); sg.addEventListener('click', function(){ var v = inp.value.trim(); inp.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, '') : '−' + v.replace(/^\+/, ''); clear(); inp.focus(); }); num.querySelector('.pc-in').appendChild(sg); } }
      if(p.options){ var fs = el('fieldset', 'pc-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'pc-op', '<input type="radio" name="pc-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri pc-check', p.type === 'sep' ? 'Check: run the gel' : 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place(); q.touched = function(){ msg.innerHTML = ''; if(q.show){ q.show = false; A.run = 1; } }; // the next try starts at the wells
      function answer(){ if(p.type === 'sep') return S.st.pH; if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
        if(p.type === 'sep'){ q.show = true; runGel(); words(); seeTop(); } // see what this pH does
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        var kt = p.key == null ? '' : p.sign ? X.qf(p.key) : p.type === 'groups' ? String(p.key) : p.type === 'sep' ? '' : X.trim(p.key); if(inp){ if(shown) inp.value = kt; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); var sb = num.querySelector('.pc-sg'); if(sb) sb.hidden = true; }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++;
        if(p.type === 'sep' && shown) S.st.pH = p.key; var ans = p.type === 'sep' ? 'At pH ' + X.ph(S.st.pH) + ' they part' : p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : kt;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        var one = S.st.kind === 'one', n = p.ask === 'far' ? 0 : 1; if(n) act.appendChild(btn('Open ' + (one ? (p.type === 'amino' ? 'this amino acid' : 'this peptide') : 'this pair') + ' in Explore', 'pc-quiet', function(){ var pH = S.st.pH == null ? 7 : S.st.pH; tab = one ? 'one' : 'mix'; build = false; EX[tab] = { kind: tab, id: 'random', seqs: S.st.seqs, pH: pH }; tabs.value(tab); go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'pc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('biochemistry-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        // now the picture plays the answer: the H+ come off up to the pI, the gel runs, or the charges appear
        var isPi = p.type === 'pi' || p.ask === 'pi', st = { kind: S.st.kind, id: 'quiz', seqs: p.seqs, pH: isPi ? Math.round(X.zero(p.seqs[0]) * 10) / 10 : S.st.pH == null ? 7 : S.st.pH }; q.st = st; show(st); if(st.kind === 'mix') runGel(); else if(isPi && !K.reduced()){ A.pH = 1; snapHold(); A.slow = Math.max(1.5, st.pH / 3); run(); }
        q.place(); layout(true); if(isPi && !K.reduced()){ A.pH = 1; snapHold(); A.slow = Math.max(1.5, st.pH / 3); } seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function snapHold(){ G.m.gs.forEach(function(g){ var on = X.share(g, A.pH) >= 0.5; A.hold[g.id] = { on: on, a: on ? 1 : 0 }; }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); (tab === 'mix' ? cue2 : cue).show(); }
      refHtml(); if(user) T.event('biochemistry-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'pc-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.one); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__pc = { S: S, A: A, G: function(){ return G; }, busy: function(){ return S.st.pH != null && Math.abs(A.pH - S.st.pH) > 1e-6 || A.sa > 0 || A.run < 1; }, q: function(){ return S.q; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
