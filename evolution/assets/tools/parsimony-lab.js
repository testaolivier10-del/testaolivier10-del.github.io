/* Parsimony Lab (evolution/tools/parsimony-lab.html): docs/tools-v2-parsimony-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: the best tree is the one that needs the fewest changes. A tree lies beside the table of traits, animals at its tips.
   The student drags an animal or a branch point onto another branch; the tree regrows, every change is marked on the branch
   where it falls and counted.

   A.nodes is the drawn tree (positions run to their places), A.marks the changes drawn on it. The counts under the table and the
   big number are read from the marks that are visible, so picture and numbers cannot disagree, also while they are counted.
   Model: EvoMath.parsimonyLab (Fitch). Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.EvoTools, M = window.EvoMath, K = window.LevlKit2, X = M && M.parsimonyLab;
  if(!T || !X) return;
  var SLUG = 'parsimony-lab', esc = T.esc, PI = Math.PI;
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // one color per idea: a change that fits, a change too many, and the wood of the tree. The picture keeps its colors in dark mode.
  var INK = '#1E2B25', FIT = '#0A5F73', EXTRA = '#B8420A', WOOD = '#5B4630', GOLD = '#F2A71B', STATE = { '0': '#B9B2A0', '1': '#0A7A5C', A: '#2C7A3A', C: '#1F5FA8', G: '#8F5600', T: '#A3246B' };

  /* ================================================================ the animals, each in a box 100 wide and 80 tall */
  function pth(c, d, fill, st, w){ var p = new Path2D(d); if(fill){ c.fillStyle = fill; c.fill(p); } if(st){ c.lineWidth = w || 2; c.strokeStyle = st; c.stroke(p); } }
  function dot(c, x, y, r, col){ c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); }
  function eye(c, x, y, r){ dot(c, x, y, r, '#17110B'); dot(c, x + r * 0.35, y - r * 0.35, r * 0.34, '#fff'); }
  function lg(c, y0, y1, a, b){ var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function bird(c, a, b, belly, wing){
    c.lineCap = c.lineJoin = 'round'; pth(c, 'M44 64L42 76M53 64L53 76M37 77H49M48 77H60', null, '#4A3B2F', 2.6); pth(c, 'M18 48L-3 57L-1 64L22 60Z', b);
    pth(c, 'M11 53C22 37 38 30 50 24C54 9 72 4 81 13C87 19 87 30 82 36C80 52 70 65 50 67C34 68 20 62 11 53Z', (function(){ var g = c.createLinearGradient(40, 14, 58, 68); g.addColorStop(0, a); g.addColorStop(0.5, a); g.addColorStop(0.68, belly); g.addColorStop(1, belly); return g; })(), 'rgba(40,30,20,.7)', 1.8);
    pth(c, 'M50 32C62 40 58 54 40 57C26 59 14 56 6 55C18 44 34 32 50 32Z', wing || b); pth(c, 'M51 42L36 49L20 53M51 48L38 53L24 56', null, 'rgba(255,255,255,.5)', 1.6);
    pth(c, 'M80 17Q92 18 99 26L80 27ZM80 27L97 28Q90 34 79 33Z', '#E59A2C', '#6E3A08', 1.5); eye(c, 72.5, 18.5, 3.6);
  }
  var PLUME = [['#8C8F8A', '#5E625D', '#E2E2DA'], ['#3F7FC4', '#24528A', '#DCEBFA'], ['#CF4A3C', '#8E2B22', '#FBE3D8'], ['#E3B52E', '#9E7510', '#FFF6D2'], ['#4E9B57', '#2C6636', '#E2F3DD'], ['#8A5CB8', '#5A3582', '#EFE4F8'], ['#E07F2E', '#9A4C10', '#FFE9D2']];
  var ART = {
    lamprey: function(c){ pth(c, 'M4 58C16 38 30 40 42 52C54 64 66 62 76 48C82 40 92 40 97 46C99 52 95 57 90 57C82 72 62 78 44 68C30 60 20 56 12 66Z', lg(c, 38, 74, '#7D8C74', '#C9CBAE'), '#3C4838'); for(var i = 0; i < 5; i++) dot(c, 80 - i * 4.6, 52 + i * 2.6, 1.5, '#2C362A'); eye(c, 88, 46, 2.6); pth(c, 'M20 45C28 36 38 40 44 50', null, '#5E6B56', 3); },
    shark: function(c){ pth(c, 'M4 26L18 44C34 32 58 28 78 34C88 37 96 42 98 46C94 52 82 58 70 59C50 62 32 58 19 50L8 62C8 54 10 48 12 45Z', lg(c, 28, 62, '#5F7A8C', '#E8EFF2'), '#31444F'); pth(c, 'M46 32L54 12L64 31Z', '#5F7A8C', '#31444F'); pth(c, 'M54 56L46 72L66 58Z', '#4F6878', '#31444F'); pth(c, 'M70 40V50M66 40V50M62 40V50', null, '#31444F', 1.8); pth(c, 'M82 53Q90 52 95 47', null, '#31444F', 2); eye(c, 85, 41, 2.8); },
    frog: function(c){ pth(c, 'M20 72C6 70 8 52 26 52C34 34 56 26 74 32C80 22 92 26 91 36C98 42 94 52 84 54C74 66 50 72 20 72Z', lg(c, 28, 72, '#5FA04A', '#CFE3A0'), '#2E5723'); pth(c, 'M24 54C38 50 48 60 38 70L12 75M66 60L70 75L82 76M38 70L46 76', null, '#3F7A30', 6); pth(c, 'M92 42Q84 48 72 46', null, '#2E5723', 2); eye(c, 82, 31, 4.4); },
    lizard: function(c){ pth(c, 'M2 66C18 74 30 66 42 58L34 72M58 58L66 73L74 73M34 72L26 73M46 50L52 70', null, '#7A5A2A', 5.5); pth(c, 'M2 66C16 68 24 56 36 48C48 40 62 42 72 38C82 32 95 36 97 43C96 50 84 52 76 52C64 62 46 62 36 60C24 66 12 72 2 66Z', lg(c, 36, 66, '#A07B3B', '#E3CF93'), '#573F1B'); pth(c, 'M40 48L46 56M50 45L56 55M60 44L65 53', null, '#6B4C1E', 2.4); eye(c, 86, 40, 2.8); },
    pigeon: function(c){ bird(c, '#8796A8', '#4F5B6B', '#C9D2DB', '#67768A'); pth(c, 'M61 27C68 34 76 35 83 32L80 42C72 44 63 40 58 33Z', '#3E8C78'); },
    bat: function(c){ var w = '#5B4038'; pth(c, 'M44 42C34 18 16 14 2 22C10 28 8 38 6 48C14 44 20 48 22 56C30 50 38 54 44 62ZM56 42C66 18 84 14 98 22C90 28 92 38 94 48C86 44 80 48 78 56C70 50 62 54 56 62Z', lg(c, 16, 60, '#8B6555', '#5B4038'), '#33211B'); pth(c, 'M44 42L20 20M44 48L8 46M44 54L22 55M56 42L80 20M56 48L92 46M56 54L78 55', null, '#33211B', 1.4); pth(c, 'M50 26C62 30 62 60 50 70C38 60 38 30 50 26Z', lg(c, 26, 70, '#A67C62', '#6E4C3B'), '#33211B'); pth(c, 'M42 30L40 14L49 25ZM58 30L60 14L51 25Z', w, '#33211B'); eye(c, 46, 35, 2.2); eye(c, 54, 35, 2.2); dot(c, 50, 41, 1.8, '#33211B'); },
    mouse: function(c){ pth(c, 'M22 66C8 72 4 58 -2 62', null, '#C58E84', 3.4); pth(c, 'M20 70C14 46 34 36 54 40C62 36 72 36 80 46C88 50 96 56 97 60C94 66 84 66 78 67L74 74H26Z', lg(c, 38, 72, '#A08A74', '#E6D9C6'), '#5C4A3A'); pth(c, 'M66 40C58 24 78 22 78 42Z', '#D9A79B', '#5C4A3A'); dot(c, 97, 60, 2.4, '#8E4A48'); eye(c, 83, 53, 2.9); pth(c, 'M90 62L78 60M90 63L80 66', null, '#5C4A3A', 1); pth(c, 'M34 75H26M72 75H80', null, '#C58E84', 3); },
    camel: function(c){ pth(c, 'M24 50V76M34 52V76M56 52V76M64 50V76', null, '#8F6430', 5); pth(c, 'M16 52C16 38 26 38 32 34C38 14 50 14 54 32C64 36 68 40 74 34C78 28 78 18 82 14C88 10 96 14 98 20C96 24 90 24 87 24C86 40 78 54 64 56C48 60 28 60 16 52Z', lg(c, 14, 58, '#D8A85E', '#B27F3C'), '#6B4719'); pth(c, 'M83 14L82 8L87 12', '#B27F3C', '#6B4719', 1.6); pth(c, 'M16 44C10 50 12 58 10 62', null, '#6B4719', 2.4); eye(c, 88.5, 17.5, 1.9); },
    pig: function(c){ pth(c, 'M26 58V76M36 60V76M60 60V76M70 58V76', null, '#C77F7B', 6.5); pth(c, 'M12 48C12 30 34 26 54 28C66 24 80 28 84 40C92 40 96 44 96 49C96 55 90 57 84 56C78 66 58 68 42 66C22 66 12 60 12 48Z', lg(c, 26, 66, '#F0B5AF', '#DB918C'), '#8C4A48'); pth(c, 'M66 30L70 16L79 31Z', '#DB918C', '#8C4A48'); dot(c, 92.5, 47, 1.4, '#8C4A48'); dot(c, 92.5, 51, 1.4, '#8C4A48'); eye(c, 80, 40, 2.3); pth(c, 'M12 44C4 40 4 50 9 47', null, '#8C4A48', 2); },
    cow: function(c){ pth(c, 'M22 56V77M32 56V77M58 56V77M67 56V77', null, '#EFE8DC', 6); pth(c, 'M22 74V77M32 74V77M58 74V77M67 74V77', null, '#3A2C22', 6); pth(c, 'M12 34C26 26 56 28 68 26C74 16 88 16 90 24C96 32 98 40 94 44C86 46 80 44 76 46C74 58 66 60 54 60H22C12 58 10 44 12 34Z', '#F8F3E9', '#3A2C22'); pth(c, 'M22 32C34 28 40 38 34 46C26 52 18 44 22 32ZM48 40C58 34 66 42 60 52C52 58 44 50 48 40ZM74 20C80 18 82 26 76 32C72 30 72 24 74 20Z', '#3A2C22'); pth(c, 'M74 20L70 10M86 18L90 9', null, '#C9B58F', 3.6); pth(c, 'M88 40C94 38 97 42 94 45C90 47 87 45 88 40Z', '#E3A79C'); eye(c, 86, 28, 2.2); pth(c, 'M12 36C6 44 8 54 6 60', null, '#3A2C22', 2.2); },
    hippo: function(c){ pth(c, 'M22 58V75M34 60V75M54 60V75M64 58V75', null, '#77656C', 9); pth(c, 'M8 48C8 30 28 24 48 26C58 22 66 20 74 24C84 26 98 34 98 46C98 56 88 58 78 55C72 66 54 68 36 66C18 66 8 60 8 48Z', lg(c, 22, 66, '#9B858D', '#C4A6A6'), '#4B3D43'); pth(c, 'M64 23L64 15L71 21Z', '#9B858D', '#4B3D43'); dot(c, 92, 36, 1.8, '#4B3D43'); pth(c, 'M78 51C86 52 92 50 97 46', null, '#4B3D43', 2); eye(c, 75, 29, 2.4); },
    whale: function(c){ pth(c, 'M10 30C4 22 -2 22 -2 16C6 14 12 18 14 24C18 16 26 16 30 18C28 26 22 30 18 32C24 42 34 42 44 38C66 28 94 36 98 50C96 62 74 70 50 68C28 66 14 50 10 30Z', lg(c, 30, 68, '#3F6488', '#7FA2BE'), '#1F3850'); pth(c, 'M40 66C58 72 86 68 97 53C84 58 66 58 52 56Z', '#DDE8EE', '#1F3850', 1.4); pth(c, 'M56 60L50 77L68 63Z', '#355575', '#1F3850'); eye(c, 82, 49, 2.3); pth(c, 'M72 34C70 26 64 24 62 26M73 34C74 26 80 23 83 25', null, '#8CC3DD', 2.6); }
  };
  PLUME.forEach(function(p, i){ ART[X.NAMES[i]] = function(c){ bird(c, p[0], p[1], p[2]); }; });

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    function dataOf(p){ return { id: 'q', taxa: X.NAMES.slice(0, p.m + 1), unit: 'site', cols: p.sites.map(function(x, i){ return { t: 'site ' + (i + 1), s: x }; }) }; }
    function fresh(id){ var D = X.SETS[id]; return { D: D, tree: D.start, sel: null, low: null }; }
    var EX = { animals: fresh('animals'), whales: fresh('whales') }, tab = 'animals', S = { mode: 'explore', q: null, st: EX.animals }, G = null, dpr = 1, font = 'sans-serif', bg = null, SPR = {}, MIN = {};
    function minOf(D){ if(!MIN[D.id]) MIN[D.id] = X.search(D.taxa.length - 1, D.cols.map(function(c){ return c.s; })); return MIN[D.id]; }
    function sites(){ return S.st.D.cols.map(function(c){ return c.s; }); }

    /* ---- the stage */
    var WHY = { animals: 'The best tree needs the fewest changes', whales: 'DNA insertions almost never happen twice' };
    var stage = el('div', 'pl-stage'), head = K.head({ purpose: WHY.animals, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var tabs = K.tabs({ label: 'Which animals', big: true, value: 'animals', items: [{ value: 'animals', label: 'Animals and their traits', short: 'Animals' }, { value: 'whales', label: 'Where do whales belong?', short: 'Whales' }], onChange: function(v){ setTab(v); } });
    var scene = el('div', 'pl-scene', '<svg class="pl-size" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="pl-cv" role="img"></canvas>');
    var size = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var hits = el('div', 'pl-hits'); layer.el.appendChild(hits);
    var below = el('div', 'pl-below'); below.hidden = true;
    var cause = K.cause({ label: 'What the tree needs' }), why = el('div', 'pl-why'); why.appendChild(cause.el);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [head.el, tabs.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 350); }
    var bar = el('div', 'pl-bar'); layer.el.appendChild(bar);
    var bCount = el('button', 'pl-b is-main', K.icon('play') + '<span>Count the changes</span>'), bUndo = el('button', 'pl-b', '<span>Undo</span>'), bAgain = el('button', 'pl-b is-ic', K.icon('again') + '<span>Start again</span>');
    bAgain.setAttribute('aria-label', 'Start again'); bAgain.title = 'Start again'; [bCount, bUndo, bAgain].forEach(function(b){ b.type = 'button'; bar.appendChild(b); });
    bCount.addEventListener('click', function(){ first(); tour.did('count'); playCount(); T.event('evolution-tool-use', { tool: SLUG, what: 'count' }); });
    bUndo.addEventListener('click', function(){ var st = S.st; if(!st.past || !st.past.length) return; st.tree = st.past.pop(); regrow(false); });
    bAgain.addEventListener('click', function(){ var st = S.st; first(); if(S.q) st.tree = S.q.p.tree; else { st.tree = st.D.start; st.low = null; st.sel = null; } st.past = []; regrow(false); });

    /* ================================================================ layout */
    function movable(){ return !S.q || S.q.p.type === 'best' && !S.q.done; }
    function counted(){ var q = S.q; return !q || q.done || q.p.type === 'best'; } // else the counts would give the answer away
    function wordy(){ return S.st.D.id === 'animals'; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800; if(vw >= 1000){ scene.style.height = ''; return; }
      var ph = vw < 600, n = S.st.D.taxa.length, need = (S.q && !movable() ? 0 : 54) + (wordy() ? 98 : ph && !S.q ? 64 : 46) + n * (ph ? 50 : 60) + 50; if(S.q){ scene.style.height = need + 'px'; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0); scene.style.height = clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 92 : 104)), need, Math.max(need, ph ? 620 : 760)) + 'px';
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return; fitHeight();
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight); if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      font = getComputedStyle(scene).fontFamily || 'sans-serif'; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; size.setAttribute('viewBox', '0 0 ' + W + ' ' + H); size.setAttribute('width', W); size.setAttribute('height', H);
      var nar = W < 620, D = S.st.D, n = D.taxa.length, k = D.cols.length, g = { W: W, H: H, nar: nar, n: n, k: k };
      g.low = wordy() && !nar && H < 560; g.bar = S.q && !movable() ? 0 : g.low ? 8 : 54; g.head = wordy() ? 96 : nar ? (S.q ? 40 : 62) : 44; g.foot = S.q && S.q.p.type === 'informative' ? 12 : nar ? 40 : 46; g.y0 = g.bar + g.head; g.rh = (H - g.y0 - g.foot - (S.q && window.innerWidth >= 1000 ? 26 : 0)) / n; g.yF = g.y0 + g.rh * n;
      g.cw = nar ? clamp(W * (wordy() ? 0.38 : 0.4) / k, 16, 30) : clamp(W * 0.42 / k, 26, 74); g.mx = W - g.cw * k - (nar ? (wordy() ? 20 : 5) : wordy() ? 34 : 16); g.side = W >= 860; g.aw = nar ? 52 : g.side ? 200 : 92; g.ax = nar ? 27 : g.side ? 58 : 46; g.xT = g.mx - g.aw; g.x0 = nar ? 11 : 26;
      g.as = Math.min(nar ? 40 : 84, (g.rh - (nar ? 13 : g.side ? 5 : 20)) / 0.8); g.kr = nar ? 7 : 9; g.mr = nar ? 8 : 11.5;
      G = g; bg = null; SPR = {}; plan(); if(!A.nodes.length || force) snap(); place(); paint();
    }
    // the tree lies on its side: tips in a column at the right, each branch point as far left as it is deep
    var A = { nodes: [], marks: [], morph: 1 }, raf = 0, last = 0, now0 = 0, seen = true, script = null, drag = null, picked = null;
    function plan(){ // where every node of the current tree belongs; an old node is reused for the new one it shares most tips with
      var st = S.st, t = st.tree, list = [], row = 0, old = A.nodes.slice(), yOf = function(i){ return G.y0 + G.rh * (i + 0.5); };
      if(!t){ var ord = st.D.taxa.map(function(_, i){ return i; }); ord.forEach(function(i, r){ list.push({ k: String(i), tip: i, tx: G.xT, ty: yOf(r), up: 'star' }); }); list.push({ k: 'star', tx: mix(G.x0, G.xT, 0.55), ty: (yOf(0) + yOf(ord.length - 1)) / 2, up: null, star: true }); }
      else { var need = room(t), deep = {}, hm = (function h(x){ return (deep[X.key(x)] = typeof x === 'number' ? 0 : Math.max(h(x[0]) + need(x[0]), h(x[1]) + need(x[1]))); })(t);
        (function walk(x, up){ var k = X.key(x), o; if(typeof x === 'number'){ o = { k: k, tip: x, ty: yOf(row++), up: up }; o.tx = G.xT; list.push(o); return o; } var a = walk(x[0], k), b = walk(x[1], k); o = { k: k, ty: (a.ty + b.ty) / 2, up: up }; o.tx = G.xT - (G.xT - G.x0) * deep[k] / hm; list.push(o); return o; })(t, null); }
      list.forEach(function(o){ var f = old.filter(function(q){ return q.k === o.k; })[0]; if(!f && o.tip == null){ var mine = o.k.split('.'), best = 0; old.forEach(function(q){ if(q.tip != null) return; var c = q.k.split('.').filter(function(x){ return mine.indexOf(x) >= 0; }).length, j = c / (q.k.split('.').length + mine.length - c); if(j > best){ best = j; f = q; } }); } o.x = o.sx = f ? f.x : o.tx; o.y = o.sy = f ? f.y : o.ty; });
      A.nodes = list; A.by = {}; list.forEach(function(o){ A.by[o.k] = o; });
    }
    // how long each branch should be, in px: room for its changes in one row or, when the tree gets too wide, in two.
    // While the counts are hidden all branches ask for the same, so the drawing gives nothing away.
    function room(t){
      var n = {}, rows = 1, ends = 2 * G.kr + (G.nar ? 4 : 10), on = counted(); if(on) sites().forEach(function(x){ X.fitch(t, x).changes.forEach(function(c){ n[c.clade] = (n[c.clade] || 0) + 1; }); });
      function need(x){ var k = X.key(x), tip = typeof x === 'number'; return !on ? 1 : Math.max(G.nar ? 20 : 34, Math.ceil((n[k] || 0) / rows) * 2 * G.mr + (tip ? ends / 2 : ends)); }
      function wide(x){ return typeof x === 'number' ? 0 : Math.max(wide(x[0]) + need(x[0]), wide(x[1]) + need(x[1])); }
      if(on && wide(t) > G.xT - G.x0) rows = 2; return need;
    }
    function snap(){ A.nodes.forEach(function(o){ o.x = o.sx = o.tx; o.y = o.sy = o.ty; }); A.morph = 1; }
    function marksNow(){ // every change of every site, from the root outward
      var st = S.st, o = []; if(!st.tree) return o; sites().forEach(function(x, i){ var f = X.fitch(st.tree, x), ex = f.n > X.least(x); f.changes.forEach(function(c){ o.push({ col: i, k: c.clade, from: c.from, to: c.to, extra: ex, a: 0, at: 0 }); }); });
      o.forEach(function(m){ m.d = A.by[m.k].tx; }); o.sort(function(a, b){ return a.d - b.d || a.col - b.col; }); return o;
    }
    function setMarks(mode){ // 'pop': one after another; 'all': there at once; 'none'
      A.marks = counted() && mode !== 'none' ? marksNow() : []; A.marks.forEach(function(m, i){ if(mode === 'all'){ m.a = 1; m.at = 0; } else m.at = now0 + 0.5 + i * Math.min(0.09, 1.1 / A.marks.length); });
    }
    function shown(i){ var n = 0; A.marks.forEach(function(m){ if(m.a >= 0.5 && (i == null || m.col === i)) n++; }); return n; }

    /* ---- changing the tree */
    function apply(a, b){
      var st = S.st, t = X.move(st.tree, a, b); drop(); if(!t){ paint(); return false; } (st.past = st.past || []).push(st.tree); if(st.past.length > 60) st.past.shift(); st.tree = t; tour.did('move'); A.focus = hits.contains(document.activeElement) ? 'n' + a : null; regrow(true); if(S.q) S.q.touched(); return true;
    }
    function regrow(moved){
      script = null; drop(); var st = S.st, was = st.now; plan(); if(K.reduced()){ snap(); setMarks('all'); } else { A.morph = 0; setMarks('pop'); }
      st.now = st.tree ? X.score(st.tree, sites()) : null; bUndo.disabled = !(st.past && st.past.length); words(moved ? was : null); place(); if(K.reduced()) paint(); else run();
    }
    function run(){ if(K.reduced()){ paint(); return; } if(!raf && seen && !document.hidden){ last = 0; raf = requestAnimationFrame(tick); } }
    function moving(){ return A.morph < 1 || !!script || !!drag || !!picked || A.marks.some(function(m){ return m.a < 1; }); }
    function tick(t){
      raf = 0; if(!G || stage.hidden) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; now0 += dt;
      if(A.morph < 1){ A.morph = Math.min(1, A.morph + dt / 0.5); var e = ease(A.morph); A.nodes.forEach(function(o){ o.x = mix(o.sx, o.tx, e); o.y = mix(o.sy, o.ty, e); }); if(A.morph === 1) place(); }
      A.marks.forEach(function(m){ if(m.at != null && now0 >= m.at && m.a < 1) m.a = Math.min(1, m.a + dt / 0.18); });
      if(script) while(script && script.i < script.steps.length && now0 - script.t0 >= script.steps[script.i][0]) script.steps[script.i++][1]();
      paint(); if((moving() || !K.reduced()) && seen && !document.hidden) raf = requestAnimationFrame(tick); // the animals keep breathing
    }
    // the count as a film: one trait at a time, the branches in the color of its states, its changes marked
    function playCount(){
      var st = S.st, D = st.D; st.sel = null; if(K.reduced()){ setMarks('all'); words(); paint(); return; } setMarks('pop'); A.marks.forEach(function(m){ m.at = null; m.a = 0; }); var steps = [];
      D.cols.forEach(function(c, i){ steps.push([0.2 + i * 1.15, function(){ st.sel = i; var mine = A.marks.filter(function(m){ return m.col === i; }); mine.forEach(function(m, j){ m.at = now0 + 0.35 + j * 0.22; }); if(!S.q) cause.set([{ t: c.t, role: 'site' }, { t: X.chg(mine.length) + (mine.length > X.least(c.s) ? ', where ' + X.least(c.s) + ' could do' : ''), role: mine.length > X.least(c.s) ? 'extra' : 'fit' }]); }]); });
      steps.push([0.5 + D.cols.length * 1.15, function(){ st.sel = null; script = null; words(); place(); }]); script = { t0: now0, i: 0, steps: steps }; run();
    }

    /* ================================================================ hands: drag a bird or a branch point, or tap it and then a branch */
    function branches(){ return A.nodes.filter(function(o){ return o.up && !o.star; }); }
    function canGo(a, b){ return !!X.move(S.st.tree, a, b); }
    function seg(o){ var p = A.by[o.up]; return { x0: p.x, x1: o.x, y: o.y, py: p.y }; }
    function near(x, y, a){ var best = null, bd = G.nar ? 34 : 46; branches().forEach(function(o){ if(!canGo(a, o.k)) return; var g = seg(o), dx = x < g.x0 ? g.x0 - x : x > g.x1 ? x - g.x1 : 0, d = Math.hypot(dx, y - g.y), dv = Math.hypot(x - g.x0, y < Math.min(g.y, g.py) ? Math.min(g.y, g.py) - y : y > Math.max(g.y, g.py) ? y - Math.max(g.y, g.py) : 0) + 6; d = Math.min(d, dv); if(d < bd){ bd = d; best = o; } }); return best; }
    function local(e){ var r = scene.getBoundingClientRect(), k = r.width / G.W || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    function drop(){ drag = null; picked = null; hits.classList.remove('is-pick'); }
    function nm(k){ var a = k.split('.').map(function(i){ return S.st.D.taxa[+i]; }); return a.length === 1 ? a[0] : 'the branch with ' + X.list(a); }
    function first(){ cue.hide(true); }
    function place(){
      if(!G) return; var act = document.activeElement, keep = A.focus || (act && hits.contains(act) ? act.dataset.id : null); A.focus = null; hits.innerHTML = ''; bCount.hidden = !!S.q; bAgain.hidden = bUndo.hidden = !movable(); bar.hidden = !!S.q && !movable(); bUndo.disabled = !(S.st.past && S.st.past.length);
      function hit(id, cls, x, y, w, h, label, fn){ var b = el('button', 'pl-hit ' + cls); b.type = 'button'; b.dataset.id = id; b.style.cssText = 'left:' + (x - w / 2) + 'px;top:' + (y - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px'; b.setAttribute('aria-label', label); if(fn) b.addEventListener('click', fn); hits.appendChild(b); return b; }
      if(movable()) A.nodes.forEach(function(o){ if(!o.up || o.k === '0') return; var tip = o.tip != null; if(!tip && o.k.split('.').length >= S.st.D.taxa.length - 1) return;
        var b = tip ? hit('n' + o.k, 'is-tip', G.xT + G.aw / 2, o.ty, G.aw, Math.max(40, G.rh - 2), 'Move ' + nm(o.k)) : hit('n' + o.k, 'is-node', o.tx, o.ty, 40, 40, 'Move ' + nm(o.k)); grab(b, o.k); });
      if(picked) branches().forEach(function(o){ if(!canGo(picked, o.k)) return; var g = seg(o), b = hit('b' + o.k, 'is-to', (g.x0 + g.x1) / 2, g.y, Math.max(34, Math.min(60, g.x1 - g.x0)), 34, 'Attach to the branch of ' + nm(o.k).replace('the branch with ', ''), function(){ var a = picked; apply(a, o.k); }); b.addEventListener('mouseenter', function(){ picked && (hits.over = o.k); }); b.addEventListener('mouseleave', function(){ hits.over = null; }); });
      var tapQ = S.q && S.q.p.tapCols && !S.q.done; S.st.D.cols.forEach(function(c, i){ var b = hit('c' + i, 'is-col', G.mx + G.cw * (i + 0.5), wordy() ? G.y0 - G.head / 2 : (G.y0 + G.yF) / 2 - G.head / 2, G.cw, wordy() ? G.head : G.yF - G.y0 + G.head, tapQ ? 'Site ' + (i + 1) + ', ' + c.s.split('').join(' ') : 'Follow ' + c.t, function(){ first(); if(tapQ){ var a = S.q.tap, j = a.indexOf(i); if(j < 0) a.push(i); else a.splice(j, 1); S.q.touched(); } else if(!S.q || S.q.done){ if(script){ script = null; setMarks('all'); } S.st.sel = S.st.sel === i ? null : i; if(!S.q) words(); } place(); paint(); });
        if(tapQ) b.setAttribute('aria-pressed', String(S.q.tap.indexOf(i) >= 0)); else if(S.q && !S.q.done) b.hidden = true; else b.setAttribute('aria-pressed', String(S.st.sel === i)); });
      if(keep){ var k2 = hits.querySelector('[data-id="' + keep + '"]') || hits.querySelector('.is-tip'); if(k2) try{ k2.focus({ preventScroll: true }); }catch(e){} }
      if(cue.active()) cue.place();
    }
    function grab(b, k){
      var d0 = null; b.addEventListener('pointerdown', function(e){ if(e.button) return; if(script){ script = null; S.st.sel = null; setMarks('all'); } d0 = local(e); try{ b.setPointerCapture(e.pointerId); }catch(x){} });
      b.addEventListener('pointermove', function(e){ if(!d0) return; var p = local(e); if(!drag && Math.hypot(p[0] - d0[0], p[1] - d0[1]) > 7){ picked = null; drag = { k: k, x: p[0], y: p[1], to: null }; hits.classList.add('is-drag'); first(); } if(drag){ drag.x = p[0]; drag.y = p[1]; var o = near(p[0], p[1], k); drag.to = o ? o.k : null; run(); if(K.reduced()) paint(); } });
      function up(e){ if(!d0) return; d0 = null; hits.classList.remove('is-drag'); if(drag){ var to = drag.to, a = drag.k; b.moved = true; setTimeout(function(){ b.moved = false; }, 60); drag = null; if(e.type === 'pointerup' && to) apply(a, to); else { paint(); } } }
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      b.addEventListener('click', function(){ if(b.moved) return; first(); picked = picked === k ? null : k; hits.over = null; hits.classList.toggle('is-pick', !!picked); if(!S.q && picked) cause.set([{ t: nm(k), role: 'site' }, { t: 'now tap the branch where it should go', role: 'fit' }]); else if(!S.q) words(); say(picked ? 'Picked ' + nm(k) + '. Choose a branch to attach it to.' : 'Put back.'); place(); run(); });
    }
    scene.addEventListener('keydown', function(e){ if(e.key === 'Escape' && (picked || drag)){ e.stopPropagation(); drop(); place(); words(); run(); } });

    /* ================================================================ painting */
    function footY(y){ return Math.min(y + G.rh / 2 - (G.nar ? 12 : G.side ? 7 : 18), y + G.as * 0.46); } // where the feet of the animal in this row stand
    function drawBg(){
      var v = document.createElement('canvas'), c = v.getContext('2d'), W = G.W, H = G.H, i, g; v.width = cv.width; v.height = cv.height; c.scale(dpr, dpr);
      g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#DCECE6'); g.addColorStop(0.5, '#EEF2DD'); g.addColorStop(1, '#DDE3BE'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(120,150,110,.16)'; for(i = 0; i < 3; i++){ c.beginPath(); c.moveTo(0, H); for(var x = 0; x <= W; x += 20) c.lineTo(x, H * (0.68 + i * 0.1) - Math.sin(x / (150 + i * 60) + i * 2) * 26); c.lineTo(W, H); c.closePath(); c.fill(); }
      for(i = 0; i < G.n; i++){ var yy = footY(G.y0 + G.rh * (i + 0.5)) - 2; g = c.createLinearGradient(0, yy, 0, yy + 9); g.addColorStop(0, '#A9BF77'); g.addColorStop(1, '#8BA35B'); c.fillStyle = g; c.beginPath(); c.ellipse(G.xT + G.ax, yy, G.as * 0.56, G.nar ? 3.4 : 6, 0, 0, 7); c.fill(); }
      // the table, a sheet of paper
      c.save(); c.shadowColor = 'rgba(40,50,30,.25)'; c.shadowBlur = 10; c.shadowOffsetY = 2; c.fillStyle = '#FFFDF5'; c.fillRect(G.mx - 3, G.y0, G.cw * G.k + 6, G.rh * G.n + G.foot - 4); c.restore();
      for(i = 1; i < G.n; i += 2){ c.fillStyle = 'rgba(120,110,70,.07)'; c.fillRect(G.mx - 3, G.y0 + i * G.rh, G.cw * G.k + 6, G.rh); }
      return v;
    }
    function text(c, t, x, y, px, col, al, w, halo){ c.font = (w || 800) + ' ' + px + 'px ' + font; c.textAlign = al || 'left'; c.textBaseline = 'middle'; if(halo){ c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(240,244,226,.92)'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
    function sprite(name){ if(SPR[name]) return SPR[name]; var u = G.as / 100, v = document.createElement('canvas'), c = v.getContext('2d'); v.width = Math.ceil((G.as + 10) * dpr); v.height = Math.ceil((G.as * 0.8 + 10) * dpr); c.scale(dpr, dpr); c.translate(5, 5); c.scale(u, u); ART[name](c); return (SPR[name] = v); }
    function animal(c, i, x, y, al, t){ var w = G.as + 10, h = G.as * 0.8 + 10, br = K.reduced() ? 0 : Math.sin(now0 * 1.9 + i * 1.7) * 0.018; c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(1 - br * 0.5, 1 + br); if(t) c.rotate(t); c.drawImage(sprite(S.st.D.taxa[i]), -w / 2, -h + 5, w, h); c.restore(); }
    function limb(c, o, col, w){ var p = A.by[o.up], r = Math.min(10, Math.abs(o.y - p.y), Math.max(0, o.x - p.x)); c.beginPath(); c.moveTo(p.x, p.y); if(Math.abs(o.y - p.y) < 1) c.lineTo(o.x, o.y); else { c.lineTo(p.x, o.y - Math.sign(o.y - p.y) * r); c.quadraticCurveTo(p.x, o.y, p.x + r, o.y); c.lineTo(o.x, o.y); } c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
    function inside(k, a){ var L = a.split('.'); return k.split('.').every(function(x){ return L.indexOf(x) >= 0; }); }
    function paint(){
      if(!G) return; var c = cx, st = S.st, D = st.D, q = S.q, nar = G.nar, W = G.W, i, sel = st.sel, bw = nar ? 4.5 : 7, held = drag ? drag.k : picked, on = counted(), tapQ = q && q.p.tapCols;
      if(!bg) bg = drawBg(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // the big number
      var tot = shown(), bx = nar ? 12 : 24, by = G.low ? 76 : G.bar + (wordy() ? (nar ? 28 : 30) : nar ? 22 : 25);
      if(on && st.tree){ var big = nar ? 32 : wordy() ? 42 : 36; c.font = '900 ' + big + 'px ' + font; var tw = c.measureText(String(tot)).width; text(c, String(tot), bx, by, big, INK, 'left', 900, true); text(c, tot === 1 ? 'change' : 'changes', bx + tw + 8, by + (nar ? 4 : 6), nar ? 14 : 18, INK, 'left', 900, true); if(!q && st.low != null) text(c, 'fewest so far: ' + st.low, !G.low && (wordy() || nar) ? bx : bx + tw + 100, !G.low && (wordy() || nar) ? by + (nar ? 25 : 32) : by + 6, nar ? 12 : 14.5, '#4B5A48', 'left', 800, true); }
      else if(q && q.p.type === 'pick') text(c, 'Which tree?', bx, by, nar ? 16 : 20, INK, 'left', 900, true);
      // columns
      for(i = 0; i < G.k; i++){ var x = G.mx + G.cw * i, lit = tapQ && !q.done ? q.tap.indexOf(i) >= 0 : sel === i, okC = tapQ && q.done && q.p.key.indexOf(i) >= 0; if(lit || okC){ c.fillStyle = okC ? 'rgba(20,140,90,.22)' : 'rgba(242,167,27,.3)'; c.fillRect(x, G.y0 - (wordy() ? 4 : G.head - 6), G.cw, G.yF - G.y0 + (wordy() ? 4 : G.head - 6) + G.foot - 4); }
        var hx = x + G.cw / 2; if(wordy()){ c.save(); c.translate(hx + (nar ? 3 : 0), G.y0 - (nar ? 19 : 28)); c.rotate(nar ? -1.05 : G.cw > 60 ? -0.6 : -0.9); text(c, D.cols[i].t, 0, 0, nar ? 12 : 14.5, INK, 'left', lit ? 900 : 800, true); c.restore(); c.beginPath(); c.arc(hx, G.y0 - (nar ? 9 : 14), nar ? 7 : 10, 0, 7); c.fillStyle = '#46524B'; c.fill(); text(c, D.cols[i].l, hx, G.y0 - (nar ? 8.5 : 13.5), nar ? 10 : 13.5, '#fff', 'center', 900); } else { if(tapQ && !q.done){ c.beginPath(); c.arc(hx, G.y0 - 20, nar ? 12 : 15, 0, 7); c.fillStyle = lit ? '#8A5A00' : '#fff'; c.fill(); c.lineWidth = 2; c.setLineDash(lit ? [] : [4, 3]); c.strokeStyle = '#8A5A00'; c.stroke(); c.setLineDash([]); } text(c, String(i + 1), hx, G.y0 - 20, nar ? 14 : 16, tapQ && !q.done && lit ? '#fff' : INK, 'center', 900, !(tapQ && !q.done)); } }
      if(!wordy() && !(nar && G.cw * G.k < 90)) text(c, D.unit + 's', G.mx - (nar ? 6 : 8), G.y0 - 20, nar ? 12 : 14, '#4B5A48', 'right', 800, true);
      A.nodes.forEach(function(o){ if(o.tip == null) return; for(var j = 0; j < G.k; j++){ var v = D.cols[j].s[o.tip], X0 = G.mx + G.cw * (j + 0.5), dim = sel != null && sel !== j ? 0.35 : 1, r = Math.min(G.cw * 0.4, G.rh * 0.32, 17); c.globalAlpha = dim; if(v === '1' || v === '0'){ c.beginPath(); c.arc(X0, o.y, v === '1' ? r * 0.8 : r * 0.42, 0, 7); if(v === '1'){ c.fillStyle = STATE['1']; c.fill(); } else { c.lineWidth = 1.8; c.strokeStyle = '#A79F88'; c.stroke(); } } else { c.fillStyle = STATE[v]; c.beginPath(); if(c.roundRect) c.roundRect(X0 - r, o.y - r, 2 * r, 2 * r, r * 0.35); else c.rect(X0 - r, o.y - r, 2 * r, 2 * r); c.fill(); text(c, v, X0, o.y + 0.5, r * 1.25, '#fff', 'center', 900); } c.globalAlpha = 1; } });
      // the counts under the table
      var noFoot = q && q.p.type === 'informative'; if(!noFoot){ c.fillStyle = '#EDE6CD'; c.fillRect(G.mx - 3, G.yF, G.cw * G.k + 6, G.foot - 4); text(c, nar ? 'changes' : 'changes needed', G.mx - 9, G.yF + G.foot / 2 - 2, nar ? 12 : 14.5, INK, 'right', 800, true); }
      for(i = 0; !noFoot && i < G.k; i++){ var nn = shown(i), ex = nn > X.least(D.cols[i].s), xx = G.mx + G.cw * (i + 0.5), yy = G.yF + G.foot / 2 - 2; if(on && st.tree){ if(ex){ c.beginPath(); c.arc(xx, yy, Math.min(G.cw * 0.47, nar ? 12 : 15), 0, 7); c.fillStyle = EXTRA; c.fill(); } text(c, String(nn), xx, yy + 0.5, nar ? 15 : 19, ex ? '#fff' : FIT, 'center', 900); } else text(c, '?', xx, yy, nar ? 15 : 18, '#7D775F', 'center', 900); }
      // the tree
      var f = sel != null && st.tree && on ? X.fitch(st.tree, D.cols[sel].s) : null;
      branches().forEach(function(o){ var a = held && inside(o.k, held) ? 0.35 : 1; c.globalAlpha = a; limb(c, o, 'rgba(255,255,255,.75)', bw + 4); }); branches().forEach(function(o){ var a = held && inside(o.k, held) ? 0.35 : 1; c.globalAlpha = a; limb(c, o, f ? STATE[f.state[o.k]] : WOOD, bw); }); c.globalAlpha = 1;
      if(!st.tree) text(c, '?', A.by.star.x - (nar ? 26 : 44), A.by.star.y, nar ? 34 : 52, WOOD, 'center', 900, true);
      var root = A.nodes.filter(function(o){ return !o.up; })[0]; if(st.tree){ c.beginPath(); c.moveTo(root.x, root.y); c.lineTo(root.x - 9, root.y); c.lineWidth = bw; c.strokeStyle = f ? STATE[f.state[root.k]] : WOOD; c.stroke(); }
      if(held){ var to = drag ? drag.to : hits.over; branches().forEach(function(o){ if(o.k === to) limb(c, o, GOLD, bw + 5); else if(picked && canGo(picked, o.k)){ var g = seg(o), pu = K.reduced() ? 1 : 0.75 + 0.25 * Math.sin(now0 * 5); c.beginPath(); c.arc((g.x0 + g.x1) / 2, g.y, nar ? 8 : 10, 0, 7); c.fillStyle = GOLD; c.globalAlpha = pu; c.fill(); c.globalAlpha = 1; text(c, '+', (g.x0 + g.x1) / 2, g.y + 0.5, nar ? 15 : 18, '#3A2600', 'center', 900); } }); }
      // branch points: white with an arrow when they can be moved
      A.nodes.forEach(function(o){ if(o.tip != null || o.star) return; var mv = movable() && o.up && o.k.split('.').length < G.n - 1; c.beginPath(); c.arc(o.x, o.y, mv ? G.kr : bw * 0.62, 0, 7); c.fillStyle = mv ? '#fff' : WOOD; c.fill(); if(mv){ c.lineWidth = held === o.k ? 5 : 3; c.strokeStyle = held === o.k ? GOLD : '#7A3B08'; c.stroke(); var h = G.kr * 0.5; c.beginPath(); c.moveTo(o.x, o.y - h); c.lineTo(o.x, o.y + h); c.moveTo(o.x - h * 0.6, o.y - h * 0.4); c.lineTo(o.x, o.y - h); c.lineTo(o.x + h * 0.6, o.y - h * 0.4); c.moveTo(o.x - h * 0.6, o.y + h * 0.4); c.lineTo(o.x, o.y + h); c.lineTo(o.x + h * 0.6, o.y + h * 0.4); c.lineWidth = 1.7; c.strokeStyle = '#7A3B08'; c.stroke(); } });
      // the changes, on their branches (not while a branch is in the hand)
      A.least = 99; if(!picked) { var per = {}; A.marks.forEach(function(m){ (per[m.k] = per[m.k] || []).push(m); }); Object.keys(per).forEach(function(k){ var L = per[k], o = A.by[k], g = o && o.up ? seg(o) : null; if(!g || A.morph < 1 && L[0].a <= 0) return; var x0 = g.x0 + (nar ? 3 : 7), x1 = g.x1 - (o.tip != null ? 1 : G.kr + 1), n = L.length, rows = n > 1 && (x1 - x0) / n < G.mr * 1.7 ? 2 : 1, per2 = Math.ceil(n / rows), step = (x1 - x0) / per2, r = clamp(step / 2 + 0.6, nar ? 5.5 : 8, G.mr); A.least = Math.min(A.least, r);
        L.forEach(function(m, j){ if(m.a <= 0) return; var row = Math.floor(j / per2), x = x0 + step * ((j % per2) + 0.5), y = g.y + (rows > 1 ? (row ? r * 0.95 : -r * 0.95) : 0), z = m.a < 1 ? 0.4 + 0.9 * Math.sin(m.a * PI * 0.62) : 1, dim = sel != null && m.col !== sel ? 0.18 : drag ? 0.4 : 1, lab = wordy() ? D.cols[m.col].l : String(m.col + 1); c.globalAlpha = dim * Math.min(1, m.a * 2); c.save(); c.translate(x, y); c.scale(z, z); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = m.extra ? EXTRA : FIT; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); text(c, lab, 0, 0.5, r * 1.25, '#fff', 'center', 900); if(D.unit !== 'site' && m.to === '0'){ c.beginPath(); c.moveTo(-r * 0.75, r * 0.75); c.lineTo(r * 0.75, -r * 0.75); c.lineWidth = 2.2; c.strokeStyle = '#fff'; c.stroke(); } c.restore(); c.globalAlpha = 1;
          if(m.a === 1 && dim === 1 && (sel === m.col || !nar && wordy() && n === 1 && step > 74)) text(c, tag(m), clamp(x, x0 + 20, W), y - r - 9, nar ? 11.5 : 13, m.extra ? EXTRA : FIT, 'center', 900, true); }); }); }
      // the animals and their names. Until the first move the one the cue names stands in a glow
      if(!q && cue.active()){ var star = A.by[tab === 'whales' ? '4' : '5'], gl = K.reduced() ? 0.6 : 0.5 + 0.25 * Math.sin(now0 * 3.2), gx = star.x + G.ax, gy = footY(star.y) - G.as * 0.36, gr = c.createRadialGradient(gx, gy, G.as * 0.2, gx, gy, G.as * 0.74); gr.addColorStop(0, 'rgba(255,196,60,' + (gl + 0.2) + ')'); gr.addColorStop(1, 'rgba(255,196,60,0)'); c.fillStyle = gr; c.beginPath(); c.arc(gx, gy, G.as * 0.74, 0, 7); c.fill(); }
      A.nodes.forEach(function(o){ if(o.tip == null) return; var h = held && inside(o.k, held), ax = o.x + G.ax, ay = footY(o.y); animal(c, o.tip, ax, ay, h && drag ? 0.3 : 1, h && picked && !K.reduced() ? Math.sin(now0 * 7) * 0.06 : 0); var N = D.taxa[o.tip]; if(nar) text(c, N, ax, ay + 6, N.length > 7 ? 10.5 : 11.5, INK, 'center', 800, true); else if(G.side) text(c, N, ax + G.as * 0.62 + 4, o.y, 16, INK, 'left', 900, true); else text(c, N, ax, ay + 11, 14, INK, 'center', 900, true); });
      if(drag){ var hk = drag.k.split('.'), tg = drag.to && A.by[drag.to]; if(tg){ var sg = seg(tg), mx = clamp(drag.x, sg.x0 + 4, sg.x1 - 4); c.beginPath(); c.setLineDash([6, 5]); c.moveTo(mx, sg.y); c.lineTo(drag.x, drag.y - 8); c.lineWidth = 4; c.strokeStyle = GOLD; c.stroke(); c.setLineDash([]); } hk.slice(0, 4).forEach(function(i2, j){ animal(c, +i2, drag.x + (j - (Math.min(hk.length, 4) - 1) / 2) * G.as * 0.62, drag.y + G.as * 0.34, 0.96, 0); }); }
    }
    function tag(m){ var t = S.st.D.cols[m.col].t, u = S.st.D.unit; return u === 'site' ? m.from + ' to ' + m.to : sel2(m) ? (m.to === '1' ? 'gained' : 'lost') : m.to === '1' ? t : t + ' lost'; }
    function sel2(m){ return S.st.sel === m.col; }

    /* ---- words */
    function words(was){
      var st = S.st, D = st.D, q = S.q, t; st.now = st.tree ? X.score(st.tree, sites()) : null; if(q){ cv.setAttribute('aria-label', (st.tree ? 'Tree: ' + txt(st.tree) + '. ' : 'The tree is not known. ') + 'Table: ' + D.taxa.map(function(n, i){ return n + ' ' + D.cols.map(function(c){ return c.s[i]; }).join(' '); }).join('; ') + '.'); refLater(); return; }
      var T0 = X.sum(st.now), z = minOf(D); st.low = st.low == null ? T0 : Math.min(st.low, T0);
      if(T0 === z.min) cause.take(D.id === 'animals' ? 'No tree needs fewer: all ' + z.n + ' were scored. Wings still change twice, so birds and bats got them separately.' : 'Every insertion changes once, so no tree can need fewer. The whale’s closest relative here is the hippo.');
      else if(st.sel != null){ var c = D.cols[st.sel], n = st.now[st.sel]; cause.set([{ t: c.t, role: 'site' }, { t: X.chg(n) + (n > X.least(c.s) ? ' on this tree, where 1 could do' : ': it fits this tree'), role: n > X.least(c.s) ? 'extra' : 'fit' }]); }
      else cause.set(X.chain(D, st.now, was, z.min, window.innerWidth < 600));
      t = 'Tree: ' + txt(st.tree) + '. ' + X.chg(T0) + '.'; cv.setAttribute('aria-label', t); say(X.chg(T0) + '. ' + cause.text()); refLater();
    }
    function txt(t){ return typeof t === 'number' ? S.st.D.taxa[t] : '(' + txt(t[0]) + ', ' + txt(t[1]) + ')'; }
    function narrow(){ return window.innerWidth < 1000; }
    function seeTop(){ if(!narrow()) return; requestAnimationFrame(function(){ var d = scene.getBoundingClientRect().top - 64; if(d < 0) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); }); }

    /* ---- cue, tour, "?" */
    function hitEl(id){ return hits.querySelector('[data-id="' + id + '"]'); }
    var cueW = K.cue(layer, { key: 'evo-pl-move', text: 'Drag the whale to another branch', side: 'above', at: function(){ var o = A.by['0']; return [(G.x0 + G.xT) / 2, o.ty + (G.nar ? 50 : 48)]; } });
    var cueA = K.cue(layer, { key: 'evo-pl-move', text: 'Drag the bat to another branch', side: 'above', at: function(){ var o = A.by['0']; return [(G.x0 + G.xT) / 2, o.ty + (G.nar ? 50 : 48)]; } }); // over the outgroup's branch, which never has a mark; the animal it names glows
    var cue = { is: function(){ return tab === 'whales' ? cueW : cueA; }, show: function(){ cue.is().show(); }, hide: function(u){ cueA.hide(u); cueW.hide(u); }, place: function(){ cue.is().place(); }, active: function(){ return cueA.active() || cueW.active(); } };
    var tour = K.tour({ key: 'evo-pl', label: 'Show me how', steps: [
      { id: 'move', text: 'Drag the bat onto the branch of the mouse. The tree regrows and the changes are counted again.', target: function(){ return hitEl('n5') || cv; } },
      { id: 'count', text: 'Watch the count, one trait at a time. A trait that changes more than once is orange.', target: function(){ return bCount; } },
      { id: 'col', text: 'Tap a trait to see which branches have it. Then try to get below your fewest.', target: function(){ return hitEl('c7') || cv; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); if(!S.q){ EX.animals = fresh('animals'); if(tab !== 'animals') tabs.value('animals'); tab = 'animals'; head.purpose(WHY.animals); show(EX.animals); } tour.start(true); }
    function setTab(v){ tab = v; if(S.q) return; cue.hide(false); head.purpose(WHY[v]); show(EX[v]); cue.show(); if(tour.active()) tour.place(); T.event('evolution-tool-mode', { tool: SLUG, mode: v }); }
    function show(st){ S.st = st; script = null; drop(); A.nodes = []; A.marks = []; A.by = {}; G = null; layout(true); setMarks(K.reduced() ? 'all' : 'pop'); words(); place(); paint(); run(); }
    var ref = el('div', 'pl-ref'), refT = 0; function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var st = S.st, D = st.D, o = ''; if(!S.q && st.now) o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This tree: ' + X.chg(X.sum(st.now)) + '</h3>' + T.dataTable([D.unit === 'trait' ? 'Trait' : 'Insertion', 'Who has it', 'Changes here', 'Least possible'], D.cols.map(function(c, i){ return [c.t, X.list(D.taxa.filter(function(_, k){ return c.s[k] === '1'; })), String(st.now[i]), String(X.least(c.s))]; }), 'Changes on the tree you built');
      ref.innerHTML = o + '<h3 class="ls-title-l">How changes are counted</h3><p>Work from the tips to the root. Where two branches share a state, keep it: no change. Where they share none, keep both and count one change. This is Fitch’s algorithm, and it always finds the smallest number for that tree. Add up all columns: that is the tree’s <b>parsimony score</b>.</p><p>The marks show one way to do it with that number. Sometimes there is another way with just as few.</p>' +
        '<h3 class="ls-title-l">Reading the picture</h3><p>A filled circle in the table means the animal has the trait. A mark on a branch is a change: blue green if the trait changes as seldom as it can, orange if it changes more often than another tree would need. A letter with a line through it means that the trait is lost. Orange marks are homoplasies on that tree.</p><p>The first animal is the <b>outgroup</b>. It stays put, and it tells which state is old.</p>' +
        '<h3 class="ls-title-l">The data</h3><p><b>Animals:</b> a few well known traits, chosen to show one conflict. Beta-keratin is the hard protein in the scales of lizards and in feathers and claws of birds. Wings of birds and bats are counted as the same trait here, to see what happens. Real studies use many more traits.</p><p><b>Whales:</b> seven places in the genome where a short piece of mobile DNA is present or absent (simplified from Nikaido and others, 1999, and Shimamura and others, 1997).</p>' +
        '<h3 class="ls-title-l">What is simplified</h3><p>Gains and losses cost the same. Parsimony does not say that evolution takes the simplest path. It says not to assume changes without evidence, and it can be fooled when changes are common on some branches. The birds in Test yourself and their DNA are invented.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'pl-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function start(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null, tap: [] }; }
    function newProblem(seed){ Z.cur = start(seed || 10000 + Math.floor(Math.random() * 89999)); S.q = Z.cur; openQ(); }
    function openQ(){
      var q = S.q, p = q.p, best = p.type === 'best'; q.touched = function(){}; if(!q.st) q.st = { D: dataOf(p), tree: p.tree, sel: null, past: [] };
      s.done(false, 'quiz'); var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0]; s.task({ kicker: ty.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = ''; show(q.st);
      var form = el('form', 'pl-form'), msg = el('div', 'pl-msg'), sol = el('ol', 'pl-sol'), act = el('div', 'pl-act'), ops = [], inp = null, num = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status'); var clear = function(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); if(num) num.classList.remove('is-no'); };
      if(p.type === 'one' || p.type === 'score'){ num = el('label', 'pl-num', '<span class="pl-lab">' + (p.type === 'one' ? 'Fewest changes' : 'Score') + '</span><span class="pl-in"><input type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done"><span>changes</span></span>'); inp = num.querySelector('input'); form.appendChild(num); }
      if(p.options){ var fs = el('fieldset', 'pl-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(o){ var l = el('label', 'pl-op', '<input type="radio" name="pl-op" value="' + o.key + '"><span>' + o.t + '</span>'); l.o = o; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      form.addEventListener('input', clear); form.addEventListener('change', clear); q.touched = clear;
      var chk = el('button', 'tk2-btn tk2-btn-pri pl-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints, answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = narrow() && (!p.options || q.done); var h = on ? below : card, l = (on && q.done ? [msg, form, sol, act] : [form, msg, lad.card, lad.row, sol, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place();
      function answer(){ if(best) return S.st.tree; if(p.tapCols) return q.tap.slice(); if(inp) return inp.value; var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + v.why[0] + '</div>'; if(num) num.classList.add('is-no'); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); });
      });
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        if(inp){ if(shown) inp.value = p.key; inp.disabled = true; num.classList.remove('is-no'); num.classList.add('is-ok'); }
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        Z.n++; if(q.first && !shown) Z.right++; var st = S.st;
        var ans = best ? 'This tree needs ' + p.min + ' changes, the fewest possible' : p.tapCols ? 'Site' + (p.key.length > 1 ? 's ' : ' ') + X.list(p.key.map(function(j){ return String(j + 1); })) : inp ? X.chg(p.key) : p.options.filter(function(o){ return o.key === p.answer; })[0].t;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + ans + '.</span></p>';
        sol.innerHTML = (best && !shown ? p.solution.slice(2) : p.solution).map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'pl-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(SLUG, [{ id: SLUG + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]);
        T.event('evolution-drill-check', { tool: SLUG, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        // now the picture counts it out: the changes appear on their branches
        if(best && shown) st.tree = p.best; if(p.type === 'pick' && p.answer !== 'tie') st.tree = p.best; q.place(); regrow(false); layout(true); if(p.type === 'one') st.sel = 0; if(!K.reduced()){ setMarks('pop'); run(); } paint(); seeTop(); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return; cue.hide(false); tour.stop && tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz); [head.el, tabs.el, why].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; head.purpose(WHY[tab]); show(EX[tab]); cue.show(); }
      refHtml(); if(user) T.event('evolution-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'pl-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    s.mode('explore'); show(EX.animals); refHtml();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } Z.cur = start(+sd[1]); go('quiz', false); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false); else cue.show();
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    if(window.IntersectionObserver) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; if(seen) run(); }).observe(scene);
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) run(); });

    // read by the checks, never by the page
    window.__pl = { S: S, A: A, G: function(){ return G; }, apply: apply, shown: shown, busy: function(){ return A.morph < 1 || !!script || A.marks.some(function(m){ return m.a < 1; }); }, q: function(){ return S.q; }, problem: function(n, t){ Z.type = t || ''; newProblem(n); } };
  });
})();
