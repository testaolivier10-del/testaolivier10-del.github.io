-- NOT APPLIED. 3-day Premium trial for every new account, reminder emails on by default, and the trial email
-- (owner 2026-12-19; docs/reminders.md and docs/trial.md). Safe to rerun.

-- ---------------------------------------------------------------------------
-- 1. Reminder emails: who turned them on, and who asked to stop
-- ---------------------------------------------------------------------------

-- 'default' = on because the account is new (owner 2026-12-19); 'chosen' = the student turned it on. The Worker
-- skips 'default' rows of students in a teacher's class (worker/src/email.js).
alter table public.email_reminders add column if not exists source text not null default 'chosen';
alter table public.email_reminders drop constraint if exists email_reminders_source_check;
alter table public.email_reminders add constraint email_reminders_source_check check (source in ('default', 'chosen'));
-- The name on the account (Google gives one), for "Hi Olivier," in the email; the Worker uses the first word.
alter table public.email_reminders add column if not exists first_name text;

-- Before this, the unsubscribe link deleted the row and the student's own browser wrote it back on the next visit.
-- An opt out now stays until the student turns reminders on again themselves.
create table if not exists public.email_optout (
  user_id uuid primary key references auth.users(id) on delete cascade,
  at      timestamptz not null default now()
);
alter table public.email_optout enable row level security;
revoke all on public.email_optout from anon, authenticated;

drop function if exists public.save_email_reminder(timestamptz, text, text, text);
create or replace function public.save_email_reminder(
  p_next_send_at timestamptz,
  p_title text,
  p_body text,
  p_url text,
  p_source text default null
) returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  uid uuid := auth.uid();
  addr text;
  v_name text;
  v_next timestamptz;
  v_url text;
begin
  if uid is null then
    raise exception 'not signed in';
  end if;
  if p_source is not null and p_source not in ('default', 'chosen') then
    raise exception 'bad source';
  end if;
  -- Only the student's own choice undoes an unsubscribe; a page refreshing the sentence never does.
  if p_source = 'chosen' then
    delete from public.email_optout where user_id = uid;
  elsif exists (select 1 from public.email_optout o where o.user_id = uid) then
    return;
  end if;

  select u.email, left(coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', ''), 60)
    into addr, v_name from auth.users u where u.id = uid;
  if addr is null then
    raise exception 'no address on this account';
  end if;

  v_next := case when p_next_send_at is null then null
                 else least(greatest(p_next_send_at, now()), now() + interval '8 days') end;
  v_url := case when p_url ~ '^/([^/\\]|$)' then left(p_url, 200) else '/' end;

  insert into public.email_reminders (user_id, email, first_name, next_send_at, title, body, url, unanswered, failures, source)
  values (
    uid, addr, nullif(v_name, ''), v_next,
    left(coalesce(nullif(p_title, ''), 'Ready when you are'), 80),
    left(coalesce(nullif(p_body, ''), 'Your courses are where you left them.'), 200),
    v_url,
    0, 0,
    coalesce(p_source, 'chosen')
  )
  on conflict (user_id) do update set
    email        = excluded.email,
    first_name   = excluded.first_name,
    next_send_at = excluded.next_send_at,
    title        = excluded.title,
    body         = excluded.body,
    url          = excluded.url,
    unanswered   = 0,
    failures     = 0,
    source       = case when p_source = 'chosen' then 'chosen' else public.email_reminders.source end;
end;
$$;
revoke all on function public.save_email_reminder(timestamptz, text, text, text, text) from public;
grant execute on function public.save_email_reminder(timestamptz, text, text, text, text) to authenticated;

-- Turning reminders off in Settings also counts as asking to stop (another browser may still think they are on).
create or replace function public.delete_email_reminder()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from public.email_reminders where user_id = auth.uid();
  insert into public.email_optout (user_id) values (auth.uid()) on conflict (user_id) do update set at = now();
end;
$$;
revoke all on function public.delete_email_reminder() from public;
grant execute on function public.delete_email_reminder() to authenticated;

-- ---------------------------------------------------------------------------
-- 2. The 3-day Premium trial
-- ---------------------------------------------------------------------------

-- One row per trial. email_key (referral_email_key: lower case, no +tag, Gmail dots ignored) stops the same inbox
-- from starting a second trial with a new account. user_id is cleared when the account is deleted; the key stays,
-- for that reason only.
create table if not exists public.premium_trials (
  id                bigint generated always as identity primary key,
  user_id           uuid unique references auth.users(id) on delete set null,
  email_key         text not null unique,
  first_name        text,
  started_at        timestamptz not null default now(),
  ends_at           timestamptz not null,
  -- Questions answered per course during the trial, from the score card (trial_use below): {"nremt": 85}.
  use               jsonb not null default '{}'::jsonb,
  unsub_token       text not null default encode(extensions.gen_random_bytes(18), 'hex'),
  ending_emailed_at timestamptz
);
create index if not exists premium_trials_ends_idx on public.premium_trials (ends_at) where ending_emailed_at is null;
alter table public.premium_trials enable row level security;
revoke all on public.premium_trials from anon, authenticated;

-- Every new account: a 3-day pass in every course ('trial'), through the same premium_add_pass every pass uses,
-- so the server lock, the account page and the limits all see it with no other change. Never blocks a signup.
create or replace function public.premium_start_trial()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_key text;
  c text;
begin
  begin
    if new.email is null or new.email = '' then return new; end if;
    v_key := public.referral_email_key(new.email);
    if exists (select 1 from public.premium_trials t where t.email_key = v_key) then return new; end if;
    insert into public.premium_trials (user_id, email_key, first_name, ends_at)
    values (new.id, v_key,
            nullif(left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), 60), ''),
            now() + interval '3 days')
    on conflict do nothing;
    if not found then return new; end if;
    -- Every course premium_passes accepts, read from its own check, so a new course joins the trial with no change here.
    for c in
      select m[1] from pg_constraint k, regexp_matches(pg_get_constraintdef(k.oid), '''([a-z0-9]+)''', 'g') as m
       where k.conname = 'premium_passes_course_check' and k.conrelid = 'public.premium_passes'::regclass
    loop
      perform public.premium_add_pass(
        p_user => new.id, p_course => c, p_pass => 'trial', p_days => 3,
        p_order_id => 'trial:' || new.id::text || ':' || c, p_funded_by => 'trial');
    end loop;
  exception when others then
    raise warning 'premium_start_trial: %', sqlerrm;
  end;
  return new;
