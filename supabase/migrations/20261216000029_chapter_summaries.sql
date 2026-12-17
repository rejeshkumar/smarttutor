-- One-page summary sheets: a visual revision page for each chapter (coloured panels with short
-- points, a diagram, a key formula or a small table, a formula card and exam traps).
--
-- * chapter_summaries holds at most one sheet per chapter. The sheet itself is data, never HTML;
--   its shape is validated by the app (lib/lesson/summary.ts):
--     {"intro", "panels": [{"title", "color", "section_code", "points": [...], "formula",
--       "table": {"columns": [...], "rows": [[...]]}, "diagram": {...}, "animation"}],
--      "formulas": [{"formula", "use"}], "traps": [{"kind": "trap|asked", "text"}]}
-- * AI writes it as a draft (source 'ai_draft'); learners only see it once an admin or curriculum
--   approver publishes it, and only in a published subject (same rules as lesson pages).
-- * Writing a new AI draft over a sheet replaces it and puts it back to draft.

create table public.chapter_summaries (
  chapter_id uuid primary key references public.chapters(id) on delete cascade,
  sheet jsonb not null
    constraint chapter_summaries_sheet_is_object check (jsonb_typeof(sheet) = 'object'),
  source text not null default 'manual' check (source in ('manual', 'ai_draft')),
  content_status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger chapter_summaries_updated_at before update on public.chapter_summaries
  for each row execute function public.set_updated_at();

alter table public.chapter_summaries enable row level security;

create policy "chapter_summaries: read published" on public.chapter_summaries
  for select to authenticated
  using ((content_status = 'published'
          and exists (select 1 from public.chapters c
                      where c.id = chapter_id and public.is_published_version(c.curriculum_version_id)))
         or public.has_role(array['content_author','curriculum_approver','admin']::public.app_role[]));
create policy "chapter_summaries: author edits drafts" on public.chapter_summaries
  for all to authenticated
  using (public.has_role(array['content_author']::public.app_role[]) and content_status in ('draft','review'))
  with check (public.has_role(array['content_author']::public.app_role[]) and content_status in ('draft','review'));
create policy "chapter_summaries: approver manages" on public.chapter_summaries
  for all to authenticated
  using (public.has_role(array['curriculum_approver','admin']::public.app_role[]))
  with check (public.has_role(array['curriculum_approver','admin']::public.app_role[]));

grant select, insert, update, delete on public.chapter_summaries to authenticated;
grant select on public.chapter_summaries to service_role;
