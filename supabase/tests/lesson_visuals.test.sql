-- Lesson page visuals (icon, diagram, animation). Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select has_column('public', 'lesson_pages', 'visual', 'lesson_pages has a visual column');

select throws_ok(
  $$ update public.lesson_pages set visual = '[1,2]'::jsonb
     where id = (select id from public.lesson_pages limit 1) $$,
  '23514', null, 'a visual must be a JSON object');

select pg_temp.act_as('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
select lives_ok($$ select public.import_chapter_draft('00000000-0000-4000-8000-000000000007', $json${
  "sections": [{"code": "7.9", "title": "Pictures", "page_start": null, "page_end": null, "pages": [
    {"title": "With picture", "teaching_text": "T", "practical_example": null, "activity": null, "key_point": null,
     "formula": null, "printed_page_ref": null,
     "visual": {"icon": "⚡", "animation": null, "diagram": {"kind": "steps", "title": "How", "columns": null,
                "items": [{"emoji": null, "label": "A", "detail": null}, {"emoji": null, "label": "B", "detail": null}]}}},
    {"title": "No picture", "teaching_text": "T", "practical_example": null, "activity": null, "key_point": null,
     "formula": null, "printed_page_ref": null, "visual": null},
    {"title": "Old shape", "teaching_text": "T", "practical_example": null, "activity": null, "key_point": null,
     "formula": null, "printed_page_ref": null}
  ]}], "questions": []}$json$::jsonb) $$, 'an admin imports a draft with visuals');

select is((select visual->>'icon' from public.lesson_pages where title = 'With picture'), '⚡', 'the visual is saved');
select is((select visual from public.lesson_pages where title = 'No picture'), null, 'a null visual stays null');
select is((select visual from public.lesson_pages where title = 'Old shape'), null, 'a draft without visuals still imports');

select * from finish();
rollback;
