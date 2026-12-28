/* Outbreak Lab (microbiology/tools/outbreak-lab.html): docs/tools-v2-outbreak-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: an outbreak grows while each case makes more than one new case, and protected people bring that number down.
   A town of 100 rendered people and one visitor who brings an infection. In each round every case meets others: a line runs to each
   person met and ends in a new case, at a shield, or at someone who has had it.

   E[tab] holds the settings, W the town on screen (states, cases, round, history), A what is moving. A round's result enters W only
   when its lines have landed, so people, graph, R and the cause line always say the same. Model: MbiMath.outbreakLab. Kit: LevlKit2. */
(function(){
  'use strict';
  var T = window.MbiTools, M = window.MbiMath, K = window.LevlKit2, FX = window.LevlFx, X = M && M.outbreakLab;
  if(!T || !X || !FX) return;
  var ID = 'outbreak-lab', num = X.num, R0h = 'R<sub>0</sub>', VIS = 100;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function seg(u, a, b){ return clamp((u - a) / (b - a), 0, 1); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function rnd(i, k){ var x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function plain(t){ return String(t).replace(/<[^>]*>/g, ''); }
  var C = { light: { card: '#FFFFFF', edge: '#5B6B78', ink: '#0B1B33', mut: '#4A5965', grid: '#DDE4E9', bar: '#D9480F', run: 'rgba(60,85,110,.13)', avg: '#0B1B33', dot: '#D9480F', prot: '#2F5FA8', zone: 'rgba(47,95,168,.12)' },
    dark: { card: '#16232C', edge: '#8FA3B1', ink: '#F4F6F2', mut: '#BAC7D0', grid: '#2D3E49', bar: '#FF8A4C', run: 'rgba(190,210,225,.13)', avg: '#FFFFFF', dot: '#FF8A4C', prot: '#8DB5F2', zone: 'rgba(141,181,242,.15)' } }, P = C.light;
  var CASE = '#D9480F', PROT = '#2F5FA8', REC = '#17766B'; // the picture keeps its colors in the dark

  T.mount(ID, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var E = { spread: { r0: 3, c: 0, E: 100, q: 0, dots: [] }, stop: { r0: 5, c: 40, E: 95, q: 0, dots: [] } }, tab = 'spread', S = { mode: 'explore', q: null };
    var G = null, dpr = 1, font = 'sans-serif', luck = M.rng(1 + Math.floor(Math.random() * 1e9)), W = null, ORD = X.order(1 + Math.floor(Math.random() * 1e6));
    function st(){ return S.q ? S.q.st : E[tab]; }

    /* ---- the stage */
    var stage = el('div', 'ol-stage'), PURP = { spread: 'Outbreaks grow while each case makes more than one', stop: 'Protect enough people and each case makes less than one' };
    var head = K.head({ purpose: PURP.spread, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to look at', big: true, value: 'spread', items: [{ value: 'spread', label: 'How it spreads', short: 'Spread' }, { value: 'stop', label: 'What stops it', short: 'Stop it' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'ol-scene', '<div class="ol-bg" aria-hidden="true"></div><canvas class="ol-cv" role="img"></canvas><canvas class="ol-cv" aria-hidden="true"></canvas>');
    var bg = scene.querySelector('.ol-bg'), cvs = scene.querySelectorAll('canvas'), cv = cvs[0], cx = cv.getContext('2d'), cx2 = cvs[1].getContext('2d');
    var stat = el('div', 'ol-stat'), key = el('div', 'ol-key'), card = el('div', 'ol-card'), btns = el('div', 'ol-btns'); [stat, key].forEach(function(x){ x.setAttribute('aria-hidden', 'true'); }); [stat, key, card, btns].forEach(function(x){ scene.appendChild(x); });
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var cause = K.cause({ label: 'Why it grows or fades' }), why = el('div', 'ol-why'); why.appendChild(cause.el);
    var ctl = el('div', 'ol-ctl'), below = el('div', 'ol-below'), live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); below.hidden = true;
    [head.el, tabs.el, scene, below, why, ctl, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = plain(t); }, 200); }

    function pb(cls, icon, long, short, fn){ var b = el('button', 'ol-b ' + cls, K.icon(icon) + '<span class="is-lg">' + long + '</span><span class="is-sh">' + short + '</span>'); b.type = 'button'; b.setAttribute('aria-label', long); b.addEventListener('click', fn); btns.appendChild(b); return b; }
    var bNext = pb('is-main', 'play', 'Next round', 'Next round', function(){ next(); }), bEnd = pb('', 'play', 'Run to the end', 'To the end', function(){ toEnd(); }), bMany = pb('', 'again', '200 outbreaks', '200 runs', function(){ two00(); }), bAgain = pb('', 'again', 'Start over', 'Start over', function(){ first(); reset(); });
    bEnd.querySelector('svg').innerHTML = '<path d="M5 5l8 7-8 7zM13 5l8 7-8 7z" fill="currentColor"/>'; bMany.querySelector('svg').innerHTML = '<path d="M4 20V10M9 20V4M14 20v-8M19 20v-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>';

    function group(label, items, on){ var b = el('div', 'ol-seg'), id = T.nid('ol-l'), cur = null; b.innerHTML = '<span class="ol-seg-l" id="' + id + '">' + label + '</span><span class="ol-seg-b" role="group" aria-labelledby="' + id + '">' + items.map(function(i){ return '<button type="button" class="ol-opt" data-v="' + i.v + '"' + (i.tip ? ' title="' + i.tip + '"' : '') + '>' + i.t + '</button>'; }).join('') + '</span>';
      function paint(){ b.querySelectorAll('.ol-opt').forEach(function(o){ o.setAttribute('aria-pressed', String(+o.getAttribute('data-v') === cur)); }); }
      b.addEventListener('click', function(e){ var o = e.target.closest('.ol-opt'); if(!o) return; cur = +o.getAttribute('data-v'); paint(); on(cur); }); return { el: b, value: function(v){ cur = v; paint(); } }; }
    var gDis = group('Spreads like', X.DIS.map(function(d){ return { v: d.v, t: d.n + ' <small>' + num(d.v) + '</small>', tip: 'R₀ ' + d.range }; }), function(v){ first(); E[tab].r0 = v; changed('r0'); tour.did('dis'); });
    var gEff = group('Vaccine works in', X.EFF.map(function(v){ return { v: v, t: v + '%' }; }), function(v){ first(); E.stop.E = v; changed('E'); });
    var gIso = group('Isolation stops', X.ISO.map(function(v){ return { v: v, t: v ? v * 100 + '%' : 'nothing' }; }), function(v){ first(); E.stop.q = v; changed('q'); });
    [gDis, gEff, gIso].forEach(function(g){ ctl.appendChild(g.el); });

    /* the main control of each tab, at the front of the town */
    var dR = K.drag(layer, { key: 'ol-r0', label: 'People each case meets closely enough to pass it on, R zero', min: 0, max: X.R0S.length - 1, step: 1, value: X.R0S.indexOf(3), track: [0, 0, 1, 1], chip: false, valuetext: function(i){ return num(X.R0S[i]) + ' people'; }, onInput: function(i){ first(); E.spread.r0 = X.R0S[i]; changed('r0'); tour.did('r0'); } });
    var dV = K.drag(layer, { key: 'ol-vac', label: 'Vaccinated people', min: 0, max: 100, step: 1, value: 40, track: [0, 0, 1, 1], chip: false, valuetext: function(v){ return S.q ? v + ' of 100 people vaccinated' : v + ' of 100 people vaccinated, ' + X.prot(v, E.stop.E) + ' of them protected'; }, onInput: function(v){ first(); st().c = v; if(S.q && S.q.touched) S.q.touched(); changed('c'); tour.did('vac'); } });

    /* ================================================================ the town */
    var A = { u: null, hits: null, res: null, pop: {}, all: false, many: null, t: 0 }, raf = 0, last = 0, seen = true, DUR = 2.1;
    function fresh(){ // the visitor has just arrived
      var o = st(), sh = S.q && S.q.p.show, ord = S.q ? X.order(S.q.p.seed || S.q.seed) : ORD;
      W = { s: X.dress(ord, clamp(Math.round(o.c), 0, 100), o.E), cases: [VIS], news: [], tot: 0, round: 0, over: false, vis: 'I', avg: null, met: null };
      if(sh && sh.kind === 'people'){ var L = X.order(sh.seed).filter(function(i){ return i < sh.n; }); W.s = W.s.map(function(){ return 'S'; }); L.slice(0, sh.ill).forEach(function(i){ W.s[i] = 'I'; }); }
      if(sh && sh.kind !== 'town'){ W.cases = []; W.vis = ''; }
      A.u = null; A.hits = null; A.res = null; A.all = false; A.many = null; A.pop = {};
    }
    function open(){ return X.count(W.s).open; }
    function R(){ return X.rNow(st().r0, open(), st().q); }
    function changed(what){ // a setting was moved: the outbreak starts again with the new setting
      var was = W && W.s; if(what === 'r0' || what === 'q') E[tab].dots = []; var ran = W && (W.round > 0 || W.avg); fresh(); paintCtl(); if(!K.reduced() && was) W.s.forEach(function(x, i){ if(was[i] !== x) A.pop[i] = 0; });
      words(); sync(); if(ran) say('New outbreak.'); kick(); refLater();
    }
    function reset(){ E[tab].dots = []; fresh(); words(); sync(); kick(); say('A new visitor has arrived. Nobody in town is infected yet.'); }
    function next(){ first(); if(A.u != null){ land(); A.u = null; } if(W.over){ var keep = W.avg; fresh(); W.avg = keep; words(); sync(); } A.all = false; go1(); tour.did('next'); T.event('microbiology-tool-set', { tool: ID, what: 'round' }); }
    function toEnd(){ first(); if(W.over){ var keep = W.avg; fresh(); W.avg = keep; } tour.did('next'); T.event('microbiology-tool-set', { tool: ID, what: 'end' }); if(K.reduced()){ var g = 0; while(!W.over && g++ < 200){ go1(true); } done1(); return; } A.all = true; if(A.u == null) go1(); }
    function go1(quiet){ // start one round
      var o = st(), z = X.round(luck, W.s, W.cases, o.r0, o.q); A.res = z; var rest = z.hits.filter(function(h){ return h.x !== 'new'; }).length, step = Math.max(1, Math.ceil(rest / 90)), k = 0; A.hits = z.hits.filter(function(h){ return h.x === 'new' || k++ % step === 0; }).map(function(h, i){ return { a: h.a, b: h.b, x: h.x, d: rnd(i + W.round * 7, 3) }; }); /* a crowded round draws every new case and a share of the other meetings */ A.u = 0; W.met = null;
      if(K.reduced() || quiet){ land(); if(!quiet){ A.u = null; if(W.over) done1(); paint(); fade(); } else { A.u = null; } return; } kick();
    }
    function land(){ // the lines have landed: the result counts now
      var z = A.res; if(!z) return; A.res = null; var c = { 'new': 0, prot: 0, had: 0, stopped: 0 }; z.hits.forEach(function(h){ c[h.x === 'new' ? 'new' : h.x === 'prot' ? 'prot' : h.x === 'stopped' ? 'stopped' : 'had']++; }); c.n = z.hits.length; c.from = W.cases.length;
      W.s = z.s; W.cases = z.fresh; W.vis = 'R'; W.round++; W.news.push(z.fresh.length); W.tot += z.fresh.length; W.met = c; z.fresh.forEach(function(b){ A.pop[b] = 0; }); if(!z.fresh.length) W.over = true; if(W.over && !S.q) E[tab].dots.push({ x: X.prot(st().c, st().E), y: W.tot }); if(E[tab].dots.length > 60) E[tab].dots.shift(); words(); sync();
      if(!A.all || W.over) say(W.met.n ? statText() : 'The case met nobody.');
    }
    function done1(){ // the outbreak is over: what it showed
      if(!W.over) return; A.all = false; var left = 100 - W.tot, o = st(), c = X.count(W.s), t;
      if(!W.tot) t = R() > 1 ? 'The visitor infected nobody, by luck. R was above 1, so run it again.' : 'The visitor infected nobody. Each case makes less than one new case here.';
      else if(W.tot < 10 && X.rNow(o.r0, 100 - X.prot(o.c, o.E), o.q) > 1) t = 'It ended early, by luck, with ' + W.tot + ' infected. R was above 1, so another run may go far.';
      else t = 'It ended with ' + W.tot + ' of 100 infected' + (c.open ? ', although ' + c.open + ' could still catch it: R had fallen below 1.' : '.'); if(W.tot && c.open && R() >= 1) t = 'It ended with ' + W.tot + ' of 100 infected, when the last cases happened to infect nobody.';
      cause.take(t); say(t); sync(); refLater();
    }
    function two00(){ first(); var o = st(), k = X.many(luck, 200, 100 - X.prot(o.c, o.E), o.r0, o.q); if(A.u != null){ land(); A.u = null; A.all = false; if(W.over) done1(); } W.avg = k; k.x = X.prot(o.c, o.E); if(tab === 'stop'){ E.stop.dots = E.stop.dots.filter(function(d){ return !d.avg || d.x !== k.x; }); E.stop.dots.push({ x: k.x, y: k.avg, avg: true, lo: k.lo, hi: k.hi }); }
      A.many = K.reduced() ? null : 0; tour.did('many'); T.event('microbiology-tool-set', { tool: ID, what: 'many' }); if(A.many == null) tell200(); kick(); refLater(); }
    function tell200(){ var k = W.avg, t = 'In 200 outbreaks ' + num(k.avg, 0) + ' people were infected on average. ' + (k.small === 200 ? 'All stayed under 10.' : k.small ? k.small + (k.small === 1 ? ' stayed' : ' stayed') + ' under 10' + (k.small > 20 && k.small < 180 ? ', the others went far.' : '.') : 'None stayed under 10.'); cause.take(t); say(t); }

    /* ---- time */
    function busy(){ return A.u != null || A.many != null || Object.keys(A.pop).length > 0; }
    function kick(){ if(K.reduced()){ A.pop = {}; paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    var skip = 0;
    function tick(t){
      raf = 0; if(!G || stage.hidden || !seen || document.hidden || K.reduced()) return; raf = requestAnimationFrame(tick); var b = busy(); skip++; if(!b && skip % 3) return; // at rest the town only idles, at about 20 frames a second
      var dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016, graph = b; last = t; A.t += dt;
      if(A.u != null){ var u0 = A.u; A.u += dt / (A.all ? DUR * 0.6 : DUR); if(u0 < 0.6 && A.u >= 0.6) land(); if(A.u >= 1){ A.u = null; A.hits = null; if(W.over) done1(); else if(A.all) go1(); } }
      Object.keys(A.pop).forEach(function(i){ A.pop[i] += dt / 0.4; if(A.pop[i] >= 1) delete A.pop[i]; });
      if(A.many != null){ A.many += dt / 1.5; if(A.many >= 1){ A.many = null; tell200(); } }
      paint(!graph);
    }
    if(window.IntersectionObserver) new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) kick(); }).observe(scene);
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) kick(); });
    function fade(){ if(cv.animate) cv.animate([{ opacity: 0.35 }, { opacity: 1 }], 240); }

    /* ================================================================ layout */
    function kind(){ return !S.q ? 'town' : S.q.done && S.q.p.fin ? 'share' : S.q.p.show.kind; }
    function crowd(){ return /town|share|people|cards|table/.test(kind()); }
    function lowS(){ return window.innerWidth >= 620 && window.innerWidth < 1000 && window.innerHeight <= 540 && window.innerWidth > window.innerHeight; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 620, k = kind(), h;
      if(S.q){ var p = S.q.p.show; h = k === 'town' ? (ph ? 372 : 460) : k === 'share' || k === 'people' ? (ph ? 300 : 400) : k === 'time' ? 86 + p.rows.length * (ph ? 27 : 34) : k === 'tree' ? (ph ? 350 : 420) : k === 'dots' ? (ph ? 236 : 300) : k === 'table' ? 128 + p.rows.length * 46 : ph ? 260 : 340; scene.style.height = (lowS() ? Math.min(Math.max(250, h), vh - 12) : h) + 'px'; return; }
      if(lowS()){ scene.style.height = clamp(vh - 12, 316, 460) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - top - (ph ? 12 : 120)), ph ? 560 : 520, ph ? 660 : 700) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight(); var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, w = Math.round(scene.clientWidth), h = Math.round(scene.clientHeight); if(w < 240 || h < 120) return; if(!force && G && G.W === w && G.H === h) return;
      P = C[dark() ? 'dark' : 'light']; font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); [cv, cvs[1]].forEach(function(c){ c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; });
      var g = { W: w, H: h, nar: w < 600, low: lowS(), k: kind() }, ex = !S.q, live1 = g.k === 'town'; g.strip = live1 ? (g.nar || g.low ? 58 : 72) : 10;
      if(ex && g.nar){ g.tw = w; g.bh = 50; g.ph = clamp(h * 0.355, 190, 236); g.th = h - g.ph - g.bh; g.B = [6, g.th + 5, w - 12, g.bh - 8]; g.P = [6, g.th + g.bh, w - 12, g.ph - 6]; }
      else if(ex){ var pw = g.low ? clamp(w * 0.38, 250, 330) : clamp(w * 0.33, 262, 460); g.tw = w - pw; g.th = h; g.bh = g.low ? 92 : 116; g.P = [g.tw + 4, 10, pw - 14, h - g.bh - 22]; g.B = [g.tw + 4, h - g.bh - 6, pw - 14, g.bh - 4]; }
      else { g.tw = w; g.th = h; }
      g.sky = g.low ? 62 : g.nar ? (ex ? 94 : live1 ? 74 : 56) : clamp(g.th * 0.23, 84, 140); G = g; spots(); scenery();
      scene.classList.toggle('is-nar', g.nar); scene.classList.toggle('is-tiny', w < 350); scene.classList.toggle('is-low', g.low); g.stk = g.tw < 760; scene.classList.toggle('is-stk', g.stk && !g.low); scene.classList.toggle('is-tight', ex && !g.nar && g.B[2] < 370); btns.hidden = !ex; if(ex){ btns.style.cssText = 'left:' + g.B[0] + 'px;top:' + g.B[1] + 'px;width:' + g.B[2] + 'px;height:' + g.B[3] + 'px'; }
      stat.style.maxWidth = key.style.maxWidth = (g.tw - 12) + 'px'; key.style.right = (w - g.tw + 8) + 'px'; key.hidden = !live1 && (g.k !== 'share' || g.nar && !!S.q.done); stat.hidden = !ex;
      var x0 = 26, x1 = g.tw - 26, y = g.th - (g.nar || g.low ? 19 : 24), mx = Math.min(x1, x0 + 760), off = (x1 - mx) / 2; [dR, dV].forEach(function(d){ d.place([x0 + off, y, mx + off, y]); }); g.tr = [x0 + off, y, mx + off]; dR.hide(!ex || tab !== 'spread'); dV.hide(ex ? tab !== 'stop' : !live1); dV.input.disabled = !!(S.q && S.q.done); dV.el.classList.toggle('is-off', !!(S.q && S.q.done));
      sync(); words(); paint(); if(cue.active()) cue.place(); if(tour.active()) tour.place();
    }
    function spots(){ // where each person stands: rows, smaller toward the back
      if(!crowd()) return; var sh = S.q && S.q.p.show, n = sh && sh.kind === 'people' ? sh.n : 100, w = G.tw, y0 = G.sky + (G.nar || G.low ? 24 : 34), y1 = G.th - G.strip - (n === 100 && (G.nar || G.low) ? 5 : 12), h = y1 - y0, best = null, c;
      for(c = 5; c <= 25; c++){ var rows = Math.ceil(n / c), cg = (w - 16) / c, rg = h / rows, f = Math.min(rg * 1.5, cg * (n < 100 ? 2.2 : 2.45)); if(!best || f > best.f) best = { f: f, c: c, rows: rows, cg: cg, rg: rg }; }
      G.f = Math.min(best.f, n < 100 ? 150 : 104); G.sp = []; var ord = M.shuffle(M.rng(77), Array.from({ length: n }, function(_, i){ return i; })), k = 0;
      for(var r = 0; r < best.rows; r++){ var m = Math.min(best.c, n - k), t = best.rows > 1 ? r / (best.rows - 1) : 1, y = y0 + best.rg * (r + 1) - best.rg * 0.12, used = mix(0.9, 1, t), gap = (w - 16) * used / best.c, xs = w / 2 - gap * m / 2; for(var j = 0; j < m; j++, k++){ var id = ord[k]; G.sp[id] = { x: xs + gap * (j + 0.5 + (r % 2 ? 0.14 : -0.14)) + (rnd(id, 1) - 0.5) * gap * 0.2, y: y + (rnd(id, 2) - 0.5) * best.rg * 0.16, k: mix(0.82, 1, t), who: id % FACE.length }; } }
      G.sp.forEach(function(p, i){ p.i = i; }); if(!sh || sh.kind === 'town'){ var v = { x: G.nar ? 27 : 42, y: y1 + (G.nar || G.low ? 1 : 4), k: 1.04, who: 10, i: VIS }; G.sp.forEach(function(p){ if(p.x < v.x + G.f * 0.62 && p.y > v.y - G.f * 0.5) p.x += G.f * 0.36; }); G.sp[VIS] = v; }
      G.dr = G.sp.slice().sort(function(a, b){ return a.y - b.y; });
    }

    /* ---- sky, hills, houses, trees and the green the people stand on */
    function house(x, y, w, c, i){ var h = w * 0.62, o = '<g transform="translate(' + num(x, 1) + ' ' + num(y, 1) + ')"><path d="M0 0V' + -h + 'L' + w / 2 + ' ' + -h * 1.62 + 'L' + w + ' ' + -h + 'V0Z" fill="' + c[0] + '"/><path d="M' + w * 0.62 + ' 0V' + -h * 1.43 + 'L' + w + ' ' + -h + 'V0Z" fill="#000" opacity=".08"/><path d="M' + -w * 0.07 + ' ' + -h * 0.94 + 'L' + w / 2 + ' ' + -h * 1.72 + 'L' + w * 1.07 + ' ' + -h * 0.94 + 'L' + w * 1.07 + ' ' + -h * 1.08 + 'L' + w / 2 + ' ' + -h * 1.9 + 'L' + -w * 0.07 + ' ' + -h * 1.08 + 'Z" fill="' + c[1] + '"/>', k;
      o += '<rect x="' + w * 0.42 + '" y="' + -h * 0.5 + '" width="' + w * 0.17 + '" height="' + h * 0.5 + '" rx="1.5" fill="' + c[2] + '"/>'; [[0.13, 0.72], [0.7, 0.72], [0.4, 1.12]].forEach(function(q){ k = w * 0.18; o += '<rect x="' + w * q[0] + '" y="' + -h * q[1] + '" width="' + k + '" height="' + k * 0.95 + '" rx="1" fill="#BFDDF0" stroke="#fff" stroke-width="' + num(Math.max(1, w * 0.022), 1) + '"/>'; }); return o + '</g>'; }
    function scenery(){
      var w = G.tw, h = G.th, sky = G.sky, A1 = FX.art, o, i, n; if(!crowd()){ bg.innerHTML = ''; return; } var u = G.nar || G.low ? 40 : clamp(sky * 0.52, 46, 72), y = sky + 6;
      o = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg"><defs>' + A1.grad('olSky', [[0, '#8CC4EA'], [1, '#E4F3FB']]) + A1.grad('olGr', [[0, '#A9CF86'], [0.5, '#93C173'], [1, '#7DB061']]) + '</defs><rect width="' + w + '" height="' + (sky + 20) + '" fill="url(#olSky)"/>';
      o += A1.cloud(w * 0.16, sky * 0.5, u * 1.7, { i: 0, op: 0.9 }) + A1.cloud(w * 0.6, sky * 0.42, u * 2, { i: 2, op: 0.85 }) + '<path d="' + A1.ridge(-10, w + 10, sky - 3, sky * 0.34, 7, 3, h, true) + '" fill="#9CC79A"/><path d="' + A1.ridge(-10, w + 10, sky + 2, sky * 0.16, 9, 8, h, true) + '" fill="#86B97C"/>';
      o += '<rect y="' + sky + '" width="' + w + '" height="' + (h - sky) + '" fill="url(#olGr)"/>'; var CO = [['#F4E3C3', '#B4553C', '#6B4A2E'], ['#E9EEF2', '#4F6B80', '#A8452F'], ['#F2CDA9', '#7A4A35', '#33566B'], ['#DDE9D2', '#5B7A57', '#7A4A35'], ['#F7F1E3', '#96503B', '#2F5B66']]; n = Math.max(4, Math.round(w / (u * 2.05)));
      for(i = 0; i < n; i++){ var X0 = (i + 0.2) * w / n; o += house(X0, y, u * (0.92 + rnd(i, 4) * 0.2), CO[i % 5], i); o += A1.tree(X0 + u * 1.42, y + 2, u * (0.8 + rnd(i, 5) * 0.35), i % 3 === 1 ? 'pine' : 'oak', 1, i); }
      // a path across the green, and the pavement by the houses
      o += '<path d="M0 ' + (y + 1) + 'H' + w + 'v' + num(G.f * 0.1 + 5, 0) + 'H0Z" fill="#E6DCC4"/><path d="M' + w * 0.5 + ' ' + (y + 6) + 'C' + w * 0.42 + ' ' + (h * 0.55) + ' ' + w * 0.66 + ' ' + (h * 0.7) + ' ' + w * 0.52 + ' ' + h + 'H' + (w * 0.52 + G.f * 0.9) + 'C' + w * 0.8 + ' ' + (h * 0.7) + ' ' + w * 0.52 + ' ' + h * 0.55 + ' ' + (w * 0.5 + G.f * 0.45) + ' ' + (y + 6) + 'Z" fill="#E6DCC4" opacity=".75"/>';
      for(i = 0; i < 40; i++) o += '<path d="M' + num(rnd(i, 7) * w, 0) + ' ' + num(mix(y + 24, h, rnd(i, 8)), 0) + 'q1 -6 3 -7m-3 7q-1 -5 -3 -6" stroke="#5F9147" stroke-width="1.4" fill="none" opacity=".6"/>';
      if(G.k === 'town') o += '<rect y="' + (h - G.strip) + '" width="' + w + '" height="' + G.strip + '" fill="' + (dark() ? '#16232C' : '#F5F9F7') + '"/>';
      bg.innerHTML = o + '</svg>'; bg.style.width = w + 'px'; bg.style.height = h + 'px'; FX.live(bg);
    }

    /* ---- the rendered people, kept small enough to draw a hundred of them */
    var NAMES = FX.art.CROWD, FACE = NAMES.map(function(n){ return { n: n }; }), BASE = /href="([^"]*people\/)/.exec(FX.art.person(0, 0, 10, 0, { noShade: true }))[1], SZ = {}, KH = { child: 0.74, girl: 0.72, toddler: 0.55, female: 0.94, female2: 0.94, femaleold: 0.91 };
    FACE.forEach(function(q){ var im = new Image(); q.k = KH[q.n.split('-')[0]] || 1; im.onload = function(){ q.im = im; SZ = {}; clearTimeout(FACE.t); FACE.t = setTimeout(function(){ paint(); }, 30); }; im.src = BASE + q.n + '.webp'; });
    function face(w, h){ // one person at one height, scaled down in halves so that it stays smooth
      var q = FACE[w], H = Math.round(h * q.k * dpr), id = w + ':' + H; if(!q.im) return null; if(SZ[id]) return SZ[id]; var a = q.im, W0 = a.width, H0 = a.height; while(H0 > H * 2){ var b = document.createElement('canvas'); b.width = Math.round(W0 / 2); b.height = Math.round(H0 / 2); var c = b.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, b.width, b.height); a = b; W0 = b.width; H0 = b.height; }
      var d = document.createElement('canvas'); d.width = Math.max(1, Math.round(H * q.im.width / q.im.height)); d.height = H; var e = d.getContext('2d'); e.imageSmoothingQuality = 'high'; e.drawImage(a, 0, 0, d.width, H); return (SZ[id] = d); }
    function at(p){ if(K.reduced() || S.q && G.k !== 'town') return [p.x, p.y]; var t = A.t * (0.35 + rnd(p.i, 5) * 0.25) + rnd(p.i, 6) * 6.28, r = G.f * 0.055; return [p.x + Math.sin(t) * r * 1.6, p.y + Math.sin(t * 2) * r * 0.4]; }

    /* ================================================================ paint */
    function txt(c, x, y, t, o){ c.font = (o.w || 800) + ' ' + (o.s || 13) + 'px ' + font; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if(o.halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = o.halo; c.strokeText(t, x, y); } c.fillStyle = o.fg || P.ink; c.fillText(t, x, y); }
    function wid(c, t, sz, w){ c.font = (w || 800) + ' ' + sz + 'px ' + font; return c.measureText(t).width; }
    function fit(c, t, sz, w, max){ while(sz > 11 && wid(c, t, sz, w) > max) sz -= 0.5; return sz; }
    function rr(c, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function virus(c, x, y, r, a){ c.save(); c.translate(x, y); c.rotate(a || 0); c.lineWidth = Math.max(1.4, r * 0.3); c.lineCap = 'round'; c.strokeStyle = '#FFF4EC'; c.beginPath(); c.arc(0, 0, r * 1.55, 0, 7); c.fillStyle = '#FFF4EC'; c.fill(); c.strokeStyle = CASE; for(var i = 0; i < 8; i++){ var q = i * 0.785; c.beginPath(); c.moveTo(Math.cos(q) * r * 0.8, Math.sin(q) * r * 0.8); c.lineTo(Math.cos(q) * r * 1.35, Math.sin(q) * r * 1.35); c.stroke(); } c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = CASE; c.fill(); c.restore(); }
    function shieldP(c, x, y, r){ c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + r * 0.5, y - r * 0.72, x + r * 0.86, y - r * 0.7); c.quadraticCurveTo(x + r * 0.95, y + r * 0.45, x, y + r * 1.05); c.quadraticCurveTo(x - r * 0.95, y + r * 0.45, x - r * 0.86, y - r * 0.7); c.quadraticCurveTo(x - r * 0.5, y - r * 0.72, x, y - r); c.closePath(); }
    function shield(c, x, y, r, whole){ shieldP(c, x, y, r); c.fillStyle = whole ? PROT : '#FFFFFF'; c.fill(); c.lineWidth = Math.max(1.3, r * 0.22); c.strokeStyle = whole ? '#FFFFFF' : PROT; c.stroke(); c.lineCap = 'round'; c.lineJoin = 'round'; if(whole){ c.beginPath(); c.moveTo(x - r * 0.36, y); c.lineTo(x - r * 0.06, y + r * 0.32); c.lineTo(x + r * 0.42, y - r * 0.3); c.stroke(); } else { c.beginPath(); c.moveTo(x - r * 0.06, y - r * 0.85); c.lineTo(x + r * 0.22, y - r * 0.25); c.lineTo(x - r * 0.2, y + r * 0.2); c.lineTo(x + r * 0.06, y + r * 0.9); c.stroke(); } }
    function tick0(c, x, y, r){ c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = REC; c.fill(); c.lineWidth = Math.max(1.2, r * 0.24); c.strokeStyle = '#fff'; c.stroke(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * 0.42, y + r * 0.04); c.lineTo(x - r * 0.08, y + r * 0.38); c.lineTo(x + r * 0.46, y - r * 0.32); c.stroke(); }
    function person(c, p, state, o){
      o = o || {}; var q = o.xy || at(p), x = q[0], y = q[1], h = (o.h || G.f) * p.k, im = face(p.who, h), H = h * FACE[p.who].k, pop = A.pop[p.i] == null ? 1 : A.pop[p.i], big = 1 + 0.5 * Math.sin(Math.PI * pop) * (pop < 1 ? 1 : 0), rx = h * 0.27, ry = h * 0.09, br = clamp(h * 0.125, 5.4, 15) * (pop < 1 ? mix(0.3, 1, pop) * big : 1);
      if(o.part !== 2){ c.beginPath(); c.ellipse(x, y - h * 0.01, rx, ry, 0, 0, 7); if(state === 'I'){ c.fillStyle = 'rgba(217,72,15,.36)'; c.fill(); c.lineWidth = Math.max(2, h * 0.045); c.strokeStyle = CASE; c.stroke(); } else { c.fillStyle = state === 'R' ? 'rgba(23,118,107,.42)' : state === 'P' ? 'rgba(47,95,168,.42)' : 'rgba(14,30,24,.2)'; c.fill(); }
      if(state === 'I' && o.iso){ c.save(); c.setLineDash([5, 4]); c.lineWidth = 2; c.strokeStyle = '#0B1B33'; c.beginPath(); c.ellipse(x, y - h * 0.01, rx * 1.65, ry * 1.8, 0, 0, 7); c.stroke(); c.restore(); }
      if(im) c.drawImage(im, x - im.width / dpr / 2, y - H, im.width / dpr, H); if(p.i === VIS){ var b = h * 0.17; c.fillStyle = '#8A4B2A'; rr(c, x - h * 0.33, y - b * 1.15, b * 1.25, b * 1.1, 2); c.fill(); c.strokeStyle = '#4E2814'; c.lineWidth = 1.4; c.stroke(); c.beginPath(); c.arc(x - h * 0.33 + b * 0.62, y - b * 1.15, b * 0.26, Math.PI, 0); c.stroke(); } }
      if(o.part === 1 || o.bare) return; var bx = x + h * 0.17, by = y - H * 0.93; // badges come after all the people, so nobody stands in front of one
     
      if(state === 'I') virus(c, bx, by, br * 0.78, A.t * 0.6 + p.i); else if(state === 'P') shield(c, x + h * 0.13, y - H * 0.56, br * 1.1, true); else if(state === 'F') shield(c, x + h * 0.13, y - H * 0.56, br * 1.1, false); else if(state === 'R') tick0(c, bx, by, br * 0.86);
    }
    function chest(p){ var q = at(p), h = G.f * p.k * FACE[p.who].k; return [q[0], q[1] - h * 0.6]; }
    function meetings(c){ // a line from each case to each person it meets
      var L = A.hits; if(A.u == null || !L) return; var u = A.u, many = L.length > 90 ? 0.55 : 1, i; L.forEach(function(h){ var a = chest(G.sp[h.a]), b = chest(G.sp[h.b]), f = ease(seg(u, h.d * 0.14, 0.42 + h.d * 0.14)), out = 1 - seg(u, 0.72, 0.95), col = h.x === 'new' ? CASE : h.x === 'prot' ? PROT : h.x === 'stopped' ? '#0B1B33' : '#3F6F68'; if(f <= 0 || out <= 0) return;
        if(h.x === 'stopped'){ var dd = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = Math.min(0.5, G.f * 0.55 / dd); b = [mix(a[0], b[0], m), mix(a[1], b[1], m)]; }
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.16 - 6, n = L.length > 60 ? 7 : 12, j, x = a[0], y = a[1]; c.globalAlpha = out * many * (h.x === 'new' ? 1 : 0.8); c.lineWidth = h.x === 'new' ? 2.6 : 1.8; c.strokeStyle = col; if(h.x !== 'new' && L.length < 60) c.setLineDash([5, 4]); c.beginPath(); c.moveTo(x, y); for(j = 1; j <= n; j++){ var t = f * j / n, v = 1 - t; x = v * v * a[0] + 2 * v * t * mx + t * t * b[0]; y = v * v * a[1] + 2 * v * t * my + t * t * b[1]; c.lineTo(x, y); } c.stroke(); c.setLineDash([]);
        if(f < 1){ c.globalAlpha = 1; virus(c, x, y, G.f > 60 ? 4.6 : 3.4, u * 6); } else if(u < 0.72){ var z = seg(u, 0.44 + h.d * 0.1, 0.72); c.globalAlpha = 1 - z; c.lineWidth = 2.4; c.beginPath(); if(h.x === 'stopped'){ c.moveTo(x - 5, y - 5); c.lineTo(x + 5, y + 5); c.moveTo(x + 5, y - 5); c.lineTo(x - 5, y + 5); c.globalAlpha = 1; } else c.arc(x, y, 5 + z * G.f * 0.24, 0, 7); c.stroke(); } c.globalAlpha = 1; });
    }
    function town(c){ var iso = st().q > 0 && G.k === 'town'; G.dr.forEach(function(p){ if(p.i !== VIS) person(c, p, W.s[p.i], { iso: iso, part: 1 }); }); if(G.sp[VIS]) person(c, G.sp[VIS], W.vis, { iso: iso, part: 1 }); G.dr.forEach(function(p){ if(p.i !== VIS) person(c, p, W.s[p.i], { part: 2 }); }); if(G.sp[VIS]) person(c, G.sp[VIS], W.vis, { part: 2 }); meetings(c); if(G.sp[VIS] && !W.round && A.u == null && !cue.active()){ var v = G.sp[VIS]; txt(c, Math.max(v.x, 32), v.y - G.f * 1.28, 'visitor', { s: 13, w: 900, fg: '#0B1B33', halo: 'rgba(255,255,255,.92)' }); } }
    function strip(c){ if(G.k !== 'town') return; var o = st(), y = G.th - G.strip + (G.nar || G.low ? 13 : 17), z = G.nar || G.low ? 13.5 : 17, ex = !S.q, t = ex && tab === 'spread' ? 'Each case meets ' + num(o.r0) + (o.r0 === 1 ? ' person' : ' people') + ' (R₀)' : 'Vaccinated: ' + Math.round(o.c) + ' of 100' + (ex ? ', protected: ' + X.prot(o.c, o.E) : ''); txt(c, G.tr[0] - 12, y, t, { al: 'left', s: fit(c, t, z, 900, G.tw - 30), w: 900 }); }

    /* ---- R now, on a scale with a notch at 1 */
    function gauge(c, x, y, w){ var r = R(), col = r > 1.0001 ? P.bar : P.prot, z = G.nar || G.low || w < 300 ? 20 : 27, t = 'R now: ' + num(r), wd = r > 1.0001 ? 'it can grow' : r > 0.9999 ? 'on the edge' : 'it fades'; txt(c, x, y + z * 0.55, t, { al: 'left', s: z, w: 900, fg: col }); txt(c, x + w, y + z * 0.6, wd, { al: 'right', s: z < 27 ? 13.5 : 16, w: 900, fg: col });
      var by = y + z * 1.35, bh = G.nar || G.low ? 8 : 11, mx = Math.max(2, st().r0), k = clamp(r / mx, 0, 1); rr(c, x, by, w, bh, bh / 2); c.fillStyle = P.grid; c.fill(); if(k > 0.004){ rr(c, x, by, Math.max(bh, w * k), bh, bh / 2); c.fillStyle = col; c.fill(); } var nx = x + w / mx; c.fillStyle = P.ink; c.fillRect(nx - 1.5, by - 4, 3, bh + 8); txt(c, nx + 5, by + bh + 10, 'R = 1', { s: 13, w: 900, al: 'left' }); return by + bh + (G.nar || G.low ? 19 : 26); }
    function panel(c){ // right (below on a phone): R, then the graph
      var p = G.P, x = p[0], y = p[1], w = p[2], h = p[3], pad = G.nar || G.low ? 10 : 16; c.save(); c.shadowColor = 'rgba(8,24,40,.25)'; c.shadowBlur = 10; c.shadowOffsetY = 2; rr(c, x, y, w, h, 14); c.fillStyle = P.card; c.fill(); c.restore(); rr(c, x, y, w, h, 14); c.lineWidth = 1.4; c.strokeStyle = P.edge; c.stroke();
      var y0 = gauge(c, x + pad, y + pad * 0.7, w - 2 * pad); if(tab === 'spread') rounds(c, x + pad, y0, w - 2 * pad, y + h - y0 - 6); else dots(c, x + pad, y0, w - 2 * pad, y + h - y0 - 6); }
    function nice(v){ var L = [4, 6, 10, 20, 30, 40, 50, 60, 80, 100], i; for(i = 0; i < L.length; i++) if(v <= L[i]) return L[i]; return 100; }
    function frame(c, x, y, w, h, title, xt, ym){ var sm = G.nar || G.low, z = sm ? 13 : 15; txt(c, x, y + z * 0.6, title, { al: 'left', s: fit(c, title, z, 900, w), w: 900 }); var g = { x0: x + 30, x1: x + w - 4, y0: y + z + (sm ? 9 : 16), y1: y + h - (sm ? 32 : 38) }; c.lineWidth = 1; [0, 0.5, 1].forEach(function(k){ var yy = mix(g.y1, g.y0, k); c.strokeStyle = k ? P.grid : P.edge; c.beginPath(); c.moveTo(g.x0, yy); c.lineTo(g.x1, yy); c.stroke(); txt(c, g.x0 - 6, yy, num(ym * k, 1), { al: 'right', s: 12.5, w: 700, fg: P.mut }); }); txt(c, (g.x0 + g.x1) / 2, g.y1 + (sm ? 24 : 30), xt, { s: 13, w: 800, fg: P.mut }); g.Y = function(v){ return mix(g.y1, g.y0, v / ym); }; return g; }
    function rounds(c, x, y, w, h){
      var k = W.avg, mx = Math.max.apply(null, [4].concat(W.news)), len = Math.max(8, W.news.length), n = k ? (A.many == null ? 200 : Math.floor(200 * A.many)) : 0, i, j; if(k){ k.runs.forEach(function(o){ mx = Math.max(mx, Math.max.apply(null, o.news)); }); len = Math.max(len, Math.min(40, k.runs.map(function(o){ return o.news.length; }).sort(function(a, b){ return a - b; })[190])); }
      var ym = nice(mx), g = frame(c, x, y, w, h, 'New cases in each round', 'round', ym), bw = (g.x1 - g.x0) / len, sx = function(r){ return g.x0 + bw * (r - 0.5); }, stp = len > 24 ? 10 : len > 12 ? 5 : len > 9 && bw < 22 ? 2 : 1;
      for(i = stp === 1 ? 1 : stp; i <= len; i += stp) txt(c, sx(i), g.y1 + 11, String(i), { s: 12.5, w: 700, fg: P.mut });
      W.news.slice(0, len).forEach(function(v, r){ var b = Math.min(bw * 0.72, 34), top = g.Y(v), fresh1 = r === W.news.length - 1 && A.u != null && !A.res ? ease(seg(A.u, 0.6, 0.85)) : 1; if(v){ c.fillStyle = P.bar; rr(c, sx(r + 1) - b / 2, mix(g.y1, top, fresh1), b, (g.y1 - top) * fresh1, 3); c.fill(); } if(bw > 17 || W.news.length < 12) txt(c, sx(r + 1), mix(g.y1, top, fresh1) - 8, String(v), { s: 12.5, w: 900, halo: P.card }); });
      if(!k){ if(!W.news.length) txt(c, (g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2, 'No round yet', { s: 14, w: 700, fg: P.mut }); return; } c.save(); c.beginPath(); c.rect(g.x0, g.y0 - 4, g.x1 - g.x0, g.y1 - g.y0 + 6); c.clip(); c.lineWidth = 1; c.strokeStyle = P.run; for(i = 0; i < n; i++){ c.beginPath(); for(j = 0; j < Math.min(len, k.runs[i].news.length); j++){ var yy = g.Y(k.runs[i].news[j]); if(j) c.lineTo(sx(j + 1), yy); else c.moveTo(sx(1), yy); } c.stroke(); }
      if(n >= 200){ c.lineWidth = 3; c.strokeStyle = P.avg; c.beginPath(); for(j = 0; j < len; j++){ var v = g.Y(k.mean[j] || 0); if(j) c.lineTo(sx(j + 1), v); else c.moveTo(sx(1), v); } c.stroke(); } c.restore();
      txt(c, g.x1, g.y0 + 2, n < 200 ? n + ' outbreaks' : 'bold: average of 200', { al: 'right', s: 13, w: 900, halo: P.card });
    }
    function dots(c, x, y, w, h){
      var o = st(), t = X.threshold(o.r0, o.q) * 100, g = frame(c, x, y, w, h, w < 300 ? 'Infected in the end' : 'People infected in the end', 'protected people', 100), sx = function(v){ return mix(g.x0 + 5, g.x1 - 5, v / 100); }, now1 = X.prot(o.c, o.E), k = A.many == null ? 1 : A.many;
      [0, 25, 50, 75, 100].forEach(function(v){ txt(c, sx(v), g.y1 + 11, String(v), { s: 12.5, w: 700, fg: P.mut }); }); if(t > 0){ c.fillStyle = P.zone; c.fillRect(sx(t), g.y0, sx(100) - sx(t), g.y1 - g.y0); c.lineWidth = 2; c.strokeStyle = P.prot; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(sx(t), g.y0); c.lineTo(sx(t), g.y1); c.stroke(); c.setLineDash([]); }
      c.lineWidth = 1.5; c.strokeStyle = P.grid; c.beginPath(); c.moveTo(sx(now1), g.y0); c.lineTo(sx(now1), g.y1); c.stroke(); c.beginPath(); c.moveTo(sx(now1) - 6, g.y1 + 1); c.lineTo(sx(now1) + 6, g.y1 + 1); c.lineTo(sx(now1), g.y1 - 8); c.closePath(); c.fillStyle = P.ink; c.fill();
      o.dots.forEach(function(d){ if(d.avg) return; c.beginPath(); c.arc(sx(d.x), g.Y(d.y), 4.6, 0, 7); c.fillStyle = P.dot; c.globalAlpha = 0.72; c.fill(); c.globalAlpha = 1; c.lineWidth = 1; c.strokeStyle = P.card; c.stroke(); }); o.dots.forEach(function(d){ if(!d.avg) return; if(A.many != null && W.avg && d.x === W.avg.x){ c.fillStyle = P.dot; c.globalAlpha = 0.3; W.avg.runs.slice(0, Math.floor(200 * k)).forEach(function(q, i){ c.beginPath(); c.arc(sx(d.x) + (rnd(i, 2) - 0.5) * 9, g.Y(q.total), 2.4, 0, 7); c.fill(); }); c.globalAlpha = 1; return; } c.lineWidth = 2; c.strokeStyle = P.avg; c.beginPath(); c.moveTo(sx(d.x), g.Y(d.lo)); c.lineTo(sx(d.x), g.Y(d.hi)); c.stroke(); var yy = g.Y(d.y); c.save(); c.translate(sx(d.x), yy); c.rotate(0.785); c.fillStyle = P.avg; c.fillRect(-5.5, -5.5, 11, 11); c.lineWidth = 1.5; c.strokeStyle = P.card; c.strokeRect(-5.5, -5.5, 11, 11); c.restore(); });
      if(t > 0){ var lb = 'R = 1 at ' + num(t, 0), wl = wid(c, lb, 13, 900), lx = clamp(t > 55 ? sx(t) - wl - 6 : sx(t) + 6, g.x0, g.x1 - wl); txt(c, lx, g.y0 + 7, lb, { al: 'left', s: 13, w: 900, fg: P.prot, halo: P.card }); }
      if(!o.dots.length) txt(c, (g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2 + 8, 'Each outbreak adds a dot', { s: 13.5, w: 700, fg: P.mut, halo: P.card }); else if(o.dots.some(function(d){ return d.avg; }) && A.many == null) txt(c, x + w, g.y0 - (G.nar || G.low ? 14 : 20), w < 300 ? '◆ average' : '◆ average of 200', { al: 'right', s: 12.5, w: 800, fg: P.mut, halo: P.card });
    }

    /* ---- pictures of the problems */
    function sheet(c){ var m = G.nar ? 6 : 14; rr(c, m, m, G.W - 2 * m, G.H - 2 * m, 14); c.fillStyle = P.card; c.fill(); c.lineWidth = 1.4; c.strokeStyle = P.edge; c.stroke(); return m; }
    function timeP(c, p){ var m = sheet(c), lx = m + (G.nar ? 30 : 56), x0 = lx + 6, x1 = G.W - m - 14, y0 = m + 36, y1 = G.H - m - 14, n = p.rows.length, rh = Math.min((y1 - y0) / n, 84), dw = (x1 - x0) / p.days, d, i; y1 = y0 + rh * n;
      if(p.win){ c.fillStyle = P.zone; c.fillRect(x0 + dw * (p.win[0] - 1), y0 - 4, dw * (p.win[1] - p.win[0] + 1), y1 - y0 + 8); } if(p.day){ c.fillStyle = P.zone; c.fillRect(x0 + dw * (p.day - 1), y0 - 4, dw, y1 - y0 + 8); } for(d = 0; d <= p.days; d++){ c.strokeStyle = P.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + dw * d, y0 - 2); c.lineTo(x0 + dw * d, y1 + 2); c.stroke(); if(d < p.days) txt(c, x0 + dw * (d + 0.5), y0 - 14, String(d + 1), { s: G.nar ? 12 : 14, w: 800, fg: p.day === d + 1 || p.win && d + 1 >= p.win[0] && d + 1 <= p.win[1] ? P.ink : P.mut }); } txt(c, m + 8, y0 - 14, 'Day', { al: 'left', s: G.nar ? 12 : 14, w: 900 });
      for(i = 0; i < n; i++){ var q = p.rows[i], yy = y0 + rh * (i + 0.5), a = Math.max(q[0], 1), b = Math.min(q[1], p.days), X0 = x0 + dw * (a - 1) + 2, X1 = x0 + dw * b - 2, bh = Math.min(rh * 0.56, 22); person(c, { i: i, k: 1, who: (i * 4 + 1) % FACE.length }, 'S', { xy: [m + (G.nar ? 17 : 34), yy + rh * 0.46], h: rh * 0.94, bare: true }); c.fillStyle = P.bar; c.beginPath(); var l = q[0] < 1, r = q[1] > p.days; if(l){ c.moveTo(X0 + 7, yy - bh / 2); c.lineTo(X0 - 3, yy); c.lineTo(X0 + 7, yy + bh / 2); } else { c.moveTo(X0 + 4, yy - bh / 2); c.arcTo(X0, yy - bh / 2, X0, yy, 4); c.arcTo(X0, yy + bh / 2, X0 + 4, yy + bh / 2, 4); } if(r){ c.lineTo(X1 - 7, yy + bh / 2); c.lineTo(X1 + 3, yy); c.lineTo(X1 - 7, yy - bh / 2); } else { c.arcTo(X1, yy + bh / 2, X1, yy, 4); c.arcTo(X1, yy - bh / 2, X1 - 4, yy - bh / 2, 4); } c.closePath(); c.fill(); var hit = S.q.done && (p.win ? q[0] >= p.win[0] && q[0] <= p.win[1] : p.day ? q[0] <= p.day && q[1] >= p.day : false); if(hit) tick0(c, p.win ? X0 + 9 : x0 + dw * (p.day - 0.5), yy, Math.min(9, bh * 0.5)); } }
    function treeP(c, p){ var m = sheet(c), z = p.sizes, st0 = [0, 1, 1 + z[1], 1 + z[1] + z[2]], top = m + 10, rowH = (G.H - 2 * m - 16) / 4, lab = G.nar ? 62 : 96, wd = G.W - 2 * m - lab - 12, mxn = Math.max.apply(null, z), h = Math.min(rowH * 0.66, wd / mxn * 1.9, 92), pos = [], i, r, k; for(r = 0; r < 4; r++) for(k = 0; k < z[r]; k++) pos.push([m + lab + wd * (k + 0.5) / z[r], top + rowH * r + h + 2]);
      for(r = 0; r < 4; r++){ if(r % 2 === 0){ c.fillStyle = P.zone; c.fillRect(m + 2, top + rowH * r - 3, G.W - 2 * m - 4, rowH); } txt(c, m + 9, top + rowH * r + h * 0.45, 'Round ' + r, { al: 'left', s: G.nar ? 13 : 16, w: 900 }); txt(c, m + 9, top + rowH * r + h * 0.45 + 18, z[r] + (z[r] === 1 ? ' case' : ' cases'), { al: 'left', s: G.nar ? 12.5 : 14, w: 700, fg: P.mut }); }
      for(i = 1; i < pos.length; i++){ var a = pos[p.par[i]], b = pos[i], y0 = a[1] + 4, y1 = b[1] - h - 2, ang; c.strokeStyle = P.bar; c.lineWidth = 2.2; c.beginPath(); c.moveTo(a[0], y0); c.bezierCurveTo(a[0], (y0 + y1) / 2, b[0], (y0 + y1) / 2, b[0], y1 - 4); c.stroke(); c.fillStyle = P.bar; c.beginPath(); c.moveTo(b[0], y1 + 3); c.lineTo(b[0] - 5, y1 - 6); c.lineTo(b[0] + 5, y1 - 6); c.fill(); }
      pos.forEach(function(q, j){ person(c, { i: j, k: 1, who: (j * 7) % FACE.length }, 'S', { xy: q, h: h, bare: true }); }); }
    function dotsP(c, p){ var m = sheet(c), x0 = m + 20, x1 = G.W - m - 20, y1 = G.H - m - 44, sx = function(v){ return mix(x0, x1, v / 100); }, r = clamp((x1 - x0) / 60, 6, 13), seat = [], T0 = p.tot.slice().sort(function(a, b){ return a - b; }); c.fillStyle = P.zone; c.fillRect(x0 - r, m + 14, sx(9.5) - x0 + r, y1 - m - 14); c.strokeStyle = P.prot; c.lineWidth = 1.6; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(sx(9.5), m + 14); c.lineTo(sx(9.5), y1); c.stroke(); c.setLineDash([]); txt(c, sx(9.5) + 6, m + 24, 'under 10 is left of this line', { al: 'left', s: 13, w: 800, fg: P.prot }); c.strokeStyle = P.edge; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0 - r, y1); c.lineTo(x1, y1); c.stroke(); [0, 10, 20, 40, 60, 80, 100].forEach(function(v){ txt(c, sx(v), y1 + 14, String(v), { s: 13, w: 700, fg: P.mut }); }); txt(c, (x0 + x1) / 2, y1 + 33, 'people infected in the whole outbreak', { s: 13.5, w: 800, fg: P.mut });
      var mL = Math.floor((y1 - m - 40) / (2 * r + 1)); T0.forEach(function(v){ var x = sx(v), lv = 0; if(v < 10) x = Math.min(x, sx(9.5) - r - 1); while(seat.some(function(q){ return q[1] === lv && Math.abs(q[0] - x) < 2 * r; })) lv++; if(lv >= mL) lv = mL; seat.push([x, lv]); c.beginPath(); c.arc(x, y1 - r - 2 - lv * (2 * r + 1), r - 0.5, 0, 7); c.fillStyle = P.dot; c.fill(); }); if(p.mean != null){ var u = sx(p.mean); c.strokeStyle = P.avg; c.lineWidth = 2.5; c.beginPath(); c.moveTo(u, m + 42); c.lineTo(u, y1); c.stroke(); txt(c, u, m + 40, 'average ' + num(p.mean, 0), { s: 13.5, w: 900, halo: P.card }); } }
    function htmlCard(){ var p = S.q && S.q.p.show, k = S.q && kind(); card.hidden = !(k === 'table' || k === 'cards' || k === 'share'); card.className = 'ol-card is-' + k; if(card.hidden){ card.innerHTML = ''; return; } if(k === 'table') card.innerHTML = '<table><thead><tr>' + p.head.map(function(h){ return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + p.rows.map(function(r){ return '<tr>' + r.map(function(v, i){ return i ? '<td>' + v + '</td>' : '<th scope="row">' + v + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; else if(k === 'cards') card.innerHTML = p.items.map(function(q){ return '<span class="ol-it"><b>' + q[1] + '</b><i>' + q[0] + '</i></span>'; }).join(''); else if(S.q.done && S.q.p.fin) { var o = S.q.st; card.innerHTML = '<b>R is ' + num(X.rNow(o.r0, 100 - X.prot(o.c, o.E), o.q)) + '</b> <span>' + (o.E < 100 ? o.c + ' of 100 vaccinated, ' + X.prot(o.c, o.E) + ' protected' : o.c + ' of 100 protected') + '</span>'; } else card.innerHTML = '<b>' + R0h + ' = ' + p.r0 + '</b>' + (p.prot ? ' <span>' + p.prot + ' of 100 protected</span>' : ''); }

    function paint(town1){
      if(!G || !W) return; var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, G.W, G.H); if(crowd()) town(c); if(town1) return; c = cx2; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, G.W, G.H); strip(c); if(!S.q){ panel(c); return; } var p = S.q.p.show; if(p.kind === 'time') timeP(c, p); else if(p.kind === 'tree') treeP(c, p); else if(p.kind === 'dots') dotsP(c, p); }

    /* ---- words */
    function statText(){ var m = W.met; if(!m) return ''; if(!m.n) return (m.from === 1 ? 'The case met nobody' : 'The ' + m.from + ' cases met nobody') + ' who counts'; var L = []; if(m['new']) L.push(m['new'] + ' caught it'); if(m.prot) L.push(m.prot + ' protected'); if(m.had) L.push(m.had + ' had it already'); if(m.stopped) L.push(m.stopped + ' stopped by isolation'); return X.pl(m.from, 'case') + ', ' + X.pl(m.n, 'meeting') + ': ' + L.join(', '); }
    function words(){
      if(!W) return; stat.innerHTML = W.round ? '<b>Round ' + W.round + '</b><span class="ol-tot">' + W.tot + ' of 100 infected so far</span><span class="ol-met">' + statText() + '</span>' : '<b>A visitor brings an infection</b>';
      var o = st(), cn = G && G.nar ? 'case' : 'case now', K1 = [['S', 'can catch it'], ['I', cn], ['R', 'recovered']]; if(tab === 'stop' && !S.q || S.q) K1 = (S.q && kind() !== 'town' ? [] : S.q ? [['I', cn]] : K1.slice(1)).concat([['P', 'protected']]).concat(o.E < 100 && o.c ? [['F', G && G.stk ? 'not protected' : 'vaccinated, not protected']] : []); key.innerHTML = K1.map(function(k){ return '<span class="is-' + k[0] + '"><i></i>' + k[1] + '</span>'; }).join('');
      if(G && !G.stk) stat.style.maxWidth = Math.max(200, G.tw - (key.offsetWidth || 0) - 28) + 'px'; if(!S.q) cause.set(X.chain(o.r0, open(), o.q)); aria();
    }
    function aria(){ var o = st(), t, c, p = S.q && S.q.p.show; if(!S.q || p.kind === 'town'){ c = X.count(W.s); t = 'A town of 100 people. ' + (S.q ? Math.round(o.c) + ' are vaccinated.' : (o.c ? Math.round(o.c) + ' are vaccinated and ' + c.P + ' protected. ' : '') + 'After round ' + W.round + ': ' + X.pl(W.cases.length, 'case') + ' now, ' + W.tot + ' infected so far, ' + c.open + ' can still catch it.' + (S.q ? '' : ' R now is ' + num(R()) + '.') + (W.news.length ? ' New cases by round: ' + W.news.join(', ') + '.' : '')); }
      else if(p.kind === 'people') t = p.n + ' people, ' + p.ill + ' of them marked as ill.'; else if(p.kind === 'time') t = 'Bars of illness for ' + p.rows.length + ' people. ' + p.rows.map(function(r, i){ return 'Person ' + (i + 1) + ': ' + (r[0] < 1 ? 'before day 1' : 'day ' + r[0]) + ' to ' + (r[1] > p.days ? 'after day ' + p.days : 'day ' + r[1]); }).join('; ') + '.'; else if(p.kind === 'tree') t = 'A chain of cases: ' + p.sizes.map(function(n, i){ return X.pl(n, 'case') + ' in round ' + i; }).join(', ') + '.'; else if(p.kind === 'dots') t = 'People infected in 20 runs: ' + p.tot.slice().sort(function(a, b){ return a - b; }).join(', ') + '.'; else if(p.kind === 'share') t = 'A town of 100 people, ' + X.count(W.s).P + ' of them protected.'; else t = 'The numbers of the problem.'; cv.setAttribute('aria-label', t); }
    function sync(){ if(!W) return; bNext.querySelector('.is-lg').textContent = bNext.querySelector('.is-sh').textContent = W.over ? 'New outbreak' : 'Next round'; bNext.setAttribute('aria-label', W.over ? 'New outbreak' : 'Next round'); bAgain.disabled = !W.round && !E[tab].dots.length && !W.avg; }
    function paintCtl(){ var o = E[tab]; gDis.value(o.r0); gEff.value(o.E); gIso.value(o.q); gEff.el.hidden = gIso.el.hidden = tab !== 'stop'; dR.value(Math.max(0, X.R0S.indexOf(o.r0))); if(!S.q) dV.value(o.c); }
    function narrow(){ return window.innerWidth < 1000; }
    function first(){ cue.hide(true); }

    /* ---- cue, tour, "?" */
    function mid(n, dy){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.top - z.top) / k + (dy || 0)]; }
    var cue = K.cue(layer, { key: 'mbi-ol-next', text: 'Let the visitor meet people', side: 'above', at: function(){ return mid(bNext, 4); } });
    var tour = K.tour({ key: 'mbi-ol', label: 'Show me how', steps: [
      { id: 'next', text: 'Press “Next round”. Each case meets some people. A line ends in a new case, at a shield, or at someone who had it.', target: function(){ return bNext; } },
      { id: 'many', text: 'One outbreak can be luck. “200 outbreaks” shows what happens on average.', target: function(){ return bMany; } },
      { id: 'vac', text: 'In “What stops it”, drag “Vaccinated” until R falls below 1. Then run it.', target: function(){ return tab === 'stop' ? dV.el.querySelector('.tk2-knob') : tabs.el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); head.purpose(PURP[v]); fresh(); paintCtl(); G = null; layout(true); kick(); refHtml(); say(PURP[v]); T.event('microbiology-tool-mode', { tool: ID, mode: v }); }
    var ref = el('div', 'ol-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var o = '', f = '<h3 class="ls-title-l">The formulas</h3><p>R = ' + R0h + ' × share that can still catch it. Isolation takes its part off that.</p><p>Herd immunity threshold = 1 − 1/' + R0h + '. That share has to be immune.</p><p>Share to vaccinate = threshold / share in whom the vaccine works.</p><p>Attack rate = people who fell ill / everyone exposed.</p>'; if(S.q){ ref.innerHTML = f; return; }
      o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>'; if(W.news.length) o += '<h3 class="ls-title-l">This outbreak so far</h3>' + T.dataTable(['Round', 'New cases'], W.news.map(function(v, i){ return [String(i + 1), String(v)]; }), W.tot + ' of 100 people infected.');
      if(W.avg) o += '<p>200 outbreaks with these settings: ' + num(W.avg.avg, 0) + ' people infected on average, ' + W.avg.small + ' of 200 stayed under 10. The middle 80% ran from ' + W.avg.lo + ' to ' + W.avg.hi + '.</p>';
      ref.innerHTML = o + '<h3 class="ls-title-l">Reading the picture</h3><p>One round is one step of the chain: every case meets people, then recovers. A “meeting” here is close enough to pass the infection on. A broken shield marks a vaccinated person in whom the vaccine did not work. The visitor does not count in the 100. When a round has very many meetings, every new case gets its line, but only a share of the others; the count at the top includes them all.</p><p>' + R0h + ' is what R would be if nobody were immune. R is what it is now. It falls during an outbreak because fewer and fewer people can still catch it.</p>' + (tab === 'stop' ? '<p>In the graph the dashed line marks where R starts at 1. The line on a diamond spans the middle 80% of 200 outbreaks. In a town this small the change at the line is gradual: short chains also happen past it.</p>' : '') + f +
        '<h3 class="ls-title-l">How easily some diseases spread</h3>' + T.dataTable(['Disease', R0h, 'What the range covers', 'Source'], X.DIS.map(function(d){ return [d.n, d.range, d.what + '.', '<a href="' + d.url + '" rel="noopener">' + d.src + '</a>']; })) + '<p>These numbers belong to a place and a time. They say how easily a disease spreads, not how severe it is.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Everyone is equally likely to meet everyone else. Real people meet family, classmates and neighbors far more often, so an outbreak can grow in a group with few immune people even when the whole population is above the threshold.</p><p>Every case has the same chance to pass the infection on, rounds do not overlap, and everyone who recovers stays immune. In real outbreaks a few cases often cause many of the others. Here a vaccine either protects a person fully or not at all. Real ones can also protect in part, or fade.</p><p>A round is not a fixed time: it takes days for some diseases and weeks for others. The model shows ideas. It does not predict a real outbreak, and it is not health advice.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, qc = el('div', 'ol-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make1(seed, t){ return { p: X.generate(M.rng(seed), t || Z.type || undefined), seed: seed, done: false, first: null }; }
    var BAG = []; function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); var t = Z.type; if(!t){ if(!BAG.length) BAG = M.shuffle(M.rng(seed), X.TYPES.map(function(x){ return x.value; })); t = BAG.pop(); } Z.cur = make1(seed, t); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, sh = p.show; if(!q.st) q.st = p.live ? { r0: p.r0, c: 0, E: p.E, q: p.q, dots: [] } : { r0: sh.r0 || 1, c: sh.prot || 0, E: 100, q: 0, dots: [] };
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text.replace(/(R(?:<sub>0<\/sub>)?) = /g, '$1&nbsp;=&nbsp;'), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>'; qc.innerHTML = ''; below.innerHTML = ''; showQ();
      var form = el('form', 'ol-form'), msg = el('div', 'ol-msg'), sol = el('ol', 'ol-sol'), act = el('div', 'ol-act'), ops = [], inp = null; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(inp){ inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); } }
      if(p.options){ var fs = el('fieldset', 'ol-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'ol-op', '<input type="radio" name="ol-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); form.addEventListener('change', clear); }
      else if(!p.live){ var row = el('label', 'ol-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer' + (p.unit ? ', ' + p.unit : '') + '"><span>' + p.unit + '</span>'); inp = row.querySelector('input'); inp.addEventListener('input', clear); form.appendChild(row); }
      var chk = el('button', 'tk2-btn tk2-btn-pri ol-check', 'Check'); chk.type = 'submit'; form.appendChild(chk); q.touched = function(){ msg.innerHTML = ''; };
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (p.live || q.done), h = on ? below : qc, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){ e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, p.live ? Math.round(q.st.c) : inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(inp){ inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true'); } });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); if(inp){ if(shown) inp.value = X.keyText(p); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); if(shown) inp.nextSibling.textContent = ''; }
        Z.n++; if(q.first && !shown) Z.right++; var ans = p.options ? p.options.filter(function(o){ return o.key === p.answer; })[0].t : p.live ? p.key + ' vaccinated' : X.keyText(p); msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); act.appendChild(btn('Try this one again', 'ol-quiet', function(){ Z.cur = make1(q.seed, p.type); Z.cur.again = true; S.q = Z.cur; openQ(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'ol-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(!q.again) T.record(ID, [{ id: ID + ':' + p.type + '-' + p.way + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('microbiology-drill-check', { tool: ID, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        if(p.live){ q.st.c = p.key; dV.value(p.key); } if(p.fin) Object.assign(q.st, p.fin); var was = W.s; fresh(); if(!K.reduced()) W.s.forEach(function(x, i){ if(was[i] !== x) A.pop[i] = -rnd(i, 9) * 1.5; }); q.place(); layout(true); htmlCard(); kick(); refHtml();
        if(narrow()) requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function showQ(){ var q = S.q; if(q.p.live) dV.value(Math.round(q.st.c)); fresh(); htmlCard(); G = null; layout(true); kick(); refHtml(); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var d = s.root.querySelector('.ls-dock'); if(narrow() && d && d.scrollIntoView) d.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){ var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why, ctl].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(!S.q) S.keep = W; if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; htmlCard(); if(S.keep) { fresh(); W = S.keep; S.keep = null; } else fresh(); paintCtl(); G = null; layout(true); kick(); refHtml(); if(!W.round) cue.show(); else if(W.over) done1(); } if(user) T.event('microbiology-tool-mode', { tool: ID, mode: m }); }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', qc, { mode: 'quiz' });
    s.add('about', el('div', 'ol-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); card.hidden = true; fresh(); paintCtl(); layout(true); refHtml(); kick();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make1(+sd[1]); go('quiz', false); } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else { cue.show(); [150, 600].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });

    // read by the checks, never by the page
    window.__ol = { S: S, A: A, W: function(){ return W; }, G: function(){ return G; }, E: E, st: st, R: R, busy: busy, cause: function(){ return cause.text(); }, problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, seed: function(n){ luck = M.rng(n); } };
  });
})();
