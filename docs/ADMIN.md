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

## Drafting lessons with AI

Once a chapter has its textbook PDF, the chapter page shows **Draft lessons with AI**. Press
**Draft from PDF** and the app sends the PDF to the AI, which drafts:

- the chapter's sections (following the book's numbering, e.g. 7.1, 7.2) with book pages,
- 2 to 4 short lesson pages per section, written in its own words for the class's age,
- 10 to 15 multiple-choice quiz questions with answers and explanations.

It usually takes one to three minutes. Everything is saved as **Draft** and marked
**AI draft**, so learners see nothing until a person opens each page or question, checks it
against the book, edits it and sets it to **Published**. Drafting again adds more drafts; it
never changes or deletes existing content (a section number that already exists gets the new
pages added after its current ones).

Quiz questions are listed at the bottom of the chapter page. Learners can't see them yet: the
learner quiz is a later sprint and will use published questions only.

### Turning it on

AI drafting is off until the server has an AI key. In Vercel, open the project, then
**Settings → Environment Variables**, and add (for Production, and Preview if you like):

| Name | Value |
| --- | --- |
| `OPENAI_API_KEY` | Your OpenAI API key (from platform.openai.com → API keys) |
| `OPENAI_MODEL` | Optional. Defaults to `gpt-6.2-sol`. |
| `OPENAI_REASONING_EFFORT` | Optional. `low` (default), `medium`, `high`, or `none` for models without reasoning. |

Then redeploy (Deployments → ⋯ → Redeploy). Never put the key in a `NEXT_PUBLIC_` variable,
in the code, or in chat.

The AI provider sits behind one small interface (`lib/ai/types.ts`). To switch provider,
add an implementation next to `lib/ai/openai.ts`, list it in `lib/ai/provider.ts`, and set
`AI_PROVIDER` to its name. The teaching instructions and the draft format are shared
(`lib/ai/chapter-draft.ts`), so every provider drafts in the same style.

Each draft sends the whole chapter PDF to the provider once, so cost is roughly one long
request per press. The free Vercel plan allows a request up to 300 seconds; very long PDFs
(a whole book rather than one chapter) may time out.
