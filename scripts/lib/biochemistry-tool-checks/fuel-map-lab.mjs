/* Validator for biochemistry/data/tools/fuel-map-lab.json (Fuel Map Lab), run by check-biochemistry-content.mjs.
   check(data, map) -> problems: the frame, the model solved a second way, the sources' own numbers, then 300 seeded
   problems of every type, each graded and re-solved here.

   The second way is a separate budget, written from the chapter and not from the tool's code: the brain's 120 g of
   glucose a day less the share the ketone bodies cover, plus the 45 g the obligate anaerobic tissues take, is the
   glucose that has to be supplied; what the liver and kidney give out has to equal it, and what is left of the day's
   energy has to come from fat. It is also checked against the papers the tool cites. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object/, near = (a, b, t) => Math.abs(a - b) <= t;

/* the chapter's own numbers, written out here by hand */
export const BRAIN_G = 120, OBLIGATE = 45, REST_KJ = 7000, KJ_GLUC = 17, KJ_FAT = 38, LIVER_FULL = 100;

/* a second budget for a resting body, from the chapter alone */
export function budget(X, t) {
  const kb = X.look(X.KB, t), other = t < X.MEAL_H ? 0 : 1.1 * Math.exp(-(t - X.MEAL_H) / 22);
  const brain = BRAIN_G / 24 * (1 - kb);
  const demand = brain + OBLIGATE / 24 + other;
  const fat = Math.max(0, REST_KJ / 24 - (brain + other) * KJ_GLUC) / KJ_FAT;   // g an hour
  return { kb, brain, other, demand, perDay: demand * 24, fat };
}

/* the production-weighted average of the share made new over a stretch of the fast */
export function windowShare(X, t0, t1) {
  let num = 0, den = 0;
  for (let t = t0; t < t1; t += 0.05) {
    const st = X.fresh(); st.t = t + 0.025;
    const q = X.at(st), prod = q.glycogenolysis + q.gng;
    if (prod <= 1e-9) continue;
    num += q.gng * 0.05; den += prod * 0.05;
  }
  return den ? num / den : 0;
}
/* the liver's glycogen integrated again here, at a tenth of the model's step and from the model's own rate rule */
export function glyAgain(X) {
  const STEP = 0.025, out = [X.LIVER_GLY0 * 0 + 70];
  let left = 70;
  for (let t = 0; t < 400; t += STEP) {
    const mid = t + STEP / 2;
    const rate = mid < X.MEAL_H ? -(X.MEAL_CARB * 0.25) / X.MEAL_H : X.glycoRate(mid, left, X.baseNeed(mid).total);
    left = Math.max(0, Math.min(X.LIVER_GLY0, left - rate * STEP));
    out.push(left);
  }
  return t => out[Math.max(0, Math.min(out.length - 1, Math.round(t / STEP)))];
}

