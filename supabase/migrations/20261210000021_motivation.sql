-- Motivation: XP and levels, daily streaks with a streak freeze, badges, and a daily
-- 60-second challenge.
--
-- * XP is worked out from what the learner already did, so nothing can drift out of step:
--     a finished page                     10 XP
--     a quick check passed (first time)   20 XP per section
--     a chapter test handed in            30 XP + up to 70 for the marks; a retake only adds
--                                         what it beats the best earlier try by
--     the daily challenge                 20 XP right (+ up to 10 for speed), 5 XP for a try
--   Level L starts at 50 * L * (L - 1) XP: 0, 100, 300, 600, 1000 ...
-- * A day counts for the streak with at least a minute of learning, or the daily challenge.
--   Streak freeze: one missed day in any 7 days is forgiven; two missed days in a row end it.
--   Today never breaks a streak: it is still open until midnight India time.
-- * student_badges: badges, kept once with the moment they were earned. motivation_summary()
--   hands out new ones each time it runs.
-- * student_motivation: the level and moment the learner last saw, so the app can celebrate a
--   level-up or a new badge once.
-- * daily_challenge_answers: one question a day, the same for every learner in a class, with a
--   60-second clock kept by the server.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.student_badges (
  student_id uuid not null references public.students(id) on delete cascade,
  badge text not null check (char_length(badge) between 1 and 40),
  earned_at timestamptz not null default now(),
  primary key (student_id, badge)
);

create table public.student_motivation (
  student_id uuid primary key references public.students(id) on delete cascade,
  seen_level int not null default 1 check (seen_level >= 1),
  -- Badges earned after this are new to the learner. -infinity: never looked yet.
  seen_at timestamptz not null default '-infinity',
  updated_at timestamptz not null default now()
);

create table public.daily_challenge_answers (
  student_id uuid not null references public.students(id) on delete cascade,
  day date not null,
  grade text not null,
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  started_at timestamptz not null default now(),
  answered_at timestamptz,
  -- Null with answered_at set: the clock ran out.
  chosen_option int,
  correct boolean,
  seconds numeric(5,1),
  xp int not null default 0 check (xp between 0 and 30),
  primary key (student_id, day)
);
create index daily_challenge_answers_day_idx on public.daily_challenge_answers(day, question_id);

alter table public.student_badges enable row level security;
alter table public.student_motivation enable row level security;
alter table public.daily_challenge_answers enable row level security;

-- Learners, their parents and assigned teachers read; writes go through the functions below.
create policy "student_badges: read accessible" on public.student_badges
  for select to authenticated using (public.can_read_student(student_id));
create policy "student_motivation: read accessible" on public.student_motivation
  for select to authenticated using (public.can_read_student(student_id));
create policy "daily_challenge_answers: read accessible" on public.daily_challenge_answers
  for select to authenticated using (public.can_read_student(student_id));

revoke all on public.student_badges, public.student_motivation, public.daily_challenge_answers
  from anon, authenticated;
grant select on public.student_badges, public.student_motivation, public.daily_challenge_answers
  to authenticated;
-- The weekly email and admin pages read with the secret key.
grant select on public.student_badges, public.student_motivation, public.daily_challenge_answers
  to service_role;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.india_today()
returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Kolkata')::date;
$$;

-- Level for a number of XP: level L starts at 50 * L * (L - 1).
create or replace function public.level_for_xp(p_xp int)
returns int language sql immutable set search_path = '' as $$
  select greatest(1, floor((1 + sqrt(1 + 0.08 * greatest(p_xp, 0))) / 2)::int);
$$;

-- True when the caller is the server using the secret key (weekly email).
create or replace function public.is_service_role()
returns boolean language sql stable set search_path = '' as $$
  select coalesce(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '') = 'service_role';
$$;

-- Today's challenge question for a class: a published quick-check question of a published
-- subject, picked the same way for everyone that day. Hard questions only when nothing else is left.
create or replace function public.daily_challenge_question(p_grade text, p_day date)
returns uuid language sql stable security definer set search_path = '' as $$
  select q.id
  from public.quiz_questions q
  join public.chapters c on c.id = q.chapter_id
  join public.curriculum_versions v on v.id = c.curriculum_version_id
  where v.grade = p_grade and v.status = 'published' and q.content_status = 'published'
  order by coalesce(q.difficulty = 'hard', false), md5(q.id::text || p_day::text)
  limit 1;
