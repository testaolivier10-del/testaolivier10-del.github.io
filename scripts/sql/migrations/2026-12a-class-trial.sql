-- Teacher classes: the 30-day free trial, Class Premium as the way to keep assigning, and summaries that survive a
-- second device (owner 2026-12-01; docs/teacher-classes.md, "Trial and paid classes").
--
-- Trial: once per teacher. It starts when one of their classes reaches 5 students (the teacher and co-teachers are
-- not counted) and runs 30 days. While it runs, every student in that teacher's classes has Premium for the class's
-- course (through class_premium_until, so my_premium, the site and the vault all follow).
-- After it: new assignments need Class Premium on that class (teach_save_assignment refuses them). Nothing else
-- changes: the class, its results and every student's own free account stay.
-- Summaries: class_push merges the new summary into the stored one, so a device that has not seen an attempt (a
-- phone after a quiz on a school Chromebook) can no longer erase it.
-- Idempotent: safe to run again.

create table if not exists public.teacher_trials (
  teacher_id uuid primary key references auth.users(id) on delete cascade,
  class_id   uuid references public.classes(id) on delete set null,
  started_at timestamptz not null default now(),
  ends_at    timestamptz not null
);
alter table public.teacher_trials enable row level security;
revoke all on public.teacher_trials from anon, authenticated;

-- Students in a class, not counting its teacher.
create or replace function public.class_student_count(p_class uuid)
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::integer from public.class_members m join public.classes c on c.id = m.class_id
   where m.class_id = p_class and m.student_id <> c.teacher_id;
$$;

