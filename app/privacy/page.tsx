import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalPage } from "@/components/legal/LegalPage";
import { legalContact } from "@/lib/legal/config";

export const metadata: Metadata = {
  title: "Privacy Policy · SmartTutor",
  description: "What SmartTutor collects about parents and children, why, where it is kept and your choices.",
};

// Draft for the pilot. A lawyer must review it with the consent notice (lib/parent/consent.ts) before
// launch; flip LEGAL_REVIEWED in lib/legal/config.ts afterwards.
export default function PrivacyPage() {
  const { entity, email, address } = legalContact();
  return (
    <LegalPage title="Privacy Policy">
      <p>
        SmartTutor is a study app for school students in India, run by {entity}. Parents and guardians create the
        account and add their children. This policy explains what we collect, why, who helps us run the service, and
        what you can do about it. It follows India&apos;s Digital Personal Data Protection Act, 2023 (the DPDP Act) and
        its Rules.
      </p>

      <section>
        <h2>Children come first</h2>
        <ul>
          <li>A child&apos;s data is handled only after their parent or guardian gives consent in the Parent view.</li>
          <li>We do not show children advertising, track them across other websites, or sell or share their data.</li>
          <li>We do not build a profile of a child for anything other than their own learning in SmartTutor.</li>
          <li>We do not ask a child for their email address or phone number.</li>
        </ul>
      </section>

      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>About the parent:</strong> your name, email address and password (stored only as a secure hash by
            our sign-in provider), your consent record, your choices in Parent settings, and whether your family is on a
            paid plan.
          </li>
          <li>
            <strong>About each child:</strong> first name and class, and if you choose to, their school and your town or
            city. If you give them their own login, a username and password that you choose.
          </li>
          <li>
            <strong>Learning activity:</strong> lessons opened and finished, time spent, quick check and test answers and
            scores, revision, streaks, points and badges, and the avatar and colours they pick.
          </li>
          <li>
            <strong>Questions and test answers:</strong> questions your child asks the tutor about a lesson, and written
            test answers, including photos of handwritten answers if they take them.
          </li>
          <li>
            <strong>Friends:</strong> only if you switch Friends on, the friends and squads your child joins.
          </li>
          <li>
            <strong>Sign-ins:</strong> when each account signs in and the approximate town or city, estimated by our
            website host from the connection. We do not keep the internet address itself.
          </li>
        </ul>
      </section>

      <section>
        <h2>Why we use it</h2>
        <ul>
          <li>To run the lessons, practice, tests and revision, and to let your child continue where they left off.</li>
          <li>To mark written answers and answer your child&apos;s questions using an AI tutor (see below).</li>
          <li>To show you progress in the Parent view and, if you keep it on, in a weekly email.</li>
          <li>To keep accounts secure, fix problems, and count how many learners use SmartTutor in each town or school.</li>
          <li>To manage your plan and, once we start charging, your payments.</li>
        </ul>
      </section>

      <section>
        <h2>The AI tutor</h2>
        <ul>
          <li>
            When your child asks a question or submits a written test answer, the question or answer (and any photo of
            it) is sent to our AI provider, currently Google Gemini, so it can reply or give marks. We send the lesson
            text and the answer, not your child&apos;s name or your email.
          </li>
          <li>
            We use the AI provider&apos;s paid service, whose terms say it does not use this content to train its models.
          </li>
          <li>AI marks and answers can be wrong. Treat them as practice feedback, not an official result.</li>
        </ul>
      </section>

      <section>
        <h2>Who helps us run SmartTutor</h2>
        <p>These companies process data only on our instructions, to provide their service to us:</p>
        <ul>
          <li>Supabase: our database, file storage and sign-in. Data is stored in Mumbai, India.</li>
          <li>Vercel: hosts the website. Our server code runs in Mumbai, India.</li>
          <li>Google (Gemini): the AI tutor and marking, as described above. It may process data outside India.</li>
          <li>Resend: sends sign-in and weekly summary emails to parents. It may process email addresses outside India.</li>
        </ul>
        <p>We will update this list before adding a new provider, such as a payment company.</p>
      </section>

      <section>
        <h2>How long we keep it</h2>
        <ul>
          <li>We keep your family&apos;s data while your account is open.</li>
          <li>
            If you withdraw consent, your children&apos;s own logins are deleted at once and weekly emails stop. If you ask
            us to delete your account, we delete your family&apos;s data within 30 days, except what the law requires us
            to keep (such as payment records).
          </li>
          <li>Backups are overwritten on a rolling basis, within about 7 days.</li>
          <li>If an account is unused for 3 years, we may delete it after warning you by email.</li>
        </ul>
      </section>

      <section>
        <h2>Your rights</h2>
        <ul>
          <li>See what we track about your children in the Parent view.</li>
          <li>Ask for a summary of the data we hold, or ask us to correct or delete it.</li>
          <li>Withdraw consent at any time from the Parent view. This is as easy as giving it.</li>
          <li>Name someone to act for you if you die or cannot act yourself.</li>
          <li>
            Complain to our grievance officer (below). If you are not satisfied with our answer, you can complain to
            the Data Protection Board of India.
          </li>
        </ul>
      </section>

      <section>
        <h2>Security</h2>
        <p>
          Data is encrypted in transit and at rest. Each family can see only its own data, enforced by the database
          itself. Staff access is limited to what is needed to run and support the service. If a breach affects your
          data, we will tell you and the Data Protection Board as the law requires.
        </p>
      </section>

      <section>
        <h2>Contact and grievance officer</h2>
        <p>
          For any question, request or complaint about your data, <ContactLine email={email} />. We reply within 7 days
          and resolve complaints within 30 days.
          {address && <> Postal address: {address}.</>}
        </p>
        <p>
          See also our <Link href="/terms" className="text-brand-700 underline">Terms of Use</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
