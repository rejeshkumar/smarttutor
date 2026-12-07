-- Learning time and completion stamps for the parent progress view. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('a1111111-1111-4111-8111-111111111111', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated'),
  ('b2222222-2222-4222-8222-222222222222', 'pb@test.local', '{"display_name":"Parent B"}', 'authenticated', 'authenticated');

create temp table ids (k text primary key, v uuid);
grant all on ids to authenticated;

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

insert into ids select 'page', lp.id from public.lesson_pages lp
  join public.sections s on s.id = lp.section_id where s.section_code = '7.1' and lp.sequence = 1;

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into ids values ('kid', public.create_student('Kid', '9'));

select is(public.add_learning_time((select v from ids where k='kid'), (select v from ids where k='page'), 30),
  false, 'no time is added for a page that was never opened');

insert into public.lesson_progress (student_id, chapter_id, section_id, lesson_page_id)
values ((select v from ids where k='kid'), '00000000-0000-4000-8000-000000000007',
        '00000000-0000-4000-8000-000000000071', (select v from ids where k='page'));
select is((select completed_at from public.lesson_progress), null, 'in-progress page has no completed_at');

select is(public.add_learning_time((select v from ids where k='kid'), (select v from ids where k='page'), 45),
  true, 'parent adds time for own child without a login');
select is(public.add_learning_time((select v from ids where k='kid'), (select v from ids where k='page'), 5000),
  true, 'large time is accepted but capped');
select is((select active_seconds from public.lesson_progress), 165, 'time adds up, capped at 120 per call');
select is((select seconds from public.learning_time_daily), 165, 'daily total matches');

update public.lesson_progress set completion_status = 'completed';
select isnt((select completed_at from public.lesson_progress), null, 'completing stamps completed_at');
create temp table first_stamp as select completed_at from public.lesson_progress;
update public.lesson_progress set last_seen_at = now() + interval '1 hour';
select is((select completed_at from public.lesson_progress), (select completed_at from first_stamp),
  'completed_at does not move on later visits');

select throws_ok($$ update public.lesson_progress set active_seconds = 99999 $$,
  '42501', null, 'clients cannot set active_seconds directly');
select throws_ok($$ update public.lesson_progress set completed_at = null $$,
  '42501', null, 'clients cannot set completed_at directly');
select throws_ok($$ insert into public.learning_time_daily (student_id, day, seconds)
  values ((select v from ids where k='kid'), current_date, 1) $$,
  '42501', null, 'clients cannot write daily time directly');
reset role;

-- Another parent can neither add time nor see it
select pg_temp.act_as('b2222222-2222-4222-8222-222222222222');
select is(public.add_learning_time((select v from ids where k='kid'), (select v from ids where k='page'), 60),
  false, 'other parent cannot add time');
select is((select count(*)::int from public.learning_time_daily), 0, 'other parent sees no daily time');
reset role;

select * from finish();
rollback;
