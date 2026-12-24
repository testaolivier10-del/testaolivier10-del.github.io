/* Game Theory Lab page (docs/apmicro-spec.md section 6; tools v2: docs/tools-v2-apmicro-game-lab-brief.md).
   Mounts into #app with ApMicroTools.kit2; the model is ApMicroMath.gameLab (assets/tools/math/game-lab.js), the
   content data/tools/game-lab.json (served filtered as assets/tool-data/game-lab.json). ApMicroMatrix computes every
   matrix fact; this file draws.

   EXPLORE: explore() below, one drawn stage with three tabs.
     Matrix      two firms face each other across a street; between them the payoff matrix is a board, each payoff a
                 stack of coins (one coin is 10, a thin coin 5; a payoff below zero is a red stack). Tap a cell: an
                 arrow in a firm's colour runs to the cell that firm would switch to (the arrow method); a cell no
                 arrow leaves is a Nash equilibrium. "Best replies" underlines each firm's better payoff against
                 each choice of the other, one comparison at a time (the underline method); "Joint best" rings the
                 cell with the largest combined payoff. A quiet knob taxes or subsidizes one firm on one strategy.
     Moves first the same game as a tree (who moves first is a switch); "Solve backward" lights the follower's
                 replies, then the leader's pick, and the end; the matrix beside it shows the same payoffs and the
                 Nash equilibrium of the game played at once.
     Cartel      a price-fixing deal (Keep the deal, Keep the deal) with every firm's pull to cheat drawn as arrows;
                 the main knob is a fine a cheater pays its rival: past what cheating adds, the deal holds.
   Nothing is graded here.

   TEST YOURSELF: quiz() below, ApMicroTools.drill over the model's generate() (kinds dominant, nash, best, change,
   sequential, cartel); matrix steps mount ApMicroMatrix on the stage figure, graded by ApMicroGrade.matrix; first
   tries recorded as "game-lab:<context>:<step>" (the old step keys kept); ?seed= and #quiz as before. */
