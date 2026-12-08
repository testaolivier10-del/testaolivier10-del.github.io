/* Shared pieces for the A&P tools (docs/tools-upgrade.md, Phase 1 A&P).
   Loaded on every tool page before the tool's own script.

   AnpToolKit.strip(host, opts)   the "Keep going" strip, after an answer or
                                  at the end of an item. Replaces any strip
                                  already in host, else appends one.
     opts.topic       topic id: a Lesson and a Notes link (built topics only)
     opts.terms       glossary ids to link first (word roots, lab labels)
     opts.text        the item's own text: glossary terms of the topic that
                      appear in it are linked next (up to opts.max, 3)
     opts.structures  names of anatomical structures: each that is a body map
                      Browse-by-name label gets "See it on the 3D body"
   AnpToolKit.bodyName(name)      the body map label for name, or ''
   AnpToolKit.a3dId(name)         the 3D anatomy tool's structure id for name, or ''
   AnpToolKit.picker(host, opts)  a compact chooser: a disclosure with a
                                  search box over the whole item list
     opts.label   'Choose a loop'      opts.noun  'loops'
     opts.current the current item id  opts.allHref / opts.onAll  the full list
     opts.groups  [{ title, items: [{ id, title, meta, done, href }] }]
     opts.onPick(id)  called for items without href
   AnpToolKit.tapPick(fig, opts)  sure finger taps on small targets: opts.targets() [{ rect } | { cx, cy, r }],
                                  opts.pick(t), opts.miss(); an unsure tap opens tools/loupe.js

   Glossary terms come from assets/glossary.json through the shared popup
   module (LevlGlossary.load, one fetch per page), so a term is linked only
   when the published glossary has it; the links carry class "gl" so they
   show the definition on hover or first tap. */
