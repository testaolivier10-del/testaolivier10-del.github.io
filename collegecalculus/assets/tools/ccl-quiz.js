/* Test yourself for the Calculus tools: window.CclQuiz. SHARED (first: epsilon-delta-lab, shells-washers-lab). A page loads it with
   "libs": ["ccl-quiz"] on its entry in collegecalculus/data/pages.json. It is the side panel of docs/tools-v2-standard.md (question,
   Check, hints, answer, Next problem), so a tool writes only its picture and its model.

   CclQuiz.make({ slug, s, X, below, narrow(), open(q), touched(q), tried(q, verdict), done(q, shown), explore: { label, onClick(q) } })
     -> { card, det, start(), next(seed?), cur(), place(), type(v?), made(seed) }
     s: the Tool Studio; below: a box under the picture that takes the answer form on a narrow screen; the four calls let the tool draw.
     q: { p, seed, done, show, tries, first }.
   X (the tool's model):
     TYPES [{ value, label }], generate(r, type) -> p, check(p, answer) -> { ok, blank, why: [text], note, bad: [field ids] }
     field(p, id, text) -> { ok, tex, error } (optional): what the live preview shows for a typed answer.
   p: { type, topic, practice, level, diff, text, todo, hints: [], solution: [], ans } and exactly one of
     fields:  [{ id, label, ph, keys: ['ε'], size }]   answer = { id: text }; the preview says how each was read
     options: [{ key, t, why }] + answer               answer = key
     lines:   [{ key, t }] + order: [keys]             answer = [keys] in the order they were tapped
   Text may hold $TeX$; everything else is escaped. */
