/* 3 days of Premium for a new account, a week for an invited friend
   (scripts/sql/migrations/2026-12g-signup-trial.sql, docs/premium-flow-2026-12.md).
   Static checks always run; the behaviour test runs on PGlite when it can be found (set PGLITE). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const MIG = readFileSync('scripts/sql/migrations/2026-12g-signup-trial.sql', 'utf8');
const SCHEMA = readFileSync('scripts/sql/schema.sql', 'utf8');
// Courses added since give the trial too: 2026-12i redefines premium_start_trial with a longer list.
const LATEST = readFileSync('scripts/sql/migrations/2027-01a-college-four.sql', 'utf8');
const ADDED = ", 'biochemistry', 'microbiology', 'cellbiology', 'generalchemistry', 'collegephysics', 'evolution', 'generalbiology', 'biostatistics', 'humanphysiology', 'ecology', 'immunology', 'collegecalculus', 'intropsychology', 'sociology', 'developmentalpsychology', 'nutrition'";

test('schema.sql ends with the migration, word for word but for the courses added since', () => {
  const body = MIG.slice(MIG.indexOf('create table if not exists public.premium_trials'));
  const tail = SCHEMA.slice(SCHEMA.lastIndexOf('create table if not exists public.premium_trials'));
  assert.equal(tail.replace(ADDED, '').trimEnd(), body.trimEnd());
});

test('only signed-in accounts can start the trial; the table is closed', () => {
  assert.match(MIG, /NOT APPLIED/);
  assert.ok(MIG.includes('alter table public.premium_trials enable row level security;'));
  assert.ok(MIG.includes('revoke all on public.premium_trials from anon, authenticated;'));
  assert.ok(MIG.includes('grant execute on function public.premium_start_trial() to authenticated;'));
  assert.doesNotMatch(MIG, /grant execute on function public\.premium_start_trial\(\) to [^;]*anon/);
  assert.doesNotMatch(MIG, /grant execute on function public\.referral_welcome\(/);
  assert.match(MIG, /p_pass => 'referral-welcome', p_days => 7/);
  assert.match(MIG, /p_pass => 'trial', p_days => 3/);
});

test('the trial gives every course premium_add_pass knows', () => {
  const add = SCHEMA.slice(SCHEMA.lastIndexOf('create or replace function public.premium_add_pass('));
  const known = add.match(/p_course not in \(([^)]*)\)/)[1].match(/'[a-z]+'/g).sort();
  for (const sql of [LATEST, SCHEMA]) {
    const given = sql.match(/foreach v_course in array array\[([^\]]*)\]/)[1].match(/'[a-z]+'/g).sort();
    assert.deepEqual(given, known);
  }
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

function fn(name) {
  const at = SCHEMA.lastIndexOf(`create or replace function public.${name}(`);
  const end = SCHEMA.indexOf('\n$$;', at) + 4;
  return SCHEMA.slice(at, end);
}

test('behaviour in Postgres (PGlite)', async (t) => {
  const PGlite = await pglite();
  if (!PGlite) { t.skip('PGlite not found: set PGLITE to its package folder'); return; }
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users (id uuid primary key, email text, created_at timestamptz not null default now());
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table public.premium_passes (id bigint generated always as identity primary key, created_at timestamptz not null default now(),
      user_id uuid not null, course text not null, pass text not null, starts_at timestamptz not null default now(),
      expires_at timestamptz not null, order_id text unique, amount_cents integer, refunded_at timestamptz,
      order_created_at timestamptz, customer_id text, funded_by text);
    create table public.referral_claims (id bigint generated always as identity primary key, friend_id uuid, course text, welcome_at timestamptz);`);
  await db.exec(fn('referral_email_key'));
  await db.exec(fn('premium_add_pass'));
  await db.exec(MIG); await db.exec(MIG);   // twice: idempotent
  const U = (n) => `00000000-0000-0000-0000-0000000000${String(n).padStart(2, '0')}`;
  const as = (n) => db.exec(`select set_config('test.uid', '${n ? U(n) : ''}', false)`);
  const start = async (n) => { await as(n); return (await db.query('select public.premium_start_trial() as r')).rows[0].r; };
  const passes = async (n) => (await db.query(`select course, pass, amount_cents, funded_by, round(extract(epoch from expires_at - now()) / 86400) as days
    from public.premium_passes where user_id = '${U(n)}' order by course`)).rows;

  await db.exec(`insert into auth.users (id, email) values ('${U(1)}', 'Sam.Lee+x@gmail.com'), ('${U(2)}', 'samlee@gmail.com'),
    ('${U(4)}', 'nomail@example.com'), ('${U(5)}', 'buyer@example.com')`);
  await db.exec(`insert into auth.users (id, email, created_at) values ('${U(3)}', 'old@example.com', now() - interval '10 days')`);

  assert.equal(await start(0), false, 'signed out: nothing');
  assert.equal(await start(1), true, 'new account: trial');
  const p1 = await passes(1);
  assert.equal(p1.length, 16, 'every course');
  assert.ok(p1.every((p) => p.pass === 'trial' && p.amount_cents === null && p.funded_by === 'trial' && Number(p.days) === 3));
  assert.equal(await start(1), false, 'once per account');
  assert.equal((await passes(1)).length, 16);
  assert.equal(await start(2), false, 'same Gmail address with dots and a +tag: no second trial');
  assert.equal((await passes(2)).length, 0);
  assert.equal(await start(3), false, 'an account older than 3 days gets nothing');

  // A pass already held: the trial starts after it, like every other pass.
  await db.exec(`insert into public.premium_passes (user_id, course, pass, expires_at, order_id, amount_cents)
    values ('${U(5)}', 'nremt', 'nremt-90', now() + interval '90 days', 'ord_1', 2030)`);
  assert.equal(await start(5), true);
  const nremt = (await passes(5)).filter((p) => p.course === 'nremt' && p.pass === 'trial')[0];
  assert.equal(Number(nremt.days), 93);

  // The invited friend's gift is now a week.
  await db.exec(`insert into public.referral_claims (friend_id, course) values ('${U(4)}', 'apbio')`);
  await db.exec(`select public.referral_welcome((select id from public.referral_claims limit 1))`);
  const gift = (await passes(4)).filter((p) => p.pass === 'referral-welcome')[0];
  assert.equal(Number(gift.days), 7);
});
