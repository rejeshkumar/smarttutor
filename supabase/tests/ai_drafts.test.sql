-- AI chapter drafts and quiz questions. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'parent@test.local', '{"display_name":"Parent"}', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

-- Seed chapter 7 has sections 7.1-7.6 and 3 pages in 7.1. The draft adds pages to 7.1,
-- creates a new 7.7 and adds two questions (one tied to 7.7, one to the whole chapter).
create temp table draft as select $json${
  "sections": [
    {"code": "7.1", "title": "ignored for existing section", "page_start": 116, "page_end": 118,
     "pages": [{"title": "AI page A", "teaching_text": "Text A", "practical_example": null, "activity": null,
                "key_point": "Key A", "formula": null, "printed_page_ref": "116"}]},
    {"code": "7.7", "title": "Levers", "page_start": 136, "page_end": 137,
     "pages": [{"title": "AI page B", "teaching_text": "Text B", "practical_example": "See-saw", "activity": null,
                "key_point": null, "formula": "MA = load / effort", "printed_page_ref": null},
               {"title": "AI page C", "teaching_text": "Text C", "practical_example": null, "activity": "Try it",
                "key_point": null, "formula": null, "printed_page_ref": "137"}]}
  ],
  "questions": [
    {"section_code": "7.7", "prompt": "Q1?", "options": ["a","b","c","d"], "correct_option": 2,
     "explanation": "Because c.", "difficulty": "easy"},
    {"section_code": null, "prompt": "Q2?", "options": ["a","b"], "correct_option": 0,
     "explanation": null, "difficulty": null}
  ]
}$json$::jsonb as body;
grant select on draft to authenticated;

-- A guardian can't import or read quiz questions
select pg_temp.act_as('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
select throws_ok($$ select public.import_chapter_draft('00000000-0000-4000-8000-000000000007', (select body from draft)) $$,
  '42501', null, 'guardian cannot import a draft');
reset role;

-- Admin imports the draft
select pg_temp.act_as('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
select is(public.import_chapter_draft('00000000-0000-4000-8000-000000000007', (select body from draft)),
  '{"sections": 1, "pages": 3, "questions": 2}'::jsonb, 'import reports what it created');
select is((select sequence from public.sections where chapter_id = '00000000-0000-4000-8000-000000000007' and section_code = '7.7'),
  7, 'new section goes after existing ones');
select is((select title from public.sections where section_code = '7.1' and chapter_id = '00000000-0000-4000-8000-000000000007'),
  'Work Done by a Constant Force', 'existing section keeps its title');
select is((select sequence from public.lesson_pages where title = 'AI page A'), 4,
  'pages for an existing section are appended after its pages');
select is((select array_agg(lp.sequence order by lp.sequence) from public.lesson_pages lp join public.sections s on s.id = lp.section_id
           where s.section_code = '7.7' and s.chapter_id = '00000000-0000-4000-8000-000000000007'),
  array[1, 2], 'pages in a new section start at 1');
select is((select count(*)::int from public.lesson_pages where source = 'ai_draft' and content_status <> 'draft'), 0,
  'every AI page is a draft');
select is((select count(*)::int from public.quiz_questions where content_status = 'draft' and source = 'ai_draft'), 2,
  'every AI question is a draft');
select is((select s.section_code from public.quiz_questions q join public.sections s on s.id = q.section_id where q.prompt = 'Q1?'),
  '7.7', 'question is linked to its section by code');
select is((select section_id from public.quiz_questions where prompt = 'Q2?'), null, 'chapter-wide question has no section');
select throws_ok($$ update public.quiz_questions set correct_option = 5 where prompt = 'Q2?' $$,
  '23514', null, 'correct option must point at an option');
select lives_ok($$ select public.import_chapter_draft('00000000-0000-4000-8000-000000000007',
  '{"sections": [], "questions": [{"section_code": null, "prompt": "Q3?", "options": ["x","y"], "correct_option": 1, "explanation": null, "difficulty": null}]}') $$,
  'a second import appends');
select is((select sequence from public.quiz_questions where prompt = 'Q3?'),
  (select sequence + 1 from public.quiz_questions where prompt = 'Q2?'), 'questions keep numbering on re-import');
reset role;

select pg_temp.act_as('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
select is((select count(*)::int from public.quiz_questions), 0, 'guardian cannot read quiz questions (answers stay hidden)');
reset role;

select * from finish();
rollback;
