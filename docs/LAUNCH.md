# Launching SmartTutor for real families

The full checklist, with prices and the legal steps, is in the project's launch checklist doc.
This page covers the parts that live in the code and the dashboards: monitoring, backups and
the settings to change on launch day.

## 1. Plans

| Service  | Pilot   | Launch                         | Why |
| -------- | ------- | ------------------------------ | --- |
| Supabase | Free    | Pro                            | Free projects pause after a week idle and have no backups. |
| Vercel   | Hobby   | Pro                            | Hobby is non-commercial only; Pro keeps 1 day of logs (Hobby 1 hour). |
| Resend   | Free    | Pro once over ~100 families    | Free sends 100 emails a day; the weekly summary goes out in one morning. |
| Gemini   | Prepaid | Auto top-up or monthly budget  | Chat and test marking stop when credit runs out. |

## 2. Settings to add in Vercel (Production)

| Variable | Example | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.in` | Links in emails. Change when the domain moves. |
| `EMAIL_FROM` | `SmartTutor <hello@yourdomain.in>` | Must be on a domain verified in Resend. |
| `LEGAL_ENTITY_NAME` | `SmartTutor Learning LLP` | Named on /privacy and /terms. |
| `PRIVACY_CONTACT_EMAIL` | `privacy@yourdomain.in` | Grievance officer contact on /privacy and /terms. |
| `LEGAL_ENTITY_ADDRESS` | postal address | Optional, shown on /privacy. |
| `ERROR_ALERT_EMAIL` | `you@yourdomain.in` | Optional; who gets server error emails (default: admins). |
| `AI_ALERT_EMAIL` | `you@yourdomain.in` | Optional; who hears the AI is out of credit (default: admins). |

Vercel bakes these into the static /privacy and /terms pages, so redeploy after changing them.

After a lawyer has reviewed /privacy, /terms and the consent notice (`lib/parent/consent.ts`),
set `LEGAL_REVIEWED = true` in `lib/legal/config.ts` to remove the draft banner. If the consent
notice text changes, bump `CONSENT_NOTICE_VERSION` so parents consent to the new version.

The consent notice does not yet say that learner questions and test answers (including photos)
go to the AI provider. /privacy does. Add it to the notice when the lawyer reviews it.

## 3. Knowing when something breaks

- **Server errors** are written to Vercel's logs as one JSON line each (search
  `"type":"server_error"` in Vercel > Logs) and emailed to the admins at most once every
  15 minutes per server instance. This uses the existing Resend setup, so there is no new account.
  Learners see a friendly "Something went wrong, try again" page.
- **AI out of credit** is emailed separately at most once an hour (unchanged).
- **Site down:** `GET /api/health` returns `200 {"ok":true}` when the app can reach the database
  and `503` when it can't. Point a free uptime monitor (UptimeRobot, Better Stack) at it every
  5 minutes, with an SMS or app alert to your phone.
- **Longer logs:** Vercel Hobby keeps 1 hour of logs, Pro 1 day. For error history and grouping,
  Sentry's free Developer plan (5,000 errors, 1 user) can be added later; the `onRequestError`
  hook in `instrumentation.ts` is the place to call it.

## 4. Backups

**What Supabase Pro gives you:** a daily backup of the database, kept for 7 days, restorable
from **Database > Backups** in the dashboard. Point-in-Time Recovery (restore to any second)
is an add-on at about $100 a month for 7 days; not needed at launch.

**What it does not cover:** files in Storage (textbook PDFs in `textbooks`, test photos in
`exam-answers`). The textbook PDFs can be uploaded again from the NCERT zips; test photos are
practice material and are not backed up.

**A monthly copy you keep yourself** (in case the Supabase project itself is lost). On a
computer with the Supabase CLI and Docker:

```bash
# Connection string: Supabase > Project Settings > Database > Connection string (Session pooler).
supabase db dump --db-url "$DB_URL" -f roles.sql --role-only
supabase db dump --db-url "$DB_URL" -f schema.sql
supabase db dump --db-url "$DB_URL" -f data.sql --use-copy --data-only
```

The data file holds children's personal data. Keep it encrypted (for example in a password-
protected zip or an encrypted drive), never in the repository or email, and delete copies older
than 3 months.

**Test a restore once before launch:** create a temporary Supabase project, run the three
files in order with `psql`, open a few tables, then delete the project.

## 5. Launch day

1. Apply any pending migrations on live, then merge their pull requests (never the other way round).
2. Upgrade Supabase and Vercel, connect the domain, update `NEXT_PUBLIC_SITE_URL` and Supabase
   **Authentication > URL Configuration** (Site URL + `/auth/callback`).
3. Point Supabase **Authentication > SMTP** at Resend so sign-up emails come from your domain.
4. Redeploy, then check: sign up, confirm email, add a child, open a lesson, ask a question,
   `GET /api/health`, and that `/privacy` and `/terms` show your contact email.
5. Set `PILOT_FREE = false` in `lib/pricing/plan.ts` only when payments work.
