/* Model Studio page (docs/aphug-spec.md sections 3.1 and 6; tools v2: docs/tools-v2-aphug-model-studio-brief.md).
   Mounts into #app with ApHugTools.kit2 (the course's adapter for the shared kit); the model is
   ApHugMath.modelStudio (assets/tools/math/model-studio.js, which also draws the city and farm models: sceneSvg), the
   content human-geography/data/tools/model-studio.json (served filtered).
   EXPLORE: explore() below. TEST YOURSELF: ApHugTools.drill with ApHugMath.modelStudio.generate: build it, read it off
   a drawn map or apply it to a case (map, plot or table on the stage), then find where it fails or a limit. Free:
   Explore for every model and the demographic transition drills; without the pass the other drills are left out of
   the drill and the Premium gate shows where they were. */
(function(){
  'use strict';
  var T = window.ApHugTools, M = window.ApHugMath, Mdl = window.ApHugModel, PL = window.ApHugPlot;
  if(!T || !M || !M.modelStudio || M.modelStudio.stub || !Mdl) return;
  var MS = M.modelStudio, esc = T.esc, SLUG = 'model-studio';
  try{ document.body.classList.add('ms-page'); }catch(e){}

  function core(){ return window.ApHugCore; }
  /* Spec section 6: free is Explore plus the drills of a context marked
     free (the demographic transition only). Every other drill is Premium
     even when its topic's lesson is free (the epidemiological transition
     sits on topic 2.5 too), so the gate is the whole-tool one: locked()
     with no unit is true for a free user once Premium has launched. */
  function locked(ctx){ var c = core(); if(ctx && ctx.free) return false; try{ return !!(c && c.locked && c.locked()); }catch(e){ return false; } }
  function lower(s){ return s.charAt(0).toLowerCase() + s.slice(1); }

  /* Base maps, fetched once each and only when a case needs one. */
  var bases = {};
  /* The tool page loads hug-map.js (build-aphug.mjs toolShell). */
  function needMap(){ return Promise.resolve(window.ApHugMap); }
  function baseOf(id){
    if(!bases[id]) bases[id] = needMap().then(function(){ return fetch((window.ApHugBase || '../') + 'figures/base/' + id + '.json'); }).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); });
    return bases[id];
  }

  /* ------------------------------------------------------- pictures */
  function legendHtml(list){
    if(!list || !list.length) return '';
    return '<ul class="ms-legend">' + list.map(function(l){ return '<li><span class="ms-sw ms-sw-' + esc(l.sw) + '" aria-hidden="true"></span>' + esc(l.text) + '</li>'; }).join('') + '</ul>';
  }
  /* The build figure: a drawn figure with its numbered spots (and short
     labels) in HTML over it, or the model's own numbered drawing. */
  function modelFig(ctx, model){
    // Gravity and rank-size are drawn from the generated model's own numbers.
    var f = ctx.figure ? MS.figure(ctx.figure, ctx.build ? model : null) : null;
    if(!f){
      return '<figure class="ms-fig ms-fig-art" data-layout="' + esc(model.layout) + '"><div class="ms-card"><div class="hug-model-art">' + Mdl.artSvg(model) + '</div></div>' + '</figure>';
    }
    var over = [];
    f.spots.forEach(function(list, i){ list.forEach(function(p){ over.push('<span class="ms-badge" data-n="' + (i + 1) + '" style="left:' + p[0] + '%;top:' + p[1] + '%">' + (i + 1) + '</span>'); }); });
    (f.labels || []).forEach(function(l){ over.push('<span class="ms-tag' + (l.cls ? ' ' + esc(l.cls) : '') + '" style="left:' + l.x + '%;top:' + l.y + '%">' + esc(l.text) + '</span>'); });
    // Its width/height ratio, so on a short stage the box shrinks with the drawing and the badges stay on it.
    var vb = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(f.svg), ar = vb && +vb[2] ? (+vb[1] / +vb[2]).toFixed(3) : '';
    /* A figure whose drawing is the answer (gravity's bands, rank-size's bars)
       is marked data-hide: Build it and the drills hide those parts and the
       numbered places until the student has checked. A figure with a second
       picture (rank-size's primate city) gets its switch under the drawing. */
    var alt = f.alt ? '<div class="ms-alt"><button type="button" class="bt-btn ms-altbtn" aria-pressed="false" data-on="' + esc(f.alt.on) + '" data-off="' + esc(f.alt.off) + '">' + esc(f.alt.off) + '</button><p class="ms-note ms-alt-note" data-on="' + esc(f.alt.noteAlt) + '" data-off="' + esc(f.alt.note) + '">' + esc(f.alt.note) + '</p></div>' : '';
    return '<figure class="ms-fig"' + (f.hide ? ' data-hide' : '') + '><div class="ms-card"><div class="ms-pic"' + (ar ? ' style="--ms-ar:' + ar + '"' : '') + '>' + f.svg + '<div class="ms-over" aria-hidden="true">' + over.join('') + '</div></div>' + legendHtml(f.legend) + (f.note ? '<p class="ms-note">' + esc(f.note) + '</p>' : '') + alt + '</div></figure>';
  }
  /* The primate-city switch (any figure with an alt picture, on the stage
     in Explore or in a drill). */
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.ms-altbtn'); if(!b) return;
    var fig = b.closest('.ms-fig'), on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on)); b.textContent = b.getAttribute(on ? 'data-on' : 'data-off');
    if(fig){ fig.classList.toggle('is-alt', on); var n = fig.querySelector('.ms-alt-note'); if(n) n.textContent = n.getAttribute(on ? 'data-on' : 'data-off'); }
  });
  function mark(figEl, n, state){
    if(!figEl) return;
    figEl.querySelectorAll('.ms-badge, .hug-model-band, .hug-model-num, .ms-part, .ms-col').forEach(function(b){
      var k = +(b.getAttribute('data-n') || (b.classList.contains('hug-model-num') ? b.textContent : 0));
      b.classList.toggle('is-cur', k === n);
      b.classList.toggle('is-dim', state && state.upto != null && k > state.upto);
    });
  }
  function mapHtml(spec, base){
    var MAP = window.ApHugMap;
    var over = MAP.overlay(spec, base).filter(function(o){ return o.x != null; }).map(function(o){ return '<span class="hug-map-' + o.kind + (o.low ? ' is-low' : '') + '" style="left:' + o.x + '%;top:' + o.y + '%">' + esc(o.text) + '</span>'; }).join('');
    var src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(MAP.svg(spec, base));
    return '<figure class="hug-map ms-map" data-render="' + esc(spec.render) + '"><div class="hug-map-pic"><img src="' + src + '" alt="' + esc(spec.label) + '" width="' + base.width + '" height="' + base.height + '">' + (over ? '<div class="hug-map-over" aria-hidden="true">' + over + '</div>' : '') + '</div>' + MAP.legendHtml(spec, base) +
      '<figcaption class="hug-small">' + (spec.invented ? '<span class="hug-src">Invented data for practice.</span> ' : '') + '<span class="hug-border-note">' + esc(MAP.note(base)) + '</span>' + (base.invented ? '' : ' <span class="hug-base-src">Base map: Natural Earth.</span>') + '</figcaption></figure>';
  }
  /* A data plot on the tool's stage is drawn at the size it is shown (its
     width in px, and the height the stage has left), so its words are never
     shrunk and then raised to the 12 px phone minimum, which made axis
     numbers and the legend collide on a short phone stage (tools review,
     2026-11-09). Redrawn when the stage changes size. */
  var fitCur = null, fitT = 0, fitOn = false;
  function fitPlot(host, spec){
    var body = host.closest && host.closest('.ls-stage-body');
    if(!body) return;
    fitCur = { host: host, spec: spec, body: body };
    if(!fitOn){
      fitOn = true;
      window.addEventListener('resize', fitQueue);
      var stg = body.closest('.ls-stage'); if(stg) stg.addEventListener('ls-stage', fitQueue);
    }
    fitQueue(); setTimeout(fitQueue, 400);
  }
  function fitQueue(){ if(!fitT) fitT = requestAnimationFrame(function(){ requestAnimationFrame(function(){ fitT = 0; for(var i = 0; i < 3 && fitDraw(); i++); }); }); }
  // One pass; true when it redrew (a second pass then takes the axis name and legend rows into account).
  function fitDraw(){
    var c = fitCur; if(!c || !c.host.isConnected) return false;
    var card = c.host.querySelector('.ms-plotfig .ms-card'), svg = card && card.querySelector('svg.hug-plot');
    if(!svg) return false;
    // Shown up to 520 px wide; drawn at most 400 units wide, so on a wide screen the words grow with the picture.
    var dw = Math.min(520, Math.round(card.clientWidth));
    if(dw < 200) return false;
    var w = Math.min(400, dw), k = dw / w;
    var vb = svg.viewBox.baseVal, specH = +(svg.getAttribute('data-h') || 0), extra = specH ? vb.height - specH : 0;
    // The height the stage has left for the picture: from the picture's top to the stage's foot, less the caption under it.
    var br = c.body.getBoundingClientRect(), sr = svg.getBoundingClientRect(), cr = card.getBoundingClientRect();
    var avail = c.body.clientHeight - (parseFloat(getComputedStyle(c.body).paddingBottom) || 0) - (sr.top - br.top + c.body.scrollTop) - (cr.bottom - sr.bottom) - 2;
    var h = Math.round(Math.max(140, Math.min(w * 0.75, avail / k - extra)));
    if(Math.abs(w - vb.width) < 2 && specH && Math.abs(h - specH) < 3) return false;
    var s = {}; Object.keys(c.spec).forEach(function(k){ s[k] = c.spec[k]; }); s.width = w; s.height = h;
    var out = document.createElement('div'); out.innerHTML = PL.svg(s);
    var nsvg = out.firstChild; nsvg.setAttribute('data-h', h);
    svg.parentNode.replaceChild(nsvg, svg);
    return true;
  }
  function applyFig(host, fig){
    if(!fig){ host.innerHTML = ''; return; }
    if(fig.kind === 'scene'){
      // an invented city (or plain) drawn by the model, A marked on it in HTML so it stays legible
      var MS0 = M.modelStudio, mx = 50 + fig.mark[0] * 46, my = 50 + fig.mark[1] * 46;
      host.innerHTML = '<figure class="ms-fig ms-scenefig"><div class="ms-card"><div class="ms-pic" style="--ms-ar:1"><svg class="msx-svg ms-fig-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="An invented ' + (fig.id === 'von-thunen' ? 'farming region around a market town' : 'city') + ', seen from above, drawn as the model expects; A marks one place">' + (fig.id === 'von-thunen' ? '<rect class="msx-plain" x="0" y="0" width="400" height="400"/>' : '') + MS0.sceneSvg(fig.id, { cx: 200, cy: 200, R: 184, rot: fig.rot, widths: fig.widths, seed: fig.seed }) + '<circle class="ms-markdot" cx="' + (200 + fig.mark[0] * 184).toFixed(1) + '" cy="' + (200 + fig.mark[1] * 184).toFixed(1) + '" r="7"/></svg><div class="ms-over" aria-hidden="true"><span class="ms-badge ms-markA" style="left:' + mx.toFixed(1) + '%;top:' + (my - 6).toFixed(1) + '%">A</span></div></div><p class="ms-note">An invented place. The roads, the rail line and the water are drawn where the model puts them.</p></div></figure>';
      return;
    }
    if(fig.kind === 'plot'){ host.innerHTML = '<figure class="ms-fig ms-plotfig"><div class="ms-card">' + PL.svg(fig.spec) + '<p class="ms-src">Invented data for practice.</p></div></figure>'; fitPlot(host, fig.spec); }
    else if(fig.kind === 'table') host.innerHTML = '<figure class="ms-fig ms-tblfig">' + T.dataTable(fig.cols, fig.rows, fig.caption) + '</figure>';
    else if(fig.kind === 'map'){
      host.innerHTML = '<p class="bt-loading">Loading the map…</p>';
      baseOf(fig.map.base).then(function(b){ if(host.isConnected !== false) host.innerHTML = mapHtml(fig.map, b); }, function(){ host.innerHTML = '<p class="hug-small" role="alert">The map could not load. ' + esc(fig.map.label) + '.</p>'; });
    }
  }

  T.mount(SLUG, function(app, data){
    var ex = null, qz = null;
    T.kit2(app, { slug: SLUG,
      explore: function(host){ ex = explore(host, data); return ex; },
      quiz: function(host){ qz = quiz(host, data); if(ex && ex.cur) qz.pick(ex.cur()); },
      // Test yourself opens on the model Explore shows (as "Test yourself on this model" did)
      onShow: function(m){ if(m === 'quiz' && qz && ex && ex.cur) qz.pick(ex.cur()); } });
  });

  /* ============================================================ EXPLORE (tools v2)
     docs/tools-v2-aphug-model-studio-brief.md; kit assets/course/tool-kit2.js. One screen: the chosen model drawn as
     a place (a city or a plain from above, a lattice of towns, a chain of trade, a chart for the transitions), with
     its assumptions tagged on it. The lens under the picture (the main control) slides from "The model" to "A real
     place" (the model laid on a real city or region, with what fits) and on to "Where it fails" (a real case that
     breaks one assumption). The model is picked on the picture ("Model: …", a shelf grouped by unit). Every label
     waits for the picture: words show only when the lens rests on a stop. */
  var SHELF = [['Unit 2: Population', ['dtm', 'epidemiological', 'ravenstein']], ['Unit 5: Farming', ['von-thunen']], ['Unit 6: Cities', ['burgess', 'hoyt', 'multiple-nuclei', 'latin-american', 'african', 'southeast-asian', 'central-place', 'gravity']], ['Unit 7: Development', ['rostow', 'world-system', 'least-cost']]];
  var ORDER = []; SHELF.forEach(function(g){ ORDER = ORDER.concat(g[1]); });
  var SHORTNAME = { dtm: 'Demographic transition', epidemiological: 'Epidemiological transition', ravenstein: 'Ravenstein’s laws', 'von-thunen': 'Von Thünen', burgess: 'Burgess zones', hoyt: 'Hoyt sectors', 'multiple-nuclei': 'Multiple nuclei', 'latin-american': 'Latin American city', african: 'African city', 'southeast-asian': 'Southeast Asian city', 'central-place': 'Central place', gravity: 'Gravity model', rostow: 'Rostow’s stages', 'world-system': 'World system', 'least-cost': 'Weber least cost' };
  var STOPS = ['The model', 'A real place', 'Where it fails'];
  // the short label each drawn zone carries on the picture (1 to 3 words), by the zone's full name in the model
  var ZSHORT = { 'Market gardening and dairying': 'Dairy, vegetables', 'Forest (wood and fuel)': 'Forest', 'Grain and field crops': 'Grain', 'Livestock ranching': 'Ranching', 'Market town': 'Market town',
    'Zone in transition (factories)': 'Transition', 'Working-class homes': 'Working class', 'Middle-class homes': 'Middle class', 'Commuter zone': 'Commuters', 'CBD': 'CBD',
    'Industry and warehouses': 'Industry', 'Low-income housing': 'Low income', 'Middle-income housing': 'Middle income', 'High-income housing': 'High income',
    'Spine and elite housing': 'Elite spine', 'Disamenity sector': 'Disamenity', 'Zone of maturity': 'Maturity', 'Zone of in situ accretion': 'In situ accretion', 'Squatter settlements': 'Squatters',
    'Colonial CBD': 'Colonial CBD', 'Traditional CBD': 'Traditional CBD', 'Market zone': 'Market', 'Ethnic and mixed neighborhoods': 'Neighborhoods', 'Mining and manufacturing': 'Mines, factories', 'Informal satellite townships': 'Townships',
    'Old colonial port zone': 'Old port', 'Western and immigrant commerce': 'Traders', 'Market gardening': 'Gardens',
    'Central business district': 'CBD', 'Wholesale and light manufacturing': 'Light industry', 'Heavy industry': 'Heavy industry', 'Outlying business district': 'Second center', 'Residential suburb': 'Suburb', 'Industrial suburb': 'Industrial suburb' };

  function explore(host, data){
    var K = window.LevlKit2, MS = M.modelStudio;
    if(!K) return { stage: host, shown: function(){} };
    var byId = {}; (data.contexts || []).forEach(function(c){ byId[c.id] = c; });
    var st = { model: 'burgess', t: 0, shelf: false, take: false };
    try{ var q0 = new URLSearchParams(location.search).get('model'); if(q0 && byId[q0] && byId[q0].explore) st.model = q0; }catch(e){}
    var G = null, lastW = 0, lastH = 0, onScreen = false, EL = {}, raf = 0, busyUntil = 0, tour = null, LS = null, drag = false;
    var stage = document.createElement('div'); stage.className = 'msx';
    var head = K.head({ purpose: 'A model is a simple picture; real places bend it', how: { label: 'Show me how', onClick: function(){ startTour(true); } } });
    stage.appendChild(head.el);
    var sceneBox = document.createElement('div'); sceneBox.className = 'msx-scene';
    // five stacked layers of one size: the paper and the lens track; the drawn model (its own layer, so a city can turn
    // as one piece); the real place; the failing case; the words. The real place and the case fade as whole layers.
    var LAY = '<svg class="msx-svg msx-layer {c}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-ls-text="keep"><g></g></svg>';
    sceneBox.innerHTML = '<svg class="msx-svg msx-main" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Model studio picture" data-ls-text="keep"><g class="msx-bg"></g></svg>' + LAY.replace('{c}', 'msx-pic') + LAY.replace('{c}', 'msx-o1') + LAY.replace('{c}', 'msx-o2') + LAY.replace('{c}', 'msx-labs') + '<div class="msx-fade" aria-hidden="true"></div>';
    stage.appendChild(sceneBox);
    var svg = sceneBox.querySelector('.msx-main'), gBg = svg.querySelector('.msx-bg'), sPic = sceneBox.querySelector('svg.msx-pic'), sO1 = sceneBox.querySelector('svg.msx-o1'), sO2 = sceneBox.querySelector('svg.msx-o2'), sLab = sceneBox.querySelector('svg.msx-labs');
    var gPic = sPic.firstChild, gO1 = sO1.firstChild, gO2 = sO2.firstChild, gLab = sLab.firstChild, fade = sceneBox.querySelector('.msx-fade'), LAYERS = [svg, sPic, sO1, sO2, sLab];
    var layer = K.layer(sceneBox);
    // the model picker: a button on the picture, and the shelf it opens
    var pickBtn = document.createElement('button'); pickBtn.type = 'button'; pickBtn.className = 'msx-pickbtn'; pickBtn.setAttribute('aria-haspopup', 'true'); pickBtn.setAttribute('aria-expanded', 'false');
    var prevBtn = document.createElement('button'); prevBtn.type = 'button'; prevBtn.className = 'msx-step is-prev'; prevBtn.setAttribute('aria-label', 'Previous model'); prevBtn.innerHTML = '<span aria-hidden="true">‹</span>';
    var nextBtn = document.createElement('button'); nextBtn.type = 'button'; nextBtn.className = 'msx-step is-next'; nextBtn.setAttribute('aria-label', 'Next model'); nextBtn.innerHTML = '<span aria-hidden="true">›</span>';
    var shelf = document.createElement('div'); shelf.className = 'msx-shelf'; shelf.hidden = true; shelf.setAttribute('role', 'dialog'); shelf.setAttribute('aria-label', 'Pick a model');
    shelf.innerHTML = '<div class="msx-shelf-in"><div class="msx-shelf-top"><b>Pick a model</b><button type="button" class="msx-shelf-x" aria-label="Close the list">×</button></div>' + SHELF.map(function(g){ return '<p class="msx-shelf-h">' + esc(g[0]) + '</p><div class="msx-shelf-row">' + g[1].map(function(id){ return '<button type="button" class="msx-shelf-b" data-m="' + id + '">' + esc(SHORTNAME[id]) + '</button>'; }).join('') + '</div>'; }).join('') + '<p class="msx-shelf-note">Malthus, diffusion, boundaries, bid-rent, rank-size and the galactic city are practiced in Test yourself.</p></div>';
    [pickBtn, prevBtn, nextBtn, shelf].forEach(function(e){ layer.el.appendChild(e); });
    var stopBtns = STOPS.map(function(n, i){ var b = document.createElement('button'); b.type = 'button'; b.className = 'msx-stopb'; b.textContent = n; b.setAttribute('data-i', i); layer.el.appendChild(b); return b; });
    var lens = K.drag(layer, { key: 'aphug-ms-lens', label: 'Lens: from the model to a real place to where it fails', min: 0, max: 2, step: 0.01, value: st.t, track: [0, 0, 10, 0], chip: false,
      valuetext: function(v){ var i = Math.round(v); return Math.abs(v - i) < 0.03 ? STOPS[i] : 'Between ' + STOPS[Math.floor(v)] + ' and ' + STOPS[Math.ceil(v)]; },
      onInput: function(v){ drag = true; hideCue(true); tourDid('lens'); st.t = v; st.take = false; paint(); },
      onEnd: function(v){ drag = false; glideTo(Math.round(v)); } });
    var lines = document.createElement('div'); lines.className = 'msx-lines';
    var cause = K.cause({ label: 'What the picture shows' });
    lines.appendChild(cause.el);
    // the takeaway sits UNDER the cause line (review 2026-12-23): the kit's take() would replace the line, so a second
    // cause element carries the takeaway alone
    var takeLine = K.cause({ label: 'Takeaway' }); takeLine.el.classList.add('msx-take'); takeLine.el.hidden = true; lines.appendChild(takeLine.el);
    function takeShow(t){ if(t){ takeLine.take(t); takeLine.el.hidden = false; } else takeLine.el.hidden = true; }
    stage.appendChild(lines);
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    var ref = document.createElement('div'); ref.className = 'ls-sec msx-ref';
    var cueL = K.cue(layer, { key: 'aphug-ms-lens', text: 'Drag the lens', side: 'right', at: function(){ if(!G) return [0, 0]; return [G.track[0] + 22, G.track[1]]; } });
    function hideCue(used){ if(cueL.active()) cueL.hide(used); }

    function ctx(){ return byId[st.model]; }
    function X(){ return ctx().explore; }
    var MC = document.createElement('canvas').getContext('2d'), FAM = null;
    function tw(t, fs, wt){ if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(t).width; }
    function n1(v){ return Math.round(v * 10) / 10; }
    function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
    function TX(x, y, t, cls, anchor, size){ return '<text x="' + n1(x) + '" y="' + n1(y) + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (size ? ' style="font-size:' + size + 'px"' : '') + '>' + esc(t) + '</text>'; }
    function free(b, boxes){ return boxes.every(function(o){ return b[2] + 4 <= o[0] || o[2] + 4 <= b[0] || b[3] + 4 <= o[1] || o[3] + 4 <= b[1]; }); }
    var AROUND = [[0, 0], [0, -24], [0, 24], [-36, 0], [36, 0], [0, -46], [0, 46], [-56, -22], [56, 22], [56, -22], [-56, 22], [0, 66], [0, -66]];
    function pill(x, y, t, fs, cls, boxes, tries, area){
      var w = tw(t, fs, 900) + 14, h = fs + 10, spots = tries || [[0, 0]], A = area || [4, 4, G.W - 4, G.picB], b = null, x0, y0;
      for(var i = 0; i < spots.length; i++){ x0 = clamp(x + spots[i][0] - w / 2, A[0], A[2] - w); y0 = clamp(y + spots[i][1] - h / 2, A[1], A[3] - h); b = [x0, y0, x0 + w, y0 + h]; if(!boxes || free(b, boxes)) break; if(i === spots.length - 1) return ''; }
      if(boxes) boxes.push(b);
      return '<g class="msx-pill ' + (cls || '') + '"><rect x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + n1(h / 2) + '"/>' + TX(x0 + w / 2, y0 + h / 2 + fs * 0.36, t, '', 'middle', fs) + '</g>';
    }

    /* ---------------------------------------------------- layout */
    function availH(phone){ var sc = sceneBox.getBoundingClientRect(), lh = phone ? 120 : 92; if(phone) return clamp(window.innerHeight - lh - 30, 520, 660); return clamp(window.innerHeight - (sc.top + window.scrollY) - lh - 22, 440, 720); }
    function geo(W){
      var g = { W: W, phone: W <= 640 }, H = availH(g.phone);
      g.f = g.phone ? { lab: 12, pill: 12, stop: 13 } : { lab: 13, pill: 13, stop: 14 };
      g.top = 52; g.foot = g.phone ? 86 : 78;
      g.pic = { x: 10, y: g.top, w: W - 20, h: H - g.top - g.foot };
      g.picB = g.pic.y + g.pic.h;
      g.track = [Math.max(40, W * 0.12), H - g.foot + 26, W - Math.max(40, W * 0.12), H - g.foot + 26];
      g.H = H;
      return g;
    }
    function placeControls(){
      var kk = layer.scale(), g = G;
      pickBtn.style.left = n1((g.phone ? 56 : 58) * kk) + 'px'; pickBtn.style.top = n1(10 * kk) + 'px'; pickBtn.style.maxWidth = n1((g.W - (g.phone ? 112 : 116)) * kk) + 'px';
      prevBtn.style.left = n1(10 * kk) + 'px'; prevBtn.style.top = n1(10 * kk) + 'px';
      nextBtn.style.left = n1((g.W - 50) * kk) + 'px'; nextBtn.style.top = n1(10 * kk) + 'px';
      pickBtn.innerHTML = '<span class="msx-pickk">Model:</span> ' + esc(SHORTNAME[st.model]) + ' <span aria-hidden="true">▾</span>';
      pickBtn.setAttribute('aria-label', 'Model: ' + ctx().name + '. Pick another model');
      lens.place(g.track);
      stopBtns.forEach(function(b, i){ var x = g.track[0] + (g.track[2] - g.track[0]) * i / 2; b.style.left = n1(x * kk) + 'px'; b.style.top = n1((g.track[1] + 22) * kk) + 'px'; b.classList.toggle('is-end', i === 2); b.classList.toggle('is-start', i === 0); });
    }
    function layoutNow(force){
      var W = Math.round(sceneBox.clientWidth); if(W < 200) return;
      if(!force && W === lastW && Math.abs(availH(W <= 640) - lastH) < 8) return;
      stopAnim();
      G = geo(W); lastW = W; lastH = availH(W <= 640);
      sceneBox.style.height = G.H + 'px'; LAYERS.forEach(function(e){ e.setAttribute('viewBox', '0 0 ' + G.W + ' ' + G.H); });
      placeControls(); draw(); cueL.place();
    }
    function stopAnim(){ cancelAnimationFrame(raf); raf = 0; busyUntil = 0; }
    function glideTo(v){
      stopAnim();
      if(K.reduced()){ xfade(); st.t = v; lens.value(v); paint(); return; }
      var a = st.t, t0 = 0, ms = 260 + 200 * Math.abs(v - a); busyUntil = performance.now() + ms + 80;
      function fr(ts){ if(!t0) t0 = ts; var k = clamp((ts - t0) / ms, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; st.t = a + (v - a) * e; lens.value(st.t); paint(); if(k < 1) raf = requestAnimationFrame(fr); else { raf = 0; busyUntil = 0; st.t = v; lens.value(v); seen[v] = 1; st.take = v === 2 && seen[1]; paint(); } }
      raf = requestAnimationFrame(fr);
    }
    var seen = {};
    function xfade(){ fade.classList.remove('is-on'); void fade.offsetWidth; fade.classList.add('is-on'); }

    /* ---------------------------------------------------- drawing */
    // the picture area: a circle for the place models, a box for the others
    function circ(){ var p = G.pic, side = G.phone ? 0 : 150, top = G.phone ? 64 : 0, R = Math.min((p.w - 2 * side) / 2 - 6, (p.h - top) / 2 - 6); return { cx: p.x + p.w / 2, cy: p.y + top + (p.h - top) / 2, R: R }; }
    function zonePos(z, C){
      if(z.kind === 'patch') return [C.cx + z.x * C.R, C.cy + z.y * C.R];
      var a = (z.a1 - z.a0 >= 359 ? -122 : (z.a0 + z.a1) / 2) * Math.PI / 180, r = z.r0 === 0 ? 0 : (z.r0 + z.r1) / 2;
      return [C.cx + r * C.R * Math.cos(a), C.cy + r * C.R * Math.sin(a)];
    }
    var POLAR = { 'von-thunen': 1, burgess: 1, hoyt: 1, 'latin-american': 1, african: 1, 'southeast-asian': 1, 'multiple-nuclei': 1 };
    function draw(){
      var g = G, id = st.model, x = X();
      gBg.innerHTML = '<rect class="msx-paper" x="0" y="0" width="' + g.W + '" height="' + g.H + '"/><path class="msx-track" d="M' + n1(g.track[0]) + ' ' + n1(g.track[1]) + 'H' + n1(g.track[2]) + '"/>' + [0, 1, 2].map(function(i){ var xx = g.track[0] + (g.track[2] - g.track[0]) * i / 2; return '<circle class="msx-stopdot" cx="' + n1(xx) + '" cy="' + n1(g.track[1]) + '" r="5"/>'; }).join('');
      EL = {};
      var D = POLAR[id] ? drawPolar(id) : (DRAW[id] || DRAW.chart)(id);
      var clip = function(k){ return '<clipPath id="msx-pclip' + k + '"><rect x="' + n1(g.pic.x) + '" y="' + n1(g.pic.y) + '" width="' + n1(g.pic.w) + '" height="' + n1(g.pic.h) + '" rx="10"/></clipPath>'; };
      // a turning city is not clipped (it stays inside its circle); the layers over it are
      gPic.innerHTML = id === 'hoyt' ? D.base : clip(0) + '<g clip-path="url(#msx-pclip0)">' + D.base + '</g>'; gO1.innerHTML = clip(1) + '<g clip-path="url(#msx-pclip1)">' + (D.o1 || '') + '</g>'; gO2.innerHTML = clip(2) + '<g clip-path="url(#msx-pclip2)">' + (D.o2 || '') + '</g>';
      EL.D = D; EL.move1 = gO1.querySelector('.msx-slide'); EL.rot = id === 'hoyt';
      sPic.style.transformOrigin = n1(100 * D.C.cx / g.W) + '% ' + n1(100 * D.C.cy / g.H) + '%'; sPic.style.transform = '';
      paint();
    }
    function drawPolar(id){
      var C = circ(), Z = MS.zones(id, {}), x = X(), o = {}, base = '';
      base += '<g class="msx-rot">' + (id === 'von-thunen' ? '<rect class="msx-plain" x="' + n1(C.cx - C.R * 1.3) + '" y="' + n1(C.cy - C.R * 1.3) + '" width="' + n1(C.R * 2.6) + '" height="' + n1(C.R * 2.6) + '" rx="18"/>' : '') + MS.sceneSvg(id, { cx: C.cx, cy: C.cy, R: C.R, seed: 5 }) + '</g>';
      var R = C.R, cx = C.cx, cy = C.cy, f = function(v){ return n1(v); };
      var o1 = '', o2 = '';
      if(id === 'von-thunen'){
        o1 = '<g class="msx-slide"><path class="msx-water" d="M' + f(cx - R * 1.35) + ' ' + f(cy + R * 0.04) + 'Q' + f(cx) + ' ' + f(cy - R * 0.04) + ' ' + f(cx + R * 1.35) + ' ' + f(cy + R * 0.08) + 'V' + f(cy + R * 1.35) + 'H' + f(cx - R * 1.35) + 'Z"/></g>';
        o2 = '<g>' + greenhouses(cx + R * 0.86, cy - R * 0.2, R * 0.1) + '<path class="msx-flight" d="M' + f(cx + R * 0.86) + ' ' + f(cy - R * 0.3) + 'Q' + f(cx + R * 1.05) + ' ' + f(cy - R * 0.9) + ' ' + f(cx + R * 1.25) + ' ' + f(cy - R * 1.15) + '"/>' + plane(cx + R * 1.18, cy - R * 1.05, R * 0.09) + '</g>';
        o.p1 = [cx, cy + R * 0.55]; o.p2 = [cx + R * 0.86, cy - R * 0.45];
      } else if(id === 'burgess'){
        o1 = '<g class="msx-slide"><path class="msx-water" d="M' + f(cx + R * 0.16) + ' ' + f(cy - R * 1.3) + 'Q' + f(cx + R * 0.08) + ' ' + f(cy) + ' ' + f(cx + R * 0.16) + ' ' + f(cy + R * 1.3) + 'H' + f(cx + R * 1.5) + 'V' + f(cy - R * 1.3) + 'Z"/></g>';
        o2 = '<g><circle class="msx-dim" cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(R) + '"/>' + freeways(cx, cy, R) + [[-0.55, -0.45], [0.5, -0.5], [-0.45, 0.55], [0.6, 0.45]].map(function(q){ return towerCluster(cx + q[0] * R, cy + q[1] * R, R * 0.07); }).join('') + '</g>';
        // the place pills sit in the middle of the lake's visible part (at 390 px they straddled its edge)
        o.p1 = [cx + R * 0.58, cy]; o.p2 = [cx, cy - R * 0.75];
      } else if(id === 'hoyt'){
        // Houston (review 2026-12-23, M2): several job centers, each a cluster of towers, joined by freeways
        o2 = '<g><circle class="msx-dim" cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(R) + '"/>' + freeways(cx, cy, R) + [[0, 0], [0.1, 0.55], [-0.62, -0.1]].map(function(q){ return towerCluster(cx + q[0] * R, cy + q[1] * R, R * 0.07); }).join('') + '</g>';
        o.p1 = [cx + R * 0.55, cy - R * 0.4]; o.p2 = [cx + R * 0.1, cy - R * 0.72];
      } else if(id === 'multiple-nuclei'){
        o1 = '<g>' + freeways(cx, cy, R) + '</g>';
        o2 = '<g>' + '<path class="msx-hwy" d="M' + f(cx + R * 0.6) + ' ' + f(cy - R * 0.8) + 'L' + f(cx + R * 1.35) + ' ' + f(cy - R * 1.2) + 'M' + f(cx + R * 0.85) + ' ' + f(cy - R * 1.3) + 'L' + f(cx + R * 1.2) + ' ' + f(cy - R * 0.85) + '"/>' + towerCluster(cx + R * 1.06, cy - R * 1.06, R * 0.09) + '</g>';
        o.p1 = [cx, cy - R * 0.8]; o.p2 = [cx + R * 1.0, cy - R * 0.82];
      } else if(id === 'latin-american'){
        o2 = '<g>' + [[-0.25, -0.25], [0.15, 0.3], [-0.3, 0.2]].map(function(q){ return '<path class="msx-hill" d="M' + f(cx + (q[0] - 0.12) * R) + ' ' + f(cy + (q[1] + 0.06) * R) + 'Q' + f(cx + q[0] * R) + ' ' + f(cy + (q[1] - 0.12) * R) + ' ' + f(cx + (q[0] + 0.12) * R) + ' ' + f(cy + (q[1] + 0.06) * R) + 'Z"/>' + favela(cx + q[0] * R, cy + q[1] * R, R * 0.09); }).join('') + '</g>';
        o.p1 = [cx + R * 0.6, cy]; o.p2 = [cx - R * 0.25, cy - R * 0.25];
      } else if(id === 'african'){
        // Lagos (review 2026-12-23, M3): business districts far apart across the metro, not side by side in one core
        o2 = '<g><circle class="msx-dim" cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(R) + '"/>' + [[-0.55, -0.45], [0.55, -0.4], [0.5, 0.55], [-0.5, 0.5]].map(function(q){ return towerCluster(cx + q[0] * R, cy + q[1] * R, R * 0.07); }).join('') + '</g>';
        o.p1 = [cx + R * 0.6, cy]; o.p2 = [cx, cy - R * 0.1];
      } else if(id === 'southeast-asian'){
        o2 = '<g>' + MS.zones(id, {}).filter(function(z){ return z.tex === 'squatter'; }).map(function(z){ return '<circle class="msx-cover" cx="' + f(cx + z.x * R) + '" cy="' + f(cy + z.y * R) + '" r="' + f(z.r * R * 1.05) + '"/>' + towerCluster(cx + z.x * R, cy + z.y * R, R * 0.06); }).join('') + '</g>';
        o.p1 = [cx, cy + R * 0.56]; o.p2 = [cx - R * 0.6, cy - R * 0.45];
      }
      o.C = C; o.base = base; o.o1 = o1; o.o2 = o2;
      // zone labels: short names at each zone's middle (the first of each name only)
      var names = x.zones || [], seenN = {}, Zl = [];
      Z.forEach(function(z){ if(z.name && !seenN[z.name]){ seenN[z.name] = 1; Zl.push(z); } });
      o.zl = Zl.map(function(z){ return { p: zonePos(z, C), t: ZSHORT[z.name] || z.name }; });
      return o;
    }
    function towerCluster(x, y, s){ var o = ''; [[-0.6, 0.2, 0.9, 1.3], [0.1, -0.3, 1, 1.9], [0.8, 0.3, 0.8, 1.1]].forEach(function(q){ o += '<rect class="x-tower" x="' + n1(x + q[0] * s - q[2] * s / 2) + '" y="' + n1(y + q[1] * s - q[3] * s / 2) + '" width="' + n1(q[2] * s) + '" height="' + n1(q[3] * s) + '"/>'; }); return '<g class="msx-new">' + o + '</g>'; }
    function favela(x, y, s){ var o = ''; for(var i = 0; i < 9; i++){ var a = i * 2.4, r = s * (0.25 + (i % 3) * 0.3); o += '<rect class="x-tin" x="' + n1(x + r * Math.cos(a) - s * 0.2) + '" y="' + n1(y + r * Math.sin(a) - s * 0.15) + '" width="' + n1(s * 0.4) + '" height="' + n1(s * 0.3) + '"/>'; } return '<g class="msx-new">' + o + '</g>'; }
    function freeways(cx, cy, R){ return '<path class="msx-hwy" d="M' + n1(cx - R) + ' ' + n1(cy - R * 0.2) + 'Q' + n1(cx) + ' ' + n1(cy + R * 0.1) + ' ' + n1(cx + R) + ' ' + n1(cy - R * 0.3) + 'M' + n1(cx - R * 0.3) + ' ' + n1(cy - R) + 'Q' + n1(cx - R * 0.1) + ' ' + n1(cy) + ' ' + n1(cx + R * 0.2) + ' ' + n1(cy + R) + 'M' + n1(cx - R * 0.9) + ' ' + n1(cy + R * 0.5) + 'L' + n1(cx + R * 0.9) + ' ' + n1(cy + R * 0.5) + '"/>'; }
    function greenhouses(x, y, s){ var o = ''; for(var i = 0; i < 3; i++) o += '<rect class="msx-gh" x="' + n1(x - s * 1.5 + i * s * 1.05) + '" y="' + n1(y - s * 0.4) + '" width="' + n1(s * 0.9) + '" height="' + n1(s * 1.2) + '" rx="2"/>'; return o; }
    function plane(x, y, s){ return '<path class="msx-plane" d="M' + n1(x - s) + ' ' + n1(y + s * 0.5) + 'L' + n1(x + s) + ' ' + n1(y - s * 0.5) + 'L' + n1(x + s * 0.8) + ' ' + n1(y - s * 0.1) + 'L' + n1(x - s * 0.1) + ' ' + n1(y + s * 0.2) + 'L' + n1(x - s * 0.1) + ' ' + n1(y + s * 0.7) + 'Z"/>'; }

    /* the other models, each drawn for what it says */
    var DRAW = {};
    function box(){ var p = G.pic, side = G.phone ? 0 : 150, top = G.phone ? 64 : 4; return { x: p.x + side, y: p.y + top, w: p.w - 2 * side, h: p.h - top - 4 }; }
    DRAW['central-place'] = function(){
      var B = box(), cx = B.x + B.w / 2, cy = B.y + B.h / 2, s = Math.min(B.w / 7.2, B.h / 6.4), o = '', o1 = '', o2 = '', zl = [];
      function hex(x, y, r, cls){ var p = []; for(var i = 0; i < 6; i++){ var a = Math.PI / 6 + i * Math.PI / 3; p.push(n1(x + r * Math.cos(a)) + ' ' + n1(y + r * Math.sin(a))); } return '<path class="' + cls + '" d="M' + p.join('L') + 'Z"/>'; }
      o += '<rect class="msx-plain" x="' + n1(B.x) + '" y="' + n1(B.y) + '" width="' + n1(B.w) + '" height="' + n1(B.h) + '" rx="16"/>';
      o += hex(cx, cy, s * 3, 'msx-hexL');
      var towns = []; for(var i = 0; i < 6; i++){ var a = i * Math.PI / 3; towns.push([cx + s * 1.73 * Math.cos(a + Math.PI / 6), cy + s * 1.73 * Math.sin(a + Math.PI / 6)]); }
      towns.forEach(function(t){ o += hex(t[0], t[1], s, 'msx-hexM'); });
      var vill = []; towns.forEach(function(t){ for(var k = 0; k < 6; k++){ var a = k * Math.PI / 3; var v = [t[0] + s * 0.58 * Math.cos(a), t[1] + s * 0.58 * Math.sin(a)]; if(!vill.some(function(w){ return Math.hypot(w[0] - v[0], w[1] - v[1]) < 4; }) && Math.hypot(v[0] - cx, v[1] - cy) > s * 0.8) vill.push(v); } });
      o += hex(vill[0][0], vill[0][1], s * 0.33, 'msx-hexS');
      vill.forEach(function(v, i){ o += '<circle class="msx-vill" data-v="' + i + '" cx="' + n1(v[0]) + '" cy="' + n1(v[1]) + '" r="' + n1(Math.max(3, s * 0.08)) + '"/>'; });
      towns.forEach(function(t){ o += '<circle class="msx-town" cx="' + n1(t[0]) + '" cy="' + n1(t[1]) + '" r="' + n1(Math.max(5, s * 0.14)) + '"/>'; });
      o += towerCluster(cx, cy, s * 0.2);
      o1 = '<path class="msx-dike" d="M' + n1(B.x + 18) + ' ' + n1(B.y + 30) + 'L' + n1(B.x + B.w - 30) + ' ' + n1(B.y + 14) + 'L' + n1(B.x + B.w - 14) + ' ' + n1(B.y + B.h - 40) + 'L' + n1(B.x + 40) + ' ' + n1(B.y + B.h - 16) + 'Z"/>';
      o2 = vill.map(function(v){ return '<circle class="msx-closed" cx="' + n1(v[0]) + '" cy="' + n1(v[1]) + '" r="' + n1(Math.max(3.5, s * 0.1)) + '"/>'; }).join('') + towns.slice(0, 3).map(function(t){ return '<path class="msx-car" d="M' + n1(t[0]) + ' ' + n1(t[1]) + 'L' + n1(cx + (t[0] - cx) * 0.3) + ' ' + n1(cy + (t[1] - cy) * 0.3) + '"/>'; }).join('');
      zl = [{ p: [cx, cy - s * 0.5], t: 'City' }, { p: towns[0], t: 'Town' }, { p: [vill[1][0], vill[1][1] - s * 0.3], t: 'Village' }, { p: [vill[0][0], vill[0][1] + s * 0.6], t: 'Market area' }];
      return { base: o, o1: o1, o2: o2, zl: zl, p1: [cx, cy - s * 2.6], p2: [cx, cy + s * 2.7], C: { cx: cx, cy: cy, R: s * 3 } };
    };
    DRAW['least-cost'] = function(){
      var B = box(), a = [B.x + B.w * 0.16, B.y + B.h * 0.72], b = [B.x + B.w * 0.84, B.y + B.h * 0.7], c = [B.x + B.w * 0.5, B.y + B.h * 0.16], o = '', s = Math.min(B.w, B.h) / 12;
      o += '<rect class="msx-plain" x="' + n1(B.x) + '" y="' + n1(B.y) + '" width="' + n1(B.w) + '" height="' + n1(B.h) + '" rx="16"/>';
      o += '<path class="msx-route" d="M' + a.map(n1).join(' ') + 'L' + b.map(n1).join(' ') + 'L' + c.map(n1).join(' ') + 'Z"/>';
      o += '<path class="msx-mine" d="M' + n1(a[0] - s) + ' ' + n1(a[1] + s * 0.6) + 'L' + n1(a[0]) + ' ' + n1(a[1] - s * 0.8) + 'L' + n1(a[0] + s) + ' ' + n1(a[1] + s * 0.6) + 'Z"/>';
      o += '<path class="msx-mine is-coal" d="M' + n1(c[0] - s * 0.8) + ' ' + n1(c[1] + s * 0.5) + 'L' + n1(c[0]) + ' ' + n1(c[1] - s * 0.6) + 'L' + n1(c[0] + s * 0.8) + ' ' + n1(c[1] + s * 0.5) + 'Z"/>';
      o += towerCluster(b[0], b[1], s * 0.7);
      // the plant at the least-cost point: near the mine (the ore loses weight)
      var pl = [a[0] + (b[0] - a[0]) * 0.18 + (c[0] - a[0]) * 0.08, a[1] + (b[1] - a[1]) * 0.18 + (c[1] - a[1]) * 0.08];
      o += '<g class="msx-plant"><rect x="' + n1(pl[0] - s * 0.7) + '" y="' + n1(pl[1] - s * 0.5) + '" width="' + n1(s * 1.4) + '" height="' + n1(s) + '"/><rect x="' + n1(pl[0] + s * 0.3) + '" y="' + n1(pl[1] - s * 1.3) + '" width="' + n1(s * 0.3) + '" height="' + n1(s * 0.9) + '"/></g>';
      o += '<path class="msx-load is-heavy" d="M' + n1(a[0] + s * 0.4) + ' ' + n1(a[1] - s * 0.2) + 'L' + n1(pl[0] - s * 0.8) + ' ' + n1(pl[1] + s * 0.1) + '"/><path class="msx-load" d="M' + n1(pl[0] + s * 0.8) + ' ' + n1(pl[1] + s * 0.1) + 'L' + n1(b[0] - s * 1.1) + ' ' + n1(b[1]) + '"/>';
      var o1 = '<circle class="msx-glow" cx="' + n1(pl[0]) + '" cy="' + n1(pl[1]) + '" r="' + n1(s * 1.6) + '"/>';
      var o2 = '<path class="msx-flight" d="M' + n1(B.x + B.w * 0.5) + ' ' + n1(B.y + B.h * 0.55) + 'Q' + n1(B.x + B.w * 0.7) + ' ' + n1(B.y + B.h * 0.25) + ' ' + n1(B.x + B.w * 0.95) + ' ' + n1(B.y + B.h * 0.18) + '"/>' + plane(B.x + B.w * 0.9, B.y + B.h * 0.2, s * 0.6) + '<g class="msx-chip"><rect x="' + n1(B.x + B.w * 0.5 - s * 0.6) + '" y="' + n1(B.y + B.h * 0.55 - s * 0.6) + '" width="' + n1(s * 1.2) + '" height="' + n1(s * 1.2) + '" rx="3"/></g>';
      return { base: o, o1: o1, o2: o2, zl: [{ p: [a[0], a[1] + s * 1.4], t: 'Ore mine' }, { p: [c[0], c[1] + s * 1.2], t: 'Fuel' }, { p: [b[0], b[1] + s * 1.4], t: 'Market city' }, { p: [pl[0], pl[1] - s * 1.8], t: 'Plant' }], p1: [pl[0] + s * 2.5, pl[1] - s * 2.4], p2: [B.x + B.w * 0.5, B.y + B.h * 0.55 + s * 1.4], C: { cx: B.x + B.w / 2, cy: B.y + B.h / 2, R: B.h / 2 } };
    };
    DRAW.gravity = function(){
      var B = box(), y = B.y + B.h * 0.5, A = [B.x + B.w * 0.22, y], C2 = [B.x + B.w * 0.78, y], T3 = [B.x + B.w * 0.5, B.y + B.h * 0.2], s = Math.min(B.w, B.h) / 10, o = '';
      o += '<rect class="msx-plain" x="' + n1(B.x) + '" y="' + n1(B.y) + '" width="' + n1(B.w) + '" height="' + n1(B.h) + '" rx="16"/>';
      o += '<path class="msx-band" style="stroke-width:' + n1(s * 0.9) + 'px" d="M' + A.map(n1).join(' ') + 'L' + C2.map(n1).join(' ') + '"/>';
      o += '<path class="msx-band is-thin" style="stroke-width:' + n1(s * 0.22) + 'px" d="M' + A.map(n1).join(' ') + 'L' + T3.map(n1).join(' ') + '"/><path class="msx-band is-thin" style="stroke-width:' + n1(s * 0.3) + 'px" d="M' + C2.map(n1).join(' ') + 'L' + T3.map(n1).join(' ') + '"/>';
      o += '<circle class="msx-city" cx="' + n1(A[0]) + '" cy="' + n1(A[1]) + '" r="' + n1(s * 1.5) + '"/><circle class="msx-city" cx="' + n1(C2[0]) + '" cy="' + n1(C2[1]) + '" r="' + n1(s * 1.2) + '"/><circle class="msx-city is-small" cx="' + n1(T3[0]) + '" cy="' + n1(T3[1]) + '" r="' + n1(s * 0.55) + '"/>';
      o += towerCluster(A[0], A[1], s * 0.5) + towerCluster(C2[0], C2[1], s * 0.42);
      var o1 = '<path class="msx-traffic" d="M' + n1(A[0] + s * 1.6) + ' ' + n1(y) + 'L' + n1(C2[0] - s * 1.3) + ' ' + n1(y) + '"/>';
      // a closed border between the two big cities: the wide band is gone, a hairline is left
      var o2 = '<path class="msx-bandcut" style="stroke-width:' + n1(s * 1.0) + 'px" d="M' + n1(A[0] + s * 1.5) + ' ' + n1(y) + 'L' + n1(C2[0] - s * 1.2) + ' ' + n1(y) + '"/><path class="msx-band" style="stroke-width:2px" d="M' + n1(A[0] + s * 1.5) + ' ' + n1(y) + 'L' + n1(C2[0] - s * 1.2) + ' ' + n1(y) + '"/><path class="msx-border" d="M' + n1(B.x + B.w * 0.5) + ' ' + n1(B.y + 6) + 'L' + n1(B.x + B.w * 0.5) + ' ' + n1(B.y + B.h - 6) + '"/>';
      return { base: o, o1: o1, o2: o2, zl: [{ p: [A[0], A[1] + s * 2.1], t: 'Big city' }, { p: [C2[0], C2[1] + s * 1.8], t: 'Big city' }, { p: [T3[0], T3[1] - s * 1.1], t: 'Small town' }, { p: [B.x + B.w * 0.38, y - s * 1.0], t: 'Much interaction' }], p1: [B.x + B.w * 0.5, B.y + B.h * 0.8], p2: [B.x + B.w * 0.5, B.y + B.h * 0.8], C: { cx: B.x + B.w / 2, cy: y, R: B.h / 2 } };
    };
    DRAW.ravenstein = function(){
      var B = box(), cx = B.x + B.w * 0.52, cy = B.y + B.h * 0.5, s = Math.min(B.w, B.h) / 11, o = '';
      o += '<rect class="msx-plain" x="' + n1(B.x) + '" y="' + n1(B.y) + '" width="' + n1(B.w) + '" height="' + n1(B.h) + '" rx="16"/>';
      var towns = [[-3.2, -1.6], [3.0, -1.8], [-2.8, 2.0], [3.2, 1.8]].map(function(q){ return [cx + q[0] * s, cy + q[1] * s]; });
      var vills = []; towns.forEach(function(t, i){ [[-1.2, -0.8], [1.1, -0.9], [-0.9, 1.1], [1.0, 1.0]].forEach(function(q){ vills.push([t[0] + q[0] * s, t[1] + q[1] * s, i]); }); });
      vills.forEach(function(v){ o += arrowS(v, [towns[v[2]][0], towns[v[2]][1]], 'is-short', s * 0.5, s * 0.55) + '<circle class="msx-vill" cx="' + n1(v[0]) + '" cy="' + n1(v[1]) + '" r="' + n1(s * 0.16) + '"/>'; });
      towns.forEach(function(t){ o += arrowS(t, [cx, cy], 'is-step', s * 0.55, s * 1.4) + '<circle class="msx-town" cx="' + n1(t[0]) + '" cy="' + n1(t[1]) + '" r="' + n1(s * 0.3) + '"/>'; });
      o += arrowS([cx, cy], towns[1], 'is-back', s * 1.4, s * 0.55, -18);
      o += '<circle class="msx-city" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(s * 1.2) + '"/>' + towerCluster(cx, cy, s * 0.4);
      var far = [B.x + 12, cy + s * 0.4];
      o += arrowS(far, [cx - s * 1.2, cy + s * 0.3], 'is-long', 0, 6);
      var o1 = '', o2 = '<path class="msx-border" d="M' + n1(B.x + B.w * 0.82) + ' ' + n1(B.y + 6) + 'L' + n1(B.x + B.w * 0.86) + ' ' + n1(B.y + B.h - 6) + '"/>' + [0.2, 0.42, 0.64].map(function(k){ return arrowS([B.x + B.w * 0.98, B.y + B.h * k], [B.x + B.w * 0.74, B.y + B.h * (k + 0.06)], 'is-flee', 0, 0); }).join('') + [0.3, 0.55].map(function(k){ return tent(B.x + B.w * 0.7, B.y + B.h * k, s * 0.5); }).join('');
      return { base: o, o1: o1, o2: o2, zl: [{ p: [cx, cy + s * 1.7], t: 'Big city' }, { p: [towns[2][0], towns[2][1] + s * 0.7], t: 'Town' }, { p: [vills[0][0], vills[0][1] - s * 0.5], t: 'Village' }, { p: [B.x + B.w * 0.2, cy + s * 0.9], t: 'Long move' }], p1: [B.x + B.w * 0.5, B.y + 18], p2: [B.x + B.w * 0.78, B.y + B.h * 0.85], C: { cx: cx, cy: cy, R: B.h / 2 } };
    };
    function arrowS(a, b, cls, g0, g1, bendv){
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, x0 = a[0] + ux * g0, y0 = a[1] + uy * g0, x1 = b[0] - ux * g1, y1 = b[1] - uy * g1;
      var bd = bendv || 0, mx = (x0 + x1) / 2 - uy * bd, my = (y0 + y1) / 2 + ux * bd, ang = Math.atan2(y1 - my, x1 - mx), hl = 8;
      return '<g class="msx-arr ' + cls + '"><path d="M' + n1(x0) + ' ' + n1(y0) + 'Q' + n1(mx) + ' ' + n1(my) + ' ' + n1(x1) + ' ' + n1(y1) + '"/><path class="h" d="M' + n1(x1) + ' ' + n1(y1) + 'L' + n1(x1 - hl * Math.cos(ang - 0.45)) + ' ' + n1(y1 - hl * Math.sin(ang - 0.45)) + 'L' + n1(x1 - hl * Math.cos(ang + 0.45)) + ' ' + n1(y1 - hl * Math.sin(ang + 0.45)) + 'Z"/></g>';
    }
    function tent(x, y, s){ return '<path class="msx-tent" d="M' + n1(x - s) + ' ' + n1(y + s * 0.6) + 'L' + n1(x) + ' ' + n1(y - s * 0.6) + 'L' + n1(x + s) + ' ' + n1(y + s * 0.6) + 'Z"/>'; }
    DRAW.rostow = function(){
      var B = box(), n = 5, sw = B.w / n, o = '', hs = (B.h - 40) / n, zl = [];
      o += '<rect class="msx-plain" x="' + n1(B.x) + '" y="' + n1(B.y) + '" width="' + n1(B.w) + '" height="' + n1(B.h) + '" rx="16"/>';
      for(var i = 0; i < n; i++){ var x = B.x + i * sw, top = B.y + B.h - 14 - (i + 1) * hs; o += '<rect class="msx-stair s' + i + '" x="' + n1(x + 3) + '" y="' + n1(top) + '" width="' + n1(sw - 6) + '" height="' + n1(B.y + B.h - 14 - top) + '" rx="6"/>'; o += stairArt(i, x + sw / 2, top + 16, Math.min(sw, hs) * 0.32); zl.push({ p: [x + sw / 2, top - 12], t: X().zones[i] }); }
      var dot = function(i, cls){ var x = B.x + i * sw + sw / 2, top = B.y + B.h - 14 - (i + 1) * hs; return [x, top - 34]; };
      var o1 = (function(){ var p = [0, 1, 2, 3, 4].map(function(i){ var q = dot(i); return n1(q[0]) + ' ' + n1(q[1] + 6); }); return '<path class="msx-climb" d="M' + p.join('L') + '"/>'; })();
      var q0 = dot(0), q4 = dot(4);
      var o2 = '<path class="msx-jump" d="M' + n1(q0[0]) + ' ' + n1(q0[1] + 6) + 'Q' + n1((q0[0] + q4[0]) / 2) + ' ' + n1(B.y + 10) + ' ' + n1(q4[0]) + ' ' + n1(q4[1] + 6) + '"/>' + derrick(q0[0] + sw * 0.3, B.y + B.h - 30, Math.min(sw, hs) * 0.35);
      return { base: o, o1: o1, o2: o2, zl: zl, p1: [B.x + B.w * 0.3, B.y + 18], p2: [B.x + B.w * 0.5, B.y + 40], C: { cx: B.x + B.w / 2, cy: B.y + B.h / 2, R: B.h / 2 } };
    };
    function stairArt(i, x, y, s){ if(i === 0) return '<path class="x-row" d="M' + n1(x - s) + ' ' + n1(y) + 'h' + n1(2 * s) + 'M' + n1(x - s) + ' ' + n1(y + 6) + 'h' + n1(2 * s) + '"/>'; if(i === 1) return '<path class="x-row" d="M' + n1(x - s) + ' ' + n1(y) + 'h' + n1(s) + '"/><rect class="x-h x-small" x="' + n1(x + 2) + '" y="' + n1(y - 4) + '" width="' + n1(s * 0.6) + '" height="' + n1(s * 0.5) + '"/>'; if(i === 2) return '<path class="x-fac" d="M' + n1(x - s) + ' ' + n1(y + s * 0.5) + 'v' + n1(-s * 0.7) + 'l' + n1(s * 0.6) + ' ' + n1(-s * 0.3) + 'v' + n1(s * 0.3) + 'l' + n1(s * 0.6) + ' ' + n1(-s * 0.3) + 'v' + n1(s) + 'z"/>'; if(i === 3) return '<path class="x-fac" d="M' + n1(x - s) + ' ' + n1(y + s * 0.5) + 'v' + n1(-s * 0.7) + 'l' + n1(s * 0.6) + ' ' + n1(-s * 0.3) + 'v' + n1(s * 0.3) + 'l' + n1(s * 0.6) + ' ' + n1(-s * 0.3) + 'v' + n1(s) + 'z"/><rect class="x-chim" x="' + n1(x + s * 0.5) + '" y="' + n1(y - s) + '" width="' + n1(s * 0.25) + '" height="' + n1(s) + '"/>'; return '<rect class="x-tower" x="' + n1(x - s * 0.6) + '" y="' + n1(y - s * 0.6) + '" width="' + n1(s * 0.5) + '" height="' + n1(s * 1.1) + '"/><rect class="x-h x-big" x="' + n1(x + s * 0.1) + '" y="' + n1(y) + '" width="' + n1(s * 0.6) + '" height="' + n1(s * 0.5) + '"/>'; }
    function derrick(x, y, s){ return '<path class="msx-derrick" d="M' + n1(x - s * 0.5) + ' ' + n1(y) + 'L' + n1(x) + ' ' + n1(y - s * 1.8) + 'L' + n1(x + s * 0.5) + ' ' + n1(y) + 'M' + n1(x - s * 0.3) + ' ' + n1(y - s * 0.6) + 'H' + n1(x + s * 0.3) + 'M' + n1(x - s * 0.15) + ' ' + n1(y - s * 1.2) + 'H' + n1(x + s * 0.15) + '"/>'; }
    DRAW['world-system'] = function(){
      var B = box(), cx = B.x + B.w / 2, cy = B.y + B.h / 2, R = Math.min(B.w, B.h) / 2 - 8, o = '';
      o += '<circle class="msx-tier t3" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(R) + '"/><circle class="msx-tier t2" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(R * 0.64) + '"/><circle class="msx-tier t1" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(R * 0.3) + '"/>';
      o += towerCluster(cx, cy, R * 0.07);
      [200, 320].forEach(function(a){ var t = a * Math.PI / 180; o += arrowS([cx + R * 0.9 * Math.cos(t), cy + R * 0.9 * Math.sin(t)], [cx + R * 0.34 * Math.cos(t), cy + R * 0.34 * Math.sin(t)], 'is-raw', 0, 0); });
      [60].forEach(function(a){ var t = a * Math.PI / 180; o += arrowS([cx + R * 0.34 * Math.cos(t), cy + R * 0.34 * Math.sin(t)], [cx + R * 0.9 * Math.cos(t), cy + R * 0.9 * Math.sin(t)], 'is-goods', 0, 0); });
      var t1 = 200 * Math.PI / 180, bean = [cx + R * 0.82 * Math.cos(t1), cy + R * 0.82 * Math.sin(t1)];
      var o1 = '<ellipse class="msx-bean" cx="' + n1(bean[0]) + '" cy="' + n1(bean[1]) + '" rx="' + n1(R * 0.06) + '" ry="' + n1(R * 0.045) + '"/><ellipse class="msx-bean is-roast" cx="' + n1(cx - R * 0.12) + '" cy="' + n1(cy + R * 0.05) + '" rx="' + n1(R * 0.06) + '" ry="' + n1(R * 0.045) + '"/>';
      var o2 = '<path class="msx-country" d="M' + n1(cx + R * 0.1) + ' ' + n1(cy - R * 0.15) + 'Q' + n1(cx + R * 0.6) + ' ' + n1(cy - R * 0.4) + ' ' + n1(cx + R * 0.92) + ' ' + n1(cy - R * 0.1) + 'Q' + n1(cx + R * 0.7) + ' ' + n1(cy + R * 0.35) + ' ' + n1(cx + R * 0.15) + ' ' + n1(cy + R * 0.12) + 'Z"/>';
      return { base: o, o1: o1, o2: o2, zl: [{ p: [cx, cy - R * 0.17], t: 'Core' }, { p: [cx, cy - R * 0.48], t: 'Semi-periphery' }, { p: [cx, cy - R * 0.82], t: 'Periphery' }, { p: [cx - R * 0.6, cy + R * 0.55], t: 'Raw goods in' }, { p: [cx + R * 0.5, cy + R * 0.62], t: 'Products out' }], p1: [bean[0], bean[1] + R * 0.14], p2: [cx + R * 0.55, cy - R * 0.32], C: { cx: cx, cy: cy, R: R } };
    };
    // the transitions: a chart over the stages (shared look with Population lab)
    DRAW.chart = function(id){
      var B = box(), dtm = id === 'dtm', n = dtm ? 5 : 4, o = '', x0 = B.x + 34, x1 = B.x + B.w - 10, y0 = B.y + 10, y1 = B.y + B.h - 26, sw = (x1 - x0) / n, zl = [];
      o += '<rect class="msx-plain" x="' + n1(B.x) + '" y="' + n1(B.y) + '" width="' + n1(B.w) + '" height="' + n1(B.h) + '" rx="16"/>';
      for(var i = 0; i < n; i++){ o += '<rect class="msx-band2 b' + (i % 2) + '" x="' + n1(x0 + i * sw) + '" y="' + n1(y0) + '" width="' + n1(sw) + '" height="' + n1(y1 - y0) + '"/>'; zl.push({ p: [x0 + i * sw + sw / 2, y1 + 14], t: X().zones[i] }); }
      var X0 = function(u){ return x0 + u * (x1 - x0); }, Y = function(v){ return y1 - v * (y1 - y0); };
      function curve(f, cls){ var p = []; for(var u = 0; u <= 1.0001; u += 0.02) p.push(n1(X0(u)) + ' ' + n1(Y(f(u)))); return '<path class="' + cls + '" d="M' + p.join('L') + '"/>'; }
      var sig = function(u, c, k){ return 1 / (1 + Math.exp(-(u - c) * k)); };
      var lab;
      if(dtm){
        var birth = function(u){ return 0.86 - 0.62 * sig(u, 0.5, 12) - (u > 0.82 ? (u - 0.82) * 0.4 : 0); }, death = function(u){ return 0.82 - 0.62 * sig(u, 0.28, 14) + (u > 0.84 ? (u - 0.84) * 0.55 : 0); };
        o += curve(birth, 'msx-cv is-birth') + curve(death, 'msx-cv is-death');
        lab = [{ p: [X0(0.1), Y(0.86) - 12], t: 'Births' }, { p: [X0(0.42), Y(death(0.42)) + 16], t: 'Deaths' }];
      } else {
        var inf = function(u){ return 0.82 - 0.7 * sig(u, 0.4, 9); }, chr = function(u){ return 0.12 + 0.7 * sig(u, 0.45, 9); };
        o += curve(inf, 'msx-cv is-death') + curve(chr, 'msx-cv is-birth');
        lab = [{ p: [X0(0.12), Y(0.8) - 12], t: 'Infectious' }, { p: [X0(0.85), Y(chr(0.85)) - 14], t: 'Chronic' }];
      }
      var o1 = dtm ? ['1750', '1800', '1880', '1950'].map(function(yr, i){ return '<path class="msx-year" d="M' + n1(x0 + i * sw) + ' ' + n1(y0) + 'V' + n1(y1) + '"/>'; }).join('') : '<circle class="msx-here" cx="' + n1(X0(0.88)) + '" cy="' + n1(Y(0.1)) + '" r="7"/>';
      var o2 = dtm ? '<rect class="msx-hot" x="' + n1(x0 + 4 * sw) + '" y="' + n1(y0) + '" width="' + n1(sw) + '" height="' + n1(y1 - y0) + '"/>' : '<path class="msx-bump" d="M' + n1(X0(0.82)) + ' ' + n1(Y(inf(0.82))) + 'Q' + n1(X0(0.9)) + ' ' + n1(Y(0.42)) + ' ' + n1(X0(0.98)) + ' ' + n1(Y(inf(0.98))) + '"/>';
      lab.push({ p: [x0 + 70, y0 + 14], t: dtm ? 'Rate per 1,000' : 'Share of deaths' });
      return { base: o, o1: o1, o2: o2, zl: zl.concat(lab), p1: [B.x + B.w * 0.5, B.y + 24], p2: [x0 + (dtm ? 4.5 : 3.5) * sw, y0 + 40], C: { cx: B.x + B.w / 2, cy: B.y + B.h / 2, R: B.h / 2 } };
    };

    /* ---------------------------------------------------- paint: the lens decides what shows */
    function paint(){
      if(!G || !EL.D) return;
      var t = st.t, a1 = clamp(1 - Math.abs(t - 1), 0, 1), a2 = clamp(t - 1, 0, 1), D = EL.D, x = X(), id = st.model;
      sO1.setAttribute('opacity', n1(a1 * 100) / 100); sO2.setAttribute('opacity', n1(a2 * 100) / 100); sO1.style.opacity = n1(a1 * 100) / 100; sO2.style.opacity = n1(a2 * 100) / 100;
      // the real place moves in as the lens reaches it: water slides, a city turns to its site
      if(EL.move1){ var C = D.C; EL.move1.setAttribute('transform', 'translate(' + n1((1 - Math.min(1, t)) * C.R * (id === 'von-thunen' ? 0 : 1.3)) + ' ' + n1((1 - Math.min(1, t)) * C.R * (id === 'von-thunen' ? 1.3 : 0)) + ')'); }
      if(EL.rot) sPic.style.transform = 'rotate(' + n1(180 * Math.min(1, t)) + 'deg)';
      var at = Math.round(t), rest = Math.abs(t - at) < 0.02 && !raf;
      var boxes = [], o = [], f = G.f;
      lens.el.classList.toggle('is-moving', !rest);
      stopBtns.forEach(function(b, i){ b.setAttribute('aria-pressed', String(rest && at === i)); });
      if(rest){
        // zone labels (all stops), then the stop's own words
        // zone labels at The model and A real place (a city turned to its site: Hoyt's turns half way round); at Where it
        // fails the picture no longer follows the model, so only the case is named
        if(at < 2) (D.zl || []).forEach(function(z){ var p = id === 'hoyt' && at === 1 ? [2 * D.C.cx - z.p[0], 2 * D.C.cy - z.p[1]] : z.p; o.push(pill(p[0], p[1], z.t, f.lab, 'is-zone', boxes, AROUND)); });
        if(at === 0){
          // the four assumptions: in the side columns on a wide screen, in two rows above the drawing on a phone
          var tg = ctx().fails.tags, side = !G.phone;
          tg.forEach(function(t2, i){ var px = side ? (i < 2 ? G.pic.x + 76 : G.pic.x + G.pic.w - 76) : G.pic.x + G.pic.w * (i % 2 ? 0.74 : 0.26), py = side ? G.pic.y + G.pic.h * (0.3 + 0.4 * (i % 2)) : G.pic.y + 18 + 28 * Math.floor(i / 2); o.push(pill(px, py, t2, f.pill, 'is-assume', boxes, side ? AROUND : [[0, 0], [-24, 0], [24, 0]], [G.pic.x + 2, G.pic.y + 2, G.pic.x + G.pic.w - 2, G.picB])); });
        } else {
          var S = at === 1 ? x.fit : x.fail, pp = at === 1 ? D.p1 : D.p2;
          o.push(pill(pp[0], pp[1], S.place, f.pill + 1, at === 1 ? 'is-fit' : 'is-fail', boxes, AROUND));
          o.push(pill(pp[0], pp[1] + f.pill + 18, S.note, f.pill, at === 1 ? 'is-fitn' : 'is-failn', boxes, AROUND));
        }
        gLab.innerHTML = o.join('');
        var c = at === 0 ? x.c0 : at === 1 ? x.fit.c : x.fail.c;
        takeShow(st.take && at === 2 ? takeaway() : null);
        cause.set([{ t: c[0], role: at === 0 ? 'model' : at === 1 ? 'fit' : 'fail' }, { t: c[1], role: 'why' }, { t: c[2], role: at === 2 ? 'fail' : 'fit' }], at === 0 ? 'Assumes:' : at === 1 ? 'Fits:' : 'Fails:');
        live.textContent = ctx().name + '. ' + STOPS[at] + ': ' + c.join(', ') + '.';
        svg.setAttribute('aria-label', ctx().name + ', ' + STOPS[at].toLowerCase() + ': ' + c.join(', '));
      } else {
        gLab.innerHTML = '';
        var to = t > (raf ? st.t : t) ? Math.ceil(t) : Math.round(t);
        cause.set([{ t: STOPS[Math.round(t)] + '…', role: 'model' }]);
        takeShow(null);
      }
    }
    function takeaway(){ var c = ctx(); return 'A model is a useful simplification: ' + lowerFirst(c.claim) + ' Real places break its assumptions, so use it to compare, not to predict.'; }
    function lowerFirst(s){ return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }

    /* ---------------------------------------------------- picking a model */
    function pickModel(id, how){
      if(!byId[id] || !byId[id].explore) return;
      stopAnim(); closeShelf(false);
      st.model = id; st.t = 0; st.take = false; seen = {}; lens.value(0);
      try{ var u = new URL(location.href); u.searchParams.set('model', id); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){}
      xfade(); placeControls(); draw(); refHtml();
      if(how === 'shelf') pickBtn.focus();
    }
    function openShelf(){ hideCue(true); tourDid('pick'); st.shelf = true; shelf.hidden = false; pickBtn.setAttribute('aria-expanded', 'true'); var b = shelf.querySelector('[data-m="' + st.model + '"]'); [].forEach.call(shelf.querySelectorAll('.msx-shelf-b'), function(x){ x.setAttribute('aria-pressed', String(x === b)); }); (b || shelf.querySelector('button')).focus(); }
    function closeShelf(focus){ st.shelf = false; shelf.hidden = true; pickBtn.setAttribute('aria-expanded', 'false'); if(focus) pickBtn.focus(); }
    pickBtn.addEventListener('click', function(){ if(st.shelf) closeShelf(true); else openShelf(); });
    shelf.addEventListener('click', function(e){ var b = e.target.closest('.msx-shelf-b'); if(b){ pickModel(b.getAttribute('data-m'), 'shelf'); return; } if(e.target.closest('.msx-shelf-x')) closeShelf(true); });
    shelf.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ e.stopPropagation(); closeShelf(true); } });
    prevBtn.addEventListener('click', function(){ hideCue(true); var i = ORDER.indexOf(st.model); pickModel(ORDER[(i + ORDER.length - 1) % ORDER.length]); });
    nextBtn.addEventListener('click', function(){ hideCue(true); var i = ORDER.indexOf(st.model); pickModel(ORDER[(i + 1) % ORDER.length]); });
    stopBtns.forEach(function(b, i){ b.addEventListener('click', function(){ hideCue(true); tourDid('lens'); glideTo(i); }); });
    // an arrow key is a whole stop (review 2026-12-23: the range's 0.01 step glided back to the same stop); Home and End
    // keep the range's own behavior
    lens.input.addEventListener('keydown', function(e){ var k = e.key, d = k === 'ArrowRight' || k === 'ArrowUp' || k === 'PageUp' ? 1 : k === 'ArrowLeft' || k === 'ArrowDown' || k === 'PageDown' ? -1 : 0; if(!d) return; e.preventDefault(); var to = clamp(Math.round(st.t) + d, 0, 2); hideCue(true); tourDid('lens'); if(to !== Math.round(st.t) || Math.abs(st.t - to) > 0.02) glideTo(to); });

    /* ---------------------------------------------------- "?" */
    function refHtml(){
      var c = ctx(), x = c.explore, F = c.fails;
      ref.innerHTML = '<h3 class="ls-title-l">Help and reference</h3><p><button type="button" class="tk2-how msx-how">Show me how</button></p>' +
        '<p><b>How to use it.</b> Pick a model with the button at the top of the picture (or the arrows). Drag the lens under the picture, or tap a stop: <b>The model</b> shows the model with its assumptions tagged; <b>A real place</b> lays it on a real city or region; <b>Where it fails</b> shows a real case that breaks one assumption.</p>' +
        '<h4>' + esc(c.name) + '</h4><p>' + esc(c.claim) + (c.origin ? ' ' + esc(c.origin) : '') + '</p>' +
        '<p><b>It assumes:</b></p><ul>' + F.assume.map(function(a){ return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' +
        '<p><b>A real place:</b> ' + esc(x.fit.place) + '. ' + esc(x.fit.c.join(', ')) + '.</p>' +
        '<p><b>Where it fails:</b> ' + esc(x.fail.place) + '. ' + esc((F.cases.filter(function(k){ return x.fail.place.indexOf(k.text.split(/[ ,]/)[0]) === 0 || k.text.indexOf(x.fail.place.split(/[ ,]/)[0]) > -1; })[0] || F.cases[0]).text) + '</p>' +
        '<p><b>Its limits:</b></p><ul>' + c.limits.right.map(function(r){ return '<li>' + esc(r.t) + '</li>'; }).join('') + '</ul>' +
        (st.model === 'gravity' ? '<p><b>The formula:</b> interaction between two places ≈ (population 1 × population 2) ÷ distance². Halve the distance and the interaction is four times as large.</p>' : '') +
        (st.model === 'dtm' || st.model === 'epidemiological' ? '<p>The full population road, with birth and death rates, pyramids and towns at each stage, is in <a href="population-lab.html">Population lab</a>. Stage 5 is debated: it is not part of the original model.</p>' : '') +
        (st.model === 'world-system' ? '<p>Countries are only “often classed as” core, semi-periphery or periphery: lists differ by source and change over time.</p>' : '') +
        '<p class="hug-small">The cities and plains are drawn as the model expects, not as maps of the real places; the real place is named on the picture. In Test yourself: build the model, read it off a drawn map, apply it to a case and find where it fails.</p>' +
        '<h4>All models</h4><ul>' + SHELF.map(function(g){ return '<li>' + esc(g[0]) + ': ' + g[1].map(function(id){ return esc(SHORTNAME[id]); }).join(', ') + '</li>'; }).join('') + '<li>In Test yourself only: Malthus, types of diffusion, boundary types, bid-rent, rank-size and the galactic city (see also Diffusion lab, Borders lab and City lab).</li></ul>';
      var how = ref.querySelector('.msx-how'); if(how) how.addEventListener('click', function(){ startTour(true); });
    }
    function startTour(force){
      if(tour) tour.stop();
      tour = K.tour({ key: 'aphug-ms', label: 'Show me how', steps: [
        { id: 'lens', text: 'Drag the lens (or tap a stop): from the model, to a real place, to where it fails.', target: function(){ return lens.el; } },
        { id: 'look', text: 'At The model, the tags name what the model assumes. At the other stops, the place is named on the picture.', target: function(){ return sceneBox; } },
        { id: 'pick', text: 'Pick another model here. Fifteen are drawn, from von Thünen to Wallerstein.', target: function(){ return pickBtn; } }
      ] });
      tour.start(force);
    }
    function tourDid(id){ if(tour && tour.active()) tour.did(id); }

    var ro = new ResizeObserver(function(){ if(onScreen) layoutNow(false); }); ro.observe(sceneBox);
    window.addEventListener('resize', function(){ if(onScreen) layoutNow(false); });
    refHtml();
    window.__msx = {
      S: function(){ return JSON.parse(JSON.stringify(st)); }, G: function(){ return G; }, busy: function(){ return !!raf || performance.now() < busyUntil; },
      set: function(o){ stopAnim(); if(o.model && o.model !== st.model){ pickModel(o.model); } Object.keys(o).forEach(function(k){ if(k !== 'model') st[k] = o[k]; }); if(o.t != null) lens.value(st.t); if(o.shelf === true) openShelf(); else if(o.shelf === false) closeShelf(false); paint(); },
      ctx: function(){ return ctx(); }, D: function(){ return EL.D; }, ORDER: ORDER
    };
    return {
      stage: stage, ref: ref, cur: function(){ return ctx(); },
      shown: function(m){ onScreen = m === 'explore'; if(!onScreen){ stopAnim(); closeShelf(false); if(tour) tour.stop(); if(G){ st.t = Math.round(st.t); lens.value(st.t); paint(); } } else { layoutNow(true); cueL.show(); } },
      ready: function(s){ LS = s; layoutNow(true); }
    };
  }

  /* ======================================================= test yourself */
  function quiz(host, data){
    var all = data.contexts || [], open = all.filter(function(c){ return !locked(c); }), shut = all.filter(locked);
    var d2 = {}; Object.keys(data).forEach(function(k){ d2[k] = data[k]; });
    d2.contexts = open.length ? open : all;
    var shown = { host: null, p: null, fig: null };
    function show(which){
      if(!shown.host || !shown.p || shown.fig === which) return;
      shown.fig = which;
      var p = shown.p, f = which === 'apply' ? p.figs.apply : which === 'read' ? p.figs.read : null;
      if(f) applyFig(shown.host, f);
      else { var ctx = all.filter(function(c){ return c.id === p.ctx; })[0]; shown.host.innerHTML = modelFig(ctx, p.steps[0].model); }
      var st = T.studioOf(host); if(st && st.fit) setTimeout(function(){ st.fit(); }, 0);
    }
    T.drill(host, d2, { slug: SLUG, noun: 'drill', newLabel: 'New problem', typeLabel: 'Model', mixedLabel: 'Any model',
      types: d2.contexts.map(function(c){ return { value: c.types[0], label: c.name }; }),
      generate: function(r, ctx, type){ return MS.generate(r, ctx, type); },
      title: function(p){ return p.title; },
      extra: function(el, p){ el.innerHTML = '<div class="ms-qfig"></div>'; shown = { host: el.querySelector('.ms-qfig'), p: p, fig: null }; show(p.steps[0].fig); },
      onStep: function(s){ var p = shown.p, i = p.steps.indexOf(s), nx = p.steps[i + 1]; if(nx) show(nx.fig); } });
    var sel = document.querySelector('.cd-more .bt-pick select');
    if(shut.length && open.length){
      var more = document.querySelector('.cd-more .bt-more-b'), c = core(), g = c && c.gate ? c.gate('tools', SLUG, 'transition-model') : '';
      if(more){ var n = document.createElement('div'); n.className = 'ms-qgate'; n.innerHTML = '<p class="bt-small">Free: the demographic transition drills. The drills for the other ' + shut.length + ' models are part of Premium; Explore stays free for all of them.</p>' + g; more.appendChild(n); var dm = more.closest('details'); if(dm) dm.hidden = false; }
    }
    return {
      pick: function(ctx){ if(sel && ctx && [].some.call(sel.options, function(o){ return o.value === ctx.types[0]; })){ sel.value = ctx.types[0]; sel.dispatchEvent(new Event('change')); } }
    };
  }
})();
