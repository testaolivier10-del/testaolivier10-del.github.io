/* Grading steps 2 to 4 in the database (scripts/sql/migrations/2026-12d-grading.sql, docs/grading-2026-12.md):
   who may grade, posting, changes to one grade and when a free response can be turned in.
   Static checks always run; the behaviour test runs on PGlite when it can be found (set PGLITE). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const sql = (f) => readFileSync(`scripts/sql/migrations/${f}.sql`, 'utf8');
const MIG = sql('2026-12d-grading');

test('schema.sql carries the migration, and the new table is closed to the browser', () => {
  assert.ok(readFileSync('scripts/sql/schema.sql', 'utf8').includes(MIG.slice(MIG.indexOf('alter table public.classes')).trimEnd()));
  assert.ok(MIG.includes('alter table public.class_grade_changes enable row level security;'));
  assert.ok(MIG.includes('revoke all on table public.class_grade_changes from anon, authenticated;'));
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
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table public.premium_passes (id bigint generated always as identity primary key, user_id uuid not null, course text not null,
      pass text not null, starts_at timestamptz not null default now(), expires_at timestamptz not null, order_id text unique, refunded_at timestamptz);`);
  for (const f of ['2026-11b-classes', '2026-11c-classes-v2', '2026-11d-classes-integrations', '2026-11l-class-ready', '2026-12a-class-trial', '2026-12b-trial-work', '2026-12c-class-refund']) await db.exec(sql(f));
  await db.exec(MIG); await db.exec(MIG);   // twice: idempotent
  const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
  const T = 1, X = 2, S1 = 3, S2 = 4;
  for (let i = 1; i <= 6; i++) await db.exec(`insert into auth.users values ('${U(i)}', 's${i}@example.com')`);
  const rpc = async (who, q, args = []) => {
    await db.exec(`select set_config('test.uid', '${U(who)}', false)`);
    return (await db.query(`select public.${q} as r`, args)).rows[0].r;
  };
  const hours = (h) => new Date(Date.now() + h * 3600000).toISOString();
  for (const n of [T, X]) await rpc(n, `teach_set_profile($1, '')`, ['Teacher ' + n]);
  const cls = await rpc(T, `teach_create_class('apbio', 'Period 1', '[]'::jsonb)`);
  for (const n of [S1, S2]) await rpc(n, `class_join($1, $2)`, [cls.code, 'S' + n]);
  const save = (title, due, late) => rpc(T, `teach_save_assignment($1, null, $2)`, [cls.id, { kind: 'frq', title, spec: { frq: 'f1', points: 4 }, opens_at: hours(-48), due_at: due, late_until: late }]);
  const open = await save('Open', hours(24), null), closed = await save('Closed', hours(-2), null), late = await save('Late', hours(-2), hours(20));
  const ans = JSON.stringify({ a: 'one', 'B(i)': 'two' }), submit = (who, a) => rpc(who, `class_frq_submit($1, $2)`, [a, ans]);
  const score = (who, a, s, o = {}) => rpc(who, `teach_frq_score($1, $2, $3)`, [a, U(s), { points: { a: [true, false], 'B(i)': [true, true] }, got: 3, of: 4, comment: 'ok', marked: ['a', 'B(i)'], ...o }]);
  const mine = async (who, a) => (await rpc(who, 'class_mine()'))[0].assignments.find((x) => x.id === a);
  const work = async (a, s) => (await rpc(T, 'teach_grades($1)', [cls.id])).work.find((w) => w.a === a && w.s === U(s));

  // Turning in: open and late windows yes, closed no.
  assert.equal(await submit(S1, open), true);
  assert.equal(await submit(S1, late), true);
  assert.equal(await submit(S1, closed), false, 'the window has closed');
  assert.equal((await mine(S1, open)).work.score, null);
  assert.equal((await mine(S2, open)).work, null, 'nothing turned in yet');

  // Half done stays out of the gradebook; a finished score waits for Post.
  assert.equal(await score(X, open, S1), false, 'another teacher cannot grade');
  assert.equal(await score(S1, open, S1), false, 'nor can the student');
  assert.equal(await score(T, open, S1, { done: false, marked: ['a'] }), true);
  assert.equal((await work(open, S1)).graded, false);
  assert.equal(await rpc(T, 'teach_frq_post($1, $2)', [cls.id, open]), 0, 'a half done score cannot be posted');
  const at = (await rpc(T, 'teach_frq_work($1)', [open]))[0].submitted_at;
  assert.equal(await score(T, open, S1, { at: hours(-1) }), false, 'the student turned in a newer answer');
  assert.equal(await score(T, open, S1, { at }), true);
  assert.deepEqual([(await work(open, S1)).graded, (await work(open, S1)).posted, (await work(open, S1)).got], [true, false, 3]);
  assert.equal((await mine(S1, open)).work.score, null, 'not posted: the student sees no score');
  assert.equal((await rpc(S1, 'class_frq_mine()')).find((w) => w.assignment === open).score, null);
  assert.equal(await submit(S1, open), false, 'graded work cannot be replaced');
  assert.equal(await rpc(X, 'teach_frq_post($1, null)', [cls.id]), 0, 'another teacher cannot post');
  assert.equal(await rpc(T, 'teach_frq_post($1, $2)', [cls.id, open]), 1);
  assert.equal((await mine(S1, open)).work.score.got, 3);
  assert.equal((await mine(S1, open)).work.score.comment, 'ok');
  assert.equal(await score(T, open, S1, { got: 2 }), true);
  assert.equal((await mine(S1, open)).work.score.got, 2, 'a posted grade stays posted when it is corrected');

  // Right away: posts what is graded and everything graded from then on.
  assert.equal(await score(T, late, S1), true);
  assert.ok(await rpc(T, 'teach_update_class($1, $2)', [cls.id, { grade_rules: { post: 'now', weighted: true } }]));
  assert.equal((await mine(S1, late)).work.score.got, 3);
  assert.equal(await submit(S2, late), true); assert.equal(await score(T, late, S2), true);
  assert.equal((await mine(S2, late)).work.score.got, 3);
  assert.equal((await rpc(T, 'teach_grades($1)', [cls.id])).rules.post, 'now');
  assert.equal(await rpc(X, 'teach_update_class($1, $2)', [cls.id, { grade_rules: { post: 'post' } }]), null, 'another teacher cannot change the rules');

  // Changes to one grade.
  const set = (who, a, s, p) => rpc(who, 'teach_grade_set($1, $2, $3)', [a, U(s), p]);
  assert.equal(await set(X, open, S2, { f: 1 }), false); assert.equal(await set(S2, open, S2, { f: 1 }), false);
  assert.equal(await set(T, open, S2, { f: 1.2 }), false); assert.equal(await set(T, open, 6, { f: 1 }), false, 'not in the class');
  assert.equal(await set(T, open, S2, { f: 0.8 }), true);
  assert.equal(Number((await mine(S2, open)).change.f), 0.8);
  assert.equal(await set(T, open, S2, { excused: true }), true);
  assert.deepEqual((await mine(S2, open)).change, { f: null, excused: true });
  assert.equal(await set(T, open, S2, { f: null, excused: false }), true);
  assert.equal((await mine(S2, open)).change, null);
  assert.equal((await rpc(T, 'teach_grades($1)', [cls.id])).changes.length, 0, 'an undone change leaves no row');

  // More time: opens closed work for that student only, and graded work again.
  const more = hours(30);
  assert.equal(await set(T, closed, S1, { due_at: more }), true);
  assert.equal(new Date((await mine(S1, closed)).due_at).toISOString(), more);
  assert.equal(await submit(S1, closed), true); assert.equal(await submit(S2, closed), false);
  assert.equal(await set(T, open, S1, { due_at: more }), true);
  assert.equal((await mine(S1, open)).work.again, true, 'and says so');
  assert.equal(await submit(S1, open), true, 'more time after grading lets them turn it in again');
  assert.equal((await work(open, S1)).graded, false);
  assert.equal((await mine(S1, open)).work.score, null);
  assert.equal(await rpc(X, 'teach_grades($1)', [cls.id]).catch(() => null), null);

  // A copy keeps the grade settings, and leaving takes the student's grades along.
  const cp = await rpc(T, 'teach_copy_class($1, $2, 0)', [cls.id, 'Copy']);
  assert.equal((await rpc(T, 'teach_grades($1)', [cp.id])).rules.weighted, true);
  await rpc(S1, 'class_leave($1)', [cls.id]);
  const left = await rpc(T, 'teach_grades($1)', [cls.id]);
  assert.ok(!left.work.some((w) => w.s === U(S1)) && !left.changes.some((w) => w.s === U(S1)));
});

test('extra tries (2026-12f-class-tries.sql) are in schema.sql and reach the student and the teacher', () => {
  const T = sql('2026-12f-class-tries');
  assert.ok(readFileSync('scripts/sql/schema.sql', 'utf8').includes(T.slice(T.indexOf('alter table public.class_grade_changes')).trimEnd()));
  assert.ok(T.includes("check (extra_tries between 0 and 10)"));
  assert.ok(T.includes("'tries', g.extra_tries) end"), 'class_mine carries the extra tries');
  assert.ok(T.includes("'due_at', g.due_at, 'tries', g.extra_tries))"), 'teach_grades carries them');
});
