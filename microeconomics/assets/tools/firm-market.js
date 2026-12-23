/* Firm and market page (docs/apmicro-spec.md section 6; tools v2: docs/tools-v2-apmicro-firm-market-brief.md).
   Mounts into #app with ApMicroTools.kit2 (the course's adapter for the shared kit). Explore draws the market, the
   firm and the monopoly in dollars and units with ApMicroTools.draw from one cost model each, so the stalls, crates,
   cash box, boxes and curves all agree; Test yourself is ApMicroTools.drill on ApMicroMath.firmMarket
   (tools/math/firm-market.js), graph steps graded by ApMicroGrade.graph.

   EXPLORE, three tabs, one stage:
     Short run   the market beside the firm, stalls above: drag market demand; the price is carried across as
                 d = MR = AR = P; the firm makes q where P = MC; profit (green) or loss (red) is the box between P and
                 ATC out to q; the shutdown point (min AVC) and break-even point (min ATC) are marked.
     Long run    demand rises or falls (two buttons); drag time (or Play): firms enter or exit, market supply shifts,
                 the price returns to minimum ATC and profit to zero; stalls arrive or close.
     Monopoly    drag demand (MR follows): Q where MR = MC, the price read up on demand, the profit box, the
                 deadweight loss, consumer surplus on a toggle; the shop's queue and those priced out.
   TEST YOURSELF: ApMicroTools.drill with the model's five kinds (monopolistic competition among them); record ids
   firm-market:<context>:<step>. */
