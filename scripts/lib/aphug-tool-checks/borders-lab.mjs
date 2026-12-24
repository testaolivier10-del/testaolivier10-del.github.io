/* Validator for human-geography/data/tools/borders-lab.json (Borders lab, tools v2:
   docs/tools-v2-aphug-borders-lab-brief.md), run by scripts/check-aphug-content.mjs.
   check(data, map) -> problems: the frame, the UNCLOS limits (12, 24 and 200 nautical miles, copied here so a typo in
   the model cannot slip through), the real cases (dated, no disputed place, no em dash), then 300 problems per context
   and type regenerated with the model the page runs (ApHugMath.bordersLab), every key recomputed here:
     boundary    antecedent or subsequent from the two years in the story; the form from the line's words (a parallel
                 or survey markers, a river or a crest, a language divide); the other type from the story's clue words
                 (an outside empire, a language divide, the countries joining), at most one; relict or still working
     shape       the shape measured from the drawn outline with this file's own geometry: pieces, a state inside, the
                 stretch (principal axes) and the solidity (area against the convex hull)
     dispute     the type from the template or real case the text matches; the neutral sentence is the template's, and
                 every wrong option takes a side or misstates the case
     forces      centripetal or centrifugal and the outcome or factor from the template the scene matches
     governance  the term from the template the scene matches; the holder of the power the question names
     sea         the zone at the ship's distance from the limits here, the right answer for that zone and ship, 400 - D
   Student text: no em dashes; every invented case labeled. */
import { frame, sweep, close } from './_drills.mjs';
import { runtime } from './_shared.mjs';

