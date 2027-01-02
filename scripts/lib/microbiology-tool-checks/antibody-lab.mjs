/* Validator for microbiology/data/tools/antibody-lab.json (Antibody Lab), run by check-microbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here with
   separate code, and the whole response model stepped again with its own RK4 solver, so the tool's own stepper is
   never trusted. modelErrs() also checks the model against the sourced numbers in the tool's "?" sheet. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/, arr = x => JSON.parse(JSON.stringify(x));

/* The same system again, by RK4 at a quarter of the tool's step, with the exposure jumps applied by hand. */
export function solve(o, times, h = 0.005) {
  const { model: X } = runtime('antibody-lab'), P = X.P, ex = X.exposuresOf(o);
  let y = new Array(10).fill(0), t = 0;
  const fired = ex.map(() => false), out = [];
  const der = (tt, yy) => X.der(tt, yy, ex);
  const add = (a, b, k) => a.map((v, i) => v + b[i] * k);
  const fire = () => {
    for (let j = 0; j < ex.length; j++) if (!fired[j] && t >= ex[j].t - 1e-9) {
      fired[j] = true;
      const mt = ex[j].match, supp = 1 / (1 + mt * (y[7] + y[8]) / P.Asupp);
      y[0] += ex[j].dose; y[1] += P.Bn0 * supp; y[2] += mt * y[6]; y[9] = y[7] + y[8];
    }
  };
  const stops = [...new Set([...times, ...ex.map(e => e.t)])].sort((a, b) => a - b);
  fire();
  for (const T of stops) {
    while (t < T - 1e-12) {
      const k = Math.min(h, T - t);
      const A = der(t, y), B = der(t + k / 2, add(y, A, k / 2)), C = der(t + k / 2, add(y, B, k / 2)), D = der(t + k, add(y, C, k));
      y = y.map((v, i) => v + k / 6 * (A[i] + 2 * B[i] + 2 * C[i] + D[i])); t += k;
    }
    fire();
    if (times.includes(T)) out.push({ t: T, A: y[0], Mem: y[6], Gm: y[7], Gg: y[8] });
  }
  return out;
}

