'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect } from 'react';
import { Icon } from './brand/Icons';
import { Logo } from './brand/Logo';
import { NotificationBell } from './NotificationBell';
import { buttonClass } from './ui';
import { useAuth } from '@/lib/auth-context';
import { loadCartCount, resetCartCount, useCartCount } from '@/lib/cart-store';

export function Avatar({ name, size = 'h-10 w-10' }: { name: string; size?: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
  return (
    <span
      className={`${size} inline-flex items-center justify-center rounded-full bg-linear-to-br from-brand-400 to-brand-700 text-sm font-bold text-white ring-2 ring-white`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/**
 * The header frame is static; the nav reads the current path, so it sits in
 * its own Suspense boundary and streams in on dynamic routes (/creators/[id]).
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 print:hidden">
      <div className="mx-auto mt-3 flex max-w-6xl items-center justify-between gap-4 rounded-full px-4 py-2.5 sm:px-5 glass">
        <Logo />
        <Suspense fallback={<span className="h-10 w-24 animate-pulse rounded-full bg-white/70" aria-hidden="true" />}>
          <HeaderNav />
        </Suspense>
      </div>
    </header>
  );
}

function HeaderNav() {
  const { status, user } = useAuth();
  const pathname = usePathname();
  const onAuthPage = pathname === '/login' || pathname === '/signup';
  const isBuyer = user?.role === 'buyer';

  useEffect(() => {
    // A different account may have signed in: drop the old count first
    resetCartCount();
    if (isBuyer) loadCartCount();
  }, [isBuyer, user?.id]);

  return (
    <nav className="flex items-center gap-2">
      <Link
        href="/creators"
        aria-current={pathname.startsWith('/creators') ? 'page' : undefined}
        className={buttonClass('ghost', 'hidden sm:inline-flex aria-[current=page]:text-brand-700')}
      >
        Find creators
      </Link>
      <Link
        href="/creators"
        aria-label="Find creators"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/60 sm:hidden"
      >
        <Icon name="search" className="h-5 w-5" />
      </Link>
      {status === 'loading' ? (
        <span className="h-10 w-24 animate-pulse rounded-full bg-white/70" />
      ) : status === 'authenticated' && user ? (
        <>
          <Link href="/dashboard" className={buttonClass('ghost', 'hidden sm:inline-flex')}>
            Dashboard
          </Link>
          <NotificationBell key={user.id} />
          {user.role === 'buyer' && <CartLink active={pathname === '/cart'} />}
          <Link href="/dashboard" aria-label="Your dashboard">
            <Avatar name={user.name} />
          </Link>
        </>
      ) : (
        !onAuthPage && (
          <>
            <Link href="/login" className={buttonClass('ghost')}>
              Log in
            </Link>
            <Link href="/signup" className={buttonClass('primary')}>
              Sign up
            </Link>
          </>
        )
      )}
    </nav>
  );
}

function CartLink({ active }: { active: boolean }) {
  const count = useCartCount();
  const label = count ? `Cart, ${count} ${count === 1 ? 'service' : 'services'}` : 'Cart';
  return (
    <Link
      href="/cart"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/60 aria-[current=page]:bg-white/70"
    >
      <Icon name="cart" className="h-5 w-5" />
      {count ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
