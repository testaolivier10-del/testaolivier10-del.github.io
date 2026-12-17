/* Arriving from Canvas or Schoology (teach/lti.html, teacher redesign page 20 option A). The Worker checked the
   LMS launch and put a signed, 30-minute ticket in this page's fragment, plus the LMS's name when it knows it:
     #dl=<ticket>&lms=Canvas  a teacher adding LevlPrep work to an LMS assignment: sign in, pick the class (buttons)
                              and the assignment (one list), Add it; the Worker signs the deep-linking response and
                              the browser posts it back to the LMS
     #go=<ticket>&lms=Canvas  a student (or teacher) opening that assignment: sign in, then on to the course with the
                              assignment open; a student not in the class yet is sent to join it first
   Inside an LMS frame the site menu and footer are hidden and sign-in screens offer a new tab, since browsers may
   not keep a sign-in inside a frame. */
(function(){
  'use strict';
  var API = 'https://api.levlprep.com'; // site-config:API_URL
  var M = window.LevlClassModel;
  var app = document.getElementById('ltApp');
  var KIND = { practice: 'Practice', review: 'Review', mastery: 'Mastery', exam: 'Practice exam', frq: 'Free response' };
  function A(){ return window.StudyHubAccount; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); }
  var framed = false; try{ framed = window.top !== window.self; }catch(e){ framed = true; }
  if(framed) document.documentElement.classList.add('lt-framed');
  var LMS = ((location.hash.match(/[#&]lms=(Canvas|Schoology)/) || [])[1]) || '';
  var IN = LMS || 'your LMS';
  var newTab = framed ? '<p class="sm">Sign-in not sticking inside ' + esc(IN) + '? <a href="' + esc(location.href) + '" target="_blank" rel="noopener">Open in a new tab</a></p>' : '';

  function card(kk, h, s, btns, extra){
    app.innerHTML = '<div class="cd">' + (kk ? '<p class="kk">' + kk + '</p>' : '') + '<h1>' + h + '</h1>' + (s ? '<p class="s">' + s + '</p>' : '') +
      (btns ? '<div class="bts">' + btns + '</div>' : '') + (extra || '') + '</div>';
  }
  function api(path, body){
    return A().accessToken().then(function(t){
      return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(body) });
    }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(b){ if(!r.ok) throw b; return b; }); });
  }
  function signIn(teacher){
    card('LevlPrep', teacher ? 'Sign in to add LevlPrep work' : 'Sign in to open your assignment',
      teacher ? 'Use the LevlPrep account your classes are on.' : 'Use the LevlPrep account you use for this class.',
      '<button type="button" class="bt pri" id="ltIn">Sign in</button>', newTab);
    document.getElementById('ltIn').onclick = function(){ A().openAuthModal(); };
  }
  function fail(e){
    card('LevlPrep', 'That didn&rsquo;t work', esc((e && e.error) || 'Something went wrong.'), '',
      '<p class="sm">Close this and open it from ' + esc(IN) + ' again.' + (framed ? ' Or <a href="' + esc(location.href) + '" target="_blank" rel="noopener">open it in a new tab</a>.' : '') + '</p>' +
      '<p class="sm">Still stuck? Email <a href="mailto:hello@levlprep.com">hello@levlprep.com</a>.</p>');
  }
  function day(ms){ return new Date(ms).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); }
  function meta(a){
    var s = a.spec || {}, c = s.controls || {}, out = [KIND[a.kind] || 'Assignment'];
    if(a.kind === 'practice' && s.count) out.push(Number(s.count) + ' questions');
    if(a.kind === 'mastery') out.push('to ' + Math.round((s.target || 0.8) * 100) + '% on each topic');
    if(c.timeLimit) out.push(Number(c.timeLimit) + ' min');
    out.push(a.due_at ? 'Due ' + day(Date.parse(a.due_at)) : 'No due date');
    return out.join(' &middot; ');
  }
  function gb(a){
    return a.required ? '<b>Required:</b> you send scores out of 100 from its page in LevlPrep, for students who open it from ' + esc(IN) + '.'
      : '<b>Optional:</b> LevlPrep won&rsquo;t send scores for it.';
  }

  function pick(ticket){
    var who = A().user && A().user(), email = who && who.email;
    A().rpcData('teach_my_classes', {}).then(function(list){
      list = (list || []).filter(function(c){ return !c.archived; });
      if(!list.length){
        card('One step first', 'Make a LevlPrep class', 'You need a LevlPrep class with an assignment in it. Then start again from ' + esc(IN) + '.',
          '<a class="bt pri" href="/teach/" target="_blank" rel="noopener">Open the teacher pages</a>');
        return;
      }
      var cls = list[0].id, sel = null, as = [];
      var head = '<div class="who"><span>Signed in as <b>' + esc(email || 'you') + '</b></span><button type="button" id="ltSwitch">Not you? Switch</button></div>';
      var draw = function(){
        var rows = as.length ? as.map(function(a){
          return '<label class="ar' + (a.id === sel ? ' on' : '') + '"><input type="radio" name="ltA" value="' + esc(a.id) + '"' + (a.id === sel ? ' checked' : '') + '><span class="rd"></span>' +
            '<div><b>' + esc(a.title) + '</b><small>' + meta(a) + '</small></div>' + (a.required ? '<span class="tg req">Required</span>' : '<span class="tg opt">Optional</span>') + '</label>';
        }).join('') : '<p class="s">No assignments in this class yet. Pick another class, or <a href="/teach/" target="_blank" rel="noopener">make an assignment</a> first.</p>';
        var a = as.filter(function(x){ return x.id === sel; })[0];
        app.innerHTML = head + '<div class="cd"><p class="kk">Add to ' + esc(IN) + '</p><h1>Which assignment?</h1>' +
          (list.length > 1 ? '<div class="pills">' + list.map(function(c){ return '<button type="button" data-cls="' + esc(c.id) + '"' + (c.id === cls ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(c.name + ' · ' + ((M.COURSES[c.course] || {}).name || c.course)) + '</button>'; }).join('') + '</div>'
            : '<p class="s">' + esc(list[0].name + ' · ' + ((M.COURSES[list[0].course] || {}).name || list[0].course)) + '</p>') +
          '<div role="radiogroup" aria-label="Assignments">' + rows + '</div>' +
          (as.length ? '<div class="bar"><p>' + (a ? gb(a) : 'Pick the assignment students should get.') + '</p><button type="button" class="bt pri" id="ltGo"' + (a ? '' : ' disabled') + '>Add it</button></div>' +
            '<p class="lv-msg" id="ltMsg" role="status" aria-live="polite"></p><p class="sm">Then set the due date and press Save in ' + esc(IN) + '.</p>' : '') + '</div>';
        document.getElementById('ltSwitch').onclick = function(){ A().openAuthModal(); };
        app.querySelectorAll('[data-cls]').forEach(function(b){ b.onclick = function(){ cls = b.getAttribute('data-cls'); load(); }; });
        app.querySelectorAll('input[name="ltA"]').forEach(function(r){ r.onchange = function(){ sel = r.value; draw(); var f = app.querySelector('input[name="ltA"]:checked'); if(f) f.focus(); }; });
        var go = document.getElementById('ltGo');
        if(go) go.onclick = function(){
          if(!sel) return;
          go.disabled = true; go.textContent = 'Sending it to ' + IN + '…';
          api('/lti/deeplink', { ticket: ticket, class: cls, assignment: sel }).then(function(r){ location.href = r.go; }, fail);
        };
      };
      var load = function(){
        sel = null; as = []; app.innerHTML = head + '<div class="cd"><p class="s">Loading&hellip;</p></div>';
        A().rpcData('teach_class_report', { p_class: cls }).then(function(rep){ as = (rep && rep.assignments) || []; sel = as.length ? as[0].id : null; draw(); }, fail);
      };
      load();
    }, fail);
  }

  function go(ticket){
    card('', 'Opening your assignment&hellip;', '', '');
    api('/lti/bind', { ticket: ticket }).then(function(r){
      if(r.url || r.teacher){ location.href = r.url || r.teacher; return; }
      if(r.join){
        card('One step first', 'Join your teacher&rsquo;s class', 'Your work reaches your teacher once you are in the class. The join page shows what your teacher will see.',
          '<a class="bt pri" href="/join.html?c=' + encodeURIComponent(r.join) + '">Join the class</a>', '<p class="sm">Then open the assignment from ' + esc(IN) + ' again.</p>');
      }
    }, fail);
  }

  function boot(){
    var h = location.hash, dl = (h.match(/[#&]dl=([^&]+)/) || [])[1], gt = (h.match(/[#&]go=([^&]+)/) || [])[1];
    if(!dl && !gt){ card('LevlPrep', 'Open this from Canvas or Schoology', 'This page is where your LMS sends you. School admins: <a href="/teach/lms.html">setup guide</a>.', ''); return; }
    if(!A() || !A().onAuthChange){ fail({ error: 'Sign-in is not available right now.' }); return; }
    var seen = null;
    A().onAuthChange(function(u){
      if(!u){ seen = null; signIn(!!dl); return; }
      var id = u.id || (u.user && u.user.id) || 'x';
      if(seen === id) return; seen = id;
      if(dl) pick(decodeURIComponent(dl)); else go(decodeURIComponent(gt));
    });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
