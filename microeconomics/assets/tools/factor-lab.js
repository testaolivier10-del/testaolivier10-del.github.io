/* Factor Market Lab page (docs/apmicro-spec.md section 6; tools v2: docs/tools-v2-apmicro-factor-lab-brief.md).
   Mounts into #app with ApMicroTools.kit2 (the course's adapter for the shared kit). Explore draws each workplace and
   its graphs in dollars and workers with ApMicroTools.draw from one model per tab, so the people, the table drawn
   under them, the curves and the numbers agree on every frame; Test yourself is ApMicroTools.drill on
   ApMicroMath.factorLab (tools/math/factor-lab.js), graph steps graded by ApMicroGrade.graph.

   EXPLORE, three tabs, one stage:
     Wage taker   a bakery hiring bakers in a town-wide market for bakers: drag market labor supply; the wage it sets
                  is carried to the bakery as W = MRC, flat; the bakery hires while MRP = MP × P is at least the wage.
                  Each baker stands at a station over the table's column for that baker (MP, MRP); the price of a loaf
                  (quiet, on the sign) moves MRP, so labor demand is derived from bread.
     Monopsony    the only employer in a mill town: labor supply SL, MFC above it, MRP; it hires where MRP = MFC and
                  pays the wage read down on SL; drag a minimum wage: hiring rises up to the competitive point, then
                  falls, with job seekers queuing at the gate.
     Least cost   a car wash with $200 an hour for workers ($20) and machines ($40): drag the mix along the budget; a
                  balance weighs output per dollar of the last worker against the last machine; the most cars are
                  washed where the two are equal (MP/P equal across inputs).
   TEST YOURSELF: ApMicroTools.drill with the model's four kinds; record ids factor-lab:<context>:<step>. */
