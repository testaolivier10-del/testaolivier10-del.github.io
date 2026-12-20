/* A path stop run (owner 2026-12-12, "path stops run themselves", docs/path-run.md).
   practice.html?go=1&ps=<stop id>&topics=<ids>&n=<count>&pt=<title> from assets/course/path.js. Loaded by
   assets/course/practice-panel.js only when ps= is in the address, so ordinary Practice is untouched.

   - No setup: the stop's exact questions start at once. A path bar replaces the page band: back to the path,
     the stop's name, "a of n", and Exit.
   - The questions are drawn once and kept, so leaving (Exit, back, closing the tab) and coming back resumes the
     same questions at the first one not answered. Kept in localStorage levlprep_pathrun_v1:
       { "<course>|<stop id>": { ids: [question ids, in order], ans: { id: 1 }, n, title, start, end } }
   - Every answer is recorded by the course as usual (mastery, review queue); this file only counts them.
   - At the last answer the stop is done in the path (<course>_path_v1 .done[stop id]) and the summary gets a
     "Stop done" bar with the next stop (index.html#next, which assets/course/path.js opens).
   o: { C, hook, Core, engine, wrap } from the panel; NREMT and Org Chem pass { C, engine, lite: true, params } instead. */
(function(){
  var W = window, doc = document, KEY = 'levlprep_pathrun_v1';
  var CSS = ".pr-on main section.band,.pr-on .r3-crumb,.pr-on .cx-sbar,.pr-on .cx-progress{display:none!important}\n.pr-bar{background:#0B1A33;color:#fff}\n.pr-in{max-width:1120px;margin:0 auto;padding:12px 20px;display:flex;align-items:center;gap:16px}\n.pr-back,.pr-exit{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:8px 14px;border-radius:10px;font:800 14px var(--font-ui);text-decoration:none;white-space:nowrap}\n.pr-back{color:#fff;background:rgba(255,255,255,.1)}.pr-exit{background:#fff;color:#0B1A33}\n.pr-back:focus-visible,.pr-exit:focus-visible,.pr-gold:focus-visible,.pr-ghost:focus-visible{outline:3px solid #FFD23F;outline-offset:3px}\n.pr-t{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}\n.pr-k{font:900 12px var(--font-ui);letter-spacing:.08em;text-transform:uppercase;color:#FFD23F}\n.pr-n{font:900 18px var(--font-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.pr-c{font:800 14px var(--font-ui);color:#C9D3E8;white-space:nowrap}\n.pr-x{margin-left:.3em}.pr-trk{width:140px;height:8px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden}.pr-trk i{display:block;height:100%;background:#FFD23F;border-radius:9px}\n.pr-note{max-width:760px;margin:20px auto 0;padding:12px 16px;border-radius:14px;background:#EAF6EE;color:#1E5631;font:800 14px var(--font-ui)}\n.pr-done{max-width:760px;margin:20px auto 0;box-sizing:border-box;padding:22px 24px;border-radius:20px;background:#0B1A33;color:#fff;display:flex;align-items:center;gap:18px;flex-wrap:wrap}\n.pr-done .ck{width:52px;height:52px;border-radius:50%;background:#2E8B57;display:grid;place-items:center;flex:none}\n.pr-done h2{margin:0;font:900 20px var(--font-ui);color:#fff}.pr-done p{margin:2px 0 0;color:#C9D3E8;font:700 14px var(--font-ui)}\n.pr-done .go{margin-left:auto;display:flex;gap:10px;flex-wrap:wrap}\n.pr-gold{display:inline-flex;align-items:center;min-height:44px;padding:10px 18px;border-radius:12px;background:#FFD23F;color:#0B1A33;font:900 16px var(--font-ui);text-decoration:none}\n.pr-ghost{display:inline-flex;align-items:center;min-height:44px;padding:10px 16px;border-radius:12px;color:#fff;font:800 14px var(--font-ui);text-decoration:none;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35)}\n@media (max-width:700px){.pr-in{display:grid;grid-template-columns:auto 1fr auto;gap:8px 10px;padding:10px 14px}.pr-t{grid-column:1/-1;grid-row:2}.pr-n{font-size:16px;white-space:normal}.pr-c{justify-self:end}.pr-trk{grid-column:1/-1;grid-row:3;width:auto}.pr-exit{grid-column:3;grid-row:1}.pr-x{display:none}.pr-note,.pr-done{margin:14px 12px 0}}";
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function read(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; }catch(e){ return d; } }
  function write(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  /* A small seeded order, so the first draw is the same however often the page opens before it is saved. */
  function hash(s){ var h = 2166136261; for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function start(o){
    var C = o.C, P = o.params || new URLSearchParams(location.search), stop = P.get('ps'), imp = /^imp:/.test(stop || ''); // imp:<topic>: Improve it, extra practice
    /* The same key the path uses (assets/course/path.js KEY, the course key site-chrome puts on <body>). */
    var CK = doc.body.getAttribute('data-course') || C.course, id = CK + '|' + stop;
    var topics = (P.get('topics') || P.get('topic') || '').split(',').filter(Boolean);
    var n = Math.max(1, Math.min(40, +P.get('n') || 8)), title = P.get('pt') || 'Your path';
    var home = 'index.html';
    var all = read(KEY, {}), rec = all[id];
    function save(){ all = read(KEY, {}); all[id] = rec; write(KEY, all); }
    function answered(){ return !rec ? 0 : rec.lite ? Object.keys(rec.ans || {}).length : rec.ids.filter(function(q){ return rec.ans[q]; }).length; }
    function total(){ return rec ? (rec.lite ? rec.n : rec.ids.length) : n; }

    var st = doc.createElement('style'); st.textContent = CSS; doc.head.appendChild(st);
    doc.body.classList.add('pr-on');
    var bar = doc.createElement('div');
    bar.className = 'pr-bar'; bar.setAttribute('data-cover', C.course);
    var main = doc.querySelector('main');
    main.parentNode.insertBefore(bar, main);
    function paint(){
      var a = answered(), t = total();
      bar.innerHTML = '<div class="pr-in"><a class="pr-back" href="' + home + '">&larr; Your path</a>' +
        '<div class="pr-t"><span class="pr-k">Your path &middot; ' + (P.get('kind') === 'review' ? 'Mixed review' : 'Practice') + '</span><span class="pr-n">' + esc(title) + '</span></div>' +
        '<span class="pr-c" aria-live="polite">' + a + ' of ' + t + '</span><span class="pr-trk" aria-hidden="true"><i style="width:' + Math.round(a / Math.max(1, t) * 100) + '%"></i></span>' +
        '<a class="pr-exit" href="' + home + '">Exit<span class="pr-x"> &middot; saves your place</span></a></div>';
    }
    paint();

    function doneBar(){
      if(doc.querySelector('.pr-done') || !rec || !rec.end) return;
      // The score card shows "Path stop done" and the Next stop button itself (card v5, owner 2026-12-20);
      // the bar only shows where no card was drawn.
      if(doc.querySelector('.cx-v5')) return;
      var box = doc.createElement('div'); box.className = 'pr-done'; box.setAttribute('role', 'status');
      box.innerHTML = '<span class="ck" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
        '<div><h2>' + (imp ? 'Practice done' : 'Stop done') + '</h2><p>' + esc(title) + ' &middot; ' + total() + ' of ' + total() + ' answered. Your mastery is updated.</p></div>' +
        '<div class="go">' + (imp ? '<a class="pr-gold" href="' + home + '">Back to path</a>' : '<a class="pr-gold" href="' + home + '#next">Next stop &rarr;</a><a class="pr-ghost" href="' + home + '">Back to path</a>') + '</div>';
      before(box.outerHTML);
    }
    /* Next to the engine, never inside it: the engines redraw their own markup. */
    function before(html){ var at = o.engine || main; at.insertAdjacentHTML('beforebegin', html); }
    function finishStop(){
      rec.end = Date.now(); save();
      // The next stop's name for the card's "Next: <stop>" (assets/course/path.js saveSum keeps the stops to do).
      var nx = '';
      try{ var sum = read(CK + '_path_sum_v1', null), qu = (sum && sum.queue) || [], at = -1;
        qu.forEach(function(x, i){ if(at < 0 && String(x.id) === String(stop)) at = i; });
        var cand = at > -1 ? qu[at + 1] : (qu[0] && String(qu[0].id) !== String(stop) ? qu[0] : null);
        nx = cand && cand.t ? cand.t : ''; }catch(e){}
      W.LevlPathDone = { title: title, home: home, imp: !!imp, next: nx };
      var pk = CK + '_path_v1', S = read(pk, null);
      if(S && S.v === 1 && !imp){ S.done = S.done || {}; S.done[stop] = 1; write(pk, S); }
      paint(); setTimeout(doneBar, 0);
    }

    /* Count this stop's answers as the course records them (assets/premium.js noteAnswer, every course). */
    var LP = W.LevlPremium;
    if(LP && LP.noteAnswer && !LP.__pr){
      var orig = LP.noteAnswer;
      LP.noteAnswer = function(course, correct, qid){
        try{ if(rec && qid != null && (rec.lite ? !rec.end : rec.ids.indexOf(qid) > -1) && !rec.ans[qid]){ rec.ans[qid] = 1; if(answered() >= total() && !rec.end) finishStop(); else save(); paint(); } }catch(e){}
        return orig.apply(this, arguments);
      };
      LP.__pr = 1;
    }
    if(o.engine) new MutationObserver(function(){
      var v = o.engine.getAttribute('data-view'), note = doc.querySelector('.pr-note');
      if(note && v === 'summary') note.remove();
      if(v === 'summary') setTimeout(doneBar, 0);
    }).observe(o.engine, { attributes: true, attributeFilter: ['data-view'] });

    function fail(t){
      before('<p class="pr-note" role="status">' + esc(t) + ' <a href="' + home + '">Back to your path</a></p>');
    }

    /* Lite (NREMT, Org Chem; owner 2026-12-13): the course's own Practice picks and runs the questions from the
       address (the panel set n= to what is left); this file only counts answers, shows the bar and ends the stop. */
    if(o.lite){
      if(!rec){ rec = { ids: [], ans: {}, n: n, title: title, start: Date.now(), end: 0, lite: 1 }; save(); }
      if(rec.end) fail('You finished this stop.');
      else if(answered() > 0) before('<p class="pr-note" role="status">\u2713 ' + answered() + ' of ' + total() + ' saved. These are the rest.</p>');
      paint();
      return;
    }
    o.hook().then(function(H){
      if(!rec || !rec.ids || !rec.ids.length){
        /* The first draw: every matching question, in the course's order, then a seeded shuffle of whole
           stimulus sets so a set's questions stay together, and the first n questions. */
        var cand = [];
        H.run({ pick: function(x){ if(x && x.id && (!topics.length || topics.indexOf(x.topic) > -1 || topics.indexOf(x.also) > -1) && cand.indexOf(x) < 0) cand.push(x); return false; }, count: 0 });
        var groups = [], by = {};
        cand.forEach(function(x){ var g = x.stimulus ? 's:' + x.stimulus : 'q:' + x.id; if(!by[g]){ by[g] = []; groups.push(g); } by[g].push(x.id); });
        groups.sort(function(a, b){ return hash(stop + a) - hash(stop + b); });
        var ids = [];
        groups.forEach(function(g){ by[g].forEach(function(q){ if(ids.length < n) ids.push(q); }); });
        if(!ids.length){ fail('No questions are published for this stop yet.'); return; }
        rec = { ids: ids, ans: {}, n: ids.length, title: title, start: Date.now(), end: 0 };
        save(); paint();
      }
      if(rec.end){ fail('You finished this stop.'); return; }
      var left = {}, order = {};
      rec.ids.forEach(function(q, i){ order[q] = i; if(!rec.ans[q]) left[q] = 1; });
      var ok = H.run({
        only: true, count: 0, mode: 'build', label: title,
        pick: function(x){ return !!(x && left[x.id]); },
        order: function(steps){ return steps.slice().sort(function(a, b){ return first(a) - first(b); }); function first(s){ return Math.min.apply(null, s.items.map(function(q){ return order[q.id] == null ? 1e9 : order[q.id]; })); } }
      });
      if(!ok) fail('These questions did not load. Check your connection and try again.');
      else if(answered() > 0) before('<p class="pr-note" role="status">\u2713 ' + (answered() === 1 ? 'Question 1 saved' : 'Questions 1 to ' + answered() + ' saved') + '. Picking up at question ' + (answered() + 1) + '.</p>');
    });
  }
  W.LevlPathRun = { start: start };
})();
