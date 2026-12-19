import type { Metadata } from 'next';
import { RequireAuth } from '../dashboard/RequireAuth';
import { CartView } from './CartView';

export const metadata: Metadata = { title: 'Your cart' };

export default function CartPage() {
  return (
    <RequireAuth roles={['buyer']}>
      <CartView />
    </RequireAuth>
  );
}
