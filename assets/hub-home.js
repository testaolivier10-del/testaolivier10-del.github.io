/* The home page's "Welcome back" card (home round 1, owner 2026-12-12; canvas "LevlPrep home page round 2").
   Once a visitor has progress (hub_xp_v1), the answered question beside the headline turns into: the course
   studied most, its next path stop (the <course>_path_sum_v1 summary assets/course/path.js saves), the shared
   streak, one Continue button, and the other courses used. index.html marks the card wb-wait before paint so
   the question never flashes. Built with the DOM: names and links come from storage. */
(function(){
  // courses:begin COURSE_LIST key,name,path,status (generated from assets/courses.js by scripts/build-courses.mjs; edit there)
  var COURSE_LIST = [
    { key: 'nremt', name: 'NREMT-EMT', path: '/nremt/', status: 'live' },
    { key: 'ochem', name: 'Organic Chemistry', path: '/ochem/', status: 'live' },
    { key: 'anp', name: 'Anatomy & Physiology', path: '/anatomy-physiology/', status: 'live' },
    { key: 'apbio', name: 'AP® Biology', path: '/bio/', status: 'live' },
    { key: 'apchem', name: 'AP® Chemistry', path: '/chem/', status: 'live' },
    { key: 'apphys', name: 'AP® Physics 1', path: '/physics/', status: 'live' },
    { key: 'apcalc', name: 'AP® Calculus AB', path: '/calculus/', status: 'live' },
    { key: 'apstat', name: 'AP® Statistics', path: '/statistics/', status: 'live' },
    { key: 'apenv', name: 'AP® Environmental Science', path: '/environmental-science/', status: 'live' },
    { key: 'appsych', name: 'AP® Psychology', path: '/psychology/', status: 'live' },
    { key: 'apprecalc', name: 'AP® Precalculus', path: '/precalculus/', status: 'live' },
    { key: 'apcalcbc', name: 'AP® Calculus BC', path: '/calculus-bc/', status: 'live' },
    { key: 'apmacro', name: 'AP® Macroeconomics', path: '/macroeconomics/', status: 'live' },
    { key: 'apmicro', name: 'AP® Microeconomics', path: '/microeconomics/', status: 'live' },
    { key: 'aphug', name: 'AP® Human Geography', path: '/human-geography/', status: 'live' },
    { key: 'genetics', name: 'Genetics', path: '/genetics/', status: 'hidden' },
  ];
  // courses:end
  function json(k){ try{ return JSON.parse(localStorage.getItem(k) || 'null'); }catch(e){ return null; } }
  function el(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }
  function img(key){ var i = document.createElement('img'); i.src = '/assets/covers/thumb/' + key + '.svg'; i.alt = ''; return i; }

  function render(){
    var card = document.getElementById('homeCard');
    if(!card) return;
    var xp = json('hub_xp_v1') || {}, sub = xp.subjects || {};
    var used = COURSE_LIST.filter(function(c){ return c.status !== 'hidden' && sub[c.key] > 0; })
      .sort(function(a, b){ return sub[b.key] - sub[a.key]; });
    if(!used.length){ card.classList.remove('wb-wait'); return; }
    var top = used[0], sum = json(top.key + '_path_sum_v1') || {};
    var bits = [];
    if(sum.next) bits.push('Up next: ' + sum.next);
    try{ var st = window.HubProgress && window.HubProgress.streak(); if(st && st.current > 0) bits.push(st.current + ' day streak'); }catch(e){}
    var href = typeof sum.href === 'string' && sum.href.charAt(0) === '/' && sum.href.charAt(1) !== '/' ? sum.href : top.path;

    card.className = 'pp-card wb';
    card.textContent = '';
    card.appendChild(el('span', 'wb-k', 'Welcome back'));
    var c = el('div', 'wb-c'), t = el('div');
    c.appendChild(img(top.key));
    t.appendChild(el('b', '', top.name));
    if(bits.length) t.appendChild(el('span', '', bits.join(' · ')));
    c.appendChild(t); card.appendChild(c);
    var go = el('a', 'wb-go', 'Continue ' + top.name); go.href = href; card.appendChild(go);
    if(used.length > 1){
      var more = el('div', 'wb-more');
      used.slice(1, 4).forEach(function(o){ var a = el('a'); a.href = o.path; a.appendChild(img(o.key)); a.appendChild(document.createTextNode(o.name)); more.appendChild(a); });
      card.appendChild(more);
    }
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
