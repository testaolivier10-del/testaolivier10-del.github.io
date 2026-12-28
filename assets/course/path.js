/* The guided study path (docs/guided-path.md), for every course.

   Loaded by assets/site-chrome.js (mountPath) on a course's home (which is the
   path since course redesign r4: the side column and the unit sections that
   scripts/lib/r3-home.mjs paints first), its lesson and notes pages and its
   textbook, with assets/course/path.css. path.html redirects to the home. Reads
   assets/path/<course>.json (scripts/build-paths.mjs) and the course's own
   progress; keeps its own answers in <course>_path_v1 on this device:

     { v:1, mode:'self'|'class'|'cram', anchor, covered:{id:1}, done:{id:1}, dl:'exam'|'date'|'none',
       cram:{ kind:'test'|'exam', topics:[], date }, seen, ack:{} }

   A topic counts as done when the course has it as done (lesson finished;
   ochem also notes read) or the student marked it done here. Nothing here
   locks anything: every stop links to pages that are open as they always were. */
(function(){
  'use strict';
  if(window.LevlPath) return;
  var KEY = document.body && document.body.getAttribute('data-course');
  if(!KEY) return;
  var SK = KEY + '_path_v1', D = null, T = [], U = [], BY = {}, S = null;

  /* ---------- small helpers ---------- */
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function parse(k){ try{ return JSON.parse(localStorage.getItem(k) || 'null'); }catch(e){ return null; } }
  function abs(rel){ if(!rel) return ''; try{ return new URL(rel, location.origin + '/' + D.dir + '/').pathname; }catch(e){ return rel; } }
  function home(){ return abs('./'); }
  function track(name, data){ try{ if(window.LevlAnalytics) window.LevlAnalytics.event(name, Object.assign({ course: KEY }, data || {})); }catch(e){} }
  function today(){ var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function isoIn(n){ var d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function daysTo(iso){ if(!iso || typeof iso !== 'string') return null; var p = iso.split('-').map(Number), t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(p[0], p[1] - 1, p[2]) - t) / 864e5); }
  function niceDate(iso){ var p = iso.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function lower(s){ return String(s); }
  function sm(icon, n){ return icon.replace(/width="\d+" height="\d+"/, 'width="' + n + '" height="' + n + '"'); }

  var ICON = {
    check: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 21H20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    review: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M13 2.5L4.5 14H11l-1 7.5L19.5 10H13z" fill="currentColor"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    mix: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 7h4l8 10h4M4 17h4l2.5-3M14 10l2-3h4M17 4l3 3-3 3M17 14l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
    flag: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    self: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 19l5-5 4 4 7-8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cls: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 9l9-5 9 5-9 5zM7 11.5V16c0 1.5 2.5 3 5 3s5-1.5 5-3v-4.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/></svg>',
    pen: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>'
  };

  /* ---------- state ---------- */
  function blank(){ return { v: 1, mode: null, anchor: null, covered: {}, done: {}, dl: 'none', cram: { kind: 'test', topics: [], date: '' }, seen: 0, ack: {}, made: null, base: null, wk: null, hrs: '', style: '', exams: [] }; }
  function load(){ var s = parse(SK); if(!s || s.v !== 1) return blank(); var b = blank(); for(var k in b) if(!(k in s)) s[k] = b[k]; if(s.anchor && !BY[s.anchor]) s.anchor = null; if(s.mode === 'class') s.mode = 'self'; return s; }
  function save(){ try{ localStorage.setItem(SK, JSON.stringify(S)); }catch(e){} }

  /* The exam date is shared with the Dashboard's countdown (assets/exam-date.js). */
  var EXAM_KEY = KEY + '_exam_date';
  // The path follows the student to every device (owner 2026-12-09): the account syncs it like any course key (done
  // and covered merge topic by topic, assets/account.js).
  try{ if(window.StudyHubAccount && window.StudyHubAccount.registerNamespace) window.StudyHubAccount.registerNamespace(KEY + '_path', [SK, EXAM_KEY]); }catch(e){}
  function signedIn(){ try{ var A = window.StudyHubAccount; return !!(A && (A.user() || (A.pendingUserId && A.pendingUserId()))); }catch(e){ return false; } }
  function examDate(){ var v = null; try{ v = localStorage.getItem(EXAM_KEY); }catch(e){} if(/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return v; if(v === null && D.exam && D.exam.date && daysTo(D.exam.date) >= 0) return D.exam.date; return null; }
  function setExamDate(v){ try{ if(v) localStorage.setItem(EXAM_KEY, v); }catch(e){} }

  /* ---------- the course's own progress ---------- */
  var PROG = null;
  function readProgress(){
    if(D.kind === 'ap' || D.kind === 'anp'){ var p = parse(D.progress) || {}; PROG = { lessons: p.lessons || {}, q: p.q || {} }; }
    else if(D.kind === 'ochem'){ PROG = { op: parse('ochem_progress') || {}, read: parse('ochem_textbook_read') || {}, q: parse('ochem_pq_v1') || {} }; }
    else { PROG = { nl: parse('nremt_lessons_v1') || {}, q: parse('nremt_pq_v1') || {} }; }
  }
  function courseDone(id){
    if(D.kind === 'ap' || D.kind === 'anp') return !!PROG.lessons[id];
    if(D.kind === 'ochem') return !!((PROG.op[id] && PROG.op[id].completed) || PROG.read[id]);
    // NREMT: a chapter is done once one of its interactive lessons is finished (nremt_lessons_v1).
    var t = BY[id]; return !!(t && (t.lessons || []).some(function(l){ return PROG.nl[l]; }));
  }
  function lessonDone(t){ return courseDone(t.id); }
  /* Percent right by each question's latest answer. (r.seen is when it was answered, not a count.) */
  var ACC = null;
  function acc(id){
    if(!ACC){ ACC = {}; var q = PROG.q; for(var k in q){ var r = q[k]; if(!r || !r.t || !(r.n > 0 || r.seen)) continue; [r.t].concat(r.ch || []).forEach(function(key){ var a = ACC[key] || (ACC[key] = [0, 0]); a[0] += r.right ? 1 : 0; a[1]++; }); } }
    var x = merged(ACC, id, function(a, b){ return [a[0] + b[0], a[1] + b[1]]; }); return x && x[1] >= 3 ? Math.round(100 * x[0] / x[1]) : null;
  }
  /* Mastery (owner 2026-12-08, docs/guided-path.md): every question answered on a topic anywhere, by its latest
     answer, harder questions weighing more. Not a test grade: get the questions right now and it reaches 100%, miss
     them later and it drops. Full credit needs 6 or more questions, and 100% needs right answers on 2 separate days. */
  var MAS = null;
  function mastery(id){
    if(!MAS){ MAS = {}; var q = PROG.q; for(var k in q){ var r = q[k]; if(!r || !r.t || !(r.n > 0 || r.seen)) continue; [r.t].concat(r.ch || []).forEach(function(key){ var a = MAS[key] || (MAS[key] = { w: 0, s: 0, n: 0, lo: Infinity, hi: 0 }), w = r.d >= 3 ? 1.2 : r.d <= 1 ? 0.8 : 1; a.w += w; a.s += w * (r.right ? 1 : 0); a.n++; if(r.seen){ a.lo = Math.min(a.lo, r.seen); a.hi = Math.max(a.hi, r.seen); } }); } }
    var x = merged(MAS, id, function(a, b){ return { w: a.w + b.w, s: a.s + b.s, n: a.n + b.n, lo: Math.min(a.lo, b.lo), hi: Math.max(a.hi, b.hi) }; }); if(!x || x.n < 3) return null;
    var m = (x.s / x.w) * (0.6 + 0.4 * Math.min(1, x.n / 6));
    if(x.hi - x.lo < 20 * 36e5) m = Math.min(m, 0.9);
    return Math.round(100 * m);
  }
  function asked(id){ var n = 0, q = PROG.q || {}, ks = keysOf(id); for(var k in q) if(q[k] && (ks.indexOf(q[k].t) > -1 || ks.indexOf(q[k].ch) > -1)) n++; return n; }
  /* Every course keeps a score per path topic (owner 2026-12-13): AP® and A&P in their progress, NREMT and Org Chem
     in <course>_pq_v1 { qid: { t, right, seen, d, n } }, written as each question is answered. NREMT questions carry a
     question topic, not a chapter, so a chapter's score is its question topics' (NR_TOPIC). */
  function keysOf(id){ if(D.kind !== 'nremt') return [id]; var t = BY[id]; return t ? NR_TOPIC[+t.n] || [] : []; }
  function merged(M, id, add){ var out = null; keysOf(id).forEach(function(k){ if(M[k]) out = out ? add(out, M[k]) : M[k]; }); return out; }
  function tier(m){ return m >= 80 ? ['#2E8B57', 'Strong'] : m >= 55 ? ['#D99A0B', 'Okay'] : ['#D9534F', 'Needs work']; }
  function isF(id){ return !!(S.done[id] || S.covered[id] || courseDone(id)); }
  function hasPass(){ try{ return !!(window.LevlPremium && window.LevlPremium.has(KEY)); }catch(e){ return false; } }

  /* ---------- pages for a topic ---------- */
  function practiceUrl(t){ if(!D.practice) return ''; return abs(D.practice) + (D.kind === 'nremt' ? '' : '?topic=' + encodeURIComponent(t.id)); }
  /* The Read | Interactive choice (assets/course/read-toggle.js, levl_book_mode_<dir>): a student who chose Read
     goes to the topic in the textbook, everyone else to the lesson when it is open to them, else the notes. */
  function readMode(){ var m = parse('levl_book_mode_' + D.dir); return !!(m && m.mode === 'read'); }
  function bookUrl(t){ return D.kind === 'nremt' ? abs('study-notes.html') + '#chapter-' + t.n : abs('learn.html') + '#' + encodeURIComponent(t.id); }
  function startUrl(t){ if(S && S.style === 'q' && D.practice && (D.kind === 'ap' || D.kind === 'anp') && !isF(t.id) && !asked(t.id)) return practiceUrl(t); if(readMode() && (t.o || t.l)) return bookUrl(t); if(t.l && (t.f || hasPass())) return abs(t.l); return abs(t.o) || abs(t.l) || practiceUrl(t); }
  function unitLabel(u){ return u.label + (u.title ? ' · ' + u.title : ''); }
  function tName(t){ return (t.n ? t.n + ' ' : '') + t.t; }

  /* ---------- the stops ---------- */
  // The class topic's own prerequisites that are not done yet, at most 3 and in
  // course order. Only direct ones: a prerequisite's prerequisites are for the
  // student to say they covered, not for the path to stack up in front.
  function prereqs(id){
    return (BY[id].p || []).map(function(p){ return p[0]; }).filter(function(pid){ return BY[pid] && !isF(pid); })
      .slice(0, 3).sort(function(a, b){ return BY[a].i - BY[b].i; });
  }
  function reasonFor(pid){ var a = BY[S.anchor], r = null; (a.p || []).forEach(function(p){ if(p[0] === pid) r = p[1]; }); return r; }
  function topicStop(t, extra){ var s = { kind: 'topic', id: t.id, title: t.t, sub: t.n || '', state: isF(t.id) ? 'done' : 'todo' }; for(var k in extra) s[k] = extra[k]; return s; }
  function coveredSummary(){
    var whole = U.filter(function(u, ui){ var ts = T.filter(function(t){ return t.u === ui; }); return ts.length && ts.every(function(t){ return isF(t.id); }); });
    var wholeIdx = whole.map(function(u){ return U.indexOf(u); });
    var part = T.filter(function(t){ return isF(t.id) && wholeIdx.indexOf(t.u) < 0; }).length;
    var s = whole.length === 1 ? whole[0].label : whole.length ? whole.length + ' ' + (D.kind === 'ap' ? 'units' : 'chapters') : '';
    if(part) s += (s ? ' + ' : '') + part + ' topic' + (part > 1 ? 's' : '');
    return s || 'nothing yet';
  }
  // A stretch is one course unit in course order, with the skill topics woven into it (AP® skills units are spread
  // through the year, so a skill topic belongs to the course unit it sits in, never to a stretch of its own).
  function courseUnits(){
    var cus = [];
    U.forEach(function(u, ui){ if(u.label === 'Skills') return; var ts = T.filter(function(t){ return t.u === ui; }); if(ts.length) cus.push({ u: ui, a: ts[0].i, b: ts[ts.length - 1].i }); });
    cus.sort(function(x, y){ return x.a - y.a; });
    cus.forEach(function(c, k){ c.from = k ? cus[k - 1].b + 1 : 0; c.to = k < cus.length - 1 ? c.b : T.length - 1; });
    return cus;
  }
  function stretchOf(ti){ var cus = courseUnits(); for(var k = 0; k < cus.length; k++) if(ti <= cus[k].to) return { c: cus[k], next: cus[k + 1] || null }; return { c: cus[cus.length - 1], next: null }; }
  function stretchTopics(c){ return T.filter(function(t){ return t.i >= c.from && t.i <= c.to; }); }
  function stops(){
    var st = [], m = S.mode;
    if(m === 'self'){
      // The plan (owner 2026-12-08, docs/guided-path.md "Course home round 4"): each lesson, then its practice (AP and
      // A&P, which keep answers per topic); a mixed review after each week's worth of topics and at every unit end; the
      // unit test, free response (AP), practice exams at the halfway point and at the end.
      var cus = courseUnits(), perT = !!D.practice, wg = Math.max(2, Math.min(8, (S.wk && S.wk.g) || 4));
      var nT = T.filter(function(t){ return !isSkill(t); }).length, seenT = 0, half = false;
      cus.forEach(function(c, k){
        var ts = stretchTopics(c), cnt = 0, L = U[c.u].label;
        ts.forEach(function(t, j){
          st.push(topicStop(t, { cu: k, min: isSkill(t) ? 12 : D.kind === 'nremt' ? 30 : 15 }));
          if(perT && D.practice && !isSkill(t)) st.push({ kind: 'mix', id: 'x:q' + t.id, tid: t.id, title: 'Practice: ' + (t.n && t.n.indexOf('.') > -1 ? t.n : t.t), sub: '8 questions', state: S.done['x:q' + t.id] || asked(t.id) >= 8 ? 'done' : 'todo', cu: k, min: 10 });
          cnt++; if(!isSkill(t)) seenT++;
          if(cnt % wg === 0 && j < ts.length - 1) st.push({ kind: 'review', id: 'x:p' + c.u + '-' + cnt, tids: ts.slice(0, j + 1).filter(function(x){ return !isSkill(x); }).map(function(x){ return x.id; }), title: 'Mixed review', sub: '12 questions', state: 'todo', cu: k, min: 15 });
        });
        if(D.review) st.push({ kind: 'review', id: 'x:r' + c.u, tids: ts.filter(function(x){ return !isSkill(x); }).map(function(x){ return x.id; }), title: 'Mixed review: ' + L, sub: '12 questions', state: 'todo', cu: k, min: 15 });
        var test = unitTestUrl(U[c.u].id);
        if(test) st.push({ kind: 'test', id: 'x:t' + c.u, title: (D.kind === 'ochem' || D.x3 ? 'Chapter test: ' : '') + L + (D.kind === 'ochem' || D.x3 ? '' : ' test'), sub: D.kind === 'anp' && !D.x3 ? 'about 15 questions' : '20 questions', state: 'todo', url: test, cu: k, min: 25 });
        if(D.kind === 'ap' || (D.wp || []).indexOf(U[c.u].id) > -1) st.push({ kind: 'frq', id: 'x:f' + c.u, title: (D.wp ? 'Written problem: ' : 'Free response: ') + L, sub: '1 question', state: 'todo', url: abs('frq.html') + '?go=1&unit=' + encodeURIComponent(U[c.u].id), cu: k, min: 20 });
        if(D.exams && D.kind === 'ap' && !half && seenT >= nT / 2 && k < cus.length - 1){ half = true; st.push({ kind: 'exam', id: 'x:exam-h', title: 'Practice exam', sub: 'the halfway check', state: 'todo', cu: k, min: 180 }); }
      });
      if(D.exams){ var nx = D.kind === 'nremt' ? 3 : D.kind === 'ap' ? 2 : 1;
        for(var e = 1; e <= nx; e++) st.push({ kind: 'exam', id: e === nx ? 'x:exam' : 'x:exam-' + e, title: nx > 1 ? 'Practice exam ' + e + ' of ' + nx : D.x3 ? 'Cumulative final' : 'Full practice exam', sub: 'exam prep', state: 'todo', cu: cus.length - 1, min: D.kind === 'nremt' ? 120 : D.x3 ? 90 : 180 }); }
      // A practice, review or test stop counts as done once marked, or once any later topic is done.
      var lastT = -1; st.forEach(function(x, i){ if(x.kind === 'topic' && x.state === 'done') lastT = i; });
      st.forEach(function(x, i){ if(x.kind !== 'topic' && (S.done[x.id] || i < lastT)) x.state = 'done'; });
      // Starting at Part 2: the practice, review and test of a covered topic or chapter are behind the student too.
      var covU = cus.map(function(c){ return stretchTopics(c).every(function(t){ return S.covered[t.id]; }); });
      st.forEach(function(x){ if(x.kind !== 'topic' && x.kind !== 'exam' && (x.tid ? S.covered[x.tid] : covU[x.cu])) x.state = 'done'; });
    } else if(m === 'class'){
      var a = BY[S.anchor];
      if(T.some(function(t){ return isF(t.id); })) st.push({ kind: 'sum', title: 'Covered and done', sub: coveredSummary(), state: 'done' });
      prereqs(S.anchor).forEach(function(p){ st.push(topicStop(BY[p], { pre: 1, why: reasonFor(p) })); });
      st.push(topicStop(a, { cls: 1 }));
      st.push({ kind: 'review', title: 'Review mix', sub: 'while your class is on it', state: 'todo' });
      var nx = T.filter(function(t){ return t.i > a.i && !isF(t.id); }).slice(0, 3);
      nx.forEach(function(t){ st.push(topicStop(t, { state: 'faded' })); });
      var lastT = nx.length ? nx[nx.length - 1] : a, ls = stretchOf(lastT.i), restU = T.filter(function(t){ return t.i > lastT.i && t.i <= ls.c.to && !isF(t.id); }).length;
      if(restU) st.push({ kind: 'unit', title: 'Rest of ' + U[ls.c.u].label, sub: restU + ' more topic' + (restU > 1 ? 's' : ''), state: 'faded', u: ls.c.u });
      else if(ls.next) st.push({ kind: 'unit', title: U[ls.next.u].label, sub: U[ls.next.u].title, state: 'faded', u: ls.next.u });
    } else if(m === 'cram'){
      var list = S.cram.kind === 'exam'
        ? T.filter(function(t){ return !isF(t.id); }).sort(function(x, y){ var ax = acc(x.id), ay = acc(y.id); return (ax == null ? 101 : ax) - (ay == null ? 101 : ay) || x.i - y.i; }).slice(0, 6)
        : S.cram.topics.filter(function(id){ return BY[id]; }).map(function(id){ return BY[id]; }).sort(function(x, y){ var ax = acc(x.id), ay = acc(y.id); return (ax == null ? 101 : ax) - (ay == null ? 101 : ay) || x.i - y.i; });
      var k = 0;
      list.forEach(function(t){ var p = acc(t.id); st.push(topicStop(t, { sub: isF(t.id) ? 'done' : p == null ? 'not practiced yet' : p + '% right so far', cram: 1, acc: p })); k++; if(k % 3 === 0 && k < list.length) st.push({ kind: 'mix', title: 'Mixed set', sub: 'all your test topics', state: 'todo', ids: list.map(function(t){ return t.id; }) }); });
      st.push({ kind: 'mix', title: 'Timed practice', sub: 'at test speed', state: 'todo', timed: 1 });
      var dd = S.cram.kind === 'exam' ? examDate() : S.cram.date;
      st.push({ kind: 'day', title: S.cram.kind === 'exam' ? 'The ' + D.exam.label : 'Test day', sub: dd ? niceDate(dd) : 'date not set', state: 'todo' });
    }
    var now = -1;
    if(m === 'self') st.forEach(function(s, i){ if(now < 0 && s.state === 'todo') now = i; });
    if(m === 'self' && now >= 0) (S.exams || []).forEach(function(ex){ var n = daysTo(ex); if(n == null || n < 0 || n > 7) return; var id = 'x:ct' + ex;
      var at = now + 1; if(st[at] && st[at].tid && st[at].tid === st[now].id) at++;
      st.splice(at, 0, { kind: 'exam', id: id, title: 'Practice test: your exam ' + niceDate(ex), sub: 'about 3 to 5 days before', state: S.done[id] ? 'done' : 'todo', cu: st[now].cu, min: 60 }); });
    st.forEach(function(s, i){ if(now < 0 && s.state === 'todo' && s.kind === 'topic') now = i; });
    if(now < 0) st.forEach(function(s, i){ if(now < 0 && s.state === 'todo') now = i; });
    if(now >= 0) st[now].state = 'now';
    st.forEach(function(s, i){ s.key = s.kind === 'topic' ? s.id : (s.id || 'k' + i); });
    return st;
  }
  function nowStop(){ var st = stops(); for(var i = 0; i < st.length; i++) if(st[i].state === 'now') return st[i]; return null; }
  /* A stop that runs itself (owner 2026-12-12, assets/path-run.js): its exact questions, no setup, exit and resume. */
  function runUrl(s, tids, n, kind){ return abs(D.practice) + '?go=1&ps=' + encodeURIComponent(s.id) + '&topics=' + qTopics(tids).map(encodeURIComponent).join(',') + '&n=' + n + '&kind=' + kind + '&pt=' + encodeURIComponent(stopTitle(s)); }
  /* "Improve it" starts the 8 questions straight away, like a path stop (owner 2026-12-13); ps=imp:<topic> tells
     assets/path-run.js it is extra practice, not a stop to tick off. NREMT and Org Chem open their own Practice. */
  function improveUrl(t){ return D.practice ? runUrl({ id: 'imp:' + t.id, title: 'Improve: ' + tName(t) }, [t.id], 8, 'practice') : ''; }
  /* NREMT path chapters to the question topics their practice draws from (owner 2026-12-13). Chapters 1 and 5 to 7
     have none of their own: their questions are picked by hand (CHAPTER_PICKS in nremt/practice-engine.js). */
  var NR_TOPIC = (function(){
    var T2 = { 1: 'ems-systems', 5: 'medical-terminology', 6: 'anatomy-physiology', 7: 'pathophysiology', 2: 'scene-safety-operations', 3: 'scene-safety-operations', 4: 'legal-ethical-issues', 8: 'geriatrics-special-populations pediatrics', 9: 'airway-management', 10: 'oxygenation-ventilation', 11: 'scene-size-up-safety', 12: 'primary-assessment', 13: 'secondary-assessment-history', 14: 'secondary-assessment-history', 15: 'secondary-assessment-history', 16: 'secondary-assessment-history', 17: 'documentation-handoff incident-management-communication', 18: 'pharmacology', 19: 'respiratory-emergencies', 20: 'cardiac', 21: 'cardiac', 22: 'medical', 23: 'medical', 24: 'medical', 25: 'toxicology', 26: 'medical', 27: 'medical', 28: 'medical', 29: 'bleeding-shock', 30: 'musculoskeletal-burns', 31: 'head-chest-abdominal-trauma', 32: 'musculoskeletal-burns', 33: 'head-chest-abdominal-trauma', 34: 'trauma-systems-special-situations', 35: 'medical', 36: 'obstetrics', 37: 'geriatrics-special-populations', 38: 'scene-safety-operations', 39: 'incident-management-communication', 40: 'scene-safety-operations' }, o = {};
    for(var k in T2) o[k] = T2[k].split(' ');
    return o;
  })();
  /* Unit tests and exams are the Exams tab's own exams, started with the settings that fit (owner 2026-12-13: no
     premade tests; the path opens what Practice already offers). NREMT's Exams tab has only the full exam, so its
     path has no unit tests. */
  function unitTestUrl(uid){
    if(!D.exams) return '';
    var e = abs(D.exams), u = encodeURIComponent(uid);
    if(D.kind === 'ap') return e + '?go=1&mode=unit&unit=' + u + '&len=20&timing=std';
    // x3 (Genetics): A&P's kind of progress, Organic Chemistry's exam links.
    if(D.kind === 'anp' && !D.x3) return e + '?go=1&mode=unit&chapter=' + u;
    if(D.kind === 'ochem' || D.x3) return e + '?go=1&kind=chapter&chapter=' + u + '&len=20&timing=std';
    return '';
  }
  function examUrl(){
    var e = abs(D.exams);
    if(D.kind === 'ap') return e + '?go=1&mode=full';
    if(D.kind === 'nremt') return e + '?go=1&exam=full';
    if(D.kind === 'ochem' || D.x3) return e + '?go=1&kind=final&timing=std';
    if(D.kind === 'anp') return e + '?go=1&mode=custom&chapters=' + U.map(function(x){ return encodeURIComponent(x.id); }).join(',') + '&len=50&timing=std';
    return e;
  }
  function qTopics(tids){ if(D.kind !== 'nremt') return tids; var o = []; tids.forEach(function(id){ keysOf(id).forEach(function(k){ if(o.indexOf(k) < 0) o.push(k); }); }); return o; }
  function prog(s){ var r = s && s.id ? (parse('levlprep_pathrun_v1') || {})[KEY + '|' + s.id] : null; if(!r || !r.ids || r.end) return null; var a = r.ids.filter(function(q){ return r.ans && r.ans[q]; }).length; return a ? { a: a, t: r.ids.length } : null; }
  function stopUrl(s){
    if(!s) return '';
    if(s.kind === 'topic') return startUrl(BY[s.id]);
    if(s.kind === 'review') return s.tids && s.tids.length && D.practice ? runUrl(s, s.tids, 12, 'review') : abs(D.review);
    if(s.kind === 'test') return s.url;
    if(s.kind === 'mix') return s.timed ? (abs(D.exams) || abs(D.practice)) : s.tid && BY[s.tid] ? (s.id ? runUrl(s, [s.tid], 8, 'practice') : practiceUrl(BY[s.tid])) : abs(D.practice);
    if(s.kind === 'frq') return s.url;
    if(s.kind === 'unit'){ var cs = courseUnits().filter(function(c){ return c.u === s.u; })[0], t = T.filter(function(x){ return (cs ? x.i >= cs.from && x.i <= cs.to : x.u === s.u) && !isF(x.id); })[0]; return t ? startUrl(t) : ''; }
    if(s.kind === 'finish' || s.kind === 'exam') return D.exams ? examUrl() : abs(D.review);
    return '';
  }

  /* ---------- pace ---------- */
  function deadline(){ if(S.mode === 'cram') return S.cram.kind === 'exam' ? examDate() : S.cram.date; if(S.dl === 'exam') return examDate(); if(S.dl === 'date') return examDate(); return null; }
  function pace(){
    var d = deadline(), days = d ? daysTo(d) : null; if(days == null || days < 0) return null;
    var left = S.mode === 'cram' ? stops().filter(function(s){ return s.kind === 'topic' && s.state !== 'done'; }).length : T.filter(function(t){ return !isF(t.id); }).length;
    var m = Math.round(left * 30 / Math.max(1, days) / 5) * 5;
    return Math.max(10, Math.min(60, m));
  }
  /* Ahead or behind (owner 2026-12-08): new topics spread evenly from the day the path was made to the start of exam
     prep (the last fifth of the time, 2 to 4 weeks), so "on pace" includes the prep weeks. Weeks start Monday. */
  function monday(){ var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function nDone(){ return T.filter(function(t){ return !isSkill(t) && isF(t.id); }).length; }
  /* A teacher's class on LevlPrep (owner 2026-12-09): the path shows the class's assigned topics with their due dates,
     and "on pace" follows the unit the teacher says the class is on. */
  function myClass(){ try{ var L = window.LevlClassStudent && window.LevlClassStudent.list(); return (L || []).filter(function(c){ return c.course === KEY; })[0] || null; }catch(e){ return null; } }
  function classDue(){
    var c = myClass(), out = {}; if(!c) return out;
    (c.assignments || []).forEach(function(a){ var ts = a.spec && a.spec.topics; if(!ts || !a.due_at) return; ts.forEach(function(id){ if(!out[id] || a.due_at < out[id]) out[id] = a.due_at; }); });
    return out;
  }
  function plan(){
    if(S.mode !== 'self') return null;
    var tot = T.filter(function(t){ return !isSkill(t); }).length, done = nDone(), dl = deadline(), out = { tot: tot, done: done };
    if(!S.made){ S.made = today(); S.base = done; save(); }
    if(dl){
      var span = Math.max(1, -daysTo(S.made) + daysTo(dl)), prep = span >= 42 ? Math.max(14, Math.min(28, Math.round(span * 0.2))) : Math.round(span * 0.2);
      var toTarget = daysTo(dl) - prep, run = Math.max(1, span - prep), el = Math.min(run, Math.max(0, run - toTarget));
      var base = Math.min(S.base || 0, tot); out.exp = Math.min(tot, Math.floor(base + (tot - base) * el / run)); out.diff = done - out.exp; out.dl = dl;
      var mo = monday();
      if(!S.wk || S.wk.m !== mo){ var wl = Math.max(1, Math.ceil(Math.max(0, toTarget) / 7)); S.wk = { m: mo, b: done, g: Math.max(1, Math.ceil(Math.max(0, tot - done) / wl)) }; save(); }
      out.wg = S.wk.g; out.wd = Math.max(0, done - S.wk.b);
    } else if(S.hrs){ var mo2 = monday(); if(!S.wk || S.wk.m !== mo2){ S.wk = { m: mo2, b: done, g: +S.hrs }; save(); } out.wg = S.wk.g; out.wd = Math.max(0, done - S.wk.b); }
    var cl = myClass();
    if(cl){ out.cls = cl.name; var cu = U.map(function(u){ return u.id; }).indexOf(cl.current_unit);
      if(cu >= 0){ var exp = T.filter(function(t){ return !isSkill(t) && t.u < cu; }).length; out.exp = exp; out.diff = done - exp; out.byClass = 1; } }
    return out;
  }
  function modeLabel(){ return S.mode === 'self' ? 'Studying on my own' : S.mode === 'class' ? 'Alongside a class' : S.mode === 'cram' ? (S.cram.kind === 'exam' ? 'Exam review' : 'Cramming for a test') : ''; }

  /* ---------- details of one stop ---------- */
  function stepList(t, on){
    var out = [];
    if(t.o) out.push(['Read the notes', abs(t.o), 0, false]);
    if(t.l) out.push(['Interactive lesson', abs(t.l), !t.f && !hasPass(), lessonDone(t)]);
    if(D.practice) out.push(['Practice questions', practiceUrl(t), 0, false]);
    return '<ol class="lp-steps">' + out.map(function(x, i){
      return '<li class="' + (x[3] ? 'ok' : on && i === 0 ? 'on' : '') + '"><a href="' + esc(x[1]) + '"><i>' + (x[3] ? '✓' : i + 1) + '</i>' + x[0] + (x[2] ? ' <em>Premium</em>' : '') + '</a></li>';
    }).join('') + '</ol>';
  }
  /* ---------- one stop, in the side card of the Path page ---------- */
  var KINDLBL = { topic: 'Lesson', skill: 'Skill', mix: 'Practice', review: 'Mixed review', test: 'Unit test', exam: 'Practice exam', frq: 'Free response' };
  function UW(){ return D.kind === 'ap' ? 'unit' : 'chapter'; }
  function isSkill(t){ return !!(t && U[t.u] && U[t.u].label === 'Skills'); }
  function stopKind(s){ return s.kind === 'topic' ? (isSkill(BY[s.id]) ? 'skill' : 'topic') : s.kind === 'day' || s.kind === 'finish' ? 'exam' : s.kind; }
  function stopTitle(s){ return s.kind === 'topic' ? tName(BY[s.id]) : s.title; }
  /* The phone's sticky button follows the path (owner 2026-11-06): "Continue: <topic>" to the same place as the
     Up next card, instead of a fixed "Open the textbook". Without a stop to go to it keeps the built link. */
  /* index.html#next, from a finished path stop's "Next stop" (assets/path-run.js): open the stop that is now up. */
  function goNext(){
    // index.html#setup (Settings > Your courses > Change, owner 2026-12-14): open the path setup.
    if(location.hash === '#setup'){ try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){} openSetup(); return; }
    // index.html#cram (the old cram kit's address, owner 2026-12-14): open the path setup at "Cramming".
    if(location.hash === '#cram'){ try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){} openSetup(); SU.how = 'cram'; SU.ckind = 'exam'; stepSetup(); return; }
    if(location.hash !== '#next' || !GS) return;
    try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
    var now = null; GS.forEach(function(g){ g.stops.forEach(function(s){ if(!now && s.state === 'now') now = s; }); });
    var url = now && (now.kind === 'topic' && BY[now.id] ? startUrl(BY[now.id]) : stopUrl(now));
    if(url) location.assign(url);
  }
  function paintSticky(){
    var a = document.querySelector('.r3-home .sticky-cta a'); if(!a || !GS) return;
    var now = null;
    GS.forEach(function(g){ g.stops.forEach(function(s){ if(!now && s.state === 'now') now = s; }); });
    if(!now) return;
    var url = '', lbl = '';
    if(now.kind === 'topic' && BY[now.id]){ var t = BY[now.id]; url = startUrl(t); lbl = (T.some(function(x){ return isF(x.id); }) ? 'Continue' : 'Start') + ': ' + t.t; }
    else { url = stopUrl(now); lbl = now.kind === 'mix' ? (now.timed ? 'Open exams' : 'Start practice') : now.kind === 'review' ? 'Start review' : now.kind === 'test' ? 'Take the test' : now.kind === 'exam' ? 'Open exams' : ''; }
    if(!url || !lbl) return;
    a.href = url; a.textContent = lbl;
    var bar = a.closest('.sticky-cta'), card = $('#lpSel');
    if(bar && card && window.IntersectionObserver && !paintSticky.io){ paintSticky.io = new IntersectionObserver(function(es){ es.forEach(function(e){ bar.classList.toggle('lp-hide', e.isIntersecting); }); }); paintSticky.io.observe(card); }
  }
  function selHTML(s){
    if(!s) return '';
    var k = s.state === 'done' ? 'Done' : (s.state === 'now' ? 'Up next' : KINDLBL[stopKind(s)] || '') + (s.min ? ' · ' + (s.min >= 60 ? 'about ' + Math.round(s.min / 60) + ' h' : s.min + ' min') : ''), acts = '', note = '';
    if(s.kind === 'topic'){
      var t = BY[s.id];
      if(s.state === 'done') acts = '<a class="lp-btn gold" href="' + esc(startUrl(t)) + '">Open again</a><div class="lnk"><button type="button" class="lp-link" data-act="undone" data-id="' + esc(t.id) + '">Not done after all</button></div>';
      else acts = '<a class="lp-btn gold" href="' + esc(startUrl(t)) + '">' + (s.state === 'now' ? (T.some(function(x){ return isF(x.id); }) ? 'Continue' : 'Start') : 'Jump here') + '</a><div class="lnk">' +
        (D.practice ? '<button type="button" class="lp-link" data-act="check" data-id="' + esc(t.id) + '">Already know it?</button>' : '<button type="button" class="lp-link" data-act="markdone" data-id="' + esc(t.id) + '">Mark done</button>') + '</div>';
      if(t.l && !t.f && !hasPass() && s.state !== 'done') note = 'Notes and practice are free. The interactive lesson is Premium.';
      if(s.cram) note = s.acc == null ? 'Not practiced here yet.' : 'About ' + s.acc + '% right so far.';
    } else {
      var url = stopUrl(s), lbl = s.kind === 'mix' ? (s.timed ? 'Open exams' : 'Start practice') : s.kind === 'review' ? 'Start review' : s.kind === 'test' ? 'Take the test' : s.kind === 'exam' ? 'Open exams' : s.kind === 'frq' ? 'Write it' : '';
      var pg = s.state !== 'done' && prog(s); if(pg){ lbl = 'Resume'; k = 'Resume · ' + pg.a + ' of ' + pg.t + ' done'; }
      if(url && lbl) acts = '<a class="lp-btn gold" href="' + esc(url) + '">' + lbl + '</a>';
      if(s.id && s.state !== 'done' && s.kind !== 'day') acts += '<div class="lnk"><button type="button" class="lp-link" data-act="markdone" data-id="' + esc(s.id) + '">Mark done</button></div>';
      if(s.kind === 'day') acts = '<div class="lnk"><button type="button" class="lp-link" data-act="setup">Change the date</button></div>';
      if(s.kind === 'finish') acts = '<button type="button" class="lp-btn gold" data-act="toexam">Switch to exam review</button>';
    }
    return '<p class="lp-k">' + esc(k) + '</p><h3>' + esc(stopTitle(s)) + '</h3>' + (note ? '<p class="free">' + note + '</p>' : '') + '<div class="act">' + acts + '</div>';
  }

  /* ---------- the stops, in groups (one per course unit, or one for cramming) ---------- */
  function groups(){
    var st = stops(), out = [];
    if(S.mode === 'cram'){ out.push({ n: '', k: S.cram.kind === 'exam' ? 'Exam review' : 'Your test', t: S.cram.kind === 'exam' ? 'Weakest topics first' : 'The topics on your test', stops: st }); }
    else {
      var by = {};
      st.forEach(function(s){ var g = s.cu || 0; if(!by[g]){ by[g] = { cu: g, stops: [] }; out.push(by[g]); } by[g].stops.push(s); });
      var cus = courseUnits();
      out.forEach(function(g){ var u = U[cus[g.cu].u]; g.k = g.short = u.label; g.t = u.title || u.label; });
    }
    var gi = 0; out.forEach(function(g, k){ g.id = 'lpu-' + k; g.stops.forEach(function(s){ s.gi = gi++; }); });
    return out;
  }
  function stopFace(s){
    if(s.state === 'done') return ICON.check;
    if(s.state === 'now') return ICON.play;
    var k = stopKind(s);
    if(k === 'topic') return ICON.book; // one look in every course (owner 2026-12-13); the number is in the title
    if(k === 'skill') return '<span class="num">S</span>';
    return k === 'mix' ? ICON.bolt : k === 'review' ? ICON.review : k === 'test' ? ICON.flag : k === 'frq' ? ICON.pen : ICON.trophy;
  }

  /* ---------- drawing the path ----------
     One trail (owner 2026-12-27, docs/guided-path.md "Short path and All topics"): the last finished stop, the
     current one and the next four; "See full path" draws every stop, with a label where each unit starts. The wave
     follows each stop's place in the whole path. */
  var SEL = null, GS = [], NOWG = -1, PICKED = false, CDUE = {};
  function avgBefore(s){ var g = GS[groupOf(s.key)], i = g ? g.stops.indexOf(s) : 0, t = 0, n = 0; for(var j = 0; j < i; j++){ var x = g.stops[j]; if(x.kind !== 'topic') continue; var m = mastery(x.id); if(m != null){ t += m; n++; } } return n ? Math.round(t / n) : null; }
  /* shapes as well as colours (docs/design-pass-2026-12.md) */
  function legendHTML(){ var ck = sm(ICON.check, 11), up = sm(ICON.up, 11); return '<p class="lp-key"><span><i style="background:#2E8B57">' + ck + '</i>Strong 80%+</span><span><i style="background:#D99A0B">' + ck + '</i>Okay</span><span><i style="background:#D9534F">' + up + '</i>Needs work</span><span><i style="background:#7C8796"></i>No questions yet</span></p>'; }
  function anyScore(){ return GS.some(function(g){ return g.stops.some(function(s){ var t = s.kind === 'topic' ? s.id : s.tid; return t && mastery(t) != null; }); }); }
  function trackHTML(g, W){
    var wide = W >= 560, gap = wide ? 104 : 96, top = 64, n = g.stops.length, H = top + (n - 1) * gap + 70, amp = Math.min(170, W * 0.26);
    var pts = g.stops.map(function(s, i){ var j = s.gi; return wide ? [Math.round(W / 2 + amp * Math.sin(j * 0.78)), top + i * gap] : [Math.round(52 + 22 * Math.sin(j * 0.9)), top + i * gap]; });
    var d = function(a, b, lead, tail){ var s = ''; for(var i = a; i <= b; i++){ var p = pts[i]; if(i === a) s += lead ? 'M' + p[0] + ' 0 L' + p[0] + ' ' + p[1] : 'M' + p[0] + ' ' + p[1]; else { var q = pts[i - 1], m = (q[1] + p[1]) / 2; s += ' C' + q[0] + ' ' + m + ' ' + p[0] + ' ' + m + ' ' + p[0] + ' ' + p[1]; } } if(tail) s += ' L' + pts[b][0] + ' ' + H; return s; };
    var first = g.stops[0].gi, last = g.stops[n - 1].gi, nowG = NOWG, reach = nowG < 0 ? n - 1 : nowG > last ? n - 1 : nowG >= first ? nowG - first : -1, more = g.more;
    var svg = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><path class="ln todo" d="' + d(0, n - 1, g.lead, more) + '"/>' +
      (reach >= 0 ? '<path class="ln done" d="' + d(0, reach, g.lead, reach === n - 1 && more && nowG > last) + '"/>' : '') + '</svg>';
    var nodes = g.stops.map(function(s, i){
      var p = pts[i], kd = stopKind(s), right = wide && p[0] >= W / 2, off = s.state === 'now' ? 58 : 44;
      var lab = wide ? (right ? 'right:' + (W - p[0] + off) + 'px;text-align:right' : 'left:' + (p[0] + off) + 'px') : 'left:' + (p[0] + off) + 'px;right:0';
      /* Every stop shows how well it is going once there are answers (owner 2026-12-11): a topic or its practice
         from that topic; a review or test from the topics before it in this unit. Not done yet: a colored ring. */
      var tid = s.kind === 'topic' ? s.id : s.tid, m = tid ? mastery(tid) : avgBefore(s), dot = '', small;
      if(s.state === 'done'){ if(m == null) small = KINDLBL[kd] + ' · done'; else { var tr = tier(m); dot = ' style="background:' + tr[0] + '"'; small = KINDLBL[kd] + ' · <i class="sc" style="background:' + tr[0] + '"></i>' + m + '%' + (m < 80 ? ' · <u>Improve</u>' : ''); } }
      else if(m != null && s.state !== 'now'){ var tr2 = tier(m); dot = ' style="border-color:' + tr2[0] + ';border-width:4px"'; small = KINDLBL[kd] + ' · <i class="sc" style="background:' + tr2[0] + '"></i>' + m + '%'; }
      else if(s.state !== 'done' && prog(s)){ var pg = prog(s); small = 'In progress · ' + pg.a + ' of ' + pg.t; }
      else if(s.kind === 'topic' && CDUE[s.id]) small = 'Class · due ' + esc(new Date(CDUE[s.id]).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));
      else small = (s.state === 'now' ? 'You are here' : esc(KINDLBL[kd])) + (s.min ? ' · ' + (s.min >= 60 ? 'about ' + Math.round(s.min / 60) + ' h' : s.min + ' min') : '');
      var prev = i && g.stops[i - 1], ug = prev && s.cu !== prev.cu && GS[groupOf(s.key)];
      var line = (ug ? '<div class="lp-umark" style="top:' + (p[1] - gap / 2) + 'px"><span>' + esc(unitName(ug)) + '</span></div>' : '') + (s.wend ? '<div class="lp-wkline" style="top:' + (p[1] + gap / 2) + 'px"><span>This week&rsquo;s goal ends here</span></div>' : '');
      return '<button type="button" class="lp-s ' + kd + ' ' + s.state + (s.state === 'done' && m == null ? ' nq' : '') + (s.state !== 'done' && m != null ? ' hm' : '') + (s.wk ? ' wk' : '') + '" id="lps-' + s.gi + '" data-stop="' + esc(s.key) + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px" aria-label="' + esc(stopTitle(s)) + (s.state === 'done' ? ', done' : s.state === 'now' ? ', up next' : '') + (m != null ? ', ' + m + '% mastery' : '') + '"><span class="dot"' + dot + '>' + (s.state === 'done' && m != null && m < 55 ? ICON.up : stopFace(s)) + '</span></button>' +
        '<p class="lp-sl ' + s.state + '" style="top:' + p[1] + 'px;' + lab + '"><small>' + small + '</small>' + esc(stopTitle(s)) + (s.pace ? '<span class="pk">On pace is here</span>' : '') + '</p>' + line;
    }).join('');
    return '<div class="lp-tr" style="height:' + H + 'px" data-w="' + W + '">' + svg + nodes + '</div>';
  }
  var FULL = false;
  function unitName(g){ return g.short && !/^Chapters /.test(g.short) ? g.short + ' · ' + g.t : g.short || g.k; }
  function drawTrail(){
    var box = $('#lpUnits .lp-trw'); if(!box) return;
    var W = Math.round(box.clientWidth); if(!W) return;
    var all = []; GS.forEach(function(g){ all = all.concat(g.stops); }); if(!all.length) return;
    var lo = 0, hi = all.length;
    if(!FULL){ lo = NOWG < 0 ? Math.max(0, hi - 5) : Math.max(0, NOWG - 1); hi = Math.min(hi, NOWG < 0 ? hi : NOWG + 5); }
    box.innerHTML = trackHTML({ stops: all.slice(lo, hi), lead: lo > 0, more: hi < all.length }, W);
    var b = $('#lpFull'); if(b){ b.textContent = FULL ? 'Show less' : 'See full path'; b.setAttribute('aria-expanded', FULL); b.hidden = !FULL && lo === 0 && hi === all.length; }
    $('#lpUnits').classList.toggle('full', FULL);
  }
  function toggleFull(){
    FULL = !FULL; drawTrail(); track(FULL ? 'path_full' : 'path_less', {});
    var n = FULL && $('#lpUnits .lp-s.now'), t = $('#levlPath');
    if(n) n.scrollIntoView({ block: 'center' }); else if(!FULL && t) t.scrollIntoView({ block: 'start' });
  }
  function groupOf(key){ for(var k = 0; k < GS.length; k++) for(var i = 0; i < GS[k].stops.length; i++) if(GS[k].stops[i].key === key) return k; return -1; }

  /* ---------- All topics (owner 2026-12-27) ----------
     Every unit's topics as a plain list, so a visitor after one topic does not have to walk the path. Wide screens:
     units on the left, the chosen unit's topics on the right. Phones: each unit opens under its own row. A topic
     opens the textbook at that topic. First painted by scripts/lib/r3-home.mjs (topicList); keep the two in step. */
  var TOPU = null;
  function topicUnits(){
    var us = [], sk = [];
    U.forEach(function(u, ui){
      var ts = T.filter(function(t){ return t.u === ui; }); if(!ts.length) return;
      if(u.label === 'Skills'){ sk = sk.concat(ts); return; }
      var m = /^(?:Unit|Chapter) (\d+)$/.exec(u.label);
      us.push({ u: ui, n: m ? String(+m[1]).padStart(2, '0') : '', t: m ? u.title || u.label : u.label, s: m ? '' : ts[0].t + ' … ' + ts[ts.length - 1].t, ts: ts, w: D.kind === 'nremt' ? 'chapter' : 'topic' });
    });
    if(sk.length) us.push({ u: -1, n: 'S', t: 'Skills', s: '', ts: sk, w: 'skill' });
    return us;
  }
  function renderTopics(){
    var box = $('#tpUnits'); if(!box) return;
    var us = topicUnits(), now = GS.length && NOWG >= 0 ? selStop() : null, cu = now && now.cu != null && courseUnits()[now.cu] ? courseUnits()[now.cu].u : null, open = {}, on = 0;
    us.forEach(function(u, k){ if(u.u === cu) on = k; });
    if(TOPU){ on = TOPU.on; open = TOPU.open; } else open[on] = 1;
    box.innerHTML = us.map(function(u, k){
      var dn = u.ts.filter(function(t){ return isF(t.id); }).length, cls = (k === on ? ' on' : '') + (open[k] ? ' open' : '');
      var ct = '<span class="at-c">' + (dn ? dn + ' of ' : '') + u.ts.length + ' ' + u.w + (u.ts.length > 1 ? 's' : '') + '</span>', bar = dn ? '<span class="at-b"><i style="width:' + Math.round(100 * dn / u.ts.length) + '%"></i></span>' : '';
      return '<button type="button" class="at-u' + cls + '" data-tp="' + k + '" aria-controls="tp-' + k + '"><span class="n">' + u.n + '</span><span class="tx"><b>' + esc(u.t) + '</b>' + (u.s ? '<small>' + esc(u.s) + '</small>' : '') + '</span><span class="cc">' + ct + bar + '</span></button>' +
        '<div class="at-p' + cls + '" id="tp-' + k + '"><div><div class="at-h"><span class="n">' + u.n + '</span><h3>' + esc(u.t) + '</h3>' + ct + bar + '</div><ul>' +
        u.ts.map(function(t){ var d = isF(t.id); return '<li><a href="' + esc(bookUrl(t)) + '" data-topic="' + esc(t.id) + '"><span class="no">' + (d ? sm(ICON.check, 16) + '<span class="sr-only">Done</span>' : esc(t.n)) + '</span><span class="nm">' + esc(t.t) + '</span></a></li>'; }).join('') + '</ul></div></div>';
    }).join('');
    box.classList.toggle('nonum', !us.some(function(u){ return u.ts.some(function(t){ return t.n || isF(t.id); }); }));
    ariaTopics();
  }
  function wideTopics(){ return window.matchMedia('(min-width:760px)').matches; }
  function ariaTopics(){ var c = wideTopics() ? 'on' : 'open'; $$('#tpUnits .at-u').forEach(function(b){ b.setAttribute('aria-expanded', b.classList.contains(c)); }); }
  function pickUnit(b){
    var k = +b.getAttribute('data-tp'), w = wideTopics();
    if(!w && b.classList.contains('open')) { b.classList.remove('open'); $('#tp-' + k).classList.remove('open'); }
    else {
      $$('#tpUnits .on').forEach(function(x){ x.classList.remove('on'); if(w) x.classList.remove('open'); });
      [b, $('#tp-' + k)].forEach(function(x){ x.classList.add('on', 'open'); });
      track('topics_unit', { n: k + 1 });
    }
    TOPU = { on: 0, open: {} };
    $$('#tpUnits .at-u').forEach(function(x, i){ if(x.classList.contains('on')) TOPU.on = i; if(x.classList.contains('open')) TOPU.open[i] = 1; });
    ariaTopics();
  }

  /* ---------- the course home: the side column and the path (course redesign r4, decision 2) ---------- */
  function metaHTML(){
    var dd = deadline(), n = dd ? daysTo(dd) : null, bits = [];
    bits.push(S.mode === 'cram' ? modeLabel() : 'Course order');
    if(dd && n != null && n >= 0) bits.push(S.mode === 'cram' ? (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days') : 'Exam ' + new Date(dd + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    return esc(bits.join(' · '));
  }
  /* The day by day cram plan (AP®: cram.html, moved here from Practice, owner 2026-11-06): offered from about 7
     weeks before the exam and while the path is in exam review. */
  function cramLink(){
    var ex = examDate(), n = ex ? daysTo(ex) : null;
    return ''; // no separate cram kit (owner 2026-12-14): cramming is a way to build the path, chosen in its setup
  }
  function bannersHTML(){
    var b = '', ex = examDate(), n = ex ? daysTo(ex) : null;
    if(n != null && n > 0 && n <= 49 && S.mode === 'class' && !S.ack.exam)
      b += '<div class="lp-banner cool"><div class="tx"><b>The ' + esc(D.exam.label) + ' is about ' + Math.max(1, Math.round(n / 7)) + ' week' + (n > 10 ? 's' : '') + ' away.</b><p>Switch to exam review? Weakest topics first. Everything you did stays done.</p></div><div class="lp-row"><button type="button" class="lp-btn sm" data-act="toexam">Switch</button><button type="button" class="lp-link" data-act="ackexam">Not yet</button></div></div>';
    if(false)
      b += '<div class="lp-banner warm"><div class="tx"><b>You missed a few days. That is fine.</b><p>New pace: about ' + pace() + ' minutes a day.</p></div><div class="lp-row"><button type="button" class="lp-btn sm" data-act="okbehind">Okay</button><button type="button" class="lp-link" data-act="setup">Change the date</button></div></div>';
    return b;
  }
  function selStop(){ for(var k = 0; k < GS.length; k++) for(var i = 0; i < GS[k].stops.length; i++) if(GS[k].stops[i].key === SEL) return GS[k].stops[i]; return null; }
  function renderHome(){
    var home = $('#lpHome'); if(!home) return;
    var made = !!S.mode; if(!made) S.mode = 'self';
    GS = groups(); NOWG = -1;
    var all = []; GS.forEach(function(g){ g.stops.forEach(function(s){ all.push(s); if(s.state === 'now' && NOWG < 0) NOWG = s.gi; }); });
    if(SEL == null || !all.some(function(s){ return s.key === SEL; })) SEL = (all.filter(function(s){ return s.gi === NOWG; })[0] || all[all.length - 1] || {}).key;
    SEL = (all.filter(function(s){ return s.gi === NOWG; })[0] || all[all.length - 1] || {}).key;
    var PL = made ? plan() : null; CDUE = classDue();
    // This week's stops (from Up next through the topics still needed for this week's goal), and where "on pace" is.
    if(PL && PL.wg != null && NOWG >= 0){ var need = Math.max(0, PL.wg - PL.wd), lastI = -1;
      for(var i = 0; i < all.length && need > 0; i++){ var x = all[i]; if(x.gi < NOWG || x.state === 'done') continue; if(x.kind === 'topic' && !isSkill(BY[x.id])) need--; lastI = i; }
      if(lastI >= 0){ if(all[lastI + 1] && all[lastI + 1].kind === 'mix' && all[lastI + 1].tid) lastI++; for(var j = 0; j <= lastI; j++) if(all[j].gi >= NOWG && all[j].state !== 'done') all[j].wk = 1; all[lastI].wend = 1; } }
    if(PL && PL.diff){ var c2 = 0; for(var q = 0; q < all.length; q++){ var y = all[q]; if(y.kind === 'topic' && !isSkill(BY[y.id])){ c2++; if(c2 === PL.exp){ var z = all[q + 1] && all[q + 1].tid === y.id ? all[q + 1] : y; if(z.state !== 'done' || PL.diff < 0) z.pace = 1; else z.pace = 1; break; } } } }
    var cur = 0; GS.forEach(function(g, k){ if(NOWG >= g.stops[0].gi && NOWG <= g.stops[g.stops.length - 1].gi) cur = k; });
    var nu = $('#lpUnits'), k0 = $('#lpUnitNo');
    nu.innerHTML = '<div class="lp-trw"></div>' + (anyScore() ? legendHTML() : '') + '<div class="lp-more"><button type="button" class="lp-link" id="lpFull" data-act="full">See full path</button>' + (made ? '' : '<button type="button" class="lp-link" data-act="setup">Change where you start</button>') + '</div>' +
      (made && !signedIn() ? '<p class="lp-pd lp-sin"><a href="/settings.html#acct">Sign in</a> to keep your path on every device.</p>' : '');
    var cg = GS[cur]; if(k0 && cg) k0.textContent = !cg.short ? cg.k : /^Chapters /.test(cg.short) ? cg.short : cg.short + ' of ' + GS.length + ' · ' + cg.t;
    drawTrail();
    var h = $('#lpTitle');
    if(h) h.innerHTML = 'Your <span>path</span>' + (made ? ' <button type="button" class="lp-link lp-edit" data-act="setup">Edit<span class="sr-only"> your path</span></button>' : '');
    /* The whole card is one button (owner, 2026-11-24, canvas Version C): "Make your path" before a path exists, "Edit path" after. */
    var chev = '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M7 3l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var pill = '', wk = '';
    if(PL && (PL.dl || PL.byClass)){ var dd = PL.diff, w = D.kind === 'nremt' ? 'chapter' : 'topic';
      pill = '<span class="lp-pace' + (dd < 0 ? '' : ' ok') + '">' + (dd === 0 ? 'On pace' : Math.abs(dd) + ' ' + w + (Math.abs(dd) > 1 ? 's' : '') + (dd > 0 ? ' ahead' : ' behind')) + '</span><span class="lp-pd">' + esc(PL.cls ? PL.cls : (S.dl === 'exam' && D.exam ? 'Exam ' : 'Due ') + new Date(PL.dl + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })) + '</span>';
}
    if(PL && PL.wg != null){ var w = D.kind === 'nremt' ? 'chapter' : 'topic';
      wk = '<div class="lp-wk"><div class="r"><span>This week</span><span><b>' + Math.min(PL.wd, PL.wg) + ' of ' + PL.wg + '</b> ' + w + (PL.wg > 1 ? 's' : '') + '</span></div><div class="bar"><i style="width:' + Math.min(100, Math.round(100 * PL.wd / PL.wg)) + '%"></i></div></div>'; }
    // What is left this week, for the reminder words (assets/reminders.js reads levlprep_pathweek_v1).
    try{ var PW = JSON.parse(localStorage.getItem('levlprep_pathweek_v1') || '{}'); var nowS = all.filter(function(x){ return x.gi === NOWG; })[0];
      if(PL && PL.wg != null) PW[KEY] = { label: D.name || KEY, left: Math.max(0, PL.wg - PL.wd), m: S.wk.m, next: nowS ? stopTitle(nowS) : '', url: location.pathname, at: Date.now() }; else delete PW[KEY];
      localStorage.setItem('levlprep_pathweek_v1', JSON.stringify(PW)); }catch(e){}
    // Small wins (owner 2026-12-08): the weekly goal and each finished unit, said once.
    if(PL && PL.wg != null && PL.wd >= PL.wg && S.ack.wk !== S.wk.m){ S.ack.wk = S.wk.m; save(); setTimeout(function(){ toast('Weekly goal done. Nice work.'); }, 400); }
    if(made && !S.ack.uinit){ GS.forEach(function(g){ var ts = g.stops.filter(function(x){ return x.kind === 'topic'; }); if(ts.length && ts.every(function(x){ return x.state === 'done'; })) S.ack['u:' + g.id] = 1; }); S.ack.uinit = 1; save(); }
    if(made) GS.forEach(function(g){ var ts = g.stops.filter(function(x){ return x.kind === 'topic'; }); if(ts.length && ts.every(function(x){ return x.state === 'done'; }) && !S.ack['u:' + g.id]){ S.ack['u:' + g.id] = 1; save(); if(S.ack.uinit) setTimeout(function(){ toast(g.short + ' done. On to the next one.'); }, 900); } });
    // After the exam date: one question, then a new date or just reviewing (owner 2026-12-09).
    var post = '', exd = examDate();
    if(made && S.mode === 'self' && S.dl !== 'none' && exd && daysTo(exd) < 0 && S.ack.post !== exd) post = '<div class="lp-banner cool"><div class="tx"><b>How did it go?</b><p>Your exam date has passed. Everything you did stays done.</p></div><div class="lp-row"><button type="button" class="lp-btn sm" data-act="setup">Pick a new date</button><button type="button" class="lp-link" data-act="reviewing">Just reviewing</button></div></div>';
    $('#lpSetup').innerHTML = made
      ? post + cramLink() + bannersHTML()
      : '<button type="button" class="lp-card lp-pathbtn new" data-act="setup"><span class="tx"><b>Make your path</b><span class="sub">Pick how you are studying</span></span><span class="go" aria-hidden="true">' + chev + '</span></button>';
    /* Pace, exam date and the weekly goal sit in the path's own header, not in a second "Your path" card (owner 2026-12-27). */
    var mine = $('#lpMine'); if(mine){ mine.hidden = !made; mine.innerHTML = made ? '<div class="pr">' + (pill || '<span class="lp-pd">' + metaHTML() + '</span>') + '</div>' + wk : ''; }
    paintSel();
    paintSticky();
    goNext();
    renderTopics();
    $$('#lpHome .lp-static').forEach(function(x){ x.classList.remove('lp-static'); });
    home.classList.remove('lp-ret'); home.classList.add('lp-on');
    if(!made) S.mode = null;
  }
  /* On phones the path's header is far down the page, so "Find a topic" sits in the Up next card there. */
  function paintSel(){ var c = $('#lpSel'); if(!c) return; c.innerHTML = selHTML(selStop()); ($('.lnk', c) || c).insertAdjacentHTML('beforeend', '<button type="button" class="lp-link lp-findm" data-act="find">Find a topic</button>'); }
  function selStopNow(){ for(var k = 0; k < GS.length; k++) for(var i = 0; i < GS[k].stops.length; i++) if(GS[k].stops[i].gi === NOWG) return GS[k].stops[i]; return null; }
  function select(key){
    SEL = key; PICKED = true;
    $$('#lpUnits .lp-s').forEach(function(b){ var on = b.getAttribute('data-stop') === key; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
    var made = !!S.mode; if(!made) S.mode = 'self';
    paintSel();
    paintSticky();
    if(!made) S.mode = null;
    // The stop's card is in the side column (above the path on a phone): bring it into view when it is off screen.
    var c = $('#lpSel'), r = c && c.getBoundingClientRect(); if(r && (r.top < 70 || r.bottom > window.innerHeight)) c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------- the end of a lesson or notes page ---------- */
  function pageTopic(){
    var dt = document.body.getAttribute('data-topic');
    if(dt && BY[dt]) return BY[dt];
    if(dt && D.kind === 'nremt'){ var m = /^ch(\d+)-/.exec(dt); if(m && BY['ch' + m[1]]) return BY['ch' + m[1]]; }
    var path = location.pathname.replace(/\/index\.html$/, '/');
    for(var i = 0; i < T.length; i++){ var t = T[i]; if((t.l && abs(t.l) === path) || (t.o && abs(t.o) === path)) return t; }
    return null;
  }
  function endAnchor(){
    var a = $('.cx-ls-end') || $('.lesson-links-row') || $('.tb-chapter-nav');
    if(a) return { el: a, before: true };
    var m = $('main'); return m ? { el: m, before: false } : null;
  }
  /* An interactive lesson ends on one thing (owner, 2026-11-24): its own "next" button, and nothing under each step.
     With a path that button goes to the path's next stop and names it; the path card stays on notes pages. */
  function onLesson(){ return /\/lessons\/[^\/]+$/.test(location.pathname); }
  function lessonNext(){
    var t = PAGE_T; if(!t || !S.mode || !t.l || abs(t.l) !== location.pathname) return;   // NREMT: a chapter holds several lessons, its own Next lesson stands
    var st = stops(), n = nowStop();
    if(n && n.kind === 'topic' && n.id === t.id){ n = null; for(var i = 0; i < st.length; i++) if(st[i].kind === 'topic' && st[i].id === t.id){ n = st[i + 1] || null; break; } }
    var url = n && stopUrl(n); if(!url) return;
    var label = 'Next: ' + esc(n.kind === 'topic' ? tName(BY[n.id]) : n.title) + ' &rarr;';
    $$('a.ls-next, a.nl-nextlesson, .ls-main a[class$="-ls-go"]').forEach(function(a){
      if(a.getAttribute('data-lp') === url) return;
      a.setAttribute('href', url); a.setAttribute('data-lp', url); a.innerHTML = label;
    });
  }
  function renderEnd(){
    var t = PAGE_T; if(!t || !S.mode) return;
    if(onLesson()){ var ob = $('#lpEnd'); if(ob) ob.parentNode.removeChild(ob); lessonNext(); return; }
    var box = $('#lpEnd');
    if(!box){ var at = endAnchor(); if(!at) return; box = document.createElement('section'); box.id = 'lpEnd'; box.className = 'lp-endcard'; box.setAttribute('aria-label', 'Your path'); if(at.before) at.el.parentNode.insertBefore(box, at.el); else at.el.appendChild(box); }
    var st = stops(), here = -1; st.forEach(function(s, i){ if(s.kind === 'topic' && s.id === t.id) here = i; });
    var n = nowStop(), inner;
    if(here >= 0 && (st[here].state === 'now' || st[here].state === 'todo') && !isF(t.id)){
      inner = '<div class="tx"><p class="lp-k">On your path · this stop</p><h3>' + esc(tName(t)) + '</h3><p>' + (lessonDone(t) || !t.l ? 'Done with the notes and some practice? Mark it and the path moves on.' : 'Finishing the interactive lesson moves the path on by itself. Using the notes and practice instead? Mark it done when you are ready.') + '</p></div>' + stepList(t, false) +
        '<div class="act"><button type="button" class="lp-btn gold" data-act="markdone" data-id="' + esc(t.id) + '">Mark done</button><a class="lp-link" href="' + esc(home()) + '">Back to your path</a></div>';
    } else if(isF(t.id) && (here >= 0 || S.mode !== 'class' || t.id === S.anchor)){
      if(S.mode === 'class' && t.id === S.anchor && S.ack.anchor !== t.id){
        inner = '<div class="tx"><p class="lp-k">Your class topic is done</p><h3>What is your class on now?</h3><p>The path does not guess what your teacher does next. Tell it, and it lines up what you need.</p></div><span></span><div class="act"><button type="button" class="lp-btn gold" data-act="picker">Something new</button><button type="button" class="lp-link" data-act="still">Still on ' + esc(lower(t.t)) + '</button></div>';
      } else {
        inner = '<div class="tx"><p class="lp-k">Done · next on your path</p><h3>' + esc(n ? (n.kind === 'topic' ? tName(BY[n.id]) : n.title) : 'Path complete') + '</h3><p>' + (n && n.cls ? 'Your class topic.' : n && n.pre ? 'Needed before your class topic.' : 'Pick up right where the path goes next.') + '</p></div><span></span><div class="act">' + (n && stopUrl(n) ? '<a class="lp-btn gold" href="' + esc(stopUrl(n)) + '">Continue</a>' : '') + '<a class="lp-link" href="' + esc(home()) + '">Back to your path</a></div>';
      }
    } else if(S.mode === 'class' && !S.ack['off:' + t.id]){
      inner = '<div class="tx"><p class="lp-k">Not on your path right now</p><h3>Is your class on ' + esc(lower(t.t)) + ' now?</h3><p>Say yes and the path re-centers here. Everything you have done stays done.</p></div><span></span><div class="act"><button type="button" class="lp-btn gold" data-act="anchor" data-id="' + esc(t.id) + '">Yes, my class is on this</button><button type="button" class="lp-link" data-act="offno" data-id="' + esc(t.id) + '">No, just looking</button></div>';
    } else if(S.mode === 'cram' && S.cram.kind === 'test' && here < 0){
      inner = '<div class="tx"><p class="lp-k">Not on your test list</p><h3>Is ' + esc(lower(t.t)) + ' on your test?</h3></div><span></span><div class="act"><button type="button" class="lp-btn gold" data-act="togglecram" data-id="' + esc(t.id) + '">Add it to my test</button><a class="lp-link" href="' + esc(home()) + '">Back to your path</a></div>';
    } else {
      inner = '<div class="tx"><p class="lp-k">Your path</p><h3>Up next: ' + esc(n ? (n.kind === 'topic' ? BY[n.id].t : n.title) : 'nothing left') + '</h3></div><span></span><div class="act">' + (n && stopUrl(n) ? '<a class="lp-btn gold" href="' + esc(stopUrl(n)) + '">Continue your path</a>' : '') + '<a class="lp-link" href="' + esc(home()) + '">Open your path</a></div>';
    }
    box.innerHTML = '<div class="lp-det">' + inner + '</div>';
  }

  /* ---------- the end of each section of the textbook ----------
     The textbook (learn.html, NREMT study-notes.html) is many topics on one page, each a section.bk-sec[id]. Each
     topic gets the same card as a lesson or notes page, small: Mark done while it is a stop to do, Done and what is
     next once it is done. NREMT's topics are chapters, so the card goes after the chapter's last section. It sits
     in the section's .rt-end strip (read-toggle.js: Previous topic / Next topic) when there is one. */
  function bookTopic(id){ if(BY[id]) return BY[id]; if(D.kind === 'nremt'){ var m = /^ch(\d+)-/.exec(id); if(m && BY['ch' + m[1]]) return BY['ch' + m[1]]; } return null; }
  function secCard(t){
    var st = stops(), here = -1, n = nowStop(); st.forEach(function(s, i){ if(s.kind === 'topic' && s.id === t.id) here = i; });
    if(isF(t.id)){
      var nx = n && n.kind === 'topic' && n.id === t.id ? null : n;
      return '<div class="tx"><p class="lp-k">' + sm(ICON.check, 14) + ' Done</p>' + (nx ? '<p>Up next on your path: <b>' + esc(nx.kind === 'topic' ? tName(BY[nx.id]) : nx.title) + '</b></p>' : '') + '</div>' +
        '<div class="act">' + (nx && stopUrl(nx) ? '<a class="lp-btn sm gold" href="' + esc(stopUrl(nx)) + '">Continue</a>' : '') + '</div>';
    }
    if(S.mode === 'cram' && here < 0) return '';
    return '<div class="tx"><p class="lp-k">' + (here >= 0 && st[here].state === 'now' ? 'On your path · up next' : 'On your path') + '</p><p>' + (t.l && !lessonDone(t) ? 'Read it here, or finish the interactive lesson. ' : '') + 'Mark it done when you are ready.</p></div>' +
      '<div class="act"><button type="button" class="lp-btn sm gold" data-act="markdone" data-id="' + esc(t.id) + '">Mark done</button><a class="lp-link" href="' + esc(home()) + '">Your path</a></div>';
  }
  function renderBook(){
    if(!BOOK || !S.mode) return;
    // The cards go in above the section being read too: it stays where it is on the screen.
    var anc = $$('main.tb-main section.bk-sec[id]').filter(function(x){ return !x.hidden && x.getBoundingClientRect().bottom > 90; })[0], ay = anc && anc.getBoundingClientRect().top;
    bookCards();
    if(anc){ var d = anc.getBoundingClientRect().top - ay; if(Math.abs(d) > 1) window.scrollBy(0, d); }
  }
  function bookCards(){
    var secs = $$('main.tb-main section.bk-sec[id]'), last = {};
    secs.forEach(function(sec){ var t = bookTopic(sec.id); if(t) last[t.id] = sec; });
    secs.forEach(function(sec){
      var t = bookTopic(sec.id), box = $(':scope > .lp-secend, :scope > .rt-end > .lp-secend', sec);
      if(!t || last[t.id] !== sec){ if(box) box.remove(); return; }
      var html = secCard(t), key = t.id + '|' + html.length + '|' + html.slice(0, 80) + html.slice(-120);
      if(!html){ if(box) box.remove(); return; }
      if(!box){
        box = document.createElement('div'); box.className = 'lp-secend'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Your path: ' + tName(t));
        var strip = $(':scope > .rt-end', sec), mark = $(':scope > .tb-section-end', sec);
        if(strip) strip.insertBefore(box, strip.firstChild); else if(mark) sec.insertBefore(box, mark); else sec.appendChild(box);
      }
      if(box.getAttribute('data-k') !== key){ box.setAttribute('data-k', key); box.innerHTML = html; }
    });
  }

  /* ---------- dialogs ---------- */
  var ov, mod, tst, onPick = null;
  function ensureUi(){
    if(ov) return;
    ov = document.createElement('div'); ov.className = 'lp-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Your path');
    mod = document.createElement('div'); mod.className = 'lp-mod'; ov.appendChild(mod); document.body.appendChild(ov);
    tst = document.createElement('div'); tst.className = 'lp-toast'; tst.setAttribute('role', 'status'); tst.hidden = true; document.body.appendChild(tst);
    ov.addEventListener('click', function(e){ if(e.target === ov){ closeM(); return; } var b = e.target.closest('[data-pick]'); if(b && onPick) onPick(b.getAttribute('data-pick')); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && ov.classList.contains('open')) closeM(); });
  }
  var lastFocus = null;
  function openM(html){ ensureUi(); onPick = null; lastFocus = document.activeElement; mod.innerHTML = html; ov.classList.add('open'); var f = $('.lp-opt,[data-dl],[data-ck],input,.lp-btn', mod) || $('button', mod); if(f) f.focus({ preventScroll: true }); }
  /* First visit, Start pressed with no path yet: ask once. "Make my path" opens the setup; skipping marks the path as
     "follow the course order" (as the setup's own skip does) and goes on to the stop. */
  function openFirst(href){
    openM('<div class="hd"><div><h2>Make your <span>path</span> first</h2><p class="lp-sub">Three quick questions, and it starts in the right place for you.</p></div><button type="button" class="x" data-act="close">Close</button></div><div class="lp-row"><button type="button" class="lp-btn gold" data-act="setup">Make my path</button><a class="lp-link" href="' + esc(href) + '" data-act="skipgo">Skip, start now</a></div>');
  }
  function closeM(){ if(!ov) return; ov.classList.remove('open'); if(lastFocus && lastFocus.focus) try{ lastFocus.focus(); }catch(e){} }
  function toast(m){ ensureUi(); tst.textContent = m; tst.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function(){ tst.hidden = true; }, 2800); }

  function searchHits(q){
    q = (q || '').toLowerCase().trim(); if(!q) return null;
    var hit = {}; T.forEach(function(t){ if(t.t.toLowerCase().indexOf(q) >= 0 || t.n === q || (t.s || []).some(function(w){ return w.indexOf(q) >= 0 || (q.length > 3 && q.indexOf(w) >= 0); })) hit[t.id] = 1; });
    return hit;
  }
  function listHTML(q, sel, multi){
    var hit = searchHits(q), out = '';
    U.forEach(function(u, ui){
      var ts = T.filter(function(t){ return t.u === ui && (!hit || hit[t.id]); }); if(!ts.length) return;
      out += '<p class="u">' + esc(unitLabel(u)) + '</p>' + ts.map(function(t){
        var on = multi ? sel.indexOf(t.id) >= 0 : t.id === sel;
        return '<button type="button" ' + (multi ? 'data-mt' : 'data-pick') + '="' + esc(t.id) + '" aria-pressed="' + on + '"><span>' + esc(t.t) + '</span><small>' + esc(t.n) + '</small></button>';
      }).join('');
    });
    return out || '<p class="u">No match. Try another word, or clear the search and browse.</p>';
  }
  function pickerHTML(sel){
    return (sel ? '<div class="lp-picked">' + sm(ICON.flag, 20) + esc(BY[sel].t) + ' <span style="font-weight:700;color:var(--muted)">· ' + esc(U[BY[sel].u].label) + '</span></div>' : '') +
      '<input class="lp-in" type="search" id="lpFind" placeholder="Search a topic or a word from class" aria-label="Search a topic" autocomplete="off"><div class="lp-list" id="lpFound">' + listHTML('', sel, false) + '</div><p class="lp-sub">Can’t find it? Pick the closest topic. You can change it any time.</p>';
  }
  function bindFind(sel, multi){ var f = $('#lpFind', mod); if(f) f.addEventListener('input', function(){ $('#lpFound', mod).innerHTML = listHTML(f.value, sel, multi); bindMulti(); }); }

  /* Setup */
  var SU;
  function openSetup(){ SU = { exams: (S.exams || []).slice(), hrs: S.hrs || '', style: S.style || '', learn: S.mode === 'self' && S.dl === 'none', how: S.mode === 'cram' ? null : S.mode, start: 'begin', known: {}, anchor: S.anchor, covered: {}, dl: examDate() ? (D.exam.date && examDate() === D.exam.date ? 'exam' : 'date') : (D.exam.date ? 'exam' : 'none'), date: examDate() || '', ckind: S.cram.kind || 'test', ctopics: S.cram.topics.slice(), cdate: S.cram.date || isoIn(7), i: 0 }; stepSetup(); }
  function suSteps(){
    if(SU.how === 'self') return ['how', 'start'].concat(SU.start === 'some' ? ['known'] : []).concat(SU.learn ? ['time'] : ['deadline', 'time', 'style']);
    if(SU.how === 'class') return ['how', 'on', 'covered', 'deadline', 'time'];
    if(SU.how === 'cram') return ['how', 'what'].concat(SU.ckind === 'test' ? ['topics', 'when'] : D.exam.date ? [] : ['when']);
    return ['how'];
  }
  function covHTML(map, anchor){
    return '<div class="lp-cov">' + U.map(function(u, ui){
      var ts = T.filter(function(t){ return t.u === ui && t.id !== anchor; }); if(!ts.length) return '';
      var all = ts.every(function(t){ return map[t.id]; }), some = ts.some(function(t){ return map[t.id]; }), open = (some && !all) || (anchor && BY[anchor].u === ui);
      return '<div><label><input type="checkbox" data-unit="' + ui + '"' + (all ? ' checked' : '') + '>' + esc(unitLabel(u)) + '</label>' +
        (open ? '<div class="sub2">' + ts.map(function(t){ return '<label><input type="checkbox" data-tp="' + esc(t.id) + '"' + (map[t.id] ? ' checked' : '') + '>' + esc(tName(t)) + '</label>'; }).join('') + '</div>'
          : '<button type="button" class="lp-link" style="margin:4px 0 4px 30px;font-size:13px" data-openu="' + ui + '">pick topics</button>') + '</div>';
    }).join('') + '</div>';
  }
  function stepSetup(){
    var steps = suSteps(), id = steps[SU.i], last = SU.how && SU.i === steps.length - 1, body = '', canNext = true;
    if(id === 'how'){
      // Owner 2026-12-08: how are you using LevlPrep (docs/guided-path.md, "Course home round 4").
      var hw = SU.how === 'self' ? (SU.learn ? 'learn' : SU.unsure ? 'unsure' : 'self') : SU.how;
      body = '<p class="lp-q">How are you using LevlPrep?</p><div class="lp-opts">' + [['class', 'Alongside my class', 'Your path follows the ' + UW() + ' your class is on.', ICON.cls], ['self', D.exam.date ? 'On my own for the ' + D.exam.label : 'On my own, with a date', 'Every topic done before exam prep starts.', ICON.self], ['learn', 'Just learning', 'Course order, no deadline.', ICON.book], ['cram', 'Cramming for a test', 'A short path to a class test or the exam, weakest topics first.', ICON.bolt], ['unsure', 'Not sure', 'Course order. Change it any time.', ICON.arrow]].map(function(o){
        return '<button type="button" class="lp-opt" data-how="' + o[0] + '" aria-pressed="' + (hw === o[0]) + '"><span class="ic">' + o[3] + '</span><span><b>' + esc(o[1]) + '</b><small>' + o[2] + '</small></span></button>'; }).join('') + '</div>';
      canNext = !!SU.how;
    }
    if(id === 'time') body = '<p class="lp-q">How much time a week?</p><div class="lp-opts">' + [['2', '1 to 2 hours', 'About 2 topics a week, with their reviews.'], ['4', '3 to 4 hours', 'About 4 topics a week, with their reviews.'], ['6', '5 or more hours', 'About 6 topics a week, with their reviews.'], ['', 'Not sure', 'We start you at 3 to 4 hours.']].map(function(o){
      return '<button type="button" class="lp-opt" data-hrs="' + o[0] + '" aria-pressed="' + (SU.hrs === o[0]) + '"><span><b>' + o[1] + '</b><small>' + o[2] + '</small></span></button>'; }).join('') + '</div>';
    if(id === 'style') body = '<p class="lp-q">How do you like to learn?</p><div class="lp-opts">' + [['', 'Lesson first, then questions', 'Read or play the lesson, then 8 practice questions.'], ['q', 'Questions first, then the lesson', 'Try a few questions cold, then the lesson explains them. Trying first helps it stick.'], ['u', 'Not sure', 'Lesson first.']].map(function(o){
      return '<button type="button" class="lp-opt" data-sty="' + o[0] + '" aria-pressed="' + (SU.style === o[0]) + '"><span><b>' + o[1] + '</b><small>' + o[2] + '</small></span></button>'; }).join('') + '</div>';
    if(id === 'start') body = '<p class="lp-q">Where do you start?</p><div class="lp-opts">' + [['begin', 'From the beginning', D.parts ? esc(D.parts[0].t) + '.' : 'The first topic of the course.']].concat((D.parts || []).slice(1).map(function(p, i){ return ['p' + (i + 1), esc(p.t), 'Starts at ' + esc(lower(U[p.u].label)) + '. Everything before it counts as covered.']; })).concat([['some', 'I have covered some units', 'Tick them. You can take a quick check to make sure.'], ['unsure', 'Not sure', 'From the beginning. Use &ldquo;Already know it?&rdquo; on any stop.']]).map(function(o){
      return '<button type="button" class="lp-opt" data-start="' + o[0] + '" aria-pressed="' + (SU.start === o[0]) + '"><span><b>' + o[1] + '</b><small>' + o[2] + '</small></span></button>'; }).join('') + '</div>';
    if(id === 'known') body = '<p class="lp-q">What do you already know?</p><p class="lp-sub">Tick whole ' + (D.kind === 'ap' ? 'units' : 'chapters') + ', or open one to pick topics. Not sure? Leave it. A quick check on the path can skip it later.</p>' + covHTML(SU.known, null);
    if(id === 'on'){ body = '<p class="lp-q">What is your class on right now?</p>' + pickerHTML(SU.anchor); canNext = !!SU.anchor; }
    if(id === 'covered'){
      var a = BY[SU.anchor];
      var as = stretchOf(a.i).c; if(!SU.pre){ SU.pre = 1; T.forEach(function(t){ if(t.i < as.from) SU.covered[t.id] = 1; }); }
      body = '<p class="lp-q">What has your class already covered?</p><p class="lp-sub">We guessed everything before ' + esc(lower(U[as.u].label)) + '. Fix anything that is wrong. Classes go in all kinds of orders, and that is fine.</p>' + covHTML(SU.covered, a.id);
    }
    if(id === 'deadline' && (D.kind === 'anp' || D.kind === 'ochem') && SU.how === 'self' && !SU.learn){
      var ex = (SU.exams || []).concat(['', '', '', '']).slice(0, 4);
      body = '<p class="lp-q">When are your class exams?</p><p class="lp-sub">Add the ones you know. Each gets a practice test 3 to 5 days before it. Leave them blank if you are not sure.</p>' +
        ex.map(function(v, i){ return '<label class="lp-sub" for="lpEx' + i + '">Exam ' + (i + 1) + '</label><input class="lp-in" type="date" id="lpEx' + i + '" data-ex="' + i + '" value="' + esc(v) + '">'; }).join('');
    }
    else if(id === 'deadline'){
      var opts = D.exam.date ? [['exam', 'The ' + D.exam.label + ' (' + niceDate(D.exam.date) + ')'], ['date', 'A different date'], ['none', 'No deadline']] : [['date', 'Pick a date'], ['none', 'No deadline']];
      body = '<p class="lp-q">Is there a deadline?</p><div class="lp-ch">' + opts.map(function(o){ return '<button type="button" data-dl="' + o[0] + '" aria-pressed="' + (SU.dl === o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>' +
        (SU.dl === 'date' ? '<label class="lp-sub" for="lpDate">Your ' + esc(D.exam.label) + ' date</label><input class="lp-in" type="date" id="lpDate" value="' + esc(SU.date || '') + '">' : '') +
        '<p class="lp-sub">This sets your weekly goal and pace. Nothing locks.</p>';
      canNext = SU.dl !== 'date' || !!SU.date;
    }
    if(id === 'what') body = '<p class="lp-q">What is the test?</p><div class="lp-opts">' + [['test', 'A class test', 'A ' + UW() + ' test or quiz on a few topics.'], ['exam', 'The ' + D.exam.label, 'The whole course, weakest topics first.']].map(function(o){
      return '<button type="button" class="lp-opt" data-ck="' + o[0] + '" aria-pressed="' + (SU.ckind === o[0]) + '"><span><b>' + esc(o[1]) + '</b><small>' + o[2] + '</small></span></button>'; }).join('') + '</div>';
    if(id === 'topics'){ body = '<p class="lp-q">Which topics are on it?</p><p class="lp-sub">Pick as many as you need. A review sheet from your teacher helps here.</p><input class="lp-in" type="search" id="lpFind" placeholder="Search a topic" aria-label="Search a topic" autocomplete="off"><div class="lp-list" id="lpFound">' + listHTML('', SU.ctopics, true) + '</div>'; canNext = SU.ctopics.length > 0; }
    if(id === 'when') body = '<p class="lp-q">When is it?</p><input class="lp-in" type="date" id="lpDate" value="' + esc(SU.ckind === 'test' ? SU.cdate : (SU.date || isoIn(30))) + '" aria-label="Date"><p class="lp-sub">The path ends on that day, then asks what is next.</p>';
    var dots = '<div class="lp-dots" aria-hidden="true">' + steps.map(function(s, i){ return '<i class="' + (i <= SU.i ? 'on' : '') + '"></i>'; }).join('') + (SU.how ? '' : '<i></i><i></i>') + '</div>';
    openM('<div class="hd"><div><span class="lp-pill">' + esc(D.name) + '</span><h2>' + (SU.i === 0 ? 'Make your <span>path.</span>' : 'Your <span>path</span>') + '</h2>' + dots + '</div><button type="button" class="x" data-act="skip">Skip, follow the course order</button></div>' + body +
      '<div class="lp-foot">' + (SU.i > 0 ? '<button type="button" class="lp-link" data-act="suback">Back</button>' : '<span></span>') + '<button type="button" class="lp-btn" data-act="sunext"' + (canNext ? '' : ' disabled') + '>' + (last ? 'Make my path' : 'Next') + '</button></div>');
    bindSetup();
  }
  function bindMulti(){
    $$('[data-mt]', mod).forEach(function(b){ b.onclick = function(){ var id = b.getAttribute('data-mt'), i = SU.ctopics.indexOf(id); if(i >= 0) SU.ctopics.splice(i, 1); else SU.ctopics.push(id); b.setAttribute('aria-pressed', i < 0); var nx = $('[data-act="sunext"]', mod); if(nx) nx.disabled = !SU.ctopics.length; }; });
  }
  function bindSetup(){
    var id = suSteps()[SU.i];
    $$('[data-how]', mod).forEach(function(b){ b.onclick = function(){ var h = b.getAttribute('data-how'); SU.learn = h === 'learn'; SU.unsure = h === 'unsure'; SU.how = h === 'class' ? 'class' : h === 'cram' ? 'cram' : 'self'; /* cramming builds the path (owner 2026-12-14; it replaces the cram kit) */ if(SU.learn || SU.unsure) SU.dl = 'none'; else if(h === 'self' && SU.dl === 'none') SU.dl = D.exam.date ? 'exam' : 'date'; stepSetup(); }; });
    $$('[data-hrs]', mod).forEach(function(b){ b.onclick = function(){ SU.hrs = b.getAttribute('data-hrs'); stepSetup(); }; });
    $$('[data-sty]', mod).forEach(function(b){ b.onclick = function(){ SU.style = b.getAttribute('data-sty'); stepSetup(); }; });
    $$('[data-start]', mod).forEach(function(b){ b.onclick = function(){ SU.start = b.getAttribute('data-start'); stepSetup(); }; });
    $$('[data-dl]', mod).forEach(function(b){ b.onclick = function(){ SU.dl = b.getAttribute('data-dl'); stepSetup(); }; });
    // A date was promised, so Next waits for one (owner 2026-12-23).
    var dt = id === 'deadline' && $('#lpDate', mod); if(dt) dt.oninput = dt.onchange = function(){ SU.date = dt.value; var nx = $('[data-act="sunext"]', mod); if(nx) nx.disabled = !dt.value; };
    $$('[data-ck]', mod).forEach(function(b){ b.onclick = function(){ SU.ckind = b.getAttribute('data-ck'); stepSetup(); }; });
    var map = id === 'known' ? SU.known : SU.covered;
    $$('[data-unit]', mod).forEach(function(c){ c.onchange = function(){ var ui = +c.getAttribute('data-unit'); T.forEach(function(t){ if(t.u === ui && t.id !== SU.anchor){ if(c.checked) map[t.id] = 1; else delete map[t.id]; } }); stepSetup(); }; });
    $$('[data-tp]', mod).forEach(function(c){ c.onchange = function(){ var tid = c.getAttribute('data-tp'); if(c.checked) map[tid] = 1; else delete map[tid]; }; });
    $$('[data-openu]', mod).forEach(function(b){ b.onclick = function(){ var ui = +b.getAttribute('data-openu'); b.insertAdjacentHTML('afterend', '<div class="sub2">' + T.filter(function(t){ return t.u === ui && t.id !== SU.anchor; }).map(function(t){ return '<label><input type="checkbox" data-tp="' + esc(t.id) + '"' + (map[t.id] ? ' checked' : '') + '>' + esc(tName(t)) + '</label>'; }).join('') + '</div>'); b.remove(); bindSetup(); }; });
    if(id === 'on'){ bindFind(SU.anchor, false); onPick = function(tid){ SU.anchor = tid; SU.pre = 0; SU.covered = {}; stepSetup(); }; }
    if(id === 'topics'){ bindFind(SU.ctopics, true); bindMulti(); }
    $$('[data-ex]', mod).forEach(function(x){ x.onchange = function(){ SU.exams = SU.exams || []; SU.exams[+x.getAttribute('data-ex')] = x.value; }; });
    var dt = $('#lpDate', mod); if(dt) dt.onchange = function(){ if(id === 'when' && SU.ckind === 'test') SU.cdate = dt.value; else SU.date = dt.value; };
  }
  function applySetup(){
    var keep = S.done, ack = S.ack, made = S.made, base = S.base; S = blank(); S.done = keep; S.ack = {}; S.mode = SU.how; S.seen = Date.now(); S.made = made; S.base = base; S.hrs = SU.hrs || ''; S.style = SU.style === 'q' ? 'q' : '';
    var exs = (SU.exams || []).filter(function(x){ return /^\d{4}-\d{2}-\d{2}$/.test(x || ''); }).sort(); S.exams = exs;
    if(exs.length && SU.how === 'self'){ SU.dl = 'date'; SU.date = exs[exs.length - 1]; }
    // Starting at a later part: the chapters before it are covered, not done, so progress stays honest.
    if(SU.how === 'self' && /^p\d$/.test(SU.start) && D.parts){ var from = D.parts[+SU.start.slice(1)].u; T.forEach(function(t){ if(t.u < from) S.covered[t.id] = 1; }); }
    if(SU.how === 'self'){ for(var k in SU.known) S.done[k] = 1; S.dl = SU.dl; }
    if(SU.how === 'class'){ S.anchor = SU.anchor; S.covered = SU.covered; S.dl = SU.dl; }
    if(SU.how === 'cram'){ S.cram = { kind: SU.ckind, topics: SU.ctopics.slice(), date: SU.ckind === 'test' ? SU.cdate : '' }; if(SU.ckind === 'exam' && SU.date && !D.exam.date) setExamDate(SU.date); }
    if((SU.how === 'self' || SU.how === 'class') && SU.dl === 'date' && SU.date) setExamDate(SU.date);
    if((SU.how === 'self' || SU.how === 'class') && SU.dl === 'exam' && D.exam.date){ try{ if(localStorage.getItem(EXAM_KEY) === 'none') localStorage.removeItem(EXAM_KEY); }catch(e){} }
    save(); closeM(); track('path_made', { mode: S.mode, use: SU.how !== 'self' ? SU.how : SU.learn ? 'learn' : SU.unsure ? 'unsure' : 'self' });
    if(!$('#lpHome')){ location.href = home(); return; }
    SEL = null; renderAll();
    var kn = Object.keys(SU.known || {}).filter(function(k){ return BY[k]; });
    if(SU.how === 'self' && kn.length && D.practice) openM('<div class="hd"><div><span class="lp-pill">Optional</span><h2>Want to <span>make sure?</span></h2><p class="lp-sub">Those topics count as done. A few questions on them shows how solid they are, and their colors fill in on your path.</p></div><button type="button" class="x" data-act="close">No thanks</button></div><div class="lp-row"><a class="lp-btn" href="' + esc(practiceUrl(BY[kn[0]])) + '">Take a quick check</a><button type="button" class="lp-link" data-act="close">Not now</button></div>');
    else toast('Path made. You can change it any time.');
  }
  function openPicker(){
    openM('<div class="hd"><div><span class="lp-pill">Alongside a class</span><h2>My class <span>is on…</span></h2><p class="lp-sub">Pick what your class is doing now. The path re-centers there, and everything you have done stays done.</p></div><button type="button" class="x" data-act="close">Close</button></div>' + pickerHTML(S.anchor));
    bindFind(S.anchor, false); onPick = function(tid){ closeM(); setAnchor(tid); };
  }
  function setAnchor(tid){
    if(S.anchor && S.anchor !== tid && !courseDone(S.anchor) && !S.done[S.anchor]) S.covered[S.anchor] = 1;
    S.anchor = tid; delete S.covered[tid]; S.mode = 'class'; delete S.ack['off:' + tid]; S.ack.anchor = null; SEL = null; save();
    track('path_recentered', {}); toast('Path updated: your class is on ' + BY[tid].t + '.'); renderAll();
  }
  function openTopic(tid){
    var t = BY[tid], m = S.mode, acts = '';
    if(m === 'class') acts = '<button type="button" class="lp-btn" data-act="anchor" data-id="' + esc(tid) + '">My class is on this now</button>' + (courseDone(tid) ? '' : '<button type="button" class="lp-btn ghost" data-act="togglecov" data-id="' + esc(tid) + '">' + (S.covered[tid] ? 'Not covered yet' : 'Mark as covered in class') + '</button>');
    else if(m === 'cram' && S.cram.kind === 'test') acts = '<button type="button" class="lp-btn" data-act="togglecram" data-id="' + esc(tid) + '">' + (S.cram.topics.indexOf(tid) >= 0 ? 'Take it off my test' : 'Add it to my test') + '</button>';
    else acts = courseDone(tid) ? '' : '<button type="button" class="lp-btn ghost" data-act="toggledone" data-id="' + esc(tid) + '">' + (S.done[tid] ? 'Mark as not done' : 'I already know this') + '</button>';
    openM('<div class="hd"><div><span class="lp-pill">' + esc(unitLabel(U[t.u])) + '</span><h2>' + esc(tName(t)) + '</h2><p class="lp-sub">' + (courseDone(tid) ? 'Done.' : S.covered[tid] ? 'Covered in class.' : S.done[tid] ? 'Marked as done.' : 'Not started.') + (t.l && !t.f ? ' The notes are free; the interactive lesson is in Premium.' : '') + '</p></div><button type="button" class="x" data-act="close">Close</button></div><div class="lp-row">' + acts + '<a class="lp-link" href="' + esc(startUrl(t)) + '">Open it</a></div>');
  }
  function openCheck(tid){
    var t = BY[tid];
    openM('<div class="hd"><div><span class="lp-pill">Quick check</span><h2>Know <span>' + esc(lower(t.t)) + '</span> already?</h2><p class="lp-sub">Try a few questions on it first. If they go well, mark it done. If not, it stays on your path, no harm done.</p></div><button type="button" class="x" data-act="close">Close</button></div><div class="lp-row"><a class="lp-btn" href="' + esc(practiceUrl(t)) + '">Try the questions</a><button type="button" class="lp-link" data-act="markdone" data-id="' + esc(tid) + '">I already know it, mark it done</button></div>');
  }
  function maybeCheckin(){
    var away = S.seen ? (Date.now() - S.seen) / 864e5 : 0;
    BEHIND = away >= 3 && !!pace() && S.ack.behind !== today();
    if(away >= 3 && S.mode === 'class' && S.anchor && !isF(S.anchor)){
      openM('<div class="hd"><div><span class="lp-pill">Welcome back</span><h2>Is your class still on <span>' + esc(lower(BY[S.anchor].t)) + '?</span></h2><p class="lp-sub">It has been a few days. One tap keeps your path matched to your class.</p></div></div><div class="lp-opts"><button type="button" class="lp-opt" data-act="close"><span class="ic">' + sm(ICON.check, 22) + '</span><span><b>Still on it</b><small>Keep the path as it is.</small></span></button><button type="button" class="lp-opt" data-act="picker"><span class="ic">' + sm(ICON.arrow, 22) + '</span><span><b>We moved on</b><small>Pick what your class is on now.</small></span></button></div>');
    }
    S.seen = Date.now(); save();
  }
  var BEHIND = false;

  /* ---------- events ---------- */
  function onClick(e){
    var a = e.target.closest('[data-act]'), sp = e.target.closest('#lpUnits [data-stop]'), tu = e.target.closest('#tpUnits [data-tp]'), ta = e.target.closest('#tpUnits a[data-topic]');
    if(tu){ pickUnit(tu); return; }
    if(ta){ track('topic_open', {}); return; }
    if(sp){ var sk = sp.getAttribute('data-stop'), so = null; GS.forEach(function(g){ g.stops.forEach(function(x){ if(x.key === sk) so = x; }); });
      if(!so) return; var ti = so.kind === 'topic' ? so.id : so.tid, mm = so.state === 'done' && ti ? mastery(ti) : null;
      if(mm != null && mm < 80){ improve(sp, so, ti, mm); return; }
      var u = stopUrl(so); sp.classList.add('go'); if(u) setTimeout(function(){ location.href = u; }, 120); else select(sk); return; }
    if(!e.target.closest('.lp-pop')){ var op = $('.lp-pop'); if(op) op.remove(); }
    var st0 = e.target.closest('#lpSel .act a.lp-btn.gold');
    if(st0 && !S.mode && !PICKED){ e.preventDefault(); openFirst(st0.getAttribute('href')); return; }
    if(!a || !(a.closest('.lp-ov') || a.closest('#lpHome') || a.closest('#lpEnd') || a.closest('.lp-secend'))) return;
    var act = a.getAttribute('data-act'), id = a.getAttribute('data-id');
    if(act === 'setup') openSetup();
    else if(act === 'cram'){ openSetup(); SU.how = 'cram'; SU.ckind = 'exam'; stepSetup(); }
    else if(act === 'full') toggleFull();
    else if(act === 'find'){ var tp = $('#topics'); track('topic_find', {}); if(tp){ tp.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); var tb = $('#tpUnits .at-u.on'); if(tb) tb.focus({ preventScroll: true }); } }
    else if(act === 'skipgo'){ e.preventDefault(); var to = a.getAttribute('href'); closeM(); if(!S.mode){ S.mode = 'self'; S.seen = Date.now(); save(); track('path_made', { mode: 'skip' }); } location.href = to; }
    else if(act === 'skip'){ closeM(); if(!S.mode){ S.mode = 'self'; S.seen = Date.now(); save(); track('path_made', { mode: 'skip' }); } if(!$('#lpHome')) location.href = home(); else renderAll(); }
    else if(act === 'sunext'){ if(a.disabled) return; var st = suSteps(); if(SU.how && SU.i < st.length - 1){ SU.i++; stepSetup(); } else if(SU.how) applySetup(); }
    else if(act === 'suback'){ SU.i = Math.max(0, SU.i - 1); stepSetup(); }
    else if(act === 'close') closeM();
    else if(act === 'picker') openPicker();
    else if(act === 'anchor'){ closeM(); setAnchor(id); }
    else if(act === 'togglecov'){ if(S.covered[id]) delete S.covered[id]; else S.covered[id] = 1; save(); closeM(); SEL = null; renderAll(); }
    else if(act === 'toggledone'){ if(S.done[id]) delete S.done[id]; else S.done[id] = 1; save(); closeM(); SEL = null; renderAll(); changed(); }
    else if(act === 'togglecram'){ var i = S.cram.topics.indexOf(id); if(i >= 0) S.cram.topics.splice(i, 1); else S.cram.topics.push(id); save(); closeM(); SEL = null; toast(i >= 0 ? 'Taken off your test.' : 'Added to your test.'); renderAll(); }
    else if(act === 'markdone'){ S.done[id] = 1; save(); closeM(); SEL = null; track('path_stop_done', {}); toast('Done. On to the next one.'); renderAll(); changed(); }
    else if(act === 'undone'){ delete S.done[id]; delete S.covered[id]; save(); SEL = null; renderAll(); changed(); }
    else if(act === 'check') openCheck(id);
    else if(act === 'still'){ S.ack.anchor = S.anchor; save(); toast('Okay. Review and gaps while your class finishes it.'); renderAll(); }
    else if(act === 'offno'){ S.ack['off:' + id] = 1; save(); renderAll(); }
    else if(act === 'okbehind'){ BEHIND = false; S.ack.behind = today(); save(); renderHome(); }
    else if(act === 'toexam'){ S.mode = 'cram'; S.cram = { kind: 'exam', topics: [], date: '' }; S.ack.exam = 1; SEL = null; save(); toast('Switched to exam review. Everything you did stays done.'); if(!$('#lpHome')) location.href = home(); else renderAll(); }
    else if(act === 'reviewing'){ S.ack.post = examDate(); S.dl = 'none'; save(); renderHome(); }
    else if(act === 'ackexam'){ S.ack.exam = 1; save(); renderHome(); }
  }

  function improve(btn, s, tid, m){
    var o = $('.lp-pop'); if(o) o.remove();
    var tr = btn.closest('.lp-tr'), W = tr.clientWidth, x = parseFloat(btn.style.left), y = parseFloat(btn.style.top), wide = W >= 560, t = tier(m);
    var left = wide ? (x >= W / 2 ? x + 44 : x - 284) : Math.min(W - 248, x + 36);
    tr.insertAdjacentHTML('beforeend', '<div class="lp-pop" role="dialog" aria-label="Improve this topic" style="top:' + (y - 56) + 'px;left:' + Math.max(4, left) + 'px"><p class="lp-k"><i class="sc" style="background:' + t[0] + '"></i>' + t[1] + ' · ' + m + '%</p><b>' + esc(stopTitle(s)) + '</b><p class="m">8 questions on this topic</p><a class="lp-btn gold" href="' + esc(improveUrl(BY[tid])) + '">Improve it</a></div>');
    var a = $('.lp-pop a'); if(a) a.focus();
  }
  // The textbook rails (*-toc.js, ochem textbook.js) tick what the path marks done too.
  function changed(){ try{ document.dispatchEvent(new CustomEvent('levl:pathchange', { detail: { course: KEY } })); }catch(e){} }
  /* A small summary for the score card on practice pages (assets/course/study.js card, owner 2026-11-07),
     which do not load the path: how much of the path is done and the next stop. */
  function saveSum(){
    try{ var n = nowStop(), done = T.filter(function(t){ return isF(t.id); }).length;
      localStorage.setItem(KEY + '_path_sum_v1', JSON.stringify({ pct: T.length ? Math.round(100 * done / T.length) : 0,
        next: n ? (n.kind === 'topic' ? BY[n.id].t : n.title) : '', href: n ? stopUrl(n) || '' : '', at: Date.now(),
        // The stops still to do, in order, so a finished path stop's score card can name the next one (owner 2026-12-20).
        queue: stops().filter(function(s){ return s.state !== 'done'; }).slice(0, 12).map(function(s){ return { id: s.id, t: s.kind === 'topic' ? (BY[s.id] ? BY[s.id].t : '') : s.title }; }) }));
    }catch(e){}
  }
  function renderAll(){ readProgress(); ACC = null; MAS = null; renderHome(); renderEnd(); renderBook(); saveSum(); }
  var PAGE_T = null, BOOK = false;
  function start(data){
    D = data; U = D.units; if(D.x3){ KINDLBL.test = 'Chapter test'; KINDLBL.exam = 'Final'; KINDLBL.frq = 'Written problem'; } T = D.topics.map(function(t, i){ t.i = i; BY[t.id] = t; return t; });
    S = load(); readProgress();
    BOOK = !$('main.r3-home') && /\/(learn|study-notes)\.html$/.test(location.pathname) && !!$('main.tb-main');
    PAGE_T = $('main.r3-home') || BOOK ? null : pageTopic();
    if(BOOK){ var bq = false, bm = $('main.tb-main'); new MutationObserver(function(){ if(bq) return; bq = true; setTimeout(function(){ bq = false; renderBook(); }, 120); }).observe(bm, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); }
    document.addEventListener('click', onClick);
    if($('#lpHome')) maybeCheckin();
    openExam();
    // A class list arrives after sign-in (assets/class/class-student.js): redraw once it is there.
    if($('#lpHome')) [2500, 7000].forEach(function(ms){ setTimeout(function(){ if(myClass()) renderAll(); }, ms); });
    renderAll();
    // A lesson finishing on this page, or progress from another tab.
    window.addEventListener('levlprep:synced', function(){ S = load(); renderAll(); });
    window.addEventListener('storage', function(e){ if(!e.key || e.key === SK || e.key === D.progress || /ochem_|nremt_lessons/.test(e.key)){ S = load(); renderAll(); } });
    document.addEventListener(KEY + ':progress', function(){ renderAll(); });
    window.addEventListener(KEY + ':progress', function(){ renderAll(); });
    if(PAGE_T && onLesson()){ var lq = false; new MutationObserver(function(){ if(lq) return; lq = true; setTimeout(function(){ lq = false; lessonNext(); }, 150); }).observe($('main') || document.body, { childList: true, subtree: true }); }
    if(PAGE_T){ var was = isF(PAGE_T.id); setInterval(function(){ readProgress(); var nowDone = isF(PAGE_T.id); if(nowDone !== was){ was = nowDone; renderEnd(); } }, 4000); }
    // The ochem textbook marks a section read on the page itself (no storage event in the same tab).
    if(BOOK) document.addEventListener('levl:bookread', function(){ readProgress(); renderBook(); });
    var rt, lw = window.innerWidth; window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ if(window.innerWidth !== lw && $('#lpHome')){ lw = window.innerWidth; drawTrail(); ariaTopics(); } }, 150); });
  }
  /* An exam left open: one card at the top of the course home (owner 2026-12-23, assets/open-work.js). */
  function openExam(){
    var h = $('#lpHome'), k = null;
    try{ k = D.exams && localStorage.getItem(KEY === 'nremt' ? 'nremt_inprogress_exam' : KEY + '_exam_run_v1'); }catch(e){}
    if(!h || !k) return;
    var s = document.createElement('script'); s.src = '/assets/open-work.js';
    s.onload = function(){ window.LevlOpenWork.examCard($('#lpSel') || h, KEY, abs('exams.html').replace('exams.html', '')); }; document.head.appendChild(s);
  }
  window.LevlPath = { course: KEY, open: function(){ if(D) openSetup(); } };
  fetch('/assets/path/' + KEY + '.json', { credentials: 'same-origin' }).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
    if(d && d.v === 1) start(d);
    else loadFail('Refresh the page to try again.');
  }).catch(function(e){ try{ console.error('LevlPath', e); }catch(x){} loadFail('Check your connection and refresh.'); });
  // The first paint (scripts/lib/r3-home.mjs) stays: every section still links its first topic.
  function loadFail(m){ var h = $('#lpHome'); if(!h) return; h.classList.remove('lp-ret'); var n = $('#lpUnits'); if(n) n.insertAdjacentHTML('beforebegin', '<p class="lp-load">Your progress could not load. ' + m + '</p>'); }
})();
