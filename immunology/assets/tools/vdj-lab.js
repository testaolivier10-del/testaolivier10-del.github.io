/* V(D)J Lab (immunology/tools/vdj-lab.html): docs/tools-v2-vdj-lab-brief.md. OWNED BY THIS TOOL ONLY.
   One idea: choice makes thousands, the ragged seam makes the rest, and two joints in three are unreadable.

   The picture: a locus drawn along a chromosome (canvas, LevlFx.canvas, because RAG, the loop, the cut, the
   trimming, the added bases and the circle that floats away all move), with every segment's recombination signal
   drawn as the real thing: a block of 7, a spacer of 12 or 23 base pairs, a block of 9. The student taps two
   segments; RAG holds the two signals and the whole joint runs. Beside it, the seam read base by base and codon
   by codon (SVG). Model: ImmMath.vdjLab. Kit: LevlKit2 on the Tool Studio. */
(function(){
  'use strict';
  var T = window.ImmTools, M = window.ImmMath, K = window.LevlKit2, X = M && M.vdjLab, FX = window.LevlFx;
  if(!T || !X || !FX) return;
  var SLUG = 'vdj-lab', P = X.P;
  function f1(v){ return (Math.round(v * 10) / 10).toString(); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function ease(t){ t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  function frac(x){ return x - Math.floor(x); }
  function rnd(i, s){ return frac(Math.sin(i * 127.1 + s * 311.7) * 43758.5453); }
  /* one color per idea: V teal, D amber, J violet, C gray; P nucleotides green, N nucleotides pink; RAG blue */
  var C = { V: '#0F766E', D: '#B45309', J: '#6D28D9', Cc: '#64748B', p: '#15803D', n: '#BE185D',
    rag: '#1D4ED8', dna: '#CBD5E1', stop: '#B91C1C', ok: '#15803D' };
  var KINDC = { V: C.V, D: C.D, J: C.J, C: C.Cc };

  T.mount(SLUG, function(app, data){
    var s = T.studioOf(app);
    if(!s || !K) return;
    var S = { mode: 'explore', q: null };
    var st, PRESET = 'heavy';

    /* ---- the state: the locus as it stands, and what has been joined */
    function startLocus(id){
      var L = X.locus(id), units = [], i;
      ['V', 'D', 'J'].forEach(function(kind){
        (L[kind] || []).forEach(function(seg){
          units.push({ kind: kind, n: seg.n, seq: seg.seq, leftSeq: seg.seq, rightSeq: seg.seq,
            rss: seg.rss, rssLeft: kind === 'V' ? 0 : seg.rss, rssRight: kind === 'J' ? 0 : seg.rss, made: null });
        });
      });
      units.push({ kind: 'C', n: 'C', seq: '', leftSeq: '', rightSeq: '', rss: 0, rssLeft: 0, rssRight: 0 });
      return { id: id, label: L.label, chrom: L.chrom, hasD: L.hasD, units: units };
    }
    function fresh(id, keepTally){
      var tally = st && keepTally ? st.tally : [];
      st = { loc: startLocus(id || (st ? st.loc.id : 'heavy')), pick: null, trim: 0, n: 2, joints: [],
        anim: 0, animAt: 0, tally: tally, seed: 1 };
      st.loc.id = id || st.loc.id;
      return st;
    }
    fresh('heavy');

    function unitAt(name){ return st.loc.units.filter(function(u){ return u.n === name; })[0]; }
    function idxOf(name){ var k = -1; st.loc.units.forEach(function(u, i){ if(u.n === name) k = i; }); return k; }
    function pairOf(aName, bName){
      var i = idxOf(aName), j = idxOf(bName);
      if(i < 0 || j < 0 || i === j) return null;
      var a = st.loc.units[Math.min(i, j)], b = st.loc.units[Math.max(i, j)];
      return { a: a, b: b, ai: Math.min(i, j), bi: Math.max(i, j) };
    }
    /* can RAG hold this pair? the left unit's right signal and the right unit's left signal, one 12 and one 23 */
    function tryPair(aName, bName){
      var pr = pairOf(aName, bName);
      if(!pr) return { ok: false, why: 'Tap two different segments.' };
      var a = pr.a, b = pr.b;
      if(b.kind === 'C') return { ok: false, why: 'The constant exon is never joined in the DNA. It is connected to J later, in the RNA, by splicing.' };
      if(!a.rssRight || !b.rssLeft) return { ok: false, why: 'There is no recombination signal between these two, so RAG has nothing to hold.' };
      if(a.rssRight === b.rssLeft) return { ok: false, why: 'Both signals have a spacer of ' + a.rssRight + ' base pairs. RAG holds one 12 and one 23, so it will not hold this pair.', bad: true, pr: pr };
      return { ok: true, pr: pr };
    }
    function makeJoint(aName, bName){
      var t = tryPair(aName, bName);
      if(!t.ok) return t;
      var pr = t.pr, a = pr.a, b = pr.b;
      var made = X.joinOn({ n: a.n, seq: a.seq, rightSeq: a.rightSeq, rss: a.rssRight },
        { n: b.n, seq: b.seq, leftSeq: b.leftSeq, rss: b.rssLeft },
        { trimL: st.trim, trimR: st.trim, n: st.n, seed: st.seed++ });
      if(!made.ok) return { ok: false, why: made.why };
      var lost = st.loc.units.slice(pr.ai + 1, pr.bi).map(function(u){ return u.n; });
      var merged = { kind: a.kind === 'V' ? 'V' : a.kind, n: a.n + b.n, seq: made.seq,
        leftSeq: a.leftSeq, rightSeq: b.rightSeq, rss: 0, rssLeft: a.rssLeft, rssRight: b.rssRight, made: made,
        names: (a.names || [a.n]).concat(b.names || [b.n]) };
      var before = { units: st.loc.units.slice(), ai: pr.ai, bi: pr.bi };   // for the picture: the loop is pulled out of the locus as it was
      st.loc.units.splice(pr.ai, pr.bi - pr.ai + 1, merged);
      st.joints.push({ made: made, lost: lost, left: a.n, right: b.n, before: before });
      st.pick = null;
      st.anim = 1; st.animAt = performance.now ? performance.now() : Date.now();
      return { ok: true, made: made, lost: lost, merged: merged };
    }
    function done(){ return finishedUnit() != null; }
    function finishedUnit(){
      // a gene is finished when one unit holds a V and a J
      var hit = null;
      st.loc.units.forEach(function(u){
        var names = u.names || [u.n];
        if(names.some(function(n){ return n.charAt(0) === 'V'; }) && names.some(function(n){ return n.charAt(0) === 'J'; })) hit = u;
      });
      return hit;
    }
    function totals(){
      var extra = 0, lost = 0;
      st.joints.forEach(function(j){ extra += j.made.extra; lost += j.made.lost; });
      return { extra: extra, lost: lost, shift: ((extra - lost) % 3 + 3) % 3 };
    }
    function recordTry(){
      var t = totals(), u = finishedUnit();
      if(!u) return;
      st.tally.push({ ok: t.shift === 0, names: (u.names || []).join(' ') });
    }

    /* ---- the stage */
    var stage = el('div', 'vj-stage');
    var head = K.head({ purpose: 'Pick two segments: RAG holds one 12 and one 23', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    var scene = el('div', 'vj-scene', '<svg class="vj-svg" role="img" data-ls-text="keep" xmlns="http://www.w3.org/2000/svg"><g class="vj-bg"></g><g class="vj-cv"></g></svg>');
    var svg = scene.querySelector('svg'), gBg = svg.querySelector('.vj-bg'), gCv = svg.querySelector('.vj-cv');
    var field = el('div', 'vj-field'), hits = el('div', 'vj-hits');
    field.setAttribute('aria-hidden', 'true');
    [field, hits].forEach(function(x){ scene.appendChild(x); });
    var layer = K.layer(scene); layer.scale = function(){ return 1; };
    var ctl = el('div', 'vj-ctl'), cause = K.cause({ label: 'What happened' }), live = el('p', 'tk2-sr');
    live.setAttribute('aria-live', 'polite');
    [head.el, scene, cause.el, ctl, live].forEach(function(x){ stage.appendChild(x); });
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = String(t).replace(/<[^>]*>/g, ''); }, 200); }

    /* ---- the cases */
    var PRE = [
      { id: 'heavy', t: 'The heavy chain locus', short: 'Heavy', go: function(){ fresh('heavy'); } },
      { id: 'kappa', t: 'Kappa: V straight to J', short: 'Kappa', go: function(){ fresh('kappa'); } },
      { id: 'illegal', t: 'Try V to J on the heavy chain', short: '23 with 23', go: function(){ fresh('heavy'); st.pick = 'V1'; } },
      { id: 'trim', t: 'A trimmed end, with no P', short: 'Trimmed', go: function(){ fresh('heavy'); st.trim = 2; } },
      { id: 'tdt', t: 'TdT in full flow', short: 'More bases', go: function(){ fresh('heavy'); st.n = 7; } },
      { id: 'again', t: 'Try the other chromosome', short: 'Try again', go: function(){ recordTry(); fresh(st.loc.id, true); } }
    ];
    var pre = el('div', 'vj-pre'); pre.setAttribute('role', 'group'); pre.setAttribute('aria-label', 'Six cases to try');
    PRE.forEach(function(p){
      var b = el('button', 'vj-p', '<span class="vj-long">' + p.t + '</span><span class="vj-short">' + p.short + '</span>');
      b.type = 'button'; b.setAttribute('data-id', p.id); b.setAttribute('aria-label', p.t);
      b.addEventListener('click', function(){ preset(p.id); }); pre.appendChild(b);
    });
    var trimRow = el('div', 'vj-chips'); trimRow.setAttribute('role', 'group'); trimRow.setAttribute('aria-label', 'How much is trimmed off each end');
    trimRow.appendChild(el('span', 'vj-chips-t', 'Trim each end'));
    [0, 1, 2].forEach(function(v){
      var b = el('button', 'vj-c', v === 0 ? 'none' : v + ' base' + (v > 1 ? 's' : ''));
      b.type = 'button'; b.setAttribute('data-trim', v);
      b.addEventListener('click', function(){ st.trim = v; cue.hide(true); tour.did('trim'); redo(); say('Trimming ' + (v ? v + ' bases off each end. ' : 'nothing off the ends. ') + cause.text()); });
      trimRow.appendChild(b);
    });
    ctl.appendChild(pre); ctl.appendChild(trimRow);
    function paintCtl(){
      [].forEach.call(pre.children, function(b){
        var on = b.getAttribute('data-id') === PRESET;
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      [].forEach.call(trimRow.querySelectorAll('[data-trim]'), function(b){
        var on = +b.getAttribute('data-trim') === st.trim;
        b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      pre.hidden = trimRow.hidden = !!S.q;
    }
    function preset(id){
      var p = PRE.filter(function(x){ return x.id === id; })[0];
      if(!p) return;
      PRESET = id; cue.hide(true); p.go(); kN.value(st.n); redo(true);
      say(p.t + '. ' + cause.text()); tour.did('pick');
      if(!K.reduced() && scene.animate) scene.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    }
    /* the joints are remade whenever a setting changes, so the picture and the seam never disagree */
    function redo(force){
      var was = st.joints.map(function(j){ return [j.left, j.right]; });
      if(was.length){
        var id = st.loc.id, tally = st.tally, trim = st.trim, n = st.n;
        fresh(id, true); st.trim = trim; st.n = n;
        was.forEach(function(pr){ makeJoint(pr[0], pr[1]); });
        st.anim = force ? st.anim : 0;
      }
      paintCtl(); layout(true); render(); refLater(); if(FC) FC.kick();
    }

    /* ================================================================ layout */
    function plainQ(){ return !!S.q; }
    var G = null;
    function geo(W, H){
      var g = { W: W, H: H, wide: W >= 760 || (H < 330 && W >= 640), plain: plainQ() };
      if(g.plain){
        g.box = [6, 6, W - 12, H - 12]; g.P = [8, 10, W - 16, H - 20];
        g.x0 = g.P[0] + 20; g.x1 = g.P[0] + g.P[2] - 20; g.y0 = g.P[1] + 26; g.y1 = g.P[1] + g.P[3] - 26;
        return g;
      }
      if(g.wide){
        g.LW = clamp(W * 0.56, 340, 700);
        g.box = [0, 0, g.LW, H];
        g.P = [g.LW + 4, 12, W - g.LW - 16, H - 24];
      } else {
        g.TH = clamp(Math.round(H * 0.58), 180, 380);
        g.box = [0, 0, W, g.TH];
        g.P = [6, g.TH + 2, W - 12, H - g.TH - 8];
      }
      g.x0 = g.P[0] + 12; g.x1 = g.P[0] + g.P[2] - 12; g.y0 = g.P[1] + 14; g.y1 = g.P[1] + g.P[3] - 12;
      // the track the "bases TdT adds" knob runs along, under the chromosome
      var bx = g.box[0], by = g.box[1], bw = g.box[2], bh = g.box[3];
      g.foot = H < 300 ? 46 : 56;
      g.track = [bx + 30, by + bh - g.foot / 2, bx + bw - 30, by + bh - g.foot / 2];
      return g;
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 640){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = W >= 760 ? 460 : 250 + (W > 520 ? 350 : 356);
      if(S.q && W < 760) want = Math.min(want, W * 1.08);     // a question's picture has no readout under it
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
      field.hidden = hits.hidden = G.plain;
      scene.classList.toggle('is-narrow', !G.wide); scene.classList.toggle('is-tiny', W < 360);
      field.style.cssText = 'left:' + f1(G.box[0]) + 'px;top:' + f1(G.box[1]) + 'px;width:' + f1(G.box[2]) + 'px;height:' + f1(G.box[3] - G.foot) + 'px';
      hits.style.cssText = field.style.cssText;
      if(G.track) kN.place(G.track, st.n > P.NMAX * 0.7 ? 'left' : 'right');
      kN.hide(!!S.q);
      drawBg(); render();
      if(FC) FC.kick();
      if(cue.active()) cue.place();
    }

    /* ---- where each unit sits on the DNA */
    /* The locus is one rope. Where it does not fit in one row it turns round at the edge and comes back, so the
       segments and their signals stay large enough to read. A joined unit is as long as the segments in it. */
    function weight(u){ return u.names ? 0.62 + 0.5 * u.names.length : 1; }
    function lay(w, h, units){
      var us = units || st.loc.units, n = us.length, wide = w >= 520, i, r, tot = 0;
      us.forEach(function(u){ tot += weight(u); });
      var padL = wide ? 20 : 14, padR = wide ? 44 : 27, cap = wide ? 6.2 : 4.1, rows = Math.max(1, Math.ceil(tot / cap - 0.02));
      if(h < 190) rows = Math.min(rows, 2);
      var row = [], sum = 0, k = 0; row[0] = [];
      us.forEach(function(u, q){   // the rows are filled evenly
        if(k < rows - 1 && row[k].length && sum + weight(u) / 2 > tot * (k + 1) / rows){ k++; row[k] = []; }
        row[k].push(q); sum += weight(u);
      });
      rows = row.length;
      var most = Math.max.apply(null, row.map(function(a){ return a.reduce(function(t, q){ return t + weight(us[q]); }, 0); }));
      var cell = Math.min((w - padL - padR) / most, wide ? 124 : 104), uw = cell * (wide ? 0.44 : 0.46), gap = cell - uw;
      var topB = wide && h > 300 ? (rows === 1 ? h * 0.27 : 104) : 26, botB = wide && h > 300 ? 84 : h > 260 ? 50 : 12, rowH = (h - topB - botB) / rows;
      var uh = clamp(Math.min(uw * 0.74, rowH * 0.44), 18, 42), out = [];
      row.forEach(function(ids, ri){
        var y = topB + (ri + 0.5) * rowH, wsum = 0, back = ri % 2 === 1; ids.forEach(function(q){ wsum += weight(us[q]); });
        var x = rows === 1 ? (w - wsum * cell) / 2 : padL, run = 0;
        ids.forEach(function(q){
          var uW = weight(us[q]) * cell - gap, cx = x + run + gap / 2 + uW / 2; run += uW + gap;
          if(back) cx = w - (rows === 1 ? 0 : padR - padL) - cx;
          out[q] = { u: us[q], x: cx - uW / 2, w: uW, y: y, h: uh, cx: cx, gap: gap, row: ri, dir: back ? -1 : 1 };
        });
      });
      return { boxes: out, y: topB + rowH / 2, uh: uh, uw: uw, gap: gap, rows: rows, rowH: rowH, wide: wide, topB: topB, botB: botB };
    }

    /* ================================================================ the seam reader (SVG, beside the picture) */
    function tx(x, y, t, cls, a){ return '<text x="' + f1(x) + '" y="' + f1(y) + '" class="' + cls + '"' + (a ? ' text-anchor="' + a + '"' : '') + '>' + t + '</text>'; }
    function drawBg(){
      var o = '', W = G.W, H = G.H;
      o += '<rect width="' + W + '" height="' + H + '" class="vj-wall"/>';
      if(!G.plain){
        var bx = G.box[0], by = G.box[1], bw = G.box[2], bh = G.box[3];
        o += '<rect x="' + f1(bx) + '" y="' + f1(by) + '" width="' + f1(bw) + '" height="' + f1(bh - G.foot) + '" class="vj-nuc"/>';
        o += '<rect x="' + f1(bx) + '" y="' + f1(by + bh - G.foot) + '" width="' + f1(bw) + '" height="' + f1(G.foot) + '" class="vj-bar"/>';
      }
      var Pb = G.P;
      o += '<rect x="' + f1(Pb[0] + 3) + '" y="' + f1(Pb[1] + 5) + '" width="' + f1(Pb[2]) + '" height="' + f1(Pb[3]) + '" rx="10" fill="#0B1B33" opacity=".16"/>' +
        '<rect x="' + f1(Pb[0]) + '" y="' + f1(Pb[1]) + '" width="' + f1(Pb[2]) + '" height="' + f1(Pb[3]) + '" rx="10" class="vj-paper"/>';
      gBg.innerHTML = o;
    }
    /* the same drawn DNA in the paper beside the picture and in the questions: painted once, set in as a picture */
    var PIC = {};
    function pic(key, x, y, w, h, fn){
      w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h)); key = [key, w, h].join();
      if(!PIC[key]){ var cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = w * 2; cv.height = h * 2; c.scale(2, 2); fn(c, w, h); PIC[key] = cv.toDataURL(); }
      return '<image href="' + PIC[key] + '" x="' + f1(x) + '" y="' + f1(y) + '" width="' + w + '" height="' + h + '"/>';
    }
    /* one segment and its signal, large enough to count the turns of the helix in the spacer */
    function signalBig(c, x, y, sw, sh, name, sp, turnL, hd){
      var L0 = x + sw + 2, spL = turnL * (sp === 12 ? 1.05 : 2.05), xs = L0 + hd, i, pts = [], amp = clamp(sh * 0.24, 5, 11), end = xs + spL + hd * 0.9;
      for(i = 0; i <= 40; i++) pts.push([mix(L0 - 4, end + 26, i / 40), y]);
      rope(c, pts, amp, 1, turnL); sleeve(c, x + sw / 2, y, 0, sw, sh, { n: name });
      c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = S23; c.fillStyle = sp === 12 ? S12 : S23;
      [0, 1].forEach(function(k){   // a white edge first, so a solid block stands out on dark paper too
        c.lineWidth = k ? 2.4 : 6; c.strokeStyle = k ? S23 : '#FFFFFF';
        c.beginPath(); c.moveTo(L0, y - hd * 0.7); c.lineTo(xs, y); c.lineTo(L0, y + hd * 0.7); c.closePath(); c.stroke(); if(k) c.fill();
        c.beginPath(); c.rect(xs + spL, y - hd * 0.5, hd * 0.9, hd); c.stroke(); if(k) c.fill();
      });
      return { a: L0, b: xs, c: xs + spL, d: end };
    }
    function drawStart(){
      var o = '', cx = (G.x0 + G.x1) / 2, W = G.x1 - G.x0, H = G.y1 - G.y0, top = G.y0 + 10, big = H > 330, sw = clamp(W * 0.13, 44, 74), sh = big ? 38 : 26, hd = big ? 22 : 16;
      var turnL = Math.min((W - sw - hd * 2 - 50) / 2.1, big ? 150 : 96), rowH = big ? Math.min(112, H * 0.23) : Math.min(74, H * 0.3), ox = G.x0 + Math.max(4, (W - (sw + hd * 2 + turnL * 2.05 + 30)) / 2), geo2 = [];
      o += tx(cx, top + 4, 'what RAG looks for beside every segment', 'vj-tt', 'middle');
      [[st.loc.hasD ? 'D' : 'V', 12, 'one turn'], [st.loc.hasD ? 'V' : 'J', 23, 'two turns']].forEach(function(q, k){
        var y = top + (big ? 58 : 38) + k * rowH, xs = sw + 2 + hd, e = xs + turnL * (q[1] === 12 ? 1.05 : 2.05);
        o += pic('sig' + q[0] + q[1], ox, y - 30, sw + hd * 2 + turnL * 2.05 + 34, 60, function(c){ signalBig(c, 0, 30, sw, sh, q[0], q[1], turnL, hd); });
        var ly = y + (big ? 30 : 23);
        o += '<path d="M' + f1(ox + xs + 2) + ' ' + f1(ly - 6) + 'v5H' + f1(ox + e - 2) + 'v-5" fill="none" stroke="#8798A6" stroke-width="1.8"/>' + tx(ox + (xs + e) / 2, ly + 14, 'spacer of ' + q[1] + ': ' + q[2], 'vj-en', 'middle');
        if(big){ o += tx(ox + sw + hd * 0.5 - 6, ly + 30, 'block of 7', 'vj-zs', 'middle') + '<path d="M' + f1(ox + sw + hd * 0.5) + ' ' + f1(ly - 10) + 'V' + f1(ly + 16) + '" stroke="#8798A6" stroke-width="1.5"/>' +
          tx(ox + e + hd * 0.5, ly + 30, 'block of 9', 'vj-zs', 'middle') + '<path d="M' + f1(ox + e + hd * 0.45) + ' ' + f1(ly - 14) + 'V' + f1(ly + 16) + '" stroke="#8798A6" stroke-width="1.5"/>'; }
      });
      var y2 = top + (big ? 58 : 38) + 2 * rowH + (big ? 34 : 4);
      if(big){
        [[12, 23, true], [23, 23, false], [12, 12, false]].forEach(function(q, k){
          var x = G.x0 + W * (k + 0.5) / 3, s1 = Math.min(W * 0.2, 104, H * 0.24);
          o += pic('rag' + q[0] + q[1], x - s1 * 0.75, y2 - s1 * 0.62, s1 * 1.5, s1 * 1.2, function(c, a, b){ rag(c, a / 2, b * 0.54, s1, q[2] ? 0.8 : 0, { l: q[0], r: q[1] }); });
          o += '<text x="' + f1(x) + '" y="' + f1(y2 + s1 * 0.62 + 10) + '" class="vj-en' + (q[2] ? '' : ' is-stop') + '"' + (q[2] ? ' style="fill:var(--vj-p)"' : '') + ' text-anchor="middle">' + (q[2] ? '\u2713 ' : '\u2715 ') + q[0] + ' with ' + q[1] + '</text>' + tx(x, y2 + s1 * 0.62 + 27, q[2] ? 'held and cut' : 'let go', 'vj-zs', 'middle');
        });
        var yt = y2 + Math.min(W * 0.2, 104, H * 0.24) * 0.62 + 62; if(yt < G.y1 + 2 && !st.anim) o += drawTally(yt);
      } else { o += tx(cx, y2 + 10, 'RAG holds one 12 and one 23, nothing else', 'vj-en', 'middle'); if(st.tally.length && !st.anim) o += drawTally(y2 + 32); }
      return o;
    }
    /* a stretch of double strand: the strand that is read on top, its partner below, the two backbones outside */
    function ladder(show, x0, y, wid, hh){
      var o = '', n = show.length, i, CM = { A: 'T', T: 'A', G: 'C', C: 'G' }, fs = clamp(Math.min(wid * 0.78, hh * 0.76), 9, 24), H2 = hh * 2 + 6;
      function back(yy, up){ var d = ''; for(i = 0; i <= n * 4; i++) d += (i ? 'L' : 'M') + f1(x0 - 10 + (n * wid + 20) * i / (n * 4)) + ' ' + f1(yy + Math.sin(i / 4 * 1.2) * 1.6 * up);
        return '<path d="' + d + '" fill="none" stroke="#152F6E" stroke-width="' + f1(clamp(hh * 0.3, 5, 10)) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#6E90F0" stroke-width="' + f1(clamp(hh * 0.15, 2.4, 5)) + '" stroke-linecap="round"/>'; }
      show.forEach(function(b, k){
        var col = b.t === 'p' ? C.p : b.t === 'n' ? C.n : b.col || KINDC[(b.who || 'C').charAt(0)] || C.Cc, x = x0 + k * wid + 1, w = wid - 2;
        o += '<path d="M' + f1(x) + ' ' + f1(y) + 'h' + f1(w) + 'v' + f1(hh - 4) + 'l' + f1(-w / 2) + ' 5l' + f1(-w / 2) + ' -5z" fill="' + col + '"/><path d="M' + f1(x) + ' ' + f1(y) + 'h' + f1(w) + 'v' + f1(hh * 0.28) + 'h' + f1(-w) + 'z" fill="#FFFFFF" opacity=".22"/>' +
          '<path d="M' + f1(x) + ' ' + f1(y + hh) + 'l' + f1(w / 2) + ' 5l' + f1(w / 2) + ' -5v' + f1(hh + 4) + 'h' + f1(-w) + 'z" fill="' + col + '" opacity=".42"/>';
        if(b.c) o += '<text x="' + f1(x + w / 2) + '" y="' + f1(y + hh * 0.5 + fs * 0.3) + '" class="vj-base" style="font-size:' + f1(fs) + 'px;fill:#FFFFFF" text-anchor="middle">' + b.c + '</text>' +
          '<text x="' + f1(x + w / 2) + '" y="' + f1(y + hh * 1.6 + fs * 0.32) + '" class="vj-base" style="font-size:' + f1(fs * 0.86) + 'px;opacity:.8" text-anchor="middle">' + (CM[b.c] || '') + '</text>';
      });
      return back(y - 3, 1) + back(y + H2 - 1, -1) + o;
    }
    /* the last joint, read base by base: the two segments, the P runs and the N run, then the codons */
    function drawSeam(){
      var j = st.joints.length ? st.joints[st.joints.length - 1].made : null;
      if(!j || st.anim) return drawStart();   // the readout waits for the joint to be built, as the line below does
      var o = '', cx = (G.x0 + G.x1) / 2, H = G.y1 - G.y0, big = H > 330, top = G.y0 + (big ? 16 : 10), ease2 = big ? clamp((H - 385) / 4, 0, 34) : 0;
      o += tx(cx, top, 'the joint, base by base', 'vj-tt', 'middle');
      // six bases of the left segment, a whole number of codons, and enough of the right one that what is left
      // over at the end is this joint's own shift, not an artifact of how much is shown
      var LEFTN = 6, RIGHTN = LEFTN - (j.lost % 3), show = [];
      j.parts.forEach(function(q){
        var sq = q.s, i;
        if(q.t === 'seg' && q.who === j.left) sq = sq.slice(-LEFTN);
        if(q.t === 'seg' && q.who === j.right) sq = sq.slice(0, RIGHTN);
        for(i = 0; i < sq.length; i++) show.push({ c: sq.charAt(i), t: q.t, who: q.t === 'seg' ? (q.who === j.left ? lastSeg(j.left) : firstSeg(j.right)) : q.who });
      });
      var n = show.length, wid = clamp((G.x1 - G.x0 - 22) / Math.max(n, 1), 9, 34), x0 = cx - n * wid / 2, hh = big ? clamp(H * 0.095, 28, 46) : clamp(H * 0.1, 18, 26), y = top + (big ? 58 + ease2 * 0.7 : 30);
      // what each stretch is
      var runs = [], last = null;
      show.forEach(function(b, i){
        var lab = b.t === 'seg' ? b.who : b.t === 'p' ? 'P' : 'N';
        if(!last || last.lab !== lab){ last = { lab: lab, from: i, to: i, t: b.t, who: b.who }; runs.push(last); }
        else last.to = i;
      });
      runs.forEach(function(r){
        var mid = x0 + (r.from + (r.to - r.from + 1) / 2) * wid, cnt = r.to - r.from + 1;
        var v = r.t === 'p' ? '--vj-p' : r.t === 'n' ? '--vj-n' : { V: '--vj-v', D: '--vj-d', J: '--vj-j' }[r.who.charAt(0)] || '--vj-ink';
        o += '<text x="' + f1(mid) + '" y="' + f1(y - (big ? 14 : 9)) + '" class="vj-en" style="fill:var(' + v + ')" text-anchor="middle">' + (r.t === 'seg' ? (cnt * wid > 90 ? (r.from ? 'start of ' : 'end of ') : '') + r.who : r.lab + '\u00d7' + cnt) + '</text>';
      });
      o += ladder(show, x0, y, wid, hh);
      // the codons, counted from the left segment's own frame
      var cy = y + hh * 2 + 14, i2, leftOver = n % 3, ch = big ? 9 : 6;
      for(i2 = 0; i2 + 3 <= n; i2 += 3) o += '<path d="M' + f1(x0 + i2 * wid + 2) + ' ' + f1(cy) + 'v' + ch + 'h' + f1(3 * wid - 4) + 'v-' + ch + '" fill="none" stroke="#8798A6" stroke-width="2"/>';
      if(leftOver) o += '<rect x="' + f1(x0 + (n - leftOver) * wid + 2) + '" y="' + f1(cy) + '" width="' + f1(leftOver * wid - 4) + '" height="' + ch + '" rx="2" fill="' + C.stop + '"/>';
      o += tx(cx, cy + ch + 17, leftOver ? 'read in threes: ' + leftOver + ' over at this joint' : 'read in threes: nothing over at this joint', 'vj-zs', 'middle');
      // the verdict for the gene as it stands
      var t = totals(), fin = finishedUnit(), vy = cy + ch + (big ? 58 + ease2 * 0.8 : 44);
      if(big){ // the gene as it stands, as one stretch of DNA
        var nm = (st.loc.units.filter(function(u){ return u.names; })[0] || { names: [j.left, j.right] }).names, gw = Math.min(G.x1 - G.x0 - 40, 110 * nm.length + 90), gy = vy + 6;
        o += pic('gene' + nm.join(), cx - gw / 2, gy - 28, gw, 56, function(c, a){ rope(c, even([[0, 28], [a, 28]], 40), 8); sleeve(c, a / 2, 28, 0, a - 70, 40, { names: nm }); });
        vy += 66 + ease2 * 0.6;
      }
      o += '<rect x="' + f1(G.x0 + 6) + '" y="' + f1(vy - 20) + '" width="' + f1(G.x1 - G.x0 - 12) + '" height="48" rx="12" fill="' + (t.shift === 0 ? C.ok : C.stop) + '" opacity=".14"/>';
      o += tx(cx, vy, G.wide && G.x1 - G.x0 > 460 ? 'the gene so far: ' + t.extra + ' bases gained, ' + t.lost + ' lost, and ' + (t.extra - t.lost) + ' divided by 3 leaves ' + t.shift :
        t.extra + ' gained, ' + t.lost + ' lost: ' + (t.extra - t.lost) + ' over 3 leaves ' + t.shift, 'vj-en', 'middle');
      o += tx(cx, vy + 20, t.shift === 0 ? (fin ? 'in frame: this gene can be read through' : 'in frame so far') :
        'out of frame by ' + t.shift + (fin ? ': this gene cannot be read through' : ' so far'), 'vj-tt', 'middle');
      o += drawTally(vy + (big ? 58 + ease2 * 0.6 : 46));
      return o;
    }
    function lastSeg(n){ return n.replace(/^.*?([VDJ]\d+)$/, '$1'); }
    function firstSeg(n){ return n.replace(/^([VDJ]\d+).*$/, '$1'); }
    function drawTally(y){
      var o = '', n = st.tally.length, i, cx = (G.x0 + G.x1) / 2;
      if(y > G.y1 - 14) return '';
      if(!n) return tx(cx, y, 'Finished genes are tallied here', 'vj-zs', 'middle');
      var good = st.tally.filter(function(t){ return t.ok; }).length;
      var w = clamp((G.x1 - G.x0 - 20) / Math.max(n, 8), 10, 22), x0 = cx - n * w / 2;
      for(i = 0; i < n; i++)
        o += '<rect x="' + f1(x0 + i * w + 1.5) + '" y="' + f1(y - 10) + '" width="' + f1(w - 3) + '" height="14" rx="3" fill="' +
          (st.tally[i].ok ? C.ok : C.stop) + '" opacity="' + (st.tally[i].ok ? '.85' : '.5') + '"/>';
      o += tx(cx, y + 24, good + ' of ' + n + ' finished genes could be read through', 'vj-zs', 'middle');
      return o;
    }

    /* ================================================================ what is true right now */
    function render(){
      if(!G) return;
      if(G.plain){ gCv.innerHTML = drawQ(S.q.p); aria(); placeHits(); return; }
      gCv.innerHTML = drawSeam();
      placeHits();
      if(!S.q) paintCause();
      aria();
      if(cue.active()) cue.place();
    }
    function nameOf(u){ return (u.names || [u.n]).join(' + '); }
    function paintCause(){
      var j = st.joints.length ? st.joints[st.joints.length - 1] : null, t = totals(), fin = finishedUnit();
      if(!j) return cause.say(st.pick ? 'You have hold of [[v|' + st.pick + ']]. Tap a second segment, and RAG will take the two signals if one has a spacer of 12 and the other 23.' :
        'The locus as you inherited it: V, D and J segments, each with its own signal, and the constant exons at the end. Tap one segment, then another.');
      var made = j.made;
      // while the cut, the circle and the seam are still being drawn, the line says only what is happening
      if(st.anim) return cause.say('RAG has hold of the two signals of [[v|' + j.left + ']] and [[v|' + j.right + ']]: it is cutting, the DNA between them is leaving as a circle, and the seam is being built base by base.');
      var line = 'RAG held the two signals, the DNA between them left as a circle, and ' + j.left + ' was joined to ' + j.right + '. ' +
        (made.pL || made.pR ? 'The untrimmed end' + (made.pL && made.pR ? 's gave ' : ' gave ') + '[[p|' + (made.pL + made.pR).length + ' P nucleotides]], ' : 'Both ends were trimmed, so there are [[p|no P nucleotides]], ') +
        (made.n.length ? 'TdT added [[n|' + made.n.length + ']], ' : 'TdT added [[n|none]], ') +
        (made.lost ? 'and ' + made.lost + ' bases were trimmed away. ' : 'and nothing was trimmed. ');
      if(j.lost.length) line += 'Gone with the circle: ' + j.lost.join(', ') + '. ';
      line += fin ? (t.shift === 0 ? 'The gene is finished and in frame.' : 'The gene is finished, and it is out of frame by ' + t.shift + ': this chromosome is spent.') :
        (st.loc.hasD ? 'One more joint to go: the V still has to come in.' : 'One joint is all a light chain needs.');
      cause.say(line);
    }
    function aria(){
      if(S.q){ svg.setAttribute('aria-label', qAria(S.q.p)); return; }
      var t = totals();
      svg.setAttribute('aria-label', 'The ' + st.loc.label + ' locus on chromosome ' + st.loc.chrom + ', drawn as ' + st.loc.units.length +
        ' segments in a row, each with its recombination signal. ' + (st.joints.length ? st.joints.length + ' joint' + (st.joints.length > 1 ? 's' : '') + ' made, ' +
        t.extra + ' bases gained and ' + t.lost + ' lost, so the frame is shifted by ' + t.shift + '.' : 'No joint made yet.'));
    }

    /* ================================================================ the locus, drawn live
       The DNA is a rope through a list of places. A shape is { u: [the middle of each unit], link: [the rope between
       them], head, tail }, every stretch cut into the same number of steps, so one shape can glide into another: the
       locus at rest, the loop RAG pulls, the locus after the joint. */
    var clk = 0, INK = '#1F2A33', PAPER = '#FFFFFF', FONT = 'sans-serif', TAU = Math.PI * 2, STEPS = 26;
    function themeIn(){ var cs = getComputedStyle(scene); INK = (cs.getPropertyValue('--vj-ink') || INK).trim(); PAPER = (cs.getPropertyValue('--vj-paper') || PAPER).trim(); FONT = cs.fontFamily || FONT; }
    function oval(c, x, y, rx, ry, fill, edge, lw, rot){ c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); if(fill){ c.fillStyle = fill; c.fill(); } if(edge){ c.strokeStyle = edge; c.lineWidth = lw || 1.5; c.stroke(); } }
    function rr(c, x, y, w, h, r){ c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
    function smooth(pts, per){
      var out = [], i, j;
      for(i = 0; i < pts.length - 1; i++){
        var a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
        for(j = 0; j < per; j++){ var t = j / per, t2 = t * t, t3 = t2 * t;
          out.push([0, 1].map(function(k){ return 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3); })); }
      }
      out.push(pts[pts.length - 1].slice()); return out;
    }
    function even(pts, n){   // the same line in n equal steps
      var L = [0], i, k = 1, out = [];
      for(i = 1; i < pts.length; i++) L[i] = L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      var T1 = L[L.length - 1];
      for(i = 0; i <= n; i++){ var s0 = T1 * i / n; while(k < pts.length - 1 && L[k] < s0) k++; var u = (s0 - L[k - 1]) / Math.max(1e-6, L[k] - L[k - 1]); out.push([mix(pts[k - 1][0], pts[k][0], u), mix(pts[k - 1][1], pts[k][1], u)]); }
      return out;
    }
    function restShape(L, w, h){
      var b = L.boxes, u = b.map(function(q){ return [q.cx, q.y]; }), link = [], i, last = b[b.length - 1], y0 = b[0].y;
      for(i = 0; i < b.length - 1; i++){
        var p = b[i], q = b[i + 1];
        if(p.row === q.row) link.push(even([u[i], u[i + 1]], STEPS));
        else { var d = p.dir, ex = d > 0 ? w - 24 : 22, bulge = Math.min(18, L.rowH * 0.3), hy = (q.y - p.y) / 2;
          link.push(even(smooth([u[i], [mix(p.cx, ex, 0.6), p.y], [ex - d * 6, p.y + hy * 0.12], [ex + d * bulge, p.y + hy], [ex - d * 6, q.y - hy * 0.12], [mix(q.cx, ex, 0.6), q.y], u[i + 1]], 10), STEPS)); }
      }
      var head = L.wide && h > 300 ? smooth([[52, 78], [40, 100], [14, y0 - 34], [-2, y0 - 8], [10, y0], u[0]], 10) : [[-14, y0], u[0]];
      if(L.rows === 1 && L.wide && h > 300) head = smooth([[52, 78], [34, 104], [10, y0 - 40], [4, y0 - 4], [b[0].x - 6, y0], u[0]], 10);
      return { u: u, link: link, head: even(head, STEPS), tail: even([u[u.length - 1], [last.dir > 0 ? w + 16 : -16, last.y]], STEPS) };
    }
    /* RAG has brought two signals together: the DNA between them stands up as a loop */
    function loopShape(bef, L, w, h){
      var n = bef.units.length, a = bef.ai, b = bef.bi, cx = w / 2, Y = h * (L.wide && h > 300 ? 0.76 : 0.8), k = b - a - 1, u = [], link = [], i;
      var r = Math.min(h * 0.235, w * 0.21), oy = Y - r * 1.22 - 10, d = L.uw * 0.5 + L.gap * 0.42, st1 = L.uw + L.gap * 0.8, open = 0.34;
      for(i = 0; i < n; i++){
        // a unit that is already joined is longer: its neighbors stand further off
        if(i <= a) u.push([cx - d - (a - i) * st1 - (i === a ? 0.5 : 1) * (L.boxes[a].w - L.uw), Y]);
        else if(i >= b) u.push([cx + d + (i - b) * st1 + (i === b ? 0.5 : 1) * (L.boxes[b].w - L.uw), Y]);
        else { var t = Math.PI / 2 + open + (TAU - 2 * open) * (i - a) / (k + 1); u.push([cx + Math.cos(t) * r, oy + Math.sin(t) * r]); }
      }
      for(i = 0; i < n - 1; i++){
        if(i < a || i >= b){ link.push(even([u[i], u[i + 1]], STEPS)); continue; }
        var pts = [], t0 = Math.PI / 2 + open + (TAU - 2 * open) * Math.max(0, i - a) / (k + 1), t1 = Math.PI / 2 + open + (TAU - 2 * open) * Math.min(k + 1, i + 1 - a) / (k + 1), j;
        for(j = 0; j <= 20; j++) pts.push([cx + Math.cos(mix(t0, t1, j / 20)) * r, oy + Math.sin(mix(t0, t1, j / 20)) * r]);
        if(i === a) pts = smooth([u[a], [cx - d * 0.45, Y], [cx - 9, Y - 10], pts[0]], 8).concat(pts.slice(1));
        if(i === b - 1) pts = pts.slice(0, -1).concat(smooth([pts[pts.length - 1], [cx + 9, Y - 10], [cx + d * 0.45, Y], u[b]], 8));
        link.push(even(pts, STEPS));
      }
      return { u: u, link: link, head: even([[Math.min(-20, u[0][0] - 60), Y], u[0]], STEPS), tail: even([u[n - 1], [Math.max(w + 20, u[n - 1][0] + 60), Y]], STEPS), cx: cx, Y: Y, r: r, oy: oy, d: d };
    }
    /* the same stretch lying flat, before the loop is pulled */
    function flatShape(bef, L, LS, w){
      var n = bef.units.length, st1 = L.uw + L.gap * 0.8, mid = (bef.ai + bef.bi) / 2, u = [], link = [], i;
      for(i = 0; i < n; i++) u.push([LS.cx + (i - mid) * st1 + (i === bef.bi ? 0.5 : i > bef.bi ? 1 : 0) * (L.boxes[bef.bi].w - L.uw) - (i === bef.ai ? 0.5 : i < bef.ai ? 1 : 0) * (L.boxes[bef.ai].w - L.uw), LS.Y]);
      for(i = 0; i < n - 1; i++) link.push(even([u[i], u[i + 1]], STEPS));
      return { u: u, link: link, head: even([[Math.min(-20, u[0][0] - 60), LS.Y], u[0]], STEPS), tail: even([u[n - 1], [Math.max(w + 20, u[n - 1][0] + 60), LS.Y]], STEPS) };
    }
    function blend(A, B, t){
      function m(p, q){ return [mix(p[0], q[0], t), mix(p[1], q[1], t)]; }
      function ml(p, q){ return p.map(function(v, i){ return m(v, q[i]); }); }
      return { u: ml(A.u, B.u), link: A.link.map(function(l, i){ return ml(l, B.link[i]); }), head: ml(A.head, B.head), tail: ml(A.tail, B.tail) };
    }
    /* the double helix along a line: rungs, then the two strands, each passing over and under the other */
    function rope(c, pts, amp, alpha, turnL){
      var i, k, L = 0, P1 = [], turn = turnL || amp * 5.4;
      for(i = 0; i < pts.length; i++){
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
        if(i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        P1.push([pts[i][0], pts[i][1], -dy / m, dx / m, L]);
      }
      if(L < 3) return;
      // walked again in small equal steps, so the turns are round
      var step = Math.max(1.6, amp * 0.36), Q = [], j = 1, s0;
      for(s0 = 0; s0 <= L; s0 += step){ while(j < P1.length - 1 && P1[j][4] < s0) j++; var p = P1[j - 1], q = P1[j], u = (s0 - p[4]) / Math.max(1e-6, q[4] - p[4]); Q.push([mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u), mix(p[3], q[3], u), s0]); }
      function at(q, ph){ var o = Math.sin(q[4] / turn * TAU + ph) * amp; return [q[0] + q[2] * o, q[1] + q[3] * o]; }
      c.save(); if(alpha != null) c.globalAlpha *= alpha; c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = '#9DB4E6'; c.lineWidth = Math.max(1, amp * 0.2); c.beginPath();
      for(i = 1; i < Q.length; i += 2){ var g = at(Q[i], 0), h1 = at(Q[i], Math.PI); c.moveTo(g[0], g[1]); c.lineTo(h1[0], h1[1]); } c.stroke();
      [[Math.PI, '#274690', '#7F9BE8'], [0, '#152F6E', '#3F66D6']].forEach(function(S1){
        for(k = 0; k < 2; k++){ c.beginPath(); for(i = 0; i < Q.length; i++){ var z = at(Q[i], S1[0]); if(i) c.lineTo(z[0], z[1]); else c.moveTo(z[0], z[1]); } c.strokeStyle = S1[k + 1]; c.lineWidth = Math.max(k ? 1.2 : 2.2, amp * (k ? 0.36 : 0.62)); c.stroke(); }
      });
      c.restore();
    }
    function tilt(hexc, k){ var n = parseInt(hexc.slice(1), 16), q = [n >> 16, n >> 8 & 255, n & 255].map(function(v){ return Math.round(k > 0 ? mix(v, 255, k) : v * (1 + k)); }); return 'rgb(' + q.join() + ')'; }
    /* one segment: a sleeve round the DNA, in the color of its kind. A joined unit shows every segment in it, with the seams */
    function sleeve(c, x, y, ang, w, h, u, o){
      o = o || {}; var names = u.names || [u.n], n = names.length, i, flip = Math.cos(ang) < -0.01, pw = w / n, r = h * 0.36;
      c.save(); c.translate(x, y); c.rotate(flip ? ang + Math.PI : ang); if(o.alpha != null) c.globalAlpha *= o.alpha;
      var order = flip ? names.slice().reverse() : names;
      c.save(); c.shadowColor = 'rgba(38,20,84,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3; rr(c, -w / 2, -h / 2, w, h, r); c.fillStyle = '#FFFFFF'; c.fill(); c.restore();
      c.save(); rr(c, -w / 2, -h / 2, w, h, r); c.clip();
      order.forEach(function(nm, k){
        var col = KINDC[nm.charAt(0)] || C.Cc, g = c.createLinearGradient(0, -h / 2, 0, h / 2);
        g.addColorStop(0, tilt(col, 0.28)); g.addColorStop(0.2, tilt(col, 0.5)); g.addColorStop(0.45, col); g.addColorStop(1, tilt(col, -0.38));
        c.fillStyle = g; c.fillRect(-w / 2 + k * pw, -h / 2, pw + 1, h);
      });
      // the helix can be made out inside
      c.globalAlpha *= 0.2; c.strokeStyle = '#FFFFFF'; c.lineWidth = Math.max(1.4, h * 0.07);
      [0, Math.PI].forEach(function(ph){ c.beginPath(); for(i = 0; i <= 40; i++){ var hx = -w / 2 + w * i / 40, hy = Math.sin(hx / (h * 1.05) * TAU + ph) * h * 0.3; if(i) c.lineTo(hx, hy); else c.moveTo(hx, hy); } c.stroke(); });
      c.restore();
      c.save(); if(o.alpha != null) c.globalAlpha *= 1;
      for(i = 1; i < n; i++){ var sx = -w / 2 + i * pw, sw = Math.max(3, h * 0.13); c.fillStyle = C.p; c.fillRect(sx - sw, -h / 2 + 1, sw, h - 2); c.fillStyle = '#E0438B'; c.fillRect(sx, -h / 2 + 1, sw, h - 2); }
      rr(c, -w / 2, -h / 2, w, h, r); c.strokeStyle = o.picked ? '#1D4ED8' : tilt(KINDC[names[0].charAt(0)] || C.Cc, -0.55); c.lineWidth = o.picked ? 4 : Math.max(1.2, h * 0.05); c.stroke();
      if(o.picked){ rr(c, -w / 2 - 3.5, -h / 2 - 3.5, w + 7, h + 7, r + 3); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.stroke(); }
      c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + f1(clamp(Math.min(h * 0.52, pw * 0.42), 9, 20)) + 'px ' + FONT;
      order.forEach(function(nm, k){ c.fillText(nm, -w / 2 + (k + 0.5) * pw, h * 0.03); });
      c.restore(); c.restore();
    }
    /* a recombination signal on the rope, from the edge of its segment outward: a block of 7, a spacer, a block of 9.
       A 12 is hollow and short, a 23 is solid and long; RAG has one socket of each kind. */
    var S12 = '#FFFFFF', S23 = '#12264F';
    function signal(c, x, y, ang, sp, h, room, label, up){
      var hd = clamp(room * 0.24, 6, 15), bx = hd * 0.78, len = Math.max(3, (room - hd - bx) * (sp === 12 ? 0.5 : 0.94)), fill = sp === 12 ? S12 : S23;
      c.save(); c.translate(x, y); c.rotate(ang); c.lineJoin = 'round';
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(hd * 0.4, 0); c.lineTo(hd + len + bx * 0.6, 0); c.stroke();
      c.strokeStyle = S23; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hd, 0); c.lineTo(hd + len, 0); c.stroke();
      c.fillStyle = fill; c.lineWidth = 2;
      c.beginPath(); c.moveTo(1, -hd * 0.72); c.lineTo(1 + hd, 0); c.lineTo(1, hd * 0.72); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.rect(hd + len, -bx * 0.62, bx, bx * 1.24); c.fill(); c.stroke();
      c.restore();
      if(label){ var m = hd + len / 2; c.font = '900 ' + f1(label) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; var tx0 = x + Math.cos(ang) * m, ty0 = y - up;
        c.lineWidth = 3.4; c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineJoin = 'round'; c.strokeText(String(sp), tx0, ty0); c.fillStyle = S23; c.fillText(String(sp), tx0, ty0); }
      return hd + len + bx;
    }
    /* RAG: two arms round a cleft, a socket for a 12 on one side and for a 23 on the other. grip 0 open to 1 shut */
    function rag(c, x, y, q, grip, o){
      o = o || {};
      c.save(); c.translate(x, y); if(o.alpha != null) c.globalAlpha *= o.alpha;
      function lobe(d, dark){
        var g = c.createRadialGradient(d * q * 0.2, -q * 0.12, q * 0.04, d * q * 0.22, 0, q * 0.62); g.addColorStop(0, dark ? '#A9C2FF' : '#C9D9FF'); g.addColorStop(0.55, dark ? '#4672E8' : '#5C86F0'); g.addColorStop(1, dark ? '#1C3FA8' : '#2347B4');
        c.save(); c.rotate(-d * grip * 0.1);
        c.beginPath(); c.moveTo(0, q * 0.36); c.bezierCurveTo(d * q * 0.3, q * 0.42, d * q * 0.66, q * 0.3, d * q * 0.66, -q * 0.02);
        c.bezierCurveTo(d * q * 0.68, -q * 0.3, d * q * 0.56, -q * 0.5, d * q * 0.36, -q * 0.52); c.bezierCurveTo(d * q * 0.24, -q * 0.52, d * q * 0.22, -q * 0.38, d * q * 0.32, -q * 0.32);
        c.bezierCurveTo(d * q * 0.44, -q * 0.22, d * q * 0.38, -q * 0.06, d * q * 0.2, -q * 0.04); c.bezierCurveTo(d * q * 0.1, -q * 0.03, d * q * 0.05, -q * 0.05, 0, -q * 0.08); c.closePath();
        c.fillStyle = g; c.fill(); c.strokeStyle = '#122E80'; c.lineWidth = Math.max(1.4, q * 0.03); c.lineJoin = 'round'; c.stroke();
        c.restore();
      }
      if(o.part !== 'front'){ oval(c, 0, q * 0.4, q * 0.6, q * 0.09, 'rgba(38,20,84,.2)'); }
      lobe(-1); lobe(1);
      if(!o.bare) [[-1, o.l || 12], [1, o.r || 23]].forEach(function(z){   // the two sockets say what each arm takes
        oval(c, z[0] * q * 0.42, q * 0.12, q * 0.135, q * 0.135, z[1] === 12 ? S12 : S23, '#0E235F', Math.max(1.2, q * 0.022));
        c.fillStyle = z[1] === 12 ? S23 : '#FFFFFF'; c.font = '900 ' + f1(Math.max(9, q * 0.145)) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(z[1]), z[0] * q * 0.42, q * 0.125);
      });
      c.fillStyle = '#FFFFFF'; c.font = '900 ' + f1(Math.max(10, q * 0.2)) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RAG', 0, q * 0.15);
      c.restore();
    }
    function pill(c, x, y, t, fs, w, a){
      c.font = '800 ' + fs + 'px ' + FONT; var tw = c.measureText(t).width + 16, hh = fs * 1.62;
      x = a === 'left' ? x + tw / 2 : x; x = clamp(x, tw / 2 + 4, w - tw / 2 - 4);
      c.fillStyle = 'rgba(38,20,84,.22)'; rr(c, x - tw / 2, y - hh / 2 + 2, tw, hh, hh / 2); c.fill(); c.fillStyle = PAPER; rr(c, x - tw / 2, y - hh / 2, tw, hh, hh / 2); c.fill();
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 0.5);
    }
    /* the inside of the nucleus: the envelope with its pores across the top, folded chromatin, the chromosome */
    function backdrop(c, w, h, L){
      var g = c.createLinearGradient(0, 0, w * 0.3, h), i, big = L.wide && h > 300; g.addColorStop(0, '#F6F0FE'); g.addColorStop(0.55, '#E4D8F8'); g.addColorStop(1, '#C9B6EC'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.lineCap = 'round';
      for(i = 0; i < (big ? 26 : 14); i++){   // chromatin, out of focus
        var x = rnd(i, 1) * w, y = rnd(i, 2) * h, s1 = 26 + rnd(i, 3) * 40; c.strokeStyle = 'rgba(122,88,190,' + (0.07 + 0.07 * rnd(i, 4)) + ')'; c.lineWidth = 7 + rnd(i, 5) * 9;
        c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + s1, y - s1, x + s1 * 1.4, y + s1, x + s1 * 2.2, y - s1 * 0.2); c.bezierCurveTo(x + s1 * 3, y - s1 * 1.2, x + s1 * 2.4, y + s1 * 1.4, x + s1 * 1.3, y + s1 * 1.1); c.stroke();
      }
      var ry = big ? 20 : 9, rad = w * 2.2; // the envelope: two walls and pores
      [[0, '#6F4DB0', big ? 9 : 6], [0, '#C7AEF0', big ? 5 : 3], [big ? 13 : 8, '#6F4DB0', big ? 7 : 5], [big ? 13 : 8, '#D9C6F7', big ? 3.6 : 2.4]].forEach(function(q){ c.beginPath(); c.arc(w * 0.62, ry - 8 + rad - q[0] * 0 + q[0], rad, -Math.PI / 2 - 0.4, -Math.PI / 2 + 0.4); c.strokeStyle = q[1]; c.lineWidth = q[2]; c.stroke(); });
      for(i = 0; i < 7; i++){ var pxx = w * (0.07 + i * 0.145), dx = pxx - w * 0.62, yy = ry - 8 + rad - Math.sqrt(rad * rad - dx * dx) + (big ? 6 : 4); rr(c, pxx - (big ? 9 : 6), yy - (big ? 11 : 7), big ? 18 : 12, big ? 22 : 14, big ? 6 : 4); c.fillStyle = '#F3ECFE'; c.fill(); c.strokeStyle = '#5A3A9A'; c.lineWidth = 1.6; c.stroke(); }
      if(!big) return;
      // the chromosome the rope unwinds from
      c.save(); c.translate(52, 76); c.rotate(0.16);
      [-1, 1].forEach(function(d){
        c.beginPath(); c.moveTo(d * 2, 0); c.bezierCurveTo(d * 4, -10, d * 8, -22, d * 9, -29); c.bezierCurveTo(d * 12, -37, d * 25, -35, d * 23, -24); c.bezierCurveTo(d * 21, -12, d * 13, -6, d * 11, 0);
        c.bezierCurveTo(d * 14, 10, d * 24, 24, d * 25, 35); c.bezierCurveTo(d * 25, 47, d * 12, 48, d * 9, 38); c.bezierCurveTo(d * 7, 26, d * 5, 12, d * 2, 0); c.closePath();
        var cg = c.createLinearGradient(-26, 0, 26, 0); cg.addColorStop(0, '#B99BF0'); cg.addColorStop(0.5, '#8A62D8'); cg.addColorStop(1, '#5E3AA8');
        c.save(); c.shadowColor = 'rgba(38,20,84,.35)'; c.shadowBlur = 7; c.shadowOffsetY = 3; c.fillStyle = cg; c.fill(); c.restore();
        c.save(); c.clip(); c.fillStyle = 'rgba(58,28,120,.42)'; [-29, -17, 9, 19, 33].forEach(function(b, k){ c.fillRect(-30, b, 60, k % 2 ? 3 : 5); }); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(d * 7 - 2, -40, 4, 90); c.restore();
        c.strokeStyle = '#432582'; c.lineWidth = 1.8; c.stroke();
      });
      oval(c, 0, 0, 8, 6, '#6E47BE', '#432582', 1.6); c.restore();
    }
    var BACK = { cv: null, key: '' };
    function ground(c, w, h, L){
      var d = c.canvas.width / w, k = [w, h, d].join();
      if(BACK.key !== k){ if(!BACK.cv) BACK.cv = document.createElement('canvas'); BACK.cv.width = c.canvas.width; BACK.cv.height = c.canvas.height; BACK.key = k; var b = BACK.cv.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0); backdrop(b, w, h, L); }
      c.drawImage(BACK.cv, 0, 0, w, h);
    }
    /* the circle that was cut out: the segments it carries, and the two signals joined head to head on it */
    function circle(c, x, y, r, names, spin, alpha, amp, small){
      var pts = [], i, n = names.length; for(i = 0; i <= 60; i++) pts.push([x + Math.cos(i / 60 * TAU) * r, y + Math.sin(i / 60 * TAU) * r]);
      c.save(); c.globalAlpha *= alpha; rope(c, pts, amp);
      var open = n ? 0.5 : 0, uw = Math.min(small ? 20 : 46, r * 0.62, TAU * r / (n + 1) * 0.72), uh = Math.min(uw * 0.72, small ? 15 : 34);
      names.forEach(function(nm, k){ var t = Math.PI / 2 + spin + open * 0.4 + (TAU - open * 0.8) * (k + 1) / (n + 1); sleeve(c, x + Math.cos(t) * r, y + Math.sin(t) * r, t + Math.PI / 2, uw, uh, { n: nm }); });
      var t2 = Math.PI / 2 + spin, jx = x + Math.cos(t2) * r, jy = y + Math.sin(t2) * r, q = small ? 6 : 10;
      c.translate(jx, jy); c.rotate(t2 + Math.PI / 2); c.lineWidth = 1.6; c.strokeStyle = S23; c.lineJoin = 'round';
      c.fillStyle = S12; c.beginPath(); c.moveTo(0, -q * 0.8); c.lineTo(-q * 1.2, 0); c.lineTo(0, q * 0.8); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = S23; c.beginPath(); c.moveTo(0, -q * 0.8); c.lineTo(q * 1.2, 0); c.lineTo(0, q * 0.8); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
    function tiles(c, j, x, y, s0, upto, back){   // the seam (mirrored with back, where its row runs right to left): P in green, N in pink, one tile a base
      var seam = j.made.seam, i, tot = seam.length * s0, x0 = x - tot / 2, nP = j.made.pL.length, nN = j.made.n.length;
      for(i = 0; i < seam.length; i++){
        var isN = i >= nP && i < nP + nN, rank = isN ? (seam.length - nN) + (i - nP) : i < nP ? i : i - nN, k = clamp(upto * (seam.length + 1) - rank, 0, 1), at = back ? seam.length - 1 - i : i; if(k <= 0) continue;
        var yy = y - (1 - ease(k)) * s0 * 2.4; c.save(); c.globalAlpha *= k; rr(c, x0 + at * s0 + 1, yy - s0 * 0.62, s0 - 2, s0 * 1.24, s0 * 0.2);
        c.fillStyle = isN ? '#D42E7C' : '#1B8A44'; c.fill(); c.strokeStyle = isN ? '#7E0F43' : '#0B4A22'; c.lineWidth = 1.2; c.stroke();
        c.fillStyle = '#FFFFFF'; c.font = '900 ' + f1(s0 * 0.76) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(seam.charAt(i), x0 + (at + 0.5) * s0, yy + s0 * 0.04); c.restore();
      }
      return tot;
    }
    var ANIM = 3400;
    var FC = FX.canvas(field, { cls: 'vj-fc', step: function(dt){ clk += dt * 0.6; },
      draw: function(c, w, h, tt, dt){
        if(!G || G.plain || !w || !h) return;
        var still = K.reduced(), i;
        if(!still) clk += dt * 0.6;
        var L = lay(w, h), big = L.wide && h > 300, amp = clamp(L.uh * 0.21, 4, 8);
        var now = performance.now ? performance.now() : Date.now(), ph = st.anim ? clamp((now - st.animAt) / (still ? 1 : ANIM), 0, 1) : 1;
        if(st.anim && ph >= 1){ st.anim = 0; if(!S.q) render(); }   // the result line waits for the joint to be built (rule 14)
        ground(c, w, h, L);
        var J = st.joints.length ? st.joints[st.joints.length - 1] : null, bef = st.anim && J && J.before, LS = null, busy = !!bef;
        // which shape the DNA has now, and whose units are on it
        // the locus at rest gives way to the same DNA lying flat, RAG pulls the loop, the loop goes, the seam is
        // built, and the new locus comes back in: [units, shape, layout, is it cut, how solid it is drawn]
        var rest = restShape(L, w, h), cut = false, L0 = L, show = [];
        if(bef){
          L0 = lay(w, h, bef.units); LS = loopShape(bef, L0, w, h);
          var in1 = ease((ph - 0.02) / 0.1), out1 = ease((ph - 0.9) / 0.1);
          if(ph < 0.12) show.push([bef.units, restShape(L0, w, h), L0, false, 1 - in1]);
          if(ph < 0.5) show.push([bef.units, blend(flatShape(bef, L0, LS, w), LS, ease((ph - 0.12) / 0.2)), L0, false, in1]);
          else {
            cut = true; var us = bef.units, a = bef.ai, b = bef.bi, dd = L0.uw * 0.5 + clamp(J.made.seam.length * 7, 4, 80), held = { u: [], link: [] };
            for(i = 0; i < us.length; i++) if(i <= a || i > b) held.u.push([LS.u[i][0] + (i < a ? -1 : i > b ? 1 : 0) * Math.max(0, dd - LS.d) * ease((ph - 0.5) / 0.1), LS.Y]);
            held.u[a] = [LS.cx, LS.Y]; held.d = mix(LS.d, Math.max(dd, 0), ease((ph - 0.5) / 0.1));
            for(i = 0; i < held.u.length - 1; i++) held.link.push(even([held.u[i], held.u[i + 1]], STEPS));
            held.head = even([LS.head[0], held.u[0]], STEPS); held.tail = even([held.u[held.u.length - 1], [w + 90, LS.Y]], STEPS);
            if(out1 > 0) show.push([st.loc.units, rest, L, false, out1]);
            show.push([st.loc.units, held, L0, true, 1 - out1]);
          }
        } else show.push([st.loc.units, rest, L, false, 1]);
        // ---- the circles that have left, kept in view where there is room
        var room = big || (L.rows === 1 && h > 170);
        st.joints.forEach(function(q, k){
          var cr = big ? 34 : 25, rx = w - (cr + 24) - (st.joints.length - 1 - k) * (cr * 2 + (big ? 44 : 20)), ry = big ? cr + 38 : cr + 26, names = q.lost, live1 = busy && k === st.joints.length - 1;
          if(live1){ if(!cut) return; var m = ease((ph - 0.5) / 0.3); circle(c, mix(LS.cx, rx, m), mix(LS.oy, ry, m), mix(LS.r, cr, m), names, still ? 0 : m * 1.2, room ? 1 : 1 - m, mix(amp, amp * 0.55, m), false); return; }
          if(room) circle(c, rx, ry, cr, names, 1.2 + (still ? 0 : Math.sin(clk * 0.5 + k) * 0.14), 1, amp * 0.55, true);
        });
        // ---- RAG, behind what it holds
        var pick = null, q0 = big ? 104 : 62; L.boxes.forEach(function(b){ if(b.u.n === st.pick) pick = b; });
        var gripping = busy && ph < 0.72, ra = busy ? (ph < 0.2 ? ease((ph - 0.04) / 0.12) : 1 - ease((ph - 0.56) / 0.14)) : 1;
        if(gripping) rag(c, LS.cx, LS.Y + q0 * 0.16, q0 * 1.32, ease((ph - 0.26) / 0.1), { alpha: ra, bare: true });
        // at rest it waits below; with a segment in hand it has that segment's signal and one arm still empty
        var ragSay = null, mb = null;
        if(J && !busy) L.boxes.forEach(function(b){ if(b.u.names && !mb && b.u.names.indexOf(lastSeg(J.left)) >= 0) mb = b; });
        if(!busy && !finishedUnit()){
          var has = pick && (pick.u.rssRight || pick.u.rssLeft), rest0 = !has;
          if(has){
            var q1 = big ? 74 : 46, onR = pick.u.rssRight ? pick.dir : -pick.dir, gx = clamp(pick.cx + onR * (pick.w / 2 + pick.gap * 0.3), q1 * 0.7, w - q1 * 0.7), gy = pick.y + amp + q1 * 0.5;
            rag(c, gx, gy, q1, 0.7, { l: has, r: has === 12 ? 23 : 12 });
            ragSay = ['has a ' + has + ', needs a ' + (has === 12 ? 23 : 12), big ? gx : 8, big ? Math.min(gy + q1 * 0.45 + 13, h - 12) : 25, big ? 13 : 12, big ? '' : 'left'];
          } else if(!pick && L.botB > 40 && w > 350){
            var q2 = big ? 84 : 48, bob = still ? 0 : Math.sin(clk * 1.2) * 2, sx = mb && mb.row === L.rows - 1 ? mb.cx : 0, rx2 = sx > w * 0.5 ? w * 0.3 : big ? w * 0.8 : w - 42;
            rag(c, rx2, h - q2 * 0.55 + bob, q2, 0, {}); if(big) ragSay = ['takes one 12 and one 23', rx2 + (rx2 < w / 2 ? 154 : -154), h - 36, 13, ''];
          }
        }
        // ---- the DNA: the rope, the signals on it, then the segments
        show.forEach(function(D1){ var units = D1[0], sh = D1[1], LB = D1[2], open = D1[3]; if(D1[4] <= 0.01) return; c.save(); c.globalAlpha = D1[4];
        rope(c, sh.head, amp); sh.link.forEach(function(l, k){
          if(open){ // the open ends round the seam
            if(k === bef.ai){ l = l.slice(); l[0] = [l[0][0] + sh.d  , l[0][1]]; }
            if(k === bef.ai - 1){ l = l.slice(); l[STEPS] = [l[STEPS][0] - sh.d  , l[STEPS][1]]; }
          }
          rope(c, l, amp);
        }); rope(c, sh.tail, amp);
        var fs = big ? 13 : 11;
        units.forEach(function(u, k){
          if(open && k === bef.ai) return;
          var before = k ? sh.link[k - 1] : sh.head, after = k < units.length - 1 ? sh.link[k] : sh.tail, p = sh.u[k];
          var bx = LB.boxes[open && k > bef.ai ? k + bef.bi - bef.ai : k], uw = bx.w, uh = bx.h;
          function side(l, first, sp, other){
            // the point on the rope at the edge of the sleeve, and the way the rope leaves it
            var s0 = 0, i2 = first ? 0 : l.length - 1, d = first ? 1 : -1, pr = l[i2]; while(l[i2 + d] && s0 < uw / 2 + 1){ i2 += d; s0 += Math.hypot(l[i2][0] - pr[0], l[i2][1] - pr[1]); pr = l[i2]; }
            var nx = l[clamp(i2 + d * 3, 0, l.length - 1)], ang = Math.atan2(nx[1] - pr[1], nx[0] - pr[0]), len = 0; for(var i3 = 1; i3 < l.length; i3++) len += Math.hypot(l[i3][0] - l[i3 - 1][0], l[i3][1] - l[i3 - 1][1]);
            var rm = Math.min(len - uw, bx.gap * 1.6) * (other ? 0.47 : 0.74); if(rm > 12) signal(c, pr[0], pr[1], ang, sp, uh, Math.min(rm, big ? 64 : 40), !busy ? fs : 0, uh * 0.5 + (big ? 3 : 1));
          }
          var nb = units[k + 1], pb = units[k - 1];
          if(u.rssRight) side(after, true, u.rssRight, nb && nb.rssLeft); if(u.rssLeft) side(before, false, u.rssLeft, pb && pb.rssRight);
        });
        units.forEach(function(u, k){
          if(open && k === bef.ai) return;
          var before = k ? sh.link[k - 1] : sh.head, after = k < units.length - 1 ? sh.link[k] : sh.tail, p = sh.u[k], a1 = before[STEPS - 2] || before[0], b1 = after[2] || after[1];
          var bx = LB.boxes[open && k > bef.ai ? k + bef.bi - bef.ai : k];
          if(p[0] < -80 || p[0] > w + 80) return;
          sleeve(c, p[0], p[1], Math.atan2(b1[1] - a1[1], b1[0] - a1[0]), bx.w, bx.h, u, { picked: st.pick === u.n });
        });
        if(open){   // the two ends RAG has just cut, and the seam going in between them
          var ua = bef.units[bef.ai], ub = bef.units[bef.bi], cp = sh.u[bef.ai], ba = LB.boxes[bef.ai], bb = LB.boxes[bef.bi];
          sleeve(c, cp[0] - sh.d - (ba.w - LB.uw) / 2, cp[1], 0, ba.w, ba.h, ua); sleeve(c, cp[0] + sh.d + (bb.w - LB.uw) / 2, cp[1], 0, bb.w, bb.h, ub);
          var t1 = tiles(c, J, cp[0], cp[1], 14, clamp((ph - 0.56) / 0.26, 0, 1));
          if(J.made.n.length && ph > 0.62 && ph < 0.88){ var kx = cp[0] - t1 / 2 + (J.made.pL.length + J.made.n.length * clamp((ph - 0.68) / 0.14, 0, 1)) * 14, ky = cp[1] - ba.h * 0.95;
            var tg = c.createRadialGradient(kx - 6, ky - 7, 2, kx, ky, 20); tg.addColorStop(0, '#FFD9EA'); tg.addColorStop(1, '#D42E7C'); oval(c, kx, ky, 20, 16, tg, '#7E0F43', 1.8); c.fillStyle = '#FFFFFF'; c.font = '900 11.5px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TdT', kx, ky + 1); }
        }
        c.restore(); });
        if(busy && ph > 0.4 && ph < 0.56){   // the cut
          var fl = 1 - Math.abs(ph - 0.48) / 0.08; c.save(); c.globalAlpha = Math.max(0, fl); c.strokeStyle = C.stop; c.lineWidth = 3.5; c.lineCap = 'round'; [-1, 1].forEach(function(d){ c.beginPath(); c.moveTo(LS.cx + d * (LS.d - L0.uw / 2 - 5), LS.Y - 22); c.lineTo(LS.cx + d * (LS.d - L0.uw / 2 - 5), LS.Y + 22); c.stroke(); }); c.restore();
        }
        // ---- the finished seam, under the joint it belongs to
        if(J && !busy){
          if(mb && J.made.seam.length && (big || L.rowH > 62)){
            var s1 = big ? Math.min(24, (w - 40) / J.made.seam.length) : 14, tw = J.made.seam.length * s1, nm = mb.u.names, at = nm.indexOf(lastSeg(J.left)) + 1, jx = mb.x + mb.w * (mb.dir > 0 ? at : nm.length - at) / nm.length;
            var tx1 = clamp(jx, tw / 2 + 8, w - tw / 2 - 8), ty = mb.y + mb.h / 2 + (big ? 46 : 17);
            if(ty + s1 < h){
              c.beginPath(); c.moveTo(jx - 3, mb.y + mb.h / 2); c.lineTo(jx + 3, mb.y + mb.h / 2); c.lineTo(tx1 + tw / 2, ty - s1 * 0.66); c.lineTo(tx1 - tw / 2, ty - s1 * 0.66); c.closePath(); c.fillStyle = 'rgba(255,255,255,.62)'; c.fill();
              tiles(c, J, tx1, ty, s1, 1, mb.dir < 0); if(big && ty + 40 < h) pill(c, tx1, ty + s1 * 0.62 + 16, 'the seam', 13, w);
            }
          }
        }
        // ---- the names
        if(ragSay) pill(c, ragSay[1], ragSay[2], ragSay[0], ragSay[3], w, ragSay[4]);
        if(big){ pill(c, 92, 58, st.loc.label + ', chromosome ' + st.loc.chrom, 13.5, w, 'left'); if(st.joints.length && !busy) pill(c, w - 70, 123, 'cut out, never copied', 12.5, w); }
        else if(!ragSay) pill(c, 8, 25, st.loc.label + ', chromosome ' + st.loc.chrom, 11.5, w, 'left');
      } });

    /* ---- the tappable segments (real buttons, so a keyboard works too) */
    function placeHits(){
      if(!G || G.plain){ hits.innerHTML = ''; return; }
      var w = G.box[2], h = G.box[3] - G.foot, L = lay(w, h);
      hits.innerHTML = '';
      L.boxes.forEach(function(b){
        var u = b.u, btn = el('button', 'vj-hit' + (st.pick === u.n ? ' is-on' : ''), '<span class="tk2-sr">' + nameOf(u) + '</span>');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', st.pick === u.n ? 'true' : 'false');
        btn.setAttribute('aria-label', (u.kind === 'C' ? 'Constant exons' : 'Segment ' + nameOf(u)) +
          (u.rssRight || u.rssLeft ? ', signal with a spacer of ' + (u.rssRight || u.rssLeft) + ' base pairs' : ', no signal left'));
        btn.style.cssText = 'left:' + f1(b.x - 2) + 'px;top:' + f1(b.y - b.h / 2 - 10) + 'px;width:' + f1(b.w + 4) + 'px;height:' + f1(b.h + 20) + 'px';
        btn.addEventListener('click', function(){ tap(u.n); });
        hits.appendChild(btn);
      });
    }
    function tap(name){
      cue.hide(true); tour.did('pick');
      var u = unitAt(name);
      if(!u) return;
      if(st.pick === name){ st.pick = null; render(); say('Let go of ' + name + '.'); return; }
      if(!st.pick){
        st.pick = name; render();
        say('Holding ' + name + '. Now tap the segment to join it to.');
        cause.say('You have hold of [[v|' + nameOf(u) + ']]. Tap a second segment: RAG takes the two signals only if one spacer is 12 and the other 23.');
        return;
      }
      var first = st.pick, r = makeJoint(first, name);
      if(!r.ok){
        st.pick = null; render();
        cause.say('[[stop|RAG will not hold that pair.]] ' + r.why + (r.bad ? ' That is the 12/23 rule, and it is why a heavy chain always takes a D.' : ''));
        say(r.why);
        if(!K.reduced() && scene.animate) scene.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 220 });
        return;
      }
      if(finishedUnit()) recordTry();
      PRESET = '';
      paintCtl(); layout(true); render(); refLater();
      say(cause.text());
    }

    /* ================================================================ the controls */
    var kN = K.drag(layer, { key: 'imm-vj-n', label: 'Bases TdT adds at the joint', min: 0, max: P.NMAX, step: 1,
      value: 2, track: [0, 0, 1, 0], chip: false, tagSide: 'down',
      valuetext: function(v){ return v === 0 ? 'TdT adds nothing' : 'TdT adds ' + v + ' base' + (v > 1 ? 's' : ''); },
      tag: function(v){ return (G && !G.wide ? 'TdT ' : 'TdT adds ') + v; },
      onInput: function(v){ st.n = v; cue.hide(true); tour.did('tdt'); PRESET = matchPreset(); redo(); },
      onEnd: function(){ say(cause.text()); } });
    function matchPreset(){ return st.n === 7 ? 'tdt' : st.trim === 2 ? 'trim' : ''; }
    var reset = el('button', 'tk2-btn vj-reset', 'Start the locus over');
    reset.type = 'button';
    reset.addEventListener('click', function(){ recordTry(); fresh(st.loc.id, true); PRESET = ''; kN.value(st.n); redo(true); say('A fresh chromosome, with the tally kept. ' + cause.text()); });

    /* ---- the first cue, the tour, "?" */
    function shortStage(){ return !!G && G.box[3] - G.foot < 230; }
    var cue = K.cue(layer, { key: 'imm-vj', get text(){ return shortStage() ? 'Tap two' : 'Tap a segment, then another'; }, side: 'below',   // on a phone on its side the slider lies right under the last row
     
      at: function(){
        if(!G) return [0, 0];
        var w = G.box[2], h = G.box[3] - G.foot, L = lay(w, h), b = L.boxes[0], to = w * (shortStage() ? 0.62 : 0.3);
        // under a segment of the lowest row, never over the segments themselves: with the locus in rows, "below the
        // first segment" would land on the row beneath it and cover the very buttons the cue asks you to tap
        L.boxes.forEach(function(x){ if(x.u.kind !== 'C' && (x.y > b.y + 1 || (Math.abs(x.y - b.y) < 1 && Math.abs(x.cx - to) < Math.abs(b.cx - to)))) b = x; });
        return [G.box[0] + b.cx + (shortStage() ? 14 : 0), G.box[1] + b.y + b.h / 2 + 4];
      } });
    var tour = K.tour({ key: 'imm-vj', label: 'Show me how', steps: [
      { id: 'pick', text: 'Tap one segment, then another. RAG holds one signal with a 12 spacer and one with a 23, and nothing else: try V to J on the heavy chain and see.', target: function(){ return hits.firstChild; } },
      { id: 'tdt', text: 'Drag how many bases TdT adds. Watch the frame: only a count that comes to a multiple of three can be read through.', target: function(){ return kN.el; } },
      { id: 'trim', text: 'Trim the ends, and the P nucleotides go: the palindrome was at the tip that was cut off.', target: function(){ return trimRow; } }],
      onClose: function(had){ if(had) try{ head.how && head.how.focus(); }catch(e){} } });
    function startTour(){ cue.hide(false); tour.start(true); }

    var ref = el('div', 'vj-ref'), refT = 0;
    function refLater(){ clearTimeout(refT); refT = setTimeout(refHtml, 160); }
    function refHtml(){
      ref.innerHTML = (S.q ? '' : '<p><button type="button" class="tk2-link" data-how>Show me how</button></p>') +
        '<h3 class="ls-title-l">What the picture shows</h3>' +
        '<p>One antigen receptor locus drawn along the DNA that unwinds from its chromosome: the V segments in teal, the D segments in amber (heavy chain only), the J segments in violet and the constant exons in gray. Beside each segment is its recombination signal, drawn as the real thing: a triangle for the block of 7, a line whose length is the spacer, and a square for the block of 9. A spacer of 12 base pairs, about one turn of the helix, is short and its blocks are hollow; one of 23, about two turns, is long and its blocks are solid. RAG, the blue protein, has one arm for each and holds nothing else. The DNA is one rope: where the locus does not fit in a row it turns round and runs back, so on every second row it is read from right to left.</p>' +
        '<p>Tap two segments and the joint runs: the DNA between them loops out and leaves as a circle carrying the signal joint, the coding ends are opened, the seam is built base by base, and the two segments are sealed together. Beside the picture the joint is read out base by base: green bases are P nucleotides, pink bases are N nucleotides, and the brackets underneath count the gene in threes.</p>' +
        '<h3 class="ls-title-l">What the model does</h3>' +
        T.dataTable(['Step', 'What the model does'], [
          ['Pair', 'the two signals are checked: one 12 and one 23, or RAG will not hold them'],
          ['Cut', 'the segments between the two go with the circle, and the circle is never copied again'],
          ['Open', 'an untrimmed end gains the mirror image of its own last ' + P.PLEN + ' bases, the P nucleotides. A trimmed end gains none, because the palindrome was at the tip that went'],
          ['Add', 'TdT adds the bases you set, at random, with no template: the N nucleotides'],
          ['Seal', 'the coding joint is kept in the chromosome; the signal joint leaves'],
          ['Read', 'every segment here is written so that an untouched joint reads through, so what the seam gained minus what trimming lost decides the frame. Only a remainder of zero can be read to the end']], 'The model, step by step') +
        '<h3 class="ls-title-l">Where the numbers come from</h3><ul class="ls-ul">' +
        '<li>The signal with its block of 7, spacer of 12 or 23 and block of 9, the 12/23 rule and the table of which signal sits where, the four steps of the joint, P and N nucleotides and what trimming does to P, and the circle that is not copied: the course notes, <i>RAG and V(D)J recombination</i>.</li>' +
        '<li>The real segment counts, from the IMGT gene database as the notes give them: heavy chain ' + P.REAL.heavy.V + ' V, ' + P.REAL.heavy.D + ' D and ' + P.REAL.heavy.J +
        ' J on chromosome 14; kappa ' + P.REAL.kappa.V + ' V and ' + P.REAL.kappa.J + ' J on chromosome 2; lambda ' + P.REAL.lambda.V + ' V and ' + P.REAL.lambda.J +
        ' J on chromosome 22. They are ranges because people differ. The handful drawn here is a small kit, so that the segments can be read: the counting problems use the real numbers.</li>' +
        '<li>TdT adding up to about 20 bases, the one joint in three that is in frame, the 5/9 of two tries, and reading a ratio of circles to cells as 2 to the power n: the course notes, <i>Receptor diversity</i> and <i>RAG and V(D)J recombination</i>.</li></ul>' +
        '<h3 class="ls-title-l">What is simplified</h3>' +
        '<p>The segment sequences here were written for this tool and are not copied from any database. Each one is written so that an untouched joint reads through, which makes the seam the only thing that decides the frame; real segments differ, so some pairs are out of frame before anything is added. The hairpin is always opened ' + P.PLEN +
        ' bases off center, and trimming takes the same number off both ends. The one in three counts the frame alone and ignores stop codons, so it is an upper limit. Allelic exclusion, the order in which the two chromosomes are tried and the timing of it all are left out.</p>' +
        '<p>"Possible" is not "present": no one carries anything like the number of different receptors that can be built. Each of us carries a sample.</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ s.close(); setTimeout(startTour, 280); } });

    /* ================================================================ the pictures a question gets */
    function segSvg(x, y, w, h, col, label){
      // a sleeve of the drawn DNA; the label is set in the page's own letters
      return pic('seg' + col, x - 6, y - h / 2 - 5, w + 12, h + 14, function(c){
        c.save(); c.shadowColor = 'rgba(38,20,84,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4; rr(c, 6, 5, w, h, h * 0.34); c.fillStyle = '#FFFFFF'; c.fill(); c.restore();
        c.save(); rr(c, 6, 5, w, h, h * 0.34); c.clip(); var g = c.createLinearGradient(0, 5, 0, 5 + h), i; g.addColorStop(0, tilt(col, 0.28)); g.addColorStop(0.2, tilt(col, 0.5)); g.addColorStop(0.45, col); g.addColorStop(1, tilt(col, -0.38)); c.fillStyle = g; c.fillRect(0, 0, w + 12, h + 14);
        c.globalAlpha = 0.18; c.strokeStyle = '#FFFFFF'; c.lineWidth = Math.max(1.4, h * 0.06); [0, Math.PI].forEach(function(ph){ c.beginPath(); for(i = 0; i <= 60; i++){ var hx = 6 + w * i / 60, hy = 5 + h / 2 + Math.sin(hx / (h * 1.1) * TAU + ph) * h * 0.3; if(i) c.lineTo(hx, hy); else c.moveTo(hx, hy); } c.stroke(); }); c.restore();
        rr(c, 6, 5, w, h, h * 0.34); c.strokeStyle = tilt(col, -0.55); c.lineWidth = Math.max(1.4, h * 0.04); c.stroke();
      }) + (label ? '<text x="' + f1(x + w / 2) + '" y="' + f1(y + 5) + '" class="vj-en" style="fill:#FFFFFF" text-anchor="middle">' + label + '</text>' : '');
    }
    function ropeSvg(x0, x1, y, amp){ return pic('rope' + f1(amp), x0, y - amp * 1.7, x1 - x0, amp * 3.4, function(c, a, b){ rope(c, even([[0, b / 2], [a, b / 2]], 30), amp); }); }
    function rssSvg(x, y, dir, sp, h, flat){
      // the signal of the picture in Explore: a 12 hollow and short, a 23 solid and long; sp 0 names no length, so both look alike
      var unit = h * 0.42, len = unit * (sp === 12 ? 1.1 : sp === 0 ? 1.6 : 2.2), fill = sp === 12 ? '#FFFFFF' : sp ? S23 : '#8C9BC4', o = '', sx = x, ex = x + dir * (unit * 0.7 + len), S = '" stroke="' + S23 + '" stroke-width="2.4" stroke-linejoin="round"';
      o += '<path d="M' + f1(sx + dir * unit * 0.5) + ' ' + f1(y) + 'H' + f1(ex) + '" stroke="#FFFFFF" stroke-width="' + f1(Math.max(5, unit * 0.36)) + '" opacity=".75"/><path d="M' + f1(sx + dir * unit * 0.7) + ' ' + f1(y) + 'H' + f1(ex) + '" stroke="' + S23 + '" stroke-width="3"/>';
      var tri = 'M' + f1(sx) + ' ' + f1(y - unit * 0.55) + 'L' + f1(sx + dir * unit * 0.75) + ' ' + f1(y) + 'L' + f1(sx) + ' ' + f1(y + unit * 0.55) + 'z', bx0 = dir > 0 ? ex : ex - unit * 0.6,
        sq = 'M' + f1(bx0) + ' ' + f1(y - unit * 0.46) + 'h' + f1(unit * 0.6) + 'v' + f1(unit * 0.92) + 'h' + f1(-unit * 0.6) + 'z';
      o += '<path d="' + tri + sq + '" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/><path d="' + tri + sq + '" fill="' + fill + S + '/>';
      if(sp) o += '<text x="' + f1(sx + dir * (unit * 0.7 + len * 0.5)) + '" y="' + f1(y - unit * 0.9) + '" class="vj-en" text-anchor="middle">' + sp + '</text>';
      return flat === false ? { o: o, len: unit * 0.7 + len + unit * 0.6 } : o;
    }
    function drawLocusQ(names, note, title){
      var o = '', w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2, n = names.length;
      var uw = clamp(w / (n + 1.5), 34, 140), gap = (w - uw * n) / Math.max(n - 1, 1), h = clamp(uw * 0.62, 24, 76);
      o += ropeSvg(G.P[0] + 6, G.P[0] + G.P[2] - 6, y, clamp(h * 0.24, 5, 13));
      names.forEach(function(nm, i){
        var x = G.x0 + i * (uw + gap);
        o += segSvg(x, y, uw, h, KINDC[nm.charAt(0)] || C.Cc, nm);
      });
      o += tx((G.x0 + G.x1) / 2, G.y0 + 14, title || 'the locus as it was inherited', 'vj-tt', 'middle');
      if(note) o += tx((G.x0 + G.x1) / 2, y + h * 1.3, note, 'vj-zs', 'middle');
      return o;
    }
    function drawSeamQ(p){
      // the two segment ends and the extra bases, with nothing named: naming them is the question
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2;
      var left = p.left, right = p.right, seam = p.seam;
      var all = (left.slice(-4) + seam + right.slice(0, 4)).split('');
      var nL = Math.min(4, left.length), nS = seam.length;
      var wid = clamp((G.x1 - G.x0 - 24) / all.length, 12, 52), x0 = cx - all.length * wid / 2, fs = clamp(wid * 0.72, 10, 30);
      var hh = clamp(wid * 1.05, 22, 54); y -= hh * 0.6;
      o += ladder(all.map(function(ch, i){ return { c: ch, t: 'seg', who: '', col: i >= nL && i < nL + nS ? '#64748B' : KINDC[(i < nL ? p.j.left : p.j.right).charAt(0)] || C.V }; }), x0, y, wid, hh);
      fs = hh; y += hh * 1.15;   // the words keep their places above and below the strands
      o += '<path d="M' + f1(x0 + nL * wid) + ' ' + f1(y + fs * 1.1) + 'v8h' + f1(nS * wid) + 'v-8" fill="none" stroke="#8798A6" stroke-width="2"/>';
      o += tx(x0 + (nL + nS / 2) * wid, y + fs * 1.1 + 26, nS + ' extra base' + (nS === 1 ? '' : 's'), 'vj-en', 'middle');
      o += tx(x0 + nL * wid / 2, y - fs * 1.15 - 18, 'end of ' + p.j.left, 'vj-zs', 'middle');
      o += tx(x0 + (nL + nS + 2) * wid, y - fs * 1.15 - 18, 'start of ' + p.j.right, 'vj-zs', 'middle');
      o += tx(cx, G.y0 + 14, 'one coding joint, read along the strand', 'vj-tt', 'middle');
      o += tx(cx, G.y1 - 10, 'a P run mirrors the end beside it; a trimmed end has none', 'vj-zs', 'middle');
      return o;
    }
    function drawRuleQ(p){
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2, w = G.x1 - G.x0;
      var h = clamp(p.ask === 'pair' ? w * 0.075 : w * 0.12, 22, 76), uw = clamp(w * 0.2, 60, 180);
      if(p.ask === 'pair'){
        // the two spacers are given in the question, so drawing them answers nothing the student is not told
        o += ropeSvg(cx - uw - w * 0.12 - 24, cx + w * 0.12 + uw + 24, y, clamp(h * 0.2, 5, 12)) + segSvg(cx - uw - w * 0.12, y, uw, h, '#64748B', 'one');
        o += rssSvg(cx - w * 0.12, y, 1, p.a, h, true);
        o += segSvg(cx + w * 0.12, y, uw, h, '#64748B', 'the other');
        o += rssSvg(cx + w * 0.12, y, -1, p.b, h, true);
        o += tx(cx, G.y0 + 14, 'RAG has hold of these two signals', 'vj-tt', 'middle');
        o += tx(cx, G.y1 - 10, 'a short line is a spacer of 12, a long one 23', 'vj-zs', 'middle');
        return o;
      }
      if(p.ask === 'read'){
        // the anatomy of one signal: the three parts are the subject of the question, the spacer length is not
        var lx = cx - w * 0.3;
        o += ropeSvg(lx - uw - 24, lx + h * 2.4 + 40, y, clamp(h * 0.2, 5, 12)) + segSvg(lx - uw, y, uw, h, '#0F766E', 'a segment');
        var used = rssSvg(lx, y, 1, 23, h * 1.2, false);
        o += used.o;
        o += tx(lx + h * 0.2, y + h * 0.95, 'block of 7', 'vj-zs', 'middle');
        o += tx(lx + used.len * 0.55, y - h * 0.8, 'the spacer', 'vj-zs', 'middle');
        o += tx(lx + used.len, y + h * 0.95, 'block of 9', 'vj-zs', 'middle');
        o += tx(cx, G.y0 + 14, 'one recombination signal, beside its segment', 'vj-tt', 'middle');
        o += tx(cx, G.y1 - 10, 'one turn of the helix is about 10.5 base pairs', 'vj-zs', 'middle');
        return o;
      }
      // whyD and kappa: the signals are drawn on the right sides, but unlabeled and all the same length, so the
      // picture shows the layout and leaves the answer to the student
      var names = p.ask === 'kappa' ? ['V', 'J', 'C'] : ['V', 'D', 'J', 'C'];
      var n = names.length, step = w / n;
      o += ropeSvg(G.P[0] + 6, G.P[0] + G.P[2] - 6, y, clamp(h * 0.2, 5, 12));
      names.forEach(function(nm, i){
        var x = G.x0 + i * step + step * 0.08, bw = step * 0.56;
        o += segSvg(x, y, bw, h, KINDC[nm] || C.Cc, nm);
        if(nm === 'V') o += rssSvg(x + bw + 2, y, 1, 0, h, true);
        if(nm === 'D'){ o += rssSvg(x + bw + 2, y, 1, 0, h, true); o += rssSvg(x - 2, y, -1, 0, h, true); }
        if(nm === 'J') o += rssSvg(x - 2, y, -1, 0, h, true);
      });
      o += tx(cx, G.y0 + 14, (p.ask === 'kappa' ? 'the kappa locus' : 'the heavy chain locus') + ': every segment has a signal', 'vj-tt', 'middle');
      o += tx(cx, G.y1 - 10, 'each spacer is 12 or 23 base pairs, and RAG takes one of each', 'vj-zs', 'middle');
      return o;
    }
    function drawLeftQ(p){
      var names = [], i;
      for(i = 1; i <= p.nv; i++) names.push('V' + i);
      for(i = 1; i <= p.nj; i++) names.push('J' + i);
      names.push('C');
      var o = drawLocusQ(names, 'the cell has joined V' + p.vi + ' to J' + p.ji, 'the locus before the joint');
      // the piece that will be removed, bracketed
      var w = G.x1 - G.x0, n = names.length, uw = clamp(w / (n + 1.5), 34, 110), gap = (w - uw * n) / Math.max(n - 1, 1);
      var a = names.indexOf('V' + p.vi), b = names.indexOf('J' + p.ji), y = (G.y0 + G.y1) / 2, h = clamp(uw * 0.62, 24, 60);
      var xa = G.x0 + a * (uw + gap) + uw, xb = G.x0 + b * (uw + gap);
      o += '<path d="M' + f1(xa) + ' ' + f1(y - h) + 'v-10H' + f1(xb) + 'v10" fill="none" stroke="' + C.stop + '" stroke-width="2.5" stroke-dasharray="6 4"/>';
      o += tx((xa + xb) / 2, y - h - 16, 'this piece leaves on the circle', 'vj-en', 'middle');
      return o;
    }
    function drawCombosQ(p){
      var o = '', cx = (G.x0 + G.x1) / 2, w = G.x1 - G.x0, rows = [['heavy chain', ['V ' + p.kit.hv, 'D ' + p.kit.hd, 'J ' + p.kit.hj], C.V],
        ['kappa', ['V ' + p.kit.kv, 'J ' + p.kit.kj], C.D], ['lambda', ['V ' + p.kit.lv, 'J ' + p.kit.lj], C.J]];
      var y0 = G.y0 + 44, gap = clamp((G.y1 - y0 - 20) / 3, 34, 170); y0 += gap * 0.32;
      rows.forEach(function(r, i){
        var y = y0 + i * gap, bw = clamp(w * 0.17, 54, 130), x = cx - (r[1].length * (bw + 8)) / 2 + 40;
        o += tx(G.x0 + 6, y + 5, r[0], 'vj-en', 'start');
        o += ropeSvg(x - 22, x + r[1].length * (bw + 8) + 14, y, clamp(gap * 0.12, 5, 11));
        r[1].forEach(function(lab, k){
          o += segSvg(x + k * (bw + 8), y, bw, clamp(gap * 0.5, 22, 64), KINDC[lab.charAt(0)], lab);
        });
      });
      o += tx(cx, G.y0 + 16, 'the kit this animal inherited', 'vj-tt', 'middle');
      o += tx(cx, G.y1 - 8, '"and" means multiply, "or" means add', 'vj-zs', 'middle');
      return o;
    }
    function drawTrecQ(p){
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2, w = G.x1 - G.x0;
      var gens = Math.min(p.n, 4), r = clamp(Math.min(w * 0.042, (G.y1 - G.y0) * 0.6 / (gens + 1) * 0.46), 9, 40), i, k;
      for(i = 0; i <= gens; i++){
        var cells = Math.pow(2, i), ys = y - (G.y1 - G.y0) * 0.3 + i * ((G.y1 - G.y0) * 0.6 / Math.max(gens, 1));
        var show = Math.min(cells, 8), step = Math.min(w / 10, r * 2.6);
        for(k = 0; k < show; k++){
          var x = cx - (show - 1) * step / 2 + k * step;
          o += pic('cell', x - r * 1.15, ys - r * 1.15, r * 2.3, r * 2.3, function(c, a){ var m = a / 2, g = c.createRadialGradient(m - r * 0.35, m - r * 0.4, r * 0.1, m, m, r); g.addColorStop(0, '#F4FBFF'); g.addColorStop(0.7, '#BCD6F2'); g.addColorStop(1, '#6E97CC');
            oval(c, m, m, r, r, g, '#2F5590', Math.max(1.5, r * 0.07)); var g2 = c.createRadialGradient(m - r * 0.2, m - r * 0.2, 1, m, m, r * 0.68); g2.addColorStop(0, '#E9DDFB'); g2.addColorStop(1, '#A78AD8'); oval(c, m, m, r * 0.68, r * 0.66, g2, '#4B2E86', Math.max(1, r * 0.04)); });
          if(k === 0) o += pic('trec', x - r * 0.62, ys - r * 0.62, r * 1.24, r * 1.24, function(c, a){ var pts = [], q; for(q = 0; q <= 40; q++) pts.push([a / 2 + Math.cos(q / 40 * TAU) * r * 0.42, a / 2 + Math.sin(q / 40 * TAU) * r * 0.42]); rope(c, pts, Math.max(2, r * 0.12)); });
        }
        if(cells > show) o += tx(cx + (show - 1) * step / 2 + r * 2.2, ys + 4, '+ ' + (cells - show) + ' more', 'vj-zs', 'start');
        o += tx(G.x0 + 4, ys + 4, i === 0 ? 'start' : i + '', 'vj-zs', 'start');
      }
      o += tx(cx, G.y0 + 14, 'one circle at the start, and it is never copied', 'vj-tt', 'middle');
      o += tx(cx, G.y1 - 8, 'every division doubles the cells, not the circles', 'vj-zs', 'middle');
      return o;
    }
    function drawFrameQ(p){
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2, w = G.x1 - G.x0;
      var n = 15, wid = clamp(w / (n + 2), 14, 50), x0 = cx - n * wid / 2, i;
      var show = [];
      for(i = 0; i < n; i++) show.push({ c: '', t: 'seg', who: '', col: i >= 6 && i < 6 + Math.min(p.extra, 4) ? '#64748B' : i < 6 ? C.V : C.J });
      o += ladder(show, x0, y - wid * 1.1, wid, wid * 0.9);
      for(i = 0; i + 3 <= n; i += 3)
        o += '<path d="M' + f1(x0 + i * wid + 2) + ' ' + f1(y + wid * 0.7 + 16) + 'v7h' + f1(3 * wid - 4) + 'v-7" fill="none" stroke="#8798A6" stroke-width="1.8"/>';
      o += tx(cx, G.y0 + 14, 'the gene is read in threes from the start of V', 'vj-tt', 'middle');
      o += tx(cx, y + wid * 1.9 + 24, p.extra + ' base' + (p.extra === 1 ? '' : 's') + ' added, ' + p.lost + ' trimmed away', 'vj-en', 'middle');
      o += tx(cx, G.y1 - 8, 'only a count that comes to a multiple of three reads through', 'vj-zs', 'middle');
      return o;
    }
    function drawQ(p){
      if(p.type === 'seam') return drawSeamQ(p);
      if(p.type === 'frame') return drawFrameQ(p);
      if(p.type === 'rule') return drawRuleQ(p);
      if(p.type === 'left') return drawLeftQ(p);
      if(p.type === 'combos') return drawCombosQ(p);
      if(p.type === 'trec' || p.type === 'tries') return drawTrecQ(p.type === 'tries' ? { n: 3 } : p);
      // 'who': the locus with its signals, which answers no question about the enzymes
      return drawLocusQ(st.loc.hasD ? ['V1', 'V2', 'D1', 'D2', 'J1', 'J2', 'C'] : ['V1', 'V2', 'J1', 'J2', 'C'],
        'the segments stay in the chromosome; the signals leave on the circle');
    }
    function qAria(p){
      if(p.type === 'seam') return 'A coding joint written out base by base: the end of one segment, the extra bases between, and the start of the next.';
      if(p.type === 'frame') return 'A gene drawn as boxes of bases with the seam marked and brackets counting it in threes.';
      if(p.type === 'rule') return 'Recombination signals drawn beside their segments, each with the length of its spacer.';
      if(p.type === 'left') return 'A locus drawn as segments in a row, with the piece that leaves on the circle bracketed.';
      if(p.type === 'combos') return 'The kit of segments this animal inherited, drawn as one row per locus.';
      if(p.type === 'trec' || p.type === 'tries') return 'Cells dividing row by row, with the one circle marked in the first cell of each row.';
      return 'A locus drawn as segments in a row with their signals.';
    }

    /* ================================================================ Test yourself */
    var Z = { type: '', cur: null, n: 0, right: 0, k: 0 }, card = el('div', 'vj-q'), det = el('div', 'ls-drill-det'), pick = null;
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
      s.done(false, 'quiz'); s.root.classList.remove('vj-done');
      s.task({ kicker: TY.label, title: p.text, todo: p.todo }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + '&amp;type=' + p.type + '">Link to this problem</a></p>';
      card.innerHTML = '';
      var form = el('form', 'vj-form'), msg = el('div', 'vj-msg'), sol = el('ol', 'vj-sol'), act = el('div', 'vj-act'), inp = null, opts2 = [], chk = null;
      msg.tabIndex = -1; form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      if(p.options){
        var ol = el('div', 'vj-opts'); ol.setAttribute('role', 'group'); ol.setAttribute('aria-label', 'Answers');
        p.options.forEach(function(o){
          var b = el('button', 'vj-ch', '<span>' + o.t + '</span>'); b.type = 'button'; b.setAttribute('data-id', o.id);
          b.addEventListener('click', function(){ if(!q.done && !b.disabled) answer(o.id, b); }); ol.appendChild(b); opts2.push(b);
        });
        form.appendChild(ol);
      } else {
        var row = el('label', 'vj-in', '<input type="text" inputmode="text" autocomplete="off" aria-label="Your answer' + (U ? ', in ' + U : '') + '"><span>' + U + '</span>');
        inp = row.querySelector('input'); form.appendChild(row);
        chk = el('button', 'tk2-btn tk2-btn-pri vj-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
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
        q.done = true; s.root.classList.add('vj-done');
        [lad.row, lad.card].forEach(function(x){ x.remove(); }); if(chk) chk.hidden = true;
        if(inp){ if(sh) inp.value = keyText(); inp.readOnly = true; inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); inp.classList.add('is-ok'); }
        opts2.forEach(function(b){ var ok = b.getAttribute('data-id') === p.answer; b.disabled = true; b.classList.toggle('is-ok', ok); b.classList.toggle('is-out', !ok); });
        Z.n++; if(q.first && !sh) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (sh ? 'The answer' : 'Right') + '</b>' +
          (p.options ? (sh ? ' is marked.' : '.') : ': ' + keyText() + (U ? ' ' + U : '') + '.') + '</span></p>';
        sol.innerHTML = p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('');
        act.innerHTML = '';
        act.appendChild(btn('Next question', 'tk2-btn-pri', function(){ newProblem(); focusTask(); }));
        act.appendChild(btn('Try this one again', 'vj-again', function(){ S.q = Z.cur = { p: p, seed: q.seed, done: false, first: null, again: true }; openQ(); focusTask(); }));
        if(Z.n > 1) act.appendChild(el('p', 'vj-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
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
    function dress(quiz){ s.root.classList.toggle('tk2-qs', quiz); [head.el, cause.el, ctl, reset].forEach(function(x){ x.hidden = quiz; }); }
    function go(m, user){
      var quiz = m === 'quiz';
      if(S.mode === m && !user) return;
      if(!quiz && S.mode === 'quiz') S.q = null;
      cue.hide(false); tour.stop(); S.mode = m; if(s.mode() !== m) s.mode(m); dress(quiz);
      if(quiz){ if(Z.cur && !Z.cur.done){ S.q = Z.cur; openQ(); } else newProblem(); }
      else { s.root.classList.remove('vj-done'); paintCtl(); layout(true); render(); cue.show(); if(FC) FC.kick(); }
      refHtml(); if(user) T.event('immunology-tool-mode', { tool: SLUG, mode: m });
    }

    K.on(s); s.detailsTitle('How it works');
    s.add('stage', stage, { mode: 'explore quiz' }); s.add('details', ref); s.add('details', det, { mode: 'quiz' }); s.add('dock', card, { mode: 'quiz' });
    s.add('about', el('div', 'vj-about', data.intro + '<h3 class="ls-title-l">' + T.esc(data.howItWorksTitle) + '</h3>' + data.howItWorks));
    pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'A mix of everything' }].concat(X.TYPES),
      onChange: function(v){ Z.type = v; newProblem(); } }, 'quiz');
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore',
      onChange: function(v){ if(v !== S.mode) go(v, true); } });
    scene.parentNode.insertBefore(reset, cause.el);
    paintCtl(); refHtml(); layout(true); render();
    var sd = /[?&]seed=(\d+)/.exec(location.search), ty = /[?&]type=([a-z0-9]+)/.exec(location.search);
    if(sd){
      if(ty && X.TYPES.some(function(t){ return t.value === ty[1]; })){ Z.type = ty[1]; pick.value(ty[1]); }
      s.mode('quiz'); S.mode = 'quiz'; dress(true); newProblem(+sd[1]);
    } else if(/^#(quiz|practice)\b/.test(location.hash)) go('quiz', false);
    else { s.mode('explore'); cue.show(); [120, 500, 1000].forEach(function(ms){ setTimeout(function(){ if(cue.active()) cue.place(); }, ms); }); }
    if(window.ResizeObserver){ var rt = 0; new ResizeObserver(function(){ cancelAnimationFrame(rt); rt = requestAnimationFrame(function(){ layout(); }); }).observe(scene); }
    window.addEventListener('resize', function(){ setTimeout(layout, 60); });
    // read by the checks, never by the page
    window.__vj = { st: function(){ return st; }, G: function(){ return G; }, q: function(){ return S.q; },
      joints: function(){ return st.joints; }, totals: totals, cause: function(){ return cause.text(); },
      preset: preset, tap: tap, trim: function(v){ st.trim = v; redo(); }, n: function(v){ st.n = v; kN.value(v); redo(); },
      problem: function(sd2, t){ Z.type = t || ''; newProblem(sd2); }, mode: function(m){ go(m, true); } };
  });
})();
