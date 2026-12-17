/* A student's free responses for their teacher (docs/grading-2026-12.md, docs/teacher-classes.md).

   page(course, id)  on <course>/frq/<id>.html, loaded by class-student.js when one of the student's classes assigned that
                     question: a card under the answer boxes with Turn in, then "Turned in", then the teacher's score and
                     comment once posted. Drafts stay in this browser until then (<course>_frq_drafts_v1, written by each
                     course's frq-kit.js). While it is not graded the page's rubric, sample answer, self score and AI
                     grader are hidden: the teacher grades assigned work, not the student (owner 2026-12-12).
   join.html         "Your free responses": where each one stands, with a link to the question.

   The server (class_frq_submit) decides whether it is still open: not after the late window, not once graded. */
(function(){
  'use strict';
  function A(){ return window.StudyHubAccount; }
  function M(){ return window.LevlClassModel; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  function day(t){ return t ? new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''; }
  // Part labels as the courses write them ("a", "B(ii)") and a drawn graph or matrix ("graph:B").
  var KEY = /^(graph:)?[A-Za-z0-9()]{1,8}$/;
  function draft(course, id){
    var d = {}, out = {};
    try{ d = (JSON.parse(localStorage.getItem(course + '_frq_drafts_v1') || '{}') || {})[id] || {}; }catch(e){}
    Object.keys(d).forEach(function(k){ if(KEY.test(k) && typeof d[k] === 'string' && d[k].trim()) out[k] = d[k].slice(0, 8000); });
    return out;
  }
  function same(a, b){ return JSON.stringify(Object.keys(a || {}).sort().map(function(k){ return [k, a[k]]; })) === JSON.stringify(Object.keys(b || {}).sort().map(function(k){ return [k, b[k]]; })); }

  function page(course, id){
    var app = document.getElementById('app'), S = window.LevlClassStudent; if(!app || !S || document.getElementById('lvFrq')) return;
    var cw = new URLSearchParams(location.search).get('cw'), hit = null;
    S.list().forEach(function(c){ if(c.course === course) (c.assignments || []).forEach(function(a){
      if(a.kind === 'frq' && a.spec && a.spec.frq === id && (!hit || a.id === cw)) hit = { c: c, a: a }; }); });
    if(!hit) return;
    var box = document.createElement('section'); box.id = 'lvFrq'; box.className = 'lv-card'; box.setAttribute('aria-label', 'Turn in to your teacher'); box.hidden = true;
    // Right under the answer boxes; the page redraws #app once when its question loads.
    function place(){ var w = app.querySelector('[class$="-fq-write"]'); if(w){ if(box.previousElementSibling !== w) w.insertAdjacentElement('afterend', box); } else if(box.parentNode !== app) app.appendChild(box); }
    var st = document.createElement('style');
    st.textContent = '#lvFrq{margin:22px 0}.lv-frq-open [data-act="reveal"],.lv-frq-open [class$="-fq-ai"],.lv-frq-open [class$="-fq-scorebox"],.lv-frq-open [class*="-fq-printopt"]{display:none!important}';
    document.head.appendChild(st);
    var sent = null, asked = '', text = '', bad = false, busy = false;
    function boxes(){ return [].slice.call(app.querySelectorAll('textarea[data-part]')); }
    // What is on the page now: the last keystrokes may not be in the draft yet.
    function now(){ var d = draft(course, id); boxes().forEach(function(t){ var k = t.getAttribute('data-part'), v = t.value.slice(0, 8000); if(v.trim()) d[k] = v; else delete d[k]; }); return d; }
    function draw(){
      var a = hit.a, w = a.work, sc = w && w.score, who = hit.c.teacher || 'your teacher', closes = Math.max(Date.parse(a.late_until) || 0, Date.parse(a.due_at) || 0), closed = closes && Date.now() > closes, h, p = '', b = '';
      var ex = a.change && a.change.excused;
      // again: graded, then given more time, so a new answer can go in.
      var again = w && w.again && !closed;
      document.body.classList.toggle('lv-frq-open', (!sc || again) && !closed && !ex);
      if(ex){ h = 'You are excused from this one'; }
      else if(sc){ h = hit.c.hide_scores ? who + ' graded this' : who + ' gave it ' + M().gradeText(a, M().grade(a, M().status(a, null))); p = sc.comment ? '“' + esc(sc.comment) + '”' : ''; if(again){ p += (p ? '<br>' : '') + 'You can turn in a new answer until ' + esc(day(closes)) + '. It replaces this one.'; b = 'Turn in again'; } }
      else if(w){ h = 'Turned in ' + day(Date.parse(w.at)); p = closed ? 'Waiting for ' + esc(who) + ' to grade it.' : 'You can change it until ' + esc(who) + ' grades it.'; if(!closed) b = 'Turn in again'; }
      else if(closed){ h = 'This closed ' + day(closes); p = 'Ask ' + esc(who) + ' if you need more time.'; }
      else { h = 'Turn this in to ' + who; p = a.due_at ? esc(window.LevlClassStudent.dueWords(a.due_at, Date.now())) + (Date.now() > Date.parse(a.due_at) ? ', late' : '') : ''; b = 'Turn in'; }
      place();
      box.innerHTML = '<p class="lv-h3">' + esc(h) + '</p>' + (p ? '<p class="lv-mut">' + p + '</p>' : '') + (b ? '<div class="lv-btns" style="margin-top:12px"><button type="button" class="lv-btn is-accent" data-turnin' + (busy ? ' disabled' : '') + '>' + b + '</button></div>' : '') +
        '<p class="lv-msg' + (bad ? ' is-bad' : '') + '" role="status" aria-live="polite">' + esc(text) + '</p>';
      box.hidden = !boxes().length && !w && !closed;   // a page that is locked or still loading has nothing to turn in
    }
    function tell(t, no){ text = t; bad = !!no; draw(); }
    function refresh(){
      return Promise.all([window.LevlClassStudent.refresh(true), A().rpcData('class_frq_mine', {})]).then(function(r){
        (r[0] || []).forEach(function(c){ (c.assignments || []).forEach(function(a){ if(a.id === hit.a.id) hit = { c: c, a: a }; }); });
        var mine = (r[1] || []).filter(function(x){ return x.assignment === hit.a.id; })[0];
        if(Array.isArray(r[1])) sent = mine ? mine.answers : null;
      });
    }
    box.addEventListener('click', function(e){
      if(!e.target.closest('[data-turnin]') || busy) return;
      var d = now();
      if(!Object.keys(d).length){ tell('Write your answer first.', true); return; }
      if(sent && same(d, sent)){ tell('This is the answer you already turned in.'); return; }
      var empty = boxes().map(function(t){ return t.getAttribute('data-part'); }).filter(function(k){ return !d[k] && !d['graph:' + k]; });
      if(empty.length && asked !== empty.join()){ asked = empty.join(); tell((empty.length === 1 ? 'Part ' + empty[0] + ' is empty.' : 'Parts ' + empty.join(', ') + ' are empty.') + ' Press again to turn it in anyway.', true); return; }
      busy = true; tell('Turning it in…');
      A().rpcData('class_frq_submit', { p_assignment: hit.a.id, p_answers: d }).then(function(ok){
        if(ok == null) throw 0;   // rpcData gives null when the call failed
        if(ok !== true) return refresh().then(function(){ busy = false; tell('Not turned in. It may be closed or already graded.', true); });
        hit.a.work = { at: new Date().toISOString(), score: null }; sent = d;
        return refresh().catch(function(){}).then(function(){ busy = false; tell(''); });
      }).catch(function(){ busy = false; tell('Not turned in. Check your connection and try again.', true); });
    });
    // The page draws its answer boxes after loading the question; a locked page only opens on the assignment's own link.
    var tries = 0, wait = setInterval(function(){
      if(!boxes().length){
        if(++tries < 40) return;
        clearInterval(wait);
        if(cw !== hit.a.id) location.replace(location.pathname + '?cw=' + encodeURIComponent(hit.a.id));
        return;
      }
      clearInterval(wait); draw();
      [].forEach.call(app.querySelectorAll('p'), function(p){ if(/never sent anywhere/.test(p.textContent)) p.textContent = 'Your answers save on this device as you type.'; });
      // On another device: start from what was turned in.
      if(sent && !Object.keys(now()).length) boxes().forEach(function(t){ var v = sent[t.getAttribute('data-part')]; if(v){ t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); } });
    }, 150);
    draw();
    refresh().then(function(){ draw(); if(sent && boxes().length && !Object.keys(now()).length) boxes().forEach(function(t){ var v = sent[t.getAttribute('data-part')]; if(v){ t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); } }); }, function(){});
  }

  /* ---- join.html ---- */
  function render(classes){
    var sec = document.getElementById('jFrqSec'), box = document.getElementById('jFrq'), rows = [];
    if(!sec || !box) return;
    (classes || []).forEach(function(c){
      var C = M().COURSES[c.course] || {};
      (c.assignments || []).filter(function(a){ return a.kind === 'frq' && a.spec && a.spec.frq; }).forEach(function(a){
        var s = M().status(a, null), w = a.work, sc = w && w.score, who = esc(c.teacher || 'Your teacher');
        var state = s.state === 'excused' ? '<p class="lv-mut">Excused.</p>'
          : sc ? (c.hide_scores ? '' : '<p class="lv-h3">' + who + ' gave it ' + esc(M().gradeText(a, M().grade(a, s))) + '</p>') + (sc.comment ? '<p class="lv-mut" style="font-style:italic">“' + esc(sc.comment) + '”</p>' : '')
          : '<p class="lv-mut">' + (w ? 'Turned in ' + esc(day(Date.parse(w.at))) + '. Not graded yet.' : s.state === 'missing' ? 'Closed, not turned in.' : 'Not turned in yet.') + '</p>';
        rows.push('<div class="lv-card" data-cover="' + esc(c.course) + '"><p class="lv-kick">' + esc(C.name || c.course) + ' · ' + esc(c.name) + '</p><p class="lv-h3">' + esc(a.title) + '</p>' + state +
          '<div class="lv-btns" style="margin-top:12px"><a class="lv-btn is-sm is-ghost" href="/' + esc(C.dir) + '/frq/' + encodeURIComponent(a.spec.frq) + '.html?cw=' + encodeURIComponent(a.id) + '">Open the question</a></div></div>');
      });
    });
    sec.hidden = !rows.length;
    box.innerHTML = rows.join('');
  }
  function boot(){
    if(!document.getElementById('jFrqSec') || !A() || !A().onAuthChange || !M()) return;
    A().onAuthChange(function(u){ if(u) A().rpcData('class_mine', {}).then(render, function(){}); });
  }
  window.LevlClassFrq = { page: page };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
