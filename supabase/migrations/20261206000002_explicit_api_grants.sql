-- Explicit Data API grants.
--
-- Newer Supabase projects can be created with "Grant API access to new tables
-- automatically" turned off, so tables are not reachable through the API unless
-- granted here. These grants are the ceiling; RLS policies still decide which rows
-- each user can see or change. anon gets nothing.

grant usage on schema public to authenticated;

grant select on public.profiles to authenticated;
grant update (display_name, locale) on public.profiles to authenticated;

grant select on public.families to authenticated;

grant select on public.students to authenticated;
grant update (display_name, grade_level, preferred_language, learning_preferences)
  on public.students to authenticated;

grant select on public.student_guardians to authenticated;
grant select, insert, update, delete on public.teacher_student_assignments to authenticated;
grant select on public.audit_events to authenticated;

grant select, insert, update, delete on
  public.curriculum_versions, public.chapters, public.sections, public.lesson_pages
  to authenticated;

grant select, insert, update on public.lesson_progress to authenticated;

grant execute on function
  public.current_app_role(),
  public.has_role(public.app_role[]),
  public.is_student_self(uuid),
  public.is_guardian_of(uuid),
  public.is_assigned_teacher(uuid),
  public.can_read_student(uuid),
  public.can_write_progress(uuid),
  public.is_published_version(uuid),
  public.create_student(text, text)
  to authenticated;
