import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OrdersList } from './OrdersList';

export const metadata: Metadata = { title: 'Orders' };

export default function OrdersPage() {
  // OrdersList reads ?status= and ?placed= from the URL
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <OrdersList />
    </Suspense>
  );
}
