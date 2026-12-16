/* Validator for genetics/data/tools/chromosome-lab.json (Chromosome Lab), run by check-genetics-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here by other means
   than the model's: chromatids moved one by one for meiosis, a graph of joined regions cut and rejoined for a crossover,
   and a plain count of arms for a translocation. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const srt = a => [...a].sort().join(' ');
const arr = x => JSON.parse(JSON.stringify(x));

/* Meiosis, one chromatid at a time: eight threads, each told its pole twice. */
export function meiosis({ mi = [0, 0], mii = [0, 0, 0, 0], face = [0, 0], side = [0, 0], sideII = [0, 0, 0, 0] }) {
  const gam = [[], [], [], []], mid = [new Set(), new Set()];
  for (const h of [0, 1, 2, 3]) for (const sister of [0, 1]) {
    const pair = h < 2 ? 0 : 1, fromMother = h % 2 === 0;
    let first = fromMother ? face[pair] : 1 - face[pair];
    if (mi[pair]) first = side[pair];
    const second = mii[h] ? sideII[h] : sister;
    mid[first].add(h); gam[first * 2 + second].push(h);
  }
  return { mid: mid.map(s => [...s]), gam };
}
/* A crossover as cut and rejoin. Every region of both chromatids is a node; neighbors are joined. The join x to y is cut
   on both and x of one is joined to y of the other. What hangs together afterwards are the products. */
