-- RLS tests: run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(25);

-- Users: guardian A, guardian B, teacher T, student S (own login, in family A)
insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('11111111-1111-4111-8111-111111111111', 'a@test.local', '{"display_name":"Guardian A"}', 'authenticated', 'authenticated'),
  ('22222222-2222-4222-8222-222222222222', 'b@test.local', '{"display_name":"Guardian B"}', 'authenticated', 'authenticated'),
  ('33333333-3333-4333-8333-333333333333', 't@test.local', '{"display_name":"Teacher T"}', 'authenticated', 'authenticated'),
  ('44444444-4444-4444-8444-444444444444', 's@test.local', '{"display_name":"Student S"}', 'authenticated', 'authenticated');

select is((select count(*)::int from public.profiles), 4, 'sign-up trigger creates profiles');
select is((select count(*)::int from public.families), 4, 'sign-up trigger creates families');
update public.profiles set role = 'teacher' where id = '33333333-3333-4333-8333-333333333333';
update public.profiles set role = 'student' where id = '44444444-4444-4444-8444-444444444444';

create temp table ids (k text primary key, v uuid);
grant all on ids to authenticated;

-- Helper to act as a user
create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

-- Guardian A creates child C1 (no login)
select pg_temp.act_as('11111111-1111-4111-8111-111111111111');
insert into ids values ('c1', public.create_student('Child One', '9'));
select is((select count(*)::int from public.students), 1, 'guardian A sees own child');
reset role;

-- Link student S's own login to a second child of family A
insert into public.students (id, family_id, auth_user_id, display_name, grade_level)
select '55555555-5555-4555-8555-555555555555', f.id, '44444444-4444-4444-8444-444444444444', 'Student S', '9'
from public.families f where f.owner_user_id = '11111111-1111-4111-8111-111111111111';
insert into public.student_guardians (student_id, guardian_profile_id)
values ('55555555-5555-4555-8555-555555555555', '11111111-1111-4111-8111-111111111111');
insert into public.teacher_student_assignments (teacher_profile_id, student_id)
values ('33333333-3333-4333-8333-333333333333', (select v from ids where k = 'c1'));

-- A published page to use
insert into ids select 'page', lp.id from public.lesson_pages lp
  join public.sections s on s.id = lp.section_id where s.section_code = '7.1' and lp.sequence = 1;

-- Guardian A records progress for C1 (child without login): allowed
select pg_temp.act_as('11111111-1111-4111-8111-111111111111');
select lives_ok($$
  insert into public.lesson_progress (student_id, chapter_id, section_id, lesson_page_id)
  values ((select v from ids where k='c1'), '00000000-0000-4000-8000-000000000007',
          '00000000-0000-4000-8000-000000000071', (select v from ids where k='page'))
$$, 'guardian writes progress for child without login');

-- Guardian A cannot write progress for S, who has their own login
select throws_ok($$
  insert into public.lesson_progress (student_id, chapter_id, section_id, lesson_page_id)
  values ('55555555-5555-4555-8555-555555555555', '00000000-0000-4000-8000-000000000007',
          '00000000-0000-4000-8000-000000000071', (select v from ids where k='page'))
$$, '42501', null, 'guardian cannot impersonate a child with own login');

select is((select count(*)::int from public.students), 2, 'guardian A sees both linked children');
select is((select count(*)::int from public.lesson_progress), 1, 'guardian A reads child progress');

-- Mismatched chapter/section/page is rejected
select throws_ok($$
  insert into public.lesson_progress (student_id, chapter_id, section_id, lesson_page_id)
  values ((select v from ids where k='c1'), '00000000-0000-4000-8000-000000000007',
          '00000000-0000-4000-8000-000000000072', (select v from ids where k='page'))
$$, '23514', null, 'progress rejects inconsistent section');

-- Completed never reverts to in_progress
update public.lesson_progress set completion_status = 'completed';
update public.lesson_progress set completion_status = 'in_progress';
select is((select completion_status::text from public.lesson_progress), 'completed', 'completed status is sticky');

-- Guardian cannot change own role
select throws_ok($$ update public.profiles set role = 'admin' where id = auth.uid() $$,
  '42501', null, 'guardian cannot escalate role');
select lives_ok($$ update public.profiles set display_name = 'Renamed' where id = auth.uid() $$,
  'guardian can rename self');

-- Guardian cannot insert students directly or delete progress
select throws_ok($$ insert into public.students (family_id, display_name, grade_level)
  select id, 'x', '9' from public.families $$, '42501', null, 'direct student insert blocked');
select throws_ok($$ delete from public.lesson_progress $$, '42501', null, 'progress delete blocked');
select is((select count(*)::int from public.audit_events), 0, 'guardian cannot read audit log');
reset role;

-- Guardian B sees nothing of family A
select pg_temp.act_as('22222222-2222-4222-8222-222222222222');
select is((select count(*)::int from public.students), 0, 'other guardian sees no students');
select is((select count(*)::int from public.lesson_progress), 0, 'other guardian sees no progress');
select is((select count(*)::int from public.profiles), 1, 'other guardian sees only own profile');
select throws_ok($$
  insert into public.lesson_progress (student_id, chapter_id, section_id, lesson_page_id)
  values ((select v from ids where k='c1'), '00000000-0000-4000-8000-000000000007',
          '00000000-0000-4000-8000-000000000071', (select v from ids where k='page'))
$$, '42501', null, 'other guardian cannot write progress');
select ok((select count(*) from public.lesson_pages) > 0, 'any signed-in user reads published lessons');
update public.lesson_pages set title = 'hacked';
select is((select count(*)::int from public.lesson_pages where title = 'hacked'), 0,
  'guardian cannot edit curriculum (update affects no rows)');
reset role;

-- Teacher sees only the assigned student
select pg_temp.act_as('33333333-3333-4333-8333-333333333333');
select is((select count(*)::int from public.students), 1, 'teacher sees only assigned student');
select is((select count(*)::int from public.lesson_progress), 1, 'teacher reads assigned student progress');
reset role;

-- Student S sees self and can write own progress
select pg_temp.act_as('44444444-4444-4444-8444-444444444444');
select is((select count(*)::int from public.students), 1, 'student sees only self');
select lives_ok($$
  insert into public.lesson_progress (student_id, chapter_id, section_id, lesson_page_id)
  values ('55555555-5555-4555-8555-555555555555', '00000000-0000-4000-8000-000000000007',
          '00000000-0000-4000-8000-000000000071', (select v from ids where k='page'))
$$, 'student writes own progress');
reset role;

-- Draft content is invisible to students
update public.lesson_pages set content_status = 'draft' where id = (select v from ids where k='page');
select pg_temp.act_as('44444444-4444-4444-8444-444444444444');
select is((select count(*)::int from public.lesson_pages where id = (select v from ids where k='page')), 0,
  'draft lesson pages hidden from students');
reset role;

select * from finish();
rollback;