export function recheck(p, w, errs, X, M) {
  const bad = m => errs.push(`${w}: ${m}`);
  const texts = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.slips || []).map(x => x.why), ...(p.rows || []).map(r => r.join(' '))].join(' ');
  if (BAD.test(texts)) bad('a text prints NaN, undefined or Infinity');
  if (POS_RE.test(texts)) bad('an explanation names an option by letter or position');
  if (p.solution.length < 1 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad(`practice ${p.practice} or level ${p.level}`);
  if (!/[.?]$/.test(p.text.trim())) bad('the question does not end in a full stop or a question mark');

  if (p.options) {
    if (p.options.filter(o => o.key === p.answer).length !== 1) bad('the answer is not exactly one option');
    if (new Set(p.options.map(o => o.key)).size !== p.options.length) bad('two options share a key');
    if (p.options.length < 2) bad('fewer than two options');
    if (!X.check(p, null).blank) bad('a blank answer is graded');
    for (const o of p.options) {
      const g = X.check(p, o.key);
      if (g.ok !== (o.key === p.answer)) bad(`option ${o.key} graded ${g.ok}`);
      if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('a wrong option gets no reason');
    }
  } else if (p.type !== 'make') {
    if (!(p.tol > 0)) bad('no tolerance');
    for (const [x, want] of [[p.key, true], [p.key + 0.7 * p.tol, true], [p.key + 1.7 * p.tol + 0.01, false], [p.key + 9 * p.tol + 3, false]]) {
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

  // every number, worked again here from the chapter's arithmetic
  if (p.type === 'budget') {
    const n = s => { const m = /(-?\d+(?:\.\d+)?)/.exec(s); return m ? +m[1] : NaN; };
    if (p.ask === 'spare') {
      const pct = n(/(\d+)% of that/.exec(p.text)[1]), need = n(/energy of (\d+) g/.exec(p.text)[1]);
      if (!near(p.key, pct / 100 * need / 0.6, 0.01)) bad(`spare key ${p.key}`);
    }
    if (p.ask === 'glycerol') {
      const fat = n(/burns (\d+) g of fat/.exec(p.text)[1]);
      if (!near(p.key, fat / 860 / 2 * 180, 1e-6)) bad(`glycerol key ${p.key}`);
    }
    if (p.ask === 'rq') {
      const o2 = +/uses ([\d.]+) L/.exec(p.text)[1], co2 = +/makes ([\d.]+) L/.exec(p.text)[1];
      if (!near(p.key, (co2 / o2 - 0.7) / 0.3 * 100, 0.01)) bad(`rq key ${p.key}`);
      if (p.key < -1 || p.key > 101) bad(`rq share ${p.key} is outside 0 to 100`);
    }
    if (p.ask === 'store') {
      const g = n(/holds (\d+) g/.exec(p.text)[1]), r = n(/out (\d+) g of glucose an hour/.exec(p.text)[1]);
      if (!near(p.key, g / r, 1e-9)) bad(`store key ${p.key}`);
    }
    if (p.ask === 'brain') {
      const pct = n(/covering (\d+)%/.exec(p.text)[1]);
      if (!near(p.key, 120 * (1 - pct / 100), 1e-6)) bad(`brain key ${p.key}`);
    }
    if (p.ask === 'av') {
      const rows = p.rows.map(r => r.join(' ')).join(' | ');
      if (!/mM in/.test(rows)) bad('the arteriovenous table has no readings');
    }
  }
  if (p.type === 'state') {
    const want = X.at(X.fromState(p.answer));
    const bhbRow = p.rows.filter(r => /Hydroxybutyrate/.test(r[0]))[0];
    if (!bhbRow || !bhbRow[1].includes(X.mM(want.bhb))) bad('the readings are not this state\u2019s');
    for (const s of X.STATES) {
      if (s.id === p.answer) continue;
      const q = X.at(X.fromState(s.id));
      if (near(q.bhb, want.bhb, 1e-9) && near(q.bg, want.bg, 1e-9) && near(q.lactate, want.lactate, 1e-9)) bad(`${s.id} reads the same as ${p.answer}`);
    }
  }
  if (p.type === 'switch') {
    const A = X.at(p.state), B = X.at(p.after), k = p.ask;
    const a = A[k], b = B[k];
    const stopped = (k === 'bhb' && b < 0.05) || (k === 'liverOut' && b < 0.05);
    const want = stopped ? 'stop' : Math.abs(a) < 0.001 ? (b > 0.001 ? 'up' : 'same') : b / a > 1.12 ? 'up' : b / a < 0.89 ? 'down' : 'same';
    if (want !== p.answer) bad(`${k}: ${a} to ${b} is "${want}", answer "${p.answer}"`);
    if (!p.state.off[p.sw] === false) bad('the switch is already off before');
    if (!p.after.off[p.sw]) bad('the switch is not off after');
    for (const key of ['bg', 'bhb', 'ffa', 'liverOut', 'liverGly']) if (!near(p.before[key], A[key], 1e-9)) bad(`the stated "before" ${key} is not the model's`);
  }
  if (p.type === 'enzyme') {
    // the rule, written out here: PKA puts phosphate on when insulin is low; phosphate switches releasing enzymes on
    const low = /not eaten|skips breakfast|dog barks/.test(p.text);
    const e = X.ENZ.filter(x => p.text.includes(x.name))[0];
    if (!e) { bad('the enzyme is not one of the six'); return; }
    if (p.ask === 'phos' && p.answer !== (low ? 'gain' : 'lose')) bad(`phosphate answer ${p.answer}`);
    if (p.ask === 'onoff') {
      const on = low === (e.job === 'release');
      if (p.answer !== (on ? 'on' : 'off')) bad(`on/off answer ${p.answer} for ${e.id}`);
    }
  }
  if (p.type === 'make') {
    const g = X.goalOf(p.goal);
    if (!g) { bad('unknown goal'); return; }
    if (!X.check(p, null).blank) bad('an empty body is graded');
    let reached = false;
    for (const st of someBodies(X)) if (g.ok(X.at(st), st)) { reached = true; break; }
    if (!reached) bad('no setting of the controls meets the goal');
    const fr = X.fresh();
    if (g.ok(X.at(fr), fr)) bad('a healthy body at twelve hours already meets the goal');
  }
}

/* a spread of bodies a student can set: the times the bar passes, each thing the body can do, and every set of switches */
export function someBodies(X) {
  const out = [];
  for (const t of [0, 1, 2, 4, 8, 12, 18, 24, 36, 48, 72, 120, 240, 504, 720, 960])
    for (const work of ['rest', 'sprint', 'run'])
      for (let m = 0; m < 64; m++) {
        const st = X.fresh(); st.t = t; st.work = work;
        X.SWITCH.forEach((s, i) => { if (m >> i & 1) st.off[s.id] = true; });
        out.push(st);
      }
  return out;
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('fuel-map-lab');
  if (!X) return ['the model BchMath.fuelMapLab did not load'];
  if (data.slug !== 'fuel-map-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);

  // 1. the budget, solved a second way, at every hour the bar can reach
  for (let i = 0; i <= 120; i++) {
    const t = i <= 60 ? 24 * (i / 60) : 24 * Math.pow(960 / 24, (i - 60) / 60);
    const st = X.fresh(); st.t = t;
    const q = X.at(st), b = budget(X, t), w = `t=${t.toFixed(1)} h`;
    if (!near(q.kb, b.kb, 1e-9)) errs.push(`${w}: ketone share ${q.kb}, worked again ${b.kb}`);
    if (!near(q.demand, b.demand, 0.02)) errs.push(`${w}: glucose needed ${q.demand}, worked again ${b.demand}`);
    if (!near(q.fatH, b.fat * (t < X.MEAL_H ? 0.25 : 1), 0.05)) errs.push(`${w}: fat burned ${q.fatH}, worked again ${b.fat}`);
    const supply = q.gut + q.glycogenolysis + q.gng;
    if (t >= X.MEAL_H && !near(supply, q.demand, 0.03)) errs.push(`${w}: supply ${supply} does not meet the need ${q.demand}`);
    if (!near(q.liverOut, q.glycogenolysis + q.gngLiver, 1e-9)) errs.push(`${w}: the liver's output is not its glycogen plus its share of gluconeogenesis`);
    if (!near(q.gng, q.gngLiver + q.gngKidney, 1e-9)) errs.push(`${w}: gluconeogenesis is not the liver's plus the kidney's`);
    if (q.gap > 0.001) errs.push(`${w}: a healthy body falls short of glucose`);
    if (q.liverGly < -0.01 || q.liverGly > LIVER_FULL + 0.01) errs.push(`${w}: liver glycogen ${q.liverGly} g`);
    if (q.bg < 3 || q.bg > 8.2) errs.push(`${w}: blood glucose ${q.bg} mM is outside what a healthy body does`);
    // the picture cannot disagree with the numbers
    const outKet = q.flows.filter(f => f.org === 'liver' && f.fuel === 'ketone' && f.dir === 'out').reduce((s, f) => s + f.v, 0);
    const inKet = q.flows.filter(f => f.fuel === 'ketone' && f.dir === 'in').reduce((s, f) => s + f.v, 0);
    if (outKet < inKet - 1e-6) errs.push(`${w}: more ketone bodies are taken in than the liver sends out`);
    if (outKet > 0 && !q.keto) errs.push(`${w}: ketone bodies flow with ketogenesis off`);
    const lv = q.flows.filter(f => f.org === 'liver' && f.fuel === 'glucose' && f.dir === 'out')[0];
    if (t >= X.MEAL_H && (!lv || !near(lv.v, q.liverOut, 1e-9))) errs.push(`${w}: the drawn liver arrow is not the liver's output`);
    if (BAD.test(X.chain(st).map(x => x.t).join(' '))) errs.push(`${w}: the cause line prints a bad number`);
  }

  // 2. the numbers the sources give
  {
    const st = X.fresh(); st.t = 38 * 24; const q = X.at(st);
    if (!(q.perDay > 70 && q.perDay < 100)) errs.push(`at 5 to 6 weeks the body makes ${q.perDay.toFixed(0)} g of glucose a day; Owen 1969 measured about 86`);
    const kidShare = q.gngKidney / q.gng;
    if (!(kidShare > 0.4 && kidShare < 0.56)) errs.push(`at 5 to 6 weeks the kidney makes ${(kidShare * 100).toFixed(0)}%; Owen 1969 measured about half`);
    if (!(q.kb >= 0.6)) errs.push(`at 5 to 6 weeks ketone bodies give the brain ${(q.kb * 100).toFixed(0)}%; Owen 1967 found them its main fuel`);
  }
  for (const [t, want, tol, who] of [[36, 0.62, 0.05, 'Andriessen 2023'], [60, 2.24, 0.1, 'Andriessen 2023'], [72, 3.0, 0.1, 'Bak 2018 (lean)']]) {
    const st = X.fresh(); st.t = t;
    if (!near(X.at(st).bhb, want, tol)) errs.push(`beta-hydroxybutyrate at ${t} h is ${X.at(st).bhb}, ${who} measured ${want} mM`);
  }
  /* Rothman 1991 reports an average for each stretch, not a value reached at its end, so the check is the average of
     the tool's own share over each stretch, weighted by the glucose it is making at each hour. */
  for (const [t0, t1, want] of [[0, 22, 0.64], [22, 36, 0.82], [36, 54, 0.96]]) {
    const got = windowShare(X, t0, t1);
    if (!near(got, want, 0.015)) errs.push(`over ${t0} to ${t1} h the tool makes ${(got * 100).toFixed(1)}% of its glucose new; Rothman 1991 measured ${want * 100}%`);
  }
  {
    /* What the fitted share does to the store, integrated here a second time at a tenth of the model's step: it
       carries most of the blood's glucose through the first day, then runs down over the next few days, which is what
       Rothman still measured in the liver at 68 h. */
    const mine = glyAgain(X);
    for (const t of [12, 24, 36, 54, 72]) if (!near(mine(t), X.liverGlycogen(t), 0.6)) errs.push(`liver glycogen at ${t} h is ${X.liverGlycogen(t).toFixed(1)} g, integrated again ${mine(t).toFixed(1)} g`);
    const g24 = X.liverGlycogen(24), g72 = X.liverGlycogen(72), g168 = X.liverGlycogen(168);
    if (!(g24 > 20 && g24 < 45)) errs.push(`after a day the liver holds ${g24.toFixed(0)} g of glycogen`);
    if (!(g72 > 2 && g72 < 20)) errs.push(`after three days the liver holds ${g72.toFixed(0)} g of glycogen`);
    if (!(g168 < 1)) errs.push(`after a week the liver still holds ${g168.toFixed(1)} g of glycogen`);
    // and it does its work in the first day: most of what glycogenolysis ever gives out is given out by then
    let all = 0, day = 0;
    for (let t = 0; t < 336; t += 0.1) { const st = X.fresh(); st.t = t + 0.05; const r = X.at(st).glycogenolysis * 0.1; all += r; if (t < 24) day += r; }
    if (!(day / all > 0.6)) errs.push(`only ${(day / all * 100).toFixed(0)}% of the glycogen is given out in the first day`);
    if (!near(X.liverGlycogen(0), 70, 0.01)) errs.push('the liver does not start where the model says');
  }

  // 3. every switch does what the chapter says, and nothing is left printing a bad number
  for (const st of someBodies(X)) {
    const q = X.at(st), w = `t=${st.t} ${st.work}${X.anyOff(st).map(a => ' -' + a.id).join('')}`;
    if (!(q.bg > 0.5 && q.bg < 25)) errs.push(`${w}: blood glucose ${q.bg}`);
    if (q.bhb < 0 || q.bhb > 14) errs.push(`${w}: ketone bodies ${q.bhb} mM`);
    if ((st.off.hmg || st.off.cpt1 || st.off.lipase) && q.bhb > 0.05) errs.push(`${w}: ketone bodies are still made`);
    if (st.off.lipase && q.flows.some(f => f.fuel === 'fatty acid')) errs.push(`${w}: fatty acids still flow with the lipase off`);
    if (st.off.phos && st.t > 8 && q.liverGly < 60) errs.push(`${w}: glycogen left the liver with phosphorylase off`);
    for (const f of q.flows) if (!(f.v > 0) || !isFinite(f.v)) errs.push(`${w}: a drawn flow has no size`);
    if (BAD.test(X.chain(st).map(x => x.t).join(' '))) errs.push(`${w}: the cause line prints a bad number`);
  }

  // 4. the problems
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
  // enough different problems of each kind, so it feels endless
  for (const t of X.TYPES) {
    const seen = new Set();
    for (let i = 1; i <= 160; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value);
      seen.add([p.text, p.answer || p.key, (p.rows || []).join(';')].join('|'));
    }
    const floor = t.value === 'make' ? 7 : t.value === 'enzyme' ? 12 : t.value === 'organ' ? 14 : t.value === 'state' ? 6 : 20;
    if (seen.size < floor) errs.push(`only ${seen.size} different "${t.label}" questions in 160 seeds (want ${floor})`);
  }
  return errs;
}
