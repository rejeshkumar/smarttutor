import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalPage } from "@/components/legal/LegalPage";
import { legalContact } from "@/lib/legal/config";
import { PILOT_FREE, PLAN, rupees } from "@/lib/pricing/plan";

export const metadata: Metadata = {
  title: "Terms of Use · SmartTutor",
  description: "The rules for using SmartTutor, for parents and their children.",
};

// Draft for the pilot. A lawyer must review it before launch; flip LEGAL_REVIEWED in lib/legal/config.ts
// afterwards. The payment section must be finished before charging (refunds, GST, payment provider).
export default function TermsPage() {
  const { entity, email } = legalContact();
  return (
    <LegalPage title="Terms of Use">
      <p>
        These terms are an agreement between you, the parent or guardian who creates a SmartTutor account, and{" "}
        {entity}. By creating an account you accept them for yourself and for the children you add.
      </p>

      <section>
        <h2>Who can use SmartTutor</h2>
        <ul>
          <li>Accounts are created by a parent or legal guardian who is 18 or older and lives in India.</li>
          <li>Children in Classes 6 to 12 use SmartTutor through their parent&apos;s account or a login the parent creates.</li>
          <li>You are responsible for your children&apos;s use of SmartTutor and for keeping passwords private.</li>
        </ul>
      </section>

      <section>
        <h2>What SmartTutor is, and is not</h2>
        <ul>
          <li>
            SmartTutor helps students study the NCERT syllabus with lessons, practice, tests and an AI tutor. It is not
            affiliated with or endorsed by NCERT or CBSE.
          </li>
          <li>
            Lessons, answers and marks are prepared with the help of AI and checked by us, but they can contain mistakes.
            Marks are practice feedback, not an official or board result. Always follow your school and the textbook.
          </li>
          <li>We may change, add or remove features. We will tell you in advance about changes that affect paid plans.</li>
        </ul>
      </section>

      <section>
        <h2>Fair use</h2>
        <ul>
          <li>Use SmartTutor for your family&apos;s own learning, not to copy, resell or scrape its content.</li>
          <li>Don&apos;t post anything unlawful, hurtful or personal about other people in questions, names or answers.</li>
          <li>Friends and squads are for encouragement. Don&apos;t bully or pressure others.</li>
          <li>We may suspend an account that breaks these rules, after telling you why where we can.</li>
        </ul>
      </section>

      <section>
        <h2>Plans and payment</h2>
        <ul>
          {PILOT_FREE ? (
            <li>During the pilot, SmartTutor is free. We will tell you before any charge starts, and nothing is charged automatically.</li>
          ) : (
            <li>
              The family plan costs {rupees(PLAN.monthlyRupees)} a month including GST, after a {PLAN.trialDays}-day free
              trial. You can cancel at any time; access continues until the end of the paid month.
            </li>
          )}
          <li>Some features are free for everyone and some need the paid plan. The <Link href="/pricing" className="text-brand-700 underline">pricing page</Link> shows which.</li>
        </ul>
      </section>

      <section>
        <h2>Your content and our content</h2>
        <ul>
          <li>Your children&apos;s answers and questions stay yours. You let us use them only to run SmartTutor for you.</li>
          <li>SmartTutor&apos;s lessons, pictures, animations, design and software belong to us or our licensors.</li>
          <li>How we handle personal data is described in our <Link href="/privacy" className="text-brand-700 underline">Privacy Policy</Link>.</li>
        </ul>
      </section>

      <section>
        <h2>Closing your account</h2>
        <p>
          You can withdraw consent or ask us to delete your account at any time. We may close an account that breaks
          these terms. If we ever shut SmartTutor down, we will give at least 30 days&apos; notice.
        </p>
      </section>

      <section>
        <h2>Liability</h2>
        <p>
          We work hard to keep SmartTutor accurate and available, but provide it as it is. To the extent the law allows,
          we are not liable for indirect losses, and our total liability is limited to the amount you paid us in the 12
          months before the claim.
        </p>
      </section>

      <section>
        <h2>Law and contact</h2>
        <p>
          These terms are governed by the laws of India. For questions or complaints, <ContactLine email={email} />.
        </p>
      </section>
    </LegalPage>
  );
}
