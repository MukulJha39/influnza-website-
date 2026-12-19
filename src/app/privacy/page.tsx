import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/legal/LegalPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: `What personal data ${SITE.brand} collects, why, who it is shared with and how to exercise your rights.`,
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro={
        <p>
          {SITE.legalName} operates {SITE.brand}. This policy explains what personal data we collect, why we need it and the choices you have, in line with India’s
          Digital Personal Data Protection Act, 2023.
        </p>
      }
      art="badges"
      path="/privacy"
      summary={[
        'We collect only what we need to run bookings and payments.',
        'We never sell your data, and brands and creators never see each other’s phone or email.',
        'Card and UPI details are handled by Razorpay, not stored by us.',
        'You can ask to see, correct or delete your data at any time.',
      ]}
      sections={[
        {
          id: 'what-we-collect',
          title: 'What we collect',
          body: (
            <>
              <h3>From everyone</h3>
              <ul>
                <li>Your name, and the phone number or email address you sign in with.</li>
                <li>Orders, briefs, messages, drafts and ratings you create on {SITE.brand}.</li>
                <li>Basic technical data such as IP address, device and browser, used for security and to prevent abuse.</li>
              </ul>
              <h3>From creators</h3>
              <ul>
                <li>Profile details you add: bio, city, languages, niches and services.</li>
                <li>
                  Data from your Instagram professional account that you authorise through Meta: username, profile picture, follower count, recent posts and their
                  insights.
                </li>
                <li>Bank account details for payouts, which we store encrypted.</li>
              </ul>
              <h3>Payments</h3>
              <p>Payments are made through Razorpay. We receive payment references and status, never your full card, UPI or bank login details.</p>
            </>
          ),
        },
        {
          id: 'why',
          title: 'Why we use it',
          body: (
            <ul>
              <li>To create and secure your account, including sign-in codes by SMS or email.</li>
              <li>To list creators, verify their Instagram reach and show accurate statistics to brands.</li>
              <li>To process bookings, payments, refunds and creator payouts.</li>
              <li>To send notifications about your orders, campaign posts and account.</li>
              <li>To resolve disputes, prevent fraud and keep the platform safe.</li>
              <li>To meet legal, tax and accounting obligations.</li>
            </ul>
          ),
        },
        {
          id: 'sharing',
          title: 'Who we share it with',
          body: (
            <>
              <p>We never sell personal data. We share it only as needed to run {SITE.brand}:</p>
              <ul>
                <li>
                  <strong>Between brands and creators:</strong> the creator sees the brand’s name and brief; the brand sees the creator’s name, public profile and
                  Instagram handle. Phone numbers and email addresses are never shared between them.
                </li>
                <li>
                  <strong>Service providers</strong> who act on our instructions: Razorpay (payments), Meta (Instagram connection), Amazon Web Services (storage of
                  uploaded drafts and hosting) and our SMS and email providers.
                </li>
                <li>
                  <strong>Authorities</strong>, when the law requires it.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: 'retention',
          title: 'How long we keep it',
          body: (
            <p>
              We keep account data while your account is open. Order, payment and payout records are kept for as long as tax and accounting law requires (generally 8
              years). Notifications are deleted after 180 days. When you disconnect Instagram or ask Meta to delete your data, we remove what we fetched from Instagram.
            </p>
          ),
        },
        {
          id: 'security',
          title: 'Security',
          body: (
            <p>
              Data is sent over encrypted connections. Sensitive details such as Instagram access tokens and bank accounts are encrypted at rest, and access by our team
              is limited and logged. No system is perfectly secure; if a breach affects you, we will tell you and the authorities as the law requires.
            </p>
          ),
        },
        {
          id: 'cookies',
          title: 'Cookies',
          body: (
            <p>
              We use essential cookies to keep you signed in securely. We do not use advertising cookies. You can clear cookies in your browser at any time; you will
              then need to sign in again.
            </p>
          ),
        },
        {
          id: 'rights',
          title: 'Your rights',
          body: (
            <>
              <p>You can ask us to:</p>
              <ul>
                <li>Tell you what personal data we hold about you and how we use it.</li>
                <li>Correct or update inaccurate data (much of it you can edit yourself in your dashboard).</li>
                <li>Delete your data, except what we must keep by law or to settle open orders and disputes.</li>
                <li>Withdraw consent, for example by disconnecting Instagram.</li>
                <li>Nominate someone to exercise these rights on your behalf.</li>
              </ul>
              <p>
                Send your request from the <Link href="/contact">contact page</Link>. We reply within 30 days.
              </p>
            </>
          ),
        },
        {
          id: 'children',
          title: 'Children',
          body: <p>{SITE.brand} is only for people aged 18 and over. We do not knowingly collect data from children.</p>,
        },
        {
          id: 'grievance',
          title: 'Grievance Officer',
          body: (
            <p>
              If you have a concern about how we handle your data, contact our Grievance Officer through the <Link href="/contact">contact page</Link> (choose
              “Something else” and mention “Grievance”). We acknowledge complaints within 24 hours and resolve them within 15 days. If you are not satisfied, you may
              approach the Data Protection Board of India.
            </p>
          ),
        },
        {
          id: 'changes',
          title: 'Changes to this policy',
          body: <p>We will update the date above when this policy changes, and tell you about significant changes before they take effect.</p>,
        },
      ]}
    />
  );
}
