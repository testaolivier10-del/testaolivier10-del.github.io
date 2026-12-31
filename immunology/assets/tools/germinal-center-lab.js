/* Germinal Center Lab (immunology/tools/germinal-center-lab.html): docs/tools-v2-germinal-center-lab-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: random change plus a contest for scarce antigen raises affinity. Neither
   half does it alone.

   The picture: one germinal center cut open inside a follicle (canvas, LevlFx.canvas, because the cells really
   move: they divide in the dark zone, pull antigen off the dendritic arms in the light zone, are helped or are
   swallowed) beside the affinity of the living cells, round by round, on log paper (SVG). Everything written is
   read from the model as it is drawn, halfway through a change as well. Model: ImmMath.germinalCenterLab.
   Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.ImmTools, M = window.ImmMath, K = window.LevlKit2, X = M && M.germinalCenterLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  var SLUG = 'germinal-center-lab', P = X.P, CEIL = P.CEIL;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function frac(x){ return x - Math.floor(x); }
  function rnd(i, s){ return frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453); }
  function d0(t){ return String(Math.round(t)); }
  function hex(a, b, t){ var o = '#', i; for(i = 1; i < 7; i += 2) o += ('0' + Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(t, 0, 1))).toString(16)).slice(-2); return o; }
  /* pale = a weak grip, deep teal = a tight one: the one colour this tool uses for affinity, everywhere */
  function col(g){
    var t = clamp((g == null ? 0 : g) / CEIL, 0, 1);
    return t < 0.5 ? hex('#DCE7EC', '#4FB3A6', t * 2) : hex('#4FB3A6', '#07484F', (t - 0.5) * 2);
  }
  function edge(g){
    var t = clamp((g == null ? 0 : g) / CEIL, 0, 1);
    return t < 0.5 ? hex('#9FB4C0', '#2A8E85', t * 2) : hex('#2A8E85', '#032B30', (t - 0.5) * 2);
  }
  var AG = '#7C3AED', TFH = '#D97706', MAC = '#7A5E46';
  var UMIN = -1.5, UMAX = 4, UN = 110;                  // the knob's steps: 110 of them, so 1, 10, 100 and 1000 nM are exact                                  // the antigen knob, as log10 nM
  function aOf(u){ return Math.pow(10, UMIN + (UMAX - UMIN) * clamp(u, 0, UN) / UN); }
  function uOf(a){ return clamp(Math.round((Math.log10(a) - UMIN) / (UMAX - UMIN) * UN), 0, UN); }
  function aWord(a){ return a < 0.3 ? 'almost none' : a < 3 ? 'scarce' : a < 30 ? 'getting scarce' : a < 3000 ? 'plentiful' : 'flooded'; }

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var R = X.ROUNDS;
    var EX = { u: uOf(1), aid: 1, help: 1, fade: 0, seed: 7, r: 0 }, st = EX, S = { mode: 'explore', q: null }, PRESET = 'scarce';
    function optOf(o){ o = o || st; return { a: aOf(o.u), aid: o.aid, help: o.help, fade: o.fade, seed: o.seed, rounds: R }; }

    /* ---- the stage */
    var stage = el('div', 'gc-stage');
    var head = K.head({ purpose: 'Where a better antibody comes from', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'gc-scene', '<svg class="gc-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="gc-bg"></g><g class="gc-ax"></g><g class="gc-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.gc-bg'), gAx = svg.querySelector('.gc-ax'), gCv = svg.querySelector('.gc-cv');
    var field = el('div', 'gc-field'), read = el('div', 'gc-read'), key = el('div', 'gc-key');
    [field, read, key].forEach(function(x){ x.setAttribute('aria-hidden', 'true'); scene.appendChild(x); });
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var ctl = el('div', 'gc-ctl'), cause = K.cause({ label: 'What happened' }), live = el('p', 'tk2-sr');
    live.setAttribute('aria-live', 'polite');
    [head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 200); }

    /* ---- the settings: five cases, and a fresh centre */
    var PRE = [
      { id: 'scarce', t: 'Antigen running out', short: 'Scarce', set: { u: uOf(1), aid: 1, help: 1, fade: 0 } },
      { id: 'plenty', t: 'Antigen flooded', short: 'Flooded', set: { u: uOf(10000), aid: 1, help: 1, fade: 0 } },
      { id: 'fade', t: 'Antigen fades round by round', short: 'Fading', set: { u: uOf(1000), aid: 1, help: 1, fade: 1 } },
      { id: 'noaid', t: 'No AID', short: 'No AID', set: { u: uOf(1), aid: 0, help: 1, fade: 0 } },
      { id: 'nohelp', t: 'No T cell help', short: 'No help', set: { u: uOf(1), aid: 1, help: 0.05, fade: 0 } }
    ];
    var pre = el('div', 'gc-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Five centres to try');
    PRE.forEach(function(p){
      var b = el('button', 'gc-p', '<span class="gc-long">' + p.t + '</span><span class="gc-short">' + p.short + '</span>');
      b.type = 'button'; b.setAttribute('data-id', p.id); b.setAttribute('aria-label', p.t);
      b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b);
    });
    var again = el('button', 'gc-again', 'Another centre'); again.type = 'button';
    again.setAttribute('aria-label', 'Run another germinal center with the same setting');
    again.addEventListener('click', function(){
      st.seed = 1 + (st.seed * 7 + 13) % 9973; play.stop(); st.r = 0; rf = 0; fresh();
      say('Another germinal center, with the same setting. ' + cause.text());
    });
    ctl.appendChild(pre); ctl.appendChild(again);
    function paintCtl(){
      [].forEach.call(pre.children, function(b){
        var on = b.getAttribute('data-id') === PRESET;
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      pre.hidden = again.hidden = !!S.q;
    }
    function preset(id){
      var p = PRE.filter(function(x){ return x.id === id; })[0];
      if(!p) return;
      PRESET = id; cue.hide(true); play.stop();
      for(var k in p.set) st[k] = p.set[k];
      kA.value(st.u); st.r = 0; rf = 0; fresh(); tour.did('preset');
      say(p.t + '. ' + cause.text());
      if(!K.reduced() && scene.animate) scene.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }

    /* ================================================================ the model as drawn */
    var D = null, cur = null;
    function build(){ D = X.run(optOf()); if(st.r > R){ st.r = R; rf = R; } cur = X.at(D, st.r); }
    function fresh(){ build(); paintCtl(); layout(true); render(); refLater(); }

    /* ================================================================ layout */
    var G = null;
    function qKind(){ return S.q ? S.q.p.type + (S.q.p.ask ? ':' + S.q.p.ask : '') : ''; }
    function plainQ(){ return !!S.q; }
    function geo(W, H){
      var g = { W: W, H: H, wide: W >= 760 || (H < 330 && W >= 640), plain: plainQ() };
      if(g.plain){
        g.box = [6, 6, W - 12, H - 12];
        g.P = [8, 10, W - 16, H - 20];
        g.x0 = g.P[0] + 40; g.x1 = g.P[0] + g.P[2] - 20; g.y0 = g.P[1] + 26; g.y1 = g.P[1] + g.P[3] - 26;
        g.read = [-999, -999]; g.key = [-999, -999];
        return g;
      }
      if(g.wide){
        g.LW = clamp(W * 0.48, 300, 560);
        g.box = [0, 0, g.LW, H];
        g.P = [g.LW + 4, 14, W - g.LW - 20, H - 28];
      } else {
        g.TH = clamp(Math.round(H * 0.60), 200, 360);
        g.box = [0, 0, W, g.TH];
        g.P = [6, g.TH + 2, W - 12, H - g.TH - 8];
      }
      // the germinal center, with room under it for the antigen track
      var bx = g.box[0], by = g.box[1], bw = g.box[2], bh = g.box[3], foot = g.wide ? 84 : 78;
      g.gx = bx + bw * 0.5; g.gy = by + (bh - foot) * 0.54 + 10;
      g.gry = (bh - foot) * 0.42; g.grx = Math.min(bw * 0.46, g.gry * 1.9);
      g.track = [bx + 26, by + bh - foot + 30, bx + bw - 26, by + bh - foot + 30];
      g.ml = g.wide ? 58 : 56;
      g.x0 = g.P[0] + g.ml; g.x1 = g.P[0] + g.P[2] - (g.wide ? 22 : 14); g.y0 = g.P[1] + (g.wide ? 40 : 34); g.y1 = g.P[1] + g.P[3] - (g.wide ? 42 : 36);
      g.read = [g.P[0] + g.ml + 6, g.P[1] + (g.wide ? 34 : 30)];
      g.key = [bx + 8, by + 6];
      return g;
    }
    function xo(r){ return G.x0 + clamp(r, 0, R) / R * (G.x1 - G.x0); }
    function rOf(x){ return clamp((x - G.x0) / (G.x1 - G.x0), 0, 1) * R; }
    function yo(g){ return G.y1 - (G.y1 - G.y0) * clamp((g + 0.4) / (3.0 + 0.4), 0, 1); }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 640){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = W >= 760 ? 470 : 240 + (W > 520 ? 320 : 272);
      if(vh < 640) want = Math.max(236, Math.min(want, vh - 156));      // a phone on its side: all of it on the screen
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
      field.hidden = key.hidden = G.plain; read.hidden = G.plain || !G.wide;
      scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-tiny', W < 360);
      scene.classList.toggle('is-short', H < 300);
      field.style.cssText = 'left:' + f1(G.box[0]) + 'px;top:' + f1(G.box[1]) + 'px;width:' + f1(G.box[2]) + 'px;height:' + f1(G.box[3] - (G.wide ? 84 : 78)) + 'px';
      read.style.left = f1(G.read[0]) + 'px'; read.style.top = f1(G.read[1]) + 'px';
      key.style.left = f1(G.key[0]) + 'px'; key.style.top = f1(G.key[1]) + 'px';
      if(G.track) kA.place(G.track, 'down');
      kA.hide(!!S.q);
      hR.hide(!!S.q);
      drawBg(); drawAx(); render();
      if(FC) FC.kick();
      if(cue.active()) cue.place();
    }

    /* ---- the follicle and the paper behind everything */
    function defs(){
      return '<defs><radialGradient id="gcFoll" cx="42%" cy="34%" r="76%"><stop offset="0" class="gc-f0"/><stop offset="1" class="gc-f1"/></radialGradient>' +
        '<linearGradient id="gcZone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="gc-z0"/><stop offset=".52" class="gc-z0"/><stop offset=".62" class="gc-z1"/><stop offset="1" class="gc-z1"/></linearGradient></defs>';
    }
    function tx(x, y, t, cls, a){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>'; }
    function drawBg(){
      var o = defs(), W = G.W, H = G.H;
      o += '<rect width="' + W + '" height="' + H + '" class="gc-wall"/>';
      if(!G.plain){
        // the lymph node tissue behind the follicle, then the follicle, then the germinal center cut open in it
        var bx = G.box[0], by = G.box[1], bw = G.box[2], bh = G.box[3];
        o += '<rect x="' + f1(bx) + '" y="' + f1(by) + '" width="' + f1(bw) + '" height="' + f1(bh) + '" class="gc-node"/>';
        var fx = Math.min(bw * 0.49, G.grx * 1.4), fy = Math.min((bh - (G.wide ? 84 : 78)) * 0.49, G.gry * 1.34);
        o += '<ellipse cx="' + f1(G.gx) + '" cy="' + f1(G.gy) + '" rx="' + f1(fx) + '" ry="' + f1(fy) + '" fill="url(#gcFoll)"/>';
        // the ring of resting B cells pushed aside round the centre
        var i, n = 56;
        for(i = 0; i < n; i++){
          var a = i / n * 6.283, rr = 1 + rnd(i, 7) * 0.12;
          o += '<circle cx="' + f1(G.gx + Math.cos(a) * fx * rr * 0.93) + '" cy="' + f1(G.gy + Math.sin(a) * fy * rr * 0.93) + '" r="' + f1(2.6 + rnd(i, 9) * 1.3) + '" class="gc-rest"/>';
        }
        o += '<ellipse cx="' + f1(G.gx) + '" cy="' + f1(G.gy) + '" rx="' + f1(G.grx) + '" ry="' + f1(G.gry) + '" fill="url(#gcZone)"/>' +
          '<ellipse cx="' + f1(G.gx) + '" cy="' + f1(G.gy) + '" rx="' + f1(G.grx) + '" ry="' + f1(G.gry) + '" class="gc-rim"/>' +
          '<path class="gc-split" d="M' + f1(G.gx + G.grx * 0.04) + ' ' + f1(G.gy - G.gry * 0.92) + 'q' + f1(-G.grx * 0.1) + ' ' + f1(G.gry) + ' 0 ' + f1(G.gry * 1.84) + '"/>';

      }
      var Pb = G.P;
      o += '<rect x="' + f1(Pb[0] + 3) + '" y="' + f1(Pb[1] + 5) + '" width="' + f1(Pb[2]) + '" height="' + f1(Pb[3]) + '" rx="10" fill="#0B1B33" opacity=".16"/>' +
        '<rect x="' + f1(Pb[0]) + '" y="' + f1(Pb[1]) + '" width="' + f1(Pb[2]) + '" height="' + f1(Pb[3]) + '" rx="10" class="gc-paper"/>';
      gBg.innerHTML = o;
    }
    var YT = [0, 0.4771, 1, 1.4771, 2, 2.4771, 3];
    function yLabel(g){ var f = Math.pow(10, g); return f < 1.5 ? '1\u00d7' : X.com(f) + '\u00d7'; }
    function drawAx(){
      if(G.plain){ gAx.innerHTML = ''; return; }
      var o = '', i, step = (G.y1 - G.y0) < 190 ? 2 : 1;
      for(i = 0; i < YT.length; i += step){
        var y = yo(YT[i]);
        o += '<path class="gc-gr" d="M' + f1(G.x0) + ' ' + f1(y) + 'H' + f1(G.x1) + '"/>' + tx(G.x0 - 7, y + 5, yLabel(YT[i]), 'gc-tk', 'end');
      }
      for(i = 0; i <= R; i += (G.x1 - G.x0) < 240 ? 2 : 1)
        o += '<path class="gc-gr" d="M' + f1(xo(i)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>' + tx(xo(i), G.y1 + 18, d0(i), 'gc-tk', 'middle');
      o += '<path class="gc-axl" d="M' + f1(G.x0) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + 'H' + f1(G.x1) + '"/>' +
        tx((G.x0 + G.x1) / 2, G.y1 + (G.wide ? 37 : 34), 'rounds', 'gc-tt', 'middle') +
        '<text class="gc-tt" text-anchor="middle" transform="translate(' + f1(G.P[0] + (G.wide ? 15 : 12)) + ' ' + f1((G.y0 + G.y1) / 2) + ') rotate(-90)">' + (G.wide ? 'how much tighter it binds' : 'times tighter') + '</text>';
      // the ceiling: below a Kd of about 0.1 nM a B cell gains almost nothing more
      o += '<path class="gc-ceil" d="M' + f1(G.x0) + ' ' + f1(yo(CEIL)) + 'H' + f1(G.x1) + '"/>' +
        tx(G.x1 - 4, yo(CEIL) - 6, 'ceiling', 'gc-en is-ceil', 'end');
      gAx.innerHTML = o;
    }

    /* ================================================================ what is true right now */
    var lastDraw = '';
    function render(){
      if(!G || !D) return;
      cur = X.at(D, Math.round(st.r));
      // the drawn crowd follows the round the student is on, and the run it belongs to
      var sig = st.r + '|' + D.o.seed + '|' + D.o.a + '|' + D.o.aid + '|' + D.o.help + '|' + D.o.fade;
      if(sig !== lastDraw){ setCells(cur, lastDraw === ''); lastDraw = sig; if(FC && K.reduced()) FC.kick(); }
      var o = '';
      if(G.plain){ gCv.innerHTML = drawQ(S.q.p); aria(); return; }
      // the band from the tenth to the ninetieth cell, then the middle of the living cells
      var i, band = '', back = '', seen = 0;
      var RR = Math.round(st.r);
      for(i = 0; i <= RR; i++){ var q = D.rounds[i]; if(q.p90 != null){ band += (seen ? 'L' : 'M') + f1(xo(i)) + ' ' + f1(yo(q.p90)); seen++; } }
      for(i = RR; i >= 0; i--){ var q2 = D.rounds[i]; if(q2.p10 != null) band += 'L' + f1(xo(i)) + ' ' + f1(yo(q2.p10)); }
      if(seen > 1) o += '<path class="gc-band" d="' + band + 'Z"/>';
      var d = '', n = 0;
      for(i = 0; i <= RR; i++){ var q3 = D.rounds[i]; if(q3.med != null){ d += (n++ ? 'L' : 'M') + f1(xo(i)) + ' ' + f1(yo(q3.med)); } }
      if(n) o += '<path class="gc-line" d="' + d + '"/>';
      if(n === 1) o += '<circle class="gc-dot" cx="' + f1(xo(0)) + '" cy="' + f1(yo(0)) + '" r="5"/>';
      // where the centre died out, if it did
      var gone = -1;
      for(i = 0; i <= RR; i++) if(D.rounds[i].n === 0){ gone = i; break; }
      if(gone > 0) o += '<path class="gc-gone" d="M' + f1(xo(gone)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>' +
        tx(clamp(xo(gone), G.x0 + 46, G.x1 - 46), G.y0 + 14, 'no cells left', 'gc-en is-gone', 'middle');
      o += '<path class="gc-now" d="M' + f1(xo(st.r)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>';
      if(cur.med != null) o += '<circle class="gc-dot" cx="' + f1(xo(st.r)) + '" cy="' + f1(yo(cur.med)) + '" r="5.5"/>';
      o += tx((G.x0 + G.x1) / 2, G.P[1] + 18, 'how tightly the living cells bind, round by round', 'gc-tt', 'middle');
      gCv.innerHTML = o;
      paintRead(); paintKey(); hR.place(); if(cue.active()) cue.place();
      if(!S.q) paintCause();
      aria();
    }
    function paintRead(){
      var g = cur.med;
      var fo = g == null ? null : X.fold(g);
      read.innerHTML = '<b>' + (fo == null ? 'none left' : (fo < 0.95 ? X.num(fo, 2) : X.com(fo)) + '\u00d7') + '</b>' +
        '<span>' + (fo == null ? 'the centre is empty' : fo < 0.95 ? 'of the grip it started with' : 'tighter than the cell it started from') +
        ', round ' + d0(st.r) + ' of ' + R + '</span>' +
        '<i>Kd ' + (cur.kd == null ? '\u2014' : X.kdText(cur.kd)) + '</i>' +
        '<i>' + X.com(cur.n) + ' cells, ' + X.com(cur.dead) + ' died this round</i>';
    }
    function paintKey(){
      key.innerHTML = '<span class="is-weak">weak grip</span><span class="is-tight">tight grip</span>' +
        '<span class="is-ag">antigen</span><span class="is-tfh">Tfh cell</span>';
    }
    function paintCause(){
      var a = aOf(st.u), g = cur.med, r = st.r;
      if(!st.aid) return cause.say(r === 0
        ? 'This centre has no [[ag|AID]], so nothing in the receptor genes will change. Drag the antigen or press Play and watch the line stay flat.'
        : 'With no [[ag|AID]] the cells still divide and are still picked, but every daughter is a copy. After ' + r + ' round' + (r === 1 ? '' : 's') + ' the middle cell binds ' + X.foldText(g) + '.');
      if(st.help < 0.5) return cause.say(cur.n === 0
        ? 'With no T cell help nothing survives the light zone, and by round ' + d0(firstGone()) + ' the centre is empty.'
        : 'With no T cell help only ' + X.com(cur.n) + ' of the ' + X.com(cur.grown) + ' daughters found a Tfh cell, so the centre is emptying.');
      if(r === 0) return cause.say('The antigen on the arms is ' + aWord(a) + ' (' + X.kdText(a) + '). Press Play, or drag the round, to let the centre run.');
      var tight = g != null && g > 0.35;
      cause.say('Antigen is ' + aWord(a) + ', so ' + (tight
        ? 'only the cells with the [[tight|tightest grip]] gathered enough to be helped'
        : 'the cells still gather much alike, so which of them is helped is close to chance') +
        '. After ' + r + ' round' + (r === 1 ? '' : 's') + ' the middle cell binds ' + X.foldText(g) +
        (g != null ? ' (Kd ' + X.kdText(cur.kd) + ')' : '') + '.');
    }
    function firstGone(){ for(var i = 0; i <= R; i++) if(D.rounds[i].n === 0) return i; return R; }
    function aria(){
      var t;
      if(S.q) t = qAria(S.q.p);
      else t = 'A germinal center cut open: a dark zone of dividing B cells on the left and a light zone on the right, where follicular dendritic cells hold ' +
        aWord(aOf(st.u)) + ' antigen on their arms. Beside it, how tightly the living cells bind, round by round. At round ' + d0(st.r) + ' of ' + R +
        ' there are ' + X.com(cur.n) + ' cells and the middle one binds ' + (cur.med == null ? 'nothing: the centre is empty' : X.foldText(cur.med) + ' than a naive cell') + '.';
      svg.setAttribute('aria-label', t);
    }

    /* ================================================================ the cells, drawn live */
    var NC = P.SHOW, DARK = Math.round(P.SHOW * 0.53), cells = [], zi;
    for(zi = 0; zi < NC; zi++) cells.push({ g: 0, to: 0, ch: 1, alive: 1, aim: 1, fall: 0 });
    var PERM = [];
    for(zi = 0; zi < NC; zi++) PERM.push(zi);
    PERM.sort(function(a, b){ return rnd(a, 3) - rnd(b, 3); });
    function setCells(q, hard){
      var alive = q.n === 0 ? 0 : Math.max(1, Math.round(NC * Math.min(1, q.n / P.N0))), i;
      for(i = 0; i < NC; i++){
        var c = cells[i], want = q.sample.length ? q.sample[Math.min(q.sample.length - 1, PERM[i])] : 0;
        c.aim = i < alive ? 1 : 0;
        if(hard || K.reduced()){ c.g = want; c.ch = 1; c.alive = c.aim; c.fall = c.aim ? 0 : 1; }
        else if(c.to !== want || c.alive !== c.aim){ c.from = c.g; c.to = want; c.ch = 0; }
      }
    }
    function blob(c, r, g, al){
      var g0 = c.createRadialGradient(-r * 0.32, -r * 0.36, r * 0.1, 0, 0, r);
      g0.addColorStop(0, hex(col(g), '#FFFFFF', 0.45)); g0.addColorStop(0.6, col(g)); g0.addColorStop(1, edge(g));
      c.globalAlpha = al == null ? 1 : al;
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = g0; c.fill();
      c.lineWidth = Math.max(1, r * 0.17); c.strokeStyle = edge(g); c.stroke();
      c.beginPath(); c.arc(r * 0.18, r * 0.12, r * 0.4, 0, 7); c.fillStyle = 'rgba(20,40,50,.25)'; c.fill();
      c.globalAlpha = 1;
    }
    function yMark(c, x, y, s2, rot, cl){
      c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = cl; c.lineWidth = Math.max(1, s2 * 0.3); c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, s2); c.lineTo(0, 0); c.moveTo(0, 0); c.lineTo(-s2 * 0.7, -s2 * 0.8); c.moveTo(0, 0); c.lineTo(s2 * 0.7, -s2 * 0.8); c.stroke(); c.restore();
    }
    var clk = 0, INK = '#1F2A33', PAPER = '#FFFFFF', FONT = 'sans-serif';
    function themeIn(){ var cs = getComputedStyle(scene); INK = (cs.getPropertyValue('--gc-ink') || INK).trim(); PAPER = (cs.getPropertyValue('--gc-paper') || PAPER).trim(); FONT = cs.fontFamily || FONT; }
    var FC = FX.canvas(field, { cls: 'gc-fc', step: function(dt){ clk += dt * 0.6; },
      draw: function(c, w, h, t, dt){
        if(!cur || !G || G.plain || !w || !h) return;
        var still = K.reduced(), i;
        if(!still) clk += dt * 0.6;
        var cx = w / 2, cy = (G.gy - G.box[1]), rx = G.grx, ry = G.gry, rr = Math.max(4.2, Math.min(rx, ry) * 0.105);
        var A = aOf(st.u), beads = clamp(Math.round(0.4 + 2.4 * (Math.log10(A) - UMIN)), 0, 12);
        c.save(); c.beginPath(); c.ellipse(cx, cy, rx - 1, ry - 1, 0, 0, 7); c.clip();
        // the follicular dendritic cells, with the antigen stuck on their arms
        var fdc = [[cx + rx * 0.5, cy - ry * 0.26], [cx + rx * 0.56, cy + ry * 0.4]];
        fdc.forEach(function(p, fi){
          var j, k;
          for(j = 0; j < 6; j++){
            var a0 = -2.2 + j * 0.74 + Math.sin(clk * 0.5 + j + fi) * (still ? 0 : 0.045), L = ry * (0.52 + rnd(j, 11 + fi) * 0.3);
            var ex = p[0] + Math.cos(a0) * L, ey = p[1] + Math.sin(a0) * L;
            c.beginPath(); c.moveTo(p[0], p[1]);
            c.quadraticCurveTo(p[0] + Math.cos(a0 - 0.5) * L * 0.6, p[1] + Math.sin(a0 - 0.5) * L * 0.6, ex, ey);
            c.strokeStyle = 'rgba(176,150,120,.85)'; c.lineWidth = Math.max(1.6, rr * 0.3); c.lineCap = 'round'; c.stroke();
            for(k = 1; k <= beads; k++){
              var u = k / (beads + 1), bx = mix(p[0], ex, u) + Math.cos(a0 - 0.5) * L * 0.6 * 2 * u * (1 - u) * 0.5;
              var by = mix(p[1], ey, u) + Math.sin(a0 - 0.5) * L * 0.6 * 2 * u * (1 - u) * 0.5;
              var tw = still ? 0.9 : 0.78 + 0.22 * Math.sin(clk * 2.2 + k * 1.7 + j);
              c.globalAlpha = tw; c.fillStyle = AG;
              c.beginPath(); c.moveTo(bx, by - rr * 0.26); c.lineTo(bx + rr * 0.26, by); c.lineTo(bx, by + rr * 0.26); c.lineTo(bx - rr * 0.26, by); c.closePath(); c.fill();
              c.globalAlpha = 1;
            }
          }
          c.beginPath(); c.arc(p[0], p[1], rr * 1.15, 0, 7); c.fillStyle = '#E8DCCB'; c.fill();
          c.strokeStyle = '#B09678'; c.lineWidth = 1.6; c.stroke();
        });
        // the macrophages at the rim, full of the cells that found no help
        var mac = [[cx - rx * 0.5, cy + ry * 0.78], [cx - rx * 0.78, cy - ry * 0.44]];
        mac.forEach(function(p, mi){
          var pul = still ? 1 : 1 + 0.045 * Math.sin(clk * 1.1 + mi * 2);
          c.save(); c.translate(p[0], p[1]); c.scale(pul, pul);
          c.beginPath(); c.arc(0, 0, rr * 1.9, 0, 7); c.fillStyle = MAC; c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1;
          c.strokeStyle = '#5B4231'; c.lineWidth = 1.6; c.stroke();
          for(var q = 0; q < 5; q++){
            var qa = q * 1.3 + mi, qr = rr * (0.4 + rnd(q, 17 + mi) * 0.9);
            c.beginPath(); c.arc(Math.cos(qa) * qr, Math.sin(qa) * qr, rr * 0.32, 0, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
          }
          c.restore();
        });
        // the B cells: the dark zone divides, the light zone reaches for antigen
        var helped = [];
        for(i = 0; i < NC; i++){
          var cl = cells[i];
          if(!still){
            if(cl.ch < 1){ cl.ch = Math.min(1, cl.ch + dt * 1.6); cl.g = mix(cl.from == null ? cl.g : cl.from, cl.to, ease(cl.ch)); if(cl.ch >= 1) cl.alive = cl.aim; }
            cl.fall = clamp(cl.fall + (cl.aim ? -1 : 1) * dt * 1.1, 0, 1);
          }
          // the dark zone is the crowded left half of the centre, the light zone the roomier right half.
          // Each half gets an even spread (a sunflower), so no corner is left bare and none is a clump.
          var dark = i < DARK, k = dark ? i : i - DARK, m = dark ? DARK : NC - DARK;
          var ang = (dark ? 1.5708 : -1.5708) + (frac(k * 0.6180339 + (dark ? 0.11 : 0.37)) * 0.88 + 0.06) * 3.1416;
          var ra = Math.sqrt((k + 0.55) / m) * (dark ? 0.86 : 0.78);
          var px = cx + Math.cos(ang) * ra * rx * 0.9 + (dark ? -rx * 0.04 : rx * 0.03);
          var py = cy + Math.sin(ang) * ra * ry * 0.84;
          if(!still){ px += Math.sin(clk * 1.1 + i) * rr * 0.2; py += Math.cos(clk * 0.9 + i * 1.7) * rr * 0.16; }
          var al = cl.fall < 1 ? 1 : 0;
          if(cl.fall > 0 && cl.fall < 1){ var tgt = mac[i % 2]; px = mix(px, tgt[0], cl.fall); py = mix(py, tgt[1], cl.fall); al = 1 - cl.fall * 0.85; }
          else if(cl.fall >= 1) continue;
          c.save(); c.translate(px, py);
          if(dark && !still){
            var ph = frac(clk * 0.5 + i * 0.31);
            if(ph > 0.76){
              var sp = (ph - 0.76) / 0.24 * rr * 0.9;
              c.save(); c.translate(-sp, 0); blob(c, rr * 0.9, cl.g, al); c.restore();
              c.save(); c.translate(sp, 0); blob(c, rr * 0.9, cl.g, al); c.restore();
              c.restore(); continue;
            }
          }
          blob(c, rr, cl.g, al);
          yMark(c, 0, -rr * 1.04, rr * 0.44, 0, edge(cl.g));
          if(!dark && al > 0.6){
            // what this cell has pulled off the arm: A / (A + Kd) of what it could hold
            var gr = A / (A + X.kd(cl.g)), nb = Math.round(gr * 5);
            for(var b2 = 0; b2 < nb; b2++){
              var ba = -1.9 + b2 * 0.42;
              c.fillStyle = AG; c.globalAlpha = al;
              c.beginPath();
              var bx2 = Math.cos(ba) * rr * 1.5, by2 = Math.sin(ba) * rr * 1.5;
              c.moveTo(bx2, by2 - rr * 0.26); c.lineTo(bx2 + rr * 0.26, by2); c.lineTo(bx2, by2 + rr * 0.26); c.lineTo(bx2 - rr * 0.26, by2); c.closePath(); c.fill();
              c.globalAlpha = 1;
            }
            if(nb >= 4) helped.push([px, py, cl.g]);
          }
          c.restore();
        }
        // the Tfh cells, giving help to the cells that showed the most peptide
        helped.sort(function(a, b){ return b[2] - a[2]; });
        var tfh = [[cx + rx * 0.2, cy - ry * 0.62], [cx + rx * 0.12, cy + ry * 0.66]];
        tfh.forEach(function(p, ti){
          var h2 = helped[ti];
          if(h2){
            c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(h2[0], h2[1]);
            c.strokeStyle = 'rgba(217,119,6,.55)'; c.lineWidth = Math.max(1.4, rr * 0.22); c.setLineDash([rr * 0.5, rr * 0.4]); c.stroke(); c.setLineDash([]);
          }
          c.save(); c.translate(p[0], p[1]);
          c.beginPath(); c.arc(0, 0, rr * 1.05, 0, 7);
          var tg = c.createRadialGradient(-rr * 0.3, -rr * 0.3, rr * 0.1, 0, 0, rr * 1.05);
          tg.addColorStop(0, '#FFE2B0'); tg.addColorStop(0.6, TFH); tg.addColorStop(1, '#8A4B06');
          c.fillStyle = tg; c.fill(); c.strokeStyle = '#8A4B06'; c.lineWidth = 1.5; c.stroke(); c.restore();
        });
        c.restore();
        // the two zones, named over the crowd on a theme pill
        var two = rx > 210;
        [[cx - rx * 0.46, 'Dark zone', 'divide and mutate'], [cx + rx * 0.48, 'Light zone', 'compete for antigen']].forEach(function(z){
          var ty = cy - ry * 0.72, pad = 7;
          c.font = '900 13px ' + FONT; var w1 = c.measureText(z[1]).width;
          c.font = '700 11.5px ' + FONT; var w2 = two ? c.measureText(z[2]).width : 0, ww = Math.max(w1, w2) + pad * 2;
          c.fillStyle = PAPER; c.globalAlpha = 0.86;
          var ph = two ? 32 : 22;
          if(c.roundRect){ c.beginPath(); c.roundRect(z[0] - ww / 2, ty - 13, ww, ph, 10); c.fill(); }
          else c.fillRect(z[0] - ww / 2, ty - 13, ww, ph);
          c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillStyle = INK; c.font = '900 13px ' + FONT; c.fillText(z[1], z[0], ty);
          if(two){ c.globalAlpha = 0.8; c.font = '700 11.5px ' + FONT; c.fillText(z[2], z[0], ty + 14); c.globalAlpha = 1; }
        });
      } });

    /* ================================================================ the controls */
    var kA = K.drag(layer, { key: 'imm-gc-a', label: 'Antigen left on the dendritic arms', min: 0, max: UN, step: 1,
      value: EX.u, track: [0, 0, 1, 0], chip: false, tagSide: 'down',
      valuetext: function(v){ return aWord(aOf(v)) + ', ' + X.kdText(aOf(v)); },
      tag: function(v){ return aWord(aOf(v)) + ' (' + X.kdText(aOf(v)) + ')'; },
      onInput: function(v){
        st.u = v; st.fade = 0; PRESET = matchPreset(); cue.hide(true); tour.did('antigen');
        queue();
      },
      onEnd: function(){ say(cause.text()); } });
    function matchPreset(){
      var hit = '';
      PRE.forEach(function(p){ if(p.set.u === st.u && p.set.aid === st.aid && p.set.help === st.help && p.set.fade === st.fade) hit = p.id; });
      return hit;
    }
    // the model is rebuilt from the top on every change, so a drag is coalesced to one rebuild a frame
    var qraf = 0;
    function queue(){
      if(qraf) return;
      qraf = requestAnimationFrame(function(){ qraf = 0; build(); paintCtl(); render(); refLater(); });
    }
    var rf = 0;                       // where the player stands between rounds; st.r is the whole round that is drawn
    var hR = K.handle(layer, { key: 'imm-gc-r', label: 'Round', value: 0, min: 0, max: R, step: 1, quiet: false, chip: false,
      at: function(v){ var q = D ? X.at(D, v) : null; return G && q ? [xo(v), yo(q.med == null ? 0 : q.med)] : [0, 0]; },
      pick: function(x){ return Math.round(rOf(x)); },
      bounds: function(){ return G ? [G.P[0], G.P[1], G.P[0] + G.P[2], G.P[1] + G.P[3]] : [0, 0, 9999, 9999]; },
      tag: function(v){ return 'round ' + d0(v); }, tagSide: function(v){ return v > R * 0.7 ? 'left' : 'up'; },
      valuetext: function(v){ var q = D ? X.at(D, v) : null; return 'round ' + d0(v) + (q && q.med != null ? ', the middle cell binds ' + X.foldText(q.med) : ', no cells left'); },
      onStart: function(){ play.stop(); cue.hide(true); },
      onInput: function(v){ st.r = v; rf = v; tour.did('round'); render(); },
      onEnd: function(){ say(cause.text()); refLater(); } });
    svg.addEventListener('pointerdown', function(e){
      if(!G || S.q || G.plain) return;
      var r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if(x < G.P[0] || x > G.P[0] + G.P[2] || y < G.P[1] || y > G.P[1] + G.P[3]) return;
      hR.grab(e);
    });
    var play = K.player({ min: 0, max: R, speed: 1.6, labels: { play: 'Play the rounds', again: 'Run it again' },
      // the player keeps its own place between whole rounds (rf): reading st.r back would round every frame's
      // step of 0.03 of a round down to nothing, and the rounds would never move
      get: function(){ return rf; },
      set: function(v){ rf = clamp(v, 0, R); var n = clamp(Math.round(v), 0, R); if(n !== st.r){ st.r = n; hR.value(n); render(); } },
      stops: function(){ var a = [], i; for(i = 0; i <= R; i++) a.push(i); return a; },
      hold: 0.22,
      before: function(){ cue.hide(true); tour.did('round'); return true; },
      onEnd: function(){ takeaway(); say(cause.text()); } });
    play.el.classList.add('gc-play');
    function takeaway(){
      var q = X.at(D, R), a = aOf(st.u);
      if(!st.aid) return cause.take('Mutation is the half that was missing: with no AID there is nothing for the contest to choose between, so ' + R + ' rounds of dividing and picking leave the receptor where it started.');
      if(st.help < 0.5) return cause.take('Dividing and mutating are not enough: with no help in the light zone every daughter dies, and the centre is empty by round ' + d0(firstGone()) + '.');
      if(q.med == null) return cause.take('The centre ran out of cells.');
      if(q.med > 0.7) return cause.take('Random change plus a contest for scarce antigen: after ' + R + ' rounds the middle cell binds ' + X.foldText(q.med) + ' than the cell this centre started from, and the best of them ' + X.foldText(q.best) + '.');
      if(a >= 3000) return cause.take('With the arms flooded the contest sorts nobody, so affinity stays where it started' + (q.med < -0.05 ? ' or slips, because most changes make binding worse and nothing is weeding them out' : '') + '. The same mutations are being made either way.');
      return cause.take('After ' + R + ' rounds the middle cell binds ' + X.foldText(q.med) + '. Take the antigen further down and the contest gets stricter.');
    }

    /* ---- the first cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'imm-gc', text: 'Drag: take the antigen away', side: 'above',
      at: function(){ return G ? [mix(G.track[0], G.track[2], st.u / UN), G.track[1]] : [0, 0]; } });
    var tour = K.tour({ key: 'imm-gc', label: 'Show me how', steps: [
      { id: 'antigen', text: 'Drag the antigen on the dendritic arms. Watch the light zone: each cell holds what its receptor can grab.', target: function(){ return kA.el; } },
      { id: 'round', text: 'Press Play, or drag the point on the graph, to run the rounds. The cells divide, mutate, and only the best gatherers are helped.', target: function(){ return play.el; } },
      { id: 'preset', text: 'The five cases take one thing away at a time: the antigen, the enzyme that makes the changes, or the T cell help.', target: function(){ return pre; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }

    var ref = el('div', 'gc-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 160); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">What the picture shows</h3>' +
        '<p>One germinal center, cut open inside a follicle of a lymph node. On the left is the dark zone, where B cells divide and their receptor genes pick up changes. On the right is the light zone, where follicular dendritic cells (cream, with long arms) hold whole antigen (violet) and B cells pull off what their receptors can grab. The violet pieces beside a cell are what it has gathered. Orange cells are Tfh cells, and the dashed line is the help going to the cells that showed the most peptide. Brown cells at the rim are macrophages, full of the cells that found no help. The small cells in a ring outside are resting B cells, pushed aside.</p>' +
        '<p>A B cell\u2019s colour is how tightly it binds: pale is a weak grip, deep teal a tight one. The graph beside the picture is how much tighter the living cells bind than the cell this centre started from, round by round: the line is the middle cell and the band holds the middle eight tenths of them.</p>' +
        '<p>The picture draws ' + P.SHOW + ' cells whatever the real number is, and the real counts are in the box on the graph. A round is drawn as one step; at a division every 4 to 12 hours a round is roughly half a day.</p>' +
        '<h3 class="ls-title-l">What the model does each round</h3>' +
        T.dataTable(['Step', 'What happens'], [
          ['Divide', 'every cell divides twice, so ' + X.com(P.N0) + ' cells become ' + X.com(4 * P.N0)],
          ['Mutate', 'each division puts a Poisson number of changes in the V exons, mean 700 \u00d7 10\u207b\u00b3 = 0.7'],
          ['Gather', 'a cell pulls off A / (A + Kd) of what it could hold, where A is the antigen left on the arms'],
          ['Be helped', 'the best gatherers, with a little noise, fill the ' + X.com(P.N0) + ' places; the rest die and are swallowed']], 'One round in the model') +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul class="ls-ul">' +
        '<li>The V exons of the heavy and light chains hold about 700 base pairs together, and in a germinal center they pick up about 10<sup>\u22123</sup> mutations per base pair per division, against about 10<sup>\u22129</sup> elsewhere in the genome. Two divisions a round; 1,000 cells entering and 1,000 of the 4,000 picked is what holds a centre\u2019s size, so three quarters can die in every round with no loss at all. B cells gain almost nothing below a Kd of about 0.1 nM, because the receptor is taken into the cell before it would let go: the course notes, <i>Somatic hypermutation and affinity maturation</i> and <i>Germinal centers and plasma cells</i>.</li>' +
        '<li>The naive clone binds at about 40 nM, and the landscape the mutations are drawn from was measured on 1,272 replacements a single base change can reach: 400 of them (31.4%) lose at least 0.3 log<sub>10</sub> of affinity or expression and 55 (4.3%) gain at least 0.3, about ten bad for every good one; the best is +0.91 and the worst \u22123.0 log<sub>10</sub>; three or four of the good ones reach the top of the measured range, and a matured Fab bound at 6.2 \u00d7 10<sup>\u221211</sup> M: <i>Replaying germinal center evolution on a quantified affinity landscape</i> (PMC12258878).</li>' +
        '<li>Up to half of all germinal center B cells are replaced every six hours in mice, and a dark zone B cell can divide every 4 to 12 hours: the course notes, <i>Germinal centers and plasma cells</i>.</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3>' +
        '<p>One germinal center with one epitope and one pool of Tfh cells, holding ' + X.com(P.N0) + ' cells rather than the thousands a real one holds; a real centre is started by many different clones, and this one follows a single clone. Nothing leaves as a memory cell or a plasma cell inside a run: that half is the <i>Antibody Lab</i> in Microbiology. There is no cost to moving between the zones, and no check against binding the body itself.</p>' +
        '<p>Chosen for this tool, not measured: that a quarter of the mutations are silent and about two in five land in a CDR, how much noise there is in who is picked, the rule that a replacement costing 2 log<sub>10</sub> or more is read as a spoiled fold, and the size of the centre. They change how fast the line climbs, not which way it goes. Every cell, Kd and patient in this tool is invented; nothing here is about any real person, and none of it is medical advice.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ the pictures a question gets */
    function cellSvg(x, y, r, g, label, cls){
      var o = '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + col(g) + '" stroke="' + edge(g) + '" stroke-width="' + f1(Math.max(1.4, r * 0.15)) + '"/>' +
        '<circle cx="' + f1(x + r * 0.2) + '" cy="' + f1(y + r * 0.12) + '" r="' + f1(r * 0.38) + '" fill="#14323A" opacity=".22"/>' +
        '<path d="M' + f1(x) + ' ' + f1(y - r) + 'v' + f1(-r * 0.5) + 'm0 ' + f1(-r * 0.02) + 'l' + f1(-r * 0.42) + ' ' + f1(-r * 0.46) + 'm' + f1(r * 0.42) + ' ' + f1(r * 0.46) + 'l' + f1(r * 0.42) + ' ' + f1(-r * 0.46) + '" fill="none" stroke="' + edge(g) + '" stroke-width="' + f1(Math.max(1.6, r * 0.16)) + '" stroke-linecap="round"/>';
      if(label) o += tx(x, y + r + 20, label, 'gc-en ' + (cls || ''), 'middle');
      return o;
    }
    function beadSvg(x, y, r){ return '<path d="M' + f1(x) + ' ' + f1(y - r) + 'L' + f1(x + r) + ' ' + f1(y) + 'L' + f1(x) + ' ' + f1(y + r) + 'L' + f1(x - r) + ' ' + f1(y) + 'Z" fill="' + AG + '"/>'; }
    function armSvg(x0, y0, x1, y1, n, r){
      var o = '<path d="M' + f1(x0) + ' ' + f1(y0) + 'Q' + f1((x0 + x1) / 2) + ' ' + f1(y0 - 18) + ' ' + f1(x1) + ' ' + f1(y1) + '" fill="none" stroke="#B09678" stroke-width="5" stroke-linecap="round"/>', i;
      for(i = 1; i <= n; i++){
        var u = i / (n + 1), bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * (x0 + x1) / 2 + u * u * x1;
        var by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 - 18) + u * u * y1;
        o += beadSvg(bx, by, r || 5);
      }
      return o;
    }
    function drawPair(p){
      var cxm = (G.x0 + G.x1) / 2, top = G.y0 + 10, bot = G.y1 - 10, r = clamp(Math.min((G.x1 - G.x0) * 0.1, (bot - top) * 0.2), 18, 46);
      var ay = top + (bot - top) * 0.22, n = clamp(Math.round(3 + 2.6 * (Math.log10(p.A) + 1.5)), 2, 12);
      var o = armSvg(G.x0 + 30, ay, G.x1 - 30, ay + 6, n, Math.max(4, r * 0.22));
      o += tx(cxm, top - 2, 'one dendritic arm, with ' + X.kdText(p.A) + ' of antigen on it', 'gc-tt', 'middle');
      var y2 = top + (bot - top) * 0.72;
      o += cellSvg(cxm - (G.x1 - G.x0) * 0.21, y2, r, 0.15, 'Cell A, Kd ' + X.kdText(p.kdA), '');
      o += cellSvg(cxm + (G.x1 - G.x0) * 0.21, y2, r, 0.15, 'Cell B, Kd ' + X.kdText(p.kdB), '');
      o += '<path class="gc-reach" d="M' + f1(cxm - (G.x1 - G.x0) * 0.21) + ' ' + f1(y2 - r * 1.6) + 'V' + f1(ay + 14) + '"/>' +
        '<path class="gc-reach" d="M' + f1(cxm + (G.x1 - G.x0) * 0.21) + ' ' + f1(y2 - r * 1.6) + 'V' + f1(ay + 14) + '"/>';
      return o;
    }
    function drawRound(p){
      // one round: in, divided, and the light zone. Never the number that is being asked for.
      var o = '', cxm = (G.x0 + G.x1) / 2, top = G.y0 + 22, bot = G.y1 - 16, w = G.x1 - G.x0;
      var cols = [G.x0 + w * 0.17, cxm, G.x1 - w * 0.17], y2 = (top + bot) / 2 - 10, r = clamp(Math.min(w * 0.034, (bot - top) * 0.085), 8, 22);
      var n0 = p.type === 'hold' ? p.n0 : P.N0, div = p.type === 'hold' ? p.div : P.DIV;
      var sets = [[1, 'enter the dark zone', X.com(n0) + ' cells'], [Math.pow(2, div), 'divide ' + (div === 2 ? 'twice' : div + ' times'), X.com(n0 * Math.pow(2, div)) + ' cells'],
        [Math.pow(2, div), 'compete in the light zone', 'some are picked']];
      sets.forEach(function(q, i){
        var n = Math.min(q[0] * 4, 16), j, rows = Math.ceil(Math.sqrt(n));
        for(j = 0; j < n; j++){
          var qx = cols[i] + ((j % rows) - (rows - 1) / 2) * r * 2.5, qy = y2 + (Math.floor(j / rows) - (Math.ceil(n / rows) - 1) / 2) * r * 2.5;
          o += cellSvg(qx, qy, r, i === 2 ? 0.1 + rnd(j, 2) * 1.4 : 0.2, '', '');
        }
        var blk = 4 * r * 2.5 / 2 + 36;                       // all three labels on one line, under the tallest block
        o += tx(cols[i], y2 + blk, q[1], 'gc-zs', 'middle') + tx(cols[i], y2 + blk + 21, q[2], 'gc-en', 'middle');
        if(i < 2) o += '<path class="gc-arrow" d="M' + f1(cols[i] + w * 0.1) + ' ' + f1(y2) + 'h' + f1(w * 0.12) + 'm-9 -6l9 6l-9 6"/>';
      });
      if(p.type === 'switch'){
        var cross = { aid: [cols[1], 'no AID: no changes are made'], help: [cols[2], 'no T cell help'],
          plenty: [cols[2], 'antigen to spare'], flood: [cols[2], 'antigen flooded'], fade: [cols[2], 'antigen fading'] }[p.kind];
        o += tx(cross[0], top - 4, cross[1], 'gc-en is-gone', 'middle');
        if(p.kind === 'aid' || p.kind === 'help')
          o += '<path class="gc-cross" d="M' + f1(cross[0] - 26) + ' ' + f1(y2 - 26) + 'l52 52m0 -52l-52 52"/>';
      }
      o += tx(cxm, top - 22, 'one round in a germinal center', 'gc-tt', 'middle');
      return o;
    }
    function drawLineage(p){
      // four cells side by side, in the order the question lists them: nothing in the picture says which came first
      var o = '', w = G.x1 - G.x0, r = clamp(Math.min(w * 0.07, (G.y1 - G.y0) * 0.2), 18, 54), y2 = (G.y0 + G.y1) / 2 + r * 0.2;
      p.cells.forEach(function(c, i){
        var x = G.x0 + w * (0.14 + i * 0.24);
        o += cellSvg(x, y2, r, 0.1, 'Cell ' + c.n, '');
        o += tx(x, y2 - r * 1.9 - 16, c.has.length ? c.has.join(' ') : 'no mutation', 'gc-en is-mut', 'middle');
        o += tx(x, y2 + r + 44, 'Kd ' + X.kdText(c.kd), 'gc-en', 'middle');
      });
      o += tx((G.x0 + G.x1) / 2, G.y0 + 6, 'four cells of one clone, read at the end of a response', 'gc-tt', 'middle') +
        tx((G.x0 + G.x1) / 2, G.y1 - 6, 'each one carries the mutations its parent had, and its own', 'gc-zs', 'middle');
      return o;
    }
    function drawReceptor(p){
      // the V exon as a bar: framework and the three CDRs, with the marks a question talks about
      var o = '', x0 = G.x0 + 24, x1 = G.x1 - 24, y2 = (G.y0 + G.y1) / 2, h = clamp((G.y1 - G.y0) * 0.16, 26, 58);
      var segs = [[0, 0.22, 0], [0.22, 0.32, 1], [0.32, 0.5, 0], [0.5, 0.6, 1], [0.6, 0.84, 0], [0.84, 0.95, 1], [0.95, 1, 0]];
      segs.forEach(function(q){
        o += '<rect x="' + f1(mix(x0, x1, q[0])) + '" y="' + f1(y2 - h / 2) + '" width="' + f1((q[1] - q[0]) * (x1 - x0)) + '" height="' + f1(h) + '" rx="5" class="' + (q[2] ? 'gc-cdr' : 'gc-fw') + '"/>';
      });
      o += tx(mix(x0, x1, 0.32), y2 - h / 2 - 12, 'CDRs: the loops that touch the antigen', 'gc-en is-cdr', 'middle') +
        tx(mix(x0, x1, 0.72), y2 + h / 2 + 24, 'framework: it holds the fold', 'gc-en', 'middle');
      var i, marks = [];
      if(p.type === 'trace' && p.ask === 'read'){
        for(i = 0; i < p.cdrR; i++) marks.push([0.23 + rnd(i, 21) * 0.08, 1, 1]);
        for(i = 0; i < p.cdrS; i++) marks.push([0.51 + rnd(i, 22) * 0.08, 0, 1]);
        for(i = 0; i < p.fwR; i++) marks.push([0.62 + rnd(i, 23) * 0.2, 1, 0]);
        for(i = 0; i < p.fwS; i++) marks.push([0.02 + rnd(i, 24) * 0.19, 0, 0]);
      } else if(p.type === 'trace' && p.ask === 'where') marks.push([p.part === 'cdr' ? 0.27 : 0.7, 1, p.part === 'cdr' ? 1 : 0]);
      else if(p.type === 'trace') marks.push([0.44, 0, 0]);
      else if(p.type === 'count'){ for(i = 0; i < 6; i++) marks.push([0.06 + i * 0.15 + rnd(i, 25) * 0.05, i % 3 ? 1 : 0, 0]); }
      marks.forEach(function(m){
        var mx = mix(x0, x1, m[0]);
        o += '<path class="' + (m[1] ? 'gc-mr' : 'gc-ms') + '" d="M' + f1(mx) + ' ' + f1(y2 - h / 2 - 7) + 'v' + f1(h + 14) + '"/>';
      });
      if(p.type === 'count'){
        o += tx((x0 + x1) / 2, G.y0 + 10, 'the V exons: about ' + X.com(p.bp) + ' base pairs, copied ' + p.div + ' times', 'gc-tt', 'middle');
        o += tx((x0 + x1) / 2, y2 + h / 2 + 52, 'AID writes its mistakes along the whole exon as it is read', 'gc-zs', 'middle');
      } else {
        o += tx((x0 + x1) / 2, G.y0 + 10, 'the V exon of a heavy chain', 'gc-tt', 'middle');
        var ly = y2 + h / 2 + 58;
        o += '<g><rect x="' + f1(x0) + '" y="' + f1(ly - 4) + '" width="16" height="4" class="gc-mr"/>' + tx(x0 + 24, ly + 4, 'replacement: the amino acid changes', 'gc-zs') +
          '<rect x="' + f1(x0) + '" y="' + f1(ly + 20) + '" width="16" height="4" class="gc-ms"/>' + tx(x0 + 24, ly + 28, 'silent: it does not', 'gc-zs') + '</g>';
      }
      return o;
    }
    function receptorArt(x, y, r, held, lab){
      // a B cell with its receptor on an antigen: loose at the top of the ladder, held and taken in at the bottom
      var o = cellSvg(x, y, r, held ? 2.3 : 0.1, '', '');
      var ax = x, ay = y - r * (held ? 1.5 : 2.5);
      o += beadSvg(ax, ay, r * 0.34);
      if(!held) o += beadSvg(ax + r * 0.9, ay - r * 0.7, r * 0.3) + '<path class="gc-reach" d="M' + f1(ax + r * 0.3) + ' ' + f1(ay - r * 0.2) + 'l' + f1(r * 0.5) + ' ' + f1(-r * 0.35) + '"/>';
      if(lab) o += tx(x, y + r + 20, lab, 'gc-zs', 'middle');
      return o;
    }
    function drawLandscape(p){
      // what one base change can do, drawn as the 100 tries the measured landscape gives
      var o = '', cols = 20, rows = 5, w = G.x1 - G.x0 - 60, cell = Math.min(w / cols, (G.y1 - G.y0 - 110) / rows), i;
      var x0 = (G.x0 + G.x1) / 2 - cols * cell / 2, y0 = (G.y0 + G.y1) / 2 - (rows * cell + 70) / 2;
      var nd = Math.round(100 * P.PDEL), ne = Math.round(100 * P.PENH);
      for(i = 0; i < 100; i++){
        var cls = i < ne ? 'gc-up' : i < ne + nd ? 'gc-down' : 'gc-same';
        o += '<rect class="' + cls + '" x="' + f1(x0 + (i % cols) * cell + 2) + '" y="' + f1(y0 + Math.floor(i / cols) * cell + 2) + '" width="' + f1(cell - 4) + '" height="' + f1(cell - 4) + '" rx="4"/>';
      }
      o += tx((G.x0 + G.x1) / 2, G.y0 + 10, 'what one replacement does to the receptor, in 100 measured tries', 'gc-tt', 'middle');
      o += '<g>' + '<rect class="gc-up" x="' + f1(x0) + '" y="' + f1(y0 + rows * cell + 26) + '" width="14" height="14" rx="3"/>' + tx(x0 + 22, y0 + rows * cell + 38, 'binds better', 'gc-zs') +
        '<rect class="gc-down" x="' + f1(x0 + 150) + '" y="' + f1(y0 + rows * cell + 26) + '" width="14" height="14" rx="3"/>' + tx(x0 + 172, y0 + rows * cell + 38, 'binds worse, or the receptor is lost', 'gc-zs') +
        '<rect class="gc-same" x="' + f1(x0) + '" y="' + f1(y0 + rows * cell + 50) + '" width="14" height="14" rx="3"/>' + tx(x0 + 22, y0 + rows * cell + 62, 'hardly any change', 'gc-zs') + '</g>';
      return o;
    }
    function drawLadder(){
      var o = '', x = (G.x0 + G.x1) / 2 - (G.x1 - G.x0) * 0.08, top = G.y0 + 30, bot = G.y1 - 26, i;
      var vals = [1000, 100, 10, 1, 0.1, 0.01];
      o += '<path class="gc-axl" d="M' + f1(x) + ' ' + f1(top) + 'V' + f1(bot) + '"/>';
      for(i = 0; i < vals.length; i++){
        var y = mix(top, bot, i / (vals.length - 1));
        o += '<path class="gc-gr" d="M' + f1(x - 14) + ' ' + f1(y) + 'h28"/>' + tx(x - 22, y + 5, X.kdText(vals[i]), 'gc-tk', 'end');
      }
      var yc = mix(top, bot, 4 / (vals.length - 1));
      o += '<rect x="' + f1(x + 16) + '" y="' + f1(yc) + '" width="' + f1(Math.min(220, G.x1 - x - 24)) + '" height="' + f1(bot - yc) + '" class="gc-ceilbox"/>' +
        tx(x + 24, yc + 20, 'almost nothing more is gained here', 'gc-en is-ceil');
      var rr = clamp((bot - top) * 0.09, 14, 30);
      o += receptorArt(x + (G.x1 - G.x0) * 0.3, top + rr * 3, rr, false, 'it lets go again') +
        receptorArt(x + (G.x1 - G.x0) * 0.3, bot - rr * 2, rr, true, 'it is taken in, antigen and all');
      o += tx((G.x0 + G.x1) / 2, G.y0 + 6, 'how tightly a receptor can hold', 'gc-tt', 'middle');
      return o;
    }
    function drawQ(p){
      if(p.type === 'grip') return drawPair(p);
      if(p.type === 'hold' || p.type === 'switch') return drawRound(p);
      if(p.type === 'order') return drawLineage(p);
      if(p.type === 'trace' || p.type === 'count') return drawReceptor(p);
      if(p.ask === 'enh') return drawLandscape(p);
      return drawLadder();
    }
    function qAria(p){
      if(p.type === 'grip') return 'One follicular dendritic arm with antigen on it, and two B cells reaching for it, labelled with their Kd values.';
      if(p.type === 'hold' || p.type === 'switch') return 'One round drawn in three steps: cells entering the dark zone, the same cells after dividing, and the light zone where some are picked.';
      if(p.type === 'order') return 'Four B cells of one clone in a row, each labelled with the mutations it carries and its Kd.';
      if(p.type === 'trace' || p.type === 'count') return 'A V exon drawn as a bar, with the three CDRs marked off from the framework, and the mutations as ticks along it.';
      if(p.ask === 'enh') return 'A hundred squares, one for each measured replacement: a few that bind better, about a third that bind worse, and the rest hardly changed.';
      return 'A ladder of Kd values from 1 micromolar down to 10 picomolar, with the band where affinity maturation levels off marked.';
    }

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'gc-q'), det = el('div', 'ls-drill-det'), pick = null, KEEP = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var ty = Z.type || X.TYPES[Z.k++ % X.TYPES.length].value;
      Z.cur = S.q = { p: X.generate(M.rng(seed), ty), seed: seed, done: false, first: null }; openQ();
    }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      var U = p.options ? '' : (p.unit || '');
      layout(true); render();
      s.done(false, 'quiz'); s.root.classList.remove('gc-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'gc-form'), msg = el('div', 'gc-msg'), sol = el('ol', 'gc-sol'), act = el('div', 'gc-act'), inp = null, opts = [], chk = null;
      msg.tabIndex = -1; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'gc-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){
          var b = el('button', 'gc-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts.push(b);
        });
        form.appendChild(ol);
      } else {
        var row = el('label', 'gc-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer' + (U ? ', in ' + U : '') + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri gc-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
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
          if(had){ var nx = opts.filter(function(o){ return !o.disabled; })[0]; try{ (nx || msg).focus({ preventScroll: true }); }catch(e){} }
        }
        if(inp){ inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true');
          inp.addEventListener('input', function(){ inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); }, { once: true }); }
      }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done || !inp) return;
        var r = inp.value.trim() ? window.ImmGrade.readNumber(inp.value) : null;
        answer(r ? { v: r.value, unit: r.unit } : null);
      });
      function keyText(){ return p.key >= 1000 ? X.com(p.key) : X.num(p.key, p.key < 0.01 ? 7 : p.key < 1 ? 3 : p.key % 1 ? 2 : 0); }
      function finish(sh){
        q.done = true; s.root.classList.add('gc-done');
        [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = keyText(); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' +
          (p.options ? (sh ? ' is marked.' : '.') : ': ' + keyText() + (U ? ' ' + U : '') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'gc-again-q', function(){ S.q = Z.cur = { p: p, seed: q.seed, done: false, first: null, again: true }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'gc-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        if(!q.again) T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice,
          level: p.level, diff: p.level === 'analyze' ? 3 : p.level === 'recall' ? 1 : 2, group: p.type }]);
        T.event('immunology-drill-check', { tool: SLUG, type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
        refHtml();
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
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); [head.el, cause.el, ctl, play.el].forEach(function(x){ x.hidden = quiz; }); }
    function go(m, user){
      var quiz = m === 'quiz';
      if(S.mode === m && !user) return;
      if(!quiz && S.mode === 'quiz') S.q = null;
      cue.hide(false); tour.stop(); play.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ KEEP = { r: st.r }; if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { s.root.classList.remove('gc-done'); if(KEEP){ st.r = KEEP.r; rf = KEEP.r; } paintCtl(); layout(true); render(); cue.show(); }
      refHtml(); if(user) T.event('immunology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'gc-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'A mix of everything' }].concat(X.TYPES),
      onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore',
      onChange: function(v){ if(v !== S.mode) go(v, true); } });
    // Play sits on the stage, under the graph
    scene.parentNode.insertBefore(play.el, cause.el);
    PRESET = 'scarce'; build(); paintCtl(); refHtml();
    layout(true); render();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){
      if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); }
      s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]);
    } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); [120, 500, 1000].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(layout, 60); });
    // read by the checks, never by the page
    window.__gc = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cur: function(){ return cur; },
      run: function(){ return D; }, cause: function(){ return cause.text(); }, preset: preset, antigen: function(u){ kA.value(u, true); },
      round: function(r){ st.r = clamp(r, 0, R); rf = st.r; hR.value(st.r); render(); },
      problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, mode: function(m){ go(m, true); } };
  });
})();
