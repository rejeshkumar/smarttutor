-- Section quick checks and key words.
--
-- * lesson_pages.key_terms: the words to remember on a page, each with a short meaning,
--   highlighted in the lesson and listed per chapter for revision.
-- * quiz_attempts: one quick check a learner took at the end of a section (up to 3 questions
--   picked from the section's published questions). The learner must get 2 of 3 right to open
--   the next section; they can try again as often as they like.
-- * Learners never read quiz_questions directly, because the correct answer sits on the row.
--   They go through these functions instead:
--     chapter_quiz_status()   which sections have a quick check, and which the learner passed
--     start_section_quiz()    picks the questions (without answers) and opens an attempt
--     answer_section_quiz()   checks one answer, and scores the attempt after the last one

-- ---------------------------------------------------------------------------
-- Key words
-- ---------------------------------------------------------------------------
alter table public.lesson_pages
  add column key_terms jsonb not null default '[]'::jsonb
    check (jsonb_typeof(key_terms) = 'array' and jsonb_array_length(key_terms) <= 8);

-- ---------------------------------------------------------------------------
-- Quiz attempts
-- ---------------------------------------------------------------------------
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  section_id uuid not null references public.sections(id) on delete cascade,
  question_ids uuid[] not null check (cardinality(question_ids) between 1 and 5),
  -- {"<question id>": <chosen option>, ...}
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'),
  score int,
  total int not null,
  passed boolean,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index quiz_attempts_student_section_idx on public.quiz_attempts(student_id, section_id, created_at desc);
create index quiz_attempts_section_idx on public.quiz_attempts(section_id);

alter table public.quiz_attempts enable row level security;

-- Learners, their parents and assigned teachers read attempts; writes go through the functions below.
create policy "quiz_attempts: read accessible" on public.quiz_attempts
  for select to authenticated using (public.can_read_student(student_id));
revoke all on public.quiz_attempts from anon, authenticated;
grant select on public.quiz_attempts to authenticated;

-- Pass mark: 2 of 3 (two thirds, rounded up; 1 of 1, 2 of 2).
create or replace function public.quiz_pass_mark(p_total int)
returns int language sql immutable set search_path = '' as $$
  select ceil(p_total * 2 / 3.0)::int;
$$;

-- A section's quiz pool: published questions on a section of a published subject.
create or replace function public.section_quiz_pool(p_section_id uuid)
returns setof public.quiz_questions language sql stable security definer set search_path = '' as $$
  select q.* from public.quiz_questions q
  join public.sections s on s.id = q.section_id
  join public.chapters c on c.id = s.chapter_id
  where q.section_id = p_section_id
    and q.content_status = 'published'
    and public.is_published_version(c.curriculum_version_id);
$$;
revoke execute on function public.section_quiz_pool(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Which sections of a chapter have a quick check, and whether the learner passed it.
-- ---------------------------------------------------------------------------
create or replace function public.chapter_quiz_status(p_student_id uuid, p_chapter_id uuid)
returns table (section_id uuid, question_count int, passed boolean, best_score int, attempts int)
language sql stable security definer set search_path = '' as $$
  select s.id,
         least((select count(*) from public.section_quiz_pool(s.id)), 3)::int,
         coalesce(bool_or(a.passed), false),
         max(a.score),
         count(a.id) filter (where a.completed_at is not null)::int
  from public.sections s
  left join public.quiz_attempts a on a.section_id = s.id and a.student_id = p_student_id
  where s.chapter_id = p_chapter_id
    and public.can_read_student(p_student_id)
  group by s.id;
$$;
revoke execute on function public.chapter_quiz_status(uuid, uuid) from public, anon;
grant execute on function public.chapter_quiz_status(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Start a quick check: up to 3 random published questions from the section, without answers.
-- Returns null when the caller may not learn as this student or the section has no questions.
-- ---------------------------------------------------------------------------
create or replace function public.start_section_quiz(p_student_id uuid, p_section_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_chapter uuid;
  v_ids uuid[];
  v_attempt uuid;
begin
  if not public.can_write_progress(p_student_id) then
    return null;
  end if;
  select chapter_id into v_chapter from public.sections where id = p_section_id;
  select array_agg(id) into v_ids
    from (select id from public.section_quiz_pool(p_section_id) order by random() limit 3) picked;
  if v_chapter is null or v_ids is null then
    return null;
  end if;

  insert into public.quiz_attempts (student_id, chapter_id, section_id, question_ids, total)
  values (p_student_id, v_chapter, p_section_id, v_ids, cardinality(v_ids))
  returning id into v_attempt;

  return jsonb_build_object(
    'attempt_id', v_attempt,
    'pass_mark', public.quiz_pass_mark(cardinality(v_ids)),
    'questions', (
      select jsonb_agg(jsonb_build_object('id', q.id, 'prompt', q.prompt, 'options', q.options) order by o.n)
      from unnest(v_ids) with ordinality as o(id, n)
      join public.quiz_questions q on q.id = o.id));
end;
$$;
revoke execute on function public.start_section_quiz(uuid, uuid) from public, anon;
grant execute on function public.start_section_quiz(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Answer one question of an open attempt. Each question can be answered once. Returns whether
-- it was right, the right option and the explanation; after the last question also the score.
-- ---------------------------------------------------------------------------
create or replace function public.answer_section_quiz(p_attempt_id uuid, p_question_id uuid, p_option int)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_attempt public.quiz_attempts;
  v_question public.quiz_questions;
  v_answers jsonb;
  v_score int;
  v_done boolean := false;
begin
  select * into v_attempt from public.quiz_attempts where id = p_attempt_id for update;
  if v_attempt.id is null or not public.can_write_progress(v_attempt.student_id) then
    raise exception 'quiz attempt not found' using errcode = '42501';
  end if;
  if not (p_question_id = any(v_attempt.question_ids)) then
    raise exception 'question is not part of this attempt' using errcode = '22023';
  end if;
  select * into v_question from public.quiz_questions where id = p_question_id;
  if v_question.id is null then
    raise exception 'question not found' using errcode = '22023';
  end if;
  if p_option is null or p_option < 0 or p_option >= jsonb_array_length(v_question.options) then
    raise exception 'option out of range' using errcode = '22023';
  end if;

  v_answers := v_attempt.answers;
  if v_attempt.completed_at is null and not (v_answers ? p_question_id::text) then
    v_answers := v_answers || jsonb_build_object(p_question_id::text, p_option);
    if (select count(*) from jsonb_object_keys(v_answers)) >= v_attempt.total then
      select count(*) into v_score
        from public.quiz_questions q
        where q.id = any(v_attempt.question_ids)
          and (v_answers ->> q.id::text)::int = q.correct_option;
      v_done := true;
    end if;
    update public.quiz_attempts
      set answers = v_answers,
          score = case when v_done then v_score else score end,
          passed = case when v_done then v_score >= public.quiz_pass_mark(total) else passed end,
          completed_at = case when v_done then now() else completed_at end
      where id = p_attempt_id
      returning * into v_attempt;
  end if;

  return jsonb_build_object(
    'correct', (v_answers ->> p_question_id::text)::int = v_question.correct_option,
    'correct_option', v_question.correct_option,
    'explanation', v_question.explanation,
    'done', v_attempt.completed_at is not null,
    'score', v_attempt.score,
    'total', v_attempt.total,
    'passed', v_attempt.passed);
end;
$$;
revoke execute on function public.answer_section_quiz(uuid, uuid, int) from public, anon;
grant execute on function public.answer_section_quiz(uuid, uuid, int) to authenticated;
