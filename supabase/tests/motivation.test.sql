-- XP, streaks, badges and the daily challenge. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('a1111111-1111-4111-8111-111111111111', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated'),
  ('b2222222-2222-4222-8222-222222222222', 'pb@test.local', '{"display_name":"Parent B"}', 'authenticated', 'authenticated');

create temp table ids (k text primary key, v uuid);
create temp table res (k text primary key, v jsonb);
grant all on ids, res to authenticated;

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

-- Only this question is published for Grade 9, so it is everyone's challenge today.
update public.quiz_questions set content_status = 'draft';
insert into public.quiz_questions (chapter_id, section_id, sequence, prompt, options, correct_option, explanation, content_status) values
  ('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000073', 201, 'Unit of work?', '["joule","newton"]', 0, 'Work is in joules.', 'published');

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into ids values ('kid', public.create_student('Kid', '9'));
insert into ids values ('kid2', public.create_student('Kid Two', '9'));
reset role;

-- Kid: active 5 and 4 days ago, missed 3 days ago (the freeze covers it), active 2 days ago,
-- yesterday and today. Kid Two: active 4 days ago, then missed two days in a row.
insert into public.learning_time_daily (student_id, day, seconds)
select (select v from ids where k='kid'), public.india_today() - d, 300 from unnest(array[5,4,2,1,0]) d;
insert into public.learning_time_daily (student_id, day, seconds) values
  ((select v from ids where k='kid2'), public.india_today() - 4, 300),
  ((select v from ids where k='kid2'), public.india_today() - 3, 30);  -- under a minute: doesn't count

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into res values ('m1', public.motivation_summary((select v from ids where k='kid')));
select is((select (v->>'streak')::int from res where k='m1'), 5, 'one missed day is frozen and the streak goes on');
select is((select (v->>'freeze_ready')::boolean from res where k='m1'), false, 'the freeze was used this week');
select ok((select v->>'frozen_on' from res where k='m1') is not null, 'the frozen day is reported');
select is((select (v->>'today_active')::boolean from res where k='m1'), true, 'today counts');
select ok((select v->'badges' from res where k='m1') @> '[{"badge":"streak_3"}]', 'a 3-day streak earns On fire');
select is((select (v->>'xp')::int from res where k='m1'), 0, 'no XP before doing anything');

insert into res values ('m2', public.motivation_summary((select v from ids where k='kid2')));
select is((select (v->>'streak')::int from res where k='m2'), 0, 'two missed days in a row end the streak');
select is((select (v->>'best_streak')::int from res where k='m2'), 1, 'best streak is kept');

-- Daily challenge
select is((select v->>'started' from (select public.daily_challenge_status((select v from ids where k='kid')) v) s), 'false', 'not started yet');
insert into res values ('start', public.start_daily_challenge((select v from ids where k='kid')));
select is((select v->'question'->>'prompt' from res where k='start'), 'Unit of work?', 'today''s question');
select ok(not ((select v from res where k='start')::text like '%correct_option%'), 'no answer while the clock runs');
select is((select (v->>'limit_seconds')::int from res where k='start'), 60, '60 seconds');

insert into res values ('ans', public.answer_daily_challenge((select v from ids where k='kid'), 0));
select is((select (v->'result'->>'correct')::boolean from res where k='ans'), true, 'right answer');
select is((select (v->'result'->>'xp')::int from res where k='ans'), 30, 'quick right answer earns 30 XP');
select is((select (v->'result'->>'class_right')::int from res where k='ans'), 1, 'class result counted');

insert into res values ('ans2', public.answer_daily_challenge((select v from ids where k='kid'), 1));
select is((select (v->'result'->>'chosen_option')::int from res where k='ans2'), 0, 'answering again changes nothing');

-- Kid Two runs out of time.
insert into res values ('start2', public.start_daily_challenge((select v from ids where k='kid2')));
reset role;
update public.daily_challenge_answers set started_at = now() - interval '90 seconds'
  where student_id = (select v from ids where k='kid2');
select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into res values ('late', public.answer_daily_challenge((select v from ids where k='kid2'), 0));
select is((select (v->'result'->>'correct')::boolean from res where k='late'), false, 'too late is not right');
select is((select (v->'result'->>'xp')::int from res where k='late'), 5, 'a try still earns 5 XP');

insert into res values ('m3', public.motivation_summary((select v from ids where k='kid')));
select is((select (v->>'xp')::int from res where k='m3'), 30, 'challenge XP counts');
select ok((select v->'badges' from res where k='m3') @> '[{"badge":"challenge_speed","new":true}]', 'Lightning badge, new');

select public.mark_motivation_seen((select v from ids where k='kid'), 1);
insert into res values ('m4', public.motivation_summary((select v from ids where k='kid')));
select ok(not ((select v->'badges' from res where k='m4') @> '[{"new":true}]'), 'seen badges are no longer new');

-- Someone else's child
select pg_temp.act_as('b2222222-2222-4222-8222-222222222222');
select is(public.motivation_summary((select v from ids where k='kid')), null, 'strangers get nothing');
select is(public.start_daily_challenge((select v from ids where k='kid')), null, 'strangers cannot start a challenge');
select is_empty($$ select * from public.student_badges $$, 'strangers cannot read badges');

select * from finish();
rollback;