-- Starts the owner's trial when this class has 5 students and the owner never had one.
create or replace function public.class_trial_maybe_start(p_class uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.teacher_trials (teacher_id, class_id, started_at, ends_at)
  select c.teacher_id, c.id, now(), now() + interval '30 days'
    from public.classes c
   where c.id = p_class and not c.archived and public.class_student_count(c.id) >= 5
  on conflict (teacher_id) do nothing;
end;
$$;

-- For the teacher's page: { state: waiting | active | ended, ends_at, students, needed }.
create or replace function public.class_trial_state(p_class uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
           'state', case when t.teacher_id is null then 'waiting' when t.ends_at > now() then 'active' else 'ended' end,
           'ends_at', t.ends_at, 'students', public.class_student_count(c.id), 'needed', 5)
    from public.classes c
    left join public.teacher_trials t on t.teacher_id = c.teacher_id
   where c.id = p_class;
$$;

-- New work may be assigned: paid seats, a running trial, or a trial not started yet.
create or replace function public.class_can_assign(p_class uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((public.class_premium_state(p_class)->>'seats')::integer, 0) > 0
      or coalesce(public.class_trial_state(p_class)->>'state', 'waiting') <> 'ended';
$$;

-- The latest a class's cover lasts for this user in this course: paid seats (in the order students joined), or
-- the class owner's running trial (every student, the teacher and co-teachers).
create or replace function public.class_premium_until(p_user uuid, p_course text)
returns timestamptz language sql stable security definer set search_path = public as $$
  select greatest(
    (select max((st->>'expires_at')::timestamptz)
       from public.classes c
      cross join lateral public.class_premium_state(c.id) st
      where c.course = p_course and not c.archived
        and (st->>'seats')::integer > 0
        and (c.teacher_id = p_user
             or exists (select 1 from public.class_coteachers t where t.class_id = c.id and t.user_id = p_user)
             or exists (select 1 from public.class_members me
                         where me.class_id = c.id and me.student_id = p_user
                           and (select count(*) from public.class_members o
                                 where o.class_id = c.id
                                   and (o.joined_at, o.student_id) <= (me.joined_at, me.student_id)) <= (st->>'seats')::integer))),
    (select max(tt.ends_at)
       from public.classes c
       join public.teacher_trials tt on tt.teacher_id = c.teacher_id and tt.ends_at > now()
      where c.course = p_course and not c.archived
        and (c.teacher_id = p_user
             or exists (select 1 from public.class_coteachers t where t.class_id = c.id and t.user_id = p_user)
             or exists (select 1 from public.class_members me where me.class_id = c.id and me.student_id = p_user))));
$$;

create or replace function public.my_premium()
returns table (course text, expires_at timestamptz)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_course text;
  v_end timestamptz;
  v_next timestamptz;
  v_class timestamptz;
  i integer;
begin
  if v_uid is null then
    return;
  end if;
  for v_course in
    select distinct p.course from public.premium_passes p
     where p.user_id = v_uid and p.refunded_at is null
       and p.starts_at <= now() and p.expires_at > now()
    union
    select distinct c.course from public.classes c
     where not c.archived
       and (c.teacher_id = v_uid
            or exists (select 1 from public.class_coteachers t where t.class_id = c.id and t.user_id = v_uid)
            or exists (select 1 from public.class_members m where m.class_id = c.id and m.student_id = v_uid))
       and (exists (select 1 from public.class_premium cp
                     where cp.class_id = c.id and cp.refunded_at is null and cp.expires_at > now())
            or exists (select 1 from public.teacher_trials tt where tt.teacher_id = c.teacher_id and tt.ends_at > now()))
  loop
    select max(p.expires_at) into v_end from public.premium_passes p
     where p.user_id = v_uid and p.course = v_course and p.refunded_at is null
       and p.starts_at <= now() and p.expires_at > now();
    if v_end is not null then
      for i in 1..50 loop
        select max(p.expires_at) into v_next from public.premium_passes p
         where p.user_id = v_uid and p.course = v_course and p.refunded_at is null
           and p.starts_at <= v_end + interval '1 minute' and p.expires_at > v_end;
        exit when v_next is null;
        v_end := v_next;
      end loop;
    end if;
    v_class := public.class_premium_until(v_uid, v_course);
    if v_class is not null and (v_end is null or v_class > v_end) then v_end := v_class; end if;
    if v_end is not null then
      course := v_course;
      expires_at := v_end;
      return next;
    end if;
  end loop;
end;
$$;

create or replace function public.class_join(p_code text, p_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.classes;
begin
  if auth.uid() is null then return null; end if;
  if p_name is null or length(btrim(p_name)) < 1 or length(p_name) > 60 then return null; end if;
  if not exists (select 1 from public.class_members m join public.classes k on k.id = m.class_id where m.student_id = auth.uid() and k.code = upper(btrim(p_code)))
     and not public.class_code_try() then return null; end if;
  select * into c from public.classes where code = upper(btrim(p_code)) and not archived;
  if not found then return null; end if;
  if (select count(*) from public.class_members where class_id = c.id) >= 400 then return null; end if;
  if (select count(*) from public.class_members where student_id = auth.uid()) >= 20 then return null; end if;
  insert into public.class_members (class_id, student_id, name)
  values (c.id, auth.uid(), btrim(p_name))
  on conflict (class_id, student_id) do update set name = excluded.name;
  perform public.class_trial_maybe_start(c.id);
  return jsonb_build_object('id', c.id, 'course', c.course);
end;
$$;

create or replace function public.teach_save_assignment(p_class uuid, p_id uuid, p_data jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null or public.class_role(p_class) is null then return null; end if;
  if coalesce(p_data->>'kind', '') not in ('practice', 'review', 'mastery', 'exam', 'frq') then return null; end if;
  if length(coalesce(p_data->>'title', '')) not between 1 and 120 then return null; end if;
  if octet_length(coalesce(p_data->'spec', '{}'::jsonb)::text) > 20000 then return null; end if;
  if not public.class_students_ok(p_data->'students') then return null; end if;
  if p_id is null then
    -- After the free trial, new work needs Class Premium on this class (edits to existing work stay open).
    if not public.class_can_assign(p_class) then return null; end if;
    if (select count(*) from public.class_assignments where class_id = p_class) >= 500 then return null; end if;
    insert into public.class_assignments (class_id, kind, title, spec, opens_at, due_at, late_until, required, students)
    values (p_class, p_data->>'kind', p_data->>'title', coalesce(p_data->'spec', '{}'::jsonb),
            coalesce((p_data->>'opens_at')::timestamptz, now()), (p_data->>'due_at')::timestamptz,
            (p_data->>'late_until')::timestamptz, coalesce((p_data->>'required')::boolean, true),
            case when jsonb_typeof(p_data->'students') = 'array' then p_data->'students' else null end)
    returning id into v_id;
  else
    update public.class_assignments
       set kind = p_data->>'kind', title = p_data->>'title', spec = coalesce(p_data->'spec', '{}'::jsonb),
           opens_at = coalesce((p_data->>'opens_at')::timestamptz, opens_at), due_at = (p_data->>'due_at')::timestamptz,
           late_until = (p_data->>'late_until')::timestamptz, required = coalesce((p_data->>'required')::boolean, true),
           students = case when jsonb_typeof(p_data->'students') = 'array' then p_data->'students' else null end,
           updated_at = now()
     where id = p_id and class_id = p_class
    returning id into v_id;
  end if;
  return v_id;
end;
$$;

-- Everything the teacher's page needs in one read, for the owner or a co-teacher.
create or replace function public.teach_class_report(p_class uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
           'class', jsonb_build_object('id', c.id, 'course', c.course, 'name', c.name, 'code', c.code,
                                       'unit_order', c.unit_order, 'current_unit', c.current_unit,
                                       'archived', c.archived, 'created_at', c.created_at,
                                       'role', public.class_role(c.id), 'owner_name', op.display_name,
                                       'coteach_code', case when c.teacher_id = auth.uid() then c.coteach_code end,
                                       'dept_shared', c.dept_shared, 'hide_scores', c.hide_scores,
                                       'premium', public.class_premium_state(c.id),
                                       'trial', public.class_trial_state(c.id),
                                       'can_assign', public.class_can_assign(c.id)),
           'coteachers', coalesce((select jsonb_agg(jsonb_build_object('id', t.user_id, 'name', coalesce(tp.display_name, 'Teacher'), 'added_at', t.added_at) order by t.added_at)
                       from public.class_coteachers t left join public.teacher_profiles tp on tp.user_id = t.user_id where t.class_id = c.id), '[]'::jsonb),
           'announcements', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'body', n.body, 'created_at', n.created_at,
                         'author', coalesce(np.display_name, 'Teacher'), 'mine', n.author_id = auth.uid()) order by n.created_at desc)
                       from (select * from public.class_announcements where class_id = c.id order by created_at desc limit 50) n
                       left join public.teacher_profiles np on np.user_id = n.author_id), '[]'::jsonb),
           'members', coalesce((select jsonb_agg(jsonb_build_object(
                         'id', m.student_id, 'name', m.name, 'joined_at', m.joined_at,
                         'extra_days', m.extra_days, 'extra_time', m.extra_time,
                         'summary', m.summary, 'summary_at', m.summary_at) order by m.name)
                       from public.class_members m where m.class_id = c.id), '[]'::jsonb),
           'assignments', coalesce((select jsonb_agg(jsonb_build_object(
                         'id', a.id, 'kind', a.kind, 'title', a.title, 'spec', a.spec,
                         'opens_at', a.opens_at, 'due_at', a.due_at, 'late_until', a.late_until,
                         'required', a.required, 'students', a.students, 'created_at', a.created_at) order by a.opens_at desc)
                       from public.class_assignments a where a.class_id = c.id), '[]'::jsonb))
    from public.classes c
    left join public.teacher_profiles op on op.user_id = c.teacher_id
   where c.id = p_class and public.class_role(c.id) is not null;
