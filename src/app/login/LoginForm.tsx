'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { ContactField, ContactMethodToggle, type ContactMethod } from '@/components/auth/ContactFields';
import { OtpStep } from '@/components/auth/OtpStep';
import { useRedirectIfSignedIn } from '@/components/auth/useRedirectIfSignedIn';
import { Alert, Button } from '@/components/ui';
import { ApiError, authApi, type OtpChallenge } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { safeNextPath } from '@/lib/orders';

export function LoginForm() {
  // ?next= brings a brand back to the page they were on (e.g. a creator they want to book)
  const destination = safeNextPath(useSearchParams().get('next')) ?? '/dashboard';
  useRedirectIfSignedIn(destination);
  const { signIn } = useAuth();
  const router = useRouter();

  const [method, setMethod] = useState<ContactMethod>('phone');
  const [contact, setContact] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);

  const payload = () => (method === 'phone' ? { phone: contact } : { email: contact });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFieldError('');
    setError('');
    if (!contact.trim()) {
      setFieldError(method === 'phone' ? 'Enter your mobile number' : 'Enter your email address');
      return;
    }
    setSubmitting(true);
    try {
      const { otp } = await authApi.login(payload());
      setChallenge(otp);
    } catch (err) {
      const apiError = err as ApiError;
      const fields = apiError.fieldErrors;
      if (fields.phone || fields.email) setFieldError(fields.phone ?? fields.email);
      else setError(apiError.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (challenge) {
    return (
      <AuthShell title="Enter your code" subtitle="Check your messages for the login code.">
        <OtpStep
          challenge={challenge}
          verify={(code) => authApi.verifyOtp({ ...payload(), purpose: 'login', code })}
          resend={async () => (await authApi.login(payload())).otp}
          onVerified={(session) => {
            signIn(session);
            router.replace(destination);
          }}
          onBack={() => setChallenge(null)}
        />
        <p className="mt-6 text-sm text-ink/60">
          No code? If there is no account for these details, nothing is sent.{' '}
          <Link href="/signup" className="font-semibold text-brand-700">
            Create an account
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in with a one-time code. No password needed.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <ContactMethodToggle
          value={method}
          onChange={(next) => {
            setMethod(next);
            setContact('');
            setFieldError('');
          }}
        />
        {error && <Alert>{error}</Alert>}
        <ContactField method={method} value={contact} onChange={setContact} error={fieldError} />
        <Button type="submit" loading={submitting} className="w-full py-3 text-base">
          Send code
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink/65">
        New to Influnza?{' '}
        <Link href="/signup" className="font-semibold text-brand-700 hover:text-brand-800">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
