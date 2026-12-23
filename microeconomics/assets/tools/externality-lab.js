/* Externality Lab page (docs/apmicro-spec.md section 6; tools v2: docs/tools-v2-apmicro-externality-lab-brief.md).
   Mounts into #app with ApMicroTools.kit2 (the course's adapter for the shared kit). Explore draws each market in
   dollars and units with ApMicroTools.draw from one straight-line model per tab, so the scene, the curves, the shaded
   loss and the numbers agree on every frame; Test yourself is ApMicroTools.drill on ApMicroMath.externalityLab
   (tools/math/externality-lab.js), graph steps graded by ApMicroGrade.graph.

   EXPLORE, three tabs, one stage:
     Pollution    a paper mill upwind of a town: MPB (= MSB) P = 12 − 0.1Q, MPC P = 2 + 0.1Q, MSC = MPC + the external
                  cost a ton (a quiet knob on the smoke, $1 to $5). Drag the private supply curve up: a tax a ton. The
                  mill makes less (a smoke puff for every 5 tons), the deadweight loss shrinks to nothing when the tax
                  equals the external cost and opens again past it.
     Vaccines     a town of 100 people and a clinic: D = MPB P = 12 − 0.1Q, S = MPC P = 2 + 0.1Q, MSB = MPB + the
                  benefit each shot gives others (quiet, $1 to $5). Drag demand up: a subsidy a shot. Each person is
                  one shot; a neighbor of someone vaccinated is shown protected.
     Public goods three neighbors and a street: drag the number of streetlights; each light's marginal social benefit
                  is the three benefits stacked (a vertical sum) against its marginal cost (a quiet knob); "Each alone"
                  shows what each would buy alone (the free rider).
   TEST YOURSELF: ApMicroTools.drill with the model's four kinds; record ids externality-lab:<context>:<step>. The other
   two kinds of externality (a positive production one, a negative consumption one) are practised there. */
