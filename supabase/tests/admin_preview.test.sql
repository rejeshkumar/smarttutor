-- Admins preview unpublished subjects as a learner would. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('a1111111-1111-4111-8111-111111111111', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

-- The seeded subject has published quick-check questions on chapter 7. Take the subject back to draft.
update public.curriculum_versions set status = 'draft', published_at = null
  where id = '00000000-0000-4000-8000-000000000001';

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
select ok(not public.can_preview_version('00000000-0000-4000-8000-000000000001'), 'learners cannot preview a draft subject');
select is((public.chapter_exam_info('00000000-0000-4000-8000-000000000007')->>'mcq')::int, 0,
  'learners get no test questions from a draft subject');

select pg_temp.act_as('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
select ok(public.can_preview_version('00000000-0000-4000-8000-000000000001'), 'admins can preview a draft subject');
select ok((public.chapter_exam_info('00000000-0000-4000-8000-000000000007')->>'mcq')::int > 0,
  'admins get the test''s multiple-choice questions from a draft subject');

reset role;
update public.curriculum_versions set status = 'retired' where id = '00000000-0000-4000-8000-000000000001';
select pg_temp.act_as('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
select ok(not public.can_preview_version('00000000-0000-4000-8000-000000000001'), 'retired subjects stay hidden');

select * from finish();
rollback;