$$;
revoke execute on function public.daily_challenge_question(text, date) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Daily challenge
-- ---------------------------------------------------------------------------
-- What the challenge screen shows: the question (never its answer while the clock runs), the
-- clock, and once answered, the result and how the class did.
create or replace function public.daily_challenge_view(p_row public.daily_challenge_answers)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'day', p_row.day,
    'question', jsonb_build_object('id', q.id, 'prompt', q.prompt, 'options', q.options),
    'chapter', jsonb_build_object('number', c.chapter_number, 'title', c.title, 'subject', v.subject),
    'started_at', p_row.started_at,
    'now', now(),
    'limit_seconds', 60,
    'answered', p_row.answered_at is not null,
    'result', case when p_row.answered_at is null then null else jsonb_build_object(
      'chosen_option', p_row.chosen_option,
      'correct', p_row.correct,
      'correct_option', q.correct_option,
      'explanation', q.explanation,
      'seconds', p_row.seconds,
      'xp', p_row.xp,
      'class_answered', (select count(*) from public.daily_challenge_answers a
                         where a.day = p_row.day and a.question_id = p_row.question_id and a.answered_at is not null),
      'class_right', (select count(*) from public.daily_challenge_answers a
                      where a.day = p_row.day and a.question_id = p_row.question_id and a.correct))
    end)
  from public.quiz_questions q
  join public.chapters c on c.id = q.chapter_id
  join public.curriculum_versions v on v.id = c.curriculum_version_id
  where q.id = p_row.question_id;
$$;
revoke execute on function public.daily_challenge_view(public.daily_challenge_answers) from public, anon, authenticated;

