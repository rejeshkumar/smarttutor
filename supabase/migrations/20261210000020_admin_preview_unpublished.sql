-- Admins preview any class as a learner, including subjects that are not published yet.
-- Lessons already reach admins through RLS; the quick check, chapter test and board question
-- pools below are security definer and only used published subjects. They now also serve
-- unpublished subjects to admins and curriculum approvers. Learners are unchanged: for them
-- public.can_preview_version() is exactly public.is_published_version().
-- Questions themselves still have to be published.

create or replace function public.can_preview_version(p_version_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_published_version(p_version_id)
      or (public.has_role(array['curriculum_approver','admin']::public.app_role[])
          and exists (select 1 from public.curriculum_versions v
                      where v.id = p_version_id and v.status <> 'retired'));
$$;
revoke execute on function public.can_preview_version(uuid) from public, anon;
grant execute on function public.can_preview_version(uuid) to authenticated;

create or replace function public.section_quiz_pool(p_section_id uuid)
returns setof public.quiz_questions language sql stable security definer set search_path = '' as $$
  select q.* from public.quiz_questions q
  join public.sections s on s.id = q.section_id
  join public.chapters c on c.id = s.chapter_id
  where q.section_id = p_section_id
    and q.content_status = 'published'
    and public.can_preview_version(c.curriculum_version_id);
$$;
revoke execute on function public.section_quiz_pool(uuid) from public, anon, authenticated;

create or replace function public.chapter_exam_mcq_pool(p_chapter_id uuid)
returns setof public.quiz_questions language sql stable security definer set search_path = '' as $$
  select q.* from public.quiz_questions q
  join public.chapters c on c.id = q.chapter_id
  where q.chapter_id = p_chapter_id
    and q.content_status = 'published'
    and public.can_preview_version(c.curriculum_version_id);
$$;
revoke execute on function public.chapter_exam_mcq_pool(uuid) from public, anon, authenticated;

create or replace function public.chapter_exam_written_pool(p_chapter_id uuid)
returns setof public.exam_questions language sql stable security definer set search_path = '' as $$
  select q.* from public.exam_questions q
  join public.chapters c on c.id = q.chapter_id
  where q.chapter_id = p_chapter_id
    and q.content_status = 'published'
    and public.can_preview_version(c.curriculum_version_id);
$$;
revoke execute on function public.chapter_exam_written_pool(uuid) from public, anon, authenticated;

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
    and public.can_preview_version(c.curriculum_version_id)
  order by p.year desc, p.exam, p.set_code, q.sequence;
$$;
revoke execute on function public.chapter_board_questions(uuid) from public, anon;
grant execute on function public.chapter_board_questions(uuid) to authenticated;
