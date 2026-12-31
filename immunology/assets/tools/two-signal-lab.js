/* Two Signal Lab (immunology/tools/two-signal-lab.html): docs/tools-v2-two-signal-lab-brief.md. OWNED BY THIS TOOL
   ONLY. One idea: signal 1 says what, signal 2 says dangerous. The same peptide without signal 2 does not leave the
   T cell where it was: it silences it.

   The picture: the paracortex of a lymph node (canvas, LevlFx.canvas, because the contact, the molecules on both
   surfaces and the growing clone all move) with a dendritic cell, one naive T cell and a tissue cell that shows the
   same peptide. Beside it, the copies of the IL-2 message in that T cell, hour by hour, on log paper (SVG).
   Everything written is read from the model as it is drawn. Model: ImmMath.twoSignalLab. Kit: LevlKit2 on the Tool
   Studio. */
(function(){
  'use strict';
  var T = window.ImmTools, M = window.ImmMath, K = window.LevlKit2, X = M && M.twoSignalLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  var SLUG = 'two-signal-lab', P = X.P, END = P.END;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function frac(x){ return x - Math.floor(x); }
  function rnd(i, s){ return frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453); }
  function d0(t){ return String(Math.round(t)); }
  /* one colour per idea, the same here as in the CSS and the cause line */
  var C = { b7: '#C2410C', cd28: '#15803D', ctla: '#B91C1C', pep: '#6D28D9', il2: '#1D4ED8', pd: '#7C3AED',
    dc: '#E8D2B4', tcell: '#BFE3D4', tissue: '#F2D9C9', tumour: '#D9C2E8' };
  var ALARM = 100;

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var EX = { alarm: ALARM, later: null, tissue: 'healthy', blocker: 0, ctla4: 1, t: 0 }, st = EX, S = { mode: 'explore', q: null };
    var PRESET = 'both';
    function optOf(o){ o = o || st; return { alarm: o.alarm / ALARM, peptide: 1, later: o.later, tissue: o.tissue, blocker: o.blocker, ctla4: o.ctla4 }; }

    /* ---- the stage */
    var stage = el('div', 'ts-stage');
    var head = K.head({ purpose: 'Signal 1 says what. Signal 2 says dangerous', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'ts-scene', '<svg class="ts-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="ts-bg"></g><g class="ts-ax"></g><g class="ts-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.ts-bg'), gAx = svg.querySelector('.ts-ax'), gCv = svg.querySelector('.ts-cv');
    var field = el('div', 'ts-field'), key = el('div', 'ts-key');
    [field, key].forEach(function(x){ x.setAttribute('aria-hidden', 'true'); scene.appendChild(x); });
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var ctl = el('div', 'ts-ctl'), cause = K.cause({ label: 'What happened' }), live = el('p', 'tk2-sr');
    live.setAttribute('aria-live', 'polite');
    [head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 200); }

    /* ---- the cases */
    var PRE = [
      { id: 'both', t: 'Both signals', short: 'Both', set: { alarm: ALARM, later: null, tissue: 'healthy', blocker: 0, ctla4: 1 } },
      { id: 'one', t: 'Signal 1 alone', short: 'Signal 1', set: { alarm: 0, later: null, tissue: 'healthy', blocker: 0, ctla4: 1 } },
      { id: 'later', t: 'Silenced, then both signals', short: 'Then both', set: { alarm: 0, later: 48, tissue: 'healthy', blocker: 0, ctla4: 1 } },
      { id: 'nobrake', t: 'The same, with no CTLA-4', short: 'No brake', set: { alarm: ALARM, later: null, tissue: 'healthy', blocker: 0, ctla4: 0 } },
      { id: 'tumour', t: 'A tumour showing PD-L1', short: 'Tumour', set: { alarm: ALARM, later: null, tissue: 'tumour', blocker: 0, ctla4: 1 } },
      { id: 'blocker', t: 'The tumour, with a PD-1 blocker', short: 'Blocker', set: { alarm: ALARM, later: null, tissue: 'tumour', blocker: 1, ctla4: 1 } }
    ];
    var pre = el('div', 'ts-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Six cases to try');
    PRE.forEach(function(p){
      var b = el('button', 'ts-p', '<span class="ts-long">' + p.t + '</span><span class="ts-short">' + p.short + '</span>');
      b.type = 'button'; b.setAttribute('data-id', p.id); b.setAttribute('aria-label', p.t);
      b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b);
    });
    ctl.appendChild(pre);
    function paintCtl(){
      [].forEach.call(pre.children, function(b){
        var on = b.getAttribute('data-id') === PRESET;
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      pre.hidden = !!S.q;
    }
    function preset(id){
      var p = PRE.filter(function(x){ return x.id === id; })[0];
      if(!p) return;
      PRESET = id; cue.hide(true); play.stop();
      for(var k in p.set) st[k] = p.set[k];
      kA.value(st.alarm); st.t = 0; fresh(); tour.did('preset');
      say(p.t + '. ' + cause.text());
      if(!K.reduced() && scene.animate) scene.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }
    function matchPreset(){
      var hit = '';
      PRE.forEach(function(p){ if(p.set.alarm === st.alarm && p.set.later === st.later && p.set.tissue === st.tissue && p.set.blocker === st.blocker && p.set.ctla4 === st.ctla4) hit = p.id; });
      return hit;
    }

    /* ---- the model as drawn */
    var D = null, cur = null;
    function build(){ D = X.run(optOf()); cur = X.at(D, st.t); }
    function fresh(){ build(); paintCtl(); layout(true); render(); refLater(); }

    /* ================================================================ layout */
    function plainQ(){ return !!S.q; }
    var G = null;
    function geo(W, H){
      var g = { W: W, H: H, wide: W >= 760 || (H < 330 && W >= 640), plain: plainQ() };
      if(g.plain){
        g.box = [6, 6, W - 12, H - 12]; g.P = [8, 10, W - 16, H - 20];
        g.x0 = g.P[0] + 40; g.x1 = g.P[0] + g.P[2] - 20; g.y0 = g.P[1] + 26; g.y1 = g.P[1] + g.P[3] - 26;
        g.key = [-999, -999];
        return g;
      }
      if(g.wide){
        g.LW = clamp(W * 0.52, 320, 620);
        g.box = [0, 0, g.LW, H];
        g.P = [g.LW + 4, 14, W - g.LW - 20, H - 28];
      } else {
        g.TH = clamp(Math.round(H * 0.58), 200, 360);
        g.box = [0, 0, W, g.TH];
        g.P = [6, g.TH + 2, W - 12, H - g.TH - 8];
      }
      var bx = g.box[0], by = g.box[1], bw = g.box[2], bh = g.box[3], foot = g.wide ? 84 : 78;
      g.floor = by + bh - foot;                       // the tissue the cells stand on ends here
      g.track = [bx + 26, by + bh - foot + 30, bx + bw - 26, by + bh - foot + 30];
      g.ml = g.wide ? 58 : 56;
      g.x0 = g.P[0] + g.ml; g.x1 = g.P[0] + g.P[2] - (g.wide ? 22 : 14); g.y0 = g.P[1] + (g.wide ? 40 : 34); g.y1 = g.P[1] + g.P[3] - (g.wide ? 42 : 36);
      g.key = [bx + 8, by + 6];
      return g;
    }
    function xo(t){ return G.x0 + clamp(t, 0, END) / END * (G.x1 - G.x0); }
    function tOf(x){ return clamp((x - G.x0) / (G.x1 - G.x0), 0, 1) * END; }
    var LO = Math.log10(8), HI = Math.log10(4000);
    function yo(v){ return G.y1 - (G.y1 - G.y0) * clamp((Math.log10(Math.max(v, 1)) - LO) / (HI - LO), 0, 1); }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 640){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = W >= 760 ? 470 : 240 + (W > 520 ? 320 : 272);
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
      field.hidden = key.hidden = G.plain;
      scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-tiny', W < 360);
      scene.classList.toggle('is-short', H < 300);
      field.style.cssText = 'left:' + f1(G.box[0]) + 'px;top:' + f1(G.box[1]) + 'px;width:' + f1(G.box[2]) + 'px;height:' + f1(G.box[3] - (G.wide ? 84 : 78)) + 'px';
      key.style.left = f1(G.key[0]) + 'px'; key.style.top = f1(G.key[1]) + 'px';
      if(G.track) kA.place(G.track, tagSide());
      kA.hide(!!S.q); hT.hide(!!S.q);
      drawBg(); drawAx(); render();
      if(FC) FC.kick();
      if(cue.active()) cue.place();
    }

    /* ---- the paracortex and the paper */
    function tx(x, y, t, cls, a){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>'; }
    function drawBg(){
      var o = '', W = G.W, H = G.H, i;
      o += '<rect width="' + W + '" height="' + H + '" class="ts-wall"/>';
      if(!G.plain){
        var bx = G.box[0], by = G.box[1], bw = G.box[2], bh = G.box[3];
        o += '<rect x="' + f1(bx) + '" y="' + f1(by) + '" width="' + f1(bw) + '" height="' + f1(G.floor - by) + '" class="ts-para"/>';
        // the lymphocytes packed in the paracortex behind the three cells
        for(i = 0; i < 90; i++){
          var px = bx + rnd(i, 3) * bw, py = by + rnd(i, 5) * (G.floor - by);
          o += '<circle cx="' + f1(px) + '" cy="' + f1(py) + '" r="' + f1(3 + rnd(i, 7) * 3.4) + '" class="ts-rest"/>';
        }
        o += '<rect x="' + f1(bx) + '" y="' + f1(G.floor - 10) + '" width="' + f1(bw) + '" height="10" class="ts-floor"/>';
      }
      var Pb = G.P;
      o += '<rect x="' + f1(Pb[0] + 3) + '" y="' + f1(Pb[1] + 5) + '" width="' + f1(Pb[2]) + '" height="' + f1(Pb[3]) + '" rx="10" fill="#0B1B33" opacity=".16"/>' +
        '<rect x="' + f1(Pb[0]) + '" y="' + f1(Pb[1]) + '" width="' + f1(Pb[2]) + '" height="' + f1(Pb[3]) + '" rx="10" class="ts-paper"/>';
      gBg.innerHTML = o;
    }
    var YT = [10, 30, 100, 300, 1000, 3000];
    function drawAx(){
      if(G.plain){ gAx.innerHTML = ''; return; }
      var o = '', i, step = (G.y1 - G.y0) < 190 ? 2 : 1;
      for(i = 0; i < YT.length; i += step){
        var y = yo(YT[i]);
        o += '<path class="ts-gr" d="M' + f1(G.x0) + ' ' + f1(y) + 'H' + f1(G.x1) + '"/>' + tx(G.x0 - 7, y + 5, X.com(YT[i]), 'ts-tk', 'end');
      }
      for(i = 0; i <= 14; i++)
        o += '<path class="ts-gr' + (i % 2 ? ' is-half' : '') + '" d="M' + f1(xo(i * 12)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>' +
          (i % 2 ? '' : tx(xo(i * 12), G.y1 + 18, d0(i / 2), 'ts-tk', 'middle'));
      o += '<path class="ts-axl" d="M' + f1(G.x0) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + 'H' + f1(G.x1) + '"/>' +
        tx((G.x0 + G.x1) / 2, G.y1 + (G.wide ? 37 : 34), 'days', 'ts-tt', 'middle') +
        '<text class="ts-tt" text-anchor="middle" transform="translate(' + f1(G.P[0] + (G.wide ? 15 : 12)) + ' ' + f1((G.y0 + G.y1) / 2) + ') rotate(-90)">' +
        (G.wide ? 'copies of the IL-2 message' : 'IL-2 message') + '</text>';
      // the two steady numbers the course notes work out
      var a = X.steady(P.P1, P.H1), b = X.steady(P.P2, P.H2);
      o += '<path class="ts-ref" d="M' + f1(G.x0) + ' ' + f1(yo(a)) + 'H' + f1(G.x1) + '"/>' + tx(G.x1 - 4, yo(a) - 6, 'signal 1 alone: ' + X.com(a), 'ts-en is-ref', 'end') +
        '<path class="ts-ref" d="M' + f1(G.x0) + ' ' + f1(yo(b)) + 'H' + f1(G.x1) + '"/>' + tx(G.x1 - 4, yo(b) - 6, 'with CD28: ' + X.com(b), 'ts-en is-ref', 'end');
      gAx.innerHTML = o;
    }

    /* ================================================================ what is true right now */
    var lastDraw = '';
    function render(){
      if(!G || !D) return;
      cur = X.at(D, st.t);
      var sig = st.t + '|' + JSON.stringify(optOf());
      if(sig !== lastDraw) lastDraw = sig;
      if(G.plain){ gCv.innerHTML = drawQ(S.q.p); aria(); return; }
      var o = '', i, d = '', TT = Math.round(st.t);
      for(i = 0; i <= TT; i += 1){
        var v = X.at(D, i).il2;
        d += (i ? 'L' : 'M') + f1(xo(i)) + ' ' + f1(yo(Math.max(v, 10)));
      }
      o += '<path class="ts-line" d="' + d + '"/>';
      // what happened, and when
      var rows = [];
      if(D.anergy != null && D.anergy <= st.t) rows.push([D.anergy, 'silenced', 'is-bad']);
      if(D.start != null && D.start <= st.t) rows.push([D.start, G.wide ? 'it starts' : 'starts', 'is-go']);
      if(D.ctla != null && D.ctla <= st.t) rows.push([D.ctla, 'CTLA-4 is up', 'is-brake']);
      rows.sort(function(a, b){ return a[0] - b[0]; });
      var lastX = -999, row = 0;
      rows.forEach(function(q){
        var x = xo(q[0]);
        row = x - lastX < 110 ? row + 1 : 0; lastX = x;
        o += mark(q[0], q[1], q[2], row);
      });
      o += '<path class="ts-now" d="M' + f1(xo(st.t)) + ' ' + f1(G.y0) + 'V' + f1(G.y1) + '"/>';
      o += '<circle class="ts-dot" cx="' + f1(xo(st.t)) + '" cy="' + f1(yo(Math.max(cur.il2, 10))) + '" r="5.5"/>';
      o += tx((G.x0 + G.x1) / 2, G.P[1] + 18, 'the IL-2 message in this T cell', 'ts-tt', 'middle');
      gCv.innerHTML = o;
      paintKey(); hT.place(); if(cue.active()) cue.place();
      if(!S.q) paintCause();
      aria();
    }
    function mark(t, name, cls, row){
      return '<path class="ts-ev ' + cls + '" d="M' + f1(xo(t)) + ' ' + f1(G.y0 - 2) + 'V' + f1(G.y1) + '"/>' +
        tx(clamp(xo(t), G.x0 + 42, G.x1 - 42), G.y0 + 14 + (row || 0) * 18, name, 'ts-en ' + cls, 'middle');
    }
    function dayWord(t){ return t < 48 ? 'hour ' + d0(t) : 'day ' + X.num(t / 24, t % 24 ? 1 : 0); }
    function paintKey(){
      key.innerHTML = '<span class="is-pep">peptide</span><span class="is-b7">B7</span><span class="is-cd28">CD28</span>' +
        '<span class="is-ctla">CTLA-4</span><span class="is-il2">IL-2</span>' + (st.tissue === 'tumour' ? '<span class="is-pd">PD-L1</span>' : '');
    }
    function paintCause(){
      var t = st.t;
      if(cur.silenced) return cause.say('The dendritic cell had sensed nothing, so there was [[b7|no B7]] for [[cd28|CD28]] to read. Signal 1 came alone, and by hour ' +
        d0(D.anergy) + ' this T cell was silenced' + (D.later != null && t >= D.later ? ': the fully alarmed cell that arrived on hour ' + d0(D.later) + ' gets no answer out of it.' : '. A later meeting with both signals will get nothing out of it.'));
      if(D.start == null) return cause.say('Nothing is read here: no peptide this receptor fits.');
      if(t < D.start) return cause.say('The dendritic cell shows the [[pep|peptide]] and has [[b7|B7]] up. Press Play, or drag the time, and watch what the T cell does.');
      if(st.tissue === 'tumour' && cur.state === 'effector')
        return cause.say('The effector cells reached the tumour, which shows [[pd|PD-L1]]' + (st.blocker ? ', but the PD-1 blocker takes that brake off: the tumour cell is cleared on ' + dayWord(X.killTime(D)) + '.' :
          ': PD-1 damps them, and by the end of the week the tumour cell is still there.'));
      if(D.ctla != null && t >= D.ctla)
        return cause.say('[[ctla|CTLA-4]] reached the surface on hour ' + d0(D.ctla) + ' and is taking B7 off the dendritic cell, so [[cd28|CD28]] is down to ' +
          X.pc(cur.occ28) + ' filled and the IL-2 message has fallen to ' + X.com(cur.il2) + ' copies.');
      if(cur.work >= 1) return cause.say('The effectors cleared the tissue cell on ' + dayWord(X.killTime(D)) +
        ', although it never showed any [[b7|B7]] at all. The two signal check is made once, at the start: after that, signal 1 is enough.');
      return cause.say('Both signals: the [[pep|peptide]] fits and [[b7|B7]] is up, so the cell is making ' + X.com(cur.il2) +
        ' copies of the [[il2|IL-2]] message, twelve times what signal 1 alone gives, and there are ' + X.com(cur.n) + ' of it by ' + dayWord(t) + '.');
    }
    function aria(){
      var t;
      if(S.q) t = qAria(S.q.p);
      else t = 'A lymph node paracortex: a dendritic cell on the left showing peptide and ' + (cur.free > 0.5 ? 'B7' : 'no B7') +
        ', one T cell in the middle and a ' + (st.tissue === 'tumour' ? 'tumour' : 'tissue') + ' cell on the right showing the same peptide. Beside it, the IL-2 message in that T cell over a week. At ' +
        dayWord(st.t) + ' there are ' + X.com(cur.il2) + ' copies and ' + X.com(cur.n) + ' T cells' + (cur.silenced ? '; the cell has been silenced' : '') + '.';
      svg.setAttribute('aria-label', t);
    }

    /* ================================================================ the cells, drawn live */
    var clk = 0, INK = '#1F2A33', PAPER = '#FFFFFF', FONT = 'sans-serif';
    function themeIn(){ var cs = getComputedStyle(scene); INK = (cs.getPropertyValue('--ts-ink') || INK).trim(); PAPER = (cs.getPropertyValue('--ts-paper') || PAPER).trim(); FONT = cs.fontFamily || FONT; }
    function cellBody(c, x, y, r, col, edge2){
      var g = c.createRadialGradient(x - r * 0.3, y - r * 0.34, r * 0.1, x, y, r);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.45, col); g.addColorStop(1, edge2);
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill();
      c.lineWidth = Math.max(1.3, r * 0.08); c.strokeStyle = edge2; c.stroke();
      c.beginPath(); c.arc(x + r * 0.16, y + r * 0.12, r * 0.34, 0, 7); c.fillStyle = 'rgba(30,50,60,.22)'; c.fill();
    }
    /* a molecule standing on a membrane: a stalk with a head, pointing out along `a` */
    function stick(c, x, y, a, len, col, head){
      c.save(); c.translate(x, y); c.rotate(a);
      c.strokeStyle = col; c.lineWidth = Math.max(1.6, len * 0.22); c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len); c.stroke();
      c.fillStyle = col;
      if(head === 'fork'){ c.lineWidth = Math.max(1.4, len * 0.18);
        c.beginPath(); c.moveTo(0, -len); c.lineTo(-len * 0.34, -len * 1.34); c.moveTo(0, -len); c.lineTo(len * 0.34, -len * 1.34); c.stroke(); }
      else if(head === 'bar'){ c.fillRect(-len * 0.36, -len * 1.4, len * 0.72, len * 0.4); }
      else { c.beginPath(); c.arc(0, -len * 1.2, len * 0.34, 0, 7); c.fill(); }
      c.restore();
    }
    function ring(c, x, y, r, n, from, to, draw){
      for(var i = 0; i < n; i++){
        var a = mix(from, to, n === 1 ? 0.5 : i / (n - 1));
        draw(x + Math.cos(a) * r, y + Math.sin(a) * r, a + Math.PI / 2, i);
      }
    }
    var FC = FX.canvas(field, { cls: 'ts-fc', step: function(dt){ clk += dt * 0.6; },
      draw: function(c, w, h, tt, dt){
        if(!cur || !G || G.plain || !w || !h) return;
        var still = K.reduced();
        if(!still) clk += dt * 0.6;
        var mid = h * 0.52, R = clamp(Math.min(w * 0.12, h * 0.28), 26, 74);
        var dx = w * 0.2, tx2 = w * 0.5, sx = w * 0.82;
        var breathe = still ? 0 : Math.sin(clk * 1.2) * R * 0.02;
        // ---- the dendritic cell, with its veils
        var i;
        c.save();
        for(i = 0; i < 9; i++){
          var a = i / 9 * 6.283 + (still ? 0 : Math.sin(clk * 0.7 + i) * 0.06), L = R * (1.25 + rnd(i, 11) * 0.5);
          c.beginPath(); c.moveTo(dx, mid);
          c.quadraticCurveTo(dx + Math.cos(a + 0.4) * L * 0.7, mid + Math.sin(a + 0.4) * L * 0.7, dx + Math.cos(a) * L, mid + Math.sin(a) * L);
          c.quadraticCurveTo(dx + Math.cos(a - 0.4) * L * 0.7, mid + Math.sin(a - 0.4) * L * 0.7, dx, mid);
          c.fillStyle = 'rgba(214,180,138,.55)'; c.fill();
        }
        c.restore();
        cellBody(c, dx, mid, R, C.dc, '#A8814E');
        // peptide on MHC, always there; B7 only when it has sensed something
        ring(c, dx, mid, R, 5, -2.5, -0.65, function(px, py, pa){ stick(c, px, py, pa, R * 0.22, C.pep, 'fork'); });
        var nb7 = Math.round(clamp(Math.log10(cur.free / 0.01) / 3, 0, 1) * 7);
        ring(c, dx, mid, R, nb7, -0.45, 1.1, function(px, py, pa){ stick(c, px, py, pa, R * 0.24, C.b7, 'bar'); });
        // ---- the T cell (and its clone)
        var grown = clamp(Math.log2(Math.max(cur.n, 1)) / 11, 0, 1), tr = R * (0.64 + grown * 0.16) + breathe;
        // the clone stays a cluster around its own cell, so it never covers the two cells it is reading
        var extra = cur.n < 8 ? Math.max(0, Math.round(cur.n) - 1) : 7;
        for(i = 0; i < extra; i++){
          var ea = -1.3 + i / Math.max(1, extra) * 6.283 + (still ? 0 : clk * 0.08), er = tr * (1.25 + (i % 2) * 0.34);
          cellBody(c, tx2 + Math.cos(ea) * er * 0.78, mid + Math.sin(ea) * er, tr * 0.52, C.tcell, '#3F8D74');
        }
        cellBody(c, tx2, mid, tr, cur.silenced ? '#D8DEE2' : C.tcell, cur.silenced ? '#8A9AA4' : '#2F7D63');
        ring(c, tx2, mid, tr, 4, 2.6, 3.9, function(px, py, pa){ stick(c, px, py, pa, tr * 0.2, C.cd28, 'round'); });
        if(cur.occCt > 0) ring(c, tx2, mid, tr, 3, 4.1, 5.0, function(px, py, pa){ stick(c, px, py, pa, tr * 0.2, C.ctla, 'round'); });
        // the contact between them: peptide read, and B7 held or taken
        c.save(); c.strokeStyle = 'rgba(40,70,80,.3)'; c.lineWidth = 2; c.setLineDash([5, 5]);
        c.beginPath(); c.moveTo(dx + R, mid); c.lineTo(tx2 - tr, mid); c.stroke(); c.setLineDash([]); c.restore();
        if(cur.silenced){
          c.strokeStyle = C.ctla; c.lineWidth = Math.max(3, tr * 0.1); c.lineCap = 'round';
          c.beginPath(); c.moveTo(tx2 - tr * 0.5, mid - tr * 0.5); c.lineTo(tx2 + tr * 0.5, mid + tr * 0.5);
          c.moveTo(tx2 + tr * 0.5, mid - tr * 0.5); c.lineTo(tx2 - tr * 0.5, mid + tr * 0.5); c.stroke();
        }
        // IL-2 going out, as many dots as the message is high
        var nil = Math.round(clamp(Math.log10(Math.max(cur.il2, 1)) / 3.3, 0, 1) * 14);
        for(i = 0; i < nil; i++){
          var k = frac((still ? 0.4 : clk * 0.5) + rnd(i, 21)), aa = rnd(i, 22) * 6.283;
          c.globalAlpha = 0.9 * (1 - k); c.fillStyle = C.il2;
          c.beginPath(); c.arc(tx2 + Math.cos(aa) * tr * (1 + k * 1.3), mid + Math.sin(aa) * tr * (1 + k * 1.3), Math.max(1.6, tr * 0.075), 0, 7); c.fill();
          c.globalAlpha = 1;
        }
        // ---- the tissue cell, or the tumour cell
        var sr = R * 0.78, tum = st.tissue === 'tumour', sy = mid + R * 0.2, cleared = cur.work >= 1;
        c.save();
        if(cleared){
          // the cell is gone: its outline is left, broken, where it was
          c.globalAlpha = 0.5; c.setLineDash([7, 6]); c.lineWidth = 3; c.strokeStyle = tum ? '#7A569C' : '#C28D6A';
          c.beginPath(); c.arc(sx, sy, sr, 0, 7); c.stroke(); c.setLineDash([]);
          var nb = 7;
          for(i = 0; i < nb; i++){
            var ba2 = i / nb * 6.283 + (still ? 0 : clk * 0.2), bd = sr * (1.25 + (i % 3) * 0.2);
            c.beginPath(); c.arc(sx + Math.cos(ba2) * bd, sy + Math.sin(ba2) * bd * 0.8, sr * 0.1, 0, 7);
            c.fillStyle = tum ? C.tumour : C.tissue; c.fill();
          }
          c.globalAlpha = 1;
        } else {
          cellBody(c, sx, sy, sr, tum ? C.tumour : C.tissue, tum ? '#7A569C' : '#C28D6A');
          ring(c, sx, sy, sr, 3, -2.9, -1.9, function(px, py, pa){ stick(c, px, py, pa, sr * 0.22, C.pep, 'fork'); });
          if(cur.pdl1 > 0.05) ring(c, sx, sy, sr, Math.round(1 + cur.pdl1 * 3), -1.7, -0.5, function(px, py, pa){ stick(c, px, py, pa, sr * 0.22, C.pd, 'bar'); });
        }
        c.restore();
        // the effectors that reached it
        if(cur.state === 'effector'){
          var en = Math.min(3, 1 + Math.floor(cur.work * 3));
          for(i = 0; i < en; i++){
            var ex = sx - sr * (1.15 + i * 0.22), ey = sy + (i - 1) * sr * 0.85;
            cellBody(c, ex, ey, tr * 0.5, C.tcell, '#2F7D63');
            if(cur.pdl1 > 0.05 && !st.blocker){
              c.strokeStyle = C.pd; c.lineWidth = 2.4; c.setLineDash([4, 4]);
              c.beginPath(); c.moveTo(ex + tr * 0.5, ey); c.lineTo(sx - sr, sy); c.stroke(); c.setLineDash([]);
            }
          }
          if(st.blocker && cur.pdl1 > 0.05){
            // the blocker: a Y sitting on PD-1
            for(i = 0; i < 2; i++) stick(c, sx - sr * (1.2 + i * 0.22) + tr * 0.5, sy + (i - 0.5) * sr * 0.85, 1.57, tr * 0.3, '#334155', 'fork');
          }
        }
        // ---- the three names, on theme pills over the crowd
        var two = G.wide;
        var names = [[dx, two ? 'Dendritic cell' : 'Dendritic', cur.free > 0.5 ? 'it has sensed a microbe' : 'it has sensed nothing'],
          [tx2, 'T cell', cur.silenced ? 'silenced' : cur.n >= 2 ? X.com(cur.n) + ' of them now' : 'naive, waiting'],
          [sx, two ? (tum ? 'Tumour cell' : 'Tissue cell') : (tum ? 'Tumour' : 'Tissue'), cleared ? 'cleared on ' + dayWord(X.killTime(D)) : 'shows the same peptide']];
        names.forEach(function(z){
          var ty = Math.min(h - 26, mid + R * 1.5 + 22), pad = 7;
          var f1s = two ? 13 : 11.5, f2s = 11.5;
          c.font = '900 ' + f1s + 'px ' + FONT; var w1 = c.measureText(z[1]).width;
          c.font = '700 ' + f2s + 'px ' + FONT; var w2 = two ? c.measureText(z[2]).width : 0, ww = Math.max(w1, w2) + pad * 2;
          var zx = clamp(z[0], ww / 2 + 2, w - ww / 2 - 2), ph = two ? 32 : 21;
          c.fillStyle = PAPER; c.globalAlpha = 0.88;
          if(c.roundRect){ c.beginPath(); c.roundRect(zx - ww / 2, ty - 13, ww, ph, 10); c.fill(); } else c.fillRect(zx - ww / 2, ty - 13, ww, ph);
          c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillStyle = INK; c.font = '900 ' + f1s + 'px ' + FONT; c.fillText(z[1], zx, ty);
          if(two){ c.globalAlpha = 0.8; c.font = '700 ' + f2s + 'px ' + FONT; c.fillText(z[2], zx, ty + 14); c.globalAlpha = 1; }
        });
      } });

    /* ================================================================ the controls */
    var kA = K.drag(layer, { key: 'imm-ts-a', label: 'How much microbe the dendritic cell has sensed', min: 0, max: ALARM, step: 1,
      value: EX.alarm, track: [0, 0, 1, 0], chip: false, tagSide: 'down',
      valuetext: function(v){ return alarmWord(v) + ', B7 at ' + X.num(X.b7Of(v / ALARM), 2) + ' micromolar'; },
      tag: function(v){ return shortWord(v) + (G && !G.wide ? '' : ': B7 ' + X.num(X.b7Of(v / ALARM), 2) + ' \u00b5M'); },
      onInput: function(v){ st.alarm = v; PRESET = matchPreset(); cue.hide(true); tour.did('alarm');
        if(G && G.track) kA.place(G.track, tagSide());
        build(); paintCtl(); render(); refLater(); },
      onEnd: function(){ say(cause.text()); } });
    function tagSide(){ return st.alarm > ALARM * 0.78 ? 'left' : st.alarm < ALARM * 0.22 ? 'right' : 'down'; }
    function alarmWord(v){ return v < 12 ? 'it has sensed nothing' : v < 40 ? 'it has sensed a trace' : v < 75 ? 'it has sensed some' : 'it has clearly sensed a microbe'; }
    function shortWord(v){ return v < 12 ? 'nothing sensed' : v < 40 ? 'a trace' : v < 75 ? 'some' : 'a microbe'; }
    var hT = K.handle(layer, { key: 'imm-ts-t', label: 'Time', value: 0, min: 0, max: END, step: 1, chip: false,
      at: function(v){ return G && D ? [xo(v), yo(Math.max(X.at(D, v).il2, 10))] : [0, 0]; },
      pick: function(x){ return Math.round(tOf(x)); },
      bounds: function(){ return G ? [G.P[0], G.P[1], G.P[0] + G.P[2], G.P[1] + G.P[3]] : [0, 0, 9999, 9999]; },
      tag: function(v){ return dayWord(v); }, tagSide: function(v){ return v > END * 0.7 ? 'left' : 'up'; },
      valuetext: function(v){ var a = D ? X.at(D, v) : null; return dayWord(v) + (a ? ', ' + X.com(a.il2) + ' copies of the IL-2 message' : ''); },
      onStart: function(){ play.stop(); cue.hide(true); },
      onInput: function(v){ st.t = v; tour.did('time'); render(); },
      onEnd: function(){ say(cause.text()); refLater(); } });
    svg.addEventListener('pointerdown', function(e){
      if(!G || S.q || G.plain) return;
      var r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if(x < G.P[0] || x > G.P[0] + G.P[2] || y < G.P[1] || y > G.P[1] + G.P[3]) return;
      hT.grab(e);
    });
    var play = K.player({ min: 0, max: END, speed: 26, labels: { play: 'Play the week', again: 'Run it again' },
      get: function(){ return st.t; },
      set: function(v){ st.t = clamp(Math.round(v), 0, END); hT.value(st.t); render(); },
      stops: function(){ var a = [], i; for(i = 0; i <= 7; i++) a.push(i * 24); return a; },
      hold: 0.3,
      before: function(){ cue.hide(true); tour.did('time'); return true; },
      onEnd: function(){ takeaway(); say(cause.text()); } });
    play.el.classList.add('ts-play');
    function takeaway(){
      var e = X.at(D, END);
      if(e.silenced) return cause.take('Signal 1 without signal 2 is not nothing: this T cell was silenced, and a week later a dendritic cell with both signals still gets no IL-2 out of it. That is how a T cell the thymus missed is held back.');
      if(D.start == null) return cause.take('Nothing here fits this T cell\u2019s receptor, so nothing happened at all.');
      if(st.tissue === 'tumour') return cause.take(st.blocker
        ? 'The same cells, with the PD-1 brake blocked: they cleared the tumour cell on ' + dayWord(X.killTime(D)) + '. A blocked brake helps only because T cells were already pushing.'
        : 'The cells started properly and reached the tumour, but PD-L1 there holds them back, and the tumour cell is still there at the end of the week.');
      if(st.tissue !== 'tumour' && X.killTime(D) != null) return cause.take('Both signals, and the whole week: ' + X.com(X.steady(P.P1, P.H1)) +
        ' copies of the IL-2 message became ' + X.com(X.steady(P.P2, P.H2)) + ', the clone reached ' + X.com(X.peakN(D)) +
        ' cells by day 5, CTLA-4 brought the message down again, and the effectors cleared a tissue cell that never showed any B7.');
      if(!st.ctla4) return cause.take('With no CTLA-4 the IL-2 message stays at ' + X.com(e.il2) + ' copies all week. The brake is what normally brings it down, by taking B7 off the other cell.');
      return cause.take('Both signals: ' + X.com(X.steady(P.P1, P.H1)) + ' copies of the IL-2 message became ' + X.com(X.steady(P.P2, P.H2)) +
        ', the cell divided to ' + X.com(X.peakN(D)) + ' by day 5, and then CTLA-4 took the B7 away and brought it down again.');
    }

    /* ---- the first cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'imm-ts', text: 'Drag: sensed a microbe?', side: 'above',
      at: function(){ return G ? [mix(G.track[0], G.track[2], st.alarm / ALARM), G.track[1]] : [0, 0]; } });
    var tour = K.tour({ key: 'imm-ts', label: 'Show me how', steps: [
      { id: 'alarm', text: 'Drag how much microbe the dendritic cell has sensed. Watch its surface: the orange B7 appears only when it has sensed something.', target: function(){ return kA.el; } },
      { id: 'time', text: 'Press Play, or drag the point on the graph, to run the week: IL-2, the clone, and the brakes that come later.', target: function(){ return play.el; } },
      { id: 'preset', text: 'The six cases include the one that matters most: signal 1 alone, and then both signals two days later.', target: function(){ return pre; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }

    var ref = el('div', 'ts-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 160); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">What the picture shows</h3>' +
        '<p>The paracortex of a lymph node, where naive T cells meet dendritic cells. On the left a dendritic cell with its veils: violet forks are peptide on MHC (signal 1) and orange bars are CD80 and CD86, the B7 molecules it puts up only once its pattern recognition receptors have sensed a microbe (signal 2). In the middle one naive T cell: green knobs are CD28, red knobs are CTLA-4 once it reaches the surface, and the blue dots are IL-2 leaving the cell. On the right a tissue cell, or a tumour cell, showing the same peptide and never any B7; purple bars on it are PD-L1.</p>' +
        '<p>The graph is the number of copies of the IL-2 message inside that T cell, hour by hour for a week, with the two steady numbers the course notes work out drawn as faint lines: ' +
        X.com(X.steady(P.P1, P.H1)) + ' copies on signal 1 alone, and ' + X.com(X.steady(P.P2, P.H2)) + ' once CD28 is in.</p>' +
        '<h3 class="ls-title-l">What the model does</h3>' +
        T.dataTable(['Step', 'What the model does'], [
          ['Read signal 1', 'the peptide has to fit: below that nothing is read at all'],
          ['Read signal 2', 'the share of CD28 that is filled is L / (L + 4 \u00b5M), where L is the B7 on the other cell'],
          ['Decide', 'the cell starts only if both clear their thresholds inside one contact of ' + P.WIN + ' hours'],
          ['Signal 1 alone', 'the cell is silenced: it makes no IL-2 afterwards, even when both signals come'],
          ['IL-2', 'copies = production \u00d7 half-life / 0.693, with both rising as CD28 fills'],
          ['CTLA-4', 'reaches the surface a day after the start and takes B7 off the other cell, so CD28 empties'],
          ['PD-1', 'the tissue the effectors reach shows PD-L1, which slows the killing; a blocker takes that off']], 'The model, step by step') +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul class="ls-ul">' +
        '<li>The two signal rule, what CD28 adds, and the IL-2 worked problem (200 copies an hour with a half-life of 0.5 hours against 600 an hour with 2 hours, so ' +
        X.com(X.steady(P.P1, P.H1)) + ' copies against ' + X.com(X.steady(P.P2, P.H2)) + ', a rise of twelve times): the course notes, <i>Costimulation and CD28</i>. Signal 1 alone silencing a T cell is Jenkins and Schwartz, 1987, in the same notes.</li>' +
        '<li>CTLA-4 reaching the surface a day or more after activation, binding the same two molecules about ten times more tightly, and pulling CD80 and CD86 off the other cell; PD-1 bringing a phosphatase, and interferon gamma raising PD-L1 on tissue: the course notes, <i>CTLA-4, PD-1 and anergy</i>.</li>' +
        '<li>The two Kd values the tool computes with were measured by surface plasmon resonance at 37 °C: soluble CD80 bound CTLA-4 with a Kd of 0.42 \u00b5M and CD28 with 4 \u00b5M. van der Merwe, Bodian, Daenke, Linsley and Davis, <i>CD80 (B7-1) binds both CD28 and CTLA-4 with a low affinity and very fast kinetics</i>, Journal of Experimental Medicine 1997;185(3):393.</li>' +
        '<li>Checkpoint inhibitors, with their first approvals in the United States: ipilimumab (CTLA-4) in 2011, pembrolizumab and nivolumab (PD-1) in 2014, atezolizumab (PD-L1) in 2016, and relatlimab (LAG-3) with nivolumab in 2022: the course notes, <i>Checkpoint inhibitors</i>. What raises the odds that a blocker helps, and what a broken beta-2 microglobulin gene does, are from the same notes.</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3>' +
        '<p>One T cell, one dendritic cell and one tissue cell, with no signal 3: which kind of effector the cell becomes is its own topic. The thresholds, how fast CTLA-4 takes B7 away, the division time, the size of the contraction and how much a PD-1 blocker gives back are chosen for this tool, not measured, and they set how steep the picture is, not which way it goes. Real responses differ widely between people and between microbes.</p>' +
        '<p>Every T cell, tumour and patient in this tool is invented. Nothing here is about any real person, no dose or treatment is given, and none of it is medical advice: what a person should be given, and when, is a question for a doctor.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ the pictures a question gets */
    function cellSvg(x, y, r, fill, stroke, label, cls){
      var o = '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + f1(Math.max(1.4, r * 0.09)) + '"/>' +
        '<circle cx="' + f1(x + r * 0.18) + '" cy="' + f1(y + r * 0.12) + '" r="' + f1(r * 0.32) + '" fill="#23323A" opacity=".2"/>';
      if(label) o += tx(x, y + r + 22, label, 'ts-en ' + (cls || ''), 'middle');
      return o;
    }
    function stickSvg(x, y, a, len, col, head){
      var ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, o = '';
      o += '<path d="M' + f1(x) + ' ' + f1(y) + 'L' + f1(ex) + ' ' + f1(ey) + '" stroke="' + col + '" stroke-width="' + f1(Math.max(2, len * 0.2)) + '" stroke-linecap="round" fill="none"/>';
      if(head === 'fork') o += '<path d="M' + f1(ex) + ' ' + f1(ey) + 'l' + f1(Math.cos(a - 0.9) * len * 0.5) + ' ' + f1(Math.sin(a - 0.9) * len * 0.5) +
        'M' + f1(ex) + ' ' + f1(ey) + 'l' + f1(Math.cos(a + 0.9) * len * 0.5) + ' ' + f1(Math.sin(a + 0.9) * len * 0.5) + '" stroke="' + col + '" stroke-width="' + f1(Math.max(1.8, len * 0.17)) + '" stroke-linecap="round" fill="none"/>';
      else if(head === 'bar') o += '<rect x="' + f1(ex - len * 0.3) + '" y="' + f1(ey - len * 0.22) + '" width="' + f1(len * 0.6) + '" height="' + f1(len * 0.44) + '" rx="2" fill="' + col + '"/>';
      else o += '<circle cx="' + f1(ex) + '" cy="' + f1(ey) + '" r="' + f1(len * 0.3) + '" fill="' + col + '"/>';
      return o;
    }
    function drawMeeting(p){
      // two cells facing each other, with only the molecules the question gives
      var y = (G.y0 + G.y1) / 2, w = G.x1 - G.x0, r = clamp(Math.min(w * 0.14, (G.y1 - G.y0) * 0.3), 30, 96);
      var ax = G.x0 + w * 0.28, bx = G.x1 - w * 0.28, i, o = '';
      var showB7 = p.type === 'cases' ? p.kind === 'dc' : true;
      var leftName = p.type === 'cases' ? ({ self: 'A tissue cell', dc: 'A dendritic cell that has sensed a microbe', effector: 'An infected tissue cell', quiet: 'A dendritic cell that has sensed nothing' })[p.kind] : 'A dendritic cell';
      var rightName = p.type === 'cases' && p.kind === 'effector' ? 'An effector T cell' : 'A naive T cell';
      o += cellSvg(ax, y, r, p.type === 'cases' && (p.kind === 'self' || p.kind === 'effector') ? C.tissue : C.dc,
        p.type === 'cases' && (p.kind === 'self' || p.kind === 'effector') ? '#C28D6A' : '#A8814E', '', '');
      for(i = 0; i < 3; i++) o += stickSvg(ax + r, y + (i - 1) * r * 0.42, 0, r * 0.26, C.pep, 'fork');
      if(showB7) for(i = 0; i < 2; i++) o += stickSvg(ax + r * 0.92, y + (i ? 1 : -1) * r * 0.78, i ? 0.7 : -0.7, r * 0.26, C.b7, 'bar');
      o += cellSvg(bx, y, r * 0.86, C.tcell, '#2F7D63', '', '');
      for(i = 0; i < 3; i++) o += stickSvg(bx - r * 0.86, y + (i - 1) * r * 0.36, Math.PI, r * 0.24, C.pep, 'fork');
      if(showB7) for(i = 0; i < 2; i++) o += stickSvg(bx - r * 0.8, y + (i ? 1 : -1) * r * 0.66, Math.PI + (i ? -0.7 : 0.7), r * 0.24, C.cd28, 'round');
      o += tx(ax, y + r + 26, leftName, 'ts-en', 'middle') + tx(bx, y + r + 26, rightName, 'ts-en', 'middle');
      o += tx((ax + bx) / 2, G.y0 + 10, 'one contact, as the question describes it', 'ts-tt', 'middle');
      o += tx((ax + bx) / 2, y - r - 18, 'what is on these two surfaces decides it', 'ts-zs', 'middle');
      return o;
    }
    function drawCompete(p){
      // the contact itself, with the two receptors reaching for the same ligand: no curve, so no answer is given away
      var y = (G.y0 + G.y1) / 2, w = G.x1 - G.x0, r = clamp(Math.min(w * 0.14, (G.y1 - G.y0) * 0.3), 30, 96);
      var ax = G.x0 + w * 0.26, bx = G.x1 - w * 0.3, i, o = '';
      var L = p.which === 'drop' ? p.L2 : p.L, n = clamp(Math.round(1 + 2.2 * (Math.log10(L) + 2)), 1, 8);
      o += cellSvg(ax, y, r, C.dc, '#A8814E', '', '');
      for(i = 0; i < n; i++) o += stickSvg(ax + Math.cos((i - (n - 1) / 2) * 0.34) * r, y + Math.sin((i - (n - 1) / 2) * 0.34) * r, (i - (n - 1) / 2) * 0.34, r * 0.26, C.b7, 'bar');
      o += cellSvg(bx, y, r * 0.9, C.tcell, '#2F7D63', '', '');
      for(i = 0; i < 3; i++) o += stickSvg(bx - Math.cos((i - 1) * 0.3) * r * 0.9, y + Math.sin((i - 1) * 0.3) * r * 0.9 - r * 0.5, Math.PI + (i - 1) * 0.3, r * 0.24, C.cd28, 'round');
      for(i = 0; i < 3; i++) o += stickSvg(bx - Math.cos((i - 1) * 0.3) * r * 0.9, y + Math.sin((i - 1) * 0.3) * r * 0.9 + r * 0.5, Math.PI + (i - 1) * 0.3, r * 0.24, C.ctla, 'round');
      o += tx(ax, y + r + 26, 'the dendritic cell', 'ts-en', 'middle') + tx(bx, y + r + 26, 'the T cell', 'ts-en', 'middle');
      o += tx(bx + r * 1.1, y - r * 0.45, 'CD28, Kd 4 \u00b5M', 'ts-en is-cd28', 'start') + tx(bx + r * 1.1, y + r * 0.6, 'CTLA-4, Kd ' + X.num(P.KDCT, 2) + ' \u00b5M', 'ts-en is-ctla', 'start');
      o += tx((ax + bx) / 2, G.y0 + 10, p.which === 'drop' ? 'CD80 has fallen from ' + X.num(p.L, 2) + ' to ' + X.num(p.L2, 2) + ' \u00b5M' : 'CD80 on the dendritic cell: ' + X.num(p.L, 2) + ' \u00b5M', 'ts-tt', 'middle');
      o += tx((ax + bx) / 2, G.y1 - 8, 'both receptors reach for the same two molecules', 'ts-zs', 'middle');
      return o;
    }
    function drawIl2(p){
      // two jars: made per hour, and how long each copy lasts
      var o = '', w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2, cols = [G.x0 + w * 0.3, G.x1 - w * 0.3];
      [[0, 'signal 1 alone', p.p1, p.h1], [1, 'with CD28', p.p2, p.h2]].forEach(function(q){
        var x = cols[q[0]], r = clamp(Math.min(w * 0.13, (G.y1 - G.y0) * 0.26), 30, 88);
        o += cellSvg(x, y, r, C.tcell, '#2F7D63', '', '');
        // the dots are how many copies an hour, and the bar under the cell is how long one lasts
        var n = clamp(Math.round(q[2] / 50), 2, 16), i;
        for(i = 0; i < n; i++){
          var a = -2.5 + i / Math.max(1, n - 1) * 2.2;
          o += '<circle cx="' + f1(x + Math.cos(a) * r * 1.3) + '" cy="' + f1(y + Math.sin(a) * r * 1.3) + '" r="' + f1(Math.max(3, r * 0.09)) + '" fill="' + C.il2 + '"/>';
        }
        var bw = r * 0.5 * q[3] * 2;
        o += '<rect x="' + f1(x - bw / 2) + '" y="' + f1(y + r + 34) + '" width="' + f1(bw) + '" height="9" rx="4" fill="' + C.il2 + '" opacity=".55"/>';
        if(q[0]) for(i = 0; i < 2; i++) o += stickSvg(x - r * 0.9, y + (i ? 1 : -1) * r * 0.6, Math.PI + (i ? -0.7 : 0.7), r * 0.24, C.cd28, 'round');
        o += tx(x, y + r + 24, q[1], 'ts-en', 'middle') +
          tx(x, y + r + 60, X.com(q[2]) + ' copies an hour, each lasting ' + X.num(q[3], 2) + ' h', 'ts-zs', 'middle');
      });
      o += tx((G.x0 + G.x1) / 2, G.y0 + 10, 'the IL-2 message: how fast it is made, and how long a copy lasts', 'ts-tt', 'middle');
      return o;
    }
    function drawTumour(p){
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2, r = clamp(Math.min((G.x1 - G.x0) * 0.13, (G.y1 - G.y0) * 0.28), 30, 88), i;
      o += cellSvg(cx + r * 0.9, y, r, C.tumour, '#7A569C', 'the tumour cell', '');
      if(p.kind !== 'nob2m'){
        for(i = 0; i < 3; i++) o += stickSvg(cx + r * 0.9 - Math.cos((i - 1) * 0.4) * r, y + Math.sin((i - 1) * 0.4) * r, Math.PI + (i - 1) * 0.4, r * 0.26, C.pep, 'fork');
      } else o += tx(cx + r * 0.9, y - r - 22, 'no class I: nothing can be shown', 'ts-en is-bad', 'middle');
      if(p.kind !== 'cold'){
        for(i = 0; i < 2; i++) o += cellSvg(cx - r * (0.9 + i * 0.25), y + (i ? 1 : -1) * r * 0.85, r * 0.52, C.tcell, '#2F7D63', '', '');
        o += tx(cx - r * 1.3, y + r * 1.8, 'T cells are inside', 'ts-zs', 'middle');
        for(i = 0; i < 2; i++) o += stickSvg(cx + r * 0.9 - Math.cos(2.4 + i * 0.5) * r, y + Math.sin(2.4 + i * 0.5) * r, Math.PI + 2.4 + i * 0.5, r * 0.24, C.pd, 'bar');
      } else o += tx(cx - r * 0.9, y, 'no T cells inside', 'ts-en is-bad', 'middle');
      o += tx(cx, G.y0 + 10, 'an invented tumour sample', 'ts-tt', 'middle') +
        tx(cx, G.y1 - 8, p.muts >= 300 ? X.com(p.muts) + ' mutations: plenty of neoantigens' : X.com(p.muts) + ' mutations: few neoantigens', 'ts-zs', 'middle');
      return o;
    }
    function drawQ(p){
      if(p.type === 'il2') return drawIl2(p);
      if(p.type === 'ligand') return drawCompete(p);
      if(p.type === 'tumour') return drawTumour(p);
      return drawMeeting(p);
    }
    function qAria(p){
      if(p.type === 'il2') return 'Two T cells side by side: one on signal 1 alone and one with CD28, each labelled with how fast it makes the IL-2 message and how long a copy lasts.';
      if(p.type === 'ligand') return 'A dendritic cell with CD80 on it facing a T cell that carries both CD28 and CTLA-4, each labelled with its Kd.';
      if(p.type === 'tumour') return 'An invented tumour sample drawn as a tumour cell with or without class I and with or without T cells beside it.';
      return 'Two cells facing each other, with the peptide and any B7 molecules drawn on the surfaces the question describes.';
    }

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'ts-q'), det = el('div', 'ls-drill-det'), pick = null, KEEP = null;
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
      s.done(false, 'quiz'); s.root.classList.remove('ts-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'ts-form'), msg = el('div', 'ts-msg'), sol = el('ol', 'ts-sol'), act = el('div', 'ts-act'), inp = null, opts2 = [], chk = null;
      msg.tabIndex = -1; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'ts-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){
          var b = el('button', 'ts-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts2.push(b);
        });
        form.appendChild(ol);
      } else {
        var row = el('label', 'ts-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer' + (U ? ', in ' + U : '') + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri ts-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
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
        answer(r ? { v: r.value, unit: r.unit } : null);
      });
      function keyText(){ return p.key >= 1000 ? X.com(p.key) : X.num(p.key, p.key % 1 ? 1 : 0); }
      function finish(sh){
        q.done = true; s.root.classList.add('ts-done');
        [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = keyText(); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts2.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' +
          (p.options ? (sh ? ' is marked.' : '.') : ': ' + keyText() + (U ? ' ' + U : '') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'ts-again', function(){ S.q = Z.cur = { p: p, seed: q.seed, done: false, first: null, again: true }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'ts-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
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
      if(quiz){ KEEP = { t: st.t }; if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { s.root.classList.remove('ts-done'); if(KEEP) st.t = KEEP.t; paintCtl(); layout(true); render(); cue.show(); }
      refHtml(); if(user) T.event('immunology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ts-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'A mix of everything' }].concat(X.TYPES),
      onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore',
      onChange: function(v){ if(v !== S.mode) go(v, true); } });
    scene.parentNode.insertBefore(play.el, cause.el);
    build(); paintCtl(); refHtml(); layout(true); render();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z0-9]+)/.exec(location.search);
    if(sd){
      if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); }
      s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]);
    } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); [120, 500, 1000].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(layout, 60); });
    // read by the checks, never by the page
    window.__ts = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; }, cur: function(){ return cur; },
      run: function(){ return D; }, cause: function(){ return cause.text(); }, preset: preset, alarm: function(v){ kA.value(v, true); },
      time: function(t){ st.t = clamp(t, 0, END); hT.value(st.t); render(); },
      problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, mode: function(m){ go(m, true); } };
  });
})();
