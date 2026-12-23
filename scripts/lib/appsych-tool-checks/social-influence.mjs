/* Validator for psychology/data/tools/social-influence.json (Social influence, tools v2: docs/tools-v2-appsych-
   social-influence-brief.md), run by scripts/check-appsych-content.mjs. OWNED BY THIS TOOL ONLY.
   check(data, map) -> problems: the frame; the published numbers Explore draws (checked against values copied here
   from the papers, so a typo in the model cannot slip through); then 300 problems per context and type regenerated
   with the model the page runs, each rechecked here:
     - the scene's class decides the key (this file's own map of class to concept), the twin concept students confuse
       it with is offered, and no option is a second concept from the same family that the class would also fit;
     - the scene carries its class's cue and none of its twin's (the twin pairs: normative and informational,
       diffusion and a calm crowd, facilitation and loafing, polarization and groupthink, confirmation bias and belief
       perseverance, the central and the peripheral route; the attribution biases by who is explained);
     - every wrong option's feedback ends with the class's own fact (true of the case shown);
     - each prediction key from the published result it rests on; the bystander percent through ApPsychStats;
     - each research key from the true pool and no distractor from it;
     - every scenario labeled invented; no em dashes; no leftover tokens. */
import { frame, sweep, close } from './_drills.mjs';
import { runtime } from './_shared.mjs';

export const TYPES = ['conformity', 'obedience', 'bystander', 'groups', 'attribution', 'compliance', 'dissonance', 'persuasion'];
// Published values (see the model's header for the sources).
const PUB = {
  asch: { 0: 0.7, 1: 2.8, 2: 12.8, 3: 33.3, 4: 35, 8: 32, 16: 31.3, partner: 5.5, errors: { 1: 0.33, 2: 1.53, 3: 4.0, 4: 4.2, 8: 3.84, 16: 3.75 } },
  milgram: { remote: 65, voice: 62.5, proximity: 40, touch: 30, phone: 22.5, office: 47.5, peers: 10 },
  darley: { 0: [85, 100, 52], 1: [62, 85, 93], 4: [31, 62, 166] },
  facil: { good: [71, 80], poor: [36, 25] },
  loaf: { 0: 100, 1: 82, 5: 74 },
  fest: { none: -0.45, one: 1.35, twenty: -0.05 }
};
const NAME = { normative: 'Normative influence', informational: 'Informational influence', obedience: 'Obedience to authority', conformity: 'Conformity', diffusion: 'Diffusion of responsibility', facilitation: 'Social facilitation', loafing: 'Social loafing', deindividuation: 'Deindividuation', polarization: 'Group polarization', groupthink: 'Groupthink', fae: 'Fundamental attribution error', actorObserver: 'Actor-observer bias', selfServing: 'Self-serving bias', foot: 'Foot-in-the-door technique', door: 'Door-in-the-face technique', reciprocity: 'Reciprocity norm', halo: 'Halo effect', dissonance: 'Cognitive dissonance', confirmation: 'Confirmation bias', perseverance: 'Belief perseverance', central: 'Central route', peripheral: 'Peripheral route' };
// class -> the concept it keys, and the family members that must never be offered beside it as a second answer
const KEY = { normative: 'normative', informational: 'informational', obedience: 'obedience', peer: 'conformity', foot: 'foot', door: 'door', reciprocity: 'reciprocity', halo: 'halo', diffusion: 'diffusion', calm: 'informational', facilEasy: 'facilitation', facilHard: 'facilitation', loafing: 'loafing', polarization: 'polarization', groupthink: 'groupthink', deindividuation: 'deindividuation', fae: 'fae', actorObserver: 'actorObserver', selfServing: 'selfServing', situational: 'fae', dissonance: 'dissonance', confirmation: 'confirmation', perseverance: 'perseverance', central: 'central', peripheral: 'peripheral' };
const TWIN = { normative: 'informational', informational: 'normative', obedience: 'conformity', peer: 'obedience', diffusion: 'informational', calm: 'diffusion', facilEasy: 'loafing', facilHard: 'loafing', loafing: 'facilitation', polarization: 'groupthink', groupthink: 'polarization', confirmation: 'perseverance', perseverance: 'confirmation', central: 'peripheral', peripheral: 'central' };
// never offered beside these classes (a second defensible answer)
const NEVER = { normative: ['conformity'], informational: ['conformity'], peer: ['normative', 'informational'], peripheral: ['halo'], central: ['halo'], obedience: ['normative', 'informational'] };
const BY_TYPE = { conformity: ['normative', 'informational'], obedience: ['obedience', 'peer', 'foot'], bystander: ['diffusion', 'calm'], groups: ['facilEasy', 'facilHard', 'loafing', 'polarization', 'groupthink', 'deindividuation'], attribution: ['fae', 'actorObserver', 'selfServing', 'situational'], compliance: ['foot', 'door', 'reciprocity', 'halo'], dissonance: ['dissonance', 'confirmation', 'perseverance'], persuasion: ['central', 'peripheral'] };
/* Cues read from the scene text (this file's own reading, not the model's): a class must show its cue and not its
   twin's. */