export function rejoin(conf, g) {
  const N = conf.seq.map((c, i) => `0:${c}`), turned = [...conf.seq.slice(0, conf.i0), ...conf.seq.slice(conf.i0, conf.i1 + 1).reverse(), ...conf.seq.slice(conf.i1 + 1)], I = turned.map(c => `1:${c}`);
  const adj = new Map([...N, ...I].map(k => [k, new Set()])), join = (a, b) => { adj.get(a).add(b); adj.get(b).add(a); }, cut = (a, b) => { adj.get(a).delete(b); adj.get(b).delete(a); };
  for (const s of [N, I]) for (let i = 1; i < s.length; i++) join(s[i - 1], s[i]);
  if (g + 1 < conf.seq.length) {
    const x = conf.seq[g], y = conf.seq[g + 1];
    if (!adj.get(`1:${x}`).has(`1:${y}`)) throw new Error('not neighbors on the inverted homolog');
    cut(`0:${x}`, `0:${y}`); cut(`1:${x}`, `1:${y}`); join(`0:${x}`, `1:${y}`); join(`1:${x}`, `0:${y}`);
  }
  const seen = new Set(), out = [];
  for (const k of adj.keys()) if (!seen.has(k) && adj.get(k).size === 1) {
    const path = [k]; seen.add(k);
    for (;;) { const n = [...adj.get(path.at(-1))].find(z => !seen.has(z)); if (!n) break; path.push(n); seen.add(n); }
    out.push(path.map(z => (z[2] === 'o' ? '○' : z[0] === '1' ? z.slice(2).toLowerCase() : z.slice(2))).join(' '));
  }
  return out;
}
export const canon = s => { const b = s.split(' ').reverse().join(' '); return s < b ? s : b; };
const verdict = (s, seq) => { const it = s.split(' ').map(x => x.toUpperCase()), cen = it.filter(x => x === '○').length; if (cen !== 1) return 'break'; return seq.every(x => x === 'o' || it.filter(y => y === x).length === 1) ? 'ok' : 'dup'; };
// every child with three copies that a mistake can give, from the gametes of a full meiosis with one pair
export function fits(mo, fa, kid) {
  const out = [];
  for (const who of ['mo', 'fa']) for (const div of [1, 2]) {
    const two = who === 'mo' ? mo : fa, one = who === 'mo' ? fa : mo; let hit = false;
    for (const bad of div === 1 ? [{ mi: [1, 0] }] : [{ mii: [1, 0, 0, 0] }, { mii: [0, 1, 0, 0] }]) for (const g of meiosis(bad).gam) {
      const a = g.filter(h => h < 2); if (a.length !== 2) continue;
      for (const x of one) if (srt([...a.map(h => two[h]), x]) === srt(kid)) hit = true;
    }
    if (hit) out.push(who + div);
  }
  return out;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('chromosome-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test(JSON.stringify([p.text, p.todo, p.solution, p.hints, (p.options || []).map(o => [o.t, o.why ?? ''])]).replace(/,null/g, ''))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 3 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (p.options) {
    if (new Set(p.options.map(o => o.key)).size !== p.options.length || new Set(p.options.map(o => o.t)).size !== p.options.length) bad('two options are the same');
    if (p.options.filter(o => o.key === p.answer).length !== 1) bad('the answer is not listed exactly once');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why) bad(`no reason for "${o.t}"`); }
  }
  if (p.type === 'lineup') {
    const can = new Set(meiosis({ face: p.face }).gam.map(srt)), right = p.options.filter(o => can.has(srt(o.hs)));
    if (right.length !== 1 || right[0].key !== p.answer) bad(`${right.length} options can be made`);
    if (p.options.length < 4) bad('fewer than 4 options');
  } else if (p.type === 'make') {
    // every one-mistake setting, every pole: which can hold the target?
    const right = [];
    for (let m = 0; m < 6; m++) {
      const s = { face: p.face, mi: [0, 0], mii: [0, 0, 0, 0] }; if (m < 2) s.mi[m] = 1; else s.mii[m - 2] = 1; let hit = false;
      for (let k = 0; k < 64; k++) if (meiosis({ ...s, side: [k & 1, (k >> 1) & 1], sideII: [2, 3, 4, 5].map(b => (k >> b) & 1) }).gam.some(g => srt(g) === srt(p.target))) hit = true;
      if (hit) right.push(m);
      const g = X.check(p, { mi: s.mi, mii: s.mii }); if (g.ok !== hit) bad(`mistake ${m} graded ${g.ok}`);
      if (g.ok && !meiosis(arr(g.sides)).gam.some(z => srt(z) === srt(p.target))) bad('the poles it plays do not give the target'); if (!g.ok && !g.why) bad('no reason');
    }
    if (right.length !== 1) bad(`${right.length} mistakes give the target`);
  } else if (p.type === 'origin') {
    const f = fits(p.mo, p.fa, p.kid);
    if (srt(f) !== srt(p.fits)) bad(`fits ${p.fits}, enumeration ${f}`);
    if (!f.length || p.answer !== (f.length === 1 ? f[0] : 'open')) bad(`answer ${p.answer}, enumeration ${f}`);
  } else if (p.type === 'strand' || p.type === 'fate') {
    const out = rejoin(p.conf, p.g), par = [p.conf.seq.map(x => (x === 'o' ? '○' : x)).join(' ')];
    if (out.length !== 2) bad(`${out.length} products`);
    if (p.type === 'strand') {
      const right = p.options.filter(o => out.map(canon).includes(canon(o.t)));
      if (right.length !== 1 || right[0].key !== p.answer) bad(`${right.length} options come out of the crossover (${out} | ${p.options.map(o => o.t)})`);
      if (p.options.length < 4) bad('fewer than 4 options'); if (p.options.some(o => canon(o.t) === canon(par[0]))) bad('a parental chromatid is offered');
    } else { const v = out.map(s => verdict(s, p.conf.seq)); if (v[0] !== v[1] || v[0] !== p.answer) bad(`answer ${p.answer}, traced ${v}`); }
  } else if (p.type === 'trans') {
    const parts = { N1: [0, 1], N2: [2, 3], T1: [0, 3], T2: [2, 1] }, letters = p.list.flatMap(k => parts[k].flatMap(a => p.conf.arms[a].filter(x => x !== 'o')));
    const all = p.conf.arms.flat().filter(x => x !== 'o'), twice = all.filter(x => letters.filter(y => y === x).length === 2), none = all.filter(x => !letters.includes(x));
    const key = twice.length ? `${[...twice].sort().join('')} twice, no ${[...none].sort().join('')}` : 'ok';
    if (key !== p.answer) bad(`answer ${p.answer}, counted ${key}`);
    if (p.options.length < 4) bad('fewer than 4 options');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('chromosome-lab');
  if (data.slug !== 'chromosome-lab') errs.push(`slug "${data.slug}" must be "chromosome-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Map((data.contexts || []).flatMap(c => (c.types || []).map(t => [t, c.topic])));
  for (const [t, topic] of have) if (!topicOk(topic, map)) errs.push(`type ${t}: unknown topic "${topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (have.has(t.value) && p.topic !== have.get(t.value)) errs.push(`${w}: topic ${p.topic} is not the data's`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
