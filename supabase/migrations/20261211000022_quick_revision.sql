-- Quick revision: a full-screen swipe feed of bite-sized cards for 5-minute sessions.
--
-- Three kinds of card, mixed together:
--   question  a published quick-check question, answered with one tap (checked here, so the
--             answer never reaches the phone before the tap)
--   flash     a key word: tap to flip and see its meaning, then "Knew it" or "Still learning"
--   word      a key word's meaning: pick the right word out of three
--
-- * Cards the learner got wrong come back first, then ones never seen, then the oldest seen.
--   A card answered right today does not come back today.
-- * XP (only the first answer to a card each day counts, at most 50 XP a day):
--     question right 3, wrong 1   word right 2, wrong 1   flash 1
--   It is added to public.student_xp_events() as kind 'revision', so the level, the weekly XP
--   and the badges in motivation_summary() include it.
-- * Time spent revising counts as learning time (learning_time_daily), so it keeps the streak
--   going and shows in the Parent view. Each answer adds the seconds since the previous one,
--   at most 30.
-- * Badge 'revise_50': 50 revision cards done.

create table public.revision_answers (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.students(id) on delete cascade,
  -- 'q:<question id>' or 'k:<lesson page id>:<word in lower case>'
  card_key text not null check (char_length(card_key) between 3 and 200),
  kind text not null check (kind in ('question', 'flash', 'word')),
  question_id uuid references public.quiz_questions(id) on delete cascade,
  lesson_page_id uuid references public.lesson_pages(id) on delete cascade,
  chosen_option int,
  -- For a flash card: true when the learner knew it.
  correct boolean not null,
  day date not null,
  answered_at timestamptz not null default now(),
  xp int not null default 0 check (xp between 0 and 3)
);
create index revision_answers_student_card_idx on public.revision_answers(student_id, card_key, answered_at desc);
create index revision_answers_student_day_idx on public.revision_answers(student_id, day);

alter table public.revision_answers enable row level security;
create policy "revision_answers: read accessible" on public.revision_answers
  for select to authenticated using (public.can_read_student(student_id));
revoke all on public.revision_answers from anon, authenticated;
grant select on public.revision_answers to authenticated;
grant select on public.revision_answers to service_role;

