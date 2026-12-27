/* MIC Lab (microbiology/tools/mic-lab.html): docs/tools-v2-mic-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a clear zone or a clear tube means growth stopped, and size alone does not rank drugs.
   Tab 1, a plate with four disks beside a report where every drug has its own cutoffs; the student changes how much drug the
   strain takes (its MIC). Tab 2, the same drug in a row of tubes; the student puts clear tubes on plates to see who is alive.

   One canvas draws the bench; the controls over it are real buttons and a real range. S.st is what is shown (Explore or a
   problem), A is what is drawn now and runs to it, and every number on the picture is read from A.
   Everything is made up: drugs, strains, cutoffs. Model: MbiMath.micLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.MbiTools, M = window.MbiMath, K = window.LevlKit2, X = M && M.micLab;
  if(!T || !X || !K) return;
  var esc = T.esc, SLUG = 'mic-lab', SEED_AT = [[-15.5, -15.5], [15.5, -15.5], [-15.5, 15.5], [15.5, 15.5]], DISH = 43;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function hex(h){ var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function blend(a, b, t){ a = hex(a); b = hex(b); return 'rgb(' + [0, 1, 2].map(function(i){ return Math.round(mix(a[i], b[i], t)); }).join() + ')'; }

  /* One color per idea: violet the drug, tan the bacteria, blue the MIC, red the MBC; green, amber, brown the three reports. */
  var DRUG = '#6B4FA3', MIC = '#1F5FA8', MBC = '#B3202E', REP = { S: ['#CFEBD5', '#1E6B3A'], I: ['#FBE3B0', '#80500A'], R: ['#E9D3C8', '#7A3320'] }, REPD = { S: ['#245A38', '#A6E3B9'], I: ['#6E5217', '#F6D58D'], R: ['#613526', '#F0B9A4'] };
  var C = {
    light: { b0: '#DCE7EC', b1: '#B9CBD4', lab: '#0B1B33', sub: '#3F5160', halo: 'rgba(255,255,255,.92)', panel: '#FFFFFF', line: '#C3CFD6', sel: '#EEF4FA', w0: '#C99A62', w1: '#A97840', mic: '#174F8F', mbc: '#A01825', pill: '#FFFFFF' },
    dark: { b0: '#22323C', b1: '#16232B', lab: '#F3F6F7', sub: '#C3CFD6', halo: 'rgba(12,20,26,.88)', panel: '#1B2932', line: '#4A5C68', sel: '#263B4B', w0: '#7B5C38', w1: '#5A4023', mic: '#A9CDF5', mbc: '#FFB0B4', pill: '#101A21' }
  }, P;
  function rr(c, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s) return;
    var EX = fresh(), tab = 'plate', S = { mode: 'explore', q: null, st: null }, G = null, dpr = 1, font = 'sans-serif', bg = null, CACHE = {};
    function fresh(){ var m = {}; X.DRUGS.forEach(function(d){ m[d.id] = d.mic; }); return { mic: m, sel: 0, pl: {}, last: null }; }
    function drugs(){ return X.DRUGS.map(function(d){ var o = {}; for(var k in d) o[k] = d[k]; o.mic = EX.mic[d.id]; return o; }); }
    /* what the picture shows: { kind: 'plate' | 'pair' | 'tubes', drugs, sel, tubes, pl, last } */
    function view(){
      var q = S.q; if(!q){ var L = drugs(), d = L[EX.sel]; return tab === 'plate' ? { kind: 'plate', drugs: L, sel: EX.sel } : { kind: 'tubes', drug: d, tubes: X.tubes(X.ROW, d.mic, d), start: X.N0, pl: EX.pl, last: EX.last }; }
      var p = q.p; if(p.tubes) return { kind: 'tubes', tubes: p.tubes, start: p.start, plates: p.plates, pl: p.plates ? p.tubes.reduce(function(o, t, i){ if(t.clear) o[i] = true; return o; }, {}) : {} };
      return { kind: p.pair ? 'pair' : 'plate', pair: p.pair, drugs: p.drugs, sel: p.ask ? 'ABCD'.indexOf(p.ask) : q.done && p.type === 'pick' ? 'ABCD'.indexOf(p.answer) : -1 };
    }

    /* ---- the stage */
    var stage = el('div', 'mc-stage'), WHY = { plate: 'A bigger clear zone is not always the better result', tubes: 'Clear means growth stopped. Are the cells dead?' };
    var head = K.head({ purpose: WHY.plate, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'Which test', big: true, value: 'plate', items: [{ value: 'plate', label: 'Disks on a plate', short: 'Disks' }, { value: 'tubes', label: 'Tubes, then plates', short: 'Tubes' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'mc-scene', '<svg class="mc-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="mc-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var below = el('div', 'mc-below'); below.hidden = true;
    var cause = K.cause({ label: 'Why the result is what it is' }), why = el('div', 'mc-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }
    function did(what){ T.event('microbiology-tool-set', { tool: SLUG, what: what }); }

    /* ---- controls on the picture */
    function mk(cls, html, label, fn){ var b = el('button', cls, html); b.type = 'button'; if(label){ b.setAttribute('aria-label', label); b.title = label; } b.addEventListener('click', fn); return b; }
    var bar = el('div', 'mc-bar'); layer.el.appendChild(bar);
    var bNight = mk('mc-b', K.icon('play') + '<span>Watch the night</span>', '', function(){ first(); night(); did('night'); });
    var chips = el('div', 'mc-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Which made-up drug is in the tubes');
    X.DRUGS.forEach(function(d, i){ chips.appendChild(mk('mc-chip', d.id, 'Drug ' + d.id, function(){ if(EX.sel === i) return; EX.sel = i; EX.pl = {}; EX.last = null; cue2.hide(false); change(); did('drug'); })); });
    var bAll = mk('mc-b', '<span>Plate all clear tubes</span><span class="mc-sh">Plate all</span>', '', function(){ var L = S.st.tubes, n = 0; first(); L.forEach(function(t, i){ if(t.clear && i && !EX.pl[i]){ EX.pl[i] = true; A.wait[i] = 0.12 * n++; } }); EX.last = L.length - 1; tour.did('tube'); change(); did('plate-all'); });
    var bR = mk('mc-b is-ic', K.icon('again'), 'Start again', function(){ if(tab === 'plate') EX = fresh(); else { EX.pl = {}; EX.last = null; } knob.value(X.STOPS.indexOf(EX.mic[id()])); change(); });
    [bNight, chips, bAll, bR].forEach(function(b){ bar.appendChild(b); });
    function id(){ return X.DRUGS[EX.sel].id; }
    var rows = X.DRUGS.map(function(d, i){ var b = mk('mc-row', '', '', function(){ pickRow(i); }); layer.el.appendChild(b); return b; });
    function pickRow(i){ if(S.q || EX.sel === i) return; EX.sel = i; EX.pl = {}; EX.last = null; knob.value(X.STOPS.indexOf(EX.mic[id()])); tour.did('row'); change(); did('drug'); }
    var cols = X.ROW.map(function(c, i){ var b = mk('mc-col', '', '', function(){ tapTube(i); }); layer.el.appendChild(b); return b; });
    var knob = K.drag(layer, { key: 'mbi-mc-mic', label: 'How much drug it takes to stop this strain (MIC), in milligrams per liter', min: 0, max: X.STOPS.length - 1, step: 1, value: X.STOPS.indexOf(EX.mic.A), track: [0, 0, 1, 0], chip: false,
      valuetext: function(v){ return X.num(X.STOPS[v]) + ' milligrams per liter for drug ' + id(); }, onInput: function(v){ EX.mic[id()] = X.STOPS[v]; EX.pl = {}; EX.last = null; first(); tour.did('mic'); change(); } });
    cv.style.pointerEvents = 'auto';
    cv.addEventListener('click', function(e){ if(S.q || tab !== 'plate' || !G) return; var r = cv.getBoundingClientRect(), k = r.width / G.W, x = ((e.clientX - r.left) / k - G.px) / G.mm, y = ((e.clientY - r.top) / k - G.py) / G.mm, b = -1, bd = 15; SEED_AT.forEach(function(p, i){ var d = Math.hypot(p[0] - x, p[1] - y); if(d < bd){ bd = d; b = i; } }); if(b >= 0) pickRow(b); });
    function tapTube(i){
      var q = S.q; if(q){ if(q.done || !q.pick) return; q.sel = i; q.pick(); words(); paint(); return; }
      if(!i && !S.st.tubes[0].c && EX.pl[0]) return; first(); if(!EX.pl[i]){ EX.pl[i] = true; A.wait[i] = 0; did('plate'); } EX.last = i; tour.did('tube'); change();
    }
    function first(){ cue.hide(true); cue2.hide(true); }
    function hideRep(){ return !!S.q && !S.q.done; }
    function sync(){
      var st = S.st, ex = !S.q, pl = st.kind === 'plate', tb = st.kind === 'tubes'; bar.hidden = !ex; bar.classList.toggle('is-col', pl); bNight.hidden = !pl; chips.hidden = bAll.hidden = !tb;
      knob.hide(!(ex && pl)); rows.forEach(function(b, i){ b.hidden = !(ex && pl); b.setAttribute('aria-pressed', String(i === EX.sel)); });
      chips.querySelectorAll('button').forEach(function(b, i){ b.setAttribute('aria-pressed', String(i === EX.sel)); });
      var tap = tb && (ex || S.q.pick && !S.q.done); cols.forEach(function(b, i){ b.hidden = !tap; });
      if(pl) st.drugs.forEach(function(d, i){ var z = X.mm(X.zone(d, d.mic)); rows[i].setAttribute('aria-label', 'Drug ' + d.id + ': zone ' + z + ' millimeters, ' + X.WORD[X.report(d, z)] + '. Needs ' + X.cuts(d).S + ' or more to be susceptible.'); });
      if(tb && tap) st.tubes.forEach(function(t, i){ var n = i ? X.num(t.c) + ' milligrams per liter' : 'No drug', on = S.q && S.q.sel === i, c = n + ', ' + (t.clear ? 'clear' : 'cloudy') + (st.pl[i] ? ', plate: ' + (t.clear ? X.colonies(t.col) + (t.col === 1 ? ' colony' : ' colonies') : 'covered') : ''); cols[i].setAttribute('aria-label', c + (S.q ? '' : st.pl[i] ? '' : '. Put a sample on a plate')); if(S.q) cols[i].setAttribute('aria-pressed', String(!!on)); else cols[i].removeAttribute('aria-pressed'); });
      place();
    }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; }
      var k = S.st.kind, q = !!S.q, w = scene.clientWidth || vw; scene.style.height = (k === 'tubes' ? (q ? (S.st.plates ? 400 : 270) : 452) : k === 'pair' ? (S.st.pair === 'drugs' ? Math.min(360, w * 0.86) : ph ? 230 : 340) : ph ? Math.round(Math.min(w - 40, 316)) + (q ? 20 + 4 * 62 + 30 : 140 + 4 * 62 + 78) : 550) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; S.st = view(); fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var g = { W: W, H: H, nar: W < 620 }, st = S.st, q = !!S.q, nar = g.nar;
      if(st.kind === 'plate'){
        var top = q ? 8 : nar ? 54 : 14, foot = q ? 8 : nar ? 86 : 92;
        if(nar){ g.R = (Math.min(W - 40, 316)) / 2; g.px = W / 2; g.py = top + g.R; g.kY = g.py + g.R + 38; g.kX = [30, W - 30]; g.rx = 6; g.rw = W - 12; g.ry = q ? g.py + g.R + 12 : g.kY + 42; }
        else { var lw = clamp(W * 0.46, 280, 620); g.R = Math.min((H - top - foot) / 2, lw / 2 - 16); g.px = lw / 2 + 4; g.py = q ? H / 2 : top + (H - top - foot) / 2; g.kY = H - 43; var kw = Math.min(lw / 2 - 22, 270); g.kX = [g.px - kw, g.px + kw]; g.rx = lw + 12; g.rw = W - lw - 26; g.ry = q ? 44 : 14; }
        g.mm = g.R / (DISH + 3.4); g.rT = nar ? 28 : 38; g.rF = q ? 8 : nar ? 48 : 52; g.rH = H - g.ry - (nar ? 6 : 14); g.rR = (g.rH - g.rT - g.rF) / 4;
        g.sx = g.rx + (nar ? 46 : 64); g.sw = g.rw - (nar ? 60 : 84);
      } else if(st.kind === 'tubes'){
        var pd = nar ? 3 : 22; g.cw = (W - 2 * pd) / 8; g.x0 = pd; var y = q ? (nar ? 30 : 54) : nar ? 84 : 96; g.tT = y + (nar ? 22 : 28); g.tw = clamp(g.cw * 0.56, 22, 58);
        var pr = q && !st.plates ? 0 : clamp(g.cw * 0.42, 17, 54), low = pr ? pr * 2 + (nar ? 64 : 78) : 12; g.pr = pr; g.tH = clamp(H - g.tT - low - (nar ? 34 : 42), 90, pr ? 300 : 430); g.lY = g.tT + g.tH + (nar ? 16 : 20); g.pY = g.lY + (nar ? 38 : 46) + pr; g.nY = g.pY + pr + (nar ? 13 : 17);
        var slack = H - (pr ? g.nY + 40 : g.lY + 26); if(slack > 0){ ['tT', 'lY', 'pY', 'nY'].forEach(function(k){ g[k] += slack / 2; }); }
      } else { var two = st.pair !== 'drugs'; g.two = two; g.in = two ? 19 : 31; g.R = Math.min(two ? W / 4 - 8 : W / 2 - 14, (H - (two ? 40 : 24)) / 2, 230); g.mm = g.R / (g.in + (two ? 2 : 2.6)); g.py = two ? H / 2 + 12 : H / 2; }
      G = g; bg = null; CACHE = {}; sync(); if(!A.on) snap(); paint();
    }
    function cX(i){ return G.x0 + G.cw * (i + 0.5); }
    function place(){
      if(!G) return; var st = S.st;
      if(st.kind === 'plate'){ knob.place([G.kX[0], G.kY, G.kX[1], G.kY]); rows.forEach(function(b, i){ box(b, G.rx + 3, G.ry + G.rT + G.rR * i, G.rw - 6, G.rR - 2); }); }
      if(st.kind === 'tubes') cols.forEach(function(b, i){ box(b, cX(i) - G.cw / 2 + 1, G.tT - 6, G.cw - 2, (G.pr ? G.nY + 8 : G.lY + 16) - G.tT + 6); });
      [cue, cue2].forEach(function(c){ if(c.active()) c.place(); });
    }
    function box(b, x, y, w, h){ b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.width = w + 'px'; b.style.height = h + 'px'; }

    /* ================================================================ what moves */
    var A = { on: false, z: [], t: X.NIGHT, cl: [], pl: [], wait: [], mi: 0, mb: 0, sel: 0 }, raf = 0, last = 0, now0 = 0, seen = true, busy = false;
    function goal(){
      var st = S.st; if(st.kind !== 'tubes') return { z: st.drugs.map(function(d){ return d.z != null ? d.z : X.zone(d, d.mic); }) };
      return { cl: st.tubes.map(function(t){ return t.clear ? 0 : 0.35 + 0.65 * (t.alive - 4e8) / 6e8; }), pl: st.tubes.map(function(t, i){ return st.pl[i] ? 1 : 0; }) };
    }
    function snap(){ var g = goal(); if(g.z) A.z = g.z.slice(); else { A.cl = g.cl.slice(); A.pl = g.pl.slice(); A.mi = X.firstClear(S.st.tubes); } A.t = X.NIGHT; A.on = true; A.wait = []; }
    function change(){ if(A.t < X.NIGHT) A.t = X.NIGHT; S.st = view(); sync(); words(); if(!A.on) snap(); paint(); run(); }
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function to(v, g, d){ return Math.abs(g - v) <= d ? g : v + (g > v ? d : -d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, g = goal(), calm = K.reduced(), more = false, i; last = t; now0 += dt; A.dt = dt;
      if(g.z) g.z.forEach(function(v, j){ var a = A.z[j]; if(a == null) a = v; var d = Math.abs(v - a); A.z[j] = calm ? to(a, v, dt * 60) : to(a, v, dt * (4 + d * 5)); if(A.z[j] !== v) more = true; });
      else {
        for(i = 0; i < 8; i++){ A.cl[i] = to(A.cl[i] || 0, g.cl[i], dt * (calm ? 5 : 1.5)); if(A.cl[i] !== g.cl[i]) more = true; if(g.pl[i] && A.wait[i] > 0){ A.wait[i] -= dt; more = true; continue; } A.pl[i] = to(A.pl[i] || 0, g.pl[i], dt * (calm ? 4 : g.pl[i] ? 0.75 : 5)); if(A.pl[i] !== g.pl[i]) more = true; }
        var m = X.firstClear(S.st.tubes); if(m < 0) m = 8; A.mi = calm ? m : to(A.mi < 0 ? 8 : A.mi, m, dt * (1.5 + 4 * Math.abs(m - A.mi))); if(A.mi !== m) more = true; if(!calm && A.cl.some(function(v){ return v > 0.05; })) more = true;
      }
      if(A.t < X.NIGHT){ more = true; if(calm){ A.hold = (A.hold || 0) + dt; if(A.hold > 1.1){ A.hold = 0; A.t = A.t < 4 ? 4 : A.t < 8 ? 8 : X.NIGHT; } } else A.t = Math.min(X.NIGHT, A.t + dt * (A.t < 10 ? 2.1 : 5)); nightWords(); if(A.t >= X.NIGHT) words(); }
      paint(); busy = more; if(more && seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function night(){ A.t = 0; A.hold = 0; A.nw = ''; nightWords(); run(); }
    function nightWords(){ var k = A.t < X.EDGE_H ? 'a' : A.t < X.NIGHT ? 'b' : ''; if(k === A.nw || !k) return; A.nw = k; cause.set(k === 'a' ? [{ t: 'each drug spreads out and thins', role: 'drug' }, { t: 'the bacteria multiply', role: 'grow' }] : [{ t: 'growth starts where the drug is below the MIC', role: 'mic' }, { t: 'by now the edge is set', role: 'zone' }]); say(cause.text()); }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) run(); }).observe(scene);

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ o = o || {}; c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if(o.halo){ c.lineWidth = 4; c.strokeStyle = P.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.lab; c.fillText(t, x, y); return c.measureText(t).width; }
    function fit(c, x, y, t, o){ c.font = '800 ' + o.s + 'px ' + font; var w = c.measureText(t).width; o.s = Math.max(11, Math.min(o.s, o.s * (G.W - x - 6) / w)); txt(c, x, y, t, o); }
    function pill(c, x, y, t, fg, bgc, sz, al){ c.font = '900 ' + sz + 'px ' + font; var w = c.measureText(t).width + sz * 1.1, h = sz * 1.65; if(al === 'left') x += w / 2; else if(al === 'right') x -= w / 2; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); c.save(); c.shadowColor = 'rgba(8,24,40,.28)'; c.shadowBlur = 5; c.shadowOffsetY = 1; rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = bgc; c.fill(); c.restore(); txt(c, x, y + 0.5, t, { s: sz, w: 900, fg: fg }); return w; }
    function sheet(w, h){ var v = document.createElement('canvas'); v.width = Math.max(1, Math.ceil(w * dpr)); v.height = Math.max(1, Math.ceil(h * dpr)); var c = v.getContext('2d'); c.scale(dpr, dpr); return [v, c]; }
    function drawBg(){
      var a = sheet(G.W, G.H), c = a[1], g = c.createLinearGradient(0, 0, G.W * 0.3, G.H), r = M.rng(5), i; g.addColorStop(0, P.b0); g.addColorStop(1, P.b1); c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
      c.fillStyle = P.lab; for(i = 0; i < G.W * G.H / 900; i++){ c.globalAlpha = 0.025 + r() * 0.045; c.beginPath(); c.arc(r() * G.W, r() * G.H, 0.5 + r() * 1.1, 0, 7); c.fill(); } c.globalAlpha = 1;
      if(S.st.kind === 'plate') panel(c); if(S.st.kind === 'tubes') rack(c); return a[0];
    }
    var FADE = {}; function fade(d, t){ // how strong the violet is, from the middle out to where 0.03 mg/L is left
      var k = d.load + '|' + d.D, f = FADE[k]; if(f && f.t === t) return f; var far = Math.max(1, X.reach(d, 0.03, t)), a = []; for(var j = 0; j <= 8; j++) a.push((0.62 * clamp(Math.log(X.conc(d, far * j / 8, t) / 0.03) / Math.log(400 / 0.03), 0, 1)).toFixed(3)); return FADE[k] = { t: t, far: far, a: a };
    }
    function glass(c, x, y, R, r0){
      var g; c.save(); c.shadowColor = 'rgba(6,20,32,.42)'; c.shadowBlur = R * 0.12; c.shadowOffsetY = R * 0.05; c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = '#E9F1F4'; c.fill(); c.restore();
      g = c.createRadialGradient(x, y, r0 * 0.98, x, y, R); g.addColorStop(0, '#B9C9D0'); g.addColorStop(0.3, '#F7FBFC'); g.addColorStop(0.72, '#D3E0E5'); g.addColorStop(1, '#93A7B1'); c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = g; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#7B909B'; c.stroke();
      c.save(); c.beginPath(); c.arc(x, y, r0, 0, 7); c.clip(); g = c.createRadialGradient(x - r0 * 0.3, y - r0 * 0.35, r0 * 0.1, x, y, r0); g.addColorStop(0, '#FBF4DC'); g.addColorStop(0.8, '#F3E8C4'); g.addColorStop(1, '#DECF9F'); c.fillStyle = g; c.fillRect(x - r0, y - r0, r0 * 2, r0 * 2); c.restore();
    }
    /* A dish from above: glass, agar, the drug in it, the lawn with its holes, the paper disks. */
    function dish(c, x, y, R, k, inn, disks, key){
      var r0 = inn * k, g, m = R * 1.25, still = CACHE['g' + key]; if(!still){ still = CACHE['g' + key] = sheet(m * 2, m * 2)[0]; glass(still.getContext('2d'), m, m, R, r0); } c.drawImage(still, x - m, y - m, m * 2, m * 2); // glass and agar never change
      c.save(); c.beginPath(); c.arc(x, y, r0, 0, 7); c.clip();
      // the drug, by its amount on a log scale (400 mg/L full, 0.03 none)
      var t = Math.max(0.1, Math.min(A.t, X.EDGE_H)); disks.forEach(function(d){ var f = fade(d.d, t), far = f.far, gx = x + d.x * k, gy = y + d.y * k, gr = c.createRadialGradient(gx, gy, 0, gx, gy, far * k); f.a.forEach(function(v, j){ gr.addColorStop(j / 8, 'rgba(107,79,163,' + v + ')'); }); c.fillStyle = gr; c.beginPath(); c.arc(gx, gy, far * k, 0, 7); c.fill(); });
      // the lawn
      var grown = A.t >= X.NIGHT ? 1 : clamp((A.t - 3) / 9, 0, 1); if(grown > 0){ var L = lawn(r0, key), zk = key + disks.map(function(d){ return d.z.toFixed(2); }).join(), v = CACHE['h' + key]; if(!v || v.k !== zk){ if(!v) v = CACHE['h' + key] = { s: sheet(r0 * 2, r0 * 2) }; v.k = zk; var h = v.s[1]; h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, r0 * 2, r0 * 2); h.drawImage(L, 0, 0, r0 * 2, r0 * 2);
          disks.forEach(function(d){ if(d.z <= X.DISK + 0.05) return; var hx = r0 + d.x * k, hy = r0 + d.y * k, zr = d.z / 2 * k, e = Math.min(1.1 * k, 4), q; h.globalCompositeOperation = 'destination-out'; q = h.createRadialGradient(hx, hy, Math.max(0, zr - e), hx, hy, zr + e * 0.5); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = q; h.beginPath(); h.arc(hx, hy, zr + e, 0, 7); h.fill(); h.globalCompositeOperation = 'source-atop'; h.lineWidth = 1.6; h.strokeStyle = 'rgba(92,64,20,.5)'; h.beginPath(); h.arc(hx, hy, zr + e * 0.35, 0, 7); h.stroke(); }); }
        c.globalAlpha = grown; c.drawImage(v.s[0], x - r0, y - r0, r0 * 2, r0 * 2); c.globalAlpha = 1; }
      g = c.createLinearGradient(x - r0, y - r0, x + r0 * 0.6, y + r0); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(0.32, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,40,10,.12)'); c.fillStyle = g; c.fillRect(x - r0, y - r0, r0 * 2, r0 * 2); c.restore(); c.beginPath(); c.arc(x, y, r0, 0, 7); c.lineWidth = 1.6; c.strokeStyle = 'rgba(90,70,30,.55)'; c.stroke();
      disks.forEach(function(d){ var dx = x + d.x * k, dy = y + d.y * k, dr = X.DISK / 2 * k; c.save(); c.shadowColor = 'rgba(30,20,0,.5)'; c.shadowBlur = 5; c.shadowOffsetY = 2; c.beginPath(); c.arc(dx, dy, dr, 0, 7); c.fillStyle = '#FFFEFA'; c.fill(); c.restore(); c.lineWidth = d.on ? 3 : 1.4; c.strokeStyle = d.on ? DRUG : '#8E8AA0'; c.stroke(); txt(c, dx, dy + 0.5, d.d.id, { s: clamp(dr * 1.25, 11, 22), w: 900, fg: '#2B1C4D' }); });
    }
    function lawn(r0, key){ // bacteria spread evenly: streaks from the swab and thousands of merged colonies
      if(CACHE['l' + key]) return CACHE['l' + key]; var a = sheet(r0 * 2, r0 * 2), c = a[1], r = M.rng(17), i, n = Math.min(9000, r0 * r0 / 7); c.fillStyle = 'rgba(205,171,99,.93)'; c.fillRect(0, 0, r0 * 2, r0 * 2);
      for(i = 0; i < r0 / 1.6; i++){ var y = r() * r0 * 2; c.strokeStyle = i % 2 ? 'rgba(240,215,155,.24)' : 'rgba(140,100,40,.16)'; c.lineWidth = 1 + r() * 2.4; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(r0 * 0.6, y + (r() - 0.5) * 22, r0 * 1.4, y + (r() - 0.5) * 22, r0 * 2, y + (r() - 0.5) * 14); c.stroke(); }
      for(i = 0; i < n; i++){ var x = r() * r0 * 2, yy = r() * r0 * 2, q = 0.7 + r() * 1.5; c.fillStyle = r() < 0.55 ? 'rgba(135,96,34,.42)' : 'rgba(250,230,178,.5)'; c.beginPath(); c.arc(x, yy, q, 0, 7); c.fill(); }
      return CACHE['l' + key] = a[0];
    }
    function sc(mm){ return G.sx + G.sw * clamp((mm - 6) / 22, 0, 1); }
    function panel(c){ // the report's paper: still parts
      c.save(); c.shadowColor = 'rgba(8,24,40,.3)'; c.shadowBlur = 12; c.shadowOffsetY = 3; rr(c, G.rx, G.ry, G.rw, G.rH, 16); c.fillStyle = P.panel; c.fill(); c.restore(); rr(c, G.rx, G.ry, G.rw, G.rH, 16); c.lineWidth = 1.5; c.strokeStyle = P.line; c.stroke();
      txt(c, G.rx + 14, G.ry + G.rT / 2 + 3, G.nar ? 'Each drug has its own cutoffs' : 'The report: each drug has its own cutoffs', { al: 'left', s: G.nar ? 14 : clamp(G.rw / 27, 14, 17), w: 900 });
    }
    function rowsLive(c){
      var st = S.st, nar = G.nar, col = dark() ? REPD : REP, hid = hideRep(), type = S.q && S.q.p.type, wait = A.t < X.NIGHT, big = nar ? 13.5 : 16;
      st.drugs.forEach(function(d, i){
        var y = G.ry + G.rT + G.rR * i, h = G.rR, cut = X.cuts(d), z = X.mm(A.z[i]), rep = X.report(d, z), on = i === st.sel, yT = y + h * (nar ? 0.22 : 0.27), yS = y + h * (nar ? 0.45 : 0.47), sh = nar ? 12 : clamp(h * 0.2, 14, 22), k = ['R', 'I', 'S'], ed = [6, cut.R + 0.5, cut.S - 0.5, 28], j;
        if(on){ rr(c, G.rx + 4, y, G.rw - 8, h - 3, 12); c.fillStyle = P.sel; c.fill(); c.lineWidth = 2; c.strokeStyle = dark() ? '#B9A3E6' : DRUG; c.stroke(); }
        var dr = nar ? 13 : 17, dx = G.rx + (nar ? 25 : 34); c.beginPath(); c.arc(dx, y + h / 2 - 1, dr, 0, 7); c.fillStyle = '#FFFEFA'; c.fill(); c.lineWidth = 2; c.strokeStyle = DRUG; c.stroke(); txt(c, dx, y + h / 2 - 0.5, d.id, { s: dr * 1.15, w: 900, fg: '#2B1C4D' });
        c.globalAlpha = wait ? 0.35 : 1;
        for(j = 0; j < 3; j++){ var a = sc(ed[j]), b = sc(ed[j + 1]); c.fillStyle = hid ? (dark() ? '#3A4B57' : '#DDE5EA') : col[k[j]][0]; c.fillRect(a, yS, b - a - (j < 2 ? 1.5 : 0), sh); }
        for(j = 6; j <= 28; j += 2){ c.fillStyle = P.sub; c.globalAlpha = 0.55 * (wait ? 0.35 : 1); c.fillRect(sc(j) - 0.5, yS + sh, 1, j % 10 ? 3 : 6); } c.globalAlpha = wait ? 0.35 : 1;
        var ny = yS + sh + (nar ? 10 : 13); if(!hid){ txt(c, sc(cut.R + 0.5), ny, String(cut.R), { s: nar ? 12 : 13, w: 800, fg: P.sub, al: 'right' }); txt(c, sc(cut.S - 0.5), ny, cut.S + (G.rx + G.rw - sc(cut.S) < 178 ? '' : ' or more: susceptible'), { s: nar ? 12 : 13, w: 800, fg: P.sub, al: 'left' }); if(cut.R + 0.5 > 12 && !nar) txt(c, G.sx, ny, 'resistant', { s: 13, w: 800, fg: P.sub, al: 'left' }); }
        else txt(c, G.sx, ny + 1, (nar ? 'susceptible ' : 'susceptible: ') + cut.S + ' or more, resistant' + (nar ? ' ' : ': ') + cut.R + ' or less', { s: nar ? 12 : clamp(G.sw / 26, 12.5, 14.5), w: 800, fg: P.lab, al: 'left' });
        if(wait) txt(c, G.sx, yT, 'growing', { al: 'left', s: big, fg: P.sub });
        else if(hid && type === 'report') txt(c, G.sx, yT, on ? 'measure it on the plate' : '', { al: 'left', s: big, fg: P.sub });
        else { var w = txt(c, G.sx, yT, z <= 6 ? 'no zone' : 'zone ' + z + ' mm', { al: 'left', s: big, w: 900 }); if(!hid) txt(c, G.sx + w + (nar ? 8 : 12), yT, X.WORD[rep], { al: 'left', s: big, w: 900, fg: col[rep][1] });
          var mx = sc(A.z[i]); c.beginPath(); c.moveTo(mx, yS + sh + 2); c.lineTo(mx, yS - 3); c.lineWidth = 3.5; c.strokeStyle = P.lab; c.stroke(); c.beginPath(); c.moveTo(mx, yS + 3); c.lineTo(mx - 7, yS - 7); c.lineTo(mx + 7, yS - 7); c.closePath(); c.fillStyle = P.lab; c.fill(); }
        c.globalAlpha = 1;
      });
      if(!hid && !S.q && !wait){ var L = st.drugs.map(function(d, i){ var z = X.mm(A.z[i]); return { id: d.id, z: z, r: X.WORD[X.report(d, z)] }; }).sort(function(a, b){ return b.z - a.z; }), y2 = G.ry + G.rH - G.rF / 2 - 2, t1 = 'Largest zone: drug ' + L[0].id + ', ' + L[0].r, t2 = 'Smallest: drug ' + L[3].id + ', ' + (L[3].z <= 6 ? 'no zone' : L[3].r); c.strokeStyle = P.line; c.lineWidth = 1; c.beginPath(); c.moveTo(G.rx + 12, G.ry + G.rH - G.rF); c.lineTo(G.rx + G.rw - 12, G.ry + G.rH - G.rF); c.stroke(); var s2 = nar ? 13.5 : clamp(G.rw / 34, 13.5, 15.5); txt(c, G.rx + 14, y2 - 9, t1, { al: 'left', s: s2, w: 800 }); txt(c, G.rx + 14, y2 + 10, t2, { al: 'left', s: s2, w: 800 }); }
    }
    function plateLive(c){
      var st = S.st, nar = G.nar, wait = A.t < X.NIGHT, disks = st.drugs.map(function(d, i){ return { d: d, x: SEED_AT[i][0], y: SEED_AT[i][1], z: A.z[i], on: i === st.sel }; });
      dish(c, G.px, G.py, G.R, G.mm, DISH, disks, 'p');
      if(wait) pill(c, G.px, G.py, Math.floor(A.t) + ' hours', P.lab, P.pill, nar ? 15 : 19);
      else if(st.sel >= 0) measure(c, disks[st.sel], G.px, G.py, G.mm, !S.q);
      if(!S.q){ // the knob's words and stops
        var x = G.px, sz = nar ? 13.5 : clamp(G.R / 13, 14, 16), i; pill(c, x, G.kY - (nar ? 27 : 33), 'This strain’s MIC for drug ' + X.DRUGS[EX.sel].id + ': ' + X.num(EX.mic[id()]) + ' mg/L', '#fff', MIC, sz);
        X.STOPS.forEach(function(v, j){ var on = v === EX.mic[id()]; txt(c, mix(G.kX[0], G.kX[1], j / (X.STOPS.length - 1)), G.kY + (nar ? 29 : 32), X.num(v), { s: nar || G.kX[1] - G.kX[0] < 380 ? 11.5 : 13, w: on ? 900 : 700, fg: on ? P.mic : P.lab, halo: true }); });
      }
    }
    function measure(c, d, px, py, k, mic){ // the ruler across the zone, and what the edge means
      var x = px + d.x * k, y = py + d.y * k, r = d.z / 2 * k, up = d.y <= 0 ? -1 : 1, sz = G.nar ? 13 : 16, z = X.mm(d.z), dr = X.DISK / 2 * k, none = d.z <= X.DISK + 0.05;
      if(!none){ if(mic){ c.beginPath(); c.arc(x, y, r, 0, 7); c.setLineDash([6, 4]); c.lineWidth = 2.5; c.strokeStyle = MIC; c.stroke(); c.setLineDash([]); }
        c.lineWidth = 3; c.strokeStyle = '#0B1B33'; c.beginPath(); [[x - r, x - dr - 1], [x + dr + 1, x + r]].forEach(function(q){ c.moveTo(q[0], y); c.lineTo(q[1], y); }); [x - r, x + r].forEach(function(q){ c.moveTo(q, y - 7); c.lineTo(q, y + 7); }); c.stroke(); }
      pill(c, x, y - up * (Math.max(r, dr) + sz * 1.05), none ? 'no zone' : z + ' mm', '#fff', '#0B1B33', sz);
      if(mic) pill(c, x, y + up * (Math.max(r, dr) + sz * 1.05), none ? 'too weak out here' : X.num(d.d.mic) + ' mg/L here', '#fff', MIC, sz - 1);
    }
    function pairLive(c){
      var st = S.st, sz = G.nar ? 13 : 16, L = st.drugs; if(!G.two){ dish(c, G.W / 2, G.py, G.R, G.mm, G.in, L.map(function(d, i){ return { d: d, x: i ? 14.5 : -14.5, y: 0, z: A.z[i] }; }), 'q'); L.forEach(function(d, i){ measure(c, { d: d, x: i ? 14.5 : -14.5, y: 1, z: A.z[i] }, G.W / 2, G.py - G.mm, G.mm, false); }); return; }
      L.forEach(function(d, i){ var x = G.W * (i ? 0.75 : 0.25), q = { d: d, x: 0, y: 0, z: A.z[i] }; dish(c, x, G.py, G.R, G.mm, G.in, [q], 'q' + i); measure(c, q, x, G.py, G.mm, false); txt(c, x, G.py - G.R - 14, 'Strain ' + (i + 1) + (st.pair === 'depth' ? (i ? (G.nar ? ', deep agar' : ', agar twice as deep') : (G.nar ? '' : ', usual agar')) : ''), { s: sz, w: 900, halo: true }); });
    }

    /* ---- the tubes */
    function rack(c){ // behind the tubes: two rails
      var x = 3, w = G.W - 6; [[G.tT + G.tH * 0.2, 9], [G.tT + G.tH * 0.62, 9]].forEach(function(q){ c.save(); c.shadowColor = 'rgba(20,10,0,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 3; var g = c.createLinearGradient(0, q[0], 0, q[0] + q[1]); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); rr(c, x, q[0], w, q[1], 4); c.fillStyle = g; c.fill(); c.restore(); });
      var L = S.st.tubes, nar = G.nar, fs = nar ? 12 : 15, i; for(i = 0; i < 8; i++) tube(c, i, null);
      c.save(); c.shadowColor = 'rgba(20,10,0,.4)'; c.shadowBlur = 7; c.shadowOffsetY = 3; var h = nar ? 24 : 32, g = c.createLinearGradient(0, G.lY - h / 2, 0, G.lY + h / 2); g.addColorStop(0, P.w0); g.addColorStop(1, P.w1); rr(c, 2, G.lY - h / 2, G.W - 4, h, 6); c.fillStyle = g; c.fill(); c.restore();
      for(i = 0; i < 8; i++){ x = cX(i); var s0 = i ? clamp(0.1 + Math.log(L[i].c / 0.1) / Math.log(640), 0, 1) : 0, bw = Math.min(G.cw - 4, nar ? 42 : 86), bh = nar ? 19 : 24; rr(c, x - bw / 2, G.lY - bh / 2, bw, bh, 6); c.fillStyle = i ? blend('#EFE9FA', '#6B4FA3', s0) : '#FFFFFF'; c.fill(); txt(c, x, G.lY + 0.5, i ? X.num(L[i].c) + (nar || G.cw < 84 ? '' : ' mg/L') : nar ? 'none' : 'no drug', { s: i || !nar ? fs : 12, w: 900, fg: s0 > 0.7 ? '#fff' : '#2B1C4D' }); }
    }
    function tube(c, i, cl){
      var x = cX(i), w = G.tw, t = G.tT, b = G.tT + G.tH, r = w / 2, lv = t + G.tH * 0.2, g, j, R = M.rng(40 + i);
      function shape(top){ c.beginPath(); c.moveTo(x - r, top); c.lineTo(x - r, b - r); c.arc(x, b - r, r, Math.PI, 0, true); c.lineTo(x + r, top); c.closePath(); }
      if(cl == null){c.save(); c.shadowColor = 'rgba(8,24,40,.35)'; c.shadowBlur = 7; c.shadowOffsetX = 3; shape(t); c.fillStyle = dark() ? 'rgba(235,245,250,.2)' : 'rgba(235,245,250,.55)'; c.fill(); c.restore(); return; } // the empty glass, once
      c.save(); shape(lv); c.clip(); g = c.createLinearGradient(x - r, 0, x + r, 0); var lo = blend('#F6EBC2', '#B8934A', cl), hi = blend('#FFFBEA', '#DCC084', cl); g.addColorStop(0, lo); g.addColorStop(0.35, hi); g.addColorStop(1, lo); c.fillStyle = g; c.globalAlpha = mix(dark() ? 0.26 : 0.42, 1, clamp(cl * 2.5, 0, 1)); c.fillRect(x - r, lv, w, b - lv); c.globalAlpha = 1; // clear broth lets the rack show through
      if(cl > 0.02){ var n = Math.round((G.nar ? 34 : 80) * cl), mv = K.reduced() ? 0 : 1; for(j = 0; j < n; j++){ var u = R(), v = R(), q = R(), yy = lv + 4 + ((v * (b - lv) + mv * now0 * (3 + q * 5)) % (b - lv)), xx = x - r + 3 + u * (w - 6) + mv * Math.sin(now0 * (0.4 + q) + j) * 2.4; c.globalAlpha = 0.4 + q * 0.4; c.fillStyle = q > 0.5 ? '#7A5620' : '#F6E3AE'; c.beginPath(); c.ellipse(xx, yy, G.nar ? 1.5 : 2.3, G.nar ? 0.9 : 1.2, u * 6 + mv * now0 * 0.3, 0, 7); c.fill(); } c.globalAlpha = cl * 0.5; g = c.createLinearGradient(0, b - r * 1.2, 0, b); g.addColorStop(0, 'rgba(110,75,20,0)'); g.addColorStop(1, 'rgba(110,75,20,.9)'); c.fillStyle = g; c.fillRect(x - r, b - r * 1.2, w, r * 1.2); c.globalAlpha = 1; }
      c.restore(); c.beginPath(); c.ellipse(x, lv, r - 1, w * 0.1, 0, 0, 7); c.fillStyle = blend('#FFFDF2', '#CDAE6B', cl); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(90,70,30,.4)'; c.stroke();
      shape(t); c.lineWidth = G.nar ? 1.8 : 2.4; c.strokeStyle = dark() ? '#A9BDC8' : '#5F7682'; c.stroke(); c.beginPath(); c.ellipse(x, t, r + 2, w * 0.12, 0, 0, 7); c.fillStyle = 'rgba(245,250,252,.85)'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - r * 0.58, t + 14); c.lineTo(x - r * 0.58, b - r * 1.1); c.lineWidth = w * 0.09; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.65)'; c.stroke();
    }
    var SPOT = (function(){ var r = M.rng(9), a = []; for(var i = 0; i < 420; i++){ var q = Math.sqrt(r()) * 0.93, t = r() * 6.283; a.push([q * Math.cos(t), q * Math.sin(t), 0.7 + r() * 0.6]); } return a; })();
    function small(c, i, u){ // a grown plate is drawn once and kept
      if(u < 1){ plate(c, i, u); return; } var t = S.st.tubes[i], k = 's' + i + '|' + t.c + '|' + t.col, m = G.pr + 9, v = CACHE[k]; if(!v){ v = CACHE[k] = sheet(m * 2, m * 2)[0]; var o = v.getContext('2d'); o.translate(m - cX(i), m - G.pY); plate(o, i, 1); } c.drawImage(v, cX(i) - m, G.pY - m, m * 2, m * 2);
    }
    function plate(c, i, u){ // a plate without drug under tube i; u: 0 empty place, 1 grown
      var x = cX(i), y = G.pY, R = G.pr, t = S.st.tubes[i], r0 = R * 0.88, g, k = clamp((u - 0.4) / 0.6, 0, 1);
      if(u <= 0){ c.setLineDash([5, 5]); c.lineWidth = 2; c.strokeStyle = t.clear ? (dark() ? '#C3CFD6' : '#4A5B68') : (dark() ? '#6B7C87' : '#93A3AD'); c.beginPath(); c.arc(x, y, R - 1, 0, 7); c.stroke(); c.setLineDash([]); if(t.clear){ c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.moveTo(x, y - 6); c.lineTo(x, y + 6); c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); } return; }
      c.globalAlpha = clamp(u * 5, 0, 1); c.save(); c.shadowColor = 'rgba(6,20,32,.4)'; c.shadowBlur = 7; c.shadowOffsetY = 3; c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = '#E3ECF0'; c.fill(); c.restore(); c.lineWidth = 1.2; c.strokeStyle = '#7B909B'; c.stroke();
      g = c.createRadialGradient(x - R * 0.3, y - R * 0.35, 1, x, y, r0); g.addColorStop(0, '#FDF7E2'); g.addColorStop(1, '#EADDB0'); c.beginPath(); c.arc(x, y, r0, 0, 7); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(90,70,30,.5)'; c.stroke();
      if(k > 0){ if(!t.clear){ c.globalAlpha = k * 0.95; c.beginPath(); c.arc(x, y, r0 * 0.97, 0, 7); c.fillStyle = '#C79F55'; c.fill(); }
        var n = t.clear ? Math.min(420, t.col) : 200, cr = (t.clear ? clamp(R / 15, 1.3, 3.2) * (n > 100 ? 0.72 : 1) : 1.6) * ease(k); c.globalAlpha = 1; for(var j = 0; j < n; j++){ var p = SPOT[j]; c.beginPath(); c.arc(x + p[0] * r0, y + p[1] * r0, cr * p[2], 0, 7); c.fillStyle = t.clear ? '#9A6F28' : '#A97D36'; c.fill(); if(t.clear && !G.nar && n < 100){ c.beginPath(); c.arc(x + p[0] * r0 - cr * 0.25, y + p[1] * r0 - cr * 0.3, cr * 0.35, 0, 7); c.fillStyle = 'rgba(255,240,200,.75)'; c.fill(); } } }
      c.globalAlpha = 1;
      if(u < 0.4 && !K.reduced()){ var f = ease(u / 0.4), dy = mix(G.lY + 14, y, f); c.beginPath(); c.moveTo(x, dy - 9); c.bezierCurveTo(x + 8, dy + 1, x + 5, dy + 7, x, dy + 7); c.bezierCurveTo(x - 5, dy + 7, x - 8, dy + 1, x, dy - 9); c.fillStyle = '#E9CE8B'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#8A6420'; c.stroke(); }
    }
    function tubesLive(c){
      var st = S.st, L = st.tubes, nar = G.nar, q = S.q, open = !q || q.done, i, x;
      for(i = 0; i < 8; i++) tube(c, i, A.cl[i]);
      if(G.pr) for(i = 0; i < 8; i++){ small(c, i, A.pl[i]); if(A.pl[i] > 0.75){ var t = L[i], many = !t.clear || t.col > 300; txt(c, cX(i), G.nY, !t.clear ? 'covered' : many ? (nar ? '300+' : 'over 300') : String(t.col), { s: t.clear ? (nar ? 13 : 16) : nar ? 11 : 14, w: 900, halo: true }); } }
      // top line
      if(!q){ var d = st.drug, zz = X.mm(X.zone(d, d.mic)); fit(c, nar ? 8 : 24, nar ? 64 : 76, 'Drug ' + d.id + ' on the same strain. ' + (zz <= 6 ? 'It had no zone' : 'Its zone: ' + zz + ' mm') + ', ' + X.WORD[X.report(d, zz)], { al: 'left', s: nar ? 13 : 16, w: 800, halo: true }); }
      else if(st.plates) txt(c, nar ? 8 : 24, nar ? 14 : 24, 'Colonies from 0.1 mL of each clear tube', { al: 'left', s: nar ? 13 : 16, w: 800, halo: true });
      if(G.cw < 84) txt(c, G.W - 5, G.lY + (nar ? 21 : 27), 'mg/L', { al: 'right', s: 12, w: 800, halo: true });
      if(q && q.sel != null){ x = cX(q.sel); rr(c, x - G.cw / 2 + 2, G.tT - 9, G.cw - 4, (G.pr ? G.nY + 9 : G.lY + 18) - G.tT + 9, 12); c.lineWidth = 3.5; c.strokeStyle = q.done ? 'rgba(0,0,0,0)' : P.lab; c.stroke(); }
      if(!open) return;
      // the MIC: a blue frame on the first clear tube
      var m = X.firstClear(L), w = X.micWord(L), ts = nar ? 13 : 16; if(A.mi <= 7.02 && m >= 0){ x = cX(A.mi); rr(c, x - G.tw / 2 - (nar ? 6 : 9), G.tT - (nar ? 7 : 9), G.tw + (nar ? 12 : 18), G.tH + (nar ? 11 : 14), G.tw / 2 + 8); c.lineWidth = 3.5; c.strokeStyle = dark() ? '#7FB3EE' : MIC; c.stroke(); pill(c, x, G.tT - (nar ? 17 : 22), 'MIC ' + w, '#fff', MIC, ts); } else if(m < 0) pill(c, G.W - 6, G.tT - (nar ? 17 : 22), 'MIC ' + w, '#fff', MIC, ts, 'right');
      // the MBC: a red ring on its plate, once the plates show it
      if(G.pr && X.found(L, st.pl, st.start)){ var b = X.readMbc(L, st.start), ready = b === 'high' ? A.pl[7] > 0.9 : A.pl[b] > 0.9 && (b === m || A.pl[b - 1] > 0.9); if(ready){ if(b === 'high') pill(c, G.W - 6, G.nY + (nar ? 20 : 25), 'MBC above ' + X.num(L[7].c), '#fff', MBC, ts, 'right'); else { c.beginPath(); c.arc(cX(b), G.pY, G.pr + 3, 0, 7); c.lineWidth = 3.5; c.strokeStyle = dark() ? '#FF8089' : MBC; c.stroke(); pill(c, cX(b), G.nY + (nar ? 20 : 25), 'MBC ' + X.num(L[b].c), '#fff', MBC, ts); } } }
    }
    function paint(){
      if(!G || !A.on) return; if(!bg) bg = drawBg(); var c = cx, k = S.st.kind; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(k === 'plate'){ plateLive(c); rowsLive(c); } else if(k === 'pair') pairLive(c); else tubesLive(c);
    }

    /* ---- words */
    function words(){
      var st = S.st, q = S.q, t = '', d; if(!q){ cause.set(st.kind === 'plate' ? X.chainPlate(d = st.drugs[st.sel], d.mic) : X.chainTubes(st.tubes, st.pl, st.last, st.start)); say(cause.text()); }
      var hid = hideRep();
      if(st.kind === 'tubes') t = 'A row of eight tubes. ' + st.tubes.map(function(u, i){ return (i ? X.num(u.c) + ' milligrams per liter' : 'No drug') + ': ' + (u.clear ? 'clear' : 'cloudy') + (st.pl[i] ? ', ' + (u.clear ? X.colonies(u.col) + (u.col === 1 ? ' colony' : ' colonies') + ' on its plate' : 'its plate is covered') : ''); }).join('. ') + '.';
      else t = (st.kind === 'pair' ? 'Two clear zones. ' : 'A plate covered with bacteria and four paper disks. ') + st.drugs.map(function(u, i){ var z = X.mm(u.z != null ? u.z : X.zone(u, u.mic)), c = X.cuts(u); return (st.pair && st.pair !== 'drugs' ? 'Strain ' + (i + 1) : 'Drug ' + u.id) + ': ' + (z <= 6 ? 'no zone' : 'zone ' + z + ' millimeters') + (st.kind === 'pair' ? '' : hid ? ', susceptible at ' + c.S + ' or more, resistant at ' + c.R + ' or less' : ', ' + X.WORD[X.report(u, z)]); }).join('. ') + '.';
      cv.setAttribute('aria-label', t); refHtml();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cues, tour, "?" */
    function knobEl(){ return knob.el.querySelector('.tk2-knob'); }
    var cue = K.cue(layer, { key: 'mbi-mc-mic', text: 'Drag the MIC', side: 'above', at: function(){ return [mix(G.kX[0], G.kX[1], X.STOPS.indexOf(EX.mic[id()]) / 9), G.kY - (G.nar ? 38 : 46)]; } });
    var cue2 = K.cue(layer, { key: 'mbi-mc-tube', text: 'Tap a clear tube', side: 'above', at: function(){ var i = X.firstClear(S.st.tubes); return [cX(i < 0 ? 7 : Math.min(7, i + 1)), G.tT + G.tH * 0.55]; } });
    var tour = K.tour({ key: 'mbi-mc', label: 'Show me how', steps: [
      { id: 'mic', text: 'Drag this. A strain that takes more drug to stop has a smaller zone.', target: function(){ return knobEl(); } },
      { id: 'row', text: 'Pick another drug. Each one has its own cutoffs, so a smaller zone can be the better result.', target: function(){ return rows[EX.sel === 3 ? 2 : 3]; } },
      { id: 'tube', text: 'Now the tubes: tap a clear one to put a sample on a plate, and see who is still alive.', target: function(){ return S.st.kind === 'tubes' ? cols[Math.max(1, X.firstClear(S.st.tubes))] : tabs.el.querySelector('[data-v="tubes"]'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); cue2.hide(false); if(!S.q){ EX = fresh(); knob.value(X.STOPS.indexOf(EX.mic.A)); if(tab !== 'plate'){ tabs.value('plate'); setTab('plate'); cue.hide(false); } else change(); } tour.start(true); }
    function show(){ A.on = false; A.t = X.NIGHT; G = null; layout(true); words(); run(); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); cue2.hide(false); knob.value(X.STOPS.indexOf(EX.mic[id()])); show(); head.purpose(WHY[v]); (v === 'plate' ? cue : cue2).show(); if(tour.active()) tour.place(); T.event('microbiology-tool-mode', { tool: SLUG, mode: v }); }
    var ref = el('div', 'mc-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This strain, all four drugs</h3>' + T.dataTable(['Drug', 'Zone', 'Its cutoffs', 'Report', 'MIC'], drugs().map(function(d){ var z = X.mm(X.zone(d, d.mic)), c = X.cuts(d); return [d.id, z <= 6 ? 'none' : z + ' mm', 'S: ' + c.S + ' or more, R: ' + c.R + ' or less', X.WORD[X.report(d, z)], X.num(d.mic) + ' mg/L']; }), 'Made-up drugs, strain and cutoffs')) +
        '<h3 class="ls-title-l">Words</h3><p><b>MIC</b>: the lowest amount of drug with no visible growth. <b>MBC</b>: the lowest amount that kills at least 99.9% of the starting cells. By a common rule, a drug is <b>bactericidal</b> (it kills) for a strain when MBC / MIC is 4 or less, and <b>bacteriostatic</b> (it mostly stops growth) when it is more. That is a different question from the report: a drug can kill a strain in the tubes and still count as resistant, because it takes too much of it.</p><p><b>Zone</b>: the clear circle, measured all the way across with the disk (6 mm). <b>Cutoffs</b> (breakpoints) belong to one drug. They turn a zone or an MIC into susceptible, intermediate or resistant.</p>' +
        '<h3 class="ls-title-l">Why size does not rank drugs</h3><p>A small molecule spreads faster in agar than a large one, and disks hold different amounts. So two drugs with the same MIC can have very different zones. For <b>one</b> drug, a larger zone does mean a lower MIC.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>Violet is the drug. You could not see it on a real plate. It is drawn as it is at 8 hours, when the lawn is thick enough to fix the edge. In the tubes, 0.1 mL of each one goes on its plate, which holds 20,000 cells at the start. So 20 colonies or fewer mean that 99.9% are dead.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>All drugs, strains and cutoffs are made up, and none stands for a real one. This is about how the tests work, not about treatment. The drug spreads only sideways through agar 4 mm deep, and the edge is always set at 8 hours, exactly where the drug has thinned out to the MIC. On a real plate the drug level at the edge is only close to the MIC, and it depends on how fast the strain grows. How many cells survive in each tube is chosen for each drug. Real counts scatter, and an MIC can come out one tube higher or lower on another day.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'mc-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, sel: null, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, tap = p.tubes && !p.options; s.done(false, 'quiz');
      var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'mc-form'), msg = el('div', 'mc-msg'), sol = el('ol', 'mc-sol'), act = el('div', 'mc-act'), ops = [], mine = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); };
      q.pick = null; if(tap){ mine = el('p', 'mc-mine'); form.appendChild(mine); q.pick = function(){ clear(); label(); sync(); }; }
      function label(){ if(mine) mine.innerHTML = 'Your answer: <b>' + (q.sel == null ? 'tap a tube' : q.sel ? X.num(p.tubes[q.sel].c) + ' mg/L' : 'no drug') + '</b>'; } label();
      if(p.options){ var fs = el('fieldset', 'mc-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'mc-op', '<input type="radio" name="mc-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri mc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (tap || q.done), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      show();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, tap ? q.sel : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(mine){ mine._gone = true; mine.remove(); }
        ops.forEach(function(l){ l.inp.disabled = true; l.inp.checked = l.o.key === p.answer; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++; if(tap) q.sel = p.answer;
        var ans = tap ? 'The ' + (p.type === 'mic' ? 'MIC' : 'MBC') + ' is ' + X.num(p.tubes[p.answer].c) + ' mg/L' : p.options.filter(function(o){ return o.key === p.answer; })[0].t.replace(/\.$/, '');
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'mc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('microbiology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); S.st = view(); sync(); words(); paint(); run(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); cue2.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(); (tab === 'tubes' ? cue2 : cue).show(); }
      if(user) T.event('microbiology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'mc-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__mc = { S: S, A: A, G: function(){ return G; }, ex: function(){ return EX; }, busy: function(){ return busy; }, q: function(){ return S.q; }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); } };
  });
})();
