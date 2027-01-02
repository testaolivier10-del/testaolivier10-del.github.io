/* assets/premium.js — the free/premium split, its launch switch and the
   pre-launch waitlist.

   What is worth pinning down is the contract with the database, the promise
   the card makes, and that nothing locks before launch. join_waitlist()
   in scripts/sql/schema.sql rejects a course it does not know, so a course
   added to COURSES and not to the SQL would show a card whose every sign-up
   fails at the far end. And once someone has joined, the card has to become a
   receipt and stay one, or it turns into nagging after every session. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createBrowser } from './harness.mjs';

function fresh() {
  const b = createBrowser();
  b.load('assets/premium.js');
  return { b, premium: b.window.LevlPremium, hooks: b.hooks.premium };
}

test('every course with a card is one the database accepts', () => {
  const { premium, hooks } = fresh();
  const sql = readFileSync('scripts/sql/schema.sql', 'utf8');
  const fn = sql.slice(sql.indexOf('function public.join_waitlist'));
  const clause = fn.match(/p_course not in \(([^)]+)\)/);
  assert.ok(clause, 'join_waitlist() no longer validates the course');
  const accepted = [...clause[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
  const offered = Object.keys(premium.COURSES).sort();
  assert.deepEqual(JSON.parse(JSON.stringify(offered)), accepted);
});

test('every course states both sides of the split', () => {
  const { premium, hooks } = fresh();
  for (const [key, c] of Object.entries(premium.COURSES)) {
    assert.ok(c.name, `${key} has no name`);
    assert.ok(c.free.length >= 3, `${key} lists too little that stays free`);
    assert.ok(c.premium.length >= 3, `${key} lists too little in Premium`);
  }
});

test('the card asks until someone joins, then becomes a receipt', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(false); // the waitlist card is the pre-launch state
  const before = premium.card('nremt', 'results');
  assert.ok(before.includes('data-premium-open="nremt"'));
  assert.ok(before.includes('data-premium-source="results"'));
  assert.ok(before.includes('Coming soon'), 'the card must not read as a live checkout');
  hooks.markJoined('nremt');
  const after = premium.card('nremt', 'results');
  assert.ok(!after.includes('data-premium-open'), 'a joined card still asks');
  assert.ok(after.includes('on the Premium list'));
});

test('every course shows its lowest price on the card', () => {
  const { premium, hooks } = fresh();
  for (const [key, c] of Object.entries(premium.COURSES)) {
    const low = Math.min(...c.passes.map((p) => p.price));
    assert.ok(premium.card(key, 'x').includes('$' + low), `${key} card hides its price`);
  }
});

test('joining one course does not join the other', () => {
  const { premium, hooks } = fresh();
  hooks.markJoined('nremt');
  assert.equal(hooks.joined('ochem'), false);
  assert.ok(premium.card('ochem', 'summary').includes('data-premium-open="ochem"'));
});

test('an unknown course renders nothing rather than a broken card', () => {
  const { premium, hooks } = fresh();
  assert.equal(premium.card('biology', 'x'), '');
});

test('email check turns away the obvious and nothing else', () => {
  const { premium, hooks } = fresh();
  for (const ok of ['a@b.co', 'first.last+tag@school.edu', 'x@sub.domain.org']) {
    assert.equal(hooks.validEmail(ok), true, ok);
  }
  for (const bad of ['', 'nope', 'a@b', '@b.co', 'a b@c.co', 'a@b.co ' + 'x'.repeat(260), null]) {
    assert.equal(hooks.validEmail(bad), false, String(bad));
  }
});

test('a browser that refuses localStorage still shows a live card', () => {
  const b = createBrowser();
  b.load('assets/premium.js');
  Object.defineProperty(b.window, 'localStorage', {
    get() { throw new Error('denied'); },
    configurable: true,
  });
  assert.equal(b.hooks.premium.joined('nremt'), false);
  b.hooks.premium.markJoined('nremt');
  assert.ok(b.window.LevlPremium.card('nremt', 'results').includes('data-premium-open'));
});

test('before launch nothing is locked, but Premium is still marked', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(false);
  assert.equal(premium.launched(), false);
  for (const key of Object.keys(premium.COURSES)) {
    assert.equal(premium.has(key), true, `${key} locked before launch`);
    assert.equal(premium.gate(key, 'x'), '', `${key} gate rendered before launch`);
    assert.ok(premium.badge(key).includes('data-premium-open'), `${key} has no Premium badge`);
  }
  assert.equal(premium.quota('nremt').left, Infinity);
});

test('after launch a free user meets the gates', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(true);
  assert.equal(premium.has('nremt'), false);
  const g = premium.gate('nremt', 'exam', 'results');
  assert.ok(g.includes('premium-lock') && g.includes('data-premium-open="nremt"'));
  assert.equal(premium.card('ochem', 'summary').includes('Unlock from $'), true);
});

test('a course not yet on sale stays open after the site launches', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(true);
  premium.COURSES.ochem.onSale = false;
  assert.equal(premium.has('ochem'), true);
  assert.equal(premium.gate('ochem', 'exam', 'results'), '');
  assert.equal(premium.launched('ochem'), false);
  assert.equal(premium.launched(), true);
  assert.ok(premium.card('ochem', 'summary').includes('Coming soon'));
  assert.equal(premium.has('nremt'), false); // the others still gate
});

test('the daily allowance counts down and stops at the limit', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(true);
  const limit = premium.COURSES.nremt.dailyFree;
  assert.equal(limit, 15);
  for (let i = 0; i < limit; i++) assert.equal(premium.quota('nremt').take(), true, `question ${i + 1}`);
  assert.equal(premium.quota('nremt').take(), false);
  assert.equal(premium.quota('nremt').left, 0);
  assert.equal(premium.quota('ochem').take(), true, 'a course without an allowance is unlimited');
});

test('a question counts once, when it is checked: opening, skipping and coming back are free', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(true);
  const q = () => premium.quota('nremt');
  for (let i = 0; i < 20; i++) assert.equal(q().open('s' + i), true, 'opening costs nothing');
  assert.equal(q().used, 0);
  premium.noteAnswer('nremt', true, 's0');
  assert.equal(q().used, 1);
  assert.equal(q().open('s0'), true);
  premium.noteAnswer('nremt', false, 's0');
  assert.equal(q().used, 1, 'the same question again is not charged twice');
  premium.noteAnswer('nremt', true, 'exam-1');
  assert.equal(q().used, 1, 'an answer that was never opened from the allowance (an exam) does not count');
  for (let i = 1; i < 15; i++) { assert.equal(q().open('s' + i), true); premium.noteAnswer('nremt', true, 's' + i); }
  assert.equal(q().left, 0);
  assert.equal(q().open('new'), false, 'the 16th is refused');
  assert.equal(q().open('s3'), true, 'one already counted today still opens');
  assert.equal(q().take(1, 's3'), true);
  assert.equal(q().take(1, 'new'), false);
});

test('a cached pass belongs to the user it was read for', () => {
  const { b, premium, hooks } = fresh();
  hooks.setLaunched(true);
  const later = new b.window.Date(b.window.Date.now() + 86400000).toISOString();
  b.window.localStorage.setItem('levlprep_premium_v1', JSON.stringify({ userId: 'u1', courses: { nremt: later } }));
  b.window.StudyHubAccount = { user: () => ({ id: 'u1' }) };
  assert.equal(premium.has('nremt'), true);
  assert.equal(premium.has('ochem'), false);
  b.window.StudyHubAccount = { user: () => ({ id: 'u2' }) };
  assert.equal(premium.has('nremt'), false, 'another user inherited a pass');
  const past = new b.window.Date(b.window.Date.now() - 1000).toISOString();
  b.window.localStorage.setItem('levlprep_premium_v1', JSON.stringify({ userId: 'u2', courses: { nremt: past } }));
  assert.equal(premium.has('nremt'), false, 'an expired pass still unlocks');
});

test('coming back from Polar is recognized with or without our own query', () => {
  const { premium, hooks } = fresh();
  const rc = hooks.returnCourse;
  assert.equal(rc('?premium=success&course=ochem&checkout_id=x', '/nremt/exam.html'), 'ochem');
  assert.equal(rc('?customer_session_token=polar_cst_x', '/nremt/practice.html'), 'nremt');
  assert.equal(rc('?customer_session_token=polar_cst_x', '/anatomy-physiology/lessons/placenta.html'), 'anp');
  assert.equal(rc('?customer_session_token=polar_cst_x', '/ochem/practice.html'), 'ochem');
  assert.equal(rc('?customer_session_token=polar_cst_x', '/'), '');
  assert.equal(rc('?q=1', '/nremt/practice.html'), null);
});

/* Site audit, Fix-first 3: the console unlock. A cached pass with nobody
   signed in (or before the session is restored) opens nothing, and the
   browser has no launch switch or other `_` internals to reach. */
