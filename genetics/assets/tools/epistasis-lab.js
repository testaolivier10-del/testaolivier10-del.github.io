/* Epistasis Lab (genetics/tools/epistasis-lab.html): docs/tools-v2-epistasis-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: a modified ratio is 9 : 3 : 3 : 1 regrouped by what the genes do. Above, one poppy and a cell of its petal
   with the pathway that makes its color: tap a gene to break it and see where the pathway stops and what builds up.
   Below, the offspring in wooden boxes, one poppy per part: the four genotype groups take their colors, and the groups
   that look alike slide into one box. The tabs give gene B another job. Test yourself asks on the same picture.

   One SVG holds the picture; the controls are real buttons in a layer over it. Positions, colors and petals are moved by
   one small tween engine (anim); parts that only appear or fade use CSS classes.
   Model: GenMath.epistasisLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GenTools, M = window.GenMath, K = window.LevlKit2, X = M && M.epistasisLab;
  if(!T || !X) return;
  var esc = T.esc, NS = 'http://www.w3.org/2000/svg';
  function n1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function sv(tag, at, parent, html){ var e = document.createElementNS(NS, tag), k; for(k in at || {}) e.setAttribute(k, at[k]); if(html != null) e.innerHTML = html; if(parent) parent.appendChild(e); return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function numOf(raw){ raw = String(raw || '').trim(); if(!raw) return null; var v = window.GenQuestions.parseNumber(raw); return v == null || !isFinite(v) ? null : v; }
  function nb(t){ return t.replace(/<\/i> × <i>/g, '</i> × <i>').replace(/\d+(?: : \d+)+/g, function(m){ return m.replace(/ : /g, ' : '); }); }
  function hex(h){ return [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, t){ var x = hex(a), y = hex(b); return '#' + x.map(function(v, i){ return ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join(''); }

  /* ================================================================ colors. p petal, s its edge, c the cell when that
     compound fills it, t a molecule, ts its edge. Every color is also named in words wherever it matters. */
  var COL = {
    white: { p: '#FFFFFF', s: '#A79F8E', c: '#F4F2EA', cd: '#D9D8CF', t: '#FFFFFF', ts: '#7F786A' },
    yellow: { p: '#FAD62B', s: '#B58A00', c: '#FFF2B8', cd: '#E6D895', t: '#F8D01C', ts: '#8F6C00' },
    orange: { p: '#F5842A', s: '#A84B08', c: '#FFD9B5', cd: '#E5BB92', t: '#F07A1E', ts: '#8A3C05' },
    pink: { p: '#F791B6', s: '#B2456F', c: '#FCD9E6', cd: '#E2B8C8', t: '#EF7FA8', ts: '#8F2F57' },
    red: { p: '#DB2E40', s: '#82101E', c: '#F8C6C9', cd: '#DDA4A8', t: '#CE2437', ts: '#6E0B18' }
  };
  var GC = [{ f: '#0F766E', d: '#0B4F4A', l: '#5EC4BA' }, { f: '#6D3FC0', d: '#42238A', l: '#B597EE' }]; // gene A teal, gene B violet
  var PAL = {
    light: { sky0: '#BCE0F4', sky1: '#EEF8F7', h1: '#D3E4C6', h2: '#A8CC8A', h3: '#86B65C', g0: '#7DB04F', g1: '#5C9038', bush: '#6BA043', cloud: '#fff', wood0: '#D9AE72', wood1: '#B98546', wood2: '#7A5127', soil: '#5C3B20', plate: '#FFFBF0', wall: '#B9D08F', wall2: '#7F9E55' },
    dark: { sky0: '#16303F', sky1: '#22434C', h1: '#25463F', h2: '#2A5139', h3: '#33602F', g0: '#35602D', g1: '#223F1E', bush: '#2F5A2B', cloud: '#5E7C88', wood0: '#A9844F', wood1: '#7D5B34', wood2: '#3E2912', soil: '#33200F', plate: '#F6EFDD', wall: '#7F9560', wall2: '#4B6234' }
  };

  /* ================================================================ drawings (unit size: radius 1 around 0, 0) */
  // an Iceland poppy seen a little from above: four crinkled petals, a ring of gold stamens, a green middle
  function petal(deg, spread, r0, sd, n){
    var d = 'M0 0', i; n = n || 26;
    for(i = 0; i <= n; i++){
      var t = i / n * 2 - 1, a = (deg + t * spread) * Math.PI / 180, e = Math.pow(Math.abs(t), 5), r = r0 * (1 - 0.06 * t * t - 0.36 * e) + (0.028 * Math.sin(9 * t + sd) + 0.016 * Math.sin(19 * t + sd * 2)) * (1 - e);
      d += 'L' + (Math.cos(a) * r).toFixed(3) + ' ' + (Math.sin(a) * r * 0.9).toFixed(3);
    }
    return d + 'Z';
  }
  // small: the same poppy with less detail, for the sixteen in the boxes
  function poppyDef(id){
    var o = '', sm = '', P = [[180, 74, 1, 1], [0, 74, 0.99, 4], [-92, 72, 0.95, 2.4], [88, 76, 0.97, 6]];
    P.forEach(function(p){
      var d = petal(p[0], p[1], p[2], p[3]), v = '', i;
      for(i = -2; i <= 2; i++){ var a = (p[0] + i * 21) * Math.PI / 180, b = (p[0] + i * 25) * Math.PI / 180; v += 'M' + (Math.cos(a) * 0.34).toFixed(2) + ' ' + (Math.sin(a) * 0.31).toFixed(2) + 'L' + (Math.cos(b) * 0.82).toFixed(2) + ' ' + (Math.sin(b) * 0.74).toFixed(2); }
      sm += '<path d="' + petal(p[0], p[1], p[2], p[3], 13) + '" stroke-width=".05" stroke-linejoin="round"/>';
      o += '<path d="' + d + '" stroke-width=".045" stroke-linejoin="round"/><path d="' + d + '" fill="url(#' + id + '-sh)" stroke="none"/><path d="' + v + '" fill="none" stroke="#5A3A10" stroke-width=".018" opacity=".28" stroke-linecap="round"/>';
    });
    var s = '', k; for(k = 0; k < 22; k++){ var q = k / 22 * Math.PI * 2, r = 0.31 + (k % 3) * 0.035; s += '<path d="M' + (Math.cos(q) * 0.12).toFixed(2) + ' ' + (Math.sin(q) * 0.1).toFixed(2) + 'L' + (Math.cos(q) * r).toFixed(2) + ' ' + (Math.sin(q) * r * 0.9).toFixed(2) + '" stroke="#C98E0A" stroke-width=".022"/><circle cx="' + (Math.cos(q) * r).toFixed(2) + '" cy="' + (Math.sin(q) * r * 0.9).toFixed(2) + '" r=".042" fill="#F4BE1E" stroke="#8C5F00" stroke-width=".014"/>'; }
    var dots = ''; for(k = 0; k < 11; k++) dots += 'M' + (Math.cos(k * 0.571) * 0.33).toFixed(2) + ' ' + (Math.sin(k * 0.571) * 0.3).toFixed(2) + 'h.001';
    return '<g id="' + id + '-ps">' + sm + '<ellipse rx=".62" ry=".56" fill="url(#' + id + '-sh)" stroke="none"/><path d="' + dots + '" stroke="#8C5F00" stroke-width=".15" stroke-linecap="round"/><path d="' + dots + '" stroke="#F4BE1E" stroke-width=".11" stroke-linecap="round"/><circle r=".15" fill="#A9C65B" stroke="#5C7A22" stroke-width=".03"/></g>' +
      '<g id="' + id + '-pop">' + o + s + '<circle r=".15" fill="#A9C65B" stroke="#5C7A22" stroke-width=".03"/><path d="M-.1 0H.1M0 -.1V.1M-.07 -.07L.07 .07M.07 -.07L-.07 .07" stroke="#5C7A22" stroke-width=".022"/></g>' +
      '<g id="' + id + '-bud" transform="scale(1.25)"><path d="M0 -.62C.42 -.5 .46 .2 0 .52C-.46 .2 -.42 -.5 0 -.62Z" fill="#7FA84B" stroke="#4A6B22" stroke-width=".05"/><path d="M.02 -.58C.12 -.2 .1 .2 0 .48" fill="none" stroke="#C9DE98" stroke-width=".05"/><path d="M-.3 -.2l-.12 -.05M-.34 .02l-.13 .01M-.27 .22l-.11 .07M.3 -.2l.12 -.05M.34 .02l.13 .01M.27 .22l.11 .07" stroke="#4A6B22" stroke-width=".03" stroke-linecap="round"/></g>';
  }
  function leafDef(id){ return '<path id="' + id + '-leaf" d="M0 0C4 -3 7 -5 9 -9C10 -5 12 -5 16 -10C16 -6 19 -6 24 -11C24 -6 27 -6 34 -8C28 -2 26 0 21 -1C18 3 14 3 11 2C8 5 4 4 0 0Z" fill="#6FA544" stroke="#3B6E22" stroke-width="1"/>'; }
  // molecules: three shapes, so a colorless middle compound still reads as another compound
  var HX = 'M1 0L.5 .87L-.5 .87L-1 0L-.5 -.87L.5 -.87Z';
  var MOL = { s: '<path d="' + HX + '" transform="scale(.9)"/>', m: '<path d="M.7 -.4L1.35 -.8" fill="none"/><circle cx="1.45" cy="-.86" r=".34"/><path d="' + HX + '" transform="scale(.86)"/>', e: '<path d="' + HX + '" transform="translate(-.72 0) scale(.82)"/><path d="' + HX + '" transform="translate(.72 0) scale(.82)"/>' };
  MOL.y = MOL.m; MOL.p = '<path d="M-.7 .4L-1.35 .8" fill="none"/><circle cx="-1.45" cy=".86" r=".34"/><path d="' + HX + '" transform="scale(.86)"/>';
  // a folded protein with a cleft where the compound sits
  var ENZ = 'M-.96 -.14C-1.06 -.66 -.62 -.98 -.2 -.84C.1 -1.06 .72 -.98 .86 -.56C1.14 -.34 1.08 .28 .84 .46C.8 .88 .24 1.02 -.06 .84C-.5 1.04 -1 .76 -.96 .3C-.72 .26 -.6 .12 -.6 .06C-.6 -.04 -.74 -.12 -.96 -.14Z';
  function enzSvg(c, ch){ return '<path d="' + ENZ + '" fill="' + c.f + '" stroke="' + c.d + '" stroke-width=".07" stroke-linejoin="round"/><path d="M-.5 -.6C-.1 -.82 .4 -.78 .62 -.5M-.5 .62C-.2 .78 .2 .74 .42 .62" fill="none" stroke="' + c.l + '" stroke-width=".09" stroke-linecap="round" opacity=".8"/><text x=".1" y=".24" class="ep-el">' + ch + '</text>'; }
  var PLUG = 'M-.2 -1C.1 -1.14 .42 -.98 .42 -.66C.84 -.6 1 -.2 .86 .1C1.04 .5 .74 .9 .34 .84C.04 1.08 -.5 1 -.62 .66C-1 .5 -1.02 .02 -.72 -.18C-.82 -.56 -.5 -.86 -.2 -1Z';

  /* ================================================================ mount */
  T.mount('epistasis-lab', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var id = T.nid('ep');
    /* c the arrangement; g the plant in the cell, working alleles of A and B (Explore: 1 works, 0 broken; null = not set);
       P the cross the boxes show; bed: 'sorted' (groups that look alike share a box), 'buds' (four groups, colors not
       shown) or 'kinds' (offspring counted by color). */
    var EX = { c: { job: 'next', mid: 'yellow', end: 'orange' }, g: [1, 1], P: [[1, 1], [1, 1]] };
    var S = { c: copy(EX.c), g: [1, 1], P: EX.P, bed: 'sorted', q: null, mode: 'explore' };
    function copy(c){ return { job: c.job, mid: c.mid, end: c.end }; }
    function reset(c){ return { job: c.job, mid: c.mid, end: c.end }; }
    function colNow(){ return S.g[0] == null || S.g[1] == null ? null : X.color(S.c, S.g[0], S.g[1]); }

    /* ---- the tween engine: one list, one frame loop. A channel is finished at once (end state) before it is reused. */
    var TW = [], raf = 0, clock = 0;
    function anim(ch, delay, dur, fn, done){ if(K.reduced()){ fn(1); if(done) done(); return; } TW.push({ ch: ch, t0: performance.now() + delay, d: dur, fn: fn, done: done }); if(!raf) raf = requestAnimationFrame(tick); }
    function tick(){
      raf = 0; clock = performance.now();
      TW.slice().forEach(function(w){ if(TW.indexOf(w) < 0 || clock < w.t0) return; var t = w.d ? Math.min(1, (clock - w.t0) / w.d) : 1; if(t >= 1) TW.splice(TW.indexOf(w), 1); w.fn(t); if(t >= 1 && w.done) w.done(); });
      if(TW.length) raf = requestAnimationFrame(tick);
    }
    function flush(ch){ var l = TW.filter(function(w){ return w.ch === ch; }).sort(function(a, b){ return a.t0 + a.d - b.t0 - b.d; }); TW = TW.filter(function(w){ return w.ch !== ch; }); l.forEach(function(w){ w.fn(1); if(w.done) w.done(); }); }

    /* ---- the stage */
    var stage = el('div', 'ep-stage');
    var jobs = el('div', 'ep-jobs', '<span class="ep-lead" aria-hidden="true">Gene B’s job</span>');
    var tabs = K.tabs({ label: 'Gene B’s job', big: true, value: 'next', items: X.JOBS, onChange: function(v){ setJob(v); } });
    tabs.el.classList.add('ep-tabs'); jobs.appendChild(tabs.el);
    var head = K.head({ purpose: 'Why 9\u00a0:\u00a03\u00a0:\u00a03\u00a0:\u00a01 changes', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'ep-scene'), bsv = sv('svg', { 'class': 'ep-svg ep-still', 'aria-hidden': 'true', 'data-ls-text': 'keep' }, scene), svg = sv('svg', { 'class': 'ep-svg', role: 'img', 'data-ls-text': 'keep' }, scene), dsv = sv('svg', { 'class': 'ep-svg', 'aria-hidden': 'true', 'data-ls-text': 'keep' }, scene);
    var gDef = sv('defs', {}, bsv), gBg = sv('g', {}, bsv), gPlant = sv('g', {}, bsv), gCell = sv('g', {}, bsv), gLane = sv('g', { 'class': 'ep-lane' }, svg), gTok = sv('g', {}, svg), gBeds = sv('g', {}, dsv);
    var layer = K.layer(scene);
    var below = el('div', 'ep-below'); below.hidden = true;
    var cz = K.cause({ label: 'What happens in this plant' }); cz.el.classList.add('ep-cause');
    var take = el('p', 'ep-take');
    var why = el('div', 'ep-why'); why.appendChild(cz.el); why.appendChild(take);
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [jobs, head.el, scene, below, why, live].forEach(function(x){ stage.appendChild(x); });

    /* ---- the controls on the picture */
    var pills = [0, 1].map(function(i){
      var b = el('button', 'ep-gene is-' + 'ab'.charAt(i)); b.type = 'button';
      b.addEventListener('click', function(){ tapGene(i); }); layer.el.appendChild(b); return b;
    });
    var midB = el('button', 'ep-mid'); midB.type = 'button'; midB.addEventListener('click', tapMid); layer.el.appendChild(midB);
    var crB = el('button', 'ep-cross'); crB.type = 'button'; crB.addEventListener('click', tapCross); layer.el.appendChild(crB);
    var SWAP = '<svg class="ep-sw" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7h11l-3-3M16 13H5l3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function lockGene(){ var q = S.q; return !!q && (q.done || q.p.type !== 'parent'); }
    function lockMid(){ var q = S.q; return !!q && (q.done || q.p.type !== 'job'); }
    function hasMid(){ return S.c.job === 'next' || S.c.job === 'block'; }
    function genoTag(i){ var d = S.g[i], L = i ? 'B' : 'A'; if(d == null) return '?'; return S.q ? X.pair(d, i) : d ? L + '_' : X.pair(0, i); }
    function paintCtl(){
      pills.forEach(function(b, i){
        var L = i ? 'B' : 'A', d = S.g[i], on = !!d, lk = lockGene(), st = d == null ? 'not set' : on ? 'works' : 'broken';
        b.innerHTML = '<i class="ep-al">' + genoTag(i) + '</i><span>Gene ' + L + ' <b>' + st + '</b></span>';
        b.className = 'ep-gene is-' + 'ab'.charAt(i) + (on ? ' is-on' : d == null ? ' is-unset' : ' is-off') + (lk ? ' is-lock' : '') + (S.q && !lk && d != null ? ' is-three' : '');
        b.disabled = lk; b.setAttribute('aria-label', 'Gene ' + L + ', ' + genoTag(i).replace('_', ' with any second allele') + ': ' + st + (lk ? '' : S.q ? '. Press to change the genotype' : on ? '. Press to break it' : '. Press to repair it'));
      });
      midB.hidden = !hasMid(); midB.disabled = lockMid(); midB.classList.toggle('is-lock', lockMid());
      var other = S.c.mid === 'white' ? midColor() : 'white';
      midB.innerHTML = '<i class="ep-dot" style="background:' + COL[S.c.mid].t + ';border-color:' + COL[S.c.mid].ts + '"></i><span>' + S.c.mid + '</span>' + (lockMid() ? '' : SWAP);
      midB.setAttribute('aria-label', 'Middle compound: ' + S.c.mid + (lockMid() ? '' : '. Press to make it ' + other));
      var tc = isTest();
      crB.hidden = !!S.q; crB.innerHTML = '<span><i>Aa Bb</i> × <i>' + (tc ? 'aa bb' : 'Aa Bb') + '</i></span>' + SWAP;
      crB.setAttribute('aria-label', 'Cross: A a B b by ' + (tc ? 'a a b b, a testcross' : 'A a B b') + '. Press for ' + (tc ? 'A a B b by A a B b' : 'the testcross'));
    }
    function isTest(){ return !S.P[1][0] && !S.P[1][1]; }
    function midColor(){ return S.c.mid !== 'white' ? S.c.mid : (S.c.alt || 'yellow'); }

    /* ---- what the student can do */
    function setJob(v){
      if(v === S.c.job) return; touched();
      S.c.job = v; change('job'); tour.did('job'); say(X.tell(S.c).replace(/<[^>]*>/g, '') + ratioSay());
    }
    function tapMid(){ if(lockMid()) return; touched(); S.c.mid = S.c.mid === 'white' ? 'yellow' : 'white'; change('mid'); say('Middle compound is ' + S.c.mid + '.' + ratioSay()); }
    function tapGene(i){
      if(lockGene()) return; touched(); cue.hide(true); K.markUsed('gen-epi-gene');
      var d = S.g[i]; S.g[i] = S.q ? (d == null ? 2 : d === 0 ? 2 : d - 1) : d ? 0 : 1;
      change('gene', i); tour.did('gene');
      if(colNow()) say('Gene ' + (i ? 'B' : 'A') + (S.g[i] ? ' works. ' : ' is broken. ') + cap(cz.text()));
    }
    function tapCross(){ touched(); S.P = isTest() ? [[1, 1], [1, 1]] : [[1, 1], [0, 0]]; change('cross'); say((isTest() ? 'Testcross.' : 'A a B b by A a B b.') + ratioSay()); }
    function touched(){ cue.hide(true); if(S.q && S.q.touched) S.q.touched(); }
    function cap(t){ return X.cap(t); }
    function ratioSay(){ return S.q ? '' : ' ' + X.takeaway(S.c, X.parts(S.P[0], S.P[1])).replace(/<[^>]*>/g, '').replace(/_/g, ' any').replace(/ : /g, ' to '); }
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 160); }

    /* ================================================================ layout */
    var G = null;
    function geo(W, H){
      var g = { W: W, H: H, wide: W >= 860 }, w = g.wide, low = H < 540 && W > 600 && !narrow(); g.low = low; // low: a short laptop screen, where the flowers below must keep their room
      g.pw = w ? clamp(W * 0.17, 150, 230) : 0;
      g.cell = w ? { x: g.pw, y: low ? 10 : 12, w: W - g.pw - 14, h: low ? 232 : clamp(H * 0.54, 284, 400) } : { x: 6, y: 6, w: W - 12, h: low ? 232 : W > 600 ? clamp(H * 0.5, 280, 340) : 264 };
      g.cy = g.cell.y + g.cell.h / 2; g.cx = g.cell.x + g.cell.w / 2;
      g.big = w || W > 600; g.pill = g.big ? { w: 196, h: low ? 40 : 48 } : { w: W < 350 ? 138 : 158, h: 44 };
      g.pool = low ? 34 : w ? 46 : g.big ? 40 : 30; g.enz = low ? 34 : w ? 44 : g.big ? 38 : 27; g.mol = w ? 8.6 : g.big ? 7.6 : 5.7;
      g.boxH = low ? 76 : g.big ? 84 : 88; g.boxT = H - g.boxH - (low ? 5 : 8);
      g.chipY = g.cell.y + g.cell.h + (low ? 5 : w ? 9 : 7); g.chipH = 34;
      g.flT = g.chipY + g.chipH + (g.big ? 27 : 23);
      return g;
    }
    function px(u){ return G.cell.x + G.cell.w * u; }
    /* Where things stand for each job. pools: id -> [x, y]; enz: A, B, 0 (an enzyme every plant has) -> [x, y]. */
    function plan(c){
      var y = G.cy, e = G.low ? 32 : G.big ? 46 : 34, v = G.low ? 36 : G.wide ? 54 : G.big ? 46 : 31;
      if(c.job === 'next') return { pools: { s: [px(0.13), y], m: [px(0.5), y], e: [px(0.87), y] }, enz: { A: [px(0.315), y], B: [px(0.685), y] }, z: 1 };
      if(c.job === 'same') return { pools: { s: [px(0.15), y], e: [px(0.85), y] }, enz: { A: [px(0.5), y - e], B: [px(0.5), y + e] }, z: 0.82 };
      if(c.job === 'block') return { pools: { s: [px(0.13), y], m: [px(0.5), y], e: [px(0.87), y] }, enz: { '0': [px(0.315), y], A: [px(0.685), y] }, plug: [px(0.315) - G.enz * 0.72, y + G.enz * 0.5], z: 1 };
      return { pools: { s: [px(0.15), y], y: [px(G.big ? 0.77 : 0.73), y - v], p: [px(G.big ? 0.77 : 0.73), y + v] }, enz: { A: [px(0.46), y - e], B: [px(0.46), y + e] }, z: 0.82, small: 0.78 };
    }
    function poolCol(k, c){ return k === 's' ? 'white' : k === 'm' ? c.mid : k === 'e' ? c.end : k === 'y' ? 'yellow' : 'pink'; }
    function route(c, k){ // the way a molecule takes from the start to pool k: [[enzyme, pool], ...]
      if(c.job === 'next') return k === 'm' ? [['A', 'm']] : k === 'e' ? [['A', 'm'], ['B', 'e']] : [];
      if(c.job === 'same') return k === 'e' ? [['AB', 'e']] : [];
      if(c.job === 'block') return k === 'm' ? [['0', 'm']] : k === 'e' ? [['0', 'm'], ['A', 'e']] : [];
      return k === 'y' ? [['A', 'y']] : k === 'p' ? [['B', 'p']] : [];
    }
    // how many of the molecules stand in each pool
    function targets(c, a, b){
      if(c.job === 'next') return !a ? { s: 12 } : !b ? { s: 2, m: 10 } : { s: 2, m: 2, e: 8 };
      if(c.job === 'same') return a || b ? { s: 3, e: 9 } : { s: 12 };
      if(c.job === 'block') return b ? { s: 12 } : a ? { s: 2, m: 2, e: 8 } : { s: 2, m: 10 };
      return a && b ? { s: 2, y: 5, p: 5 } : a ? { s: 3, y: 9 } : b ? { s: 3, p: 9 } : { s: 12 };
    }
    function piled(c, a, b){ var t = targets(c, a, b); return t.s === 12 ? 's' : t.m === 10 ? 'm' : null; }

    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      fitHeight();
      var W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H) return;
      flush('cell'); flush('bed');
      G = geo(W, H); [bsv, svg, dsv].forEach(function(v, i){ var y0 = i === 2 ? Math.round(G.chipY) : 0, y1 = i === 1 ? Math.round(G.chipY) : H; v.setAttribute('viewBox', '0 ' + y0 + ' ' + W + ' ' + (y1 - y0)); v.setAttribute('width', W); v.setAttribute('height', y1 - y0); v.style.top = y0 + 'px'; });
      scene.classList.toggle('is-big', G.big); scene.classList.toggle('is-xs', W < 350); scene.classList.toggle('is-wide', G.wide); scene.classList.toggle('is-low', G.low);
      drawBg(); drawPlant(); drawCell(); buildLane(); seatTokens(); paintCtl(); placeCtl(); buildBeds(); drawBeds(); words(); aria();
    }
    function narrow(){ return window.innerWidth < 1000; }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ scene.style.height = ''; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0), ph = vw < 600;
      scene.style.height = (S.q ? (ph ? 488 : 600) : clamp(Math.round(vh - Math.min(top, vh * 0.36) - (ph ? 118 : 120)), ph ? 490 : 560, ph ? 600 : 760)) + 'px';
    }
    function see(e){
      if(!narrow()) return;
      requestAnimationFrame(function(){ var vh = window.innerHeight, d = e.getBoundingClientRect().bottom + 10 - vh; if(d > 1) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' }); });
    }
    function placeCtl(){
      var c = G.cell, p = G.pill;
      pills.forEach(function(b, i){ b.style.width = p.w + 'px'; b.style.height = p.h + 'px'; b.style.left = n1(G.cx - p.w / 2) + 'px'; b.style.top = n1(i ? c.y + c.h - 9 - p.h : c.y + 9) + 'px'; });
      midB.style.left = n1(px(0.5)) + 'px'; midB.style.top = n1(Math.min(G.cy + G.pool + (G.big ? 8 : 14), c.y + c.h - 9 - p.h - (G.low ? 30 : G.big ? 37 : 33))) + 'px';
      crB.style.left = n1(G.wide ? G.W / 2 + 6 : G.W / 2 + 6) + 'px'; crB.style.top = n1(G.chipY) + 'px';
      if(cue.active()) cue.place();
    }

    /* ---- the garden */
    function drawBg(){
      var P = PAL[dark() ? 'dark' : 'light'], W = G.W, H = G.H, r = M.rng(11), o = '', i, hor = G.cell.y + G.cell.h * (G.wide ? 0.6 : 1) - 8;
      function lg(i, a, b){ return '<linearGradient id="' + id + '-' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
      gDef.innerHTML = lg('sky', P.sky0, P.sky1) + lg('gr', P.g0, P.g1) + lg('wd', P.wood0, P.wood1) + '<linearGradient id="' + id + '-pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D98A5B"/><stop offset=".45" stop-color="#C66E3F"/><stop offset="1" stop-color="#934721"/></linearGradient>' +
        '<radialGradient id="' + id + '-sh" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1"><stop offset="0" stop-color="#4A2A00" stop-opacity=".42"/><stop offset=".38" stop-color="#4A2A00" stop-opacity=".14"/><stop offset=".72" stop-color="#4A2A00" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></radialGradient>' +
        '<radialGradient id="' + id + '-cy" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".7" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#5A4A20" stop-opacity=".16"/></radialGradient>' +
        '<clipPath id="' + id + '-cl"><rect x="' + n1(G.cell.x) + '" y="' + n1(G.cell.y) + '" width="' + n1(G.cell.w) + '" height="' + n1(G.cell.h) + '" rx="' + (G.big ? 30 : 22) + '"/></clipPath>' + poppyDef(id) + leafDef(id);
      function hill(y, a, w, f, fill){ var d = 'M0 ' + H, i; for(i = 0; i <= 30; i++) d += 'L' + n1(W * i / 30) + ' ' + n1(y + Math.sin(i / 30 * Math.PI * w + f) * a); return '<path d="' + d + 'L' + W + ' ' + H + 'Z" fill="' + fill + '"/>'; }
      o += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + '-sky)"/>';
      if(G.wide) o += '<g fill="' + P.cloud + '" opacity=".8" transform="translate(42 34)"><ellipse rx="26" ry="9"/><circle cx="-8" cy="-7" r="9"/><circle cx="8" cy="-8" r="11"/></g>';
      o += hill(hor - 26, 10, 2.6, 0.4, P.h1) + hill(hor, 8, 3.4, 2, P.h2);
      for(i = 0; i < 30; i++){ var bx = W * (i + r() * 0.8) / 30, bs = 6 + r() * 8; o += '<ellipse cx="' + n1(bx) + '" cy="' + n1(hor + 8) + '" rx="' + n1(bs) + '" ry="' + n1(bs * 1.1) + '" fill="' + P.bush + '" opacity=".8"/>'; }
      o += '<path d="' + (function(){ var d = 'M0 ' + H, y = hor + 20, k; for(k = 0; k <= 30; k++) d += 'L' + n1(W * k / 30) + ' ' + n1(y + Math.sin(k / 30 * 7) * 4); return d + 'L' + W + ' ' + H + 'Z'; })() + '" fill="url(#' + id + '-gr)"/>';
      // grass in the meadow, and a worn path under the boxes
      for(i = 0; i < W / 9; i++){ var gx = r() * W, gy = hor + 30 + r() * (H - hor - 34), gh = 5 + r() * 7; o += '<path d="M' + n1(gx) + ' ' + n1(gy) + 'q-1 ' + n1(-gh * 0.6) + ' -3 ' + n1(-gh) + 'M' + n1(gx) + ' ' + n1(gy) + 'q1 ' + n1(-gh * 0.6) + ' 3 ' + n1(-gh * 0.9) + '" stroke="' + (r() < 0.5 ? P.g1 : P.h2) + '" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".75"/>'; }
      gBg.innerHTML = o;
    }

    /* ---- this plant: its flower is the color that the cell makes */
    var FW = null;
    function drawPlant(){
      var o = '', x, y, R, P = PAL[dark() ? 'dark' : 'light'], c = G.cell;
      if(G.wide){
        x = G.pw / 2 + 2; y = G.low ? 92 : 112; R = Math.min(G.low ? 48 : 66, G.pw * 0.36); var pt = c.y + c.h - 62, pb = c.y + c.h + 4;
        o += '<ellipse cx="' + n1(x) + '" cy="' + n1(pb) + '" rx="54" ry="8" fill="#1E3410" opacity=".3"/>';
        o += '<path d="M' + n1(x + 4) + ' ' + n1(pt + 8) + 'C' + n1(x + 14) + ' ' + n1(pt - 40) + ' ' + n1(x - 12) + ' ' + n1(y + 80) + ' ' + n1(x) + ' ' + n1(y + 10) + '" fill="none" stroke="#3F6E22" stroke-width="6" stroke-linecap="round"/><path d="M' + n1(x + 3) + ' ' + n1(pt + 8) + 'C' + n1(x + 13) + ' ' + n1(pt - 40) + ' ' + n1(x - 13) + ' ' + n1(y + 80) + ' ' + n1(x - 1) + ' ' + n1(y + 10) + '" fill="none" stroke="#95C25E" stroke-width="2" stroke-linecap="round"/>';
        [[-158, 1.25], [-20, 1.3], [-128, 1.1], [-52, 1.1], [-178, 0.9], [2, 0.9]].forEach(function(q){ o += '<use href="#' + id + '-leaf" transform="translate(' + n1(x + 3) + ' ' + n1(pt + 4) + ') rotate(' + q[0] + ') scale(' + q[1] + ')"/>'; });
        o += '<path d="M' + n1(x - 38) + ' ' + n1(pt + 12) + 'L' + n1(x - 28) + ' ' + n1(pb) + 'H' + n1(x + 28) + 'L' + n1(x + 38) + ' ' + n1(pt + 12) + 'Z" fill="url(#' + id + '-pot)" stroke="#70331A" stroke-width="1.6"/><rect x="' + n1(x - 43) + '" y="' + n1(pt) + '" width="86" height="15" rx="4" fill="url(#' + id + '-pot)" stroke="#70331A" stroke-width="1.6"/>';
      } else { R = G.big ? 34 : 27; x = c.x + c.w - R - (G.big ? 24 : 13); y = c.y + R + (G.big ? 20 : 10); }
      gPlant.innerHTML = o;
      FW = { x: x, y: y, R: R, col: colNow(), g: null };
      if(!G.wide) gPlant.innerHTML = '';
    }
    function flowerNode(parent, big){
      var g = sv('g', {}, parent), bud = sv('use', { href: '#' + id + '-bud' }, g), f = sv('use', { href: '#' + id + (big ? '-pop' : '-ps') }, g);
      return { g: g, bud: bud, f: f, big: big };
    }
    function paintFlower(n, p, st, open){
      n.f.setAttribute('fill', p); n.f.setAttribute('stroke', st);
      n.f.setAttribute('transform', 'scale(' + Math.max(0.001, open).toFixed(3) + ')'); n.f.setAttribute('display', open < 0.02 ? 'none' : 'inline'); n.bud.setAttribute('display', open > 0.5 ? 'none' : 'inline');
    }

    /* ---- the petal cell: walls, cytoplasm in the color that fills it, neighbors at the edges */
    var cellFill = null, nameT = null;
    function tint(col){ return COL[col || 'white'][dark() ? 'cd' : 'c']; }
    function drawCell(){
      var c = G.cell, P = PAL[dark() ? 'dark' : 'light'], b = G.big ? 13 : 9, o = '', x = c.x, y = c.y, w = c.w, h = c.h, i, n = G.wide ? 7 : 4, r = M.rng(5);
      if(G.wide) o += '<path d="M' + n1(FW.x + FW.R * 0.72) + ' ' + n1(FW.y - 16) + 'L' + n1(x + 8) + ' ' + n1(y + 22) + 'V' + n1(y + h - 60) + 'L' + n1(FW.x + FW.R * 0.72) + ' ' + n1(FW.y + 10) + 'Z" fill="#fff" opacity=".42"/><circle cx="' + n1(FW.x + FW.R * 0.72) + '" cy="' + n1(FW.y - 3) + '" r="13" fill="#fff" fill-opacity=".3" stroke="#0B1B33" stroke-width="2"/>';
      o += '<g clip-path="url(#' + id + '-cl)"><rect class="ep-tint" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="' + tint(colNow()) + '"/><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="url(#' + id + '-cy)"/>';
      // the wall between this cell and the next ones, with the corners where three cells meet
      var pt = [], k, d;
      function wob(t){ return Math.sin(t * 5.1 + 1) * 2.4 + Math.sin(t * 11) * 1.4; }
      for(k = 0; k <= 24; k++) pt.push([x + b + 16 + (w - 2 * b - 32) * k / 24, y + b + wob(k / 4)]);
      for(k = 0; k <= 8; k++) pt.push([x + w - b + wob(k / 3) * 0.6, y + b + 16 + (h - 2 * b - 32) * k / 8]);
      for(k = 24; k >= 0; k--) pt.push([x + b + 16 + (w - 2 * b - 32) * k / 24, y + h - b + wob(k / 4 + 2)]);
      for(k = 8; k >= 0; k--) pt.push([x + b + wob(k / 3 + 1) * 0.6, y + b + 16 + (h - 2 * b - 32) * k / 8]);
      d = pt.map(function(q, i){ var z = pt[(i + 1) % pt.length]; return (i ? 'Q' + n1(q[0]) + ' ' + n1(q[1]) + ' ' : 'M') + n1((q[0] + z[0]) / 2) + ' ' + n1((q[1] + z[1]) / 2); }).join('') + 'Q' + n1(pt[0][0]) + ' ' + n1(pt[0][1]) + ' ' + n1((pt[0][0] + pt[1][0]) / 2) + ' ' + n1((pt[0][1] + pt[1][1]) / 2) + 'Z';
      o += '<path d="' + d + '" fill="none" stroke="' + P.wall2 + '" stroke-width="' + (G.big ? 11 : 8) + '" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + P.wall + '" stroke-width="' + (G.big ? 7 : 5) + '" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6" stroke-linejoin="round"/>';
      for(i = 1; i < n; i++){ var qx = x + w * (i + (r() - 0.5) * 0.4) / n; o += '<path d="M' + n1(qx) + ' ' + n1(y - 2) + 'V' + n1(y + b - 2) + 'M' + n1(x + w * (i + (r() - 0.5) * 0.4) / n) + ' ' + n1(y + h - b + 2) + 'V' + n1(y + h + 2) + '" stroke="' + P.wall2 + '" stroke-width="' + (G.big ? 6 : 4) + '"/>'; }
      // the cytoplasm: faint strands and grains
      for(i = 0; i < (G.wide ? 60 : 26); i++) o += '<circle cx="' + n1(x + 18 + r() * (w - 36)) + '" cy="' + n1(y + 18 + r() * (h - 36)) + '" r="' + n1(0.8 + r() * 1.6) + '" fill="#7A6A3A" opacity=".18"/>';
      for(i = 0; i < 4; i++){ var sy = y + h * (0.2 + i * 0.2); o += '<path d="M' + n1(x + 16) + ' ' + n1(sy) + 'c' + n1(w * 0.25) + ' ' + n1(-18 + r() * 36) + ' ' + n1(w * 0.6) + ' ' + n1(18 - r() * 36) + ' ' + n1(w - 34) + ' ' + n1(r() * 14 - 7) + '" fill="none" stroke="#fff" stroke-width="' + (G.big ? 9 : 6) + '" opacity=".28" stroke-linecap="round"/>'; }
      o += dna(G.cx, y + 9 + G.pill.h / 2, 0) + dna(G.cx, y + h - 9 - G.pill.h / 2, 1) + '</g>';
      o += '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + (G.big ? 30 : 22) + '" fill="none" stroke="#fff" stroke-width="' + (G.big ? 5 : 4) + '"/><rect x="' + n1(x - 2) + '" y="' + n1(y - 2) + '" width="' + n1(w + 4) + '" height="' + n1(h + 4) + '" rx="' + (G.big ? 32 : 24) + '" fill="none" stroke="#0B1B33" stroke-opacity=".35" stroke-width="1.4"/>';
      o += '<text class="ep-cap" x="' + n1(x + (G.big ? 30 : 18)) + '" y="' + n1(y + (G.big ? 38 : 30)) + '">' + (G.big ? 'Inside a petal cell' : w < 338 ? '' : 'Petal cell') + '</text>';
      gCell.innerHTML = o; cellFill = gCell.querySelector('.ep-tint');
      if(FW.g) FW.g.g.remove();
      var host = G.wide ? gPlant : gCell;
      if(!G.wide) sv('circle', { cx: n1(FW.x), cy: n1(FW.y), r: n1(FW.R + 5), fill: '#fff', 'fill-opacity': '.55' }, host);
      FW.g = flowerNode(host, true); FW.g.g.setAttribute('transform', 'translate(' + n1(FW.x) + ' ' + n1(FW.y) + ') scale(' + n1(FW.R) + ')');
      nameT = sv('text', { 'class': 'ep-name', x: n1(G.big && !G.wide ? FW.x - FW.R - 12 : FW.x), y: n1(G.wide ? 30 : G.big ? FW.y + 5 : FW.y + FW.R + 16), 'text-anchor': G.big && !G.wide ? 'end' : 'middle' }, host);
      setFlower(colNow(), 1);
    }
    // a gene on its piece of chromosome, running behind its button
    function dna(x, y, i){
      var w = G.pill.w / 2 + (G.wide ? 78 : G.big ? 46 : 26), a = G.big ? 11 : 8, d1 = '', d2 = '', rg = '', n = 44, k, c = GC[i];
      for(k = 0; k <= n; k++){ var t = -1 + 2 * k / n, X0 = x + t * w, p = t * w / (G.big ? 13 : 10); d1 += (k ? 'L' : 'M') + n1(X0) + ' ' + n1(y + Math.sin(p) * a); d2 += (k ? 'L' : 'M') + n1(X0) + ' ' + n1(y - Math.sin(p) * a); if(k % 2) rg += 'M' + n1(X0) + ' ' + n1(y + Math.sin(p) * a) + 'V' + n1(y - Math.sin(p) * a); }
      return '<g class="ep-dna" data-g="' + i + '"><path d="' + rg + '" stroke="#8A93A0" stroke-width="2" opacity=".8"/><path d="' + d1 + '" fill="none" stroke="' + c.f + '" stroke-width="4" stroke-linecap="round"/><path d="' + d2 + '" fill="none" stroke="' + c.l + '" stroke-width="4" stroke-linecap="round"/></g>';
    }
    function setFlower(col, open){
      FW.col = col; if(!col) open = 0;
      paintFlower(FW.g, COL[col || 'white'].p, COL[col || 'white'].s, open);
      nameT.textContent = !col ? (G.wide ? 'Hidden plant' : '?') : G.wide ? (S.q ? (S.q.p.type === 'parent' ? 'Your plant: ' : 'Aa Bb: ') : 'This plant: ') + col : col;
      cellFill.setAttribute('fill', tint(col));
    }

    /* ================================================================ the pathway */
    var L = null; // { job, plan, node maps }
    function arrow(x0, y0, x1, y1, bend){
      var mx = (x0 + x1) / 2, my = (y0 + y1) / 2, a = Math.atan2(y1 - my, x1 - (bend ? x1 : mx)), q = bend ? n1(x1) + ' ' + n1(y0 + (y1 - y0) * 0.35) : n1(mx) + ' ' + n1(my);
      a = bend ? Math.atan2(y1 - (y0 + (y1 - y0) * 0.35), 0) : a;
      return '<path d="M' + n1(x0) + ' ' + n1(y0) + 'Q' + q + ' ' + n1(x1) + ' ' + n1(y1) + '" fill="none"/><path d="M' + n1(x1 - 6 * Math.cos(a - 0.6)) + ' ' + n1(y1 - 6 * Math.sin(a - 0.6)) + 'L' + n1(x1) + ' ' + n1(y1) + 'L' + n1(x1 - 6 * Math.cos(a + 0.6)) + ' ' + n1(y1 - 6 * Math.sin(a + 0.6)) + '" fill="none"/>';
    }
    function track(parent, a, b, ra, rb){ // a pale channel with a head
      var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, x0 = a[0] + ux * ra, y0 = a[1] + uy * ra, x1 = b[0] - ux * rb, y1 = b[1] - uy * rb, w = G.big ? 10 : 7, hx = x1 - ux * w * 1.3, hy = y1 - uy * w * 1.3;
      return sv('g', { 'class': 'ep-tr' }, parent, '<path d="M' + n1(x0) + ' ' + n1(y0) + 'L' + n1(hx) + ' ' + n1(hy) + '" stroke-width="' + w + '"/><path class="ep-hd" d="M' + n1(hx - uy * w) + ' ' + n1(hy + ux * w) + 'L' + n1(x1) + ' ' + n1(y1) + 'L' + n1(hx + uy * w) + ' ' + n1(hy - ux * w) + 'Z"/>');
    }
    function buildLane(){
      var c = S.c, p = plan(c), z = p.z, er = G.enz * z, o, k, R = G.pool * (p.small || 1);
      gLane.innerHTML = ''; L = { job: c.job, plan: p, tr: {}, enz: {}, lab: {}, pile: {}, R: R, name: {} };
      var P = p.pools, E = p.enz;
      function tr(key, a, b, ra, rb){ L.tr[key] = (L.tr[key] || []).concat(track(gLane, a, b, ra, rb)); }
      if(c.job === 'next' || c.job === 'block'){ var e1 = c.job === 'next' ? 'A' : '0', e2 = c.job === 'next' ? 'B' : 'A'; tr('1in', P.s, E[e1], R + 4, er + 3); tr('1', E[e1], P.m, er + 3, R + 4); tr('2in', P.m, E[e2], R + 4, er + 3); tr('2', E[e2], P.e, er + 3, R + 4); }
      else { var pa = c.job === 'same' ? P.e : P.y, pb = c.job === 'same' ? P.e : P.p; tr('Ain', P.s, E.A, R + 4, er + 3); tr('A', E.A, pa, er + 3, R + 4); tr('Bin', P.s, E.B, R + 4, er + 3); tr('B', E.B, pb, er + 3, R + 4); }
      // the pools: where a compound collects
      for(k in P){
        sv('circle', { 'class': 'ep-pool', cx: n1(P[k][0]), cy: n1(P[k][1]), r: n1(R) }, gLane);
        var side = c.job === 'own' && k !== 's', lx = side ? P[k][0] + R + 7 : P[k][0] - (k === 's' && !G.big ? 7 : 0), ly = side ? P[k][1] + 5 : P[k][1] + R + (G.big ? 21 : 16);
        if(k !== 'm') L.name[k] = sv('text', { 'class': 'ep-pn', x: n1(lx), y: n1(ly), 'text-anchor': side ? 'start' : 'middle' }, gLane, poolCol(k, c));
        if(k === 's' || k === 'm') L.pile[k] = sv('text', { 'class': 'ep-bu', x: n1(P[k][0]), y: n1(P[k][1] - R - (G.big ? 9 : 6)), 'text-anchor': 'middle' }, gLane, 'builds up');
      }
      // enzymes: the outline of a missing one stays, so its place can be seen
      for(k in E){
        var i = k === 'A' ? 0 : k === 'B' ? 1 : -1, g = sv('g', { transform: 'translate(' + n1(E[k][0]) + ' ' + n1(E[k][1]) + ') scale(' + n1(er) + ')' }, gLane), col = i < 0 ? { f: '#77808C', d: '#3F4752', l: '#C3CAD3' } : GC[i];
        sv('path', { 'class': 'ep-gh', d: ENZ, stroke: col.f }, g);
        L.enz[k] = sv('g', { 'class': 'ep-enz' }, g, enzSvg(col, i < 0 ? '' : k));
        // its label, on the side away from the gene's arrow
        var par = c.job === 'same' || c.job === 'own', ey = par ? (i ? E[k][1] + er + (G.big ? 17 : 14) : E[k][1] - er - (G.big ? 8 : 6)) : i === 1 ? E[k][1] - er - (G.big ? 8 : 3) : E[k][1] + er + (G.big ? 20 : 11);
        if(par && G.big) ey = E[k][1] + (i ? 27 : -16); if(k === '0') ey = E[k][1] - er - 9;
        L.lab[k] = sv('text', { 'class': 'ep-ln', x: n1(E[k][0] + (par ? (G.big ? er + 8 : 9) : G.big ? 0 : i === 0 && c.job === 'next' ? -5 : i === 1 ? 6 : 0)), y: n1(ey), 'text-anchor': par ? 'start' : 'middle' }, gLane);
      }
      if(p.plug){
        var pg = sv('g', { transform: 'translate(' + n1(p.plug[0]) + ' ' + n1(p.plug[1]) + ') scale(' + n1(er * 0.62) + ')' }, gLane);
        sv('path', { 'class': 'ep-gh', d: PLUG, stroke: GC[1].f }, pg);
        L.enz.B = sv('g', { 'class': 'ep-enz' }, pg, '<path d="' + PLUG + '" fill="' + GC[1].f + '" stroke="' + GC[1].d + '" stroke-width=".1"/><path d="M-.4 -.55C-.1 -.8 .1 -.8 .2 -.66" fill="none" stroke="' + GC[1].l + '" stroke-width=".13" stroke-linecap="round"/><text x="0" y=".36" class="ep-el is-p">B</text>');
        L.lab.B = sv('text', { 'class': 'ep-ln', x: n1(p.plug[0]), y: n1(p.plug[1] + er * 0.62 + (G.big ? 18 : 12)), 'text-anchor': 'middle' }, gLane);
      }
      // from each gene to what it makes
      var top = G.cell.y + 9 + G.pill.h + 2, bot = G.cell.y + G.cell.h - 9 - G.pill.h - 2;
      L.mk = [0, 1].map(function(i){
        var t = i ? (p.plug || E.B) : E.A, rr = i && p.plug ? er * 0.62 : er, x0 = clamp(t[0], G.cx - G.pill.w / 2 + 16, G.cx + G.pill.w / 2 - 16), near = Math.abs(x0 - t[0]) < 8, side = t[0] < G.cx ? -1 : 1, yy = i ? bot + G.pill.h / 2 : top - G.pill.h / 2;
        return sv('g', { 'class': 'ep-mk', stroke: GC[i].f }, gLane, near ? arrow(t[0], i ? bot : top, t[0], i ? t[1] + rr + 4 : t[1] - rr - 4) : sideArrow(G.cx + side * (G.pill.w / 2 + 3), yy, t[0], i ? t[1] + rr + (i && p.plug ? (G.big ? 25 : 19) : 4) : t[1] - rr - 4));
      });
      paintLane();
    }
    // leaves the side of the button, then bends to the enzyme
    function sideArrow(x0, y0, x1, y1){ var s = y1 > y0 ? 1 : -1, r = Math.min(16, Math.abs(y1 - y0) * 0.6, Math.abs(x1 - x0) * 0.8), h = x1 > x0 ? 1 : -1; return '<path d="M' + n1(x0) + ' ' + n1(y0) + 'H' + n1(x1 - h * r) + 'Q' + n1(x1) + ' ' + n1(y0) + ' ' + n1(x1) + ' ' + n1(y0 + s * r) + 'V' + n1(y1) + '" fill="none"/><path d="M' + n1(x1 - 5) + ' ' + n1(y1 - s * 6) + 'L' + n1(x1) + ' ' + n1(y1) + 'L' + n1(x1 + 5) + ' ' + n1(y1 - s * 6) + '" fill="none"/>'; }
    function runs(c, a, b){ // which steps run in this plant
      if(c.job === 'next') return { 1: a, 2: a && b, '1in': a, '2in': a && b };
      if(c.job === 'block') return { 1: !b, 2: !b && a, '1in': !b, '2in': !b && a };
      return { A: a, B: b, Ain: a, Bin: b };
    }
    function paintLane(late){
      var c = S.c, a = S.g[0], b = S.g[1], un = a == null || b == null, r = un ? {} : runs(c, !!a, !!b), k;
      for(k in L.tr) L.tr[k].forEach(function(t){ t.classList.toggle('is-on', !!r[k]); });
      [['A', a], ['B', b]].forEach(function(q, i){
        if(!L.enz[q[0]]) return; var plug = q[0] === 'B' && c.job === 'block';
        L.enz[q[0]].classList.toggle('is-on', !!q[1]); L.mk[i].classList.toggle('is-on', !!q[1]);
        L.lab[q[0]].textContent = q[1] == null ? '?' : (q[1] ? '' : 'no ') + (plug ? 'blocker' : 'enzyme ' + q[0]); L.lab[q[0]].classList.toggle('is-no', q[1] === 0);
        gCell.querySelector('.ep-dna[data-g="' + i + '"]').classList.toggle('is-off', q[1] === 0);
      });
      if(L.enz['0']){ L.enz['0'].classList.add('is-on'); L.lab['0'].textContent = !un && b ? 'blocked' : 'always on'; L.lab['0'].classList.toggle('is-no', !un && !!b); }
      if(late){ var pp = colNow() ? piled(S.c, S.g[0], S.g[1]) : null; for(k in L.pile) if(k !== pp) L.pile[k].classList.remove('is-on'); return; }
      paintPile();
    }
    function paintPile(){ var p = colNow() ? piled(S.c, S.g[0], S.g[1]) : null; for(var k in L.pile) L.pile[k].classList.toggle('is-on', k === p); }

    /* ---- the molecules. Twelve at all times; a plant without an enzyme has them waiting in front of the missing step. */
    var TK = [];
    function slotXY(k, i, n){
      var p = L.plan.pools[k], r = L.R - G.mol * 1.15, a = i * 2.39996 + (k === 's' ? 0 : 1), q = n < 2 ? 0 : Math.sqrt((i + 0.35) / 12) * r; return [p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q];
    }
    function tok(k, col){ var g = sv('g', { 'class': 'ep-mol', 'stroke-width': '.2', 'stroke-linejoin': 'round' }, gTok); var t = { g: g, k: k, x: 0, y: 0, a: 1 }; dress(t, k, col); TK.push(t); return t; }
    function dress(t, k){ var c = COL[poolCol(k, S.c)]; t.k = k; t.g.innerHTML = MOL[k]; t.g.setAttribute('fill', c.t); t.g.setAttribute('stroke', c.ts); }
    function put(t){ t.g.setAttribute('transform', 'translate(' + n1(t.x) + ' ' + n1(t.y) + ') scale(' + (G.mol * t.a * (t.k === 'e' ? 0.86 : 1)).toFixed(2) + ')'); }
    function want(){ return colNow() ? targets(S.c, !!S.g[0], !!S.g[1]) : { s: 12 }; }
    function seatTokens(){ // at once, no motion
      gTok.innerHTML = ''; TK = []; var w = want(); for(var k in w) for(var i = 0; i < w[k]; i++){ var t = tok(k), q = slotXY(k, i, w[k]); t.x = q[0]; t.y = q[1]; put(t); }
    }
    /* Moves the molecules to where this plant has them: through the working enzymes, changing as they pass; what can no
       longer be made fades, and fresh white compound enters from the left. -> ms until the last has arrived */
    function flow(d0){
      var w = want(), order = ['s', 'm', 'y', 'p', 'e'], by = {}, end = 0, free = [], plans = [];
      TK = TK.filter(function(t){ return !t.dead; });
      order.forEach(function(k){ by[k] = TK.filter(function(t){ return t.k === k; }); });
      // too many somewhere down the line: those are gone in this plant
      order.forEach(function(k){ if(k === 's') return; by[k].splice(w[k] || 0).forEach(function(t){ t.dead = true; anim('cell', d0, 300, function(u){ t.a = 1 - u; put(t); }, function(){ t.g.remove(); }); }); });
      var keepS = w.s || 0, spare = by.s.splice(keepS), n = 0;
      if(w.m && by.m.length < w.m) spare = spare.concat([]);
      order.slice(1).forEach(function(k){
        for(var i = by[k].length; i < (w[k] || 0); i++){ var t = spare.shift(); if(!t){ t = tok('s'); t.x = G.cell.x - 14; t.y = G.cy + (i % 3 - 1) * 9; put(t); } plans.push({ t: t, k: k, i: i }); }
      });
      for(var j = by.s.length; j < keepS; j++){ var nt = spare.shift() || tok('s'); if(nt.x === 0){ nt.x = G.cell.x - 14; nt.y = G.cy + (j % 3 - 1) * 9; put(nt); } plans.push({ t: nt, k: 's', i: j }); }
      spare.forEach(function(t){ t.dead = true; anim('cell', d0, 300, function(u){ t.a = 1 - u; put(t); }, function(){ t.g.remove(); }); });
      // everyone settles into the new heap
      order.forEach(function(k){ by[k].forEach(function(t, i){ var q = slotXY(k, i, w[k]), x = t.x, y = t.y; if(Math.hypot(q[0] - x, q[1] - y) > 0.5) anim('cell', d0, 420, function(u){ u = ease(u); t.x = x + (q[0] - x) * u; t.y = y + (q[1] - y) * u; put(t); }); }); });
      plans.sort(function(a, b){ return (a.k === 's' ? 1 : 0) - (b.k === 's' ? 1 : 0); }).forEach(function(p){
        var t = p.t, pts = [[t.x, t.y]], at = [], rt = p.k === 's' ? [] : route(S.c, p.k), P = L.plan;
        if(t.x < G.cell.x && rt.length) pts.push(P.pools.s);
        rt.forEach(function(st){ var e = st[0] === 'AB' ? (S.g[0] && S.g[1] ? (p.i % 2 ? 'B' : 'A') : S.g[0] ? 'A' : 'B') : st[0]; pts.push([P.enz[e][0] - G.enz * P.z * 0.5, P.enz[e][1]]); at.push([pts.length - 1, st[1], e]); pts.push(st[1] === p.k ? slotXY(p.k, p.i, w[p.k]) : P.pools[st[1]]); });
        if(!rt.length) pts.push(slotXY('s', p.i, w.s));
        var len = [0], k; for(k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
        var D = len[len.length - 1], dur = 260 + D / (G.cell.w * 0.95) * 1000, dl = d0 + n++ * 70, done = 0;
        anim('cell', dl, dur, function(u){
          var v = (u < 1 ? (u + ease(u)) / 2 : 1) * D, i = 1; while(i < len.length - 1 && v > len[i]) i++;
          var f = clamp((v - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]), 0, 1);
          t.x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f; t.y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f;
          while(done < at.length && (u >= 1 || i > at[done][0])){ dress(t, at[done][1]); chomp(at[done][2]); done++; }
          put(t);
        });
        end = Math.max(end, dl + dur);
      });
      return end || d0 + 320;
    }
    function chomp(k){ var e = L.enz[k]; if(!e || K.reduced() || e._b) return; e._b = 1; var a = e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1,.92)' }, { transform: 'scale(1)' }], { duration: 170 }); a.onfinish = a.oncancel = function(){ e._b = 0; }; }

    /* ================================================================ the boxes: one poppy is one part */
    var SG = [], gSeg = null, gCls = null, gFl = null, gTag = null, gMk = null, gKind = null, of = null, mk = null, clsW = 0;
    function cols(n){ return Math.ceil(n / (G.wide ? 1 : 2)); }
    function bedPlan(w, merged){
      var ord = merged ? X.order(S.c) : [0, 1, 2, 3], col = {}, tot = 0, W = G.W - (G.wide ? 60 : 10), gap = G.wide ? 34 : G.big ? 20 : 11, min = G.big ? 92 : 49, mx = G.wide ? 104 : G.big ? 90 : 58, cw, i;
      ord = ord.filter(function(g){ return w[g]; });
      function width(c){ return ord.reduce(function(s, g){ return s + Math.max(min, cols(w[g]) * c); }, 0) + gap * (X.sum(w) ? ord.length - 1 : 0); }
      for(cw = mx; cw > 14 && width(cw) > W; cw -= 0.5);
      ord.forEach(function(g, j){ var c = X.gcolor(S.c, g); col[g] = { w: Math.max(min, cols(w[g]) * cw), c: c, gap: j && !(merged && X.gcolor(S.c, ord[j - 1]) === c) ? gap : 0 }; tot += col[g].w + col[g].gap; });
      var x = (G.W - tot) / 2, out = {};
      ord.forEach(function(g){ x += col[g].gap; out[g] = { x: x, w: col[g].w, n: w[g], col: col[g].c }; x += col[g].w; });
      out.cw = cw; out.ord = ord; return out;
    }
    function spots(x, w, n, cw){ // where the n poppies of a box stand: [x, stem, r]
      var rows = G.wide || n < 2 ? 1 : 2, H = G.boxT - G.flT, front = rows === 2 ? Math.ceil(n / 2) : n, out = [], i, r = Math.min(G.wide ? 46 : G.big ? 40 : 23, rows === 2 ? cw * 0.52 : G.big ? Math.min(w * 0.46, cw * (G.wide ? 0.47 : 0.6)) : Math.min(w * 0.46, 22), H * (rows === 2 ? 0.27 : 0.36));
      for(i = 0; i < n; i++){ var bk = i >= front, m = bk ? n - front : front, k = bk ? i - front : i, st = w / front, bx = x + w / 2 + (k - (m - 1) / 2) * st; out.push([bx, bk ? H - r - 2 : rows === 2 ? H * 0.42 : H - r - 4 - (i % 2 ? H * 0.16 : 0), r]); }
      return out;
    }
    function buildBeds(){
      gBeds.innerHTML = ''; gSeg = sv('g', {}, gBeds); gCls = sv('g', { 'class': 'ep-clsg' }, gBeds); gFl = sv('g', {}, gBeds); gTag = sv('g', {}, gBeds); gMk = sv('g', { 'class': 'ep-mark' }, gBeds); gKind = sv('g', {}, gBeds);
      of = sv('text', { 'class': 'ep-of', x: n1(S.q ? G.W / 2 : G.W / 2 - 2), y: n1(G.chipY + 22), 'text-anchor': S.q ? 'middle' : 'end' }, gBeds); paintOf();
      SG = [0, 1, 2, 3].map(function(g){
        var b = sv('g', {}, gSeg), q = { g: g, n: 0, x: G.W / 2, w: 0, on: 0, pl: [], cp: COL.white.p, cs: COL.white.s, open: 1, box: b };
        q.soil = sv('rect', { 'class': 'ep-soil', rx: 5 }, b); q.wood = sv('rect', { 'class': 'ep-wood', rx: 7 }, b); q.plate = sv('rect', { 'class': 'ep-plate', rx: 6 }, b);
        q.tag = sv('g', { 'class': 'ep-tag' }, gTag); q.tn = sv('text', { 'class': 'ep-tn', 'text-anchor': 'middle' }, q.tag); q.tg = sv('text', { 'class': 'ep-tg', 'text-anchor': 'middle' }, q.tag, X.GROUPS[g]);
        for(var i = 0; i < 9; i++){ var h = sv('g', {}, gFl), st = sv('path', { fill: 'none', stroke: '#4B7F2A', 'stroke-width': G.big ? 3 : 2.2, 'stroke-linecap': 'round' }, h), lf = sv('use', { href: '#' + id + '-leaf' }, h), f = flowerNode(h); q.pl.push({ h: h, st: st, lf: lf, f: f, x: 0, l: 0, r: 0, a: 0 }); }
        return q;
      });
      gSeg.parentNode.setAttribute('class', 'ep-beds');
      mk = sv('g', {}, gMk, '<path d="M0 0L-6 -8H6Z"/><rect x="' + (G.big ? -44 : -33) + '" y="' + (G.big ? -29 : -23) + '" width="' + (G.big ? 88 : 66) + '" height="' + (G.big ? 22 : 16) + '" rx="8"/><text y="' + (G.big ? -13.5 : -11) + '" text-anchor="middle">this plant</text>'); mk._x = null;
    }
    // in Test yourself the cross is given, so it is text and not a button
    function paintOf(){ var q = S.q; of.innerHTML = 'Offspring of' + (q ? ' <tspan class="ep-ofg">' + X.geno(q.p.A) + '</tspan> × ' + (q.p.type === 'parent' && !q.done ? 'the hidden plant' : '<tspan class="ep-ofg">' + X.geno(q.p.B) + '</tspan>') : ''); }
    function sat(e, k, v){ if((e._a || (e._a = {}))[k] !== v){ e._a[k] = v; e.setAttribute(k, v); } }
    function putSeg(q){
      var y = G.boxT, h = G.boxH, vis = q.on > 0.01 && q.w > 1; sat(q.box, 'display', vis ? 'inline' : 'none'); sat(q.tag, 'display', vis ? 'inline' : 'none'); sat(q.box, 'opacity', q.on.toFixed(2)); sat(q.tag, 'opacity', q.on.toFixed(2));
      if(vis){
        function r(e, x, y, w, h){ sat(e, 'x', n1(x)); sat(e, 'y', n1(y)); sat(e, 'width', n1(Math.max(0, w))); sat(e, 'height', n1(h)); }
        r(q.soil, q.x + 2, y - 5, q.w - 4, 14); r(q.wood, q.x, y, q.w, h); r(q.plate, q.x + 3, y + 5, q.w - 6, h - 10);
        var cx = n1(q.x + q.w / 2); sat(q.tag, 'transform', 'translate(' + cx + ' ' + n1(y) + ')');
        if(G.big){ sat(q.tn, 'y', 28); sat(q.tg, 'y', 28); var tw = q.tnOn ? 1 : 0; sat(q.tn, 'x', -25); sat(q.tg, 'x', tw ? 8 : 0); } else { sat(q.tn, 'y', 22); sat(q.tg, 'y', 38); }
        q.tn.textContent = q.nt || '';
      }
      q.pl.forEach(function(p){
        var v = p.a * q.on; sat(p.h, 'display', v > 0.02 ? 'inline' : 'none'); if(v <= 0.02) return;
        var top = G.boxT - p.l; sat(p.st, 'd', 'M' + n1(p.x) + ' ' + n1(G.boxT + 2) + 'q' + n1(p.r * 0.14) + ' ' + n1(-p.l * 0.5) + ' 0 ' + n1(-p.l));
        sat(p.lf, 'transform', 'translate(' + n1(p.x) + ' ' + n1(G.boxT) + ') rotate(' + (p.i % 2 ? -150 : -30) + ') scale(' + (p.r / 34).toFixed(2) + ')');
        sat(p.f.g, 'transform', 'translate(' + n1(p.x) + ' ' + n1(top) + ') scale(' + (p.r * v).toFixed(2) + ')');
      });
    }
    function paintSeg(q){ q.pl.forEach(function(p){ paintFlower(p.f, q.cp, q.cs, q.open); }); }
    function goal(w, merged){ // the state every group should reach
      var bp = bedPlan(w, merged);
      return SG.map(function(q, g){ var t = bp[g]; if(!t) return { on: 0, x: q.x, w: q.w, pl: [] }; return { on: 1, x: t.x, w: t.w, n: t.n, pl: spots(t.x, t.w, t.n, bp.cw) }; });
    }
    function slide(to, delay, dur){
      SG.forEach(function(q, g){
        var t = to[g], a = { x: q.x, w: q.w, on: q.on }, pa = q.pl.map(function(p){ return { x: p.x, l: p.l, r: p.r, a: p.a }; }), fresh = a.on < 0.02, up = Math.abs(t.x - a.x) > 60;
        if(fresh && t.on){ a.x = t.x; a.w = t.w; }
        anim('bed', delay, dur, function(u){
          var e = ease(u), lift = up && q.on ? Math.sin(u * Math.PI) * 7 : 0; q.x = a.x + (t.x - a.x) * e; q.w = a.w + (t.w - a.w) * e; q.on = a.on + (t.on - a.on) * e;
          q.pl.forEach(function(p, i){ var s = t.pl[i], o = pa[i]; p.i = i; if(s){ var f = fresh || o.a < 0.02; p.x = f ? s[0] : o.x + (s[0] - o.x) * e; p.l = (f ? s[1] : o.l + (s[1] - o.l) * e) + lift; p.r = f ? s[2] : o.r + (s[2] - o.r) * e; p.a = o.a + (1 - o.a) * e; } else p.a = o.a * (1 - e); });
          putSeg(q);
        });
      });
    }
    function repaint(delay, dur){ // every group takes the color its genes give
      SG.forEach(function(q, g){
        var c = COL[X.gcolor(S.c, g)], p0 = q.cp, s0 = q.cs, o0 = q.open, o1 = S.bed === 'buds' ? 0 : 1; if(p0 === c.p && o0 === o1) return;
        if(o0 < 0.02){ p0 = c.p; s0 = c.s; }
        anim('bed', delay, dur, function(u){ q.cp = mix(p0, c.p, u); q.cs = mix(s0, c.s, u); q.open = o0 + (o1 - o0) * ease(u); paintSeg(q); });
      });
    }
    function tags(w, merged){ var cl = X.classes(S.c, w), one = {}; cl.forEach(function(k){ k.groups.forEach(function(g){ one[g] = k.groups.length === 1; }); }); SG.forEach(function(q, g){ q.tnOn = !(merged && one[g]); q.nt = q.tnOn && w[g] ? String(w[g]) : ''; putSeg(q); }); }
    // the box of a whole color: one plank over the groups in it, with the total
    function drawCls(w){
      var bp = bedPlan(w, true), o = '', y = G.boxT, h = G.boxH, cl = X.classes(S.c, w), ex = null;
      cl.forEach(function(k){
        var a = bp[k.groups[0]], b = bp[k.groups[k.groups.length - 1]], x0 = a.x, x1 = b.x + b.w, cx = (x0 + x1) / 2;
        o += '<g><rect class="ep-wood" x="' + n1(x0) + '" y="' + y + '" width="' + n1(x1 - x0) + '" height="' + h + '" rx="7"/><rect class="ep-plate" x="' + n1(x0 + 3) + '" y="' + n1(y + 5) + '" width="' + n1(x1 - x0 - 6) + '" height="' + (h - 10) + '" rx="6"/>' +
          (k.groups.length > 1 ? '<path class="ep-br" d="M' + n1(x0 + 12) + ' ' + n1(y + (G.big ? 37 : 44)) + 'H' + n1(x1 - 12) + '"/>' : '') +
          (G.big ? '<text class="ep-tot" x="' + n1(cx) + '" y="' + n1(y + 66) + '" text-anchor="middle">' + k.n + ' <tspan class="ep-tc">' + k.col + '</tspan></text>' : '<text class="ep-tot" x="' + n1(cx) + '" y="' + n1(y + 64) + '" text-anchor="middle">' + k.n + '</text><text class="ep-tc" x="' + n1(cx) + '" y="' + n1(y + 78) + '" text-anchor="middle">' + k.col + '</text>') + '</g>';
        if(ex != null) [G.big ? 51 : 51, G.big ? 64 : 61].forEach(function(v){ o += '<circle class="ep-colon" cx="' + n1((ex + x0) / 2) + '" cy="' + n1(y + v) + '" r="' + (G.big ? 4 : 2.9) + '"/>'; }); ex = x1;
      });
      gCls.innerHTML = o;
    }
    function opac(g, from, to, delay, dur){ anim('bed', delay, dur, function(u){ g.setAttribute('opacity', (from + (to - from) * u).toFixed(2)); g.setAttribute('display', from + (to - from) * u < 0.02 ? 'none' : 'inline'); }); }
    function wNow(){ return X.parts(S.P[0], S.P[1]); }
    function drawBeds(){ // at once
      var w = wNow(), merged = S.bed === 'sorted';
      var kinds = S.bed === 'kinds'; gKind.setAttribute('display', kinds ? 'inline' : 'none'); [gSeg, gCls, gFl, gTag].forEach(function(g){ g.setAttribute('display', kinds ? 'none' : 'inline'); g.setAttribute('opacity', 1); });
      gSeg.parentNode.classList.toggle('is-kinds', kinds);
      if(kinds){ SG.forEach(function(q){ q.on = 0; putSeg(q); }); drawKinds(); mark(0); return; }
      var to = goal(w, merged); SG.forEach(function(q, g){ var t = to[g], c = COL[X.gcolor(S.c, g)]; q.x = t.x; q.w = t.w; q.on = t.on; q.cp = c.p; q.cs = c.s; q.open = S.bed === 'buds' ? 0 : 1; q.pl.forEach(function(p, i){ var s = t.pl[i]; p.i = i; p.a = s ? 1 : 0; if(s){ p.x = s[0]; p.l = s[1]; p.r = s[2]; } }); paintSeg(q); });
      tags(w, merged); drawCls(w); gCls.setAttribute('opacity', merged ? 1 : 0); gCls.setAttribute('display', merged ? 'inline' : 'none');
      mark(0);
    }
    /* The regrouping: back to the four groups, each takes its color, then those that look alike slide into one box. */
    function regroup(d0){
      flush('bed'); var w = wNow(), t = d0 || 0;
      if(K.reduced()){ drawBeds(); gBeds.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 240 }); return 0; }
      opac(gCls, +gCls.getAttribute('opacity') || 0, 0, t, 160); opac(gMk, 1, 0, t, 120);
      anim('bed', t + 60, 1, function(){ tags(w, false); });
      slide(goal(w, false), t + 170, 450); repaint(t + 560, 420);
      if(S.bed !== 'sorted') return t + 1000;
      // goal() is read when the slide starts, from where the groups then stand
      anim('bed', t + 1180, 1, function(){}, function(){ slide(goal(w, true), 0, 620); opac(gCls, 0, 1, 600, 240); anim('bed', 560, 1, function(u){ if(u >= 1){ drawCls(w); tags(w, true); mark(0); } }); opac(gMk, 0, 1, 700, 200); });
      return t + 1900;
    }
    function drawKinds(){
      var q = S.q, ks = q.p.cols.filter(function(k){ return q.p.counts[k]; }), n = ks.length, w = Math.min(G.wide ? 190 : G.big ? 150 : 88, (G.W - 24) / n - 10), gap = Math.min(40, (G.W - 16 - n * w) / (n + 1)), x = (G.W - n * w - (n - 1) * gap) / 2, o = '', y = G.boxT, h = G.boxH, H = y - G.flT, r = Math.min(w * 0.42, H * 0.42, 46);
      ks.forEach(function(k, i){
        var cx = x + i * (w + gap) + w / 2, c = COL[k];
        o += '<path d="M' + n1(cx) + ' ' + y + 'q5 ' + n1(-H * 0.3) + ' 0 ' + n1(-(H - r)) + '" fill="none" stroke="#4B7F2A" stroke-width="4"/><use href="#' + id + '-leaf" transform="translate(' + n1(cx) + ' ' + y + ') rotate(-30)"/><use href="#' + id + '-leaf" transform="translate(' + n1(cx) + ' ' + y + ') rotate(-150)"/><rect class="ep-soil" x="' + n1(cx - w / 2 + 2) + '" y="' + (y - 5) + '" width="' + n1(w - 4) + '" height="14" rx="5"/><use href="#' + id + '-pop" fill="' + c.p + '" stroke="' + c.s + '" transform="translate(' + n1(cx) + ' ' + n1(y - H + r) + ') scale(' + n1(r) + ')"/>' +
          '<rect class="ep-wood" x="' + n1(cx - w / 2) + '" y="' + y + '" width="' + n1(w) + '" height="' + h + '" rx="7"/><rect class="ep-plate" x="' + n1(cx - w / 2 + 3) + '" y="' + (y + 5) + '" width="' + n1(w - 6) + '" height="' + (h - 10) + '" rx="6"/><text class="ep-tot" x="' + n1(cx) + '" y="' + n1(y + 44) + '" text-anchor="middle">' + q.p.counts[k] + '</text><text class="ep-tc" x="' + n1(cx) + '" y="' + n1(y + 66) + '" text-anchor="middle">' + k + '</text>';
      });
      gKind.innerHTML = o;
    }
    // "this plant" points at the group with the genes set above
    function mark(dur){
      var g = S.g[0] == null || S.g[1] == null ? -1 : X.groupOf(S.g), q = SG[g], on = !S.q && q && q.on > 0.5;
      SG.forEach(function(k, i){ k.tag.classList.toggle('is-me', on && i === g); });
      mk.setAttribute('display', on ? 'inline' : 'none'); if(!on){ mk._x = null; return; }
      var half = G.big ? 46 : 35, x1 = clamp(q.x + q.w / 2, half, G.W - half), top = Math.max.apply(null, q.pl.map(function(p){ return p.a > 0.5 ? p.l + p.r : 0; })), y1 = Math.max(G.boxT - top - 2, G.chipY + G.chipH + (G.big ? 32 : 25)), x0 = mk._x == null ? x1 : mk._x, y0 = mk._x == null ? y1 : mk._y;
      function at(u){ u = ease(u); mk._x = x0 + (x1 - x0) * u; mk._y = y0 + (y1 - y0) * u; mk.setAttribute('transform', 'translate(' + n1(mk._x) + ' ' + n1(mk._y) + ')'); }
      if(dur) anim('cell', 0, dur, at); else at(1);
    }

    /* ================================================================ a change, told in order */
    var wT = [];
    function words(){ // the cause line and the sentence under it
      if(S.q){ return; }
      cz.set(X.chain(S.c, S.g[0], S.g[1]).map(function(x){ return { t: x.t, role: x.role + (x.col ? ' is-c-' + x.col : '') }; })); take.innerHTML = nb(X.takeaway(S.c, wNow())); take.classList.remove('is-wait');
    }
    function reveal(t1, t2){ // pills follow the picture: the gene first, what it leads to when it has happened
      wT.forEach(clearTimeout); wT = []; if(K.reduced()) return;
      var l = cz.el.querySelectorAll('.tk2-cz, .tk2-cz-a'), n = l.length;
      l.forEach(function(x, i){ if(i < 1) return; x.classList.add('is-wait'); wT.push(setTimeout(function(){ x.classList.remove('is-wait'); }, i >= n - 2 ? t2 : t1 * (0.4 + 0.5 * i / n))); });
    }
    function change(kind, i){
      flush('cell'); if(kind !== 'gene') flush('bed');
      var from = FW.col, w0 = take.innerHTML; paintCtl(); var d0 = 0, red = K.reduced();
      if(kind === 'job'){
        // the old pathway fades, the new one is drawn empty and fills from the left
        TK = []; var old = gTok; gTok = sv('g', {}, svg); old.remove();
        buildLane(); if(!red){ gLane.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); midB.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); for(var k in L.pile) L.pile[k].classList.remove('is-on'); }
        d0 = 200;
      } else if(kind === 'cross'){ words(); take.classList.add('is-wait'); wait(function(){ take.classList.remove('is-wait'); }, regroup(0) - 300); aria(); refLater(); return; }
      else paintLane(true);
      if(kind === 'mid'){ TK.forEach(function(t){ if(t.k === 'm') dress(t, 'm'); }); }
      if(red){ seatTokens(); paintPile(); setFlower(colNow(), 1); mark(0); words(); if(kind !== 'gene' && S.bed === 'sorted') regroup(0); [gTok, gLane].forEach(function(g){ g.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 240 }); }); aria(); refLater(); return; }
      if(kind === 'gene') d0 = 220;
      var t1 = flow(d0), t2 = Math.max(d0 + 250, t1 - 260), to = colNow();
      anim('cell', Math.min(t2, t1 - 100), 1, function(){}, paintPile);
      var a = COL[from || to || 'white'], b = COL[to || from || 'white'], c0 = tint(from || to), c1 = tint(to), o0 = from ? 1 : 0, o1 = to ? 1 : 0;
      anim('cell', t2, 380, function(u){ if(u >= 1){ setFlower(to, 1); return; } if(u > 0.5 && FW.col !== to){ setFlower(to, o1); } paintFlower(FW.g, mix(a.p, b.p, u), mix(a.s, b.s, u), o0 + (o1 - o0) * u); cellFill.setAttribute('fill', mix(c0, c1, u)); });
      if(kind === 'gene') anim('cell', t2, 1, function(){}, function(){ mark(320); });
      words(); if(!S.q) reveal(t2, t2 + 120);
      if(kind !== 'gene' && S.bed === 'sorted' && !S.q){ var e = regroup(kind === 'job' ? Math.min(700, t1 * 0.35) : 300); take.classList.add('is-wait'); wait(function(){ take.classList.remove('is-wait'); }, e - 300); }
      aria(); refLater();
    }
    var waitT = 0; function wait(f, ms){ clearTimeout(waitT); waitT = setTimeout(f, K.reduced() ? 0 : Math.max(0, ms)); }

    function aria(){
      var q = S.q, w = wNow(), col = colNow(), t = 'A poppy and a cell of its petal. ' + X.tell(S.c) + ' ';
      t += col ? 'This plant: gene A ' + (S.g[0] ? 'works' : 'is broken') + ', gene B ' + (S.g[1] ? 'works' : 'is broken') + ', ' + col + ' flower. ' : 'The genes of the hidden plant are not set. ';
      if(S.bed === 'kinds') t += 'Offspring: ' + X.list(q.p.counts, q.p.cols) + '.';
      else if(S.bed === 'buds') t += 'Offspring groups, flowers still closed: ' + [0, 1, 2, 3].filter(function(g){ return w[g]; }).map(function(g){ return w[g] + ' ' + spell(g); }).join('; ') + '.';
      else t += 'Offspring: ' + X.classes(S.c, w).map(function(k){ return k.n + ' ' + k.col + ', from ' + k.groups.map(function(g){ return w[g] + ' ' + spell(g); }).join(' and '); }).join('; ') + '.';
      svg.setAttribute('aria-label', t);
    }
    function spell(g){ return (g < 2 ? 'with A' : 'without A') + (g % 2 ? ' and without B' : ' and with B'); }

    /* ---- the cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'gen-epi-gene', text: 'Break a gene', side: 'below', at: function(){ return [G.cx, G.cell.y + G.pill.h - 13]; } });
    var tour = K.tour({ key: 'gen-epi', label: 'Show me how', steps: [
      { id: 'gene', text: 'Tap a gene to break it. See where the pathway stops and what color the flower gets.', target: function(){ return pills[0]; } },
      { id: 'job', text: 'Give gene B another job. The pathway changes, and so do the groups that look alike.', target: function(){ return tabs.el; } },
      { id: 'bed', text: 'One poppy is one part of the ratio. Groups with the same color share a box, and their parts add up.', target: function(){ return gCls; } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'ep-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 200); }
    function refHtml(){
      var facts = '<h3 class="ls-title-l">What is assumed</h3><p>The genes assort independently, and one working allele of a gene is enough. <i>A_</i> means <i>AA</i> or <i>Aa</i>.</p><p>The poppy and its pathway are invented to keep every case in one flower. Nothing is to scale: the genes are really in the nucleus.</p>';
      if(S.q){ ref.innerHTML = '<p>Take one group at a time. Follow the arrows from the left. Where an enzyme is missing or blocked, the pathway stops, and the flower has the color of what is there.</p>' + facts; return; }
      var w = wNow(), c = S.c;
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">This pathway, group by group</h3><p>' + X.tell(c) + '</p>' +
        T.dataTable(['Group', 'Parts', 'What happens'], X.order(c).filter(function(g){ return w[g]; }).map(function(g){ var t = X.why(c, g); return [X.grp(g), String(w[g]), cap(t) + '.']; }), (isTest() ? 'Testcross' : 'F₂') + ': ' + X.classes(c, w).map(function(k){ return k.n + ' ' + k.col; }).join(' : ')) +
        '<h3 class="ls-title-l">Real examples</h3><ul><li><b>9 : 3 : 4</b> Coat color in Labrador retrievers: black, chocolate and yellow.</li><li><b>9 : 7</b> Sweet peas: both genes are needed for a colored flower.</li><li><b>15 : 1</b> Shepherd’s purse: either gene gives a heart-shaped seed pod.</li><li><b>12 : 3 : 1</b> Summer squash: white covers yellow and green.</li></ul>' +
        '<h3 class="ls-title-l">A ratio does not prove a pathway</h3><p>Two pathways can give one ratio. The letters are only names, too: in another book the gene that covers the other may be called <i>A</i>.</p>' + facts;
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'ep-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function icon(col){ return '<svg class="ep-ic" viewBox="-1.08 -1.08 2.16 2.16" aria-hidden="true"><use href="#' + id + '-pop" fill="' + COL[col].p + '" stroke="' + COL[col].s + '"/></svg>'; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      Z.cur = { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, tries: 0, first: null };
      S.q = Z.cur; openQ();
    }
    function openQ(){
      var q = S.q, p = q.p; flush('cell'); flush('bed'); wT.forEach(clearTimeout);
      S.c = copy(p.type === 'job' ? p.start : p.c); S.g = p.type === 'parent' ? [null, null] : [1, 1]; S.P = [p.A, p.B];
      S.bed = p.counts ? 'kinds' : 'buds';
      tabs.value(S.c.job); jobs.hidden = p.type !== 'job';
      layout(true);
      s.done(false, 'quiz');
      var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; below.innerHTML = '';
      var form = el('form', 'ep-form'), msg = el('div', 'ep-msg'), sol = el('ol', 'ep-sol'), act = el('div', 'ep-act'), inputs = [];
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.key){
        var row = el('div', 'ep-in'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'The ratio');
        p.cols.forEach(function(k){ var w = el('label', 'ep-cellin', icon(k) + '<span class="ep-nm">' + k + '</span>'), i = el('input'); i.type = 'text'; i.inputMode = 'decimal'; i.autocomplete = 'off'; i.setAttribute('aria-label', cap(k)); w.appendChild(i); row.appendChild(w); inputs.push(i); });
        form.appendChild(row);
      }
      var chk = el('button', 'tk2-btn tk2-btn-pri ep-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: X.hints(p).map(nb), answer: { label: 'Show the answer', onShow: function(){ showAns(); return ''; } } });
      // on a phone everything that is answered sits right under the picture it is about
      q.place = function(){
        var on = narrow(), host = on ? below : card; s.root.classList.toggle('ep-done', q.done);
        if(form.parentNode === host && sol.parentNode === host) return;
        [form, msg, lad.card, lad.row, sol, act].forEach(function(x){ if(!x._gone) host.appendChild(x); });
      };
      q.place(); q.touched = function(){ msg.innerHTML = ''; };
      function verdict(){ return p.key ? X.gradeRatio(p, inputs.map(function(x){ return numOf(x.value); })) : p.type === 'job' ? X.gradeJob(p, S.c) : X.gradeParent(p, S.g); }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = verdict();
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = nb('<div class="tk2-note">' + v.why.join(' ') + '</div>'); see(msg);
        inputs.forEach(function(x){ x.classList.add('is-no'); x.addEventListener('input', function(){ inputs.forEach(function(y){ y.classList.remove('is-no'); }); msg.innerHTML = ''; }, { once: true }); });
      });
      function showAns(){ if(q.done) return; q.first = false; inputs.forEach(function(x, i){ x.value = p.key[i]; }); finish(true); }
      function finish(shown){
        q.done = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        inputs.forEach(function(x){ x.readOnly = true; x.classList.remove('is-no'); x.classList.add('is-ok'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var k = S.c.job !== p.c.job ? 'job' : S.c.mid !== p.c.mid ? 'mid' : 'gene';
        if(p.type === 'job' && shown && X.key(S.c) !== X.key(p.c)){ S.c = copy(p.c); tabs.value(S.c.job); change(k); }
        if(p.type === 'parent' && shown){ S.g = p.B.slice(); change('gene'); }
        paintCtl(); paintOf(); tabsLock(true);
        // the counts give way to the sixteenths they came from; buds open; then groups that look alike slide together
        var was = S.bed; S.bed = 'sorted'; flush('bed');
        if(K.reduced()) drawBeds();
        else if(was === 'kinds'){ opac(gKind, 1, 0, 500, 260); anim('bed', 780, 1, function(){}, function(){ S.bed = 'buds'; drawBeds(); S.bed = 'sorted'; gKind.setAttribute('display', 'none'); gKind.setAttribute('opacity', 1); regroup(0); }); }
        else regroup(0);
        var cl = X.classes(p.c, p.w), ans = p.key ? X.ratioHtml(cl) : p.type === 'job' ? X.tell(p.c).replace(/\.$/, '') : 'The hidden plant is ' + X.genoHtml(p.B);
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + nb(ans) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + nb(x) + '</li>'; }).join(''); q.place(); see(msg); aria();
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Open this pathway in Explore', 'ep-quiet', function(){ EX = { c: copy(p.c), g: [1, 1], P: p.type === 'test' ? [[1, 1], [0, 0]] : [[1, 1], [1, 1]] }; EX.c.alt = p.c.mid === 'white' ? 'yellow' : p.c.mid; go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'ep-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record('epistasis-lab', [{ id: 'epistasis-lab:' + p.type + '-' + X.key(p.c).replace(':', '-') + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.key ? 'apply' : 'analyze', diff: p.type === 'parent' ? 3 : 2, group: p.type }]);
        T.event('genetics-drill-check', { tool: 'epistasis-lab', type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
      tabsLock(q.done);
    }
    function tabsLock(on){ if(on) jobs.setAttribute('inert', ''); else jobs.removeAttribute('inert'); jobs.classList.toggle('is-lock', !!on); }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} if(narrow()) window.scrollTo({ top: 0, behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz'; if(S.mode === m && !user) return;
      cue.hide(false); tour.stop && tour.stop(); flush('cell'); flush('bed'); wT.forEach(clearTimeout);
      if(quiz && S.mode === 'explore') EX = { c: S.c, g: S.g, P: S.P };
      S.mode = m; if(s.mode() !== m) s.mode(m);
      show(quiz);
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { S.q = null; S.c = EX.c; S.g = EX.g; S.P = EX.P; S.bed = 'sorted'; tabsLock(false); tabs.value(S.c.job); layout(true); refHtml(); cue.show(); }
      if(user) T.event('genetics-tool-mode', { tool: 'epistasis-lab', mode: m });
    }
    function show(quiz){ s.root.classList.toggle('tk2-qs', quiz); s.root.classList.remove('ep-done'); [head.el, why].forEach(function(x){ x.hidden = quiz; }); jobs.hidden = quiz; below.hidden = !quiz; }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' });
    s.add('details', ref); s.add('details', det, { mode: 'quiz' });
    s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'ep-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    refHtml(); layout(true);
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } s.mode('quiz'); S.mode = 'quiz'; show(true); newProblem(+sd[1]); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); if(!K.reduced()) opening(); }
    // the first view fills the pathway once, so it is seen to run from left to right
    function opening(){ gTok.innerHTML = ''; TK = []; setFlower(colNow(), 1); var t = flow(350); paintPile(); return t; }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(cue.active()) cue.place(); });

    // read by the checks, never by the page
    window.__ep = { S: S, G: function(){ return G; }, moving: function(){ return !!TW.length; }, q: function(){ return S.q; }, seg: function(){ return SG.map(function(q){ return { x: q.x, w: q.w, on: q.on, col: q.cp, n: q.pl.filter(function(p){ return p.a > 0.5; }).length }; }); }, flower: function(){ return FW.col; }, mol: function(){ var o = {}; TK.forEach(function(t){ if(!t.dead) o[t.k] = (o[t.k] || 0) + 1; }); return o; }, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); } };
  });
})();
