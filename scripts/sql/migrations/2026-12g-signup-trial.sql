-- NOT APPLIED. 3 days of Premium for a new free account, and a week for an invited friend
-- (docs/premium-flow-2026-12.md, owner 2026-12-19).
--
-- A new account (made in the last 3 days) gets 3 days of Premium in every course, once per account and once per
-- normalized email (case, +tags and Gmail dots, as referral_email_key), so deleting the account and signing up
-- again with the same address gives nothing. The passes go through premium_add_pass like every other pass:
-- order_id 'trial:<user>:<course>' (paid once), funded_by 'trial', no amount, so they are never refunded, never
-- count as a purchase and never start Pass-or-extend. They stack after any pass the account already holds.
--
-- A friend's welcome gift from an invite link goes from 3 to 7 days, so an invite still beats signing up alone.

create table if not exists public.premium_trials (
  -- Null once the account is deleted; the email key stays so the trial is not given twice.
  user_id    uuid unique references auth.users (id) on delete set null,
  email_key  text primary key,
  granted_at timestamptz not null default now()
);
alter table public.premium_trials enable row level security;
revoke all on public.premium_trials from anon, authenticated;

-- Called by the signed-in browser after sign-in (assets/premium.js startTrial). True when it gave the trial now.
create or replace function public.premium_start_trial()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_created timestamptz;
  v_email text;
  v_key text;
  v_course text;
begin
  if v_uid is null then return false; end if;
  select u.created_at, u.email into v_created, v_email from auth.users u where u.id = v_uid;
  if v_created is null or v_created < now() - interval '3 days' or coalesce(v_email, '') = '' then
    return false;
  end if;
  v_key := public.referral_email_key(v_email);
  perform pg_advisory_xact_lock(hashtextextended('premium_trials:' || v_key, 0));
  if exists (select 1 from public.premium_trials t where t.email_key = v_key or t.user_id = v_uid) then
    return false;
  end if;
  insert into public.premium_trials (user_id, email_key) values (v_uid, v_key);
  -- Every course premium_add_pass knows. A course added later joins this list in its own migration.
  foreach v_course in array array['nremt', 'ochem', 'anp', 'apbio', 'apchem', 'apphys', 'apcalc', 'apstat', 'apenv',
                                  'appsych', 'apprecalc', 'apcalcbc', 'apmacro', 'apmicro', 'aphug', 'genetics'] loop
    perform public.premium_add_pass(
      p_user => v_uid, p_course => v_course, p_pass => 'trial', p_days => 3,
      p_order_id => 'trial:' || v_uid || ':' || v_course, p_funded_by => 'trial');
  end loop;
  return true;
end;
$$;
revoke execute on function public.premium_start_trial() from public, anon;
grant execute on function public.premium_start_trial() to authenticated;

-- As in 2026-10m-referrals.sql, with a 7-day gift (was 3).
create or replace function public.referral_welcome(p_claim bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  select * into r from public.referral_claims c where c.id = p_claim for update;
  if r.id is null or r.friend_id is null or r.course is null or r.welcome_at is not null then
    return;
  end if;
  begin
    perform public.premium_add_pass(
      p_user => r.friend_id, p_course => r.course, p_pass => 'referral-welcome', p_days => 7,
      p_order_id => 'refw:' || r.id, p_funded_by => 'referral');
  exception when others then
    -- Not a course premium_add_pass knows: forget it, so the friend's first
    -- real answer names the course instead.
    if sqlerrm = 'bad pass' then
      update public.referral_claims set course = null where id = r.id;
    end if;
    return;
  end;
  update public.referral_claims set welcome_at = now() where id = r.id;
end;
$$;
revoke execute on function public.referral_welcome(bigint) from public, anon, authenticated;
