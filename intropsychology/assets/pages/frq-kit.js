/* Introductory Psychology free-response kit: what frq.html, each frq/<id>.html and the
   practice exam's Section II share (docs/intropsychology-architecture.md, "FRQ").

     IpsFrq.index(base) / load(base, id)   assets/frq/index.json, <id>.json
     IpsFrq.questionHtml(f, opts)          stimulus + parts; opts.write adds a
                                             labeled textarea per part,
                                             opts.n numbers it ("Question 3")
     IpsFrq.rubricHtml(f, opts)            per part: one checkbox per rubric
                                             point (what earns it, what else
                                             is accepted), then the sample
     IpsFrq.score(el)                      { got, of, parts: [n per part] }
     IpsFrq.bookletHtml(fs, opts)          the printable answer booklet:
                                             prompts and data, lined space per
                                             part (more for a graph), page
                                             breaks; opts.rubric adds each
                                             rubric on its own page
     IpsFrq.printOnly(html)                prints just that HTML (#ips-print)
     IpsFrq.draft(id) / saveDraft(id, part, text)
                                             typed answers, this device only:
                                             localStorage intropsychology_frq_drafts_v1,
                                             never synced (spec: "saved
                                             locally only")
     IpsFrq.scores() / saveScore(id, rec)  self-scores in intropsychology_prefs_v1
                                             .frqScores (synced with prefs)

   The student checks each rubric point themselves; the optional AI grader
   (assets/course/frq-grader.js) can pre-fill those checkboxes as an estimate. */
