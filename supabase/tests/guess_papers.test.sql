-- Guess papers (guess_papers): only the server reads them. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';

set local role service_role;
select lives_ok($$
  insert into public.guess_papers (grade, subject, number, title, content)
  values ('10', 'science', 49, 'Test paper', '{"questions": []}')
$$, 'the server saves a paper');
select is((select status from public.guess_papers where number = 49), 'draft', 'a new paper is a draft');
select throws_ok($$
  insert into public.guess_papers (grade, subject, number, title, content)
  values ('10', 'science', 49, 'Again', '{"questions": []}')
$$, '23505', null, 'one paper per number');
select throws_ok($$
  insert into public.guess_papers (grade, subject, number, title, content) values ('10', 'science', 48, 'Bad', '{}')
$$, '23514', null, 'a paper needs its questions');
reset role;

-- The content holds the answers, so nobody signed in may read it, not even an admin.
select set_config('role', 'authenticated', true),
       set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1","role":"authenticated"}', true);
select throws_ok($$ select content from public.guess_papers $$, '42501', null, 'signed-in users cannot read the answers');
reset role;
set local role anon;
select throws_ok($$ select title from public.guess_papers $$, '42501', null, 'visitors cannot read them');
reset role;

select * from finish();
rollback;
