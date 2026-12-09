-- Owner Usage page (/admin/usage): sign-ups, logins, active learners, learning time, pages
-- finished, quick checks and parent consent, as totals and one row per day (India time).
--
-- admin_usage() runs as the signed-in user and refuses anyone without the "admin" role, the
-- same way admin_student_activity() does. It reads counts only: no names, emails or answers.
-- Logins per day come from Supabase Auth's audit log (auth.audit_log_entries). If a project
-- does not write that log, the page says so and still shows "signed in" from last_sign_in_at.

create or replace function public.admin_usage(p_days integer default 30)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_days integer := least(greatest(coalesce(p_days, 30), 7), 180);
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_from date := v_today - (v_days - 1);
  v_logins jsonb := '[]'::jsonb;
  v_login_log boolean := false;
  v_totals jsonb;
  v_daily jsonb;
begin
  if not public.has_role(array['admin']::public.app_role[]) then
    raise exception 'admins only' using errcode = '42501';
  end if;

  -- Logins per day from the Auth audit log, when the project keeps it in the database.
  begin
    execute $q$
      select coalesce(jsonb_agg(jsonb_build_object('day', d, 'logins', n, 'users', u)), '[]'::jsonb),
             exists (select 1 from auth.audit_log_entries)
      from (
        select (a.created_at at time zone 'Asia/Kolkata')::date as d,
               count(*)::int as n,
               count(distinct a.payload->>'actor_id')::int as u
        from auth.audit_log_entries a
        where a.payload->>'action' = 'login'
          and a.created_at >= ($1::timestamp at time zone 'Asia/Kolkata')
        group by 1
      ) x
    $q$ into v_logins, v_login_log using v_from;
  exception when others then
    v_logins := '[]'::jsonb;
    v_login_log := false;
  end;

  select jsonb_build_object(
    -- Accounts people signed up for (parents, and staff), and logins parents made for children.
    'parent_accounts', (select count(*) from public.profiles where role <> 'student'),
    'child_logins', (select count(*) from public.profiles where role = 'student'),
    'learners', (select count(*) from public.students),
    'families_with_learners', (select count(distinct family_id) from public.students),
    'consent_granted', (select count(*) from public.families where consent_status = 'granted'),
    'consent_pending', (select count(*) from public.families where consent_status = 'pending'),
    'consent_withdrawn', (select count(*) from public.families where consent_status = 'withdrawn'),
    'signed_in_7d', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'signed_in_30d', (select count(*) from auth.users where last_sign_in_at > now() - interval '30 days'),
    'never_signed_in', (select count(*) from auth.users where last_sign_in_at is null),
    'learners_started', (select count(distinct student_id) from public.lesson_progress),
    'active_today', (select count(distinct student_id) from public.learning_time_daily
                     where day = v_today and seconds > 0),
    'active_7d', (select count(distinct student_id) from public.learning_time_daily
                  where day > v_today - 7 and seconds > 0),
    'active_30d', (select count(distinct student_id) from public.learning_time_daily
                   where day > v_today - 30 and seconds > 0),
    'pages_finished', (select count(*) from public.lesson_progress where completed_at is not null),
    'learning_seconds', (select coalesce(sum(seconds), 0) from public.learning_time_daily),
    'quiz_attempts', (select count(*) from public.quiz_attempts where completed_at is not null),
    'quiz_passed', (select count(*) from public.quiz_attempts where completed_at is not null and passed),
    'nudges_sent', (select count(*) from public.student_nudges)
  ) into v_totals;

  with days as (
    select generate_series(v_from, v_today, interval '1 day')::date as day
  ),
  signups as (
    select (u.created_at at time zone 'Asia/Kolkata')::date as day,
           count(*) filter (where coalesce(p.role::text, 'guardian') <> 'student') as parents,
           count(*) filter (where p.role = 'student') as children
    from auth.users u left join public.profiles p on p.id = u.id
    where u.created_at >= (v_from::timestamp at time zone 'Asia/Kolkata')
    group by 1
  ),
  learners as (
    select (created_at at time zone 'Asia/Kolkata')::date as day, count(*) as n
    from public.students
    where created_at >= (v_from::timestamp at time zone 'Asia/Kolkata')
    group by 1
  ),
  activity as (
    select day, count(distinct student_id) filter (where seconds > 0) as learners, sum(seconds) as seconds
    from public.learning_time_daily
    where day >= v_from
    group by 1
  ),
  pages as (
    select (completed_at at time zone 'Asia/Kolkata')::date as day, count(*) as n
    from public.lesson_progress
    where completed_at >= (v_from::timestamp at time zone 'Asia/Kolkata')
    group by 1
  ),
  quizzes as (
    select (completed_at at time zone 'Asia/Kolkata')::date as day,
           count(*) as taken, count(*) filter (where passed) as passed
    from public.quiz_attempts
    where completed_at >= (v_from::timestamp at time zone 'Asia/Kolkata')
    group by 1
  ),
  consents as (
    select (created_at at time zone 'Asia/Kolkata')::date as day, count(*) filter (where action = 'granted') as n
    from public.consent_records
    where created_at >= (v_from::timestamp at time zone 'Asia/Kolkata')
    group by 1
  ),
  logins as (
    select (e->>'day')::date as day, (e->>'logins')::int as logins, (e->>'users')::int as users
    from jsonb_array_elements(v_logins) e
  )
  select jsonb_agg(jsonb_build_object(
           'day', d.day,
           'signups', coalesce(s.parents, 0),
           'child_logins', coalesce(s.children, 0),
           'learners_added', coalesce(l.n, 0),
           'logins', coalesce(g.logins, 0),
           'login_users', coalesce(g.users, 0),
           'active_learners', coalesce(a.learners, 0),
           'learning_seconds', coalesce(a.seconds, 0),
           'pages_finished', coalesce(p.n, 0),
           'quiz_taken', coalesce(q.taken, 0),
           'quiz_passed', coalesce(q.passed, 0),
           'consents', coalesce(c.n, 0)
         ) order by d.day)
  into v_daily
  from days d
  left join signups s on s.day = d.day
  left join learners l on l.day = d.day
  left join activity a on a.day = d.day
  left join pages p on p.day = d.day
  left join quizzes q on q.day = d.day
  left join consents c on c.day = d.day
  left join logins g on g.day = d.day;

  return jsonb_build_object(
    'days', v_days,
    'today', v_today,
    'login_log', v_login_log,
    'totals', v_totals,
    'daily', coalesce(v_daily, '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.admin_usage(integer) from public, anon;
grant execute on function public.admin_usage(integer) to authenticated;
