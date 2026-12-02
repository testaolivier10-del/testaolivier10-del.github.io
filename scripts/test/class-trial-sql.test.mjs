/* The teacher trial, Class Premium to keep assigning and merged class summaries
   (scripts/sql/migrations/2026-12a-class-trial.sql, docs/teacher-classes.md "Trial and paid classes").
   Static checks always run; the behaviour test runs on PGlite when it can be found (set PGLITE). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const MIGS = ['2026-11b-classes', '2026-11c-classes-v2', '2026-11l-class-ready', '2026-12a-class-trial', '2026-12b-trial-work']
  .map((f) => readFileSync(`scripts/sql/migrations/${f}.sql`, 'utf8'));
const MIG = MIGS[3], MIG_B = MIGS[4];
const SCHEMA = readFileSync('scripts/sql/schema.sql', 'utf8');

test('schema.sql ends with the migration, word for word', () => {
  const body = MIG.slice(MIG.indexOf('create table if not exists public.teacher_trials'));
  assert.ok(SCHEMA.includes(body.trimEnd()));
});

test('the trial table and its helpers are closed to the browser', () => {
  assert.ok(MIG.includes('alter table public.teacher_trials enable row level security;'));
  assert.ok(MIG.includes('revoke all on public.teacher_trials from anon, authenticated;'));
  for (const f of ['class_student_count', 'class_trial_maybe_start', 'class_trial_state', 'class_can_assign', 'class_merge_summary', 'class_att_rank'])
    assert.doesNotMatch(MIG, new RegExp(`grant execute on function public\\.${f}\\(`), `${f} is not granted to anyone`);
});

async function pglite() {
  for (const t of [process.env.PGLITE, '@electric-sql/pglite'].filter(Boolean)) {
    try {
      const spec = existsSync(t) ? pathToFileURL(join(t, JSON.parse(readFileSync(join(t, 'package.json'), 'utf8')).exports['.'].import.default || 'dist/index.js')).href : t;
      return (await import(spec)).PGlite;
    } catch (e) { /* try the next */ }
  }
  return null;
}

