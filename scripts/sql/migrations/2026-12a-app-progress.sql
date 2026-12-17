-- The LevlPrep app in ChatGPT and Claude remembers each student's practice across chats (docs/chatgpt-app.md).
-- One row per student and question. user_key is a scrambled id (a hash of the assistant's anonymous user id or of
-- the connection), never an email or name. Only the API Worker writes and reads it, with the service key.
create table if not exists public.app_progress (
  user_key text not null,
  course text not null,
  topic text not null,
  qid text not null,
  right_n int not null default 0,
  wrong_n int not null default 0,
  last_ok boolean not null,
  last_at timestamptz not null default now(),
  primary key (user_key, qid)
);
create index if not exists app_progress_user_course on public.app_progress (user_key, course, last_at desc);
alter table public.app_progress enable row level security;
revoke all on public.app_progress from anon, authenticated;

-- Record a batch of answers: [{ "course": "...", "topic": "...", "qid": "...", "ok": true }]
create or replace function public.app_record(p_user text, p_rows jsonb)
returns void language sql security definer set search_path = public as $$
  insert into public.app_progress as a (user_key, course, topic, qid, right_n, wrong_n, last_ok, last_at)
  select p_user, left(r->>'course', 20), left(r->>'topic', 120), left(r->>'qid', 160),
         case when (r->>'ok')::boolean then 1 else 0 end,
         case when (r->>'ok')::boolean then 0 else 1 end,
         (r->>'ok')::boolean, now()
  from jsonb_array_elements(p_rows) r
  where length(p_user) between 8 and 64 and r ? 'qid' and r ? 'ok'
  on conflict (user_key, qid) do update set
    right_n = a.right_n + excluded.right_n,
    wrong_n = a.wrong_n + excluded.wrong_n,
    last_ok = excluded.last_ok,
    last_at = now();
$$;
revoke all on function public.app_record(text, jsonb) from public, anon, authenticated;
