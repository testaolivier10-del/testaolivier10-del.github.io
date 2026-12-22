/* AP® Environmental Science tool framework: what every trainer, skills tool and drill
   page shares (docs/apenv-architecture.md, "Tools"; the standards in
   docs/anp-tools-contract.md). Forked from ApPhysTools (docs/apenv-spec.md
   decision 1), with `setup` and `unit` drill steps (the calculation graders). A tool is its script (environmental-science/assets/tools/<slug>.js),
   its model (environmental-science/assets/tools/math/<slug>.js, ApEnvMath.<camelSlug>)
   and its data file (environmental-science/data/tools/<slug>.json); the generator serves a
   filtered copy at assets/tool-data/<slug>.json (only items whose topic is
   published) and points #app[data-src] at it. Plots (axes, curves with
   discontinuities, open and closed points, shading, tangent and secant
   lines, draggable points, an animation loop) are in env-plot.js
   (ApEnvPlot); math text is ApEnvTex (env-math.js).

     ApEnvTools.mount(slug, fn)   load the data; fn(app, data) when the tool
                                  is live, else say which unit it arrives with
     Controls (real form elements, 44 px targets, visible values):
       slider({ id, label, min, max, step, value, unit, decimals, onInput })
         <input type=range> with its value shown and -/+ buttons
       choiceSelect({ id, label, options: [{ value, label }], value, onChange })
       announcer(el) -> say(text): a polite live region, debounced
     Pictures and tables:
       plot(spec) -> accessible SVG string (axes, grid, curves, points, bars,
         error bars; role="img" with a label); dataTable(cols, rows, caption)
     Questions and the mini FRQ:
       questions(host, items, stimuli, slug)  ApEnvQuestions, recorded here
       frq(host, frq, slug)                   rubric self-score + sample answer
     Skills problems:
       skillTool(app, data, { slug, kind, decorate })  practice (seeded) and
         authored problems; auto-checked parts; worked solution after Check
     Step drills (seeded, checked step by step with targeted feedback):
       drill(app, data, { slug, generate, types, extra, onVol })
     Explore, then test yourself (apchem decision 21):
       modes(app, { explore(pane), quiz(pane), studio? }) the two-mode switch
       studioPane(pane, studio, { stage, dock, caption, why, details })
       cue(text) "Start here"; moreHtml(inner) "More options"; explain(el, head, body) one line + "Why?"
     Recording: record(slug, items) -> ApEnvCore.toolResult, so every item
       (id "<tool>:<content>:<item>") reaches mastery and the review queue.
     Page frame (phone first): frame(app, data, { noun, howTitle }) -> { pick,
       area }: the problem, then the picker row behind "More options", then
       "About this <noun>" (intro and how it works), both closed.
     keepGoing(host, { topic, also }) -> the "Keep going" strip after a graded
       problem: the topic's lesson and notes, its glossary terms (from
       assets/glossary.json), and lessons for any other topic missed. */
