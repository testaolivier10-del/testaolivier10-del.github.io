-- Grading for teachers, steps 2 to 4 (owner 2026-12-15; docs/grading-2026-12.md): teacher graded free response with grades
-- posted when the teacher is ready, a weighted gradebook (the class's grade rules) and changes to one student's grade
-- (a new score, excused, more time). Idempotent.

alter table public.classes add column if not exists grade_rules jsonb not null default '{}'::jsonb;
alter table public.class_frq_work add column if not exists posted_at timestamptz;

-- One row per student and assignment the teacher changed by hand. f: the grade they gave, 0 to 1. due_at: more time
-- for this student (due_set_at: when it was given, so a graded free response can be turned in again).
create table if not exists public.class_grade_changes (
  assignment_id uuid not null references public.class_assignments (id) on delete cascade,
  class_id      uuid not null,
  student_id    uuid not null,
  f             numeric,
  excused       boolean not null default false,
  due_at        timestamptz,
  due_set_at    timestamptz,
  updated_at    timestamptz not null default now(),
  primary key (assignment_id, student_id),
  foreign key (class_id, student_id) references public.class_members (class_id, student_id) on delete cascade
);
create index if not exists class_grade_changes_class_idx on public.class_grade_changes (class_id);
alter table public.class_grade_changes enable row level security;
revoke all on table public.class_grade_changes from anon, authenticated;
grant select, insert, update, delete on table public.class_grade_changes to service_role;

-- Everything the gradebook needs beyond teach_class_report: the class's rules, each free response turned in with its
-- score (not the answers), and the changes made by hand.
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
           'changes', coalesce((select jsonb_agg(jsonb_build_object('a', g.assignment_id, 's', g.student_id, 'f', g.f, 'excused', g.excused, 'due_at', g.due_at))
                       from public.class_grade_changes g where g.class_id = c.id), '[]'::jsonb))
    from public.classes c
   where c.id = p_class and public.class_role(c.id) is not null;
$$;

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
  if g.f is null and not g.excused and g.due_at is null then
    delete from public.class_grade_changes where assignment_id = p_assignment and student_id = p_student;
    return true;
  end if;
  insert into public.class_grade_changes as x (assignment_id, class_id, student_id, f, excused, due_at, due_set_at)
  values (p_assignment, v_class, p_student, g.f, g.excused, g.due_at, g.due_set_at)
  on conflict (assignment_id, student_id) do update
    set f = excluded.f, excused = excluded.excused, due_at = excluded.due_at, due_set_at = excluded.due_set_at, updated_at = now();
  return true;
end;
$$;

-- Show graded free responses to their students: one assignment, or the whole class. Returns how many were new.
create or replace function public.teach_frq_post(p_class uuid, p_assignment uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  if auth.uid() is null or public.class_role(p_class) is null then return 0; end if;
  update public.class_frq_work set posted_at = now()
   where class_id = p_class and (p_assignment is null or assignment_id = p_assignment) and scored_at is not null and posted_at is null;
  get diagnostics n = row_count;
  return n;
end;
$$;

-- A student turns in a free response. Closed once the late window (or the time they were given) has passed, and once
-- it is graded, unless the teacher gave more time after grading.
create or replace function public.class_frq_submit(p_assignment uuid, p_answers jsonb)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  a record;
begin
  if auth.uid() is null or p_answers is null or jsonb_typeof(p_answers) <> 'object' then return false; end if;
  if octet_length(p_answers::text) > 60000 then return false; end if;
  select x.id, x.class_id, w.scored_at, g.due_at as more, g.due_set_at,
         greatest(coalesce(x.late_until, x.due_at) + make_interval(days => m.extra_days), g.due_at) as closes into a
    from public.class_assignments x
    join public.class_members m on m.class_id = x.class_id and m.student_id = auth.uid()
    join public.classes c on c.id = x.class_id and not c.archived
    left join public.class_frq_work w on w.assignment_id = x.id and w.student_id = m.student_id
    left join public.class_grade_changes g on g.assignment_id = x.id and g.student_id = m.student_id
   where x.id = p_assignment and x.kind = 'frq' and x.opens_at <= now()
     and (x.students is null or x.students ? auth.uid()::text);
  if a.id is null then return false; end if;
  if a.closes is not null and now() > a.closes then return false; end if;
  if a.scored_at is not null and not (a.more is not null and a.more > now() and a.due_set_at > a.scored_at) then return false; end if;
  insert into public.class_frq_work (assignment_id, class_id, student_id, answers)
    values (a.id, a.class_id, auth.uid(), p_answers)
  on conflict (assignment_id, student_id) do update
    set answers = excluded.answers, submitted_at = now(), score = null, scored_at = null, posted_at = null;
  return true;
end;
$$;

-- The student's own free responses; a score only once it is posted.
create or replace function public.class_frq_mine()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object('assignment', w.assignment_id, 'class', w.class_id, 'submitted_at', w.submitted_at,
                                               'answers', w.answers,
                                               'score', case when w.posted_at is not null then w.score end,
                                               'scored_at', case when w.posted_at is not null then w.scored_at end)
                            order by w.submitted_at desc), '[]'::jsonb)
    from public.class_frq_work w
   where w.student_id = auth.uid() and auth.uid() is not null;
