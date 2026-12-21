-- Board-style papers: a full CBSE-pattern Maths paper made by AI when a learner or parent asks,
-- from one chapter or several, for 25, 50 or 80 marks (see lib/papers/blueprint.ts).
--
-- * board_style_papers: the paper as the learner sees it (questions without answers), their
--   answers, and the marks. Learners, their parents and assigned teachers read it (RLS). The
--   server creates papers with the secret key after checking who asked; learners write answers
--   only through the functions below; marks are written only by the server (service_role).
-- * board_style_paper_keys: the answer key (right options, model answers, marking schemes).
--   Nobody but the server reads it until the paper is handed in; then board_style_paper_key()
--   shows it to the people who may read the paper.
--
-- paper jsonb: {"cases": [{"number": 36, "title": "..", "stem": ".."}],
--               "items": [{"id": "q1", "number": 1, "part": null, "section": "A",
--                          "kind": "mcq" | "assertion_reason" | "written",
--                          "marks": 1, "chapter": 3, "prompt": "..", "options": [".."],
--                          "or_prompt": ".." | null}, ...]}
-- answers jsonb: {"q1": 2, "q21": "typed answer", "q21#or": "B", ...}
--   "<id>#or" = "B" means the learner answered the OR question instead of the first one.
-- key jsonb:     {"q1": {"correct_option": 2, "explanation": ".."},
--                 "q21": {"model_answer": "..", "marking_points": [..],
--                         "or": {"model_answer": "..", "marking_points": [..]} | null}}

create table public.board_style_papers (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  -- Who asked for the paper (the learner, or a parent setting it for their child).
  set_by uuid references auth.users(id) on delete set null,
  curriculum_version_id uuid not null references public.curriculum_versions(id) on delete cascade,
  chapter_ids uuid[] not null check (cardinality(chapter_ids) between 1 and 20),
  title text not null check (char_length(title) between 1 and 200),
  level text not null default 'standard' check (level in ('standard', 'basic')),
  total_marks int not null check (total_marks between 5 and 80),
  duration_minutes int not null check (duration_minutes between 10 and 180),
  paper jsonb not null check (jsonb_typeof(paper -> 'items') = 'array'),
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object'),
  answer_photos jsonb not null default '{}'::jsonb check (jsonb_typeof(answer_photos) = 'object'),
  created_at timestamptz not null default now(),
  -- The clock starts when the learner opens the paper, not when it is made.
  started_at timestamptz,
  submitted_at timestamptz,
  mcq_score int,
  marking jsonb,
  written_score numeric(5,1),
  score numeric(5,1),
  marked_at timestamptz
);
create index board_style_papers_student_idx on public.board_style_papers(student_id, created_at desc);

alter table public.board_style_papers enable row level security;
create policy "board_style_papers: read accessible" on public.board_style_papers
  for select to authenticated using (public.can_read_student(student_id));
revoke all on public.board_style_papers from anon, authenticated;
grant select on public.board_style_papers to authenticated;
grant select, insert, delete on public.board_style_papers to service_role;
grant update (marking, written_score, score, marked_at, answer_photos) on public.board_style_papers to service_role;

create table public.board_style_paper_keys (
  paper_id uuid primary key references public.board_style_papers(id) on delete cascade,
  key jsonb not null check (jsonb_typeof(key) = 'object')
);
alter table public.board_style_paper_keys enable row level security;
revoke all on public.board_style_paper_keys from anon, authenticated;
grant select, insert on public.board_style_paper_keys to service_role;

-- ---------------------------------------------------------------------------
-- The paper as the learner sees it.
-- ---------------------------------------------------------------------------
create or replace function public.board_style_paper_view(p public.board_style_papers)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', p.id,
    'title', p.title,
    'level', p.level,
    'total_marks', p.total_marks,
    'duration_minutes', p.duration_minutes,
    'started_at', p.started_at,
    'submitted_at', p.submitted_at,
    'answers', p.answers,
    'cases', coalesce(p.paper -> 'cases', '[]'::jsonb),
    'items', p.paper -> 'items');
$$;
revoke execute on function public.board_style_paper_view(public.board_style_papers) from public, anon, authenticated;

