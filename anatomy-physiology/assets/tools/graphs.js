/* A&P graph reader (docs/anp-spec.md section 8.5, docs/anp-tools-contract.md).

   Content: data/tools/graphs.json (read from #app[data-src]). Every graph is
   drawn here as SVG from its numbers: one shared x axis, one or more stacked
   panels each with its own y axis, labels on the lines (never a legend), and
   the course's visual-language classes for color.

   Each question is one scored item, graphs:<graph>:<question>:
     value   read a number off the graph (typed, accepted within a tolerance);
             the reading is then drawn on the graph
     phase   name a phase or region; the region is then shaded on the graph
     shift   predict how the curve changes; the shifted curve is then drawn
   The first answer to each question on a page visit is recorded through
   AnpCore.toolResult (XP, mastery, misses to review) and fires
   anp-graph-answer.

   Two modes per graph (tools upgrade 2026-10, docs/tools-upgrade-notes/anp-rest.md):
     Explore  drag a cursor along x (or use the slider under the chart) and
              read every curve at that point, with the region it is in; tap a
              "What if" condition (from the graph's shift questions) and the
              curve moves to its shifted position, with the explanation and
              the change at the cursor. Not scored.
     Quiz     the questions above. A shift question whose answers are
              directions (left, right, up, down, no change) can also be
              answered by dragging a copy of the curve where it will go.
   Readings come from the graph's own points, through the same monotone
   curve the chart draws (AnpGraphMath below, tested in
   scripts/test/anp-graphs.test.mjs); nothing between two data curves is
   invented: a condition toggles between them, it does not blend them. */

