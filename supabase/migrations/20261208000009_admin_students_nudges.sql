-- Admin Students page and nudges.
--
-- * admin_student_activity(): one row per learner with what the admin Students page needs
--   (last active, time this week, current chapter, consent, last nudge). Admins only.
-- * student_nudges: a reminder an admin sent about one learner, as an email to the parent
--   and/or a note in the learner's app.
-- * record_student_nudge(): the only way to create a nudge. Admins only, only for families
--   that gave consent, at most one nudge per learner every 3 days.
-- * families.nudge_email: the parent's choice to get nudge emails (link in every nudge email).

alter table public.families
  add column nudge_email boolean not null default true;

create table public.student_nudges (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  sent_by uuid references public.profiles(id) on delete set null,
  reason text not null check (char_length(reason) between 1 and 200),
  message text not null check (char_length(message) between 1 and 600),
  email_parent boolean not null,
  in_app boolean not null,
  email_status text not null default 'none' check (email_status in ('none', 'pending', 'sent', 'failed')),
  created_at timestamptz not null default now(),
  check (email_parent or in_app)
);
create index student_nudges_student_idx on public.student_nudges(student_id, created_at desc);

alter table public.student_nudges enable row level security;

-- Learners (and their parents) see the in-app notes about them. The admin pages read nudges
-- with the server secret key, after checking the admin role.
create policy "student_nudges: learner reads in-app notes" on public.student_nudges
  for select to authenticated using (in_app and public.can_read_student(student_id));

-- Learners may read only the note itself, not the admin's reason or who sent it.
revoke all on public.student_nudges from anon, authenticated;
grant select (id, student_id, message, in_app, created_at) on public.student_nudges to authenticated;

-- ---------------------------------------------------------------------------
-- What the admin Students page lists
-- ---------------------------------------------------------------------------
create or replace function public.admin_student_activity()
returns table (
  student_id uuid,
  display_name text,
  grade_level text,
  joined_at timestamptz,
  has_own_login boolean,
  consent_status text,
  nudge_email boolean,
  first_seen_at timestamptz,
  last_seen_at timestamptz,
  last_completed_at timestamptz,
  week_seconds integer,
  chapter_number integer,
  chapter_title text,
  last_nudge_at timestamptz
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.has_role(array['admin']::public.app_role[]) then
    raise exception 'admins only' using errcode = '42501';
  end if;

  return query
  select
    s.id,
    s.display_name,
    s.grade_level,
    s.created_at,
    s.auth_user_id is not null,
    f.consent_status,
    f.nudge_email,
    p.first_seen_at,
    p.last_seen_at,
    p.last_completed_at,
    coalesce(t.seconds, 0)::integer,
    cur.chapter_number,
    cur.title,
    n.last_nudge_at
  from public.students s
  join public.families f on f.id = s.family_id
  left join lateral (
    select min(lp.created_at) as first_seen_at,
           max(lp.last_seen_at) as last_seen_at,
           max(lp.completed_at) as last_completed_at
    from public.lesson_progress lp where lp.student_id = s.id
  ) p on true
  left join lateral (
    select sum(d.seconds) as seconds
    from public.learning_time_daily d
    where d.student_id = s.id
      and d.day > (now() at time zone 'Asia/Kolkata')::date - 7
  ) t on true
  left join lateral (
    select c.chapter_number, c.title
    from public.lesson_progress lp
    join public.chapters c on c.id = lp.chapter_id
    where lp.student_id = s.id
    order by lp.last_seen_at desc
    limit 1
  ) cur on true
  left join lateral (
    select max(sn.created_at) as last_nudge_at
    from public.student_nudges sn
    where sn.student_id = s.id and (sn.in_app or sn.email_status <> 'failed')
  ) n on true
  order by s.display_name;
end;
$$;

-- ---------------------------------------------------------------------------
-- Sending a nudge
-- ---------------------------------------------------------------------------
-- Records a nudge and returns its id. The server then sends the parent email (if asked) with
-- the secret key and records how that went in email_status.
create or replace function public.record_student_nudge(
  p_student_id uuid, p_reason text, p_message text, p_email_parent boolean, p_in_app boolean)
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare
  v_family public.families%rowtype;
  v_id uuid;
begin
  if not public.has_role(array['admin']::public.app_role[]) then
    raise exception 'admins only' using errcode = '42501';
  end if;
  if not (coalesce(p_email_parent, false) or coalesce(p_in_app, false)) then
    raise exception 'choose email, in-app note or both' using errcode = '22023';
  end if;

  select f.* into v_family
  from public.students s join public.families f on f.id = s.family_id
  where s.id = p_student_id
  for update of f;
  if not found then
    raise exception 'no such learner' using errcode = 'P0002';
  end if;
  if v_family.consent_status <> 'granted' then
    raise exception 'this family has not given parent consent' using errcode = 'P0001', hint = 'no_consent';
  end if;
  if p_email_parent and not v_family.nudge_email then
    raise exception 'this parent turned off reminder emails' using errcode = 'P0001', hint = 'email_off';
  end if;
  if exists (select 1 from public.student_nudges sn
             where sn.student_id = p_student_id and sn.created_at > now() - interval '3 days'
               -- An email that failed to send, with no in-app note, didn't reach anyone.
               and (sn.in_app or sn.email_status <> 'failed')) then
    raise exception 'this learner was nudged in the last 3 days' using errcode = 'P0001', hint = 'too_soon';
  end if;

  insert into public.student_nudges (student_id, sent_by, reason, message, email_parent, in_app, email_status)
  values (p_student_id, auth.uid(), btrim(p_reason), btrim(p_message), p_email_parent, p_in_app,
          case when p_email_parent then 'pending' else 'none' end)
  returning id into v_id;

  insert into public.audit_events (actor_id, action, target_type, target_id, metadata)
  values (auth.uid(), 'student.nudged', 'student', p_student_id,
          jsonb_build_object('nudge_id', v_id, 'email_parent', p_email_parent, 'in_app', p_in_app));
  return v_id;
end;
$$;

revoke execute on function public.admin_student_activity() from public, anon;
revoke execute on function public.record_student_nudge(uuid, text, text, boolean, boolean) from public, anon;
grant execute on function public.admin_student_activity() to authenticated;
grant execute on function public.record_student_nudge(uuid, text, text, boolean, boolean) to authenticated;

-- The server's secret key reads nudges for the student page, finds the parent's address,
-- records how the email went, and stores the parent's "stop reminder emails" choice.
grant select on public.student_nudges to service_role;
grant update (email_status) on public.student_nudges to service_role;
grant update (nudge_email) on public.families to service_role;
