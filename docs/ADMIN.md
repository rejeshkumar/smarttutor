# Curriculum admin

`/admin` lets an admin set up, for each class (6 to 12), its subjects, each subject's
chapters, the chapter's sections, and the lesson pages inside each section.

- A **subject** is one row in `curriculum_versions` (board, class, subject, textbook, version).
  New subjects start as **draft**. Set the subject to **Published** to show it to learners.
- Each **lesson page** also has its own status. Learners see a page only when both the page
  and its subject are published.
- Learners see only the subjects for the class set on their profile.
- Chapters, sections and pages that learners already have progress on can't be deleted.
  Retire the subject instead.
- A chapter's link (`/learn/<slug>`) is fixed when it is created, so renaming a chapter
  doesn't break saved progress.

## Who can open it

Accounts with the `admin` or `curriculum_approver` role. Every account starts as a
guardian, and nobody can change their own role from the app. To make an account an admin,
run this in the Supabase SQL editor (replace the email):

```sql
update public.profiles p
set role = 'admin'
from auth.users u
where u.id = p.id and u.email = 'you@example.com';
```

Sign out and back in, then open `/admin` (an **Admin** link also appears in the header of
the dashboard).

## Textbook PDFs

Each chapter page has a **Textbook PDF** box: upload the chapter's PDF (up to 50 MB),
open it, replace it, or remove it. The subject page shows which chapters have one.

- Files go to the private Supabase Storage bucket `textbooks`, under
  `chapters/<chapter id>/`. Storage policies let only `admin` and `curriculum_approver`
  read or write it. Learners never get the file.
- The browser uploads straight to Storage, because Vercel limits request bodies to about
  4.5 MB. The server then checks the file is there and records it in
  `chapter_source_documents`.
- One PDF per chapter. Uploading again replaces the old file and deletes it.
- PDFs are per chapter, not per subject, because NCERT publishes each chapter as its own
  PDF and later features (questions answered from the chapter) will work chapter by chapter.
