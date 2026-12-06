-- SmartTutor foundation schema: identity, families, curriculum, lesson progress.
-- Every table has RLS enabled with default deny; access is granted by narrow policies.

create extension if not exists pgcrypto;
create extension if not exists vector;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.app_role as enum
  ('guardian', 'student', 'teacher', 'content_author', 'curriculum_approver', 'admin');

create type public.content_status as enum ('draft', 'review', 'published', 'retired');

create type public.completion_status as enum ('in_progress', 'completed');

-- ---------------------------------------------------------------------------
-- Shared trigger: updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Identity and families
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  role public.app_role not null default 'guardian',
  locale text not null default 'en-IN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.families (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null unique references public.profiles(id) on delete cascade,
  consent_status text not null default 'pending'
    check (consent_status in ('pending', 'granted', 'withdrawn')),
  consent_version text,
  consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.students (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  -- Null when the child has no login of their own and learns through the guardian account.
  auth_user_id uuid unique references public.profiles(id) on delete set null,
  display_name text not null check (char_length(display_name) between 1 and 60),
  grade_level text not null,
  board text not null default 'CBSE',
  preferred_language text not null default 'en-IN',
  learning_preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index students_family_id_idx on public.students(family_id);

create table public.student_guardians (
  student_id uuid not null references public.students(id) on delete cascade,
  guardian_profile_id uuid not null references public.profiles(id) on delete cascade,
  relationship text not null default 'parent',
  -- Permission flags, e.g. {"view_progress": true, "learn_on_behalf": true}
  permissions jsonb not null default '{"view_progress": true, "learn_on_behalf": true}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (student_id, guardian_profile_id)
);
create index student_guardians_guardian_idx on public.student_guardians(guardian_profile_id);

create table public.teacher_student_assignments (
  teacher_profile_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  assigned_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  primary key (teacher_profile_id, student_id)
);
create index teacher_assignments_student_idx on public.teacher_student_assignments(student_id);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_events_target_idx on public.audit_events(target_type, target_id);
create index audit_events_actor_idx on public.audit_events(actor_id, created_at);

-- ---------------------------------------------------------------------------
-- Curriculum (versioned)
-- ---------------------------------------------------------------------------
create table public.curriculum_versions (
  id uuid primary key default gen_random_uuid(),
  board text not null,
  grade text not null,
  subject text not null,
  textbook text not null,
  edition text,
  version text not null,
  status public.content_status not null default 'draft',
  approved_by uuid references public.profiles(id),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (board, grade, subject, textbook, version)
);

create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  curriculum_version_id uuid not null references public.curriculum_versions(id) on delete cascade,
  chapter_number int not null,
  title text not null,
  slug text not null,
  sequence int not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (curriculum_version_id, chapter_number),
  unique (curriculum_version_id, slug)
);
create index chapters_version_seq_idx on public.chapters(curriculum_version_id, sequence);

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  section_code text not null,
  title text not null,
  sequence int not null,
  source_page_start int,
  source_page_end int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (chapter_id, section_code)
);
create index sections_chapter_seq_idx on public.sections(chapter_id, sequence);

create table public.lesson_pages (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections(id) on delete cascade,
  sequence int not null,
  title text not null,
  teaching_text text not null,
  practical_example text,
  activity text,
  key_point text,
  formula text,
  printed_page_ref text,
  content_status public.content_status not null default 'draft',
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (section_id, sequence)
);
create index lesson_pages_section_seq_idx on public.lesson_pages(section_id, sequence);

