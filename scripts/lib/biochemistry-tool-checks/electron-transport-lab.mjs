/* Validator for biochemistry/data/tools/electron-transport-lab.json (Electron Transport Lab), run by check-biochemistry-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here a different way.

   The second way is a separate solver: instead of the tool's bisection it walks the force in 0.05 mV steps and takes the first
   place where the protons coming back catch up with the protons pumped out, and it rebuilds the stoichiometry (H+ per pair, ATP
   per pair) from the course's table rather than from the model's own numbers. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object/, arr = x => JSON.parse(JSON.stringify(x)), near = (a, b, t) => Math.abs(a - b) <= t;

export const H = { I: 4, II: 0, III: 4, IV: 2 }, H_ATP = 4;
/* the course's table, worked by hand: protons out for each electron pair, and null where the chain is blocked */
export function hPerPair(st) {
  const a = st.add;
  if (st.fuel === 'nadh' && a.rotenone) return null;
  if (a.antimycin || a.cyanide) return null;
  return (st.fuel === 'nadh' ? H.I : H.II) + H.III + H.IV;
}
/* a second solver for the force: step along it until the return catches the pumping */
export function solve(st, X) {
  const h = hPerPair(st);
  if (h == null) return { dp: 0, pairs: 0, o2: 0, atp: 0 };
  let dp = 0;
  for (let v = 0; v <= 320; v += 0.05) { if (X.pumpAt(st, v) <= X.backAt(st, v)) { dp = v; break; } dp = v; }
  const pairs = X.pumpAt(st, dp) / h, hSyn = X.synAt(st, dp), atp = hSyn / H_ATP;
  return { dp, pairs, o2: pairs / 2, atp: atp < 5 ? 0 : atp, h };
}

