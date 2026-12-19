'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, buttonClass } from '@/components/ui';
import { ApiError, cartApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { syncCart, useCartIds } from '@/lib/cart-store';

/** Brands add a service to their cart; visitors are sent to log in and come back. */
export function AddToCartButton({ serviceId, creatorId }: { serviceId: string; creatorId: string }) {
  const { status, user } = useAuth();
  const cartIds = useCartIds();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  if (status === 'loading') return <span className="mt-4 block h-10 animate-pulse rounded-full bg-white/70" aria-hidden="true" />;
  if (user && user.role !== 'buyer') return null;

  if (!user) {
    return (
      <Link href={`/login?next=${encodeURIComponent(`/creators/${creatorId}`)}`} className={buttonClass('soft', 'mt-4 w-full')}>
        Log in to book
      </Link>
    );
  }

  if (cartIds?.includes(serviceId)) {
    return (
      <Link href="/cart" className={buttonClass('soft', 'mt-4 w-full')}>
        In your cart · Check out <span aria-hidden="true">→</span>
      </Link>
    );
  }

  return (
    <div className="mt-4">
      <Button
        className="w-full"
        loading={adding}
        onClick={async () => {
          setAdding(true);
          setError('');
          try {
            syncCart(await cartApi.add(serviceId));
          } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Could not add this service. Try again.');
          } finally {
            setAdding(false);
          }
        }}
      >
        Add to cart
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
