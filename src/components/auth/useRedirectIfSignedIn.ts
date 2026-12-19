'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

/** Sends signed-in users from the login/sign-up pages on to `destination` (default: their dashboard). */
export function useRedirectIfSignedIn(destination = '/dashboard') {
  const { status } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === 'authenticated') router.replace(destination);
  }, [status, router, destination]);
  return status;
}