(function(){
  'use strict';
  var T = window.CclTools, M = window.CclMath, K = window.LevlKit2;
  if(!T || !M || !K) return;
  var esc = T.esc;
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
  // Text around the math is escaped, the math is rendered, and a comma or full stop stays on the line of a short formula.
  function rich(t){
    var a = String(t == null ? '' : t).split(/(\$[^$]+\$)/), o = '', i, m; for(i = 0; i < a.length; i++){ if(!/^\$/.test(a[i])){ o += esc(a[i]); continue; } m = /^[.,;:?!)]+/.exec(a[i + 1] || ''); var h = window.CclTex.html(a[i], { wrap: true }); if(m && window.CclTex.plain(a[i]).length < 31){ h = '<span class="cq-nb">' + h + esc(m[0]) + '</span>'; a[i + 1] = a[i + 1].slice(m[0].length); } o += h; } return o;
  }
  function btn(t, cls, fn){ var b = el('button', 'tk2-btn' + (cls ? ' ' + cls : ''), esc(t)); b.type = 'button'; b.addEventListener('click', fn); return b; }

  function make(o){
    var s = o.s, X = o.X, Z = { type: '', cur: null, n: 0, right: 0 }, card = el('div', 'cq-card'), det = el('div', 'ls-drill-det'), uid = 0;
    function made(seed){ return { p: X.generate(M.rng(seed), Z.type || undefined), seed: seed, done: false, show: false, tries: 0, first: null }; }
    function next(seed){ Z.cur = made(seed || 10000 + Math.floor(Math.random() * 89999)); openQ(); }
    function start(){ if(Z.cur && !Z.cur.done) openQ(); else next(); }

    function openQ(){
      var q = Z.cur, p = q.p; q.show = false;
      s.done(false, 'quiz'); s.task({ kicker: X.TYPES.filter(function(t){ return t.value === p.type; })[0].label, title: rich(p.text), todo: rich(p.todo) }, 'quiz'); s.caption('', 'quiz');
      det.innerHTML = '<p class="bt-code">Problem code <b>' + q.seed + '</b> <a href="?seed=' + q.seed + (Z.type ? '&amp;type=' + Z.type : '') + '">Link to this problem</a></p>';
      card.innerHTML = ''; o.below.innerHTML = ''; o.open(q);
      var form = el('form', 'cq-form'), msg = el('div', 'cq-msg'), sl = el('ol', 'cq-sol'), act = el('div', 'cq-act'), ops = [], inp = {}, seq = [], lines = {}, tray;
      form.setAttribute('novalidate', ''); msg.setAttribute('role', 'status');
      function clear(){ msg.innerHTML = ''; ops.forEach(function(l){ l.classList.remove('is-no'); }); Object.keys(inp).forEach(function(k){ inp[k].box.classList.remove('is-no'); }); if(tray) tray.classList.remove('is-no'); if(q.show && !q.done){ q.show = false; if(o.touched) o.touched(q); } }
      (p.fields || []).forEach(function(f){
        var id = 'cq-' + (++uid), box = el('div', 'cq-num', '<label for="' + id + '">' + rich(f.label) + '</label><span class="cq-in"><input id="' + id + '" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + '></span><p class="cq-read" aria-live="polite"></p>'), i = box.querySelector('input'), rd = box.querySelector('.cq-read');
        if(f.size) i.style.width = f.size + 'px';
        (f.keys || []).forEach(function(k){ var b = el('button', 'cq-key', esc(k)); b.type = 'button'; b.setAttribute('aria-label', 'Type ' + (k === 'ε' ? 'epsilon' : k)); b.addEventListener('click', function(){ var a = i.selectionStart == null ? i.value.length : i.selectionStart, z = i.selectionEnd == null ? a : i.selectionEnd; i.value = i.value.slice(0, a) + k + i.value.slice(z); i.focus(); i.setSelectionRange(a + k.length, a + k.length); i.dispatchEvent(new Event('input', { bubbles: true })); }); box.querySelector('.cq-in').appendChild(b); });
        i.addEventListener('input', function(){ var v = i.value.trim(), r = v && X.field ? X.field(p, f.id, v) : null; rd.innerHTML = !r ? '' : r.ok ? (r.tex ? '<span>Reads as</span> ' + window.CclTex.render(r.tex) : '') : '<span class="cq-err">' + esc(r.error) + '</span>'; });
        inp[f.id] = { box: box, i: i, rd: rd }; form.appendChild(box);
      });
      if(p.options){ var fs = el('fieldset', 'cq-ops'); fs.appendChild(el('legend', 'tk2-sr', 'Answers')); p.options.forEach(function(x){ var l = el('label', 'cq-op', '<input type="radio" name="cq-op" value="' + esc(x.key) + '"><span>' + rich(x.t) + '</span>'); l.o = x; l.inp = l.querySelector('input'); fs.appendChild(l); ops.push(l); }); form.appendChild(fs); }
      if(p.lines){
        tray = el('div', 'cq-lines'); tray.setAttribute('role', 'group'); tray.setAttribute('aria-label', 'Lines of the proof. Tap them in order');
        p.lines.forEach(function(x){ var b = el('button', 'cq-line', '<b class="cq-n" aria-hidden="true"></b><span>' + rich(x.t) + '</span><span class="tk2-sr cq-pos"></span>'); b.type = 'button'; lines[x.key] = b; b.addEventListener('click', function(){ if(q.done) return; clear(); var i = seq.indexOf(x.key); if(i < 0) seq.push(x.key); else seq.splice(i, 1); numbers(); }); tray.appendChild(b); }); form.appendChild(tray); numbers();
      }
      function numbers(){ Object.keys(lines).forEach(function(k){ var i = seq.indexOf(k), b = lines[k]; b.setAttribute('aria-pressed', String(i >= 0)); b.querySelector('.cq-n').textContent = i < 0 ? '' : i + 1; b.querySelector('.cq-pos').textContent = i < 0 ? '' : ', line ' + (i + 1); }); }
      form.addEventListener('input', clear); form.addEventListener('change', clear);
      var chk = el('button', 'tk2-btn tk2-btn-pri cq-check', 'Check'); chk.type = 'submit'; form.appendChild(chk);
      var lad = s.hints({ hints: p.hints.map(rich), answer: { label: 'Show the answer', onShow: function(){ if(!q.done){ q.first = false; finish(true); } return ''; } } });
      q.place = function(){ var on = o.narrow(), h = on ? o.below : card, l = (on && q.done ? [msg, form, sl, act] : [form, msg, lad.card, lad.row, sl, act]).filter(function(x){ return !x._gone; }); if(!l.every(function(x, i){ return h.children[i] === x; })) l.forEach(function(x){ h.appendChild(x); }); };
      q.place();
      function answer(){ if(p.fields){ var a = {}; p.fields.forEach(function(f){ a[f.id] = inp[f.id].i.value; }); return a; } if(p.lines) return seq.slice(); var k = ops.filter(function(l){ return l.inp.checked; })[0]; return k ? k.o.key : null; }
      form.addEventListener('submit', function(e){
        e.preventDefault(); if(q.done) return; var v = X.check(p, answer()); if(v.blank){ msg.innerHTML = '<div class="tk2-note is-info">' + rich(v.why[0]) + '</div>'; return; }
        if(q.first == null) q.first = v.ok; if(v.ok){ finish(false, v.note); return; }
        q.tries++; lad.attempt(); msg.innerHTML = '<div class="tk2-note">' + rich(v.why[0]) + '</div>'; (v.bad || Object.keys(inp)).forEach(function(k){ if(inp[k]) inp[k].box.classList.add('is-no'); }); ops.forEach(function(l){ if(l.inp.checked) l.classList.add('is-no'); }); if(tray) tray.classList.add('is-no');
        if(o.tried && o.tried(q, v)) q.show = true;
      });
      function finish(shown, note){
        q.done = true; q.show = true; chk.hidden = true; [lad.row, lad.card].forEach(function(x){ x._gone = true; x.remove(); });
        Object.keys(inp).forEach(function(k){ var f = inp[k]; if(shown) f.i.value = p.key[k]; f.rd.innerHTML = ''; f.i.disabled = true; f.box.classList.remove('is-no'); f.box.classList.add('is-ok'); [].forEach.call(f.box.querySelectorAll('.cq-key'), function(b){ b.hidden = true; }); });
        ops.forEach(function(l){ l.inp.disabled = true; l.classList.remove('is-no'); l.classList.add(l.o.key === p.answer ? 'is-ok' : 'is-off'); });
        if(tray){ seq = p.order.slice(); numbers(); p.order.concat(p.lines.map(function(x){ return x.key; }).filter(function(k){ return seq.indexOf(k) < 0; })).forEach(function(k){ tray.appendChild(lines[k]); lines[k].disabled = true; lines[k].classList.toggle('is-off', seq.indexOf(k) < 0); }); tray.classList.remove('is-no'); tray.classList.add('is-ok'); }
        Z.n++; if(q.first && !shown) Z.right++;
        msg.innerHTML = '<p class="tk2-ok-t" tabindex="-1">' + K.icon('check') + '<span><b>' + (shown ? 'The answer: ' : 'Right. ') + '</b>' + rich(p.ans) + '</span></p>' + (note ? '<p class="cq-note">' + rich(note) + '</p>' : ''); sl.innerHTML = p.solution.map(function(x){ return '<li>' + rich(x) + '</li>'; }).join('');
        act.innerHTML = ''; act.appendChild(btn('Next problem', 'tk2-btn-pri', function(){ next(); focusTask(); })); if(o.explore && (!o.explore.when || o.explore.when(q))) act.appendChild(btn(o.explore.label, 'cq-quiet', function(){ o.explore.onClick(q); })); if(Z.n > 1) act.appendChild(el('p', 'cq-tally', Z.right + ' of ' + Z.n + ' right on the first try'));
        T.record(o.slug, [{ id: o.slug + ':' + p.type + ':answer', correct: !!q.first && !shown, topic: p.topic, practice: p.practice, level: p.level, diff: p.diff, group: p.type }]); T.event('collegecalculus-drill-check', { tool: o.slug, type: p.type, correct: q.first && !shown ? 1 : 0, total: 1 });
        q.place(); if(o.done) o.done(q, shown); var f = msg.querySelector('.tk2-ok-t'); try{ f.focus({ preventScroll: true }); }catch(e){}
      }
    }
    function focusTask(){ var t = s.root.querySelector('.ls-task-t'); if(!t) return; t.tabIndex = -1; try{ t.focus({ preventScroll: true }); }catch(e){} var d = s.root.querySelector('.ls-dock'); if(o.narrow() && d && d.scrollIntoView) d.scrollIntoView({ block: 'start', behavior: K.reduced() ? 'auto' : 'smooth' }); }
    var pick = s.picker({ label: 'What to practice', value: '', items: [{ value: '', label: 'Mixed problems' }].concat(X.TYPES), onChange: function(v){ Z.type = v; next(); } }, 'quiz');
    return { card: card, det: det, start: start, next: next, made: made, cur: function(){ return Z.cur; }, set: function(seed){ Z.cur = made(seed); }, place: function(){ if(Z.cur && Z.cur.place) Z.cur.place(); },
      type: function(v){ if(v === undefined) return Z.type; if(v && !X.TYPES.some(function(t){ return t.value === v; })) return Z.type; Z.type = v; pick.value(v); return v; } };
  }
  window.CclQuiz = { make: make, rich: rich };
})();
