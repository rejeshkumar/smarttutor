-- Photos of handwritten answers in chapter tests.
--
-- Board exams are written by hand, so a learner may write a written answer on paper and add
-- photos of it (up to 3 per question) instead of, or as well as, typing. The AI reads the
-- handwriting when it marks the paper and saves what it read with the marks.
--
-- Photos live in a private Storage bucket. Only the server touches it, with the secret key
-- (service_role), after checking as the signed-in user that they may sit that paper; learners,
-- parents and teachers see photos through short-lived signed links.
--
-- exam_attempts.answer_photos: {"<written question id>": ["<storage path>", ...], ...}

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('exam-answers', 'exam-answers', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

alter table public.exam_attempts
  add column answer_photos jsonb not null default '{}'::jsonb
    check (jsonb_typeof(answer_photos) = 'object');

grant update (answer_photos) on public.exam_attempts to service_role;