(function(){
  'use strict';
  var M = window.ApEnvMath, Q = window.ApEnvQuestions;
  var uid = 0, unitMap = {};
  function nid(p){ return (p || 'bt') + '-' + (++uid); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* Plain text of a node or an HTML string: each formula reads as its TeX's
     plain reading (ApEnvTex.text), never as its MathML plus its annotation. */
  function plainText(node){
    if(typeof node === 'string'){ var d = document.createElement('div'); d.innerHTML = node; node = d; }
    else node = node.cloneNode(true);
    if(node.querySelectorAll) Array.prototype.slice.call(node.querySelectorAll('math')).forEach(function(m){
      var a = m.querySelector('annotation'), tex = a ? a.textContent : '', t;
      if(tex && window.ApEnvTex) t = window.ApEnvTex.text(tex);
      else { if(a) a.parentNode.removeChild(a); t = m.textContent; }
      m.parentNode.replaceChild(document.createTextNode(' ' + t + ' '), m);
    });
    return node.textContent.replace(/\s+/g, ' ').replace(/ ([.,;:?!)])/g, '$1').trim();
  }
  /* A problem text as one line of caption html: its words (escaped), inline
     emphasis and every formula as its rendered MathML; tables, figures and
     form controls are left out, and blocks run together with a space. */
  var CAP_INLINE = { b: 1, strong: 1, i: 1, em: 1, sub: 1, sup: 1 }, CAP_SKIP = { table: 1, figure: 1, svg: 1, input: 1, select: 1, textarea: 1, button: 1, details: 1, script: 1, style: 1 };
  function capHtml(node){
    function walk(n){
      if(n.nodeType === 3) return esc(n.nodeValue);
      if(n.nodeType !== 1) return '';
      var tag = n.tagName.toLowerCase();
      if(tag === 'math') return n.outerHTML;
      if(CAP_SKIP[tag] || (n.classList && n.classList.contains('sr-only'))) return '';
      var inner = Array.prototype.map.call(n.childNodes, walk).join('');
      if(CAP_INLINE[tag]) return '<' + tag + '>' + inner + '</' + tag + '>';
      return /^(p|div|li|ul|ol|br|h[1-6]|section)$/.test(tag) ? ' ' + inner + ' ' : inner;
    }
    return Array.prototype.map.call(node.childNodes, walk).join('').replace(/\s+/g, ' ').replace(/ ([.,;:?!)])/g, '$1').trim();
  }
  function F(x, d){ var s = M.fixed(x, d == null ? 2 : d); return s.charAt(0) === '-' ? '−' + s.slice(1) : s; }
  function core(){ return window.ApEnvCore; }
  function base(){ return window.ApEnvBase || '../'; }
  function report(id){ return window.LevlReport ? '<span class="bt-report">' + window.LevlReport.button('apenv', id) + '</span>' : ''; }
  function event(name, data){ try{ core() && core().event(name, data); }catch(e){} }

  /* ------------------------------------------------------- mounting */
  function mount(slug, fn){
    var app = document.getElementById('app');
    if(!app) return;
    var src = app.getAttribute('data-src');
    app.classList.add('bt-app');
    app.innerHTML = '<p class="bt-loading">Loading the tool…</p>';
    fetch(src).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(data){
      if(!data.live){
        app.innerHTML = '<p class="env-soon">This tool arrives with ' + esc(data.arrives || 'its unit') + '. Meanwhile, read the <a href="' + base() + 'learn.html">free notes</a>.</p>';
        return;
      }
      app.innerHTML = '';
      unitMap = data.units || {};
      if(data.status === 'placeholder') app.insertAdjacentHTML('beforeend', '<p class="bt-draft"><b>Draft content.</b> These scenarios are waiting for review by an environmental science teacher. Spot a problem? Use Report a problem.</p>');
      // Tool Studio (docs/tools-calm.md): pages.json `studio: true` puts
      // data-studio on #app. modes() and drill() then place their parts in
      // the frame; a trainer's explore view places its own (o.studio).
      var studio = app.getAttribute('data-studio') && window.LevlStudio ? studioFrame(app, slug) : null;
      fn(app, data);
      if(studio) studioRest(app, studio);
    }).catch(function(e){ try{ console.error(e); }catch(x){}
      app.innerHTML = '<p class="env-soon" role="alert">The tool could not load. Check your connection and reload the page.</p>';
    });
  }

  /* ------------------------------------------------------- controls */
  function decimalsOf(step){ var s = String(step); return s.indexOf('.') < 0 ? 0 : s.length - s.indexOf('.') - 1; }
  function slider(o){
    var id = o.id || nid('sl'), d = o.decimals != null ? o.decimals : decimalsOf(o.step || 1);
    var el = document.createElement('div');
    el.className = 'bt-ctl bt-slider';
    var txt = function(v){ return F(v, d) + (o.unit ? ' ' + o.unit : ''); };
    el.innerHTML = '<label for="' + id + '">' + esc(o.label) + '</label>' +
      '<div class="bt-slider-row"><button type="button" class="bt-step" data-d="-1" aria-label="Decrease ' + esc(o.label.toLowerCase()) + '">−</button>' +
      '<input type="range" id="' + id + '" min="' + o.min + '" max="' + o.max + '" step="' + o.step + '" value="' + o.value + '">' +
      '<button type="button" class="bt-step" data-d="1" aria-label="Increase ' + esc(o.label.toLowerCase()) + '">+</button>' +
      '<output for="' + id + '" class="bt-out" aria-hidden="true"></output></div>' + (o.hint ? '<p class="bt-hint">' + o.hint + '</p>' : '');
    var input = el.querySelector('input'), out = el.querySelector('output');
    function show(){ var v = +input.value; out.textContent = txt(v); input.setAttribute('aria-valuetext', txt(v)); }
    function set(v, fire){
      v = Math.min(o.max, Math.max(o.min, Math.round(v / o.step) * o.step));
      input.value = String(M.round(v, d + 2)); show();
      if(fire && o.onInput) o.onInput(+input.value);
    }
    input.addEventListener('input', function(){ show(); if(o.onInput) o.onInput(+input.value); });
    el.querySelectorAll('.bt-step').forEach(function(b){
      b.addEventListener('click', function(){ set(+input.value + (+b.getAttribute('data-d')) * o.step, true); });
    });
    show();
    return { el: el, input: input, value: function(){ return +input.value; }, set: set,
      disable: function(off){ input.disabled = off; el.querySelectorAll('button').forEach(function(b){ b.disabled = off; }); el.classList.toggle('is-off', !!off); } };
  }
  function choiceSelect(o){
    var id = o.id || nid('sel');
    var el = document.createElement('div');
    el.className = 'bt-ctl bt-select';
    el.innerHTML = '<label for="' + id + '">' + esc(o.label) + '</label><select id="' + id + '">' + o.options.map(function(x){
      return '<option value="' + esc(x.value) + '"' + (String(x.value) === String(o.value) ? ' selected' : '') + '>' + esc(x.label) + '</option>';
    }).join('') + '</select>';
    var s = el.querySelector('select');
    s.addEventListener('change', function(){ if(o.onChange) o.onChange(s.value); });
    return { el: el, select: s, value: function(){ return s.value; }, set: function(v){ s.value = v; } };
  }
  function announcer(el){
    var t = null;
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('role', 'status');
    return function(text, now){
      clearTimeout(t);
      if(now){ el.textContent = text; return; }
      t = setTimeout(function(){ el.textContent = text; }, 450);
    };
  }

  /* ---------------------------------------------------------- plots */
  /* spec: { w, h, title, x: { label, unit, min, max, step, categories }, y: {...},
     curves: [{ cls, points: [[x, y]], dashed }], points: [{ x, y, cls, square, err }],
     bars: [{ name, value, err, cls }], vline: { x, cls, label } }
     Returns an SVG string: role="img" with an aria-label summarizing it. */
  function ticks(a){
    var out = [], st = a.step;
    for(var v = Math.ceil(a.min / st - 1e-9) * st; v <= a.max + 1e-9; v += st) out.push(M.round(v, 6));
    return out;
  }
  function plot(s){
    var W = s.w || 560, H = s.h || 330, L = 66, R = 16, T = 16, B = 56;
    var pw = W - L - R, ph = H - T - B;
    var cats = s.x.categories;
    var sx = cats ? function(i){ return L + pw * (i + 0.5) / cats.length; } : function(v){ return L + (v - s.x.min) / (s.x.max - s.x.min) * pw; };
    var sy = function(v){ return T + ph - (v - s.y.min) / (s.y.max - s.y.min) * ph; };
    var clampY = function(v){ return Math.max(T, Math.min(T + ph, sy(v))); };
    var p = [];
    ticks(s.y).forEach(function(v){ p.push('<line class="grid" x1="' + L + '" x2="' + (L + pw) + '" y1="' + sy(v).toFixed(1) + '" y2="' + sy(v).toFixed(1) + '"/><text class="tick" x="' + (L - 7) + '" y="' + (sy(v) + 4).toFixed(1) + '" text-anchor="end">' + F(v, decimalsOf(s.y.step)) + '</text>'); });
    if(cats) cats.forEach(function(c, i){ p.push('<text class="tick" x="' + sx(i).toFixed(1) + '" y="' + (T + ph + 18) + '" text-anchor="middle">' + esc(c) + '</text>'); });
    else ticks(s.x).forEach(function(v){ p.push('<line class="grid" y1="' + T + '" y2="' + (T + ph) + '" x1="' + sx(v).toFixed(1) + '" x2="' + sx(v).toFixed(1) + '"/><text class="tick" x="' + sx(v).toFixed(1) + '" y="' + (T + ph + 18) + '" text-anchor="middle">' + F(v, decimalsOf(s.x.step)) + '</text>'); });
    if(s.y.min < 0 && s.y.max > 0) p.push('<line class="zero" x1="' + L + '" x2="' + (L + pw) + '" y1="' + sy(0).toFixed(1) + '" y2="' + sy(0).toFixed(1) + '"/>');
    p.push('<line class="axis" x1="' + L + '" y1="' + (T + ph) + '" x2="' + (L + pw) + '" y2="' + (T + ph) + '"/><line class="axis" x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (T + ph) + '"/>');
    // Short outward ticks on both axes, the way a printed figure has them.
    ticks(s.y).forEach(function(v){ p.push('<line class="atick" x1="' + (L - 4) + '" x2="' + L + '" y1="' + sy(v).toFixed(1) + '" y2="' + sy(v).toFixed(1) + '"/>'); });
    if(!cats) ticks(s.x).forEach(function(v){ p.push('<line class="atick" y1="' + (T + ph) + '" y2="' + (T + ph + 4) + '" x1="' + sx(v).toFixed(1) + '" x2="' + sx(v).toFixed(1) + '"/>'); });
    if(s.vline) p.push('<line class="vline ' + (s.vline.cls || '') + '" x1="' + sx(s.vline.x).toFixed(1) + '" x2="' + sx(s.vline.x).toFixed(1) + '" y1="' + T + '" y2="' + (T + ph) + '"/>');
    (s.bars || []).forEach(function(b, i){
      var bw = Math.min(70, pw / cats.length * 0.55), x = sx(i) - bw / 2, y0 = sy(Math.max(0, s.y.min)), y1 = sy(b.value);
      p.push('<rect class="bar ' + (b.cls || 's1') + '" x="' + x.toFixed(1) + '" y="' + Math.min(y0, y1).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.abs(y1 - y0).toFixed(1) + '"/>');
      if(b.err) p.push(errBar(sx(i), clampY(b.value + b.err), clampY(b.value - b.err)));
    });
    (s.curves || []).forEach(function(c){
      if(!c.points.length) return;
      p.push('<polyline class="series ' + (c.cls || 's1') + (c.dashed ? ' dashed' : '') + '" points="' + c.points.map(function(q){ return sx(q[0]).toFixed(1) + ',' + clampY(q[1]).toFixed(1); }).join(' ') + '"/>');
    });
    (s.points || []).forEach(function(q){
      var x = cats ? sx(q.x) : sx(q.x), y = sy(q.y);
      if(q.err) p.push(errBar(x, clampY(q.y + q.err), clampY(q.y - q.err)));
      p.push(q.square ? '<rect class="pt ' + (q.cls || 's2') + '" x="' + (x - 4.5).toFixed(1) + '" y="' + (y - 4.5).toFixed(1) + '" width="9" height="9"/>' : '<circle class="pt ' + (q.cls || 's2') + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5"/>');
    });
    var lab = function(a){ return esc(a.label + (a.unit ? ' (' + a.unit + ')' : '')); };
    p.push('<text class="lbl" x="' + (L + pw / 2) + '" y="' + (H - 10) + '" text-anchor="middle">' + lab(s.x) + '</text>');
    p.push('<text class="lbl" transform="translate(15 ' + (T + ph / 2) + ') rotate(-90)" text-anchor="middle">' + lab(s.y) + '</text>');
    return '<svg class="env-svg bt-plot" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(s.title || 'Graph') + '">' + p.join('') + '</svg>';
  }
  function errBar(x, y1, y2){ return '<path class="err" d="M' + x.toFixed(1) + ' ' + y1.toFixed(1) + 'V' + y2.toFixed(1) + 'M' + (x - 6).toFixed(1) + ' ' + y1.toFixed(1) + 'h12M' + (x - 6).toFixed(1) + ' ' + y2.toFixed(1) + 'h12"/>'; }
  function niceMax(v){ if(v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))); var ms = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for(var i = 0; i < ms.length; i++) if(v <= ms[i] * p + 1e-9) return ms[i] * p; return 10 * p; }
  function niceStep(span, n){ var raw = span / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))); var ms = [1, 2, 2.5, 5, 10]; for(var i = 0; i < ms.length; i++) if(raw <= ms[i] * p + 1e-9) return ms[i] * p; return 10 * p; }
  function wrapTable(inner, label){ return '<div class="table-wrap" tabindex="0" role="region" aria-label="' + esc(label || 'Data table') + '">' + inner + '</div>'; }
  function dataTable(cols, rows, caption){
    return wrapTable('<table class="env-data">' + (caption ? '<caption>' + caption + '</caption>' : '') + '<thead><tr>' + cols.map(function(c){ return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function(r){ return '<tr>' + r.map(function(v, i){ return i === 0 ? '<th scope="row">' + v + '</th>' : '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>', caption ? String(caption).replace(/<[^>]+>/g, '') : 'Table: ' + cols.join(', ').replace(/<[^>]+>/g, ''));
  }
  function wrapTables(html){ return String(html).replace(/<table\b[\s\S]*?<\/table>/g, function(t){ var c = /<caption>([\s\S]*?)<\/caption>/.exec(t); return wrapTable(t, c ? c[1].replace(/<[^>]+>/g, '') : 'Data table'); }); }
  function box(title, html, open){
    return '<details class="bt-how"' + (open ? ' open' : '') + '><summary>' + esc(title) + '</summary><div class="bt-how-body">' + wrapTables(html) + '</div></details>';
  }

  /* ----------------------------------------------------- page frame */
  /* The interactive piece comes first, so on a phone the problem is on the
     first screen: a one-line picker, the problem, then the intro and the
     how-it-works text in one disclosure below (open from 900 px up). */
  function aboutHtml(data, o){
    if(!data.intro && !data.howItWorks) return '';
    return '<details class="bt-about"><summary>About this ' + esc(o.noun || 'tool') + '</summary><div class="bt-about-body">' +
      (data.intro ? '<div class="bt-intro">' + data.intro + '</div>' : '') +
      (data.howItWorks ? '<h3 class="bt-about-h">' + esc(o.howTitle || 'How it works') + '</h3><div class="bt-how-body">' + wrapTables(data.howItWorks) + '</div>' : '') + '</div></details>';
  }
  function frame(app, data, o){
    o = o || {};
    // The problem first; the kind picker (and any mode radios) behind "More
    // options" right under it, then "About this ..." (closed).
    app.insertAdjacentHTML('beforeend', '<section class="bt-problem cd-problem"' + (o.hid ? ' aria-labelledby="' + o.hid + '"' : '') + '></section>' +
      '<details class="bt-more cd-more" hidden><summary>More options <span class="bt-more-hint">' + esc(o.moreHint || 'choose the kind of problem') + '</span></summary><div class="bt-more-b"><div class="bt-pick cd-pick"></div>' + (o.before || '') + '</div></details>' + aboutHtml(data, o));
    var more = app.querySelector('.cd-more');
    if(o.before) more.hidden = false;
    // Closed at every width: the problem is what a student lands on.
    return { pick: app.querySelector('.bt-pick'), area: app.querySelector('.cd-problem') };
  }

  /* ------------------------------------------- simple first, depth on tap */
  /* cue(text) -> { el, done() }: the one first step, written next to the
     control it names ("Drag the slider to add base"). done() quiets it after
     the first action, so it stays as a label but stops shouting. */
  function cue(text){
    var el = document.createElement('p');
    el.className = 'bt-cue';
    el.innerHTML = '<span class="bt-cue-k">Start here</span> <span class="bt-cue-t">' + text + '</span>';
    return { el: el, done: function(){ el.classList.add('is-done'); } };
  }
  /* moreHtml(inner, hint): the extra settings and notes behind one "More
     options" disclosure (closed), with a short hint of what is inside. */
  function moreHtml(inner, hint){
    return '<details class="bt-more"><summary>More options' + (hint ? ' <span class="bt-more-hint">' + esc(hint) + '</span>' : '') + '</summary><div class="bt-more-b">' + inner + '</div></details>';
  }
  /* explain(el, head, body): one short line in view, the reasoning behind
     "Why?". Redraws keep the same nodes, so an open "Why?" stays open while
     the student keeps dragging. */
  function explain(el, head, body){
    if(!el) return;
    var box = el.querySelector(':scope > .bt-say');
    if(!box){
      el.innerHTML = '<div class="tx-where bt-say"><p class="bt-say-h"></p><details class="bt-why"><summary>Show the reasoning</summary><div class="bt-why-b"></div></details></div>';
      box = el.querySelector('.bt-say');
    }
    Array.prototype.slice.call(el.children).forEach(function(c){ if(c !== box) c.remove(); });
    box.querySelector('.bt-say-h').innerHTML = head;
    var d = box.querySelector('.bt-why');
    d.hidden = !body;
    box.querySelector('.bt-why-b').innerHTML = body || '';
    return box;
  }
  /* A compact "Kind" picker for the frame's pick row: a label and a select
     on one line. */
  function kindPicker(host, o){
    var sel = choiceSelect({ label: o.label || 'Problem type', options: [{ value: '', label: o.mixed || 'Any kind' }].concat(o.options), value: o.value || '', onChange: o.onChange });
    sel.el.classList.add('bt-inline');
    host.appendChild(sel.el);
    var more = host.closest('.bt-more'); if(more) more.hidden = false;
    return sel;
  }

  /* --------------------------------------------------- keep going */
  /* After a graded problem: where to learn the topic, and its words. Links
     only to built pages (ApEnvCurriculum topic.built); glossary terms are the
     ones the topic teaches, linked to glossary.html#t-<id>. */
  var glossP = null;
  function glossary(){
    if(!glossP) glossP = (window.LevlGlossary && window.LevlGlossary.load ? window.LevlGlossary.load()
      : fetch(base() + 'assets/glossary.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }));
    return glossP;
  }
  function topicOf(id){
    var C = window.ApEnvCurriculum;
    return C && C.topics ? C.topics.filter(function(t){ return t.id === id; })[0] || null : null;
  }
  function keepGoing(host, o){
    if(!host || !o || !o.topic) return null;
    var t = topicOf(o.topic);
    if(!t || !t.built) return null;
    var B = base(), kid = nid('kg');
    var also = (o.also || []).filter(function(x, i, a){ return x && x !== o.topic && a.indexOf(x) === i; }).map(topicOf).filter(function(x){ return x && x.built; });
    var el = document.createElement('aside');
    el.className = 'bt-keep';
    el.setAttribute('aria-labelledby', kid);
    el.innerHTML = '<h3 id="' + kid + '">Keep going</h3><ul class="bt-keep-links">' +
      '<li><a href="' + B + 'lessons/' + t.id + '.html"><span class="bt-keep-k">Lesson</span>' + esc(t.title) + '</a></li>' +
      '<li><a href="' + B + 'notes/' + t.id + '.html"><span class="bt-keep-k">Notes</span>' + esc(t.title) + '</a></li>' +
      also.map(function(a){ return '<li><a href="' + B + 'lessons/' + a.id + '.html"><span class="bt-keep-k">You missed a step on</span>' + esc(a.title) + '</a></li>'; }).join('') +
      '</ul><div class="bt-keep-terms" hidden></div>';
    host.appendChild(el);
    glossary().then(function(d){
      var ids = [o.topic].concat(also.map(function(a){ return a.id; }));
      var terms = (d.terms || []).filter(function(g){ return ids.indexOf(g.topic) > -1; }).slice(0, 5);
      if(!terms.length || !el.isConnected) return;
      var box = el.querySelector('.bt-keep-terms');
      box.innerHTML = '<p class="bt-keep-k">Glossary</p><ul>' + terms.map(function(g){ return '<li><a href="' + B + 'glossary.html#t-' + encodeURIComponent(g.id) + '">' + esc(g.term) + '</a></li>'; }).join('') + '</ul>';
      box.hidden = false;
    }).catch(function(){});
    return el;
  }

  /* ------------------------------------------------------ recording */
  /* The generator writes data.units (topic -> unit or skills chapter) into
     every served tool file, so a record carries its unit even before the
     curriculum lists the topic. */
  function unitOf(it){ return it.unit || unitMap[it.topic] || (core() && core().unitOf ? core().unitOf(it.topic) : ''); }
  function record(slug, items, extra){
    var c = core();
    if(!c || !c.toolResult) return;
    c.toolResult(slug, items.map(function(it){
      return { id: it.id, correct: !!it.correct, topic: it.topic, unit: unitOf(it), practice: it.practice, level: it.level || 'apply', diff: it.diff || 2, group: it.group };
    }), extra);
  }

  /* -------------------------------------------- stimulus questions */
  /* Items use the question bank format (docs/apenv-architecture.md) with
     ids "<tool>:<content>:<n>". They are graded and explained by
     ApEnvQuestions and recorded here, so the tool's tally counts them. */
  function stimulusOf(s){
    var tabs = (s.tables || (s.table ? [s.table] : [])).map(function(t){ return dataTable(t.cols, t.rows, t.caption); }).join('');
    return { kind: s.kind, title: s.title, html: (s.text || '') + tabs + (s.html ? wrapTables(s.html) : '') };
  }
  function questions(host, items, stimuli, slug){
    var st = {};
    Object.keys(stimuli || {}).forEach(function(k){ st[k] = stimulusOf(stimuli[k]); });
    var list = items.map(function(q){ var c = Object.assign({}, q); c.unit = unitOf(q); return c; });
    Q.hydrate(host, list, { record: false, onAnswer: function(res){
      var q = res.q;
      record(slug, [{ id: q.id, correct: res.correct, topic: q.topic, unit: q.unit, practice: q.practice, level: q.level, diff: q.diff, group: 'questions' }]);
      event('apenv-tool-question', { tool: slug, correct: !!res.correct });
    } }, st);
  }

  /* --------------------------------------------------- the mini FRQ */
  /* frq: { id, title, intro, stimulus?, parts: [{ label, prompt, points,
     practice, rubric: [{ point, accept: [] }], sample }], topic }. The same
     part format as data/frq/<id>.json. The student writes, then opens the
     rubric, ticks the points earned and sees a sample answer. Each part is
     recorded as one item, right when every point in it was ticked. */
  function frq(host, f, slug){
    var key = 'apenv_frqdraft_' + slug + '_' + f.id;
    var saved = {};
    try{ saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; }catch(e){ saved = {}; }
    var total = f.parts.reduce(function(n, p){ return n + p.points; }, 0);
    var hid = nid('frq');
    var sec = document.createElement('section');
    sec.className = 'bt-frq';
    sec.setAttribute('aria-labelledby', hid);
    sec.innerHTML = '<h2 id="' + hid + '">' + esc(f.title || 'Mini free-response question') + ' <small>' + total + ' points</small></h2>' +
      (f.intro ? '<div class="bt-frq-intro">' + wrapTables(f.intro) + '</div>' : '') +
      f.parts.map(function(p, k){
        var tid = hid + '-a' + k;
        return '<div class="bt-frq-part" data-k="' + k + '"><p class="bt-frq-prompt"><b>(' + esc(p.label) + ')</b> ' + p.prompt + ' <span class="bt-pts">' + p.points + ' point' + (p.points === 1 ? '' : 's') + '</span></p>' +
          '<label for="' + tid + '" class="bt-small">Your answer to part (' + esc(p.label) + ')</label><textarea id="' + tid + '" rows="4">' + esc(saved[k] || '') + '</textarea><div class="bt-frq-score"></div></div>';
      }).join('') +
      '<div class="bt-actions"><button type="button" class="btn-press sm bt-frq-show">Show the rubric and a sample answer</button></div><div class="bt-frq-total" role="status" aria-live="polite"></div>';
    host.appendChild(sec);
    sec.querySelectorAll('textarea').forEach(function(t, k){
      t.addEventListener('input', function(){ saved[k] = t.value; try{ localStorage.setItem(key, JSON.stringify(saved)); }catch(e){} });
    });
    var show = sec.querySelector('.bt-frq-show'), tot = sec.querySelector('.bt-frq-total');
    show.addEventListener('click', function(){
      show.disabled = true;
      f.parts.forEach(function(p, k){
        var box = sec.querySelector('.bt-frq-part[data-k="' + k + '"] .bt-frq-score');
        box.innerHTML = '<fieldset class="bt-rubric"><legend>Rubric for part (' + esc(p.label) + '): tick each point your answer earns</legend>' +
          p.rubric.map(function(r, j){ var cid = hid + '-r' + k + '-' + j; return '<div class="bt-check-row"><input type="checkbox" id="' + cid + '" data-k="' + k + '"><label for="' + cid + '">' + r.point + (r.accept && r.accept.length ? '<span class="bt-accept">Also accept: ' + r.accept.join('; ') + '</span>' : '') + '</label></div>'; }).join('') +
          '</fieldset><div class="bt-sample"><p class="bt-sample-k">Sample full-credit answer</p>' + p.sample + '</div>';
      });
      sec.querySelector('.bt-actions').innerHTML = '<button type="button" class="btn-press sm bt-frq-save">Save my score</button>' + report(slug + ':' + f.id + ':frq');
      var boxes = sec.querySelectorAll('.bt-rubric input');
      function count(){ var n = 0; boxes.forEach(function(b){ if(b.checked) n++; }); return n; }
      boxes.forEach(function(b){ b.addEventListener('change', function(){ tot.textContent = 'Your score: ' + count() + ' of ' + total + ' points.'; }); });
      tot.textContent = 'Your score: 0 of ' + total + ' points. Tick the points your answer earns.';
      var first = sec.querySelector('.bt-rubric input'); if(first) first.focus();
      sec.querySelector('.bt-frq-save').addEventListener('click', function(){
        var items = f.parts.map(function(p, k){
          var mine = sec.querySelectorAll('.bt-rubric input[data-k="' + k + '"]'), got = 0;
          mine.forEach(function(b){ if(b.checked) got++; });
          return { id: slug + ':' + f.id + ':' + p.label, correct: got === p.rubric.length, topic: p.topic || f.topic, unit: f.unit, practice: p.practice, level: 'analyze', diff: 3, group: 'frq' };
        });
        record(slug, items);
        event('apenv-tool-frq', { tool: slug, score: count(), total: total });
        this.disabled = true;
        tot.textContent = 'Saved: ' + count() + ' of ' + total + ' points. Parts you did not earn in full are in your review queue.';
      });
    });
  }

  /* -------------------------------------------------- skills problems */
  function seedFromUrl(){
    try{ var m = /[?&#]seed=(\d+)/.exec(location.search + location.hash); if(m) return +m[1]; }catch(e){}
    return 0;
  }
  function freshSeed(){ return 10000 + Math.floor(Math.random() * 89999); }
  /* no-repeat: start (the same in every course adapter; scripts/test/tools-no-repeat.test.mjs)
     A new problem draws fresh seeds, up to 25, until one makes a problem the
     student has not seen lately: first a new text, else at least new numbers
     (the whole problem differs). Recent problems are kept per tool and kind,
     the last 30, for this visit and in sessionStorage over a reload. When 25
     tries find nothing new the pool is used up: the older half is forgotten
     and it tries once more, so a small pool cycles instead of looping. The
     seed returned made the problem shown, so its code and link still open it. */
  var RECENT = {};
  function sigOf(x){ x = String(x == null ? '' : x); for(var h = 5381, i = 0; i < x.length; i++) h = (h * 33 + x.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + x.length; }
  function probSigs(p){ var j = ''; try{ j = JSON.stringify(p) || ''; }catch(e){} return { t: sigOf((p && typeof p.text === 'string' && p.text) || j), j: sigOf(j) }; }
  function recentOf(key){
    if(RECENT[key]) return RECENT[key];
    var sk = 'levl_recent_' + key, st = null;
    try{ st = JSON.parse(sessionStorage.getItem(sk)); }catch(e){}
    var t = st && Array.isArray(st.t) ? st.t : [], j = st && Array.isArray(st.j) ? st.j : [];
    function keep(){ try{ sessionStorage.setItem(sk, JSON.stringify({ t: t, j: j })); }catch(e){} }
    function put(list, s){ var i = list.indexOf(s); if(i > -1) list.splice(i, 1); list.push(s); if(list.length > 30) list.splice(0, list.length - 30); }
    return (RECENT[key] = {
      fresh: function(p){ var g = probSigs(p); return t.indexOf(g.t) < 0 ? 2 : j.indexOf(g.j) < 0 ? 1 : 0; },
      add: function(p){ var g = probSigs(p); put(t, g.t); put(j, g.j); keep(); },
      forget: function(){ t.splice(0, Math.ceil(t.length / 2)); j.splice(0, Math.ceil(j.length / 2)); keep(); }
    });
  }
  function unseenSeed(rec, make){
    for(var round = 0; round < 2; round++){
      var alt = 0;
      for(var k = 0; k < 25; k++){
        var s = freshSeed(), n;
        try{ n = rec.fresh(make(s)); }catch(e){ return s; }
        if(n === 2) return s;
        if(n === 1 && !alt) alt = s;
      }
      if(alt) return alt;
      rec.forget();
    }
    return freshSeed();
  }
  /* no-repeat: end */
  /* A part's answer field (number) or option list (choice). */
  function partHtml(p, pid){
    if(p.type === 'choice'){
      return '<fieldset class="bt-part bt-part-choice" data-key="' + p.key + '"><legend>' + esc(p.label) + '</legend>' + p.options.map(function(o, i){
        var id = pid + '-' + i;
        return '<div class="bt-radio"><input type="radio" name="' + pid + '" id="' + id + '" value="' + i + '"><label for="' + id + '">' + esc(o) + '</label></div>';
      }).join('') + '<div class="bt-part-fb"></div></fieldset>';
    }
    var hint = 'Round to ' + p.d + ' decimal place' + (p.d === 1 ? '' : 's') + '.';
    return '<div class="bt-part bt-part-num" data-key="' + p.key + '"><label for="' + pid + '">' + esc(p.label) + (p.unit ? ' <span class="bt-unit">(' + esc(p.unit) + ')</span>' : '') + '</label>' +
      '<span class="bt-num-row"><input type="text" id="' + pid + '" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="' + pid + '-h"></span>' +
      '<span class="bt-small" id="' + pid + '-h">' + (p.d === 0 ? 'A whole number.' : hint) + '</span><div class="bt-part-fb"></div></div>';
  }
  function gradePart(p, el){
    if(p.type === 'choice'){
      var c = el.querySelector('input:checked');
      var pick = c ? +c.value : -1;
      return { answered: pick > -1, correct: pick === p.correct, shown: p.options[p.correct] };
    }
    var raw = el.querySelector('input').value, x = Q.parseNumber(raw);
    return { answered: !isNaN(x), correct: !isNaN(x) && Math.abs(x - p.answer) <= p.tol + 1e-9, shown: F(p.answer, p.d) + (p.unit ? ' ' + p.unit : '') };
  }
  function skillTool(app, data, o){
    var P = window.ApEnvProblems, slug = o.slug, kind = o.kind;
    var contexts = data.contexts || [], problems = data.problems || [];
    var mode = contexts.length ? 'practice' : 'set', seed = seedFromUrl() || (contexts.length ? unseenSeed(recentOf(slug), practiceInput) : freshSeed()), at = 0;
    var gid = nid('sk');
    var fr = frame(app, data, { noun: 'tool', hid: gid + '-h', howTitle: data.howItWorksTitle || 'The formulas and how this tool checks you',
      before: contexts.length && problems.length ? '<fieldset class="bt-modes"><legend>Problems</legend>' +
        '<div class="bt-radio"><input type="radio" name="' + gid + '-m" id="' + gid + '-mp" value="practice"' + (mode === 'practice' ? ' checked' : '') + '><label for="' + gid + '-mp">Practice: new numbers every time</label></div>' +
        '<div class="bt-radio"><input type="radio" name="' + gid + '-m" id="' + gid + '-ms" value="set"' + (mode === 'set' ? ' checked' : '') + '><label for="' + gid + '-ms">Worked set: ' + problems.length + ' fixed problem' + (problems.length === 1 ? '' : 's') + '</label></div>' +
      '</fieldset>' : '' });
    var area = fr.area;
    app.querySelectorAll('.bt-modes input').forEach(function(r){ r.addEventListener('change', function(){ mode = r.value; at = 0; draw(true); }); });

    // Practice mode: no repeats until the pool runs out (no-repeat above).
    function practiceInput(sd){ var r = M.rng(sd), ctx = r.pick(contexts); return P.generate[kind](r, ctx); }
    function current(){
      if(mode === 'set'){ var pr = problems[at]; return { input: pr.input, topic: pr.topic, unit: pr.unit, cid: pr.id, title: 'Problem ' + (at + 1) + ' of ' + problems.length, text: pr.text || pr.input.text }; }
      var r = M.rng(seed), ctx = r.pick(contexts), input = P.generate[kind](r, ctx);
      return { input: input, topic: ctx.topic, unit: ctx.unit, cid: ctx.id, title: 'Practice problem', code: seed, text: input.text };
    }
    function draw(focus){
      var cur = current(), sol = P.solve[kind](cur.input), done = false;
      if(cur.code) recentOf(slug).add(cur.input);
      area.innerHTML = '<div class="bt-prob-head"><h2 id="' + gid + '-h">' + esc(cur.title) + '</h2>' + (cur.code ? '<p class="bt-code">Problem code <b>' + cur.code + '</b> <a href="?seed=' + cur.code + '">Link to this problem</a></p>' : '') + '</div>' +
        '<div class="bt-context">' + (cur.text || '') + '</div>' + (sol.table ? wrapTables(sol.table) : '') +
        (sol.chart && o.chart ? '<div class="bt-chart">' + o.chart(sol.chart, cur.input) + '</div>' : '') +
        '<form class="bt-parts" novalidate>' + sol.parts.map(function(p, i){ return partHtml(p, gid + '-p' + i); }).join('') +
        '<div class="bt-actions"><button type="submit" class="btn-press sm">Check answers</button></div></form>' +
        '<div class="bt-result" role="status" aria-live="polite"></div><div class="bt-solution" hidden></div>' +
        '<div class="bt-next"></div>';
      if(o.decorate) o.decorate(area, cur.input, sol);
      var form = area.querySelector('form');
      form.addEventListener('submit', function(e){
        e.preventDefault();
        if(done) return;
        var res = sol.parts.map(function(p, i){ return gradePart(p, form.querySelector('[data-key="' + p.key + '"]')); });
        var blank = res.filter(function(x){ return !x.answered; }).length;
        if(blank === res.length){ area.querySelector('.bt-result').textContent = 'Answer at least one part first.'; return; }
        done = true;
        var right = 0;
        sol.parts.forEach(function(p, i){
          var el = form.querySelector('[data-key="' + p.key + '"]'), r = res[i];
          if(r.correct) right++;
          el.classList.add(r.correct ? 'is-right' : 'is-wrong');
          el.querySelectorAll('input').forEach(function(x){ if(x.type === 'text') x.readOnly = true; else x.disabled = true; });
          el.querySelector('.bt-part-fb').innerHTML = '<span class="env-mark ' + (r.correct ? 'ok">Correct' : 'no">' + (r.answered ? 'Not quite' : 'Not answered')) + '</span>' + (r.correct ? '' : ' <span class="bt-key">Answer: ' + esc(r.shown) + '</span>');
        });
        form.querySelector('.bt-actions').innerHTML = report(slug + ':' + cur.cid);
        var solEl = area.querySelector('.bt-solution');
        solEl.hidden = false;
        solEl.innerHTML = '<h3>Worked solution</h3><ol class="bt-steps">' + sol.steps.map(function(s){ return '<li>' + wrapTables(s) + '</li>'; }).join('') + '</ol>';
        area.querySelector('.bt-result').textContent = right + ' of ' + sol.parts.length + ' parts right. The worked solution follows.';
        record(slug, sol.parts.map(function(p, i){
          return { id: slug + ':' + cur.cid + ':' + p.key, correct: res[i].correct, topic: (data.partTopics && data.partTopics[p.key]) || cur.topic, practice: p.practice, level: 'apply', diff: 2, group: p.key };
        }));
        event('apenv-skill-check', { tool: slug, correct: right, total: sol.parts.length });
        var nx = area.querySelector('.bt-next');
        nx.innerHTML = mode === 'practice' ? '<button type="button" class="btn-press sm bt-again">New problem</button>'
          : (at < problems.length - 1 ? '<button type="button" class="btn-press sm bt-again">Next problem</button>' : '<p>That is the whole set. Switch to Practice for new numbers.</p>');
        var again = nx.querySelector('.bt-again');
        if(again) again.addEventListener('click', function(){ if(mode === 'practice') seed = unseenSeed(recentOf(slug), practiceInput); else at++; draw(true); });
        keepGoing(nx, { topic: cur.topic, also: sol.parts.filter(function(p, i){ return !res[i].correct; }).map(function(p){ return data.partTopics && data.partTopics[p.key]; }) });
        solEl.querySelector('h3').setAttribute('tabindex', '-1');
        solEl.querySelector('h3').focus();
      });
      if(focus){ var h = area.querySelector('h2'); h.setAttribute('tabindex', '-1'); h.focus(); }
    }
    draw(false);
  }

  /* ------------------------------------------------- step drills */
  /* drill(app, data, o): the shared page for the seeded step drills
     (calculations, cycles, chains). Every
     problem comes from o.generate(rng, context, type), a pure ApEnvMath
     generator, so the validator and the page run the same numbers. A
     problem is { ctx, topic, text, steps: [...], solution: [...] }; a step
     is one of
       num    { cell, unit?, d? }          a number, graded by ApEnvMath.diagnose
       setup  { cell: setupCell(...) }    a typed setup with a live preview, graded
                                           by ApEnvMath.diagnoseSetup (value, brackets,
                                           x 100, units cancelling)
       unit   { cell: unitCell(...) }     a number and its unit in two boxes, graded
                                           by ApEnvMath.diagnoseUnit (value and unit apart)
       vol    { cell, max }                a volume read off a graph (number + slider)
       row    { row, cells: [cell...] }    one row of an ICE table, a cell per species
       coef   { row, cells: [cell...] }    the change row, typed as −x, +2x, 0
       choice { options, optionsHtml?, correct, fixed?, why: [...] }
     Each step is checked on its own; a wrong answer gets the feedback for
     the specific slip it matches, and the student can try again or show the
     answer. The first try is what is recorded, as "<slug>:<context>:<step>".
     o: { slug, generate, types?: [{ value, label }], typeLabel?, contexts?,
     extra(host, problem, api)?, onVol(v, step, api)?, onStep(step, right, api)?,
     title(problem)?, newLabel? } */
  // Environmental science drills have no ICE "coef" rows; the step kind stays
  // for a tool that wants a row of symbolic cells, parsed by its own model.
  var parseCoef = function(raw){ return M.parseCoef ? M.parseCoef(raw) : numOf(raw); };
  var coefText = function(x){ return M.coefText ? M.coefText(x) : String(x); };
  function numOf(raw){ return Q.parseNumber(String(raw || '').replace(/%\s*$/, '')); }
  function shownNum(c, d){ return d != null ? F(c.answer, d) : M.fmt(c.answer, 3); }
  /* One method hint per step (tool-audit X1): the step's own hint, else the
     tool's (o.method(step, problem) -> html), else one for the kind of step.
     It says how to get there, never the answer. */
  function methodOf(s, p, o){
    var m = s.hint || (o.method && o.method(s, p)) || '';
    if(m) return m;
    var lab = String(s.label || '').replace(/<[^>]+>/g, '');
    if(s.kind === 'setup') return 'Write the formula in words first, then put each number from the problem in its place. Keep brackets around a difference before you divide, and multiply by 100 for a percent.';
    if(s.kind === 'unit') return 'Work the number out (from your setup, if there is one), keeping every digit until the end. Then write the unit the question asks for (%, mg/L, kg/day...).';
    if(/table/i.test(lab)) return 'Find the row and column you need in the table, then read the value where they meet.';
    if(s.kind === 'vol' || /^read\b|graph|curve/i.test(lab)) return 'Find the point on the picture first, then read straight across (or down) to the axis and use its scale.';
    if(s.kind === 'num') return 'Find the numbers you need in the problem or on the picture, then do one operation at a time.';
    if(s.kind === 'choice') return 'Look at the picture and the numbers first. Rule out the options that contradict them, then pick the one that also explains why.';
    return 'Use the numbers in the problem, one step at a time.';
  }
  /* What the student typed or picked, for drawing on the stage. */
  function attemptOf(s, input, uIn, el){
    var a = { kind: s.kind, key: s.key };
    if(s.kind === 'num' || s.kind === 'vol'){ a.raw = input.value.trim(); a.value = numOf(a.raw); a.text = a.raw + (s.unit ? ' ' + s.unit : ''); }
    else if(s.kind === 'unit'){ a.raw = input.value.trim(); a.value = numOf(a.raw); a.unit = uIn.value.trim(); a.text = a.raw + (a.unit ? ' ' + a.unit : ''); }
    else if(s.kind === 'setup'){ a.raw = input.value.trim(); var r = a.raw ? M.evaluate(a.raw, s.cell.setup.bind || {}, s.cell.setup.units || []) : null; a.value = r && r.ok ? r.value : NaN; a.text = a.raw + (r && r.ok && !/^[-+]?[\d.,]+$/.test(a.raw) ? ' = ' + M.fmt(r.value, 4) : ''); }
    else if(s.kind === 'choice'){ var c = el.querySelector('input:checked'); a.pick = c ? +c.value : -1; a.text = a.pick > -1 ? plainText(String(s.options[a.pick])) : ''; }
    return a;
  }
  /* The key as text, for the stage card after Show the answer. */
  function keyText(s){
    if(s.kind === 'num' || s.kind === 'vol') return shownNum(s.cell, s.d) + (s.unit ? ' ' + s.unit : '');
    if(s.kind === 'unit') return window.ApEnvGrade.formatKey(s.cell.numeric);
    if(s.kind === 'setup') return s.cell.setup.answer;
    if(s.kind === 'choice') return plainText(String(s.options[s.correct]));
    return '';
  }
  /* No authored slip matched a number: say which way it is off. */
  function gapNote(c, x){
    if(!isFinite(x) || !c || !isFinite(c.answer)) return '';
    if(c.answer < 0 && x < 0) return (x < c.answer ? 'Too large a decrease.' : 'Too small a decrease.') + ' Use the method, then check again.';
    return (x > c.answer ? 'Too high.' : 'Too low.') + ' Use the method, then check again.';
  }
  /* Finished card takeaways (accuracy check F6b): the worked solution's last line, unless it reads oddly on its
     own (a pronoun, a bare result); then TAKE[slug][type] gives the problem type its own short line: a string, or
     function(p, last, sol) on plain text ('' keeps the last line). */
  var TAKE = {
    'air-pollution': {
      reduce: function(p, last, sol){ var m = /emissions of ([^.]+)\./.exec(plainText(p.text || '')); return m && sol.length > 1 ? m[1].charAt(0).toUpperCase() + m[1].slice(1) + '. ' + sol[0] + ' Acid rain: ' + (/^It causes/.test(last) ? 'yes.' : 'no, that comes from SO₂ and NOx.') : ''; },
      pct: 'Percent change = (new − old) ÷ old × 100; a negative result is a decrease.' },
    'calculation-studio': {
      'pct-change': 'Percent change = (new − old) ÷ old × 100: put brackets around new − old.',
      doubling: 'Doubling time ≈ 70 ÷ the growth rate in percent. Read whether the question asks for a number of years or a year.',
      convert: 'Write each conversion factor so the unit you want to cancel is on the bottom.',
      emissions: 'Chain the factors so each unit cancels, leaving only the unit the question asks for.' },
    'energy-chain': {
      chain: 'In a thermal power plant most of the energy is lost as waste heat at the turbine, rejected to the cooling water.',
      fuel: 'A power plant turns only part of its fuel energy into electricity; the rest leaves as waste heat.',
      heatrate: 'A lower heat rate means a more efficient plant: less fuel energy for each kWh.' },
    'energy-flow': {
      tenpct: 'Only about 10% of the energy passes to each next level; the rest leaves the chain, mostly as heat from cellular respiration.',
      reverse: 'To work down a food chain, divide by the transfer efficiency at each level (by 0.1 for the 10% rule).',
      efficiency: 'Transfer efficiency = energy at the higher level ÷ energy at the level below × 100.',
      web: 'A change in one population spreads through the food web, to what it eats and to what eats it.' },
    'population-growth': {
      project: 'Exponential growth (a J-curve) keeps going only while resources are unlimited; real populations meet a carrying capacity.',
      logistic: 'Logistic growth (an S-curve) starts like exponential growth, then slows as limiting resources take hold near the carrying capacity.' },
    'earth-climate': { shadow: 'Air rising over a mountain cools and drops its rain on the windward side, so the far side is a dry rain shadow.' },
    'soil-texture': { percolation: 'Water percolates fast through sandy soil and slowly through soil with more silt and clay.' }
  };
  function takeOwn(slug, p){
    var own = p && TAKE[slug] && TAKE[slug][p.type];
    if(typeof own === 'function'){ var sol = (p.solution || []).filter(Boolean).map(function(l){ return plainText(String(l)); }); own = own(p, sol[sol.length - 1] || '', sol); }
    return own || '';
  }
  function drill(app, data, o){
    var slug = o.slug, gid = nid('dr'), contexts = data.contexts || [];
    var type = '', seed = seedFromUrl() || nextSeed();
    var fr = frame(app, data, { noun: o.noun || 'drill', hid: gid + '-h', howTitle: data.howItWorksTitle || 'How this drill works' });
    var area = fr.area;
    // Only the kinds this page has content for (contexts unlock with their units).
    var kinds = (o.types || []).filter(function(t){ type = t.value; var n = pickable().length; type = ''; return n > 0; });
    var sd = studioDrill(app, area, o), curApi = null;
    // The standard frame: the kinds are the scenario dropdown on the stage
    // (docs/tools-frame-2026-11.md); otherwise the picker behind More options.
    /* o.pickerPre (opt in, Water pollution): { groups: [{ label, items }], label, drillGroup, value, own(v) -> true,
       onPick(v), onDrill() }: the tool's own entries (its questions on the picture) come first in the same dropdown;
       picking one calls onPick and leaves the drill as it is; picking a kind calls onDrill, then draws a problem. */
    var pre = o.pickerPre || null, pk = null;
    if(kinds.length > 1 && sd && sd.std){
      var dItems = [{ value: '', label: 'Any kind' }].concat(kinds.map(function(k){ return { value: k.value, label: k.label }; }));
      pk = sd.picker({ label: (pre && pre.label) || o.typeLabel || 'Problem type', value: pre && pre.value != null ? pre.value : '',
        groups: pre ? pre.groups.concat([{ label: pre.drillGroup || 'Practice problems', items: dItems }]) : undefined, items: pre ? undefined : dItems,
        onChange: function(v){ if(pre && pre.own(v)){ pre.onPick(v); return; } if(pre && pre.onDrill) pre.onDrill(v); type = v; seed = nextSeed(); draw(true); } });
    } else if(kinds.length > 1){
      kindPicker(fr.pick, { label: o.typeLabel || 'Problem type', options: kinds, onChange: function(v){ type = v; seed = nextSeed(); draw(true); } });
    }
    /* o.refit(api): redraw the figure at the stage's new size (figSize), when
       the stage first shows or changes size (tool review 2026-11: figures were
       drawn at a third of the stage). */
    if(sd && o.refit && window.ResizeObserver){
      var lastSz = '', rt = null;
      new ResizeObserver(function(){
        var r = sd.stage.getBoundingClientRect(), k = Math.round(r.width / 8) + 'x' + Math.round(r.height / 8);
        if(k === lastSz || r.width < 50) return; lastSz = k;
        clearTimeout(rt); rt = setTimeout(function(){ if(curApi && curApi.fig) o.refit(curApi); }, 40);
      }).observe(sd.stage);
    }
    function pickable(){ return contexts.filter(function(c){ return !type || (c.types ? c.types.indexOf(type) > -1 : c.mode ? c.mode === type : c.kind === type); }); }
    function pickCtx(r){ var ok = pickable(); return r.pick(ok.length ? ok : contexts); }
    // A new problem is one not seen lately for this kind (no-repeat above).
    function make(sd){ var r = M.rng(sd); return o.generate(r, pickCtx(r), type || undefined); }
    function nextSeed(){ return unseenSeed(recentOf(slug + ':' + (type || 'all')), make); }
    function draw(focus){
      var r = M.rng(seed), ctx = pickCtx(r), p = o.generate(r, ctx, type || undefined), results = [];
      recentOf(slug + ':' + (type || 'all')).add(p);
      area.innerHTML = '<div class="bt-prob-head"><h2 id="' + gid + '-h" tabindex="-1">' + esc(o.title ? o.title(p) : 'Practice problem') + '</h2><p class="bt-code">Problem code <b>' + seed + '</b> <a href="?seed=' + seed + '">Link to this problem</a></p></div>' +
        '<div class="bt-context">' + p.text + '</div><div class="cd-extra"></div><div class="cd-steps"></div>' +
        '<div class="bt-solution" hidden></div><div class="bt-next"></div>';
      var api = { area: area, problem: p }, exEl = area.querySelector('.cd-extra'), lastTry = null, firstTry = null;
      curApi = api;
      /* The try card on the stage, beside the figure: the student's answer
         against the right one (after Show the answer, or a later right try).
         A tool that marks the attempt on its own picture (o.onTry) still
         gets the card, so the two values are always side by side in words. */
      function tryCard(s, att, final, gotIt){
        var hostEl = sd ? sd.stage : exEl;
        if(!hostEl || !att || !att.text) return;
        var c = hostEl.querySelector(':scope > .cd-try');
        if(!c){ c = document.createElement('div'); c.className = 'cd-try'; c.setAttribute('aria-live', 'polite'); hostEl.appendChild(c); }
        var short = function(t){ t = String(t); return t.length > 90 ? t.slice(0, 88) + '…' : t; };
        var n = p.steps.indexOf(s) + 1;
        c.innerHTML = '<span class="cd-try-k">Step ' + n + '</span>' +
          '<span class="cd-try-v is-no"><span class="cd-try-l">' + (gotIt ? 'First try' : 'Your answer') + '</span> <s>' + esc(short(att.text)) + '</s></span>' +
          (final ? '<span class="cd-try-v is-ok"><span class="cd-try-l">' + (gotIt ? 'Then' : 'Right answer') + '</span> <b>' + esc(short(keyText(s))) + '</b></span>' : '<span class="cd-try-v is-wait"><span class="cd-try-l">Right answer</span> check again or show it</span>');
      }
      function clearTry(){ var hostEl = sd ? sd.stage : exEl, c = hostEl && hostEl.querySelector(':scope > .cd-try'); if(c) c.remove(); }
      // The table rows to fill live in the figure, which the Tool Studio
      // moves to the stage: reach them through it, not through the area.
      function rowsAll(sel){ return exEl.querySelectorAll(sel).length ? exEl.querySelectorAll(sel) : area.querySelectorAll(sel); }
      function row1(sel){ return exEl.querySelector(sel) || area.querySelector(sel); }
      if(o.extra) o.extra(exEl, p, api);
      var host = area.querySelector('.cd-steps');
      function step(i){
        if(i >= p.steps.length) return finish();
        var s = p.steps[i], sid = gid + '-s' + i, tries = 0, done = false;
        lastTry = null; firstTry = null;
        var el = document.createElement('form');
        el.className = 'bt-part cd-step';
        el.setAttribute('novalidate', '');
        el.setAttribute('aria-labelledby', sid + '-l');
        // The method hint: the step's own, else the tool's (o.method), else
        // one for the kind of step. Folded until asked for or until a wrong
        // try; "Show the answer" comes only after it (tool-audit X1).
        var method = methodOf(s, p, o);
        var head = '<p class="cd-label" id="' + sid + '-l"><span class="cd-n">Step ' + (i + 1) + ' of ' + p.steps.length + '</span> ' + s.label + '</p>' +
          '<div class="cd-method" id="' + sid + '-h" hidden><span class="cd-method-k">Method</span> <span class="cd-method-t">' + method + '</span></div>';
        var body = '';
        if(s.kind === 'num' || s.kind === 'vol'){
          body = '<div class="bt-num-row cd-num"><label class="sr-only" for="' + sid + '-i">' + esc(String(s.label).replace(/<[^>]+>/g, '')) + '</label><input type="text" id="' + sid + '-i" inputmode="decimal" autocomplete="off" spellcheck="false"' + (s.hint ? ' aria-describedby="' + sid + '-h"' : '') + '>' + (s.unit ? '<span class="bt-unit">' + esc(s.unit) + '</span>' : '') + '</div>';
          if(s.kind === 'vol') body += '<div class="cd-vol"><label for="' + sid + '-r">Move the marker along the curve</label><input type="range" id="' + sid + '-r" min="0" max="' + s.max + '" step="0.1" value="' + M.round(s.max / 4, 1) + '"></div>';
        } else if(s.kind === 'setup'){
          body = '<div class="bt-num-row cd-expr"><label class="sr-only" for="' + sid + '-i">' + esc(String(s.label).replace(/<[^>]+>/g, '')) + '</label><input type="text" id="' + sid + '-i" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="' + sid + '-p"></div>' +
            '<div class="cd-expr-preview env-expr-preview" id="' + sid + '-p" aria-live="polite"></div>';
        } else if(s.kind === 'unit'){
          body = '<div class="bt-num-row cd-num cd-unit"><span class="cd-fld"><label class="bt-small cd-fl" for="' + sid + '-i">Number</label><input type="text" id="' + sid + '-i" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="' + esc(String(s.label).replace(/<[^>]+>/g, '')) + ': number"></span><span class="cd-fld cd-fld-u"><label class="bt-small cd-fl" for="' + sid + '-u">Unit</label><input type="text" class="cd-u" id="' + sid + '-u" autocomplete="off" spellcheck="false"></span></div>';
        } else if(s.kind === 'choice'){
          var order = s.fixed ? s.options.map(function(x, k){ return k; }) : Q.shuffle(s.options.map(function(x, k){ return k; }));
          body = '<fieldset class="cd-opts' + (s.optionsHtml ? ' cd-pics' : '') + '"><legend class="sr-only">' + esc(String(s.label).replace(/<[^>]+>/g, '')) + '</legend>' + order.map(function(k, n){
            var id = sid + '-o' + k;
            // A text option is one inline run (text and formulas keep their
            // spaces) with a plain-text name, so a formula-only label is named.
            return '<div class="bt-radio cd-opt" data-k="' + k + '"><input type="radio" name="' + sid + '" id="' + id + '" value="' + k + '"' + (s.optionsHtml ? '' : ' aria-label="' + esc(plainText(String(s.options[k]))) + '"') + '><label for="' + id + '">' + (s.optionsHtml ? '<span class="cd-pic-n">Picture ' + (n + 1) + '</span>' + s.optionsHtml[k] : '<span class="cd-opt-t">' + s.options[k] + '</span>') + '</label></div>';
          }).join('') + '</fieldset>';
        } else {
          body = '<p class="bt-small cd-rowhint">Type each value in the ' + esc(s.row) + ' row of the table.</p>';
        }
        el.innerHTML = head + body + '<button type="button" class="cd-hintbtn">Show a hint</button><div class="bt-actions"><button type="submit" class="btn-press sm">Check</button></div><div class="cd-fb" role="status" aria-live="polite"></div>';
        host.appendChild(el);
        var methodEl = el.querySelector('.cd-method'), hintBtn = el.querySelector('.cd-hintbtn'), hinted = false;
        function showMethod(){ if(hinted) return; hinted = true; methodEl.hidden = false; hintBtn.hidden = true; }
        hintBtn.addEventListener('click', function(){ showMethod(); event('apenv-drill-hint', { tool: slug, step: s.key }); var f = el.querySelector('input:not([readonly]):not([disabled])'); if(f) try{ f.focus({ preventScroll: true }); }catch(e){} });
        // The standard frame's hint ladder (docs/tools-frame-2026-11.md): the method is the first hint, one tap
        // away; "Show the answer" opens after one real (wrong) try. Same content and order as before.
        var lad = sd && sd.std ? sd.hints({ hints: [method], answer: { label: 'Show the answer', onShow: function(){ reveal(); return ''; } } }) : null;
        if(lad){
          methodEl.hidden = true; methodEl.removeAttribute('id'); hintBtn.remove();
          lad.card.id = sid + '-h'; el.insertBefore(lad.card, methodEl);
          lad.row.querySelector('.ls-hint-b').addEventListener('click', function(){ event('apenv-drill-hint', { tool: slug, step: s.key }); });
          showMethod = function(){ if(!lad.shown()) lad.row.querySelector('.ls-hint-b').click(); };
        }
        var rowInputs = [];
        if(s.kind === 'row' || s.kind === 'coef'){
          rowsAll('[data-row="' + s.row + '"] [data-i]').forEach(function(td){
            var k = +td.getAttribute('data-i');
            td.innerHTML = '<input type="text" class="cd-cell" autocomplete="off" spellcheck="false"' + (s.kind === 'num' ? '' : ' inputmode="' + (s.kind === 'coef' ? 'text' : 'decimal') + '"') + ' aria-label="' + esc(td.getAttribute('data-label')) + '">';
            rowInputs[k] = td.querySelector('input');
            rowInputs[k].addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); check(); } });
          });
          var activeRow = row1('[data-row="' + s.row + '"]');
          activeRow.classList.add('is-active');
          // On the Tool Studio stage the table can be taller than the stage: bring the row to fill into view.
          if(activeRow.closest('.ls-stage-body') && activeRow.scrollIntoView){ try{ activeRow.scrollIntoView({ block: 'nearest' }); }catch(e){} }
        }
        var fb = el.querySelector('.cd-fb'), input = el.querySelector('.cd-num input, .cd-expr input'), uIn = el.querySelector('.cd-u'), range = el.querySelector('.cd-vol input');
        if(s.kind === 'setup'){
          var pv = el.querySelector('.cd-expr-preview'), E = s.cell.setup, tmr = null;
          input.addEventListener('input', function(){
            clearTimeout(tmr);
            tmr = setTimeout(function(){
              var v = input.value.trim(), r = v ? M.evaluate(v, E.bind || {}, E.units || []) : null;
              pv.innerHTML = !r ? '' : r.ok ? '<span class="bt-small">Reads as</span> ' + window.ApEnvTex.render(r.tex) : '<span class="env-expr-err">' + esc(r.error) + '</span>';
            }, 120);
          });
        }
        if(range){
          var sync = function(v){ if(o.onVol) o.onVol(v, s, api); };
          range.addEventListener('input', function(){ input.value = M.fixed(+range.value, 1); sync(+range.value); });
          input.addEventListener('input', function(){ var x = numOf(input.value); if(isFinite(x)){ range.value = String(x); sync(x); } });
          api.setVol = function(v){ if(done) return; v = Math.max(0, Math.min(s.max, M.round(v, 1))); range.value = String(v); input.value = M.fixed(v, 1); sync(v); };
          sync(+range.value);
        } else api.setVol = null;
        if(lad) el.querySelector('.bt-actions').after(lad.row);
        el.addEventListener('submit', function(e){ e.preventDefault(); check(); });
        function lock(){
          done = true;
          if(lad) lad.row.remove();
          el.querySelectorAll('input').forEach(function(x){ if(x.type === 'radio' || x.type === 'range') x.disabled = true; else x.readOnly = true; });
          rowInputs.forEach(function(x){ if(x) x.readOnly = true; });
          if(s.row) row1('[data-row="' + s.row + '"]').classList.remove('is-active');
        }
        function next(right){
          results.push({ id: slug + ':' + p.ctx + ':' + s.key, correct: right, topic: (data.partTopics && data.partTopics[s.key]) || p.topic, practice: s.practice, level: s.level || 'apply', diff: 2, group: s.key });
          el.querySelector('.bt-actions').innerHTML = '';
          if(o.onStep) o.onStep(s, right, api);
          step(i + 1);
          var nx = host.lastElementChild;
          if(nx && nx !== el){ var f = nx.querySelector('input:not([readonly]):not([disabled])') || row1('tr.is-active input'); if(f) f.focus(); }
        }
        function reveal(){
          if(s.kind === 'num' || s.kind === 'vol'){ input.value = shownNum(s.cell, s.d); if(range){ range.value = String(s.cell.answer); if(o.onVol) o.onVol(s.cell.answer, s, api); } }
          else if(s.kind === 'setup'){ input.value = s.cell.setup.answer; input.dispatchEvent(new Event('input', { bubbles: true })); }
          else if(s.kind === 'unit'){ input.value = window.ApEnvGrade.formatKey({ answer: s.cell.numeric.answer }); uIn.value = s.cell.numeric.unit || ''; }
          else if(s.kind === 'row') s.cells.forEach(function(c, k){ if(rowInputs[k]) rowInputs[k].value = M.fmt(c.answer, 3); });
          else if(s.kind === 'coef') s.cells.forEach(function(c, k){ if(rowInputs[k]) rowInputs[k].value = coefText(c.answer); });
          else { var c = el.querySelector('input[value="' + s.correct + '"]'); if(c) c.checked = true; }
          el.classList.add('is-shown');
          fb.innerHTML = '<span class="env-mark no">Shown</span> The answer is filled in. ' + (s.kind === 'choice' ? s.why[s.correct] : '');
          tryCard(s, firstTry, true);
          lock(); next(false);
        }
        function check(){
          if(done) return;
          // blank: nothing entered yet, so the try does not count.
          var ok = true, notes = [], blank = false;
          if(s.kind === 'num' || s.kind === 'vol'){
            var rawN = input.value.trim(), g = M.diagnose(s.cell, numOf(rawN));
            if(!rawN) blank = true;
            else if(g.blank){ fb.innerHTML = '<span class="bt-small">Type a number, for example 0.25 or 1.8e-5.</span>'; return; }
            ok = g.ok; if(!ok && g.why) notes.push(g.why);
            input.classList.toggle('is-wrong', !blank && !ok); input.classList.toggle('is-right', ok);
          } else if(s.kind === 'unit'){
            var rawU = input.value.trim(), gu = M.diagnoseUnit(s.cell, { value: rawU, unit: uIn.value });
            if(!rawU) blank = true;
            else if(gu.blank === false && gu.value === undefined){ fb.innerHTML = '<span class="bt-small">' + esc(gu.why || 'Type a number.') + '</span>'; return; }
            else { ok = gu.ok; if(gu.why) notes.push(esc(gu.why)); }
            input.classList.toggle('is-wrong', !blank && !ok); input.classList.toggle('is-right', ok);
          } else if(s.kind === 'setup'){
            var rawE = input.value.trim(), ge = M.diagnoseSetup(s.cell, rawE);
            if(!rawE) blank = true;
            else if(ge.error){ fb.innerHTML = '<span class="bt-small">' + esc(ge.error) + '</span>'; return; }
            else { ok = ge.ok; if(ge.why) notes.push(esc(ge.why)); }
            input.classList.toggle('is-wrong', !blank && !ok); input.classList.toggle('is-right', ok);
          } else if(s.kind === 'row' || s.kind === 'coef'){
            s.cells.forEach(function(c, k){
              var raw = rowInputs[k].value.trim(), x = s.kind === 'coef' ? parseCoef(raw) : numOf(raw);
              var g = M.diagnose(c, x), who = rowInputs[k].getAttribute('aria-label');
              if(!raw){ blank = true; ok = false; }
              else if(g.blank){ ok = false; notes.push('<b>' + esc(who) + ':</b> ' + (s.kind === 'coef' ? 'Write the change in terms of x, such as −x, +2x or 0.' : 'Type a number, for example 0.25 or 1.8e-5.')); }
              else if(!g.ok){ ok = false; notes.push('<b>' + esc(who) + ':</b> ' + (g.why || (s.kind === 'coef' ? 'Write the change as a multiple of x, from the coefficient: −x, +2x.' : 'Not this value. Recheck the arithmetic.'))); }
              rowInputs[k].classList.toggle('is-wrong', !!raw && !g.ok); rowInputs[k].classList.toggle('is-right', !!g.ok);
            });
          } else {
            var c = el.querySelector('input:checked');
            if(!c) blank = true;
            else { var pick = +c.value; ok = pick === s.correct; notes.push(s.why[pick]); }
          }
          if(blank){ fb.innerHTML = '<span class="bt-small">' + (s.kind === 'choice' ? 'Choose an answer first.' : s.kind === 'setup' ? 'Type the setup first, for example (150 - 120) / 120 * 100.' : s.kind === 'coef' ? 'Fill every cell of the row' + (s.kind === 'coef' ? ': write 0, −x, +2x and so on.' : '.') : 'Type a number first, for example 0.25 or 1.8e-5.') + '</span>'; return; }
          tries++;
          var att = attemptOf(s, input, uIn, el);
          if(ok){
            el.classList.add('is-right');
            fb.innerHTML = '<span class="env-mark ok">Correct</span> ' + (s.kind === 'choice' ? notes[0] : '');
            if(firstTry) tryCard(s, firstTry, true, true); else clearTry();   // the first wrong try, kept once (never the latest, never this right one)
            lock(); next(tries === 1);
            return;
          }
          el.classList.add('is-wrong');
          lastTry = att; if(!firstTry) firstTry = att;
          // The wrong answer goes on the picture (the tool's own mark, else a
          // card on the stage); the method hint opens with the feedback, and
          // "Show the answer" sits after it.
          if(o.onTry) try{ o.onTry(s, att, api); }catch(e){}
          tryCard(s, att, false);
          showMethod();
          if(lad) lad.attempt();
          var near = !notes.length && (s.kind === 'num' || s.kind === 'vol') ? gapNote(s.cell, att.value) : '';
          fb.innerHTML = '<span class="env-mark no">Not yet</span>' + (notes.length ? '<ul class="cd-notes">' + notes.map(function(n){ return '<li>' + n + '</li>'; }).join('') + '</ul>' : s.kind === 'vol' ? ' That is not where this point is. Look at the shape of the curve again.' : ' ' + (near || 'Not this one. Use the ' + (lad ? 'hint' : 'method above') + ', then check again.')) +
            (lad ? '' : '<div class="bt-actions"><button type="button" class="bt-btn cd-show">Show the answer</button></div>');
          if(!lad) fb.querySelector('.cd-show').addEventListener('click', reveal);
        }
      }
      function finish(){
        var sol = area.querySelector('.bt-solution');
        sol.hidden = false;
        sol.innerHTML = '<h3 tabindex="-1">Worked solution</h3><ol class="bt-steps">' + p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol>';
        var right = results.filter(function(x){ return x.correct; }).length;
        record(slug, results);
        event('apenv-drill-check', { tool: slug, correct: right, total: results.length });
        var nx = area.querySelector('.bt-next');
        nx.innerHTML = '<p class="bt-result" role="status">' + right + ' of ' + results.length + (results.length === 1 ? ' step' : ' steps') + ' right the first time.</p><div class="bt-actions"><button type="button" class="btn-press sm cd-again">' + esc(o.newLabel || 'New problem') + '</button>' + report(slug + ':' + p.ctx) + '</div>';
        nx.querySelector('.cd-again').addEventListener('click', function(){ seed = nextSeed(); draw(true); });
        var kg = keepGoing(nx, { topic: p.topic, also: results.filter(function(x){ return !x.correct; }).map(function(x){ return x.topic; }) });
        if(sd){ sd.done(right, results.length, p, kg); return; }
        sol.querySelector('h3').focus();
      }
      step(0);
      if(sd) sd.fresh(p);
      if(focus) area.querySelector('h2').focus();
    }
    draw(false);
    return { picker: pk, fresh: function(){ seed = nextSeed(); draw(true); } };
  }

  /* ------------------------------------------- explore / test yourself */
  /* modes(app, o) -> { explore, quiz, show(name) }: a two-button switch at the
     top of the tool ("Explore" | "Test yourself") and one pane for each. The
     quiz pane is built the first time it is shown (o.quiz(host)); explore
     (o.explore(host)) is built at once. A problem link (?seed=) or #quiz
     opens on the quiz; otherwise the last mode used on this tool, explore by
     default. o: { slug, explore, quiz, labels?: [explore, quiz] } */
  function modes(app, o){
    var key = 'apenv_toolmode_' + o.slug, lab = o.labels || ['Explore', 'Test yourself'], gid = nid('md');
    var bar = document.createElement('div');
    bar.className = 'bt-modebar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Mode');
    bar.innerHTML = '<button type="button" class="bt-mode" data-m="explore" aria-pressed="false">' + esc(lab[0]) + '</button><button type="button" class="bt-mode" data-m="quiz" aria-pressed="false">' + esc(lab[1]) + '</button>';
    var ex = document.createElement('div'), qz = document.createElement('div');
    ex.className = 'bt-pane bt-pane-explore'; qz.className = 'bt-pane bt-pane-quiz';
    ex.id = gid + '-e'; qz.id = gid + '-q';
    app.appendChild(bar); app.appendChild(ex); app.appendChild(qz);
    var built = false, cur = '';
    function show(m, user){
      if(m === cur) return;
      cur = m;
      if(m === 'quiz' && !built){ built = true; o.quiz(qz); }
      ex.hidden = m !== 'explore'; qz.hidden = m !== 'quiz';
      if(st) st.mode(m);
      bar.querySelectorAll('.bt-mode').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === m)); });
      if(user){ try{ localStorage.setItem(key, m); }catch(e){} event('apenv-tool-mode', { tool: o.slug, mode: m }); }
      if(o.onShow) o.onShow(m);
    }
    bar.addEventListener('click', function(e){ var b = e.target.closest('.bt-mode'); if(b) show(b.getAttribute('data-m'), true); });
    var st = studioOf(app);
    o.explore(ex);
    var start = 'explore';
    try{
      if(seedFromUrl() || /#quiz\b/.test(location.hash)) start = 'quiz';
      else if(localStorage.getItem(key) === 'quiz') start = 'quiz';
    }catch(e){}
    if(st){
      var eb = bar.querySelector('[data-m="explore"]');
      if(/^Explore\b/.test(eb.textContent)) eb.textContent = 'Explore';
      st.modes({ el: bar, value: start });
      // After the switch, so the arrangement knows the mode it opens on.
      if(o.studio && o.studio.explore) o.studio.explore(ex, st);
    }
    show(start, false);
    return { explore: ex, quiz: qz, show: show, bar: bar };
  }
  /* Motion off? (site toggle or the OS setting) */
  function reduced(){
    try{ if(window.LevlMotion && window.LevlMotion.reduced) return !!window.LevlMotion.reduced(); return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; }
  }

  /* ------------------------------------------------ Tool Studio frame */
  /* docs/tools-calm.md. studioFrame mounts the calm frame in place of the
     hero (title, back to the tools hub; the Beta note and Report a problem
     in the menu). modes() hands its switch to the frame and keeps the
     frame's mode in step; a trainer's explore view arranges itself through
     modes({ studio: { explore(pane, s) } }); drill() arranges every problem:
       stage   .cd-extra (the problem's figure), unless it holds table rows
       dock    the steps, one at a time (LevlStudio.stepper), then the result,
               New problem and Keep going
       caption the problem text (.bt-context; it stays in the dock if it
               holds table rows to fill)
       Why     the worked solution, once every step is answered
       Details the problem text and code, any extra disclosures, More options
       About   "About this drill"
     A drill's tool code must reach its figure through its own references
     (not app.querySelector), since the figure moves to the stage. */
  function studioOf(app){
    var s = window.LevlStudio && window.LevlStudio.get();
    var root = document.getElementById('app');
    return s && root && root.getAttribute('data-studio') && root.contains(app) ? s : null;
  }
  function studioFrame(app, slug){
    var main = app.parentNode, h1 = main.querySelector('.env-hero h1'), lede = main.querySelector('.env-hero .lede');
    main.classList.add('ls-host');
    var s = window.LevlStudio.mount({
      title: h1 ? h1.textContent : slug, course: 'AP® Environmental Science', back: base() + 'tools.html', home: base(), slug: 'apenv-' + slug,
      host: app,
      // The standard frame (docs/tools-frame-2026-11.md): the name and its one line in the bar, the modes there
      // too, Share, and "?" for the second tab: the numbers, settings and how it works.
      std: true, lede: lede ? lede.textContent.trim() : '',
      // The finished card offers the worked solution; the sheet does not open over it by itself.
      autoSolution: false,
      // the second tab, named for what is in it: a tool names it with
      // data-details-title on #app (set before mount); default "Numbers & setup".
      detailsTitle: app.getAttribute('data-details-title') || 'Numbers & setup',
      menu: {
        copyLink: function(){
          var code = s.mode() === 'quiz' ? s.root.querySelector('.ls-drill-det .bt-code b') : null;
          return location.origin + location.pathname + (code ? '?seed=' + code.textContent : '');
        },
        report: { course: 'apenv', id: 'tool:' + slug },
        note: { label: 'Note.', html: 'Made by Olivier Testa. It follows the published course framework and open textbooks: <a href="' + base() + '../sources.html">Sources</a>' }
      }
    });
    if(lede){ var p = document.createElement('p'); p.textContent = lede.textContent; s.add('about', p); }
    return s;
  }
  function studioRest(app, s){
    var draft = app.querySelector(':scope > .bt-draft');
    if(draft) s.add('about', draft);
    app.hidden = true;
  }
  function isStd(s){ return !!(s && s.root && s.root.classList.contains('ls-std') && s.task); }
  function studioDrill(app, area, o){
    o = o || {};
    var s = studioOf(app);
    if(!s) return null;
    var std = isStd(s);
    var only = app.classList.contains('bt-pane-quiz') ? { mode: 'quiz' } : null, m = only && only.mode;
    var stage = document.createElement('div'), why = document.createElement('div'), det = document.createElement('div');
    stage.className = 'ls-drill-stage'; why.className = 'ls-sec ls-drill-why'; det.className = 'ls-sec ls-drill-det';
    s.add('stage', stage, only); s.add('why', why, only); s.add('details', det, only);
    var more = app.querySelector(':scope > .cd-more'), about = app.querySelector(':scope > .bt-about');
    area.classList.add('ls-drill');
    s.add('dock', area, only);
    if(more) s.add('details', more, only);
    if(about){ about.open = true; s.add('about', about, only); }
    return {
      stage: stage, std: std,
      picker: function(po){ return s.picker(po, m); },
      hints: function(ho){ return s.hints(ho); },
      fresh: function(p){
        if(std){
          s.done(false, m);
          var nS = (p.steps || []).length;
          s.task({ kicker: 'Test yourself', title: esc(o.title ? o.title(p) : 'Practice problem'),
            todo: nS > 1 ? 'Answer one step at a time, then Check.' : 'Answer, then Check.' }, m);
        }
        stage.innerHTML = ''; det.innerHTML = '<h3 class="ls-title-l">This problem</h3>';
        // std: Why stays empty (and its button hidden) until the problem is done.
        why.innerHTML = std ? '' : '<h3 class="ls-title-l">Worked solution</h3><p class="ls-sub">It appears here once every step is answered.</p>';
        var extra = area.querySelector(':scope > .cd-extra'), fig = extra && (extra.children.length || extra.textContent.trim());
        var ctx = area.querySelector(':scope > .bt-context'), text = ctx ? Array.prototype.map.call(ctx.childNodes, plainText).join(' ').replace(/\s+/g, ' ').trim() : '';
        // The problem is read on the stage when there is no figure, or when
        // the drill asks (o.textOnStage: a long problem over a table to
        // fill); otherwise it is the caption over the figure.
        var onStage = ctx && (!fig || o.textOnStage);
        if(onStage){ ctx.classList.add('ls-drill-text'); stage.appendChild(ctx); }
        // The figure is the stage, table rows to fill included (drill()
        // reaches them through the figure).
        if(fig) stage.appendChild(extra);
        if(ctx && !onStage && !ctx.querySelector('[data-row], input')) det.appendChild(ctx);
        Array.prototype.slice.call(area.querySelectorAll(':scope > details')).forEach(function(d){ det.appendChild(d); });
        var code = area.querySelector('.bt-code'); if(code) det.appendChild(code);
        var h2 = area.querySelector('.bt-prob-head h2'); if(h2) h2.classList.add('sr-only');
        var steps = area.querySelector(':scope > .cd-steps'), nSteps = (p.steps || []).length;
        // One step: no "Step 1 of 1" stepper. A one-step picture choice is
        // the picture: its options (and Check) join the problem on the stage.
        if(steps && nSteps > 1) window.LevlStudio.stepper(steps, { items: ':scope > .cd-step', total: nSteps,
          done: function(){ var nx = area.querySelector(':scope > .bt-next'); return !!(nx && nx.children.length); } });
        if(steps && nSteps === 1 && steps.querySelector('.cd-pics')){ steps.classList.add('ls-drill-pics'); stage.appendChild(steps); }
        // o.studioAsk: a long problem over a figure is captioned by its
        // equation and its question; the whole text is in Details.
        if(!onStage && o.studioAsk && ctx){
          var eq = ctx.querySelector('.bt-eq'), eqT = eq ? plainText(eq) : '';
          var rest = eqT ? text.replace(eqT, '').trim() : text, ss = rest.match(/(?:[^.?!]|\.(?=\d))+[.?!]+/g) || [rest]; // a decimal point (2.5 ft) does not end a sentence
          var ask = ss.filter(function(x){ return /\?\s*$/.test(x); }).pop() || ss[ss.length - 1];
          text = (eqT ? eqT.replace(/\s+K\s*=/, ', K =') + '. ' : '') + ask.trim();
        }
        // The caption keeps each formula as rendered math (p̂, x̄, H₀), not its
        // plain reading ("p-hat", "H_0"); a studioAsk caption is cut from the text.
        // std: what to do is the task's line, so a problem read on the stage needs no caption.
        s.caption(onStage ? (std && !o.studioCaption ? '' : esc(o.studioCaption || (nSteps > 1 ? 'Answer one step at a time.' : stage.querySelector('.cd-pics') ? 'Tap the picture that fits, then Check.' : 'Answer, then Check.'))) : o.studioAsk ? esc(text) : capHtml(ctx), m); s.pills([], 'left', m);
        if(std && onStage && stage.querySelector('.cd-pics')) s.task({ kicker: 'Test yourself', title: esc(o.title ? o.title(p) : 'Practice problem'), todo: 'Tap the picture that fits, then Check.' }, m);
      },
      done: function(right, total, p, kg){
        // The worked solution moves to Why; the studio opens it by itself
        // once (tool-audit X6): the sheet on a phone, the drawer on a desktop.
        var sol = area.querySelector(':scope > .bt-solution');
        if(sol){ why.innerHTML = ''; sol.hidden = false; why.appendChild(sol); }
        s.pills([{ html: right + ' of ' + total + ' right', tone: right === total ? 'good' : 'warn' }], 'left', m);
        s.caption('<b>' + (total === 1 ? (right ? 'Right the first time.' : 'Not right the first time.') : right + ' of ' + total + ' steps right the first time.') + '</b> The worked solution is open under Explanation.', m);
        var again = area.querySelector('.cd-again');
        // Focus New problem first, so closing the sheet comes back to it.
        if(again){ again.classList.add('ls-btn', 'ls-pri'); again.focus({ preventScroll: true }); }
        if(!std) return;
        // The standard frame: the finished card (takeaway, New problem, then the worked solution, the steps as
        // answered and the lesson). Keep going (lesson, notes, glossary) follows the worked solution.
        if(kg) why.appendChild(kg);
        s.caption('<b>' + (total === 1 ? (right ? 'Right the first time.' : 'Not right the first time.') + '</b>' : right + ' of ' + total + ' steps right the first time.</b>'), m);
        var t = topicOf(p && p.topic), solL = (p && p.solution || []).filter(Boolean), first = solL.length ? String(solL[solL.length - 1]) : '', firstT = plainText(first); // the last line: the conclusion
        first = first.replace(/^\s*(Right|Correct|Yes)[.!]\s*/i, '').replace(/^\s*(?:[A-F](?:\([iv]+\))?|Step \d+|Part [A-F])[.:]\s*/, '').replace(/^So,?\s+([a-z])/, function(x, c){ return c.toUpperCase(); });   // an option's own "Right." reads oddly after a miss
        var own = takeOwn(o.slug, p);
        var links = [{ label: 'Full explanation', open: 'why' }, { label: 'Review your steps', onClick: function(){ s.done(false, m); if(again) again.focus({ preventScroll: true }); } }];
        if(t && t.built) links.push({ label: 'Read the lesson: ' + t.title, href: base() + 'lessons/' + t.id + '.html' });
        s.done({ kicker: right === total ? 'Done' : 'Finished', title: total === 1 ? (right ? 'Right the first time.' : 'Not right the first time.') : right + ' of ' + total + ' steps right the first time.',
          text: p && p.takeaway ? p.takeaway : own ? esc(own) : firstT && firstT.length <= 220 ? first : '',
          next: { label: o.newLabel || 'New problem', onClick: function(){ if(again) again.click(); } }, links: links }, m);
      }
    };
  }

  /* studioPane(pane, s, o): the usual arrangement of an explore view (the
     titration reader's, written once for the other trainers). Every part is
     MOVED, so the tool keeps its references:
       o.stage    [els]  the picture, in a .env-ls-stage column
       o.dock     [els]  the 1 to 3 primary controls, in a .env-ls-dock
       o.setup    'Reaction'   a "Setup" row under them that opens Details on
                  the tool's More options (its summary renamed to o.moreLabel)
       o.why      [els]  what is happening (each "Why?" disclosure opened,
                  its own summary hidden: the sheet is the Why)
       o.details  [els]  numbers and settings; then More options, then
                  whatever else is left in the pane
       o.mode     'explore' (default)
     Returns { setup(text), open() }: the Setup row's value, and reopening
     the Why disclosures after a redraw. */
  function studioPane(pane, s, o){
    var only = { mode: o.mode || 'explore' }, q = function(sel){ return pane.querySelector(sel); };
    var cue0 = pane.querySelector('.bt-cue');   // before the dock moves (the cue usually sits in it)
    function box(cls, els){ var d = document.createElement('div'); d.className = cls; (els || []).forEach(function(e){ if(e) d.appendChild(e); }); return d; }
    s.add('stage', box('env-ls-stage', o.stage), only);
    // o.primary: the main slider (and its Play row), first in the dock right
    // under the caption, so it is on the first screen of a 390 px phone
    // (tool-audit X7). Each keeps following its old group's hidden state
    // (a view switch that hides the group hides its slider too).
    var prim = null, follow = [];
    if(o.primary && o.primary.length){
      var dockRoot = (o.dock || [])[0];
      o.primary.forEach(function(el){
        if(!el) return;
        var anc = []; for(var a = el.parentElement; a && a !== dockRoot && a !== pane; a = a.parentElement) anc.push(a);
        follow.push({ el: el, anc: anc });
      });
      prim = box('env-ls-primary', follow.map(function(f){ return f.el; }));
      if(o.primaryLoose) prim.classList.add('is-loose');
      // The shell's data-ls-primary: on a phone the studio pins this group in
      // its sticky band above the action row (the slider stays on screen as
      // the page scrolls); on a wider screen it stays here, first in the dock.
      // This file only places the group and follows its groups' hidden state.
      prim.setAttribute('data-ls-primary', '');
    }
    var dock = (prim ? [prim] : []).concat([box('env-ls-dock', o.dock)]), row = null;
    var more = q('details.bt-more');
    if(o.setup && more){
      row = document.createElement('button');
      row.type = 'button'; row.className = 'ls-linkrow env-ls-setup';
      row.innerHTML = '<span><span class="ls-k">' + esc(o.setup) + '</span><span class="ls-v"></span></span>' + window.LevlStudio.icon('more');
      row.setAttribute('aria-label', o.setup + ': ' + (o.moreLabel || 'more options') + ' (opens Details)');
      row.addEventListener('click', function(){ s.open('details', more.querySelector('summary')); });
      dock.push(row);
    }
    s.add('dock', dock, only);
    function syncPrim(){
      // data-off on the element itself: the tool hides it (e.g. nothing to run yet)
      follow.forEach(function(f){ var off = f.el.hasAttribute('data-off') || f.anc.some(function(a){ return a.hidden; }); if(f.el.hidden !== off) f.el.hidden = off; });
      if(prim) prim.hidden = follow.every(function(f){ return f.el.hidden; });
    }
    if(follow.length){
      syncPrim();
      try{ var mo = new MutationObserver(syncPrim); follow.forEach(function(f){ mo.observe(f.el, { attributes: true, attributeFilter: ['data-off'] }); f.anc.forEach(function(a){ mo.observe(a, { attributes: true, attributeFilter: ['hidden'] }); }); }); }catch(e){}
    }
    // The "Start here" cue reads as the first line of Why; in the standard frame it is the task's "what to do"
    // line instead (o.task: { title, todo }; the cue is the todo when the tool gives none).
    var cueEl = pane.querySelector('.bt-cue');
    if(isStd(s)){
      cueEl = cue0;
      var cueT = cueEl && cueEl.querySelector('.bt-cue-t'), tk = o.task || {};
      s.task({ kicker: tk.kicker || 'Explore', title: tk.title || '', todo: tk.todo || (cueT ? cueT.innerHTML : '') }, only.mode);
      if(cueEl) cueEl.remove();
      cueEl = null;
    }
    var why = box('ls-sec env-ls-why', [cueEl].concat(o.why || []));
    s.add('why', why, only);
    var det = box('ls-sec env-ls-det', o.details);
    if(more){
      more.classList.add('env-ls-more'); more.open = true;
      if(o.moreLabel) more.querySelector('summary').textContent = o.moreLabel;
      det.appendChild(more);
    }
    Array.prototype.slice.call(pane.querySelectorAll(':scope > *, :scope > .bt-problem > *')).forEach(function(k){
      if(k.classList.contains('bt-problem') || !k.textContent.trim() && !k.querySelector('svg, input, select, button')) return;
      det.appendChild(k);
    });
    s.add('details', det, only);
    function openAll(){ why.querySelectorAll('details.bt-why').forEach(function(d){ d.open = true; }); }
    openAll();
    return {
      task: function(t){ if(isStd(s)) s.task(Object.assign({ kicker: 'Explore' }, t), only.mode); },
      setup: function(t){ if(row){ row.querySelector('.ls-v').textContent = t; row.setAttribute('aria-label', o.setup + ': ' + t + '. ' + (o.moreLabel || 'More options') + ' (opens Details)'); } },
      open: openAll, why: why, details: det, row: row
    };
  }
  /* dragOn(svg, fn, o): one finger (or the mouse) drags on the picture.
     fn(x, y, phase, e) gets the point in the svg's viewBox units; phase is
     'start', 'move' or 'end'. fn('start') returning false lets the touch
     through (a tap on a button in the picture, a scroll). The stage's own
     two-finger pan and pinch still work: only single pointers are taken. */
  function dragOn(svg, fn, o){
    o = o || {};
    var id = null;
    function pt(e){
      var vb = svg.viewBox && svg.viewBox.baseVal, r = svg.getBoundingClientRect();
      if(!vb || !vb.width || !r.width) return null;
      // preserveAspectRatio xMidYMid meet: the picture is centered in its box
      var s = Math.min(r.width / vb.width, r.height / vb.height), ox = r.left + (r.width - vb.width * s) / 2, oy = r.top + (r.height - vb.height * s) / 2;
      return [vb.x + (e.clientX - ox) / s, vb.y + (e.clientY - oy) / s];
    }
    svg.addEventListener('pointerdown', function(e){
      if(id != null || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var p = pt(e); if(!p) return;
      if(fn(p[0], p[1], 'start', e) === false) return;
      id = e.pointerId;
      try{ svg.setPointerCapture(id); }catch(x){}
      e.preventDefault();
    });
    svg.addEventListener('pointermove', function(e){ if(e.pointerId !== id) return; var p = pt(e); if(p) fn(p[0], p[1], 'move', e); });
    function end(e){ if(e.pointerId !== id) return; id = null; var p = pt(e); fn(p ? p[0] : 0, p ? p[1] : 0, 'end', e); }
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    if(o.cursor !== false) svg.style.touchAction = 'pan-y pinch-zoom';
  }
  /* figSize(W, H, o): the viewBox for a Test yourself figure. On the Tool
     Studio stage the figure fills the stage: the width stays W (text keeps
     its size relative to the art) and the height grows to the stage's shape,
     never below H and never past W × o.max (default 1.15). o.reserve: px kept
     free under the figure for the try card (default 60). Off the stage, or
     before the stage has a size, [W, H]. */
  function figSize(W, H, o){
    o = o || {};
    var st = document.querySelector('.ls-drill-stage'), r = st && st.getBoundingClientRect();
    if(!r || r.width < 200 || r.height < 160) return [W, H];
    var h = Math.round(W * (r.height - (o.reserve == null ? 60 : o.reserve)) / r.width);
    return [W, Math.max(H, Math.min(h, Math.round(W * (o.max || 1.15))))];
  }
  /* stagePick(s, src, o): the standard frame's scenario dropdown (docs/tools-frame-2026-11.md), top left of the
     stage, for a tool's own <select> (or the .bt-ctl holding one) or row of [aria-pressed] chips. The tool's
     control stays in the page, out of sight: a pick drives it (a change event, or a click on the chip), so the
     tool's own handler runs, and the dropdown follows it. It shows only in o.mode (default 'explore') and only
     while the tool's control would show (a view that hides its group hides the dropdown too).
     o: { label, mode, sub(value) -> text, when() -> false to hide it }. Returns the picker, or null outside the standard frame. */
  function stagePick(s, src, o){
    if(!isStd(s) || !src || !s.picker) return null;
    o = o || {};
    var sel = src.tagName === 'SELECT' ? src : src.querySelector('select'), btns = null;
    var hostEl = sel ? (sel.closest('.bt-ctl') || sel) : src;
    var lab = o.label || (sel && sel.id && document.querySelector('label[for="' + sel.id + '"]') ? document.querySelector('label[for="' + sel.id + '"]').textContent : src.getAttribute('aria-label')) || 'Choose';
    function items(){
      if(sel) return [].map.call(sel.options, function(op){ return { value: op.value, label: op.textContent, sub: o.sub ? o.sub(op.value) : '' }; });
      btns = [].slice.call(src.querySelectorAll('button[aria-pressed]'));
      return btns.map(function(b, i){ return { value: String(i), label: b.textContent.trim(), sub: o.sub ? o.sub(String(i)) : '' }; });
    }
    function now(){ if(sel) return sel.value; var k = -1; btns.forEach(function(b, i){ if(b.getAttribute('aria-pressed') === 'true') k = i; }); return String(Math.max(0, k)); }
    var its = items();
    function onCh(v){
      if(sel){ sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      else if(btns[+v] && btns[+v].getAttribute('aria-pressed') !== 'true') btns[+v].click();
    }
    var p = s.picker({ label: lab, items: its, value: now(), onChange: onCh }, o.mode || 'explore');
    hostEl.hidden = true;
    hostEl.setAttribute('data-ls-picked', '');
    var mode = o.mode || 'explore';
    function shown(){
      for(var a = hostEl.parentElement; a && a !== s.root; a = a.parentElement){
        if(a.hidden) return false;
        if(/(^| )(ls-dock-body|ls-det-body|ls-why-panel|ls-stage-body|ls-about-body)( |$)/.test(a.className)) break;
      }
      return true;
    }
    var busy = false;
    function paint(){
      if(busy) return; busy = true;
      if(!sel){ var n = src.querySelectorAll('button[aria-pressed]').length; if(n !== btns.length) p.set({ label: lab, items: items(), value: now(), onChange: onCh }); }
      if(String(p.value()) !== String(now())) p.value(now());
      var off = s.mode() !== mode || !shown() || (o.when ? !o.when() : false);
      p.el.classList.toggle('ls-off', off);
      busy = false;
    }
    if(window.MutationObserver) new MutationObserver(paint).observe(s.root, { subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-pressed', 'data-mode'] });
    if(sel) sel.addEventListener('change', paint);
    paint();
    return p;
  }
  /* The "head" line of an explain() box as plain caption html. */
  function sayHead(el){ var h = el && el.querySelector('.bt-say-h'); return h ? h.innerHTML : ''; }

  window.ApEnvTools = {
    studioOf: studioOf, studioPane: studioPane, isStd: isStd, stagePick: stagePick, sayHead: sayHead, dragOn: dragOn, figSize: figSize,
    modes: modes, reduced: reduced, cue: cue, moreHtml: moreHtml, explain: explain,
    esc: esc, F: F, nid: nid, mount: mount, frame: frame, kindPicker: kindPicker, keepGoing: keepGoing, slider: slider, choiceSelect: choiceSelect, announcer: announcer,
    plot: plot, niceMax: niceMax, niceStep: niceStep, dataTable: dataTable, wrapTables: wrapTables, box: box,
    record: record, report: report, event: event, questions: questions, frq: frq, skillTool: skillTool,
    gradePart: gradePart, partHtml: partHtml, unitOf: unitOf,
    drill: drill, parseCoef: parseCoef, coefText: coefText
  };
})();
