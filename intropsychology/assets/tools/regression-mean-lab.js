/* Regression to the Mean Lab (intropsychology/tools/regression-mean-lab.html): docs/tools-v2-regression-mean-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: pick people at their worst and they get better with no help at all, because part of a bad score is luck and luck is dealt again.

   80 people stand on a hill, each at the height of today's score. A rope picks everybody above it; they get lucky socks; a week goes by and all walk to
   their new height. A second tab gives the socks to only half of the picked. F.z holds where everybody is drawn (F.d: how much of the week has passed);
   every average on the picture is counted from the people as they are drawn. S.st is what is set.
   Model: IpsMath.regressionMeanLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.IpsTools, M = window.IpsMath, K = window.LevlKit2, X = M && M.regressionMeanLab;
  if(!T || !X) return;
  var SLUG = 'regression-mean-lab', P = X.people(), N = X.N;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 11.3) * 43758.5453; return x - Math.floor(x); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  var INK = '#1B2230', CA = '#C2410C', CB = '#0B6A5E', CG = '#5B2A86', REST = '#A9B8C8'; // the picked (or the half with the treatment), the other half (or the praised), the gap: one color each. A picture keeps its colors in dark mode.
  function box(c, x, y, w, h, col){ c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, p, col){ c.beginPath(); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function dot(c, x, y, rx, ry, col){ c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry == null ? rx : ry), 0, 0, 7); c.fillStyle = col; c.fill(); }
  function rr(c, x, y, w, h, r, col){ c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); }
  function line(c, p, col, w, dash){ c.beginPath(); c.setLineDash(dash || []); c.moveTo(p[0], p[1]); for(var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.setLineDash([]); }

  /* ---- drawn people (assets/course/people/, scripts/people/drawn): the white shirt takes the color of the group, socks are painted over the shins */
  var BASE = (function(){ var s = document.querySelector('script[src*="scene-fx"]'); return (s ? s.src : '../../assets/course/').replace(/scene-fx.*$/, '') + 'people/'; })(), PIC = {}, LOADED = null, WHO = [['adult-cW', 'adult-shirt'], ['female2-cX', 'female2-shirt'], ['adult2-cW', 'adult2-shirt'], ['female-cX', 'female-shirt']];
  function pic(n){ var p = PIC[n]; if(!p){ p = PIC[n] = new Image(); p.onload = function(){ if(LOADED) LOADED(); }; p.src = BASE + n + '.webp'; } return p.complete && p.naturalWidth ? p : null; }
  function person(c, k, h, dpr, col, socks){
    var im = pic(WHO[k % 4][0]), mk = pic(WHO[k % 4][1]), w = h * 0.4; dot(c, 0, -1, h * 0.17, h * 0.04, 'rgba(20,34,24,.3)'); if(!im || !mk) return; var n = document.createElement('canvas'), d = n.getContext('2d'), W = n.width = Math.ceil(w * dpr * 2), H = n.height = Math.ceil(h * dpr * 2), i;
    d.drawImage(mk, 0, 0, W, H); d.globalCompositeOperation = 'source-in'; d.fillStyle = col; d.fillRect(0, 0, W, H); if(k > 3) c.scale(-1, 1); c.drawImage(im, -w / 2, -h, w, h); c.globalCompositeOperation = 'multiply'; c.drawImage(n, -w / 2, -h, w, h); c.globalCompositeOperation = 'source-over';
    if(socks){ d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.drawImage(im, 0, 0, W, H); d.globalCompositeOperation = 'source-in'; for(i = 0; i < 1; i++){ d.fillStyle = '#FFE9C9'; d.fillRect(0, 0, W, H); } d.globalCompositeOperation = 'source-atop'; for(i = 0; i < 4; i++){ d.fillStyle = i % 2 ? '#FFD23F' : '#E0245E'; d.fillRect(0, H * (0.72 + i * 0.058), W, H * 0.058); } c.save(); c.beginPath(); c.rect(-w / 2, -h * 0.28, w, h * 0.232); c.clip(); c.drawImage(n, -w / 2, -h, w, h); c.restore(); }
  }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app); if(!s || !K) return;
    var S = { mode: 'explore', q: null, st: null }, tab = 'sell', dpr = 1, font = 'sans-serif', bg = null, seedAt = 41;
    function st0(o){ return Object.assign({ kase: 'head', tab: 'sell', cure: 'socks', t: 6.9, rho: 0.5, time: 0, seed: 0, luck: false }, o); }
    var EX = { sell: st0(), fair: st0({ tab: 'fair', t: 6.1 }) }; S.st = EX.sell;
    function count(t){ return P.filter(function(p){ return X.points(p.z) >= t - 1e-9; }).length; }
    function fresh(o){ // which people, and how luck falls for them
      var n = Math.max(1, count(o.t)); o.seed = o.seed || (seedAt += 1000);
      if(o.kase === 'throws'){ var best = X.typical({ n: n, side: 'high', rho: o.rho }, o.seed, 0.25); o.q = best; for(var i = 0; i < 200; i++){ o.q = X.study({ n: n, side: 'high', rho: o.rho, seed: o.seed + i }); o.w = X.study({ n: n, side: 'low', rho: o.rho, seed: o.seed + i }); if(Math.abs(o.q.a2 - o.rho * o.q.a1) + Math.abs(o.w.a2 - o.rho * o.w.a1) < 0.24) break; } return o; }
      o.w = null; o.q = o.tab === 'fair' ? X.typical({ n: n, side: 'high', rho: o.rho, split: true, eff: o.cure === 'real' ? -2 / X.SD : 0 }, o.seed, 0.06) : X.typical({ n: n, side: 'high', rho: o.rho }, o.seed, o.again ? 0.3 : 0.12); return o;
    }
    fresh(EX.sell); fresh(EX.fair);

    /* ---- the stage */
    var WHY = { sell: 'Why do socks “cure” headaches?', fair: 'Give it to only half. Now what is left?', throws: 'Why does scolding seem to work?' }; function purpose(){ head.purpose(tab === 'sell' && EX.sell.kase === 'throws' ? WHY.throws : WHY[tab]); }
    var stage = el('div', 'rm-stage'), head = K.head({ purpose: WHY.sell, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'What to do', big: true, value: 'sell', items: [{ value: 'sell', label: 'Sell the socks', short: 'Sell the socks' }, { value: 'fair', label: 'Make it fair', short: 'Make it fair' }], onChange: function(v){ setTab(v); } });
    function seg(label, items, on){ var h = el('div', 'rm-seg'), B = {}; h.setAttribute('role', 'radiogroup'); h.setAttribute('aria-label', label); items.forEach(function(it){ var b = el('button', 'rm-sb', it[1]); b.type = 'button'; b.setAttribute('role', 'radio'); b.addEventListener('click', function(){ if(b.getAttribute('aria-checked') !== 'true') on(it[0]); }); b.addEventListener('keydown', function(e){ if(/^Arrow/.test(e.key)){ e.preventDefault(); var o = items.filter(function(x){ return x[0] !== it[0]; })[0]; on(o[0]); B[o[0]].focus(); } }); h.appendChild(b); B[it[0]] = b; }); return { box: h, el: B, value: function(v){ items.forEach(function(it){ var y = it[0] === v; B[it[0]].setAttribute('aria-checked', y ? 'true' : 'false'); B[it[0]].tabIndex = y ? 0 : -1; }); } }; }
    var row = el('div', 'rm-row'), chips = el('div', 'rm-chips'), CH = {}; chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'What to look at');
    [['worst', 'Worst days', { kase: 'head', t: 6.9, rho: 0.5 }], ['all', 'Everybody', { kase: 'head', t: 0, rho: 0.5 }], ['steady', 'No luck', { kase: 'head', t: 6.9, rho: 1 }], ['throws', 'Praise or scold', { kase: 'throws', t: 6.9, rho: 0.5 }]].forEach(function(c){ var b = el('button', 'rm-b', c[1]); b.type = 'button'; b.addEventListener('click', function(){ var o = S.st; first(); Object.assign(o, c[2], { seed: 0, time: 0, again: false }); fresh(o); T.event('intropsychology-tool-use', { tool: SLUG, what: 'case-' + c[0] }); purpose(); sync(); layout(true); snapTo(0); later(500); }); chips.appendChild(b); CH[c[0]] = b; b.set = c[2]; });
    var sCure = seg('What the picked people get', [['socks', 'Lucky socks'], ['real', 'A real cure']], function(v){ var o = S.st; first(); o.cure = v; o.seed = 0; o.time = 0; fresh(o); tour.did('cure'); T.event('intropsychology-tool-use', { tool: SLUG, what: 'cure-' + v }); sync(); snapTo(0); later(500); });
    var sTime = seg('When', [[0, 'Today'], [1, 'A week later']], function(v){ first(); clearTimeout(waitT); S.st.time = v; if(v) tour.did('week'); sync(); go2(); });
    function rb(t, icon, fn){ var b = el('button', 'rm-b', K.icon(icon) + '<span>' + t + '</span>'); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var bAgain = rb('Another week', 'again', function(){ first(); var o = S.st; o.seed = 0; o.again = true; fresh(o); o.time = 0; sync(); snapTo(0.4); later(60); T.event('intropsychology-tool-use', { tool: SLUG, what: 'again' }); });
    var bLuck = el('button', 'rm-b rm-luck', 'Show the luck'); bLuck.type = 'button'; bLuck.addEventListener('click', function(){ first(); var o = S.st; o.luck = !o.luck; tour.did('luck'); T.event('intropsychology-tool-use', { tool: SLUG, what: 'luck' }); sync(); go2(); });
    [chips, sCure.box, sTime.box, bAgain, bLuck].forEach(function(x){ row.appendChild(x); });
    var scene = el('div', 'rm-scene', '<svg class="rm-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="rm-cv" role="img"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), bub = el('div', 'rm-bub'); scene.appendChild(bub);
    var below = el('div', 'rm-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the picture shows' }), why = el('div', 'rm-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, row, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 400); }
    function first(){ cue.hide(true); }

    /* ---- the controls on the picture: the rope, and how much of a score is luck */
    var waitT = 0; function later(ms){ clearTimeout(waitT); waitT = setTimeout(function(){ if(S.q || S.st.time) return; S.st.time = 1; sync(); go2(); }, K.reduced() ? 0 : ms); }
    var kR = K.drag(layer, { key: 'ips-rm-rope', label: 'The rope: everybody above it is picked', min: 0, max: 7.7, step: 0.1, value: 6.9, track: [0, 1, 0, 0], chip: false, valuetext: function(v){ return count(v) + ' people picked, scores of ' + v.toFixed(1) + ' and more'; }, onInput: function(v){ var o = S.st; clearTimeout(waitT); first(); if(o.kase === 'throws') v = Math.max(5.1, v); if(o.tab === 'fair') v = Math.min(7, v); o.t = v; kR.value(v); o.seed = 0; o.again = false; fresh(o); o.time = 0; if(count(v) >= 30) tour.did('rope'); sync(); go2(); }, onEnd: function(){ later(700); } });
    var kL = K.drag(layer, { key: 'ips-rm-rho', label: 'How much of a score stays the same, from all luck to no luck', min: 0, max: 1, step: 0.05, value: 0.5, track: [0, 0, 1, 0], chip: false, quiet: true, valuetext: function(v){ return Math.round(v * 100) + ' percent stays the same'; }, onInput: function(v){ var o = S.st; first(); o.rho = v; o.seed = 0; o.again = false; fresh(o); sync(); go2(); if(!o.time) later(700); } });
    kR.el.classList.add('is-rope'); kL.el.classList.add('is-rho');
    function sync(){
      var o = S.st, q = !!S.q; kR.hide(q); kL.hide(q); if(q) return; kR.value(o.t); kL.value(o.rho); sTime.value(o.time); sCure.value(o.cure); chips.hidden = tab !== 'sell'; sCure.box.hidden = tab !== 'fair'; bLuck.setAttribute('aria-pressed', o.luck ? 'true' : 'false');
      Object.keys(CH).forEach(function(k){ var z = CH[k].set; CH[k].setAttribute('aria-pressed', z.kase === o.kase && Math.abs(z.t - o.t) < 0.01 && Math.abs(z.rho - o.rho) < 0.01 ? 'true' : 'false'); });
    }

    /* ================================================================ layout */
    var G = null, SPR = {}; LOADED = function(){ SPR = {}; bg = null; if(G) paint(); };
    function narrow(){ return window.innerWidth < 1000; }
    function fitHeight(){ var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; } var ph = vw < 600; scene.style.height = (S.q ? ph ? 350 : 480 : clamp(vh - 260, ph ? 510 : 600, ph ? 600 : 760)) + 'px'; }
    function split(){ var o = S.st; return !!(o.q.b.length || o.w); }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      var nar = W < 620, ex = !S.q, side = ex && W >= 760, two = split(), g = { W: W, H: H, nar: nar, side: side, ex: ex }; g.lane = ex ? nar ? 62 : 58 : 0; g.stall = ex && !side ? nar ? 92 : 104 : 0; g.pw = side ? Math.max(212, Math.round(W * 0.17)) : 0;
      g.rw = nar ? two ? 98 : S.q ? 82 : 60 : two ? 146 : 104; g.y1 = H - g.lane - g.stall; g.x1 = W - g.pw; g.ph = clamp(Math.sqrt((g.x1 - g.rw) * g.y1) * (nar ? 0.115 : 0.088), 27, 60); g.top = g.ph + (nar ? 16 : 30); g.bot = g.y1 - (nar ? 10 : 14);
      g.fx0 = g.rw + g.ph * 0.28 + 4; g.fx1 = g.x1 - g.ph * 0.28 - (ex ? 44 : 6); G = g; bg = null; SPR = {}; bub.hidden = !ex;
      if(side) bub.style.cssText = 'right:14px;top:16px;width:' + (g.pw - 28) + 'px'; else bub.style.cssText = 'left:' + (nar ? 118 : 200) + 'px;right:10px;bottom:' + (g.lane + 10) + 'px;height:' + (g.stall - 20) + 'px';
      bub.classList.toggle('is-side', side); place(); paint();
    }
    function yZ(z){ return mix(G.bot, G.top, (z + X.LIM) / (2 * X.LIM)); }
    function xP(p){ return mix(G.fx0, G.fx1, p.x); }
    function zT(t){ return (t - X.MEAN) / X.SD; }
    function yT(t){ return clamp(yZ(zT(t)), G.top - 4, G.bot + 6); }
    function place(){ if(!G) return; if(G.ex){ var x = G.x1 - 24; kR.place([x, yZ(zT(0)), x, yZ(zT(7.7))]); var y = G.H - G.lane / 2 + (G.nar ? 9 : 0); kL.place(G.nar ? [84, y, G.W - 92, y] : [300, y, Math.min(G.W - 170, 760), y]); } if(cue.active()) cue.place(); }

    /* ================================================================ what is drawn, on its way to what is set */
    var F = { z: P.map(function(p){ return p.z; }), d: 0, g: P.map(function(){ return 0; }), luck: 0 }, raf = 0, last = 0, now0 = 0, seen = true, was = true, wordsAt = 0;
    function hidden(){ return !!(S.q && !S.q.done && S.q.p.pic.hide); }
    function groupOf(){ var o = S.st, g = {}; if(hidden() || o.none) return g; o.q.a.forEach(function(i){ g[i] = o.w ? 'b' : 'a'; }); o.q.b.forEach(function(i){ g[i] = 'b'; }); if(o.w) o.w.a.forEach(function(i){ g[i] = 'a'; }); return g; }
    function dayZ(k){ var q = S.st.q, id = q.seed + '|' + q.rho + '|' + k; if(F.dk !== q.seed + '|' + q.rho){ F.dk = q.seed + '|' + q.rho; F.dc = {}; } return F.dc[id] || (F.dc[id] = X.deal(q.seed, q.rho, k).z2); }
    function goalZ(i, d){ var q = S.st.q; if(d <= 0) return P[i].z; if(d >= 1) return q.z2[i]; var e = q.eff && q.a.indexOf(i) >= 0 ? q.eff : 0, k = d * 3, v = [P[i].z, dayZ(1)[i] + e * 0.33, dayZ(2)[i] + e * 0.66, q.z2[i]], j = Math.min(2, Math.floor(k)); return clamp(mix(v[j], v[j + 1], ease(k - j)), -X.LIM, X.LIM); }
    function goalG(i, g){ return g[i] ? 1 : 0; }
    function settled(){ var o = S.st; return F.d === o.time && F.z.every(function(z, i){ return z === goalZ(i, o.time); }) && F.luck === (o.luck ? 1 : 0); }
    function snap(){ var o = S.st, g = groupOf(); F.d = o.time; F.z = P.map(function(p, i){ return goalZ(i, o.time); }); F.g = P.map(function(p, i){ return goalG(i, g); }); F.col = g; F.luck = o.luck ? 1 : 0; }
    function snapTo(d){ F.d = Math.min(F.d, d); go2(); }
    function go2(){ var g = groupOf(); F.col = Object.assign({}, F.col, g); if(K.reduced()){ snap(); paint(); words(); return; } was = false; words(); run(); }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function near(v, t, d){ return v < t ? Math.min(t, v + d) : Math.max(t, v - d); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; if(K.reduced()){ snap(); paint(); return; } var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, o = S.st, g = groupOf(), k = 1 - Math.exp(-dt * 11); last = t; now0 += dt;
      F.d = near(F.d, o.time, dt / (o.time ? 2.7 : 0.45)); F.luck = near(F.luck, o.luck ? 1 : 0, dt / 0.35); for(var i = 0; i < N; i++){ var q = goalZ(i, F.d); F.z[i] += (q - F.z[i]) * k; if(Math.abs(q - F.z[i]) < 0.004) F.z[i] = q; F.g[i] = near(F.g[i], goalG(i, g), dt / 0.3); if(!F.g[i] && !g[i]) delete F.col[i]; }
      paint(); var ok = settled(); if(ok !== was || !ok && now0 - wordsAt > 0.15){ was = ok; wordsAt = now0; words(); } if(seen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function mean(l){ var m = 0; l.forEach(function(i){ m += F.z[i]; }); return l.length ? m / l.length : 0; }

    /* ---- words: only once everybody stands still */
    function strings(){ var o = S.st, q = o.q, f = function(l){ return l.filter(function(i){ return F.z[i] > q.usual[i]; }).length; }; if(o.w) return o.time ? 'Luck was dealt again. Of the ' + q.n + ' praised players [[b|' + f(q.a) + ']] now stand above their usual level, and [[a|' + f(o.w.a) + ']] of the ' + q.n + ' scolded ones.' : 'A flag marks each player’s usual level. ' + 'Of the ' + q.n + ' best, [[b|' + f(q.a) + ']] had good luck today. Of the ' + q.n + ' worst, only [[a|' + f(o.w.a) + ']] did.'; return o.time ? 'Luck was dealt again. Now [[a|' + f(q.ids) + ' of the ' + q.n + ']] people you picked have a worse day than usual.' + (q.eff ? ' The cure pulls its half lower still.' : '') : 'A flag marks each person’s usual level. [[a|' + f(q.ids) + ' of the ' + q.n + ']] people you picked have a worse day than usual. That bad luck will not come again on purpose.'; }
    function bubble(){ var o = S.st, q = o.q, d = X.drop(q.a1, q.a2), t; if(o.w) t = !o.time ? 'I praise the best and scold the worst.' : q.rho > 0.94 ? 'Nothing changed? Strange.' : d < 0.25 ? 'One more week. You will see!' : 'See? Praise spoils them. Scolding works!'; else if(o.tab === 'fair') t = !o.time ? 'A fair test? If you must.' : o.cure === 'real' ? 'That one works. Mine never did.' : 'Hm. The others got better too.'; else t = !o.time ? 'Lucky socks! Wear them for a week.' : q.n === N ? 'No change? Next time send me only the worst.' : q.rho > 0.94 ? 'No change? Strange.' : d < 0.25 ? 'One more week. You will see!' : 'See? Down by ' + X.f1(d) + '. My socks work!'; return t; }
    function words(){
      var o = S.st, ok = settled(), sc = S.q ? S.q.p.pic : null; cv.setAttribute('aria-label', 'A hill with 80 people, each at the height of a score. ' + (ok && !hidden() ? (o.q.b.length ? 'With the treatment ' + X.num(+val(mean(o.q.a)).toFixed(1)) + ' on average, the other half ' + X.num(+val(mean(o.q.b)).toFixed(1)) + '. ' : 'The people picked average ' + X.num(+val(mean(o.q.a)).toFixed(1)) + '. ') + 'Everybody together ' + X.num(+val(mean(P.map(function(p){ return p.i; }))).toFixed(1)) + (sc ? '.' : ', ' + (o.time ? 'a week later.' : 'today.')) : '')); if(S.q) return;
      if(!ok && F.d !== o.time && o.time) cause.say('A week goes by, and luck is dealt again.'); else if(ok) cause.say(o.luck ? strings() : X.sentence(o, o.q, o.w)); bub.textContent = !ok && o.time ? '…' : bubble(); if(ok) say(cause.el.textContent);
    }
    function val(z){ var p = S.q && S.q.p.pic; return p ? p.m + p.s * z : X.points(z); }
    function show1(z){ var p = S.q && S.q.p.pic, v = val(z); if(p && Math.abs(z) < 1e-6) return X.num(p.m); return p ? X.num(p.s < 6 ? +v.toFixed(1) : Math.round(v)) : X.f1(v); }

    /* ================================================================ painting */
    function text(c, t, x, y, px, col, al, halo){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = halo; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function wid(c, t, px){ c.font = '900 ' + px + 'px ' + font; return c.measureText(t).width; }
    function pill(c, t, x, y, px, col, side, solid){ var w = wid(c, t, px) + px * 1.1, h = px * 1.65, x0 = side > 0 ? x : side < 0 ? x - w : x - w / 2; rr(c, x0, y - h / 2, w, h, h / 2, solid ? col : '#FFFDF6'); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); text(c, t, x0 + px * 0.55, y + 0.7, px, solid ? '#fff' : col); return w; }
    function sprite(k, col, socks){ var id = k + col + socks; if(SPR[id]) return SPR[id]; var h = G.ph, w = h * 0.6 + 6, H = h + 6, c0 = document.createElement('canvas'), c = c0.getContext('2d'); c0.width = Math.ceil(w * dpr); c0.height = Math.ceil(H * dpr); c.scale(dpr, dpr); c.translate(w / 2, H - 3); person(c, k, h, dpr, col, socks); return (SPR[id] = { c: c0, w: w, h: H }); }
    function theme(){ return S.q ? 'plain' : S.st.kase; }
    function crest(x){ var u = (x - G.rw) / (G.x1 - G.rw); return G.top - G.ph * 0.3 - Math.sin(u * 3.1) * G.ph * 0.32 + Math.sin(u * 9) * 3; }
    function tree(c, x, y, h, dark){ box(c, x - h * 0.05, y - h * 0.35, h * 0.1, h * 0.35, '#6A4A2E'); poly(c, [x, y - h, x + h * 0.26, y - h * 0.45, x - h * 0.26, y - h * 0.45], dark ? '#3E6A52' : '#4E8E4A'); poly(c, [x, y - h * 0.75, x + h * 0.32, y - h * 0.22, x - h * 0.32, y - h * 0.22], dark ? '#345C48' : '#3F7D40'); }
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, x0 = G.rw, x1 = G.x1, y1 = G.y1, w = x1 - x0, i, j, x, y, g, th = theme(), storm = th === 'head'; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, G.top + 30); if(storm){ g.addColorStop(0, '#5B6B86'); g.addColorStop(1, '#A9BACB'); } else { g.addColorStop(0, '#8EC9E8'); g.addColorStop(1, '#DDF1F5'); } c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.save(); c.beginPath(); c.moveTo(x0, y1); for(x = x0; x <= x1; x += 6) c.lineTo(x, crest(x)); c.lineTo(x1, y1); c.closePath(); c.clip(); g = c.createLinearGradient(0, G.top - G.ph, 0, y1); if(storm){ g.addColorStop(0, '#7C8B84'); g.addColorStop(0.3, '#86A27A'); g.addColorStop(0.65, '#9CC27B'); g.addColorStop(1, '#C3DB86'); } else { g.addColorStop(0, '#A9CF7E'); g.addColorStop(1, '#7FB262'); } c.fillStyle = g; c.fillRect(x0, 0, w, y1);
      // terraces: soft steps in the slope, so that height reads as height
      for(i = 0; i < 12; i++){ y = mix(y1 + 6, G.top - 6, i / 11.3); c.beginPath(); c.moveTo(x0, y1 + 40); for(x = x0; x <= x1; x += 8) c.lineTo(x, y + Math.sin(x / 90 + i * 1.7) * 5 + Math.sin(x / 37 + i) * 2); c.lineTo(x1, y1 + 40); c.closePath(); c.fillStyle = i % 2 ? 'rgba(255,255,230,.06)' : 'rgba(30,70,30,.06)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(35,75,35,.13)'; c.stroke(); }
      // a path that winds up
      c.beginPath(); for(i = 0; i <= 60; i++){ var u = i / 60; x = x0 + w * (0.5 + Math.sin(u * 7.5) * 0.36 * (1 - u * 0.35)); y = mix(y1 + 8, G.top - G.ph * 0.5, u); if(i) c.lineTo(x, y); else c.moveTo(x, y); } c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = G.nar ? 9 : 17; c.strokeStyle = 'rgba(120,95,55,.2)'; c.stroke(); c.lineWidth = G.nar ? 6 : 12; c.strokeStyle = 'rgba(238,220,178,.5)'; c.stroke();
      for(i = 0; i < w / 9; i++){ x = x0 + rnd(i, 1) * w; y = mix(G.top, y1, Math.sqrt(rnd(i, 2))); line(c, [x - 2, y - 4, x, y, x + 2, y - 5], 'rgba(40,85,35,.3)', 1.2); if(i % 3 === 0 && y > mix(G.top, y1, 0.55)) dot(c, x + 6, y - 3, 1.7, null, ['#FFF7D6', '#F2A7C3', '#FFD84D'][i % 9 / 3 | 0]); }
      if(storm) for(i = 0; i < w / 60; i++){ x = x0 + rnd(i, 5) * w; y = mix(G.top - 4, G.top + (y1 - G.top) * 0.3, rnd(i, 6)); dot(c, x, y, 9 + rnd(i, 7) * 9, 5, '#7A8581'); dot(c, x - 2, y - 2, 6 + rnd(i, 7) * 6, 3, '#98A39D'); } c.restore();
      for(i = 0; i < 5; i++){ x = x0 + w * [0.03, 0.09, 0.3, 0.72, 0.95][i]; tree(c, x, crest(x) + 4, G.ph * (0.75 + rnd(i, 3) * 0.3), storm); }
      if(th === 'throws'){ x = x0 + w * 0.52; y = crest(x); line(c, [x, y + 2, x, y - G.ph * 0.62], '#7A5230', 3); poly(c, [x + 1, y - G.ph * 0.62, x + G.ph * 0.5, y - G.ph * 0.48, x + 1, y - G.ph * 0.32], '#E0245E'); }
      // the ruler: a wooden post along the hill
      g = c.createLinearGradient(0, 0, x0, 0); g.addColorStop(0, '#F6EBD3'); g.addColorStop(1, '#EAD9B8'); c.fillStyle = g; c.fillRect(0, 0, x0, y1); box(c, x0 - 3, 0, 3, y1, '#B39466'); for(i = 0; i < 9; i++) line(c, [4 + rnd(i, 3) * 6, y1 * i / 9 + 9, x0 - 14 - rnd(i, 4) * 20, y1 * i / 9 + 9 + rnd(i, 5) * 5], 'rgba(150,115,60,.13)', 1.4);
      var q = S.q && S.q.p.pic, V = q ? [-2, -1, 0, 1, 2].map(function(k){ return [k, X.num(q.s < 6 ? +(q.m + k * q.s).toFixed(1) : Math.round(q.m + k * q.s))]; }) : [0, 2, 4, 6, 8, 10].map(function(k){ return [zT(k), String(k)]; }), px = G.nar ? 11.5 : 13.5; V.forEach(function(t){ var yy = yZ(clamp(t[0], -X.LIM, X.LIM)); line(c, [x0 - 13, yy, x0 - 4, yy], '#6E5630', 2); text(c, t[1], x0 - 16, yy, px, '#6E5630', 'right'); }); for(i = 1; i < 10 && !q; i += 2){ y = yZ(zT(i)); line(c, [x0 - 9, y, x0 - 4, y], '#6E5630', 1.4); }
      var lab = q ? q.u || 'score' : th === 'throws' ? 'hits' : 'headache', lp = Math.min(G.nar ? 12.5 : 15, (x0 - 14) / wid(c, lab, 1)); text(c, lab, 7, G.nar ? 12 : 16, Math.max(9.5, lp), INK);
      if(G.pw){ g = c.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, storm ? '#B9C9D6' : '#BFE0EE'); g.addColorStop(1, '#F1EAD6'); c.fillStyle = g; c.fillRect(x1, 0, G.pw, y1); ground(c, x1, y1 - 62, G.pw, 62); booth(c, x1 + G.pw / 2, y1 - 18, Math.min(1.28, (y1 - 150) / 235, (G.pw - 18) / 176)); box(c, x1, 0, 3, y1, 'rgba(90,70,40,.35)'); }
      else if(G.stall){ ground(c, 0, y1, W, G.stall); box(c, 0, y1, W, 2.5, 'rgba(90,70,40,.4)'); c.save(); c.beginPath(); c.rect(0, y1 + 2, W, G.stall); c.clip(); booth(c, G.nar ? 57 : 96, y1 + G.stall - 5, G.nar ? 0.54 : 0.6); c.restore(); }
      if(G.lane){ y = H - G.lane; box(c, 0, y, W, G.lane, '#EFE3C9'); box(c, 0, y, W, 3, '#B39466'); }
      return v;
    }
    function ground(c, x, y, w, h){ box(c, x, y, w, h, '#D9C9A6'); c.strokeStyle = 'rgba(110,85,45,.2)'; c.lineWidth = 1; for(var i = 0; i * 13 < h; i++){ c.beginPath(); c.moveTo(x, y + i * 13); c.lineTo(x + w, y + i * 13); for(var j = 0; j < w / 26; j++){ var jx = x + (j + (i % 2) * 0.5) * 26; c.moveTo(jx, y + i * 13); c.lineTo(jx, y + i * 13 + 13); } c.stroke(); } }
    function booth(c, x, y, k){ // the sock stall with its seller, or the coach at the board. Feet at (x, y); about 176 wide, 210 high
      var th = theme(), i; c.save(); c.translate(x, y); c.scale(k, k); dot(c, 0, 0, 84, 9, 'rgba(60,45,20,.25)');
      if(th === 'throws'){ box(c, 14, -128, 5, 128, '#7A5230'); box(c, 74, -128, 5, 128, '#7A5230'); rr(c, 4, -158, 84, 92, 5, '#2F5A48'); c.lineWidth = 4; c.strokeStyle = '#8A5A30'; c.stroke(); text(c, 'best', 14, -140, 14, '#F4F7EE'); text(c, 'praise!', 14, -122, 14, '#A8E6CF'); text(c, 'worst', 14, -99, 14, '#F4F7EE'); text(c, 'scold!', 14, -81, 14, '#FFC09A'); var co = pic('adult2-cJ'); if(co) c.drawImage(co, -78, -168, 67, 168); dot(c, -44, -112, 4, 3.4, '#F2C230'); line(c, [-50, -128, -44, -114, -38, -128], '#D8463A', 1.6); c.restore(); return; }
      var se = pic('adult3-cP'); box(c, -76, -176, 5, 176, '#7A5230'); box(c, 71, -176, 5, 176, '#7A5230'); box(c, -71, -160, 142, 100, 'rgba(80,55,25,.22)'); if(se) c.drawImage(se, -32, -146, 60, 150);
      line(c, [-68, -138, 68, -138], '#8C6F52', 2); [-58, -40, 40, 58].forEach(function(sx, j){ sock(c, sx, -138, 1, j); }); box(c, -78, -64, 156, 64, '#B5793F'); for(i = 0; i < 6; i++) box(c, -78 + i * 26, -64, 2, 64, 'rgba(70,40,10,.35)'); box(c, -84, -70, 168, 9, '#D29A5C'); rr(c, -50, -50, 100, 30, 6, '#FFF6DC'); text(c, 'Lucky socks', 0, -34.5, 15, '#B0174A', 'center'); [-62, 46].forEach(function(sx, j){ sock(c, sx, -92, 0.9, j + 1); });
      for(i = 0; i < 8; i++){ var ax = -88 + i * 22; poly(c, [ax + 6, -204, ax + 24, -204, ax + 22, -170, ax, -170], i % 2 ? '#FFF6E4' : '#E0245E'); dot(c, ax + 11, -170, 11, 7, i % 2 ? '#FFF6E4' : '#E0245E'); } c.restore();
    }
    function sock(c, x, y, k, j){ c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(5, 14); c.quadraticCurveTo(14, 16, 14, 21); c.quadraticCurveTo(13, 24, 5, 23.5); c.quadraticCurveTo(-5, 23, -5, 15); c.closePath(); c.save(); c.clip(); for(var i = 0; i < 6; i++) box(c, -6, i * 4.4, 22, 4.4, i % 2 ? '#FFD23F' : ['#E0245E', '#2F7FB8', '#E0245E', '#3F9B5B'][j % 4]); c.restore(); c.lineWidth = 1; c.strokeStyle = 'rgba(60,20,20,.45)'; c.stroke(); c.restore(); }
    function star(c, x, y, r){ c.beginPath(); for(var i = 0; i < 10; i++){ var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = '#FFC928'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#8A5F00'; c.stroke(); }
    function scold(c, x, y, r){ rr(c, x - r, y - r, 2 * r, 1.7 * r, r * 0.5, '#fff'); c.lineWidth = 1.4; c.strokeStyle = CA; c.stroke(); poly(c, [x - r * 0.3, y + r * 0.65, x + r * 0.3, y + r * 0.65, x, y + r * 1.15], '#fff'); text(c, '!', x, y - r * 0.12, r * 1.6, CA, 'center'); }
    function paint(){
      if(!G) return; var c = cx, o = S.st, q = o.q, W = G.W, H = G.H, nar = G.nar, still = K.reduced(), i, k = theme(), hid = hidden(), sock1 = k === 'head', ask = S.q && !S.q.done && S.q.p.pic.ask; if(!bg || bg.k !== k){ bg = drawBg(); bg.k = k; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // weather: dark clouds with rain over the top for headaches, a few light ones else
      c.save(); c.beginPath(); c.rect(G.rw, 0, G.x1 - G.rw, G.y1); c.clip(); var pf = window.LevlFx && window.LevlFx.puff ? window.LevlFx.puff(sock1 ? '#46536A' : '#ffffff') : null, fw = G.x1 - G.rw, nC = Math.ceil(fw / (sock1 ? 95 : 230)); if(pf) for(i = 0; i < nC; i++){ var px0 = G.rw + ((i * fw / nC + (still ? 0 : now0 * (4 + i % 3 * 2))) % (fw + 160)) - 80, r = G.ph * (sock1 ? 1.15 : 0.7); c.globalAlpha = sock1 ? 0.62 : 0.8; c.drawImage(pf, px0 - r * 1.5, -r * 0.95 + rnd(i, 2) * 6, r * 3, r * 1.7); }
      c.globalAlpha = 1; if(sock1){ c.lineWidth = 1.3; c.strokeStyle = 'rgba(225,236,246,.4)'; c.beginPath(); for(i = 0; i < fw / 9; i++){ var ry = ((rnd(i, 4) + (still ? 0 : now0 * 1.1)) % 1) * (G.top + (G.bot - G.top) * 0.17), rx = G.rw + rnd(i, 5) * fw; c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 8); } c.stroke(); } c.restore();
      // everybody's average
      var all = 0; F.z.forEach(function(z){ all += z; }); all /= N; var ya = yZ(all); line(c, [G.rw + 2, ya, G.x1 - 2, ya], 'rgba(255,255,255,.9)', 3.5, [2, 9]); line(c, [G.rw + 2, ya, G.x1 - 2, ya], 'rgba(27,34,48,.8)', 1.7, [2, 9]);
      // usual levels
      var on = P.filter(function(p){ return F.col && F.col[p.i] && F.g[p.i] > 0; }).map(function(p){ return p.i; }); if(F.luck > 0 && G.ex){ on.forEach(function(j){ var x = xP(P[j]), y0 = yZ(clamp(q.usual[j], -X.LIM, X.LIM)), y = yZ(F.z[j]); c.globalAlpha = F.luck * F.g[j]; line(c, [x, y0, x, y], '#fff', 5); line(c, [x, y0, x, y], y < y0 ? '#C81E4A' : '#1F6FB2', 2.6); }); c.globalAlpha = 1; }
      // people, the ones higher up first; the picked ones carry the color of their group
      var L = P.map(function(p){ return p.i; }).sort(function(a, b){ return F.z[b] - F.z[a]; }), moving = F.d !== o.time; L.forEach(function(j){
        var z = F.z[j], x = xP(P[j]), y = yZ(z), kk = j % 8, g = F.g[j], cl = F.col && F.col[j], mv = !still && Math.abs(goalZ(j, F.d) - z) > 0.03 || moving && !still, bob = mv ? Math.abs(Math.sin(now0 * 12 + j)) * 2.2 : 0, lean = still ? 0 : mv ? Math.sin(now0 * 12 + j) * 0.06 : Math.sin(now0 * (0.9 + rnd(j, 2) * 0.6) + j) * 0.016, A = sprite(kk, REST, 0), B = g > 0 && cl ? sprite(kk, cl === 'a' ? '#F0692E' : '#1E9C8A', cl === 'a' && sock1 && (o.cure === 'socks') ? 1 : 0) : null;
        c.save(); c.translate(x, y - bob); c.rotate(lean); if(g < 1) c.drawImage(A.c, -A.w / 2, -A.h + 3, A.w, A.h); if(B){ c.globalAlpha = g; c.drawImage(B.c, -B.w / 2, -B.h + 3, B.w, B.h); if(o.w && k === 'throws'){ var ir = nar ? 5 : 7.5; if(cl === 'b') star(c, 0, -G.ph - ir * 0.7, ir); else scold(c, 0, -G.ph - ir * 0.7, ir); } if(cl === 'a' && sock1 && o.cure === 'real'){ rr(c, G.ph * 0.09, -G.ph * 0.66, G.ph * 0.17, G.ph * 0.17, 2, '#fff'); box(c, G.ph * 0.155, -G.ph * 0.64, G.ph * 0.04, G.ph * 0.13, '#D22F1E'); box(c, G.ph * 0.11, -G.ph * 0.595, G.ph * 0.13, G.ph * 0.04, '#D22F1E'); } } c.restore();
      });
      if(F.luck > 0 && G.ex){ c.globalAlpha = F.luck; on.forEach(function(j){ var x = xP(P[j]), y = yZ(clamp(q.usual[j], -X.LIM, X.LIM)), h = nar ? 11 : 15; c.globalAlpha = F.luck * F.g[j]; dot(c, x, y, 3, 1.6, 'rgba(20,30,20,.5)'); line(c, [x, y, x, y - h], '#2A3442', 2); poly(c, [x, y - h, x + h * 0.75, y - h * 0.72, x, y - h * 0.42], '#FFE14D'); line(c, [x, y - h, x + h * 0.75, y - h * 0.72, x, y - h * 0.42], '#2A3442', 1); }); c.globalAlpha = 1; }
      // ropes
      if(G.ex || !hid && q.n < N && !o.none){ var ts = [], a0 = F.d; if(G.ex){ ts.push([yT(o.t), 1]); if(o.w) ts.push([yT(10 - o.t), 0]); } else ts.push([(yZ(P[q.side === 'low' ? N - q.n : q.n - 1].z) + yZ(P[q.side === 'low' ? N - q.n - 1 : q.n].z)) / 2, 1]); ts.forEach(function(t){ c.globalAlpha = 1 - 0.62 * ease(a0 * 2); var xa = G.rw + 7, xb = G.x1 - (G.ex ? 24 : 8), y = t[0]; [xa, xb].forEach(function(x){ box(c, x - 3.5, y - 9, 7, 25, '#7A4A20'); box(c, x - 3.5, y - 9, 2.5, 25, '#B67A40'); dot(c, x, y - 10, 5, null, '#D9A05C'); }); c.beginPath(); c.moveTo(xa, y - 4); c.quadraticCurveTo((xa + xb) / 2, y + 5, xb, y - 4); c.lineWidth = 6; c.strokeStyle = '#6B3F1A'; c.lineCap = 'butt'; c.setLineDash([]); c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#F2C879'; c.setLineDash([7, 4]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }); }
      var ep = nar ? 11.5 : 14, et = 'everybody ' + show1(all); pill(c, et, G.x1 - (G.ex ? nar ? 48 : 56 : 10), ya, ep, INK, -1); if(!hid) paintAvg(c, ask);
      // the calendar
      var ct = F.d <= 0 ? S.q ? 'First time' : 'Today' : F.d >= 1 ? S.q ? 'Next time' : 'A week later' : S.q ? '…' : 'Day ' + Math.max(1, Math.round(F.d * 7)), cp = nar ? 12.5 : 15.5, cw = Math.max(wid(c, ct, cp) + 22, nar ? 62 : 84), chh = nar ? 27 : 36, cX = G.rw + (nar ? 7 : 12), cY = nar ? 6 : 9; if(G.ex || !hid){ rr(c, cX, cY + 2, cw, chh, 6, 'rgba(20,30,40,.25)'); rr(c, cX, cY, cw, chh, 6, '#FFFDF6'); c.save(); c.beginPath(); c.roundRect(cX, cY, cw, chh, 6); c.clip(); box(c, cX, cY, cw, nar ? 7 : 10, '#B4413C'); c.restore(); text(c, ct, cX + cw / 2, cY + chh / 2 + (nar ? 4 : 5.5), cp, INK, 'center'); if(F.d > 0 && F.d < 1 && !still){ var fl = F.d * 7 % 1; c.globalAlpha = 1 - fl; rr(c, cX, cY + (nar ? 7 : 10), cw, (chh - 10) * (1 - fl), 3, '#EDE6D2'); c.globalAlpha = 1; } }
      if(G.lane) paintLane(c);
    }
    /* the averages on the ruler: where each group was today, where it is now, and the gap between two groups */
    function paintAvg(c, ask){
      var o = S.st, q = o.q, nar = G.nar, px = nar ? S.q ? 12.5 : 11.5 : S.q ? 14.5 : 16, L = o.w ? [[q.a, q.a1, CB], [o.w.a, o.w.a1, CA]] : q.b.length ? [[q.a, q.a1, CA], [q.b, q.b1, CB]] : [[q.a, q.a1, CA]], two = L.length > 1 && !o.w, xc = two ? nar ? [20, 52] : S.q ? [30, 82] : [30, 74] : nar ? S.q ? [25, 25] : [19, 19] : [32, 32], moved = F.d > 0.02;
      if(o.none) return; L.forEach(function(g, i){ var z = mean(g[0]), y0 = yZ(g[1]), y = yZ(z), x = xc[i], col = g[2]; if(moved && Math.abs(y - y0) > 5){ dot(c, x, y0, nar ? 4 : 5.5, null, col); var d = y > y0 ? 1 : -1, h = Math.min(nar ? 8 : 12, Math.abs(y - y0)); line(c, [x, y0, x, y - d * h], col, nar ? 4 : 6); poly(c, [x, y, x - h * 0.75, y - d * h, x + h * 0.75, y - d * h], col); }
        var lb = S.q && S.q.p.pic.lab && S.q.p.pic.lab[i], t0 = lb ? lb[0] : show1(g[1]), t1 = lb && F.d === 0 ? lb[0] : lb && F.d === 1 ? lb[1] : show1(z), yp0 = y0 - (y >= y0 ? 1 : -1) * (nar ? 15 : 20); g.y = y; var far = moved && Math.abs(y - y0) > 5; g.yn = far ? y + (y >= y0 ? 1 : -1) * (nar ? 14 : 19) : y; if(far) c.globalAlpha = 0.9; if(far) pill(c, t0, x, yp0, two && nar ? 10 : px * 0.86, col, 0); c.globalAlpha = 1; pill(c, t1, x, g.yn, two && nar ? 10.5 : px, col, 0, true); });
      if(ask && F.d === 0){ var ye = yZ(L[0][1] / 2); line(c, [xc[0], yZ(L[0][1]) + (L[0][1] > 0 ? 16 : -16), xc[0], ye], CA, 3, [2, 6]); pill(c, '?', xc[0], ye, px, CA, 0); }
      if(two && F.d === 1 && Math.abs(L[0].y - L[1].y) > 7){ var bx = nar ? 72 : 102, a = L[0].y, b = L[1].y; line(c, [bx - 5, a, bx, a, bx, b, bx - 5, b], CG, 2.6); }
    }
    function paintLane(c){ var o = S.st, y = G.H - G.lane, nar = G.nar, yy = y + G.lane / 2 + (nar ? 9 : 0), a = nar ? 84 : 300, b = nar ? G.W - 92 : Math.min(G.W - 170, 760), t = o.kase === 'throws' ? 'What makes a score?' : 'What makes a headache day?'; if(nar) text(c, t, 10, y + 14, 12.5, INK); else text(c, t, 20, yy, Math.min(16, 180 / wid(c, t, 1)), INK); line(c, [a, yy, b, yy], '#BBA47A', 5); text(c, nar ? 'all luck' : 'all luck', a - 24, yy, nar ? 13 : 15, INK, 'right'); text(c, 'no luck', b + 24, yy, nar ? 13 : 15, INK); }

    /* ---- cue, tour, "?" */
    function knobEl(d){ return d.el.querySelector('.tk2-knob'); }
    var cue = K.cue(layer, { key: 'ips-rm-rope', text: 'Drag the rope, then let go', side: 'below', at: function(){ return [G.x1 - 24, yT(S.st.t) + 20]; } });
    var tour = K.tour({ key: 'ips-rm', label: 'Show me how', steps: [
      { id: 'week', text: 'These people have the worst headaches today. Let a week go by and watch them.', target: function(){ return sTime.el[1]; } },
      { id: 'luck', text: 'Show the luck. A flag marks each person’s usual level. Then switch between Today and A week later: who stands above their flag?', target: function(){ return bLuck; } },
      { id: 'rope', text: 'Now drag the rope far down, so that nearly everybody gets socks. How much do the socks “help” now?', target: function(){ return knobEl(kR); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ first(); clearTimeout(waitT); if(!S.q){ if(tab !== 'sell'){ tabs.value('sell'); tab = 'sell'; head.purpose(WHY.sell); } EX.sell = fresh(st0()); S.st = EX.sell; show(); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; clearTimeout(waitT); first(); S.st = EX[v]; purpose(); show(); T.event('intropsychology-tool-mode', { tool: SLUG, mode: v }); if(v === 'fair' && !EX.fair.time) later(900); }
    function show(){ sync(); F.col = {}; snap(); was = true; G = null; layout(true); words(); refHtml(); run(); }
    var ref = el('div', 'rm-ref');
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') + '<h3 class="ls-title-l">Falling back toward the average</h3><p>A score is part lasting, part luck. Whoever has a very high score had, more often than not, luck that pushed it up. Next time luck is dealt again, so on average the score is closer to the average of everybody. This is <b>regression toward the mean</b>. It works in both directions: very low scores come up.</p>' +
        '<h3 class="ls-title-l">How far?</h3><p>If two scores of the same people correlate at r, the part r of the distance to the average is left. With r = 0.5, people who are 3 points above the average will be about 1.5 above it next time.</p>' + T.dataTable(['r', 'Meaning', 'What a group 3 points above does'], [['1', 'no luck', 'stays 3 above'], ['0.5', 'half and half', 'about 1.5 above'], ['0', 'all luck', 'ends near the average']], 'How much is left') +
        '<h3 class="ls-title-l">In real life</h3><p>A web survey asked adults with migraine in the United States again every three months. Those with the most headache days (829 people) had 19.8 days a month at the start and 14.6 three months later. The other 7,759 hardly changed: 4.0 and then 4.1. This was not a trial, and no new treatment was tested (Serrano and others, 2017).</p><p>Flight instructors told Daniel Kahneman and Amos Tversky that praise after a smooth landing makes the next one worse, and harsh words after a rough one make it better. The two pointed out that this happens with no words at all.</p><p>This is why a treatment is compared with people who were picked in the same way and did not get it. Many treatments do beat that comparison. Falling back explains a part of a change, never proves that a treatment is useless.</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The people, the socks and all scores are invented. In life two more things help the socks: many complaints heal with time, and people who expect help feel better (the placebo effect). Both are left out here.</p><p>In Make it fair, luck is dealt so that these small halves show what a large study would. In real groups of this size the gap would jump around more.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'rm-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function make(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; }
    function newProblem(seed){ Z.cur = make(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p; if(!q.st) q.st = st0({ kase: 'plain', cure: 'plain', q: p.pic.q, w: null, rho: p.pic.q.rho, time: p.pic.done ? 1 : 0 }); S.st = q.st; var typed = p.key != null, num = null, inp = null;
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = ''; show();
      var form = el('form', 'rm-form'), msg = el('div', 'rm-msg'), sol = el('ol', 'rm-sol'), act = el('div', 'rm-act'), ops = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; if(num) num.classList.remove('is-no'); ops.forEach(function(l){ l.classList.remove('is-no'); }); }
      if(typed){ num = el('label', 'rm-num', '<span class="rm-lab">' + (p.type === 'steady' ? 'Correlation r' : 'Average next time') + '</span><span class="rm-in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" enterkeyhint="done">' + (p.unit ? '<span>' + p.unit + '</span>' : '') + '</span>'); inp = num.querySelector('input'); form.appendChild(num); form.addEventListener('input', clear); }
      else { var fs = el('fieldset', 'rm-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'rm-op', '<input type="radio" name="rm-op" value="' + o.key + '"><span>' + X.cap(o.t) + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); form.addEventListener('change', clear); }
      var chk = el('button', 'tk2-btn tk2-btn-pri rm-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && q.done, h = on ? below : card, l = (on ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, typed ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; } q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(k) k.classList.add('is-no'); if(num) num.classList.add('is-no');
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); var ks = typed ? X.num(p.type === 'steady' ? 0 : +p.key.toFixed(1)) : ''; if(p.type === 'steady') ks = String(p.key);
        if(typed){ if(shown) inp.value = ks; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        Z.n++; if(q.first && !shown) Z.right++; msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + (typed ? ks + (p.unit ? ' ' + p.unit : '') : X.cap(p.options.filter(function(o){ return o.key === p.answer; })[0].t)) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join(''); act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'rm-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('intropsychology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); F.d = 0; q.st.time = 1; go2(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; clearTimeout(waitT); cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, row, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; S.st = EX[tab]; purpose(); show(); if(tab === 'sell') cue.show(); }
      if(user) T.event('intropsychology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'rm-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = make(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__rm = { S: S, F: F, G: function(){ return G; }, settled: settled, mean: mean, people: P, tab: function(){ return tab; } };
  });
})();
