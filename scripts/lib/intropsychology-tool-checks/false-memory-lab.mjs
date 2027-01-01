/* Validator for intropsychology/data/tools/false-memory-lab.json (False Memory Lab), run by check-intropsychology-content.mjs.
   check(data, map) -> problems: the frame, the word lists, then 200 seeded problems of every type, each answer worked out again from the words
   or numbers of the text. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\{|\}|\d\.\d{3}/;
const HARM = /abus|assault|rape|molest|murder|kill|suicid|trauma|incest|victim|repress/i; // this tool never touches memories of harm
const nums = t => (t.match(/\d+(?:\.\d+)?/g) || []).map(Number);
// what Roediger and McDermott 1995 say, written down apart from the model
export const MEASURED = { recall12: 40, yesMissing: 72, yesShown: 65, yesNew: 11, yesOther: 16 };

export function recheck(p, w, errs) {
  const { model: X } = runtime('false-memory-lab'), bad = m => errs.push(`${w}: ${m}`), c = p.pic, themeOf = t => X.THEMES.filter(x => x[1].includes(t)).map(x => x[0]);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const t of words) { if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t); if (HARM.test(t)) bad('a word that has no place here: ' + t); }
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options) {
    const n = p.type === 'pull' ? 3 : 4; if (p.options.length !== n || new Set(p.options.map(x => x.t)).size !== n) bad('options'); for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else { for (const v of [String(p.key), p.key + '%', p.key + ' points', String(p.key / 100)]) if (!X.check(p, v).ok && !(p.key < 1)) bad(`${v} is graded wrong`); for (const v of ['', ' ']) if (!X.check(p, v).blank) bad('an empty box is graded'); for (const s of p.slips) { const g = X.check(p, String(s.v)); if (g.ok || !g.why[0]) bad(`slip ${s.v}`); } if (X.check(p, String(p.key + 3)).ok) bad('a wrong number is graded right'); }
  if (p.type === 'lure') { const L = c.cards.map(x => x.w), n = {}; if (L.length !== 12 || new Set(L).size !== 12) bad('12 different words'); L.forEach(t => themeOf(t).forEach(k => { n[k] = (n[k] || 0) + 1; })); const top = Object.entries(n).sort((a, b) => b[1] - a[1]), ans = p.options.find(o => o.key === p.answer).t; if (top[0][0] !== ans || top[0][1] - (top[1] ? top[1][1] : 0) < 3) bad(`most words are about ${top[0]}, the key says ${ans}`); if (L.includes(ans)) bad('the answer is on the board'); const on = p.options.find(o => o.key === 'd').t; if (!L.includes(on)) bad('the shown word is not on the board'); for (const k of ['b', 'c']) if (L.includes(p.options.find(o => o.key === k).t)) bad('a theme word is on the board'); if (n[p.options.find(o => o.key === 'c').t]) bad('the empty theme has words'); }
  if (p.type === 'pull') { const [a, b] = c.boards.map(q => { const L = q.cards.map(x => x.w); if (L.includes(q.word)) bad('the missing word is on its board'); if (new Set(L).size !== L.length) bad('a word twice'); return { fit: L.filter(t => themeOf(t).includes(q.word)).length, warn: q.warn }; }), k = b2 => b2.warn === 'before' ? b2.fit / 2 : b2.fit, s = Math.abs(k(a) - k(b)) < 0.01 ? 'same' : k(a) > k(b) ? 'left' : 'right'; if (s !== p.answer) bad(`pull ${p.answer}, solved ${s}`); for (const [q, name] of [[a, 'first'], [b, 'second']]) if (!!q.warn !== p.text.includes(`The ${name} group was told`)) bad('the warning is not in the text'); }
  if (p.type === 'read') { const [sh, mi, nw] = nums(p.text).slice(-3), s = nw > 60 ? 'guess' : Math.abs(mi - nw) <= 4 ? 'none' : Math.abs(mi - sh) <= 8 ? 'false' : sh - mi > 15 && mi - nw > 15 ? 'part' : '?'; if (s !== p.answer) bad(`read ${p.answer}, solved ${s} (${sh} ${mi} ${nw})`); if (sh !== c.bars[0][1] || mi !== c.bars[1][1] || nw !== c.bars[2][1]) bad('the chart'); }
  if (p.type === 'kind') { const S = X.BANK.KIND[p.answer].some(q => p.text.includes(q[2])); if (!S) bad('the story is not of this kind'); if (Object.entries(X.BANK.KIND).some(([k, L]) => k !== p.answer && L.some(q => p.text.includes(q[2])))) bad('the story is of two kinds'); }
  if (p.type === 'sure') { const [n, a, ra, b, rb] = nums(p.text), pa = 100 * ra / a, pb = 100 * rb / b, s = p.ask === 'wrong' ? 100 - pa : p.ask === 'gap' ? pa - pb : pb; if (n !== a + b || Math.abs(s - p.key) > 1e-9) bad(`key ${p.key}, solved ${s}`); if (pa <= pb) bad('sure people should be right more often'); }
  if (p.type === 'ask') { const S = X.BANK.ASK.find(q => q.said === c.said), low = t => t.toLowerCase().replace(/[^a-z ]/g, ''); if (!S) bad('the witness is not in the bank'); else if (p.v === 'slip') { if (p.options.find(o => o.key === 'add').t.toLowerCase() !== S.add) bad('the detail'); } else if (p.options.find(o => o.key === p.answer).t !== S.open) bad('the open question'); if (S && !/something/.test(S.add)) { const d = low(S.add).replace(/^the /, ''); if (low(S.said).includes(d)) bad('the witness did say it'); if (!low(S.lead).includes(d)) bad('the detail is not in the leading question'); if (low(S.open).includes(d)) bad('the open question leads'); } }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('false-memory-lab');
  if (data.slug !== 'false-memory-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  for (const [k, v] of Object.entries(MEASURED)) if (X.FACTS[k] !== v) errs.push(`${k} is ${X.FACTS[k]}, the paper says ${v}`);
  const all = [...X.THEMES.flatMap(t => [t[0], ...t[1]]), ...X.FILL], seen = new Set(); for (const t of all) { if (seen.has(t)) errs.push(`"${t}" is in two lists`); seen.add(t); if (t.length > 11) errs.push(`"${t}" is too long for a card`); }
  for (const t of X.THEMES) { if (t[1].length !== 15) errs.push(`${t[0]}: ${t[1].length} words`); for (const q of [...t[1], ...X.FILL]) if (q.toLowerCase().includes(t[0])) errs.push(`"${q}" gives "${t[0]}" away`); }
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before + 3) break;
    }
  }
  return errs;
}
