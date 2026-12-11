/**
 * The notice a parent reads before giving consent. Change CONSENT_NOTICE_VERSION whenever the
 * text changes in substance: consent is recorded against the version that was shown.
 *
 * This is a working draft for the pilot and has not been reviewed by a lawyer.
 */
export const CONSENT_NOTICE_VERSION = "2026-12-10.v2";

export const CONSENT_NOTICE: Array<{ heading: string; points: string[] }> = [
  {
    heading: "What we collect about your child",
    points: [
      "Their first name and class, which you enter, and if you choose to, the name of their school and your town or city.",
      "If you give them a login: a username and password that you choose. We do not ask for their email or phone number.",
      "What they do in lessons: which pages they open and finish, when, and how long they actively spend on each page.",
      "The town or city each sign-in comes from, as estimated by our website host from the internet connection. We do not keep the internet address itself.",
    ],
  },
  {
    heading: "Why we use it",
    points: [
      "To let your child continue where they left off.",
      "To show you their progress in the Parent view and, if you keep it on, in a weekly summary email to you.",
      "School and town are only counted, so we can see how many learners use SmartTutor in each place. We do not show them to other families or schools.",
      "Friends is off unless you switch it on in Parent settings. If you do, friends your child adds with their code see only their first name, class, level and weekly points.",
      "We do not show your child advertising, do not sell or share their data for marketing, and do not build a profile of them for anything other than their learning in SmartTutor.",
    ],
  },
  {
    heading: "Where it is kept",
    points: [
      "In our database in Mumbai, India (Supabase), and served by our website host (Vercel, India region). Weekly emails go through our email provider.",
    ],
  },
  {
    heading: "Your choices",
    points: [
      "You can see everything we track in the Parent view.",
      "You can withdraw consent at any time from the Parent view. Your children's own logins are then deleted at once, and no weekly emails are sent.",
      "To have your child's data corrected or deleted, or to complain, contact the SmartTutor team.",
    ],
  },
];
