/* Population lab page (docs/aphug-spec.md section 6; tools v2: docs/tools-v2-aphug-population-lab-brief.md).
   Mounts into #app with ApHugTools.kit2 (the course's adapter for the shared kit); the model is
   ApHugMath.populationLab (human-geography/assets/tools/math/population-lab.js), the content
   human-geography/data/tools/population-lab.json (served filtered as assets/tool-data/population-lab.json).
   EXPLORE: see explore() below (Transition and Generations). TEST YOURSELF: ApHugTools.drill over the model's
   generate() (kinds rates, growth, dependency, stage, shape, cohort; record ids population-lab:<context>:<step>);
   pyramids are drawn by ApHugPlot (kind pyramid), the transition chart here (transSvg). */
(function(){
  'use strict';
  var T = window.ApHugTools, M = window.ApHugMath, P = window.ApHugPlot;
  if(!T || !M || !M.populationLab) return;
  var A = M.populationLab, nf = A.nf;
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function r1(v){ return Math.round(v * 10) / 10; }
  function tx(x, y, s, cls, anchor){ return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (cls ? ' class="' + cls + '"' : '') + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + esc(s) + '</text>'; }
  function studioOf(el){ var s = window.LevlStudio && window.LevlStudio.get(); var root = document.getElementById('app'); return s && root && root.getAttribute('data-studio') && root.contains(el) ? s : null; }

  T.mount('population-lab', function(app, data){
    T.kit2(app, { slug: 'population-lab',
      explore: function(host){ return explore(host, data); },
      quiz: function(host){ quiz(host, data); } });
  });

  /* ------------------------------------------------- the transition chart (Test yourself figures and Explore's curves) */
  var CURVE = [[0.5, 41, 39], [1, 40.5, 37], [2, 38, 15], [3, 22, 8], [4, 11, 9], [5, 8, 11], [5.5, 7.6, 11.6]];
  function mono(k){
    var X = CURVE.map(function(p){ return p[0]; }), Y = CURVE.map(function(p){ return p[k]; }), n = X.length, d = [], m = [];
    for(var i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for(var j = 1; j < n - 1; j++) m[j] = d[j - 1] * d[j] <= 0 ? 0 : (d[j - 1] + d[j]) / 2;
    for(var q = 0; q < n - 1; q++){ if(d[q] === 0){ m[q] = m[q + 1] = 0; continue; } var a = m[q] / d[q], b = m[q + 1] / d[q], h = a * a + b * b; if(h > 9){ var t = 3 / Math.sqrt(h); m[q] = t * a * d[q]; m[q + 1] = t * b * d[q]; } }
    return function(x){
      var i = 0; while(i < n - 2 && x > X[i + 1]) i++;
      var hh = X[i + 1] - X[i], t = Math.max(0, Math.min(1, (x - X[i]) / hh)), t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * hh * m[i] + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * hh * m[i + 1];
    };
  }
  var BIRTH = mono(1), DEATH = mono(2);
  function rateAt(s){ return { cbr: BIRTH(s), cdr: DEATH(s) }; }
  function transSvg(o){
    var x0 = o.x0 || 0, W = o.w, H = o.H, ph = W < 380, L = x0 + (ph ? 28 : 36), R = x0 + W - (o.hide ? 84 : o.corner ? 46 : 8), top = o.top || 26, B = H - 40, mx = 45;
    var x = function(s){ return L + (R - L) * (s - 0.5) / 5; }, y = function(v){ return B - (B - top) * v / mx; };
    var out = [], b = [], d = [];
    for(var k = 0; k <= 100; k++){ var s = 0.5 + 5 * k / 100, rr = rateAt(s); b.push([x(s), y(rr.cbr)]); d.push([x(s), y(rr.cdr)]); }
    [1, 2, 3, 4, 5].forEach(function(st){ var xa = x(st - 0.5), xb = x(st + 0.5); out.push('<rect class="hug-pl-band' + (st % 2 ? '' : ' is-alt') + (o.stage === st ? ' is-on' : '') + '" x="' + r1(xa) + '" y="' + top + '" width="' + r1(xb - xa) + '" height="' + r1(B - top) + '"/>' + tx((xa + xb) / 2, B + 16, String(st), 'hug-pl-stn' + (o.stage === st ? ' is-on' : ''), 'middle')); });
    out.push(tx((L + R) / 2, B + 34, 'stage of the model', 'hug-pl-axl', 'middle'));
    [0, 10, 20, 30, 40].forEach(function(v){ out.push('<line class="hug-pl-grid" x1="' + L + '" x2="' + R + '" y1="' + r1(y(v)) + '" y2="' + r1(y(v)) + '"/>' + tx(L - 5, y(v) + 4, String(v), 'hug-pl-tk', 'end')); });
    var pts = function(a){ return a.map(function(p){ return r1(p[0]) + ',' + r1(p[1]); }); };
    out.push('<polygon class="hug-pl-gap" points="' + pts(b).concat(pts(d.slice().reverse())).join(' ') + '"/>');
    out.push('<polyline class="hug-pl-cbr" points="' + pts(b).join(' ') + '"/><polyline class="hug-pl-cdr" points="' + pts(d).join(' ') + '"/>');
    out.push(tx(x(ph ? 3.25 : 3.1), y(rateAt(ph ? 3.25 : 3.1).cbr) - 10, 'birth rate', 'hug-pl-cbrl', 'start'), tx(x(2.7), Math.min(B - 4, y(rateAt(3.1).cdr) + 22), 'death rate', 'hug-pl-cdrl', 'start'));
    out.push(tx(L, top - 10, 'per 1,000 people a year', 'hug-pl-axl', 'start'));
    if(o.cbr != null && !o.hide){
      var xm = x(o.pos);
      out.push('<line class="hug-pl-now" x1="' + r1(xm) + '" x2="' + r1(xm) + '" y1="' + top + '" y2="' + B + '"/>');
      out.push('<circle class="hug-pl-dot is-b" cx="' + r1(xm) + '" cy="' + r1(y(o.cbr)) + '" r="6"/><circle class="hug-pl-dot is-d" cx="' + r1(xm) + '" cy="' + r1(y(o.cdr)) + '" r="6"/>');
    }
    if(o.hide && o.cbr != null){
      // A drill before its stage step: only the two rates, at the right edge, no stage marked.
      // A drill before its stage step: the two rates in their own column at the right, no stage marked.
      var xc = R + 42;
      out.push('<g>' + tx(xc, top - 10, 'Country', 'hug-pl-axl', 'middle') + '<line class="hug-pl-grid" x1="' + r1(xc) + '" x2="' + r1(xc) + '" y1="' + top + '" y2="' + B + '"/><circle class="hug-pl-dot is-b" cx="' + r1(xc) + '" cy="' + r1(y(o.cbr)) + '" r="6"/><circle class="hug-pl-dot is-d" cx="' + r1(xc) + '" cy="' + r1(y(o.cdr)) + '" r="6"/>' + tx(xc + 9, y(o.cbr) + 4, String(o.cbr), 'hug-pl-tk', 'start') + tx(xc + 9, y(o.cdr) + 4, String(o.cdr), 'hug-pl-tk', 'start') + '</g>');
    }
    return out.join('');
  }
  function posOf(cbr, cdr, stage){
    var best = stage, bd = Infinity;
    for(var s = Math.max(0.6, stage - 0.49); s <= Math.min(5.4, stage + 0.49); s += 0.02){ var r = rateAt(s), dd = Math.pow(r.cbr - cbr, 2) + Math.pow(r.cdr - cdr, 2); if(dd < bd){ bd = dd; best = s; } }
    return best;
  }
  /* ============================================================ EXPLORE (tools v2)
     docs/tools-v2-aphug-population-lab-brief.md; kit assets/course/tool-kit2.js. Two tabs, one idea each:
       Transition: the demographic transition model's birth and death rate curves across the top, the gap between them
         shaded as natural increase, and a road under them from a farming village (stage 1) to a city (stage 5). Drag
         the country's knob along the road: the rates, the pyramid of people (each figure 0.5% of the people) and the
         town's schools, workplaces and care homes follow on every frame.
       Generations: one pyramid of people; a generation marked as a baby boom (or a notch from a war or famine) climbs
         one row every five years as you drag the years, and the town's needs move with it.
     Every number, label and building count is read from what is drawn at that frame (the eased position). */
  var UNIT = 0.5;                          // % of the people one drawn figure stands for
  var STG = A.STAGES;
  function tfrE0(s){ var k = Math.max(1, Math.min(4, Math.floor(s))), f = Math.max(0, Math.min(1, s - k)); return { tfr: STG[k].tfr + (STG[k + 1].tfr - STG[k].tfr) * f, e0: STG[k].e0 + (STG[k + 1].e0 - STG[k].e0) * f }; }
  function bandOf(s){ return Math.max(1, Math.min(5, Math.round(s))); }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  var BASE = null;
  function base(){ return BASE || (BASE = A.pyramid(1.9, 78)); }
  /* Generations: the base pyramid with one ten-year cohort scaled (a boom +50%, a notch -40%); the cohort starts at
     group g0 and climbs one group every five years (a fraction of a row while it moves). */
  function genRows(g0, years, kind){
    var b = base(), p = g0 + years / 5, amp = kind === 'notch' ? -0.4 : 0.5, male = [], female = [], on = [];
    for(var i = 0; i < 17; i++){ var ov = Math.max(0, Math.min(i + 1, p + 2) - Math.max(i, p)); male.push(b.male[i] * (1 + amp * ov)); female.push(b.female[i] * (1 + amp * ov)); on.push(ov); }
    return { male: male, female: female, on: on, p: p };
  }
  function broadOf(m, f){ var s = function(a, b){ var t = 0; for(var i = a; i <= b; i++) t += m[i] + f[i]; return t; }; var y = s(0, 2), w = s(3, 12), o = s(13, 16), all = y + w + o; return { young: y, work: w, old: o, all: all }; }
  /* the town's buildings from the drawn shares (of the drawn people): one school per 5% under 15, one workplace per 8%
     aged 15 to 64, one care home per 2.5% aged 65 and over */
  var PER = { young: 5, work: 8, old: 2.5 }, MAXB = { young: 10, work: 9, old: 12 };
  function counts(br){ return { young: Math.min(MAXB.young, Math.round(br.young / PER.young)), work: Math.min(MAXB.work, Math.round(br.work / PER.work)), old: Math.min(MAXB.old, Math.round(br.old / PER.old)) }; }

  function explore(host, data){
    var K = window.LevlKit2;
    if(!K) return { stage: host, shown: function(){} };
    var st = { tab: 'trans', s: 1, g0: 0, years: 0, kind: 'boom', mode: 'explore', take: false, seen: {} };
    try{ var q0 = new URLSearchParams(location.search).get('ch'); if(q0 === 'trans' || q0 === 'gen') st.tab = q0; }catch(e){}
    var G = null, lastW = 0, lastH = 0, tour = null, LS = null, onScreen = false, raf = 0, shown = { s: st.s, years: st.years }, EL = {};
    var stage = document.createElement('div'); stage.className = 'plx';
    var tabs = K.tabs({ label: 'Population lab', value: st.tab, big: true, items: [{ value: 'trans', label: 'Transition' }, { value: 'gen', label: 'Generations' }], onChange: function(v){ setTab(v); } });
    stage.appendChild(tabs.el);
    var PURPOSE = { trans: 'Deaths fall first; births follow a generation later', gen: 'A big or small generation climbs the pyramid as it ages' };
    var head = K.head({ purpose: PURPOSE[st.tab], how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'plx-scene';
    sceneBox.innerHTML = '<svg class="plx-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Population lab picture" data-ls-text="keep"><defs></defs><g class="plx-bg"></g><g class="plx-mid"></g><g class="plx-top"></g></svg><div class="plx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('svg'), defs = svg.querySelector('defs'), gBg = svg.querySelector('.plx-bg'), gMid = svg.querySelector('.plx-mid'), gTop = svg.querySelector('.plx-top'), fade = sceneBox.querySelector('.plx-fade');
    var layer = K.layer(sceneBox);
    var kindEl = document.createElement('div'); kindEl.className = 'plx-kind'; kindEl.setAttribute('role', 'group'); kindEl.setAttribute('aria-label', 'Kind of generation');
    kindEl.innerHTML = '<button type="button" data-k="boom" aria-pressed="true">Baby boom</button><button type="button" data-k="notch" aria-pressed="false">Notch</button>';
    layer.el.appendChild(kindEl);
    var rowsBtn = document.createElement('button'); rowsBtn.type = 'button'; rowsBtn.className = 'plx-rows';
    rowsBtn.setAttribute('aria-label', 'Pyramid rows: tap a row to mark that generation; arrow keys move the mark up or down');
    layer.el.appendChild(rowsBtn);
    var lines = document.createElement('div'); lines.className = 'plx-lines';
    var cause = K.cause({ label: 'What happens' });
    lines.appendChild(cause.el); stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec plx-ref';
    var NS = 'http://www.w3.org/2000/svg';
    function mk(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs) e.setAttribute(k, attrs[k]); return e; }
    function T_(x, y, t, cls, anchor, size){ return '<text x="' + r1(x) + '" y="' + r1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function pill(x, y, t, fs, cls, anchor){ var w = tw(t, fs, 900) + 14, h = fs + 10, x0 = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2; x0 = clamp(x0, 4, G.W - w - 4); return { html: '<g class="plx-pill ' + (cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' + T_(x0 + w / 2, y + fs * 0.36, t, '', 'middle', fs) + '</g>', box: [x0, y - h / 2, x0 + w, y + h / 2] }; }

    function availH(phone){ var sc = sceneBox.getBoundingClientRect(), lh = phone ? 100 : 84; if(phone) return clamp(window.innerHeight - lh - 40, 560, 660); return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 26, 440, 760); }
    function geo(W){
      var g = { W: W, phone: W <= 640 }, H = availH(g.phone);
      g.H = H; g.f = g.phone ? { lab: 12, small: 11.5, pill: 12 } : { lab: 13.5, small: 12.5, pill: 13.5 };
      var wide = W >= 700; g.wide = wide;
      if(st.tab === 'trans'){
        // the chart and the road on top; under them the pyramid and the town (side by side on wide screens)
        var chH = g.phone ? 128 : Math.round(clamp(H * 0.3, 150, 230));
        // wide: the chart, the road and the town in a left column, the pyramid the full height of a right column
        var cx1 = wide ? W * 0.6 - 10 : W - (g.phone ? 12 : 22);
        g.ch = { x0: g.phone ? 34 : 52, x1: cx1, y0: 62, y1: 62 + chH };
        g.road = { y0: g.ch.y1 + 6, y1: g.ch.y1 + (g.phone ? 46 : 54) };
        g.knobY = g.road.y1 - 12;
        var low0 = g.road.y1 + (g.phone ? 26 : 30);
        if(wide){ g.pyr = box(W * 0.6 + 6, 34, W - 16, H - 14); g.town = { x0: 16, x1: cx1, y0: low0, y1: H - 16 }; }
        else { var rh = g.phone ? 11 : 16, pyrH = 17 * rh + 40, tH = g.phone ? 132 : 170; g.pyr = box(10, low0, W - 10, low0 + pyrH); g.town = { x0: 10, x1: W - 10, y0: low0 + pyrH + 10, y1: low0 + pyrH + 10 + tH }; g.H = H = g.town.y1 + 10; }
      } else {
        var top = g.phone ? 48 : 52;
        if(wide){ g.pyr = box(16, top, W * 0.56, H - 70); g.town = { x0: W * 0.58, x1: W - 16, y0: Math.max(top + 20, H - 70 - 250), y1: H - 70 }; g.ytrack = [W * 0.08, H - 34, W * 0.5, H - 34]; }
        else { var rh2 = g.phone ? 12 : 17, ph = 17 * rh2 + 40, tH2 = g.phone ? 132 : 170; g.pyr = box(10, top, W - 10, top + ph); g.ytrack = [W * 0.12, top + ph + 34, W * 0.88, top + ph + 34]; g.town = { x0: 10, x1: W - 10, y0: top + ph + 66, y1: top + ph + 66 + tH2 }; g.H = H = g.town.y1 + 10; }
      }
      return g;
      // a pyramid box: rows from the bottom, figures from the middle; the right part holds the three age brackets
      function box(x0, y0, x1, y1){
        var labW = g.phone ? 86 : 112, cx = (x0 + x1 - labW) / 2, half = (x1 - x0 - labW) / 2 - 14, rowH = Math.min(g.phone ? 12 : 22, (y1 - y0 - 40) / 17);
        var iw = st.tab === 'gen' ? Math.min(g.phone ? 12 : 20, half / 11) : Math.min(g.phone ? 7 : 12, half / 21);
        return { x0: x0, x1: x1, cx: cx, half: half, rowH: rowH, iw: iw, top: y1 - 4 - rowH * 17, bot: y1 - 4, labX: x1 - labW + 6 };
      }
    }

    /* ---------------------------------------------------- controls */
    function sx(s){ return G.ch.x0 + (G.ch.x1 - G.ch.x0) * (s - 0.5) / 5; }
    function ry(v){ return G.ch.y1 - (G.ch.y1 - G.ch.y0) * v / 45; }
    var knob = K.handle(layer, { key: 'aphug-pl-road', label: 'The country on the road through the demographic transition: drag it from stage 1 to stage 5', value: st.s, min: 0.6, max: 5.4, step: 0.02,
      at: function(v){ return G && G.ch ? [sx(v), G.knobY] : [0, 0]; },
      pick: function(x){ if(!G || !G.ch) return null; return clamp(Math.round((0.5 + 5 * (x - G.ch.x0) / (G.ch.x1 - G.ch.x0)) * 50) / 50, 0.6, 5.4); },
      dir: function(){ return 0; },
      keys: function(v, key, shift){ var d = shift ? 0.5 : 0.1; if(key === 'ArrowRight' || key === 'ArrowUp') return clamp(+(v + d).toFixed(2), 0.6, 5.4); if(key === 'ArrowLeft' || key === 'ArrowDown') return clamp(+(v - d).toFixed(2), 0.6, 5.4); if(key === 'PageUp') return clamp(Math.round(v) + 1, 0.6, 5.4); if(key === 'PageDown') return clamp(Math.round(v) - 1, 0.6, 5.4); return undefined; },
      valuetext: function(v){ var r = rates(v); return 'Stage ' + bandOf(v) + ': birth rate ' + r.b + ', death rate ' + r.d + ' per 1,000, natural increase ' + nf(r.rni, 1) + '% a year'; },
      tag: function(v){ return 'Stage ' + bandOf(v); }, tagSide: function(){ return 'down'; }, chip: false,
      bounds: function(){ return G ? [0, 0, G.W, G.H] : null; },
      onStart: function(){ hideCue(true); }, onInput: function(v){ tourDid('road'); st.s = v; st.take = false; ease(); },
      onEnd: function(){ if(st.s >= 5.3 && st.seen.low){ st.take = true; paint(); } } });
    var years = K.drag(layer, { key: 'aphug-pl-years', label: 'Years from now: drag to let the generations age', min: 0, max: 60, step: 1, value: st.years, track: [0, 0, 1, 0],
      valuetext: function(v){ return v + ' years later: the marked generation is ' + cohortAges(v).join(' to ') + ' years old'; },
      tag: function(v){ return v ? '+' + v + ' years' : 'Today'; }, tagSide: 'up',
      onInput: function(v){ hideCue(true); tourDid('years'); st.years = v; st.take = false; ease(); },
      onEnd: function(){ if(st.years >= 50){ st.take = true; paint(); } } });
    function cohortAges(y){ var lo = st.g0 * 5 + y; return [lo, lo + 9]; }
    kindEl.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; hideCue(true); tourDid('kind'); st.kind = b.getAttribute('data-k'); [].forEach.call(kindEl.children, function(x){ x.setAttribute('aria-pressed', String(x === b)); }); st.take = false; xfade(); paint(); });
    function markRow(i){ i = clamp(i, 0, 15); st.g0 = +(i - st.years / 5).toFixed(3); st.take = false; xfade(); paint(); }
    rowsBtn.addEventListener('click', function(e){ if(!G || !G.pyr) return; hideCue(true); tourDid('row'); var r = sceneBox.getBoundingClientRect(), k = layer.scale(), y = (e.clientY - r.top) / k; if(!e.clientY) return; markRow(Math.floor((G.pyr.bot - y) / G.pyr.rowH)); });
    rowsBtn.addEventListener('keydown', function(e){ var cur = Math.round(st.g0 + st.years / 5); if(e.key === 'ArrowUp'){ e.preventDefault(); markRow(cur + 1); } else if(e.key === 'ArrowDown'){ e.preventDefault(); markRow(cur - 1); } });
    var cueT = K.cue(layer, { key: 'aphug-pl-road', text: 'Drag the country', side: 'right', at: function(){ return G && G.ch ? [sx(st.s) + 26, G.knobY] : [0, 0]; } });
    var cueG = K.cue(layer, { key: 'aphug-pl-road', text: 'Drag the years', side: 'right', at: function(){ if(!G || !G.ytrack) return [0, 0]; var t = G.ytrack; return [t[0] + (t[2] - t[0]) * st.years / 60 + 26, t[1]]; } });
    var cue = { active: function(){ return cueT.active() || cueG.active(); }, place: function(){ if(cueT.active()) cueT.place(); if(cueG.active()) cueG.place(); },
      show: function(){ return (st.tab === 'gen' ? cueG : cueT).show(); }, hide: function(u){ if(cueT.active()) cueT.hide(u); if(cueG.active()) cueG.hide(u); } };
    function hideCue(used){ if(cue.active()) cue.hide(used); }

    function setTab(v){
      cancelAnimationFrame(raf); raf = 0; shown.s = st.s; shown.years = st.years; var had = cue.active(); hideCue(false);
      st.tab = v; st.take = false; head.purpose(PURPOSE[v]);
      try{ var u = new URL(location.href); u.searchParams.set('ch', v); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); layoutNow(true); refHtml(); if(had) cue.show();
    }
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
    /* one easing for both knobs: the drawn position follows the knob (a drag stays under the finger; a key jump glides) */
    function ease(){
      if(K.reduced()){ shown.s = st.s; shown.years = st.years; xfade(); paint(); return; }
      if(raf) return;
      var last = 0;
      function stp(ts){
        if(!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var ds = st.s - shown.s, dy = st.years - shown.years;
        shown.s = Math.abs(ds) <= Math.max(2.5 * dt, Math.abs(ds) * 12 * dt) ? st.s : shown.s + ds * Math.min(1, 12 * dt);
        shown.years = Math.abs(dy) <= Math.max(25 * dt, Math.abs(dy) * 12 * dt) ? st.years : shown.years + dy * Math.min(1, 12 * dt);
        paint();
        if(shown.s !== st.s || shown.years !== st.years) raf = requestAnimationFrame(stp); else { raf = 0; paint(); }
      }
      raf = requestAnimationFrame(stp);
    }
    function rates(s){ var b = Math.round(rateAt(s).cbr), d = Math.round(rateAt(s).cdr), rn = (b - d) / 10; return { b: b, d: d, rni: rn, dbl: rn > 0.05 ? Math.round(70 / rn) : null }; }

    /* ---------------------------------------------------- the people pyramid and the town (both tabs) */
    function patterns(){
      var g = G, p = g.pyr, iw = p.iw, rh = p.rowH, o = '';
      ['young', 'work', 'old'].forEach(function(k){
        o += '<pattern id="plx-p-' + k + '" width="' + r1(iw) + '" height="' + r1(rh) + '" patternUnits="userSpaceOnUse" x="0" y="' + r1(p.bot) + '">' +
          '<circle class="plx-fig is-' + k + '" cx="' + r1(iw / 2) + '" cy="' + r1(rh * 0.24) + '" r="' + r1(Math.min(iw, rh) * 0.2) + '"/>' +
          '<path class="plx-fig is-' + k + '" d="M' + r1(iw * 0.18) + ' ' + r1(rh * 0.92) + ' Q' + r1(iw * 0.18) + ' ' + r1(rh * 0.42) + ' ' + r1(iw / 2) + ' ' + r1(rh * 0.42) + ' Q' + r1(iw * 0.82) + ' ' + r1(rh * 0.42) + ' ' + r1(iw * 0.82) + ' ' + r1(rh * 0.92) + ' Z"/></pattern>';
      });
      defs.innerHTML = o;
    }
    function grpOf(i){ return i <= 2 ? 'young' : i <= 12 ? 'work' : 'old'; }
    function drawPyrStatic(){
      var g = G, p = g.pyr, f = g.f, o = [];
      o.push('<rect class="plx-pyrbg" x="' + r1(p.x0) + '" y="' + r1(p.top - 28) + '" width="' + r1(p.x1 - p.x0) + '" height="' + r1(p.bot - p.top + 34) + '" rx="12"/>');
      o.push('<line class="plx-axis" x1="' + r1(p.cx) + '" x2="' + r1(p.cx) + '" y1="' + r1(p.top - 4) + '" y2="' + r1(p.bot) + '"/>');
      o.push(T_(p.cx - 8, p.top - 10, 'Males', 'plx-side', 'end', f.small) + T_(p.cx + 8, p.top - 10, 'Females', 'plx-side', 'start', f.small));
      gBg.insertAdjacentHTML('beforeend', o.join(''));
      EL.rows = []; EL.hi = mk('g', 'plx-his'); gMid.appendChild(EL.hi);
      for(var i = 0; i < 17; i++){
        var y = p.bot - (i + 1) * p.rowH, gr = grpOf(i);
        var m = mk('rect', 'plx-row', { y: r1(y), height: r1(p.rowH), fill: 'url(#plx-p-' + gr + ')' }), w = mk('rect', 'plx-row', { y: r1(y), height: r1(p.rowH), fill: 'url(#plx-p-' + gr + ')', x: r1(p.cx + 1) });
        gMid.appendChild(m); gMid.appendChild(w); EL.rows.push([m, w]);
      }
      EL.brk = mk('g'); gTop.appendChild(EL.brk);
    }
    function paintPyr(m, fm, on){
      var g = G, p = g.pyr, f = g.f, k = p.iw / UNIT;
      for(var i = 0; i < 17; i++){ var wm = m[i] * k, wf = fm[i] * k, e = EL.rows[i]; e[0].setAttribute('x', r1(p.cx - 1 - wm)); e[0].setAttribute('width', r1(Math.max(0, wm))); e[1].setAttribute('width', r1(Math.max(0, wf))); }
      // the marked generation (Generations): a band behind its rows
      var hi = '';
      if(on){ for(var j = 0; j < 17; j++) if(on[j] > 0.02){ var yy = p.bot - (j + 1) * p.rowH; hi += '<rect class="plx-hiband' + (st.kind === 'notch' ? ' is-notch' : '') + '" x="' + r1(p.x0 + 4) + '" y="' + r1(yy) + '" width="' + r1(p.labX - p.x0 - 12) + '" height="' + r1(p.rowH) + '" style="opacity:' + Math.min(1, on[j]).toFixed(2) + '"/>'; } }
      EL.hi.innerHTML = hi;
      // the three age brackets with their shares (from the drawn figures)
      var br = broadOf(m, fm), all = br.all, B = [['young', 0, 2, 'Under 15'], ['work', 3, 12, '15 to 64'], ['old', 13, 16, '65 and over']], o = [];
      B.forEach(function(b){ var y0 = p.bot - (b[2] + 1) * p.rowH, y1 = p.bot - b[1] * p.rowH, x = p.labX, share = br[b[0]] / all * 100;
        o.push('<path class="plx-brk is-' + b[0] + '" d="M' + r1(x) + ' ' + r1(y0 + 2) + ' h-5 V' + r1(y1 - 2) + ' h5"/>');
        var mid = (y0 + y1) / 2, two = y1 - y0 >= f.small * 2 + 18;
        o.push(two ? T_(x + 4, mid - 6, b[3], 'plx-bl is-' + b[0], 'start', f.small) + T_(x + 4, mid + f.small + 9, Math.round(share) + '%', 'plx-bv is-' + b[0], 'start', f.small) : T_(x + 4, mid + f.small * 0.36, b[3] + ' ' + Math.round(share) + '%', 'plx-bl is-' + b[0], 'start', f.small));
      });
      EL.brk.innerHTML = o.join('');
      return { young: br.young / all * 100, work: br.work / all * 100, old: br.old / all * 100 };
    }
    function drawTownStatic(){
      var g = G, t = g.town, f = g.f, o = [];
      var gy = t.y1 - f.small - 14;
      o.push('<rect class="plx-sky" x="' + r1(t.x0) + '" y="' + r1(t.y0) + '" width="' + r1(t.x1 - t.x0) + '" height="' + r1(gy - t.y0) + '" rx="10"/><rect class="plx-ground" x="' + r1(t.x0) + '" y="' + r1(gy) + '" width="' + r1(t.x1 - t.x0) + '" height="' + r1(t.y1 - gy) + '" rx="6"/>');
      var cw = (t.x1 - t.x0) / 3; EL.slots = { young: [], work: [], old: [] }; EL.townGy = gy;
      o.push('<circle class="plx-sun" cx="' + r1(t.x1 - 26) + '" cy="' + r1(t.y0 + 24) + '" r="12"/>');
      for(var tr = 0; tr < 7; tr++){ var txx = t.x0 + 6 + (t.x1 - t.x0 - 12) * (tr + 0.5) / 7, th = g.phone ? 9 : 13; o.push('<path class="plx-tree" d="M' + r1(txx - th * 0.6) + ' ' + r1(gy + th * 0.9) + ' L' + r1(txx) + ' ' + r1(gy - th * 0.2) + ' L' + r1(txx + th * 0.6) + ' ' + r1(gy + th * 0.9) + ' Z"/>'); }
      gBg.insertAdjacentHTML('beforeend', o.join(''));
      var gT = mk('g', 'plx-town'); gMid.appendChild(gT);
      [['young', 'Schools'], ['work', 'Workplaces'], ['old', 'Care homes']].forEach(function(c, ci){
        var x0 = t.x0 + cw * ci + 8, x1 = x0 + cw - 16, n = MAXB[c[0]], cols = Math.ceil(n / 2), bw = Math.min(g.phone ? 22 : 44, (x1 - x0) / cols - 4), bh = Math.min(bw * 1.25, (gy - t.y0 - 20) / 2.3);
        for(var i = 0; i < n; i++){ var col = i % cols, row = Math.floor(i / cols), x = x0 + (x1 - x0 - cols * (bw + 4)) / 2 + col * (bw + 4), y = gy - (row ? bh * 1.12 : 0);
          var b = mk('g', 'plx-b is-' + c[0]); b.innerHTML = building(c[0], x, y, bw, bh); gT.appendChild(b); EL.slots[c[0]].push(b); }
        gBg.insertAdjacentHTML('beforeend', T_((x0 + x1) / 2, t.y1 - 6, c[1], 'plx-tl is-' + c[0], 'middle', f.small));
      });
    }
    function building(k, x, y, w, h){
      if(k === 'young') return '<rect class="plx-bw" x="' + r1(x) + '" y="' + r1(y - h * 0.8) + '" width="' + r1(w) + '" height="' + r1(h * 0.8) + '" rx="2"/><path class="plx-broof" d="M' + r1(x - 2) + ' ' + r1(y - h * 0.8) + ' L' + r1(x + w / 2) + ' ' + r1(y - h) + ' L' + r1(x + w + 2) + ' ' + r1(y - h * 0.8) + ' Z"/><rect class="plx-win" x="' + r1(x + w * 0.38) + '" y="' + r1(y - h * 0.34) + '" width="' + r1(w * 0.24) + '" height="' + r1(h * 0.34) + '"/><circle class="plx-bell" cx="' + r1(x + w / 2) + '" cy="' + r1(y - h * 0.62) + '" r="' + r1(w * 0.1) + '"/>';
      if(k === 'work') return '<rect class="plx-bw" x="' + r1(x) + '" y="' + r1(y - h) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="2"/>' + [0.2, 0.45, 0.7].map(function(fy){ return '<rect class="plx-win" x="' + r1(x + w * 0.18) + '" y="' + r1(y - h + h * fy) + '" width="' + r1(w * 0.64) + '" height="' + r1(h * 0.12) + '"/>'; }).join('');
      return '<rect class="plx-bw" x="' + r1(x) + '" y="' + r1(y - h * 0.72) + '" width="' + r1(w) + '" height="' + r1(h * 0.72) + '" rx="3"/><path class="plx-broof" d="M' + r1(x - 2) + ' ' + r1(y - h * 0.72) + ' Q' + r1(x + w / 2) + ' ' + r1(y - h * 1.02) + ' ' + r1(x + w + 2) + ' ' + r1(y - h * 0.72) + ' Z"/><path class="plx-cross" d="M' + r1(x + w / 2) + ' ' + r1(y - h * 0.58) + ' v' + r1(h * 0.3) + ' M' + r1(x + w / 2 - h * 0.15) + ' ' + r1(y - h * 0.43) + ' h' + r1(h * 0.3) + '"/>';
    }
    function paintTown(sh){
      var c = counts(sh);
      ['young', 'work', 'old'].forEach(function(k){ EL.slots[k].forEach(function(b, i){ var on = i < c[k]; if(b._on !== on){ b._on = on; b.classList.toggle('is-on', on); } }); });
      G.counts = c;
      return c;
    }

    /* ---------------------------------------------------- Transition */
    function drawTransStatic(){
      var g = G, f = g.f, c = g.ch, o = [];
      gBg.innerHTML = '<rect class="plx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>';
      gMid.innerHTML = ''; gTop.innerHTML = ''; EL = {};
      for(var k = 1; k <= 5; k++){ var xa = sx(k - 0.5), xb = sx(k + 0.5); o.push('<rect class="plx-band' + (k % 2 ? '' : ' is-alt') + '" x="' + r1(xa) + '" y="' + r1(c.y0) + '" width="' + r1(xb - xa) + '" height="' + r1(c.y1 - c.y0) + '"/>' + T_((xa + xb) / 2, c.y0 - 8, 'Stage ' + k, 'plx-stn', 'middle', f.small)); }
      [0, 20, 40].forEach(function(v){ o.push('<line class="plx-grid" x1="' + r1(c.x0) + '" x2="' + r1(c.x1) + '" y1="' + r1(ry(v)) + '" y2="' + r1(ry(v)) + '"/>' + T_(c.x0 - 5, ry(v) + 4, String(v), 'plx-tk', 'end', f.small)); });
      var b = [], d = [];
      for(var i = 0; i <= 120; i++){ var s = 0.5 + 5 * i / 120, rr = rateAt(s); b.push(r1(sx(s)) + ',' + r1(ry(rr.cbr))); d.push(r1(sx(s)) + ',' + r1(ry(rr.cdr))); }
      o.push('<polygon class="plx-gap" points="' + b.concat(d.slice().reverse()).join(' ') + '"/><polyline class="plx-cbr" points="' + b.join(' ') + '"/><polyline class="plx-cdr" points="' + d.join(' ') + '"/>');
      // the legend row: what each line and the tint are
      var lx = c.x0, ly = 18, items = [['plx-cbr', 'Birth rate'], ['plx-cdr', 'Death rate'], ['plx-gapsw', 'Natural increase']];
      items.forEach(function(it){ o.push(it[0] === 'plx-gapsw' ? '<rect class="plx-gap" x="' + r1(lx) + '" y="' + r1(ly - 7) + '" width="18" height="12" rx="3"/>' : '<line class="' + it[0] + '" x1="' + r1(lx) + '" x2="' + r1(lx + 18) + '" y1="' + r1(ly - 1) + '" y2="' + r1(ly - 1) + '"/>'); o.push(T_(lx + 24, ly + 3, it[1], it[0] === 'plx-cbr' ? 'plx-cbrl' : it[0] === 'plx-cdr' ? 'plx-cdrl' : 'plx-tk', 'start', f.small)); lx += 24 + tw(it[1], f.small) + 18; });
      // the unit, where the row has room for it (the pills say per 1,000 too)
      if(!g.phone && lx + tw('per 1,000 people a year', f.small) + 8 <= c.x1) o.push(T_(c.x1, ly + 3, 'per 1,000 people a year', 'plx-tk', 'end', f.small));
      // the road through time: a farming village at stage 1 to a city at stage 5
      var R = g.road; o.push('<rect class="plx-road" x="' + r1(c.x0) + '" y="' + r1(g.knobY - 5) + '" width="' + r1(c.x1 - c.x0) + '" height="10" rx="5"/>');
      for(var k2 = 1; k2 <= 5; k2++) o.push(scenery(k2, sx(k2), g.knobY - 9, Math.min(48, (sx(1.5) - sx(0.5)) * 0.42)));
      gBg.insertAdjacentHTML('beforeend', o.join(''));
      EL.now = mk('g'); gMid.appendChild(EL.now);
      patterns(); drawPyrStatic(); drawTownStatic();
      EL.pills = mk('g'); gTop.appendChild(EL.pills);
    }
    // small drawn places along the road, one per stage (huts and fields; a village with a clinic; a town with a factory; a city; a city of towers)
    function scenery(k, x, y, s){
      var o = '<g class="plx-scen">';
      if(k === 1) o += '<path class="plx-hut" d="M' + r1(x - s * 0.9) + ' ' + r1(y) + ' l' + r1(s * 0.3) + ' ' + r1(-s * 0.4) + ' l' + r1(s * 0.3) + ' ' + r1(s * 0.4) + ' Z M' + r1(x + s * 0.2) + ' ' + r1(y) + ' l' + r1(s * 0.3) + ' ' + r1(-s * 0.45) + ' l' + r1(s * 0.3) + ' ' + r1(s * 0.45) + ' Z"/>';
      else if(k === 2) o += '<rect class="plx-house" x="' + r1(x - s * 0.9) + '" y="' + r1(y - s * 0.4) + '" width="' + r1(s * 0.6) + '" height="' + r1(s * 0.4) + '"/><rect class="plx-clinic" x="' + r1(x + s * 0.1) + '" y="' + r1(y - s * 0.5) + '" width="' + r1(s * 0.7) + '" height="' + r1(s * 0.5) + '"/><path class="plx-cross2" d="M' + r1(x + s * 0.45) + ' ' + r1(y - s * 0.42) + ' v' + r1(s * 0.32) + ' M' + r1(x + s * 0.29) + ' ' + r1(y - s * 0.26) + ' h' + r1(s * 0.32) + '"/>';
      else if(k === 3) o += '<rect class="plx-house" x="' + r1(x - s * 0.9) + '" y="' + r1(y - s * 0.45) + '" width="' + r1(s * 0.5) + '" height="' + r1(s * 0.45) + '"/><rect class="plx-fac" x="' + r1(x - s * 0.2) + '" y="' + r1(y - s * 0.5) + '" width="' + r1(s * 0.9) + '" height="' + r1(s * 0.5) + '"/><rect class="plx-fac" x="' + r1(x + s * 0.5) + '" y="' + r1(y - s * 0.95) + '" width="' + r1(s * 0.12) + '" height="' + r1(s * 0.45) + '"/>';
      else { var n = k === 4 ? 3 : 4; for(var i = 0; i < n; i++){ var hh = s * (k === 4 ? 0.6 + 0.2 * (i % 2) : 0.9 + 0.35 * ((i + 1) % 3) / 2); o += '<rect class="plx-tower" x="' + r1(x - s + i * s * 2 / n) + '" y="' + r1(y - hh) + '" width="' + r1(s * 2 / n - 3) + '" height="' + r1(hh) + '"/>'; } }
      return o + '</g>';
    }
    function paintTrans(){
      var g = G, f = g.f, s = shown.s, r = rates(s), te = tfrE0(s), pyr = A.pyramid(te.tfr, te.e0), band = bandOf(s);
      if(band <= 2) st.seen.high = true; if(band >= 4 && st.seen.high) st.seen.low = true;
      var x = sx(s), yb = ry(rateAt(s).cbr), yd = ry(rateAt(s).cdr);
      EL.now.innerHTML = '<line class="plx-now" x1="' + r1(x) + '" x2="' + r1(x) + '" y1="' + r1(g.ch.y0) + '" y2="' + r1(g.knobY) + '"/><circle class="plx-dot is-b" cx="' + r1(x) + '" cy="' + r1(yb) + '" r="6"/><circle class="plx-dot is-d" cx="' + r1(x) + '" cy="' + r1(yd) + '" r="6"/>';
      // the two rates on pills beside their dots, on the side away from the curves' labels
      var side = s < 3 ? 'start' : 'end', dx = s < 3 ? 12 : -12, pb = pill(x + dx, Math.max(g.ch.y0 + f.pill / 2 + 8, yb - (yb > yd - 24 ? 12 : 0)), 'Births ' + r.b + ' per 1,000', f.pill, 'is-b', side), pd = pill(x + dx, yd + (yd < yb + 24 ? 12 : 0), 'Deaths ' + r.d + ' per 1,000', f.pill, 'is-d', side);
      if(pd.box[1] < pb.box[3] + 4){ var sh = pb.box[3] + 4 - pd.box[1]; pd = pill(x + dx, (pd.box[1] + pd.box[3]) / 2 + sh, 'Deaths ' + r.d + ' per 1,000', f.pill, 'is-d', side); }
      EL.pills.innerHTML = pb.html + pd.html;
      var sh2 = paintPyr(pyr.male, pyr.female, null), c = paintTown(sh2);
      G.drawn = { s: s, r: r, band: band, shares: sh2 };
      var tag = STG[band].tag, parts = [{ t: 'Stage ' + band + ': ' + tag, role: 'stage' }, { t: 'RNI ' + nf(r.rni, 1) + '%', role: 'rni' }, { t: r.dbl ? 'doubles in ' + r.dbl + ' years' : r.rni < 0 ? 'shrinking' : 'about no growth', role: 'dbl' }];
      if(st.take) cause.take('Deaths fell first and births followed a generation later: growth surged in stage 2, then slowed until deaths passed births.');
      else cause.set(parts);
      live.textContent = cause.text() + '. ' + Math.round(sh2.young) + '% under 15, ' + Math.round(sh2.old) + '% aged 65 and over.';
      svg.setAttribute('aria-label', 'Demographic transition model at stage ' + band + ': birth rate ' + r.b + ' and death rate ' + r.d + ' per 1,000. The pyramid of people shows ' + Math.round(sh2.young) + '% under 15 and ' + Math.round(sh2.old) + '% aged 65 and over; the town has ' + c.young + ' schools, ' + c.work + ' workplaces and ' + c.old + ' care homes.');
    }

    /* ---------------------------------------------------- Generations */
    function drawGenStatic(){
      var g = G, f = g.f;
      gBg.innerHTML = '<rect class="plx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/>';
      gMid.innerHTML = ''; gTop.innerHTML = ''; EL = {};
      patterns(); drawPyrStatic(); drawTownStatic();
      EL.lab = mk('g'); gTop.appendChild(EL.lab);
      years.place(g.ytrack);
      var p = g.pyr, k = layer.scale();
      rowsBtn.style.left = r1(p.x0 * k) + 'px'; rowsBtn.style.top = r1(p.top * k) + 'px'; rowsBtn.style.width = r1((p.labX - p.x0 - 8) * k) + 'px'; rowsBtn.style.height = r1((p.bot - p.top) * k) + 'px';
      kindEl.style.left = r1((p.x0 + 2) * k) + 'px'; kindEl.style.top = r1(8 * k) + 'px';
    }
    function lifeOf(lo){ return lo < 15 ? 'young' : lo < 65 ? 'work' : 'old'; }
    function paintGen(){
      var g = G, f = g.f, y = shown.years, rows = genRows(st.g0, y, st.kind), sh = paintPyr(rows.male, rows.female, rows.on), c = paintTown(sh);
      var lo = Math.max(0, Math.round(st.g0 * 5 + y)), hi = lo + 9, life = lifeOf(lo), boom = st.kind === 'boom', gone = rows.p >= 17;
      // the label on the marked rows (the generation's ages), placed beside the pyramid's left edge
      var p = g.pyr, ym = p.bot - (rows.p + 1) * p.rowH;
      EL.lab.innerHTML = gone ? '' : T_(p.x0 + 10, clamp(ym + f.small * 0.36, p.top + f.small, p.bot - 4), lo + ' to ' + hi, 'plx-age' + (boom ? '' : ' is-notch'), 'start', f.small);
      G.drawn = { years: y, lo: lo, life: life, shares: sh };
      var need = { young: boom ? 'more schools needed' : 'school places to spare', work: boom ? 'more jobs needed' : 'fewer new workers', old: boom ? 'more care needed' : 'less care needed' }[life];
      var parts = [{ t: (y ? '+' + Math.round(y) + ' years' : 'Today') + ': the ' + (boom ? 'boom' : 'notch') + ' is ' + lo + ' to ' + hi, role: 'cohort' }, { t: need, role: life }];
      if(gone) parts = [{ t: '+' + Math.round(y) + ' years', role: 'cohort' }, { t: 'the generation has passed the top', role: 'old' }];
      if(st.take) cause.take(boom ? 'A baby boom climbs one row every five years: first it crowds the schools, then the job market, then the care homes.' : 'A notch climbs too: years later there are fewer workers, and fewer parents, for that generation.');
      else cause.set(parts);
      live.textContent = cause.text();
      svg.setAttribute('aria-label', 'Population pyramid of people with a ' + (boom ? 'baby boom' : 'notch') + ' aged ' + lo + ' to ' + hi + ', ' + Math.round(y) + ' years from now. The town has ' + c.young + ' schools, ' + c.work + ' workplaces and ' + c.old + ' care homes.');
    }

    /* ---------------------------------------------------- paint and layout */
    var drawnTab = '';
    function paint(){
      if(!G) return;
      var tr = st.tab === 'trans', key = st.tab + '|' + G.W + 'x' + G.H;
      knob.hide(!tr); years.hide(tr); kindEl.hidden = tr; rowsBtn.hidden = tr;
      if(drawnTab !== key){ drawnTab = key; if(tr) drawTransStatic(); else drawGenStatic(); }
      if(tr){ paintTrans(); knob.place(); } else paintGen();
      if(cue.active()) cue.place();
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.getBoundingClientRect().width);
      if(!W) return;
      var H0 = availH(W <= 640);
      if(!force && W === lastW && H0 === lastH && G){ if(cue.active()) cue.place(); return; }
      lastW = W; lastH = H0; G = geo(W);
      sceneBox.style.height = G.H + 'px'; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + G.H);
      drawnTab = ''; paint();
      if(cue.active()) cue.place(); if(tour && tour.active()) tour.place();
    }

    /* ---------------------------------------------------- Show me how */
    function knobEl(c){ return c.knob || c.el.querySelector('.tk2-knob') || c.el; }
    function startTour(force){
      if(st.mode !== 'explore') return;
      stopTour(); if(force) hideCue(false);
      var steps = st.tab === 'trans' ? [
        { id: 'road', text: 'Drag the country along the road. In stage 2 deaths fall while births stay high, so the shaded gap (natural increase) is widest.', target: function(){ return knobEl(knob); } },
        { id: 'pyr', text: 'Each figure is 0.5% of the people. Watch the base narrow as births fall, and the top widen as people live longer.', target: function(){ var r = sceneBox.getBoundingClientRect(), k = layer.scale(), p = G.pyr; return { left: r.left + p.x0 * k, right: r.left + p.x1 * k, top: r.top + p.top * k, bottom: r.top + p.bot * k, width: (p.x1 - p.x0) * k, height: (p.bot - p.top) * k }; } },
        { id: 'town', text: 'The town follows the pyramid: schools for the young, workplaces for working ages, care homes for the old.', target: function(){ var r = sceneBox.getBoundingClientRect(), k = layer.scale(), t = G.town; return { left: r.left + t.x0 * k, right: r.left + t.x1 * k, top: r.top + t.y0 * k, bottom: r.top + t.y1 * k, width: (t.x1 - t.x0) * k, height: (t.y1 - t.y0) * k }; } }]
        : [{ id: 'years', text: 'Drag the years: the marked generation climbs one row every five years.', target: function(){ return knobEl(years); } },
           { id: 'row', text: 'Tap any row of the pyramid to mark that generation instead.', target: function(){ return rowsBtn; } },
           { id: 'kind', text: 'Switch between a baby boom and a notch, the gap a war, a famine or a policy that cut births leaves.', target: function(){ return kindEl; } }];
      tour = K.tour({ key: 'aphug-pl-' + st.tab, label: 'Show me how', steps: steps, onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
      if(force) tour.start(true);
    }
    function stopTour(){ if(tour){ tour.stop(); tour = null; } }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      ref.innerHTML = '<p class="plx-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use this screen.</p>' +
        '<h3 class="ls-h">The demographic transition model</h3>' +
        '<p>A model of how a country’s birth and death rates change as it moves from farming villages to cities. The rates are per 1,000 people a year. The rate of natural increase (RNI, a percent) is (birth rate − death rate) ÷ 10: a birth rate of 30 and a death rate of 10 give 2%, not 20%. Doubling time ≈ 70 ÷ RNI (the rule of 70). Migration is not part of the RNI.</p>' +
        T.dataTable(['Stage', 'What happens', 'Birth rate', 'Death rate', 'Children per woman', 'Life expectancy'], [1, 2, 3, 4, 5].map(function(k){ var S0 = STG[k]; return [S0.name, S0.what, String(S0.cbr), String(S0.cdr), nf(S0.tfr, 1), S0.e0 + ' years']; }), 'Teaching values for each stage (not any country’s data)') +
        '<p>Stage 5 (deaths above births) is debated: not every version of the model has it. Some countries with natural decrease are described as stage 4 or 5. The model was built from European history, leaves migration out, and countries move through it at different speeds. Data can be consistent with a stage; a country never simply “is” in one.</p>' +
        '<h3 class="ls-h">The pyramid of people</h3>' +
        '<p>Males on the left, females on the right, one row per five years of age, 0 to 4 at the bottom and 80 and over at the top. Each figure is 0.5% of the people. In Transition the pyramid is the shape this stage’s fertility and life expectancy settle into (a stable population), so it changes with the rates at once; a real country’s pyramid takes decades to change. The brackets give the shares under 15, 15 to 64 and 65 and over.</p>' +
        '<p>The town’s buildings are drawn from those shares: one school for each 5% under 15, one workplace for each 8% aged 15 to 64 and one care home for each 2.5% aged 65 and over. They show what the age structure needs, not real numbers. Dependency ratio = (under 15 + 65 and over) ÷ (15 to 64) × 100.</p>' +
        '<h3 class="ls-h">Generations</h3>' +
        '<p>A baby boom is ten years of high births; a notch is ten years of low births (a war, a famine or crisis, or a policy that limited births). Each generation moves up one row every five years, so a boom crowds the schools, then the job market, then the care homes. Here the boom is 50% larger than its neighbors and the notch 40% smaller; the rest of the population stays as it is.</p>' +
        '<p class="ls-sub">The country here is invented. The fertility and life expectancy sliders of the old tool are set by the stage on the road; Test yourself still asks for every rate, ratio and shape by hand. Net migration is in Test yourself (growth with migration).</p>';
    }
    ref.addEventListener('click', function(e){ if(e.target.closest('[data-how]')){ if(LS && LS.close) LS.close(); setTimeout(function(){ startTour(true); }, 280); } });
    refHtml();

    var rz = 0;
    function resized(){ clearTimeout(rz); rz = setTimeout(function(){ if(onScreen) layoutNow(); }, 60); }
    window.addEventListener('resize', resized);
    if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox);
    sceneBox.addEventListener('pointerdown', function(){ hideCue(true); }, true);
    function shownFn(m){
      st.mode = m; onScreen = m === 'explore';
      if(onScreen){ setTimeout(function(){ layoutNow(true); cue.show(); }, 40); startTour(false); }
      else { cancelAnimationFrame(raf); raf = 0; shown.s = st.s; shown.years = st.years; stopTour(); hideCue(false); }
    }
    window.__plx = { G: function(){ return G; }, S: function(){ return st; }, busy: function(){ return !!raf; }, shown: function(){ return shown; },
      set: function(o){ cancelAnimationFrame(raf); raf = 0; if(o.tab && o.tab !== st.tab){ tabs.value(o.tab); setTab(o.tab); }
        if(o.s != null){ st.s = o.s; shown.s = o.s; knob.value(o.s); }
        if(o.years != null){ st.years = o.years; shown.years = o.years; years.value(o.years); }
        if(o.g0 != null) st.g0 = o.g0;
        if(o.kind){ st.kind = o.kind; [].forEach.call(kindEl.children, function(x){ x.setAttribute('aria-pressed', String(x.getAttribute('data-k') === o.kind)); }); }
        st.take = !!o.take; paint(); },
      drag: function(v){ st.s = v; knob.value(v); ease(); }, age: function(y){ st.years = y; years.value(y); ease(); },
      rates: rates, tfrE0: tfrE0, genRows: genRows, counts: counts, broadOf: broadOf, UNIT: UNIT };
    return { stage: stage, ref: ref, shown: shownFn, ready: function(s){ LS = s; setTimeout(function(){ layoutNow(true); }, 30); } };
  }

  function quiz(host, data){
    T.drill(host, data, { slug: 'population-lab', noun: 'problem',
      generate: function(r, ctx, type){ return A.generate(r, ctx, type); },
      types: A.TYPES, typeLabel: 'Kind of problem',
      title: function(p){ var t = A.TYPES.filter(function(x){ return x.value === p.type; })[0]; return t ? t.label : 'Practice problem'; },
      extra: function(el, p, api){ api.fig = el; api.st = {}; figure(el, p, api.st); },
      onStep: function(s, right, api){ api.st[s.key] = true; figure(api.fig, api.problem, api.st); doneLine(host, s, right, api); }
    });
  }
  /* After the last step: every answer is now in, and how many were right the
     first time (what is recorded), so a miss never reads as a wrong final answer. */
  function doneLine(host, s, right, api){
    api.firsts = (api.firsts || 0) + (right ? 1 : 0);
    var steps = api.problem.steps, n = steps.length;
    if(s !== steps[n - 1]) return;
    var r = api.firsts, st = studioOf(host);
    api.firsts = 0;
    setTimeout(function(){
      var msg = r === n ? '<b>All ' + n + ' steps right the first time.</b> The worked solution is under Explanation.'
        : '<b>Done: every answer is now in.</b> First tries: ' + r + ' of ' + n + ' right (the misses go to your review queue). The worked solution is under Explanation.';
      if(st){ st.caption(msg, 'quiz'); st.pills([{ html: r + ' of ' + n + ' first try', tone: r === n ? 'good' : 'warn' }], 'left', 'quiz'); }
    }, 0);
  }
  function figure(el, p, st){
    var g = p.figure;
    if(!g){ el.innerHTML = ''; return; }
    if(g.kind === 'pyramid'){
      el.innerHTML = '<figure class="cd-fig hug-pl-qfig"><div class="hug-plot-wrap">' + P.svg(g.spec) + '</div><figcaption class="hug-small">Invented data for practice.</figcaption></figure>';
      return;
    }
    var ph = (window.innerWidth || 1280) <= 640, W = ph ? 340 : 600, H = ph ? 300 : 320;
    var known = st.stage || p.type !== 'stage', stg = p.given.stage || A.stageOf(g.cbr, g.cdr);
    var inner = transSvg({ w: W, H: H, cbr: g.cbr, cdr: g.cdr, hide: !known, stage: known ? stg : null, pos: posOf(g.cbr, g.cdr, stg) });
    el.innerHTML = '<figure class="cd-fig hug-pl-qfig"><svg class="hug-pl-svg hug-pl-qsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('Demographic transition model with this country’s birth rate ' + g.cbr + ' and death rate ' + g.cdr + ' per 1,000' + (known ? ', consistent with stage ' + stg : '')) + '">' + inner + '</svg></figure>';
  }
})();