(function(){
  'use strict';
  if(window.AnpToolKit) return;
  var BASE = window.ANP_BASE || '../';

  /* The body map's Browse-by-name labels (nremt/body-map.html: GROUP_CONTENT
     and POINTS_3D names). scripts/test/anp-tool-kit.test.mjs fails when this
     list and the body map disagree. */
  var BODY = ['2nd intercostal space, midclavicular line', 'Adrenal gland', 'Aorta', 'Appendix', 'Brachial artery', 'Brain',
    'Carotid artery', 'Cervical spine (C1–C7)', 'Clavicle', 'Colon', 'Costovertebral angle (CVA)', 'Diaphragm', 'Dorsalis pedis',
    'Esophagus', 'Eye', 'Femoral artery', 'Femur', 'Foot bones', 'Frontal bone', 'Gall bladder', 'Hand bones', 'Heart', 'Humerus',
    'Iliac crest', 'Jugular vein', 'Kidney', 'Liver', 'Lumbar spine (L1–L5)', 'Lung', 'Mandible', 'Medial malleolus', 'Mitral valve',
    'Nipple line', 'Occipital bone', 'Pancreas', 'Parietal bones', 'Patella', 'Pelvis (pelvic ring)', 'Popliteal artery',
    'Posterior lung fields (bases)', 'Posterior tibial artery', 'Prostate gland', 'Pulmonary valve', 'Pulmonary vessels & vena cava',
    'Radial artery', 'Radius & ulna', 'Rectum', 'Rib cage', 'Sacrum & coccyx', 'Scapula', 'Skin', 'Small intestine', 'Spinal cord',
    'Spleen', 'Sternum', 'Stomach', 'Temporal bones', 'Testis', 'Thoracic spine (T1–T12)', 'Thyroid cartilage (larynx)',
    'Tibia / fibula', 'Trachea', 'Tricuspid valve', 'Umbilicus', 'Ureters', 'Urinary bladder', 'Xiphoid process'];
  /* Course names for the same structure that differ from the label only in
     number or spelling. Nothing else is matched: no partial names, no
     synonyms that could mean another structure. */
  var ALIAS = {
    'gallbladder': 'Gall bladder', 'ureter': 'Ureters', 'testes': 'Testis', 'adrenal glands': 'Adrenal gland',
    'right lung': 'Lung', 'left lung': 'Lung', 'lungs': 'Lung', 'kidneys': 'Kidney', 'iliac crests': 'Iliac crest',
    'bladder': 'Urinary bladder', 'dorsalis pedis artery': 'Dorsalis pedis', 'pulmonary semilunar valve': 'Pulmonary valve',
    'bicuspid (mitral) valve': 'Mitral valve'
  };
  var BY = {};
  BODY.forEach(function(n){ BY[n.toLowerCase()] = n; });
  /* The A&P 3D anatomy tool's structures (anatomy-physiology/data/tools/
     anatomy-3d.json ids) for the lab practical's label names and the word
     roots' terms: the "See it in 3D" button opens tools/anatomy-3d.html on
     that structure. Exact names (case aside) only; a whole organ never links
     to one of its parts, nor a part to the whole. scripts/test/
     anp-tool-kit.test.mjs fails when an id is not in the 3D tool. */
  var A3D = {
    'adrenal gland': 'adrenal-glands', 'adrenal glands': 'adrenal-glands', 'aortic arch': 'aortic-arch',
    'arch of aorta': 'aortic-arch', 'appendix': 'appendix', 'ascending aorta': 'ascending-aorta',
    'carpal': 'carpals', 'carpals': 'carpals', 'cerebellum': 'cerebellum', 'cerebral aqueduct': 'cerebral-aqueduct',
    'cervical vertebrae': 'cervical-vertebrae', 'clavicle': 'clavicle', 'common carotid artery': 'common-carotid',
    'left common carotid': 'common-carotid', 'left common carotid artery': 'common-carotid',
    'right common carotid': 'common-carotid', 'right common carotid artery': 'common-carotid',
    'coronary sinus': 'coronary-sinus', 'costal cartilages': 'costal-cartilages',
    'descending aorta': 'descending-aorta', 'diaphragm': 'diaphragm', 'esophagus': 'esophagus', 'eye': 'eyeball',
    'femur': 'femur', 'fibula': 'fibula', 'fourth ventricle': 'fourth-ventricle', 'frontal bone': 'frontal-bone',
    'gall bladder': 'gallbladder', 'gallbladder': 'gallbladder', 'coxal (hip) bone': 'hip-bone',
    'hip bone': 'hip-bone', 'humerus': 'humerus', 'inferior vena cava': 'inferior-vena-cava',
    'internal jugular': 'internal-jugular', 'left internal jugular vein': 'internal-jugular',
    'right internal jugular vein': 'internal-jugular', 'kidney': 'kidneys',
    'right lateral ventricle': 'lateral-ventricles', 'left coronary artery': 'left-coronary-artery',
    'liver': 'liver', 'lumbar vertebrae': 'lumbar-vertebrae', 'mandible': 'mandible', 'metacarpal': 'metacarpals',
    'metacarpals': 'metacarpals', 'metacarpals (1–5)': 'metacarpals', 'metatarsal': 'metatarsals',
    'metatarsals': 'metatarsals', 'midbrain': 'midbrain', 'mitral (bicuspid) valve': 'mitral-valve',
    'mitral valve': 'mitral-valve', 'occipital bone': 'occipital-bone', 'pancreas': 'pancreas',
    'papillary muscle': 'papillary-muscles', 'parietal bone': 'parietal-bone', 'patella': 'patella',
    'posterior cardiac vein': 'posterior-lv-vein', 'prostate': 'prostate', 'prostate gland': 'prostate',
    'left pulmonary arteries': 'pulmonary-arteries', 'left pulmonary artery': 'pulmonary-arteries',
    'right pulmonary arteries': 'pulmonary-arteries', 'right pulmonary artery': 'pulmonary-arteries',
    'pulmonary valve': 'pulmonary-valve', 'left pulmonary veins': 'pulmonary-veins',
    'right pulmonary veins': 'pulmonary-veins', 'radius': 'radius', 'rectum': 'rectum',
    'right coronary artery': 'right-coronary-artery', 'sacrum': 'sacrum', 'scapula': 'scapula', 'skin': 'skin',
    'spleen': 'spleen', 'stomach': 'stomach', 'superior vena cava': 'superior-vena-cava', 'tarsal': 'tarsals',
    'tarsals': 'tarsals', 'temporal bone': 'temporal-bone', 'testes': 'testes', 'testis': 'testes',
    'third ventricle': 'third-ventricle', 'thoracic vertebrae': 'thoracic-vertebrae',
    'thyroid cartilage': 'thyroid-cartilage', 'tibia': 'tibia', 'trachea': 'trachea',
    'tricuspid valve': 'tricuspid-valve', 'ulna': 'ulna', 'ureter': 'ureters', 'bladder': 'urinary-bladder',
    'urinary bladder': 'urinary-bladder'
  };
  function a3dId(name){ return A3D[String(name || '').replace(/<[^>]+>/g, '').trim().toLowerCase()] || ''; }
  function bodyName(name){
    var k = String(name || '').replace(/<[^>]+>/g, '').trim().toLowerCase();
    return BY[k] || ALIAS[k] || '';
  }

  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function topicInfo(id){ var ts = (window.AnpCurriculum || {}).topics || []; for(var i = 0; i < ts.length; i++) if(ts[i].id === id) return ts[i]; return null; }

  var glossary = null;
  function loadGlossary(){
    if(glossary) return glossary;
    glossary = (window.LevlGlossary && window.LevlGlossary.load ? window.LevlGlossary.load()
      : fetch(BASE + 'assets/glossary.json').then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
          .then(function(d){ d.byId = {}; (d.terms || []).forEach(function(t){ d.byId[t.id] = t; }); return d; }));
    return glossary;
  }
  function reEsc(s){ return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function mentions(text, t){
    return [t.term].concat(t.aka || []).some(function(k){
      return k && k.length > 2 && new RegExp('(^|[^a-z0-9])' + reEsc(k.toLowerCase()) + '(e?s)?($|[^a-z0-9])').test(text);
    });
  }
  function pickTerms(d, opts){
    var out = [], max = opts.max || 3;
    (opts.terms || []).forEach(function(id){ var t = d.byId[id]; if(t && out.indexOf(t) < 0 && out.length < max) out.push(t); });
    if(opts.topic && out.length < max){
      var text = String(opts.text || '').replace(/<[^>]+>/g, ' ').toLowerCase();
      (d.terms || []).forEach(function(t){
        if(out.length >= max || t.topic !== opts.topic || out.indexOf(t) > -1) return;
        if(text && mentions(text, t)) out.push(t);
      });
    }
    return out;
  }

  var uid = 0;
  function strip(host, opts){
    if(!host) return null;
    opts = opts || {};
    var t = opts.topic && topicInfo(opts.topic);
    var seen = {}, bodies = [];
    (opts.structures || []).forEach(function(n){ var b = bodyName(n); if(b && !seen[b]){ seen[b] = 1; bodies.push(b); } });
    var id = 'kg' + (++uid);
    var links = '';
    if(t && t.built){
      links += '<a class="kg-link" href="' + esc(BASE + 'lessons/' + t.id + '.html') + '"><span class="kg-k">Lesson</span> ' + esc(t.title) + '</a>' +
        '<a class="kg-link" href="' + esc(BASE + 'notes/' + t.id + '.html') + '"><span class="kg-k">Notes</span> ' + esc(t.title) + '</a>';
    }
    links += bodies.slice(0, 2).map(function(b){
      return '<a class="kg-link kg-3d" href="' + esc(BASE + '../nremt/body-map.html?focus=' + encodeURIComponent(b)) + '"><span class="kg-k">3D</span> See it on the 3D body: ' + esc(b) + '</a>';
    }).join('');
    var el = host.querySelector(':scope > .kg') || document.createElement('nav');
    el.className = 'kg';
    el.setAttribute('aria-labelledby', id + '-h');
    el.innerHTML = '<h3 class="kg-h" id="' + id + '-h">Keep going</h3><div class="kg-row">' + links +
      '<span class="kg-terms" hidden></span></div>';
    if(!el.parentNode) host.appendChild(el);
    if(!links && !(opts.terms || []).length && !opts.topic){ el.hidden = true; return el; }
    var slot = el.querySelector('.kg-terms');
    loadGlossary().then(function(d){
      var ts = pickTerms(d, opts);
      if(!ts.length){ if(!links) el.hidden = true; return; }
      slot.innerHTML = '<span class="kg-k kg-gk">Glossary</span>' + ts.map(function(x){
        return '<a class="kg-term gl" data-c="' + esc(x.id) + '" href="' + esc(BASE + 'glossary.html#t-' + x.id) + '">' + esc(x.term) + '</a>';
      }).join('');
      slot.hidden = false;
    }).catch(function(){ if(!links) el.hidden = true; });
    return el;
  }

  /* ------------------------------------------------------------ picker */
  var pid = 0;
  /* The standard frame (docs/tools-frame-2026-11.md, F2): with the studio on, the chooser is ONE grouped dropdown at
     the stage's top left (s.picker; "3 of 12", a tick on the done ones, the full list as the last choice). It is
     made once and refilled by each render; the disclosure below is still built (and found by the tool) but stays
     out of sight. A render that has no chooser hides it (s.reset). */
  function stdPicker(opts){
    if(!S || !S.picker || !S.root.classList.contains('ls-std')) return false;
    var flat = [], gs = opts.groups.filter(function(g){ return g.items.length; }).map(function(g){
      return { label: g.title || opts.label, items: g.items.map(function(it){ flat.push(it); return { value: it.id, label: (it.done ? '\u2713 ' : '') + it.title }; }) };
    });
    var n = flat.length;
    var more = n > 12 ? [{ value: '__search', label: 'Search all ' + n + ' ' + opts.noun, sub: 'Search' }] : [];
    if(opts.allHref || opts.onAll) more.push({ value: '__all', label: opts.allLabel || 'Browse the full list', sub: n + ' ' + opts.noun });
    if(more.length) gs.push({ label: 'More', items: more });
    var cur = flat.filter(function(it){ return it.id === opts.current; })[0];
    // no "116 of 208" (read as progress; new user audit 2026-12)
    gs.forEach(function(g){ g.items.forEach(function(it){ if(String(it.value).indexOf('__') !== 0) it.sub = ''; }); });
    var o = { label: opts.label + ': choose one of ' + n + ' ' + opts.noun, groups: gs, value: cur ? cur.id : (flat[0] && flat[0].id), onChange: function(v){
      if(v === '__all'){ if(opts.onAll) opts.onAll(); else if(opts.allHref) location.href = opts.allHref; return; }
      if(v === '__search'){
        S._pick.value(cur ? cur.id : '');
        var k = S._kp; if(!k) return;
        k.hidden = false; k.classList.remove('kp-ls'); k.open = true;
        var qi = k.querySelector('input'); if(qi) setTimeout(function(){ qi.focus(); }, 30);
        return;
      }
      var it = flat.filter(function(f){ return f.id === v; })[0];
      if(it && it.href) location.href = it.href; else if(opts.onPick) opts.onPick(v);
    } };
    if(!S._pick) S._pick = S.picker(o, S.kit2 ? 'quiz' : undefined); else S._pick.set(o);
    // on a kit2 tool the dropdown is Test yourself's only: it stays hidden while Explore shows
    S._pick.el.classList.toggle('ls-off', !!(S.kit2 && S.kit2.mode() !== 'quiz'));
    return true;
  }
  function picker(host, opts){
    if(!host) return null;
    var std = stdPicker(opts);
    var n = 0, cur = null;
    opts.groups.forEach(function(g){ g.items.forEach(function(it){ n++; if(it.id === opts.current) cur = it; }); });
    var p = 'kp' + (++pid);
    var el = document.createElement('details');
    el.className = 'kp';
    el.innerHTML = '<summary class="kp-sum"><span class="kp-label">' + esc(opts.label) + '</span>' +
      (cur ? '<span class="kp-cur">' + esc(cur.title) + '</span>' : '') + '<span class="kp-n">' + n + ' ' + esc(opts.noun) + '</span></summary>' +
      '<div class="kp-body">' +
        '<label class="kp-search" for="' + p + '-q"><span class="sr-only">Search ' + esc(opts.noun) + '</span>' +
        '<input id="' + p + '-q" type="search" autocomplete="off" placeholder="Search ' + n + ' ' + esc(opts.noun) + '"></label>' +
        '<p class="sr-only" id="' + p + '-s" role="status"></p>' +
        '<div class="kp-list">' + opts.groups.map(function(g){
          if(!g.items.length) return '';
          return '<div class="kp-group">' + (g.title ? '<h3 class="kp-gh">' + esc(g.title) + '</h3>' : '') + '<ul>' + g.items.map(function(it){
            var inner = '<span class="kp-t">' + esc(it.title) + '</span>' + (it.meta ? '<span class="kp-m">' + esc(it.meta) + '</span>' : '') +
              (it.done ? '<span class="kp-done" aria-hidden="true">✓</span><span class="sr-only">, done</span>' : '');
            var attrs = ' class="kp-item" data-id="' + esc(it.id) + '" data-hay="' + esc((it.title + ' ' + (it.meta || '') + ' ' + (g.title || '')).toLowerCase()) + '"' + (it.id === opts.current ? ' aria-current="true"' : '');
            return '<li>' + (it.href ? '<a' + attrs + ' href="' + esc(it.href) + '">' + inner + '</a>' : '<button type="button"' + attrs + '>' + inner + '</button>') + '</li>';
          }).join('') + '</ul></div>';
        }).join('') + '</div>' +
        '<p class="kp-none" hidden>Nothing matches. Try another word.</p>' +
        (opts.allHref || opts.onAll ? '<p class="kp-all"><a href="' + esc(opts.allHref || '#') + '" class="kp-alllink">' + esc(opts.allLabel || 'Browse the full list') + ' &rarr;</a></p>' : '') +
      '</div>';
    host.appendChild(el);
    if(std){
      el.hidden = true; el.classList.add('kp-ls'); S._kp = el;
      // "Search all n" (the dropdown's last choice) brings this searchable list back, open, until it closes.
      el.addEventListener('toggle', function(){ if(!el.open){ el.hidden = true; el.classList.add('kp-ls'); } });
    }
    var q = el.querySelector('input'), st = el.querySelector('[role="status"]'), none = el.querySelector('.kp-none'), timer = 0;
    function filter(){
      var words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean), shown = 0;
      el.querySelectorAll('.kp-group').forEach(function(g){
        var k = 0;
        g.querySelectorAll('.kp-item').forEach(function(b){
          var hay = b.getAttribute('data-hay'), on = words.every(function(w){ return hay.indexOf(w) > -1; });
          b.parentNode.hidden = !on; if(on) k++;
        });
        g.hidden = !k; shown += k;
      });
      none.hidden = shown > 0;
      clearTimeout(timer);
      timer = setTimeout(function(){ st.textContent = words.length ? shown + (shown === 1 ? ' match' : ' matches') : ''; }, 400);
    }
    q.addEventListener('input', filter);
    el.addEventListener('toggle', function(){
      if(!el.open) return;
      var c = el.querySelector('.kp-item[aria-current="true"]');
      if(c){ var list = el.querySelector('.kp-list'); list.scrollTop = Math.max(0, list.scrollTop + c.getBoundingClientRect().top - list.getBoundingClientRect().top - 48); }
    });
    el.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && el.open){ e.preventDefault(); el.open = false; el.querySelector('summary').focus(); }
    });
    el.querySelectorAll('button.kp-item').forEach(function(b){
      b.addEventListener('click', function(){ el.open = false; if(opts.onPick) opts.onPick(b.getAttribute('data-id')); });
    });
    el.querySelectorAll('a.kp-item').forEach(function(a){ a.addEventListener('click', function(){ el.open = false; }); });
    var all = el.querySelector('.kp-alllink');
    if(all && opts.onAll) all.addEventListener('click', function(e){ e.preventDefault(); el.open = false; opts.onAll(); });
    return el;
  }

  /* The learner's record for an item id: 'new', 'right' or 'missed'. */
  function status(id){
    try{ var r = window.AnpCore && window.AnpCore.load().q[id]; if(!r || !r.n) return 'new'; return r.right ? 'right' : 'missed'; }catch(e){ return 'new'; }
  }

  /* A "See it in 3D" button for a structure the A&P 3D anatomy tool has
     (A3D), opening it focused on that structure; '' when it has none. */
  function body3d(name, cls){
    var id = a3dId(name), b = String(name || '').replace(/<[^>]+>/g, '').trim();
    if(!id) return '';
    return '<a class="kg-3dbtn' + (cls ? ' ' + cls : '') + '" href="' + esc(BASE + 'tools/anatomy-3d.html?focus=' + encodeURIComponent(id)) + '" aria-label="See the ' + esc(b.toLowerCase()) + ' in 3D">' +
      '<span class="kg-3dico" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle class="f" cx="12" cy="5" r="2.4"/><path class="f" d="M9.4 8.4h5.2l1.4 6.2h-1.9l-.6 6.4h-3l-.6-6.4H8z"/><ellipse cx="12" cy="14.2" rx="10" ry="3.6"/><path class="f" d="M20.6 12.3l1.8 1.9-2.6.4z"/></svg></span>See it in 3D</a>';
  }

  /* ------------------------------------------------ simple first (simplify pass 2026-10)
     The landing pattern every A&P tool follows (same feel as the other
     courses): one plain "do this first" line beside the main visual, one
     segmented mode switch (class kt-seg), extra settings behind "More
     options", and explanations behind "Why?" after an action.
     first(html)          the first-step line (trusted html)
     why(html, opts)      a "Why?" disclosure; opts.open, opts.label
     more(html, opts)     a "More options" disclosure; opts.label, opts.cls
     about(html, label)   a quiet disclosure for an intro paragraph */
  function first(html){ return '<p class="kt-first">' + html + '</p>'; }
  function why(html, opts){
    opts = opts || {};
    if(!html) return '';
    return '<details class="kt-why"' + (opts.open ? ' open' : '') + '><summary>' + esc(opts.label || 'Explanation') + '</summary><div class="kt-why-b">' + html + '</div></details>';
  }
  function more(html, opts){
    opts = opts || {};
    return '<details class="kt-more' + (opts.cls ? ' ' + opts.cls : '') + '"' + (opts.open ? ' open' : '') + '><summary>' + esc(opts.label || 'More options') + '</summary><div class="kt-more-b">' + html + '</div></details>';
  }
  function about(html, label){ return html ? '<details class="kt-about"><summary>' + esc(label || 'About this') + '</summary><div class="kt-about-b">' + html + '</div></details>' : ''; }

  /* ------------------------------------------------ Tool Studio (docs/tools-calm.md, P1 A&P)
     studio(o) mounts the calm frame once on a tool page built with
     "studio": true in data/pages.json (#app[data-studio]), else returns null
     and the tool keeps its old layout. #app stays the tool's render target
     but is hidden (.kt-staging): after each render the tool moves its parts
     into the studio with s.put(region, els, opts) and, before the next
     render, s.reset() takes the previous render's parts away, so lookups
     through the document never find two copies. Elements are moved, never
     copied, so the tool's references and listeners keep working.
       o.title   studio title (default: the page's h1)
       o.about   extra html for About (the page lede is always there)
       o.menu    extra menu items [{ label, onClick | href, icon }]
     s.put(region, els, { mode, first })  'stage' | 'dock' | 'why' | 'details'
     s.reset()                            remove every part put so far
     s.mirror(el, mode, fallback)         the caption follows el's content
     s.modeBar(on)                        show or hide the mode switch */
  var S = null;
  // One line on what each tool is for (the bar under the name).
  var LEDE = {
    'feedback-loops': 'See how feedback loops pull a variable back to its set point, or push it further.',
    calculators: 'Change the numbers and watch the body respond.',
    graphs: 'Read the curves of physiology, one point at a time.',
    pathways: 'Follow a pathway step by step, in order.',
    'lab-practical': 'Name the structures on real figures, like a lab practical.',
    predict: 'Predict what changes, then watch the chain play out.',
    'word-roots': 'Take medical words apart and build your own.',
    'anatomy-3d': 'Turn a 3D body and find each structure.'
  };
  function studio(o){
    if(S) return S;
    var app = document.getElementById('app');
    if(!app || !app.hasAttribute('data-studio') || !window.LevlStudio) return null;
    o = o || {};
    var slug = app.getAttribute('data-slug'), h1 = document.querySelector('.anp-hero h1'), lede = document.querySelector('.anp-hero .lede');
    var ab = document.createElement('div');
    ab.className = 'ls-sec';
    ab.innerHTML = (lede ? '<p>' + esc(lede.textContent) + '</p>' : '') + (o.about || '');
    var s = window.LevlStudio.mount({
      // The standard frame (docs/tools-frame-2026-11.md, F2): name and one line in the bar, the modes there too,
      // Share and "?" (the second tab: topic, settings, reference).
      std: true, lede: o.lede || LEDE[slug] || (lede ? lede.textContent.replace(/\s+/g, ' ').trim() : ''),
      title: o.title || (h1 ? h1.textContent : document.title), course: 'Anatomy & Physiology',
      back: BASE + 'tools.html', home: BASE, slug: 'anp-' + slug, host: app,
      // the shell's quiz modes plus the pathway drills (Order, Missing step, Spot the error)
      quiz: ['quiz', 'practice', 'test', 'drill', 'drills', 'predict', 'puzzle', 'chal', 'questions', 'practical', 'order', 'missing', 'error'],
      // the second tab and its dock button, named for what is in it
      detailsTitle: o.detailsTitle || ({ calculators: 'Formula & every step', graphs: 'Topic & options', 'word-roots': 'Options', 'feedback-loops': 'Topic & all loops',
        pathways: 'Topic & next pathway', 'lab-practical': 'Topic', predict: 'Level & scenarios' })[slug] || 'Topic',
      menu: {
        copyLink: true,
        report: { course: 'anp', id: 'tool:' + slug },
        note: app.getAttribute('data-premium') ? { label: 'Premium tool.', html: 'Part of Anatomy &amp; Physiology Premium.' } : null,
        items: o.menu || []
      },
      about: ab
    });
    if(app.parentNode) app.parentNode.classList.add('ls-host');
    if(ab.parentNode && ab.parentNode.firstChild !== ab) ab.parentNode.insertBefore(ab, ab.parentNode.firstChild);
    app.classList.add('kt-staging');
    var owned = [];
    function arr(x){ return !x ? [] : x.nodeType ? [x] : [].slice.call(x).filter(Boolean); }
    s.put = function(region, els, opt){
      var l = arr(els);
      l.forEach(function(el){ owned.push(el); });
      s.add(region, l, opt);
      if(opt && opt.first){
        var box = s[region];
        for(var i = l.length - 1; i >= 0; i--) box.insertBefore(l[i], box.firstChild);
      }
      return s;
    };
    s.reset = function(){
      owned.forEach(function(el){ if(el.parentNode) el.parentNode.removeChild(el); });
      owned = [];
      // A new render is not the finished screen any more (a finished card is set again by the render that needs it).
      if(s.done) s.done(false);
      // The dropdown shows while its chooser is part of what is on screen (a list or setup view has none).
      if(s._pick) setTimeout(function(){ var k = s._kp; s._pick.el.classList.toggle('ls-off', !(k && k.isConnected && s.root.contains(k)) || !!(s.kit2 && s.kit2.mode() !== 'quiz')); }, 0);
      return s;
    };
    s.mirror = function(el, mode, fallback){
      if(!el) return s;
      function up(){ var h = el.innerHTML.trim(); s.caption(h || fallback || '', mode); }
      if(window.MutationObserver) new MutationObserver(up).observe(el, { childList: true, characterData: true, subtree: true });
      up();
      return s;
    };
    s.modeBar = function(on){ var m = s.root.querySelector('.ls-modes'); if(m) m.hidden = !on; return s; };
    S = s;
    return s;
  }

  /* kit2(s, o): the tools v2 arrangement (docs/tools-v2-standard.md), this course's adapter for the shared kit
     (assets/course/tool-kit2.js; a tool with "kit2": true in data/pages.json loads it). Same pattern as AP Biology's
     ApBioTools.studioKit2 and Organic Chemistry's OchemStudioKit.kit2. s is the studio from studio() above; the tool
     builds its own Explore stage with the kit and hands it over:
       o.stage   element   the picture with its controls on it and the lines around it. EXPLORE shows it alone, full
                           width (no side panel, nothing graded).
       o.ref     element   the reference behind "?" while Explore shows (Test yourself keeps the tool's own Details).
       o.onShow(mode)      after every switch: 'explore' | 'quiz'.
     Test yourself ('quiz') is whatever the tool puts in the studio with { mode: 'quiz' }: one question at a time in the
     side panel beside its own stage (class tk2-qs). Two modes only. Returns { mode(), go(mode) }; also at s.kit2. */
  function kit2(s, o){
    var K = window.LevlKit2;
    if(!s || !K) return null;
    K.on(s);
    var cur = 'explore';
    s.add('stage', o.stage, { mode: 'explore' });
    if(o.ref) s.add('details', o.ref, { mode: 'explore' });
    function show(m, user){
      cur = m === 'quiz' ? 'quiz' : 'explore';
      if(s.mode() !== cur) s.mode(cur);
      s.root.classList.toggle('tk2-qs', cur === 'quiz');
      if(o.onShow) o.onShow(cur, !!user);
    }
    s.modes({ items: [{ value: 'explore', label: 'Explore' }, { value: 'quiz', label: 'Test yourself' }], value: 'explore',
      onChange: function(v){ show(v, true); } });
    s.kit2 = { mode: function(){ return cur; }, go: function(m){ show(m, false); } };
    return s.kit2;
  }


  /* ------------------------------------------------------------ sure taps (the loupe, tools/loupe.js on first use) */
  var lwait = null;
  function loupe(cb){
    if(window.AnpLoupe) return cb(window.AnpLoupe);
    if(lwait){ lwait.push(cb); return; }
    lwait = [cb];
    var sc = document.createElement('script');
    sc.src = BASE + 'assets/tools/loupe.js';
    sc.onload = sc.onerror = function(){ var w = lwait; lwait = null; if(window.AnpLoupe) w.forEach(function(f){ f(window.AnpLoupe); }); };
    document.head.appendChild(sc);
  }
  function closeLoupe(){ if(window.AnpLoupe) window.AnpLoupe.close(); }
  function tapPick(fig, opts){
    if(!fig || fig._tapPick) return;
    fig._tapPick = true;
    var coarse = false;
    fig.addEventListener('pointerdown', function(e){ coarse = e.pointerType === 'touch' || e.pointerType === 'pen'; }, true);
    function rank(ts, x, y, tol){
      return ts.map(function(t){
        var r = t.rect, c = r ? [(r.left + r.right) / 2, (r.top + r.bottom) / 2] : [t.cx, t.cy];
        var d = r ? Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) : Math.max(0, Math.hypot(t.cx - x, t.cy - y) - t.r);
        return { t: t, d: d, c: Math.hypot(c[0] - x, c[1] - y), s: r ? Math.min(r.width, r.height) : 2 * t.r };
      }).filter(function(o){ return o.d <= tol; }).sort(function(a, b){ return a.d - b.d || a.c - b.c; });
    }
    fig.addEventListener('click', function(e){
      if(e.detail === 0) return;      // a key press: every target is its own button
      var ts = opts.targets() || [];
      if(!ts.length) return;
      e.preventDefault(); e.stopPropagation();
      var x = e.clientX, y = e.clientY, c = rank(ts, x, y, coarse ? 14 : 3);
      if(!c.length){ if(opts.miss) opts.miss(); return; }
      // a mouse, one target in reach, or a tap inside one big enough to be sure of with the next one well away
      if(!coarse || c.length === 1 || (c[0].d === 0 && c[0].s >= 24 && c[1].d >= 8)){ opts.pick(c[0].t); return; }
      loupe(function(L){ L.open(fig, x, y, c, opts, rank); });
    }, true);
  }

  // Locked Premium tools are mounted by tool-studio.js itself (adopt): tell it this course is on the standard frame.
  function stdKit(){ if(window.LevlStudio && window.LevlStudio.stdKit) window.LevlStudio.stdKit({ lede: LEDE }); }
  stdKit();
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', stdKit);
  window.AnpToolKit = { strip: strip, picker: picker, bodyName: bodyName, a3dId: a3dId, A3D: A3D, body3d: body3d, status: status, first: first, why: why, more: more, about: about, studio: studio, kit2: kit2, tapPick: tapPick, closeLoupe: closeLoupe, BODY: BODY, ALIAS: ALIAS };
})();
