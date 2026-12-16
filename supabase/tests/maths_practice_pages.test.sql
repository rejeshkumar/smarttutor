-- Practical Maths pages (lesson_pages.kind and .problem). Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into public.curriculum_versions (id, board, grade, subject, textbook, edition, version, status, published_at)
values ('cccccccc-0000-4000-8000-000000000001', 'CBSE', '10', 'Mathematics', 'Mathematics', 't', 't', 'published', now());
insert into public.chapters (id, curriculum_version_id, chapter_number, title, slug, sequence)
values ('cccccccc-0000-4000-8000-000000000002', 'cccccccc-0000-4000-8000-000000000001', 4, 'Quadratic Equations', 'test-quadratics', 1);
insert into public.sections (id, chapter_id, section_code, title, sequence)
values ('cccccccc-0000-4000-8000-000000000003', 'cccccccc-0000-4000-8000-000000000002', '4.3', 'Factorisation', 1);

insert into public.lesson_pages (section_id, sequence, title, teaching_text)
values ('cccccccc-0000-4000-8000-000000000003', 1, 'Teaching', 'Text');
select is((select kind from public.lesson_pages where title = 'Teaching'), 'teaching', 'existing pages are teaching pages');
select is((select problem from public.lesson_pages where title = 'Teaching'), null, 'teaching pages have no problem');

select lives_ok($$
  insert into public.lesson_pages (section_id, sequence, title, teaching_text, kind, problem)
  values ('cccccccc-0000-4000-8000-000000000003', 2, 'Worked', 'Intro', 'worked_example',
          '{"problem": "Solve x² − 1 = 0", "steps": [{"label": "Factorise", "work": "(x − 1)(x + 1) = 0", "why": "Difference of squares"}]}')
$$, 'a worked example page saves its problem');
select is((select problem->>'problem' from public.lesson_pages where title = 'Worked'), 'Solve x² − 1 = 0', 'the problem is kept');

select throws_ok($$
  insert into public.lesson_pages (section_id, sequence, title, teaching_text, kind)
  values ('cccccccc-0000-4000-8000-000000000003', 3, 'Bad kind', 'x', 'quiz')
$$, '23514', null, 'unknown page kinds are refused');
select throws_ok($$
  insert into public.lesson_pages (section_id, sequence, title, teaching_text, kind, problem)
  values ('cccccccc-0000-4000-8000-000000000003', 4, 'Bad problem', 'x', 'practice', '[1, 2]')
$$, '23514', null, 'a problem must be a JSON object');

select * from finish();
rollback;
