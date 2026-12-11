-- Friends, squads and the weekly league. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(52);

-- Parents A, B, C and D. Asha (A) and Bala (B) have their own logins; Chitra learns on C's account.
insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('a1111111-1111-4111-8111-111111111111', 'pa@test.local', '{"display_name":"Parent A"}', 'authenticated', 'authenticated'),
  ('b1111111-1111-4111-8111-111111111111', 'pb@test.local', '{"display_name":"Parent B"}', 'authenticated', 'authenticated'),
  ('c1111111-1111-4111-8111-111111111111', 'pc@test.local', '{"display_name":"Parent C"}', 'authenticated', 'authenticated'),
  ('d1111111-1111-4111-8111-111111111111', 'pd@test.local', '{"display_name":"Parent D"}', 'authenticated', 'authenticated'),
  ('a2222222-2222-4222-8222-222222222222', 'asha@learners.smarttutor.invalid', '{}', 'authenticated', 'authenticated'),
  ('b2222222-2222-4222-8222-222222222222', 'bala@learners.smarttutor.invalid', '{}', 'authenticated', 'authenticated');

create temp table ids (k text primary key, v uuid);
create temp table res (k text primary key, v jsonb);
grant all on ids, res to authenticated;

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into ids values ('asha', public.create_student('Asha Nair', '9'));
select pg_temp.act_as('b1111111-1111-4111-8111-111111111111');
insert into ids values ('bala', public.create_student('Bala K', '9'));
select pg_temp.act_as('c1111111-1111-4111-8111-111111111111');
insert into ids values ('chitra', public.create_student('Chitra', '10'));
select pg_temp.act_as('d1111111-1111-4111-8111-111111111111');
insert into ids values ('dev', public.create_student('Dev', '9'));

-- Off until a parent turns it on, and only after consent.
select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into res values ('off', public.friends_home((select v from ids where k='asha')));
select is((select (v->>'on')::boolean from res where k='off'), false, 'Friends start off');
select is((select (v->>'consent')::boolean from res where k='off'), false, 'no consent yet');
select ok(public.set_friends_mode('on') ? 'error', 'Friends need consent first');
select public.give_family_consent('v1', 'Parent A', true);
select is(public.set_friends_mode('on')->>'mode', 'on', 'parent A turns Friends on');
select pg_temp.act_as('b1111111-1111-4111-8111-111111111111');
select public.give_family_consent('v1', 'Parent B', true);
select is(public.set_friends_mode('approve')->>'mode', 'approve', 'parent B asks to approve each friend');
select pg_temp.act_as('c1111111-1111-4111-8111-111111111111');
select public.give_family_consent('v1', 'Parent C', true);
select public.set_friends_mode('on');
select pg_temp.act_as('d1111111-1111-4111-8111-111111111111');
select public.give_family_consent('v1', 'Parent D', true);
select public.set_friends_mode('on');
reset role;
select public.link_learner_login((select v from ids where k='asha'), 'a2222222-2222-4222-8222-222222222222', 'asha', 'a1111111-1111-4111-8111-111111111111');
select public.link_learner_login((select v from ids where k='bala'), 'b2222222-2222-4222-8222-222222222222', 'bala', 'b1111111-1111-4111-8111-111111111111');

-- Asha's code
select pg_temp.act_as('a2222222-2222-4222-8222-222222222222');
insert into res values ('asha1', public.friends_home((select v from ids where k='asha')));
select is((select (v->>'on')::boolean from res where k='asha1'), true, 'Friends on for Asha');
select ok((select v->>'code' from res where k='asha1') ~ '^[A-HJ-NP-Z2-9]{6}$', 'Asha has a 6-letter code');
select is(public.friends_home((select v from ids where k='asha'))->>'code', (select v->>'code' from res where k='asha1'), 'the code stays the same');
select throws_ok($$ select * from public.student_friend_codes $$, '42501', null, 'learners cannot read codes directly');
select throws_ok($$ select * from public.friendships $$, '42501', null, 'learners cannot read friendships directly');
select pg_temp.act_as('d1111111-1111-4111-8111-111111111111');
select throws_ok($$ update public.families set friends_mode = 'on' $$, '42501', null, 'mode cannot be set directly');
select pg_temp.act_as('a2222222-2222-4222-8222-222222222222');

