/* Social influence: its model (psychology/assets/tools/math/social-influence.js)
   and its validator (scripts/lib/appsych-tool-checks/social-influence.mjs).
   OWNED BY THIS TOOL ONLY (builder T4). The frame and registration; the
   shipped data passing (the published numbers checked against the papers,
   300 problems per context and type with every key recomputed); the same
   seed gives the same problem; planted mistakes are caught; and the
   science: conformity rises with a unanimous majority up to three and
   falls with one partner, obedience falls as the learner comes closer or
   the authority leaves, helping falls with more bystanders, and every
   classic study names its replication record. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/appsych-tool-checks/_shared.mjs';
import { check, recheck, TYPES } from '../lib/appsych-tool-checks/social-influence.mjs';
import { ROOT, loadMap } from '../lib/appsych-build.mjs';

const { M, model: D } = runtime('social-influence');
const data = JSON.parse(readFileSync(join(ROOT, 'psychology', 'data', 'tools', 'social-influence.json'), 'utf8'));
const ctx = id => data.contexts.find(c => c.id === id);

test('social-influence: registers, the page script parses, it is pre-registered, the frame is checked', () => {
  assert.ok(D && typeof D.generate === 'function' && !D.stub, 'ApPsychMath.socialInfluence is the real model');
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'psychology', 'assets', 'tools', 'social-influence.js'), 'utf8')));
  const pages = JSON.parse(readFileSync(join(ROOT, 'psychology', 'data', 'pages.json'), 'utf8'));
  const entry = pages.tools.find(t => t.slug === 'social-influence');
  assert.ok(entry && entry.studio === true, 'registered in pages.json on the Tool Studio');
  assert.equal(entry.topic, 'social-situations');
  assert.equal(entry.premium, 'tools');
  const map = { topicById: id => id === 'social-situations' ? { id } : null };
  const ok = { slug: 'social-influence', kind: 'simulator', topic: 'social-situations', intro: '<p>x</p>', howItWorks: '<p>x</p>', contexts: [{ id: 'c1', topic: 'social-situations', types: ['groups'] }] };
  assert.deepEqual(check(ok, map), []);
  assert.ok(check({ ...ok, slug: 'nope' }, map).some(e => /slug/.test(e)));
});

test('social-influence: the shipped data passes (published numbers, 300 problems per context and type)', () => {
  assert.deepEqual(check(data, loadMap()), []);
  assert.deepEqual([...new Set(data.contexts.flatMap(c => c.types))].sort(), [...TYPES].sort(), 'every problem type is offered');
});

test('social-influence: the same seed gives the same problem, for every type', () => {
  for (const c of data.contexts) for (const t of c.types) {
    const a = D.generate(M.rng(4242), c, t), b = D.generate(M.rng(4242), c, t);
    assert.equal(JSON.stringify(a), JSON.stringify(b), `${c.id} ${t}`);
  }
});

test('social-influence: planted mistakes are caught', () => {
  const flip = k => p => { const s = p.steps.find(x => x.key === k); s.correct = (s.correct + 1) % s.options.length; };
  const tries = [
    ['conformity', 'conformity', flip('concept'), /concept key/],
    ['conformity', 'conformity', flip('predict'), /predict key/],
    ['obedience', 'obedience', flip('study'), /study key/],
    ['bystanders', 'bystander', p => { p.steps.find(x => x.key === 'percent').cell.answer += 5; }, /percent key/],
    ['attribution', 'attribution', flip('concept'), /concept key/],
    ['attribution', 'attribution', flip('kind'), /kind key/],
    ['compliance', 'compliance', flip('why'), /mechanism key/],
    ['dissonance', 'dissonance', flip('predict'), /dissonance prediction key/],
    ['persuasion', 'persuasion', flip('last'), /lasting key/],
    ['groups', 'groups', p => { p.text = p.text.replace('Invented scenario. ', ''); }, /invented/]
  ];
  for (const [c, t, plant, re] of tries) {
    const p = D.generate(M.rng(11), ctx(c), t), errs = [];
    plant(p);
    recheck(p, ctx(c), 'planted', errs);
    assert.ok(errs.some(e => re.test(e)), `${t}: ${re} not caught (${errs.join('; ')})`);
  }
  // a scene filed under its twin is caught by the cue check
  const p = D.generate(M.rng(3), ctx('conformity'), 'conformity'), errs = [];
  p.given.cls = p.given.cls === 'normative' ? 'informational' : 'normative';
  recheck(p, ctx('conformity'), 'planted', errs);
  assert.ok(errs.length, 'a misfiled scene is caught');
  // a wrong published number in the model is caught by the frame check
  const saved = D.MILGRAM[0].pct; D.MILGRAM[0].pct = 75;
  try { assert.ok(check(data, loadMap()).some(e => /Milgram remote/.test(e))); } finally { D.MILGRAM[0].pct = saved; }
  const f = D.FEST.rating.one; D.FEST.rating.one = 2;
  try { assert.ok(check(data, loadMap()).some(e => /Festinger/.test(e))); } finally { D.FEST.rating.one = f; }
});

test('social-influence: each kind mixes look-alike concepts, and a pairing Milgram did not run is never drawn', () => {
  for (const [t, c, want] of [['conformity', 'conformity', ['normative', 'informational']], ['obedience', 'obedience', ['obedience', 'peer', 'foot']], ['bystander', 'bystanders', ['diffusion', 'calm']],
    ['groups', 'groups', ['facilEasy', 'facilHard', 'loafing', 'polarization', 'groupthink', 'deindividuation']], ['dissonance', 'dissonance', ['dissonance', 'confirmation', 'perseverance']], ['persuasion', 'persuasion', ['central', 'peripheral']]]) {
    const seen = new Set(); for (let s = 1; s <= 400; s++) seen.add(D.generate(M.rng(s), ctx(c), t).given.cls);
    assert.deepEqual([...seen].sort(), [...want].sort(), `${t} classes`);
  }
  assert.equal(D.milgramCond('touch', 'phone'), null);
  assert.equal(D.milgramCond('voice', 'phone'), 'phone');
  assert.equal(D.milgramCond('proximity', 'lab'), 'proximity');
});

test('social-influence: the model shows the published patterns', () => {
  assert.ok(D.aschPct(1) < D.aschPct(2) && D.aschPct(2) < D.aschPct(3), 'conformity rises from 1 to 3');
  assert.ok(Math.abs(D.aschPct(8) - D.aschPct(3)) < 5, 'and levels off after 3');
  assert.ok(D.aschPct(3, true) < D.aschPct(3) / 4, 'one partner cuts it sharply');
  assert.ok(D.aschPct(0) < 1, 'alone, almost no errors');
  const ob = id => D.byId(D.MILGRAM, id).pct;
  assert.ok(ob('remote') > ob('proximity') && ob('proximity') > ob('touch'), 'obedience falls as the learner comes closer');
  assert.ok(ob('phone') < ob('voice') && ob('peers') < ob('phone'), 'and when the authority leaves or peers refuse');
  assert.ok(D.DARLEY.beforeEnd[0] > D.DARLEY.beforeEnd[1] && D.DARLEY.beforeEnd[1] > D.DARLEY.beforeEnd[2], 'helping falls with more bystanders');
  assert.ok(D.FACIL.good[1] > D.FACIL.good[0] && D.FACIL.poor[1] < D.FACIL.poor[0], 'audiences help easy tasks and hurt hard ones');
  assert.ok(D.LOAF.effort[2] < D.LOAF.effort[1] && D.LOAF.effort[1] < D.LOAF.effort[0], 'effort falls in larger pooled groups');
});

test('social-influence: every classic study states its replication record; no em dashes', () => {
  assert.ok(D.CONF_STUDY.right.some(t => /Franzen and Mader \(2023\)/.test(t[1])));
  assert.ok(D.OBEY_STUDY.right.some(t => /Burger \(2009\)/.test(t[1])));
  assert.ok(D.BY_STUDY.right.some(t => /Philpot/.test(t[1])));
  assert.ok(D.FEST_STUDY.right.some(t => /\$1/.test(t[0])));
  const src = readFileSync(join(ROOT, 'psychology', 'assets', 'tools', 'social-influence.js'), 'utf8') + readFileSync(join(ROOT, 'psychology', 'assets', 'tools', 'math', 'social-influence.js'), 'utf8');
  for (const want of ['Franzen and Mader', 'Bond and Smith', 'Burger (2009)', 'Haslam and colleagues', 'Fischer and colleagues', 'Philpot and colleagues', 'Festinger and Carlsmith', 'Deutsch and Gerard']) assert.ok(src.includes(want), `cites ${want}`);
  assert.ok(!/—/.test(src), 'no em dash');
});

/* ---------------------------------------------------------------- review 2026-12-23 (M1, M3, M4, S1, S2, ally) */
const ABS = /\b(every|everyone|everything|never|always|no one|nobody|only|completely|exactly|entirely|fully|none|all|any|whatever|single)\b/i;
const CITE = /\([A-Z][^()]*\b(1[89]|20)\d{2}\)/;
const POOLS = { conformity: 'CONF_STUDY', obedience: 'OBEY_STUDY', bystander: 'BY_STUDY', dissonance: 'FEST_STUDY' };
const SEEDS = Number(process.env.SI_SEEDS || 3000);
const CTX = { conformity: 'conformity', obedience: 'obedience', bystander: 'bystanders', groups: 'groups', attribution: 'attribution', compliance: 'compliance', dissonance: 'dissonance', persuasion: 'persuasion' };

