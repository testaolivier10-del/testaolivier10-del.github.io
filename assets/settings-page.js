/* settings.html (owner 2026-12-14, docs/settings.md): every switch in one place.

   Studying     daily goal (HubProgress.setGoal), streak freezes (read only), how a new practice set starts
                (levl_prefs_v1: expl each|end, timer off|pace, at; read by assets/course/practice-panel.js), and
                each started course's exam date (LevlExamDate) and path setup (<course>_path_v1, Change opens
                index.html#setup).
   Reminders    email (LevlReminders.enableEmail, signed in) or this browser (LevlReminders.enable); one at a time,
                as reminders.js has always had it. The NREMT tab reminder (nremt_streak) shows only while it is on.
   Appearance   theme light|dark|auto (nremt_theme, LevlChrome.setTheme), text size (levl_text), sound
                (LevlSound), reduce motion (levl_motion). The first-paint script in every page's <head> reads
                nremt_theme, levl_text and levl_motion.
   Account      name and email (StudyHubAccount.updateName/updateEmail), password (the sign-in dialog's
                newpassword mode). Premium, purchases, sign out and delete account are assets/account-page.js.
   Your data    sync status, backup download and restore (LevlBackup), anonymous usage (LevlAnalytics).

   Everything else on the page is assets/account-page.js, which shows [data-acct="in"] or "out". */
