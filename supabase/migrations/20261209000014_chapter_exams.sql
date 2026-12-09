-- Chapter tests (exam mode): a school-style paper for one chapter.
--
-- * Section A: multiple-choice questions, 1 mark each, picked from the chapter's published
--   quick-check questions (quiz_questions).
-- * Sections B, C, D: written answers worth 2, 3 and 4 marks, from exam_questions. Each has a
--   model answer and a marking scheme (the points an examiner looks for, with their marks).
-- * exam_attempts: one paper a learner sat. Multiple-choice answers are scored in the database;
--   written answers are marked on the server by AI against the marking scheme, which saves the
--   marks with the server secret key (service_role). Learners can't write marks themselves.
-- * Learners never read exam_questions directly, because the model answer sits on the row.
--   They go through these functions instead:
--     chapter_exam_info()    how many questions the chapter has, so the test can be offered
--     start_chapter_exam()   picks the paper (without answers), or resumes an open one
--     save_exam_answers()    saves typed answers while the learner works
--     submit_chapter_exam()  final answers; scores the multiple-choice part

-- ---------------------------------------------------------------------------
-- Written questions
-- ---------------------------------------------------------------------------
create table public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  section_id uuid references public.sections(id) on delete set null,
  marks int not null check (marks between 2 and 4),
  prompt text not null check (char_length(prompt) between 1 and 1500),
  model_answer text not null check (char_length(model_answer) between 1 and 4000),
  -- [{"point": "Defines work as force × displacement", "marks": 1}, ...]; marks add up to marks
  marking_points jsonb not null check (jsonb_typeof(marking_points) = 'array'
                                       and jsonb_array_length(marking_points) between 1 and 8),
  -- Why the AI check or a reviewer rejected it.
  review_note text check (char_length(review_note) <= 1000),
  content_status public.content_status not null default 'draft',
  source text not null default 'manual' check (source in ('manual', 'ai_draft')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index exam_questions_chapter_idx on public.exam_questions(chapter_id, marks);

create trigger exam_questions_updated_at before update on public.exam_questions
  for each row execute function public.set_updated_at();

alter table public.exam_questions enable row level security;

create policy "exam_questions: editors read" on public.exam_questions
  for select to authenticated
  using (public.has_role(array['content_author','curriculum_approver','admin']::public.app_role[]));
create policy "exam_questions: author edits drafts" on public.exam_questions
  for all to authenticated
  using (public.has_role(array['content_author']::public.app_role[]) and content_status in ('draft','review'))
  with check (public.has_role(array['content_author']::public.app_role[]) and content_status in ('draft','review'));
create policy "exam_questions: approver manages" on public.exam_questions
  for all to authenticated
  using (public.has_role(array['curriculum_approver','admin']::public.app_role[]))
  with check (public.has_role(array['curriculum_approver','admin']::public.app_role[]));

revoke all on public.exam_questions from anon, authenticated;
grant select, insert, update, delete on public.exam_questions to authenticated;
-- The server marks written answers with the secret key.
grant select on public.exam_questions to service_role;

-- ---------------------------------------------------------------------------
-- Attempts
-- ---------------------------------------------------------------------------
create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  -- The paper, in order: multiple-choice (quiz_questions) then written (exam_questions).
  mcq_ids uuid[] not null default '{}',
  written_ids uuid[] not null default '{}',
  -- {"<question id>": <chosen option> | "<typed answer>", ...}
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'),
  duration_minutes int not null check (duration_minutes between 5 and 180),
  total_marks int not null check (total_marks > 0),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  mcq_score int,
  -- Per written question: {"<id>": {"awarded": 2.5, "points": [{"awarded": 1, "comment": ".."}],
  --                                  "feedback": ".."}}
  marking jsonb,
  written_score numeric(5,1),
  score numeric(5,1),
  marked_at timestamptz,
  check (cardinality(mcq_ids) + cardinality(written_ids) between 1 and 40)
);
create index exam_attempts_student_idx on public.exam_attempts(student_id, chapter_id, started_at desc);

alter table public.exam_attempts enable row level security;

-- Learners, their parents and assigned teachers read attempts; writes go through the functions
-- below (learners) or the server secret key (marking).
create policy "exam_attempts: read accessible" on public.exam_attempts
  for select to authenticated using (public.can_read_student(student_id));
revoke all on public.exam_attempts from anon, authenticated;
grant select on public.exam_attempts to authenticated;
grant select, update (marking, written_score, score, marked_at) on public.exam_attempts to service_role;

-- A chapter's multiple-choice pool: published quick-check questions of a published subject.
create or replace function public.chapter_exam_mcq_pool(p_chapter_id uuid)
returns setof public.quiz_questions language sql stable security definer set search_path = '' as $$
  select q.* from public.quiz_questions q
  join public.chapters c on c.id = q.chapter_id
  where q.chapter_id = p_chapter_id
    and q.content_status = 'published'
    and public.is_published_version(c.curriculum_version_id);
$$;
revoke execute on function public.chapter_exam_mcq_pool(uuid) from public, anon, authenticated;