test('signed out is never Premium, whatever the cache says', () => {
  const { b, premium, hooks } = fresh();
  hooks.setLaunched(true);
  const later = new b.window.Date(b.window.Date.now() + 86400000).toISOString();
  b.window.localStorage.setItem('levlprep_premium_v1', JSON.stringify({ userId: 'u1', courses: { nremt: later } }));
  assert.equal(premium.has('nremt'), false, 'no account module: the cache unlocked');
  b.window.StudyHubAccount = { user: () => null };
  assert.equal(premium.has('nremt'), false, 'signed out: the cache unlocked');
  // A forged cache with no user id is ignored even once someone signs in.
  b.window.localStorage.setItem('levlprep_premium_v1', JSON.stringify({ courses: { nremt: later } }));
  b.window.StudyHubAccount = { user: () => ({ id: 'u1' }) };
  assert.equal(premium.has('nremt'), false, 'a cache with no user id unlocked');
});

test('the public API has no test hooks and no launch switch', () => {
  const { premium } = fresh();
  for (const k of Object.keys(premium)) assert.ok(!k.startsWith('_'), `${k} is exported on window`);
  assert.equal(typeof premium.setLaunched, 'undefined');
});

test('an empty my_premium clears the cached pass; a failed one keeps it', async () => {
  const { b, premium, hooks } = fresh();
  hooks.setLaunched(true);
  const later = new b.window.Date(b.window.Date.now() + 86400000).toISOString();
  let answer = [{ course: 'nremt', expires_at: later }];
  b.window.StudyHubAccount = { user: () => ({ id: 'u1' }), rpcData: async () => answer };
  await premium.refresh();
  assert.equal(premium.has('nremt'), true);
  assert.ok(premium.lastSynced() > 0, 'no last-synced time');
  answer = null; // offline
  await premium.refresh();
  assert.equal(premium.has('nremt'), true, 'a failed call took the pass away');
  answer = []; // refunded
  await premium.refresh();
  assert.equal(premium.has('nremt'), false, 'a refunded pass stayed open');
  assert.deepEqual(JSON.parse(b.window.localStorage.getItem('levlprep_premium_v1')).courses, {});
});