-- Keep only answers to questions on the paper: an option number for multiple choice, text for
-- written answers, and "A"/"B" for which side of an OR question was answered.
create or replace function public.board_style_clean_answers(p public.board_style_papers, p_answers jsonb)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
  from jsonb_each(case when jsonb_typeof(p_answers) = 'object' then p_answers else '{}'::jsonb end) e
  where exists (
    select 1 from jsonb_array_elements(p.paper -> 'items') i
    where (i ->> 'id' = e.key and i ->> 'kind' in ('mcq', 'assertion_reason')
           and jsonb_typeof(e.value) = 'number' and (e.value #>> '{}')::numeric between 0 and 3)
       or (i ->> 'id' = e.key and i ->> 'kind' = 'written'
           and jsonb_typeof(e.value) = 'string' and char_length(e.value #>> '{}') <= 5000)
       or ((i ->> 'id') || '#or' = e.key and jsonb_typeof(i -> 'or_prompt') = 'string'
           and e.value #>> '{}' in ('A', 'B'))
  );
$$;
revoke execute on function public.board_style_clean_answers(public.board_style_papers, jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Hand in: save the last answers, score the multiple-choice part and close the paper. Written
-- answers are marked afterwards by the server. Handing in twice returns the same result.
-- ---------------------------------------------------------------------------
create or replace function public.submit_board_style_paper(p_paper_id uuid, p_answers jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.board_style_papers;
  v_answers jsonb;
  v_key jsonb;
  v_mcq int;
  v_written int;
begin
  select * into v from public.board_style_papers where id = p_paper_id for update;
  if v.id is null or not public.can_write_progress(v.student_id) then
    raise exception 'paper not found' using errcode = '42501';
  end if;
  if v.submitted_at is null then
    v_answers := v.answers || public.board_style_clean_answers(v, p_answers);
    select key into v_key from public.board_style_paper_keys where paper_id = v.id;
    select count(*) into v_mcq
      from jsonb_array_elements(v.paper -> 'items') i
      where i ->> 'kind' in ('mcq', 'assertion_reason')
        and jsonb_typeof(v_answers -> (i ->> 'id')) = 'number'
        and (v_answers ->> (i ->> 'id'))::int = (v_key -> (i ->> 'id') ->> 'correct_option')::int;
    select count(*) into v_written from jsonb_array_elements(v.paper -> 'items') i where i ->> 'kind' = 'written';
    update public.board_style_papers
      set answers = v_answers,
          started_at = coalesce(started_at, now()),
          submitted_at = now(),
          mcq_score = v_mcq,
          written_score = case when v_written = 0 then 0 end,
          score = case when v_written = 0 then v_mcq end,
          marked_at = case when v_written = 0 then now() end
      where id = p_paper_id
      returning * into v;
  end if;
  return jsonb_build_object('id', v.id, 'mcq_score', v.mcq_score, 'marked', v.marked_at is not null);
end;
$$;

-- ---------------------------------------------------------------------------
-- Open a paper: starts the clock the first time. A paper is open until 30 minutes after its time
-- runs out; after that it is handed in as it stands. Returns null when the caller may not sit
-- this paper (a parent can see a paper they set, but only the learner sits it).
-- ---------------------------------------------------------------------------
create or replace function public.open_board_style_paper(p_paper_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.board_style_papers;
begin
  select * into v from public.board_style_papers where id = p_paper_id for update;
  if v.id is null or not public.can_write_progress(v.student_id) then
    return null;
  end if;
  if v.submitted_at is null and v.started_at is not null
     and v.started_at + make_interval(mins => v.duration_minutes + 30) < now() then
    perform public.submit_board_style_paper(v.id, '{}'::jsonb);
    select * into v from public.board_style_papers where id = p_paper_id;
  elsif v.started_at is null then
    update public.board_style_papers set started_at = now() where id = p_paper_id returning * into v;
  end if;
  return public.board_style_paper_view(v);
end;
$$;

-- Save answers while the paper is open; a later save of the same question replaces it.
create or replace function public.save_board_style_answers(p_paper_id uuid, p_answers jsonb)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v public.board_style_papers;
begin
  select * into v from public.board_style_papers where id = p_paper_id for update;
  if v.id is null or not public.can_write_progress(v.student_id) then
    raise exception 'paper not found' using errcode = '42501';
  end if;
  if v.submitted_at is not null or v.started_at is null then
    return false;
  end if;
  update public.board_style_papers
    set answers = v.answers || public.board_style_clean_answers(v, p_answers)
    where id = p_paper_id;
  return true;
end;
$$;

-- After handing in, the answer key for the people who may read the paper.
create or replace function public.board_style_paper_key(p_paper_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v public.board_style_papers;
begin
  select * into v from public.board_style_papers where id = p_paper_id;
  if v.id is null or not public.can_read_student(v.student_id) or v.submitted_at is null then
    return null;
  end if;
  return (select key from public.board_style_paper_keys where paper_id = v.id);
end;
$$;

revoke execute on function public.open_board_style_paper(uuid) from public, anon;
grant execute on function public.open_board_style_paper(uuid) to authenticated;
revoke execute on function public.save_board_style_answers(uuid, jsonb) from public, anon;
grant execute on function public.save_board_style_answers(uuid, jsonb) to authenticated;
revoke execute on function public.submit_board_style_paper(uuid, jsonb) from public, anon;
grant execute on function public.submit_board_style_paper(uuid, jsonb) to authenticated;
revoke execute on function public.board_style_paper_key(uuid) from public, anon;
grant execute on function public.board_style_paper_key(uuid) to authenticated;