export const TYPES = ['boundary', 'shape', 'dispute', 'forces', 'governance', 'sea'];
const LIMITS = { ts: 12, cz: 24, eez: 200 };
const stepOf = (p, k) => p.steps.find(s => s.key === k);
const right = s => s && s.options[s.correct];
const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const rx = t => new RegExp('^' + t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+?') + '$');

/* ---- the geometry of an outline, written here (not the model's) */
function area(p) { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(a) / 2; }
function hull(pts) {
  const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function stretch(pts) {
  const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
  let a = 0, b = 0, c = 0; for (const p of pts) { const x = p[0] - mx, y = p[1] - my; a += x * x; b += x * y; c += y * y; }
  const t = (a + c) / 2, d = Math.sqrt(((a - c) / 2) ** 2 + b * b);
  return Math.sqrt((t + d) / Math.max(1e-9, t - d));
}
function inside(poly, q) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
/* Dense points along an outline, so the axes see its shape and not only its corners. */
function dense(p) { const out = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; for (let k = 0; k < 6; k++) out.push([a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6]); } return out; }
export function shapeOf(o) {
  if (o.pieces.length > 1) return 'fragmented';
  if (o.inner && o.inner.every(q => inside(o.pieces[0], q))) return 'perforated';
  const p = o.pieces[0], st = stretch(dense(p)), so = area(p) / area(hull(p));
  if (st >= 3) return 'elongated';
  if (so < 0.88) return 'prorupted';
  return st <= 1.6 ? 'compact' : 'unclear';
}
export function metrics(o) { const p = o.pieces[0]; return { pieces: o.pieces.length, stretch: stretch(dense(p)), solidity: area(p) / area(hull(p)) }; }
const EXAMPLES = { compact: ['Poland', 'Uruguay', 'Zimbabwe'], elongated: ['Chile', 'Norway', 'Malawi', 'Viet Nam'], prorupted: ['Thailand', 'Namibia', 'Afghanistan', 'The Democratic Republic of the Congo'], perforated: ['South Africa'], fragmented: ['Indonesia', 'The Philippines', 'Malaysia'] };
const SHAPE_NAME = { compact: 'Compact', elongated: 'Elongated', prorupted: 'Prorupted', perforated: 'Perforated', fragmented: 'Fragmented' };

export function recheck(p, c, w, errs) {
  const { model } = runtime('borders-lab');
  const g = p.given || {}, text = plain(p.text);
  const need = (cond, msg) => { if (!cond) errs.push(`${w}: ${msg}`); };
  const all = [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, s.hint || '', ...(s.options || []), ...(s.why || [])])].join(' ');
  need(!/—/.test(all), 'an em dash in student text');
  need(p.ctx === c.id && p.topic === c.topic, 'problem context or topic does not match its context');
  need(/Invented case\./.test(text) || (p.type === 'dispute' && g.real), 'the case is not labeled invented');
  if (p.type === 'boundary') {
    const yrs = (text.match(/\b(1[6-9]\d\d|20\d\d)\b/g) || []).map(Number);
    need(yrs.includes(g.drawn) && yrs.includes(g.settled), 'the story does not print both years');
    need(Math.max(...yrs) <= 2000, 'a year after 2000');
    const when = g.drawn < g.settled ? 'antecedent' : 'subsequent';
    need(right(stepOf(p, 'when')).startsWith(when === 'antecedent' ? 'Antecedent' : 'Subsequent'), `when key "${right(stepOf(p, 'when'))}" is not ${when}`);
    const forms = [/parallel, a straight line|between two survey markers/.test(text) && 'geometric', /border along the [A-Z]\w+ River|crest of the/.test(text) && 'physical', /stop speaking \w+ and start speaking/.test(text) && 'cultural'].filter(Boolean);
    need(forms.length === 1, `the story shows ${forms.length} forms (${forms})`);
    need(right(stepOf(p, 'form')).startsWith({ geometric: 'Geometric', physical: 'Physical', cultural: 'Cultural' }[forms[0]]), `form key "${right(stepOf(p, 'form'))}" is not ${forms[0]}`);
    const extras = [/an empire that ruled the region from far away/.test(text) && 'superimposed', forms[0] === 'cultural' && 'consequent', /joined into one/.test(text) && 'relict'].filter(Boolean);
    need(extras.length <= 1, `the story shows ${extras.length} other types (${extras}); at most one keeps the key single`);
    const ex = stepOf(p, 'extra');
    if (extras.length) need(ex && right(ex) === { consequent: 'Consequent', superimposed: 'Superimposed', relict: 'Relict' }[extras[0]], `extra key "${right(ex)}" is not ${extras[0]}`);
    else need(!ex, 'an "other type" step on a story with no other type');
    need(!['consequent', 'superimposed'].includes(extras[0]) || when === 'subsequent', `a ${extras[0]} line must come after the people it follows or cuts`);
    need(/no states, but traces/.test(right(stepOf(p, 'function'))) === (extras[0] === 'relict'), 'the function key does not match relict');
  } else if (p.type === 'shape') {
    const o = g.outline, got = shapeOf(o);
    need(p.figure.outline === o, 'the figure is not the outline measured');
    need(got === g.shape, `the outline measures as ${got}, the problem says ${g.shape} (${JSON.stringify(metrics(o))})`);
    need(right(stepOf(p, 'shape')) === SHAPE_NAME[got], `shape key "${right(stepOf(p, 'shape'))}" is not ${SHAPE_NAME[got]}`);
    need(right(stepOf(p, 'challenge')) === model.SHAPES[g.shape].challenge, 'challenge key is wrong');
    const ex = stepOf(p, 'example');
    need(EXAMPLES[g.shape].includes(right(ex)), `example key "${right(ex)}" is not an example of ${g.shape}`);
    ex.options.forEach((t, i) => { if (i !== ex.correct) need(!EXAMPLES[g.shape].includes(t), `example distractor "${t}" is also ${g.shape}`); });
    need(o.cap && o.pieces.some(pc => inside(pc, o.cap)), 'the capital is not inside the state');
  } else if (p.type === 'dispute') {
    const real = model.DREAL.find(x => x.text === text);
    let type = real && real.type, neutral = real && real.neutral;
    if (!real) for (const k of model.DIDS) for (const t of DTOF(model)[k]) if (rx('Invented case. ' + t[0]).test(text)) { type = type || k; neutral = t[1]; }
    need(type, 'the dispute is not a template or a real case');
    if (!type) return;
    need(right(stepOf(p, 'dispute')) === model.DISPUTES[type].name, `dispute key "${right(stepOf(p, 'dispute'))}" is not ${type}`);
    const nk = right(stepOf(p, 'neutral'));
    need(real ? nk === neutral : rx(neutral).test(nk), `neutral key "${nk}" is not the case's neutral sentence`);
    need(!/\bright\b|rightly|broke the law|belong|illegal|plainly|clearly|obviously|fair share|owed/i.test(nk), 'the neutral key takes a side');
    // a real country named in a wrong option only in a sentence that misstates the case, never in a verdict
    if (real) need(stepOf(p, 'neutral').options.every(o => !/United States|Mexico|Ethiopia|Egypt|Sudan/.test(o) || o === nk || real.mis.includes(o)), 'a real country named in a wrong option that is not a misstatement');
    if (real) need(stepOf(p, 'neutral').options.filter(o => /United States|Mexico|Ethiopia|Egypt|Sudan/.test(o)).length >= 2, 'the key is the only option naming a country');
    // no wrong option is the key with a tail added
    stepOf(p, 'neutral').options.forEach((o, i) => { if (i !== stepOf(p, 'neutral').correct) need(!o.startsWith(nk.replace(/\.$/, '')), `wrong option "${o}" is the key with a tail`); });
    // every wrong option takes a side or misstates the case (a near miss leans one way)
    stepOf(p, 'neutral').options.forEach((o, i) => { if (i !== stepOf(p, 'neutral').correct) need(/\bright\b|rightly|broke the law|belong|plainly|clearly|obviously|fair|owed|should|every right|true|correct|only valid|real border|legal line|wrongly|unfair|twisted|stretching|on purpose|broken the|breaking the|tried to skip|as it likes|only [a-z ]*its own|supports Country|truly meant|wise to|to blame|is in the right|stronger case|claim is the fair one|should give way|drop its claim|agreed in|never disagreed|upstream of the dam|nothing to negotiate|no treaty was needed|must give way|as Country [AB] says|really meant|no good reason|weak excuse|wisely|nothing to complain|whatever|as anyone can see|for good|changed nothing|all three accepted|in favor of|no claim|has been Country|is Country [AB]'s|has had every right|must give way|drained oil that|taking groundwater|overfished|used the melting|using the earthquake|kept the pillar|done its job|never made any claims|Everyone agree|settled this long ago|settled every question|nothing left/i.test(o), `wrong option "${o}" neither takes a side nor misstates the case`); });
  } else if (p.type === 'forces') {
    const body = text.replace(/^Invented case\. /, '');
    let hit = null;
    for (const k of Object.keys(model.CP)) for (const t of model.CP[k]) if (rx(t).test(body) || rx(t.charAt(0).toUpperCase() + t.slice(1)).test(body)) hit = hit || { force: 'centripetal', key: k };
    for (const k of Object.keys(model.CF)) for (const t of model.CF[k].t) if (rx(t).test(body) || rx(t.charAt(0).toUpperCase() + t.slice(1)).test(body)) hit = hit || { force: 'centrifugal', key: k };
    need(hit, 'the scene is not from a template');
    if (!hit) return;
    need(right(stepOf(p, 'force')).startsWith(hit.force === 'centripetal' ? 'Centripetal' : 'Centrifugal'), 'force key is wrong');
    if (hit.force === 'centripetal') {
      const s = stepOf(p, 'outcome');
      need(right(s) === model.OUTCOMES[hit.key].name, 'outcome key is wrong');
      need(!(s.options.includes('Stronger cultural cohesion') && s.options.includes('Ethnonationalism')), 'cohesion and ethnonationalism offered together');
    } else need(right(stepOf(p, 'factor')) === model.FACTORS[hit.key].name, `factor key "${right(stepOf(p, 'factor'))}" is not ${hit.key}`);
  } else if (p.type === 'governance') {
    const body = text.replace(/^Invented case\. /, '');
    let key = null, scene = null;
    for (const k of model.GIDS) for (const t of GTOF(model)[k]) if (rx(t.t).test(body) || rx(t.t.charAt(0).toUpperCase() + t.t.slice(1)).test(body)) { key = key || k; scene = scene || t; }
    need(key, 'the scene is not from a template');
    if (!key) return;
    need(right(stepOf(p, 'term')) === model.GOV[key].name, 'term key is wrong');
    const hs = stepOf(p, 'holder'), q = scene.q.find(x => rx(x[0]).test(hs.label));
    need(q, `the holder question "${hs.label}" is not one of the scene's`);
    if (q) need(right(hs) === model.HOLD[q[1]], `holder key "${right(hs)}" is not ${q[1]}`);
    need(new Set(hs.options).size === hs.options.length, 'a holder offered twice');
    if (key === 'sovereignty') need(!hs.options.includes(model.HOLD.national), 'National government offered beside the new state\'s own government');
    const yr = +(body.match(/\b(19|20)\d\d\b/) || [0])[0]; need(!/\bUN\b/.test(body) || !yr || yr >= 1946, `the UN named in ${yr}, before it admitted members`);
  } else if (p.type === 'sea') {
    const z = g.nm <= LIMITS.ts ? 'ts' : g.nm <= LIMITS.cz ? 'cz' : g.nm <= LIMITS.eez ? 'eez' : 'hs';
    const want = [z === 'ts' ? /^Innocent passage/ : /^Freedom of navigation/, z === 'hs' ? /^No state/ : /^Country A: the fish/, z === 'ts' || z === 'cz' ? /^Stop and search/ : /^Nothing under customs law/, z === 'hs' ? /^Not Country A/ : /^Country A: the seabed/][g.ship];
    need(want.test(right(stepOf(p, 'ship'))), `ship key "${right(stepOf(p, 'ship'))}" is wrong at ${g.nm} nm (${z})`);
    need(g.ship !== 3 || g.nm <= LIMITS.eez || g.nm > 350, 'an oil case between 200 and 350 nautical miles, where a continental shelf claim could reach');
    need(new RegExp(`\\b${g.nm} nautical miles from`).test(stepOf(p, 'ship').label), 'the distance is not printed');
    need(close(stepOf(p, 'overlap').cell.answer, 2 * LIMITS.eez - g.D), 'overlap key is not 400 - D');
    need(g.D > LIMITS.eez && g.D < 2 * LIMITS.eez, 'the sea is too wide or too narrow for an overlap');
  } else errs.push(`${w}: unknown type ${p.type}`);
}
// the template banks, read from the model's source once (the validator matches texts against them)
let _dt = null, _gt = null;
function DTOF(model) { if (!_dt) _dt = model.__DT || (model.__DT = readBank('DT')); return _dt; }
function GTOF(model) { if (!_gt) _gt = model.__GT || (model.__GT = readBank('GT')); return _gt; }
function readBank(name) {
  const { model } = runtime('borders-lab');
  if (model.banks && model.banks[name]) return model.banks[name];
  throw new Error('borders-lab: the model does not expose its ' + name + ' bank');
}

export function check(data, map) {
  const errs = [];
  frame(data, 'borders-lab', 'simulator', map, errs);
  const { model } = runtime('borders-lab');
  if (!model) { errs.push('no model registered (ApHugMath.bordersLab)'); return errs; }
  if (model.stub) return errs;
  for (const c of data.contexts || []) for (const t of c.types || []) if (!TYPES.includes(t)) errs.push(`context ${c.id}: unknown type ${t}`);
  for (const k of ['intro', 'howItWorks']) if (/—/.test(data[k] || '')) errs.push(`${k}: an em dash`);
  model.ZONES.slice(0, 3).forEach(z => { if (LIMITS[z.id] !== z.to) errs.push(`zone ${z.id} ends at ${z.to}, UNCLOS says ${LIMITS[z.id]}`); });
  for (const x of model.REAL.concat(model.DREAL.map(d => ({ name: d.type, text: d.text + ' ' + d.neutral, types: [] })))) {
    if (!/\b(1[0-9]\d\d|20\d\d|AD \d+|\d{4}s)\b/.test(x.text)) errs.push(`real case ${x.name}: no year`);
    if (/—/.test(x.text + x.name)) errs.push(`real case ${x.name}: an em dash`);
    if (/Kashmir|Crimea|Taiwan|Palestine|Western Sahara|Kosovo/i.test(x.text + x.name)) errs.push(`real case ${x.name}: a disputed place needs the accuracy-risks.md pattern; keep it out`);
  }
  sweep(data, errs, (r, c, t) => model.generate(r, c, t), (p, c, w) => recheck(p, c, w, errs), c => c.types || TYPES);
  return errs;
}
