/* Graph builder, tools v2 (docs/tools-v2-bio-graph-builder-brief.md; the standard: docs/tools-v2-standard.md), on the
   shared kit (assets/course/tool-kit2.js) through the course adapter ApBioTools.studioKit2. Data:
   bio/data/tools/graph-builder.json (the six authored data sets, the experiment templates for new tables, the Which
   graph? contexts and Explore's own words, its "explore" block). Science practice 4.A.

   THE ONE IDEA: the kind of variable on the x-axis decides the kind of graph. A number scale the investigators set
   (temperature) gets a line through the means; separate groups (fertilizers) get bars; two values measured on each
   individual (seed mass and height) stay as dots.

   EXPLORE: an open lab notebook. The left page holds the experiment's table, written in ink, with a small drawing of
   the setup; the right page is graph paper with the axes named and scaled. THE MAIN CONTROL is on the picture: drag a
   row of the table onto the graph paper (or tap it): it flies to its point, the error bar grows on it, and the graph
   takes the shape its x variable calls for (the line draws through the points, bars grow from the axis, dots stay
   apart). A quiet "Draw as" switch on the graph page redraws the same points as another kind of graph, and the cause
   line says what that misleads. Three tabs, one per kind (Temperature, Fertilizer, Seeds). Plot the rest and Clear
   the graph sit under the picture. Every count and word is read from the points drawn.
   TEST YOURSELF, one dropdown: "Plot the data" (the old graded steps: type and reason, axes, labels, scale, points,
   error bars, Check my graph; record ids graph-builder:<data set>:<criterion>; the six authored sets and a new
   table from a template every time) and "Which graph?" (an experiment in words, kind gtype: the x variable, the
   kind of graph, the reason; its picture sketches what you choose).
   One colour per idea: the x variable blue (its column head, the x-axis name, the cause line's first pill), the graph
   drawn green, a misleading choice red. Reduced motion: points land at once behind a short cross fade. */