const CUE = {
  normative: /\b(sure|knows|know|clearly|obvious|thinks|finds|worked out|can see|privately|private rating|likes|so as not|to fit in|not wanting|to avoid|keep the peace)\b/i,
  informational: /\b(unsure|not sure|does not know|cannot|has never|never studied|no idea|hard to tell|new city|new at work|new school|first|unfamiliar|abroad)\b/i,
  calm: /\b(unsure|cannot tell|not sure|wonders|could be|does not recognize)\b/i,
  diffusion: /\b(each|everyone|all \d+)\b/i,
  loafing: /(only the|one grade|no one can tell|total|combined|no single voice|no one tracks|no one counts|finished deck)/i,
  facil: /(watch|spectators|look on)/i,
  polarization: /\b(lean|leans|mildly|slightly|somewhat|a bit|a little|think a movie is good|think a game|thinks a movie is good)\b/i,
  groupthink: /\b(silent|quiet|says nothing|say nothing|keep quiet|disloyal|rude|no one objects|no one wants|waves off|unanimous|without (looking|discussing|considering)|no one mentions|no one looks)\b/i,
  perseverance: /(even after|after learning|turns out to be about|shown to be|retracted|made up|confesses|mix-up|was random|someone else|invented)/i,
  confirmation: /\b(only|remembers|notices|focuses|searches|points out|without checking)\b/i,
  central: /(compar|evidence|data|results|statistics|figures|reasons|line by line|test|chart|thinks it through|weighing|step by step|explains)/i,
  peripheral: /(famous|music|good-looking|cartoon|lab coat|flags|attractive|popular|star|athlete|Number 1|so many reasons)/i,
  peer: /\b(no one|nobody|without being asked|though no one|no sign)\b/i,
  authority: /\b(coach|guard|manager|teacher|doctor|supervisor|flight attendant|sergeant|principal|lifeguard|director|officer)\b/i
};
const stepOf = (p, k) => p.steps.find(s => s.key === k);
const right = s => s && s.options[s.correct];
const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

