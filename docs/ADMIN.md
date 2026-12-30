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

### Pictures: icons, diagrams and animations

Each lesson page can have a picture, shown below its teaching text:

- **Icon**: one emoji next to the page title.
- **Diagram**: a simple picture the app draws in its own style: steps (a process in order), cycle (a
  process that repeats), compare (two columns), facts (separate ideas) or labels (parts of one thing).
  It is stored as data, not as an image, so it always matches the app and can be edited as JSON on the
  page's edit screen.
- **Animation**: one of the app's 70 own animations (for example distillation, filtration, osmosis,
  mitosis, pollination, friction, levers, pulleys, Bohr model, ionic bonding, sound waves, echo/SONAR
  and the water cycle; the full list is `ANIMATIONS` in `lib/lesson/visual.ts`). Steps and cycle
  diagrams also play through their steps. Add more by writing a component in `components/lesson/animations/` and listing it in `ANIMATIONS` in
  `lib/lesson/visual.ts`.

**Find animations with AI** on a chapter page gives pages that have no animation one of the built-in
animations where it fits (from the page text only, so it's quick); icons, diagrams and text are kept.

New AI drafts include pictures. For chapters drafted earlier, use **Add diagrams with AI** on the
chapter page, or **Add diagrams to all chapters** on the subject page. Only pages without a picture get
one; text and publish status are left alone, so check the new pictures on pages that are already
published. Pages with a picture show 📊 in the chapter's list.

### Worked examples and practice (Maths)

Maths sections can have problem pages besides their teaching pages, so learners see problems solved
and then solve some themselves:

- **Worked example**: a problem solved one step at a time; each step shows the working and *why*.
  Learners tap **Next step** (or **Show all**).
- **Your turn**: a problem to solve on paper, a choice of the key step (wrong options say what went
  wrong), up to 3 hints, then the full working to compare.
- **Common mistake**: the wrong working, why it's wrong, the right working and a rule to remember.
- **Practice**: a few problems (easy, medium, board-style) with answers and full working; learners
  mark themselves.

**Add worked examples with AI** on a Maths chapter page (or **Add worked examples to all chapters** on
the subject page) writes, for each section that has none yet, two worked examples, a your-turn
problem, a common mistake and a practice set of three, from the textbook PDF and the section's
teaching pages. They are added as **drafts** after the section's teaching pages, so learners see
nothing until you check them against the book and publish the chapter. Check the answers: the AI is
told to check them, but a person must.

To edit one, open the page: pick its **Page type**, and write the problem in the **Problem** box as
`Key: value` lines (for example `Problem:`, `Step:`, `Work:`, `Why:`, `Answer:`); the editor lists
the keys for each type and shows a preview you can try. To have a section's problems written again,
delete its problem pages and press the button again.

### Summary sheets

Each chapter can have a one-page **summary sheet** for quick revision: numbered, colour-coded panels
with short points (key words in bold), a small diagram, a key formula or a table, a formula card and
a strip of exam traps. Learners open it from **Summary sheet** in the chapter's contents, tap a panel
to go to its lesson, play the chapter's animations in place, and use **Print or save as PDF** (it
prints on one landscape A4 page where it fits).

**Make summary sheet with AI** on a chapter page (or **Make summary sheets for all chapters** on the
subject page) writes the sheet from the chapter's lesson pages, not the PDF, so it matches what
learners were taught. It is saved as a **draft**. Open **Review, edit and publish** to see a preview,
edit any panel (one point per line, `**double stars**` for bold, tables as `a | b | c` lines), and
**Publish the sheet**. **Write it again with AI** replaces the sheet, your edits included, and puts it
back to draft. Chapters that already have a sheet are skipped by the all-chapters button.

### Turning it on

AI drafting is off until the server has an AI key. Google Gemini is the default because it has
a free tier.

