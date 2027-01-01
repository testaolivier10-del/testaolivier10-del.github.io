/* The student home's Continue bar (owner 2026-12-22, docs/two-homes.md; before it the "Welcome back" card of
   2026-12-12). Once a visitor has progress (hub_xp_v1): the course studied most and one button to its next path stop
   (the <course>_path_sum_v1 summary assets/course/path.js saves). index.html holds its space before paint
   (body.is-back), so nothing jumps. Built with the DOM: names and links come from storage. */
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
    { key: 'genetics', name: 'Genetics', path: '/genetics/', status: 'live' },
    { key: 'biochemistry', name: 'Biochemistry', path: '/biochemistry/', status: 'live' },
    { key: 'microbiology', name: 'Microbiology', path: '/microbiology/', status: 'live' },
    { key: 'cellbiology', name: 'Cell and Molecular Biology', path: '/cellbiology/', status: 'live' },
    { key: 'generalchemistry', name: 'General Chemistry', path: '/generalchemistry/', status: 'live' },
    { key: 'collegephysics', name: 'College Physics', path: '/collegephysics/', status: 'live' },
    { key: 'evolution', name: 'Evolution', path: '/evolution/', status: 'live' },
    { key: 'generalbiology', name: 'General Biology', path: '/generalbiology/', status: 'live' },
    { key: 'biostatistics', name: 'Biostatistics', path: '/biostatistics/', status: 'live' },
    { key: 'humanphysiology', name: 'Human Physiology', path: '/humanphysiology/', status: 'live' },
    { key: 'ecology', name: 'Ecology', path: '/ecology/', status: 'live' },
    { key: 'immunology', name: 'Immunology', path: '/immunology/', status: 'live' },
    { key: 'collegecalculus', name: 'Calculus', path: '/collegecalculus/', status: 'live' },
    { key: 'intropsychology', name: 'Introductory Psychology', path: '/intropsychology/', status: 'live' },
    { key: 'sociology', name: 'Sociology', path: '/sociology/', status: 'live' },
    { key: 'developmentalpsychology', name: 'Developmental Psychology', path: '/developmentalpsychology/', status: 'live' },
    { key: 'nutrition', name: 'Nutrition', path: '/nutrition/', status: 'live' },
  ];
  // courses:end
  function json(k){ try{ return JSON.parse(localStorage.getItem(k) || 'null'); }catch(e){ return null; } }

  function render(){
    var bar = document.getElementById('homeBack');
    if(!bar) return;
    var xp = json('hub_xp_v1') || {}, sub = xp.subjects || {};
    var top = COURSE_LIST.filter(function(c){ return c.status !== 'hidden' && sub[c.key] > 0; })
      .sort(function(a, b){ return sub[b.key] - sub[a.key]; })[0];
    if(!top){ document.body.classList.remove('is-back'); return; }
    var sum = json(top.key + '_path_sum_v1') || {}, go = bar.querySelector('a');
    bar.querySelector('img').src = '/assets/covers/thumb/' + top.key + '.svg';
    bar.querySelector('b').textContent = top.name;
    go.href = typeof sum.href === 'string' && sum.href.charAt(0) === '/' && sum.href.charAt(1) !== '/' ? sum.href : top.path;
    go.setAttribute('aria-label', 'Continue ' + top.name);
    bar.classList.remove('is-wait');
    document.body.classList.add('is-back');
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
