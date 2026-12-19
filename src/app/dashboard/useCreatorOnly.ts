'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';

/** Sends buyers back to the dashboard. Returns true once a creator is signed in. */
export function useCreatorOnly(): boolean {
  const { user } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (user && user.role !== 'creator') router.replace('/dashboard');
  }, [user, router]);
  return user?.role === 'creator';
}
