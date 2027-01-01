/* Change Blindness Lab model: IpsMath.changeBlindnessLab (docs/tools-v2-change-blindness-lab-brief.md). OWNED BY THIS TOOL ONLY. Pure functions, no
   DOM: the page, the validator (scripts/lib/intropsychology-tool-checks/change-blindness-lab.mjs) and the test run this code.

   There is no model of the reader. This file holds
     COVERS, now(cover, t, fx)  what the picture shows t seconds after a round starts: { v: 0 | 1 which version, mix: 0..1 how much of version 1,
                                veil: 0..1 how far the plain cover is up, wagon: left edge in widths of the picture or null, close: 0 | 1 film framing }
                                fx: where the changing thing stands, 0 left to 1 right. SAFETY (blocking): the veil goes up and down once in PERIOD seconds,
                                far under three flashes a second, softly, in a middle tone (the page takes the picture's own average color).
     SPOTS                      the things that can change: [name, first look, second look, 'c' what the scene is about | 'm' background]
     sentence(o)                the line under the picture
     DATA                       published group results; TYPES, generate(r, type), check(p, answer) */
(function(G){
  'use strict';
  var M = G.IpsMath; if(!M) return;
  var VIEW = 1.9, SOFT = 0.16, HOLD = 0.2, PERIOD = VIEW + 2 * SOFT + HOLD, PLAIN = 1.6, ROLL = [0.9, 3.7], WAGON = 4.4, WIDE = 0.42, CUT = 2.4, SLOW = 10, REST = 1.5;
  var COVERS = [{ value: 'none', label: 'Nothing' }, { value: 'blink', label: 'A blink' }, { value: 'wagon', label: 'A wagon' }, { value: 'cut', label: 'A film cut' }, { value: 'fade', label: 'A slow fade' }];
  function sm(t){ t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function now(cover, t, fx, wide){
    var o = { v: 0, mix: 0, veil: 0, wagon: null, close: 0 }, k, u; wide = wide || WIDE; t = Math.max(0, t);
    if(cover === 'none'){ o.v = Math.floor(t / PLAIN) % 2; }
    else if(cover === 'blink'){ k = Math.floor(t / PERIOD); u = t - k * PERIOD - VIEW; o.veil = u <= 0 ? 0 : u < SOFT ? sm(u / SOFT) : u < SOFT + HOLD ? 1 : sm((2 * SOFT + HOLD - u) / SOFT); o.v = (k + (u > SOFT + HOLD / 2 ? 1 : 0)) % 2; }
    else if(cover === 'wagon'){ k = Math.floor(t / WAGON); u = (t - k * WAGON - ROLL[0]) / (ROLL[1] - ROLL[0]); if(u > 0 && u < 1) o.wagon = -wide + (1 + wide) * u; o.v = (k + (u * (1 + wide) - wide / 2 > fx ? 1 : 0)) % 2; }
    else if(cover === 'cut'){ k = Math.floor(t / CUT); o.v = k % 2; o.close = k % 2; }
    else if(cover === 'fade'){ u = t % (2 * (SLOW + REST)); o.mix = u < REST ? 0 : u < REST + SLOW ? (u - REST) / SLOW : u < 2 * REST + SLOW ? 1 : 1 - (u - 2 * REST - SLOW) / SLOW; o.v = o.mix >= 0.5 ? 1 : 0; return o; }
    o.mix = o.v; return o;
  }
  var STEPS = { none: 2, blink: 4, wagon: 4, cut: 2, fade: 12 };
  function press(cover, n, fx){ // the calm version: what the n-th press of "Next look" shows. Nothing moves by itself
    var k = STEPS[cover], i = n % k, o = { v: 0, mix: 0, veil: 0, wagon: null, close: 0 };
    if(cover === 'blink'){ o.veil = i % 2; o.v = i >= 2 ? 1 : 0; } else if(cover === 'wagon'){ o.wagon = i % 2 ? Math.max(-0.04, Math.min(1.04 - WIDE, fx - WIDE / 2)) : null; o.v = i >= 2 ? 1 : 0; } else if(cover === 'fade'){ o.mix = i <= 6 ? i / 6 : (12 - i) / 6; o.v = o.mix >= 0.5 ? 1 : 0; return o; } else { o.v = i; if(cover === 'cut') o.close = i; }
    o.mix = o.v; return o;
  }
  var SPOTS = {
    chimney: ['the chimney', 'there', 'gone', 'm'], shutters: ['the shutters upstairs', 'open', 'closed', 'm'], door: ['the front door', 'green', 'blue', 'm'], lamp: ['the wall lamp', 'there', 'gone', 'm'],
    sign: ['the shop sign', 'a loaf', 'a fish', 'm'], clock: ['the clock', '3 o’clock', '8 o’clock', 'm'], cat: ['the cat in the window', 'there', 'gone', 'm'], box: ['the flower box', 'red', 'yellow', 'm'],
    laundry: ['the shirt on the line', 'there', 'gone', 'm'], roof: ['the roof', 'red', 'gray', 'm'], poster: ['the poster', 'a sun', 'a boat', 'm'], round: ['the round window', 'lit', 'dark', 'm'],
    flag: ['the flag', 'orange', 'purple', 'm'], vane: ['the weather rooster', 'looking left', 'looking right', 'm'], ivy: ['the ivy', 'high', 'low', 'm'], curtain: ['the curtains', 'red', 'green', 'm'],
    awning: ['the striped awning', 'red', 'blue', 'c'], crate: ['the crate of fruit', 'oranges', 'green apples', 'c'], scale: ['the scale on the counter', 'there', 'gone', 'm'], bananas: ['the bananas', 'there', 'gone', 'm'],
    scallop: ['the awning of the pottery stall', 'green', 'brown', 'c'], jar: ['the tall jar', 'there', 'gone', 'm'], price: ['the price board', '2', '5', 'm'],
    umbrella: ['the big umbrella', 'yellow', 'teal', 'c'], tulips: ['the bucket of tulips', 'pink', 'yellow', 'c'], can: ['the watering can', 'there', 'gone', 'm'],
    shirt: ['the shopper’s shirt', 'blue', 'green', 'c'], hat: ['the hat', 'on', 'off', 'c'], dog: ['the dog', 'there', 'gone', 'c'], barrel: ['the top barrel', 'there', 'gone', 'm'], bike: ['the bicycle', 'red', 'blue', 'c'], balloon: ['the balloon', 'red', 'green', 'c'], pigeons: ['the pigeons', 'three', 'two', 'm']
  };
  var IDS = Object.keys(SPOTS), PLURAL = { shutters: 1, bananas: 1, curtain: 1, pigeons: 1 };
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function change(id){ var s = SPOTS[id], it = PLURAL[id] ? 'They were' : 'It was'; return s[1] === 'there' ? it + ' there, then gone' : it + ' ' + s[1] + ', then ' + s[2]; }
  function secs(t){ return t < 9.95 ? M.fixed(Math.max(0.1, t), 1) + ' s' : Math.round(t) + ' s'; }
  function sentence(o){ // { phase: 'look' | 'found', cover, spot, time, shown, told, calm, guess }
    var W = { none: 'every second or two', blink: 'during each blink', wagon: 'each time the wagon rolls past', cut: 'at each film cut', fade: 'very slowly' };
    if(o.phase === 'look') return (o.calm ? 'Press “Next look”. One thing changes from look to look. ' : 'One thing in the street changes ' + W[o.cover] + '. ') + 'Tap it when you see it.' + (o.told ? ' It is somewhere in the light.' : '');
    var s = SPOTS[o.spot], a = 'It was [[spot|' + s[0] + ']]: ' + (s[1] === 'there' ? 'there, then gone' : s[1] + ', then ' + s[2]) + '. ';
    var why = { none: 'Nothing covered the change, so the jump itself pulls your eyes to the place.', blink: 'The blink makes the whole picture jump, so no single place pulls your eyes. You have to search thing by thing.', wagon: 'It changed behind the wagon. You saw the wagon move, and not the change.', cut: 'At a cut everything jumps, so one more difference does not stand out.', fade: 'It changed so slowly that there was no jump to catch your eyes.' }[o.cover];
    return a + why + (o.told && !o.shown && o.cover !== 'none' ? ' The light left you fewer things to check.' : o.guess === 'once' && !o.shown && o.time > 5 ? ' You expected to see it at once. Most people do.' : '');
  }

  /* ---- published group results (sources on "?" and in the brief) */
  var DATA = {
    flicker: { none: 0.9, main: 4.7, back: 10.9, who: 'Rensink, O’Regan and Clark, 1997' },
    beck: { who: 'Beck, Levin and Angelone, 2007', a: 'Not told to look for a change', say: 83, do: 38 },
    told: { who: 'Beck, Levin and Angelone, 2007', a: 'Told to look: share of the changes', say: 71, do: 78 } /* shares of trials, not of people: 20 of 22 people (91%) were right on most of their trials */,
    levin: { who: 'Levin and others, 2000', a: 'Changes in short films and real life', say: 83, do: 11 }
  };

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'which', label: 'Which blindness is it?' }, { value: 'faster', label: 'What is found faster?' }, { value: 'chart', label: 'Read the results' }, { value: 'help', label: 'What would help?' }, { value: 'claim', label: 'Which claim goes too far?' }], TOP = 'attention-perception';
  var NAMES = ['Ada', 'Ben', 'Chloe', 'Dev', 'Elif', 'Femi', 'Grace', 'Hugo', 'Ines', 'Jun', 'Kofi', 'Lena'];
  // N a name; each story takes one of a and one of b
  var CHANGE = [
    ['N asks a stranger for directions. Two people carry a door between them, and behind it another person takes the stranger’s place.', ['N goes on talking and notices nothing.', 'N says thank you to the new person and walks on.']],
    ['N watches a film. The camera cuts to another angle, and the glass on the table is now $.', ['N does not notice.', 'N only learns of it from a list of mistakes.'], ['full instead of half empty', 'on the other side of the plate', 'a mug']],
    ['N looks at a holiday photo on a phone. The screen goes dark for a moment, and when it lights up again $.', ['N looks straight at the photo and sees no difference.', 'N scrolls on.'], ['one of the boats is missing', 'the hotel has another color', 'a tree is gone']],
    ['N looks down to write a note. When N looks up, the teacher has $.', ['N does not notice.', 'N is surprised when a friend mentions it.'], ['taken off a red scarf', 'moved the map to the other wall', 'swapped the blue marker for a green one']],
    ['A clerk bends down behind the counter to get a form. A different clerk comes up and hands it to N.', ['N fills it in and notices nothing.', 'N takes the form and says thanks.']],
    ['During a card trick N looks away for a second. When N looks back, $.', ['N is sure that nothing has changed.', 'N does not see it.'], ['the back of every card has another color', 'the tablecloth has another color', 'the magician wears another tie']],
    ['A bus passes in front of a shop window. Before, there were three lamps in it. After, $.', ['N, who was looking at the window all along, sees no difference.', 'N looks on and does not notice.'], ['there are two', 'one of them is off', 'one of them is green']],
    ['N compares two versions of a page by flipping between them, with a blank moment in between. In the second one $.', ['N flips ten times and cannot find it.', 'N says they are the same.'], ['a whole picture is gone', 'the heading has another color', 'a button has moved']]
  ];
  var INATT = [
    ['N counts $ in a ball game. Meanwhile a person with an open umbrella walks right through the players.', ['Afterward N says there was no umbrella.', 'N gets the count right and did not see the umbrella.'], ['the passes of the white team', 'how often the ball bounces', 'the throws of one player']],
    ['N drives and searches for $. A cyclist rides toward the car in bright daylight.', ['N turns and says the bike came out of nowhere.', 'N brakes only when a passenger shouts.'], ['a parking space', 'a street name', 'a gap between the cars']],
    ['N reads a message while walking across the square. $ rides past on one wheel.', ['Asked a minute later, N saw nothing special.', 'N does not look up and later doubts that it happened.'], ['A clown', 'A person in a bear suit', 'A man with a parrot']],
    ['A radiologist checks a lung scan for small spots. Someone has placed the picture of $ in the scan.', ['The radiologist looks at that place and does not report it.', 'The report names two spots and nothing else.'], ['a gorilla', 'a paper clip', 'a rubber duck']],
    ['N runs behind a friend and watches the friend’s $. Next to the path two people act out a fight.', ['N noticed no fight.', 'N runs past and tells nobody.'], ['back', 'shoes', 'pace']],
    ['A lifeguard counts the children $. A big inflatable whale floats by in plain view.', ['The lifeguard cannot say what color the whale was, or that there was one.', 'Later the lifeguard asks where the whale came from.'], ['near the slide', 'in the deep end', 'with red caps']],
    ['N looks for a friend in $ among hundreds of people. A cousin stands right in front and waves.', ['N walks past the cousin.', 'The cousin has to call twice.'], ['a green coat', 'a yellow hat', 'a striped scarf']]
  ];
  var UNSEEN = [
    ['N sits in the cinema. Behind the last row, $.', ['N does not notice.'], ['a cat walks along the wall', 'someone changes a light bulb', 'two people swap seats']],
    ['N reads by a window. A bat calls outside, at a pitch far above what people can hear.', ['N hears nothing.']],
    ['On a night without a moon, a deer stands $.', ['N looks that way and sees nothing.', 'N walks on and sees nothing.'], ['at the far end of a dark field', 'between dark trees']],
    ['N waits at a door. On the other side, somebody $.', ['N does not notice.'], ['silently holds up a sign', 'puts on a funny hat', 'draws a face on the wood']]
  ];
  var USED = [
    ['N walks into a bakery and enjoys the smell of $.', ['Twenty minutes later N no longer smells it, though it is still there.'], ['bread', 'cinnamon', 'coffee']],
    ['In the morning N feels $ on the skin.', ['By noon it is no longer felt, though it has not moved.', 'An hour later the feeling is gone, though nothing has changed.'], ['a new watch', 'a ring', 'the band of a cap']],
    ['N gets into $. At first it feels very cold.', ['After five minutes it feels fine, and the water is as cold as before.'], ['a lake', 'the pool', 'the sea']]
  ];
  var KIND = { change: 'Change blindness', inatt: 'Inattentional blindness', used: 'Sensory adaptation', unseen: 'None of these: it could not be sensed from there' };
  function tell(r, l, n){ var s = r.pick(l), t = s[0]; if(s[2]) t = t.replace('$', r.pick(s[2])); return (t + ' ' + r.pick(s[1])).replace(/\bN\b/g, n); }
  var HELP = [
    ['A film editor wants to know whether two takes of a scene really match: the glass, the clock, the tie.', 'Put one frame of each side by side and check them one thing at a time', ['Watch the cut again at normal speed', 'Trust the feeling that it looked the same', 'Watch the cut on a larger screen'], 'At a cut everything jumps. Side by side, attention can go to one thing after the other.'],
    ['A guard watches one screen that jumps from camera to camera. A bag vanished from the hall between two views.', 'A mark on the screen wherever something differs from the last view of the same camera', ['Asking the guard to look harder', 'A brighter picture', 'Switching between the cameras twice as fast'], 'The jump between views hides the change. A mark sends attention to the right place.'],
    ['Drivers who wait to turn left often look straight at a motorcycle and still pull out.', 'Teach drivers to look for motorcycles on purpose, not only for cars', ['Tell drivers that they have good eyes', 'Ask drivers to glance more quickly', 'Paint the road a brighter gray'], 'The motorcycle was in view. What was missing is attention for that kind of thing.'],
    ['A nurse looks at a monitor again after a phone call. One of eight numbers has changed a lot.', 'The monitor marks numbers that changed while nobody was looking', ['The nurse tries to remember all eight numbers', 'All eight numbers get larger', 'The nurse makes shorter calls'], 'Looking away hides the moment of change. The mark brings attention to it.'],
    ['An app changes the price in the corner of the page while the page reloads. Buyers miss it.', 'Say “Price changed” next to the button they are about to press', ['Reload the page faster', 'Change the price twice', 'Write in the help pages that prices can change'], 'The reload covers the change. The note stands where attention already is.'],
    ['Two pilots fly with a display that shows its mode in small letters. The mode switched during a busy moment.', 'One pilot says each change of mode aloud', ['Both pilots trust that they would have noticed', 'The display shows more letters', 'The pilots look at the display for less time'], 'A busy moment covers the change. Saying it aloud makes somebody attend to it.'],
    ['A teacher shows two slides one after the other and asks the class what is new on the second.', 'Show both slides at the same time and point to the part that is new', ['Go to the next slide more quickly', 'Show the second slide twice as long, without a word', 'Say that it is easy to see'], 'Between slides the whole picture jumps. Pointing puts attention on the new part.'],
    ['A swim coach has to count laps and also watch that no swimmer is in trouble.', 'Give the counting to somebody else', ['Count faster', 'Promise to notice trouble at once', 'Count aloud'], 'Counting uses up attention. Even something in plain view can then be missed.'],
    ['Inspectors compare a new plan of a building with an old one. They look at one, turn around, and look at the other.', 'Lay one plan over the other on a light table', ['Turn around more quickly', 'Look at each plan only once', 'Print both plans in color'], 'Turning around hides every difference. With one on top of the other, differences stand out.'],
    ['Visitors walk past a museum guide who has put on a crown. Hardly anyone sees it. They are searching for the exit.', 'Nothing about their eyes: they would see it if they were not searching for something else', ['They need glasses', 'The crown must be larger than the guide', 'They should walk more quickly'], 'It was in plain view. The search used up their attention.']
  ];
  var FINE = ['People can look at a thing and still not notice that it changed.', 'A blink, a film cut or a passing object can hide a change.', 'Most people expect to notice more changes than they do.', 'A change is found sooner when people know where to look.', 'Changes in what a scene is about are found sooner, on average, than changes in the background.', 'With nothing in the way, a sudden change is usually seen at once.', 'Very slow changes can be missed, although nothing covers them.', 'Missing a change is common, and it says nothing bad about a person’s eyes.', 'People often notice changes, too. In one study with real people, about half did.'];
  var FAR = [['People see almost nothing of what is in front of them.', 'They see it. What they miss is that it changed.'], ['Whoever misses a change has poor eyesight.', 'The picture reaches the eyes and the brain. Attention was elsewhere.'], ['Nobody ever notices a change behind a blink.', 'Most people find it, but it takes them longer.'], ['Smart people do not miss changes.', 'No study here shows that. In surveys even schooling hardly changed what people believe about attention.'], ['If somebody is sure they would have noticed, they would have.', 'In one study 83% were sure and 38% noticed.'], ['Witnesses can never be believed.', 'Missing a change is common. That does not make every report wrong.'], ['The brain stores a full copy of every view and compares it with the next one.', 'If it did, a blink would not hide a change.'], ['Training makes people immune to change blindness.', 'Knowing where to look helps. Nothing shown here makes anybody immune.'], ['A change is missed only when it is small.', 'Even a new person in a talk can be missed. What counts is whether the moment of change is covered.'], ['Change blindness is an illness.', 'It happens to nearly everybody, every day.']];
  function base(type, o){ o.type = type; o.topic = TOP; return o; }
  var GEN = {
    which: function(r){
      var k = r.pick(['change', 'change', 'change', 'inatt', 'inatt', 'inatt', 'used', 'unseen']), n = r.pick(NAMES), t = tell(r, { change: CHANGE, inatt: INATT, used: USED, unseen: UNSEEN }[k], n);
      return base('which', { answer: k, practice: '3', level: 'apply', diff: 2, text: t + ' What is this?', todo: 'Ask: could it be sensed? Did something change? Where was attention?', demo: k, spots: [r.pick(['awning', 'umbrella', 'shirt', 'bike']), r.pick(['dog', 'balloon', 'tulips', 'crate'])],
        options: ['change', 'inatt', 'used', 'unseen'].map(function(x){ return { key: x, t: KIND[x] }; }),
        whys: { change: k === 'inatt' ? 'Nothing was swapped while the view was covered. The thing was simply there.' : 'Was there something in view that turned into something else?', inatt: k === 'change' ? 'Here something became different while the view was interrupted.' : k === 'used' ? 'It was noticed at first. Then the sense itself grew weaker.' : 'Could it have been seen or heard from there at all?', used: 'That is a sense that answers less and less to something that stays the same.', unseen: k === 'used' ? 'It could be sensed, and at first it was.' : 'It was in plain view.' },
        hints: ['Could it be sensed at all from there?', 'If yes: was a thing missed, or a difference?'],
        solution: { change: ['It was in view before and after.', 'What was missed is the difference, and something interrupted the view at that moment.'], inatt: ['It was in plain view the whole time.', 'Attention was busy with something else. No change had to be noticed.'], used: ['It was sensed at first and stayed the same.', 'The sense answered less and less. Attention is not the reason.'], unseen: ['The signal never reached the senses.', 'So there was nothing for attention to miss.'] }[k] });
    },
    faster: function(r){
      var c = r.pick(IDS.filter(function(i){ return SPOTS[i][3] === 'c'; })), m = r.pick(IDS.filter(function(i){ return SPOTS[i][3] === 'm' && !PLURAL[i]; })), any = r.pick([c, m]), k = r.pick(['cover', 'cover', 'main', 'main', 'plain', 'told', 'fade', 'aim']), flip = r() < 0.5, A, B, win, sol, t, S2 = [any, any], cov = r.pick([['a blink of the picture', 'a blink'], ['a wagon that rolls past', 'the wagon'], ['a film cut', 'the cut']]);
      var L = function(i){ return SPOTS[i][0]; };
      if(k === 'cover'){ A = cap(L(any)) + ' changes in plain sight, all at once'; B = cap(L(any)) + ' changes behind ' + cov[0]; win = 0; sol = ['In plain sight the change itself pulls the eyes there.', 'Behind ' + cov[1] + ' there is no such pull, so people have to search.']; }
      else if(k === 'main'){ A = 'During a blink, ' + L(c) + ' changes, right where the action is'; B = 'During a blink, ' + L(m) + ' changes, in the background'; win = 0; S2 = [c, m]; sol = ['Both are covered, so both need a search.', 'People check first what a scene is about. In the 1997 study that took 4.7 s, and the background 10.9 s.']; }
      else if(k === 'plain'){ A = cap(L(c)) + ' changes in plain sight, right where the action is'; B = cap(L(m)) + ' changes in plain sight, in the background'; win = 2; S2 = [c, m]; sol = ['Nothing covers either change, so each one pulls the eyes at once.', 'In the 1997 study both took about 0.9 s, with no clear difference.']; }
      else if(k === 'told'){ A = 'During a blink, ' + L(any) + ' changes, and the viewer was told to watch it'; B = 'During a blink, ' + L(any) + ' changes, and the viewer was told nothing about where'; win = 0; sol = ['Both are covered by the blink.', 'Whoever knows where to look has attention there already.']; }
      else if(k === 'fade'){ A = cap(L(any)) + ' changes in plain sight, all at once'; B = cap(L(any)) + ' changes in plain sight, slowly, over 12 seconds'; win = 0; sol = ['A sudden change makes a jump that pulls the eyes.', 'A slow one makes no jump, so it can be missed though nothing covers it.']; }
      else { A = 'Viewers are told that something will change, and look for it'; B = 'Viewers are told nothing about a change'; win = 0; sol = ['Looking for a change helps a lot.', 'In a 2007 study 91% of the people who looked for it found it on most tries. Of those nobody had told, 38% did.']; }
      if(flip){ var z = A; A = B; B = z; S2 = [S2[1], S2[0]]; if(win < 2) win = 1; }
      var key = ['a', 'b', 'same'][win], aim = k === 'aim';
      return base('faster', { answer: key, practice: '3', level: 'apply', diff: 2, factor: k, spots: S2, demo: 'pair', text: (aim ? 'Who notices the change more often?' : 'Which change do people find sooner, on average?'), todo: 'Two cases, one difference between them.',
        options: [{ key: 'a', t: A }, { key: 'b', t: B }, { key: 'same', t: 'About the same' }],
        whys: { a: win === 2 ? 'Is anything hiding either change?' : 'Look at the one thing that differs. Does it help to notice the change, or does it get in the way?', b: win === 2 ? 'Is anything hiding either change?' : 'Look at the one thing that differs. Does it help to notice the change, or does it get in the way?', same: 'There is one difference between the cases, and it counts. What does it do to attention?' },
        hints: ['What is the one difference between the two cases?', 'A sudden change in plain sight pulls the eyes. Everything else needs a search, and a search starts with what seems important.'], solution: sol });
    },
    chart: function(r){
      var k = r.pick(['gap', 'gap', 'count', 'count', 'miss', 'more', 'times', 'times']), d = r.pick(['beck', 'levin', 'told']), D = DATA[d], N = r.pick([100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500, 2000]), key, text, unit, slips, sol, F = DATA.flicker, board; if(d === 'told' && k !== 'gap'){ d = 'beck'; D = DATA[d]; }
      if(k === 'times'){
        var p = r.pick([['back', 'none'], ['main', 'none'], ['back', 'main']]), nm = { none: 'with nothing hiding the change', main: 'with a blink, for the main things', back: 'with a blink, for the background' }, a = F[p[0]], b = F[p[1]], sub = r() < 0.4;
        board = { title: 'Average time to find the change', who: F.who, unit: 's', max: 12, bars: [{ t: 'Nothing hides it', v: F.none }, { t: 'A blink, main thing', v: F.main }, { t: 'A blink, background', v: F.back }] };
        key = sub ? +(a - b).toFixed(1) : Math.round(a / b * 10) / 10; unit = sub ? 'seconds' : 'times'; text = sub ? 'How many seconds longer did viewers need ' + nm[p[0]] + ' than ' + nm[p[1]] + '?' : 'How many times as long did viewers need ' + nm[p[0]] + ' as ' + nm[p[1]] + '? Round to one decimal.';
        slips = [{ v: sub ? Math.round(a / b * 10) / 10 : +(a - b).toFixed(1), w: sub ? 'That is how many times as long. The question asks for the difference.' : 'That is the difference in seconds. For “times as long”, divide.' }, { v: a, w: 'That is the longer time itself. Compare it with the other one.' }, { v: Math.round(b / a * 10) / 10, w: 'You divided the shorter time by the longer one. Turn it around.' }]; sol = [sub ? M.fixed(a, 1) + ' − ' + M.fixed(b, 1) + ' = ' + M.fixed(key, 1) + ' seconds.' : M.fixed(a, 1) + ' ÷ ' + M.fixed(b, 1) + ' is about ' + M.fixed(key, 1) + '.', 'The things were easy to see. What took time was the search.'];
      } else {
        board = { title: D.a, who: D.who, unit: '%', max: 100, bars: d === 'told' ? [{ t: 'Expected to find', v: D.say }, { t: 'Did find', v: D.do }] : [{ t: 'Said they would notice', v: D.say }, { t: 'Did notice', v: D.do }] };
        var hi = Math.max(D.say, D.do), lo = Math.min(D.say, D.do), over = D.say > D.do;
        if(k === 'gap'){ key = hi - lo; unit = 'points'; text = 'By how many percentage points did people ' + (over ? 'expect too much of themselves?' : 'do better than they expected?'); slips = [{ v: Math.round(100 * (hi - lo) / lo), w: 'That is a change in percent. Percentage points are a plain difference.' }, { v: hi + lo, w: 'You added the two. The question asks how far apart they are.' }]; sol = [hi + '% − ' + lo + '% = ' + key + ' points.', over ? 'People expect to notice far more than they do.' : 'When people look for a change, what they expect and what happens are close.']; }
        else if(k === 'count'){ key = D.do * N / 100; unit = 'people'; text = 'If ' + N + ' people had taken part and the same share noticed, how many would have noticed the change?'; slips = [{ v: D.say * N / 100, w: 'That is how many would say they would notice. Take the other bar.' }, { v: (100 - D.do) * N / 100, w: 'That is how many would miss it.' }]; sol = [D.do + '% of ' + N + ' is ' + M.fixed(D.do / 100, 2) + ' × ' + N + ' = ' + key + '.', 'The other ' + (N - key) + ' would miss it.']; }
        else if(k === 'miss'){ key = (100 - D.do) * N / 100; unit = 'people'; text = 'If ' + N + ' people had taken part and the same share noticed, how many would have missed the change?'; slips = [{ v: D.do * N / 100, w: 'That is how many would notice it.' }, { v: (100 - D.say) * N / 100, w: 'You used what people said, not what they did.' }]; sol = ['100% − ' + D.do + '% = ' + (100 - D.do) + '% miss it.', M.fixed((100 - D.do) / 100, 2) + ' × ' + N + ' = ' + key + '.']; }
        else { key = (hi - lo) * N / 100; unit = 'people'; text = 'Out of ' + N + ' people with these same shares, how many more ' + (over ? 'would say they would notice than would notice?' : 'would notice than would say so?'); slips = [{ v: hi - lo, w: 'Those are the percentage points. Turn them into people.' }, { v: hi * N / 100, w: 'That is only the larger group. Take away the smaller one.' }]; sol = [hi + '% − ' + lo + '% = ' + (hi - lo) + ' points.', M.fixed((hi - lo) / 100, 2) + ' × ' + N + ' = ' + key + ' people.']; }
      }
      slips = slips.filter(function(x, i, l){ return Math.abs(x.v - key) > 0.11 && l.findIndex(function(y){ return y.v === x.v; }) === i; });
      return base('chart', { answer: null, key: key, unit: unit, ask: k, data: k === 'times' ? 'flicker' : d, n: N, board: board, slips: slips, practice: '4', level: 'apply', diff: k === 'gap' ? 2 : 3, text: text, todo: 'Read the two values you need off the board.', hints: ['Which two values does the question compare?', k === 'gap' ? 'Percentage points: take one from the other.' : k === 'times' ? /longer/.test(text) ? 'Longer by how much: take one from the other.' : 'Times as long: divide the longer by the shorter.' : 'Turn the percent into a decimal, then multiply by the number of people.'], solution: sol });
    },
    help: function(r){
      var h = r.pick(HELP), o = [{ key: 'ok', t: h[1] }].concat(h[2].map(function(t, i){ return { key: 'x' + i, t: t }; })), q = /museum guide/.test(h[0]) ? ' What explains it?' : ' What would help most?';
      return base('help', { answer: 'ok', practice: '3', level: 'apply', diff: 2, text: h[0] + q, todo: 'Ask where attention goes at the moment that counts.', options: M.shuffle(r, o), whys: { x0: 'Does that bring attention to the right place at the right moment?', x1: 'Would that change where people attend? The trouble is not in the eyes or in the will.', x2: 'That leaves the cover, or the busy attention, as it was.' }, hints: ['Is something hiding the moment of change, or is attention busy with something else?', 'What helps is a comparison side by side, a mark at the right place, or one task less.'], solution: [h[3], 'More effort or better eyes would not do it.'] });
    },
    claim: function(r){
      var f = r.pick(FAR), o = M.shuffle(r, FINE.slice()).slice(0, 3).map(function(t, i){ return { key: 'f' + i, t: t }; }).concat([{ key: 'far', t: f[0] }]);
      return base('claim', { answer: 'far', practice: '6', level: 'analyze', diff: 3, text: 'Three of these sentences fit the studies. Which one goes too far?', todo: 'Watch for words such as never, nobody, always and only.', options: M.shuffle(r, o), whys: { f0: 'The studies support this one.', f1: 'This one stays within what was found.', f2: 'This one is careful enough. It fits the results.' }, hints: ['Which sentence claims something about everybody, or blames the eyes, the mind or the person?', 'Ask of each: did a study really show that much?'], solution: [f[1], 'The other three say no more than the studies found.'] });
    }
  };
  function generate(r, type){ return GEN[type || r.pick(['which', 'which', 'faster', 'faster', 'chart', 'help', 'claim'])](r); }
  function readNum(s){ s = String(s == null ? '' : s).trim(); if(!s) return null; var m = /\d*[.,]?\d+/.exec(s.replace(/(\d)[ ,](?=\d{3}\b)/g, '$1')); if(!m) return NaN; return parseFloat(m[0].replace(',', '.')); }
  function check(p, a){
    if(p.type === 'chart'){ var v = readNum(a); if(v == null) return { blank: true, why: ['Type a number first.'] }; if(isNaN(v)) return { ok: false, why: ['Write a number, such as 45 or 2.3.'] }; if(Math.abs(v - p.key) < 0.051) return { ok: true, why: [] }; var m = p.slips.filter(function(s){ return Math.abs(s.v - v) < 0.051; })[0]; return { ok: false, why: [m ? m.w : 'Not quite. Read the two values off the board again, then compare them.'] }; }
    if(a == null || a === '') return { blank: true, why: ['Pick an answer first.'] }; return a === p.answer ? { ok: true, why: [] } : { ok: false, why: [p.whys[a]] };
  }
  M.register('changeBlindnessLab', { COVERS: COVERS, PERIOD: PERIOD, WIDE: WIDE, SLOW: SLOW, STEPS: STEPS, now: now, press: press, SPOTS: SPOTS, IDS: IDS, DATA: DATA, KIND: KIND, FINE: FINE, FAR: FAR, HELP: HELP, change: change, secs: secs, sentence: sentence, cap: cap, TYPES: TYPES, generate: generate, check: check, readNum: readNum });
})(typeof window !== 'undefined' ? window : globalThis);
