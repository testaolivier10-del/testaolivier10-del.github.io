/* The teacher home's one picture (teach/index.html, docs/two-homes.md): a class of 18 regroups as you open each view.
   Everything shown is the sample class's own (assets/class/teach-demo.js): its students, what each one picked on this
   question, who needs help and the score bands. scripts/test/teach-home.test.mjs keeps the two equal. */
(function(){
  'use strict';
  var NAMES = ['Dev L.', 'Nora C.', 'Theo B.', 'Rosa G.', 'Marcus O.', 'Sam T.', 'Priya K.', 'Kai S.', 'Ava M.', 'Jordan P.', 'Leo W.', 'Eli H.', 'Mia R.', 'Omar F.', 'Grace Y.', 'Lucas D.', 'Zoe N.', 'Ben A.'];
  var Q = { id: 'bio-tonicity-osmoregulation-18', q: 'Which of these has the highest water potential?',
    options: ['Pure water in an open beaker', 'A 0.2 mol/L sucrose solution in an open beaker', 'The cytoplasm of a firm plant cell', 'A 0.2 mol/L salt solution in an open beaker'], correct: 0 };
  // What each student picked, in NAMES order: as homework, then asked again live in class.
  var PICKS = { a: '003003313303133321', b: '000000000300003301' };
  var BANDS = [['2 to 3', 'bad', 'Grace Y.,Lucas D.,Zoe N.,Ben A.'], ['3 to 4', 'mid', 'Jordan P.,Leo W.,Eli H.,Mia R.,Omar F.'],
    ['4 to 5', 'good', 'Dev L.,Nora C.,Theo B.,Rosa G.,Marcus O.,Sam T.,Priya K.,Kai S.,Ava M.']];
  var NEED = [['Lucas D.', '1 assignment missing, 4% in this unit'], ['Priya K.', '1 assignment missing'], ['Jordan P.', 'Hasn’t started this unit']];
  var SAY = { a: 'grouped by the answer each one picked: 5 are right, 9 picked the salt solution',
    b: 'answering the question again live, names hidden: 14 are right, 3 still pick the salt solution',
    c: 'with three who need attention today: Lucas, Priya and Jordan',
    d: 'by AP® Exam score estimate: 4 at 2 to 3, 5 at 3 to 4, 9 at 4 to 5' };
  if(typeof module === 'object' && module.exports){ module.exports = { NAMES: NAMES, Q: Q, PICKS: PICKS, BANDS: BANDS, NEED: NEED }; return; }

  var sg = document.getElementById('sg'); if(!sg) return;
  var cur = 'a', width = 0;
  function el(cls, x, y, w, parts){
    var e = document.createElement('div'); e.className = 'x ' + cls; e.style.left = x + 'px'; e.style.top = y + 'px';
    if(w != null) e.style.width = w + 'px';
    (parts || []).forEach(function(p){ var n = document.createElement(p[0]); n.textContent = p[1]; if(p[2]) n.style.cssText = p[2]; e.appendChild(n); });
    sg.appendChild(e); return e;
  }
  var dots = NAMES.map(function(n){
    var e = document.createElement('span'); e.className = 'tk'; e.textContent = n.split(' ').map(function(p){ return p.charAt(0); }).join(''); e.title = n;
    sg.appendChild(e); return e;
  });
  function put(i, x, y, cls){ dots[i].style.transform = 'translate(' + x + 'px,' + y + 'px)'; dots[i].className = 'tk ' + cls; }

  function draw(){
    var W = sg.clientWidth, H = sg.clientHeight; if(!W) return;
    width = W;
    var ph = W < 560, P = ph ? 16 : 34, s = cur === 'b' ? (ph ? 20 : 26) : cur === 'd' && !ph ? 58 : ph ? 32 : 40, g = ph ? 3 : 6;
    sg.style.setProperty('--s', s + 'px');
    Array.prototype.forEach.call(sg.querySelectorAll('.x'), function(e){ e.remove(); });
    sg.classList.toggle('dk', cur === 'b');
    function head(k, t){ el('hd', P, ph ? 18 : 26, W - 2 * P, [['small', k], ['span', t]]); }
    function line(y){ el('ln', P, y, W - 2 * P); }
    if(cur === 'a' || cur === 'b'){
      var top = ph ? 100 : 104, rh = (H - top - (ph ? 34 : 42)) / 4, pk = PICKS[cur];
      head(cur === 'a' ? 'Homework, 18 of 18 answered' : ph ? 'Live, 18 of 18, names hidden' : 'Live on the board, 18 of 18 answered, names hidden', Q.q);
      Q.options.forEach(function(o, r){
        var y = top + r * rh, who = NAMES.map(function(_, i){ return i; }).filter(function(i){ return +pk.charAt(i) === r; }), ok = r === Q.correct;
        var lx = ph ? P : P + 232, ty = y + (rh - s) / 2;
        line(y);
        var lb = el('lb' + (ok ? ' g' : ''), P, y, ph ? W - 2 * P - 46 : 208, [['span', (ok ? '✓ ' : '') + o]]);
        lb.style.top = (ph ? y + 9 : y + (rh - lb.offsetHeight) / 2) + 'px';
        if(ph) ty = Math.min(y + 15 + lb.offsetHeight, y + rh - s - 3);
        el('lb r' + (ok ? ' g' : ''), W - P - 50, ph ? y + 8 : y + rh / 2 - 12, 50, [['span', Math.round(who.length / NAMES.length * 100) + '%']]);
        var room = (ph ? W - P : W - P - 66) - lx, step = Math.min(s + g, (room - s) / Math.max(1, who.length - 1));
        who.forEach(function(i, k){ put(i, lx + k * step, ty, ok ? 'good' : r === 3 ? 'bad' : ''); });
      });
    } else if(cur === 'c'){
      head('Your class page', 'What needs you today');
      var t0 = ph ? 96 : 112, r0 = ph ? 78 : 84, need = NEED.map(function(x){ return NAMES.indexOf(x[0]); });
      NEED.forEach(function(x, r){
        var y = t0 + r * r0; line(y); put(need[r], P, y + (r0 - s) / 2, 'bad');
        el('lb', P + s + 16, y + r0 / 2 - 21, W - 2 * P - s - 16, [['span', x[0], 'font-size:18px;font-weight:900'], ['small', x[1]]]);
      });
      var y1 = t0 + 3 * r0, per = Math.min(ph ? 8 : 15, Math.floor((W - 2 * P) / (s + 3))), k1 = 0;
      line(y1); el('lb', P, y1 + 16, 200, [['small', 'Everyone else']]);
      NAMES.forEach(function(_, i){ if(need.indexOf(i) !== -1) return; put(i, P + (k1 % per) * (s + 3), y1 + 44 + Math.floor(k1 / per) * (s + g), 'dim'); k1++; });
    } else {
      head('AP® Exam score estimate', 'Where your class is heading');
      var base = H - (ph ? 170 : 104), cw = (W - 2 * P) / 3;
      BANDS.forEach(function(b, c){
        var who = b[2].split(','), x0 = P + c * cw + (cw - (3 * (s + g) - g)) / 2;
        who.forEach(function(n, k){ put(NAMES.indexOf(n), x0 + (k % 3) * (s + g), base - s - Math.floor(k / 3) * (s + g) - 10, b[1]); });
        el('lb c', P + c * cw, base + 12, cw, [['span', b[0], 'font-weight:900;font-size:' + (ph ? 18 : 22) + 'px'], ['small', who.length + ' students']]);
      });
      line(base);
    }
    var cap = el('cap', W - P - 110, H - (ph ? 26 : 32), 110, [['span', 'Sample class']]);
    cap.style.right = cap.style.bottom = 'auto'; cap.style.textAlign = 'right';
  }
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-s]'));
  tabs.forEach(function(b){ b.addEventListener('click', function(){
    cur = b.getAttribute('data-s');
    tabs.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    sg.setAttribute('aria-label', 'A sample class of 18 students, ' + SAY[cur]);
    draw();
  }); });
  window.addEventListener('resize', function(){ if(sg.clientWidth !== width) draw(); });

  // The first time in view, the class walks to its answers. Nothing moves with reduced motion.
  var still = document.documentElement.getAttribute('data-motion') === 'reduce' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(still || !sg.clientWidth) draw();
  else {
    dots.forEach(function(e, i){ e.style.transition = 'none'; e.style.transform = 'translate(' + sg.clientWidth * (0.12 + 0.76 * ((i * 37 % 18) / 18)) + 'px,' + (150 + (i * 53 % 17) * 17) + 'px)'; });
    void sg.offsetWidth;
    dots.forEach(function(e, i){ e.style.transition = ''; e.style.transitionDelay = i * 25 + 'ms'; });
    setTimeout(function(){ draw(); setTimeout(function(){ dots.forEach(function(e){ e.style.transitionDelay = ''; }); }, 1400); }, 300);
  }

  /* Back from the sample class (its "Exit sample class"), to the same place on this page. */
  var KEY = 'levl_teach_y';
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href^="/teach/?demo=1"]');
    if(a && document.body.classList.contains('home')) try{ sessionStorage.setItem(KEY, String(Math.round(window.scrollY))); }catch(x){}
    if(e.target.closest && e.target.closest('.tw-exit')) try{ sessionStorage.setItem(KEY + '_go', '1'); }catch(x){}
  }, true);
  try{
    if(document.body.classList.contains('home') && sessionStorage.getItem(KEY + '_go')){ window.scrollTo(0, +sessionStorage.getItem(KEY) || 0); }
    if(document.body.classList.contains('home')){ sessionStorage.removeItem(KEY + '_go'); }
  }catch(x){}
})();