$$;

-- An attempt's rank: more finished tries, then handed in, then more answers, then the later hand-in.
create or replace function public.class_att_rank(x jsonb)
returns numeric[] language sql immutable as $$
  select array[
    case when jsonb_typeof(x->'past') = 'array' then jsonb_array_length(x->'past') else 0 end,
    case when jsonb_typeof(x->'end') = 'number' and (x->>'end')::numeric > 0 then 1 else 0 end,
    case when jsonb_typeof(x->'n') = 'number' then (x->>'n')::numeric else 0 end,
    case when jsonb_typeof(x->'end') = 'number' then (x->>'end')::numeric else 0 end]::numeric[];
$$;

-- The stored summary and a new one from some device, merged: each attempt's fuller record, the first time each
-- assignment was seen done, every answered question's larger record, the union of exams and picks. Flags and the
-- rest come from the new summary (they are synced with the account, so an un-flag is real).
create or replace function public.class_merge_summary(p_old jsonb, p_new jsonb)
returns jsonb language plpgsql immutable as $$
declare
  o jsonb := p_old;
  n jsonb := p_new;
  k text;
  a jsonb;
  b jsonb;
  att jsonb := '{}'::jsonb;
  done jsonb := '{}'::jsonb;
  items jsonb := '{}'::jsonb;
  exams jsonb;
