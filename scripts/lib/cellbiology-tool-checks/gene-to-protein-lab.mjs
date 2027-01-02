/* Validator for cellbiology/data/tools/gene-to-protein-lab.json (Gene to Protein Lab), run by check-cellbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here without the tool's
   answer code: this file has its own code table (listed by amino acid, not generated), pairs base by base from an antiparallel
   strand, and reads an mRNA from its first AUG. SITE answers are checked by making that change in real model genes. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
// the standard genetic code, written out by amino acid
const LIST = { A: 'GCU GCC GCA GCG', R: 'CGU CGC CGA CGG AGA AGG', N: 'AAU AAC', D: 'GAU GAC', C: 'UGU UGC', Q: 'CAA CAG', E: 'GAA GAG', G: 'GGU GGC GGA GGG', H: 'CAU CAC', I: 'AUU AUC AUA', L: 'UUA UUG CUU CUC CUA CUG', K: 'AAA AAG', M: 'AUG', F: 'UUU UUC', P: 'CCU CCC CCA CCG', S: 'UCU UCC UCA UCG AGU AGC', T: 'ACU ACC ACA ACG', W: 'UGG', Y: 'UAU UAC', V: 'GUU GUC GUA GUG', '*': 'UAA UAG UGA' };
export const TABLE = {}; for (const [a, l] of Object.entries(LIST)) for (const c of l.split(' ')) TABLE[c] = a;
const R = { A: 'U', C: 'G', G: 'C', T: 'A', U: 'A' }, U = s => s.replace(/T/g, 'U');
const from = (l, e) => l.a === e ? [...l.t] : [...l.t].reverse(); // a drawn strand read from its 5' or its 3' end
export function read(m) { const i = m.indexOf('AUG'); let p = ''; if (i < 0) return null; for (let k = i; k + 3 <= m.length; k += 3) { const a = TABLE[m.slice(k, k + 3)]; if (a === '*') return p; p += a; } return null; }
const threes = s => s.match(/.../g).map(c => TABLE[c]).join('');

export function recheck(p, w, errs) {
  const { model: X } = runtime('gene-to-protein-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.slips || []).map(s => s.why), JSON.stringify(p.table || '')].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const no = (a, m) => { const g = X.check(p, a); if (g.ok || g.blank || !g.why[0] || BAD.test(g.why.join())) bad(m); }, key = (k, m) => { if (k !== (p.options ? p.answer : p.key)) bad(`${m || p.sub}: solved ${k}, key ${p.options ? p.answer : p.key}`); };
  if (p.options) {
    if (p.options.length < 3 || new Set(p.options.map(o => o.key)).size !== p.options.length || new Set(p.options.map(o => o.t)).size !== p.options.length || p.options.filter(o => o.key === p.answer).length !== 1) bad('options');
    for (const o of p.options) if (o.key === p.answer) { if (!X.check(p, o.key).ok) bad('the key is graded wrong'); } else { if (!o.why) bad(`${o.key} has no reason`); no(o.key, `${o.key} graded right`); } if (!X.check(p, null).blank) bad('blank is graded');
  }
  const S = p.strands && p.strands[0], g = p.given;
  switch (p.sub) {
    case 'temp': key(from(S, 3).map(b => R[b]).join('')); break;
    case 'coding': key(U(from(S, 5).join(''))); break;
    case 'which': { const pairs = p.strands.map(l => from(l, 3).map(b => R[b]).join('') === p.rna); if (pairs.filter(Boolean).length !== 1) bad('both or neither strand fits'); key(pairs[0] ? 'top' : 'bottom'); if (p.strands[0].a === p.strands[1].a || [...p.strands[0].t].some((b, i) => R[b] !== U(p.strands[1].t[i]))) bad('the strands do not pair'); break; }
    case 'anti': key(from(S, 3).map(b => R[b]).join('')); break;
    case 'read': case 'dna': key(read(p.sub === 'read' ? S.t : from(S, 3).map(b => R[b]).join(''))); if (p.key.length < 3) bad('too short'); break;
    case 'first': { const c = read(S.t); key(c[/third/.test(p.text) ? 2 : 1]); break; }
    case 'count': key((g.tot - g.u5 - g.u3) / 3 - 1); break;
    case 'sub': { const n = [...S.t]; if (n[p.i] === p.b) bad('no change'); n[p.i] = p.b; const a = threes(S.t), b = threes(n.join('')); if (a.includes('*')) bad('a stop before the change'); key(a === b ? 'same' : b.includes('*') ? 'short' : 'one'); break; }
    case 'indel': key(p.n % 3 ? 'step' : 'whole'); if (!p.text.includes(String(p.n))) bad('number'); break;
    case 'after': { const n = [...S.t]; if (p.op === 'add') n.splice(p.i + 1, 0, p.b); else n.splice(p.i, 1); key(threes(n.slice(0, 12).join(''))); if (p.key.includes('*')) bad('a stop in the answer'); break; }
    case 'near': { const near = c => [0, 1, 2].some(i => [...'ACGU'].some(b => b !== c[i] && TABLE[c.slice(0, i) + b + c.slice(i + 1)] === '*')); const ok = p.options.filter(o => near(o.key)); if (ok.length !== 1) bad('more than one codon fits'); key(ok[0].key); break; }
    case 'site': key({ box: 'few', intron: 'pre', gu: 'long', third: 'silent', early: 'short', utr: 'silent', laststop: 'longp' }[p.site]); break;
    case 'data': { const [am, ml, pl, pa] = p.d, [ex, inl, aa] = p.g; key(am < 50 ? 'box' : ml === ex + inl ? 'gu' : ml !== ex ? '?' : +pl < aa ? 'early' : +pl > aa ? 'laststop' : 'intron'); if (am < 50 !== pa < 50) bad('amounts'); if (aa * 3 + 3 > ex || +pl * 3 + 3 > ml) bad('the protein does not fit the mRNA'); break; }
    case 'long': key({ pre: g.e1 + g.i1 + g.e2, mrna: g.e1 + g.e2, protein: g.st - 1 }[g.ask]); if (g.u5 + g.st * 3 > g.e1 || g.st >= g.aa || g.u5 + g.aa * 3 + 3 > g.e1 + g.e2) bad('lengths do not fit'); break;
    case 'machine': key({ dna: ['pro', 'next'], rna: ['intron', 'u5'], ribo: ['code'] }[p.ask].filter(k => p.options.some(o => o.key === k)).join()); break;
    case 'cells': key({ have: 'gene', pcr: 'equal', div: 'same' }[p.ask]); break;
    case 'parts': { const add = a => a.reduce((x, y) => x + y, 0); key(add(g.ex) + ({ mrna: 0, pre: add(g.inn), keep: g.inn[g.j], skip: -g.ex[g.skip] }[g.ask])); if (g.ask === 'skip' && (g.skip < 1 || g.skip >= g.ex.length - 1)) bad('an end exon is skipped'); break; }
    case 'build': key({ dna2: 'Replication', rna1: 'Transcription', prot: 'Translation', lar: 'Splicing' }[p.ask]); break;
    default: bad(`unknown kind ${p.sub}`);
  }
  if (p.aa) { const T = X.THREE, l = [...p.key]; for (const t of [p.key, p.key.toLowerCase(), l.join(' '), l.map(a => T[a]).join('-'), l.map(a => T[a].toLowerCase()).join(' '), l.map(a => T[a]).join(''), l.map(a => X.FULL[a]).join(', '), 'N-' + l.map(a => T[a]).join('-') + '-C', l.map(a => T[a]).join('-') + '-stop']) if (!X.check(p, t).ok) bad(`"${t}" graded wrong`); no(p.key.slice(1), 'too short graded right'); no(p.key + 'A', 'too long graded right'); }
  else if (p.strands && !p.options) { const back = [...p.key].reverse().join(''); for (const t of [p.key, p.key.toLowerCase(), [...p.key].join(' '), `5'-${p.key}-3'`, `3'-${back}-5'`]) if (!X.check(p, t).ok) bad(`"${t}" graded wrong`); no(back === p.key ? 'A' : back, 'backward graded right'); no(p.key.slice(1), 'too short graded right'); }
  else if (!p.options) { for (const t of [String(p.key), X.comma(p.key), `${p.key} ${p.unit}`]) if (!X.check(p, t).ok) bad(`"${t}" graded wrong`); for (const v of [p.key + 1, p.key * 2, p.key * 10]) no(String(v), `${v} graded right`); }
  if (!p.options) { for (const t of ['', '??']) if (!X.check(p, t).blank) bad('blank or text is graded'); for (const x of p.slips || []) no(String(x.v), 'a slip is graded right'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('gene-to-protein-lab');
  if (data.slug !== 'gene-to-protein-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"'); if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  for (const [c, a] of Object.entries(TABLE)) if (X.CODE[c] !== a) errs.push(`code table: ${c} is ${a}, not ${X.CODE[c]}`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value}/${p.sub} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before + 3) break;
    }
  }
  return errs;
}
