-- Paid features, switchable by the owner.
--
-- * families.plan: 'free' (everyone during the pilot) or 'paid'. Parents can read their own
--   family's plan but never change it. The owner sets it on /admin/plans (later the payment
--   provider's webhook will, with the server secret key).
-- * feature_access: one row per paid-capable feature. mode 'free' = everyone can use it;
--   'paid' = only paid families, except for free_allowance uses (a free taste). Everything
--   starts as 'free' (pilot). Admins change it on /admin/plans.
--
-- What free_allowance counts, per feature:
--   ask             questions per learner per day
--   chapter_tests   chapter tests marked per learner (in total)
--   board_questions (not used; 0)
--   parent_extras   (not used; 0)
--   extra_children  children a free family can add

alter table public.families
  add column plan text not null default 'free' check (plan in ('free', 'paid'));
grant update (plan) on public.families to service_role;

create table public.feature_access (
  feature text primary key
    check (feature in ('ask', 'chapter_tests', 'board_questions', 'parent_extras', 'extra_children')),
  mode text not null default 'free' check (mode in ('free', 'paid')),
  free_allowance int not null default 0 check (free_allowance between 0 and 1000),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

insert into public.feature_access (feature, mode, free_allowance) values
  ('ask', 'free', 3),
  ('chapter_tests', 'free', 1),
  ('board_questions', 'free', 0),
  ('parent_extras', 'free', 0),
  ('extra_children', 'free', 1)
on conflict (feature) do nothing;

alter table public.feature_access enable row level security;

-- Everyone signed in may read the rules (the app shows what is free); only admins change them.
create policy "feature_access: read" on public.feature_access
  for select to authenticated using (true);
create policy "feature_access: admins update" on public.feature_access
  for update to authenticated
  using (public.has_role(array['admin']::public.app_role[]))
  with check (public.has_role(array['admin']::public.app_role[]));

revoke all on public.feature_access from anon, authenticated;
grant select on public.feature_access to authenticated, service_role;
grant update (mode, free_allowance, updated_at, updated_by) on public.feature_access to authenticated;
