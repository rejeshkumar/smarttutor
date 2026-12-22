# Parent view, consent, child logins and weekly email

- **Parent view** (`/parent`): one child at a time (pills to switch). A one-line summary of the
  week with a 7-day strip, the chapters the child is working on, and one bar for the whole book
  with the full chapter list folded away. Child logins, weekly email and consent are on
  `/parent/settings`. Time is counted by the lesson player while the tab is
  visible and the child was active in the last 90 seconds (`/api/progress/time`).
- **Consent** (`/parent/consent`): the parent reads the notice in `lib/parent/consent.ts`, declares
  they are an adult parent or guardian and types their name. Each grant or withdrawal is kept in
  `consent_records`. Changing `CONSENT_NOTICE_VERSION` asks every parent to consent again.
  Withdrawing deletes the children's own logins and stops weekly emails.
- **Parent PIN** (optional, migration 0031): a 4-number PIN that locks `/parent`, its settings, the
  consent page and every parent-only action. `requireParentOpen()` in `lib/parent/gate.ts` checks it on
  the server. An unlock lasts 10 minutes after the last use, or until "Lock". Five wrong tries (PIN or
  password) lock both for 15 minutes. Setting, changing or removing the PIN needs the account
  password, which is also the way back in after forgetting it. The PIN keeps a child who shares the
  parent's sign-in out of the app's parent pages; it doesn't replace a login of the child's own.
- **Child logins**: after consent, the parent picks a username and password for a child. Children
  sign in on the normal sign-in page with their username. Behind the scenes each is an auth user
  `<username>@learners.smarttutor.invalid`, created with the Auth admin API and turned into the
  child's login by `link_learner_login()`. A parent can no longer learn as a child who has a login.
- **Weekly email**: Vercel Cron calls `/api/cron/weekly-summary` on Sundays at 02:30 UTC
  (08:00 India time) for families with consent and weekly email on.

## Setup on Vercel (Production)

| Variable | What |
| --- | --- |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → a **secret** key. Needed for child logins and email. |
| `RESEND_API_KEY` | From resend.com (free plan: 3,000 emails a month, 100 a day). |
| `EMAIL_FROM` | e.g. `SmartTutor <hello@yourdomain.in>`; the domain must be verified in Resend. |
| `CRON_SECRET` | Any long random string. Vercel sends it to the cron route; it also signs unsubscribe links. |
| `NEXT_PUBLIC_SITE_URL` | `https://smarttutor-seven.vercel.app` (used in email links). |

## Not done yet

- Consent is a signed self-declaration. Before real children use SmartTutor, have a lawyer review
  the notice, and decide whether to add stronger verification that the parent is an adult
  (e.g. DigiLocker), as the DPDP Rules describe.

## Friends, squads and weekly league

Off for every family until a parent switches it on in **Parent settings → Friends and weekly league** (needs parent
consent). "On, and I okay each new friend" makes new friends wait for the parent; "On" lets a friend's acceptance
be enough. Turning it off deletes the family's friendships, cheers and squad places.

- Learners add friends only with a private 6-letter code (10 wrong codes a day at most) and the friend accepts.
- Friends see a first name, class, level and weekly league points. No chat: four fixed cheers, one a day per friend.
- League points for a week (Monday to Sunday, India time) = XP earned that week + 10 per active day.
- Squads of up to 6 friends pick a goal of 3 to 7 active days a week; the squad streak counts weeks everyone met it.
  Names come from a fixed word list.
- Everything goes through security-definer functions in `20261211000027_friends_squads_league.sql`; learners cannot
  read the tables.
