-- Textbook PDFs for chapters.
--
-- Admins upload the source PDF of each chapter (for example the NCERT chapter file) from
-- /admin. Files live in a private Storage bucket that only admins and curriculum approvers
-- can read or write; learners never get the file itself. One current PDF per chapter.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('textbooks', 'textbooks', false, 52428800, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "textbooks: curriculum managers read" on storage.objects
  for select to authenticated
  using (bucket_id = 'textbooks'
         and public.has_role(array['admin','curriculum_approver']::public.app_role[]));
create policy "textbooks: curriculum managers upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'textbooks'
              and public.has_role(array['admin','curriculum_approver']::public.app_role[]));
create policy "textbooks: curriculum managers update" on storage.objects
  for update to authenticated
  using (bucket_id = 'textbooks'
         and public.has_role(array['admin','curriculum_approver']::public.app_role[]))
  with check (bucket_id = 'textbooks'
              and public.has_role(array['admin','curriculum_approver']::public.app_role[]));
create policy "textbooks: curriculum managers delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'textbooks'
         and public.has_role(array['admin','curriculum_approver']::public.app_role[]));

create table public.chapter_source_documents (
  chapter_id uuid primary key references public.chapters(id) on delete cascade,
  storage_path text not null unique
    check (storage_path like 'chapters/' || chapter_id::text || '/%'),
  file_name text not null check (char_length(file_name) between 1 and 200),
  size_bytes bigint not null check (size_bytes > 0),
  uploaded_by uuid references public.profiles(id) on delete set null,
  uploaded_at timestamptz not null default now()
);

alter table public.chapter_source_documents enable row level security;

create policy "chapter sources: curriculum managers manage" on public.chapter_source_documents
  for all to authenticated
  using (public.has_role(array['admin','curriculum_approver']::public.app_role[]))
  with check (public.has_role(array['admin','curriculum_approver']::public.app_role[]));

revoke all on public.chapter_source_documents from anon;
grant select, insert, update, delete on public.chapter_source_documents to authenticated;
