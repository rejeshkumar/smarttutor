-- Chapter summary sheets (chapter_summaries). Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'parent@test.local', '{"display_name":"Parent"}', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';

insert into public.curriculum_versions (id, board, grade, subject, textbook, edition, version, status, published_at)
values ('dddddddd-0000-4000-8000-000000000001', 'CBSE', '10', 'Science', 'Science', 't', 't', 'published', now());
insert into public.chapters (id, curriculum_version_id, chapter_number, title, slug, sequence) values
  ('dddddddd-0000-4000-8000-000000000002', 'dddddddd-0000-4000-8000-000000000001', 6, 'Control', 'test-summary-control', 1),
  ('dddddddd-0000-4000-8000-000000000003', 'dddddddd-0000-4000-8000-000000000001', 7, 'Reproduction', 'test-summary-repro', 2);

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select pg_temp.act_as('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1');
select lives_ok($$
  insert into public.chapter_summaries (chapter_id, sheet, source) values
    ('dddddddd-0000-4000-8000-000000000002', '{"panels": [{"title": "Reflex arc", "points": ["Fast"]}]}', 'ai_draft');
  insert into public.chapter_summaries (chapter_id, sheet, content_status) values
    ('dddddddd-0000-4000-8000-000000000003', '{"panels": [{"title": "Budding", "points": ["Yeast"]}]}', 'published')
$$, 'an admin saves summary sheets');
select is((select content_status::text from public.chapter_summaries where chapter_id = 'dddddddd-0000-4000-8000-000000000002'),
  'draft', 'a new sheet is a draft');
select is((select count(*)::int from public.chapter_summaries), 2, 'admins see drafts too');

select pg_temp.act_as('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2');
select is((select array_agg(chapter_id::text) from public.chapter_summaries),
  array['dddddddd-0000-4000-8000-000000000003'], 'others see only published sheets');
update public.chapter_summaries set sheet = '{"panels": []}';
reset role;
select is((select count(*)::int from public.chapter_summaries where sheet = '{"panels": []}'), 0, 'others cannot change sheets');

select throws_ok($$
  insert into public.chapter_summaries (chapter_id, sheet) values ('dddddddd-0000-4000-8000-000000000002', '[1]')
$$, '23514', null, 'a sheet must be a JSON object');

delete from public.chapters where id = 'dddddddd-0000-4000-8000-000000000003';
select is((select count(*)::int from public.chapter_summaries), 1, 'a deleted chapter takes its sheet with it');

select * from finish();
rollback;
