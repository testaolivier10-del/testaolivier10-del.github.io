/* Shared markup for the study pages (docs/course-shell.md, W-C).

   Each course's engine works out its own numbers; these helpers turn them
   into the same HTML in every course, so the study rail, an empty review
   queue or a free-tier line cannot drift apart again. Styles are in
   assets/course/study.css and base.css. No storage, no course names.

     LevlStudy.rail({ links })              the right-hand rail (other ways to study)
     LevlStudy.stat(label, num, sub, cls)    one .cx-stat tile
     LevlStudy.empty({ num, unit, h, p, actions })   a .cx-empty card body
     LevlStudy.actions([{ href|act, label, primary }])
     LevlStudy.free(html)                    the .cx-free line under Start
     LevlStudy.streak()                      the shared day streak (HubProgress) */
(function(){
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function plural(n, w, ws){ return n + ' ' + (n === 1 ? w : (ws || w + 's')); }
  function stat(label, num, sub, cls){
    return '<div class="cx-stat' + (cls ? ' ' + cls : '') + '"><div class="cx-stat-label">' + label + '</div>' +
      '<div class="cx-stat-num">' + num + '</div>' + (sub ? '<div class="cx-stat-sub">' + sub + '</div>' : '') + '</div>';
  }
  function actions(list){
    return '<div class="cx-actions">' + (list || []).map(function(a){
      var cls = a.primary ? 'btn-press sm' : 'btn-outline';
      return a.href ? '<a class="' + cls + '" href="' + esc(a.href) + '">' + a.label + '</a>'
        : '<button type="button" class="' + cls + '" data-act="' + esc(a.act) + '"' + (a.attrs || '') + '>' + a.label + '</button>';
    }).join('') + '</div>';
  }
  /* The rail beside Practice, Review and Exams: only the other ways to study.
     The "Your numbers" card and the review queue card used to sit here on all
     three pages, repeating what Progress and Review show; Olivier (2026-10-26)
     wants each page to do one job, so o.stats and o.due are accepted and
     ignored, and the numbers stay on Progress. o.links: [{ href, title, sub }]. */
  function rail(o){
    o = o || {};
    if (!o.links || !o.links.length) return '';
    return '<aside class="cx-rail" aria-label="Other ways to study">' +
      '<nav class="cx-links" aria-label="More ways to study">' + o.links.map(function(l){
        return '<a class="cx-link" href="' + esc(l.href) + '"><b>' + l.title + (l.sub ? '<small>' + l.sub + '</small>' : '') + '</b><span aria-hidden="true">&rarr;</span></a>';
      }).join('') + '</nav>' +
    '</aside>';
  }
  /* The review empty state: the due-count tile, a heading, a sentence and
     the actions (Practice / Next lesson / Flashcards). */
  function empty(o){
    return '<div class="cx-empty"><div class="cx-empty-num">' + (o.num || 0) + '<small>' + (o.unit || 'due now') + '</small></div>' +
      '<div><h2>' + o.h + '</h2>' + (o.p ? '<p>' + o.p + '</p>' : '') + (o.extra || '') + actions(o.actions) + '</div></div>';
  }
  function free(html){ return html ? '<p class="cx-free">' + html + '</p>' : ''; }
  /* The free allowance line, the same words in every course, on Practice and
     Review (consistency audit 2026-11, B11). The words live in
     LevlPremium.allowanceLine (assets/premium.js); note is the course's own
     always-free part ("Units 1 and 2 are unlimited."). '' for members. */
  function allowance(course, note){
    var P = window.LevlPremium;
    return P && P.allowanceLine ? P.allowanceLine(course, note) : '';
  }
  function streak(){
    try{ var s = window.HubProgress && window.HubProgress.streak(); return s ? s.current : 0; }catch(e){ return 0; }
  }

  /* The end of a session, one layout in every course (consistency audit
     2026-11, B7): the score, the course's extras (XP, a domain list), what to
     study next, Retry misses, one next step, then the details and, only once
     today's free questions are used, the Premium card.
       o.right, o.total     the score ("11/15")
       o.line, o.sub        the bold line beside it and the small one under it (HTML)
       o.extras             HTML under the score (XP, a breakdown)
       o.next               HTML under "What to study next" ('' leaves the heading out)
       o.retry              { label, act } for Retry misses, or null
       o.step               { label, act|href, why } the one next step, or
       o.stepHtml           a ready next step (LevlNextStep's placeholder)
       o.also               up to two quiet { label, act|href }
       o.more               HTML after the actions (tables, notes)
       o.course             the LevlPremium course key, for the Premium card at the limit
     Buttons carry data-act; the page wires them (LevlStudy.wire). */
  function ctl(cls, a){
    return a.href ? '<a class="' + cls + '" href="' + esc(a.href) + '">' + a.label + '</a>'
      : '<button type="button" class="' + cls + '" data-act="' + esc(a.act) + '">' + a.label + '</button>';
  }
  function atLimit(course){
    var P = window.LevlPremium;
    if(!course || !P || !P.quota) return false;
    try{ var q = P.quota(course); return isFinite(q.limit) && q.left <= 0; }catch(e){ return false; }
  }
  /* At the daily limit the score card ends with the same daily limit card a student meets on the practice page
     (owner 2026-12-19: one card, "Keep going"), not the older summary card. */
  function premiumAtLimit(course, source){
    var P = window.LevlPremium;
    if(!atLimit(course) || !P) return '';
    if(P.gate) return P.gate(course, 'daily-limit', source || 'summary');
    return P.card ? P.card(course, source || 'summary') : '';
  }
  /* Score card v3 (owner approved mockup, 2026-11-07; docs/score-card.md). One layout for every course and mode:
     a course-colour band (kind of session, big result, right/missed bar, a few chips, one handwritten line that
     says what happened, the path line), a white card over its foot (what you missed with the answer and its
     explanation, earned badges, the main button, Retry and quiet links), then topics with mastery arrows and the
     course's breakdowns. Under 5 questions only the band, the misses and the buttons show.
     o: { course, kind, right, total, skipped, unit ('right'), chips: [text], sub, timed: { used, limit, pace },
          missed: [LevlStudy.miss(...)], missedTitle, hand, step, retry, also, stepHtml, extras, next, nextTitle,
          more, kept, estimate: { value, range, label } } */
  /* One missed question for the card, from a question object and the student's pick. Works with every course's
     shapes: options + correct index, a correct list (select all), a number or text answer; anything else shows the
     stem only. stem, options and explanations are the courses' own authored markup. */
  function textOf(h){ var d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function miss(q, pick, href){
    if(!q) return null;
    var opts = q.options || q.choices || q.opts, you = '', ans = '';
    var cor = q.correct != null ? q.correct : q.answer;
    if(opts && typeof cor === 'number'){ ans = opts[cor]; you = typeof pick === 'number' ? opts[pick] : ''; }
    else if(opts && Array.isArray(cor)){ ans = cor.map(function(i){ return opts[i]; }).join(', '); you = Array.isArray(pick) ? pick.map(function(i){ return opts[i]; }).join(', ') : ''; }
    else if(cor != null && typeof cor !== 'object'){ ans = String(cor); you = pick == null || typeof pick === 'object' ? '' : String(pick); }
    var why = q.why && (q.why.correct || (typeof q.why === 'string' ? q.why : '')) || q.explanation || q.rationale || '';
    var yw = q.why && q.why.options && typeof pick === 'number' ? q.why.options[pick] : '';
    return { id: q.id != null ? String(q.id) : '', stem: q.q || q.stem || q.prompt || q.question || '', you: you, ans: ans, why: why, youWhy: yw, href: href || '' };
  }
  /* "I don't know" beside Check (owner 2026-12-23): counts as a miss and shows the answer and the explanation. Options
     are marked here; every other kind of question reveals itself through its own Check, with blanks filled in and
     cleared again. The courses' own question files call this (docs/open-work.md). */
  function idk(o){
    var b = document.createElement('button'), all = function(s){ return [].slice.call(o.body.querySelectorAll(s)); };
    b.type = 'button'; b.className = 'cx-idk'; b.textContent = 'I don\u2019t know';
    o.actions.appendChild(b);
    b.addEventListener('click', function(){
      if(o.busy()) return;
      var q = o.q, cor = [].concat(q.correct);
      if(q.options && typeof cor[0] === 'number' && all('[data-i]').length === q.options.length){
        o.lock();
        o.explain(function(){
          all('[data-i]').forEach(function(x){
            x.setAttribute('aria-disabled', 'true'); x.setAttribute('aria-checked', 'false');
            if(cor.indexOf(+x.getAttribute('data-i')) > -1){ x.classList.add('is-right'); x.insertAdjacentHTML('beforeend', '<span class="sr-only">, correct answer</span>'); }
          });
          o.go(); o.end();
        });
        return;
      }
      var ck = o.actions.querySelector('button'), filled = [];
      o.go();
      all('input:not([type="checkbox"]):not([type="radio"]),textarea').forEach(function(x){ if(!x.value){ x.value = '0'; filled.push(x); x.dispatchEvent(new Event('input', { bubbles: true })); } });
      all('select').forEach(function(x){ if(!x.value){ x.selectedIndex = Math.max(0, x.options.length - 1); filled.push(x); x.dispatchEvent(new Event('change', { bubbles: true })); } });
      all('tr[data-k],[role="radiogroup"]').forEach(function(r){ var h = r.querySelector('[aria-pressed="true"],[aria-checked="true"]'), c = r.querySelector('button'); if(!h && c) c.click(); });
      if(ck && ck !== b){ ck.disabled = false; ck.click(); }
      var t = 0;
      (function tidy(){
        if(!o.done()){ if(++t < 40 && o.busy()) return setTimeout(tidy, 100); o.lock(); o.explain(o.end); if(!o.done()) return; }
        filled.forEach(function(x){ x.value = ''; });
        all('.is-wrong').forEach(function(x){ x.classList.remove('is-wrong'); [].forEach.call(x.querySelectorAll('[class$="-mark no"]'), function(m){ m.remove(); }); });
        all('button,input,select,textarea').forEach(function(x){ x.disabled = true; });
      })();
    });
  }
  /* A question's own markup kept for one summary line: math (MathML, KaTeX) stays as it rendered in the
     question; pictures, tables and block wrappers that would not fit one line are dropped or made inline. */
  function lineHtml(h){
    var d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h);
    [].forEach.call(d.querySelectorAll('img,figure,table,video,audio,iframe,script,style,button,input,select,textarea'), function(x){ x.remove(); });
    [].forEach.call(d.querySelectorAll('svg'), function(x){ if(!x.closest('.katex,math,mjx-container')) x.remove(); });
    [].forEach.call(d.querySelectorAll('p,div,ul,ol,li,h1,h2,h3,h4,blockquote,pre,section'), function(x){ if(x.closest('.katex,math')) return; var sp = document.createElement('span'); while(x.firstChild) sp.appendChild(x.firstChild); sp.appendChild(document.createTextNode(' ')); x.replaceWith(sp); });
    [].forEach.call(d.querySelectorAll('a'), function(x){ var sp = document.createElement('span'); while(x.firstChild) sp.appendChild(x.firstChild); x.replaceWith(sp); });
    return d.innerHTML.trim();
  }
  /* Question numbers on the card ("Q4"): the order this session's answers reached LevlPremium.noteAnswer, which
     every course calls with the question id. Reset after each card. */
  var ORDER = [];
  function qnum(id){ var i = id ? ORDER.indexOf(String(id)) : -1; return i > -1 ? i + 1 : 0; }
  function hookAnswers(){
    var LP = window.LevlPremium;
    if(!LP || !LP.noteAnswer || LP.__cx5) return !!(LP && LP.__cx5);
    var orig = LP.noteAnswer;
    LP.noteAnswer = function(course, correct, qid){
      try{ if(qid != null && ORDER.indexOf(String(qid)) < 0) ORDER.push(String(qid)); }catch(e){}
      return orig.apply(this, arguments);
    };
    LP.__cx5 = 1; return true;
  }
  if(!hookAnswers()){ document.addEventListener('DOMContentLoaded', hookAnswers); window.addEventListener('load', hookAnswers); }
  /* Questions flagged during this session (owner 2026-12-20: a Flagged tab beside Missed). Every course's flag
     button sends levl:flag { course, id, on, stem? }; the stem comes from the event or from the question card. */
  var SESSION_FLAGS = {}, FLAG_ORDER = [];
  document.addEventListener('levl:flag', function(e){
    try{
      var d = e.detail || {}, id = String(d.id);
      if(!d.on){ delete SESSION_FLAGS[id]; FLAG_ORDER = FLAG_ORDER.filter(function(x){ return x !== id; }); return; }
      var stem = d.stem || '';
      if(!stem){
        var b = document.querySelector('.cx-flag[data-flag-id="' + id.replace(/"/g, '') + '"]'), card = b && b.parentNode;
        var st = card && card.querySelector('.cx-q-stem');
        if(st){ var c = st.cloneNode(true); [].forEach.call(c.querySelectorAll('[class$="-q-n"]'), function(x){ x.remove(); }); stem = c.innerHTML; }
      }
      SESSION_FLAGS[id] = { id: id, stem: stem };
      if(FLAG_ORDER.indexOf(id) < 0) FLAG_ORDER.push(id);
    }catch(x){}
  });
  function qtag(id, flag, no){
    var n = no || qnum(id);
    if(n) return '<span class="cx5-qn' + (flag ? ' is-flag' : '') + '">Q' + n + '</span>';
    return flag ? '<span class="cx5-qn is-flag" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3v18h2v-7h11l-2-4 2-4H7V3z"/></svg></span>'
      : '<span class="cx-mq-x" aria-hidden="true">&#x2715;</span>';
  }
  function missedHtml(list, flagged){
    list = (list || []).filter(Boolean); flagged = (flagged || []).filter(function(f){ return f && f.stem; });
    if(!list.length && !flagged.length) return '';
    var row = function(m, i){
      var pair = m.ans ? '<p class="cx-mq-pair">' + (m.you ? '<span class="cx-mq-you"><b>You said</b>' + lineHtml(m.you) + '</span>' : '') +
        '<span class="cx-mq-ans"><b>Answer</b>' + lineHtml(m.ans) + '</span></p>' : '';
      return '<details class="cx-mq"' + (i >= 3 ? ' hidden data-more' : '') + '><summary>' + qtag(m.id, false, m.n) + '<span class="cx-mq-q"><span class="cx-mq-stem">' + lineHtml(m.stem) + '</span></span><span class="cx-mq-ch" aria-hidden="true">&rsaquo;</span></summary>' +
        '<div class="cx-mq-body">' + pair + (m.why ? '<div class="cx-mq-why">' + m.why + '</div>' : '') +
          (m.href ? '<p><a href="' + esc(m.href) + '">Open the lesson</a></p>' : (!m.why && !m.ans ? '<p class="cx-small">The explanation is in the answer list below.</p>' : '')) + '</div></details>';
    };
    var frow = function(f){ return '<div class="cx-mq cx5-frow">' + qtag(f.id, true) + '<span class="cx-mq-q"><span class="cx-mq-stem">' + lineHtml(f.stem) + '</span></span></div>'; };
    var mPane = list.map(row).join('') + (list.length > 3 ? '<button type="button" class="cx-mq-more" data-act="moremiss">Show all ' + list.length + '</button>' : '');
    var fPane = flagged.map(frow).join('');
    var head;
    if(list.length && flagged.length){
      head = '<div class="cx5-tabs" role="tablist"><button type="button" role="tab" class="cx5-tab is-on" aria-selected="true" data-act="tabmiss">Missed ' + list.length + '</button>' +
        '<button type="button" role="tab" class="cx5-tab" aria-selected="false" data-act="tabflag">Flagged ' + flagged.length + '</button></div>';
    } else head = '<div class="cx5-tabs"><span class="cx5-tab is-on">' + (list.length ? 'Missed ' + list.length : 'Flagged ' + flagged.length) + '</span></div>';
    return '<div class="cx-missed">' + head +
      (list.length ? '<div class="cx5-pane" data-pane="miss">' + mPane + '</div>' : '') +
      (flagged.length ? '<div class="cx5-pane" data-pane="flag"' + (list.length ? ' hidden' : '') + '>' + fPane + '</div>' : '') + '</div>';
  }
  /* The handwritten line names something the rest of the card does not already say: the weak spot when a
     breakdown found one, otherwise an honest word on the score. */
  function handLine(o, pct){
    if(o.hand != null) return o.hand;
    if(!o.total) return '';
    if(pct === 100) return o.total >= 3 ? 'Every one right.' : 'All right.';
    if(WEAK) return WEAK + ' cost you the most.';
    if(pct >= 80) return 'Strong set.';
    if(pct >= 50) return 'Getting there.';
    return 'The misses are where it sticks.';
  }
  /* A backlog is not a next step: "Review 555 due questions" reads as a pile (owner 2026-11-14). */
  function capLabel(s){
    return String(s || '').replace(/Review ([\d,]+) due ([a-z]+?)s?\b/g, function(m, n, w){ return +n.replace(/,/g, '') > 20 ? 'Review due ' + w + 's' : m; });
  }
  function stripTags(h){ return String(h || '').replace(/<[^>]*>/g, ''); }
  /* Score card v4 (owner approved canvas, 2026-11-14; docs/score-card.md). Every card answers the same questions:
     how did I do (band: score, one handwritten line, bar, one meta line), what did I get wrong (one line per miss,
     tap for your answer, the answer and why), what next (one main button, one alternative), where did the points
     go (only the areas missed), and every question one tap away. XP, path, badges and "vs last time" are gone. */
  /* Score card v5, design B "split board" (owner approved 2026-12-20; docs/score-card.md). A navy panel on the left
     says how it went (kind and course, the big score, one handwritten line, the level bar with the XP this session
     earned, time on a timed run, and a badge only when one was earned); the white side says what changed (mastery
     for the topics in this set, before and after, and "Path stop done" when a path stop just finished) and what
     was missed, each miss one tap from your answer, the answer and why; a footer holds Back to course, one quiet
     link, Retry misses and the one next step. Streak is not on the card (owner 2026-12-20). */
  function courseHome(o){
    if(o.home) return o.home;
    var seg = (location.pathname.split('/')[1] || '');
    return seg && !/\.html?$/.test(seg) ? '/' + seg + '/' : '/';
  }
  /* Practice again with nothing from the page to call: the same address runs the same settings again; a path stop's
     address without its stop (ps) runs the same topics as ordinary practice. */
  function againHref(PD){
    try{
      var u = new URL(location.href);
      if(PD || u.searchParams.get('ps')){ ['ps', 'pt', 'kind'].forEach(function(k){ u.searchParams.delete(k); }); }
      u.hash = ''; return u.pathname + u.search;
    }catch(e){ return location.pathname + location.search; }
  }
  var FIRST_LOOK = false;
  function masteryHtml(rows){
    // Only what moved; a topic seen for the first time shows this set's score, not a 0% (owner 2026-12-23).
    rows = (rows || []).filter(function(r){ return r.before == null || r.before !== r.after; });
    FIRST_LOOK = rows.length > 0 && rows.every(function(r){ return r.before == null; });
    if(!rows.length) return '';
    var col = function(v){ return v >= 70 ? '#0B7268' : v >= 50 ? '#F2B233' : '#E0685A'; };
    return '<div class="cx5-mast">' + rows.map(function(r){
      var has = r.after != null && r.before != null, a = has ? r.after : Math.round(100 * r.c / r.n), b = r.before;
      var up = b == null || a >= b, delta;
      if(!has) delta = r.c + '/' + r.n + ' right';
      else if(b == null || b === a) delta = a + '%';
      else delta = (up ? '\u25B2 ' : '\u25BC ') + b + '% \u2192 ' + a + '%';
      var name = r.href ? '<a href="' + esc(r.href) + '">' + esc(r.name) + '</a>' : esc(r.name);
      var ghost = b != null && b !== a ? '<i class="cx5-ghost" style="width:' + Math.max(a, b) + '%;background:' + col(a) + '"></i>' : '';
      return '<div class="cx5-mrow"><div class="cx5-mtop"><span class="cx5-mname">' + name + '</span><span class="cx5-mdelta ' + (b != null && b !== a ? (up ? 'is-up' : 'is-down') : '') + '">' + delta + '</span></div>' +
        '<span class="cx5-mbar" aria-hidden="true">' + ghost + '<i class="cx5-mfill" style="--w:' + a + '%;background:' + col(a) + '"></i></span></div>';
    }).join('') + '</div>';
  }
  var ICON_CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';
  var ICON_CLOCK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9FB0CC" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var ICON_BADGE = '<svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l14 8v18l-14 8-14-8V11z" fill="#FFD23F"/><path d="M14 20l4 4 8-8" stroke="#0B1A33" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  var ICON_ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var SPARKS = '<svg class="cx5-sk" width="200" height="110" viewBox="0 0 200 110" aria-hidden="true"><circle cx="120" cy="30" r="5" fill="#2EE6D6"/><circle cx="160" cy="74" r="3" fill="#FFD23F"/><circle cx="84" cy="14" r="3" fill="#F08A7C"/><circle cx="172" cy="22" r="4" fill="#fff" opacity=".5"/><path d="M140 46l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#FFD23F"/></svg>';
  function end(o){
    lastTotal = +(o && o.total) || 0;
    var right = o.right || 0, total = o.total || 0, skip = o.skipped || 0, miss_ = Math.max(0, total - right - skip);
    var pct = total ? Math.round(100 * right / total) : 0, kind = o.kind || 'Practice set', short = total < 5;
    // Finished sessions, for the tracking plan's funnels and the "Was anything confusing?" survey (docs/tracking-plan.md).
    try { if(window.LevlAnalytics && window.LevlAnalytics.ph) window.LevlAnalytics.ph('session-end', { kind: String(kind).slice(0, 32), answered: total - skip, of: total, pct: pct, timed: !!o.timed }); } catch(e){ /* never break the card */ }
    if(o.title == null){ var cn = document.querySelector('.site-header__course-full'); o.title = cn ? cn.textContent : ''; }
    var hand = handLine(o, pct);
    // XP this session: what the course awarded since the last card (levl:xp events), else an "+N XP" chip.
    var gained = SESSION_XP;
    (o.chips || []).concat(o.extras ? [o.extras] : []).forEach(function(c){ var m = /\+\s*([\d,]+)\s*XP/.exec(stripTags(c)); if(m && !gained) gained = +m[1].replace(/,/g, ''); });
    SESSION_XP = 0;
    var lvl = '';
    try{
      var HP = window.HubProgress, L = HP && HP.levelInfo ? HP.levelInfo() : null;
      if(L){
        var now = Math.min(100, 100 * L.into / L.span), was = Math.max(0, 100 * (L.into - gained) / L.span);
        lvl = '<div class="cx5-lvl"><div class="cx5-lvl-t"><span>Level ' + L.level + '</span>' + (gained ? '<b>+' + gained + ' XP</b>' : '') + '</div>' +
          '<span class="cx5-lvl-bar" aria-hidden="true"><i class="cx5-lvl-was" style="width:' + was.toFixed(1) + '%"></i><i class="cx5-lvl-now" style="--w:' + now.toFixed(1) + '%"></i></span>' +
          '<small>' + L.into.toLocaleString('en-US') + ' of ' + L.span.toLocaleString('en-US') + ' to level ' + (L.level + 1) + '</small></div>';
      }
    }catch(e){ lvl = ''; }
    // Small pills: time on a timed run, an estimate, unanswered, the course's own chips (never XP or streak).
    var pills = [];
    if(o.timed) pills.push(ICON_CLOCK + '<span class="cx5-pk">Time</span>' + esc(o.timed.used + (o.timed.limit ? ' of ' + o.timed.limit : '')));
    if(o.estimate) pills.push('<span class="cx5-pk">' + esc(o.estimate.label || 'Estimated score') + '</span>' + esc(o.estimate.value) + (o.estimate.range ? ' (' + esc(o.estimate.range) + ')' : ''));
    if(skip) pills.push(skip + ' unanswered');
    (o.chips || []).forEach(function(c){ var t = stripTags(c); if(t && !/\bXP\b|streak/i.test(t)) pills.push(c); });
    if(o.sub) pills.push(o.sub);
    pills = pills.slice(0, 3);
    var badge = (o.badges || []).filter(Boolean)[0] || '';
    LAST_COURSE = o.course || (document.body && document.body.getAttribute('data-course')) || '';
    var left = '<div class="cx5-left">' + SPARKS +
      '<p class="cx5-kick"><span>' + esc(kind) + '</span>' + (o.title ? '<b>' + esc(o.title) + '</b>' : '') + '</p>' +
      '<div class="cx-endp-score" tabindex="-1"><span class="cx-big" data-n="' + right + '">' + right + '<small> / ' + total + '</small></span>' +
        (hand ? '<span class="cx-hand">' + esc(hand) + '</span>' : '') + '</div>' +
      lvl +
      (pills.length ? '<div class="cx5-pills">' + pills.map(function(p){ return '<span class="cx5-pill">' + p + '</span>'; }).join('') + '</div>' : '') +
      (badge ? '<span class="cx5-badge">' + ICON_BADGE + '<span><b>Badge earned</b> &middot; ' + esc(stripTags(badge)) + '</span></span>' : '') +
    '</div>';
    // A path stop that just finished (assets/path-run.js): a chip here and the next stop as the main button.
    var PD = window.LevlPathDone || null;
    if(PD){ window.LevlPathDone = null; [].forEach.call(document.querySelectorAll('.pr-done'), function(x){ x.remove(); }); }
    var flagged = (o.flagged || FLAG_ORDER.map(function(id){ return SESSION_FLAGS[id]; })).filter(Boolean);
    SESSION_FLAGS = {}; FLAG_ORDER = [];
    var rows = !short && o.next && o.next === LAST_TOPICS_HTML ? LAST_ROWS : null;
    var mast = rows ? masteryHtml(rows) : '';
    if(!mast) rows = null;
    var head = (mast || PD) ? '<div class="cx5-head"><h2>' + (mast && FIRST_LOOK ? 'Where you&rsquo;re starting' : 'What changed') + '</h2>' + (PD ? '<span class="cx5-chip">' + ICON_CHECK + (PD.imp ? 'Practice done' : 'Path stop done') + '</span>' : '') + '</div>' : '';
    var right_ = '<div class="cx5-right cx-endp-card">' + head + mast + missedHtml(o.missed, flagged) +
      (!rows && !short && o.next ? '<h2 class="cx5-h2">Where you lost points</h2>' + o.next : '') + '</div>';
    // Footer, the same words in every course and mode (owner 2026-12-20): Back to course and Practice again on the
    // left; Retry N missed and the one next step on the right. The next step is "Next: <stop>" after a path stop,
    // else the course's recommendation (LevlNextStep or o.step); with none, Practice again becomes the main button.
    var isAgain = function(x){ return x && (x.act === 'again' || /\b(another|again)\b/i.test(stripTags(x.label || ''))); };
    var step = o.step && !isAgain(o.step) ? { href: o.step.href, act: o.step.act, label: capLabel(o.step.label) } : null;
    var againSrc = isAgain(o.step) ? o.step : (o.also || []).filter(isAgain)[0];
    var again = againSrc ? { act: againSrc.act, href: againSrc.href, label: 'Practice again' } : { href: againHref(PD), label: 'Practice again' };
    var go = function(x, lbl){ return x.href ? '<a class="cx5-go" href="' + esc(x.href) + '">' + lbl + ICON_ARROW + '</a>' : '<button type="button" class="cx5-go" data-act="' + esc(x.act) + '">' + lbl + ICON_ARROW + '</button>'; };
    var main = '';
    if(PD) main = go({ href: PD.home + (PD.imp ? '' : '#next') }, PD.imp ? 'Back to path' : PD.next ? 'Next: ' + esc(PD.next) : 'Next stop');
    // "Back to the course home" is already the first link of this row.
    else if(o.stepHtml && !/^\s*Back to the /.test(stripTags(o.stepHtml))) main = '<span class="cx5-step">' + capLabel(o.stepHtml) + '</span>';
    else if(step) main = go(step, step.label);
    var retryN = o.retry ? ((/(\d[\d,]*)/.exec(stripTags(o.retry.label || '')) || [])[1] || String(miss_)) : '';
    var retry = o.retry && miss_ > 0 ? ctl('cx5-alt', { act: o.retry.act, href: o.retry.href, label: 'Retry ' + retryN + ' missed' }) : '';
    var foot = '<div class="cx5-foot"><a class="cx5-link" href="' + esc(courseHome(o)) + '">Back to course</a>' +
      (main ? ctl('cx5-link', again) : '') + '<span class="cx5-sp"></span>' + retry + (main || go(again, 'Practice again')) + '</div>';
    var kept = o.kept ? '<details class="cx-all"><summary>See ' + (o.keptN && o.keptN < total ? 'the last ' + o.keptN + ' ' : 'all ' + (total ? total + ' ' : '')) + (/Flashcards/.test(kind) ? 'cards' : 'questions') + '</summary>' +
      String(o.kept).replace(/<h2 class="cx-endp-h">[\s\S]*?<\/h2>/, '') + '</details>' : '';
    var limitHtml = premiumAtLimit(o.course);   // the limit card carries its own invite line: one invite per screen
    var html = '<section class="cx-endp cx-endp3 cx-v5' + (short ? ' is-short' : '') + '" aria-label="Session results">' +
      '<div class="cx5-card"><div class="cx5-cols">' + left + right_ + '</div>' + foot + '</div>' +
      (o.extras ? '<div class="cx5-extras">' + o.extras + '</div>' : '') +
      (short || limitHtml ? '' : inviteBox()) +
      (o.more || '') + kept + limitHtml +
    '</section>';
    WEAK = null; LAST_ROWS = null; LAST_TOPICS_HTML = null; ORDER = [];
    return html;
  }
  /* XP the course awards during a session (assets/hub-progress.js emits levl:xp), and a badge or level reached. */
  var SESSION_XP = 0;
  document.addEventListener('levl:xp', function(e){ try{ SESSION_XP += +(e.detail && e.detail.gained) || 0; }catch(x){} });
  /* The invite, quiet in every real score card (owner 2026-12-19; docs/premium-flow-2026-12.md): one short line that
     leads with what the student gets. A tap opens assets/invite.js offer(), which says the whole deal once
     (premium.js delegates [data-invite]; wire() covers pages without premium.js). */
  function inviteBox(){
    return '<div class="cx-inv"><div class="cx-inv-t"><b>Studying with someone?</b><small>Invite them and get a free week of Premium.</small></div>' +
      '<button type="button" class="cx-inv-btn" data-invite="score-card">Invite</button></div>';
  }
  /* The breakdown (owner 2026-11-14): only the areas with a miss, worst first, each with Study; the rest named in
     one line. Row: { name, href, c, n, mastery, links: [{ label, href }] }. Empty when nothing was missed. */
  var WEAK = null;
  var LAST_ROWS = null, LAST_TOPICS_HTML = null, SEEN_KEY = 'levl_mast_seen_v1';
  function topics(rows){
    rows = rows.filter(function(r){ return r && r.n; });
    // Mastery before and after for the card's "What changed" (owner 2026-12-20): before is what this device last
    // showed for the topic (levl_mast_seen_v1), after is the course's mastery now; values 0-1 or 0-100.
    try{
      var ck = (document.body && document.body.getAttribute('data-course')) || location.pathname.split('/')[1] || '';
      var seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {};
      LAST_ROWS = rows.map(function(r){
        var m = r.mastery == null || isNaN(+r.mastery) ? null : +r.mastery, k = ck + '|' + r.name;
        var after = m == null ? null : Math.max(0, Math.min(100, Math.round(m <= 1 ? m * 100 : m)));
        var before = seen[k] == null ? null : seen[k];
        if(after != null) seen[k] = after;
        return { name: r.name, href: (r.links && r.links[0] && r.links[0].href) || r.href || '', c: r.c, n: r.n, after: after, before: before };
      }).sort(function(a, b){ return (b.n - b.c) - (a.n - a.c); }).slice(0, 6);
      localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    }catch(e){ LAST_ROWS = null; }
    var lost = rows.filter(function(r){ return r.c < r.n; }).sort(function(a, b){ return (b.n - b.c) - (a.n - a.c) || a.c / a.n - b.c / b.n; });
    var fine = rows.filter(function(r){ return r.c >= r.n; });
    WEAK = lost.length && rows.length > 1 && (lost.length === 1 || (lost[0].n - lost[0].c) > (lost[1].n - lost[1].c)) ? lost[0].name : null;
    if(!lost.length) return (LAST_TOPICS_HTML = LAST_ROWS && LAST_ROWS.length ? ' ' : '');
    var names = fine.map(function(r){ return '<b>' + esc(r.name) + '</b>'; });
    var okLine = names.length ? '<p class="cx-lost-ok">All right in ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) + '.</p>' : '';
    return LAST_TOPICS_HTML = '<div class="cx-lost" role="list">' + lost.map(function(r){
      var go = (r.links && r.links[0] && r.links[0].href) || r.href;
      return '<div class="cx-lost-r" role="listitem"><span class="cx-lost-n">' + esc(r.name) + '</span><span class="cx-lost-c">' + r.c + '/' + r.n + '</span>' +
        (go ? '<a class="cx-lost-go" href="' + esc(go) + '">Study<span class="sr-only">: ' + esc(r.name) + '</span></a>' : '<span></span>') + '</div>';
    }).join('') + okLine + '</div>';
  }
  /* Second breakdowns (science practices, topic areas) left the card: one breakdown is enough (owner 2026-11-14). */
  function bars(){ return ''; }
  /* Wires an end panel's data-act buttons to handlers, then puts the focus on the score. */
  function wire(root, handlers){
    if(!root) return;
    [].forEach.call(root.querySelectorAll('.cx-endp [data-act]'), function(b){
      var act = b.getAttribute('data-act'), fn = handlers[act];
      if(act === 'moremiss') fn = function(){ [].forEach.call(root.querySelectorAll('.cx-mq[data-more]'), function(d){ d.hidden = false; }); b.remove(); };
      if(act === 'tabmiss' || act === 'tabflag') fn = function(){
        var box = b.closest('.cx-missed'), on = act === 'tabmiss' ? 'miss' : 'flag';
        [].forEach.call(box.querySelectorAll('.cx5-tab'), function(t){ var sel = t === b; t.classList.toggle('is-on', sel); t.setAttribute('aria-selected', sel ? 'true' : 'false'); });
        [].forEach.call(box.querySelectorAll('.cx5-pane'), function(p){ p.hidden = p.getAttribute('data-pane') !== on; });
      };
      if(fn) b.addEventListener('click', fn);
    });
    // The score counts up and the bar fills (under a second), unless the student asked for less motion.
    var big = root.querySelector('.cx-endp3 .cx-big'), card = root.querySelector('.cx-endp3');
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(card && !calm){
      card.classList.add('is-anim');
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ card.classList.add('is-in'); }); });
      var n = big ? +big.getAttribute('data-n') : 0, node = big && big.firstChild;
      if(node && node.nodeType === 3 && n > 0){
        var t0 = null, dur = Math.min(800, 250 + n * 40);
        var step = function(t){ if(t0 == null) t0 = t; var k = Math.min(1, (t - t0) / dur); node.nodeValue = String(Math.round(n * (1 - Math.pow(1 - k, 3)))); if(k < 1) requestAnimationFrame(step); };
        node.nodeValue = '0'; requestAnimationFrame(step);
      }
    }
    if(!window.__levlPremiumMounted) [].forEach.call(root.querySelectorAll('.cx-endp [data-invite]'), function(b){
      b.addEventListener('click', function(){ if(window.LevlLazy) window.LevlLazy('invite', function(I){ if(I.offer) I.offer(null, b.getAttribute('data-invite')); }); });
    });
    var h = root.querySelector('.cx-endp-score');
    if(h){ try{ h.focus({ preventScroll: true }); }catch(e){ h.focus(); } }
    remind(root);
    badgeCheck(root);
  }
  /* "Badge earned" only when one really was (owner 2026-12-20): the course's badges are worked out the way the
     Profile page does (assets/profile-badges.js with the course records and milestones) and compared with the ones
     this device already knew (levl_badges_seen_v1). The first card in a course only records what is there. */
  var BADGE_KEY = 'levl_badges_seen_v1', LAST_COURSE = '';
  function badgeCheck(root){
    var card = root ? root.querySelector('.cx-v5') : null, course = LAST_COURSE, HP = window.HubProgress, L = window.LevlLazy;
    if(!course || !HP || !L || (root && (!card || card.querySelector('.cx5-badge')))) return;
    var get = function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } };
    L('profile-badges', function(LB){ L('class/class-model', function(CM){
      var run = function(ms){
        try{
          var st = HP.streak() || {}, part = CM.raw(course, get);
          var list = LB.forCourse(course, LB.stats(course, part, st.days || {}), ms || [], { longest: st.longest, level: HP.level() });
          var have = list.filter(function(b){ return b.earned; });
          var seen = JSON.parse(get(BADGE_KEY) || '{}') || {}, prev = seen[course];
          seen[course] = have.map(function(b){ return b.id; });
          try{ localStorage.setItem(BADGE_KEY, JSON.stringify(seen)); }catch(e){}
          if(!prev) return;
          var fresh = have.filter(function(b){ return prev.indexOf(b.id) < 0; });
          if(!fresh.length || !card || !card.isConnected) return;
          var name = fresh[0].label + (fresh.length > 1 ? ' and ' + (fresh.length - 1) + ' more' : '');
          var left = card.querySelector('.cx5-left');
          if(left) left.insertAdjacentHTML('beforeend', '<span class="cx5-badge is-new">' + ICON_BADGE + '<span><b>Badge earned</b> &middot; ' + esc(name) + '</span></span>');
        }catch(e){ /* never break the card */ }
      };
      L('milestones', function(LM){
        if(LM && LM.COURSES && LM.COURSES[course] && LM.ensure) LM.ensure(course).then(function(){ var ms = []; try{ ms = LM.list(course) || []; }catch(e){} run(ms); }, function(){ run([]); });
        else run([]);
      });
    }); });
  }
  /* The first visit to a study page in a course records which badges are already earned, so the first card can
     name one earned during that session. */
  window.addEventListener('load', function(){
    try{
      var ck = document.body && document.body.getAttribute('data-course');
      if(!ck || (JSON.parse(localStorage.getItem(BADGE_KEY) || '{}') || {})[ck]) return;
      setTimeout(function(){ if(!LAST_COURSE){ LAST_COURSE = ck; badgeCheck(null); LAST_COURSE = ''; } }, 2500);
    }catch(e){}
  });
  /* Every score card offers study reminders (assets/reminders.js decides; docs/reminders.md). 8+ is a real session. */
  var lastTotal = 0;
  function remind(root){
    if(!root.querySelector('.cx-endp3')) return;
    var earned = lastTotal >= 8;
    setTimeout(function(){
      var R = window.LevlReminders;
      if(R && R.offer && root.isConnected !== false) R.offer('score-card', { earned: earned });
    }, 3400);
  }

  /* One keyboard set on every question card (consistency audit 2026-11, B8).
     Arrow keys, Home and End move between the answers of a .cx-opts group
     wherever the engine does not already do it; Space and Enter choose (the
     answers are buttons). keys() is the legend; study pages get it, folded,
     under a session (mountKeys below). NREMT adds its sorting keys. */
  var KEYS = [
    ['<kbd aria-label="Up arrow">&uarr;</kbd><kbd aria-label="Down arrow">&darr;</kbd>', 'move between answers'],
    ['<kbd>Home</kbd><kbd>End</kbd>', 'first or last answer'],
    ['<kbd>Space</kbd><kbd>Enter</kbd>', 'choose, or press the button in focus']
  ];
  function keys(extra){
    return '<dl class="cx-keys-list">' + KEYS.concat(extra || []).map(function(k){ return '<dt>' + k[0] + '</dt><dd>' + k[1] + '</dd>'; }).join('') + '</dl>';
  }
  document.addEventListener('keydown', function(e){
    if(e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if(!/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End)$/.test(k)) return;
    var t = e.target, g = t && t.closest ? t.closest('.cx-opts') : null;
    if(!g || !t.matches('.cx-opt, .cx-opt *')) return;
    var cur = t.closest('.cx-opt');
    var L = [].filter.call(g.querySelectorAll('.cx-opt'), function(b){ return !b.disabled && b.getClientRects().length; });
    var i = L.indexOf(cur), n = L.length;
    if(i < 0 || !n) return;
    var j = /Down|Right/.test(k) ? (i + 1) % n : /Up|Left/.test(k) ? (i + n - 1) % n : k === 'Home' ? 0 : n - 1;
    e.preventDefault();
    if(!L[j].hasAttribute('tabindex') && !/^(BUTTON|A|INPUT)$/.test(L[j].tagName)) L[j].tabIndex = -1;
    L[j].focus();
  });

  window.LevlStudy = { rail: rail, stat: stat, empty: empty, actions: actions, free: free, allowance: allowance, streak: streak, esc: esc, plural: plural,
    end: end, wire: wire, topics: topics, bars: bars, miss: miss, idk: idk, order: function(ids){ ORDER = ids.map(String); }, keys: keys, atLimit: atLimit, premiumAtLimit: premiumAtLimit };

  /* Site redesign round 3 (docs/site-redesign.md, boards R10-Practice-*,
     R10-Review, R10-Flashcards*): every study page opens with the short cover
     band of the course home (assets/course/r3.css .band.short): the breadcrumb,
     a kicker, a two-tone headline, one handwritten line, one main action and
     the course drawing. The band is its own element, so the engines can keep
     hiding their .page-head during a session (they all do: hero.hidden); the
     band stays and says where you are instead:
       setup    "Practice, one at a time."
       session  "Question 3, with the why."
       results  "11 right. 4 to fix."
     It used to repeat the page's Start, its exit and its results buttons, so each showed twice (consistency
     audit 2026-11, B13); now it only says where you are, and LevlStudy.band() can still give it a cta.
     Engines can also set it directly: LevlStudy.band({ h1a, h1b, hand, kicker,
     cta: [{ label, el|href, ghost }] }), and LevlStudy.band(null) to go back
     to watching the page. The lede moves to the top of the first panel, where
     the board puts it. */
  var COVER = { nremt: 'nremt', ochem: 'ochem', 'anatomy-physiology': 'anp', bio: 'apbio', chem: 'apchem',
    physics: 'apphys', calculus: 'apcalc', 'calculus-bc': 'apcalcbc', statistics: 'apstat', 'environmental-science': 'apenv', psychology: 'appsych', precalculus: 'apprecalc', macroeconomics: 'apmacro', microeconomics: 'apmicro', 'human-geography': 'aphug', genetics: 'genetics', nutrition: 'nutrition', developmentalpsychology: 'developmentalpsychology', sociology: 'sociology', intropsychology: 'intropsychology', collegecalculus: 'collegecalculus', generalbiology: 'generalbiology', immunology: 'immunology', biostatistics: 'biostatistics', humanphysiology: 'humanphysiology', ecology: 'ecology', evolution: 'evolution', collegephysics: 'collegephysics', generalchemistry: 'generalchemistry', cellbiology: 'cellbiology', microbiology: 'microbiology', biochemistry: 'biochemistry' };
  var PAGE = { practice: 'Practice', review: 'Review', exams: 'Exams', flashcards: 'Flashcards' };
  var HAND = { practice: 'every answer comes with the why', review: 'a miss today, a solid answer days later',
    exams: 'on the clock, like test day', flashcards: 'grade yourself honestly' };
  var TONE = { practice: 'one at a time.', review: 'before you forget.',
    exams: 'the full run.', flashcards: 'quick recall.' };
  var me = document.currentScript && document.currentScript.src;
  var B = null, forced = null;
  function vis(el){ return !!(el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'); }
  function txt(el){ return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function paint(s){
    if (!B) return;
    var key = [s.kicker, s.h1a, s.h1b, s.hand, (s.cta || []).map(function(c){ return c.label + (c.href || ''); }).join('|')].join('~');
    if (key === B.last) { B.ctaEls = (s.cta || []).map(function(c){ return c.el || null; }); return; }
    B.last = key;
    B.kicker.textContent = s.kicker || B.base.kicker;
    B.h1.innerHTML = esc(s.h1a) + (s.h1b ? ' <span>' + esc(s.h1b) + '</span>' : '');
    B.hand.textContent = s.hand || '';
    B.hand.hidden = !s.hand;
    B.ctaEls = [];
    B.ctas.innerHTML = (s.cta || []).map(function(c, i){
      B.ctaEls[i] = c.el || null;
      var cls = c.ghost ? 'btn-ghost' : 'btn-chan';
      return c.href ? '<a class="' + cls + '" href="' + esc(c.href) + '">' + esc(c.label) + '</a>'
        : '<button type="button" class="' + cls + '" data-band-cta="' + i + '">' + esc(c.label) + '</button>';
    }).join('');
    B.ctas.hidden = !(s.cta && s.cta.length);
  }
  function plain(n){ return ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n); }
  function state(){
    if (forced) return forced;
    var main = document.getElementById('main');
    var head = B.head;
    /* The engines hide their .page-head (hidden) or, on NREMT, the whole
       #introScreen once a session starts. */
    var intro = document.getElementById('introScreen');
    var setup = intro ? vis(intro) : !(head && (head.hidden || head.closest('[hidden]')));
    var resEl = document.getElementById('resultsScreen');
    var endp = main && main.querySelector('.cx-endp');
    var results = (resEl && vis(resEl)) || !!(main && main.querySelector('[data-view="results"]')) || vis(endp);
    /* The band never copies a control from the page (consistency audit 2026-11, B9, B13): the page's own Start,
       exit and end-panel buttons are the only ones, so none shows twice. The band says where you are. */
    if (results) {
      var sc = main.querySelector('#scoreBig, .cx-score-big, .bio-pr-score-big, [class*="score-big"], [class*="score"] .big');
      var m = txt(sc).match(/(\d+)\s*\/\s*(\d+)/);
      if (m) {
        var right = +m[1], wrong = +m[2] - right;
        return { kicker: B.base.kicker, h1a: right + ' right.', h1b: wrong > 0 ? wrong + ' to fix.' : 'Nothing to fix.',
          hand: wrong > 0 && B.page !== 'exams' ? 'the ' + (wrong === 1 ? 'one miss is' : plain(wrong) + ' are') + ' in your review queue already' : 'every answer is explained below', cta: [] };
      }
      return { kicker: B.base.kicker, h1a: 'Your results,', h1b: 'with the why.', hand: B.base.hand, cta: [] };
    }
    if (!setup) {
      var fc = document.getElementById('flashcardScreen');
      var counter = txt(main && main.querySelector('#progressText, #fcProgressText, .cx-progress-text, [class*="progress-text"]'));
      var mm = counter.match(/(?:Question|Card)\s+(\d+)\s+of\s+(\d+)/i) || txt(main).match(/(?:Question|Card)\s+(\d+)\s+of\s+(\d+)/i);
      var card = (fc && vis(fc)) || B.page === 'flashcards';
      var timed = vis(document.getElementById('timerBar'));
      var banner = txt(document.getElementById('practiceBanner'));
      return {
        kicker: banner ? banner.replace(/\.$/, '').replace(/,\s*/g, ' · ') : B.base.kicker,
        h1a: mm ? (card ? 'Card ' : 'Question ') + mm[1] + ',' : (card ? 'Studying,' : 'In session,'),
        h1b: card ? 'grade it honestly.' : timed ? 'on the clock.' : 'with the why.',
        hand: card ? 'it comes back just before you forget' : timed ? 'the score and every answer come at the end' : 'misses go to your review queue',
        cta: []
      };
    }
    return { kicker: B.base.kicker, h1a: B.base.h1a, h1b: B.base.h1b, hand: B.base.hand, cta: [] };
  }
  /* The keyboard legend under a running session, folded (B8). NREMT's runner
     draws the same list in its own side card (#quizScreen .r3-kbd). */
  function mountKeys(){
    var main = document.getElementById('main');
    if (!main || main.querySelector('#quizScreen')) return;
    [].forEach.call(main.querySelectorAll('.cx-session'), function(s){
      if (s.querySelector(':scope > .cx-keys')) return;
      var d = document.createElement('details');
      d.className = 'cx-keys';
      d.innerHTML = '<summary>Keyboard</summary>' + keys();
      s.appendChild(d);
    });
  }
  var pending = 0, placeLede = function(){};
  function refresh(){ if (pending) return; pending = requestAnimationFrame(function(){ pending = 0; placeLede(); mountKeys(); paint(state()); }); }
  function band(){
    var head = document.querySelector('.page-head');
    var main = document.getElementById('main');
    if (!head || !main || B || !document.querySelector('.cx-study')) return;
    var m = location.pathname.match(/\/([a-z-]+)\/(practice|review|exams|flashcards)(?:\.html)?$/);
    var key = m && COVER[m[1]];
    if (!key || !me) return;
    var root = me.replace(/assets\/course\/study\.js(?:[?#].*)?$/, '');
    var eyebrow = head.querySelector('.eyebrow');
    var course = eyebrow ? txt(eyebrow.cloneNode(true)).replace(/\bBeta\b/i, '').trim() : '';
    var h1 = head.querySelector('h1');
    var name = h1 ? txt(h1).replace(/\s+(one at a time|before you forget|the full run|quick recall)\.?$/i, '') : PAGE[m[2]];
    var wrap = document.createElement('div');
    wrap.className = 'r3 r3-sband';
    wrap.setAttribute('data-cover', key);
    var crumb = document.querySelector('[data-crumb]') || main.querySelector('nav.cx-crumb');
    wrap.innerHTML = '<section class="band short" aria-labelledby="r3-band-h"><div class="hwrap"><div>' +
      '<div class="r3-crumb"></div>' +
      '<p class="issue"><span class="r3-kick"></span> <i></i></p>' +
      '<h1 class="deck" id="r3-band-h"></h1><p class="hand"></p>' +
      '<div class="hero-ctas"></div></div>' +
      '<div class="art" aria-hidden="true"><img src="' + esc(root + 'assets/covers/art/' + key + '.svg') + '" alt="" width="520" height="300" decoding="async"></div>' +
      '</div></section>';
    main.parentNode.insertBefore(wrap, main);
    if (crumb) wrap.querySelector('.r3-crumb').appendChild(crumb);
    /* The page's own h1 stays in the DOM for the engines but is no longer
       the page's heading: the band's is. */
    if (h1) { h1.setAttribute('aria-hidden', 'true'); h1.removeAttribute('id'); }
    head.classList.add('r3-moved');
    var lede = head.querySelector('.lede');
    /* Some engines draw their first panel after this runs; the lede follows
       it there as soon as it appears (placeLede, on every refresh). */
    placeLede = function(){
      if (!lede || main.querySelector('.cx-lede')) return;
      var panel = main.querySelector('.cx-main > .cx-builder, .cx-main > .cx-card:not(.cx-deckcard), .cx-main > .cx-deck');
      if (!panel) return;
      /* not twice on an empty queue (docs/design-pass-2026-12.md) */
      if (panel.classList.contains('cx-queue') && /Nothing to review yet/.test(panel.textContent)) return;
      /* A copy, so an engine that redraws the panel gets it back next time. */
      var c = lede.cloneNode(true);
      c.className = 'cx-lede';
      c.removeAttribute('id');
      panel.insertBefore(c, panel.firstChild);
    };
    placeLede();
    main.classList.add('r3-under', 'cx-study');
    /* NREMT's readiness card sits at the top of the rail (board R10-Practice-Setup);
       while it is locked it is the Premium card instead, which the board puts
       under the builder, so it moves there. */
    var ready = main.querySelector('.r3-readiness');
    if (ready) {
      var rail = ready.parentNode, builder = main.querySelector('.cx-main > .cx-builder');
      var place = function(){
        var gate = !!ready.querySelector('.premium-card');
        if (gate && builder && ready.previousElementSibling !== builder) builder.insertAdjacentElement('afterend', ready);
        else if (!gate && ready.parentNode !== rail) rail.insertBefore(ready, rail.firstChild);
        ready.classList.toggle('is-gate', gate);
      };
      place();
      new MutationObserver(place).observe(ready, { childList: true, subtree: true });
    }
    B = { band: wrap, head: head, page: m[2], kicker: wrap.querySelector('.r3-kick'), h1: wrap.querySelector('#r3-band-h'),
      hand: wrap.querySelector('.hand'), ctas: wrap.querySelector('.hero-ctas'), ctaEls: [], last: '',
      base: { kicker: (course ? course + ' · ' : '') + PAGE[m[2]], h1a: name + ',', h1b: TONE[m[2]], hand: HAND[m[2]] } };
    B.ctas.addEventListener('click', function(e){
      var b = e.target.closest('[data-band-cta]');
      if (!b) return;
      var el = B.ctaEls[+b.getAttribute('data-band-cta')];
      if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.click(); }
    });
    mountKeys();
    paint(state());
    new MutationObserver(refresh).observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'style', 'data-view', 'disabled'], characterData: true });
  }
  window.LevlStudy.band = function(s){ forced = s || null; if (B) paint(state()); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', band); else band();
  /* Sets one question at a time, beside their table (assets/set-step.js). */
  if(/\/(practice|review)(\.html)?$/.test(location.pathname)){ var ss = document.createElement('script'); ss.src = '/assets/set-step.js'; ss.defer = true; document.head.appendChild(ss); }
})();
