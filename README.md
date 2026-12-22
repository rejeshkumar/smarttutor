# SmartTutor

AI-assisted virtual tutor for school students. The first module is CBSE/NCERT Grade 9 Science
(*Exploration*), Chapter 7 **Work, Energy, and Simple Machines**.

This repository currently covers **Sprint 0 (foundation)** and **Sprint 1 (learning)** from the
technical design handover:

- Guardian sign-up / sign-in (Supabase Auth, cookie-based SSR sessions)
- Family model: a guardian adds child profiles; children don't need their own login
- Versioned curriculum schema (versions → chapters → sections → lesson pages)
- Lesson player with practical examples, formulas, activities and key points
- Server-synced progress: resume the exact page on another device
- Row Level Security on every table, with a pgTAP test suite
- CI: lint, typecheck, unit tests, build, migrations and RLS tests

Not built yet (later sprints): quiz and revision, narration audio, grounded AI tutor, typed and
handwritten answer evaluation, teacher review, parent dashboard.

> **Content warning for developers:** the lesson text in `supabase/seed.sql` is original
> placeholder writing for local development. It is not NCERT copy and has not been reviewed.
> Real content must be authored and approved against the source chapter before publishing.

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript (strict) · Tailwind CSS 4 ·
Supabase (Postgres, Auth, RLS, pgvector) · Zod · Vitest · pgTAP

Note: Next.js 16 renamed `middleware.ts` to `proxy.ts`. Session refresh lives in `proxy.ts`.

## Getting started

Requirements: Node 22+, Docker.

```bash
npm install
npm run db:start          # local Supabase (database + auth)
npx supabase status       # copy the API URL and publishable key
cp .env.example .env.local  # paste the values in
npm run dev               # http://localhost:3000
```

Create a family account on `/login`, add a child, then open Chapter 7.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm test` | Unit tests (Vitest) |
| `npm run db:reset` | Re-apply migrations and seed |
| `npm run db:test` | RLS test suite (pgTAP) |
| `npm run db:types` | Regenerate `lib/supabase/database.types.ts` after a migration |

## Layout

```
app/
  login/                 sign in / create family account (server actions)
  dashboard/             Home: one next step and today's short list
  learn/                 Learn tab: chapters with progress
  practise/              Practise tab: revision, challenge, board-style papers, study plan
  me/                    Me tab: streak, level, friends, avatar, Tara's language, sounds
  learn/[chapterSlug]/   lesson player (resumes last page)
  api/me                 GET profile, linked students, entitlements
  api/curriculum         GET published curriculum tree
  api/chapters/[id]/lessons  GET lesson pages for a chapter
  api/progress           PUT upsert progress (idempotent)
components/lesson/       LessonPlayer, progress sync hook
lib/
  supabase/              server/browser clients, proxy session refresh, generated DB types
  api/errors.ts          { error: { code, message, requestId } } envelope
  curriculum/            repository (published content only)
  progress/resume.ts     resume-point and completion logic
  students/active.ts     accessible students + active learner selection
  validation/            Zod schemas
supabase/
  migrations/            versioned schema + RLS
  seed.sql               dev-only placeholder chapter content
  tests/rls.test.sql     pgTAP RLS tests
tests/unit/              Vitest unit tests
```

## Security model

- All reads and writes go through the user's own Supabase session, so RLS decides access.
  No service-role key is used by the app yet.
- Students see only themselves; guardians see linked children; teachers see only assigned
  students. Published curriculum is read-only for everyone except approvers.
- A guardian can record progress on behalf of a child **only** if the child has no login of their
  own. A child with their own account is never impersonated.
- Roles cannot be self-assigned; new sign-ups are guardians. Children are created through the
  `create_student()` function, which also writes an audit event.
- The API never trusts client-supplied chapter/section IDs (derived from the lesson page) and
  returns 404 rather than revealing whether another student exists.

## Deploying

See [docs/DEPLOY.md](docs/DEPLOY.md) (Vercel + Supabase, Mumbai region).

## Open decisions (from the handover, section 19)

Family-only vs school multi-tenant, launch languages, minimum age and consent workflow (India
DPDP legal review), web-first vs native apps, hosting region, and the academic owner who approves
content.
