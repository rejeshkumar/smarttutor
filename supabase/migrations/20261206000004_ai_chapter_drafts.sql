-- AI-drafted chapter content.
--
-- An admin can have the app read a chapter's textbook PDF and draft its sections, lesson
-- pages and quiz questions. Everything drafted lands as content_status = 'draft' and must be
-- reviewed and published by a person: nothing an AI writes is ever visible to learners on its own.

-- ---------------------------------------------------------------------------
-- Where a lesson page came from, so reviewers can spot AI drafts.
-- ---------------------------------------------------------------------------
alter table public.lesson_pages
  add column source text not null default 'manual' check (source in ('manual', 'ai_draft'));

-- ---------------------------------------------------------------------------
-- Quiz questions (multiple choice for now). Learners get no access yet: the correct answer
-- sits on the row, so the learner quiz (Sprint 2) will read through a server route that
-- hides it until the learner answers.
-- ---------------------------------------------------------------------------
create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  section_id uuid references public.sections(id) on delete set null,
  sequence int not null,
  question_type text not null default 'mcq' check (question_type in ('mcq')),
  prompt text not null check (char_length(prompt) between 1 and 1000),
  options jsonb not null check (jsonb_typeof(options) = 'array'
                                and jsonb_array_length(options) between 2 and 6),
  correct_option int not null check (correct_option >= 0),
  explanation text check (char_length(explanation) <= 2000),
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  content_status public.content_status not null default 'draft',
  source text not null default 'manual' check (source in ('manual', 'ai_draft')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (chapter_id, sequence),
  check (correct_option < jsonb_array_length(options))
);
create index quiz_questions_chapter_seq_idx on public.quiz_questions(chapter_id, sequence);
create index quiz_questions_section_idx on public.quiz_questions(section_id);

create trigger quiz_questions_updated_at before update on public.quiz_questions
  for each row execute function public.set_updated_at();

alter table public.quiz_questions enable row level security;

create policy "quiz_questions: editors read" on public.quiz_questions
  for select to authenticated
  using (public.has_role(array['content_author','curriculum_approver','admin']::public.app_role[]));
create policy "quiz_questions: author edits drafts" on public.quiz_questions
  for all to authenticated
  using (public.has_role(array['content_author']::public.app_role[]) and content_status in ('draft','review'))
  with check (public.has_role(array['content_author']::public.app_role[]) and content_status in ('draft','review'));
create policy "quiz_questions: approver manages" on public.quiz_questions
  for all to authenticated
  using (public.has_role(array['curriculum_approver','admin']::public.app_role[]))
  with check (public.has_role(array['curriculum_approver','admin']::public.app_role[]));

revoke all on public.quiz_questions from anon;
grant select, insert, update, delete on public.quiz_questions to authenticated;

-- ---------------------------------------------------------------------------
-- Save a whole AI draft in one transaction. Runs as the caller (security invoker), so Row
-- Level Security decides every insert. Sections whose code already exists in the chapter get
-- the new pages appended after their current pages; other sections are added at the end.
-- Every page and question is forced to 'draft'.
--
-- p_draft shape:
--   {"sections": [{"code", "title", "page_start", "page_end",
--                  "pages": [{"title", "teaching_text", "practical_example", "activity",
--                             "key_point", "formula", "printed_page_ref"}]}],
--    "questions": [{"section_code", "prompt", "options": [..], "correct_option",
--                   "explanation", "difficulty"}]}
-- ---------------------------------------------------------------------------
create or replace function public.import_chapter_draft(p_chapter_id uuid, p_draft jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_section jsonb;
  v_page jsonb;
  v_question jsonb;
  v_section_id uuid;
  v_next_section int;
  v_next_page int;
  v_next_question int;
  v_sections_created int := 0;
  v_pages_created int := 0;
  v_questions_created int := 0;
begin
  if not public.has_role(array['curriculum_approver','admin']::public.app_role[]) then
    raise exception 'only admins can import a chapter draft' using errcode = '42501';
  end if;
  if not exists (select 1 from public.chapters where id = p_chapter_id) then
    raise exception 'chapter not found' using errcode = 'P0002';
  end if;

  select coalesce(max(sequence), 0) into v_next_section
  from public.sections where chapter_id = p_chapter_id;

  for v_section in select * from jsonb_array_elements(coalesce(p_draft->'sections', '[]'::jsonb))
  loop
    select id into v_section_id from public.sections
    where chapter_id = p_chapter_id and section_code = v_section->>'code';

    if v_section_id is null then
      v_next_section := v_next_section + 1;
      insert into public.sections (chapter_id, section_code, title, sequence,
                                   source_page_start, source_page_end)
      values (p_chapter_id, v_section->>'code', v_section->>'title', v_next_section,
              nullif(v_section->>'page_start', '')::int, nullif(v_section->>'page_end', '')::int)
      returning id into v_section_id;
      v_sections_created := v_sections_created + 1;
    end if;

    select coalesce(max(sequence), 0) into v_next_page
    from public.lesson_pages where section_id = v_section_id;

    for v_page in select * from jsonb_array_elements(coalesce(v_section->'pages', '[]'::jsonb))
    loop
      v_next_page := v_next_page + 1;
      insert into public.lesson_pages (section_id, sequence, title, teaching_text, practical_example,
                                       activity, key_point, formula, printed_page_ref,
                                       content_status, source)
      values (v_section_id, v_next_page, v_page->>'title', v_page->>'teaching_text',
              v_page->>'practical_example', v_page->>'activity', v_page->>'key_point',
              v_page->>'formula', v_page->>'printed_page_ref', 'draft', 'ai_draft');
      v_pages_created := v_pages_created + 1;
    end loop;
  end loop;

  select coalesce(max(sequence), 0) into v_next_question
  from public.quiz_questions where chapter_id = p_chapter_id;

  for v_question in select * from jsonb_array_elements(coalesce(p_draft->'questions', '[]'::jsonb))
  loop
    v_next_question := v_next_question + 1;
    insert into public.quiz_questions (chapter_id, section_id, sequence, prompt, options,
                                       correct_option, explanation, difficulty,
                                       content_status, source)
    values (p_chapter_id,
            (select id from public.sections
             where chapter_id = p_chapter_id and section_code = v_question->>'section_code'),
            v_next_question, v_question->>'prompt', v_question->'options',
            (v_question->>'correct_option')::int, v_question->>'explanation',
            v_question->>'difficulty', 'draft', 'ai_draft');
    v_questions_created := v_questions_created + 1;
  end loop;

  return jsonb_build_object('sections', v_sections_created, 'pages', v_pages_created,
                            'questions', v_questions_created);
end;
$$;

revoke execute on function public.import_chapter_draft(uuid, jsonb) from public, anon;
grant execute on function public.import_chapter_draft(uuid, jsonb) to authenticated;
