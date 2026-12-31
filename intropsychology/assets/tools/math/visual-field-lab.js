/* Visual Field Lab model: IpsMath.visualFieldLab (docs/tools-v2-visual-field-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the
   page, the validator (scripts/lib/intropsychology-tool-checks/visual-field-lab.mjs) and the test run this code.

   Angles are degrees from the dot the person looks at: minus is left, plus is right. One eye covers 90 degrees on its own side and 60 across the
   nose (Clinical Methods, NBK220: the outer 30 degrees, from 60 on, belong to one eye). The left half of the view falls on the right half of each
   retina and goes to the right hemisphere. Fibers from the half of the retina beside the nose cross.
   A state: { a: angle, item, b: angle of a second thing or null, item2, cover: { L, R }, cut: { nerveL, nerveR, cross, pathL, pathR, bridge }, free, speech: 'L' | 'R' }
     look(st, a)       { eyes: { L, R } light lands in them, fibers: [{ eye, hemi, cut }], hemi: { L, R } straight from the eyes, know: { L, R } after the bridge }
     out(st)           { says: [items], draws: [items], seen: [items some hemisphere knows], a: look, b: look | null }
     field(st, eye)    [far left, left, right, far right] true where eye 'L', 'R' or 'both' still sees
     sentence(st)      the line under the picture
     TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.IpsMath; if(!M) return;
  var NOSE = 60, EAR = 90, MID = 2, SWEEP = 18, CUTS = ['nerveL', 'nerveR', 'cross', 'pathL', 'pathR', 'bridge'];
  var ITEMS = { candle: 'a candle', boot: 'a boot', cup: 'a cup', key: 'a key', apple: 'an apple', umbrella: 'an umbrella', fish: 'a fish', leaf: 'a leaf' }, KINDS = Object.keys(ITEMS);
  var SIDE = { L: 'left', R: 'right' }, OTHER = { L: 'R', R: 'L' };
  var PLACE = { nerveL: 'The nerve of the left eye', nerveR: 'The nerve of the right eye', cross: 'The crossing, down the middle', pathL: 'The left path behind the crossing', pathR: 'The right path behind the crossing', bridge: 'The bridge between the hemispheres' };
  function state(o){ o = o || {}; return { a: o.a == null ? -40 : o.a, item: o.item || 'candle', b: o.b == null ? null : o.b, item2: o.item2 || 'boot', cover: Object.assign({ L: false, R: false }, o.cover), cut: Object.assign({ nerveL: false, nerveR: false, cross: false, pathL: false, pathR: false, bridge: false }, o.cut), free: !!o.free, speech: o.speech || 'L' }; }
  function reach(eye, a){ return eye === 'L' ? a >= -EAR && a <= NOSE : a >= -NOSE && a <= EAR; }
  function once(st, a){
    var o = { eyes: { L: false, R: false }, fibers: [], hemi: { L: false, R: false } };
    ['L', 'R'].forEach(function(e){
      if(st.cover[e] || !reach(e, a)) return; o.eyes[e] = true;
      (a < -MID ? ['R'] : a > MID ? ['L'] : ['L', 'R']).forEach(function(h){ var c = st.cut['nerve' + e] ? 'nerve' + e : h !== e && st.cut.cross ? 'cross' : st.cut['path' + h] ? 'path' + h : ''; o.fibers.push({ eye: e, hemi: h, cut: c }); if(!c) o.hemi[h] = true; });
    });
    return o;
  }
  function look(st, a){ // with free eyes the gaze goes past the thing on both sides, so it falls a little left and a little right of the new center
    var o; if(!st.free) o = once(st, a); else { var p = once(st, -SWEEP), q = once(st, SWEEP); o = { eyes: { L: p.eyes.L || q.eyes.L, R: p.eyes.R || q.eyes.R }, fibers: p.fibers.concat(q.fibers), hemi: { L: p.hemi.L || q.hemi.L, R: p.hemi.R || q.hemi.R } }; }
    var any = o.hemi.L || o.hemi.R; o.know = st.cut.bridge ? { L: o.hemi.L, R: o.hemi.R } : { L: any, R: any }; return o;
  }
  function out(st){
    var A = look(st, st.a), B = st.b == null ? null : look(st, st.b), all = [[st.item, A]].concat(B ? [[st.item2, B]] : []), f = function(k){ return all.filter(function(x){ return x[1].know[k]; }).map(function(x){ return x[0]; }); };
    return { a: A, b: B, says: f(st.speech), draws: f('R'), seen: all.filter(function(x){ return x[1].know.L || x[1].know.R; }).map(function(x){ return x[0]; }), all: all.map(function(x){ return x[0]; }) };
  }
  function field(st, eye){ var s = Object.assign({}, st, { free: false }); return [-75, -30, 30, 75].map(function(a){ var o = once(s, a); return o.fibers.some(function(f){ return !f.cut && (eye === 'both' || f.eye === eye); }); }); }
  function key(st){ return ['both', 'L', 'R'].map(function(e){ return field(st, e).map(Number).join(''); }).join(' '); }
  function names(l){ return l.map(function(k){ return ITEMS[k]; }).join(' and '); }
  function the(k){ return 'the ' + k; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function hs(h){ return '[[' + h + '|' + SIDE[h] + ' hemisphere]]'; }
  function speech(st){ var o = out(st); if(o.says.length) return 'I see ' + names(o.says) + '.'; return o.seen.length ? 'I can’t say what it was.' : 'I don’t see anything there.'; }
  function sentence(st){
    var o = out(st), A = o.a, n = the(st.item), N = cap(n), e, h;
    if(st.cover.L && st.cover.R) return 'Both eyes are covered, so no light gets in.';
    if(st.b != null){
      var m = the(st.item2);
      if(st.free) return o.says.length === 2 ? 'The eyes may move now. A glance brings each thing to both sides of the view, so both hemispheres know both of them' + (st.cut.bridge ? ', and the cut no longer shows.' : '.') : 'The eyes may move, but too little light gets through to name both things.';
      if(o.seen.length < 2) return (o.seen.length ? 'Only ' + the(o.seen[0]) + ' gets through. ' : 'Neither thing gets through. ') + 'Look at the gray parts of the view to see what is missing.';
      var m1 = Math.abs(st.a) <= MID, m2 = Math.abs(st.b) <= MID, same = !m1 && !m2 && (st.a < 0) === (st.b < 0) ? 'Both things stand on the same side, so only' : 'As things stand now, only';
      if(!st.cut.bridge) return (m1 || m2 ? 'What reaches one hemisphere does not stay there. ' : 'Each thing goes to the hemisphere across from it. ') + 'The bridge shares them, so the person names both and can draw both.';
      if(!o.says.length) return same + ' the ' + hs('R') + ' has them. The left hand can draw them, but the person cannot name them.'; if(!o.draws.length) return same + ' the ' + hs('L') + ' has them. The person names them, and the left hand does not know.';
      if(m1 && m2) return 'Both things stand right in the middle, so both hemispheres get both of them, even with the bridge cut.';
      if(o.says.length > 1 || o.draws.length > 1) return 'One thing stands right in the middle, so both hemispheres get it. The other one stays on its own side of the cut bridge.';
      return 'The bridge is cut. The ' + hs('L') + ' names ' + the(o.says[0]) + ', while the ' + hs('R') + ' lets the left hand draw ' + the(o.draws[0]) + '.';
    }
    if(!A.eyes.L && !A.eyes.R){ e = st.a < 0 ? 'left' : 'right'; return 'This far out only the ' + e + ' eye could catch ' + n + ', and that eye is covered.'; }
    if(!A.hemi.L && !A.hemi.R){ var c = A.fibers[0].cut; return 'Light from ' + n + ' reaches ' + (A.eyes.L && A.eyes.R ? 'both eyes' : 'the ' + (A.eyes.L ? 'left' : 'right') + ' eye') + ', but the cut ' + (A.fibers.every(function(f){ return f.cut === c; }) ? { nerveL: 'in the left nerve', nerveR: 'in the right nerve', cross: 'at the crossing', pathL: 'behind the crossing', pathR: 'behind the crossing' }[c] : 'on each way') + ' stops the signal. The person misses it.'; }
    if(st.free) return A.hemi.L && A.hemi.R ? 'The eyes may move now. One glance puts ' + n + ' on both sides of the view, so both hemispheres get it' + (st.cut.bridge ? ', and the cut no longer shows.' : '.') : st.cut.bridge && !A.hemi.L ? 'The eyes may move now, but only the ' + hs('R') + ' gets ' + n + '. It cannot pass the cut bridge to the side that speaks.' : 'The eyes may move now. As they turn, ' + n + ' lands on the side that still works, and the person finds it.';
    if(A.hemi.L && A.hemi.R) return N + ' stands right in the middle, so half of it goes to each hemisphere.';
    if(Math.abs(st.a) <= MID){ h = A.hemi.L ? 'L' : 'R'; return N + ' stands right in the middle, but only the ' + hs(h) + ' gets its half. ' + (!st.cut.bridge ? 'The bridge shares it, so the person can name it.' : h === 'L' ? 'That side speaks, so the person can name it. The left hand does not know.' : 'It cannot pass the cut bridge to the side that speaks, but the left hand can draw it.'); }
    h = A.hemi.L ? 'L' : 'R'; var live = A.fibers.filter(function(f){ return !f.cut; }), from = live.length === 2 ? 'from both eyes' : 'from the ' + SIDE[live[0].eye] + ' eye', why = live.length === 2 ? '' : A.fibers.length === 2 ? '' : st.cover[OTHER[live[0].eye]] && Math.abs(st.a) <= NOSE ? ' alone' + (st.cut.bridge ? '' : '. The covered eye changes nothing: the brain sorts by side of the view, not by eye') : ' alone, since the nose blocks the other one';
    var s = N + ' is on the ' + (h === 'R' ? 'left' : 'right') + ', so it goes to the ' + hs(h) + ', ' + from + (A.fibers.length === 2 && live.length === 1 ? ' only, because of the cut' : why) + '.';
    if(st.cut.bridge) return s + ' ' + (h === st.speech ? 'That side speaks, so the person can name it.' + (h === 'L' ? ' The left hand does not know.' : '') : 'It cannot pass the cut bridge to the side that speaks' + (h === 'R' ? ', but the left hand can draw it.' : '.'));
    return s + (/not by eye/.test(why) ? '' : ' The bridge shares it, so the person can name it.');
  }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'hemi', label: 'Which hemisphere gets it?' }, { value: 'eyes', label: 'Which eye catches it?' }, { value: 'says', label: 'Say it, draw it' }, { value: 'cut', label: 'Find the cut' }, { value: 'look', label: 'Let the eyes move' }, { value: 'set', label: 'Set it up' }];
  var A = 'split-brain', B = 'seeing-light';
  function spot(r, far){ var s = r() < 0.5 ? -1 : 1; return s * (far ? 65 + 5 * Math.floor(r() * 5) : 15 + 5 * Math.floor(r() * 8)); }
  function where(a){ var s = a < 0 ? 'left' : 'right', d = Math.abs(a); return d <= MID ? 'straight ahead, on the dot' : d > NOSE ? 'far out on the ' + s + ', almost beside the ' + s + ' ear' : d < 30 ? 'a little to the ' + s + ' of the dot' : 'well to the ' + s + ' of the dot'; }
  function given(st){ var o = []; ['L', 'R'].forEach(function(e){ if(st.cover[e]) o.push('The ' + SIDE[e] + ' eye is covered.'); }); CUTS.forEach(function(c){ if(st.cut[c]) o.push(PLACE[c] + ' is cut.'); }); return o.join(' '); }
  function base(type, o){ o.type = type; return o; }
  function one(k){ var o = {}; o[k] = true; return o; }
  var GOALS = [
    { t: 'only the left hemisphere gets N straight from the eyes. Cut and cover nothing.', ok: function(s, o){ return !nCut(s) && !nCov(s) && o.a.hemi.L && !o.a.hemi.R; }, sol: { a: 40 }, h: 'Each side of the view goes to the hemisphere across from it.' },
    { t: 'only the right hemisphere gets N straight from the eyes. Cut and cover nothing.', ok: function(s, o){ return !nCut(s) && !nCov(s) && o.a.hemi.R && !o.a.hemi.L; }, sol: { a: -40 }, h: 'Each side of the view goes to the hemisphere across from it.' },
    { t: 'only the left eye catches N. Cut and cover nothing.', ok: function(s, o){ return !nCut(s) && !nCov(s) && o.a.eyes.L && !o.a.eyes.R; }, sol: { a: -75 }, h: 'The nose blocks part of each eye’s view. How far out must N stand?' },
    { t: 'only the right eye catches N. Cut and cover nothing.', ok: function(s, o){ return !nCut(s) && !nCov(s) && o.a.eyes.R && !o.a.eyes.L; }, sol: { a: 75 }, h: 'The nose blocks part of each eye’s view. How far out must N stand?' },
    { t: 'the left hand can draw N, but the person cannot name it. Make one cut.', ok: function(s, o){ return nCut(s) === 1 && o.draws.length === 1 && !o.says.length; }, sol: { a: -40, cut: one('bridge') }, h: 'The left hand is moved from the right hemisphere, and speech sits on the left. What joins them?' },
    { t: 'the person can name N, but the left hand does not know it. Make one cut.', ok: function(s, o){ return nCut(s) === 1 && o.says.length === 1 && !o.draws.length; }, sol: { a: 40, cut: one('bridge') }, h: 'The left hand is moved from the right hemisphere, and speech sits on the left. What joins them?' },
    { t: 'both eyes are open and catch the light, but the person misses N. Make one cut.', ok: function(s, o){ return nCut(s) === 1 && !nCov(s) && o.a.eyes.L && o.a.eyes.R && !o.seen.length; }, sol: { a: -40, cut: one('pathR') }, h: 'Where do the fibers for one side of the view, from both eyes, run together?' },
    { t: 'N stands within reach of both eyes, but only the right eye’s signal gets to the right hemisphere. Cover nothing and make one cut.', ok: function(s, o){ return nCut(s) === 1 && !nCov(s) && o.a.eyes.L && o.a.eyes.R && live(o, 'R', 'R') && !live(o, 'L', 'R'); }, sol: { a: -40, cut: one('cross') }, h: 'The left eye’s fibers for the left side have to cross. Where could you stop them?' },
    { t: 'one eye is covered, and N still reaches the right hemisphere straight from the other eye. Cut nothing.', ok: function(s, o){ return !nCut(s) && nCov(s) === 1 && o.a.hemi.R && !o.a.hemi.L; }, sol: { a: -40, cover: { R: true } }, h: 'Does the side of the view depend on which eye is open?' },
    { t: 'one eye is covered, and N still reaches the left hemisphere straight from the other eye. Cut nothing.', ok: function(s, o){ return !nCut(s) && nCov(s) === 1 && o.a.hemi.L && !o.a.hemi.R; }, sol: { a: 40, cover: { L: true } }, h: 'Does the side of the view depend on which eye is open?' },
    { t: 'nothing is covered, and the person misses N only because the crossing is cut.', ok: function(s, o){ return nCut(s) === 1 && s.cut.cross && !nCov(s) && !o.seen.length; }, sol: { a: -75, cut: one('cross') }, h: 'The crossing carries what each eye sees toward its own ear. Where does the other eye not reach?' },
    { t: 'one eye is covered, and because of that alone the person misses N. Cut nothing.', ok: function(s, o){ return !nCut(s) && nCov(s) === 1 && !o.seen.length; }, sol: { a: -75, cover: { L: true } }, h: 'Is there a place that only one eye can see?' }
  ];
  function nCut(s){ return CUTS.filter(function(c){ return s.cut[c]; }).length; }
  function nCov(s){ return (s.cover.L ? 1 : 0) + (s.cover.R ? 1 : 0); }
  function live(o, eye, h){ return o.a.fibers.some(function(f){ return f.eye === eye && f.hemi === h && !f.cut; }); }
  var ANS = { R: 'Only the right hemisphere', L: 'Only the left hemisphere', both: 'Both hemispheres', none: 'Neither' };
  var GEN = {
    hemi: function(r){
      var want = r.pick(['R', 'R', 'R', 'L', 'L', 'L', 'none', 'none', 'both']), it = r.pick(KINDS), st, L, k;
      do { var c = r(), o = { a: want === 'both' ? 0 : spot(r, r() < 0.2), item: it, cover: {}, cut: {} }; if(c < 0.35) o.cover[r.pick(['L', 'R'])] = true; else if(c < 0.85) o.cut[r.pick(['nerveL', 'nerveR', 'cross', 'pathL', 'pathR'])] = true; st = state(o); L = look(st, st.a); k = L.hemi.L ? L.hemi.R ? 'both' : 'L' : L.hemi.R ? 'R' : 'none'; } while(k !== want);
      var side = st.a < 0 ? 'left' : 'right', to = st.a < 0 ? 'right' : 'left', mid = Math.abs(st.a) <= MID, n = the(it), wrong = mid ? 'It stands on the dot. Half of it lies left of the middle and half right.' : 'It is the side of the view that counts, not the eye. The ' + side + ' side goes to the ' + to + ' hemisphere.', stop = 'Follow both eyes one at a time. Is every way blocked?', no = !L.eyes.L && !L.eyes.R ? 'No open eye reaches that far out.' : 'The signal is stopped on every way it could take.';
      return base('hemi', { topic: A, st: st, answer: k, practice: '1', level: 'apply', diff: nCut(st) ? 3 : 2, text: cap(ITEMS[it]) + ' stands ' + where(st.a) + '.' + (given(st) ? ' ' + given(st) : '') + ' Which hemisphere gets it straight from the eyes?', todo: 'The eyes stay on the dot.',
        options: ['L', 'R', 'both', 'none'].map(function(x){ return { key: x, t: ANS[x] }; }),
        whys: { R: k === 'none' ? no : wrong, L: k === 'none' ? no : wrong, both: k === 'none' ? no : 'The bridge shares it later. Straight from the eyes, one side of the view goes to one hemisphere.', none: stop },
        hints: ['Is it left or right of the dot? That decides the hemisphere, not the eye.', nCut(st) ? 'Now follow the fibers from each eye. Does the cut lie on their way?' : nCov(st) ? 'Now check the open eye. Can it see that far?' : 'Then cross over to the other side.'],
        solution: [mid ? 'It stands on the middle line, so each hemisphere gets half of it.' : 'It is on the ' + side + ', so its fibers head for the ' + to + ' hemisphere.', k === 'none' ? no + ' So ' + n + ' reaches neither.' : L.fibers.filter(function(f){ return !f.cut; }).length >= (mid ? 4 : 2) ? 'Both eyes send it there.' : mid ? 'What is left open still brings one half to each side.' : 'It arrives from the ' + SIDE[L.fibers.filter(function(f){ return !f.cut; })[0].eye] + ' eye alone. One eye is enough.'] });
    },
    eyes: function(r){
      var want = r.pick(['L', 'R', 'both', 'both', 'none']), it = r.pick(KINDS), st, L, k; do { var o = { a: spot(r, r() < 0.55), item: it, cover: {} }; if(r() < 0.5) o.cover[r.pick(['L', 'R'])] = true; st = state(o); L = look(st, st.a); k = L.eyes.L ? L.eyes.R ? 'both' : 'L' : L.eyes.R ? 'R' : 'none'; } while(k !== want);
      var far = Math.abs(st.a) > NOSE, s = st.a < 0 ? 'left' : 'right', cv = st.cover.L ? 'left' : st.cover.R ? 'right' : '';
      function why(e){ return st.cover[e] ? 'The ' + SIDE[e] + ' eye is covered.' : far ? 'It stands so far out that the nose blocks the ' + (s === 'left' ? 'right' : 'left') + ' eye.' : 'Each eye sees both sides of the dot. Can the other one see it too?'; }
      return base('eyes', { topic: B, st: st, answer: k, practice: '1', level: 'apply', diff: 2, text: 'The person looks at the dot. ' + cap(ITEMS[it]) + ' stands ' + where(st.a) + '.' + (cv ? ' The ' + cv + ' eye is covered.' : '') + ' Which eye catches its light?', todo: 'One eye reaches about 90 degrees toward its own ear and about 60 past the nose.',
        options: [{ key: 'L', t: 'Only the left eye' }, { key: 'R', t: 'Only the right eye' }, { key: 'both', t: 'Both eyes' }, { key: 'none', t: 'Neither eye' }], whys: { L: why('L'), R: why('R'), both: cv ? 'One eye is covered.' : 'It is too far out for both. The nose is in the way of one eye.', none: 'At least one open eye reaches that far.' },
        hints: ['Is it in the wide middle part that both eyes share, or out at the edge?', cv ? 'Then leave out the covered eye.' : 'At the edge the nose hides it from the eye on the other side.'],
        solution: [far ? 'This far out only the ' + s + ' eye can see it. The nose blocks the other.' : 'In the middle part both eyes can see it, also the one on the other side.', cv ? 'The ' + cv + ' eye is covered, which leaves ' + { L: 'the left eye', R: 'the right eye', none: 'none' }[k] + '.' : 'Neither eye is covered, so the answer is ' + { L: 'the left eye', R: 'the right eye', both: 'both' }[k] + '.'] });
    },
    says: function(r){
      var it = r.pick(KINDS), it2 = r.pick(KINDS.filter(function(k){ return k !== it; })), two = r() < 0.55, whole = r() < 0.22, a = spot(r), st = state({ a: two ? -Math.abs(a) : a, item: it, b: two ? Math.abs(spot(r)) : null, item2: it2, cut: whole ? {} : one('bridge') }), o = out(st), x = the(it), y = the(it2), opt;
      if(two) opt = [{ key: 'split', s: [it2], d: [it] }, { key: 'swap', s: [it], d: [it2] }, { key: 'all', s: [it, it2], d: [it, it2] }, { key: 'one', s: [it2], d: [it2] }]; else opt = [{ key: 'say', s: [it], d: [] }, { key: 'draw', s: [], d: [it] }, { key: 'all', s: [it], d: [it] }, { key: 'none', s: [], d: [] }];
      function same(p, q){ return p.length === q.length && p.every(function(v){ return q.indexOf(v) >= 0; }); } var k = opt.filter(function(z){ return same(z.s, o.says) && same(z.d, o.draws); })[0].key;
      opt = M.shuffle(r, opt.map(function(z){ return { key: z.key, s: z.s, d: z.d, t: (z.s.length ? 'Says “' + names(z.s) + '”' : 'Cannot name it') + ', left hand draws ' + (z.d.length ? names(z.d) : 'nothing') }; }));
      var bt = whole ? 'The bridge is whole, so both hemispheres soon know everything.' : null;
      return base('says', { topic: A, st: st, answer: k, practice: '1', level: 'apply', diff: 3, text: (two ? cap(ITEMS[it]) + ' flashes on the left and ' + ITEMS[it2] + ' on the right.' : cap(ITEMS[it]) + ' flashes on the ' + (st.a < 0 ? 'left' : 'right') + '.') + ' The bridge between the hemispheres is ' + (whole ? 'whole' : 'cut') + '. What does the person say, and what does the left hand draw?', todo: 'Speech sits on the left. The left hand is moved from the right hemisphere.',
        options: opt.map(function(z){ return { key: z.key, t: z.t }; }),
        whys: { split: bt, swap: bt || 'You have the two sides the wrong way round. The left side of the view goes to the right hemisphere.', all: 'That needs a whole bridge. Here each hemisphere knows only its own side.', one: bt || 'The hand is moved from the hemisphere that did not see ' + y + '.', say: bt || 'It is on the left, so the right hemisphere has it. That one mostly cannot talk.', draw: bt || 'It is on the right, so the left hemisphere has it. That one can talk.', none: whole ? bt : 'One hemisphere did get it. Which one, and what can it do?' },
        hints: ['Send each thing across: left of the dot to the right hemisphere, right to the left.', whole ? 'Then ask whether the two hemispheres can share it.' : 'Then ask what each hemisphere can do alone: talk, or move the left hand.'],
        solution: two ? [cap(x) + ' goes to the right hemisphere, and ' + y + ' to the left.', whole ? 'The bridge shares both, so the person names both and can draw both.' : 'The left hemisphere talks: “' + ITEMS[it2] + '”. The right one moves the left hand, which draws ' + x + '.'] : [cap(x) + ' goes to the ' + (st.a < 0 ? 'right' : 'left') + ' hemisphere.', whole ? 'The bridge shares it, so the person can name it and draw it.' : st.a < 0 ? 'That one mostly cannot talk, but it moves the left hand.' : 'That one can talk. The other one, which moves the left hand, never heard of it.'] });
    },
    cut: function(r){
      var k = r.pick(CUTS), it = r.pick(KINDS), st = state({ a: k === 'bridge' ? -spotAbs(r) : spot(r), item: it, cut: one(k) }), sib = { nerveL: 'nerveR', nerveR: 'nerveL', cross: 'bridge', pathL: 'pathR', pathR: 'pathL', bridge: 'cross' }[k], rest = M.shuffle(r, CUTS.filter(function(c){ return c !== k && c !== sib; })).slice(0, 2), list = M.shuffle(r, [k, sib].concat(rest));
      var W = { nerveL: 'Then the left eye alone would see nothing, and the right eye alone everything it can.', nerveR: 'Then the right eye alone would see nothing, and the left eye alone everything it can.', cross: 'Then each eye alone would lose the side toward its own ear.', pathL: 'Then the right side would be missing for each eye.', pathR: 'Then the left side would be missing for each eye.', bridge: 'The bridge comes after the eyes. Cutting it takes nothing out of the view.' };
      return base('cut', { topic: A, st: st, answer: k, hide: true, practice: '4', level: 'analyze', diff: 3, text: k === 'bridge' ? 'Each eye sees all it should. Yet with the eyes on the dot, this person cannot name ' + ITEMS[it] + ' on the left, though the left hand draws it. Where is the cut?' : 'Something in this person’s head is cut. The gray parts of the view are missing. Where is the cut?', todo: 'Compare what each eye sees alone.',
        options: list.map(function(c){ return { key: c, t: PLACE[c] }; }), whys: W, hints: [k === 'bridge' ? 'Nothing is missing from the view. So the cut comes after the eyes and their paths.' : 'Is one eye fully dark, or does each eye lose a part?', k === 'bridge' ? 'What does the right hemisphere need to tell the side that speaks?' : /nerve/.test(k) ? 'One eye is dark and the other is fine. Where do the two still run apart?' : 'Do both eyes lose the same side, or each its own outer side?'],
        solution: [{ nerveL: 'The left eye is dark, and the right eye is fine.', nerveR: 'The right eye is dark, and the left eye is fine.', cross: 'Each eye loses the side toward its own ear.', pathL: 'Both eyes lose the right side.', pathR: 'Both eyes lose the left side.', bridge: 'Both eyes are fine, and so is the right hemisphere: the left hand draws it.' }[k], { nerveL: 'Only before the crossing do the eyes run apart, so it is the left nerve.', nerveR: 'Only before the crossing do the eyes run apart, so it is the right nerve.', cross: 'Those are the fibers that cross, so it is the crossing.', pathL: 'Behind the crossing the left path carries the right side for both eyes.', pathR: 'Behind the crossing the right path carries the left side for both eyes.', bridge: 'What is missing is the way to the side that speaks: the bridge.' }[k]] });
    },
    look: function(r){
      var want = r.pick(['ny', 'ny', 'yy', 'nn']), it = r.pick(KINDS), st, st2, k, g = 0;
      do { var o = { a: spot(r, r() < 0.3), item: it, cover: {}, cut: {} }, c = r(); if(want === 'nn'){ var e = r.pick(['L', 'R']); o.cover[e] = true; o.cut['nerve' + OTHER[e]] = true; } else if(c < 0.45) o.cut.bridge = true; else if(c < 0.85) o.cut[r.pick(['cross', 'pathL', 'pathR', 'nerveL', 'nerveR'])] = true; else o.cover[r.pick(['L', 'R'])] = true; st = state(o); st2 = state(Object.assign({}, st, { free: true })); k = (out(st).says.length ? 'y' : 'n') + (out(st2).says.length ? 'y' : 'n'); g++; } while(k !== want && g < 500);
      var br = st.cut.bridge, n = the(it);
      return base('look', { topic: A, st: st, st2: st2, answer: k, practice: '3', level: 'analyze', diff: 3, text: cap(ITEMS[it]) + ' stands ' + where(st.a) + '. ' + given(st) + ' First the eyes stay on the dot. Then the person may look around. Can they name ' + n + '?', todo: 'Work it out twice: eyes still, then eyes free.',
        options: [{ key: 'ny', t: 'Not at first, but once they look around' }, { key: 'yy', t: 'Both times' }, { key: 'nn', t: 'Neither time' }, { key: 'yn', t: 'At first, but not once they look around' }],
        whys: { ny: k === 'yy' ? 'Check the first part again. With the eyes on the dot, does it reach the side that speaks?' : 'Turning the eyes helps only if a working way is left. Is there one?', yy: k === 'nn' ? 'Is there any way left from an open eye to the brain?' : 'Check the first part again. With the eyes on the dot, does it reach the side that speaks?', nn: k === 'yy' ? 'With the eyes on the dot it already reaches the side that speaks.' : 'Moving the eyes moves ' + n + ' to another side of the view. What does that change?', yn: 'Looking around never takes anything away here.' },
        hints: ['Eyes on the dot: which hemisphere gets it, if any? Can it reach speech on the left?', 'Eyes free: ' + n + ' falls once left and once right of where they look.'],
        solution: [out(st).says.length ? 'With the eyes still, it reaches the left hemisphere, which speaks.' : out(st).seen.length ? 'With the eyes still, only the right hemisphere gets it, and the bridge is cut.' : 'With the eyes still, nothing gets through.', k === 'nn' ? 'One eye is covered, and the other one’s nerve is cut. Turning the eyes does not help.' : k === 'ny' ? 'When the eyes move, it falls on the other side of the view too. ' + (br ? 'Then both hemispheres have it, which is why friends often notice nothing.' : 'So the working side finds it.') : 'Looking around keeps it that way.'] });
    },
    set: function(r){
      var i = Math.floor(r() * GOALS.length), g = GOALS[i], it = r.pick(KINDS), n = the(it), st; do { var o = { a: spot(r, r() < 0.3), item: it, cover: {}, cut: {} }, c = r(); if(c < 0.25) o.cover[r.pick(['L', 'R'])] = true; else if(c < 0.6) o.cut[r.pick(['nerveL', 'cross', 'pathR', 'bridge'])] = true; st = state(o); } while(goal(i, st));
      return base('set', { topic: /eye catches/.test(g.t) ? B : A, st: st, goal: i, sol: state(Object.assign({ item: it }, g.sol)), practice: '3', level: 'apply', diff: 3, text: 'Set the picture so that ' + g.t.replace(/\bN\b/g, n), todo: 'Drag ' + n + ', tap an eye to cover it, tap the scissors to cut or mend.', hints: [g.h.replace(/\bN\b/g, n), 'Start from nothing cut and nothing covered. Then change one thing at a time.'], solution: ['One way that works: put ' + n + ' ' + where(g.sol.a) + (given(state(g.sol)) ? '. ' + given(state(g.sol)) : '.'), sentence(state(Object.assign({ item: it }, g.sol))).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1')] });
    }
  };
  function spotAbs(r){ return Math.abs(spot(r)); }
  function goal(i, st){ return !!GOALS[i].ok(st, out(st)); }
  function generate(r, type){ return GEN[type || r.pick(['hemi', 'hemi', 'eyes', 'says', 'says', 'cut', 'look', 'set'])](r); }
  function check(p, a){
    if(p.type === 'set'){ if(goal(p.goal, a)) return { ok: true, why: [] }; var g = GOALS[p.goal].t, c = nCut(a), v = nCov(a), w = /Cut and cover nothing/.test(g) && (c || v) ? 'Something is still ' + (c ? 'cut' : 'covered') + '. Tap it to undo it.' : /Cut nothing/.test(g) && c ? 'Something is still cut. Tap the scissors to mend it.' : /one cut/.test(g) && c !== 1 ? c ? 'There is more than one cut. Mend the others.' : 'No cut yet. Tap one of the scissors.' : /over nothing|both eyes are open|nothing is covered/.test(g) && v ? 'An eye is still covered. Tap it to open it.' : /^one eye is covered/.test(g) && v !== 1 ? v ? 'Both eyes are covered. Open one.' : 'No eye is covered yet. Tap one.' : 'Not yet. As it stands: ' + sentence(a).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'); return { ok: false, why: [w] }; }
    if(a == null || a === '') return { blank: true, why: ['Pick an answer first.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] };
  }
  M.register('visualFieldLab', { NOSE: NOSE, EAR: EAR, MID: MID, SWEEP: SWEEP, CUTS: CUTS, KINDS: KINDS, ITEMS: ITEMS, PLACE: PLACE, GOALS: GOALS, state: state, look: look, out: out, field: field, key: key, speech: speech, sentence: sentence, cap: cap, the: the, TYPES: TYPES, generate: generate, check: check, goal: goal });
})(typeof window !== 'undefined' ? window : globalThis);
