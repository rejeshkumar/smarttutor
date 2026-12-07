# Putting SmartTutor online

Hosting: **Vercel** (web app) + **Supabase** (database and sign-in), both on free plans,
both in **Mumbai**. About 20 minutes, one time.

> This is a pilot setup. The lesson content is placeholder text, and the consent and privacy
> workflow isn't built yet, so use test accounts only — no real children's data.

## 1. Create the Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Name: `smarttutor`. Region: **South Asia (Mumbai)**.
3. Generate a database password and save it in your password manager. You won't need to share it.
4. Wait for the project to finish setting up (about 2 minutes).

## 2. Let GitHub set up the database

GitHub Actions applies the database tables and privacy rules for you.

1. In Supabase, open **Project Settings → General** and copy the **Project ID** (the reference,
   20 lowercase letters).
2. Open [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens) →
   **Generate new token**, name it `github-smarttutor`, and copy it.
3. In GitHub, open the repo → **Settings → Secrets and variables → Actions → New repository secret**
   and add both:
   - `SUPABASE_PROJECT_REF`: the Project ID
   - `SUPABASE_ACCESS_TOKEN`: the token
4. Open **Actions → Deploy database → Run workflow**, tick **Also load placeholder lesson content**,
   and click **Run workflow**. It should go green in about a minute.

After this, any new database change merged to `main` is applied automatically.

## 3. Create the Vercel project

1. Go to [vercel.com/new](https://vercel.com/new), sign in with GitHub, and import
   `rejeshkumar/smarttutor`. Vercel detects Next.js; keep the defaults.
2. Before clicking **Deploy**, open **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL`: from Supabase **Project Settings → Data API** (Project URL),
     like `https://abcdefghijklmnopqrst.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: from Supabase **Project Settings → API Keys**, the
     **publishable** key (starts with `sb_publishable_`). Never use the secret key here.
3. Click **Deploy**. Note your site address, like `https://smarttutor-xyz.vercel.app`.

The app's server code runs in Mumbai (`vercel.json` sets region `bom1`).

## 4. Point Supabase sign-in at the site

In Supabase, open **Authentication → URL Configuration**:

- **Site URL**: your Vercel address, like `https://smarttutor-xyz.vercel.app`
- **Redirect URLs**: add `https://smarttutor-xyz.vercel.app/auth/callback`

Optional: in Vercel add `NEXT_PUBLIC_SITE_URL` with the same address and redeploy, so
confirmation emails always link to the main address rather than a preview address.

## 5. Try it

Open the site, create a family account, confirm your email, sign in, add a child and open
Chapter 7.

## Free-plan limits to know

- **Emails**: Supabase's built-in email sender is rate limited (a few confirmation emails per hour)
  and meant for testing. Before inviting families, connect an email provider under
  **Authentication → Emails → SMTP Settings**.
- **Email links and other browsers**: with Supabase's default email templates, a confirmation or
  password-reset link only signs someone in if they open it in the same browser they used on the
  site (for example, not from a phone's mail app after signing up on a laptop). The account is still
  confirmed, and the sign-in page says so. To make links work in any browser, change the link in the
  **Confirm signup** and **Reset password** templates to
  `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup` (use `type=recovery` for
  the reset template). `/auth/callback` accepts both kinds of link.
- **Pausing**: free Supabase projects pause after about a week with no activity. Restore from the
  dashboard with one click. Upgrade to Pro when real users start.
- **Commercial use**: Vercel's free Hobby plan is for non-commercial use. Move to Pro if you
  start charging.
