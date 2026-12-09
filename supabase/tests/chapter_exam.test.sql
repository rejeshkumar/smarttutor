-- Chapter tests (exam mode). Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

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

-- Chapter 7: only these questions count (the seed's own are retired here).
update public.quiz_questions set content_status = 'retired' where chapter_id = '00000000-0000-4000-8000-000000000007';
update public.exam_questions set content_status = 'retired' where chapter_id = '00000000-0000-4000-8000-000000000007';
insert into public.quiz_questions (chapter_id, sequence, prompt, options, correct_option, content_status) values
  ('00000000-0000-4000-8000-000000000007', 201, 'M1', '["a","b"]', 0, 'published'),
  ('00000000-0000-4000-8000-000000000007', 202, 'M2', '["a","b"]', 1, 'published');
insert into public.exam_questions (chapter_id, marks, prompt, model_answer, marking_points, content_status) values
  ('00000000-0000-4000-8000-000000000007', 2, 'W2a', 'model', '[{"point":"p","marks":2}]', 'published'),
  ('00000000-0000-4000-8000-000000000007', 2, 'W2b', 'model', '[{"point":"p","marks":2}]', 'published'),
  ('00000000-0000-4000-8000-000000000007', 2, 'W2c', 'model', '[{"point":"p","marks":2}]', 'published'),
  ('00000000-0000-4000-8000-000000000007', 2, 'W2d', 'model', '[{"point":"p","marks":2}]', 'published'),
  ('00000000-0000-4000-8000-000000000007', 4, 'W4a', 'model', '[{"point":"p","marks":4}]', 'published'),
  ('00000000-0000-4000-8000-000000000007', 3, 'Draft3', 'model', '[{"point":"p","marks":3}]', 'draft');

select throws_ok(
  $$ insert into public.exam_questions (chapter_id, marks, prompt, model_answer, marking_points)
     values ('00000000-0000-4000-8000-000000000007', 6, 'x', 'y', '[{"point":"p","marks":6}]') $$,
  '23514', null, 'written questions are worth 2 to 4 marks');

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into ids values ('kid', public.create_student('Kid', '9'));

select is_empty($$ select * from public.exam_questions $$, 'learners cannot read exam questions (model answers) directly');
select is(public.chapter_exam_info('00000000-0000-4000-8000-000000000007'),
  '{"mcq": 2, "written": {"2": 3, "3": 0, "4": 1}}'::jsonb, 'info counts published questions, capped at the paper''s shape');

insert into res values ('start', public.start_chapter_exam((select v from ids where k='kid'), '00000000-0000-4000-8000-000000000007'));
select is(jsonb_array_length((select v->'questions' from res where k='start')), 6, 'paper has 2 MCQ + 3 × 2 + 1 × 4');
select is((select (v->>'total_marks')::int from res where k='start'), 12, 'total marks add up');
select is((select (v->>'duration_minutes')::int from res where k='start'), 25, 'time is about a minute and a half per mark');
select ok(not ((select v from res where k='start')::text ~ '(correct|model|marking)'), 'the paper has no answers');
select is((select v->'questions'->2->>'kind' from res where k='start'), 'written', 'MCQs come first, then written');
select is((select (v->'questions'->5->>'marks')::int from res where k='start'), 4, 'the 4-mark question comes last');

insert into res values ('again', public.start_chapter_exam((select v from ids where k='kid'), '00000000-0000-4000-8000-000000000007'));
select is((select v->>'attempt_id' from res where k='again'), (select v->>'attempt_id' from res where k='start'),
  'starting again resumes the open paper');

-- Save a typed answer and a wrong-type value (ignored), then hand in with the MCQs.
select ok(public.save_exam_answers((select (v->>'attempt_id')::uuid from res where k='start'),
  jsonb_build_object((select v->'questions'->2->>'id' from res where k='start'), 'Work is force times distance',
                     (select v->'questions'->3->>'id' from res where k='start'), 7,
                     'not-a-question', 'x')), 'answers save while the paper is open');
select is((select answers from public.exam_attempts where id = (select (v->>'attempt_id')::uuid from res where k='start')),
  jsonb_build_object((select v->'questions'->2->>'id' from res where k='start'), 'Work is force times distance'),
  'only answers to questions on the paper, of the right type, are kept');

select is(public.exam_answer_key((select (v->>'attempt_id')::uuid from res where k='start')), null,
  'no answer key before handing in');

-- Answer M1 right (0) and M2 wrong (0; right is 1), whichever order they came in.
insert into res values ('submit', public.submit_chapter_exam((select (v->>'attempt_id')::uuid from res where k='start'),
  (select jsonb_object_agg(q->>'id', 0) from res, jsonb_array_elements(v->'questions') q where k='start' and q->>'kind' = 'mcq')));
select is((select (v->>'mcq_score')::int from res where k='submit'), 1, 'multiple choice is scored on hand-in');
select ok(public.save_exam_answers((select (v->>'attempt_id')::uuid from res where k='start'), '{}'::jsonb) = false,
  'a handed-in paper cannot be changed');
select is(jsonb_typeof(public.exam_answer_key((select (v->>'attempt_id')::uuid from res where k='start'))->'written'), 'object',
  'the answer key opens after handing in');

-- Learners can't write their own marks.
select throws_ok(
  format($$ update public.exam_attempts set score = 99 where id = %L $$, (select v->>'attempt_id' from res where k='start')),
  '42501', null, 'learners cannot write marks');

-- Another parent cannot see or take this learner's test.
select pg_temp.act_as('b2222222-2222-4222-8222-222222222222');
select is_empty($$ select * from public.exam_attempts $$, 'another parent sees no tests');
select is(public.exam_answer_key((select (v->>'attempt_id')::uuid from res where k='start')), null, 'or their answer key');
select throws_ok(
  format($$ select public.save_exam_answers(%L, '{}') $$, (select v->>'attempt_id' from res where k='start')),
  '42501', null, 'another parent cannot write answers');

select * from finish();
rollback;
