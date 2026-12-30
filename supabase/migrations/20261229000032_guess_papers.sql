-- Guess papers: ready-made "most expected" board papers an admin uploads from a file, which
-- learners sit in full (as a board-style paper) or practise one chapter at a time.
--
-- The content holds the answers and the marking steps, so learners never read this table: only the
-- server does, with the secret key. It hands out the questions, and a question's answer once the
-- learner asks for it (lib/papers/guess-server.ts).
--
-- Papers belong to a class and subject, not to one book in curriculum_versions: they stay when a
-- book is rebuilt, and their questions find their chapter by its title.
--
-- content jsonb: {"number": 1, "title": "Guess paper 1", "questions": [{"number": 1,
--   "chapter": "Life Processes", "kind": "mcq" | "assertion_reason" | "written" | "case", ...}]}
--   (see lib/papers/guess.ts)

create table public.guess_papers (
  id uuid primary key default gen_random_uuid(),
  grade text not null check (grade in ('9', '10')),
  subject text not null check (subject in ('maths', 'science')),
  number int not null check (number between 1 and 50),
  title text not null check (char_length(title) between 1 and 120),
  status text not null default 'draft' check (status in ('draft', 'published')),
  content jsonb not null check (coalesce(jsonb_typeof(content -> 'questions'), '') = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (grade, subject, number)
);

alter table public.guess_papers enable row level security;
revoke all on public.guess_papers from anon, authenticated;
grant select, insert, update, delete on public.guess_papers to service_role;
