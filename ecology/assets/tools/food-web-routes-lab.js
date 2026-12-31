/* Food Web Routes Lab (ecology/tools/food-web-routes-lab.html): docs/tools-v2-food-web-routes-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a change travels along every route in a food web, and routes can disagree. Four real places. The student presses - or + beside a
   species; beads carry the change along the ropes (blue: more, orange: fewer). At the knot of a minus link a bead turns to the other color.
   When a bead arrives, that species moves by exactly this route's share (EcoMath.foodWebRoutesLab), so the beads add up to the final count.
   The drawn animals are counted from the same numbers as the plates. Test yourself uses webs cut out of one meadow.
   Kit: LevlKit2 on the Tool Studio; animals: EcoArt. */
(function(){
  'use strict';
  var T = window.EcoTools, M = window.EcoMath, K = window.LevlKit2, A = window.EcoArt, X = M && M.foodWebRoutesLab;
  if(!T || !X || !A) return;
  var SLUG = 'food-web-routes-lab', esc = T.esc, PI = Math.PI, rnd = A.rnd;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function lg(c, x0, y0, x1, y1, s){ var g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(function(v, i){ g.addColorStop(i / (s.length - 1), v); }); return g; }
  function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  var UP = '#1560BD', DN = '#C24A00', INK = '#1B2A33', HOP = 1.15; // more, fewer; seconds a bead needs for one rope

  /* where things stand, as shares of the picture: p the plate, a the ground its animals use, w the widest one. [wide, narrow] */
  var LAY = {
    kelp: { otter: [{ p: [0.2, 0.33], a: [0.04, 0.165, 0.42, 0.2], w: 92, row: 1 }, { p: [0.27, 0.27], a: [0.06, 0.13, 0.94, 0.175], w: 66, row: 1 }], urchin: [{ p: [0.2, 0.68], a: [0.03, 0.82, 0.42, 0.97], w: 58 }, { p: [0.26, 0.66], a: [0.03, 0.78, 0.52, 0.97], w: 42 }],
      kelp: [{ p: [0.63, 0.83], a: [0.48, 0.955, 0.8, 0.985], h: 0.7, row: 1 }, { p: [0.75, 0.87], a: [0.57, 0.965, 0.97, 0.985], h: 0.58, row: 1 }], rockfish: [{ p: [0.885, 0.62], a: [0.55, 0.28, 0.97, 0.52], w: 62 }, { p: [0.75, 0.36], a: [0.5, 0.45, 0.97, 0.62], w: 44 }] },
    island: { pig: [{ p: [0.145, 0.56], a: [0.03, 0.72, 0.31, 0.95], w: 92 }, { p: [0.26, 0.43], a: [0.05, 0.535, 0.47, 0.64], w: 54 }], eagle: [{ p: [0.5, 0.37], a: [0.3, 0.12, 0.7, 0.28], w: 88 }, { p: [0.5, 0.235], a: [0.05, 0.06, 0.8, 0.17], w: 58 }],
      fox: [{ p: [0.855, 0.56], a: [0.7, 0.72, 0.98, 0.95], w: 74 }, { p: [0.75, 0.43], a: [0.53, 0.535, 0.96, 0.64], w: 50 }], skunk: [{ p: [0.5, 0.71], a: [0.37, 0.86, 0.64, 0.97], w: 60 }, { p: [0.5, 0.76], a: [0.1, 0.85, 0.9, 0.97], w: 46 }] },
    shore: { star: [{ p: [0.13, 0.4], a: [0.02, 0.56, 0.24, 0.95], w: 74 }, { p: [0.27, 0.19], a: [0.03, 0.26, 0.47, 0.42], w: 46 }], mussel: [{ p: [0.38, 0.4], a: [0.27, 0.54, 0.49, 0.95], w: 66 }, { p: [0.735, 0.325], a: [0.53, 0.4, 0.97, 0.6], w: 40 }],
      seaweed: [{ p: [0.63, 0.4], a: [0.52, 0.58, 0.74, 0.96], w: 74 }, { p: [0.27, 0.545], a: [0.03, 0.63, 0.47, 0.83], w: 48 }], limpet: [{ p: [0.875, 0.4], a: [0.77, 0.56, 0.98, 0.95], w: 54 }, { p: [0.735, 0.71], a: [0.53, 0.79, 0.97, 0.96], w: 36 }] },
    lake: { crayfish: [{ p: [0.13, 0.46], a: [0.02, 0.6, 0.26, 0.95], w: 92 }, { p: [0.5, 0.235], a: [0.12, 0.32, 0.88, 0.385], w: 62, row: 1 }], snail: [{ p: [0.5, 0.36], a: [0.36, 0.46, 0.64, 0.61], w: 46 }, { p: [0.244, 0.485], a: [0.03, 0.57, 0.46, 0.66], w: 34 }],
      weed: [{ p: [0.5, 0.74], a: [0.34, 0.945, 0.66, 0.985], h: 0.2, row: 1 }, { p: [0.745, 0.485], a: [0.54, 0.655, 0.97, 0.67], h: 0.13, row: 1 }], algae: [{ p: [0.87, 0.46], a: [0.74, 0.6, 0.98, 0.95], w: 62 }, { p: [0.5, 0.78], a: [0.06, 0.865, 0.94, 0.97], w: 46 }] }
  };
  var LIVES = { rockfish: 'swim', eagle: 'fly', otter: 'float', crayfish: 'walk', snail: 'walk', skunk: 'walk', fox: 'walk', pig: 'walk' };

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var IDS = Object.keys(X.PLACES), EX = {}; IDS.forEach(function(id){ EX[id] = { id: id, s: -1, lev: 0, cut: 1, look: -1 }; });
    var S = { mode: 'explore', q: null, v: EX.kelp }, G = null, dpr = 1, font = 'sans-serif', bg = null, now0 = 0, raf = 0, last = 0, seen = true, SLOT = {}, MOST = {};
    var R = { x0: [0, 0, 0, 0], T: 99, act: null, end: 0, told: true, list: [] }; // the change on its way: x0 what the counts were when it began

    /* ---- the stage */
    var stage = el('div', 'fw-stage'), head = K.head({ purpose: 'See how a change in one species reaches the others', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'A place', value: 'kelp', big: true, items: IDS.map(function(id){ return { value: id, label: X.PLACES[id].name, short: X.PLACES[id].short }; }), onChange: function(v){ goTab(v); T.event('ecology-tool-use', { tool: SLUG, what: 'place-' + v }); } });
    var scene = el('div', 'fw-scene', '<svg class="fw-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="fw-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene), below = el('div', 'fw-below'); below.hidden = true;
    var cause = K.cause({ label: 'What happened, and why' }), why = el('div', 'fw-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t.replace(/\[\[\w+\||\]\]|<[^>]+>/g, ''); }, 400); }

    /* ---- plates: a name, a count, and - and + */
    var plates = el('div', 'fw-plates'), PL = []; layer.el.appendChild(plates);
    var back = el('button', 'fw-back', K.icon('again') + '<span>Back to normal</span>'); back.type = 'button'; back.setAttribute('aria-label', 'Back to normal'); layer.el.appendChild(back); back.addEventListener('click', function(){ first(); press(S.v.s, 0); });
    var kCut = K.drag(layer, { key: 'eco-fw-cut', label: 'How much pondweed the crayfish cut', min: 0, max: 4, step: 1, value: 1, track: [0, 0, 1, 0], chip: false, valuetext: function(v){ return X.CWORD[v]; }, onInput: function(v){ var q = S.v; q.cut = v; first(); if(q.lev) begin(); else { paint(); idle(); } } }); kCut.el.classList.add('is-cut');
    function makePlates(){
      plates.innerHTML = ''; PL = web().sp.map(function(k, i){
        var ex = !S.q, d = el('div', 'fw-pl' + (ex ? '' : ' is-q')), n = el(ex || S.q.p.type === 'routes' ? 'button' : 'div', 'fw-n', '<span class="fw-nm">' + X.cap(X.nm(k)) + '</span>' + (ex ? '<b></b>' : '') + '<i></i>'), a = null, b = null; if(n.tagName === 'BUTTON') n.type = 'button';
        if(ex){ a = el('button', 'fw-pm', '−'); b = el('button', 'fw-pm', '+'); a.type = b.type = 'button'; a.setAttribute('aria-label', X.cap(X.less(k)) + ' ' + X.nm(k)); b.setAttribute('aria-label', 'More ' + X.nm(k)); a.addEventListener('click', function(){ nudge(i, -1); }); b.addEventListener('click', function(){ nudge(i, 1); }); n.addEventListener('click', function(){ look(i); }); d.appendChild(a); d.appendChild(n); d.appendChild(b); }
        else { d.appendChild(n); if(n.type) n.addEventListener('click', function(){ if(S.q && S.q.tapSp) S.q.tapSp(i); }); }
        plates.appendChild(d); return { el: d, n: n, a: a, b: b, c: n.querySelector('b'), t: n.querySelector('i'), said: '' };
      });
    }
    function web(){ return S.q ? S.q.p.web : X.place(S.v.id, S.v.cut); }
    function first(){ cue.hide(true); }
    function nudge(i, d){ first(); tour.did('press'); var v = S.v, now = v.s === i ? v.lev : 0; press(i, clamp(now + d, -1, 1)); T.event('ecology-tool-use', { tool: SLUG, what: v.id + '-' + web().sp[i] + (d > 0 ? '-more' : '-fewer') }); }
    function press(i, lev){ var v = S.v; v.look = -1; v.s = i; v.lev = lev; begin(); }
    function look(i){ // tap a name: only the routes to that one
      var v = S.v; first(); if(!v.lev){ cause.say('Press − or + beside a species to change it.'); return; } if(i === v.s || v.look === i){ v.look = -1; begin(true); return; } v.look = i; tour.did('look'); begin(true); T.event('ecology-tool-use', { tool: SLUG, what: 'routes' });
    }

    /* ================================================================ the change on its way */
    function xNow(i){ var v = R.x0[i] * (1 - ease(R.T / 0.55)); R.list.forEach(function(q){ if(q.i === i) v += q.w * ease((R.T - q.t0) / q.d); }); return v; }
    function count(i){ return X.PLACES[S.v.id].n[i] * Math.exp(xNow(i)); }
    function begin(same){ // same: replay the beads, the counts stand
      var v = S.v, w = web(), a = v.lev ? X.act(v.id, v.s, v.lev, v.cut) : null; if(!same){ R.x0 = w.sp.map(function(k, i){ return xNow(i); }); R.list = a ? [{ i: v.s, w: v.lev * X.STEP, t0: 0, d: 0.6 }] : []; }
      R.act = a; R.edges = []; R.hop = 0; if(a) a.routes.forEach(function(q){ if(!same) R.list.push({ i: q.p[q.p.length - 1], w: q.w, t0: 0.35 + (q.p.length - 1) * HOP - 0.12, d: 0.8 }); if(q.small || v.look >= 0 && q.p[q.p.length - 1] !== v.look) return; beads(w, q.p, v.lev); });
      R.end = a ? 0.35 + R.hop * HOP + 0.8 : 0.6; if(!same) R.list.forEach(function(q){ R.end = Math.max(R.end, q.t0 + q.d); }); /* also a route too weak to be drawn has to arrive before the sentence gives the counts */ R.T = K.reduced() ? 99 : 0; R.told = false; sync();
      if(R.T < R.end && !same) cause.say(v.lev ? (v.lev > 0 ? 'Many ' : X.mass(w.sp[v.s]) ? 'Little ' : 'Few ') + X.nm(w.sp[v.s]) + '. Watch the change travel.' : 'Back to normal.'); if(R.T >= R.end) told(); run(); paint();
    }
    function beads(w, p, d){ var x = d; for(var i = 1; i < p.length; i++){ var sg = w.e[p[i]][p[i - 1]] > 0 ? 1 : -1, y = x * sg, key = p[i - 1] + '>' + p[i] + ':' + i + ':' + x; if(!R.edges.some(function(q){ return q.key === key; })) R.edges.push({ key: key, a: p[i - 1], b: p[i], x: x, y: y, sg: sg, t0: 0.35 + (i - 1) * HOP }); R.hop = Math.max(R.hop, i); x = y; } }
    function told(){
      R.told = true; if(S.q) return; var v = S.v; if(!v.lev){ idle(); aria(); return; } var t = v.look >= 0 ? routeLine() : X.line(v.id, v.s, v.lev, v.cut); cause.say(t); say(t); aria();
    }
    function routeLine(){
      var v = S.v, w = web(), q = X.to(R.act.routes, v.look).filter(function(r){ return !r.small; }), B = w.sp[v.look], o; if(!q.length) return 'No route worth counting leads from the ' + X.nm(w.sp[v.s]) + ' to the ' + X.nm(B) + '.';
      o = q.map(function(r){ var m = 0; for(var i = 1; i < r.p.length; i++) if(w.e[r.p[i]][r.p[i - 1]] < 0) m++; var end = r.sign * v.lev; return (r.p.length === 2 ? 'Straight there' : 'By way of the ' + r.p.slice(1, -1).map(function(i){ return X.nm(w.sp[i]); }).join(' and the ')) + ': ' + (m === 0 ? 'no minus' : m === 1 ? 'one minus turns it around' : m === 2 ? 'two minuses cancel' : 'three minuses turn it around') + ', so [[' + (end > 0 ? 'up' : 'dn') + '|' + X.amt(B, end) + ']].'; });
      return o.slice(0, 2).join(' ');
    }
    function idle(){ cause.say(S.v.id === 'lake' ? 'Press − or + beside a species. Crayfish reach the algae by two routes.' : 'Press − or + beside a species. Each rope runs from the food to the one that eats it.'); }
    function aria(){ if(S.q){ var w = web(); cv.setAttribute('aria-label', 'A food web. ' + w.links.map(function(l){ return l[4] ? X.cap(X.nm(l[0])) + ' and ' + X.nm(l[1]) + ' are rivals' : X.cap(X.nm(l[1])) + ' eat ' + X.nm(l[0]); }).join('. ') + '.'); return; }
      cv.setAttribute('aria-label', X.PLACES[S.v.id].name + ': ' + web().sp.map(function(k, i){ return Math.round(count(i)) + ' ' + X.nm(k); }).join(', ') + '.'); }

    function sync(){
      var v = S.v, ex = !S.q, w = web(); back.hidden = !ex || !v.lev; kCut.hide(!ex || v.id !== 'lake'); if(ex) kCut.value(v.cut); if(PL.length !== w.sp.length) return;
      PL.forEach(function(p, i){ if(!ex) return; var on = v.lev && v.s === i; p.el.classList.toggle('is-src', !!on); p.a.disabled = on && v.lev < 0; p.b.disabled = on && v.lev > 0; p.el.classList.toggle('is-dim', v.look >= 0 && !onRoute(i)); });
    }
    function onRoute(i){ return i === S.v.s || R.edges.some(function(e){ return e.a === i || e.b === i; }); }

    /* ================================================================ layout */
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800, land = vh < 540 && vw >= 700, ph = vw < 600; if(vw >= 1000){ scene.style.height = ''; return; } if(land){ scene.style.height = '430px'; return; }
      if(S.q){ scene.style.height = (ph ? 470 : 480) + 'px'; return; } var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = (ph ? clamp(Math.round(vh - Math.min(top, vh * 0.4) - 84), 540, 680) : clamp(Math.round(vh - Math.min(top, vh * 0.4) - 104), 600, 760)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 200) return; if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2, (window.devicePixelRatio || 1) * z); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var g = { W: W, H: H, nar: W < 700 || W < 900 && H >= 600 && !S.q, sm: W < 900 && !S.q || W < 700, ex: !S.q, top: 0 }; if(g.ex && S.v.id === 'lake') g.top = g.nar ? 54 : 0; G = g; bg = null; SLOT = {}; stage.classList.toggle('is-nar', g.sm); stage.classList.toggle('is-tiny', W < 350);
      if(g.ex){ var L = LAY[S.v.id]; MOST = X.most(S.v.id); g.node = web().sp.map(function(k, i){ var q = L[k][g.nar ? 1 : 0], h = H - g.top; return { k: k, x: q.p[0] * W, y: g.top + q.p[1] * h, a: [q.a[0] * W, g.top + q.a[1] * h, q.a[2] * W, g.top + q.a[3] * h], q: q, n: MOST[i] }; }); g.node.forEach(slots); } else spread(g);
      place(); paint();
    }
    function slots(n){ // where each animal of a species stands: a loose grid, filled in a mixed order, so few are spread out too
      var k = A.kinds[n.k], a = n.a, W = a[2] - a[0], H = Math.max(1, a[3] - a[1]), w, cols, rows, i, o = []; if(n.q.h){ w = n.q.h * G.H / k[1] * 100; cols = n.n; rows = 1; } else if(n.q.row){ cols = n.n; rows = 1; w = Math.min(n.q.w, W / cols * 1.25); }
      else { cols = 1; for(var c = 1; c <= n.n; c++){ var r = Math.ceil(n.n / c), s0 = Math.min(W / c / (k[0] / 100), H / r / (k[1] / 100) * 1.35); if(!w || s0 > w){ w = s0; cols = c; } } rows = Math.ceil(n.n / cols); w = Math.min(n.q.w, w * 0.96); }
      for(i = 0; i < cols * rows; i++){ var cc = i % cols, rw = Math.floor(i / cols), jx = (rnd(i, 21) - 0.5) * 0.4, jy = (rnd(i, 22) - 0.5) * 0.3; o.push({ x: a[0] + (cc + 0.5 + jx + (rows > 1 && rw % 2 ? 0.2 : -0.1) * (cols > 2 ? 1 : 0)) / cols * W, y: rows === 1 ? mix(a[1], a[3], rnd(i, 23)) : a[1] + (rw + 0.62 + jy) / rows * H, r: rnd(i, 24), i: i }); }
      o.sort(function(p, q){ return p.r - q.r; }); n.w = w; n.slot = o.slice(0, n.n); n.slot.forEach(function(p, j){ p.j = j; p.x = clamp(p.x, a[0] + w * 0.3, a[2] - w * 0.3); }); n.draw = n.slot.slice().sort(function(p, q){ return p.y - q.y; });
    }
    /* Test yourself: plants at the bottom, eaters above their food, in the order that keeps ropes off other species */
    function spread(g){
      var w = web(), n = w.sp.length, lev = w.sp.map(function(){ return 0; }), i, k; for(k = 0; k < 4; k++) w.links.forEach(function(l){ if(!l[4]) lev[w.sp.indexOf(l[1])] = Math.max(lev[w.sp.indexOf(l[1])], Math.min(3, lev[w.sp.indexOf(l[0])] + 1)); });
      var top = Math.max.apply(null, lev), rows = []; for(i = 0; i <= top; i++) rows.push([]); lev.forEach(function(l, j){ rows[l].push(j); }); var bw = g.nar ? 92 : 148, bh = g.nar ? 82 : g.H < 460 ? 96 : 124, y0 = bh * 0.62, y1 = g.H - bh * 0.62 - 4, best = null;
      function at(P){ var o = []; P.forEach(function(row, l){ row.forEach(function(j, c){ var m = row.length, x = m === 1 ? 0.5 + (l === 0 || l === top && top > 2 ? 0 : (l % 2 ? -0.16 : 0.16)) : 0.5 + (c - (m - 1) / 2) * Math.min(0.42, 0.86 / m); o[j] = { x: clamp(x * g.W, bw / 2 + 2, g.W - bw / 2 - 2), y: mix(y1, y0, top ? l / top : 0) + (m > 2 && c % 2 ? -bh * (g.nar ? 0.38 : 0.16) : 0) }; }); }); return o; }
      function cost(o, l, bow){ var a = o[w.sp.indexOf(l[0])], b = o[w.sp.indexOf(l[1])], c = 0, q = curve(a, b, bow), t; for(t = 0.12; t < 0.9; t += 0.08){ var p = q(t); o.forEach(function(m){ if(m === a || m === b) return; var u = Math.abs(p[0] - m.x) / (bw * 0.56), v = Math.abs(p[1] - m.y) / (bh * 0.56); if(u < 1 && v < 1) c += 4; }); if(p[0] < 8 || p[0] > g.W - 8 || p[1] < 8 || p[1] > g.H - 8) c += 3; } return c + Math.abs(bow) * 0.8; }
      function perms(a){ if(a.length < 2) return [a]; var o = []; a.forEach(function(x, i){ perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function(p){ o.push([x].concat(p)); }); }); return o; }
      (function go(l, P){ if(l < rows.length){ perms(rows[l]).forEach(function(p){ go(l + 1, P.concat([p])); }); return; } var o = at(P), c = 0, bows = w.links.map(function(q){ var b = [-0.1, 0.1, -0.28, 0.28, -0.5, 0.5].map(function(v){ return [cost(o, q, v), v]; }).sort(function(x, y){ return x[0] - y[0]; })[0]; c += b[0]; return b[1]; });
        for(var i = 0; i < w.links.length; i++) for(var j = i + 1; j < w.links.length; j++){ var a = w.links[i], b = w.links[j]; if(a[0] === b[0] || a[0] === b[1] || a[1] === b[0] || a[1] === b[1]) continue; var p = o[w.sp.indexOf(a[0])], q = o[w.sp.indexOf(a[1])], r = o[w.sp.indexOf(b[0])], t = o[w.sp.indexOf(b[1])]; if(side(p, q, r) !== side(p, q, t) && side(r, t, p) !== side(r, t, q)) c += 1.6; } if(!best || c < best.c) best = { c: c, o: o, bows: bows }; })(0, []);
      g.node = w.sp.map(function(k, i){ return { k: k, x: best.o[i].x, y: best.o[i].y, bw: bw, bh: bh }; }); g.bows = best.bows;
    }
    function side(a, b, c){ return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0; }
    function curve(a, b, bow){ var mx = (a.x + b.x) / 2 - (b.y - a.y) * bow, my = (a.y + b.y) / 2 + (b.x - a.x) * bow; return function(t){ var u = 1 - t; return [u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.y + 2 * u * t * my + t * t * b.y]; }; }
    function place(){
      if(!G) return; PL.forEach(function(p, i){ var n = G.node[i]; if(!n) return; p.el.style.left = n.x + 'px'; p.el.style.top = (S.q ? n.y + n.bh / 2 - 13 : n.y) + 'px'; if(!S.q){ n.hw = p.el.offsetWidth / 2 + 3; n.hh = p.el.offsetHeight / 2 + 3; } else { n.hw = Math.max(p.el.offsetWidth / 2 + 3, n.bw * 0.36); var u = A.kinds[n.k]; n.sw = Math.min(n.bw * 0.74, (n.bh - 30) / (u[1] / 100) * 0.98); n.up = Math.min(n.bh / 2 + 2, u[1] / 100 * n.sw + 31 - n.bh / 2); n.hh = n.bh / 2 + 2; } });
      if(G.ex && S.v.id === 'lake') kCut.place(G.nar ? [Math.min(G.W * 0.47, 250), 28, G.W - (G.W > 616 ? 214 : 86), 28] : [292, 34, 500, 34]); if(cue.active()) cue.place(); ropes();
    }
    function ropes(){ // each link as a curve between the edges of its two plates
      var w = web(); G.rope = w.links.map(function(l, i){
        var a = w.sp.indexOf(l[0]), b = w.sp.indexOf(l[1]), P = G.node[a], Q = G.node[b], bow = S.q ? G.bows[i] : l[4] === 'rivals' || l[4] === 'takes the space' ? 0.08 : 0.07, f = curve(P, Q, bow), t0 = 0, t1 = 1; function out(p, n){ return Math.abs(p[0] - n.x) > n.hw || n.y - p[1] > (n.up == null ? n.hh : n.up) || p[1] - n.y > n.hh; } while(t0 < 0.45 && !out(f(t0), P)) t0 += 0.01; while(t1 > 0.55 && !out(f(t1), Q)) t1 -= 0.01;
        return { a: a, b: b, l: l, at: function(u){ return f(mix(t0, t1, u)); } };
      });
    }
    function ropeOf(a, b){ return G.rope.filter(function(q){ return q.a === a && q.b === b || q.a === b && q.b === a; })[0]; }

    /* ================================================================ the clock */
    function run(){ if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(t){ raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, still = K.reduced(); last = t; if(!still) now0 += dt; R.T += dt; if(!R.told && R.T >= R.end) told(); paint(); if(!still && seen && !document.hidden) raf = requestAnimationFrame(tick); }
    A.onload(function(){ if(G) paint(); });

    /* ================================================================ painting: the five places */
    function canvas(w, h, f){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil(w * dpr); v.height = Math.ceil(h * dpr); c.scale(dpr, dpr); f(c); return v; }
    function stone(c, x, y, r, col, i){ c.save(); c.translate(x, y); c.fillStyle = 'rgba(10,25,30,.2)'; c.beginPath(); c.ellipse(r * 0.1, r * 0.1, r * 1.05, r * 0.4, 0, 0, 7); c.fill(); c.beginPath(); for(var k = 0; k < 9; k++){ var a = PI + PI * k / 8, q = r * (0.86 + rnd(i * 9 + k, 3) * 0.22); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.66); } c.quadraticCurveTo(0, r * 0.24, -r * 0.95, 0); c.closePath(); c.fillStyle = lg(c, 0, -r * 0.7, 0, r * 0.2, col); c.fill(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.4; c.beginPath(); c.arc(-r * 0.12, r * 0.05, r * 0.66, PI * 1.12, PI * 1.55); c.stroke(); c.restore(); }
    function hills(c, y, amp, seed, col, y1){ c.beginPath(); c.moveTo(0, y1); for(var x = 0; x <= G.W + 12; x += 12) c.lineTo(x, y - amp * (0.5 + 0.32 * Math.sin(x / G.W * 7 + seed) + 0.18 * Math.sin(x / G.W * 17 + seed * 3))); c.lineTo(G.W, y1); c.closePath(); c.fillStyle = col; c.fill(); }
    function cloud(c, x, y, w){ c.fillStyle = 'rgba(255,255,255,.85)'; [[0, 0, 0.2], [0.18, -0.1, 0.24], [0.42, -0.13, 0.27], [0.66, -0.05, 0.22], [0.82, 0.02, 0.15]].forEach(function(b){ c.beginPath(); c.ellipse(x + b[0] * w, y + b[1] * w, b[2] * w, b[2] * w * 0.62, 0, 0, 7); c.fill(); }); }
    function ground(){
      var id = S.q ? 'meadow' : S.v.id; return canvas(G.W, G.H, function(c){
        var W = G.W, H = G.H, t = G.top, h = H - t, i, x, y; function Y(v){ return t + v * h; }
        if(id === 'kelp' || id === 'lake'){
          var sea = id === 'kelp', sf = sea ? Y(0.155) : Y(0.08); c.fillStyle = lg(c, 0, 0, 0, sf, sea ? ['#A9D8F0', '#E8F6F8'] : ['#CFEBDD', '#EAF6E2']); c.fillRect(0, 0, W, sf + 2); if(sea){ cloud(c, W * 0.66, 30, G.nar ? 70 : 120); hills(c, sf + 1, 26, 2, '#8FB7A8', sf + 3); } else hills(c, sf + 2, G.nar ? 20 : 34, 4, '#8DBE86', sf + 4);
          c.fillStyle = lg(c, 0, sf, 0, H, sea ? ['#4FB3C4', '#2C8AA8', '#1B6488', '#154F70'] : ['#8FD3C2', '#5FB3A8', '#4C9A94']); c.fillRect(0, sf, W, H - sf);
          for(i = 0; i < 9; i++){ x = W * (i + 0.2 + rnd(i, 1) * 0.6) / 9; c.fillStyle = lg(c, 0, sf, 0, H * 0.9, ['rgba(255,255,235,.2)', 'rgba(255,255,235,0)']); c.beginPath(); c.moveTo(x, sf); c.lineTo(x + W * 0.035, sf); c.lineTo(x - W * 0.05, H * 0.92); c.lineTo(x - W * 0.13, H * 0.92); c.closePath(); c.fill(); }
          if(sea){ hills(c, H * 0.9, H * 0.2, 5, 'rgba(18,66,92,.55)', H); hills(c, H * 0.87, H * 0.09, 1, '#6B6F66', H); c.fillStyle = lg(c, 0, H * 0.82, 0, H, ['rgba(140,134,112,.0)', 'rgba(62,58,48,.55)']); c.fillRect(0, H * 0.8, W, H * 0.2); for(i = 0; i < W / 22; i++) stone(c, rnd(i, 11) * W, H * (0.86 + rnd(i, 12) * 0.15), 9 + rnd(i, 13) * 24, [['#9A9484', '#5E5A4E'], ['#7F8480', '#4B504D'], ['#A08C76', '#665645']][i % 3], i); }
          else { c.beginPath(); c.moveTo(0, Y(0.33)); for(x = 0; x <= W + 10; x += 14) c.lineTo(x, Y(0.31) + Math.sin(x / W * 8) * 7); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fillStyle = lg(c, 0, Y(0.3), 0, H, ['#8FB99C', '#CDBE86', '#B79F68']); c.fill(); for(i = 0; i < W / 14; i++){ x = rnd(i, 14) * W; y = mix(Y(0.36), H, rnd(i, 15)); c.fillStyle = i % 2 ? 'rgba(255,246,206,.28)' : 'rgba(92,78,40,.16)'; c.beginPath(); c.ellipse(x, y, 12 + rnd(i, 16) * 34, 2 + rnd(i, 17) * 3, 0, 0, 7); c.fill(); } for(i = 0; i < W / 40; i++) stone(c, rnd(i, 18) * W, mix(Y(0.4), H, rnd(i, 19)), 5 + rnd(i, 20) * 13, [['#C6C2B2', '#8B8776'], ['#A9ADA6', '#70756F']][i % 2], i + 40); }
        } else if(id === 'island' || id === 'meadow'){
          var hz = id === 'island' ? Y(G.nar ? 0.36 : 0.44) : H * 0.07; c.fillStyle = lg(c, 0, 0, 0, hz, ['#8CC7EC', '#DDF1F6']); c.fillRect(0, 0, W, hz + 4); if(id === 'island'){ cloud(c, W * 0.08, hz * 0.32, G.nar ? 74 : 150); cloud(c, W * 0.74, hz * 0.24, G.nar ? 66 : 128); }
          if(id === 'island'){ c.fillStyle = lg(c, 0, hz - 26, 0, hz + 8, ['#5BA7C9', '#3E86AE']); c.fillRect(0, hz - 24, W, 34); hills(c, hz - 2, G.nar ? 40 : 78, 2.4, '#B7B27A', hz + 14); hills(c, hz + 12, G.nar ? 26 : 44, 5.2, '#C9BE7B', hz + 30); } else { hills(c, hz + 6, 22, 1.5, '#8FBF93', hz + 12); hills(c, hz + 14, 14, 4, '#7FB46C', hz + 26); }
          c.fillStyle = lg(c, 0, hz, 0, H, id === 'island' ? ['#D6C985', '#C3B165', '#A9964E'] : ['#A9D27C', '#86BC58', '#6CA547']); c.fillRect(0, hz + 8, W, H - hz);
          for(i = 0; i < W * H / 1700; i++){ x = rnd(i, 31) * W; y = mix(hz + 14, H, rnd(i, 32)); var u = 0.5 + (y - hz) / (H - hz); c.strokeStyle = id === 'island' ? (i % 2 ? 'rgba(120,104,44,.5)' : 'rgba(238,226,160,.6)') : (i % 2 ? 'rgba(58,116,40,.42)' : 'rgba(206,236,150,.55)'); c.lineWidth = 1.3 * u; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 1, y - 7 * u, x + (rnd(i, 33) - 0.5) * 9 * u, y - 12 * u); c.stroke(); }
          if(id === 'island') [[0.04, 0.5, 1], [0.27, 0.47, 0.7], [0.68, 0.46, 0.75], [0.965, 0.5, 1.05]].forEach(function(q, j){ oak(c, q[0] * W, hz + (G.nar ? 16 : 26) * q[2], (G.nar ? 40 : 82) * q[2], j); }); else for(i = 0; i < W / 26; i++){ x = rnd(i, 41) * W; y = mix(hz + 24, H, rnd(i, 42)); c.fillStyle = ['#FFF3B8', '#fff', '#F7C7DE'][i % 3]; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); }
        } else { // a rocky shore at low tide
          var w0 = Y(G.nar ? 0.115 : 0.2); c.fillStyle = lg(c, 0, 0, 0, w0, ['#9FCDE4', '#E9F3EF']); c.fillRect(0, 0, W, w0); cloud(c, W * 0.62, w0 * 0.42, G.nar ? 74 : 150); c.fillStyle = lg(c, 0, w0 - 14, 0, w0 + 40, ['#4F9DB8', '#2F7D9C']); c.fillRect(0, w0 - 14, W, 60);
          c.beginPath(); c.moveTo(0, H); for(x = 0; x <= W + 10; x += 16) c.lineTo(x, w0 + 24 + Math.sin(x / 47) * 6 + Math.sin(x / 19 + 2) * 3 + (rnd(x, 2) - 0.5) * 5); c.lineTo(W, H); c.closePath(); c.fillStyle = lg(c, 0, w0, 0, H, ['#8E8C86', '#77746E', '#5C5852']); c.fill();
          for(i = 0; i < W / 16; i++){ x = rnd(i, 51) * W; y = mix(w0 + 40, H, rnd(i, 52)); var L = 30 + rnd(i, 53) * 90; c.strokeStyle = i % 2 ? 'rgba(30,28,26,.24)' : 'rgba(255,255,255,.16)'; c.lineWidth = 1 + rnd(i, 54) * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L * 0.5, y + (rnd(i, 55) - 0.5) * 26, x + L, y + (rnd(i, 56) - 0.3) * 24); c.stroke(); } for(i = 0; i < W * H / 2300; i++){ x = rnd(i, 57) * W; y = mix(w0 + 36, H, rnd(i, 58)); c.fillStyle = i % 3 ? 'rgba(238,234,222,.5)' : 'rgba(40,38,34,.3)'; c.beginPath(); c.arc(x, y, 1 + rnd(i, 59) * 1.9, 0, 7); c.fill(); }
          [[0.27, 0.97, 0.11], [0.77, 0.985, 0.13], [0.5, 0.47, 0.06]].forEach(function(q){ c.fillStyle = '#3F8AA0'; c.beginPath(); c.ellipse(q[0] * W, Y(q[1]), q[2] * W, 13, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(210,240,244,.5)'; c.beginPath(); c.ellipse(q[0] * W - q[2] * W * 0.2, Y(q[1]) - 3, q[2] * W * 0.5, 3.4, 0, 0, 7); c.fill(); });
        }
      });
    }
    function oak(c, x, y, h, i){ c.fillStyle = 'rgba(70,60,20,.25)'; c.beginPath(); c.ellipse(x, y, h * 0.62, h * 0.1, 0, 0, 7); c.fill(); c.strokeStyle = '#6A5138'; c.lineCap = 'round'; c.lineWidth = h * 0.09; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - h * 0.03, y - h * 0.25, x + h * 0.04, y - h * 0.42); c.moveTo(x, y - h * 0.24); c.lineTo(x - h * 0.2, y - h * 0.44); c.stroke(); [[-0.32, -0.5, 0.24, '#4F6E3B'], [0.3, -0.52, 0.25, '#587A40'], [0, -0.66, 0.3, '#66894A'], [-0.12, -0.8, 0.17, '#7A9C57']].forEach(function(b){ c.fillStyle = b[3]; c.beginPath(); c.ellipse(x + b[0] * h, y + b[1] * h, b[2] * h * 1.1, b[2] * h * 0.8, 0, 0, 7); c.fill(); }); }
    function motion(c){ // what moves all the time: waves, bubbles
      var id = S.q ? '' : S.v.id, W = G.W, h = G.H - G.top, i; if(id !== 'kelp' && id !== 'lake' && id !== 'shore') return; var y = G.top + h * (id === 'kelp' ? 0.155 : id === 'lake' ? 0.08 : (G.nar ? 0.115 : 0.2) + 0.012); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4;
      for(var k = 0; k < (id === 'shore' ? 3 : 1); k++){ c.beginPath(); for(i = 0; i <= W + 8; i += 8) c.lineTo(i, y + k * 9 + Math.sin(i / 26 + now0 * 1.3 + k * 2) * 2.6); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; }
      if(id === 'kelp') for(i = 0; i < 12; i++){ var u = (now0 * (0.05 + rnd(i, 61) * 0.05) + rnd(i, 62)) % 1, X0 = rnd(i, 63) * W + Math.sin(now0 + i) * 5; c.strokeStyle = 'rgba(230,250,255,.6)'; c.lineWidth = 1.2; c.beginPath(); c.arc(X0, mix(G.H * 0.9, y + 8, u), 2 + rnd(i, 64) * 3, 0, 7); c.stroke(); }
    }

    /* ================================================================ painting: animals, ropes, beads */
    function sprite(c, k, x, y, w, seed, flip, al){ var ph = K.reduced() ? 1 : Math.floor((now0 * (k === 'kelp' || k === 'weed' || k === 'seaweed' ? 0.22 : 0.4) + rnd(seed, 71)) * 8) % 8, q = A.sprite(k, w, dpr, ph, seed); c.globalAlpha = al == null ? 1 : al; if(flip){ c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(q.v, -q.x, y - q.y, q.w, q.h); c.restore(); } else c.drawImage(q.v, x - q.x, y - q.y, q.w, q.h); c.globalAlpha = 1; }
    function flock(c, n, i){
      var v = count(i), still = K.reduced(), life = LIVES[n.k], t = now0; v = Math.max(0, v); var whole = Math.round(v); if(R.T > R.end) v = whole;
      n.draw.forEach(function(p){
        var a = clamp(v - p.j, 0, 1); if(a <= 0.02) return; var x = p.x, y = p.y, w = n.w * (0.86 + rnd(p.i, 25) * 0.22), flip = rnd(p.i, 26) < 0.5, ph = rnd(p.i, 27) * 6.28;
        if(!still && life){ var sp = life === 'swim' ? 0.35 : life === 'fly' ? 0.3 : 0.12, am = life === 'swim' ? n.w * 0.5 : life === 'fly' ? n.w * 0.45 : life === 'float' ? 5 : n.w * 0.16; x += Math.sin(t * sp * 2 + ph) * am; if(life !== 'float') flip = Math.cos(t * sp * 2 + ph) > 0; y += life === 'swim' || life === 'fly' ? Math.sin(t * 0.9 + ph) * 5 : life === 'float' ? Math.sin(t * 1.3 + ph) * 2.4 : 0; }
        if(n.k === 'star') flip = false; var g = ease(a); if(life === 'walk' || n.k === 'limpet' || n.k === 'urchin'){ c.fillStyle = 'rgba(20,25,10,.2)'; c.beginPath(); c.ellipse(x, y, w * 0.42 * g, w * 0.07, 0, 0, 7); c.fill(); } sprite(c, n.k, x, y, w * mix(0.45, 1, g), p.i + i * 7, flip, Math.min(1, a * 1.6));
      });
    }
    function text(c, t, x, y, px, col, al){ c.font = '900 ' + px + 'px ' + font; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }
    function pill(c, t, x, y, px, back0, col, ln){ c.font = '900 ' + px + 'px ' + font; var w = c.measureText(t).width + px * 1.2, h = px * 1.7; x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = back0; c.fill(); if(ln){ c.lineWidth = 1.6; c.strokeStyle = ln; c.stroke(); } text(c, t, x, y + 0.6, px, col); }
    function rope(c, q, lit, dim){
      var i, n = 22, feed = !q.l[4], wide = 5; if(!S.q && S.v.id === 'lake' && q.l[0] === 'weed' && q.l[1] === 'crayfish') wide = 3 + S.v.cut * 1.7; c.globalAlpha = dim ? 0.28 : 1; c.lineCap = 'round'; c.lineJoin = 'round';
      function path(a, b){ c.beginPath(); for(i = 0; i <= n; i++){ var p = q.at(mix(a, b, i / n)); c.lineTo(p[0], p[1]); } } var z0 = q.at(0), z1 = q.at(1), e = feed ? 1 - Math.min(0.3, (wide + 5) / Math.max(20, Math.hypot(z1[0] - z0[0], z1[1] - z0[1]))) : 1; path(0, e); if(lit){ c.strokeStyle = '#FFE45C'; c.lineWidth = wide + 9; c.stroke(); } c.setLineDash(feed ? [] : [11, 9]); c.strokeStyle = 'rgba(38,24,10,.9)'; c.lineWidth = wide + 3; c.stroke(); c.strokeStyle = feed ? '#E2B873' : '#F4F1E4'; c.lineWidth = wide; c.stroke(); c.setLineDash([]);
      if(feed){ c.setLineDash([3, 6]); c.strokeStyle = 'rgba(120,76,28,.75)'; c.lineWidth = wide * 0.55; c.stroke(); c.setLineDash([]); var p = q.at(1), r = q.at(e - 0.02), a = Math.atan2(p[1] - r[1], p[0] - r[0]), L = wide + 11; c.save(); c.translate(p[0], p[1]); c.rotate(a); c.beginPath(); c.moveTo(2, 0); c.lineTo(-L, -L * 0.62); c.lineTo(-L * 0.72, 0); c.lineTo(-L, L * 0.62); c.closePath(); c.fillStyle = '#E2B873'; c.strokeStyle = 'rgba(38,24,10,.95)'; c.lineWidth = 2; c.fill(); c.stroke(); c.restore(); } c.globalAlpha = 1;
    }
    function knot(c, q, e, on, twice){ // the sign of a link in the direction the change goes
      var p = q.at(twice ? (e.a === q.a ? 0.66 : 0.34) : 0.5), r = G.nar ? 11 : 13; c.beginPath(); c.arc(p[0], p[1], r * (on ? 1.25 : 1), 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0] - r * 0.5, p[1]); c.lineTo(p[0] + r * 0.5, p[1]); if(e.sg > 0){ c.moveTo(p[0], p[1] - r * 0.5); c.lineTo(p[0], p[1] + r * 0.5); } c.stroke(); }
    function bead(c, q, e, u){
      function at(z){ return q.at(e.a === q.a ? z : 1 - z); } for(var k = 7; k >= 0; k--){ var z = u - k * 0.035; if(z < 0) continue; var p = at(z), col = (z < 0.5 ? e.x : e.y) > 0 ? UP : DN, r = (G.nar ? 9.5 : 12) * (1 - k * 0.09); c.globalAlpha = k ? 0.32 - k * 0.035 : 1; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fillStyle = col; c.fill(); if(!k){ c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); text(c, (z < 0.5 ? e.x : e.y) > 0 ? '▲' : '▼', p[0], p[1] + 0.5, r * 1.05, '#fff'); } } c.globalAlpha = 1;
    }
    function paint(){
      if(!G) return; var c = cx, i, ex = !S.q, q = S.q, w = web(), lit = {}; if(!bg) bg = ground(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); motion(c);
      var focus = ex && S.v.look >= 0; if(ex) G.node.map(function(n, j){ return [n, j]; }).sort(function(a, b){ return (a[0].k === 'kelp' ? 0 : 1) - (b[0].k === 'kelp' ? 0 : 1); }).forEach(function(n){ flock(c, n[0], n[1]); });
      if(focus) R.edges.forEach(function(e){ lit[key(e.a, e.b)] = 1; }); if(q) (q.lit || []).forEach(function(p){ for(i = 1; i < p.length; i++) lit[key(p[i - 1], p[i])] = 1; });
      G.rope.forEach(function(r){ rope(c, r, lit[key(r.a, r.b)], focus && !lit[key(r.a, r.b)]); });
      if(!ex) G.node.forEach(function(n, j){ var sw = n.sw; c.fillStyle = 'rgba(28,60,20,.22)'; c.beginPath(); c.ellipse(n.x, n.y + n.bh / 2 - 27, sw * 0.44, sw * 0.08, 0, 0, 7); c.fill(); sprite(c, n.k, n.x, n.y + n.bh / 2 - 27, sw, j + 1, false); });
      G.rope.forEach(function(r){ if(!r.l[4]) return; var p = r.at(0.5); if(!ex && G.nar){ pill(c, 'rivals', p[0], p[1] - 19, 10.5, 'rgba(255,253,244,.95)', INK, '#6B5A3C'); return; } var px = G.nar ? 11.5 : 13, hor = Math.abs(r.at(1)[0] - r.at(0)[0]) > Math.abs(r.at(1)[1] - r.at(0)[1]); pill(c, r.l[4], p[0] + (hor ? 0 : G.nar ? 0 : 0), p[1] + (hor ? 26 : 25), px, 'rgba(255,253,244,.95)', INK, '#6B5A3C'); });
      var E = R.edges || []; E.forEach(function(e){ var u = (R.T - e.t0) / HOP; if(u > 0.36 && !(q && !q.done && q.p.type !== 'x')) knot(c, ropeOf(e.a, e.b), e, u > 0.4 && u < 0.62, E.some(function(z){ return z.a === e.b && z.b === e.a; })); });
      E.forEach(function(e){ var u = (R.T - e.t0) / HOP; if(u > 0 && u < 1) bead(c, ropeOf(e.a, e.b), e, u); });
      if(ex && S.v.id === 'lake') cutWords(c); plateText();
    }
    function key(a, b){ return a < b ? a + '-' + b : b + '-' + a; }
    function cutWords(c){ var n = G.nar, px = n ? 13 : 15; rr(c, 8, 7, n ? G.W - (G.W > 616 ? 200 : 72) : 520, n ? 41 : 54, 14); c.fillStyle = 'rgba(255,253,244,.95)'; c.fill(); c.strokeStyle = '#7A8F6E'; c.lineWidth = 1.6; c.stroke(); text(c, 'Pondweed they cut:', n ? 18 : 22, n ? 19 : 26, px, INK, 'left'); text(c, X.CWORD[S.v.cut], n ? 18 : 22, n ? 36 : 45, px, '#2F6428', 'left'); }
    function plateText(){
      var ex = !S.q, q = S.q; PL.forEach(function(p, i){ var t = '', cls = '', n; if(ex){ n = Math.round(count(i)); var b = X.PLACES[S.v.id].n[i]; if(p.said !== n){ p.said = n; p.c.textContent = n; } cls = n > b ? 'is-up' : n < b ? 'is-dn' : ''; t = n === b ? 'as usual' : (n > b ? '▲ was ' : '▼ was ') + b; }
        else { var g = q.tag && q.tag[i]; if(q.done && i !== q.p.s && R.edges.some(function(e){ return e.b === i && R.T < e.t0 + HOP; })) g = 0; // the word comes with the bead
          if(g){ cls = g > 0 ? 'is-up' : g < 0 ? 'is-dn' : 'is-any'; t = g > 0 ? (G.nar ? '▲' : '▲ more') : g < 0 ? (G.nar ? '▼' : '▼ ' + X.less(web().sp[i])) : G.nar ? '?' : 'either way'; } if(q.trail && q.trail.indexOf(i) >= 0) cls += ' is-on'; if(i === q.p.s && q.p.type !== 'help') cls += ' is-src'; if(i === q.p.to) cls += ' is-to'; }
        if(p.t.textContent !== t) p.t.textContent = t; ['is-up', 'is-dn', 'is-any', 'is-on', 'is-to'].forEach(function(k){ p.el.classList.toggle(k, (' ' + cls + ' ').indexOf(' ' + k + ' ') >= 0); }); if(!ex) p.el.classList.toggle('is-src', cls.indexOf('is-src') >= 0); });
    }

    function goTab(id){ S.v = EX[id]; tabs.value(id); var v = S.v; v.look = -1; show(); cue.hide(false); if(!K.used('eco-fw-press')) cue.show(); refHtml(); }
    function show(){ G = null; PL = []; makePlates(); var v = S.v, n = web().sp.length, i; R.x0 = []; for(i = 0; i < n; i++) R.x0.push(0); R.list = []; R.edges = []; R.hop = 0; R.T = 99; R.end = 0; R.told = true;
      if(!S.q && v.lev){ var a = X.act(v.id, v.s, v.lev, v.cut); a.x.forEach(function(x, i){ R.list.push({ i: i, w: x, t0: -9, d: 1 }); }); R.act = a; a.routes.forEach(function(q){ if(!q.small) beads(a.web, q.p, v.lev); }); } sync(); layout(true); if(!S.q) told(); else aria(); run(); }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function at(n){ var r = n.getBoundingClientRect(), z = scene.getBoundingClientRect(), k = z.width / (G ? G.W : 1) || 1; return [(r.left + r.width / 2 - z.left) / k, (r.bottom - z.top) / k + 2]; }
    var cue = K.cue(layer, { key: 'eco-fw-press', text: 'Tap − : make them rare', side: 'below', at: function(){ var p = PL[0]; return p && p.a ? at(p.a) : [60, 60]; } });
    var tour = K.tour({ key: 'eco-fw', label: 'Show me how', steps: [
      { id: 'press', text: 'Press − beside the otters. A bead carries the change along the ropes. At a minus knot it turns to the other color.', target: function(){ return PL[0] && PL[0].a; } },
      { id: 'look', text: 'Tap a name, such as Kelp, to light only the routes that lead there.', target: function(){ return PL[2] && PL[2].n; } },
      { id: 'lake', text: 'In the lake bed two routes push against each other. Change how much pondweed the crayfish cut, and another route wins.', target: function(){ return tabs.el.querySelectorAll('.tk2-tab')[3]; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    tabs.el.addEventListener('click', function(){ if(S.v.id === 'lake') tour.did('lake'); });
    function startTour(){ cue.hide(false); if(!S.q){ EX.kelp.lev = 0; goTab('kelp'); cue.hide(false); } tour.start(true); }
    var ref = el('div', 'fw-ref'); function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button> You can also tap a name to light its routes.</p>') +
        '<h3 class="ls-title-l">Reading a route</h3><p>An arrow points from the food to the one that eats it. A change can run both ways along a rope. From an eater to its food the link is <b>minus</b>: more eaters, less food. From food to its eater it is <b>plus</b>. Multiply the signs along a route: an even number of minuses gives plus. If all routes agree, the arrows are enough. If they disagree, you need to know how strong each link is.</p>' +
        '<h3 class="ls-title-l">Four names</h3><p><b>Trophic cascade:</b> down the chain past the prey, as from otters to kelp. <b>Apparent competition:</b> two prey share an enemy, as pigs and foxes do. <b>Exploitation competition:</b> two eaters share a food. <b>Indirect facilitation:</b> an eater holds down a rival, as sea stars do for seaweed.</p>' +
        '<h3 class="ls-title-l">What was measured</h3><p><b>Kelp forest:</b> in the 1990s sea otters in western Alaska fell by about 25% a year, probably eaten by killer whales, and kelp became 12 times thinner (Estes and others, 1998). <b>Fox island:</b> on Santa Cruz Island foxes fell from about 1,300 to 133 between 1993 and 1999, and spotted skunks were trapped 17 times as often (Roemer and others, 2002). <b>Rocky shore:</b> without sea stars, mussels took over and 15 species became 8 (Paine, 1966). <b>Lake bed:</b> in cages in a Wisconsin lake, crayfish cut snails and pondweed. Each patch of leaf carried more algae, but with fewer leaves there was probably less algae in all: two effects in conflict (Lodge and others, 1994).</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>The counts are invented. The swings for kelp, foxes and skunks were set near the measured ones; the other link strengths are our own choice. You hold one species at a third or at three times its usual number, and the tool shows where the others settle. Each web leaves out most of its species, and time, seasons and chance. The rule about routes that agree holds when every part of the web would settle by itself. In Test yourself the meadow and its strengths are invented.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'fw-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){ seed = seed || 10000 + Math.floor(Math.random() * 89999); Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null }; S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, w = p.web, N = function(i){ return X.nm(w.sp[i]); }; s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>'; card.innerHTML = ''; below.innerHTML = '';
      q.lit = p.type === 'chain' || p.type === 'type' ? [p.path] : []; q.tag = {}; q.trail = []; if(p.d && p.type !== 'routes' && p.type !== 'help' && p.type !== 'type') q.tag[p.s] = p.d; q.tapSp = null; show();
      var form = el('form', 'fw-form'), msg = el('div', 'fw-msg'), sol = el('ol', 'fw-sol'), act = el('div', 'fw-act'), ops = [], inp = null, num = null, got = [], stepA = []; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); form.querySelectorAll('.fw-step.is-no').forEach(function(x){ x.classList.remove('is-no'); }); }
      if(p.type === 'chain') p.key.forEach(function(k, i){ var j = p.path[i + 1], f = el('fieldset', 'fw-step', '<legend>' + X.cap(N(j)) + '</legend>'); [[1, '▲ More'], [-1, '▼ ' + X.cap(X.less(w.sp[j]))]].forEach(function(o){ var l = el('label', 'fw-tw ' + (o[0] > 0 ? 'is-up' : 'is-dn'), '<input type="radio" name="fw-s' + i + '"><span>' + o[1] + '</span>'); l.firstChild.addEventListener('change', function(){ stepA[i] = o[0]; q.tag[j] = o[0]; clear(); paint(); }); f.appendChild(l); }); form.appendChild(f); });
      else if(p.type === 'routes'){
        var tr = el('div', 'fw-trail'), list = el('ul', 'fw-list'), undo = btn('Undo the last step', 'fw-quiet', function(){ if(q.trail.length > 1) q.trail.pop(); draw(); }); form.appendChild(tr); form.appendChild(undo); form.appendChild(list);
        var draw = function(){ tr.innerHTML = '<span class="fw-lab">Your route</span> ' + q.trail.map(function(i){ return '<b>' + X.cap(N(i)) + '</b>'; }).join(' → ') + ' → …'; undo.disabled = q.trail.length < 2; q.lit = q.done ? q.lit : [q.trail]; list.innerHTML = ''; got.forEach(function(k, n){ var li = el('li', '', '<span>' + k.split('-').map(function(i){ return N(+i); }).join(' → ') + '</span>'), x = el('button', '', 'Remove'); x.type = 'button'; x.setAttribute('aria-label', 'Remove route ' + (n + 1)); x.addEventListener('click', function(){ got.splice(n, 1); clear(); draw(); }); if(!q.done) li.appendChild(x); list.appendChild(li); }); paint(); };
        q.trail = [p.s]; q.tapSp = function(i){ if(q.done) return; clear(); var t = q.trail, at0 = t[t.length - 1], k = t.indexOf(i); if(k >= 0){ t.length = k + 1; draw(); return; } if(!w.e[i][at0] && !w.e[at0][i]){ msg.innerHTML = '<div class="tk2-note is-info">No rope joins the ' + N(at0) + ' and the ' + N(i) + '.</div>'; return; } t.push(i); if(i === p.to){ var r = t.join('-'); if(got.indexOf(r) < 0) got.push(r); else msg.innerHTML = '<div class="tk2-note is-info">You have that route already.</div>'; q.trail = [p.s]; } draw(); }; draw();
      } else if(p.options){ var fs = el('fieldset', 'fw-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'fw-op', '<input type="radio" name="fw-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      else { num = el('label', 'fw-num', '<span class="fw-lab">In the end</span><span class="fw-in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" enterkeyhint="done"><span>' + p.unit + '</span></span>'); inp = num.querySelector('input'); form.appendChild(num); q.lit = [p.up, p.dn]; paint(); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); var chk = el('button', 'tk2-btn tk2-btn-pri fw-check', p.type === 'routes' ? 'These are all' : 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (q.done || p.type === 'routes'), h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); }; q.place();
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var k = ops.filter(function(l){ return l.inp.checked; })[0], v = X.check(p, p.type === 'chain' ? stepA : p.type === 'routes' ? got : inp ? inp.value : k ? k.o.key : null); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; } if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); if(v.at != null) form.querySelectorAll('.fw-step')[v.at].classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function answer(){ return p.type === 'chain' ? X.cap(X.amt(w.sp[p.to], p.key[p.key.length - 1])) + ' by this route' : p.type === 'routes' ? (p.key.length === 1 ? 'One route' : p.key.length + ' routes') : p.type === 'decide' ? p.key + ' ' + p.unit : p.options.filter(function(o){ return o.key === p.answer; })[0].t; }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); }); if(inp){ if(shown) inp.value = p.key; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); } if(p.type === 'chain' || p.type === 'routes') form.hidden = true;
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); }); Z.n++; if(q.first && !shown) Z.right++; q.trail = []; play();
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + answer() + '.</span></p>'; sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'fw-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('ecology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); layout(); seeTop(); try{ msg.querySelector('.tk2-ok-t').focus({ preventScroll: true }); }catch(e){}
      }
      function play(){ // the answer runs along the ropes
        var P = p.path ? [p.path] : X.to(X.routes(w.e, p.s), p.to).map(function(r){ return r.p; }), d = p.d || 1, x; R.edges = []; R.hop = 0; P.forEach(function(r){ beads(w, r, d); }); R.T = K.reduced() ? 99 : 0; R.end = 0.35 + R.hop * HOP; R.told = true; q.lit = P; q.tag = {}; q.tag[p.s] = d;
        if(p.path) for(x = d, d = 1; d < p.path.length; d++){ x *= w.e[p.path[d]][p.path[d - 1]] > 0 ? 1 : -1; q.tag[p.path[d]] = x; } else { var v = p.type === 'decide' ? (p.key > p.N ? 1 : -1) : X.verdict(w, p.s, p.to); q.tag[p.to] = v === 'both' ? 'any' : p.type === 'decide' ? v : v * d; } run(); paint();
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); } else { S.q = null; goTab(S.v.id); } refHtml(); if(user) T.event('ecology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works'); s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'fw-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore');
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = { p: X.generate(M.rng(+sd[1]), Z.type || undefined), seed: +sd[1], done: false, tries: 0, first: null }; go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else goTab('kelp');
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__fw = { S: S, R: R, G: function(){ return G; }, busy: function(){ return R.T < R.end; }, counts: function(){ return PL.map(function(p, i){ return S.q ? null : count(i); }); }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); }, tap: function(i){ PL[i].n.click(); } };
  });
})();
