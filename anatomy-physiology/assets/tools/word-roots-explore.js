/* A&P Word roots, tools v2 (docs/tools-v2-anp-word-roots-brief.md; standard docs/tools-v2-standard.md).

   The one idea: a medical word is built from parts (prefix, root, suffix), and its meaning is built from theirs.
   Two screens:
     On the body   the organ and region roots drawn where they are (data/tools/word-roots.json "body": 27 places, each
                   with its roots and the real terms about it). Tap a place: its root snaps onto the word strip; the
                   tray offers only the parts that make a real term with it; tap one and it snaps on, the meaning
                   assembles part by part, and the organ shows the ending (inflamed, enlarged, removed, cut into...).
     Any word      the same strip and tray for any family of real terms (a prefix, a root or an ending and the terms
                   built with it), dealt from the course's 957 terms; "Deal new parts" brings another family.
   Only real terms: a tile can be placed only if some term in the bank is built from the placed parts plus it, so every
   finished word is a real course term with its real meaning (never an invented word).

   Test yourself: generated questions from the bank (a prefix's, a root's or an ending's meaning inside a real term;
   a term's meaning; where on the body its root points), plus the old tool unchanged (Decode, Build and the Part bank;
   item ids word-roots:<term>:decode and :build). New items: word-roots:<term>:part | :meaning | :body.

   window.AnpWordExplore.start(studio) -> { sub, ready(DATA) }; pure parts for tests: .make(DATA) -> { KINDS, gen(kind, seed) }. */
