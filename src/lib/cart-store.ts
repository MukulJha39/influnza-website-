'use client';

import { useSyncExternalStore } from 'react';
import { cartApi, type Cart } from './api';

/**
 * The service ids in the signed-in brand's cart, shared by the header badge
 * and the "Add to cart" buttons. null means not loaded (or not a brand).
 */
let ids: readonly string[] | null = null;
let generation = 0;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(next: readonly string[] | null) {
  ids = next;
  for (const listener of listeners) listener();
}

/** Call with the cart the API returned after any change. */
export function syncCart(cart: Cart | null) {
  set(cart ? cart.items.map((item) => item.serviceId) : null);
}

/** Loads the cart once per session; later updates come from syncCart. */
export function loadCartCount() {
  if (ids !== null || loading) return;
  const started = generation;
  loading = cartApi
    .get()
    .then((cart) => {
      // Ignore a response for an account that has since signed out
      if (started === generation) syncCart(cart);
    }, () => undefined)
    .finally(() => {
      loading = null;
    });
}

export function resetCartCount() {
  generation += 1;
  loading = null;
  set(null);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCartIds(): readonly string[] | null {
  return useSyncExternalStore(subscribe, () => ids, () => null);
}

export function useCartCount(): number | null {
  return useCartIds()?.length ?? null;
}
