-- One more try for one student (docs/grading-2026-12.md, step 4, owner 2026-12-16): the teacher gives a student extra
-- tries on one exam or practice with tries, on top of the assignment's own. Kept with the other changes to one grade.
alter table public.class_grade_changes add column if not exists extra_tries integer not null default 0;
alter table public.class_grade_changes drop constraint if exists class_grade_changes_extra_tries_check;
alter table public.class_grade_changes add constraint class_grade_changes_extra_tries_check check (extra_tries between 0 and 10);

-- As in 2026-12d-grading.sql, with extra tries ('tries' in the patch, 0 to 10).
create or replace function public.teach_grade_set(p_assignment uuid, p_student uuid, p_patch jsonb)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class uuid;
  g public.class_grade_changes;
begin
  if auth.uid() is null or p_patch is null or jsonb_typeof(p_patch) <> 'object' then return false; end if;
  select a.class_id into v_class
    from public.class_assignments a
    join public.class_members m on m.class_id = a.class_id and m.student_id = p_student
   where a.id = p_assignment and (a.students is null or a.students ? p_student::text);
  if v_class is null or public.class_role(v_class) is null then return false; end if;
  select * into g from public.class_grade_changes where assignment_id = p_assignment and student_id = p_student;
  g.excused := coalesce(g.excused, false);
  if p_patch ? 'f' then
    if jsonb_typeof(p_patch->'f') = 'number' and (p_patch->>'f')::numeric between 0 and 1 then g.f := (p_patch->>'f')::numeric; g.excused := false;
    elsif jsonb_typeof(p_patch->'f') = 'null' then g.f := null;
    else return false; end if;
  end if;
  if p_patch ? 'excused' then
    if jsonb_typeof(p_patch->'excused') <> 'boolean' then return false; end if;
    g.excused := (p_patch->>'excused')::boolean;
    if g.excused then g.f := null; end if;
  end if;
  if p_patch ? 'due_at' then g.due_at := (p_patch->>'due_at')::timestamptz; g.due_set_at := now(); end if;
  g.extra_tries := coalesce(g.extra_tries, 0);
  if p_patch ? 'tries' then
    if jsonb_typeof(p_patch->'tries') <> 'number' or (p_patch->>'tries')::numeric not between 0 and 10 then return false; end if;
    g.extra_tries := (p_patch->>'tries')::int;
  end if;
  if g.f is null and not g.excused and g.due_at is null and g.extra_tries = 0 then
    delete from public.class_grade_changes where assignment_id = p_assignment and student_id = p_student;
    return true;
  end if;
  insert into public.class_grade_changes as x (assignment_id, class_id, student_id, f, excused, due_at, due_set_at, extra_tries)
  values (p_assignment, v_class, p_student, g.f, g.excused, g.due_at, g.due_set_at, g.extra_tries)
  on conflict (assignment_id, student_id) do update
    set f = excluded.f, excused = excluded.excused, due_at = excluded.due_at, due_set_at = excluded.due_set_at,
        extra_tries = excluded.extra_tries, updated_at = now();
  return true;
end;
$$;

-- As before, each change carries its extra tries.
create or replace function public.teach_grades(p_class uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
           'rules', c.grade_rules,
           'work', coalesce((select jsonb_agg(jsonb_build_object('a', w.assignment_id, 's', w.student_id, 'at', w.submitted_at,
                         'got', w.score->'got', 'of', w.score->'of', 'graded', w.scored_at is not null, 'posted', w.posted_at is not null))
                       from public.class_frq_work w where w.class_id = c.id), '[]'::jsonb),
           'changes', coalesce((select jsonb_agg(jsonb_build_object('a', g.assignment_id, 's', g.student_id, 'f', g.f, 'excused', g.excused, 'due_at', g.due_at, 'tries', g.extra_tries))
                       from public.class_grade_changes g where g.class_id = c.id), '[]'::jsonb))
    from public.classes c
   where c.id = p_class and public.class_role(c.id) is not null;
$$;

-- As before; a student's change also carries extra tries, so the class runner lets them take it again.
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
               'due_at', coalesce(g.due_at, a.due_at + make_interval(days => m.extra_days)),
               'late_until', greatest(a.late_until + make_interval(days => m.extra_days), g.due_at),
               'required', a.required,
               'change', case when g.f is not null or g.excused or g.extra_tries > 0 then jsonb_build_object('f', g.f, 'excused', g.excused, 'tries', g.extra_tries) end,
               'work', case when a.kind = 'frq' then (select jsonb_build_object('at', w.submitted_at,
                          'again', w.scored_at is not null and g.due_at > now() and g.due_set_at > w.scored_at,
                          'score', case when w.posted_at is not null then w.score end)
                          from public.class_frq_work w where w.assignment_id = a.id and w.student_id = m.student_id) end,
               'free_until', public.class_free_until(c.id, a.created_at, coalesce(g.due_at, a.due_at + make_interval(days => m.extra_days)),
                                                     greatest(a.late_until + make_interval(days => m.extra_days), g.due_at))) order by a.due_at nulls last)
             from public.class_assignments a
             left join public.class_grade_changes g on g.assignment_id = a.id and g.student_id = m.student_id
            where a.class_id = c.id and a.opens_at <= now()
              and (a.students is null or a.students ? m.student_id::text)), '[]'::jsonb))
           order by m.joined_at), '[]'::jsonb)
    from public.class_members m
    join public.classes c on c.id = m.class_id and not c.archived
    left join public.teacher_profiles p on p.user_id = c.teacher_id
   where m.student_id = auth.uid() and auth.uid() is not null;
$$;
