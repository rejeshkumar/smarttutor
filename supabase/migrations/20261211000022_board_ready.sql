-- Board-ready score and revision plan.
--
-- The score itself is worked out in the app from what learners and parents can already read
-- (pages done, quick checks, chapter tests). This migration adds only:
-- * student_exam_dates: the exam date per subject a learner or parent picked. Without one the app
--   uses the published CBSE date sheet for the class (Class 10: Maths 17 Feb 2027, Science
--   22 Feb 2027).
-- * board_ready_facts(): per chapter of the learner's class, what there is to practise (sections
--   with a quick check, whether a chapter test can be set) and how many marks past board papers
--   gave the chapter. Learners can't read the question tables, so this counts for them.

-- ---------------------------------------------------------------------------
-- Exam dates
-- ---------------------------------------------------------------------------
create table public.student_exam_dates (
  student_id uuid not null references public.students(id) on delete cascade,
  curriculum_version_id uuid not null references public.curriculum_versions(id) on delete cascade,
  exam_date date not null check (exam_date between '2024-01-01' and '2035-12-31'),
  updated_at timestamptz not null default now(),
  primary key (student_id, curriculum_version_id)
);

alter table public.student_exam_dates enable row level security;
create policy "student_exam_dates: read accessible" on public.student_exam_dates
  for select to authenticated using (public.can_read_student(student_id));

revoke all on public.student_exam_dates from anon, authenticated;
grant select on public.student_exam_dates to authenticated;
-- The weekly email and admin pages read with the secret key.
grant select on public.student_exam_dates to service_role;

-- Sets (or with a null date, clears) a learner's exam date for one subject. The learner, or a
-- parent of theirs, may set it; assigned teachers only read.
create or replace function public.set_exam_date(p_student_id uuid, p_curriculum_version_id uuid, p_exam_date date)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if not (public.is_student_self(p_student_id) or public.is_guardian_of(p_student_id)) then
    raise exception 'learner not found' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.curriculum_versions v join public.students s on s.grade_level = v.grade
    where v.id = p_curriculum_version_id and s.id = p_student_id) then
    raise exception 'subject is not in this learner''s class' using errcode = '22023';
  end if;
  if p_exam_date is null then
    delete from public.student_exam_dates
      where student_id = p_student_id and curriculum_version_id = p_curriculum_version_id;
  else
    insert into public.student_exam_dates (student_id, curriculum_version_id, exam_date)
    values (p_student_id, p_curriculum_version_id, p_exam_date)
    on conflict (student_id, curriculum_version_id)
      do update set exam_date = excluded.exam_date, updated_at = now();
  end if;
end;
$$;
revoke execute on function public.set_exam_date(uuid, uuid, date) from public, anon;
grant execute on function public.set_exam_date(uuid, uuid, date) to authenticated;

-- ---------------------------------------------------------------------------
-- What each chapter offers to practise, and its weight in past board papers
-- ---------------------------------------------------------------------------
-- One row per chapter of the learner's published subjects:
--   quiz_sections   sections that have a quick check
--   test_ready      a chapter test can be set
--   board_marks     marks past board papers gave the chapter, on average per paper (0 when no
--                   papers have been read for the subject yet)
--   board_papers    how many papers that average is over
create or replace function public.board_ready_facts(p_student_id uuid)
returns table (chapter_id uuid, quiz_sections int, test_ready boolean, board_marks numeric, board_papers int)
language sql stable security definer set search_path = '' as $$
  with chs as (
    select c.id, c.curriculum_version_id
    from public.chapters c
    join public.curriculum_versions v on v.id = c.curriculum_version_id
    join public.students s on s.grade_level = v.grade
    where s.id = p_student_id and v.status = 'published'
      and (public.can_read_student(p_student_id) or public.is_service_role())
  ),
  papers as (
    select p.curriculum_version_id, count(distinct p.id)::int n
    from public.board_papers p
    where p.curriculum_version_id in (select curriculum_version_id from chs)
      and exists (select 1 from public.board_questions q
                  where q.paper_id = p.id and q.content_status = 'published')
    group by p.curriculum_version_id
  )
  select chs.id,
         (select count(*) from public.sections s
            where s.chapter_id = chs.id
              and exists (select 1 from public.section_quiz_pool(s.id)))::int,
         exists (select 1 from public.chapter_exam_mcq_pool(chs.id))
           or exists (select 1 from public.chapter_exam_written_pool(chs.id)),
         coalesce(round((select sum(q.marks) from public.board_questions q
                           join public.board_papers p on p.id = q.paper_id
                           where q.chapter_id = chs.id and q.content_status = 'published')
                        / nullif(papers.n, 0), 1), 0),
         coalesce(papers.n, 0)
  from chs
  left join papers on papers.curriculum_version_id = chs.curriculum_version_id;
$$;
revoke execute on function public.board_ready_facts(uuid) from public, anon;
grant execute on function public.board_ready_facts(uuid) to authenticated, service_role;