begin
  if o is null or jsonb_typeof(o) <> 'object' then return n; end if;
  for k in select jsonb_object_keys(case when jsonb_typeof(o->'att') = 'object' then o->'att' else '{}'::jsonb end
                                 || case when jsonb_typeof(n->'att') = 'object' then n->'att' else '{}'::jsonb end) loop
    a := o->'att'->k; b := n->'att'->k;
    if a is null or jsonb_typeof(a) <> 'object' then att := att || jsonb_build_object(k, b);
    elsif b is null or jsonb_typeof(b) <> 'object' then att := att || jsonb_build_object(k, a);
    elsif public.class_att_rank(b) >= public.class_att_rank(a) then att := att || jsonb_build_object(k, b);
    else att := att || jsonb_build_object(k, a); end if;
  end loop;
  for k in select jsonb_object_keys(case when jsonb_typeof(o->'done') = 'object' then o->'done' else '{}'::jsonb end
                                 || case when jsonb_typeof(n->'done') = 'object' then n->'done' else '{}'::jsonb end) loop
    a := o->'done'->k; b := n->'done'->k;
    if a is null or jsonb_typeof(a) <> 'number' then done := done || jsonb_build_object(k, b);
    elsif b is null or jsonb_typeof(b) <> 'number' or (a::text)::numeric < (b::text)::numeric then done := done || jsonb_build_object(k, a);
    else done := done || jsonb_build_object(k, b); end if;
  end loop;
  for k in select jsonb_object_keys(case when jsonb_typeof(o->'items') = 'object' then o->'items' else '{}'::jsonb end
                                 || case when jsonb_typeof(n->'items') = 'object' then n->'items' else '{}'::jsonb end) loop
    a := o->'items'->k; b := n->'items'->k;
    if b is not null and (a is null or jsonb_typeof(a) <> 'array' or jsonb_typeof(b) <> 'array'
                          or coalesce((b->>2)::numeric, 0) >= coalesce((a->>2)::numeric, 0)) then items := items || jsonb_build_object(k, b);
    else items := items || jsonb_build_object(k, a); end if;
  end loop;
  select coalesce(jsonb_agg(e order by (e->>'ts')::numeric), '[]'::jsonb) into exams from (
    select e from (
      select distinct on (e->>'ts', coalesce(e->>'kind', ''), coalesce(e->>'unit', '')) e
        from (select jsonb_array_elements(case when jsonb_typeof(o->'exams') = 'array' then o->'exams' else '[]'::jsonb end) e
              union all
              select jsonb_array_elements(case when jsonb_typeof(n->'exams') = 'array' then n->'exams' else '[]'::jsonb end)) u
       where jsonb_typeof(e) = 'object' and jsonb_typeof(e->'ts') = 'number') d
    order by (e->>'ts')::numeric desc limit 15) l;
  return n || jsonb_build_object(
    'att', att, 'done', done, 'items', items, 'exams', exams,
    'picks', (case when jsonb_typeof(o->'picks') = 'object' then o->'picks' else '{}'::jsonb end)
             || (case when jsonb_typeof(n->'picks') = 'object' then n->'picks' else '{}'::jsonb end),
    'frq', (case when jsonb_typeof(o->'frq') = 'object' then o->'frq' else '{}'::jsonb end)
           || (case when jsonb_typeof(n->'frq') = 'object' then n->'frq' else '{}'::jsonb end),
    'lessons', greatest(case when jsonb_typeof(o->'lessons') = 'number' then (o->>'lessons')::numeric else 0 end,
                        case when jsonb_typeof(n->'lessons') = 'number' then (n->>'lessons')::numeric else 0 end));
end;
$$;

-- The student's own summary for one course, into every class of theirs in it, merged with what was stored.
create or replace function public.class_push(p_course text, p_summary jsonb)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer := 0;
  r record;
  v jsonb;
begin
  if auth.uid() is null or p_summary is null or jsonb_typeof(p_summary) <> 'object' then return 0; end if;
  if octet_length(p_summary::text) > 120000 then return 0; end if;
  for r in select m.class_id, m.summary from public.class_members m join public.classes c on c.id = m.class_id
            where m.student_id = auth.uid() and c.course = p_course and not c.archived loop
    begin
      v := public.class_merge_summary(r.summary, p_summary);
    exception when others then
      v := p_summary;
    end;
    if octet_length(v::text) > 120000 then v := p_summary; end if;
    update public.class_members set summary = v, summary_at = now() where class_id = r.class_id and student_id = auth.uid();
    n := n + 1;
  end loop;
  return n;
end;
$$;

revoke all on function public.class_student_count(uuid) from public, anon, authenticated;
revoke all on function public.class_trial_maybe_start(uuid) from public, anon, authenticated;
revoke all on function public.class_trial_state(uuid) from public, anon, authenticated;
revoke all on function public.class_can_assign(uuid) from public, anon, authenticated;
revoke all on function public.class_att_rank(jsonb) from public, anon, authenticated;
revoke all on function public.class_merge_summary(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.class_premium_until(uuid, text) from public, anon, authenticated;
grant execute on function public.class_premium_until(uuid, text) to service_role;
grant execute on function public.my_premium() to authenticated;
grant execute on function public.class_join(text, text) to authenticated;
grant execute on function public.teach_save_assignment(uuid, uuid, jsonb) to authenticated;
grant execute on function public.teach_class_report(uuid) to authenticated;
grant execute on function public.class_push(text, jsonb) to authenticated;
