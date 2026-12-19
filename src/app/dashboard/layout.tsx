import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RequireAuth } from './RequireAuth';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <RequireAuth roles={['creator', 'buyer']}>{children}</RequireAuth>;
}
