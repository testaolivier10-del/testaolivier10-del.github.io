/* Validator for psychology/data/tools/sensation.json (Sensation and
   perception), run by scripts/check-appsych-content.mjs. OWNED BY THIS TOOL
   ONLY (builder T2). check(data, map) -> problems: the frame, then 300
   problems per context and type regenerated with the model the page runs
   (ApPsychMath.sensation), every key recomputed independently:
     sdt         the outcome named by its definition; the hit or false-alarm
                 rate from the counts with ApPsychStats; the four counts add
                 up to the trials; the criterion key from its direction
     weber       the JND as fraction x stimulus (ApPsychStats), the Weber
                 fractions against the table below; noticed iff the change
                 reaches the JND
     threshold   the 50% point read from the table (and the table rising)
     afterimage  the opponent color from the pairs below; the theory
     adapt       adaptation vs habituation and each theory case
     depth       each scene's cue, monocular or binocular from the CED's lists
     gestalt     each figure's principle
   Also: the CED's depth cues and Gestalt principles only; no em dashes. */
import { frame, sweep } from './_drills.mjs';
import { runtime } from './_shared.mjs';

export const TYPES = ['sdt', 'weber', 'threshold', 'afterimage', 'adapt', 'depth', 'gestalt', 'vision', 'hearing'];
const WEBER = { weight: 0.02, brightness: 0.08, loudness: 0.05, pitch: 0.003, salt: 0.08 };
const OPP = { red: 'green', green: 'red', blue: 'yellow', yellow: 'blue', black: 'white' };
const WHERE0 = { rods: 'They work in dim light', cones: 'They need bright light', trichromatic: 'In the cones', opponent: 'In cells after the cones', place: 'High pitches', frequency: 'Low pitches' };
const VISION = ['Trichromatic theory', 'Opponent-process theory', 'Rods', 'Cones'], HEARING = ['Place theory', 'Frequency theory'];
const MONO = ['relative-size', 'interposition', 'linear-perspective', 'texture-gradient', 'relative-clarity'], BINO = ['retinal-disparity', 'convergence'];
const GESTALT = ['closure', 'figure-ground', 'proximity', 'similarity'];
const SCENE_CUE = {"road":"linear-perspective","rails":"linear-perspective","hallway":"linear-perspective","bridge":"linear-perspective","tunnel":"linear-perspective","fences":"linear-perspective","runway":"linear-perspective","trees":"relative-size","cars":"relative-size","adults":"relative-size","balloons":"relative-size","boats":"relative-size","kids":"relative-size","gulls":"relative-size","hills":"interposition","cards":"interposition","cabin":"interposition","teapot":"interposition","books":"interposition","parked":"interposition","heads":"interposition","field":"texture-gradient","pebbles":"texture-gradient","bricks":"texture-gradient","lawn":"texture-gradient","gravel":"texture-gradient","wheat":"texture-gradient","ripples":"texture-gradient","mountains":"relative-clarity","fog":"relative-clarity","skyline":"relative-clarity","painter":"relative-clarity","smog":"relative-clarity","desert":"relative-clarity","clearday":"relative-clarity","vr":"retinal-disparity","movie3d":"retinal-disparity","pencil":"retinal-disparity","stereo":"retinal-disparity","thumb":"retinal-disparity","surgeon":"retinal-disparity","robot":"retinal-disparity","finger":"convergence","bug":"convergence","print":"convergence","catch":"convergence","thread":"convergence","nosefly":"convergence","strain":"convergence"};
const SCENE_LAW = {"kanizsa":"closure","gaps":"closure","dashes":"closure","sign":"closure","panda":"closure","loadring":"closure","corners":"closure","cartoon":"closure","deer":"closure","face":"closure","vase":"figure-ground","moth":"figure-ground","arrow":"figure-ground","trunks":"figure-ground","birds":"figure-ground","spotlight":"figure-ground","camo":"figure-ground","lamp":"figure-ground","swimmer":"figure-ground","snow":"figure-ground","pairs":"proximity","desks":"proximity","gridrows":"proximity","words":"proximity","phone":"proximity","cafeteria":"proximity","arrows":"proximity","remote":"proximity","clumps":"proximity","busstop":"proximity","rows":"similarity","jerseys":"similarity","shapes":"similarity","plus":"similarity","fans":"similarity","bold":"similarity","diagonal":"similarity","scrubs":"similarity","beads":"similarity","tulips":"similarity"};
const THEORY = {"rg-blind":"Trichromatic theory","pixels":"Trichromatic theory","spotlights":"Trichromatic theory","camera":"Trichromatic theory","missing-s":"Trichromatic theory","tv":"Trichromatic theory","anomaloscope":"Trichromatic theory","mixer":"Trichromatic theory","single-cones":"Trichromatic theory","three-lights":"Trichromatic theory","monitor":"Trichromatic theory","dog":"Trichromatic theory","projector":"Trichromatic theory","plates":"Trichromatic theory","gene":"Trichromatic theory","flag":"Opponent-process theory","red-dot":"Opponent-process theory","reddish-green":"Opponent-process theory","negative":"Opponent-process theory","pathway":"Opponent-process theory","ganglion":"Opponent-process theory","scrubs":"Opponent-process theory","blue-square":"Opponent-process theory","green-heart":"Opponent-process theory","yellow-sticker":"Opponent-process theory","bluish-yellow":"Opponent-process theory","thalamus":"Opponent-process theory","goggles":"Opponent-process theory","black-square":"Opponent-process theory","cancel":"Opponent-process theory","night":"Rods","theater":"Rods","sidestar":"Rods","midnight":"Rods","dusk":"Rods","owl":"Rods","garage":"Rods","camping":"Rods","vitamin-a":"Rods","moonmap":"Rods","periphery":"Rods","cave":"Rods","cat":"Rods","blackout":"Rods","sentry":"Rods","detail":"Cones","sign":"Cones","leaves":"Cones","jeweler":"Cones","paint":"Cones","needle":"Cones","macula":"Cones","wire":"Cones","eye-chart":"Cones","fabric":"Cones","streetmap":"Cones","fovea":"Cones","warbler":"Cones","berries":"Cones","restorer":"Cones","high":"Place theory","tone8k":"Place theory","factory":"Place theory","implant":"Place theory","trill":"Place theory","map":"Place theory","tone12k":"Place theory","aging":"Place theory","low":"Frequency theory","bass":"Frequency theory","hum60":"Frequency theory","tuba":"Frequency theory","drum":"Frequency theory","engine":"Frequency theory","foghorn":"Frequency theory","cello":"Frequency theory","phantom":"Phantom limb sensation","itch":"Phantom limb sensation","toes":"Phantom limb sensation","rub":"Gate-control theory","shake":"Gate-control theory","shot":"Gate-control theory","tens":"Gate-control theory"};
const ADAPT = {"pool":"Sensory adaptation","perfume":"Sensory adaptation","watch":"Sensory adaptation","bakery":"Sensory adaptation","bath":"Sensory adaptation","chips":"Sensory adaptation","ring":"Sensory adaptation","glasses":"Sensory adaptation","onion":"Sensory adaptation","coldroom":"Sensory adaptation","socks":"Sensory adaptation","paintroom":"Sensory adaptation","fridge":"Habituation","clock":"Habituation","traffic":"Habituation","train":"Habituation","fan":"Habituation","aircon":"Habituation","drills":"Habituation","chatter":"Habituation","baby":"Habituation","bells":"Habituation","birdsong":"Habituation","drip":"Habituation"};
const OUT = { hit: 'A hit', miss: 'A miss', fa: 'A false alarm', cr: 'A correct rejection' };
const EM = /—/;