test('M1: research options carry no form signal (citation and absolute-word rates equal between keys and distractors, per pool)', () => {
  for (const name of Object.values(POOLS)) {
    const P = D[name], rate = (list, re) => list.filter(x => re.test(x[0])).length / list.length;
    for (const [re, what] of [[CITE, 'citation'], [ABS, 'absolute word']]) {
      const k = rate(P.right, re), w = rate(P.wrongs, re);
      assert.ok(Math.abs(k - w) <= 0.1, `${name}: ${what} in ${Math.round(100 * k)}% of keys and ${Math.round(100 * w)}% of distractors`);
    }
    for (const x of P.right.concat(P.wrongs)) assert.ok(x.length === 3 && x[1] && x[2], `${name}: every entry is [text, feedback, topic]`);
  }
  // and in the problems as shown: per kind, the same rates over the options actually drawn
  for (const [t, name] of Object.entries(POOLS)) {
    const c = { k: [0, 0, 0], w: [0, 0, 0] };
    for (let s = 1; s <= 600; s++) {
      const st = D.generate(M.rng(s), ctx(CTX[t]), t).steps.find(x => x.key === 'study');
      st.options.forEach((o, i) => { const b = i === st.correct ? c.k : c.w; b[0]++; if (CITE.test(o)) b[1]++; if (ABS.test(o)) b[2]++; });
      // a false finding on the key's own topic (its mirror) is never shown beside it
      const topic = D[name].right.find(x => x[0] === st.options[st.correct])[2];
      st.options.forEach((o, i) => { if (i !== st.correct) assert.notEqual(D[name].wrongs.find(x => x[0] === o)[2], topic, `${t}: the key's mirror is shown beside it`); });
    }
    assert.ok(Math.abs(c.k[1] / c.k[0] - c.w[1] / c.w[0]) <= 0.1 && Math.abs(c.k[2] / c.k[0] - c.w[2] / c.w[0]) <= 0.1, `${t}: shown citation or absolute rates differ`);
  }
});

