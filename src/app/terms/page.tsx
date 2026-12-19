import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/legal/LegalPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms of use',
  description: `The terms that apply when you use ${SITE.brand} as a brand or a creator.`,
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      intro={
        <p>
          These terms are an agreement between you and {SITE.legalName} (“{SITE.brand}”, “we”), which operates the {SITE.brand} website. By creating an account or
          booking a service you accept them.
        </p>
      }
      art="proposal"
      path="/terms"
      summary={[
        'You must be 18 or older, and the details you give us must be true.',
        'Pay and communicate only through Influnza; deals taken off the platform are not allowed.',
        'Creators deliver original content and disclose paid partnerships as the law requires.',
        'Brands use delivered content only as described in their brief.',
      ]}
      sections={[
        {
          id: 'about',
          title: 'What Influnza is',
          body: (
            <>
              <p>
                {SITE.brand} is an online marketplace where businesses (“brands”) book Instagram creators (“creators”) for content such as Reels, Stories and posts.
                Creators set their own services and prices; brands choose whom to book or post a requirement for creators to apply to.
              </p>
              <p>
                We provide the platform, collect payments through our payment partner and pay creators for completed work. The content itself is created by
                independent creators, who are not our employees or agents.
              </p>
            </>
          ),
        },
        {
          id: 'accounts',
          title: 'Your account',
          body: (
            <ul>
              <li>You must be at least 18 and able to enter into a binding contract under Indian law.</li>
              <li>Give accurate information and keep it up to date. One person or business per account.</li>
              <li>Keep access to your phone and email secure; you are responsible for activity on your account.</li>
              <li>Creators must connect or verify the Instagram account they sell services for, and be approved by our team before they are listed.</li>
            </ul>
          ),
        },
        {
          id: 'bookings',
          title: 'Bookings, prices and payment',
          body: (
            <>
              <p>
                The price shown for a service or quote is the full price the brand pays. It is paid in two parts, a booking amount when ordering and the balance after
                the creator accepts, as set out in our <Link href="/refund-policy">refund policy</Link>. Payments are processed by Razorpay; we do not store card
                details.
              </p>
              <p>
                A booking becomes a contract between the brand and the creator once the creator accepts it (or, for campaign posts, once the brand hires the creator
                and pays). Deadlines and cancellations follow our <Link href="/delivery-policy">delivery policy</Link> and refund policy.
              </p>
            </>
          ),
        },
        {
          id: 'off-platform',
          title: 'Keep it on Influnza',
          body: (
            <p>
              To keep everyone protected, brands and creators must not exchange contact details to arrange or pay for work outside {SITE.brand}, for any booking or
              contact that started here. We may hide messages, close campaign posts or suspend accounts that try to.
            </p>
          ),
        },
        {
          id: 'creators',
          title: 'Creators’ responsibilities',
          body: (
            <ul>
              <li>Deliver original content that follows the brief, within the delivery time you set.</li>
              <li>Hold the rights to everything in your content, including music, footage and people who appear in it.</li>
              <li>
                Clearly label paid content as advertising (for example #ad or Instagram’s paid partnership label), as required by the ASCI guidelines for influencer
                advertising and consumer protection law.
              </li>
              <li>Keep posted content live for the period stated in the brief, or at least 30 days if none is stated.</li>
              <li>Provide correct bank details for payouts and handle your own taxes on what you earn.</li>
            </ul>
          ),
        },
        {
          id: 'brands',
          title: 'Brands’ responsibilities',
          body: (
            <ul>
              <li>Give a clear, lawful brief. Do not ask for misleading claims, or for content about prohibited products or services.</li>
              <li>Review drafts in time; drafts not reviewed within 72 hours are approved automatically.</li>
              <li>Pay the balance within 48 hours of acceptance, or the booking is cancelled under our refund policy.</li>
            </ul>
          ),
        },
        {
          id: 'content-rights',
          title: 'Rights in the content',
          body: (
            <p>
              Creators keep ownership of the content they make. Once an order is paid and completed, the brand may use the content for the purposes and period
              described in the brief. Any wider use (such as paid ads, other platforms or a longer period) needs the creator’s written agreement. Creators let us show
              their public profile, prices and ratings on {SITE.brand} to promote their services.
            </p>
          ),
        },
        {
          id: 'reviews-disputes',
          title: 'Ratings and disputes',
          body: (
            <p>
              Brands may rate completed orders honestly. We may hide reviews that are abusive, contain personal details or are unrelated to the order. If a booking goes
              wrong, either side can open a dispute from the order page; our team will review it and decide the outcome, including any refund. We act as a neutral
              platform and our decision on a dispute is final for the purposes of the platform.
            </p>
          ),
        },
        {
          id: 'prohibited',
          title: 'Things you must not do',
          body: (
            <ul>
              <li>Post or deliver content that is illegal, hateful, sexually explicit, defamatory or that infringes anyone’s rights.</li>
              <li>Use fake followers, engagement or reviews, or misrepresent your reach.</li>
              <li>Harass anyone, impersonate others, or attempt to access accounts or data that are not yours.</li>
              <li>Interfere with the platform, scrape it, or use it to send spam.</li>
            </ul>
          ),
        },
        {
          id: 'suspension',
          title: 'Suspension and closing accounts',
          body: (
            <p>
              We may suspend or close accounts that break these terms or put other users at risk, and hold payouts linked to a breach while we investigate. You can stop
              using {SITE.brand} at any time; orders already in progress must still be completed or cancelled under these terms.
            </p>
          ),
        },
        {
          id: 'liability',
          title: 'Our liability',
          body: (
            <p>
              We work hard to keep {SITE.brand} available and accurate, but provide it “as is”. We do not guarantee results such as reach, sales or engagement from any
              content. To the extent the law allows, our total liability for any claim relating to an order is limited to the amount paid to us for that order, and we
              are not liable for indirect or consequential losses.
            </p>
          ),
        },
        {
          id: 'law',
          title: 'Law and changes',
          body: (
            <p>
              These terms are governed by the laws of {SITE.jurisdiction}, and courts in India have jurisdiction. We may update these terms; we will show the date of
              the latest version above and tell you about important changes before they apply. Using {SITE.brand} after a change means you accept it.
            </p>
          ),
        },
      ]}
    />
  );
}