-- Parent A cannot act as Asha, who has her own login.
select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
select is(public.friends_home((select v from ids where k='asha')), null, 'a parent cannot act as a child with a login');

-- Bala asks with Asha's code; parent B must okay it before Asha sees it.
select pg_temp.act_as('b2222222-2222-4222-8222-222222222222');
insert into res values ('add1', public.add_friend_by_code((select v from ids where k='bala'),
  lower((select v->>'code' from res where k='asha1'))));
select is((select v->>'status' from res where k='add1'), 'parent', 'Bala''s request waits for parent B');
select is((select v->>'name' from res where k='add1'), 'Asha', 'first name only');
select is(public.add_friend_by_code((select v from ids where k='bala'), (select v->>'code' from res where k='asha1'))->>'status',
  'already', 'asking twice changes nothing');
select pg_temp.act_as('a2222222-2222-4222-8222-222222222222');
select is(jsonb_array_length(public.friends_home((select v from ids where k='asha'))->'requests'), 0, 'Asha sees nothing yet');

select pg_temp.act_as('b1111111-1111-4111-8111-111111111111');
insert into res values ('pb1', public.parent_friends());
select is((select v->'children'->0->'friends'->0->>'status' from res where k='pb1'), 'needs_you', 'parent B sees the request');
select ok(public.parent_approve_friend((select (v->'children'->0->'friends'->0->>'friendship_id')::uuid from res where k='pb1')), 'parent B okays it');

select pg_temp.act_as('a2222222-2222-4222-8222-222222222222');
insert into res values ('asha2', public.friends_home((select v from ids where k='asha')));
select is((select v->'requests'->0->>'name' from res where k='asha2'), 'Bala', 'Asha sees Bala''s request');
select is(public.answer_friend_request((select v from ids where k='asha'),
  (select (v->'requests'->0->>'friendship_id')::uuid from res where k='asha2'), true)->>'status', 'friends', 'Asha accepts');
insert into res values ('asha3', public.friends_home((select v from ids where k='asha')));
select is((select jsonb_array_length(v->'friends') from res where k='asha3'), 1, 'Asha and Bala are friends');
select is((select jsonb_array_length(v->'league') from res where k='asha3'), 2, 'league has Asha and Bala');

