/* Article analysis studio trainer page, tools v2 (docs/tools-v2-appsych-article-studio-brief.md; standard
   docs/tools-v2-standard.md). OWNED BY THIS TOOL ONLY. Mounts into #app with ApPsychTools.kit2 (psy-tools.js): Explore
   is this tool's own stage on the shared kit (assets/course/tool-kit2.js), full width; Test yourself is the step drill
   (record ids article-studio:<context>:<step>, ?seed= and #quiz; a factory context builds a new invented study per
   problem, p.built). The model is ApPsychMath.articleStudio; the content psychology/data/tools/article-studio.json.

   Explore, three tabs, one idea each:
     1 The study  the study drawn as stations on a path (hypothesis, sample, method at the door, ethics, what changed,
                  what was measured, results); tap one and its sentence lights in the summary page beside it (on a phone,
                  under it); New study builds another invented study.
     2 Method     twenty volunteers, eight already keen (a star); the door's sign switches Coin flip and They choose; the
                  people walk to two rooms; the door names the method once they are in; stars counted per room.
     3 Result     ten papers per group at their scores, the means as bars; drag the first group's result; the claim
                  (supports, does not support, opposite) is read from the drawn papers. New sample: new people.
   Every word and number is read from what is drawn. */
(function(){
  'use strict';
  var T = window.ApPsychTools, M = window.ApPsychMath;
  if(!T || !M || !M.articleStudio || M.articleStudio.stub) return;
  var A = M.articleStudio, esc = T.esc, Stats = M.Stats();
  var PART = {}; A.PARTS.forEach(function(p){ PART[p.k] = p; });
  var STEP_PART = { method: 'A', what: 'B', how: 'B', diff: 'C', stat: 'C', rstat: 'C', ethics: 'D', ehow: 'D', gen: 'E', argue: 'F' };
  var SECTION_OF = { A: 'method', B: 'method', C: 'results', D: 'method', E: 'participants', F: 'results' };
  var SECTION_NAME = { A: 'the Method', B: 'the Method', C: 'the Results', D: 'the Method', E: 'the Participants', F: 'the Introduction and Results' };
  var RESULT = [{ v: 'support', label: 'Predicted' }, { v: 'null', label: 'No difference' }, { v: 'reverse', label: 'Opposite' }];
  /* What each part asks and how the readers score it, in our own words (the
     2025-2026 scoring guidelines and Chief Reader Reports). */
  var ASK = {
    A: { verb: 'Identify', ask: 'the research method used in the study.', rule: 'One method, named exactly. An experiment needs a manipulated variable and random assignment; a correlational study only measures; naturalistic observation watches behavior where it happens.',
      slips: ['The wrong method (correlation, survey, naturalistic observation or meta-analysis when the study was an experiment).', 'Two methods at once, or a hybrid such as "an experimental correlation".', 'Mentioning random assignment or a questionnaire without naming the method.'] },
    B: { verb: 'State', ask: 'the operational definition of the variable.', rule: 'How this study measured it: what was counted or scored, on what scale, and when. Readers can repeat a study only from an operational definition.',
      slips: ['Describing the concept in general (what memory or stress is).', 'Naming a scale ("a Likert scale") without what was rated and the range.', 'Giving the other variable.'] },
    C: { verb: 'Explain', ask: 'what the statistic shows for these groups.', rule: 'Which group was higher, by how much, and what that means: a statistically significant difference is unlikely to be due to chance; a nonsignificant one could be. For r: the direction and strength of a relationship, never cause.',
      slips: ['Restating the means or r without saying what they show.', 'Reversing the direction or comparing the wrong pair of groups.', 'Defining "mean" or "statistically significant" in general.', '"Not significant" without saying it could be due to chance.'] },
    D: { verb: 'Identify and describe', ask: 'an ethical guideline the summary describes, and how the researchers applied it.', rule: 'Only a safeguard the summary actually describes, and the step the researchers took to apply it (since 2026 the "how" is required).',
      slips: ['A guideline the summary never mentions (debriefing, confidentiality or IRB review when absent).', 'A design feature such as random assignment.', 'The definition of the guideline instead of how it was applied.'] },
    E: { verb: 'Explain', ask: 'whether the results generalize to a named population.', rule: 'Yes, no or partly, argued from participant characteristics (age, place, culture, how they were recruited). "Partly" needs both sides.',
      slips: ['Arguing from sample size ("only 60 people").', 'Arguing from a design flaw, reliability or validity.', 'No population named.'] },
    F: { verb: 'Explain', ask: 'whether the results support or refute the hypothesis, using a specific result.', rule: 'Two points: a specific, accurately read result, and how it supports or refutes the hypothesis. A study supports an idea; it never proves it.',
      slips: ['Evidence with no explanation, or an explanation with no result.', 'Misreading the result.', 'Saying the study proves the idea.'] }
  };

  /* ------------------------------------------------------------ the paper */
  function graphSvg(ctx, st, phone){
    var W = phone ? 340 : 420, H = phone ? 230 : 240, L = 46, R = W - 14, top = 26, bot = H - 40, out = [], label;
    if(st.kind === 'means'){
      var max = ctx.dv.max || T.niceMax(Math.max.apply(null, st.means) * 1.18), step = T.niceStep(max, 5);
      var y = function(v){ return bot - v / max * (bot - top); };
      for(var v = 0; v <= max + 1e-9; v += step) out.push('<line class="as-grid" x1="' + L + '" x2="' + R + '" y1="' + y(v).toFixed(1) + '" y2="' + y(v).toFixed(1) + '"/><text class="as-tk" x="' + (L - 6) + '" y="' + (y(v) + 4).toFixed(1) + '" text-anchor="end">' + M.fmt(v, 4) + '</text>');
      var n = ctx.groups.length, slot = (R - L) / n, bw = Math.min(70, slot * 0.56), cx = [];
      st.means.forEach(function(m, i){
        var x = L + slot * i + slot / 2; cx.push(x);
        out.push('<rect class="as-bar as-g' + i + '" x="' + (x - bw / 2).toFixed(1) + '" y="' + y(m).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (bot - y(m)).toFixed(1) + '" rx="3"/>');
        out.push('<text class="as-val" x="' + x.toFixed(1) + '" y="' + (y(m) - 6).toFixed(1) + '" text-anchor="middle">' + M.fixed(m, st.dec) + '</text>');
        out.push('<text class="as-cat" x="' + x.toFixed(1) + '" y="' + (bot + 17) + '" text-anchor="middle">' + esc(ctx.groups[i].label) + '</text>');
      });
      // The comparison the hypothesis makes, with its significance: the same fact as the results text.
      var a = Math.min(cx[st.hi], cx[st.lo]), b = Math.max(cx[st.hi], cx[st.lo]), yb = Math.min(y(st.means[st.hi]), y(st.means[st.lo])) - 24;
      yb = Math.max(top - 10, yb);
      out.push('<path class="as-brk" d="M' + a.toFixed(1) + ' ' + (yb + 7).toFixed(1) + 'V' + yb.toFixed(1) + 'H' + b.toFixed(1) + 'V' + (yb + 7).toFixed(1) + '"/><text class="as-sig" x="' + ((a + b) / 2).toFixed(1) + '" y="' + (yb - 5).toFixed(1) + '" text-anchor="middle">' + (st.sig ? 'p < .05' : 'not significant') + '</text>');
      out.push('<line class="as-axis" x1="' + L + '" x2="' + R + '" y1="' + bot + '" y2="' + bot + '"/><line class="as-axis" x1="' + L + '" x2="' + L + '" y1="' + top + '" y2="' + bot + '"/>');
      out.push('<text class="as-axl" x="' + L + '" y="' + (top - 12) + '">' + esc(ctx.dv.axis) + '</text>');
      label = 'Bar graph: ' + esc(ctx.dv.axis) + '. ' + ctx.groups.map(function(g, i){ return g.label + ' ' + M.fixed(st.means[i], st.dec); }).join(', ') + '. The difference between ' + ctx.groups[st.hi].label + ' and ' + ctx.groups[st.lo].label + ' is ' + (st.sig ? 'statistically significant.' : 'not statistically significant.');
    } else {
      var X = ctx.x, Y = ctx.y, sx = function(v){ return L + (v - X.range[0]) / (X.range[1] - X.range[0]) * (R - L); }, sy = function(v){ return bot - (v - Y.range[0]) / (Y.range[1] - Y.range[0]) * (bot - top); };
      var xs = T.niceStep(X.range[1] - X.range[0], 4), ys = T.niceStep(Y.range[1] - Y.range[0], 4);
      for(var gx = X.range[0]; gx <= X.range[1] + 1e-9; gx += xs) out.push('<line class="as-grid" x1="' + sx(gx).toFixed(1) + '" x2="' + sx(gx).toFixed(1) + '" y1="' + top + '" y2="' + bot + '"/><text class="as-tk" x="' + sx(gx).toFixed(1) + '" y="' + (bot + 15) + '" text-anchor="middle">' + M.fmt(gx, 4) + '</text>');
      for(var gy = Y.range[0]; gy <= Y.range[1] + 1e-9; gy += ys) out.push('<line class="as-grid" x1="' + L + '" x2="' + R + '" y1="' + sy(gy).toFixed(1) + '" y2="' + sy(gy).toFixed(1) + '"/><text class="as-tk" x="' + (L - 6) + '" y="' + (sy(gy) + 4).toFixed(1) + '" text-anchor="end">' + M.fmt(gy, 4) + '</text>');
      st.points.forEach(function(q){ out.push('<circle class="as-pt" cx="' + sx(q[0]).toFixed(1) + '" cy="' + sy(q[1]).toFixed(1) + '" r="4"/>'); });
      // The least-squares line (ApPsychStats.slope and intercept), clipped to the plot.
      var x0 = X.range[0], x1 = X.range[1], f = function(x){ return st.intercept + st.slope * x; };
      var y0 = Math.max(Y.range[0], Math.min(Y.range[1], f(x0))), y1 = Math.max(Y.range[0], Math.min(Y.range[1], f(x1)));
      if(st.slope){ x0 = (y0 - st.intercept) / st.slope; x1 = (y1 - st.intercept) / st.slope; x0 = Math.max(X.range[0], Math.min(X.range[1], x0)); x1 = Math.max(X.range[0], Math.min(X.range[1], x1)); }
      out.push('<line class="as-trend" x1="' + sx(x0).toFixed(1) + '" y1="' + sy(f(x0)).toFixed(1) + '" x2="' + sx(x1).toFixed(1) + '" y2="' + sy(f(x1)).toFixed(1) + '"/>');
      out.push('<line class="as-axis" x1="' + L + '" x2="' + R + '" y1="' + bot + '" y2="' + bot + '"/><line class="as-axis" x1="' + L + '" x2="' + L + '" y1="' + top + '" y2="' + bot + '"/>');
      out.push('<text class="as-axl" x="' + L + '" y="' + (top - 12) + '">' + esc(Y.axis) + '</text><text class="as-axl" x="' + R + '" y="' + (bot + 32) + '" text-anchor="end">' + esc(X.axis) + '</text>');
      out.push('<text class="as-sig" x="' + (R - 4) + '" y="' + (top + 14) + '" text-anchor="end">r = ' + A.rtxt(st.r2).replace(/<[^>]+>/g, '') + '</text>');
      label = 'Scatterplot of ' + Y.axis + ' against ' + X.axis + ' for ' + st.n + ' participants, with a line of best fit; r = ' + A.rtxt(st.r2) + ', ' + st.describe + '.';
    }
    return '<svg class="as-graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + out.join('') + '</svg>';
  }
  function paperHtml(ctx, st, o){
    o = o || {};
    var secs = A.summary(ctx, st);
    return '<article class="as-paper' + (o.tags ? ' has-tags' : '') + '" aria-label="Study summary: ' + esc(ctx.title) + '">' +
      '<header class="as-head"><p class="as-kicker">Invented study for practice</p><h3 class="as-title">' + esc(ctx.title) + '</h3></header>' +
      secs.map(function(s){
        var body = s.html;
        if(s.k === 'results') body += '<figure class="as-figure">' + graphSvg(ctx, st, o.phone) + '</figure>';
        return '<section class="as-sec" data-sec="' + s.k + '"><h4>' + s.title + '</h4>' + body + '</section>';
      }).join('') + '</article>';
  }
  /* A letter tag before the first sentence of each part: a button in explore,
     a quiet label once a drill step is answered. */
  function tag(paper, explore){
    var seen = {};
    Array.prototype.slice.call(paper.querySelectorAll('.as-hl')).forEach(function(el){
      var k = el.getAttribute('data-part');
      if(seen[k]) return; seen[k] = true;
      var b = document.createElement(explore ? 'button' : 'span');
      b.className = 'as-tag'; b.setAttribute('data-part', k); b.textContent = k;
      if(explore){ b.type = 'button'; b.setAttribute('aria-label', 'Part ' + k + ', ' + PART[k].name.toLowerCase()); }
      else b.setAttribute('aria-hidden', 'true');
      el.parentNode.insertBefore(b, el);
    });
  }
  function light(paper, k, on){
    paper.querySelectorAll('.as-hl').forEach(function(el){ if(el.getAttribute('data-part') === k) el.classList.toggle('is-on', on !== false); else if(on !== false && !el.classList.contains('is-kept')) el.classList.remove('is-on'); });
    paper.querySelectorAll('.as-tag').forEach(function(el){ el.classList.toggle('is-on', el.getAttribute('data-part') === k); if(el.tagName === 'BUTTON') el.setAttribute('aria-pressed', String(el.getAttribute('data-part') === k)); });
  }
  /* Bring an element into view inside its own scrolling box (the stage), never by scrolling the page. */
  function reveal(el){
    if(!el) return;
    // The nearest ancestor that actually scrolls (the figure or the stage body).
    var box = el.parentElement;
    while(box && box !== document.body && !(box.scrollHeight > box.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    if(!box || box === document.body) return;
    var a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    var to = box.scrollTop + (a.top - b.top) - Math.max(16, (box.clientHeight - a.height) / 3);
    try{ box.scrollTo({ top: Math.max(0, to), behavior: T.reduced() ? 'auto' : 'smooth' }); }catch(e){ box.scrollTop = Math.max(0, to); }
  }
  /* The first-run tip sits in an empty slot opened just above its target, so it
     never covers the dock heading or another control; the slot goes on the first action. */
  function cap(t){ t = String(t); return t.charAt(0).toUpperCase() + t.slice(1); }
  function phone(){ return (window.innerWidth || 1280) <= 640; }

  /* ================================================================ tools v2 Explore */
  var TABS = [{ value: 'parts', label: 'The study', short: 'Study' }, { value: 'method', label: 'Method', short: 'Method' }, { value: 'result', label: 'Result', short: 'Result' }];
  var PURPOSE = { parts: 'Find each part of a study in its summary.', method: 'See what random assignment does to the groups.', result: 'See what a result can and cannot claim.' };
  var HASH = { parts: 'study', method: 'method', result: 'result' };
  var PARTS2 = [
    { id: 'sample', name: 'Sample', part: 'E' }, { id: 'method', name: 'Method', part: 'A' }, { id: 'iv', name: 'What changed', part: 'A' },
    { id: 'dv', name: 'What was measured', part: 'B' }, { id: 'ethics', name: 'Ethics', part: 'D' }, { id: 'results', name: 'Results', part: 'C' }, { id: 'hyp', name: 'Hypothesis', part: 'F' }];
  var MEAS = null;
  function tw(t, size, weight){ try{ if(!MEAS) MEAS = document.createElement('canvas').getContext('2d'); MEAS.font = (weight || 800) + ' ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif'); return MEAS.measureText(String(t)).width; } catch(e){ return String(t).length * size * 0.58; } }
  function r1(x){ return Math.round(x * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(t){ return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function txt(x, y, s, cls, anchor, extra){ return '<text class="' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (extra || '') + '>' + esc(s) + '</text>'; }
  function pill(x, y, s, cls, fs, anchor){ fs = fs || 13; var w = Math.ceil(tw(s, fs, 800)) + 16, h = fs + 11, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    return { svg: '<g class="as2-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '"/>' + txt(x0 + w / 2, y + fs * 0.36, s, '', 'middle', ' font-size="' + fs + '"') + '</g>', w: w, h: h, box: [x0, y - h / 2, x0 + w, y + h / 2] }; }
  function fit(s, size, w){ s = String(s); if(tw(s, size) <= w) return s; while(s.length > 4 && tw(s + '…', size) > w) s = s.slice(0, -1); return s.replace(/\s+\S*$/, '') + '…'; }
  function person(x, y, s, cls){ var i9 = Math.abs(Math.round(x * 7 + y * 3)); if(window.LevlFx && window.LevlFx.art.person) return '<g class="as2-p ' + (cls || '') + '">' + window.LevlFx.art.person(x, y + 9 * s, 34 * s, i9, { who: ['adult-cA', 'female2-cG', 'adult3-cE', 'female-cF', 'adult2-cC', 'female2-cF', 'adult3-cD', 'adult-cB', 'female-cH', 'adult2-cJ'][i9 % 10], exact: 1 }) + '</g>'; return '<g class="as2-p ' + (cls || '') + '"><circle class="as2-ph" cx="' + r1(x) + '" cy="' + r1(y - 13 * s) + '" r="' + r1(5.5 * s) + '"/><path class="as2-pb" d="M' + r1(x - 7 * s) + ' ' + r1(y + 6 * s) + ' Q' + r1(x - 7 * s) + ' ' + r1(y - 6 * s) + ' ' + r1(x) + ' ' + r1(y - 6 * s) + ' Q' + r1(x + 7 * s) + ' ' + r1(y - 6 * s) + ' ' + r1(x + 7 * s) + ' ' + r1(y + 6 * s) + ' Z"/></g>'; }
  function star(x, y, R){ var d = ''; for(var i = 0; i < 10; i++){ var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.45 : R; d += (i ? 'L' : 'M') + r1(x + rr * Math.cos(a)) + ' ' + r1(y + rr * Math.sin(a)); } return '<path class="as2-star" d="' + d + 'Z"/>'; }

  function explore2(app, data, ctx0, K){
    var st = { tab: 'parts', mode: 'explore' };
    var h0 = (location.hash.match(/^#(study|method|result)\b/) || [])[1]; if(h0) st.tab = { study: 'parts', method: 'method', result: 'result' }[h0];
    var contexts = (data.contexts || []).slice();
    var S = { i: 0, ctx: null, study: null, variant: 'support', pick: null };
    var Me = { mode: 'coin', people: [], t: 1, raf: 0, seed: 1 };
    var Re = { shift: 0, scores: null, seed: 3, drag: false };
    var G = null;
    newStudy0();
    function newStudy0(){ var c = contexts.filter(function(x){ return x.id === 'quiz-reread'; })[0] || contexts[0]; S.ctx = c.factory ? A.buildStudy(c, M.rng(5)) : c; S.study = A.study(S.ctx, 'support', M.rng(11)); layoutMe(); }
    function newStudy(first){
      var c = first ? contexts.filter(function(x){ return x.id === 'quiz-reread'; })[0] || contexts[0] : contexts[Math.floor(Math.random() * contexts.length)];
      var r = M.rng(1 + Math.floor(Math.random() * 99999));
      var built = c.factory ? A.buildStudy(c, r) : c;
      S.ctx = built; S.variant = 'support'; S.study = A.study(built, 'support', M.rng(11)); S.pick = null;
      Re.shift = 0; Re.scores = null; Me.people = []; layoutMe();
    }
    function expCtx(){ return S.ctx.kind === 'means' && S.ctx.groups && S.ctx.groups.length >= 2 ? S.ctx : contexts.filter(function(x){ return x.id === 'quiz-reread'; })[0] || contexts[0]; }

    var stage = document.createElement('div'); stage.className = 'as2'; stage.setAttribute('data-tab', st.tab);
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: TABS, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'as2-scene';
    sceneBox.innerHTML = '<svg class="as2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="as2-static"></g><g class="as2-dyn"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gStatic = svg.querySelector('.as2-static'), gDyn = svg.querySelector('.as2-dyn');
    var layer = K.layer(sceneBox);
    var paper = document.createElement('article'); paper.className = 'as2-paper'; paper.setAttribute('aria-label', 'Study summary');
    var lines = document.createElement('div'); lines.className = 'as2-lines';
    var cause = K.cause({ label: 'Why' }); lines.appendChild(cause.el);
    var side = document.createElement('div'); side.className = 'as2-side'; lines.appendChild(side);
    stage.appendChild(lines);
    stage.appendChild(paper);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0; function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }
    function btn(cls, text, fn, parent){ var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', fn); (parent || layer.el).appendChild(b); return b; }
    var newB = btn('tk2-btn as2-small', 'New study', function(){ hideCue(true); newStudy(false); renderPaper(); paint(); say('New study: ' + S.ctx.title + '.'); }, side);
    var flipB = btn('tk2-btn as2-small', 'Sort them again', function(){ hideCue(true); Me.seed++; assign(true); }, side);
    var sampleB = btn('tk2-btn as2-small', 'New sample', function(){ hideCue(true); Re.seed++; Re.scores = null; paint(); sayResult(); }, side);
    // tab 1: one tap per part of the drawn study
    var partTaps = PARTS2.map(function(p, i){ return K.tap(layer, { key: i === 0 ? 'appsych-as-part' : null, label: p.name + ': show it in the summary', box: [0, 0, 10, 10], pressed: false, chip: false, onClick: function(){ hideCue(true); tourDid('part'); pickPart(p.id); } }); });
    // tab 2: the door switch
    var seg = document.createElement('div'); seg.className = 'as2-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'How people get into the rooms'); layer.el.appendChild(seg);
    var doorTaps = ['coin', 'choose'].map(function(m){ var b = document.createElement('button'); b.type = 'button'; b.className = 'as2-segb'; b.textContent = m === 'coin' ? 'Coin flip' : 'They choose'; b.setAttribute('aria-pressed', 'false'); seg.appendChild(b);
      b.addEventListener('click', function(){ hideCue(true); tourDid('door'); if(Me.mode !== m || Me.people[0].room < 0){ Me.mode = m; assign(true); } });
      return { el: b, pressed: function(on){ b.setAttribute('aria-pressed', String(!!on)); } }; });
    // tab 3: the first group's mean, dragged
    var hMean = K.handle(layer, { key: 'appsych-as-mean', label: 'Result for the first group', value: 0, min: -1, max: 1, step: 0.02, chip: false,
      at: function(v){ return G && G.rs ? [G.rs.cx[0], G.rs.Y(meanOf(0))] : [0, 0]; },
      pick: function(x, y){ if(!G || !G.rs) return null; var c = resCtx(), base = baseMeans(); var target = G.rs.V(y), span = spanOf(); return clamp(Math.round((target - base[0]) / span * 50) / 50, -1, 1); },
      dir: function(){ return 90; }, valuetext: function(){ var c = resCtx(); return rGroups()[0].label + ' mean ' + M.fixed(meanOf(0), c.dv.dec || 0) + '; ' + verdict().word; },
      onStart: function(){ hideCue(true); tourDid('mean'); }, onInput: function(v){ Re.shift = v; paint(); sayResult(); } });

    /* ---------------------------------------------------------------- the paper (the summary, on the picture) */
    function renderPaper(){
      var c = S.ctx, st0 = S.study, secs = A.summary(c, st0);
      paper.innerHTML = '<p class="as2-kicker">Invented study for practice</p><h3 class="as2-title">' + esc(c.title) + '</h3>' +
        secs.map(function(s){ var h = s.html.replace(/<table[\s\S]*?<\/table>/, ''); return '<section class="as2-sec" data-sec="' + s.k + '"><h4>' + s.title + '</h4>' + h + '</section>'; }).join('');
      paper.querySelectorAll('.as-hl').forEach(function(el){ el.setAttribute('tabindex', '-1'); });
      lightPaper();
    }
    function partOf(id){ return PARTS2.filter(function(p){ return p.id === id; })[0]; }
    function lightPaper(){
      var p = S.pick ? partOf(S.pick) : null;
      paper.querySelectorAll('.as-hl').forEach(function(el){
        var k = el.getAttribute('data-part'), on = !!p && k === p.part;
        // "What changed" is the design sentence, "Method" the same sentence: both part A
        el.classList.toggle('is-on', on);
      });
      if(p){ var first = paper.querySelector('.as-hl.is-on'); if(first) revealIn(first); }
    }
    function revealIn(el){ if(paper.scrollHeight <= paper.clientHeight + 2) return; var a = el.getBoundingClientRect(), b = paper.getBoundingClientRect(); var to = paper.scrollTop + (a.top - b.top) - 24; try{ paper.scrollTo({ top: Math.max(0, to), behavior: K.reduced() ? 'auto' : 'smooth' }); }catch(e){ paper.scrollTop = Math.max(0, to); } }
    paper.addEventListener('click', function(e){ if(st.tab !== 'parts') return; var h = e.target.closest('.as-hl'); if(!h) return; var k = h.getAttribute('data-part'), id = { A: 'method', B: 'dv', C: 'results', D: 'ethics', E: 'sample', F: 'hyp' }[k]; hideCue(true); pickPart(id); });
    function pickPart(id){ S.pick = S.pick === id ? null : id; partTaps.forEach(function(t, i){ t.pressed(PARTS2[i].id === S.pick); }); lightPaper(); paint(); if(S.pick) say(partOf(id).name + ': ' + partLine(id)); }
    function partLine(id){
      var c = S.ctx, P = c.participants, cor = c.kind === 'r';
      switch(id){
        case 'sample': return P.n + ' ' + (P.html.match(/^\S+\s+(?:\S+\s+)?([^(;]+?)\s*\(/) || [0, 'people'])[1].replace(/^\d+\s*/, '') + (P.table && P.table[0] ? ', ' + P.table[0][1].replace(/\s*\(.*\)/, '') : '');
        case 'method': return A.METHODS[c.method] + (c.method === 'experiment' ? ': random assignment' : cor ? ': nothing changed, two things measured' : ': watched, nothing changed');
        case 'iv': return cor ? c.x.name + ' (measured, not changed)' : c.iv;
        case 'dv': return c.dv.what;
        case 'ethics': return c.ethics.map(function(e){ return A.GUIDE[e.g].name; }).join(', ');
        case 'results': return cor ? 'r = ' + A.rtxt(S.study.r2).replace(/<[^>]+>/g, '') : c.groups.map(function(g, i){ return g.label + ' ' + M.fixed(S.study.means[i], S.study.dec); }).join(' vs ');
        default: return c.hypothesis;
      }
    }

    /* ================================================================ geometry */
    function geo(W, H){
      var g = { W: W, H: H, ph: W < 700, tab: st.tab }, pad = g.ph ? 12 : 20; g.pad = pad;
      if(st.tab === 'parts'){
        var pw = g.ph ? 0 : Math.min(520, Math.max(360, W * 0.4));
        g.paper = g.ph ? null : [W - pad - pw, pad, pw, H - 2 * pad];
        var aw = W - (g.ph ? 2 * pad : pw + 3 * pad), cols = g.ph ? 2 : 3, rows = g.ph ? 4 : 2;
        var cw = aw / cols, ch = (H - 2 * pad) / rows;
        // stations in reading order along a path: sample, method (the door), what changed (the rooms), what was measured,
        // results; ethics at the door; the hypothesis on a card at the start
        var order = g.ph ? ['hyp', 'sample', 'ethics', 'method', 'iv', 'dv', 'results'] : ['hyp', 'sample', 'method', 'iv', 'dv', 'results'];
        g.st = {};
        var cells = g.ph ? [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [0, 3]] : [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]];
        order.forEach(function(id, i){ var c = cells[i]; g.st[id] = [pad + c[0] * cw, pad + c[1] * ch, cw, ch]; });
        if(!g.ph){ var m = g.st.method; g.st.ethics = [m[0] + m[2] * 0.56, m[1] + m[3] * 0.4, m[2] * 0.44, m[3] * 0.6]; g.st.method = [m[0], m[1], m[2] * 0.58, m[3]]; }
        else { g.st.results = [pad, pad + 3 * ch, aw, ch]; }
      } else if(st.tab === 'method'){
        // on a phone the door (and the switch on its sign) sits lower, clear of the queue (review 2026-12-23)
        g.door = g.ph ? [W / 2, 188] : [W / 2, Math.max(150, H * 0.3)];
        g.line = g.ph ? { x0: pad + 10, x1: W - pad - 10, y: 70 } : { x0: pad + 30, x1: W - pad - 30, y: 70 };
        var rw = g.ph ? (W - 3 * pad) / 2 : Math.min(420, (W - 3 * pad) / 2 - 40), rh = g.ph ? 190 : Math.min(260, H - g.door[1] - 120);
        g.rooms = [[W / 2 - rw - (g.ph ? pad / 2 : 30), H - pad - rh - 34, rw, rh], [W / 2 + (g.ph ? pad / 2 : 30), H - pad - rh - 34, rw, rh]];
      } else {
        var c2 = resCtx(), n = 2, bw = Math.min(g.ph ? 120 : 180, (W - 2 * pad - 80) / n - 30);
        var y0 = pad + (g.ph ? 96 : 104), y1 = H - pad - (g.ph ? 92 : 76), x0 = pad + (g.ph ? 52 : 90), x1 = W - pad - (g.ph ? 12 : 40);
        var rng = scaleOf(c2);
        g.rs = { x0: x0, x1: x1, y0: y0, y1: y1, bw: bw, cx: [], lo: rng[0], hi: rng[1],
          Y: function(v){ return y1 - (y1 - y0) * (v - rng[0]) / (rng[1] - rng[0]); }, V: function(y){ return rng[0] + (rng[1] - rng[0]) * (y1 - y) / (y1 - y0); } };
        for(var i = 0; i < n; i++) g.rs.cx.push(x0 + (x1 - x0) * (i + 0.5) / n);
      }
      return g;
    }

    /* ================================================================ tab 1: the study, drawn */
    function stationBg(b, id){ var on = S.pick === id; return '<rect class="as2-st' + (on ? ' is-on' : '') + '" x="' + r1(b[0] + 6) + '" y="' + r1(b[1] + 6) + '" width="' + r1(b[2] - 12) + '" height="' + r1(b[3] - 12) + '" rx="14"/>'; }
    function drawParts(){
      var g = G, c = S.ctx, s0 = S.study, out = [], cor = c.kind === 'r', nat = c.method === 'naturalistic', fs = g.ph ? 12 : 13;
      // the path between the stations
      var ids = g.ph ? ['hyp', 'sample', 'ethics', 'method', 'iv', 'dv', 'results'] : ['hyp', 'sample', 'method', 'iv', 'dv', 'results'];
      var pts = ids.map(function(id){ var b = g.st[id]; return [b[0] + b[2] / 2, b[1] + b[3] / 2]; });
      out.push('<path class="as2-path" d="' + pts.map(function(p, i){ return (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1]); }).join('') + '"/>');
      PARTS2.forEach(function(p){ out.push(stationBg(g.st[p.id], p.id)); });
      // hypothesis: a card with a light bulb
      var b = g.st.hyp, cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2 + (g.ph ? 10 : 6), k = Math.min(b[2], b[3]) / 160;
      out.push('<rect class="as2-card" x="' + r1(cx - 54 * k) + '" y="' + r1(cy - 34 * k) + '" width="' + r1(108 * k) + '" height="' + r1(64 * k) + '" rx="6"/>' +
        '<circle class="as2-bulb" cx="' + r1(cx - 30 * k) + '" cy="' + r1(cy - 6 * k) + '" r="' + r1(12 * k) + '"/><rect class="as2-bulbb" x="' + r1(cx - 35 * k) + '" y="' + r1(cy + 6 * k) + '" width="' + r1(10 * k) + '" height="' + r1(7 * k) + '" rx="2"/>' +
        [0, 1, 2].map(function(j){ return '<line class="as2-tline" x1="' + r1(cx - 10 * k) + '" y1="' + r1(cy - 14 * k + j * 12 * k) + '" x2="' + r1(cx + 42 * k - (j === 2 ? 16 * k : 0)) + '" y2="' + r1(cy - 14 * k + j * 12 * k) + '"/>'; }).join(''));
      // sample: a poster and a crowd
      b = g.st.sample; cx = b[0] + b[2] / 2; cy = b[1] + b[3] / 2 + (g.ph ? 10 : 6); k = Math.min(b[2], b[3]) / 160;
      out.push('<rect class="as2-poster" x="' + r1(cx - 58 * k) + '" y="' + r1(cy - 46 * k) + '" width="' + r1(42 * k) + '" height="' + r1(52 * k) + '" rx="3"/>' + [0, 1, 2].map(function(j){ return '<line class="as2-tline" x1="' + r1(cx - 52 * k) + '" y1="' + r1(cy - 34 * k + j * 11 * k) + '" x2="' + r1(cx - 22 * k) + '" y2="' + r1(cy - 34 * k + j * 11 * k) + '"/>'; }).join(''));
      for(var i = 0; i < 9; i++){ var px = cx - 8 * k + (i % 3) * 22 * k, py = cy - 22 * k + Math.floor(i / 3) * 24 * k; out.push(person(px + (Math.floor(i / 3) % 2) * 8 * k, py + 14 * k, k * 1.1, 'is-c' + (i % 3))); }
      // method: a door with a coin, a clipboard measuring two things, or an observer at a window
      b = g.st.method; cx = b[0] + b[2] / 2; cy = b[1] + b[3] / 2 + (g.ph ? 10 : 6); k = Math.min(b[2], b[3]) / 150;
      if(c.method === 'experiment'){ out.push('<rect class="as2-door" x="' + r1(cx - 24 * k) + '" y="' + r1(cy - 44 * k) + '" width="' + r1(48 * k) + '" height="' + r1(82 * k) + '" rx="4"/><circle class="as2-knob" cx="' + r1(cx + 14 * k) + '" cy="' + r1(cy) + '" r="' + r1(3 * k) + '"/><circle class="as2-coin" cx="' + r1(cx) + '" cy="' + r1(cy - 58 * k) + '" r="' + r1(11 * k) + '"/>' + txt(cx, cy - 54 * k, '?', 'as2-coint', 'middle', ' font-size="' + r1(Math.max(11, 13 * k)) + '"')); }
      else if(cor){ out.push('<rect class="as2-card" x="' + r1(cx - 30 * k) + '" y="' + r1(cy - 40 * k) + '" width="' + r1(60 * k) + '" height="' + r1(78 * k) + '" rx="5"/><rect class="as2-clip" x="' + r1(cx - 12 * k) + '" y="' + r1(cy - 46 * k) + '" width="' + r1(24 * k) + '" height="' + r1(9 * k) + '" rx="2"/>' + [0, 1].map(function(j){ return '<line class="as2-tline" x1="' + r1(cx - 20 * k) + '" y1="' + r1(cy - 20 * k + j * 22 * k) + '" x2="' + r1(cx + 20 * k) + '" y2="' + r1(cy - 20 * k + j * 22 * k) + '"/><circle class="as2-tick" cx="' + r1(cx - 20 * k) + '" cy="' + r1(cy - 20 * k + j * 22 * k) + '" r="' + r1(3 * k) + '"/>'; }).join('')); }
      else { out.push('<rect class="as2-window" x="' + r1(cx - 34 * k) + '" y="' + r1(cy - 34 * k) + '" width="' + r1(68 * k) + '" height="' + r1(50 * k) + '" rx="4"/><line class="as2-wbar" x1="' + r1(cx) + '" y1="' + r1(cy - 34 * k) + '" x2="' + r1(cx) + '" y2="' + r1(cy + 16 * k) + '"/>' + person(cx - 14 * k, cy + 36 * k, k * 1.2, 'is-c1') + '<rect class="as2-binoc" x="' + r1(cx - 22 * k) + '" y="' + r1(cy + 18 * k) + '" width="' + r1(16 * k) + '" height="' + r1(6 * k) + '" rx="2"/>'); }
      // ethics: a consent form with a pen (and a review stamp)
      b = g.st.ethics; cx = b[0] + b[2] / 2; cy = b[1] + b[3] / 2 + (g.ph ? 10 : 6); k = Math.min(b[2], b[3]) / 110;
      out.push('<rect class="as2-card" x="' + r1(cx - 22 * k) + '" y="' + r1(cy - 28 * k) + '" width="' + r1(44 * k) + '" height="' + r1(54 * k) + '" rx="4"/>' + [0, 1, 2].map(function(j){ return '<line class="as2-tline" x1="' + r1(cx - 15 * k) + '" y1="' + r1(cy - 16 * k + j * 9 * k) + '" x2="' + r1(cx + 15 * k) + '" y2="' + r1(cy - 16 * k + j * 9 * k) + '"/>'; }).join('') + '<path class="as2-sign" d="M' + r1(cx - 14 * k) + ' ' + r1(cy + 16 * k) + ' q6 -8 10 0 t10 0"/>');
      // what changed: two rooms with signs (or two measures for a correlational study)
      b = g.st.iv; cx = b[0] + b[2] / 2; cy = b[1] + b[3] / 2 + (g.ph ? 10 : 6); k = Math.min(b[2], b[3]) / 160;
      if(cor){ out.push('<line class="as2-ax" x1="' + r1(cx - 50 * k) + '" y1="' + r1(cy + 40 * k) + '" x2="' + r1(cx + 54 * k) + '" y2="' + r1(cy + 40 * k) + '"/><line class="as2-ax" x1="' + r1(cx - 50 * k) + '" y1="' + r1(cy + 40 * k) + '" x2="' + r1(cx - 50 * k) + '" y2="' + r1(cy - 44 * k) + '"/>');
        for(var q = 0; q < 8; q++) out.push(person(cx - 38 * k + q * 12 * k, cy + 30 * k - (c.direction > 0 ? q : 7 - q) * 9 * k + ((q * 7) % 3) * 3 * k, k * 0.8, 'is-c' + (q % 3))); }
      else { [0, 1].forEach(function(j){ var rx = cx - 62 * k + j * 64 * k; out.push('<rect class="as2-room is-g' + j + '" x="' + r1(rx) + '" y="' + r1(cy - 30 * k) + '" width="' + r1(58 * k) + '" height="' + r1(64 * k) + '" rx="5"/>'); for(var pp = 0; pp < 3; pp++) out.push(person(rx + 14 * k + pp * 15 * k, cy + 22 * k, k * 0.9, 'is-c' + ((pp + j) % 3))); }); }
      // what was measured: a desk with a sheet and a stopwatch
      b = g.st.dv; cx = b[0] + b[2] / 2; cy = b[1] + b[3] / 2 + (g.ph ? 10 : 6); k = Math.min(b[2], b[3]) / 160;
      out.push('<rect class="as2-desk" x="' + r1(cx - 60 * k) + '" y="' + r1(cy + 6 * k) + '" width="' + r1(120 * k) + '" height="' + r1(12 * k) + '" rx="3"/><rect class="as2-card" x="' + r1(cx - 40 * k) + '" y="' + r1(cy - 38 * k) + '" width="' + r1(38 * k) + '" height="' + r1(46 * k) + '" rx="3"/>' + [0, 1, 2].map(function(j){ return '<line class="as2-tline" x1="' + r1(cx - 34 * k) + '" y1="' + r1(cy - 28 * k + j * 10 * k) + '" x2="' + r1(cx - 8 * k) + '" y2="' + r1(cy - 28 * k + j * 10 * k) + '"/>'; }).join('') + '<circle class="as2-watch" cx="' + r1(cx + 26 * k) + '" cy="' + r1(cy - 14 * k) + '" r="' + r1(16 * k) + '"/><line class="as2-hand" x1="' + r1(cx + 26 * k) + '" y1="' + r1(cy - 14 * k) + '" x2="' + r1(cx + 26 * k) + '" y2="' + r1(cy - 26 * k) + '"/>');
      // results: a small chart of the actual numbers
      b = g.st.results; cx = b[0] + b[2] / 2; cy = b[1] + b[3] / 2 + (g.ph ? 10 : 6); k = Math.min(b[2] / 1.4, b[3]) / 160;
      var bw2 = 108 * k, bh2 = 70 * k, bx = cx - bw2 / 2, by = cy + bh2 / 2 - 6 * k;
      out.push('<rect class="as2-board" x="' + r1(bx - 12 * k) + '" y="' + r1(by - bh2 - 10 * k) + '" width="' + r1(bw2 + 24 * k) + '" height="' + r1(bh2 + 22 * k) + '" rx="6"/>');
      if(cor){ s0.points.slice(0, 30).forEach(function(qq){ var X0 = c.x.range, Y0 = c.y.range; out.push('<circle class="as2-dot" cx="' + r1(bx + bw2 * (qq[0] - X0[0]) / (X0[1] - X0[0])) + '" cy="' + r1(by - bh2 * (qq[1] - Y0[0]) / (Y0[1] - Y0[0])) + '" r="' + r1(2.4 * Math.max(1, k)) + '"/>'); }); }
      else { var mx = Math.max.apply(null, s0.means) * 1.15 || 1; s0.means.forEach(function(m, j){ var w3 = bw2 / s0.means.length; out.push('<rect class="as2-bar is-g' + Math.min(j, 1) + '" x="' + r1(bx + j * w3 + w3 * 0.18) + '" y="' + r1(by - bh2 * m / mx) + '" width="' + r1(w3 * 0.64) + '" height="' + r1(bh2 * m / mx) + '"/>'); }); }
      // the names (1 to 3 words) on each station, and the picked one's detail
      PARTS2.forEach(function(p){ var bb = g.st[p.id]; out.push(txt(bb[0] + 16, bb[1] + 28, p.name, 'as2-sname' + (S.pick === p.id ? ' is-on' : ''), 'start', ' font-size="' + fs + '"')); });
      if(S.pick){ var bb = g.st[S.pick], line = fit(partLine(S.pick), g.ph ? 12 : 12.5, bb[2] - 30); out.push(txt(bb[0] + 16, bb[1] + bb[3] - 16, line, 'as2-sline', 'start')); }
      return out.join('');
    }

    /* ================================================================ tab 2: who goes in which room */
    function layoutMe(){ Me.people = []; for(var i = 0; i < 20; i++) Me.people.push({ star: i % 5 < 2, room: -1, slot: -1, from: null }); Me.t = 1; }
    function assign(anim){
      var r = M.rng(Me.seed * 17 + (Me.mode === 'coin' ? 3 : 7)), idx = M.shuffle(r, Me.people.map(function(p, i){ return i; }));
      var rooms = [[], []];
      if(Me.mode === 'coin'){ idx.forEach(function(i){ var k = r() < 0.5 ? 0 : 1; if(rooms[k].length >= 10) k = 1 - k; rooms[k].push(i); }); }
      else { // they choose: most people with a star (already keen) pick the first room, the rest spread
        idx.forEach(function(i){ var p = Me.people[i], k = p.star ? (r() < 0.875 ? 0 : 1) : (r() < 0.33 ? 0 : 1); if(rooms[k].length >= 10) k = 1 - k; rooms[k].push(i); }); }
      Me.people.forEach(function(p){ p.from = p.room < 0 ? null : [p.room, p.slot]; });
      rooms.forEach(function(lst, k){ lst.forEach(function(i, s){ Me.people[i].room = k; Me.people[i].slot = s; }); });
      
      cancelAnimationFrame(Me.raf);
      if(!anim || K.reduced()){ Me.t = 1; paint(); sayMethod(); return; }
      var t0 = performance.now(); Me.t = 0;
      (function fr(t){ Me.t = clamp((t - t0) / 1100, 0, 1); paint(); if(Me.t < 1) Me.raf = requestAnimationFrame(fr); else sayMethod(); })(t0);
    }
    function slotXY(room, slot){ var R = G.rooms[room], cols = 5, sx = R[2] / (cols + 0.4), sy = (R[3] - 56) / 2.3; return [R[0] + sx * (0.7 + slot % cols), R[1] + 56 + sy * (0.55 + Math.floor(slot / cols))]; }
    function lineXY(i){ var L = G.line; return [L.x0 + (L.x1 - L.x0) * (i + 0.5) / 20, L.y]; }
    function starsIn(k){ return Me.people.filter(function(p){ return p.room === k && p.star; }).length; }
    function drawMethod(){
      var g = G, out = [], c = expCtx(), coin = Me.mode === 'coin', s = g.ph ? 1 : 1.3, landed = Me.t >= 1 && Me.people.length && Me.people[0].room >= 0;
      // the hallway floor, the rooms, the door with its switch
      out.push('<rect class="as2-hall" x="0" y="' + r1(g.line.y - 36) + '" width="' + g.W + '" height="' + r1(g.door[1] - g.line.y + 70) + '"/>');
      g.rooms.forEach(function(R, k){ out.push('<rect class="as2-roombig is-g' + k + '" x="' + r1(R[0]) + '" y="' + r1(R[1]) + '" width="' + r1(R[2]) + '" height="' + r1(R[3]) + '" rx="12"/>'); out.push(txt(R[0] + R[2] / 2, R[1] + 26, fit(c.groups[k].label, 15, R[2] - 20), 'as2-rname', 'middle')); });
      var dx = g.door[0], dy = g.door[1];
      out.push('<path class="as2-route" d="M' + r1(dx) + ' ' + r1(dy + 30) + ' L' + r1(g.rooms[0][0] + g.rooms[0][2] / 2) + ' ' + r1(g.rooms[0][1]) + ' M' + r1(dx) + ' ' + r1(dy + 30) + ' L' + r1(g.rooms[1][0] + g.rooms[1][2] / 2) + ' ' + r1(g.rooms[1][1]) + '"/>');
      out.push('<rect class="as2-doorbig" x="' + r1(dx - 34 * s) + '" y="' + r1(dy - 46 * s) + '" width="' + r1(68 * s) + '" height="' + r1(80 * s) + '" rx="6"/>');
      // the two door modes, side by side on the door's sign
      var sy0 = dy - 46 * s - 34; g.modeBox = [dx - 120, sy0 - 22, 240, 44];
      if(coin) out.push('<circle class="as2-coin" cx="' + r1(dx) + '" cy="' + r1(dy - 6 * s) + '" r="' + r1(14 * s) + '"/>' + txt(dx, dy - 1 * s, '?', 'as2-coint', 'middle'));
      else out.push('<path class="as2-arrows" d="M' + r1(dx - 18 * s) + ' ' + r1(dy - 6 * s) + ' h-12 l6 -6 m-6 6 l6 6 M' + r1(dx + 18 * s) + ' ' + r1(dy - 6 * s) + ' h12 l-6 -6 m6 6 l-6 6"/>');
      // the method named on the door, only once everyone is in a room
      if(landed) out.push(pill(dx, dy + 52 * s, coin ? 'Experiment' : 'Not an experiment (no random assignment)', coin ? 'is-ok is-solid' : 'is-warn is-solid', g.ph ? 13 : 15).svg);
      // the people: in line, then walking to their rooms
      Me.people.forEach(function(p, i){
        var a = p.room < 0 ? lineXY(i) : (p.from ? slotXY(p.from[0], p.from[1]) : lineXY(i)), b = p.room < 0 ? a : slotXY(p.room, p.slot), u = ease(Me.t);
        var mid = [dx, dy + 30], x, y;
        if(p.from || p.room < 0){ x = a[0] + (b[0] - a[0]) * u; y = a[1] + (b[1] - a[1]) * u; }
        else if(u < 0.5){ var v = u / 0.5; x = a[0] + (mid[0] - a[0]) * v; y = a[1] + (mid[1] - a[1]) * v; } else { var v2 = (u - 0.5) / 0.5; x = mid[0] + (b[0] - mid[0]) * v2; y = mid[1] + (b[1] - mid[1]) * v2; }
        out.push(person(x, y, g.ph ? 1 : 1.35, 'is-c' + (i % 3)) + (p.star ? star(x + 8 * (g.ph ? 1 : 1.35), y - 22 * (g.ph ? 1 : 1.35), g.ph ? 5 : 6.5) : ''));
      });
      if(Me.people[0].room < 0) out.push(txt(g.line.x0, g.line.y - 44, g.ph ? '★ already keen to study' : '20 volunteers; ★ already keen to study', 'as2-lab', 'start'));
      if(landed && Me.people[0].room >= 0) g.rooms.forEach(function(R, k){ out.push(txt(R[0] + R[2] / 2, R[1] + R[3] + 22, '★ ' + starsIn(k) + ' of 10', 'as2-lab', 'middle')); });
      return out.join('');
    }

    /* ================================================================ tab 3: the result */
    function resCtx(){ return expCtx(); }
    function scaleOf(c){ var dv = c.dv, hi = dv.max || (dv.base[1] + dv.gap[1]) * 1.4; return [0, hi]; }
    function baseMeans(){ var c = resCtx(), st0 = A.study(c, 'support', M.rng(11)); return [st0.means[c.predict[0]], st0.means[c.predict[1]]]; }
    function rGroups(){ var c = resCtx(); return [c.groups[c.predict[0]], c.groups[c.predict[1]]]; }
    function spanOf(){ var c = resCtx(); return Math.max(c.dv.gap[1] * 1.6, (scaleOf(c)[1] - scaleOf(c)[0]) * 0.25); }
    function meanOf(i){ var b = baseMeans(); return i === 0 ? clamp(b[0] + Re.shift * spanOf(), scaleOf(resCtx())[0] + 0.5, scaleOf(resCtx())[1] - 0.5) : b[i]; }
    // ten participants' scores per group: fixed offsets around each group's mean (a sample), redrawn by New sample
    function scores(){
      if(Re.scores) return Re.scores;
      var c = resCtx(), r = M.rng(Re.seed * 31 + 5), sd = Math.max(c.dv.gap[0] * 0.75, (scaleOf(c)[1]) * 0.05), out = [];
      for(var g2 = 0; g2 < 2; g2++){ var o = []; for(var i = 0; i < 10; i++) o.push(M.normal(r, 0, sd)); var m = o.reduce(function(a, b){ return a + b; }, 0) / 10; out.push(o.map(function(v){ return v - m; })); }
      Re.scores = { off: out, sd: sd }; return Re.scores;
    }
    function groupScores(i){ var c = resCtx(), lo = scaleOf(c)[0], hi = scaleOf(c)[1], d = c.dv.dec || 0; return scores().off[i].map(function(o){ return M.round(clamp(meanOf(i) + o, lo, hi), d); }); }
    /* What the drawn result can claim: the difference between the two groups the hypothesis compares, measured against
       how much it would wobble by chance (about two standard errors, from the drawn scores): a teaching rule for
       "statistically significant", said so in "?". */
    function verdict(){
      var c = resCtx(), a = groupScores(0), b = groupScores(1);
      var ma = Stats.mean(a), mb = Stats.mean(b), se = Math.sqrt(Stats.sampleVariance(a) / a.length + Stats.sampleVariance(b) / b.length), diff = ma - mb, sig = Math.abs(diff) > 2 * se;
      return { diff: diff, se: se, sig: sig, ma: ma, mb: mb, word: !sig ? 'Does not support' : diff > 0 ? 'Supports' : 'Refutes' };
    }
    function drawResult(){
      var g = G, rs = g.rs, c = resCtx(), out = [], d = c.dv.dec || 0, v = verdict();
      out.push(txt(rs.x0 - (g.ph ? 44 : 74), rs.y0 - 30, fit(c.dv.axis, 13, g.W - 2 * g.pad - 10), 'as2-axt', 'start'));
      var step = T.niceStep(rs.hi - rs.lo, 4);
      for(var y = rs.lo; y <= rs.hi + 1e-9; y += step) out.push('<line class="as2-grid" x1="' + r1(rs.x0) + '" y1="' + r1(rs.Y(y)) + '" x2="' + r1(rs.x1) + '" y2="' + r1(rs.Y(y)) + '"/>' + txt(rs.x0 - 8, rs.Y(y) + 4, M.fmt(y, 4), 'as2-tick', 'end'));
      rGroups().forEach(function(gr, i){
        var cx = rs.cx[i], sc = groupScores(i), m = Stats.mean(sc);
        out.push('<rect class="as2-deskr" x="' + r1(cx - rs.bw / 2) + '" y="' + r1(rs.y1) + '" width="' + r1(rs.bw) + '" height="14" rx="4"/>');
        // each participant's paper, at their score
        sc.forEach(function(v2, j){ var px = cx - rs.bw * 0.34 + (j % 5) * rs.bw * 0.17, py = rs.Y(v2); out.push('<rect class="as2-sheet is-g' + Math.min(i, 1) + '" x="' + r1(px - 7) + '" y="' + r1(py - 5) + '" width="14" height="10" rx="2"/>'); });
        out.push('<line class="as2-mean is-g' + Math.min(i, 1) + '" x1="' + r1(cx - rs.bw / 2 - 6) + '" y1="' + r1(rs.Y(m)) + '" x2="' + r1(cx + rs.bw / 2 + 6) + '" y2="' + r1(rs.Y(m)) + '"/>');
        var lp = g.ph ? pill(cx, rs.y1 + 58, 'Mean ' + M.fixed(m, d), 'is-g' + Math.min(i, 1), 12.5) : pill(cx + rs.bw / 2 + 10, rs.Y(m), 'Mean ' + M.fixed(m, d), 'is-g' + Math.min(i, 1), 12.5, 'start');
        if(!g.ph && lp.box[2] > (i < 1 ? rs.cx[i + 1] - rs.bw / 2 - 4 : g.W - 4)) lp = pill(cx - rs.bw / 2 - 10, rs.Y(m), 'Mean ' + M.fixed(m, d), 'is-g' + Math.min(i, 1), 12.5, 'end');
        out.push(lp.svg);
        out.push(txt(cx, rs.y1 + 36, fit(gr.label, 13.5, (rs.x1 - rs.x0) / 2 - 8), 'as2-gname', 'middle'));
      });
      // the claim, from the drawn papers
      var cls = v.word === 'Supports' ? 'is-ok is-solid' : v.word === 'Does not support' ? 'is-mute' : 'is-warn is-solid', pr = pill(rs.x0 - (g.ph ? 40 : 70), rs.y0 - 66, 'Predicted: ' + rGroups()[0].label + ' higher', 'is-g0', g.ph ? 12.5 : 13.5, 'start');
      var cl = pill(rs.x1, rs.y0 - 66, v.word, cls, g.ph ? 13 : 14, 'end');
      if(cl.box[0] < pr.box[2] + 6) cl = pill(rs.x1, rs.y0 - 66 + 32, v.word, cls, 13, 'end');
      out.push(pr.svg, cl.svg);
      return out.join('');
    }

    /* ================================================================ paint, controls, words */
    function paint(){
      if(!G) return;
      gDyn.innerHTML = st.tab === 'parts' ? drawParts() : st.tab === 'method' ? drawMethod() : drawResult();
      placeControls(); causeNow();
    }
    function drawStatic(){ gStatic.innerHTML = '<defs><filter id="as2f-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-opacity=".18"/></filter></defs><rect class="as2-bg" x="0" y="0" width="' + G.W + '" height="' + G.H + '"/>'; }
    function placeControls(){
      var t = st.tab, k = layer.scale();
      partTaps.forEach(function(tp, i){ tp.el.hidden = t !== 'parts'; if(t === 'parts'){ var b = G.st[PARTS2[i].id]; tp.place([b[0] + 6, b[1] + 6, b[2] - 12, b[3] - 12]); } });
      seg.hidden = t !== 'method'; if(t === 'method' && G.modeBox){ seg.style.left = G.modeBox[0] * k + 'px'; seg.style.top = G.modeBox[1] * k + 'px'; seg.style.width = G.modeBox[2] * k + 'px'; doorTaps.forEach(function(tp, i){ tp.pressed(Me.people[0].room >= 0 && (i === 0 ? 'coin' : 'choose') === Me.mode); }); }
      hMean.hide(t !== 'result'); if(t === 'result') hMean.place();
      newB.hidden = t !== 'parts'; flipB.hidden = t !== 'method' || Me.people[0].room < 0; sampleB.hidden = t !== 'result';
      paper.hidden = t !== 'parts';
      if(t === 'parts' && G.paper){ paper.classList.add('is-on-pic'); paper.style.left = (G.paper[0] * k + sceneBox.offsetLeft) + 'px'; paper.style.top = (G.paper[1] * k + sceneBox.offsetTop) + 'px'; paper.style.width = G.paper[2] * k + 'px'; paper.style.height = G.paper[3] * k + 'px'; }
      else paper.classList.remove('is-on-pic'), paper.style.cssText = paper.hidden ? 'display:none' : '';
      sceneBox.setAttribute('aria-label', sceneLabel());
    }
    function sceneLabel(){
      if(st.tab === 'parts') return 'The study drawn as stations: hypothesis, sample, method, ethics, what changed, what was measured, results. ' + (S.pick ? partOf(S.pick).name + ': ' + partLine(S.pick) : 'Tap a station to find it in the summary.');
      if(st.tab === 'method') return Me.people[0].room < 0 ? '20 volunteers wait at a door; 8 already keen to study (stars).' : (Me.mode === 'coin' ? 'A coin flip sorted them' : 'They chose') + ': ' + starsIn(0) + ' keen people in the first room and ' + starsIn(1) + ' in the second.';
      var v = verdict(), c = resCtx(); return rGroups().map(function(g2, i){ return g2.label + ' mean ' + M.fixed(Stats.mean(groupScores(i)), c.dv.dec || 0); }).join(', ') + '. ' + v.word + '.';
    }
    function causeNow(){
      if(st.tab === 'parts'){
        if(!S.pick) return cause.set([{ t: 'Tap a part of the study', role: 'you' }, { t: 'its sentence lights up', role: 'ink' }]);
        var p = partOf(S.pick), what = { sample: 'who was studied', method: 'how people got into groups', iv: S.ctx.kind === 'r' ? 'measured, not changed' : 'what the researchers changed', dv: 'the operational definition', ethics: 'how people were protected', results: 'what happened', hyp: 'what was predicted' }[S.pick];
        return cause.set([{ t: p.name, role: 'you' }, { t: what, role: 'ink' }, { t: 'part ' + p.part + ' of the AAQ', role: 'ink' }]);
      }
      if(st.tab === 'method'){
        if(Me.people[0].room < 0) return cause.set([{ t: 'Choose how people get into the rooms', role: 'you' }, { t: 'coin flip or their choice', role: 'ink' }]);
        if(Me.t < 1) return cause.set([{ t: Me.mode === 'coin' ? 'Coin flip' : 'They choose', role: 'you' }, { t: '…', role: 'ink' }]);
        var a = starsIn(0), b = starsIn(1), even = Math.abs(a - b) <= 2;
        return Me.mode === 'coin' ? cause.set([{ t: 'Coin flip', role: 'ok' }, { t: 'keen people ' + a + ' and ' + b, role: 'ink' }, { t: even ? 'groups alike: can show cause' : 'mostly alike: can show cause', role: 'ok' }])
          : cause.set([{ t: 'They choose', role: 'warn' }, { t: 'keen people ' + a + ' and ' + b, role: 'warn' }, { t: 'a third variable: no cause', role: 'warn' }]);
      }
      var v = verdict(), c = resCtx(), d = c.dv.dec || 0;
      return cause.set([{ t: 'Difference ' + M.fixed(Math.abs(v.ma - v.mb), d), role: 'ink' }, { t: v.sig ? 'more than chance' : 'could be chance', role: v.sig ? 'ok' : 'ink' }, { t: v.word, role: v.word === 'Supports' ? 'ok' : v.sig ? 'warn' : 'ink' }]);
    }
    function sayMethod(){ say(sceneLabel()); }
    function sayResult(){ say(sceneLabel()); }

    /* ================================================================ cue, tour, tabs */
    var CUE = {
      parts: { text: 'Tap a part of the study', at: function(){ if(!G || !G.st) return [0, 0]; var b = G.st.sample; return [b[0] + b[2] / 2, b[1] + b[3] - 14]; }, side: 'above' },
      method: { text: 'Tap Coin flip or They choose', at: function(){ return G && G.modeBox ? [G.door[0] + 150, G.modeBox[1] + 22] : [0, 0]; }, side: function(){ return G && G.ph ? 'below' : 'right'; } },
      result: { text: 'Drag this group’s result', at: function(){ return G && G.rs ? [G.rs.cx[0], G.rs.Y(meanOf(0)) - 30] : [0, 0]; }, side: 'above' } };
    var cues = {}; TABS.forEach(function(t){ var co = { key: 'appsych-as-' + t.value, text: CUE[t.value].text, at: function(){ return CUE[t.value].at(); } };
      Object.defineProperty(co, 'side', { get: function(){ var sd = CUE[t.value].side; return typeof sd === 'function' ? sd() : sd; } }); cues[t.value] = K.cue(layer, co); });
    function hideCue(used){ var c = cues[st.tab]; if(c && c.active()) c.hide(used); }
    function showCue(){ if(st.mode !== 'explore') return; var c = cues[st.tab]; if(!c) return; if(c.active()) c.place(); else c.show(); }
    stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target) || paper.contains(e.target)) hideCue(true); }, true);
    var TOUR = {
      parts: [{ id: 'part', text: 'Tap a part of the drawn study: its sentence lights up in the summary.', target: function(){ return partTaps[0].el; } }, { id: 'new', text: 'New study gives you another invented study to take apart.', target: function(){ return newB; } }],
      method: [{ id: 'door', text: 'Coin flip or They choose: watch who ends up in each room.', target: function(){ return doorTaps[0].el; } }],
      result: [{ id: 'mean', text: 'Drag this group’s result up or down and read what the study can claim.', target: function(){ return hMean.knob; } }, { id: 'sample', text: 'New sample: the same means, new people.', target: function(){ return sampleB; } }] };
    var tours = {}; TABS.forEach(function(t){ tours[t.value] = K.tour({ key: 'appsych-as-' + t.value, label: 'Show me how', steps: TOUR[t.value], onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } }); });
    function tourDid(id){ var tr = tours[st.tab]; if(tr && tr.active()) tr.did(id); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tours[st.tab].start(true); }
    function stopAll(){ cancelAnimationFrame(Me.raf); if(Me.t < 1){ Me.t = 1; } TABS.forEach(function(t){ if(tours[t.value].active()) tours[t.value].stop(); }); }
    function setTab(v){
      if(v === st.tab) return; stopAll(); hideCue(false);
      st.tab = v; stage.setAttribute('data-tab', v); head.purpose(PURPOSE[v]);
      try{ history.replaceState(null, '', location.pathname + location.search + '#' + HASH[v]); }catch(e){}
      layoutNow(true); showCue();
    }
    function layoutNow(force){
      if(stage.hidden) return;
      var r = sceneBox.getBoundingClientRect(); if(!r.width || !r.height || sceneBox.offsetParent === null) return;
      var Wd = Math.max(300, Math.round(r.width)), H = Math.max(300, Math.round(r.height));
      if(!force && G && G.W === Wd && G.H === H && G.tab === st.tab) return;
      svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + H); svg.setAttribute('width', Wd); svg.setAttribute('height', H);
      G = geo(Wd, H); drawStatic(); paint();
      var c = cues[st.tab]; if(c && c.active()) c.place();
    }
    var ref = document.createElement('div'); ref.className = 'ls-sec as2-ref'; ref.innerHTML = refHtml();
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx0.studio && ctx0.studio.close) try{ ctx0.studio.close(); }catch(x){} if(st.mode !== 'explore' && ctx0.go) ctx0.go('explore'); setTimeout(startTour, 60); });
    function shown(mode){ st.mode = mode; if(mode !== 'explore'){ stopAll(); hideCue(false); return; } setTimeout(function(){ layoutNow(true); showCue(); }, 30); }
    if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(false); }, 60); }).observe(sceneBox); }
    else window.addEventListener('resize', function(){ layoutNow(false); });
    try{ new MutationObserver(function(){ if(G){ drawStatic(); paint(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layoutNow(true); });
    renderPaper();

    window.__as2 = { S: function(){ return { tab: st.tab, pick: S.pick, ctx: S.ctx.id, built: S.ctx.built || null, method: S.ctx.method, mode: Me.mode, rooms: Me.people.map(function(p){ return p.room; }), stars: [starsIn(0), starsIn(1)], t: Me.t, shift: Re.shift }; },
      G: function(){ return G; }, verdict: verdict, groupScores: groupScores, resCtx: resCtx, partLine: partLine, A: A,
      busy: function(){ return Me.t < 1; },
      set: function(o){
        if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.study){ var c = contexts.filter(function(x){ return x.id === o.study; })[0]; if(c){ S.ctx = c.factory ? A.buildStudy(c, M.rng(o.seed || 7)) : c; S.study = A.study(S.ctx, 'support', M.rng(11)); S.pick = null; Re.scores = null; Re.shift = 0; renderPaper(); } }
        if(o.pick !== undefined){ S.pick = null; if(o.pick) pickPart(o.pick); }
        if(o.mode){ Me.mode = o.mode; Me.seed = o.mseed || 1; assign(false); }
        if(o.line){ layoutMe(); }
        if(o.shift != null){ Re.shift = o.shift; hMean.value(o.shift); }
        if(o.sample){ Re.seed = o.sample; Re.scores = null; }
        if(G && st.tab === 'result') G = geo(G.W, G.H);
        paint();
      } };
    return { stage: stage, ref: ref, shown: shown };
  }
  function refHtml(){
    return '<p class="as2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this tab, step by step.</p>' +
      '<h3 class="ls-title-l">The study: reading a summary for the AAQ</h3><p>The article analysis question gives you one study summary (Introduction, Participants, Method, Results) and asks for six things: <b>A</b> the research method, <b>B</b> an operational definition (how this study measured a variable: what was counted or scored, on what scale, when), <b>C</b> what a statistic shows for these groups, <b>D</b> an ethical guideline the summary describes and how it was applied, <b>E</b> whether the results generalize to a named population, argued from who the participants were, and <b>F</b> whether the results support the hypothesis, with a specific result.</p>' +
      '<h3 class="ls-title-l">Method: random assignment</h3><p>An <b>experiment</b> needs a variable the researchers change (the independent variable) and <b>random assignment</b>: chance decides each person’s group, so the groups start alike in everything else, including traits nobody measured. Only then can a difference in the outcome be blamed on the change. When people choose their own group, the groups can differ in another way (a <b>third variable</b>, such as already being keen), so the study cannot show cause: the door then reads Not an experiment (no random assignment); some textbooks call such a comparison a quasi-experiment. Random <b>sampling</b> is different: it decides who is in the study at all, which matters for generalizing.</p>' +
      '<p class="bt-small">In this picture, 8 of the 20 volunteers are already keen to study (stars). A coin flip usually splits them about evenly; when people choose, most keen people pick the first room.</p>' +
      '<h3 class="ls-title-l">Result: what a study can claim</h3><p>A result <b>supports</b> a hypothesis when the predicted group does better by more than chance would explain (statistically significant), <b>does not support</b> it when the difference could plausibly be due to chance, and <b>refutes</b> it (the result runs opposite to it) when the other group does better by more than chance. A study never proves a hypothesis. Statistical significance is not the size of a difference.</p>' +
      '<p class="bt-small">Here a difference counts as more than chance when it is larger than about two standard errors of the difference, worked out from the ten drawn scores in each group: a teaching rule close to the usual test, not the exact test. Every study is invented for practice.</p>' +
      '<p class="bt-small">Sources: OpenStax Psychology 2e, 2.2 to 2.4; the AP® Psychology course framework and the 2025 and 2026 scoring guidelines for the article analysis question.</p>' +
      '<p class="ml-notes">Notes for this topic: <a href="../notes/research-methods.html">Research methods</a></p>';
  }

  T.mount('article-studio', function(app, data){
    var ctx = { studio: null, go: null }, ex = null;
    var md = T.kit2(app, { slug: 'article-studio',
      explore: function(host){ ex = explore2(app, data, ctx, window.LevlKit2); host.appendChild(ex.stage); host.appendChild(ex.ref); return { stage: ex.stage, ref: ex.ref, shown: function(m){ ex.shown(m); }, ready: function(s){ ctx.studio = s; } }; },
      quiz: function(host){ quiz(host, data); } });
    ctx.go = function(m){ md.show(m, true); };
  });

  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    var byId = {}; (data.contexts || []).forEach(function(c){ byId[c.id] = c; });
    /* Review 2026-12-23. (1) The shared drill shows the "Parts to practice" picker only for kinds some context lists
       in types, and these contexts list none, so the picker never rendered and the design, results and ethics kinds
       could not be reached: every context serves every kind, so each gets the full list here (the shared code is not
       changed). (2) A context is drawn uniformly, so each of the six written studies came up as often as a factory
       of new studies: each factory context is listed three times, so new invented studies come up about two times
       in three. */
    var dq = {}; for(var k in data) dq[k] = data[k];
    dq.contexts = [];
    (data.contexts || []).forEach(function(c){ var c2 = c; if(!c.types){ c2 = {}; for(var j in c) c2[j] = c[j]; c2.types = A.TYPES.slice(); } for(var n = 0; n < (c.factory ? 3 : 1); n++) dq.contexts.push(c2); });
    T.drill(host, dq, { slug: 'article-studio', noun: 'drill',
      generate: function(r, ctx, type){ return A.generate(r, ctx, type); },
      types: A.TYPES.map(function(t){ return { value: t, label: A.TYPE_LABEL[t] }; }),
      typeLabel: 'Parts to practice',
      newLabel: 'New study',
      title: function(p){ return A.TYPE_LABEL[p.type] + ': ' + (p.built || byId[p.ctx]).title; },
      extra: function(el, p, api){
        el.innerHTML = paperHtml(p.built || byId[p.ctx], p.study, { phone: phone() });
        api.paper = el.querySelector('.as-paper');
        look(api, 0);
      },
      onStep: function(s, right, api){
        var k = STEP_PART[s.key], paper = api.paper;
        if(!paper.querySelector('.as-tag[data-part="' + k + '"]')){
          var first = paper.querySelector('.as-hl[data-part="' + k + '"]');
          if(first){ var t = document.createElement('span'); t.className = 'as-tag is-done'; t.setAttribute('data-part', k); t.setAttribute('aria-hidden', 'true'); t.textContent = k; first.parentNode.insertBefore(t, first); }
        }
        paper.querySelectorAll('.as-hl[data-part="' + k + '"]').forEach(function(el){ el.classList.add('is-on', 'is-kept'); });
        look(api, api.problem.steps.indexOf(s) + 1);
      }
    });
  }
  /* The section to read for the current step gets a soft edge (the readers'
     advice: mine the summary), and comes into view on the stage. */
  function look(api, i){
    var paper = api.paper, s = api.problem.steps[i];
    paper.querySelectorAll('.as-sec').forEach(function(x){ x.classList.remove('is-look'); });
    if(!s) return;
    var sec = paper.querySelector('.as-sec[data-sec="' + SECTION_OF[STEP_PART[s.key]] + '"]');
    if(sec){ sec.classList.add('is-look'); setTimeout(function(){ reveal(sec.querySelector('h4')); }, 30); }
  }
})();
