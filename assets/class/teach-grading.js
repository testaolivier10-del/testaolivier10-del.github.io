/* Grading for teachers (docs/grading-2026-12.md; mockup approved by the owner 2026-12-15): three pages of the teacher
   app (assets/class/teach.js), loaded the first time one opens. window.LevlTeachGrading(T) -> { grader, gradebook, mastery, settings }.

     grader(id, student)  #grade/<assignment>[/<student>]: a free response, the answer beside its rubric part by part;
                          by student or by question. The rubric starts blank: the AI (worker/src/class-frq.js) only
                          shows a note per point, off by default, and never ticks anything (owner 2026-12-02, 12-15).
     gradebook()          #students/gradebook: weighted categories; a click on a grade changes it, excuses it or gives
                          more time (teach_grade_set).
     settings(box)        #settings/grades: the class's grade rules, saved as they change (classes.grade_rules).

     mastery()            #students/mastery: the same students by unit, the current unit (or any unit clicked) opened by
                          topic, from all their practice (owner 2026-12-02 and 12-15).

   A score is saved with the time of the answer it was read from, so it never lands on a newer one. Students see a grade
   once it is posted (teach_frq_post), or at once when the class's rules say so. */
window.LevlTeachGrading = function(T){
  'use strict';
  var M = T.M, esc = T.esc, plural = T.plural, day = T.day, DAY = 86400000;
  function D(){ return T.D(); }
  function $(s, r){ return (r || document).querySelector(s); }
  function main(){ return document.getElementById('lvtMain'); }
  if(!document.getElementById('gxCss')){ var l = document.createElement('link'); l.id = 'gxCss'; l.rel = 'stylesheet'; l.href = '/assets/class/teach-grading.css'; document.head.appendChild(l); }

  function col(f){ f = Math.round(f * 100); return f >= 80 ? 'g' : f >= 60 ? 'y' : 'r'; }   // by the number shown
  function first(n){ return String(n || '').split(' ')[0]; }
  function num(v){ return v % 1 ? (Math.round(v * 10) / 10).toFixed(1) : String(v); }
  var toastT;
  function say(text){
    var t = document.getElementById('gxToast');
    if(!t){ t = document.createElement('div'); t.id = 'gxToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove('on'); }, 4000);
  }
  function assignment(id){ return D().assign.filter(function(a){ return a.id === id; })[0]; }
  function postButton(n){ return n ? '<button type="button" class="lp-btn sm gold" data-gx="post">Post ' + plural(n, 'grade') + '</button>' : ''; }
  function post(id, n, then){
    T.call('teach_frq_post', { p_class: T.classId, p_assignment: id }).then(function(k){
      if(!k) throw 0;
      return T.loadClass().then(function(){ then(); say(plural(k, 'grade') + ' posted. Students can see ' + (k === 1 ? 'it' : 'them') + ' now.'); });
    }).catch(function(){ then(); say('That did not post. Try again.'); });
  }

  /* ------------------------------------------------------------- grading a free response */
  // One assignment at a time: the question, each answer, and the marks on it (kept here until saved).
  var F = null;
  function load(a){
    var C = T.course(), id = a.spec && a.spec.frq;
    return Promise.all([
      fetch('/' + C.dir + '/assets/frq/' + encodeURIComponent(id) + '.json').then(function(r){ if(!r.ok) throw 0; return r.json(); }),
      T.call('teach_frq_work', { p_assignment: a.id })
    ]).then(function(x){
      if(!Array.isArray(x[1])) throw 0;   // null: the call failed
      var q = x[0], old = F && F.id === a.id ? F : null;
      F = { id: a.id, q: q, w: {}, ui: old ? old.ui : { mode: 'student', list: 'todo', part: 0, ai: false, hide: false, cur: null, zero: null }, ai: old ? old.ai : {} };
      (x[1] || []).forEach(function(w){
        if(!D().byId[w.student]) return;
        var was = old && old.w[w.student], s = w.score || {};
        // Marks not saved yet stay, as long as they are on the same answer.
        if(was && was.dirty && was.at === w.submitted_at){ F.w[w.student] = was; return; }
        var on = {}; q.parts.forEach(function(p){ on[p.label] = p.rubric.map(function(_, k){ return !!(s.points && s.points[p.label] && s.points[p.label][k]); }); });
        F.w[w.student] = { id: w.student, name: D().byId[w.student].name, at: w.submitted_at, answers: w.answers || {}, on: on, comment: s.comment || '',
          marked: w.scored_at ? q.parts.map(function(p){ return p.label; }) : (s.marked || []).slice(), graded: !!w.scored_at, dirty: false };
      });
    });
  }
  function list(){ return Object.keys(F.w).map(function(k){ return F.w[k]; }).sort(function(x, y){ return F.ui.hide ? (x.id < y.id ? -1 : 1) : x.name.localeCompare(y.name); }); }
  function todo(){ return list().filter(function(w){ return !w.graded; }); }
  function graded(){ return list().filter(function(w){ return w.graded; }); }
  function partGot(w, p){ return w.on[p.label].filter(Boolean).length; }
  function got(w){ return F.q.parts.reduce(function(n, p){ return n + partGot(w, p); }, 0); }
  function total(){ return F.q.parts.reduce(function(n, p){ return n + p.rubric.length; }, 0); }
  function label(w){ return F.ui.hide ? 'Student ' + (list().indexOf(w) + 1) : w.name; }
  function lateText(w){ var s = assignment(F.id).st[w.id]; return s && s.late && s.lateDays ? plural(s.lateDays, 'day') + ' late' : ''; }

  /* The question as students saw it, with its course's own styles. They sit in a shadow root so a course stylesheet
     never touches the teacher page. */
  var CSS = { bio: 'bio', chem: 'chem', physics: 'phys', calculus: 'calc', 'calculus-bc': 'calc', statistics: 'stat', 'environmental-science': 'env', psychology: 'psy', precalculus: 'pcalc', macroeconomics: 'mac', microeconomics: 'mic', 'human-geography': 'hug' };
  function shadow(host, html){   // AP® Calculus BC pages wear AB's styles
    var dir = T.course().dir === 'calculus-bc' ? 'calculus' : T.course().dir, c = CSS[dir], root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.innerHTML = '<link rel="stylesheet" href="/assets/theme.css"><link rel="stylesheet" href="/' + dir + '/assets/' + c + '.css"><link rel="stylesheet" href="/' + dir + '/assets/pages/pages.css">' +
      '<style>:host{display:block;color:var(--ink);font:600 15px/1.55 var(--font-ui)}.gxq{padding:0;margin:0;max-width:none;min-height:0}.gxq svg,.gxq img{max-width:100%;height:auto}.gxq section{margin:0 0 14px;padding:0}.gxq h3{margin-top:0}[class*="-gr-labels"],[class*="-gr-help"],[class*="-gr-controls"],.sr-only{display:none}.gxq table{border-collapse:collapse}.gxq p:last-child{margin-bottom:0}</style>' +
      '<div class="gxq ' + c + '-app">' + html + '</div>';
    return root.querySelector('.gxq');
  }
  function questionHtml(){
    var q = F.q, dir = T.course().dir, out = '';
    if(q.intro) out += '<p>' + q.intro + '</p>';
    if(q.scenario) out += '<p>' + q.scenario + '</p>';
    [q.stimulus].concat(q.readings || []).forEach(function(s){ if(s && s.html) out += '<section>' + (s.title ? '<h3>' + s.title + '</h3>' : '') + s.html + '</section>'; });
    return out.replace(/(src|href)="figures\//g, '$1="/' + dir + '/figures/');
  }
  function question(){ return questionHtml() ? '<details class="gx-stim"><summary>Show the question</summary><div></div></details>' : ''; }

  // A drawn part (AP® Macro and Micro): the student's own graph or payoff matrix, read only.
  var libs = null;
  function drawing(host, w, p){
    var dir = T.course().dir, micro = dir === 'microeconomics', raw = w.answers['graph:' + p.label], r = null;
    try{ r = JSON.parse(raw); }catch(e){}
    if(!r) return;
    var files = micro ? ['mic-graph', 'mic-matrix'] : ['mac-graph'];
    libs = libs || Promise.all(files.map(function(f){ return new Promise(function(ok, no){ var s = document.createElement('script'); s.src = '/' + dir + '/assets/' + f + '.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }));
    libs.then(function(){
      var lib = p.type === 'matrix' ? window.ApMicroMatrix : micro ? window.ApMicroGraph : window.ApMacroGraph;
      var box = shadow(host, '<div class="' + (micro ? 'mic' : 'mac') + '-fq-graph"></div>').firstElementChild;
      lib.mount(box, p.type === 'matrix' ? p.matrix : p.graph, { readonly: true }).set(r);
      box.inert = true;
    }).catch(function(){ host.textContent = 'This drawing could not be shown.'; });
  }
  function answer(w, p){
    var t = String(w.answers[p.label] || '').trim(), g = w.answers['graph:' + p.label];
    return '<div class="gx-ans">' + (g ? '<div class="gx-draw" data-draw="' + esc(p.label) + '" data-w="' + esc(w.id) + '"></div>' : '') + (t ? '<p>' + esc(t) + '</p>' : g ? '' : '<p class="gx-no">No answer</p>') + '</div>';
  }
  function points(w, p){
    var ai = F.ui.ai && F.ai[w.id], notes = ai && ai.at === w.at && ai.parts && ai.parts[p.label];
    return '<div class="gx-pts" role="group" aria-label="Points for part ' + esc(p.label) + '">' + p.rubric.map(function(r, k){
      var n = notes && notes[k], on = w.on[p.label][k];
      return '<button type="button" class="gx-pt" aria-pressed="' + on + '" data-gx="pt" data-w="' + esc(w.id) + '" data-p="' + esc(p.label) + '" data-k="' + k + '"><i aria-hidden="true">' + (on ? '✓' : '') + '</i><span>' + r.point +
        (n ? '<small class="gx-ai">' + (n.earned ? 'AI would give this' : 'AI would not give this') + '</small>' : '') + '</span></button>';
    }).join('') + '</div>';
  }
  function gotText(w, p){ return (w.marked.indexOf(p.label) > -1 || partGot(w, p) ? partGot(w, p) : '–') + ' / ' + p.rubric.length; }
  function partHtml(w, p, head){
    return '<section class="gx-part"><div class="gx-q">' + head + '<b class="gx-got">' + gotText(w, p) + '</b></div><div class="gx-two">' + answer(w, p) + points(w, p) + '</div></section>';
  }
  function side(inner){ return '<div class="d5-card gx-side">' + inner + '</div>'; }
  function byStudent(){
    var ui = F.ui, t = todo(), g = graded(), L = ui.list === 'done' ? g : t, w = F.w[ui.cur];
    var tabs = '<div class="gx-f">' + [['todo', 'To grade', t.length], ['done', 'Graded', g.length]].map(function(f){ return '<button type="button" data-gx="list" data-v="' + f[0] + '" aria-pressed="' + (ui.list === f[0]) + '">' + f[1] + ' ' + f[2] + '</button>'; }).join('') + '</div>';
    var names = L.map(function(x){
      return '<button type="button" class="gx-st" data-gx="cur" data-v="' + esc(x.id) + '"' + (x === w ? ' aria-current="true"' : '') + '><b>' + esc(label(x)) + '</b><span>' + (x.graded ? '<b class="tw-sc ' + col(got(x) / total()) + '">' + got(x) + ' / ' + total() + '</b>' : lateText(x) ? '<span class="tw-late">' + lateText(x) + '</span>' : '') + '</span></button>'; }).join('');
    var sd = side(tabs + (names || '<p class="gx-none">' + (ui.list === 'done' ? 'Nothing graded yet.' : 'Nothing left to grade.') + '</p>'));
    if(!w) return '<div class="gx-grid">' + sd + '<div class="d5-card gx-main"><p class="gx-none">' + (Object.keys(F.w).length ? 'Every answer is graded.' : 'No answers yet. They show up here as students turn them in.') + '</p></div></div>';
    var any = w.graded || got(w) > 0;
    return '<div class="gx-grid">' + sd + '<div><div class="d5-card gx-main"><div class="gx-h"><h2>' + esc(label(w)) + '</h2>' + (lateText(w) ? '<span class="tw-late">' + lateText(w) + '</span>' : '') + question() + '</div>' +
      F.q.parts.map(function(p){ return partHtml(w, p, '<b class="gx-l">' + esc(p.label) + '</b><div>' + p.prompt + '</div>'); }).join('') +
      '<label class="gx-c"><span>Comment for ' + (ui.hide ? 'this student' : esc(first(w.name))) + '</span><textarea id="gxComment" rows="2" maxlength="2000" placeholder="Optional">' + esc(w.comment) + '</textarea></label></div>' +
      '<div class="gx-foot"><b class="gx-tot"><span>' + (any ? got(w) : '–') + '</span> / ' + total() + '</b><div>' + (L.length > 1 ? '<button type="button" class="lp-btn sm tm-line" data-gx="back">Back</button>' : '') +
      '<button type="button" class="lp-btn sm gold" data-gx="save">' + (w.graded || t.length < 2 ? 'Save' : 'Save and next') + '</button></div></div></div></div>';
  }
  function left(p){ return todo().filter(function(w){ return w.marked.indexOf(p.label) === -1; }).length; }
  function byPart(){
    var ui = F.ui, ps = F.q.parts, p = ps[ui.part], t = todo();
    var sd = side(ps.map(function(q, i){ var n = left(q); return '<button type="button" class="gx-st" data-gx="part" data-v="' + i + '"' + (i === ui.part ? ' aria-current="true"' : '') + '><b>Part ' + esc(q.label) + '</b><span>' + (n ? n + ' to grade' : '<span class="tw-ok">Done</span>') + '</span></button>'; }).join(''));
    return '<div class="gx-grid">' + sd + '<div><div class="d5-card gx-main"><div class="gx-h"><h2>Part ' + esc(p.label) + '</h2>' + question() + '</div><div class="gx-q gx-q1"><div>' + p.prompt + '</div></div>' +
      (t.length ? t.map(function(w){ return partHtml(w, p, '<b>' + esc(label(w)) + '</b>'); }).join('') : '<p class="gx-none">' + (Object.keys(F.w).length ? 'Every answer is graded.' : 'No answers yet.') + '</p>') + '</div>' +
      (t.length ? '<div class="gx-foot"><b class="gx-tot gx-ts">' + plural(t.length, 'answer') + '</b><div><button type="button" class="lp-btn sm gold" data-gx="savepart">' + (ui.part < ps.length - 1 ? 'Save and go to part ' + esc(ps[ui.part + 1].label) : 'Save part ' + esc(p.label)) + '</button></div></div>' : '') + '</div></div>';
  }
  var aiOn = null;
  function drawGrader(){
    var a = assignment(F.id), ui = F.ui, t = todo().length;
    if(aiOn === null){
      aiOn = T.DEMO;
      if(!T.DEMO) T.integrations().then(function(I){ return I ? I.features() : {}; }).then(function(f){ aiOn = !!f.frqAi; if(aiOn && F && $('#gxApp')){ keepComment(); drawGrader(); } }, function(){});
    }
    if(ui.mode === 'student' && !F.w[ui.cur]){ var L = ui.list === 'done' ? graded() : todo(); ui.cur = L.length ? L[0].id : null; }
    var sw = function(k, text){ return '<label class="gx-sw"><input type="checkbox" data-gxt="' + k + '"' + (ui[k] ? ' checked' : '') + '><i></i>' + text + '</label>'; };
    T.render(T.frame(T.sband({ crumbs: T.crumbs([['Assignments', '#work'], [esc(a.title), '#a/' + a.id], ['Grading']]), issue: T.issue(), title: 'Grading', lede: esc(a.title) + ' &middot; ' + (t ? t + ' to grade' : Object.keys(F.w).length ? 'all graded' : 'nothing turned in yet') }) +
      T.body('<div id="gxApp"><div class="tm-toolbar gx-tb"><div class="tm-views">' + [['student', 'By student'], ['part', 'By question']].map(function(m){ return '<button type="button" class="pp-chip" data-gx="mode" data-v="' + m[0] + '" aria-pressed="' + (ui.mode === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div><div class="gx-r">' +
        sw('hide', 'Hide names') + (aiOn ? sw('ai', 'AI suggestions') : '') + postButton(a.n.topost) + '</div></div>' + (ui.mode === 'part' ? byPart() : byStudent()) + '</div>') + '<div style="height:60px"></div>', T.S.rep.class.course), 'work');
    var det = $('.gx-stim');
    if(det) det.addEventListener('toggle', function(){ if(det.open && !det.lastElementChild.shadowRoot) shadow(det.lastElementChild, questionHtml()); });
    [].forEach.call(document.querySelectorAll('[data-draw]'), function(h){ var lab = h.getAttribute('data-draw'); drawing(h, F.w[h.getAttribute('data-w')], F.q.parts.filter(function(p){ return p.label === lab; })[0]); });
    if(ui.ai) suggest();
  }
  /* AI notes for the answers on screen, one request at a time. A failed one says why once and turns the switch off. */
  var asking = false;
  function suggest(){
    if(asking || !F) return;
    var f = F, want = (f.ui.mode === 'part' ? todo() : [f.w[f.ui.cur]]).filter(function(w){ return w && !(f.ai[w.id] && f.ai[w.id].at === w.at); })[0];
    if(!want) return;
    asking = true;
    (T.DEMO ? T.call('demo_frq_ai', { p_assignment: f.id, p_student: want.id }) : T.integrations().then(function(I){ return I.api('/class/frq/ai', { class: T.classId, assignment: f.id, student: want.id }); })).then(function(r){
      var parts = {}; ((r && r.parts) || []).forEach(function(p){ parts[p.label] = p.points; });
      f.ai[want.id] = { at: want.at, parts: parts };
    }, function(e){ f.ui.ai = false; say((e && e.error) || 'AI suggestions are not available right now.'); }).then(function(){
      asking = false;
      if(F === f && $('#gxApp')){ keepComment(); drawGrader(); }
    });
  }
  function keepComment(){ var c = document.getElementById('gxComment'), w = F && F.w[F.ui.cur]; if(c && w && c.value !== w.comment){ w.comment = c.value; w.dirty = true; } }
  function scoreOf(w, done){ return { points: w.on, got: got(w), of: total(), comment: w.comment.trim(), marked: w.marked, at: w.at, done: done }; }
  // Put a saved score into the class the page already holds, so the gradebook agrees without another download.
  function noteSaved(w){
    w.dirty = false;
    var row = ((T.S.grades && T.S.grades.work) || []).filter(function(x){ return x.a === F.id && x.s === w.id; })[0];
    if(row){ row.graded = w.graded; row.got = got(w); row.of = total(); if(w.graded && D().rules.post === 'now') row.posted = true; }
  }
  function saveOne(w, done){
    return T.call('teach_frq_score', { p_assignment: F.id, p_student: w.id, p_score: scoreOf(w, done) }).then(function(ok){
      if(ok !== true) throw { stale: ok === false };   // null: no connection
      w.graded = done; noteSaved(w);
    });
  }
  function notSaved(name, e){
    if(e && e.stale) say(name + ' turned in a new answer, so this was not saved. Reload to see it.');
    else say('Not saved. Check your connection and try again.');
  }
  var busy = false;
  function save(){
    var w = F.w[F.ui.cur]; if(!w || busy) return;
    keepComment();
    if(!got(w) && F.ui.zero !== w.id && !w.graded){ F.ui.zero = w.id; say('No points ticked. Press again to save 0 / ' + total() + '.'); return; }
    var was = w.graded, before = todo(), at = before.indexOf(w), marked = w.marked, name = label(w), f = F;
    w.marked = F.q.parts.map(function(p){ return p.label; });
    busy = true;
    saveOne(w, true).then(function(){
      T.compute();
      if(F !== f || !$('#gxApp')) return;
      var rest = todo();
      if(!was){ if(rest.length) F.ui.cur = rest[at % rest.length].id; else F.ui.list = 'done'; }
      drawGrader(); if(!was) window.scrollTo(0, 0);
      say(name + ' saved: ' + got(w) + ' / ' + total() + (was || rest.length ? '' : '. That was the last one.'));
    }, function(e){ w.marked = marked; notSaved(name, e); }).then(function(){ busy = false; });
  }
  function savePart(){
    if(busy) return;
    var f = F, ps = F.q.parts, i = F.ui.part, p = ps[i], t = todo();
    var none = t.filter(function(w){ return !partGot(w, p) && w.marked.indexOf(p.label) === -1; }).length;
    if(none && F.ui.zero !== 'part' + i){ F.ui.zero = 'part' + i; say(plural(none, 'answer') + ' with no points ticked. Press again to save as 0.'); return; }
    busy = true; say('Saving…');
    var bad = 0, err = null, who = '';
    // Four at a time: a class of 40 saves in a few seconds without a burst of requests.
    var queue = t.slice(), worker = function(){
      var w = queue.shift(); if(!w) return Promise.resolve();
      var marked = w.marked.slice(); if(w.marked.indexOf(p.label) === -1) w.marked.push(p.label);
      return saveOne(w, w.marked.length >= ps.length).catch(function(e){ w.marked = marked; bad++; err = e; who = label(w); }).then(worker);
    };
    Promise.all([worker(), worker(), worker(), worker()]).then(function(){
      busy = false; T.compute();
      if(F !== f || !$('#gxApp')) return;
      if(!bad){ var open = ps.map(function(q, k){ return k; }).filter(function(k){ return left(ps[k]); }); F.ui.part = i < ps.length - 1 ? i + 1 : open.length ? open[0] : i; }
      F.ui.zero = null; drawGrader(); if(!bad) window.scrollTo(0, 0);
      if(bad === 1) notSaved(who, err); else if(bad) say(bad + ' answers were not saved. Try again.'); else say('Part ' + p.label + ' saved.');
    });
  }
  function grader(id, student){
    var a = assignment(id);
    if(!a || a.kind !== 'frq'){ location.hash = '#work'; return; }
    var at = location.hash;
    T.render(T.frame(T.sband({ crumbs: T.crumbs([['Assignments', '#work'], [esc(a.title), '#a/' + a.id], ['Grading']]), issue: T.issue(), title: 'Grading', lede: esc(a.title) }) + T.body('<div class="d5-card gx-main"><p class="gx-none">Loading the answers&hellip;</p></div>') + '<div style="height:50vh"></div>', T.S.rep.class.course), 'work');
    load(a).then(function(){
      if(location.hash !== at) return;
      var ui = F.ui, w = student && F.w[student];
      if(w){ ui.mode = 'student'; ui.cur = student; ui.list = w.graded ? 'done' : 'todo'; }
      else { ui.list = todo().length ? 'todo' : 'done'; ui.cur = null; }
      drawGrader();
    }).catch(function(){ if(location.hash === at && main()) $('.gx-none', main()).textContent = 'The answers did not load. Check your connection and reload.'; });
  }

  /* ------------------------------------------------------------- gradebook */
  var SORT = 'low', POP = null;
  function shown(a, m){
    var s = a.st[m.id], gr = a.gr[m.id], g = M.grading(a);
    if(!s) return null;
    var x = { late: s.late && s.state === 'done', changed: gr.why === 'changed' || gr.why === 'excused' };
    if(gr.why === 'excused'){ x.t = 'Excused'; x.c = 'e'; }
    else if(s.state === 'missing' && gr.why !== 'changed'){ x.t = 'Missing'; x.c = 'gx-mi'; }
    else if(gr.f != null){ x.t = g.set || a.kind === 'frq' ? num(gr.got) + ' / ' + g.points : Math.round(gr.f * 100) + '%'; x.c = col(gr.f); }
    else if(a.kind === 'frq' && s.state === 'done'){ x.t = 'To grade'; x.c = 'gx-tgc'; }
    else if(s.state === 'done'){ x.t = 'Done'; x.c = 'g'; }
    else if(s.state === 'progress'){ x.t = a.kind === 'mastery' ? Math.round(s.mastery * 100) + '%' : s.answered + ' of ' + s.total; x.c = 'e'; x.going = true; }
    else { x.t = '–'; x.c = 'e'; }
    return x;
  }
  function gradebook(){
    closePop();
    var d = D(), r = d.rules, as = d.assign.filter(function(a){ return a.open; });
    var at = function(a){ return Date.parse(a.due_at || a.opens_at); };
    var cats = r.cats.map(function(c){ return { c: c, as: as.filter(function(a){ return M.gradeCat(a) === c.id; }).sort(function(x, y){ return at(x) - at(y); }) }; }).filter(function(x){ return x.as.length; });
    var f = function(m){ return d.over[m.id].f; }, ms = sorted(f);
    var inner, post = as.reduce(function(n, a){ return n + a.n.topost; }, 0);
    var right = '<a class="lp-btn sm tm-line" href="#settings/grades">Weights</a>' + (ms.length ? '<button class="lp-btn sm tm-line" type="button" data-csv="all">Export CSV</button>' : '') + postButton(post);
    if(!as.length || !ms.length) inner = (ms.length ? '<div class="gx-bt gx-alone">' + tools('gradebook', true) + '</div>' : '') + '<div class="d5-card tm-empty"><p class="d5-lead">Nothing to grade yet</p><p class="d5-mut">Scores appear once students join and you assign work.</p></div>';
    else {
      var head = '<tr><th class="nm" rowspan="2" scope="col">Student</th><th rowspan="2" class="gx-ov" scope="col">Overall</th>' + cats.map(function(x){ return '<th class="gx-cat gx-k-' + x.c.id + '" colspan="' + x.as.length + '" scope="colgroup">' + x.c.name + (r.weighted ? ' &middot; ' + x.c.w + '%' : '') + '</th>'; }).join('') + '</tr><tr>' +
        cats.map(function(x){ return x.as.map(function(a){ return '<th scope="col"><a href="#a/' + a.id + '">' + esc(a.title) + '</a><small>' + [a.required ? '' : 'Optional', a.due_at ? new Date(Date.parse(a.due_at)).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''].filter(Boolean).join(' &middot; ') + '</small>' + (a.n.topost ? '<small class="gx-npn">' + a.n.topost + ' not posted</small>' : '') + '</th>'; }).join(''); }).join('') + '</tr>';
      var any = { late: false, drop: false, ch: false };
      var rows = ms.map(function(m){
        var o = d.over[m.id];
        return '<tr><th class="nm" scope="row"><a href="#s/' + m.id + '">' + esc(m.name) + '</a></th><td class="gx-ov"><b>' + (o.f == null ? '–' : Math.round(o.f * 100) + '%') + '</b>' + (r.letters && o.f != null ? '<span>' + M.letter(r, o.f) + '</span>' : '') + '</td>' +
          cats.map(function(x){ return x.as.map(function(a){
            var v = shown(a, m); if(!v) return '<td></td>';
            var drop = o.drop[a.id], say1 = [v.t]; if(v.late){ any.late = true; say1.push('late'); } if(drop){ any.drop = true; say1.push('dropped'); } if(v.changed){ any.ch = true; say1.push('changed by you'); } if(v.going) say1.push('in progress');
            return '<td><button type="button" class="lvt-c ' + v.c + (drop ? ' gx-drop' : '') + (v.changed ? ' gx-ch' : '') + (v.late ? ' gx-late' : '') + '" data-gx="cell" data-a="' + a.id + '" data-m="' + m.id + '" aria-label="' + esc(m.name + ', ' + a.title + ': ' + say1.join(', ')) + '">' + v.t + '</button></td>'; }).join(''); }).join('') + '</tr>'; }).join('');
      rows += '<tr class="gx-avg"><th class="nm" scope="row">Class average</th><td class="gx-ov"><b>' + mean(ms.map(f)) + '</b></td>' + cats.map(function(x){ return x.as.map(function(a){ return '<td>' + mean(a.who.map(function(m){ return a.gr[m.id].f; })) + '</td>'; }).join(''); }).join('') + '</tr>';
      inner = '<div class="d5-card gx-book"><div class="gx-bt"><p class="gx-key">' + (any.late ? '<span><i class="gx-dot"></i>Late</span>' : '') + (any.drop ? '<span><s>6 / 10</s> Dropped</span>' : '') + (any.ch ? '<span><i class="gx-ring"></i>Changed by you</span>' : '') + '</p>' +
        tools('gradebook') + '</div>' +
        '<div class="lvt-gb" tabindex="0" role="region" aria-label="Gradebook"><table><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div></div>';
    }
    show('gxBook', right, inner);
  }
  function show(id, right, inner){   // a redraw of the same view keeps where the table was scrolled to
    var sc = $('#' + id + ' .lvt-gb'), x0 = sc ? sc.scrollLeft : 0;
    T.render(T.frame(T.studentsFrame('gradebook', right, '<div id="' + id + '">' + inner + '</div>'), T.S.rep.class.course), 'students');
    if(x0 && (sc = $('#' + id + ' .lvt-gb'))) sc.scrollLeft = x0;
  }
  function sorted(f){
    return D().members.slice().sort(function(x, y){
      if(SORT !== 'name'){ var a = f(x), b = f(y); if(a == null || b == null){ if(a !== b) return a == null ? 1 : -1; } else if(a !== b) return SORT === 'low' ? a - b : b - a; }
      return x.name.localeCompare(y.name); });
  }
  function mean(xs){ xs = xs.filter(function(v){ return v != null; }); return xs.length ? Math.round(xs.reduce(function(x, y){ return x + y; }, 0) / xs.length * 100) + '%' : '–'; }
  function tools(on, alone){
    return '<div class="gx-tools"><div class="d5-seg" role="group" aria-label="Show">' + [['gradebook', 'Scores'], ['mastery', 'Mastery']].map(function(o){ return '<button type="button" data-gx="view" data-v="' + o[0] + '" aria-pressed="' + (o[0] === on) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      (alone ? '' : '<label>Sort <select class="lv-in" id="gxSort">' + [['low', 'Lowest first'], ['high', 'Highest first'], ['name', 'Name']].map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === SORT ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>') + '</div>';
  }

  /* ------------------------------------------------------------- mastery */
  /* The numbers are the ones on the class home and student pages (class-model.js). OPEN: the unit shown by topic. */
  var OPEN;
  function masteryData(){
    var d = D(), topics = T.S.cur.topics.filter(function(t){ return t.built !== false; }), seen = {}, by = {};
    d.members.forEach(function(m){ Object.keys(m.tm).forEach(function(t){ if(m.tm[t].answered) seen[t] = true; }); });
    d.order.forEach(function(u){ by[u] = topics.filter(function(t){ return t.unit === u; }); });
    var tried = function(m, u){ return by[u].some(function(t){ return m.tm[t.id] && m.tm[t.id].answered; }); };
    return {
      by: by, seen: seen,
      // Units the class has reached, and any other somebody has practiced.
      units: d.order.filter(function(u, i){ return i <= d.curIdx || by[u].some(function(t){ return seen[t.id]; }); }),
      unit: function(m, u){ return tried(m, u) ? m.um[u] : null; },
      topic: function(m, t){ var x = m.tm[t]; return x && x.answered ? x.value : null; },
      all: function(m){ return d.order.some(function(u){ return tried(m, u); }) ? m.overall : null; }
    };
  }
  function mastery(){
    closePop();
    var d = D(), x = masteryData(), ms = sorted(x.all), any = ms.some(function(m){ return x.all(m) != null; });
    if(OPEN === undefined || (OPEN && x.units.indexOf(OPEN) === -1)) OPEN = d.current;
    var right = any ? '<button class="lp-btn sm tm-line" type="button" data-csv="mastery">Export CSV</button>' : '', inner;
    if(!any) inner = (ms.length ? '<div class="gx-bt gx-alone">' + tools('mastery', true) + '</div>' : '') + '<div class="d5-card tm-empty"><p class="d5-lead">No practice yet</p><p class="d5-mut">Mastery appears once students answer questions, assigned or on their own.</p></div>';
    else {
      var cols = [], groups = [], word = T.course().unitWord || 'Unit';
      x.units.forEach(function(u){
        var name = esc(T.unitName(u)), full = (d.unitsById[u] || {}).title || '';
        if(u !== OPEN){
          var i = d.order.indexOf(u), g = d.curIdx < 0 ? word + 's' : i < d.curIdx ? word + 's done' : i === d.curIdx ? 'Now' : 'Later ' + word.toLowerCase() + 's', last = groups[groups.length - 1];
          if(last && last.t === g) last.n++; else groups.push({ t: g, n: 1, edge: true });
          cols.push({ edge: !last || last.t !== g, f: function(m){ return x.unit(m, u); },
            h: '<button type="button" class="gx-uh" data-gx="unit" data-v="' + esc(u) + '" title="' + esc(full) + '" aria-label="' + esc(T.unitName(u) + (full && full !== T.unitName(u) ? ', ' + full : '')) + ': show its topics">' + name + '</button>' });
          return;
        }
        var ts = x.by[u].filter(function(t){ return x.seen[t.id]; }), rest = x.by[u].length - ts.length;
        groups.push({ t: name + (u === d.current ? ' &middot; now' : '') + ', by topic', n: ts.length + 1, open: true, rest: rest ? plural(rest, 'topic') + ' not started' : '' });
        cols.push({ edge: true, so: true, h: 'Whole ' + word.toLowerCase(), f: function(m){ return x.unit(m, u); } });
        ts.forEach(function(t){ cols.push({ f: function(m){ return x.topic(m, t.id); }, h: '<a href="#topic/' + esc(t.id) + '" title="' + esc(T.topicName(t.id)) + '"><span>' + esc(T.topicName(t.id)) + '</span></a>' }); });
      });
      var cell = function(v){ return '<span class="lvt-c ' + (v == null ? 'e' : col(v)) + '">' + (v == null ? '–' : Math.round(v * 100) + '%') + '</span>'; };
      var cls = function(c){ return (c.edge ? ' gx-edge' : '') + (c.so ? ' gx-so' : ''); };
      var head = '<tr><th class="nm" rowspan="2" scope="col">Student</th><th rowspan="2" class="gx-ov" scope="col">Overall</th>' + groups.map(function(g){
          return '<th class="gx-ug gx-edge" colspan="' + g.n + '" scope="colgroup"><div>' + g.t + (g.open ? ' <button type="button" data-gx="unit" data-v="">Fold</button>' : '') + (g.rest ? ' <small>' + g.rest + '</small>' : '') + '</div></th>'; }).join('') + '</tr><tr>' +
        cols.map(function(c){ return '<th class="gx-mh' + cls(c) + '" scope="col">' + c.h + '</th>'; }).join('') + '</tr>';
      var rows = ms.map(function(m){
        return '<tr><th class="nm" scope="row"><a href="#s/' + m.id + '">' + esc(m.name) + '</a></th><td class="gx-ov">' + cell(x.all(m)) + '</td>' + cols.map(function(c){ return '<td class="' + cls(c).trim() + '">' + cell(c.f(m)) + '</td>'; }).join('') + '</tr>'; }).join('');
      rows += '<tr class="gx-avg"><th class="nm" scope="row">Class average</th><td class="gx-ov"><b>' + mean(ms.map(x.all)) + '</b></td>' + cols.map(function(c){ return '<td class="' + cls(c).trim() + '">' + mean(ms.map(c.f)) + '</td>'; }).join('') + '</tr>';
      inner = '<div class="d5-card gx-book gx-mast"><div class="gx-bt"><p class="gx-key"><span><i class="gx-sq lvt-c g"></i>80+</span><span><i class="gx-sq lvt-c y"></i>60 to 79</span><span><i class="gx-sq lvt-c r"></i>Under 60</span><span>– Not practiced yet</span></p>' + tools('mastery') + '</div>' +
        '<p class="gx-note">What each student can do now, from all their practice, not just assignments.</p>' +
        '<div class="lvt-gb" tabindex="0" role="region" aria-label="Mastery"><table><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div></div>';
    }
    show('gxMast', right, inner);
  }
  // Every unit anyone has practiced, each followed by its topics: what the Mastery view's Export CSV saves.
  function masteryRows(){
    var x = masteryData(), cols = [], n = function(v){ return v == null ? '' : Math.round(v * 100); };
    x.units.forEach(function(u){
      var full = (D().unitsById[u] || {}).title, name = T.unitName(u);
      cols.push({ h: name + (full && full !== name ? ' ' + full : ''), f: function(m){ return x.unit(m, u); } });
      x.by[u].forEach(function(t){ if(x.seen[t.id]) cols.push({ h: T.topicName(t.id), f: function(m){ return x.topic(m, t.id); } }); });
    });
    return [['Student', 'Overall mastery'].concat(cols.map(function(c){ return c.h; }))].concat(D().members.map(function(m){ return [m.name, n(x.all(m))].concat(cols.map(function(c){ return n(c.f(m)); })); }));
  }
  function canTry(a){ return a.kind === 'exam' || (a.kind === 'practice' && M.isAp(T.S.rep.class.course)); }
  function closePop(focus){ if(!POP) return; var b = POP.btn; POP.el.remove(); POP = null; if(focus && b.isConnected) b.focus(); }
  function openPop(btn){
    var same = POP && POP.btn === btn; closePop(); if(same) return;
    var a = assignment(btn.getAttribute('data-a')), m = D().byId[btn.getAttribute('data-m')], gr = a.gr[m.id], ch = a.ch[m.id] || {}, w = a.wk[m.id], g = M.grading(a);
    var el = document.createElement('div'); el.className = 'gx-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', m.name + ', ' + a.title);
    el.innerHTML = '<b>' + esc(m.name) + '</b><small>' + esc(a.title) + '</small><form data-f="grade"><input class="lv-in" type="number" inputmode="decimal" min="0" max="' + g.points + '" step="any" required aria-label="Grade out of ' + g.points + '" value="' + (gr.f != null ? gr.got : '') + '"><span>/ ' + g.points + '</span><button class="lp-btn sm gold" type="submit">Save</button></form>' +
      (gr.why === 'changed' || gr.why === 'excused' ? '<button type="button" data-do="undo">Undo your change</button>' : '') + (gr.why !== 'excused' ? '<button type="button" data-do="excuse">Excuse</button>' : '') +
      '<button type="button" data-do="time">' + (ch.due_at ? 'More time until ' + day(Date.parse(ch.due_at)) : 'Give more time') + '</button>' +
      '<form data-f="time" hidden><input class="lv-in" type="date" required aria-label="New due date"><button class="lp-btn sm gold" type="submit">Save</button></form>' + (ch.due_at ? '<button type="button" data-do="untime">Take the extra time back</button>' : '') +
      // One more try for this student (exams, and practice on the AP® courses where the class runner keeps each try).
      (canTry(a) ? '<button type="button" data-do="try">' + (ch.tries ? 'Give another try (' + plural(ch.tries, 'extra try', 'extra tries') + ' so far)' : 'Give another try') + '</button>' + (ch.tries ? '<button type="button" data-do="untry">Take the extra tries back</button>' : '') : '') +
      (w ? '<button type="button" data-do="open">' + (w.graded ? 'Open the answer' : 'Grade the answer') + '</button>' : '') + '<p class="lv-msg is-bad" role="alert" hidden></p>';
    document.body.appendChild(el); POP = { el: el, btn: btn };
    var place = function(){
      var r = btn.getBoundingClientRect(), top = r.bottom + 6, W = document.documentElement.clientWidth, foot = W <= 640 ? 84 : 10;
      if(top + el.offsetHeight > innerHeight - foot && r.top - el.offsetHeight - 6 > 70) top = r.top - el.offsetHeight - 6;
      el.style.top = (top + scrollY) + 'px'; el.style.left = Math.max(10, Math.min(r.left + r.width / 2 - el.offsetWidth / 2, W - el.offsetWidth - 10)) + 'px';
    };
    place(); $('input', el).focus({ preventScroll: true });
    var change = function(patch, text){
      T.call('teach_grade_set', { p_assignment: a.id, p_student: m.id, p_patch: patch }).then(function(ok){
        if(ok !== true) throw 0;
        var G = T.S.grades = T.S.grades || {}, L = G.changes = G.changes || [], row = L.filter(function(x){ return x.a === a.id && x.s === m.id; })[0];
        if(!row) L.push(row = { a: a.id, s: m.id, f: null, excused: false, due_at: null });
        if('f' in patch){ row.f = patch.f; if(patch.f != null) row.excused = false; }
        if('excused' in patch){ row.excused = patch.excused; if(patch.excused) row.f = null; }
        if('due_at' in patch) row.due_at = patch.due_at;
        if('tries' in patch) row.tries = patch.tries;
        T.compute(); gradebook(); say(text);
        var b = $('[data-a="' + a.id + '"][data-m="' + m.id + '"]'); if(b) b.focus({ preventScroll: true });
      }).catch(function(){ var p = $('.lv-msg', el); p.hidden = false; p.textContent = 'Not saved. Try again.'; });
    };
    el.addEventListener('submit', function(e){
      e.preventDefault();
      if(e.target.getAttribute('data-f') === 'time'){
        var v = $('[type="date"]', el).value.split('-'), due = new Date(+v[0], v[1] - 1, +v[2], 23, 59);
        if(isNaN(due)) return;
        change({ due_at: due.toISOString() }, first(m.name) + ' has until ' + day(due.getTime()) + '.'); return;
      }
      var n = Math.max(0, Math.min(g.points, parseFloat($('input', el).value))); if(isNaN(n)) return;
      change({ f: n / g.points }, first(m.name) + ' now has ' + num(n) + ' / ' + g.points + '.');
    });
    el.addEventListener('click', function(e){
      var t = e.target.closest('[data-do]'), k = t && t.getAttribute('data-do'); if(!k) return;
      if(k === 'undo') change({ f: null, excused: false }, 'Your change is undone.');
      else if(k === 'excuse') change({ excused: true }, first(m.name) + ' is excused. It no longer counts.');
      else if(k === 'untime') change({ due_at: null }, 'The due date is back to the class’s.');
      else if(k === 'try') change({ tries: Math.min(10, (ch.tries | 0) + 1) }, first(m.name) + ' can take it ' + plural(Math.min(10, (ch.tries | 0) + 1), 'more time', 'more times') + '.');
      else if(k === 'untry') change({ tries: 0 }, first(m.name) + ' has the class’s tries again.');
      else if(k === 'open'){ closePop(); location.hash = '#grade/' + a.id + '/' + m.id; }
      else if(k === 'time'){
        var f = $('[data-f="time"]', el), inp = $('[type="date"]', f), d = new Date(Math.max(Date.now(), ch.due_at ? Date.parse(ch.due_at) : Date.parse(a.due_at) || 0) + (ch.due_at ? 0 : 2 * DAY)), iso = function(x){ return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); };
        f.hidden = false; t.hidden = true; inp.min = iso(new Date()); inp.value = iso(d); place(); inp.focus({ preventScroll: true });
      }
    });
  }

  /* ------------------------------------------------------------- Settings > Grades */
  var R = null, rT = 0;
  function raw(r){ var c = {}; r.cats.forEach(function(x){ c[x.id] = { w: x.w, d: x.d }; }); return { weighted: r.weighted, letters: r.letters, cut: r.cut, post: r.post, late: r.late, missing: r.missing, cats: c }; }
  function problem(r){
    var sum = r.cats.reduce(function(n, c){ return n + c.w; }, 0);
    if(r.weighted && sum !== 100) return 'sum';
    if(r.letters && r.cut.some(function(v, i){ return i && v >= r.cut[i - 1]; })) return 'cut';
    return '';
  }
  function status(text, bad){ var m = document.getElementById('gxSaved'); if(m){ m.textContent = text; m.className = 'lv-msg' + (bad ? ' is-bad' : ''); } }
  function saveRules(){
    clearTimeout(rT);
    var sum = R.cats.reduce(function(n, c){ return n + c.w; }, 0), el = document.getElementById('gxSum'), p = problem(R);
    if(el){ el.className = 'gx-sum ' + (sum === 100 ? 'ok' : 'bad'); el.textContent = sum === 100 ? 'Total 100%' : 'Total ' + sum + '%. Weights need to add up to 100.'; }
    if(p){ status(p === 'cut' ? 'Not saved. Each letter needs a lower percent than the one before it.' : 'Not saved yet.', true); return; }
    status('Saving…');
    var out = raw(R);
    rT = setTimeout(function(){
      T.call('teach_update_class', { p_class: T.classId, p_patch: { grade_rules: out } }).then(function(ok){
        if(!ok) throw 0;
        T.S.grades = T.S.grades || {}; var was = D().rules.post; T.S.grades.rules = out;
        if(out.post === 'now' && was !== 'now') (T.S.grades.work || []).forEach(function(w){ if(w.graded) w.posted = true; });
        T.compute(); status('Saved.');
      }).catch(function(){ status('Not saved. Check your connection and change it again.', true); });
    }, 500);
  }
  function settings(box){
    if(!box) return;
    if(!R || !$('.gx-set')) R = M.gradeRules((T.S.grades || {}).rules, T.S.rep.class.course);
    var r = R, n = {}, sum = r.cats.reduce(function(a, c){ return a + c.w; }, 0), what = { hw: 'Practice, review and mastery', test: 'Practice exams', frq: 'AP® style questions' };
    D().assign.forEach(function(a){ if(a.required){ var c = M.gradeCat(a); n[c] = (n[c] || 0) + 1; } });
    var seg = function(k, name, os){ return '<div class="gx-o" role="group" aria-label="' + name + '"><h2>' + name + '</h2><div class="pp-ctl"><div class="pp-chips">' + os.map(function(o){ return '<button type="button" class="pp-chip" data-gx="rule" data-k="' + k + '" data-v="' + o[0] + '" aria-pressed="' + (String(r[k]) === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div></div>'; };
    var sel = function(k, name, os){ if(!os.some(function(o){ return String(o[0]) === String(r[k]); })) os.push([r[k], r[k] + '% off per day']); return '<div class="gx-o"><h2 id="gxL' + k + '">' + name + '</h2><select class="lv-in" data-gxr="' + k + '" aria-labelledby="gxL' + k + '">' + os.map(function(o){ return '<option value="' + o[0] + '"' + (String(o[0]) === String(r[k]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>'; };
    box.innerHTML = '<section class="d5-card gx-set">' + seg('weighted', 'Overall grade', [['true', 'Weighted'], ['false', 'Total points']]) +
      '<div class="gx-cats"><div class="gx-cr gx-ch0"><span>Category</span><span>' + (r.weighted ? 'Weight' : '') + '</span><span>Drop lowest</span></div>' + r.cats.map(function(c, i){
        return '<div class="gx-cr"><span class="gx-cn"><i class="gx-b-' + c.id + '"></i><span><b>' + c.name + '</b><small>' + what[c.id] + ' &middot; ' + (n[c.id] || 0) + '</small></span></span><span>' + (r.weighted ? '<span class="gx-w"><input class="lv-in" type="number" min="0" max="100" inputmode="numeric" data-gxw="' + i + '" value="' + c.w + '" aria-label="' + c.name + ' weight, percent">%</span>' : '') + '</span>' +
          '<span><select class="lv-in" data-gxd="' + i + '" aria-label="Drop lowest in ' + c.name + '">' + [0, 1, 2, 3].map(function(d){ return '<option value="' + d + '"' + (c.d === d ? ' selected' : '') + '>' + (d || 'None') + '</option>'; }).join('') + '</select></span></div>'; }).join('') +
        (r.weighted ? '<p class="gx-sum ' + (sum === 100 ? 'ok' : 'bad') + '" id="gxSum" role="status">' + (sum === 100 ? 'Total 100%' : 'Total ' + sum + '%. Weights need to add up to 100.') + '</p>' : '') + '</div>' +
      seg('letters', 'Letter grades', [['true', 'On'], ['false', 'Off']]) + (r.letters ? '<div class="gx-cut">' + 'ABCD'.split('').map(function(k, i){ return '<label><b>' + k + '</b><input class="lv-in" type="number" min="0" max="100" inputmode="numeric" data-gxc="' + i + '" value="' + r.cut[i] + '" aria-label="' + k + ' starts at, percent">% and up</label>'; }).join('') + '</div>' : '') +
      (r.cats.some(function(c){ return c.id === 'frq'; }) ? seg('post', 'Students see free response grades', [['now', 'Right away'], ['post', 'When I post them']]) : '') +
      sel('late', 'Late work', [[0, 'No penalty'], [10, '10% off per day'], [20, '20% off per day']]) + sel('missing', 'Missing work', [['zero', 'Counts as 0'], ['blank', 'Left out']]) +
      '<p class="gx-fine">Late and missing rules apply to new assignments. You can change them on any assignment.</p><p class="lv-msg" id="gxSaved" role="status" aria-live="polite"></p></section>';
  }

  /* ------------------------------------------------------------- clicks and changes */
  document.addEventListener('click', function(e){
    if(POP && !POP.el.contains(e.target) && !(e.target.closest && e.target.closest('[data-gx="cell"]'))) closePop();
    var t = e.target.closest && e.target.closest('[data-gx]'); if(!t || t.disabled) return;
    var k = t.getAttribute('data-gx'), v = t.getAttribute('data-v');
    if(k === 'cell'){ openPop(t); return; }
    if(k === 'view'){ if(location.hash !== '#students/' + v){ location.hash = '#students/' + v; } return; }
    if(k === 'unit'){ var was = OPEN; OPEN = v || null; mastery(); var h = v ? $('.gx-ug button') : $('.gx-uh[data-v="' + was + '"]'); if(h) h.focus({ preventScroll: true }); return; }
    if(k === 'rule'){ var key = t.getAttribute('data-k'); R[key] = v === 'true' ? true : v === 'false' ? false : v; settings(t.closest('#lvtGrades')); saveRules(); return; }
    if(k === 'post'){ t.disabled = true; if($('#gxBook')) post(null, 0, gradebook); else { keepComment(); post(F.id, 0, drawGrader); } return; }
    if(!F) return;
    var ui = F.ui; keepComment();
    if(k === 'mode'){ ui.mode = v; ui.zero = null; drawGrader(); }
    else if(k === 'list'){ ui.list = v; ui.cur = null; drawGrader(); }
    else if(k === 'cur'){ ui.cur = v; ui.zero = null; drawGrader(); }
    else if(k === 'part'){ ui.part = +v; ui.zero = null; drawGrader(); }
    else if(k === 'back'){ var L = ui.list === 'done' ? graded() : todo(), i = L.indexOf(F.w[ui.cur]); ui.cur = L[(i - 1 + L.length) % L.length].id; drawGrader(); window.scrollTo(0, 0); }
    else if(k === 'save') save();
    else if(k === 'savepart') savePart();
    else if(k === 'pt'){
      // Only this point and the totals change, so a long page of answers does not redraw on every tick.
      var w = F.w[t.getAttribute('data-w')], lab = t.getAttribute('data-p'), i2 = +t.getAttribute('data-k'), p = F.q.parts.filter(function(x){ return x.label === lab; })[0];
      var on = w.on[lab][i2] = !w.on[lab][i2]; w.dirty = true; ui.zero = null;
      t.setAttribute('aria-pressed', on); t.querySelector('i').textContent = on ? '✓' : '';
      t.closest('.gx-part').querySelector('.gx-got').textContent = gotText(w, p);
      var tot = $('.gx-tot span'); if(tot && ui.mode === 'student') tot.textContent = w.graded || got(w) ? got(w) : '–';
    }
  });
  document.addEventListener('change', function(e){
    var t = e.target, g = function(a){ return t.getAttribute && t.getAttribute(a); };
    if(t.id === 'gxSort'){ SORT = t.value; if($('#gxMast')) mastery(); else gradebook(); var so = $('#gxSort'); if(so) so.focus({ preventScroll: true }); }
    else if(g('data-gxt') && F){ keepComment(); F.ui[g('data-gxt')] = t.checked; drawGrader(); }
    else if(g('data-gxd') != null){ R.cats[+g('data-gxd')].d = +t.value; saveRules(); }
    else if(g('data-gxr')){ R[g('data-gxr')] = g('data-gxr') === 'late' ? +t.value : t.value; saveRules(); }
  });
  document.addEventListener('input', function(e){
    var t = e.target, g = function(a){ return t.getAttribute && t.getAttribute(a); }, v = Math.max(0, Math.min(100, parseFloat(t.value) || 0));
    if(g('data-gxw') != null){ R.cats[+g('data-gxw')].w = v; saveRules(); }
    else if(g('data-gxc') != null){ R.cut[+g('data-gxc')] = v; saveRules(); }
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closePop(true); });
  window.addEventListener('hashchange', function(){ if(F) keepComment(); closePop(); });
  window.addEventListener('beforeunload', function(e){
    if(T.DEMO || !F) return;
    keepComment();
    if(Object.keys(F.w).some(function(k){ return F.w[k].dirty; })){ e.preventDefault(); e.returnValue = ''; }
  });

  return { grader: grader, gradebook: gradebook, mastery: mastery, masteryRows: masteryRows, settings: settings };
};
