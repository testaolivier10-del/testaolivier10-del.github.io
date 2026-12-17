-- Class Premium refunds from the teacher page (owner 2026-12-02): the Settings card needs to know whether the newest
-- paid order can still be refunded (7 days, worker/src/class-premium.js classPremiumRefund). Idempotent.

create or replace function public.class_premium_state(p_class uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
           'seats', coalesce(sum(p.seats), 0),
           'expires_at', max(p.expires_at),
           'members', (select count(*) from public.class_members m where m.class_id = p_class),
           'refundable_until', (select max(r.created_at) + interval '7 days' from public.class_premium r
                                 where r.class_id = p_class and r.refunded_at is null and r.order_id is not null
                                   and coalesce(r.amount_cents, 0) > 0 and r.created_at > now() - interval '7 days'))
    from public.class_premium p
   where p.class_id = p_class and p.refunded_at is null and p.expires_at > now();
$$;

-- The once-a-year ending email for Class Premium (owner 2026-12-02, worker/src/class-premium.js runClassEnding):
-- sent about five weeks before June 30, once per order.
alter table public.class_premium add column if not exists ending_reminded_at timestamptz;
