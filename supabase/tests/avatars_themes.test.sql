-- Avatars and colour themes unlocked by level. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('a1111111-1111-4111-8111-111111111111', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated'),
  ('b2222222-2222-4222-8222-222222222222', 'pb@test.local', '{"display_name":"Parent B"}', 'authenticated', 'authenticated');

create temp table ids (k text primary key, v uuid);
grant all on ids to authenticated;

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into ids values ('kid', public.create_student('Kid', '9'));

select is(public.set_student_look((select v from ids where k='kid'), 'fox', 'ocean') ->> 'ok', 'true',
  'a level 1 learner can pick a level 1 avatar');
select is((select avatar from public.student_motivation where student_id = (select v from ids where k='kid')), 'fox',
  'the avatar is saved and readable');
select is(public.set_student_look((select v from ids where k='kid'), 'dragon', 'ocean') ->> 'error', 'locked',
  'an avatar above the learner''s level is refused');
select is(public.set_student_look((select v from ids where k='kid'), 'fox', 'gold') ->> 'level', '8',
  'a locked theme says the level it opens at');
select is(public.set_student_look((select v from ids where k='kid'), 'nope', 'ocean') ->> 'error', 'unknown_avatar',
  'an unknown avatar is refused');
select is(public.set_student_look((select v from ids where k='kid'), null, null) ->> 'ok', 'true',
  'going back to the initial and the default theme works');
select is((select theme from public.student_motivation where student_id = (select v from ids where k='kid')), 'ocean',
  'no theme means Ocean');

-- Ten right daily challenges at 30 XP = 300 XP = level 3: Owl and Sunset open.
reset role;
insert into public.daily_challenge_answers (student_id, day, grade, question_id, answered_at, chosen_option, correct, seconds, xp)
select (select v from ids where k='kid'), public.india_today() - d, '9', (select id from public.quiz_questions limit 1),
       now() - make_interval(days => d), 0, true, 5, 30
from generate_series(1, 10) d;
select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
select is(public.set_student_look((select v from ids where k='kid'), 'owl', 'sunset') ->> 'ok', 'true',
  'levelling up opens more');

select pg_temp.act_as('b2222222-2222-4222-8222-222222222222');
select is(public.set_student_look((select v from ids where k='kid'), 'cat', 'ocean') ->> 'error', 'not_allowed',
  'another family can''t change it');

select * from finish();
rollback;
