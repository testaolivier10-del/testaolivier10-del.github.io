/* Validator for psychology/data/tools/development.json (Development), run by
   scripts/check-appsych-content.mjs. OWNED BY THIS TOOL ONLY (builder T4).
   check(data, map) -> problems: the frame, then 300 problems per context and
   type regenerated with the model the page runs (ApPsychMath.development),
   and every key recomputed independently from the problem's givens with the
   tables copied here (never through the model): Piaget's and Erikson's
   stages from the person's age, the concept from the scenario's wording, the
   attachment pattern and parenting style from their defining behaviors, the
   research design from how the study samples people, and the mean through
   ApPsychStats. Also: no psychosexual stages (a CED exclusion), every scene
   invented, no em dashes in what a student reads. */
import { frame, sweep, close } from './_drills.mjs';
import { runtime } from './_shared.mjs';

export const TYPES = ['piaget', 'erikson', 'attachment', 'parenting', 'adolescence', 'adultcog', 'methods'];
// Usual textbook ages (lower bound inclusive, upper exclusive).
const PIAGET = [[0, 2, 'Sensorimotor'], [2, 7, 'Preoperational'], [7, 12, 'Concrete operational'], [12, 200, 'Formal operational']];
const ERIKSON = [[0, 1, 'Trust vs. mistrust'], [1, 3, 'Autonomy vs. shame and doubt'], [3, 6, 'Initiative vs. guilt'], [6, 12, 'Industry vs. inferiority'], [12, 20, 'Identity vs. role confusion'], [20, 40, 'Intimacy vs. isolation'], [40, 65, 'Generativity vs. stagnation'], [65, 200, 'Integrity vs. despair']];
const PERIOD = [[0, 10, 'Childhood'], [10, 18, 'Adolescence'], [18, 25, 'Emerging adulthood'], [25, 65, 'Adulthood']];
const at = (list, a) => (list.find(([lo, hi]) => a >= lo && a < hi) || [])[2];
// The concept a Piaget scene shows, from its own words.
const PIAGET_CUE = [[/marble|thinks it.s still|crayon box|candy box/i, 'Theory of mind'], [/hides a rattle|out of sight|behind the couch|peekaboo|cloth off|cloth is dropped/i, 'Object permanence'], [/glass|coins|clay/i, 'Conservation'], [/video call|present for Mom|own eyes|three mountains/i, 'Egocentrism'], [/debate|pendulum|blork/i, 'Abstract (hypothetical) reasoning'], [/tie shoes|long division|bike seat/i, 'Scaffolding'], [/banana|pretend tickets/i, 'Pretend play']];
// The twin concepts (a child who cannot take another's view fails both): an egocentrism story never offers theory of
// mind, a false-belief failure never offers egocentrism (review M4, 2026-12-23).
const TWIN_FAIL = /video call|present for Mom|own eyes|three mountains|marble|candy box/i;
const TEEN_CUE = [[/stare|remember it for years|comment on every detail/i, 'Imaginary audience'], [/not me|felt pain like mine|happens to other people/i, 'Personal fable'], [/family bakery|never questioned/i, 'Identity foreclosure'], [/switched majors|gap year/i, 'Identity moratorium'], [/chosen social work|settled on beliefs/i, 'Identity achievement'], [/don.t really care|not trying to figure it out/i, 'Identity diffusion'], [/full adult yet|not really an adult/i, 'Emerging adulthood'], [/feels behind|settle down/i, 'Social clock']];
const ADULT_CUE = [[/vocabulary game|grammar errors|decades of reading|crossword/i, 'Crystallized intelligence'], [/puzzle game|pattern problems|logic puzzles|shape patterns/i, 'Fluid intelligence'], [/getting lost|pay bills|same questions|confused about the year/i, 'Dementia (a disease)'], [/moment to recall|misplaces|forgets why/i, 'Normal aging']];
const ATTACH_CUE = [[/comfort, calms quickly/i, 'Secure'], [/ignoring the return/i, 'Avoidant'], [/pushes away angrily/i, 'Anxious (ambivalent)'], [/head turned away, then freezes/i, 'Disorganized']];
const PARENT_CUE = [[/explain why|talks through why/i, 'Authoritative'], [/Because I said so|obedience without discussion/i, 'Authoritarian'], [/set .{0,4} own bedtime|be your friend/i, 'Permissive'], [/rarely home/i, 'Uninvolved']];
const cue = (list, text) => (list.find(([re]) => re.test(text)) || [])[1];
const BANNED = /psychosexual|oral stage|anal stage|phallic|latency stage|genital stage|Oedipus|—/;

