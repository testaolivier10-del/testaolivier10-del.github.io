/* The LMS setup checklist (teach/lms.html, teacher redesign page 19 option A): a school admin registers their
   Canvas or Schoology developer key with LevlPrep (POST /lti/platforms). Picking the LMS shows its steps and fills
   the addresses it documents; for Canvas the access token URL is built from the school's Canvas address. Every
   address stays editable under "Test or beta Canvas, or change the issuer and other addresses". */
(function(){
  'use strict';
  var API = 'https://api.levlprep.com'; // site-config:API_URL
  var $ = function(id){ return document.getElementById(id); };
  function A(){ return window.StudyHubAccount; }
  var PRESETS = {
    canvas: { issuer: 'https://canvas.instructure.com', auth_url: 'https://sso.canvaslms.com/api/lti/authorize_redirect',
              token_url: '', jwks_url: 'https://sso.canvaslms.com/api/lti/security/jwks' },
    schoology: { issuer: 'https://schoology.schoology.com', auth_url: 'https://lti-service.svc.schoology.com/lti-service/authorize-redirect',
                 token_url: 'https://lti-service.svc.schoology.com/lti-service/access-token', jwks_url: 'https://lti-service.svc.schoology.com/lti-service/.well-known/jwks' }
  };
  var lms = 'canvas', tokenEdited = false;
  function msg(t, bad){ var m = $('lmMsg'); m.textContent = t || ''; m.className = 'lv-msg' + (bad ? ' is-bad' : ''); }
  // "https://canvas.school.edu/courses/1" or "school.instructure.com" -> "canvas.school.edu" / "school.instructure.com"
  function host(v){ v = String(v || '').trim().replace(/^https?:\/\//i, '').split(/[\/?#]/)[0].toLowerCase(); return /^[a-z0-9.-]+\.[a-z]{2,}(:\d{2,5})?$/.test(v) ? v : ''; }
  function tokenFromAddress(){ if(lms !== 'canvas' || tokenEdited) return; var h = host($('lm_address').value); $('lm_token_url').value = h ? 'https://' + h + '/login/oauth2/token' : ''; }
  function pick(k){
    lms = k; tokenEdited = false;
    document.querySelectorAll('[data-pick]').forEach(function(b){ var on = b.getAttribute('data-pick') === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    document.querySelectorAll('[data-lms]').forEach(function(el){ el.hidden = el.getAttribute('data-lms') !== k; });
    var p = PRESETS[k]; Object.keys(p).forEach(function(f){ $('lm_' + f).value = p[f]; });
    $('lm_label').placeholder = k === 'canvas' ? 'Lincoln High Canvas' : 'Lincoln High Schoology';
    tokenFromAddress();
  }
  function copy(text, btn){
    var done = function(){ var t = btn.textContent; btn.textContent = 'Copied'; setTimeout(function(){ btn.textContent = t; }, 1500); };
    var no = function(){ btn.textContent = 'Select and copy'; };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, no); else no();
  }
  function boot(){
    var form = $('lmForm'); if(!form) return;
    document.querySelectorAll('[data-pick]').forEach(function(b){ b.addEventListener('click', function(){ pick(b.getAttribute('data-pick')); }); });
    document.querySelectorAll('[data-copy]').forEach(function(b){ b.addEventListener('click', function(){ var c = b.parentNode.querySelector('code'); copy(c ? c.textContent : '', b); }); });
    var share = $('lmShare'); if(share) share.addEventListener('click', function(){ copy('https://levlprep.com/teach/lms.html', share); });
    $('lm_address').addEventListener('input', tokenFromAddress);
    $('lm_token_url').addEventListener('input', function(){ tokenEdited = true; });
    pick('canvas');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(!A() || !A().user || !A().user()){ msg('Sign in first (any LevlPrep account; the registration is tied to it).', true); if(A() && A().openAuthModal) A().openAuthModal(); return; }
      if(!$('lm_client_id').value.trim()){ msg('Paste the Client ID.', true); return; }
      if(lms === 'canvas' && !$('lm_token_url').value.trim()){ msg('Type your school’s Canvas address.', true); return; }
      var body = {}; ['label', 'issuer', 'client_id', 'deployment_id', 'auth_url', 'token_url', 'jwks_url'].forEach(function(f){ body[f] = $('lm_' + f).value.trim(); });
      msg('Saving…');
      A().accessToken().then(function(t){
        return fetch(API + '/lti/platforms', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(body) });
      }).then(function(r){ return r.json().then(function(b){ if(!r.ok) throw b; return b; }); })
        .then(function(b){ msg(b && b.status === 'active' ? 'Saved. It is on: teachers can add LevlPrep from your LMS now.' : 'Saved. LevlPrep checks it, usually within two school days; launches from your LMS start working then.'); },
          function(e){ msg((e && e.error) || 'That did not work. Try again.', true); });
    });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
