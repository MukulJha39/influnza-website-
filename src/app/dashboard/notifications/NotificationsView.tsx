'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Alert, Button, Spinner, cx } from '@/components/ui';
import { ApiError, notificationsApi, type NotificationPage } from '@/lib/api';
import { formatDateTime } from '@/lib/orders';

export function NotificationsView() {
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [result, setResult] = useState<NotificationPage | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    notificationsApi.list({ page, unread: unreadOnly }).then(
      (r) => !cancelled && setResult(r),
      (err: ApiError) => !cancelled && setError(err.message),
    );
    return () => {
      cancelled = true;
    };
  }, [page, unreadOnly]);

  async function readAll() {
    await notificationsApi.readAll();
    setResult((r) => (r ? { ...r, unreadCount: 0, data: unreadOnly ? [] : r.data.map((n) => ({ ...n, read: true })) } : r));
  }

  function markRead(id: string) {
    notificationsApi.read(id).catch(() => {});
    setResult((r) => (r ? { ...r, unreadCount: Math.max(0, r.unreadCount - 1), data: r.data.map((n) => (n.id === id ? { ...n, read: true } : n)) } : r));
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-8">
      <Link href="/dashboard" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
        ← Dashboard
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Notifications</h1>
          <p className="mt-1 text-ink/65">Updates on your orders, payments and disputes. We also send the important ones by SMS or email.</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="soft"
            onClick={() => {
              setUnreadOnly((v) => !v);
              setPage(1);
              setResult(null);
            }}
          >
            {unreadOnly ? 'Show all' : 'Unread only'}
          </Button>
          {result && result.unreadCount > 0 && (
            <Button variant="ghost" onClick={readAll}>
              Mark all read
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-5">
          <Alert>{error}</Alert>
        </div>
      )}
      {!result && !error ? (
        <div className="flex justify-center py-16 text-brand-600">
          <Spinner />
        </div>
      ) : result && result.data.length === 0 ? (
        <p className="glass mt-6 rounded-[28px] p-8 text-center text-ink/60">{unreadOnly ? 'You are all caught up.' : 'No notifications yet.'}</p>
      ) : (
        result && (
          <ul className="mt-6 space-y-2">
            {result.data.map((n) => (
              <li key={n.id} className={cx('glass rounded-3xl p-4', !n.read && 'ring-2 ring-brand-200')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      {!n.read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-brand-600 align-middle" aria-label="Unread" />}
                      {n.title}
                    </p>
                    <p className="mt-1 text-sm text-ink/70">{n.body}</p>
                    <p className="mt-1 text-xs text-ink/45">{formatDateTime(n.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1 text-sm">
                    {n.link && (
                      <Link href={n.link} onClick={() => !n.read && markRead(n.id)} className="font-semibold text-brand-700 hover:underline">
                        Open
                      </Link>
                    )}
                    {!n.read && (
                      <button type="button" onClick={() => markRead(n.id)} className="text-xs text-ink/55 hover:text-ink">
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )
      )}

      {result && result.pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between text-sm">
          <Button variant="soft" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Newer
          </Button>
          <span className="text-ink/60">
            Page {result.pagination.page} of {result.pagination.totalPages}
          </span>
          <Button variant="soft" disabled={page >= result.pagination.totalPages} onClick={() => setPage(page + 1)}>
            Older
          </Button>
        </div>
      )}
    </main>
  );
}
