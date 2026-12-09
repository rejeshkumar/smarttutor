-- Owner Usage page. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email, raw_user_meta_data, aud, role, last_sign_in_at, created_at) values
  ('e1111111-1111-4111-8111-111111111111', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated', now(), now()),
  ('e2222222-2222-4222-8222-222222222222', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated', null, now()),
  ('e4444444-4444-4444-8444-444444444444', 'ed@test.local', '{"display_name":"Editor"}', 'authenticated', 'authenticated', null, now());
update public.profiles set role = 'admin' where id = 'e1111111-1111-4111-8111-111111111111';
update public.profiles set role = 'curriculum_approver' where id = 'e4444444-4444-4444-8444-444444444444';

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select pg_temp.act_as('e2222222-2222-4222-8222-222222222222');
select public.create_student('Kid A', '9');
select public.give_family_consent('v1', 'Parent A', true);
reset role;

select pg_temp.act_as('e2222222-2222-4222-8222-222222222222');
select throws_ok($$ select public.admin_usage(30) $$, '42501', null, 'a parent cannot see usage');
reset role;
select pg_temp.act_as('e4444444-4444-4444-8444-444444444444');
select throws_ok($$ select public.admin_usage(30) $$, '42501', null, 'a curriculum approver cannot see usage');
reset role;
set role anon;
select throws_ok($$ select public.admin_usage(30) $$, '42501', null, 'anonymous visitors cannot call it');
reset role;

-- Each new session (a sign-in) is counted
insert into auth.sessions (id, user_id, created_at) values
  (gen_random_uuid(), 'e2222222-2222-4222-8222-222222222222', now()),
  (gen_random_uuid(), 'e2222222-2222-4222-8222-222222222222', now()),
  (gen_random_uuid(), 'e1111111-1111-4111-8111-111111111111', now());
select is((select count(*)::int from public.sign_in_events), 3, 'sign-ins are recorded');
select pg_temp.act_as('e2222222-2222-4222-8222-222222222222');
select throws_ok($$ select count(*) from public.sign_in_events $$, '42501', null, 'parents cannot read sign-ins');
reset role;

select pg_temp.act_as('e1111111-1111-4111-8111-111111111111');
create temp table u as select public.admin_usage(30) as j;
select is((select jsonb_array_length(j->'daily') from u), 30, 'one row per day');
select is((select (j->'totals'->>'parent_accounts')::int from u), 3, 'counts accounts');
select is((select (j->'totals'->>'learners')::int from u), 1, 'counts learners');
select is((select (j->'totals'->>'consent_granted')::int from u), 1, 'counts consent');
select is((select (j->'daily'->-1->>'signups')::int from u), 3, 'today''s sign-ups');
select is((select (j->'daily'->-1->>'logins')::int from u), 3, 'today''s logins');
select is((select jsonb_array_length(public.admin_usage(1000)->'daily')), 180, 'range is capped');
reset role;

select * from finish();
rollback;
