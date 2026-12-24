/* Sensation and perception model: ApPsychMath.sensation (docs/appsych-architecture.md,
   "Tools"). OWNED BY THIS TOOL ONLY (builder T2, docs/appsych-briefs/t2.md):
   no other tool edits this file, and this tool edits no shared file. Pure
   functions and tables, no DOM, so the validator (scripts/lib/appsych-tool-
   checks/sensation.mjs) and the test (scripts/test/appsych-tool-sensation.
   test.mjs) run exactly this code.

   The science (CED 1.6 and 2.1), kept in one place so the pictures, the
   numbers and the drills agree. Every number comes from ApPsychStats.
     sdt(d, c)       signal detection theory: on each trial the listener's
                     internal sense of "something there" is a normal curve
                     (noise alone centered at 0, signal plus noise at d, both
                     SD 1); they say "yes" when it passes their criterion c.
                     -> { hit, miss, fa, cr } as percents of signal and of
                     noise trials (ApPsychStats.cdf)
     detect(I, T, s) the share of trials a stimulus of intensity I is
                     detected when the absolute threshold is T (a logistic
                     psychometric curve: 50% at T)
     jnd(I, k)       Weber's law: the just noticeable difference is a
                     constant fraction k of the stimulus (WEBER: typical
                     textbook fractions for each sense)
     AFTER           opponent pairs (red-green, blue-yellow, black-white):
                     after staring at a color, its opponent is seen
     DEPTH, GESTALT  the cues and principles the CED lists, with what each
                     looks like in a picture
     ADAPT           sensory adaptation cases (and what is not adaptation)
   Drills
     generate(rng, context, type) -> { ctx, topic, type, text, steps, solution, given, figure }
     types: sdt (classify trials as hits, misses, false alarms and correct
     rejections; compute a hit or false-alarm rate; what a stricter or more
     lenient criterion does), weber (compute a JND, then decide whether a
     change will be noticed), threshold (read the absolute threshold from
     detection data), afterimage (which color, which theory), adapt (sensory
     adaptation and theories of vision and hearing), depth (name the depth
     cue in a picture), gestalt (name the principle in a figure). */
