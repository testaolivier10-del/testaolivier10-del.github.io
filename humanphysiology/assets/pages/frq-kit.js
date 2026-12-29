/* Human Physiology free-response kit: what frq.html, each frq/<id>.html and the
   practice exam's Section II share (docs/humanphysiology-architecture.md, "FRQ").

     HphFrq.index(base) / load(base, id)   assets/frq/index.json, <id>.json
     HphFrq.questionHtml(f, opts)          stimulus + parts; opts.write adds a
                                             labeled textarea per part,
                                             opts.n numbers it ("Question 3")
     HphFrq.rubricHtml(f, opts)            per part: one checkbox per rubric
                                             point (what earns it, what else
                                             is accepted), then the sample
     HphFrq.score(el)                      { got, of, parts: [n per part] }
     HphFrq.bookletHtml(fs, opts)          the printable answer booklet:
                                             prompts and data, lined space per
                                             part (more for a graph), page
                                             breaks; opts.rubric adds each
                                             rubric on its own page
     HphFrq.printOnly(html)                prints just that HTML (#hph-print)
     HphFrq.draft(id) / saveDraft(id, part, text)
                                             typed answers, this device only:
                                             localStorage humanphysiology_frq_drafts_v1,
                                             never synced (spec: "saved
                                             locally only")
     HphFrq.scores() / saveScore(id, rec)  self-scores in humanphysiology_prefs_v1
                                             .frqScores (synced with prefs)

   The student checks each rubric point themselves; the optional AI grader
   (assets/course/frq-grader.js) can pre-fill those checkboxes as an estimate. */
