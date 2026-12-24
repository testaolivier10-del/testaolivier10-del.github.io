/* AP® Biology tool framework: what every simulator, skills tool and drill
   page shares (docs/apbio-architecture.md, "Tools"; the standards in
   docs/anp-tools-contract.md). A tool is one script (bio/assets/tools/<slug>.js)
   plus one data file (bio/data/tools/<slug>.json); the generator serves a
   filtered copy at assets/tool-data/<slug>.json (only items whose topic is
   published) and points #app[data-src] at it.

     ApBioTools.mount(slug, fn, opts)  load the data; fn(app, data, ctx) when
                                  the tool is live, else say which unit it
                                  arrives with. Then the intro and "How this
                                  model works" fold into one "About this tool"
                                  disclosure placed after the tool (tidyAbout).
     The stage slot (docs/tools-upgrade.md, contracts): opts.stage(host, state)
       draws the tool's live visual into host, a div.bt-stage-slot that is the
       first thing in #app, above every control. ctx = { stage: host,
       redraw(state) }: the tool calls ctx.redraw(state) from its update with
       its current state (by convention { inputs, result }); the engine also
       redraws with the last state after any input or change event in #app.
       Draws are coalesced to one per animation frame. Before the first
       redraw, state is { slug, data }.
     Keep going strip: after every recorded answer (record) and every
       simulator run, the card the student just used gets a strip linking
       the lesson and notes for the item's topic, up to three glossary terms
       of that topic (those named in the card first) and, after a miss, Review.
     Controls (real form elements, 44 px targets, visible values):
       slider({ id, label, min, max, step, value, unit, decimals, onInput })
         <input type=range> with its value shown and -/+ buttons
       choiceSelect({ id, label, options: [{ value, label }], value, onChange })
       announcer(el) -> say(text): a polite live region, debounced
     Pictures and tables:
       plot(spec) -> accessible SVG string (axes, grid, curves, points, bars,
         error bars; role="img" with a label); dataTable(cols, rows, caption)
     Questions and the mini FRQ:
       questions(host, items, stimuli, slug)  ApBioQuestions, recorded here
       frq(host, frq, slug)                   rubric self-score + sample answer
     Skills problems:
       skillTool(app, data, { slug, kind, decorate, chart, stage, pickLabel?, pickSub? })  practice (pickLabel / pickSub:
                                                                   the stage dropdown's words for new problems; default
                                                                   "New numbers" / "Practice")
         (seeded) and authored problems; auto-checked parts; worked solution
         after Check. stage(host, state) draws above the problem text, inside
         the problem card, on every new problem, every typed answer and after
         Check; state = { slug, kind, mode, code, index, cid, topic, input, sol,
         answers: { partKey: number | option index | null }, graded: null |
         { partKey: { correct, answered } }, phase: 'new' | 'input' | 'checked' }.
         chart(spec, input) (confidence intervals) is the stage when no stage
         is given: it draws sol.chart.
     Recording: record(slug, items) -> ApBioCore.toolResult, so every item
       (id "<tool>:<content>:<item>") reaches mastery and the review queue. */
