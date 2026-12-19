import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/legal/LegalPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Delivery policy',
  description: `How content booked on ${SITE.brand} is delivered, and the timelines that apply.`,
};

export default function DeliveryPolicyPage() {
  return (
    <LegalPage
      title="Delivery policy"
      intro={<p>{SITE.brand} sells digital services. Nothing is shipped: content is delivered online, in your dashboard and on Instagram.</p>}
      art="videoCreation"
      path="/delivery-policy"
      summary={[
        'No physical products are shipped, so there are no shipping charges.',
        'Drafts arrive in your dashboard as files or links.',
        'Delivery time is set by each creator and shown before you book.',
        'The clock starts when the balance is paid.',
      ]}
      sections={[
        {
          id: 'what-is-delivered',
          title: 'What is delivered',
          body: (
            <p>
              Creators deliver the content described in the service you booked, such as an Instagram Reel, Story or post. Where the service includes posting, the
              creator also publishes the approved content on their Instagram account and shares the live link.
            </p>
          ),
        },
        {
          id: 'how',
          title: 'How delivery works',
          body: (
            <ul>
              <li>The creator shares a draft on the order page, as an uploaded video or image, or a link (for example Google Drive).</li>
              <li>You approve it or request changes, up to the number of revisions included.</li>
              <li>For services that include posting, the creator posts it and shares the Instagram link; the order is then complete.</li>
              <li>You are notified in the app, and by email or SMS where available, at every step.</li>
            </ul>
          ),
        },
        {
          id: 'timelines',
          title: 'Timelines',
          body: (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Step</th>
                    <th scope="col">Time allowed</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Creator accepts the booking</td>
                    <td>48 hours from payment</td>
                  </tr>
                  <tr>
                    <td>Brand pays the balance</td>
                    <td>48 hours from acceptance</td>
                  </tr>
                  <tr>
                    <td>Creator shares the first draft</td>
                    <td>The delivery time shown on the service, counted from when the balance is paid</td>
                  </tr>
                  <tr>
                    <td>Brand reviews a draft</td>
                    <td>72 hours, after which it is approved automatically</td>
                  </tr>
                  <tr>
                    <td>Creator shares a revised draft</td>
                    <td>At least 72 hours from the request</td>
                  </tr>
                  <tr>
                    <td>Creator posts approved content (if included)</td>
                    <td>72 hours from approval</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ),
        },
        {
          id: 'late',
          title: 'If delivery is late',
          body: (
            <p>
              If a creator misses the delivery or posting date, you can cancel the order from its page and receive a refund as set out in our{' '}
              <Link href="/refund-policy">refund policy</Link>, or keep waiting if you prefer.
            </p>
          ),
        },
        {
          id: 'shipping',
          title: 'Physical products',
          body: (
            <p>
              {SITE.brand} does not ship goods. If your brief needs the creator to use your product, say so in the brief and{' '}
              <Link href="/contact">contact us</Link> to arrange it before you book, and allow time for it when you choose the deadline.
            </p>
          ),
        },
      ]}
    />
  );
}