1. Get a free Gemini API key: sign in at [aistudio.google.com](https://aistudio.google.com) with a
   Google account, open **Get API key**, and create a key (it can create a Google Cloud project
   for you). No billing is needed for the free tier.
2. In Vercel, open the project, then **Settings → Environment Variables**, and add (for
   Production, and Preview if you like):

| Name | Value |
| --- | --- |
| `GEMINI_API_KEY` | Your Gemini API key |
| `GEMINI_MODEL` | Optional. Defaults to `gemini-3.8-flash`. |

3. Redeploy (Deployments → ⋯ → Redeploy). Never put the key in a `NEXT_PUBLIC_` variable, in
   the code, or in chat.

Free-tier notes: Google limits requests per minute and per day for each project (see your
limits in AI Studio), and on the free tier Google may use what you send, here the textbook
PDF, to improve its products, including review by people. Only the chapter PDF and chapter
details are sent, never learner data. Turning on billing in AI Studio lifts the limits and
stops that use.

**Claude instead:** create a key at [console.anthropic.com](https://console.anthropic.com)
(add credit under Billing, then API keys) and set `ANTHROPIC_API_KEY`. Optional:
`ANTHROPIC_MODEL` (default `claude-opus-5-5`; `claude-sonnet-5-5` costs about half as much) and
`ANTHROPIC_EFFORT` (`low`, `medium` default, `high`, `xhigh`, `max`).

**OpenAI instead:** set `OPENAI_API_KEY` (optionally `OPENAI_MODEL`, `OPENAI_REASONING_EFFORT`).

With more than one key set, Gemini is used first, then Claude, then OpenAI, unless
`AI_PROVIDER` is `gemini`, `anthropic` or `openai`.

The AI provider sits behind one small interface (`lib/ai/types.ts`). To add another, put an
implementation next to `lib/ai/gemini.ts`, list it in `lib/ai/provider.ts`, and set
`AI_PROVIDER` to its name. The teaching instructions and the draft format are shared
(`lib/ai/chapter-draft.ts`), so every provider drafts in the same style.

Each draft sends the whole chapter PDF to the AI once, so cost is roughly one long request per
press. Gemini accepts PDFs up to 50 MB and 1,000 pages; Claude up to 32 MB and 600 pages. The free Vercel plan allows a request up to 300 seconds; very long PDFs
(a whole book rather than one chapter) may time out.

## Students and nudges

Admin > Students (`/admin/students`) lists every learner. It opens on the ones who need a nudge:

- **Inactive**: no learning for 7 days.
- **Stuck**: still opening pages, but no page finished for 7 days (counted from the first visit if none was ever finished).
- **Never started**: joined 3 or more days ago and never opened a lesson.

Click a name for their week, progress per subject and past nudges (with the day they came back, if they did).

**Nudge** sends an email to the parent (the family owner's address; children's logins have made-up addresses), a note at the top of the learner's dashboard, or both. The note shows for up to 14 days, until the learner opens a lesson. Rules, enforced by `record_student_nudge()` in the database:

- Only the `admin` role (not curriculum approvers) can see students or send nudges.
- Only families that gave parent consent can be nudged.
- At most one nudge per learner every 3 days (a failed email with no note doesn't count).
- Every email has a "Stop these reminders" link (`families.nudge_email`); after that, only in-app notes can be sent.

The email needs `SUPABASE_SECRET_KEY`, `RESEND_API_KEY` and `EMAIL_FROM`, the same as the weekly summary.

## Usage

Admin > Usage (`/admin/usage`) shows how the app is used, for the `admin` role only:

- All time: parent accounts (including staff), learners, pages finished and learning time, parent consent.
- Active: learners who learned today, in the last 7 and 30 days, and accounts signed in in the last 7 days.
- Day by day for 7, 30 or 90 days (India time), each compared with the period before: sign-ups, logins,
  active learners, learning time, pages finished and quick checks passed, plus a table of the numbers.

The numbers come from `admin_usage()` (migration 0012), which refuses anyone who is not an admin and
returns counts only. Live Supabase doesn't keep the Auth audit log in the database, so migration 0013
counts sign-ins itself: a trigger on `auth.sessions` copies each new sign-in (user and time) into
`public.sign_in_events`. Counting starts from the oldest session open when 0013 was applied.

## Past board exam papers

Subject page → **Past board exam papers** (`/admin/subjects/<id>/board-papers`).

1. Download a year's zip for the subject from CBSE's [question papers page](https://www.cbse.gov.in/cbsenew/question-paper.html) and the same year's zip from the [marking schemes page](https://www.cbse.gov.in/cbsenew/marking-scheme.html). Class 10 Maths: Mathematics Standard. Our servers can't download from cbse.gov.in, so this is done in a browser.
2. Set the year, choose both zips. The page finds the English sets (other languages and papers for visually impaired candidates are skipped), ticks the first set of each region, and pairs each set with its region's marking scheme.
3. **Read with AI** splits each paper into questions with the marking-scheme answer and matches each to a chapter and section. Everything is a draft.
4. Review on **Board exam questions**, then publish. Learners see published questions at the end of their section and under "Past board questions" in the chapter contents, with the year, marks and a CBSE credit. Repeats (same question in several sets or years) show once, with every year.
5. Chapters without sections get chapter-level matches. Once a chapter is drafted, **Match to sections** places those questions (questions already in a section are left alone).

## Guess papers (most expected questions)

Admin → **Guess papers** (`/admin/guess-papers`, migration 0032). Ready-made 80-mark papers that learners
of the class find on Board-style papers. They sit a paper in full, marked at home step by step like papers
from the question bank, or practise its questions chapter by chapter. No AI credits are used unless
someone asks for AI marking.

- Upload the papers as one `.json` file. The whole file is checked first (marks, marking steps, chapter
  names, figures) and nothing is saved if anything is wrong. The format is in `lib/papers/guess.ts`; tables and
  diagrams inside text are described in `lib/papers/rich-text.ts`.
- New papers are drafts. Publish them one by one or all together; **Hide** takes a paper back.
- Uploading a paper with the same number replaces it. Papers learners have already sat keep their own copy.
- The questions and answers live only in the database. **Never commit a papers file: this repository is
  public.** Only the server reads the table; learners get an answer once they ask for it.
