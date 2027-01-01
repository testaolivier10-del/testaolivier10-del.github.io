/* Validator for developmentalpsychology/data/tools/milestone-window-lab.json (Milestone Window Lab), run by
   check-developmentalpsychology-content.mjs. check(data, map) -> problems: the frame, the published table itself, the room's
   counts, then 300 seeded problems of every kind, each solved again here from the words and from the WHO percentiles. It also
   holds the tool to its rule: no sentence names a condition, and nothing outside a published window is read off the picture. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[|\d\.\d{4}/;
/* no name for anything, and no verdict on a child */
export const DIAGNOSE = /\b(cerebral palsy|autis\w*|delayed child|retard\w*|disorder|syndrome|diagnos\w*|abnormal|something is wrong with)\b/i;
export const UNKIND = /\b(slow baby|lazy|behind the others|failing)\b/i;
/* the table as published by WHO (days), kept here so the model cannot drift without the test seeing it */
export const WHO = {
  sit: [115, 125, 131, 140, 158, 179, 204, 229, 245, 256, 279], stand: [147, 160, 167, 178, 200, 226, 256, 287, 307, 320, 348],
  crawl: [157, 177, 187, 202, 226, 254, 284, 319, 345, 364, 409], walkhelp: [181, 200, 210, 225, 249, 275, 304, 336, 360, 378, 418],
  standalone: [211, 235, 248, 266, 296, 330, 367, 408, 438, 461, 514], walk: [250, 274, 286, 304, 333, 365, 400, 438, 466, 487, 534]
};
export const PCTS = [1, 3, 5, 10, 25, 50, 75, 90, 95, 97, 99];
/* the same table's months column, as WHO prints it (its own rounding of days / 30.4375) */
export const WHOMO = {
  sit: [3.8, 4.1, 4.3, 4.6, 5.2, 5.9, 6.7, 7.5, 8, 8.4, 9.2], stand: [4.8, 5.2, 5.5, 5.9, 6.6, 7.4, 8.4, 9.4, 10.1, 10.5, 11.4],
  crawl: [5.2, 5.8, 6.1, 6.6, 7.4, 8.3, 9.3, 10.5, 11.3, 12, 13.5], walkhelp: [5.9, 6.6, 6.9, 7.4, 8.2, 9, 10, 11, 11.8, 12.4, 13.7],
  standalone: [6.9, 7.7, 8.1, 8.8, 9.7, 10.8, 12, 13.4, 14.4, 15.2, 16.9], walk: [8.2, 9, 9.4, 10, 11, 12, 13.1, 14.4, 15.3, 16, 17.6]
};
/* the share who have reached a milestone by an age, worked out here from WHO straight */
export function shareOf(id, months) {
  const d = months * 30.4375, a = WHO[id], at = WHOMO[id].indexOf(months); if (at >= 0) return PCTS[at]; // a printed month is its percentile
  if (d <= a[0]) return d < a[0] ? 0 : 1; if (d >= a[10]) return 100;
  for (let i = 1; i < a.length; i++) if (d <= a[i]) return PCTS[i - 1] + (PCTS[i] - PCTS[i - 1]) * (d - a[i - 1]) / (a[i] - a[i - 1]);
  return 100;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('milestone-window-lab'), bad = m => errs.push(`${w}: ${m}`);
  const right = p.options ? p.options.find(o => o.key === p.answer) : null, plain = p.text.replace(/<[^>]+>/g, '');
  const all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {}), ...(p.slips || []).map(s => s.why)];
  for (const t of all) { const t2 = String(t).replace(/(not|never) a diagnosis/gi, '').replace(/does not (have to )?wait for (one|a diagnosis)/gi, '');
    if (typeof t !== 'string' || !t || BAD.test(t)) bad('a text is broken: ' + t); else if (DIAGNOSE.test(t2)) bad('names a condition or gives a verdict: ' + t); else if (UNKIND.test(t)) bad('unkind: ' + t); }
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.at != null && (p.at < 3 || p.at > 19.001)) bad('an age the control cannot reach: ' + p.at);
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (!right) return bad('no right answer');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.t}`); }
    if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const typed = key => {
    if (Math.abs(p.key - key) > 1e-9) bad(`key ${p.key}, solved ${key}`);
    for (const s of [String(p.key), 'about ' + p.key]) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    if (!X.check(p, '').blank || !X.check(p, 'most').blank) bad('an empty box or a word is graded');
    for (const d of [-2, 2, 9]) if (X.check(p, String(p.key + d)).ok) bad('a wrong number passes');
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value}`); }
  };
  const part = id => X.P.find(q => q.id === id), days = id => WHO[id];

  if (p.type === 'share') {
    const a = days(p.part), i = PCTS.indexOf(p.pct); if (i < 0) bad('not a published percentile');
    const months = WHOMO[p.part][i];
    typed(p.ask === 'have' ? p.pct : p.ask === 'not' ? 100 - p.pct : p.ask === 'room' ? Math.round(50 * p.pct / 100) : months);
    if (p.ask !== 'age' && Math.abs(Number(/at (\d+(\.\d+)?) months/.exec(plain)[1]) - months) > 0.001) bad('the age in the text is not the percentile’s');
  } else if (p.type === 'window') {
    const m = Number(/is (\d+(\.\d+)?) months old/.exec(plain)[1]), a = days(p.part), inside = m * 30.4375 >= a[0] && m * 30.4375 <= a[10];
    if (inside !== /^Inside the window/.test(right.t)) bad(`${m} months, ${p.part}: inside=${inside}, answer "${right.t}"`);
    if (inside) { const pct = Math.round(shareOf(p.part, m)); if (!right.t.includes(pct + ' of 100')) bad(`share ${pct} not in "${right.t}"`); }
    else if (p.part === 'crawl') bad('crawling may never be read as past the window: some children skip it');
  } else if (p.type === 'which') {
    const a = WHOMO[p.part], f = v => String(v);
    if (p.kind === 'p99' && right.t !== f(a[10]) + ' months') bad('p99: ' + right.t);
    if (p.kind === 'range' && right.t !== f(a[0]) + ' to ' + f(a[10]) + ' months') bad('range: ' + right.t);
    if (p.kind === 'cdc' && !/three in four/.test(right.t)) bad('cdc: ' + right.t);
    if (p.kind === 'mean' && !/half/.test(right.t)) bad('mean: ' + right.t);
  } else if (p.type === 'order') {
    const d = p.show.map(id => days(id)[5]); if (d.some((x, i) => i && x <= d[i - 1])) bad('p.show is not in order of the middle age');
    const names = p.show.map(id => part(id).name.toLowerCase()).join(' → '); if (right.t !== names) bad('the right ordering is not p.show');
  } else if (p.type === 'visit') {
    if (p.lost) { if (!/lost skill is checked/.test(right.t)) bad('a lost skill must be the answer'); }
    else { const a2 = Number(/At (\d+) months/.exec(plain)[1]), a = days(p.part), inside = a2 * 30.4375 <= a[10];
      if (inside !== /Still inside the window/.test(right.t)) bad(`${a2} months ${p.part}: ${right.t}`);
      if (!inside && p.part === 'crawl') bad('crawling may never be read as past the window'); }
  } else if (p.type === 'parent') {
    const m = Number(/is (\d+(\.\d+)?) months/.exec(plain)[1]), a = days(p.part);
    if (m * 30.4375 > a[10]) bad('the parent case must sit inside the window');
    if (p.part !== 'crawl' && !right.t.includes(Math.round(100 - shareOf(p.part, m)) + ' of 100')) bad('the count in the answer: ' + right.t);
    if (!/always checked|never crawled/.test(p.solution.join(' '))) bad('the solution must say what is always checked');
  } else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('milestone-window-lab');
  if (data.slug !== 'milestone-window-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (!/invented/i.test(data.howItWorks || '')) errs.push('"howItWorks" must say that the babies are invented');
  if (!/never a diagnosis/i.test(data.howItWorks + X.CARE)) errs.push('the tool must say that it is never a diagnosis');
  // the published table, and what the room makes of it
  for (const p of X.P) {
    if (p.days.join() !== WHO[p.id].join()) errs.push(`${p.id}: the days differ from the published table`);
    for (let i = 0; i < 11; i++) if (Math.abs(X.share(p, p.days[i] / 30.4375) - PCTS[i]) > 1e-9) errs.push(`${p.id}: the share at the ${PCTS[i]}th percentile is ${X.share(p, p.days[i] / 30.4375)}`);
    if (X.share(p, 2) !== 0 || X.share(p, 30) !== 100) errs.push(`${p.id}: outside the window`);
  }
  for (let m = 3; m <= 19; m += 0.25) {
    const R = X.room(m);
    for (const p of X.P) { const want = Math.round(X.N * shareOf(p.id, m) / 100), got = R.counts[p.id];
      if (p.id === 'crawl' ? got > want || want - got > 2 : got !== want) errs.push(`${m} months, ${p.id}: the room shows ${got} of ${X.N}, the table says ${want}`); }
    const order = X.P.map(p => R.counts[p.id]); if (order.some((v, i) => i && v > order[i - 1] + 2)) errs.push(`${m} months: a later milestone is ahead of an earlier one`);
    for (const b of R.who) { if (b.reached.walk && !b.reached.sit) errs.push(`${m} months: a baby walks before it sits`); if (b.skips && b.reached.crawl) errs.push('a baby that never crawls is crawling'); }
    if (errs.length) return errs;
  }
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the kind "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