/* Pure helpers, no DOM (exported for scripts/test/anp-graphs.test.mjs). */
(function(){
  /* y(x) along a series exactly as pathD draws it: monotone cubic
     (Fritsch–Carlson) for curve "smooth", straight segments otherwise. null
     when x is outside the series or the series is a loop (x not rising). */
  function curveFn(pts, smooth){
    var n = pts ? pts.length : 0, i;
    if(n < 2) return null;
    for(i = 1; i < n; i++) if(pts[i][0] <= pts[i - 1][0]) return null;
    var dx = [], m = [], t = [];
    for(i = 0; i < n - 1; i++){ dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
    var cubic = smooth && n >= 3;
    if(cubic){
      t[0] = m[0]; t[n - 1] = m[n - 2];
      for(i = 1; i < n - 1; i++) t[i] = (m[i - 1] * m[i] <= 0) ? 0 : (m[i - 1] + m[i]) / 2;
      for(i = 0; i < n - 1; i++){
        if(m[i] === 0){ t[i] = 0; t[i + 1] = 0; continue; }
        var a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
        if(s > 9){ var k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
      }
    }
    return function(x){
      if(x < pts[0][0] - 1e-9 || x > pts[n - 1][0] + 1e-9) return null;
      var j = 0;
      while(j < n - 2 && x > pts[j + 1][0]) j++;
      var u = Math.min(1, Math.max(0, (x - pts[j][0]) / dx[j])), y0 = pts[j][1], y1 = pts[j + 1][1];
      if(!cubic) return y0 + (y1 - y0) * u;
      // The chart's Bezier has its control points at thirds of the step, so
      // its x is linear in u and y is this cubic.
      var h = dx[j] / 3, c0 = y0 + t[j] * h, c1 = y1 - t[j + 1] * h, v = 1 - u;
      return v * v * v * y0 + 3 * v * v * u * c0 + 3 * v * u * u * c1 + u * u * u * y1;
    };
  }
  function seriesFn(s){ return curveFn(s.pts, s.curve === 'smooth'); }

  /* The base series an overlay series replaces: an explicit "from", else the
     panel's series whose id starts the overlay's id (vm -> vm-hk), else the
     panel's only series, else the closest one in shape. */
  function pairOf(g, os){
    var k = os.panel || 0, base = (g.panels[k] && g.panels[k].series) || [];
    if(!base.length) return null;
    var i;
    // An explicit "from" wins; "from": "none" (or an id not on the panel)
    // means the overlay replaces no curve (a new line, such as a moved
    // equilibrium potential), so it is read on its own row.
    if(os.from){ for(i = 0; i < base.length; i++) if(base[i].id === os.from) return base[i]; return null; }
    for(i = 0; i < base.length; i++) if(os.id && os.id.indexOf(base[i].id + '-') === 0) return base[i];
    if(base.length === 1) return base[0];
    var fo = seriesFn(os), best = null, bd = Infinity;
    base.forEach(function(b){
      var fb = seriesFn(b), d = 0, c = 0;
      if(fo && fb) os.pts.forEach(function(p){ var y = fb(p[0]); if(y != null){ d += Math.abs(y - p[1]); c++; } });
      var score = c ? d / c : Infinity;
      if(score < bd){ bd = score; best = b; }
    });
    return best;
  }

  /* The directions an answer option names for the curve: ['right'],
     ['up','left'], ['none'], or [] when it is not a plain direction (a curve
     that flattens, a point moving along a line). */
  function dirsOf(text){
    var t = String(text || '').replace(/<[^>]+>/g, '').toLowerCase().replace(/[:,.;].*$/, '').trim();
    if(/\balong\b/.test(t)) return [];
    if(/^(it\s+)?(does not (shift|change|move)|is unchanged|no change|nothing changes|exactly on)/.test(t)) return ['none'];
    var m = t.match(/^(?:it\s+)?(?:shifts?\s+|moves?\s+|slides?\s+)?(?:to the\s+)?(left|right|up|down)(?:ward)?(?:\s+and\s+(left|right|up|down))?(?:\s+evenly\b.*)?$/);
    if(!m) m = t.match(/^(?:it\s+)?(?:shifts?\s+|moves?\s+|slides?\s+)?(?:to the\s+)?(left|right|up|down)(?:ward)?(?:\s+and\s+(left|right|up|down))?\b/);
    if(!m) return [];
    return m[2] ? [m[1], m[2]] : [m[1]];
  }

  /* Can this shift question be answered by placing the curve? Returns
     { k, base, over, dirs } or null: it needs one overlay series with a base
     to move, a right answer that is a direction, and options whose
     directions never overlap. */
  function placeable(g, q){
    if(!q || q.type !== 'shift' || !q.overlay || !q.overlay.series || q.overlay.series.length !== 1) return null;
    var over = q.overlay.series[0], base = pairOf(g, over);
    if(!base || !seriesFn(base) || !seriesFn(over)) return null;
    var dirs = q.options.map(dirsOf), right = dirs[q.correct];
    if(!right.length || right[0] === 'none') return null;
    var seen = {}, ok = true;
    dirs.forEach(function(ds){ ds.forEach(function(d){ if(seen[d]) ok = false; seen[d] = 1; }); });
    if(!ok) return null;
    return { k: over.panel || 0, base: base, over: over, dirs: dirs };
  }

  /* The option a drag of (dx, dy) screen pixels picks: the dominant axis
     beyond min px, or 'none' inside it. -1 when no option says that. */
  function pickByDrag(dirs, dx, dy, min){
    var d = Math.max(Math.abs(dx), Math.abs(dy)) < (min || 14) ? 'none' :
      Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    for(var i = 0; i < dirs.length; i++) if(dirs[i].indexOf(d) > -1) return { i: i, dir: d };
    return { i: -1, dir: d };
  }

  window.AnpGraphMath = { curveFn: curveFn, seriesFn: seriesFn, pairOf: pairOf, dirsOf: dirsOf, placeable: placeable, pickByDrag: pickByDrag };
})();

(function(){
  var app = document.getElementById('app');
  if(!app) return;
  var GM = window.AnpGraphMath;
  var BASE = window.ANP_BASE || '../';
  var NS = 'http://www.w3.org/2000/svg';
  var W = 420, ML = 60, MR = 16, MT = 16, PANEL = 210, GAP = 18, shapeKey = '';   // W, ML and MT are set per chart (phoneShape)
  var DATA = null, booted = false, listFilter = null;
  var scored = {};
  /* Tool Studio (docs/tools-calm.md): with the page's studio flag a graph is
     drawn in #app and moved into the calm frame (studioGraph, studioList);
     lookups go through the document. */
  var S = window.AnpToolKit && window.AnpToolKit.studio ? window.AnpToolKit.studio() : null;
  function Q(){ return S ? document : app; }
  /* Tools v2 (docs/tools-v2-anp-graphs-brief.md): with the kit on the page (pages.json "kit2": true), Explore is the
     five drawn screens of tools/graphs-explore.js and everything below (all 76 graphs, each with "Read it", the old
     cursor and What if view, and "Questions") is Test yourself: every part is put in the studio for the quiz mode
     only and the old Explore / Quiz switch becomes the small Read it / Questions switch above the question. */
  var V2 = !!(S && window.LevlKit2 && window.AnpGraphExplore && window.AnpToolKit.kit2), KIT = null, EX = null;
  var QM = V2 ? { mode: 'quiz' } : undefined;
  if(S){
    S.root.classList.add('gr-ls');
    S.caption('Loading graphs…', V2 ? 'quiz' : undefined);
    if(!V2) S.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Quiz' }], value: 'explore',
      onChange: function(v){ var b = Q().querySelector('.gr-mode[data-m="' + v + '"]'); if(b) b.click(); } });
  }

  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function html(s){ return String(s == null ? '' : s); }
  function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cur(){ return window.AnpCurriculum || { chapters: [], topics: [] }; }
  function topicInfo(id){ var ts = cur().topics; for(var i = 0; i < ts.length; i++) if(ts[i].id === id) return ts[i]; return null; }
  function chapterInfo(id){ var cs = cur().chapters; for(var i = 0; i < cs.length; i++) if(cs[i].id === id) return cs[i]; return null; }
  function chapterOf(g){ var t = topicInfo(g.topic); return t ? t.chapter : ''; }
  function itemId(g, q){ return 'graphs:' + g.id + ':' + q.id; }
  function report(id){ return window.LevlReport ? window.LevlReport.button('anp', id) : ''; }
  function find(id){ for(var i = 0; i < DATA.graphs.length; i++) if(DATA.graphs[i].id === id) return DATA.graphs[i]; return null; }
  function status(id){ try{ var r = window.AnpCore && window.AnpCore.load().q[id]; if(!r || !r.n) return 'new'; return r.right ? 'right' : 'missed'; }catch(e){ return 'new'; } }
  function topicLink(id){ var t = topicInfo(id); if(!t) return esc(id); return t.built ? '<a href="' + esc(BASE + 'lessons/' + t.id + '.html') + '">' + esc(t.title) + '</a>' : esc(t.title); }
  function fmt(v){
    var a = Math.abs(v), s;
    if(a >= 1000) s = String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    else if(a >= 10 || a === 0) s = String(Math.round(v * 10) / 10);
    else if(a >= 1) s = String(Math.round(v * 100) / 100);
    else s = String(Math.round(v * 1000) / 1000);
    return s.replace('-', '−');
  }
  /* Tick labels on one axis share their decimals: 7.0, 7.2, 7.4, not 7, 7.2. */
  function tickFmt(ticks){
    var d = 0;
    (ticks || []).forEach(function(t){ var m = String(t).split('.')[1]; if(m && m.length > d) d = m.length; });
    return function(v){ return d && Math.abs(v) < 1000 ? v.toFixed(d).replace('-', '−') : fmt(v); };
  }
  function unitText(u){ return u ? (/^[%°]/.test(u) ? u : ' ' + u) : ''; }

  /* ---------------------------------------------------------------- routing */
  function params(){
    var out = {};
    (location.search || '').replace(/^\?/, '').split('&').forEach(function(kv){ if(!kv) return; var p = kv.split('='); out[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
    return out;
  }
  function route(){
    var h = (location.hash || '').replace(/^#/, '').split('/');
    var g = h[0] ? find(decodeURIComponent(h[0])) : null;
    if(V2) return routeV2(h, g);
    if(g){
      if(h[1] === 'explore') return showGraph(g, null, 'explore');
      var k = null;
      if(h[1]) g.questions.forEach(function(q, i){ if(q.id === h[1]) k = i; });
      showGraph(g, k);
    } else if(h[0] === 'all') showList();
    else { var d = defaultItem(); if(d) showGraph(d, null); else showList(); }
  }

  /* v2: which mode a link opens. #explore/<tab> and #<drawn graph>/explore: that Explore screen. #<graph>,
     #<graph>/<question>, #all and #<graph>/explore for a graph with no drawn screen: Test yourself, as the old links
     did. No hash: Explore, on the screen for ?topic= or ?chapter= when one matches; a ?topic= or ?chapter= with no
     drawn screen opens Test yourself on its graph, as before. Test yourself always holds a graph (or the list). */
  var qChosen = false;
  function routeV2(h, g){
    var p = params(), tab = null, quiz = false;
    if(h[0] === 'explore') tab = EX.tabFor({ tab: h[1] }) || EX.tab();
    else if(g && h[1] === 'explore' && EX.tabFor({ graph: g.id })) tab = EX.tabFor({ graph: g.id });
    else if(g || h[0] === 'all'){ quiz = true; qChosen = true; }
    else if(p.topic || p.chapter){ tab = EX.tabFor({ topic: p.topic, chapter: p.chapter, topicOf: topicInfo }); quiz = !tab; }
    if(tab) EX.tab(tab);
    if(h[0] === 'all') showList();
    // Test yourself opens on Questions, also for an old #<graph>/explore link (Read it is one tap away)
    else if(g){ var k = null; if(h[1]) g.questions.forEach(function(q, i){ if(q.id === h[1]) k = i; }); showGraph(g, k, h[1] === 'explore' && !quiz ? 'explore' : 'quiz'); }
    else { var d = (tab && find(EX.graphOf(tab))) || defaultItem(); if(d) showGraph(d, null, 'quiz'); else showList(); }
    KIT.go(quiz ? 'quiz' : 'explore');
  }

  /* -------------------------------------------------------------- list view */
  function showList(){
    var q = params();
    if(listFilter === null){
      listFilter = 'all';
      if(q.chapter) listFilter = q.chapter;
      else if(q.topic){ var t = topicInfo(q.topic); if(t) listFilter = t.chapter; }
    }
    var chapters = [];
    DATA.graphs.forEach(function(g){ var c = chapterOf(g); if(c && chapters.indexOf(c) < 0) chapters.push(c); });
    var order = cur().chapters.map(function(c){ return c.id; });
    chapters.sort(function(a, b){ return order.indexOf(a) - order.indexOf(b); });
    if(listFilter !== 'all' && chapters.indexOf(listFilter) < 0) listFilter = 'all';
    var done = 0, total = 0;
    DATA.graphs.forEach(function(g){ g.questions.forEach(function(qq){ total++; if(status(itemId(g, qq)) === 'right') done++; }); });
    var topicOrder = cur().topics.map(function(t){ return t.id; });
    var chips = '<div class="pw-chips" role="group" aria-label="Filter by chapter"><button type="button" class="pw-chip" data-f="all" aria-pressed="' + (listFilter === 'all') + '">All</button>' +
      chapters.map(function(c){ var ch = chapterInfo(c); return '<button type="button" class="pw-chip" data-f="' + esc(c) + '" aria-pressed="' + (listFilter === c) + '">' + esc(ch ? ch.title : c) + '</button>'; }).join('') + '</div>';
    // On a phone the chips are one select (audit 2026-10: up to 25 chips came before any content).
    chips += '<label class="pw-chsel">Chapter <select id="pw-chsel"><option value="all">All chapters</option>' +
      chapters.map(function(c){ var ch = chapterInfo(c); return '<option value="' + esc(c) + '"' + (listFilter === c ? ' selected' : '') + '>' + esc(ch ? ch.title : c) + '</option>'; }).join('') + '</select></label>';
    var groups = chapters.filter(function(c){ return listFilter === 'all' || listFilter === c; }).map(function(c){
      var ch = chapterInfo(c);
      var gs = DATA.graphs.filter(function(g){ return chapterOf(g) === c; });
      gs.sort(function(a, b){ return topicOrder.indexOf(a.topic) - topicOrder.indexOf(b.topic); });
      return '<section class="pw-group"><h2>' + esc(ch ? ch.title : c) + '</h2><ul class="pw-cards">' + gs.map(function(g){
        var t = topicInfo(g.topic);
        var right = g.questions.filter(function(qq){ return status(itemId(g, qq)) === 'right'; }).length;
        return '<li><a class="pw-card" href="#' + esc(g.id) + '"><span class="pw-card-title">' + esc(g.title) + '</span>' +
          '<span class="pw-card-meta">' + g.questions.length + ' questions' + (t ? ' · ' + esc(t.title) : '') + '</span>' +
          '<span class="pw-dots" aria-label="' + right + ' of ' + g.questions.length + ' answered right">' + g.questions.map(function(qq){
            var s = status(itemId(g, qq));
            return '<span class="pw-dot is-' + s + '" aria-hidden="true">' + (s === 'right' ? '✓' : s === 'missed' ? '✗' : '') + '</span>';
          }).join('') + '</span></a></li>';
      }).join('') + '</ul></section>';
    }).join('');
    if(S) S.reset();
    app.innerHTML = '<div class="pw gr">' +
      '<p class="pw-lead">Physiology graphs drawn from real-shaped data. For each one: <b>read a value</b> off it, <b>name a phase or region</b>, and <b>predict how the curve shifts</b>, then see the shifted curve drawn in.</p>' +
      '<p class="anp-small pw-progress">' + done + ' of ' + total + ' questions answered right</p>' + chips + groups + '</div>';
    Q().querySelectorAll('.pw-chip').forEach(function(b){
      b.addEventListener('click', function(){ listFilter = b.getAttribute('data-f'); showList(); var a = Q().querySelector('.pw-chip[data-f="' + listFilter + '"]'); if(a) a.focus(); });
    });
    var sel = Q().querySelector('#pw-chsel');
    if(sel) sel.addEventListener('change', function(){ listFilter = sel.value; showList(); var ns = Q().querySelector('#pw-chsel'); if(ns) ns.focus(); });    if(S) studioList();
  }

  /* Open on an item, not the list (docs/tools-upgrade.md, P1-A&P): the
     first graphs in list order, within ?chapter= / ?topic=, with something
     not yet answered right; #all is the full list. The picker above the item
     reaches every graphs. */
  // Every graph in course order (chapter, then topic): the picker's order.
  function sortedAll(){
    var order = cur().chapters.map(function(c){ return c.id; }), topicOrder = cur().topics.map(function(t){ return t.id; });
    return DATA.graphs.slice().sort(function(a, b){
      return order.indexOf(chapterOf(a)) - order.indexOf(chapterOf(b)) || topicOrder.indexOf(a.topic) - topicOrder.indexOf(b.topic);
    });
  }
  // "Next graph": the next one in that order, inside ?chapter= when set.
  function nextOf(g){ var list = ordered(); if(list.indexOf(g) < 0) list = sortedAll(); return list[(list.indexOf(g) + 1) % list.length]; }
  function ordered(){
    var q = params(), want = q.chapter || (q.topic && topicInfo(q.topic) ? topicInfo(q.topic).chapter : '');
    var all = sortedAll();
    var inCh = all.filter(function(x){ return chapterOf(x) === want; });
    return inCh.length ? inCh : all;
  }
  function defaultItem(){
    var list = ordered(), q = params();
    if(q.topic){ var t = list.filter(function(x){ return x.topic === q.topic; }); if(t.length) list = t.concat(list.filter(function(x){ return t.indexOf(x) < 0; })); }
    for(var i = 0; i < list.length; i++) if(list[i].questions.some(function(q){ return status(itemId(list[i], q)) !== 'right'; })) return list[i];
    return list[0] || null;
  }
  function addPicker(g){
    var host = Q().querySelector('.pw-pickhost'), K = window.AnpToolKit;
    if(!host || !K) return;
    var chapters = [];
    var all = sortedAll();
    all.forEach(function(x){ var c = chapterOf(x); if(chapters.indexOf(c) < 0) chapters.push(c); });
    K.picker(host, {
      label: 'Graph', noun: 'graphs', current: g.id, allHref: '#all', allLabel: 'All graphs by chapter',
      groups: chapters.map(function(c){ var ch = chapterInfo(c); return { title: ch ? ch.title : c, items: all.filter(function(x){ return chapterOf(x) === c; }).map(function(x){
        var t = topicInfo(x.topic);
        return { id: x.id, title: x.title, meta: t ? t.title : '', href: '#' + x.id, done: x.questions.every(function(q){ return status(itemId(x, q)) === 'right'; }) };
      }) }; })
    });
  }

  function firstOpen(g){ for(var i = 0; i < g.questions.length; i++) if(status(itemId(g, g.questions[i])) !== 'right') return i; return 0; }

  /* ----------------------------------------------------------------- drawing */
  function el(name, attrs, text){
    var e = document.createElementNS(NS, name);
    for(var a in attrs) if(attrs.hasOwnProperty(a) && attrs[a] != null) e.setAttribute(a, attrs[a]);
    if(text != null) e.textContent = text;
    return e;
  }
  /* Monotone cubic interpolation (Fritsch–Carlson): smooth, never overshoots
     the data, so a peak drawn is a peak measured. Falls back to straight
     segments when x is not increasing (a loop). */
  function pathD(pts, smooth){
    if(pts.length < 2) return '';
    var i, d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    var inc = true;
    for(i = 1; i < pts.length; i++) if(pts[i][0] <= pts[i - 1][0]) inc = false;
    if(!smooth || !inc || pts.length < 3){
      for(i = 1; i < pts.length; i++) d += ' L' + pts[i][0].toFixed(1) + ',' + pts[i][1].toFixed(1);
      return d;
    }
    var n = pts.length, dx = [], m = [], t = [];
    for(i = 0; i < n - 1; i++){ dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i]; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for(i = 1; i < n - 1; i++) t[i] = (m[i - 1] * m[i] <= 0) ? 0 : (m[i - 1] + m[i]) / 2;
    for(i = 0; i < n - 1; i++){
      if(m[i] === 0){ t[i] = 0; t[i + 1] = 0; continue; }
      var a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
      if(s > 9){ var k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
    }
    for(i = 0; i < n - 1; i++){
      var h = dx[i] / 3;
      d += ' C' + (pts[i][0] + h).toFixed(1) + ',' + (pts[i][1] + t[i] * h).toFixed(1) + ' ' +
        (pts[i + 1][0] - h).toFixed(1) + ',' + (pts[i + 1][1] - t[i + 1] * h).toFixed(1) + ' ' +
        pts[i + 1][0].toFixed(1) + ',' + pts[i + 1][1].toFixed(1);
    }
    return d;
  }

  /* Phone shape (docs/tools-phone-pass.md): on a phone the chart is drawn
     about the size of the stage it sits on (330 wide upright, 440 wide and
     short on its side, the panels sharing the height), so its labels render
     at their CSS size instead of shrinking with a 420 x 270-per-panel chart.
     null off a phone. The shape is fixed when the chart is drawn; turning the
     phone redraws it (see route()). */
  var PHONE_Q = '(max-width:640px), (max-width:999.98px) and (max-height:540px)';
  function phoneShape(g, cats){
    try{ if(!window.matchMedia(PHONE_Q).matches) return null; }catch(e){ return null; }
    var side = window.innerWidth > window.innerHeight, w = side ? 440 : 330;
    // Upright: the stage is 62% of the screen, less the graph's name (one or
    // two lines) and the reading under it (at most 112 px, graphs.css).
    var vw = Math.max(280, window.innerWidth - 8), lines = Math.ceil(String(g.title || '').length * 9.6 / vw) || 1;
    var ratio = side ? 0.41 : Math.max(0.6, Math.min(1, (Math.max(300, window.innerHeight * 0.62) - 20 - lines * 24 - 124) / vw));
    var total = Math.round(w * ratio) - 26 - (cats ? 78 : 44) - GAP * (g.panels.length - 1);
    var units = g.panels.reduce(function(a, p){ return a + (p.h || 1); }, 0);
    return { W: w, panel: total / units, key: w + 'x' + (side ? 's' : 'u') };
  }
  /* A tall stack of panels on a wide screen (tool review 2026-11): drawn
     420 wide with 210 px per panel, the Wiggers diagram fitted the stage
     height at about a third of its width, with text near 6 px. A graph with
     three or more panels (or as much height) is drawn wide and short instead,
     about the stage's own shape, so it fills the width at its CSS text size. */
  function wideShape(g, cats){
    var units = g.panels.reduce(function(a, p){ return a + (p.h || 1); }, 0);
    if(g.panels.length < 3 && units < 2.4) return null;
    if(window.innerWidth < 1000) return null;
    var w = 760, total = Math.round(w * 0.6) - MT - (cats ? 78 : 44) - GAP * (g.panels.length - 1);
    return { W: w, panel: Math.max(60, total / units) };
  }
  /* Build the chart. Returns { svg, layers, sx, sy(panel, y) }. */
  function chart(g){
    var X = g.x, cats = X.cats;
    var xmin = cats ? -0.5 : X.min, xmax = cats ? cats.length - 0.5 : X.max;
    var ps = phoneShape(g, cats), wd = ps ? null : wideShape(g, cats), panel = ps ? ps.panel : wd ? wd.panel : PANEL;
    W = ps ? ps.W : wd ? wd.W : 420; shapeKey = ps ? ps.key : '';
    // Phone: each y-axis title sits level above its panel (rotated, it ran
    // past a short panel), so the left margin only holds the tick numbers.
    ML = ps || wd ? 44 : 60; MT = ps || wd ? 26 : 16;
    var PW = W - ML - MR;
    var tops = [], hs = [], y = MT;
    // A phone panel keeps 16 px between its tick labels (and at least 36 px), even if the chart then runs taller than the stage.
    g.panels.forEach(function(p, k){ var h = Math.round(panel * (p.h || 1)); if(ps || wd) h = Math.max(h, 16 * Math.max(0, (p.y.ticks || []).length - 1) + 8, 36); tops.push(y); hs.push(h); y += h + GAP; });
    var plotBottom = y - GAP;
    var MB = cats ? 78 : 44;
    var H = plotBottom + MB;
    function sx(x){ return ML + (x - xmin) / (xmax - xmin) * PW; }
    // y.reverse draws the axis top-down (min at the top), as on a clinical audiogram.
    function sy(k, v){ var p = g.panels[k].y; return p.reverse ? tops[k] + (v - p.min) / (p.max - p.min) * hs[k] : tops[k] + hs[k] - (v - p.min) / (p.max - p.min) * hs[k]; }
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': g.alt, 'class': 'gr-svg' + (ps ? ' gr-ph' : '') + (wd ? ' gr-wide' : '') });
    var L = {};
    ['bg', 'regions', 'hl', 'axes', 'series', 'overlay', 'labels', 'marks', 'cursor'].forEach(function(n){ L[n] = el('g', { 'class': 'gr-' + n }); svg.appendChild(L[n]); });
    var clipId = 'grclip-' + g.id;
    var defs = el('defs');
    g.panels.forEach(function(p, k){
      var c = el('clipPath', { id: clipId + '-' + k });
      c.appendChild(el('rect', { x: ML - 2, y: tops[k] - 2, width: PW + 4, height: hs[k] + 4 }));
      defs.appendChild(c);
    });
    svg.insertBefore(defs, svg.firstChild);

    g.panels.forEach(function(p, k){
      var top = tops[k], h = hs[k], ya = p.y;
      // ECG paper or light gridlines at the ticks
      if(p.grid){
        var gx, gy, mx = p.grid.majorX, my = p.grid.majorY;
        for(gx = X.min; gx <= X.max + 1e-9; gx += p.grid.x){
          var major = Math.abs(gx / mx - Math.round(gx / mx)) < 1e-6;
          L.bg.appendChild(el('line', { x1: sx(gx), x2: sx(gx), y1: top, y2: top + h, 'class': major ? 'gr-grid-major' : 'gr-grid' }));
        }
        for(gy = ya.min; gy <= ya.max + 1e-9; gy += p.grid.y){
          var majorY = Math.abs(gy / my - Math.round(gy / my)) < 1e-6;
          L.bg.appendChild(el('line', { x1: ML, x2: ML + PW, y1: sy(k, gy), y2: sy(k, gy), 'class': majorY ? 'gr-grid-major' : 'gr-grid' }));
        }
      } else {
        (ya.ticks || []).forEach(function(t){ L.bg.appendChild(el('line', { x1: ML, x2: ML + PW, y1: sy(k, t), y2: sy(k, t), 'class': 'gr-grid' })); });
      }
      (p.bands || []).forEach(function(b){
        L.bg.appendChild(el('rect', { x: ML, width: PW, y: Math.min(sy(k, b.y1), sy(k, b.y0)), height: Math.abs(sy(k, b.y0) - sy(k, b.y1)), 'class': 'gr-band' }));
        L.labels.appendChild(el('text', { x: sx(b.at != null ? b.at : X.max), y: sy(k, b.y1) + 13, 'text-anchor': 'end', 'class': 'gr-note' }, b.label));
      });
      // axes
      L.axes.appendChild(el('line', { x1: ML, x2: ML, y1: top, y2: top + h, 'class': 'gr-axis' }));
      L.axes.appendChild(el('line', { x1: ML, x2: ML + PW, y1: top + h, y2: top + h, 'class': 'gr-axis' }));
      var yf = tickFmt(ya.ticks);
      (ya.ticks || []).forEach(function(t){
        L.axes.appendChild(el('line', { x1: ML - 4, x2: ML, y1: sy(k, t), y2: sy(k, t), 'class': 'gr-axis' }));
        L.axes.appendChild(el('text', { x: ML - 7, y: sy(k, t) + 4, 'text-anchor': 'end', 'class': 'gr-tick' }, yf(t)));
      });
      var yt = ya.label + (ya.unit ? ' (' + ya.unit + ')' : '');
      if(ps || wd) L.axes.appendChild(el('text', { x: 4, y: top - (k ? 6 : 10), 'class': 'gr-axis-title' }, yt));
      else L.axes.appendChild(el('text', { x: 14, y: top + h / 2, 'text-anchor': 'middle', transform: 'rotate(-90 14 ' + (top + h / 2) + ')', 'class': 'gr-axis-title' }, yt));
      (p.hlines || []).forEach(function(l){ hline(L.series, L.labels, k, l); });
      (p.bursts || []).forEach(function(b){
        var n = 14, d = '', mid = (ya.min + ya.max) / 2, amp = (ya.max - ya.min) * 0.36;
        for(var i = 0; i <= n; i++){
          var xx = b.x0 + (b.x1 - b.x0) * i / n, yy = mid + (i === 0 || i === n ? 0 : (i % 2 ? amp : -amp) * (1 - Math.abs(i - n / 2) / (n / 1.6)));
          d += (i ? ' L' : 'M') + sx(xx).toFixed(1) + ',' + sy(k, yy).toFixed(1);
        }
        L.series.appendChild(el('path', { d: d, 'class': 'accent line gr-line gr-burst' }));
        L.labels.appendChild(el('text', { x: sx(b.x1) + 5, y: sy(k, mid) + 4, 'class': 'gr-lbl gr-c-accent' }, b.label));
      });
      if(g.look === 'tubes') tubes(k, p);
      (p.series || []).forEach(function(s){ series(L.series, L.labels, k, s); });
      (p.marks || []).forEach(function(m){ mark(L.marks, k, m, 'gr-mark'); });
      (p.notes || []).forEach(function(t){ L.labels.appendChild(el('text', { x: sx(t.x), y: sy(k, t.y), 'text-anchor': t.anchor || 'start', 'class': 'gr-note' }, t.text)); });
    });

    // shared x axis on the bottom panel
    var last = g.panels.length - 1, base = tops[last] + hs[last];
    if(cats){
      cats.forEach(function(c, i){
        var x = sx(i);
        L.axes.appendChild(el('line', { x1: x, x2: x, y1: base, y2: base + 4, 'class': 'gr-axis' }));
        L.axes.appendChild(el('text', { x: x + 3, y: base + 12, 'text-anchor': 'end', transform: 'rotate(-40 ' + (x + 3) + ' ' + (base + 12) + ')', 'class': 'gr-tick' }, c));
      });
    } else {
      var xf = tickFmt(X.ticks);
      (X.ticks || []).forEach(function(t){
        var x = sx(t);
        L.axes.appendChild(el('line', { x1: x, x2: x, y1: base, y2: base + 4, 'class': 'gr-axis' }));
        L.axes.appendChild(el('text', { x: x, y: base + 17, 'text-anchor': 'middle', 'class': 'gr-tick' }, xf(t)));
      });
    }
    L.axes.appendChild(el('text', { x: ML + PW / 2, y: H - 8, 'text-anchor': 'middle', 'class': 'gr-axis-title' }, X.label + (X.unit ? ' (' + X.unit + ')' : '')));

    // regions shown always, and vertical event lines across every panel
    (g.regions || []).forEach(function(r){ if(r.show) region(L.regions, L.labels, r, 'gr-region-show'); });
    (g.vlines || []).forEach(function(v){
      var x = sx(v.x);
      L.bg.appendChild(el('line', { x1: x, x2: x, y1: MT, y2: plotBottom, 'class': 'gr-vline' }));
      L.labels.appendChild(el('text', { x: x - 4, y: MT + 4, 'text-anchor': 'end', transform: 'rotate(-90 ' + (x - 4) + ' ' + (MT + 4) + ')', 'class': 'gr-vlabel' }, v.label));
    });

    /* look "tubes" (tool review 2026-11): each closed outline is a spun
       capillary tube drawn as one, with the red-cell column inside it packed
       at the bottom, a thin pale buffy coat on top of it and straw-yellow
       plasma up to the blood line (the panel's first hline). The data's
       outline and column lines still carry every reading; they are drawn
       as the glass edge and the top of the red cells. */
    function tubes(k, p){
      var top = (p.hlines || [])[0], all = p.series || [];
      all.forEach(function(s, i){
        var q = s.pts, closed = q.length > 4 && q[0][0] === q[q.length - 1][0] && q[0][1] === q[q.length - 1][1];
        if(!closed) return;
        var xs = q.map(function(v){ return v[0]; }), ys = q.map(function(v){ return v[1]; });
        var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y1 = Math.max.apply(null, ys);
        var red = all.filter(function(r){ return r !== s && r.pts.every(function(v){ return v[0] >= x0 && v[0] <= x1; }); })[0];
        var rTop = red ? Math.max.apply(null, red.pts.map(function(v){ return v[1]; })) : 0, blood = top ? top.y : y1;
        var L0 = sx(x0), R0 = sx(x1), w = R0 - L0, bot = sy(k, 0), rad = Math.min(8, w / 2);
        var tid = 'grtube-' + g.id + '-' + k + '-' + i, cl = el('clipPath', { id: tid });
        cl.appendChild(el('path', { d: 'M' + L0 + ',' + sy(k, y1) + ' V' + (bot - rad) + ' Q' + L0 + ',' + bot + ' ' + (L0 + rad) + ',' + bot + ' H' + (R0 - rad) + ' Q' + R0 + ',' + bot + ' ' + R0 + ',' + (bot - rad) + ' V' + sy(k, y1) + ' Z' }));
        defs.appendChild(cl);
        var gT = el('g', { 'clip-path': 'url(#' + tid + ')', 'class': 'gr-tube' });
        gT.appendChild(el('rect', { x: L0, y: sy(k, y1), width: w, height: bot - sy(k, y1), 'class': 'gr-tube-air' }));
        gT.appendChild(el('rect', { x: L0, y: sy(k, blood), width: w, height: Math.max(0, sy(k, rTop) - sy(k, blood)), 'class': 'gr-tube-plasma' }));
        gT.appendChild(el('rect', { x: L0, y: sy(k, rTop), width: w, height: Math.max(0, bot - sy(k, rTop)), 'class': 'gr-tube-red' }));
        if(rTop > 0) gT.appendChild(el('rect', { x: L0, y: sy(k, rTop) - 1.6, width: w, height: 2.4, 'class': 'gr-tube-buffy' }));
        gT.appendChild(el('rect', { x: L0 + w * 0.16, y: sy(k, y1) + 3, width: Math.max(2, w * 0.1), height: bot - sy(k, y1) - 8, rx: 2, 'class': 'gr-tube-shine' }));
        L.bg.appendChild(gT);
        s.glass = true; if(red) red.cells = true;
      });
    }
    function series(into, labels, k, s){
      var pts = s.pts.map(function(p){ return [sx(p[0]), sy(k, p[1])]; });
      var path = el('path', { d: pathD(pts, s.curve === 'smooth'), 'class': s.cls + ' line gr-line' + (s.dash ? ' gr-dash' : '') + (s.glass ? ' gr-glass' : '') + (s.cells ? ' gr-cells' : ''), 'clip-path': 'url(#' + clipId + '-' + k + ')', 'data-sid': k + ':' + s.id });
      into.appendChild(path);
      var lbl = null;
      if(s.label && s.labelAt) labels.appendChild(lbl = el('text', { x: sx(s.labelAt[0]), y: sy(k, s.labelAt[1]), 'text-anchor': s.anchor || 'start', 'class': 'gr-lbl gr-c-' + s.cls, 'data-sid': k + ':' + s.id }, s.label));
      return { path: path, label: lbl };
    }
    function hline(into, labels, k, l){
      var x0 = l.x0 != null ? l.x0 : (cats ? -0.5 : X.min), x1 = l.x1 != null ? l.x1 : (cats ? cats.length - 0.5 : X.max);
      var c = l.cls || 'shape';
      into.appendChild(el('line', { x1: sx(x0), x2: sx(x1), y1: sy(k, l.y), y2: sy(k, l.y), 'class': c + ' line gr-hline' + (l.dash ? ' gr-dash' : '') + (l.faint ? ' gr-faint' : '') }));
      labels.appendChild(el('text', { x: sx(l.at != null ? l.at : x0), y: sy(k, l.y) + (l.below ? 14 : -5), 'text-anchor': l.anchor || 'start', 'class': (l.faint ? 'gr-note' : 'gr-lbl gr-c-' + c) }, l.label));
    }
    function mark(into, k, m, cls){
      into.appendChild(el('circle', { cx: sx(m.x), cy: sy(k, m.y), r: 5, 'class': cls }));
      if(m.label) into.appendChild(el('text', { x: sx(m.x) + 8, y: sy(k, m.y) - 7, 'class': 'gr-lbl gr-c-accent gr-mlabel', 'data-px': sx(m.x), 'data-py': sy(k, m.y) }, m.label));
    }
    function region(into, labels, r, cls){
      var x0 = sx(r.x0), x1 = sx(r.x1);
      into.appendChild(el('rect', { x: x0, y: MT, width: Math.max(2, x1 - x0), height: plotBottom - MT, 'class': cls }));
      if(r.label) labels.appendChild(el('text', { x: (x0 + x1) / 2, y: plotBottom - 6, 'text-anchor': 'middle', 'class': 'gr-rlabel', 'data-x0': x0, 'data-x1': x1 }, r.label));
    }
    return {
      svg: svg, L: L, sx: sx, sy: sy, tops: tops, hs: hs, plotBottom: plotBottom, H: H, xmin: xmin, xmax: xmax,
      ix: function(px){ return xmin + (px - ML) / PW * (xmax - xmin); },
      iy: function(k, py){ var p = g.panels[k].y, f = (py - tops[k]) / hs[k]; return p.reverse ? p.min + f * (p.max - p.min) : p.max - f * (p.max - p.min); },
      series: series, hline: hline, mark: mark, region: region,
      pathD: pathD, clipId: clipId,
      clear: function(){ ['hl', 'overlay', 'marks'].forEach(function(n){ while(L[n].firstChild) L[n].removeChild(L[n].firstChild); }); (g.panels).forEach(function(p, k){ (p.marks || []).forEach(function(m){ mark(L.marks, k, m, 'gr-mark'); }); }); }
    };
  }

  /* ------------------------------------------------------------- graph view
     One chart, two modes beside it (stacked on a phone): Explore and Quiz.
     #<graph> opens Explore on a graph not yet tried and the quiz otherwise;
     #<graph>/explore and #<graph>/<question> open one or the other. */
  function reduced(){ try{ return window.LevlMotion ? window.LevlMotion.reduced() : window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
  /* Every y where a series crosses x: one for a curve, two or more for a loop
     (a loop is drawn with straight segments, so its crossings are exact). */
  function readAt(s, x){
    var f = GM.seriesFn(s);
    if(f){ var y = f(x); return y == null ? [] : [y]; }
    var out = [];
    for(var i = 1; i < s.pts.length; i++){
      var a = s.pts[i - 1], b = s.pts[i];
      if((x - a[0]) * (x - b[0]) > 0 || a[0] === b[0]) continue;
      var y2 = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
      if(!out.some(function(v){ return Math.abs(v - y2) < 1e-6; })) out.push(y2);
    }
    return out.sort(function(p, q){ return q - p; });
  }
  function conditions(g){
    return g.questions.filter(function(q){ return q.type === 'shift' && q.overlay && ((q.overlay.series || []).length || (q.overlay.marks || []).length || (q.overlay.hlines || []).length); });
  }
  function condLabel(q){
    var o = q.overlay, names = [];
    if(o.name) return o.name;   // a plain name when the marks' own labels are only numbers
    (o.series || []).forEach(function(s){ if(s.label && names.indexOf(s.label) < 0) names.push(s.label); });
    if(!names.length) (o.hlines || []).forEach(function(l){ if(l.label && names.indexOf(l.label) < 0) names.push(l.label); });
    if(!names.length) (o.marks || []).forEach(function(m){ if(m.label) names.push(m.label); });
    var s = names.join(' · ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  var curG = null, toQuestions = null;
  function showGraph(g, qk, wantMode){
    curG = g;
    var next = nextOf(g);
    var hasRegions = (g.regions || []).some(function(r){ return !r.show && r.x1 - r.x0 > 0; });
    var tried = g.questions.some(function(q){ return status(itemId(g, q)) !== 'new'; });
    var mode = wantMode || (V2 || qk != null || tried ? 'quiz' : 'explore');
    var nRight = g.questions.filter(function(q){ return status(itemId(g, q)) === 'right'; }).length;
    if(S) S.reset();
    app.innerHTML = '<div class="pw gr gr-view">' +
      '<div class="pw-pickhost"></div>' +
      '<h2 class="pw-title" tabindex="-1">' + esc(g.title) + '</h2>' +
      '<p class="anp-small pw-meta">Topic: ' + topicLink(g.topic) + ' · ' + g.questions.length + ' questions</p>' +
      (K() ? K().about('<p>' + html(g.intro) + '</p>', 'About this graph') : '<p class="pw-intro">' + html(g.intro) + '</p>') +
      '<div class="gr-modes kt-seg" role="tablist" aria-label="Mode">' +
        /* v2 (new user audit 2026-12): Questions first, as Test yourself opens on it; no "0/7" on the tab, which read
           as answered when it counts right ones (the pill beside the graph says "0 of 7 right"). */
        (V2 ? '<button type="button" role="tab" class="gr-mode" id="gr-tab-quiz" aria-controls="gr-panel" data-m="quiz">Questions</button>' +
          '<button type="button" role="tab" class="gr-mode" id="gr-tab-explore" aria-controls="gr-panel" data-m="explore">Read it</button>'
        : '<button type="button" role="tab" class="gr-mode" id="gr-tab-explore" aria-controls="gr-panel" data-m="explore">Explore</button>' +
          '<button type="button" role="tab" class="gr-mode" id="gr-tab-quiz" aria-controls="gr-panel" data-m="quiz">Quiz <span class="gr-mode-n">' + nRight + '/' + g.questions.length + '</span></button>') +
      '</div>' +
      '<p class="kt-first gr-first"></p>' +
      '<div class="gr-layout"><div class="gr-figcol"><figure class="anp-fig gr-fig"></figure>' +
      '<div class="gr-scrub"><label class="gr-scrub-l" for="gr-x">' + esc(g.x.label) + '</label><input type="range" id="gr-x" class="gr-range"></div>' +
      (hasRegions ? (K() ? K().more('<p class="gr-tools"><button type="button" class="btn-outline gr-toggle" aria-pressed="false">Show phases and regions</button></p>') : '<p class="gr-tools"><button type="button" class="btn-outline gr-toggle" aria-pressed="false">Show phases and regions</button></p>') : '') +
      '</div><div class="gr-qcol" id="gr-panel" role="tabpanel"></div></div>' +
      '<p class="pw-next"><a class="btn-outline" href="#' + esc(next.id) + '">Next graph: ' + esc(next.title) + ' →</a></p></div>';
    addPicker(g);
    var c = chart(g);
    var fig = Q().querySelector('.gr-fig');
    fig.appendChild(c.svg);
    if(S) studioGraph(g);
    var showAll = false;
    var toggle = Q().querySelector('.gr-toggle');
    var allLayer = el('g', { 'class': 'gr-all' });
    c.svg.insertBefore(allLayer, c.L.hl);
    if(toggle) toggle.addEventListener('click', function(){
      showAll = !showAll;
      toggle.setAttribute('aria-pressed', String(showAll));
      toggle.textContent = showAll ? 'Hide phases and regions' : 'Show phases and regions';
      while(allLayer.firstChild) allLayer.removeChild(allLayer.firstChild);
      if(showAll) g.regions.forEach(function(r, i){ if(!r.show) c.region(allLayer, allLayer, r, 'gr-region-all' + (i % 2 ? ' alt' : '')); });
    });
    var panelEl = Q().querySelector('#gr-panel');
    var cats = g.x.cats, unitY = function(k){ return g.panels[k].y.unit || ''; };
    function xText(x){ return cats ? cats[Math.round(x)] : fmt(x) + unitText(g.x.unit); }

    /* ---- the cursor: drag on the chart, or the slider under it */
    var range = Q().querySelector('#gr-x'), cursorX = null, cursorOn = false, onCursor = null;
    var span = c.xmax - c.xmin, stepX = cats ? 1 : niceStep(span / 200);
    range.min = cats ? 0 : g.x.min; range.max = cats ? cats.length - 1 : g.x.max; range.step = stepX;
    function niceStep(v){ var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), m = v / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
    function snap(x){ var lo = +range.min, hi = +range.max; x = Math.min(hi, Math.max(lo, x)); return cats ? Math.round(x) : Math.round((x - lo) / stepX) * stepX + lo; }
    function drawCursor(){
      var L = c.L.cursor;
      while(L.firstChild) L.removeChild(L.firstChild);
      if(!cursorOn || cursorX == null){ c.svg.querySelectorAll('text.gr-lbl.gr-under[data-sid]').forEach(function(t){ t.classList.remove('gr-under'); }); return; }
      var px = c.sx(cursorX);
      /* Cursor (visual polish 2026-10): a hairline with a drag handle on top,
         a guide from each reading to the y axis, and a value pill per reading;
         with a condition on, an arrow from the old reading to the new one. */
      L.appendChild(el('line', { x1: px, x2: px, y1: MT - 4, y2: c.plotBottom, 'class': 'gr-cur-line' }));
      var pills = [], pts = [];
      g.panels.forEach(function(p, k){
        var shiftedOf = {};
        if(active) (active.overlay.series || []).forEach(function(os){ var b = GM.pairOf(g, os); if((os.panel || 0) === k && b) shiftedOf[b.id] = os; });
        visibleSeries(k).forEach(function(s){
          if(s.glass) return;
          readAt(s, cursorX).forEach(function(y){
            if(y < Math.min(p.y.min, p.y.max) - 1e-9 || y > Math.max(p.y.min, p.y.max) + 1e-9) return;
            var cy = c.sy(k, y);
            L.appendChild(el('line', { x1: ML, x2: px, y1: cy, y2: cy, 'class': 'gr-cur-guide' }));
            pts.push({ cy: cy, s: s, y: y, k: k });
            var so = shiftedOf[s.id];
            if(so){ var ny = readAt(so, cursorX); if(ny.length === 1 && Math.abs(c.sy(k, ny[0]) - cy) > 10) L.appendChild(el('path', { d: 'M' + (px + 7) + ' ' + cy + ' C' + (px + 18) + ' ' + cy + ' ' + (px + 18) + ' ' + c.sy(k, ny[0]) + ' ' + (px + 8) + ' ' + c.sy(k, ny[0]), 'class': 'gr-cur-shift', 'marker-end': 'url(#anp-head-causes)' })); }
          });
        });
      });
      pts.forEach(function(q){
        L.appendChild(el('circle', { cx: px, cy: q.cy, r: 9, 'class': 'gr-cur-halo gr-dot-' + q.s.cls }));
        L.appendChild(el('circle', { cx: px, cy: q.cy, r: 4.5, 'class': 'gr-cur-dot gr-dot-' + q.s.cls }));
      });
      // value pills, on the side with more room, nudged apart so they never overlap
      var right = px < ML + (W - ML - MR) * 0.62, boxes = [];
      pts.sort(function(a, b){ return a.cy - b.cy; });
      var lastY = -1e9;
      /* A phone's short panels: when the pills would have to stack away from their points (onto the axis
         titles and the next panel), the dots stay and the values are read in the list under the chart. */
      var crowd = false;
      if(shapeKey){ var ly = -1e9; pts.forEach(function(q){ var yy = Math.max(q.cy, ly + 20); if(yy - q.cy > 6) crowd = true; ly = yy; }); }
      /* Pass 2 (2026-11-10): at most two numbers on the picture. With three or more readings (the Wiggers
         diagram, the cycle hormones) the dots stay and the values are read in the list under the chart. */
      if(pts.length > 2) crowd = true;
      if(crowd) pts = [];
      pts.forEach(function(q){
        var txt = fmt(q.y) + unitText(unitY(q.k)), w = txt.length * (shapeKey ? 7.3 : 6.6) + 12, y = Math.max(q.cy, lastY + 20); lastY = y;
        var x = right ? px + 12 : px - 12 - w;
        L.appendChild(el('rect', { x: x, y: y - 9, width: w, height: 18, rx: 9, 'class': 'gr-cur-pill gr-pill-' + q.s.cls }));
        L.appendChild(el('text', { x: x + w / 2, y: y + 4, 'text-anchor': 'middle', 'class': 'gr-cur-pillt' }, txt));
        boxes.push({ x: x, y: y - 9, width: w, height: 18 });
      });
      /* A region's name ("normal blood pH") under a value pill steps up a
         line so both stay readable. (This used to measure an
         x readout tag that no longer exists, so it never ran.) */
      try{
        // a valve or event label under a pill steps back (it is still on the line, faint)
        c.svg.querySelectorAll('.gr-vlabel').forEach(function(t){
          var b = t.getBBox(), m = t.getCTM && t.getCTM(), r = b;
          if(t.getAttribute('transform')){ var cx = +t.getAttribute('x'), cy = +t.getAttribute('y'); r = { x: cx - b.height, y: cy, width: b.height + 2, height: b.width }; }
          var hit = boxes.some(function(tb){ return r.x < tb.x + tb.width && tb.x < r.x + r.width && r.y < tb.y + tb.height && tb.y < r.y + r.height; });
          t.classList.toggle('gr-under', hit);
        });
        /* Accuracy check 2 (2026-11-11): a curve's name under a value pill steps back (faint), like a valve
           label; the pill wears the curve's colour, so which curve it reads stays clear. */
        c.svg.querySelectorAll('text.gr-lbl[data-sid]').forEach(function(t){
          var b = t.getBBox();
          t.classList.toggle('gr-under', boxes.some(function(tb){ return b.x < tb.x + tb.width && tb.x < b.x + b.width && b.y < tb.y + tb.height && tb.y < b.y + b.height; }));
        });
        c.svg.querySelectorAll('.gr-rlabel').forEach(function(t){
          t.removeAttribute('transform');
          var b = t.getBBox(), rx0 = +t.getAttribute('data-x0'), rx1 = +t.getAttribute('data-x1');
          var hitAt = function(dx, dy){ return boxes.some(function(tb){ return b.x + dx < tb.x + tb.width + 2 && tb.x < b.x + dx + b.width + 2 && b.y + dy < tb.y + tb.height && tb.y < b.y + dy + b.height; }); };
          /* Pass 3: a region's name the cursor line runs through slides to the side with more room.
             Accuracy check 2 (2026-11-11): only while the name stays over its own region (a narrow band like
             "normal blood pH" keeps its name where it is), and the pill check runs after the slide: a name
             under a value pill steps up a line, or two. */
          var dx = 0;
          if(b.x - 3 < px && px < b.x + b.width + 3){
            var toR = px + 6 - b.x, toL = px - 6 - (b.x + b.width);
            var fits = function(d){ return b.x + d >= rx0 - 2 && b.x + b.width + d <= rx1 + 2 && b.x + d >= ML && b.x + b.width + d <= W - MR; };
            var first = (px + 6 + b.width <= W - MR) && (px - 6 - b.width < ML || (W - MR - px) >= (px - ML)) ? toR : toL, second = first === toR ? toL : toR;
            dx = fits(first) ? first : fits(second) ? second : 0;
          }
          var dy = 0;
          while(dy > -48 && hitAt(dx, dy)) dy -= 16;
          if(dx || dy) t.setAttribute('transform', 'translate(' + dx.toFixed(1) + ' ' + dy + ')');
        });
        /* Pass 3: a marked point's label ("7.4: 40") under the cursor's value pill or dot moves to the left of
           its point, then below it; if both are covered it steps back (faint), like a valve label. */
        var dots = pts.map(function(q){ return { x: px - 10, y: q.cy - 10, width: 20, height: 20 }; });
        var obst = boxes.concat(dots);
        var hits = function(r){ return obst.some(function(tb){ return r.x < tb.x + tb.width + 2 && tb.x < r.x + r.width + 2 && r.y < tb.y + tb.height + 1 && tb.y < r.y + r.height + 1; }); };
        c.svg.querySelectorAll('.gr-mlabel').forEach(function(t){
          var mx = +t.getAttribute('data-px'), my = +t.getAttribute('data-py');
          t.setAttribute('x', mx + 8); t.setAttribute('y', my - 7); t.removeAttribute('text-anchor'); t.classList.remove('gr-under'); t.classList.remove('gr-gone');
          // the cursor on the marked point itself: its pill reads the same place, so the mark's label waits
          if(Math.abs(mx - px) < 4 && pts.some(function(q){ return Math.abs(q.cy - my) < 6; })){ t.classList.add('gr-gone'); return; }
          if(!hits(t.getBBox())) return;
          t.setAttribute('x', mx - 14); t.setAttribute('text-anchor', 'end');
          if(!hits(t.getBBox())) return;
          t.setAttribute('x', mx); t.setAttribute('y', my + 24); t.setAttribute('text-anchor', 'middle');
          if(!hits(t.getBBox())) return;
          t.setAttribute('x', mx + 8); t.setAttribute('y', my - 7); t.removeAttribute('text-anchor'); t.classList.add('gr-under');
        });
      }catch(e){}
    }
    function setCursor(x, from){
      cursorX = snap(x); cursorOn = true;
      if(from !== 'range') range.value = cursorX;
      range.setAttribute('aria-valuetext', xText(cursorX));
      drawCursor();
      if(onCursor) onCursor(cursorX);
    }
    range.addEventListener('input', function(){ setCursor(+range.value, 'range'); });
    var dragging = false;
    function evX(e){ var r = c.svg.getBoundingClientRect(); return c.ix((e.clientX - r.left) * (W / r.width)); }
    c.svg.addEventListener('pointerdown', function(e){
      if(mode !== 'explore' || e.target.closest('.gr-ghost-hit')) return;
      dragging = true; try{ c.svg.setPointerCapture(e.pointerId); }catch(er){}
      setCursor(evX(e));
    });
    c.svg.addEventListener('pointermove', function(e){ if(dragging) setCursor(evX(e)); });
    ['pointerup', 'pointercancel'].forEach(function(n){ c.svg.addEventListener(n, function(){ dragging = false; }); });

    /* ---- which series are drawn now (a condition swaps its base series) */
    var active = null;   // the shift question shown as a condition in Explore
    function visibleSeries(k){
      var list = (g.panels[k].series || []).slice();
      if(active){
        (active.overlay.series || []).forEach(function(os){ if((os.panel || 0) === k) list.push(os); });
      }
      return list;
    }

    /* ---- tabs */
    var tabs = Q().querySelectorAll('.gr-mode');
    toQuestions = function(){ if(mode !== 'quiz'){ history.replaceState(null, '', location.pathname + location.search + '#' + g.id); setMode('quiz'); } };
    function setMode(m, focus){
      mode = m;
      if(S && !V2) S.mode(m);
      tabs.forEach(function(b){ var on = b.getAttribute('data-m') === m; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if(on && focus) b.focus(); });
      panelEl.setAttribute('aria-labelledby', 'gr-tab-' + m);
      Q().querySelector('.gr-first').textContent = m === 'explore'
        ? 'Drag along the graph to read every curve' + (conditions(g).length ? ', then tap a What if to shift it.' : '.')
        : S ? 'Answer the question below. The graph shows the answer once you have.' : 'Answer the question beside the graph.';
      fig.classList.toggle('is-explore', m === 'explore');
      // v2: the reading cursor belongs to "Read it" only (in Questions it would read the answers off the graph)
      if(V2){ var scr = Q().querySelector('.gr-scrub'); if(scr) scr.hidden = m !== 'explore'; if(S.root.querySelector('.gr-read')) S.root.querySelectorAll('.gr-read').forEach(function(x){ x.hidden = m !== 'explore'; }); }
      c.clear(); clearCond(true);
      if(m === 'explore') explore(); else { cursorOn = false; drawCursor(); quiz(); }
    }
    tabs.forEach(function(b, i){
      // v2: Read it is part of Test yourself, so its link is the graph's (a reload opens Test yourself, on Questions)
      b.addEventListener('click', function(){ if(b.getAttribute('data-m') !== mode){ history.replaceState(null, '', '#' + g.id + (!V2 && b.getAttribute('data-m') === 'explore' ? '/explore' : '')); setMode(b.getAttribute('data-m')); } });
      b.addEventListener('keydown', function(e){
        if(e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault(); var o = tabs[1 - i]; o.click(); o.focus();
      });
    });

    /* ---- Explore */
    var condLayer = null, animId = 0;
    function clearCond(silent){
      active = null; animId++;
      if(condLayer && condLayer.parentNode) condLayer.parentNode.removeChild(condLayer);
      condLayer = null;
      c.svg.querySelectorAll('.gr-before').forEach(function(x){ x.classList.remove('gr-before'); });
      if(!silent) drawCursor();
    }
    function showCond(q){
      clearCond(true);
      active = q;
      condLayer = el('g', { 'class': 'gr-cond' });
      c.svg.insertBefore(condLayer, c.L.labels);
      var o = q.overlay, my = ++animId;
      (o.hlines || []).forEach(function(l){ c.hline(condLayer, condLayer, l.panel || 0, l); });
      (o.marks || []).forEach(function(m){ c.mark(condLayer, m.panel || 0, m, 'gr-qmark'); });
      (o.series || []).forEach(function(os){
        var k = os.panel || 0, base = GM.pairOf(g, os);
        if(base) c.svg.querySelectorAll('[data-sid="' + k + ':' + base.id + '"]').forEach(function(x){ x.classList.add('gr-before'); });
        morph(condLayer, k, base, os, my);
      });
      drawCursor();
    }
    /* The base curve slides into the shifted one: both are sampled on the x
       range they share and blended over 0.7 s, then the real shifted curve
       is drawn from its own points. Reduced motion: the end state at once. */
    function morph(into, k, base, os, my){
      var fb = base && GM.seriesFn(base), fo = GM.seriesFn(os);
      function finish(tmp){ if(my !== animId) return; if(tmp && tmp.parentNode) tmp.parentNode.removeChild(tmp); shade(); var d = c.series(into, into, k, os); if(d.path) d.path.classList.add('gr-shifted'); }
      // the gap the shift opens between the two curves, lightly shaded
      function shade(){
        if(!fb || !fo) return;
        var a = Math.max(base.pts[0][0], os.pts[0][0]), b = Math.min(base.pts[base.pts.length - 1][0], os.pts[os.pts.length - 1][0]);
        if(!(b > a)) return;
        var top = [], bot = [];
        for(var i = 0; i <= 80; i++){ var x = a + (b - a) * i / 80; top.push([c.sx(x), c.sy(k, fb(x))]); bot.push([c.sx(x), c.sy(k, fo(x))]); }
        var d = 'M' + top.map(function(q){ return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + ' L' + bot.reverse().map(function(q){ return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L') + 'Z';
        into.insertBefore(el('path', { d: d, 'class': 'gr-shift-area gr-sa-' + os.cls, 'clip-path': 'url(#' + c.clipId + '-' + k + ')' }), into.firstChild);
      }
      if(!fb || !fo || reduced()) return finish(null);
      var x0 = Math.max(base.pts[0][0], os.pts[0][0]), x1 = Math.min(base.pts[base.pts.length - 1][0], os.pts[os.pts.length - 1][0]);
      if(!(x1 > x0)) return finish(null);
      var N = 60, xs = [];
      for(var i = 0; i <= N; i++) xs.push(x0 + (x1 - x0) * i / N);
      var tmp = el('path', { 'class': os.cls + ' line gr-line gr-dash gr-moving', 'clip-path': 'url(#' + c.clipId + '-' + k + ')' });
      into.appendChild(tmp);
      var t0 = null;
      function frame(ts){
        if(my !== animId){ if(tmp.parentNode) tmp.parentNode.removeChild(tmp); return; }
        if(t0 == null) t0 = ts;
        var u = Math.min(1, (ts - t0) / 700), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        tmp.setAttribute('d', c.pathD(xs.map(function(x){ return [c.sx(x), c.sy(k, fb(x) + (fo(x) - fb(x)) * e)]; }), false));
        if(u < 1) requestAnimationFrame(frame); else finish(tmp);
      }
      requestAnimationFrame(frame);
    }
    function explore(){
      var conds = conditions(g);
      panelEl.innerHTML = '<div class="gr-ex">' +
        '<div class="gr-read" aria-live="polite"></div>' +
        (conds.length ? '<h3 class="gr-ex-h">What if…</h3><div class="gr-conds" role="group" aria-label="Conditions that shift the curve">' + conds.map(function(q, i){
          return '<button type="button" class="gr-cond-b" aria-pressed="false" data-i="' + i + '">' + esc(condLabel(q)) + '</button>';
        }).join('') + '</div><div class="gr-cond-why" aria-live="polite"></div>' : '<p class="anp-small gr-ex-none">This graph has no shift conditions; read it along x, then try the quiz.</p>') +
        '<p class="gr-ex-go"><button type="button" class="btn-press sm gr-to-quiz">Quiz me on this graph →</button></p>' +
        '</div>';
      var readEl = panelEl.querySelector('.gr-read'), whyEl = panelEl.querySelector('.gr-cond-why'), timer = 0;
      // On a phone the reading scrolls past 112 px (graphs.css), so it takes focus to scroll by keyboard.
      if(shapeKey){ readEl.setAttribute('tabindex', '0'); readEl.setAttribute('role', 'region'); readEl.setAttribute('aria-label', 'Reading at the cursor'); }
      if(S){
        // The live reading sits under the chart; a condition's reason goes to Why.
        S.root.querySelectorAll('.ls-stage .gr-read, .ls-sheet .gr-cond-why').forEach(function(x){ x.parentNode.removeChild(x); });
        S.put('stage', readEl, { mode: V2 ? 'quiz' : 'explore' });
        if(whyEl) S.put('why', whyEl, { mode: V2 ? 'quiz' : 'explore', first: true });
      }
      function readout(x){
        var rows = [];
        g.panels.forEach(function(p, k){
          var u = unitY(k);
          visibleSeries(k).forEach(function(s){
            if(active && (active.overlay.series || []).indexOf(s) > -1) return;
            if(s.glass) return;   // a tube's outline is not a reading
            var ys = readAt(s, x), shifted = null;
            if(active) (active.overlay.series || []).forEach(function(os){ if((os.panel || 0) === k && GM.pairOf(g, os) === s) shifted = os; });
            /* A curve that does not reach the cursor gets no row (tool review 2026-11: eight rows, most
               "not on the graph here"), unless a What if moved it; one row says so if nothing is here. */
            if(!ys.length && !shifted) return;
            var v = ys.length ? ys.map(function(y){ return fmt(y); }).join(' and ') + unitText(u) : '<span class="gr-na">not on the graph here</span>';
            var name = s.label || ((p.series || []).filter(function(o){ return o.label && o.cls === s.cls; })[0] || {}).label || p.y.label;
            var row = '<li><span class="gr-sw gr-sw-' + esc(s.cls) + '" aria-hidden="true"></span><span class="gr-rl">' + esc(name) + '</span><b class="gr-rv">' + v + '</b>';
            if(shifted){
              var ns = readAt(shifted, x);
              var nv = ns.length ? ns.map(function(y){ return fmt(y); }).join(' and ') + unitText(u) : '—';
              var dl = ys.length === 1 && ns.length === 1 ? ns[0] - ys[0] : null;
              row += '<span class="gr-rnew"><span class="gr-sw gr-sw-dash gr-sw-' + esc(shifted.cls) + '" aria-hidden="true"></span>' + esc(shifted.label) + ': <b>' + nv + '</b>' +
                (dl != null && Math.abs(dl) > 1e-9 ? ' <span class="gr-delta ' + (dl > 0 ? 'up' : 'down') + '">' + (dl > 0 ? '+' : '') + fmt(dl) + '</span>' : '') + '</span>';
            }
            rows.push(row + '</li>');
          });
          if(active) (active.overlay.series || []).forEach(function(os){
            if((os.panel || 0) !== k || GM.pairOf(g, os)) return;
            var ns = readAt(os, x);
            rows.push('<li><span class="gr-sw gr-sw-dash gr-sw-' + esc(os.cls) + '" aria-hidden="true"></span><span class="gr-rl">' + esc(os.label) + '</span><b class="gr-rv">' + (ns.length ? ns.map(function(y){ return fmt(y); }).join(' and ') + unitText(u) : '—') + '</b></li>');
          });
        });
        if(!rows.length) rows.push('<li class="gr-none"><span class="gr-na">No curve here: move along to read one.</span></li>');
        var where = (g.regions || []).filter(function(r){ return r.label && x >= r.x0 - 1e-9 && x <= r.x1 + 1e-9; }).map(function(r){ return r.label; });
        readEl.innerHTML = '<p class="gr-at"><span class="anp-small">At ' + esc(g.x.label) + '</span> <b>' + esc(xText(x)) + '</b>' +
          (where.length ? ' <span class="gr-where">' + esc(where.join(' · ')) + '</span>' : '') + '</p><ul class="gr-rows">' + rows.join('') + '</ul>';
        clearTimeout(timer);
      }
      onCursor = readout;
      var start = startX();
      setCursor(start);
      panelEl.querySelectorAll('.gr-cond-b').forEach(function(b){
        b.addEventListener('click', function(){
          var q = conds[+b.getAttribute('data-i')], on = b.getAttribute('aria-pressed') !== 'true';
          panelEl.querySelectorAll('.gr-cond-b').forEach(function(x){ x.setAttribute('aria-pressed', 'false'); });
          if(on){
            b.setAttribute('aria-pressed', 'true');
            showCond(q);
            var at = keyX(q);
            if(at != null) setCursor(at); else readout(cursorX);
            whyEl.innerHTML = '<p class="gr-why-q">' + html(q.q) + '</p>' + (K() ? K().why('<p>' + html(q.why.correct) + '</p>', { open: !!S }) : '<p>' + html(q.why.correct) + '</p>');
            if(S) S.caption('<b>' + esc(condLabel(q)) + ':</b> ' + ((q.overlay.series || []).length ? 'the dashed curve is where it goes' : 'the marked point shows where it goes') + '. Tap Explanation for the reason.', 'explore');
          } else { clearCond(); readout(cursorX); whyEl.innerHTML = ''; if(S) S.caption(Q().querySelector('.gr-first').innerHTML, 'explore'); }
        });
      });
      panelEl.querySelector('.gr-to-quiz').addEventListener('click', function(){ history.replaceState(null, '', '#' + g.id); setMode('quiz', true); });
    }
    /* Where to park the cursor: the first value question's x (a reading the
       graph is about), else the middle of the axis. */
    function startX(){
      for(var i = 0; i < g.questions.length; i++){ var s = g.questions[i].show; if(s && s.x != null) return s.x; }
      var m = (g.panels[0].marks || [])[0]; if(m) return m.x;
      return cats ? Math.floor((cats.length - 1) / 2) : (g.x.min + g.x.max) / 2;
    }
    /* For a condition, the x where the shift shows best: where base and
       shifted curves differ most (sampled), so the readout shows the change. */
    function keyX(q){
      var best = null, bd = 0;
      (q.overlay.series || []).forEach(function(os){
        var b = GM.pairOf(g, os), fb = b && GM.seriesFn(b), fo = GM.seriesFn(os);
        if(!fb || !fo) return;
        var x0 = Math.max(b.pts[0][0], os.pts[0][0]), x1 = Math.min(b.pts[b.pts.length - 1][0], os.pts[os.pts.length - 1][0]);
        var p = g.panels[os.panel || 0].y, scale = Math.abs(p.max - p.min) || 1;
        for(var i = 0; i <= 40; i++){ var x = x0 + (x1 - x0) * i / 40, d = Math.abs(fo(x) - fb(x)) / scale; if(d > bd + 1e-9){ bd = d; best = x; } }
      });
      if(best == null){ var m = (q.overlay.marks || [])[0]; if(m) best = m.x; }
      return best == null ? null : snap(best);
    }

    /* ---- Quiz */
    var nav = null, skipped = {}, answeredNow = {};
    function quiz(){
      panelEl.innerHTML = '<div class="gr-qnav" role="group" aria-label="Questions"></div><div class="gr-q"></div>';
      nav = panelEl.querySelector('.gr-qnav');
      onCursor = null;
      ask(Math.min(qk != null ? qk : firstOpen(g), g.questions.length - 1), false);
    }
    function paintNav(active){
      /* Pips go back freely; ahead only to questions already reached on this
         visit (answered or skipped), so a question cannot be passed over
         unnoticed. Skip marks it on its pip (tool audit 2026-10). */
      var reach = 0; g.questions.forEach(function(q, i){ if(answeredNow[i] || skipped[i]) reach = Math.max(reach, i + 1); });
      reach = Math.max(reach, active);
      nav.innerHTML = g.questions.map(function(q, i){
        var s = status(itemId(g, q)), lock = i > reach, sk = skipped[i] && !answeredNow[i];
        return '<button type="button" class="gr-qbtn is-' + s + (sk ? ' is-skipped' : '') + '" aria-current="' + (i === active ? 'step' : 'false') + '" data-i="' + i + '"' + (lock ? ' disabled' : '') + ' aria-label="Question ' + (i + 1) + (s === 'right' ? ', answered right' : s === 'missed' ? ', missed' : '') + (sk ? ', skipped' : '') + (lock ? ', answer or skip the earlier ones first' : '') + '">' + (i + 1) + '</button>';
      }).join('');
      nav.querySelectorAll('.gr-qbtn').forEach(function(b){ b.addEventListener('click', function(){ if(!b.disabled) ask(+b.getAttribute('data-i'), true); }); });
      var n = g.questions.filter(function(q){ return status(itemId(g, q)) === 'right'; }).length, t = Q().querySelector('.gr-mode-n');
      if(t) t.textContent = n + '/' + g.questions.length;
      if(S) S.pills([{ html: n + ' of ' + g.questions.length + ' right', tone: n === g.questions.length ? 'good' : 'ghost' }], 'right', 'quiz');
    }
    function ask(i, focus){
      var q = g.questions[i];
      qk = i;
      history.replaceState(null, '', '#' + g.id + '/' + q.id);
      paintNav(i);
      c.clear(); dropGhost();
      if(q.marker) c.mark(c.L.marks, q.marker.panel || 0, q.marker, 'gr-qmark');
      var box = panelEl.querySelector('.gr-q');
      var place = GM.placeable(g, q);
      var kind = q.type === 'value' ? 'Read a value' : q.type === 'phase' ? 'Name the phase or region' : place ? 'Place the shifted curve' : 'Predict the shift';
      box.innerHTML = '<p class="gr-kind">Question ' + (i + 1) + ' of ' + g.questions.length + ' · ' + kind + '</p>' +
        '<p class="gr-stem" tabindex="-1">' + html(q.q) + '</p><div class="gr-body"></div><div class="gr-feedback" aria-live="polite"></div><div class="pw-actions gr-actions">' +
        (i < g.questions.length - 1 && !answeredNow[i] ? '<button type="button" class="link-quiet gr-skip">Skip for now</button>' : '') + '</div>';
      var body = box.querySelector('.gr-body'), fb = box.querySelector('.gr-feedback'), actions = box.querySelector('.gr-actions');
      var skb = actions.querySelector('.gr-skip');
      if(skb) skb.addEventListener('click', function(){ skipped[i] = true; ask(i + 1, true); });
      function after(correct){
        var first = score(g, q, correct);
        answeredNow[i] = true;
        paintNav(i);
        keepGraph();
        actions.innerHTML = (i < g.questions.length - 1 ? '<button type="button" class="btn-press sm gr-next">Next question →</button>' : '<a class="btn-press sm" href="#' + esc(next.id) + '">Next graph →</a>') + report(itemId(g, q));
        if(window.AnpToolKit) window.AnpToolKit.strip(box, { topic: q.topic || g.topic, text: g.title + ' ' + g.intro + ' ' + q.q });
        var nb = actions.querySelector('.gr-next');
        if(nb) nb.addEventListener('click', function(){ ask(i + 1, true); });
        return first;
      }
      if(q.type === 'value'){
        var inputId = 'gr-in-' + q.id;
        body.innerHTML = '<form class="gr-value" novalidate><label for="' + inputId + '" class="sr-only">Your reading</label>' +
          '<input id="' + inputId + '" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" class="gr-input" placeholder="Your reading">' +
          (q.unit ? '<span class="gr-unit">' + esc(q.unit) + '</span>' : '') +
          '<button type="submit" class="btn-press sm">Check</button></form><p class="gr-hint anp-small" aria-live="polite"></p>';
        var form = body.querySelector('form'), input = body.querySelector('input');
        form.addEventListener('submit', function(e){
          e.preventDefault();
          if(form.getAttribute('data-done')) return;
          var raw = input.value.replace(/[−–]/g, '-').replace(/,/g, '.').replace(/[^0-9.\-]/g, '');
          var v = parseFloat(raw);
          if(!isFinite(v)){ body.querySelector('.gr-hint').textContent = 'Type a number in the box, digits only' + (q.answer % 1 ? ', with a decimal point if you need one' : '') + '.'; input.focus(); return; }
          form.setAttribute('data-done', '1');
          input.disabled = true; form.querySelector('button').disabled = true;
          var ok = Math.abs(v - q.answer) <= q.tol + 1e-9;
          input.classList.add(ok ? 'is-right' : 'is-wrong');
          var first = after(ok);
          fb.innerHTML = verdict(ok, first) + '<p>' + (ok ? 'You read ' + fmt(v) + unitText(q.unit) + '; the graph reads about ' : 'You read ' + fmt(v) + unitText(q.unit) + '. The graph reads about ') +
            '<b>' + fmt(q.answer) + unitText(q.unit) + '</b> (anything within ' + fmt(q.tol) + ' counts).</p>' + whyBox(q.why);
          if(q.show){
            var k = q.show.panel || 0, x = c.sx(q.show.x), y = c.sy(k, q.show.y);
            var base = c.tops[k] + c.hs[k];
            c.L.hl.appendChild(el('path', { d: 'M' + x + ',' + base + ' L' + x + ',' + y + ' L' + ML + ',' + y, 'class': 'gr-guide' }));
            c.L.hl.appendChild(el('circle', { cx: x, cy: y, r: 5.5, 'class': 'gr-qmark' }));
            var lx = x + 9, anchor = 'start';
            if(lx > W - MR - 70){ lx = x - 9; anchor = 'end'; }
            c.L.hl.appendChild(el('text', { x: lx, y: y - 9, 'text-anchor': anchor, 'class': 'gr-lbl gr-c-accent' }, fmt(q.answer) + unitText(q.unit)));
          }
          fb.setAttribute('tabindex', '-1'); focusKeep(fb);
        });
        if(focus) focusKeep(input);
        return;
      }
      var items = shuffle(q.options.map(function(o, j){ return { o: o, j: j }; }));
      body.innerHTML = (place ? placeHtml(place) : '') +
        '<div class="anp-opt-btns" role="group" aria-label="Answer options">' + items.map(function(it){ return '<button type="button" class="anp-opt" data-j="' + it.j + '">' + html(it.o) + '</button>'; }).join('') + '</div>';
      function answer(pick, how){
        if(body.getAttribute('data-done')) return;
        body.setAttribute('data-done', '1');
        var ok = pick === q.correct;
        body.querySelectorAll('.anp-opt').forEach(function(x){
          var j = +x.getAttribute('data-j');
          x.disabled = true;
          if(j === q.correct) x.classList.add('is-right'); else if(j === pick) x.classList.add('is-wrong');
          if(q.why.options[j]) x.insertAdjacentHTML('beforeend', '<span class="anp-opt-why">' + html(q.why.options[j]) + '</span>');
        });
        body.querySelectorAll('.gr-place button').forEach(function(x){ x.disabled = true; });
        var first = after(ok);
        fb.innerHTML = verdict(ok, first) + (how ? '<p class="gr-how">' + how + '</p>' : '') + whyBox(q.why.correct);
        if(q.type === 'phase') highlight(q.highlight);
        else if(place) settleGhost(place, q);
        else overlay(q.overlay);
        fb.setAttribute('tabindex', '-1'); focusKeep(fb);
      }
      body.querySelectorAll('.anp-opt').forEach(function(b){
        b.addEventListener('click', function(){ answer(+b.getAttribute('data-j')); });
      });
      if(place) wirePlace(place, body, function(d){
        var r = GM.pickByDrag(place.dirs, d === 'left' ? -99 : d === 'right' ? 99 : 0, d === 'up' ? -99 : d === 'down' ? 99 : 0);
        var said = d === 'none' ? 'You left the curve where it was.' : 'You moved the curve ' + d + '.';
        if(r.i < 0) said += ' None of the answers moves it that way.';
        answer(r.i, said);
      });
      if(focus){ var s = box.querySelector('.gr-stem'); if(s) focusKeep(s); }
      keepGraph();
    }
    /* On a phone the page scrolls under the graph in Quiz: focus never
       scrolls the page, and the graph is brought back into view after each
       answer (it scrolled off the top; tool audit 2026-10). */
    function focusKeep(el){ try{ el.focus({ preventScroll: !!S }); }catch(e){ el.focus(); } }
    function keepGraph(){
      if(!S) return;
      var stg = S.root.querySelector('.ls-stage');
      if(!stg || !S.root.classList.contains('ls-phone')) return;
      var top = stg.getBoundingClientRect().top;
      if(top < 0) try{ window.scrollBy({ top: top, behavior: 'auto' }); }catch(e){ window.scrollBy(0, top); }
    }

    /* ---- placing a curve: a dashed copy of the curve to drag (or arrow
       buttons, or the keyboard). On release the drag's main direction is the
       answer; then the copy glides to where the curve really goes. */
    var ghost = null;
    function dropGhost(){ if(ghost && ghost.g.parentNode) ghost.g.parentNode.removeChild(ghost.g); ghost = null; }
    function placeHtml(pl){
      var has = {}; pl.dirs.forEach(function(ds){ ds.forEach(function(d){ has[d] = 1; }); });
      var b = function(d, sym, word){ return has[d] ? '<button type="button" class="gr-pbtn" data-d="' + d + '" aria-label="Move the curve ' + word + '">' + sym + '</button>' : ''; };
      return '<div class="gr-place"><p class="gr-place-t"><b>Drag the dashed copy</b> of the curve where it will go, or use these:</p>' +
        '<div class="gr-pbtns" role="group" aria-label="Move the curve">' + b('left', '←', 'left') + b('up', '↑', 'up') + b('down', '↓', 'down') + b('right', '→', 'right') +
        (has.none ? '<button type="button" class="gr-pbtn gr-pnone" data-d="none">Stays put</button>' : '') + '</div>' +
        '<p class="gr-or anp-small">or choose an answer:</p></div>';
    }
    function wirePlace(pl, body, done){
      dropGhost();
      var k = pl.k, s = pl.base;
      var gg = el('g', { 'class': 'gr-ghost', 'clip-path': 'url(#' + c.clipId + '-' + k + ')' });
      var pts = s.pts.map(function(p){ return [c.sx(p[0]), c.sy(k, p[1])]; });
      var d = c.pathD(pts, s.curve === 'smooth');
      var line = el('path', { d: d, 'class': 'gr-ghost-line' });
      var hit = el('path', { d: d, 'class': 'gr-ghost-hit', tabindex: '0', role: 'button', 'aria-label': 'Copy of the curve. Drag it, or use the arrow keys, to show where the curve goes.' });
      gg.appendChild(line); gg.appendChild(hit);
      c.svg.insertBefore(gg, c.L.cursor);
      ghost = { g: gg, line: line, hit: hit, dx: 0, dy: 0, done: false };
      var start = null, scale = 1;
      function move(dx, dy){ ghost.dx = dx; ghost.dy = dy; line.setAttribute('transform', 'translate(' + dx + ',' + dy + ')'); hit.setAttribute('transform', 'translate(' + dx + ',' + dy + ')'); }
      function commit(){
        if(ghost.done) return;
        var r = GM.pickByDrag(pl.dirs, ghost.dx, ghost.dy, 14);
        if(ghost.dx === 0 && ghost.dy === 0) return;
        ghost.done = true;
        done(r.dir);
      }
      hit.addEventListener('pointerdown', function(e){
        if(ghost.done) return;
        e.preventDefault();
        var r = c.svg.getBoundingClientRect(); scale = W / r.width;
        start = { x: e.clientX, y: e.clientY };
        try{ hit.setPointerCapture(e.pointerId); }catch(er){}
        gg.classList.add('is-drag');
      });
      hit.addEventListener('pointermove', function(e){ if(start) move((e.clientX - start.x) * scale, (e.clientY - start.y) * scale); });
      hit.addEventListener('pointerup', function(){ if(!start) return; start = null; gg.classList.remove('is-drag'); if(Math.max(Math.abs(ghost.dx), Math.abs(ghost.dy)) < 14){ move(0, 0); return; } commit(); });
      hit.addEventListener('pointercancel', function(){ start = null; move(0, 0); gg.classList.remove('is-drag'); });
      hit.addEventListener('keydown', function(e){
        var m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key];
        if(!m || ghost.done) return;
        e.preventDefault(); nudge(m);
      });
      function nudge(dir){
        if(dir === 'none'){ ghost.done = true; done('none'); return; }
        move(dir === 'left' ? -28 : dir === 'right' ? 28 : 0, dir === 'up' ? -28 : dir === 'down' ? 28 : 0);
        ghost.done = true; done(dir);
      }
      body.querySelectorAll('.gr-pbtn').forEach(function(b){ b.addEventListener('click', function(){ if(!ghost.done) nudge(b.getAttribute('data-d')); }); });
    }
    /* After the answer: the copy glides to the real shifted curve. */
    function settleGhost(pl, q){
      var os = pl.over, k = pl.k;
      if(ghost){
        ghost.hit.removeAttribute('tabindex');
        var line = ghost.line, from = { dx: ghost.dx, dy: ghost.dy };
        var fb = GM.seriesFn(pl.base), fo = GM.seriesFn(os);
        var x0 = Math.max(pl.base.pts[0][0], os.pts[0][0]), x1 = Math.min(pl.base.pts[pl.base.pts.length - 1][0], os.pts[os.pts.length - 1][0]);
        var N = 60, xs = [];
        for(var i = 0; i <= N; i++) xs.push(x0 + (x1 - x0) * i / N);
        var my = ++animId;
        var end = function(){ if(ghost && ghost.g.parentNode) ghost.g.parentNode.removeChild(ghost.g); ghost = null; overlay(q.overlay); };
        if(reduced() || !(x1 > x0)) return end();
        var t0 = null;
        requestAnimationFrame(function frame(ts){
          if(my !== animId) return;
          if(t0 == null) t0 = ts;
          var u = Math.min(1, (ts - t0) / 750), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          line.setAttribute('transform', 'translate(' + from.dx * (1 - e) + ',' + from.dy * (1 - e) + ')');
          line.setAttribute('d', c.pathD(xs.map(function(x){ return [c.sx(x), c.sy(k, fb(x) + (fo(x) - fb(x)) * e)]; }), false));
          if(u < 1) requestAnimationFrame(frame); else end();
        });
      } else overlay(q.overlay);
    }
    function highlight(h){
      if(!h) return;
      if(h.region){ var r = null; g.regions.forEach(function(x){ if(x.id === h.region) r = x; }); if(r) c.region(c.L.hl, c.L.hl, r, 'gr-region-hl'); }
      else if(h.x0 != null) c.region(c.L.hl, c.L.hl, { x0: h.x0, x1: h.x1, label: h.label }, 'gr-region-hl');
      else if(h.y0 != null){
        var k = h.panel || 0, y1 = c.sy(k, h.y1), y0 = c.sy(k, h.y0);
        c.L.hl.appendChild(el('rect', { x: ML, y: Math.min(y1, y0), width: W - ML - MR, height: Math.abs(y0 - y1), 'class': 'gr-region-hl' }));
        if(h.label) c.L.hl.appendChild(el('text', { x: W - MR - 4, y: y0 - 5, 'text-anchor': 'end', 'class': 'gr-rlabel' }, h.label));
      } else if(h.path){
        var k2 = h.panel || 0;
        var pts = h.path.map(function(p){ return [c.sx(p[0]), c.sy(k2, p[1])]; });
        c.L.hl.appendChild(el('path', { d: pathD(pts, false), 'class': 'gr-path-hl' }));
        if(h.label){ var m = pts[Math.floor(pts.length / 2)]; c.L.hl.appendChild(el('text', { x: m[0] - 10, y: m[1], 'text-anchor': 'end', 'class': 'gr-lbl gr-c-accent' }, h.label)); }
      }
    }
    function overlay(o){
      if(!o) return;
      (o.series || []).forEach(function(s){ c.series(c.L.overlay, c.L.overlay, s.panel || 0, s); });
      (o.hlines || []).forEach(function(l){ c.hline(c.L.overlay, c.L.overlay, l.panel || 0, l); });
      (o.marks || []).forEach(function(m){ c.mark(c.L.overlay, m.panel || 0, m, 'gr-qmark'); });
    }
    setMode(mode, false);
    if(booted){ var h = Q().querySelector('.pw-title'); if(h) h.focus(); }
  }

  /* ------------------------------------------------------------ Tool Studio
     The graph is the stage (its name over it, the live reading under it in
     Explore). Explore's controls: the slider along x, the "What if" chips,
     Quiz me. Quiz: the question numbers, then one question with its answer
     box; the graph shows the answer. The graph picker is one row at the foot
     of the dock. Why: the graph's intro (and a condition's reason); Details:
     topic, phases and regions, the next graph. */
  function studioGraph(g){
    function $(sel){ return app.querySelector(sel); }
    S.modeBar(true);
    S.pills([], 'right', V2 ? 'quiz' : 'explore');
    var fig = $('.gr-fig');
    fig.classList.add('ls-fit');
    S.put('stage', [$('.pw-title'), fig], QM);
    // v2: the old Explore / Quiz switch is the small Read it / Questions switch at the top of the side panel
    if(V2) S.put('dock', $('.gr-modes'), QM);
    S.put('dock', $('.gr-scrub'), V2 ? { mode: 'quiz' } : { mode: 'explore' });
    S.put('dock', [$('#gr-panel'), $('.pw-pickhost')], QM);
    S.mirror($('.gr-first'), V2 ? 'quiz' : undefined);
    var ab = $('.kt-about');
    var w = document.createElement('div');
    w.className = 'ls-sec';
    w.innerHTML = '<h3 class="ls-h">About this graph</h3>' + (ab ? ab.querySelector('.kt-about-b').innerHTML : '') +
      '<p class="ls-sub">Explore: drag along the graph or move the slider to read every curve; a What if moves the curve. Quiz: read a value, name a phase, or predict (or drag) the shift.</p>';
    if(ab) ab.parentNode.removeChild(ab);
    S.put('why', w, QM);
    var d = document.createElement('div');
    d.className = 'ls-sec gr-ls-det';
    [$('.pw-meta'), $('.gr-figcol .kt-more') || $('.gr-tools'), $('.pw-next')].forEach(function(x){ if(x) d.appendChild(x); });
    var mo = d.querySelector('.kt-more'); if(mo) mo.open = true;   // the phases toggle shows in Details as it is
    S.put('details', d, QM);
    if(!V2 && !studioGraph.hinted){
      studioGraph.hinted = true;
      S.hint({ target: '.ls-dock .gr-range', text: 'Slide to read every curve' });
    }
  }
  function studioList(){
    if(!V2) S.modeBar(false);
    S.pills([], 'right', 'quiz');
    var root = app.querySelector('.pw');
    var lead = root.querySelector('.pw-lead');
    S.put('stage', root, QM);
    if(lead) S.put('why', lead, QM);
    if(!V2) S.caption('Pick a graph to explore, then quiz yourself on it.', 'explore');
    S.caption('Pick a graph to explore, then quiz yourself on it.', 'quiz');
    S.stage.scrollTop = 0;
  }

  function K(){ return window.AnpToolKit && window.AnpToolKit.why ? window.AnpToolKit : null; }
  // the explanation after an answer: one tap away under "Why?"
  function whyBox(h){ return K() ? K().why('<p>' + html(h) + '</p>') : '<p>' + html(h) + '</p>'; }
  function verdict(ok, first){
    return '<p class="pw-verdict ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Correct.' : 'Not quite.') + '</b> ' +
      (first ? (ok ? '' : 'Added to your review queue.') : '<span class="anp-small">Already scored this visit.</span>') + '</p>';
  }
  function score(g, q, correct){
    var id = itemId(g, q);
    if(scored[id]) return false;
    scored[id] = true;
    if(window.AnpCore){
      window.AnpCore.toolResult('graphs', [{ id: id, correct: !!correct, topic: q.topic || g.topic, core: q.core || g.core, level: q.level, diff: q.diff, group: chapterOf(g) }]);
      window.AnpCore.event('anp-graph-answer', { graph: g.id, correct: !!correct });
    }
    if(window.LevlSound && window.LevlSound.answer) try{ window.LevlSound.answer(!!correct); }catch(e){}
    return true;
  }

  /* ------------------------------------------------------------------ boot */
  function fail(msg){ if(S){ S.suspend(true); app.classList.remove('kt-staging'); } app.innerHTML = '<p class="pw-error">' + esc(msg) + '</p>'; }
  var src = app.getAttribute('data-src');
  if(!src){ fail('No content file for this tool.'); return; }
  fetch(src).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(d){
    DATA = d;
    DATA.graphs = (DATA.graphs || []).filter(function(g){ return g && g.panels && g.questions && g.questions.length; });
    if(window.AnpCore && window.AnpCore.allowed && !window.AnpCore.allowed('graphs')){ fail('This tool is not available right now.'); return; }
    if(V2){
      // one colour per idea: the left ventricle (its pressure and its volume) is blue in Explore, so here too
      var wg = find('wiggers');
      if(wg) wg.panels.forEach(function(p){ (p.series || []).forEach(function(se){ if(se.id === 'lv' || se.id === 'vol') se.cls = 'lv'; }); });
      EX = window.AnpGraphExplore.build({ data: DATA, base: BASE, studio: S,
        onQuiz: function(id){ location.hash = '#' + id; } });
      KIT = window.AnpToolKit.kit2(S, { stage: EX.stage, ref: EX.ref, onShow: function(m, user){
        EX.shown(m === 'explore');
        if(!user) return;
        if(m === 'quiz' && !qChosen){ var tg = find(EX.graphOf(EX.tab())); if(tg && (!curG || curG.id !== tg.id)) showGraph(tg, null, 'quiz'); }
        // back in Test yourself after Explore: the questions, not the Read it view left open before
        if(m === 'quiz' && toQuestions) toQuestions();
        try{ history.replaceState(null, '', location.pathname + location.search + (m === 'explore' ? '#explore/' + EX.tab() : curG ? '#' + curG.id : '')); }catch(e){}
      } });
      if(!KIT){ V2 = false; QM = undefined; }
    }
    window.addEventListener('hashchange', route);
    // A graph drawn for a phone held upright is redrawn when it turns (and back).
    var rt = 0;
    window.addEventListener('resize', function(){
      clearTimeout(rt);
      rt = setTimeout(function(){
        if(!app.querySelector('.gr-view') || document.querySelector('.ls-big')) return;
        var ps = phoneShape({ panels: [{}] }, null), k = ps ? ps.key : '';
        if(k !== shapeKey) route();
      }, 250);
    });
    route();
    booted = true;
    app.classList.add('is-ready');
  }).catch(function(){ fail('The graphs could not be loaded. Check your connection and reload the page.'); });
})();
