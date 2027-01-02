/* Validator for developmentalpsychology/data/tools/sudden-confusion-lab.json (Sudden Confusion Lab), run by
   check-developmentalpsychology-content.mjs. check(data, map) -> problems: the frame, then 300 seeded problems of every type. Each is
   solved again here: a course from the shape of its rows alone, a written case from the words of its question. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[/;
// nothing that belittles an older person, and nothing on self-harm (course caution)
export const UNKIND = /\b(senile|demented|crazy|elderly|suffer\w*|victim|burden|sundowner|old folks|childish|suicid\w*|self-harm|988|vegetable)\b/i;
export const HELP = /medical care right away/i;

/* the course, read off the rows: a step within hours, a slide over months, a mood that sank in weeks */
export function readCourse(X, P) {
  const at = i => X.state(P, i), day = []; for (let i = X.HOURS; i <= X.LAST; i++) day.push(at(i).att);
  const sudden = Math.max(...day) - Math.min(...day) > 25, slow = at(0).mem - at(X.WEEKS).mem > 15, low = at(X.WEEKS).mood - at(X.HOURS).mood > 25;
  return sudden && slow ? 'both' : sudden ? 'delirium' : slow ? 'dementia' : low ? 'low' : 'none';
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('sudden-confusion-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const right = p.options ? p.options.find(o => o.key === p.answer) : null, all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {})];
  for (const t of all) { if (typeof t !== 'string' || !t || BAD.test(t)) bad('a text is broken: ' + t); if (UNKIND.test(t)) bad('unkind or out of bounds: ' + t); }
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!right) bad('no right answer');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  if (p.P && (p.start < 0 || p.start > X.LAST)) bad('start');
  if (p.type === 'course') { const k = readCourse(X, p.P); if (k !== p.answer) bad(`key ${p.answer}, read ${k}`); if (p.start !== 0) bad('starts late'); }
  else if (p.type === 'find') {
    const base = X.state(p.P, X.HOURS).att; let n = 0;
    if (p.id === 'worst') for (let i = 0; i <= X.LAST; i++) { const ok = X.state(p.P, i).att < 46; n += ok; if (X.check(p, i).ok !== ok) bad(`stop ${i}`); }
    else { let on = -1; for (let i = X.HOURS; i <= X.LAST && on < 0; i++) if (base - X.state(p.P, i).att >= 18) on = i; for (let i = 0; i <= X.LAST; i++) { const ok = i > X.HOURS && Math.abs(i - on) <= 1; n += ok; if (X.check(p, i).ok !== ok) bad(`stop ${i}, onset ${on}`); } }
    if (!n || n > 26 || !X.check(p, p.way).ok || X.check(p, p.start).ok) bad('the start or the answer'); for (let i = 0; i <= X.LAST; i++) { const g = X.check(p, i); if (!g.ok && !g.why[0]) bad('no reason'); }
  } else if (p.type === 'sign') {
    const fast = p.options.filter(o => /since last night|since yesterday|two days ago|by night/i.test(o.t)), slow = p.options.filter(o => /two years|last year|since about spring|year and a half/i.test(o.t)); if (fast.length !== 1 || slow.length !== 1) bad(`${fast.length} fast and ${slow.length} slow notes`); const key = /delirium<\/b>/.test(p.text) ? fast[0] : slow[0]; if (key.key !== p.answer) bad('the wrong note');
  } else if (p.type === 'usual') {
    // today's sign against the list of what is usual: does the picture agree?
    const k = readCourse(X, p.P); if ((k === 'both') !== (p.answer === 'now') || (k === 'dementia') !== (p.answer === 'usual')) bad('picture and answer differ'); if (p.isNew && !/ but (follows|is up|knows|sleeps|eats)/.test(p.text)) bad('the usual state is not told');
  } else if (p.type === 'quiet') {
    const cand = p.four.filter(o => /since last night|since yesterday|not like him|Monday\. Today/.test(o.t) && !/follows|exactly|Quick|cards|without a slip/.test(o.t)); if (cand.length !== 1 || 'b' + p.four.indexOf(cand[0]) !== p.answer) bad('not one quiet delirium'); if (new Set(p.four.map(o => o.k)).size !== 4) bad('four kinds of note');
  } else if (p.type === 'report') { const ok = p.options.filter(o => /(Yesterday|Two days ago)/.test(o.t) && /Since/.test(o.t)); if (ok.length !== 1 || ok[0].key !== p.answer) bad('the best report'); }
  else if (p.type === 'next') {
    const t = right.t, fast = /since last night|since yesterday evening|middle of the night/.test(p.text), k = readCourse(X, p.P);
    if (fast !== /medical care now: call 911/.test(t)) bad('sudden confusion and medical care now must go together');
    if (p.id === 'visit' && (k !== 'dementia' || !/appointment/.test(t)) || p.id === 'low' && (k !== 'low' || !/doctor soon/.test(t)) || p.id === 'stay' && !/ambulance is on its way/.test(p.text)) bad('advice');
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('sudden-confusion-lab');
  if (data.slug !== 'sudden-confusion-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) { if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`); else if (UNKIND.test(data[k])) errs.push(`"${k}": unkind`); }
  if (!HELP.test(data.intro || '')) errs.push('the intro must say that sudden confusion needs medical care right away'); if (!/not a test/.test(data.howItWorks || '')) errs.push('"howItWorks" must say that the tool is not a test');
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
