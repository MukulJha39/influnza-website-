import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/legal/LegalPage';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Refunds & cancellations',
  description: `When bookings on ${SITE.brand} can be cancelled, what is refunded and how long refunds take.`,
};

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refunds & cancellations"
      intro={<p>Clear rules for every situation, so brands and creators always know where they stand. Refunds go back to the original payment method.</p>}
      art="money"
      path="/refund-policy"
      summary={[
        'If the creator declines or doesn’t accept within 48 hours, your booking amount is refunded in full.',
        'You can cancel for free any time before the creator accepts.',
        'If the creator misses their deadline, you can cancel and get back what you paid, less a service charge.',
        'Refunds reach your card, UPI or bank account in 5–7 working days.',
      ]}
      sections={[
        {
          id: 'how-payment-works',
          title: 'How paying for a booking works',
          body: (
            <>
              <p>
                Every booking on {SITE.brand} is paid in two parts, both through our payment partner Razorpay:
              </p>
              <ul>
                <li>
                  <strong>Booking amount</strong>, paid when you place the order. The exact amount is shown in your cart before you pay.
                </li>
                <li>
                  <strong>Balance</strong>, the rest of the price, paid within 48 hours after the creator accepts. Work starts only once the balance is paid.
                </li>
              </ul>
              <p>If the booking amount covers the whole price, there is no balance to pay.</p>
            </>
          ),
        },
        {
          id: 'refund-table',
          title: 'What is refunded, and when',
          body: (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">What happened</th>
                    <th scope="col">Refund to the brand</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>The brand cancels before the creator accepts</td>
                    <td>The full booking amount</td>
                  </tr>
                  <tr>
                    <td>The creator declines the booking before work starts</td>
                    <td>Everything paid</td>
                  </tr>
                  <tr>
                    <td>The creator does not accept within 48 hours (cancelled automatically)</td>
                    <td>The full booking amount</td>
                  </tr>
                  <tr>
                    <td>The creator accepts, but the brand cancels or does not pay the balance within 48 hours</td>
                    <td>No refund: the booking amount compensates the creator for holding the slot</td>
                  </tr>
                  <tr>
                    <td>The creator withdraws after the balance is paid, or misses the delivery or posting date and the brand cancels</td>
                    <td>Everything paid, less a service charge retained by {SITE.brand}</td>
                  </tr>
                  <tr>
                    <td>A dispute is resolved by our team</td>
                    <td>As decided by our team, from nothing up to everything paid</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ),
        },
        {
          id: 'after-draft',
          title: 'After the creator shares a draft',
          body: (
            <>
              <p>
                Once a draft is shared, the order can no longer be cancelled from your side. You can approve it or ask for changes, up to the number of revisions
                included in the service. If you do not respond within 72 hours, the draft is approved automatically.
              </p>
              <p>
                If something has gone wrong (for example the content does not match the brief), open a dispute from the order page. The order is paused while our
                team reviews both sides and decides to continue, complete or cancel it with a refund.
              </p>
            </>
          ),
        },
        {
          id: 'how-long',
          title: 'How long refunds take',
          body: (
            <>
              <p>
                We start refunds as soon as an order is cancelled. Razorpay returns the money to the card, UPI or bank account you paid with, usually within{' '}
                <strong>5–7 working days</strong>, depending on your bank. You can follow the status on the order page.
              </p>
              <p>If a balance payment reaches us after its order was already cancelled, we refund it in full automatically.</p>
            </>
          ),
        },
        {
          id: 'campaign-posts',
          title: 'Campaign posts',
          body: (
            <p>
              Posting a requirement is free. When you hire a creator from a post, you pay the booking amount and the order is treated as already accepted, so the 48-hour
              balance window and the rules above apply from that moment.
            </p>
          ),
        },
        {
          id: 'creators',
          title: 'For creators',
          body: (
            <p>
              Creators are paid the full price of a completed order by bank transfer to the account they add under Earnings. Orders that are cancelled, or that end in
              a dispute decided against the creator, are not paid out.
            </p>
          ),
        },
        {
          id: 'help',
          title: 'Need help with a refund?',
          body: (
            <p>
              Write to us from the <Link href="/contact">contact page</Link> and choose “Payments and refunds”. Include your order number (it starts with INF-) so we can
              find it quickly.
            </p>
          ),
        },
      ]}
    />
  );
}
