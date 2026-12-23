/* AP® Microeconomics tool framework: what every trainer, skills tool and drill
   page shares (docs/apmicro-architecture.md, "Tools"; the standards in
   docs/anp-tools-contract.md). Forked from ApPhysTools (docs/apmicro-spec.md
   decision 1), with `unit` drill steps (a number with its unit). A tool is its script (microeconomics/assets/tools/<slug>.js),
   its model (microeconomics/assets/tools/math/<slug>.js, ApMicroMath.<camelSlug>)
   and its data file (microeconomics/data/tools/<slug>.json); the generator serves a
   filtered copy at assets/tool-data/<slug>.json (only items whose topic is
   published) and points #app[data-src] at it. Plots (axes, curves with
   discontinuities, open and closed points, shading, tangent and secant
   lines, draggable points, an animation loop) are in mic-plot.js
   (ApMicroPlot); math text is ApMicroTex (mic-math.js).

     ApMicroTools.mount(slug, fn)   load the data; fn(app, data) when the tool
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
       questions(host, items, stimuli, slug)  ApMicroQuestions, recorded here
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
     Recording: record(slug, items) -> ApMicroCore.toolResult, so every item
       (id "<tool>:<content>:<item>") reaches mastery and the review queue.
     Page frame (phone first): frame(app, data, { noun, howTitle }) -> { pick,
       area }: the problem, then the picker row behind "More options", then
       "About this <noun>" (intro and how it works), both closed.
     hintSlot(s, target, text) -> the Tool Studio's first-run tip (s.hint), once its
       target is fully in view on a phone; the studio puts it in the layout under the
       target's row. (`before` and `cls` are accepted and ignored.)
     keepGoing(host, { topic, also }) -> the "Keep going" strip after a graded
       problem: the topic's lesson and notes, its glossary terms (from
       assets/glossary.json), and lessons for any other topic missed. */
