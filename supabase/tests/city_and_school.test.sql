-- City and school counts on the owner Usage page. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at) values
  ('f1111111-1111-4111-8111-111111111111', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated', now()),
  ('f2222222-2222-4222-8222-222222222222', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated', now()),
  ('f3333333-3333-4333-8333-333333333333', 'pb@test.local', '{"display_name":"Parent B"}', 'authenticated', 'authenticated', now());
update public.profiles set role = 'admin' where id = 'f1111111-1111-4111-8111-111111111111';

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select pg_temp.act_as('f2222222-2222-4222-8222-222222222222');
create temp table a_kids (id uuid) on commit drop;
grant all on a_kids to authenticated;
insert into a_kids select public.create_student('Kid A1', '9');
insert into a_kids select public.create_student('Kid A2', '9');
reset role;
select pg_temp.act_as('f3333333-3333-4333-8333-333333333333');
create temp table b_kid as select public.create_student('Kid B', '9') as id;
reset role;

-- Parent A saves city and schools; spelling differences are grouped
select pg_temp.act_as('f2222222-2222-4222-8222-222222222222');
select lives_ok(format($$ select public.set_family_places('  Kochi ', %L::jsonb) $$,
  (select jsonb_agg(jsonb_build_object('student_id', id, 'school', ' Bhavans  Vidya Mandir ')) from a_kids)),
  'a parent saves city and schools');
select is((select city from public.families where owner_user_id = auth.uid()), 'Kochi', 'city is trimmed');
select ok((select place_asked_at is not null from public.families where owner_user_id = auth.uid()), 'asked once');
select is((select count(*)::int from public.students where school = 'Bhavans Vidya Mandir'), 2, 'schools saved, spaces tidied');
-- Another family's child is ignored
select lives_ok(format($$ select public.set_family_places(null, '[{"student_id": "%s", "school": "Hack"}]'::jsonb) $$,
  (select id from b_kid)), 'a foreign child is ignored without error');
select is((select city from public.families where owner_user_id = auth.uid()), 'Kochi', 'a null city leaves it unchanged');
select throws_ok($$ select public.admin_usage_places(30) $$, '42501', null, 'a parent cannot see places');
reset role;
select is((select school from public.students where id = (select id from b_kid)), null, 'other family''s child untouched');

select pg_temp.act_as('f3333333-3333-4333-8333-333333333333');
select public.set_family_places('kochi', format('[{"student_id": "%s", "school": "bhavans vidya mandir"}]', (select id from b_kid))::jsonb);
select public.skip_family_places();
reset role;

-- One learner was active today
insert into public.learning_time_daily (student_id, day, seconds)
select id, (now() at time zone 'Asia/Kolkata')::date, 120 from a_kids limit 1;

-- Sign-ins, and the place noted for one of them
insert into auth.sessions (id, user_id, created_at) values
  (gen_random_uuid(), 'f2222222-2222-4222-8222-222222222222', now()),
  (gen_random_uuid(), 'f3333333-3333-4333-8333-333333333333', now());
select pg_temp.act_as('f2222222-2222-4222-8222-222222222222');
select public.note_sign_in_place('Kochi', 'KL', 'in');
select public.note_sign_in_place('Mumbai', 'MH', 'IN');
reset role;
select is((select city || ',' || region || ',' || country from public.sign_in_events
           where user_id = 'f2222222-2222-4222-8222-222222222222'), 'Kochi,KL,IN', 'place noted once, on the newest sign-in');

select pg_temp.act_as('f1111111-1111-4111-8111-111111111111');
create temp table p as select public.admin_usage_places(30) as j;
select is((select j->'cities'->0->>'city' from p), 'Kochi', 'top city');
select is((select (j->'cities'->0->>'families')::int from p), 2, 'families in Kochi, spellings grouped');
select is((select (j->'cities'->0->>'learners')::int from p), 3, 'learners in Kochi');
select is((select (j->'cities'->0->>'active')::int from p), 1, 'active learners in Kochi');
select is((select (j->'schools'->0->>'learners')::int from p), 3, 'learners at the school, spellings grouped');
select is((select j->'cities'->-1->>'city' from p), null, 'admin family without a city is last, as not given');
select is((select (j->'sign_in_places'->0->>'logins')::int from p), 1, 'sign-ins by place');
reset role;

select * from finish();
rollback;
