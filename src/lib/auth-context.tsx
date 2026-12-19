'use client';

import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi, onSessionChange, refreshSession, setSession, type Session, type User } from './api';

type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  /** Call after a successful verify-otp. */
  signIn: (session: Session) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);

  const apply = useCallback((session: Session | null) => {
    setUser(session?.user ?? null);
    setStatus(session ? 'authenticated' : 'anonymous');
  }, []);

  useEffect(() => {
    const unsubscribe = onSessionChange(apply);
    // Restore the session from the refresh cookie on first load
    refreshSession().then(apply, () => apply(null));
    return () => {
      unsubscribe();
    };
  }, [apply]);

  const signIn = useCallback(
    (session: Session) => {
      setSession(session);
      apply(session);
    },
    [apply],
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setSession(null);
      apply(null);
    }
  }, [apply]);

  const value = useMemo(() => ({ status, user, signIn, signOut }), [status, user, signIn, signOut]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = use(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