(function(){
  'use strict';
  if(window.AnpWordExplore) return;

  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function rng(seed){ var a = seed >>> 0 || 1; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, r){ a = a.slice(); r = r || Math.random; for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var TYPE_ORDER = { prefix: 0, root: 1, suffix: 2 };
  var STOP = { of: 1, the: 1, a: 1, an: 1, and: 1, or: 1, to: 1, in: 1, on: 1, with: 1, for: 1, from: 1, its: 1, one: 1, that: 1, is: 1, by: 1, as: 1, at: 1, into: 1, also: 1, literally: 1 };
  function words(s){ return String(s).toLowerCase().replace(/\([^)]*\)/g, ' ').match(/[a-z]+/g) || []; }
  /* Synonym groups (review fix M5, 2026-12-23): words that mean the same thing for a part's meaning count as one
     content word, so "upon, over" and "above" (epi-, supra-), "small" and "little" (-ole, -ellum), "a condition" and
     "a state or quality" (-ia, -ity) or "stomach" and "belly" never sit together as key and distractor. A word in a
     group is read as the group's name; in/into and one (stop words elsewhere) count here. */
  var SYN = {};
  [['ABOVE', 'above over upon top up upward super'], ['BELOW', 'below under beneath down downward lower'], ['SMALL', 'small little tiny diminutive smaller smallest minute'],
   ['LARGE', 'large big great huge immense enlargement enlarged larger largest'], ['STATE', 'condition state quality process act action result means disease disorder'],
   ['MAKE', 'making make made produce producing producer produced production former formation formed build builds building builder'],
   ['ORIGIN', 'origin originating beginning birth childbirth bearing'], ['BELLY', 'stomach belly abdomen'], ['IN', 'in into within inside internal inner'],
   ['OUT', 'out outside outward external exterior outer'], ['ONE', 'one single'], ['FRONT', 'before front forward anterior ahead'], ['BEHIND', 'after behind back backward posterior'],
   ['AROUND', 'around about surrounding'], ['AGAINST', 'against opposite reverse reversing reversed'], ['ACROSS', 'across through'], ['SAME', 'same equal similar like alike resembling shape shaped form'],
   ['MANY', 'many much several multiple'], ['FAST', 'fast quick rapid'], ['PAIN', 'pain painful ache'], ['SWELL', 'swelling swollen swell mass lump bulk'],
   ['LOOSE', 'loosening loosen loosened dissolved dissolving undoing'], ['BREAK', 'break breaking breaks broken fracture'], ['RECORD', 'record recording recorded trace image'],
   ['MEASURE', 'measure measuring'], ['LOVE', 'loving love loves attracted attraction tendency'], ['DOER', 'does doing doer agent'], ['PERT', 'pertaining relating related belonging'],
   ['CHEM', 'chemical substance compound protein enzyme molecule'], ['FLOW', 'flow discharge'], ['STAND', 'standing stand staying still rest'], ['MOVE', 'movement moving motion move'],
   ['SQUEEZE', 'squeezing constriction'], ['FEEL', 'feel feeling sensation perceive'], ['BREATH', 'breath breathe breathing'], ['TURN', 'turn turning'],
   ['NOURISH', 'nourish nourishment food feed'], ['PROTECT', 'protected protection guarding'], ['BIND', 'bind bond tie'], ['FLESH', 'flesh muscle'], ['FIRE', 'fire flame'],
   ['CENTER', 'center middle'],
   // recheck (2026-12-23): more root and suffix synonyms found in the full distractor pools
   ['BILE', 'bile gall'], ['NERVE', 'nerve nervous'], ['SUGAR', 'sugar sweet glucose'], ['HALL', 'atrium entrance hall'], ['JOIN', 'join joined joining yoke'],
   ['MILL', 'mill millstone grinding molar'], ['THREAD', 'thread fiber'], ['APPEAR', 'appear appearance show'], ['URINE', 'urine urinate'], ['TWIN', 'twin double'],
   ['TESTIS', 'testis testes'], ['RECEIVE', 'receive take'], ['RULE', 'rule control regulate adjust law'], ['FAT', 'fat grease tallow'], ['WIDE', 'wide widen broad'],
   ['SHIN', 'shin shinbone']].forEach(function(g){ g[1].split(' ').forEach(function(w){ SYN[w] = g[0]; }); });
  function content(s){ var o = {}; words(s).forEach(function(w){ if(SYN[w]){ o[SYN[w]] = 1; return; } if(!STOP[w] && w.length > 2) o[w.replace(/(ies|es|s)$/, '')] = 1; }); return o; }
  function shares(a, b){ var A = content(a), B = content(b); for(var k in A) if(B[k]) return true; return false; }

  /* ================================================================== the bank */
  function Bank(DATA){
    var B = { parts: {}, terms: DATA.terms, byPart: {}, body: DATA.body || [], placeOfTerm: {} };
    DATA.parts.forEach(function(p){ B.parts[p.id] = p; });
    DATA.terms.forEach(function(t){
      t._parts = t.segs.filter(function(s){ return s[1] && B.parts[s[1]]; }).map(function(s){ return s[1]; });
      t._parts.forEach(function(id){ (B.byPart[id] = B.byPart[id] || []).push(t); });
    });
    B.term = {}; DATA.terms.forEach(function(t){ B.term[t.id] = t; });
    B.body.forEach(function(pl){ pl.terms.forEach(function(id){ if(!B.placeOfTerm[id]) B.placeOfTerm[id] = pl; }); });
    B.type = function(id){ return B.parts[id] ? B.parts[id].type : 'root'; };
    // the part as it is written (the first of its forms: de- for "de-down-", a- for "a-, an-")
    B.form = function(id){ var p = B.parts[id]; return p ? String(p.form || p.id).split(',')[0].trim() : id; };
    return B;
  }
  // the multiset of a term's parts as a sorted key
  function keyOf(ids){ return ids.slice().sort().join('+'); }
  function contains(big, small){ var b = big.slice(); for(var i = 0; i < small.length; i++){ var k = b.indexOf(small[i]); if(k < 0) return false; b.splice(k, 1); } return true; }

  /* ================================================================== the body (380 x 640) */
  /* A person in anatomical position (palms forward), drawn with the torso opened to show the organs. Every organ that a
     place names is its own shape (data-org) so the built word can act on it. */
  /* The body's two gradients live once in a hidden shared SVG, so drawing the body in more than one place never
     repeats an id. */
  function wrDefs(){
    if(typeof document === 'undefined' || document.getElementById('wr2-skin')) return;
    var d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = '<svg width="0" height="0" focusable="false" xmlns="http://www.w3.org/2000/svg">' + '<defs><radialGradient id="wr2-skin" cx="0.45" cy="0.3" r="0.8"><stop offset="0" stop-color="#F2CDB0"/><stop offset="1" stop-color="#D9A27F"/></radialGradient><linearGradient id="wr2-cav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A3B34"/><stop offset="1" stop-color="#5E2A25"/></linearGradient></defs>' + '</svg>';
    document.body.appendChild(d);
  }
  function bodyArt(){
    var skin = 'M190,10 C222,10 238,34 238,62 C238,92 224,112 208,118 L208,138 C232,142 262,146 276,156 C290,166 294,190 298,228 L306,330 L318,410 C322,430 320,446 314,452 C306,456 300,444 300,430 L286,334 L276,250 L268,300 C266,340 268,370 262,404 L246,620 C246,630 238,636 226,636 L212,636 C204,636 202,628 204,620 L198,440 L182,440 L176,620 C178,628 176,636 168,636 L154,636 C142,636 134,630 134,620 L118,404 C112,370 114,340 112,300 L104,250 L94,334 L80,430 C80,444 74,456 66,452 C60,446 58,430 62,410 L74,330 L82,228 C86,190 90,166 104,156 C118,146 148,142 172,138 L172,118 C156,112 142,92 142,62 C142,34 158,10 190,10 Z';
    var h = '';
    wrDefs();
    h += '<path class="wr2-skin" d="' + skin + '"/>';
    // ears and the face
    h += '<path class="wr2-skin2" data-org="ear" d="M142,60 C132,58 130,82 142,86 Z M238,60 C248,58 250,82 238,86 Z"/>';
    // the opened trunk: a dark cavity behind the organs
    h += '<path class="wr2-cavity" d="M120,170 C150,158 230,158 260,170 C270,230 268,320 258,420 C230,442 150,442 122,420 C112,320 110,230 120,170 Z"/>';
    // ribs (faint), the sternum
    var ribs = '';
    for(var i = 0; i < 7; i++){ var y = 178 + i * 15; ribs += 'M188,' + y + ' C160,' + (y - 2) + ' 132,' + (y + 4) + ' 124,' + (y + 16) + 'M192,' + y + ' C220,' + (y - 2) + ' 248,' + (y + 4) + ' 256,' + (y + 16); }
    h += '<path class="wr2-ribs" d="' + ribs + '"/><path class="wr2-sternum" data-org="chest" d="M184,168 h12 v78 h-12 Z"/>';
    // brain in the head, skull rim
    h += '<path class="wr2-skull" data-org="skull" d="M146,58 C146,26 166,12 190,12 C214,12 234,26 234,58 C228,40 212,30 190,30 C168,30 152,40 146,58 Z"/>';
    h += '<path class="wr2-brain" data-org="brain" d="M152,58 C150,38 168,30 190,30 C212,30 230,38 228,58 C220,64 200,66 190,64 C178,66 160,64 152,58 Z"/><path class="wr2-gyri" d="M162,46 c6,-6 12,2 18,-4 c6,-6 14,4 20,-2 c6,-6 12,2 18,-2 M160,56 c8,-4 14,2 22,-2 c8,-4 16,4 24,0"/>';
    h += '<path class="wr2-eye" data-org="eye" d="M163,74 a8,5 0 1,0 16,0 a8,5 0 1,0 -16,0 Z M201,74 a8,5 0 1,0 16,0 a8,5 0 1,0 -16,0 Z"/><circle class="wr2-iris" cx="171" cy="74" r="3"/><circle class="wr2-iris" cx="209" cy="74" r="3"/>';
    h += '<path class="wr2-nose" data-org="nose" d="M190,78 C186,88 182,94 186,98 C188,100 192,100 194,98 C198,94 194,88 190,78 Z"/><path class="wr2-mouth" d="M180,106 Q190,112 200,106"/>';
    // the neck: throat, windpipe
    h += '<path class="wr2-throat" data-org="throat" d="M182,116 h16 v20 h-16 Z"/>';
    h += '<path class="wr2-trachea" data-org="windpipe" d="M184,138 h12 v52 l18,22 l-6,5 l-18,-20 l-18,20 l-6,-5 l18,-22 Z"/>';
    // lungs, heart
    h += '<path class="wr2-lung" data-org="lungs" d="M178,186 C160,178 136,190 128,218 C122,246 126,272 136,284 C150,290 168,286 178,278 Z M202,186 C220,178 244,190 252,218 C258,246 254,272 244,284 C230,290 212,286 202,278 Z"/>';
    h += '<path class="wr2-heart" data-org="heart" d="M186,226 C186,214 204,210 212,220 C222,210 240,218 236,234 C232,252 214,264 200,276 C192,262 186,248 186,226 Z"/>';
    h += '<path class="wr2-diaph" d="M126,288 C150,278 176,284 190,290 C204,284 230,278 254,288"/>';
    // abdomen: liver, stomach, spleen, pancreas, kidneys (behind), intestines, bladder
    h += '<path class="wr2-kidney" data-org="kidneys" d="M132,336 c-6,-14 6,-26 16,-20 c8,6 6,14 4,22 c-2,10 2,18 -6,22 c-10,4 -14,-10 -14,-24 Z M248,336 c6,-14 -6,-26 -16,-20 c-8,6 -6,14 -4,22 c2,10 -2,18 6,22 c10,4 14,-10 14,-24 Z"/>';
    h += '<path class="wr2-liver" data-org="liver" d="M124,294 C150,286 190,288 206,296 C204,312 188,320 168,324 C150,328 132,324 124,316 Z"/>';
    h += '<path class="wr2-stomach" data-org="stomach" d="M212,288 C226,280 246,286 248,302 C250,318 236,330 218,328 C206,326 200,316 206,308 C210,302 210,296 212,288 Z"/>';
    h += '<path class="wr2-spleen" data-org="spleen" d="M252,268 c8,-2 14,8 10,18 c-3,8 -10,8 -12,2 c-2,-6 -2,-16 2,-20 Z"/>';
    h += '<path class="wr2-pancreas" data-org="pancreas" d="M170,330 C186,324 214,326 232,330 C236,334 230,338 222,338 C204,338 186,338 172,338 C166,338 164,332 170,330 Z"/>';
    var gut = 'M150,348 C150,342 230,342 230,348 V408 C230,414 150,414 150,408 Z';
    h += '<path class="wr2-gut" data-org="intestines" d="' + gut + '"/><path class="wr2-coils" d="M158,356 c10,-6 18,6 28,0 c10,-6 18,6 28,0 M158,368 c10,-6 18,6 28,0 c10,-6 18,6 28,0 M158,380 c10,-6 18,6 28,0 c10,-6 18,6 28,0 M158,392 c10,-6 18,6 28,0 c10,-6 18,6 28,0 M158,404 c10,-4 18,4 28,0 c10,-4 18,4 28,0"/>';
    h += '<path class="wr2-hipbone" data-org="hip" d="M124,392 C130,378 146,374 152,384 C150,398 142,410 128,412 Z M256,392 C250,378 234,374 228,384 C230,398 238,410 252,412 Z"/>';
    h += '<path class="wr2-bladder" data-org="bladder" d="M176,420 C176,410 204,410 204,420 C204,432 196,436 190,436 C184,436 176,432 176,420 Z"/>';
    h += '<path class="wr2-abd" data-org="abdomen" d="M222,388 h0"/>';
    // limbs: the arm's skin, a forearm vein, the hand; the thigh's muscle and bone, the knee joint, the shin bone
    h += '<path class="wr2-vein" data-org="vessels" d="M300,270 C302,300 304,330 308,360 M300,318 c6,4 8,2 12,-2"/>';
    h += '<path class="wr2-armhi" data-org="arm" d="M92,180 C86,200 84,226 82,250 M288,180 C294,200 296,226 298,250"/>';
    h += '<path class="wr2-hand" data-org="hand" d="M66,414 C58,420 58,440 66,450 M314,414 C322,420 322,440 314,450"/>';
    h += '<path class="wr2-skinp" data-org="skin" d="M78,300 c4,10 4,24 0,34"/>';
    h += '<path class="wr2-femur" data-org="thigh" d="M152,448 C156,480 158,512 160,540"/>';
    h += '<path class="wr2-quad" data-org="muscle" d="M206,450 C230,452 236,486 232,520 C228,536 218,540 212,534 C206,510 204,480 206,450 Z"/>';
    h += '<path class="wr2-knee" data-org="joint" d="M212,548 a10,9 0 1,0 20,0 a10,9 0 1,0 -20,0 Z"/>';
    h += '<path class="wr2-tibia" data-org="bone" d="M162,556 C164,580 164,604 164,616 M154,556 h16"/>';
    return h;
  }

  /* a place's pin, with its card on the side of the body it is on (review fix, 2026-12-23: at 390 the card sat far
     from its pin, "Liver" beside the neck) */
  function spotItem(pl){ var x = pl.at[0][0]; return { id: pl.id, name: pl.name, at: pl.at, side: x < 186 ? 'left' : 'right' }; }

  /* the effects of an ending on the organ it names (others: the place simply lights) */
  var FX = { '-itis': 'is-inflamed', '-megaly': 'is-big', '-ectomy': 'is-out', '-tomy': 'is-cut', '-ostomy': 'is-stoma', '-scopy': 'is-scope', '-algia': 'is-pain', '-oma': 'is-lump', '-gram': 'is-trace', '-logy': 'is-study' };
  var FXWORD = { 'is-inflamed': 'inflamed', 'is-big': 'enlarged', 'is-out': 'removed', 'is-cut': 'cut into', 'is-stoma': 'an opening made', 'is-scope': 'looked into', 'is-pain': 'painful', 'is-lump': 'a lump', 'is-trace': 'recorded', 'is-study': 'studied' };

  /* ================================================================== the word builder (strip and tray) */
  /* family: the terms that can be built here. Placing is free while some term in the family is built from the placed
     parts plus the new one; a finished word is exactly a term's parts. */
  function Builder(B, host, o){
    var fam = [], placed = [], el = document.createElement('div'), lastDone = null;
    el.className = 'wr2-rack';
    el.innerHTML = '<div class="wr2-word" aria-live="polite"><div class="wr2-strip" role="group" aria-label="The word you are building" data-ls-allchips></div><p class="wr2-spell"></p><p class="wr2-mean"></p></div>' +
      '<div class="wr2-tray" role="group" aria-label="Word parts to add" data-ls-allchips></div>';
    host.appendChild(el);
    var strip = el.querySelector('.wr2-strip'), spell = el.querySelector('.wr2-spell'), mean = el.querySelector('.wr2-mean'), tray = el.querySelector('.wr2-tray');
    function partsOfFamily(){
      var seen = {}, out = [];
      fam.forEach(function(t){ t._parts.forEach(function(id){ if(!seen[id]){ seen[id] = 1; out.push(id); } }); });
      return out.sort(function(a, b){ return TYPE_ORDER[B.type(a)] - TYPE_ORDER[B.type(b)] || a.localeCompare(b); });
    }
    function canAdd(id){ var want = placed.concat([id]); return fam.some(function(t){ return contains(t._parts, want); }); }
    function done(){ var k = keyOf(placed); return placed.length ? fam.filter(function(t){ return keyOf(t._parts) === k; })[0] || null : null; }
    function ordered(){
      var t = done();
      if(t) return t._parts.slice();
      var p = placed.slice();
      return p.sort(function(a, b){ return TYPE_ORDER[B.type(a)] - TYPE_ORDER[B.type(b)]; });
    }
    // a part's label; two parts written alike in one family get a word of meaning to tell them apart
    function label(id){ var f = B.form(id), twin = partsOfFamily().some(function(x){ return x !== id && B.form(x) === f; }); return twin ? f + ' (' + words(B.parts[id].meaning)[0] + ')' : f; }
    function paint(fly){
      var t = done(), ord = ordered();
      strip.innerHTML = (ord.length ? ord.map(function(id, i){
        var p = B.parts[id];
        return (i ? '<span class="wr2-join" aria-hidden="true">+</span>' : '') + '<button type="button" class="wr2-placed is-' + p.type + '" data-id="' + esc(id) + '" aria-label="' + esc(label(id) + ', ' + p.meaning + '. Tap to take it off.') + '">' +
          '<span class="wr2-tile is-' + p.type + '">' + esc(label(id)) + '</span><span class="wr2-pm">' + esc(p.meaning) + '</span></button>';
      }).join('') : '<span class="wr2-empty">' + esc(typeof o.emptyText === 'function' ? o.emptyText() : (o.emptyText || 'Tap a part to start a word')) + '</span>');
      if(t){
        // the word as the bank spells it, each part in its color, linking vowels plain
        spell.innerHTML = '<b class="wr2-term">' + t.segs.map(function(s){ var ty = s[1] ? B.type(s[1]) : ''; return ty ? '<span class="is-' + ty + '">' + esc(s[0]) + '</span>' : '<span class="wr2-link">' + esc(s[0]) + '</span>'; }).join('') + '</b>';
        mean.innerHTML = '<span class="wr2-lit">Literally: ' + esc(t.literal) + '.</span> <span class="wr2-real">Means: ' + esc(t.meaning) + '.</span>';
      } else {
        spell.innerHTML = placed.length ? '<span class="wr2-wait">Not a word yet: add a part that lights up.</span>' : '';
        mean.textContent = '';
      }
      var ids = partsOfFamily(), rows = { prefix: [], root: [], suffix: [] };
      ids.forEach(function(id){ rows[B.type(id)].push(id); });
      var LBL = { prefix: 'Prefixes', root: 'Roots', suffix: 'Endings' };
      tray.innerHTML = ['prefix', 'root', 'suffix'].filter(function(k){ return rows[k].length; }).map(function(k){
        return '<div class="wr2-row"><span class="wr2-rowh">' + LBL[k] + '</span><div class="wr2-tiles">' + rows[k].map(function(id){
          var on = placed.indexOf(id) > -1, ok = !on && canAdd(id), p = B.parts[id];
          return '<button type="button" class="wr2-tb is-' + p.type + (on ? ' is-used' : '') + '" data-id="' + esc(id) + '"' + (ok ? '' : ' aria-disabled="true"') +
            ' aria-label="' + esc(label(id) + ', ' + p.meaning + (on ? ', on the word' : ok ? '' : ', makes no real word here')) + '">' + esc(label(id)) + '</button>';
        }).join('') + '</div></div>';
      }).join('');
      if(fly) flyIn(fly);
      if(o.onChange) o.onChange(t, placed.slice(), ord);
      if(t && t !== lastDone && o.onDone) o.onDone(t);
      lastDone = t;
    }
    // the tile flies from the tray to its place on the strip (a short fade with reduced motion)
    function flyIn(f){
      var to = strip.querySelector('.wr2-placed[data-id="' + f.id + '"]');
      if(!to) return;
      var r = to.getBoundingClientRect(), dx = f.r.left - r.left, dy = f.r.top - r.top;
      if(window.LevlKit2 && window.LevlKit2.reduced()){ to.animate && to.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 200 }); return; }
      if(to.animate) to.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.9)' }, { transform: 'translate(0,0) scale(1.06)', offset: 0.8 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    tray.addEventListener('click', function(e){
      var b = e.target.closest('.wr2-tb'); if(!b) return;
      var id = b.getAttribute('data-id');
      if(placed.indexOf(id) > -1){ take(id); return; }
      if(b.getAttribute('aria-disabled') === 'true'){ if(o.onRefuse) o.onRefuse(id); return; }
      var r = b.getBoundingClientRect();
      placed.push(id); paint({ id: id, r: r });
      if(o.onPlace) o.onPlace(id);
    });
    strip.addEventListener('click', function(e){ var b = e.target.closest('.wr2-placed'); if(b) take(b.getAttribute('data-id')); });
    function take(id){ var i = placed.indexOf(id); if(i < 0) return; placed.splice(i, 1); paint(); if(o.onTake) o.onTake(id); }
    return {
      el: el,
      family: function(list, start){ fam = list; placed = (start || []).filter(function(id){ return list.some(function(t){ return t._parts.indexOf(id) > -1; }); }); lastDone = null; paint(); },
      place: function(id){ if(placed.indexOf(id) < 0 && canAdd(id)){ placed.push(id); paint(); } },
      clear: function(){ placed = []; paint(); },
      done: done, placed: function(){ return placed.slice(); }, fam: function(){ return fam; }
    };
  }

  /* ================================================================== Test yourself kinds */
  /* gen(kind, seed) -> { kind, seed, term, text (html), options: [text], answer: index | place id, ask (part id), id } */
  /* Two terms that name the same thing (review fix M6, 2026-12-23): a listed pair; a term whose meaning names the
     other ("another name for a unipolar sensory neuron"); or two terms built from the same parts but their endings,
     one of which only describes the other ("relating to ...", "describing ..."). Kept out of each other's options. */
  var SYN_TERMS = [['tetraplegia', 'quadriplegia'], ['unipolar', 'pseudounipolar'], ['hemolysis', 'hemolytic'], ['autorhythmic', 'autorhythmicity'], ['osteogenesis', 'ossification'],
    ['myocardium', 'myocardial'], ['pericardium', 'pericardial'], ['hypertrophy', 'hypertrophic'], ['hypoxia', 'hypoxic'], ['subcutaneous', 'hypodermic']];
  function mentions(a, b){ var w = String(b.term).toLowerCase().replace(/[^a-z ]/g, ''); return !!w && new RegExp('\\b' + w + '\\b').test(String(a.meaning).toLowerCase()); }
  function synTerms(a, b){
    if(a === b) return true;
    if(SYN_TERMS.some(function(p){ return (p[0] === a.id && p[1] === b.id) || (p[1] === a.id && p[0] === b.id) || (p[0] === a.term && p[1] === b.term) || (p[1] === a.term && p[0] === b.term); })) return true;
    if(mentions(a, b) || mentions(b, a)) return true;
    if(a._parts && b._parts && a._B){
      var core = function(t){ return t._parts.filter(function(id){ return a._B.type(id) !== 'suffix'; }).sort().join('+'); };
      var desc = /^(relating to|describing|belonging to|of the|pertaining to)\b/;
      if(core(a) && core(a) === core(b) && (desc.test(a.meaning) || desc.test(b.meaning))) return true;
    }
    return false;
  }
  function make(DATA){
    var B = Bank(DATA);
    DATA.terms.forEach(function(t){ Object.defineProperty(t, '_B', { value: B, enumerable: false, configurable: true }); });
    var withType = { prefix: [], root: [], suffix: [] };
    DATA.terms.forEach(function(t){ var seen = {}; t._parts.forEach(function(id){ var ty = B.type(id); if(!seen[ty]){ seen[ty] = 1; withType[ty].push(t); } }); });
    var partsOfType = { prefix: [], root: [], suffix: [] };
    DATA.parts.forEach(function(p){ if(B.byPart[p.id]) partsOfType[p.type].push(p); });
    // each place on the body that one of a term's roots names, with that root (the term's own place first)
    function placesOf(t){
      var out = [], first = B.placeOfTerm[t.id];
      B.body.slice().sort(function(a, b){ return (b === first) - (a === first); }).forEach(function(pl){
        var root = t._parts.filter(function(x){ return pl.roots.indexOf(x) > -1; })[0];
        if(root && !out.some(function(h){ return h.pl.id === pl.id; })) out.push({ pl: pl, root: root });
      });
      return out;
    }
    var bodyTerms = B.body.reduce(function(a, pl){ pl.terms.forEach(function(id){ if(a.indexOf(id) < 0) a.push(id); }); return a; }, []);
    /* three distractors: none sharing a content word with the key (so no second defensible answer), all different;
       one longer and one shorter than the key where the pool allows (so the key is not the only longest or shortest) */
    /* strict (a part's meaning, a few words): no distractor shares a content word with the key or another option, so
       synonyms (nephr/o and ren/o, -al and -ic) never sit together. Whole-term meanings are definitions of different
       terms (unique in the bank), so there only exact repeats are kept out. */
    function pick3(r, key, pool, loose){
      var same = loose ? function(a, b){ return a.toLowerCase() === b.toLowerCase(); } : shares;
      var c = shuffle(pool.filter(function(x){ return x !== key && !same(x, key); }), r), out = [], seen = {};
      seen[key.toLowerCase()] = 1;
      function take(f){ for(var i = 0; i < c.length; i++){ var x = c[i]; if(seen[x.toLowerCase()] || !f(x) || out.some(function(y){ return same(x, y); })) continue; seen[x.toLowerCase()] = 1; out.push(x); return true; } return false; }
      take(function(x){ return x.length > key.length; });
      take(function(x){ return x.length < key.length; });
      while(out.length < 3 && take(function(){ return true; }));
      return out;
    }
    function mc(r, key, pool, loose){ var opts = shuffle([key].concat(pick3(r, key, pool, loose)), r); return { options: opts, answer: opts.indexOf(key) }; }
    // the meanings a part question may draw its distractors from (pick3 then drops any sharing a content word or a
    // synonym group with the key); exposed for the exhaustive pool test
    function partPool(id){
      var ty = B.type(id), f0 = B.form(id), twins = DATA.parts.filter(function(x){ return x.id !== id && B.form(x.id) === f0; }).map(function(x){ return x.meaning; });
      return partsOfType[ty].filter(function(x){ return x.id !== id && B.form(x.id) !== f0 && !twins.some(function(m){ return m === x.meaning || shares(m, x.meaning); }); }).map(function(x){ return x.meaning; });
    }
    function candidates(id){ var key = B.parts[id].meaning; return partPool(id).filter(function(x){ return x !== key && !shares(x, key); }); }
    function partKind(ty, name){
      return { id: ty + '-meaning', name: name, pool: withType[ty], gen: function(r){
        var t = withType[ty][Math.floor(r() * withType[ty].length)], cand = t._parts.filter(function(id){ return B.type(id) === ty; }), id = cand[Math.floor(r() * cand.length)], p = B.parts[id];
        // a part written the same way (in- "in, into" and in- "not"; gastr/o "stomach" and "belly") is left out: its
        // meaning could be what the student reads in the term (review fix M5, 2026-12-23)
        var q = mc(r, p.meaning, partPool(id));
        return { term: t, ask: id, text: 'In <b>' + esc(t.term) + '</b>, what does the ' + (ty === 'suffix' ? 'ending' : ty) + ' <b>' + esc(B.form(id)) + '</b> mean?', options: q.options, answer: q.answer, rec: 'part',
          why: esc(B.form(id)) + ' means ' + esc(p.meaning) + ' (from ' + esc(p.from) + '). ' + esc(t.term) + ' literally means ' + esc(t.literal) + '.' };
      } };
    }
    var KINDS = [
      partKind('prefix', 'What a prefix means'),
      partKind('root', 'What a root means'),
      partKind('suffix', 'What an ending means'),
      { id: 'term-meaning', name: 'What a whole term means', pool: DATA.terms, gen: function(r, want){
        var t = want || DATA.terms[Math.floor(r() * DATA.terms.length)];
        // distractors: meanings of terms that share a part with this one where possible (plausible, still wrong)
        var near = []; t._parts.forEach(function(id){ (B.byPart[id] || []).forEach(function(x){ if(x !== t && near.indexOf(x) < 0) near.push(x); }); });
        // never a term that names the same thing (tetraplegia and quadriplegia, unipolar and pseudounipolar, hemolysis
        // and hemolytic): review fix M6, 2026-12-23
        near = near.filter(function(x){ return !synTerms(t, x); });
        var pool = (near.length >= 6 ? near : near.concat(shuffle(DATA.terms, r).filter(function(x){ return x !== t && !synTerms(t, x); }).slice(0, 40))).map(function(x){ return x.meaning; });
        var q = mc(r, t.meaning, pool, true);
        return { term: t, text: 'What does <b>' + esc(t.term) + '</b> mean?', options: q.options, answer: q.answer, rec: 'meaning',
          why: t._parts.map(function(id){ return esc(B.form(id)) + ' = ' + esc(B.parts[id].meaning); }).join('; ') + '. Literally ' + esc(t.literal) + '.' };
      } },
      { id: 'body-place', name: 'Find it on the body', pool: bodyTerms, body: true, gen: function(r){
        /* Review fix M4 (2026-12-23): every place that one of the term's roots names is right (nasolacrimal: the nose
           and the eye), the question names the root when there is one place, and the feedback says which. */
        var id = bodyTerms[Math.floor(r() * bodyTerms.length)], t = B.term[id], pl = B.placeOfTerm[id], hits = placesOf(t);
        var root = t._parts.filter(function(x){ return pl.roots.indexOf(x) > -1; })[0], places = hits.map(function(h){ return h.pl.id; });
        var text = hits.length > 1 ? 'Tap a body part that one of the roots in <b>' + esc(t.term) + '</b> names.' : 'Tap the body part that the root <b>' + esc(B.form(root)) + '</b> in <b>' + esc(t.term) + '</b> names.';
        var why = hits.map(function(h){ var m = B.parts[h.root].meaning; return esc(B.form(h.root)) + ' means ' + esc(m) + (shares(m, h.pl.name) ? '' : ', the ' + esc(h.pl.name.toLowerCase())); }).join('; ') + '.' +
          (hits.length > 1 ? ' Either place is right.' : '') + ' ' + esc(t.term) + ' means ' + esc(t.meaning) + '.';
        return { term: t, ask: root, asks: hits.map(function(h){ return h.root; }), place: pl.id, places: places, text: text, rec: 'body', why: why };
      } }
    ];
    function gen(kind, seed, want){ var k = typeof kind === 'string' ? KINDS.filter(function(x){ return x.id === kind; })[0] : kind, p = k.gen(rng(seed), want); p.kind = k.id; p.seed = seed; p.key = p.term.id + '|' + (p.ask || ''); return p; }
    return { B: B, KINDS: KINDS, gen: gen, placesOf: placesOf, candidates: candidates, asked: function(){ return [].concat(partsOfType.prefix, partsOfType.root, partsOfType.suffix).map(function(x){ return x.id; }); } };
  }

  /* ================================================================== the screens */
  function topicOf(id){ var ts = (window.AnpCurriculum || {}).topics || []; return ts.filter(function(x){ return x.id === id; })[0] || null; }

  /* A view: the body picture (with its places) and the word builder beside it or under it. */
  function makeView(K, B, o){
    var v = {}, main = document.createElement('div');
    main.className = 'wr2-main' + (o.noBody ? ' is-nobody' : '');
    main.innerHTML = (o.noBody ? '' : '<div class="wr2-pic"><svg class="wr2-svg" viewBox="0 0 380 640" role="img" aria-label="A body with the places medical roots name" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep"><g class="wr2-art">' + bodyArt() + '</g><g class="wr2-fx"></g></svg></div>') +
      '<div class="wr2-side"></div>';
    v.el = main; v.pic = main.querySelector('.wr2-pic'); v.side = main.querySelector('.wr2-side');
    v.svg = main.querySelector('.wr2-svg'); v.fx = main.querySelector('.wr2-fx');
    v.layer = v.pic ? K.layer(v.pic) : null;
    /* the body fills the height there is (the strip and tray beside it on a wide screen, under it on a phone); its
       box keeps the drawing's own shape, so the places sit on what they name */
    v.fit = function(){
      if(!v.pic || v.pic.hidden) return;
      var w = main.clientWidth, phone = w < 640, avail = Math.max(300, (window.innerHeight || 800) - (o.chrome || (phone ? 380 : 330)));
      var h = phone ? Math.min(avail, Math.round((window.innerHeight || 800) * 0.5)) : Math.min(640, avail), bw = Math.round(h * 380 / 640);
      if(!phone && bw > w * 0.42){ bw = Math.round(w * 0.42); h = Math.round(bw * 640 / 380); }
      v.pic.style.width = bw + 'px'; v.pic.style.height = h + 'px';
      main.style.gridTemplateColumns = phone ? '1fr' : bw + 'px 1fr';
      if(v.onFit) v.onFit();
    };
    if(window.ResizeObserver) new ResizeObserver(function(){ v.fit(); }).observe(main);
    window.addEventListener('resize', function(){ v.fit(); });
    // the organ named by a finished word: light it and show the ending's meaning on it
    v.show = function(placeId, fxc){
      if(!v.svg) return;
      v.svg.querySelectorAll('[data-org]').forEach(function(n){ var on = n.getAttribute('data-org') === placeId; n.classList.toggle('is-lit', on); Object.keys(FXWORD).forEach(function(c){ n.classList.toggle(c, on && c === fxc); }); });
      var pl = B.body.filter(function(x){ return x.id === placeId; })[0];
      var fx = '';
      if(pl && fxc){
        var p = pl.at[0], x = p[0], y = p[1];
        if(fxc === 'is-cut') fx = '<path class="wr2-incision" d="M' + (x - 14) + ',' + (y - 6) + ' L' + (x + 14) + ',' + (y + 6) + '"/>';
        if(fxc === 'is-stoma') fx = '<circle class="wr2-stoma" cx="' + x + '" cy="' + y + '" r="5"/>';
        if(fxc === 'is-scope') fx = '<path class="wr2-scope" d="M' + (x + 70) + ',' + (y - 50) + ' L' + (x + 6) + ',' + (y - 4) + '"/><circle class="wr2-scopel" cx="' + (x + 6) + '" cy="' + (y - 4) + '" r="4"/>';
        if(fxc === 'is-pain') fx = '<path class="wr2-pain" d="M' + (x - 22) + ',' + (y - 18) + 'l7,7M' + (x + 22) + ',' + (y - 18) + 'l-7,7M' + (x - 24) + ',' + (y + 14) + 'l8,-5M' + (x + 24) + ',' + (y + 14) + 'l-8,-5M' + x + ',' + (y - 26) + 'v9"/>';
        if(fxc === 'is-lump') fx = '<circle class="wr2-lump" cx="' + (x + 6) + '" cy="' + (y - 2) + '" r="6"/>';
        if(fxc === 'is-trace') fx = '<path class="wr2-tracep" d="M' + (x + 30) + ',' + (y - 30) + 'h10l4,-10l5,18l5,-12l4,4h12"/>';
      }
      v.fx.innerHTML = fx;
    };
    return v;
  }

  function buildExplore(K, B, o){
    var stage = document.createElement('div'); stage.className = 'wr2';
    var tabs = K.tabs({ label: 'Which screen', items: [{ value: 'body', label: 'On the body', short: 'Body' }, { value: 'any', label: 'Any word', short: 'Any word' }], value: 'body', big: true, onChange: function(v){ setTab(v, true); } });
    stage.appendChild(tabs.el);
    var head = K.head({ purpose: 'Tap a body part, then add an ending', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
    stage.appendChild(head.el);
    var view = makeView(K, B, {});
    stage.appendChild(view.el);
    var cause = document.createElement('p'); cause.className = 'tk2-cause wr2-cause'; cause.setAttribute('aria-label', 'How the meaning is built');
    var lines = document.createElement('div'); lines.className = 'wr2-lines'; lines.appendChild(cause); stage.appendChild(lines);
    var cur = 'body', place = null, spots = null, cue = null, tour = null, dealSeed = 1;
    var deal = document.createElement('button'); deal.type = 'button'; deal.className = 'wr2-deal'; deal.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg><span>Deal new parts</span>';
    var builder = Builder(B, view.side, {
      emptyText: function(){ return cur === 'any' ? 'Tap a part in the tray to start a word' : 'Tap a body part to start a word'; },
      onChange: function(t, placed, ord){ paintCause(t, ord); paintBody(t); },
      onPlace: function(){ hideCue(true); if(tour && tour.active()) tour.did('part'); },
      onRefuse: function(id){ say(B.form(id) + ' makes no real word with the parts on the strip. Try a part that is not grayed.'); }
    });
    view.side.insertBefore(deal, view.side.firstChild);
    deal.hidden = true;
    var live = document.createElement('p'); live.className = 'tk2-sr'; live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
    function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 30); }
    function paintCause(t, ord){
      if(!ord.length){ cause.classList.remove('is-take'); cause.innerHTML = '<span class="tk2-cz is-ink">' + esc(cur === 'body' ? 'Tap a place on the body' : 'Tap a part in the tray') + '</span>'; return; }
      // the parts in their colors (their meanings are under them on the strip), then the word they make
      var h = ord.map(function(id, i){ var p = B.parts[id]; return (i ? '<span class="tk2-cz-a" aria-hidden="true">+</span>' : '') + '<span class="tk2-cz is-' + p.type + '">' + esc(B.form(id)) + '</span>'; }).join('');
      if(t) h += '<span class="tk2-cz-a" aria-hidden="true">\u2192</span><span class="tk2-cz is-term">' + esc(t.term) + '</span>';
      cause.classList.remove('is-take'); cause.innerHTML = h;
      if(t) say(t.term + ': ' + t.meaning);
    }
    function paintBody(t){
      if(cur !== 'body' || !place){ view.show(null, null); return; }
      var fxc = null;
      if(t && place.terms.indexOf(t.id) > -1){ t._parts.forEach(function(id){ if(FX[id]) fxc = FX[id]; }); }
      view.show(place.id, fxc);
    }
    function pickPlace(pl, how){
      place = pl;
      var fam = pl.terms.map(function(id){ return B.term[id]; }).filter(Boolean);
      builder.family(fam, [pl.roots.filter(function(r){ return fam.some(function(t){ return t._parts.indexOf(r) > -1; }); })[0]]);
      hideCue(true); if(tour && tour.active()) tour.did('place');
      say(pl.name + ': ' + pl.roots.map(function(r){ return B.form(r) + ' means ' + B.parts[r].meaning; }).join('; ') + '. Now add a part from the tray.');
      if(how && how !== 'set') try{ history.replaceState(null, '', location.pathname + location.search + '#explore/body/' + pl.id); }catch(e){}
    }
    view.onFit = function(){ if(spots) spots.place(); if(cue && cue.active()) cue.place(); };
    if(view.layer){
      spots = K.spots(view.layer, { key: 'anp-wr2-body', label: 'Places on the body', items: B.body.map(spotItem),
        onPick: function(it, how){ if(!it) return; var pl = B.body.filter(function(x){ return x.id === it.id; })[0]; if(pl) pickPlace(pl, how); } });
    }
    /* Any word: a family of real terms that share one part (a prefix, a root or an ending with at least 4 terms), at
       most 12 terms, so the tray stays short; each deal is a different family. */
    var fams = Object.keys(B.byPart).filter(function(id){ return B.byPart[id].length >= 4; });
    function dealFamily(seed){
      var r = rng(seed), id = fams[Math.floor(r() * fams.length)], list = shuffle(B.byPart[id], r).slice(0, 10);
      builder.family(list, []);
      say('New parts: words built with ' + B.form(id) + ' (' + B.parts[id].meaning + ').');
    }
    deal.addEventListener('click', function(){ dealSeed++; dealFamily(dealSeed * 7919); });
    function setTab(v, user){
      cur = v; tabs.value(v);
      view.el.classList.toggle('is-any', v === 'any');
      deal.hidden = v !== 'any';
      if(view.pic){ view.pic.hidden = v === 'any'; if(v !== 'any') setTimeout(view.fit, 0); else view.el.style.gridTemplateColumns = '1fr'; }
      if(v === 'any'){ head.purpose('Snap parts together; the meaning builds with them'); dealFamily(dealSeed * 7919); view.show(null, null); if(spots) spots.pick(null); }
      else { head.purpose('Tap a body part, then add an ending'); if(place) pickPlace(place, 'set'); else { builder.family([], []); } }
      if(user) try{ history.replaceState(null, '', location.pathname + location.search + '#explore/' + v); }catch(e){}
    }
    function hideCue(used){ if(cue && cue.active()) cue.hide(used); }
    function makeCue(){
      if(!view.layer || cur !== 'body') return;
      var heart = B.body.filter(function(x){ return x.id === 'stomach'; })[0] || B.body[0];
      cue = K.cue(view.layer, { key: 'anp-wr2', text: 'Tap the stomach', side: 'left', at: function(){ return [heart.at[0][0] + 14, heart.at[0][1]]; } });
      cue.show();
    }
    tour = K.tour({ key: 'anp-wr2', label: 'Show me how', steps: [
      { id: 'place', text: 'Tap a part of the body. Its root (the word part that names it) snaps onto the strip.', target: function(){ return view.pic || view.side; } },
      { id: 'part', text: 'Tap a part in the tray. Only parts that make a real word light up; the meaning builds under each part.', target: function(){ return view.side.querySelector('.wr2-tray') || view.side; } }],
      onClose: function(had){ if(had) try{ head.how.focus({ preventScroll: true }); }catch(e){} } });
    function startTour(){ hideCue(false); tour.start(true); }
    var ref = document.createElement('div'); ref.className = 'ls-sec wr2-ref';
    ref.innerHTML = '<h3 class="ls-h">Word roots: how a medical word is built</h3>' +
      '<p class="ls-sub">Tap a place on the body (or use Tab and Enter on its pin): its root snaps onto the strip. Then tap parts in the tray: a part lights up only when it makes a real word with what is already on the strip, so every word you finish is a real term from the course, with its real meaning. Tap a part on the strip to take it off. On Any word, Deal new parts brings another family of words.</p>' +
      '<p>A <b class="is-prefix">prefix</b> comes before the root and changes its meaning (hyper- more than normal, peri- around). The <b class="is-root">root</b> is the core, often a body part (gastr/o stomach). An <b class="is-suffix">ending</b> (suffix) says what happens or what it is (-itis inflammation, -ectomy removal). A linking vowel, usually o, joins a root to the next part and means nothing on its own. Read a term from the ending first, then the prefix, then the root: gastritis = inflammation of the stomach. The literal meaning is a guide; the real meaning is what the word names.</p>' +
      '<p><button type="button" class="btn-outline wr2-ref-q">Test yourself on word parts</button></p>' +
      (topicOf('word-parts') ? '<p>Read the lesson: <a href="' + esc((o.base || '../') + 'lessons/word-parts.html') + '">Medical word parts</a> · <a href="' + esc((o.base || '../') + 'notes/word-parts.html') + '">notes</a></p>' : '') +
      '<p><button type="button" class="tk2-link wr2-ref-how">Show me how</button></p>';
    ref.addEventListener('click', function(e){
      if(e.target.closest('.wr2-ref-q')){ if(o.studio && o.studio.close) o.studio.close(); if(o.onQuiz) o.onQuiz(); return; }
      if(e.target.closest('.wr2-ref-how')){ if(o.studio && o.studio.close) o.studio.close(); setTimeout(startTour, 60); }
    });
    setTab('body', false);
    paintCause(null, []);
    var started = false;
    return {
      stage: stage, ref: ref, builder: builder, view: view,
      tab: function(v){ if(v === undefined) return cur; setTab(v, false); },
      place: function(id){ var pl = B.body.filter(function(x){ return x.id === id; })[0]; if(!pl) return; setTab('body', false); if(spots) spots.pick(id, 'set'); else pickPlace(pl, 'set'); },
      shown: function(on){ if(!on){ hideCue(false); if(tour.active()) tour.stop(); return; } if(!started){ started = true; setTimeout(makeCue, 150); } if(spots) setTimeout(function(){ spots.place(); }, 30); }
    };
  }

  /* ================================================================== Test yourself */
  function Parts(real){
    var P = { cur: 'gen', oldSub: 'decode', by: { gen: { cap: '', pills: [], done: false, task: null }, old: { capBy: {}, pillBy: {} } } }, seg = null, segO = null;
    P.paint = function(){
      real.root.querySelectorAll('[data-wr2-part]').forEach(function(el){
        var off = el.getAttribute('data-wr2-part') !== P.cur || (el.hasAttribute('data-wr2-om') && el.getAttribute('data-wr2-om') !== P.oldSub);
        el.classList.toggle('wr2-off', off);
      });
      if(seg) seg.querySelectorAll('button').forEach(function(b){ var on = b.getAttribute('data-v') === P.oldSub; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
      var g = P.by[P.cur];
      if(P.cur === 'gen'){ real.caption(g.cap, 'quiz'); real.pills(g.pills, 'left', 'quiz'); real.task(g.task, 'quiz'); real.done(g.done || false, 'quiz'); }
      else { real.caption(g.capBy[P.oldSub] != null ? g.capBy[P.oldSub] : (g.capBy['*'] || ''), 'quiz'); real.pills(g.pillBy[P.oldSub] || [], 'left', 'quiz'); real.task(null, 'quiz'); real.done(false, 'quiz'); }
    };
    P.show = function(part){ P.cur = part; P.paint(); };
    var f = { root: real.root, stage: real.stage, dock: real.dock };
    function tag(els, om){ [].concat(els && els.nodeType ? [els] : [].slice.call(els || [])).forEach(function(el){ if(!el) return; el.setAttribute('data-wr2-part', 'old'); if(om) el.setAttribute('data-wr2-om', om); else el.removeAttribute('data-wr2-om'); }); }
    f.suspend = function(x){ return real.suspend(x); };
    f.close = function(){ return real.close && real.close(); };
    f.put = function(region, els, o){ tag(els, o && o.mode); real.put(region, els, { mode: 'quiz', first: !!(o && o.first) }); P.paint(); return f; };
    f.add = function(region, els, o){ tag(els, o && o.mode); real.add(region, els, { mode: 'quiz' }); P.paint(); return f; };
    f.reset = function(){ real.reset(); P.paint(); return f; };
    f.modes = function(m){
      segO = m; P.oldSub = m.value || m.items[0].value;
      seg = document.createElement('div'); seg.className = 'wr2-sub kt-seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'How to practice every term');
      seg.innerHTML = m.items.map(function(it){ return '<button type="button" data-v="' + esc(it.value) + '" aria-pressed="false">' + esc(it.label) + '</button>'; }).join('');
      seg.addEventListener('click', function(e){ var b = e.target.closest('button[data-v]'); if(!b) return; var v = b.getAttribute('data-v'); if(v === P.oldSub) return; P.oldSub = v; P.paint(); if(segO.onChange) segO.onChange(v); });
      seg.setAttribute('data-wr2-part', 'old');
      real.add('dock', seg, { mode: 'quiz' });
      real.dock.insertBefore(seg, real.dock.firstChild);
      P.paint();
      return f;
    };
    f.mode = function(v){ if(v == null) return P.oldSub; P.oldSub = v; P.paint(); return f; };
    f.modeBar = function(on){ if(seg) seg.hidden = !on; return f; };
    f.hint = function(){ return null; };
    f.caption = function(html, m){ P.by.old.capBy[m || '*'] = html || ''; if(P.cur === 'old') P.paint(); return f; };
    f.pills = function(items, side, m){ P.by.old.pillBy[m || P.oldSub] = items || []; if(P.cur === 'old') P.paint(); return f; };
    f.mirror = function(el, m, fb){ if(!el) return f; function up(){ f.caption(el.innerHTML.trim() || fb || '', m); } if(window.MutationObserver) new MutationObserver(up).observe(el, { childList: true, characterData: true, subtree: true }); up(); return f; };
    P.sub = f;
    return P;
  }
  function recentOf(key){
    var sk = 'levl_recent_anp-wr2-' + key, list = [];
    try{ list = JSON.parse(sessionStorage.getItem(sk) || '[]') || []; }catch(e){}
    return { has: function(t){ return list.indexOf(t) > -1; }, add: function(t){ list = list.filter(function(x){ return x !== t; }); list.push(t); if(list.length > 30) list = list.slice(-30); try{ sessionStorage.setItem(sk, JSON.stringify(list)); }catch(e){} } };
  }
  function freshSeed(){ return 10000 + Math.floor(Math.random() * 89999); }

  function buildQuiz(K, real, P, M, o){
    var B = M.B, kind = M.KINDS[0], q = null, n = 0, answered = false;
    var qstage = document.createElement('div'); qstage.className = 'wr2 wr2-q'; qstage.setAttribute('data-wr2-part', 'gen');
    var view = makeView(K, B, {});
    qstage.appendChild(view.el);
    real.add('stage', qstage, { mode: 'quiz' });
    view.onFit = function(){ if(spots) spots.place(); };
    var spots = view.layer ? K.spots(view.layer, { key: 'anp-wr2-q', label: 'Places on the body', chip: false, items: B.body.map(spotItem), onPick: function(){} }) : null;
    var strip = document.createElement('div'); strip.className = 'wr2-qstrip';
    view.side.appendChild(strip);
    var box = document.createElement('div'); box.className = 'wr2-qbox'; box.setAttribute('data-wr2-part', 'gen');
    box.innerHTML = '<p class="wr2-qtext"></p><div class="wr2-opts" role="radiogroup" data-ls-answer data-ls-allchips></div><p class="wr2-fb" role="status"></p>';
    real.add('dock', box, { mode: 'quiz' });
    var why = document.createElement('div'); why.className = 'ls-sec wr2-why'; why.setAttribute('data-wr2-part', 'gen');
    real.add('why', why, { mode: 'quiz' });
    var pick = real.picker({ label: 'What to practice', groups: [
      { label: 'Practice questions', items: M.KINDS.map(function(k){ return { value: k.id, label: k.name }; }) },
      { label: 'Every term', items: [{ value: 'all', label: 'Decode and build all ' + B.terms.length + ' terms' }] }], value: kind.id,
      onChange: function(v){ o.go(v); } }, 'quiz');
    function stripHtml(t, ask, reveal){
      return '<div class="wr2-strip is-q">' + t._parts.map(function(id, i){
        var p = B.parts[id], hide = !reveal && (q.kind === 'term-meaning' || id === ask || (q.asks && q.asks.indexOf(id) > -1));
        return (i ? '<span class="wr2-join" aria-hidden="true">+</span>' : '') + '<span class="wr2-placed is-' + p.type + (id === ask ? ' is-ask' : '') + '"><span class="wr2-tile is-' + p.type + '">' + esc(B.form(id)) + '</span><span class="wr2-pm">' + (hide ? '?' : esc(p.meaning)) + '</span></span>';
      }).join('') + '</div><p class="wr2-spell"><b class="wr2-term">' + t.segs.map(function(s){ var ty = s[1] ? B.type(s[1]) : ''; return ty ? '<span class="is-' + ty + '">' + esc(s[0]) + '</span>' : '<span class="wr2-link">' + esc(s[0]) + '</span>'; }).join('') + '</b></p>';
    }
    function unseen(k){ var rec = recentOf(k.id), s = freshSeed(); for(var i = 0; i < 25; i++){ var p = M.gen(k, s); if(!rec.has(p.key)) return s; s = freshSeed(); } return s; }
    function next(seed, want){
      q = M.gen(kind, seed || unseen(kind), want); n++; answered = false;
      recentOf(kind.id).add(q.key);
      box.querySelector('.wr2-qtext').innerHTML = q.text;
      var opts = box.querySelector('.wr2-opts'), fb = box.querySelector('.wr2-fb');
      fb.textContent = ''; fb.className = 'wr2-fb';
      if(q.options){
        opts.hidden = false;
        opts.innerHTML = q.options.map(function(x, i){ return '<button type="button" role="radio" aria-checked="false" class="wr2-opt" data-i="' + i + '">' + esc(x) + '</button>'; }).join('');
      } else { opts.hidden = true; opts.innerHTML = ''; }
      strip.innerHTML = stripHtml(q.term, q.ask, false);
      view.show(null, null);
      view.el.classList.toggle('is-nobody', !q.place && !B.placeOfTerm[q.term.id]);
      if(view.pic){ view.pic.hidden = !q.place && !B.placeOfTerm[q.term.id]; if(view.pic.hidden) view.el.style.gridTemplateColumns = '1fr'; else setTimeout(view.fit, 0); }
      if(spots){
        spots.pick(null);
        // any place one of the term's roots names is right: the kit marks only the asked one, so another right place
        // is marked right here and shown
        spots.ask(q.place ? q.place : null, q.place ? function(ok, it){
          var ok2 = ok || !!(it && q.places && q.places.indexOf(it.id) > -1);
          if(ok2 && !ok && it && it._b){ it._b.classList.remove('is-bad'); it._b.classList.add('is-good'); spots.pick(it.id, 'set'); }
          answer(ok2, it);
        } : null);
        spots.hide(!q.place); setTimeout(function(){ spots.place(); }, 30);
      }
      why.innerHTML = '';
      var G = P.by.gen;
      G.task = { kicker: 'Question ' + n, title: esc(kind.name), todo: q.place ? 'Tap the place on the body.' : 'Pick the answer.' };
      G.cap = ''; G.pills = []; G.done = false; G.lastWrong = null;
      P.paint();
      if(o.onUrl) o.onUrl('#x-' + kind.id);
    }
    function record(ok){
      if(window.AnpCore) window.AnpCore.toolResult('word-roots', [{ id: 'word-roots:' + q.term.id + ':' + q.rec, correct: ok, topic: q.term.topic, core: ['structure-function'], level: 'recall', diff: 1, group: 'x-' + kind.id }]);
    }
    function answer(ok, picked){
      if(answered) return; answered = true;
      record(ok);
      strip.innerHTML = stripHtml(q.term, q.ask, true);
      var pl = B.placeOfTerm[q.term.id];
      if(pl){ var fxc = null; q.term._parts.forEach(function(id){ if(FX[id]) fxc = FX[id]; }); view.show(picked && picked.id && q.places && q.places.indexOf(picked.id) > -1 ? picked.id : pl.id, fxc); }
      box.querySelectorAll('.wr2-opt').forEach(function(b){ var i = +b.getAttribute('data-i'); b.setAttribute('aria-disabled', 'true'); if(i === q.answer) b.classList.add('is-right'); if(picked != null && i === picked && !ok) b.classList.add('is-wrong'); b.setAttribute('aria-checked', String(i === picked)); });
      var fb = box.querySelector('.wr2-fb');
      fb.innerHTML = (ok ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + q.why;
      fb.className = 'wr2-fb ' + (ok ? 'is-good' : 'is-bad');
      why.innerHTML = '<h3 class="ls-h">' + esc(q.term.term) + '</h3><p>' + q.why + '</p><p>Means: ' + esc(q.term.meaning) + '.</p>';
      var tp = topicOf(q.term.topic), links = [{ label: 'Try this one again', onClick: function(){ next(q.seed); } }, { label: 'Full explanation', open: 'why' }];
      if(tp && tp.built !== false) links.push({ label: 'Read the lesson: ' + tp.title, href: (o.base || '../') + 'lessons/' + tp.id + '.html' });
      var G = P.by.gen, key = q.options ? q.options[q.answer] : q.places ? q.places.map(function(id){ return B.body.filter(function(x){ return x.id === id; })[0].name; }).join(' or ') : (pl ? pl.name : ''), qAt = q;
      var d = { kicker: ok ? 'Correct' : 'The answer', tone: ok ? 'good' : 'bad', title: esc(key), text: q.why, next: { label: 'Next question', onClick: function(){ next(); } }, links: links };
      G.pills = [{ html: ok ? 'Correct' : 'Not quite', tone: ok ? 'good' : 'bad' }]; G.done = false; P.paint();
      // the finished card comes after a moment, so the marks on the options and on the picture are seen first
      setTimeout(function(){ if(answered && q === qAt){ G.done = d; P.paint(); } }, K.reduced() ? 0 : 900);
    }
    box.addEventListener('click', function(e){
      var b = e.target.closest('.wr2-opt'); if(!b || answered) return;
      var i = +b.getAttribute('data-i'); answer(i === q.answer, i);
    });
    box.addEventListener('keydown', function(e){
      var b = e.target.closest('.wr2-opt'); if(!b) return;
      var all = [].slice.call(box.querySelectorAll('.wr2-opt')), i = all.indexOf(b), j = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : null;
      if(j == null) return; e.preventDefault(); all[(j + all.length) % all.length].focus();
    });
    return {
      kind: function(id, seed, want){ var k = M.KINDS.filter(function(x){ return x.id === id; })[0]; if(!k) return; kind = k; pick.value(k.id); next(seed, want); },
      current: function(){ return kind.id; }, problem: function(){ return q; }, pickAll: function(){ pick.value('all'); },
      recount: function(){ n = 0; if(P.by.gen.task) P.by.gen.task.kicker = 'Question 1'; },
      shown: function(on){ if(on && spots) setTimeout(function(){ spots.place(); }, 30); }
    };
  }

  function start(real){
    var K = window.LevlKit2; if(!K || !real) return null;
    var P = Parts(real), hash = (location.hash || '').replace(/^#/, '');
    return {
      sub: P.sub,
      ready: function(DATA, old){
        if(!DATA.body || !DATA.body.length) return false;
        var M = make(DATA), B = M.B, EX = null, Q = null, KIT = null, part = 'gen', base = window.ANP_BASE || '../';
        function setUrl(h){ try{ history.replaceState(null, '', location.pathname + location.search + h); }catch(e){} }
        EX = buildExplore(K, B, { base: base, studio: real, onQuiz: function(){ go(EX.tab() === 'body' ? 'body-place' : 'root-meaning'); KIT.go('quiz'); } });
        KIT = window.AnpToolKit.kit2(real, { stage: EX.stage, ref: EX.ref, onShow: function(m, user){
          EX.shown(m === 'explore'); Q.shown(m === 'quiz' && part === 'gen'); P.paint();
          if(!user) return;
          if(m === 'quiz'){ if(part === 'gen') go(Q.current() || (EX.tab() === 'body' ? 'body-place' : 'root-meaning')); else setUrl('#all'); }
          else setUrl('#explore/' + EX.tab());
        } });
        Q = buildQuiz(K, real, P, M, { base: base, go: function(v){ go(v); }, onUrl: function(h){ if(KIT.mode() === 'quiz') setUrl(h); } });
        function go(v, seed, want){
          if(v === 'all'){ part = 'old'; P.show('old'); Q.pickAll(); setUrl('#all'); return; }
          part = 'gen'; P.show('gen'); Q.kind(v, seed, want); Q.shown(KIT.mode() === 'quiz');
        }
        function route(h){
          var m = h.split('/');
          if(m[0] === 'explore'){ if(m[1] === 'any') EX.tab('any'); else { EX.tab('body'); if(m[2]) EX.place(m[2]); } KIT.go('explore'); return; }
          if(/^x-/.test(h) && M.KINDS.some(function(k){ return k.id === h.slice(2); })){ go(h.slice(2)); KIT.go('quiz'); return; }
          if(h === 'all'){ go('all'); KIT.go('quiz'); return; }
          // a review link (#<term>) opens that term's meaning question
          if(B.term[h]){ go('term-meaning', null, B.term[h]); KIT.go('quiz'); return; }
          KIT.go('explore'); setUrl('#explore/' + EX.tab());
        }
        go(M.KINDS[0].id);
        Q.recount();   // the question made before the first one shown does not count (review fix, 2026-12-23)
        route(hash);
        window.addEventListener('hashchange', function(){ route((location.hash || '').replace(/^#/, '')); });
        return true;
      }
    };
  }

  window.AnpWordExplore = { start: start, make: make, Bank: Bank, shares: shares, content: content, synTerms: synTerms, SYN: SYN };
})();