$$;

create or replace function public.teach_frq_work(p_assignment uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object('student', w.student_id, 'answers', w.answers, 'submitted_at', w.submitted_at,
                                               'score', w.score, 'scored_at', w.scored_at, 'posted_at', w.posted_at)
                            order by w.submitted_at), '[]'::jsonb)
    from public.class_frq_work w
    join public.class_assignments a on a.id = w.assignment_id
    join public.classes c on c.id = a.class_id
   where w.assignment_id = p_assignment and auth.uid() is not null
     and (c.teacher_id = auth.uid() or exists (select 1 from public.class_coteachers t where t.class_id = c.id and t.user_id = auth.uid()));
$$;

-- p_score: { points: { <label>: [bool, ...] }, got, of, comment, marked: [<label>, ...], at, done }. done false keeps a
-- score half done (grading one part at a time) out of the gradebook. at: when the answer being graded was turned in, so
-- a score is never put on a newer answer the teacher has not read.
create or replace function public.teach_frq_score(p_assignment uuid, p_student uuid, p_score jsonb)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  s jsonb;
  v_done boolean;
begin
  if auth.uid() is null or p_score is null or jsonb_typeof(p_score) <> 'object' then return false; end if;
  if jsonb_typeof(p_score->'points') is distinct from 'object' or jsonb_typeof(p_score->'got') is distinct from 'number' or jsonb_typeof(p_score->'of') is distinct from 'number' then return false; end if;
  if (p_score->>'got')::numeric < 0 or (p_score->>'got')::numeric > (p_score->>'of')::numeric or (p_score->>'of')::numeric > 100 then return false; end if;
  if octet_length(p_score::text) > 12000 then return false; end if;
  v_done := coalesce((p_score->>'done')::boolean, true);
  s := jsonb_build_object('points', p_score->'points', 'got', p_score->'got', 'of', p_score->'of',
                          'comment', left(coalesce(p_score->>'comment', ''), 2000),
                          'marked', case when jsonb_typeof(p_score->'marked') = 'array' then p_score->'marked' else '[]'::jsonb end);
  update public.class_frq_work w
     set score = s, scored_at = case when v_done then now() end,
         posted_at = case when not v_done then null when c.grade_rules->>'post' = 'now' then coalesce(w.posted_at, now()) else w.posted_at end
    from public.class_assignments a
    join public.classes c on c.id = a.class_id
   where w.assignment_id = p_assignment and w.student_id = p_student and a.id = w.assignment_id
     and (not (p_score ? 'at') or w.submitted_at = (p_score->>'at')::timestamptz)
     and (c.teacher_id = auth.uid() or exists (select 1 from public.class_coteachers t where t.class_id = c.id and t.user_id = auth.uid()));
  return found;
end;
$$;

