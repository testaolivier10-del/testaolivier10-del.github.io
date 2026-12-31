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
      st.loc.units.splice(pr.ai, pr.bi - pr.ai + 1, merged);
      st.joints.push({ made: made, lost: lost, left: a.n, right: b.n });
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
        g.TH = clamp(Math.round(H * 0.52), 180, 330);
        g.box = [0, 0, W, g.TH];
        g.P = [6, g.TH + 2, W - 12, H - g.TH - 8];
      }
      g.x0 = g.P[0] + 12; g.x1 = g.P[0] + g.P[2] - 12; g.y0 = g.P[1] + 14; g.y1 = g.P[1] + g.P[3] - 12;
      // the track the "bases TdT adds" knob runs along, under the chromosome
      var bx = g.box[0], by = g.box[1], bw = g.box[2], bh = g.box[3];
      g.foot = g.wide ? 60 : 56;
      g.track = [bx + 30, by + bh - g.foot + 28, bx + bw - 30, by + bh - g.foot + 28];
      return g;
    }
    function fitHeight(){
      var vw = window.innerWidth || 1024, vh = window.innerHeight || 800;
      if(vw >= 1000 && vh >= 640){ scene.style.height = ''; return; }
      var W = scene.clientWidth, want = W >= 760 ? 460 : 240 + (W > 520 ? 300 : 262);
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

    /* ---- where each unit sits on the chromosome */
    /* where every segment sits. A block has to stay wide enough to read and the gap wide enough to hold two
       signals facing each other, so on a narrow screen the chromosome runs on to a second row. */
    function lay(w, h){
      var us = st.loc.units, n = us.length, i;
      var padX = Math.max(10, w * 0.02), span = w - padX * 2;
      var per = clamp(Math.floor(span / 48), 4, n), rows = Math.ceil(n / per);
      if(rows > 1) per = Math.ceil(n / rows);
      var gap = clamp(span * (rows > 1 ? 0.05 : 0.045), 14, 44);
      var uw = (span - gap * (per - 1)) / per;
      var rowH = clamp((h * 0.56) / rows, 44, 150);
      var top = rows > 1 ? h * 0.32 : h * 0.5;
      var uh = clamp(Math.min(rowH * 0.5, uw * 1.1), 20, 58);
      var out = [];
      for(i = 0; i < n; i++){
        var r = Math.floor(i / per), k = i % per, x = padX + k * (uw + gap), y = top + r * rowH;
        out.push({ u: us[i], x: x, w: uw, y: y, h: uh, cx: x + uw / 2, gap: gap, row: r });
      }
      return { boxes: out, y: top, uh: uh, uw: uw, gap: gap, rows: rows, per: per, rowH: rowH, padX: padX, span: span };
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
    /* the last joint, read base by base: the two segments, the P runs and the N run, then the codons */
    function drawSeam(){
      var j = st.joints.length ? st.joints[st.joints.length - 1].made : null;
      var o = '', cx = (G.x0 + G.x1) / 2, top = G.y0 + 16;
      o += tx(cx, top, st.joints.length ? 'the joint, base by base' : 'no joint yet', 'vj-tt', 'middle');
      if(!j){
        o += tx(cx, top + 30, 'Tap one segment, then another.', 'vj-zs', 'middle');
        o += tx(cx, top + 52, 'RAG will hold one 12 and one 23,', 'vj-zs', 'middle');
        o += tx(cx, top + 72, 'and nothing else.', 'vj-zs', 'middle');
        o += drawTally(top + 110);
        return o;
      }
      // the bases: the end of the left segment, the seam, the start of the right segment
      // six bases of the left segment, a whole number of codons, and enough of the right one that what is left
      // over at the end is this joint's own shift, not an artifact of how much is shown
      var LEFTN = 6, RIGHTN = LEFTN - (j.lost % 3), show = [];
      j.parts.forEach(function(q){
        var sq = q.s, i;
        if(q.t === 'seg' && q.who === j.left) sq = sq.slice(-LEFTN);
        if(q.t === 'seg' && q.who === j.right) sq = sq.slice(0, RIGHTN);
        for(i = 0; i < sq.length; i++) show.push({ c: sq.charAt(i), t: q.t, who: q.who });
      });
      var n = show.length, wid = clamp((G.x1 - G.x0 - 10) / Math.max(n, 1), 9, 26), x0 = cx - n * wid / 2, y = top + 42;
      var fs = clamp(wid * 0.78, 9, 17);
      show.forEach(function(b, i){
        var col = b.t === 'p' ? C.p : b.t === 'n' ? C.n : KINDC[b.who.charAt(0)] || C.Cc;
        o += '<rect x="' + f1(x0 + i * wid + 1) + '" y="' + f1(y - fs) + '" width="' + f1(wid - 2) + '" height="' + f1(fs * 1.5) + '" rx="3" fill="' + col + '" opacity="' + (b.t === 'seg' ? '.16' : '.22') + '"/>';
        o += '<text x="' + f1(x0 + i * wid + wid / 2) + '" y="' + f1(y + fs * 0.15) + '" class="vj-base" style="font-size:' + f1(fs) + 'px;fill:' + col + '" text-anchor="middle">' + b.c + '</text>';
      });
      // what each stretch is
      var runs = [], last = null;
      show.forEach(function(b, i){
        var lab = b.t === 'seg' ? b.who : b.t === 'p' ? 'P' : 'N';
        if(!last || last.lab !== lab){ last = { lab: lab, from: i, to: i, t: b.t, who: b.who }; runs.push(last); }
        else last.to = i;
      });
      runs.forEach(function(r){
        var mid = x0 + (r.from + (r.to - r.from + 1) / 2) * wid, cnt = r.to - r.from + 1;
        var col = r.t === 'p' ? C.p : r.t === 'n' ? C.n : KINDC[r.who.charAt(0)] || C.Cc;
        o += '<path d="M' + f1(x0 + r.from * wid + 2) + ' ' + f1(y + fs * 0.8) + 'h' + f1(cnt * wid - 4) + '" stroke="' + col + '" stroke-width="2.5" opacity=".8"/>';
        o += '<text x="' + f1(mid) + '" y="' + f1(y + fs * 0.8 + 16) + '" class="vj-en" style="fill:' + col + '" text-anchor="middle">' +
          (r.t === 'seg' ? r.who : r.lab + ' x ' + cnt) + '</text>';
      });
      // the codons, counted from the left segment's own frame
      var cy = y + fs * 0.8 + 38, i2;
      for(i2 = 0; i2 + 3 <= n; i2 += 3)
        o += '<path d="M' + f1(x0 + i2 * wid + 2) + ' ' + f1(cy) + 'v6h' + f1(3 * wid - 4) + 'v-6" fill="none" stroke="#8798A6" stroke-width="1.6"/>';
      var leftOver = n % 3;
      if(leftOver) o += '<rect x="' + f1(x0 + (n - leftOver) * wid + 2) + '" y="' + f1(cy) + '" width="' + f1(leftOver * wid - 4) + '" height="8" rx="2" fill="' + C.stop + '" opacity=".5"/>';
      o += tx(cx, cy + 26, leftOver ? 'read in threes: ' + leftOver + ' over at this joint' : 'read in threes: nothing over at this joint', 'vj-zs', 'middle');
      // the verdict for the gene as it stands
      var t = totals(), fin = finishedUnit();
      var vy = cy + 54;
      o += '<rect x="' + f1(G.x0 + 6) + '" y="' + f1(vy - 20) + '" width="' + f1(G.x1 - G.x0 - 12) + '" height="46" rx="12" fill="' +
        (t.shift === 0 ? C.ok : C.stop) + '" opacity=".12"/>';
      o += tx(cx, vy, G.wide ? 'the gene so far: ' + t.extra + ' bases gained, ' + t.lost + ' lost, and ' + (t.extra - t.lost) + ' divided by 3 leaves ' + t.shift :
        t.extra + ' gained, ' + t.lost + ' lost: ' + (t.extra - t.lost) + ' over 3 leaves ' + t.shift, 'vj-en', 'middle');
      o += tx(cx, vy + 20, t.shift === 0 ? (fin ? 'in frame: this gene can be read through' : 'in frame so far') :
        'out of frame by ' + t.shift + (fin ? ': this gene cannot be read through' : ' so far'), 'vj-tt', 'middle');
      o += drawTally(vy + 54);
      return o;
    }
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

    /* ================================================================ the locus, drawn live */
    var clk = 0, INK = '#1F2A33', PAPER = '#FFFFFF', FONT = 'sans-serif';
    function themeIn(){ var cs = getComputedStyle(scene); INK = (cs.getPropertyValue('--vj-ink') || INK).trim(); PAPER = (cs.getPropertyValue('--vj-paper') || PAPER).trim(); FONT = cs.fontFamily || FONT; }
    /* a recombination signal: a block of 7, a spacer of 12 or 23, a block of 9 */
    /* a recombination signal drawn into the room it has: a block of 7 against the segment, a spacer whose length
       is 12 or 23, and a block of 9 at the far end. room is half the gap between two segments. */
    function rss(c, x, y, dir, sp, h, room){
      var head = clamp(h * 0.26, 5, 11), box = head * 0.8;
      var len = clamp((room - head - box) * (sp === 12 ? 0.42 : 0.95), 3, room);
      var col = sp === 12 ? '#7C8EA0' : '#36506A';
      c.save(); c.translate(x, y); c.scale(dir, 1);
      c.fillStyle = col;
      c.beginPath(); c.moveTo(0, -head * 0.62); c.lineTo(head, 0); c.lineTo(0, head * 0.62); c.closePath(); c.fill();
      c.strokeStyle = col; c.lineWidth = Math.max(1.8, head * 0.34);
      c.beginPath(); c.moveTo(head, 0); c.lineTo(head + len, 0); c.stroke();
      c.fillRect(head + len, -box * 0.55, box, box * 1.1);
      c.restore();
      return head + len + box;
    }
    function block(c, b, picked, hot){
      var u = b.u, col = KINDC[u.kind] || C.Cc, r = Math.min(8, b.h * 0.3);
      c.save();
      var g = c.createLinearGradient(0, b.y - b.h / 2, 0, b.y + b.h / 2);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.25, col); g.addColorStop(1, col);
      c.globalAlpha = u.kind === 'C' ? 0.75 : 1;
      c.fillStyle = g;
      if(c.roundRect){ c.beginPath(); c.roundRect(b.x, b.y - b.h / 2, b.w, b.h, r); c.fill(); }
      else c.fillRect(b.x, b.y - b.h / 2, b.w, b.h);
      c.globalAlpha = 1;
      if(picked || hot){
        c.strokeStyle = picked ? C.rag : INK; c.lineWidth = picked ? 4 : 2;
        if(c.roundRect){ c.beginPath(); c.roundRect(b.x - 3, b.y - b.h / 2 - 3, b.w + 6, b.h + 6, r + 3); c.stroke(); }
      }
      c.fillStyle = '#FFFFFF'; c.font = '900 ' + clamp(b.h * 0.42, 9, 15) + 'px ' + FONT;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      var label = u.names ? (u.names.length > 2 ? u.names[0] + '..' + u.names[u.names.length - 1] : u.names.join('')) : u.n;
      c.fillText(label, b.x + b.w / 2, b.y);
      c.restore();
    }
    var FC = FX.canvas(field, { cls: 'vj-fc', step: function(dt){ clk += dt * 0.6; },
      draw: function(c, w, h, tt, dt){
        if(!G || G.plain || !w || !h) return;
        var still = K.reduced(), i;
        if(!still) clk += dt * 0.6;
        var L = lay(w, h), boxes = L.boxes;
        var now = performance.now ? performance.now() : Date.now();
        var ph = st.anim ? clamp((now - st.animAt) / (still ? 1 : 2200), 0, 1) : 1;
        if(st.anim && ph >= 1){ st.anim = 0; if(!S.q) paintCause(); }   // the result line waits for the joint to be built (rule 14)
        if(st.anim && !still) FC.kick();
        // ---- the chromosome this stretch was cut out of, with the zoom lines down to the locus
        if(L.rows === 1 && L.y - L.uh > 78 && w > 420){
          var kx = w * 0.82, ky = 50, kh = clamp(L.uh * 1.5, 30, 62), kw = clamp(kh * 0.3, 8, 18);
          c.save();
          c.fillStyle = '#C3D2DC'; c.strokeStyle = '#9FB2C0'; c.lineWidth = 1.6;
          [-1, 1].forEach(function(sgn){
            c.beginPath();
            c.moveTo(kx + sgn * kw * 0.2, ky);
            c.quadraticCurveTo(kx + sgn * kw * 1.1, ky - kh * 0.55, kx + sgn * kw * 0.75, ky - kh * 0.78);
            c.quadraticCurveTo(kx + sgn * kw * 0.1, ky - kh * 0.4, kx + sgn * kw * 0.2, ky);
            c.quadraticCurveTo(kx + sgn * kw * 1.1, ky + kh * 0.55, kx + sgn * kw * 0.75, ky + kh * 0.78);
            c.quadraticCurveTo(kx + sgn * kw * 0.1, ky + kh * 0.4, kx + sgn * kw * 0.2, ky);
            c.fill(); c.stroke();
          });
          c.fillStyle = INK; c.globalAlpha = 0.8; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.font = '800 ' + clamp(kh * 0.22, 9, 12) + 'px ' + FONT;
          c.fillText('chromosome ' + st.loc.chrom, kx, ky + kh * 0.95);
          // the two lines that say: this band is that stretch, magnified
          c.strokeStyle = '#A9BCC9'; c.lineWidth = 1.4; c.setLineDash([4, 4]); c.globalAlpha = 0.9;
          c.beginPath();
          c.moveTo(kx - kw * 0.8, ky + kh * 0.2); c.lineTo(10, L.y - L.uh * 0.8);
          c.moveTo(kx + kw * 0.8, ky + kh * 0.2); c.lineTo(w - 10, L.y - L.uh * 0.8);
          c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
          c.restore();
        }
        // ---- the chromosome the locus sits on, one band per row
        for(var rI = 0; rI < L.rows; rI++){
          var ry = L.y + rI * L.rowH;
          c.fillStyle = '#E3EAF0'; c.strokeStyle = '#B6C6D2'; c.lineWidth = 2;
          if(c.roundRect){ c.beginPath(); c.roundRect(6, ry - L.uh * 0.78, w - 12, L.uh * 1.56, L.uh * 0.6); c.fill(); c.stroke(); }
          c.strokeStyle = 'rgba(120,150,170,.35)'; c.lineWidth = 1.4;
          for(i = 0; i < 40; i++){ var hx = 10 + i * (w - 20) / 40; c.beginPath(); c.moveTo(hx, ry - L.uh * 0.6); c.lineTo(hx + 5, ry + L.uh * 0.6); c.stroke(); }
          if(rI){ // the chromosome runs on from the row above
            c.strokeStyle = '#B6C6D2'; c.lineWidth = 2.4; c.setLineDash([5, 5]);
            c.beginPath(); c.moveTo(w - 12, ry - L.rowH + L.uh * 0.78); c.lineTo(w - 12, ry - L.uh * 1.3);
            c.lineTo(12, ry - L.uh * 1.3); c.lineTo(12, ry - L.uh * 0.78); c.stroke(); c.setLineDash([]);
          }
        }
        // ---- each segment, with its signal facing the way it joins
        var room = L.gap / 2 - 2;
        boxes.forEach(function(b){
          var u = b.u, roomR = Math.min(room, w - 8 - (b.x + b.w + 2)), roomL = Math.min(room, b.x - 2 - 8);
          if(u.rssRight && roomR > 7) rss(c, b.x + b.w + 2, b.y, 1, u.rssRight, b.h, roomR);
          if(u.rssLeft && roomL > 7) rss(c, b.x - 2, b.y, -1, u.rssLeft, b.h, roomL);
          block(c, b, st.pick === u.n, false);
        });
        // every spacer named with its length: the ones pointing right under the line, the ones pointing left above it
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + clamp(L.uh * 0.3, 8.5, 12) + 'px ' + FONT;
        if(L.gap >= 22) boxes.forEach(function(b){
          var u = b.u, below = b.y + b.h * 0.62 + 9, above = b.y - b.h * 0.62 - 9;
          if(u.rssRight){ c.fillStyle = u.rssRight === 12 ? '#5E7183' : '#36506A'; c.fillText(String(u.rssRight), b.x + b.w + 2 + room * 0.55, below); }
          if(u.rssLeft){ c.fillStyle = u.rssLeft === 12 ? '#5E7183' : '#36506A'; c.fillText(String(u.rssLeft), b.x - 2 - room * 0.55, above); }
        });
        // ---- the joint as it happens
        if(st.joints.length){
          var j = st.joints[st.joints.length - 1];
          var merged = null;
          boxes.forEach(function(b){ if((b.u.names || []).indexOf(j.left) >= 0) merged = b; });
          if(merged){
            // RAG holding the seam, fading as the joint finishes
            var a = st.anim ? 1 - ease(clamp((ph - 0.5) * 2, 0, 1)) : 0;
            if(a > 0.02){
              c.globalAlpha = a; c.fillStyle = C.rag;
              [0, 1].forEach(function(k){
                c.beginPath(); c.arc(merged.x + merged.w / 2 + (k ? 14 : -14), merged.y - merged.h * 1.1, merged.h * 0.42, 0, 7); c.fill();
              });
              c.fillStyle = '#FFFFFF'; c.font = '900 ' + clamp(merged.h * 0.34, 9, 13) + 'px ' + FONT;
              c.fillText('RAG', merged.x + merged.w / 2, merged.y - merged.h * 1.1);
              c.globalAlpha = 1;
            }
            // the circle with the signal joint on it, floating away
            var cp = st.anim ? ease(clamp((ph - 0.35) / 0.65, 0, 1)) : 1;
            if(j.lost.length || true){
              var cxx = merged.x + merged.w / 2 + cp * w * 0.22, cyy = merged.y - merged.h * (1.6 + cp * 2.4);
              c.globalAlpha = clamp(1 - cp * 0.75, 0, 1);
              c.strokeStyle = C.dna; c.lineWidth = Math.max(3, merged.h * 0.2);
              c.beginPath(); c.arc(cxx, cyy, merged.h * 0.62, 0, 7); c.stroke();
              c.fillStyle = '#4B6377';
              c.beginPath(); c.arc(cxx + merged.h * 0.62, cyy, merged.h * 0.16, 0, 7); c.fill();
              c.globalAlpha = 1;
            }
            // the seam itself, drawn on the chromosome where the two segments met
            var seam = j.made.seam, sx = merged.x + merged.w / 2, sy = merged.y + merged.h * 0.9 + 6;
            if(seam.length){
              var bw2 = clamp(merged.h * 0.42, 8, 16), tot = seam.length * bw2, sx0 = clamp(sx - tot / 2, 4, w - tot - 4);
              for(i = 0; i < seam.length; i++){
                var isP = i < j.made.pL.length || i >= j.made.pL.length + j.made.n.length;
                var show = !st.anim || ph > 0.55 + 0.4 * (i / Math.max(1, seam.length));
                if(!show) continue;
                c.fillStyle = isP ? C.p : C.n; c.globalAlpha = 0.9;
                if(c.roundRect){ c.beginPath(); c.roundRect(sx0 + i * bw2 + 1, sy, bw2 - 2, bw2 * 1.2, 3); c.fill(); }
                c.globalAlpha = 1; c.fillStyle = '#FFFFFF'; c.font = '900 ' + clamp(bw2 * 0.78, 8, 13) + 'px ' + FONT;
                c.fillText(seam.charAt(i), sx0 + i * bw2 + bw2 / 2, sy + bw2 * 0.64);
              }
              c.fillStyle = INK; c.globalAlpha = 0.8; c.font = '800 ' + clamp(merged.h * 0.3, 9, 12) + 'px ' + FONT;
              c.fillText('the seam', sx0 + tot / 2, sy + bw2 * 1.2 + 11); c.globalAlpha = 1;
            }
          }
        }
        // ---- one signal drawn big, with its three parts named, in the room under the chromosome
        var ly = h - 34, lw = clamp(w * 0.42, 150, 330);
        if(L.rows === 1 && h - (L.y + L.uh) > 56 && w > 330){
          var lx = 16, hh = clamp(L.uh * 0.6, 14, 26);
          c.fillStyle = '#C7D4DD';
          if(c.roundRect){ c.beginPath(); c.roundRect(lx, ly - hh * 0.6, lw * 0.2, hh * 1.2, 5); c.fill(); }
          c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + clamp(hh * 0.52, 8.5, 12) + 'px ' + FONT;
          c.fillText('a segment', lx + lw * 0.1, ly);
          var used = rss(c, lx + lw * 0.2 + 3, ly, 1, 23, hh * 1.6, lw * 0.62);
          c.globalAlpha = 0.85; c.font = '700 ' + clamp(hh * 0.46, 8, 11) + 'px ' + FONT;
          c.fillText('block of 7', lx + lw * 0.2 + 10, ly + hh * 1.1);
          c.fillText('spacer: 12 or 23', lx + lw * 0.2 + used * 0.55, ly - hh * 1.05);
          c.fillText('block of 9', lx + lw * 0.2 + used, ly + hh * 1.1);
          c.globalAlpha = 1;
        }
        // ---- the name of the locus
        c.textAlign = 'left'; c.fillStyle = INK; c.font = '900 ' + clamp(L.uh * 0.42, 10, 15) + 'px ' + FONT;
        c.textBaseline = 'middle';
        c.fillText(st.loc.label + ', chromosome ' + st.loc.chrom, 10, 14);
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
    var cue = K.cue(layer, { key: 'imm-vj', text: 'Tap a segment, then another', side: 'below',
      at: function(){
        if(!G) return [0, 0];
        var w = G.box[2], h = G.box[3] - G.foot, L = lay(w, h), b = L.boxes[0], low = 0;
        // under the lowest row, never over the segments themselves: on a narrow screen the locus wraps and "below the
        // first segment" used to land on the row beneath it, covering the very buttons the cue asks you to tap
        L.boxes.forEach(function(x){ low = Math.max(low, x.y + x.h); });
        return [G.box[0] + b.cx, G.box[1] + low + 2];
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
        '<p>One antigen receptor locus drawn along a chromosome: the V segments in teal, the D segments in amber (heavy chain only), the J segments in violet and the constant exons in gray. Beside each segment is its recombination signal, drawn as the real thing: a triangle for the block of 7, a line whose length is the spacer, and a square for the block of 9. A short line is a spacer of 12 base pairs, about one turn of the helix; a long one is 23, about two turns. RAG holds one of each, and nothing else.</p>' +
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
      var o = '<rect x="' + f1(x) + '" y="' + f1(y - h / 2) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + f1(Math.min(8, h * 0.3)) + '" fill="' + col + '"/>';
      if(label) o += '<text x="' + f1(x + w / 2) + '" y="' + f1(y + h * 0.17) + '" class="vj-en" style="fill:#FFFFFF" text-anchor="middle">' + label + '</text>';
      return o;
    }
    function rssSvg(x, y, dir, sp, h, flat){
      var unit = h * 0.42, len = unit * (sp === 12 ? 1.1 : sp === 0 ? 1.6 : 2.2), col = sp === 12 ? '#7C8EA0' : '#4B6377', o = '';
      var sx = x, ex = x + dir * (unit * 0.7 + len);
      o += '<path d="M' + f1(sx) + ' ' + f1(y - unit * 0.5) + 'L' + f1(sx + dir * unit * 0.7) + ' ' + f1(y) + 'L' + f1(sx) + ' ' + f1(y + unit * 0.5) + 'z" fill="' + col + '"/>';
      o += '<path d="M' + f1(sx + dir * unit * 0.7) + ' ' + f1(y) + 'H' + f1(ex) + '" stroke="' + col + '" stroke-width="' + f1(Math.max(2, unit * 0.2)) + '"/>';
      o += '<rect x="' + f1(dir > 0 ? ex : ex - unit * 0.6) + '" y="' + f1(y - unit * 0.42) + '" width="' + f1(unit * 0.6) + '" height="' + f1(unit * 0.84) + '" fill="' + col + '"/>';
      if(sp) o += '<text x="' + f1(sx + dir * (unit * 0.7 + len * 0.5)) + '" y="' + f1(y - unit * 0.7) + '" class="vj-zs" text-anchor="middle">' + sp + '</text>';
      return flat === false ? { o: o, len: unit * 0.7 + len + unit * 0.6 } : o;
    }
    function drawLocusQ(names, note, title){
      var o = '', w = G.x1 - G.x0, y = (G.y0 + G.y1) / 2, n = names.length;
      var uw = clamp(w / (n + 1.5), 34, 140), gap = (w - uw * n) / Math.max(n - 1, 1), h = clamp(uw * 0.62, 24, 76);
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
      all.forEach(function(ch, i){
        var isSeam = i >= nL && i < nL + nS;
        o += '<rect x="' + f1(x0 + i * wid + 1) + '" y="' + f1(y - fs) + '" width="' + f1(wid - 2) + '" height="' + f1(fs * 1.7) + '" rx="4" fill="' +
          (isSeam ? '#8798A6' : C.V) + '" opacity="' + (isSeam ? '.3' : '.18') + '"/>';
        o += '<text x="' + f1(x0 + i * wid + wid / 2) + '" y="' + f1(y + fs * 0.3) + '" class="vj-base" style="font-size:' + f1(fs) + 'px" text-anchor="middle">' + ch + '</text>';
      });
      o += '<path d="M' + f1(x0 + nL * wid) + ' ' + f1(y + fs * 1.1) + 'v8h' + f1(nS * wid) + 'v-8" fill="none" stroke="#8798A6" stroke-width="2"/>';
      o += tx(x0 + (nL + nS / 2) * wid, y + fs * 1.1 + 26, nS + ' extra base' + (nS === 1 ? '' : 's'), 'vj-en', 'middle');
      o += tx(x0 + nL * wid / 2, y - fs * 1.4, 'end of ' + p.j.left, 'vj-zs', 'middle');
      o += tx(x0 + (nL + nS + 2) * wid, y - fs * 1.4, 'start of ' + p.j.right, 'vj-zs', 'middle');
      o += tx(cx, G.y0 + 14, 'one coding joint, read along the strand', 'vj-tt', 'middle');
      o += tx(cx, G.y1 - 10, 'a P run mirrors the end beside it; a trimmed end has none', 'vj-zs', 'middle');
      return o;
    }
    function drawRuleQ(p){
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2, w = G.x1 - G.x0;
      var h = clamp(w * 0.12, 26, 76), uw = clamp(w * 0.2, 60, 180);
      if(p.ask === 'pair'){
        // the two spacers are given in the question, so drawing them answers nothing the student is not told
        o += segSvg(cx - uw - w * 0.12, y, uw, h, '#64748B', 'one');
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
        o += segSvg(lx - uw, y, uw, h, '#0F766E', 'a segment');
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
      var y0 = G.y0 + 44, gap = clamp((G.y1 - y0 - 20) / 3, 34, 86);
      rows.forEach(function(r, i){
        var y = y0 + i * gap, bw = clamp(w * 0.17, 54, 130), x = cx - (r[1].length * (bw + 8)) / 2 + 40;
        o += tx(G.x0 + 6, y + 5, r[0], 'vj-en', 'start');
        r[1].forEach(function(lab, k){
          o += segSvg(x + k * (bw + 8), y, bw, clamp(gap * 0.5, 20, 40), r[2], lab);
        });
      });
      o += tx(cx, G.y0 + 16, 'the kit this animal inherited', 'vj-tt', 'middle');
      o += tx(cx, G.y1 - 8, '"and" means multiply, "or" means add', 'vj-zs', 'middle');
      return o;
    }
    function drawTrecQ(p){
      var o = '', cx = (G.x0 + G.x1) / 2, y = (G.y0 + G.y1) / 2, w = G.x1 - G.x0;
      var gens = Math.min(p.n, 4), r = clamp(w * 0.035, 9, 26), i, k;
      for(i = 0; i <= gens; i++){
        var cells = Math.pow(2, i), ys = y - (G.y1 - G.y0) * 0.22 + i * ((G.y1 - G.y0) * 0.44 / Math.max(gens, 1));
        var show = Math.min(cells, 8), step = Math.min(w / 10, r * 2.6);
        for(k = 0; k < show; k++){
          var x = cx - (show - 1) * step / 2 + k * step;
          o += '<circle cx="' + f1(x) + '" cy="' + f1(ys) + '" r="' + f1(r) + '" fill="#D9E6EF" stroke="#8FB7C4" stroke-width="2"/>';
          if(k === 0) o += '<circle cx="' + f1(x) + '" cy="' + f1(ys) + '" r="' + f1(r * 0.45) + '" fill="none" stroke="' + C.rag + '" stroke-width="3"/>';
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
      for(i = 0; i < n; i++){
        var isSeam = i >= 6 && i < 6 + Math.min(p.extra, 4);
        o += '<rect x="' + f1(x0 + i * wid + 1) + '" y="' + f1(y - wid * 0.7) + '" width="' + f1(wid - 2) + '" height="' + f1(wid * 1.4) + '" rx="3" fill="' +
          (isSeam ? '#8798A6' : i < 6 ? C.V : C.J) + '" opacity="' + (isSeam ? '.45' : '.2') + '"/>';
      }
      for(i = 0; i + 3 <= n; i += 3)
        o += '<path d="M' + f1(x0 + i * wid + 2) + ' ' + f1(y + wid * 0.8) + 'v7h' + f1(3 * wid - 4) + 'v-7" fill="none" stroke="#8798A6" stroke-width="1.8"/>';
      o += tx(cx, G.y0 + 14, 'the gene is read in threes from the start of V', 'vj-tt', 'middle');
      o += tx(cx, y + wid * 1.9 + 16, p.extra + ' base' + (p.extra === 1 ? '' : 's') + ' added, ' + p.lost + ' trimmed away', 'vj-en', 'middle');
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