export function recheck(p, w, errs, X, M) {
  const bad = m => errs.push(`${w}: ${m}`);
  p = arr(p);
  const texts = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.slips || []).map(x => x.why), ...(p.rows || []).map(r => r.join(' '))].join(' ');
  if (BAD.test(texts)) bad('a text prints NaN, undefined or Infinity');
  if (p.solution.length < 1 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad(`practice ${p.practice} or level ${p.level}`);
  if (!/[.?]$/.test(p.text.trim())) bad('the question does not end in a full stop or a question mark');

  if (p.options) {
    if (p.options.filter(o => o.key === p.answer).length !== 1) bad('the answer is not exactly one option');
    if (new Set(p.options.map(o => o.key)).size !== p.options.length) bad('two options share a key');
    if (!X.check(p, null).blank) bad('a blank answer is graded');
    for (const o of p.options) {
      const g = X.check(p, o.key);
      if (g.ok !== (o.key === p.answer)) bad(`option ${o.key} graded ${g.ok}`);
      if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('a wrong option gets no reason');
    }
  } else if (p.type !== 'make') {
    if (!(p.tol > 0)) bad('no tolerance');
    for (const [x, want] of [[p.key, true], [p.key + 0.7 * p.tol, true], [p.key + 1.6 * p.tol + 0.01, false], [p.key + 9 * p.tol + 3, false]]) {
      const g = X.check(p, String(x));
      if (g.ok !== want) bad(`${x} graded ${g.ok}, key ${p.key}`);
      if (!g.ok && (!g.why[0] || BAD.test(g.why.join()))) bad('no reason');
    }
    for (const s of p.slips || []) {
      if (near(s.value, p.key, p.tol)) bad(`the slip ${s.value} is within the tolerance of the key ${p.key}`);
      const g = X.check(p, String(s.value));
      if (g.ok || g.why[0] !== s.why) bad(`the slip ${s.value} is graded right or named wrong`);
    }
    if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('a blank or a word is graded');
  }

  // every number, solved again from the course's table and the second solver
  if (p.type === 'trace') {
    const segs = p.run.segs;
    if (p.trace.length !== segs.length) bad('the trace drawn and the run do not match');
    segs.forEach((s, i) => { if (!near(s.o2, p.trace[i].o2, 1e-9)) bad(`stretch ${i} drawn at ${p.trace[i].o2}, run ${s.o2}`); });
    if (p.ask === 'rate') { const s = segs[p.hide]; if (!near(p.key, s.o2, 1e-9)) bad(`key ${p.key}, the run's rate ${s.o2}`); }
    if (p.ask === 'rcr') { const r = segs[1].o2 / segs[0].o2; if (!near(p.key, r, 1e-9)) bad(`key ${p.key}, ratio ${r}`); if (!(r > 1.4)) bad(`a ratio of ${r} makes no question`); }
    if (p.ask === 'po') { const want = p.fuel === 'nadh' ? 2.5 : 1.5; if (!near(p.key, want, 1e-9)) bad(`key ${p.key}, the course's value ${want}`); }
    if (p.ask === 'which') { const best = segs.reduce((a, b) => (b.o2 > a.o2 ? b : a)); if ('ABCDEFG'[best.i] !== p.answer) bad('the fastest stretch is another one'); if (segs.filter(s => near(s.o2, best.o2, best.o2 * 0.08)).length > 1) bad('two stretches are nearly as fast'); }
  }
  if (p.type === 'poison') {
    const who = p.answer, st = p.state;
    if (!st.add[who]) bad('the answer was not what was added');
    // no other addition gives the same table
    const mine = JSON.stringify(p.rows);
    for (const a of X.ADDS) {
      if (a.id === who) continue;
      const alt = X.clone(p.state); Object.keys(alt.add).forEach(k => { alt.add[k] = false; }); alt.add[a.id] = true;
      const q = X.steady(alt), rows = [['O₂ use', X.fmt(q.o2)], ['ATP', X.fmt(q.atp)], ['force', Math.round(q.dp)], ['q', Math.round(q.red.q * 100)], ['c', Math.round(q.red.c * 100)]].join();
      const me = X.steady(st), mineRows = [['O₂ use', X.fmt(me.o2)], ['ATP', X.fmt(me.atp)], ['force', Math.round(me.dp)], ['q', Math.round(me.red.q * 100)], ['c', Math.round(me.red.c * 100)]].join();
      if (rows === mineRows) bad(`${a.id} gives the same readings as ${who}`);
    }
    if (!mine.includes('%')) bad('the table shows no carrier reading');
  }
  if (p.type === 'predict') {
    const A = solve(p.state, X), B = solve(p.after, X), key = { o2: [A.o2, B.o2], atp: [A.atp, B.atp], force: [A.dp, B.dp] }[p.ask];
    const want = key[1] <= (p.ask === 'atp' ? 0 : p.ask === 'o2' ? 0.5 : 1) ? 'stop' : key[1] > key[0] * 1.15 ? 'up' : key[1] < key[0] * 0.85 ? 'down' : 'same';
    if (want !== p.answer) bad(`${p.ask}: solved ${JSON.stringify(key)} gives ${want}, answer ${p.answer}`);
    if (p.ask === 'atp' && A.atp <= 0 && B.atp <= 0) bad('asks about ATP where there was none either way');
    for (const k of ['o2', 'atp', 'dp']) if (!near(p.before[k], k === 'dp' ? A.dp : A[k], 0.05)) bad(`the stated "before" ${k} is not the model's`);
  }
  if (p.type === 'count') {
    const f = /succinate|QH/.test(p.text) ? 'succinate' : 'nadh', h = f === 'nadh' ? 10 : 6, po = h / H_ATP;
    if (p.ask === 'hpair' && !near(p.key, h, 1e-9)) bad(`H per pair key ${p.key}, table ${h}`);
    if (p.ask === 'atppair' && !near(p.key, po, 1e-9)) bad(`ATP per pair key ${p.key}, table ${po}`);
    if (p.ask === 'natp') { const n = +(/^(\d+)/.exec(p.text) || [])[1]; if (!near(p.key, n * po, 1e-9)) bad(`${n} × ${po} is not ${p.key}`); }
    if (p.ask === 'ring') { const c = +(/ring of (\d+)/.exec(p.text) || [])[1]; if (!near(p.key, /cost at the synthase/.test(p.text) ? c / 3 : 3, 1e-9)) bad(`ring key ${p.key} for ${c}`); }
    if (p.ask === 'rateatp') { const o2n = +(/use (\d+) nmol/.exec(p.text) || [])[1]; if (!near(p.key, o2n * 2 * po, 1e-9)) bad(`rate key ${p.key}`); }
    if (p.ask === 'leak') { const pct = +(/^(\d+)%/.exec(p.text) || [])[1]; if (!near(p.key, po * (100 - pct) / 100, 1e-9)) bad(`leak key ${p.key}`); }
  }
  if (p.type === 'sides') {
    // the answers again, written here from the chapter and not from the tool's own list
    const want = [[/pump/, 'ims'], [/more acidic/, 'ims'], [/through ATP synthase/, 'in'], [/is negative/, 'matrix'], [/Where is ATP made/, 'matrix'],
      [/crosses the inner membrane/, 'h'], [/does Q carry/, 'mem'], [/cytochrome c sit/, 'ims'], [/uncoupler carries protons/, 'in']].filter(x => x[0].test(p.text));
    if (want.length !== 1) bad('the question is not one of the nine this type asks');
    else if (want[0][1] !== p.answer) bad(`answer ${p.answer}, the chapter says ${want[0][1]}`);
  }
  if (p.type === 'make') {
    const g = X.goalOf(p.goal);
    if (!g) { bad('unknown goal'); return; }
    if (!X.check(p, null).blank) bad('an empty chamber is graded');
    // the goal can be reached, and an untouched chamber does not reach it
    let reached = false;
    for (const st of everyChamber(X)) if (g.ok(X.steady(st), st)) reached = true;
    if (!reached) bad('no setting of the controls meets the goal');
    if (g.ok(X.steady(X.fresh('nadh')), X.fresh('nadh'))) bad('a fresh chamber already meets the goal');
  }
}
/* every chamber a student can set from the controls: two fuels, ADP or not, any set of the five additions */
export function everyChamber(X) {
  const out = [];
  for (const fuel of ['nadh', 'succinate']) for (const adp of [false, true]) for (let m = 0; m < 32; m++) {
    const st = X.fresh(fuel); st.adp = adp;
    X.ADDS.forEach((a, i) => { if (m >> i & 1) st.add[a.id] = true; });
    out.push(st);
  }
  return out;
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('electron-transport-lab');
  if (data.slug !== 'electron-transport-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);

  // the model itself: every chamber solved again, and the numbers the chapter gives
  for (const st of everyChamber(X)) {
    const q = X.steady(st), mine = solve(st, X), w = `${st.fuel}${st.adp ? '+ADP' : ''} ${X.added(st).map(a => a.id).join('+') || 'alone'}`;
    if (!near(q.dp, mine.dp, 0.6)) errs.push(`${w}: force ${q.dp}, solved again ${mine.dp}`);
    if (!near(q.o2, mine.o2, Math.max(0.4, mine.o2 * 0.02))) errs.push(`${w}: O₂ ${q.o2}, solved again ${mine.o2}`);
    if (!near(q.atp, mine.atp, Math.max(1, mine.atp * 0.03))) errs.push(`${w}: ATP ${q.atp}, solved again ${mine.atp}`);
    if (q.hPerPair !== (hPerPair(st) || 0)) errs.push(`${w}: H per pair ${q.hPerPair}, table ${hPerPair(st)}`);
    if (q.stop && q.o2 > 0) errs.push(`${w}: blocked and still using O₂`);
    if (BAD.test(X.chain(st).map(x => x.t).join(' '))) errs.push(`${w}: the cause line prints a bad number`);
  }
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs, X, M);
      if (errs.length > before) break;
    }
  }
  return errs;
}
