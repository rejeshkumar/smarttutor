-- Friends, squads and a weekly league.
--
-- Safety first, because learners are children:
-- * Off until a parent turns it on (families.friends_mode), and only with parent consent given.
--   A parent picks "on" (friends join with a code) or "approve" (the parent okays each new
--   friend). Turning it off removes the family's friends and squads.
-- * Friends are added only with a private 6-letter friend code that a child hands to a
--   classmate, and the friend must accept. Wrong codes are limited to 10 a day.
-- * Friends see only a first name, class, level, streak and league points. No chat: a friend
--   can send one of four fixed cheers a day. Squad names come from a fixed word list.
-- * Learners never read the tables; everything goes through the functions below.
--
-- League points for a week (Monday to Sunday, India time) reward effort:
--   the XP earned that week + 10 for each day with a minute of learning or the daily challenge.
-- Squads (2 to 6 friends) set a goal of 3 to 7 active days a week; the squad streak counts the
-- weeks in a row everyone met it.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
alter table public.families
  add column friends_mode text not null default 'off' check (friends_mode in ('off', 'approve', 'on'));

create table public.student_friend_codes (
  student_id uuid primary key references public.students(id) on delete cascade,
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  tries_day date,
  tries int not null default 0,
  created_at timestamptz not null default now()
);

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.students(id) on delete cascade,
  addressee_id uuid not null references public.students(id) on delete cascade,
  friend_ok boolean not null default false,
  requester_parent_ok boolean not null default false,
  addressee_parent_ok boolean not null default false,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  check (requester_id <> addressee_id)
);
create unique index friendships_pair_idx
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index friendships_addressee_idx on public.friendships (addressee_id);

create table public.friend_cheers (
  from_id uuid not null references public.students(id) on delete cascade,
  to_id uuid not null references public.students(id) on delete cascade,
  day date not null,
  cheer text not null check (cheer in ('clap', 'fire', 'muscle', 'star')),
  created_at timestamptz not null default now(),
  primary key (from_id, to_id, day)
);
create index friend_cheers_to_idx on public.friend_cheers (to_id, day);

