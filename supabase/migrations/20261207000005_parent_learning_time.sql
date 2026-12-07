-- Parent progress view: time spent learning and when pages were completed.
--
-- * lesson_progress.active_seconds: total time a learner actively spent on a page.
-- * lesson_progress.completed_at: when the page was first completed (set by the server).
-- * learning_time_daily: seconds per learner per day (India time), for "this week" totals.
-- * add_learning_time(): the only way to add time; whoever may write a learner's progress
--   may add time for them, in bounded steps.

alter table public.lesson_progress
  add column active_seconds integer not null default 0 check (active_seconds >= 0),
  add column completed_at timestamptz;

update public.lesson_progress
  set completed_at = updated_at
  where completion_status = 'completed' and completed_at is null;

create index lesson_progress_student_completed_idx
  on public.lesson_progress(student_id, completed_at desc)
  where completed_at is not null;

-- completed_at is stamped once, by the server, the first time a page is completed.
create or replace function public.lesson_progress_completed_at()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.completed_at := case when new.completion_status = 'completed' then now() end;
  elsif old.completed_at is not null then
    new.completed_at := old.completed_at;
  else
    new.completed_at := case when new.completion_status = 'completed' then now() end;
  end if;
  return new;
end;
$$;

-- Runs after lesson_progress_guard (trigger names fire alphabetically), which keeps
-- a completed page completed.
create trigger lesson_progress_stamp_completed
  before insert or update on public.lesson_progress
  for each row execute function public.lesson_progress_completed_at();

-- Clients may no longer write the new columns directly: column-level grants only.
revoke insert, update on public.lesson_progress from authenticated;
grant insert (student_id, chapter_id, section_id, lesson_page_id, last_position,
              completion_status, last_seen_at)
  on public.lesson_progress to authenticated;
grant update (student_id, chapter_id, section_id, lesson_page_id, last_position,
              completion_status, last_seen_at)
  on public.lesson_progress to authenticated;

-- ---------------------------------------------------------------------------
-- Daily learning time
-- ---------------------------------------------------------------------------
create table public.learning_time_daily (
  student_id uuid not null references public.students(id) on delete cascade,
  day date not null,
  seconds integer not null default 0 check (seconds >= 0),
  updated_at timestamptz not null default now(),
  primary key (student_id, day)
);

alter table public.learning_time_daily enable row level security;
create policy "learning_time_daily: read accessible" on public.learning_time_daily
  for select to authenticated using (public.can_read_student(student_id));
revoke all on public.learning_time_daily from anon, authenticated;
grant select on public.learning_time_daily to authenticated;

-- Adds up to 120 seconds of active time to one page the learner has opened.
-- Returns false (and changes nothing) when the caller may not write this
-- learner's progress or the page has not been opened yet.
create or replace function public.add_learning_time(
  p_student_id uuid, p_lesson_page_id uuid, p_seconds integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_seconds integer := least(greatest(coalesce(p_seconds, 0), 0), 120);
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if v_seconds = 0 or not public.can_write_progress(p_student_id) then
    return false;
  end if;

  update public.lesson_progress
    set active_seconds = active_seconds + v_seconds
    where student_id = p_student_id and lesson_page_id = p_lesson_page_id;
  if not found then
    return false;
  end if;

  insert into public.learning_time_daily as d (student_id, day, seconds)
  values (p_student_id, v_day, v_seconds)
  on conflict (student_id, day)
    do update set seconds = d.seconds + excluded.seconds, updated_at = now();

  return true;
end;
$$;

revoke execute on function public.add_learning_time(uuid, uuid, integer) from public, anon;
grant execute on function public.add_learning_time(uuid, uuid, integer) to authenticated;
