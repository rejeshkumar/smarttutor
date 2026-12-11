-- City and school, for counting where SmartTutor is used.
--
-- * families.city: the town or city a parent types (optional). Learners count in their family's city.
-- * students.school: the child's school, typed by the parent (optional).
-- * families.place_asked_at: when the parent was asked for these, so they are asked only once.
-- * sign_in_events.city/region/country: rough place a sign-in came from, read from the website
--   host's network-location headers. The internet address itself is never stored.
-- Only admin_usage_places() reads them across families, and it returns counts only.

alter table public.families
  add column city text check (city is null or char_length(city) between 1 and 60),
  add column place_asked_at timestamptz;

alter table public.students
  add column school text check (school is null or char_length(school) between 1 and 120);

alter table public.sign_in_events
  add column city text check (city is null or char_length(city) <= 80),
  add column region text check (region is null or char_length(region) <= 10),
  add column country text check (country is null or char_length(country) <= 2);

-- Same spelling for the same place: trimmed, single spaces, lower case.
create or replace function public.place_key(p text)
returns text language sql immutable set search_path = '' as $$
  select nullif(lower(regexp_replace(trim(coalesce(p, '')), '\s+', ' ', 'g')), '');
$$;

-- The spelling to show for a group: the most common one, then one with capitals ("Kochi" over "kochi").
create or replace function public.best_spelling(p_names text[])
returns text language sql immutable set search_path = '' as $$
  select n from unnest(p_names) n
  where n is not null
  group by n
  order by count(*) desc, n = lower(n), n
  limit 1;
$$;

-- A family owner saves their city and their children's schools. Empty text clears a value;
-- a null city is left unchanged.
-- p_schools: [{"student_id": "...", "school": "..."}]; children outside the family are ignored.
create or replace function public.set_family_places(p_city text default null, p_schools jsonb default '[]'::jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_family uuid;
begin
  select f.id into v_family from public.families f where f.owner_user_id = auth.uid();
  if v_family is null then
    raise exception 'no family' using errcode = '42501';
  end if;

  -- A null city leaves the city as it is (adding a child sends only the school).
  if p_city is not null then
    update public.families
    set city = nullif(left(regexp_replace(trim(p_city), '\s+', ' ', 'g'), 60), ''),
        place_asked_at = coalesce(place_asked_at, now()),
        updated_at = now()
    where id = v_family;
  end if;

  update public.students s
  set school = nullif(left(regexp_replace(trim(coalesce(x.school, '')), '\s+', ' ', 'g'), 120), ''),
      updated_at = now()
  from jsonb_to_recordset(coalesce(p_schools, '[]'::jsonb)) as x(student_id uuid, school text)
  where s.id = x.student_id and s.family_id = v_family;
end;
$$;
revoke execute on function public.set_family_places(text, jsonb) from public, anon;
grant execute on function public.set_family_places(text, jsonb) to authenticated;

-- "Not now": stop asking without saving anything.
create or replace function public.skip_family_places()
returns void language sql security definer set search_path = '' as $$
  update public.families set place_asked_at = coalesce(place_asked_at, now())
  where owner_user_id = auth.uid();
$$;
revoke execute on function public.skip_family_places() from public, anon;
grant execute on function public.skip_family_places() to authenticated;

-- Called by the app right after a sign-in, with the host's network-location headers.
-- Fills in the newest sign-in of this user from the last 10 minutes that has no place yet.
create or replace function public.note_sign_in_place(p_city text, p_region text, p_country text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or nullif(trim(coalesce(p_city, '')), '') is null then
    return;
  end if;
  update public.sign_in_events e
  set city = left(trim(p_city), 80),
      region = nullif(left(trim(coalesce(p_region, '')), 10), ''),
      country = nullif(left(upper(trim(coalesce(p_country, ''))), 2), '')
  where e.id = (
    select id from public.sign_in_events
    where user_id = auth.uid() and city is null and created_at > now() - interval '10 minutes'
    order by created_at desc
    limit 1
  );
end;
$$;
revoke execute on function public.note_sign_in_place(text, text, text) from public, anon;
grant execute on function public.note_sign_in_place(text, text, text) to authenticated;

-- Owner Usage page: families, learners and active learners by city and by school, and where
-- sign-ins came from, over the last p_days days (India time). Admins only; counts only.
create or replace function public.admin_usage_places(p_days integer default 30)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_days integer := least(greatest(coalesce(p_days, 30), 1), 180);
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_from date := v_today - (v_days - 1);
  v_result jsonb;
begin
  if not public.has_role(array['admin']::public.app_role[]) then
    raise exception 'admins only' using errcode = '42501';
  end if;

  with active as (
    select distinct student_id from public.learning_time_daily where day >= v_from and seconds > 0
  ),
  fam as (
    select f.id, public.place_key(f.city) as city_key, f.city
    from public.families f
    join public.profiles p on p.id = f.owner_user_id
    where p.role <> 'student'
  ),
  kids as (
    select s.id, s.family_id, public.place_key(s.school) as school_key, s.school,
           fam.city_key, fam.city, (a.student_id is not null) as active
    from public.students s
    join fam on fam.id = s.family_id
    left join active a on a.student_id = s.id
  ),
  cities as (
    select fam.city_key,
           public.best_spelling(array_agg(fam.city)) as name,
           count(*)::int as families,
           (select count(*) from kids k where k.city_key is not distinct from fam.city_key)::int as learners,
           (select count(*) from kids k where k.city_key is not distinct from fam.city_key and k.active)::int as active
    from fam
    group by fam.city_key
  ),
  schools as (
    select k.school_key,
           public.best_spelling(array_agg(k.school)) as name,
           (select c.name from cities c where c.city_key = mode() within group (order by k.city_key)) as city,
           count(*)::int as learners,
           count(*) filter (where k.active)::int as active
    from kids k
    group by k.school_key
  ),
  logins as (
    select public.place_key(e.city) as city_key,
           public.best_spelling(array_agg(e.city)) as name,
           mode() within group (order by e.region) as region,
           mode() within group (order by e.country) as country,
           count(*)::int as logins,
           count(distinct e.user_id)::int as people
    from public.sign_in_events e
    where e.created_at >= (v_from::timestamp at time zone 'Asia/Kolkata')
    group by 1
  )
  select jsonb_build_object(
    'days', v_days,
    'cities', coalesce((select jsonb_agg(jsonb_build_object(
        'city', c.name, 'families', c.families, 'learners', c.learners, 'active', c.active)
        order by c.city_key is null, c.learners desc, c.families desc, c.name)
      from cities c), '[]'::jsonb),
    'schools', coalesce((select jsonb_agg(jsonb_build_object(
        'school', s.name, 'city', s.city, 'learners', s.learners, 'active', s.active)
        order by s.school_key is null, s.learners desc, s.name)
      from schools s), '[]'::jsonb),
    'sign_in_places', coalesce((select jsonb_agg(jsonb_build_object(
        'city', l.name, 'region', l.region, 'country', l.country, 'logins', l.logins, 'people', l.people)
        order by l.city_key is null, l.logins desc, l.name)
      from logins l), '[]'::jsonb),
    'places_since', (select (min(created_at) at time zone 'Asia/Kolkata')::date
                     from public.sign_in_events where city is not null)
  ) into v_result;
  return v_result;
end;
$$;
revoke execute on function public.admin_usage_places(integer) from public, anon;
grant execute on function public.admin_usage_places(integer) to authenticated;