(function(){
  var DRAFTS = 'humanphysiology_frq_drafts_v1', PREFS = 'humanphysiology_prefs_v1';
  // The kinds of written problem (docs/humanphysiology-architecture.md), 6 to 10 points each.
  var TYPES = { problem: 'Written problem' };
  var ORDER = ['problem'];
  var uid = 0;
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  /* An "Also accept" line: math the build rendered (<math>...</math>) is kept,
     any $...$ left is rendered with HphTex, and every other character is
     escaped, so a stray < in the words cannot become markup. */
  var MATH_SPLIT = /(<math[\s\S]*?<\/math>|\$\$[\s\S]+?\$\$|\$[^$]+?\$)/;
  // Bare <i>, <b>, <em>, <strong>, <sub>, <sup> (genotypes, F2) and entities are let back in after the escape.
  function tags(x){ return esc(x).replace(/&lt;(\/?(?:i|b|em|strong|sub|sup))&gt;/g, '<$1>').replace(/&amp;(#?\w+;)/g, '&$1'); }
  function richText(s){
    var T = typeof window !== 'undefined' && window.HphTex;
    return String(s == null ? '' : s).replace(/\\\$/g, '\u0000').split(MATH_SPLIT).map(function(x, i){
      if(i % 2 === 0) return tags(x);
      if(x.charAt(0) === '<') return x;
      var display = x.slice(0, 2) === '$$', tex = x.slice(display ? 2 : 1, display ? -2 : -1).replace(/\u0000/g, '\\$');
      return T ? T.render(tex, { display: display }) : esc(x);
    }).join('').replace(/\u0000/g, '$');
  }
  function base(){ return window.HphBase || ''; }
  var cache = {};
  function get(b, u){
    var k = b + u;
    if(!cache[k]){ cache[k] = fetch(b + u).then(function(r){ if(!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); cache[k].catch(function(){ delete cache[k]; }); }
    return cache[k];
  }
  function index(b){ return get(b, 'assets/frq/index.json'); }
  function load(b, id){ return get(b, 'assets/frq/' + id + '.json'); }
  function placePaths(h){ return String(h || '').replace(/(src|href)="figures\//g, '$1="' + base() + 'figures/'); }
  function stim(f){
    var s = f.stimulus || {}, id = 'frqs-' + f.id + '-' + (++uid);
    var KIND = { quantitative: 'Data', visual: 'Figure', text: 'The case', pedigree: 'Pedigree' };
    return '<section class="hph-stim" aria-labelledby="' + id + '"><p class="hph-stim-k">' + (KIND[s.kind] || 'The case') + '</p><h3 id="' + id + '">' + (s.title || '') + '</h3>' + placePaths(s.html) + '</section>';
  }
  /* The answer space a part needs on paper (build-humanphysiology.mjs partSpace):
     "graph" (a blank grid from graphSpec: sketch a curve, a slope field's
     solution, a graph of f') or "lines". */
  function space(f, p){ return p.space || (f.graphSpec && /sketch|graph|draw/i.test(String(p.prompt).replace(/<[^>]+>/g, '')) ? 'graph' : 'lines'); }
  function isGraphPart(f, p){ return !!f.graphSpec && space(f, p) === 'graph'; }
  function pts(n){ return n + ' point' + (n === 1 ? '' : 's'); }

  function questionHtml(f, opts){
    opts = opts || {};
    var d = opts.write ? draft(opts.draftKey || f.id) : {};
    return '<div class="hph-fq" data-frq="' + esc(f.id) + '">' +
      (opts.n ? '<p class="hph-fq-k">Question ' + opts.n + ' &middot; ' + esc(TYPES[f.type] || '') + ' &middot; ' + pts(f.points) + '</p>' : '') +
      stim(f) +
      '<ol class="hph-fq-parts">' + f.parts.map(function(p, i){
        var tid = 'fq-' + f.id + '-' + p.label + '-' + (++uid);
        return '<li class="hph-fq-part" data-i="' + i + '"><p class="hph-fq-prompt" id="' + tid + '-p"><b>(' + esc(p.label) + ')</b> ' + p.prompt + ' <span class="hph-small">[' + pts(p.points) + ']</span></p>' +
          (isGraphPart(f, p) ? '<p class="hph-small hph-fq-graphnote">Draw this graph on paper or in the printed answer booklet, then describe it below if you like.</p>' : '') +
          (opts.write ? '<label class="hph-fq-alabel" for="' + tid + '">Your answer to part (' + esc(p.label) + ')</label><textarea id="' + tid + '" class="hph-fq-answer" rows="' + Math.min(10, 3 + p.points * 2) + '" data-part="' + esc(p.label) + '" aria-describedby="' + tid + '-p" spellcheck="true">' + esc(d[p.label] || '') + '</textarea>' : '') +
          '</li>';
      }).join('') + '</ol></div>';
  }

  function rubricHtml(f, opts){
    opts = opts || {};
    if(!opts.readonly){ checks[f.id] = f; wireChecks(); }
    var name = 'rb-' + f.id + '-' + (++uid), had = opts.checked || {};
    return '<div class="hph-fq-rubric" data-frq="' + esc(f.id) + '">' + f.parts.map(function(p, i){
      return '<fieldset class="hph-fq-rpart"><legend>Part (' + esc(p.label) + ') &middot; ' + pts(p.points) + '</legend>' +
        p.rubric.map(function(r, k){
          var id = name + '-' + i + '-' + k, on = had[i] && had[i][k];
          return '<label class="hph-fq-point" for="' + id + '"><input type="checkbox" id="' + id + '" data-part="' + i + '" data-k="' + k + '"' + (on ? ' checked' : '') + (opts.readonly ? ' disabled' : '') + '>' +
            '<span><b>1 point.</b> ' + r.point + (r.accept && r.accept.length ? '<span class="hph-fq-accept">Also accept: ' + r.accept.map(richText).join('; ') + '</span>' : '') + '</span></label>';
        }).join('') +
        '<div class="hph-fq-sample"><p class="hph-fq-sample-k">A full-credit answer</p><p>' + p.sample + '</p></div>' +
        (opts.readonly ? '' : numCheckHtml(f, p, i)) + '</fieldset>';
    }).join('') + '</div>';
  }
  /* "Check my number" (spec section 7, rule 5): a calculation part with a
     `check` (its answer computed by the build from its recipe) gets one box:
     a number with its unit (graded by HphGrade.numeric, value and unit
     apart) or a setup (graded by HphExpr.gradeSetup). It never changes
     the self-score. */
  function numCheckHtml(f, p, i){
    var c = p.check, G = typeof window !== 'undefined' && window.HphGrade;
    if(!c || !G || !(c.type === 'numeric' || c.type === 'setup')) return '';
    var id = 'fqn-' + f.id + '-' + i + '-' + (++uid), su = c.type === 'setup';
    return '<div class="hph-fq-numchk" data-frq="' + esc(f.id) + '" data-part="' + i + '"><label for="' + id + '">Check my ' + (su ? 'setup' : 'number') + '</label>' +
      '<span class="hph-num-row"><input type="text" id="' + id + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (su ? '3/4 * 1/2' : '3/8 or 0.375') + '">' +
      '<button type="button" class="btn-outline sm">Check</button></span><p class="hph-small" role="status" aria-live="polite"></p></div>';
  }
  var checks = {};
  function wireChecks(){
    if(typeof document === 'undefined' || wireChecks.on) return;
    wireChecks.on = true;
    function go(box){
      var G = window.HphGrade, f = checks[box.getAttribute('data-frq')], p = f && f.parts[+box.getAttribute('data-part')];
      if(!G || !p || !p.check) return;
      var c = p.check, v = box.querySelector('input').value, out = box.querySelector('[role="status"]');
      var g = c.type === 'setup' ? (window.HphExpr ? window.HphExpr.gradeSetup({ setup: c.setup }, v) : { valid: false, notes: ['The checker did not load.'] }) : G.numeric(c.numeric, v);
      if(g.error) g.notes = [g.error];
      out.innerHTML = !g.valid ? tags(g.notes[0] || 'Type a number.') : (g.correct ? 'That matches.' : 'That does not match yet.') + (g.notes && g.notes.length ? ' ' + tags(g.notes.join(' ')) : '');
      out.className = 'hph-small ' + (!g.valid ? '' : g.correct ? 'is-right' : 'is-wrong');
    }
    document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('.hph-fq-numchk button'); if(b) go(b.closest('.hph-fq-numchk')); });
    document.addEventListener('keydown', function(e){ if(e.key !== 'Enter') return; var b = e.target.closest && e.target.closest('.hph-fq-numchk'); if(b && e.target.tagName === 'INPUT'){ e.preventDefault(); go(b); } });
  }
  function score(el){
    var parts = [], got = 0, of = 0;
    el.querySelectorAll('.hph-fq-point input').forEach(function(c){
      var i = +c.getAttribute('data-part');
      parts[i] = (parts[i] || 0) + (c.checked ? 1 : 0);
      of++; if(c.checked) got++;
    });
    return { got: got, of: of, parts: parts };
  }
  function checked(el){
    var out = {};
    el.querySelectorAll('.hph-fq-rubric').forEach(function(r){
      var id = r.getAttribute('data-frq'), o = out[id] = out[id] || {};
      r.querySelectorAll('.hph-fq-point input').forEach(function(c){ var i = c.getAttribute('data-part'); (o[i] = o[i] || [])[+c.getAttribute('data-k')] = c.checked; });
    });
    return out;
  }

  function lines(n){ var s = ''; for(var i = 0; i < n; i++) s += '<div></div>'; return '<div class="hph-lines">' + s + '</div>'; }
  function bookletHtml(fs, opts){
    opts = opts || {};
    var head = '<p class="hph-frq-print-head">Name: ______________________ &nbsp; Date: ____________</p>';
    var body = fs.map(function(f, n){
      return '<section class="hph-bk-q"' + (n ? ' data-break="1"' : '') + '>' + head +
        '<p class="hph-fq-k">' + (fs.length > 1 ? 'Question ' + (n + 1) + ' &middot; ' : '') + esc(f.title) + ' &middot; ' + esc(TYPES[f.type] || '') + ' &middot; ' + pts(f.points) + '</p>' + stim(f) +
        '<ol class="hph-fq-parts">' + f.parts.map(function(p){
          return '<li><p class="hph-fq-prompt"><b>(' + esc(p.label) + ')</b> ' + p.prompt + ' <span class="hph-small">[' + pts(p.points) + ']</span></p>' + (isGraphPart(f, p) ? '<div class="hph-frq-grid"></div>' + lines(4) : lines(Math.max(5, p.points * 6))) + '</li>';
        }).join('') + '</ol></section>';
    }).join('');
    var rub = opts.rubric ? fs.map(function(f){
      return '<section class="hph-bk-q hph-bk-rubric" data-break="1"><h2>Rubric: ' + esc(f.title) + '</h2>' + rubricHtml(f, { readonly: true }).replace(/<input [^>]*>/g, '<span class="hph-bk-box" aria-hidden="true"></span>') + '</section>';
    }).join('') : '';
    return '<div class="hph-booklet">' + (opts.title ? '<h1 class="hph-ws-title">' + esc(opts.title) + '</h1>' + (opts.note ? '<p class="hph-small">' + esc(opts.note) + '</p>' : '') : '') + body + rub + '</div>';
  }
  function printOnly(html){
    var box = document.getElementById('hph-print');
    if(!box){ box = document.createElement('div'); box.id = 'hph-print'; document.body.appendChild(box); }
    box.innerHTML = html;
    document.body.classList.add('hph-printing');
    var done = function(){ document.body.classList.remove('hph-printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  }

  function readJson(k){ try{ return JSON.parse(localStorage.getItem(k) || '{}') || {}; }catch(e){ return {}; } }
  function draft(id){ return readJson(DRAFTS)[id] || {}; }
  function saveDraft(id, part, text){
    try{ var d = readJson(DRAFTS); d[id] = d[id] || {}; if(text) d[id][part] = text; else delete d[id][part]; localStorage.setItem(DRAFTS, JSON.stringify(d)); }catch(e){}
  }
  function scores(){ return readJson(PREFS).frqScores || {}; }
  function saveScore(id, rec){
    try{
      var p = readJson(PREFS), s = p.frqScores || {};
      var prev = s[id];
      rec.ts = Date.now(); rec.tries = (prev && prev.tries || 0) + 1; rec.best = Math.max(rec.got, prev && prev.best || 0);
      s[id] = rec; p.frqScores = s;
      localStorage.setItem(PREFS, JSON.stringify(p));
    }catch(e){}
  }

  window.HphFrq = { TYPES: TYPES, ORDER: ORDER, index: index, load: load, questionHtml: questionHtml, rubricHtml: rubricHtml, score: score, checked: checked,
    bookletHtml: bookletHtml, printOnly: printOnly, draft: draft, saveDraft: saveDraft, scores: scores, saveScore: saveScore, esc: esc };
})();
