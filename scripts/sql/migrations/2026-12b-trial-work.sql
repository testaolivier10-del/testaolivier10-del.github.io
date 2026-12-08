-- Work assigned during a teacher's free trial stays unlimited until its due date (owner 2026-12-02;
-- docs/teacher-classes.md, "Trial and paid classes"). Each assignment gets free_until: for one made while the
-- class owner's trial ran, the later of its due date and late window (with the student's extra days), never
-- earlier than the trial's end. premium.js unlocks only that assignment's own page until then (classWork).
-- Idempotent.

create or replace function public.class_free_until(p_class uuid, p_created timestamptz, p_due timestamptz, p_late timestamptz)
returns timestamptz language sql stable security definer set search_path = public as $$
  select case when t.teacher_id is not null and p_created >= t.started_at and p_created < t.ends_at
              then greatest(t.ends_at, p_due, p_late) end
    from public.classes c
    left join public.teacher_trials t on t.teacher_id = c.teacher_id
   where c.id = p_class;
$$;

create or replace function public.class_mine()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id, 'course', c.course, 'name', c.name, 'teacher', p.display_name,
           'unit_order', c.unit_order, 'current_unit', c.current_unit, 'joined_at', m.joined_at,
           'extra_time', m.extra_time, 'hide_scores', c.hide_scores,
           'live', exists (select 1 from public.class_live l where l.class_id = c.id),
           'announcements', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'body', n.body, 'created_at', n.created_at) order by n.created_at desc)
             from (select * from public.class_announcements where class_id = c.id order by created_at desc limit 5) n), '[]'::jsonb),
           'assignments', coalesce((select jsonb_agg(jsonb_build_object(
               'id', a.id, 'kind', a.kind, 'title', a.title, 'spec', a.spec, 'opens_at', a.opens_at,
               'due_at', a.due_at + make_interval(days => m.extra_days),
               'late_until', a.late_until + make_interval(days => m.extra_days),
               'required', a.required,
               'free_until', public.class_free_until(c.id, a.created_at, a.due_at + make_interval(days => m.extra_days),
                                                     a.late_until + make_interval(days => m.extra_days))) order by a.due_at nulls last)
             from public.class_assignments a
            where a.class_id = c.id and a.opens_at <= now()
              and (a.students is null or a.students ? m.student_id::text)), '[]'::jsonb))
           order by m.joined_at), '[]'::jsonb)
    from public.class_members m
    join public.classes c on c.id = m.class_id and not c.archived
    left join public.teacher_profiles p on p.user_id = c.teacher_id
   where m.student_id = auth.uid() and auth.uid() is not null;
$$;

revoke all on function public.class_free_until(uuid, timestamptz, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.class_mine() to authenticated;