(function(G){
  'use strict';
  var M = G.ApPsychMath;
  if(!M) return;
  function S(){ return M.Stats(); }
  function E(recipe){ return S().evaluate(recipe); }

  /* ------------------------------------------------ signal detection */
  function sdt(d, c){
    var hit = E({ fn: 'mul', args: [100, { fn: 'sub', args: [1, { fn: 'cdf', args: [{ fn: 'sub', args: [c, d] }] }] }] });
    var fa = E({ fn: 'mul', args: [100, { fn: 'sub', args: [1, { fn: 'cdf', args: [c] }] }] });
    return { d: d, c: c, hit: hit, miss: E({ fn: 'sub', args: [100, hit] }), fa: fa, cr: E({ fn: 'sub', args: [100, fa] }) };
  }
  function pdf(x, mu){ var z = x - (mu || 0); return Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); }
  /* The detection curve: percent detected at intensity I, threshold T,
     slope s (intensity units per logistic unit). */
  function detect(I, T, s){ return 100 / (1 + Math.exp(-(I - T) / (s || 1))); }

  /* ------------------------------------------------ Weber's law */
  var WEBER = {
    weight: { name: 'lifted weight', k: 0.02, unit: 'g', pct: 2 },
    brightness: { name: 'brightness', k: 0.08, unit: 'lumens', pct: 8 },
    loudness: { name: 'loudness', k: 0.05, unit: 'units', pct: 5 },
    pitch: { name: 'pitch', k: 0.003, unit: 'Hz', pct: 0.3 },
    salt: { name: 'saltiness', k: 0.08, unit: 'mg', pct: 8 }
  };
  function jnd(I, k){ return E({ fn: 'mul', args: [I, k] }); }


  /* ------------------------------------------------ Explore models (tools v2, 2026-12-23) */
  /* The three cone types' relative response to light of wavelength nm: bell curves at the usual peaks (S 420, M 534,
     L 564 nm; Bowmaker and Dartnall, 1980), 0 to 1. A sketch with the right peaks and overlap, not measured curves. */
  function cones(nm){
    function g(mu, sd){ var z = (nm - mu) / sd; return Math.exp(-z * z / 2); }
    return { S: g(420, 30), M: g(534, 45), L: g(564, 50) };
  }
  /* The two opponent channels for one wavelength, -1 to 1: rg > 0 red, < 0 green; by > 0 blue, < 0 yellow. Drawn
     from where people see the unique hues (blue about 475 nm, green about 510, yellow about 575): the red-green channel
     is 0 at unique blue and unique yellow, the blue-yellow channel 0 at unique green. A sketch of the outcome, not a
     fitted model. */
  function opponentOf(nm){
    var rg, by = Math.tanh((510 - nm) / 32);
    if(nm < 475) rg = 0.55 * Math.sin(Math.PI / 2 * Math.min(1, (475 - nm) / 70));
    else if(nm <= 575) rg = -Math.sin(Math.PI * (nm - 475) / 100);
    else rg = Math.sin(Math.PI / 2 * Math.min(1, (nm - 575) / 85));
    return { rg: rg, by: by };
  }
  /* Where a tone bends the basilar membrane most: Greenwood's (1990) human map, f = 165.4 (10^(2.1 x) - 0.88), x the
     fraction of the way from the apex. Returns the fraction of the way from the BASE (0 base, 1 apex). */
  function membranePeak(f){ var x = Math.log(f / 165.4 + 0.88) / Math.LN10 / 2.1; return Math.max(0, Math.min(1, 1 - x)); }
  /* How auditory nerve fibers can signal a tone's frequency: one fiber fires on every wave up to about 1,000 Hz;
     fibers taking turns (the volley principle) keep pace up to about 4,000 Hz; above that the timing is lost and the
     place on the membrane carries the pitch. */
  function firing(f){ return f <= 1000 ? 'each' : f <= 4000 ? 'volley' : 'none'; }
  /* Sensory adaptation: a receptor's firing rate t seconds after the stimulus last changed: from r0 down toward rInf
     with time constant tau (a sketch; skin temperature receptors adapt over seconds to minutes). */
  function adaptRate(t, r0, rInf, tau){ return rInf + (r0 - rInf) * Math.exp(-Math.max(0, t) / tau); }

  /* ------------------------------------------------ afterimages */
  var AFTER = { red: 'green', green: 'red', blue: 'yellow', yellow: 'blue', black: 'white', white: 'black' };
  var HEX = { red: '#D7263D', green: '#1B9E4B', blue: '#1F5FBF', yellow: '#F5C518', black: '#111111', white: '#FFFFFF' };

  /* ------------------------------------------------ depth and Gestalt */
  var DEPTH = {
    'relative-size': { name: 'Relative size', kind: 'monocular', look: 'Two things you know are the same size: the one with the smaller image looks farther away.' },
    interposition: { name: 'Interposition', kind: 'monocular', look: 'One object blocks part of another, so the blocked one looks farther away.' },
    'linear-perspective': { name: 'Linear perspective', kind: 'monocular', look: 'Parallel lines, like the edges of a road, seem to meet in the distance.' },
    'texture-gradient': { name: 'Texture gradient', kind: 'monocular', look: 'Surface detail is coarse and clear up close, and finer and denser farther away.' },
    'relative-clarity': { name: 'Relative clarity', kind: 'monocular', look: 'Hazy, blurry objects look farther away than sharp, clear ones.' },
    'retinal-disparity': { name: 'Retinal disparity', kind: 'binocular', look: 'Each eye sees a slightly different image; the bigger the difference, the closer the object.' },
    convergence: { name: 'Convergence', kind: 'binocular', look: 'The eyes turn inward more to look at something close; the brain reads that strain as distance.' }
  };
  var GESTALT = {
    closure: { name: 'Closure', look: 'Filling in gaps to see a whole shape.' },
    'figure-ground': { name: 'Figure-ground', look: 'Seeing an object (the figure) stand out from its surroundings (the ground).' },
    proximity: { name: 'Proximity', look: 'Grouping things that are close together.' },
    similarity: { name: 'Similarity', look: 'Grouping things that look alike.' }
  };
  /* Scenes the drills draw: each shows ONE cue or principle (tools v2 depth pass, 2026-12-23: at least four scenes
     per cue, five per principle, so a student who keeps practising one kind keeps meeting new pictures). Every scene
     was written so the other cues on offer do not fit it (no crowd photos that are also relative size, no crop rows
     that are also texture). The first scene of each cue is the original one (its id kept). */
  var DEPTH_SCENES = [
    { id: 'road', cue: 'linear-perspective', text: 'A painting shows a straight road whose two edges come together at a point on the horizon.' },
    { id: 'rails', cue: 'linear-perspective', text: 'A photo looks down a long, straight railroad track; the two rails seem to come closer together until they meet far away.' },
    { id: 'hallway', cue: 'linear-perspective', text: 'In a drawing of a long school hallway, the lines where the walls meet the floor slant toward one point at the far end.' },
    { id: 'bridge', cue: 'linear-perspective', text: 'A sketch of a long, straight bridge draws its two railings closer and closer together as the bridge stretches away.' },
    { id: 'tunnel', cue: 'linear-perspective', text: 'A photo inside a long, straight tunnel shows the rows of lights along both walls running together toward one point far ahead.' },
    { id: 'fences', cue: 'linear-perspective', text: 'A drawing shows two straight fences on either side of a lane, drawn closer and closer together until they meet at the horizon.' },
    { id: 'runway', cue: 'linear-perspective', text: 'A pilot’s photo of a runway shows its two straight edges drawing together toward the far end.' },
    { id: 'trees', cue: 'relative-size', text: 'A photo shows two oak trees of the same kind; one looks small and the other large, so the small one seems far away.' },
    { id: 'cars', cue: 'relative-size', text: 'A street photo shows two cars of the same model; one takes up a tiny part of the picture, so it seems far down the street.' },
    { id: 'adults', cue: 'relative-size', text: 'A painting shows two grown men, one drawn much smaller than the other; viewers see the small one as farther away, not as a tiny man.' },
    { id: 'balloons', cue: 'relative-size', text: 'In a photo of identical hot-air balloons against a clear sky, the ones that look smallest seem the farthest away.' },
    { id: 'boats', cue: 'relative-size', text: 'A harbor photo shows two sailboats of the same model; the one with the much smaller image seems far out on the water.' },
    { id: 'kids', cue: 'relative-size', text: 'A drawing shows two children of the same age, one drawn tiny; viewers see that child as far away, not as a tiny child.' },
    { id: 'gulls', cue: 'relative-size', text: 'Two seagulls of the same kind fly across a photo; the one with the much smaller image seems far behind the other.' },
    { id: 'hills', cue: 'interposition', text: 'In a drawing, a barn hides part of a silo, so the silo seems to be behind the barn.' },
    { id: 'cards', cue: 'interposition', text: 'In a drawing, one playing card covers the corner of another, so the covered card looks farther back.' },
    { id: 'cabin', cue: 'interposition', text: 'In a painting, a tall pine tree blocks part of a cabin, so the cabin seems to be behind the tree.' },
    { id: 'teapot', cue: 'interposition', text: 'In a still-life painting, a teapot hides part of a cup, so the cup seems to sit behind the teapot.' },
    { id: 'books', cue: 'interposition', text: 'In a photo, a stack of books hides the lower half of a lamp, so the lamp seems to stand behind the books.' },
    { id: 'parked', cue: 'interposition', text: 'In a drawing, a woman stands in front of a car and blocks its door from view, so the car seems farther away than she is.' },
    { id: 'heads', cue: 'interposition', text: 'In a class photo, the front row’s heads hide parts of the back row, so the back row looks farther away.' },
    { id: 'field', cue: 'texture-gradient', text: 'A field of flowers looks coarse and detailed near the bottom of a photo and turns into a fine, dense blur toward the top.' },
    { id: 'pebbles', cue: 'texture-gradient', text: 'A photo of a pebble beach shows large, separate stones at the bottom and a smooth, fine-grained surface near the top.' },
    { id: 'bricks', cue: 'texture-gradient', text: 'A photo of a brick plaza shows big, clear bricks near the camera and tiny, tightly packed bricks farther off.' },
    { id: 'lawn', cue: 'texture-gradient', text: 'Across a lawn, you can see single blades of grass near your feet, but far away the lawn looks like a smooth green carpet.' },
    { id: 'gravel', cue: 'texture-gradient', text: 'A gravel path shows big, separate stones at your feet and a fine, dense grain where it stretches into the distance.' },
    { id: 'wheat', cue: 'texture-gradient', text: 'A photo of a wheat field shows single stalks at the bottom and a fine, dense surface toward the horizon.' },
    { id: 'ripples', cue: 'texture-gradient', text: 'A photo of a lake shows big, separate ripples near the shore and a fine, tightly packed ripple pattern far out.' },
    { id: 'mountains', cue: 'relative-clarity', text: 'On a hazy day, the mountains that look faint and bluish seem much farther away than the sharp, clear ones.' },
    { id: 'fog', cue: 'relative-clarity', text: 'On a foggy morning, the trees at the far end of the park look blurry and pale, and they seem much farther away than the crisp trees nearby.' },
    { id: 'skyline', cue: 'relative-clarity', text: 'From a hilltop, nearby houses look sharp, while the skyline in the distance looks hazy and faded, so it seems far off.' },
    { id: 'painter', cue: 'relative-clarity', text: 'A landscape painter blurs and lightens the far hills so they look far behind the sharp, dark trees in front.' },
    { id: 'smog', cue: 'relative-clarity', text: 'On a smoggy day, the far towers of the city look faded and blurry, and they seem much farther away than the crisp buildings close by.' },
    { id: 'desert', cue: 'relative-clarity', text: 'In very dry desert air, distant hills look unusually sharp, so travelers often judge them to be much nearer than they are.' },
    { id: 'clearday', cue: 'relative-clarity', text: 'On an unusually clear day, a far mountain looks sharp and detailed, and hikers judge it to be much closer than it is.' },
    { id: 'vr', cue: 'retinal-disparity', text: 'A virtual-reality headset shows each eye a slightly different picture of the same scene, and objects suddenly look three-dimensional.' },
    { id: 'movie3d', cue: 'retinal-disparity', text: 'At a 3D movie, the glasses send a slightly different image to each eye, and the picture seems to pop out of the screen.' },
    { id: 'pencil', cue: 'retinal-disparity', text: 'Holding a pencil close, Mia looks at it with only her left eye, then only her right; it seems to jump sideways, and the jump is bigger the closer the pencil is.' },
    { id: 'stereo', cue: 'retinal-disparity', text: 'An old stereoscope shows two nearly identical photos, one to each eye, and the scene looks deep and solid.' },
    { id: 'thumb', cue: 'retinal-disparity', text: 'Hold your thumb near your face and look with one eye, then the other: the thumb jumps a lot against the background, while a far tree barely moves.' },
    { id: 'surgeon', cue: 'retinal-disparity', text: 'A surgical robot’s two cameras send a slightly different image to each of the surgeon’s eyes, so the organs look deep and solid.' },
    { id: 'robot', cue: 'retinal-disparity', text: 'A robot judges how close an object is by comparing how different the images from its two cameras, set a few inches apart, are.' },
    { id: 'finger', cue: 'convergence', text: 'Bring a finger slowly toward your nose: your eyes cross more and more, and you can feel how close it is.' },
    { id: 'bug', cue: 'convergence', text: 'Looking at a ladybug on the tip of his nose, Omar feels his eyes turn sharply inward, and he can tell the bug is very close.' },
    { id: 'print', cue: 'convergence', text: 'As Ana brings a page of tiny print toward her face, her eyes turn inward more and more, a feeling her brain uses to judge the distance.' },
    { id: 'catch', cue: 'convergence', text: 'As a ball is thrown straight at her face, a catcher’s eyes swing inward more and more, signaling how close it is.' },
    { id: 'thread', cue: 'convergence', text: 'Threading a needle a few inches from his face, Lou feels his eyes pull strongly inward, and that pull tells him how near the needle is.' },
    { id: 'nosefly', cue: 'convergence', text: 'A fly lands on the bridge of Eva’s nose; to look at it, her eyes turn in so far that she feels the strain, a sign it is very close.' },
    { id: 'strain', cue: 'convergence', text: 'Your eye muscles work harder to turn both eyes inward toward a near object than toward a far one, and the brain reads that effort as distance.' }
  ];
  var GESTALT_SCENES = [
    { id: 'kanizsa', law: 'closure', text: 'Three black circles, each with a wedge cut out, are arranged so that you see a white triangle that is not actually drawn.' },
    { id: 'gaps', law: 'closure', text: 'A circle is drawn with several small gaps in its outline, yet you see one complete circle.' },
    { id: 'dashes', law: 'closure', text: 'A star made only of short, separate dashes still looks like one whole star.' },
    { id: 'sign', law: 'closure', text: 'A shop sign has lost pieces of its letters, but you still read the word OPEN.' },
    { id: 'panda', law: 'closure', text: 'A wildlife logo shows a panda with large parts of its outline left out, yet you see one whole panda.' },
    { id: 'loadring', law: 'closure', text: 'A loading icon is a ring with one piece missing, and you still see it as a circle.' },
    { id: 'corners', law: 'closure', text: 'Only the four corners of a rectangle are drawn, as small L shapes, but you see a whole rectangle.' },
    { id: 'cartoon', law: 'closure', text: 'A cartoonist draws a cat with a few broken, unconnected lines, and readers see a complete cat.' },
    { id: 'deer', law: 'closure', text: 'A road sign shows a deer drawn as a handful of separate strokes, and drivers see a whole deer.' },
    { id: 'face', law: 'closure', text: 'A few curved lines suggest the outline of a face, and you see the whole face though most of its edge is not drawn.' },
    { id: 'vase', law: 'figure-ground', text: 'In a famous picture you see either a white vase or two dark faces in profile, switching back and forth.' },
    { id: 'moth', law: 'figure-ground', text: 'A gray moth resting on gray tree bark is hard to see until you pick it out from the bark around it.' },
    { id: 'arrow', law: 'figure-ground', text: 'In a company logo, most people see only the letters until someone points out a white arrow formed by the empty space between two of them.' },
    { id: 'trunks', law: 'figure-ground', text: 'A drawing shows two dark tree trunks, and the white space between them can also be seen as a face in profile.' },
    { id: 'birds', law: 'figure-ground', text: 'In a famous tiled print, you see either white birds flying one way or black birds flying the other, but never both at once.' },
    { id: 'spotlight', law: 'figure-ground', text: 'On a dark stage, a singer in a spotlight stands out as a shape in front of the black curtain behind her.' },
    { id: 'camo', law: 'figure-ground', text: 'A hunter in camouflage is hard to see among the trees until he moves and stands out from the forest behind him.' },
    { id: 'lamp', law: 'figure-ground', text: 'A logo shows two faces looking at each other, and the white space between them can also be seen as a lamp; you see one or the other at a time.' },
    { id: 'swimmer', law: 'figure-ground', text: 'A lifeguard scanning a choppy lake picks out one swimmer’s head as a shape standing out from the water around it.' },
    { id: 'snow', law: 'figure-ground', text: 'A white rabbit in deep snow is nearly invisible until it moves and stands out from the snow behind it.' },
    { id: 'pairs', law: 'proximity', text: 'Eight dots are spaced so that they look like four pairs, because each two dots sit close together.' },
    { id: 'desks', law: 'proximity', text: 'Twelve identical desks are pushed into three tight clusters, and you see three groups of four.' },
    { id: 'gridrows', law: 'proximity', text: 'Identical dots sit much closer together side to side than up and down, so you see rows, not columns.' },
    { id: 'words', law: 'proximity', text: 'You read “the cat sat” as three words, not nine letters, because the letters of each word sit close together with gaps between words.' },
    { id: 'phone', law: 'proximity', text: 'A phone number written 555 123 4567 is read as three chunks, because of the spaces between the groups of digits.' },
    { id: 'cafeteria', law: 'proximity', text: 'In a cafeteria, identical tables are set far apart, and the students at each table look like one group.' },
    { id: 'arrows', law: 'proximity', text: 'On a keyboard, the four arrow keys sit apart from the letter keys, so they look like a group of their own.' },
    { id: 'remote', law: 'proximity', text: 'On a remote control, four identical buttons sit close together, away from the rest, and you see them as one set.' },
    { id: 'clumps', law: 'proximity', text: 'In a park, identical trees are planted in tight clumps of three with wide gaps between, so you see groups of trees.' },
    { id: 'busstop', law: 'proximity', text: 'At a bus stop, five people stand close together and one stands far off; you see a group of five and one person alone.' },
    { id: 'rows', law: 'similarity', text: 'In a grid of evenly spaced dots, the rows alternate between filled and hollow dots, so you see rows rather than columns.' },
    { id: 'jerseys', law: 'similarity', text: 'Players are scattered all over a soccer field, but you group them into two teams by the color of their jerseys.' },
    { id: 'shapes', law: 'similarity', text: 'An evenly spaced grid mixes circles and squares, one shape per column, so you see columns of circles and columns of squares.' },
    { id: 'plus', law: 'similarity', text: 'In an evenly spaced block of X’s, a few O’s placed in the shape of a plus sign stand out as one shape.' },
    { id: 'fans', law: 'similarity', text: 'Fans in red and in blue are mixed all through the stands, yet you see the red fans as one group and the blue fans as another.' },
    { id: 'bold', law: 'similarity', text: 'On a page of evenly spaced text, the scattered words printed in bold seem to belong together.' },
    { id: 'diagonal', law: 'similarity', text: 'In an evenly spaced grid of gray squares, a few blue squares form a diagonal line that jumps out.' },
    { id: 'scrubs', law: 'similarity', text: 'In a busy hospital lobby, the staff in green scrubs, scattered through the crowd, seem to belong together.' },
    { id: 'beads', law: 'similarity', text: 'On a necklace of evenly spaced beads, the red beads seem to form a pattern of their own among the white ones.' },
    { id: 'tulips', law: 'similarity', text: 'In a garden with red and yellow tulips planted at even spacing, the red ones seem to form a single wavy line.' }
  ];
  /* Sensory adaptation (the receptors respond less: the sensation itself fades, even when you try to notice it) and
     habituation (attention stops responding: the stimulus is still sensed when you listen for it). Each scene says
     which, so the twin is never a second right answer. */
  var ADAPT = [
    { id: 'pool', kind: 'adapt', text: 'Maya jumps into a cool pool and gasps. Ten minutes later the water feels comfortable, though its temperature has not changed.' },
    { id: 'perfume', kind: 'adapt', text: 'Ben stops smelling his own cologne a few minutes after putting it on, but his friends still notice it.' },
    { id: 'watch', kind: 'adapt', text: 'Ana no longer feels her watch on her wrist after wearing it for a while.' },
    { id: 'bakery', kind: 'adapt', text: 'An hour into her shift, Rosa cannot smell the bread in the bakery even when she tries, though customers notice it the moment they walk in.' },
    { id: 'bath', kind: 'adapt', text: 'The bath water feels very hot when Liam first gets in; a few minutes later it feels just warm, though a thermometer shows it has barely cooled.' },
    { id: 'chips', kind: 'adapt', text: 'The first chips taste very salty to Kim, but after several, the salt seems much weaker, though every chip has the same amount.' },
    { id: 'ring', kind: 'adapt', text: 'A new ring feels heavy on Tia’s finger the first morning; by afternoon she cannot feel it at all, even when she thinks about it.' },
    { id: 'glasses', kind: 'adapt', text: 'An hour after putting on her new glasses, Jo cannot feel them on her nose at all, even when she tries to.' },
    { id: 'onion', kind: 'adapt', text: 'The sharp smell of chopped onions is strong when Rob starts cooking, but ten minutes later he barely smells it, even when he sniffs.' },
    { id: 'coldroom', kind: 'adapt', text: 'Pia shivers when she steps into a cold room; a few minutes later the air feels much less cold, though the temperature has not changed.' },
    { id: 'socks', kind: 'adapt', text: 'Eli’s wool socks feel scratchy when he puts them on, but within minutes he cannot feel the scratch, even when he wiggles his toes to check.' },
    { id: 'paintroom', kind: 'adapt', text: 'After half an hour in a freshly painted room, a painter can no longer smell the paint, though visitors smell it the moment they walk in.' },
    { id: 'fridge', kind: 'habituate', text: 'A new hum from the refrigerator annoys Leo at first, but after a week he stops paying attention to it, though he can still hear it if he listens.' },
    { id: 'clock', kind: 'habituate', text: 'A ticking clock bothers Ava her first night in a new room; a week later she no longer notices it, but she hears every tick when she listens for it.' },
    { id: 'traffic', kind: 'habituate', text: 'After a month in a city apartment, Jon no longer reacts to the street traffic below, though he hears it clearly whenever he stops to listen.' },
    { id: 'train', kind: 'habituate', text: 'People who live by the tracks stop reacting to passing trains, yet when a visitor asks about the noise, they hear the train clearly.' },
    { id: 'fan', kind: 'habituate', text: 'Max stops noticing the whir of his laptop fan while he works, but he hears it right away when a friend asks what that noise is.' },
    { id: 'aircon', kind: 'habituate', text: 'Raj stops noticing the air conditioner’s hum in class, but he hears it clearly as soon as the teacher mentions it.' },
    { id: 'drills', kind: 'habituate', text: 'A neighbor’s daily construction noise distracts Ana at first; after two weeks she ignores it, though she hears it whenever she stops to listen.' },
    { id: 'chatter', kind: 'habituate', text: 'In a new open office, Kim is distracted by coworkers’ chatter, but after a month she tunes it out, though she can hear every word if she listens.' },
    { id: 'baby', kind: 'habituate', text: 'A baby stares at a new picture for a long time; after seeing it again and again she glances away quickly, though she can plainly still see it.' },
    { id: 'bells', kind: 'habituate', text: 'Church bells next door startle Omar his first week; months later he no longer reacts, though he hears every chime when he listens.' },
    { id: 'birdsong', kind: 'habituate', text: 'Birdsong outside her window distracts Sue at first; weeks later she no longer notices it while she works, though she hears it the moment she listens.' },
    { id: 'drip', kind: 'habituate', text: 'Nia ignores a slowly dripping faucet after a few days, but the drip is easy to hear the moment she pays attention to it.' }
  ];
  /* Theories of vision, hearing and pain: at least five scenes each (vision and hearing are their own kinds now).
     Hearing scenes use pitches at which only one theory is the textbook answer: low pitches (under about 1,000 Hz,
     where nerve firing can match the wave) for frequency theory, high pitches (above about 5,000 Hz) for place theory;
     the middle range, where both work (with the volley principle), is left out. */
  var THEORY = [
    { id: 'rg-blind', key: 'trichromatic', text: 'Jamal cannot tell red from green apples. One of the three types of cones in his retinas does not work normally.' },
    { id: 'pixels', key: 'trichromatic', text: 'Up close, a phone screen is made only of tiny red, green and blue dots, yet together they show every color Eva sees.' },
    { id: 'spotlights', key: 'trichromatic', text: 'On a stage, red, green and blue spotlights overlap; where all three meet, the audience sees white.' },
    { id: 'camera', key: 'trichromatic', text: 'A camera maker copies the eye by giving each pixel three sensors, one each for short, medium and long wavelengths of light.' },
    { id: 'missing-s', key: 'trichromatic', text: 'Dev was born without working short-wavelength cones, so some colors that his friends tell apart easily look the same to him.' },
    { id: 'tv', key: 'trichromatic', text: 'A TV shows yellow by lighting red and green dots side by side, with no yellow dot at all, and viewers see yellow.' },
    { id: 'anomaloscope', key: 'trichromatic', text: 'On an eye doctor’s color test, Omar needs far more red light than most people to match a yellow, because one of his three kinds of color receptors responds abnormally.' },
    { id: 'mixer', key: 'trichromatic', text: 'Using only a red, a green and a blue light, a lighting designer mixes beams until they match the exact color of a paint sample.' },
    { id: 'single-cones', key: 'trichromatic', text: 'Recording from single cones in a donated human retina, researchers find three groups: one responds best to short wavelengths, one to medium and one to long.' },
    { id: 'three-lights', key: 'trichromatic', text: 'In a classic lab test, people with normal color vision match any color shown to them by adjusting the strength of just three lights.' },
    { id: 'monitor', key: 'trichromatic', text: 'A designer zooms in on a yellow area of a computer monitor and finds only lit red and green subpixels.' },
    { id: 'dog', key: 'trichromatic', text: 'Dogs have only two kinds of cones, so a red ball and a green ball look much alike to them, while people with three kinds tell them apart easily.' },
    { id: 'projector', key: 'trichromatic', text: 'A projector builds a full-color picture from just three beams of light: red, green and blue.' },
    { id: 'plates', key: 'trichromatic', text: 'On a dot-pattern color test, Leo cannot see a number hidden in red and green dots, because his long-wavelength cones are missing.' },
    { id: 'gene', key: 'trichromatic', text: 'A genetic test shows that Ray lacks the gene for his medium-wavelength cone pigment, so reds and greens look alike to him.' },
    { id: 'flag', key: 'opponent', text: 'After staring at a green, black and yellow flag, Priya looks at a white wall and sees a red, white and blue flag.' },
    { id: 'red-dot', key: 'opponent', text: 'After staring at a red dot for 30 seconds, Ken looks at a white wall and sees a green dot.' },
    { id: 'reddish-green', key: 'opponent', text: 'People can imagine a bluish green or a yellowish red, but nobody can picture a reddish green or a bluish yellow.' },
    { id: 'negative', key: 'opponent', text: 'After staring at a photo negative of a face for 30 seconds, Zoe looks at a blank wall and briefly sees the face in its normal colors.' },
    { id: 'pathway', key: 'opponent', text: 'Beyond the retina, a neuroscientist finds cells that fire faster to yellow light and slower to blue light.' },
    { id: 'ganglion', key: 'opponent', text: 'Recording from the retina, a scientist finds ganglion cells that are excited by red light and inhibited by green light.' },
    { id: 'scrubs', key: 'opponent', text: 'After hours of looking at red blood during surgery, surgeons see green spots on white walls, one reason many operating rooms use green.' },
    { id: 'blue-square', key: 'opponent', text: 'After staring at a bright blue square, Mia looks at a white page and sees a yellow square.' },
    { id: 'green-heart', key: 'opponent', text: 'After staring at a green heart for 40 seconds, Lily looks at a white sheet and sees a red heart.' },
    { id: 'yellow-sticker', key: 'opponent', text: 'After staring at a yellow sticker, Noah looks at a white wall and sees a blue patch.' },
    { id: 'bluish-yellow', key: 'opponent', text: 'Art students easily describe a greenish blue, but none of them can picture a color that is bluish and yellowish at the same time.' },
    { id: 'thalamus', key: 'opponent', text: 'In the brain’s visual relay station in the thalamus, researchers find neurons that fire more to green light and less to red light.' },
    { id: 'goggles', key: 'opponent', text: 'After skiing all afternoon in red-tinted goggles, Ana takes them off, and the white snow looks slightly green for a while.' },
    { id: 'black-square', key: 'opponent', text: 'After staring at a black square on white paper, Eli looks at a white wall and sees a bright, light square.' },
    { id: 'cancel', key: 'opponent', text: 'In a lab, adding blue light to a yellowish light makes the yellow fade toward gray; no amount of mixing gives a color that looks bluish yellow.' },
    { id: 'night', key: 'rods', text: 'Walking outside on a moonless night, Sam can see shapes but no colors, and sees a faint star better by looking slightly to the side of it.' },
    { id: 'theater', key: 'rods', text: 'Walking into a dark movie theater, Ali at first sees almost nothing; after several minutes he can make out the seats, but only in shades of gray.' },
    { id: 'sidestar', key: 'rods', text: 'Stargazers learn to look a little to the side of a faint star, so its light falls away from the center of the retina, onto the cells that work in dim light.' },
    { id: 'midnight', key: 'rods', text: 'In the garden at midnight, Rosa can see the shapes of the flowers but cannot tell the red roses from the yellow ones.' },
    { id: 'dusk', key: 'rods', text: 'A patient with a rare retinal disease sees well in daylight but is nearly blind at dusk and at night.' },
    { id: 'owl', key: 'rods', text: 'Owls hunt at night with retinas packed with the receptors that respond to very dim light.' },
    { id: 'garage', key: 'rods', text: 'In a dim parking garage, June notices a faint movement at the edge of her vision before she can see it when looking straight at it.' },
    { id: 'camping', key: 'rods', text: 'On a camping trip, Kai’s eyes slowly adjust to the dark over about 20 minutes until he can see the trail, though everything looks gray.' },
    { id: 'vitamin-a', key: 'rods', text: 'A vitamin A shortage leaves Kofi nearly blind in dim light, though he sees normally in daylight.' },
    { id: 'moonmap', key: 'rods', text: 'Under moonlight, Ella can see the outline of her trail map but cannot tell the red trail from the blue one.' },
    { id: 'periphery', key: 'rods', text: 'A diagram of the retina shows that the receptors for very dim light are most common away from the center and absent from the fovea.' },
    { id: 'cave', key: 'rods', text: 'When his flashlight dies in a cave, Ben waits; slowly he can see the rocks again, but only in grays.' },
    { id: 'cat', key: 'rods', text: 'Cats see well at night because their retinas hold far more of the dim-light receptors than human retinas do.' },
    { id: 'blackout', key: 'rods', text: 'During a power outage, Mei can find the doorway in her dark hallway, but every color has vanished.' },
    { id: 'sentry', key: 'rods', text: 'On a dark night, a guard spots a moving shadow at the side of his view that seems to vanish when he looks straight at it.' },
    { id: 'detail', key: 'cones', text: 'Reading small print in bright light, Lena uses the center of her retina, packed with the cells that see fine detail and color.' },
    { id: 'sign', key: 'cones', text: 'To read a street sign far away, Nate looks straight at it in daylight, so its image falls on the fovea, where the cells for sharp detail are packed.' },
    { id: 'leaves', key: 'cones', text: 'At noon in bright sun, Ivy can tell apart dozens of shades of green in the leaves.' },
    { id: 'jeweler', key: 'cones', text: 'Under a bright lamp, a jeweler looks straight at a ring to see tiny scratches and the exact color of its stone.' },
    { id: 'paint', key: 'cones', text: 'Under the bright lights of a paint store, Leo can tell two blues apart that looked the same in his dim hallway.' },
    { id: 'needle', key: 'cones', text: 'Threading a needle in daylight, Ben holds it straight in front of his eyes so the needle’s tiny eye falls on the fovea.' },
    { id: 'macula', key: 'cones', text: 'After damage to the center of her retina, Grace can no longer read or see the colors of a face she looks straight at, though her side vision still works.' },
    { id: 'wire', key: 'cones', text: 'In a brightly lit room, an electrician looks straight at thin wires to tell the red wire from the orange one.' },
    { id: 'eye-chart', key: 'cones', text: 'At the eye doctor, Ava reads the smallest letters on a brightly lit chart by looking straight at each one.' },
    { id: 'fabric', key: 'cones', text: 'In a sunny shop window, Tom matches two shades of red fabric exactly.' },
    { id: 'streetmap', key: 'cones', text: 'Reading tiny street names on a paper map in daylight, Joy holds the map right in front of her eyes and looks straight at each word.' },
    { id: 'fovea', key: 'cones', text: 'A microscope image of the fovea shows it packed only with the receptors that need bright light.' },
    { id: 'warbler', key: 'cones', text: 'In bright sun, a birdwatcher looks straight at a warbler to see the exact yellow of its throat and the thin stripes on its wings.' },
    { id: 'berries', key: 'cones', text: 'In daylight, Sara looks straight at the bush and picks out the ripe red strawberries among the green ones.' },
    { id: 'restorer', key: 'cones', text: 'Under bright studio lights, an art restorer looks straight at a faded patch of a painting to match its exact shade.' },
    { id: 'high', key: 'place', text: 'A high-pitched whistle makes hair cells near the base of the cochlea vibrate most.' },
    { id: 'tone8k', key: 'place', text: 'An 8,000 Hz tone makes the basilar membrane bend most at one spot near the base of the cochlea, and that spot tells the brain the pitch.' },
    { id: 'factory', key: 'place', text: 'Years of loud factory noise damage the hair cells near the base of the cochlea, and the worker loses hearing only for high-pitched sounds.' },
    { id: 'implant', key: 'place', text: 'A cochlear implant sends high-pitched sounds to electrodes near the base of the cochlea and lower ones to electrodes deeper inside.' },
    { id: 'trill', key: 'place', text: 'A bird’s 10,000 Hz trill is heard because hair cells at one narrow spot near the base of the cochlea respond most strongly.' },
    { id: 'map', key: 'place', text: 'Scientists find that each spot along the basilar membrane responds best to one pitch: high pitches near the base, low pitches near the tip.' },
    { id: 'tone12k', key: 'place', text: 'A 12,000 Hz tone in a hearing test makes the basilar membrane bend most at one spot close to the oval window.' },
    { id: 'aging', key: 'place', text: 'As people age, they usually lose hearing for high-pitched sounds first, because the hair cells near the base of the cochlea wear out first.' },
    { id: 'low', key: 'frequency', text: 'A very low hum makes the whole basilar membrane vibrate, and the auditory nerve fires at the same rate as the sound wave.' },
    { id: 'bass', key: 'frequency', text: 'A 100 Hz bass note makes auditory nerve fibers fire about 100 times a second, in step with the sound wave.' },
    { id: 'hum60', key: 'frequency', text: 'The 60 Hz hum of a refrigerator is signaled by nerve impulses that match the wave: about 60 bursts a second.' },
    { id: 'tuba', key: 'frequency', text: 'When a tuba plays a low 50 Hz note, the whole basilar membrane vibrates, and the pitch is signaled by how fast the nerve fires.' },
    { id: 'drum', key: 'frequency', text: 'A deep 80 Hz drumbeat makes the auditory nerve send about 80 impulses every second, one with each wave.' },
    { id: 'engine', key: 'frequency', text: 'The low 90 Hz rumble of a truck engine is signaled by the auditory nerve firing about 90 times a second, in time with each wave.' },
    { id: 'foghorn', key: 'frequency', text: 'A ship’s 40 Hz foghorn makes the whole basilar membrane vibrate, and the nerve impulses match the rate of the sound wave.' },
    { id: 'cello', key: 'frequency', text: 'A cello’s low 65 Hz note sets auditory nerve fibers firing about 65 times a second.' },
    { id: 'phantom', key: 'phantom', text: 'Months after his leg was amputated, Carlos still feels sharp pain in his missing foot.' },
    { id: 'itch', key: 'phantom', text: 'Years after losing her arm in an accident, Lena sometimes feels an itch on fingers that are no longer there.' },
    { id: 'toes', key: 'phantom', text: 'After surgery removed his lower leg, Marco still feels his missing toes curling.' },
    { id: 'rub', key: 'gate', text: 'After bumping her elbow, Ruth rubs it hard, and the pain eases.' },
    { id: 'shake', key: 'gate', text: 'After shutting his finger in a door, Jae shakes his hand hard, and the throbbing feels weaker.' },
    { id: 'shot', key: 'gate', text: 'A nurse firmly rubs the skin next to the spot while giving a shot, and the child feels less pain.' },
    { id: 'tens', key: 'gate', text: 'A small device sends gentle tingling pulses to the skin over a sore back, and the pain eases.' }
  ];
  /* Hearing scenes built from a sound source and a pitch (depth pass 2, review 2026-12-23): low sources only at 30 to
     100 Hz (the nerve can fire with every wave: frequency theory), high sources only at 6,000 to 16,000 Hz (one spot
     near the base bends most: place theory). The middle range, where both theories work, never appears. */
  var HEAR_LOW = [
    { id: 'organ', src: 'a pipe organ’s lowest pipes', hz: [33, 37, 41] },
    { id: 'bassgtr', src: 'a bass guitar’s open strings', hz: [41, 55, 73, 98] },
    { id: 'sub', src: 'a subwoofer in a car', hz: [40, 50, 60, 70, 80] },
    { id: 'dblbass', src: 'a double bass', hz: [41, 49, 55, 65, 82] },
    { id: 'diesel', src: 'a ship’s diesel engine', hz: [50, 60] },
    { id: 'taiko', src: 'a large taiko drum', hz: [50, 60, 70, 80] },
    { id: 'idle', src: 'an idling motorcycle', hz: [35, 45, 55] },
    { id: 'didge', src: 'a didgeridoo', hz: [65, 70, 75] }
  ];
  var HEAR_HIGH = [
    { id: 'testtone', src: 'tone in a hearing test', hz: [6000, 8000, 10000, 12000, 14000, 16000] },
    { id: 'app', src: 'tone from a phone app', hz: [7000, 9000, 11000, 13000, 15000] },
    { id: 'crt', src: 'whine from an old tube TV', hz: [15000, 15500] },
    { id: 'trill2', src: 'note in a songbird’s trill', hz: [6000, 7000, 8000, 9000] },
    { id: 'feedback', src: 'squeal of microphone feedback', hz: [6000, 6500, 7000, 7500] },
    { id: 'cymbal', src: 'shimmer of a cymbal', hz: [8000, 10000, 12000] }
  ];
  var HEAR_LOW_T = [
    function(s, hz){ return 'A low ' + hzs(hz) + ' sound from ' + s + ' makes auditory nerve fibers fire about ' + hz + ' times a second, in step with the sound wave.'; },
    function(s, hz){ return 'The low ' + hzs(hz) + ' sound of ' + s + ' makes the whole basilar membrane vibrate, and the pitch is signaled by how fast the nerve fires: about ' + hz + ' impulses a second.'; },
    function(s, hz){ return 'Recording from the auditory nerve during the ' + hzs(hz) + ' sound of ' + s + ', a scientist counts about ' + hz + ' bursts of impulses a second, one with each wave.'; }
  ];
  var HEAR_HIGH_T = [
    function(s, hz){ return cap(an(hz)) + ' ' + hzs(hz) + ' ' + s + ' makes the basilar membrane bend most at one narrow spot near the base of the cochlea, and that spot tells the brain the pitch.'; },
    function(s, hz){ return 'After the hair cells near the base of her cochlea are damaged, Rae can no longer hear ' + an(hz) + ' ' + hzs(hz) + ' ' + s + ', though low sounds are still clear.'; },
    function(s, hz){ return 'Scientists watching the cochlea find that ' + an(hz) + ' ' + hzs(hz) + ' ' + s + ' excites hair cells at only one spot, close to the base.'; }
  ];
  function an(hz){ return /^(8|11|18)/.test(String(hz)) ? 'an' : 'a'; }
  function hzs(hz){ return (hz >= 1000 ? String(hz).replace(/(\d)(\d{3})$/, '$1,$2') : String(hz)) + ' Hz'; }
  function hearScene(r, key){
    var low = key === 'frequency', S2 = r.pick(low ? HEAR_LOW : HEAR_HIGH), hz = r.pick(S2.hz), ti = r.int(0, 2), T2 = (low ? HEAR_LOW_T : HEAR_HIGH_T)[ti];
    return { id: 'gen-' + S2.id + '-' + hz + '-' + ti, key: key, hz: hz, text: T2(S2.src, hz) };
  }
  var THEORY_NAME = { trichromatic: 'Trichromatic theory', opponent: 'Opponent-process theory', rods: 'Rods', cones: 'Cones', place: 'Place theory', frequency: 'Frequency theory', phantom: 'Phantom limb sensation', gate: 'Gate-control theory' };
  var THEORY_WHY = {
    trichromatic: 'Three kinds of cones (most sensitive to short, medium and long wavelengths) combine to give every color; if one kind fails, some colors look alike.',
    opponent: 'Cells after the cones are paired as red-green, blue-yellow and black-white; tiring one side by staring makes its opponent show up as an afterimage.',
    rods: 'Rods work in dim light and see no color; there are more of them away from the center of the retina.',
    cones: 'Cones need bright light and give color and fine detail; they are packed in the fovea.',
    place: 'Different pitches make different places on the basilar membrane vibrate most: high pitches near the base.',
    frequency: 'For low pitches, the nerve fires at the same rate as the sound wave (the volley principle extends this to higher pitches).',
    phantom: 'The brain still has a map of the missing limb and can produce sensations, including pain, from it.',
    gate: 'Signals from touch and rubbing can close a “gate” in the spinal cord, so fewer pain signals reach the brain.'
  };
  var THEORY_NEAR = { trichromatic: ['opponent', 'cones', 'rods'], opponent: ['trichromatic', 'rods', 'cones'], rods: ['cones', 'trichromatic', 'opponent'], cones: ['rods', 'trichromatic', 'opponent'],
    place: ['frequency', 'gate', 'trichromatic'], frequency: ['place', 'gate', 'opponent'], phantom: ['gate', 'place', 'opponent'], gate: ['phantom', 'frequency', 'place'] };
  var VISION = ['trichromatic', 'opponent', 'rods', 'cones'], HEARING = ['place', 'frequency'];
  /* The drill draws its figure only for the original scenes (the figure is that scene's picture); a newer scene is
     read from its text, so a picture never shows a different scene from the one described. */
  var ORIG_DEPTH = ['road', 'trees', 'hills', 'field', 'mountains', 'vr', 'finger'], ORIG_GESTALT = ['kanizsa', 'vase', 'pairs', 'rows'];
  /* ----------------------------------------------------------- drills */
  var SK = { outcome: '1.A', rate: '3.B', criterion: '1.A', jnd: '3.B', notice: '1.A', thresh: '3.A', what: '1.A', color: '1.A', theory: '1.A', kind: '1.A', cue: '1.A', law: '1.A', mono: '1.A', other: '1.A', where: '1.A' };
  function step(key, label, o){ var s = { key: key, label: label, practice: SK[key] || '1.A' }; for(var k in o) s[k] = o[k]; return s; }
  function num(key, label, answer, d, o){
    o = o || {};
    var abs = Math.max(o.abs || 0, 0.6 * Math.pow(10, -d));
    return step(key, label, { kind: 'num', d: d, unit: o.unit, hint: o.hint, cell: M.cell(answer, 1e-9, o.mistakes || [], abs) });
  }
  function choice(key, label, opts){ return step(key, label, { kind: 'choice', options: opts.map(function(x){ return x[0]; }), why: opts.map(function(x){ return x[1]; }), correct: 0 }); }
  function f(x, d){ return M.fixed(x, d); }

  var OUTCOME = {
    hit: ['A hit', 'The signal was there and they said yes: a hit.'],
    miss: ['A miss', 'The signal was there but they said no: a miss.'],
    fa: ['A false alarm', 'No signal, but they said yes: a false alarm.'],
    cr: ['A correct rejection', 'No signal, and they said no: a correct rejection.']
  };
  function pl(n, one, many){ return n + ' ' + (n === 1 ? one : many); }
  function genSdt(r, c){
    var set = r.pick(c.settings || [{ who: 'a radiologist', sig: 'a small tumor on a scan', yes: 'reports a tumor' }]);
    var trials = r.int(c.trials ? c.trials[0] : 40, c.trials ? c.trials[1] : 60), sigN = Math.round(trials / 2), noiseN = trials - sigN;
    var hits = r.int(Math.round(sigN * 0.55), sigN - 2), fas = r.int(1, Math.round(noiseN * 0.35));
    var misses = sigN - hits, crs = noiseN - fas;
    var outcome = r.pick(['hit', 'miss', 'fa', 'cr']);
    var cases = { hit: 'The signal is present and ' + set.who + ' ' + set.yes + '.', miss: 'The signal is present, but ' + set.who + ' does not notice it.', fa: 'There is no signal, but ' + set.who + ' ' + set.yes + ' anyway.', cr: 'There is no signal, and ' + set.who + ' correctly says nothing is there.' };
    var text = '<p>' + (c.lead ? c.lead + ' ' : '') + 'In ' + trials + ' trials, ' + set.who + ' looks for ' + set.sig + '. The signal is present on ' + sigN + ' trials and absent on ' + noiseN + '. Results (invented): ' + pl(hits, 'hit', 'hits') + ', ' + pl(misses, 'miss', 'misses') + ', ' + pl(fas, 'false alarm', 'false alarms') + ' and ' + pl(crs, 'correct rejection', 'correct rejections') + '.</p>';
    var steps = [];
    var oth = ['hit', 'miss', 'fa', 'cr'].filter(function(k){ return k !== outcome; });
    steps.push(choice('outcome', 'On one trial: ' + cases[outcome] + ' Which outcome is this?', [[OUTCOME[outcome][0], 'Right. ' + OUTCOME[outcome][1]]].concat(oth.map(function(k){ return [OUTCOME[k][0], OUTCOME[k][1] + ' That is not this trial.']; }))));
    var askHit = r() < 0.5;
    var rate = askHit ? E({ fn: 'mul', args: [100, { fn: 'div', args: [hits, sigN] }] }) : E({ fn: 'mul', args: [100, { fn: 'div', args: [fas, noiseN] }] });
    steps.push(num('rate', askHit ? 'What is the hit rate, as a percent of the trials with the signal? (Round to a whole percent.)' : 'What is the false-alarm rate, as a percent of the trials without the signal? (Round to a whole percent.)', E({ fn: 'round', args: [rate, 0] }), 0, { unit: '%', abs: 0.6,
      hint: askHit ? 'Hits divided by the trials with the signal, times 100.' : 'False alarms divided by the trials without the signal, times 100.',
      mistakes: askHit ? [{ value: E({ fn: 'round', args: [{ fn: 'mul', args: [100, { fn: 'div', args: [hits, trials] }] }, 0] }), why: 'Divide by the ' + sigN + ' trials that had the signal, not by all ' + trials + '.' }, { value: E({ fn: 'round', args: [{ fn: 'mul', args: [100, { fn: 'div', args: [hits, { fn: 'add', args: [hits, fas] }] }] }, 0] }), why: 'The hit rate compares hits with misses (the signal trials), not with false alarms.' }]
        : [{ value: E({ fn: 'round', args: [{ fn: 'mul', args: [100, { fn: 'div', args: [fas, trials] }] }, 0] }), why: 'Divide by the ' + noiseN + ' trials without the signal, not by all ' + trials + '.' }, { value: E({ fn: 'round', args: [{ fn: 'mul', args: [100, { fn: 'div', args: [crs, noiseN] }] }, 0] }), why: 'That is the correct-rejection rate. False alarms are the yes answers when nothing was there.' }] }));
    var strict = r() < 0.5;
    steps.push(choice('criterion', strict ? 'False alarms are costly here, so ' + set.who + ' decides to say yes only when very sure (a stricter criterion). What happens?' : 'Missing a real signal is the worst outcome here, so ' + set.who + ' decides to say yes whenever unsure (a more lenient criterion). What happens?', strict ? [
      ['Fewer false alarms, but more misses.', 'Right. A stricter criterion means saying yes less often: fewer false alarms and fewer hits, so more misses.'],
      ['More hits and fewer misses than before.', 'Saying yes less often cannot raise hits. A stricter criterion trades hits for fewer false alarms.'],
      ['Both hits and false alarms go up.', 'That is a more lenient criterion. Being stricter lowers both.'],
      ['Their senses become sharper and clearer.', 'Changing the criterion is a decision, not sharper senses: the signal is just as hard to see.']
    ] : [
      ['More hits, but also more false alarms.', 'Right. A lenient criterion means saying yes more often: more hits (fewer misses) and more false alarms.'],
      ['More hits and fewer false alarms than before.', 'Saying yes more often raises false alarms too. Only a stronger signal or sharper senses can raise hits alone.'],
      ['Fewer false alarms, but more misses.', 'That is a stricter criterion.'],
      ['Their senses become sharper and clearer.', 'The criterion is a decision about when to say yes; it does not change what they can sense.']
    ]));
    var sol = [
      'Hit rate = ' + hits + ' / ' + sigN + ' × 100 = ' + f(E({ fn: 'mul', args: [100, { fn: 'div', args: [hits, sigN] }] }), 1) + '%. False-alarm rate = ' + fas + ' / ' + noiseN + ' × 100 = ' + f(E({ fn: 'mul', args: [100, { fn: 'div', args: [fas, noiseN] }] }), 1) + '%.',
      'Signal detection theory: whether we report a faint signal depends on how strong it is and on our criterion (expectations, motivation, costs), not on a fixed threshold alone.'
    ];
    return { ctx: c.id, topic: c.topic, type: 'sdt', text: text, steps: steps, solution: sol,
      given: { hits: hits, misses: misses, fas: fas, crs: crs, sigN: sigN, noiseN: noiseN, outcome: outcome, askHit: askHit, strict: strict },
      figure: { kind: 'sdtgrid', hits: hits, misses: misses, fas: fas, crs: crs } };
  }

  function genWeber(r, c){
    var sense = r.pick(c.senses || ['weight']), W = WEBER[sense], base = r.pick(c.bases || [40, 50, 80, 100, 150, 200, 250, 300, 400, 500, 600, 800]);
    var I = sense === 'pitch' ? r.pick([200, 400, 500, 800, 1000, 2000]) : base, j = jnd(I, W.k);
    var add = r.pick([E({ fn: 'mul', args: [j, 0.5] }), E({ fn: 'mul', args: [j, 1.5] }), E({ fn: 'mul', args: [j, 2] }), E({ fn: 'mul', args: [j, 0.4] }), E({ fn: 'mul', args: [j, 0.75] }), E({ fn: 'mul', args: [j, 1.25] }), E({ fn: 'mul', args: [j, 3] })]);
    add = M.round(add, j < 2 ? 2 : 1);
    var noticed = add >= j - 1e-9;
    var unit = W.unit, what = sense === 'weight' ? 'a ' + I + ' ' + unit + ' weight' : sense === 'pitch' ? 'a ' + I + ' Hz tone' : I + ' ' + unit + ' of ' + W.name;
    var who = r.pick(['A participant', 'Jordan', 'Mei', 'A volunteer', 'Rafael', 'Aisha', 'Tom', 'Lena']);
    var text = '<p>' + (c.lead ? c.lead + ' ' : '') + 'For ' + W.name + ', the Weber fraction is about ' + W.pct + '% (a textbook value; it varies between people). ' + who + ' starts with ' + what + '.</p>';
    var d = j < 1 ? 2 : 1;
    var steps = [
      num('jnd', 'By Weber’s law, what is the just noticeable difference for ' + what + '?', j, d, { unit: unit, abs: Math.pow(10, -d) * 0.6, hint: 'JND = Weber fraction × the starting stimulus: ' + W.pct + '% of ' + I + '.',
        mistakes: [{ value: W.pct, why: 'That is the Weber fraction itself. The JND is that fraction of the starting stimulus: ' + W.pct + '% of ' + I + '.' }, { value: E({ fn: 'add', args: [I, j] }), why: 'That is the new stimulus. The JND is only the change: ' + W.pct + '% of ' + I + '.' }] }),
      choice('notice', 'The stimulus is increased by ' + add + ' ' + unit + '. Will the participant notice the change at least half the time?', noticed ? [
        ['Yes: ' + add + ' ' + unit + ' is at least the JND.', 'Right. A change as large as the JND is noticed at least half the time.'],
        ['No: the change must be the same size for every stimulus.', 'Weber’s law says the opposite: the JND grows in proportion to the stimulus.'],
        ['No: changes smaller than ' + W.pct + ' ' + unit + ' are never noticed.', 'The fraction is a percent of the stimulus, not a fixed amount in ' + unit + '.'],
        ['It depends only on the absolute threshold.', 'The absolute threshold is about detecting a stimulus at all. Noticing a change is the difference threshold (JND).']
      ] : [
        ['No: ' + add + ' ' + unit + ' is smaller than the JND.', 'Right. A change smaller than the JND is noticed less than half the time.'],
        ['Yes: any change in the stimulus is noticed.', 'Only changes of at least the JND are noticed reliably. This one is smaller.'],
        ['Yes, because ' + add + ' is more than ' + W.pct + '.', 'Compare ' + add + ' ' + unit + ' with the JND in ' + unit + ' (' + M.fmt(j, 3) + '), not with the percent.'],
        ['It depends only on the absolute threshold.', 'Noticing a change is the difference threshold (JND), not the absolute threshold.']
      ])
    ];
    var sol = ['JND = ' + W.pct + '% × ' + I + ' = ' + M.fmt(j, 3) + ' ' + unit + '.', 'The change of ' + add + ' ' + unit + ' is ' + (noticed ? 'at least' : 'less than') + ' the JND, so it is ' + (noticed ? 'noticed at least half the time.' : 'usually not noticed.') + ' Double the stimulus and the JND doubles too.'];
    return { ctx: c.id, topic: c.topic, type: 'weber', text: text, steps: steps, solution: sol,
      given: { sense: sense, I: I, k: W.k, add: add }, figure: { kind: 'weber', sense: sense, I: I, add: add } };
  }

  function genThreshold(r, c){
    /* Review 2026-12-23: the 50% point moves (the 3rd, 4th or 5th column, or halfway between two columns, read as the
       middle intensity) and the curve's steepness varies, so the key is not always the centre column. */
    var T = r.pick(c.thresholds || [6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30]), at = r.pick([2, 2.5, 3, 3.5, 4]), half = at % 1 !== 0;
    var okSteps = [1, 2, 3, 4, 5].filter(function(s){ return (!half || s % 2 === 0) && T - at * s >= 1; });
    if(!okSteps.length){ at = 2; half = false; okSteps = [1, 2]; }
    var step0 = r.pick(okSteps), lvls = [];
    for(var i = 0; i < 7; i++) lvls.push(T + (i - at) * step0);
    var slope = step0 * r.pick([0.4, 0.5, 0.6, 0.75]), pct = lvls.map(function(I){ return Math.round(detect(I, T, slope)); });
    var what = r.pick(c.stimuli || [{ s: 'a faint tone', u: 'dB' }]), who = r.pick(['A participant', 'Jordan', 'Mei', 'A volunteer', 'Rafael', 'Aisha']), reps = r.pick([20, 40, 50, 100]);
    var text = '<p>' + (c.lead ? c.lead + ' ' : '') + who + ' is presented with ' + what.s + ' at seven intensities, ' + reps + ' times each, and says whether they detected it. The table gives the percent of trials detected (invented data).</p>' +
      '<table class="ls-tbl"><caption>Percent of trials detected</caption><thead><tr><th scope="col">Intensity (' + what.u + ')</th>' + lvls.map(function(I){ return '<th scope="col">' + I + '</th>'; }).join('') + '</tr></thead><tbody><tr><th scope="row">Detected</th>' + pct.map(function(p){ return '<td>' + p + '%</td>'; }).join('') + '</tr></tbody></table>';
    var steps = [
      num('thresh', 'What is the absolute threshold, in ' + what.u + '?', T, 0, { unit: what.u, abs: 0.5, hint: 'The intensity detected on half (50%) of the trials. If no column shows 50%, it lies between the two columns on either side of 50%.',
        mistakes: [{ value: lvls[lvls.length - 1], why: 'That intensity is detected almost every time. The absolute threshold is where detection is 50%.' }, { value: lvls[0], why: 'That intensity is rarely detected. The absolute threshold is where detection is 50%.' }] }),
      choice('what', 'Which statement about the absolute threshold is correct?', [
        ['It is the weakest stimulus detected half the time.', 'Right. Detection rises gradually, so the threshold is defined at 50%.'],
        ['It is the weakest stimulus ever detected.', 'Detection rises gradually; a stimulus far below threshold is still caught now and then by chance.'],
        ['It is the smallest change between two stimuli that can be noticed.', 'That is the difference threshold (the JND).'],
        ['It is the same for every person and every day.', 'Thresholds differ between people and change with fatigue, expectations and attention.']
      ])
    ];
    return { ctx: c.id, topic: c.topic, type: 'threshold', text: text, steps: steps, solution: [(half ? 'Detection is ' + pct[at - 0.5] + '% at ' + lvls[at - 0.5] + ' and ' + pct[at + 0.5] + '% at ' + lvls[at + 0.5] + ' ' + what.u + ', equally far either side of 50%, so 50% falls halfway between: ' : 'Detection is 50% at ' + T + ' ' + what.u + ', so ') + 'the absolute threshold is ' + T + ' ' + what.u + '.', 'Below threshold a stimulus is not detected most of the time; above it, most of the time.'],
      given: { levels: lvls, pct: pct, T: T }, figure: { kind: 'psycho', levels: lvls, pct: pct, unit: what.u, T: T } };
  }

  var COLORS = ['red', 'green', 'blue', 'yellow'], AFTER_COLORS = ['red', 'green', 'blue', 'yellow', 'black'];
  /* Afterimage scenes (depth pass): a shape of one color on a white card, stared at, then a white surface. Nine
     shapes, five colors (black's afterimage is a light patch: the black-white pair), eight people, four stare times and
     four surfaces. */
  var SHAPES = ['square', 'circle', 'star', 'heart', 'triangle', 'cross', 'arrow', 'diamond', 'letter A'];
  var STARERS = ['Kiara', 'Mateo', 'Hana', 'Omar', 'Lucy', 'Andre', 'Priya', 'Sam'];
  var SURFACES = ['a plain white page', 'a white wall', 'a blank white screen', 'the white ceiling'];
  var OPTS = ['red', 'green', 'blue', 'yellow', 'white', 'black'];
  function genAfterimage(r, c){
    var col = r.pick(c.colors || AFTER_COLORS), opp = AFTER[col], shape = r.pick(SHAPES), who = r.pick(STARERS), secs = r.pick([20, 30, 40, 60]), surf = r.pick(SURFACES);
    var text = '<p>' + (c.lead ? c.lead + ' ' : '') + who + ' stares at the center of a ' + col + ' ' + shape + ' on a white card for ' + secs + ' seconds, then looks at ' + surf + '.</p>';
    // three distractors: the stared color itself, then colors that are not its opponent (never white for a color,
    // whose afterimage is a color; never black, which no afterimage on white is)
    var dis = [col].concat(M.shuffle(r, OPTS.filter(function(k){ return k !== col && k !== opp && k !== 'black' && (col === 'black' || k !== 'white'); }))).slice(0, 3);
    var steps = [
      choice('color', 'What does ' + who + ' see in the afterimage?', [[col === 'black' ? 'A white (light) ' + shape : 'A ' + opp + ' ' + shape, 'Right. ' + cap(col) + ' and ' + opp + ' are an opponent pair: tiring the ' + col + ' side lets ' + opp + ' show.']].concat(dis.map(function(k){
        return ['A ' + k + ' ' + shape, k === col ? 'An afterimage is not the same color: it is the opponent color, ' + opp + '.' : k === 'white' ? 'A colored shape leaves a colored afterimage, its opponent: ' + opp + '.' : cap(k) + ' is not ' + col + '’s opponent; the pairs are red and green, blue and yellow, black and white.'];
      }))),
      choice('theory', 'Which theory explains this afterimage?', [
        ['Opponent-process theory', 'Right. ' + THEORY_WHY.opponent],
        ['Young-Helmholtz trichromatic theory', 'Three cone types explain color mixing and most color blindness, but not why the afterimage is the opponent color.'],
        ['Place theory of pitch', 'Place theory is about hearing pitch.'],
        ['Gate-control theory of pain', 'Gate-control theory is about pain.']
      ])
    ];
    return { ctx: c.id, topic: c.topic, type: 'afterimage', text: text, steps: steps, solution: ['Staring tires the ' + col + ' side of the ' + col + '-' + opp + ' opponent cells. On white, the ' + opp + ' side wins for a moment: a ' + (col === 'black' ? 'light' : opp) + ' afterimage of the ' + shape + '.', 'The two theories work together: trichromatic at the cones, opponent-process further along the visual pathway.'],
      given: { color: col, shape: shape }, figure: { kind: 'after', color: col, shape: shape } };
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

  function genAdapt(r, c){
    if(r() < 0.45){
      var a = r.pick(ADAPT), isA = a.kind === 'adapt';
      var steps = [choice('kind', 'Which concept best explains this?', isA ? [
        ['Sensory adaptation', 'Right. Under constant stimulation the receptors respond less, so the sensation fades.'],
        ['Habituation', 'Habituation is paying less attention to a stimulus you can still sense. Here the sense itself fades.'],
        ['The absolute threshold', 'The stimulus is still well above threshold; the receptors simply respond less over time.'],
        ['Sensory interaction', 'Sensory interaction is one sense affecting another, like smell and taste. Only one sense is involved here.']
      ] : [
        ['Habituation', 'Right. He can still hear it if he listens: his attention, not his ears, stopped responding.'],
        ['Sensory adaptation', 'In adaptation the receptors themselves respond less. He can still hear the hum when he tries, so it is habituation.'],
        ['The just noticeable difference', 'Nothing changed in the stimulus; he simply stopped attending to it.'],
        ['Selective attention to a louder sound', 'There is no other sound here; he habituated to a repeated one.']
      ])];
      return { ctx: c.id, topic: c.topic, type: 'adapt', text: '<p>' + (c.lead ? c.lead + ' ' : '') + a.text + '</p>', steps: steps, solution: [isA ? 'Sensory adaptation: constant stimulation, less response from the receptors.' : 'Habituation: less attention to a repeated stimulus that can still be sensed.'],
        given: { case: a.id, kind: a.kind }, figure: null };
    }
    // Never a vision scene here (review M1, 2026-12-23): under "Which concept" a cell and its theory (cones and the
    // trichromatic theory) can both be right. Vision scenes live in the vision kind, which asks for cells or for a theory.
    var t = r.pick(THEORY.filter(function(x){ return VISION.indexOf(x.key) < 0 && (!c.theories || c.theories.indexOf(x.key) > -1); }));
    var steps2 = [choice('theory', 'Which concept best explains this?', [[THEORY_NAME[t.key], 'Right. ' + THEORY_WHY[t.key]]].concat(THEORY_NEAR[t.key].map(function(k){ return [THEORY_NAME[k], THEORY_WHY[k] + ' That does not fit here.']; })))];
    return { ctx: c.id, topic: c.topic, type: 'adapt', text: '<p>' + (c.lead ? c.lead + ' ' : '') + t.text + '</p>', steps: steps2, solution: [THEORY_NAME[t.key] + ': ' + THEORY_WHY[t.key]],
      given: { case: t.id, key: t.key }, figure: null };
  }

  var DEPTH_NEAR = { 'relative-size': ['relative-clarity', 'linear-perspective', 'interposition'], interposition: ['relative-size', 'texture-gradient', 'linear-perspective'], 'linear-perspective': ['texture-gradient', 'relative-size', 'convergence'],
    'texture-gradient': ['linear-perspective', 'relative-clarity', 'relative-size'], 'relative-clarity': ['texture-gradient', 'relative-size', 'interposition'], 'retinal-disparity': ['convergence', 'linear-perspective', 'relative-size'], convergence: ['retinal-disparity', 'relative-size', 'interposition'] };
  function genDepth(r, c){
    var sc = r.pick(DEPTH_SCENES.filter(function(x){ return !c.scenes || c.scenes.indexOf(x.id) > -1; })), cue = sc.cue, D = DEPTH[cue];
    var steps = [
      choice('cue', 'Which depth cue is this?', [[D.name, 'Right. ' + D.look]].concat(DEPTH_NEAR[cue].map(function(k){ return [DEPTH[k].name, DEPTH[k].look + ' That is not what this scene shows.']; }))),
      choice('mono', 'Is it a monocular or a binocular cue?', D.kind === 'monocular' ? [
        ['Monocular: it works with one eye.', 'Right. A single picture or one eye is enough, which is why painters can use it.'],
        ['Binocular: it needs both eyes.', 'This cue works in a flat picture seen with one eye, so it is monocular.'],
        ['Neither: it is a Gestalt principle.', 'Gestalt principles group things into wholes; depth cues tell distance.'],
        ['Both, equally.', 'Binocular cues need two eyes (retinal disparity, convergence). This one works with one.']
      ] : [
        ['Binocular: it needs both eyes.', 'Right. It depends on the two eyes working together.'],
        ['Monocular: it works with one eye.', 'With one eye closed this cue disappears: it is binocular.'],
        ['Neither: it is a Gestalt principle.', 'Gestalt principles group things into wholes; depth cues tell distance.'],
        ['Both, equally.', 'It needs both eyes, so it is binocular.']
      ])
    ];
    return { ctx: c.id, topic: c.topic, type: 'depth', text: '<p>' + (c.lead ? c.lead + ' ' : '') + sc.text + '</p>', steps: steps, solution: [D.name + ' (' + D.kind + '): ' + D.look],
      given: { scene: sc.id, cue: cue }, figure: ORIG_DEPTH.indexOf(sc.id) > -1 ? { kind: 'depth', cue: cue } : null };
  }
  function genGestalt(r, c){
    var sc = r.pick(GESTALT_SCENES), law = sc.law, Gs = GESTALT[law];
    var steps = [choice('law', 'Which Gestalt principle explains what you see?', [[Gs.name, 'Right. ' + Gs.look]].concat(Object.keys(GESTALT).filter(function(k){ return k !== law; }).map(function(k){ return [GESTALT[k].name, GESTALT[k].look + ' That is not this figure.']; })))];
    steps.push(choice('other', 'What do Gestalt principles describe?', [
      ['The brain organizes parts into whole patterns.', 'Right. “The whole is different from the sum of its parts”: the brain groups the pieces into one form.'],
      ['The eye records each part on its own, with no grouping.', 'The grouping or the shape is not in any single part; the brain organizes the parts into a whole.'],
      ['Sensory receptors respond less to a stimulus that does not change.', 'That is sensory adaptation: a fading response to constant stimulation.'],
      ['The brain judges how far away an object is.', 'That is what depth cues do; Gestalt principles group parts into wholes.']
    ]));
    return { ctx: c.id, topic: c.topic, type: 'gestalt', text: '<p>' + (c.lead ? c.lead + ' ' : '') + sc.text + '</p>', steps: steps, solution: [Gs.name + ': ' + Gs.look],
      given: { scene: sc.id, law: law }, figure: ORIG_GESTALT.indexOf(sc.id) > -1 ? { kind: 'gestalt', law: law } : null };
  }

  /* Vision and hearing (depth pass, 2026-12-23): the theory or cell a scene shows, then where it acts (vision) or the
     pitches it explains best (hearing). Distractors are the other three vision answers or the other hearing theory
     plus two from other senses, so a twin is offered only where the scene rules it out. */
  var WHERE = {
    rods: ['They work in dim light and see no color.', 'They need bright light and see color.', 'They are hair-like cells deep in the cochlea of the ear.', 'They pair colors as opposites, after the cones.'],
    cones: ['They need bright light and give color and fine detail.', 'They work in dim light and see no color at all.', 'They are hair-like cells deep in the cochlea of the ear.', 'They pair colors as opposites, after the cones.'],
    trichromatic: ['In the cones of the retina: three kinds, each tuned to a range of wavelengths.', 'In cells after the cones, which pair colors as opposites such as red and green.', 'In the rods, which work in dim light.', 'In the cochlea, at different places.'],
    opponent: ['In cells after the cones, which pair colors as opposites.', 'In the cones of the retina: three kinds, each tuned to a range of wavelengths.', 'In the rods, which work in dim light.', 'In the cochlea, at different places.'],
    place: ['High pitches', 'Low pitches', 'Every pitch equally', 'Only loudness, not pitch'],
    frequency: ['Low pitches', 'High pitches', 'Every pitch equally', 'Only loudness, not pitch']
  };
  var WHERE_WHY = {
    rods: ['Right. Rods are very sensitive and need little light, but they do not tell colors apart.', 'That describes cones.', 'Rods and cones are in the retina of the eye; the cochlea is in the ear.', 'That is the opponent-process stage, after the rods and cones.'],
    cones: ['Right. Cones need bright light; they give color and sharp detail, and are packed in the fovea.', 'That describes rods.', 'Rods and cones are in the retina of the eye; the cochlea is in the ear.', 'That is the opponent-process stage, after the rods and cones.'],
    trichromatic: ['Right. The three cone types (short, medium and long wavelengths) are where the trichromatic theory works.', 'That is where opponent-process theory works, after the cones.', 'Rods do not tell colors apart.', 'The cochlea is in the ear.'],
    opponent: ['Right. Opponent cells (red against green, blue against yellow, black against white) sit after the cones, along the visual pathway.', 'That is the trichromatic stage, in the cones.', 'Rods do not tell colors apart.', 'The cochlea is in the ear.'],
    place: ['Right. Place theory explains high pitches best: each one bends the membrane most at its own spot.', 'Low pitches are what frequency theory explains: the nerve fires with each wave.', 'Each theory explains some pitches best; place theory explains the high ones.', 'Both theories are about pitch.'],
    frequency: ['Right. Frequency theory explains low pitches: the nerve can fire with each wave only when the waves are slow enough.', 'High pitches are what place theory explains: nerve cells cannot fire thousands of times a second.', 'Each theory explains some pitches best; frequency theory explains the low ones.', 'Both theories are about pitch.']
  };
  /* Receptor cells of other senses, offered beside rods and cones so the cell question keeps four plausible cells
     (review 2026-12-23: the old pair of cell names made it a choice between two). */
  var CELL_OTHER = [['Hair cells in the cochlea', 'Hair cells in the cochlea turn sound into nerve signals; this scene is about seeing.'],
    ['Pain receptors in the skin', 'Pain receptors (nociceptors) in the skin respond to harmful stimuli; this scene is about seeing.'],
    ['Taste receptor cells', 'Taste receptor cells sit in the taste buds of the tongue; this scene is about seeing.'],
    ['Smell receptor cells', 'Smell receptor cells line the top of the nose; this scene is about seeing.']];
  function genSense(r, c, keys, type){
    var t = r.pick(THEORY.filter(function(x){ return keys.indexOf(x.key) > -1; }));
    if(type === 'hearing' && r() < 0.75) t = hearScene(r, t.key);
    var cells = t.key === 'rods' || t.key === 'cones', opts;
    if(type === 'vision' && cells){
      opts = [[THEORY_NAME[t.key], 'Right. ' + THEORY_WHY[t.key]], [THEORY_NAME[t.key === 'rods' ? 'cones' : 'rods'], THEORY_WHY[t.key === 'rods' ? 'cones' : 'rods'] + ' That does not fit here.']].concat(M.shuffle(r, CELL_OTHER).slice(0, 2));
    } else {
      // a theory: the other theory of the same sense, and two theories of other senses
      var near = type === 'vision' ? [t.key === 'trichromatic' ? 'opponent' : 'trichromatic'].concat(r.pick([['place', 'gate'], ['frequency', 'gate'], ['place', 'phantom'], ['frequency', 'place']]))
        : HEARING.filter(function(k){ return k !== t.key; }).concat(r.pick([['trichromatic', 'gate'], ['opponent', 'gate'], ['opponent', 'phantom'], ['trichromatic', 'phantom']]));
      opts = [[THEORY_NAME[t.key], 'Right. ' + THEORY_WHY[t.key]]].concat(near.map(function(k){ return [THEORY_NAME[k], THEORY_WHY[k] + ' That does not fit here.']; }));
    }
    var label = cells ? 'Which receptor cells best explain this?' : 'Which theory best explains this?';
    var steps = [choice('theory', label, opts)];
    var w = WHERE[t.key], ww = WHERE_WHY[t.key];
    steps.push(choice('where', type === 'hearing' ? 'Which pitches does ' + low(THEORY_NAME[t.key]) + ' explain best?' : (t.key === 'rods' || t.key === 'cones' ? 'What is true of ' + low(THEORY_NAME[t.key]) + '?' : 'Where in the visual system does ' + low(THEORY_NAME[t.key]) + ' work?'), w.map(function(x, i){ return [x, ww[i]]; })));
    return { ctx: c.id, topic: c.topic, type: type, text: '<p>' + (c.lead ? c.lead + ' ' : '') + t.text + '</p>', steps: steps, solution: [THEORY_NAME[t.key] + ': ' + THEORY_WHY[t.key], ww[0].replace(/^Right\. /, '')],
      given: { case: t.id, key: t.key, hz: t.hz }, figure: null };
  }
  function low(s){ return s.charAt(0).toLowerCase() + s.slice(1); }
  function genVision(r, c){ return genSense(r, c, VISION, 'vision'); }
  function genHearing(r, c){ return genSense(r, c, HEARING, 'hearing'); }

  var GEN = { sdt: genSdt, weber: genWeber, threshold: genThreshold, afterimage: genAfterimage, adapt: genAdapt, depth: genDepth, gestalt: genGestalt, vision: genVision, hearing: genHearing };
  M.register('sensation', {
    sdt: sdt, pdf: pdf, detect: detect, WEBER: WEBER, jnd: jnd, AFTER: AFTER, HEX: HEX,
    DEPTH: DEPTH, GESTALT: GESTALT, DEPTH_SCENES: DEPTH_SCENES, GESTALT_SCENES: GESTALT_SCENES, ADAPT: ADAPT, THEORY: THEORY, HEAR_LOW: HEAR_LOW, HEAR_HIGH: HEAR_HIGH, THEORY_NAME: THEORY_NAME, THEORY_WHY: THEORY_WHY, VISION: VISION, HEARING: HEARING, AFTER_COLORS: AFTER_COLORS, SHAPES: SHAPES, cones: cones, opponentOf: opponentOf, firing: firing, membranePeak: membranePeak, adaptRate: adaptRate,
    TYPES: Object.keys(GEN),
    generate: function(r, ctx, type){
      var types = ctx.types || Object.keys(GEN);
      var ty = type && types.indexOf(type) > -1 ? type : r.pick(types);
      return GEN[ty](r, ctx);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
