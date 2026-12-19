'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Spinner } from '@/components/ui';
import { useAuth } from '@/lib/auth-context';
import type { Role } from '@/lib/api';

/**
 * Client-side route guard. It only controls what the browser shows; every
 * API endpoint enforces its own authentication and role checks.
 */
export function RequireAuth({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { status, user } = useAuth();
  const router = useRouter();
  const allowed = status === 'authenticated' && user && roles.includes(user.role);

  useEffect(() => {
    if (status === 'anonymous') router.replace('/login');
    else if (status === 'authenticated' && !allowed) router.replace('/');
  }, [status, allowed, router]);

  if (!allowed) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
        <Spinner />
      </div>
    );
  }
  return <>{children}</>;
}