-- Chitra (on her parent's account) adds Asha; Asha accepts.
select pg_temp.act_as('c1111111-1111-4111-8111-111111111111');
select is(public.add_friend_by_code((select v from ids where k='chitra'), (select v->>'code' from res where k='asha1'))->>'status',
  'sent', 'Chitra''s request goes straight to Asha');
select pg_temp.act_as('a2222222-2222-4222-8222-222222222222');
select is(public.answer_friend_request((select v from ids where k='asha'),
  (select (public.friends_home((select v from ids where k='asha'))->'requests'->0->>'friendship_id')::uuid), true)->>'status',
  'friends', 'Asha accepts Chitra');

-- Wrong codes are limited.
select is(public.add_friend_by_code((select v from ids where k='asha'), (select v->>'code' from res where k='asha1'))->>'error',
  'That''s your own code! Share it with a friend instead.', 'own code');
select public.add_friend_by_code((select v from ids where k='asha'), 'ZZZZZ' || n) from generate_series(1, 9) n;
select ok(public.add_friend_by_code((select v from ids where k='asha'), 'ZZZZZZ')->>'error' like 'That code%', 'tenth wrong code');
select ok(public.add_friend_by_code((select v from ids where k='asha'), 'ZZZZZY')->>'error' like 'Too many%', 'then blocked for the day');

-- League points: XP this week + 10 per active day.
reset role;
insert into public.learning_time_daily (student_id, day, seconds)
  values ((select v from ids where k='asha'), public.india_today(), 300);
select pg_temp.act_as('a2222222-2222-4222-8222-222222222222');
insert into res values ('asha4', public.friends_home((select v from ids where k='asha')));
select is((select jsonb_array_length(v->'league') from res where k='asha4'), 3, 'league has three');
select is((select (v->'league'->0->>'points')::int from res where k='asha4'), 10, 'a day of learning is 10 points');
select is((select (v->'league'->0->>'me')::boolean from res where k='asha4'), true, 'Asha leads');
select ok((select v from res where k='asha4')::text not like '%Nair%', 'no surnames anywhere');

-- Cheers
select ok(public.send_cheer((select v from ids where k='asha'), (select v from ids where k='bala'), 'fire'), 'Asha cheers Bala');
select ok(not public.send_cheer((select v from ids where k='asha'), (select v from ids where k='bala'), 'clap'), 'one cheer a day');
select ok(not public.send_cheer((select v from ids where k='asha'), (select v from ids where k='dev'), 'clap'), 'no cheers to strangers');
select ok(not public.send_cheer((select v from ids where k='asha'), (select v from ids where k='chitra'), 'hello'), 'only fixed cheers');
select pg_temp.act_as('b2222222-2222-4222-8222-222222222222');
select is(public.friends_home((select v from ids where k='bala'))->'cheers'->0->>'cheer', 'fire', 'Bala sees the cheer');

-- Squads
select pg_temp.act_as('a2222222-2222-4222-8222-222222222222');
select ok(public.create_squad((select v from ids where k='asha'), 'Stinky Pigs', 3) ? 'error', 'free-text names are refused');
insert into res values ('sq', public.create_squad((select v from ids where k='asha'), 'Brainy Tigers', 3));
select is((select (v->>'ok')::boolean from res where k='sq'), true, 'Asha starts a squad');
select is(public.invite_to_squad((select v from ids where k='asha'), (select (v->>'id')::uuid from res where k='sq'),
  (select v from ids where k='bala'))->>'status', 'invited', 'Asha invites Bala');
select ok(public.invite_to_squad((select v from ids where k='asha'), (select (v->>'id')::uuid from res where k='sq'),
  (select v from ids where k='dev')) ? 'error', 'only friends can be invited');
select pg_temp.act_as('b2222222-2222-4222-8222-222222222222');
select is(public.friends_home((select v from ids where k='bala'))->'squads'->0->>'invited_by', 'Asha', 'Bala sees the invite');
select is(public.answer_squad_invite((select v from ids where k='bala'), (select (v->>'id')::uuid from res where k='sq'), true)->>'status',
  'joined', 'Bala joins');

-- Last week both learned 3 days: the squad goal was met.
reset role;
update public.squads set created_at = now() - interval '14 days';
update public.squad_members set joined_at = now() - interval '14 days';
insert into public.learning_time_daily (student_id, day, seconds)
select s, public.week_start(public.india_today()) - 7 + d, 120
from unnest(array[(select v from ids where k='asha'), (select v from ids where k='bala')]) s, generate_series(0, 2) d;
select pg_temp.act_as('a2222222-2222-4222-8222-222222222222');
insert into res values ('asha5', public.friends_home((select v from ids where k='asha')));
select is((select (v->'squads'->0->>'streak')::int from res where k='asha5'), 1, 'squad streak of one week');
select is((select jsonb_array_length(v->'squads'->0->'members') from res where k='asha5'), 2, 'two squad members');
select ok(exists (select 1 from public.student_badges where badge = 'squad_goal'), 'squad goal badge');
select is((select (v->'last_week'->>'place')::int from res where k='asha5'), 1, 'Asha came first last week');

-- Strangers see nothing.
select pg_temp.act_as('d1111111-1111-4111-8111-111111111111');
select is(public.friends_home((select v from ids where k='asha')), null, 'strangers get nothing');
select ok(not public.remove_friend((select (v->'friends'->0->>'friendship_id')::uuid from res where k='asha5')), 'strangers cannot unfriend');

-- Parent B turns Friends off: Bala's friends and squad places go.
select pg_temp.act_as('b1111111-1111-4111-8111-111111111111');
select public.set_friends_mode('off');
select pg_temp.act_as('a2222222-2222-4222-8222-222222222222');
insert into res values ('asha6', public.friends_home((select v from ids where k='asha')));
select is((select jsonb_array_length(v->'friends') from res where k='asha6'), 1, 'only Chitra is left');
select is((select jsonb_array_length(v->'squads'->0->'members') from res where k='asha6'), 1, 'Bala left the squad');
reset role;
select is((select count(*)::int from public.friendships f where (select v from ids where k='bala') in (f.requester_id, f.addressee_id)),
  0, 'Bala''s friendships are deleted');

-- Asha's parent can remove a friend.
select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
select ok(public.remove_friend((select (v->'friends'->0->>'friendship_id')::uuid from res where k='asha6')), 'parent A removes Chitra');

select * from finish();
rollback;
