/* settings.html (was account.html until 2026-12-14): the signed-in student's Premium, purchases and refunds.

   Reads my_purchases() (scripts/sql/schema.sql), which answers only for the
   signed-in user. Buying and extending go through the same dialog as every
   course page (LevlPremium.open). Refunds go to the Worker's /premium/refund,
   which enforces the rules (own paid order, 7 days, once per account); the
   page only mirrors them so it doesn't offer a button that would be refused. */
(function (window, document) {
  'use strict';

  var ENDPOINT = 'https://api.levlprep.com'; // site-config:API_URL
  var SUPPORT = 'hello@levlprep.com';
  var WINDOW_DAYS = 7;
  var DAY_MS = 86400000;
  // The paid courses, in registry order (assets/courses.js).
  // courses:begin COURSE_LIST key,paid (generated from assets/courses.js by scripts/build-courses.mjs; edit there)
  var COURSE_LIST = [
    { key: 'nremt', paid: true },
    { key: 'ochem', paid: true },
    { key: 'anp', paid: true },
    { key: 'apbio', paid: true },
    { key: 'apchem', paid: true },
    { key: 'apphys', paid: true },
    { key: 'apcalc', paid: true },
    { key: 'apstat', paid: true },
    { key: 'apenv', paid: true },
    { key: 'appsych', paid: true },
    { key: 'apprecalc', paid: true },
    { key: 'apcalcbc', paid: true },
    { key: 'apmacro', paid: true },
    { key: 'apmicro', paid: true },
    { key: 'aphug', paid: true },
    { key: 'genetics', paid: true },
    { key: 'biochemistry', paid: true },
    { key: 'microbiology', paid: true },
    { key: 'cellbiology', paid: true },
    { key: 'generalchemistry', paid: true },
    { key: 'collegephysics', paid: true },
    { key: 'evolution', paid: true },
    { key: 'generalbiology', paid: true },
    { key: 'biostatistics', paid: true },
    { key: 'humanphysiology', paid: true },
    { key: 'ecology', paid: true },
    { key: 'immunology', paid: true },
    { key: 'collegecalculus', paid: true },
    { key: 'intropsychology', paid: true },
    { key: 'sociology', paid: true },
    { key: 'developmentalpsychology', paid: true },
    { key: 'nutrition', paid: true },
  ];
  // courses:end
  var PATH = { nremt: '/nremt/', ochem: '/ochem/', anp: '/anatomy-physiology/', apbio: '/bio/', apchem: '/chem/', apphys: '/physics/', apcalc: '/calculus/', apstat: '/statistics/', apenv: '/environmental-science/', genetics: '/genetics/', nutrition: '/nutrition/', developmentalpsychology: '/developmentalpsychology/', sociology: '/sociology/', intropsychology: '/intropsychology/', collegecalculus: '/collegecalculus/', generalbiology: '/generalbiology/', immunology: '/immunology/', biostatistics: '/biostatistics/', humanphysiology: '/humanphysiology/', ecology: '/ecology/', evolution: '/evolution/', collegephysics: '/collegephysics/', generalchemistry: '/generalchemistry/', cellbiology: '/cellbiology/', microbiology: '/microbiology/', biochemistry: '/biochemistry/', appsych: '/psychology/', apprecalc: '/precalculus/', apcalcbc: '/calculus-bc/', apmacro: '/macroeconomics/', apmicro: '/microeconomics/', aphug: '/human-geography/' };
  var COURSE_ORDER = COURSE_LIST.filter(function (c) { return c.paid; }).map(function (c) { return c.key; });

  var A, P;
  var rows = null;
  var busy = false;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function day(t) {
    return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }
  function money(cents) { return '$' + (cents / 100).toFixed(2); }

  function courseName(course) {
    var c = P && P.COURSES[course];
    return c ? c.name : course;
  }
  // A grant longer than a year is the owner's own access (it runs to 2099),
  // not a free month.
  function isLongGrant(row) {
    return row.pass === 'grant' && Date.parse(row.expires_at) - Date.parse(row.starts_at) > 400 * DAY_MS;
  }
  function passLabel(row) {
    if (isLongGrant(row)) return 'Full access';
    if (row.pass === 'grant') return 'Free month';
    if (row.pass === 'guarantee') return 'Pass-or-extend extension';
    if (row.pass === 'referral') return 'Invite reward';
    if (row.pass === 'referral-welcome') return 'Welcome gift from a friend';
    if (row.pass === 'trial') return '3 free days for a new account';
    var c = P && P.COURSES[row.course];
    var hit = c && (c.passes || []).filter(function (p) { return p.id === row.pass; })[0];
    return hit ? hit.label : row.pass;
  }
  function isPurchase(r) { return !!r.order_id && r.amount_cents > 0; }

  function user() { return A && A.user ? A.user() : null; }

  function load() {
    if (!user()) { rows = null; render(); return; }
    A.rpcData('my_purchases', {}).then(function (data) {
      rows = Array.isArray(data) ? data : [];
      render();
    });
  }

  var invitedFor = null;
  function render() {
    var u = user();
    // settings.html (owner 2026-12-14) marks what needs an account with data-acct="in" and the sign-in boxes "out".
    Array.prototype.forEach.call(document.querySelectorAll('[data-acct]'), function (el) {
      el.hidden = (el.getAttribute('data-acct') === 'in') !== !!u;
    });
    if (!u) return;
    var meta = u.user_metadata || {};
    var name = String(meta.full_name || meta.name || '').trim() || String(u.email || '').split('@')[0] || '';
    var nm = $('stName');
    if (nm && document.activeElement !== nm) nm.value = name;
    if ($('acctWho')) $('acctWho').textContent = u.email || '';
    // Invite friends (assets/invite.js): drawn once per account, not on every refresh.
    if (invitedFor !== u.id && window.LevlLazy) {
      invitedFor = u.id;
      window.LevlLazy('invite', function (I) { I.render($('acctInvite')); });
    }
    if (rows === null) { $('acctCourses').innerHTML = '<p>Loading…</p>'; return; }
    renderCourses();
    renderOrders();
    renderGuarantee();
  }

  /* Pass-or-extend (NREMT). The Worker's /premium/guarantee holds the rules
     (worker/src/premium.js, premiumGuarantee); this only shows the form to
     someone who could use it and explains a refusal in the Worker's words.
     The conditions are LevlPremium.guaranteeText(), the same paragraph the
     purchase dialog and premium.html show. */
  function guaranteeText() {
    var P = window.LevlPremium;
    return (P && P.guaranteeText ? P.guaranteeText() : '') +
      ' An exam counts only when you finish it while signed in. ' +
      'We may check claims against the National Registry’s public certification lookup.';
  }

  function renderGuarantee() {
    var box = $('acctGuarantee');
    if (!box) return;
    var nremt = rows.filter(function (r) { return r.course === 'nremt'; });
    var used = nremt.filter(function (r) { return r.pass === 'guarantee'; })[0];
    var bought = nremt.some(function (r) { return isPurchase(r) && !r.refunded_at; });
    // Only for someone with an NREMT pass of their own (owner 2026-12-12: fewer words for everyone else).
    $('acctGuarBox').hidden = !(used || bought);
    if (used) {
      box.innerHTML = '<p>You’ve used Pass-or-extend: your extension runs until <strong>' +
        esc(day(Date.parse(used.expires_at))) + '</strong>. Good luck on the retake.</p>';
      return;
    }
    if (!bought) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = '<details><summary>Didn’t pass? Claim 90 more days</summary><p>' + esc(guaranteeText()) + '</p>' +
      '<form class="gform" id="gForm" novalidate>' +
        '<label>Full legal name, as the Registry has it<input type="text" id="gName" autocomplete="name" maxlength="100" required></label>' +
        '<label>State you tested for<input type="text" id="gState" autocomplete="address-level1" maxlength="40" required></label>' +
        '<label>Exam date<input type="date" id="gDate" required></label>' +
        '<label class="check"><input type="checkbox" id="gTrue" required> I took the NREMT cognitive exam on that date and did not pass.</label>' +
        '<div><button type="submit" class="btn-press sm" id="gSend">Claim my extension</button></div>' +
        '<p class="note" id="gNote" role="status"></p>' +
      '</form></details>';
    $('gDate').max = new Date().toISOString().slice(0, 10);
  }

  function claimGuarantee(e) {
    e.preventDefault();
    if (busy) return;
    var out = $('gNote');
    function say(t, good) { out.textContent = t; out.className = 'note ' + (good ? 'good' : 'bad'); }
    if (!$('gTrue').checked) { say('Tick the box to confirm you didn’t pass.'); return; }
    if (!$('gDate').value) { say('Enter the date of your exam.'); return; }
    var btn = $('gSend');
    busy = true;
    btn.disabled = true;
    A.accessToken().then(function (token) {
      if (!token) throw new Error('Your session has expired. Sign in again.');
      // The Worker counts exams from the synced copy (the NREMT pages sync it
      // while signed in), not from this browser.
      return fetch(ENDPOINT + '/premium/guarantee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ legal_name: $('gName').value, state: $('gState').value, exam_date: $('gDate').value }),
      });
    }).then(function (res) {
      return res.json().then(function (body) { return { ok: res.ok, body: body }; }, function () { return { ok: false, body: {} }; });
    }).then(function (r) {
      busy = false;
      if (!r.ok) throw new Error((r.body && r.body.error) || 'That didn’t go through. Try again in a moment.');
      if (P && P.refresh) P.refresh();
      load();
      if (window.LevlAnnounce) window.LevlAnnounce.say('Extension added.');
    }).catch(function (err) {
      busy = false;
      btn.disabled = false;
      say(err && err.message ? err.message : 'That didn’t go through. Try again in a moment.');
    });
  }

  /* Premium: each pass that is on now, with its days left; otherwise "Free plan" and the course studied most
     (hub_xp_v1, the course with the most XP on this device). */
  function priceNow(course) {
    var c = P && P.COURSES[course]; if (!c) return '';
    var low = Math.min.apply(null, c.passes.map(function (x) { return x.price; }));
    var F = P.FOUNDING, live = F && F.until && Date.now() <= Date.parse(F.until + 'T23:59:59Z');
    var v = live ? low * (100 - F.off) / 100 : low;
    return '$' + (v % 1 ? v.toFixed(2) : v);
  }
  function mostStudied() {
    var xp = null, best = null, n = 0;
    try { xp = JSON.parse(localStorage.getItem('hub_xp_v1') || 'null'); } catch (e) {}
    COURSE_ORDER.forEach(function (k) { var v = xp && xp.subjects ? +xp.subjects[k] || 0 : 0; if (v > n) { n = v; best = k; } });
    return best || 'apbio';
  }
  function renderCourses() {
    var now = Date.now();
    var live = COURSE_ORDER.map(function (course) {
      var mine = rows.filter(function (r) { return r.course === course && !r.refunded_at && Date.parse(r.expires_at) > now; });
      if (!mine.length) return null;
      var start = mine.reduce(function (m, r) { return Math.min(m, Date.parse(r.starts_at)); }, Infinity);
      var end = mine.reduce(function (m, r) { return Math.max(m, Date.parse(r.expires_at)); }, 0);
      var forever = mine.some(isLongGrant), paid = mine.some(isPurchase);
      var left = Math.max(1, Math.ceil((end - now) / DAY_MS));
      var sub = forever ? 'No end date' : start > now ? 'Starts ' + day(start) : (paid ? '' : 'Free month · ') + left + (left === 1 ? ' day' : ' days') + ' left';
      var used = forever || start > now ? 0 : Math.min(100, Math.max(3, Math.round((now - start) / (end - start) * 100)));
      return '<div class="ac-pass"><img src="assets/covers/thumb/' + esc(course) + '.svg" alt="" width="640" height="320" loading="lazy" decoding="async">' +
        '<div><b>' + esc(courseName(course)) + '</b><small>' + esc(sub) + '</small>' + (forever ? '' : '<div class="ac-trk" aria-hidden="true"><i style="width:' + used + '%"></i></div>') + '</div>' +
        '<div class="ac-go"><a class="ac-gold" href="' + (PATH[course] || '/') + '">Open</a>' + (forever ? '' : '<button type="button" class="ac-ghost" data-buy="' + esc(course) + '">Add time</button>') + '</div></div>';
    }).filter(Boolean);
    if (live.length) { $('acctCourses').innerHTML = live.join(''); return; }
    var k = mostStudied(), c = P && P.COURSES[k];
    $('acctCourses').innerHTML = '<div class="ac-free"><b>Free plan</b>' +
      (c && c.onSale !== false ? '<button type="button" class="ac-cta" data-buy="' + esc(k) + '">Get ' + esc(c.name) + ' Premium · ' + priceNow(k) + '</button>' : '<a class="ac-cta" href="premium.html">See Premium</a>') + '</div>';
  }

  function short(t) { return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
  function renderOrders() {
    var now = Date.now();
    var usedRefund = rows.some(function (r) { return isPurchase(r) && r.refunded_at; });
    var list = rows;
    $('acctNoOrders').hidden = list.length > 0;
    $('acctOrders').innerHTML = list.map(function (r) {
      var start = Date.parse(r.starts_at), end = Date.parse(r.expires_at);
      var chip = r.refunded_at ? ['refunded', 'Refunded']
        : end <= now ? ['ended', 'Ended']
        : start > now ? ['', 'Starts ' + short(start)]
        : ['', 'Active'];
      var label = isPurchase(r) ? money(r.amount_cents) : passLabel(r).replace(/^Welcome gift from a friend$/, 'gift from a friend').replace(/^Invite reward$/, 'invite reward');
      var html = '<li><b>' + esc(courseName(r.course)) + ' &middot; ' + esc(label) + '</b>' +
        '<span class="chip ' + chip[0] + '">' + esc(chip[1]) + '</span>' +
        '<span class="m">' + (isPurchase(r) ? 'Bought ' + short(Date.parse(r.created_at)) : isLongGrant(r) ? 'Since ' + short(start) : short(start)) + '</span>';
      if (isPurchase(r) && !r.refunded_at) {
        var left = WINDOW_DAYS * DAY_MS - (now - Date.parse(r.created_at));
        if (left > 0 && !usedRefund) {
          var d = Math.max(1, Math.ceil(left / DAY_MS));
          html += '<div class="ac-ref" data-refund-box="' + esc(r.order_id) + '">' +
            '<button type="button" data-refund="' + esc(r.order_id) + '" data-amount="' + r.amount_cents + '">Refund</button>' +
            '<span>' + d + (d === 1 ? ' day' : ' days') + ' left</span></div>';
        }
      }
      return html + '<p class="note" data-refund-note="' + esc(r.order_id || '') + '"></p></li>';
    }).join('');
  }

  function note(orderId, text, good) {
    var el = document.querySelector('[data-refund-note="' + orderId + '"]');
    if (el) { el.textContent = text; el.className = 'note ' + (good ? 'good' : 'bad'); }
  }

  /* Two steps rather than window.confirm(): the second button says exactly
     what happens, and nothing native blocks the page. */
  function askRefund(btn) {
    var id = btn.getAttribute('data-refund');
    var box = document.querySelector('[data-refund-box="' + id + '"]');
    if (!box) return;
    box.innerHTML = '<p>Refund ' + money(+btn.getAttribute('data-amount')) +
      ' plus tax? The pass ends now, and the money is back on your card in 5 to 10 business days. Each account gets one refund. <a href="terms.html#premium">Terms</a></p>' +
      '<button type="button" class="yes" data-refund-yes="' + esc(id) + '">Yes, refund it</button>' +
      '<button type="button" data-refund-no="1">Keep it</button>';
  }

  function doRefund(btn) {
    if (busy) return;
    var id = btn.getAttribute('data-refund-yes');
    busy = true;
    btn.disabled = true;
    btn.textContent = 'Refunding…';
    A.accessToken().then(function (token) {
      if (!token) throw new Error('Your session has expired. Sign in again.');
      return fetch(ENDPOINT + '/premium/refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ order_id: id }),
      });
    }).then(function (res) {
      return res.json().then(function (body) { return { ok: res.ok, body: body }; }, function () { return { ok: false, body: {} }; });
    }).then(function (r) {
      busy = false;
      if (!r.ok) throw new Error((r.body && r.body.error) || 'The refund didn’t go through. Try again in a moment.');
      if (P && P.refresh) P.refresh();
      load();
      setTimeout(function () { note(id, 'Refunded. The money usually reaches your card in 5–10 business days.', true); }, 600);
      if (window.LevlAnnounce) window.LevlAnnounce.say('Refunded.');
    }).catch(function (e) {
      busy = false;
      btn.disabled = false;
      btn.textContent = 'Yes, refund it';
      note(id, e && e.message ? e.message : 'The refund didn’t go through. Try again in a moment.', false);
    });
  }

  var outAnyway = false;
  function signOut(btn) {
    btn.disabled = true;
    $('acctMsg').textContent = '';
    A.signOut(outAnyway).then(function (r) {
      btn.disabled = false;
      if (r.ok) return;
      outAnyway = true;
      $('acctMsg').textContent = 'Your latest progress isn’t saved to your account yet. Choose Sign out again to sign out anyway.';
    });
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest('button') : null;
    if (!t) return;
    if (t.id === 'acctSignIn') { if (A) A.openAuthModal('signin'); return; }
    if (t.id === 'acctSignOut' && A && A.signOut) { signOut(t); return; }
    if (t.id === 'acctDelete' && A && A.openDelete) { A.openDelete(); return; }
    if (t.hasAttribute('data-buy') && P) { P.open(t.getAttribute('data-buy'), 'account', t); return; }
    if (t.hasAttribute('data-refund')) { askRefund(t); return; }
    if (t.hasAttribute('data-refund-yes')) { doRefund(t); return; }
    if (t.hasAttribute('data-refund-no')) { renderOrders(); return; }
  }

  function start() {
    A = window.StudyHubAccount;
    P = window.LevlPremium;
    document.addEventListener('click', onClick);
    document.addEventListener('submit', function (e) { if (e.target && e.target.id === 'gForm') claimGuarantee(e); });
    if (!A) { render(); return; }
    if (A.renderAccountUI) A.renderAccountUI();
    A.onAuthChange(function () { load(); });
    // A purchase finishing in the checkout pop-up updates access; reload the list.
    if (P && P.onChange) P.onChange(function () { if (user()) load(); });
    load();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window, document);
