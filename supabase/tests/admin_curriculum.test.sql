-- Admin curriculum management: run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'parent@test.local', '{"display_name":"Parent"}', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

-- Admin builds Class 10 Maths: subject -> chapter -> section -> page
select pg_temp.act_as('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
select ok(public.has_role(array['admin','curriculum_approver']::public.app_role[]), 'admin passes the admin check');
select lives_ok($$
  insert into public.curriculum_versions (id, board, grade, subject, textbook, version, status)
  values ('10000000-0000-4000-8000-000000000001', 'CBSE', '10', 'Maths', 'Mathematics', '1', 'draft')
$$, 'admin adds a subject to a class');
select lives_ok($$
  insert into public.chapters (id, curriculum_version_id, chapter_number, title, slug, sequence)
  values ('10000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 1,
          'Real Numbers', 'g10-maths-real-numbers', 1)
$$, 'admin adds a chapter');
select lives_ok($$
  insert into public.sections (id, chapter_id, section_code, title, sequence)
  values ('10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002', '1.1', 'Introduction', 1)
$$, 'admin adds a section');
select lives_ok($$
  insert into public.lesson_pages (section_id, sequence, title, teaching_text, content_status)
  values ('10000000-0000-4000-8000-000000000003', 1, 'What are real numbers?', 'Placeholder text.', 'published')
$$, 'admin adds a lesson page');
reset role;

-- A guardian sees no draft subject and cannot change the curriculum
select pg_temp.act_as('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
select ok(not public.has_role(array['admin','curriculum_approver']::public.app_role[]), 'guardian fails the admin check');
select is((select count(*)::int from public.curriculum_versions where grade = '10'), 0, 'draft subject hidden from guardian');
select throws_ok($$
  insert into public.chapters (curriculum_version_id, chapter_number, title, slug, sequence)
  values ('00000000-0000-4000-8000-000000000001', 99, 'Hack', 'hack', 99)
$$, '42501', null, 'guardian cannot add a chapter');
delete from public.chapters where id = '00000000-0000-4000-8000-000000000007';
reset role;
select is((select count(*)::int from public.chapters where id = '00000000-0000-4000-8000-000000000007'), 1,
  'guardian cannot delete a chapter');

-- Publishing the subject shows it to the guardian
update public.curriculum_versions set status = 'published' where id = '10000000-0000-4000-8000-000000000001';
select pg_temp.act_as('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
select is((select count(*)::int from public.lesson_pages lp join public.sections s on s.id = lp.section_id
           where s.chapter_id = '10000000-0000-4000-8000-000000000002'), 1, 'published subject visible to guardian');
reset role;

-- Content with learner progress cannot be deleted, even by an admin
insert into public.students (id, family_id, display_name, grade_level)
select '10000000-0000-4000-8000-000000000009', f.id, 'Kid', '9'
from public.families f where f.owner_user_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
insert into public.lesson_progress (student_id, chapter_id, section_id, lesson_page_id)
select '10000000-0000-4000-8000-000000000009', s.chapter_id, s.id, lp.id
from public.lesson_pages lp join public.sections s on s.id = lp.section_id
where s.chapter_id = '00000000-0000-4000-8000-000000000007' limit 1;
select pg_temp.act_as('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
select throws_ok($$ delete from public.chapters where id = '00000000-0000-4000-8000-000000000007' $$,
  '23503', null, 'chapter with learner progress cannot be deleted');
select lives_ok($$ delete from public.curriculum_versions where id = '10000000-0000-4000-8000-000000000001' $$,
  'admin deletes a subject with no progress (cascades)');
reset role;

select * from finish();
rollback;