-- As before, with the rules, changes and turned in work.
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
               'change', case when g.f is not null or g.excused then jsonb_build_object('f', g.f, 'excused', g.excused) end,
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

create or replace function public.teach_update_class(p_class uuid, p_patch jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.classes;
  r text := public.class_role(p_class);
begin
  if r is null then return null; end if;
  select * into c from public.classes where id = p_class;
  if p_patch ? 'name' and length(btrim(p_patch->>'name')) between 1 and 60 then c.name := btrim(p_patch->>'name'); end if;
  if p_patch ? 'unit_order' and jsonb_typeof(p_patch->'unit_order') = 'array' and jsonb_array_length(p_patch->'unit_order') <= 40 and octet_length((p_patch->'unit_order')::text) <= 2000 then c.unit_order := p_patch->'unit_order'; end if;
  if p_patch ? 'current_unit' then c.current_unit := left(p_patch->>'current_unit', 60); end if;
  if p_patch ? 'hide_scores' and jsonb_typeof(p_patch->'hide_scores') = 'boolean' then c.hide_scores := (p_patch->>'hide_scores')::boolean; end if;
  if p_patch ? 'grade_rules' and jsonb_typeof(p_patch->'grade_rules') = 'object' and octet_length((p_patch->'grade_rules')::text) <= 2000 then
    c.grade_rules := p_patch->'grade_rules';
    -- Grades students see right away: everything already graded shows now too.
    if c.grade_rules->>'post' = 'now' then
      update public.class_frq_work set posted_at = now() where class_id = c.id and scored_at is not null and posted_at is null;
    end if;
  end if;
  if r = 'owner' and p_patch ? 'archived' then c.archived := coalesce((p_patch->>'archived')::boolean, c.archived); end if;
  if r = 'owner' and p_patch ? 'dept_shared' then c.dept_shared := coalesce((p_patch->>'dept_shared')::boolean, c.dept_shared); end if;
  if p_patch ? 'dept_stats' and jsonb_typeof(p_patch->'dept_stats') = 'object' and octet_length((p_patch->'dept_stats')::text) <= 4000 then
    c.dept_stats := public.class_clean_stats(p_patch->'dept_stats'); c.dept_stats_at := now();
  end if;
  if coalesce((p_patch->>'new_code')::boolean, false) then c.code := public.class_new_code(); end if;
  update public.classes set name = c.name, unit_order = c.unit_order, current_unit = c.current_unit,
         archived = c.archived, code = c.code, dept_shared = c.dept_shared, dept_stats = c.dept_stats,
         dept_stats_at = c.dept_stats_at, hide_scores = c.hide_scores, grade_rules = c.grade_rules, updated_at = now()
   where id = c.id;
  return jsonb_build_object('id', c.id, 'code', c.code);
end;
$$;

create or replace function public.teach_copy_class(p_class uuid, p_name text, p_shift_days integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  src public.classes;
  c public.classes;
  d interval := make_interval(days => greatest(-400, least(400, coalesce(p_shift_days, 0))));
  q public.class_questions;
  qmap jsonb := '{}'::jsonb;
  v_id uuid;
begin
  if auth.uid() is null or public.class_role(p_class) is null then return null; end if;
  if not exists (select 1 from public.teacher_profiles where user_id = auth.uid()) then return null; end if;
  if p_name is null or length(btrim(p_name)) < 1 or length(p_name) > 60 then return null; end if;
  if (select count(*) from public.classes where teacher_id = auth.uid() and not archived) >= 30 then return null; end if;
  select * into src from public.classes where id = p_class;
  insert into public.classes (teacher_id, course, name, code, unit_order, grade_rules)
  values (auth.uid(), src.course, btrim(p_name), public.class_new_code(), src.unit_order, src.grade_rules)
  returning * into c;
  -- Questions another teacher of the source class wrote become the copier's own, so the copy keeps working.
  for q in select distinct on (cq.id) cq.*
             from public.class_assignments a
             cross join lateral jsonb_array_elements_text(case when jsonb_typeof(a.spec->'controls'->'questions') = 'array' then a.spec->'controls'->'questions' else '[]'::jsonb end) qid
             join public.class_questions cq on cq.id::text = qid
            where a.class_id = p_class and cq.teacher_id <> auth.uid() and cq.course = src.course
              and (cq.teacher_id = src.teacher_id or exists (select 1 from public.class_coteachers t where t.class_id = p_class and t.user_id = cq.teacher_id))
  loop
    insert into public.class_questions (teacher_id, course, topic, unit, type, q, options, correct, why)
    values (auth.uid(), q.course, q.topic, q.unit, q.type, q.q, q.options, q.correct, q.why) returning id into v_id;
    qmap := qmap || jsonb_build_object(q.id::text, v_id::text);
  end loop;
  insert into public.class_assignments (class_id, kind, title, spec, opens_at, due_at, late_until, required, students)
  select c.id, a.kind, a.title,
         case when jsonb_typeof(a.spec->'controls'->'questions') = 'array'
              then jsonb_set(a.spec, '{controls,questions}', (select coalesce(jsonb_agg(coalesce(qmap->>e, e)), '[]'::jsonb) from jsonb_array_elements_text(a.spec->'controls'->'questions') e))
              else a.spec end,
         a.opens_at + d, a.due_at + d, a.late_until + d, a.required, null
    from public.class_assignments a where a.class_id = p_class;
  return jsonb_build_object('id', c.id, 'code', c.code);
end;
$$;

create or replace function public.class_report_get(p_hash text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
           'class', jsonb_build_object('name', c.name, 'course', c.course, 'unit_order', c.unit_order,
                                       'current_unit', c.current_unit),
           'teacher', p.display_name,
           'student', m.name,
           'expires_at', l.expires_at,
           'summary', case when m.summary is null then null else jsonb_build_object(
                         'v', m.summary->'v', 'at', m.summary->'at', 'items', m.summary->'items',
                         'exams', m.summary->'exams', 'frq', m.summary->'frq', 'done', m.summary->'done') end,
           'assignments', coalesce((select jsonb_agg(jsonb_build_object(
               'id', a.id, 'kind', a.kind, 'title', a.title, 'spec', a.spec, 'opens_at', a.opens_at,
               'due_at', coalesce(g.due_at, a.due_at + make_interval(days => m.extra_days)),
               'late_until', greatest(a.late_until + make_interval(days => m.extra_days), g.due_at),
               'required', a.required,
               'change', case when g.f is not null or g.excused then jsonb_build_object('f', g.f, 'excused', g.excused) end,
               'work', case when a.kind = 'frq' then (select jsonb_build_object('at', w.submitted_at,
                          'again', w.scored_at is not null and g.due_at > now() and g.due_set_at > w.scored_at,
                          'score', case when w.posted_at is not null then w.score end)
                          from public.class_frq_work w where w.assignment_id = a.id and w.student_id = m.student_id) end)
               order by a.due_at nulls last)
             from public.class_assignments a
             left join public.class_grade_changes g on g.assignment_id = a.id and g.student_id = m.student_id
            where a.class_id = c.id and a.opens_at <= now()
              and (a.students is null or a.students ? m.student_id::text)), '[]'::jsonb))
    from public.class_report_links l
    join public.class_members m on m.class_id = l.class_id and m.student_id = l.student_id
    join public.classes c on c.id = l.class_id
    left join public.teacher_profiles p on p.user_id = c.teacher_id
   where l.token_hash = p_hash and l.expires_at > now();
$$;

revoke execute on function public.teach_grades(uuid) from public, anon;
grant execute on function public.teach_grades(uuid) to authenticated;
revoke execute on function public.teach_grade_set(uuid, uuid, jsonb) from public, anon;
grant execute on function public.teach_grade_set(uuid, uuid, jsonb) to authenticated;
revoke execute on function public.teach_frq_post(uuid, uuid) from public, anon;
grant execute on function public.teach_frq_post(uuid, uuid) to authenticated;