(function(){
  'use strict';
  var M = window.ApBioMath, Q = window.ApBioQuestions;
  var uid = 0, unitMap = {};
  function nid(p){ return (p || 'bt') + '-' + (++uid); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function F(x, d){ var s = M.fixed(x, d == null ? 2 : d); return s.charAt(0) === '-' ? '−' + s.slice(1) : s; }
  function core(){ return window.ApBioCore; }
  function base(){ return window.ApBioBase || '../'; }
  function report(id){ return window.LevlReport ? '<span class="bt-report">' + window.LevlReport.button('apbio', id) + '</span>' : ''; }
  function event(name, data){
    try{ core() && core().event(name, data); }catch(e){}
    if(name === 'apbio-sim-run' && tool.data) keepGoing(usedCard(), { topic: tool.data.topic });
  }

  /* ------------------------------------------------------- mounting */
  var tool = { slug: '', data: null }, lastHit = { card: null, q: null, form: null };
  function mount(slug, fn, opts){
    opts = opts || {};
    var app = document.getElementById('app');
    if(!app) return;
    var src = app.getAttribute('data-src');
    app.classList.add('bt-app');
    app.innerHTML = '<p class="bt-loading">Loading the tool…</p>';
    fetch(src).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(data){
      if(!data.live){
        app.innerHTML = '<p class="bio-soon">This tool arrives with ' + esc(data.arrives || 'its unit') + '. Meanwhile, read the <a href="' + base() + 'learn.html">free notes</a>.</p>';
        return;
      }
      app.innerHTML = '';
      unitMap = data.units || {};
      tool = { slug: slug, data: data };
      // Which card the student last used: the Keep going strip goes there.
      // (Remembered at event time: grading may replace the clicked button.)
      ['click', 'submit', 'change'].forEach(function(t){ app.addEventListener(t, function(e){
        var x = e.target;
        if(!x || !x.closest) return;
        lastHit = { card: x.closest('.bt-frq, .bt-problem, .bt-card'), q: x.closest('.bio-q'), form: x.closest('form'), target: x };
      }, true); });
      if(data.status === 'placeholder') app.insertAdjacentHTML('beforeend', '<p class="bt-draft"><b>Draft content.</b> These scenarios are waiting for review by a biology teacher. Spot a problem? Use Report a problem.</p>');
      // Tool Studio (docs/tools-calm.md): pages.json `studio: true` puts
      // data-studio on #app; the frame is mounted before the tool builds, so
      // its code can set the caption and the stage pills (ctx.studio). Its
      // parts move out of #app, so the listeners above go on the studio too.
      var studio = app.getAttribute('data-studio') && window.LevlStudio ? studioFrame(app, slug, data) : null;
      var scopes = studio ? [app, studio.root] : [app];
      if(studio) ['click', 'submit', 'change'].forEach(function(t){ studio.root.addEventListener(t, function(e){
        var x = e.target;
        if(!x || !x.closest) return;
        lastHit = { card: x.closest('.bt-frq, .bt-problem, .bt-card'), q: x.closest('.bio-q'), form: x.closest('form'), target: x };
      }, true); });
      var st = opts.stage ? stageSlot(opts.stage, { slug: slug, data: data }) : null;
      if(st){ app.appendChild(st.host); scopes.forEach(function(sc){ ['input', 'change'].forEach(function(t){ sc.addEventListener(t, function(){ st.redraw(); }); }); }); }
      var ctx = { stage: st ? st.host : null, redraw: st ? st.redraw : function(){}, studio: studio };
      fn(app, data, ctx);
      if(st) st.redraw();
      if(studio){
        var so = opts.studio || {};
        if(so.kit2 && window.LevlKit2) studioKit2(app, studio, slug, typeof so.kit2 === 'function' ? so.kit2(ctx) : so.kit2); else if(so.arrange) so.arrange(app, studio, slug, so); else if(so.sim) studioSim(app, studio, slug, so); else studioArrange(app, studio, slug, so);
        // F6: a Reset / Start over that resets the stage goes to the stage's foot, as in the other courses.
        if(so.foot && studio.toFoot) studio.toFoot(studio.root.querySelectorAll(so.foot.join(', ')));
        return;
      }
      figureFirst(app);
      tidyAbout(app);
      simplify(app, slug);
    }).catch(function(e){
      if(window.console) console.error(e);
      app.innerHTML = '<p class="bio-soon" role="alert">The tool could not load. Check your connection and reload the page.</p>';
    });
  }
  /* The stage slot: a host div and a redraw(state) that draws at most once
     an animation frame with the latest state. */
  function stageSlot(draw, state){
    var host = document.createElement('div'), queued = false;
    host.className = 'bt-stage-slot';
    function now(){ queued = false; try{ draw(host, state); }catch(e){ if(window.console) console.error(e); } }
    return { host: host, redraw: function(s){
      if(s !== undefined) state = s;
      if(queued) return;
      queued = true;
      if(window.requestAnimationFrame) requestAnimationFrame(now); else setTimeout(now, 16);
    } };
  }
  /* A simulator's picture and graph (its .bt-stage) move up to just under
     the card's heading, above the controls that drive them, so on a phone
     the visual is on the first screen. A short key right after the stage
     (p.bt-small) moves with it. DOM order, so reading and tab order match. */
  function figureFirst(app){
    app.querySelectorAll('.bt-card').forEach(function(card){
      var stage = null, ctl = null;
      Array.prototype.forEach.call(card.children, function(k){
        if(!stage && k.classList.contains('bt-stage') && !k.classList.contains('bt-num')) stage = k;
        if(!stage && !ctl && /\b(bt-controls|bt-modes|bt-ctl)\b/.test(k.className)) ctl = k;
      });
      if(!stage || !ctl) return;
      var key = stage.nextElementSibling;
      card.insertBefore(stage, ctl);
      if(key && key.tagName === 'P' && key.classList.contains('bt-small') && !key.classList.contains('bt-runnote')) card.insertBefore(key, ctl);
    });
  }
  /* Simple first, depth on demand (2026-10-09 simplify pass). For every
     simulator card:
     - More options: a .bt-controls[data-primary="n"] shows its first n
       controls; a "More options" button after it reveals the rest and any
       .bt-more block in the card. CSS only, so tools that rebuild their
       controls keep working.
     - Split: a card with a .bt-hero (its live figure) gets a .bt-split
       wrapper: the hero in one column, the controls beside it on a wide
       screen. The hero is sticky only inside that wrapper, so it can never
       slide over what follows (the old layout let it cover the readouts).
     - Show the numbers: readouts, equations, the summary, graphs (.bt-num),
       trial buttons, the run note and data tables move, in order, into one
       closed disclosure at the end of the card. Open state is remembered.
     - Why?: a long .os-why explanation is clamped to two lines with a
       "Why?" button to read the rest (screen readers get it all).
     Elements are moved, never copied, so tools' querySelector lookups and
     hidden toggles still find them. */
  function store(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; }
  function simplify(app, slug){
    app.querySelectorAll('.bt-card').forEach(function(card){
      foldControls(card);
      splitHero(card);
      numbers(card, slug);
      card.querySelectorAll('.os-why').forEach(clampWhy);
    });
  }
  function foldControls(card){
    var ctl = card.querySelector('.bt-controls[data-primary]');
    if(!ctl) return;
    ctl.id = ctl.id || nid('more');
    card.classList.add('bt-folded');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'bt-btn bt-moreopt'; b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', ctl.id);
    b.innerHTML = '<span class="bt-moreopt-t">More options</span> <span aria-hidden="true">▾</span>';
    ctl.parentNode.insertBefore(b, ctl.nextSibling);
    b.addEventListener('click', function(){
      var open = card.classList.toggle('bt-folded') === false;
      b.setAttribute('aria-expanded', String(open));
      b.querySelector('.bt-moreopt-t').textContent = open ? 'Fewer options' : 'More options';
    });
  }
  function splitHero(card){
    var hero = null;
    Array.prototype.forEach.call(card.children, function(k){ if(!hero && k.classList.contains('bt-hero')) hero = k; });
    if(!hero) return;
    var side = [], k = hero.nextElementSibling, seenCtl = false;
    while(k){
      if(seenCtl && !k.classList.contains('bt-moreopt')) break;
      if(!k.matches(NUM_SEL)) side.push(k);
      if(k.classList.contains('bt-controls')) seenCtl = true;
      k = k.nextElementSibling;
    }
    if(!seenCtl) side = [];
    var wrap = document.createElement('div'), a = document.createElement('div'), b = document.createElement('div');
    wrap.className = 'bt-split'; a.className = 'bt-split-fig'; b.className = 'bt-split-side';
    card.insertBefore(wrap, hero);
    a.appendChild(hero);
    side.forEach(function(x){ b.appendChild(x); });
    wrap.appendChild(a); wrap.appendChild(b);
  }
  var NUM_SEL = '.bt-readout, .bt-eqs, .bt-summary, .bt-buttons, .bt-runnote, .bt-data, .bt-num';
  function numbers(card, slug){
    var items = Array.prototype.filter.call(card.children, function(k){ return k.matches(NUM_SEL); });
    if(!items.some(function(k){ return k.classList.contains('bt-readout'); })) return;
    var d = document.createElement('details'), key = 'apbio_numbers_' + slug;
    d.className = 'bt-numbers';
    d.innerHTML = '<summary><span class="bt-numbers-h">Show the numbers</span> <span class="bt-numbers-sub">readouts, graphs, equations and trials</span></summary><div class="bt-numbers-body"></div>';
    var body = d.querySelector('.bt-numbers-body');
    items.forEach(function(x){ body.appendChild(x); });
    card.appendChild(d);
    // A mode that hides every item (a quiz) hides the disclosure too.
    function sync(){ d.hidden = items.every(function(x){ return x.hidden || x.classList.contains('bt-runnote'); }); }
    items.forEach(function(x){ if(window.MutationObserver) new MutationObserver(sync).observe(x, { attributes: true, attributeFilter: ['hidden'] }); });
    sync();
    if(store(key) === '1') d.open = true;
    d.addEventListener('toggle', function(){ store(key, d.open ? '1' : '0'); });
  }
  function clampWhy(el){
    if(el.getAttribute('data-clamp')) return;
    el.setAttribute('data-clamp', '1');
    el.classList.add('bt-clamp');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'bt-whymore'; b.hidden = true; b.setAttribute('aria-expanded', 'false');
    b.textContent = 'Read the full explanation';
    el.parentNode.insertBefore(b, el.nextSibling);
    var open = false;
    function check(){
      if(open){ b.hidden = false; return; }
      b.hidden = !(el.textContent.trim() && el.scrollHeight > el.clientHeight + 4);
    }
    b.addEventListener('click', function(){
      open = !open; el.classList.toggle('is-open', open);
      b.textContent = open ? 'Show less' : 'Read the full explanation'; b.setAttribute('aria-expanded', String(open));
      check();
    });
    if(window.MutationObserver) new MutationObserver(function(){
      open = false; el.classList.remove('is-open'); b.textContent = 'Read the full explanation'; b.setAttribute('aria-expanded', 'false');
      requestAnimationFrame(check);
    }).observe(el, { childList: true, characterData: true, subtree: true });
    if(window.ResizeObserver) new ResizeObserver(function(){ check(); }).observe(el);
    requestAnimationFrame(check);
  }
  /* The intro and the "How this model works" box, folded into one closed
     disclosure after the tool and before its questions, so a phone opens on
     the tool itself. The text is moved, not copied. */
  function tidyAbout(app){
    var kids = Array.prototype.slice.call(app.children);
    var intro = kids.filter(function(k){ return k.classList.contains('bt-intro'); })[0];
    var how = kids.filter(function(k){ return k.tagName === 'DETAILS' && k.classList.contains('bt-how'); })[0];
    if(!intro && !how) return;
    var title = how ? how.querySelector('summary').textContent : '';
    var d = document.createElement('details');
    d.className = 'bt-how bt-about';
    d.innerHTML = '<summary>About this tool' + (title ? ', and ' + esc(title.charAt(0).toLowerCase() + title.slice(1)) : '') + '</summary><div class="bt-how-body"></div>';
    var body = d.querySelector('.bt-how-body');
    if(intro){ intro.parentNode.removeChild(intro); body.appendChild(intro); }
    if(how){
      var h = document.createElement('h3'); h.className = 'bt-about-h'; h.textContent = title; body.appendChild(h);
      var hb = how.querySelector('.bt-how-body');
      while(hb && hb.firstChild) body.appendChild(hb.firstChild);
      how.parentNode.removeChild(how);
    }
    // Before the questions and the mini FRQ; for a skills tool right after
    // the problem; else at the end.
    var kids2 = Array.prototype.slice.call(app.children);
    var before = kids2.filter(function(k){ return k.classList.contains('bt-frq') || !!k.querySelector('.bt-qs'); })[0];
    var prob = kids2.filter(function(k){ return k.classList.contains('bt-problem'); })[0];
    app.insertBefore(d, before || (prob && prob.nextSibling) || null);
  }

  /* ------------------------------------------------ Keep going strip */
  function curriculumTopic(id){
    var c = window.ApBioCurriculum;
    return c && c.topics ? c.topics.filter(function(t){ return t.id === id; })[0] : null;
  }
  var glossary = null;
  function glossaryTerms(){
    if(!glossary){
      glossary = (window.LevlGlossary && window.LevlGlossary.load ? window.LevlGlossary.load() : fetch(base() + 'assets/glossary.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }))
        .then(function(d){ return d.terms || []; }, function(){ glossary = null; return []; });
    }
    return glossary;
  }
  /* Up to three terms the topic teaches: those named in text first (in the
     order they appear), else the first ones listed. */
  function pickTerms(all, topic, text){
    var low = String(text || '').toLowerCase(), mine = all.filter(function(t){ return t.topic === topic; });
    var at = function(t){
      var best = -1;
      [t.term].concat(t.aka || []).forEach(function(k){
        if(!k || k.length < 3) return;
        var i = low.indexOf(k.toLowerCase().replace(/\s*\([^)]*\)/g, ''));
        if(i > -1 && (best < 0 || i < best)) best = i;
      });
      return best;
    };
    var hits = mine.map(function(t){ return { t: t, i: at(t) }; }).filter(function(x){ return x.i > -1; }).sort(function(a, b){ return a.i - b.i; }).map(function(x){ return x.t; });
    return (hits.length ? hits : mine).slice(0, 3);
  }
  /* One strip per card, placed after what the student just did: the
     question answered, the worked solution, or the run note; else at the end
     of the card. A card can send it elsewhere with data-keep-host="<selector>"
     (graph builder: its feedback card). */
  function keepGoing(card, o){
    if(!card || !o.topic) return;
    var app = document.getElementById('app'), to = card.getAttribute('data-keep-host');
    if(to && app && app.querySelector(to)) card = app.querySelector(to);
    var el = card.querySelector('.bt-keep');
    var q = lastHit.q, f = lastHit.form;
    var res = f && card.contains(f) && f.nextElementSibling && f.nextElementSibling.classList.contains('bt-result') ? f.nextElementSibling : null;
    var sol = card.querySelector('.bt-solution:not([hidden])');
    var anchor = (q && card.contains(q) && q) || sol || res || card.querySelector('.bt-runnote');
    var text = (q || card).textContent;
    if(!el){ el = document.createElement('div'); el.className = 'bt-keep'; }
    if(anchor && anchor.parentNode) anchor.parentNode.insertBefore(el, anchor.nextSibling); else card.appendChild(el);
    var t = curriculumTopic(o.topic), b = base(), kid = nid('keep');
    var name = t ? t.title : '';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-labelledby', kid);
    el.setAttribute('data-topic', o.topic);
    el.innerHTML = '<p class="bt-keep-h" id="' + kid + '">Keep going</p><ul class="bt-keep-list">' +
      (t && t.built ? '<li><a href="' + b + 'lessons/' + esc(o.topic) + '.html"><span class="bt-keep-k">Lesson</span> ' + esc(name) + '</a></li>' +
        '<li><a href="' + b + 'notes/' + esc(o.topic) + '.html"><span class="bt-keep-k">Notes</span> ' + esc(name) + '</a></li>' : '') +
      '<li class="bt-keep-gl" hidden></li>' +
      (o.missed ? '<li><a href="' + b + 'review.html"><span class="bt-keep-k">Review</span> What you missed</a></li>' : '') + '</ul>';
    glossaryTerms().then(function(all){
      var li = el.querySelector('.bt-keep-gl');
      if(!li || el.getAttribute('data-topic') !== o.topic) return;
      var terms = pickTerms(all, o.topic, text);
      if(!terms.length) return;
      li.innerHTML = '<span class="bt-keep-k">Glossary</span> ' + terms.map(function(g){ return '<a href="' + b + 'glossary.html#t-' + esc(g.id) + '">' + esc(g.term) + '</a>'; }).join(' ');
      li.hidden = false;
    });
  }
  /* The card the student just used (where the strip goes). */
  function usedCard(){
    var app = document.getElementById('app');
    var c = lastHit.card, LS = window.LevlStudio && window.LevlStudio.get();
    if(c && app && (app.contains(c) || (LS && LS.root.contains(c)))) return c;
    // Tool Studio: a simulator's parts left their card; the strip goes to
    // the Keep going host in the sheet (studioKeep).
    return LS && LS.keepHost ? LS.keepHost(lastHit.target) : null;
  }

  /* stdPicker(sel, { label, mode, count }): a scenario select (choiceSelect's result) becomes the standard frame's ONE
     dropdown at the stage's top left (docs/tools-frame-2026-11.md). The select stays, out of sight, and drives the tool
     as before: a pick sets it and fires its change; a change the tool makes is followed. No std studio: nothing. */
  function stdPicker(sel, o){
    var S = window.LevlStudio && window.LevlStudio.get();
    if(!sel || !S || !S.picker || !S.root.classList.contains('ls-std')) return null;
    o = o || {};
    var se = sel.select || sel;
    function groups(){
      var gs = [], loose = [];
      Array.prototype.forEach.call(se.children, function(c){
        if(c.tagName === 'OPTGROUP') gs.push({ label: c.label, items: Array.prototype.map.call(c.children, function(x){ return { value: x.value, label: x.textContent }; }) });
        else loose.push({ value: c.value, label: c.textContent });
      });
      return loose.length ? [{ label: '', items: loose }].concat(gs) : gs;
    }
    var p = S.picker({ label: o.label || 'Choose', count: o.count !== false, groups: groups(), value: se.value, onChange: function(v){
      se.value = v;
      se.dispatchEvent(new Event('change', { bubbles: true }));
    } }, o.mode);
    se.addEventListener('change', function(){ p.value(se.value); });
    if(sel.set){ var set0 = sel.set; sel.set = function(v){ set0(v); p.value(se.value); }; }
    if(sel.el) sel.el.hidden = true;
    return p;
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
    p.push('<line class="axis" x1="' + L + '" y1="' + (T + ph) + '" x2="' + (L + pw) + '" y2="' + (T + ph) + '"/><line class="axis y" x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (T + ph) + '"/>');
    if(s.vline) p.push('<line class="vline ' + (s.vline.cls || '') + '" x1="' + sx(s.vline.x).toFixed(1) + '" x2="' + sx(s.vline.x).toFixed(1) + '" y1="' + T + '" y2="' + (T + ph) + '"/>');
    (s.bars || []).forEach(function(b, i){
      var bw = Math.min(70, pw / cats.length * 0.55), x = sx(i) - bw / 2, y0 = sy(Math.max(0, s.y.min)), y1 = sy(b.value);
      p.push('<path class="bar ' + (b.cls || 's1') + '" d="' + barPath(x, Math.min(y0, y1), bw, Math.abs(y1 - y0), y1 <= y0) + '"/>');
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
    return '<svg class="bio-svg bt-plot" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(s.title || 'Graph') + '">' + p.join('') + '</svg>';
  }
  /* A bar with rounded data-end (top for positive, bottom for negative) and a square base on the baseline. */
  function barPath(x, y, w, h, up){
    var r = Math.min(4, w / 2, Math.abs(h)); if(!(h > 0)) return 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + w.toFixed(1);
    if(up === false) return 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h' + w.toFixed(1) + 'v' + (h - r).toFixed(1) + 'q0 ' + r + ' ' + (-r) + ' ' + r + 'h' + (-(w - 2 * r)).toFixed(1) + 'q' + (-r) + ' 0 ' + (-r) + ' ' + (-r) + 'z';
    return 'M' + x.toFixed(1) + ' ' + (y + h).toFixed(1) + 'v' + (-(h - r)).toFixed(1) + 'q0 ' + (-r) + ' ' + r + ' ' + (-r) + 'h' + (w - 2 * r).toFixed(1) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - r).toFixed(1) + 'z';
  }
  function errBar(x, y1, y2){ return '<path class="err" d="M' + x.toFixed(1) + ' ' + y1.toFixed(1) + 'V' + y2.toFixed(1) + 'M' + (x - 6).toFixed(1) + ' ' + y1.toFixed(1) + 'h12M' + (x - 6).toFixed(1) + ' ' + y2.toFixed(1) + 'h12"/>'; }
  function niceMax(v){ if(v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))); var ms = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for(var i = 0; i < ms.length; i++) if(v <= ms[i] * p + 1e-9) return ms[i] * p; return 10 * p; }
  function niceStep(span, n){ var raw = span / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))); var ms = [1, 2, 2.5, 5, 10]; for(var i = 0; i < ms.length; i++) if(raw <= ms[i] * p + 1e-9) return ms[i] * p; return 10 * p; }
  function wrapTable(inner, label){ return '<div class="table-wrap" tabindex="0" role="region" aria-label="' + esc(label || 'Data table') + '">' + inner + '</div>'; }
  /* A part label may carry <sup>/<sub>/<i> (allele names such as C<sup>R</sup>); everything else is escaped. */
  function escLabel(t){ return esc(t).replace(/&lt;(\/?)(sup|sub|i)&gt;/g, '<$1$2>'); }
  function dataTable(cols, rows, caption){
    return wrapTable('<table class="bio-data">' + (caption ? '<caption>' + caption + '</caption>' : '') + '<thead><tr>' + cols.map(function(c){ return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function(r){ return '<tr>' + r.map(function(v, i){ return i === 0 ? '<th scope="row">' + v + '</th>' : '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>', caption ? String(caption).replace(/<[^>]+>/g, '') : 'Table: ' + cols.join(', ').replace(/<[^>]+>/g, ''));
  }
  function wrapTables(html){ return String(html).replace(/<table\b[\s\S]*?<\/table>/g, function(t){ var c = /<caption>([\s\S]*?)<\/caption>/.exec(t); return wrapTable(t, c ? c[1].replace(/<[^>]+>/g, '') : 'Data table'); }); }
  function box(title, html, open){
    return '<details class="bt-how"' + (open ? ' open' : '') + '><summary>' + esc(title) + '</summary><div class="bt-how-body">' + wrapTables(html) + '</div></details>';
  }

  /* ------------------------------------------------------ recording */
  /* The generator writes data.units (topic -> unit or skills chapter) into
     every served tool file, so a record carries its unit even before the
     curriculum lists the topic. */
  function unitOf(it){ return it.unit || unitMap[it.topic] || (core() && core().unitOf ? core().unitOf(it.topic) : ''); }
  function record(slug, items, extra){
    var miss = items.filter(function(it){ return !it.correct; })[0];
    keepGoing(usedCard(), { topic: (miss || items[0] || {}).topic || (tool.data && tool.data.topic), missed: !!miss });
    var c = core();
    if(!c || !c.toolResult) return;
    c.toolResult(slug, items.map(function(it){
      return { id: it.id, correct: !!it.correct, topic: it.topic, unit: unitOf(it), practice: it.practice, level: it.level || 'apply', diff: it.diff || 2, group: it.group };
    }), extra);
  }

  /* -------------------------------------------- stimulus questions */
  /* Items use the question bank format (docs/apbio-architecture.md) with
     ids "<tool>:<content>:<n>". They are graded and explained by
     ApBioQuestions and recorded here, so the tool's tally counts them. */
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
      event('apbio-tool-question', { tool: slug, correct: !!res.correct });
    } }, st);
  }

  /* --------------------------------------------------- the mini FRQ */
  /* frq: { id, title, intro, stimulus?, parts: [{ label, prompt, points,
     practice, rubric: [{ point, accept: [] }], sample }], topic }. The same
     part format as data/frq/<id>.json. The student writes, then opens the
     rubric, ticks the points earned and sees a sample answer. Each part is
     recorded as one item, right when every point in it was ticked. */
  function frq(host, f, slug){
    var key = 'apbio_frqdraft_' + slug + '_' + f.id;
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
        event('apbio-tool-frq', { tool: slug, score: count(), total: total });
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
      return '<fieldset class="bt-part bt-part-choice" data-key="' + p.key + '"><legend>' + escLabel(p.label) + '</legend>' + p.options.map(function(o, i){
        var id = pid + '-' + i;
        return '<div class="bt-radio"><input type="radio" name="' + pid + '" id="' + id + '" value="' + i + '"><label for="' + id + '">' + esc(o) + '</label></div>';
      }).join('') + '<div class="bt-part-fb"></div></fieldset>';
    }
    var hint = 'Round to ' + p.d + ' decimal place' + (p.d === 1 ? '' : 's') + '.';
    return '<div class="bt-part bt-part-num" data-key="' + p.key + '"><label for="' + pid + '">' + escLabel(p.label) + (p.unit ? ' <span class="bt-unit">(' + esc(p.unit) + ')</span>' : '') + '</label>' +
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
    var P = window.ApBioProblems, slug = o.slug, kind = o.kind;
    var contexts = data.contexts || [], problems = data.problems || [];
    var mode = contexts.length ? 'practice' : 'set', seed = seedFromUrl() || (contexts.length ? unseenSeed(recentOf(slug), practiceInput) : freshSeed()), at = 0;
    var gid = nid('sk');
    app.insertAdjacentHTML('beforeend',
      (data.intro ? '<div class="bt-intro">' + data.intro + '</div>' : '') +
      (data.howItWorks ? box(data.howItWorksTitle || 'The formulas and how this tool checks you', data.howItWorks) : '') +
      '<fieldset class="bt-modes"><legend>Problems</legend>' +
        (contexts.length ? '<div class="bt-radio"><input type="radio" name="' + gid + '-m" id="' + gid + '-mp" value="practice"' + (mode === 'practice' ? ' checked' : '') + '><label for="' + gid + '-mp">Practice: new numbers every time</label></div>' : '') +
        (problems.length ? '<div class="bt-radio"><input type="radio" name="' + gid + '-m" id="' + gid + '-ms" value="set"' + (mode === 'set' ? ' checked' : '') + '><label for="' + gid + '-ms">Worked set: ' + problems.length + ' fixed problem' + (problems.length === 1 ? '' : 's') + '</label></div>' : '') +
      '</fieldset><section class="bt-problem" aria-labelledby="' + gid + '-h"></section>');
    var area = app.querySelector('.bt-problem');
    // The stage (docs/tools-upgrade.md): o.stage, or the older o.chart hook
    // drawing sol.chart (confidence intervals).
    var stageFn = o.stage || (o.chart ? function(host, s){ host.innerHTML = s.sol.chart ? '<div class="bt-chart">' + o.chart(s.sol.chart, s.input) + '</div>' : ''; } : null);
    app.querySelectorAll('.bt-modes input').forEach(function(r){ r.addEventListener('change', function(){ mode = r.value; at = 0; draw(true); }); });
    // The standard frame's scenario picker (studioPractice puts it on the stage): new numbers, or a problem of the
    // worked set. The radios above stay (in Details) and follow it.
    area.lsPick = {
      groups: [contexts.length ? { label: 'Practice', items: [{ value: 'practice', label: o.pickLabel || 'New numbers', sub: o.pickSub != null ? o.pickSub : 'Practice' }] } : null,
        problems.length ? { label: 'Worked set', items: problems.map(function(pr, i){ return { value: 'set:' + i, label: 'Worked problem ' + (i + 1), sub: (i + 1) + ' of ' + problems.length }; }) } : null].filter(Boolean),
      value: function(){ return mode === 'set' ? 'set:' + at : 'practice'; },
      onChange: function(v){
        var m = /^set:(\d+)$/.exec(v);
        mode = m ? 'set' : 'practice'; if(m) at = +m[1]; else seed = unseenSeed(recentOf(slug), practiceInput);
        app.querySelectorAll('.bt-modes input').forEach(function(r){ r.checked = r.value === mode; });
        var LS = window.LevlStudio && window.LevlStudio.get();
        if(LS) LS.root.querySelectorAll('.bt-modes input').forEach(function(r){ r.checked = r.value === mode; });
        draw(true);
      }
    };

    // Practice mode: no repeats until the pool runs out (no-repeat above).
    function practiceInput(sd){ var r = M.rng(sd), ctx = r.pick(contexts); return P.generate[kind](r, ctx); }
    function current(){
      if(mode === 'set'){ var pr = problems[at]; return { input: pr.input, topic: pr.topic, unit: pr.unit, cid: pr.id, title: 'Problem ' + (at + 1) + ' of ' + problems.length, text: pr.text || pr.input.text }; }
      var r = M.rng(seed), ctx = r.pick(contexts), input = P.generate[kind](r, ctx);
      return { input: input, topic: ctx.topic, unit: ctx.unit, cid: ctx.id, title: 'Practice problem', code: seed, text: input.text };
    }
    // retry: the same problem drawn again after it is finished ("Try this
    // one again"). Its answers are not tallied a second time, so question
    // stats keep measuring first attempts.
    //
    // Each part is checked on its own, one at a time, like the chem and
    // physics step drills (chem-tools.js drill): a wrong answer gets the
    // feedback for the slip it matches (part.slips, from the solver) or the
    // part's method hint (part.hint), and the student can try again or Show
    // the answer. The first try is what is recorded. The next part appears
    // once this one is right or shown; after the last, the worked solution.
    function draw(focus, retry){
      // (No local `at` here: one shadowed the worked set's index, so Next problem showed problem 1 again.)
      var cur = current(), sol = P.solve[kind](cur.input), finished = false, first = {};
      if(cur.code) recentOf(slug).add(cur.input);
      if(area.lsSync) area.lsSync();
      area.innerHTML = '<div class="bt-prob-head"><h2 id="' + gid + '-h">' + esc(cur.title) + '</h2>' + (cur.code ? '<p class="bt-code">Problem code <b>' + cur.code + '</b> <a href="?seed=' + cur.code + '">Link to this problem</a></p>' : '') + '</div>' +
        '<div class="bt-context">' + (cur.text || '') + '</div>' + (sol.table ? wrapTables(sol.table) : '') +
        '<form class="bt-parts bt-parts-step" novalidate></form>' +
        '<div class="bt-result" role="status" aria-live="polite"></div><div class="bt-solution" hidden></div>' +
        '<div class="bt-next"></div>';
      var form = area.querySelector('form'), stage = null, state = null;
      area.setAttribute('data-parts', String(sol.parts.length));
      function partEl(p){ return form.querySelector('[data-key="' + p.key + '"]'); }
      // New parts go before the studio stepper's Back / Next row, if it is there.
      function put(html){ var nav = form.querySelector(':scope > .ls-step-nav'); if(nav) nav.insertAdjacentHTML('beforebegin', html); else form.insertAdjacentHTML('beforeend', html); }
      function answers(){
        var a = {};
        sol.parts.forEach(function(p){
          var el = partEl(p);
          if(!el){ a[p.key] = null; return; }
          if(p.type === 'choice'){ var c = el.querySelector('input:checked'); a[p.key] = c ? +c.value : null; }
          else { var x = Q.parseNumber(el.querySelector('input').value); a[p.key] = isNaN(x) ? null : x; }
        });
        return a;
      }
      if(stageFn){
        state = { slug: slug, kind: kind, mode: mode, code: cur.code || null, index: mode === 'set' ? at : null, cid: cur.cid, topic: cur.topic, input: cur.input, sol: sol, answers: {}, graded: {}, phase: 'new' };
        stage = stageSlot(stageFn, state);
        area.insertBefore(stage.host, area.querySelector('.bt-context'));
        ['input', 'change'].forEach(function(t){ form.addEventListener(t, function(){ if(state.phase === 'checked') return; state.answers = answers(); state.phase = 'input'; stage.redraw(state); }); });
        stage.redraw(state);
      }
      if(o.decorate) o.decorate(area, cur.input, sol);
      form.addEventListener('submit', function(e){ e.preventDefault(); var b = form.querySelector('.bt-part .bt-pcheck'); if(b && !finished) b.click(); });
      function addPart(i){
        if(i >= sol.parts.length) return finish();
        var p = sol.parts[i], pid = gid + '-p' + i, tries = 0, locked = false;
        put(partHtml(p, pid));
        var el = partEl(p), fb = el.querySelector('.bt-part-fb');
        fb.setAttribute('role', 'status'); fb.setAttribute('aria-live', 'polite');
        fb.insertAdjacentHTML('beforebegin', '<div class="bt-actions bt-part-act"><button type="button" class="btn-press sm bt-pcheck">Check</button></div>');
        var btn = el.querySelector('.bt-pcheck');
        // The standard frame: the part's method hint is the hint ladder's first rung (instant, on request) and Show
        // the answer its last, open after one real try (docs/tools-frame-2026-11.md).
        var LS = window.LevlStudio && window.LevlStudio.get(), lad = null;
        if(LS && LS.hints && LS.root.classList.contains('ls-std') && app.getAttribute('data-studio')){
          lad = LS.hints({ hints: p.hint ? [escLabel(p.hint)] : [], answer: { label: 'Show the answer', onShow: function(){ reveal(); return ''; } } });
          el.insertBefore(lad.card, el.querySelector('.bt-part-act'));
          el.appendChild(lad.row);
        }
        function lock(){
          locked = true;
          if(lad){ lad.row.remove(); lad.card.classList.add('bt-lad-done'); }
          el.querySelectorAll('input').forEach(function(x){ if(x.type === 'text') x.readOnly = true; else x.disabled = true; });
          var act = el.querySelector('.bt-part-act'); if(act) act.remove();
        }
        function advance(right){
          if(!(p.key in first)) first[p.key] = right;
          if(state){ state.graded[p.key] = { correct: right, answered: true }; }
          lock();
          addPart(i + 1);
          var nx = sol.parts[i + 1] ? partEl(sol.parts[i + 1]) : null;
          if(nx && !finished){ var f = nx.querySelector('input:not([readonly]):not([disabled])'); if(f) try{ f.focus({ preventScroll: true }); }catch(e){ f.focus(); } }
        }
        function reveal(){
          if(p.type === 'choice'){ var c = el.querySelector('input[value="' + p.correct + '"]'); if(c) c.checked = true; }
          else el.querySelector('input').value = F(p.answer, p.d);
          el.classList.remove('is-wrong'); el.classList.add('is-shown');
          fb.innerHTML = '<span class="bio-mark no">Shown</span> <span class="bt-key">Answer: ' + esc(p.type === 'choice' ? p.options[p.correct] : F(p.answer, p.d) + (p.unit ? ' ' + p.unit : '')) + '</span>' + (p.hint ? '<p class="bt-hint-m">' + escLabel(p.hint) + '</p>' : '');
          if(state){ state.answers = answers(); stage.redraw(state); }
          if(!(p.key in first)) first[p.key] = false;
          advance(false);
        }
        btn.addEventListener('click', function(){
          if(locked) return;
          var g = gradePart(p, el);
          if(!g.answered){ fb.innerHTML = '<span class="bt-small">' + (p.type === 'choice' ? 'Choose an answer first.' : 'Type a number first.') + '</span>'; return; }
          tries++;
          if(g.correct){
            el.classList.remove('is-wrong'); el.classList.add('is-right');
            fb.innerHTML = '<span class="bio-mark ok">Correct</span>';
            advance(tries === 1);
            return;
          }
          if(tries === 1) first[p.key] = false;
          el.classList.add('is-wrong');
          var why = '', mark = 'Not yet';
          // a wrong option with its own meaning (graph builder, review 2026-12-22): the slip for the option picked
          if(p.type === 'choice' && p.slips){
            var picked = el.querySelector('input:checked'), ci = picked ? +picked.value : -1;
            p.slips.some(function(sl){ if(sl.value === ci){ why = sl.why; if(sl.mark) mark = sl.mark; return true; } return false; });
          }
          if(p.type === 'num' && p.slips){
            var x = Q.parseNumber(el.querySelector('input').value);
            p.slips.some(function(sl){ var t = Math.max(p.tol, Math.abs(sl.value) * 0.01); if(Math.abs(x - sl.value) <= t + 1e-9){ why = sl.why; return true; } return false; });
          }
          // A right number rounded the wrong way: say so (it is not a method slip).
          if(!why && p.type === 'num'){ var xx = Q.parseNumber(el.querySelector('input').value); if(Math.abs(xx - p.answer) <= Math.max(p.tol * 10, Math.abs(p.answer) * 0.03)) why = 'Close. Recheck the arithmetic and round only at the end, to ' + (p.d === 0 ? 'a whole number' : p.d + ' decimal place' + (p.d === 1 ? '' : 's')) + '.'; }
          fb.innerHTML = '<span class="bio-mark no">' + esc(mark) + '</span>' + (why ? ' ' + escLabel(why) : '') +
            (p.hint && !(lad && lad.shown()) ? '<p class="bt-hint-m"><b>Method:</b> ' + escLabel(p.hint) + '</p>' : '') +
            (lad ? '' : '<div class="bt-actions"><button type="button" class="bt-btn bt-show">Show the answer</button></div>');
          if(lad) lad.attempt(); else fb.querySelector('.bt-show').addEventListener('click', reveal);
          event('apbio-skill-step', { tool: slug, part: p.key, slip: why ? 1 : 0 });
        });
        el.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target.type === 'text'){ e.preventDefault(); btn.click(); } });
      }
      function finish(){
        finished = true;
        form.classList.add('bt-finished');
        var right = 0;
        sol.parts.forEach(function(p){ if(first[p.key]) right++; });
        var solEl = area.querySelector('.bt-solution');
        solEl.hidden = false;
        solEl.innerHTML = '<h3>Worked solution</h3><ol class="bt-steps">' + sol.steps.map(function(s){ return '<li>' + wrapTables(s) + '</li>'; }).join('') + '</ol>';
        area.querySelector('.bt-result').textContent = right + ' of ' + sol.parts.length + ' parts right the first time. The worked solution follows.';
        put('<div class="bt-actions bt-form-report">' + report(slug + ':' + cur.cid) + '</div>');
        if(stage){ state.answers = answers(); state.phase = 'checked'; stage.redraw(state); }
        if(!retry) record(slug, sol.parts.map(function(p){
          return { id: slug + ':' + cur.cid + ':' + p.key, correct: !!first[p.key], topic: (data.partTopics && data.partTopics[p.key]) || cur.topic, practice: p.practice, level: 'apply', diff: 2, group: p.key };
        }));
        event('apbio-skill-check', { tool: slug, correct: right, total: sol.parts.length, retry: retry ? 1 : 0 });
        var nx = area.querySelector('.bt-next');
        var redo = right < sol.parts.length ? '<button type="button" class="btn-press sm bt-redo">Try this one again</button> ' : '';
        nx.innerHTML = redo + (mode === 'practice' ? '<button type="button" class="btn-press sm bt-again">New problem</button>'
          : (at < problems.length - 1 ? '<button type="button" class="btn-press sm bt-again">Next problem</button>' : '<p>That is the whole set. ' + (area.lsSync ? 'Pick New numbers in the problem list for fresh ones.' : 'Switch to Practice for new numbers.') + '</p>'));
        var again = nx.querySelector('.bt-again');
        if(again) again.addEventListener('click', function(){ if(mode === 'practice') seed = unseenSeed(recentOf(slug), practiceInput); else at++; draw(true); });
        var redoBtn = nx.querySelector('.bt-redo');
        if(redoBtn) redoBtn.addEventListener('click', function(){ draw(true, true); });
        // Answers lock once checked. Students kept tapping the locked boxes
        // (rage clicks, 2026-10-25), so say why and point to the way on.
        form.addEventListener('pointerdown', function(ev){
          if(!ev.target.closest || !ev.target.closest('.bt-part')) return;
          area.querySelector('.bt-result').textContent = right + ' of ' + sol.parts.length + ' parts right the first time. Answers lock once checked: ' +
            (redo ? 'press Try this one again to redo it, or ' : '') + (again ? 'press ' + again.textContent + ' for a fresh one.' : 'switch to Practice for new numbers.');
        });
        area.dispatchEvent(new CustomEvent('bt-skill-done', { bubbles: true }));
        if(!window.LevlStudio || !window.LevlStudio.on()){ solEl.querySelector('h3').setAttribute('tabindex', '-1'); solEl.querySelector('h3').focus(); }
      }
      addPart(0);
      if(focus){ var h = area.querySelector('h2'); h.setAttribute('tabindex', '-1'); h.focus(); }
    }
    draw(false);
  }

  /* ------------------------------------------- the standard frame (F3) */
  /* docs/tools-frame-2026-11.md: in Explore the side panel's head asks the question the tool answers and says what
     to do first (the first-run hint still rings the control itself). Keyed by tool, then by mode for a tool with two
     explore views. New copy: listed in docs/tools-frame-notes/apbio.md for the accuracy check. */
  var STD = {
    'chi-square': { ask: 'When is a gap between observed and expected too big to be chance?', todo: 'Drag a bar away from its dashed box and watch χ² grow.' },
    'confidence-intervals': { ask: 'When do two groups really differ?', todo: 'Drag a bar and watch the error bars overlap or pull apart.' },
    'descriptive-stats': { ask: 'How does one data point move the mean, median and spread?', todo: 'Drag a dot sideways and watch the numbers change.' },
    'hardy-weinberg': { ask: 'In Hardy-Weinberg equilibrium, how do allele frequencies set genotype frequencies?', todo: 'Drag the corner to change p and q.' },
    'rates': { ask: 'How fast is it changing between two points?', todo: 'Tap a point on the graph, then a second one.' },
    'simpson-diversity': { ask: 'What makes a community more diverse?', todo: 'Plant trees in the quadrat and watch the index.' },
    'water-potential': { ask: 'Which way will water move?', todo: 'Slide the beaker concentration and compare ψ inside and out.' },
    'osmosis': { ask: 'Which way does water move, and why?', todo: 'Slide the beaker concentration, then press Play.' },
    'enzyme-activity': { ask: 'What limits how fast an enzyme works?', todo: 'Slide the substrate concentration, then try an inhibitor.' },
    'cell-cycle-checkpoints': { ask: 'What stops a damaged cell from dividing?', todo: 'Tap a checkpoint on the ring, then add DNA damage.' },
    'energy-flow': { ask: 'Why is so little energy left at the top of a food chain?', todo: 'Tap a level to see where its energy goes.' },
    'hardy-weinberg-drift': { ask: 'How can chance alone change allele frequencies from one generation to the next?', todo: 'Press Draw generations, then change the population size.' },
    'meiosis-nondisjunction': { ask: 'Where do extra or missing chromosomes come from?', todo: 'Step through meiosis, then make one pair fail to separate.' },
    'operons': { ask: 'When are the lac and trp genes switched on?', todo: 'Tap a sugar (or tryptophan) to change the medium and watch the operon.' },
    'population-growth': { ask: 'What slows a growing population?', todo: 'Press Play the years, then switch to logistic growth.' },
    'signal-transduction-amplification': { ask: 'How does one hormone molecule cause a big response, and how does it stop?', todo: 'Press Play and follow the signal down the cascade.' },
    'tree-reading': {
      read: { ask: 'Which species are most closely related?', todo: 'Tap two or more names on the tree, then ask a question about them.' },
      build: { ask: 'Which groups share a derived character?', todo: 'Check two or more pieces that share a derived character, then join them.' }
    }
  };
  function isStd(s){ return !!(s && s.root && s.root.classList.contains('ls-std')); }
  /* A task title from a live caption: long text reads as text, not a headline. */
  function longT(h){ return String(h || '').replace(/<[^>]+>/g, '').length > 60 ? '<span class="bt-tt-long">' + h + '</span>' : h; }
  function stdExplore(s, slug, mode){
    var c = STD[slug];
    if(!isStd(s) || !c) return false;
    if(mode && c[mode]) c = c[mode];
    if(!c.ask) return false;
    s.task({ kicker: 'Explore', title: esc(c.ask), todo: esc(c.todo) }, mode || null);
    return true;
  }

  /* ------------------------------------------------ Tool Studio frame */
  /* docs/tools-calm.md. studioFrame mounts the calm frame in place of the
     hero (title, back to the tools hub, the Beta note and Report a problem in
     the menu). studioArrange then moves what the tool built (never copies it):
       Explore card (S.card): its figure (.sk-fig, .bt-stage, .bt-hero) to the
         stage; .bt-controls and .bt-buttons to the dock; its heading, lead,
         live explanation (.sk-say) and "Try this" goals to Why; readouts and
         the rest to Details.
       Practice (skillTool): each new problem's stage slot, text and tables to
         the stage; the parts one at a time in the dock (LevlStudio.stepper);
         after Check, the worked solution to Why and the score as a pill; the
         problem code and the Practice / Worked set choice to Details.
       Intro, "How this works" and the draft note to About; anything else
       (the critical value table) to Details.
     A tool sets the explore caption and pills itself (ctx.studio, or
     LevlStudio.get()); o (T.mount's opts.studio) may name a hint:
     { hint: { target: selector, text } }. */
  function studioFrame(app, slug, data){
    var main = app.parentNode, h1 = main.querySelector('.bio-hero h1'), lede = main.querySelector('.bio-hero .lede');
    main.classList.add('ls-host');
    var s = window.LevlStudio.mount({
      title: h1 ? h1.textContent : slug, course: 'AP® Biology', back: base() + 'tools.html', home: base(), slug: 'apbio-' + slug,
      host: app,
      // The standard frame (docs/tools-frame-2026-11.md, F3): name and one line in the bar, the modes there too,
      // Share, "?" for the data, settings and reference (also in the menu, as the settings).
      std: true, lede: lede ? lede.textContent.trim() : '',
      // the second tab, named for what is in it
      detailsTitle: ({ 'chi-square': 'Numbers & critical values', 'confidence-intervals': 'Problem, formulas & settings',
        'descriptive-stats': 'Problem & formulas', 'hardy-weinberg': 'Numbers & equations', 'rates': 'Numbers & formulas',
        'simpson-diversity': 'Numbers & formula', 'water-potential': 'Numbers & formulas', 'graph-builder': 'What full credit needs',
        'tree-reading': 'Trees & characters', 'design-drills': 'How it works', 'osmosis': 'Numbers & how it works' })[slug] || 'Data & settings',
      menu: {
        copyLink: function(){
          var code = s.mode() === 'practice' || s.mode() === 'quiz' ? s.root.querySelector('.ls-prac-code:not([hidden]) .bt-code b') : null;
          return code ? location.origin + location.pathname + '?seed=' + code.textContent : location.origin + location.pathname;
        },
        report: { course: 'apbio', id: 'tool:' + slug },
        items: [{ label: 'Data and settings', icon: 'sliders', onClick: function(){ s.open('details'); } }],
        note: { label: 'Note.', html: 'Made by Olivier Testa. It follows the published course framework and open textbooks: <a href="' + base() + '../sources.html">Sources</a>' }
      }
    });
    if(lede){ var p = document.createElement('p'); p.textContent = lede.textContent; s.add('about', p); }
    return s;
  }
  function studioArrange(app, s, slug, o){
    var kid = function(sel){ return Array.prototype.filter.call(app.children, function(k){ return k.matches(sel); })[0] || null; };
    var explore = kid('.bt-card'), area = kid('.bt-problem'), modes = kid('.bt-modes');
    ['.bt-draft', '.bt-intro'].forEach(function(sel){ var x = kid(sel); if(x) s.add('about', x); });
    var how = kid('details.bt-how');
    if(how){ how.open = true; s.add('about', how); }
    if(explore && area){
      var start = seedFromUrl() || /#practice\b/.test(location.hash) ? 'practice' : 'explore';
      try{ if(start === 'explore' && localStorage.getItem('apbio_toolmode_' + slug) === 'practice') start = 'practice'; }catch(e){}
      s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'practice', label: 'Practice' }], value: start,
        onChange: function(v){ try{ localStorage.setItem('apbio_toolmode_' + slug, v); }catch(e){} event('apbio-tool-mode', { tool: slug, mode: v }); } });
    }
    studioKeep(s);
    if(explore){
      var only = area ? { mode: 'explore' } : null, parts = [];
      var take = function(x){ if(parts.indexOf(x) < 0) parts.push(x); return x; };
      var ex = function(sel){ return explore.querySelector(':scope > ' + sel); };
      var fig = ex('.sk-fig') || ex('.bt-stage') || ex('.bt-hero');
      if(fig) s.add('stage', take(fig), only);
      (o.stageAlso || []).forEach(function(sel){ var x = ex(sel); if(x) s.add('stage', take(x), only); });
      (o.dock || []).forEach(function(sel){ var x = ex(sel); if(x) s.add('dock', take(x), only); });
      Array.prototype.slice.call(explore.querySelectorAll(':scope > .bt-controls, :scope > .bt-buttons')).forEach(function(c){
        if(c.classList.contains('bt-buttons')) c.classList.add('ls-scroll');
        s.add('dock', take(c), only);
      });
      var why = document.createElement('div'); why.className = 'ls-sec';
      ['.sk-head', '.sk-say', '.sk-goals'].concat(o.why || []).forEach(function(sel){ var x = ex(sel); if(x) why.appendChild(take(x)); });
      s.add('why', why, only);
      var det = document.createElement('div'); det.className = 'ls-sec';
      Array.prototype.slice.call(explore.children).forEach(function(k){ det.appendChild(take(k)); });
      if(det.children.length) s.add('details', det, only);
      explore.remove();
      // The card's own lookups (sec.querySelector) still find its parts.
      studioVirtual(explore, parts);
      if(o.caption || o.pills) studioMirror(s, explore, parts, { live: o.live || '.sk-say', caption: o.caption, pills: o.pills, pillsR: o.pillsR }, only && only.mode, null);
      stdExplore(s, slug, only && only.mode);
    }
    if(area) studioPractice(s, area, modes, explore ? { mode: 'practice' } : null);
    Array.prototype.slice.call(app.children).forEach(function(k){ if(!k.classList.contains('bt-loading')) s.add('details', k); });
    app.hidden = true;
    var h = o.hint || (explore ? { target: '.sk-grip', text: 'Drag a bar up or down' } : null);
    if(h && s.mode() !== 'practice') s.hint(h);
  }
  function studioPractice(s, area, modes, only, x){
    var stage = document.createElement('div'), why = document.createElement('div'), det = document.createElement('div');
    stage.className = 'ls-prac-stage'; why.className = 'ls-sec ls-prac-why'; det.className = 'ls-sec ls-prac-code';
    s.add('stage', stage, only); s.add('why', why, only); s.add('details', det, only);
    if(modes){ modes.classList.add('ls-prac-set'); s.add('details', modes, only); }
    area.classList.add('ls-prac');
    s.add('dock', area, only);
    var m = only && only.mode, std = s.root.classList.contains('ls-std'), pick = null, lastTask = null, lastDone = null, lastPills = [];
    // The standard frame: new numbers or a worked problem, from one dropdown on the stage (skillTool's area.lsPick).
    if(x && x.noPick){ if(modes) modes.hidden = true; }
    else if(std && area.lsPick && s.picker){
      var lp = area.lsPick;
      pick = s.picker({ label: 'Problem', groups: lp.groups, value: lp.value(), onChange: lp.onChange }, m);
      area.lsSync = function(){ pick.value(lp.value()); };
      if(modes) modes.hidden = true;
    }
    function fresh(){
      var slot = area.querySelector(':scope > .bt-stage-slot');
      if(!slot) return;
      lastDone = null; lastPills = [];
      stage.innerHTML = '';
      why.innerHTML = std ? '' : '<h3 class="ls-title-l">Worked solution</h3><p class="ls-sub">It appears here after you check your answers.</p>';
      if(std) s.done(false, m);
      stage.appendChild(slot);
      // The problem text becomes the caption; its data table goes on the
      // stage under the figure (the numbers to work from stay in sight);
      // the text itself and the problem code go to Details.
      var ctxEl = area.querySelector(':scope > .bt-context');
      var text = ctxEl ? ctxEl.textContent.replace(/\s+/g, ' ').trim() : '';
      det.innerHTML = '<h3 class="ls-title-l">This problem</h3>';
      Array.prototype.slice.call(area.querySelectorAll(':scope > .table-wrap')).forEach(function(x){ x.classList.add('ls-prac-data'); stage.appendChild(x); });
      Array.prototype.slice.call(area.querySelectorAll(':scope > .bt-context')).forEach(function(x){ det.appendChild(x); });
      var code = area.querySelector('.bt-code');
      if(code) det.appendChild(code);
      var h2 = area.querySelector('.bt-prob-head h2');
      if(h2) h2.classList.add('sr-only');
      var form = area.querySelector('form.bt-parts');
      // One part at a time: the tool appends the next part once this one is
      // right or shown (skillTool), and the stepper follows it.
      if(form) window.LevlStudio.stepper(form, { items: ':scope > .bt-part', submit: ':scope > .bt-form-report', label: 'Part',
        total: function(){ return form.classList.contains('bt-parts-step') ? +(area.getAttribute('data-parts') || 0) : 0; },
        done: function(){ return form.classList.contains('bt-finished'); } });
      if(std){
        var n = +(area.getAttribute('data-parts') || 0);
        var pv = pick ? pick.value() : x && x.noPick && area.lsPick ? area.lsPick.value() : null;
        lastTask = { kicker: pv ? (pv === 'practice' ? 'Practice problem' : 'Worked problem') : 'Problem', title: longT(esc(text)),
          todo: n > 1 ? 'Answer one part at a time.' : 'Answer, then Check.' };
        s.task(lastTask, m);
        s.caption('', m);
      } else s.caption(esc(text), m);
      s.pills([], 'left', m);
    }
    function checked(){
      var sol = area.querySelector(':scope > .bt-solution'), res = area.querySelector('.bt-result'), t = res ? res.textContent : '';
      if(!sol || sol.hidden){ if(t) s.caption(esc(t), m); return; }
      why.innerHTML = '';
      why.appendChild(sol);
      var mm = /(\d+) of (\d+)/.exec(t);
      lastPills = mm ? [{ html: mm[1] + ' of ' + mm[2] + ' right', tone: mm[1] === mm[2] ? 'good' : 'warn' }] : [];
      if(mm) s.pills(lastPills, 'left', m);
      var nx = area.querySelector('.bt-next .btn-press');
      if(nx) nx.classList.add('ls-btn', 'ls-pri');
      if(std){
        // The finished card: the score, Next (a new or the next problem), then the worked solution (Keep going under
        // it), this problem again, your answers, the lesson.
        s.caption((mm ? '<b>' + mm[1] + ' of ' + mm[2] + ' parts right the first time.</b> ' : '') + 'The worked solution is under Explanation.', m);
        var keep = area.querySelector('.bt-keep'), les = keep && keep.querySelector('a[href*="lessons/"]');
        if(keep) why.appendChild(keep);
        var again = area.querySelector('.bt-next .bt-again'), redo = area.querySelector('.bt-next .bt-redo'), endP = area.querySelector('.bt-next p');
        var links = [{ label: 'Full explanation', open: 'why' }];
        if(redo) links.push({ label: 'Try this one again', onClick: function(){ redo.click(); } });
        links.push({ label: 'Review your answers', onClick: function(){ s.done(false, m); } });
        if(les) links.push({ label: 'Read the lesson: ' + les.textContent.replace(/^\s*Lesson\s*/, '').trim(), href: les.getAttribute('href') });
        var all = mm && mm[1] === mm[2];
        lastDone = { kicker: all ? 'Solved' : 'Finished', title: mm ? esc(mm[1] + ' of ' + mm[2] + ' parts right the first time.') : 'Finished.',
          text: all ? 'Every part right on the first try.' : endP ? esc(endP.textContent) : 'The worked solution shows each part.',
          next: again ? { label: again.textContent, onClick: function(){ again.click(); } } : null, links: links };
        s.done(lastDone, m);
        return;
      }
      s.caption((mm ? '<b>' + mm[1] + ' of ' + mm[2] + ' parts right the first time.</b> ' : '') + 'The worked solution is under Explanation.', m);
    }
    if(window.MutationObserver) new MutationObserver(fresh).observe(area, { childList: true });
    area.addEventListener('bt-skill-done', function(){ setTimeout(checked, 0); });
    fresh();
    // kit2: practice shares Test yourself with other parts; the adapter hides these and sets the task head again.
    // On return the head, the score pill and the finished card (if the problem was finished) come back.
    return { nodes: [stage, why, det, area],
      resync: function(){ if(std && lastTask){ s.task(lastTask, m); s.caption('', m); } s.pills(lastPills, 'left', m); if(std && lastDone) s.done(lastDone, m); },
      leave: function(){ if(std) s.done(false, m); s.pills([], 'left', m); } };
  }

  /* ------------------------------------------ Tool Studio: simulators */
  /* studioSim(app, s, slug, o): T.mount(slug, fn, { studio: { sim: true, ... } }).
     A simulator card's parts move into the studio; the card stays (hidden)
     and its querySelector / querySelectorAll also search the moved parts
     (studioVirtual), so the tool's card.querySelector(...) keeps working.
       Modes: the tool's own .os-modes buttons ([data-m] / [data-q]) become
         the studio's switch (o.modeLabels shortens labels); picking one
         clicks the tool's button, and a switch the tool makes itself is
         followed. "Questions" (the stimulus questions and the mini FRQ) is
         added when the page has them.
       Each card (o.cards[i] for a page with several, else o): stage (the
         figure: o.stage selectors, default the .bt-hero), dock (o.dock
         selectors, default .os-chal, .os-play, then the first n controls
         of .bt-controls[data-primary=n], o.primary overrides n), Why (the
         heading, .bt-first, the live explanation o.live (default .os-why),
         o.why), Details (readouts, equations, graphs, trials, data tables,
         then "More settings": the other controls).
       Caption and pills: o.caption(g) / o.pills(g) -> html / pill list, run
         after every change; g.ro(i) is readout row i's value, g.live the
         live explanation's text, g.$ the virtual card's querySelector. The
         default caption is the live explanation's first sentence.
       Questions: the stimulus (and the FRQ's heading and intro) on the
         stage, one question or FRQ part at a time in the dock. */
  function firstSentence(t){
    t = String(t || '').replace(/\s+/g, ' ').trim();
    var m = /^(.+?[.!?])(\s|$)/.exec(t);
    return m ? m[1] : t;
  }
  function studioVirtual(el, parts){
    var P = Element.prototype.querySelector, PA = Element.prototype.querySelectorAll;
    function list(){ return (typeof parts === 'function' ? parts() : parts).filter(function(p){ return p.isConnected && !el.contains(p); }); }
    el.querySelector = function(sel){
      var r = P.call(el, sel);
      if(r) return r;
      list().some(function(p){ r = p.matches(sel) ? p : P.call(p, sel); return !!r; });
      return r;
    };
    el.querySelectorAll = function(sel){
      var out = Array.prototype.slice.call(PA.call(el, sel));
      list().forEach(function(p){ if(p.matches(sel)) out.push(p); Array.prototype.push.apply(out, Array.prototype.slice.call(PA.call(p, sel))); });
      return out.filter(function(x, i){ return out.indexOf(x) === i; });
    };
    return el;
  }
  function studioKeep(s){
    var hosts = {};
    s.keepHost = function(){
      var m = s.mode() || '*';
      if(!hosts[m]){
        hosts[m] = document.createElement('div');
        hosts[m].className = 'ls-sec ls-keephost';
        s.add('why', hosts[m], s.mode() ? { mode: m } : null);
      }
      return hosts[m];
    };
  }
  function studioSim(app, s, slug, o){
    var kids = Array.prototype.slice.call(app.children);
    var qcard = kids.filter(function(k){ return k.classList.contains('bt-card') && k.querySelector('.bt-qs'); })[0] || null;
    var frq = kids.filter(function(k){ return k.classList.contains('bt-frq'); })[0] || null;
    var cards = kids.filter(function(k){ return k.classList.contains('bt-card') && k !== qcard; });
    ['.bt-draft', '.bt-intro'].forEach(function(sel){ kids.forEach(function(k){ if(k.matches(sel)) s.add('about', k); }); });
    kids.forEach(function(k){ if(k.matches('details.bt-how')){ k.open = true; s.add('about', k); } });
    studioKeep(s);
    var cfgs = o.cards || [o];
    // The modes: one per card (o.cards[i].mode / label), else the tool's own.
    var simModes = [], P = Element.prototype.querySelector, PA = Element.prototype.querySelectorAll;
    var om = cards[0] ? P.call(cards[0], '.os-modes') : null;
    if(o.cards) cfgs.forEach(function(c, i){ simModes.push({ value: c.mode || 'card' + i, label: c.label, card: i }); });
    else if(om) Array.prototype.forEach.call(PA.call(om, '[data-m], [data-q]'), function(b){
      var v = b.getAttribute('data-m') || b.getAttribute('data-q');
      simModes.push({ value: v, label: (o.modeLabels || {})[v] || b.textContent.trim(), btn: b });
    });
    if(!simModes.length) simModes.push({ value: 'explore', label: 'Explore' });
    var hasQ = !!(qcard || frq), many = simModes.length > 1 || hasQ;
    var all = simModes.map(function(m){ return m.value; }).join(' ');
    var items = simModes.map(function(m){ return { value: m.value, label: m.label }; });
    if(hasQ) items.push({ value: 'questions', label: o.questionsLabel || 'Questions' });
    // The standard frame: Explore (each explore view) asks its question and says what to do first.
    if(o.cards) simModes.forEach(function(m){ stdExplore(s, slug, m.value); });
    else stdExplore(s, slug, many ? simModes[0].value : null);
    var start = simModes[0].value;
    simModes.forEach(function(m){ if(m.btn && m.btn.getAttribute('aria-pressed') === 'true') start = m.value; });
    if(hasQ && /^#(questions|frq)\b/.test(location.hash)) start = 'questions';
    if(many) s.modes({ items: items, value: start, onChange: function(v){
      var m = simModes.filter(function(x){ return x.value === v; })[0];
      if(m && m.btn && m.btn.getAttribute('aria-pressed') !== 'true') m.btn.click();
      if(o.onMode) o.onMode(v);
      event('apbio-tool-mode', { tool: slug, mode: v });
    } });
    // A switch the tool makes itself (a deep link, "Next challenge") is followed.
    if(window.MutationObserver) simModes.forEach(function(m){
      if(!m.btn) return;
      new MutationObserver(function(){
        if(m.btn.getAttribute('aria-pressed') === 'true' && s.mode() !== m.value && s.mode() !== 'questions') s.mode(m.value);
      }).observe(m.btn, { attributes: true, attributeFilter: ['aria-pressed'] });
    });
    cards.forEach(function(card, i){
      var cfg = cfgs[i] || {};
      var only = many ? { mode: o.cards ? simModes[i].value : all } : null;
      studioCard(s, card, cfg, only, i === 0 ? om : null);
    });
    if(hasQ) studioQuestions(s, qcard, frq, many ? { mode: 'questions' } : null, o);
    // Whatever is left (a second card's extras) goes to Details.
    Array.prototype.slice.call(app.children).forEach(function(k){ if(cards.indexOf(k) < 0 && !k.classList.contains('bt-loading')) s.add('details', k); });
    app.hidden = true;
    s.mode(start);
    var h = o.hint || (cfgs[0] && cfgs[0].hint);
    if(h && s.mode() !== 'questions') s.hint(h);
  }
  function studioCard(s, card, cfg, only, om){
    var parts = [], P = Element.prototype.querySelector, PA = Element.prototype.querySelectorAll;
    var find = function(sel){ return sel ? P.call(card, sel) : null; };
    var m = only && only.mode;
    // Pick everything first, then move (moving changes what :scope finds).
    var stageEls = [], dockEls = [], whyEls = [];
    var fig = null;
    (cfg.stage || ['.bt-hero', '.bt-stage-slot', '.bt-fig', '.bt-stage']).some(function(sel){ fig = find(sel); return !!fig; });
    if(fig) stageEls.push(fig);
    (cfg.stageAlso || []).forEach(function(sel){ var x = find(sel); if(x && stageEls.indexOf(x) < 0) stageEls.push(x); });
    var ctl = find('.bt-controls[data-primary]') || (cfg.primary != null ? find('.bt-controls') : null);
    var n = cfg.primary != null ? cfg.primary : ctl ? +ctl.getAttribute('data-primary') || 0 : 0;
    var prim = null;
    if(ctl && (n > 0 || cfg.primarySel)){ prim = document.createElement('div'); prim.className = 'bt-controls ls-primary'; }
    (cfg.dock || ['.os-chal', '.os-play', '@primary']).forEach(function(sel){
      if(sel === '@primary'){ if(prim) dockEls.push(prim); return; }
      var x = find(sel); if(x && dockEls.indexOf(x) < 0 && stageEls.indexOf(x) < 0) dockEls.push(x);
    });
    var h2 = find(':scope > h2'), live = find(cfg.live || '.os-why'), first = find('.bt-first');
    [h2, find('.bt-first')].concat((cfg.why || []).map(find)).concat([live]).forEach(function(x){ if(x && whyEls.indexOf(x) < 0 && dockEls.indexOf(x) < 0) whyEls.push(x); });
    if(h2){ h2.classList.add('ls-title-l'); }
    function take(x){ if(parts.indexOf(x) < 0) parts.push(x); return x; }
    studioVirtual(card, parts);
    stageEls.forEach(function(x){ s.add('stage', take(x), only); });
    if(cfg.views) stageViews(s, card, cfg.views, stageEls.slice(), take, only);
    // The primary controls: the first n of the tool's .bt-controls. A tool
    // that rebuilds its controls (ctl.innerHTML = '') gets them re-split.
    function split(){
      if(!prim) return;
      prim.innerHTML = '';
      (cfg.primarySel ? Array.prototype.slice.call(PA.call(ctl, cfg.primarySel)) : Array.prototype.slice.call(ctl.children, 0, n)).forEach(function(c){ prim.appendChild(take(c)); });
    }
    split();
    if(prim){
      studioVirtual(ctl, function(){ return Array.prototype.slice.call(prim.children); });
      if(window.MutationObserver){
        var mo = new MutationObserver(function(recs){
          var cleared = recs.some(function(r){ return r.removedNodes.length && !r.addedNodes.length; });
          if(cleared || ctl.children.length && !prim.children.length){ split(); mo.takeRecords(); }
        });
        mo.observe(ctl, { childList: true });
      }
    }
    dockEls.forEach(function(x){ if(x.classList.contains('bt-buttons')) x.classList.add('ls-scroll'); s.add('dock', take(x), only); if(x.classList.contains('os-chal')){ chalSteps(x); chalDone(s, x); } });
    var why = document.createElement('div'); why.className = 'ls-sec ls-sim-why';
    whyEls.forEach(function(x){ why.appendChild(take(x)); });
    s.add('why', why, only);
    // Details: what is left of the card, then the other controls.
    var det = document.createElement('div'); det.className = 'ls-sec ls-sim-det';
    if(om){
      Array.prototype.forEach.call(PA.call(om, 'a[href]'), function(a){ a.classList.add('ls-linkrow'); det.appendChild(take(a)); });
      om.hidden = true;
    }
    Array.prototype.slice.call(card.children).forEach(function(k){ if(k !== ctl) det.appendChild(take(k)); });
    if(ctl){
      ctl.hidden = false;
      var mh = document.createElement('h3'); mh.className = 'ls-h'; mh.textContent = cfg.moreTitle || 'More settings';
      var mw = document.createElement('div'); mw.className = 'ls-sec ls-more-set';
      mw.appendChild(mh); mw.appendChild(take(ctl));
      det.appendChild(mw);
    }
    s.add('details', det, only);
    card.hidden = true;
    studioMirror(s, card, parts, cfg, m, first);
  }
  /* Key graphs on the stage (tool audit 2026-10): a simulator's graphs used
     to wait under Details. cfg.views = [{ sel, label, show? }]: each element
     (found in the card) moves to the stage behind a row of toggle chips
     ("Picture" first); a graph takes the picture's place (and the stage's
     extras, figs) while it is on, so it is big enough to read on a phone.
     The choice is remembered per tool. The tool keeps drawing into the
     element, so the graph stays live while the controls move. */
  function stageViews(s, card, views, figs, take, only){
    var P = Element.prototype.querySelector;
    var items = views.map(function(v){ var el = P.call(card, v.sel); return el ? { el: el, label: v.label } : null; }).filter(Boolean);
    if(!items.length) return;
    var key = 'apbio_view_' + (card.getAttribute('aria-labelledby') || card.className.split(' ').join('.')), cur = 0;
    try{ cur = +(localStorage.getItem(key) || 0); }catch(e){}
    if(!(cur >= 0 && cur <= items.length)) cur = 0;
    var bar = document.createElement('div');
    bar.className = 'bt-views';
    bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Show on the stage');
    bar.innerHTML = '<button type="button" class="bt-view" data-i="0">Picture</button>' + items.map(function(it, i){ return '<button type="button" class="bt-view" data-i="' + (i + 1) + '">' + esc(it.label) + '</button>'; }).join('');
    s.add('stage', take(bar), only);
    items.forEach(function(it){ it.el.classList.add('bt-viewpane'); it.el.classList.remove('bt-num'); s.add('stage', take(it.el), only); });
    function paint(){
      Array.prototype.forEach.call(bar.children, function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-i') === cur)); });
      items.forEach(function(it, i){ it.el.hidden = cur !== i + 1; });
      var it = items[cur - 1];
      figs.forEach(function(f){ f.classList.toggle('bt-view-off', !!it); });
      // A graph drawn while hidden can come out the wrong size: nudge a resize.
      try{ window.dispatchEvent(new Event('resize')); }catch(e){}
    }
    bar.addEventListener('click', function(e){
      var b = e.target.closest && e.target.closest('.bt-view'); if(!b) return;
      cur = +b.getAttribute('data-i');
      try{ localStorage.setItem(key, String(cur)); }catch(e2){}
      event('apbio-tool-view', { view: cur ? items[cur - 1].label : 'picture' });
      paint();
    });
    paint();
  }
  /* Caption and pills from a card's live parts, repainted after every
     change in them (a frame later): cfg.caption(g) / cfg.pills(g) /
     cfg.pillsR(g), g = { ro(i), live, $(sel) }; default caption: the live
     explanation's (cfg.live, default .os-why) first sentence, else the
     card's first-use line. m: the studio modes (space separated) they
     belong to. */
  function studioMirror(s, card, parts, cfg, m, first){
    var g = { $: function(sel){ return card.querySelector(sel); } };
    g.ro = function(i){ var r = card.querySelectorAll('.bt-readout > div')[i], d = r && r.querySelector('dd'); return d ? d.textContent.replace(/\s+/g, ' ').trim() : ''; };
    var queued = false;
    function paint(){
      queued = false;
      var live = card.querySelector(cfg.live || '.os-why');
      g.live = live ? live.textContent.replace(/\s+/g, ' ').trim() : '';
      var cap = cfg.caption ? cfg.caption(g) : g.live ? esc(firstSentence(g.live)) : first ? esc(first.textContent) : null;
      var pl = cfg.pills ? cfg.pills(g) || [] : null, pr = cfg.pillsR ? cfg.pillsR(g) || [] : null;
      // The tool hides its readouts while a prediction is open: so do the pills.
      var roEl = card.querySelector('.bt-readout');
      if(roEl && roEl.hidden && !cfg.pillsAlways){ if(pl) pl = []; if(pr) pr = []; }
      // Caption and pills are kept per studio mode: set them for each of this card's modes.
      (m ? m.split(' ') : [null]).forEach(function(mm){
        // (The standard frame keeps a challenge mode's live line as the caption, beside its Explanation: its
        // challenge box below is the task.)
        if(cap != null) s.caption(cap, mm);
        if(pl) s.pills(pl, 'left', mm);
        if(pr) s.pills(pr, 'right', mm);
      });
    }
    function queue(){ if(!queued){ queued = true; requestAnimationFrame(paint); } }
    if(window.MutationObserver){
      var watch = new MutationObserver(queue);
      parts.forEach(function(x){ watch.observe(x, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'aria-pressed'] }); });
    }
    paint();
    return queue;
  }
  /* A challenge box the tool rewrites (innerHTML) for every new challenge:
     two or more questions in it become one step at a time; its own Check
     (.bt-actions) shows on the last step. Each new challenge gets a fresh
     wrapper and stepper, so an old stepper never touches the new one. */
  function chalSteps(box){
    function wrap(){
      if(box.querySelector('.ls-chal-steps')) return;
      var fs = Array.prototype.filter.call(box.children, function(k){ return k.tagName === 'FIELDSET'; });
      if(fs.length < 2) return;
      var w = document.createElement('div'); w.className = 'ls-chal-steps';
      box.insertBefore(w, fs[0]);
      fs.forEach(function(f){ w.appendChild(f); });
      var act = w.nextElementSibling && w.nextElementSibling.classList.contains('bt-actions') ? w.nextElementSibling : null;
      if(act) w.appendChild(act);
      window.LevlStudio.stepper(w, { items: ':scope > fieldset', submit: act ? ':scope > .bt-actions' : null, label: 'Part',
        done: function(){ return !!w.querySelector('input:disabled'); } });
    }
    if(window.MutationObserver) new MutationObserver(wrap).observe(box, { childList: true });
    wrap();
  }
  /* The standard frame: a challenge round that ends (its feedback with a Next button, .os-chal-fb .os-next) gets the
     finished card: the verdict, the reason, Next, then the result again, the explanation and the lesson. A new round
     (the Next button gone) takes it away. The feedback itself stays in the box, under the card. */
  function chalDone(s, box){
    if(!isStd(s) || !window.MutationObserver) return;
    var shown = null;
    function check(){
      var fb = box.querySelector('.os-chal-fb'), nx = fb && fb.querySelector('.os-next');
      if(!nx){ if(shown){ s.done(false, shown); shown = null; } return; }
      if(shown) return;
      shown = s.mode();
      var marks = Array.prototype.slice.call(fb.querySelectorAll('.bio-mark')), ok = marks.filter(function(m){ return m.classList.contains('ok'); }).length;
      var c = fb.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll('.bio-mark, .bt-actions, .bt-report'), function(x){ x.remove(); });
      var ps = c.querySelectorAll('p'), text = (ps.length ? Array.prototype.map.call(ps, function(x){ return x.textContent; }).join(' ') : c.textContent).replace(/\s+/g, ' ').trim();
      var title = marks.length > 1 ? (ok === marks.length ? 'All ' + marks.length + ' right.' : ok + ' of ' + marks.length + ' right.') : marks.length ? marks[0].textContent.trim() + '.' : 'Done.';
      var keep = s.root.querySelector('.ls-keephost .bt-keep a[href*="lessons/"]');
      s.done({ kicker: ok === marks.length && marks.length ? 'Right' : 'Finished', title: esc(title), text: esc(text),
        next: { label: nx.textContent, onClick: function(){ nx.click(); } },
        links: [{ label: 'See the result again', onClick: function(){ var m = shown; shown = 'seen'; s.done(false, m); } }, { label: 'Full explanation', open: 'why' }]
          .concat(keep ? [{ label: 'Read the lesson: ' + keep.textContent.replace(/^\s*Lesson\s*/, '').trim(), href: keep.getAttribute('href') }] : []) }, shown);
    }
    new MutationObserver(function(){ requestAnimationFrame(check); }).observe(box, { childList: true, subtree: true });
  }
  function studioQuestions(s, qcard, frq, only, o){
    var stage = document.createElement('div'), dock = document.createElement('div');
    stage.className = 'ls-q-stage'; dock.className = 'ls-qs';
    s.add('stage', stage, only);
    var stims = qcard ? Array.prototype.slice.call(qcard.querySelectorAll('.bio-stim')) : [];
    stims.forEach(function(x){ stage.appendChild(x); });
    var head = null;
    if(qcard){ var h = qcard.querySelector('h2'); if(h) h.classList.add('sr-only'); dock.appendChild(qcard); }
    if(frq){
      head = document.createElement('div'); head.className = 'ls-frq-head';
      var fh = frq.querySelector(':scope > h2'), fi = frq.querySelector(':scope > .bt-frq-intro');
      if(fh){ fh.classList.add('ls-title-l'); head.appendChild(fh); }
      if(fi) head.appendChild(fi);
      stage.appendChild(head);
      dock.appendChild(frq);
    }
    s.add('dock', dock, only);
    var m = only && only.mode;
    var st = window.LevlStudio.stepper(dock, { items: '.bio-q, .bt-frq-part', submit: '.bt-frq > .bt-actions, .bt-frq > .bt-frq-total', label: 'Question',
      done: function(){ return !!(frq && frq.querySelector('.bt-rubric')); } });
    var last = null;
    function sync(){
      var cur = Array.prototype.filter.call(dock.querySelectorAll('.bio-q, .bt-frq-part'), function(x){ return !x.classList.contains('ls-step-off'); });
      var review = dock.classList.contains('is-review');
      var inFrq = review || (cur[0] && frq && frq.contains(cur[0]));
      var key = review ? 'r' : inFrq ? 'f' : 'q';
      if(key === last) return;
      last = key;
      // The FRQs say "Use Table 1 above": the stimulus stays on the stage under the FRQ heading (tool review 2026-11).
      stims.forEach(function(x){ x.hidden = false; });
      if(head) head.hidden = !inFrq;
      var msg = review ? 'Tick each rubric point your answer earns, then save your score.'
        : inFrq ? 'Write your answer in your own words; the rubric and a sample answer come after the last part.'
        : 'Answer from the data shown. Each answer is checked right away.';
      if(isStd(s)){ s.task({ kicker: review ? 'Score your answer' : inFrq ? 'Free response' : 'Questions', title: esc(msg) }, m); s.caption('', m); }
      else s.caption(msg, m);
    }
    if(window.MutationObserver) new MutationObserver(function(){ requestAnimationFrame(sync); }).observe(dock, { subtree: true, attributes: true, attributeFilter: ['class'] });
    sync();
    // kit2: the questions share Test yourself with other parts, so the task head is set again when they come back.
    if(st) st.resync = function(){ last = null; sync(); };
    return st;
  }

  /* studioKit2(app, s, slug, o): the tools v2 arrangement (docs/tools-v2-standard.md), this course layer's adapter
     for the shared kit (assets/course/tool-kit2.js, loaded by a page with "kit2": true in bio/data/pages.json).
     T.mount(slug, fn, { studio: { kit2: o } }); the tool builds its own stage with the kit and hands it over:
       o.stage    element   the picture with its controls on it and the lines around it. EXPLORE shows it alone,
                            full width (no side panel, nothing graded).
       o.ref      element   the reference behind "?" (how the model works, numbers, links).
       o.parts    [{ value, label, dock: element, task: { kicker, title, todo } | fn }]   TEST YOURSELF parts that
                            ask on the same picture: the question goes in the side panel (dock).
                            stage: element (optional) is that part's own picture, shown in Test yourself in place
                            of o.stage while the part is on (Design drills: each experiment's drawn setup).
       o.questionsLabel     the name of the part that holds the page's stimulus questions and mini FRQ (they keep
                            their own stage: the stimulus), when the tool built them (T.questions, T.frq).
       A skills tool's practice problems (T.skillTool) are a part too, with their own stage (the problem's figure):
                            { value: 'practice', label, practice: true } in o.parts places it (first when left out).
                            Its problems (new numbers, each worked problem) are choices of the same one dropdown
                            (named "Problem" when practice is the only part), and ?seed=... opens it. With
                            onPicture: true the tool draws each problem on o.stage itself (its skillTool stage
                            function), so o.stage stays in Test yourself and the practice's own stage stays hidden.
       o.onShow(mode, part) after every switch: mode 'explore' | 'quiz', part the Test yourself part or null.
     Two modes only: Explore and Test yourself. With more than one part, ONE dropdown on the stage ("What to
     practice") picks it. #predict..., #questions and #frq open Test yourself on that part, as the old links did.
     Returns { mode(), part(), go(mode, part) }; also at s.kit2. */
  function studioKit2(app, s, slug, o){
    var K = window.LevlKit2;
    K.on(s);
    var kids = Array.prototype.slice.call(app.children);
    var qcard = kids.filter(function(k){ return k.classList.contains('bt-card') && k.querySelector('.bt-qs'); })[0] || null;
    var frq = kids.filter(function(k){ return k.classList.contains('bt-frq'); })[0] || null;
    ['.bt-draft', '.bt-intro'].forEach(function(sel){ kids.forEach(function(k){ if(k.matches(sel)) s.add('about', k); }); });
    kids.forEach(function(k){ if(k.matches('details.bt-how')){ k.open = true; s.add('about', k); } });
    studioKeep(s);
    var parts = (o.parts || []).slice(), hasQ = !!(qcard || frq);
    var area = kids.filter(function(k){ return k.classList.contains('bt-problem'); })[0] || null, pmodes = kids.filter(function(k){ return k.classList.contains('bt-modes'); })[0] || null;
    var pp = parts.filter(function(p){ return p.practice; })[0] || null;
    if(area && !pp){ pp = { value: 'practice', label: o.practiceLabel || 'Practice problems', practice: true }; parts.unshift(pp); }
    if(!area && pp){ parts.splice(parts.indexOf(pp), 1); pp = null; }
    if(hasQ) parts.push({ value: 'questions', label: o.questionsLabel || 'Questions', questions: true });
    var quizOn = parts.length > 0, cur = { mode: 'explore', part: parts[0] ? parts[0].value : null };
    function partOf(v){ return parts.filter(function(p){ return p.value === v; })[0] || parts[0] || null; }
    s.add('stage', o.stage, quizOn ? { mode: 'explore quiz' } : null);
    if(o.ref) s.add('details', o.ref);
    parts.forEach(function(p){ if(p.stage) s.add('stage', p.stage, { mode: 'quiz' }); if(p.dock) s.add('dock', p.dock, { mode: 'quiz' }); });
    var qst = null, qStage = null, qDock = null;
    if(hasQ){
      qst = studioQuestions(s, qcard, frq, { mode: 'quiz' }, o);
      qStage = s.root.querySelector('.ls-q-stage'); qDock = s.root.querySelector('.ls-qs');
    }
    var prac = pp ? studioPractice(s, area, pmodes, { mode: 'quiz' }, { noPick: true }) : null, lp = pp && area.lsPick || null;
    function isProb(v){ return !!lp && (v === 'practice' || /^set:/.test(v)); }
    function pickVal(p){ return p.practice && lp ? lp.value() : p.value; }
    var pick = null;
    if(lp && (parts.length > 1 || lp.groups.length > 1 || lp.groups[0] && lp.groups[0].items.length > 1)){
      // one dropdown: each problem of the practice part, then the other parts
      // in the order of o.parts: parts listed after the practice are grouped under othersLabel ("More"), parts
      // listed before it stay plain choices above it
      var others = parts.filter(function(p){ return !p.practice; }), at = parts.indexOf(pp), groups = [];
      function plain(list, label){ if(list.length) groups.push({ label: label, items: list.map(function(p){ return { value: p.value, label: p.label }; }) }); }
      plain(parts.slice(0, at).filter(function(p){ return !p.practice; }), o.othersLabel || '');
      groups.push({ label: pp.label, items: [].concat.apply([], lp.groups.map(function(g){ return g.items; })) });
      plain(parts.slice(at + 1).filter(function(p){ return !p.practice; }), o.othersLabel || 'More');
      pick = s.picker({ label: others.length ? 'What to practice' : 'Problem', groups: groups, value: pickVal(partOf(cur.part)),
        onChange: function(v){
          // back from another part to the same kind of problem: the problem it left (and its finished card) stays
          if(isProb(v)){ var back = cur.part !== pp.value && v === lp.value(); show('quiz', pp.value, true); if(!back) lp.onChange(v); pick.value(v); }
          else show('quiz', v, true); } }, 'quiz');
      area.lsSync = function(){ if(cur.part === pp.value && pick.value() !== lp.value()) pick.value(lp.value()); };
    } else if(parts.length > 1) pick = s.picker({ label: 'What to practice', items: parts.map(function(p){ return { value: p.value, label: p.label }; }), value: cur.part,
      onChange: function(v){ show('quiz', v, true); } }, 'quiz');
    function show(mode, part, user){
      var p = partOf(part), quiz = mode === 'quiz' && !!p, pic = !quiz || !(p.questions || p.stage || p.practice && !p.onPicture), left = cur.part;
      cur = { mode: quiz ? 'quiz' : 'explore', part: p ? p.value : null };
      if(s.mode() !== cur.mode) s.mode(cur.mode);
      o.stage.hidden = !pic;
      s.root.classList.toggle('tk2-qs', quiz && pic);
      parts.forEach(function(x){ if(x.dock) x.dock.hidden = !(quiz && x === p); if(x.stage) x.stage.hidden = !(quiz && x === p); });
      if(qStage) qStage.hidden = !(quiz && p.questions);
      if(qDock) qDock.hidden = !(quiz && p.questions);
      if(prac){ prac.nodes.forEach(function(x, i){ x.hidden = !(quiz && p.practice) || (i === 0 && !!pp.onPicture); }); if(quiz && !p.practice && left === pp.value) prac.leave(); }
      if(pick && quiz && pick.value() !== pickVal(p)) pick.value(pickVal(p));
      if(quiz){
        if(p.practice){ prac.resync(); }
        else if(p.questions){ if(qst && qst.resync) qst.resync(); }
        else { s.task(typeof p.task === 'function' ? p.task() : p.task || null, 'quiz'); s.caption('', 'quiz'); }
      }
      if(o.onShow) o.onShow(cur.mode, quiz ? cur.part : null);
      if(user) event('apbio-tool-mode', { tool: slug, mode: quiz ? cur.part : 'explore' });
    }
    if(quizOn) s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore',
      onChange: function(v){ show(v, cur.part, true); } });
    // Whatever the tool left in #app goes behind "?".
    Array.prototype.slice.call(app.children).forEach(function(k){ if(!k.classList.contains('bt-loading')) s.add('details', k); });
    app.hidden = true;
    var h = location.hash, start = { mode: 'explore', part: cur.part };
    if(hasQ && /^#(questions|frq)\b/.test(h)) start = { mode: 'quiz', part: 'questions' };
    else parts.forEach(function(p){ if(!p.questions && new RegExp('^#' + p.value + '\\b').test(h)) start = { mode: 'quiz', part: p.value }; });
    if(pp && seedFromUrl()) start = { mode: 'quiz', part: pp.value };
    s.mode(start.mode);
    show(start.mode, start.part, false);
    s.kit2 = { mode: function(){ return cur.mode; }, part: function(){ return cur.part; }, go: function(m, p){ show(m, p == null ? cur.part : p, false); } };
    return s.kit2;
  }

  window.ApBioTools = {
    stdPicker: stdPicker, studioKit2: studioKit2,
    studioVirtual: studioVirtual, studioKeep: studioKeep, firstSentence: firstSentence,
    esc: esc, F: F, nid: nid, mount: mount, slider: slider, choiceSelect: choiceSelect, announcer: announcer,
    plot: plot, barPath: barPath, niceMax: niceMax, niceStep: niceStep, dataTable: dataTable, wrapTables: wrapTables, box: box,
    record: record, report: report, event: event, questions: questions, frq: frq, skillTool: skillTool, stageViews: stageViews,
    gradePart: gradePart, partHtml: partHtml, unitOf: unitOf
  };
})();