test('M1: no option\'s verdict, template or form picks out the key (odd one out at most 40% of the time, every choice step)', () => {
  const feats = {
    'first word': o => o.replace(/<[^>]+>/g, '').split(/[\s,:]+/)[0].toLowerCase(),
    'absolute word': o => ABS.test(o), 'citation': o => CITE.test(o), 'number': o => /\d/.test(o), 'because': o => /\bbecause\b/i.test(o)
  };
  for (const t of D.TYPES) {
    const odd = {}, n = {};
    for (let s = 1; s <= 1200; s++) for (const st of D.generate(M.rng(s), ctx(CTX[t]), t).steps.filter(x => x.kind === 'choice')) {
      n[st.key] = (n[st.key] || 0) + 1;
      for (const [f, fn] of Object.entries(feats)) {
        const v = st.options.map(fn), others = v.filter((_, i) => i !== st.correct);
        // the key is the odd one out: every distractor shares one value and the key has another
        if (others.length >= 2 && others.every(x => x === others[0]) && v[st.correct] !== others[0]) { const k = st.key + ' / ' + f; odd[k] = (odd[k] || 0) + 1; }
      }
    }
    for (const [k, c] of Object.entries(odd)) assert.ok(c / n[k.split(' / ')[0]] <= 0.4, `${t} step ${k}: the key is the odd one out ${Math.round(100 * c / n[k.split(' / ')[0]])}% of the time`);
  }
});

