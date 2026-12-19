'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Art, type ArtName } from '@/components/brand/Art';
import { CreatorAvatar } from '@/components/discovery/RemoteImage';
import { Avatar } from '@/components/SiteHeader';
import { Alert, Button, Spinner, buttonClass, cx } from '@/components/ui';
import { ApiError, ordersApi, type OrderList, type OrderSummary } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatPaise } from '@/lib/money';
import { ORDER_TABS, countFor, currentDeadline, formatDate, relativeTime } from '@/lib/orders';
import { StatusPill } from './StatusPill';

export function OrdersList() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = ORDER_TABS.some((t) => t.key === searchParams.get('status')) ? searchParams.get('status')! : 'active';
  const placed = searchParams.get('placed');
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [result, setResult] = useState<{ key: string; list?: OrderList; error?: string } | null>(null);
  const key = `${tab}:${page}`;

  useEffect(() => {
    let cancelled = false;
    ordersApi.list({ status: tab, page }).then(
      (list) => !cancelled && setResult({ key, list }),
      (err: ApiError) => !cancelled && setResult({ key, error: err.message }),
    );
    return () => {
      cancelled = true;
    };
  }, [tab, page, key]);

  if (!user) return null;
  const viewer = user.role === 'creator' ? 'creator' : 'buyer';
  const current = result?.key === key ? result : null;
  const list = current?.list ?? null;
  const error = current?.error;

  const go = (next: { status?: string; page?: number }) => {
    const params = new URLSearchParams();
    const status = next.status ?? tab;
    if (status !== 'active') params.set('status', status);
    if (next.page && next.page > 1) params.set('page', String(next.page));
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8">
      <Link href="/dashboard" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
        ← Dashboard
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-ink">{viewer === 'creator' ? 'Bookings' : 'My orders'}</h1>
      <p className="mt-1 text-ink/65">
        {viewer === 'creator'
          ? 'Brands that booked you. Accept new bookings within 48 hours, then share your draft before the due date.'
          : 'Track each creator from acceptance to the live post. Review drafts within 72 hours or they are approved automatically.'}
      </p>

      {placed && (
        <div className="mt-5">
          <Alert tone="success">
            Booking amount received. Each creator has 48 hours to accept; once they do, pay the balance within 48 hours to start the work.
          </Alert>
        </div>
      )}

      <div role="tablist" aria-label="Order status" className="mt-6 flex gap-2 overflow-x-auto">
        {ORDER_TABS.map((t) => {
          const count = list ? countFor(list.counts, t.key) : null;
          const selected = t.key === tab;
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={selected}
              onClick={() => go({ status: t.key, page: 1 })}
              className={cx(
                'shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition',
                selected ? 'bg-linear-to-r from-brand-600 to-brand-500 text-white ring-transparent' : 'bg-white/80 text-ink/75 ring-brand-100 hover:bg-white',
              )}
            >
              {t.label}
              {count !== null && <span className={cx('ml-1.5', selected ? 'text-white/80' : 'text-ink/45')}>{count}</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {error ? (
          <Alert>{error}</Alert>
        ) : !list ? (
          <div className="flex justify-center py-16 text-brand-600">
            <Spinner />
          </div>
        ) : list.data.length === 0 ? (
          <EmptyState tab={tab} viewer={viewer} />
        ) : (
          <>
            <ul className="space-y-3">
              {list.data.map((order) => (
                <OrderRow key={order.id} order={order} viewer={viewer} />
              ))}
            </ul>
            {list.pagination.totalPages > 1 && (
              <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Pages">
                <Button variant="soft" disabled={page <= 1} onClick={() => go({ page: page - 1 })}>
                  Previous
                </Button>
                <span className="text-sm text-ink/65">
                  Page {list.pagination.page} of {list.pagination.totalPages}
                </span>
                <Button variant="soft" disabled={page >= list.pagination.totalPages} onClick={() => go({ page: page + 1 })}>
                  Next
                </Button>
              </nav>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function OrderRow({ order, viewer }: { order: OrderSummary; viewer: 'buyer' | 'creator' }) {
  const deadline = currentDeadline(order, viewer);
  const counterpart = viewer === 'buyer' ? order.creator : order.buyer;
  const amount = viewer === 'creator' ? order.earningsPaise : order.totalPaise;
  return (
    <li>
      <Link
        href={`/dashboard/orders/${order.id}`}
        className="glass flex items-center gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60"
      >
        {viewer === 'buyer' ? (
          <CreatorAvatar name={order.creator.name} src={order.creator.profilePictureUrl} size="h-12 w-12" />
        ) : (
          <Avatar name={order.buyer?.name ?? 'Brand'} size="h-12 w-12" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-bold text-ink">{order.service.title}</p>
            <StatusPill status={order.status} late={order.late} disputed={order.disputeStatus === 'open'} />
          </div>
          <p className="mt-0.5 truncate text-sm text-ink/65">
            {counterpart?.name ?? ''} · {order.number} · {formatDate(order.createdAt)}
          </p>
          {deadline && (
            <p className={cx('mt-1 text-xs font-semibold', order.late ? 'text-rose-600' : 'text-ink/60')}>
              {deadline.label} {formatDate(deadline.at)} ({relativeTime(deadline.at)})
            </p>
          )}
        </div>
        {amount !== undefined && (
          <div className="shrink-0 text-right">
            <p className="font-extrabold text-ink">{formatPaise(amount)}</p>
            <p className="text-xs text-ink/50">{viewer === 'creator' ? 'You earn' : 'Paid'}</p>
          </div>
        )}
      </Link>
    </li>
  );
}

/** One picture and message per tab, matched to what is (not) in it. */
function emptyCopy(tab: string, viewer: 'buyer' | 'creator'): { art: ArtName; title: string; text: string } {
  const noun = viewer === 'creator' ? 'bookings' : 'orders';
  if (tab === 'completed') {
    return {
      art: 'boyCelebrate',
      title: `No completed ${noun} yet`,
      text:
        viewer === 'creator'
          ? 'Once a brand approves your work it lands here, along with your payout.'
          : 'Once you approve a creator’s post it lands here, ready for a rating.',
    };
  }
  if (tab === 'cancelled') {
    return {
      art: 'hearts',
      title: `No cancelled ${noun}`,
      text: 'Nothing has been cancelled. Cancelled orders and their refunds will show here.',
    };
  }
  return viewer === 'creator'
    ? {
        art: 'bookingsCalendar',
        title: 'No active bookings yet',
        text: 'Brands find you through your public profile and service menu. Keep it up to date to get booked.',
      }
    : {
        art: 'proposal',
        title: 'No active orders yet',
        text: 'Book creators from their profiles and track every step here.',
      };
}

function EmptyState({ tab, viewer }: { tab: string; viewer: 'buyer' | 'creator' }) {
  const { art, title, text } = emptyCopy(tab, viewer);
  return (
    <div className="glass flex flex-col items-center rounded-[28px] px-6 py-12 text-center">
      <Art key={art} name={art} float className="anim-pop w-56 sm:w-64" sizes="256px" />
      <h2 className="mt-5 text-xl font-extrabold text-ink">{title}</h2>
      <p className="mt-1 max-w-md text-ink/70">{text}</p>
      {tab === 'active' && (
        <Link href={viewer === 'creator' ? '/dashboard/services' : '/creators'} className={buttonClass('primary', 'mt-5')}>
          {viewer === 'creator' ? 'Review your services' : 'Find creators'}
        </Link>
      )}
    </div>
  );
}
