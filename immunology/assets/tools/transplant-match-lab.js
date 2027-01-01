/* Transplant Match Lab (immunology/tools/transplant-match-lab.html): docs/tools-v2-transplant-match-lab-brief.md.
   OWNED BY THIS TOOL ONLY.
   One idea: a match compares genes, a crossmatch looks for antibody, and only the second (with the blood group) can
   stop an operation.

   The picture: the patient and the people who offer a kidney, rendered, standing in the clinic; in front of them the
   three questions a lab asks, in order: a dish of the donor's red cells in the patient's serum, a well of the donor's
   white cells in the same serum, and the two typing cards. Tap a donor and all three answer; the kidney travels until
   something stops it. Second tab: a hundred donors, thinned by each antibody. People, dish rims and cards are SVG;
   cells, antibodies and the kidney move on a LevlFx.canvas. Model: ImmMath.transplantMatchLab. Kit: LevlKit2. */
(function(){
  'use strict';
  var T = window.ImmTools, M = window.ImmMath, K = window.LevlKit2, X = M && M.transplantMatchLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  var SLUG = 'transplant-match-lab', A = FX.art;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  /* one color per idea: the three genes, the antibody, a type that is new, stop, go */
  var C = { A: '#0F766E', B: '#B45309', DR: '#6D28D9', ab: '#1D4ED8', fresh: '#BE185D', stop: '#B91C1C', ok: '#15803D', warn: '#B45309', red: '#C2413F' };
  var AB = ['A2', 'A1', 'A3', 'B44', 'B7', 'B35', 'DR4', 'DR15'];
  // when each answer arrives (seconds after the tap), and when the kidney has finished its trip
  var TM = { blood: 0.8, cross: 2.0, card: 2.7, end: 3.6 };

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null };
    var st = { tab: 'one', cs: X.caseOf('family'), pt: 0, dn: -1, test: 'cdc', t: 99, seen: {}, abs: [], preset: 'family' };

    /* ---- the stage */
    var stage = el('div', 'tm-stage');
    var tabs = K.tabs({ label: 'Two views', big: true, value: 'one', items: [{ value: 'one', label: 'One donor', short: 'One donor' }, { value: 'pool', label: 'A hundred donors', short: '100 donors' }],
      onChange: function(v){ st.tab = v; cue.hide(true); paintCtl(); head.purpose(PURPOSE[v]); layout(true); refLater(); say(cause.text()); } });
    var PURPOSE = { one: 'A match compares genes. A crossmatch looks for antibody.', pool: 'Each antibody rules out more donors' };
    var head = K.head({ purpose: PURPOSE.one, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'tm-scene', '<svg class="tm-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="tm-bg"></g><g class="tm-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.tm-bg'), gCv = svg.querySelector('.tm-cv');
    var field = el('div', 'tm-field'), hits = el('div', 'tm-hits');
    field.setAttribute('aria-hidden', 'true');
    scene.appendChild(field); scene.appendChild(hits);
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var ctl = el('div', 'tm-ctl'), cause = K.cause({ label: 'What happened' }), live = el('p', 'tk2-sr');
    live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });
    var EXPLORE = [tabs.el, head.el, cause.el, ctl];
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 200); }

    /* ---- the controls */
    function chipRow(label, title){ var r = el('div', 'tm-row'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', label); if(title) r.appendChild(el('span', 'tm-row-t', title)); ctl.appendChild(r); return r; }
    function chip(row, cls, key, long, short, fn){
      var b = el('button', cls, short ? '<span class="tm-long">' + long + '</span><span class="tm-short">' + short + '</span>' : long);
      b.type = 'button'; b.setAttribute('data-id', key); if(short) b.setAttribute('aria-label', long); b.addEventListener('click', fn); row.appendChild(b); return b;
    }
    var pre = chipRow('Five cases to try'), testRow = chipRow('How the crossmatch is done', 'Crossmatch by'), abRow = chipRow('Antibodies in the patient\u2019s serum', 'The serum attacks'), poolRow = chipRow('Three patients to try');
    X.CASES.forEach(function(c){ chip(pre, 'tm-p', c.id, c.t, c.short, function(){ setCase(c.id); }); });
    [['cdc', 'Killing cells', ''], ['flow', 'Flow cytometer', ''], ['bead', 'Beads', '']].forEach(function(t){
      chip(testRow, 'tm-c', t[0], t[1], '', function(){ st.test = t[0]; tour.did('test'); if(st.dn >= 0) run(TM.blood); else { paintCtl(); layout(true); } }); });
    AB.forEach(function(a){ chip(abRow, 'tm-c', a, a, '', function(){ var i = st.abs.indexOf(a); if(i < 0) st.abs.push(a); else st.abs.splice(i, 1); cue.hide(true); poolChanged(); }); });
    [['none', 'Never sensitized', 'No antibodies', []], ['some', 'After one pregnancy', 'One pregnancy', ['A2']], ['many', 'After a lost graft', 'A lost graft', ['A2', 'B44', 'DR4', 'B7', 'DR15']], ['all', 'Nearly everyone ruled out', 'Nearly all', AB.slice()]].forEach(function(p){
      chip(poolRow, 'tm-p', p[0], p[1], p[2], function(){ st.abs = p[3].slice(); cue.hide(true); poolChanged(); }); });
    function mark(row, on){ [].forEach.call(row.querySelectorAll('button'), function(b){ var v = on(b.getAttribute('data-id')); b.classList.toggle('is-on', v); b.setAttribute('aria-pressed', v ? 'true' : 'false'); }); }
    function paintCtl(){
      var one = st.tab === 'one', ks = st.abs.slice().sort().join();
      pre.hidden = testRow.hidden = !one; abRow.hidden = poolRow.hidden = one;
      mark(pre, function(id){ return id === st.preset; }); mark(testRow, function(id){ return id === st.test; }); mark(abRow, function(id){ return st.abs.indexOf(id) >= 0; });
      mark(poolRow, function(id){ return ks === ({ none: '', some: 'A2', many: 'A2,B44,B7,DR15,DR4', all: AB.slice().sort().join() })[id]; });
    }
    function setCase(id){
      var c = X.caseOf(id); cue.hide(true); st.cs = c; st.pt = 0; st.dn = -1; st.seen = {}; st.preset = id; st.test = c.test || 'cdc'; st.t = 99;
      if(c.pick){ st.dn = c.donors.map(function(d){ return d.id; }).indexOf(c.pick); run(0); } else { paintCtl(); layout(true); }
      say(c.t + '. ' + cause.text());
      if(!K.reduced() && scene.animate) scene.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    }
    function choose(i){ st.dn = i; cue.hide(true); tour.did('pick'); run(0); }
    function toPatient(i){ if(st.pt === i) return; st.pt = i; if(st.dn >= 0) run(0); else layout(true); }
    var stepT = [];
    /* play the bench from a moment on: the answers arrive one after another, and the words wait for them */
    function run(from){
      stepT.forEach(clearTimeout); stepT = [];
      seat();
      if(K.reduced()){ st.t = 99; done(); return; }
      st.t = from || 0; st.at = now(); st.from = st.t;
      paintCtl(); layout(true);
      [TM.blood, TM.cross, TM.card, TM.end].forEach(function(x){ if(x > st.t) stepT.push(setTimeout(function(){ st.t = Math.max(st.t, x + 0.01); if(x === TM.end) done(); else { render(); } }, (x - st.t) * 1000 + 30)); });
      if(FC) FC.kick();
    }
    function done(){ st.t = 99; st.seen[P().id + '>' + D().id] = 1; paintCtl(); layout(true); refLater(); say(cause.text()); if(FC) FC.kick(); }
    function now(){ return (window.performance && performance.now ? performance.now() : Date.now()) / 1000; }
    function clock(){ return st.t >= 99 ? 99 : st.from + now() - st.at; }
    function P(){ return st.cs.patients[st.pt]; }
    function D(){ return st.dn < 0 ? null : st.cs.donors[st.dn]; }
    function V(){ return D() ? X.verdict(D(), P(), st.test) : null; }

    /* ================================================================ layout */
    var G = null;
    function geo(W, H){
      var g = { W: W, H: H, plain: !!S.q, pool: st.tab === 'pool' && !S.q, wide: W >= 700, low: H < 330 };
      if(g.plain) return g;
      if(g.pool){ g.floor = g.wide ? H * 0.42 : H * 0.34; return g; }
      g.floor = g.low ? H * 0.42 : W >= 860 ? clamp(H * 0.45, 170, 270) : g.wide ? 216 : 186;
      g.ph = g.floor - (g.low ? 24 : g.wide ? 34 : 50);
      var m = g.wide ? 12 : 8, y = g.floor + (g.low ? 27 : 42), h;
      g.trio = W >= 860 || g.low; if(g.trio){ var w = (W - m * 4) / 3; h = H - y - m; g.pan = [0, 1, 2].map(function(i){ return [m + i * (w + m), y, w, h]; }); }
      else { var w2 = (W - m * 3) / 2, h1 = g.wide ? 230 : clamp(w2 + 16, 150, 236); y = g.floor + (g.wide ? 52 : 48); g.pan = [[m, y, w2, h1], [m * 2 + w2, y, w2, h1], [m, y + h1 + m, W - m * 2, H - y - h1 - m * 2]]; }
      g.cap = !g.low && g.pan[0][3] > 165;
      g.well = [0, 1].map(function(i){
        var p = g.pan[i], top = p[1] + 32, bot = p[1] + p[3] - (!g.cap ? 8 : g.trio && p[2] > 425 ? 28 : 42), rx = Math.min(p[2] * 0.46, (bot - top) * 1.25), ry = (bot - top) / 2;
        if(!g.trio) ry = Math.min(ry, rx * 0.94);
        return { x: p[0] + p[2] / 2, y: (top + bot) / 2, rx: rx, ry: ry };
      });
      return g;
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 640){ scene.style.height = ''; return; }
      var W = scene.clientWidth, w2 = (W - 24) / 2, want = S.q ? (W >= 700 ? 380 : 330) : W >= 700 ? (st.tab === 'pool' ? 540 : 216 + 52 + 230 + 12 + 190 + 12) : st.tab === 'pool' ? 560 : 186 + 48 + clamp(w2 + 16, 150, 236) + 8 + 176 + 8;
      if(vh < 640) want = Math.max(236, Math.min(want, vh - 156));
      scene.style.height = f1(want) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      fitHeight();
      var W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 180) return;
      if(!force && G && G.W === W && G.H === H) return;
      G = geo(W, H); themeIn();
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      field.hidden = G.plain; hits.hidden = G.plain || G.pool;
      scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-low', !!G.low && !G.plain);
      drawBg(); render();
      if(FC) FC.kick();
      if(cue.active()) cue.place();
    }
    function tx(x, y, t, cls, a, fill){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + (fill ? ' style="fill:' + fill + '"' : '') + '>' + t + '</text>'; }
    function pill(x, y, t, col, o){
      o = o || {}; var w = t.length * (o.k || 7.1) + 18, h = 22;
      return '<g><rect x="' + f1(o.end ? x - w : x - w / 2) + '" y="' + f1(y - h / 2) + '" width="' + f1(w) + '" height="' + h + '" rx="11" fill="' + col + '"/>' + tx(o.end ? x - w / 2 : x, y + 4.5, t, 'tm-pill', 'middle') + '</g>';
    }
    function drawBg(){
      var W = G.W, H = G.H, o = '', id = A.uid();
      if(G.plain){ gBg.innerHTML = '<rect width="' + W + '" height="' + H + '" class="tm-paper0"/>'; return; }
      var fl = G.floor;
      o += '<defs>' + A.grad(id, [[0, '#FBF7EF'], [1, '#EFE6D6']]) + A.grad(id + 'f', [[0, '#C9B79C'], [1, '#B49E80']]) + '</defs>';
      o += '<g class="tm-room"><rect width="' + W + '" height="' + f1(fl) + '" fill="url(#' + id + ')"/>';
      // a clinic corridor: a window with sky, a door, a rail along the wall
      var wx = W * (G.wide ? 0.27 : 0.3), ww = clamp(W * 0.12, 60, 160), wh = fl * 0.5, wy = fl * 0.1;
      [0, 1, 2].forEach(function(i){
        var x = wx + i * W * (G.wide ? 0.25 : 0.27), c = id + 'c' + i;
        o += '<defs><clipPath id="' + c + '"><rect x="' + f1(x) + '" y="' + f1(wy) + '" width="' + f1(ww) + '" height="' + f1(wh) + '" rx="4"/></clipPath></defs><g clip-path="url(#' + c + ')"><rect x="' + f1(x) + '" y="' + f1(wy) + '" width="' + f1(ww) + '" height="' + f1(wh) + '" fill="#CFE6F5"/>' +
          A.cloud(x + ww * 0.12, wy + wh * (0.42 + 0.1 * i), ww * 0.5, { i: i, amp: ww * 0.12, op: 0.95 }) + '<path fill="#BBD6B4" d="' + A.ridge(x - 4, x + ww + 4, wy + wh * 0.92, wh * 0.26, 4, 3 + i, wy + wh, 1) + '"/>' + A.tree(x + ww * (0.75 - i * 0.2), wy + wh * 1.05, wh * 0.55, 'oak', 1, i) + '</g>' +
          '<path d="M' + f1(x) + ' ' + f1(wy) + 'h' + f1(ww) + 'v' + f1(wh) + 'h' + f1(-ww) + 'zM' + f1(x + ww / 2) + ' ' + f1(wy) + 'v' + f1(wh) + '" fill="none" stroke="#fff" stroke-width="5"/>';
      });
      o += '<rect y="' + f1(fl * 0.72) + '" width="' + W + '" height="' + f1(fl * 0.28) + '" fill="#DDE7E4"/><rect y="' + f1(fl * 0.71) + '" width="' + W + '" height="4" fill="#B9A68B"/>';
      o += '<rect y="' + f1(fl - 6) + '" width="' + W + '" height="' + f1(H - fl + 6) + '" fill="url(#' + id + 'f)"/>' + A.grain(W, fl + 4, H, 3) + '</g>';
      gBg.innerHTML = o;
    }

    /* ---- where people stand */
    function spots(){
      var n = st.cs.donors.length, m = st.cs.patients.length, W = G.W, per = G.wide ? (m > 1 ? 0.14 : 0.17) : (m > 1 ? 0.2 : 0.2), left = W * per * m, o = { p: [], d: [] }, i;
      for(i = 0; i < m; i++) o.p.push(W * per * (i + 0.5));
      var span = W - left - W * 0.02, step = Math.min(span / n, G.wide ? 190 : 90), x0 = left + (span - step * n) / 2;
      for(i = 0; i < n; i++) o.d.push(x0 + step * (i + 0.5));
      o.step = Math.min(step, W * per); o.left = left; return o;
    }
    function badge(d){                                          // what the bench has already said about this donor
      if(!st.seen[P().id + '>' + d.id]) return null;
      var v = X.verdict(d, P(), st.test);
      return v.stop === 'blood' || v.stop === 'cross' ? { t: 'stopped', c: C.stop } : v.stop === 'warn' ? { t: 'antibody', c: C.warn } : { t: v.count + ' new', c: C.ok };
    }
    function person(p, x, on, dim){
      var h = G.ph * (on ? 1.05 : 1), y = G.floor + 6 + (on ? 4 : 0);
      return '<g class="tm-man' + (on ? ' is-on' : '') + '"' + (dim ? ' opacity=".55"' : '') + '>' + (on ? '<ellipse cx="' + f1(x) + '" cy="' + f1(y - 2) + '" rx="' + f1(h * 0.24) + '" ry="' + f1(h * 0.05) + '" fill="#FFF3B8" opacity=".95"/>' : '') + A.person(x, y, h, 0, { who: p.who, exact: true }) + '</g>';
    }
    function tag(p, x, on, col, w){
      var y = G.floor + (G.low ? 14 : 22), name = p.name, big = G.low || G.wide && w >= (p.name.length + 9) * 6.9 + 22, t1 = big ? name + (G.low ? ', ' : ', group ') + p.blood : name, ww = big ? t1.length * 6.9 + 18 : Math.max(name.length * 6.4 + 11, 46), hh = big ? 22 : 32;
      if(!big && ww > w - 3){ var parts = name.replace('Partner of', 'Partner').split(' '); t1 = name.length > 9 ? (parts[0].slice(0, 7) + (parts[1] ? ' ' + parts[1] : '')) : name; ww = Math.min(w - 3, Math.max(40, t1.length * 6 + 8)); }
      var o = '<rect x="' + f1(x - ww / 2) + '" y="' + f1(y - 11) + '" width="' + f1(ww) + '" height="' + hh + '" rx="9" class="tm-tag" style="' + (on ? 'stroke:' + col + ';stroke-width:2.5' : '') + '"/>' + tx(x, y + 4.5, t1, 'tm-tagt', 'middle');
      if(!big) o += tx(x, y + 17, 'group ' + p.blood, 'tm-tags', 'middle');
      return o;
    }
    function render(){
      if(!G) return;
      if(G.plain){ var g0 = G, kq = clamp(Math.min(G.W / 600, G.H / 420), 1, 1.65); G = { W: g0.W / kq, H: g0.H / kq, wide: g0.wide, plain: true }; gCv.innerHTML = '<g transform="scale(' + kq.toFixed(3) + ')">' + drawQ(S.q.p, S.q.done) + '</g>'; G = g0; svg.setAttribute('aria-label', qAria(S.q.p)); return; }
      if(G.pool){ drawPool(); return; }
      var sp = spots(), o = '', d = D(), v = V(), t = st.t, i;
      st.cs.patients.forEach(function(p, k){ o += person(p, sp.p[k], st.pt === k && st.cs.patients.length > 1, st.cs.patients.length > 1 && st.pt !== k); });
      o += '<path d="M' + f1(sp.left) + ' ' + f1(G.floor * 0.12) + 'V' + f1(G.floor - 8) + '" stroke="#A8977C" stroke-width="2" stroke-dasharray="3 6" opacity=".7"/>';
      st.cs.donors.forEach(function(q, k){ o += person(q, sp.d[k], st.dn === k, false); });
      st.cs.patients.forEach(function(p, k){ o += tag(p, sp.p[k], st.pt === k, C.ab, sp.step); });
      st.cs.donors.forEach(function(q, k){
        o += tag(q, sp.d[k], st.dn === k, C.ok, sp.step);
        var b = badge(q); if(b && !(st.dn === k && t < 99)) o += pill(sp.d[k], Math.max(12, G.floor - G.ph * (G.wide ? 1.06 : 1.1) - (G.low ? 2 : 0)), b.t, b.c, { k: G.wide ? 7.1 : 6.2 });
      });
      o += panels(d, v, t);
      gCv.innerHTML = o; placeHits(sp); words(d, v, t);
    }
    function panels(d, v, t){
      var o = '', N = ['Blood group', st.test === 'bead' ? 'Bead test' : 'Crossmatch', 'HLA types'], p = P();
      var ans = [null, null, null];
      if(d){
        if(t > TM.blood) ans[0] = v.blood ? ['fits', C.ok] : ['stop', C.stop];
        if(t > TM.cross) ans[1] = v.cross.positive ? (v.cross.level >= 3 ? [st.test === 'bead' ? 'antibody' : 'positive', C.stop] : [st.test === 'bead' ? 'antibody' : 'positive', C.warn]) : ['negative', C.ok];
        if(t > TM.card) ans[2] = [v.count + ' of 6 new', C.fresh];
      }
      G.pan.forEach(function(r, i){
        o += '<rect x="' + f1(r[0] + 2) + '" y="' + f1(r[1] + 4) + '" width="' + f1(r[2]) + '" height="' + f1(r[3]) + '" rx="14" fill="#3A2A12" opacity=".2"/><rect x="' + f1(r[0]) + '" y="' + f1(r[1]) + '" width="' + f1(r[2]) + '" height="' + f1(r[3]) + '" rx="14" class="tm-paper"/>';
        o += '<circle cx="' + f1(r[0] + 19) + '" cy="' + f1(r[1] + 17) + '" r="10" class="tm-num"/>' + tx(r[0] + 19, r[1] + 21.5, i + 1, 'tm-numt', 'middle') + tx(r[0] + (G.wide ? 35 : 32), r[1] + 22, N[i], 'tm-tt');
        if(ans[i]) o += pill(r[0] + r[2] - 8, r[1] + 17, ans[i][0], ans[i][1], { end: true, k: G.wide ? 7.1 : 5.9 });
      });
      G.well.forEach(function(w, i){
        if(i === 1 && st.test === 'bead'){ return; }
        o += '<ellipse cx="' + f1(w.x) + '" cy="' + f1(w.y + 4) + '" rx="' + f1(w.rx + 4) + '" ry="' + f1(w.ry + 3) + '" fill="#9FB3BF" opacity=".55"/><ellipse cx="' + f1(w.x) + '" cy="' + f1(w.y) + '" rx="' + f1(w.rx + 3) + '" ry="' + f1(w.ry + 2) + '" fill="#F7FBFD" stroke="#B9CBD5" stroke-width="2"/><ellipse cx="' + f1(w.x) + '" cy="' + f1(w.y + 1) + '" rx="' + f1(w.rx - 3) + '" ry="' + f1(w.ry - 3) + '" fill="' + (i ? '#E9F1FA' : '#FBEFE6') + '"/>';
      });
      if(G.cap){
        var y0 = G.pan[0][1] + G.pan[0][3], x0 = G.well[0].x, x1 = G.well[1].x, an = X.bloodAnti(p.blood).map(function(a){ return 'anti-' + a; });
        var c0 = d ? ['group ' + d.blood + ' red cells', 'in serum with ' + (an.length ? an.join(' and ') : 'no anti-A or anti-B')] : ['the donor\u2019s red cells', 'in the patient\u2019s serum'];
        var c1 = st.test === 'bead' ? ['one HLA type on each bead', 'in the patient\u2019s serum'] : ['the donor\u2019s white cells', 'in the patient\u2019s serum' + (st.test === 'cdc' ? (G.wide ? ', with complement and dye' : '') : '')];
        [c0, c1].forEach(function(c, i){ if(G.trio && G.pan[0][2] > 425) o += tx(i ? x1 : x0, y0 - 10, c.join(' '), 'tm-cap', 'middle'); else o += tx(i ? x1 : x0, y0 - 22, c[0], 'tm-cap', 'middle') + tx(i ? x1 : x0, y0 - 8, c[1].replace('in serum with', 'serum:'), 'tm-cap', 'middle'); });
      }
      var r3 = G.pan[2];
      o += cards(d, p, [r3[0] + 8, r3[1] + 34, r3[2] - 16, r3[3] - 42], !d || t < TM.cross ? -1 : t > TM.card ? 6 : 6 * (t - TM.cross) / (TM.card - TM.cross), { d: d ? d.name : 'Donor', p: p.name });
      return o;
    }
    /* the two typing cards: donor above, patient below. upto: how many donor boxes have been compared (-1: none) */
    function cards(d, p, r, upto, N){
      var o = '', x0 = r[0], y0 = r[1], w = r[2], h = r[3], lw = clamp(w * 0.2, G.low ? 62 : 70, 110), cw = (w - lw) / 3, bh = clamp((h - 34) / 2, 20, 54), gap2 = clamp(h - 26 - bh * 2, 6, 30), yd = y0 + 18 + Math.max(0, (h - 22 - bh * 2 - gap2) / 2), yp = yd + bh + gap2, k = 0;
      var bw = Math.min((cw - 10) / 2, 66), fs = clamp(bw * 0.3, 11, 16);
      function lab(t, y){ var full = t.length * 8 <= lw; return full ? tx(x0 + 2, y + bh / 2 + 5, t, 'tm-tt') : tx(x0 + 2, y + bh / 2 + 5, t, 'tm-tags2'); }
      o += lab(N.d, yd) + lab(N.p, yp);
      X.LOCI.forEach(function(l, i){
        var cx = x0 + lw + cw * (i + 0.5);
        o += tx(cx, yd - 8, 'HLA-' + l, 'tm-loc', 'middle', C[l]);
        [d, p].forEach(function(q, row){
          var y = row ? yp : yd, ty = q ? X.typesAt(q, l) : ['?', '?'];
          [0, 1].forEach(function(j){
            var x = cx + (j ? 3 : -bw - 3), t = ty[j], same = q && !t; if(same) t = ty[0];
            var idx = row ? -1 : k++, fresh = !row && q && !same && idx < upto && X.typesAt(p, l).indexOf(t) < 0;
            o += '<g' + (fresh ? ' class="tm-pop"' : '') + '><rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(bw) + '" height="' + f1(bh) + '" rx="8" ' + (fresh ? 'fill="' + C.fresh + '" stroke="' + C.fresh + '"' : 'class="tm-box' + (same ? ' is-same' : '') + '"') + ' stroke-width="2"/>' +
              '<text x="' + f1(x + bw / 2) + '" y="' + f1(y + bh / 2 + fs * 0.36) + '" class="tm-ty' + (fresh ? ' is-new' : '') + '" style="font-size:' + f1(fs) + 'px" text-anchor="middle"' + (same ? ' opacity=".5"' : '') + '>' + t + '</text></g>';
          });
        });
      });
      return o;
    }
    /* beads show every antibody of the serum, also those this donor has nothing for */
    function others(d, p){ var o = X.sortT(Object.keys(p.abs)).filter(function(a){ return X.types(d).indexOf(a) < 0; }); return o.length ? 'The bead' + (o.length > 1 ? 's' : '') + ' with ' + X.list(o) + ' light' + (o.length > 1 ? '' : 's') + ' too, but ' + d.the + ' lacks that type. ' : ''; }
    function words(d, v, t){
      var p = P(), who = '[[ab|' + cap(p.the) + ']]', L;
      if(!d){
        var ab = X.sortT(Object.keys(p.abs));
        cause.say((st.cs.patients.length > 1 ? 'Neither patient can take a kidney from their own partner. Tap a donor, then the other patient, and check each pair. ' : 'Tap someone who offers a kidney. ') +
          'This patient is group ' + p.blood + (ab.length ? ', and the serum already holds antibodies against [[ab|' + X.list(ab) + ']].' : ' and has no antibodies against foreign HLA.'));
      } else if(t < 99) cause.say('Testing ' + d.the + '\u2019s cells against the serum of ' + p.the + '\u2026');
      else {
        L = [];
        if(!v.blood) L.push('[[stop|Stopped at the blood group.]] ' + cap(d.the) + ' is group ' + d.blood + ', and a group ' + p.blood + ' patient makes anti-' + v.hit.join(' and anti-') + ', so the red cells clump. ');
        if(v.cross.positive){
          var ty = X.list(v.cross.seen);
          if(st.test === 'bead') L.push('The beads with [[ab|' + ty + ']] light up, and ' + d.the + ' carries ' + (v.cross.seen.length > 1 ? 'those types' : 'that type') + '. ' + (v.cross.level >= 3 ? 'That much antibody would kill the graft\u2019s vessels. ' : 'It is a small amount, a warning rather than a stop. ') + others(d, p));
          else if(st.test === 'cdc') L.push((v.blood ? '[[stop|Stopped at the crossmatch.]] ' : '') + 'Antibody against [[ab|' + ty + ']] is waiting in the serum, and it kills ' + d.the + '\u2019s cells. ');
          else L.push(v.cross.level >= 3 ? (v.blood ? '[[stop|Stopped at the crossmatch.]] ' : '') + 'Antibody against [[ab|' + ty + ']] coats the cells, and there is plenty of it. ' : '[[warn|A warning.]] A little antibody against [[ab|' + ty + ']] sits on the cells. It is too little to kill them, and only a more sensitive test than the killing one shows it. ');
        } else if(v.cross.bound.length) L.push('This test finds nothing, yet the serum holds a little antibody against [[ab|' + X.list(v.cross.bound) + ']], which ' + d.the + ' carries. Try the ' + (st.test === 'cdc' ? 'flow cytometer' : 'beads') + '. ');
        if(!v.stop) L.push('[[ok|Nothing rules this kidney out.]] ' + (v.count ? cap(d.the) + ' brings [[fresh|' + v.count + ' new type' + (v.count > 1 ? 's' : '') + ']], which T cells may react to later: that shifts the odds and does not stop the operation.' : 'There is no new HLA type either: a full match.'));
        else if(v.stop !== 'warn') L.push(v.count === 0 ? 'The HLA types match in all six places, and that does not help.' : 'The [[fresh|' + v.count + ' new type' + (v.count > 1 ? 's' : '') + ']] did not decide it.');
        cause.say(L.join(''));
      }
      svg.setAttribute('aria-label', (st.cs.patients.length > 1 ? 'Two patients' : 'A patient') + ' and ' + st.cs.donors.length + ' people who offer a kidney. ' + (d ? cap(d.the) + ' is chosen for ' + p.the + '. ' + (t < 99 ? 'The tests are running.' : 'Blood group ' + (v.blood ? 'fits' : 'does not fit') + ', ' + X.TESTS[st.test].name + ' ' + (v.cross.positive ? 'positive' : 'negative') + ', ' + v.count + ' of 6 HLA types new.') : 'Nobody is chosen yet.'));
    }

    /* ---- real buttons over the people */
    function placeHits(sp){
      var act = document.activeElement && hits.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : '';
      hits.innerHTML = '';
      function add(k, x, lab, on, fn){
        var b = el('button', 'tm-hit' + (on ? ' is-on' : '')), w = Math.min(sp.step - 4, 130); b.type = 'button'; b.setAttribute('data-k', k); b.setAttribute('aria-label', lab); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.style.cssText = 'left:' + f1(x - w / 2) + 'px;top:' + f1(Math.max(2, G.floor - G.ph * 1.08)) + 'px;width:' + f1(w) + 'px;height:' + f1(G.ph * 1.08 + 24) + 'px'; b.addEventListener('click', fn); hits.appendChild(b); if(act === k) b.focus({ preventScroll: true });
      }
      if(st.cs.patients.length > 1) st.cs.patients.forEach(function(p, i){ add('p' + i, sp.p[i], p.name + ', blood group ' + p.blood + '. Test donors for this patient', st.pt === i, function(){ toPatient(i); }); });
      st.cs.donors.forEach(function(d, i){ var b = badge(d); add('d' + i, sp.d[i], d.name + ', blood group ' + d.blood + ', offers a kidney' + (b ? '. Result: ' + b.t : ''), st.dn === i, function(){ choose(i); }); });
    }

    /* ================================================================ a hundred donors */
    var CR = ['adult-cA', 'female-cF', 'adult2-cC', 'female2-cG', 'adult3-cD', 'female-cH', 'adult-cB', 'femaleold-cH', 'adult2-cJ', 'female2-cF', 'adultold-cE', 'female-cX', 'adult3-cE', 'adult-cW', 'female2-cX', 'adult2-cW'];
    var poolKey = '';
    function drawPool(){
      var W = G.W, H = G.H, big = W >= 860 || G.low, cols = W >= 600 ? 20 : 10, rows = 100 / cols, left = big ? W * 0.27 : 0, top = big ? 0 : 168, x0 = left + (big ? 10 : 12), sx = (W - x0 - 12) / cols;
      var ph = big ? Math.min(H * 0.36, sx * 3.1) : Math.min(120, sx * (cols > 10 ? 3.1 : 2.5)), y0 = top + ph + 14, sy = (H - 14 - y0) / (rows - 1), key = [W, H, 'x'].join(), i, o = '';
      if(poolKey !== key || !gCv.querySelector('.tm-crowd')){
        for(i = 0; i < 100; i++){ var r = Math.floor(i / cols), c = i % cols; o += '<g class="tm-one" data-i="' + i + '">' + A.person(x0 + sx * (c + 0.5 + (r % 2 ? 0.22 : -0.22)), y0 + r * sy, ph, 0, { who: CR[(i * 7 + r * 3) % CR.length], exact: true }) + '</g>'; }
        gCv.innerHTML = '<g class="tm-crowd">' + o + '</g><g class="tm-side"></g>'; poolKey = key;
      }
      [].forEach.call(gCv.querySelectorAll('.tm-one'), function(g){ g.classList.toggle('is-out', X.blocked(X.POOL[+g.getAttribute('data-i')], st.abs)); });
      var share = X.cpra(st.abs), leftN = Math.round(100 - share * 100), side = '', bx = 12, bw = big ? left - 14 : W - 24, bh = big ? H - 24 : 146;
      side += '<rect x="' + (bx + 2) + '" y="16" width="' + f1(bw) + '" height="' + f1(bh) + '" rx="16" fill="#3A2A12" opacity=".18"/><rect x="' + bx + '" y="12" width="' + f1(bw) + '" height="' + f1(bh) + '" rx="16" class="tm-paper"/>';
      var hh = big ? (G.low ? bh * 0.5 : Math.min(bh * 0.58, 300)) : 118, px = bx + (big ? bw * 0.22 : 40), ty = big ? 12 + hh + 22 : 12;
      side += A.person(px, 12 + hh + 10, hh, 0, { who: 'female2-cG', exact: true });
      // the antibodies of the serum, one drawn Y for each, tipped in the color of the gene it fits
      var ax = big ? bx + bw * 0.44 : 80, aw = (big ? bw * 0.54 : W * 0.6 - 88) / 4, sorted = X.sortT(st.abs);
      side += tx(ax, 34, st.abs.length ? 'antibodies against' : 'no antibodies', 'tm-loc');
      sorted.forEach(function(a, k){ var cx = ax + aw * (k % 4 + 0.42), cy = (G.low ? 54 : 62) + Math.floor(k / 4) * (G.low ? 38 : big ? 62 : 48); side += yS(cx, cy, G.low ? 9 : big ? 13 : 11, C[X.locusOf(a)]) + tx(cx, cy + (big && !G.low ? 29 : G.low ? 20 : 24), a, 'tm-tags', 'middle'); });
      var rx = big ? bx + 16 : W * 0.6, y = big ? (G.low ? ty + 4 : ty + 22) : 40;
      side += '<text x="' + f1(rx) + '" y="' + f1(y + (big ? 14 : 6)) + '" class="tm-big" fill="' + (share > 0.5 ? C.stop : C.ok) + '">' + Math.round(share * 100) + '%</text>' + tx(rx, y + (big ? 34 : 26), 'ruled out: the cPRA', 'tm-tt') + tx(rx, y + (big ? 56 : 48), leftN + ' of 100 donors left', 'tm-cap2');
      if(!G.low) side += tx(rx, y + (big ? 84 : 74), 'a fit in the next 10 donors', 'tm-cap2') + tx(rx, y + (big ? 102 : 90), 'chance: ' + pct(X.atLeast(share, 10)), 'tm-tt');
      gCv.querySelector('.tm-side').innerHTML = side;
      cause.say(!st.abs.length ? 'With no antibodies, HLA rules nobody out: all 100 donors stay. Tap a type below to put an antibody against it in the serum.' :
        'The serum now attacks [[ab|' + X.list(sorted) + ']]. ' + Math.round(share * 100) + ' of these 100 donors carry at least one of ' + (st.abs.length > 1 ? 'those types' : 'that type') + ', so ' + (leftN ? leftN + ' are left. ' : 'none is left here. ') +
        (share >= 0.9 ? 'Near the top, each lost donor counts: at 95% one donor in 20 still fits, at 99% one in 100.' : 'A donor needs only one unwanted type to be ruled out, however well the other five fit.'));
      svg.setAttribute('aria-label', 'A crowd of 100 invented donors. ' + (100 - leftN) + ' are faded because they carry a type this patient has antibodies against; ' + leftN + ' are left.');
    }
    function pct(x){ return x > 0.995 && x < 1 ? 'over 99%' : Math.round(x * 100) + '%'; }
    function poolChanged(){ paintCtl(); drawPool(); refLater(); say(cause.text()); }
    function yS(x, y, r, tip){
      return '<g stroke-linecap="round" fill="none"><path d="M' + f1(x) + ' ' + f1(y + r) + 'V' + f1(y) + 'L' + f1(x - r * 0.75) + ' ' + f1(y - r * 0.8) + 'M' + f1(x) + ' ' + f1(y) + 'L' + f1(x + r * 0.75) + ' ' + f1(y - r * 0.8) + '" stroke="' + C.ab + '" stroke-width="' + f1(r * 0.32) + '"/><path d="M' + f1(x - r * 0.5) + ' ' + f1(y - r * 0.53) + 'L' + f1(x - r * 0.75) + ' ' + f1(y - r * 0.8) + 'M' + f1(x + r * 0.5) + ' ' + f1(y - r * 0.53) + 'L' + f1(x + r * 0.75) + ' ' + f1(y - r * 0.8) + '" stroke="' + tip + '" stroke-width="' + f1(r * 0.42) + '"/></g>';
    }

    /* ================================================================ the wells and the kidney, drawn live */
    var clk = 0, INK = '#1F2A33', FONT = 'sans-serif', RBC = [], WBC = [], AbS = [];
    function themeIn(){ var cs = getComputedStyle(scene); FONT = cs.fontFamily || FONT; }
    /* place the red cells, the white cells and the antibodies in unit wells (-1..1), afresh for each donor */
    function seat(){
      var d = D(), p = P(), i, k; RBC = []; WBC = []; AbS = [];
      for(i = 0; i < 46; i++){ var a = i * 2.39996, r = Math.sqrt((i + 0.5) / 46) * 0.88, c = i % 5; RBC.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, cx: [-0.45, 0.4, -0.05, 0.5, -0.5][c] + (rnd(i, 1) - 0.5) * 0.3, cy: [-0.35, -0.3, 0.05, 0.42, 0.45][c] + (rnd(i, 2) - 0.5) * 0.34, s: rnd(i, 3) * 6.28 }); }
      var W8 = [[-0.62, -0.32], [-0.1, -0.52], [0.5, -0.38], [-0.38, 0.2], [0.16, 0.06], [0.66, 0.2], [-0.06, 0.62], [0.42, 0.6], [-0.62, 0.62]];
      W8.forEach(function(q, n){ WBC.push({ x: q[0], y: q[1], s: rnd(n, 4) * 6.28, kill: 0.15 + rnd(n, 9) * 0.55 }); });
      if(!d) return;
      var ty = X.types(d), fit = ty.filter(function(t){ return p.abs[t]; });
      fit.forEach(function(t){ var n = p.abs[t] >= 3 ? 16 : p.abs[t] === 2 ? 5 : 1; for(k = 0; k < n; k++){ i = AbS.length; AbS.push({ t: t, cell: i % W8.length, ang: ty.indexOf(t) / ty.length * 6.283 + (Math.floor(i / W8.length) ? 3.14 : 0), x: (rnd(i, 11) - 0.5) * 1.5, y: (rnd(i, 12) - 0.5) * 1.5, s: rnd(i, 13) * 6.28 }); } });
      X.sortT(Object.keys(p.abs)).filter(function(t){ return ty.indexOf(t) < 0; }).forEach(function(t){ for(k = 0; k < 4; k++){ i = AbS.length + 40; AbS.push({ t: t, cell: -1, x: (rnd(i, 11) - 0.5) * 1.6, y: (rnd(i, 12) - 0.5) * 1.6, s: rnd(i, 13) * 6.28 }); } });
      for(k = 0; k < 6; k++){ i = AbS.length + 70; AbS.push({ t: '', cell: -1, x: (rnd(i, 11) - 0.5) * 1.6, y: (rnd(i, 12) - 0.5) * 1.6, s: rnd(i, 13) * 6.28 }); }
    }
    var SPR = {};
    function rbcSprite(){
      if(SPR.r) return SPR.r; var e = document.createElement('canvas'); e.width = e.height = 64; var c = e.getContext('2d'), g = c.createRadialGradient(32, 32, 4, 32, 32, 30);
      g.addColorStop(0, '#E79A8D'); g.addColorStop(0.45, '#D9695E'); g.addColorStop(0.85, '#C2413F'); g.addColorStop(1, '#9E2B2F'); c.fillStyle = g; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(22, 17, 11, 5, -0.6, 0, 7); c.fill(); return (SPR.r = e);
    }
    function wbcSprite(dead){
      var k = dead ? 'd' : 'w'; if(SPR[k]) return SPR[k]; var e = document.createElement('canvas'); e.width = e.height = 120; var c = e.getContext('2d'), g = c.createRadialGradient(46, 42, 6, 60, 60, 54), i;
      if(dead){ g.addColorStop(0, '#6E8FD0'); g.addColorStop(0.7, '#3D5EA8'); g.addColorStop(1, '#2B4585'); c.fillStyle = g; c.beginPath(); for(i = 0; i <= 26; i++){ var a = i / 26 * 6.283, r = 48 + (i % 2 ? 7 : -3); c.lineTo(60 + Math.cos(a) * r, 60 + Math.sin(a) * r); } c.fill(); c.fillStyle = '#1E2F63'; c.beginPath(); c.ellipse(62, 62, 28, 25, 0.4, 0, 7); c.fill(); }
      else { g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.65, '#DCE8F4'); g.addColorStop(1, '#A9C1D8'); c.fillStyle = g; c.beginPath(); c.arc(60, 60, 52, 0, 7); c.fill(); g = c.createRadialGradient(50, 50, 4, 62, 62, 38); g.addColorStop(0, '#B7A2DA'); g.addColorStop(1, '#7B62B4'); c.fillStyle = g; c.beginPath(); c.ellipse(62, 62, 36, 34, 0.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(40, 28, 16, 7, -0.6, 0, 7); c.fill(); }
      return (SPR[k] = e);
    }
    function drawY(c, x, y, r, rot, tip, glow, col){
      c.save(); c.translate(x, y); c.rotate(rot); c.lineCap = 'round';
      if(glow){ c.fillStyle = 'rgba(62,220,120,' + (0.55 * glow) + ')'; c.beginPath(); c.arc(0, r * 0.5, r * 1.15, 0, 7); c.fill(); }
      c.strokeStyle = col || C.ab; c.lineWidth = r * 0.34; c.beginPath(); c.moveTo(0, r); c.lineTo(0, 0); c.lineTo(-r * 0.75, -r * 0.8); c.moveTo(0, 0); c.lineTo(r * 0.75, -r * 0.8); c.stroke();
      c.strokeStyle = tip; c.lineWidth = r * 0.46; c.beginPath(); c.moveTo(-r * 0.46, -r * 0.5); c.lineTo(-r * 0.75, -r * 0.8); c.moveTo(r * 0.46, -r * 0.5); c.lineTo(r * 0.75, -r * 0.8); c.stroke(); c.restore();
    }
    function drawKidney(c, x, y, h){
      c.save(); c.translate(x, y); c.scale(h / 100, h / 100);
      c.strokeStyle = '#E9C46A'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, 6); c.quadraticCurveTo(34, 10, 32, 56); c.stroke();
      c.strokeStyle = '#C2413F'; c.lineWidth = 7; c.beginPath(); c.moveTo(10, -8); c.lineTo(42, -14); c.stroke(); c.strokeStyle = '#3E68B0'; c.beginPath(); c.moveTo(10, 0); c.lineTo(42, -2); c.stroke();
      var g = c.createRadialGradient(-24, -22, 6, -6, 0, 56); g.addColorStop(0, '#D98A78'); g.addColorStop(0.6, '#A8483F'); g.addColorStop(1, '#7C2D2B'); c.fillStyle = g;
      c.beginPath(); c.moveTo(6, -48); c.bezierCurveTo(-50, -58, -56, 52, 4, 48); c.bezierCurveTo(32, 44, 26, 18, 10, 2); c.bezierCurveTo(24, -14, 34, -42, 6, -48); c.fill();
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-22, -20, 7, 17, 0.4, 0, 7); c.fill(); c.restore();
    }
    var FC = FX.canvas(field, { cls: 'tm-fc', step: function(dt){ clk += dt; },
      draw: function(c, w, h, tt, dt){
        if(!G || G.plain || G.pool || !w) return;
        var still = K.reduced(), t = clock(), d = D(), p = P(), v = V(), i; if(!still) clk += dt;
        if(!RBC.length) seat();
        // ---- 1. red cells: loose, or pulled into clumps by anti-A or anti-B
        var W0 = G.well[0], hit = d && !v.blood, cl = hit ? ease((t - 0.1) / 0.75) : 0, rr = clamp(W0.ry * 0.13, 6, 13), sp = rbcSprite();
        c.save(); c.beginPath(); c.ellipse(W0.x, W0.y, W0.rx - 3, W0.ry - 3, 0, 0, 7); c.clip();
        if(d) RBC.forEach(function(q){
          var wob = (1 - cl * 0.8) * 0.02, x = q.x + (q.cx - q.x) * cl + Math.sin(clk * 0.9 + q.s) * wob, y = q.y + (q.cy - q.y) * cl + Math.cos(clk * 0.8 + q.s * 2) * wob, a = ease(t / 0.3);
          c.globalAlpha = a; c.drawImage(sp, W0.x + x * W0.rx - rr, W0.y + y * W0.ry - rr * 0.86, rr * 2, rr * 1.72);
        });
        c.globalAlpha = 1;
        // the antibodies that tie them: small stars of IgM between the cells
        var an = X.bloodAnti(p.blood); for(i = 0; i < an.length * 7; i++){ var ax = (rnd(i, 21) - 0.5) * 1.6, ay = (rnd(i, 22) - 0.5) * 1.5, tg = RBC[i * 3 % RBC.length]; ax += (tg.cx + 0.05 - ax) * cl; ay += (tg.cy + 0.04 - ay) * cl; star(c, W0.x + ax * W0.rx * 0.9 + Math.sin(clk + i) * 2, W0.y + ay * W0.ry * 0.9 + Math.cos(clk * 0.8 + i) * 2, rr * 0.62); }
        c.restore();
        // ---- 2. white cells with their HLA, and what the serum does to them
        if(st.test === 'bead') beads(c, d, p, t); else white(c, d, p, v, t);
        // ---- the kidney on its way
        if(d && t > TM.card - 0.05) kidney(c, d, v, t);
      } });
    function star(c, x, y, r){ c.strokeStyle = C.ab; c.lineWidth = Math.max(1.4, r * 0.3); c.lineCap = 'round'; c.beginPath(); for(var k = 0; k < 5; k++){ var a = k * 1.2566 - 1.57; c.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); }
    function white(c, d, p, v, t){
      var W1 = G.well[1], R = clamp(Math.min(W1.ry * 0.25, W1.rx * 0.17), 13, 32), ty = d ? X.types(d) : [], u = t - TM.blood, flow = st.test === 'flow', kills = d && !flow && v.cross.positive;
      c.save(); c.beginPath(); c.ellipse(W1.x, W1.y, W1.rx - 3, W1.ry - 3, 0, 0, 7); c.clip();
      if(d) WBC.forEach(function(q, n){
        var x = W1.x + q.x * W1.rx * 0.86 + Math.sin(clk * 0.6 + q.s) * 2, y = W1.y + q.y * W1.ry * 0.84 + Math.cos(clk * 0.5 + q.s) * 2, dead = kills && u > 0.35 + q.kill && n !== 4 ? ease((u - 0.35 - q.kill) / 0.25) : 0;
        q.px = x; q.py = y; q.dead = dead; c.globalAlpha = clamp(t / 0.3, 0, 1);
        ty.forEach(function(k, j){ var a = j / ty.length * 6.283, col = C[X.locusOf(k)]; [0, 3.14].forEach(function(o2, m){ if(m && ty.length > 4 && j % 2) return; var fx = x + Math.cos(a + o2) * R * 1.02, fy = y + Math.sin(a + o2) * R * 1.02; c.fillStyle = col; c.beginPath(); c.arc(fx, fy, R * 0.17, 0, 7); c.fill(); }); });
        c.globalAlpha *= 1 - dead; c.drawImage(wbcSprite(0), x - R * 1.15, y - R * 1.15, R * 2.3, R * 2.3);
        if(dead){ c.globalAlpha = dead; c.drawImage(wbcSprite(1), x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4); }
        c.globalAlpha = 1;
      });
      AbS.forEach(function(q, n){
        var lx = W1.x + (q.x + Math.sin(clk * 0.35 + q.s) * 0.08) * W1.rx * 0.8, ly = W1.y + (q.y + Math.cos(clk * 0.3 + q.s) * 0.1) * W1.ry * 0.85, rot = q.s + clk * 0.12, k = q.cell >= 0 ? ease((u - 0.05 - (n % 6) * 0.05) / 0.4) : 0, r = R * 0.36;
        if(k > 0){ var W = WBC[q.cell], tx1 = W.px + Math.cos(q.ang) * R * 1.45, ty1 = W.py + Math.sin(q.ang) * R * 1.45; lx += (tx1 - lx) * k; ly += (ty1 - ly) * k; var want = q.ang - 1.5708; rot = rot + (want - rot) * k; }
        drawY(c, lx, ly, r, rot, q.t ? C[X.locusOf(q.t)] : '#8FA3B5', flow && k > 0.9 ? 1 : 0, q.t ? C.ab : '#8FA3B5');
      });
      // the holes complement leaves, bursting outward as a cell dies
      if(kills) WBC.forEach(function(q){ if(q.dead > 0 && q.dead < 1){ c.globalAlpha = 1 - q.dead; c.strokeStyle = '#2B4585'; c.lineWidth = 2; for(var j = 0; j < 9; j++){ var a = j * 0.698; c.beginPath(); c.arc(q.px + Math.cos(a) * R * (1 + q.dead * 0.6), q.py + Math.sin(a) * R * (1 + q.dead * 0.6), 3, 0, 7); c.stroke(); } c.globalAlpha = 1; } });
      c.restore();
      if(d && t > TM.cross && !G.low){ var n = kills ? 8 : 0, lit = AbS.filter(function(q){ return q.cell >= 0; }).length, txt = flow ? (v.cross.positive ? (lit > 9 ? 'every cell glows' : 'a faint glow') : 'no glow') : n ? n + ' of 9 cells dead' : 'cells alive'; label(c, W1.x, W1.y + W1.ry - 10, txt); }
    }
    function label(c, x, y, t){ c.font = '800 12px ' + FONT; var w = c.measureText(t).width + 16; c.fillStyle = 'rgba(255,255,255,.94)'; c.beginPath(); if(c.roundRect) c.roundRect(x - w / 2, y - 10, w, 20, 10); else c.rect(x - w / 2, y - 10, w, 20); c.fill(); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 0.5); }
    /* beads: one HLA type on each, the donor's types ringed; a bead lights when the serum holds an antibody against it */
    function beads(c, d, p, t){
      var r0 = G.pan[1], ty = d ? X.types(d) : [], all = X.sortT(ty.concat(Object.keys(p.abs).filter(function(a){ return ty.indexOf(a) < 0; })).concat(['A3', 'B57', 'DR11', 'DR7', 'A68', 'B51'].filter(function(a){ return ty.indexOf(a) < 0 && !p.abs[a]; })).slice(0, 10));
      var cols = G.wide ? 5 : 4, rows = G.wide ? 2 : 3, x0 = r0[0] + 12, w = (r0[2] - 24) / cols, top = r0[1] + 36, h = (r0[3] - 36 - (!G.cap ? 6 : G.trio ? 26 : 38)) / rows, R = Math.min(w * 0.36, h * 0.36), u = t - TM.blood;
      all.forEach(function(a, i){
        var x = x0 + w * (i % cols + 0.5), y = top + h * (Math.floor(i / cols) + 0.5) + Math.sin(clk * 0.8 + i) * 1.5, lv = p.abs[a] || 0, k = d && lv ? ease((u - 0.15 - i * 0.05) / 0.5) : 0, g;
        if(k){ c.fillStyle = 'rgba(62,210,120,' + (0.16 + 0.14 * lv) * k + ')'; c.beginPath(); c.arc(x, y, R * (1.15 + 0.13 * lv), 0, 7); c.fill(); }
        g = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#C9D6E0'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
        if(ty.indexOf(a) >= 0){ c.strokeStyle = C[X.locusOf(a)]; c.lineWidth = 3; c.stroke(); }
        c.fillStyle = C[X.locusOf(a)]; c.font = '900 ' + f1(clamp(R * 1.75 / Math.max(3, a.length), 8.5, 16)) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a, x, y);
        for(var n = 0; n < lv * 2 && k > 0; n++){ var an = -2.2 + n * 6.283 / (lv * 2); drawY(c, x + Math.cos(an) * R * (1.3 + (1 - k) * 1.2), y + Math.sin(an) * R * (1.3 + (1 - k) * 1.2), R * 0.26, an - 1.5708, C[X.locusOf(a)], 0); }
      });
    }
    function kidney(c, d, v, t){
      var sp = spots(), x0 = sp.d[st.dn], x1 = sp.p[st.pt], y = G.floor - G.ph * 0.5, k = t >= 99 ? 1 : ease((t - TM.card) / (TM.end - TM.card)), halt = v.stop === 'blood' || v.stop === 'cross', reach = halt ? clamp((x0 - sp.left - 4) / (x0 - x1), 0.12, 0.9) : 1, kk = k * reach, h = clamp(G.ph * 0.24, 20, 44);
      var x = x0 + (x1 - x0) * kk, yy = y - Math.sin(Math.min(1, kk) * 3.1416) * G.ph * 0.16;
      c.strokeStyle = halt ? C.stop : v.stop === 'warn' ? C.warn : C.ok; c.lineWidth = 3; c.setLineDash([2, 8]); c.lineCap = 'round'; c.globalAlpha = 0.85; c.beginPath();
      for(var i = 0; i <= 24; i++){ var q = kk * i / 24, px = x0 + (x1 - x0) * q, py = y - Math.sin(q * 3.1416) * G.ph * 0.16; if(i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
      c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(x, yy, h * 0.72, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = k < 1 ? '#C9D3DA' : halt ? C.stop : v.stop === 'warn' ? C.warn : C.ok; c.stroke();
      drawKidney(c, x, yy, h);
      if(k >= 1){ var bx = x + h * 0.55, by = yy - h * 0.55, r = h * 0.3; c.fillStyle = halt ? C.stop : v.stop === 'warn' ? C.warn : C.ok; c.beginPath(); c.arc(bx, by, r, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = r * 0.3; c.beginPath();
        if(halt){ c.moveTo(bx - r * 0.42, by - r * 0.42); c.lineTo(bx + r * 0.42, by + r * 0.42); c.moveTo(bx + r * 0.42, by - r * 0.42); c.lineTo(bx - r * 0.42, by + r * 0.42); } else if(v.stop === 'warn'){ c.moveTo(bx, by - r * 0.5); c.lineTo(bx, by + r * 0.08); c.moveTo(bx, by + r * 0.45); c.lineTo(bx, by + r * 0.47); } else { c.moveTo(bx - r * 0.45, by); c.lineTo(bx - r * 0.1, by + r * 0.38); c.lineTo(bx + r * 0.48, by - r * 0.35); } c.stroke(); }
    }

    /* ---- the first cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'imm-tm', text: 'Tap someone who offers a kidney', side: 'below',
      at: function(){ if(!G || G.plain) return [0, 0]; if(G.pool) return [G.W / 2, 40]; var sp = spots(); return [sp.d[0], G.floor + (G.wide ? 34 : 46)]; } });
    var tour = K.tour({ key: 'imm-tm', label: 'Show me how', steps: [
      { id: 'pick', text: 'Tap a donor. The lab takes blood and answers three questions in order: blood group, antibody, HLA types.', target: function(){ return hits.querySelector('[data-k^="d"]') || scene; } },
      { id: 'test', text: 'Change how the crossmatch is done. The killing test needs a lot of antibody, the flow cytometer less, the beads least.', target: function(){ return testRow; } },
      { id: 'pool', text: 'The second tab shows a hundred donors at once. Each antibody you add rules more of them out.', target: function(){ return tabs.el.lastChild; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(st.tab !== 'one'){ tabs.value('one'); st.tab = 'one'; paintCtl(); layout(true); } tour.start(true); }
    var ref = el('div', 'tm-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 160); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<p><b>Everyone here is invented.</b> This is a picture of an idea, not advice about anyone\u2019s own transplant.</p>' +
        '<h3 class="ls-title-l">What the picture shows</h3>' +
        '<p>1. The donor\u2019s red cells in the patient\u2019s serum. They clump if the patient has anti-A or anti-B that fits. 2. The donor\u2019s white cells in the same serum. Each carries its HLA types as colored knobs: teal HLA-A, amber HLA-B, violet HLA-DR. Blue antibodies that fit a knob dock on it. In the killing test complement then opens the cells and a dye turns them blue. 3. The typing cards. A type that is new to the patient turns pink; only those count.</p>' +
        '<h3 class="ls-title-l">What the model does</h3>' +
        T.dataTable(['Question', 'Rule'], [
          ['Blood group', 'group O gives to all, group AB takes from all; a person makes antibody against the A or B they lack'],
          ['Crossmatch', 'positive if the serum holds enough antibody against any type of the donor. The killing test needs a strong amount, the flow cytometer a moderate one, the beads a trace'],
          ['HLA types', 'types the donor has and the patient lacks, over HLA-A, B and DR: 0 to 6'],
          ['cPRA', 'the share of the hundred donors who carry at least one unwanted type'],
          ['Next 10 donors', '1 \u2212 cPRA<sup>10</sup>: the chance that not all ten are ruled out']], 'The rules of the model') +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul class="ls-ul">' +
        '<li>The three questions and their order, the count of six places, the four kinds of crossmatch, cPRA and paired donation: the course notes, <i>HLA matching and the crossmatch</i>.</li>' +
        '<li>Why a positive crossmatch stops an operation: in 1969, 24 of 30 kidneys that failed at once had a positive crossmatch, against 8 of 195 with a negative one (Patel and Terasaki, as reported in <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8428642/">this review</a>).</li>' +
        '<li>Why the flow test alone is a warning: in the same review, kidneys from living donors were lost in the first year about 5.0 times as often when the killing test was positive and 1.6 times as often when only the flow test was, compared with no antibody against the donor.</li>' +
        '<li>The hundred donors: drawn once at random from measured allele frequencies in 312 European Americans of the San Francisco Bay area (<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2742900/table/pone-0007157-t002">table 2</a>). Other populations have other common types, so the same serum would rule out another share.</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3>' +
        '<p>A real cPRA is worked out from the types of many thousands of past donors, not a hundred, and counts HLA-C, DQ and DP too. The three genes of a donor are drawn separately here, though in life some pairs travel together. Three amounts of antibody stand in for a scale without steps. The white cells are taken to carry all six types; in life T cells lack HLA-DR, so labs test B cells as well. Which antibody amount a center accepts, and treatments that remove antibody, are left out.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ the pictures a question gets */
    function qPerson(x, y, h, who, name, sub){ return A.person(x, y, h, 0, { who: who, exact: true }) + tx(x, y + 18, name, 'tm-tt', 'middle') + (sub ? tx(x, y + 34, sub, 'tm-cap2', 'middle') : ''); }
    var QW = { child: 'adult-cB', a: 'female-cF', b: 'adult2-cC', c: 'female2-cG', d: 'adult3-cD', mo: 'femaleold-cH', fa: 'adultold-cE' };
    function drawQ(p, done){
      var W = G.W, H = G.H, o = '', cx = W / 2, i;
      if(p.type === 'count'){
        var hh = Math.min(H * 0.36, 170), ch = Math.min(H - hh - 80, 210), y = hh + 24;
        o += qPerson(W * 0.32, y, hh, QW.b, 'Donor') + qPerson(W * 0.68, y, hh, QW.a, 'Patient');
        o += '<path d="M' + f1(W * 0.42) + ' ' + f1(y - hh * 0.5) + 'H' + f1(W * 0.57) + 'm-9 -7l9 7l-9 7" fill="none" stroke="#8798A6" stroke-width="3" stroke-linecap="round"/>';
        o += '<rect x="10" y="' + f1(y + 34) + '" width="' + f1(W - 20) + '" height="' + f1(ch + 14) + '" rx="14" class="tm-paper"/>' + cards(p.d, p.p, [18, y + 44, W - 36, ch - 6], done ? 6 : -1, { d: 'Donor', p: 'Patient' });
        return o;
      }
      if(p.type === 'haplo'){
        var h2 = Math.min(H * 0.3, 140), rowH = (H - h2 - 60) / 3, P3 = [['Mother', p.mo, QW.mo], ['Child', p.ch, QW.child], ['Father', p.fa, QW.fa]];
        P3.forEach(function(q, k){ o += qPerson(W * [0.2, 0.5, 0.8][k], h2 + 12, h2, q[2], q[0]); });
        o += '<rect x="8" y="' + f1(h2 + 42) + '" width="' + f1(W - 16) + '" height="' + f1(H - h2 - 50) + '" rx="14" class="tm-paper"/>';
        var y1 = h2 + 62, gap = (H - y1 - 14) / 3, bh = clamp(gap * 0.68, 22, 44), lw = clamp(W * 0.2, 58, 100), cw = (W - 30 - lw) / 3, bw = Math.min((cw - 8) / 2, 60), fs = clamp(bw * 0.33, 11, 16);
        X.LOCI.forEach(function(l, c){ o += tx(16 + lw + cw * (c + 0.5), y1 - 5, 'HLA-' + l, 'tm-loc', 'middle', C[l]); });
        P3.forEach(function(q, k){ var yy = y1 + 4 + k * gap; o += tx(18, yy + bh / 2 + 5, q[0], 'tm-tt'); X.LOCI.forEach(function(l, c){ X.typesAt(q[1], l).forEach(function(t, j){ var x = 16 + lw + cw * (c + 0.5) + (j ? 2 : -bw - 2), hot = done && t === p.right[l]; o += '<rect x="' + f1(x) + '" y="' + f1(yy) + '" width="' + f1(bw) + '" height="' + f1(bh) + '" rx="8" stroke-width="2" class="tm-box"' + (hot ? ' style="stroke:' + C.ok + ';stroke-width:4"' : '') + '/><text x="' + f1(x + bw / 2) + '" y="' + f1(yy + bh / 2 + fs * 0.36) + '" class="tm-ty" style="font-size:' + f1(fs) + 'px" text-anchor="middle">' + t + '</text>'; }); }); });
        return o;
      }
      if(p.type === 'serum'){
        var tw = Math.min(W * 0.3, 120), tH = Math.min(H * 0.72, 300), tx0 = W * 0.24, ty0 = (H - tH) / 2, id = A.uid();
        o += '<defs>' + A.grad(id, [[0, '#F7E3B4'], [1, '#E9C777']]) + '</defs><rect x="' + f1(tx0 - tw / 2) + '" y="' + f1(ty0) + '" width="' + f1(tw) + '" height="' + f1(tH) + '" rx="' + f1(tw / 2) + '" fill="#FFFFFF" opacity=".75" stroke="#A9BCC9" stroke-width="3"/><path d="M' + f1(tx0 - tw / 2 + 6) + ' ' + f1(ty0 + tH * 0.24) + 'h' + f1(tw - 12) + 'V' + f1(ty0 + tH - tw / 2) + 'a' + f1(tw / 2 - 6) + ' ' + f1(tw / 2 - 6) + ' 0 0 1 ' + f1(-tw + 12) + ' 0z" fill="url(#' + id + ')"/><rect x="' + f1(tx0 - tw / 2 - 6) + '" y="' + f1(ty0 - 10) + '" width="' + f1(tw + 12) + '" height="22" rx="7" fill="#5B7FB5"/>';
        for(i = 0; i < 9; i++) o += yS(tx0 + (rnd(i, 31) - 0.5) * tw * 0.6, ty0 + tH * (0.34 + 0.055 * i), 9, C[X.locusOf(p.ab[i % p.ab.length])]);
        o += tx(tx0, ty0 + tH + 22, 'the patient\u2019s serum', 'tm-cap2', 'middle') + tx(W * 0.68, H * 0.2, 'antibodies against', 'tm-tt', 'middle');
        p.ab.forEach(function(a, k){ var y2 = H * 0.32 + k * Math.min(H * 0.15, 56); o += yS(W * 0.6, y2, 15, C[X.locusOf(a)]) + tx(W * 0.68, y2 + 6, a, 'tm-big2', 'start', C[X.locusOf(a)]); });
        return o;
      }
      if(p.type === 'swap'){
        var hp = Math.min(H * 0.34, 170), ya = hp + 16, yb = H - 14, xs = [W * 0.13, W * 0.63];
        function info(x, y, ls){ return ls.map(function(z, j){ return tx(x, y + j * 18, z, j ? 'tm-cap2' : 'tm-tt'); }).join(''); }
        [0, 1].forEach(function(k){ var d = p.dns[k], q = p.pts[k], ab = X.sortT(Object.keys(q.abs)), pp = hp * 0.24 + 6;
          o += A.person(xs[k], ya, hp, 0, { who: k ? QW.d : QW.a, exact: true }) + info(xs[k] + pp, ya - hp * 0.8, ['Donor ' + (k + 1) + ', ' + d.blood].concat(X.LOCI.map(function(l){ return X.typesAt(d, l).join(', '); })));
          o += A.person(xs[k], yb, hp, 0, { who: k ? QW.c : QW.child, exact: true }) + info(xs[k] + pp, yb - hp * 0.7, ['Patient ' + (k + 1) + ', ' + q.blood].concat(ab.length ? ['antibody', 'against'].concat([ab.join(', ')]) : ['no HLA', 'antibody'])); });
        [[0, 1], [1, 0]].forEach(function(e){ var a = xs[e[0]], b = xs[e[1]], y3 = ya + 12, y4 = yb - hp - 10, v = X.verdict(p.dns[e[0]], p.pts[e[1]], 'cdc'), col = done ? (v.stop ? C.stop : C.ok) : '#7B8FA0'; o += '<path d="M' + f1(a) + ' ' + f1(y3) + 'L' + f1(b) + ' ' + f1(y4) + '" stroke="' + col + '" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="' + f1(b) + '" cy="' + f1(y4) + '" r="6" fill="' + col + '"/>'; });
        return o;
      }
      if(p.type === 'stop'){
        var w = (W - 40) / 3, hB = Math.min(H * 0.5, 210), y5 = (H - hB) / 2, T3 = [['1', 'Blood group', p.d + ' into ' + p.p], ['2', 'Crossmatch', p.cross ? 'positive' : 'negative'], ['3', 'HLA types', p.n + ' of 6 new']];
        T3.forEach(function(q, k){
          var x = 10 + k * (w + 10), mx = x + w / 2, r = Math.min(w * 0.3, hB * 0.22), my = y5 + hB * 0.5;
          o += '<rect x="' + f1(x) + '" y="' + f1(y5) + '" width="' + f1(w) + '" height="' + f1(hB) + '" rx="14" class="tm-paper"/>' + tx(mx, y5 + 24, q[1], 'tm-tt', 'middle') + tx(mx, y5 + hB - 14, q[2], 'tm-tt', 'middle');
          if(k < 2) o += '<ellipse cx="' + f1(mx) + '" cy="' + f1(my) + '" rx="' + f1(r * 1.25) + '" ry="' + f1(r) + '" fill="' + (k ? '#E9F1FA' : '#FBEFE6') + '" stroke="#B9CBD5" stroke-width="3"/>';
          // group letters on the cells, not a clump: whether they clump is the question
          if(k === 0) [p.d, p.p].forEach(function(g, j){ o += '<circle cx="' + f1(mx + (j ? 1 : -1) * r * 0.52) + '" cy="' + f1(my) + '" r="' + f1(r * 0.42) + '" fill="' + (j ? '#E9C777' : C.red) + '"/>' + tx(mx + (j ? 1 : -1) * r * 0.52, my + 5, g, 'tm-pill', 'middle', j ? '#3A2A12' : '#fff'); });
          if(k === 1) for(i = 0; i < 6; i++){ var a = i * 1.047; o += '<circle cx="' + f1(mx + Math.cos(a) * r * 0.66) + '" cy="' + f1(my + Math.sin(a) * r * 0.55) + '" r="' + f1(r * 0.2) + '" fill="' + (p.cross ? '#2B4585' : '#C9D8E8') + '" stroke="' + (p.cross ? '#1E2F63' : '#7B62B4') + '" stroke-width="2"/>'; }
          if(k === 2) for(i = 0; i < 6; i++) o += '<rect x="' + f1(mx - r * 1.1 + (i % 3) * r * 0.76) + '" y="' + f1(my - r * 0.62 + Math.floor(i / 3) * r * 0.66) + '" width="' + f1(r * 0.66) + '" height="' + f1(r * 0.54) + '" rx="5" ' + (i < p.n ? 'fill="' + C.fresh + '"' : 'class="tm-box"') + '/>';
        });
        return o;
      }
      if(p.type === 'sibs'){
        var n = p.k, h3 = Math.min(H * 0.34, 160), kids = ['adult-cB', 'female-cF', 'adult3-cD', 'female-cH', 'adult-cA', 'female-cX'], y6 = H - 34;
        [[W * 0.36, QW.mo, 'Mother'], [W * 0.64, QW.fa, 'Father']].forEach(function(q){ o += qPerson(q[0], h3 + 12, h3, q[1], q[2]); });
        for(i = 0; i <= n; i++){ var x6 = W * (i + 0.5) / (n + 1); o += qPerson(x6, y6, Math.min(h3 * 0.95, W / (n + 1) * 1.9), i ? kids[i - 1] : 'adult-cW', i ? (W / (n + 1) > 74 ? 'Sibling ' + i : '' + i) : 'Patient'); }
        o += tx(cx, H * 0.5 - 2, 'each parent hands down one of two haplotypes', 'tm-cap2', 'middle');
        return o;
      }
      if(p.type === 'cpra'){
        var cols = W > 420 ? 10 : 8, rw = 4, sx = (W - 24) / cols, hq = Math.min((H - 70) / 2.6, sx * 2.2), st2 = (H - 60 - hq) / (rw - 1);
        for(i = 0; i < cols * rw; i++) o += A.person(12 + sx * (i % cols + 0.5 + (Math.floor(i / cols) % 2 ? 0.2 : -0.2)), hq + 14 + Math.floor(i / cols) * st2, hq, 0, { who: CR[(i * 7 + 3) % CR.length], exact: true });
        o += '<rect x="' + f1(cx - 150) + '" y="' + f1(H - 34) + '" width="300" height="26" rx="13" class="tm-paper"/>' + tx(cx, H - 16, p.ask === 'need' ? 'donors with a fitting blood group' : 'cPRA ' + p.c + '%: who is ruled out?', 'tm-tt', 'middle');
        return o;
      }
      // the tests: a well, a flow tube and beads, named, with no result shown
      var u = Math.min(W / 3.4, H * 0.5), y7 = H * 0.5;
      [['whole cells and complement', 0], ['whole cells and a label', 1], ['beads, one type each', 2]].forEach(function(q, k){
        var x = W * (k + 0.5) / 3, r = u * 0.42;
        o += '<ellipse cx="' + f1(x) + '" cy="' + f1(y7) + '" rx="' + f1(r) + '" ry="' + f1(r * 0.86) + '" fill="' + ['#FBEFE6', '#E9F1FA', '#E9F5EC'][k] + '" stroke="#B9CBD5" stroke-width="3"/>';
        for(i = 0; i < 5; i++){ var a = i * 1.2566 - 1.2, x8 = x + Math.cos(a) * r * 0.55, y8 = y7 + Math.sin(a) * r * 0.48; o += '<circle cx="' + f1(x8) + '" cy="' + f1(y8) + '" r="' + f1(r * 0.19) + '" fill="' + (k < 2 ? '#DCE8F4' : '#FFFFFF') + '" stroke="' + (k < 2 ? '#7B62B4' : [C.A, C.B, C.DR][i % 3]) + '" stroke-width="3"/>'; }
        o += yS(x, y7, r * 0.16, '#8FA3B5');
        var wds = W < 460 ? q[0].split(k < 2 ? ' and ' : ', ') : [q[0]]; wds.forEach(function(z, j){ o += tx(x, y7 + r + 22 + j * 15, (j && k < 2 ? 'and ' : '') + z, 'tm-cap2', 'middle'); });
      });
      return o + tx(cx, H * 0.13, 'three ways to look for antibody in serum', 'tm-tt', 'middle');
    }
    function qAria(p){
      var m = { count: 'The typing cards of a donor and a patient, three genes with two places each.', haplo: 'The typing cards of a mother, a child and a father.', serum: 'A tube of the patient\u2019s serum with its list of antibodies.', swap: 'Two donors above and two patients below, with an arrow from each donor to the other patient.',
        stop: 'Three results on a bench: blood groups, crossmatch, number of new HLA types.', sibs: 'Two parents and their children.', cpra: 'A crowd of possible donors.', tests: 'Three ways to look for antibody in serum: killing cells, labeled cells and beads.' };
      if(p.type === 'swap') return m.swap + ' ' + p.dns.map(function(d, k){ return 'Donor ' + (k + 1) + ', group ' + d.blood + ': ' + X.rows(d) + '.'; }).concat(p.pts.map(function(q, k){ var ab = X.sortT(Object.keys(q.abs)); return 'Patient ' + (k + 1) + ', group ' + q.blood + ', ' + (ab.length ? 'antibody against ' + X.list(ab) : 'no HLA antibody') + '.'; })).join(' ');
      if(p.type === 'count' || p.type === 'haplo'){ var ps = p.type === 'count' ? [['Donor', p.d], ['Patient', p.p]] : [['Mother', p.mo], ['Child', p.ch], ['Father', p.fa]]; return m[p.type] + ' ' + ps.map(function(q){ return q[0] + ': ' + X.rows(q[1]) + '.'; }).join(' '); }
      return m[p.type] || '';
    }

/* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'tm-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var ty = Z.type || X.TYPES[Z.k++ % X.TYPES.length].value;
      Z.cur = S.q = { p: X.generate(M.rng(seed), ty), seed: seed, done: false, first: null }; openQ();
    }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0], U = p.options ? '' : (p.unit || '');
      layout(true);
      s.done(false, 'quiz'); s.root.classList.remove('tm-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'tm-form'), msg = el('div', 'tm-msg'), sol = el('ol', 'tm-sol'), act = el('div', 'tm-act'), inp = null, opts2 = [], chk = null;
      msg.tabIndex = -1; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'tm-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){
          var b = el('button', 'tm-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts2.push(b);
        });
        form.appendChild(ol);
      } else {
        var row = el('label', 'tm-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer' + (U ? ', in ' + U : '') + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri tm-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); });
      function answer(a, b){
        var v = X.grade(p, a);
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>';
        if(b){
          var had = document.activeElement === b;
          b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + '. Not right.');
          if(had){ var nx = opts2.filter(function(o){ return !o.disabled; })[0]; try{ (nx || msg).focus({ preventScroll: true }); }catch(e){} }
        }
        if(inp){ inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true');
          inp.addEventListener('input', function(){ inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); }, { once: true }); }
      }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done || !inp) return;
        var r = inp.value.trim() ? window.ImmGrade.readNumber(inp.value) : null;
        answer(r ? { v: r.value, unit: r.unit, frac: r.frac } : null);
      });
      function keyText(){ return X.keyText ? X.keyText(p) : p.key >= 1000 ? Math.round(p.key).toLocaleString('en-US') : X.num(p.key, Math.abs(p.key - Math.round(p.key)) > 1e-9 ? 1 : 0); }
      function finish(sh){
        q.done = true; s.root.classList.add('tm-done');
        [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = keyText(); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts2.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' +
          (p.options ? (sh ? ' is marked.' : '.') : ': ' + keyText() + (U ? (U === '%' ? '' : ' ') + U : '') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'tm-again', function(){ S.q = Z.cur = { p: p, seed: q.seed, done: false, first: null, again: true }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'tm-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(!q.again) T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice,
          level: p.level, diff: p.level === 'analyze' ? 3 : p.level === 'recall' ? 1 : 2, group: p.type }]);
        T.event('immunology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
        layout(true);                                            // the picture may show its answer now
        if(!K.reduced() && gCv.animate) gCv.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 300 });
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){
      var t = s.root.querySelector('.ls-task-t');
      if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){}
        if(window.innerWidth < 1000 && stage.scrollIntoView) stage.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); }
    }

    /* ---- the two modes */
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); EXPLORE.forEach(function(x){ x.hidden = quiz; }); }
    function go(m, user){
      var quiz = m === 'quiz';
      if(S.mode === m && !user) return;
      if(!quiz && S.mode === 'quiz') S.q = null;
      cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { s.root.classList.remove('tm-done'); paintCtl(); layout(true); cue.show(); if(FC) FC.kick(); }
      refHtml(); if(user) T.event('immunology-tool-mode', { tool: SLUG, mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'tm-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'A mix of everything' }].concat(X.TYPES),
      onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore',
      onChange: function(v){ if(v !== S.mode) go(v, true); } });
    paintCtl(); refHtml(); layout(true);
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z0-9]+)/.exec(location.search);
    if(sd){
      if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); }
      s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]);
    } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); [120, 500, 1000].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(layout, 60); });
    if(window.MutationObserver) new MutationObserver(function(){ layout(true); if(FC) FC.kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    // read by the checks, never by the page
    window.__tm = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cause: function(){ return cause.text(); }, clock: clock, choose: choose, setCase: setCase,
      tab: function(v){ tabs.value(v); st.tab = v; head.purpose(PURPOSE[v]); paintCtl(); layout(true); }, abs: function(a){ st.abs = a; poolChanged(); }, test: function(v){ st.test = v; run(TM.blood); }, patient: toPatient,
      problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, mode: function(m){ go(m, true); } };
  });
})();