(function(){
  'use strict';
  var SLUG = 'graph-builder';
  var T = window.ApBioTools, M = window.ApBioMath;
  if(!T || !M) return;
  var NS = 'http://www.w3.org/2000/svg';
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ease(f){ f = clamp(f, 0, 1); return f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; }
  function n1(v){ return (+v).toFixed(1); }
  function now(){ return (window.performance && performance.now()) || Date.now(); }
  var MC = null, FAM = null;
  function tw(t, fs, wt){ if(!MC) MC = document.createElement('canvas').getContext('2d'); if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 700) + ' ' + fs + 'px ' + FAM; return MC.measureText(String(t)).width; }
  function fmt(v){ var s = String(M.round(v, 6)); return s.charAt(0) === '-' ? '−' + s.slice(1) : s; }
  function lab(c){ return c.name + (c.unit ? ' (' + c.unit + ')' : ''); }

  function boot(){
    var K = window.LevlKit2;
    T.mount(SLUG, function(app, data, ctx){
      var esc = T.esc, EX = data.explore, P = window.ApBioProblems;
      app.insertAdjacentHTML('beforeend', '<div class="bt-intro">' + data.intro + '</div>' + T.box('What a full-credit graph needs', data.howItWorks));
      var SETS = EX.sets.map(function(s){ return Object.assign({ ds: data.datasets.filter(function(d){ return d.id === s.id; })[0] }, s); });
      var S = { at: 0, mode: 'explore', landed: SETS.map(function(){ return []; }), as: SETS.map(function(){ return null; }), fly: null, grow: {}, took: false };
      function cur(){ return SETS[S.at]; }
      function ds(){ return cur().ds; }
      function typeNow(){ return S.as[S.at] || ds().type; }

      /* ------------------------------------------------ the stage */
      var stage = document.createElement('div'); stage.className = 'gb2';
      var tabs = K.tabs({ label: 'Which experiment', items: SETS.map(function(s){ return { value: s.id, label: s.label, short: s.short }; }), value: SETS[0].id,
        onChange: function(v){ hideCue(true); setSet(v); } });
      stage.appendChild(tabs.el);
      var head = K.head({ purpose: EX.purpose, how: { label: 'Show me how', onClick: function(){ startTour(); } } });
      stage.appendChild(head.el);
      var scene = document.createElement('div'); scene.className = 'gb2-scene';
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'gb2-svg'); svg.setAttribute('role', 'img'); svg.setAttribute('data-ls-text', 'keep');
      scene.appendChild(svg);
      var fade = document.createElement('div'); fade.className = 'gb2-fade'; fade.setAttribute('aria-hidden', 'true'); scene.appendChild(fade);
      stage.appendChild(scene);
      var layer = K.layer(scene);
      var foot = document.createElement('div'); foot.className = 'gb2-foot';
      var restB = document.createElement('button'); restB.type = 'button'; restB.className = 'tk2-btn is-sm gb2-rest'; restB.textContent = 'Plot the rest';
      var clearB = document.createElement('button'); clearB.type = 'button'; clearB.className = 'tk2-btn is-sm gb2-clear'; clearB.textContent = 'Clear the graph';
      foot.appendChild(restB); foot.appendChild(clearB);
      var cause = K.cause({ label: 'Why' });
      var lines = document.createElement('div'); lines.className = 'gb2-lines'; lines.appendChild(cause.el); lines.appendChild(foot); stage.appendChild(lines);
      var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
      function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }
      restB.addEventListener('click', function(){ hideCue(true); tourDid('rest'); plotRest(); });
      clearB.addEventListener('click', function(){ hideCue(true); S.landed[S.at] = []; S.fly = null; S.grow = {}; crossfade(); paint(); say('Graph cleared.'); });

      /* ------------------------------------------------ geometry */
      var G = null;
      function geometry(W, H){
        var d = ds(), phone = W < 700, n = d.rows.length, g = { W: W, H: H, phone: phone };
        var pad = phone ? 6 : 10;
        if(!phone){
          var mid = Math.round(W * 0.42);
          g.L = { x: pad, y: pad, w: mid - pad - 12, h: H - 2 * pad };
          g.R = { x: mid + 12, y: pad, w: W - mid - 12 - pad, h: H - 2 * pad };
          g.spine = { x: mid, y: pad, h: H - 2 * pad, vert: true };
        } else {
          var topH = Math.min(H * 0.5, 76 + (n + 1.5) * (n > 7 ? 22 : 27) + 58);
          g.L = { x: pad, y: pad, w: W - 2 * pad, h: topH };
          g.R = { x: pad, y: pad + topH + 14, w: W - 2 * pad, h: H - topH - 14 - 2 * pad };
          g.spine = { y: pad + topH + 7, x: pad, w: W - 2 * pad, vert: false };
        }
        // the table page
        var L = g.L, cols = d.columns.map(lab), err = !!d.err;
        if(err) cols.push('±2 SE');
        var fsT = phone ? 13 : 14, fsH = phone ? 12 : 12.5;
        g.title = { x: L.x + 16, y: L.y + 26, fs: phone ? 14 : 15 };
        var drawH = phone ? 0 : Math.min(110, L.h * 0.24);
        g.draw = phone ? { x: L.x + L.w - 86, y: L.y + 8, w: 78, h: 54 } : { x: L.x + 16, y: L.y + 40, w: L.w - 32, h: drawH };
        var top = phone ? L.y + 66 : L.y + 48 + drawH + 6;
        var tx = L.x + 14, tw0 = L.w - 28, wts = err ? [0.4, 0.4, 0.2] : [0.5, 0.5];
        var avail = L.y + L.h - 10 - top - 58 - (phone ? 10 : 0), rowH = clamp(avail / (n + 1.5), phone ? 21 : 22, phone ? 27 : 34);   // 58: room under the rows for the first visit cue
        var hl = 1; cols.forEach(function(cn, i){ hl = Math.max(hl, wrapText(cn, tw0 * wts[i] - 6, fsH).length); });
        g.rowH = rowH; g.headY = top; g.headH = Math.max(rowH * 1.5, hl * (fsH * 1.25 + 6) + 4); g.headLH = fsH * 1.25 + 6;
        fsT = Math.min(fsT, Math.max(11.5, (rowH - 6) / 1.35));
        g.cols = []; var cx = tx; wts.forEach(function(w, i){ g.cols.push({ x: cx, w: tw0 * w, name: cols[i] }); cx += tw0 * w; });
        g.rows = d.rows.map(function(r, k){ return { x: tx - 4, y: top + g.headH + k * rowH, w: tw0 + 8, h: rowH }; });
        g.fsT = fsT; g.fsH = fsH;
        // the graph page
        var R = g.R, capFs = phone ? 12.5 : 13.5;
        g.cap = { x: R.x + 14, y: R.y + 22, fs: capFs };
        // "Draw as" buttons: beside the caption when there is room, else on their own row
        var bw = phone ? 50 : 56, bh = phone ? 30 : 30, asW = 3 * bw + 2 * 6 + tw('Draw as', 12, 700) + 8, capW = tw(d.caption, capFs, 800);
        var asRow = capW + asW + 40 > R.w;
        var asY = asRow ? R.y + 34 : R.y + 8;
        g.as = { x: R.x + R.w - 10 - 3 * bw - 12, y: asY, bw: bw, bh: bh, lx: R.x + R.w - 10 - 3 * bw - 12 - 8 };
        var plotTop = (asRow ? asY + bh : R.y + 34) + 20;
        g.plot = { x: R.x + (phone ? 56 : 64), y: plotTop, w: 0, h: 0 };
        g.plot.w = R.x + R.w - 16 - g.plot.x;
        // under the plot: the tick labels (categories may take two lines), then the x-axis name
        g.fsK = phone ? 11.5 : 12;
        var xi0 = d.columns.findIndex(function(c){ return c.id === d.iv; }), lines = 1;
        if(d.type === 'bar') d.rows.forEach(function(r){ lines = Math.max(lines, wrapText(String(r[xi0]), g.plot.w / n - 6, g.fsK).length); });
        g.tickY = 25; g.nameY = g.tickY + (lines - 1) * (g.fsK + 2) + 24;
        g.plot.h = R.y + R.h - g.nameY - 10 - plotTop;
        return g;
      }
      function xsc(){ var d = ds(); return d.type === 'bar' ? null : d.scale.x; }
      function px(k){ var d = ds(), p = G.plot, n = d.rows.length, xi = colI(d.iv);
        if(d.type === 'bar') return p.x + p.w * (k + 0.5) / n;
        var s = d.scale.x; return p.x + (d.rows[k][xi] - s.min) / (s.max - s.min) * p.w; }
      function py(v){ var s = ds().scale.y, p = G.plot; return p.y + p.h - (v - s.min) / (s.max - s.min) * p.h; }
      function colI(id){ var d = ds(); for(var i = 0; i < d.columns.length; i++) if(d.columns[i].id === id) return i; return -1; }
      function yOf(k){ return ds().rows[k][colI(ds().dv)]; }

      /* ------------------------------------------------ drawing */
      var gStatic = null, gPlot = null, gFly = null, rowBtns = [], asBtns = {};
      function el(tag, cls, attrs){ var e = document.createElementNS(NS, tag); if(cls) e.setAttribute('class', cls); for(var k in attrs || {}) e.setAttribute(k, attrs[k]); return e; }
      function drawStatic(){
        var W = Math.max(300, Math.round(scene.clientWidth || 600)), H = Math.max(300, Math.round(scene.clientHeight || 480));
        G = geometry(W, H);
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        var d = ds(), out = [], L = G.L, R = G.R, k;
        out.push('<defs><pattern id="gb2-lines" width="8" height="' + n1(G.rowH) + '" patternUnits="userSpaceOnUse" y="' + n1(G.headY + G.headH) + '"><rect width="8" height="' + n1(G.rowH) + '" class="gb2-paper"/><line x1="0" x2="8" y1="' + n1(G.rowH - 0.5) + '" y2="' + n1(G.rowH - 0.5) + '" class="gb2-rule"/></pattern></defs>');
        out.push('<rect class="gb2-desk" x="0" y="0" width="' + W + '" height="' + H + '"/>');
        // the two pages, with a soft shadow, and the spiral
        [L, R].forEach(function(p, i){ out.push('<rect class="gb2-shadow" x="' + n1(p.x + 3) + '" y="' + n1(p.y + 4) + '" width="' + n1(p.w) + '" height="' + n1(p.h) + '" rx="10"/><rect class="gb2-page' + (i ? ' is-graph' : '') + '" x="' + n1(p.x) + '" y="' + n1(p.y) + '" width="' + n1(p.w) + '" height="' + n1(p.h) + '" rx="10"/>'); });
        out.push('<rect x="' + n1(L.x + 1) + '" y="' + n1(G.headY + G.headH) + '" width="' + n1(L.w - 2) + '" height="' + n1(d.rows.length * G.rowH) + '" fill="url(#gb2-lines)"/>');
        out.push('<line class="gb2-margin" x1="' + n1(L.x + 8) + '" x2="' + n1(L.x + 8) + '" y1="' + n1(L.y + 4) + '" y2="' + n1(L.y + L.h - 4) + '"/>');
        var sp = G.spine;
        if(sp.vert) for(k = 0; k < Math.floor(sp.h / 26); k++){ var yy = sp.y + 16 + k * 26; out.push('<ellipse class="gb2-ring" cx="' + sp.x + '" cy="' + n1(yy) + '" rx="13" ry="4.5"/>'); }
        else for(k = 0; k < Math.floor(sp.w / 26); k++){ var xx = sp.x + 14 + k * 26; out.push('<ellipse class="gb2-ring" cx="' + n1(xx) + '" cy="' + n1(sp.y) + '" rx="4.5" ry="10"/>'); }
        // the table page: title, drawing, table head
        out.push('<text class="gb2-title" x="' + n1(G.title.x) + '" y="' + n1(G.title.y) + '" style="font-size:' + G.title.fs + 'px">' + esc(cur().label) + '</text>');
        out.push(setupArt(cur().art, G.draw));
        G.cols.forEach(function(c, i){
          var cls = 'gb2-th' + (i === 0 ? ' is-x' : i === 1 ? ' is-y' : ' is-e');
          wrapText(c.name, c.w - 6, G.fsH).forEach(function(ln, j, all){ out.push('<text class="' + cls + '" x="' + n1(c.x + 4) + '" y="' + n1(G.headY + G.headH / 2 + (j - (all.length - 1) / 2) * G.headLH + 4) + '" style="font-size:' + G.fsH + 'px">' + esc(ln) + '</text>'); });
        });
        out.push('<line class="gb2-thline" x1="' + n1(L.x + 12) + '" x2="' + n1(L.x + L.w - 12) + '" y1="' + n1(G.headY + G.headH - 1) + '" y2="' + n1(G.headY + G.headH - 1) + '"/>');
        // the graph page: caption, grid, axes, ticks, axis names
        out.push('<text class="gb2-cap" x="' + n1(G.cap.x) + '" y="' + n1(G.cap.y) + '" style="font-size:' + G.cap.fs + 'px">' + esc(d.caption) + '</text>');
        out.push('<text class="gb2-aslab" x="' + n1(G.as.lx) + '" y="' + n1(G.as.y + G.as.bh / 2 + 4) + '" text-anchor="end">Draw as</text>');
        var p = G.plot, sy = d.scale.y, my = M.graph.minorStep(sy.interval), v;
        out.push('<rect class="gb2-gridbg" x="' + n1(p.x) + '" y="' + n1(p.y) + '" width="' + n1(p.w) + '" height="' + n1(p.h) + '"/>');
        for(v = sy.min; v <= sy.max + 1e-9; v += my) out.push('<line class="gb2-minor" x1="' + n1(p.x) + '" x2="' + n1(p.x + p.w) + '" y1="' + n1(py(v)) + '" y2="' + n1(py(v)) + '"/>');
        var sx = xsc();
        if(sx){ var mx = M.graph.minorStep(sx.interval); for(v = sx.min; v <= sx.max + 1e-9; v += mx){ var X = p.x + (v - sx.min) / (sx.max - sx.min) * p.w; out.push('<line class="gb2-minor" y1="' + n1(p.y) + '" y2="' + n1(p.y + p.h) + '" x1="' + n1(X) + '" x2="' + n1(X) + '"/>'); } }
        else { for(v = 0; v <= p.w + 0.1; v += p.w / (d.rows.length * 4)) out.push('<line class="gb2-minor" y1="' + n1(p.y) + '" y2="' + n1(p.y + p.h) + '" x1="' + n1(p.x + v) + '" x2="' + n1(p.x + v) + '"/>'); }
        var fsK = G.fsK, yEvery = p.h / ((sy.max - sy.min) / sy.interval) < fsK * 1.25 + 5 ? 2 : 1, iy = 0;
        for(v = sy.min; v <= sy.max + 1e-9; v += sy.interval, iy++){ out.push('<line class="gb2-major" x1="' + n1(p.x) + '" x2="' + n1(p.x + p.w) + '" y1="' + n1(py(v)) + '" y2="' + n1(py(v)) + '"/>' + (iy % yEvery ? '' : '<text class="gb2-tick" x="' + n1(p.x - 6) + '" y="' + n1(py(v) + 4) + '" text-anchor="end" style="font-size:' + fsK + 'px">' + fmt(v) + '</text>')); }
        if(sx){
          // every tick label that fits: skip alternate ones when they would crowd
          var nT = Math.round((sx.max - sx.min) / sx.interval), wMax = 0;
          for(v = sx.min; v <= sx.max + 1e-9; v += sx.interval) wMax = Math.max(wMax, tw(fmt(v), fsK, 700));
          var every = wMax + 8 > p.w / nT ? 2 : 1, i2 = 0;
          for(v = sx.min; v <= sx.max + 1e-9; v += sx.interval, i2++){ var X2 = p.x + (v - sx.min) / (sx.max - sx.min) * p.w; out.push('<line class="gb2-major" y1="' + n1(p.y) + '" y2="' + n1(p.y + p.h) + '" x1="' + n1(X2) + '" x2="' + n1(X2) + '"/>' + (i2 % every ? '' : '<text class="gb2-tick" x="' + n1(X2) + '" y="' + n1(p.y + p.h + G.tickY) + '" text-anchor="middle" style="font-size:' + fsK + 'px">' + fmt(v) + '</text>')); }
        } else {
          var xi = colI(d.iv), wCat = p.w / d.rows.length;
          d.rows.forEach(function(r, k2){ var lines2 = wrapText(String(r[xi]), wCat - 6, fsK); lines2.forEach(function(ln, j){ out.push('<text class="gb2-tick" x="' + n1(px(k2)) + '" y="' + n1(p.y + p.h + G.tickY + j * (fsK + 2)) + '" text-anchor="middle" style="font-size:' + fsK + 'px">' + esc(ln) + '</text>'); }); });
        }
        var zero = sy.min <= 0 && sy.max >= 0 ? py(0) : p.y + p.h;
        out.push('<line class="gb2-axis" x1="' + n1(p.x) + '" x2="' + n1(p.x + p.w) + '" y1="' + n1(zero) + '" y2="' + n1(zero) + '"/><line class="gb2-axis" x1="' + n1(p.x) + '" x2="' + n1(p.x) + '" y1="' + n1(p.y) + '" y2="' + n1(p.y + p.h) + '"/>');
        var xName = lab(d.columns[colI(d.iv)]), yName = lab(d.columns[colI(d.dv)]);
        out.push('<text class="gb2-axname is-x" x="' + n1(p.x + p.w / 2) + '" y="' + n1(p.y + p.h + G.nameY) + '" text-anchor="middle" style="font-size:' + (G.phone ? 12.5 : 13) + 'px">' + esc(xName) + '</text>');
        out.push('<text class="gb2-axname is-y" transform="translate(' + n1(G.R.x + 18) + ' ' + n1(p.y + p.h / 2) + ') rotate(-90)" text-anchor="middle" style="font-size:' + (G.phone ? 12.5 : 13) + 'px">' + esc(yName) + '</text>');
        if(d.err) out.push('<text class="gb2-key" x="' + n1(p.x + p.w - 4) + '" y="' + n1(p.y + 14) + '" text-anchor="end">Error bars: ±2 SE</text>');
        svg.innerHTML = out.join('') + '<g class="gb2-rowsg"></g><g class="gb2-plotg"></g><g class="gb2-flyg"></g>';
        gStatic = svg.querySelector('.gb2-rowsg'); gPlot = svg.querySelector('.gb2-plotg'); gFly = svg.querySelector('.gb2-flyg');
        svg.setAttribute('aria-label', 'A lab notebook: the table of ' + cur().label.toLowerCase() + ' on the left page, graph paper with ' + xName + ' on the x-axis and ' + yName + ' on the y-axis on the right.');
        buttons();
        paint();
        if(cue.active()) cue.place();
      }
      function wrapText(t, w, fs){
        var words = String(t).split(' '), out = [], line = '';
        words.forEach(function(wd){ var tryL = line ? line + ' ' + wd : wd; if(tw(tryL, fs, 800) <= w || !line) line = tryL; else { out.push(line); line = wd; } });
        if(line) out.push(line);
        return out;
      }
      /* the setup drawn small at the top of the table page */
      function setupArt(kind, b){
        if(!b || b.h < 30) return '';
        var s = [], cx = b.x + b.w / 2, y0 = b.y, h = b.h, sc = Math.min(1, h / 100, b.w / 160);
        s.push('<g class="gb2-art" transform="translate(' + n1(cx) + ' ' + n1(y0 + h / 2) + ') scale(' + sc.toFixed(3) + ')">');
        if(kind === 'bath'){
          // a beaker of water with a test tube of catalase bubbling and a thermometer
          s.push('<path class="gb2-glass" d="M-46 -40 v74 q0 8 8 8 h76 q8 0 8 -8 v-74"/><path class="gb2-water" d="M-44 -18 h88 v50 q0 6 -6 6 h-76 q-6 0 -6 -6z"/>');
          s.push('<rect class="gb2-tube" x="-14" y="-48" width="16" height="70" rx="8"/><path class="gb2-liq" d="M-12 -6 h12 v22 a6 6 0 0 1 -12 0z"/>');
          [[-6, -14, 2.6], [-2, -24, 2], [-7, -32, 1.6]].forEach(function(b2){ s.push('<circle class="gb2-bub" cx="' + b2[0] + '" cy="' + b2[1] + '" r="' + b2[2] + '"/>'); });
          s.push('<rect class="gb2-therm" x="20" y="-54" width="7" height="72" rx="3.5"/><circle class="gb2-bulb" cx="23.5" cy="20" r="6"/><rect class="gb2-mer" x="21.5" y="-22" width="4" height="40"/>');
        } else if(kind === 'pots'){
          [-52, 0, 52].forEach(function(x, i){
            var hh = [26, 40, 33][i];
            s.push('<path class="gb2-stem" d="M' + x + ' 16 v' + (-hh) + '"/><ellipse class="gb2-leaf" cx="' + (x - 9) + '" cy="' + (16 - hh * 0.6) + '" rx="9" ry="4.5" transform="rotate(-25 ' + (x - 9) + ' ' + (16 - hh * 0.6) + ')"/><ellipse class="gb2-leaf" cx="' + (x + 9) + '" cy="' + (16 - hh * 0.85) + '" rx="9" ry="4.5" transform="rotate(25 ' + (x + 9) + ' ' + (16 - hh * 0.85) + ')"/>');
            s.push('<path class="gb2-pot" d="M' + (x - 17) + ' 16 h34 l-5 26 h-24z"/><rect class="gb2-potrim" x="' + (x - 19) + '" y="12" width="38" height="7" rx="2"/>');
          });
        } else {
          // a seed on a balance pan, and a seedling beside a ruler
          s.push('<rect class="gb2-bal" x="-74" y="18" width="62" height="20" rx="4"/><rect class="gb2-pan" x="-66" y="10" width="46" height="6" rx="3"/><ellipse class="gb2-seed" cx="-43" cy="6" rx="10" ry="6.5"/><rect class="gb2-display" x="-66" y="23" width="30" height="10" rx="2"/>');
          s.push('<rect class="gb2-ruler" x="20" y="-46" width="12" height="84" rx="2"/>');
          for(var t2 = 0; t2 < 8; t2++) s.push('<line class="gb2-rtick" x1="20" x2="' + (t2 % 2 ? 25 : 28) + '" y1="' + (30 - t2 * 10) + '" y2="' + (30 - t2 * 10) + '"/>');
          s.push('<path class="gb2-pot" d="M38 22 h34 l-5 18 h-24z"/><path class="gb2-stem" d="M55 22 v-46"/><ellipse class="gb2-leaf" cx="46" cy="-22" rx="9" ry="4.5" transform="rotate(-25 46 -22)"/><ellipse class="gb2-leaf" cx="64" cy="-28" rx="9" ry="4.5" transform="rotate(25 64 -28)"/>');
        }
        s.push('</g>');
        return s.join('');
      }
      /* the table rows (ink), each a real button over the picture */
      function buttons(){
        rowBtns.forEach(function(b){ b.remove(); }); rowBtns = [];
        Object.keys(asBtns).forEach(function(k){ asBtns[k].remove(); }); asBtns = {};
        var d = ds(), k = layer.scale();
        d.rows.forEach(function(r, i){
          var b = document.createElement('button'); b.type = 'button'; b.className = 'gb2-rowbtn';
          var rr = G.rows[i]; b.style.left = n1(rr.x * k) + 'px'; b.style.top = n1(rr.y * k) + 'px'; b.style.width = n1(rr.w * k) + 'px'; b.style.height = n1(rr.h * k) + 'px';
          b.setAttribute('data-k', i);
          b.addEventListener('pointerdown', function(e){ grabRow(i, e); });
          b.addEventListener('click', function(e){ if(b._dragged){ b._dragged = false; return; } if(e.detail === 0){ hideCue(true); plot(i, null); } });
          b.addEventListener('keydown', function(e){ if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); var j = clamp(i + (e.key === 'ArrowDown' ? 1 : -1), 0, d.rows.length - 1); if(rowBtns[j]) rowBtns[j].focus(); } });
          layer.el.appendChild(b); rowBtns.push(b);
        });
        ['line', 'bar', 'scatter'].forEach(function(t, i){
          var b = document.createElement('button'); b.type = 'button'; b.className = 'gb2-asbtn'; b.setAttribute('data-t', t);
          b.innerHTML = '<span>' + esc(EX.asShort[t]) + '</span>';
          b.setAttribute('aria-label', 'Draw as a ' + EX.typeName[t]);
          var x = G.as.x + i * (G.as.bw + 6);
          b.style.left = n1(x * k) + 'px'; b.style.top = n1(G.as.y * k) + 'px'; b.style.width = n1(G.as.bw * k) + 'px'; b.style.height = n1(G.as.bh * k) + 'px';
          b.addEventListener('click', function(){ hideCue(true); tourDid('as'); setAs(t); });
          layer.el.appendChild(b); asBtns[t] = b;
        });
        paintButtons();
      }
      function paintButtons(){
        var d = ds(), L = S.landed[S.at];
        rowBtns.forEach(function(b, i){
          var on = L.indexOf(i) > -1 || (S.fly && S.fly.k === i);
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-label', 'Row ' + (i + 1) + ': ' + rowWords(i) + (on ? '. On the graph.' : '. Drag it onto the graph, or press Enter to plot it.'));
        });
        Object.keys(asBtns).forEach(function(t){ var on = typeNow() === t; asBtns[t].setAttribute('aria-pressed', String(on)); asBtns[t].classList.toggle('is-best', t === d.type); });
        restB.hidden = L.length === 0 || L.length >= d.rows.length;
        clearB.hidden = L.length === 0;
      }
      function rowWords(i){ var d = ds(), r = d.rows[i], xc = d.columns[colI(d.iv)], yc = d.columns[colI(d.dv)];
        return r[colI(d.iv)] + (xc.unit ? ' ' + xc.unit : '') + ', ' + r[colI(d.dv)] + (yc.unit ? ' ' + yc.unit : '') + (d.err ? ' ± ' + d.err[i] : ''); }

      /* the moving parts: the rows' ink, the plotted points, bars, line and error bars, and a row in flight */
      function paint(){
        if(!G) return;
        var d = ds(), L = S.landed[S.at], t = typeNow(), out = [], xi = colI(d.iv), yi = colI(d.dv), tnow = now();
        // the rows' ink (a row on the graph is crossed lightly and ticked)
        d.rows.forEach(function(r, i){
          var rr = G.rows[i], on = L.indexOf(i) > -1, fly = S.fly && S.fly.k === i;
          var vals = [r[xi], r[yi]].concat(d.err ? ['±' + d.err[i]] : []);
          vals.forEach(function(v, j){ out.push('<text class="gb2-td' + (j === 0 ? ' is-x' : '') + (on || fly ? ' is-used' : '') + '" x="' + n1(G.cols[j].x + 4) + '" y="' + n1(rr.y + rr.h / 2 + 5) + '" style="font-size:' + G.fsT + 'px">' + esc(typeof v === 'number' ? fmt(v) : v) + '</text>'); });
          if(on) out.push('<path class="gb2-tickmark" d="M' + n1(rr.x + rr.w - 18) + ' ' + n1(rr.y + rr.h / 2) + 'l4 4 l8 -9"/>');
        });
        gStatic.innerHTML = out.join('');
        out = [];
        var p = G.plot, zero = ds().scale.y.min <= 0 ? py(0) : p.y + p.h;
        var pts = L.map(function(k){ var g = S.grow[k], f = g ? ease((tnow - g) / 380) : 1; return { k: k, x: px(k), y: py(yOf(k)), f: f }; });
        // the line (through the landed points, in x order; in table order for categories)
        if(t === 'line' && pts.length > 1){
          var ord = pts.slice().sort(function(a, b){ return d.type === 'bar' ? a.k - b.k : a.x - b.x; });
          var dpath = ord.map(function(q, i){ return (i ? 'L' : 'M') + n1(q.x) + ' ' + n1(q.y); }).join('');
          out.push('<path class="gb2-line' + (d.type !== 'line' ? ' is-bad' : '') + '" d="' + dpath + '"' + (S.lineAt ? ' style="stroke-dasharray:var(--gb-len);stroke-dashoffset:calc(var(--gb-len) * ' + (1 - ease((tnow - S.lineAt) / 420)).toFixed(3) + ')"' : '') + '/>');
        }
        var bw = Math.min(G.phone ? 34 : 52, p.w / d.rows.length * (d.type === 'bar' ? 0.56 : 0.4));
        pts.forEach(function(q){
          var yv = yOf(q.k), top = zero + (py(yv) - zero) * q.f;
          if(t === 'bar') out.push('<rect class="gb2-bar' + (d.type !== 'bar' ? ' is-bad' : '') + '" x="' + n1(q.x - bw / 2) + '" y="' + n1(Math.min(top, zero)) + '" width="' + n1(bw) + '" height="' + n1(Math.abs(zero - top)) + '" rx="2"/>');
          if(d.err && q.f > 0.02){ var e = d.err[q.k] * q.f, y1 = py(yv + e), y2 = py(yv - e), cy = t === 'bar' ? top : q.y;
            if(t !== 'bar' || q.f >= 1) out.push('<path class="gb2-err" d="M' + n1(q.x) + ' ' + n1(y1) + 'V' + n1(y2) + 'M' + n1(q.x - 6) + ' ' + n1(y1) + 'h12M' + n1(q.x - 6) + ' ' + n1(y2) + 'h12"/>'); }
          if(t !== 'bar') out.push('<circle class="gb2-pt' + (t === 'line' && d.type !== 'line' ? ' is-bad' : '') + '" cx="' + n1(q.x) + '" cy="' + n1(q.y) + '" r="' + (G.phone ? 5.5 : 6.5) + '"/>');
        });
        gPlot.innerHTML = out.join('');
        var ln = gPlot.querySelector('.gb2-line'); if(ln && S.lineAt) ln.style.setProperty('--gb-len', n1(ln.getTotalLength ? ln.getTotalLength() : 1000));
        // a row in flight
        if(S.fly){
          var F = S.fly, f = F.drag ? 0 : ease((tnow - F.t0) / F.dur), x = F.drag ? F.x : F.x0 + (F.x1 - F.x0) * f, y = F.drag ? F.y : F.y0 + (F.y1 - F.y0) * f;
          var txt = rowChip(F.k), cw = tw(txt, 12.5, 800) + 18, sh = F.drag || f < 0.75;
          gFly.innerHTML = (sh ? '<g class="gb2-chip" transform="translate(' + n1(x) + ' ' + n1(y) + ')"><rect x="' + n1(-cw / 2) + '" y="-30" width="' + n1(cw) + '" height="24" rx="12"/><text y="-13" text-anchor="middle">' + esc(txt) + '</text></g>' : '') +
            '<circle class="gb2-pt is-fly" cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + (G.phone ? 5.5 : 6.5) + '"/>';
        } else gFly.innerHTML = '';
        paintButtons();
        causeLine();
      }
      function rowChip(k){ var d = ds(), r = d.rows[k], xc = d.columns[colI(d.iv)], yc = d.columns[colI(d.dv)]; return r[colI(d.iv)] + (xc.unit ? ' ' + xc.unit : '') + ' · ' + fmt(r[colI(d.dv)]) + (yc.unit ? ' ' + yc.unit : ''); }

      /* ------------------------------------------------ the cause line, read from the points drawn */
      function causeLine(){
        var d = ds(), c = cur(), t = typeNow(), L = S.landed[S.at], n = d.rows.length, xn = d.columns[colI(d.iv)].name;
        var parts = [{ t: xn + ' on x', role: 'x' }, { t: EX.kindWord[c.kind], role: 'kind' }];
        if(t !== d.type){ parts.push({ t: EX.wrong[c.id][t], role: (d.alsoAccept || []).indexOf(t) > -1 ? 'meh' : 'bad' }); cause.set(parts); return; }
        parts.push({ t: EX.typeName[t], role: 'type' });
        var landed = L.filter(function(k){ return !S.grow[k] || now() - S.grow[k] > 380; }).length;
        if(landed < n) parts.push({ t: landed + ' of ' + n + ' plotted', role: 'count' });
        else parts.push({ t: trend(), role: 'res' });
        if(landed === n && S.took){ cause.take(EX.takeaway); return; }
        cause.set(parts);
      }
      function trend(){
        var d = ds(), c = cur(), ys = d.rows.map(function(r){ return r[colI(d.dv)]; }), best = ys.indexOf(Math.max.apply(null, ys));
        if(c.kind === 'continuous'){ var xc = d.columns[colI(d.iv)]; return best > 0 && best < ys.length - 1 ? 'peaks near ' + d.rows[best][colI(d.iv)] + ' ' + xc.unit : ys[ys.length - 1] > ys[0] ? 'rises' : 'falls'; }
        if(c.kind === 'categories') return d.rows[best][colI(d.iv)] + ' highest';
        var xs = d.rows.map(function(r){ return r[colI(d.iv)]; }), mx = M.mean(xs), my = M.mean(ys), sxy = 0;
        xs.forEach(function(x, i){ sxy += (x - mx) * (ys[i] - my); });
        return sxy > 0 ? EX.up : EX.down;
      }

      /* ------------------------------------------------ the main control: a row dragged (or tapped) onto the graph */
      function toSvg(e){ var r = svg.getBoundingClientRect(), k = layer.scale(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
      function grabRow(i, e){
        if(S.landed[S.at].indexOf(i) > -1 || S.fly) return;
        hideCue(true);
        var b = rowBtns[i], start = [e.clientX, e.clientY], moved = false;
        try{ b.setPointerCapture(e.pointerId); }catch(x){}
        function mv(ev){
          if(!moved && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) < 6) return;
          if(!moved){ moved = true; b._dragged = true; tourDid('row'); }
          var q = toSvg(ev); S.fly = { k: i, drag: true, x: q[0], y: q[1] }; ev.preventDefault(); kick();
        }
        function up(ev){
          b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
          if(!moved){ b._dragged = true; tourDid('row'); plot(i, null); return; }
          var q = toSvg(ev), R = G.R, onGraph = q[0] >= R.x && q[0] <= R.x + R.w && q[1] >= R.y && q[1] <= R.y + R.h;
          S.fly = null;
          if(ev.type === 'pointercancel' || !onGraph){ back(i, q); return; }
          plot(i, q);
        }
        b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      }
      /* a row let go off the graph floats back to the table */
      var dropNote = document.createElement('p'); dropNote.className = 'gb2-drop'; dropNote.hidden = true; dropNote.setAttribute('aria-hidden', 'true'); layer.el.appendChild(dropNote);
      var dropT = 0;
      function note(t){ var k = layer.scale(), R = G.R; dropNote.textContent = t; dropNote.style.left = ((R.x + R.w / 2) * k) + 'px'; dropNote.style.top = ((R.y + 40) * k) + 'px'; dropNote.hidden = false; clearTimeout(dropT); dropT = setTimeout(function(){ dropNote.hidden = true; }, 2200); }
      function back(i, q){
        var rr = G.rows[i];
        note(EX.dropHere);
        if(K.reduced()){ paint(); say('Row ' + (i + 1) + ' went back to the table. Drop it on the graph paper.'); return; }
        S.fly = { k: i, x0: q[0], y0: q[1], x1: rr.x + rr.w / 2, y1: rr.y + rr.h / 2, t0: now(), dur: 320, back: true };
        kick(); say('Drop the row on the graph paper to plot it.');
      }
      function plot(i, from){
        var L = S.landed[S.at];
        if(L.indexOf(i) > -1 || (S.fly && !S.fly.drag)) return;
        S.took = false;
        var rr = G.rows[i], x0 = from ? from[0] : rr.x + rr.w * 0.5, y0 = from ? from[1] : rr.y + rr.h / 2, x1 = px(i), y1 = py(yOf(i));
        if(G.phone && !from) toGraph();
        if(K.reduced()){ land(i); crossfade(); return; }
        S.fly = { k: i, x0: x0, y0: y0, x1: x1, y1: y1, t0: now(), dur: from ? 300 : 520 };
        kick();
      }
      function land(i){
        var L = S.landed[S.at];
        if(L.indexOf(i) > -1) return;
        L.push(i);
        if(!K.reduced()){ S.grow[i] = now(); if(typeNow() === 'line' && L.length > 1) S.lineAt = now(); }
        if(L.length === ds().rows.length){ S.took = true; }
        say('Row ' + (i + 1) + ' plotted: ' + rowWords(i) + '. ' + L.length + ' of ' + ds().rows.length + ' rows on the graph.');
        paint(); kick();
      }
      function plotRest(){
        var L = S.landed[S.at], left = ds().rows.map(function(r, i){ return i; }).filter(function(i){ return L.indexOf(i) < 0 && !(S.fly && S.fly.k === i); });
        if(!left.length) return;
        if(K.reduced()){ left.forEach(land); crossfade(); return; }
        // one after another, each its own flight
        var j = 0; (function nextOne(){ if(S.mode !== 'explore' || j >= left.length) return; if(S.fly){ setTimeout(nextOne, 60); return; } plot(left[j++], null); setTimeout(nextOne, 260); })();
      }
      function setAs(t){
        S.as[S.at] = t === ds().type ? null : t;
        if(t === 'line' && !K.reduced() && S.landed[S.at].length > 1) S.lineAt = now();
        if(t === 'bar' && !K.reduced()) S.landed[S.at].forEach(function(k){ S.grow[k] = now(); });
        if(K.reduced()) crossfade();
        S.took = S.landed[S.at].length === ds().rows.length && t === ds().type;
        paint(); kick();
        say(t === ds().type ? 'Drawn as a ' + EX.typeName[t] + ', the kind these data call for.' : 'Drawn as a ' + EX.typeName[t] + ': ' + EX.wrong[cur().id][t] + '.');
      }
      function crossfade(){ if(!K.reduced()) return; fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }
      function toGraph(){ var b = G && scene.getBoundingClientRect(), vh = window.innerHeight || 800; if(!b) return; var gy = b.top + (G.R.y + G.R.h) * layer.scale(); if(gy > vh) try{ window.scrollBy({ top: gy - vh + 12, behavior: K.reduced() ? 'auto' : 'smooth' }); }catch(e){} }

      /* one animation loop, running only while something moves */
      var raf = 0;
      function kick(){ if(!raf) raf = requestAnimationFrame(frame); }
      function frame(){
        raf = 0;
        var tn = now(), busy = false;
        if(S.fly && !S.fly.drag){
          if(tn - S.fly.t0 >= S.fly.dur){ var F = S.fly; S.fly = null; if(!F.back) land(F.k); }
          else busy = true;
        }
        if(S.fly && S.fly.drag) busy = false;
        Object.keys(S.grow).forEach(function(k){ if(tn - S.grow[k] > 400) delete S.grow[k]; else busy = true; });
        if(S.lineAt && tn - S.lineAt > 440) S.lineAt = 0; else if(S.lineAt) busy = true;
        paint();
        if(busy && S.mode === 'explore') kick();
      }
      function setSet(id){
        var i = SETS.map(function(s){ return s.id; }).indexOf(id); if(i < 0) return;
        S.at = i; S.fly = null; S.grow = {}; S.lineAt = 0; S.took = S.landed[i].length === ds().rows.length && !S.as[i];
        crossfade(); drawStatic(); refHtml();
      }

      /* ------------------------------------------------ cue and Show me how */
      var cue = K.cue(layer, { key: 'apbio-graph-builder', text: EX.cue, side: 'below', at: function(){ var r = G && G.rows[G.rows.length - 1]; return r ? [r.x + r.w * 0.3, r.y + r.h + 2] : [0, 0]; } });
      function hideCue(used){ if(cue.active()) cue.hide(used); }
      stage.addEventListener('keydown', function(e){ if(/^(Arrow|Enter| )/.test(e.key)) hideCue(true); }, true);
      var tour = K.tour({ key: 'apbio-graph-builder', label: 'Show me how', steps: [
        { id: 'row', text: 'Drag a row of the table onto the graph paper, or tap it. It lands where its numbers put it.', target: function(){ return rowBtns[0]; } },
        { id: 'as', text: 'Draw the same points as another kind of graph, and read what it gets wrong.', target: function(){ return asBtns.bar; } },
        { id: 'rest', text: 'Plot the rest puts every row on the graph at once.', target: function(){ return restB.hidden ? rowBtns[1] : restB; } }] });
      function tourDid(id){ if(tour.active()) tour.did(id); }
      function startTour(){ hideCue(false); if(S.mode !== 'explore' && ctx.studio && ctx.studio.kit2) ctx.studio.kit2.go('explore'); setTimeout(function(){ tour.start(true); }, 60); }

      /* ------------------------------------------------ "?" */
      var ref = document.createElement('div'); ref.className = 'ls-sec gb2-ref';
      function refHtml(){
        var d = ds();
        var cols = d.columns.map(function(c){ return esc(lab(c)); }); if(d.err) cols.push('±2 SE');
        ref.innerHTML = '<p class="gb2-howref"><button type="button" class="tk2-how" data-how>Show me how</button> to use it, step by step.</p>' +
          '<h3 class="ls-title-l">Which graph for ' + esc(cur().label.toLowerCase()) + '</h3><ul class="gb2-why">' + ['line', 'bar', 'scatter'].map(function(t){ return '<li><b>' + esc(EX.typeName[t].charAt(0).toUpperCase() + EX.typeName[t].slice(1)) + (t === d.type ? ' (the best choice)' : '') + ':</b> ' + esc(d.typeWhy[t]) + '</li>'; }).join('') + '</ul>' +
          T.dataTable(cols, d.rows.map(function(r, i){ var row = r.map(function(v){ return esc(typeof v === 'number' ? fmt(v) : v); }); if(d.err) row.push(fmt(d.err[i])); return row; }), esc(d.caption)) +
          '<p class="bt-small">' + d.text.replace(/<\/?p>/g, '') + ' The graph paper uses the scale a full-credit graph could use: y from ' + fmt(d.scale.y.min) + ' to ' + fmt(d.scale.y.max) + ' in steps of ' + fmt(d.scale.y.interval) + (d.scale.x ? ', x from ' + fmt(d.scale.x.min) + ' to ' + fmt(d.scale.x.max) + ' in steps of ' + fmt(d.scale.x.interval) : '') + '.</p>' +
          '<h3 class="ls-title-l">What a full-credit graph needs</h3>' + data.howItWorks + '<p class="bt-small">' + esc(EX.refNote) + '</p>';
      }
      ref.addEventListener('click', function(e){ var b = e.target.closest('[data-how]'); if(!b) return; if(ctx.studio) ctx.studio.close(); startTour(); });

      /* =============================================== Test yourself: Plot the data (the old graded steps) */
      var PL = plotPart();
      function plotPart(){
        var pStage = document.createElement('div'); pStage.className = 'gb2p';
        var pDock = document.createElement('div'); pDock.className = 'gb2p-dock';
        var pWhy = document.createElement('div'); pWhy.className = 'ls-sec gb2p-why';
        var gid = T.nid('gb'), G2 = M.graph, dset, st, checked, genN = 0, genSeed = 1 + Math.floor(Math.random() * 99999), started = false;
        var OPTS = data.datasets.map(function(x){ return { value: x.id, label: x.title }; }).concat([{ value: 'new', label: 'A new data set (different every time)' }]);
        pDock.innerHTML = '<div class="gb2p-pick"></div><form class="gb2p-steps" novalidate><div class="gb2p-body"></div><div class="bt-actions gb2p-act"><button type="submit" class="btn-press sm">Check my graph</button></div></form>';
        var pick = T.choiceSelect({ label: 'Data set', options: OPTS, value: data.datasets[0].id, onChange: function(v){ load(v); } });
        pDock.querySelector('.gb2p-pick').appendChild(pick.el);
        var form = pDock.querySelector('form'), body = form.querySelector('.gb2p-body');
        form.addEventListener('submit', function(e){ e.preventDefault(); check(); });
        pStage.innerHTML = '<div class="gb2p-data"></div><div class="gb2p-grid"></div><p class="bt-small gb2p-note"></p><p class="tk2-sr gb2p-say" role="status" aria-live="polite"></p>';
        var stepper = null;
        function col(id){ return dset.columns.filter(function(c){ return c.id === id; })[0]; }
        function colIndex(id){ for(var i = 0; i < dset.columns.length; i++) if(dset.columns[i].id === id) return i; return -1; }
        function isNum(id){ var i = colIndex(id); return i > -1 && dset.rows.every(function(r){ return typeof r[i] === 'number'; }); }
        function labelOf(c, unit){ return c.name + (unit ? ' (' + unit + ')' : ''); }
        function labelOptions(){
          var out = [];
          dset.columns.forEach(function(c){
            if(c.unit) out.push({ value: c.id + '|' + c.unit, label: labelOf(c, c.unit) });
            out.push({ value: c.id + '|', label: labelOf(c, '') });
            (c.wrongUnits || []).forEach(function(u){ out.push({ value: c.id + '|' + u, label: labelOf(c, u) }); });
          });
          return out.sort(function(a, b){ return a.label < b.label ? -1 : 1; });
        }
        function num(v){ return v === '' || v == null ? NaN : window.ApBioQuestions.parseNumber(v); }
        function newSet(){
          var r = M.rng(genSeed + 7919 * genN); genN++;
          var t = r.pick(data.templates.filter(function(x){ return !dset || 'gen-' + x.id !== dset.id; }));
          return P.graphData(r, t);
        }
        function load(id){
          dset = id === 'new' ? newSet() : data.datasets.filter(function(d){ return d.id === id; })[0];
          pick.el.querySelector('select').value = id === 'new' ? 'new' : id;
          checked = false;
          st = { type: '', just: -1, x: '', y: '', xl: '', yl: '', xs: { min: '', max: '', interval: '' }, ys: { min: '', max: '', interval: '' }, pts: dset.rows.map(function(){ return { x: null, y: null, e: null }; }), active: 0 };
          var cols = dset.columns.map(function(c){ return esc(labelOf(c, c.unit)); });
          if(dset.err) cols.push('±2 SE (' + esc(col(dset.dv).unit) + ')');
          pStage.querySelector('.gb2p-data').innerHTML = T.dataTable(cols, dset.rows.map(function(r, i){ var row = r.map(function(v){ return esc(typeof v === 'number' ? String(v) : v); }); if(dset.err) row.push(String(dset.err[i])); return row; }), esc(dset.caption));
          renderForm();
          pWhy.innerHTML = '';
          if(ctx.studio){ ctx.studio.done(false, 'quiz'); if(S.mode === 'plot') ctx.studio.task(task(), 'quiz'); }
        }
        function task(){ return { kicker: dset.gen ? 'New data set' : 'Plot the data', title: '<span class="bt-tt-long">' + esc(dset.text.replace(/<[^>]+>/g, '')) + '</span>', todo: 'Answer one step at a time, then check your graph.' }; }
        function radios(name, legend, opts, sel){
          return '<fieldset class="bt-part bt-part-choice"><legend>' + legend + '</legend>' + opts.map(function(o, i){
            var id = gid + '-' + name + '-' + i;
            return '<div class="bt-radio"><input type="radio" name="' + gid + '-' + name + '" id="' + id + '" value="' + esc(o.value) + '"' + (String(o.value) === String(sel) ? ' checked' : '') + '><label for="' + id + '">' + esc(o.label) + '</label></div>';
          }).join('') + '</fieldset>';
        }
        function sel(name, label, opts, value){
          var id = gid + '-' + name;
          return '<div class="bt-ctl bt-field"><label for="' + id + '">' + label + '</label><select id="' + id + '" data-f="' + name + '"><option value="">Choose…</option>' +
            opts.map(function(o){ return '<option value="' + esc(o.value) + '"' + (o.value === value ? ' selected' : '') + '>' + esc(o.label) + '</option>'; }).join('') + '</select></div>';
        }
        function numIn(axis, k, label){
          var id = gid + '-' + axis + k;
          return '<div class="gb-num"><label for="' + id + '">' + label + '</label><input type="text" inputmode="decimal" id="' + id + '" data-ax="' + axis + '" data-k="' + k + '" value="' + esc(st[axis][k]) + '" autocomplete="off"></div>';
        }
        function renderForm(){
          var colOpts = dset.columns.map(function(c){ return { value: c.id, label: c.name }; });
          body.innerHTML =
            '<div class="gb-step">' + radios('type', 'Which kind of graph fits these data?', data.types.map(function(t){ return { value: t.id, label: t.name }; }), st.type) + '</div>' +
            '<div class="gb-step">' + radios('just', 'Why does that kind fit?', data.justifications.map(function(j, i){ return { value: i, label: j }; }), st.just) + '</div>' +
            '<div class="gb-step"><h3 class="bt-sec-h">Variables on the axes</h3><div class="gb-row">' + sel('x', 'x-axis (horizontal)', colOpts, st.x) + sel('y', 'y-axis (vertical)', colOpts, st.y) + '</div></div>' +
            '<div class="gb-step"><h3 class="bt-sec-h">Axis labels</h3><div class="gb-row">' + sel('xl', 'x-axis label', labelOptions(), st.xl) + sel('yl', 'y-axis label', labelOptions(), st.yl) + '</div></div>' +
            '<div class="gb-step"><h3 class="bt-sec-h">Scale</h3><div class="gb-row">' +
              '<fieldset class="gb-axisset gb-xs"><legend>x-axis scale</legend><div class="gb-row">' + numIn('xs', 'min', 'Minimum') + numIn('xs', 'max', 'Maximum') + numIn('xs', 'interval', 'Interval') + '</div></fieldset>' +
              '<fieldset class="gb-axisset"><legend>y-axis scale</legend><div class="gb-row">' + numIn('ys', 'min', 'Minimum') + numIn('ys', 'max', 'Maximum') + numIn('ys', 'interval', 'Interval') + '</div></fieldset></div>' +
              '<p class="bt-hint gb-barnote" hidden>A bar graph’s x-axis shows categories, so it needs no number scale.</p></div>' +
            '<div class="gb-step"><h3 class="bt-sec-h">Plot the data</h3><p class="bt-hint">Tap the graph to place the point chosen below, type each value, use −/+ (one grid step), or focus a plotted point and use the arrow keys.</p>' +
              '<div class="gb-place"></div><div class="gb-table"></div></div>';
          body.querySelectorAll('input[name="' + gid + '-type"]').forEach(function(r){ r.addEventListener('change', function(){ st.type = r.value; refresh(); }); });
          body.querySelectorAll('input[name="' + gid + '-just"]').forEach(function(r){ r.addEventListener('change', function(){ st.just = +r.value; }); });
          body.querySelectorAll('select[data-f]').forEach(function(s){ s.addEventListener('change', function(){ st[s.getAttribute('data-f')] = s.value; refresh(); }); });
          body.querySelectorAll('input[data-ax]').forEach(function(i){ i.addEventListener('input', function(){ st[i.getAttribute('data-ax')][i.getAttribute('data-k')] = i.value; drawGrid(); }); });
          if(!stepper && window.LevlStudio && window.LevlStudio.stepper) stepper = window.LevlStudio.stepper(form, { items: '.gb2p-body > .gb-step', submit: ':scope > .gb2p-act' });
          else if(stepper){ stepper.go ? stepper.go(0) : stepper.refresh(); }
          refresh();
        }
        function bar(){ return st.type === 'bar'; }
        function scaleOf(a){ var s = st[a], o = { min: num(s.min), max: num(s.max), interval: num(s.interval) }; o.ok = isFinite(o.min) && isFinite(o.max) && isFinite(o.interval) && o.max > o.min && o.interval > 0 && (o.max - o.min) / o.interval <= 60; return o; }
        function minor(sc){ return sc.ok ? G2.minorStep(sc.interval) : 1; }
        function xVals(){ var i = colIndex(st.x); return dset.rows.map(function(r){ return r[i]; }); }
        function yVals(){ var i = colIndex(st.y); return dset.rows.map(function(r){ return r[i]; }); }
        function pointName(k){ var xi = colIndex(st.x || dset.iv), v = dset.rows[k][xi]; var c = col(st.x || dset.iv); return 'Point ' + (k + 1) + ' (' + (typeof v === 'number' ? v + (c.unit ? ' ' + c.unit : '') : v) + ')'; }
        function refresh(){
          body.querySelector('.gb-xs').hidden = bar();
          body.querySelector('.gb-barnote').hidden = !bar();
          drawPlaceSelect(); drawTable(); drawGrid();
        }
        function drawPlaceSelect(){
          body.querySelector('.gb-place').innerHTML = '<div class="bt-ctl bt-field"><label for="' + gid + '-act">Point to place with a tap</label><select id="' + gid + '-act">' +
            dset.rows.map(function(r, k){ return '<option value="' + k + '"' + (k === st.active ? ' selected' : '') + '>' + esc(pointName(k)) + (st.pts[k].y == null ? ' (not placed)' : '') + '</option>'; }).join('') + '</select></div>';
          body.querySelector('#' + gid + '-act').addEventListener('change', function(){ st.active = +this.value; drawGrid(); });
        }
        function adj(k, f, label, val, colName){
          var id = gid + '-p' + k + f;
          return '<td' + (colName ? ' data-col="' + esc(colName) + '"' : '') + '><span class="gb-adj"><button type="button" data-k="' + k + '" data-f="' + f + '" data-d="-1" aria-label="Decrease ' + esc(label) + '">−</button>' +
            '<input type="text" inputmode="decimal" id="' + id + '" data-k="' + k + '" data-f="' + f + '" value="' + (val == null ? '' : esc(String(M.round(val, 6)))) + '" aria-label="' + esc(label) + '">' +
            '<button type="button" data-k="' + k + '" data-f="' + f + '" data-d="1" aria-label="Increase ' + esc(label) + '">+</button></span></td>';
        }
        function drawTable(){
          var xl = st.x ? col(st.x).name : 'x', yl = st.y ? col(st.y).name : 'y';
          var headH = '<th scope="col">Point</th>' + (bar() ? '' : '<th scope="col">x: ' + esc(xl) + '</th>') + '<th scope="col">' + (bar() ? 'Bar height: ' : 'y: ') + esc(yl) + '</th>' + (dset.err ? '<th scope="col">Error bar ±</th>' : '');
          body.querySelector('.gb-table').innerHTML = '<div class="table-wrap" tabindex="0" role="region" aria-label="Points to plot"><table class="gb-pts"><thead><tr>' + headH + '</tr></thead><tbody>' +
            dset.rows.map(function(r, k){ var q = st.pts[k], nm = pointName(k);
              return '<tr><th scope="row">' + esc(nm) + '</th>' + (bar() ? '' : adj(k, 'x', nm + ' x value', q.x, 'x')) + adj(k, 'y', nm + (bar() ? ' bar height' : ' y value'), q.y, bar() ? 'height' : 'y') + (dset.err ? adj(k, 'e', nm + ' error bar size', q.e, '± error') : '') + '</tr>';
            }).join('') + '</tbody></table></div>';
          body.querySelectorAll('.gb-pts input').forEach(function(i){
            i.addEventListener('change', function(){ var k = +i.getAttribute('data-k'), f = i.getAttribute('data-f'), v = num(i.value); st.pts[k][f] = isFinite(v) ? v : null; drawGrid(); drawPlaceSelect(); });
          });
          body.querySelectorAll('.gb-pts button').forEach(function(b){
            b.addEventListener('click', function(){
              var k = +b.getAttribute('data-k'), f = b.getAttribute('data-f'), dd = +b.getAttribute('data-d');
              var sc = scaleOf(f === 'x' ? 'xs' : 'ys'), stp = minor(sc), q = st.pts[k];
              var c0 = q[f] == null ? (f === 'e' ? 0 : sc.ok ? sc.min : 0) : q[f];
              q[f] = M.round(Math.max(f === 'e' ? 0 : -Infinity, c0 + dd * stp), 6);
              body.querySelector('#' + gid + '-p' + k + f).value = String(q[f]);
              drawGrid(); drawPlaceSelect();
              psay(pointName(k) + ': ' + (f === 'x' ? 'x' : f === 'y' ? (bar() ? 'height' : 'y') : 'error bar ±') + ' ' + q[f] + '.');
            });
          });
        }
        function psay(t){ pStage.querySelector('.gb2p-say').textContent = t; }
        var W = 560, H = 380, Lm = 70, Rm = 16, TOP = 16, Bm = 62, pw = W - Lm - Rm, ph = H - TOP - Bm;
        function drawGrid(){
          var nar = (pStage.clientWidth || 600) < 520;
          W = nar ? 400 : 560; H = nar ? 330 : 380; Lm = nar ? 58 : 70; pw = W - Lm - Rm; ph = H - TOP - Bm;
          var host = pStage.querySelector('.gb2p-grid'), ys = scaleOf('ys'), xs = scaleOf('xs');
          var why = !st.y ? (st.type ? 'Choose the y-axis variable (the axes step).' : 'Your graph builds here as you answer each step.') : !isNum(st.y) ? 'The y-axis variable has categories, not numbers. Put a number variable on the y-axis.' :
            !ys.ok ? 'Enter a y-axis minimum, maximum and interval: the grid redraws as you type.' :
            !bar() && (!st.x || !isNum(st.x)) ? (st.x ? 'This x-axis variable has categories, not numbers, so it cannot go on a number scale. A bar graph shows categories.' : 'Choose the x-axis variable.') :
            !bar() && !xs.ok ? 'Enter an x-axis minimum, maximum and interval: the grid redraws as you type.' : '';
          var ghostY = !ys.ok, ghostX = !bar() && !xs.ok;
          if(ghostY) ys = { min: 0, max: 10, interval: 2, ok: true };
          if(ghostX) xs = { min: 0, max: 10, interval: 2, ok: true };
          var ghost = ghostY || ghostX || !!why;
          pStage.querySelector('.gb2p-note').textContent = why ? why + (st.y ? ' Points appear once the axes are set.' : '') : '';
          var sy = function(v){ return TOP + ph - (v - ys.min) / (ys.max - ys.min) * ph; };
          var n = dset.rows.length, sx = bar() ? function(k){ return Lm + pw * (k + 0.5) / n; } : function(v){ return Lm + (v - xs.min) / (xs.max - xs.min) * pw; };
          var p = [], my = minor(ys), mx = minor(xs), v;
          p.push('<rect class="gb2-gridbg" x="' + Lm + '" y="' + TOP + '" width="' + pw + '" height="' + ph + '"/>');
          for(v = ys.min; v <= ys.max + 1e-9; v += my) p.push('<line class="gb2-minor" x1="' + Lm + '" x2="' + (Lm + pw) + '" y1="' + sy(v).toFixed(1) + '" y2="' + sy(v).toFixed(1) + '"/>');
          if(!bar()) for(v = xs.min; v <= xs.max + 1e-9; v += mx) p.push('<line class="gb2-minor" y1="' + TOP + '" y2="' + (TOP + ph) + '" x1="' + sx(v).toFixed(1) + '" x2="' + sx(v).toFixed(1) + '"/>');
          for(v = ys.min; v <= ys.max + 1e-9; v += ys.interval) p.push('<line class="gb2-major" x1="' + Lm + '" x2="' + (Lm + pw) + '" y1="' + sy(v).toFixed(1) + '" y2="' + sy(v).toFixed(1) + '"/>' + (ghostY ? '' : '<text class="gb2-tick" x="' + (Lm - 6) + '" y="' + (sy(v) + 4).toFixed(1) + '" text-anchor="end">' + fmt(v) + '</text>'));
          if(!bar()){ var nt = Math.round((xs.max - xs.min) / xs.interval), ev = nt > (nar ? 8 : 12) ? 2 : 1, i3 = 0; for(v = xs.min; v <= xs.max + 1e-9; v += xs.interval, i3++) p.push('<line class="gb2-major" y1="' + TOP + '" y2="' + (TOP + ph) + '" x1="' + sx(v).toFixed(1) + '" x2="' + sx(v).toFixed(1) + '"/>' + (ghostX || i3 % ev ? '' : '<text class="gb2-tick" x="' + sx(v).toFixed(1) + '" y="' + (TOP + ph + 20) + '" text-anchor="middle">' + fmt(v) + '</text>')); }
          else { var xi = colIndex(st.x || dset.iv); dset.rows.forEach(function(r, k){ p.push('<text class="gb2-tick" x="' + sx(k).toFixed(1) + '" y="' + (TOP + ph + 17) + '" text-anchor="middle">' + esc(r[xi]) + '</text>'); }); }
          var zeroY = ys.min <= 0 && ys.max >= 0 ? sy(0) : TOP + ph;
          p.push('<line class="gb2-axis" x1="' + Lm + '" x2="' + (Lm + pw) + '" y1="' + zeroY.toFixed(1) + '" y2="' + zeroY.toFixed(1) + '"/><line class="gb2-axis" x1="' + Lm + '" x2="' + Lm + '" y1="' + TOP + '" y2="' + (TOP + ph) + '"/>');
          p.push('<rect class="hit" x="' + Lm + '" y="' + TOP + '" width="' + pw + '" height="' + ph + '" fill="transparent"/>');
          var placed = [];
          if(!ghost) st.pts.forEach(function(q, k){ if(q.y != null && (bar() || q.x != null)) placed.push(k); });
          if(st.type === 'line' && placed.length > 1){
            var ord = placed.slice().sort(function(a, b){ return st.pts[a].x - st.pts[b].x; });
            p.push('<polyline class="gb2-line" points="' + ord.map(function(k){ return sx(st.pts[k].x).toFixed(1) + ',' + sy(st.pts[k].y).toFixed(1); }).join(' ') + '"/>');
          }
          placed.forEach(function(k){
            var q = st.pts[k], cx = bar() ? sx(k) : sx(q.x), cy = sy(q.y), on = k === st.active ? ' is-active' : '';
            if(bar()){
              var bw = Math.min(64, pw / n * 0.55);
              p.push('<rect class="gb2-bar' + on + '" data-k="' + k + '" tabindex="0" role="slider" aria-orientation="vertical" aria-valuemin="' + ys.min + '" aria-valuemax="' + ys.max + '" aria-valuenow="' + q.y + '" aria-valuetext="' + esc(pointName(k) + ' bar height ' + q.y) + '" aria-label="' + esc(pointName(k) + ' bar') + '" x="' + (cx - bw / 2).toFixed(1) + '" y="' + Math.min(cy, zeroY).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.abs(zeroY - cy).toFixed(1) + '"/>');
            }
            if(q.e) p.push('<path class="gb2-err" d="M' + cx.toFixed(1) + ' ' + sy(q.y + q.e).toFixed(1) + 'V' + sy(q.y - q.e).toFixed(1) + 'M' + (cx - 6).toFixed(1) + ' ' + sy(q.y + q.e).toFixed(1) + 'h12M' + (cx - 6).toFixed(1) + ' ' + sy(q.y - q.e).toFixed(1) + 'h12"/>');
            if(!bar()) p.push('<circle class="gb2-pt' + on + '" data-k="' + k + '" tabindex="0" role="button" aria-roledescription="movable point" aria-label="' + esc(pointName(k) + ': x ' + q.x + ', y ' + q.y + '. Arrow keys move it.') + '" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="7"/>');
          });
          var xl = st.xl ? st.xl.split('|') : null, yl = st.yl ? st.yl.split('|') : null;
          p.push('<text class="gb2-axname is-x' + (xl ? '' : ' is-ph') + '" x="' + (Lm + pw / 2) + '" y="' + (H - 12) + '" text-anchor="middle">' + esc(xl ? labelOf(col(xl[0]), xl[1]) : st.x ? col(st.x).name + ': choose a label' : 'x-axis') + '</text>');
          p.push('<text class="gb2-axname' + (yl ? '' : ' is-ph') + '" transform="translate(16 ' + (TOP + ph / 2) + ') rotate(-90)" text-anchor="middle">' + esc(yl ? labelOf(col(yl[0]), yl[1]) : st.y ? col(st.y).name + ': label?' : 'y-axis') + '</text>');
          var label = 'Your graph: ' + (st.type ? st.type + ' graph' : 'graph') + ' with ' + placed.length + ' of ' + n + ' points plotted. The table in the side panel lists every point’s values.';
          host.innerHTML = '<svg class="gb2p-svg' + (ghost ? ' is-ghost' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' + esc(label) + '">' + p.join('') + '</svg>';
          var svg2 = host.querySelector('svg');
          svg2.addEventListener('click', function(e){
            var t = e.target;
            if(t.hasAttribute && t.hasAttribute('data-k')){ st.active = +t.getAttribute('data-k'); drawPlaceSelect(); drawGrid(); return; }
            var r = svg2.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
            if(x < Lm - 4 || x > Lm + pw + 4 || y < TOP - 4 || y > TOP + ph + 4) return;
            if(ghost){ psay(why || 'Set the axes first.'); pStage.querySelector('.gb2p-note').classList.add('is-flash'); setTimeout(function(){ pStage.querySelector('.gb2p-note').classList.remove('is-flash'); }, 600); return; }
            var k = st.active, q = st.pts[k];
            q.y = snap(ys.min + (TOP + ph - y) / ph * (ys.max - ys.min), ys.min, my);
            if(!bar()) q.x = snap(xs.min + (x - Lm) / pw * (xs.max - xs.min), xs.min, mx);
            psay(pointName(k) + ' placed at ' + (bar() ? 'height ' + q.y : 'x ' + q.x + ', y ' + q.y) + '.');
            var nxt = st.pts.findIndex(function(o, j){ return j > k && o.y == null; });
            if(nxt > -1) st.active = nxt;
            drawTable(); drawPlaceSelect(); drawGrid();
          });
          svg2.querySelectorAll('[data-k]').forEach(function(elk){
            elk.addEventListener('keydown', function(e){
              var k = +elk.getAttribute('data-k'), q = st.pts[k], dx = 0, dy = 0;
              if(e.key === 'ArrowUp') dy = 1; else if(e.key === 'ArrowDown') dy = -1;
              else if(e.key === 'ArrowRight' && !bar()) dx = 1; else if(e.key === 'ArrowLeft' && !bar()) dx = -1;
              else if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); st.active = k; drawPlaceSelect(); drawGrid(); focusPt(k); return; }
              else return;
              e.preventDefault();
              if(dy) q.y = M.round(q.y + dy * (e.shiftKey ? ys.interval : my), 6);
              if(dx) q.x = M.round(q.x + dx * (e.shiftKey ? xs.interval : mx), 6);
              st.active = k;
              drawTable(); drawPlaceSelect(); drawGrid(); focusPt(k);
              psay(pointName(k) + ': ' + (bar() ? 'height ' + q.y : 'x ' + q.x + ', y ' + q.y) + '.');
            });
          });
        }
        function focusPt(k){ var e2 = pStage.querySelector('.gb2p-grid [data-k="' + k + '"]'); if(e2) e2.focus(); }
        function snap(v, origin, step){ return M.round(origin + Math.round((v - origin) / step) * step, 6); }
        function check(){
          var out = [], items = [], ys = scaleOf('ys'), xs = scaleOf('xs');
          function add(key, ok, msg){ out.push({ ok: ok, msg: msg }); items.push({ id: SLUG + ':' + dset.id + ':' + key, correct: ok, topic: dset.topic, practice: '4.A', level: 'apply', diff: 2, group: key }); }
          var typeOk = st.type === dset.type || (dset.alsoAccept || []).indexOf(st.type) > -1;
          add('type', typeOk, st.type ? (st.type === dset.type ? 'Graph type: right. ' : typeOk ? 'Graph type: accepted. ' : 'Graph type: not the best choice. ') + dset.typeWhy[st.type] : 'Graph type: choose a type. ' + dset.typeWhy[dset.type]);
          add('justify', st.just === dset.justify.correct, st.just < 0 ? 'Reason: choose why that type fits.' : (st.just === dset.justify.correct ? 'Reason: right. ' : 'Reason: not quite. ') + dset.justify.why[st.just]);
          var axOk = st.x === dset.iv && st.y === dset.dv;
          add('axes', axOk, axOk ? 'Axes: right. The ' + (dset.type === 'scatter' ? 'explanatory variable' : 'independent variable') + ', ' + col(dset.iv).name.toLowerCase() + ', is on the x-axis and ' + col(dset.dv).name.toLowerCase() + ' is on the y-axis.'
            : !st.x || !st.y ? 'Axes: choose a variable for each axis.' : st.x === st.y ? 'Axes: put two different variables on the axes.'
            : 'Axes: put ' + (dset.type === 'scatter' ? 'the variable that explains or predicts the other' : 'the independent variable, the one the investigator chose') + ' (' + col(dset.iv).name.toLowerCase() + ') on the x-axis and ' + col(dset.dv).name.toLowerCase() + ' on the y-axis.');
          function labelMsg(axis, chosen, onAxis){
            if(!chosen) return { ok: false, msg: 'Choose ' + (axis === 'x' ? 'an' : 'a') + ' ' + axis + '-axis label.' };
            var parts = chosen.split('|'), c = col(onAxis || '');
            if(!c) return { ok: false, msg: 'Choose the ' + axis + '-axis variable first.' };
            if(parts[0] !== c.id) return { ok: false, msg: 'The ' + axis + '-axis label names ' + col(parts[0]).name.toLowerCase() + ', but the axis shows ' + c.name.toLowerCase() + '.' };
            if(c.unit && !parts[1]) return { ok: false, msg: 'The ' + axis + '-axis label has no units. Write them in parentheses: ' + labelOf(c, c.unit) + '.' };
            if(parts[1] !== (c.unit || '')) return { ok: false, msg: c.unit ? 'The ' + axis + '-axis label has the wrong unit: the data are in ' + c.unit + ', so write ' + labelOf(c, c.unit) + '.' : 'The ' + axis + '-axis label has a unit, but ' + c.name.toLowerCase() + ' has none: write ' + c.name + '.' };
            return { ok: true, msg: 'The ' + axis + '-axis label is right: ' + labelOf(c, c.unit) + '.' };
          }
          var lx = labelMsg('x', st.xl, st.x), ly = labelMsg('y', st.yl, st.y);
          add('labels', lx.ok && ly.ok, 'Labels: ' + lx.msg + ' ' + ly.msg);
          var sc = [];
          var yv = yVals().filter(function(v){ return typeof v === 'number'; }), errs = dset.err || [];
          var yAll = yv.concat(dset.err && st.y === dset.dv ? yv.map(function(v, i){ return v + errs[i]; }).concat(yv.map(function(v, i){ return v - errs[i]; })) : []);
          if(st.y && isNum(st.y)) sc = sc.concat(G2.checkScale({ min: num(st.ys.min), max: num(st.ys.max), interval: num(st.ys.interval) }, yAll, { name: 'y-axis', bar: st.type === 'bar' }));
          else sc.push({ ok: false, msg: 'Put a number variable on the y-axis before setting its scale.' });
          if(!bar()){
            if(st.x && isNum(st.x)) sc = sc.concat(G2.checkScale({ min: num(st.xs.min), max: num(st.xs.max), interval: num(st.xs.interval) }, xVals(), { name: 'x-axis' }));
            else sc.push({ ok: false, msg: 'The x-axis variable needs to be a number variable for a ' + (st.type || 'line') + ' graph.' });
          }
          var bad = sc.filter(function(x){ return !x.ok; });
          add('scale', !bad.length, bad.length ? 'Scale: ' + bad.map(function(x){ return x.msg; }).join(' ') : 'Scale: every check passed (even steps, easy interval, every value fits, sensible start, the data use most of the grid).');
          var xi = colIndex(st.x), yi = colIndex(st.y), wrong = [], missing = [];
          var tx = minor(xs) / 2 + 1e-9, ty = minor(ys) / 2 + 1e-9;
          dset.rows.forEach(function(r, k){
            var q = st.pts[k];
            if(q.y == null || (!bar() && q.x == null)){ missing.push(k + 1); return; }
            var okY = yi > -1 && typeof r[yi] === 'number' && Math.abs(q.y - r[yi]) <= ty;
            var okX = bar() || (xi > -1 && typeof r[xi] === 'number' && Math.abs(q.x - r[xi]) <= tx);
            if(!(okX && okY)) wrong.push('point ' + (k + 1) + ' should be at ' + (bar() ? 'height ' + r[yi] : 'x = ' + r[xi] + ', y = ' + r[yi]) + ' (you have ' + (bar() ? q.y : q.x + ', ' + q.y) + ')');
          });
          add('points', !missing.length && !wrong.length && xi > -1 && yi > -1, missing.length ? 'Points: not placed yet: point' + (missing.length > 1 ? 's ' : ' ') + missing.join(', ') + '.' : wrong.length ? 'Points: ' + wrong.join('; ') + '. A point counts when it is within half a grid step.' : 'Points: every point is where the data put it.');
          if(dset.err){
            var ew = [];
            dset.err.forEach(function(e, k){ var q = st.pts[k], qe = q.e == null && e === 0 ? 0 : q.e; /* a reading of 0 at its floor has no spread: no bar is right */ if(qe == null || Math.abs(qe - e) > ty) ew.push('point ' + (k + 1) + ' needs ±' + e + (q.e == null ? ' (none drawn)' : ' (you have ±' + q.e + ')')); });
            add('error-bars', !ew.length, ew.length ? 'Error bars: ' + ew.join('; ') + '. Each bar reaches 2 SE above and below its mean, as the table gives.' : 'Error bars: all ±2 SE bars are right.');
          }
          var right = out.filter(function(o){ return o.ok; }).length, all = right === out.length;
          pWhy.innerHTML = '<h3 class="ls-title-l">How your graph did</h3><p><b>' + right + ' of ' + out.length + ' criteria met.</b>' + (checked ? ' (Only your first check is recorded.)' : '') + '</p><ul class="gb2p-fb">' + out.map(function(o){ return '<li class="' + (o.ok ? 'ok' : 'no') + '"><span class="bio-mark ' + (o.ok ? 'ok">Met' : 'no">Fix') + '</span> ' + esc(o.msg) + '</li>'; }).join('') + '</ul>' + T.report(SLUG + ':' + dset.id);
          if(!checked){ T.record(SLUG, items); T.event('apbio-graph-check', { tool: SLUG, set: dset.id, correct: right, total: out.length }); }
          checked = true;
          if(ctx.studio){
            ctx.studio.task(null, 'quiz');
            ctx.studio.done({ kicker: all ? 'Solved' : 'Checked', tone: all ? 'good' : 'bad', title: esc(right + ' of ' + out.length + ' criteria met.'), text: all ? 'This graph earns full credit.' : 'What to fix is in the full explanation.',
              next: { label: 'Next data set', onClick: nextSet },
              links: [{ label: 'Full explanation', open: 'why' }, { label: all ? 'Review your graph' : 'Fix your graph', onClick: function(){ ctx.studio.done(false, 'quiz'); ctx.studio.task(task(), 'quiz'); } }].concat(lessonLink(dset.topic)) }, 'quiz');
          }
        }
        function nextSet(){
          var i = data.datasets.map(function(x){ return x.id; }).indexOf(dset.id);
          load(i > -1 && i < data.datasets.length - 1 ? data.datasets[i + 1].id : 'new');
        }
        function start(id){ if(!started){ started = true; load(id || data.datasets[0].id); } }
        return { stage: pStage, dock: pDock, why: pWhy, start: start, load: load, task: function(){ return dset ? task() : null; }, redraw: function(){ if(dset) drawGrid(); }, cur: function(){ return dset; }, st: function(){ return st; } };
      }
      if(ctx.studio) ctx.studio.add('why', PL.why, { mode: 'quiz' });

      /* =============================================== Test yourself: Which graph? (kind gtype) */
      function gtStage(host, s){
        var x = s.input, a = s.answers || {}, done = s.phase === 'checked', sol = s.sol;
        var W = Math.max(300, Math.min(760, Math.floor(host.clientWidth || (host.parentNode && host.parentNode.clientWidth) || 560) - 20)), H = Math.round(clamp(W * 0.56, 250, 420));
        var xi = done ? sol.parts[0].correct : a.x, ti = done ? sol.parts[1].correct : a.type;
        var xName = xi == null ? 'x-axis' : x.order[xi], yName = xi == null ? 'y-axis' : x.order[1 - xi], kind = ti == null ? null : ['line', 'bar', 'scatter'][ti];
        var L = 60, T0 = 16, pw = W - L - 18, ph = H - T0 - 52, out = [];
        out.push('<rect class="gb2-page is-graph" x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10"/><rect class="gb2-gridbg" x="' + L + '" y="' + T0 + '" width="' + pw + '" height="' + ph + '"/>');
        for(var i = 0; i <= 20; i++){ var gx = L + pw * i / 20; out.push('<line class="gb2-' + (i % 5 ? 'minor' : 'major') + '" x1="' + n1(gx) + '" x2="' + n1(gx) + '" y1="' + T0 + '" y2="' + (T0 + ph) + '"/>'); }
        for(var j = 0; j <= 12; j++){ var gy = T0 + ph * j / 12; out.push('<line class="gb2-' + (j % 4 ? 'minor' : 'major') + '" y1="' + n1(gy) + '" y2="' + n1(gy) + '" x1="' + L + '" x2="' + (L + pw) + '"/>'); }
        out.push('<line class="gb2-axis" x1="' + L + '" x2="' + (L + pw) + '" y1="' + (T0 + ph) + '" y2="' + (T0 + ph) + '"/><line class="gb2-axis" x1="' + L + '" x2="' + L + '" y1="' + T0 + '" y2="' + (T0 + ph) + '"/>');
        var shape = x.type === 'line' ? [0.2, 0.42, 0.66, 0.8, 0.86, 0.88] : x.type === 'bar' ? [0.7, 0.4, 0.85, 0.3] : null;
        if(kind){
          var cls = done ? ' is-right' : '';
          var vals = shape || [0.3, 0.42, 0.38, 0.55, 0.5, 0.66, 0.62, 0.78, 0.72], n = vals.length;
          var ptsX = vals.map(function(v, k){ return x.type === 'scatter' ? L + pw * (0.08 + 0.84 * ((k * 37) % n) / (n - 1)) : L + pw * (k + 0.5) / n; }), ptsY = vals.map(function(v, k){ return T0 + ph * (1 - (x.type === 'scatter' ? 0.2 + 0.65 * ((k * 37) % n) / (n - 1) + (k % 2 ? 0.06 : -0.05) : v)); });
          if(kind === 'line'){ var ord = ptsX.map(function(v, k){ return k; }).sort(function(p1, p2){ return ptsX[p1] - ptsX[p2]; }); out.push('<path class="gb2-line' + cls + '" d="' + ord.map(function(k, m){ return (m ? 'L' : 'M') + n1(ptsX[k]) + ' ' + n1(ptsY[k]); }).join('') + '"/>'); }
          ptsX.forEach(function(px2, k){ if(kind === 'bar') out.push('<rect class="gb2-bar' + cls + '" x="' + n1(px2 - pw / n * 0.25) + '" y="' + n1(ptsY[k]) + '" width="' + n1(pw / n * 0.5) + '" height="' + n1(T0 + ph - ptsY[k]) + '" rx="2"/>'); else out.push('<circle class="gb2-pt' + cls + '" cx="' + n1(px2) + '" cy="' + n1(ptsY[k]) + '" r="5.5"/>'); });
        }
        var fs = W < 460 ? 12 : 13;
        out.push('<text class="gb2-axname is-x' + (xi == null ? ' is-ph' : '') + '" x="' + n1(L + pw / 2) + '" y="' + (H - 16) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(cap1(xName)) + '</text>');
        var yl = wrapText(cap1(yName), ph - 8, fs).slice(0, 2);
        yl.forEach(function(ln, k){ out.push('<text class="gb2-axname' + (xi == null ? ' is-ph' : '') + '" transform="translate(' + n1(32 + (k - (yl.length - 1)) * (fs + 3)) + ' ' + n1(T0 + ph / 2) + ') rotate(-90)" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(fit(ln, ph - 8, fs)) + '</text>'); });
        if(done) out.push('<text class="gb2-key" x="' + n1(L + pw - 6) + '" y="' + (T0 + 16) + '" text-anchor="end">' + esc('The ' + ['line graph', 'bar graph', 'scatter plot'][sol.parts[1].correct] + ' these data call for') + '</text>');
        else if(kind) out.push('<text class="gb2-key" x="' + n1(L + pw - 6) + '" y="' + (T0 + 16) + '" text-anchor="end">' + esc('Your choice: ' + ['line graph', 'bar graph', 'scatter plot'][ti]) + '</text>');
        host.innerHTML = '<figure class="gb2-gt"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc('Graph paper: ' + (xi == null ? 'no x variable chosen yet' : cap1(xName) + ' on the x-axis') + (kind ? ', sketched as a ' + ['line graph', 'bar graph', 'scatter plot'][ti] : '') + '.') + '">' + out.join('') + '</svg></figure>';
      }
      /* the course's lesson for a topic, when it is built (as the Keep going strip links it) */
      function lessonLink(topic){ var c = window.ApBioCurriculum, t = c && c.topics ? c.topics.filter(function(x){ return x.id === topic; })[0] : null; return t && t.built ? [{ label: 'Read the lesson: ' + t.title, href: (window.ApBioBase || '../') + 'lessons/' + topic + '.html' }] : []; }
      function cap1(s){ s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
      function fit(t, w, fs){ if(tw(t, fs, 800) <= w) return t; while(t.length > 4 && tw(t + '…', fs, 800) > w) t = t.slice(0, -1); return t + '…'; }

      /* ---------------------------------------------------- the two modes */
      function shown(mode, part){
        S.mode = mode === 'explore' ? 'explore' : part === 'plot' ? 'plot' : 'quiz';
        PL.why.hidden = !(mode === 'quiz' && part === 'plot');
        if(mode !== 'explore'){ hideCue(false); if(tour.active()) tour.stop(); S.fly = null; }
        if(mode === 'quiz' && part === 'plot'){ var hid = /^#plot-([\w-]+)/.exec(location.hash), pre = hid && data.datasets.some(function(x){ return x.id === hid[1]; }) ? hid[1] : null; PL.start(pre); if(ctx.studio && PL.task()) ctx.studio.task(PL.task(), 'quiz'); setTimeout(PL.redraw, 30); }
        if(mode !== 'explore') return;
        setTimeout(function(){ drawStatic(); if(!tour.active()) cue.show(); }, 30);
      }
      ctx.kit2 = { stage: stage, ref: ref, practiceLabel: 'Which graph?', othersLabel: '',
        parts: [{ value: 'plot', label: 'Plot the data', dock: PL.dock, stage: PL.stage, task: function(){ return PL.task(); } }, { value: 'practice', label: 'Which graph?', practice: true }],
        onShow: function(m, p){ shown(m, p); } };
      // the old links to a data set (#catalase-temperature) open it in Plot the data
      if(data.datasets.some(function(x){ return location.hash === '#' + x.id; })) try{ history.replaceState(null, '', location.pathname + location.search + '#plot-' + location.hash.slice(1)); }catch(e){}
      refHtml();
      T.skillTool(app, { contexts: data.practice.contexts }, { slug: SLUG, kind: 'gtype', stage: gtStage, pickLabel: 'Which graph?', pickSub: '' });

      // test hooks (scripts/tools-v2/bio-graph-builder-sweep.mjs reads the drawn state through them)
      window.__gb = { S: S, G: function(){ return G; }, SETS: SETS, setSet: function(id){ tabs.value ? tabs.value(id) : null; setSet(id); }, plot: function(i){ plot(i, null); }, rest: plotRest, clear: function(){ clearB.click(); }, as: setAs, PL: PL,
        busy: function(){ return !!S.fly || Object.keys(S.grow).length > 0 || !!S.lineAt; }, trend: trend, typeNow: typeNow, ds: ds };
      if(window.ResizeObserver){ var tm = null; new ResizeObserver(function(){ clearTimeout(tm); tm = setTimeout(function(){ if(S.mode === 'explore' && scene.clientWidth){ drawStatic(); cue.place && cue.place(); } }, 60); }).observe(scene); }
      setTimeout(function(){ drawStatic(); }, 0);
    }, { studio: { kit2: function(ctx){ return ctx.kit2; } } });
  }
  if(window.LevlKit2) boot();
  else {
    var up = (window.ApBioBase || '../') + '../assets/course/';
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l);
    var l2 = document.createElement('link'); l2.rel = 'stylesheet'; l2.href = (window.ApBioBase || '../') + 'assets/tools/graph-builder.css'; document.head.appendChild(l2);
    var sc0 = document.createElement('script'); sc0.src = up + 'tool-kit2.js'; sc0.onload = boot; document.head.appendChild(sc0);
  }
})();