(function(){
  var DRAFTS = 'intropsychology_frq_drafts_v1', PREFS = 'intropsychology_prefs_v1';
  // The kinds of written problem (docs/intropsychology-architecture.md), 6 to 10 points each.
  var TYPES = { problem: 'Written problem' };
  var ORDER = ['problem'];
  var uid = 0;
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  /* An "Also accept" line: math the build rendered (<math>...</math>) is kept,
     any $...$ left is rendered with IpsTex, and every other character is
     escaped, so a stray < in the words cannot become markup. */
  var MATH_SPLIT = /(<math[\s\S]*?<\/math>|\$\$[\s\S]+?\$\$|\$[^$]+?\$)/;
  // Bare <i>, <b>, <em>, <strong>, <sub>, <sup> (genotypes, F2) and entities are let back in after the escape.
  function tags(x){ return esc(x).replace(/&lt;(\/?(?:i|b|em|strong|sub|sup))&gt;/g, '<$1>').replace(/&amp;(#?\w+;)/g, '&$1'); }
  function richText(s){
    var T = typeof window !== 'undefined' && window.IpsTex;
    return String(s == null ? '' : s).replace(/\\\$/g, '\u0000').split(MATH_SPLIT).map(function(x, i){
      if(i % 2 === 0) return tags(x);
      if(x.charAt(0) === '<') return x;
      var display = x.slice(0, 2) === '$$', tex = x.slice(display ? 2 : 1, display ? -2 : -1).replace(/\u0000/g, '\\$');
      return T ? T.render(tex, { display: display }) : esc(x);
    }).join('').replace(/\u0000/g, '$');
  }
  function base(){ return window.IpsBase || ''; }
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
    return '<section class="ips-stim" aria-labelledby="' + id + '"><p class="ips-stim-k">' + (KIND[s.kind] || 'The case') + '</p><h3 id="' + id + '">' + (s.title || '') + '</h3>' + placePaths(s.html) + '</section>';
  }
  /* The answer space a part needs on paper (build-intropsychology.mjs partSpace):
     "graph" (a blank grid from graphSpec: sketch a curve, a slope field's
     solution, a graph of f') or "lines". */
  function space(f, p){ return p.space || (f.graphSpec && /sketch|graph|draw/i.test(String(p.prompt).replace(/<[^>]+>/g, '')) ? 'graph' : 'lines'); }
  function isGraphPart(f, p){ return !!f.graphSpec && space(f, p) === 'graph'; }
  function pts(n){ return n + ' point' + (n === 1 ? '' : 's'); }

  function questionHtml(f, opts){
    opts = opts || {};
    var d = opts.write ? draft(opts.draftKey || f.id) : {};
    return '<div class="ips-fq" data-frq="' + esc(f.id) + '">' +
      (opts.n ? '<p class="ips-fq-k">Question ' + opts.n + ' &middot; ' + esc(TYPES[f.type] || '') + ' &middot; ' + pts(f.points) + '</p>' : '') +
      stim(f) +
      '<ol class="ips-fq-parts">' + f.parts.map(function(p, i){
        var tid = 'fq-' + f.id + '-' + p.label + '-' + (++uid);
        return '<li class="ips-fq-part" data-i="' + i + '"><p class="ips-fq-prompt" id="' + tid + '-p"><b>(' + esc(p.label) + ')</b> ' + p.prompt + ' <span class="ips-small">[' + pts(p.points) + ']</span></p>' +
          (isGraphPart(f, p) ? '<p class="ips-small ips-fq-graphnote">Draw this graph on paper or in the printed answer booklet, then describe it below if you like.</p>' : '') +
          (opts.write ? '<label class="ips-fq-alabel" for="' + tid + '">Your answer to part (' + esc(p.label) + ')</label><textarea id="' + tid + '" class="ips-fq-answer" rows="' + Math.min(10, 3 + p.points * 2) + '" data-part="' + esc(p.label) + '" aria-describedby="' + tid + '-p" spellcheck="true">' + esc(d[p.label] || '') + '</textarea>' : '') +
          '</li>';
      }).join('') + '</ol></div>';
  }

  function rubricHtml(f, opts){
    opts = opts || {};
    if(!opts.readonly){ checks[f.id] = f; wireChecks(); }
    var name = 'rb-' + f.id + '-' + (++uid), had = opts.checked || {};
    return '<div class="ips-fq-rubric" data-frq="' + esc(f.id) + '">' + f.parts.map(function(p, i){
      return '<fieldset class="ips-fq-rpart"><legend>Part (' + esc(p.label) + ') &middot; ' + pts(p.points) + '</legend>' +
        p.rubric.map(function(r, k){
          var id = name + '-' + i + '-' + k, on = had[i] && had[i][k];
          return '<label class="ips-fq-point" for="' + id + '"><input type="checkbox" id="' + id + '" data-part="' + i + '" data-k="' + k + '"' + (on ? ' checked' : '') + (opts.readonly ? ' disabled' : '') + '>' +
            '<span><b>1 point.</b> ' + r.point + (r.accept && r.accept.length ? '<span class="ips-fq-accept">Also accept: ' + r.accept.map(richText).join('; ') + '</span>' : '') + '</span></label>';
        }).join('') +
        '<div class="ips-fq-sample"><p class="ips-fq-sample-k">A full-credit answer</p><p>' + p.sample + '</p></div>' +
        (opts.readonly ? '' : numCheckHtml(f, p, i)) + '</fieldset>';
    }).join('') + '</div>';
  }
  /* "Check my number" (spec section 7, rule 5): a calculation part with a
     `check` (its answer computed by the build from its recipe) gets one box:
     a number with its unit (graded by IpsGrade.numeric, value and unit
     apart) or a setup (graded by IpsExpr.gradeSetup). It never changes
     the self-score. */
  function numCheckHtml(f, p, i){
    var c = p.check, G = typeof window !== 'undefined' && window.IpsGrade;
    if(!c || !G || !(c.type === 'numeric' || c.type === 'setup')) return '';
    var id = 'fqn-' + f.id + '-' + i + '-' + (++uid), su = c.type === 'setup';
    return '<div class="ips-fq-numchk" data-frq="' + esc(f.id) + '" data-part="' + i + '"><label for="' + id + '">Check my ' + (su ? 'setup' : 'number') + '</label>' +
      '<span class="ips-num-row"><input type="text" id="' + id + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (su ? '3/4 * 1/2' : '3/8 or 0.375') + '">' +
      '<button type="button" class="btn-outline sm">Check</button></span><p class="ips-small" role="status" aria-live="polite"></p></div>';
  }
  var checks = {};
  function wireChecks(){
    if(typeof document === 'undefined' || wireChecks.on) return;
    wireChecks.on = true;
    function go(box){
      var G = window.IpsGrade, f = checks[box.getAttribute('data-frq')], p = f && f.parts[+box.getAttribute('data-part')];
      if(!G || !p || !p.check) return;
      var c = p.check, v = box.querySelector('input').value, out = box.querySelector('[role="status"]');
      var g = c.type === 'setup' ? (window.IpsExpr ? window.IpsExpr.gradeSetup({ setup: c.setup }, v) : { valid: false, notes: ['The checker did not load.'] }) : G.numeric(c.numeric, v);
      if(g.error) g.notes = [g.error];
      out.innerHTML = !g.valid ? tags(g.notes[0] || 'Type a number.') : (g.correct ? 'That matches.' : 'That does not match yet.') + (g.notes && g.notes.length ? ' ' + tags(g.notes.join(' ')) : '');
      out.className = 'ips-small ' + (!g.valid ? '' : g.correct ? 'is-right' : 'is-wrong');
    }
    document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('.ips-fq-numchk button'); if(b) go(b.closest('.ips-fq-numchk')); });
    document.addEventListener('keydown', function(e){ if(e.key !== 'Enter') return; var b = e.target.closest && e.target.closest('.ips-fq-numchk'); if(b && e.target.tagName === 'INPUT'){ e.preventDefault(); go(b); } });
  }
  function score(el){
    var parts = [], got = 0, of = 0;
    el.querySelectorAll('.ips-fq-point input').forEach(function(c){
      var i = +c.getAttribute('data-part');
      parts[i] = (parts[i] || 0) + (c.checked ? 1 : 0);
      of++; if(c.checked) got++;
    });
    return { got: got, of: of, parts: parts };
  }
  function checked(el){
    var out = {};
    el.querySelectorAll('.ips-fq-rubric').forEach(function(r){
      var id = r.getAttribute('data-frq'), o = out[id] = out[id] || {};
      r.querySelectorAll('.ips-fq-point input').forEach(function(c){ var i = c.getAttribute('data-part'); (o[i] = o[i] || [])[+c.getAttribute('data-k')] = c.checked; });
    });
    return out;
  }

  function lines(n){ var s = ''; for(var i = 0; i < n; i++) s += '<div></div>'; return '<div class="ips-lines">' + s + '</div>'; }
  function bookletHtml(fs, opts){
    opts = opts || {};
    var head = '<p class="ips-frq-print-head">Name: ______________________ &nbsp; Date: ____________</p>';
    var body = fs.map(function(f, n){
      return '<section class="ips-bk-q"' + (n ? ' data-break="1"' : '') + '>' + head +
        '<p class="ips-fq-k">' + (fs.length > 1 ? 'Question ' + (n + 1) + ' &middot; ' : '') + esc(f.title) + ' &middot; ' + esc(TYPES[f.type] || '') + ' &middot; ' + pts(f.points) + '</p>' + stim(f) +
        '<ol class="ips-fq-parts">' + f.parts.map(function(p){
          return '<li><p class="ips-fq-prompt"><b>(' + esc(p.label) + ')</b> ' + p.prompt + ' <span class="ips-small">[' + pts(p.points) + ']</span></p>' + (isGraphPart(f, p) ? '<div class="ips-frq-grid"></div>' + lines(4) : lines(Math.max(5, p.points * 6))) + '</li>';
        }).join('') + '</ol></section>';
    }).join('');
    var rub = opts.rubric ? fs.map(function(f){
      return '<section class="ips-bk-q ips-bk-rubric" data-break="1"><h2>Rubric: ' + esc(f.title) + '</h2>' + rubricHtml(f, { readonly: true }).replace(/<input [^>]*>/g, '<span class="ips-bk-box" aria-hidden="true"></span>') + '</section>';
    }).join('') : '';
    return '<div class="ips-booklet">' + (opts.title ? '<h1 class="ips-ws-title">' + esc(opts.title) + '</h1>' + (opts.note ? '<p class="ips-small">' + esc(opts.note) + '</p>' : '') : '') + body + rub + '</div>';
  }
  function printOnly(html){
    var box = document.getElementById('ips-print');
    if(!box){ box = document.createElement('div'); box.id = 'ips-print'; document.body.appendChild(box); }
    box.innerHTML = html;
    document.body.classList.add('ips-printing');
    var done = function(){ document.body.classList.remove('ips-printing'); window.removeEventListener('afterprint', done); };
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

  window.IpsFrq = { TYPES: TYPES, ORDER: ORDER, index: index, load: load, questionHtml: questionHtml, rubricHtml: rubricHtml, score: score, checked: checked,
    bookletHtml: bookletHtml, printOnly: printOnly, draft: draft, saveDraft: saveDraft, scores: scores, saveScore: saveScore, esc: esc };
})();
