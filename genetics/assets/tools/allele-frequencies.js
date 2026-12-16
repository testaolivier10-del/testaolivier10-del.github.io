/* Allele Frequencies (genetics/tools/allele-frequencies.html): docs/tools-v2-genetics-allele-frequencies-brief.md.
   OWNED BY THIS TOOL ONLY. One idea: allele frequencies stay put unless something pushes them. A flock of chickens on
   an island (every bird drawn is one bird: BB black, BW blue-gray, WW white), one push at a time on its own tab, and
   p drawn generation by generation, with the earlier flocks kept so chance looks like chance.

   The island and every label outside the cards are SVG, birds and eggs one canvas. The cards count the birds that are
   drawn. Model: GenMath.alleleFrequencies. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GenTools, M = window.GenMath, K = window.LevlKit2, X = M && M.alleleFrequencies;
  if(!T || !X) return;
  var GENS = 50, PM = 0.1;
  function n1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function back(t){ t = clamp(t, 0, 1); var c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function f2(v){ return v.toFixed(2); }
  function q2(p){ return (1 - f2(p)).toFixed(2); } // so that the p and q on the screen add up to 1
  function nb(t){ return t.replace(/(\d) × /g, '$1 × ').replace(/ = /g, ' = '); }
  function numOf(raw){ raw = String(raw || '').trim(); if(!raw) return null; var v = window.GenQuestions.parseNumber(raw); return v == null || !isFinite(v) ? null : /%\s*$/.test(raw) ? v / 100 : v; }

  /* ================================================================ the birds, in a box about 2 wide, facing right */
  var P2 = {}; function p2(d){ return P2[d] || (P2[d] = new Path2D(d)); }
  var D = {
    tail: 'M-.42 .06C-.62 -.12 -.7 -.46 -.62 -.74C-.78 -.72 -.98 -.5 -1 -.22C-1.02 .06 -.8 .26 -.46 .28Z',
    tail2: 'M-.46 .02C-.7 -.14 -.82 -.36 -.78 -.6M-.5 .12C-.74 .04 -.9 -.12 -.94 -.32',
    body: 'M-.62 .02C-.6 .5 -.2 .64 .1 .6C.44 .55 .6 .3 .58 .02C.57 -.18 .52 -.34 .56 -.56C.58 -.82 .18 -.86 .16 -.56C.15 -.34 .04 -.16 -.16 -.12C-.36 -.08 -.5 -.16 -.62 .02Z',
    wing: 'M-.4 .1C-.36 .4 .02 .48 .26 .26C.28 .12 .14 .02 -.04 .02C-.2 .02 -.3 .02 -.4 .1Z',
    comb: 'M.18 -.72C.12 -.92 .24 -.98 .28 -.84C.3 -1.02 .44 -1 .42 -.85C.5 -.98 .6 -.9 .54 -.72Z',
    beak: 'M.55 -.6L.78 -.5L.54 -.44Z', legs: 'M-.06 .56V.86M-.06 .86L.08 .92M-.06 .86L-.16 .92M.16 .54V.86M.16 .86L.3 .92M.16 .86L.06 .92'
  };
  var KOL = { 2: { a: '#565B75', b: '#262937', e: '#0C0D13', w: '#1A1C27', t: '#6E7590' }, 1: { a: '#C3D0E2', b: '#8296B3', e: '#3F5069', w: '#6C82A1', t: '#A9BAD1' }, 0: { a: '#FFFFFF', b: '#E9EDF3', e: '#6F7A88', w: '#D3DBE5', t: '#FFFFFF' } };
  function bird(c, d, edge){
    var q = KOL[d]; c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = '#B8791A'; c.lineWidth = 0.075; c.stroke(p2(D.legs));
    c.lineWidth = 0.055; c.strokeStyle = edge || q.e;
    c.fillStyle = q.w; c.fill(p2(D.tail)); c.stroke(p2(D.tail)); c.lineWidth = 0.035; c.strokeStyle = q.t; c.globalAlpha *= 0.6; c.stroke(p2(D.tail2)); c.globalAlpha /= 0.6;
    c.fillStyle = '#D63A2E'; c.strokeStyle = '#8C1D16'; c.lineWidth = 0.035; c.fill(p2(D.comb)); c.stroke(p2(D.comb));
    var g = c.createRadialGradient(0.12, -0.25, 0.05, 0, 0.1, 0.85); g.addColorStop(0, q.a); g.addColorStop(1, q.b); c.fillStyle = g; c.strokeStyle = edge || q.e; c.lineWidth = 0.055; c.fill(p2(D.body)); c.stroke(p2(D.body));
    c.fillStyle = q.w; c.fill(p2(D.wing)); c.lineWidth = 0.035; c.stroke(p2(D.wing));
    if(d === 0){ c.fillStyle = '#8FA0B8'; [[-0.3, 0.22], [0.02, 0.2], [0.3, -0.06], [-0.1, 0.42], [0.36, 0.34], [-0.74, -0.2]].forEach(function(p){ c.beginPath(); c.ellipse(p[0], p[1], 0.05, 0.032, 0.5, 0, 7); c.fill(); }); }
    c.fillStyle = '#F2A82E'; c.strokeStyle = '#8A5A0C'; c.lineWidth = 0.03; c.fill(p2(D.beak)); c.stroke(p2(D.beak));
    c.fillStyle = '#D63A2E'; c.beginPath(); c.ellipse(0.52, -0.34, 0.06, 0.11, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0.4, -0.6, 0.066, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(0.415, -0.6, 0.038, 0, 7); c.fill();
  }
  function egg(c){ var g = c.createRadialGradient(-0.12, -0.02, 0.05, 0, 0.2, 0.62); g.addColorStop(0, '#FFF9EE'); g.addColorStop(1, '#E2C6A0'); c.fillStyle = g; c.strokeStyle = '#8F6E45'; c.lineWidth = 0.045; c.beginPath(); c.moveTo(0, -0.38); c.bezierCurveTo(0.32, -0.38, 0.46, 0.14, 0.44, 0.36); c.bezierCurveTo(0.42, 0.66, 0.2, 0.78, 0, 0.78); c.bezierCurveTo(-0.2, 0.78, -0.42, 0.66, -0.44, 0.36); c.bezierCurveTo(-0.46, 0.14, -0.32, -0.38, 0, -0.38); c.closePath(); c.fill(); c.stroke(); }
  // a chick of the hidden trait: healthy ones all look alike (2 and 1), one that shows it is pale (0)
  function chick(c, d, ring){
    var a = d ? ['#FFEFA0', '#F0BE32', '#93690A'] : ['#FFFFFF', '#D9DEE6', '#5E6874'];
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#C9761A'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.14, 0.6); c.lineTo(-0.14, 0.88); c.moveTo(0.12, 0.6); c.lineTo(0.12, 0.88); c.stroke();
    var g = c.createRadialGradient(-0.1, -0.1, 0.05, 0, 0.2, 0.8); g.addColorStop(0, a[0]); g.addColorStop(1, a[1]); c.fillStyle = g; c.strokeStyle = a[2]; c.lineWidth = 0.05;
    c.beginPath(); c.ellipse(-0.06, 0.28, 0.54, 0.42, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0.24, -0.26, 0.36, 0, 7); c.fill(); c.stroke(); c.fillStyle = g; c.beginPath(); c.ellipse(0.06, 0.04, 0.3, 0.2, -0.7, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-0.34, 0.2); c.quadraticCurveTo(-0.1, 0.5, 0.1, 0.22); c.stroke();
    c.fillStyle = '#F08A24'; c.beginPath(); c.moveTo(0.57, -0.34); c.lineTo(0.8, -0.24); c.lineTo(0.56, -0.16); c.closePath(); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(0.36, -0.32, 0.05, 0, 7); c.fill();
    if(ring){ c.beginPath(); c.arc(0, 0.12, 0.88, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 0.26; c.stroke(); c.strokeStyle = '#1D4ED8'; c.lineWidth = 0.14; c.stroke(); }
  }
  function iconOf(d, kind){ var v = document.createElement('canvas'), c = v.getContext('2d'); v.width = v.height = 72; v.className = 'af-ic'; v.setAttribute('aria-hidden', 'true'); c.translate(39, 37); c.scale(33, 33); if(kind) chick(c, d, kind === 'ring'); else bird(c, d); return v; }

  var PAL = {
    light: { sky0: '#A9D8F3', sky1: '#E6F5F8', sea0: '#5FB3D3', sea1: '#2F7FA8', foam: '#E9F8FC', sand0: '#F6E3B4', sand1: '#DDBE82', gr0: '#A5CF6B', gr1: '#6FA33C', tuft: '#4F8428', far: '#8FB7A4', far2: '#6F9F86', cloud: '#fff', trunk: '#9A6B3C', palm: '#4E9A3A', palm2: '#2F6E25' },
    dark: { sky0: '#132B3A', sky1: '#28505E', sea0: '#23566C', sea1: '#143A4E', foam: '#7FB6C8', sand0: '#8E7B52', sand1: '#6B5A38', gr0: '#4C7A38', gr1: '#2F5626', tuft: '#234519', far: '#33574F', far2: '#274840', cloud: '#5E7C88', trunk: '#6B4A2A', palm: '#3B7A2E', palm2: '#24551D' }
  };

  T.mount('allele-frequencies', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var id = T.nid('af'), TAB = ['none', 'select', 'drift', 'migrate'], rnd = M.rng((Date.now() % 1e9) | 1);
    /* st: one flock per tab (each tab keeps its own settings, flock and lines).
       birds: genotypes drawn (2, 1, 0); p: the frequency now; pts: p in every generation so far; runs: earlier lines. */
    function fresh(tab){
      var o = { tab: tab, N: tab === 'drift' ? 10 : 100, start: tab === 'migrate' ? 0.9 : 0.5, split: false, who: 'white', w: 0.5, m: 0.05, pm: PM, runs: [], lost: 0 };
      begin(o); return o;
    }
    function begin(o){ o.gen = 0; o.birds = mix(listOf(o.split ? X.whole([o.start, 0, 1 - o.start], o.N) : X.flock(o.start, o.N))); o.p = o.tab === 'drift' ? X.freq(tally(o.birds)) : o.start; o.pts = [o.p]; o.was = null; }
    function listOf(c){ var l = []; X.GENO.forEach(function(g, i){ for(var k = 0; k < c[i]; k++) l.push(g.d); }); return l; }
    function tally(l){ return X.GENO.map(function(g){ return l.filter(function(d){ return d === g.d; }).length; }); }
    function mix(l){ return M.shuffle(rnd, l); }
    function fit(){ return X.fitness(st.who, st.w); }
    var TB = {}; TAB.forEach(function(t){ TB[t] = fresh(t); });
    var st = TB.none, S = { q: null, mode: 'explore' };

    /* ---- the stage */
    var stage = el('div', 'af-stage');
    var tabs = K.tabs({ label: 'What pushes the flock', big: true, value: 'none', items: [{ value: 'none', label: 'No push' }, { value: 'select', label: 'Selection' }, { value: 'drift', label: 'Drift' }, { value: 'migrate', label: 'Migration' }], onChange: function(v){ setTab(v); } });
    tabs.value('none'); tabs.el.classList.add('af-tabs');
    var PURP = { none: 'With no push, p stays where it is', select: 'Hawks catch some colors more', drift: 'In a small flock, chance moves p', migrate: 'Newcomers bring their alleles' };
    var head = K.head({ purpose: PURP.none, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'af-scene', '<svg class="af-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"></svg><canvas class="af-cv" aria-hidden="true"></canvas>');
    var svg = scene.querySelector('svg'), cv = scene.querySelector('canvas'), cx = cv.getContext('2d'), layer = K.layer(scene);
    var signs = el('div', 'af-signs'), pool = el('div', 'af-pool', '<div class="af-pool-l"><span class="af-pb"></span><span class="af-pq"></span></div><div class="af-bar2"><i></i></div>'), note = el('div', 'af-note');
    [signs, pool, note].forEach(function(x){ layer.el.appendChild(x); });
    var bar = el('div', 'af-acts'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Move on in time');
    bar.innerHTML = '<button type="button" class="af-mk is-pri" data-k="1">Next generation</button><button type="button" class="af-mk" data-k="10" aria-label="10 generations">+10</button><button type="button" class="af-mk af-clr" data-k="0" aria-label="Start over" title="Start over">' + K.icon('again') + '</button>';
    layer.el.appendChild(bar);
    var ctl = el('div', 'af-ctl'), graph = el('div', 'af-graph', '<div class="af-gh"><p class="af-gt">p, generation by generation</p><button type="button" class="af-ten">Run 10 flocks</button></div><div class="af-gbox"><svg class="af-gsvg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"></svg></div>');
    var gbox = graph.querySelector('.af-gbox'), gsvg = graph.querySelector('.af-gsvg'), ten = graph.querySelector('.af-ten'), glayer = K.layer(gbox);
    var cause = K.cause({ label: 'Why p moves or stays' }), live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, ctl, graph, cause.el, live].forEach(function(x){ stage.appendChild(x); });

    /* ---- the controls */
    function seg(label, items, on){
      var b = el('div', 'af-seg'), lid = T.nid('af-l'), cur = null;
      b.innerHTML = '<span class="af-seg-l" id="' + lid + '">' + label + '</span><span class="af-seg-b" role="group" aria-labelledby="' + lid + '">' + items.map(function(i){ return '<button type="button" class="af-opt" data-v="' + i.v + '"' + (i.a ? ' aria-label="' + i.a + '"' : '') + '>' + i.t + '</button>'; }).join('') + '</span>';
      function paint(){ b.querySelectorAll('.af-opt').forEach(function(o){ o.setAttribute('aria-pressed', String(o.getAttribute('data-v') === cur)); }); }
      b.addEventListener('click', function(e){ var o = e.target.closest('.af-opt'); if(!o || o.getAttribute('data-v') === cur) return; cur = o.getAttribute('data-v'); paint(); on(cur); });
      return { el: b, value: function(v){ cur = String(v); paint(); } };
    }
    function change(f, words){ return function(v){ finish(); f(v); renew(st.tab !== 'drift'); tour.did('ctl'); say(words(v) + ' A new flock starts at p ' + f2(st.p) + '.'); }; }
    var C = {
      split: seg('Start with', [{ v: 0, t: 'All three colors' }, { v: 1, t: 'No gray birds' }], change(function(v){ st.split = v === '1'; }, function(v){ return v === '1' ? 'The flock starts with black and white birds only.' : 'The flock starts at Hardy-Weinberg.'; })),
      who: seg('Hawks catch', [{ v: 'white', t: 'White' }, { v: 'both', t: 'Gray and white' }, { v: 'ends', t: 'Black and white' }], change(function(v){ st.who = v; }, function(){ var w = fit(); return 'Fitness: black ' + X.num(w[0]) + ', gray ' + X.num(w[1]) + ', white ' + X.num(w[2]) + '.'; })),
      w: seg('Fitness of white', [{ v: 0.8, t: '0.8' }, { v: 0.5, t: '0.5' }, { v: 0, t: '0' }], change(function(v){ st.w = +v; }, function(v){ return 'The fitness of white is now ' + v + '.'; })),
      N: seg('Birds in the flock', [{ v: 10, t: '10' }, { v: 40, t: '40' }, { v: 160, t: '160' }], change(function(v){ st.N = +v; }, function(v){ return 'Each flock now has ' + v + ' birds.'; })),
      m: seg('Newcomers each generation', [{ v: 0.01, t: '1%' }, { v: 0.05, t: '5%' }, { v: 0.2, t: '20%' }], change(function(v){ st.m = +v; }, function(v){ return X.num(v * 100) + ' percent of the parents are now newcomers.'; }))
    };
    var SHOW = { none: ['split'], select: ['who', 'w'], drift: ['N'], migrate: ['m'] };
    function paintCtl(){ ctl.innerHTML = ''; SHOW[st.tab].forEach(function(k){ ctl.appendChild(C[k].el); C[k].value(k === 'split' ? +st.split : st[k]); }); ten.hidden = st.tab !== 'drift'; }
    bar.addEventListener('click', function(e){ var b = e.target.closest('.af-mk'); if(!b || b.getAttribute('aria-disabled') === 'true') return; press(+b.getAttribute('data-k')); });
    ten.addEventListener('click', function(){ if(ten.getAttribute('aria-disabled') !== 'true') tenFlocks(); });
    function press(k){
      if(S.q) return; cue.hide(true); tour.did('go');
      if(!k){ finish(); st.runs = []; st.last = null; renew(false); say('A new flock at p ' + f2(st.p) + '. The earlier lines are gone.'); return; }
      var end = st.gen >= GENS; finish(); if(end){ if(k === 1) renew(true); return; }
      // a press that comes in while the last generations play only finishes them
      if(st.gen >= GENS){ after(0); return; }
      go1(Math.min(k, GENS - st.gen)); showLine();
    }
    // a short phone, or one on its side: scroll just enough to see the line move, never past the cards
    function showLine(){
      if(window.innerWidth > 640 && window.innerHeight > 540) return;
      toShow(graph, signs);
    }
    // scrolls until el's foot is on the screen, but never takes keep off it
    function toShow(el, keep){
      var top = s.root.querySelector('.ls-bar'), h = top && /sticky|fixed/.test(getComputedStyle(top).position) ? top.getBoundingClientRect().bottom : 0;
      var d = Math.min(el.getBoundingClientRect().bottom + 6 - window.innerHeight, keep.getBoundingClientRect().top - h - 6);
      if(d > 4) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' });
    }
    function paintBar(){ bar.querySelector('.is-pri').textContent = st.gen >= GENS ? 'New flock' : 'Next generation'; bar.querySelector('[data-k="10"]').setAttribute('aria-disabled', String(st.gen >= GENS)); }

    /* A new flock from the same settings. keep: the line so far stays on the graph, pale. */
    function tagNow(){ return st.tab === 'select' ? { white: 'white', both: 'gray and white', ends: 'black and white' }[st.who] + ', ' + X.num(st.w) : st.tab === 'migrate' ? X.num(st.m * 100) + '%' : ''; }
    function renew(keep){
      if(keep && st.pts.length > 1){ st.runs.push({ pts: st.pts, tag: st.tag || '' }); if(st.runs.length > (st.tab === 'drift' ? 60 : 3)) st.runs.shift(); }
      else if(!keep) st.runs = [];
      begin(st); st.tag = tagNow(); all();
    }

    /* ================================================================ one generation */
    function push1(){
      // -> the next generation: { p, birds, hit: what happened to each bird drawn now, came: [genotypes] }
      var o = { hit: st.birds.map(function(){ return 0; }), came: [] }, c;
      if(st.tab === 'drift'){
        var r = X.chicks(rnd, st.birds); r.kids.forEach(function(k, i){ if(!k) o.hit[i] = 1; }); o.birds = r.birds; o.p = X.sum(r.birds) / (2 * st.N); o.none = o.hit.filter(Boolean).length; return o;
      }
      if(st.tab === 'select'){
        var w = fit(); o.p = X.select(st.p, w); c = tally(st.birds);
        X.GENO.forEach(function(g, j){ var k = Math.round(c[j] * (1 - w[j])), at = mix(st.birds.map(function(d, i){ return d === g.d ? i : -1; }).filter(function(i){ return i >= 0; })); at.slice(0, k).forEach(function(i){ o.hit[i] = 1; }); });
      } else if(st.tab === 'migrate'){
        var k = Math.max(1, Math.round(st.m * st.N)); o.came = k < 4 ? listOf(X.flock(st.pm, 100)).slice(-40).filter(function(d, i){ return i < k || false; }) : listOf(X.flock(st.pm, k));
        if(k < 4) o.came = [0, 0, 0].slice(0, k);
        mix(st.birds.map(function(d, i){ return i; })).slice(0, k).forEach(function(i){ o.hit[i] = 1; }); o.p = X.migrate(st.p, st.m, st.pm);
      } else o.p = st.p;
      o.birds = mix(listOf(X.flock(o.p, st.N))); return o;
    }
    function take(o){ st.was = st.p; st.p = o.p; st.birds = o.birds; st.gen++; st.pts.push(o.p); }
    // the same flock with as few birds changed as possible (a fast run should not flicker)
    function settle(old, birds){
      var need = tally(birds), out = old.slice(), free = [];
      if(old.length !== birds.length) return birds;
      out.forEach(function(d, i){ var j = 2 - d; if(need[j] > 0) need[j]--; else free.push(i); });
      free = mix(free); need.forEach(function(k, j){ while(k-- > 0) out[free.pop()] = 2 - j; }); return out;
    }

    /* ================================================================ layout */
    var G = null, dpr = 1, font = 'sans-serif', SL = [];
    function narrow(){ return window.innerWidth < 1000; }
    /* Test yourself below 1000 px: the picture stands under the verdict, so the student sees it answer; the six lines
       stand over the choices they decide. Otherwise both are on the stage. */
    function seat(only){
      var f = S.q && narrow() ? card.querySelector('.af-form') : null, so = f && card.querySelector('.af-sol');
      if(f && only){ if(graph.parentNode !== card) card.insertBefore(graph, f); } else if(graph.parentNode !== stage) stage.insertBefore(graph, cause.el);
      if(f && !only){ if(scene.parentNode !== card) card.insertBefore(scene, so); } else if(scene.parentNode !== stage) stage.insertBefore(scene, head.el.nextSibling);
    }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      var ph = window.innerWidth < 1000, only = S.q && S.q.p.type === 'name';
      seat(only); scene.hidden = only; graph.hidden = !!S.q && !only;
      // a phone: the graph right under the picture, so the line that moves is on the screen; the settings follow it
      var phone = window.innerWidth <= 640, side = !phone && ph && window.innerHeight <= 540;
      if(graph.parentNode === stage && (ctl.previousSibling === graph) !== phone) stage.insertBefore(phone ? graph : ctl, phone ? ctl : graph);
      scene.style.height = ph ? (phone ? (S.q ? 300 : 330) : side ? (S.q ? 300 : 272) : 400) + 'px' : '';
      lines();
      if(only) return;
      var z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 160) return;
      if(!force && G && G.W === W && G.H === H) return;
      G = { W: W, H: H, wide: W >= 860 }; dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z); font = getComputedStyle(scene).fontFamily || 'sans-serif';
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      bar.hidden = !!S.q; var y = 8;
      if(G.wide && !S.q){ bar.style.cssText = 'right:16px;top:16px'; signs.style.cssText = 'left:16px;top:12px'; y = 88; }
      else { signs.style.cssText = 'left:50%;top:' + y + 'px;transform:translateX(-50%);' + (G.wide ? '' : 'width:' + (W - 12) + 'px'); y += G.wide ? 78 : 62; if(!S.q){ bar.style.cssText = 'left:50%;top:' + (y - 3) + 'px;transform:translateX(-50%)'; y += 50; } }
      G.top = y; G.hz = y - (G.wide ? 18 : 8); G.poolH = G.wide ? 46 : 42;
      var boat = st.tab === 'migrate'; G.cx = G.wide ? W * (boat ? 0.55 : 0.5) : W * 0.5; G.rx = G.wide ? W * (boat ? 0.4 : 0.445) : W * 0.46; G.y0 = y + (G.wide ? 14 : 8); G.y1 = H - G.poolH - (G.wide ? 22 : 16); G.cy = (G.y0 + G.y1) / 2; G.ry = (G.y1 - G.y0) / 2;
      SPR = {}; place(); drawBg(); paint(); if(cue.active()) cue.place();
    }
    /* Where the birds stand: a loose grid on the grass, as large as the flock allows. */
    function place(){
      var n = st.birds.length, r = M.rng(11 + n), A = G.rx * G.ry * 3.5, sp = Math.sqrt(A / n) * 1.25, best = [];
      for(var k = 0; k < 60; k++){
        var sx = sp, sy = sp * 0.74, pts = [], row = 0;
        for(var y = -G.ry + sy * 0.45; y <= G.ry - sy * 0.25; y += sy, row++) for(var x = -G.rx + (row % 2 ? sx * 0.5 : 0); x <= G.rx; x += sx) if(Math.pow(Math.abs(x) / (G.rx - sx * 0.3), 3.4) + Math.pow(Math.abs(y) / G.ry, 3.4) <= 1) pts.push([x, y]);
        if(pts.length >= n){ best = pts; break; } sp *= 0.965;
      }
      while(best.length > n) best.splice(Math.floor(r() * best.length), 1);
      G.size = Math.min(G.wide ? 74 : 54, sp * 1.06);
      SL = best.map(function(p){ var j = sp * 0.16; return { x: G.cx + p[0] + (r() - 0.5) * j * 2, y: G.cy + p[1] - G.size * 0.2 + (r() - 0.5) * j, f: r() < 0.5 ? -1 : 1, t: r() }; }).sort(function(a, b){ return a.y - b.y; });
    }
    function blob(rx, ry, k, sd){ var d = '', i, r = M.rng(sd), ph = r() * 6; for(i = 0; i <= 72; i++){ var t = i / 72 * Math.PI * 2, c = Math.cos(t), q = Math.sin(t), e = 0.62, w = 1 + k * Math.sin(5 * t + ph) + k * 0.6 * Math.sin(9 * t + ph * 2); d += (i ? 'L' : 'M') + n1(G.cx + Math.sign(c) * Math.pow(Math.abs(c), e) * rx * w) + ' ' + n1(G.cy + Math.sign(q) * Math.pow(Math.abs(q), e) * ry * w); } return d + 'Z'; }
    function palm(x, y, h, lean, P){
      var tx = x + lean, ty = y - h, o = '<path d="M' + n1(x - 5) + ' ' + n1(y) + 'Q' + n1(x + lean * 0.2 - 3) + ' ' + n1(y - h * 0.6) + ' ' + n1(tx - 2.5) + ' ' + n1(ty) + 'L' + n1(tx + 2.5) + ' ' + n1(ty) + 'Q' + n1(x + lean * 0.2 + 5) + ' ' + n1(y - h * 0.6) + ' ' + n1(x + 5) + ' ' + n1(y) + 'Z" fill="' + P.trunk + '"/>', L = h * 0.55;
      [[-1, -0.35], [-0.95, 0.3], [-0.45, -0.75], [0.45, -0.75], [0.95, 0.3], [1, -0.35], [-0.5, 0.55], [0.55, 0.55]].forEach(function(q, i){ var ex = tx + q[0] * L, ey = ty + q[1] * L * 0.62 + L * 0.2, mx = tx + q[0] * L * 0.5, my = ty + q[1] * L * 0.6 - L * 0.22; o += '<path d="M' + n1(tx) + ' ' + n1(ty) + 'Q' + n1(mx) + ' ' + n1(my) + ' ' + n1(ex) + ' ' + n1(ey) + 'Q' + n1(mx) + ' ' + n1(my + L * 0.26) + ' ' + n1(tx) + ' ' + n1(ty) + 'Z" fill="' + (i % 2 ? P.palm2 : P.palm) + '" stroke="' + P.palm2 + '" stroke-width=".7"/>'; });
      return o + '<circle cx="' + n1(tx - 3) + '" cy="' + n1(ty + 4) + '" r="3.4" fill="#7A4B22"/><circle cx="' + n1(tx + 4) + '" cy="' + n1(ty + 4) + '" r="3.4" fill="#8C5A2B"/>';
    }
    function drawBg(){
      var P = PAL[dark() ? 'dark' : 'light'], W = G.W, H = G.H, r = M.rng(9), i, o, mig = st.tab === 'migrate';
      function lg(n, a, b){ return '<linearGradient id="' + id + n + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
      o = '<defs>' + lg('sky', P.sky0, P.sky1) + lg('sea', P.sea0, P.sea1) + lg('sand', P.sand0, P.sand1) + lg('gr', P.gr0, P.gr1) + '</defs><rect width="' + W + '" height="' + n1(G.hz + 2) + '" fill="url(#' + id + 'sky)"/>';
      [[0.42, 30, 1], [0.6, 52, 0.75], [0.12, G.hz - 34, 0.7]].forEach(function(c){ if(G.wide) o += '<g fill="' + P.cloud + '" opacity=".8" transform="translate(' + n1(W * c[0]) + ' ' + n1(c[1]) + ') scale(' + c[2] + ')"><ellipse rx="26" ry="10"/><circle cx="-8" cy="-7" r="10"/><circle cx="8" cy="-9" r="12"/></g>'; });
      // the mainland
      var mh = G.wide ? 46 : 22; o += '<path d="M0 ' + n1(G.hz + 3) + 'V' + n1(G.hz - mh * 0.7) + 'Q' + n1(W * 0.06) + ' ' + n1(G.hz - mh * 1.3) + ' ' + n1(W * 0.12) + ' ' + n1(G.hz - mh * 0.5) + 'Q' + n1(W * 0.17) + ' ' + n1(G.hz - mh * 0.9) + ' ' + n1(W * 0.22) + ' ' + n1(G.hz - mh * 0.2) + 'L' + n1(W * 0.28) + ' ' + n1(G.hz + 3) + 'Z" fill="' + P.far + '"/><path d="M0 ' + n1(G.hz + 3) + 'V' + n1(G.hz - mh * 0.3) + 'Q' + n1(W * 0.08) + ' ' + n1(G.hz - mh * 0.6) + ' ' + n1(W * 0.2) + ' ' + n1(G.hz + 3) + 'Z" fill="' + P.far2 + '"/>';
      o += '<rect y="' + n1(G.hz) + '" width="' + W + '" height="' + n1(Math.max(0, H - G.hz)) + '" fill="url(#' + id + 'sea)"/>';
      for(i = 0; i < (G.wide ? 46 : 20); i++){ var wx = r() * W, wy = G.hz + 8 + r() * (H - G.hz - 12), wl = 8 + r() * 18; o += '<path d="M' + n1(wx) + ' ' + n1(wy) + 'q' + n1(wl / 4) + ' -3 ' + n1(wl / 2) + ' 0t' + n1(wl / 2) + ' 0" fill="none" stroke="' + P.foam + '" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>'; }
      var ex = G.wide ? 30 : 13, ey = G.wide ? 18 : 12;
      o += '<path d="' + blob(G.rx + ex + 8, G.ry + ey + 6, 0.006, 3) + '" fill="' + P.foam + '" opacity=".55"/><path d="' + blob(G.rx + ex, G.ry + ey, 0.006, 3) + '" fill="url(#' + id + 'sand)"/><path d="' + blob(G.rx + ex * 0.35, G.ry + ey * 0.4, 0.008, 5) + '" fill="url(#' + id + 'gr)" stroke="' + P.tuft + '" stroke-opacity=".35" stroke-width="2"/>';
      for(i = 0; i < (G.wide ? 110 : 46); i++){ var a = r() * 6.28, q = Math.sqrt(r()) * 0.94, gx = G.cx + Math.cos(a) * G.rx * q, gy = G.cy + Math.sin(a) * G.ry * q; o += i % 9 ? '<path d="M' + n1(gx - 3) + ' ' + n1(gy) + 'l-1 -5M' + n1(gx) + ' ' + n1(gy) + 'v-7M' + n1(gx + 3) + ' ' + n1(gy) + 'l1 -5" stroke="' + P.tuft + '" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>' : '<circle cx="' + n1(gx) + '" cy="' + n1(gy) + '" r="2.2" fill="#FFF3C4" stroke="#E0A92E" stroke-width="1"/>'; }
      if(G.wide) o += palm(G.cx + G.rx + 6, G.cy - G.ry * 0.5, 74, 14, P) + palm(G.cx + G.rx + 24, G.cy + G.ry * 0.35, 92, 20, P) + palm(G.cx - G.rx - 8, G.cy - G.ry * 0.62, 60, -12, P);
      else o += palm(G.cx + G.rx + 2, G.cy - G.ry * 0.5, 36, 4, P);
      if(mig){ var b = boatAt(), k = G.wide ? 1 : 0.62; o += '<g class="af-boat" transform="translate(' + n1(b[0]) + ' ' + n1(b[1]) + ') scale(' + k + ')"><path d="M-46 0H46Q40 22 24 24H-26Q-42 20 -46 0Z" fill="#B5562F" stroke="#5E2914" stroke-width="2"/><path d="M-44 6H44" stroke="#F3D9B0" stroke-width="3"/><path d="M0 0V-58" stroke="#7A4B22" stroke-width="4"/><path d="M4 -56Q36 -36 38 -8H4Z" fill="#FFF8EA" stroke="#8D7A57" stroke-width="1.5"/><path d="M-4 -48Q-24 -30 -26 -8H-4Z" fill="#F4E2BF" stroke="#8D7A57" stroke-width="1.5"/></g>'; }
      svg.innerHTML = o;
      note.hidden = !mig || !!(S.q && S.q.p.type !== 'migrate'); if(mig){ note.textContent = 'mainland: p = ' + X.num(st.pm); note.style.cssText = 'left:' + (G.wide ? 14 : 6) + 'px;top:' + n1(G.hz + (G.wide ? 8 : 3)) + 'px'; }
    }
    function boatAt(){ return G.wide ? [Math.max(62, G.cx - G.rx - 78), G.cy + G.ry * 0.45] : [30, G.cy + G.ry * 0.72]; }

    /* ================================================================ drawing the flock */
    var SPR = {}, A = null, pops = {}, raf = 0, last = 0, fast = null; // A: the generation being played
    function sprite(d, f, kind){
      var k = (kind || 'b') + d + f + dark(); if(SPR[k]) return SPR[k];
      var v = document.createElement('canvas'), c = v.getContext('2d'), z = G.size; v.width = v.height = Math.ceil(z * 1.16 * dpr); c.scale(dpr, dpr); c.translate(z * 0.58, z * 0.58); c.scale(z * 0.5 * f, z * 0.5);
      if(kind === 'egg') egg(c); else if(kind === 'chick' || kind === 'ring') chick(c, d, kind === 'ring'); else bird(c, d, d === 2 && dark() ? '#8E96AD' : null); return (SPR[k] = v);
    }
    function blit(v, x, y, z, a){ if(z <= 0.01 || a <= 0.01) return; var w = v.width / dpr * z; cx.globalAlpha = a == null ? 1 : Math.min(1, a); cx.drawImage(v, x - w / 2, y - w / 2, w, w); cx.globalAlpha = 1; }
    function shadow(q, a){ cx.globalAlpha = 0.2 * a; cx.fillStyle = '#12240A'; cx.beginPath(); cx.ellipse(q.x, q.y + G.size * 0.44, G.size * 0.34, G.size * 0.1, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; }
    var PH = { act: 1.15, egg: 0.5, hatch: 0.7 };
    function hidden(){ return S.q && S.q.p.type === 'carrier'; }
    function hawkX(a){ return -90 + (G.W + 180) * clamp(a / (PH.act * 0.95), 0, 1); }
    function paint(){
      if(!G || scene.hidden) return;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var eggs = S.q && S.q.p.type === 'expected' && !S.q.done, a = A ? A.t : 0, t1 = PH.act, t2 = t1 + PH.egg, kind = hidden() ? 'chick' : null, came = [], i;
      SL.forEach(function(q, i){
        var d = st.birds[i]; if(d == null) return;
        if(eggs){ shadow(q, 1); blit(sprite(0, 1, 'egg'), q.x, q.y, 0.78); return; }
        if(!A){ var u = pops[i], z = u == null ? 1 : 0.55 + 0.45 * back(u), yet = u != null && u < 0; shadow(q, 1); if(yet && !kind && S.q){ blit(sprite(0, 1, 'egg'), q.x, q.y, 0.78); return; } blit(sprite(d, q.f, kind && S.q.done && d === 1 && !yet ? 'ring' : kind), q.x, q.y, yet ? 1 : z); return; }
        if(a < t1){
          var h = A.o.hit[i], al = 1, dy = 0;
          if(h && st.tab === 'select'){ var g = clamp((a - q.gone) / 0.32, 0, 1); al = 1 - g; dy = -G.size * 0.5 * g; if(g > 0 && g < 1) puff(q.x, q.y, g, d); }
          else if(h && st.tab === 'drift') al = 1 - 0.78 * ease((a - 0.2 - q.t * 0.3) / 0.4);
          else if(h && st.tab === 'migrate') al = 1 - ease((a - 0.25) / 0.35);
          shadow(q, al); blit(sprite(d, q.f), q.x, q.y + dy, 1, al);
        } else if(a < t2){
          var v = clamp((a - t1 - q.t * 0.2) / 0.28, 0, 1), al2 = A.o.hit[i] ? (st.tab === 'drift' ? 0.22 : st.tab === 'migrate' ? 1 : 0) : 1, dd = A.slot[i] != null ? A.slot[i] : d; shadow(q, 1); blit(sprite(dd, q.f), q.x, q.y, 1 - v, al2 * (1 - v)); blit(sprite(0, 1, 'egg'), q.x, q.y, 0.78 * back(v));
        } else {
          var w = clamp((a - t2 - q.t * 0.35) / 0.32, 0, 1), nd = A.o.birds[i]; shadow(q, 1); if(w <= 0) blit(sprite(0, 1, 'egg'), q.x, q.y, 0.78); else { blit(sprite(0, 1, 'egg'), q.x, q.y, 0.78 + 0.2 * w, 1 - w * 1.6); blit(sprite(nd, q.f), q.x, q.y, 0.3 + 0.7 * back(w), w * 2); }
        }
      });
      if(A && a < t1 && st.tab === 'migrate') A.fly.forEach(function(f, k){ var b = boatAt(), u = ease((a - 0.1 - k * 0.5 / A.fly.length) / 0.6), q = SL[f.i]; if(u <= 0) return; blit(sprite(f.d, 1), b[0] + (q.x - b[0]) * u, b[1] - 18 + (q.y - b[1] + 18) * u - Math.sin(u * Math.PI) * 46, 0.7 + 0.3 * u); });
      if(A && a < t1 && st.tab === 'select') hawk(hawkX(a), G.y0 + G.ry * 0.5 + Math.sin(a * 5) * 8, a);
    }
    function puff(x, y, u, d){ cx.globalAlpha = (1 - u) * 0.9; cx.fillStyle = KOL[d].b; cx.strokeStyle = KOL[d].e; cx.lineWidth = 0.7; for(var i = 0; i < 5; i++){ var t = i * 1.26 + 0.4, R = G.size * (0.2 + 0.5 * u); cx.beginPath(); cx.ellipse(x + Math.cos(t) * R, y + Math.sin(t) * R * 0.8 + u * 6, G.size * 0.1, G.size * 0.042, t, 0, 7); cx.fill(); cx.stroke(); } cx.globalAlpha = 1; }
    function hawk(x, y, t){
      var k = G.wide ? 46 : 27, f = Math.sin(t * 16) * 0.22;
      cx.globalAlpha = 0.16; cx.fillStyle = '#12240A'; cx.beginPath(); cx.ellipse(x - 8, y + k * 1.7, k * 1.3, k * 0.22, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
      cx.save(); cx.translate(x, y); cx.scale(k, k); cx.lineJoin = 'round'; cx.lineWidth = 0.04; cx.strokeStyle = '#2E1A0C';
      cx.fillStyle = '#7C4A24'; cx.beginPath(); cx.moveTo(0.1, -0.1); cx.bezierCurveTo(-0.1, -0.6 - f, -0.5, -1.15 - f, -1.05, -1.2 - f); cx.bezierCurveTo(-0.95, -0.95 - f, -0.8, -0.5, -0.4, 0.02); cx.closePath(); cx.fill(); cx.stroke();
      cx.fillStyle = '#8F5A2E'; cx.beginPath(); cx.moveTo(0.1, 0.05); cx.bezierCurveTo(0, 0.5 + f, -0.45, 1.05 + f, -1, 1.15 + f); cx.bezierCurveTo(-0.95, 0.8 + f, -0.7, 0.35, -0.4, 0.06); cx.closePath(); cx.fill(); cx.stroke();
      cx.fillStyle = '#A9683A'; cx.beginPath(); cx.moveTo(-0.5, 0); cx.lineTo(-1.1, -0.2); cx.lineTo(-1.14, 0.22); cx.closePath(); cx.fill(); cx.stroke();
      cx.fillStyle = '#6A3C1B'; cx.beginPath(); cx.ellipse(-0.08, 0, 0.62, 0.2, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#F0E1C8'; cx.beginPath(); cx.arc(0.52, -0.02, 0.17, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#F2A82E'; cx.beginPath(); cx.moveTo(0.66, -0.08); cx.lineTo(0.86, 0.04); cx.lineTo(0.64, 0.08); cx.closePath(); cx.fill(); cx.fillStyle = '#111'; cx.beginPath(); cx.arc(0.56, -0.06, 0.035, 0, 7); cx.fill(); cx.restore();
    }

    /* ---- the cards: the birds that are drawn now */
    function cards(){
      var q = S.q, hid = hidden(), c = tally(st.birds), n, list, t2 = PH.act + PH.egg;
      if(A){ if(A.t < PH.act){ c = [0, 0, 0]; st.birds.forEach(function(d, i){ var gone = A.o.hit[i] && (st.tab === 'select' ? A.t > SL[i].gone + 0.16 : st.tab === 'migrate' && A.t > 0.4); if(!gone) c[2 - d]++; }); if(st.tab === 'migrate') A.fly.forEach(function(f, k){ if(A.t > 0.5 + k * 0.5 / A.fly.length) c[2 - f.d]++; }); } else if(A.t > t2 + 0.2) c = tally(A.o.birds); else c = A.lastC || c; A.lastC = c; }
      n = st.N; var p = A && A.t > t2 + 0.2 ? A.o.p : st.p, e = X.hw(p).map(function(v){ return v * n; });
      if(hid) list = [{ i: [1, 'chick'], a: 'healthy', b: c[0] + c[1] }, { i: [0, 'chick'], a: 'affected <i>dd</i>', b: c[2] }, { i: [1, 'ring'], a: 'carriers <i>Dd</i>', b: q.done ? c[1] : '?', e: 'of those' }];
      else list = X.GENO.map(function(g, i){ return { i: [g.d], a: g.name + ' <i>' + g.g + '</i>', b: q && q.p.type === 'expected' && !q.done ? '?' : c[i], e: q ? '' : (st.gen === 0 && st.split) || (A && A.t < PH.act) ? '&nbsp;' : 'expected ' + X.num(e[i], e[i] >= 100 ? 0 : 1), w: st.tab === 'select' ? X.num(fit()[i]) : '' }; });
      var key = (hid ? 'h' : 'b') + st.tab + (q ? 'q' : '');
      if(signs.getAttribute('data-k') !== key){ signs.setAttribute('data-k', key); signs.innerHTML = ''; list.forEach(function(x){ var d = el('div', 'af-card'); d.appendChild(iconOf(x.i[0], x.i[1])); d.appendChild(el('span', 'af-ct', '<span class="af-cn"></span><b></b><span class="af-ce"></span>')); signs.appendChild(d); }); }
      list.forEach(function(x, i){ var d = signs.children[i]; function set(s1, h){ var y = d.querySelector(s1); if(y.innerHTML !== String(h)) y.innerHTML = h; y.hidden = h === ''; } set('.af-cn', x.a); set('b', x.b); set('.af-ce', (x.w ? '<em>fitness ' + x.w + '</em>' : x.e || '')); });
      // the gene pool
      var hideP = hid || (q && ((q.p.type === 'count' && !q.done))); pool.hidden = hideP; pool.querySelector('.af-pb').innerHTML = '<i>B</i> p = ' + f2(p); pool.querySelector('.af-pq').innerHTML = '<i>W</i> q = ' + q2(p); pool.querySelector('.af-bar2 i').style.width = (p * 100).toFixed(2) + '%';
    }

    /* ================================================================ the graph */
    var GR = null, knob = null;
    function lines(){
      if(graph.hidden) return;
      var W = Math.round(gbox.clientWidth), H = Math.round(gbox.clientHeight); if(W < 200 || H < 60) return;
      var q = S.q, x0 = 46, x1 = W - 16, y0 = 12, y1 = H - 26, o = '', i;
      GR = { x: function(g){ return x0 + (x1 - x0) * g / GENS; }, y: function(p){ return y1 - (y1 - y0) * p; }, x0: x0, x1: x1, y0: y0, y1: y1 };
      gsvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); gsvg.setAttribute('width', W); gsvg.setAttribute('height', H);
      function t(x, y, s1, c, a){ return '<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + c + '" text-anchor="' + (a || 'middle') + '">' + s1 + '</text>'; }
      [0, 0.5, 1].forEach(function(v){ o += '<path class="af-gl" d="M' + x0 + ' ' + n1(GR.y(v)) + 'H' + x1 + '"/>' + t(16, GR.y(v) + 4.5, v, 'af-ax'); });
      for(i = 0; i <= GENS; i += 10) o += t(GR.x(i), H - 8, i, 'af-ax');
      function ln(p, c){ return '<path class="' + c + '" d="' + p.map(function(v, g){ return (g ? 'L' : 'M') + n1(GR.x(g)) + ' ' + n1(GR.y(v)); }).join('') + '"/>'; }
      if(q){ o += q.p.lines.map(function(l, k){ return ln(l, 'af-ln is-k' + k); }).join(''); gsvg.innerHTML = o; if(knob) knob.hide(true); gsvg.setAttribute('aria-label', 'Six lines of p over 50 generations. ' + q.p.lines.map(function(l, k){ return 'Line ' + (k + 1) + ': ' + [0, 10, 20, 30, 40, 50].map(function(g){ return f2(l[g]); }).join(', '); }).join('. ') + '.'); return; }
      var ref1 = st.tab === 'migrate' ? ['mainland ' + X.num(st.pm), st.pm] : st.tab === 'select' && st.who === 'ends' ? ['balance ' + f2(X.balance(fit())), X.balance(fit())] : null;
      // its name stands under it when the line of p runs close above it at the right end
      var rl = 0; if(ref1){ rl = GR.y(ref1[1]); rl += st.pts.slice(36).concat(st.gen < 36 ? [] : [st.p]).some(function(v){ var u = GR.y(v); return u < rl + 2 && u > rl - 24; }) ? 14 : -6; }
      if(ref1) o += '<path class="af-ref" d="M' + x0 + ' ' + n1(GR.y(ref1[1])) + 'H' + x1 + '"/>';
      o += st.runs.map(function(r){ return ln(r.pts, 'af-old'); }).join('') + ln(st.pts, 'af-now-c') + ln(st.pts, 'af-now') + (ref1 ? t(x1, rl, ref1[0], 'af-rt', 'end') : '');
      // name the earlier lines where they are far enough apart to be told apart
      if(st.tab !== 'drift' && st.tab !== 'none'){ var used = [st.pts.length > 1 ? GR.y(st.p) : -99]; if(ref1) used.push(rl); st.runs.slice().reverse().forEach(function(r){ if(r.pts.length < 4 || !r.tag) return; var g = r.pts.length - 1, full = g > 38, y = GR.y(r.pts[g]) + (full ? 15 : 4); if(used.some(function(u){ return Math.abs(u - y) < 15; })) return; used.push(y); o += t(GR.x(g) + (full ? -4 : 8), y, r.tag, 'af-rt is-old', full ? 'end' : 'start'); }); }
      o += '<circle class="af-dot" cx="' + n1(GR.x(st.gen)) + '" cy="' + n1(GR.y(st.p)) + '" r="6"/>';
      gsvg.innerHTML = o;
      gsvg.setAttribute('aria-label', 'p over the generations. Now generation ' + st.gen + ', p ' + f2(st.p) + '. ' + (st.runs.length ? st.runs.length + ' earlier flock' + (st.runs.length > 1 ? 's' : '') + '.' : ''));
      var tr = [x0, GR.y(0), x0, GR.y(1)];
      if(!knob) knob = K.drag(glayer, { key: 'gen-af-start', label: 'Starting frequency of B', min: 0.1, max: 0.9, step: 0.1, value: st.start, quiet: true, valuetext: function(v){ return 'p starts at ' + v.toFixed(1); }, tag: function(v){ return 'start ' + v.toFixed(1); }, tagSide: 'right', track: [x0, GR.y(0.1), x0, GR.y(0.9)], onInput: function(v){ finish(); if(v === st.start) return; st.start = v; renew(st.tab !== 'drift' && st.pts.length > 1); say('A new flock starts at p ' + v.toFixed(1) + '.'); } });
      knob.hide(false); knob.value(st.start); knob.place([x0, GR.y(0.1), x0, GR.y(0.9)]); tr = null;
      knob.el.classList.toggle('is-far', st.pts.length > 4 || st.runs.length > 0);
    }

    /* ================================================================ the cause line, and what a run showed */
    function paintCause(){
      if(S.q) return;
      var t = st.tab, sm = window.innerWidth <= 640, one = st.was == null, mv = { t: one ? 'p = ' + f2(st.p) : 'p ' + f2(st.was) + ' → ' + f2(st.p), role: 'p' }, L;
      if(t === 'none') L = [{ t: st.split && st.gen === 0 ? 'no gray birds yet' : 'p², 2pq, q²' + (sm ? '' : ' of each color'), role: 'hw' }, { t: 'no push', role: 'ink' }, { t: 'p stays ' + f2(st.p), role: 'p' }];
      else if(t === 'select') L = [{ t: st.who === 'white' ? 'white caught' : st.who === 'both' ? 'gray and white caught' : 'black and white caught', role: 'bad1' }, { t: st.who === 'ends' ? 'both alleles lose copies' : 'W loses copies', role: 'ink' }, mv];
      else if(t === 'drift') L = [{ t: st.N + ' birds', role: 'ink' }, { t: 2 * st.N + (sm ? ' chance draws' : ' copies drawn by chance'), role: 'hw' }, mv];
      else L = [{ t: X.num(st.m * 100) + '% newcomers', role: 'bad1' }, { t: sm ? 'mostly W' : 'most of their copies are W', role: 'ink' }, mv];
      cause.set(L);
    }
    function takeaway(){
      var t = st.tab, q = 1 - st.p, qt = q2(st.p);
      var l = t === 'drift' ? st.runs.filter(function(r){ return r.pts.length > GENS; }).map(function(r){ return r.pts[GENS]; }) : []; if(l.length >= 10){ l = l.concat(st.gen >= GENS ? [st.p] : []); var lost = l.filter(function(v){ return v <= 0 || v >= 1; }).length; return lost + ' of ' + l.length + ' flocks of ' + st.N + ' ended with one allele only. ' + (!lost || st.N === 160 ? 'Larger flocks drift more slowly.' : 'Chance picked which one.'); }
      if(st.gen < GENS) return null;
      if(t === 'none') return 'Fifty generations and p is still ' + f2(st.p) + '. Nothing pushed it.';
      if(t === 'select') return st.who === 'white' ? 'W is down to ' + qt + ', but not gone: most of its copies are in gray birds, who lose nothing.' : st.who === 'both' ? (q < 0.005 ? 'W is gone or nearly gone. It shows in gray birds too, so every copy is exposed.' : 'W fell fast to ' + qt + '. It shows in gray birds too, so every copy is exposed.') : 'Both alleles stay. Gray birds do best, so p rests near ' + f2(X.balance(fit())) + '.';
      if(t === 'migrate' && Math.abs(st.start - st.pm) < 0.001) return 'p began at the mainland’s ' + X.num(st.pm) + ', so newcomers change nothing.';
      if(t === 'migrate') return 'p moved ' + (Math.abs(st.p - st.pm) < 0.02 ? 'to' : 'toward') + ' the mainland’s ' + X.num(st.pm) + '. The gap closes by ' + X.num(st.m * 100) + '% each generation.';
      return st.p <= 0 || st.p >= 1 ? 'Only ' + (st.p >= 1 ? 'B' : 'W') + ' is left, and drift cannot bring the other allele back. Start a new flock.' : 'Chance moved p from ' + f2(st.pts[0]) + ' to ' + f2(st.p) + '. Run more flocks: each goes its own way.';
    }

    /* ================================================================ playing generations */
    function busy(){ return !!(A || fast); }
    function go1(k, done){
      if(cause.el.classList.contains('is-take')) paintCause();
      if(K.reduced()){ for(var i = 0; i < k; i++){ var o = push1(); take(o); } after(k); scene.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 240 }); if(done) done(); return; }
      if(k === 1){
        var e = push1(), n = 0; SL.forEach(function(q){ q.gone = clamp((q.x + 90) / (G.W + 180), 0, 1) * PH.act * 0.95; }); A = { t: 0, o: e, done: done, fly: [], slot: {} };
        e.hit.forEach(function(h, i){ if(h && n < e.came.length){ A.fly.push({ i: i, d: e.came[n] }); A.slot[i] = e.came[n]; n++; } });
      } else fast = { k: k, n: k, gap: 0, every: 0.15 };
      paintBar(); run();
    }
    // a press while something plays: the result at once, so no press is lost
    function finish(){ if(A){ var d = A.done; take(A.o); A = null; if(d) d(); } if(fast){ while(fast.k-- > 0) take(push1()); fast = null; } pops = {}; if(raf) cancelAnimationFrame(raf); raf = 0; all(); }
    function after(k){
      pops = {}; cards(); lines(); paintBar(); paintCause(); var t = S.q ? null : takeaway(); if(t) cause.take(t); paint(); aria(); refLater();
      if(!S.q) say('Generation ' + st.gen + '. p ' + f2(st.p) + (st.was != null && k === 1 && st.was !== st.p ? ', it was ' + f2(st.was) : '') + '. ' + tally(st.birds).map(function(c, i){ return c + ' ' + X.GENO[i].name; }).join(', ') + '.' + (t ? ' ' + t : ''));
    }
    function run(){ if(!raf){ last = 0; raf = requestAnimationFrame(tick); } }
    function tick(now){
      raf = 0; var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      if(A){ A.t += dt; cards(); if(A.t >= PH.act + PH.egg + PH.hatch){ var d = A.done; take(A.o); A = null; after(1); if(d) d(); } }
      if(fast){ fast.gap -= dt; if(fast.gap <= 0){ fast.gap += fast.every; var old = st.birds, o = push1(); o.birds = settle(old, o.birds); take(o); o.birds.forEach(function(b, i){ if(b !== old[i]) pops[i] = 0; }); cards(); lines(); if(--fast.k <= 0){ var n = fast.n; fast = null; var keep = pops; after(n); pops = keep; } else if(!S.q) paintCause(); } }
      Object.keys(pops).forEach(function(i){ pops[i] += dt / 0.22; if(pops[i] >= 1) delete pops[i]; });
      if(!draw10 || A || fast || Object.keys(pops).length) paint(); if(A || fast || Object.keys(pops).length || draw10) raf = requestAnimationFrame(tick);
      if(draw10) grow(dt);
    }
    /* Ten flocks at once, all from the same start: their lines grow together, then stay. */
    var draw10 = null;
    function tenFlocks(){
      finish(); cue.hide(true); var l = []; if(st.pts.length > 1){ st.runs.push({ pts: st.pts, tag: '' }); begin(st); }
      for(var i = 0; i < 10; i++) l.push(X.path(rnd, st.start, st.N, GENS));
      while(st.runs.length > 50) st.runs.shift();
      if(K.reduced()){ endTen(l); return; }
      draw10 = { l: l, g: 0, base: st.runs.slice() }; ten.setAttribute('aria-disabled', 'true'); run();
    }
    function grow(dt){ draw10.g += dt * 26; var g = Math.min(GENS, Math.floor(draw10.g)); st.runs = draw10.base.concat(draw10.l.map(function(p){ return { pts: p.slice(0, g + 1), tag: '' }; })); lines(); if(g >= GENS){ var l = draw10.l; st.runs = draw10.base; draw10 = null; endTen(l); } }
    function endTen(l){ l.forEach(function(p){ st.runs.push({ pts: p, tag: '' }); }); ten.setAttribute('aria-disabled', 'false'); tour.did('ten'); after(0); paintBar(); }
    function stopTen(){ if(draw10){ var l = draw10.l; st.runs = draw10.base; draw10 = null; l.forEach(function(p){ st.runs.push({ pts: p, tag: '' }); }); ten.setAttribute('aria-disabled', 'false'); } }

    function all(){ stopTen(); if(G && SL.length !== st.birds.length){ SPR = {}; place(); } cards(); lines(); paintBar(); paintCause(); paint(); aria(); refLater(); }
    function aria(){
      var c = tally(st.birds), q = S.q;
      svg.setAttribute('aria-label', hidden() ? 'A hundred chicks on an island, ' + c[2] + ' of them affected.' + (q.done ? ' ' + c[1] + ' of the healthy ones are carriers.' : '') : q && q.p.type === 'expected' && !q.done ? st.N + ' eggs on an island.' : 'A flock of chickens on an island: ' + c.map(function(k, i){ return k + ' ' + X.GENO[i].name; }).join(', ') + '.');
    }
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 160); }
    function setTab(v){ finish(); st = TB[v]; if(!st.tag) st.tag = tagNow(); tabs.value(v); head.purpose(PURP[v]); paintCtl(); signs.removeAttribute('data-k'); layout(true); all(); var t = takeaway(); if(t) cause.take(t); if(!K.reduced()) [scene, graph, ctl].forEach(function(e){ e.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); }); say(PURP[v] + '.'); }

    /* ---- the cue, the tour, "?" */
    var cue = K.cue({ el: layer.el, scale: function(){ return 1; } }, { key: 'gen-af-next', text: 'Start the next generation', side: 'below', at: function(){ var r = bar.querySelector('.is-pri').getBoundingClientRect(), l = layer.el.getBoundingClientRect(); return [r.left - l.left + r.width / 2, r.bottom - l.top + 1]; } });
    var tour = K.tour({ key: 'gen-af', label: 'Show me how', steps: [
      { id: 'go', text: 'Start the next generation. The birds mate at random, and the cards count the new flock.', target: function(){ return bar; } },
      { id: 'line', text: 'The line is p, the frequency of B. With no push it stays flat. Drag the start to begin elsewhere.', target: function(){ return graph; } },
      { id: 'tab', text: 'Now add one push at a time: hawks, chance in a small flock, or newcomers.', target: function(){ return tabs.el; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'af-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function refHtml(){
      if(S.q){ ref.innerHTML = '<p>p is the frequency of <i>B</i> and q = 1 − p that of <i>W</i>. With random mating the next flock is p² black, 2pq gray and q² white.</p><p>After selection: multiply each share by its fitness, then divide by the total. After migration: p′ = (1 − m)p + m p<sub>mainland</sub>.</p>'; return; }
      var p = st.p, h = X.hw(p), w = fit(), o = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>', c = tally(st.birds), t = st.tab;
      o += '<h3 class="ls-title-l">This flock</h3>' + T.dataTable(['', 'Counted', 'Expected share', 'Expected birds'], X.GENO.map(function(g, i){ return [g.name + ' ' + g.g, String(c[i]), ['p²', '2pq', 'q²'][i] + ' = ' + X.num(h[i], 4), X.num(h[i] * st.N, 1)]; }), 'Generation ' + st.gen + ', p = ' + X.num(p, 4));
      if(t === 'none') o += '<p>One round of random mating gives p², 2pq and q², whatever the first flock looked like. After that nothing changes, as long as the flock is very large and there is no selection, migration or mutation. Start with no gray birds to see it.</p>';
      if(t === 'select'){ var T1 = X.mean(p, w); o += '<h3 class="ls-title-l">The next generation, worked out</h3>' + T.dataTable(['', 'Birth', '× fitness', '÷ total'], X.GENO.map(function(g, i){ return [g.name, X.num(h[i], 4), X.num(h[i] * w[i], 4), T1 ? X.num(h[i] * w[i] / T1, 4) : '']; }), 'Total after selection (mean fitness): ' + X.num(T1, 4)) + '<p>New p = all of black and half of gray = ' + X.num(X.select(p, w), 4) + '.</p><p>With “Black and white” the fitness of black lies halfway between white’s and 1. The balance is p = t / (s + t), where s is what black loses and t is what white loses.</p>'; }
      if(t === 'drift') o += '<p>Each chick draws two copies at random from the parents’ copies, so ' + st.N + ' birds are a sample of ' + 2 * st.N + '. Pale birds in the picture left no chicks, by chance. On average heterozygosity falls by 1/(2N) = ' + X.num(1 / (2 * st.N), 4) + ' of its value each generation.</p>';
      if(t === 'migrate') o += '<p>p′ = (1 − m)p + m p<sub>mainland</sub> = ' + X.num(1 - st.m) + ' × ' + X.num(p, 4) + ' + ' + X.num(st.m) + ' × ' + X.num(st.pm) + ' = ' + X.num(X.migrate(p, st.m, st.pm), 4) + '.</p>';
      o += '<h3 class="ls-title-l">And mutation?</h3><p>Every allele began as a mutation, but as a push it is too weak to see here. If 1 in 100,000 copies of <i>B</i> turned into <i>W</i> each generation, 50 generations would move p from 0.50 to 0.49975.</p>';
      o += '<h3 class="ls-title-l">Behind the picture</h3><p>In some chickens one gene gives black, blue-gray and white feathers, so every genotype can be seen. The white birds carry a few gray flecks.</p>' + (t === 'drift' ? '' : '<p>On this tab the 100 birds stand for a very large flock, so p moves only by the push. ' + (t === 'migrate' && st.m < 0.02 ? 'One newcomer in 100 is drawn as a white bird. Its share of <i>B</i> still counts as 0.1.' : 'Birds are whole, so a count can differ a little from the expected one.') + '</p>') + '<p>All parents are replaced by their chicks each generation. Real flocks overlap.</p>';
      ref.innerHTML = o;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0, bag: [] }, card = el('div', 'af-q'), det = el('div', 'ls-drill-det'), EXT = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999); var r = M.rng(seed), t = Z.type || X.TYPES[Math.floor(r() * 6)].value, p = X.generate(r, t);
      Z.cur = S.q = { p: p, seed: seed, done: false, tries: 0, first: null }; openQ();
    }
    function loadPic(){
      var p = S.q.p, c = p.type === 'count' ? p.counts : p.type === 'expected' ? p.key : p.type === 'carrier' ? X.flock(1 - p.q0, 100) : p.type === 'name' ? [1, 0, 0] : X.flock(p.p0, 100);
      if(A) A = null; fast = null; pops = {}; if(raf) cancelAnimationFrame(raf); raf = 0;
      st = { tab: p.type === 'select' ? 'select' : p.type === 'migrate' ? 'migrate' : 'none', N: X.sum(c), start: 0.5, split: false, who: p.who || 'white', w: 0.5, m: p.m || 0, pm: p.pm == null ? PM : p.pm, runs: [], gen: 0, birds: mix(listOf(c)), was: null };
      if(p.type === 'select'){ st.w = p.w[2]; }
      st.p = p.type === 'select' || p.type === 'migrate' ? p.p0 : X.freq(c); st.pts = [st.p]; signs.removeAttribute('data-k'); layout(true); cards(); paint(); aria();
    }
    function openQ(){
      var q = S.q, p = q.p, TY = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      stage.insertBefore(scene, head.el.nextSibling); stage.insertBefore(graph, cause.el); card.innerHTML = '';
      loadPic(); s.done(false, 'quiz'); s.task({ kicker: TY.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      s.root.classList.remove('af-done');
      var form = el('form', 'af-form'), msg = el('div', 'af-msg'), sol = el('ol', 'af-sol'), act = el('div', 'af-act'), inputs = [], opts = [], chk = null;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){ var ol = el('div', 'af-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers'); p.options.forEach(function(o){ var b = el('button', 'af-ch', '<span>' + nb(o.t) + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id); b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts.push(b); }); form.appendChild(ol); }
      else {
        var row = el('div', 'af-in is-' + p.key.length);
        p.key.forEach(function(x, i){ var w = el('label', 'af-cell'), inp = el('input'); inp.type = 'text'; inp.autocomplete = 'off'; if(p.type !== 'carrier') inp.inputMode = 'decimal'; inp.setAttribute('aria-label', p.cells[i]); w.appendChild(el('span', 'af-nm', p.cells[i])); w.appendChild(inp); row.appendChild(w); inputs.push(inp); });
        form.appendChild(row); chk = el('button', 'tk2-btn tk2-btn-pri af-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      }
      var lad = s.hints({ hints: p.hints.map(nb), answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; end(true); } return ''; } } });
      [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ card.appendChild(x); }); layout(true);
      function answer(a, b){
        var v = X.grade(p, a); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ end(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + nb(v.why.length > 1 ? '<ul>' + v.why.map(function(w){ return '<li>' + w + '</li>'; }).join('') + '</ul>' : v.why[0]) + '</div>';
        if(b){ b.classList.add('is-no'); b.disabled = true; b.setAttribute('aria-label', b.textContent + ' Not right.'); }
        inputs.forEach(function(x, i){ x.classList.toggle('is-no', !v.cells[i]); x.classList.toggle('is-ok', v.cells[i]); x.setAttribute('aria-invalid', String(!v.cells[i])); x.addEventListener('input', function(){ x.classList.remove('is-no', 'is-ok'); x.removeAttribute('aria-invalid'); }, { once: true }); });
      }
      form.addEventListener('submit', function(e){ e.preventDefault(); if(!q.done && inputs.length) answer(inputs.map(function(x){ return numOf(x.value); })); });
      function end(sh){
        q.done = true; s.root.classList.add('af-done'); [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        var txt = p.key ? p.key.map(function(x){ return X.num(x, p.type === 'carrier' ? 4 : 3); }) : [];
        inputs.forEach(function(x, i){ if(sh) x.value = txt[i]; x.readOnly = true; x.classList.remove('is-no'); x.removeAttribute('aria-invalid'); x.classList.add('is-ok'); });
        opts.forEach(function(b){ var ok = p.options.filter(function(o){ return o.id === b.getAttribute('data-id'); })[0].ok; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' + (p.options ? (sh ? ' is marked.' : '.') : ': ' + txt.join(', ') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + nb(x) + '</li>'; }).join(''); sol.classList.toggle('is-one', p.solution.length === 1);
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); })); if(Z.n > 1) act.appendChild(el('p', 'af-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record('allele-frequencies', [{ id: 'allele-frequencies:' + p.type + (p.who ? '-' + p.who : p.kind ? '-' + p.kind : '') + ':answer', correct: !!q.first && !sh, topic: p.topic, practice: p.practice, level: p.type === 'name' ? 'analyze' : 'apply', diff: p.type === 'select' || p.type === 'carrier' ? 3 : 2, group: p.type }]);
        T.event('genetics-drill-check', { tool: 'allele-frequencies', type: p.type, correct: q.first && !sh ? 1 : 0, total: 1 });
        // the picture answers too: the eggs hatch, the carriers are ringed, the push is played
        if(p.type === 'select' || p.type === 'migrate') go1(1); else { if(!K.reduced() && (p.type === 'expected' || p.type === 'carrier')){ st.birds.forEach(function(d, i){ if(p.type === 'expected' || d === 1) pops[i] = -SL[i].t * 2.4; }); run(); } cards(); paint(); aria(); }
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
        // below 1000 px: just enough scroll to see the picture answer under the verdict
        if(scene.parentNode === card) toShow(scene, f);
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(narrow() && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); [tabs.el, head.el, cause.el, ctl].forEach(function(x){ x.hidden = quiz; }); graph.classList.toggle('is-q', quiz); graph.querySelector('.af-gh').hidden = false; if(quiz) ten.hidden = true; }
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return;
      if(S.mode === 'explore' && quiz){ finish(); stopTen(); EXT = st; }
      cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { if(raf) cancelAnimationFrame(raf); raf = 0; A = fast = null; pops = {}; S.q = null; s.root.classList.remove('af-done'); st = EXT || TB.none; paintCtl(); signs.removeAttribute('data-k'); layout(true); all(); var t = takeaway(); if(t) cause.take(t); cue.show(); }
      refHtml(); if(user) T.event('genetics-tool-mode', { tool: 'allele-frequencies', mode: m });
    }
    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'af-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    var pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    paintCtl(); refHtml(); layout(true); all();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } EXT = st; s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); }
    if(window.ResizeObserver){ var rt = 0, ro = new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }); ro.observe(scene); ro.observe(gbox); }
    window.addEventListener('resize', function(){ setTimeout(function(){ layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layout(true); });
    document.addEventListener('visibilitychange', function(){ last = 0; });
    // read by the checks, never by the page
    window.__af = { st: function(){ return st; }, G: function(){ return G; }, SL: function(){ return SL; }, q: function(){ return S.q; }, busy: function(){ return busy() || !!draw10 || Object.keys(pops).length > 0; }, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); } };
  });
})();