-- A chapter's written pool.
create or replace function public.chapter_exam_written_pool(p_chapter_id uuid)
returns setof public.exam_questions language sql stable security definer set search_path = '' as $$
  select q.* from public.exam_questions q
  join public.chapters c on c.id = q.chapter_id
  where q.chapter_id = p_chapter_id
    and q.content_status = 'published'
    and public.is_published_version(c.curriculum_version_id);
$$;
revoke execute on function public.chapter_exam_written_pool(uuid) from public, anon, authenticated;

-- The paper's shape: how many questions of each kind, the most it will use.
-- Section A 5 × 1, B 3 × 2, C 2 × 3, D 2 × 4 = 25 marks in 45 minutes when the chapter has enough.
create or replace function public.exam_blueprint()
returns table (marks int, wanted int) language sql immutable set search_path = '' as $$
  values (1, 5), (2, 3), (3, 2), (4, 2);
$$;

-- ---------------------------------------------------------------------------
-- What the chapter can offer: available questions per mark value (capped at the blueprint).
-- ---------------------------------------------------------------------------
create or replace function public.chapter_exam_info(p_chapter_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'mcq', least((select count(*) from public.chapter_exam_mcq_pool(p_chapter_id)), 5),
    'written', coalesce((
      select jsonb_object_agg(b.marks::text, least(coalesce(w.n, 0), b.wanted))
      from public.exam_blueprint() b
      left join (select marks, count(*) n from public.chapter_exam_written_pool(p_chapter_id) group by marks) w
        on w.marks = b.marks
      where b.marks > 1), '{}'::jsonb));
$$;
revoke execute on function public.chapter_exam_info(uuid) from public, anon;
grant execute on function public.chapter_exam_info(uuid) to authenticated;

-- The paper as the learner sees it: questions without answers, and their saved answers.
create or replace function public.exam_paper(p_attempt public.exam_attempts)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'attempt_id', p_attempt.id,
    'started_at', p_attempt.started_at,
    'submitted_at', p_attempt.submitted_at,
    'duration_minutes', p_attempt.duration_minutes,
    'total_marks', p_attempt.total_marks,
    'answers', p_attempt.answers,
    'questions', coalesce((
      select jsonb_agg(x.q order by x.n) from (
        select o.n, jsonb_build_object('id', q.id, 'kind', 'mcq', 'marks', 1, 'prompt', q.prompt, 'options', q.options) q
          from unnest(p_attempt.mcq_ids) with ordinality as o(id, n)
          join public.quiz_questions q on q.id = o.id
        union all
        select 100 + o.n, jsonb_build_object('id', q.id, 'kind', 'written', 'marks', q.marks, 'prompt', q.prompt) q
          from unnest(p_attempt.written_ids) with ordinality as o(id, n)
          join public.exam_questions q on q.id = o.id
      ) x), '[]'::jsonb));