export function recheck(p, c, w, errs) {
  const { Stats, model } = runtime('social-influence');
  const g = p.given || {}, text = plain(p.text);
  const need = (cond, msg) => { if (!cond) errs.push(`${w}: ${msg}`); };
  const all = [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, ...(s.options || []), ...(s.why || [])])].join(' ');
  need(!/—/.test(all), 'an em dash in student text');
  need(!/#|\{n2?\}/.test(all), 'a leftover name or number token');
  need(/^Invented scenario\./.test(text.trim()), 'the scenario is not labeled invented');
  need(p.ctx === c.id && p.topic === c.topic, 'problem context or topic does not match its context');
  need((BY_TYPE[p.type] || []).includes(g.cls), `class ${g.cls} does not belong to ${p.type}`);
  const scene = text.replace(/^\s*Invented scenario\.\s*/, '').split(' Invented survey')[0];
  const has = (re, msg) => need(re.test(scene), `${g.cls} scene lacks its cue (${msg}): ${scene.slice(0, 80)}`);
  const hasNot = (re, msg) => need(!re.test(scene), `${g.cls} scene shows the cue of ${msg}: ${scene.slice(0, 80)}`);
  // the concept step: key, twin, no second answer, feedback true for the case
  const cs = stepOf(p, 'concept');
  if (cs) {
    const key = KEY[g.cls];
    // persuasion pairs each route with what drives it ("Central route: the strength of the arguments persuades")
    const is = (o, k) => o === NAME[k] || (p.type === 'persuasion' && o.startsWith(NAME[k] + ':'));
    const ROUTE_RIGHT = { central: /^Central route: the strength of the arguments/, peripheral: /^Peripheral route: surface cues/ };
    need(is(right(cs), key) && (p.type !== 'persuasion' || ROUTE_RIGHT[key].test(right(cs))), `concept key "${right(cs)}" should be "${NAME[key]}" for a ${g.cls} scene`);
    if (TWIN[g.cls]) need(cs.options.some(o => is(o, TWIN[g.cls])), `the twin ${TWIN[g.cls]} is not offered`);
    for (const k of NEVER[g.cls] || []) need(!cs.options.some(o => is(o, k)), `${NAME[k]} is offered beside a ${g.cls} scene`);
    cs.why.forEach((x, i) => { if (i !== cs.correct) need(/ Here, [^.]+\.$/.test(x), 'a wrong concept\'s feedback does not end with the case\'s fact'); });
  }
  // cues and twins
  if (g.cls === 'normative') { has(CUE.normative, 'private certainty or a wish to fit in'); }
  if (g.cls === 'informational') { has(CUE.informational, 'uncertainty'); }
  if (g.cls === 'calm') { has(CUE.calm, 'not knowing whether it is an emergency'); }
  if (g.cls === 'diffusion') { has(CUE.diffusion, 'many who all see it'); hasNot(CUE.calm, 'a calm crowd (uncertainty)'); }
  if (g.cls === 'loafing') { has(CUE.loafing, 'pooled effort'); hasNot(CUE.facil, 'an audience'); }
  if (g.cls === 'facilEasy' || g.cls === 'facilHard') { has(CUE.facil, 'watchers'); hasNot(CUE.loafing, 'pooled effort'); }
  if (g.cls === 'polarization') { has(CUE.polarization, 'a shared leaning'); hasNot(CUE.groupthink, 'groupthink'); }
  if (g.cls === 'groupthink') { has(CUE.groupthink, 'doubts unsaid or options not weighed'); }
  if (g.cls === 'perseverance') { has(CUE.perseverance, 'discredited evidence'); }
  if (g.cls === 'confirmation') { has(CUE.confirmation, 'selective attention to support'); hasNot(CUE.perseverance, 'discredited evidence'); }
  if (g.cls === 'dissonance') { hasNot(CUE.perseverance, 'discredited evidence'); hasNot(/\b(only the|reads only|watches only|follows only)\b/, 'confirmation bias'); }
  if (g.cls === 'central') { has(CUE.central, 'thinking about the arguments'); hasNot(CUE.peripheral, 'a surface cue'); }
  if (g.cls === 'peripheral') { has(CUE.peripheral, 'a surface cue'); }
  if (g.cls === 'peer') { has(CUE.peer, 'no order'); hasNot(CUE.authority, 'an authority'); }
  if (g.cls === 'obedience') { has(CUE.authority, 'an authority'); has(/\b(tells|orders|told)\b/, 'an order'); }
  if (g.cls === 'fae') hasNot(/^When [A-Z][a-z]+ /, 'an own act compared');
  if (g.cls === 'actorObserver') hasNot(/\b(aces|wins|win|thrives|praise|beats|fast race|high essay)\b/, 'a success (self-serving)');
  if (g.cls === 'situational') { has(/\b(decides|figures|guesses|says|wonders|puts it down|blames the topic)\b/, 'an explanation by the circumstances'); hasNot(/^When [A-Z][a-z]+ /, 'an own act compared'); }
  if (g.cls === 'selfServing') has(/\b(aces|wins|win|thrives|praise|beats|fast|high|right|offer|many tickets)\b/, 'a success');
  // predictions from the published results; the change must be one the scene lists (model FIT, review M3)
  if (g.change && model.FIT[g.cls]) {
    const fit = Object.keys(model.FIT[g.cls][+String(g.scene).split(':')[1]] || {}).map(k => ({ aloneMe: 'alone', moreCalm: 'more' }[k] || k));
    need(fit.includes(g.change), `change ${g.change} is not in the list for scene ${g.scene}`);
  }
  const pr = stepOf(p, 'predict');
  const want = (k, word) => need(right(stepOf(p, k)) === word, `${k} key "${right(stepOf(p, k))}" should be "${word}"`);
  if (p.type === 'conformity') {
    const dir = { partner: PUB.asch.partner < PUB.asch[3] ? 'Less likely' : 'More likely', private: 'Less likely', smaller: PUB.asch[1] < PUB.asch[3] ? 'Less likely' : 'More likely', larger: Math.abs(PUB.asch[16] - PUB.asch[3]) < 5 ? 'About as likely' : 'More likely', friends: 'More likely', clear: 'Less likely', experts: 'More likely', harder: 'More likely' }[g.change];
    need(!!dir, `unknown conformity change ${g.change}`);
    need(!['private', 'smaller', 'larger', 'friends'].includes(g.change) || g.cls === 'normative', `${g.change} is a normative-only change`);
    need(!['clear', 'experts', 'harder'].includes(g.change) || g.cls === 'informational', `${g.change} is an informational-only change`);
    want('predict', dir);
    need(model.CONF_STUDY.right.map(x => x[0]).includes(right(stepOf(p, 'study'))), 'the study key is not a true finding');
  } else if (p.type === 'obedience') {
    if (g.cls === 'obedience') {
      const base = (PUB.milgram.voice + PUB.milgram.remote) / 2;
      need(g.change === 'peersObey' || PUB.milgram[g.change] != null, `unknown obedience change ${g.change}`);
      const dir = g.change === 'peersObey' ? 'More likely' : PUB.milgram[g.change] < base ? 'Less likely' : 'More likely';
      want('predict', dir);
    } else need(!pr, 'a prediction about an order on a scene with no order');
    need(model.OBEY_STUDY.right.map(x => x[0]).includes(right(stepOf(p, 'study'))), 'the study key is not a true finding');
  } else if (p.type === 'bystander') {
    const dir = g.change === 'more' ? (PUB.darley[4][0] < PUB.darley[0][0] ? 'Less likely' : 'More likely') : 'More likely';
    need(g.change !== 'named' || g.cls === 'diffusion', 'naming one person only fits diffusion');
    need(g.change !== 'clear' || g.cls === 'calm', 'a clear emergency only fits the calm crowd');
    want('predict', dir);
    const pct = Stats.evaluate({ fn: 'mul', args: [{ fn: 'div', args: [g.helped, g.total] }, 100] });
    need(close(stepOf(p, 'percent').cell.answer, pct), `percent key ${stepOf(p, 'percent').cell.answer} is not ${pct}`);
    need(new RegExp(`\\b${g.total} times\\b`).test(text) && new RegExp(`in ${g.helped} of them`).test(text), 'the survey numbers are not printed as given');
    need(model.BY_STUDY.right.map(x => x[0]).includes(right(stepOf(p, 'study'))), 'the study key is not a true finding');
  } else if (p.type === 'groups') {
    if (g.cls === 'facilEasy') want('predict', (PUB.facil.good[1] > PUB.facil.good[0] ? 'Better' : 'Worse') + ' than alone');
    else if (g.cls === 'facilHard') want('predict', (PUB.facil.poor[1] > PUB.facil.poor[0] ? 'Better' : 'Worse') + ' than alone');
    else if (g.cls === 'loafing') want('predict', (PUB.loaf[5] > PUB.loaf[0] ? 'More' : 'Less') + ' effort than alone');
    else { const s = stepOf(p, 'which'); need(s && model.FIX[g.cls].includes(right(s)), 'the fix key is not a fix for this effect'); }
  } else if (p.type === 'attribution') {
    // the act asked about decides the kind: another person's act is blamed on character (fae, actor-observer) or on
    // the circumstances (situational); one's own act and one's own failure on the circumstances; one's own success on ability
    const sit = g.cls === 'situational' || g.ask === 'own' || g.ask === 'failure';
    need({ fae: ['other'], situational: ['other'], actorObserver: ['own', 'other'], selfServing: ['success', 'failure'] }[g.cls].includes(g.ask), `asks about ${g.ask} for ${g.cls}`);
    need((sit ? /^Situational/ : /^Dispositional/).test(right(stepOf(p, 'kind'))), `the kind key "${right(stepOf(p, 'kind'))}" is wrong for ${g.cls} (${g.ask})`);
  } else if (p.type === 'compliance') {
    // the "same concept" step: the key is a different scene of the same class; the others come from the other classes
    const ws = stepOf(p, 'why'), fromBank = (o, c) => model.BANK[c].some(t => model.NAMES.some(([nm, sx]) => model.fill(t, { name: nm, pr: model.PRON[sx] }, 0) === o));
    need(fromBank(right(ws), g.cls) && g.same !== g.scene, 'the mechanism key is not another scene of the same concept');
    ws.options.forEach((o, i) => { if (i !== ws.correct) need(!fromBank(o, g.cls), 'a second scene of the same concept is offered as wrong'); });
  } else if (p.type === 'dissonance') {
    const k = right(stepOf(p, 'predict'));
    need(g.variant === 'pay' ? /^The one paid \$[125],/.test(k) : g.variant === 'effort' ? /hard tryout/.test(k) : /freely/.test(k), `the dissonance prediction key "${k}" is wrong for ${g.variant}`);
    need(model.FEST_STUDY.right.map(x => x[0]).includes(right(stepOf(p, 'study'))), 'the study key is not a true finding');
  } else if (p.type === 'persuasion') {
    need(right(stepOf(p, 'last')) === (g.cls === 'central' ? 'Long-lasting and resistant to counterarguments' : 'Short-lived and easily reversed by counterarguments'), 'the lasting key is wrong for the route');
    const sh = model.SHIFT[g.cls][g.shiftI];
    need(sh && sh[1] === g.shift, 'the change to motivation or ability is not one of the route\'s changes');
    need(right(stepOf(p, 'shift')).startsWith('The ' + g.shift + ' route'), 'the shift key does not name the route the change leads to');
    need(model.MSG[g.shift].some(m => m[0] === right(stepOf(p, 'message'))), 'the message key does not fit the route after the change');

  } else errs.push(`${w}: unknown type ${p.type}`);
  for (const k of ['study']) { const s = stepOf(p, k); if (s) { const pool = { conformity: model.CONF_STUDY, obedience: model.OBEY_STUDY, bystander: model.BY_STUDY, dissonance: model.FEST_STUDY }[p.type]; s.options.forEach((o, i) => { if (i !== s.correct) need(!pool.right.some(x => x[0] === o), 'a true finding is offered as wrong'); }); } }
}

