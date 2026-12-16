-- Practical Maths lessons: besides teaching pages, a section can have pages that solve problems.
--
-- * lesson_pages.kind says what a page is:
--     teaching        the explanation (every page before this migration)
--     worked_example  a problem solved step by step, each step with the reason for it
--     your_turn       a problem for the learner: pick the key step, hints, then compare working
--     mistake         a common mistake shown wrong, then right
--     practice        a few problems (easy to board-style) with answers and full working
-- * lesson_pages.problem holds the problem itself as data, never HTML. Its shape is validated by
--   the app (lib/lesson/practice.ts):
--     {"label", "problem", "steps": [{"label", "work", "why"}], "answer", "tip",
--      "ask", "options": [{"text", "correct", "feedback"}], "hints": [...],
--      "wrong", "because", "right", "rule",
--      "items": [{"level": "easy|medium|board", "question", "working", "answer"}]}
--   Teaching pages leave it null.
--
-- These are ordinary lesson pages: they sit in a section's sequence, count towards progress and
-- the quick check, and learners read them through the existing policies (published pages only).
-- AI writes them as drafts; nobody sees them until an admin publishes them.

alter table public.lesson_pages
  add column kind text not null default 'teaching'
    constraint lesson_pages_kind_check
    check (kind in ('teaching', 'worked_example', 'your_turn', 'mistake', 'practice')),
  add column problem jsonb
    constraint lesson_pages_problem_is_object check (problem is null or jsonb_typeof(problem) = 'object');
