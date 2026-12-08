-- Parent consent, child logins and the weekly email preference. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('c1111111-1111-4111-8111-111111111111', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated'),
  ('c2222222-2222-4222-8222-222222222222', 'pb@test.local', '{"display_name":"Parent B"}', 'authenticated', 'authenticated');

create temp table ids (k text primary key, v uuid);
grant all on ids to authenticated;

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select pg_temp.act_as('c1111111-1111-4111-8111-111111111111');
insert into ids values ('kid', public.create_student('Kid', '9'));
select is(public.can_create_learner_login((select v from ids where k='kid')), false,
  'no child login before consent');
select throws_ok($$ select public.give_family_consent('v1', 'Parent A', false) $$,
  '22023', null, 'consent needs the adult-parent declaration');
select lives_ok($$ select public.give_family_consent('v1', 'Parent A', true) $$, 'parent gives consent');
select is((select consent_status from public.families), 'granted', 'family consent is granted');
select is((select count(*)::int from public.consent_records), 1, 'parent sees their consent record');
select is(public.can_create_learner_login((select v from ids where k='kid')), true,
  'child login allowed after consent');
select throws_ok($$ update public.families set consent_status = 'granted' $$,
  '42501', null, 'consent cannot be set directly');
select lives_ok($$ update public.families set weekly_email = false $$, 'parent turns weekly email off');
select is((select weekly_email from public.families), false, 'weekly email preference saved');
reset role;

-- Another parent cannot create a login for this child
select pg_temp.act_as('c2222222-2222-4222-8222-222222222222');
select is(public.can_create_learner_login((select v from ids where k='kid')), false,
  'other parent cannot create a login for the child');
reset role;

-- The server creates the child's auth user, then links it with the secret key
insert into auth.users (id, email, aud, role) values
  ('c3333333-3333-4333-8333-333333333333', 'kid1@learners.smarttutor.invalid', 'authenticated', 'authenticated');
select pg_temp.act_as('c1111111-1111-4111-8111-111111111111');
select throws_ok($$ select public.link_learner_login((select v from ids where k='kid'),
  'c3333333-3333-4333-8333-333333333333', 'kid1', 'c1111111-1111-4111-8111-111111111111') $$,
  '42501', null, 'signed-in users cannot link logins themselves');
reset role;
select lives_ok($$ select public.link_learner_login((select v from ids where k='kid'),
  'c3333333-3333-4333-8333-333333333333', 'kid1', 'c1111111-1111-4111-8111-111111111111') $$,
  'server links the child login');
select is((select role::text from public.profiles where id = 'c3333333-3333-4333-8333-333333333333'), 'student',
  'child login gets a student profile');
select is((select count(*)::int from public.families where owner_user_id = 'c3333333-3333-4333-8333-333333333333'), 0,
  'child login has no family of its own');
select is((select login_username from public.students where id = (select v from ids where k='kid')), 'kid1',
  'child login is linked to the student');

select pg_temp.act_as('c1111111-1111-4111-8111-111111111111');
select is(public.is_guardian_of_login('c3333333-3333-4333-8333-333333333333'), true,
  'parent manages the child login');
select is(public.withdraw_family_consent(), array['c3333333-3333-4333-8333-333333333333'::uuid],
  'withdrawing consent returns the child logins to delete');
reset role;

delete from auth.users where id = 'c3333333-3333-4333-8333-333333333333';

-- A parent who is also an admin can give consent; a child's own login cannot
update public.profiles set role = 'admin' where id = 'c2222222-2222-4222-8222-222222222222';
select pg_temp.act_as('c2222222-2222-4222-8222-222222222222');
select lives_ok($$ select public.give_family_consent('v1', 'Parent B', true) $$, 'admin parent gives consent');
reset role;
insert into auth.users (id, email, aud, role) values
  ('c4444444-4444-4444-8444-444444444444', 'kid2@learners.smarttutor.invalid', 'authenticated', 'authenticated');
update public.profiles set role = 'student' where id = 'c4444444-4444-4444-8444-444444444444';
select pg_temp.act_as('c4444444-4444-4444-8444-444444444444');
select throws_ok($$ select public.give_family_consent('v1', 'Kid', true) $$, '42501', null,
  'a student login cannot give consent');
reset role;
select is((select login_username from public.students where id = (select v from ids where k='kid')), null,
  'deleting the login clears the username');

select * from finish();
rollback;