-- ---------------------------------------------------------------------------
-- Learning progress
-- ---------------------------------------------------------------------------
create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id),
  section_id uuid not null references public.sections(id),
  lesson_page_id uuid not null references public.lesson_pages(id),
  last_position jsonb not null default '{}'::jsonb,
  completion_status public.completion_status not null default 'in_progress',
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, lesson_page_id)
);
create index lesson_progress_student_seen_idx on public.lesson_progress(student_id, last_seen_at desc);
create index lesson_progress_chapter_idx on public.lesson_progress(chapter_id);
create index lesson_progress_section_idx on public.lesson_progress(section_id);
create index lesson_progress_page_idx on public.lesson_progress(lesson_page_id);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['profiles','families','students','curriculum_versions','chapters',
                           'sections','lesson_pages','lesson_progress']
  loop
    execute format('create trigger %I_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Integrity: progress rows must point at a consistent chapter/section/page,
-- and a completed page never goes back to in_progress.
-- ---------------------------------------------------------------------------
create or replace function public.lesson_progress_guard()
returns trigger language plpgsql as $$
declare
  v_section uuid;
  v_chapter uuid;
begin
  select lp.section_id, s.chapter_id into v_section, v_chapter
  from public.lesson_pages lp join public.sections s on s.id = lp.section_id
  where lp.id = new.lesson_page_id;

  if v_section is null or v_section <> new.section_id or v_chapter <> new.chapter_id then
    raise exception 'lesson_progress: page/section/chapter mismatch' using errcode = '23514';
  end if;

  if tg_op = 'UPDATE' then
    if old.completion_status = 'completed' then
      new.completion_status := 'completed';
    end if;
    new.student_id := old.student_id;
  end if;

  return new;
end;
$$;

create trigger lesson_progress_guard
  before insert or update on public.lesson_progress
  for each row execute function public.lesson_progress_guard();

-- ---------------------------------------------------------------------------
-- Access helpers (security definer so policies don't recurse through RLS)
-- ---------------------------------------------------------------------------
create or replace function public.current_app_role()
returns public.app_role language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.has_role(roles public.app_role[])
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select role = any(roles) from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_student_self(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.students s
                 where s.id = p_student_id and s.auth_user_id = auth.uid());
$$;

create or replace function public.is_guardian_of(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.student_guardians g
                 where g.student_id = p_student_id and g.guardian_profile_id = auth.uid()
                   and coalesce((g.permissions->>'view_progress')::boolean, false));
$$;

create or replace function public.is_assigned_teacher(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.teacher_student_assignments a
                 where a.student_id = p_student_id and a.teacher_profile_id = auth.uid());
$$;

create or replace function public.can_read_student(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_student_self(p_student_id)
      or public.is_guardian_of(p_student_id)
      or public.is_assigned_teacher(p_student_id);
$$;

-- A student writes their own progress. A guardian may record progress on behalf of a
-- child only when the child has no login of their own and the guardian holds
-- learn_on_behalf; guardians cannot impersonate a child who has their own account.
create or replace function public.can_write_progress(p_student_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_student_self(p_student_id)
      or exists (
        select 1 from public.student_guardians g
        join public.students s on s.id = g.student_id
        where g.student_id = p_student_id
          and g.guardian_profile_id = auth.uid()
          and s.auth_user_id is null
          and coalesce((g.permissions->>'learn_on_behalf')::boolean, false));
$$;

create or replace function public.is_published_version(p_version_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.curriculum_versions v
                 where v.id = p_version_id and v.status = 'published');
$$;

-- ---------------------------------------------------------------------------
-- Sign-up: every new auth user gets a guardian profile and a family.
-- Roles other than guardian are granted by an admin, never self-selected.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''),
                           split_part(new.email, '@', 1), 'Guardian'));
  insert into public.families (owner_user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Guardian creates a child profile in their own family (child has no login yet).
create or replace function public.create_student(p_display_name text, p_grade_level text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_family uuid;
  v_student uuid;
begin
  select f.id into v_family from public.families f
  join public.profiles p on p.id = f.owner_user_id
  where f.owner_user_id = auth.uid() and p.role = 'guardian';
  if v_family is null then
    raise exception 'only a guardian with a family can add a student' using errcode = '42501';
  end if;

  insert into public.students (family_id, display_name, grade_level)
  values (v_family, trim(p_display_name), p_grade_level)
  returning id into v_student;

  insert into public.student_guardians (student_id, guardian_profile_id)
  values (v_student, auth.uid());

  insert into public.audit_events (actor_id, action, target_type, target_id)
  values (auth.uid(), 'student.create', 'student', v_student);

  return v_student;
end;
$$;

revoke execute on function public.create_student(text, text) from public, anon;
grant execute on function public.create_student(text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.families enable row level security;
alter table public.students enable row level security;
alter table public.student_guardians enable row level security;
alter table public.teacher_student_assignments enable row level security;
alter table public.audit_events enable row level security;
alter table public.curriculum_versions enable row level security;
alter table public.chapters enable row level security;
alter table public.sections enable row level security;
alter table public.lesson_pages enable row level security;
alter table public.lesson_progress enable row level security;

-- Anonymous visitors get nothing from the Data API.
revoke all on all tables in schema public from anon;

-- profiles: read and edit own profile; role is not client-editable.
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (display_name, locale) on public.profiles to authenticated;
revoke insert, delete on public.profiles from authenticated;

-- families: owner reads own family. Consent changes go through a server workflow.
create policy "families: owner reads" on public.families
  for select to authenticated using (owner_user_id = auth.uid());
revoke insert, update, delete on public.families from authenticated;

-- students: visible to self, linked guardians, assigned teachers. Created via create_student().
create policy "students: read accessible" on public.students
  for select to authenticated using (public.can_read_student(id));
create policy "students: guardian updates basic fields" on public.students
  for update to authenticated
  using (public.is_guardian_of(id)) with check (public.is_guardian_of(id));
revoke insert, delete, update on public.students from authenticated;
grant update (display_name, grade_level, preferred_language, learning_preferences)
  on public.students to authenticated;

-- student_guardians: guardian sees own links; student sees who their guardians are.
create policy "student_guardians: read own links" on public.student_guardians
  for select to authenticated
  using (guardian_profile_id = auth.uid() or public.is_student_self(student_id));
revoke insert, update, delete on public.student_guardians from authenticated;

-- teacher assignments: teacher sees own assignments; admins manage.
create policy "assignments: teacher reads own" on public.teacher_student_assignments
  for select to authenticated
  using (teacher_profile_id = auth.uid() or public.has_role(array['admin']::public.app_role[]));
create policy "assignments: admin manages" on public.teacher_student_assignments
  for all to authenticated
  using (public.has_role(array['admin']::public.app_role[]))
  with check (public.has_role(array['admin']::public.app_role[]));

-- audit_events: admins read; writes only from security-definer functions / service role.
create policy "audit: admin reads" on public.audit_events
  for select to authenticated using (public.has_role(array['admin']::public.app_role[]));
revoke insert, update, delete on public.audit_events from authenticated;

-- curriculum: everyone signed in reads published content; authors edit unpublished
-- content; only approvers/admins can publish or touch published content.
create policy "curriculum_versions: read published" on public.curriculum_versions
  for select to authenticated
  using (status = 'published'
         or public.has_role(array['content_author','curriculum_approver','admin']::public.app_role[]));
create policy "curriculum_versions: author edits drafts" on public.curriculum_versions
  for all to authenticated
  using (public.has_role(array['content_author']::public.app_role[]) and status in ('draft','review'))
  with check (public.has_role(array['content_author']::public.app_role[]) and status in ('draft','review'));
create policy "curriculum_versions: approver manages" on public.curriculum_versions
  for all to authenticated
  using (public.has_role(array['curriculum_approver','admin']::public.app_role[]))
  with check (public.has_role(array['curriculum_approver','admin']::public.app_role[]));

create policy "chapters: read published" on public.chapters
  for select to authenticated
  using (public.is_published_version(curriculum_version_id)
         or public.has_role(array['content_author','curriculum_approver','admin']::public.app_role[]));
create policy "chapters: editors manage unpublished" on public.chapters
  for all to authenticated
  using (public.has_role(array['curriculum_approver','admin']::public.app_role[])
         or (public.has_role(array['content_author']::public.app_role[])
             and not public.is_published_version(curriculum_version_id)))
  with check (public.has_role(array['curriculum_approver','admin']::public.app_role[])
         or (public.has_role(array['content_author']::public.app_role[])
             and not public.is_published_version(curriculum_version_id)));

create policy "sections: read published" on public.sections
  for select to authenticated
  using (exists (select 1 from public.chapters c where c.id = chapter_id
                 and public.is_published_version(c.curriculum_version_id))
         or public.has_role(array['content_author','curriculum_approver','admin']::public.app_role[]));
create policy "sections: editors manage unpublished" on public.sections
  for all to authenticated
  using (public.has_role(array['curriculum_approver','admin']::public.app_role[])
         or (public.has_role(array['content_author']::public.app_role[])
             and exists (select 1 from public.chapters c where c.id = chapter_id
                         and not public.is_published_version(c.curriculum_version_id))))
  with check (public.has_role(array['curriculum_approver','admin']::public.app_role[])
         or (public.has_role(array['content_author']::public.app_role[])
             and exists (select 1 from public.chapters c where c.id = chapter_id
                         and not public.is_published_version(c.curriculum_version_id))));

create policy "lesson_pages: read published" on public.lesson_pages
  for select to authenticated
  using ((content_status = 'published'
          and exists (select 1 from public.sections s join public.chapters c on c.id = s.chapter_id
                      where s.id = section_id and public.is_published_version(c.curriculum_version_id)))
         or public.has_role(array['content_author','curriculum_approver','admin']::public.app_role[]));
create policy "lesson_pages: author edits drafts" on public.lesson_pages
  for all to authenticated
  using (public.has_role(array['content_author']::public.app_role[]) and content_status in ('draft','review'))
  with check (public.has_role(array['content_author']::public.app_role[]) and content_status in ('draft','review'));
create policy "lesson_pages: approver manages" on public.lesson_pages
  for all to authenticated
  using (public.has_role(array['curriculum_approver','admin']::public.app_role[]))
  with check (public.has_role(array['curriculum_approver','admin']::public.app_role[]));

-- lesson_progress
create policy "progress: read accessible" on public.lesson_progress
  for select to authenticated using (public.can_read_student(student_id));
create policy "progress: insert own" on public.lesson_progress
  for insert to authenticated with check (public.can_write_progress(student_id));
create policy "progress: update own" on public.lesson_progress
  for update to authenticated
  using (public.can_write_progress(student_id)) with check (public.can_write_progress(student_id));
revoke delete on public.lesson_progress from authenticated;