create table public.squads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 40),
  goal_days int not null default 5 check (goal_days between 3 and 7),
  created_by uuid references public.students(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.squad_members (
  squad_id uuid not null references public.squads(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  invited_by uuid references public.students(id) on delete set null,
  invited_at timestamptz not null default now(),
  -- Null while the invite is open.
  joined_at timestamptz,
  primary key (squad_id, student_id)
);
create index squad_members_student_idx on public.squad_members (student_id);

alter table public.student_friend_codes enable row level security;
alter table public.friendships enable row level security;
alter table public.friend_cheers enable row level security;
alter table public.squads enable row level security;
alter table public.squad_members enable row level security;
revoke all on public.student_friend_codes, public.friendships, public.friend_cheers, public.squads,
  public.squad_members from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
-- Friends are on for this learner: parent consent given and Friends switched on.
create or replace function public.social_on(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.students s join public.families f on f.id = s.family_id
                 where s.id = p_student_id and f.consent_status = 'granted' and f.friends_mode <> 'off');
$$;
revoke execute on function public.social_on(uuid) from public, anon, authenticated;

-- The signed-in user owns the family this learner belongs to.
create or replace function public.is_family_owner_of(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.students s join public.families f on f.id = s.family_id
                 where s.id = p_student_id and f.owner_user_id = auth.uid());
$$;
revoke execute on function public.is_family_owner_of(uuid) from public, anon, authenticated;

create or replace function public.first_name(p_name text)
returns text language sql immutable set search_path = '' as $$
  select split_part(btrim(p_name), ' ', 1);
$$;

-- Friends now: both accepted, both parents okayed, both still switched on.
create or replace function public.friend_ids(p_student_id uuid)
returns table (friend_id uuid, friendship_id uuid)
language sql stable security definer set search_path = '' as $$
  select case when f.requester_id = p_student_id then f.addressee_id else f.requester_id end, f.id
  from public.friendships f
  where (f.requester_id = p_student_id or f.addressee_id = p_student_id)
    and f.friend_ok and f.requester_parent_ok and f.addressee_parent_ok
    and public.social_on(f.requester_id) and public.social_on(f.addressee_id);
$$;
revoke execute on function public.friend_ids(uuid) from public, anon, authenticated;

create or replace function public.are_friends(p_a uuid, p_b uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friend_ids(p_a) where friend_id = p_b);
$$;
revoke execute on function public.are_friends(uuid, uuid) from public, anon, authenticated;

-- Monday of the week a day falls in.
create or replace function public.week_start(p_day date)
returns date language sql immutable set search_path = '' as $$
  select (p_day - (extract(isodow from p_day)::int - 1));
$$;

-- Days with a minute of learning or the daily challenge, between two days (inclusive).
create or replace function public.active_days_between(p_student_id uuid, p_from date, p_to date)
returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from (
    select t.day from public.learning_time_daily t
      where t.student_id = p_student_id and t.seconds >= 60 and t.day between p_from and p_to
    union
    select c.day from public.daily_challenge_answers c
      where c.student_id = p_student_id and c.answered_at is not null and c.day between p_from and p_to
  ) d;
$$;
revoke execute on function public.active_days_between(uuid, date, date) from public, anon, authenticated;

-- League points for the week starting p_week (a Monday): XP that week + 10 per active day.
create or replace function public.league_points(p_student_id uuid, p_week date)
returns table (points int, xp int, active_days int)
language sql stable security definer set search_path = '' as $$
  with x as (
    select coalesce(sum(e.xp), 0)::int as xp
    from public.student_xp_events(p_student_id) e
    where e.at >= (p_week::timestamp at time zone 'Asia/Kolkata')
      and e.at < ((p_week + 7)::timestamp at time zone 'Asia/Kolkata')
  ), d as (
    select public.active_days_between(p_student_id, p_week, p_week + 6) as n
  )
  select x.xp + 10 * d.n, x.xp, d.n from x, d;
$$;
revoke execute on function public.league_points(uuid, date) from public, anon, authenticated;

-- Squad names: one adjective and one noun from these lists, so no one can type a rude name.
create or replace function public.squad_name_ok(p_name text)
returns boolean language sql immutable set search_path = '' as $$
  select split_part(p_name, ' ', 1) = any (array['Brainy','Swift','Mighty','Clever','Cosmic','Fearless',
           'Golden','Lucky','Bright','Turbo','Super','Daring'])
     and split_part(p_name, ' ', 2) = any (array['Tigers','Rockets','Owls','Comets','Dolphins','Falcons',
           'Pandas','Wizards','Lions','Peacocks','Elephants','Stars'])
     and split_part(p_name, ' ', 3) = '';
$$;

-- Weeks in a row every squad member met the goal. This week counts once it is met; until then it
-- doesn't break the streak.
create or replace function public.squad_streak(p_squad_id uuid)
returns int language plpgsql stable security definer set search_path = '' as $$
declare
  v_squad public.squads;
  v_week date := public.week_start(public.india_today());
  v_first date;
  v_streak int := 0;
  v_met boolean;
begin
  select * into v_squad from public.squads where id = p_squad_id;
  if v_squad.id is null then
    return 0;
  end if;
  v_first := public.week_start((v_squad.created_at at time zone 'Asia/Kolkata')::date);
  while v_week >= v_first loop
    select count(*) >= 2 and bool_and(public.active_days_between(m.student_id, v_week, v_week + 6) >= v_squad.goal_days)
      into v_met
      from public.squad_members m
      where m.squad_id = p_squad_id and m.joined_at is not null
        and m.joined_at < ((v_week + 7)::timestamp at time zone 'Asia/Kolkata')
        and public.social_on(m.student_id);
    if coalesce(v_met, false) then
      v_streak := v_streak + 1;
    elsif v_week < public.week_start(public.india_today()) then
      exit;
    end if;
    v_week := v_week - 7;
  end loop;
  return v_streak;
end;
$$;
revoke execute on function public.squad_streak(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Friend code
-- ---------------------------------------------------------------------------
create or replace function public.new_friend_code()
returns text language plpgsql volatile set search_path = '' as $$
declare
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code text;
begin
  loop
    select string_agg(substr(v_chars, 1 + floor(random() * 32)::int, 1), '') into v_code
      from generate_series(1, 6);
    exit when not exists (select 1 from public.student_friend_codes where code = v_code);
  end loop;
  return v_code;
end;
$$;
revoke execute on function public.new_friend_code() from public, anon, authenticated;

-- A fresh code, for when the old one was shared too widely. Friends already added stay.
create or replace function public.renew_friend_code(p_student_id uuid)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  v_code text := public.new_friend_code();
begin
  if not (public.can_write_progress(p_student_id) and public.social_on(p_student_id)) then
    raise exception 'friends are not on' using errcode = '42501';
  end if;
  insert into public.student_friend_codes as c (student_id, code) values (p_student_id, v_code)
    on conflict (student_id) do update set code = v_code, created_at = now();
  return v_code;
end;
$$;
revoke execute on function public.renew_friend_code(uuid) from public, anon;
grant execute on function public.renew_friend_code(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Friends
-- ---------------------------------------------------------------------------
-- Ask to be friends using a classmate's code. Returns {"ok": true, "name", "grade", "status"} or
-- {"error": "..."} written for the learner.
create or replace function public.add_friend_by_code(p_student_id uuid, p_code text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_today date := public.india_today();
  v_tries public.student_friend_codes;
  v_other uuid;
  v_existing public.friendships;
  v_mode text;
  v_row public.friendships;
  v_name text;
  v_grade text;
begin
  if not (public.can_write_progress(p_student_id) and public.social_on(p_student_id)) then
    return jsonb_build_object('error', 'Friends are not switched on for you yet.');
  end if;
  insert into public.student_friend_codes (student_id, code) values (p_student_id, public.new_friend_code())
    on conflict do nothing;
  select * into v_tries from public.student_friend_codes where student_id = p_student_id for update;
  if v_tries.tries_day = v_today and v_tries.tries >= 10 then
    return jsonb_build_object('error', 'Too many wrong codes today. Try again tomorrow.');
  end if;

  select student_id into v_other from public.student_friend_codes where code = v_code;
  if v_other is null or not public.social_on(v_other) then
    update public.student_friend_codes
      set tries = case when tries_day = v_today then tries + 1 else 1 end, tries_day = v_today
      where student_id = p_student_id;
    return jsonb_build_object('error', 'That code didn''t match anyone. Check it with your friend.');
  end if;
  if v_other = p_student_id then
    return jsonb_build_object('error', 'That''s your own code! Share it with a friend instead.');
  end if;
  select public.first_name(display_name), grade_level into v_name, v_grade from public.students where id = v_other;

  select * into v_existing from public.friendships
    where least(requester_id, addressee_id) = least(p_student_id, v_other)
      and greatest(requester_id, addressee_id) = greatest(p_student_id, v_other);
  if v_existing.id is not null then
    -- They asked us first: typing their code accepts.
    if v_existing.addressee_id = p_student_id and not v_existing.friend_ok then
      return public.answer_friend_request(p_student_id, v_existing.id, true) || jsonb_build_object('name', v_name, 'grade', v_grade);
    end if;
    return jsonb_build_object('ok', true, 'name', v_name, 'grade', v_grade, 'status', 'already');
  end if;
  if (select count(*) from public.friendships
      where (requester_id = p_student_id or addressee_id = p_student_id)) >= 50 then
    return jsonb_build_object('error', 'You have the most friends you can have.');
  end if;

  select f.friends_mode into v_mode from public.students s join public.families f on f.id = s.family_id
    where s.id = p_student_id;
  insert into public.friendships (requester_id, addressee_id, requester_parent_ok)
    values (p_student_id, v_other, v_mode = 'on' or public.is_family_owner_of(p_student_id))
    returning * into v_row;
  return jsonb_build_object('ok', true, 'name', v_name, 'grade', v_grade,
    'status', case when v_row.requester_parent_ok then 'sent' else 'parent' end);
end;
$$;
revoke execute on function public.add_friend_by_code(uuid, text) from public, anon;
grant execute on function public.add_friend_by_code(uuid, text) to authenticated;

-- Accept or decline a friend request sent to this learner.
create or replace function public.answer_friend_request(p_student_id uuid, p_friendship_id uuid, p_accept boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_row public.friendships;
  v_mode text;
begin
  if not (public.can_write_progress(p_student_id) and public.social_on(p_student_id)) then
    return jsonb_build_object('error', 'Friends are not switched on for you yet.');
  end if;
  select * into v_row from public.friendships
    where id = p_friendship_id and addressee_id = p_student_id and requester_parent_ok and not friend_ok
    for update;
  if v_row.id is null then
    return jsonb_build_object('error', 'That request is no longer open.');
  end if;
  if not coalesce(p_accept, false) then
    delete from public.friendships where id = v_row.id;
    return jsonb_build_object('ok', true, 'status', 'declined');
  end if;
  select f.friends_mode into v_mode from public.students s join public.families f on f.id = s.family_id
    where s.id = p_student_id;
  update public.friendships
    set friend_ok = true,
        addressee_parent_ok = v_mode = 'on' or public.is_family_owner_of(p_student_id),
        accepted_at = case when v_mode = 'on' or public.is_family_owner_of(p_student_id) then now() end
    where id = v_row.id
    returning * into v_row;
  return jsonb_build_object('ok', true, 'status', case when v_row.addressee_parent_ok then 'friends' else 'parent' end);
end;
$$;
revoke execute on function public.answer_friend_request(uuid, uuid, boolean) from public, anon;
grant execute on function public.answer_friend_request(uuid, uuid, boolean) to authenticated;

-- Unfriend, or cancel a request. The learner on either side, or either learner's parent.
-- Squads they share stay as they are.
create or replace function public.remove_friend(p_friendship_id uuid)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_row public.friendships;
begin
  select * into v_row from public.friendships where id = p_friendship_id;
  if v_row.id is null then
    return false;
  end if;
  if not (public.can_write_progress(v_row.requester_id) or public.can_write_progress(v_row.addressee_id)
          or public.is_family_owner_of(v_row.requester_id) or public.is_family_owner_of(v_row.addressee_id)) then
    return false;
  end if;
  delete from public.friendships where id = v_row.id;
  return true;
end;
$$;
revoke execute on function public.remove_friend(uuid) from public, anon;
grant execute on function public.remove_friend(uuid) to authenticated;

-- A parent okays a friend for their child (Friends set to "approve").
create or replace function public.parent_approve_friend(p_friendship_id uuid)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_row public.friendships;
begin
  select * into v_row from public.friendships where id = p_friendship_id for update;
  if v_row.id is null then
    return false;
  end if;
  if public.is_family_owner_of(v_row.requester_id) then
    update public.friendships set requester_parent_ok = true where id = v_row.id returning * into v_row;
  end if;
  if public.is_family_owner_of(v_row.addressee_id) and v_row.friend_ok then
    update public.friendships set addressee_parent_ok = true where id = v_row.id returning * into v_row;
  end if;
  if v_row.friend_ok and v_row.requester_parent_ok and v_row.addressee_parent_ok and v_row.accepted_at is null then
    update public.friendships set accepted_at = now() where id = v_row.id;
  end if;
  return true;
end;
$$;
revoke execute on function public.parent_approve_friend(uuid) from public, anon;
grant execute on function public.parent_approve_friend(uuid) to authenticated;

-- One fixed cheer a day to a friend.
create or replace function public.send_cheer(p_student_id uuid, p_friend_id uuid, p_cheer text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if not (public.can_write_progress(p_student_id) and public.are_friends(p_student_id, p_friend_id)) then
    return false;
  end if;
  if p_cheer not in ('clap', 'fire', 'muscle', 'star') then
    return false;
  end if;
  insert into public.friend_cheers (from_id, to_id, day, cheer)
    values (p_student_id, p_friend_id, public.india_today(), p_cheer)
    on conflict (from_id, to_id, day) do nothing;
  return found;
end;
$$;
revoke execute on function public.send_cheer(uuid, uuid, text) from public, anon;
grant execute on function public.send_cheer(uuid, uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Squads
-- ---------------------------------------------------------------------------
create or replace function public.create_squad(p_student_id uuid, p_name text, p_goal_days int)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if not (public.can_write_progress(p_student_id) and public.social_on(p_student_id)) then
    return jsonb_build_object('error', 'Friends are not switched on for you yet.');
  end if;
  if not public.squad_name_ok(p_name) then
    return jsonb_build_object('error', 'Pick a squad name from the list.');
  end if;
  if p_goal_days is null or p_goal_days not between 3 and 7 then
    return jsonb_build_object('error', 'Pick a goal of 3 to 7 days a week.');
  end if;
  if (select count(*) from public.squad_members where student_id = p_student_id and joined_at is not null) >= 3 then
    return jsonb_build_object('error', 'You can be in 3 squads at most.');
  end if;
  insert into public.squads (name, goal_days, created_by) values (p_name, p_goal_days, p_student_id) returning id into v_id;
  insert into public.squad_members (squad_id, student_id, invited_by, joined_at) values (v_id, p_student_id, p_student_id, now());
  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;
revoke execute on function public.create_squad(uuid, text, int) from public, anon;
grant execute on function public.create_squad(uuid, text, int) to authenticated;

-- A squad member invites one of their friends. Squads hold 6, open invites included.
create or replace function public.invite_to_squad(p_student_id uuid, p_squad_id uuid, p_friend_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not (public.can_write_progress(p_student_id) and public.social_on(p_student_id)) then
    return jsonb_build_object('error', 'Friends are not switched on for you yet.');
  end if;
  if not exists (select 1 from public.squad_members
                 where squad_id = p_squad_id and student_id = p_student_id and joined_at is not null) then
    return jsonb_build_object('error', 'You are not in that squad.');
  end if;
  if not public.are_friends(p_student_id, p_friend_id) then
    return jsonb_build_object('error', 'You can only invite your friends.');
  end if;
  if exists (select 1 from public.squad_members where squad_id = p_squad_id and student_id = p_friend_id) then
    return jsonb_build_object('ok', true, 'status', 'already');
  end if;
  if (select count(*) from public.squad_members where squad_id = p_squad_id) >= 6 then
    return jsonb_build_object('error', 'This squad is full (6 at most).');
  end if;
  insert into public.squad_members (squad_id, student_id, invited_by) values (p_squad_id, p_friend_id, p_student_id);
  return jsonb_build_object('ok', true, 'status', 'invited');
end;
$$;
revoke execute on function public.invite_to_squad(uuid, uuid, uuid) from public, anon;
grant execute on function public.invite_to_squad(uuid, uuid, uuid) to authenticated;

create or replace function public.answer_squad_invite(p_student_id uuid, p_squad_id uuid, p_accept boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not (public.can_write_progress(p_student_id) and public.social_on(p_student_id)) then
    return jsonb_build_object('error', 'Friends are not switched on for you yet.');
  end if;
  if not exists (select 1 from public.squad_members
                 where squad_id = p_squad_id and student_id = p_student_id and joined_at is null) then
    return jsonb_build_object('error', 'That invite is no longer open.');
  end if;
  if coalesce(p_accept, false) then
    if (select count(*) from public.squad_members where student_id = p_student_id and joined_at is not null) >= 3 then
      return jsonb_build_object('error', 'You can be in 3 squads at most. Leave one first.');
    end if;
    update public.squad_members set joined_at = now() where squad_id = p_squad_id and student_id = p_student_id;
    return jsonb_build_object('ok', true, 'status', 'joined');
  end if;
  delete from public.squad_members where squad_id = p_squad_id and student_id = p_student_id;
  return jsonb_build_object('ok', true, 'status', 'declined');
end;
$$;
revoke execute on function public.answer_squad_invite(uuid, uuid, boolean) from public, anon;
grant execute on function public.answer_squad_invite(uuid, uuid, boolean) to authenticated;

-- Leave a squad. The last one out closes it.
create or replace function public.leave_squad(p_student_id uuid, p_squad_id uuid)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.can_write_progress(p_student_id) then
    return false;
  end if;
  delete from public.squad_members where squad_id = p_squad_id and student_id = p_student_id;
  if not exists (select 1 from public.squad_members where squad_id = p_squad_id and joined_at is not null) then
    delete from public.squads where id = p_squad_id;
  end if;
  return true;
end;
$$;
revoke execute on function public.leave_squad(uuid, uuid) from public, anon;
grant execute on function public.leave_squad(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- What the learner sees
-- ---------------------------------------------------------------------------
-- Everything on the Friends page and the home card: whether Friends is on, the learner's code,
-- friends and requests, cheers, squads and this week's league. Hands out the friends badges.
create or replace function public.friends_home(p_student_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_today date := public.india_today();
  v_week date := public.week_start(public.india_today());
  v_family public.families;
  v_code text;
  v_league jsonb;
  v_last jsonb;
  v_squads jsonb;
begin
  if not public.can_write_progress(p_student_id) then
    return null;
  end if;
  select f.* into v_family from public.students s join public.families f on f.id = s.family_id where s.id = p_student_id;
  if not public.social_on(p_student_id) then
    return jsonb_build_object('on', false, 'consent', v_family.consent_status = 'granted',
                              'is_parent', public.is_family_owner_of(p_student_id));
  end if;

  insert into public.student_friend_codes (student_id, code) values (p_student_id, public.new_friend_code())
    on conflict do nothing;
  select code into v_code from public.student_friend_codes where student_id = p_student_id;

  -- This week's league: the learner and their friends.
  select jsonb_agg(r order by (r->>'points')::int desc, r->>'name') into v_league from (
    select jsonb_build_object(
      'student_id', p.id, 'name', public.first_name(s.display_name), 'grade', s.grade_level,
      'me', p.id = p_student_id, 'points', lp.points, 'xp', lp.xp, 'active_days', lp.active_days,
      'level', public.level_for_xp((select coalesce(sum(e.xp), 0)::int from public.student_xp_events(p.id) e)),
      'cheered', exists (select 1 from public.friend_cheers c where c.from_id = p_student_id and c.to_id = p.id and c.day = v_today)
    ) r
    from (select p_student_id as id union select friend_id from public.friend_ids(p_student_id)) p
    join public.students s on s.id = p.id
    cross join lateral public.league_points(p.id, v_week) lp
  ) t;

  -- Last week's places, for "you came 2nd".
  select jsonb_build_object('place', place, 'of', total, 'points', points) into v_last from (
    select p.id, lp.points,
           rank() over (order by lp.points desc) as place, count(*) over () as total
    from (select p_student_id as id union select friend_id from public.friend_ids(p_student_id)) p
    cross join lateral public.league_points(p.id, v_week - 7) lp
  ) t where t.id = p_student_id and t.total >= 2;

  -- Squads the learner is in or invited to.
  select jsonb_agg(jsonb_build_object(
      'id', q.id, 'name', q.name, 'goal_days', q.goal_days, 'joined', me.joined_at is not null,
      'invited_by', (select public.first_name(display_name) from public.students where id = me.invited_by),
      'streak', case when me.joined_at is not null then public.squad_streak(q.id) end,
      'members', case when me.joined_at is not null then (
        select jsonb_agg(jsonb_build_object(
          'student_id', m.student_id, 'name', public.first_name(s.display_name), 'me', m.student_id = p_student_id,
          'joined', m.joined_at is not null,
          'active_days', public.active_days_between(m.student_id, v_week, v_week + 6),
          'today', public.active_days_between(m.student_id, v_today, v_today) > 0)
          order by m.joined_at nulls last, s.display_name)
        from public.squad_members m join public.students s on s.id = m.student_id
        where m.squad_id = q.id and public.social_on(m.student_id)) end)
      order by me.joined_at nulls first, q.created_at) into v_squads
  from public.squad_members me join public.squads q on q.id = me.squad_id
  where me.student_id = p_student_id;

  -- Friends badges.
  insert into public.student_badges (student_id, badge)
  select p_student_id, b.badge from (values
    ('first_friend', exists (select 1 from public.friend_ids(p_student_id))),
    ('squad_goal', exists (select 1 from public.squad_members m where m.student_id = p_student_id
                           and m.joined_at is not null and public.squad_streak(m.squad_id) >= 1)),
    ('league_first', coalesce((v_last->>'place')::int = 1 and (v_last->>'of')::int >= 3, false))
  ) as b(badge, earned)
  where b.earned
  on conflict do nothing;

  return jsonb_build_object(
    'on', true,
    'mode', v_family.friends_mode,
    'is_parent', public.is_family_owner_of(p_student_id),
    'code', v_code,
    'week_start', v_week,
    'league', coalesce(v_league, '[]'::jsonb),
    'last_week', v_last,
    'friends', coalesce((
      select jsonb_agg(jsonb_build_object('friendship_id', fi.friendship_id, 'student_id', s.id,
                                          'name', public.first_name(s.display_name), 'grade', s.grade_level)
                       order by s.display_name)
      from public.friend_ids(p_student_id) fi join public.students s on s.id = fi.friend_id), '[]'::jsonb),
    'requests', coalesce((
      select jsonb_agg(jsonb_build_object('friendship_id', f.id, 'name', public.first_name(s.display_name), 'grade', s.grade_level)
                       order by f.created_at)
      from public.friendships f join public.students s on s.id = f.requester_id
      where f.addressee_id = p_student_id and f.requester_parent_ok and not f.friend_ok
        and public.social_on(f.requester_id)), '[]'::jsonb),
    'pending', coalesce((
      select jsonb_agg(jsonb_build_object('friendship_id', f.id, 'name', public.first_name(s.display_name), 'grade', s.grade_level,
                                          'waiting', case when not f.friend_ok and f.requester_id = p_student_id
                                                          and f.requester_parent_ok then 'friend' else 'parent' end)
                       order by f.created_at)
      from public.friendships f
      join public.students s on s.id = case when f.requester_id = p_student_id then f.addressee_id else f.requester_id end
      where (f.requester_id = p_student_id or (f.addressee_id = p_student_id and f.friend_ok))
        and not (f.friend_ok and f.requester_parent_ok and f.addressee_parent_ok)), '[]'::jsonb),
    'cheers', coalesce((
      select jsonb_agg(jsonb_build_object('name', public.first_name(s.display_name), 'cheer', c.cheer, 'day', c.day)
                       order by c.created_at desc)
      from public.friend_cheers c join public.students s on s.id = c.from_id
      where c.to_id = p_student_id and c.day > v_today - 3 and public.are_friends(p_student_id, c.from_id)), '[]'::jsonb),
    'squads', coalesce(v_squads, '[]'::jsonb));
end;
$$;
revoke execute on function public.friends_home(uuid) from public, anon;
grant execute on function public.friends_home(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Parents
-- ---------------------------------------------------------------------------
-- Turn Friends on ("on": friends join with a code; "approve": the parent okays each new friend)
-- or off. Off removes the family's friends, requests, cheers and squad places.
create or replace function public.set_friends_mode(p_mode text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_family public.families;
begin
  select * into v_family from public.families where owner_user_id = auth.uid() for update;
  if v_family.id is null or p_mode not in ('off', 'approve', 'on') then
    return jsonb_build_object('error', 'Couldn''t change Friends.');
  end if;
  if p_mode <> 'off' and v_family.consent_status <> 'granted' then
    return jsonb_build_object('error', 'Give parent consent first, then you can turn on Friends.');
  end if;
  update public.families set friends_mode = p_mode, updated_at = now() where id = v_family.id;
  if p_mode = 'off' then
    delete from public.friendships f using public.students s
      where s.family_id = v_family.id and (f.requester_id = s.id or f.addressee_id = s.id);
    delete from public.friend_cheers c using public.students s
      where s.family_id = v_family.id and (c.from_id = s.id or c.to_id = s.id);
    delete from public.squad_members m using public.students s
      where s.family_id = v_family.id and m.student_id = s.id;
    delete from public.squads q
      where not exists (select 1 from public.squad_members m where m.squad_id = q.id and m.joined_at is not null);
    delete from public.student_friend_codes c using public.students s
      where s.family_id = v_family.id and c.student_id = s.id;
  elsif p_mode = 'on' then
    -- Requests waiting on this parent go through.
    update public.friendships f set requester_parent_ok = true
      from public.students s where s.family_id = v_family.id and f.requester_id = s.id;
    update public.friendships f set addressee_parent_ok = true
      from public.students s where s.family_id = v_family.id and f.addressee_id = s.id and f.friend_ok;
    update public.friendships set accepted_at = now()
      where accepted_at is null and friend_ok and requester_parent_ok and addressee_parent_ok;
  end if;
  return jsonb_build_object('ok', true, 'mode', p_mode);
end;
$$;
revoke execute on function public.set_friends_mode(text) from public, anon;
grant execute on function public.set_friends_mode(text) to authenticated;

-- The Friends section of Parent settings: the mode, and each child's friends, requests and squads.
create or replace function public.parent_friends()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'mode', f.friends_mode,
    'consent', f.consent_status = 'granted',
    'children', coalesce((
      select jsonb_agg(jsonb_build_object(
        'student_id', s.id, 'name', s.display_name,
        'friends', coalesce((
          select jsonb_agg(jsonb_build_object(
            'friendship_id', fr.id, 'name', public.first_name(o.display_name), 'grade', o.grade_level,
            'status', case
              when fr.friend_ok and fr.requester_parent_ok and fr.addressee_parent_ok then 'friends'
              when (fr.requester_id = s.id and not fr.requester_parent_ok)
                or (fr.addressee_id = s.id and fr.friend_ok and not fr.addressee_parent_ok) then 'needs_you'
              when not fr.friend_ok and fr.requester_id = s.id then 'waiting_friend'
              when not fr.friend_ok then 'asked_your_child'
              else 'waiting_their_parent' end,
            'since', fr.accepted_at) order by fr.created_at)
          from public.friendships fr
          join public.students o on o.id = case when fr.requester_id = s.id then fr.addressee_id else fr.requester_id end
          where (fr.requester_id = s.id or (fr.addressee_id = s.id and fr.requester_parent_ok))), '[]'::jsonb),
        'squads', coalesce((
          select jsonb_agg(jsonb_build_object('name', q.name, 'goal_days', q.goal_days,
                                              'members', (select count(*) from public.squad_members x
                                                          where x.squad_id = q.id and x.joined_at is not null)))
          from public.squad_members m join public.squads q on q.id = m.squad_id
          where m.student_id = s.id and m.joined_at is not null), '[]'::jsonb))
        order by s.created_at)
      from public.students s where s.family_id = f.id), '[]'::jsonb))
  from public.families f where f.owner_user_id = auth.uid();
$$;
revoke execute on function public.parent_friends() from public, anon;
grant execute on function public.parent_friends() to authenticated;