(function(){
  'use strict';
  var M = window.ApMicroMath, Q = window.ApMicroQuestions;
  var uid = 0, unitMap = {}, curSlug = '', kitMenu = [];
  /* The standard frame (docs/tools-frame-2026-11.md): each tool's one line in the bar (LEDE) and the question its
     Explore task asks (TASK). The shared lock screen reads the line too (LevlStudio.stdKit, tool-studio.js adopt). */
  var LEDE = {
    "cost-lab": "Hire workers one at a time and build the cost curves.",
    "elasticity-lab": "See how price, income and other prices change what people buy.",
    "externality-lab": "Find the loss from an externality and the policy that fixes it.",
    "factor-lab": "See how a firm decides how many workers to hire.",
    "firm-market": "Compare profit in each market structure, short run and long run.",
    "game-lab": "Find dominant strategies and Nash equilibria in a payoff matrix.",
    "graph-studio": "Shift, mark and shade the curves on every graph the micro exam uses.",
    "surplus-lab": "See how each policy changes surplus and deadweight loss."
  },
    TASK = {
    "cost-lab": "Why does MC cross AVC and ATC at their lowest points?",
    "elasticity-lab": "When does a lower price bring in more total revenue?",
    "externality-lab": "What tax or subsidy brings the market to the efficient quantity?",
    "factor-lab": "Why does a firm hire until MRP equals MRC?",
    "firm-market": "Why does profit change from the short run to the long run?",
    "game-lab": "Would either firm switch on its own?",
    "graph-studio": "What does each event do to the graph?",
    "surplus-lab": "Who gains, who loses, and what is lost?"
  };
  if(window.LevlStudio && window.LevlStudio.stdKit) window.LevlStudio.stdKit({ lede: LEDE });
  /* Finished card takeaways (accuracy check F6b): the worked solution's last line, unless it reads oddly on its
     own (a pronoun, a list's last item, a bare number); then TAKE[slug][type] (or '*') gives the problem type its
     own short line: a string, or function(p, last, sol) on plain text ('' keeps the last line). */
  function lastSentence(t){ var a = String(t).replace(/([.!?])\s+(?=[A-Z])/g, '$1\u0001').split('\u0001'); return a[a.length - 1]; }
  var TAKE = {
    'graph-studio': { '*': function(p, last, sol){
      if(!/^(This|That|It|These|They)\b/.test(last)) return '';
      var w = sol.filter(function(l){ return /^With /.test(l); })[0];
      return (w ? w.replace(/\s*\(Also accepted:[^)]*\)\.?$/, '') : sol[sol.length - 2] || '') + ' ' + last;
    } },
    'externality-lab': { public: 'A public good is nonrival and nonexcludable, so free riders leave the market making too little of it.', fix: 'A per-unit tax on a negative externality, or a subsidy for a positive one, moves the market to the efficient quantity and removes the deadweight loss.' },
    'firm-market': { longrun: 'In the long run, entry or exit shifts market supply until price equals minimum ATC and economic profit is zero.' },
    'game-lab': {
      best: function(p, last){ return lastSentence(last).replace(/^So,?\s+/, ''); },
      change: function(p, last){ return lastSentence(last).replace(/^So,?\s+/, ''); } },
    'cost-lab': { shutdown: 'In the short run a firm shuts down only if price is below minimum AVC; between minimum AVC and minimum ATC it produces at a loss.' },
    'factor-lab': { hire: 'A firm hires until MRP equals MRC; in a competitive labor market MRC is the wage.' },
    'surplus-lab': { control: 'A binding price ceiling or floor cuts the quantity traded below equilibrium and creates deadweight loss.', trade: 'Trade at the world price raises total surplus, even though one side of the domestic market loses.', tariff: 'A tariff raises the domestic price, cuts imports and creates deadweight loss.' }
  };
  function takeaway(p, html){
    var own = p && TAKE[curSlug] && (TAKE[curSlug][p.type] || TAKE[curSlug]['*']);
    if(typeof own === 'function'){ var sol = (p.solution || []).map(function(l){ return plainText(String(l)); }); own = own(p, sol[sol.length - 1] || '', sol); }
    if(own) return esc(own);
    return String(html || '').replace(/^So,?\s+([a-z])/, function(m, c){ return c.toUpperCase(); });
  }
  function nid(p){ return (p || 'bt') + '-' + (++uid); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* Plain text of a node or an HTML string: each formula reads as its TeX's
     plain reading (ApMicroTex.text), never as its MathML plus its annotation. */
  function plainText(node){
    if(typeof node === 'string'){ var d = document.createElement('div'); d.innerHTML = node; node = d; }
    else node = node.cloneNode(true);
    if(node.querySelectorAll) Array.prototype.slice.call(node.querySelectorAll('math')).forEach(function(m){
      var a = m.querySelector('annotation'), tex = a ? a.textContent : '', t;
      if(tex && window.ApMicroTex) t = window.ApMicroTex.text(tex);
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
  function core(){ return window.ApMicroCore; }
  function base(){ return window.ApMicroBase || '../'; }
  function report(id){ return window.LevlReport ? '<span class="bt-report">' + window.LevlReport.button('apmicro', id) + '</span>' : ''; }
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
        app.innerHTML = '<p class="mic-soon">This tool arrives with ' + esc(data.arrives || 'its unit') + '. Meanwhile, read the <a href="' + base() + 'learn.html">free notes</a>.</p>';
        return;
      }
      app.innerHTML = '';
      unitMap = data.units || {};
      if(data.status === 'placeholder') app.insertAdjacentHTML('beforeend', '<p class="bt-draft"><b>Draft content.</b> These scenarios are waiting for review by an AP® Microeconomics teacher. Spot a problem? Use Report a problem.</p>');
      // Tool Studio (docs/tools-calm.md): pages.json `studio: true` puts
      // data-studio on #app. modes() and drill() then place their parts in
      // the frame; a trainer's explore view places its own (o.studio).
      curSlug = slug;
      var studio = app.getAttribute('data-studio') && window.LevlStudio ? studioFrame(app, slug) : null;
      fn(app, data);
      if(studio) studioRest(app, studio);
    }).catch(function(e){ try{ console.error(e); }catch(x){}
      app.innerHTML = '<p class="mic-soon" role="alert">The tool could not load. Check your connection and reload the page.</p>';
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
    return '<svg class="mic-svg bt-plot" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(s.title || 'Graph') + '">' + p.join('') + '</svg>';
  }
  function errBar(x, y1, y2){ return '<path class="err" d="M' + x.toFixed(1) + ' ' + y1.toFixed(1) + 'V' + y2.toFixed(1) + 'M' + (x - 6).toFixed(1) + ' ' + y1.toFixed(1) + 'h12M' + (x - 6).toFixed(1) + ' ' + y2.toFixed(1) + 'h12"/>'; }
  function niceMax(v){ if(v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))); var ms = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for(var i = 0; i < ms.length; i++) if(v <= ms[i] * p + 1e-9) return ms[i] * p; return 10 * p; }
  function niceStep(span, n){ var raw = span / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))); var ms = [1, 2, 2.5, 5, 10]; for(var i = 0; i < ms.length; i++) if(raw <= ms[i] * p + 1e-9) return ms[i] * p; return 10 * p; }
  function wrapTable(inner, label){ return '<div class="table-wrap" tabindex="0" role="region" aria-label="' + esc(label || 'Data table') + '">' + inner + '</div>'; }
  function dataTable(cols, rows, caption){
    return wrapTable('<table class="mic-data">' + (caption ? '<caption>' + caption + '</caption>' : '') + '<thead><tr>' + cols.map(function(c){ return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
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
     only to built pages (ApMicroCurriculum topic.built); glossary terms are the
     ones the topic teaches, linked to glossary.html#t-<id>. */
  var glossP = null;
  function glossary(){
    if(!glossP) glossP = (window.LevlGlossary && window.LevlGlossary.load ? window.LevlGlossary.load()
      : fetch(base() + 'assets/glossary.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }));
    return glossP;
  }
  function topicOf(id){
    var C = window.ApMicroCurriculum;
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
  /* Items use the question bank format (docs/apmicro-architecture.md) with
     ids "<tool>:<content>:<n>". They are graded and explained by
     ApMicroQuestions and recorded here, so the tool's tally counts them. */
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
      event('apmicro-tool-question', { tool: slug, correct: !!res.correct });
    } }, st);
  }

  /* --------------------------------------------------- the mini FRQ */
  /* frq: { id, title, intro, stimulus?, parts: [{ label, prompt, points,
     practice, rubric: [{ point, accept: [] }], sample }], topic }. The same
     part format as data/frq/<id>.json. The student writes, then opens the
     rubric, ticks the points earned and sees a sample answer. Each part is
     recorded as one item, right when every point in it was ticked. */
  function frq(host, f, slug){
    var key = 'apmicro_frqdraft_' + slug + '_' + f.id;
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
        event('apmicro-tool-frq', { tool: slug, score: count(), total: total });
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
    var P = window.ApMicroProblems, slug = o.slug, kind = o.kind;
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
          el.querySelector('.bt-part-fb').innerHTML = '<span class="mic-mark ' + (r.correct ? 'ok">Correct' : 'no">' + (r.answered ? 'Not quite' : 'Not answered')) + '</span>' + (r.correct ? '' : ' <span class="bt-key">Answer: ' + esc(r.shown) + '</span>');
        });
        form.querySelector('.bt-actions').innerHTML = report(slug + ':' + cur.cid);
        var solEl = area.querySelector('.bt-solution');
        solEl.hidden = false;
        solEl.innerHTML = '<h3>Worked solution</h3><ol class="bt-steps">' + sol.steps.map(function(s){ return '<li>' + wrapTables(s) + '</li>'; }).join('') + '</ol>';
        area.querySelector('.bt-result').textContent = right + ' of ' + sol.parts.length + ' parts right. The worked solution follows.';
        record(slug, sol.parts.map(function(p, i){
          return { id: slug + ':' + cur.cid + ':' + p.key, correct: res[i].correct, topic: (data.partTopics && data.partTopics[p.key]) || cur.topic, practice: p.practice, level: 'apply', diff: 2, group: p.key };
        }));
        event('apmicro-skill-check', { tool: slug, correct: right, total: sol.parts.length });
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
     (graphs, multipliers, policy chains). Every
     problem comes from o.generate(rng, context, type), a pure ApMicroMath
     generator, so the validator and the page run the same numbers. A
     problem is { ctx, topic, text, steps: [...], solution: [...] }; a step
     is one of
       num    { cell, unit?, d? }          a number, graded by ApMicroMath.diagnose
       unit   { cell: unitCell(...) }     a number and its unit in two boxes, graded
                                           by ApMicroMath.diagnoseUnit (value and unit apart)
       vol    { cell, max }                a volume read off a graph (number + slider)
       row    { row, cells: [cell...] }    one row of an ICE table, a cell per species
       coef   { row, cells: [cell...] }    the change row, typed as −x, +2x, 0
       choice { options, optionsHtml?, correct, fixed?, why: [...] }
       graph  { spec, explain? }           a graph to draw (ApMicroGraph.mount with spec),
                                           graded by ApMicroGrade.graph: ok when correct, the
                                           slip as the note, each rubric point marked; Check
                                           stays disabled until something on the graph moved;
                                           "Show the answer" draws the key (showKey) and locks it.
                                           Mounted in the step, or where o.graphHost(step, api)
                                           says: an element to mount in, or a mount the page
                                           already made (its changes heard through the
                                           "micgraph:change" event ApMicroGraph fires on its el).
                                           api.graph is the mount, for o.onStep.
       matrix { spec, explain? }           a payoff matrix (ApMicroMatrix.mount), graded by
                                           ApMicroGrade.matrix, the same way as a graph step
                                           (its changes heard through "micmatrix:change").
     Each step is checked on its own; a wrong answer gets the feedback for
     the specific slip it matches, and the student can try again or show the
     answer. The first try is what is recorded, as "<slug>:<context>:<step>".
     o: { slug, generate, types?: [{ value, label }], typeLabel?, contexts?,
     extra(host, problem, api)?, onVol(v, step, api)?, onStep(step, right, api)?,
     graphHost(step, api)?, title(problem)?, newLabel? } */
  var GPT = { labels: 'Labels', shift: 'Shift', equilibrium: 'New equilibrium', outcome: 'Outcome', point: 'Point', line: 'Line', shade: 'Shaded area', dominant: 'Dominant strategies', nash: 'Nash equilibria', best: 'Best response', joint: 'Joint payoff' };
  function graphMarks(g){
    return '<span class="cd-gpts">' + g.points.map(function(pt){ return '<span class="cd-gpt ' + (pt.ok ? 'ok' : 'no') + '">' + esc(GPT[pt.id] || pt.id) + ' <span aria-hidden="true">' + (pt.ok ? '\u2713' : '\u2717') + '</span><span class="sr-only">' + (pt.ok ? 'right' : 'not yet') + '</span></span>'; }).join(' ') + '</span>';
  }
  function graphMoved(r){
    if(!r) return false;
    for(var c in (r.shifts || {})) if(r.shifts[c]) return true;
    if(r.dominant && Object.keys(r.dominant).length) return true;
    if((r.nash && r.nash.length) || r.nashNone || r.best != null || r.joint) return true;
    return !!r.point || Object.keys(r.labels || {}).length > 0 || (r.shade || []).length > 0 || (r.line != null && r.line !== r.line0);
  }
  function graphTodo(spec, matrix){
    var d = spec.do || [];
    if(matrix) return d.indexOf('nash') > -1 ? 'Tap the cells that are Nash equilibria first.' : 'Answer on the payoff matrix first.';
    if(d.indexOf('shade') > -1) return 'Tap the areas to shade first.';
    if(d.indexOf('line') > -1 && d.indexOf('shift') < 0) return 'Move the line on the graph first: drag it, or tab to its handle and use the arrow keys.';
    return d.indexOf('point') > -1 ? 'Tap the graph to place the point first.' : d.indexOf('shift') > -1 ? 'Move a curve on the graph first: drag it, or tab to its handle and use the arrow keys.' : 'Choose the labels under the graph first.';
  }
  // Microeconomics drills have no ICE "coef" rows; the step kind stays
  // for a tool that wants a row of symbolic cells, parsed by its own model.
  var parseCoef = function(raw){ return M.parseCoef ? M.parseCoef(raw) : numOf(raw); };
  var coefText = function(x){ return M.coefText ? M.coefText(x) : String(x); };
  function numOf(raw){ return Q.parseNumber(String(raw || '').replace(/%\s*$/, '')); }
  function shownNum(c, d){ return d != null ? F(c.answer, d) : M.fmt(c.answer, 3); }
  function drill(app, data, o){
    var slug = o.slug, gid = nid('dr'), contexts = data.contexts || [];
    var type = '', seed = seedFromUrl() || nextSeed();
    var fr = frame(app, data, { noun: o.noun || 'drill', hid: gid + '-h', howTitle: data.howItWorksTitle || 'How this drill works' });
    var area = fr.area;
    // Only the kinds this page has content for (contexts unlock with their units).
    var kinds = (o.types || []).filter(function(t){ type = t.value; var n = pickable().length; type = ''; return n > 0; });
    var kp = null;
    if(kinds.length > 1){
      kp = kindPicker(fr.pick, { label: o.typeLabel || 'Problem type', options: kinds, onChange: function(v){ type = v; seed = nextSeed(); draw(true); } });
    }
    var sd = studioDrill(app, area, o);
    // Standard frame: the kind of problem is the scenario picker on the stage (same choices, same handler);
    // the select in More options steps aside, so the choice is never shown twice.
    if(sd && sd.std && kp){
      kp.el.hidden = true;
      var kMore = kp.el.closest('.cd-more'); if(kMore && !o.before) kMore.hidden = true;
      sd.st.picker({ label: o.typeLabel || 'Problem type', items: [{ value: '', label: o.mixedLabel || 'Any kind' }].concat(kinds.map(function(k){ return { value: k.value, label: k.label }; })),
        value: '', onChange: function(v){ kp.select.value = v; type = v; seed = nextSeed(); draw(true); } }, 'quiz');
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
      var api = { area: area, problem: p }, exEl = area.querySelector('.cd-extra');
      // The table rows to fill live in the figure, which the Tool Studio
      // moves to the stage: reach them through it, not through the area.
      function rowsAll(sel){ return exEl.querySelectorAll(sel).length ? exEl.querySelectorAll(sel) : area.querySelectorAll(sel); }
      function row1(sel){ return exEl.querySelector(sel) || area.querySelector(sel); }
      if(o.extra) o.extra(exEl, p, api);
      var host = area.querySelector('.cd-steps');
      function step(i){
        if(i >= p.steps.length) return finish();
        var s = p.steps[i], sid = gid + '-s' + i, tries = 0, done = false;
        var el = document.createElement('form');
        el.className = 'bt-part cd-step';
        el.setAttribute('novalidate', '');
        el.setAttribute('aria-labelledby', sid + '-l');
        var head = '<p class="cd-label" id="' + sid + '-l"><span class="cd-n">Step ' + (i + 1) + ' of ' + p.steps.length + '</span> ' + s.label + '</p>' + (s.hint && !(sd && sd.std) ? '<p class="bt-small" id="' + sid + '-h">' + s.hint + '</p>' : '');
        var body = '';
        if(s.kind === 'num' || s.kind === 'vol'){
          body = '<div class="bt-num-row cd-num"><label class="sr-only" for="' + sid + '-i">' + esc(String(s.label).replace(/<[^>]+>/g, '')) + '</label><input type="text" id="' + sid + '-i" inputmode="decimal" autocomplete="off" spellcheck="false"' + (s.hint ? ' aria-describedby="' + sid + '-h"' : '') + '>' + (s.unit ? '<span class="bt-unit">' + esc(s.unit) + '</span>' : '') + '</div>';
          if(s.kind === 'vol') body += '<div class="cd-vol"><label for="' + sid + '-r">Move the marker along the curve</label><input type="range" id="' + sid + '-r" min="0" max="' + s.max + '" step="0.1" value="' + M.round(s.max / 4, 1) + '"></div>';
        } else if(s.kind === 'unit'){
          body = '<div class="bt-num-row cd-num cd-unit"><label class="sr-only" for="' + sid + '-i">' + esc(String(s.label).replace(/<[^>]+>/g, '')) + '</label><input type="text" id="' + sid + '-i" inputmode="decimal" autocomplete="off" spellcheck="false"><label class="bt-small" for="' + sid + '-u">Unit</label><input type="text" class="cd-u" id="' + sid + '-u" autocomplete="off" spellcheck="false"></div>';
        } else if(s.kind === 'choice'){
          var order = s.fixed ? s.options.map(function(x, k){ return k; }) : Q.shuffle(s.options.map(function(x, k){ return k; }));
          body = '<fieldset class="cd-opts' + (s.optionsHtml ? ' cd-pics' : '') + '"><legend class="sr-only">' + esc(String(s.label).replace(/<[^>]+>/g, '')) + '</legend>' + order.map(function(k, n){
            var id = sid + '-o' + k;
            // A text option is one inline run (text and formulas keep their
            // spaces) with a plain-text name, so a formula-only label is named.
            return '<div class="bt-radio cd-opt" data-k="' + k + '"><input type="radio" name="' + sid + '" id="' + id + '" value="' + k + '"' + (s.optionsHtml ? '' : ' aria-label="' + esc(plainText(String(s.options[k]))) + '"') + '><label for="' + id + '">' + (s.optionsHtml ? '<span class="cd-pic-n">Picture ' + (n + 1) + '</span>' + s.optionsHtml[k] : '<span class="cd-opt-t">' + s.options[k] + '</span>') + '</label></div>';
          }).join('') + '</fieldset>';
        } else if(s.kind === 'graph' || s.kind === 'matrix'){
          body = '<div class="cd-graph"></div><p class="bt-small cd-ghint" id="' + sid + '-g">' + graphTodo(s.spec, s.kind === 'matrix') + '</p>';
        } else {
          body = '<p class="bt-small cd-rowhint">Type each value in the ' + esc(s.row) + ' row of the table.</p>';
        }
        el.innerHTML = head + body + '<div class="bt-actions"><button type="submit" class="btn-press sm">Check</button></div><div class="cd-fb" role="status" aria-live="polite"></div>';
        host.appendChild(el);
        // Standard frame: the hint ladder. The step's hint is one tap away (instant); the answer opens after one
        // real try (a wrong Check), as "Show the answer" did before.
        var lad = null;
        if(sd && sd.std){
          lad = sd.st.hints({ hints: s.hint ? [s.hint] : [], answer: { label: 'Show the answer', onShow: function(){ reveal(); return ''; } }, gate: 1 });
          lad.card.id = sid + '-h';
          var acts0 = el.querySelector('.bt-actions');
          el.insertBefore(lad.card, acts0);
          el.insertBefore(lad.row, acts0.nextSibling);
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
        var fb = el.querySelector('.cd-fb'), input = el.querySelector('.cd-num input'), uIn = el.querySelector('.cd-u'), range = el.querySelector('.cd-vol input');
        var gr = null;
        if(s.kind === 'graph' || s.kind === 'matrix'){
          var go = el.querySelector('button[type=submit]'), gHint = el.querySelector('.cd-ghint'), gBox = el.querySelector('.cd-graph');
          var line0 = s.kind === 'graph' && window.ApMicroGraph.lineStart ? window.ApMicroGraph.lineStart(s.spec) : null;
          var heard = function(){ if(done || !gr) return; var r = gr.get(); if(r) r.line0 = line0; if(!graphMoved(r)) return; go.disabled = false; gHint.hidden = true; };
          var gh = o.graphHost ? o.graphHost(s, api) : null, lib = s.kind === 'matrix' ? window.ApMicroMatrix : window.ApMicroGraph;
          if(gh && typeof gh.get === 'function'){ gr = gh; gBox.remove(); gr.el.addEventListener(s.kind === 'matrix' ? 'micmatrix:change' : 'micgraph:change', heard); }
          else { if(gh && gh.nodeType === 1) gBox.remove(); gr = lib.mount(gh && gh.nodeType === 1 ? gh : gBox, s.spec, { onChange: heard }); }
          go.disabled = true; go.setAttribute('aria-describedby', sid + '-g');
          api.graph = gr;
          heard();
        }
        if(range){
          var sync = function(v){ if(o.onVol) o.onVol(v, s, api); };
          range.addEventListener('input', function(){ input.value = M.fixed(+range.value, 1); sync(+range.value); });
          input.addEventListener('input', function(){ var x = numOf(input.value); if(isFinite(x)){ range.value = String(x); sync(x); } });
          api.setVol = function(v){ if(done) return; v = Math.max(0, Math.min(s.max, M.round(v, 1))); range.value = String(v); input.value = M.fixed(v, 1); sync(v); };
          sync(+range.value);
        } else api.setVol = null;
        el.addEventListener('submit', function(e){ e.preventDefault(); check(); });
        function lock(){
          done = true;
          if(lad && lad.row.parentNode) lad.row.parentNode.removeChild(lad.row);
          el.querySelectorAll('input').forEach(function(x){ if(x.type === 'radio' || x.type === 'range') x.disabled = true; else x.readOnly = true; });
          rowInputs.forEach(function(x){ if(x) x.readOnly = true; });
          if(gr) gr.lock();
          if(s.row) row1('[data-row="' + s.row + '"]').classList.remove('is-active');
        }
        function next(right){
          results.push({ id: slug + ':' + p.ctx + ':' + s.key, correct: right, topic: (data.partTopics && data.partTopics[s.key]) || p.topic, practice: s.practice, level: s.level || 'apply', diff: 2, group: s.key });
          el.querySelector('.bt-actions').innerHTML = '';
          if(o.onStep) o.onStep(s, right, api);
          step(i + 1);
          var nx = host.lastElementChild;
          if(nx && nx !== el){ var f = nx.querySelector('input:not([readonly]):not([disabled])') || row1('tr.is-active input') || nx.querySelector('.mic-gr-handle, .mic-gr-labels select, .mic-mx-btn, .mic-mx-field select'); if(f) f.focus(); }
        }
        function reveal(){
          if(s.kind === 'num' || s.kind === 'vol'){ input.value = shownNum(s.cell, s.d); if(range){ range.value = String(s.cell.answer); if(o.onVol) o.onVol(s.cell.answer, s, api); } }
          else if(s.kind === 'unit'){ input.value = window.ApMicroGrade.formatKey({ answer: s.cell.numeric.answer }); uIn.value = s.cell.numeric.unit || ''; }
          else if(s.kind === 'row') s.cells.forEach(function(c, k){ if(rowInputs[k]) rowInputs[k].value = M.fmt(c.answer, 3); });
          else if(s.kind === 'coef') s.cells.forEach(function(c, k){ if(rowInputs[k]) rowInputs[k].value = coefText(c.answer); });
          else if(s.kind === 'graph' || s.kind === 'matrix') gr.showKey(true);
          else { var c = el.querySelector('input[value="' + s.correct + '"]'); if(c) c.checked = true; }
          el.classList.add('is-shown');
          fb.innerHTML = '<span class="mic-mark no">Shown</span> ' + (s.kind === 'graph' ? 'The key is drawn dashed on the graph. ' + (s.explain || '') : s.kind === 'matrix' ? 'The key is marked on the matrix. ' + (s.explain || '') : 'The answer is filled in. ' + (s.kind === 'choice' ? s.why[s.correct] : ''));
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
          } else if(s.kind === 'row' || s.kind === 'coef'){
            s.cells.forEach(function(c, k){
              var raw = rowInputs[k].value.trim(), x = s.kind === 'coef' ? parseCoef(raw) : numOf(raw);
              var g = M.diagnose(c, x), who = rowInputs[k].getAttribute('aria-label');
              if(!raw){ blank = true; ok = false; }
              else if(g.blank){ ok = false; notes.push('<b>' + esc(who) + ':</b> ' + (s.kind === 'coef' ? 'Write the change in terms of x, such as −x, +2x or 0.' : 'Type a number, for example 0.25 or 1.8e-5.')); }
              else if(!g.ok){ ok = false; notes.push('<b>' + esc(who) + ':</b> ' + (g.why || (s.kind === 'coef' ? 'Write the change as a multiple of x, from the coefficient: −x, +2x.' : 'Not this value. Recheck the arithmetic.'))); }
              rowInputs[k].classList.toggle('is-wrong', !!raw && !g.ok); rowInputs[k].classList.toggle('is-right', !!g.ok);
            });
          } else if(s.kind === 'graph' || s.kind === 'matrix'){
            var gresp = gr.get(), gg = s.kind === 'matrix' ? window.ApMicroGrade.matrix(s.spec, gresp) : window.ApMicroGrade.graph(s.spec, gresp);
            gresp.line0 = line0;
            if(!gg.valid || !graphMoved(gresp)) blank = true;
            else { ok = gg.correct; notes.push(ok ? (s.explain || '') + ' ' + graphMarks(gg) : esc(gg.slip || 'Not yet.') + ' ' + graphMarks(gg)); }
          } else {
            var c = el.querySelector('input:checked');
            if(!c) blank = true;
            else { var pick = +c.value; ok = pick === s.correct; notes.push(s.why[pick]); }
          }
          if(blank){ fb.innerHTML = '<span class="bt-small">' + (s.kind === 'graph' || s.kind === 'matrix' ? graphTodo(s.spec, s.kind === 'matrix') : s.kind === 'choice' ? 'Choose an answer first.' : s.kind === 'coef' ? 'Fill every cell of the row' + (s.kind === 'coef' ? ': write 0, −x, +2x and so on.' : '.') : 'Type a number first, for example 0.25 or 1.8e-5.') + '</span>'; return; }
          tries++;
          if(ok){
            el.classList.add('is-right');
            fb.innerHTML = '<span class="mic-mark ok">Correct</span> ' + (s.kind === 'choice' || s.kind === 'graph' || s.kind === 'matrix' ? notes[0] : '');
            lock(); next(tries === 1);
            return;
          }
          el.classList.add('is-wrong');
          fb.innerHTML = '<span class="mic-mark no">Not yet</span>' + (notes.length ? '<ul class="cd-notes">' + notes.map(function(n){ return '<li>' + n + '</li>'; }).join('') + '</ul>' : s.kind === 'vol' ? ' That is not where this point is. Look at the shape of the curve again.' : ' Recheck the arithmetic.') +
            (lad ? '' : '<div class="bt-actions"><button type="button" class="bt-btn cd-show">Show the answer</button></div>');
          if(lad) lad.attempt(); else fb.querySelector('.cd-show').addEventListener('click', reveal);
        }
      }
      function finish(){
        var sol = area.querySelector('.bt-solution');
        sol.hidden = false;
        sol.innerHTML = '<h3 tabindex="-1">Worked solution</h3><ol class="bt-steps">' + p.solution.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol>';
        var right = results.filter(function(x){ return x.correct; }).length;
        record(slug, results);
        event('apmicro-drill-check', { tool: slug, correct: right, total: results.length });
        var nx = area.querySelector('.bt-next');
        nx.innerHTML = '<p class="bt-result" role="status">' + right + ' of ' + results.length + (results.length === 1 ? ' step' : ' steps') + ' right the first time.</p><div class="bt-actions"><button type="button" class="btn-press sm cd-again">' + esc(o.newLabel || 'New problem') + '</button>' + report(slug + ':' + p.ctx) + '</div>';
        nx.querySelector('.cd-again').addEventListener('click', function(){ seed = nextSeed(); draw(true); });
        keepGoing(nx, { topic: p.topic, also: results.filter(function(x){ return !x.correct; }).map(function(x){ return x.topic; }) });
        if(sd){ sd.done(right, results.length, p); return; }
        sol.querySelector('h3').focus();
      }
      step(0);
      if(sd) sd.fresh(p);
      if(focus) area.querySelector('h2').focus();
    }
    draw(false);
  }

  /* ------------------------------------------- explore / test yourself */
  /* modes(app, o) -> { explore, quiz, show(name) }: a two-button switch at the
     top of the tool ("Explore" | "Test yourself") and one pane for each. The
     quiz pane is built the first time it is shown (o.quiz(host)); explore
     (o.explore(host)) is built at once. A problem link (?seed=) or #quiz
     opens on the quiz; otherwise the last mode used on this tool, explore by
     default. o: { slug, explore, quiz, labels?: [explore, quiz] } */
  function modes(app, o){
    var key = 'apmicro_toolmode_' + o.slug, lab = o.labels || ['Explore', 'Test yourself'], gid = nid('md');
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
      if(user){ try{ localStorage.setItem(key, m); }catch(e){} event('apmicro-tool-mode', { tool: o.slug, mode: m }); }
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
  /* kit2(app, o): tools v2 (docs/tools-v2-standard.md), this course's adapter for the shared kit
     (assets/course/tool-kit2.js, loaded by a page with "kit2": true in microeconomics/data/pages.json; first:
     Cost lab, Firm and market, Elasticity lab, docs/tools-v2-apmicro-cost-lab-brief.md). A copy of ApHugTools.kit2
     (itself a copy of ApPsychTools.kit2); AP® Microeconomics takes it into mic-tools.js unchanged: the same two modes as modes()
     (its switch, its stored choice, ?seed= and #quiz open Test yourself), with the v2 arrangement in Explore:
       o.explore(host) -> { stage, ref, shown(mode), ready(s) }   the tool builds its own stage with the kit: the
                     picture with its controls on it and the lines around it. EXPLORE shows it alone, full width
                     (no side panel, nothing graded); ref is the reference behind "?"; ready(s) runs once both
                     are placed in the frame; shown(mode) after every switch (once at the start too).
       o.quiz(host)  TEST YOURSELF, built the first time it opens (the course's step drill, T.drill, as before).
     Returns what modes() returns. A cached copy of an old page may not load the kit: then kit2 loads
     tool-kit2.css and .js itself and sets up once they arrive. Only pages that call it change. */
  function kit2(app, o){
    if(window.LevlKit2) return kit2Now(app, o);
    var api = { explore: null, quiz: null, bar: null, pending: null, show: function(m, user){ if(api.real) api.real.show(m, user); else api.pending = [m, user]; } };
    var up = base() + '../assets/course/';
    if(!document.querySelector('link[href$="tool-kit2.css"]')){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = up + 'tool-kit2.css'; document.head.appendChild(l); }
    var sc = document.createElement('script'); sc.src = up + 'tool-kit2.js';
    sc.onload = function(){
      var r = kit2Now(app, o); api.real = r; api.explore = r.explore; api.quiz = r.quiz; api.bar = r.bar;
      var st = studioOf(app); if(st && st.mode) st.mode(st.mode());
      if(api.pending) r.show(api.pending[0], api.pending[1]);
    };
    sc.onerror = function(){ api.real = kit2Now(app, o); };
    document.head.appendChild(sc);
    return api;
  }
  function kit2Now(app, o){
    var K = window.LevlKit2, ex = null;
    return modes(app, { slug: o.slug, labels: o.labels,
      explore: function(host){ ex = o.explore(host) || {}; },
      quiz: o.quiz,
      onShow: function(m){ if(ex && ex.shown) ex.shown(m); if(o.onShow) o.onShow(m); },
      studio: { explore: function(pane, s){
        if(!ex || !ex.stage) return;
        if(K) K.on(s);
        s.add('stage', ex.stage, { mode: 'explore' }); ex.stage.setAttribute('data-ls-only', 'explore');
        if(ex.ref){ s.add('details', ex.ref, { mode: 'explore' }); ex.ref.setAttribute('data-ls-only', 'explore'); }
        s.mode(s.mode());
        if(ex.ready) ex.ready(s);
      } } });
  }
  /* econ: tools v2 pieces shared by this course's graph tools on the kit (a copy of ApMacroTools.econ with the u-subscript mark
     and axis-title fixes; first micro users: docs/tools-v2-apmicro-cost-lab-brief.md). A
     tool draws its whole stage as one svg whose viewBox is in CSS px (so the kit's layer scale is 1) and hangs the
     exam's graphs in it, drawn by ApMicroGraph (the one renderer), scaled to a rect:
       econ.graph(spec, state, r, o) -> svg string   ApMicroGraph.svg(spec, state) at r = { x, y, w } (its height is
                     w * 300 / 320); o.label the accessible name, o.cls extra classes. Curve labels get the class
                     ek-c-<curve id>, so a tool colours each curve and its label alike in its own css.
       econ.map(r) -> { X(v), Y(v), gx(px), gy(py), s, h }   graph units (0 to 10) to stage px and back.
       econ.knob(K, layer, o) -> K.handle   a knob riding a straight exam curve, dragged along its shift axis:
                     o.shape 'down' | 'up' | 'vertical', o.level (the height, in graph units, it rides at; or a function),
                     o.rect() the graph's rect now, o.min / o.max (the shift), o.key, o.label, o.tag(v),
                     o.onStart, o.onInput(v), o.onEnd(v). Arrow keys move one whole step (the exam's shift); a drag
                     is continuous and the tool snaps it on release. */
  var econ = (function(){
    function G(){ return window.ApMicroGraph; }
    function map(r){
      var B = G().BOX, s = r.w / B.W;
      return { s: s, h: B.H * s, X: function(v){ return r.x + G().px(v) * s; }, Y: function(v){ return r.y + G().py(v) * s; },
        gx: function(x){ return ((x - r.x) / s - B.L) / B.PW * 10; }, gy: function(y){ return 10 - ((y - r.y) / s - B.T) / B.PH * 10; } };
    }
    function graph(spec, state, r, o){
      o = o || {};
      var B = G().BOX, h = B.H * r.w / B.W;
      var str = G().svg(spec, state, { label: o.label });
      str = str.replace(/(<g class="mic-gr-c" data-curve="(\w+)">[\s\S]*?<\/g>)<text class="mic-gr-clabel /g, '$1<text class="mic-gr-clabel ek-c-$2 ')
        .replace(/<path class="mic-gr-curve is-old" d="([^"]*)"\/><text class="mic-gr-clabel is-old"/g, '<path class="mic-gr-curve is-old" d="$1"/><text class="mic-gr-clabel is-old ek-old"');
      str = spread(str, r.w / B.W);
      // An axis mark's subscript is smaller and lower than its letter (u with subscript N, Y with subscript F, PL with
      // subscript 2): the renderer gives both 12 px, so a capital subscript read as a second full-size letter (review
      // S14). As the tools' curve labels: the letter 13, the subscript 11 (the legibility floor), dropped 4.
      str = str.replace(/<text class="mic-gr-mark([^"]*)"([^>]*)>([^<]*)<tspan class="mic-gr-sub" dy="3">/g, '<text class="mic-gr-mark$1"$2 style="font-size:13px">$3<tspan class="mic-gr-sub ek-msub" dy="4" style="font-size:11px">')
        .replace(/<text class="mic-gr-mark([^"]*)"([^>]*?)>([^<]*)<\/text>/g, function(m0, c, at, t){ return /style=/.test(at) ? m0 : '<text class="mic-gr-mark' + c + '"' + at + ' style="font-size:13px">' + t + '</text>'; });
      return str.replace('<svg class="mic-graph-svg"', '<svg class="mic-graph-svg ek-graph' + (o.cls ? ' ' + o.cls : '') + '" x="' + r.x.toFixed(1) + '" y="' + r.y.toFixed(1) + '" width="' + r.w.toFixed(1) + '" height="' + h.toFixed(1) + '"');
    }
    /* The axis marks (PL1 and PL2, Y1 and Y2) of a shift of one step sit next to each other in the renderer; on a
       tool's stage every label keeps 4 px from every other at any width, so two marks on one axis are moved apart
       about their middle (the dashed guides still meet the axis at the true values), and an x axis title moves down
       when a mark is under it. s: px per graph unit. Only econ.graph does this; the renderer is unchanged. */
    function spread(str, s){
      var B = G().BOX, gapU = 4 / s, re = /<text class="mic-gr-mark([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g, m, marks = [];
      while((m = re.exec(str))) marks.push({ all: m[0], cls: m[1], x: +m[2], y: +m[3], anc: m[4], body: m[5] });
      var ys = marks.filter(function(k){ return k.anc === 'end' && Math.abs(k.x - (B.L - 4)) < 0.6; }).sort(function(a, b){ return a.y - b.y; });
      for(var i = 1; i < ys.length; i++){ var need = 23.5 + gapU, d = ys[i].y - ys[i - 1].y; if(d < need){ var mv = (need - d) / 2; ys[i - 1].ny = (ys[i - 1].ny != null ? ys[i - 1].ny : ys[i - 1].y) - mv; ys[i].ny = ys[i].y + mv; } }
      var xs = marks.filter(function(k){ return Math.abs(k.y - (B.T + B.PH + 13)) < 0.6; });
      xs.forEach(function(k){ if(k.anc === 'end') k.nx = k.x - gapU / 2; else if(k.anc === 'start') k.nx = k.x + gapU / 2; });
      marks.forEach(function(k){ if(k.ny == null && k.nx == null) return; str = str.replace(k.all, '<text class="mic-gr-mark' + k.cls + '" x="' + (k.nx != null ? k.nx : k.x).toFixed(1) + '" y="' + (k.ny != null ? k.ny : k.y).toFixed(1) + '" text-anchor="' + k.anc + '">' + k.body + '</text>'); });
      // curve labels: one within 4 px of another label (SRAS2 under LRAS at the top) moves a line down or up
      var lre = /<text class="mic-gr-(clabel|plabel)([^"]*)" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g, labs = [];
      while((m = lre.exec(str))) labs.push({ all: m[0], kind: m[1], cls: m[2], x: +m[3], y: +m[4], anc: m[5], body: m[6] });
      function boxOf(k, y){ var main = k.body.replace(/<tspan[\s\S]*$/, '').replace(/<[^>]+>/g, ''), sub = (/<tspan[^>]*>([^<]*)/.exec(k.body) || [0, ''])[1], w = main.length * (k.kind === 'clabel' ? 9.4 : 8.6) + sub.length * 7.4, x0 = k.anc === 'end' ? k.x - w : k.anc === 'middle' ? k.x - w / 2 : k.x; return [x0, y - 14, x0 + w, y + 7]; }
      function near(a, b){ return a[0] < b[2] + gapU && b[0] < a[2] + gapU && a[1] < b[3] + gapU && b[1] < a[3] + gapU; }
      // the point labels: the current one stays; an old one (E1) within 4 px of it moves aside
      var placed = [];
      labs.filter(function(k){ return k.kind === 'plabel'; }).sort(function(a, b){ return (/is-old/.test(a.cls) ? 1 : 0) - (/is-old/.test(b.cls) ? 1 : 0); }).forEach(function(k){
        var tries = [[0, 0], [0, 14], [0, -14], [-14, 0], [14, 0], [-14, 14], [-14, -14], [14, 14], [14, -14], [0, 26], [0, -26]], ok = null, kx = k.x;
        for(var t = 0; t < tries.length && ok == null; t++){ var y = k.y + tries[t][1], k2 = { body: k.body, kind: k.kind, anc: k.anc, x: k.x + tries[t][0] }, bx = boxOf(k2, y); if(!placed.some(function(p){ return near(p, bx); })){ ok = y; kx = k2.x; } }
        if(ok == null){ ok = k.y; kx = k.x; }
        placed.push(boxOf({ body: k.body, kind: k.kind, anc: k.anc, x: kx }, ok));
        if(ok !== k.y || kx !== k.x) str = str.replace(k.all, '<text class="mic-gr-' + k.kind + k.cls + '" x="' + kx + '" y="' + ok.toFixed(1) + '" text-anchor="' + k.anc + '">' + k.body + '</text>');
      });
      labs.filter(function(k){ return k.kind === 'clabel'; }).sort(function(a, b){ return a.y - b.y; }).forEach(function(k){
        // a line down or up first, then sideways (dx), the nearest clear spot wins
        var tries = [[0, 0], [0, 13], [0, -13], [0, 26], [0, -26], [0, 39], [0, -39], [-24, 0], [24, 0], [-24, 13], [24, 13], [-24, -13], [24, -13], [-48, 0], [48, 0]], ok = null, kx = k.x;
        for(var t = 0; t < tries.length && ok == null; t++){ var y = k.y + tries[t][1], k2 = { body: k.body, kind: k.kind, anc: k.anc, x: k.x + tries[t][0] }; if(y < 16 || y > B.T + B.PH - 2) continue; var bx = boxOf(k2, y); if(bx[0] < 2 || bx[2] > B.W - 2) continue; if(!placed.some(function(p){ return near(p, bx); })){ ok = y; kx = k2.x; } }
        if(ok == null){ ok = k.y; kx = k.x; }
        placed.push(boxOf({ body: k.body, kind: k.kind, anc: k.anc, x: kx }, ok));
        if(ok !== k.y || kx !== k.x) str = str.replace(k.all, '<text class="mic-gr-' + k.kind + k.cls + '" x="' + kx + '" y="' + ok.toFixed(1) + '" text-anchor="' + k.anc + '">' + k.body + '</text>');
      });
      // the y axis title: further left when a wide mark (XR2) would sit within 4 px of it
      var wideY = ys.some(function(k){ return k.body.replace(/<[^>]+>/g, '').length >= 3; });
      if(wideY) str = str.replace(/<text class="mic-gr-alabel" transform="translate\(([\d.]+) ([\d.]+)\) rotate\(-90\)"/, function(m0, tx0, ty0){ return '<text class="mic-gr-alabel" transform="translate(' + (+tx0 - 7) + ' ' + ty0 + ') rotate(-90)"'; });
      // the x axis title: down a line when it would sit within 4 px of a mark under the axis (u_N under "Unemployment rate")
      var ax = /<text class="mic-gr-alabel" x="([\d.]+)" y="([\d.]+)" text-anchor="end">([^<]*)<\/text>/.exec(str);
      if(ax){ var tw0 = ax[3].length * 7.2, left = +ax[1] - tw0; if(xs.some(function(k){ var kx = k.nx != null ? k.nx : k.x; return kx + 16 > left - gapU; })) str = str.replace(ax[0], '<text class="mic-gr-alabel" x="' + ax[1] + '" y="' + (+ax[2] + 9).toFixed(1) + '" text-anchor="end">' + ax[3] + '</text>'); }
      return str;
    }
    /* where a straight curve shifted by v sits at height lv (graph units) */
    function xAt(shape, v, lv){ return shape === 'down' ? 10 + v - lv : shape === 'up' ? lv + v : 5 + v; }
    function knob(K, layer, o){
      // o.level may be a function (a phone rides the knob lower, clear of the curve's label)
      var sh = o.shape, LV = function(){ return typeof o.level === 'function' ? o.level() : o.level; };
      function clampV(v){ return Math.max(o.min, Math.min(o.max, v)); }
      return K.handle(layer, { key: o.key, label: o.label, value: o.value || 0, min: o.min, max: o.max, step: 0.01, chip: o.chip, quiet: o.quiet, hint: o.hint,
        at: function(v){ var r = o.rect(); if(!r) return [0, 0]; var m = map(r), lv = LV(); return [m.X(xAt(sh, v, lv)), m.Y(lv)]; },
        pick: function(x, y){ var r = o.rect(); if(!r) return null; var m = map(r), gx = m.gx(x), lv = LV(); return clampV(Math.round((sh === 'down' ? gx + lv - 10 : sh === 'up' ? gx - lv : gx - 5) * 100) / 100); },
        dir: function(){ return 0; },
        keys: function(v, key){ var d = key === 'ArrowRight' || key === 'ArrowUp' || key === 'PageUp' ? 1 : key === 'ArrowLeft' || key === 'ArrowDown' || key === 'PageDown' ? -1 : 0;
          if(key === 'Home') return clampV(0); if(!d) return undefined; return clampV(d > 0 ? Math.floor(v + 1e-6) + 1 : Math.ceil(v - 1e-6) - 1); },
        valuetext: o.valuetext, tag: o.tag, tagSide: o.tagSide || function(){ return 'up'; }, bounds: o.bounds, chipSide: o.chipSide,
        onStart: o.onStart, onInput: o.onInput, onEnd: o.onEnd });
    }
    /* boxes(str, r) -> [[x0, y0, x1, y1]] in stage px: where the labels of a graph econ.graph drew (curve labels,
       point labels, axis marks and both axis titles) sit, estimated as spread() does, so a tool keeps its own words
       and lines clear of them (the axis titles were missing: review S13). */
    function boxes(str, r){
      var s = r.w / G().BOX.W, re = /<text class="mic-gr-(clabel|plabel|mark)[^"]*" x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([\s\S]*?)<\/text>/g, m, out = [];
      while((m = re.exec(str))){ var main = m[5].replace(/<tspan[\s\S]*$/, '').replace(/<[^>]+>/g, ''), sub = (/<tspan[^>]*>([^<]*)/.exec(m[5]) || [0, ''])[1], w = main.length * (m[1] === 'clabel' ? 9.4 : 8.6) + sub.length * 7.4, x = +m[2], y = +m[3], x0 = m[4] === 'end' ? x - w : m[4] === 'middle' ? x - w / 2 : x;
        out.push([r.x + x0 * s, r.y + (y - 14) * s, r.x + (x0 + w) * s, r.y + (y + 7) * s]); }
      // the x axis title (anchored at its end) and the y axis title (rotated, its end at the top of the axis)
      var ax = /<text class="mic-gr-alabel" x="([\d.]+)" y="([\d.]+)" text-anchor="end">([^<]*)<\/text>/.exec(str);
      if(ax){ var aw = ax[3].length * 7.2; out.push([r.x + (+ax[1] - aw) * s, r.y + (+ax[2] - 12) * s, r.x + +ax[1] * s, r.y + (+ax[2] + 4) * s]); }
      var ay = /<text class="mic-gr-alabel" transform="translate\(([\d.-]+) ([\d.-]+)\) rotate\(-90\)"[^>]*>([^<]*)<\/text>/.exec(str);
      if(ay){ var ah = ay[3].length * 7.2, tx = +ay[1], ty = +ay[2]; out.push([r.x + (tx - 12) * s, r.y + ty * s, r.x + (tx + 4) * s, r.y + (ty + ah) * s]); }
      return out;
    }
    return { map: map, graph: graph, knob: knob, xAt: xAt, boxes: boxes };
  })();
  /* draw: tools v2 helpers for this course's numeric graphs and scenes on the kit (first: Cost lab, Firm and market,
     Elasticity lab; docs/tools-v2-apmicro-cost-lab-brief.md). A tool draws its whole stage as one svg whose viewBox
     is in CSS px (as econ) and plots its own curves in dollars and units, so every number on screen is the model's:
       draw.tw(text, px, weight)        the text's width in px (canvas measure in the page's font; reset() after a
                                        theme or font change)
       draw.map(r, d)                   r = { x, y, w, h } the plot box (stage px), d = { x0, x1, y0, y1 } the data
                                        range -> { X(v), Y(v), gx(px), gy(py), r, d }
       draw.axes(m, o, B) -> svg        the two axes, ticks with numbers (o.xt, o.yt: values; o.fx, o.fy: text), the
                                        titles (o.xTitle under the axis at its right end, o.yTitle over the axis at
                                        its top); every text box goes into the list B ([[x0, y0, x1, y1]])
       draw.path(m, pts) -> d           a path through data points [[x, y]]
       draw.text(x, y, s, o, B) -> svg  a text: o.cls, o.anchor ('start' | 'middle' | 'end'), o.fs (px), o.sub (a
                                        subscript, 0.82 of the size and dropped), o.w (weight); its box goes into B
       draw.box(x, y, s, o) -> [x0, y0, x1, y1]   where that text would sit
       draw.free(b, B, lim) -> bool     b clear of every box in B by 4 px and inside lim ([x0, y0, x1, y1])
       draw.place(cands, s, o, B, lim) -> svg      the text at the first candidate [x, y] that is free, else the first
       draw.pill(x, y, s, o, B) -> svg  a rounded tag (o.cls) centred at x, y, kept inside o.lim
     Text is never set under 11 px (the legibility floor). */
  var draw = (function(){
    var MC = null, FAM = null, GAP = 6;
    function r1(v){ return Math.round(v * 10) / 10; }
    function tw(t, fs, wt){ if(!MC) MC = document.createElement('canvas').getContext('2d'); if(!FAM) FAM = getComputedStyle(document.body).fontFamily || 'sans-serif'; MC.font = (wt || 800) + ' ' + fs + 'px ' + FAM; return MC.measureText(String(t)).width; }
    function map(r, d){
      var sx = r.w / (d.x1 - d.x0), sy = r.h / (d.y1 - d.y0);
      return { r: r, d: d, X: function(v){ return r.x + (v - d.x0) * sx; }, Y: function(v){ return r.y + r.h - (v - d.y0) * sy; },
        gx: function(x){ return d.x0 + (x - r.x) / sx; }, gy: function(y){ return d.y0 + (r.y + r.h - y) / sy; } };
    }
    function box(x, y, s, o){
      o = o || {}; var fs = Math.max(11, o.fs || 13), w = tw(s, fs, o.w) + (o.sub ? tw(o.sub, Math.max(11, fs * 0.82), o.w) + 1 : 0), a = o.anchor || 'start';
      var x0 = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x;
      return [x0, y - fs * 1.02, x0 + w, y + fs * 0.36 + (o.sub ? fs * 0.3 : 0)];
    }
    function free(b, B, lim){
      if(lim && (b[0] < lim[0] || b[1] < lim[1] || b[2] > lim[2] || b[3] > lim[3])) return false;
      return !(B || []).some(function(q){ return q[0] < b[2] + GAP && b[0] < q[2] + GAP && q[1] < b[3] + GAP && b[1] < q[3] + GAP; });
    }
    function text(x, y, s, o, B){
      o = o || {}; var fs = Math.max(11, o.fs || 13), sfs = Math.max(11, Math.round(fs * 0.82 * 10) / 10);
      if(B) B.push(box(x, y, s, o));
      return '<text x="' + r1(x) + '" y="' + r1(y) + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.anchor && o.anchor !== 'start' ? ' text-anchor="' + o.anchor + '"' : '') + ' style="font-size:' + fs + 'px' + (o.w ? ';font-weight:' + o.w : '') + '">' + esc(s) +
        (o.sub ? '<tspan dy="' + r1(fs * 0.3) + '" style="font-size:' + sfs + 'px">' + esc(o.sub) + '</tspan>' : '') + '</text>';
    }
    function place(cands, s, o, B, lim){
      for(var i = 0; i < cands.length; i++){ var oo = Object.assign({}, o, cands[i][2] ? { anchor: cands[i][2] } : {}), b = box(cands[i][0], cands[i][1], s, oo); if(free(b, B, lim)) return text(cands[i][0], cands[i][1], s, oo, B); }
      if(o.must === false) return '';
      // none free: the nearest free spot around the first one (rings of 9 px, 16 ways), so a label never sits on another
      var c0 = cands[0], o0 = Object.assign({}, o, c0[2] ? { anchor: c0[2] } : {});
      for(var rr = 9; rr <= 108; rr += 9) for(var a = 0; a < 16; a++){ var x = c0[0] + rr * Math.cos(a * Math.PI / 8), y = c0[1] + rr * Math.sin(a * Math.PI / 8); if(free(box(x, y, s, o0), B, lim)) return text(x, y, s, o0, B); }
      return text(c0[0], c0[1], s, o0, B);
    }
    function pill(x, y, s, o, B){
      o = o || {}; var fs = Math.max(11, o.fs || 13), w = tw(s, fs, o.w) + 14, h = fs + 9, lim = o.lim, x0 = x - w / 2;
      if(lim){ x0 = Math.max(lim[0], Math.min(lim[2] - w, x0)); }
      if(B) B.push([x0, y - h / 2, x0 + w, y + h / 2]);
      return '<g class="' + (o.cls || '') + '"><rect x="' + r1(x0) + '" y="' + r1(y - h / 2) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/><text x="' + r1(x0 + w / 2) + '" y="' + r1(y + fs * 0.36) + '" text-anchor="middle" style="font-size:' + fs + 'px">' + esc(s) + '</text></g>';
    }
    function path(m, pts){ var d = ''; pts.forEach(function(p, i){ if(p) d += (i && d ? 'L' : 'M') + r1(m.X(p[0])) + ' ' + r1(m.Y(p[1])); }); return d; }
    function axes(m, o, B){
      var r = m.r, s = '<path class="dw-axis" d="M' + r1(r.x) + ' ' + r1(r.y - 6) + 'V' + r1(r.y + r.h) + 'H' + r1(r.x + r.w + 6) + '"/>', fs = Math.max(11, o.fs || 12);
      (o.yt || []).forEach(function(v){ var y = m.Y(v); s += '<path class="dw-tick" d="M' + r1(r.x - 4) + ' ' + r1(y) + 'h4"/>' + text(r.x - 7, y + fs * 0.35, o.fy ? o.fy(v) : String(v), { cls: 'dw-num', anchor: 'end', fs: fs, w: 700 }, B); });
      // the 0 under the origin is left out when the price axis has its own $0 (they would touch)
      var y0 = (o.yt || []).indexOf(m.d.y0) > -1;
      (o.xt || []).forEach(function(v){ var x = m.X(v); s += '<path class="dw-tick" d="M' + r1(x) + ' ' + r1(r.y + r.h) + 'v4"/>' + (y0 && v === m.d.x0 ? '' : text(x, r.y + r.h + fs + 5, o.fx ? o.fx(v) : String(v), { cls: 'dw-num', anchor: 'middle', fs: fs, w: 700 }, B)); });
      var tf = Math.max(11, o.tfs || 13);
      if(o.xTitle) s += text(r.x + r.w + 4, r.y + r.h + (o.xt && o.xt.length ? fs + tf + 15 : tf + 6), o.xTitle, { cls: 'dw-title', anchor: 'end', fs: tf }, B);
      if(o.yTitle) s += text(r.x - 4, r.y - 19, o.yTitle, { cls: 'dw-title', anchor: 'start', fs: tf }, B);
      return s;
    }
    return { tw: tw, map: map, axes: axes, path: path, text: text, box: box, free: free, place: place, pill: pill, r1: r1, reset: function(){ FAM = null; } };
  })();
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
    var main = app.parentNode, h1 = main.querySelector('.mic-hero h1'), lede = main.querySelector('.mic-hero .lede');
    main.classList.add('ls-host');
    var s = window.LevlStudio.mount({
      title: h1 ? h1.textContent : slug, course: 'AP® Microeconomics', back: base() + 'tools.html', home: base(), slug: 'apmicro-' + slug,
      host: app,
      // the second tab and its dock button, named for what is in it
      // the second tab and its dock button: a tool names it with
      // data-details-title on #app (set before mount); default "Numbers & setup".
      detailsTitle: app.getAttribute('data-details-title') || 'Help and reference',
      // The standard frame (docs/tools-frame-2026-11.md, F5): the name and one line in the bar, the modes
      // there too, Share, "?" for the reference and settings; the task, picker and hint ladder (std below).
      std: true, lede: LEDE[slug] || (lede ? lede.textContent : ''),
      // The finished card links the worked solution; the sheet no longer opens over it by itself.
      autoSolution: false,
      menu: {
        copyLink: function(){
          var code = s.mode() === 'quiz' ? s.root.querySelector('.ls-drill-det .bt-code b') : null;
          return location.origin + location.pathname + (code ? '?seed=' + code.textContent : '');
        },
        report: { course: 'apmicro', id: 'tool:' + slug },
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
  function studioDrill(app, area, o){
    o = o || {};
    var s = studioOf(app);
    if(!s) return null;
    var only = app.classList.contains('bt-pane-quiz') ? { mode: 'quiz' } : null, m = only && only.mode;
    var stage = document.createElement('div'), why = document.createElement('div'), det = document.createElement('div');
    stage.className = 'ls-drill-stage'; why.className = 'ls-sec ls-drill-why'; det.className = 'ls-sec ls-drill-det';
    s.add('stage', stage, only); s.add('why', why, only); s.add('details', det, only);
    var more = app.querySelector(':scope > .cd-more'), about = app.querySelector(':scope > .bt-about');
    area.classList.add('ls-drill');
    s.add('dock', area, only);
    if(more) s.add('details', more, only);
    if(about){ about.open = true; s.add('about', about, only); }
    var std = isStd(s);
    return {
      std: std, st: s,
      fresh: function(p){
        stage.innerHTML = ''; det.innerHTML = '<h3 class="ls-title-l">This problem</h3>';
        why.innerHTML = '<h3 class="ls-title-l">Worked solution</h3><p class="ls-sub">It appears here once every step is answered.</p>';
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
        s.caption(onStage ? esc(o.studioCaption || (nSteps > 1 ? 'Answer one step at a time.' : stage.querySelector('.cd-pics') ? 'Tap the picture that fits, then Check.' : 'Answer, then Check.')) : o.studioAsk ? esc(text) : capHtml(ctx), m); s.pills([], 'left', m);
        if(std){
          var h2t = area.querySelector('.bt-prob-head h2');
          s.done(false, m);
          s.task({ kicker: 'Test yourself', title: h2t ? esc(h2t.textContent) : 'Practice problem', todo: nSteps > 1 ? 'Answer the ' + nSteps + ' steps one at a time, then Check each.' : (stage.querySelector('.cd-pics') ? 'Tap the picture that fits, then Check.' : 'Answer, then Check.') }, m);
        }
      },
      done: function(right, total, p){
        var sol = area.querySelector(':scope > .bt-solution');
        if(sol){ why.innerHTML = ''; why.appendChild(sol); }
        s.pills([{ html: right + ' of ' + total + ' right', tone: right === total ? 'good' : 'warn' }], 'left', m);
        s.caption('<b>' + (total === 1 ? (right ? 'Right the first time.' : 'Not right the first time.') : right + ' of ' + total + ' steps right the first time.') + '</b> The worked solution is under Explanation.', m);
        var again = area.querySelector('.cd-again');
        if(again){ again.classList.add('ls-btn', 'ls-pri'); again.focus(); }
        // Standard frame: the finished card. Its takeaway is the worked solution's last line (the conclusion);
        // "See your answers" gives the side panel back (steps, result, Keep going), nothing is hidden for good.
        if(std){
          var t = p && topicOf(p.topic), sl = p && p.solution && p.solution.length ? String(p.solution[p.solution.length - 1]).replace(/^\s*(\u2192|&rarr;)\s*/, '') : '';
          var links = [{ label: 'Full explanation', open: 'why' }, { label: 'Review your answers', onClick: function(){ s.done(false, m); var r = area.querySelector('.bt-result'); if(r) s.reveal(r); } }];
          if(t && t.built) links.push({ label: 'Read the lesson: ' + t.title, href: base() + 'lessons/' + t.id + '.html' });
          s.done({ kicker: right === total ? 'All right the first time' : 'Finished', title: total === 1 ? (right ? 'Right the first time.' : 'Not right the first time.') : right + ' of ' + total + ' steps right the first time',
            text: takeaway(p, sl), next: again ? { label: again.textContent, onClick: function(){ again.click(); } } : null, links: links }, m);
        }
      }
    };
  }

  /* studioPane(pane, s, o): the usual arrangement of an explore view (the
     titration reader's, written once for the other trainers). Every part is
     MOVED, so the tool keeps its references:
       o.stage    [els]  the picture, in a .mic-ls-stage column
       o.dock     [els]  the 1 to 3 primary controls, in a .mic-ls-dock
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
    var only = { mode: o.mode || 'explore' }, q = function(sel){ return pane.querySelector(sel); }, std = isStd(s);
    function box(cls, els){ var d = document.createElement('div'); d.className = cls; (els || []).forEach(function(e){ if(e) d.appendChild(e); }); return d; }
    s.add('stage', box('mic-ls-stage', o.stage), only);
    var dock = [box('mic-ls-dock', o.dock)], row = null;
    var more = q('details.bt-more');
    if(o.setup && more){
      row = document.createElement('button');
      row.type = 'button'; row.className = 'ls-linkrow mic-ls-setup';
      row.innerHTML = '<span><span class="ls-k">' + esc(o.setup) + '</span><span class="ls-v"></span></span>' + window.LevlStudio.icon('more');
      row.setAttribute('aria-label', o.setup + ': ' + (o.moreLabel || 'more options') + ' (opens Details)');
      row.addEventListener('click', function(){ s.open('details', more.querySelector('summary')); });
      // Standard frame: settings live behind the menu (and in "?"), not in the dock.
      if(std) addMenu(s, { label: o.moreLabel || 'More options', onClick: function(){ s.open('details', more.querySelector('summary')); } });
      else dock.push(row);
    }
    s.add('dock', dock, only);
    // The "Start here" cue reads as the first line of Why.
    // Standard frame: the cue is the task's one line on what to do (so it is not repeated in Explanation).
    var cueEl = pane.querySelector('.bt-cue');
    if(std){
      if(cueEl) cueEl.hidden = true;
      var cueTodo = function(){ return o.todo || (cueEl ? (cueEl.querySelector('.bt-cue-t') || cueEl).innerHTML : ''); };
      s.task({ kicker: o.kicker || 'Explore', title: o.task || TASK[curSlug] || '', todo: cueTodo() }, only.mode);
      // A tool that rewrites its cue (a new view, a new case) rewrites the task's line with it.
      if(cueEl && !o.todo && window.MutationObserver) new MutationObserver(function(){ s.task({ kicker: o.kicker || 'Explore', title: o.task || TASK[curSlug] || '', todo: cueTodo() }, only.mode); })
        .observe(cueEl, { childList: true, subtree: true, characterData: true });
    }
    var why = box('ls-sec mic-ls-why', [std ? null : cueEl].concat(o.why || []));
    s.add('why', why, only);
    var det = box('ls-sec mic-ls-det', o.details);
    if(more){
      more.classList.add('mic-ls-more'); more.open = true;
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
      setup: function(t){ if(row){ row.querySelector('.ls-v').textContent = t; row.setAttribute('aria-label', o.setup + ': ' + t + '. ' + (o.moreLabel || 'More options') + ' (opens Details)'); } },
      open: openAll, why: why, details: det,
      // Standard frame helpers: a scenario select or chip row as the stage's one picker; Undo / Reset at the stage foot.
      picker: function(sel, po){ return selectPicker(s, sel, Object.assign({ mode: only.mode }, po || {})); },
      chips: function(boxEl, po){ return chipPicker(s, boxEl, Object.assign({ mode: only.mode }, po || {})); },
      foot: function(els){ if(std) s.add('foot', els, only); return this; },
      task: function(t){ if(std) s.task(t, only.mode); return this; },
      // the one line on what to do, for a tool whose first move changes with its view
      todo: function(tx){ if(std) s.task({ kicker: o.kicker || 'Explore', title: o.task || TASK[curSlug] || '', todo: tx }, only.mode); return this; },
      std: std
    };
  }

  /* ------------------------------------------- the standard frame (F5) */
  /* docs/tools-frame-2026-11.md. isStd(s): the studio is on the standard frame. addMenu(s, item): one more menu
     item (settings). selectPicker(s, select, o) and chipPicker(s, box, o): a tool's scenario select or chip row
     becomes the stage's ONE grouped picker (s.picker); the tool's own control stays in the page, out of sight, and a
     pick sets it and fires its change (or clicks the chip), so the tool's handlers, state and links are unchanged;
     the picker follows the control after any action. o: { label, mode, blankLabel, count }. */
  function isStd(s){ return !!(s && s.root && s.root.classList.contains('ls-std')); }
  function addMenu(s, it){
    if(kitMenu.some(function(x){ return x.label === it.label; })) return;
    kitMenu.push(it); s.menu({ items: kitMenu.slice() });
  }
  // The tool's own control steps aside (hidden, and out of the phone's pinned band).
  function hideCtl(el){ el.hidden = true; el.style.display = 'none'; el.removeAttribute('data-ls-primary'); }
  function follow(s, sync){
    ['click', 'change', 'keyup', 'pointerup'].forEach(function(t){ s.root.addEventListener(t, function(){ setTimeout(sync, 0); }, true); });
  }
  function selectPicker(s, selArg, o){
    // selArg: the select, or a function returning it (a tool that rebuilds its select: then call rebuild()).
    var get = typeof selArg === 'function' ? selArg : function(){ return selArg; }, sel0 = get();
    if(!isStd(s) || !sel0) return null;
    o = o || {};
    function item(op){ var it = { value: op.value, label: op.value === '' && o.blankLabel ? o.blankLabel : op.textContent.replace(/…$/, '').trim() }; if(o.noSub) it.sub = ''; return it; }
    function groupsOf(sel){
      var groups = [], loose = [];
      Array.prototype.forEach.call(sel.children, function(c){
        if(c.tagName === 'OPTGROUP') groups.push({ label: c.label, items: Array.prototype.map.call(c.querySelectorAll('option'), item) });
        else if(c.tagName === 'OPTION' && !(o.noBlank && c.value === '')) loose.push(item(c));
      });
      if(loose.length) groups.unshift({ label: '', items: loose });
      return groups;
    }
    var lab = sel0.labels && sel0.labels[0] ? sel0.labels[0].textContent.trim() : 'Choose';
    var po = { label: o.label || lab, groups: groupsOf(sel0), value: sel0.value, count: o.count, onChange: function(v){
      var sel = get(); sel.value = v; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
    } };
    var p = s.picker(po, o.mode);
    hideCtl(o.hide || sel0.closest('.bt-ctl') || sel0);
    function sync(){ var sel = get(); if(sel && String(p.value()) !== String(sel.value)) p.value(sel.value); }
    follow(s, sync);
    p.rebuild = function(){ var sel = get(); po.groups = groupsOf(sel); po.value = sel.value; p.set(po); };
    p.sync = sync;
    return p;
  }
  function chipPicker(s, boxEl, o){
    if(!isStd(s) || !boxEl) return null;
    o = o || {};
    var attr = o.attr || 'data-k';
    var btns = Array.prototype.slice.call(boxEl.querySelectorAll(o.sel || 'button[' + attr + ']'));
    function on(){ return btns.filter(function(b){ return b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true'; })[0]; }
    var groups = o.groups ? o.groups(btns) : [{ label: '', items: btns.map(function(b){ return { value: b.getAttribute(attr), label: (b.getAttribute('data-label') || b.textContent).trim() }; }) }];
    var cur = on();
    var p = s.picker({ label: o.label || 'Choose', groups: groups, value: cur ? cur.getAttribute(attr) : null, count: o.count, onChange: function(v){
      var b = btns.filter(function(x){ return x.getAttribute(attr) === String(v); })[0]; if(b) b.click();
    } }, o.mode);
    hideCtl(o.hide || boxEl);
    function sync(){ var b = on(); if(b && String(p.value()) !== b.getAttribute(attr)) p.value(b.getAttribute(attr)); }
    follow(s, sync);
    p.sync = sync;
    return p;
  }
  /* For a tool with its own step drill (graph studio): the same hint ladder and finished card as drill().
     stepLadder(s, form, hint, reveal) -> the ladder (null off the standard frame); call .attempt() after a wrong
     Check and remove .row when the step locks. doneCard(s, mode, { right, total, unit, p, again, area }). */
  function stepLadder(s, f, hint, reveal){
    if(!isStd(s)) return null;
    var lad = s.hints({ hints: hint ? [hint] : [], answer: { label: 'Show the answer', onShow: function(){ reveal(); return ''; } }, gate: 1 });
    var a = f.querySelector('.bt-actions');
    f.insertBefore(lad.card, a); f.insertBefore(lad.row, a.nextSibling);
    return lad;
  }
  function doneCard(s, m, o){
    if(!isStd(s)) return;
    var t = o.p && topicOf(o.p.topic), sol = o.p && o.p.solution && o.p.solution.length ? String(o.p.solution[o.p.solution.length - 1]).replace(/^\s*(\u2192|&rarr;)\s*/, '') : '';
    var links = [{ label: 'Full explanation', open: 'why' }, { label: 'Review your answers', onClick: function(){ s.done(false, m); var r = o.area && o.area.querySelector('.bt-result'); if(r) s.reveal(r); } }];
    if(t && t.built) links.push({ label: 'Read the lesson: ' + t.title, href: base() + 'lessons/' + t.id + '.html' });
    s.done({ kicker: o.right === o.total ? 'All right the first time' : 'Finished', title: o.right + ' of ' + o.total + ' ' + (o.unit || 'steps') + ' right the first time',
      text: takeaway(o.p, o.esc ? esc(sol) : sol), next: o.again ? { label: o.again.textContent, onClick: function(){ o.again.click(); } } : null, links: links }, m);
  }
  /* The first-run tip in its own slot (Phase 3, shared from the trainers'
     copies: T2, T3). opts may be the old fourth argument, a `before` node. */
  function hintSlot(s, target, text, opts){
    if(!s || !s.hint || !target) return null;
    if(opts && opts.nodeType) opts = { before: opts };
    opts = opts || {};
    /* A target below the fold (a phone): wait until it is fully in view, so the slot never opens a gap
       nobody sees (development and social influence did this first). */
    var rb = target.getBoundingClientRect();
    if(window.IntersectionObserver && (rb.bottom > window.innerHeight || rb.top < 0)){
      var io = new IntersectionObserver(function(es){ if(es[0].isIntersecting){ io.disconnect(); setTimeout(function(){ now(); }, 120); } }, { threshold: 1 });
      io.observe(target);
      return { dismiss: function(){ io.disconnect(); }, place: function(){} };
    }
    return now();
    // The Tool Studio puts the tip in the layout itself now (a line under its target's row), so no slot is
    // opened for it any more; `before` and `cls` are kept for callers and ignored (tool review pass 3).
    function now(){ return s.hint({ target: target, text: text }); }
  }
  /* The "head" line of an explain() box as plain caption html. */
  function sayHead(el){ var h = el && el.querySelector('.bt-say-h'); return h ? h.innerHTML : ''; }

  window.ApMicroTools = {
    studioOf: studioOf, studioPane: studioPane, sayHead: sayHead, hintSlot: hintSlot, isStd: isStd, addMenu: addMenu, stepLadder: stepLadder, doneCard: doneCard, selectPicker: selectPicker, chipPicker: chipPicker,
    modes: modes, kit2: kit2, econ: econ, draw: draw, reduced: reduced, cue: cue, moreHtml: moreHtml, explain: explain,
    esc: esc, F: F, nid: nid, mount: mount, frame: frame, kindPicker: kindPicker, keepGoing: keepGoing, slider: slider, choiceSelect: choiceSelect, announcer: announcer,
    plot: plot, niceMax: niceMax, niceStep: niceStep, dataTable: dataTable, wrapTables: wrapTables, box: box,
    record: record, report: report, event: event, questions: questions, frq: frq, skillTool: skillTool,
    gradePart: gradePart, partHtml: partHtml, unitOf: unitOf,
    drill: drill, parseCoef: parseCoef, coefText: coefText
  };
})();
