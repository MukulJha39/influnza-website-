'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './brand/Icons';
import { Spinner, cx } from './ui';
import { notificationsApi, type AppNotification } from '@/lib/api';
import { relativeTime } from '@/lib/orders';

const POLL_MS = 60_000;

/** The bell in the header: unread badge (polled), and the latest notifications in a panel. Render with key={userId} so it resets per account. */
export function NotificationBell() {
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);

  const refreshCount = useCallback(() => {
    if (document.visibilityState !== 'visible') return;
    notificationsApi.unreadCount().then((r) => setUnread(r.unreadCount), () => {});
  }, []);

  useEffect(() => {
    refreshCount();
    const timer = setInterval(refreshCount, POLL_MS);
    document.addEventListener('visibilitychange', refreshCount);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshCount);
    };
  }, [refreshCount]);

  useEffect(() => {
    if (!open) return;
    notificationsApi.list({ limit: 8 }).then(
      (page) => {
        setItems(page.data);
        setUnread(page.unreadCount);
      },
      () => setItems([]),
    );
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  async function openItem(item: AppNotification) {
    setOpen(false);
    if (!item.read) {
      setUnread((n) => Math.max(0, n - 1));
      notificationsApi.read(item.id).catch(() => {});
    }
    if (item.link) router.push(item.link);
  }

  async function readAll() {
    await notificationsApi.readAll().catch(() => {});
    setUnread(0);
    setItems((list) => list?.map((n) => ({ ...n, read: true })) ?? null);
  }

  const label = unread ? `Notifications, ${unread} unread` : 'Notifications';
  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/60 aria-expanded:bg-white/70"
      >
        <Icon name="bell" className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-12 z-40 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-brand-100"
        >
          <div className="flex items-center justify-between border-b border-brand-100 px-4 py-3">
            <p className="font-bold text-ink">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={readAll} className="text-xs font-semibold text-brand-700 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          {items === null ? (
            <div className="flex justify-center py-8 text-brand-600">
              <Spinner />
            </div>
          ) : items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink/60">Nothing yet. Updates on your orders appear here.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-brand-50 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => openItem(item)}
                    className={cx('block w-full px-4 py-3 text-left hover:bg-brand-50', !item.read && 'bg-brand-50/60')}
                  >
                    <span className="flex items-start gap-2">
                      {!item.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-label="Unread" />}
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink">{item.title}</span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-ink/65">{item.body}</span>
                        <span className="mt-1 block text-[11px] text-ink/45">{relativeTime(item.createdAt)}</span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/dashboard/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-brand-100 px-4 py-3 text-center text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            See all
          </Link>
        </div>
      )}
    </div>
  );
}