test('repeated refresh failures are reported once', async () => {
  const { b, premium } = fresh();
  const reports = [];
  b.window.LevlErrors = { report: (m) => reports.push(m) };
  b.window.StudyHubAccount = { user: () => ({ id: 'u1' }), rpcData: async () => null };
  for (let i = 0; i < 6; i++) await premium.refresh();
  assert.equal(reports.length, 1);
  assert.match(reports[0], /my_premium failed 3 times/);
});

test('signing out removes the cached pass', async () => {
  const { b, premium } = fresh();
  let user = { id: 'u1' };
  b.window.StudyHubAccount = { user: () => user, rpcData: async () => [{ course: 'ochem', expires_at: '2099-01-01T00:00:00Z' }] };
  await premium.refresh();
  assert.ok(b.window.localStorage.getItem('levlprep_premium_v1'));
  user = null;
  await premium.refresh();
  assert.equal(b.window.localStorage.getItem('levlprep_premium_v1'), null);
});

test('a finished exam is recorded by the database, only when signed in', async () => {
  const { b, premium } = fresh();
  const calls = [];
  b.window.StudyHubAccount = { user: () => null, rpc: async (n, a) => { calls.push([n, a]); return true; } };
  assert.equal(await premium.recordExam('nremt', 100), false);
  b.window.StudyHubAccount.user = () => ({ id: 'u1' });
  assert.equal(await premium.recordExam('nremt', 100), true);
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [['record_exam_completion', { p_course: 'nremt', p_questions: 100 }]]);
});

test('the daily-limit card says the day is used and offers to keep going (owner 2026-12-19)', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(true);
  premium.noteAnswer('nremt', true);
  premium.noteAnswer('nremt', false);
  premium.noteAnswer('nosuchcourse', true);
  assert.deepEqual({ ...premium.todayScore('nremt') }, { right: 1, total: 2 });
  const g = premium.gate('nremt', 'daily-limit', 'quiz');
  assert.match(g, /Resets tomorrow\. Or keep going now\./);
  assert.ok(!/You got/.test(g), 'no score line: students want to keep going');
  // One pass: straight to checkout, no dialog.
  assert.match(g, /data-premium-scope/);
  assert.match(g, /data-premium-buy="nremt-90" data-premium-source="quiz">Keep going for \$/);
  assert.ok(!/data-premium-open/.test(g));
  assert.match(g, /One time · No subscription/);
  assert.match(g, /data-invite="limit-card">Invite a friend, get a free week/);
  // Two passes (Organic Chemistry): the dialog still picks one.
  const o = premium.gate('ochem', 'daily-limit', 'quiz');
  assert.match(o, /data-premium-open="ochem"[^>]*>Keep going from \$/);
  assert.ok(!/data-premium-scope/.test(o));
  assert.ok(!/Keep going/.test(premium.gate('nremt', 'exam', 'results')), 'the exam card is not the daily-limit card');
});

