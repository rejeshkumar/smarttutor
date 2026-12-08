-- Section quick checks and key words. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('a1111111-1111-4111-8111-111111111111', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated'),
  ('b2222222-2222-4222-8222-222222222222', 'pb@test.local', '{"display_name":"Parent B"}', 'authenticated', 'authenticated');

create temp table ids (k text primary key, v uuid);
create temp table res (k text primary key, v jsonb);
grant all on ids, res to authenticated;

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

-- Fresh questions for section 7.3: three published, one draft.
insert into public.quiz_questions (chapter_id, section_id, sequence, prompt, options, correct_option, content_status) values
  ('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000073', 101, 'Q1', '["a","b"]', 0, 'published'),
  ('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000073', 102, 'Q2', '["a","b"]', 0, 'published'),
  ('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000073', 103, 'Q3', '["a","b"]', 0, 'published'),
  ('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000073', 104, 'Draft', '["a","b"]', 0, 'draft');

select has_column('public', 'lesson_pages', 'key_terms', 'lesson_pages has key_terms');
select throws_ok(
  $$ update public.lesson_pages set key_terms = '{}'::jsonb where id = (select id from public.lesson_pages limit 1) $$,
  '23514', null, 'key_terms must be an array');

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into ids values ('kid', public.create_student('Kid', '9'));

select is_empty($$ select * from public.quiz_questions $$, 'learners cannot read quiz questions directly');
select is((select question_count from public.chapter_quiz_status((select v from ids where k='kid'), '00000000-0000-4000-8000-000000000007')
           where section_id = '00000000-0000-4000-8000-000000000073'), 3, 'only published questions count');

insert into res values ('start', public.start_section_quiz((select v from ids where k='kid'), '00000000-0000-4000-8000-000000000073'));
select is(jsonb_array_length((select v->'questions' from res where k='start')), 3, 'a quick check has 3 questions');
select ok(not ((select v from res where k='start')::text like '%correct%'), 'questions come without answers');
select is((select (v->>'pass_mark')::int from res where k='start'), 2, 'pass mark is 2 of 3');
select is(public.start_section_quiz((select v from ids where k='kid'), '00000000-0000-4000-8000-000000000075'), null,
  'no quick check for a section without questions');

-- Answer: right, wrong, right.
insert into res values ('a1', public.answer_section_quiz((select (v->>'attempt_id')::uuid from res where k='start'),
  (select (v->'questions'->0->>'id')::uuid from res where k='start'), 0));
select is((select v->>'correct' from res where k='a1'), 'true', 'a right answer is marked right');
insert into res values ('a1again', public.answer_section_quiz((select (v->>'attempt_id')::uuid from res where k='start'),
  (select (v->'questions'->0->>'id')::uuid from res where k='start'), 1));
select is((select v->>'correct' from res where k='a1again'), 'true', 'a question cannot be answered twice');
insert into res values ('a2', public.answer_section_quiz((select (v->>'attempt_id')::uuid from res where k='start'),
  (select (v->'questions'->1->>'id')::uuid from res where k='start'), 1));
select is((select v->>'correct' from res where k='a2'), 'false', 'a wrong answer is marked wrong');
insert into res values ('a3', public.answer_section_quiz((select (v->>'attempt_id')::uuid from res where k='start'),
  (select (v->'questions'->2->>'id')::uuid from res where k='start'), 0));
select is((select (v->>'score')::int from res where k='a3'), 2, 'the attempt is scored after the last answer');
select is((select (v->>'passed')::boolean from res where k='a3'), true, '2 of 3 passes');
select is((select passed from public.chapter_quiz_status((select v from ids where k='kid'), '00000000-0000-4000-8000-000000000007')
           where section_id = '00000000-0000-4000-8000-000000000073'), true, 'the section shows as passed');

-- Another parent cannot see or take this learner's quizzes.
select pg_temp.act_as('b2222222-2222-4222-8222-222222222222');
select is_empty($$ select * from public.quiz_attempts $$, 'another parent sees no attempts');
select throws_ok(
  format($$ select public.answer_section_quiz(%L, %L, 0) $$,
         (select (v->>'attempt_id') from res where k='start'), (select (v->'questions'->0->>'id') from res where k='start')),
  '42501', null, 'another parent cannot answer');

select * from finish();
rollback;