(function(){
  'use strict';
  var T = window.ApMicroTools, M = window.ApMicroMath, G = window.ApMicroGraph;
  var app = document.getElementById('app');
  if(!T || !M || !M.factorLab || !G || !app) return;
  var FL = M.factorLab, esc = T.esc, money = FL.money;

  T.mount('factor-lab', function(app, data){
    T.kit2(app, { slug: 'factor-lab',
      explore: function(host){ return explore(host); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ------------------------------------------------------------ the models (teaching values, said in "?") */
  var MP = [30, 26, 22, 18, 14, 10, 6, 2];                 // loaves a day added by each baker
  // the market for bakers (N in tens of bakers): demand W = 150 − N, supply W = s + N; s from −50 (many) to 70 (few)
  function market(s){ var N = (150 - s) / 2, W = 150 - N; return { s: s, N: N, W: W }; }
  function hire(P, W){ var rows = MP.map(function(mp, i){ return { L: i + 1, mp: mp, mrp: mp * P }; }), n = 0; rows.forEach(function(r){ if(r.mrp >= W - 1e-9) n = r.L; }); return { rows: rows, n: n, P: P, W: W }; }
  // the mill: supply W = 6 + 0.5L, MFC = 6 + L, MRP = 30 − 0.5L (L workers, wages in dollars an hour)
  var MO = { a: 6, b: 0.5, c: 30, d: 0.5 };
  function mono(mw){
    var sl = function(L){ return MO.a + MO.b * L; }, mrp = function(L){ return MO.c - MO.d * L; };
    var Lm = (MO.c - MO.a) / (2 * MO.b + MO.d), Wm = sl(Lm), Lc = (MO.c - MO.a) / (MO.b + MO.d), Wc = sl(Lc), out = { mw: mw, Lm: Lm, Wm: Wm, Lc: Lc, Wc: Wc, Mm: mrp(Lm) };
    if(!mw || mw <= Wm + 1e-9){ out.L = Lm; out.W = Wm; out.bind = false; out.seek = Lm; }
    else { var Ls = (mw - MO.a) / MO.b, Ld = (MO.c - mw) / MO.d; out.bind = true; out.W = mw; out.L = Math.max(0, Math.min(Ls, Ld)); out.seek = Ls; out.supplyLimited = Ls <= Ld; }
    out.unemp = Math.max(0, out.seek - out.L); out.bill = out.W * out.L; return out;
  }
  // the car wash: $200 an hour, a worker $20, a machine $40
  var MPL = [20, 18, 16, 14, 12, 10, 8, 6], MPK = [56, 44, 28, 20, 12], WG = 20, RK = 40, BUD = 200;
  function mix(L){ var K = (BUD - WG * L) / RK, q = 0; for(var i = 0; i < L; i++) q += MPL[i]; for(var j = 0; j < K; j++) q += MPK[j];
    var lw = L ? MPL[L - 1] / WG : null, kr = K ? MPK[K - 1] / RK : null, nw = L < 8 ? MPL[L] / WG : null, nk = K < 5 ? MPK[K] / RK : null;
    return { L: L, K: K, q: q, lw: lw, kr: kr, nw: nw, nk: nk }; }
  var MIXES = [0, 2, 4, 6, 8].map(mix), BEST = MIXES.reduce(function(a, b){ return b.q > a.q ? b : a; });
  function c2(v){ return (v < -0.004 ? '−$' : '$') + Math.abs(v).toFixed(2); }
  function d0(v){ return (v < -0.5 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'); }
  function n0(v){ return String(Math.round(v)); }
  function n1(v){ var r = Math.round(v * 10) / 10; return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(1); }
  function p2(v){ return v == null ? '—' : v.toFixed(2).replace(/0$/, '').replace(/\.$/, ''); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

  /* ------------------------------------------------------------ explore (tools v2) */
  function explore(host){
    var K = window.LevlKit2, D = T.draw;
    if(!K || !D) return { stage: host, shown: function(){} };
    var st = { tab: 'hire', mode: 'explore', drag: false, hire: { s: -10, ss: -10, p: 4, sp: 4 }, mono: { w: 0, sw: 0 }, least: { l: 2, sl: 2 } };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(['hire', 'mono', 'least'].indexOf(q0) > -1) st.tab = q0; }catch(e){}
    var Gm = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, rz = 0;
    var stage = document.createElement('div'); stage.className = 'flx';
    var tabs = K.tabs({ label: 'Factor markets', value: st.tab, big: true, items: [{ value: 'hire', label: 'Wage taker', short: 'Wage taker' }, { value: 'mono', label: 'Monopsony', short: 'Monopsony' }, { value: 'least', label: 'Least cost', short: 'Least cost' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { hire: 'Hire while the next worker’s MRP is at least the wage', mono: 'The only employer hires where MRP = MFC and pays less', least: 'The cheapest mix: the same output per dollar from each input' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'flx-scene';
    sceneBox.innerHTML = '<svg class="flx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Factor markets" data-ls-text="keep"><g class="flx-s"></g><g class="flx-g"></g></svg><div class="flx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gS = svg.querySelector('.flx-s'), gG = svg.querySelector('.flx-g'), fade = sceneBox.querySelector('.flx-fade');
    var layer = K.layer(sceneBox);
    var resetB = document.createElement('button'); resetB.type = 'button'; resetB.className = 'flx-reset'; resetB.textContent = 'Back to the start'; layer.el.appendChild(resetB);
    var lines = document.createElement('div'); lines.className = 'flx-lines';
    var cause0 = K.cause({ label: 'What happens' }), lastCause = '';
    var cause = { el: cause0.el, text: cause0.text, set: function(p){ var k = JSON.stringify(p); if(k !== lastCause){ lastCause = k; cause0.set(p); } } };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec flx-ref';

    function availH(phone){
      if(phone) return 0;
      var sc = sceneBox.getBoundingClientRect(), body = sceneBox.closest('.ls-stage-body'), bot = window.innerHeight;
      if(body){ var b = body.getBoundingClientRect(); if(b.height > 200) bot = Math.min(bot, b.bottom); }
      return clamp(bot - sc.top - 74, 440, 720);
    }
    function geo(W){
      var g = { W: W, phone: W < 640 }, t = st.tab;
      if(g.phone){
        g.C = { x0: 6, y0: 6, x1: W - 6, y1: t === 'least' ? 340 : t === 'hire' ? 216 : 262 };
        var pw = W - 60 - 64;
        if(t === 'hire'){ g.MK = { x: 60, y: g.C.y1 + 50, w: pw, h: Math.min(pw * 0.5, 130) }; g.P = { x: 60, y: g.MK.y + g.MK.h + 92, w: pw, h: Math.min(pw * 0.7, 190) }; g.H = g.P.y + g.P.h + 70; }
        else { g.P = { x: 60, y: g.C.y1 + 56, w: pw, h: Math.min(pw * 0.95, 300) }; g.H = g.P.y + g.P.h + 72; }
        return g;
      }
      var H = availH(false), sw0 = clamp(W * 0.38, 320, 500);
      g.C = { x0: 12, y0: 8, x1: 12 + sw0, y1: H - 12 };
      var gx = g.C.x1 + 86, gw = W - gx - 120, gh = H - 46 - 74;
      if(t === 'hire'){ var mw = Math.min(gw * 0.34, 260); g.MK = { x: gx, y: 46, w: mw, h: gh }; var fx = gx + mw + 150, fw = Math.min(W - fx - 130, gh * 1.4); g.P = { x: fx, y: 46, w: fw, h: gh }; }
      else { var w2 = Math.min(gw, gh * 1.45); g.P = { x: gx + Math.max(0, (gw - w2) / 2), y: 46, w: w2, h: gh }; }
      g.H = H; return g;
    }
    function mapMK(){ return D.map(Gm.MK, { x0: 0, x1: 150, y0: 0, y1: 160 }); }
    function mapP(){ return st.tab === 'hire' ? D.map(Gm.P, { x0: 0, x1: 9, y0: 0, y1: 200 }) : st.tab === 'mono' ? D.map(Gm.P, { x0: 0, x1: 40, y0: 0, y1: 32 }) : D.map(Gm.P, { x0: -1, x1: 9, y0: 0, y1: 220 }); }

    /* ---------------------------------------------------- the knobs */
    function bnd(){ return Gm ? [0, 0, Gm.W, Gm.H] : null; }
    function vert(){ return -90; }
    // the market supply of bakers, dragged left (fewer bakers, a higher wage) or right
    var NS = 110;   // the knob rides supply at N = 110 (tens of bakers)
    var kS = K.handle(layer, { key: 'apmicro-flx-s', label: 'The supply of bakers in town: drag it up (fewer bakers, a higher wage) or down; arrow keys move the wage 5 dollars', value: -10, min: -90, max: 110, step: 10,
      at: function(){ if(!Gm || !Gm.MK) return null; var m = mapMK(); return [m.X(NS), m.Y(st.hire.ss + NS)]; },
      pick: function(x, y){ var m = mapMK(); return clamp(Math.round((m.gy(y) - NS) / 10) * 10, -90, 110); }, dir: vert,
      valuetext: function(v){ var mk = market(v), h = hire(st.hire.sp, mk.W); return 'Market wage ' + d0(mk.W) + ': the bakery hires ' + h.n; },
      tag: function(){ return 'S'; }, tagSide: function(){ return 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('s'); st.hire.s = st.hire.ss = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    // the price of a loaf (quiet): a knob on the bakery's MRP curve at the first baker, dragged up or down
    var kP = K.handle(layer, { key: 'apmicro-flx-p', label: 'The price of a loaf: drag MRP up (a higher price) or down; arrow keys move it 50 cents', value: 4, min: 2, max: 6, step: 0.5, quiet: true,
      at: function(){ if(!Gm) return null; var m = mapP(); return [m.X(1), m.Y(MP[0] * st.hire.sp)]; },
      pick: function(x, y){ var m = mapP(); return clamp(Math.round(m.gy(y) / MP[0] * 2) / 2, 2, 6); }, dir: vert,
      valuetext: function(v){ return 'A loaf sells for ' + c2(v); }, tag: function(v){ return 'Loaf ' + c2(v); }, tagSide: function(){ return 'right'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('p'); st.hire.p = st.hire.sp = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    // the minimum wage at the mill: a line dragged up from the floor (none) to $26
    var kM = K.handle(layer, { key: 'apmicro-flx-m', label: 'A minimum wage: drag it up from none; arrow keys move it 50 cents', value: 0, min: 0, max: 26, step: 0.5,
      at: function(){ if(!Gm) return null; var m = mapP(); return [m.X(38), m.Y(Math.max(st.mono.sw, 1.2))]; },
      pick: function(x, y){ var m = mapP(), v = Math.round(m.gy(y) * 2) / 2; return v < 3 ? 0 : clamp(v, 3, 26); }, dir: vert,
      keys: function(v, key){ var d = key === 'ArrowUp' || key === 'ArrowRight' ? 0.5 : key === 'ArrowDown' || key === 'ArrowLeft' ? -0.5 : 0; if(!d) return undefined; var n = v + d; if(v === 0 && d > 0) n = 10; if(n < 10) n = 0; return clamp(n, 0, 26); },
      valuetext: function(v){ var r = mono(v); return (v ? 'Minimum wage ' + c2(v) : 'No minimum wage') + ': the mill hires ' + n1(r.L) + ' at ' + c2(r.W); },
      // review fix: on a phone the tag beside the knob covered the hire point (MRP = the minimum); there the line's own
      // "Minimum" label and the cause line give the value
      tag: function(v){ return Gm && Gm.phone ? '' : v ? 'Minimum ' + c2(v) : 'No minimum'; }, tagSide: function(){ return 'left'; }, bounds: bnd,
      onStart: function(){ st.drag = true; }, onInput: function(v){ hideCue(true); tourDid('m'); st.mono.w = st.mono.sw = v; paint(); }, onEnd: function(){ st.drag = false; paint(); } });
    // the car wash's mix: workers 0, 2, 4, 6, 8 (machines 5 to 1) along the budget bar in the scene
    var kL = K.drag(layer, { key: 'apmicro-flx-l', label: 'The mix: drag toward more workers or more machines (the budget stays $200 an hour)', min: 0, max: 8, step: 2, value: 2, track: [0, 0, 1, 0],
      valuetext: function(v){ var x = mix(v); return v + ' workers and ' + x.K + ' machines: ' + x.q + ' cars an hour'; },
      tag: function(v){ var x = mix(v); return v + ' workers · ' + x.K + ' machines'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('l'); st.least.l = v; ease(); }, onEnd: function(){ paint(); } });
    var CUES = {
      hire: K.cue(layer, { key: 'apmicro-flx', text: 'Drag supply of bakers', side: 'below', at: function(){ if(!Gm || !Gm.MK) return [0, 0]; var m = mapMK(); return [m.X(NS), m.Y(st.hire.ss + NS) + 8]; } }),
      mono: K.cue(layer, { key: 'apmicro-flx-mono', text: 'Drag up a minimum wage', side: 'above', at: function(){ if(!Gm) return [0, 0]; var m = mapP(); return [m.X(34), m.Y(Math.max(st.mono.sw, 1.2)) - 10]; } }),
      least: K.cue(layer, { key: 'apmicro-flx-least', text: 'Drag to change the mix', side: 'above', at: function(){ if(!Gm || !Gm.track) return [0, 0]; var T0 = Gm.track; return [T0[0] + (T0[2] - T0[0]) * st.least.sl / 8, T0[1] - 14]; } })
    };
    function hideCue(u){ Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].hide(u); }); }
    resetB.addEventListener('click', function(){ hideCue(true);
      if(st.tab === 'hire'){ st.hire.s = -10; st.hire.p = 4; kS.value(-10); kP.value(4); } else if(st.tab === 'mono'){ st.mono.w = 0; kM.value(0); } else { st.least.l = 2; kL.value(2); }
      ease(); });
    [kS, kP, kM].forEach(function(k){ k.el.addEventListener('keydown', function(){ setTimeout(function(){ st.hire.s = kS.value(); st.hire.p = kP.value(); st.mono.w = kM.value(); ease(); }, 0); }); });

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; hideCue(false);
      st.tab = v; head.purpose(PURPOSE[v]); stopTour(); snap();
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(CUES[v].show() !== false){ paint(); setTimeout(paint, 520); }
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    function snap(){ st.hire.ss = st.hire.s; st.hire.sp = st.hire.p; st.mono.sw = st.mono.w; st.least.sl = st.least.l; }
    function ease(){
      if(K.reduced()){ snap(); xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var moving = false;
        function go(o, k, tk, rate, tol, floor){ var d = o[tk] - o[k]; if(Math.abs(d) < tol){ o[k] = o[tk]; return; } moving = true; o[k] += d * Math.min(1, rate * dt) + Math.sign(d) * Math.min(Math.abs(d), floor * dt); }
        go(st.hire, 'ss', 's', 9, 0.05, 20); go(st.hire, 'sp', 'p', 9, 0.004, 1); go(st.mono, 'sw', 'w', 9, 0.004, 4); go(st.least, 'sl', 'l', 8, 0.004, 3);
        paint();
        if(moving) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function settled(){ return !st.drag && st.hire.ss === st.hire.s && st.hire.sp === st.hire.p && st.mono.sw === st.mono.w && st.least.sl === st.least.l; }

    /* ---------------------------------------------------- drawing pieces */
    function line(m, x0, y0, x1, y1, cls){ return '<path class="' + cls + '" d="M' + D.r1(m.X(x0)) + ' ' + D.r1(m.Y(y0)) + 'L' + D.r1(m.X(x1)) + ' ' + D.r1(m.Y(y1)) + '"/>'; }
    function clipLine(m, f, x0, x1){ var s = '', pen = false; for(var i = 0; i <= 40; i++){ var x = x0 + (x1 - x0) * i / 40, y = f(x); if(y < m.d.y0 - 1e-9 || y > m.d.y1 + 1e-9){ pen = false; continue; } s += (pen ? 'L' : 'M') + D.r1(m.X(x)) + ' ' + D.r1(m.Y(y)); pen = true; } return s; }
    function ymarks(m, list, B){
      var s = '', L = list.slice().sort(function(a, b){ return m.Y(a.v) - m.Y(b.v); }), prev = -1e9;
      L.forEach(function(k){ var y = m.Y(k.v), ny = Math.max(y, prev + 23); k.ny = ny; prev = ny; });
      for(var i = L.length - 2; i >= 0; i--) if(L[i + 1].ny - L[i].ny < 23) L[i].ny = L[i + 1].ny - 23;
      L.forEach(function(k){ s += D.text(m.r.x - 7, k.ny + 4.5, k.t, { cls: 'flx-num ' + (k.cls || ''), anchor: 'end', fs: 12, w: 800, sub: k.sub }, B); if(Math.abs(k.ny - m.Y(k.v)) > 1) s += '<path class="flx-lead" d="M' + D.r1(m.r.x - 6) + ' ' + D.r1(k.ny) + 'L' + D.r1(m.r.x) + ' ' + D.r1(m.Y(k.v)) + '"/>'; });
      return s;
    }
    function xmarks(m, list, B){
      var s = '', L = list.slice().sort(function(a, b){ return a.v - b.v; }), y = m.Y(0) + 17, prev = -1e9;
      L.forEach(function(k){ var w = D.tw(k.t, 12, 800) + (k.sub ? D.tw(k.sub, 11, 800) : 0), x = Math.max(m.X(k.v), prev + w / 2 + 8); k.nx = x; prev = x + w / 2; });
      L.forEach(function(k){ var o = { cls: 'flx-num ' + (k.cls || ''), anchor: 'middle', fs: 12, w: 800, sub: k.sub }, yy = D.free(D.box(k.nx, y, k.t, o), B) ? y : y + 23; s += '<path class="flx-tick" d="M' + D.r1(m.X(k.v)) + ' ' + D.r1(m.Y(0)) + 'v5"/>' + D.text(k.nx, yy, k.t, o, B); });
      return s;
    }
    function lab(m, B, txt, f, cls, lim, xs, sub){
      var c = [];
      xs.forEach(function(x){ var y = f(x); if(y > m.d.y1 - 0.02 * (m.d.y1 - m.d.y0) || y < m.d.y0 + 0.01 * (m.d.y1 - m.d.y0)) return; c.push([m.X(x) + 8, m.Y(y) - 8, 'start'], [m.X(x) - 8, m.Y(y) - 8, 'end'], [m.X(x) + 8, m.Y(y) + 18, 'start'], [m.X(x) - 8, m.Y(y) + 18, 'end']); });
      return c.length ? D.place(c, txt, { cls: cls, fs: 14, sub: sub }, B, lim) : '';
    }
    function limOf(m){ return [Math.max(4, m.r.x - 60), m.r.y - 30, Math.min(Gm.W - 4, m.r.x + m.r.w + 126), m.r.y + m.r.h + 46]; }
    function title(m, B, t, ph){ return D.place([[m.r.x + m.r.w + 4, m.Y(m.d.y0) + 62, 'end'], [m.X((m.d.x0 + m.d.x1) / 2), m.Y(m.d.y0) + 62, 'middle']], t, { cls: 'dw-title', fs: 13 }, B); }
    function person(x, y, h, cls){ var hr = h * 0.16; return '<g class="flx-p ' + (cls || '') + '"><circle cx="' + D.r1(x) + '" cy="' + D.r1(y - h + hr) + '" r="' + D.r1(hr) + '"/><path d="M' + D.r1(x - h * 0.2) + ' ' + D.r1(y) + 'v' + D.r1(-h * 0.42) + 'a' + D.r1(h * 0.2) + ' ' + D.r1(h * 0.2) + ' 0 0 1 ' + D.r1(h * 0.4) + ' 0v' + D.r1(h * 0.42) + 'z"/></g>'; }
    function sky(C, cls){ return '<rect class="flx-sky ' + (cls || '') + '" x="' + D.r1(C.x0) + '" y="' + D.r1(C.y0) + '" width="' + D.r1(C.x1 - C.x0) + '" height="' + D.r1(C.y1 - C.y0) + '" rx="12"/>'; }

    /* ---------------------------------------------------- Wage taker */
    function hireDraw(B){
      var mk = market(st.hire.ss), h = hire(st.hire.sp, mk.W), ph = Gm.phone, g = '', s = '';
      // the market for bakers: demand and supply, the wage, carried across to the bakery
      var m = mapMK(), limM = [Math.max(4, m.r.x - 60), m.r.y - 30, m.r.x + m.r.w + 60, m.r.y + m.r.h + 46];
      [0, 75, 150].forEach(function(v){ B.push([m.X(v) - 13, m.Y(0) + 4, m.X(v) + 13, m.Y(0) + 22]); });
      g += D.axes(m, { xt: [0, 75, 150], yt: [], fx: function(v){ return String(v * 10); }, yTitle: 'Wage' }, B);
      g += '<path class="flx-dl" d="' + clipLine(m, function(N){ return 150 - N; }, 0, 150) + '"/><path class="flx-sl" d="' + clipLine(m, function(N){ return mk.s + N; }, 0, 150) + '"/>';
      g += line(m, 0, mk.W, mk.N, mk.W, 'flx-guide') + line(m, mk.N, 0, mk.N, mk.W, 'flx-guide') + '<circle class="flx-dot is-w" cx="' + D.r1(m.X(mk.N)) + '" cy="' + D.r1(m.Y(mk.W)) + '" r="5.5"/>';
      B.push([m.X(mk.N) - 7, m.Y(mk.W) - 7, m.X(mk.N) + 7, m.Y(mk.W) + 7]);
      g += D.place([[m.X(12) + 6, m.Y(150 - 12) - 6, 'start'], [m.X(24) + 6, m.Y(150 - 24) - 8, 'start'], [m.X(128) + 6, m.Y(22) - 8, 'start']], 'D', { cls: 'flx-l is-d', fs: 14, sub: 'L' }, B, limM);
      g += lab(m, B, 'S', function(N){ return mk.s + N; }, 'flx-l is-sl', limM, [140, 130, 120, 110, 96, 80, 60], 'L');
      g += ymarks(m, [{ v: mk.W, t: d0(mk.W), cls: 'is-w' }], B);
      g += D.place([[m.r.x + m.r.w, m.r.y + 4, 'end'], [m.r.x + m.r.w / 2, m.r.y + 4, 'middle']], ph ? 'Market for bakers' : 'All bakers in town', { cls: 'flx-ptitle', fs: 13 }, B, limM);
      g += D.place([[m.r.x + m.r.w + 4, m.Y(0) + 44, 'end']], ph ? 'Bakers' : 'Bakers in town', { cls: 'dw-title', fs: 12.5 }, B);
      // the bakery: MRP at each baker (points joined), the wage line W = MRC, the last baker hired
      var f = mapP(), lim = limOf(f);
      [1, 2, 3, 4, 5, 6, 7, 8].forEach(function(v){ B.push([f.X(v) - 9, f.Y(0) + 4, f.X(v) + 9, f.Y(0) + 22]); });
      // the wage carried across from the market (a gap where it passes the bakery's own price marks)
      if(!ph) g += '<path class="flx-wcarry" d="M' + D.r1(m.X(mk.N)) + ' ' + D.r1(m.Y(mk.W)) + 'H' + D.r1(f.r.x - 52) + 'M' + D.r1(f.r.x) + ' ' + D.r1(f.Y(mk.W)) + 'H' + D.r1(f.X(9)) + '"/>';
      else g += line(f, 0, mk.W, 9, mk.W, 'flx-wcarry');
      g += D.axes(f, { xt: [1, 2, 3, 4, 5, 6, 7, 8], yt: [], yTitle: ph ? 'Dollars a day' : 'Dollars a day' }, B);
      var d = ''; h.rows.forEach(function(r, i){ d += (i ? 'L' : 'M') + D.r1(f.X(r.L)) + ' ' + D.r1(f.Y(r.mrp)); });
      g += '<path class="flx-mrp" d="' + d + '"/>';
      h.rows.forEach(function(r){ g += '<circle class="flx-mrpd' + (r.L <= h.n ? ' is-on' : '') + '" cx="' + D.r1(f.X(r.L)) + '" cy="' + D.r1(f.Y(r.mrp)) + '" r="4.5"/>'; B.push([f.X(r.L) - 6, f.Y(r.mrp) - 6, f.X(r.L) + 6, f.Y(r.mrp) + 6]); });
      if(h.n){ g += line(f, h.n, 0, h.n, h.rows[h.n - 1].mrp, 'flx-guide'); g += '<circle class="flx-dot is-hire" cx="' + D.r1(f.X(h.n)) + '" cy="' + D.r1(f.Y(mk.W)) + '" r="6"/>'; B.push([f.X(h.n) - 8, f.Y(mk.W) - 8, f.X(h.n) + 8, f.Y(mk.W) + 8]); }
      g += D.place([[f.X(8.9), f.Y(mk.W) - 9, 'end'], [f.X(8.9), f.Y(mk.W) + 19, 'end'], [f.X(6), f.Y(mk.W) - 9, 'middle']], ph ? 'W = MRC' : 'W = MRC (the wage)', { cls: 'flx-l2 is-w', fs: 12.5, w: 900 }, B, lim);
      g += D.place([[f.X(1.3) + 6, f.Y(h.rows[0].mrp) - 4, 'start'], [f.X(2) + 8, f.Y(h.rows[1].mrp) - 8, 'start'], [f.X(3) + 8, f.Y(h.rows[2].mrp) - 8, 'start'], [f.X(5) + 8, f.Y(h.rows[4].mrp) - 8, 'start'], [f.X(7) + 8, f.Y(h.rows[6].mrp) + 18, 'start']], 'MRP = MP × P', { cls: 'flx-l is-mrp', fs: 13.5 }, B, lim);
      g += ymarks(f, [{ v: mk.W, t: d0(mk.W), cls: 'is-w' }], B) + xmarks(f, h.n ? [{ v: h.n, t: 'L', sub: '*', cls: 'is-hire' }] : [], B);
      g += D.place([[f.r.x + f.r.w, f.r.y + 4, 'end'], [f.r.x + f.r.w * 0.7, f.r.y + 30, 'middle']], ph ? 'The bakery' : 'The bakery, a wage taker', { cls: 'flx-ptitle', fs: 13 }, B, lim);
      g += title(f, B, ph ? 'Bakers hired' : 'Bakers hired (L)');
      s += bakery(h, mk, B);
      return { g: g, s: s, h: h, mk: mk };
    }
    function bakery(h, mk, B){
      var C = Gm.C, ph = Gm.phone, s = sky(C, 'is-in'), W = C.x1 - C.x0, H = C.y1 - C.y0;
      // the bakery wall and floor; eight stations (an oven each); the door at the right; the table under the stations
      var tableH = ph ? 76 : 84, floorY = C.y1 - tableH - 10, doorW = ph ? 54 : 74, cw = (W - 20 - doorW) / 8, x0 = C.x0 + 10 + cw / 2, pph = Math.min(ph ? 30 : 70, (floorY - C.y0 - 70) * 0.36);
      s += '<rect class="flx-floor" x="' + D.r1(C.x0) + '" y="' + D.r1(floorY) + '" width="' + D.r1(W) + '" height="5"/>';
      var dx = C.x1 - 8 - doorW, dh = Math.min(floorY - C.y0 - (ph ? 62 : 40), ph ? 90 : 150);
      s += '<rect class="flx-door" x="' + D.r1(dx) + '" y="' + D.r1(floorY - dh) + '" width="' + D.r1(doorW) + '" height="' + D.r1(dh) + '" rx="3"/>';
      var fs = ph ? 11 : 12, pT = C.y0 + 17;
      s += D.text(C.x0 + 10, pT, ph ? 'Rise Bakery' : 'Rise Bakery: a station and an oven for each baker', { cls: 'flx-st', fs: fs, w: 900 }, B);
      if(ph) s += D.text(C.x1 - 10, pT, 'Wage ' + d0(mk.W) + ' · loaf ' + c2(h.P), { cls: 'flx-st is-w', anchor: 'end', fs: fs, w: 900 }, B);
      else { s += D.text(C.x1 - 10, pT, 'Wage, from the market: ' + d0(mk.W), { cls: 'flx-st is-w', anchor: 'end', fs: fs, w: 900 }, B); s += D.text(C.x1 - 10, pT + 22, 'A loaf sells for ' + c2(h.P), { cls: 'flx-st is-p', anchor: 'end', fs: fs, w: 900 }, B); }
      var out = 0;
      for(var i = 0; i < 8; i++){
        var r = h.rows[i], cx = x0 + i * cw, on = r.L <= h.n, ow = Math.min(cw - 8, ph ? 30 : 50), oh = ph ? 22 : 44;
        s += '<g class="flx-oven' + (on ? ' is-on' : '') + '"><rect x="' + D.r1(cx - ow / 2) + '" y="' + D.r1(floorY - oh) + '" width="' + D.r1(ow) + '" height="' + D.r1(oh) + '" rx="3"/><rect class="flx-ovw" x="' + D.r1(cx - ow / 2 + 4) + '" y="' + D.r1(floorY - oh + 5) + '" width="' + D.r1(ow - 8) + '" height="' + D.r1(oh * 0.45) + '" rx="2"/></g>';
        if(on){
          // the baker at the station, a rack above with a loaf for every 2 loaves this baker adds (MP)
          s += person(cx, floorY - oh - 2, pph, 'is-on');
          var nl = Math.round(r.mp / 2), per = 3, lw = Math.min((cw - 6) / per, ph ? 9 : 15), lh = lw * 0.55, ry = floorY - oh - pph - 10;
          for(var k = 0; k < nl; k++){ var col = k % per, row = Math.floor(k / per); s += '<rect class="flx-loaf" x="' + D.r1(cx - per * lw / 2 + col * lw + 0.5) + '" y="' + D.r1(ry - (row + 1) * (lh + 1)) + '" width="' + D.r1(lw - 1) + '" height="' + D.r1(lh) + '" rx="' + D.r1(lh / 2) + '"/>'; }
          out += r.mp;
        }
      }
      // those not hired wait at the door: one figure for each baker the bakery could add
      var wait = 8 - h.n;
      var wp = pph * 0.62;
      for(var j = 0; j < wait; j++){ var col2 = j % 2, row2 = Math.floor(j / 2); s += person(dx + doorW / 2 + (col2 ? 1 : -1) * doorW * 0.22, floorY - 2 - row2 * (wp + 3), wp, 'is-wait'); }
      s += D.text(dx + doorW / 2, floorY - dh - 8, wait ? (ph ? wait + ' waiting' : wait + ' not hired') : 'all hired', { cls: 'flx-st is-muted', anchor: 'middle', fs: 11, w: 800 }, B);
      // the table, a column under each station: the baker's number, MP, MRP (lit where hired)
      var ty = floorY + 18, rh = ph ? 21 : 22, lx = C.x0 + 8;
      ['Baker', ph ? 'MP' : 'MP (loaves)', 'MRP'].forEach(function(lbl, k){ s += D.text(C.x1 - 8, ty + k * rh, lbl, { cls: 'flx-th', anchor: 'end', fs: 11, w: 900 }, B); });
      for(var c = 0; c < 8; c++){ var rr = h.rows[c], tx = x0 + c * cw, hit = rr.L <= h.n;
        if(hit) s += '<rect class="flx-col" x="' + D.r1(tx - cw / 2 + 1) + '" y="' + D.r1(ty - 14) + '" width="' + D.r1(cw - 2) + '" height="' + D.r1(rh * 3 + 4) + '" rx="4"/>';
        s += D.text(tx, ty, String(rr.L), { cls: 'flx-td', anchor: 'middle', fs: 11, w: 800 }) + D.text(tx, ty + rh, String(rr.mp), { cls: 'flx-td', anchor: 'middle', fs: 11, w: 800 }) + D.text(tx, ty + 2 * rh, (ph ? '' : '$') + rr.mrp, { cls: 'flx-td is-mrp', anchor: 'middle', fs: 11, w: 900 }); }
      if(!ph) s += D.text(C.x0 + 10, pT + 22, 'Each loaf on a rack is 2 loaves that baker adds', { cls: 'flx-st is-muted', fs: 11.5, w: 700 }, B);
      return s;
    }

    /* ---------------------------------------------------- Monopsony */
    function monoDraw(B){
      var r = mono(st.mono.sw), f = mapP(), g = '', lim = limOf(f), ph = Gm.phone;
      var ticks = ph ? [0, 20, 40] : [0, 10, 20, 30, 40];
      ticks.forEach(function(v){ B.push([f.X(v) - 13, f.Y(0) + 4, f.X(v) + 13, f.Y(0) + 22]); });
      // the wage bill: the wage times the workers hired
      if(r.L > 0.05) g += '<rect class="flx-bill" x="' + D.r1(f.X(0)) + '" y="' + D.r1(f.Y(r.W)) + '" width="' + D.r1(f.X(r.L) - f.X(0)) + '" height="' + D.r1(f.Y(0) - f.Y(r.W)) + '"/>';
      var slF = function(L){ return MO.a + MO.b * L; }, mfcF = function(L){ return MO.a + 2 * MO.b * L; }, mrpF = function(L){ return MO.c - MO.d * L; };
      g += '<path class="flx-sl" d="' + clipLine(f, slF, 0, 40) + '"/><path class="flx-mfc" d="' + clipLine(f, mfcF, 0, 40) + '"/><path class="flx-mrp" d="' + clipLine(f, mrpF, 0, 40) + '"/>';
      if(r.mw){ g += line(f, 0, r.mw, 40, r.mw, 'flx-mw'); }
      // the monopsony's choice (MRP = MFC), the wage read down on SL, the competitive point; with a minimum wage, the hire
      var pts = [];
      if(!r.bind){ g += line(f, r.Lm, 0, r.Lm, r.Mm, 'flx-guide') + '<circle class="flx-dot is-mfc" cx="' + D.r1(f.X(r.Lm)) + '" cy="' + D.r1(f.Y(r.Mm)) + '" r="5"/><path class="flx-down" d="M' + D.r1(f.X(r.Lm)) + ' ' + D.r1(f.Y(r.Mm) + 7) + 'V' + D.r1(f.Y(r.Wm) - 8) + '"/><path class="flx-downh" d="M' + D.r1(f.X(r.Lm)) + ' ' + D.r1(f.Y(r.Wm) - 2) + 'l-5 -9h10z"/>'; pts.push([r.Lm, r.Mm]); }
      g += '<circle class="flx-dot is-hire" cx="' + D.r1(f.X(r.L)) + '" cy="' + D.r1(f.Y(r.W)) + '" r="6"/>'; pts.push([r.L, r.W]);
      g += '<circle class="flx-comp" cx="' + D.r1(f.X(r.Lc)) + '" cy="' + D.r1(f.Y(r.Wc)) + '" r="5"/>'; pts.push([r.Lc, r.Wc]);
      if(r.bind) g += line(f, r.L, 0, r.L, r.W, 'flx-guide');
      pts.forEach(function(p){ B.push([f.X(p[0]) - 8, f.Y(p[1]) - 8, f.X(p[0]) + 8, f.Y(p[1]) + 8]); });
      var xm = [{ v: r.L, t: 'L', sub: r.bind ? 'MW' : 'M', cls: 'is-hire' }]; if(Math.abs(r.L - r.Lc) > 1.5) xm.push({ v: r.Lc, t: 'L', sub: 'C', cls: 'is-muted' });
      var tk = ticks.filter(function(v){ return !xm.some(function(k){ return Math.abs(f.X(k.v) - f.X(v)) < 24; }); });
      g = D.axes(f, { xt: tk, yt: [], yTitle: ph ? 'Wage' : 'Wage (dollars an hour)' }, B) + g;
      g += lab(f, B, 'S', slF, 'flx-l is-sl', lim, [38, 36, 34, 30], 'L');
      g += lab(f, B, 'MFC', mfcF, 'flx-l is-mfc', lim, [24, 22, 20, 18, 16]);
      g += lab(f, B, 'MRP', mrpF, 'flx-l is-mrp', lim, [38, 36, 34, 32, 4]);
      if(r.mw) g += D.place([[f.X(2), f.Y(r.mw) - 8, 'start'], [f.X(2), f.Y(r.mw) + 18, 'start']], ph ? 'Minimum' : 'Minimum wage', { cls: 'flx-l2 is-mw', fs: 12.5, w: 900 }, B, lim);
      g += D.place([[f.X(r.Lc) + 10, f.Y(r.Wc) + 4, 'start'], [f.X(r.Lc) + 10, f.Y(r.Wc) + 18, 'start'], [f.X(r.Lc) - 10, f.Y(r.Wc) + 18, 'end']], ph ? 'competitive' : 'a competitive market', { cls: 'flx-l2 is-muted', fs: 12, w: 800 }, B, lim);
      if(!r.bind) g += D.place([[f.X(r.Lm) + 10, f.Y(r.Mm) - 6, 'start'], [f.X(r.Lm) - 10, f.Y(r.Mm) - 8, 'end']], 'MRP = MFC', { cls: 'flx-l2 is-mfc', fs: 12, w: 900 }, B, lim);
      if(r.L > 0.5) g += D.place([[f.X(r.L / 2), (f.Y(r.W) + f.Y(0)) / 2 + 5, 'middle']], (ph ? 'Bill ' : 'Wage bill ') + d0(r.bill), { cls: 'flx-l2 is-bill', fs: 12.5, w: 900 }, B, lim);
      g += ymarks(f, [{ v: r.W, t: c2(r.W), cls: 'is-hire' }].concat(!r.bind ? [{ v: r.Mm, t: c2(r.Mm), cls: 'is-mfc' }] : []), B) + xmarks(f, xm, B);
      g += title(f, B, ph ? 'Workers' : 'Workers hired (L)');
      return { g: g, s: mill(r, B), r: r };
    }
    function mill(r, B){
      var C = Gm.C, ph = Gm.phone, s = sky(C, 'is-day'), W = C.x1 - C.x0, H = C.y1 - C.y0, gy = C.y1 - (ph ? 18 : 30);
      s += '<rect class="flx-grass" x="' + D.r1(C.x0) + '" y="' + D.r1(gy) + '" width="' + D.r1(W) + '" height="' + D.r1(C.y1 - gy) + '"/>';
      // the mill at the back of its yard; a fence with a gate; inside, those hired (a figure for every 2 workers);
      // outside the gate, those who want work at this wage but are not hired
      var gate = C.x0 + W * 0.64, yardTop = gy - (ph ? 70 : 120), mh = ph ? 70 : Math.min(170, H * 0.34), mw = gate - C.x0 - 30;
      s += '<rect class="flx-millb" x="' + D.r1(C.x0 + 14) + '" y="' + D.r1(yardTop - mh) + '" width="' + D.r1(mw) + '" height="' + D.r1(mh) + '" rx="3"/><path class="flx-roof" d="M' + D.r1(C.x0 + 10) + ' ' + D.r1(yardTop - mh) + 'l' + D.r1(mw / 2 + 4) + ' -' + (ph ? 16 : 26) + 'l' + D.r1(mw / 2 + 4) + ' ' + (ph ? 16 : 26) + 'z"/>';
      s += '<rect class="flx-mwin" x="' + D.r1(C.x0 + 14 + mw * 0.12) + '" y="' + D.r1(yardTop - mh * 0.7) + '" width="' + D.r1(mw * 0.22) + '" height="' + D.r1(mh * 0.3) + '"/><rect class="flx-mwin" x="' + D.r1(C.x0 + 14 + mw * 0.6) + '" y="' + D.r1(yardTop - mh * 0.7) + '" width="' + D.r1(mw * 0.22) + '" height="' + D.r1(mh * 0.3) + '"/>';
      var fy = gy - (ph ? 18 : 26);
      s += '<path class="flx-fence" d="M' + D.r1(C.x0 + 6) + ' ' + D.r1(fy) + 'H' + D.r1(gate - 18) + 'M' + D.r1(gate + 18) + ' ' + D.r1(fy) + 'H' + D.r1(C.x1 - 6) + 'M' + D.r1(gate - 18) + ' ' + D.r1(gy) + 'V' + D.r1(fy - 14) + 'M' + D.r1(gate + 18) + ' ' + D.r1(gy) + 'V' + D.r1(fy - 14) + '"/>';
      var hired = Math.round(r.L / 2), seekers = Math.round(r.seek / 2) - hired, pp = ph ? 17 : 30, sp = pp * 0.62, perRow = Math.max(1, Math.floor((gate - 26 - C.x0 - 20) / sp));
      for(var i = 0; i < hired; i++){ var col = i % perRow, row = Math.floor(i / perRow); s += person(C.x0 + 18 + col * sp, fy - 4 - row * (pp + 4), pp, 'is-on'); }
      var per2 = Math.max(1, Math.floor((C.x1 - gate - 30) / sp));
      for(var j = 0; j < seekers; j++){ var c2_ = j % per2, r2 = Math.floor(j / per2); s += person(gate + 28 + c2_ * sp, gy - 2 - r2 * (pp + 4), pp, 'is-wait'); }
      var fs = ph ? 11 : 12.5, top = C.y0 + 17;
      s += D.text(C.x0 + 10, top, ph ? 'Mill town: one employer' : 'Pine Ridge: the mill is the only employer', { cls: 'flx-st', fs: fs, w: 900 }, B);
      s += D.text(C.x0 + 10, top + 22, n1(r.L) + (ph ? ' hired at ' : ' workers hired at ') + c2(r.W) + (ph ? '' : ' an hour'), { cls: 'flx-st is-hire', fs: fs, w: 900 }, B);
      s += D.text(C.x1 - 10, top + 22, r.unemp > 0.05 ? n1(r.unemp) + (ph ? ' want work' : ' want work, not hired') : (ph ? 'no one waiting' : 'no one left waiting'), { cls: 'flx-st ' + (r.unemp > 0.05 ? 'is-wait' : 'is-muted'), anchor: 'end', fs: fs, w: 800 }, B);
      s += D.text(gate, fy - (ph ? 22 : 30), 'Gate', { cls: 'flx-st is-muted', anchor: 'middle', fs: 11, w: 800 }, B);
      if(!ph) s += D.text(C.x0 + 10, C.y1 - 9, 'Each figure is 2 workers', { cls: 'flx-st is-mutedG', fs: 11.5, w: 700 }, B);
      return s;
    }
    /* ---------------------------------------------------- Least cost */
    function leastDraw(B){
      var Lr = Math.round(st.least.sl / 2) * 2, x = mix(Lr), f = mapP(), g = '', lim = limOf(f), ph = Gm.phone;
      [0, 2, 4, 6, 8].forEach(function(v){ B.push([f.X(v) - 13, f.Y(0) + 4, f.X(v) + 13, f.Y(0) + 22]); });
      g += D.axes(f, { xt: [0, 2, 4, 6, 8], yt: [0, 50, 100, 150, 200], yTitle: ph ? 'Cars an hour' : 'Cars washed an hour' }, B);
      g += D.place([[f.r.x + f.r.w, f.r.y + 4, 'end']], ph ? 'Output for $200' : 'What $200 an hour washes, mix by mix', { cls: 'flx-ptitle', fs: 13 }, B, lim);
      MIXES.forEach(function(mx){ var bw = Math.min(46, (f.X(2) - f.X(0)) * 0.6), cur = mx.L === Lr; g += '<rect class="flx-qbar' + (cur ? ' is-cur' : '') + (mx === BEST ? ' is-best' : '') + '" x="' + D.r1(f.X(mx.L) - bw / 2) + '" y="' + D.r1(f.Y(mx.q)) + '" width="' + D.r1(bw) + '" height="' + D.r1(f.Y(0) - f.Y(mx.q)) + '" rx="2"/>';
        g += D.place([[f.X(mx.L), f.Y(mx.q) - 8, 'middle'], [f.X(mx.L), f.Y(mx.q) - 24, 'middle']], String(mx.q), { cls: 'flx-l2' + (cur ? ' is-cur' : ''), fs: 12.5, w: 900 }, B, lim);
        g += D.text(f.X(mx.L), f.Y(0) + 39, (ph ? 'K = ' + mx.K : mx.K + (mx.K === 1 ? ' machine' : ' machines')), { cls: 'flx-num is-k', anchor: 'middle', fs: 11, w: 800 }, B); });
      g += D.place([[f.r.x + f.r.w + 4, f.Y(0) + 64, 'end']], ph ? 'Workers L (machines K)' : 'Workers (machines under them)', { cls: 'dw-title', fs: 13 }, B);
      return { g: g, s: carwash(x, B), x: x };
    }
    function carwash(x, B){
      var C = Gm.C, ph = Gm.phone, s = sky(C, 'is-day'), W = C.x1 - C.x0, H = C.y1 - C.y0, fs = ph ? 11 : 12.5, top = C.y0 + 17;
      s += D.text(C.x0 + 10, top, ph ? 'Sparkle Car Wash: $200 an hour' : 'Sparkle Car Wash: $200 an hour to spend', { cls: 'flx-st', fs: fs, w: 900 }, B);
      s += D.text(C.x0 + 10, top + 22, ph ? 'Worker $20, machine $40' : 'A worker costs $20 an hour, a machine $40', { cls: 'flx-st is-muted', fs: 11.5, w: 800 }, B);
      // the balance: output per dollar of the last worker (left pan) against the last machine (right pan); it tips
      // toward the heavier, level when they are equal
      var bx = C.x0 + W / 2, by = C.y0 + (ph ? 80 : 150), arm = Math.min(W * 0.36, ph ? 120 : 180), lw = x.lw || 0, kr = x.kr || 0, tilt = clamp((lw - kr) * 0.55, -0.42, 0.42);
      var lxp = bx - arm * Math.cos(tilt), lyp = by + arm * Math.sin(tilt), rxp = bx + arm * Math.cos(tilt), ryp = by - arm * Math.sin(tilt);
      s += '<path class="flx-stand" d="M' + D.r1(bx) + ' ' + D.r1(by) + 'V' + D.r1(by + (ph ? 52 : 96)) + 'M' + D.r1(bx - 26) + ' ' + D.r1(by + (ph ? 52 : 96)) + 'h52"/><path class="flx-beam" d="M' + D.r1(lxp) + ' ' + D.r1(lyp) + 'L' + D.r1(rxp) + ' ' + D.r1(ryp) + '"/><circle class="flx-pivot" cx="' + D.r1(bx) + '" cy="' + D.r1(by) + '" r="5"/>';
      var sz = ph ? 1 : 1.5; function pan(px, py, cls){ return '<path class="flx-string" d="M' + D.r1(px) + ' ' + D.r1(py) + 'l' + D.r1(-16 * sz) + ' ' + D.r1(26 * sz) + 'M' + D.r1(px) + ' ' + D.r1(py) + 'l' + D.r1(16 * sz) + ' ' + D.r1(26 * sz) + '"/><path class="flx-pan ' + cls + '" d="M' + D.r1(px - 24 * sz) + ' ' + D.r1(py + 26 * sz) + 'q' + D.r1(24 * sz) + ' ' + D.r1(14 * sz) + ' ' + D.r1(48 * sz) + ' 0z"/>'; }
      s += pan(lxp, lyp, 'is-l') + pan(rxp, ryp, 'is-k');
      s += D.text(lxp, lyp + (ph ? 52 : 70), (ph ? 'Worker ' : 'Last worker ') + (x.L ? x.lw.toFixed(2) : '—'), { cls: 'flx-st is-l', anchor: 'middle', fs: 11.5, w: 900 }, B);
      s += D.text(rxp, ryp + (ph ? 52 : 70), (ph ? 'Machine ' : 'Last machine ') + (x.K ? x.kr.toFixed(2) : '—'), { cls: 'flx-st is-k', anchor: 'middle', fs: 11.5, w: 900 }, B);
      s += D.text(bx, by + (ph ? 70 : 118), ph ? 'cars per dollar' : 'cars per dollar (MP ÷ price)', { cls: 'flx-st is-muted', anchor: 'middle', fs: 11, w: 800 }, B);
      // the wash: a bay for each worker and each machine; under it the budget (the knob's track); at the bottom the
      // cars washed in an hour (a car for every 20)
      var n = x.L + x.K, bw = (W - 20) / 13, pp = ph ? 18 : 30, bayTop = C.y1 - (ph ? 132 : 196), bayY = bayTop + pp + 12;
      s += '<rect class="flx-bay" x="' + D.r1(C.x0 + 8) + '" y="' + D.r1(bayTop) + '" width="' + D.r1(W - 16) + '" height="' + D.r1(pp + 20) + '" rx="6"/>';
      for(var i = 0; i < x.L; i++) s += person(C.x0 + 14 + bw * (i + 0.5), bayY, pp, 'is-l');
      for(var j = 0; j < x.K; j++){ var mx = C.x0 + 14 + bw * (x.L + j + 0.5) + 4; s += '<g class="flx-mach"><rect x="' + D.r1(mx - bw * 0.36) + '" y="' + D.r1(bayY - pp) + '" width="' + D.r1(bw * 0.72) + '" height="' + D.r1(pp) + '" rx="3"/><circle cx="' + D.r1(mx) + '" cy="' + D.r1(bayY - pp * 0.5) + '" r="' + D.r1(pp * 0.3) + '"/></g>'; }
      // the track between its two end words: machines on the left, workers on the right
      var ty = bayTop + pp + 20 + (ph ? 30 : 38), inset = ph ? 84 : 116; Gm.track = [C.x0 + inset, ty, C.x1 - inset, ty];
      s += D.text(C.x0 + 10, ty + 4, ph ? '← machines' : '← more machines', { cls: 'flx-st is-k', fs: 11, w: 900 }, B) + D.text(C.x1 - 10, ty + 4, ph ? 'workers →' : 'more workers →', { cls: 'flx-st is-l', anchor: 'end', fs: 11, w: 900 }, B);
      var cars = Math.round(x.q / 20), cy = C.y1 - 10, cwid = Math.min((W - 20) / 10, ph ? 32 : 44);
      for(var k = 0; k < cars; k++){ var cx = C.x0 + 12 + k * cwid; s += '<g class="flx-car"><rect x="' + D.r1(cx) + '" y="' + D.r1(cy - cwid * 0.3) + '" width="' + D.r1(cwid - 4) + '" height="' + D.r1(cwid * 0.3) + '" rx="4"/><path d="M' + D.r1(cx + cwid * 0.18) + ' ' + D.r1(cy - cwid * 0.3) + 'l' + D.r1(cwid * 0.12) + ' ' + D.r1(-cwid * 0.18) + 'h' + D.r1(cwid * 0.3) + 'l' + D.r1(cwid * 0.12) + ' ' + D.r1(cwid * 0.18) + 'z"/></g>'; }
      s += D.text(C.x0 + 10, cy - cwid * 0.5 - 8, x.q + (ph ? ' cars an hour' : ' cars an hour (a car for every 20)'), { cls: 'flx-st is-q', fs: 11.5, w: 900 }, B);
      return s;
    }

    /* ---------------------------------------------------- paint */
    var lastS = null, lastG = null, lastR = null;
    function paint(){
      if(!Gm) return;
      var t = st.tab, B = [], rest = settled(), out;
      kS.hide(t !== 'hire'); kP.hide(t !== 'hire'); kM.hide(t !== 'mono'); kL.hide(t !== 'least');
      var cq = sceneBox.querySelector('.tk2-cue'); if(cq && CUES[t].active()){ var qa = cq.getBoundingClientRect(), qb = sceneBox.getBoundingClientRect(); if(qa.width) B.push([qa.left - qb.left - 2, qa.top - qb.top - 2, qa.right - qb.left + 2, qa.bottom - qb.top + 2]); }
      [kS, kP, kM].forEach(function(k){ if(k.el.hidden || !k.knob) return; var b = sceneBox.getBoundingClientRect(); [k.knob].concat([].slice.call(k.el.querySelectorAll('.tk2-tag'))).forEach(function(e){ var a = e.getBoundingClientRect(); if(a.width) B.push([a.left - b.left - 3, a.top - b.top - 3, a.right - b.left + 3, a.bottom - b.top + 3]); }); });
      if(t === 'hire'){ out = hireDraw(B); causeHire(out, rest); lastR = out; }
      else if(t === 'mono'){ out = monoDraw(B); causeMono(out.r, rest); lastR = out; }
      else { out = leastDraw(B); causeLeast(out.x, rest); lastR = out; }
      if(out.s !== lastS){ lastS = out.s; gS.innerHTML = out.s; } if(out.g !== lastG){ lastG = out.g; gG.innerHTML = out.g; }
      svg.setAttribute('aria-label', live.textContent || 'Factor markets');
      placeCtl();
      Object.keys(CUES).forEach(function(k){ if(CUES[k].active()) CUES[k].place(); });
    }
    function causeHire(o, rest){
      if(!rest && !st.drag){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      var h = o.h, ph = Gm.phone, n = h.n, P = [{ t: 'Wage ' + d0(o.mk.W), role: 'w' }];
      if(n) P.push({ t: (ph ? 'Baker ' : 'baker ') + n + ': MRP ' + d0(h.rows[n - 1].mrp) + ' ≥ wage', role: 'mrp' });
      if(n < 8) P.push({ t: (ph ? '' : 'baker ') + (n + 1) + ': ' + d0(h.rows[n].mrp) + ' < wage', role: 'muted' });
      P.push({ t: 'hire ' + n, role: 'hire' });
      cause.set(P); live.textContent = 'At a wage of ' + d0(o.mk.W) + ' and a loaf at ' + c2(h.P) + ', the bakery hires ' + n + ' bakers: ' + (n ? 'baker ' + n + ' adds ' + d0(h.rows[n - 1].mrp) : 'no baker adds the wage') + (n < 8 ? ', baker ' + (n + 1) + ' would add only ' + d0(h.rows[n].mrp) : '') + '.';
    }
    function causeMono(r, rest){
      if(!rest && !st.drag){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      var ph = Gm.phone, P = [];
      if(!r.bind) P.push({ t: (ph ? 'MRP = MFC: ' : 'MRP = MFC at ') + n1(r.L) + (ph ? '' : ' workers'), role: 'mfc' }, { t: (ph ? 'wage on S: ' : 'wage from supply ') + c2(r.W), role: 'hire' }, { t: (ph ? 'vs ' : 'competitive: ') + n1(r.Lc) + ' at ' + c2(r.Wc), role: 'muted' });
      else P.push({ t: 'Minimum ' + c2(r.mw), role: 'mw' }, { t: (ph ? 'hire ' : 'hires ') + n1(r.L) + (r.supplyLimited ? (ph ? ' (all willing)' : ', all who will work') : (ph ? ' (MRP = W)' : ', where MRP = the wage')), role: 'hire' }, r.unemp > 0.05 ? { t: n1(r.unemp) + (ph ? ' jobless' : ' want work, not hired'), role: 'wait' } : { t: (r.L > r.Lm + 0.05 ? 'more jobs than ' : 'as many as ') + n1(r.Lm), role: 'mfc' });
      cause.set(P); live.textContent = cause.text();
    }
    function causeLeast(x, rest){
      if(!rest && !st.drag){ cause.set([{ t: 'Moving…', role: 'muted' }]); return; }
      var ph = Gm.phone, P = [{ t: x.L + ' workers, ' + x.K + ' machines', role: 'q' }];
      if(x.L && x.K && Math.abs(x.lw - x.kr) < 1e-9) P.push({ t: x.lw.toFixed(2) + ' = ' + x.kr.toFixed(2) + (ph ? '' : ' cars a dollar'), role: 'eq' }, { t: (ph ? 'most: ' : 'the most cars: ') + x.q, role: 'eq' });
      else { var lab = x.lw != null ? x.lw.toFixed(2) : 'next ' + x.nw.toFixed(2), kab = x.kr != null ? x.kr.toFixed(2) : 'next ' + x.nk.toFixed(2), more = (x.lw != null ? x.lw : x.nw) > (x.kr != null ? x.kr : x.nk);
        P.push({ t: (ph ? '' : 'worker ') + lab + (more ? ' > ' : ' < ') + (ph ? '' : 'machine ') + kab + (ph ? ' a dollar' : ''), role: more ? 'l' : 'k' }, { t: (ph ? 'more ' : 'shift to ') + (more ? 'workers' : 'machines'), role: 'muted' }); if(!ph) P.push({ t: x.q + ' cars an hour', role: 'q' }); }
      cause.set(P); live.textContent = cause.text();
    }
    function placeCtl(){
      var g = Gm;
      resetB.style.left = (g.phone ? g.W - 146 : g.P.x + g.P.w - 120) + 'px'; resetB.style.top = (g.phone ? g.C.y1 + 8 : 6) + 'px';
      if(st.tab === 'hire'){ kS.place(); kP.place(); } else if(st.tab === 'mono') kM.place(); else if(g.track){ kL.place(g.track); kL.value(st.least.l); }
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
      var t = st.tab, C = Gm.C, sc = { x: C.x0, y: C.y0, w: C.x1 - C.x0, h: C.y1 - C.y0 }, steps = t === 'hire' ? [
        { id: 's', text: 'Drag the supply of bakers in town. Fewer bakers: a higher wage, which the bakery must pay (it is a wage taker).', target: function(){ return knobEl(kS); } },
        { id: 'b', text: 'The bakery hires while the next baker’s MRP (MP × the price of a loaf) is at least the wage. Watch the stations fill or empty.', target: function(){ return boxOf(sc); } },
        { id: 'p', text: 'Raise the price of a loaf: every MRP rises, so the bakery hires more at the same wage. Labor demand comes from bread.', target: function(){ return knobEl(kP); } }]
        : t === 'mono' ? [{ id: 'g', text: 'The mill is the only employer: to hire one more it must raise the wage for all, so MFC lies above supply.', target: function(){ return boxOf(Gm.P); } },
          { id: 'g2', text: 'It hires where MRP = MFC, then pays only the wage on the supply curve: fewer workers and a lower wage than a competitive market.', target: function(){ return boxOf(Gm.P); } },
          { id: 'm', text: 'Drag up a minimum wage: up to the competitive wage, the mill hires more. Past it, hiring falls and job seekers wait.', target: function(){ return knobEl(kM); } }]
        : [{ id: 'l', text: 'Drag to trade machines for workers; the budget stays $200 an hour.', target: function(){ return knobEl(kL); } },
           { id: 'b', text: 'The balance weighs the cars per dollar from the last worker and the last machine. Move toward the heavier side.', target: function(){ return boxOf(sc); } },
           { id: 'g', text: 'When the two are equal (MP/P the same for each input) the car wash gets the most cars for its money.', target: function(){ return boxOf(Gm.P); } }];
      tour = K.tour({ key: 'apmicro-flx-' + t, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var rows = hire(4, 70).rows;
      ref.innerHTML = '<p class="flx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Hiring: MRP = MRC</h3><p>A baker’s marginal product (MP) is the loaves that baker adds; the marginal revenue product is what those loaves sell for: MRP = MP × MR, and for a bakery that sells at the market price MR is the price, so MRP = MP × P (never MR × P). The marginal resource cost (MRC) of a baker is what one more costs. In a competitive labor market the bakery takes the wage the market sets, so MRC is the wage, the same for every baker. It hires while the next baker’s MRP is at least the wage; from a table, the last baker whose MRP is at least the wage.</p>' +
        '<h3 class="ls-h">Derived demand</h3><p>The bakery’s demand for bakers is its MRP curve. A higher price of bread raises every MRP, so the bakery hires more at the same wage: product demand up, product price up, MRP up, labor demand right, more bakers hired.</p>' +
        '<table class="mic-data flx-rt"><caption>The bakery at a loaf price of $4 (the start)</caption><thead><tr><th scope="col">Baker</th><th scope="col">MP (loaves a day)</th><th scope="col">MRP = MP × $4</th></tr></thead><tbody>' + rows.map(function(r){ return '<tr><th scope="row">' + r.L + '</th><td>' + r.mp + '</td><td>$' + r.mrp + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<h3 class="ls-h">Monopsony</h3><p>A monopsony is the only employer. To hire one more worker it must raise the wage for everyone, so its marginal factor cost (MFC) is above the supply curve. It hires where MRP = MFC, then pays the wage read from the labor supply curve at that number (never from MRP or MFC). Compared with a competitive market it hires fewer workers at a lower wage. A minimum wage between the monopsony wage and the competitive wage raises both the wage and the number hired; above the competitive wage, hiring falls and some who want work are not hired.</p>' +
        '<h3 class="ls-h">The least-cost rule</h3><p>To make its output at the least cost, a firm spends so that the last dollar on each input adds the same output: MP of labor ÷ wage = MP of capital ÷ rental rate. If a dollar of labor adds more, it shifts spending toward labor (whose marginal product then falls) until the two are equal. For a fixed budget, that mix also makes the most.</p>' +
        '<h3 class="ls-h">The numbers</h3><p>Teaching values for invented firms. The bakers’ market (in tens of bakers): demand W = 150 − N, supply W = s + N, dragged between wages of $30 and $130 a day. The bakery’s eight bakers add 30, 26, 22, 18, 14, 10, 6 and 2 loaves a day; a loaf sells for $2 to $6. The mill: supply W = 6 + 0.5L, MFC = 6 + L, MRP = 30 − 0.5L, so it hires 16 at $14 an hour (MRP = MFC = $22); a competitive market would hire 24 at $18. The car wash: workers add 20, 18, 16, 14, 12, 10, 8 and 6 cars an hour at $20 each; machines add 56, 44, 28, 20 and 12 at $40 each; with $200 an hour, 4 workers and 3 machines wash the most cars (196), where 14 ÷ 20 = 28 ÷ 40 = 0.70.</p>';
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
    window.__flx = { G: function(){ return Gm; }, S: function(){ return st; }, R: function(){ return lastR; }, busy: function(){ return !!raf; },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.s != null){ st.hire.s = st.hire.ss = o.s; kS.value(o.s); } if(o.p != null){ st.hire.p = st.hire.sp = o.p; kP.value(o.p); }
        if(o.w != null){ st.mono.w = st.mono.sw = o.w; kM.value(o.w); } if(o.l != null){ st.least.l = st.least.sl = o.l; kL.value(o.l); }
        paint(); },
      model: { market: market, hire: hire, mono: mono, mix: mix, MIXES: MIXES, MP: MP } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }


  /* ------------------------------------------------------ test yourself */
  var TITLES = { hire: 'How many to hire', derived: 'Derived demand', monopsony: 'Monopsony', leastcost: 'The least-cost rule' };
  function quiz(host, data){
    T.drill(host, data, { slug: 'factor-lab', noun: 'drill',
      generate: function(r, ctx, type){ return FL.generate(r, ctx, type); },
      types: [{ value: 'hire', label: 'MRP and how many to hire' }, { value: 'derived', label: 'Derived demand' }, { value: 'monopsony', label: 'Monopsony' }, { value: 'leastcost', label: 'The least-cost rule' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return TITLES[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        if(p.type === 'leastcost'){
          var g = p.given, card = function(k, name, mp, pr, unit){ return '<div class="fl-lc-c" data-k="' + k + '"><b>' + name + '</b><span>adds ' + mp + ' ' + esc(unit) + '</span><span>costs ' + money(pr) + ' an hour</span><span class="fl-pd">? per dollar</span></div>'; };
          var ctx = data.contexts.filter(function(c){ return c.id === p.ctx; })[0] || { unit: '' };
          el.innerHTML = '<figure class="cd-fig fl-lc"><figcaption>The last worker and the last machine</figcaption><div class="fl-lc-row">' + card('labor', 'Worker', g.mpl, g.w, ctx.unit) + card('capital', 'Machine', g.mpk, g.r, ctx.unit) + '</div></figure>';
          api.lc = el; return;
        }
        if(!p.table && !p.steps.some(function(s){ return s.kind === 'graph'; })) return;
        el.innerHTML = '<figure class="cd-fig fl-qfig">' + (p.table ? '<div class="fl-qtbl">' + T.wrapTables(p.table) + '</div>' : '') + '<div class="fl-qg"></div></figure>';
        api.g = el.querySelector('.fl-qg');
      },
      onStep: function(s, right, api){
        if(!api.lc || (s.key !== 'labor' && s.key !== 'capital')) return;
        var c = api.lc.querySelector('[data-k="' + s.key + '"]'); c.classList.add('is-done');
        c.querySelector('.fl-pd').textContent = M.fmt(s.cell.answer, 3) + ' per dollar';
        if(s.key === 'capital'){ var a = api.problem.given.mpl / api.problem.given.w, b = api.problem.given.mpk / api.problem.given.r; if(Math.abs(a - b) > 1e-9) api.lc.querySelector('[data-k="' + (a > b ? 'labor' : 'capital') + '"]').classList.add('is-best'); }
      },
      graphHost: function(s, api){ var t = api.g && api.g.parentNode.querySelector('.fl-qtbl'); if(t) t.classList.add('is-small'); return api.g; }
    });
  }
})();