-- Today's challenge without starting the clock: null when there is no question for the class,
-- otherwise whether it was started and answered (with the result).
create or replace function public.daily_challenge_status(p_student_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_row public.daily_challenge_answers;
  v_grade text;
begin
  if not public.can_read_student(p_student_id) then
    return null;
  end if;
  select * into v_row from public.daily_challenge_answers
    where student_id = p_student_id and day = public.india_today();
  if v_row.student_id is not null then
    return jsonb_build_object('available', true, 'started', true, 'answered', v_row.answered_at is not null,
                              'correct', v_row.correct, 'xp', v_row.xp, 'seconds', v_row.seconds);
  end if;
  select grade_level into v_grade from public.students where id = p_student_id;
  return jsonb_build_object('available', public.daily_challenge_question(v_grade, public.india_today()) is not null,
                            'started', false, 'answered', false);
end;
$$;
revoke execute on function public.daily_challenge_status(uuid) from public, anon;
grant execute on function public.daily_challenge_status(uuid) to authenticated;

-- Opens today's challenge and starts the 60-second clock (once: opening it again keeps the
-- first start). Null when the caller may not learn as this student; {"available": false} when
-- the class has no questions yet.
create or replace function public.start_daily_challenge(p_student_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_row public.daily_challenge_answers;
  v_day date := public.india_today();
  v_grade text;
  v_question uuid;
begin
  if not public.can_write_progress(p_student_id) then
    return null;
  end if;
  select * into v_row from public.daily_challenge_answers where student_id = p_student_id and day = v_day;
  if v_row.student_id is null then
    select grade_level into v_grade from public.students where id = p_student_id;
    v_question := public.daily_challenge_question(v_grade, v_day);
    if v_question is null then
      return jsonb_build_object('available', false);
    end if;
    insert into public.daily_challenge_answers (student_id, day, grade, question_id)
    values (p_student_id, v_day, v_grade, v_question)
    on conflict (student_id, day) do nothing;
    select * into v_row from public.daily_challenge_answers where student_id = p_student_id and day = v_day;
  end if;
  return jsonb_build_object('available', true) || public.daily_challenge_view(v_row);
end;
$$;
revoke execute on function public.start_daily_challenge(uuid) from public, anon;
grant execute on function public.start_daily_challenge(uuid) to authenticated;

-- Answers today's challenge once. Pass a null option when the clock ran out. The server's own
-- clock decides the time; 2 seconds of grace cover a slow network.
create or replace function public.answer_daily_challenge(p_student_id uuid, p_option int)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_row public.daily_challenge_answers;
  v_question public.quiz_questions;
  v_seconds numeric;
  v_correct boolean;
  v_xp int;
begin
  if not public.can_write_progress(p_student_id) then
    raise exception 'challenge not found' using errcode = '42501';
  end if;
  select * into v_row from public.daily_challenge_answers
    where student_id = p_student_id and day = public.india_today() for update;
  if v_row.student_id is null then
    raise exception 'start today''s challenge first' using errcode = '22023';
  end if;
  if v_row.answered_at is null then
    select * into v_question from public.quiz_questions where id = v_row.question_id;
    if p_option is not null and (p_option < 0 or p_option >= jsonb_array_length(v_question.options)) then
      raise exception 'option out of range' using errcode = '22023';
    end if;
    v_seconds := least(extract(epoch from now() - v_row.started_at), 999);
    v_correct := p_option is not null and v_seconds <= 62 and p_option = v_question.correct_option;
    v_xp := case
      when v_correct then 20 + round(10 * (60 - least(greatest(v_seconds, 10), 60)) / 50)::int
      else 5 end;
    update public.daily_challenge_answers
      set answered_at = now(), chosen_option = case when v_seconds <= 62 then p_option end,
          correct = v_correct, seconds = round(least(v_seconds, 60), 1), xp = v_xp
      where student_id = v_row.student_id and day = v_row.day
      returning * into v_row;
  end if;
  return jsonb_build_object('available', true) || public.daily_challenge_view(v_row);
end;
$$;
revoke execute on function public.answer_daily_challenge(uuid, int) from public, anon;
grant execute on function public.answer_daily_challenge(uuid, int) to authenticated;

-- ---------------------------------------------------------------------------
-- XP, streak and badges
-- ---------------------------------------------------------------------------
-- XP earned, one row per thing done, dated.
create or replace function public.student_xp_events(p_student_id uuid)
returns table (at timestamptz, xp int, kind text)
language sql stable security definer set search_path = '' as $$
  select p.completed_at, 10, 'page'
    from public.lesson_progress p
    where p.student_id = p_student_id and p.completed_at is not null
  union all
  select min(a.completed_at), 20, 'quick_check'
    from public.quiz_attempts a
    where a.student_id = p_student_id and a.passed
    group by a.section_id
  union all
  select t.submitted_at, greatest(t.xp - coalesce(t.best_before, 0), 0), 'chapter_test'
    from (
      select e.submitted_at, x.xp,
             max(x.xp) over (partition by e.chapter_id order by e.submitted_at
                             rows between unbounded preceding and 1 preceding) as best_before
      from public.exam_attempts e
      cross join lateral (select 30 + round(70 * least(coalesce(e.score, e.mcq_score, 0) / e.total_marks, 1))::int as xp) x
      where e.student_id = p_student_id and e.submitted_at is not null
    ) t
  union all
  select d.answered_at, d.xp, 'challenge'
    from public.daily_challenge_answers d
    where d.student_id = p_student_id and d.answered_at is not null;
$$;
revoke execute on function public.student_xp_events(uuid) from public, anon, authenticated;

-- Everything the home screen, the badges page and the weekly email show about motivation, and
-- hands out any badge newly earned. Learners, their parents and teachers may call it, and the
-- server with the secret key.
create or replace function public.motivation_summary(p_student_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_today date := public.india_today();
  v_days date[];
  v_day date;
  v_streak int := 0;
  v_best int := 0;
  v_frozen date;
  v_xp int;
  v_xp_week int;
  v_level int;
  v_pages int;
  v_quick_checks int;
  v_chapters int;
  v_seen public.student_motivation;
  v_week_days int;
begin
  if not (public.can_read_student(p_student_id) or public.is_service_role()) then
    return null;
  end if;

  -- XP
  select coalesce(sum(e.xp), 0), coalesce(sum(e.xp) filter (where e.at >= now() - interval '7 days'), 0)
    into v_xp, v_xp_week
    from public.student_xp_events(p_student_id) e;
  v_level := public.level_for_xp(v_xp);

  -- Streak, walking forward from the first active day.
  select coalesce(array_agg(distinct d order by d), '{}') into v_days from (
    select t.day as d from public.learning_time_daily t where t.student_id = p_student_id and t.seconds >= 60
    union
    select c.day from public.daily_challenge_answers c where c.student_id = p_student_id and c.answered_at is not null
  ) x;
  if cardinality(v_days) > 0 then
    v_day := v_days[1];
    while v_day <= v_today loop
      if v_day = any(v_days) then
        v_streak := v_streak + 1;
        v_best := greatest(v_best, v_streak);
      elsif v_day < v_today then
        if v_streak > 0 and (v_frozen is null or v_day - v_frozen >= 7) then
          v_frozen := v_day;          -- the freeze covers this day
        else
          v_streak := 0;
        end if;
      end if;
      v_day := v_day + 1;
    end loop;
  end if;
  select count(*) into v_week_days from unnest(v_days) d where d > v_today - 7;

  -- Badges
  select count(*) into v_pages from public.lesson_progress
    where student_id = p_student_id and completed_at is not null;
  select count(distinct section_id) into v_quick_checks from public.quiz_attempts
    where student_id = p_student_id and passed;
  select count(*) into v_chapters from (
    select s.chapter_id
    from public.lesson_pages lp
    join public.sections s on s.id = lp.section_id
    left join public.lesson_progress p
      on p.lesson_page_id = lp.id and p.student_id = p_student_id and p.completed_at is not null
    where lp.content_status = 'published'
      and s.chapter_id in (select chapter_id from public.lesson_progress where student_id = p_student_id)
    group by s.chapter_id
    having count(*) = count(p.id)
  ) done;

  insert into public.student_badges (student_id, badge)
  select p_student_id, b.badge from (values
    ('first_page',      v_pages >= 1),
    ('pages_50',        v_pages >= 50),
    ('streak_3',        v_best >= 3),
    ('streak_7',        v_best >= 7),
    ('streak_30',       v_best >= 30),
    ('chapter_done',    v_chapters >= 1),
    ('chapters_3',      v_chapters >= 3),
    ('quick_checks_10', v_quick_checks >= 10),
    ('quick_check_perfect', exists (select 1 from public.quiz_attempts
                                    where student_id = p_student_id and total >= 3 and score = total)),
    ('test_ace',        exists (select 1 from public.exam_attempts
                                where student_id = p_student_id and score is not null
                                  and score / total_marks >= 0.8)),
    ('challenge_first', exists (select 1 from public.daily_challenge_answers
                                where student_id = p_student_id and answered_at is not null)),
    ('challenge_speed', exists (select 1 from public.daily_challenge_answers
                                where student_id = p_student_id and correct and seconds <= 10)),
    ('challenge_7',     (select count(*) from public.daily_challenge_answers
                         where student_id = p_student_id and correct) >= 7),
    ('level_5',         v_level >= 5)
  ) as b(badge, earned)
  where b.earned
  on conflict do nothing;

  insert into public.student_motivation (student_id) values (p_student_id) on conflict do nothing;
  select * into v_seen from public.student_motivation where student_id = p_student_id;

  return jsonb_build_object(
    'xp', v_xp,
    'xp_week', v_xp_week,
    'level', v_level,
    'seen_level', v_seen.seen_level,
    'streak', v_streak,
    'best_streak', v_best,
    'today_active', v_today = any(v_days),
    'active_days_week', v_week_days,
    'freeze_ready', v_frozen is null or v_today - v_frozen >= 7,
    'frozen_on', case when v_frozen > v_today - 7 then v_frozen end,
    'pages', v_pages,
    'quick_checks', v_quick_checks,
    'chapters_done', v_chapters,
    'badges', coalesce((
      select jsonb_agg(jsonb_build_object('badge', b.badge, 'earned_at', b.earned_at,
                                          'new', b.earned_at > v_seen.seen_at) order by b.earned_at)
      from public.student_badges b where b.student_id = p_student_id), '[]'::jsonb));
end;
$$;
revoke execute on function public.motivation_summary(uuid) from public, anon;
grant execute on function public.motivation_summary(uuid) to authenticated, service_role;

-- The learner saw their level and badges: celebrate nothing older again.
create or replace function public.mark_motivation_seen(p_student_id uuid, p_level int)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.can_write_progress(p_student_id) then
    return;
  end if;
  insert into public.student_motivation as m (student_id, seen_level, seen_at)
  values (p_student_id, greatest(coalesce(p_level, 1), 1), now())
  on conflict (student_id) do update
    set seen_level = greatest(coalesce(p_level, 1), 1), seen_at = now(), updated_at = now();
end;
$$;
revoke execute on function public.mark_motivation_seen(uuid, int) from public, anon;
grant execute on function public.mark_motivation_seen(uuid, int) to authenticated;
