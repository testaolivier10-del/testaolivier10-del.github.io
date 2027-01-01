-- Reading what students report, and what the site breaks on.
--
-- Both tables are written through `security definer` functions and have RLS on
-- with no policies at all, so nothing reaching them through the API can read
-- them — including this website. The service role in the Supabase SQL editor
-- bypasses RLS, so these run there and only there:
--
--   Supabase dashboard -> SQL Editor -> New query -> paste -> Run
--
-- scripts/sql/schema.sql creates what these read. Nothing below writes
-- anything except section 4, which is the only way to close a report.

-- ===========================================================================
-- QUESTION REPORTS
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- 1. The queue: what is open, worst first.
--
-- Sorted by how many people said the same thing, because a question three
-- separate readers flagged is far more likely to be genuinely wrong than one
-- somebody disagreed with once. A 'wrong-answer' report outranks a typo at the
-- same count for the obvious reason.
-- ---------------------------------------------------------------------------
select
  course,
  question_id,
  count(*)                                              as reports,
  count(*) filter (where reason = 'wrong-answer')       as says_key_is_wrong,
  array_agg(distinct reason)                            as reasons,
  max(created_at)                                       as last_reported,
  array_agg(note) filter (where note is not null)       as notes
from public.question_reports
where status = 'open'
group by course, question_id
order by says_key_is_wrong desc, reports desc, last_reported desc;

-- ---------------------------------------------------------------------------
-- 2. Resolving an NREMT report to the actual question.
--
-- question_id is the permanent id from nremt/assets/questions.json, not a
-- position in it, so this stays correct after the bank is edited. There is no
-- copy of the bank in the database, so this prints the id and you look it up:
--
--   grep -o '{"id":123,[^\n]*' nremt/assets/questions.json
--
-- For ochem the reference is '<engine id>:<hash of the stem>'. The engine id
-- locates it; if the hash no longer matches the stem there, the question has
-- been edited since and the report is probably already dealt with.
-- ---------------------------------------------------------------------------
select course, question_id, reason, note, created_at
from public.question_reports
where status = 'open'
order by created_at desc
limit 50;

-- ---------------------------------------------------------------------------
-- 3. Is reporting being used at all?
--
-- The number to watch after shipping it. Zero reports means either a very good
-- bank or a button nobody can find, and those look identical from here — check
-- it against the report-opened / report-sent analytics events, which say
-- whether people open the dialog and then abandon it.
-- ---------------------------------------------------------------------------
select
  date_trunc('week', created_at)::date as week,
  course,
  count(*)                             as reports,
  count(distinct question_id)          as distinct_questions
from public.question_reports
group by 1, 2
order by 1 desc, 2;

-- ---------------------------------------------------------------------------
-- 4. Closing one. The only write in this file.
--
-- 'fixed' if the question was corrected — and then add the correction to
-- changelog.html, dated, because that is what sources.html promises readers
-- happens. 'dismissed' if the question was right after all.
-- ---------------------------------------------------------------------------
-- update public.question_reports
--    set status = 'fixed'
--  where course = 'nremt' and question_id = '123' and status = 'open';

-- ===========================================================================
-- CLIENT ERRORS
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- 5. What is broken, ranked by how many people hit it.
--
-- Grouped by message and position rather than listed raw: one bug on one page
-- produces one row here however many times it fired, which is the difference
-- between a list you read and a list you scroll past.
-- ---------------------------------------------------------------------------
select
  message,
  path,
  source,
  line,
  count(*)        as hits,
  min(created_at) as first_seen,
  max(created_at) as last_seen
from public.client_errors
where created_at > now() - interval '30 days'
group by message, path, source, line
order by hits desc
limit 50;

-- ---------------------------------------------------------------------------
-- 6. Did something break just now?
--
-- Run after a deploy. A new message appearing at the top of this with a
-- first_seen inside the last hour is the deploy.
-- ---------------------------------------------------------------------------
select created_at, path, message, source, line, col, agent
from public.client_errors
order by created_at desc
limit 40;