(function(){
  'use strict';
  var T = window.ApMicroTools, M = window.ApMicroMath, G = window.ApMicroGraph;
  var app = document.getElementById('app');
  if(!T || !M || !M.externalityLab || !G || !app) return;
  var XL = M.externalityLab, esc = T.esc, money = XL.money;

  T.mount('externality-lab', function(app, data){
    T.kit2(app, { slug: 'externality-lab',
      explore: function(host){ return explore(host); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ------------------------------------------------------------ the models (teaching values, said in "?") */
  function pB(q){ return 12 - 0.1 * q; } function pC(q){ return 2 + 0.1 * q; }
  function area(poly){ var s = 0; for(var i = 0; i < poly.length; i++){ var a = poly[i], b = poly[(i + 1) % poly.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }
  /* neg: tax t, external cost e; pos: subsidy s, external benefit e. Market where the moved private curve meets the
     other one; efficient where the social curve meets the other one; the loss between them. */
  function ext(kind, pol, e){
    var neg = kind === 'neg', qm = 50 + (neg ? -5 : 5) * pol, qe = 50 + (neg ? -5 : 5) * e, out = { kind: kind, pol: pol, e: e, qm: qm, qe: qe, q0: 50 };
    out.pm = neg ? pB(qm) : pC(qm);                 // the price buyers pay (pollution) or sellers get (vaccines)
    out.pe = neg ? pB(qe) : pC(qe);                 // the efficient point
    var gap = pol - e;
    if(Math.abs(qm - qe) < 1e-9) out.poly = null;
    else if(neg) out.poly = [[qe, pB(qe)], [qm, pB(qm)], [qm, pC(qm) + e]];
    else out.poly = [[qe, pC(qe)], [qm, pB(qm) + e], [qm, pC(qm)]];
    out.dwl = out.poly ? area(out.poly) : 0; out.over = gap > 1e-9; out.under = gap < -1e-9;
    return out;
  }
  var PEOPLE = XL.PEOPLE.map(function(p){ return { name: p.name, mb: p.mb.slice(0, 5) }; });
  function pub(n, mc){
    var rows = []; for(var u = 0; u < 5; u++){ var mbs = PEOPLE.map(function(p){ return p.mb[u]; }); rows.push({ u: u + 1, mbs: mbs, sum: mbs[0] + mbs[1] + mbs[2] }); }
    var eff = 0; rows.forEach(function(r){ if(r.sum >= mc) eff = r.u; });
    var alone = PEOPLE.map(function(p){ var k = 0; p.mb.forEach(function(v, i){ if(v >= mc) k = i + 1; }); return k; });
    return { rows: rows, n: n, mc: mc, eff: eff, alone: alone, most: Math.max.apply(null, alone) };
  }
  function c2(v){ return (v < -0.004 ? '−$' : '$') + Math.abs(v).toFixed(2); }
  function d0(v){ return (v < -0.5 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'); }
  function n0(v){ return String(Math.round(v)); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  // the order 100 townspeople get their shots in (a fixed scatter over the 10 x 10 grid, so protection spreads)
  var ORDER = (function(){ var a = [], s = 7; for(var i = 0; i < 100; i++) a.push(i); for(var j = 99; j > 0; j--){ s = (s * 9301 + 49297) % 233280; var k = Math.floor(s / 233280 * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t; } return a; })();

  /* ------------------------------------------------------------ explore (tools v2) */
  function explore(host){
    var K = window.LevlKit2, D = T.draw;
    if(!K || !D) return { stage: host, shown: function(){} };
    var st = { tab: 'neg', mode: 'explore', drag: false, neg: { t: 0, st: 0, e: 3, se: 3 }, pos: { t: 0, st: 0, e: 3, se: 3 }, pub: { n: 1, sn: 1, mc: 40, smc: 40, alone: false } };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(['neg', 'pos', 'pub'].indexOf(q0) > -1) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0;
    var stage = document.createElement('div'); stage.className = 'xlx';
    var tabs = K.tabs({ label: 'Externalities', value: st.tab, big: true, items: [{ value: 'neg', label: 'Pollution', short: 'Pollution' }, { value: 'pos', label: 'Vaccines', short: 'Vaccines' }, { value: 'pub', label: 'Public goods', short: 'Public' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { neg: 'The market makes too much; a tax equal to the harm fixes it', pos: 'The market makes too little; a subsidy equal to the benefit fixes it', pub: 'Everyone shares each light, so add their benefits' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'xlx-scene';
    sceneBox.innerHTML = '<svg class="xlx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Externalities" data-ls-text="keep"><g class="xlx-s"></g><g class="xlx-g"></g></svg><div class="xlx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gS = svg.querySelector('.xlx-s'), gG = svg.querySelector('.xlx-g'), fade = sceneBox.querySelector('.xlx-fade');
    var layer = K.layer(sceneBox);
    var aloneB = document.createElement('button'); aloneB.type = 'button'; aloneB.className = 'xlx-btn'; aloneB.setAttribute('aria-pressed', 'false'); aloneB.textContent = 'Each alone'; layer.el.appendChild(aloneB);
    var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'xlx-reset'; resetB.textContent = 'Back to the start'; layer.el.appendChild(resetB);
    var lines = document.createElement('div'); lines.className = 'xlx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, text: cause0.text, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } } };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec xlx-ref';

    function availH(phone){
      if(phone) return 0;
      var sc = sceneBox.getBoundingClientRect(), body = sceneBox.closest('.ls-stage-body'), bot = window.innerHeight;
      if(body){ var b = body.getBoundingClientRect(); if(b.height > 200) bot = Math.min(bot, b.bottom); }
      return clamp(bot - sc.top - 74, 440, 720);
    }
    function geo(W){
      var g = { W: W, phone: W < 640 };
      if(g.phone){
        g.C = { x0: 6, y0: 6, x1: W - 6, y1: st.tab === 'pos' ? 252 : 222 };
        var pw = W - 54 - 64; g.P = { x: 54, y: g.C.y1 + 56, w: pw, h: Math.min(pw * 1.0, 320) };
        g.H = g.P.y + g.P.h + 72; return g;
      }
      var H = availH(false), sw0 = clamp(W * 0.4, 320, 520);
      g.C = { x0: 12, y0: 8, x1: 12 + sw0, y1: H - 12 };
      var gx = g.C.x1 + 84, gw = W - gx - 120, gh = H - 46 - 74, w2 = Math.min(gw, gh * 1.45);
      g.P = { x: gx + Math.max(0, (gw - w2) / 2), y: 46, w: w2, h: gh };
      g.H = H; return g;
    }
    function mapP(){ return st.tab === 'pub' ? D.map(Gm.P, { x0: 0, x1: 5.6, y0: 0, y1: 80 }) : D.map(Gm.P, { x0: 0, x1: 100, y0: 0, y1: 16 }); }
    function sub(){ return st.tab === 'neg' ? st.neg : st.pos; }

    /* ---------------------------------------------------- the knobs */
    function bnd(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; }
    function vert(){ return -90; }
    // the policy: a knob on the moved private curve (S + tax for the mill, D + subsidy for shots), dragged up
    var QK = { neg: 78, pos: 12 };
    var kT = K.handle(layer, { key: 'apmicro-xlx-t', label: 'The tax (or subsidy) per unit: drag the private curve up; arrow keys move it 25 cents', value: 0, min: 0, max: 5, step: 0.25,
      at: function(){ if(!Gm) return null; var m = mapP(), o = sub(), q = QK[st.tab]; return [m.X(q), m.Y((st.tab === 'neg' ? pC(q) : pB(q)) + o.st)]; },
      pick: function(x, y){ var m = mapP(), q = QK[st.tab]; return clamp(Math.round((m.gy(y) - (st.tab === 'neg' ? pC(q) : pB(q))) * 4) / 4, 0, 5); }, dir: vert,
      valuetext: function(v){ var r = ext(st.tab, v, sub().se); return (st.tab === 'neg' ? 'Tax ' : 'Subsidy ') + c2(v) + ' a unit: quantity ' + n0(r.qm) + ', efficient ' + n0(r.qe) + ', deadweight loss ' + d0(r.dwl); },
      tag: function(v){ return (st.tab === 'neg' ? 'Tax ' : 'Subsidy ') + c2(v); }, tagSide: function(){ return st.tab === 'neg' ? (Gm && Gm.phone ? 'up' : 'right') : 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('t'); var o = sub(); o.t = o.st = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    // the external cost or benefit a unit: a quiet knob on the social curve
    var QE = { neg: 40, pos: 88 };
    var kE = K.handle(layer, { key: 'apmicro-xlx-e', label: 'The external cost (or benefit) per unit: drag the social curve; arrow keys move it 25 cents', value: 3, min: 1, max: 5, step: 0.25, quiet: true,
      at: function(){ if(!Gm) return null; var m = mapP(), o = sub(), q = QE[st.tab]; return [m.X(q), m.Y((st.tab === 'neg' ? pC(q) : pB(q)) + o.se)]; },
      pick: function(x, y){ var m = mapP(), q = QE[st.tab]; return clamp(Math.round((m.gy(y) - (st.tab === 'neg' ? pC(q) : pB(q))) * 4) / 4, 1, 5); }, dir: vert,
      valuetext: function(v){ return (st.tab === 'neg' ? 'External cost ' : 'External benefit ') + c2(v) + ' a unit'; },
      // on a phone the tag crowded the market point; there the cause line gives the harm or benefit (review fix)
      tag: function(v){ return Gm && Gm.phone ? '' : (st.tab === 'neg' ? 'Harm ' : 'Benefit ') + c2(v); }, tagSide: function(){ return 'left'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('e'); var o = sub(); o.e = o.se = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    // public goods: the number of lights along the street, and the marginal cost of a light (quiet, on its line)
    var kN = K.drag(layer, { key: 'apmicro-xlx-n', label: 'Streetlights: drag to put up more or fewer', min: 0, max: 5, step: 1, value: 1, track: [0, 0, 1, 0],
      valuetext: function(v){ var r = pub(v, st.pub.smc); return v + (v === 1 ? ' light' : ' lights') + (v ? ': the last one’s marginal social benefit is ' + d0(r.rows[v - 1].sum) + ', its cost ' + d0(r.mc) : ''); },
      tag: function(v){ return v + (v === 1 ? ' light' : ' lights'); }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('n'); st.pub.n = v; ease(); }, onEnd: function(){ paint(); } });
    var kC = K.handle(layer, { key: 'apmicro-xlx-c', label: 'The marginal cost of a light: drag it up or down; arrow keys move it 2 dollars', value: 40, min: 10, max: 70, step: 2, quiet: true,
      at: function(){ if(!Gm) return null; var m = mapP(); return [m.X(5.35), m.Y(st.pub.smc)]; },
      pick: function(x, y){ var m = mapP(); return clamp(Math.round(m.gy(y) / 2) * 2, 10, 70); }, dir: vert,
      valuetext: function(v){ return 'Marginal cost of a light ' + d0(v); }, tag: function(v){ return 'MC ' + d0(v); }, tagSide: function(){ return 'up'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('c'); st.pub.mc = st.pub.smc = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    var CUES = {
      neg: K.cue(layer, { key: 'apmicro-xlx', text: 'Drag supply up: a tax', side: 'below', at: function(){ if(!Gm) return [0, 0]; var m = mapP(); return [m.X(QK.neg), m.Y(pC(QK.neg) + st.neg.st) + 8]; } }),
      pos: K.cue(layer, { key: 'apmicro-xlx-pos', text: 'Drag demand up: a subsidy', side: 'above', at: function(){ if(!Gm) return [0, 0]; var m = mapP(); return [m.X(QK.pos), m.Y(pB(QK.pos) + st.pos.st) - 10]; } }),
      pub: K.cue(layer, { key: 'apmicro-xlx-pub', text: 'Drag to add lights', side: 'above', at: function(){ if(!Gm || !Gm.track) return [0, 0]; var T0 = Gm.track; return [T0[0] + (T0[2] - T0[0]) * st.pub.n / 5, T0[1] - 12]; } })
    };
    function hideCue(u){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].hide(u); }); }
    aloneB.addEventListener('click', function(){ hideCue(true); tourDid('alone'); st.pub.alone = !st.pub.alone; aloneB.setAttribute('aria-pressed', String(st.pub.alone)); aloneB.textContent = st.pub.alone ? 'Together' : 'Each alone'; xfade(); paint(); });
    resetB.addEventListener('click', function(){ hideCue(true);
      if(st.tab === 'pub'){ st.pub.n = 1; st.pub.mc = 40; kN.value(1); kC.value(40); }
      else { var o = sub(); o.t = 0; o.e = 3; kT.value(0); kE.value(3); }
      ease(); });
    [kT, kE, kC].forEach(function(k){ k.el.addEventListener('keydown', function(){ setTimeout(function(){ var o = sub(); if(st.tab !== 'pub'){ o.t = kT.value(); o.e = kE.value(); } else st.pub.mc = kC.value(); ease(); }, 0); }); });

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour(); snap();
      if(v !== 'pub'){ kT.value(sub().t); kE.value(sub().e); }
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(CUES[v].show() !== false){ paint(); setTimeout(paint, 520); }
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function snap(){ ['neg', 'pos'].forEach(function(k){ st[k].st = st[k].t; st[k].se = st[k].e; }); st.pub.sn = st.pub.n; st.pub.smc = st.pub.mc; }
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var moving = false;
        function go(o, k, tk, rate, tol, floor){ var d = o[tk] - o[k]; if(Math.abs(d) < tol){ o[k] = o[tk]; return; } moving = true; o[k] += d * Math.min(1, rate * dt) + Math.sign(d) * Math.min(Math.abs(d), floor * dt); }
        go(st.neg, 'st', 't', 9, 0.003, 0.6); go(st.neg, 'se', 'e', 9, 0.003, 0.6); go(st.pos, 'st', 't', 9, 0.003, 0.6); go(st.pos, 'se', 'e', 9, 0.003, 0.6);
        go(st.pub, 'sn', 'n', 8, 0.004, 0.8); go(st.pub, 'smc', 'mc', 9, 0.03, 8);
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function settled(){ return !st.drag && st.neg.st === st.neg.t && st.neg.se === st.neg.e && st.pos.st === st.pos.t && st.pos.se === st.pos.e && st.pub.sn === st.pub.n && st.pub.smc === st.pub.mc; }

    /* ---------------------------------------------------- drawing pieces */
    function pts(m, list){ return list.map(function(p){ return D.r1(m.X(p[0])) + ' ' + D.r1(m.Y(p[1])); }).join(' L'); }
    function line(m, x0, y0, x1, y1, cls){ return '<path class="' + cls + '" d="M' + D.r1(m.X(x0)) + ' ' + D.r1(m.Y(y0)) + 'L' + D.r1(m.X(x1)) + ' ' + D.r1(m.Y(y1)) + '"/>'; }
    function clipLine(m, f, x0, x1){ var s = '', pen = false; for(var i = 0; i <= 40; i++){ var x = x0 + (x1 - x0) * i / 40, y = f(x); if(y < m.d.y0 - 1e-9 || y > m.d.y1 + 1e-9){ pen = false; continue; } s += (pen ? 'L' : 'M') + D.r1(m.X(x)) + ' ' + D.r1(m.Y(y)); pen = true; } return s; }
    function ymarks(m, list, B){
      var s = '', L = list.slice().sort(function(a, b){ return m.Y(a.v) - m.Y(b.v); }), prev = -1e9;
      L.forEach(function(k){ var y = m.Y(k.v), ny = Math.max(y, prev + 23); k.ny = ny; prev = ny; });
      for(var i = L.length - 2; i >= 0; i--) if(L[i + 1].ny - L[i].ny < 23) L[i].ny = L[i + 1].ny - 23;
      L.forEach(function(k){ s += D.text(m.r.x - 7, k.ny + 4.5, k.t, { cls: 'xlx-num ' + (k.cls || ''), anchor: 'end', fs: 12, w: 800, sub: k.sub }, B); if(Math.abs(k.ny - m.Y(k.v)) > 1) s += '<path class="xlx-lead" d="M' + D.r1(m.r.x - 6) + ' ' + D.r1(k.ny) + 'L' + D.r1(m.r.x) + ' ' + D.r1(m.Y(k.v)) + '"/>'; });
      return s;
    }
    function xmarks(m, list, B){
      var s = '', L = list.slice().sort(function(a, b){ return a.v - b.v; }), y = m.Y(0) + 17, prev = -1e9;
      L.forEach(function(k){ var w = D.tw(k.t, 12, 800) + (k.sub ? D.tw(k.sub, 11, 800) : 0), x = Math.max(m.X(k.v), prev + w / 2 + 8); k.nx = x; prev = x + w / 2; });
      L.forEach(function(k){ var o = { cls: 'xlx-num ' + (k.cls || ''), anchor: 'middle', fs: 12, w: 800, sub: k.sub }, yy = D.free(D.box(k.nx, y, k.t, o), B) ? y : y + 23; s += '<path class="xlx-tick" d="M' + D.r1(m.X(k.v)) + ' ' + D.r1(m.Y(0)) + 'v5"/>' + D.text(k.nx, yy, k.t, o, B); });
      return s;
    }
    function lab(m, B, txt, f, cls, lim, xs, sub){
      var c = [];
      (xs || [96, 90, 84, 76, 68, 58, 46, 34, 22, 12]).forEach(function(x){ var y = f(x); if(y > m.d.y1 - 0.3 || y < m.d.y0 + 0.2) return; c.push([m.X(x) + 8, m.Y(y) - 8, 'start'], [m.X(x) - 8, m.Y(y) - 8, 'end'], [m.X(x) + 8, m.Y(y) + 18, 'start'], [m.X(x) - 8, m.Y(y) + 18, 'end']); });
      return c.length ? D.place(c, txt, { cls: cls, fs: 14, sub: sub }, B, lim) : '';
    }
    function limOf(m){ return [Math.max(4, m.r.x - 60), m.r.y - 30, Math.min(Gm.W - 4, m.r.x + m.r.w + 116), m.r.y + m.r.h + 46]; }
    function reserve(m, B, ticks){ ticks.forEach(function(v){ B.push([m.X(v) - 13, m.Y(0) + 4, m.X(v) + 13, m.Y(0) + 22]); }); }
    function axesLast(m, B, ticks, xm, xTitle, yTitle, fx){
      var tk = ticks.filter(function(v){ return !xm.some(function(k){ return Math.abs(m.X(k.v) - m.X(v)) < 24; }); });
      return { pre: D.axes(m, { xt: tk, yt: [], yTitle: yTitle, fx: fx }, B), post: D.place([[m.r.x + m.r.w + 4, m.Y(0) + 62, 'end'], [m.X((m.d.x0 + m.d.x1) / 2), m.Y(0) + 62, 'middle'], [m.r.x, m.Y(0) + 62, 'start']], xTitle, { cls: 'dw-title', fs: 13 }, B) };
    }

    /* ---------------------------------------------------- the externality graph */
    function extGraph(r, B){
      var m = mapP(), g = '', lim = limOf(m), ph = Gm.phone, neg = r.kind === 'neg', ticks = ph ? [0, 50, 100] : [0, 25, 50, 75, 100];
      reserve(m, B, ticks);
      if(r.poly) g += '<path class="xlx-dwl" d="M' + pts(m, r.poly) + 'Z"/>';
      var e = r.e, t = r.pol;
      var dF = pB, sF = pC, socF = neg ? function(q){ return pC(q) + e; } : function(q){ return pB(q) + e; }, movF = neg ? function(q){ return pC(q) + t; } : function(q){ return pB(q) + t; };
      g += '<path class="xlx-d" d="' + clipLine(m, dF, 0, 100) + '"/><path class="xlx-s" d="' + clipLine(m, sF, 0, 100) + '"/>';
      g += '<path class="xlx-soc" d="' + clipLine(m, socF, 0, 100) + '"/>';
      var same = Math.abs(t - e) < 0.13;
      if(t > 0.004 && !same) g += '<path class="xlx-mov" d="' + clipLine(m, movF, 0, 100) + '"/>';
      // the market point (where the moved private curve meets the other) and the efficient one (E*)
      var mk = [r.qm, neg ? pB(r.qm) : pC(r.qm)];
      g += line(m, r.qm, 0, r.qm, mk[1], 'xlx-guide') + line(m, r.qe, 0, r.qe, r.pe, 'xlx-guide');
      // review fix: the guides are kept clear of the labels placed after them (Q_SUB's line crossed "D + subsidy")
      B.push([m.X(r.qm) - 2, m.Y(mk[1]), m.X(r.qm) + 2, m.Y(0)], [m.X(r.qe) - 2, m.Y(r.pe), m.X(r.qe) + 2, m.Y(0)]);
      g += '<circle class="xlx-eff" cx="' + D.r1(m.X(r.qe)) + '" cy="' + D.r1(m.Y(r.pe)) + '" r="6.5"/><circle class="xlx-mkt" cx="' + D.r1(m.X(mk[0])) + '" cy="' + D.r1(m.Y(mk[1])) + '" r="5.5"/>';
      B.push([m.X(r.qe) - 8, m.Y(r.pe) - 8, m.X(r.qe) + 8, m.Y(r.pe) + 8], [m.X(mk[0]) - 7, m.Y(mk[1]) - 7, m.X(mk[0]) + 7, m.Y(mk[1]) + 7]);
      var xm = [];
      if(Math.abs(r.qm - r.qe) < 0.6) xm.push({ v: r.qe, t: 'Q', sub: '*', cls: 'is-eff' });
      else xm.push({ v: r.qm, t: 'Q', sub: t > 0.004 ? (neg ? 'TAX' : 'SUB') : 'M', cls: 'is-mkt' }, { v: r.qe, t: 'Q', sub: '*', cls: 'is-eff' });
      var ax = axesLast(m, B, ticks, xm, neg ? (ph ? 'Tons' : 'Tons of paper a day') : (ph ? 'Shots' : 'Flu shots'), 'Price and cost');
      g = ax.pre + g;
      // the two points' labels first, so they sit beside their points and the curve labels keep clear of them
      g += D.place([[m.X(r.qe) + 10, m.Y(r.pe) - 9, 'start'], [m.X(r.qe) - 10, m.Y(r.pe) - 9, 'end'], [m.X(r.qe) + 10, m.Y(r.pe) + 19, 'start'], [m.X(r.qe) - 10, m.Y(r.pe) + 19, 'end']], 'E*', { cls: 'xlx-l2 is-eff', fs: 13.5, w: 900 }, B, lim);
      if(Math.abs(r.qm - r.qe) > 0.6) g += D.place([[m.X(mk[0]) + 10, m.Y(mk[1]) + 18, 'start'], [m.X(mk[0]) - 10, m.Y(mk[1]) + 18, 'end'], [m.X(mk[0]) + 10, m.Y(mk[1]) - 9, 'start'], [m.X(mk[0]) - 10, m.Y(mk[1]) - 9, 'end']], 'Market', { cls: 'xlx-l2 is-mkt', fs: 12.5 }, B, lim);
      g += ymarks(m, [{ v: mk[1], t: c2(mk[1]), cls: 'is-mkt' }].concat(Math.abs(r.pe - mk[1]) > 0.05 ? [{ v: r.pe, t: c2(r.pe), cls: 'is-eff' }] : []), B) + xmarks(m, xm, B);
      // labels: the curves (the social one named; the moved one named with its policy, both names when they meet)
      if(neg){
        g += lab(m, B, ph ? 'D = MSB' : 'D = MPB = MSB', dF, 'xlx-l is-d', lim, [92, 86, 80, 72, 64]);
        g += lab(m, B, 'S = MPC', sF, 'xlx-l is-s', lim, [96, 90, 84, 76]);
        if(same && t > 0.004) g += lab(m, B, 'MSC = S + tax', socF, 'xlx-l is-soc', lim, [64, 56, 48, 40, 30]);
        else { g += lab(m, B, 'MSC', socF, 'xlx-l is-soc', lim, [60, 52, 44, 36, 28]); if(t > 0.004) g += lab(m, B, 'S + tax', movF, 'xlx-l is-mov', lim, [70, 62, 54, 46, 36, 26]); }
      } else {
        g += lab(m, B, 'S = MPC = MSC', sF, 'xlx-l is-s', lim, [92, 86, 80, 72]);
        g += lab(m, B, 'D = MPB', dF, 'xlx-l is-d', lim, [96, 90, 84, 76, 66]);
        if(same && t > 0.004) g += lab(m, B, 'MSB = D + subsidy', socF, 'xlx-l is-soc', lim, [70, 62, 54, 46, 36]);
        else { g += lab(m, B, 'MSB', socF, 'xlx-l is-soc', lim, [76, 68, 60, 52, 44]); if(t > 0.004) g += lab(m, B, 'D + subsidy', movF, 'xlx-l is-mov', lim, [64, 56, 48, 40, 30, 22]); }
      }
      if(r.poly){
        var c = [(r.poly[0][0] + r.poly[1][0] + r.poly[2][0]) / 3, (r.poly[0][1] + r.poly[1][1] + r.poly[2][1]) / 3], cx = m.X(c[0]), cy = m.Y(c[1]), xs = r.poly.map(function(p){ return m.X(p[0]); }), x1 = Math.max.apply(null, xs), x0 = Math.min.apply(null, xs);
        var tl = D.place([[x1 + 10, cy + 4, 'start'], [x0 - 10, cy + 4, 'end'], [cx, m.Y(Math.max(r.poly[0][1], r.poly[1][1], r.poly[2][1])) - 10, 'middle'], [cx, m.Y(Math.min(r.poly[0][1], r.poly[1][1], r.poly[2][1])) + 18, 'middle']], 'DWL ' + d0(r.dwl), { cls: 'xlx-l2 is-dwl', fs: 13, w: 900 }, B, lim);
        g += tl;
        // placed away from its triangle: a short leader back to it
        var m2 = /x="([\d.-]+)" y="([\d.-]+)"/.exec(tl); if(m2){ var lx = +m2[1], ly = +m2[2] - 4; if(Math.hypot(lx - cx, ly - cy) > 30) g += '<path class="xlx-lead is-dwl" d="M' + D.r1(cx) + ' ' + D.r1(cy) + 'L' + D.r1(lx) + ' ' + D.r1(ly + (ly < cy ? 6 : -10)) + '"/>'; }
      }
      g += ax.post;
      return g;
    }

    /* ---------------------------------------------------- the scenes */
    function sky(C, cls){ return '<rect class="xlx-sky ' + (cls || '') + '" x="' + D.r1(C.x0) + '" y="' + D.r1(C.y0) + '" width="' + D.r1(C.x1 - C.x0) + '" height="' + D.r1(C.y1 - C.y0) + '" rx="12"/>'; }
    function millScene(r, B){
      var C = Gm.C, ph = Gm.phone, s = sky(C, 'is-day'), W = C.x1 - C.x0, H = C.y1 - C.y0, gy = C.y1 - (ph ? 34 : 60);
      s += '<rect class="xlx-grass" x="' + D.r1(C.x0) + '" y="' + D.r1(gy) + '" width="' + D.r1(W) + '" height="' + D.r1(C.y1 - gy) + '" rx="0"/>';
      // the river along the bottom, browner with more paper made
      s += '<path class="xlx-river" style="opacity:' + (0.55 + 0.45 * clamp(r.qm / 100, 0, 1)).toFixed(2) + '" d="M' + D.r1(C.x0) + ' ' + D.r1(C.y1 - (ph ? 12 : 22)) + 'q' + D.r1(W / 4) + ' -10 ' + D.r1(W / 2) + ' 0t' + D.r1(W / 2) + ' 0V' + D.r1(C.y1) + 'H' + D.r1(C.x0) + 'z"/>';
      // the mill on the left: a building, a chimney, rolls of paper out front (one for every 10 tons a day)
      var mx = C.x0 + 14, mw = ph ? 92 : Math.min(170, W * 0.36), mh = ph ? 56 : Math.min(150, H * 0.3), my = gy - mh;
      s += '<rect class="xlx-mill" x="' + D.r1(mx) + '" y="' + D.r1(my) + '" width="' + D.r1(mw) + '" height="' + D.r1(mh) + '" rx="3"/><path class="xlx-roof" d="M' + D.r1(mx) + ' ' + D.r1(my) + 'l' + D.r1(mw / 4) + ' -14l0 14l' + D.r1(mw / 4) + ' -14l0 14l' + D.r1(mw / 4) + ' -14l0 14z"/>';
      var chx = mx + mw * 0.78, chw = ph ? 12 : 20, chh = ph ? 44 : Math.min(120, H * 0.22);
      s += '<rect class="xlx-chim" x="' + D.r1(chx) + '" y="' + D.r1(my - chh) + '" width="' + D.r1(chw) + '" height="' + D.r1(chh) + '"/>';
      var rolls = Math.round(r.qm / 10), rr = ph ? 5 : 7;
      for(var i = 0; i < rolls; i++){ var col = i % 5, row = Math.floor(i / 5); s += '<circle class="xlx-roll" cx="' + D.r1(mx + rr + 2 + col * (rr * 2 + 2)) + '" cy="' + D.r1(gy + rr + 3 + row * (rr * 2 + 1)) + '" r="' + D.r1(rr) + '"/>'; }
      // smoke: a puff for every 5 tons, drifting over the town; its size is the harm a ton
      var puffs = Math.round(r.qm / 5), pr = (ph ? 3.2 : 6) + r.e * (ph ? 1.1 : 2.2), sx = chx + chw / 2, sy = my - chh - pr, tx = C.x1 - 20;
      for(var k = 0; k < puffs; k++){ var f = k / Math.max(1, puffs - 1), px = sx + (tx - sx) * f, py = sy - Math.sin(f * Math.PI * 0.9) * (ph ? 18 : 60) + (k % 2 ? 8 : -6); s += '<circle class="xlx-puff" cx="' + D.r1(px) + '" cy="' + D.r1(py) + '" r="' + D.r1(pr * (0.8 + 0.25 * (k % 3))) + '"/>'; }
      // the town on the right, under the smoke
      var hx0 = C.x0 + W * (ph ? 0.5 : 0.52), hn = ph ? 4 : 5, hw = (C.x1 - 10 - hx0) / hn;
      for(var h = 0; h < hn; h++){ var x = hx0 + h * hw + 3, w = hw - 8, hh = (ph ? 26 : 62) + (h % 2) * 12; s += '<g class="xlx-house"><rect x="' + D.r1(x) + '" y="' + D.r1(gy - hh) + '" width="' + D.r1(w) + '" height="' + D.r1(hh) + '"/><path d="M' + D.r1(x - 3) + ' ' + D.r1(gy - hh) + 'l' + D.r1(w / 2 + 3) + ' -12l' + D.r1(w / 2 + 3) + ' 12z"/></g>'; }
      var fs = ph ? 11 : 12.5, harm = r.e * r.qm;
      s += D.text(C.x0 + 10, C.y0 + 17, ph ? 'Paper mill' : 'Paper mill, upwind of a town', { cls: 'xlx-st', fs: fs, w: 900 }, B);
      s += D.text(C.x1 - 10, C.y0 + 17, n0(r.qm) + ' tons a day', { cls: 'xlx-st is-mkt', anchor: 'end', fs: fs, w: 900 }, B);
      s += D.text(C.x1 - 10, C.y0 + 41, (ph ? 'Harm ' : 'Harm to the town ') + d0(harm) + ' a day', { cls: 'xlx-st is-soc', anchor: 'end', fs: fs, w: 800 }, B);
      if(!ph) s += D.text(C.x0 + 10, C.y1 - 30, 'A puff for every 5 tons, a roll for every 10', { cls: 'xlx-st is-muted', fs: 11.5, w: 700 }, B);
      return s;
    }
    function shotScene(r, B){
      var C = Gm.C, ph = Gm.phone, s = sky(C, 'is-day'), W = C.x1 - C.x0, H = C.y1 - C.y0;
      var n = Math.round(clamp(r.qm, 0, 100)), done = {};
      for(var i = 0; i < n; i++) done[ORDER[i]] = 1;
      // the town: 100 people on a 10 by 10 grid, one shot each; a neighbor of someone with a shot is protected too
      var top = C.y0 + (ph ? 52 : 60), cell = Math.min((H - (top - C.y0) - 12) / 10, (W - (ph ? 120 : 170)) / 10), gx = C.x0 + 12, prot = 0;
      for(var k = 0; k < 100; k++){
        var row = Math.floor(k / 10), col = k % 10, cx = gx + col * cell + cell / 2, cy = top + row * cell + cell / 2, has = !!done[k];
        var nb = !has && ((col > 0 && done[k - 1] ? 1 : 0) + (col < 9 && done[k + 1] ? 1 : 0) + (row > 0 && done[k - 10] ? 1 : 0) + (row < 9 && done[k + 10] ? 1 : 0)) >= 2;
        if(nb) prot++;
        if(nb) s += '<circle class="xlx-halo" cx="' + D.r1(cx) + '" cy="' + D.r1(cy) + '" r="' + D.r1(cell * 0.46) + '"/>';
        s += '<g class="xlx-pp' + (has ? ' is-shot' : nb ? ' is-prot' : '') + '"><circle cx="' + D.r1(cx) + '" cy="' + D.r1(cy - cell * 0.16) + '" r="' + D.r1(cell * 0.14) + '"/><path d="M' + D.r1(cx - cell * 0.2) + ' ' + D.r1(cy + cell * 0.3) + 'v' + D.r1(-cell * 0.16) + 'a' + D.r1(cell * 0.2) + ' ' + D.r1(cell * 0.2) + ' 0 0 1 ' + D.r1(cell * 0.4) + ' 0v' + D.r1(cell * 0.16) + 'z"/></g>';
      }
      // the clinic on the right: walls, a roof, a door, its cross, and the price a person pays for a shot
      var cx0 = gx + cell * 10 + 14, cw = C.x1 - 10 - cx0, ch = Math.min(H * 0.42, 120), cy0 = C.y1 - 12 - ch, pay = pC(r.qm) - r.pol;
      s += '<rect class="xlx-clinic" x="' + D.r1(cx0) + '" y="' + D.r1(cy0) + '" width="' + D.r1(cw) + '" height="' + D.r1(ch) + '" rx="3"/><path class="xlx-croof" d="M' + D.r1(cx0 - 6) + ' ' + D.r1(cy0) + 'l' + D.r1(cw / 2 + 6) + ' -18l' + D.r1(cw / 2 + 6) + ' 18z"/>';
      s += '<rect class="xlx-door" x="' + D.r1(cx0 + cw / 2 - cw * 0.14) + '" y="' + D.r1(cy0 + ch * 0.55) + '" width="' + D.r1(cw * 0.28) + '" height="' + D.r1(ch * 0.45) + '" rx="2"/>';
      s += '<path class="xlx-cross" d="M' + D.r1(cx0 + cw / 2 - 4) + ' ' + D.r1(cy0 + 10) + 'h8v8h8v8h-8v8h-8v-8h-8v-8h8z"/>';
      s += D.text(cx0 + cw / 2, cy0 - 26, 'Clinic', { cls: 'xlx-st', anchor: 'middle', fs: 11.5, w: 900 }, B);
      s += D.text(cx0 + cw / 2, cy0 + ch * 0.5 - 2, (ph ? 'Pay ' : 'You pay ') + c2(pay), { cls: 'xlx-st is-mov', anchor: 'middle', fs: ph ? 11 : 12, w: 900 }, B);
      var fs = ph ? 11 : 12.5;
      s += D.text(C.x0 + 10, C.y0 + 17, ph ? 'A town of 100: each a shot' : 'A town of 100 people: each figure is one shot', { cls: 'xlx-st', fs: fs, w: 900 }, B);
      // review fix: no count of the ringed (it read as a measured herd effect); the ring is a picture of the external benefit
      s += D.text(C.x0 + 10, C.y0 + 41, n + (ph ? ' shots; ringed: helped' : ' with a shot; ringed: helped by neighbors’ shots'), { cls: 'xlx-st is-mkt', fs: fs, w: 800 }, B);
      return { s: s, prot: prot };
    }
    function streetScene(R, B){
      var C = Gm.C, ph = Gm.phone, s = sky(C, 'is-night'), W = C.x1 - C.x0, H = C.y1 - C.y0, rh = ph ? 26 : 44, ry = C.y1 - (ph ? 34 : 54) - rh;
      // three houses behind the road, each with its owner's name; the road; five posts on the near side
      var hw = (W - 40) / 3, hb = ry, hh = ph ? 40 : Math.min(130, H * 0.3);
      PEOPLE.forEach(function(p, i){ var x = C.x0 + 14 + i * (hw + 6), w = hw - 8; s += '<g class="xlx-house is-' + i + '"><rect x="' + D.r1(x) + '" y="' + D.r1(hb - hh) + '" width="' + D.r1(w) + '" height="' + D.r1(hh) + '"/><path d="M' + D.r1(x - 4) + ' ' + D.r1(hb - hh) + 'l' + D.r1(w / 2 + 4) + ' -' + (ph ? 14 : 24) + 'l' + D.r1(w / 2 + 4) + ' ' + (ph ? 14 : 24) + 'z"/><rect class="xlx-win" x="' + D.r1(x + w * 0.18) + '" y="' + D.r1(hb - hh * 0.72) + '" width="' + D.r1(w * 0.22) + '" height="' + D.r1(hh * 0.26) + '"/><rect class="xlx-win" x="' + D.r1(x + w * 0.6) + '" y="' + D.r1(hb - hh * 0.72) + '" width="' + D.r1(w * 0.22) + '" height="' + D.r1(hh * 0.26) + '"/></g>';
        s += D.text(x + w / 2, hb - hh - (ph ? 20 : 32), p.name, { cls: 'xlx-st is-p' + i, anchor: 'middle', fs: ph ? 11.5 : 13.5, w: 900 }, B); });
      s += '<rect class="xlx-road" x="' + D.r1(C.x0) + '" y="' + D.r1(ry) + '" width="' + D.r1(W) + '" height="' + D.r1(rh) + '"/>';
      var n = R.n, sn = st.pub.sn, px0 = C.x0 + 34, px1 = C.x1 - 34, py = ry + rh + (ph ? 6 : 10), ph0 = ph ? 64 : Math.min(150, H * 0.34);
      for(var k = 0; k < 5; k++){
        var x = px0 + (px1 - px0) * k / 4, on = k < n, glow = clamp(sn - k, 0, 1);
        if(glow > 0.01) s += '<ellipse class="xlx-pool" cx="' + D.r1(x) + '" cy="' + D.r1(ry + rh / 2) + '" rx="' + D.r1((ph ? 26 : 46) * glow) + '" ry="' + D.r1((ph ? 9 : 14) * glow) + '"/><circle class="xlx-glow" cx="' + D.r1(x) + '" cy="' + D.r1(py - ph0 + 4) + '" r="' + D.r1((ph ? 12 : 20) * glow) + '"/>';
        s += '<path class="xlx-post" d="M' + D.r1(x) + ' ' + D.r1(py) + 'V' + D.r1(py - ph0) + '"/><circle class="xlx-lamp' + (on ? ' is-on' : '') + '" cx="' + D.r1(x) + '" cy="' + D.r1(py - ph0 + 4) + '" r="' + (ph ? 5 : 7) + '"/>';
        s += D.text(x + (ph ? 10 : 14), py - 6, String(k + 1), { cls: 'xlx-st is-num', anchor: 'start', fs: 11, w: 800 }, B);
      }
      Gm.track = [px0, py + (ph ? 14 : 20), px1, py + (ph ? 14 : 20)];
      var fs = ph ? 11 : 12.5;
      s += D.text(C.x0 + 10, C.y0 + 17, ph ? 'One street, three neighbors' : 'One street: every light serves all three neighbors', { cls: 'xlx-st is-num', fs: fs, w: 900 }, B);
      if(st.pub.alone) s += D.text(C.x0 + 10, C.y0 + 41, R.most ? 'Alone, the most anyone buys: ' + R.most : 'Alone, no one buys a light', { cls: 'xlx-st is-dwlN', fs: fs, w: 900 }, B);
      else s += D.text(C.x0 + 10, C.y0 + 41, 'Worth it together: ' + R.eff + (R.eff === 1 ? ' light' : ' lights'), { cls: 'xlx-st is-effN', fs: fs, w: 900 }, B);
      return s;
    }
    /* public goods graph: each light's three benefits stacked (a vertical sum), the cost line; Each alone: three step lines */
    function pubGraph(R, B){
      var m = mapP(), g = '', lim = limOf(m), ph = Gm.phone, ticks = [1, 2, 3, 4, 5], bw = Math.min(0.62, 0.7) * (m.X(1) - m.X(0));
      reserve(m, B, []);
      // the MC line, drawn later, is kept clear of the bar labels (review fix: "$38" sat on MC at $40)
      B.push([m.X(0), m.Y(R.mc) - 2, m.X(5.6), m.Y(R.mc) + 2]);
      g += D.axes(m, { xt: ticks, yt: [0, 20, 40, 60, 80], fy: function(v){ return '$' + v; }, yTitle: ph ? 'Dollars' : 'Dollars a light' }, B);
      if(!st.pub.alone){
        R.rows.forEach(function(r, i){
          var x = m.X(r.u) - bw / 2, y = 0, cur = r.u === R.n;
          r.mbs.forEach(function(v, j){ g += '<rect class="xlx-mb is-p' + j + '" x="' + D.r1(x) + '" y="' + D.r1(m.Y(y + v)) + '" width="' + D.r1(bw) + '" height="' + D.r1(m.Y(y) - m.Y(y + v)) + '"/>'; y += v; });
          if(cur) g += '<rect class="xlx-cur" x="' + D.r1(x - 3) + '" y="' + D.r1(m.Y(r.sum) - 3) + '" width="' + D.r1(bw + 6) + '" height="' + D.r1(m.Y(0) - m.Y(r.sum) + 3) + '" rx="3"/>';
          if(!ph || cur) g += D.place([[m.X(r.u), m.Y(r.sum) - 8, 'middle'], [m.X(r.u), m.Y(r.sum) - 24, 'middle'], [m.X(r.u), m.Y(r.sum) - 40, 'middle']], d0(r.sum), { cls: 'xlx-l2' + (r.sum >= R.mc ? ' is-eff' : ' is-dwl'), fs: 12.5, w: 900 }, B, lim);
        });
        // the stairs of MSB over the bars
        var d = ''; R.rows.forEach(function(r, i){ d += (i ? 'L' : 'M') + D.r1(m.X(r.u - 0.5)) + ' ' + D.r1(m.Y(r.sum)) + 'H' + D.r1(m.X(r.u + 0.5)); });
        g += '<path class="xlx-msb" d="' + d + '"/>';
        g += D.place([[m.X(1.5) + 6, m.Y(R.rows[0].sum) - 6, 'start'], [m.X(0.5), m.Y(R.rows[0].sum) - 6, 'start']], 'MSB', { cls: 'xlx-l is-soc', fs: 14 }, B, lim);
      } else {
        PEOPLE.forEach(function(p, j){ var d = ''; p.mb.forEach(function(v, i){ d += (i ? 'L' : 'M') + D.r1(m.X(i + 0.5) + (j - 1) * 3) + ' ' + D.r1(m.Y(v)) + 'H' + D.r1(m.X(i + 1.5) + (j - 1) * 3); }); g += '<path class="xlx-mbl is-p' + j + '" d="' + d + '"/>'; });
        PEOPLE.forEach(function(p, j){ g += D.place([[m.X(0.6), m.Y(p.mb[0]) - 7, 'start'], [m.X(0.6), m.Y(p.mb[0]) + 16, 'start'], [m.X(1.6), m.Y(p.mb[1]) - 7, 'start'], [m.X(2.6), m.Y(p.mb[2]) - 7, 'start']], p.name + '’s MB', { cls: 'xlx-l2 is-p' + j, fs: 12.5, w: 900 }, B, lim); });
      }
      g += line(m, 0, R.mc, 5.6, R.mc, 'xlx-mc');
      g += D.place([[m.X(5.6) + 6, m.Y(R.mc) + 5, 'start'], [m.X(5.6) + 6, m.Y(R.mc) - 12, 'start']], 'MC', { cls: 'xlx-l is-mc', fs: 14 }, B, lim);
      g += D.place([[m.r.x + m.r.w + 4, m.Y(0) + 44, 'end']], ph ? 'Lights' : 'Number of streetlights', { cls: 'dw-title', fs: 13 }, B);
      return g;
    }

    /* ---------------------------------------------------- paint */
    var lastS = null, lastG = null, lastR = null;
    function paint(){
      if(!Gm) return;
      var t = st.tab, B = [], s = '', g = '', rest = settled();
      aloneB.hidden = t !== 'pub'; kT.hide(t === 'pub'); kE.hide(t === 'pub'); kN.hide(t !== 'pub'); kC.hide(t !== 'pub');
      var cq = sceneBox.querySelector('.tk2-cue'); if(cq && CUES[t].active()){ var qa = cq.getBoundingClientRect(), qb = sceneBox.getBoundingClientRect(); if(qa.width) B.push([qa.left - qb.left - 2, qa.top - qb.top - 2, qa.right - qb.left + 2, qa.bottom - qb.top + 2]); }
      // the knobs and their tags are boxes the labels keep clear of
      [kT, kE, kC].forEach(function(k){ if(k.el.hidden || !k.knob) return; var b = sceneBox.getBoundingClientRect(); [k.knob].concat([].slice.call(k.el.querySelectorAll('.tk2-tag'))).forEach(function(e){ var a = e.getBoundingClientRect(); if(a.width) B.push([a.left - b.left - 3, a.top - b.top - 3, a.right - b.left + 3, a.bottom - b.top + 3]); }); });
      var label = '';
      if(t === 'pub'){
        var R = pub(Math.round(st.pub.sn), st.pub.smc); lastR = R;
        s = streetScene(R, B); g = pubGraph(R, B); causePub(R, rest);
        label = R.n + ' lights. ' + (st.pub.alone ? 'Alone, the most anyone would buy is ' + R.most + '.' : 'Efficient: ' + R.eff + ', where the summed benefit is still at least the cost ' + d0(R.mc) + '.');
      } else {
        var o = sub(), r = ext(t, o.st, o.se); lastR = r;
        if(t === 'neg') s = millScene(r, B); else { var sc = shotScene(r, B); s = sc.s; r.prot = sc.prot; }
        g = extGraph(r, B); causeExt(r, rest);
        label = (t === 'neg' ? 'Paper: ' : 'Shots: ') + 'market ' + n0(r.qm) + ', efficient ' + n0(r.qe) + ', deadweight loss ' + d0(r.dwl) + '.';
      }
      if(s !== lastS){ lastS = s; gS.innerHTML = s; } if(g !== lastG){ lastG = g; gG.innerHTML = g; }
      svg.setAttribute('aria-label', label);
      placeCtl();
      Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].place(); });
    }
    function causeExt(r, rest){
      if(!rest && !st.drag){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      var ph = Gm.phone, neg = r.kind === 'neg', P = [];
      if(r.pol < 0.004) P.push({ t: (neg ? 'Harm ' : 'Benefit to others ') + c2(r.e) + (ph ? '' : ' a ' + (neg ? 'ton' : 'shot')), role: 'soc' }, { t: (ph ? '' : 'market ') + n0(r.qm) + (neg ? ' > ' : ' < ') + n0(r.qe) + (ph ? '' : ' efficient'), role: 'mkt' }, { t: 'DWL ' + d0(r.dwl), role: 'dwl' });
      else if(!r.poly) P.push({ t: (neg ? 'Tax ' : 'Subsidy ') + c2(r.pol) + ' = ' + (neg ? 'harm' : 'benefit'), role: 'mov' }, { t: (ph ? 'Q ' : 'quantity ') + n0(r.qm) + ' = efficient', role: 'eff' }, { t: ph ? 'no DWL' : 'no deadweight loss', role: 'eff' });
      else P.push({ t: (neg ? 'Tax ' : 'Subsidy ') + c2(r.pol) + (r.over ? ' > ' : ' < ') + c2(r.e), role: 'mov' }, { t: (ph ? 'Q ' : 'quantity ') + n0(r.qm) + ((r.qm > r.qe) ? ' > ' : ' < ') + n0(r.qe), role: 'mkt' }, { t: 'DWL ' + d0(r.dwl), role: 'dwl' });
      cause.set(P); live.textContent = cause.text();
    }
    function causePub(R, rest){
      if(!rest && !st.drag){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      var ph = Gm.phone, P = [];
      if(st.pub.alone) P.push({ t: 'MC ' + d0(R.mc), role: 'mc' }, { t: (ph ? 'alone: ' : 'alone they buy ') + R.alone.join(', '), role: 'dwl' }, { t: (ph ? 'together ' : 'together it’s worth ') + R.eff, role: 'eff' });
      else if(!R.n) P.push({ t: 'No lights', role: 'muted' }, { t: 'drag to add one', role: 'muted' });
      else { var r = R.rows[R.n - 1]; P.push({ t: (ph ? 'Light ' : 'Light ') + R.n + ': MSB ' + d0(r.sum), role: 'soc' }, { t: (r.sum >= R.mc ? '≥ ' : '< ') + 'MC ' + d0(R.mc), role: 'mc' }, { t: r.sum >= R.mc ? (ph ? 'worth it' : 'worth putting up') : (ph ? 'not worth it' : 'not worth it: stop at ' + R.eff), role: r.sum >= R.mc ? 'eff' : 'dwl' }); }
      cause.set(P); live.textContent = cause.text();
    }
    function placeCtl(){
      var g = Gm, m = mapP();
      resetB.style.left = (g.phone ? g.W - 146 : g.P.x + g.P.w - 120) + 'px'; resetB.style.top = (g.phone ? g.C.y1 + 8 : 6) + 'px';
      if(st.tab === 'pub'){ aloneB.style.left = (g.phone ? 8 : g.C.x1 - 130) + 'px'; aloneB.style.top = (g.phone ? g.C.y1 + 4 : g.C.y0 + 8) + 'px'; if(g.track){ kN.place(g.track); kN.value(st.pub.n); } kC.place(); }
      else { kT.place(); kE.place(); }
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm) return;
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      D.reset(); lastS = lastG = null; paint(); paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function boxOf(r){ var b = sceneBox.getBoundingClientRect(); return { left: b.left + r.x, top: b.top + r.y, right: b.left + r.x + r.w, bottom: b.top + r.y + r.h, width: r.w, height: r.h }; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var t = st.tab, steps = t === 'neg' ? [
        { id: 't', text: 'Drag the mill’s supply curve up: a tax on each ton. It makes less and the red triangle shrinks.', target: function(){ return knobEl(kT); } },
        { id: 'e', text: 'This sets the harm each ton does to the town (MSC above S). The tax that fixes it equals that harm.', target: function(){ return knobEl(kE); } },
        { id: 'g', text: 'The market makes where D meets S; the efficient amount E* is where D meets MSC.', target: function(){ return boxOf(Gm.P); } }]
        : t === 'pos' ? [{ id: 't', text: 'Drag demand up: a subsidy on each shot. More people get one and the triangle shrinks.', target: function(){ return knobEl(kT); } },
          { id: 'e', text: 'This sets the benefit each shot gives others (MSB above D). The subsidy that fixes it equals that benefit.', target: function(){ return knobEl(kE); } },
          { id: 'g', text: 'A neighbor of someone with a shot is protected too: that is the external benefit.', target: function(){ return boxOf({ x: Gm.C.x0, y: Gm.C.y0, w: Gm.C.x1 - Gm.C.x0, h: Gm.C.y1 - Gm.C.y0 }); } }]
        : [{ id: 'n', text: 'Drag to put up lights. Each bar stacks the three neighbors’ benefits from that light.', target: function(){ return knobEl(kN); } },
           { id: 'c', text: 'Put up lights while the stack (MSB) is at least the cost of a light (MC).', target: function(){ return knobEl(kC); } },
           { id: 'alone', text: 'Each alone: each compares only their own benefit with the cost, so few lights or none go up.', target: function(){ return aloneB; } }];
      tour = K.tour({ key: 'apmicro-xlx-' + t, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      ref.innerHTML = '<p class="xlx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Market and efficient quantity</h3><p>Buyers and sellers weigh only their own benefit and cost, so the market settles where marginal private benefit meets marginal private cost (MPB = MPC). Society counts everyone: the efficient quantity is where marginal social benefit meets marginal social cost (MSB = MSC). With a negative externality (the mill’s smoke) MSC lies above MPC by the harm a unit, and the market makes more than is efficient. With a positive externality (a shot also protects others) MSB lies above MPB by the benefit to others, and the market makes less than is efficient.</p>' +
        '<h3 class="ls-h">The deadweight loss</h3><p>It is the triangle between the social curve and the other curve, from the market quantity to the efficient one, with its tip at the efficient quantity (E*). For the mill: tons whose harm plus cost is more than buyers value them. For shots: shots worth more to society than they cost, not given.</p>' +
        '<h3 class="ls-h">A corrective (Pigouvian) tax or subsidy</h3><p>A tax on each ton equal to the harm a ton moves the mill’s supply up onto MSC, so the market makes the efficient amount and the loss is gone; a bigger tax overshoots and a new loss opens on the other side. A subsidy for each shot equal to the benefit to others moves demand up onto MSB. With straight lines here, the gap between the curves is the same at every quantity.</p>' +
        '<h3 class="ls-h">Public goods and free riders</h3><p>A streetlight is nonrival (one neighbor’s light is the others’ light too) and nonexcludable (no one can be kept out of its light). So each light’s marginal social benefit is the three neighbors’ benefits added up: the bars stacked one on another (a vertical sum). It is worth putting up lights while that sum is at least the marginal cost. Alone, each compares only their own benefit with the cost and hopes the others pay: few lights go up, or none (the free-rider problem). Governments often provide such goods.</p>' +
        '<h3 class="ls-h">The numbers</h3><p>Teaching values. The mill: MPB = MSB is P = 12 − 0.1Q and MPC is P = 2 + 0.1Q (Q in tons a day), so the market makes 50 tons at $7; the harm a ton is $1 to $5 ($3 at the start: efficient 35 tons). Shots: D = MPB is P = 12 − 0.1Q and S = MPC = MSC is P = 2 + 0.1Q in a town of 100; the benefit to others is $1 to $5 a shot. The scenes show what the numbers mean (a puff of smoke for every 5 tons, a person for every shot); how much harm smoke does is not measured from them. Streetlights: Ana’s benefits are $30, $22, $16, $10 and $6 for the first to fifth light, Ben’s $24, $18, $12, $8, $4, Cy’s $18, $14, $10, $6, $2.</p>' +
        '<p class="ls-sub">The old lab’s four kinds of externality: Explore draws a negative production externality (the mill) and a positive consumption one (shots); all four, the other two too (honey bees, loud rentals), are in Test yourself, with the old Explore’s other contexts.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    refHtml();

    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ D.reset(); lastS = lastG = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); if(CUES[st.tab].show() !== false){ paint(); setTimeout(paint, 520); } }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; snap(); st.drag = false; stopTour(); hideCue(false); }
    }
    window.__xlx = { G: function(){ return Gm; }, S: function(){ return st; }, R: function(){ return lastR; }, busy: function(){ return !!raf; },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.t != null && st.tab !== 'pub'){ sub().t = sub().st = o.t; kT.value(o.t); } if(o.e != null && st.tab !== 'pub'){ sub().e = sub().se = o.e; kE.value(o.e); }
        if(o.n != null){ st.pub.n = st.pub.sn = o.n; kN.value(o.n); } if(o.mc != null){ st.pub.mc = st.pub.smc = o.mc; kC.value(o.mc); }
        if(o.alone != null){ st.pub.alone = o.alone; aloneB.setAttribute('aria-pressed', String(o.alone)); aloneB.textContent = o.alone ? 'Together' : 'Each alone'; }
        paint(); },
      model: { ext: ext, pub: pub, pB: pB, pC: pC, area: area, ORDER: ORDER } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }


  /* ------------------------------------------------------ test yourself */
  var TITLES = { quantity: 'Market vs efficient', dwl: 'The deadweight loss', fix: 'The corrective policy', public: 'Public goods' };
  function quiz(host, data){
    T.drill(host, data, { slug: 'externality-lab', noun: 'drill', studioAsk: true,
      generate: function(r, ctx, type){ return XL.generate(r, ctx, type); },
      types: [{ value: 'quantity', label: 'Market vs efficient quantity' }, { value: 'dwl', label: 'Shade and size the deadweight loss' }, { value: 'fix', label: 'The corrective tax or subsidy' }, { value: 'public', label: 'Public goods' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return TITLES[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        var ctx = data.contexts.filter(function(c){ return c.id === p.ctx; })[0] || {};
        var scale = p.given && p.given.qk ? '<p class="xl-qscale">Each step on the graph: ' + p.given.qk + ' ' + esc(ctx.unit || '') + ' and ' + money(p.given.pk) + '.</p>' : '';
        el.innerHTML = '<figure class="cd-fig xl-qfig"><div class="xl-qtext">' + p.text + '</div>' + (p.table ? '<div class="xl-qtbl">' + T.wrapTables(p.table) + '</div>' : '') + scale + '<div class="xl-qg"></div></figure>';
        api.g = el.querySelector('.xl-qg');
      },
      graphHost: function(s, api){ var f = api.g.parentNode; f.classList.add('has-graph'); return api.g; }
    });
  }
})();
