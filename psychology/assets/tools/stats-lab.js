/* Stats lab trainer page, tools v2 (docs/tools-v2-appsych-stats-lab-brief.md; standard docs/tools-v2-standard.md).
   OWNED BY THIS TOOL ONLY. Mounts into #app with ApPsychTools.kit2 (psy-tools.js): Explore is this tool's own stage on
   the shared kit (assets/course/tool-kit2.js), full width; Test yourself is the step drill (record ids
   stats-lab:<context>:<step>, ?seed= and #quiz). The model is ApPsychMath.statsLab
   (psychology/assets/tools/math/stats-lab.js); the content psychology/data/tools/stats-lab.json.

   Explore: six tabs, one idea each, the control on the picture and the numbers on a board beside it (below on a phone):
     1 Center        nine dots on a plank over a number line; drag any dot. The plank rests on a wedge at the mean (the
                     balance point), a flag marks the median, a ring the mode. Board: each worked from the dots.
     2 Spread        the same dots: a bracket for the range, a stick from each dot to the mean line, and the band one
                     standard deviation either side. Board: range and SD from the dots.
     3 Skew          forty people stacked by score; drag the tail out to the right or left. The wedge (mean), flag
                     (median) and peak (mode) move apart, the mean most. Board: the shape and the measure to report.
     4 Normal curve  two hundred test takers standing in columns by score make the bell; drag "You". The people below
                     you are lit and counted; z and the percent below (by the 68-95-99.7 rule at whole SDs).
     5 Correlation   twenty students as points; drag r on the gauge, the points walk to their new places; Third
                     variable draws what could cause both. Board: r from the points drawn, in words.
     6 Significance  two groups' scores as rows of dots; drag the second group's mean; People per group changes n. A
                     ruler of the differences chance alone tends to give, the result as a flag. Board: p, the verdict,
                     the effect size.
   Every number on the picture and in the cause line is computed from what is drawn at that frame (drawn values chase
   their targets; labels round the drawn value). Colors: the mean cerulean, the median vermillion, the mode green,
   spread purple, you cerulean. */
