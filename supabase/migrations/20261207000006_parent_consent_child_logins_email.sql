-- Parent consent (India DPDP), child logins created by a parent, and the weekly parent email.
--
-- * consent_records: append-only log of every consent given or withdrawn, with the notice
--   version, the parent's typed name and their declaration that they are an adult parent.
--   families.consent_status/version/at hold the current state.
-- * give_family_consent() / withdraw_family_consent(): the only way to change consent.
-- * Child logins: the server checks can_create_learner_login() as the parent, creates an
--   auth user through the Auth admin API, then calls link_learner_login() with the secret
--   key to turn that user into the child's login.
-- * families.weekly_email: the parent's choice for the weekly summary email.

create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null check (action in ('granted', 'withdrawn')),
  notice_version text not null,
  signed_name text,
  declared_adult_parent boolean not null default false,
  created_at timestamptz not null default now()
);
create index consent_records_family_idx on public.consent_records(family_id, created_at desc);

alter table public.consent_records enable row level security;
create policy "consent_records: owner reads" on public.consent_records
  for select to authenticated
  using (exists (select 1 from public.families f where f.id = family_id and f.owner_user_id = auth.uid())
         or public.has_role(array['admin']::public.app_role[]));
revoke all on public.consent_records from anon, authenticated;
grant select on public.consent_records to authenticated;

alter table public.families
  add column weekly_email boolean not null default true;
grant select on public.families to authenticated;
grant update (weekly_email) on public.families to authenticated;
create policy "families: owner sets email preference" on public.families
  for update to authenticated
  using (owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());

alter table public.students
  add column login_username text unique
    check (login_username ~ '^[a-z0-9][a-z0-9._-]{2,29}$');

