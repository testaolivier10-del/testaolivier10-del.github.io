/* Evidence builder trainer page, tools v2 (docs/tools-v2-appsych-evidence-builder-brief.md; standard
   docs/tools-v2-standard.md). OWNED BY THIS TOOL ONLY. Mounts into #app with ApPsychTools.kit2 (psy-tools.js): Explore
   is this tool's own desk on the shared kit (assets/course/tool-kit2.js), full width; Test yourself is the step drill
   (record ids evidence-builder:<context>:<step>, ?seed= and #quiz; each problem deals three of the question's five
   sources, p.built). The model is ApPsychMath.evidenceBuilder; the content psychology/data/tools/evidence-builder.json.

   Explore, one screen (the EBQ): a desk with the question and three sources (title, a small graph, the finding as a
   card), the claim pinned on a board, two evidence slots and a cup of concept cards. Drag a finding onto a slot (or
   press it, then the slot), then a concept card onto the slot's link. A string runs from the source to the slot: pulled
   tight when the evidence is strong (a cited result that backs the claim) and the concept explains it, slack otherwise,
   with the reason in words under each piece (no source named, a method detail, the same source twice, a research word
   or the topic as the concept, the same concept twice). The answer a reader would see writes itself in the slots.
   Nothing is scored here: the words describe each piece. */
