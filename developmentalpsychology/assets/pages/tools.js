/* The Developmental Psychology tools hub. scripts/build-developmentalpsychology.mjs writes every published
   tool into the page as the shared tool card (assets/course/hub.js), so the
   list reads and links without JavaScript. This adds what depends on the
   learner: each tool's "Not tried yet" or accuracy (DvpCore.toolStats)
   and the Premium pill on Premium tools. */
(function(){
  var app = document.getElementById('app');
  var A = window.DvpCore, H = window.LevlHub;
  if(!app || !A || !H) return;
  var tools = Array.prototype.slice.call(app.querySelectorAll('[data-tool]'));
  if(A.badge && A.badge()) tools.forEach(function(el){
    if(!el.hasAttribute('data-premium')) return;
    var top = el.querySelector('.cx-tool-top');
    if(top) top.insertAdjacentHTML('beforeend', '<span class="premium-badge">Premium</span>');
  });
  function render(){
    tools.forEach(function(el){
      var st = el.querySelector('.cx-tool-status');
      if(st) st.innerHTML = H.toolStatus(A.toolStats(el.getAttribute('data-tool')));
    });
  }
  render();
  document.addEventListener('developmentalpsychology:progress', render);
  window.addEventListener('storage', function(e){ if(!e.key || e.key === 'developmentalpsychology_progress_v1') render(); });
})();