-- ---------------------------------------------------------------------------
-- Consent
-- ---------------------------------------------------------------------------
create or replace function public.give_family_consent(
  p_notice_version text, p_signed_name text, p_declared_adult_parent boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_family uuid;
begin
  if not coalesce(p_declared_adult_parent, false) then
    raise exception 'the parent must declare they are an adult parent or guardian' using errcode = '22023';
  end if;
  if char_length(trim(coalesce(p_signed_name, ''))) not between 2 and 80
     or char_length(coalesce(p_notice_version, '')) not between 1 and 40 then
    raise exception 'name and notice version are required' using errcode = '22023';
  end if;

  select f.id into v_family from public.families f
  join public.profiles p on p.id = f.owner_user_id
  where f.owner_user_id = auth.uid() and p.role = 'guardian';
  if v_family is null then
    raise exception 'only a parent account can give consent' using errcode = '42501';
  end if;

  update public.families
    set consent_status = 'granted', consent_version = p_notice_version, consent_at = now()
    where id = v_family;
  insert into public.consent_records (family_id, actor_id, action, notice_version, signed_name, declared_adult_parent)
  values (v_family, auth.uid(), 'granted', p_notice_version, trim(p_signed_name), true);
  insert into public.audit_events (actor_id, action, target_type, target_id, metadata)
  values (auth.uid(), 'consent.grant', 'family', v_family, jsonb_build_object('notice_version', p_notice_version));
end;
$$;

-- Returns the auth user ids of the family's child logins, which the server then deletes
-- (a child login cannot be used without consent).
create or replace function public.withdraw_family_consent()
returns uuid[] language plpgsql security definer set search_path = '' as $$
declare
  v_family uuid;
  v_logins uuid[];
begin
  select f.id into v_family from public.families f where f.owner_user_id = auth.uid();
  if v_family is null then
    raise exception 'no family for this account' using errcode = '42501';
  end if;

  select coalesce(array_agg(s.auth_user_id), '{}') into v_logins
  from public.students s where s.family_id = v_family and s.auth_user_id is not null;

  update public.families
    set consent_status = 'withdrawn', consent_at = now()
    where id = v_family;
  insert into public.consent_records (family_id, actor_id, action, notice_version)
  values (v_family, auth.uid(), 'withdrawn',
          coalesce((select consent_version from public.families where id = v_family), 'none'));
  insert into public.audit_events (actor_id, action, target_type, target_id)
  values (auth.uid(), 'consent.withdraw', 'family', v_family);
  return v_logins;
end;
$$;

create or replace function public.family_consent_granted(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.students s join public.families f on f.id = s.family_id
                 where s.id = p_student_id and f.consent_status = 'granted');
$$;

-- ---------------------------------------------------------------------------
-- Child logins
-- ---------------------------------------------------------------------------
-- True when the signed-in parent may give this child a login of their own.
create or replace function public.can_create_learner_login(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.students s
    join public.families f on f.id = s.family_id
    join public.student_guardians g on g.student_id = s.id and g.guardian_profile_id = auth.uid()
    where s.id = p_student_id and s.auth_user_id is null and f.consent_status = 'granted');
$$;

-- True when the signed-in parent is a guardian of the child who has this login.
create or replace function public.is_guardian_of_login(p_auth_user_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.students s
    join public.student_guardians g on g.student_id = s.id and g.guardian_profile_id = auth.uid()
    where s.auth_user_id = p_auth_user_id);
$$;

-- Called by the server (secret key only) right after it creates a child's auth user.
-- The sign-up trigger has just given that user a parent profile and an empty family;
-- this turns it into the child's login instead.
create or replace function public.link_learner_login(
  p_student_id uuid, p_auth_user_id uuid, p_username text, p_created_by uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_name text;
begin
  select s.display_name into v_name from public.students s
  join public.families f on f.id = s.family_id
  join public.student_guardians g on g.student_id = s.id and g.guardian_profile_id = p_created_by
  where s.id = p_student_id and s.auth_user_id is null and f.consent_status = 'granted'
  for update of s;
  if v_name is null then
    raise exception 'student cannot be given a login' using errcode = '42501';
  end if;
  if exists (select 1 from public.students s join public.families f on f.id = s.family_id
             where f.owner_user_id = p_auth_user_id)
     or exists (select 1 from public.students where auth_user_id = p_auth_user_id)
     or not exists (select 1 from public.profiles where id = p_auth_user_id and role = 'guardian') then
    raise exception 'that login is already in use' using errcode = '42501';
  end if;

  delete from public.families where owner_user_id = p_auth_user_id;
  update public.profiles set role = 'student', display_name = v_name where id = p_auth_user_id;
  update public.students set auth_user_id = p_auth_user_id, login_username = p_username where id = p_student_id;
  insert into public.audit_events (actor_id, action, target_type, target_id)
  values (p_created_by, 'student.login_create', 'student', p_student_id);
end;
$$;

revoke execute on function public.link_learner_login(uuid, uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.link_learner_login(uuid, uuid, text, uuid) to service_role;

-- When a child login is deleted, forget its username too.
create or replace function public.students_clear_username()
returns trigger language plpgsql as $$
begin
  if new.auth_user_id is null then
    new.login_username := null;
  end if;
  return new;
end;
$$;
create trigger students_clear_username
  before update of auth_user_id on public.students
  for each row execute function public.students_clear_username();

revoke execute on function
  public.give_family_consent(text, text, boolean),
  public.withdraw_family_consent(),
  public.family_consent_granted(uuid),
  public.can_create_learner_login(uuid),
  public.is_guardian_of_login(uuid)
  from public, anon;
grant execute on function
  public.give_family_consent(text, text, boolean),
  public.withdraw_family_consent(),
  public.family_consent_granted(uuid),
  public.can_create_learner_login(uuid),
  public.is_guardian_of_login(uuid)
  to authenticated;

-- The server's secret key (service_role) reads progress for the weekly email and stores the
-- unsubscribe choice. The live project has automatic API grants off, so grant exactly that.
grant select on public.families, public.students, public.profiles, public.lesson_progress,
  public.learning_time_daily, public.curriculum_versions, public.chapters, public.sections,
  public.lesson_pages
  to service_role;
grant update (weekly_email) on public.families to service_role;