-- ---------------------------------------------------------------------------
-- The cards
-- ---------------------------------------------------------------------------
-- The chapters a learner revises: one chapter if asked (of their class's published subjects),
-- otherwise the chapters they have opened, or every chapter of their class if none yet.
create or replace function public.revision_chapters(p_student_id uuid, p_chapter_id uuid)
returns table (chapter_id uuid)
language sql stable security definer set search_path = '' as $$
  with mine as (
    select c.id
    from public.students st
    join public.curriculum_versions v on v.grade = st.grade_level and v.status = 'published'
    join public.chapters c on c.curriculum_version_id = v.id
    where st.id = p_student_id
  ), opened as (
    select distinct p.chapter_id as id from public.lesson_progress p
    where p.student_id = p_student_id and p.chapter_id in (select id from mine)
  )
  select id from mine where p_chapter_id is not null and id = p_chapter_id
  union
  select id from opened where p_chapter_id is null
  union
  select id from mine where p_chapter_id is null and not exists (select 1 from opened);
$$;
revoke execute on function public.revision_chapters(uuid, uuid) from public, anon, authenticated;

-- Key words of the published pages of some chapters, one row per word.
create or replace function public.revision_terms(p_chapter_ids uuid[])
returns table (card_key text, lesson_page_id uuid, chapter_id uuid, term text, meaning text)
language sql stable security definer set search_path = '' as $$
  select distinct on (lower(btrim(t ->> 'term')), s.chapter_id)
         'k:' || lp.id || ':' || lower(btrim(t ->> 'term')), lp.id, s.chapter_id,
         btrim(t ->> 'term'), btrim(t ->> 'meaning')
  from public.lesson_pages lp
  join public.sections s on s.id = lp.section_id
  cross join lateral jsonb_array_elements(lp.key_terms) t
  where s.chapter_id = any(p_chapter_ids)
    and lp.content_status = 'published'
    and coalesce(btrim(t ->> 'term'), '') <> '' and coalesce(btrim(t ->> 'meaning'), '') <> ''
  order by lower(btrim(t ->> 'term')), s.chapter_id, s.sequence, lp.sequence;
$$;
revoke execute on function public.revision_terms(uuid[]) from public, anon, authenticated;

-- The next cards for the feed, mixed: about three questions to every two key words. Never sends
-- a question's answer. p_skip: card keys the feed already holds.
create or replace function public.next_revision_cards(
  p_student_id uuid, p_chapter_id uuid default null, p_limit int default 10, p_skip text[] default '{}')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_chapters uuid[];
  v_limit int := least(greatest(coalesce(p_limit, 10), 1), 20);
  v_today date := public.india_today();
  v_cards jsonb;
begin
  if not public.can_write_progress(p_student_id) then
    return null;
  end if;
  select array_agg(chapter_id) into v_chapters from public.revision_chapters(p_student_id, p_chapter_id);
  if v_chapters is null then
    return '[]'::jsonb;
  end if;

  with last_answer as (
    select distinct on (a.card_key) a.card_key, a.correct, a.answered_at, a.day
    from public.revision_answers a
    where a.student_id = p_student_id
    order by a.card_key, a.answered_at desc
  ), terms as (
    select * from public.revision_terms(v_chapters)
  ), pool as (
    select 'q:' || q.id as card_key, 'question' as kind, q.chapter_id, q.id as question_id,
           null::uuid as lesson_page_id, null::text as term, null::text as meaning
    from public.quiz_questions q
    where q.chapter_id = any(v_chapters) and q.content_status = 'published'
    union all
    select t.card_key, 'term', t.chapter_id, null, t.lesson_page_id, t.term, t.meaning from terms t
  ), ranked as (
    select p.*,
           row_number() over (
             partition by p.kind
             order by case when l.card_key is null then 1 when not l.correct then 0 else 2 end,
                      l.answered_at nulls first, random()) as n
    from pool p
    left join last_answer l on l.card_key = p.card_key
    where not (p.card_key = any(coalesce(p_skip, '{}')))
      -- right today: done for today; wrong: back after ten minutes
      and (l.card_key is null
           or (l.correct and l.day < v_today)
           or (not l.correct and l.answered_at < now() - interval '10 minutes'))
  ), picked as (
    select r.*,
           -- questions at 0, 1.67, 3.33 ... words at 0.83, 2.5 ... so they interleave 3:2
           case when r.kind = 'question' then (r.n - 1) * 5.0 / 3 else (r.n - 1) * 2.5 + 0.83 end as pos
    from ranked r
    where r.n <= v_limit
  )
  select coalesce(jsonb_agg(card order by pos), '[]'::jsonb) into v_cards
  from (
    select p.pos, jsonb_build_object(
             'key', p.card_key,
             'kind', case
               when p.kind = 'question' then 'question'
               -- every other word is a pick-the-word card, when the chapter has two other words
               when p.n % 2 = 0 and (select count(*) from terms t where t.chapter_id = p.chapter_id) >= 3 then 'word'
               else 'flash' end,
             'chapter', jsonb_build_object('id', c.id, 'slug', c.slug, 'number', c.chapter_number,
                                           'title', c.title, 'subject', v.subject),
             'prompt', q.prompt,
             'options', q.options,
             'term', p.term,
             'meaning', p.meaning,
             'choices', case when p.kind = 'term' and p.n % 2 = 0 then (
               select jsonb_agg(w order by md5(w || p.card_key))
               from (select p.term as w
                     union all
                     (select t.term from terms t
                      where t.chapter_id = p.chapter_id and lower(t.term) <> lower(p.term)
                      order by random() limit 2)) words) end,
             'seen_before', exists (select 1 from last_answer l where l.card_key = p.card_key),
             'missed_before', exists (select 1 from last_answer l where l.card_key = p.card_key and not l.correct)
           ) as card
    from (select * from picked order by pos limit v_limit) p
    join public.chapters c on c.id = p.chapter_id
    join public.curriculum_versions v on v.id = c.curriculum_version_id
    left join public.quiz_questions q on q.id = p.question_id
  ) cards;

  -- a pick-the-word card needs three choices; fall back to a flash card otherwise
  select coalesce(jsonb_agg(case
           when c ->> 'kind' = 'word' and jsonb_array_length(coalesce(c -> 'choices', '[]'::jsonb)) < 3
             then c || jsonb_build_object('kind', 'flash', 'choices', null)
           else c end), '[]'::jsonb)
    into v_cards
    from jsonb_array_elements(v_cards) c;
  return v_cards;
end;
$$;
revoke execute on function public.next_revision_cards(uuid, uuid, int, text[]) from public, anon;
grant execute on function public.next_revision_cards(uuid, uuid, int, text[]) to authenticated;

-- How today's revision is going.
create or replace function public.revision_today(p_student_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'cards', count(*),
    'right', count(*) filter (where a.correct),
    'xp', coalesce(sum(a.xp), 0),
    'xp_cap', 50,
    'seconds', coalesce((select d.seconds from public.learning_time_daily d
                         where d.student_id = p_student_id and d.day = public.india_today()), 0),
    'total_cards', (select count(*) from public.revision_answers t where t.student_id = p_student_id))
  from public.revision_answers a
  where a.student_id = p_student_id and a.day = public.india_today()
    and public.can_read_student(p_student_id);
$$;
revoke execute on function public.revision_today(uuid) from public, anon;
grant execute on function public.revision_today(uuid) to authenticated;

-- Answers one card. p_option: the option tapped on a question card. p_knew: for a key word,
-- whether the learner knew it (flash) or picked the right word (word). Returns whether it was
-- right, the right option and explanation for a question, the XP for this card, and today's totals.
create or replace function public.answer_revision_card(
  p_student_id uuid, p_card_key text, p_kind text, p_option int default null, p_knew boolean default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_today date := public.india_today();
  v_question public.quiz_questions;
  v_page uuid;
  v_term text;
  v_correct boolean;
  v_xp int := 0;
  v_xp_today int;
  v_last timestamptz;
  v_seconds int;
  v_chapters uuid[];
begin
  if not public.can_write_progress(p_student_id) then
    raise exception 'learner not found' using errcode = '42501';
  end if;
  if p_kind not in ('question', 'flash', 'word') then
    raise exception 'unknown card kind' using errcode = '22023';
  end if;
  -- Any chapter of the learner's class may be revised, not only the opened ones.
  select array_agg(c.id) into v_chapters
    from public.students st
    join public.curriculum_versions v on v.grade = st.grade_level and v.status = 'published'
    join public.chapters c on c.curriculum_version_id = v.id
    where st.id = p_student_id;

  if p_kind = 'question' then
    if p_card_key !~ '^q:[0-9a-f-]{36}$' then
      raise exception 'card not found' using errcode = '22023';
    end if;
    select * into v_question from public.quiz_questions
      where id = substr(p_card_key, 3)::uuid and content_status = 'published' and chapter_id = any(v_chapters);
    if v_question.id is null then
      raise exception 'card not found' using errcode = '22023';
    end if;
    if p_option is null or p_option < 0 or p_option >= jsonb_array_length(v_question.options) then
      raise exception 'option out of range' using errcode = '22023';
    end if;
    v_correct := p_option = v_question.correct_option;
  else
    if p_card_key !~ '^k:[0-9a-f-]{36}:.+$' or p_knew is null then
      raise exception 'card not found' using errcode = '22023';
    end if;
    v_page := substr(p_card_key, 3, 36)::uuid;
    v_term := substr(p_card_key, 40);
    if not exists (select 1 from public.revision_terms(v_chapters) t where t.card_key = p_card_key) then
      raise exception 'card not found' using errcode = '22023';
    end if;
    v_correct := p_knew;
  end if;

  -- Serialise this learner's answers so the daily cap and the time count hold.
  perform 1 from public.students where id = p_student_id for update;

  if not exists (select 1 from public.revision_answers
                 where student_id = p_student_id and card_key = p_card_key and day = v_today) then
    v_xp := case p_kind
      when 'question' then case when v_correct then 3 else 1 end
      when 'word' then case when v_correct then 2 else 1 end
      else 1 end;
    select coalesce(sum(xp), 0) into v_xp_today from public.revision_answers
      where student_id = p_student_id and day = v_today;
    v_xp := greatest(least(v_xp, 50 - v_xp_today), 0);
  end if;

  -- Learning time: the seconds since the previous card today, at most 30 (8 for the first).
  select max(answered_at) into v_last from public.revision_answers
    where student_id = p_student_id and day = v_today;
  v_seconds := case when v_last is null then 8
                    else least(greatest(extract(epoch from now() - v_last)::int, 0), 30) end;

  insert into public.revision_answers
    (student_id, card_key, kind, question_id, lesson_page_id, chosen_option, correct, day, xp)
  values (p_student_id, p_card_key, p_kind, v_question.id, v_page,
          case when p_kind = 'question' then p_option end, v_correct, v_today, v_xp);

  if v_seconds > 0 then
    insert into public.learning_time_daily as d (student_id, day, seconds)
    values (p_student_id, v_today, v_seconds)
    on conflict (student_id, day) do update set seconds = d.seconds + excluded.seconds, updated_at = now();
  end if;

  if (select count(*) from public.revision_answers where student_id = p_student_id) >= 50 then
    insert into public.student_badges (student_id, badge) values (p_student_id, 'revise_50')
    on conflict do nothing;
  end if;

  return jsonb_build_object(
    'correct', v_correct,
    'correct_option', v_question.correct_option,
    'explanation', v_question.explanation,
    'xp', v_xp,
    'today', public.revision_today(p_student_id));
end;
$$;
revoke execute on function public.answer_revision_card(uuid, text, text, int, boolean) from public, anon;
grant execute on function public.answer_revision_card(uuid, text, text, int, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- XP: revision joins the other things that earn XP (same as 0021, plus the last part)
-- ---------------------------------------------------------------------------
create or replace function public.student_xp_events(p_student_id uuid)
returns table (at timestamptz, xp int, kind text)
language sql stable security definer set search_path = '' as $$
  select p.completed_at, 10, 'page'
    from public.lesson_progress p
    where p.student_id = p_student_id and p.completed_at is not null
  union all
  select min(a.completed_at), 20, 'quick_check'
    from public.quiz_attempts a
    where a.student_id = p_student_id and a.passed
    group by a.section_id
  union all
  select t.submitted_at, greatest(t.xp - coalesce(t.best_before, 0), 0), 'chapter_test'
    from (
      select e.submitted_at, x.xp,
             max(x.xp) over (partition by e.chapter_id order by e.submitted_at
                             rows between unbounded preceding and 1 preceding) as best_before
      from public.exam_attempts e
      cross join lateral (select 30 + round(70 * least(coalesce(e.score, e.mcq_score, 0) / e.total_marks, 1))::int as xp) x
      where e.student_id = p_student_id and e.submitted_at is not null
    ) t
  union all
  select d.answered_at, d.xp, 'challenge'
    from public.daily_challenge_answers d
    where d.student_id = p_student_id and d.answered_at is not null
  union all
  select r.answered_at, r.xp, 'revision'
    from public.revision_answers r
    where r.student_id = p_student_id and r.xp > 0;
$$;
revoke execute on function public.student_xp_events(uuid) from public, anon, authenticated;