export function check(data, map) {
  const errs = [];
  frame(data, 'social-influence', 'simulator', map, errs);
  const { model } = runtime('social-influence');
  if (!model) errs.push('no model registered (ApPsychMath.socialInfluence)');
  else if (!model.stub) {
    for (const c of data.contexts || []) { if (!(c.types || []).length) errs.push(`context ${c.id}: lists no types (the kind picker needs them)`); for (const t of c.types || []) if (!TYPES.includes(t)) errs.push(`context ${c.id}: unknown type ${t}`); }
    for (const k of ['intro', 'howItWorks']) if (/—/.test(data[k] || '')) errs.push(`${k}: an em dash`);
    for (const n of [0, 1, 2, 3, 4, 8, 16]) if (!close(model.aschPct(n, false), PUB.asch[n], 1e-9, 1e-9)) errs.push(`Asch at ${n}: model ${model.aschPct(n, false)}, published ${PUB.asch[n]}`);
    for (const [n, e] of Object.entries(PUB.asch.errors)) if (Math.abs(e / 12 * 100 - PUB.asch[n]) > 0.1) errs.push(`Asch at ${n}: ${PUB.asch[n]}% is not ${e} errors of 12`);
    if (model.aschPct(8, true) !== PUB.asch.partner) errs.push('Asch partner value');
    if (model.aschPct(4, true) != null) errs.push('Asch ally drawn below the majority it was tested with');
    for (const m of model.MILGRAM) { if (PUB.milgram[m.id] !== m.pct) errs.push(`Milgram ${m.id}: ${m.pct}, published ${PUB.milgram[m.id]}`); if (m.n !== 40 || !Number.isInteger(m.pct * 0.4)) errs.push(`Milgram ${m.id}: not a whole number of 40 men`); }
    // the conditions run together: all four places with the experimenter in the room; the variations only with the voice
    for (const pl of model.PLACES) for (const a of model.AUTH) { const cd = model.milgramCond(pl, a), ok = a === 'lab' ? cd === pl : pl === 'voice' ? cd === a : cd === null; if (!ok) errs.push(`Milgram ${pl} with ${a}: drawn as ${cd}`); }
    model.DARLEY.others.forEach((o, i) => { const d = PUB.darley[o]; if (d[0] !== model.DARLEY.beforeEnd[i] || d[1] !== model.DARLEY.eventually[i] || d[2] !== model.DARLEY.seconds[i]) errs.push(`Darley and Latané at ${o} others`); });
    if (JSON.stringify(model.FACIL.good) !== JSON.stringify(PUB.facil.good) || JSON.stringify(model.FACIL.poor) !== JSON.stringify(PUB.facil.poor)) errs.push('Michaels and colleagues values');
    model.LOAF.others.forEach((o, i) => { if (PUB.loaf[o] !== model.LOAF.effort[i]) errs.push(`Latané, Williams and Harkins at ${o} others`); });
    for (const [k, v] of Object.entries(PUB.fest)) if (model.FEST.rating[k] !== v) errs.push(`Festinger and Carlsmith ${k}: ${model.FEST.rating[k]}, published ${v}`);
    sweep(data, errs, (r, c, t) => model.generate(r, c, t), (p, c, w) => recheck(p, c, w, errs), c => c.types || TYPES);
  }
  return errs;
}