/* Every number the "?" sheet promises, checked against the model as the page runs it. */
export function modelErrs() {
  const { model: X } = runtime('antibody-lab'), errs = [], say = m => errs.push(m);
  const titer = X.titer, day = (r, k, v, t0) => X.firstDay(r, k, v, t0);

  // 1. the model against a separate solver
  for (const o of [{ T: 220, first: 0 }, { T: 320, first: 0, second: 120, match: 1 },
    { T: 320, first: 0, second: 90, match: 0.4 }, { T: 320, first: 0, firstKind: 'vaccine', second: 150 },
    { T: 320, first: 0, second: 200, match: 0 }]) {
    const times = [5, 10, 18, 30, 60, 100, 140, 160, 200, 300].filter(t => t <= o.T);
    const want = solve(o, times), r = X.run(o);
    for (const w of want) {
      const g = X.at(r, w.t);
      for (const k of ['Gm', 'Gg', 'A']) {
        const a = g[k], b = w[k];
        if (Math.max(a, b) > 0.5 && Math.abs(Math.log10(Math.max(a, 1e-12) / Math.max(b, 1e-12))) > 0.01)
          say(`${JSON.stringify(o)} ${k} at ${w.t} d: ${a.toExponential(3)}, the solver gives ${b.toExponential(3)}`);
      }
    }
  }

  // 2. a first meeting, against the CDC timings in the "?" sheet
  const p = X.run({ T: 220, first: 0 });
  const mD = day(p, 'Gm', 1, 0), gD = day(p, 'Gg', 1, 0);
  const pM = X.peak(p, 'Gm', 0, 220), pG = X.peak(p, 'Gg', 0, 220);
  let gone = null; for (let t = pM.t; t < 220; t += 0.1) if (X.at(p, t).Gm < 1) { gone = t; break; }
  if (!(mD >= 3 && mD <= 8)) say(`IgM is first found on day ${mD}: a first response should show IgM in the first week`);
  if (!(gD >= 7 && gD <= 12)) say(`IgG is first found on day ${gD}: CDC gives 7 to 10 days after symptoms start`);
  if (!(gD > mD)) say('IgG must appear after IgM in a first meeting');
  if (!(pM.t >= 7 && pM.t <= 14)) say(`IgM peaks on day ${pM.t.toFixed(1)}: it should peak in the first two weeks`);
  if (!(pG.t >= 13 && pG.t <= 25)) say(`IgG peaks on day ${pG.t.toFixed(1)}: it should peak around two to three weeks`);
  if (!(gone != null && gone >= 35 && gone <= 60)) say(`IgM is gone by day ${gone}: CDC gives 6 to 8 weeks`);
  if (!(titer(pG.v) >= 40 && titer(pG.v) <= 640)) say(`the first IgG peak is ${titer(pG.v)}: it should sit in the middle of the scale`);
  const plat = X.at(p, 180).Gg;
  if (!(plat > 0 && plat < pG.v / 4)) say('after a first meeting a plateau well below the peak should be left behind');
  if (!(X.at(p, 400 * 0 + 219).Gg > 0)) say('the plateau must still be there at the end of the run');
  if (!(X.illDays(p, 0, 60) >= 1 && X.illDays(p, 0, 60) <= 10)) say(`a first infection is an illness for ${X.illDays(p, 0, 60).toFixed(1)} days`);

  // 3. a second meeting with the same antigen: faster, larger, mostly IgG
  const s = X.run({ T: 320, first: 0, second: 120, match: 1 });
  const base = X.at(s, 120).Gg, p2 = X.peak(s, 'Gg', 120, 320), ff = day(s, 'Gg', base * 4, 120);
  const fold = p2.v / pG.v;
  if (!(ff != null && ff - 120 <= 7)) say(`the second response takes ${ff == null ? 'forever' : (ff - 120).toFixed(1)} days to rise fourfold: an anamnestic response is fourfold by day 7`);
  if (!(ff - 120 >= 2)) say('even a memory response needs a day or two: it cannot rise fourfold at once');
  if (!(fold >= 10 && fold <= 100)) say(`the second peak is ${fold.toFixed(1)} times the first: the course gives 10 to 100 times`);
  if (!(p2.t - 120 < pG.t)) say('the second response must peak sooner after its exposure than the first did');
  const m2 = X.peak(s, 'Gm', 120, 320).v;
  if (!(m2 < pM.v / 2)) say('the second meeting should make far less IgM than the first');
  if (!(p2.v > m2 * 8)) say('the second response must be mostly IgG');
  if (!(X.illDays(s, 120, 200) === 0)) say('a second meeting with the same antigen should not become an illness');
  if (!(X.at(s, 200).mem > X.at(p, 200).mem * 1.5)) say('a second meeting must leave more memory, not less');

  // 4. a strain that only partly matches sits between the two, and one that matches nothing is a first meeting again
  const half = X.run({ T: 320, first: 0, second: 120, match: 0.5 }), none = X.run({ T: 320, first: 0, second: 120, match: 0 });
  const pH = X.peak(half, 'Gg', 120, 320).v, pN = X.peak(none, 'Gg', 120, 320).v;
  if (!(pH < p2.v && pH > pN)) say('a half-matching strain must land between a repeat and a first meeting');
  if (!(X.firstDay(half, 'Gg', X.at(half, 120).Gg * 4, 120) > ff)) say('a half-matching strain must be slower than a full repeat');
  if (!(X.illDays(none, 120, 220) >= 1)) say('a strain that shares nothing must be able to make someone ill again');
  if (!(X.illDays(half, 120, 220) < X.illDays(none, 120, 220))) say('a half-matching strain must do less than a strain that matches nothing');
  if (!(X.peak(none, 'Gm', 120, 320).v > m2)) say('a strain that shares nothing must bring IgM back');

  // 5. a vaccine: the same memory, no illness
  const v = X.run({ T: 320, first: 0, firstKind: 'vaccine', second: 150 });
  if (!(X.illDays(v, 0, 100) === 0)) say('a vaccine must not make anyone ill in this model');
  if (!(X.illDays(v, 150, 260) === 0)) say('a vaccinated person meeting the microbe should not become ill here');
  if (!(X.peak(v, 'Gg', 150, 320).v > pG.v * 8)) say('after a vaccine the real microbe must give a full second response');
  if (!(X.at(v, 149).mem > 100)) say('a vaccine must leave memory cells behind');
  const unv = X.run({ T: 320, first: 150 });
  if (!(X.illDays(unv, 150, 260) > X.illDays(v, 150, 260))) say('an unvaccinated person must be ill for longer than a vaccinated one');

  // 6. the reported titer ladder
  for (const [u, t] of [[0.5, 0], [1, 10], [1.9, 10], [2, 20], [3.9, 20], [4, 40], [1024, 10240]])
    if (titer(u) !== t) say(`titer(${u}) is ${titer(u)}, by hand ${t}`);
  return errs;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('antibody-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  const text = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => `${o.t} ${o.why || ''}`)].join(' ');
  if (BAD.test(text)) bad('a text prints NaN, undefined or null');
  if (POS_RE.test(text)) bad('a text names an option by its place');
  if (/[\u2013\u2014]/.test(text)) bad('a dash in a text');
  if (p.solution.length < 3 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (!X.grade(p, null).blank) bad('no answer is graded');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (p.options.filter(o => o.ok).length !== 1 || p.options.find(o => o.ok).id !== p.answer) bad('not one right option');
    for (const o of p.options) { const g = X.grade(p, o.id); if (g.ok !== (o.id === p.answer) || (!g.ok && !g.why[0])) bad(`${o.id} graded ${g.ok}`); }
  } else {
    if (!(p.key > 0)) bad('a typed question with no answer');
    if (!X.grade(p, { v: p.key }).ok) bad('its own answer is graded wrong');
    if (X.grade(p, { v: p.key * 3 }).ok) bad('three times the answer is graded right');
  }
  const right = p.options ? p.options.find(o => o.ok).t : null;
  if (p.type === 'firstrepeat') {
    // the two samples must really fit the answer: work out what they show with separate code
    const recent = p.igm > 0, rise = p.g1 > 0 && p.g2 >= p.g1 * 4, any = p.g1 > 0 || p.g2 > 0 || p.igm > 0;
    const want = !any ? 'none' : recent ? 'first' : rise ? 'repeat' : 'old';
    if (want !== p.kind) bad(`IgM ${p.igm}, IgG ${p.g1} then ${p.g2} reads as "${want}", the key says "${p.kind}"`);
    const words = { first: /first meeting/, repeat: /repeat meeting/, old: /long ago/, none: /No meeting/ };
    if (!words[p.kind].test(right)) bad(`the right option does not say "${p.kind}": ${right}`);
    if (p.kind === 'first' && !(p.igm > p.g1)) bad('a first meeting should show more IgM than IgG at this point');
    if (p.kind === 'repeat' && p.igm > 0) bad('a repeat meeting here must have no IgM');
    if (p.kind === 'old' && p.g1 !== p.g2) bad('an old meeting must give the same IgG in both samples');
  } else if (p.type === 'howlong') {
    const want = p.igm === 0 ? 'years' : p.igm >= p.igg ? 'week' : 'month';
    if (want !== p.kind) bad(`IgM ${p.igm} with IgG ${p.igg} reads as "${want}", the key says "${p.kind}"`);
    const words = { week: /last week or two/, month: /month or two/, years: /^Years ago/ };
    if (!words[p.kind].test(right)) bad(`the right option does not fit "${p.kind}": ${right}`);
  } else if (p.type === 'fourfold') {
    const key = p.b / p.a;
    if (Math.abs(key - p.key) > 1e-9) bad(`key ${p.key}, by hand ${key}`);
    if (Math.abs(Math.log2(key) - p.steps) > 1e-9) bad(`${p.steps} steps on the ladder should be ${Math.pow(2, p.steps)} times, not ${key}`);
    if ((key >= 4) !== /is a real rise/.test(p.solution[2])) bad(`a rise of ${key} times is called the wrong way round`);
    if (X.grade(p, { v: p.b - p.a }).ok && p.b - p.a !== key) bad('the difference is graded as right');
  } else if (p.type === 'readcurve') {
    // redraw the very flask the question describes and read the same numbers off it
    const r = X.run({ T: 220, first: 0, second: p.second, match: 1 });
    const q1 = X.peak(r, 'Gg', 0, p.second - 1), q2 = X.peak(r, 'Gg', p.second, 220);
    if (Math.abs(q1.v - p.p1.v) > 1e-6 || Math.abs(q2.v - p.p2.v) > 1e-6) bad('the question does not describe the picture the page draws');
    if (p.ask === 'day' && p.key !== p.second) bad('the key is not the day of the second meeting');
    if (p.ask === 'fold') {
      const key = X.titer(q2.v) / X.titer(q1.v);
      if (Math.abs(key - p.key) > 1e-9) bad(`key ${p.key}, by hand ${key}`);
      if (!(key >= 8 && key <= 100)) bad(`the two peaks differ by ${key} times, which is outside what the tool teaches`);
    }
    if (p.ask === 'class' && right !== 'IgG') bad('the class of a second response is IgG');
    if (p.ask === 'lag' && !/within about a week/i.test(right)) bad('the fourfold rise of a second response comes within a week');
    if (p.ask === 'lag' && !(p.riseDay != null && p.riseDay <= 7)) bad(`the picture takes ${p.riseDay} days to rise fourfold`);
  } else if (p.type === 'newstrain') {
    if (p.ask === 'epitope') {
      const key = p.keep / p.n;
      if (Math.abs(key - p.key) > 1e-12) bad(`key ${p.key}, by hand ${key}`);
      if (!(p.keep >= 1 && p.keep < p.n)) bad('a part-matching strain must keep some patches and lose some');
    } else if (p.ask === 'remade') {
      if (!/patches/.test(right)) bad('the right option must be about the patches changing');
    } else {
      const words = { all: /as a second meeting does/, some: /not as high as a repeat/, none: /like a first meeting/ };
      if (!words[p.share].test(right)) bad(`the right option does not fit a share of "${p.share}": ${right}`);
    }
  } else if (p.type === 'class') {
    if (right !== p.cls) bad(`the right option is ${right}, the key says ${p.cls}`);
    if (!['IgM', 'IgG', 'IgA', 'IgE', 'IgD'].includes(p.cls)) bad(`${p.cls} is not one of the five classes`);
  } else if (p.type === 'clone') {
    const rounds = Math.round(p.days * 24 / p.hours), end = p.n0 * Math.pow(2, rounds);
    if (rounds !== p.rounds || end !== p.end) bad(`by hand ${rounds} rounds to ${end} cells, the question says ${p.rounds} and ${p.end}`);
    const key = { cells: end, start: p.n0, rounds: rounds }[p.ask];
    if (key !== p.key) bad(`key ${p.key}, by hand ${key}`);
    if (!(p.end > p.n0)) bad('a clone must be larger than what it grew from');
  } else if (p.type === 'vaccine') {
    if (p.ask === 'passive' && !/leaves no memory/.test(right)) bad('borrowed antibody leaves no memory');
    if (p.ask === 'booster' && !/memory cells are still there/.test(right)) bad('the booster answer must be about the memory outlasting the antibody');
    if (p.ask === 'timing' && !/week or more/.test(right)) bad('the timing answer must be about the week a first response takes');
  }
  // nothing anywhere may read as advice about taking a medicine or a vaccine
  if (/\b(you should|get vaccinated|talk to your doctor about|take your|ask for a booster)\b/i.test(text)) bad('a text gives health advice');
}

export function check(data, map) {
  const errs = modelErrs(), { M, model: X } = runtime('antibody-lab');
  if (data.slug !== 'antibody-lab') errs.push(`slug "${data.slug}" must be "antibody-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (/\b(you should|get vaccinated|talk to your doctor|take your)\b/i.test(data.intro + data.howItWorks)) errs.push('the data file gives health advice');
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