test('M3: every drawn change is in its scene\'s list, and the lists are sane', () => {
  const CH = { conformity: { normative: ['partner', 'private', 'smaller', 'larger', 'friends'], informational: ['partner', 'clear', 'experts', 'harder'] },
    obedience: { obedience: ['phone', 'peers', 'peersObey', 'office'] }, bystander: { diffusion: ['alone', 'more', 'named'], calm: ['aloneMe', 'moreCalm', 'clear'] } };
  for (const [t, by] of Object.entries(CH)) for (const [cls, ids] of Object.entries(by)) {
    assert.equal(D.FIT[cls].length, D.BANK[cls].length, `${cls}: one list per scene`);
    D.FIT[cls].forEach((f, i) => { const k = Object.keys(f); assert.ok(k.length >= 1, `${cls} ${i}: no change fits`); k.forEach(id => assert.ok(ids.includes(id), `${cls} ${i}: unknown change ${id}`)); });
  }
  // no uniform anywhere, and never an order "by phone" or from an office for the guards, the lifeguard or the police
  const AUTH = D.BANK.obedience, inUniform = /security guard|flight attendant|drill sergeant|lifeguard|museum guard|police officer|white coat/;
  AUTH.forEach((t, i) => { if (inUniform.test(t)) { assert.ok(!('uniform' in D.FIT.obedience[i]), 'a uniform for an authority already in uniform'); if (!/white coat/.test(t)) assert.ok(!('phone' in D.FIT.obedience[i]) && !('office' in D.FIT.obedience[i]), `phone or office for "${t.slice(0, 40)}"`); } });
  // a shouted "Help!" only where there is a person in trouble; a red jacket never in a chat, a call or a post
  D.BANK.diffusion.forEach((t, i) => { if (/group chat|video call|neighborhood group/.test(t)) assert.ok(!/red jacket/.test(D.FIT.diffusion[i].named === 1 ? 'red jacket' : D.FIT.diffusion[i].named), 'a red jacket online'); });
  D.BANK.normative.forEach((t, i) => { if (/sneakers|laughing at a joke|start laughing|stay quiet in meetings/.test(t)) assert.ok(!(D.FIT.normative[i].private === 1 || D.FIT.normative[i].partner === 1 || D.FIT.normative[i].smaller === 1), 'a default answer-giving change in a scene with no answer'); });
  for (const t of ['conformity', 'obedience', 'bystander']) for (let s = 1; s <= SEEDS; s++) {
    const p = D.generate(M.rng(s), ctx(CTX[t]), t), g = p.given; if (!g.change) continue;
    const [cls, i] = g.scene.split(':'), fit = Object.keys(D.FIT[cls][+i]).map(k => ({ aloneMe: 'alone', moreCalm: 'more' }[k] || k));
    assert.ok(fit.includes(g.change), `${t} seed ${s}: change ${g.change} drawn for ${g.scene}`);
  }
});