-- ---------------------------------------------------------------------------
-- 7. Is it one browser?
--
-- The reason the user-agent is collected at all. A bug that is 100% one engine
-- is a compatibility problem and is fixed differently from one that is
-- everywhere.
-- ---------------------------------------------------------------------------
select
  case
    when agent ilike '%firefox%'                      then 'Firefox'
    when agent ilike '%edg/%'                         then 'Edge'
    when agent ilike '%chrome%'                       then 'Chrome'
    when agent ilike '%safari%'                       then 'Safari'
    else 'other'
  end                                                 as browser,
  count(*)                                            as hits,
  count(distinct message)                             as distinct_errors
from public.client_errors
where created_at > now() - interval '30 days'
group by 1
order by hits desc;

-- ---------------------------------------------------------------------------
-- 8. Housekeeping.
--
-- Nothing expires these automatically. An error from four months ago on a page
-- that has been rewritten twice since is noise; delete it rather than letting
-- section 5 keep ranking it.
-- ---------------------------------------------------------------------------
-- delete from public.client_errors where created_at < now() - interval '90 days';

-- ===========================================================================
-- PREMIUM WAITLIST
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- The signal: sign-ups per course, per week, and which card they came from.
-- Read against Umami's premium-interest (clicks) and exam-finish /
-- ochem-session-finish (how many people saw the card). docs/premium.md says
-- what counts as enough.
-- ---------------------------------------------------------------------------
select
  course,
  date_trunc('week', created_at)::date as week,
  count(*)                             as signups,
  count(*) filter (where source = 'results')  as from_nremt_results,
  count(*) filter (where source = 'summary')  as from_ochem_summary
from public.premium_waitlist
group by 1, 2
order by 2 desc, 1;

-- The launch list for one course. Emailed once, with an unsubscribe link, and
-- never used for anything else — see the note on the table in schema.sql.
-- select email from public.premium_waitlist where course = 'nremt' order by created_at;


-- ===========================================================================
-- PREMIUM PASSES
-- ===========================================================================

-- Sales by course and pass, per week.
select course, pass, date_trunc('week', created_at)::date as week,
       count(*) as passes, sum(amount_cents) / 100.0 as revenue
from public.premium_passes
where order_id is not null and refunded_at is null
group by 1, 2, 3
order by 3 desc, 1, 2;

-- THE PREMIUM REPORT: per course, the funnel and what it earned. Last 30
-- days by default; change the interval to taste. Funnel counts are anonymous
-- daily totals (premium_funnel); sales and refunds come from premium_passes.
with f as (
  select course,
         sum(n) filter (where step = 'gate-shown')     as hit_limit,
         sum(n) filter (where step = 'interest')       as opened_dialog,
         sum(n) filter (where step = 'checkout-start') as started_checkout,
         sum(n) filter (where step = 'checkout-paid')  as paid_in_page
  from public.premium_funnel
  where day > current_date - 30
  group by course
), s as (
  select course,
         count(*) filter (where order_id is not null)                          as sales,
         count(*) filter (where order_id is not null and refunded_at is not null) as refunds,
         round(coalesce(sum(amount_cents) filter (where order_id is not null and refunded_at is null), 0) / 100.0, 2) as net_revenue,
         count(distinct user_id) filter (where expires_at > now() and refunded_at is null) as active_now
  from public.premium_passes
  where created_at > now() - interval '30 days' or expires_at > now()
  group by course
)
select c.course, f.hit_limit, f.opened_dialog, f.started_checkout, f.paid_in_page,
       s.sales, s.refunds, s.net_revenue, s.active_now
