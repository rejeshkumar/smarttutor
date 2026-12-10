-- Past board exam questions. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('a1111111-1111-4111-8111-111111111111', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated');

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

insert into public.board_papers (id, curriculum_version_id, year, set_code, paper_path, paper_file_name) values
  ('c0000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 2025, '31/1/1',
   'board-papers/00000000-0000-4000-8000-000000000001/2025-1-31-1-1.pdf', '31-1-1_Science.pdf');

select throws_ok(
  $$ insert into public.board_papers (curriculum_version_id, year, set_code, paper_path, paper_file_name) values
     ('00000000-0000-4000-8000-000000000001', 2025, '31/1/2', 'chapters/x.pdf', 'x.pdf') $$,
  '23514', null, 'paper files must sit under the subject''s board-papers folder');

insert into public.board_questions (paper_id, chapter_id, section_id, question_number, marks, prompt, answer, content_status) values
  ('c0000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000073', '7', 2, 'Published one', 'Answer', 'published'),
  ('c0000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000007', null, '8', 3, 'Draft one', null, 'draft'),
  ('c0000000-0000-4000-8000-000000000001', null, null, '9', 1, 'Not in the book', null, 'draft');

select throws_ok(
  $$ insert into public.board_questions (paper_id, chapter_id, section_id, question_number, marks, prompt)
     values ('c0000000-0000-4000-8000-000000000001', null, '00000000-0000-4000-8000-000000000073', '10', 1, 'x') $$,
  '23514', null, 'a section needs its chapter');
select throws_ok(
  $$ insert into public.board_questions (paper_id, chapter_id, question_number, marks, prompt)
     values ('c0000000-0000-4000-8000-000000000001', gen_random_uuid(), '11', 1, 'x') $$,
  null, null, 'the chapter must exist in the paper''s subject');

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
select is_empty($$ select * from public.board_papers $$, 'learners cannot read papers directly');
select is_empty($$ select * from public.board_questions $$, 'learners cannot read questions directly');
select is((select count(*)::int from public.chapter_board_questions('00000000-0000-4000-8000-000000000007')), 1,
  'learners get only published questions');
select is((select year from public.chapter_board_questions('00000000-0000-4000-8000-000000000007')), 2025, 'with the year');
select throws_ok($$ insert into public.board_questions (paper_id, question_number, marks, prompt)
  values ('c0000000-0000-4000-8000-000000000001', '12', 1, 'x') $$, '42501', null, 'learners cannot add questions');

select * from finish();
rollback;