test('M4: no "# feels #" slips, no name where a pronoun belongs, no leftover token (thousands of seeds)', () => {
  for (const cls of Object.keys(D.BANK)) D.BANK[cls].forEach((t, i) => assert.ok(!/(^|[^.!?;:,]\s)#\s+\w+\s+#(?![a-z])/.test(t) && !/#\s+(feels|thinks|knows|says|decides|believes|figures|guesses)\s+#(?![a-z])/.test(t), `${cls} ${i}: a bare name token where a pronoun belongs: ${t}`));
  const names = D.NAMES.map(n => n[0]);
  for (const t of D.TYPES) for (let s = 1; s <= SEEDS; s++) {
    const p = D.generate(M.rng(s), ctx(CTX[t]), t);
    const all = [p.text, ...p.solution, ...p.steps.flatMap(x => [x.label, ...(x.options || []), ...(x.why || [])])].join(' \n ').replace(/<[^>]+>/g, ' ');
    assert.ok(!/#|\{n2?\}/.test(all), `${t} seed ${s}: a leftover token`);
    for (const nm of names) assert.ok(!new RegExp(`\\b${nm}\\s+\\w+\\s+${nm}\\b`).test(all), `${t} seed ${s}: "${nm} … ${nm}" where a pronoun belongs`);
  }
});

test('S8: no fixed she or he where it could mean the named person', () => {
  for (const cls of Object.keys(D.BANK)) D.BANK[cls].forEach((t, i) => {
    if (!/#/.test(t)) return;
    const bare = t.replace(/"[^"]*"/g, '').match(/\b(she|he|her|him|his|hers|herself|himself)\b/gi);
    assert.ok(!bare, `${cls} ${i}: a fixed pronoun beside the named person: ${t}`);
  });
});

test('S1, S2: attribution and persuasion keys vary independently of the concept', () => {
  const kinds = new Set(), pairs = new Set(), sh = new Set();
  for (let s = 1; s <= 1200; s++) {
    const a = D.generate(M.rng(s), ctx('attribution'), 'attribution'); kinds.add(a.given.kind); pairs.add(a.given.cls + ':' + a.given.kind);
    const p = D.generate(M.rng(s), ctx('persuasion'), 'persuasion'); sh.add(p.given.cls + '>' + p.given.shift);
  }
  assert.deepEqual([...kinds].sort(), ['dispositional', 'situational'], 'step 1 keys both kinds');
  for (const want of ['actorObserver:situational', 'actorObserver:dispositional', 'selfServing:situational', 'selfServing:dispositional', 'situational:situational', 'fae:dispositional']) assert.ok(pairs.has(want), `attribution ${want}`);
  for (const want of ['central>central', 'central>peripheral', 'peripheral>central', 'peripheral>peripheral']) assert.ok(sh.has(want), `persuasion shift ${want}`);
});

test('Asch\'s ally is shown only from 6 people up', () => {
  assert.equal(D.ALLY_MIN, 6);
  for (const n of [1, 2, 3, 4]) assert.equal(D.aschPct(n, true), null, `ally at ${n}`);
  assert.equal(D.aschPct(8, true), D.ASCH.partner);
  assert.equal(D.aschPct(16, true), D.ASCH.partner);
});

/* ---------------------------------------------------------------- recheck 2026-12-23 (N1, peersObey, research lengths) */
test('N1: informational predict questions ask about relying on the others, never "go along"', () => {
  let inf = 0;
  for (let s = 1; s <= SEEDS; s++) {
    const p = D.generate(M.rng(s), ctx('conformity'), 'conformity'), pr = p.steps.find(x => x.key === 'predict');
    if (p.given.cls === 'informational') { inf++; assert.ok(!/go along/.test(pr.label) && /rely on what the others do\?$/.test(pr.label), `seed ${s}: ${pr.label}`); }
    else assert.ok(/to go along\?$/.test(pr.label), `seed ${s}: normative label`);
  }
  assert.ok(inf > 500);
});

test('peersObey: "This time" wording, and feedback that does not claim Milgram ran the reverse', () => {
  assert.ok(!/Unlike before/.test(JSON.stringify(D.FIT.obedience)));
  for (let s = 1; s <= SEEDS; s++) {
    const p = D.generate(M.rng(s), ctx('obedience'), 'obedience'); if (p.given.change !== 'peersObey') continue;
    const pr = p.steps.find(x => x.key === 'predict');
    assert.ok(/This time, \w+ sees/.test(pr.label) && /No study ran this exact case/.test(pr.why[pr.correct]) && !/reverse of Milgram/.test(pr.why.join(' ')), `seed ${s}`);
  }
});

test('research steps: the key is the unique shortest option under 30% of the time, and the 80% distractor never sits beside the 2023 replication', () => {
  for (const t of ['conformity', 'obedience', 'bystander', 'dissonance']) {
    let n = 0, sh = 0;
    for (let s = 1; s <= SEEDS; s++) {
      const st = D.generate(M.rng(s), ctx(CTX[t]), t).steps.find(x => x.key === 'study'), L = st.options.map(o => o.length), k = L[st.correct];
      n++; if (L.filter(x => x <= k).length === 1) sh++;
      if (t === 'conformity' && /2023 replication/.test(st.options[st.correct])) assert.ok(!st.options.some(o => /about 80% of answers/.test(o)), `seed ${s}`);
    }
    assert.ok(sh / n < 0.3, `${t}: the key is the unique shortest ${Math.round(100 * sh / n)}% of the time`);
  }
});