from (values ('nremt'), ('ochem'), ('anp'), ('apbio'), ('apchem'), ('apphys'), ('apcalc'), ('apstat'), ('apenv'), ('appsych'), ('apprecalc'), ('apcalcbc'), ('apmacro'), ('apmicro'), ('aphug'), ('genetics'), ('biochemistry'), ('microbiology'), ('cellbiology'), ('generalchemistry'), ('collegephysics'), ('evolution'), ('generalbiology'), ('biostatistics'), ('humanphysiology'), ('ecology'), ('immunology'), ('collegecalculus'), ('intropsychology'), ('sociology'), ('developmentalpsychology'), ('nutrition')) as c(course)
left join f using (course)
left join s using (course)
order by c.course;

-- Launch-day grant: every account that existed before launch gets 30 days of
-- Premium in every course (docs/premium.md, "Existing users"). Run once.
-- insert into public.premium_passes (user_id, course, pass, expires_at)
-- select u.id, c.course, 'grant', now() + interval '30 days'
-- from auth.users u cross join (values ('nremt'), ('ochem'), ('anp'), ('apbio'), ('apchem'), ('apphys'), ('apcalc'), ('apstat'), ('apenv'), ('appsych'), ('apprecalc'), ('apcalcbc'), ('apmacro'), ('apmicro'), ('aphug'), ('genetics'), ('biochemistry'), ('microbiology'), ('cellbiology'), ('generalchemistry'), ('collegephysics'), ('evolution'), ('generalbiology'), ('biostatistics'), ('humanphysiology'), ('ecology'), ('immunology'), ('collegecalculus'), ('intropsychology'), ('sociology'), ('developmentalpsychology'), ('nutrition')) as c(course);

-- Pass-or-extend (NREMT): extend a student who failed until they pass.
-- insert into public.premium_passes (user_id, course, pass, expires_at)
-- values ('<user id>', 'nremt', 'guarantee', now() + interval '90 days');


-- PASS-GUARANTEE CLAIMS: every claim, newest first. For each, search the
-- National Registry's public certification lookup (nremt.org) for the name
-- and state. Someone listed as certified before their claim's exam date did
-- not fail it; end their extension with:
--   update premium_passes set refunded_at = now()
--    where user_id = '<user_id>' and pass = 'guarantee';
select c.created_at::date as claimed, c.exam_date, c.legal_name, c.state, c.user_id,
       p.expires_at::date as extension_ends
from public.premium_guarantee_claims c
left join public.premium_passes p
  on p.user_id = c.user_id and p.pass = 'guarantee' and p.refunded_at is null
order by c.created_at desc;


-- ===========================================================================
-- AI FREE-RESPONSE GRADER (docs/frq-grader.md)
-- ===========================================================================
-- Which grader answered, per day, with Claude's token use and what it cost
-- in prepaid credits. claude = graded by Claude; backup = Claude failed (no
-- key, credits used up, rate limit, outage) and Workers AI graded it; none =
-- both failed and the student scored themselves; cached = the same answer
-- again, free. Fallback rate = (backup + none) / (claude + backup + none).
-- The dollar column uses Claude Haiku 5.5 list prices ($0.10 in, $0.50 out,
-- cache writes 1.25x, cache reads 0.1x of input, per million tokens, checked
-- 2026-10-20); change them if FRQ_GRADER_MODEL names another model.
select day,
       sum(n) filter (where grader = 'claude') as claude,
       sum(n) filter (where grader = 'backup') as backup,
       sum(n) filter (where grader = 'none')   as none,
       sum(n) filter (where grader = 'cached') as cached,
       round(100.0 * sum(n) filter (where grader in ('backup', 'none'))
             / nullif(sum(n) filter (where grader in ('claude', 'backup', 'none')), 0)) as fallback_pct,
       round((sum(input_tokens) * 0.10 + sum(output_tokens) * 0.50
              + sum(cache_write_tokens) * 0.125 + sum(cache_read_tokens) * 0.01) / 1e6, 4) as credit_dollars
from public.frq_grade_counts
where day > current_date - 14
group by day
order by day desc;
