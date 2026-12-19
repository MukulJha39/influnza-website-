'use client';

import Link from 'next/link';
import { buttonClass } from '@/components/ui';
import { useAuth } from '@/lib/auth-context';

/**
 * How booking works, under the services on a creator page: brands see the
 * payment and refund terms, visitors are asked to sign up, creators see their own page.
 */
export function BookingPanel({ creatorId }: { creatorId: string }) {
  const { status, user } = useAuth();

  if (status === 'loading') return <div className="glass mt-4 h-28 animate-pulse rounded-3xl" aria-hidden="true" />;

  if (user?.role === 'creator') {
    return user.id === creatorId ? (
      <div className="glass mt-4 rounded-3xl p-5 text-sm text-ink/75">
        <p className="font-semibold text-ink">This is your public profile.</p>
        <p className="mt-1">It is exactly what brands see.</p>
        <Link href="/dashboard/profile" className={buttonClass('soft', 'mt-3')}>
          Edit profile
        </Link>
      </div>
    ) : null;
  }

  if (user?.role === 'buyer') {
    return (
      <div className="glass mt-4 rounded-3xl p-5 text-sm text-ink/75">
        <p className="font-semibold text-ink">How booking works</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Add services to your cart and share a brief at checkout.</li>
          <li>Pay a small booking amount now with Razorpay; the rest is due once the creator accepts.</li>
          <li>The creator has 48 hours to accept, or your booking amount is refunded. Once they accept, you pay the rest.</li>
        </ul>
        <Link href="/cart" className={buttonClass('soft', 'mt-3 w-full')}>
          View cart
        </Link>
      </div>
    );
  }

  return (
    <div className="glass mt-4 rounded-3xl p-5 text-sm text-ink/75">
      <p className="font-semibold text-ink">Want to work with this creator?</p>
      <p className="mt-1">Create a free brand account to book these services and pay securely.</p>
      <Link href={`/signup?role=buyer&next=${encodeURIComponent(`/creators/${creatorId}`)}`} className={buttonClass('primary', 'mt-3 w-full')}>
        Sign up as a brand
      </Link>
    </div>
  );
}