$$;
revoke execute on function public.exam_paper(public.exam_attempts) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Start (or resume) a chapter test. An open paper is resumed until 30 minutes after its time
-- ran out; after that it is submitted as it stands and a new one starts.
-- Returns null when the caller may not learn as this student or the chapter has no written
-- questions yet.
-- ---------------------------------------------------------------------------
create or replace function public.start_chapter_exam(p_student_id uuid, p_chapter_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_open public.exam_attempts;
  v_mcq uuid[];
  v_written uuid[];
  v_total int;
  v_minutes int;
begin
  if not public.can_write_progress(p_student_id) then
    return null;
  end if;

  select * into v_open from public.exam_attempts
    where student_id = p_student_id and chapter_id = p_chapter_id and submitted_at is null
    order by started_at desc limit 1;
  if v_open.id is not null then
    if v_open.started_at + make_interval(mins => v_open.duration_minutes + 30) > now() then
      return public.exam_paper(v_open);
    end if;
    perform public.submit_chapter_exam(v_open.id, '{}'::jsonb);
  end if;

  select coalesce(array_agg(id), '{}') into v_mcq
    from (select id from public.chapter_exam_mcq_pool(p_chapter_id) order by random() limit 5) picked;
  -- Written questions: random within each mark value, shown 2-mark first, then 3, then 4.
  select coalesce(array_agg(ranked.id order by ranked.marks, ranked.rnd), '{}') into v_written
    from (
      select q.id, q.marks, q.rnd, row_number() over (partition by q.marks order by q.rnd) as k
      from (select w.id, w.marks, random() as rnd from public.chapter_exam_written_pool(p_chapter_id) w) q
    ) ranked
    join public.exam_blueprint() b on b.marks = ranked.marks
    where ranked.k <= b.wanted;
  if cardinality(v_written) = 0 then
    return null;
  end if;

  select cardinality(v_mcq) + coalesce(sum(marks), 0) into v_total
    from public.exam_questions where id = any(v_written);
  -- About 1 minute per mark, plus reading time, rounded up to 5 minutes (25 marks -> 45 min).
  v_minutes := least(180, greatest(10, ceil((v_total * 1.6 + 5) / 5.0)::int * 5));

  insert into public.exam_attempts (student_id, chapter_id, mcq_ids, written_ids, duration_minutes, total_marks)
  values (p_student_id, p_chapter_id, v_mcq, v_written, v_minutes, v_total)
  returning * into v_open;
  return public.exam_paper(v_open);
end;
$$;

-- ---------------------------------------------------------------------------
-- Save answers while the paper is open: {"<question id>": option | "text"}. Unknown questions
-- are ignored; a later save of the same question replaces it.
-- ---------------------------------------------------------------------------
create or replace function public.exam_clean_answers(p_attempt public.exam_attempts, p_answers jsonb)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
  from jsonb_each(case when jsonb_typeof(p_answers) = 'object' then p_answers else '{}'::jsonb end) e
  where (e.key in (select x::text from unnest(p_attempt.mcq_ids) x) and jsonb_typeof(e.value) = 'number')
     or (e.key in (select x::text from unnest(p_attempt.written_ids) x)
         and jsonb_typeof(e.value) = 'string' and char_length(e.value #>> '{}') <= 5000);
$$;
revoke execute on function public.exam_clean_answers(public.exam_attempts, jsonb) from public, anon, authenticated;

create or replace function public.save_exam_answers(p_attempt_id uuid, p_answers jsonb)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_attempt public.exam_attempts;
begin
  select * into v_attempt from public.exam_attempts where id = p_attempt_id for update;
  if v_attempt.id is null or not public.can_write_progress(v_attempt.student_id) then
    raise exception 'exam not found' using errcode = '42501';
  end if;
  if v_attempt.submitted_at is not null then
    return false;
  end if;
  update public.exam_attempts
    set answers = v_attempt.answers || public.exam_clean_answers(v_attempt, p_answers)
    where id = p_attempt_id;
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- Submit: save the last answers, score the multiple-choice part and close the paper. Written
-- answers are marked afterwards by the server. Submitting twice returns the same result.
-- ---------------------------------------------------------------------------
create or replace function public.submit_chapter_exam(p_attempt_id uuid, p_answers jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_attempt public.exam_attempts;
  v_answers jsonb;
  v_mcq int;
begin
  select * into v_attempt from public.exam_attempts where id = p_attempt_id for update;
  if v_attempt.id is null or not public.can_write_progress(v_attempt.student_id) then
    raise exception 'exam not found' using errcode = '42501';
  end if;
  if v_attempt.submitted_at is null then
    v_answers := v_attempt.answers || public.exam_clean_answers(v_attempt, p_answers);
    select count(*) into v_mcq
      from public.quiz_questions q
      where q.id = any(v_attempt.mcq_ids)
        and jsonb_typeof(v_answers -> q.id::text) = 'number'
        and (v_answers ->> q.id::text)::int = q.correct_option;
    update public.exam_attempts
      set answers = v_answers,
          mcq_score = v_mcq,
          submitted_at = now(),
          -- Nothing to mark by AI when no written answer was typed.
          written_score = case when cardinality(written_ids) = 0 then 0 end,
          score = case when cardinality(written_ids) = 0 then v_mcq end,
          marked_at = case when cardinality(written_ids) = 0 then now() end
      where id = p_attempt_id
      returning * into v_attempt;
  end if;
  return jsonb_build_object('attempt_id', v_attempt.id, 'mcq_score', v_attempt.mcq_score,
                            'mcq_total', cardinality(v_attempt.mcq_ids), 'marked', v_attempt.marked_at is not null);
end;
$$;

revoke execute on function public.start_chapter_exam(uuid, uuid) from public, anon;
grant execute on function public.start_chapter_exam(uuid, uuid) to authenticated;
revoke execute on function public.save_exam_answers(uuid, jsonb) from public, anon;
grant execute on function public.save_exam_answers(uuid, jsonb) to authenticated;
revoke execute on function public.submit_chapter_exam(uuid, jsonb) from public, anon;
grant execute on function public.submit_chapter_exam(uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- After submitting, the learner (and their parents) may see the answer key for their own paper:
-- the right options, model answers and marking schemes of the questions on it.
-- ---------------------------------------------------------------------------
create or replace function public.exam_answer_key(p_attempt_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_attempt public.exam_attempts;
begin
  select * into v_attempt from public.exam_attempts where id = p_attempt_id;
  if v_attempt.id is null or not public.can_read_student(v_attempt.student_id) or v_attempt.submitted_at is null then
    return null;
  end if;
  return jsonb_build_object(
    'questions', public.exam_paper(v_attempt) -> 'questions',
    'mcq', coalesce((select jsonb_object_agg(q.id::text, jsonb_build_object(
              'correct_option', q.correct_option, 'explanation', q.explanation))
            from public.quiz_questions q where q.id = any(v_attempt.mcq_ids)), '{}'::jsonb),
    'written', coalesce((select jsonb_object_agg(q.id::text, jsonb_build_object(
              'model_answer', q.model_answer, 'marking_points', q.marking_points))
            from public.exam_questions q where q.id = any(v_attempt.written_ids)), '{}'::jsonb));
end;
$$;
revoke execute on function public.exam_answer_key(uuid) from public, anon;
grant execute on function public.exam_answer_key(uuid) to authenticated;