(function(){
  'use strict';
  var T = window.ApMicroTools, M = window.ApMicroMath, FM = M && M.firmMarket, G = window.ApMicroGraph, GR = window.ApMicroGrade;
  var app = document.getElementById('app');
  if(!T || !FM || !G || !app) return;
  if(FM.stub){ app.innerHTML = '<p class="mic-soon">This trainer is being built. Meanwhile, read the <a href="../learn.html">free notes</a>.</p>'; return; }
  var esc = T.esc;

  T.mount('firm-market', function(app, data){
    T.kit2(app, { slug: 'firm-market',
      explore: function(host){ return explore(host); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ------------------------------------------------------------ explore (tools v2) */
  /* Teaching values (said in "?"). The competitive firm: MC = 4.5 - 0.12q + 0.003q^2, AVC = 4.5 - 0.06q + 0.001q^2,
     ATC = AVC + 100 / q (fixed cost $100): minimum AVC $3.60 at q = 30 (the shutdown point), minimum ATC $6.00 at
     q = 50 (the break-even point); MC passes through both. The market: n identical firms (100 at the start), so
     market supply is n times each firm's MC above minimum AVC; demand Q = 1,000 (A - P), A = 11 at the start. The
     monopoly: demand P = A - Q / 10 (A = 20 at the start), MR = A - Q / 5, MC = 4.9 - 0.06Q + 0.00075Q^2,
     ATC = 4.9 - 0.03Q + 0.00025Q^2 + 200 / Q. */
  var PCF = { a: 4.5, b: 0.06, c: 0.001, F: 100 }, MOF = { a: 4.9, b: 0.03, c: 0.00025, F: 200 };
  function mcOf(f, q){ return f.a - 2 * f.b * q + 3 * f.c * q * q; }
  function avcOf(f, q){ return f.a - f.b * q + f.c * q * q; }
  function atcOf(f, q){ return avcOf(f, q) + f.F / q; }
  function qOfP(P){ if(P < 3.6 - 1e-9) return 0; var A = 3 * PCF.c, Bq = -2 * PCF.b, Cq = PCF.a - P, d = Bq * Bq - 4 * A * Cq; return (-Bq + Math.sqrt(Math.max(0, d))) / (2 * A); }
  function market(A, n){
    // where n firms' supply meets demand Q = 1000 (A - P)
    var lo = 3.6, hi = A;
    if(n * qOfP(3.6) >= 1000 * (A - 3.6)) return { P: 3.6, Q: 1000 * (A - 3.6), q: 30 };
    for(var i = 0; i < 60; i++){ var m = (lo + hi) / 2; if(n * qOfP(m) > 1000 * (A - m)) hi = m; else lo = m; }
    var P = (lo + hi) / 2, q = qOfP(P);
    return { P: P, Q: n * q, q: q, atc: atcOf(PCF, q), profit: (P - atcOf(PCF, q)) * q };
  }
  function longRunN(A){ return 1000 * (A - 6) / 50; }
  function mono(A){
    var a3 = 3 * MOF.c, bq = -2 * MOF.b + 0.2, cq = MOF.a - A, Q = (-bq + Math.sqrt(bq * bq - 4 * a3 * cq)) / (2 * a3), P = A - Q / 10;
    var b2 = -2 * MOF.b + 0.1, Qa = (-b2 + Math.sqrt(b2 * b2 - 4 * a3 * (MOF.a - A))) / (2 * a3), Pa = A - Qa / 10, atc = atcOf(MOF, Q);
    // the deadweight loss: between demand and MC from Q to Qa (Simpson's rule)
    var N = 40, h = (Qa - Q) / N, dwl = 0; for(var i = 0; i <= N; i++){ var x = Q + i * h, f = (A - x / 10) - mcOf(MOF, x); dwl += f * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2); } dwl *= h / 3;
    return { Q: Q, P: P, mr: A - Q / 5, mc: mcOf(MOF, Q), atc: atc, profit: (P - atc) * Q, Qa: Qa, Pa: Pa, cs: Q * (A - P) / 2, dwl: dwl };
  }
  function c2(v){ var s = Math.abs(v).toFixed(2); return (v < 0 ? '−$' : '$') + s; }
  function d0(v){ return (v < -0.5 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'); }
  function n1(v){ var r = Math.round(v * 10) / 10; return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(1); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

  function explore(host){
    var K = window.LevlKit2, D = T.draw;
    if(!K || !D) return { stage: host, shown: function(){} };
    var st = { tab: 'sr', mode: 'explore', drag: false, a: 0, sa: 0, lr: { dir: 1, t: 0, st: 0 }, mo: 0, smo: 0, cs: false };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(['sr', 'lr', 'mono'].indexOf(q0) > -1) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0;
    var stage = document.createElement('div'); stage.className = 'fmx';
    var tabs = K.tabs({ label: 'Firm and market', value: st.tab, big: true, items: [{ value: 'sr', label: 'Short run', short: 'Short run' }, { value: 'lr', label: 'Long run', short: 'Long run' }, { value: 'mono', label: 'Monopoly', short: 'Monopoly' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { sr: 'The market sets the price; the firm makes q where P = MC', lr: 'Profit brings entry, losses exit, until profit is zero', mono: 'MR = MC sets Q; the price comes from demand' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'fmx-scene';
    sceneBox.innerHTML = '<svg class="fmx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Firm and market" data-ls-text="keep"><g class="fmx-s"></g><g class="fmx-g"></g></svg><div class="fmx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gS = svg.querySelector('.fmx-s'), gG = svg.querySelector('.fmx-g'), fade = sceneBox.querySelector('.fmx-fade');
    var layer = K.layer(sceneBox);
    var sw = document.createElement('div'); sw.className = 'fmx-sw'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'What happens to demand first'); sw.setAttribute('data-ls-allchips', '');
    sw.innerHTML = '<button type="button" data-d="1" aria-pressed="true">Demand rises</button><button type="button" data-d="-1" aria-pressed="false">Demand falls</button>';
    layer.el.appendChild(sw);
    var csB = document.createElement('button'); csB.type = 'button'; csB.className = 'fmx-cs'; csB.setAttribute('aria-pressed', 'false'); csB.textContent = 'Show consumer surplus'; layer.el.appendChild(csB);
    var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'fmx-reset'; resetB.textContent = 'Back to the start'; layer.el.appendChild(resetB);
    var lines = document.createElement('div'); lines.className = 'fmx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '', lastTake = '';
    var cause = { el: cause0.el, text: cause0.text, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; lastTake = ''; cause0.set(p); } },
      take: function(t){ if(t == null){ if(lastTake){ lastTake = ''; var k = lastCause; lastCause = ''; cause.set(JSON.parse(k || '[]')); } return; } if(t !== lastTake){ lastTake = t; cause0.take(t); } } };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec fmx-ref';

    function availH(phone){ var sc = sceneBox.getBoundingClientRect(); if(phone) return 0; return clamp(window.innerHeight - (sc.top + window.scrollY) - 92, 440, 700); }
    function geo(W){
      var g = { W: W, phone: W < 640 }, H = availH(g.phone), t = st.tab;
      if(g.phone){
        var top = t === 'lr' ? 132 : t === 'mono' ? 132 : 100, pw = W - 100;
        if(t === 'mono'){ g.strip = { x0: 8, y0: 6, x1: W - 8, y1: top - 8 }; g.one = { x: 54, y: top + 30, w: pw, h: Math.min(pw * 0.95, 300) }; g.H = g.one.y + g.one.h + 52; return g; }
        var ph = Math.min(pw * 0.66, 220);
        g.strip = { x0: 8, y0: t === 'lr' ? 56 : 6, x1: W - 8, y1: top - 8 };
        g.mk = { x: 54, y: top + 28, w: pw, h: ph };
        g.fm = { x: 54, y: g.mk.y + ph + 80, w: pw, h: ph };
        g.H = g.fm.y + ph + 50;
        if(t === 'lr'){ g.time = { x0: 140, x1: W - 30, y: g.H + 34 }; g.play = { x: 12, y: g.H + 14 }; g.H += 80; g.sw = { x: 8, y: 6 }; }
        return g;
      }
      if(t === 'mono'){
        var sw0 = Math.min(440, W * 0.33);
        g.strip = { x0: 12, y0: 10, x1: 12 + sw0, y1: H - 10 };
        var gx = g.strip.x1 + 80, gw = Math.min(W - gx - 70, (H - 92) * 1.25);
        g.one = { x: gx + Math.max(0, (W - gx - 70 - gw) / 2), y: 34, w: gw, h: H - 34 - 58 };
        g.H = H; return g;
      }
      var sh = t === 'lr' ? 104 : 92;
      g.strip = { x0: 12, y0: 6, x1: W - 12, y1: sh };
      var bottom = t === 'lr' ? 64 : 0, gwid = (W - 70 - 70 - 90 - 60) / 2, gh = H - sh - 40 - 58 - bottom;
      var w2 = Math.min(gwid, gh * 1.35);
      g.mk = { x: 70 + Math.max(0, (W / 2 - 70 - 45 - w2) / 2), y: sh + 40, w: w2, h: gh };
      g.fm = { x: W / 2 + 45 + Math.max(0, (W / 2 - 70 - 45 - w2) / 2), y: sh + 40, w: w2, h: gh };
      if(t === 'lr'){ g.time = { x0: g.mk.x + 220, x1: g.fm.x + g.fm.w - 80, y: H - 34 }; g.play = { x: g.mk.x, y: H - 56 }; g.sw = { x: g.strip.x0 + 8, y: g.strip.y0 + 8 }; }
      g.H = H;
      return g;
    }
    function mkMap(){ return D.map(Gm.mk, { x0: 0, x1: 10000, y0: 0, y1: 12 }); }
    function fmMap(){ return D.map(Gm.fm, { x0: 0, x1: 80, y0: 0, y1: 12 }); }
    function moMap(){ return D.map(Gm.one, { x0: 0, x1: 200, y0: 0, y1: 24 }); }

    /* ---------------------------------------------------- the knobs */
    // market demand: a knob riding D at Q = 2,500, dragged up or down (A from 8 to 14)
    function bnd(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; }
    var kD = K.handle(layer, { key: 'apmicro-fmx-d', label: 'Market demand: drag it up (demand rises) or down (demand falls); arrow keys move it 50 cents', value: 0, min: -3, max: 3, step: 0.5,
      at: function(v){ if(!Gm || !Gm.mk) return null; var m = mkMap(); return [m.X(2500), m.Y(11 + st.sa - 2.5)]; },
      pick: function(x, y){ var m = mkMap(); return clamp(Math.round((m.gy(y) + m.gx(x) / 1000 - 11) * 20) / 20, -3, 3); }, dir: function(){ return -90; },
      valuetext: function(v){ var e = market(11 + v, 100); return 'Demand ' + (Math.abs(v) < 0.01 ? 'at the start' : (v > 0 ? 'up ' : 'down ') + c2(Math.abs(v))) + ': price ' + c2(e.P); },
      tag: function(){ return 'D'; }, tagSide: function(){ return 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('d'); st.a = v; st.sa = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    var kM = K.handle(layer, { key: 'apmicro-fmx-mono', label: 'Demand for the monopoly: drag it up or down; arrow keys move it one dollar', value: 0, min: -4, max: 4, step: 1,
      at: function(){ if(!Gm || !Gm.one) return null; var m = moMap(); return [m.X(30), m.Y(20 + st.smo - 3)]; },
      pick: function(x, y){ var m = moMap(); return clamp(Math.round((m.gy(y) + m.gx(x) / 10 - 20) * 10) / 10, -4, 4); }, dir: function(){ return -90; },
      valuetext: function(v){ var e = mono(20 + v); return 'Demand ' + (Math.abs(v) < 0.01 ? 'at the start' : (v > 0 ? 'up ' : 'down ') + c2(Math.abs(v))) + ': Q ' + n1(e.Q) + ', price ' + c2(e.P); },
      tag: function(){ return 'D'; }, tagSide: function(){ return 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('d'); st.mo = v; st.smo = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    var kT = K.drag(layer, { key: 'apmicro-fmx-time', label: 'Time: drag from the short run to the long run', min: 0, max: 100, step: 1, value: 0, track: [0, 0, 1, 0],
      valuetext: function(v){ return v <= 0 ? 'The short run, right after the change' : v >= 100 ? 'The long run: zero economic profit' : (st.lr.dir > 0 ? 'Firms entering, ' : 'Firms leaving, ') + v + '% of the way'; },
      tag: function(v){ return v <= 0 || v >= 100 ? '' : st.lr.dir > 0 ? 'Firms entering' : 'Firms leaving'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('time'); player.stop(); st.lr.t = v / 100; ease(); }, onEnd: function(){ paint(); } });
    var player = K.player({ min: 0, max: 1, speed: 0.3, get: function(){ return st.lr.t; },
      set: function(v){ st.lr.t = v; st.lr.st = v; kT.value(Math.round(v * 100)); paint(); }, onEnd: function(){ paint(); },
      before: function(){ hideCue(true); tourDid('time'); if(st.lr.t >= 1){ st.lr.t = st.lr.st = 0; kT.value(0); } return true; }, labels: { play: 'Play', again: 'Play again' } });
    player.el.classList.add('is-sm', 'fmx-play'); layer.el.appendChild(player.el);
    var CUES = {
      sr: K.cue(layer, { key: 'apmicro-fmx', text: 'Drag demand', side: 'right', at: function(){ if(!Gm || !Gm.mk) return [0, 0]; var m = mkMap(); return Gm.phone ? [m.r.x + 8, m.Y(1.3)] : [m.X(2500) + 44, m.Y(11 + st.sa - 2.5) + 6]; } }),
      lr: K.cue(layer, { key: 'apmicro-fmx-lr', text: 'Drag time forward', side: 'right', at: function(){ return Gm && Gm.time ? [Gm.time.x0 + (Gm.time.x1 - Gm.time.x0) * st.lr.t + 24, Gm.time.y] : [0, 0]; } }),
      mono: K.cue(layer, { key: 'apmicro-fmx-mono', text: 'Drag demand', side: 'right', at: function(){ if(!Gm || !Gm.one) return [0, 0]; var m = moMap(); return [m.X(30) + 44, m.Y(20 + st.smo - 3) - 40]; } })
    };
    function hideCue(u){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].hide(u); }); }
    sw.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('sw'); player.stop(); st.lr.dir = +b.getAttribute('data-d'); [].forEach.call(sw.children, function(x){ x.setAttribute('aria-pressed', String(x === b)); }); st.lr.t = st.lr.st = 0; kT.value(0); xfade(); paint(); });
    csB.addEventListener('click', function(){ hideCue(true); tourDid('cs'); st.cs = !st.cs; csB.setAttribute('aria-pressed', String(st.cs)); csB.textContent = st.cs ? 'Hide consumer surplus' : 'Show consumer surplus'; xfade(); paint(); });
    resetB.addEventListener('click', function(){ hideCue(true); if(st.tab === 'sr'){ st.a = 0; kD.value(0); } else { st.mo = 0; kM.value(0); } ease(); });

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; player.stop(); hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour(); snap();
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); CUES[v].show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function snap(){ st.sa = st.a; st.smo = st.mo; st.lr.st = st.lr.t; }
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var moving = false;
        function go(o, k, tk, rate, tol){ var d = o[tk] - o[k]; if(Math.abs(d) < tol){ o[k] = o[tk]; return; } moving = true; o[k] += d * Math.min(1, rate * dt) + Math.sign(d) * Math.min(Math.abs(d), 0.4 * dt); }
        go(st, 'sa', 'a', 10, 0.004); go(st, 'smo', 'mo', 10, 0.004); go(st.lr, 'st', 't', 10, 0.002);
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function settled(){ return !st.drag && st.sa === st.a && st.smo === st.mo && st.lr.st === st.lr.t; }

    /* ---------------------------------------------------- drawing pieces */
    function curve(m, f, x0, x1, n){ var pts = []; for(var i = 0; i <= (n || 60); i++){ var x = x0 + (x1 - x0) * i / (n || 60), y = f(x); if(y != null && isFinite(y)) pts.push([x, y]); } return pts; }
    function clip(m, pts){ var d = '', pen = false; pts.forEach(function(p){ if(p[1] > m.d.y1 || p[1] < m.d.y0 || p[0] < m.d.x0 || p[0] > m.d.x1){ pen = false; return; } d += (pen ? 'L' : 'M') + D.r1(m.X(p[0])) + ' ' + D.r1(m.Y(p[1])); pen = true; }); return d; }
    function rect(m, x0, x1, y0, y1, cls){ var a = m.X(Math.min(x0, x1)), b = m.X(Math.max(x0, x1)), c = m.Y(Math.max(y0, y1)), d = m.Y(Math.min(y0, y1)); return '<rect class="' + cls + '" x="' + D.r1(a) + '" y="' + D.r1(c) + '" width="' + D.r1(Math.max(0, b - a)) + '" height="' + D.r1(Math.max(0, d - c)) + '"/>'; }
    function lab(m, B, txt, sub, pts, cls, lim){
      var vis = pts.filter(function(p){ return p[1] <= m.d.y1 && p[1] >= m.d.y0 && p[0] <= m.d.x1; }); if(!vis.length) return '';
      var e = vis[vis.length - 1], cands = [[m.X(e[0]) + 6, m.Y(e[1]) + 5, 'start'], [m.X(e[0]) + 6, m.Y(e[1]) - 9, 'start'], [m.X(e[0]) - 6, m.Y(e[1]) - 9, 'end'], [m.X(e[0]) + 6, m.Y(e[1]) + 18, 'start']];
      [0.92, 0.84, 0.74, 0.64, 0.54, 0.44].forEach(function(f){ var q = vis[Math.floor((vis.length - 1) * f)]; cands.push([m.X(q[0]) + 8, m.Y(q[1]) - 9, 'start'], [m.X(q[0]) - 8, m.Y(q[1]) - 9, 'end'], [m.X(q[0]) + 8, m.Y(q[1]) + 19, 'start'], [m.X(q[0]) - 8, m.Y(q[1]) + 19, 'end']); });
      [0.9, 0.7, 0.5].forEach(function(f){ var q = vis[Math.floor((vis.length - 1) * f)]; cands.push([m.X(q[0]) + 6, m.Y(q[1]) - 26, 'start'], [m.X(q[0]) - 6, m.Y(q[1]) - 26, 'end'], [m.X(q[0]) + 6, m.Y(q[1]) + 34, 'start'], [m.X(q[0]) - 6, m.Y(q[1]) + 34, 'end']); });
      return D.place(cands, txt, { cls: cls, fs: 14, sub: sub }, B, lim);
    }
    function limOf(m){ return [Math.max(4, m.r.x - 64), m.r.y - 8, Math.min(Gm.W - 4, m.r.x + m.r.w + 70), m.r.y + m.r.h + 14]; }
    function guide(m, x, y, cls){ return '<path class="fmx-guide ' + (cls || '') + '" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(y)) + 'H' + D.r1(m.X(x)) + 'V' + D.r1(m.Y(0)) + '"/>'; }
    function dotAt(m, x, y, cls, r){ return '<circle class="fmx-dot ' + (cls || '') + '" cx="' + D.r1(m.X(x)) + '" cy="' + D.r1(m.Y(y)) + '" r="' + (r || 5.5) + '"/>'; }
    // the y axis marks of a few values, spread so they never touch (a short leader to the true height)
    function ymarks(m, list, B){
      var s = '', L = list.slice().sort(function(a, b){ return m.Y(a.v) - m.Y(b.v); }), prev = -1e9;
      L.forEach(function(k){ var y = m.Y(k.v), ny = Math.max(y, prev + 21); k.ny = ny; prev = ny; });
      for(var i = L.length - 2; i >= 0; i--) if(L[i + 1].ny - L[i].ny < 21) L[i].ny = L[i + 1].ny - 21;
      L.forEach(function(k){ s += D.text(m.r.x - 7, k.ny + 4.5, k.t, { cls: 'fmx-num ' + (k.cls || ''), anchor: 'end', fs: 12, w: 800, sub: k.sub }, B); if(Math.abs(k.ny - m.Y(k.v)) > 1) s += '<path class="fmx-lead" d="M' + D.r1(m.r.x - 6) + ' ' + D.r1(k.ny) + 'L' + D.r1(m.r.x) + ' ' + D.r1(m.Y(k.v)) + '"/>'; });
      return s;
    }

    /* the market and the firm (Short run and Long run) */
    function pcPanels(A, n, opt, B){
      var e = market(A, n), mk = mkMap(), fm = fmMap(), g = '', limM = limOf(mk), limF = limOf(fm), rest = settled(), ph = Gm.phone;
      g += D.axes(mk, { xt: ph ? [0, 5000, 10000] : [0, 2500, 5000, 7500, 10000], yt: [], fx: function(v){ return v.toLocaleString('en-US'); }, xTitle: 'Market quantity', yTitle: 'Price' }, B);
      g += D.axes(fm, { xt: ph ? [0, 40, 80] : [0, 20, 40, 60, 80], yt: [], xTitle: ph ? 'Quantity (q)' : 'Firm’s quantity (q)', yTitle: 'Price and cost' }, B);
      g += D.text(mk.r.x + mk.r.w / 2, mk.r.y - 22, 'Market', { cls: 'fmx-ptitle', anchor: 'middle', fs: 14 }, B) + D.text(fm.r.x + fm.r.w / 2, fm.r.y - 22, 'Firm', { cls: 'fmx-ptitle', anchor: 'middle', fs: 14 }, B);
      // market: old curves faint, demand, supply (n firms' MC above minimum AVC)
      var sPts = function(nn){ var p = []; for(var P = 3.6; P <= 12.001; P += 0.1) p.push([nn * qOfP(P), P]); return p; };
      if(opt.oldA != null) g += '<path class="fmx-d is-old" d="' + clip(mk, curve(mk, function(Q){ return opt.oldA - Q / 1000; }, 0, 10000, 4)) + '"/>';
      if(opt.oldN != null) g += '<path class="fmx-s is-old" d="' + clip(mk, sPts(opt.oldN)) + '"/>';
      var dP = curve(mk, function(Q){ return A - Q / 1000; }, 0, 10000, 4), sP = sPts(n);
      g += '<path class="fmx-d" d="' + clip(mk, dP) + '"/><path class="fmx-s" d="' + clip(mk, sP) + '"/>';
      // the price carried across: the firm's demand d = MR = AR = P
      g += guide(mk, e.Q, e.P) + dotAt(mk, e.Q, e.P, 'is-eq');
      // (review should fix 10: the line stops short of the firm's price mark and starts again at its axis)
      if(fm.r.x - 50 > mk.X(e.Q)) g += '<path class="fmx-pline" d="M' + D.r1(mk.X(e.Q)) + ' ' + D.r1(mk.Y(e.P)) + 'H' + D.r1(fm.r.x - 50) + 'M' + D.r1(fm.r.x) + ' ' + D.r1(fm.Y(e.P)) + 'H' + D.r1(fm.X(80)) + '"/>';
      else g += '<path class="fmx-pline" d="M' + D.r1(mk.X(e.Q)) + ' ' + D.r1(mk.Y(e.P)) + 'H' + D.r1(fm.X(80)) + '"/>';
      // firm: profit or loss box, then MC, ATC, AVC, the shutdown and break-even points
      var q = e.q, atc = atcOf(PCF, q), up = e.P >= atc;
      if(q > 0.5 && Math.abs(e.P - atc) > 0.004) g += rect(fm, 0, q, atc, e.P, up ? 'fmx-profit' : 'fmx-loss');
      var mcP = curve(fm, function(x){ return mcOf(PCF, x); }, 4, 80, 80), atcP = curve(fm, function(x){ return atcOf(PCF, x); }, 8, 80, 80), avcP = curve(fm, function(x){ return avcOf(PCF, x); }, 2, 80, 80);
      g += '<path class="fmx-c is-avc" d="' + clip(fm, avcP) + '"/><path class="fmx-c is-atc" d="' + clip(fm, atcP) + '"/><path class="fmx-c is-mc" d="' + clip(fm, mcP) + '"/>';
      g += '<path class="fmx-guide" d="M' + D.r1(fm.X(q)) + ' ' + D.r1(fm.Y(e.P)) + 'V' + D.r1(fm.Y(0)) + '"/>';
      g += '<circle class="fmx-mark" cx="' + D.r1(fm.X(30)) + '" cy="' + D.r1(fm.Y(3.6)) + '" r="6"/><circle class="fmx-mark" cx="' + D.r1(fm.X(50)) + '" cy="' + D.r1(fm.Y(6)) + '" r="6"/>';
      g += dotAt(fm, q, e.P, 'is-firm');
      // labels: curves, the price line, the points, the box
      B.push([fm.X(q) - 8, fm.Y(e.P) - 8, fm.X(q) + 8, fm.Y(e.P) + 8], [mk.X(e.Q) - 8, mk.Y(e.P) - 8, mk.X(e.Q) + 8, mk.Y(e.P) + 8], [fm.X(30) - 7, fm.Y(3.6) - 7, fm.X(30) + 7, fm.Y(3.6) + 7], [fm.X(50) - 7, fm.Y(6) - 7, fm.X(50) + 7, fm.Y(6) + 7]);
      var kp = kD.el.hidden ? null : [mk.X(2500), mk.Y(A - 2.5)]; if(kp) B.push([kp[0] - 18, kp[1] - 18, kp[0] + 40, kp[1] + 18]);
      var dSub = opt.oldA != null ? '2' : '', sSub = opt.oldN != null ? '2' : '';
      g += D.place([[mk.X(Math.min(9800, 1000 * (A - 0.6))) + 6, mk.Y(0.6) - 4, 'start'], [mk.X(1000 * (A - 1.2)) + 8, mk.Y(1.2) - 6, 'start'], [mk.X(1000 * (A - 2)) - 6, mk.Y(2) - 6, 'end']], 'D', { cls: 'fmx-l is-d', fs: 15, sub: dSub }, B, limM);
      g += lab(mk, B, 'S', sSub, sP, 'fmx-l is-s', limM);
      if(opt.oldA != null) g += D.place([[mk.X(Math.min(9800, 1000 * (opt.oldA - 0.6))) + 6, mk.Y(0.6) - 4, 'start'], [mk.X(1000 * (opt.oldA - 1.4)) + 8, mk.Y(1.4) - 6, 'start'], [mk.X(1000 * (opt.oldA - 1.4)) - 8, mk.Y(1.4) - 6, 'end']], 'D', { cls: 'fmx-l is-d is-old', fs: 15, sub: '1' }, B, limM);
      if(opt.oldN != null) g += lab(mk, B, 'S', '1', sPts(opt.oldN), 'fmx-l is-s is-old', limM);
      g += D.place([[fm.X(80) + 4, fm.Y(e.P) - 10, 'end'], [fm.X(80) + 4, fm.Y(e.P) + 18, 'end'], [fm.X(66), fm.Y(e.P) - 10, 'end'], [fm.X(66), fm.Y(e.P) + 18, 'end'], [fm.X(40), fm.Y(e.P) - 10, 'end'], [fm.X(40), fm.Y(e.P) + 18, 'end']], ph ? 'd = MR = P' : 'd = MR = AR = P', { cls: 'fmx-l2 is-p', fs: 12.5 }, B, limF);
      g += lab(fm, B, 'MC', '', mcP, 'fmx-l is-mc', limF) + lab(fm, B, 'ATC', '', atcP, 'fmx-l is-atc', limF) + lab(fm, B, 'AVC', '', avcP, 'fmx-l is-avc', limF);
      function around(x, y){ return [[x - 10, y + 18, 'end'], [x, y + 22, 'middle'], [x + 10, y + 20, 'start'], [x - 10, y - 10, 'end'], [x + 10, y - 10, 'start'], [x, y + 36, 'middle'], [x - 12, y + 32, 'end'], [x + 12, y + 32, 'start'], [x, y - 24, 'middle']]; }
      g += D.place(around(fm.X(30), fm.Y(3.6)), ph ? 'shutdown' : 'shutdown point', { cls: 'fmx-l2 is-avc', fs: 12 }, B, limF);
      g += D.place(around(fm.X(50), fm.Y(6)).slice(2).concat(around(fm.X(50), fm.Y(6)).slice(0, 2)), ph ? 'break-even' : 'break-even point', { cls: 'fmx-l2 is-atc', fs: 12 }, B, limF);
      g += ymarks(mk, [{ v: e.P, t: c2(e.P), cls: 'is-p' }], B) + ymarks(fm, [{ v: e.P, t: c2(e.P), cls: 'is-p' }, { v: atc, t: c2(atc), cls: 'is-atc' }].filter(function(k, i){ return !i || Math.abs(e.P - atc) > 0.02; }), B);
      g += D.place([[fm.X(q), fm.Y(0) + 30, 'middle'], [fm.X(q) + 6, fm.Y(0) - 8, 'start'], [fm.X(q) - 6, fm.Y(0) - 8, 'end']], 'q = ' + n1(q), { cls: 'fmx-l2 is-firm', fs: 12 }, B, limF);
      if(q > 0.5 && Math.abs(e.P - atc) > 0.03){
        var by = (fm.Y(e.P) + fm.Y(atc)) / 2, word = (up ? 'Profit ' : 'Loss ') + d0(Math.abs(e.profit));
        g += D.place([[fm.X(q / 2), by + 5, 'middle'], [fm.X(q / 2), Math.min(fm.Y(e.P), fm.Y(atc)) - 8, 'middle'], [fm.X(q / 2), Math.max(fm.Y(e.P), fm.Y(atc)) + 17, 'middle']], word, { cls: 'fmx-l2 ' + (up ? 'is-profit' : 'is-loss'), fs: 13 }, B, limF);
      }
      return { e: e, q: q, atc: atc, up: up, g: g };
    }
    function stalls(C, n, e, B){
      // the market: a row of stalls, one for every 10 firms; the firm: its stall with a crate for every 10 units made
      // and its cash box (profit or loss for the day)
      var ph = Gm.phone, s = '', W = C.x1 - C.x0, H = C.y1 - C.y0, gy = C.y1 - 6;
      s += '<rect class="fmx-sky" x="' + D.r1(C.x0) + '" y="' + D.r1(C.y0) + '" width="' + D.r1(W) + '" height="' + D.r1(H) + '" rx="12"/><rect class="fmx-ground" x="' + D.r1(C.x0) + '" y="' + D.r1(gy - 4) + '" width="' + D.r1(W) + '" height="10"/>';
      var half = ph ? W * 0.6 : W / 2 - 10, ns = Math.round(n / 10), sw = Math.min(30, (half - 24) / Math.max(10, ns + 0.5)), sh = Math.min(H - 30, 46), x0 = C.x0 + 10;
      for(var i = 0; i < ns; i++){ var x = x0 + i * (sw + 2); s += '<g class="fmx-stall"><rect class="fmx-st-b" x="' + D.r1(x) + '" y="' + D.r1(gy - sh * 0.55) + '" width="' + D.r1(sw) + '" height="' + D.r1(sh * 0.55) + '"/><path class="fmx-st-a' + (i % 2 ? ' is-b' : '') + '" d="M' + D.r1(x - 2) + ' ' + D.r1(gy - sh * 0.55) + 'l' + D.r1(sw / 2 + 2) + ' ' + D.r1(-sh * 0.4) + 'l' + D.r1(sw / 2 + 2) + ' ' + D.r1(sh * 0.4) + 'z"/></g>'; }
      s += D.text(x0 + (st.tab === 'lr' && !ph ? 260 : 0), C.y0 + 16, n1(n) + ' firms · ' + ns + ' stalls shown', { cls: 'fmx-st-t', fs: ph ? 11.5 : 12.5 }, B);
      // our firm's stall, on the right half
      var fx = ph ? C.x0 + W * 0.66 : C.x0 + W / 2 + 40, crates = Math.round(e.q / 10), cw = ph ? 9 : 12;
      s += '<rect class="fmx-st-b is-ours" x="' + D.r1(fx) + '" y="' + D.r1(gy - sh * 0.62) + '" width="' + D.r1(cw * 4 + 10) + '" height="' + D.r1(sh * 0.62) + '"/><path class="fmx-st-a is-ours" d="M' + D.r1(fx - 3) + ' ' + D.r1(gy - sh * 0.62) + 'h' + D.r1(cw * 4 + 16) + 'l-6 ' + D.r1(-sh * 0.3) + 'h' + D.r1(-(cw * 4 + 4)) + 'z"/>';
      for(var c = 0; c < crates; c++){ var col = c % 4, row = Math.floor(c / 4); s += '<rect class="fmx-crate" x="' + D.r1(fx + 5 + col * cw) + '" y="' + D.r1(gy - 4 - (row + 1) * (cw * 0.7)) + '" width="' + D.r1(cw - 1.5) + '" height="' + D.r1(cw * 0.7 - 1.2) + '" rx="1"/>'; }
      if(!ph){
        var cash = e.profit != null ? e.profit : 0, tx = fx + cw * 4 + 26;
        s += D.text(tx, C.y0 + 22, 'Our firm: ' + crates + (crates === 1 ? ' crate' : ' crates') + ' (q = ' + n1(e.q) + ')', { cls: 'fmx-st-t', fs: 12.5 }, B);
        s += D.text(tx, C.y0 + 46, Math.abs(cash) < 0.5 ? 'Cash box: zero economic profit' : 'Cash box: ' + (cash > 0 ? 'profit ' : 'loss ') + d0(Math.abs(cash)) + ' a day', { cls: 'fmx-st-t ' + (Math.abs(cash) < 0.5 ? '' : cash > 0 ? 'is-profit' : 'is-loss'), fs: 12.5 }, B);
      }
      return s;
    }

    /* ---------------------------------------------------- paint */
    var lastS = null, lastG = null;
    function paint(){
      if(!Gm) return;
      var t = st.tab, B = [], s = '', g = '', label = '', rest = settled();
      sw.hidden = t !== 'lr'; csB.hidden = t !== 'mono'; kD.hide(t !== 'sr'); kM.hide(t !== 'mono'); kT.hide(t !== 'lr'); player.el.hidden = t !== 'lr'; resetB.hidden = t === 'lr';
      if(t === 'sr' || t === 'lr'){
        var A, n, opt = {};
        if(t === 'sr'){ A = 11 + st.sa; n = 100; if(Math.abs(st.sa) > 0.02) opt.oldA = 11; }
        else { A = 11 + 2 * st.lr.dir; var nEnd = longRunN(A), tt = st.lr.st; n = 100 + (nEnd - 100) * tt; opt.oldA = 11; if(tt > 0.002) opt.oldN = 100; }
        var r = pcPanels(A, n, opt, B); g += r.g;
        s += stalls(Gm.strip, n, r.e, B);
        if(t === 'sr'){ var T0 = 0; causeSR(r, rest); label = 'Market price ' + c2(r.e.P) + '; the firm makes ' + n1(r.q) + ' where P = MC; ' + (r.up ? 'profit ' : 'loss ') + d0(Math.abs(r.e.profit)) + '.'; }
        else {
          var Tm = Gm.time; g += Gm.phone ? D.text(Tm.x0 - 6, Tm.y + 30, 'Short run', { cls: 'fmx-tick', anchor: 'start', fs: 12 }) + D.text(Tm.x1 + 6, Tm.y + 30, 'Long run', { cls: 'fmx-tick', anchor: 'end', fs: 12 }) : D.text(Tm.x0 - 24, Tm.y + 5, 'Short run', { cls: 'fmx-tick', anchor: 'end', fs: 12.5 }) + D.text(Tm.x1 + 24, Tm.y + 5, 'Long run', { cls: 'fmx-tick', anchor: 'start', fs: 12.5 });
          kT.place([Tm.x0, Tm.y, Tm.x1, Tm.y]); kT.value(Math.round(st.lr.t * 100));
          causeLR(r, n, rest); label = (st.lr.dir > 0 ? 'Demand rose' : 'Demand fell') + ': ' + n1(n) + ' firms, price ' + c2(r.e.P) + ', each firm ' + (Math.abs(r.e.profit) < 0.5 ? 'earns zero economic profit' : (r.up ? 'profit ' : 'loss ') + d0(Math.abs(r.e.profit))) + '.';
        }
      } else { var rm = paintMono(B); g += rm.g; s += rm.s; label = rm.label; }
      if(s !== lastS){ lastS = s; gS.innerHTML = s; } if(g !== lastG){ lastG = g; gG.innerHTML = g; }
      svg.setAttribute('aria-label', label);
      placeCtl();
      Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].place(); });
    }
    function causeSR(r, rest){
      if(!rest && !st.drag){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      var ph = Gm.phone, e = r.e, moved = Math.abs(st.a) > 0.02;
      var parts = [{ t: moved ? 'Demand ' + (st.a > 0 ? 'up' : 'down') : 'At the start', role: 'd' }, { t: (ph ? 'P ' : 'price ') + c2(e.P), role: 'p' }, { t: 'q ' + n1(r.q) + ' (P = MC)', role: 'mc' }];
      var pr = Math.abs(e.P - r.atc) < 0.02 ? { t: 'zero profit', role: 'atc' } : r.up ? { t: 'profit ' + d0(e.profit), role: 'profit' } : { t: 'loss ' + d0(-e.profit) + (ph ? '' : ', P above min AVC: keep going'), role: 'loss' };
      parts.push(pr);
      cause.set(parts); live.textContent = cause.text(); cause.take(null);
    }
    function causeLR(r, n, rest){
      var e = r.e, t = st.lr.st, up = st.lr.dir > 0, end = t >= 0.999 && st.lr.t >= 1, start = t <= 0.001 && st.lr.t <= 0;
      if(start){ cause.set([{ t: 'Demand ' + (up ? 'rose' : 'fell'), role: 'd' }, { t: 'price ' + c2(e.P), role: 'p' }, { t: (up ? 'profit ' : 'loss ') + d0(Math.abs(e.profit)), role: up ? 'profit' : 'loss' }, { t: 'drag time', role: 'muted' }]); cause.take(null); return; }
      cause.set([{ t: up ? 'Profit: firms enter' : 'Losses: firms exit', role: up ? 'profit' : 'loss' }, { t: 'S ' + (up ? 'right' : 'left') + ', ' + n1(n) + ' firms', role: 's' }, { t: 'price ' + c2(e.P), role: 'p' }, { t: end ? 'zero profit' : (up ? 'profit ' : 'loss ') + d0(Math.abs(e.profit)), role: end ? 'atc' : up ? 'profit' : 'loss' }]);
      live.textContent = cause.text();
      if(end) cause.take(Gm.phone ? 'Back at min ATC $6.00: zero profit, ' + n1(n) + ' firms.' : 'Firms ' + (up ? 'entered' : 'left') + ' until the price was back at minimum ATC ($6.00): zero economic profit, ' + n1(n) + ' firms instead of 100.');
      else cause.take(null);
    }

    /* the monopoly */
    function paintMono(B){
      var A = 20 + st.smo, e = mono(A), m = moMap(), g = '', lim = limOf(m), rest = settled(), ph = Gm.phone;
      g += D.axes(m, { xt: ph ? [0, 100, 200] : [0, 50, 100, 150, 200], yt: [], xTitle: 'Quantity', yTitle: 'Price and cost' }, B);
      if(st.cs) g += '<path class="fmx-cs" d="M' + D.r1(m.X(0)) + ' ' + D.r1(m.Y(A)) + 'L' + D.r1(m.X(e.Q)) + ' ' + D.r1(m.Y(e.P)) + 'H' + D.r1(m.X(0)) + 'Z"/>';
      g += rect(m, 0, e.Q, e.atc, e.P, 'fmx-profit');
      var dw = [[e.Q, e.P]]; for(var i = 1; i <= 20; i++){ var x = e.Q + (e.Qa - e.Q) * i / 20; dw.push([x, A - x / 10]); } for(var j = 20; j >= 0; j--){ var x2 = e.Q + (e.Qa - e.Q) * j / 20; dw.push([x2, mcOf(MOF, x2)]); }
      g += '<path class="fmx-dwl" d="' + clip(m, dw) + 'Z"/>';
      var dP = curve(m, function(Q){ return A - Q / 10; }, 0, 200, 4), mrP = curve(m, function(Q){ return A - Q / 5; }, 0, 5 * A, 4), mcP = curve(m, function(Q){ return mcOf(MOF, Q); }, 4, 200, 80), atcP = curve(m, function(Q){ return atcOf(MOF, Q); }, 12, 200, 80);
      g += '<path class="fmx-c is-atc" d="' + clip(m, atcP) + '"/><path class="fmx-mr" d="' + clip(m, mrP) + '"/><path class="fmx-d" d="' + clip(m, dP) + '"/><path class="fmx-c is-mc" d="' + clip(m, mcP) + '"/>';
      // read up from MR = MC to demand: the price
      g += '<path class="fmx-up" d="M' + D.r1(m.X(e.Q)) + ' ' + D.r1(m.Y(0)) + 'V' + D.r1(m.Y(e.P)) + 'H' + D.r1(m.X(0)) + '"/><path class="fmx-uph" d="M' + D.r1(m.X(e.Q)) + ' ' + D.r1(m.Y(e.P) + 2) + 'l-5 9h10z"/>';
      g += dotAt(m, e.Q, e.mr, 'is-mrmc', 5) + dotAt(m, e.Q, e.P, 'is-firm') + dotAt(m, e.Qa, e.Pa, 'is-alloc', 4.5);
      B.push([m.X(e.Q) - 8, m.Y(e.P) - 8, m.X(e.Q) + 8, m.Y(e.P) + 8], [m.X(e.Q) - 8, m.Y(e.mr) - 8, m.X(e.Q) + 8, m.Y(e.mr) + 8], [m.X(e.Qa) - 7, m.Y(e.Pa) - 7, m.X(e.Qa) + 7, m.Y(e.Pa) + 7]);
      var kp = [m.X(30), m.Y(A - 3)]; B.push([kp[0] - 18, kp[1] - 18, kp[0] + 40, kp[1] + 18]);
      g += D.place([[m.X(Math.min(196, 10 * (A - 1))) + 4, m.Y(1) - 6, 'start'], [m.X(10 * (A - 2)) + 8, m.Y(2) - 6, 'start'], [m.X(170), m.Y(A - 17) - 8, 'start']], 'D', { cls: 'fmx-l is-d', fs: 15 }, B, lim);
      g += D.place([[m.X(5 * (A - 1)) + 6, m.Y(1) - 2, 'start'], [m.X(5 * (A - 2.5)) + 8, m.Y(2.5) - 4, 'start'], [m.X(5 * (A - 2.5)) - 8, m.Y(2.5) - 4, 'end']], 'MR', { cls: 'fmx-l is-mr', fs: 14 }, B, lim);
      g += lab(m, B, 'MC', '', mcP, 'fmx-l is-mc', lim) + lab(m, B, 'ATC', '', atcP, 'fmx-l is-atc', lim);
      g += ymarks(m, [{ v: e.P, t: c2(e.P), cls: 'is-p', sub: '' }, { v: e.atc, t: c2(e.atc), cls: 'is-atc' }], B);
      g += D.place([[m.X(e.Q), m.Y(0) + 30, 'middle'], [m.X(e.Q) + 6, m.Y(0) - 8, 'start'], [m.X(e.Q) - 6, m.Y(0) - 8, 'end'], [m.X(e.Q) + 6, m.Y(0) - 26, 'start'], [m.X(e.Q) - 6, m.Y(0) - 26, 'end']], 'Q = ' + n1(e.Q), { cls: 'fmx-l2 is-firm', fs: 12 }, B, lim);
      g += D.place([[m.X(e.Q / 2), (m.Y(e.P) + m.Y(e.atc)) / 2 + 5, 'middle']], 'Profit ' + d0(e.profit), { cls: 'fmx-l2 is-profit', fs: 13 }, B, lim);
      g += D.place([[m.X(e.Q) + 10, m.Y(e.mr) + 4, 'start'], [m.X(e.Q) - 10, m.Y(e.mr) + 16, 'end'], [m.X(e.Q) + 10, m.Y(e.mr) + 18, 'start']], 'MR = MC', { cls: 'fmx-l2 is-mc', fs: 12 }, B, lim);
      var dwC = [m.X((2 * e.Q + e.Qa) / 3), m.Y((e.P + e.mr + e.Pa) / 3)];
      g += D.place([[m.X(e.Qa) + 10, m.Y(e.Pa) - 8, 'start'], [m.X(e.Qa) + 10, m.Y(e.Pa) + 18, 'start'], [dwC[0], dwC[1] + 4, 'middle']], 'DWL ' + d0(e.dwl), { cls: 'fmx-l2 is-dwl', fs: 12.5 }, B, lim);
      if(st.cs) g += D.place([[m.X(e.Q / 3), m.Y((2 * e.P + A) / 3) + 4, 'start'], [m.X(e.Q / 3), m.Y(A) - 6, 'start']], 'CS ' + d0(e.cs), { cls: 'fmx-l2 is-cs', fs: 12.5 }, B, lim);
      // the shop: the only seller in town, its price, those buying and those priced out
      var C = Gm.strip, s = '', W = C.x1 - C.x0, Hh = C.y1 - C.y0, gy = C.y1 - (ph ? 6 : 16), k = ph ? 0.75 : 1.15;
      s += '<rect class="fmx-sky" x="' + D.r1(C.x0) + '" y="' + D.r1(C.y0) + '" width="' + D.r1(W) + '" height="' + D.r1(Hh) + '" rx="12"/><rect class="fmx-ground" x="' + D.r1(C.x0) + '" y="' + D.r1(gy - 4) + '" width="' + D.r1(W) + '" height="' + D.r1(C.y1 - gy + 4) + '"/>';
      // the shop at the right; its customers queue left of it in rows (one person for every 10 units bought); those
      // priced out (who value it above MC but not at this price) stand apart, behind them
      var bw = ph ? 96 : Math.min(200, W * 0.46), bh = ph ? 70 : Math.min(220, Hh * 0.46), bx = C.x1 - bw - 10, by = gy - bh;
      s += '<rect class="fmx-shop" x="' + D.r1(bx) + '" y="' + D.r1(by) + '" width="' + D.r1(bw) + '" height="' + D.r1(bh) + '" rx="4"/><rect class="fmx-swin" x="' + D.r1(bx + bw * 0.12) + '" y="' + D.r1(by + bh * 0.42) + '" width="' + D.r1(bw * 0.4) + '" height="' + D.r1(bh * 0.32) + '" rx="3"/><rect class="fmx-sdoor" x="' + D.r1(bx + bw * 0.62) + '" y="' + D.r1(by + bh * 0.42) + '" width="' + D.r1(bw * 0.24) + '" height="' + D.r1(bh * 0.58) + '" rx="2"/><rect class="fmx-sign" x="' + D.r1(bx + 6) + '" y="' + D.r1(by + 6) + '" width="' + D.r1(bw - 12) + '" height="' + D.r1(ph ? 22 : 32) + '" rx="4"/>';
      s += D.text(bx + bw / 2, by + 6 + (ph ? 15.5 : 21.5), 'Price ' + c2(e.P), { cls: 'fmx-signt', anchor: 'middle', fs: ph ? 12 : 15, w: 900 }, B);
      var buy = Math.round(e.Q / 10), out = Math.round(e.Qa / 10) - buy, pk = ph ? 1.2 : 2.1, pw = 10 * pk, rowH = 24 * pk, room = bx - C.x0 - 16, per = Math.max(1, Math.floor(room / pw));
      function person(x, y, cls){ return '<g class="fmx-person' + cls + '"><circle cx="' + D.r1(x) + '" cy="' + D.r1(y - 14 * pk) + '" r="' + D.r1(3.2 * pk) + '"/><path d="M' + D.r1(x - 3.4 * pk) + ' ' + D.r1(y) + 'v' + D.r1(-7.5 * pk) + 'a' + D.r1(3.4 * pk) + ' ' + D.r1(3.4 * pk) + ' 0 0 1 ' + D.r1(6.8 * pk) + ' 0v' + D.r1(7.5 * pk) + 'z"/></g>'; }
      for(var p = 0; p < buy; p++){ var col = p % per, row = Math.floor(p / per); s += person(bx - 10 - col * pw, gy - row * rowH, ''); }
      var rows = Math.ceil(buy / per), oy = gy - rows * rowH - (ph ? 4 : 14);
      for(var q2 = 0; q2 < out; q2++){ var c3 = q2 % per, r3 = Math.floor(q2 / per); s += person(bx - 10 - c3 * pw, oy - r3 * rowH, ' is-out'); }
      var tf = ph ? 11.5 : 12.5;
      s += D.text(C.x0 + 10, C.y0 + (ph ? 16 : 22), buy + ' buying (each 10 units)', { cls: 'fmx-st-t', fs: tf }, B);
      s += D.text(C.x0 + 10, C.y0 + (ph ? 37 : 46), out + ' priced out who value it above MC', { cls: 'fmx-st-t is-dwl', fs: tf }, B);
      if(rest){ cause.set([{ t: 'MR = MC at Q ' + n1(e.Q), role: 'mc' }, { t: 'up to D: price ' + c2(e.P), role: 'd' }, { t: (ph ? 'P ' : 'price ') + 'above MC ' + c2(e.mc), role: 'p' }, { t: 'DWL ' + d0(e.dwl), role: 'dwl' }]); live.textContent = cause.text(); }
      else cause.set([{ t: 'Moving…', role: 'muted' }]);
      return { g: g, s: s, label: 'Monopoly: Q ' + n1(e.Q) + ' where MR = MC, price ' + c2(e.P) + ' read from demand, profit ' + d0(e.profit) + ', deadweight loss ' + d0(e.dwl) + '.' };
    }

    function placeCtl(){
      var g = Gm;
      if(g.sw){ sw.style.left = g.sw.x + 'px'; sw.style.top = g.sw.y + 'px'; }
      if(st.tab === 'lr' && g.play){ player.el.style.left = g.play.x + 'px'; player.el.style.top = g.play.y + 'px'; }
      if(st.tab === 'mono'){ var m = moMap(); csB.style.left = (g.phone ? 10 : g.strip.x0 + 10) + 'px'; csB.style.top = (g.phone ? m.r.y - 30 : g.strip.y0 + 64) + 'px'; resetB.style.left = (g.phone ? g.W - 150 : m.r.x + m.r.w - 130) + 'px'; resetB.style.top = (g.phone ? m.r.y - 30 : 2) + 'px'; kM.place(); }
      if(st.tab === 'sr'){ resetB.style.left = (g.strip.x1 - 138) + 'px'; resetB.style.top = (g.strip.y0 + 6) + 'px'; kD.place(); }
    }

    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm) return;
      lastW = W; lastH = H0; Gm = geo(W);
      sceneBox.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      D.reset(); paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function boxOf(r){ var b = sceneBox.getBoundingClientRect(); return { left: b.left + r.x, top: b.top + r.y, right: b.left + r.x + r.w, bottom: b.top + r.y + r.h, width: r.w, height: r.h }; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var t = st.tab, steps = t === 'sr' ? [
        { id: 'd', text: 'Drag market demand up or down. The market price moves.', target: function(){ return knobEl(kD); } },
        { id: 'firm', text: 'The firm takes that price (d = MR = AR = P) and makes q where P = MC. The box is profit (green) or loss (red).', target: function(){ return boxOf(Gm.fm); } },
        { id: 'pts', text: 'Below the break-even point (min ATC) the firm loses money; it keeps going while P is above the shutdown point (min AVC).', target: function(){ return boxOf(Gm.fm); } }]
        : t === 'lr' ? [{ id: 'time', text: 'Drag time forward, or press Play. Firms enter or leave and market supply shifts.', target: function(){ return knobEl(kT); } },
          { id: 'sw', text: 'Start from a rise or a fall in demand.', target: function(){ return sw; } },
          { id: 'firm', text: 'It stops when the price is back at minimum ATC: zero economic profit.', target: function(){ return boxOf(Gm.fm); } }]
        : [{ id: 'd', text: 'Drag demand up or down. MR (below D, twice as steep) moves with it.', target: function(){ return knobEl(kM); } },
           { id: 'graph', text: 'Q is where MR = MC; go up to demand for the price. Never read the price off MR or MC.', target: function(){ return boxOf(Gm.one); } },
           { id: 'cs', text: 'The red triangle is the deadweight loss: units buyers value above MC that are not made.', target: function(){ return csB; } }];
      tour = K.tour({ key: 'apmicro-fmx-' + t, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      ref.innerHTML = '<p class="fmx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">The price taker</h3><p>In perfect competition the market price comes from market supply and demand. Each firm is too small to change it, so its demand is horizontal at that price: d = MR = AR = P (carried across from the market). It makes the quantity where P = MC, on the rising part of MC. Profit is (P − ATC) × q at that quantity: the box between the price and ATC, out to q.</p>' +
        '<h3 class="ls-h">Shutdown and break-even</h3><p>The break-even point is minimum ATC ($6.00 here): at that price profit is zero. The shutdown point is minimum AVC ($3.60): between the two the firm loses money but covers its variable cost, so it keeps producing in the short run; below minimum AVC it makes nothing and loses only its fixed cost ($100). The firm’s short-run supply curve is its MC above minimum AVC.</p>' +
        '<h3 class="ls-h">The long run</h3><p>Economic profit draws new firms in (not "because demand rose": because of the profit); losses push firms out. Entry shifts market supply right, exit left, until the price is back at minimum ATC and economic profit is zero. Here the industry has constant costs, so the long-run price is $6.00 again and only the number of firms changes.</p>' +
        '<h3 class="ls-h">Monopoly</h3><p>A monopoly faces the market demand, so MR lies below demand (twice as steep for a straight line). It makes Q where MR = MC, then charges the highest price buyers will pay for that Q: read up to the demand curve, never off MR or MC. Price is above MC, so units that buyers value above their cost are not made: the deadweight loss, between demand and MC from the monopoly’s Q to where demand meets MC. Profit is (P − ATC) × Q.</p>' +
        '<h3 class="ls-h">The numbers</h3><p>Teaching values for invented firms: the competitive firm’s MC = 4.5 − 0.12q + 0.003q², its fixed cost $100 (minimum AVC $3.60 at q = 30, minimum ATC $6.00 at q = 50); 100 identical firms at the start, so market supply is 100 times each firm’s MC above $3.60; market demand Q = 1,000 × (11 − P). Each stall drawn is 10 firms, each crate 10 units. The monopoly: demand P = 20 − Q ÷ 10, MC = 4.9 − 0.06Q + 0.00075Q², fixed cost $200; each person drawn is 10 units.</p>' +
        '<p class="ls-sub">The old lab’s third structure, monopolistic competition, is in Test yourself (Monopolistic competition), as are all five old kinds of problem.</p>';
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
      if(onScreen){ setTimeout(function(){ layoutNow(true); CUES[st.tab].show(); }, 40); }
      else { cancelAnimationFrame(raf); raf = 0; player.stop(); snap(); st.drag = false; stopTour(); hideCue(false); }
    }
    window.__fmx = { G: function(){ return Gm; }, S: function(){ return st; }, busy: function(){ return !!raf || player.playing(); },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; player.stop(); if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.a != null){ st.a = st.sa = o.a; kD.value(o.a); } if(o.mo != null){ st.mo = st.smo = o.mo; kM.value(o.mo); }
        if(o.dir != null){ st.lr.dir = o.dir; [].forEach.call(sw.children, function(x){ x.setAttribute('aria-pressed', String(+x.getAttribute('data-d') === o.dir)); }); }
        if(o.t != null){ st.lr.t = st.lr.st = o.t; kT.value(Math.round(o.t * 100)); }
        if(o.cs != null){ st.cs = o.cs; csB.setAttribute('aria-pressed', String(st.cs)); csB.textContent = st.cs ? 'Hide consumer surplus' : 'Show consumer surplus'; }
        paint(); },
      model: { market: market, mono: mono, qOfP: qOfP, atc: function(q){ return atcOf(PCF, q); }, longRunN: longRunN } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'firm-market', noun: 'drill',
      generate: function(r, ctx, type){ return FM.generate(r, ctx, type); },
      types: [{ value: 'quantity', label: 'A price taker’s output and profit' }, { value: 'shutdown', label: 'Profit, loss or shut down' }, { value: 'longrun', label: 'The long run, link by link' }, { value: 'monopoly', label: 'Monopoly: MR = MC, price from demand' }, { value: 'monocomp', label: 'Monopolistic competition' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { quantity: 'A price taker’s best output', shutdown: 'Profit, loss or shut down', longrun: 'From the short run to the long run', monopoly: 'A monopoly’s price and profit', monocomp: 'Monopolistic competition' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        var f = document.createElement('figure');
        f.className = 'cd-fig fm-qfig';
        f.innerHTML = '<div class="fm-qgraph"></div>' + (p.figure.table ? '<div class="table-wrap fm-qtw" tabindex="0" role="region" aria-label="The problem’s data">' + p.figure.table + '</div>' : '');
        el.appendChild(f);
        api.gslot = f.querySelector('.fm-qgraph');
        // With no table, the first graph is on the stage from the start (as a picture).
        var g0 = p.steps.filter(function(s){ return s.kind === 'graph'; })[0];
        if(!p.figure.table && g0){
          var sp = {}; for(var k in g0.spec) if(k !== 'do' && k !== 'key' && k !== 'slips' && k !== 'movable') sp[k] = g0.spec[k];
          api.gslot.innerHTML = G.svg(sp, { showEq: true }, {});
        } else api.gslot.hidden = true;
      },
      graphHost: function(s, api){
        var d = api.gslot; d.hidden = false; d.innerHTML = '';
        var box = document.createElement('div'); d.appendChild(box);
        api.gr = G.mount(box, s.spec, {});
        return api.gr;
      },
      onStep: function(s, right, api){
        if(s.kind !== 'graph' || !api.gr) return;
        if(!GR.graph(s.spec, api.gr.get()).correct) api.gr.set(G.keyResponse(s.spec));
      }
    });
  }
})();