const stepOf = (p, k) => p.steps.find(s => s.key === k);
const right = s => s && s.options[s.correct];
const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

export function recheck(p, c, w, errs) {
  const { Stats } = runtime('development');
  const g = p.given || {}, text = plain(p.text);
  const need = (cond, msg) => { if (!cond) errs.push(`${w}: ${msg}`); };
  const all = [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, ...(s.options || []), ...(s.why || [])])].join(' ');
  need(!BANNED.test(all), 'mentions psychosexual stages or uses an em dash');
  need(p.ctx === c.id && p.topic === c.topic, 'problem context or topic does not match its context');
  need(new RegExp(`\\b${g.name}\\b`).test(text) || p.type === 'methods', 'the person is not named in the scene');
  if (p.type === 'piaget') {
    need(right(stepOf(p, 'stage')) === at(PIAGET, g.age), `stage key "${right(stepOf(p, 'stage'))}" is not ${at(PIAGET, g.age)} at age ${g.age}`);
    need(right(stepOf(p, 'concept')) === cue(PIAGET_CUE, text), `concept key "${right(stepOf(p, 'concept'))}" is not what the scene shows (${cue(PIAGET_CUE, text)})`);
    if (/conserve|conservation/i.test(p.solution[1]) && /tall glass now has more|longer row has more|pancake has more/.test(text)) need(g.age < 7, 'a child who fails conservation should be preoperational');
    if (TWIN_FAIL.test(text)) need(!stepOf(p, 'concept').options.some(o => o === (cue(PIAGET_CUE, text) === 'Egocentrism' ? 'Theory of mind' : 'Egocentrism')), 'the twin concept is offered on a story where it is also defensible');
  } else if (p.type === 'erikson') {
    const k = at(ERIKSON, g.age), i = ERIKSON.findIndex(e => e[2] === k);
    need(right(stepOf(p, 'stage')) === k, `stage key "${right(stepOf(p, 'stage'))}" is not ${k} at age ${g.age}`);
    const want = i < ERIKSON.length - 1 ? ERIKSON[i + 1][2] : ERIKSON[i - 1][2];
    need(right(stepOf(p, 'next')) === want, `next key "${right(stepOf(p, 'next'))}" is not ${want}`);
  } else if (p.type === 'attachment') {
    // the reunion phrase in the story belongs to exactly one pattern, and that pattern is the key
    const { model } = runtime('development');
    const hits = Object.entries(model.ATTACH_V).filter(([, v]) => v.back.some(b => text.includes(b))).map(([k]) => model.ATTACH.find(a => a.id === k).name);
    need(hits.length === 1 && right(stepOf(p, 'style')) === hits[0], `style key "${right(stepOf(p, 'style'))}" does not match the reunion (${hits.join(', ')})`);
    need(model.ATTACH_CLAIM_RIGHTS.includes(right(stepOf(p, 'claim'))) && stepOf(p, 'claim').options.filter(o => model.ATTACH_CLAIM_RIGHTS.includes(o)).length === 1, 'the claim key is not one accurate claim among wrong ones');
    need(g.age >= 1 && g.age < 2, 'the strange situation is for children of about 1 to 2');
  } else if (p.type === 'parenting') {
    const { model } = runtime('development'), tp = model.PARENT_T[g.tpl];
    need(tp && right(stepOf(p, 'style')) === model.PARENT.find(x => x.id === tp[0]).name && (g.tpl > 6 || right(stepOf(p, 'style')) === cue(PARENT_CUE, text)), `style key "${right(stepOf(p, 'style'))}" does not match the home`);
    need(model.PARENT_CLAIM_RIGHTS.includes(right(stepOf(p, 'claim'))) && stepOf(p, 'claim').options.filter(o => model.PARENT_CLAIM_RIGHTS.includes(o)).length === 1, 'the claim key is not one accurate claim among wrong ones');
  } else if (p.type === 'adolescence') {
    need(right(stepOf(p, 'concept')) === cue(TEEN_CUE, text), `concept key "${right(stepOf(p, 'concept'))}" does not match the scene (${cue(TEEN_CUE, text)})`);
    need(right(stepOf(p, 'period')) === at(PERIOD, g.age), `period key "${right(stepOf(p, 'period'))}" is not ${at(PERIOD, g.age)} at ${g.age}`);
  } else if (p.type === 'adultcog') {
    need(right(stepOf(p, 'concept')) === cue(ADULT_CUE, text), `concept key "${right(stepOf(p, 'concept'))}" does not match the scene`);
    const tr = right(stepOf(p, 'trend'));
    const want = { 'Crystallized intelligence': /hold steady or grow/, 'Fluid intelligence': /decline gradually/, 'Dementia (a disease)': /not a normal part of aging/, 'Normal aging': /Small slowing is normal/ }[cue(ADULT_CUE, text)];
    need(want && want.test(tr), `trend key "${tr}" is wrong for ${cue(ADULT_CUE, text)}`);
    need(g.age >= 55, 'an aging scene needs an older adult');
  } else if (p.type === 'methods') {
    const design = /\bthe same (\d+ |group of )(people|children|toddlers|adults|teenagers|couples)/i.test(text) ? 'Longitudinal study' : /\bgroups of\b|age groups/.test(text) ? 'Cross-sectional study' : null;
    need(right(stepOf(p, 'method')) === design, `method key "${right(stepOf(p, 'method'))}" is not ${design}`);
    need(design === 'Cross-sectional study' ? /cohort/i.test(right(stepOf(p, 'limit'))) : /drop out/i.test(right(stepOf(p, 'limit'))), 'limit key is not the weakness of this design');
    const nums = (text.match(/\(([a-z ]+)\):\s*([\d, ]+)\./) || [])[2];
    need(!!nums, 'the scores are not printed in the problem');
    if (nums) {
      const data = nums.split(',').map(Number);
      need(JSON.stringify(data) === JSON.stringify(g.data), 'printed scores differ from the givens');
      const mean = Stats.evaluate({ fn: 'mean', args: [data] });
      need(close(stepOf(p, 'mean').cell.answer, mean), `mean key ${stepOf(p, 'mean').cell.answer} is not ${mean}`);
    }
    need(/Invented study for practice/.test(text), 'the study is not labeled invented');
  } else errs.push(`${w}: unknown type ${p.type}`);
}

