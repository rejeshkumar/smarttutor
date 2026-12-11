-- Quick revision swipe cards. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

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

-- One published question and three key words in the Grade 9 chapter.
update public.quiz_questions set content_status = 'draft';
insert into public.quiz_questions (id, chapter_id, section_id, sequence, prompt, options, correct_option, explanation, content_status) values
  ('c3333333-3333-4333-8333-333333333333', '00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000073',
   301, 'Unit of work?', '["joule","newton"]', 0, 'Work is in joules.', 'published');
update public.lesson_pages set key_terms = '[]';
update public.lesson_pages set key_terms = '[{"term":"Work","meaning":"Force times distance."},{"term":"Power","meaning":"Work per second."},{"term":"Joule","meaning":"The unit of work."}]'
  where id = (select lp.id from public.lesson_pages lp join public.sections s on s.id = lp.section_id
              where s.chapter_id = '00000000-0000-4000-8000-000000000007' and lp.content_status = 'published'
              order by s.sequence, lp.sequence limit 1);

select pg_temp.act_as('a1111111-1111-4111-8111-111111111111');
insert into ids values ('kid', public.create_student('Kid', '9'));
insert into res values ('cards', public.next_revision_cards((select v from ids where k='kid')));
select is(jsonb_array_length((select v from res where k='cards')), 4, 'one question and three key words');
select ok(not ((select v from res where k='cards')::text like '%correct_option%'), 'questions come without their answer');
select ok((select v from res where k='cards') @> '[{"kind":"question","prompt":"Unit of work?"}]', 'the question is there');
select ok(exists (select 1 from jsonb_array_elements((select v from res where k='cards')) c
                  where c->>'kind' = 'word' and jsonb_array_length(c->'choices') = 3), 'a pick-the-word card has three choices');

insert into res values ('wrong', public.answer_revision_card((select v from ids where k='kid'),
  'q:c3333333-3333-4333-8333-333333333333', 'question', 1, null));
select is((select (v->>'correct')::boolean from res where k='wrong'), false, 'wrong answer');
select is((select (v->>'correct_option')::int from res where k='wrong'), 0, 'the right option comes after answering');
select is((select (v->>'xp')::int from res where k='wrong'), 1, 'a try earns 1 XP');
insert into res values ('again', public.answer_revision_card((select v from ids where k='kid'),
  'q:c3333333-3333-4333-8333-333333333333', 'question', 0, null));
select is((select (v->>'xp')::int from res where k='again'), 0, 'only the first answer to a card each day earns XP');

insert into res values ('flash', public.answer_revision_card((select v from ids where k='kid'),
  (select c->>'key' from jsonb_array_elements((select v from res where k='cards')) c where c->>'kind' <> 'question' limit 1),
  'flash', null, true));
select is((select (v->'today'->>'cards')::int from res where k='flash'), 3, 'today counts every answer');
select is((select (v->'today'->>'xp')::int from res where k='flash'), 2, 'today''s XP');
select ok((select (v->'today'->>'seconds')::int from res where k='flash') >= 8, 'revising counts as learning time');

select is((public.motivation_summary((select v from ids where k='kid'))->>'xp')::int, 2, 'revision XP is in the level XP');
-- The question was missed and answered within ten minutes, so it waits; the known word is done for today.
select is(jsonb_array_length(public.next_revision_cards((select v from ids where k='kid'))), 2, 'answered cards wait');

select throws_ok(
  format('select public.answer_revision_card(%L, %L, %L, null, true)', (select v from ids where k='kid'), 'k:00000000-0000-4000-8000-000000000000:nope', 'flash'),
  '22023', 'card not found', 'a made-up key word is refused');

-- Another parent can't see or answer this learner's cards.
select pg_temp.act_as('b2222222-2222-4222-8222-222222222222');
select is(public.next_revision_cards((select v from ids where k='kid')), null, 'no cards for someone else''s child');
select throws_ok(
  format('select public.answer_revision_card(%L, %L, %L, 0, null)', (select v from ids where k='kid'), 'q:c3333333-3333-4333-8333-333333333333', 'question'),
  '42501', 'learner not found', 'no answering for someone else''s child');

select * from finish();
rollback;