end;
$$;
revoke all on function public.premium_start_trial() from public;

drop trigger if exists premium_start_trial on auth.users;
create trigger premium_start_trial after insert on auth.users
  for each row execute function public.premium_start_trial();

-- The score card reports the session's questions; counted only while the student's own trial runs.
create or replace function public.trial_use(p_course text, p_questions integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer := least(greatest(coalesce(p_questions, 0), 0), 500);
begin
  if auth.uid() is null or n = 0 or p_course is null or p_course !~ '^[a-z0-9]{2,20}$' then
    return;
  end if;
  update public.premium_trials t
     set use = jsonb_set(t.use, array[p_course], to_jsonb(coalesce((t.use->>p_course)::integer, 0) + n))
   where t.user_id = auth.uid() and t.ends_at > now();
end;
$$;
revoke all on function public.trial_use(text, integer) from public;
grant execute on function public.trial_use(text, integer) to authenticated;

-- When the signed-in student's trial ends, while it runs (assets/premium.js trialOnly: buying stays open).
create or replace function public.my_trial()
returns timestamptz
language sql
stable
security definer
set search_path = public
as $$
  select t.ends_at from public.premium_trials t
   where t.user_id = auth.uid() and auth.uid() is not null and t.ends_at > now();
$$;
revoke all on function public.my_trial() from public;
grant execute on function public.my_trial() to authenticated;

-- ---------------------------------------------------------------------------
-- 3. One way out for both kinds of email
-- ---------------------------------------------------------------------------

-- The reminder link and the trial email's link both land here (the Worker, service role). Either token stops
-- reminder emails for good and records the opt out.
create or replace function public.unsubscribe_email_reminder(p_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
begin
  if p_token is null or length(p_token) < 20 then
    return false;
  end if;
  select r.user_id into v_user from public.email_reminders r where r.unsub_token = p_token;
  if v_user is null then
    select t.user_id into v_user from public.premium_trials t where t.unsub_token = p_token;
  end if;
  if v_user is null then
    return false;
  end if;
  delete from public.email_reminders where user_id = v_user;
  insert into public.email_optout (user_id) values (v_user) on conflict (user_id) do update set at = now();
  update public.premium_trials set ending_emailed_at = coalesce(ending_emailed_at, now()) where user_id = v_user;
  return true;
end;
$$;
revoke all on function public.unsubscribe_email_reminder(text) from public;

-- ---------------------------------------------------------------------------
-- 4. The one person who turned reminders on before the fix was never scheduled (next_send_at null since signup).
--    Give every such row its first send, with an honest sentence.
-- ---------------------------------------------------------------------------
update public.email_reminders
   set next_send_at = now() + interval '1 hour',
       title = 'Ready when you are',
       body = 'Your courses are where you left them.',
       url = '/'
 where next_send_at is null and unanswered < 3 and last_sent_at is null;
