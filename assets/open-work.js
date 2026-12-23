/* Unfinished work a student can come back to (owner 2026-12-23, docs/open-work.md). Loaded only when needed: by
   assets/course/practice-panel.js on Practice, and by assets/course/path.js on a course home while an exam is open.

   1. Practice sets (AP® courses, Genetics, A&P). Kept in this browser as <course>_set_run_v1:
        { v, at, q (the address the set was started with), label, mode, defer, ids, ans: [[id, right, score, pick]], left }
      sets(course).track(rec) is handed to the course's engine as o.track: begin(session) saves a new set, or puts a
      saved one back (answers, score, place); answer(q, res) and end() keep the record. Organic Chemistry keeps the
      same record itself (ochem/assets/practice-page.js); NREMT has its own (nremt/practice-engine.js).
   2. Exams. exam(course) reads the exam each course already saves, for the "Exam in progress" card. */
(function(){
  var W = window, doc = document, DAY = 86400000;
  function read(k){ try{ return JSON.parse(localStorage.getItem(k) || 'null'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clock(ms){ var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; s = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  var CSS = '.ow-card{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;justify-content:space-between;margin:0 0 16px;padding:16px 18px;background:var(--white,#fff);border:2px solid var(--accent,#0B7268);border-radius:16px;box-shadow:var(--lift,0 6px 18px rgba(11,26,51,.08))}' +
    '.ow-card p{margin:0;flex:1 1 200px;min-width:0;color:var(--ink);font:700 16px/1.4 var(--font-ui)}.ow-card small{display:block;margin-top:2px;color:var(--muted);font:600 14px/1.4 var(--font-ui)}' +
    '.ow-acts{display:flex;gap:10px;flex-wrap:wrap}.ow-go,.ow-x{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:12px;font:800 16px var(--font-ui);cursor:pointer;text-decoration:none}' +
    '.ow-go{border:0;background:var(--gold,#FFD23F);color:#0B1A33}.ow-x{border:2px solid var(--line);background:none;color:var(--ink)}' +
    '.ow-go:focus-visible,.ow-x:focus-visible{outline:3px solid var(--ring,#FFD23F);outline-offset:3px}' +
    '.pp-wrap.is-run .ow-card,.pp-wrap.is-go .ow-card,.pp-wrap.is-class .ow-card{display:none}@media print{.ow-card{display:none}}';
  function style(){ if(doc.getElementById('ow-css')) return; var s = doc.createElement('style'); s.id = 'ow-css'; s.textContent = CSS; doc.head.appendChild(s); }

  /* One card, drawn before an element. o: { kind, title, line, go, href | onGo, onDrop } */
  function card(before, o){
    style(); drop(o.kind);
    var d = doc.createElement('div');
    d.className = 'ow-card'; d.setAttribute('data-ow', o.kind); d.setAttribute('role', 'region'); d.setAttribute('aria-label', o.title);
    d.innerHTML = '<p>' + esc(o.title) + '<small>' + esc(o.line) + '</small></p><div class="ow-acts">' +
      (o.href ? '<a class="ow-go" href="' + esc(o.href) + '">' + esc(o.go) + '</a>' : '<button type="button" class="ow-go">' + esc(o.go) + '</button>') +
      (o.onDrop ? '<button type="button" class="ow-x">Discard</button>' : '') + '</div>';
    before.parentNode.insertBefore(d, before);
    if(!o.href) d.querySelector('.ow-go').addEventListener('click', o.onGo);
    if(o.onDrop) d.querySelector('.ow-x').addEventListener('click', function(){ o.onDrop(); d.remove(); });
    return d;
  }
  function drop(kind){ [].forEach.call(doc.querySelectorAll('.ow-card[data-ow="' + kind + '"]'), function(x){ x.remove(); }); }

  /* ---- practice sets ---- */
  function sets(course){
    var KEY = course + '_set_run_v1';
    function get(){ var r = read(KEY); return r && r.v === 1 && r.ids && r.ids.length && r.ans && r.ans.length < r.ids.length ? r : null; }
    function put(r){ try{ localStorage.setItem(KEY, JSON.stringify(r)); }catch(e){} }
    function clear(){ try{ localStorage.removeItem(KEY); }catch(e){} }
    /* o: { rec (a saved set to put back), q, label, mode, defer, left() } */
    function track(o){
      var rec = o.rec || null, r = null, on = false;
      function save(){ if(!on) return; r.at = Date.now(); r.left = o.left ? o.left() : null; put(r); }
      function stamp(){ if(doc.visibilityState === 'hidden') save(); }
      doc.addEventListener('visibilitychange', stamp);
      W.addEventListener('pagehide', save);
      return {
        begin: function(s){
          if(s.mode === 'retry'){ on = false; return; }   // retrying misses is not a new set
          var items = s.queue || s.steps.reduce(function(l, b){ return l.concat(b.items); }, []);
          if(!rec){
            r = { v: 1, at: Date.now(), q: o.q, label: o.label, mode: o.mode, defer: !!o.defer, ids: items.map(function(q){ return q.id; }), ans: [], left: null };
            on = true; save(); return;
          }
          var by = {}, was = {};
          if(W.LevlStudy && LevlStudy.order) LevlStudy.order(rec.ans.map(function(a){ return a[0]; }));   // the card's Q numbers
          items.forEach(function(q){ by[q.id] = q; });
          r = rec; rec = null; on = true;
          r.ids = r.ids.filter(function(id){ return by[id]; });       // a question that has left the bank since is dropped
          r.ans = r.ans.filter(function(a){ return by[a[0]]; });
          r.ans.forEach(function(a){
            was[a[0]] = 1; s.firstTry[a[0]] = !!a[1]; s.tries[a[0]] = 1;
            s.results.push({ q: by[a[0]], correct: !!a[1], score: a[2], pick: a[3] });
          });
          if(s.queue){
            s.queue = items.filter(function(q){ return was[q.id]; }).concat(items.filter(function(q){ return !was[q.id]; }));
            s.i = r.ans.length;
          } else {
            // A question set left partway: its answered questions first, the rest asked under the same panel.
            var done = [], rest = [];
            s.steps.forEach(function(b){
              var a = b.items.filter(function(q){ return was[q.id]; }), n = b.items.filter(function(q){ return !was[q.id]; });
              if(a.length) done.push(Object.assign({}, b, { items: a }));
              if(n.length) rest.push(Object.assign({}, b, { items: n }));
            });
            s.steps = done.concat(rest); s.i = done.length;
          }
          save();
        },
        answer: function(q, res){
          if(!on || r.ans.some(function(a){ return a[0] === q.id; })) return;
          r.ans.push([q.id, res.correct ? 1 : 0, res.score, res.pick === undefined ? null : res.pick]);
          save();
        },
        end: function(){ if(on){ on = false; clear(); } }
      };
    }
    return { get: get, clear: clear, track: track };
  }
  function setLine(r){ return r.ans.length + ' of ' + r.ids.length + ' answered' + (r.left > 0 ? ' · ' + clock(r.left) + ' left' : ''); }

  /* ---- exams ---- */
  function exam(course){
    var s, n, of;
    if(course === 'nremt'){
      s = read('nremt_inprogress_exam');
      if(!s || (s.mode !== 'full' && s.mode !== 'cat')) return null;
      of = s.mode === 'full' ? (s.activeIds || s.activeIndices || []).length : 0;
      n = (s.answers || []).filter(function(a){ return a !== null && a !== undefined; }).length;
      return { n: n, of: of, left: s.withTimer ? 7200000 - ((s.savedAt || Date.now()) - s.startTime) : 0 };
    }
    s = read(course + '_exam_run_v1');
    if(!s || s.v !== 1) return null;
    if(course === 'ochem'){
      if(!s.ids || !s.ids.length) return null;
      return { n: (s.choices || []).filter(function(c){ return c !== null; }).length, of: s.ids.length, left: s.deadline ? (typeof s.left === 'number' ? s.left : s.deadline - Date.now()) : 0 };
    }
    if(!s.qs || !s.fs || !(s.qs.length + s.fs.length)) return null;
    return { n: Object.keys(s.res || {}).length, of: s.section > 1 ? 0 : s.qs.length, left: s.limit && s.section !== 0 && s.section < 2.5 ? s.left : 0 };
  }
  function examCard(before, course, base){
    var x = exam(course);
    if(!x){ drop('exam'); return null; }
    var line = x.of ? x.n + ' of ' + x.of + ' answered' : x.n ? x.n + ' answered' : 'Your place is saved';
    return card(before, { kind: 'exam', title: 'Exam in progress', line: line + (x.left > 0 ? ' · ' + clock(x.left) + ' left, paused' : ''), go: 'Resume', href: (base || '') + 'exams.html?resume=1' });
  }

  W.LevlOpenWork = { sets: sets, setLine: setLine, card: card, drop: drop, exam: exam, examCard: examCard, DAY: DAY };
})();