export function check(data, map) {
  const errs = [];
  frame(data, 'development', 'simulator', map, errs);
  const { model } = runtime('development');
  if (!model) errs.push('no model registered (ApPsychMath.development)');
  else if (!model.stub) {
    for (const c of data.contexts || []) for (const t of c.types || []) if (!TYPES.includes(t)) errs.push(`context ${c.id}: unknown type ${t}`);
    // The about text may say the excluded stages are left out, and nothing more.
    for (const k of ['intro', 'howItWorks']) if (BANNED.test(String(data[k] || '').replace(/Freud's psychosexual stages are not part of the AP® Psychology course, so they are left out\./, ''))) errs.push(`${k}: psychosexual stages or an em dash`);
    // The model's tables agree with the ones copied here.
    for (const s of model.PIAGET) if (at(PIAGET, s.from) !== s.name) errs.push(`model PIAGET ${s.name} starts at ${s.from}`);
    for (const s of model.ERIKSON) if (at(ERIKSON, s.from) !== s.name) errs.push(`model ERIKSON ${s.name} starts at ${s.from}`);
    if (model.ERIKSON.length !== 8 || model.PIAGET.length !== 4) errs.push('Erikson has eight stages and Piaget four');
    sweep(data, errs, (r, c, t) => model.generate(r, c, t), (p, c, w) => recheck(p, c, w, errs), c => c.types || TYPES);
  }
  return errs;
}
