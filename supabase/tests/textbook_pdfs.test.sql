-- Chapter textbook PDFs: private bucket and metadata, admins only. Run with `npx supabase test db`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'admin@test.local', '{"display_name":"Admin"}', 'authenticated', 'authenticated'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'parent@test.local', '{"display_name":"Parent"}', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

create or replace function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

select is((select public from storage.buckets where id = 'textbooks'), false, 'textbooks bucket is private');
select is((select allowed_mime_types from storage.buckets where id = 'textbooks'), array['application/pdf'],
  'textbooks bucket accepts PDFs only');

-- Admin uploads and records a chapter PDF
select pg_temp.act_as('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
select lives_ok($$
  insert into storage.objects (bucket_id, name, owner_id)
  values ('textbooks', 'chapters/00000000-0000-4000-8000-000000000007/1-ch7.pdf', auth.uid()::text)
$$, 'admin can upload to textbooks');
select lives_ok($$
  insert into public.chapter_source_documents (chapter_id, storage_path, file_name, size_bytes, uploaded_by)
  values ('00000000-0000-4000-8000-000000000007',
          'chapters/00000000-0000-4000-8000-000000000007/1-ch7.pdf', 'ch7.pdf', 1000, auth.uid())
$$, 'admin records the chapter PDF');
select throws_ok($$
  update public.chapter_source_documents set storage_path = 'chapters/someone-else/1-x.pdf'
$$, '23514', null, 'PDF path must sit in its own chapter folder');
reset role;

-- Guardian can neither see nor add textbook files
select pg_temp.act_as('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
select is((select count(*)::int from storage.objects where bucket_id = 'textbooks'), 0, 'guardian cannot list textbook files');
select is((select count(*)::int from public.chapter_source_documents), 0, 'guardian cannot read PDF records');
select throws_ok($$
  insert into storage.objects (bucket_id, name, owner_id)
  values ('textbooks', 'chapters/00000000-0000-4000-8000-000000000007/2-x.pdf', auth.uid()::text)
$$, '42501', null, 'guardian cannot upload to textbooks');
select throws_ok($$
  insert into public.chapter_source_documents (chapter_id, storage_path, file_name, size_bytes)
  values ('00000000-0000-4000-8000-000000000007',
          'chapters/00000000-0000-4000-8000-000000000007/2-x.pdf', 'x.pdf', 1)
$$, '42501', null, 'guardian cannot record a PDF');
reset role;

select * from finish();
rollback;
