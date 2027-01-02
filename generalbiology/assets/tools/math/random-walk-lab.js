/* Random Walk Lab model: GbiMath.randomWalkLab (docs/tools-v2-random-walk-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/generalbiology-tool-checks/random-walk-lab.mjs) and the test run
   this code.

   THE TANK. A box from x = -1 to 1 and y = 0 to H, a wall at x = 0 with a pore of height `pore` in its middle. Every molecule runs
   straight for a short while, then water knocks it into a new direction drawn from all directions alike (rate TURN per second,
   speed SPEED). A molecule counts as across once it is GATE beyond the wall, so one that turns
   back in the pore has not crossed. Nothing in the rule knows how many others there are, or where. Walls and the shut part of the wall reflect.
     sim(r, { groups: [{ left, right }], pore })     a tank; r: random numbers in [0, 1)
     s.step(dt), s.at(k, side), s.crossed, s.win()   counts, all crossings { r, l }, crossings in the last WIN seconds
   HOW FAR. In one direction the typical distance x takes t = x x / (2 D). D of glucose in water: 600 square micrometers a second.
     time(um), stretch(t) (and back), say(seconds), STOPS, THINGS
   line(o), farLine(o), PRESETS, generate(r, type), check(p, answer). Types: TYPES. */
(function(W){
  'use strict';
  var M = W.GbiMath;
  if(!M) return;
  var H = 0.9, SPEED = 0.62, TURN = 4.5, WIN = 10, GATE = 0.07, PORE = { shut: 0, narrow: 0.12, wide: 0.4 }, D = 600;

  /* ================================================================ the tank */
  function sim(r, o){
    var P = [], t = 0, log = [], more = [], crossed = { r: 0, l: 0 }, pore = o.pore == null ? PORE.wide : o.pore;
    function turn(p){ var a = r() * 2 * Math.PI; p.vx = Math.cos(a) * SPEED; p.vy = Math.sin(a) * SPEED; p.t = -Math.log(1 - r()) / TURN; }
    function put(p, side){ p.s = side; p.x = (0.08 + 0.88 * r()) * side; p.y = (0.05 + 0.9 * r()) * H; }
    (o.groups || []).forEach(function(g, k){ for(var i = 0; i < g.left + g.right; i++){ var p = { k: k, id: P.length, n: 0 }; put(p, i < g.left ? -1 : 1); turn(p); P.push(p); } });
    function move(p, dt){
      while(dt > 1e-9){
        var h = Math.min(dt, p.t), x0 = p.x, y0 = p.y, x = x0 + p.vx * h, y = y0 + p.vy * h, side = x0 < 0 ? -1 : 1;
        if(x < -0.98){ x = -1.96 - x; p.vx = -p.vx; } else if(x > 0.98){ x = 1.96 - x; p.vx = -p.vx; }
        if(y < 0.03){ y = 0.06 - y; p.vy = -p.vy; } else if(y > H - 0.03){ y = 2 * (H - 0.03) - y; p.vy = -p.vy; }
        if((x < 0 ? -1 : 1) !== side){ // it meets the wall: through the pore, or back
          var f = x0 / (x0 - x), yc = y0 + (y - y0) * f; if(Math.abs(yc - H / 2) >= pore / 2){ x = -x; p.vx = -p.vx; }
        }
        if(x * p.s < -GATE){ p.s = -p.s; p.n++; crossed[p.s > 0 ? 'r' : 'l']++; log.push({ t: t, d: p.s, k: p.k }); }
        p.x = x; p.y = y; p.t -= h; dt -= h; if(p.t <= 1e-9) turn(p);
      }
    }
    return {
      P: P, crossed: crossed,
      step: function(dt){ t += dt; P.forEach(function(p){ move(p, dt); }); more.push([t, P.reduce(function(s, p){ return s - p.s; }, 0)]); while(log.length && log[0].t < t - WIN) log.shift(); while(more.length && more[0][0] < t - WIN) more.shift(); },
      pore: function(v){ if(v != null) pore = v; return pore; }, time: function(){ return t; },
      at: function(k, side){ return P.filter(function(p){ return (k == null || p.k === k) && p.s === side; }).length; },
      win: function(k){ var a = log.filter(function(e){ return k == null || e.k === k; }); return { r: a.filter(function(e){ return e.d > 0; }).length, l: a.filter(function(e){ return e.d < 0; }).length, d: more.length ? more.reduce(function(s, m){ return s + m[1]; }, 0) / more.length : 0 }; } // d: left minus right, on average over the same seconds
    };
  }
  function wobble(n){ return Math.sqrt(n) / 2; } // the usual distance of one side's count from n / 2 at equilibrium

  /* ================================================================ how far */
  function time(um){ return um * um / (2 * D); }
  function stretch(t){ return Math.sqrt(2 * D * t); }
  var STOPS = []; [1, 10, 100, 1e3, 1e4, 1e5].forEach(function(b){ [1, 2, 5].forEach(function(m){ STOPS.push(b * m); }); }); STOPS.push(1e6);
  var THINGS = [{ id: 'bact', um: 2, name: 'bacterium', a: 'a bacterium' }, { id: 'cell', um: 20, name: 'animal cell', a: 'an animal cell' }, { id: 'para', um: 200, name: 'paramecium', a: 'a paramecium' }, { id: 'ant', um: 5000, name: 'ant', a: 'an ant' }, { id: 'apple', um: 1e5, name: 'apple', a: 'an apple' }, { id: 'trunk', um: 1e6, name: 'old tree trunk', a: 'an old tree trunk' }];
  function n2(v){ return v >= 9.95 ? String(Math.round(v)) : String(+v.toPrecision(2)); }
  function unit(v, one, many){ var s = n2(v); return s + ' ' + (s === '1' ? one : many); }
  function say(s){ // a time in words, two figures
    if(s < 0.0995) return n2(s * 1000) + ' ms'; if(s < 99.5) return unit(s, 'second', 'seconds'); if(s < 99.5 * 60) return unit(s / 60, 'minute', 'minutes'); if(s < 47.5 * 3600) return unit(s / 3600, 'hour', 'hours'); if(s < 547 * 86400) return unit(s / 86400, 'day', 'days'); return unit(s / 31557600, 'year', 'years');
  }
  function dist(um){ return um < 1000 ? n2(um) + ' µm' : um < 1e4 ? n2(um / 1000) + ' mm' : um < 1e6 ? n2(um / 1e4) + ' cm' : n2(um / 1e6) + ' m'; }
  function like(s){ var A = [[0.095, 'faster than a blink'], [1, 'about a blink'], [4, 'about one breath'], [20, 'a few breaths'], [300, 'about a song'], [1500, 'a short walk'], [5000, 'about a class'], [4e4, 'a night’s sleep'], [1.3e5, 'about a day'], [6e5, 'some days'], [4e6, 'about a month'], [1.2e7, 'a season'], [5e7, 'about a year'], [4e8, 'some school years'], [1e99, 'a generation']]; for(var i = 0; i < A.length; i++) if(s < A[i][0]) return A[i][1]; }

  /* ---- words */
  function many(n){ return n === 0 ? 'none' : String(n); }
  /* the line under the tank. o: { left, right, win: { r, l, d }, pore, t, two, from: [left, right] at the start }. The crossings are
     explained by who was where while they happened (win.d), not by who is where now. */
  function line(o){
    var n = o.left + o.right, w = o.win, d = w.d == null ? o.left - o.right : w.d, near = Math.abs(d) <= Math.max(2, 2 * wobble(n)), more = d > 0 ? 'left' : 'right', few = n <= 8;
    if(!o.pore) return 'The wall is shut, so nothing crosses. The molecules [[tag|still wander]] all the time.';
    if(o.two) return 'Each dye spreads by its own numbers, as if the other were not there. No molecule of either one aims for a side.';
    if(o.t < 4) return (o.from[0] === o.from[1] ? 'Both sides started equal.' : !o.from[1] ? 'All ' + n + ' started on the left.' : !o.from[0] ? 'All ' + n + ' started on the right.' : 'It started with ' + o.from[0] + ' on the left and ' + o.from[1] + ' on the right.') + ' Each molecule [[tag|wanders with no aim]]. Watch who crosses.';
    var c = 'In the last 10 seconds [[left|' + many(w.r) + ' crossed to the right]] and [[right|' + many(w.l) + ' to the left]]. ';
    if(few) return c + 'With so few molecules the numbers jump about. Chance has no plan.';
    if(near) return c + 'The sides are about even: molecules keep crossing, but net movement is near zero.';
    if((w.r - w.l) * d <= 0) return c + (w.r + w.l ? 'That is chance. ' : '') + 'On average more leave the ' + more + ', because more were there.';
    return c + 'More went from the ' + more + ' because more were there, not because they aim.';
  }
  /* the line under the road. o: { um, was } */
  function farLine(o){
    var t = say(time(o.um)), body = o.um < 100 ? ' That is fast enough for a cell.' : o.um <= 1000 ? ' Flatworms, which have no blood, are about this thin.' : ' A body this size needs flow, such as blood.', k = o.was ? o.um / o.was : 1;
    if(k === 1) return 'To wander ' + dist(+o.um.toPrecision(2)) + ', a sugar molecule in water typically takes [[time|' + t + ']].' + body;
    var a = k > 1 ? k : 1 / k, f = +(a * a).toPrecision(2); return 'You made the distance ' + big(a) + ' times ' + (k > 1 ? 'longer' : 'shorter') + ', so the wait is about ' + big(f) + ' times ' + (k > 1 ? 'longer' : 'shorter') + ': [[time|' + t + ']].' + body;
  }
  function num(v){ return String(Math.round(v * 100) / 100); }
  function big(v){ return v >= 1e12 ? num(v / 1e12) + ' trillion' : v >= 1e9 ? num(v / 1e9) + ' billion' : v >= 1e6 ? num(v / 1e6) + ' million' : v >= 1e4 ? String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ',') : num(v); }
  var PRESETS = [
    { id: 'all', label: 'All on one side', short: 'One side', groups: [{ left: 24, right: 0 }] },
    { id: 'some', label: '18 and 6', short: '18 and 6', groups: [{ left: 18, right: 6 }] },
    { id: 'even', label: 'Equal sides', short: 'Equal', groups: [{ left: 12, right: 12 }] },
    { id: 'six', label: 'Only six', short: 'Only six', groups: [{ left: 6, right: 0 }] },
    { id: 'two', label: 'Two dyes', short: 'Two dyes', groups: [{ left: 14, right: 0 }, { left: 0, right: 14 }] }
  ];

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'one', label: 'One molecule' }, { value: 'net', label: 'Net movement' }, { value: 'even', label: 'At equilibrium' }, { value: 'mix', label: 'Several substances' }, { value: 'far', label: 'How long, how far' }, { value: 'set', label: 'Set the start' }];
  var TOPIC = { one: 'diffusion-channels', net: 'diffusion-channels', even: 'diffusion-channels', mix: 'diffusion-channels', far: 'cell-theory-size', set: 'diffusion-channels' };
  var DYES = ['dye', 'sugar', 'ink', 'caffeine', 'food coloring', 'aspirin', 'vitamin C', 'urea'];
  function base(type, o){ o.type = type; o.topic = TOPIC[type]; return o; }
  function slips(key, list, tol){ return list.filter(function(m){ return isFinite(m.value) && Math.abs(m.value - key) > 2.2 * tol; }); }
  function choose(r, right, bad){
    var o = [{ key: 'ok', t: right }], w = {}; M.shuffle(r, bad.slice()).slice(0, 3).forEach(function(b, i){ o.push({ key: 'w' + i, t: b[0] }); w['w' + i] = b[1]; });
    return { options: M.shuffle(r, o), whys: w, answer: 'ok', key: 'ok' };
  }
  function mix(a, b){ Object.keys(b).forEach(function(k){ a[k] = b[k]; }); return a; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  var PLACES = [['a tank with a porous wall', 'the left side', 'the right side'], ['two dishes joined by a gap', 'dish A', 'dish B'], ['a gel block set in water', 'the gel', 'the water'], ['two chambers with a mesh between them', 'chamber 1', 'chamber 2'], ['a cell and the fluid around it', 'the cell', 'the fluid']];

  var GEN = {
    one: function(r){
      var id = r.pick(['next', 'next', 'chance', 'wish', 'wish', 'back', 'path']), S = r.pick(DYES), a = r.int(12, 34), b = r.int(1, Math.floor(a / 2)), o = { id: id, practice: '1', level: 'apply', diff: 2, view: 'tank', groups: [{ left: Math.min(a, 34), right: b }], todo: 'Choose the best answer.' }, c, q;
      if(id === 'next'){
        q = r.pick(['on the left, close to the pore', 'on the left, far from the pore', 'on the right, among the few']); var here = /right/.test(q);
        o.text = 'The tank holds ' + a + ' molecules of ' + S + ' on the left and ' + b + ' on the right. One of them is marked. It is ' + q + '. Which way will it move in the next instant?'; o.tag = here ? 1 : -1;
        c = choose(r, 'It cannot be known: any direction is as likely as any other', [
          here ? ['It stays on the right, because it has already diffused', 'It is not done. Molecules never stop moving, and some go back.'] : ['To the right, down the gradient', 'The gradient describes the whole crowd. No single molecule can sense it.'],
          here ? ['To the left, because the others are there', 'It cannot sense the others. Its next step has no aim.'] : ['To the right, because there is more room', 'It cannot sense room. Water knocks it about in every direction alike.'],
          ['Nowhere, until a neighbor pushes it', 'It is always moving. The push comes from water molecules, all the time.'],
          ['In a straight line to the pore', 'It would need to know where the pore is. It gets there only by chance.']]);
        o.hints = ['What does one molecule know about the numbers on each side?', 'Water hits it from all sides, billions of times a second.']; o.solution = ['Each step is random, so one molecule has no direction of its own.', 'Only the crowd has one: more leave the side where more are.'];
      } else if(id === 'chance'){
        var p = r.pick([5, 10, 15, 20, 25, 30]), sec = r.pick([1, 2, 5, 10, 30]); o.text = 'There are ' + a + ' ' + S + ' molecules on the left and ' + b + ' on the right. A molecule on the left has a ' + p + '% chance to cross the pore in the next ' + (sec === 1 ? 'second' : sec + ' seconds') + '. What is the chance for a molecule on the right?'; o.practice = '4';
        c = choose(r, 'Also ' + p + '%: the pore is the same from both sides', [
          ['0%, because molecules do not go up a gradient', 'Single molecules do go back. Fewer do, only because fewer are there.'],
          ['Less than ' + p + '%, because it is crowded on the left', 'The crowd does not hold it back. Dissolved molecules are far apart, with water between them.'],
          ['More than ' + p + '%, because it is pulled to the others', 'Nothing pulls it. Its steps have no aim.'],
          [Math.round(p * b / a * 10) / 10 + '%, in proportion to ' + b + ' and ' + a, 'The number that cross is in proportion. The chance of each one is not.']]);
        o.hints = ['Does the pore look different from the right?', 'Does the chance of one molecule depend on how many others there are?']; o.solution = ['Each molecule wanders in the same way, on either side.', 'So the chance is ' + p + '% for each. From the left about ' + num(a * p / 100) + ' cross, from the right about ' + num(b * p / 100) + '.'];
      } else if(id === 'wish'){
        var G = r.pick([
          ['Oxygen spreads into a cell that uses it up.', 'More O₂ enters than leaves, because there is more outside', [['O₂ moves in because the cell needs it', 'O₂ cannot know what the cell needs. It wanders in every direction.'], ['O₂ seeks the side with less O₂', 'A molecule cannot seek anything. More enter because more are outside.'], ['The cell pulls O₂ through its membrane', 'Diffusion takes no pull and no energy from the cell.'], ['O₂ moves in until it reaches balance, and then it stops', 'Net movement stops at balance. The molecules do not.']]],
          ['A drop of ink spreads in still water.', 'Each ink molecule wanders, and wandering carries most of them away from the crowd', [['The ink molecules try to get away from each other', 'They cannot try. They hardly meet each other, only water.'], ['The ink molecules want to fill the empty space', 'A molecule has no wants. It is knocked about by water.'], ['The water pulls the ink outward', 'Water pushes from all sides alike, not outward.'], ['Ink is pushed outward by the pressure in the drop', 'The water around the drop is under the same pressure. The spreading comes from random motion.']]],
          ['The smell of an orange fills a room.', 'Scent molecules fly at random, and there are far more ways to be spread out than bunched up', [['Scent molecules head for the empty corners', 'They cannot tell where a corner is. Their paths are random.'], ['The orange pushes the scent across the room', 'Once a molecule is in the air, the orange does nothing to it.'], ['Scent spreads until it is even, and then hangs still', 'It keeps flying at the same speed. Only the pattern stays the same.'], ['Scent molecules look for noses', 'Some reach your nose by chance, and most do not.']]],
          ['CO₂ leaves a leaf at night.', 'More CO₂ wanders out than in, because respiration keeps the level inside higher', [['CO₂ leaves because the leaf has no use for it', 'Use does not matter. The numbers inside and outside do.'], ['CO₂ only moves outward at night', 'Some also moves in. Fewer do, because fewer are outside.'], ['The leaf pumps CO₂ out', 'No pump is needed. CO₂ slips through the pores by diffusion.'], ['CO₂ knows that there is less of it outside', 'A molecule knows nothing. The difference is in the numbers.']]],
          ['Sugar spreads from a cube at the bottom of a cup of tea.', 'Sugar molecules wander in all directions, and on balance more leave the crowded bottom', [['Sugar rises because it wants to even out', 'Molecules have no goal. Evening out is what random motion leads to.'], ['Sugar moves only upward until it is even', 'Some wander back down all the time. More go up while more are below.'], ['The cup must be stirred, since molecules do not move by themselves', 'They move all the time. Stirring only makes it faster.'], ['The heat pushes the sugar toward the top', 'Heat makes the steps faster. It gives them no direction.']]],
          ['Salt leaves a pickle in fresh water.', 'Salt ions cross both ways, and more go out because more are inside', [['Salt goes out because fresh water attracts it', 'The ions wander. More are inside, so more get out.'], ['Salt goes out and none comes back in', 'Some do come back. They are fewer, because fewer are outside.'], ['The pickle squeezes the salt out', 'No squeeze is needed. Random motion does it.'], ['Salt tries to make both sides equal', 'It tries nothing. Equal sides are where the two flows match.']]]]);
        o.practice = '1'; o.text = G[0] + ' ' + r.pick(['Which sentence explains it without giving the molecules a wish or an aim?', 'Which explanation would a biologist accept?', 'Which sentence is right?', 'A friend asks why. What is the best answer?']); o.groups = [{ left: a, right: b }]; c = choose(r, G[1], G[2]);
        o.hints = ['Cross out every sentence in which a molecule knows, seeks or stops.', 'Look for numbers and random motion.']; o.solution = ['Molecules move at random, all the time.', 'The spreading comes from numbers: more leave the place where more are.'];
      } else if(id === 'back'){
        var m = r.int(2, 9); o.text = 'A marked ' + S + ' molecule crosses from the crowded left side (' + a + ' molecules) to the right side (' + b + '). ' + m + ' seconds later it crosses back to the left. What does that show?';
        c = choose(r, 'Nothing odd: every molecule wanders both ways', [['It moved up its gradient, so the cell must have spent energy', 'Active transport moves many molecules uphill, on balance. One that wanders back needs no energy.'], ['Diffusion has stopped', 'Diffusion is the result of the whole crowd. One molecule says little about it.'], ['The gradient has turned around', 'Compare the numbers: ' + a + ' and ' + b + '. The left still has more.'], ['The molecule was pulled back by the others', 'Dissolved molecules do not pull each other back. It wandered.']]);
        o.hints = ['Does one crossing tell you what the crowd does?', 'Which way does net movement go while ' + a + ' are left and ' + b + ' right?']; o.solution = ['One molecule can go either way at any time.', 'Net movement is still to the right, because more molecules are on the left.'];
      } else {
        var tt = r.int(5, 600), x = Math.round(Math.sqrt(2 * D * tt) / 10) * 10; o.text = 'Between two knocks a sugar molecule in water races along at more than 100 meters a second. Yet after ' + tt + ' seconds it is typically only about ' + x + ' µm from its start. Why so near?';
        c = choose(r, 'It changed direction all the time, so most steps canceled out', [['It slowed down', 'It stays as fast as before, as long as the water is as warm. But it keeps turning.'], ['It ran out of energy', 'Its motion comes from heat, and that does not run out in warm water.'], ['It had reached equilibrium and stopped', 'It never stopped. Its path has no straight run.'], ['The other molecules held it in place', 'They did not hold it. They knocked it in a new direction each time.']]);
        o.hints = ['How can a long path end close to its start?', 'Think of someone who takes each step in a random direction.']; o.solution = ['Water knocks the molecule in a new direction billions of times a second.', 'That is why diffusion is quick over a cell and very slow over a hand’s width.'];
      }
      return base('one', mix(o, c));
    },

    net: function(r){
      var ask = r.pick(['diff', 'chance', 'chance', 'after', 'back', 'end', 'end']), S = r.pick(DYES), o = { ask: ask, view: 'tank', practice: '4', level: 'apply', diff: 3, unit: 'molecules', todo: 'Give a whole number.', tol: 0.45 }, L, R, c, p, key, sl;
      if(ask === 'diff'){ var u = r.pick([1, 10, 100, 1000]), x = r.int(12, 90) * u, y = r.int(2, 11) * u * r.pick([1, 1, 2]); if(y >= x) y = u; var sd = r.pick(['left', 'right']); key = x - y; o.diff = 2; o.groups = [sd === 'left' ? { left: 26, right: 9 } : { left: 9, right: 26 }]; o.unit = 'a second'; o.tol = 0.45; o.key = key; o.text = 'Each second ' + x + ' ' + S + ' molecules cross the pore from the ' + sd + ' and ' + y + ' cross from the other side. How large is the net movement?'; sl = [{ value: x, why: 'That leaves out the ones that come back.' }, { value: x + y, why: 'That is all the crossings. Net means the difference.' }]; o.hints = ['Net movement is what is left when you take the two flows away from each other.', x + ' go one way and ' + y + ' the other.']; o.solution = [x + ' − ' + y + ' = ' + key + ' a second.', 'It goes away from the ' + sd + ', where more molecules are.']; }
      else {
        c = r.pick([4, 5, 10, 20]); do { L = c * r.int(2, Math.floor(200 / c)); R = c * r.int(1, Math.floor(200 / c)); } while(L <= R * 1.25 || L > 200); p = 100 / c; o.groups = [{ left: Math.max(4, Math.round(L / (L + R) * 32)), right: Math.max(1, Math.round(R / (L + R) * 32)) }]; o.L = L; o.R = R; o.c = c;
        var lead = 'There are ' + L + ' ' + S + ' molecules on the left and ' + R + ' on the right. ';
        if(ask === 'chance'){ key = (L - R) / c; o.text = lead + 'In one minute each molecule has a ' + p + '% chance to cross, from either side. On average, by how many do the crossings to the right beat those to the left?'; sl = [{ value: L / c, why: 'That many go right. Take away those that come back.' }, { value: (L + R) / c, why: 'That is all crossings in both directions. Take the difference.' }, { value: L - R, why: 'That is the difference in numbers. Only ' + p + '% of them cross.' }]; o.hints = ['Work out how many cross from each side.', 'From the left: ' + p + '% of ' + L + ' = ' + L / c + '.']; o.solution = ['To the right: ' + p + '% of ' + L + ' = ' + L / c + '.', 'To the left: ' + p + '% of ' + R + ' = ' + R / c + '.', 'Net: ' + L / c + ' − ' + R / c + ' = ' + key + ' to the right.']; }
        else if(ask === 'after'){ key = L - L / c + R / c; o.text = lead + 'In one minute each molecule has a ' + p + '% chance to cross, from either side. About how many are on the left after that minute?'; sl = [{ value: L - L / c, why: 'Some also came in from the right.' }, { value: R + L / c - R / c, why: 'That is the right side.' }, { value: L - R, why: 'Work with the ones that cross: ' + p + '% of each side.' }, { value: (L + R) / 2, why: 'That is where it ends after a long time, not after one minute.' }]; o.hints = ['The left loses some and gains some.', 'It loses ' + L / c + '. How many come in?']; o.solution = ['Out: ' + p + '% of ' + L + ' = ' + L / c + '.', 'In: ' + p + '% of ' + R + ' = ' + R / c + '.', L + ' − ' + L / c + ' + ' + R / c + ' = ' + key + '.']; }
        else if(ask === 'back'){ key = R / c; o.text = lead + 'In one minute each molecule has a ' + p + '% chance to cross, from either side. About how many move from the right to the left?'; sl = [{ value: 0, why: 'Not zero. Molecules on the right wander too, and some find the pore.' }, { value: L / c, why: 'That is how many go the other way.' }, { value: (L - R) / c, why: 'That is the net movement. The question asks for one direction.' }]; o.tol = Math.min(0.45, key * 0.2); o.hints = ['Do molecules on the right stand still?', 'Take ' + p + '% of the ones on the right.']; o.solution = [p + '% of ' + R + ' = ' + key + '.', 'They go “up” the gradient, by chance. More go down it, so the net is to the right.']; }
        else { var vol = r.pick([1, 1, 2, 3, 4]), tot = L + R; tot = Math.round(tot / (1 + vol)) * (1 + vol); R = tot - L; if(R < 1){ L = tot - 1; R = 1; } o.L = L; o.R = R; o.vol = vol; key = tot / (1 + vol) * vol; o.text = 'There are ' + L + ' ' + S + ' molecules on the left and ' + R + ' on the right. ' + (vol === 1 ? 'Both sides hold the same amount of water.' : 'The right side holds ' + ['', '', 'twice', 'three times', 'four times'][vol] + ' as much water as the left.') + ' About how many are on the right after a very long time?'; sl = [{ value: tot, why: 'They do not all end up there. They wander back as well.' }, { value: tot / 2, why: 'Equal numbers would be right for equal amounts of water. Here the concentrations must match.' }, { value: tot / (1 + vol), why: 'That is the left side.' }]; o.hints = [vol === 1 ? 'Where do the two flows match?' : 'At the end the number per amount of water is the same on both sides.', 'There are ' + tot + ' in all' + (vol === 1 ? '.' : ', spread over ' + (1 + vol) + ' equal parts of water.')]; o.solution = ['In all: ' + L + ' + ' + R + ' = ' + tot + '.', vol === 1 ? 'Half on each side: ' + key + '.' : 'Parts of water: 1 + ' + vol + ' = ' + (1 + vol) + '. Each holds ' + tot / (1 + vol) + '.'].concat(vol === 1 ? [] : ['Right side: ' + vol + ' × ' + tot / (1 + vol) + ' = ' + key + '.'], ['The count goes on wobbling around that number.']); }
      }
      o.key = key; o.slips = slips(key, sl, o.tol); return base('net', o);
    },

    even: function(r){
      var id = r.pick(['what', 'what', 'rate', 'wob', 'wob', 'add', 'gone']), S = r.pick(DYES), P = r.pick(PLACES), n = r.int(10, 17), k = r.pick([20, 50, 200, 400, 3000, 8000, 60000]) * r.int(1, 9), o = { id: id, view: 'tank', practice: '1', level: 'apply', diff: 2, groups: [{ left: n, right: n }], run: true, todo: 'Choose the best answer.' }, c, K = String(k).replace(/\B(?=(\d{3})+$)/g, ',');
      if(id === 'what'){
        o.text = cap(S) + ' has spread evenly through ' + P[0] + '. ' + r.pick(['What are its molecules doing now?', 'What goes on at the border between ' + P[1] + ' and ' + P[2] + '?', 'Which sentence is true now?']);
        c = choose(r, 'They keep crossing, equally many each way', [['They have stopped moving', 'Heat keeps them moving. Only net movement has stopped.'], ['They move, but none crosses any more', 'Nothing holds them back. They cross both ways.'], ['They go on moving to ' + P[2], 'Then ' + P[2] + ' would fill up. Equally many come back.'], ['They stay where they are, because there is no gradient left to push them', 'A gradient never pushed them. They wander with or without one.']]);
        o.hints = ['Does the water still knock the molecules about?', 'What must be true of two flows if the numbers do not change?']; o.solution = ['Molecules never stop: this is dynamic equilibrium.', 'As many cross one way as the other, so the numbers hold.'];
      } else if(id === 'rate'){
        o.text = 'At equilibrium about ' + K + ' ' + S + ' molecules a second go from ' + P[1] + ' to ' + P[2] + '. About how many go from ' + P[2] + ' to ' + P[1] + '?'; o.practice = '5';
        c = choose(r, 'About ' + K + ' a second', [['None', 'Then ' + P[2] + ' would keep filling up. That is no equilibrium.'], ['About half as many', 'Then the number in ' + P[2] + ' would still be rising.'], ['It depends on how large ' + P[2] + ' is', 'Size decides how many are there. At equilibrium the two flows are equal all the same.'], ['It cannot be known, since the motion is random', 'One molecule cannot be known. The average of very many can.']]);
        o.hints = ['The numbers on both sides no longer change.', 'What flows in must equal what flows out.']; o.solution = ['Equilibrium means that the two flows are equal: about ' + K + ' each way.', 'The net movement is zero.'];
      } else if(id === 'wob'){
        var a = r.pick([4, 6, 8, 10, 16]), b = r.pick(['a million', 'two million', 'a billion', '60 million', '500 million']); o.text = 'Tank A holds ' + a + ' ' + S + ' molecules, tank B holds ' + b + '. Both have been open for hours. In which one are the two sides more often clearly unequal, such as ' + (a / 2 + (a > 8 ? 3 : 2)) + ' to ' + (a / 2 - (a > 8 ? 3 : 2)) + '?'; o.practice = '6'; o.diff = 3; o.level = 'analyze'; o.groups = [{ left: a / 2, right: a / 2 }];
        c = choose(r, 'Tank A: with few molecules, chance shows', [['Tank B: more molecules make more disorder', 'More molecules even out. Their ups and downs cancel.'], ['Neither: after hours both are exactly equal', 'Exactly equal is only the average. Molecules go on crossing.'], ['Both alike, since every molecule moves at random', 'Each one does. But with ' + b + ' of them, chance hardly shows in the total.'], ['Tank A, because its molecules have more room to aim', 'They have no aim, whatever the room. It is about how many there are.']]);
        o.hints = ['Toss 6 coins, then 6 million. Which gives a lopsided result more often?', 'How much does one crossing change the split in each tank?']; o.solution = ['With ' + a + ' molecules, one crossing changes the picture.', 'With ' + b + ' the two sides stay equal to within a tiny fraction.', 'That is why diffusion looks steady although each molecule is random.'];
      } else if(id === 'add'){
        o.text = cap(S) + ' is at equilibrium in ' + P[0] + '. Then more of it is added to ' + P[1] + '. What happens?'; o.practice = '6'; o.groups = [{ left: n + 10, right: n }]; o.run = false;
        c = choose(r, 'Net movement to ' + P[2] + ' until the two flows match again', [['Nothing: equilibrium was already reached', 'The numbers have changed, so the flows no longer match.'], ['All the added molecules cross to ' + P[2], 'They spread over both. Many of the new ones stay, and some old ones cross.'], ['The new molecules push the old ones across', 'No pushing. More molecules in ' + P[1] + ' means more that wander out of it.'], ['Net movement to ' + P[1] + ', where more are', 'More leave the side that has more.']]);
        o.hints = ['Which side now loses more molecules each second?', 'More in ' + P[1] + ' means more that wander out of it.']; o.solution = ['Now more leave ' + P[1] + ' than come in.', 'The difference shrinks until the flows are equal again, at a higher level on both sides.'];
      } else {
        o.text = 'A cell takes up ' + S + ' by diffusion and changes each molecule into something else at once. Outside there is plenty. Will the inside and outside ever become equal?'; o.practice = '6'; o.level = 'analyze'; o.diff = 3; o.groups = [{ left: 28, right: 4 }]; o.run = false;
        c = choose(r, 'No: the level inside stays low, so more keeps coming in than going out', [['Yes: diffusion always ends in equal numbers', 'Only if nothing is used up on the way.'], ['No, because the cell pulls it in', 'Nothing is pulled. The cell only keeps the number inside low.'], ['Yes, and then the molecules stop', 'Molecules never stop, and here the two sides do not become equal.'], ['No, because molecules inside cannot leave', 'They could. There are hardly any, so few do.']]);
        o.hints = ['What happens to each molecule that gets in?', 'If the number inside stays low, how many can wander out?']; o.solution = ['The molecules inside are used up, so few are there to wander out.', 'The gradient stays, and so does the net movement inward. Oxygen enters your cells in this way.'];
      }
      return base('even', mix(o, c));
    },

    mix: function(r){ // three substances, each by its own numbers
      var T0 = ['O₂', 'CO₂', 'urea', 'glucose', 'ethanol', 'glycerol', 'caffeine', 'lactate'], N = M.shuffle(r, T0).slice(0, 3), ask = r.pick(['all', 'all', 'which', 'effect']), dirs, i, V, o, c;
      do { V = N.map(function(){ var k = r.pick([1, 1, 2, 5]), a = r.int(1, 12) * k, e = r() < 0.25 ? a : r.int(1, 12) * k; return [a, e]; }); dirs = V.map(function(v){ return v[0] > v[1] ? 'in' : v[0] < v[1] ? 'out' : 'no net'; }); } while(V.some(function(v){ return v[0] !== v[1] && Math.abs(v[0] - v[1]) < 0.25 * Math.max(v[0], v[1]); }) || dirs[0] === dirs[1] && dirs[1] === dirs[2]);
      function w(d){ return d === 'no net' ? 'no net movement' : d; } function tab(D0){ return N.map(function(n, q){ return n + ' ' + w(D0[q]); }).join(', '); }
      var tot = [0, 1].map(function(q){ return V.reduce(function(s, v){ return s + v[q]; }, 0); }), data = N.map(function(n, q){ return cap(n) + ': ' + V[q][0] + ' mM outside, ' + V[q][1] + ' inside'; }).join('. ') + '.', flip = dirs.map(function(d){ return d === 'in' ? 'out' : d === 'out' ? 'in' : d; }), byTot = tot[0] >= tot[1] ? 'in' : 'out';
      o = { ask: ask, view: 'mix', names: N, vals: V, dirs: dirs, practice: '5', level: 'analyze', diff: 3, todo: 'Look at one substance at a time.', groups: V.map(function(v){ var s = Math.min(1, 12 / Math.max(v[0], v[1])); return { left: Math.max(1, Math.round(v[0] * s)), right: Math.max(1, Math.round(v[1] * s)) }; }) };
      V.forEach(function(v, q){ if(v[0] === v[1]) o.groups[q].right = o.groups[q].left; });
      if(ask === 'all'){
        o.text = 'All three cross this membrane by diffusion. ' + data + ' Which way does each one go, on balance?';
        var bad = [[tab(flip), 'Net movement goes from the higher number to the lower one, for each substance.'], ['All three ' + byTot + ', since the total is higher ' + (byTot === 'in' ? 'outside' : 'inside'), 'The total does not matter. Each substance follows its own numbers.']];
        for(i = 0; i < 3; i++){ var q2 = dirs.slice(); q2[i] = q2[i] === 'no net' ? (r() < 0.5 ? 'in' : 'out') : r() < 0.5 ? 'no net' : flip[i]; bad.push([tab(q2), 'Look again at ' + N[i] + ': ' + V[i][0] + ' outside, ' + V[i][1] + ' inside.']); }
        var seen = {}; seen[tab(dirs)] = 1; bad = bad.filter(function(b){ if(seen[b[0]]) return false; seen[b[0]] = 1; return true; }); c = choose(r, tab(dirs), bad);
      } else if(ask === 'which'){
        i = r.int(0, 2); while(dirs[i] === 'no net') i = (i + 1) % 3; o.i = i; o.text = 'All three cross this membrane by diffusion. ' + data + ' Which sentence about ' + N[i] + ' is right?';
        c = choose(r, 'It crosses both ways, and more of it goes ' + dirs[i], [['It crosses only ' + (dirs[i] === 'in' ? 'inward' : 'outward'), 'Molecules on the other side wander as well. Some of them cross back.'], ['More of it goes ' + (dirs[i] === 'in' ? 'out' : 'in'), 'Compare its own numbers: ' + V[i][0] + ' outside, ' + V[i][1] + ' inside.'], ['It cannot move until ' + N[(i + 1) % 3] + ' has reached equilibrium', 'The substances do not wait for each other.'], ['Its direction depends on the total of all three', 'Each substance follows its own numbers.']]);
      } else {
        i = r.int(0, 2); while(dirs[i] === 'no net') i = (i + 1) % 3; var j = (i + r.int(1, 2)) % 3, f = r.pick([2, 3, 4, 10]); o.i = i; o.j = j; o.f = f; o.text = 'All three cross this membrane by diffusion. ' + data + ' Now the ' + N[j] + ' outside is raised ' + f + ' times. What happens to the net movement of ' + N[i] + '?'; o.practice = '6';
        c = choose(r, 'Nothing: it still goes ' + dirs[i] + ', at the same rate', [['It turns around', 'Its own numbers have not changed, so its direction has not either.'], ['It slows down, because the ' + N[j] + ' is in the way', 'In thin solutions molecules are far apart. They hardly meet.'], ['It speeds up, because the ' + N[j] + ' carries it along', 'In simple diffusion each molecule wanders alone.'], ['It stops until the ' + N[j] + ' has spread', 'They do not wait for each other. Both spread at the same time.']]);
      }
      o.hints = ['Cover the other two and look at one substance.', 'Net movement goes from the higher number to the lower. Equal numbers: no net movement.']; o.solution = N.map(function(n, q){ return cap(n) + ': ' + V[q][0] + ' outside, ' + V[q][1] + ' inside, so ' + (dirs[q] === 'no net' ? 'no net movement.' : 'net movement ' + dirs[q] + '.'); });
      if(ask === 'effect') o.solution.push('More ' + N[o.j] + ' changes nothing for ' + N[o.i] + '.'); return base('mix', mix(o, c));
    },

    far: function(r){
      var ask = r.pick(['time', 'time', 'time', 'back', 'times', 'form', 'form']), W0 = r.pick([['a sugar molecule', 400, 900], ['an oxygen molecule', 1500, 2600], ['a dye molecule', 200, 700], ['a small protein', 60, 160], ['a signal molecule', 100, 900], ['a drug molecule', 200, 800]]), S = W0[0], key, sl, k, x, t, u, x9, o = { ask: ask, view: 'far', practice: '4', level: 'apply', diff: 3, todo: 'Give a number.' };
      if(ask === 'form'){
        var d0 = r.pick([100, 200, 400, 500, 800, 1000, 2000].filter(function(v){ return v >= W0[1] && v <= W0[2]; })); do { x = r.pick([10, 20, 30, 40, 50, 60, 80, 100, 200, 300, 400, 500]); t = x * x / (2 * d0); } while(t < 0.05 || t > 900 || Math.abs(t * 1000 - Math.round(t * 1000)) > 1e-9); key = t; o.um = x; o.unit = 's'; o.D = d0; o.x = x;
        o.text = 'For ' + S + ' in water, D = ' + d0 + ' µm² per second. About how long does it take to wander ' + x + ' µm? Use t = x² ÷ (2D).'; sl = [{ value: x / (2 * d0), why: 'Square the distance first: ' + x + ' × ' + x + '.' }, { value: x * x / d0, why: 'The formula divides by 2D, not by D.' }, { value: x * x * 2 * d0, why: 'Divide by 2D. A molecule that wanders faster needs less time.' }, { value: x * x / 2 * d0, why: 'Both the 2 and the D are under the line.' }];
        o.hints = ['x² = ' + x * x + ' and 2D = ' + 2 * d0 + '.', 'Divide the first by the second.']; o.solution = ['x² = ' + x + ' × ' + x + ' = ' + x * x + ' µm².', x * x + ' ÷ ' + 2 * d0 + ' = ' + num3(key) + ' seconds.'];
      } else {
        do { k = r.pick([2, 3, 4, 5, 10, 20]); x = r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400, 500, 600, 800, 1000]); u = r.pick(['ms', 's', 'minutes']); t = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50]); x9 = x * x / (2 * t * { ms: 0.001, s: 1, minutes: 60 }[u]); } while(x9 < W0[1] || x9 > W0[2]); o.um = Math.min(1e6, x * k); o.k = k; o.x = x; o.t = t;
        if(ask === 'time'){ var up = r() < 0.7; key = up ? t * k * k : t; o.unit = u; var x1 = up ? x : x * k, t1 = up ? t : t * k * k, x2 = up ? x * k : x; o.um = x2; o.text = cap(S) + ' typically takes ' + t1 + ' ' + u + ' to wander ' + dist(x1) + '. About how long does it take for ' + dist(x2) + '?'; sl = up ? [{ value: t * k, why: 'That would fit a straight run. A wanderer needs the square: ' + k + ' × ' + k + '.' }, { value: t, why: 'It has farther to go.' }, { value: t / k, why: 'A longer way takes longer.' }] : [{ value: t * k, why: 'That would fit a straight run. For a wanderer divide by ' + k + ' × ' + k + '.' }, { value: t1 * k * k, why: 'The way is shorter now, so the time is too.' }]; o.hints = ['How many times ' + (up ? 'longer' : 'shorter') + ' is the new way?', k + ' times ' + (up ? 'as far takes ' : 'less far takes 1/') + (up ? k + ' × ' + k + ' = ' + k * k + ' times as long.' : k * k + ' of the time.')]; o.solution = ['The way is ' + k + ' times ' + (up ? 'as long' : 'shorter') + '.', 'The time changes with the square: ' + k + ' × ' + k + ' = ' + k * k + '.', t1 + (up ? ' × ' : ' ÷ ') + k * k + ' = ' + key + ' ' + u + '.']; }
        else if(ask === 'back'){ key = x * k; o.unit = x * k >= 1000 && u === 'minutes' ? 'µm' : 'µm'; o.diff = 4; o.level = 'analyze'; o.text = cap(S) + ' typically wanders ' + x + ' µm in ' + t + ' ' + u + '. About how far does it get in ' + t * k * k + ' ' + u + '?'; sl = [{ value: x * k * k, why: 'Time is ' + k * k + ' times as long, but distance grows only with the square root.' }, { value: x * k * k / 2, why: 'Take the square root of ' + k * k + ', not half of it.' }]; o.hints = ['The time is ' + k * k + ' times as long.', 'Distance goes with the square root of time. The square root of ' + k * k + ' is ' + k + '.']; o.solution = [t * k * k + ' ÷ ' + t + ' = ' + k * k + ' times the time.', 'Square root: ' + k + ' times the distance.', k + ' × ' + x + ' = ' + key + ' µm.']; }
        else { var y = r.pick(['An egg cell grows until it is', 'A fat cell grows until it is', 'A muscle cell grows until it is', 'A nerve cell’s body grows until it is', 'An algal cell grows until it is']); key = k * k; o.unit = 'times'; o.diff = 2; o.text = y + ' ' + k + ' times as ' + 'wide' + '. How many times as long does it take ' + S + ' to wander across?'; sl = [{ value: k, why: 'That would fit a straight run. Wandering takes the square of it.' }, { value: 2 * k, why: 'Multiply ' + k + ' by itself, not by 2.' }, { value: k * k * k, why: 'That is how the volume grows. Time grows with the square.' }]; if(k === 2) sl = sl.filter(function(s0){ return s0.value !== 4; }); o.hints = ['Time grows with the square of the distance.', k + ' × ' + k + '.']; o.solution = ['Time goes with distance × distance.', k + ' × ' + k + ' = ' + key + ' times as long.', 'This is one reason why cells stay small.']; }
      }
      o.key = key; o.tol = ask === 'form' ? Math.max(0.0006, key * 0.03) : Math.max(0.05, key * 0.02); o.slips = slips(key, sl, o.tol); return base('far', o);
    },

    /* the student drags the start; the picture shows only the numbers, never the net, until Check */
    set: function(r){
      for(;;){
        var N = r.pick([12, 16, 20, 24, 28, 30, 32, 36, 40]), c = r.pick([2, 3, 4, 5, 6, 8]), k = r.pick(['net', 'net', 'net', 'even', 'one']), dir = r.pick([1, -1]), n = r.int(1, 8), L, t, hints, sol, D0 = dir > 0 ? 'right' : 'left', O = dir > 0 ? 'left' : 'right', S = r.pick(DYES);
        if(k === 'net'){ if(n * c > N || (N + n * c) % 2) continue; L = (N + dir * n * c) / 2; t = 'The tank holds ' + N + ' ' + S + ' molecules. In 10 seconds 1 in ' + c + ' of them crosses, from either side. Set the start so that on average ' + n + ' more ' + (n === 1 ? 'goes' : 'go') + ' to the ' + D0 + ' than to the ' + O + '.'; hints = ['More cross to the ' + D0 + ' when more start on the ' + O + '.', 'You need a difference of ' + n + ' × ' + c + ' = ' + n * c + ' molecules between the sides.']; sol = ['The difference must be ' + n + ' × ' + c + ' = ' + n * c + '.', 'With ' + N + ' in all: ' + L + ' on the left and ' + (N - L) + ' on the right.']; }
        else if(k === 'even'){ if(N % 2) continue; L = N / 2; n = 0; t = 'The tank holds ' + N + ' ' + S + ' molecules. In 10 seconds 1 in ' + c + ' of them crosses, from either side. Set the start so that there is no net movement, although molecules cross.'; hints = ['Net movement is zero when as many go one way as the other.', 'The chance is the same for each molecule, so the numbers must be the same too.']; sol = ['Equal numbers, equal flows: ' + L + ' and ' + L + '.', 'About ' + num(L / c) + ' cross each way, and the net is zero.']; }
        else { n = r.int(1, 6); L = dir > 0 ? n * c : N - n * c; if(n * c >= N || n * c === N / 2) continue; t = 'The tank holds ' + N + ' ' + S + ' molecules. In 10 seconds 1 in ' + c + ' of them crosses, from either side. Set the start so that on average ' + n + ' ' + (n === 1 ? 'crosses' : 'cross') + ' from the ' + O + ' to the ' + D0 + ', whatever comes back.'; hints = ['Only the number on the ' + O + ' decides how many leave it.', '1 in ' + c + ' of them must be ' + n + '. How many is that?']; sol = [n + ' × ' + c + ' = ' + n * c + ' molecules must be on the ' + O + '.', 'That is ' + L + ' on the left and ' + (N - L) + ' on the right.']; }
        if(L < 0 || L > N) continue; var st; do { st = r.int(0, N); } while(Math.abs(st - L) < 3);
        return base('set', { goal: k, view: 'tank', N: N, c: c, n: n, dir: dir, groups: [{ left: st, right: N - st }], start: st, way: L, key: L, practice: '6', level: 'analyze', diff: k === 'even' ? 2 : 3, text: t, todo: 'Drag the start, then press Check.', hints: hints, solution: sol });
      }
    }
  };
  function num3(v){ return String(+v.toPrecision(3)); }
  function generate(r, type){ return GEN[type || r.pick(TYPES).value](r); }
  function readNum(raw){ var s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/(molecules|molecule|persecond|asecond|milliseconds?|seconds?|secs?|minutes?|mins?|hours?|timesaslong|times|micrometers?|microns?|um|µm|μm|ms|s|x|\.)+$/, '').replace(/^(about|~|≈|\+)+/, ''); if(!s) return String(raw || '').trim() ? NaN : null; if(/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); s = s.replace(',', '.'); var q = /^(\d+\.?\d*)\/(\d+\.?\d*)$/.exec(s); if(q && +q[2]) return q[1] / q[2]; return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; }
  function check(p, a){
    if(p.type === 'set'){
      if(a === p.way) return { ok: true, why: [] }; var l = a / p.c, rr = (p.N - a) / p.c, net = l - rr, lead = 'Here about ' + num(l) + ' go right and ' + num(rr) + ' go left. ';
      if(p.goal === 'even') return { ok: false, why: [lead + 'You want the two to be equal.'] };
      if(p.goal === 'one') return { ok: false, why: [lead + 'You want ' + p.n + ' to go ' + (p.dir > 0 ? 'right' : 'left') + '.'] };
      return { ok: false, why: [lead + (net === 0 ? 'The net is zero.' : 'The net is ' + num(Math.abs(net)) + ' to the ' + (net > 0 ? 'right' : 'left') + '.') + ' You want ' + p.n + ' to the ' + (p.dir > 0 ? 'right' : 'left') + '.'] };
    }
    if(p.options){ if(!a) return { blank: true, why: ['Choose an answer.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] }; }
    var n = readNum(a); if(n == null) return { blank: true, why: ['Type a number.'] }; if(isNaN(n)) return { blank: true, why: ['Type one number, such as 12.'] };
    if(Math.abs(n - p.key) <= p.tol + 1e-9) return { ok: true, why: [] };
    var s = p.slips.filter(function(m){ return Math.abs(n - m.value) <= Math.max(p.tol / 2, Math.abs(m.value) * 0.004); })[0]; if(s) return { ok: false, why: [s.why] };
    return { ok: false, why: ['Not yet. Your number is too ' + (n > p.key ? 'high' : 'low') + '. ' + (p.type === 'far' ? 'Time goes with the square of the distance.' : 'Work out the crossings from each side first.')] };
  }
  M.register('randomWalkLab', { H: H, SPEED: SPEED, TURN: TURN, WIN: WIN, GATE: GATE, PORE: PORE, D: D, sim: sim, wobble: wobble, time: time, stretch: stretch, STOPS: STOPS, THINGS: THINGS, say: say, dist: dist, like: like, line: line, farLine: farLine, PRESETS: PRESETS, TYPES: TYPES, readNum: readNum, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
