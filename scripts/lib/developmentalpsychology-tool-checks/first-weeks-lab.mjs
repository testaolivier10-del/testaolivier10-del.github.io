/* Validator for developmentalpsychology/data/tools/first-weeks-lab.json (First Weeks Lab), run by check-developmentalpsychology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every kind, each solved again here from the words of the question and
   the bars. It also holds the tool to its safety rules: no risk number, no blame, no claim that an exposure was the cause. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[|\d\.\d{4}/;
export const UNKIND = /\b(deform\w*|defective|abnormal|malform\w*|damaged?|her fault|she caused|abort\w*|terminat\w*|viab\w*|good mother|bad mother|should have)\b/i;
export const RISKY = /%|\bper ?cent\b|\bpercent|\b\d+ (in|of) \d{2,}/i;
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const START = { 'neural tube': [18, 28], heart: [17, 42], 'arms and legs': [26, 56], eyes: [26, 52], ears: [26, 63], 'roof of the mouth': [42, 63] }; // days, as on the page's table

export function recheck(p, w, errs) {
  const { model: X } = runtime('first-weeks-lab'), bad = m => errs.push(`${w}: ${m}`); p = JSON.parse(JSON.stringify(p));
  const right = p.options ? p.options.find(o => o.key === p.answer) : null, plain = p.text.replace(/<[^>]+>/g, ''), nums = (plain.match(/\d+/g) || []).map(Number), all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  for (const t of all) { if (typeof t !== 'string' || !t || BAD.test(t)) bad('a text is broken: ' + t); else if (UNKIND.test(t)) bad('unkind: ' + t); else if (RISKY.test(t)) bad('a risk number: ' + t); }
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level'); for (const d of [p.day, p.at, p.mark]) if (d != null && !(d >= 0 && d <= X.D1)) bad('a day off the road');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options'); if (!right) return bad('no right answer');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const typed = key => {
    if (p.key !== key) bad(`key ${p.key}, solved ${key}`); if (key < 1) bad('nothing to count'); for (const s of [String(key), 'about ' + key, `${key} ${p.unit}`]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, '').blank || !X.check(p, 'soon').blank) bad('an empty box or a word is graded'); for (const d of [3, 11]) if (X.check(p, String(key + d)).ok) bad('a wrong number passes'); for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value}`); }
  };
  const bar = t => START[t.toLowerCase().replace(/^the /, '')], weeks = s => Number(/(\d+) weeks?/.exec(s)[1]);
  if (p.type === 'clock') {
    if (/last period began/.test(plain)) { const [, a, b] = /began on (\w+ \d+)\. Today is (\w+ \d+)/.exec(plain).map(String), day = s => { const [m, d] = s.split(' '); return Date.UTC(2025, MON.indexOf(m), Number(d)) / 864e5; }; let n = day(b) - day(a); if (n < 0) n += 365; typed(Math.floor(n / 7)); if (p.at == null && p.day !== Math.min(84, n - 14)) bad('the day of the picture'); }
    else if (/late\./.test(plain)) typed(14 + Number(/is (\d+) days? late/.exec(plain)[1])); else if (/day \d+ after/.test(plain)) typed(Math.floor((nums[0] + 14) / 7)); else if (/from conception\?$/.test(plain)) typed(weeks(plain) - 2); else if (/doctor say\?$/.test(plain)) typed(weeks(plain) + 2); else bad('unread');
  } else if (p.type === 'forming') {
    const m = /(\d+) weeks?(?: and (\d+) days?)? pregnant/.exec(plain), d = m ? (Number(m[1]) - 2) * 7 + Number(m[2] || 0) : Number(/day (\d+)/.exec(plain)[1]), not = /not being/.test(plain); if (d !== p.at) bad('the day');
    for (const o of p.options) { const b = bar(o.t), on = d >= b[0] && d <= b[1]; if ((on !== not) !== (o.key === p.answer)) bad(`${o.t} on day ${d}`); if (Math.min(Math.abs(d - b[0]), Math.abs(d - b[1])) < 1 && b[1] !== 28 && d > b[0]) bad('too near an edge'); }
  } else if (p.type === 'could') {
    const wk = weeks(plain), a = (wk - 2) * 7, b = a + 6, x = bar(/(neural tube|heart|arms and legs|eyes|ears|roof of the mouth)/.exec(plain.split('disturbed')[1])[1]), want = a >= x[0] && b <= x[1] ? /timing fits, but/ : b < x[0] ? /begins later/ : a > x[1] ? /already formed/ : /^$/; if (!want.test(right.t)) bad(`week ${wk}: ${right.t}`);
    if (!/no cause is found|nothing the parents did/.test(p.solution.join(' '))) bad('the kind sentence is missing');
  } else if (p.type === 'folic') {
    if (/on day \d+ after/.test(plain)) typed(28 - nums[0]); else if (/days? late, and the test/.test(plain)) typed(28 - 14 - nums[0]); else if (/first appointment at/.test(plain)) typed((nums[0] - 2) * 7 - 28); else if (!/month before a pregnancy|only two weeks late/.test(right.t)) bad('folic: ' + right.t);
  } else if (p.type === 'kind') { const wk = weeks(plain), built = (wk - 2) * 7 <= 42, later = (wk - 2) * 7 > 63; if (!built && !later) bad('between the two'); if (/^The shape of parts/.test(right.t) !== built || /^Growth, and the way/.test(right.t) !== later) bad(right.t); }
  else if (p.type === 'order') {
    const D = { ...Object.fromEntries(X.EVENTS.filter(e => e.q).map(e => [e.q.toLowerCase(), e.d])), 'the period is due': 14, 'a test can show two lines': 16, 'a doctor says “8 weeks pregnant”': 42 }, v = p.options.map(o => D[o.t.toLowerCase()]); if (v.some(x => x == null)) bad('an unknown event');
    if (D[right.t.toLowerCase()] !== (/last/.test(plain) ? Math.max : Math.min)(...v)) bad('order'); const s = [...v].sort((a, b) => a - b); if (s.some((x, i) => i && x - s[i - 1] < 4)) bad('two events too close');
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('first-weeks-lab');
  if (data.slug !== 'first-weeks-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`); if (!/invented/i.test(data.howItWorks || '')) errs.push('"howItWorks" must say that the pregnancy is invented');
  if (!/doctor or midwife/.test(X.CARE)) errs.push('the line that sends people to a clinician is missing');
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before) break; }
  }
  return errs;
}