(function(){
  'use strict';
  // courses:begin COURSE_LIST key,name,path (generated from assets/courses.js by scripts/build-courses.mjs; edit there)
  var COURSE_LIST = [
    { key: 'nremt', name: 'NREMT-EMT', path: '/nremt/' },
    { key: 'ochem', name: 'Organic Chemistry', path: '/ochem/' },
    { key: 'anp', name: 'Anatomy & Physiology', path: '/anatomy-physiology/' },
    { key: 'apbio', name: 'AP® Biology', path: '/bio/' },
    { key: 'apchem', name: 'AP® Chemistry', path: '/chem/' },
    { key: 'apphys', name: 'AP® Physics 1', path: '/physics/' },
    { key: 'apcalc', name: 'AP® Calculus AB', path: '/calculus/' },
    { key: 'apstat', name: 'AP® Statistics', path: '/statistics/' },
    { key: 'apenv', name: 'AP® Environmental Science', path: '/environmental-science/' },
    { key: 'appsych', name: 'AP® Psychology', path: '/psychology/' },
    { key: 'apprecalc', name: 'AP® Precalculus', path: '/precalculus/' },
    { key: 'apcalcbc', name: 'AP® Calculus BC', path: '/calculus-bc/' },
    { key: 'apmacro', name: 'AP® Macroeconomics', path: '/macroeconomics/' },
    { key: 'apmicro', name: 'AP® Microeconomics', path: '/microeconomics/' },
    { key: 'aphug', name: 'AP® Human Geography', path: '/human-geography/' },
    { key: 'genetics', name: 'Genetics', path: '/genetics/' },
    { key: 'biochemistry', name: 'Biochemistry', path: '/biochemistry/' },
    { key: 'microbiology', name: 'Microbiology', path: '/microbiology/' },
    { key: 'cellbiology', name: 'Cell and Molecular Biology', path: '/cellbiology/' },
    { key: 'generalchemistry', name: 'General Chemistry', path: '/generalchemistry/' },
    { key: 'collegephysics', name: 'College Physics', path: '/collegephysics/' },
    { key: 'evolution', name: 'Evolution', path: '/evolution/' },
    { key: 'generalbiology', name: 'General Biology', path: '/generalbiology/' },
    { key: 'biostatistics', name: 'Biostatistics', path: '/biostatistics/' },
    { key: 'humanphysiology', name: 'Human Physiology', path: '/humanphysiology/' },
    { key: 'ecology', name: 'Ecology', path: '/ecology/' },
    { key: 'immunology', name: 'Immunology', path: '/immunology/' },
    { key: 'collegecalculus', name: 'Calculus', path: '/collegecalculus/' },
    { key: 'intropsychology', name: 'Introductory Psychology', path: '/intropsychology/' },
    { key: 'sociology', name: 'Sociology', path: '/sociology/' },
    { key: 'developmentalpsychology', name: 'Developmental Psychology', path: '/developmentalpsychology/' },
    { key: 'nutrition', name: 'Nutrition', path: '/nutrition/' },
  ];
  // courses:end
  var PREF_KEY = 'levl_prefs_v1';
  var $ = function(id){ return document.getElementById(id); };
  function readJSON(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; }catch(e){ return d; } }
  function writeJSON(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
  function setKey(k, v){ try{ if(v) localStorage.setItem(k, v); else localStorage.removeItem(k); }catch(e){} }
  function getKey(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function plural(n, w){ return n + ' ' + w + (n === 1 ? '' : 's'); }
  function note(id, text, kind){ var el = $(id); if(!el) return; el.textContent = text || ''; el.className = 'st-note' + (kind ? ' ' + kind : ''); }
  function radios(name){ return Array.prototype.slice.call(document.querySelectorAll('input[name="' + name + '"]')); }
  function pick(name, value){ radios(name).forEach(function(r){ r.checked = r.value === value; }); }
  function onPick(name, fn){ radios(name).forEach(function(r){ r.addEventListener('change', function(){ if(r.checked) fn(r.value); }); }); }
  function user(){ var A = window.StudyHubAccount; return A && A.user ? A.user() : null; }

  /* ---------------------------------------------------------------- Studying */
  function studying(){
    var HP = window.HubProgress, st = HP && HP.streak ? HP.streak() : null;
    var goal = $('stGoal');
    if(goal && st){
      var g = String(st.goalBase || 15);
      if(!goal.querySelector('option[value="' + g + '"]')) goal.insertAdjacentHTML('afterbegin', '<option value="' + g + '">' + g + ' questions a day</option>');
      goal.value = g;
      goal.addEventListener('change', function(){
        var v = parseInt(goal.value, 10);
        if(HP.setGoal) HP.setGoal(v);
        // NREMT keeps its own copy of the goal (nremt/practice-engine.js).
        var nr = readJSON('nremt_streak', null); if(nr){ nr.dailyGoal = v; writeJSON('nremt_streak', nr); }
      });
    }
    if(st && $('stFreeze')){
      $('stFreeze').textContent = st.freezes
        ? plural(st.freezes, 'freeze') + ' saved. Each covers one missed day, on its own.' + (st.freezePending ? ' One is holding your streak now: study today to keep it.' : '')
        : 'None saved yet. Hit your goal 7 days in a row to earn one. Each covers one missed day, on its own.';
    }
    var P = readJSON(PREF_KEY, {}) || {};
    pick('stExpl', P.expl === 'end' ? 'end' : 'each');
    if($('stTimer')) $('stTimer').checked = P.timer === 'pace';
    function savePref(k, v){ var o = readJSON(PREF_KEY, {}) || {}; o[k] = v; o.at = Date.now(); writeJSON(PREF_KEY, o); }
    onPick('stExpl', function(v){ savePref('expl', v); });
    if($('stTimer')) $('stTimer').addEventListener('change', function(){ savePref('timer', this.checked ? 'pace' : 'off'); });
    courses(st);
  }

  // Started = has XP or a studied day, as on Profile (assets/profile.js started()).
  function started(st){
    var HP = window.HubProgress, seen = {};
    Object.keys((st && st.days) || {}).forEach(function(k){ var d = st.days[k] || {}; Object.keys(d).forEach(function(c){ if(d[c]) seen[c] = 1; }); });
    return COURSE_LIST.filter(function(c){ return seen[c.key] || (HP && HP.subjectXp && HP.subjectXp(c.key) > 0); });
  }
  var MODE = { self: 'On my own', class: 'Alongside a class', cram: 'Cramming for a test' };
  function courses(st){
    var box = $('stCourses'); if(!box) return;
    var list = started(st), D = window.LevlExamDate;
    if(!list.length){ box.innerHTML = '<div class="st-row"><div><b>Your courses</b><span class="m">Start any course and its exam date and path show up here.</span></div></div>'; return; }
    var h = '<div class="st-courses"><span class="h">Course</span><span class="h">Exam or test date</span><span class="h">Path</span>';
    list.forEach(function(c){
      var date = D && D.read ? D.read(c.key) : '';
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) date = '';
      var p = readJSON(c.key + '_path_v1', null), mode = p && p.mode ? (p.mode === 'cram' && p.cram && p.cram.kind === 'exam' ? 'Exam review' : MODE[p.mode] || '') : '';
      h += '<b>' + esc(c.name) + '</b>' +
        '<input type="date" data-exam="' + esc(c.key) + '" value="' + esc(date) + '" aria-label="' + esc(c.name) + ' exam or test date">' +
        '<span class="p">' + (mode ? esc(mode) : 'Not set up') + ' &middot; <a href="' + esc(c.path) + 'index.html#setup">' + (mode ? 'Change' : 'Set up') + '</a></span>';
    });
    box.innerHTML = h + '</div>';
    box.addEventListener('change', function(e){
      var t = e.target; if(!t || !t.hasAttribute('data-exam') || !D || !D.write) return;
      var v = t.value;
      // Cleared stores "none" in exam-date.js, so a course's default date does not come back.
      D.write(t.getAttribute('data-exam'), /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
    });
  }

  /* --------------------------------------------------------------- Reminders */
  function reminders(){
    var R = window.LevlReminders, em = $('stEmail'), pu = $('stPush'), hr = $('stHour');
    if(!R || !R.configured || !R.configured()){
      ['stEmailRow', 'stPushRow'].forEach(function(id){ if($(id)) $(id).hidden = true; });
      note('stRemNote', 'Reminders are not switched on for this site yet.');
    }
    function paint(){
      if(!R) return;
      var s = R.settings(), signed = !!user();
      if(hr) hr.value = String(s.hour);
      if(hr && !hr.value){ hr.insertAdjacentHTML('beforeend', '<option value="' + s.hour + '">' + (s.hour % 12 || 12) + (s.hour < 12 ? ' AM' : ' PM') + '</option>'); hr.value = String(s.hour); }
      if(em){ em.checked = signed && R.emailSettings().on; em.disabled = !signed; }
      if($('stEmailM')) $('stEmailM').textContent = signed ? 'What is due for review, once a day, to ' + (user().email || 'your email') + '.' : 'What is due for review, once a day. Sign in to get it.';
      if(pu){
        var ok = R.supported && R.supported(), blocked = ok && window.Notification && window.Notification.permission === 'denied';
        pu.checked = !!s.subscribed; pu.disabled = !ok || blocked;
        if($('stPushM')) $('stPushM').textContent = !ok ? 'This browser cannot send notifications. On an iPhone, add the site to your home screen first.'
          : blocked ? 'Notifications are blocked for this site in your browser settings. Allow them there first.'
          : 'One notification a day, only when something is waiting.';
      }
      var nr = readJSON('nremt_streak', {}) || {};
      if($('stNrRow')){ $('stNrRow').hidden = !nr.remindersEnabled; $('stNr').checked = !!nr.remindersEnabled; }
    }
    if(em) em.addEventListener('change', function(){
      note('stRemNote', '');
      if(!em.checked){ R.disableEmail().then(paint); return; }
      em.disabled = true;
      var step = R.settings().subscribed ? R.disable() : Promise.resolve();
      Promise.resolve(step).then(function(){ return R.enableEmail(parseInt(hr.value, 10)); }).then(function(r){
        if(!r || !r.ok) note('stRemNote', 'That did not save. Check your connection and try again.', 'bad');
        else if(pu && pu.checked) note('stRemNote', 'Email is on, so browser reminders are off. You get one or the other, never both.', 'good');
        paint();
      });
    });
    if(pu) pu.addEventListener('change', function(){
      note('stRemNote', '');
      if(!pu.checked){ Promise.resolve(R.disable()).then(paint); return; }
      pu.disabled = true;
      var step = R.emailSettings().on ? R.disableEmail() : Promise.resolve();
      Promise.resolve(step).then(function(){ return R.enable(parseInt(hr.value, 10)); }).then(function(r){
        if(r && r.ok === false) note('stRemNote', r.reason === 'denied' ? 'Reminders need notification permission.' : 'That did not turn on. Try again in a moment.', 'bad');
        paint();
      }, function(){ note('stRemNote', 'That did not turn on. Try again in a moment.', 'bad'); paint(); });
    });
    if(hr) hr.addEventListener('change', function(){
      var h = parseInt(hr.value, 10), s = R && R.settings();
      if(!s) return;
      if(R.emailSettings().on) R.enableEmail(h).then(paint);
      else if(s.subscribed) Promise.resolve(R.enable(h)).then(paint);
      else writeJSON('levlprep_reminders', { hour: h, subscribed: false, email: false });
      note('stRemNote', 'Saved.', 'good');
    });
    if($('stNr')) $('stNr').addEventListener('change', function(){
      var o = readJSON('nremt_streak', {}) || {}; o.remindersEnabled = this.checked; writeJSON('nremt_streak', o); paint();
    });
    paint();
    var A = window.StudyHubAccount; if(A && A.onAuthChange) A.onAuthChange(paint);
  }

  /* -------------------------------------------------------------- Appearance */
  function appearance(){
    var C = window.LevlChrome;
    pick('stTheme', C && C.themeMode ? C.themeMode() : (getKey('nremt_theme') || 'light'));
    onPick('stTheme', function(v){ if(C && C.setTheme) C.setTheme(v); else setKey('nremt_theme', v); syncHeader(); });
    pick('stText', getKey('levl_text'));
    onPick('stText', function(v){
      setKey('levl_text', v);
      if(v) document.documentElement.setAttribute('data-text', v); else document.documentElement.removeAttribute('data-text');
    });
    var snd = $('stSound'), S = window.LevlSound;
    if(snd){
      if(!S){ snd.closest('.st-row').hidden = true; }
      else {
        snd.checked = S.isEnabled();
        snd.addEventListener('change', function(){ S.setEnabled(snd.checked); });
        if(S.onChange) S.onChange(function(){ snd.checked = S.isEnabled(); });
      }
    }
    var mo = $('stMotion');
    if(mo){
      mo.checked = !!getKey('levl_motion');
      mo.addEventListener('change', function(){
        setKey('levl_motion', mo.checked ? '1' : '');
        if(mo.checked) document.documentElement.setAttribute('data-motion', 'reduce'); else document.documentElement.removeAttribute('data-motion');
      });
    }
  }
  // The header's dark-mode switch shows the same state as the theme choice here.
  function syncHeader(){ var t = $('themeToggle'); if(t) t.setAttribute('aria-pressed', document.documentElement.getAttribute('data-theme') === 'dark' ? 'true' : 'false'); }

  /* ----------------------------------------------------------------- Account */
  function account(){
    var A = window.StudyHubAccount;
    var nf = $('stNameForm');
    if(nf) nf.addEventListener('submit', function(e){
      e.preventDefault();
      if(!A || !A.updateName) return;
      note('stAcctNote', 'Saving…');
      A.updateName($('stName').value).then(function(r){ note('stAcctNote', r.ok ? 'Name saved.' : r.error, r.ok ? 'good' : 'bad'); });
    });
    var eb = $('stEmailBtn'), ef = $('stEmailForm');
    if(eb && ef) eb.addEventListener('click', function(){ ef.hidden = !ef.hidden; if(!ef.hidden) $('stNewEmail').focus(); });
    if(ef) ef.addEventListener('submit', function(e){
      e.preventDefault();
      if(!A || !A.updateEmail) return;
      note('stAcctNote', 'Sending…');
      A.updateEmail($('stNewEmail').value).then(function(r){
        note('stAcctNote', r.ok ? 'Check your new inbox and open the link to finish the change.' : r.error, r.ok ? 'good' : 'bad');
        if(r.ok) ef.hidden = true;
      });
    });
    var pw = $('stPwBtn');
    if(pw) pw.addEventListener('click', function(){ if(A && A.openAuthModal) A.openAuthModal('newpassword'); });
  }

  /* --------------------------------------------------------------- Your data */
  function data(){
    var A = window.StudyHubAccount;
    function paintSync(){
      var u = user(), m = $('stSyncM'), b = $('stSyncBtns');
      if(!m || !b) return;
      if(!u){
        m.textContent = 'Your progress is kept in this browser. Sign in to keep it on every device, and if this browser is cleared.';
        b.innerHTML = '';
        return;
      }
      m.textContent = A.syncStatusText ? A.syncStatusText() : 'Your progress is saved to your account.';
      b.innerHTML = '<span class="st-inl"><span class="st-sync"><i></i>On</span><button type="button" class="ac-b" id="stSyncNow">Sync now</button></span>';
    }
    document.addEventListener('click', function(e){
      var t = e.target && e.target.closest ? e.target.closest('#stSyncNow') : null;
      if(!t || !A || !A.sync) return;
      t.disabled = true; $('stSyncM').textContent = 'Syncing…';
      A.sync().then(function(r){ t.disabled = false; $('stSyncM').textContent = r && r.ok ? 'Synced just now.' : 'That sync did not go through. Your progress is safe in this browser; try again in a moment.'; });
    });
    if(A && A.onAuthChange) A.onAuthChange(paintSync); else paintSync();

    var B = window.LevlBackup;
    if($('stBackup')) $('stBackup').addEventListener('click', function(){
      var r = B ? B.download() : { ok: false, error: 'Backup is not available on this page.' };
      note('stDataNote', r && r.ok === false ? r.error : 'Your backup file is downloading.', r && r.ok === false ? 'bad' : 'good');
    });
    var file = $('stRestoreFile');
    if($('stRestore') && file) $('stRestore').addEventListener('click', function(){ file.click(); });
    // The same steps as privacy.html's restore: confirm against what the file holds, merge, reload.
    if(file) file.addEventListener('change', function(){
      var chosen = file.files && file.files[0];
      if(!chosen || !B) return;
      var reader = new FileReader();
      reader.onerror = function(){ note('stDataNote', 'That file could not be read.', 'bad'); };
      reader.onload = function(){
        var text = String(reader.result), plan = B.plan(text);
        file.value = '';
        if(!plan.ok) return note('stDataNote', plan.error, 'bad');
        if(!plan.added && !plan.merged && !plan.conflicts.length) return note('stDataNote', 'This browser already has everything in that backup. Nothing was changed.', 'good');
        var when = plan.exportedAt ? new Date(plan.exportedAt).toLocaleDateString() : 'an unknown date';
        if(!window.confirm('Restore the backup saved on ' + when + '?\n\nIt is merged with the progress on this browser: ' + plan.added + ' new items, ' + plan.merged + ' combined with what is here. Nothing newer on this browser is lost.')) return note('stDataNote', 'Nothing was changed.');
        var prefer = plan.prefer;
        if(plan.conflicts.length){
          prefer = window.confirm(plan.conflicts.length + ' item' + (plan.conflicts.length === 1 ? '' : 's') + ' differ between the backup and this browser and cannot be combined (' +
            plan.conflicts.slice(0, 4).join(', ') + (plan.conflicts.length > 4 ? ', ...' : '') + ').\n\nOK uses the backup\'s. Cancel keeps this browser\'s.') ? 'backup' : 'local';
        }
        var res = B.restore(text, prefer);
        if(!res.ok) return note('stDataNote', res.error, 'bad');
        note('stDataNote', 'Restored the backup (' + res.written + ' items updated). Reloading…', 'good');
        setTimeout(function(){ location.reload(); }, 900);
      };
      reader.readAsText(chosen);
    });

    var L = window.LevlAnalytics, an = $('stAn');
    if(an){
      if(!L || !L.enabled){
        an.checked = false; an.disabled = true;
        $('stAnM').innerHTML = 'Usage sharing is not running in this browser, so nothing is sent. <a href="privacy.html#site-analytics">Privacy</a>';
      } else {
        an.checked = !L.optedOut();
        an.addEventListener('change', function(){
          if(!L.setOptedOut(!an.checked)){ an.checked = !an.checked; note('stDataNote', 'This browser will not let the site save that setting.', 'bad'); return; }
          note('stDataNote', an.checked ? 'Thanks. Usage sharing is on in this browser.' : 'Usage sharing is off in this browser. It takes full effect on your next page load.', 'good');
        });
      }
    }
  }

  /* The section list: the one in view is marked. */
  function nav(){
    var links = Array.prototype.slice.call(document.querySelectorAll('.st-nav a[href^="#"]'));
    if(!links.length || !window.IntersectionObserver) return;
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        links.forEach(function(a){
          var on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('on', on);
          // On a phone the list is one row that scrolls sideways: bring the marked one into view.
          var row = a.parentNode;
          if(on && row.scrollWidth > row.clientWidth + 1) row.scrollTo({ left: Math.max(0, a.offsetLeft - row.offsetLeft - 8), behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    links.forEach(function(a){ var s = document.querySelector(a.getAttribute('href')); if(s) io.observe(s); });
  }

  function start(){
    [studying, reminders, appearance, account, data, nav].forEach(function(f){ try{ f(); }catch(e){ if(window.console) console.error(e); } });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
