/* Question sets, one question at a time (owner 2026-12-12, docs/set-step.md).
   A set is a table, graph or passage with several questions about it (the AP® engines draw it as .<course>-set: a
   .<course>-stim panel, then one [data-qid] card per question). In a practice or review session the panel stays on
   the left (sticky) and the questions come one at a time on the right: "Question 2 of 5 about this data table",
   dots, and "Next question" once one is answered. On a phone the panel comes first and a bar at the bottom jumps
   between the panel and the question. Exams and printed worksheets keep every question on one page.
   Loaded by assets/course/study.js on practice.html and review.html. Nothing here grades or records: the engine
   still sees every answer and moves on when the whole set is answered. */
(function(){
  var doc = document, W = window;
  var SETS = ['bio', 'calc', 'chem', 'env', 'hug', 'mac', 'mic', 'pcalc', 'phys', 'psy', 'stat'];
  var SEL = SETS.map(function(c){ return '.cx-session .' + c + '-set'; }).join(',');
  var CSS = '' +
    '.ss-wide.cx-session{max-width:1180px}' +
    '.ss-on{display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:0 22px;align-items:start;border:0!important;padding:0!important;background:none!important}' +
    '.ss-on>.ss-stim{grid-column:1;grid-row:1/span 40;position:sticky;overflow:auto;margin:0}' +
    '.ss-on>[data-qid],.ss-on>.ss-h,.ss-on>.ss-nx{grid-column:2}\n.ss-on>.ss-h{margin-bottom:12px}.ss-on>.ss-nx{margin-top:14px}' +
    '.ss-on>.ss-hide{display:none!important}' +
    '.ss-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:2px 0 -8px;font:800 14px var(--font-ui);color:var(--muted)}' +
    '.ss-h b{color:var(--ink)}.ss-d{display:inline-flex;gap:6px}' +
    '.ss-d i{width:10px;height:10px;border-radius:50%;background:var(--line)}' +
    '.ss-d i.on{background:var(--good,#2E8B57);box-shadow:0 0 0 3px rgba(46,139,87,.2)}.ss-d i.ok{background:var(--good,#2E8B57)}' +
    '.ss-nx{justify-self:start;display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border:0;border-radius:14px;background:var(--navy);color:#fff;font:900 16px var(--font-ui);cursor:pointer}' +
    '.ss-nx:focus-visible,.ss-tab:focus-visible{outline:3px solid var(--ring,#FFD23F);outline-offset:3px}' +
    '.ss-tab{display:none}' +
    '@media (max-width:860px){' +
      '.ss-on{grid-template-columns:minmax(0,1fr);gap:14px}' +
      '.ss-on>.ss-stim{grid-row:auto;position:static;max-height:none!important}' +
      '.ss-on>[data-qid],.ss-on>.ss-h,.ss-on>.ss-nx{grid-column:1}' +
      '.ss-tab{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:60;justify-content:center;align-items:center;min-height:48px;border:0;border-radius:14px;background:var(--navy);color:#fff;font:900 15px var(--font-ui);box-shadow:0 8px 24px rgba(11,26,51,.3);cursor:pointer}' +
      '.ss-tab.on{display:flex}' +
    '}' +
    '@media print{.ss-on{display:block!important}.ss-on>.ss-hide{display:block!important}.ss-h,.ss-nx,.ss-tab{display:none!important}}';

  function kindOf(stim){
    var k = stim.querySelector('[class$="-stim-k"]');
    var t = (k && k.textContent || '').trim().toLowerCase();
    return t || 'stimulus';
  }
  function short(kind){ return kind.replace(/^data /, ''); }
  function topOffset(){
    var h = doc.getElementById('site-header'), b = h ? h.getBoundingClientRect().bottom : 0;
    return Math.max(12, Math.round(b) + 12);
  }

  var tab = null, cur = null;
  function wire(set){
    var stim = null, qs = [];
    [].forEach.call(set.children, function(el){
      if(el.hasAttribute('data-qid')) qs.push(el);
      else if(!stim && /-stim(\s|$)/.test(el.className)) stim = el;
    });
    if(!stim || qs.length < 2) return;
    set.classList.add('ss-on'); stim.classList.add('ss-stim');
    var sess = set.closest('.cx-session'); if(sess) sess.classList.add('ss-wide');
    var kind = kindOf(stim), head = doc.createElement('p'), nx = doc.createElement('button');
    head.className = 'ss-h'; nx.type = 'button'; nx.className = 'ss-nx'; nx.textContent = 'Next question →';
    var at = 0;
    function place(){
      var t = topOffset();
      stim.style.top = t + 'px'; stim.style.maxHeight = 'calc(100vh - ' + (t + 16) + 'px)';
    }
    function show(i, focus){
      at = i;
      qs.forEach(function(q, k){ q.classList.toggle('ss-hide', k !== i); });
      head.innerHTML = '<span class="ss-d" aria-hidden="true">' + qs.map(function(q, k){ return '<i class="' + (k < i ? 'ok' : k === i ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        '<span><b>Question ' + (i + 1) + ' of ' + qs.length + '</b> about this ' + kind + '</span>';
      qs[i].parentNode.insertBefore(head, qs[i]);
      if(nx.parentNode) nx.remove();
      if(qs[i].classList.contains('is-answered') && i < qs.length - 1) qs[i].after(nx);
      cur = { set: set, stim: stim, q: qs[i], kind: kind };
      paintTab();
      if(focus){
        var st = qs[i].querySelector('[class*="q-stem"]') || qs[i];
        st.setAttribute('tabindex', '-1');
        try{ st.focus({ preventScroll: true }); }catch(e){ st.focus(); }
        var r = (W.matchMedia('(max-width:860px)').matches ? head : set).getBoundingClientRect();
        if(r.top < topOffset() || r.top > W.innerHeight * 0.6) W.scrollBy(0, r.top - topOffset());
      }
    }
    var first = qs.findIndex(function(q){ return !q.classList.contains('is-answered'); });
    show(first < 0 ? qs.length - 1 : first, false);
    place();
    W.addEventListener('resize', place);
    nx.addEventListener('click', function(){ show(Math.min(qs.length - 1, at + 1), true); });
    qs.forEach(function(q, k){
      new MutationObserver(function(){
        if(k === at && q.classList.contains('is-answered') && at < qs.length - 1 && !nx.parentNode) q.after(nx);
      }).observe(q, { attributes: true, attributeFilter: ['class'] });
    });
  }

  /* Phone: one bar that jumps to the panel, or back to the question once the panel is in view. */
  var seen = {};
  function paintTab(){
    if(!tab){
      tab = doc.createElement('button'); tab.type = 'button'; tab.className = 'ss-tab';
      tab.addEventListener('click', function(){
        if(!cur) return;
        var to = tab.getAttribute('data-to') === 'q' ? cur.q : cur.stim;
        var r = to.getBoundingClientRect();
        W.scrollBy({ top: r.top - topOffset(), behavior: 'smooth' });
      });
      doc.body.appendChild(tab);
      if('IntersectionObserver' in W){
        var io = new IntersectionObserver(function(es){ es.forEach(function(e){ seen[e.target === (cur && cur.stim) ? 's' : 'q'] = e.isIntersecting; }); paintTab(); }, { threshold: 0.15 });
        tab._io = io;
      }
    }
    if(!cur || !doc.body.contains(cur.set)){ tab.classList.remove('on'); return; }
    if(tab._io && tab._s !== cur.stim){ tab._io.disconnect(); tab._io.observe(cur.stim); tab._io.observe(cur.q); tab._s = cur.stim; tab._q = cur.q; seen = {}; }
    if(tab._io && tab._q !== cur.q){ tab._io.unobserve(tab._q); tab._io.observe(cur.q); tab._q = cur.q; }
    var toQ = seen.s && !seen.q;
    tab.setAttribute('data-to', toQ ? 'q' : 's');
    tab.textContent = toQ ? 'Back to the question ↓' : 'See the ' + short(cur.kind) + ' ↑';
    tab.classList.toggle('on', !(seen.s && seen.q));
  }

  function scan(){
    [].forEach.call(doc.querySelectorAll(SEL), function(s){ if(!s.classList.contains('ss-on') && !s.hasAttribute('data-ss')){ s.setAttribute('data-ss', '1'); wire(s); } });
    if(tab && cur && !doc.body.contains(cur.set)){ cur = null; tab.classList.remove('on'); }
  }
  var st = doc.createElement('style'); st.textContent = CSS; doc.head.appendChild(st);
  var queued = false;
  new MutationObserver(function(){ if(queued) return; queued = true; requestAnimationFrame(function(){ queued = false; scan(); }); }).observe(doc.body, { childList: true, subtree: true });
  scan();
})();
