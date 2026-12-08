-- Admin Students page and nudges. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('d1111111-1111-4111-8111-111111111111', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated'),
  ('d2222222-2222-4222-8222-222222222222', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated'),
  ('d3333333-3333-4333-8333-333333333333', 'pb@test.local', '{"display_name":"Parent B"}', 'authenticated', 'authenticated'),
  ('d4444444-4444-4444-8444-444444444444', 'ed@test.local', '{"display_name":"Editor"}', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'd1111111-1111-4111-8111-111111111111';
update public.profiles set role = 'curriculum_approver' where id = 'd4444444-4444-4444-8444-444444444444';

create temp table ids (k text primary key, v uuid);
grant all on ids to authenticated;

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

-- Parent A has consent and a child; Parent B has a child but no consent.
select pg_temp.act_as('d2222222-2222-4222-8222-222222222222');
insert into ids values ('kidA', public.create_student('Kid A', '9'));
select public.give_family_consent('v1', 'Parent A', true);
reset role;
select pg_temp.act_as('d3333333-3333-4333-8333-333333333333');
insert into ids values ('kidB', public.create_student('Kid B', '8'));
reset role;

-- Only admins see the list
select pg_temp.act_as('d2222222-2222-4222-8222-222222222222');
select throws_ok($$ select * from public.admin_student_activity() $$, '42501', null, 'a parent cannot list students');
reset role;
select pg_temp.act_as('d4444444-4444-4444-8444-444444444444');
select throws_ok($$ select * from public.admin_student_activity() $$, '42501', null, 'a curriculum approver cannot list students');
reset role;

select pg_temp.act_as('d1111111-1111-4111-8111-111111111111');
select is((select count(*)::int from public.admin_student_activity()), 2, 'admin sees every student');
select is((select consent_status from public.admin_student_activity() where student_id = (select v from ids where k='kidB')),
  'pending', 'list shows consent');
select is((select last_seen_at from public.admin_student_activity() where student_id = (select v from ids where k='kidA')),
  null, 'a student who never opened a page has no last activity');

-- Nudging
select throws_ok($$ select public.record_student_nudge((select v from ids where k='kidB'), 'Never started', 'Hi', true, true) $$,
  'P0001', 'this family has not given parent consent', 'no nudge without parent consent');
select throws_ok($$ select public.record_student_nudge((select v from ids where k='kidA'), 'Never started', 'Hi', false, false) $$,
  '22023', null, 'a nudge must be an email or a note');
select lives_ok($$ insert into ids values ('n1', public.record_student_nudge((select v from ids where k='kidA'), 'Never started', '  Ten minutes today!  ', true, true)) $$,
  'admin nudges a consented student');
select isnt((select last_nudge_at from public.admin_student_activity() where student_id = (select v from ids where k='kidA')),
  null, 'list shows the last nudge');
select throws_ok($$ select public.record_student_nudge((select v from ids where k='kidA'), 'x', 'Again', false, true) $$,
  'P0001', 'this learner was nudged in the last 3 days', 'at most one nudge every 3 days');
select is((select count(*)::int from public.audit_events where action = 'student.nudged'), 1, 'nudge is audited');
select throws_ok($$ insert into public.student_nudges (student_id, reason, message, email_parent, in_app)
  values ((select v from ids where k='kidA'), 'x', 'y', false, true) $$, '42501', null, 'no direct inserts');
reset role;
select is((select message from public.student_nudges where id = (select v from ids where k='n1')), 'Ten minutes today!', 'message is trimmed');
select is((select email_status from public.student_nudges where id = (select v from ids where k='n1')), 'pending', 'email starts pending');

-- The family sees the in-app note, but not the admin's reason; others see nothing
select pg_temp.act_as('d2222222-2222-4222-8222-222222222222');
select is((select message from public.student_nudges), 'Ten minutes today!', 'parent sees the in-app note');
select throws_ok($$ select reason from public.student_nudges $$, '42501', null, 'parent cannot read the admin reason');
select throws_ok($$ select public.record_student_nudge((select v from ids where k='kidA'), 'x', 'y', false, true) $$,
  '42501', null, 'a parent cannot send nudges');
reset role;
select pg_temp.act_as('d3333333-3333-4333-8333-333333333333');
select is((select count(*)::int from public.student_nudges), 0, 'another parent sees no notes');
reset role;

-- A parent who stops reminder emails can still get in-app notes
update public.families set nudge_email = false
  where owner_user_id = 'd2222222-2222-4222-8222-222222222222';
delete from public.student_nudges;
select pg_temp.act_as('d1111111-1111-4111-8111-111111111111');
select throws_ok($$ select public.record_student_nudge((select v from ids where k='kidA'), 'x', 'y', true, false) $$,
  'P0001', 'this parent turned off reminder emails', 'no email after the parent opts out');
reset role;

select * from finish();
rollback;