(function(){
  'use strict';
  var T = window.ApPsychTools, M = window.ApPsychMath;
  if(!T || !M || !M.evidenceBuilder || M.evidenceBuilder.stub) return;
  var E = M.evidenceBuilder, esc = T.esc;
  var STEP_SRC = { evB: 'b', conB: 'b', linkB: 'b', evC: 'c', conC: 'c', linkC: 'c' };
  function cap(t){ t = String(t); return t.charAt(0).toUpperCase() + t.slice(1); }
  function phone(){ return (window.innerWidth || 1280) <= 640; }

  /* ------------------------------------------------------------ a source */
  function graphSvg(s, nm, ph){
    var W = ph ? 340 : 400, H = ph ? 220 : 228, L = 46, R = W - 14, top = 26, bot = H - 40, out = [], label;
    if(nm.kind === 'means'){
      var max = s.max || T.niceMax(Math.max.apply(null, nm.means) * 1.15), step = T.niceStep(max, 5), y = function(v){ return bot - v / max * (bot - top); };
      for(var v = 0; v <= max + 1e-9; v += step) out.push('<line class="eb-grid" x1="' + L + '" x2="' + R + '" y1="' + y(v).toFixed(1) + '" y2="' + y(v).toFixed(1) + '"/><text class="eb-tk" x="' + (L - 6) + '" y="' + (y(v) + 4).toFixed(1) + '" text-anchor="end">' + M.fmt(v, 4) + '</text>');
      var n = s.groups.length, slot = (R - L) / n, bw = Math.min(64, slot * 0.55);
      nm.means.forEach(function(m, i){
        var x = L + slot * i + slot / 2;
        out.push('<rect class="eb-bar eb-g' + i + '" x="' + (x - bw / 2).toFixed(1) + '" y="' + y(m).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (bot - y(m)).toFixed(1) + '" rx="3"/>');
        out.push('<text class="eb-val" x="' + x.toFixed(1) + '" y="' + (y(m) - 6).toFixed(1) + '" text-anchor="middle">' + M.fixed(m, nm.dec) + '</text><text class="eb-cat" x="' + x.toFixed(1) + '" y="' + (bot + 17) + '" text-anchor="middle">' + esc(s.groups[i].label) + '</text>');
      });
      out.push('<line class="eb-axis" x1="' + L + '" x2="' + R + '" y1="' + bot + '" y2="' + bot + '"/><line class="eb-axis" x1="' + L + '" x2="' + L + '" y1="' + top + '" y2="' + bot + '"/><text class="eb-axl" x="' + L + '" y="' + (top - 12) + '">' + esc(s.axis) + '</text>');
      label = 'Bar graph, ' + s.axis + ': ' + s.groups.map(function(g, i){ return g.label + ' ' + M.fixed(nm.means[i], nm.dec); }).join(', ') + '.';
    } else {
      var X = s.x, Y = s.y, sx = function(v){ return L + (v - X.range[0]) / (X.range[1] - X.range[0]) * (R - L); }, sy = function(v){ return bot - (v - Y.range[0]) / (Y.range[1] - Y.range[0]) * (bot - top); };
      var xs = T.niceStep(X.range[1] - X.range[0], 4), ys = T.niceStep(Y.range[1] - Y.range[0], 4);
      for(var gx = Math.ceil(X.range[0] / xs) * xs; gx <= X.range[1] + 1e-9; gx += xs) out.push('<line class="eb-grid" x1="' + sx(gx).toFixed(1) + '" x2="' + sx(gx).toFixed(1) + '" y1="' + top + '" y2="' + bot + '"/><text class="eb-tk" x="' + sx(gx).toFixed(1) + '" y="' + (bot + 15) + '" text-anchor="middle">' + M.fmt(gx, 4) + '</text>');
      for(var gy = Math.ceil(Y.range[0] / ys) * ys; gy <= Y.range[1] + 1e-9; gy += ys) out.push('<line class="eb-grid" x1="' + L + '" x2="' + R + '" y1="' + sy(gy).toFixed(1) + '" y2="' + sy(gy).toFixed(1) + '"/><text class="eb-tk" x="' + (L - 6) + '" y="' + (sy(gy) + 4).toFixed(1) + '" text-anchor="end">' + M.fmt(gy, 4) + '</text>');
      nm.points.forEach(function(q){ out.push('<circle class="eb-pt" cx="' + sx(q[0]).toFixed(1) + '" cy="' + sy(q[1]).toFixed(1) + '" r="3.6"/>'); });
      var f = function(x){ return nm.intercept + nm.slope * x; }, x0 = X.range[0], x1 = X.range[1];
      var cl = function(x){ var yv = f(x); if(yv > Y.range[1]) return (Y.range[1] - nm.intercept) / nm.slope; if(yv < Y.range[0]) return (Y.range[0] - nm.intercept) / nm.slope; return x; };
      x0 = cl(x0); x1 = cl(x1);
      out.push('<line class="eb-trend" x1="' + sx(x0).toFixed(1) + '" y1="' + sy(f(x0)).toFixed(1) + '" x2="' + sx(x1).toFixed(1) + '" y2="' + sy(f(x1)).toFixed(1) + '"/>');
      out.push('<line class="eb-axis" x1="' + L + '" x2="' + R + '" y1="' + bot + '" y2="' + bot + '"/><line class="eb-axis" x1="' + L + '" x2="' + L + '" y1="' + top + '" y2="' + bot + '"/>');
      out.push('<text class="eb-axl" x="' + L + '" y="' + (top - 12) + '">' + esc(Y.axis) + '</text><text class="eb-axl" x="' + R + '" y="' + (bot + 32) + '" text-anchor="end">' + esc(X.axis) + '</text><text class="eb-sig" x="' + (R - 4) + '" y="' + (top + 14) + '" text-anchor="end">r = ' + E.rtxt(nm.r2).replace(/<[^>]+>/g, '') + '</text>');
      label = 'Scatterplot of ' + Y.axis + ' against ' + X.axis + ', ' + s.n + ' participants, with a line of best fit; r = ' + E.rtxt(nm.r2) + ', ' + nm.describe + '.';
    }
    return '<svg class="eb-graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + out.join('') + '</svg>';
  }
  function sourceHtml(ctx, nums, k, o){
    var s = ctx.sources[k];
    return '<article class="eb-src" data-src="' + k + '" aria-label="Source ' + (k + 1) + ': ' + esc(s.title) + '">' +
      '<header class="eb-head"><p class="eb-kicker">Source ' + (k + 1) + ' · invented study for practice</p><h3 class="eb-title">' + esc(s.title) + '</h3></header>' +
      // Explore folds a source the student has already read, so its Results and chart come first (pass 3).
      (o && o.fold ? '<details class="eb-fold"' + (o.open ? ' open' : '') + '><summary>Introduction, participants and method</summary>' : '') +
      '<section class="eb-sec"><h4>Introduction</h4><p>' + s.intro + '</p></section>' +
      '<section class="eb-sec"><h4>Participants</h4><p><span class="eb-det">' + s.participants + '</span></p></section>' +
      '<section class="eb-sec"><h4>Method</h4><p>' + s.method + '</p></section>' +
      (o && o.fold ? '</details>' : '') +
      '<section class="eb-sec"><h4>Results</h4><p><span class="eb-res">' + E.result(ctx, nums, k) + '</span></p><figure class="eb-figure">' + graphSvg(s, nums[k], o && o.phone) + '</figure></section></article>';
  }

  /* ================================================================ tools v2 Explore */
  function r1(x){ return Math.round(x * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  var MEAS = null;
  function tw(t, size){ try{ if(!MEAS) MEAS = document.createElement('canvas').getContext('2d'); MEAS.font = '700 ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif'); return MEAS.measureText(String(t)).width; }catch(e){ return String(t).length * size * 0.56; } }
  function wd(t, size){ return Math.max(tw(t, size), String(t).length * size * 0.56); }
  function fit(t, size, w){ t = String(t); if(wd(t, size) <= w) return t; while(t.length > 3 && wd(t + '…', size) > w) t = t.slice(0, -1); return t.replace(/\s+$/, '') + '…'; }
  function miniGraph(s, nm){
    var W = (window.innerWidth || 1280) <= 699 ? 300 : 220, H = 64, L = 6, R = W - 6, top = 18, bot = H - 15, out = [];
    if(nm.kind === 'means'){
      var n = s.groups.length, slot = (R - L) / n;
      /* a group name wider than its slot goes on two lines (the graph grows a 22 px row), never under its neighbor's */
      var lines = s.groups.map(function(g){ var t = String(g.label); if(wd(t, 11.5) <= slot - 8) return [t];
        var w = t.split(' '), best = null; for(var c = 1; c < w.length; c++){ var a = w.slice(0, c).join(' '), b = w.slice(c).join(' '), m = Math.max(wd(a, 11.5), wd(b, 11.5)); if(!best || m < best.m) best = { a: a, b: b, m: m }; }
        return best ? [fit(best.a, 11.5, slot - 8), fit(best.b, 11.5, slot - 8)] : [fit(t, 11.5, slot - 8)]; });
      var two = lines.some(function(l){ return l.length > 1; }); if(two){ H += 22; }
      var max = s.max || T.niceMax(Math.max.apply(null, nm.means) * 1.15), bw = Math.min(46, slot * 0.5);
      nm.means.forEach(function(m, i){ var x = L + slot * i + slot / 2, y = bot - (bot - top) * m / max, ly = bot + 11;
        out.push('<rect class="eb2-bar is-g' + Math.min(i, 1) + '" x="' + r1(x - bw / 2) + '" y="' + r1(y) + '" width="' + r1(bw) + '" height="' + r1(bot - y) + '" rx="2"/><text class="eb2-gv" x="' + r1(x) + '" y="' + r1(y - 4) + '" text-anchor="middle">' + M.fixed(m, nm.dec) + '</text>' +
          lines[i].map(function(t, j){ return '<text class="eb2-gl" x="' + r1(x) + '" y="' + (ly + 22 * j) + '" text-anchor="middle">' + esc(t) + '</text>'; }).join('')); });
    } else {
      var X = s.x, Y = s.y; nm.points.forEach(function(q){ out.push('<circle class="eb2-pt" cx="' + r1(L + (R - L) * (q[0] - X.range[0]) / (X.range[1] - X.range[0])) + '" cy="' + r1(bot - (bot - top) * (q[1] - Y.range[0]) / (Y.range[1] - Y.range[0])) + '" r="2.4"/>'); });
    }
    out.push('<line class="eb2-gax" x1="' + L + '" y1="' + bot + '" x2="' + R + '" y2="' + bot + '"/>');
    return '<svg class="eb2-mini" viewBox="0 0 ' + W + ' ' + H + '" style="width:' + W + 'px" aria-hidden="true">' + out.join('') + '</svg>';
  }
  function explore2(app, data, ctx0, K){
    var st = { mode: 'explore' };
    var Q = { qi: 0, ctx: null, nums: null, claim: null, b: null, c: null, bc: null, cc: null, held: null, seed: 7 };
    var contexts = data.contexts || [];
    function deal(i, seed){ var c = contexts[i], r = M.rng(seed); Q.qi = i; Q.seed = seed; Q.ctx = E.deal(c, r); Q.nums = E.sources(Q.ctx, r); Q.claim = E.drillClaims(Q.ctx)[0].id; Q.b = Q.c = null; Q.bc = Q.cc = null; Q.held = null; }
    deal(0, 7);

    var stage = document.createElement('div'); stage.className = 'eb2';
    var head = K.head({ purpose: 'See what turns a source’s finding into strong evidence.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var desk = document.createElement('div'); desk.className = 'eb2-desk'; desk.setAttribute('data-ls-allchips', '');
    desk.innerHTML = '<svg class="eb2-strings" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg><div class="eb2-top"></div><div class="eb2-srcs" role="group" aria-label="The three sources"></div><div class="eb2-board"></div>';
    stage.appendChild(desk);
    var strings = desk.querySelector('.eb2-strings'), left = desk.querySelector('.eb2-srcs'), board = desk.querySelector('.eb2-board'), top = desk.querySelector('.eb2-top');
    var layer = K.layer(desk);
    var lines = document.createElement('div'); lines.className = 'eb2-lines';
    var cause = K.cause({ label: 'Why' }); lines.appendChild(cause.el);
    var side = document.createElement('div'); side.className = 'eb2-side'; lines.appendChild(side);
    var slot0 = document.createElement('div'); slot0.className = 'eb2-lslot'; stage.appendChild(slot0); slot0.appendChild(lines);
    /* On a phone the desk is taller than the screen: while it is in view and the cause line's own place is below the screen,
       the cause line floats at the bottom of the screen (its place keeps its height, so nothing jumps). */
    function floatLines(){
      var ph = (window.innerWidth || 1280) <= 640, on = false;
      if(ph && st.mode === 'explore' && !stage.hidden && stage.offsetParent !== null){ var d = desk.getBoundingClientRect(), p = slot0.getBoundingClientRect(); on = d.top < window.innerHeight - 80 && p.bottom > window.innerHeight + 2; }
      if(on !== lines.classList.contains('is-float')){ slot0.style.minHeight = on ? lines.offsetHeight + 'px' : ''; lines.classList.toggle('is-float', on); }
    }
    window.addEventListener('scroll', floatLines, { passive: true }); window.addEventListener('resize', floatLines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }
    function sbtn(text, fn){ var b = document.createElement('button'); b.type = 'button'; b.className = 'tk2-btn eb2-small'; b.textContent = text; b.addEventListener('click', fn); side.appendChild(b); return b; }
    var clearB = sbtn('Start over', function(){ hideCue(true); Q.b = Q.c = null; Q.bc = Q.cc = null; Q.held = null; render(); say('Cleared.'); });
    var newB = sbtn('New question', function(){ hideCue(true); deal((Q.qi + 1) % contexts.length, 1 + Math.floor(Math.random() * 99999)); render(); say('New question: ' + Q.ctx.question); });

    /* ---------------------------------------------------------------- the pieces */
    function claimObj(){ return E.claimOf(Q.ctx, Q.claim); }
    function sc(){ return E.score(Q.ctx, Q.nums, { claim: Q.claim, b: Q.b, bc: Q.bc, c: Q.c, cc: Q.cc }); }
    function wr(){ return E.written(Q.ctx, Q.nums, { claim: Q.claim, b: Q.b || {}, bc: Q.bc, c: Q.c || {}, cc: Q.cc }); }
    function claimsOffered(){ var good = E.drillClaims(Q.ctx).map(function(c){ return c.id; }), bad = Q.ctx.claims.filter(function(c){ return !c.defensible && !c.summaryOf; }).slice(0, 2).map(function(c){ return c.id; }); return good.concat(bad); }
    function conceptsOffered(){ var cs = Q.ctx.concepts.map(function(c){ return { id: c.id, name: c.name }; }); var rr = Q.ctx.restricted.filter(function(x){ return x.kind === 'topic'; }).slice(0, 1).concat(Q.ctx.restricted.filter(function(x){ return x.kind === 'research'; }).slice(0, 1)); return cs.concat(rr.map(function(x){ return { id: x.id, name: x.name, restricted: true }; })); }
    /* what a placed piece is, in words: strong or weak, and why (read from the rubric scorer, never a score) */
    function evState(which){
      var e = Q[which]; if(!e) return null;
      var s = sc(), bad = s.bad[which === 'b' ? 'Bi' : 'Ci'];
      if(!bad) return { strong: true, t: 'Strong: a cited result that backs the claim' };
      return { strong: false, t: { uncited: 'Weak: no source named', detail: 'Weak: a method detail, not a result', against: 'Weak: this finding does not back the claim', same: 'Weak: the same source as the first', noclaim: 'Weak: the claim takes no side yet' }[bad] || 'Weak' };
    }
    function linkState(which){
      var e = Q[which], cid = Q[which + 'c']; if(!e) return null;
      if(!cid) return { tight: false, t: 'Loose: drop a concept on the link' };
      var s = sc(), part = which === 'b' ? 'Bii' : 'Cii', bad = s.bad[part];
      if(!bad && s[part] === 2) return { tight: true, t: 'Tight: the concept explains this finding' };
      if(bad === 'reuse' && s.soft && s.soft[part]) return { tight: false, t: 'Loose: readers may treat it as the same idea as the first link' };
      return { tight: false, t: { restricted: 'Loose: a research word or the topic, not a concept', nofit: 'Loose: this concept does not explain the finding', reuse: 'Loose: the same idea as the first link', noconcept: 'Loose: no concept' }[bad] || 'Loose: fix the evidence first' };
    }
    function srcCard(k){
      var s = Q.ctx.sources[k], nm = Q.nums[k], used = (Q.b && Q.b.src === k) || (Q.c && Q.c.src === k);
      var ev = E.evidence(Q.ctx, Q.nums, k, false).replace(/\.$/, '');
      return '<article class="eb2-src' + (used ? ' is-used' : '') + '" data-src="' + k + '"><p class="eb2-kick">Source ' + (k + 1) + '</p><h3 class="eb2-stitle">' + esc(s.title) + '</h3>' + miniGraph(s, nm) +
        '<button type="button" class="eb2-find' + (Q.held === k ? ' is-held' : '') + '" data-src="' + k + '" aria-pressed="' + (Q.held === k) + '" aria-label="Finding from Source ' + (k + 1) + ': ' + esc(ev) + '. Drag it, or press it and then an evidence slot."><span class="eb2-grip" aria-hidden="true"></span>' + esc(cap(ev)) + '</button></article>';
    }
    function slotHtml(which){
      var e = Q[which], cid = Q[which + 'c'], ev = evState(which), ln = linkState(which), w = wr(), n = which === 'b' ? 1 : 2, cn = cid ? E.nameOf(Q.ctx, cid) || (cid === E.NONE ? 'no concept' : '') : '';
      var out = '<section class="eb2-slot' + (e ? ' is-full' : '') + (ev && ev.strong ? ' is-strong' : ev ? ' is-weak' : '') + '" data-slot="' + which + '" aria-label="Evidence ' + n + '">';
      out += '<button type="button" class="eb2-drop" data-drop="' + which + '">' + (e ? '<span class="eb2-ev">' + esc(w[which === 'b' ? 'Bi' : 'Ci']) + '</span>' : '<span class="eb2-empty">Evidence ' + n + ': drop a finding here</span>') + '</button>';
      if(e) out += '<div class="eb2-row"><button type="button" class="eb2-cite" data-cite="' + which + '" aria-pressed="' + !!e.cite + '">' + (e.cite ? 'Source named' : 'No source named') + '</button><span class="eb2-st ' + (ev.strong ? 'is-strong' : 'is-weak') + '">' + esc(ev.t) + '</span></div>';
      if(e) out += '<button type="button" class="eb2-link" data-link="' + which + '">' + (cid ? '<span class="eb2-cn">' + esc(cap(cn)) + '</span><span class="eb2-why">' + esc(w[which === 'b' ? 'Bii' : 'Cii']) + '</span>' : '<span class="eb2-empty">Link: drop a concept here</span>') + '</button><span class="eb2-st ' + (ln.tight ? 'is-strong' : 'is-weak') + '">' + esc(ln.t) + '</span>';
      return out + '</section>';
    }
    function render(){
      var c = Q.ctx, cl = claimObj();
      left.innerHTML = [0, 1, 2].map(srcCard).join('');
      var offered = claimsOffered(), ci = offered.indexOf(Q.claim);
      top.innerHTML = '<div class="eb2-claim' + (cl.defensible ? '' : ' is-weak') + '"><p class="eb2-qt"><span class="eb2-kick">Question</span> ' + esc(c.question) + '</p><p class="eb2-ct"><span class="eb2-kick">Your claim</span> ' + esc(cl.text) + '</p><div class="eb2-row"><button type="button" class="eb2-small2" data-claim="1">Try another claim (' + (ci + 1) + ' of ' + offered.length + ')</button>' +
        (cl.defensible ? '<span class="eb2-st is-strong">Takes a side the sources can back</span>' : '<span class="eb2-st is-weak">' + esc(cl.why.split('. ')[0].replace(/\.$/, '')) + '</span>') + '</div></div>';
      board.innerHTML = '<div class="eb2-slots">' + slotHtml('b') + slotHtml('c') + '</div>' +
        '<div class="eb2-cup" role="group" aria-label="Concept cards"><p class="eb2-kick">Concepts: drag one onto a link</p>' + conceptsOffered().map(function(x){ return '<button type="button" class="eb2-con' + (x.restricted ? ' is-res' : '') + (Q.held === 'c:' + x.id ? ' is-held' : '') + '" data-con="' + esc(x.id) + '" aria-pressed="' + (Q.held === 'c:' + x.id) + '">' + esc(cap(x.name)) + '</button>'; }).join('') + '</div>';
      requestAnimationFrame(function(){ drawStrings(); floatLines(); });
      causeNow(); placeCue();
    }
    /* strings from a used source to its slot: pulled tight when the evidence is strong and the link is tight, slack otherwise */
    function drawStrings(){
      var R = desk.getBoundingClientRect(); if(!R.width) return;
      strings.setAttribute('viewBox', '0 0 ' + Math.round(R.width) + ' ' + Math.round(R.height)); strings.setAttribute('width', Math.round(R.width)); strings.setAttribute('height', Math.round(R.height));
      var out = [];
      ['b', 'c'].forEach(function(which){
        var e = Q[which]; if(!e) return;
        var a = desk.querySelector('.eb2-src[data-src="' + e.src + '"]'), b = desk.querySelector('.eb2-slot[data-slot="' + which + '"]'); if(!a || !b) return;
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), sr = desk.querySelector('.eb2-srcs').getBoundingClientRect();
        var x1 = clamp(ra.left + ra.width / 2, sr.left + 10, sr.right - 10) - R.left, y1 = ra.bottom - R.top, x2 = rb.left + rb.width / 2 - R.left, y2 = rb.top - R.top;
        var ev = evState(which), ln = linkState(which), tight = ev.strong && ln.tight, sag = tight ? 0 : Math.min(46, Math.abs(y2 - y1) * 0.5 + 16);
        out.push('<path class="eb2-str' + (tight ? ' is-tight' : ' is-slack') + '" d="M' + r1(x1) + ' ' + r1(y1) + ' Q' + r1((x1 + x2) / 2 + (tight ? 0 : sag)) + ' ' + r1((y1 + y2) / 2 + (tight ? 0 : sag)) + ' ' + r1(x2) + ' ' + r1(y2) + '"/><circle class="eb2-pin" cx="' + r1(x1) + '" cy="' + r1(y1) + '" r="5"/><circle class="eb2-pin" cx="' + r1(x2) + '" cy="' + r1(y2) + '" r="5"/>');
      });
      strings.innerHTML = out.join('');
    }
    function causeNow(){
      var cl = claimObj();
      if(!cl.defensible) return cause.set([{ t: 'A claim must take a side', role: 'weak' }, { t: 'try another claim', role: 'ink' }]);
      var which = Q.c ? 'c' : Q.b ? 'b' : null;
      if(!which) return cause.set([{ t: 'Drag a finding', role: 'you' }, { t: 'onto Evidence 1', role: 'ink' }]);
      var e = Q[which], ev = evState(which), ln = linkState(which), cn = Q[which + 'c'] ? E.nameOf(Q.ctx, Q[which + 'c']) : '';
      var ph = (window.innerWidth || 1280) <= 640;
      var parts = [{ t: 'Source ' + (e.src + 1) + (ph ? '' : '’s finding'), role: ev.strong ? 'ok' : 'weak' }];
      parts.push(cn && ln.tight ? { t: ph ? 'a concept that fits' : 'explained by ' + cn, role: 'ok' } : { t: cn ? (ph ? 'concept does not fit' : cn + ': does not explain it') : 'no concept yet', role: 'weak' });
      parts.push({ t: ev.strong && ln.tight ? 'supports the claim' : 'weak support', role: ev.strong && ln.tight ? 'ok' : 'ink' });
      if(Q.b && Q.c && evState('b').strong && evState('c').strong && linkState('b').tight && linkState('c').tight) return cause.take('Two sources, two concepts, each linked to the claim: the shape of a full answer.');
      cause.set(parts);
    }

    /* ---------------------------------------------------------------- moving pieces: drag, or tap then tap */
    function place(target, held){
      if(held == null) return false;
      var isCon = typeof held === 'string' && held.indexOf('c:') === 0;
      if(!isCon && target.drop){ Q[target.drop] = { src: held, what: 'result', cite: true }; if(Q[target.drop + 'c'] && !E.conceptOf(Q.ctx, Q[target.drop + 'c']) && !E.isRestricted(Q.ctx, Q[target.drop + 'c'])) Q[target.drop + 'c'] = null; return true; }
      if(isCon && target.link && Q[target.link]){ Q[target.link + 'c'] = held.slice(2); return true; }
      return false;
    }
    function targetAt(x, y){ var el = document.elementFromPoint(x, y); if(!el) return null; var d = el.closest('[data-drop]'), l = el.closest('[data-link]'), s = el.closest('.eb2-slot'); if(d) return { drop: d.getAttribute('data-drop') }; if(l) return { link: l.getAttribute('data-link') }; if(s) return Q[s.getAttribute('data-slot')] ? { link: s.getAttribute('data-slot'), drop2: s.getAttribute('data-slot') } : { drop: s.getAttribute('data-slot') }; return null; }
    var drag = null;
    desk.addEventListener('pointerdown', function(e){
      var f = e.target.closest('.eb2-find, .eb2-con'); if(!f || (e.pointerType === 'mouse' && e.button !== 0)) return;
      hideCue(true);
      drag = { el: f, held: f.classList.contains('eb2-find') ? +f.getAttribute('data-src') : 'c:' + f.getAttribute('data-con'), x: e.clientX, y: e.clientY, moved: false, id: e.pointerId, ghost: null };
    });
    window.addEventListener('pointermove', function(e){
      if(!drag || e.pointerId !== drag.id) return;
      if(!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      if(!drag.moved){ drag.moved = true; drag.ghost = drag.el.cloneNode(true); drag.ghost.className += ' eb2-ghost'; drag.ghost.removeAttribute('data-src'); drag.ghost.removeAttribute('data-con'); drag.ghost.style.width = drag.el.offsetWidth + 'px'; document.body.appendChild(drag.ghost); desk.classList.add('is-dragging'); try{ drag.el.setPointerCapture(e.pointerId); }catch(x){} }
      e.preventDefault();
      drag.ghost.style.left = (e.clientX - drag.ghost.offsetWidth / 2) + 'px'; drag.ghost.style.top = (e.clientY - 18) + 'px';
      drag.ghost.style.visibility = 'hidden'; var t = targetAt(e.clientX, e.clientY); drag.ghost.style.visibility = '';
      desk.querySelectorAll('.is-over').forEach(function(x){ x.classList.remove('is-over'); });
      if(t){ var el = t.drop ? desk.querySelector('[data-drop="' + t.drop + '"]') : desk.querySelector('[data-link="' + t.link + '"]'); if(el) el.classList.add('is-over'); }
    }, { passive: false });
    function endDrag(e){
      if(!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null; desk.classList.remove('is-dragging');
      if(d.ghost){ d.ghost.remove(); var t = targetAt(e.clientX, e.clientY); if(t && place(t, d.held)){ Q.held = null; tourDid(typeof d.held === 'number' ? 'find' : 'con'); render(); sayNow(); } else render(); d.el._skipClick = true; }
    }
    window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
    desk.addEventListener('click', function(e){
      var f = e.target.closest('.eb2-find, .eb2-con, [data-drop], [data-link], [data-cite], [data-claim]'); if(!f) return;
      if(f._skipClick){ f._skipClick = false; return; }
      hideCue(true);
      if(f.matches('[data-claim]')){ var o = claimsOffered(); Q.claim = o[(o.indexOf(Q.claim) + 1) % o.length]; render(); sayNow(); return; }
      if(f.matches('[data-cite]')){ var w = f.getAttribute('data-cite'); Q[w].cite = !Q[w].cite; render(); sayNow(); return; }
      if(f.classList.contains('eb2-find')){ var k = +f.getAttribute('data-src'); Q.held = Q.held === k ? null : k; render(); say(Q.held == null ? 'Put down.' : 'Picked up Source ' + (k + 1) + '’s finding. Now press an evidence slot.'); refocus('.eb2-find[data-src="' + k + '"]'); return; }
      if(f.classList.contains('eb2-con')){ var id = 'c:' + f.getAttribute('data-con'); Q.held = Q.held === id ? null : id; render(); say(Q.held == null ? 'Put down.' : 'Picked up a concept card. Now press a link.'); refocus('.eb2-con[data-con="' + f.getAttribute('data-con') + '"]'); return; }
      if(f.matches('[data-drop]')){ var t = { drop: f.getAttribute('data-drop') }; if(place(t, Q.held)){ Q.held = null; tourDid('find'); render(); sayNow(); refocus('[data-drop="' + t.drop + '"]'); } else if(Q.held == null) say('Pick up a finding first: press one on a source.'); return; }
      if(f.matches('[data-link]')){ var t2 = { link: f.getAttribute('data-link') }; if(place(t2, Q.held)){ Q.held = null; tourDid('con'); render(); sayNow(); refocus('[data-link="' + t2.link + '"]'); } else if(Q.held == null) say('Pick up a concept card first.'); return; }
    });
    function refocus(sel){ var el = desk.querySelector(sel); if(el) try{ el.focus({ preventScroll: true }); }catch(e){} }
    function sayNow(){ var p = []; ['b', 'c'].forEach(function(w, i){ var ev = evState(w), ln = linkState(w); if(ev) p.push('Evidence ' + (i + 1) + ': ' + ev.t + '. ' + ln.t + '.'); }); say(p.join(' ') || 'Nothing placed yet.'); }

    /* ---------------------------------------------------------------- cue, tour, modes */
    var cue = K.cue(layer, { key: 'appsych-eb-desk', text: 'Drag a finding to Evidence 1', at: function(){ var a = desk.querySelector('.eb2-src'), R = desk.getBoundingClientRect(); if(!a) return [0, 0]; var r = a.getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.bottom - R.top - 26]; }, side: 'below' });
    function hideCue(used){ if(cue.active()) cue.hide(used); }
    function placeCue(){ if(cue.active()) cue.place(); }
    var tour = K.tour({ key: 'appsych-eb-desk', label: 'Show me how', steps: [
      { id: 'find', text: 'Drag a finding from a source onto Evidence 1 (or press it, then the slot).', target: function(){ return desk.querySelector('.eb2-find'); } },
      { id: 'con', text: 'Then drag a concept card onto the link: the string pulls tight when the concept explains the finding.', target: function(){ return desk.querySelector('.eb2-cup'); } },
      { id: 'cite', text: 'Strong evidence names its source; a second piece needs a different source and a different concept.', target: function(){ return desk.querySelector('.eb2-slot'); } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function tourDid(id){ if(tour.active()) tour.did(id); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tour.start(true); }
    var ref = document.createElement('div'); ref.className = 'ls-sec eb2-ref'; ref.innerHTML = refHtml();
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx0.studio && ctx0.studio.close) try{ ctx0.studio.close(); }catch(x){} if(st.mode !== 'explore' && ctx0.go) ctx0.go('explore'); setTimeout(startTour, 60); });
    function shown(mode){ st.mode = mode; floatLines(); if(mode !== 'explore'){ hideCue(false); if(tour.active()) tour.stop(); return; } setTimeout(function(){ render(); if(!cue.active()) cue.show(); }, 40); }
    var wasPh = (window.innerWidth || 1280) <= 699;
    if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ var ph = (window.innerWidth || 1280) <= 699; if(ph !== wasPh){ wasPh = ph; render(); } else { drawStrings(); placeCue(); } }, 60); }).observe(desk); }
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ drawStrings(); placeCue(); });
    render();
    window.__eb2 = { S: function(){ return { qi: Q.qi, claim: Q.claim, b: Q.b, c: Q.c, bc: Q.bc, cc: Q.cc, held: Q.held, dealt: Q.ctx.dealt }; }, G: function(){ return desk.getBoundingClientRect().width ? { W: desk.clientWidth } : null; },
      busy: function(){ return false; }, E: E, ctx: function(){ return Q.ctx; }, nums: function(){ return Q.nums; }, evState: evState, linkState: linkState, written: wr,
      set: function(o){ if(o.q != null) deal(o.q, o.seed || 7); if(o.claim) Q.claim = o.claim; if(o.b !== undefined) Q.b = o.b; if(o.c !== undefined) Q.c = o.c; if(o.bc !== undefined) Q.bc = o.bc; if(o.cc !== undefined) Q.cc = o.cc; if(o.held !== undefined) Q.held = o.held; render(); } };
    return { stage: stage, ref: ref, shown: shown };
  }
  function refHtml(){
    return '<p class="eb2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this desk, step by step.</p>' +
      '<h3 class="ls-title-l">The evidence-based question (EBQ)</h3><p>The EBQ gives three sources on one question and asks for a <b>claim</b> (a position the sources can back), then two pieces of <b>evidence</b>, each a specific result from a different source with the source named, and <b>reasoning</b> for each: the evidence, a psychology concept applied to it, and the link to the claim. The second piece needs a different source and a different concept.</p>' +
      '<h3 class="ls-title-l">Strong and weak uses</h3><p><b>Strong evidence</b> is a result (what the study found), cited (“According to Source 2” or “(Source 2)”), that backs the claim. <b>Weak uses</b>: no source named, a method or participant detail instead of a result, a result that does not back the claim, or the same source twice. A <b>tight link</b> applies a concept that explains that finding; a <b>loose link</b> has no concept, a concept that does not fit, the same concept twice, or a <b>restricted term</b>: research and statistics words (random assignment, correlation) and the question’s own topic never earn the concept point.</p>' +
      '<p class="bt-small">The strings and words on the desk describe each piece; they are not a score. Test yourself builds the answer part by part and scores it the way the readers do. Each question draws three of its five invented sources, in a new order, every time.</p>' +
      '<p class="bt-small">Sources: the AP® Psychology course framework and the 2025 and 2026 scoring guidelines for the evidence-based question; OpenStax Psychology 2e for each concept.</p>' +
      '<p class="ml-notes">Notes for this topic: <a href="../notes/research-methods.html">Research methods</a></p>';
  }
  T.mount('evidence-builder', function(app, data){
    var ctx = { studio: null, go: null }, ex = null;
    var md = T.kit2(app, { slug: 'evidence-builder',
      explore: function(host){ ex = explore2(app, data, ctx, window.LevlKit2); host.appendChild(ex.stage); host.appendChild(ex.ref); return { stage: ex.stage, ref: ex.ref, shown: function(m){ ex.shown(m); }, ready: function(s){ ctx.studio = s; } }; },
      quiz: function(host){ quiz(host, data); } });
    ctx.go = function(m){ md.show(m, true); };
  });

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    var byId = {}; (data.contexts || []).forEach(function(c){ byId[c.id] = c; });
    /* The shared drill shows the "Parts to practice" picker only for kinds some context lists in types (review
       2026-12-23: these questions had none, so the picker never rendered and evidence and reasoning could not be
       reached). Every question serves every kind, so each gets the full list here, without changing the shared code. */
    var dq = {}; for(var k in data) dq[k] = data[k];
    dq.contexts = (data.contexts || []).map(function(c){ if(c.types) return c; var c2 = {}; for(var j in c) c2[j] = c[j]; c2.types = E.TYPES.slice(); return c2; });
    T.drill(host, dq, { slug: 'evidence-builder', noun: 'drill',
      generate: function(r, ctx, type){ return E.generate(r, ctx, type); },
      types: E.TYPES.map(function(t){ return { value: t, label: E.TYPE_LABEL[t] }; }),
      typeLabel: 'Parts to practice',
      newLabel: 'New question',
      title: function(p){ return E.TYPE_LABEL[p.type] + ': ' + (p.built || byId[p.ctx]).title; },
      extra: function(el, p, api){
        var ctx = p.built || byId[p.ctx];
        el.innerHTML = '<div class="eb-drill"><div class="eb-q"><p class="eb-qk">Question</p><p class="eb-qt">' + esc(ctx.question) + '</p></div>' + ctx.sources.map(function(s, k){ return sourceHtml(ctx, p.nums, k, { phone: phone() }); }).join('') + '</div>';
        api.box = el.querySelector('.eb-drill');
        mark(api, 0);
      },
      onStep: function(s, right, api){ mark(api, api.problem.steps.indexOf(s) + 1); }
    });
  }
  /* The source a step reads gets a soft edge and comes into view. */
  function mark(api, i){
    var s = api.problem.steps[i], box = api.box;
    box.querySelectorAll('.eb-src').forEach(function(x){ x.classList.remove('is-look'); });
    if(!s || !STEP_SRC[s.key]) return;
    var k = api.problem.given[STEP_SRC[s.key]];
    var el = box.querySelector('.eb-src[data-src="' + k + '"]');
    if(!el) return;
    el.classList.add('is-look');
    setTimeout(function(){
      var sb = el.closest('.ls-stage-body');
      if(!sb) return;
      var a = el.getBoundingClientRect(), bb = sb.getBoundingClientRect();
      try{ sb.scrollTo({ top: Math.max(0, sb.scrollTop + a.top - bb.top - 8), behavior: T.reduced() ? 'auto' : 'smooth' }); }catch(e){}
    }, 30);
  }
})();