const stepOf = (p, k) => p.steps.find(s => s.key === k);
const rightText = s => s.options[s.correct];

export function recheck(p, c, w, errs) {
  const { Stats, model: X } = runtime('sensation');
  const g = p.given || {};
  const need = (cond, msg) => { if (!cond) errs.push(`${w}: ${msg}`); };
  const all = [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', ...(s.options || []), ...(s.why || []), ...((s.cell && s.cell.mistakes) || []).map(m => m.why)])].join(' ');
  need(!EM.test(all), 'a text has an em dash');
  if (p.type === 'sdt') {
    need(g.hits + g.misses === g.sigN && g.fas + g.crs === g.noiseN, 'the counts do not add up to the trials');
    need(g.hits >= 0 && g.misses >= 0 && g.fas >= 0 && g.crs >= 0, 'a negative count');
    const lab = stepOf(p, 'outcome').label, present = /signal is present/.test(lab), yes = !/does not notice|correctly says nothing/.test(lab);
    const want = present ? (yes ? 'hit' : 'miss') : (yes ? 'fa' : 'cr');
    need(want === g.outcome && rightText(stepOf(p, 'outcome')) === OUT[want], `the trial described is ${OUT[want]}`);
    const rate = g.askHit ? Stats.evaluate({ fn: 'round', args: [{ fn: 'mul', args: [100, { fn: 'div', args: [g.hits, g.sigN] }] }, 0] }) : Stats.evaluate({ fn: 'round', args: [{ fn: 'mul', args: [100, { fn: 'div', args: [g.fas, g.noiseN] }] }, 0] });
    need(stepOf(p, 'rate').cell.answer === rate, `rate key is not ${rate}`);
    need(/hit rate/.test(stepOf(p, 'rate').label) === g.askHit, 'the rate asked is not the rate keyed');
    need(rightText(stepOf(p, 'criterion')).startsWith(g.strict ? 'Fewer false alarms' : 'More hits, but also'), 'the criterion key has the wrong direction');
  } else if (p.type === 'weber') {
    need(Math.abs(g.k - WEBER[g.sense]) < 1e-12, `${g.sense} Weber fraction is ${WEBER[g.sense]}`);
    const j = Stats.evaluate({ fn: 'mul', args: [g.I, WEBER[g.sense]] });
    need(Math.abs(stepOf(p, 'jnd').cell.answer - j) < 1e-9, `jnd key is not ${j}`);
    const noticed = g.add >= j - 1e-9;
    need(rightText(stepOf(p, 'notice')).startsWith(noticed ? 'Yes' : 'No'), `the notice key disagrees (change ${g.add}, JND ${j})`);
  } else if (p.type === 'threshold') {
    // 50% in a column, or halfway between two neighbouring columns that sit equally far either side of 50%
    const i = g.pct.findIndex(v => v === 50), j = g.pct.findIndex((v, k) => k > 0 && g.pct[k - 1] < 50 && v > 50);
    const T = i > -1 ? g.levels[i] : j > 0 && g.pct[j - 1] + g.pct[j] === 100 ? (g.levels[j - 1] + g.levels[j]) / 2 : NaN;
    need(stepOf(p, 'thresh').cell.answer === T, 'the threshold key is not the intensity detected 50% of the time');
    need(g.pct.some(v => v < 50) && g.pct.some(v => v > 50), 'the table does not reach both sides of 50%');
    need(g.levels.every(v => v >= 1 && Number.isInteger(v)), 'an intensity is not a whole number of at least 1');
    need(g.pct.every((v, k) => k === 0 || v >= g.pct[k - 1]), 'detection does not rise with intensity');
    need(/half the time/.test(rightText(stepOf(p, 'what'))), 'the definition key is wrong');
  } else if (p.type === 'afterimage') {
    const opp = OPP[g.color];
    const ck = rightText(stepOf(p, 'color')).toLowerCase();
    need(g.color === 'black' ? ck.startsWith('a white (light)') : ck.startsWith('a ' + opp + ' '), `the afterimage of ${g.color} is ${opp}`);
    need(stepOf(p, 'color').options.filter(o => o.toLowerCase().startsWith(g.color === 'black' ? 'a white' : 'a ' + opp + ' ')).length === 1, 'the opponent color is offered twice');
    need(new RegExp('\\b' + g.color + ' ' + g.shape + '\\b').test(p.text), 'the text does not name the stared color and shape');
    need(rightText(stepOf(p, 'theory')) === 'Opponent-process theory', 'afterimages are opponent-process');
  } else if (p.type === 'adapt') {
    if (g.kind) need(rightText(stepOf(p, 'kind')) === ADAPT[g.case], `case ${g.case} is ${ADAPT[g.case]}`);
    else {
      need(rightText(stepOf(p, 'theory')) === THEORY[g.case], `case ${g.case} is ${THEORY[g.case]}`);
      // review M1: no vision scene under "Which concept", where a cell and its theory can both be right
      need(!VISION.includes(THEORY[g.case]), `case ${g.case} is a vision scene in the adaptation kind`);
    }
  } else if (p.type === 'vision' || p.type === 'hearing') {
    // generated hearing scenes: the pitch decides (30 to 100 Hz frequency theory, 6,000 Hz and up place theory)
    const gen = /^gen-/.test(g.case || '');
    if (gen) need(p.type === 'hearing' && (g.hz <= 100 || g.hz >= 6000) && p.text.includes(g.hz >= 1000 ? String(g.hz).replace(/(\d)(\d{3})$/, '$1,$2') + ' Hz' : g.hz + ' Hz'), `generated hearing scene ${g.case} is not clearly low or high`);
    const want = gen ? (g.hz <= 100 ? 'Frequency theory' : 'Place theory') : THEORY[g.case], k = rightText(stepOf(p, 'theory'));
    need(k === want, `case ${g.case} is ${want}`);
    need((p.type === 'vision' ? VISION : HEARING).includes(want), `case ${g.case} is not a ${p.type} case`);
    need(rightText(stepOf(p, 'where')).startsWith(WHERE0[g.key]), `the second step key for ${g.key} is wrong`);
    const twins = stepOf(p, 'theory').options.filter(o => o !== want && (p.type === 'vision' ? VISION : HEARING).includes(o));
    // never a cell beside a theory: the options are all cells or all theories
    if (p.type === 'vision') { const cell = o => /^(Rods|Cones)$|cells|receptors/.test(o); const opts = stepOf(p, 'theory').options; need(opts.every(cell) || !opts.some(cell), 'a cell and a theory are offered together'); need(twins.length === 1, 'not exactly one same-sense twin'); }
    if (p.type === 'hearing') need(twins.length === 1 && /\b(?:[5-9],\d{3}|\d{2},\d{3}) Hz|high-pitched|base/.test(p.text) === (want === 'Place theory'), 'a hearing scene is not clearly high or low');
  } else if (p.type === 'depth') {
    const cue = SCENE_CUE[g.scene];
    need(cue === g.cue, `scene ${g.scene} shows ${cue}`);
    need(rightText(stepOf(p, 'cue')) === X.DEPTH[cue].name, 'the cue key is wrong');
    need(rightText(stepOf(p, 'mono')).startsWith(MONO.includes(cue) ? 'Monocular' : 'Binocular'), `${cue} is ${MONO.includes(cue) ? 'monocular' : 'binocular'}`);
  } else if (p.type === 'gestalt') {
    need(SCENE_LAW[g.scene] === g.law && rightText(stepOf(p, 'law')) === X.GESTALT[g.law].name, `figure ${g.scene} is ${SCENE_LAW[g.scene]}`);
    need(/^The brain organizes parts into whole patterns/.test(rightText(stepOf(p, 'other'))), 'Gestalt principles describe organizing parts into wholes');
  } else errs.push(`${w}: unknown type ${p.type}`);
}

export function check(data, map) {
  const errs = [];
  frame(data, 'sensation', 'simulator', map, errs);
  const { model, Stats } = runtime('sensation');
  if (!model) errs.push('no model registered (ApPsychMath.sensation)');
  else if (!model.stub) {
    for (const [k, v] of Object.entries(WEBER)) if (!model.WEBER[k] || model.WEBER[k].k !== v) errs.push(`model Weber fraction for ${k} is not ${v}`);
    const cues = Object.keys(model.DEPTH);
    if (cues.length !== MONO.length + BINO.length || !MONO.concat(BINO).every(k => cues.includes(k))) errs.push('the depth cues are not exactly the CED’s');
    for (const k of MONO) if (model.DEPTH[k].kind !== 'monocular') errs.push(`${k} is monocular`);
    for (const k of BINO) if (model.DEPTH[k].kind !== 'binocular') errs.push(`${k} is binocular`);
    if (Object.keys(model.GESTALT).sort().join() !== GESTALT.slice().sort().join()) errs.push('the Gestalt principles are not exactly the CED’s four');
    // the signal detection curves: hits and false alarms from the normal CDF
    const r = model.sdt(1, 0.5), hit = Stats.evaluate({ fn: 'mul', args: [100, { fn: 'sub', args: [1, { fn: 'cdf', args: [-0.5] }] }] });
    if (Math.abs(r.hit - hit) > 1e-9 || Math.abs(r.hit + r.miss - 100) > 1e-9 || Math.abs(r.fa + r.cr - 100) > 1e-9) errs.push('sdt() disagrees with the normal curve');
    for (const c of data.contexts || []) for (const t of c.types || []) if (!TYPES.includes(t)) errs.push(`context ${c.id}: unknown type ${t}`);
    const walk = (v, path) => { if (typeof v === 'string') { if (EM.test(v)) errs.push(`${path}: em dash in student text`); } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k); };
    walk(data, '');
    sweep(data, errs, (r2, c, t) => model.generate(r2, c, t), (p, c, w) => recheck(p, c, w, errs), c => c.types || TYPES);
  }
  return errs;
}