test('a locked card shows the student\'s own progress once there is enough of it', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(true);
  for (let i = 0; i < 9; i++) premium.noteAnswer('nremt', i % 3 !== 0);
  assert.ok(!/premium-card__progress/.test(premium.gate('nremt', 'scenarios', 'hub')), 'nothing under 10 answers');
  premium.noteAnswer('nremt', true);
  assert.deepEqual({ ...premium.courseTally('nremt') }, { right: 7, total: 10 });
  assert.match(premium.gate('nremt', 'scenarios', 'hub'), /answered <strong>10 questions<\/strong> here, 70% right/);
  assert.ok(!/premium-card__progress/.test(premium.gate('nremt', 'daily-limit', 'quiz')), 'the daily-limit card stays short');
  assert.deepEqual({ ...premium.courseTally('ochem') }, { right: 0, total: 0 });
});

test('dated passes say that buying earlier covers more of the school year', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(true);
  assert.match(premium.gate('apbio', 'frq', 'hub'), /runs through June 30, 2027 whenever you buy it/);
  assert.ok(!/premium-card__year/.test(premium.gate('nremt', 'scenarios', 'hub')), 'NREMT passes are not dated');
});

test('every course has a Free vs Premium table, and its buttons show the price', () => {
  const { premium, hooks } = fresh();
  hooks.setLaunched(true);
  for (const [key, c] of Object.entries(premium.COURSES)) {
    assert.ok(Array.isArray(c.rows) && c.rows.length >= 5, `${key} has no comparison rows`);
    for (const r of c.rows) {
      assert.equal(r.length, 3, `${key}: a row is [what, Free, Premium]`);
      assert.notEqual(r[2], 'no', `${key}: Premium must include "${r[0]}"`);
    }
    const t = premium.tableHtml(key, '$1');
    assert.ok(t.includes('<table class="pc-table">') && t.includes('scope="row"'), `${key} table`);
  }
  // One pass: the locked card's button names the price. Two: "from".
  assert.ok(/Unlock for \$\d/.test(premium.gate('apbio', 'exam', 'results')));
  assert.ok(/Unlock from \$\d/.test(premium.gate('ochem', 'exam', 'results')));
});

test('the first locked free-response question opened in a course is free, and only that one', () => {
  const { premium } = fresh();
  assert.equal(premium.freeFrq('apchem', 'frq-a'), true);
  assert.equal(premium.freeFrq('apchem', 'frq-b'), false);
  assert.equal(premium.freeFrq('apchem', 'frq-a'), true, 'coming back to it must stay free');
  assert.equal(premium.freeFrq('apbio', 'frq-c'), true, 'each course has its own');
  assert.equal(premium.freeFrq('nope', 'frq-a'), false);
});

test('every free-response page asks for the free one before it shows the card', () => {
  for (const c of ['bio', 'chem', 'physics', 'calculus', 'statistics', 'environmental-science', 'psychology',
    'precalculus', 'macroeconomics', 'microeconomics', 'human-geography', 'genetics']) {
    const s = readFileSync(`${c}/assets/pages/frq.js`, 'utf8');
    const free = s.indexOf('P.freeFrq(Core.COURSE, id)'), card = s.indexOf("Core.gate('exams', 'frq'");
    assert.ok(free > 0 && free < card, `${c} shows the card first`);
  }
});

test('a lock card names the feature the student just hit', () => {
  // A student stopped at a tool used to see lessons, questions and exams, never tools.
  const { premium } = fresh();
  for (const course of Object.keys(premium.COURSES)) {
    const lines = premium.COURSES[course].premium || [];
    if (!lines.some((l) => /tool|simulator/i.test(l))) continue;
    const card = premium.gate(course, 'tools', 'test');
    if (!card) continue;
    const shown = (card.match(/<p>([^<]*)<\/p>/) || [])[1] || '';
    assert.match(shown, /tool|simulator/i, `${course}: the tool lock card never mentions tools`);
  }
});
