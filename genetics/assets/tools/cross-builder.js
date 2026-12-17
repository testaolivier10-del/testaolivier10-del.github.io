/* Cross Builder (genetics/tools/cross-builder.html): docs/tools-v2-cross-builder-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: an offspring ratio comes from gametes combining, gene by gene. Two pea plants (tap a gene to change it),
   their eggs and pollen, and seeds that roll through one gate per gene into a jar per phenotype, with a line on each
   jar for the expected count. Explore is free play; Test yourself asks on the same picture.

   The scene and every label are SVG; the moving gametes, seeds and the piles are one canvas between two SVG layers.
   A second canvas over the buttons holds what must never be hidden: a seed made on
   its own, from its egg and pollen grain to its jar, with its genotype.
   A count, a line and a pile always come from the seeds that have LANDED (S.land), never from what is still falling.
   Model: GenMath.crossBuilder. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.GenTools, M = window.GenMath, K = window.LevlKit2, X = M && M.crossBuilder;
  if(!T || !X) return;
  var esc = T.esc, MAXN = 2000, GN = X.GENES;
  function n1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function numOf(raw){ raw = String(raw || '').trim(); if(!raw) return null; var v = window.GenQuestions.parseNumber(raw); if(v == null || !isFinite(v)) return null; return /%\s*$/.test(raw) ? v / 100 : v; }
  // a ratio never breaks inside (a long one may break after a colon)
  function nb(t){ return t.replace(/<\/i> × <i>/g, '</i>\u00a0×\u00a0<i>').replace(/\d+(?: : \d+)+/g, function(m){ var p = m.split(' : '); return p.join(p.length > 4 ? '\u00a0: ' : '\u00a0:\u00a0'); }); }
  function exp1(v){ return v >= 100 || Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1); }

  /* ================================================================ drawings shared by the SVG and the canvas
     Unit shapes: radius 1 round (0, 0). Wrinkled seeds are lumpy with creases, not just darker. */
  var WR = (function(){
    var d = '', n = 40; for(var i = 0; i < n; i++){ var t = i / n * Math.PI * 2, r = 0.95 + 0.075 * Math.sin(5 * t + 0.6) + 0.05 * Math.sin(8 * t + 2); d += (i ? 'L' : 'M') + (Math.cos(t) * r).toFixed(3) + ' ' + (Math.sin(t) * r * 0.94).toFixed(3); }
    return d + 'Z';
  })();
  var CREASE = 'M-.62 -.36C-.34 -.12 -.42 .12 -.66 .3M-.14 -.74C-.02 -.4 -.22 -.14 .02 .1C.2 .3 .06 .52 -.1 .74M.6 -.5C.36 -.28 .44 0 .68 .14M.3 .36C.42 .46 .4 .62 .28 .74';
  var FL = { ban: 'M0 .34C-.5 .5 -1.06 .1 -.96 -.44C-.86 -.96 -.3 -1 0 -.72C.3 -1 .86 -.96 .96 -.44C1.06 .1 .5 .5 0 .34Z',
    w1: 'M0 -.02C-.14 -.36 -.6 -.24 -.56 .2C-.5 .68 -.12 .8 0 .62Z', w2: 'M0 -.02C.14 -.36 .6 -.24 .56 .2C.5 .68 .12 .8 0 .62Z', keel: 'M-.17 .3C-.17 .8 .17 .8 .17 .3C.1 .12 -.1 .12 -.17 .3Z' };
  var PEA = { y: ['#FFF3B0', '#F0C62E', '#B98508', '#8A6204'], g: ['#DDF2A6', '#85B83A', '#4C7B1C', '#365A12'] };
  var FLC = [{ ban: '#B27BDC', w: '#6E35A3', keel: '#F0DFFA', s: '#4B1F78' }, { ban: '#FFFFFF', w: '#F1ECF5', keel: '#F5EFC4', s: '#8C809B' }];
  // cls -> what it looks like. n = 1 follows shape only: every plant is YY, so its seeds are yellow.
  function look(c, n){ return { wr: X.bit(c, 0, n), gr: n > 1 ? X.bit(c, 1, n) : 0, fl: n > 2 ? X.bit(c, 2, n) : null }; }
  function peaSvg(x, y, r, k, id){
    var c = PEA[k.gr ? 'g' : 'y'];
    return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + (r).toFixed(2) + ')">' + (k.wr ? '<path d="' + WR + '"' : '<circle r=".96"') + ' fill="url(#' + id + '-p' + (k.gr ? 'g' : 'y') + ')" stroke="' + c[3] + '" stroke-width=".07"/>' +
      (k.wr ? '<path d="' + CREASE + '" fill="none" stroke="' + c[3] + '" stroke-width=".085" stroke-linecap="round" opacity=".6"/>' : '<ellipse cx="-.34" cy="-.42" rx=".24" ry=".15" transform="rotate(-35 -.34 -.42)" fill="#fff" opacity=".75"/>') + '</g>';
  }
  function flowerSvg(x, y, r, white){
    var c = FLC[white ? 1 : 0];
    return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + r.toFixed(2) + ')" stroke="' + c.s + '" stroke-width=".08" stroke-linejoin="round"><path d="' + FL.ban + '" fill="' + c.ban + '"/><path d="' + FL.w1 + '" fill="' + c.w + '"/><path d="' + FL.w2 + '" fill="' + c.w + '"/><path d="' + FL.keel + '" fill="' + c.keel + '"/></g>';
  }
  var P2 = {};
  function p2(d){ return P2[d] || (P2[d] = new Path2D(d)); }
  function peaCtx(c, x, y, r, k){
    var col = PEA[k.gr ? 'g' : 'y'];
    c.save(); c.translate(x, y); c.scale(r, r);
    var g = c.createRadialGradient(-0.35, -0.4, 0.05, 0, 0, 1.05); g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[2]);
    c.fillStyle = g; c.strokeStyle = col[3]; c.lineWidth = 0.07;
    if(k.wr){ c.fill(p2(WR)); c.stroke(p2(WR)); if(r > 3){ c.lineWidth = 0.085; c.globalAlpha = 0.6; c.lineCap = 'round'; c.stroke(p2(CREASE)); } }
    else { c.beginPath(); c.arc(0, 0, 0.96, 0, 7); c.fill(); if(r > 2.4) c.stroke(); if(r > 3){ c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-0.34, -0.42, 0.24, 0.15, -0.6, 0, 7); c.fill(); } }
    c.restore();
  }
  function flowerCtx(c, x, y, r, white){
    var f = FLC[white ? 1 : 0];
    c.save(); c.translate(x, y); c.scale(r, r); c.strokeStyle = f.s; c.lineWidth = 0.08; c.lineJoin = 'round';
    [['ban', f.ban], ['w1', f.w], ['w2', f.w], ['keel', f.keel]].forEach(function(q){ c.fillStyle = q[1]; c.fill(p2(FL[q[0]])); c.stroke(p2(FL[q[0]])); });
    c.restore();
  }
  // Alleles as small chromosomes, in the color of what the allele shows.
  var AL = [[{ f: '#EBD3AE', t: '#4A3010', s: '#8A5A2B' }, { f: '#8A5A2B', t: '#FFFFFF', s: '#5F3B17' }], [{ f: '#8CC04A', t: '#14260A', s: '#4C7B1C' }, { f: '#F5D03F', t: '#3D2E00', s: '#A67C08' }], [{ f: '#FFFFFF', t: '#4B2A6B', s: '#7B3FB0' }, { f: '#7B3FB0', t: '#FFFFFF', s: '#4B1F78' }]];
  function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  // A gamete: an egg (pale, round nucleus glow) or a pollen grain (gold, with its furrow), one allele per gene in it.
  function gamSvg(x, y, w, h, al, pollen){
    var n = al.length, cw = Math.min(15, (w - 10) / n - 1.5), ch = Math.min(20, h - 9), s = '';
    s += '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(w / 2) + '" ry="' + n1(h / 2) + '" fill="' + (pollen ? '#F6CF6A' : '#FBEBDD') + '" stroke="' + (pollen ? '#A8720C' : '#B98A6A') + '" stroke-width="1.6"/>';
    s += pollen ? '<path d="M' + n1(x - w * 0.36) + ' ' + n1(y - h * 0.33) + 'Q' + n1(x) + ' ' + n1(y - h * 0.5) + ' ' + n1(x + w * 0.36) + ' ' + n1(y - h * 0.33) + '" fill="none" stroke="#A8720C" stroke-width="1.2" opacity=".6"/>' : '<ellipse cx="' + n1(x - w * 0.2) + '" cy="' + n1(y - h * 0.3) + '" rx="' + n1(w * 0.14) + '" ry="' + n1(h * 0.07) + '" fill="#fff" opacity=".9"/>';
    al.forEach(function(a, i){
      var c = AL[i][a], x0 = x + (i - (n - 1) / 2) * (cw + 1.5) - cw / 2;
      s += '<rect x="' + n1(x0) + '" y="' + n1(y - ch / 2) + '" width="' + n1(cw) + '" height="' + n1(ch) + '" rx="' + n1(cw * 0.42) + '" fill="' + c.f + '" stroke="' + c.s + '" stroke-width="1"/><text class="cb-all" x="' + n1(x0 + cw / 2) + '" y="' + n1(y + 4.2) + '" fill="' + c.t + '">' + (a ? GN[i].L : GN[i].l) + '</text>';
    });
    return s;
  }
  function gamCtx(c, x, y, w, h, al, pollen, font){
    var n = al.length, cw = Math.min(15, (w - 10) / n - 1.5), ch = Math.min(20, h - 9);
    c.beginPath(); c.ellipse(x, y, w / 2, h / 2, 0, 0, 7); c.fillStyle = pollen ? '#F6CF6A' : '#FBEBDD'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = pollen ? '#A8720C' : '#B98A6A'; c.stroke();
    al.forEach(function(a, i){
      var q = AL[i][a], x0 = x + (i - (n - 1) / 2) * (cw + 1.5) - cw / 2;
      rr(c, x0, y - ch / 2, cw, ch, cw * 0.42); c.fillStyle = q.f; c.fill(); c.lineWidth = 1; c.strokeStyle = q.s; c.stroke();
      c.fillStyle = q.t; c.font = 'italic 900 12px ' + font; c.textAlign = 'center'; c.fillText(a ? GN[i].L : GN[i].l, x0 + cw / 2, y + 4.2);
    });
  }

  /* ================================================================ the scenery */
  var PAL = {
    light: { sky0: '#BCE0F4', sky1: '#EDF7F8', h1: '#D3E4C6', h2: '#A8CC8A', h3: '#7FB154', bush: '#6BA043', soil0: '#9C6B40', soil1: '#6E4726', grass: '#6DA83A', wood0: '#E4C08A', wood1: '#C99A5C', wood2: '#8A5F31', panel0: '#FBF3E2', panel1: '#F1E2C6', cloud: '#fff', leaf0: '#8FC75A', leaf1: '#4E8A2C', stem: '#4E8A2C', glass: 'rgba(225,241,247,.55)' },
    dark: { sky0: '#16303F', sky1: '#22434C', h1: '#25463F', h2: '#2A5139', h3: '#33602F', bush: '#2F5A2B', soil0: '#5B4029', soil1: '#3A2716', grass: '#4C7C2C', wood0: '#A9844F', wood1: '#85623A', wood2: '#4B331A', panel0: '#3A3F40', panel1: '#2C3132', cloud: '#5E7C88', leaf0: '#6FA544', leaf1: '#3B6E22', stem: '#4E8A2C', glass: 'rgba(160,200,215,.16)' }
  };
  function leaf(x, y, len, ang, id){ return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') rotate(' + n1(ang) + ') scale(' + (len / 30).toFixed(2) + ')"><path d="M0 0C5 -11 20 -13 30 -1C22 9 7 9 0 0Z" fill="url(#' + id + '-lf)" stroke="#3B6E22" stroke-width=".9"/><path d="M2 0C11 -2 20 -2 28 -1" fill="none" stroke="#DDF0BE" stroke-width="1" opacity=".7"/></g>'; }
  function pod(x, y, s, flip){ return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + (flip ? -s : s) + ' ' + s + ')"><path d="M0 0C2 3 2 5 2 7" stroke="#4E8A2C" stroke-width="2" fill="none"/><path d="M2 6C12 8 17 26 12 44C3 38 -5 20 2 6Z" fill="#7DB946" stroke="#3B6E22" stroke-width="1.2"/><path d="M4 12C9 20 11 30 10 38" stroke="#CDE9A4" stroke-width="1.4" fill="none" opacity=".8"/></g>'; }
  /* A climbing pea plant on its stake from the ground up to yT. white: null = flowers are not followed, so none drawn. */
  function plant(x, yT, yB, flip, white, id){
    var h = yB - yT, s = '<path d="M' + n1(x + 5) + ' ' + n1(yB + 4) + 'L' + n1(x + 2) + ' ' + n1(yT - 6) + '" stroke="#B98B4E" stroke-width="5" stroke-linecap="round"/><path d="M' + n1(x + 4) + ' ' + n1(yB) + 'L' + n1(x + 1) + ' ' + n1(yT - 4) + '" stroke="#E3C08A" stroke-width="1.4" opacity=".8"/>', d = '', i, n = Math.max(3, Math.round(h / 46)), dir = flip ? -1 : 1, nodes = [];
    for(i = 0; i <= 24; i++){ var t = i / 24, px = x + Math.sin(t * Math.PI * (n * 0.7)) * 9 * dir, py = yB - t * h; d += (i ? 'L' : 'M') + n1(px) + ' ' + n1(py); }
    s += '<path d="' + d + '" fill="none" stroke="#3B6E22" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="#7DB946" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
    for(i = 0; i < n; i++){ var tt = (i + 0.6) / n, sd = (i % 2 ? -1 : 1) * dir; nodes.push([x + Math.sin(tt * Math.PI * (n * 0.7)) * 9 * dir, yB - tt * h, sd]); }
    nodes.forEach(function(q, k){
      var L = 40 - k * (12 / n), a = q[2] > 0 ? -16 : 196, bx = q[0] + q[2] * 30, by = q[1] - 9;
      s += '<path d="M' + n1(q[0]) + ' ' + n1(q[1]) + 'Q' + n1(q[0] + q[2] * 16) + ' ' + n1(q[1] - 8) + ' ' + n1(bx + q[2] * 22) + ' ' + n1(by - 4) + 'c' + n1(q[2] * 12) + ' -4 ' + n1(q[2] * 16) + ' -18 ' + n1(q[2] * 6) + ' -18c' + n1(q[2] * -8) + ' 0 ' + n1(q[2] * -6) + ' 10 ' + n1(q[2] * 1) + ' 8" fill="none" stroke="#5F9A36" stroke-width="1.8" stroke-linecap="round"/>';
      s += leaf(bx - q[2] * 12, by + 2, L * 0.9, a - 40 * q[2], id) + leaf(bx - q[2] * 10, by + 3, L * 0.9, a + 52 * q[2], id) + leaf(q[0], q[1], L * 0.7, (q[2] > 0 ? 200 : -20), id);
      if(white == null){ if(k === 1 || k === 3) s += pod(q[0] - q[2] * 6, q[1] + 2, 0.82, q[2] > 0); }
      else if(k > 0) s += '<path d="M' + n1(q[0]) + ' ' + n1(q[1]) + 'q' + n1(-q[2] * 10) + ' -12 ' + n1(-q[2] * 20) + ' -15" fill="none" stroke="#4E8A2C" stroke-width="2"/>' + flowerSvg(q[0] - q[2] * 24, q[1] - 17, 15 - k, white);
    });
    if(white != null) s += flowerSvg(x + 4, yT - 4, 11, white);
    return s;
  }

  /* ================================================================ mount */
  T.mount('cross-builder', function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var id = T.nid('cb');
    /* The setup on the picture. n genes; A and B are always three long (a gene keeps its setting while it is not
       followed); null = not set (Test yourself). land: seeds in each jar. */
    var EX = { n: 2, A: [1, 1, 1], B: [1, 1, 1], land: null };
    var S = { n: 2, A: EX.A, B: EX.B, land: [0, 0, 0, 0], N: 0, q: null, mode: 'explore' };
    function gA(){ return S.A.slice(0, S.n); } function gB(){ return S.B.slice(0, S.n); }
    function set(){ return gA().concat(gB()).every(function(x){ return x != null; }); }

    /* ---- the stage */
    var stage = el('div', 'cb-stage');
    var tabs = K.tabs({ label: 'How many genes', big: true, value: 2, items: [1, 2, 3].map(function(v){ return { value: String(v), label: v + (v > 1 ? ' genes' : ' gene') }; }), onChange: function(v){ setN(+v); } });
    tabs.value('2'); tabs.el.classList.add('cb-tabs');
    var head = K.head({ purpose: 'How two parents make a ratio', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'cb-scene', '<svg class="cb-svg cb-back" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="cb-bg"></g><g class="cb-gates"></g><g class="cb-gams"></g></svg><canvas class="cb-cv" aria-hidden="true"></canvas><svg class="cb-svg cb-front" aria-hidden="true" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"></svg>');
    var back = scene.querySelector('.cb-back'), front = scene.querySelector('.cb-front'), cv = scene.querySelector('canvas'), cx2 = cv.getContext('2d');
    var gBg = back.querySelector('.cb-bg'), gGates = back.querySelector('.cb-gates'), gGams = back.querySelector('.cb-gams');
    var layer = K.layer(scene), air = el('canvas', 'cb-cv cb-air'), ax = air.getContext('2d'), airOn = false;
    air.setAttribute('aria-hidden', 'true'); scene.appendChild(air);
    var below = el('div', 'cb-below'); below.hidden = true;
    var cause = el('p', 'tk2-cause cb-cause'); cause.setAttribute('aria-label', 'Why this ratio');
    var live = el('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite');
    [tabs.el, head.el, scene, below, cause, live].forEach(function(x){ stage.appendChild(x); });

    /* ---- the genes: six real buttons on the picture */
    var pills = [];
    ['A', 'B'].forEach(function(w, pi){
      GN.forEach(function(g, i){
        var b = el('button', 'cb-pill'); b.type = 'button'; b.setAttribute('data-p', w); b.setAttribute('data-g', i);
        b.addEventListener('click', function(){ tapGene(w, i); });
        layer.el.appendChild(b); pills.push({ el: b, w: w, pi: pi, i: i });
      });
    });
    function capHtml(i, a){ var c = AL[i][a]; return '<i class="cb-al" style="background:' + c.f + ';color:' + c.t + ';border-color:' + c.s + '">' + (a ? GN[i].L : GN[i].l) + '</i>'; }
    function paintPills(pop){
      pills.forEach(function(p){
        var d = S[p.w][p.i], lock = locked(p.w), on = p.i < S.n, h = (d == null ? '<i class="cb-al is-q">?</i>' : capHtml(p.i, d > 0 ? 1 : 0) + capHtml(p.i, d === 2 ? 1 : 0)) + '<span class="cb-pn">' + GN[p.i].name + '</span>';
        p.el.hidden = !on; if(!on) return;
        if(p.el.innerHTML !== h){ p.el.innerHTML = h; }
        p.el.disabled = lock; p.el.classList.toggle('is-lock', lock);
        p.el.setAttribute('aria-label', 'Parent ' + (p.pi + 1) + ', ' + GN[p.i].name + ': ' + (d == null ? 'not set' : X.pair(d, p.i)) + (lock ? '' : '. Press to change'));
        if(pop && pop.w === p.w && pop.i === p.i && !K.reduced()) p.el.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      });
    }
    // one cue at a time: the first gene pulses once a seed has been made
    function hintGene(){ if(!S.q && !K.used('gen-cross-gene')) pills[0].el.classList.add('is-new'); }
    function locked(w){ var q = S.q; if(!q) return false; if(q.done || q.busy) return true; var t = q.p.type; return t === 'ratio' || t === 'chance' || (t === 'back' && w === 'A'); }
    function tapGene(w, i){
      if(locked(w)) return;
      var d = S[w][i];
      S[w][i] = d == null ? 1 : d === 2 ? 1 : d === 1 ? 0 : 2;
      K.markUsed('gen-cross-gene'); layer.el.querySelectorAll('.cb-pill.is-new').forEach(function(x){ x.classList.remove('is-new'); });
      if(S.q){ if(S.q.p.target) clearSeeds(); S.q.touched && S.q.touched(); } else clearSeeds();
      changed({ w: w, i: i }); tour.did('gene');
      say('Parent ' + (w === 'A' ? 1 : 2) + ' is now ' + X.genoText((w === 'A' ? gA() : gB()).map(function(x){ return x == null ? 1 : x; })).replace(/ /g, ', ') + '.' + (S.q ? '' : ' Expected ratio ' + ratioNow().replace(/ : /g, ' to ') + '.'), S.q && !set());
    }
    function ratioNow(){ return X.ratioText(X.ratio(gA(), gB()).filter(function(x){ return x; })); }

    /* ---- making seeds */
    var bar = el('div', 'cb-bar'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Make seeds');
    bar.innerHTML = '<button type="button" class="cb-mk is-pri" data-k="1">+1 seed</button><button type="button" class="cb-mk" data-k="10" aria-label="Make 10 seeds">+10</button><button type="button" class="cb-mk" data-k="100" aria-label="Make 100 seeds">+100</button><button type="button" class="cb-mk cb-clr" data-k="0" aria-label="Empty the jars" title="Empty the jars">' + K.icon('again') + '</button>';
    layer.el.appendChild(bar);
    bar.addEventListener('click', function(e){
      var b = e.target.closest('.cb-mk'); if(!b || b.getAttribute('aria-disabled') === 'true') return;
      var k = +b.getAttribute('data-k'); cue.hide(true); hintGene();
      if(!k){ clearSeeds(); say('The jars are empty.'); return; }
      make(k); tour.did('make'); see(scene);
    });
    function paintBar(){
      var left = MAXN - S.N - pending();
      bar.querySelectorAll('.cb-mk').forEach(function(b){ var k = +b.getAttribute('data-k'); b.setAttribute('aria-disabled', String(k ? left < k : !S.N && !pending())); });
    }

    /* ================================================================ layout */
    var G = null, dpr = 1, font = 'sans-serif';
    function geo(W, H){
      var n = S.n, nj = 1 << n, g = { W: W, H: H, n: n, nj: nj, wide: W >= 860 };
      g.side = g.wide ? clamp(W * 0.2, 176, 272) : 0; g.cx = W / 2;
      var room = g.wide ? W - 2 * g.side - 28 : W - 10;
      g.slot = Math.min(room / nj, g.wide ? 176 : 172);
      g.plate = g.wide ? 62 : 56; g.legend = 22;
      if(g.wide){ g.pillY = 34; g.pillH = 56; g.pillW = Math.min(64, (g.side - 24) / 3 - 6); g.gamY = 138; g.gamH = 74; g.capY = 124; g.barY = 14; g.meetY = 86; g.levTop = 104; g.lev = clamp((H - 420) / 3 + 44, 46, 62); }
      else { g.pillY = 24; g.pillH = 50; g.pillW = W < 375 ? 40 : 44; g.gamY = 81; g.gamH = 64; g.capY = 159; g.barY = 167; g.meetY = 233; g.levTop = 247; g.lev = n === 3 ? 40 : n === 2 ? 46 : 54; if(W > 600){ g.pillW = 58; g.lev += 6; } g.pillW = Math.min(g.pillW, Math.floor((W / 2 - 40) / 3 - 4)); }
      if(S.q){ g.meetY -= 44; g.levTop -= 44; } // no seed buttons in Test yourself
      g.jarT = g.levTop + n * g.lev + 2; g.jarB = H - g.plate - g.legend;
      g.r = g.wide ? (n === 3 ? 9 : 10.5) : n === 3 ? 7 : 8.5;
      g.jw = g.slot - (g.slot > 90 ? 16 : 6);
      g.jx = []; for(var i = 0; i < nj; i++) g.jx.push(g.cx + (i - (nj - 1) / 2) * g.slot);
      // node[l][k]: the x where branch k of level l starts (level n = the jars)
      g.node = []; for(var l = 0; l <= n; l++){ var m = nj >> l; g.node.push([]); for(var k = 0; k < (1 << l); k++) g.node[l].push(g.cx + ((k + 0.5) * m - nj / 2) * g.slot); }
      g.px = g.wide ? [g.side / 2 + 8, W - g.side / 2 - 8] : [W / 4, W * 3 / 4];
      g.gamW = g.wide ? Math.min(g.side - 8, 236) : W / 2 - 8;
      return g;
    }
    function tokens(pi){
      // where each kind of gamete sits under parent pi; [] when a gene is not set
      var g = pi ? gB() : gA(); if(g.some(function(d){ return d == null; })) return [];
      var list = X.gametes(g), m = list.length, per = m > 4 ? 4 : m, rows = Math.ceil(m / per), big = S.n < 3, tw = Math.min(G.gamW / (m > 2 ? 4 : 2) - 4, S.n === 1 ? 36 : big ? 48 : 56), th = rows > 1 ? (G.gamH - 4) / 2 : Math.min(38, G.gamH);
      return list.map(function(al, i){ var r = Math.floor(i / per), c = i % per; return { al: al, x: G.px[pi] + (c - (per - 1) / 2) * (tw + 4), y: G.gamY + G.gamH / 2 + (r - (rows - 1) / 2) * (th + 4), w: tw, h: th }; });
    }
    var TK = [[], []];
    function tx(x, y, t, cls, a){ return '<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>'; }
    function layout(force){
      if(stage.hidden || !scene.isConnected) return;
      fitHeight();
      var r = scene.getBoundingClientRect(), z = parseFloat(getComputedStyle(scene).getPropertyValue('--ls-zoom')) || 1, W = Math.round(scene.clientWidth), H = Math.round(scene.clientHeight);
      if(W < 240 || H < 240) return;
      if(!force && G && G.W === W && G.H === H && G.n === S.n) return;
      G = geo(W, H); dpr = Math.min(2.5, (window.devicePixelRatio || 1) * z);
      font = getComputedStyle(scene).fontFamily || 'sans-serif';
      [cv, air].forEach(function(v){ v.width = Math.round(W * dpr); v.height = Math.round(H * dpr); v.style.width = W + 'px'; v.style.height = H + 'px'; });
      [back, front].forEach(function(v){ v.setAttribute('viewBox', '0 0 ' + W + ' ' + H); v.setAttribute('width', W); v.setAttribute('height', H); });
      SPR = {}; paths = {}; scene.classList.toggle('is-nar', !G.wide && G.pillW < 38);
      drawBg(); drawFront(); piles(true); changed(null, true); placeCtl(); paintCv();
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000){ scene.style.height = ''; return; }
      var top = scene.getBoundingClientRect().top + (window.scrollY || 0), ph = vw < 600;
      var h = S.q ? (ph ? 486 : 600) : vh - Math.min(top, vh * 0.36) - (ph ? 84 : 64);
      scene.style.height = clamp(Math.round(h), ph ? (S.q ? 486 : 510) : 560, 820) + 'px';
    }
    // below 1000 px the page scrolls: bring the end of e into view when it is cut off, if all of the picture fits
    function narrow(){ return window.innerWidth < 1000; }
    function see(e){
      if(!narrow()) return;
      requestAnimationFrame(function(){
        var vh = window.innerHeight, d = e.getBoundingClientRect().bottom + 8 - vh;
        if(d > 1 && scene.getBoundingClientRect().height < vh) window.scrollBy({ top: d, behavior: K.reduced() ? 'auto' : 'smooth' });
      });
    }
    function placeCtl(){
      pills.forEach(function(p){
        var tot = S.n * (G.pillW + 4) - 4, por = G.wide ? 0 : 42, x = G.px[p.pi] + por / 2 - tot / 2 + p.i * (G.pillW + 4);
        p.el.style.left = n1(x) + 'px'; p.el.style.top = G.pillY + 'px'; p.el.style.width = G.pillW + 'px'; p.el.style.height = G.pillH + 'px';
      });
      bar.style.top = G.barY + 'px'; bar.style.left = G.cx + 'px'; bar.hidden = !!S.q;
      if(cue.active()) cue.place();
    }

    /* ---- the still parts */
    function defs(P){
      function lg(i, a, b){ return '<linearGradient id="' + id + '-' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
      function rg(i, c){ return '<radialGradient id="' + id + '-' + i + '" cx=".34" cy=".3" r=".75"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".5" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></radialGradient>'; }
      return '<defs>' + lg('sky', P.sky0, P.sky1) + lg('soil', P.soil0, P.soil1) + lg('wood', P.wood0, P.wood1) + lg('pan', P.panel0, P.panel1) + lg('lf', P.leaf0, P.leaf1) + rg('py', PEA.y) + rg('pg', PEA.g) + '</defs>';
    }
    function hill(y, a, w, f, fill){ var d = 'M0 ' + G.H, i; for(i = 0; i <= 30; i++) d += 'L' + n1(G.W * i / 30) + ' ' + n1(y + Math.sin(i / 30 * Math.PI * w + f) * a); return '<path d="' + d + 'L' + G.W + ' ' + G.H + 'Z" fill="' + fill + '"/>'; }
    function drawBg(){
      var P = PAL[dark() ? 'dark' : 'light'], W = G.W, H = G.H, o = defs(P), i, r = M.rng(7);
      var hor = G.wide ? H * 0.5 : G.barY + (S.q ? -30 : 10);
      o += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + '-sky)"/>';
      [[0.31, 30, 1], [0.71, 48, 0.8]].forEach(function(c){ if(G.wide) o += '<g fill="' + P.cloud + '" opacity=".75" transform="translate(' + n1(W * c[0]) + ' ' + c[1] + ') scale(' + c[2] + ')"><ellipse cx="0" cy="0" rx="26" ry="10"/><circle cx="-8" cy="-7" r="10"/><circle cx="8" cy="-9" r="12"/></g>'; });
      o += hill(hor, 12, 2.2, 0.4, P.h1) + hill(hor + 24, 9, 3.1, 2, P.h2) + hill(hor + 46, 5, 2.4, 1, P.h3);
      for(i = 0; i < (G.wide ? 26 : 12); i++){ var bx = W * (i + r() * 0.8) / (G.wide ? 26 : 12), bs = 7 + r() * 8; o += '<ellipse cx="' + n1(bx) + '" cy="' + n1(hor + 40) + '" rx="' + n1(bs) + '" ry="' + n1(bs * 1.15) + '" fill="' + P.bush + '" opacity=".8"/>'; }
      if(G.wide){
        // the ground, with each parent's own seed in it
        var gy = H - 92;
        o += '<rect y="' + gy + '" width="' + W + '" height="' + (H - gy) + '" fill="url(#' + id + '-soil)"/>';
        for(i = 0; i < 70; i++) o += '<ellipse cx="' + n1(r() * W) + '" cy="' + n1(gy + 14 + r() * 74) + '" rx="' + n1(1.5 + r() * 4) + '" ry="' + n1(1 + r() * 2.4) + '" fill="' + (r() < 0.5 ? '#C9A27A' : '#4A2F17') + '" opacity=".4"/>';
        var gr = 'M0 ' + (gy + 4); for(i = 0; i <= W; i += 7) gr += 'L' + i + ' ' + n1(gy - 2 - (i % 14 ? 7 : 0) - r() * 3); gr += 'L' + W + ' ' + (gy + 5) + 'Z';
        o += '<path d="' + gr + '" fill="' + P.grass + '"/>';
      }
      // the sorter: a board behind the gates, a bench under the jars
      var x0 = G.jx[0] - G.slot / 2 - 4, x1 = G.jx[G.nj - 1] + G.slot / 2 + 4, pt = G.meetY - 18;
      x0 = Math.max(3, x0); x1 = Math.min(W - 3, x1);
      if(!G.wide || S.n === 1){ x0 = G.wide ? Math.min(x0, G.cx - 190) : 3; x1 = W - x0; }
      o += '<path d="M' + n1(x0) + ' ' + n1(G.jarB) + 'V' + n1(pt + 22) + 'Q' + n1(x0) + ' ' + n1(pt) + ' ' + n1(x0 + 22) + ' ' + n1(pt) + 'H' + n1(x1 - 22) + 'Q' + n1(x1) + ' ' + n1(pt) + ' ' + n1(x1) + ' ' + n1(pt + 22) + 'V' + n1(G.jarB) + 'Z" fill="url(#' + id + '-pan)" stroke="' + P.wood2 + '" stroke-width="3"/>';
      for(i = 1; i < 6; i++) o += '<path d="M' + n1(x0 + (x1 - x0) * i / 6) + ' ' + n1(pt + 3) + 'V' + n1(G.jarB) + '" stroke="' + P.wood2 + '" stroke-width="1" opacity=".13"/>';
      var bx0 = G.wide ? x0 - 16 : 0, bw = G.wide ? x1 - x0 + 32 : W;
      o += '<rect x="' + n1(bx0) + '" y="' + n1(G.jarB - 2) + '" width="' + n1(bw) + '" height="' + n1(H - G.jarB + 12) + '" rx="' + (G.wide ? 8 : 0) + '" fill="url(#' + id + '-wood)" stroke="' + P.wood2 + '" stroke-width="' + (G.wide ? 2 : 0) + '"/><rect x="' + n1(bx0) + '" y="' + n1(G.jarB - 2) + '" width="' + n1(bw) + '" height="6" fill="' + P.wood2 + '" opacity=".35"/>';
      for(i = 0; i < 3; i++) o += '<path d="M' + n1(bx0 + 8) + ' ' + n1(G.jarB + 18 + i * 22) + 'c' + n1(bw * 0.3) + ' -5 ' + n1(bw * 0.6) + ' 6 ' + n1(bw - 16) + ' 0" fill="none" stroke="' + P.wood2 + '" stroke-width="1" opacity=".25"/>';
      for(i = 0; i < G.nj; i++) o += '<rect x="' + n1(G.jx[i] - G.jw / 2) + '" y="' + n1(G.jarT + 5) + '" width="' + n1(G.jw) + '" height="' + n1(G.jarB - G.jarT - 5) + '" rx="' + n1(Math.min(12, G.jw / 4)) + '" fill="' + P.glass + '"/>';
      gBg.innerHTML = o;
    }
    /* Jars (glass in front of the piles), their labels and the expected lines: kept elements, only attributes change. */
    var JR = [], gTags = null;
    function drawFront(){
      var o = '', h = G.jarB - G.jarT, i;
      for(i = 0; i < G.nj; i++){
        var x = G.jx[i] - G.jw / 2, w = G.jw, rd = Math.min(12, w / 4), py = G.jarB + 7, ph = G.plate - 12;
        o += '<g class="cb-jar" data-j="' + i + '"><rect class="cb-ask" x="' + n1(x - 3) + '" y="' + n1(G.jarT - 3) + '" width="' + n1(w + 6) + '" height="' + n1(h + G.plate + 4) + '" rx="12"/>' +
          '<path class="cb-glass" d="M' + n1(x) + ' ' + n1(G.jarT + 5) + 'V' + n1(G.jarB - rd) + 'Q' + n1(x) + ' ' + n1(G.jarB) + ' ' + n1(x + rd) + ' ' + n1(G.jarB) + 'H' + n1(x + w - rd) + 'Q' + n1(x + w) + ' ' + n1(G.jarB) + ' ' + n1(x + w) + ' ' + n1(G.jarB - rd) + 'V' + n1(G.jarT + 5) + '"/>' +
          '<rect class="cb-lip" x="' + n1(x - 2) + '" y="' + n1(G.jarT + 1) + '" width="' + n1(w + 4) + '" height="6" rx="3"/><path class="cb-shine" d="M' + n1(x + w * 0.12 + 2) + ' ' + n1(G.jarT + 16) + 'V' + n1(G.jarB - 16) + '"/>' +
          '<g class="cb-exp" visibility="hidden"><rect class="cb-exp-c" x="' + n1(x - 3) + '" y="-3.5" width="' + n1(w + 6) + '" height="7" rx="3.5"/><rect class="cb-exp-l" x="' + n1(x - 2) + '" y="-2" width="' + n1(w + 4) + '" height="4" rx="2"/></g>' +
          '<rect class="cb-plate" x="' + n1(x) + '" y="' + n1(py) + '" width="' + n1(w) + '" height="' + n1(ph) + '" rx="5"/>' + plate(i, x, w, py, ph) + '</g>';
      }
      var ly = G.H - 7, half = G.wide ? 84 : 78;
      o += '<g class="cb-leg"><g class="cb-leg-a"><circle cx="' + n1(G.cx - half - 34) + '" cy="' + n1(ly - 4.5) + '" r="5" fill="url(#' + id + '-py)" stroke="#8A6204" stroke-width=".8"/>' + tx(G.cx - half - 24, ly, '', 'cb-lt cb-tot') + '</g><g class="cb-leg-b"><rect class="cb-exp-l" x="' + n1(G.cx + 34) + '" y="' + n1(ly - 6.5) + '" width="20" height="4" rx="2"/>' + tx(G.cx + 60, ly, 'expected', 'cb-lt cb-lx') + '</g></g>';
      front.innerHTML = '<g class="cb-jars">' + o + '</g><g class="cb-tags"></g>'; gTags = front.querySelector('.cb-tags');
      JR = [].slice.call(front.querySelectorAll('.cb-jar')).map(function(e){ return { el: e, ex: e.querySelector('.cb-exp'), c: e.querySelector('.cb-n'), e: e.querySelector('.cb-e'), y: null }; });
    }
    function plate(i, x, w, py, ph){
      var k = look(i, S.n), wide = w > 84, m = x + w / 2, o = '';
      if(wide){
        // the kind at the left, the two counts at the right
        var ix = x + (k.fl == null ? 24 : 20);
        o += peaSvg(ix, py + ph / 2 + (k.fl == null ? 0 : 7), k.fl == null ? 14 : 11, k, id) + (k.fl == null ? '' : flowerSvg(ix + 15, py + ph / 2 - 9, 11, k.fl));
        var tx0 = x + w * (w > 120 ? 0.62 : 0.7);
        o += tx(tx0, py + ph / 2 - 2, '', 'cb-n', 'middle') + tx(tx0, py + ph / 2 + 16, '', 'cb-e', 'middle');
      } else {
        o += k.fl == null ? peaSvg(m, py + 10, 8, k, id) : peaSvg(m - 8, py + 11, 7, k, id) + flowerSvg(m + 8, py + 10, 7.5, k.fl);
        o += tx(m, py + 29.5, '', 'cb-n is-s', 'middle') + tx(m, py + 42, '', 'cb-e is-s', 'middle');
      }
      return o;
    }

    /* ---- gates, parents and gametes: redrawn when a gene changes; what changed pops */
    var lastGate = {}, lastTok = ['', ''], lastPort = ['', ''];
    function unset(){ return !set(); }
    function changed(pop, all){
      if(!G) return;
      paintPills(pop);
      var P = PAL[dark() ? 'dark' : 'light'], q = S.q, hideFr = !!q && !q.show, A = gA(), B = gB(), red = K.reduced(), o = '', tg = '', l, k;
      if(all){ lastGate = {}; lastTok = ['', '']; lastPort = ['', '']; }
      // which branches can be reached (from the parents when both are set and the fractions are not hidden)
      var per = A.map(function(a, i){ return a == null || B[i] == null || hideFr ? null : X.gene(a, B[i]); }), can = function(cl, depth){ for(var i = 0; i < depth; i++) if(per[i] && !per[i][(cl >> (depth - 1 - i)) & 1]) return false; return true; };
      var pops = [];
      for(l = 0; l < S.n; l++) for(k = 0; k < (1 << l); k++){
        var nx = G.node[l][k], y0 = G.levTop + l * G.lev, d = G.node[l + 1][1] - G.node[l + 1][0]; d /= 2;
        for(var b = 0; b < 2; b++){
          var ch = k * 2 + b, x1 = G.node[l + 1][ch], sgn = b ? 1 : -1, off = !can(ch, l + 1), yE = y0 + 11, fr = per[l] ? (per[l][b] === 4 ? 'all' : per[l][b] === 0 ? 'none' : X.frac(per[l][b], 4)) : '';
          o += '<g class="cb-br' + (off ? ' is-off' : '') + '"><path d="M' + n1(nx) + ' ' + n1(y0) + 'L' + n1(x1 - sgn * (G.r * 0.6)) + ' ' + n1(yE) + 'v6L' + n1(nx) + ' ' + n1(y0 + 7) + 'Z" fill="url(#' + id + '-wood)" stroke="' + P.wood2 + '" stroke-width="1.2" stroke-linejoin="round"/></g>';
          // the tag a seed passes behind: the trait drawn, its name when there is room, the share
          var slotW = 2 * d - 4, word = X.trait(l, b), nm = slotW >= 84, fs = window.innerWidth <= 640 ? 12 : 13, tw = textW(word, fs), fw = fr ? textW(fr, fs) : 0, iw = nm ? 18 : 16, pd = nm ? 6 : 3.5, w = pd * 2 + iw + (nm ? tw + 4 : 0) + (fw ? fw + 2 : 0), ty = y0 + G.lev - 23, th = 20;
          if(fr === 'none' && w > slotW + 2){ w -= fw; fr = '0'; fw = textW(fr, fs); w += fw; }
          w = Math.min(w, slotW + 3);
          var xx = x1 - w / 2 + pd, kk = { wr: l === 0 ? b : 0, gr: l === 1 ? b : 0 }, key = l + '|' + ch, sig = fr;
          if(!red && !all && lastGate[key] !== undefined && lastGate[key] !== sig) pops.push(key);
          lastGate[key] = sig;
          tg += '<g class="cb-br' + (off ? ' is-off' : '') + '"><g class="cb-tag" data-k="' + key + '"><rect x="' + n1(x1 - w / 2) + '" y="' + n1(ty) + '" width="' + n1(w) + '" height="' + th + '" rx="10"/>' + (l === 2 ? flowerSvg(xx + 8, ty + 10.5, 7.5, b) : peaSvg(xx + 8, ty + 10, 7.5, kk, id));
          xx += iw + 1;
          if(nm){ tg += tx(xx, ty + 14.5, word, 'cb-tw'); xx += tw + 4; }
          if(fr) tg += tx(xx, ty + 14.5, fr, 'cb-fr');
          tg += '</g></g>';
        }
      }
      gGates.innerHTML = o; gTags.innerHTML = tg;
      pops.forEach(function(k){ var e = gTags.querySelector('[data-k="' + k + '"]'); if(e) e.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); });
      // the jars a seed cannot reach step back
      JR.forEach(function(j, i){ j.el.classList.toggle('is-off', !can(i, S.n)); j.el.classList.toggle('is-ask', !!q && q.p.type === 'chance' && q.p.cls === i); });
      drawParents(red || all);
      paintCause(); count(); aria(); refLater();
    }
    var TW = {};
    function textW(t, fs){ var k = t + fs; if(TW[k]) return TW[k]; cx2.font = '800 ' + fs + 'px ' + font; return (TW[k] = cx2.measureText(t).width + 1); }
    function drawParents(still){
      var o = '', anim = [];
      [gA(), gB()].forEach(function(g, pi){
        var q = S.q, hid = q && q.p.type === 'back' && pi === 1 && !q.done, see = q && q.p.type === 'both' ? (pi ? q.p.B : q.p.A) : g, un = hid || see.some(function(d){ return d == null; });
        var c = un ? null : X.clsOf(see), k = un ? null : look(c, S.n), x = G.px[pi], nm = 'Parent ' + (pi + 1);
        var port = (un ? '?' : c) + '|' + S.n, tok = g.join('') + S.n + (un ? 'u' : '');
        o += '<g class="cb-par" data-pi="' + pi + '">';
        if(G.wide){
          var gy = G.H - 92;
          o += '<g class="cb-port">' + plant(x, Math.min(G.gamY + G.gamH + 34, gy - 90), gy + 2, pi === 1, un || k.fl == null ? null : k.fl, id) +
            '<ellipse cx="' + n1(x) + '" cy="' + (G.H - 46) + '" rx="40" ry="32" fill="#2E1C0D" opacity=".45"/><path d="M' + n1(x + 1) + ' ' + (G.H - 66) + 'V' + (gy + 2) + '" stroke="#CFE3A8" stroke-width="4" stroke-linecap="round"/>' + (un ? unk(x, G.H - 44, 22) : peaSvg(x, G.H - 44, 22, k, id)) + '</g>';
          o += tx(x, 24, nm, 'cb-pt', 'middle');
        } else {
          var tot = S.n * (G.pillW + 4) - 4, left = x + 21 - tot / 2 - 42, px = left + 19;
          o += tx(left, 17, nm, 'cb-pt') + '<g class="cb-port">' + (un ? unk(px, 47, 15) : k.fl == null ? peaSvg(px, 47, 16, k, id) : peaSvg(px, 58, 12, k, id) + flowerSvg(px + 2, 35, 12, k.fl)) + '</g>';
        }
        TK[pi] = tokens(pi);
        var m = TK[pi].length;
        o += '<g class="cb-toks">' + TK[pi].map(function(t, i){ return '<g class="cb-tok" data-i="' + i + '">' + gamSvg(t.x, t.y, t.w, t.h, t.al, pi === 1) + '</g>'; }).join('') + '</g>';
        if(m) o += tx(x, G.wide ? TK[pi][0].y - TK[pi][0].h / 2 - 10 : G.capY, (pi ? 'pollen' : 'eggs') + (m > 1 ? ', 1/' + m + ' each' : ', all alike'), 'cb-cap', 'middle');
        o += '</g>';
        if(lastTok[pi] !== tok && lastTok[pi] !== '' && !still) anim.push(['tok', pi]);
        if(lastPort[pi] !== port && lastPort[pi] !== '' && !still) anim.push(['port', pi]);
        lastTok[pi] = tok; lastPort[pi] = port;
      });
      gGams.innerHTML = o;
      anim.forEach(function(a){
        var e = gGams.querySelector('[data-pi="' + a[1] + '"]');
        if(a[0] === 'tok') e.querySelectorAll('.cb-tok').forEach(function(t, i){ t.animate([{ transform: 'translateY(-26px) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 28, easing: 'ease-out', fill: 'backwards' }); });
        else e.querySelector('.cb-port').animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
      });
    }
    function unk(x, y, r){ return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="#C9D3D8" stroke="#6B7A83" stroke-width="1.6"/><text class="cb-unk" x="' + n1(x) + '" y="' + n1(y + r * 0.38) + '" font-size="' + n1(r * 1.1) + '">?</text>'; }

    /* ---- the cause line: each gene's split, multiplied */
    function paintCause(){
      if(S.q) return;
      var A = gA(), B = gB(), h = A.map(function(a, i){
        var g = X.reduce(X.gene(a, B[i])), t = !g[1] ? 'all ' + GN[i].dom : !g[0] ? 'all ' + GN[i].rec : g[0] + ' : ' + g[1];
        return (i ? '<span class="tk2-cz-a" aria-hidden="true">×</span>' : '') + '<span class="tk2-cz is-g' + i + '">' + GN[i].name + ' <b>' + t + '</b></span>';
      }).join('') + '<span class="tk2-cz-a" aria-hidden="true">' + (S.n > 1 ? '=' : '→') + '</span><span class="tk2-cz is-out"><b>' + (X.ratio(A, B).filter(function(x){ return x; }).length > 1 ? ratioNow() : 'all ' + X.phrase(X.ratio(A, B).indexOf(1), S.n)) + '</b></span>';
      if(cause.innerHTML !== h) cause.innerHTML = h;
    }

    /* ================================================================ seeds: made, flying, landed */
    var fly = [], queue = [], raf = 0, last = 0, gap = 0, paths = {}, SPR = {}, scale = null, pile = null, old = null, gone = null, pend = 0, rnd = M.rng((Date.now() % 1e9) | 1), onEmpty = null, flash = [], cT = 0, due = false;
    function pending(){ return pend + fly.length; }
    var SP = { 1: { g: 0.62, f: 0.4, p: 1.35, gap: 0.3 }, 10: { g: 0.4, f: 0.12, p: 0.95, gap: 0.14 }, 100: { g: 0.3, f: 0.04, p: 0.75, gap: 0.024 }, 320: { g: 0.28, f: 0.03, p: 0.7, gap: 0.009 } };
    function make(k){
      k = Math.min(k, MAXN - S.N - pending()); if(k <= 0 || !set()) return;
      if(K.reduced()){
        for(var i = 0; i < k; i++) S.land[draw().cls]++;
        S.N += k; piles(true); count(); paintCv(); cv.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 240 }); settled(); return;
      }
      queue.push({ k: k, sp: SP[k > 150 ? 320 : k > 30 ? 100 : k > 1 ? 10 : 1], one: k === 1 }); pend += k; gap = 0; paintBar(); run();
    }
    function draw(){ var a = X.gametes(gA()), b = X.gametes(gB()), i = Math.floor(rnd() * a.length), j = Math.floor(rnd() * b.length), o = X.offspring(a[i], b[j]); return { e: i, p: j, cls: o.cls, geno: o.geno }; }
    function clearSeeds(){
      var had = S.N || pending();
      fly = []; queue = []; pend = 0; onEmpty = null;
      if(had && pile && !K.reduced()){ gone = { c: pile, t: 0 }; run(); }
      S.land = S.land.map(function(){ return 0; }); if(S.land.length !== 1 << S.n) S.land = new Array(1 << S.n).fill(0);
      S.N = 0; scale = null; pile = null; old = null; piles(true); count(); paintBar(); paintCv();
    }
    /* The pile: one drawn pea is one seed. Peas shrink in steps when a jar would overflow, so every jar keeps the same
       scale and the line (the expected count) is at the height that many peas would reach. */
    function expAt(i){ var q = S.q; if(q && q.p.target) return S.N ? S.N * q.p.target[i] / X.sum(q.p.target) : refN() * q.p.target[i] / X.sum(q.p.target); if(q && !q.show || !set()) return null; return S.N * X.classes(gA(), gB())[i] / Math.pow(4, S.n); }
    function refN(){ return S.n === 3 ? 64 : 16; }
    function scaleFor(){
      var top = 1, w = G.jw - 6, h = (G.jarB - G.jarT) * 0.86 - 8; S.land.forEach(function(c, i){ top = Math.max(top, c, expAt(i) || 0); });
      var d = Math.min(w / 2 - 0.5, G.wide ? 30 : 22), k = 0;
      while(k++ < 60){ var cols = Math.max(1, Math.floor(w / d)); if(Math.ceil(top / cols) * d * 0.9 <= h) break; d *= 0.86; }
      return { d: d, cols: Math.max(1, Math.floor(w / d)), w: w };
    }
    function spot(i, k){
      var c = scale.cols, row = Math.floor(k / c), col = row % 2 ? c - 1 - k % c : k % c, pad = (scale.w - c * scale.d) / 2, sh = c > 1 ? Math.min(pad, scale.d * 0.25) * (row % 2 ? 1 : -1) : 0;
      return [G.jx[i] - scale.w / 2 + pad + (col + 0.5) * scale.d + sh, G.jarB - 4 - scale.d * 0.5 - row * scale.d * 0.9];
    }
    function sprite(c, r, fl){
      var k = c + '|' + r.toFixed(2) + '|' + fl; if(SPR[k]) return SPR[k];
      var v = document.createElement('canvas'), sz = Math.ceil((r * 2 + 4 + (fl ? r * 1.6 : 0)) * dpr), q = v.getContext('2d'), L = look(c, S.n);
      v.width = v.height = sz; q.scale(dpr, dpr); var m = sz / dpr / 2;
      peaCtx(q, m - (fl ? r * 0.4 : 0), m + (fl ? r * 0.4 : 0), r, L); if(fl && L.fl != null) flowerCtx(q, m + r * 0.75, m - r * 0.75, r * 0.85, L.fl);
      return (SPR[k] = v);
    }
    // a flying gamete is the same picture as the one it left, drawn once
    function gamSprite(k, pi){
      var key = 'g' + pi + k.al.join('') + '|' + k.w.toFixed(1) + 'x' + k.h.toFixed(1); if(SPR[key]) return SPR[key];
      var v = document.createElement('canvas'), q = v.getContext('2d'); v.w = k.w + 4; v.h = k.h + 4; v.width = Math.ceil(v.w * dpr); v.height = Math.ceil(v.h * dpr); q.scale(dpr, dpr);
      gamCtx(q, v.w / 2, v.h / 2, k.w, k.h, k.al, pi === 1, font); return (SPR[key] = v);
    }
    function blit(ctx, v, x, y){ ctx.drawImage(v, x - v.width / dpr / 2, y - v.height / dpr / 2, v.width / dpr, v.height / dpr); }
    // the piles' own canvas covers the jars and no more, so a frame copies little
    function jarBox(){ var x = Math.max(0, Math.floor(G.jx[0] - G.slot / 2)), y = Math.floor(G.jarT); return { x: x, y: y, w: Math.ceil(G.nj * G.slot) + 2, h: Math.ceil(G.jarB - y) + 2 }; }
    function jarCv(){ var b = jarBox(), v = document.createElement('canvas'); v.b = b; v.width = Math.ceil(b.w * dpr); v.height = Math.ceil(b.h * dpr); return v; }
    function jarPen(v){ var p = v.getContext('2d'); p.setTransform(dpr, 0, 0, dpr, -v.b.x * dpr, -v.b.y * dpr); return p; }
    function lay(c, v, dy){ c.drawImage(v, Math.round(v.b.x * dpr), Math.round((v.b.y + (dy || 0)) * dpr)); }
    function piles(force){
      if(!G) return;
      var sc = scaleFor(), keep = scale && Math.abs(sc.d - scale.d) < 1e-6 && pile;
      if(keep && !force) return;
      if(scale && !keep && !force && pile && S.N > 1 && !K.reduced()) old = { c: pile, t: 0 };
      scale = sc;
      pile = jarCv(); var p = jarPen(pile);
      S.land.forEach(function(c, i){ var v = sprite(i, scale.d / 2, false); for(var k = 0; k < c; k++){ var q = spot(i, k); blit(p, v, q[0], q[1]); } });
    }
    function addPea(i){
      var k = S.land[i]; S.land[i]++; S.N++;
      var sc = scaleFor();
      if(Math.abs(sc.d - scale.d) > 1e-6){ piles(); return; }
      var p = jarPen(pile), q = spot(i, k); blit(p, sprite(i, scale.d / 2, false), q[0], q[1]);
    }
    /* A seed's way: from where it formed, down each gene's shelf to its side, off the end, to its jar. */
    function pathOf(c){
      if(paths[c]) return paths[c];
      var pts = [[G.cx, G.meetY]], r = G.r, t = [0], y;
      for(var l = 0; l < S.n; l++){
        var k = c >> (S.n - l), ch = c >> (S.n - 1 - l), x0 = G.node[l][k], x1 = G.node[l + 1][ch], s = x1 > x0 ? 1 : -1; y = G.levTop + l * G.lev;
        pts.push([x0, y - r]); t.push(t[t.length - 1] + (l ? 0.5 : 0.3)); pts.push([x1 - s * 2, y + 11 - r]); t.push(t[t.length - 1] + 0.8);
      }
      pts.push([G.jx[c], G.jarB - 8]); t.push(t[t.length - 1] + 0.9);
      var T0 = t[t.length - 1];
      return (paths[c] = { p: pts, t: t.map(function(v){ return v / T0; }) });
    }
    function posAt(f, u){
      var P = pathOf(f.cls), i = 1; while(i < P.t.length - 1 && u > P.t[i]) i++;
      var v = clamp((u - P.t[i - 1]) / (P.t[i] - P.t[i - 1]), 0, 1), a = P.p[i - 1], b = P.p[i], end = i === P.t.length - 1, by = b[1];
      if(end){ var q = spot(f.cls, S.land[f.cls]); b = [q[0], q[1]]; by = q[1]; }
      // rolling is steady; a drop speeds up
      var drop = i % 2 === 1; return [a[0] + (b[0] - a[0]) * v, a[1] + (by - a[1]) * (drop ? v * v : v), drop ? 0 : v];
    }
    function run(){ if(!raf){ last = 0; raf = requestAnimationFrame(tick); } }
    function stop(){ if(raf) cancelAnimationFrame(raf); raf = 0; }
    function tick(now){
      raf = 0; if(!G) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      var landed = false, f, i;
      if(gone){ gone.t += dt / 0.26; if(gone.t >= 1) gone = null; }
      if(old){ old.t += dt / 0.22; if(old.t >= 1) old = null; }
      flash = flash.filter(function(x){ x.t += dt / 0.35; return x.t < 1; });
      gap -= dt;
      while(queue.length && gap <= 0){
        var b = queue[0], o = draw(); o.t = 0; o.sp = b.sp; o.one = b.one; fly.push(o); pend--; gap += b.sp.gap;
        if(b.sp !== SP[320] && flash.length < 8) flash.push({ pi: 0, i: o.e, t: 0 }, { pi: 1, i: o.p, t: 0 });
        if(--b.k <= 0) queue.shift();
      }
      if(!queue.length) gap = Math.max(gap, 0);
      for(i = fly.length - 1; i >= 0; i--){ f = fly[i]; f.t += dt; if(f.t >= f.sp.g + f.sp.f + f.sp.p){ fly.splice(i, 1); addPea(f.cls); landed = true; } }
      if(landed) due = true;
      cT += dt; if(due && (cT > 0.05 || !(fly.length || queue.length))){ due = false; cT = 0; count(); }
      paintCv();
      var mv = lines(dt);
      if(fly.length || queue.length || gone || old || flash.length || mv) raf = requestAnimationFrame(tick);
      if(landed && !fly.length && !queue.length) settled();
    }
    function settled(){
      paintBar(); aria(); refLater();
      if(!S.q) say(S.N + (S.N === 1 ? ' seed. ' : ' seeds. ') + S.land.map(function(c, i){ var e = expAt(i); return e || c ? X.className(i, S.n) + ' ' + c + ', expected ' + exp1(e || 0) : ''; }).filter(Boolean).join('; ') + '.');
      var f = onEmpty; onEmpty = null; if(f) f();
    }
    function paintCv(){
      if(!G) return;
      var c = cx2; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      if(airOn){ ax.setTransform(1, 0, 0, 1, 0, 0); ax.clearRect(0, 0, air.width, air.height); airOn = false; } ax.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(gone){ c.globalAlpha = 1 - gone.t; lay(c, gone.c, gone.t * gone.t * 60); c.globalAlpha = 1; }
      if(old){ c.globalAlpha = 1 - old.t; lay(c, old.c); c.globalAlpha = old.t; }
      if(pile) lay(c, pile); c.globalAlpha = 1;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      flash.forEach(function(x){ var t = TK[x.pi][x.i]; if(!t) return; c.globalAlpha = 1 - x.t; c.lineWidth = 3; c.strokeStyle = dark() ? '#fff' : '#0B1B33'; c.beginPath(); c.ellipse(t.x, t.y, t.w / 2 + 2 + x.t * 3, t.h / 2 + 2 + x.t * 3, 0, 0, 7); c.stroke(); c.globalAlpha = 1; });
      fly.forEach(function(f){
        var sp = f.sp, t = f.t, c = f.one ? (airOn = true, ax) : cx2;
        if(t < sp.g){
          [TK[0][f.e], TK[1][f.p]].forEach(function(k, pi){
            if(!k) return; var u = ease(t / sp.g), x1 = G.cx + (pi ? 1 : -1) * (f.one ? 17 * (1 - u * 0.35) : 4), x = k.x + (x1 - k.x) * u, y = k.y + (G.meetY - k.y) * u - Math.sin(u * Math.PI) * (G.wide ? 34 : 6), z = f.one ? 1 - 0.2 * u : 1 - 0.62 * u;
            var v = gamSprite(k, pi); c.drawImage(v, x - v.w * z / 2, y - v.h * z / 2, v.w * z, v.h * z);
          });
        } else if(t < sp.g + sp.f){
          var v = (t - sp.g) / sp.f, R = G.r * (0.4 + 0.6 * v) * (f.one ? 1 + 0.5 * Math.sin(v * Math.PI) : 1);
          if(f.one){ c.globalAlpha = 1 - v; c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(G.cx, G.meetY, G.r + v * 24, 0, 7); c.stroke(); c.globalAlpha = 1; }
          if(f.one) peaCtx(c, G.cx, G.meetY, R, look(f.cls, S.n)); else blit(c, sprite(f.cls, G.r, false), G.cx, G.meetY); if(f.one) tagOf(c, f, G.cx, G.meetY, v);
        } else {
          var p = posAt(f, (t - sp.g - sp.f) / sp.p); blit(c, sprite(f.cls, G.r, S.n > 2), p[0], p[1]);
          if(f.one) tagOf(c, f, p[0], p[1], Math.min(1, (sp.g + sp.f + sp.p - t) / 0.2));
        }
      });
    }
    // the genotype rides with a seed made on its own
    function tagOf(c, f, x, y, a){
      var t = X.genoText(f.geno); c.font = 'italic 900 13px ' + font; var w = c.measureText(t).width + 14, x0 = clamp(x + G.r + 5, 2, G.W - w - 2); if(x0 < x + G.r) x0 = x - G.r - 5 - w;
      c.globalAlpha = clamp(a, 0, 1); rr(c, x0, y - 11, w, 22, 11); c.fillStyle = '#0B1B33'; c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(t, x0 + w / 2, y + 4.5); c.globalAlpha = 1;
    }
    function put(e, t){ if(e.textContent !== t) e.textContent = t; }
    function count(){
      if(!G) return;
      var q = S.q, ot = q && q.p.target ? q.p.target : null;
      JR.forEach(function(j, i){
        var e = expAt(i), off = j.el.classList.contains('is-off');
        put(j.c, ot && !S.N ? String(ot[i]) : S.N ? String(S.land[i]) : '');
        put(j.e, ot && !S.N ? 'target' : S.N && e != null ? exp1(e) : '');
        j.want = e == null || (!S.N && !ot) || (off && !e && !S.land[i]) ? null : G.jarB - 4 - e / scale.cols * scale.d * 0.9;
        j.el.classList.toggle('is-tg', !!(ot && !S.N));
      });
      front.querySelector('.cb-leg').style.opacity = S.N || ot ? 1 : 0;
      put(front.querySelector('.cb-lx'), ot && !q.done ? 'target' : 'expected'); front.querySelector('.cb-leg-b').style.opacity = JR.some(function(j){ return j.want != null; }) ? 1 : 0; front.querySelector('.cb-leg-a').style.opacity = S.N ? 1 : 0; front.querySelector('.cb-tot').textContent = S.N + (S.N >= MAXN ? ' seeds, full' : S.N === 1 ? ' seed counted' : ' seeds counted');
      paintBar(); if(K.reduced() || !raf) lines(9);
    }
    // the expected lines glide to their height; true while one still moves
    function lines(dt){
      var mv = false;
      JR.forEach(function(j){
        if(j.want == null){ if(j.y != null){ j.y = null; j.ex.setAttribute('visibility', 'hidden'); } return; }
        if(j.y == null){ j.y = dt > 1 ? j.want : G.jarB - 4; j.ex.setAttribute('visibility', 'visible'); }
        j.y += (j.want - j.y) * Math.min(1, dt * 14); if(Math.abs(j.want - j.y) < 0.3) j.y = j.want; else mv = true;
        j.ex.setAttribute('transform', 'translate(0 ' + j.y.toFixed(2) + ')');
      });
      return mv;
    }
    function aria(){
      var q = S.q, t = 'Two pea plants. Parent 1 ' + (gA().some(function(d){ return d == null; }) ? 'is not set' : X.genoText(gA())) + ', parent 2 ' + (gB().some(function(d){ return d == null; }) ? 'is not set' : X.genoText(gB())) + '. ';
      if(q && q.p.type === 'both') t += 'Parent 1 looks ' + X.looks(q.p.A) + '; parent 2 looks ' + X.looks(q.p.B) + '. ';
      t += S.N ? S.N + ' seeds in the jars: ' + S.land.map(function(c, i){ return c + ' ' + X.className(i, S.n); }).join('; ') + '.' : 'The jars are empty.';
      back.setAttribute('aria-label', t);
    }
    var sayT = 0; function say(t, skip){ if(skip) return; clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 160); }

    /* ---- one, two or three genes */
    function setN(n, still){
      if(n === S.n && !still) return;
      fly = []; queue = []; pend = 0; old = null; gone = null; onEmpty = null;
      S.n = n; S.land = new Array(1 << n).fill(0); S.N = 0; scale = null; pile = null;
      if(tabs.value() !== String(n)) tabs.value(String(n));
      layout(true);
      if(!still && !K.reduced()) [gBg, gGates, gGams, front].forEach(function(e){ e.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); });
      if(!still) say(n + (n > 1 ? ' genes. ' : ' gene. ') + 'Expected ratio ' + ratioNow().replace(/ : /g, ' to ') + '.');
    }

    /* ---- the cue, the tour, "?" */
    var cue = K.cue(layer, { key: 'gen-cross-seed', text: 'Make a seed', side: 'below', at: function(){ var b = bar.querySelector('.is-pri'); return [bar.offsetLeft - bar.offsetWidth / 2 + b.offsetLeft + b.offsetWidth / 2, G.barY + 20]; } });
    var tour = K.tour({ key: 'gen-cross', label: 'Show me how', steps: [
      { id: 'gene', text: 'Tap a gene to change that parent. Its eggs or pollen change with it.', target: function(){ return pills[0].el; } },
      { id: 'make', text: 'Make seeds. One egg meets one pollen grain, and each gene sends the seed left or right.', target: function(){ return bar; } },
      { id: 'jar', text: 'As seeds land, a blue line on each jar shows the count to expect. The more seeds, the better the match.', target: function(){ return front.querySelector('.cb-plate'); } }], onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }
    var ref = el('div', 'cb-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 150); }
    function sq(a, b, i){
      var g = GN[i], ga = a === 2 ? [1, 1] : a ? [1, 0] : [0, 0], gb = b === 2 ? [1, 1] : b ? [1, 0] : [0, 0], L = function(v){ return '<i>' + (v ? g.L : g.l) + '</i>'; };
      return '<table class="cb-sq"><caption>' + g.name.charAt(0).toUpperCase() + g.name.slice(1) + ': ' + X.geneWords(a, b, i) + '</caption><tr><td></td><th scope="col">' + L(gb[0]) + '</th><th scope="col">' + L(gb[1]) + '</th></tr>' + ga.map(function(u){ return '<tr><th scope="row">' + L(u) + '</th>' + gb.map(function(v){ return '<td class="' + (u || v ? 'is-d' : 'is-r') + '"><i>' + X.pair(u + v, i) + '</i></td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    }
    function refHtml(){
      if(S.q){ ref.innerHTML = '<p>Each gate shows one gene. Follow a path from top to bottom to read a kind of seed, and multiply the chances along it.</p><p>Assume the genes assort independently and one allele of each is completely dominant.</p>'; return; }
      var A = gA(), B = gB(), e = X.classes(A, B), T4 = Math.pow(4, S.n);
      ref.innerHTML = '<p><button type="button" class="tk2-link" data-how>Show me how</button></p><h3 class="ls-title-l">Where each gate’s share comes from</h3><p>Eggs down the side, pollen along the top. Every box is equally likely.</p><div class="cb-sqs">' + A.map(function(a, i){ return sq(a, B[i], i); }).join('') + '</div>' +
        (S.n > 1 ? '<p>Multiply the shares along a path: ' + X.className(0, S.n) + ' is ' + A.map(function(a, i){ return X.frac(X.gene(a, B[i])[0], 4); }).join(' × ') + ' = ' + X.frac(e[0], T4) + '.</p>' : '') +
        '<h3 class="ls-title-l">This cross</h3>' + T.dataTable(['Offspring', 'Chance', 'Counted', 'Expected'], e.map(function(x, i){ return [esc(X.className(i, S.n)), X.frac(x, T4), String(S.land[i]), exp1(S.N * x / T4)]; }), X.genoText(A) + ' × ' + X.genoText(B) + (S.N ? ', ' + S.N + ' seeds' : '')) +
        '<h3 class="ls-title-l">What is assumed</h3><p>The genes assort independently, and one allele of each is completely dominant. Egg and pollen meet at random.</p><p>Round or wrinkled and yellow or green show in the seed itself. Flower color shows only when the seed is planted, so the flower drawn beside a seed is the one it will have.</p><p>The seeds are drawn peeled. In real peas a plant with purple flowers makes gray-brown seed coats, which hide the color inside. With one gene followed, every plant here is <i>YY</i>, so all the seeds are yellow.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ Test yourself, on the same picture */
    var Z = { type: '', cur: null, built: false, n: 0, right: 0 }, card = el('div', 'cb-q'), det = el('div', 'ls-drill-det'), pick = null;
    function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function newProblem(seed){
      seed = seed || 10000 + Math.floor(Math.random() * 89999);
      var p = X.generate(M.rng(seed), Z.type || undefined), q = { p: p, seed: seed, done: false, show: false, tries: 0, first: null };
      Z.cur = q; S.q = q; openQ();
    }
    function pea(c, n){ var v = document.createElement('canvas'), r = 2, L = look(c, n); v.width = v.height = 34 * r; v.className = 'cb-ic'; v.setAttribute('aria-hidden', 'true'); var x = v.getContext('2d'); x.scale(r, r); if(L.fl == null) peaCtx(x, 17, 17, 14, L); else { peaCtx(x, 13, 21, 11, L); flowerCtx(x, 24, 11, 9.5, L.fl); } return v; }
    function openQ(){
      var q = S.q, p = q.p, pad = function(g, hide){ var o = [null, null, null]; g.forEach(function(d, i){ o[i] = hide ? null : d; }); return o; };
      S.A = pad(p.A, p.type === 'both' || p.type === 'target'); S.B = pad(p.B, p.type !== 'ratio' && p.type !== 'chance');
      setN(p.n, true);
      if(p.counts){ S.land = p.counts.slice(); S.N = p.N; piles(true); changed(null, true); paintCv(); }
      s.done(false, 'quiz');
      var ty = X.TYPES.filter(function(t){ return t.value === p.type; })[0];
      s.task({ kicker: ty.label, title: nb(p.text), todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'cb-form'), msg = el('div', 'cb-msg'), sol = el('ol', 'cb-sol'), act = el('div', 'cb-act'), inputs = [];
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.type === 'ratio'){
        var row = el('div', 'cb-in is-' + p.key.length); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'The ratio');
        p.key.forEach(function(x, i){
          var w = el('label', 'cb-cell'), inp = el('input'); w.appendChild(pea(i, p.n)); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', X.className(i, p.n));
          w.appendChild(inp); w.appendChild(el('span', 'cb-nm', esc(X.className(i, p.n)))); row.appendChild(w); inputs.push(inp);
        });
        form.appendChild(row);
      } else if(p.type === 'chance'){
        var w1 = el('div', 'cb-one'), i1 = el('input'); i1.type = 'text'; i1.autocomplete = 'off'; i1.setAttribute('aria-label', 'The chance'); i1.placeholder = 'such as 3/8';
        w1.appendChild(pea(p.cls, p.n)); w1.appendChild(i1); form.appendChild(w1); inputs.push(i1);
      }
      var chk = el('button', 'tk2-btn tk2-btn-pri cb-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: X.hints(p).map(nb), answer: { label: 'Show the answer', onShow: function(){ reveal(); return ''; } } });
      /* On a phone the picture stays next to what the student does: genes set on the picture are checked right under it,
         and a typed answer folds away once it is right, so the seeds pour in view. Beside the picture nothing moves. */
      q.place = function(){
        var nar = narrow(), on = nar && !inputs.length;
        s.root.classList.toggle('cb-done', q.done);
        if(form.parentNode && form.parentNode === (on ? below : card) && sol.parentNode === (nar && (on || q.done) ? below : card)) return;
        [form, msg, lad.card, lad.row].forEach(function(x){ if(!x._gone) (on ? below : card).appendChild(x); });
        [sol, act].forEach(function(x){ (nar && (on || q.done) ? below : card).appendChild(x); });
      };
      below.innerHTML = ''; q.place();
      q.touched = function(){ msg.innerHTML = ''; };
      function verdict(){
        if(p.type === 'ratio') return X.gradeRatio(p, inputs.map(function(x){ return numOf(x.value); }));
        if(p.type === 'chance') return X.gradeChance(p, numOf(inputs[0].value));
        return X.gradeParents(p, gA(), gB());
      }
      function note(why){ return '<div class="tk2-note">' + (why.length > 1 ? '<ul>' + why.map(function(w){ return '<li>' + w + '</li>'; }).join('') + '</ul>' : why[0]) + '</div>'; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done || q.busy) return;
        var v = verdict();
        if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + v.why[0] + '</div>'; return; }
        if(q.first == null) q.first = v.ok;
        if(v.ok){ finish(false); return; }
        q.tries++; lad.attempt(); msg.innerHTML = nb(note(v.why)); if(!inputs.length) see(msg);
        inputs.forEach(function(x){ x.classList.add('is-no'); x.addEventListener('input', function(){ x.classList.remove('is-no'); msg.innerHTML = ''; }, { once: true }); });
        // a wrong pair of parents is tried out: its seeds fall against the target lines
        if(p.target){ clearSeeds(); q.show = true; changed(); q.show = false; make(p.n === 3 ? 320 : 80); }
      });
      function reveal(){
        if(q.done) return; if(q.first == null) q.first = false; else if(q.first) q.first = false;
        inputs.forEach(function(x, i){ x.value = p.type === 'ratio' ? p.key[i] : X.frac(p.num, p.den); });
        if(!inputs.length){ p.A.forEach(function(d, i){ S.A[i] = d; }); p.B.forEach(function(d, i){ S.B[i] = d; }); }
        finish(true);
      }
      function finish(shown){
        if(p.target || inputs.length) clearSeeds();
        q.done = true; q.show = true; changed(); chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        inputs.forEach(function(x){ x.readOnly = true; x.classList.remove('is-no'); x.classList.add('is-ok'); });
        Z.n++; if(q.first && !shown) Z.right++;
        var ans = p.type === 'ratio' ? X.ratioText(p.key) : p.type === 'chance' ? X.frac(p.num, p.den) + ' (' + M.fmt(p.key, 3) + ')' : p.type === 'back' ? 'Parent 2 is ' + X.genoHtml(gB()) : X.genoHtml(gA()) + ' × ' + X.genoHtml(gB());
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + nb(ans) + '.</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + nb(x) + '</li>'; }).join(''); q.place(); see(inputs.length ? scene : msg);
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Open this cross in Explore', 'cb-quiet', function(){ EX = { n: p.n, A: gA().concat([1, 1, 1]).slice(0, 3), B: gB().concat([1, 1, 1]).slice(0, 3), land: null }; go('explore', true); }));
        if(Z.n > 1) act.appendChild(el('p', 'cb-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record('cross-builder', [{ id: 'cross-builder:' + p.type + '-' + p.n + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.type === 'ratio' || p.type === 'chance' ? 'apply' : 'analyze', diff: p.n === 3 || p.type === 'both' ? 3 : 2, group: p.type }]);
        T.event('genetics-drill-check', { tool: 'cross-builder', type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        if(p.target || inputs.length) make(p.n === 3 ? 320 : p.n === 1 ? 80 : 160);
        var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(t){ t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var tp = s.root.querySelector('.ls-dock'); if(window.innerWidth < 1000 && tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); } }

    /* ---- the two modes */
    function go(m, user){
      var quiz = m === 'quiz';
      if(S.mode === m && !user) return;
      fly = []; queue = []; pend = 0; old = null; gone = null; onEmpty = null; stop(); cue.hide(false); tour.stop && tour.stop();
      if(quiz && S.mode === 'explore') EX = { n: S.n, A: S.A, B: S.B, land: S.land.slice(), N: S.N };
      S.mode = m;
      if(s.mode() !== m) s.mode(m);
      s.root.classList.toggle('tk2-qs', quiz);
      [tabs.el, head.el, cause].forEach(function(x){ x.hidden = quiz; }); below.hidden = !quiz;
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else {
        S.q = null; S.A = EX.A; S.B = EX.B; setN(EX.n, true);
        if(EX.land){ S.land = EX.land.slice(); S.N = EX.N; piles(true); count(); paintCv(); aria(); }
        cue.show();
      }
      if(user) T.event('genetics-tool-mode', { tool: 'cross-builder', mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' });
    s.add('details', ref); s.add('details', det, { mode: 'quiz' });
    s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'cb-about', data.intro + '<h3 class="ls-title-l">' + esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore', onChange: function(v){ if(v !== S.mode) go(v, true); } });
    refHtml(); layout(true);
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z]+)/.exec(location.search);
    if(sd){ if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); } s.mode('quiz'); S.mode = 'quiz'; s.root.classList.add('tk2-qs'); [tabs.el, head.el, cause].forEach(function(x){ x.hidden = true; }); below.hidden = false; newProblem(+sd[1]); }
    else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); if(!cue.show()) hintGene(); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(function(){ if(S.q && S.q.place) S.q.place(); layout(); }, 60); });
    new MutationObserver(function(){ layout(true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ TW = {}; layout(true); });
    document.addEventListener('visibilitychange', function(){ last = 0; });

    // read by the checks (scripts in /tmp and the sweep), never by the page
    window.__cb = { S: S, G: function(){ return G; }, busy: function(){ return !!(fly.length || queue.length); }, moving: function(){ return !!raf; }, scale: function(){ return scale; }, exp: expAt, q: function(){ return S.q; }, lines: function(){ return JR.map(function(j){ return j.y; }); }, go: go, problem: function(sd, t){ Z.type = t || ''; newProblem(sd); } };
  });
})();