(function(){
  'use strict';
  var T = window.ApMicroTools, M = window.ApMicroMath, X = window.ApMicroMatrix;
  if(!T || !M || !M.gameLab || M.gameLab.stub || !X) return;
  var GL = M.gameLab, esc = T.esc;

  T.mount('game-lab', function(app, data){
    T.kit2(app, { slug: 'game-lab',
      explore: function(host){ return explore(host); },
      quiz: function(host){ quiz(host, data); } });
  });

  function f1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function tx(x, y, t, cls, anchor, size, wt){ return '<text x="' + f1(x) + '" y="' + f1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' style="font-size:' + size + 'px' + (wt ? ';font-weight:' + wt : '') + '">' + esc(t) + '</text>'; }
  function money(v){ return v < 0 ? '−' + (-v) : String(v); }
  function copyP(P){ return P.map(function(r){ return r.map(function(c){ return [c[0], c[1]]; }); }); }
  /* Own reading of a payoff table (ties allowed in Explore, where a knob can make two payoffs equal): a firm switches
     only for a strict gain; a cell is a Nash equilibrium when no firm strictly gains by switching alone. */
  function ownPay(P, p, s, o){ return p === 0 ? P[s][o][0] : P[o][s][1]; }
  function bestSet(P, p, o){ var a = ownPay(P, p, 0, o), b = ownPay(P, p, 1, o); return a > b ? [0] : b > a ? [1] : [0, 1]; }
  function movesAt(P, i, j){
    var out = [], a = 1 - i, b = 1 - j;
    if(P[a][j][0] > P[i][j][0]) out.push({ p: 0, to: [a, j], gain: P[a][j][0] - P[i][j][0], from: P[i][j][0], now: P[a][j][0] });
    if(P[i][b][1] > P[i][j][1]) out.push({ p: 1, to: [i, b], gain: P[i][b][1] - P[i][j][1], from: P[i][j][1], now: P[i][b][1] });
    return out;
  }
  function nashOf(P){ var o = []; for(var i = 0; i < 2; i++) for(var j = 0; j < 2; j++) if(!movesAt(P, i, j).length) o.push([i, j]); return o; }
  function domOf(P, p){ var b0 = bestSet(P, p, 0), b1 = bestSet(P, p, 1); return b0.length === 1 && b1.length === 1 && b0[0] === b1[0] ? b0[0] : null; }
  function jointOf(P){ var best = -1e9, at = []; for(var i = 0; i < 2; i++) for(var j = 0; j < 2; j++){ var v = P[i][j][0] + P[i][j][1]; if(v > best){ best = v; at = [[i, j]]; } else if(v === best) at.push([i, j]); } return { at: at, v: best }; }
  function eqCell(a, b){ return a && b && a[0] === b[0] && a[1] === b[1]; }
  function short(name, ph){ return ph ? name.split(' ')[0] : name; }

  /* ============================================================ explore (tools v2) */
  function explore(host){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var games = GL.GAMES, CART = GL.CARTEL;
    var st = { tab: 'mx', g: games[0].id, sel: null, br: [-1, -1], brOn: [false, false], brCur: null, joint: false, amt: 0, leader: 0, step: 0, fine: 0, mode: 'explore' };
    var disp = null, target = null, raf = 0, timers = [], Gm = null, lastW = 0, lastH = 0, LS = null, onScreen = false, tour = null, rz = 0;
    var stage = el('div', 'glx');
    var tabs = K.tabs({ label: 'Game theory', value: st.tab, big: true, items: [{ value: 'mx', label: 'Matrix', short: 'Matrix' }, { value: 'seq', label: 'Moves first', short: 'Moves first' }, { value: 'cart', label: 'Cartel', short: 'Cartel' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { mx: 'Test each cell: does a firm gain by switching alone?', seq: 'One firm moves first: solve the tree backward', cart: 'Why a cartel breaks down, and what holds it' };
    var head = K.head({ purpose: PURPOSE.mx, how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var box = el('div', 'glx-scene');
    box.innerHTML = '<svg class="glx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Game theory picture" data-ls-text="keep"><g class="glx-bg"></g><g class="glx-bd"></g><g class="glx-mk"></g></svg><div class="glx-fade" aria-hidden="true"></div>';
    stage.appendChild(box);
    var svg = box.querySelector('svg'), gBg = svg.querySelector('.glx-bg'), gBd = svg.querySelector('.glx-bd'), gMk = svg.querySelector('.glx-mk'), fade = box.querySelector('.glx-fade');
    var layer = K.layer(box);
    var gPick = el('label', 'glx-pk');
    gPick.innerHTML = '<span class="glx-pk-l">Game</span><select aria-label="Game: pick which two firms play">' + games.map(function(g){ return '<option value="' + g.id + '">' + esc(g.name) + '</option>'; }).join('') + '</select>';
    var gSel = gPick.querySelector('select');
    var resetB = el('button', 'glx-btn glx-reset'); resetB.type = 'button'; resetB.textContent = 'Start over';
    var brB = [el('button', 'glx-btn glx-br is-a'), el('button', 'glx-btn glx-br is-b')];
    brB.forEach(function(b, p){ b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function(){ box.classList.add('is-used'); hideCue(true); tourDid('br'); bestReplies(p); }); });
    var jointB = el('button', 'glx-btn glx-joint'); jointB.type = 'button'; jointB.setAttribute('aria-pressed', 'false'); jointB.textContent = 'Joint best';
    var who = el('div', 'glx-seg'); who.setAttribute('role', 'group'); who.setAttribute('aria-label', 'Who moves first');
    var solveB = el('button', 'glx-btn glx-solve is-main'); solveB.type = 'button';
    [gPick, resetB, brB[0], brB[1], jointB, who, solveB].forEach(function(x){ layer.el.appendChild(x); });
    var lines = el('div', 'glx-lines');
    var cause0 = K.cause({ label: 'What happens' }), lastC = '';
    var cause = { el: cause0.el, set: function(p, pre){ var k = JSON.stringify([p, pre]); if(k !== lastC){ lastC = k; cause0.set(p, pre); } }, take: function(t){ cause0.take(t); lastC = ''; }, text: cause0.text };
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = el('div', 'ls-sec glx-ref');
    function setH(n, h){ if(n.__h !== h){ n.__h = h; n.innerHTML = h; } }
    var MC = document.createElement('canvas').getContext('2d'), FONT = null;
    function tw(t, fs, wt){ if(!FONT) FONT = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FONT; return MC.measureText(String(t)).width; }

    /* ---------------------------------------------------- the game now */
    function game(){ return st.tab === 'cart' ? CART : GL.gameOf(st.g); }
    function names(p){ return game().players[p].name; }
    function strat(p, s){ return game().players[p].strategies[s]; }
    function cellName(c){ return '(' + strat(0, c[0]) + ', ' + strat(1, c[1]) + ')'; }
    function pol(){ return game().policy || { player: 0, strategy: 0 }; }
    function targetPays(){
      var g = game();
      if(st.tab === 'cart') return GL.cartelPays(g.payoffs, st.fine);
      if(st.tab === 'mx' && st.amt){ var s = GL.spec(g, { player: pol().player, strategy: pol().strategy, amount: st.amt }); return X.payoffs(s); }
      return copyP(g.payoffs);
    }
    // the coin scale of this screen: the tallest stack any knob setting can make fits the cell
    function maxCoins(){ var g = game(), m = 0; g.payoffs.forEach(function(r){ r.forEach(function(c){ m = Math.max(m, Math.abs(c[0]), Math.abs(c[1])); }); }); return Math.max(8, (m + (st.tab === 'cart' ? 60 : 40)) / 10 + 1); }
    function settled(){ if(!disp || !target) return true; for(var i = 0; i < 2; i++) for(var j = 0; j < 2; j++) for(var p = 0; p < 2; p++) if(disp[i][j][p] !== target[i][j][p]) return false; return true; }
    // the payoffs drawn this frame (whole fives while they move, so every number on the board is a coin count)
    function shown(){ return disp.map(function(r){ return r.map(function(c){ return c.map(function(v){ return Math.round(v / 5) * 5; }); }); }); }
    function retarget(anim){
      target = targetPays();
      if(!disp || !anim || K.reduced()){ disp = copyP(target); if(anim) xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function step(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; var mv = false;
        for(var i = 0; i < 2; i++) for(var j = 0; j < 2; j++) for(var p = 0; p < 2; p++){ var a = disp[i][j][p], b = target[i][j][p], d = b - a; if(Math.abs(d) < 0.6){ disp[i][j][p] = b; } else { mv = true; disp[i][j][p] = a + d * Math.min(1, 9 * dt); } }
        paint();
        raf = mv ? requestAnimationFrame(step) : 0;
        if(!mv) paint();
      }
      raf = requestAnimationFrame(step);
    }
    function stopAll(){ cancelAnimationFrame(raf); raf = 0; timers.forEach(clearTimeout); timers = []; st.brCur = null; if(target) disp = copyP(target); }

    /* ---------------------------------------------------- layout */
    function availH(ph){ if(ph) return 900; var r = box.getBoundingClientRect(); return clamp(window.innerHeight - (r.top + window.scrollY) - 110, 430, 760); }
    function geo(W){
      var g = { W: W, ph: W < 640 }, ph = g.ph, Hav = availH(ph);
      g.f = ph ? 12 : 13; g.nf = ph ? 15 : 17; g.top = 52;
      if(st.tab === 'seq'){
        if(ph){
          var y0 = g.top + 58;
          g.tree = { ph: true, root: [W / 2, y0 + 16], mid: [[W * 0.26, y0 + 126], [W * 0.74, y0 + 126]], leaf: [W * 0.125, W * 0.375, W * 0.625, W * 0.875].map(function(x){ return [x, y0 + 236]; }) };
          var mw = Math.min(W - 16, 360), lw = 84, cw = (mw - lw) / 2;
          g.mini = { x: (W - mw) / 2, y: y0 + 318, lw: lw, hh: 30, cw: cw, ch: 46, mini: true };
          g.solve = { x: 8, y: g.mini.y + 30 + 92 + 16 };
          g.H = g.solve.y + 60;
        } else {
          var treeW = Math.min(W * 0.6, 640), rowH = clamp((Math.min(Hav, 640) - g.top - 120) / 4, 64, 96), ty = g.top + 46;
          var x0 = 24, x1 = x0 + treeW * 0.42, x2 = x0 + treeW - 150;
          g.tree = { ph: false, root: [x0 + 54, ty + rowH * 2], mid: [[x1, ty + rowH * 1], [x1, ty + rowH * 3]], leaf: [0, 1, 2, 3].map(function(k){ return [x2, ty + rowH * (0.5 + k)]; }), x2: x2 };
          var mx0 = x0 + treeW + 30, mw2 = clamp(W - mx0 - 24, 260, 420), lw2 = clamp(mw2 * 0.28, 84, 120), cw2 = (mw2 - lw2) / 2;
          g.mini = { x: mx0 + Math.max(0, (W - mx0 - 24 - mw2) / 2), y: ty + 20, lw: lw2, hh: 34, cw: cw2, ch: 56, mini: true };
          g.H = Math.max(ty + rowH * 4 + 74, g.mini.y + 34 + 112 + 120);
          g.solve = { x: 24, y: g.H - 56 };
        }
        return g;
      }
      if(ph){
        var y1 = g.top + 66 + 28, lw3 = 76, cw3 = (W - 16 - lw3) / 2, ch3 = clamp(cw3 * 0.9, 112, 140);
        g.bd = { x: 8, y: y1, lw: lw3, hh: 36, cw: cw3, ch: ch3 };
        g.bld = [{ x: 8, y: g.top + 4, w: 70, h: 58, small: true }, { x: W - 78, y: g.top + 4, w: 70, h: 58, small: true }];
        var by = y1 + 36 + 2 * ch3;
        g.brY = by + 14; g.knobY = by + 14 + 44 + 58; g.H = g.knobY + 52;
      } else {
        var bw = clamp(W * 0.15, 104, 190), avail = W - 2 * (12 + bw + 22), boardW = Math.min(avail, 640), lw4 = clamp(boardW * 0.2, 88, 132), cw4 = (boardW - lw4) / 2;
        var ch4 = clamp(Math.min(cw4 * 0.62, (Hav - g.top - 34 - 40 - 100) / 2), 116, 168), bx = (W - boardW) / 2, y2 = g.top + 34;
        g.bd = { x: bx, y: y2, lw: lw4, hh: 40, cw: cw4, ch: ch4 };
        var bot = y2 + 40 + 2 * ch4;
        g.knobY = bot + 58; g.H = bot + 110;
        var bh = clamp(g.H - g.top - 70, 150, 300);
        g.bld = [{ x: 12, y: g.H - 14 - bh, w: bw, h: bh }, { x: W - 12 - bw, y: g.H - 14 - bh, w: bw, h: bh }];
      }
      return g;
    }

    /* ---------------------------------------------------- drawing */
    function coins(cx, yb, w, v, pitch){
      var n = Math.floor(Math.abs(v) / 10), half = Math.abs(v) % 10 >= 5, o = '', cls = v < 0 ? 'glx-coin is-debt' : 'glx-coin', y = yb;
      for(var i = 0; i < n; i++){ y -= pitch; o += '<rect class="' + cls + '" x="' + f1(cx - w / 2) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(pitch + 1.2) + '" rx="' + f1((pitch + 1.2) / 2) + '"/>'; }
      if(half){ y -= pitch / 2; o += '<rect class="' + cls + ' is-half" x="' + f1(cx - w / 2) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(pitch / 2 + 1) + '" rx="' + f1(pitch / 4 + 0.5) + '"/>'; }
      return { svg: o, top: y };
    }
    function person(x, y, s, cls){ return '<g class="glx-pp ' + cls + '"><circle cx="' + f1(x) + '" cy="' + f1(y - s * 2.3) + '" r="' + f1(s * 0.55) + '"/><path d="M' + f1(x - s * 0.62) + ' ' + f1(y) + 'L' + f1(x - s * 0.5) + ' ' + f1(y - s * 1.5) + 'Q' + f1(x) + ' ' + f1(y - s * 1.95) + ' ' + f1(x + s * 0.5) + ' ' + f1(y - s * 1.5) + 'L' + f1(x + s * 0.62) + ' ' + f1(y) + 'Z"/></g>'; }
    function building(b, p, g, kind){
      var c = p ? 'is-b' : 'is-a', o = '', x = b.x, y = b.y, w = b.w, h = b.h;
      if(kind === 'cement'){
        o += '<rect class="glx-silo ' + c + '" x="' + f1(x + w * 0.62) + '" y="' + f1(y) + '" width="' + f1(w * 0.3) + '" height="' + f1(h) + '" rx="' + f1(w * 0.15) + '"/>';
        o += '<rect class="glx-bld ' + c + '" x="' + f1(x) + '" y="' + f1(y + h * 0.35) + '" width="' + f1(w * 0.66) + '" height="' + f1(h * 0.65) + '" rx="3"/>';
      } else {
        o += '<rect class="glx-bld ' + c + '" x="' + f1(x) + '" y="' + f1(y + h * 0.12) + '" width="' + f1(w) + '" height="' + f1(h * 0.88) + '" rx="3"/>';
        o += '<path class="glx-roof ' + c + '" d="M' + f1(x - 4) + ' ' + f1(y + h * 0.14) + 'L' + f1(x + w / 2) + ' ' + f1(y) + 'L' + f1(x + w + 4) + ' ' + f1(y + h * 0.14) + 'Z"/>';
      }
      if(!b.small){
        var rows = Math.max(1, Math.floor((h * 0.5) / 30));
        for(var r = 0; r < rows; r++) for(var k = 0; k < 2; k++) o += '<rect class="glx-win" x="' + f1(x + w * (0.14 + k * 0.4) * (kind === 'cement' ? 0.66 : 1)) + '" y="' + f1(y + h * 0.42 + r * 30) + '" width="' + f1(w * 0.26 * (kind === 'cement' ? 0.66 : 1)) + '" height="18" rx="2"/>';
        var dx = x + (kind === 'cement' ? w * 0.2 : w * 0.38), dw = w * 0.24;
        o += '<rect class="glx-door" x="' + f1(dx) + '" y="' + f1(y + h - 46) + '" width="' + f1(dw) + '" height="46" rx="3"/>';
        o += person(dx + dw / 2, y + h, 8, c);
        var sw = Math.min(w - 8, tw(names(p), 13) + 18);
        o += '<rect class="glx-sign ' + c + '" x="' + f1(x + w / 2 - sw / 2) + '" y="' + f1(y + h * 0.18) + '" width="' + f1(sw) + '" height="24" rx="6"/>' + tx(x + w / 2, y + h * 0.18 + 16.5, names(p), 'glx-signt', 'middle', 13);
      } else {
        o += '<rect class="glx-door" x="' + f1(x + w * 0.38) + '" y="' + f1(y + h - 22) + '" width="' + f1(w * 0.24) + '" height="22" rx="2"/>';
      }
      return o;
    }
    /* the board: header row (column firm's strategies), label column (row firm's), four cells; returns cell rects */
    function board(B, P, g, o){
      o = o || {};
      var out = '', cells = {}, f = B.mini ? g.f : g.f, nf = B.mini ? g.f + 1 : g.nf;
      var x0 = B.x, y0 = B.y, W2 = B.lw + 2 * B.cw, H2 = B.hh + 2 * B.ch;
      out += '<rect class="glx-board' + (B.mini ? ' is-mini' : '') + '" x="' + f1(x0) + '" y="' + f1(y0) + '" width="' + f1(W2) + '" height="' + f1(H2) + '" rx="10"/>';
      if(!B.mini) out += '<rect class="glx-post" x="' + f1(x0 + W2 * 0.2 - 4) + '" y="' + f1(y0 + H2) + '" width="8" height="' + f1(Math.max(0, (g.H - 14) - (y0 + H2))) + '"/><rect class="glx-post" x="' + f1(x0 + W2 * 0.8 - 4) + '" y="' + f1(y0 + H2) + '" width="8" height="' + f1(Math.max(0, (g.H - 14) - (y0 + H2))) + '"/>';
      // who chooses what: the column firm over the header, the row firm over the label column
      var cap1 = short(names(1), g.ph) + ' chooses', cap0 = short(names(0), g.ph);
      out += tx(x0 + B.lw + B.cw, y0 - 8, cap1, 'glx-who is-b', 'middle', f, 800);
      out += tx(x0 + B.lw / 2, y0 + B.hh / 2 + 4, cap0 + ' ↓', 'glx-who is-a', 'middle', f, 800);
      [0, 1].forEach(function(j){ out += tx(x0 + B.lw + B.cw * (j + 0.5), y0 + B.hh / 2 + 5, strat(1, j), 'glx-sth is-b', 'middle', f, 800); });
      [0, 1].forEach(function(i){
        var words = strat(0, i).split(' '), yc = y0 + B.hh + B.ch * (i + 0.5);
        if(tw(strat(0, i), f) > B.lw - 10 && words.length > 1){ var mid = Math.ceil(words.length / 2); out += tx(x0 + B.lw / 2, yc - 4, words.slice(0, mid).join(' '), 'glx-sth is-a', 'middle', f, 800) + tx(x0 + B.lw / 2, yc + f + 4, words.slice(mid).join(' '), 'glx-sth is-a', 'middle', f, 800); }
        else out += tx(x0 + B.lw / 2, yc + 4, strat(0, i), 'glx-sth is-a', 'middle', f, 800);
      });
      out += '<path class="glx-grid" d="M' + f1(x0 + B.lw) + ' ' + f1(y0 + 4) + 'V' + f1(y0 + H2 - 4) + 'M' + f1(x0 + B.lw + B.cw) + ' ' + f1(y0 + 4) + 'V' + f1(y0 + H2 - 4) + 'M' + f1(x0 + 4) + ' ' + f1(y0 + B.hh) + 'H' + f1(x0 + W2 - 4) + 'M' + f1(x0 + 4) + ' ' + f1(y0 + B.hh + B.ch) + 'H' + f1(x0 + W2 - 4) + '"/>';
      for(var i = 0; i < 2; i++) for(var j = 0; j < 2; j++){
        var cx = x0 + B.lw + j * B.cw, cy = y0 + B.hh + i * B.ch, c = { x: cx, y: cy, w: B.cw, h: B.ch };
        cells[i + ',' + j] = c;
        var cl = (o.cls && o.cls[i + ',' + j]) || '';
        out += '<rect class="glx-cell ' + cl + '" x="' + f1(cx + 3) + '" y="' + f1(cy + 3) + '" width="' + f1(B.cw - 6) + '" height="' + f1(B.ch - 6) + '" rx="8"/>';
        [0, 1].forEach(function(p){
          var hx = cx + B.cw * (p ? 0.73 : 0.27), v = P[i][j][p], ny = cy + (B.mini ? B.ch / 2 + 6 : nf + 21);
          var und = o.und && o.und[p] && o.und[p][i + ',' + j];
          out += tx(hx, ny, money(v), 'glx-num ' + (p ? 'is-b' : 'is-a') + (und ? ' is-und' : ''), 'middle', nf, 800);
          if(und){ var uw = tw(money(v), nf) + 8; out += '<rect class="glx-und ' + (p ? 'is-b' : 'is-a') + '" x="' + f1(hx - uw / 2) + '" y="' + f1(ny + 4) + '" width="' + f1(uw) + '" height="3.2" rx="1.6"/>'; }
          if(!B.mini){ var sp = B.ch - nf - 21 - 34, pitch = Math.min(8, sp / (o.maxCoins || 15)), cw = Math.min(B.cw * 0.3, g.ph ? 32 : 44); out += coins(hx, cy + B.ch - 22, cw, v, pitch).svg; }
        });
      }
      return { svg: out, cells: cells };
    }
    function pill(x, y, t, cls, f){ var w = tw(t, f, 800) + 16, h = f + 9; return '<g class="glx-pill ' + cls + '"><rect x="' + f1(x - w / 2) + '" y="' + f1(y - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + f1(h / 2) + '"/>' + tx(x, y + f * 0.36, t, '', 'middle', f, 800) + '</g>'; }
    function arrow(c, d, p, gain, g){
      var x1, y1, x2, y2;
      if(p === 0){ var x = c.x + 12; x1 = x2 = x; var down = d.y > c.y; y1 = c.y + c.h * (down ? 0.62 : 0.38); y2 = d.y + d.h * (down ? 0.32 : 0.68); }
      else { var y = c.y + c.h - 12; y1 = y2 = y; var right = d.x > c.x; x1 = c.x + c.w * (right ? 0.6 : 0.4); x2 = d.x + d.w * (right ? 0.4 : 0.6); }
      var cls = p ? 'is-b' : 'is-a', o = '<path class="glx-arr ' + cls + '" d="M' + f1(x1) + ' ' + f1(y1) + 'L' + f1(x2) + ' ' + f1(y2) + '" marker-end="url(#glx-ah' + p + ')"/>';
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      var div = Math.max(c.y, d.y);
      o += pill(p === 0 ? x1 + 4 : mx, p === 0 ? div - 6 : my - 15, '+' + gain, 'glx-gain ' + cls, g.ph ? 11.5 : 12);
      return o;
    }
    var DEFS = '<defs>' + [0, 1].map(function(p){ return '<marker id="glx-ah' + p + '" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path class="glx-ah ' + (p ? 'is-b' : 'is-a') + '" d="M0 0L10 5L0 10z"/></marker>'; }).join('') + '</defs>';

    function backdrop(g){
      var W = g.W, H = g.H, o = '', ground = H - 14;
      o += '<rect class="glx-sky" x="0" y="0" width="' + W + '" height="' + H + '" rx="12"/>';
      o += '<path class="glx-hill" d="M0 ' + f1(ground) + 'V' + f1(ground - H * 0.22) + 'Q' + f1(W * 0.3) + ' ' + f1(ground - H * 0.34) + ' ' + f1(W * 0.55) + ' ' + f1(ground - H * 0.2) + 'T' + W + ' ' + f1(ground - H * 0.26) + 'V' + f1(ground) + 'Z"/>';
      o += '<rect class="glx-street" x="0" y="' + f1(ground) + '" width="' + W + '" height="14"/>';
      return o;
    }

    /* ---------------------------------------------------- paint */
    var taps = {}, knob = null, fineKnob = null, lastR = null;
    function paint(){
      if(!Gm || !disp) return;
      var g = Gm, P = shown(), set = settled() && !raf, ph = g.ph, bg = backdrop(g), bd = '', mk = DEFS, parts = [], take = null, pre = null;
      var R = { tab: st.tab, P: P, settled: set, arrows: [], nash: [], und: [[], []], joint: null };
      if(st.tab === 'seq'){ paintSeq(g, P, bg, R); return; }
      var kind = st.tab === 'cart' ? 'cement' : 'shop';
      g.bld.forEach(function(b, p){ bg += building(b, p, g, kind); });
      if(ph) g.bld.forEach(function(b, p){ bg += tx(p ? b.x - 6 : b.x + b.w + 6, b.y + 26, names(p), 'glx-name ' + (p ? 'is-b' : 'is-a'), p ? 'end' : 'start', 13, 800); });
      // underlines (the underline method) and marks
      var und = [{}, {}];
      [0, 1].forEach(function(p){ for(var o = 0; o <= st.br[p]; o++) bestSet(P, p, o).forEach(function(s){ und[p][(p === 0 ? s + ',' + o : o + ',' + s)] = 1; }); });
      var cls = {}, N = nashOf(P), J = jointOf(P);
      if(st.brCur){ for(var k = 0; k < 2; k++){ var key = st.brCur.p === 0 ? k + ',' + st.brCur.o : st.brCur.o + ',' + k; cls[key] = (cls[key] || '') + ' is-cmp'; } }
      var bothShown = st.br[0] >= 1 && st.br[1] >= 1 && !st.brCur;
      var B = board(g.bd, P, g, { und: und, cls: cls, maxCoins: maxCoins() });
      bd += B.svg;
      R.und = [Object.keys(und[0]), Object.keys(und[1])];
      var nashShown = [];
      if(set){
        if(st.tab === 'cart'){
          for(var i = 0; i < 2; i++) for(var j = 0; j < 2; j++) movesAt(P, i, j).forEach(function(m){ mk += arrow(B.cells[i + ',' + j], B.cells[m.to.join(',')], m.p, m.gain, g); R.arrows.push([i, j, m.p, m.gain]); });
          nashShown = N;
        } else if(st.sel){
          var mv = movesAt(P, st.sel[0], st.sel[1]);
          mv.forEach(function(m){ mk += arrow(B.cells[st.sel.join(',')], B.cells[m.to.join(',')], m.p, m.gain, g); R.arrows.push([st.sel[0], st.sel[1], m.p, m.gain]); });
          if(!mv.length) nashShown = [st.sel];
        }
        if(bothShown) N.forEach(function(c){ if(!nashShown.some(function(x){ return eqCell(x, c); })) nashShown.push(c); });
        nashShown.forEach(function(c){ var r = B.cells[c.join(',')]; mk += '<rect class="glx-nash" x="' + f1(r.x + 3) + '" y="' + f1(r.y + 3) + '" width="' + f1(r.w - 6) + '" height="' + f1(r.h - 6) + '" rx="8"/>' + pill(r.x + r.w * (st.joint ? 0.3 : 0.5), r.y + 3, 'Nash', 'glx-np', ph ? 11.5 : 12); });
        R.nash = nashShown;
        if(st.joint && st.tab === 'mx' && J.at.length === 1){ var jr = B.cells[J.at[0].join(',')]; mk += '<rect class="glx-jr" x="' + f1(jr.x + 8) + '" y="' + f1(jr.y + 8) + '" width="' + f1(jr.w - 16) + '" height="' + f1(jr.h - 16) + '" rx="6"/>' + pill(jr.x + jr.w * (nashShown.some(function(c){ return eqCell(c, J.at[0]); }) ? 0.72 : 0.5), jr.y + 3, 'Joint best', 'glx-jp', ph ? 11.5 : 12); R.joint = J.at[0]; }
        if(st.sel && !nashShown.some(function(c){ return eqCell(c, st.sel); })){ var sr = B.cells[st.sel.join(',')]; mk += '<rect class="glx-selr" x="' + f1(sr.x + 3) + '" y="' + f1(sr.y + 3) + '" width="' + f1(sr.w - 6) + '" height="' + f1(sr.h - 6) + '" rx="8"/>'; }
      }
      if(st.tab === 'cart'){ var dc = B.cells['1,1']; mk += pill(dc.x + dc.w * 0.74, dc.y + dc.h - 3, 'The deal', 'glx-deal', ph ? 11.5 : 12); }
      if(st.tab === 'cart'){ mk += tx(g.ph ? 56 : g.bd.x + 80, g.knobY + 28, 'No fine', 'glx-tend', 'start', 12) + tx(g.ph ? g.W - 56 : g.bd.x + g.bd.lw + 2 * g.bd.cw - 80, g.knobY + 28, 'Fine 60', 'glx-tend', 'end', 12); }
      if(st.tab === 'mx'){ var kt = trackOf(g); mk += tx(kt[0], g.knobY + 28, 'Tax', 'glx-tend', 'start', 12) + tx(kt[1], g.knobY + 28, 'Subsidy', 'glx-tend', 'end', 12); }
      box.classList.toggle('is-used', box.classList.contains('is-used') || !!st.sel || st.br[0] >= 0 || st.br[1] >= 0 || !!st.brCur || st.joint || !!st.amt);
      setH(gBg, bg); setH(gBd, bd); setH(gMk, mk);
      // the taps over the cells
      Object.keys(B.cells).forEach(function(kk){ var c = B.cells[kk], ij = kk.split(',').map(Number);
        if(!taps[kk]) taps[kk] = K.tap(layer, { key: kk === '1,0' ? 'apmicro-glx-cell' : null, label: 'Test the cell', box: [c.x, c.y, c.w, c.h], onClick: function(){ tapCell(ij); }, chip: false });
        taps[kk].place([c.x, c.y, c.w, c.h]); taps[kk].el.hidden = st.tab !== 'mx';
        taps[kk].el.setAttribute('aria-label', 'Test ' + cellName(ij) + ': ' + names(0) + ' ' + P[ij[0]][ij[1]][0] + ', ' + names(1) + ' ' + P[ij[0]][ij[1]][1]);
        if(taps[kk].pressed) taps[kk].pressed(eqCell(st.sel, ij)); });
      placeControls(g);
      // the cause line, from what is drawn
      if(st.tab === 'cart'){
        var G2 = GL.cartelGains(CART, st.fine), hold = G2.keep < 0 && G2.cheat < 0, brk = G2.keep > 0 && G2.cheat > 0;
        pre = 'Fine ' + st.fine + ':';
        if(!set) parts = [{ t: 'coins move from cheater to rival', role: 'muted' }];
        else if(brk){ parts = [{ t: 'cheating adds ' + G2.keep + ' and ' + G2.cheat, role: 'x' }, { t: ph ? 'both cheat' : 'both firms cheat', role: 'x' }, { t: 'deal breaks down', role: 'x' }];
          take = 'Whatever its rival does, each firm earns more by cheating (' + G2.keep + ' more if the rival keeps the deal, ' + G2.cheat + ' more if it cheats), so both cheat and the deal breaks down at ' + cellName([0, 0]) + ', though both would earn more keeping it. ' + (st.fine ? 'The fine is too small.' : 'Nothing stops them: that is why cartels break down.'); }
        else if(hold){ parts = [{ t: 'keeping adds ' + (-G2.keep) + ' and ' + (-G2.cheat), role: 'n' }, { t: 'deal holds', role: 'n' }];
          take = 'With a fine of ' + st.fine + ', keeping the deal pays more whatever the rival does, so the deal is the Nash equilibrium. A fine larger than what cheating adds holds a cartel; real cartels have no such enforcement, so they break down.'; }
        else if(G2.keep === 0 || G2.cheat === 0){ var tieBoth = G2.keep === 0 && G2.cheat === 0;
          parts = [{ t: tieBoth ? 'cheating adds nothing' : 'one comparison ties', role: 'muted' }, { t: 'Nash: ' + (N.length === 4 ? 'all four cells' : N.map(cellName).join(', ')), role: 'j' }];
          take = tieBoth ? 'At a fine of ' + st.fine + ' cheating adds nothing either way: neither firm gains by switching from any cell, so all four are weak Nash equilibria.' : 'At a fine of ' + st.fine + ' one of the comparisons is a tie, so a firm there gains nothing by switching: the Nash equilibria are ' + N.map(cellName).join(' and ') + '.'; }
        else { parts = [{ t: 'no dominant choice', role: 'muted' }, { t: (N.length === 2 ? 'two Nash: ' : 'Nash: ') + N.map(cellName).join(', '), role: 'j' }];
          take = 'The fine is bigger than one gain and smaller than the other, so neither choice is dominant: the Nash equilibria are ' + (N.length ? N.map(cellName).join(' and ') : 'none in pure strategies') + '.'; }
        R.cart = { gains: G2, hold: hold, brk: brk };
      } else {
        if(st.amt) pre = (st.amt < 0 ? 'Tax ' + (-st.amt) : 'Subsidy ' + st.amt) + ' on ' + short(names(pol().player), ph) + ', ' + strat(pol().player, pol().strategy) + ':';
        if(!set) parts = [{ t: 'payoffs changing', role: 'muted' }];
        else if(st.brCur){ var who2 = st.brCur.p, oth = 1 - who2, bs = bestSet(P, who2, st.brCur.o); parts = [{ t: (ph ? short(names(oth), ph) : 'If ' + names(oth) + ' plays') + ' ' + strat(oth, st.brCur.o), role: who2 ? 'a' : 'b' }, { t: short(names(who2), ph) + ' picks ' + (bs.length === 2 ? 'either (tie)' : strat(who2, bs[0]) + ' ' + ownPay(P, who2, bs[0], st.brCur.o)), role: who2 ? 'b' : 'a' }]; }
        else if(st.sel){
          var mv2 = movesAt(P, st.sel[0], st.sel[1]);
          parts.push({ t: cellName(st.sel), role: 'muted' });
          if(!mv2.length){ parts.push({ t: ph ? 'no one gains' : 'no one gains by switching', role: 'n' }, { t: 'Nash', role: 'n' }); take = 'At ' + cellName(st.sel) + ' neither firm earns more by switching alone (' + names(0) + ' ' + P[st.sel[0]][st.sel[1]][0] + ', ' + names(1) + ' ' + P[st.sel[0]][st.sel[1]][1] + '): a Nash equilibrium.'; }
          else { mv2.forEach(function(m){ parts.push({ t: short(names(m.p), ph) + ' → ' + strat(m.p, m.p === 0 ? m.to[0] : m.to[1]) + ' +' + m.gain, role: m.p ? 'b' : 'a' }); }); parts.push({ t: 'not Nash', role: 'x' });
            take = mv2.map(function(m){ return names(m.p) + ' would switch to ' + strat(m.p, m.p === 0 ? m.to[0] : m.to[1]) + ' (' + m.now + ' instead of ' + m.from + ')'; }).join(', and ') + ', so ' + cellName(st.sel) + ' is not a Nash equilibrium.'; }
        } else if(bothShown){
          [0, 1].forEach(function(p){ var d = domOf(P, p); parts.push({ t: short(names(p), ph) + ': ' + (d == null ? 'no dominant' : strat(p, d) + ' dominant'), role: p ? 'b' : 'a' }); });
          parts.push({ t: N.length ? 'Nash ' + N.map(cellName).join(' ') : 'no Nash', role: 'n' });
          take = N.length ? 'A cell with both payoffs underlined is a best reply for each firm to the other: ' + (N.length === 2 ? 'two Nash equilibria, ' + N.map(cellName).join(' and ') : 'the Nash equilibrium is ' + cellName(N[0])) + '.' : 'No cell has both payoffs underlined: no Nash equilibrium in pure strategies; the firms keep chasing each other.';
        } else if(st.br[0] >= 1 || st.br[1] >= 1){ var p1 = st.br[0] >= 1 ? 0 : 1, d1 = domOf(P, p1); parts.push({ t: short(names(p1), ph) + ': ' + (d1 == null ? 'best reply depends' : strat(p1, d1) + ' both times'), role: p1 ? 'b' : 'a' }, { t: 'now the other firm', role: 'muted' });
          take = d1 == null ? names(p1) + ' has no dominant strategy: its better choice depends on what ' + names(1 - p1) + ' does.' : names(p1) + '’s dominant strategy is ' + strat(p1, d1) + ': it is better whatever ' + names(1 - p1) + ' does.'; }
        else parts.push({ t: ph ? 'Tap a cell' : 'Tap a cell to test it', role: 'muted' }, { t: ph ? 'or Best replies' : 'or underline best replies', role: 'muted' });
        if(st.joint && J.at.length === 1 && set){ var jn = N.some(function(c){ return eqCell(c, J.at[0]); }); parts.push({ t: 'joint best ' + J.v + (jn ? ' = Nash' : ', not Nash'), role: 'j' });
          if(!take) take = 'The joint best, ' + cellName(J.at[0]) + ' (' + J.v + ' together), ' + (jn ? 'is also a Nash equilibrium.' : 'is not a Nash equilibrium: ' + movesAt(P, J.at[0][0], J.at[0][1]).map(function(m){ return names(m.p) + ' gains ' + m.gain + ' by switching'; }).join(' and ') + '. Each firm looks only at its own payoff.'); }
      }
      cause.set(parts, pre);
      if(take && set) cause.take(take);
      say();
      lastR = R;
      if(cue.active()) cue.place();
    }
    function say(){ var t = cause.text(); if(live.__t !== t){ live.__t = t; live.textContent = t; } var lab = game().name + '. ' + [0, 1].map(function(i){ return [0, 1].map(function(j){ var P = shown(); return cellName([i, j]) + ': ' + names(0) + ' ' + P[i][j][0] + ', ' + names(1) + ' ' + P[i][j][1]; }).join('; '); }).join('; '); if(svg.__l !== lab){ svg.__l = lab; svg.setAttribute('aria-label', lab); } }

    /* ---------------------------------------------------- moves first */
    function paintSeq(g, P, bg, R){
      var T2 = g.tree, L = st.leader, F = 1 - L, ph = g.ph, f = g.f, bd = '', mk = DEFS;
      var s = GL.spec(game()), b = GL.backward(s, L), N = nashOf(P);
      var lead = function(a){ return strat(L, a); }, foll = function(r){ return strat(F, r); };
      var leafOf = function(a, r){ return a * 2 + r; };
      var payAt = function(a, r){ var c = L === 0 ? [a, r] : [r, a]; return P[c[0]][c[1]]; };
      function node(xy, p, label){ var t = short(names(p), ph), w = tw(t, f, 800) + 20, h = f + 12; return '<rect class="glx-node ' + (p ? 'is-b' : 'is-a') + '" x="' + f1(xy[0] - w / 2) + '" y="' + f1(xy[1] - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="8"/>' + tx(xy[0], xy[1] + f * 0.36, t, 'glx-nodet', 'middle', f, 800) + (label ? '' : ''); }
      function branch(a, z, word, p, state, at){ at = at == null ? 0.5 : at; var mx = a[0] + (z[0] - a[0]) * at, my = a[1] + (z[1] - a[1]) * at, w = tw(word, f - 0.5, 700) + 12, h = f + 6;
        return '<path class="glx-br2 ' + (p ? 'is-b' : 'is-a') + ' ' + state + '" d="M' + f1(a[0]) + ' ' + f1(a[1]) + 'L' + f1(z[0]) + ' ' + f1(z[1]) + '"/><rect class="glx-brl ' + state + '" x="' + f1(mx - w / 2) + '" y="' + f1(my - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="6"/>' + tx(mx, my + (f - 0.5) * 0.36, word, 'glx-brt ' + (p ? 'is-b' : 'is-a') + ' ' + state, 'middle', f - 0.5, 700); }
      var s1 = st.step >= 1, s2 = st.step >= 2;
      [0, 1].forEach(function(a){
        var ls = s2 ? (a === b.pick ? 'is-on' : 'is-off') : '';
        bd += branch(T2.root, T2.mid[a], lead(a), L, ls, ph ? (a ? 0.68 : 0.4) : 0.5);
        [0, 1].forEach(function(r){ var fs = s1 ? (r === b.replies[a] ? 'is-on' : 'is-off') : ''; if(s2 && a !== b.pick) fs = fs === 'is-on' ? 'is-dim' : 'is-off'; bd += branch(T2.mid[a], T2.leaf[leafOf(a, r)], foll(r), F, fs, ph ? (r ? 0.78 : 0.4) : 0.5); });
      });
      bd += node(T2.root, L) + node(T2.mid[0], F) + node(T2.mid[1], F);
      // the leaves: both payoffs, the row firm's first as in the matrix
      [0, 1].forEach(function(a){ [0, 1].forEach(function(r){ var lf = T2.leaf[leafOf(a, r)], v = payAt(a, r), end = st.step >= 3 && a === b.pick && r === b.replies[a], off = (s1 && r !== b.replies[a]) || (s2 && a !== b.pick);
        var t0 = short(names(0), true) + ' ' + money(v[0]), t1 = short(names(1), true) + ' ' + money(v[1]);
        if(ph){ var w0 = Math.max(tw(t0, f, 800), tw(t1, f, 800)) + 12; bd += '<rect class="glx-leaf' + (end ? ' is-end' : off ? ' is-off' : '') + '" x="' + f1(lf[0] - w0 / 2) + '" y="' + f1(lf[1] + 4) + '" width="' + f1(w0) + '" height="' + f1(2 * f + 24) + '" rx="7"/>' + tx(lf[0], lf[1] + f + 8, t0, 'glx-num is-a' + (off ? ' is-off' : ''), 'middle', f, 800) + tx(lf[0], lf[1] + 2 * f + 19, t1, 'glx-num is-b' + (off ? ' is-off' : ''), 'middle', f, 800); }
        else { var tt = names(0) + ' ' + money(v[0]) + '   ' + names(1) + ' ' + money(v[1]), w1 = tw(names(0) + ' ' + money(v[0]), f + 1, 800) + tw(names(1) + ' ' + money(v[1]), f + 1, 800) + 34; void tt;
          bd += '<rect class="glx-leaf' + (end ? ' is-end' : off ? ' is-off' : '') + '" x="' + f1(lf[0] + 8) + '" y="' + f1(lf[1] - 15) + '" width="' + f1(w1) + '" height="30" rx="8"/>' + tx(lf[0] + 18, lf[1] + 5, names(0) + ' ' + money(v[0]), 'glx-num is-a' + (off ? ' is-off' : ''), 'start', f + 1, 800) + tx(lf[0] + 26 + tw(names(0) + ' ' + money(v[0]), f + 1, 800), lf[1] + 5, names(1) + ' ' + money(v[1]), 'glx-num is-b' + (off ? ' is-off' : ''), 'start', f + 1, 800); }
        if(end) mk += pill(ph ? lf[0] : lf[0] + 8 + w1Of(v) / 2, ph ? lf[1] + 2 * f + 42 : lf[1] - 22, 'Ends here', 'glx-np', ph ? 11.5 : 12);
      }); });
      function w1Of(v){ return tw(names(0) + ' ' + money(v[0]), f + 1, 800) + tw(names(1) + ' ' + money(v[1]), f + 1, 800) + 34; }
      // the matrix beside: the same payoffs, and the Nash equilibrium of the game played at once
      var cls = {}; var MB = board(g.mini, P, g, { cls: cls });
      bd += MB.svg;
      bd += tx(g.mini.x + (g.mini.lw + 2 * g.mini.cw) / 2, g.mini.y + g.mini.hh + 2 * g.mini.ch + 20, 'The same game, played at once', 'glx-note', 'middle', f, 700);
      if(st.step >= 3){ N.forEach(function(c){ var r = MB.cells[c.join(',')]; mk += '<rect class="glx-nash" x="' + f1(r.x + 2) + '" y="' + f1(r.y + 2) + '" width="' + f1(r.w - 4) + '" height="' + f1(r.h - 4) + '" rx="6"/>'; });
        var er = MB.cells[b.end.join(',')]; mk += '<rect class="glx-endr" x="' + f1(er.x + 6) + '" y="' + f1(er.y + 6) + '" width="' + f1(er.w - 12) + '" height="' + f1(er.h - 12) + '" rx="5"/>'; }
      setH(gBg, bg); setH(gBd, bd); setH(gMk, mk);
      Object.keys(taps).forEach(function(k){ taps[k].el.hidden = true; });
      placeControls(g);
      var parts = [], take = null;
      if(st.step === 0) parts = [{ t: short(names(L), ph) + ' moves first', role: L ? 'b' : 'a' }, { t: ph ? 'solve from the end' : 'solve backward from the end', role: 'muted' }];
      if(st.step >= 1) parts = [{ t: short(names(F), ph) + ': ' + lead(0) + '→' + foll(b.replies[0]) + ', ' + lead(1) + '→' + foll(b.replies[1]), role: F ? 'b' : 'a' }];
      if(st.step >= 2) parts.push({ t: short(names(L), ph) + ' picks ' + lead(b.pick) + ' (' + b.values[b.pick] + ' > ' + b.values[1 - b.pick] + ')', role: L ? 'b' : 'a' });
      if(st.step >= 3){ parts = [{ t: 'ends at ' + cellName(b.end), role: 'n' }, { t: 'at once: ' + (N.length ? N.map(cellName).join(' or ') : 'no Nash'), role: 'muted' }];
        var vE = GL.own(P, L, L === 0 ? b.end[0] : b.end[1], L === 0 ? b.end[1] : b.end[0]);
        take = N.length === 1 ? (eqCell(N[0], b.end) ? 'Moving first changes nothing here: the tree ends at the same cell as the game played at once, ' + cellName(b.end) + '.' : 'Moving first earns ' + names(L) + ' ' + (vE - GL.own(P, L, L === 0 ? N[0][0] : N[0][1], L === 0 ? N[0][1] : N[0][0])) + ' more: it commits to ' + lead(b.pick) + ', and ' + names(F) + '’s best answer is ' + foll(b.replies[b.pick]) + '.') : 'Played at once the game has ' + (N.length ? 'two Nash equilibria' : 'no Nash equilibrium') + '; moving first settles it at ' + cellName(b.end) + '. ' + (function(){ var b2 = GL.backward(s, F), vF = GL.own(P, L, L === 0 ? b2.end[0] : b2.end[1], L === 0 ? b2.end[1] : b2.end[0]); return vF > vE ? 'Here moving second pays: ' + names(L) + ' gets ' + vE + ' leading but ' + vF + ' if ' + names(F) + ' leads, because the follower can answer the leader’s choice.' : vF < vE ? names(L) + ' gets ' + vE + ' leading and ' + vF + ' following: here moving first pays.' : 'Leading or following, ' + names(L) + ' gets ' + vE + '.'; })(); }
      cause.set(parts, null);
      if(take) cause.take(take);
      say();
      R.seq = { step: st.step, b: b, N: N }; lastR = R;
      if(cue.active()) cue.place();
    }

    /* ---------------------------------------------------- controls on the picture */
    function placeControls(g){
      var ph = g.ph, seq = st.tab === 'seq', cart = st.tab === 'cart';
      gPick.hidden = cart; gPick.style.left = '8px'; gPick.style.top = '6px';
      resetB.style.right = '8px'; resetB.style.top = '6px';
      brB.forEach(function(b, p){ b.hidden = seq || cart; b.textContent = (ph ? short(names(p), true) : names(p)) + ': best replies'; b.setAttribute('aria-pressed', String(!!(st.br[p] >= 1 || st.brCur && st.brCur.p === p)));
        if(seq || cart) return;
        if(ph){ b.style.left = p ? '' : '8px'; b.style.right = p ? '8px' : ''; b.style.top = g.brY + 'px'; b.style.width = ((g.W - 24) / 2) + 'px'; }
        else { var bl = g.bld[p]; b.style.left = (bl.x + 2) + 'px'; b.style.right = ''; b.style.top = (bl.y - 52) + 'px'; b.style.width = (bl.w - 4) + 'px'; } });
      jointB.hidden = seq || cart; jointB.setAttribute('aria-pressed', String(st.joint));
      if(!seq && !cart){ if(ph){ jointB.style.left = '8px'; jointB.style.top = (g.knobY - 22) + 'px'; } else { jointB.style.left = (g.bd.x) + 'px'; jointB.style.top = (g.knobY - 22) + 'px'; } }
      who.hidden = !seq; solveB.hidden = !seq;
      if(seq){
        who.style.left = ph ? '8px' : (8 + gPick.offsetWidth + 12) + 'px'; who.style.top = ph ? '54px' : '6px';
        [].forEach.call(who.children, function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-l') === st.leader)); });
        solveB.style.left = g.solve.x + 'px'; solveB.style.top = g.solve.y + 'px';
        solveB.textContent = ['Solve backward: step 1', 'Step 2: ' + short(names(st.leader), ph) + ' chooses', 'Step 3: where it ends', 'Start again'][st.step];
      }
      // the knobs: tax or subsidy (Matrix, quiet), the fine (Cartel, main)
      var kt = trackOf(g), kx0 = kt[0], kx1 = kt[1];
      if(knob){ knob.hide(seq || cart); if(!seq && !cart) knob.place([kx0, g.knobY, kx1, g.knobY]); }
      if(fineKnob){ fineKnob.hide(!cart); if(cart) fineKnob.place([ph ? 56 : g.bd.x + 80, g.knobY, ph ? g.W - 56 : g.bd.x + g.bd.lw + 2 * g.bd.cw - 80, g.knobY]); }
    }
    function trackOf(g){ return g.bd ? [g.ph ? 8 + 112 : g.bd.x + 140, g.ph ? g.W - 24 : g.bd.x + g.bd.lw + 2 * g.bd.cw - 20] : [0, 0]; }
    function polWord(v){ return v === 0 ? 'No tax or subsidy' : (v < 0 ? 'Tax ' + (-v) : 'Subsidy ' + v); }
    knob = K.drag(layer, { key: 'apmicro-glx-tax', label: 'Tax (left) or subsidy (right) on one firm’s strategy', min: -40, max: 40, step: 5, value: 0, quiet: true, chip: false,
      track: [0, 0, 100, 0], tag: function(v){ return polWord(v) + (v ? ' on ' + short(names(pol().player), Gm && Gm.ph) + ', ' + strat(pol().player, pol().strategy) : ''); },
      valuetext: function(v){ return polWord(v) + ' on ' + names(pol().player) + ' whenever it chooses ' + strat(pol().player, pol().strategy); },
      onInput: function(v){ hideCue(true); stopAll(); st.amt = v; retarget(true); } });
    fineKnob = K.drag(layer, { key: 'apmicro-glx-fine', label: 'Fine a cheater pays its rival', min: 0, max: 60, step: 5, value: 0,
      track: [0, 0, 100, 0], tag: function(v){ return 'Fine ' + v; }, valuetext: function(v){ return 'A firm that cheats pays its rival ' + v + ' thousand dollars'; },
      onInput: function(v){ hideCue(true); tourDid('fine'); stopAll(); st.fine = v; retarget(true); } });

    /* ---------------------------------------------------- actions */
    function tapCell(ij){ box.classList.add('is-used'); hideCue(true); tourDid('tap'); stopAll(); st.br = [-1, -1]; st.sel = eqCell(st.sel, ij) ? null : ij; xfade(); paint(); }
    function bestReplies(p){
      stopAll(); st.sel = null;
      if(st.br[p] >= 1){ st.br[p] = -1; paint(); return; }
      if(K.reduced()){ st.br[p] = 1; xfade(); paint(); return; }
      st.br[p] = -1; st.brCur = { p: p, o: 0 }; paint();
      timers.push(setTimeout(function(){ st.br[p] = 0; st.brCur = { p: p, o: 1 }; paint(); }, 750));
      timers.push(setTimeout(function(){ st.br[p] = 1; st.brCur = null; paint(); }, 1500));
    }
    jointB.addEventListener('click', function(){ hideCue(true); stopAll(); st.joint = !st.joint; paint(); });
    gSel.addEventListener('change', function(){ hideCue(true); setGame(gSel.value); });
    resetB.addEventListener('click', function(){ hideCue(true); startOver(); });
    who.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); stopAll(); st.leader = +b.getAttribute('data-l'); st.step = 0; xfade(); paint(); });
    solveB.addEventListener('click', function(){ hideCue(true); tourDid('solve'); stopAll(); st.step = (st.step + 1) % 4; xfade(); paint(); });
    function startOver(){ stopAll(); st.sel = null; st.br = [-1, -1]; st.joint = false; st.step = 0;
      if(st.tab === 'cart'){ st.fine = 0; fineKnob.value(0); } else { st.amt = 0; knob.value(0); }
      retarget(true); }
    function setGame(id){ stopAll(); st.g = id; gSel.value = id; st.sel = null; st.br = [-1, -1]; st.joint = false; st.amt = 0; st.step = 0; knob.value(0); fillWho(); disp = null; retarget(false); xfade(); refHtml(); }
    function fillWho(){ var g = GL.gameOf(st.g); who.innerHTML = '<span class="glx-seg-l">First:</span>' + [0, 1].map(function(p){ return '<button type="button" data-l="' + p + '" aria-pressed="' + (st.leader === p) + '">' + esc(g.players[p].name) + '</button>'; }).join(''); }
    function setTab(v){
      stopAll(); stopTour(); var had = cue.active(); if(had) hideCue(false);
      st.tab = v; st.sel = null; st.br = [-1, -1]; st.step = 0; head.purpose(PURPOSE[v]);
      disp = null; layoutNow(true); retarget(false); xfade(); refHtml(); if(v === 'mx') cue.show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    var cue = K.cue(layer, { key: 'apmicro-glx', text: 'Tap a cell', side: 'below', at: function(){ if(!Gm || !Gm.bd || st.tab !== 'mx') return [0, 0]; var b = Gm.bd; return [b.x + b.lw + b.cw * 0.5, b.y + b.hh + 2 * b.ch + 6]; } });
    function hideCue(u){ if(cue.active()) cue.hide(u); }

    function layoutNow(force){
      var W = Math.round(box.getBoundingClientRect().width); if(!W) return;
      var H0 = availH(W < 640);
      if(!force && W === lastW && H0 === lastH && Gm){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0; Gm = geo(W); FONT = null;
      box.style.height = Gm.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Gm.H);
      [gPick, resetB, brB[0], brB[1], jointB, who, solveB].forEach(function(e){ e.classList.toggle('is-ph', Gm.ph); });
      if(!disp) retarget(false); else paint();
      if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how and "?" */
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'seq' ? [
        { id: 'solve', text: 'Solve backward: start at the end. The follower picks its better payoff after each of the leader’s choices.', target: function(){ return solveB; } },
        { id: 'who', text: 'Switch who moves first: the same payoffs, a different tree.', target: function(){ return who; } },
        { id: 'read', text: 'The line under the picture says where the tree ends and how that compares with the game played at once.', target: function(){ return cause.el; } }] : st.tab === 'cart' ? [
        { id: 'fine', text: 'Drag the fine a cheater pays its rival. Coins move from the cheater to the rival in the two cells where one firm cheats.', target: function(){ return fineKnob.el; } },
        { id: 'arr', text: 'Each arrow is a firm switching to the choice that pays it more. With no fine, both arrows leave the deal.', target: function(){ return box; } },
        { id: 'read', text: 'The line under the picture says whether the deal holds.', target: function(){ return cause.el; } }] : [
        { id: 'tap', text: 'Tap a cell. An arrow shows a firm that gains by switching alone; a cell no arrow leaves is a Nash equilibrium.', target: function(){ return taps['1,0'] ? taps['1,0'].el : box; } },
        { id: 'br', text: 'Or underline best replies: each firm’s better payoff against each choice of the other. Both underlined: Nash.', target: function(){ return brB[0]; } },
        { id: 'read', text: 'The line under the picture says who would switch, and by how much.', target: function(){ return cause.el; } }];
      tour = K.tour({ key: 'apmicro-glx-' + st.tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }
    function refHtml(){
      ref.innerHTML = '<p class="glx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">Reading the matrix</h3><p>The row firm (left building, blue) picks a row; the column firm (right building, orange) picks a column. In each cell the row firm’s payoff is first, as the exam writes it. Each stack has one coin per 10 (a thin coin is 5); a red stack is a loss. The coins are drawn from the same numbers as the labels.</p>' +
        '<h3 class="ls-h">Nash equilibrium: two ways to find it</h3><p><b>Arrows</b>: tap a cell and ask each firm alone, holding the other’s choice fixed, whether switching pays. An arrow is a strict gain; a cell no arrow leaves is a Nash equilibrium. <b>Underlines</b>: for each choice of the other firm, underline the firm’s better payoff. A cell with both payoffs underlined is a Nash equilibrium. A game can have one, two or none.</p>' +
        '<h3 class="ls-h">Dominant strategy</h3><p>A strategy is dominant when it is better whatever the other firm does: both comparisons, with the numbers. One comparison is not enough, and the largest single payoff proves nothing.</p>' +
        '<h3 class="ls-h">Joint best and Nash</h3><p>The joint best is the cell with the largest combined payoff. It is a Nash equilibrium only if neither firm gains by switching alone from it; in a prisoner’s dilemma both do, so the firms end up worse off together.</p>' +
        '<h3 class="ls-h">Taxes and subsidies</h3><p>A per-unit tax or subsidy on one firm’s strategy changes only that firm’s payoffs in that row or column; then test the cells again. When two payoffs become equal, a firm is indifferent: no strict gain, so no arrow.</p>' +
        '<h3 class="ls-h">Moves first</h3><p>When one firm moves first and the other sees it, the game is a tree solved backward: at each of its decision points the follower picks its better payoff; the leader, looking ahead to those replies, picks the branch that pays it more. With one Nash equilibrium in the game played at once, moving first never leaves the leader worse off. The tree and the matrix beside it show the same payoffs.</p>' +
        '<h3 class="ls-h">Cartels</h3><p>A cartel’s deal is the cell best for both together. When cheating pays each firm more whatever the rival does, both cheat and the deal breaks down: that is why cartels are unstable. The fine on Cartel is a model of enforcement (a firm that cheats pays its rival); real price fixing is illegal, and no court enforces such a deal, so cartels have no such fine.</p>' +
        '<h3 class="ls-h">Test yourself</h3><p>A new game each time: dominant strategies and the argument a reader scores, every Nash equilibrium and whether the joint best is stable, best responses, a tax or subsidy, a game with a first mover drawn as a tree, and a cartel with or without a fine. Nothing in Explore is graded.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(box);
    box.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    try{ new MutationObserver(function(){ FONT = null; paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen) setTimeout(function(){ layoutNow(true); cue.show(); }, 40);
      else { stopAll(); stopTour(); hideCue(false); paint(); }
    }
    gSel.value = st.g; fillWho(); refHtml();
    window.__glx = { G: function(){ return Gm; }, S: function(){ return st; }, R: function(){ return lastR; }, busy: function(){ return !!raf || timers.length > 0 && !!st.brCur; }, shown: function(){ return disp ? shown() : null; },
      set: function(o){ stopAll();
        if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.g && o.g !== st.g) setGame(o.g);
        if(o.sel !== undefined) st.sel = o.sel;
        if(o.br) st.br = o.br.slice();
        if(o.joint !== undefined) st.joint = o.joint;
        if(o.amt !== undefined){ st.amt = o.amt; knob.value(o.amt); }
        if(o.fine !== undefined){ st.fine = o.fine; fineKnob.value(o.fine); }
        if(o.leader !== undefined){ st.leader = o.leader; fillWho(); }
        if(o.step !== undefined) st.step = o.step;
        target = targetPays(); disp = copyP(target); layoutNow(true); paint(); } };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  /* ------------------------------------------------------ test yourself */
  /* A static tree for a sequential problem's figure (the leader at the top, the four ends at the bottom), the row
     firm's payoff first at each end, as in the matrix under it. */
  function treeSvg(s, leader){
    var W = 480, H = 318, L = leader, F = 1 - L, P = X.payoffs(s), o = '';
    var nm = function(p){ return s.players[p].name; }, sn = function(p, i){ return s.players[p].strategies[i]; };
    var root = [240, 26], mid = [[120, 118], [360, 118]], leaf = [55, 185, 295, 425].map(function(x){ return [x, 228]; });
    // a choice's words on its branch: the leader's at the middle, the follower's two staggered (one high, one low) so
    // they never meet under the node
    function line(a, z, t, p, at){ var mx = a[0] + (z[0] - a[0]) * at, my = a[1] + (z[1] - a[1]) * at; return '<path class="glq-br ' + (p ? 'is-b' : 'is-a') + '" d="M' + a[0] + ' ' + a[1] + 'L' + z[0] + ' ' + z[1] + '"/><text class="glq-bt" x="' + mx.toFixed(1) + '" y="' + (my + 4).toFixed(1) + '" text-anchor="middle">' + esc(t) + '</text>'; }
    [0, 1].forEach(function(a){ o += line(root, mid[a], sn(L, a), L, 0.5); [0, 1].forEach(function(r){ o += line(mid[a], leaf[a * 2 + r], sn(F, r), F, r ? 0.8 : 0.42); }); });
    function node(xy, p){ var t = nm(p); return '<rect class="glq-node ' + (p ? 'is-b' : 'is-a') + '" x="' + (xy[0] - 60) + '" y="' + (xy[1] - 14) + '" width="120" height="28" rx="7"/><text class="glq-nt" x="' + xy[0] + '" y="' + (xy[1] + 5) + '" text-anchor="middle">' + esc(t) + '</text>'; }
    o += node(root, L) + node(mid[0], F) + node(mid[1], F);
    [0, 1].forEach(function(a){ [0, 1].forEach(function(r){ var c = L === 0 ? [a, r] : [r, a], v = P[c[0]][c[1]], lf = leaf[a * 2 + r];
      o += '<text class="glq-v is-a" x="' + lf[0] + '" y="' + (lf[1] + 22) + '" text-anchor="middle">' + v[0] + '</text><text class="glq-v is-b" x="' + lf[0] + '" y="' + (lf[1] + 54) + '" text-anchor="middle">' + v[1] + '</text>'; }); });
    return '<svg class="glq-tree" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Game tree: ' + esc(nm(L)) + ' moves first, then ' + esc(nm(F)) + '. At each end the top number is ' + esc(nm(0)) + '’s payoff, the bottom ' + esc(nm(1)) + '’s.">' + o + '</svg><p class="glq-key"><span class="is-a">' + esc(nm(0)) + '</span> top, <span class="is-b">' + esc(nm(1)) + '</span> bottom at each end.</p>';
  }
  window.__glqTree = treeSvg;
  var TITLES = { dominant: 'Dominant strategies, proved', nash: 'Every Nash equilibrium', best: 'Best responses', change: 'A tax or subsidy changes the game', sequential: 'One firm moves first', cartel: 'Does the cartel hold?' };
  function quiz(host, data){
    T.drill(host, data, { slug: 'game-lab', noun: 'drill', studioAsk: true,
      generate: function(r, ctx, type){ return GL.generate(r, ctx, type); },
      types: [{ value: 'dominant', label: 'Dominant strategies and the proof' }, { value: 'nash', label: 'Every Nash equilibrium' }, { value: 'best', label: 'Best responses' }, { value: 'change', label: 'A tax or subsidy' },
        { value: 'sequential', label: 'One firm moves first (a game tree)' }, { value: 'cartel', label: 'A cartel: does it hold?' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return TITLES[p.type] || 'Practice problem'; },
      extra: function(el, p, api){
        el.innerHTML = '<figure class="cd-fig gl-qfig"><figcaption class="gl-qcap"></figcaption>' + (p.tree ? '<div class="gl-qtree"></div>' : '') + '<div class="gl-qmx"></div><ul class="gl-qnote" aria-label="Found so far"></ul></figure>';
        api.mx = el.querySelector('.gl-qmx'); api.note = el.querySelector('.gl-qnote');
        api.story = (data.contexts.filter(function(c){ return c.id === p.ctx; })[0] || {}).story || '';
        var before = p.type === 'cartel' ? (p.fine ? 'Before the fine. ' : '') : p.after ? 'Before the ' + (p.change.amount < 0 ? 'tax' : 'subsidy') + '. ' : '';
        el.querySelector('.gl-qcap').textContent = before + api.story;
        if(p.tree) el.querySelector('.gl-qtree').innerHTML = treeSvg(p.matrix, p.leader);
        api.mx.innerHTML = X.html(p.matrix);
      },
      graphHost: function(s, api){
        var d = document.createElement('div');
        api.mx.innerHTML = ''; api.mx.appendChild(d);
        var cap = api.mx.parentNode.querySelector('.gl-qcap'), p = api.problem, changed = s.spec && JSON.stringify(s.spec.payoffs) !== JSON.stringify(p.matrix.payoffs) || (s.spec && s.spec.change);
        if(cap && changed && p.type === 'cartel') cap.textContent = 'After the fine. ' + api.story;
        else if(cap && changed && p.after) cap.textContent = 'After the ' + (p.change.amount < 0 ? 'tax' : 'subsidy') + '. ' + api.story;
        return d;
      },
      onStep: function(s, right, api){
        if(s.kind !== 'matrix' || !api.note) return;
        var sp = s.spec, k = X.keyResponse(sp), out = [];
        if(k.dominant) [0, 1].forEach(function(p){ out.push(esc(sp.players[p].name) + ': ' + (k.dominant[p] === 'none' ? 'no dominant strategy' : 'dominant ' + esc(sp.players[p].strategies[k.dominant[p]]))); });
        if(k.nash) out.push('Nash: ' + (k.nash.length ? k.nash.map(function(c){ return esc(X.cellName(sp, c)); }).join(' and ') : 'none'));
        if(k.joint) out.push('Most combined: ' + esc(X.cellName(sp, k.joint)));
        if(k.best != null) out.push('Best response: ' + esc(sp.players[sp.ask.best.player].strategies[k.best]));
        api.note.insertAdjacentHTML('beforeend', out.map(function(t){ return '<li class="' + (right ? 'is-ok' : 'is-shown') + '">' + t + '</li>'; }).join(''));
      }
    });
  }
})();
