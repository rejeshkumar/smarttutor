-- "Ask about this page": a learner asks a question about the lesson page they are reading and
-- the AI explains, using that page.
--
-- Each question and its answer is kept, so parents and teachers can see what the child asked
-- (Row Level Security: whoever can read the student) and so the server can cap how many
-- questions a learner asks a day. Rows are written only by the server with the secret key
-- (service_role) after it checks, as the signed-in user, that they may learn as that student.

create table public.lesson_questions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  lesson_page_id uuid not null references public.lesson_pages(id) on delete cascade,
  question text not null check (char_length(question) between 1 and 500),
  answer text not null check (char_length(answer) between 1 and 4000),
  -- False when the AI judged the question not about schoolwork and only redirected the learner.
  on_topic boolean not null default true,
  created_at timestamptz not null default now()
);
create index lesson_questions_student_idx on public.lesson_questions(student_id, created_at desc);
create index lesson_questions_page_idx on public.lesson_questions(lesson_page_id);

alter table public.lesson_questions enable row level security;

create policy "lesson_questions: read accessible" on public.lesson_questions
  for select to authenticated using (public.can_read_student(student_id));

revoke all on public.lesson_questions from anon, authenticated;
grant select on public.lesson_questions to authenticated;
grant select, insert on public.lesson_questions to service_role;