(function(){
  'use strict';
  var T = window.ApPsychTools, M = window.ApPsychMath, P = window.ApPsychPlot;
  if(!T || !M || !M.statsLab || M.statsLab.stub) return;
  var SL = M.statsLab, S = M.Stats(), esc = T.esc;
  function E(fn, args){ return S.evaluate({ fn: fn, args: args }); }
  var MEAS = null;
  function textW(t, size, weight){
    try{ if(!MEAS) MEAS = document.createElement('canvas').getContext('2d'); MEAS.font = (weight || 700) + ' ' + size + 'px ' + ((getComputedStyle(document.body).getPropertyValue('--font-ui') || '').trim() || 'sans-serif'); return MEAS.measureText(String(t)).width; }
    catch(e){ return String(t).length * size * 0.56; }
  }
  function r1(v){ return Math.round(v * 10) / 10; }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function mi(s){ return String(s).replace(/^-/, '−'); }
  function f1(x){ return mi(M.fixed(x, 1)); }
  function f2(x){ return mi(M.fixed(x, 2)); }
  function txt(x, y, s, cls, anchor, fs, extra){ return '<text class="' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (fs ? ' font-size="' + fs + '"' : '') + (extra || '') + '>' + esc(s) + '</text>'; }
  function tlines(x, y, ls, cls, anchor, fs, gap){ gap = gap || Math.round(fs * 1.35); return '<text class="' + cls + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' font-size="' + fs + '">' + ls.map(function(l, i){ return '<tspan x="' + r1(x) + '"' + (i ? ' dy="' + gap + '"' : '') + '>' + esc(l) + '</tspan>'; }).join('') + '</text>'; }
  function txtIn(x, y, s, cls, fs, x0, x1, anchor){ var w = textW(s, fs, 800) / 2 + 2; return txt(clamp(x, x0 + w, x1 - w), y, s, cls, 'middle', fs); }
  function pill(x, y, s, cls, fs){ fs = fs || 13; var w = Math.ceil(textW(s, fs, 800)) + 18, h = fs + 12, x0 = x - w / 2; return '<g class="sl2-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '"/>' + txt(x, y + fs * 0.36, s, '', 'middle', fs) + '</g>'; }
  /* a sign under a tap target: the text is centered in the part left of the kit's hand badge (26 px at 5 px from
     the right edge, plus a 5 px gap) and shrinks down to 11 px rather than run under it (review S10) */
  function sign(bb, t, on, fs){
    fs = fs || 13; var room = bb[2] - 44, w = textW(t, fs, 800);
    if(w > room) fs = Math.max(11, Math.floor(fs * room / w * 10) / 10);
    return '<rect class="sl2-sign' + (on ? ' is-on' : '') + '" x="' + r1(bb[0]) + '" y="' + r1(bb[1]) + '" width="' + r1(bb[2]) + '" height="' + r1(bb[3]) + '" rx="9"/>' + txt(bb[0] + 8 + room / 2, bb[1] + bb[3] / 2 + fs * 0.38, t, 'sl2-signtx', 'middle', fs);
  }
  function boardBg(B, title, foot){
    return '<rect class="sl2-board" x="' + r1(B.x) + '" y="' + r1(B.y) + '" width="' + r1(B.w) + '" height="' + r1(B.h) + '" rx="14"/><rect class="sl2-pin" x="' + r1(B.x + B.w / 2 - 22) + '" y="' + r1(B.y - 4) + '" width="44" height="9" rx="3"/>' +
      (title ? txt(B.x + 16, B.y + 30, title, 'sl2-bt', 'start', 15) : '') + (foot ? txt(B.x + 16, B.y + B.h - 14, foot, 'sl2-foot', 'start', 12) : '');
  }
  function wedge(x, y, s, cls){ return '<path class="sl2-wedge ' + (cls || '') + '" d="M' + r1(x) + ' ' + r1(y) + ' l' + r1(-s * 0.7) + ' ' + r1(s) + ' h' + r1(s * 1.4) + ' Z"/>'; }
  function flag(x, y0, y1, cls){ return '<g class="sl2-flag ' + (cls || '') + '"><line x1="' + r1(x) + '" x2="' + r1(x) + '" y1="' + r1(y0) + '" y2="' + r1(y1) + '"/><path d="M' + r1(x) + ' ' + r1(y1) + ' l16 6 l-16 6 Z"/></g>'; }
  function person(x, y, s, cls){ return '<g class="sl2-tok ' + (cls || '') + '"><circle cx="' + r1(x) + '" cy="' + r1(y - s * 0.78) + '" r="' + r1(s * 0.2) + '"/><path d="M' + r1(x - s * 0.27) + ' ' + r1(y) + ' Q' + r1(x - s * 0.27) + ' ' + r1(y - s * 0.55) + ' ' + r1(x) + ' ' + r1(y - s * 0.55) + ' Q' + r1(x + s * 0.27) + ' ' + r1(y - s * 0.55) + ' ' + r1(x + s * 0.27) + ' ' + r1(y) + ' Z"/></g>'; }

  var TABS = [{ value: 'center', label: 'Center', short: 'Center' }, { value: 'spread', label: 'Spread', short: 'Spread' }, { value: 'skew', label: 'Skew', short: 'Skew' },
    { value: 'normal', label: 'Normal curve', short: 'Normal' }, { value: 'corr', label: 'Correlation', short: 'Correlation' }, { value: 'sig', label: 'Significance', short: 'Significance' }];
  var PURPOSE = { center: 'See where the mean, median and mode sit, and why.', spread: 'See what the range and the standard deviation measure.', skew: 'See which measure of center a long tail pulls.',
    normal: 'See where a score sits on the normal curve: z and percentile.', corr: 'See what a correlation coefficient looks like, and what it cannot show.', sig: 'See when a difference between groups is statistically significant.' };
  var HASH = { center: 'center', spread: 'spread', skew: 'skew', normal: 'normal', corr: 'correlation', sig: 'significance' };
  var NS = [10, 20, 40, 80], SIG_SEED = 11, CORR_SEED = 4242, TOK = SL.tokens(200);

  function explore2(app, data, ctx, K){
    var st = { tab: 'center', mode: 'explore', set: 0, vals: SL.SETS[0].values.slice(), sk: 4, sc: 0, x: 115, pair: 1, r: -6, third: false, n: 1, diff: 8 };
    var h0 = (location.hash.match(/^#(center|spread|skew|normal|correlation|significance)\b/) || [])[1];
    if(h0) TABS.forEach(function(t){ if(HASH[t.value] === h0) st.tab = t.value; });
    var G = null, Dr = {}, Tg = {}, SC = {}, raf = 0, last = 0;
    function setT(k, v, sc){ Tg[k] = v; SC[k] = sc || 1; if(Dr[k] == null || K.reduced()){ Dr[k] = v; if(K.reduced() && G) fadeIn(); } kick(); }
    function kick(){ if(!raf){ last = performance.now(); raf = requestAnimationFrame(step); } }
    function step(t){
      var dt = Math.min(64, t - last); last = t; var moving = false, a = 1 - Math.exp(-dt / 95);
      Object.keys(Tg).forEach(function(k){ var v = Tg[k]; if(Array.isArray(v)){ var d0 = Dr[k] || v.slice(), mv = false; Dr[k] = v.map(function(x, i){ var d = x - (d0[i] == null ? x : d0[i]); if(Math.abs(d) <= SC[k] * 0.004) return x; mv = true; return d0[i] + d * a + (d > 0 ? 1 : -1) * Math.min(Math.abs(d) * (1 - a), SC[k] * 0.0006 * dt); }); if(mv) moving = true; return; }
        var dd = v - Dr[k], e = SC[k] * 0.004; if(Math.abs(dd) <= e){ Dr[k] = v; return; } Dr[k] += dd * a + (dd > 0 ? 1 : -1) * Math.min(Math.abs(dd) * (1 - a), SC[k] * 0.0006 * dt); if(Math.abs(v - Dr[k]) <= e) Dr[k] = v; else moving = true; });
      paint(); raf = moving && !stage.hidden ? requestAnimationFrame(step) : 0;
      if(!raf){ Object.keys(Tg).forEach(function(k){ Dr[k] = Array.isArray(Tg[k]) ? Tg[k].slice() : Tg[k]; }); }
    }
    function settleAll(){ cancelAnimationFrame(raf); raf = 0; Object.keys(Tg).forEach(function(k){ Dr[k] = Array.isArray(Tg[k]) ? Tg[k].slice() : Tg[k]; }); }
    function fadeIn(){ gDyn.classList.remove('sl2-fade'); void gDyn.getBoundingClientRect(); gDyn.classList.add('sl2-fade'); }

    var stage = document.createElement('div'); stage.className = 'sl2'; stage.setAttribute('data-tab', st.tab);
    var tabs = K.tabs({ label: 'What to explore', big: true, value: st.tab, items: TABS, onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'sl2-scene';
    sceneBox.innerHTML = '<svg class="sl2-svg" role="img" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="sl2-dyn"></g></svg>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), gDyn = svg.querySelector('.sl2-dyn');
    var layer = K.layer(sceneBox);
    var linesEl = document.createElement('div'); linesEl.className = 'sl2-lines';
    var cause = K.cause({ label: 'Why' }); linesEl.appendChild(cause.el); stage.appendChild(linesEl);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var sayT = 0;
    function say(t){ clearTimeout(sayT); sayT = setTimeout(function(){ live.textContent = t; }, 250); }
    function used(id){ hideCue(true); tourDid(id); }
    function SET(){ return SL.SETS[st.set]; }
    function SCL(){ return SL.SCALES[st.sc]; }
    function PAIR(){ return SL.PAIRS[st.pair]; }
    function bounds(){ return G ? [G.S.x + 4, G.S.y + 4, G.S.x + G.S.w - 4, G.S.y + G.S.h - 2] : [0, 0, 1, 1]; }

    /* ---- the numbers, always from the values themselves */
    function stats(v){ return { mean: E('mean', [v]), median: E('median', [v]), range: E('range', [v]), sd: E('sd', [v]), min: E('min', v), max: E('max', v), mode: SL.modeInfo(v), sum: E('sum', [v]) }; }
    function skewVals(sk){ return SL.skewValues((sk - 4) / 4, 40, 50, 10, 5).map(function(v){ return clamp(v, 0, 100); }); }
    function corrPts(r){ return SL.corrRaw(r / 10, 20, CORR_SEED + st.pair, PAIR()); }
    function sigScores(diff){ var g = SL.sigGroups(NS[st.n], SIG_SEED + st.n); return { a: g.a.map(function(z){ return 50 + 10 * z; }), b: g.b.map(function(z){ return 50 + diff + 10 * z; }) }; }

    /* ---- controls */
    function stepKey(v, k, sh, a, big, lo, hi){ var d = k === 'ArrowRight' || k === 'ArrowUp' ? (sh ? big : a) : k === 'ArrowLeft' || k === 'ArrowDown' ? -(sh ? big : a) : k === 'PageUp' ? big : k === 'PageDown' ? -big : k === 'Home' ? -1e9 : k === 'End' ? 1e9 : null; return d == null ? undefined : clamp(Math.round(v + d), lo, hi); }
    var dotH = [];
    for(var di = 0; di < 9; di++) (function(i){
      dotH.push(K.handle(layer, { key: null, quiet: true, label: 'Value ' + (i + 1), value: st.vals[i], min: 0, max: 50, step: 1, chip: false, dir: function(){ return 0; }, bounds: bounds,
        keys: function(v, k, sh){ return stepKey(v, k, sh, 1, 5, SET().lo, SET().hi); },
        at: function(v){ return dotAt(i, v); }, pick: function(x){ return G && G.P ? Math.round(clamp(G.P.V(x), SET().lo, SET().hi)) : null; },
        valuetext: function(v){ return 'Value ' + (i + 1) + ': ' + v + ' ' + SET().short; },
        onStart: function(){ used('dot'); }, onInput: function(v){ st.vals[i] = v; tgVals(); say(centerSay()); } }));
    })(di);
    var tSet = K.tap(layer, { key: null, label: 'Change the data set', box: [0, 0, 1, 1], onClick: function(){ used('set'); st.set = (st.set + 1) % SL.SETS.length; st.vals = SET().values.slice(); dotH.forEach(function(h, i){ h.value(st.vals[i]); }); tgVals(); say(centerSay()); } });
    var hSk = K.handle(layer, { key: 'appsych-sl-sk', label: 'Stretch the tail: left or right', value: st.sk, min: 0, max: 8, step: 1, chip: false, dir: function(){ return 0; }, bounds: bounds,
      at: function(v){ return G && G.L.tr ? [lerp(G.L.tr[0], G.L.tr[2], v / 8), G.L.tr[1]] : [0, 0]; }, pick: function(x){ return G && G.L.tr ? Math.round(clamp((x - G.L.tr[0]) / (G.L.tr[2] - G.L.tr[0]), 0, 1) * 8) : null; },
      tag: function(v){ return v < 4 ? 'Tail to the left' : v > 4 ? 'Tail to the right' : 'No tail'; }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return skSay(v); }, onStart: function(){ used('sk'); }, onInput: function(v){ st.sk = v; tgSkew(); say(skSay(v)); } });
    var hX = K.handle(layer, { key: 'appsych-sl-x', label: 'Your score', value: st.x, min: 0, max: 1000, step: 1, chip: false, dir: function(){ return 0; }, bounds: bounds,
      at: function(v){ return G && G.P ? [G.P.X(v), G.P.y0 + 98] : [0, 0]; }, pick: function(x){ return G && G.P ? Math.round(clamp(G.P.V(x), SCL().min, SCL().max)) : null; },
      keys: function(v, k, sh){ return stepKey(v, k, sh, 1, SCL().sd, SCL().min, SCL().max); },
      tag: function(v){ return 'You: ' + v; }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return normSay(v); }, onStart: function(){ used('x'); }, onInput: function(v){ st.x = v; tgNorm(); say(normSay(v)); } });
    var tScale = K.tap(layer, { key: null, label: 'Change the test', box: [0, 0, 1, 1], onClick: function(){ used('scale'); st.sc = (st.sc + 1) % SL.SCALES.length; var b = SCL(); st.x = b.mean + b.sd; hX.value(st.x); tgNorm(); settleAll(); paint(); say(normSay(st.x)); } });
    var hR = K.handle(layer, { key: 'appsych-sl-r', label: 'Correlation coefficient r', value: st.r, min: -10, max: 10, step: 1, chip: false, dir: function(){ return 90; }, bounds: bounds,
      at: function(v){ return G && G.L.g ? [G.L.g[0], lerp(G.L.g[1], G.L.g[2], (v + 10) / 20)] : [0, 0]; }, pick: function(x, y){ return G && G.L.g ? Math.round(clamp(((y - G.L.g[1]) / (G.L.g[2] - G.L.g[1])) * 20 - 10, -10, 10)) : null; },
      tag: function(v){ return 'r = ' + f1(v / 10); }, tagSide: function(){ return 'left'; },
      valuetext: function(v){ return corrSay(v); }, onStart: function(){ used('r'); }, onInput: function(v){ st.r = v; tgCorr(); say(corrSay(v)); } });
    var tPair = K.tap(layer, { key: null, label: 'Change the two variables', box: [0, 0, 1, 1], onClick: function(){ used('pair'); st.pair = (st.pair + 1) % SL.PAIRS.length; Tg.pts = Dr.pts = corrPts(st.r); paint(); say(corrSay(st.r)); } });
    var tThird = K.tap(layer, { key: null, label: 'Show a third variable that could cause both', box: [0, 0, 1, 1], pressed: false, onClick: function(){ used('third'); st.third = !st.third; tThird.pressed(st.third); setT('third', st.third ? 1 : 0, 1); say(st.third ? thirdSay() : 'Third variable hidden.'); } });
    var hD = K.handle(layer, { key: 'appsych-sl-d', label: 'Difference between the group means', value: st.diff, min: 0, max: 24, step: 1, chip: false, dir: function(){ return 0; }, bounds: bounds,
      at: function(v){ return G && G.L.sig ? [G.P.X(50 + v / 2), G.L.sig.my] : [0, 0]; }, pick: function(x){ return G && G.L.sig ? Math.round(clamp((G.P.V(x) - 50) * 2, 0, 24)) : null; },
      tag: function(v){ return 'Mean ' + f1(50 + v / 2); }, tagSide: function(){ return 'down'; },
      valuetext: function(v){ return sigSay(v); }, onStart: function(){ used('d'); }, onInput: function(v){ st.diff = v; tgSig(); say(sigSay(v)); } });
    var tN = K.tap(layer, { key: null, label: 'People per group', box: [0, 0, 1, 1], onClick: function(){ used('n'); st.n = (st.n + 1) % NS.length; tgSig(); Tg.sg = Dr.sg = sigScores(st.diff / 2); paint(); say(sigSay(st.diff)); } });

    /* ---- targets */
    function tgVals(){ var s = stats(st.vals); setT('vals', st.vals.slice(), SET().hi - SET().lo); setT('mean', s.mean, SET().hi - SET().lo); setT('med', s.median, SET().hi - SET().lo); }
    function tgSkew(){ setT('skv', skewVals(st.sk), 100); }
    function tgNorm(){ setT('x', st.x, SCL().sd * 6); }
    function tgCorr(){ setT('pts', corrPts(st.r).map(function(p){ return p[1]; }), PAIR().ys[1] - PAIR().ys[0]); }
    function tgSig(){ setT('diff', st.diff / 2, 12); }
    function tgAll(){ tgVals(); tgSkew(); tgNorm(); tgCorr(); tgSig(); setT('third', st.third ? 1 : 0, 1); }

    /* ---- words */
    function centerSay(){ var s = stats(st.vals); return 'Mean ' + f1(s.mean) + ', median ' + f1(s.median) + ', ' + modeWords(s.mode) + '; range ' + s.range + ', standard deviation ' + f1(s.sd) + '.'; }
    function modeWords(m){ return m.modes.length === 0 ? 'no mode' : m.modes.length === 1 ? 'mode ' + m.modes[0] : 'modes ' + m.modes.join(' and '); }
    function shapeOf(v){ var s = stats(v), g = s.mean - s.median; return g > 1.2 ? 'pos' : g < -1.2 ? 'neg' : 'sym'; }
    function skSay(sk){ var v = skewVals(sk), s = stats(v), sh = shapeOf(v); return (sh === 'pos' ? 'Tail to the right: positive skew' : sh === 'neg' ? 'Tail to the left: negative skew' : 'No long tail: roughly symmetric') + '. Mean ' + f1(s.mean) + ', median ' + f1(s.median) + '.'; }
    function normAt(x){ var b = SCL(), z = (x - b.mean) / b.sd, whole = Math.abs(z - Math.round(z)) < 1e-9 && Math.abs(z) <= 3; return { z: z, whole: whole, pct: whole ? E('percentileRule', [Math.round(z)]) : E('percentile', [x, b.mean, b.sd]), below: TOK.filter(function(t){ return b.mean + b.sd * t < x; }).length }; }
    function pctTxt(n){ return n.whole ? (n.pct >= 1 && n.pct <= 99 ? M.fmt(n.pct, 4) : String(n.pct)) + '%' : Math.round(n.pct) + '%'; }
    function normSay(x){ var n = normAt(x); return 'Score ' + x + ': z = ' + f2(n.z) + ', ' + pctTxt(n) + ' of test takers score lower' + (n.whole ? ' (68-95-99.7 rule)' : ' (from the normal curve)') + '.'; }
    function rNow(){ var p = Dr.pts ? xsNow().map(function(x, i){ return [x, Dr.pts[i]]; }) : corrPts(st.r); return E('r', [p]); }
    function xsNow(){ return corrPts(st.r).map(function(p){ return p[0]; }); }
    function corrSay(v){ var r = v / 10; return 'r = ' + f2(r) + ': ' + S.describe(r) + '. It does not show that one variable causes the other.'; }
    /* a third variable that fits the sign of r (review S9): one that raises both for a positive r, one that raises one
       and lowers the other for a negative r; with r near 0 there is no pattern to explain */
    function thirdOf(){ var r = st.r / 10; if(Math.abs(r) < 0.1) return null; var T = [['Interest in the subject', 'Test anxiety'], ['Free time', 'Stress'], ['Sex', 'Age']][st.pair]; return T ? T[r > 0 ? 0 : 1] : 'A third variable'; }
    function thirdSay(){ var t = thirdOf(); return t ? t + ' could ' + (st.r > 0 ? 'raise both' : 'raise one and lower the other') + ', so the correlation alone cannot show cause.' : 'With r near 0 there is no pattern for a third variable to explain.'; }
    function sigNow(diff){ return SL.sigStats(diff, NS[st.n], 10); }
    function pTxt(p){ return p < 0.001 ? 'p < .001' : 'p = ' + String(M.fixed(p, p < 0.01 ? 3 : 2)).replace(/^0/, ''); }
    function sigSay(v){ var s = sigNow(v / 2); return 'Difference ' + f1(v / 2) + ' points with ' + NS[st.n] + ' per group: ' + pTxt(s.p) + ', ' + (s.p < 0.05 ? 'statistically significant' : 'not statistically significant') + '; effect size d = ' + f2(s.d) + ' (' + SL.dWord(s.d) + ').'; }

    /* ---- geometry */
    function geo(W, H){
      var ph = W < 640, Sx, Bx;
      if(ph){ Sx = { x: 6, y: 6, w: W - 12, h: Math.round(H * 0.56) }; Bx = { x: 6, y: Sx.y + Sx.h + 14, w: W - 12, h: H - Sx.h - 26 }; }
      else { var sw = Math.round(W * 0.66); Sx = { x: 8, y: 8, w: sw - 8, h: H - 16 }; Bx = { x: sw + 18, y: 20, w: W - sw - 30, h: H - 36 }; }
      return { W: W, H: H, ph: ph, S: Sx, B: Bx, L: {}, tab: st.tab };
    }
    function axis(x0, x1, y, lo, hi){ return { x0: x0, x1: x1, y0: y, lo: lo, hi: hi, X: function(v){ return lerp(x0, x1, (v - lo) / (hi - lo)); }, V: function(x){ return lerp(lo, hi, (x - x0) / (x1 - x0)); } }; }
    function ticks(Pa, step, fmt, y, cls){ var o = ''; for(var v = Math.ceil(Pa.lo / step) * step; v <= Pa.hi + 1e-9; v += step){ var x = Pa.X(v); o += '<line class="sl2-tickl" x1="' + r1(x) + '" x2="' + r1(x) + '" y1="' + r1(Pa.y0) + '" y2="' + r1(Pa.y0 + 6) + '"/>' + txt(x, (y || Pa.y0) + 20, fmt ? fmt(v) : String(v), cls || 'sl2-tick', 'middle', 12); } return o; }

    /* ---- 1 and 2: the dot plot on a plank */
    var DOT = 15;
    function dotR(){ return G && G.ph ? 11 : 15; }
    function dotLayout(vals){ var seen = {}, out = []; vals.forEach(function(v, i){ var k = seen[v] || 0; seen[v] = k + 1; out[i] = k; }); return out; }
    function dotAt(i, v){ if(!G || !G.P) return [0, 0]; var vals = (Dr.vals || st.vals).slice(); vals[i] = v; var lay = dotLayout(vals.map(function(x){ return Math.round(x); })); return [G.P.X(v), G.P.y0 - 14 - dotR() * 0.9 - lay[i] * dotR() * 1.9]; }
    function dPlot(spread){
      var S0 = G.S, o = [], set = SET(), vals = Dr.vals || st.vals, sTrue = stats(st.vals), m = Dr.mean, md = Dr.med, ph = G.ph, DOT = dotR();
      o.push('<rect class="sl2-wall" x="' + r1(S0.x) + '" y="' + r1(S0.y) + '" width="' + r1(S0.w) + '" height="' + r1(S0.h) + '" rx="14"/>');
      var pl = ph ? 24 : 44, Pa = axis(S0.x + pl, S0.x + S0.w - pl, S0.y + S0.h * (ph ? 0.72 : 0.68), set.lo, set.hi); G.P = Pa;
      o.push(txt(S0.x + 16, S0.y + 26, set.name, 'sl2-title', 'start', 14));
      // the plank and the wedge it rests on (the mean is the balance point)
      o.push('<rect class="sl2-plank" x="' + r1(Pa.x0 - 12) + '" y="' + r1(Pa.y0 - 10) + '" width="' + r1(Pa.x1 - Pa.x0 + 24) + '" height="10" rx="3"/>');
      var mx = Pa.X(m);
      o.push(wedge(mx, Pa.y0, 26, 'is-mean'));
      o.push(ticks(Pa, set.hi - set.lo > 30 ? 5 : 2, null, Pa.y0 + 30));
      if(!spread) o.push(txtIn(mx, Pa.y0 + 80, 'Mean ' + f1(m), 'sl2-mean', 13, S0.x, S0.x + S0.w));
      var lay = dotLayout(vals.map(function(x){ return Math.round(x); })), top = Pa.y0;
      vals.forEach(function(v, i){ var y = Pa.y0 - 14 - DOT * 0.9 - lay[i] * DOT * 1.9; top = Math.min(top, y); });
      if(spread){
        // the mean line, a stick from each dot to it, the band one SD either side, the range bracket
        var sdv = stats(vals.map(function(x){ return x; })).sd, b0 = Pa.X(m - sdv), b1 = Pa.X(m + sdv);
        o.push('<rect class="sl2-sdband" x="' + r1(b0) + '" y="' + r1(top - DOT * 1.6) + '" width="' + r1(b1 - b0) + '" height="' + r1(Pa.y0 - 10 - top + DOT * 1.6) + '"/>');
        o.push('<line class="sl2-meanline" x1="' + r1(mx) + '" x2="' + r1(mx) + '" y1="' + r1(top - DOT * 2) + '" y2="' + r1(Pa.y0 - 10) + '"/>');
        vals.forEach(function(v, i){ var y = Pa.y0 - 14 - DOT * 0.9 - lay[i] * DOT * 1.9; o.push('<line class="sl2-dev" x1="' + r1(Pa.X(v)) + '" x2="' + r1(mx) + '" y1="' + r1(y) + '" y2="' + r1(y) + '"/>'); });
        var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), by = top - DOT * 2.6;
        o.push('<path class="sl2-range" d="M' + r1(Pa.X(lo)) + ' ' + r1(by + 8) + ' V' + r1(by) + ' H' + r1(Pa.X(hi)) + ' V' + r1(by + 8) + '"/>');
        o.push(txtIn((Pa.X(lo) + Pa.X(hi)) / 2, by - 8, 'Range ' + r1(hi - lo), 'sl2-rangetx', 13, S0.x, S0.x + S0.w));
        o.push(txtIn((b0 + b1) / 2, Pa.y0 + 80, '1 SD each side of the mean', 'sl2-sdtx', 12, S0.x, S0.x + S0.w));
      } else {
        // the median flag and the mode ring
        var fx = Pa.X(md); o.push(flag(fx, Pa.y0 - 10, top - DOT * 2.4, 'is-med'));
        o.push(txtIn(fx + 8, top - DOT * 2.4 - 8, 'Median ' + f1(md), 'sl2-med', 13, S0.x, S0.x + S0.w));
        var mm = SL.modeInfo(st.vals.slice()), settled = !raf || Math.abs(Dr.mean - sTrue.mean) < 0.01;
        if(settled) mm.modes.forEach(function(mv){ var n = st.vals.filter(function(x){ return x === mv; }).length, x = Pa.X(mv), yTop = Pa.y0 - 14 - DOT * 0.9 - (n - 1) * DOT * 1.9 - DOT * 1.25; o.push('<rect class="sl2-modering" x="' + r1(x - DOT * 1.3) + '" y="' + r1(yTop) + '" width="' + r1(DOT * 2.6) + '" height="' + r1(Pa.y0 - 12 - yTop) + '" rx="' + r1(DOT * 1.3) + '"/>'); });
        if(settled) o.push(txt(S0.x + S0.w - 14, S0.y + 26, mm.modes.length ? (mm.modes.length === 1 ? 'Mode ' + mm.modes[0] : 'Modes ' + mm.modes.join(' and ')) : 'No mode', 'sl2-mode', 'end', 13));
      }
      vals.forEach(function(v, i){ var y = Pa.y0 - 14 - DOT * 0.9 - lay[i] * DOT * 1.9; o.push('<circle class="sl2-dot" cx="' + r1(Pa.X(v)) + '" cy="' + r1(y) + '" r="' + DOT * 0.86 + '"/>'); });
      G.L.set = ph ? [S0.x + S0.w - 132, S0.y + S0.h - 44, 124, 36] : [S0.x + S0.w - 150, S0.y + S0.h - 50, 140, 38];
      o.push(sign(G.L.set, 'Change data'));
      return o.join('');
    }
    function bCenter(){
      var B = G.B, s = stats(Dr.vals || st.vals), sorted = (Dr.vals || st.vals).map(Math.round).sort(function(a, b){ return a - b; }), o = [boardBg(B, 'Worked from the dots', 'Invented data for practice')], y = B.y + 62, fs = G.ph ? 13 : 14;
      var exact = stats(st.vals), mStr = Math.abs(Dr.mean - exact.mean) < 0.01 ? f1(exact.mean) : f1(Dr.mean);
      o.push(txt(B.x + 16, y, 'Mean', 'sl2-k is-mean', 'start', fs) + txt(B.x + 16, y + 26, 'sum ÷ 9 = ' + exact.sum + ' ÷ 9 = ' + mStr, 'sl2-v', 'start', fs));
      o.push(txt(B.x + 16, y + 56, 'Median', 'sl2-k is-med', 'start', fs) + txt(B.x + 16, y + 82, 'the 5th of 9 in order = ' + f1(exact.median), 'sl2-v', 'start', fs));
      var sx = B.x + 16, sy = y + 110, gap = Math.min(30, (B.w - 32) / 9);
      sorted.forEach(function(v, i){ o.push(txt(sx + gap * (i + 0.5), sy, String(v), i === 4 ? 'sl2-sorted is-mid' : 'sl2-sorted', 'middle', 13)); });
      o.push(txt(B.x + 16, y + 146, 'Mode', 'sl2-k is-mode', 'start', fs) + txt(B.x + 16, y + 172, exact.mode.modes.length === 0 ? 'none: no value repeats' : exact.mode.modes.length === 1 ? 'the most common value = ' + exact.mode.modes[0] : 'two most common values: ' + exact.mode.modes.join(' and '), 'sl2-v', 'start', fs));
      return o.join('');
    }
    function bSpread(){
      var B = G.B, ex = stats(st.vals), o = [boardBg(B, 'How spread out the dots are', 'Invented data for practice')], y = B.y + 62, fs = G.ph ? 13 : 14;
      o.push(txt(B.x + 16, y, 'Range', 'sl2-k is-range', 'start', fs) + txt(B.x + 16, y + 26, 'highest − lowest = ' + ex.max + ' − ' + ex.min + ' = ' + ex.range, 'sl2-v', 'start', fs));
      o.push(txt(B.x + 16, y + 62, 'Standard deviation', 'sl2-k is-sd', 'start', fs) + txt(B.x + 16, y + 88, 'about ' + f1(ex.sd) + ' ' + SET().short + ' from the mean', 'sl2-v', 'start', fs));
      if(!G.ph) o.push(tlines(B.x + 16, y + 124, ['Each stick is one value\u2019s distance', 'from the mean; the SD is like their', 'typical length.'], 'sl2-note', 'start', 13, 19));
      return o.join('');
    }
    /* ---- 3 skew */
    function dSkew(){
      var S0 = G.S, o = [], ph = G.ph, v = Dr.skv || skewVals(st.sk), exact = skewVals(st.sk), settled = !raf || Math.abs(v[39] - exact[39]) < 0.05;
      o.push('<rect class="sl2-wall" x="' + r1(S0.x) + '" y="' + r1(S0.y) + '" width="' + r1(S0.w) + '" height="' + r1(S0.h) + '" rx="14"/>');
      var Pa = axis(S0.x + (ph ? 22 : 40), S0.x + S0.w - (ph ? 22 : 40), S0.y + S0.h * 0.7, 0, 100); G.P = Pa;
      if(!ph) o.push(txt(S0.x + 16, S0.y + 26, 'Quiz scores of 40 students', 'sl2-title', 'start', 14));
      o.push('<line class="sl2-axisl" x1="' + r1(Pa.x0) + '" x2="' + r1(Pa.x1) + '" y1="' + r1(Pa.y0) + '" y2="' + r1(Pa.y0) + '"/>' + ticks(Pa, ph ? 20 : 10));
      var col = {}, s = Math.min(26, (Pa.x1 - Pa.x0) / 21 * 0.95);
      var drawnVals = v.map(function(x){ return Math.round(x / 5) * 5; });
      v.forEach(function(x, i){ var bx = Math.round(x / 5) * 5, k = col[bx] || 0; col[bx] = k + 1; o.push(person(lerp(Pa.X(bx), Pa.X(x), 0), Pa.y0 - 2 - k * s * 0.98, s, 'is-' + (exact[i] >= 50 ? 'r' : 'l'))); });
      var st2 = stats(drawnVals), mm = SL.modeInfo(drawnVals), topY = Pa.y0 - (Math.max.apply(null, Object.keys(col).map(function(k){ return col[k]; })) * s * 0.98) - s;
      if(settled){
        o.push(wedge(Pa.X(st2.mean), Pa.y0 + 2, 22, 'is-mean') + txtIn(Pa.X(st2.mean), Pa.y0 + 62, 'Mean ' + f1(st2.mean), 'sl2-mean', 13, S0.x, S0.x + S0.w));
        o.push(flag(Pa.X(st2.median), Pa.y0, topY - 20, 'is-med') + txtIn(Pa.X(st2.median) + 8, topY - 28, 'Median ' + f1(st2.median), 'sl2-med', 13, S0.x, S0.x + S0.w));
        if(mm.modes.length === 1) o.push(txtIn(Pa.X(mm.modes[0]), topY - 52, 'Mode ' + mm.modes[0], 'sl2-mode', 13, S0.x, S0.x + S0.w));
      }
      G.L.tr = [Pa.x0 + 20, S0.y + S0.h - 34, Pa.x1 - 20, S0.y + S0.h - 34];
      o.push('<line class="sl2-qtrack" x1="' + r1(G.L.tr[0]) + '" x2="' + r1(G.L.tr[2]) + '" y1="' + r1(G.L.tr[1]) + '" y2="' + r1(G.L.tr[1]) + '"/>');
      return o.join('');
    }
    function bSkew(){
      var B = G.B, v = skewVals(st.sk).map(function(x){ return Math.round(x / 5) * 5; }), s = stats(v), sh = shapeOf(v), mm = SL.modeInfo(v), o = [boardBg(B, G.ph ? 'Quiz scores of 40 students' : 'Where the center lands', 'Invented data for practice')], y = B.y + 62, fs = G.ph ? 13 : 14;
      o.push(txt(B.x + 16, y, 'Mean ' + f1(s.mean), 'sl2-k is-mean', 'start', fs) + txt(B.x + 16, y + 26, 'Median ' + f1(s.median), 'sl2-k is-med', 'start', fs) + txt(B.x + 16, y + 52, mm.modes.length === 1 ? 'Mode ' + mm.modes[0] : 'Modes ' + mm.modes.join(' and '), 'sl2-k is-mode', 'start', fs));
      var name = sh === 'pos' ? 'Positive skew' : sh === 'neg' ? 'Negative skew' : 'Roughly symmetric', py = y + (G.ph ? 86 : 96);
      o.push(pill(B.x + B.w / 2, py, name, sh === 'sym' ? 'is-none' : 'is-mean', 15));
      o.push(tlines(B.x + B.w / 2, py + 34, sh === 'sym' ? ['Mean and median agree:', 'either describes the center.'] : ['The tail pulls the mean ' + (sh === 'pos' ? 'up' : 'down') + ':', 'report the median.'], 'sl2-note', 'middle', 13, 19));
      return o.join('');
    }
    /* ---- 4 normal curve */
    function dNormal(){
      var S0 = G.S, o = [], ph = G.ph, b = SCL(), x = Dr.x;
      o.push('<rect class="sl2-gym" x="' + r1(S0.x) + '" y="' + r1(S0.y) + '" width="' + r1(S0.w) + '" height="' + r1(S0.h) + '" rx="14"/>');
      var Pa = axis(S0.x + (ph ? 20 : 34), S0.x + S0.w - (ph ? 20 : 34), S0.y + S0.h * (ph ? 0.63 : 0.66), b.mean - 3.5 * b.sd, b.mean + 3.5 * b.sd); G.P = Pa;
      o.push(txt(S0.x + 16, S0.y + 26, b.name + ': mean ' + b.mean + ', SD ' + b.sd, 'sl2-title', 'start', ph ? 13 : 14));
      // 200 people in columns a quarter SD wide
      var colW = (Pa.X(b.mean + b.sd / 4) - Pa.X(b.mean)), s = Math.min(colW * 0.95, 22), cols = {}, lit = 0;
      TOK.forEach(function(z){ var c = Math.floor(z * 4), k = cols[c] || 0; cols[c] = k + 1; var px = Pa.X(b.mean + (c + 0.5) * b.sd / 4), py = Pa.y0 - 3 - k * s * 0.62, on = b.mean + b.sd * z < x; if(on) lit++; o.push(person(px, py, s, on ? 'is-on' : '')); });
      // the bands of the 68-95-99.7 rule under the floor line
      o.push('<line class="sl2-axisl" x1="' + r1(Pa.x0) + '" x2="' + r1(Pa.x1) + '" y1="' + r1(Pa.y0) + '" y2="' + r1(Pa.y0) + '"/>');
      for(var k = -3; k <= 3; k++){ var xx = Pa.X(b.mean + k * b.sd); o.push('<line class="sl2-tickl" x1="' + r1(xx) + '" x2="' + r1(xx) + '" y1="' + r1(Pa.y0) + '" y2="' + r1(Pa.y0 + 6) + '"/>' + '<text class="sl2-tick" x="' + r1(xx) + '" y="' + r1(Pa.y0 + 50) + '" text-anchor="middle" font-size="12">' + String(b.mean + k * b.sd) + '<tspan class="sl2-tick2" x="' + r1(xx) + '" dy="17">' + (k > 0 ? '+' : k < 0 ? '−' : '') + Math.abs(k) + ' SD</tspan></text>'); }
      var BANDS = [[0, 1, '34%'], [1, 2, '13.5%'], [2, 3, '2.35%']];
      BANDS.forEach(function(bd){ [1, -1].forEach(function(sg){ var a = Pa.X(b.mean + sg * bd[0] * b.sd), c2 = Pa.X(b.mean + sg * bd[1] * b.sd); if(ph && bd[0] === 2) return; o.push(txt((a + c2) / 2, Pa.y0 + 24, bd[2], 'sl2-band', 'middle', ph && bd[0] === 1 ? 11 : 12)); }); });
      var yx = Pa.X(x);
      // the knob's own track under the labels
      o.push('<line class="sl2-qtrack" x1="' + r1(Pa.x0) + '" x2="' + r1(Pa.x1) + '" y1="' + r1(Pa.y0 + 98) + '" y2="' + r1(Pa.y0 + 98) + '"/>');
      o.push('<line class="sl2-you" x1="' + r1(yx) + '" x2="' + r1(yx) + '" y1="' + r1(Pa.y0 - S0.h * (ph ? 0.42 : 0.5)) + '" y2="' + r1(Pa.y0) + '"/>');
      var n = normAt(Math.round(x));
      if(!raf || Math.abs(x - st.x) < 0.01) o.push(txtIn(yx, Pa.y0 - S0.h * (ph ? 0.42 : 0.5) - 10, lit + ' of 200 score lower', 'sl2-lit', 13, S0.x, S0.x + S0.w));
      G.L.scale = ph ? [S0.x + S0.w - 132, S0.y + 34, 124, 34] : [S0.x + S0.w - 150, S0.y + 12, 140, 38];
      o.push(sign(G.L.scale, 'Change test'));
      void n;
      return o.join('');
    }
    function bNormal(){
      var B = G.B, b = SCL(), n = normAt(st.x), o = [boardBg(B, 'Where your score sits', b.mean === 100 ? 'IQ scales: mean 100, SD 15' : 'Invented scale for practice')], y = B.y + 62, fs = G.ph ? 13 : 14;
      o.push(txt(B.x + 16, y, 'z score', 'sl2-k is-mean', 'start', fs) + txt(B.x + 16, y + 26, '(' + st.x + ' − ' + b.mean + ') ÷ ' + b.sd + ' = ' + (n.z > 0 ? '+' : '') + f2(n.z), 'sl2-v', 'start', fs));
      o.push(txt(B.x + 16, y + 62, 'Percent who score lower', 'sl2-k is-mean', 'start', fs) + txt(B.x + 16, y + 88, pctTxt(n) + (n.whole ? ', by the 68-95-99.7 rule' : ', from the normal curve'), 'sl2-v', 'start', fs));
      o.push(txt(B.x + 16, y + 122, 'Here: ' + n.below + ' of these 200 people', 'sl2-note', 'start', 13));
      if(!G.ph) o.push(tlines(B.x + 16, y + 156, ['A percentile rank is the percent', 'of scores below yours, not the', 'percent of questions right.'], 'sl2-note', 'start', 13, 19));
      return o.join('');
    }
    /* ---- 5 correlation */
    function dCorr(){
      var S0 = G.S, o = [], ph = G.ph, pr = PAIR(), ys = Dr.pts || corrPts(st.r).map(function(p){ return p[1]; }), xs = xsNow();
      o.push('<rect class="sl2-paper" x="' + r1(S0.x) + '" y="' + r1(S0.y) + '" width="' + r1(S0.w) + '" height="' + r1(S0.h) + '" rx="14"/>');
      var gx = S0.x + S0.w - (ph ? 34 : 50), px0 = S0.x + (ph ? 62 : 66), px1 = gx - (ph ? 40 : 60), py0 = S0.y + S0.h - (ph ? 56 : 70), py1 = S0.y + (ph ? 70 : 64);
      var X = function(v){ return lerp(px0, px1, (v - pr.xs[0]) / (pr.xs[1] - pr.xs[0])); }, Y = function(v){ return lerp(py0, py1, (v - pr.ys[0]) / (pr.ys[1] - pr.ys[0])); };
      o.push('<rect class="sl2-plotbg" x="' + r1(px0) + '" y="' + r1(py1) + '" width="' + r1(px1 - px0) + '" height="' + r1(py0 - py1) + '"/>');
      for(var k = 0; k <= 4; k++){ var gxx = lerp(px0, px1, k / 4), gyy = lerp(py0, py1, k / 4); o.push('<line class="sl2-gridl" x1="' + r1(gxx) + '" x2="' + r1(gxx) + '" y1="' + r1(py0) + '" y2="' + r1(py1) + '"/><line class="sl2-gridl" x1="' + r1(px0) + '" x2="' + r1(px1) + '" y1="' + r1(gyy) + '" y2="' + r1(gyy) + '"/>' + txt(gxx, py0 + 24, String(M.round(lerp(pr.xs[0], pr.xs[1], k / 4), pr.xd)), 'sl2-tick', 'middle', 12) + txt(px0 - 8, gyy + 4, String(M.round(lerp(pr.ys[0], pr.ys[1], k / 4), 1)), 'sl2-tick', 'end', 12)); }
      o.push(txt((px0 + px1) / 2, py0 + 50, pr.x, 'sl2-axt', 'middle', 13) + txt(px0 - (ph ? 46 : 48), (py0 + py1) / 2, pr.y, 'sl2-axt', 'middle', 13, ' transform="rotate(-90 ' + r1(px0 - (ph ? 46 : 48)) + ' ' + r1((py0 + py1) / 2) + ')"'));
      xs.forEach(function(x, i){ var cx = X(x), cy = clamp(Y(ys[i]), py1 + 6, py0 - 6); o.push('<circle class="sl2-pt" cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + (ph ? 6 : 7.5) + '"/>'); });
      // the gauge for r
      var g1 = py0, g0 = py1; G.L.g = [gx, g1, g0];
      o.push('<line class="sl2-gauge" x1="' + r1(gx) + '" x2="' + r1(gx) + '" y1="' + r1(g0) + '" y2="' + r1(g1) + '"/>');
      [-1, -0.5, 0, 0.5, 1].forEach(function(v){ var yy = lerp(g1, g0, (v + 1) / 2), ky = lerp(g1, g0, (st.r / 10 + 1) / 2); if(Math.abs(yy - ky) < 26) return; o.push('<line class="sl2-tickl" x1="' + r1(gx + 6) + '" x2="' + r1(gx + 14) + '" y1="' + r1(yy) + '" y2="' + r1(yy) + '"/>' + txt(gx + 16, yy + 4, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), 'sl2-tick', 'start', ph ? 11 : 12)); });
      var third = Dr.third || 0;
      if(third > 0.02){ var tx = (px0 + px1) / 2, ty = py1 + 24, t3 = thirdOf(), lab = t3 ? t3 + '?' : 'No pattern to explain'; o.push('<g opacity="' + r1(third * 100) / 100 + '"><rect class="sl2-third" x="' + r1(tx - textW(lab, 13, 800) / 2 - 12) + '" y="' + r1(ty - 16) + '" width="' + r1(textW(lab, 13, 800) + 24) + '" height="28" rx="14"/>' + txt(tx, ty + 3, lab, 'sl2-thirdtx', 'middle', 13) + (t3 ? '<path class="sl2-arrow" d="M' + r1(tx - 30) + ' ' + r1(ty + 12) + ' Q' + r1(px0 + 10) + ' ' + r1(ty + 40) + ' ' + r1(px0 + 4) + ' ' + r1((py0 + py1) / 2 - 30) + '"/><path class="sl2-arrow" d="M' + r1(tx) + ' ' + r1(ty + 12) + ' Q' + r1(tx + 10) + ' ' + r1(py0 - 40) + ' ' + r1(tx + 4) + ' ' + r1(py0 - 6) + '"/>' : '') + '</g>'); }
      G.L.pair = ph ? [S0.x + 8, S0.y + 8, 132, 34] : [S0.x + 12, S0.y + 12, 150, 36];
      G.L.third = ph ? [S0.x + S0.w - 168, S0.y + 8, 160, 34] : [S0.x + S0.w - 196, S0.y + 12, 182, 36];
      o.push(sign(G.L.pair, 'Change data') + sign(G.L.third, 'Third variable', st.third));
      return o.join('');
    }
    function bCorr(){
      var B = G.B, r = rNow(), exact = st.r / 10, settled = Math.abs(r - exact) < 0.005, rr = settled ? exact : r, o = [boardBg(B, 'The correlation', 'Invented data for practice')], y = B.y + 70, fs = G.ph ? 13 : 14;
      o.push(txt(B.x + 16, y, 'r = ' + f2(rr), 'sl2-big', 'start', 24));
      o.push(txt(B.x + 16, y + 30, settled ? S.describe(exact) : '…', 'sl2-v', 'start', fs));
      o.push(tlines(B.x + 16, y + 62, ['The sign is the direction;', 'the size (0 to 1) is the strength.'], 'sl2-note', 'start', 13, 19));
      o.push(pill(B.x + B.w / 2, y + (G.ph ? 118 : 128), 'Correlation is not causation', 'is-none', 14));
      return o.join('');
    }
    /* ---- 6 significance */
    function dSig(){
      var S0 = G.S, o = [], ph = G.ph, diff = Dr.diff, n = NS[st.n], g = SL.sigGroups(n, SIG_SEED + st.n), A = g.a.map(function(z){ return 50 + 10 * z; }), Bv = g.b.map(function(z){ return 50 + diff + 10 * z; });
      o.push('<rect class="sl2-paper" x="' + r1(S0.x) + '" y="' + r1(S0.y) + '" width="' + r1(S0.w) + '" height="' + r1(S0.h) + '" rx="14"/>');
      var Pa = axis(S0.x + (ph ? 20 : 40), S0.x + S0.w - (ph ? 20 : 40), 0, 20, 80); G.P = Pa;
      var rowA = S0.y + S0.h * 0.26, rowB = S0.y + S0.h * 0.5, rad = n > 40 ? (ph ? 3 : 4) : (ph ? 4.5 : 6);
      o.push(txt(S0.x + 16, S0.y + 26, 'Memory test scores, ' + n + ' people per group', 'sl2-title', 'start', ph ? 13 : 14));
      function row(vals, y, cls, name){
        var lane = 30, out = '<line class="sl2-lane" x1="' + r1(Pa.x0) + '" x2="' + r1(Pa.x1) + '" y1="' + r1(y) + '" y2="' + r1(y) + '"/>';
        vals.forEach(function(v, i){ var jy = ((i * 7919) % 97) / 97 - 0.5; out += '<circle class="sl2-gd ' + cls + '" cx="' + r1(Pa.X(clamp(v, 20, 80))) + '" cy="' + r1(y - 8 + jy * lane * 0.9) + '" r="' + rad + '"/>'; });
        var mv = E('mean', [vals]); out += '<path class="sl2-gm ' + cls + '" d="M' + r1(Pa.X(mv)) + ' ' + r1(y + lane * 0.55) + ' l-9 14 h18 Z"/>';
        out += txt(Pa.x0, y - lane * 0.9, name, 'sl2-gname ' + cls, 'start', 13);
        return { svg: out, mean: mv };
      }
      var ra = row(A, rowA, 'is-a', 'Silence'), rb = row(Bv, rowB, 'is-b', 'Music');
      o.push(ra.svg + rb.svg);
      o.push(txtIn(Pa.X(ra.mean), rowA + 52, 'Mean ' + f1(ra.mean), 'sl2-gmtx is-a', 12, S0.x, S0.x + S0.w));
      G.L.sig = { my: rowB + 30 };
      // the ruler of differences chance alone tends to give (95% of them inside the band)
      var s = sigNow(diff), rY = S0.y + S0.h * 0.8, R = axis(S0.x + (ph ? 24 : 50), S0.x + S0.w - (ph ? 24 : 50), rY, -12, 12), band = 1.96 * s.se;
      o.push(txt(S0.x + 16, rY - 34, 'Differences chance alone would give:', 'sl2-note', 'start', 12));
      o.push('<rect class="sl2-chance" x="' + r1(R.X(-Math.min(12, band))) + '" y="' + r1(rY - 14) + '" width="' + r1(R.X(Math.min(12, band)) - R.X(-Math.min(12, band))) + '" height="14" rx="4"/>');
      o.push('<line class="sl2-axisl" x1="' + r1(R.x0) + '" x2="' + r1(R.x1) + '" y1="' + r1(rY) + '" y2="' + r1(rY) + '"/>');
      [-12, -6, 0, 6, 12].forEach(function(v){ o.push('<line class="sl2-tickl" x1="' + r1(R.X(v)) + '" x2="' + r1(R.X(v)) + '" y1="' + r1(rY) + '" y2="' + r1(rY + 6) + '"/>' + txt(R.X(v), rY + 20, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), 'sl2-tick', 'middle', 12)); });
      var dx = R.X(Math.min(12, diff)); o.push(flag(dx, rY, rY - 40, s.p < 0.05 ? 'is-sig' : 'is-non'));
      o.push(txtIn(dx, rY + 48, 'Our difference ' + f1(diff), 'sl2-diff', 12, S0.x, S0.x + S0.w));
      G.L.n = ph ? [S0.x + S0.w - 204, S0.y + 34, 196, 34] : [S0.x + S0.w - 196, S0.y + 12, 182, 36];
      o.push(sign(G.L.n, 'People per group: ' + n));
      return o.join('');
    }
    function bSig(){
      var B = G.B, s = sigNow(Dr.diff), exact = sigNow(st.diff / 2), settled = Math.abs(Dr.diff - st.diff / 2) < 0.005, ss = settled ? exact : s, o = [boardBg(B, 'Is the difference real?', 'Teaching model: SD 10 in each group')], y = B.y + 62, fs = G.ph ? 13 : 14;
      o.push(txt(B.x + 16, y, 'Difference ' + f1(settled ? st.diff / 2 : Dr.diff) + ' points', 'sl2-k', 'start', fs) + txt(B.x + 16, y + 34, pTxt(ss.p), 'sl2-big', 'start', 20));
      var sig = ss.p < 0.05, py = y + 74;
      o.push(pill(B.x + B.w / 2, py, sig ? 'Statistically significant' : 'Not statistically significant', sig ? 'is-sig' : 'is-none', 14));
      o.push(tlines(B.x + B.w / 2, py + 32, sig ? ['Chance alone would rarely', 'give a difference this big.'] : ['Chance alone could easily', 'give a difference this big.'], 'sl2-note', 'middle', 13, 19));
      o.push(txt(B.x + 16, py + 92, 'Effect size d = ' + f2(ss.d) + ': ' + SL.dWord(ss.d), 'sl2-v', 'start', fs));
      return o.join('');
    }
    var DRAW = { center: [function(){ return dPlot(false); }, bCenter], spread: [function(){ return dPlot(true); }, bSpread], skew: [dSkew, bSkew], normal: [dNormal, bNormal], corr: [dCorr, bCorr], sig: [dSig, bSig] };

    function paint(){ if(!G) return; G.L = G.L || {}; var d = DRAW[st.tab]; gDyn.innerHTML = d[0]() + d[1](); placeControls(); causeNow(); }
    var ALL = { center: dotH.concat([tSet]), spread: dotH.concat([tSet]), skew: [hSk], normal: [hX, tScale], corr: [hR, tPair, tThird], sig: [hD, tN] };
    var EVERY = []; Object.keys(ALL).forEach(function(k){ ALL[k].forEach(function(c){ if(EVERY.indexOf(c) < 0) EVERY.push(c); }); });
    function placeControls(){
      EVERY.forEach(function(c){ var on = ALL[st.tab].indexOf(c) > -1; if(c.hide) c.hide(!on); else c.el.hidden = !on; });
      ALL[st.tab].forEach(function(c){ if(c.knob && c.place) c.place(); });
      var l = G.L;
      if(st.tab === 'center' || st.tab === 'spread') tSet.place(l.set);
      if(st.tab === 'normal') tScale.place(l.scale);
      if(st.tab === 'corr'){ tPair.place(l.pair); tThird.place(l.third); }
      if(st.tab === 'sig') tN.place(l.n);
      // the dot with the highest value is the one the first-visit cue points at
      sceneBox.setAttribute('aria-label', sceneLabel());
    }
    function sceneLabel(){ switch(st.tab){ case 'center': case 'spread': return SET().name + ': ' + centerSay(); case 'skew': return skSay(st.sk); case 'normal': return normSay(st.x); case 'corr': return corrSay(st.r); default: return sigSay(st.diff); } }
    function causeNow(){
      switch(st.tab){
        case 'center': { var s = stats(st.vals), m = Math.abs(Dr.mean - s.mean) < 0.01 ? s.mean : Dr.mean; return cause.set([{ t: 'Mean ' + f1(m), role: 'mean' }, { t: 'median ' + f1(s.median), role: 'med', join: '+' }, { t: modeWords(s.mode), role: 'mode', join: '+' }]); }
        case 'spread': { var s2 = stats(st.vals); return cause.set([{ t: 'Range ' + s2.range, role: 'range' }, { t: 'SD ' + f1(s2.sd), role: 'sd', join: '+' }, { t: s2.sd > 3 ? 'spread out' : 'bunched near the mean', role: 'ink' }]); }
        case 'skew': { var v = skewVals(st.sk).map(function(x){ return Math.round(x / 5) * 5; }), s3 = stats(v), sh = shapeOf(v); return cause.set([{ t: sh === 'pos' ? 'Tail to the right' : sh === 'neg' ? 'Tail to the left' : 'No long tail', role: 'ink' }, { t: 'mean ' + f1(s3.mean), role: 'mean' }, { t: sh === 'sym' ? 'median ' + f1(s3.median) + ': about the same' : 'median ' + f1(s3.median) + ': report the median', role: 'med' }]); }
        case 'normal': { var n = normAt(st.x); return cause.set([{ t: 'Score ' + st.x, role: 'mean' }, { t: 'z = ' + (n.z > 0 ? '+' : '') + f2(n.z), role: 'mean' }, { t: pctTxt(n) + ' score lower', role: 'ink' }]); }
        case 'corr': { var r = st.r / 10; return cause.set([{ t: 'r = ' + f2(r), role: 'mean' }, { t: S.describe(r), role: 'ink' }, { t: 'not proof of cause', role: 'med' }]); }
        default: { var s4 = sigNow(st.diff / 2); return cause.set([{ t: 'Difference ' + f1(st.diff / 2) + ', ' + NS[st.n] + ' per group', role: 'ink' }, { t: pTxt(s4.p), role: 'mean' }, { t: s4.p < 0.05 ? 'statistically significant' : 'not significant', role: s4.p < 0.05 ? 'sig' : 'med' }]); }
      }
    }

    /* ---- cue and tour */
    function topDot(){ var best = 0; st.vals.forEach(function(v, i){ if(v > st.vals[best]) best = i; }); return best; }
    var CUE = {
      center: { text: 'Drag any dot', at: function(){ var p = dotAt(topDot(), st.vals[topDot()]); return [p[0] + 18, p[1]]; }, side: 'right' },
      spread: { text: 'Drag a dot farther out', at: function(){ var p = dotAt(topDot(), st.vals[topDot()]); return [p[0] + 18, p[1]]; }, side: 'right' },
      skew: { text: 'Drag to stretch a tail', at: function(){ var l = G && G.L.tr; return l ? [lerp(l[0], l[2], st.sk / 8), l[1] - 30] : [0, 0]; }, side: 'above' },
      normal: { text: 'Drag your score', at: function(){ return G && G.P ? [G.P.X(st.x), G.P.y0 + 92] : [0, 0]; }, side: 'below' },
      corr: { text: 'Drag r up or down', at: function(){ var g = G && G.L.g; return g ? [g[0] - 30, lerp(g[1], g[2], (st.r + 10) / 20)] : [0, 0]; }, side: 'left' },
      sig: { text: 'Drag the music group\u2019s mean', at: function(){ return G && G.L.sig ? [G.P.X(50 + st.diff / 2), G.L.sig.my + 52] : [0, 0]; }, side: 'below' } };
    var cues = {};
    TABS.forEach(function(t){ cues[t.value] = K.cue(layer, { key: 'appsych-sl-' + t.value, text: CUE[t.value].text, at: function(){ return CUE[t.value].at(); }, side: CUE[t.value].side }); });
    function hideCue(u){ var c = cues[st.tab]; if(c && c.active()) c.hide(u); }
    function showCue(){ if(st.mode !== 'explore') return; var c = cues[st.tab]; if(!c) return; if(c.active()) c.place(); else c.show(); }
    stage.addEventListener('pointerdown', function(e){ if(sceneBox.contains(e.target)) hideCue(true); }, true);
    var TOUR = {
      center: [{ id: 'dot', text: 'Every dot is one person\u2019s value. Drag one: the wedge under the plank is the mean, the balance point.', target: function(){ return dotH[topDot()].knob; } }, { id: 'set', text: 'Change data: another small data set.', target: function(){ return tSet.el; } }],
      spread: [{ id: 'dot', text: 'Drag a dot farther from the others: the range bracket and the SD band grow.', target: function(){ return dotH[topDot()].knob; } }],
      skew: [{ id: 'sk', text: 'Drag to stretch a tail out to the right or left: watch which marker moves most.', target: function(){ return hSk.knob; } }],
      normal: [{ id: 'x', text: 'Drag your score: the people who scored lower light up.', target: function(){ return hX.knob; } }, { id: 'scale', text: 'Change test: another scale with its own mean and SD.', target: function(){ return tScale.el; } }],
      corr: [{ id: 'r', text: 'Drag r: the same students move closer to a line, or scatter.', target: function(){ return hR.knob; } }, { id: 'third', text: 'Third variable: something that could cause both.', target: function(){ return tThird.el; } }],
      sig: [{ id: 'd', text: 'Drag the music group\u2019s mean away from the silence group\u2019s.', target: function(){ return hD.knob; } }, { id: 'n', text: 'People per group: with more people, a smaller difference counts.', target: function(){ return tN.el; } }] };
    var tours = {};
    TABS.forEach(function(t){ tours[t.value] = K.tour({ key: 'appsych-sl-' + t.value, label: 'Show me how', steps: TOUR[t.value], onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } }); });
    function tourDid(id){ var tr = tours[st.tab]; if(tr && tr.active()) tr.did(id); }
    function startTour(){ if(st.mode !== 'explore') return; hideCue(false); tours[st.tab].start(true); }

    function stopAll(){ settleAll(); TABS.forEach(function(t){ if(tours[t.value].active()) tours[t.value].stop(); }); }
    function setTab(v){ if(v === st.tab) return; stopAll(); hideCue(false); st.tab = v; stage.setAttribute('data-tab', v); head.purpose(PURPOSE[v]); try{ history.replaceState(null, '', location.pathname + location.search + '#' + HASH[v]); }catch(e){} layoutNow(true); showCue(); }
    function layoutNow(force){
      if(stage.hidden) return;
      var r = sceneBox.getBoundingClientRect();
      if(!r.width || !r.height || sceneBox.offsetParent === null) return;
      var Wd = Math.max(300, Math.round(r.width)), Hd = Math.max(300, Math.round(r.height));
      if(!force && G && G.W === Wd && G.H === Hd && G.tab === st.tab) return;
      svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + Hd); svg.setAttribute('width', Wd); svg.setAttribute('height', Hd);
      G = geo(Wd, Hd); paint();
      var c = cues[st.tab]; if(c && c.active()) c.place();
    }
    var ref = document.createElement('div'); ref.className = 'ls-sec sl2-ref'; ref.innerHTML = refHtml();
    ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio && ctx.studio.close) try{ ctx.studio.close(); }catch(x){} if(st.mode !== 'explore' && ctx.go) ctx.go('explore'); setTimeout(startTour, 60); });
    function shown(mode){ st.mode = mode; if(mode !== 'explore'){ stopAll(); hideCue(false); return; } setTimeout(function(){ layoutNow(true); showCue(); }, 30); }
    tgAll(); settleAll();
    if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ layoutNow(false); }, 60); }).observe(sceneBox); }
    else window.addEventListener('resize', function(){ layoutNow(false); });
    document.addEventListener('visibilitychange', function(){ if(document.hidden){ stopAll(); paint(); } });
    try{ new MutationObserver(function(){ if(G) paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }catch(e){}
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ layoutNow(true); });

    window.__sl2 = { S: function(){ return JSON.parse(JSON.stringify({ tab: st.tab, set: st.set, vals: st.vals, sk: st.sk, sc: st.sc, x: st.x, pair: st.pair, r: st.r, third: st.third, n: st.n, diff: st.diff })); },
      G: function(){ return G; }, SL: SL, busy: function(){ return !!raf; }, skewVals: skewVals, normAt: normAt, corrPts: corrPts, sigNow: sigNow, NS: NS, TOK: TOK, rNow: rNow,
      set: function(o){
        if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.set != null){ st.set = o.set; st.vals = SET().values.slice(); dotH.forEach(function(h, i){ h.value(st.vals[i]); }); tgVals(); }
        if(o.vals){ st.vals = o.vals.slice(); dotH.forEach(function(h, i){ h.value(st.vals[i]); }); tgVals(); }
        if(o.sk != null){ st.sk = o.sk; hSk.value(o.sk); tgSkew(); }
        if(o.sc != null){ st.sc = o.sc; var b = SCL(); }
        if(o.x != null){ st.x = o.x; hX.value(o.x); tgNorm(); }
        if(o.pair != null){ st.pair = o.pair; Tg.pts = Dr.pts = null; tgCorr(); }
        if(o.r != null){ st.r = o.r; hR.value(o.r); tgCorr(); }
        if(o.third != null){ st.third = o.third; tThird.pressed(o.third); setT('third', o.third ? 1 : 0, 1); }
        if(o.n != null){ st.n = o.n; tgSig(); }
        if(o.diff != null){ st.diff = o.diff; hD.value(o.diff); tgSig(); }
        if(o.now) settleAll();
        paint();
      } };
    return { stage: stage, ref: ref, shown: shown };
  }
  function refHtml(){
    return '<p class="sl2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this tab, step by step.</p>' +
      '<h3 class="ls-title-l">Center: mean, median, mode</h3><p>The <b>mean</b> is the sum divided by how many values there are; it is the balance point of the dots, which is why the plank rests on it. The <b>median</b> is the middle value once the values are in order (with an even count, the mean of the two middle ones). The <b>mode</b> is the most common value; a set can have none, one or several.</p>' +
      '<h3 class="ls-title-l">Spread: range and standard deviation</h3><p>The <b>range</b> is the highest value minus the lowest. The <b>standard deviation</b> (SD) is about how far values typically sit from the mean: square each distance from the mean, average them, then take the square root. This lab divides by the number of values (the population formula); the exam does not ask you to compute an SD by hand, only to read and compare one.</p>' +
      '<h3 class="ls-title-l">Skew</h3><p>A distribution is <b>skewed</b> toward its long, thin tail: a tail to the right is a <b>positive skew</b>, to the left a <b>negative skew</b>. The tail pulls the mean toward it more than the median, and the mode stays at the peak, so for skewed data the median is the better report of a typical value. The forty scores are drawn from a smooth family of shapes (a teaching model) and rounded to the nearest 5.</p>' +
      '<h3 class="ls-title-l">The normal curve, z scores and percentiles</h3><p>A <b>z score</b> is (score − mean) ÷ SD: how many SDs a score is from the mean. In a normal distribution about 68% of scores lie within 1 SD of the mean, 95% within 2 and 99.7% within 3 (bands of 34%, 13.5%, 2.35% and 0.15% on each side). A <b>percentile rank</b> is the percent of scores below a score. At a whole SD the board uses the rule; between them it reads the normal curve and says so. The 200 people are placed at evenly spaced points of a normal curve, so the count below you is within one person of the percent.</p>' +
      '<h3 class="ls-title-l">Correlation</h3><p>The <b>correlation coefficient</b> r runs from −1 to +1: the sign gives the direction and the size the strength (a rule of thumb: .7 or more strong, .4 to .7 moderate, .1 to .4 weak). r here is computed from the points drawn. A correlation never shows cause: a <b>third variable</b> could drive both, or the cause could run the other way. Only an experiment, with random assignment, can test cause.</p>' +
      '<h3 class="ls-title-l">Statistical significance and effect size</h3><p>A difference is <b>statistically significant</b> (usually p &lt; .05) when chance alone would rarely produce a difference that large if there were no real effect. It does not say the difference is large or important: <b>effect size</b> (here d, the difference divided by the SD; about 0.2 small, 0.5 medium, 0.8 large) says how big it is. With more people per group, a smaller difference can be significant. This tab is a teaching model: two groups with an SD of 10, the difference compared with its standard error, and the two-sided p value from the normal curve.</p>' +
      '<p class="bt-small">All data on this page are invented for practice. Practice: Test yourself has nine kinds of problems.</p>';
  }

  T.mount('stats-lab', function(app, data){
    var ctx = { studio: null, go: null }, ex = null;
    var md = T.kit2(app, { slug: 'stats-lab',
      explore: function(host){ ex = explore2(app, data, ctx, window.LevlKit2); host.appendChild(ex.stage); host.appendChild(ex.ref); return { stage: ex.stage, ref: ex.ref, shown: function(m){ ex.shown(m); }, ready: function(s){ ctx.studio = s; } }; },
      quiz: function(host){ quiz(host, data); } });
    ctx.go = function(m){ md.show(m, true); };
  });
  function zTxt(z){ var v = M.round(z, 2); return (v > 0 ? '+' : '') + mi(String(v)); }
  /* ------------------------------------------------------ test yourself */
  function quiz(host, data){
    T.drill(host, data, { slug: 'stats-lab', noun: 'drill',
      generate: function(r, ctx, type){ return SL.generate(r, ctx, type); },
      types: [{ value: 'rule', label: 'Percentile by the 68-95-99.7 rule' }, { value: 'between', label: 'Share between two scores' }, { value: 'zcompare', label: 'Compare with z scores' },
        { value: 'center', label: 'Mean, median and range' }, { value: 'outlier', label: 'An outlier and skew' }, { value: 'spread', label: 'Range and standard deviation' },
        { value: 'skew', label: 'Skew: which measure moves' }, { value: 'scatter', label: 'Read a scatterplot' }, { value: 'signif', label: 'Significance and effect size' }],
      typeLabel: 'Kind of problem',
      title: function(p){ return { rule: 'A score on the normal curve', between: 'The share between two scores', zcompare: 'Two tests, two z scores', center: 'Central tendency by hand', outlier: 'What one outlier does', scatter: 'Reading a scatterplot', spread: 'Same mean, different spread', skew: 'Reading a skewed distribution', signif: 'Reading a significance test' }[p.type] || 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st); }
    });
  }
  /* The drill's figure, from the problem's own numbers (ApPsychPlot). A
     share is written on it only once its step is answered. */
  function figure(el, p, st){
    var g = p.figure, html = '', wide = (window.innerWidth || 1280) > 900, PW = wide ? 680 : 380, PH = wide ? 400 : Math.round(Math.max(260, Math.min(440, (window.innerHeight || 800) * 0.46)));
    if(!g){ el.innerHTML = ''; return; }
    if(g.kind === 'normal'){
      var reveal = st.below || st.pct, spec = { label: 'Normal curve, mean ' + g.mean + ', standard deviation ' + g.sd + ', ticks at the mean and every standard deviation' + (g.show === 'below' ? ', shaded below ' + g.marks[0] : ', shaded between ' + g.marks[0] + ' and ' + g.marks[1]) + '.',
        kind: 'normal', mean: g.mean, sd: g.sd, bands: !!reveal, region: g.region, width: PW, height: PH };
      html = P.svg(spec);
    } else if(g.kind === 'normal2'){
      html = '<div class="sl-two">' + g.tests.map(function(t, i){
        var on = i === 0 ? st.z1 : st.z2;
        return '<div><p class="sl-two-h">' + esc(t.name.charAt(0).toUpperCase() + t.name.slice(1)) + ': ' + t.x + '</p>' + P.svg({ label: 'Normal curve of the ' + t.name + ', mean ' + t.mean + ', standard deviation ' + t.sd + (on ? ', shaded below the score ' + t.x : '') + '.', kind: 'normal', mean: t.mean, sd: t.sd, width: wide ? 560 : 380, height: wide ? 210 : 150, region: on ? { from: null, to: t.x } : null, points: [{ at: [t.x, 0], cls: 's2', label: on ? 'z = ' + zTxt((t.x - t.mean) / t.sd) : String(t.x) }] }) + '</div>';
      }).join('') + '</div>';
    } else if(g.kind === 'dots'){
      // Whole-number bin widths (1, 2, 5, 10...) so every edge is a whole number,
      // an empty bin first (never below 0) so the first edge label clears the y axis, and
      // whole-number count ticks.
      var d = g.data, lo = Math.min.apply(null, d), hi = Math.max.apply(null, d), span = hi - lo + 1, w = [1, 2, 5, 10, 20].filter(function(x){ return span / x <= 12; })[0] || 20, start = Math.max(0, Math.floor(lo / w) * w - w), bins = [];
      for(var a = start; a <= hi; a += w) bins.push([a, a + w, d.filter(function(v){ return v >= a && v < a + w; }).length]);
      var cmax = Math.max.apply(null, bins.map(function(b){ return b[2]; })), ytop = Math.max(3, cmax + 1);
      html = P.svg({ label: 'Histogram of the ' + d.length + ' values, ' + d.join(', ') + ', in bins of ' + w + '.', kind: 'histogram', bins: bins, xLabel: g.unit, yLabel: 'Count', width: PW, height: PH, y: [0, ytop], yStep: ytop > 8 ? 2 : 1 });
    } else if(g.kind === 'dots2'){
      var all = g.a.concat(g.b), lo2 = Math.min.apply(null, all) - 1, hi2 = Math.max.apply(null, all) + 1;
      html = '<div class="sl-two">' + [g.a, g.b].map(function(d2, i){
        var cnt = {}, pts = d2.map(function(v){ cnt[v] = (cnt[v] || 0) + 1; return [v, cnt[v]]; });
        return '<div><p class="sl-two-h">' + esc(g.names[i]) + '</p>' + P.svg({ label: g.names[i] + ': ' + d2.join(', ') + ' (' + g.unit + ').', kind: 'scatter', points: pts, x: [lo2, hi2], y: [0, 4], yStep: 1, xLabel: g.unit, yLabel: 'Count', width: wide ? 560 : 380, height: wide ? 180 : 150 }) + '</div>';
      }).join('') + '</div>';
    } else if(g.kind === 'scatter'){
      html = P.svg({ label: 'Scatterplot of ' + g.points.length + ' invented points, ' + g.x.toLowerCase() + ' against ' + g.y.toLowerCase() + '.', kind: 'scatter', points: g.points, x: g.xs, y: g.ys, xLabel: g.x, yLabel: g.y, width: PW, height: wide ? 440 : 280 });
    }
    el.innerHTML = '<figure class="cd-fig sl-qfig">' + html + '</figure>';
  }
})();
