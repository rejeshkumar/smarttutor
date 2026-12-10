-- Past CBSE board exam questions, shown in the lesson section they come from.
--
-- * board_papers: one question paper (one set, e.g. 31/1/1) of a board exam year for a subject,
--   with its PDF and, when we have it, the marking scheme PDF. The files sit in the private
--   "textbooks" bucket under board-papers/<subject id>/; only admins and curriculum approvers read
--   them. Several sets of one region share one marking scheme file.
-- * board_questions: the questions the AI read out of a paper (with the marking-scheme answer),
--   matched to a chapter and section of the subject. Drafts until an admin publishes them.
-- * Learners read published questions of a published subject through chapter_board_questions().
--   The answer is shown to learners on purpose (past papers and their marking schemes are
--   public study material), so a read policy on the table itself is not needed.

create table public.board_papers (
  id uuid primary key default gen_random_uuid(),
  curriculum_version_id uuid not null references public.curriculum_versions(id) on delete cascade,
  year int not null check (year between 2000 and 2100),
  -- 'main' = the March board exam; 'supplementary' = the compartment / second exam.
  exam text not null default 'main' check (exam in ('main', 'supplementary')),
  -- CBSE's set code as printed on the paper, e.g. "31/1/1".
  set_code text not null check (char_length(set_code) between 1 and 20),
  paper_path text not null unique
    check (paper_path like 'board-papers/' || curriculum_version_id::text || '/%'),
  paper_file_name text not null check (char_length(paper_file_name) between 1 and 200),
  scheme_path text
    check (scheme_path is null or scheme_path like 'board-papers/' || curriculum_version_id::text || '/%'),
  scheme_file_name text check (char_length(scheme_file_name) between 1 and 200),
  -- When the AI last read the paper (null: not read yet).
  read_at timestamptz,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (curriculum_version_id, year, exam, set_code)
);

create table public.board_questions (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.board_papers(id) on delete cascade,
  -- Where it belongs in the book. Null chapter: not in this book (e.g. a dropped topic).
  chapter_id uuid references public.chapters(id) on delete set null,
  section_id uuid references public.sections(id) on delete set null,
  -- As printed: "12", "33 (OR)", "36 (b)".
  question_number text not null check (char_length(question_number) between 1 and 20),
  sequence int not null default 0,
  marks numeric(3,1) not null check (marks > 0 and marks <= 10),
  kind text not null default 'short'
    check (kind in ('mcq', 'assertion_reason', 'very_short', 'short', 'long', 'case_based')),
  prompt text not null check (char_length(prompt) between 1 and 6000),
  -- Multiple-choice options in order, (a) to (d); empty for other kinds.
  options jsonb not null default '[]'::jsonb check (jsonb_typeof(options) = 'array'),
  -- The marking scheme's answer, in simple text.
  answer text check (char_length(answer) <= 6000),
  -- How the marks are given: [{"point": "...", "marks": 1}], adding up to marks. May be empty.
  marking_points jsonb not null default '[]'::jsonb check (jsonb_typeof(marking_points) = 'array'),
  -- The question needs a figure from the paper that isn't reproduced here.
  has_figure boolean not null default false,
  review_note text check (char_length(review_note) <= 1000),
  content_status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A section must belong to the chosen chapter (checked by trigger below).
  check (section_id is null or chapter_id is not null)
);
create index board_questions_paper_idx on public.board_questions(paper_id, sequence);
create index board_questions_chapter_idx on public.board_questions(chapter_id, section_id);

create trigger board_questions_updated_at before update on public.board_questions
  for each row execute function public.set_updated_at();

-- The chapter and section must be in the paper's subject.
create or replace function public.board_question_check_place()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.chapter_id is not null and not exists (
    select 1 from public.chapters c
    join public.board_papers p on p.curriculum_version_id = c.curriculum_version_id
    where c.id = new.chapter_id and p.id = new.paper_id) then
    raise exception 'board question chapter is not in the paper''s subject' using errcode = '23514';
  end if;
  if new.section_id is not null and not exists (
    select 1 from public.sections s where s.id = new.section_id and s.chapter_id = new.chapter_id) then
    raise exception 'board question section is not in its chapter' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger board_questions_check_place before insert or update of paper_id, chapter_id, section_id
  on public.board_questions for each row execute function public.board_question_check_place();

alter table public.board_papers enable row level security;
alter table public.board_questions enable row level security;

create policy "board_papers: editors read" on public.board_papers
  for select to authenticated
  using (public.has_role(array['content_author','curriculum_approver','admin']::public.app_role[]));
create policy "board_papers: approver manages" on public.board_papers
  for all to authenticated
  using (public.has_role(array['curriculum_approver','admin']::public.app_role[]))
  with check (public.has_role(array['curriculum_approver','admin']::public.app_role[]));

create policy "board_questions: editors read" on public.board_questions
  for select to authenticated
  using (public.has_role(array['content_author','curriculum_approver','admin']::public.app_role[]));
create policy "board_questions: approver manages" on public.board_questions
  for all to authenticated
  using (public.has_role(array['curriculum_approver','admin']::public.app_role[]))
  with check (public.has_role(array['curriculum_approver','admin']::public.app_role[]));

revoke all on public.board_papers, public.board_questions from anon, authenticated;
grant select, insert, update, delete on public.board_papers, public.board_questions to authenticated;

-- ---------------------------------------------------------------------------
-- What a learner sees: the chapter's published board questions, with year and set.
-- ---------------------------------------------------------------------------
create or replace function public.chapter_board_questions(p_chapter_id uuid)
returns table (
  id uuid,
  section_id uuid,
  year int,
  exam text,
  set_code text,
  question_number text,
  marks numeric,
  kind text,
  prompt text,
  options jsonb,
  answer text,
  marking_points jsonb,
  has_figure boolean
) language sql stable security definer set search_path = '' as $$
  select q.id, q.section_id, p.year, p.exam, p.set_code, q.question_number, q.marks, q.kind,
         q.prompt, q.options, q.answer, q.marking_points, q.has_figure
  from public.board_questions q
  join public.board_papers p on p.id = q.paper_id
  join public.chapters c on c.id = q.chapter_id
  where q.chapter_id = p_chapter_id
    and q.content_status = 'published'
    and public.is_published_version(c.curriculum_version_id)
  order by p.year desc, p.exam, p.set_code, q.sequence;
$$;
revoke execute on function public.chapter_board_questions(uuid) from public, anon;
grant execute on function public.chapter_board_questions(uuid) to authenticated;