test('behaviour in Postgres (PGlite)', async (t) => {
  const PGlite = await pglite();
  if (!PGlite) { t.skip('PGlite not found: set PGLITE to its package folder'); return; }
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema extensions;
    create function extensions.gen_random_bytes(n integer) returns bytea language sql volatile as $$ select decode(string_agg(lpad(to_hex((random()*255)::int), 2, '0'), ''), 'hex') from generate_series(1, n) $$;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table public.premium_passes (id bigint generated always as identity primary key, user_id uuid not null, course text not null,
      pass text not null, starts_at timestamptz not null default now(), expires_at timestamptz not null, order_id text unique, refunded_at timestamptz);`);
  for (const m of MIGS) await db.exec(m);
  await db.exec(MIG); await db.exec(MIG_B);   // twice: idempotent
  const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
  const as = (n) => db.exec(`select set_config('test.uid', '${n ? U(n) : ''}', false)`);
  const one = async (sql) => (await db.query(sql)).rows[0];
  for (let i = 1; i <= 12; i++) await db.exec(`insert into auth.users values ('${U(i)}')`);
  const prem = async (n) => { await as(n); return (await db.query(`select * from public.my_premium()`)).rows; };
  const save = async (cls, title) => (await one(`select public.teach_save_assignment('${cls}', null, '{"kind":"practice","title":"${title}","spec":{"topics":["a"],"count":20}}'::jsonb) as r`)).r;

  await as(1);
  await db.exec(`select public.teach_set_profile('Ms. Rivera', 'Lincoln High')`);
  const cls = (await one(`select public.teach_create_class('apbio', 'Period 1', '[]'::jsonb) as r`)).r;
  const cls2 = (await one(`select public.teach_create_class('apchem', 'Period 2', '[]'::jsonb) as r`)).r;
  const report = async (c) => { await as(1); return (await one(`select public.teach_class_report('${c}') as r`)).r.class; };

  // Before 5 students: waiting, assigning works, nobody has Premium.
  assert.ok(await save(cls.id, 'Before'), 'a teacher can set up work before the trial');
  for (let n = 2; n <= 5; n++) { await as(n); await db.exec(`select public.class_join('${cls.code}', 'S${n}')`); }
  let c = await report(cls.id);
  assert.equal(c.trial.state, 'waiting'); assert.equal(c.trial.students, 4); assert.equal(c.can_assign, true);
  assert.equal((await prem(2)).length, 0, 'no cover before the trial starts');

  // The 5th student starts the trial: every student and the teacher get Premium in that course, for 30 days.
  await as(6); await db.exec(`select public.class_join('${cls.code}', 'S6')`);
  c = await report(cls.id);
  assert.equal(c.trial.state, 'active');
  const days = (Date.parse(c.trial.ends_at) - Date.now()) / 864e5;
  assert.ok(days > 29.9 && days <= 30, `30 days (${days})`);
  for (const n of [2, 6]) { const r = await prem(n); assert.equal(r.length, 1, `user ${n} covered`); assert.equal(r[0].course, 'apbio'); }
  assert.deepEqual((await prem(1)).map((r) => r.course).sort(), ['apbio', 'apchem'], 'the teacher, in each of their classes');
  assert.equal((await prem(7)).length, 0, 'not in the class');
  // The trial covers the teacher's other classes too, but a teacher's own joining does not count as a student.
  await as(7); await db.exec(`select public.class_join('${cls2.code}', 'S7')`);
  assert.deepEqual((await prem(7)).map((r) => r.course), ['apchem']);

  // Work assigned during the trial: free_until is its due date (or the trial end, if later); work from before: none.
  await as(1);
  const during = (await one(`select public.teach_save_assignment('${cls.id}', null, '{"kind":"practice","title":"During","spec":{"topics":["a"],"count":20},"due_at":"${new Date(Date.now() + 40 * 864e5).toISOString()}"}'::jsonb) as r`)).r;
  await as(2);
  const mine = (await one(`select public.class_mine() as r`)).r[0].assignments;
  const fu = (t) => mine.find((x) => x.title === t).free_until;
  assert.equal(fu('Before'), null, 'assigned before the trial: no extra cover');
  assert.ok(Math.abs(Date.parse(fu('During')) - (Date.now() + 40 * 864e5)) < 60000, 'due in 40 days: covered until then');
  assert.ok(during);

  // One trial per teacher: a new class or more students never restart it.
  await db.exec(`update public.teacher_trials set ends_at = now() - interval '1 minute'`);
  for (let n = 8; n <= 12; n++) { await as(n); await db.exec(`select public.class_join('${cls2.code}', 'S${n}')`); }
  c = await report(cls2.id);
  assert.equal(c.trial.state, 'ended');
  assert.equal(c.can_assign, false);
  assert.equal((await prem(8)).length, 0, 'ended: students back on the free plan');
  assert.equal(await save(cls2.id, 'After'), null, 'no new work after the trial');
  // Editing existing work still works.
  const old = (await one(`select id from public.class_assignments where class_id = '${cls.id}' limit 1`)).id;
  await as(1);
  assert.equal((await one(`select public.teach_save_assignment('${cls.id}', '${old}', '{"kind":"practice","title":"Edited","spec":{}}'::jsonb) as r`)).r, old);

  // Class Premium on one class: that class can assign again and its students are covered; the other class cannot.
  await db.exec(`select public.class_premium_add('${cls.id}', '${U(1)}', 40, '2027-07-01T09:59:59Z', 'ord_t', 9900)`);
  assert.equal((await report(cls.id)).can_assign, true);
  assert.ok(await save(cls.id, 'Paid'));
  assert.equal((await report(cls2.id)).can_assign, false);
  assert.equal((await prem(3)).length, 1);

  // Summaries: a device without the attempt cannot erase it; done times keep the earliest; picks and exams merge.
  await as(2);
  const A = { v: 1, at: 1, items: { q1: ['a', 'u1', 2, 1, 1, 100, 'p'] }, picks: { q1: 2 }, flags: { q1: 1 }, exams: [{ ts: 10, kind: 'unit', unit: 'u1', c: 8, n: 10 }],
    frq: {}, lessons: 3, done: { as1: 500 }, att: { as1: { start: 100, end: 200, n: 10, c: 8, tabs: 0, answers: {} } } };
  const B = { v: 1, at: 2, items: { q1: ['a', 'u1', 1, 1, 1, 90, 'p'], q2: ['a', 'u1', 1, 0, 0, 120, 'p'] }, picks: { q2: 1 }, flags: {}, exams: [{ ts: 20, kind: 'full', c: 5, n: 10 }],
    frq: {}, lessons: 1, done: { as1: 900 }, att: {} };
  await db.query(`select public.class_push('apbio', $1::jsonb)`, [JSON.stringify(A)]);
  await db.query(`select public.class_push('apbio', $1::jsonb)`, [JSON.stringify(B)]);
  const s = (await one(`select summary from public.class_members where student_id = '${U(2)}'`)).summary;
  assert.equal(s.att.as1.end, 200, 'the finished attempt survives');
  assert.equal(s.done.as1, 500, 'earliest done time');
  assert.deepEqual(s.items.q1, A.items.q1, 'the fuller record of a question');
  assert.ok(s.items.q2, 'new questions come in');
  assert.deepEqual(s.picks, { q1: 2, q2: 1 });
  assert.deepEqual(s.exams.map((e) => e.ts), [10, 20]);
  assert.deepEqual(s.flags, {}, 'flags follow the new summary');
  assert.equal(s.lessons, 3);
  // A retake (more tries) wins over the stored single attempt.
  const C = { ...B, att: { as1: { start: 300, end: 400, n: 10, c: 9, tabs: 1, answers: {}, past: [{ start: 100, end: 200, n: 10, c: 8, tabs: 0 }] } } };
  await db.query(`select public.class_push('apbio', $1::jsonb)`, [JSON.stringify(C)]);
  assert.equal((await one(`select summary from public.class_members where student_id = '${U(2)}'`)).summary.att.as1.past.length, 1);
  // A broken summary from a browser still saves (merge falls back to the new summary).
  await db.query(`select public.class_push('apbio', $1::jsonb)`, [JSON.stringify({ v: 1, att: { as1: { end: 'x', past: 'y' } }, done: { as1: 'z' } })]);
  assert.ok((await one(`select summary from public.class_members where student_id = '${U(2)}'`)).summary);
});
