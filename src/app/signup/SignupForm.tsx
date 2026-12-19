'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { ContactField, ContactMethodToggle, type ContactMethod } from '@/components/auth/ContactFields';
import { OtpStep } from '@/components/auth/OtpStep';
import { useRedirectIfSignedIn } from '@/components/auth/useRedirectIfSignedIn';
import { Icon } from '@/components/brand/Icons';
import { Alert, Button, Field, cx } from '@/components/ui';
import { ApiError, authApi, type OtpChallenge } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { safeNextPath } from '@/lib/orders';

type SignupRole = 'creator' | 'buyer';

const roleCards: Array<{ role: SignupRole; title: string; text: string; icon: 'star' | 'search' }> = [
  { role: 'buyer', title: 'I want to hire creators', text: 'For businesses, brands, agencies and individuals', icon: 'search' },
  { role: 'creator', title: "I'm a creator", text: 'List your services and get paid for your content', icon: 'star' },
];

export function SignupForm() {
  const searchParams = useSearchParams();
  const destination = safeNextPath(searchParams.get('next')) ?? '/dashboard';
  useRedirectIfSignedIn(destination);
  const { signIn } = useAuth();
  const router = useRouter();
  const initialRole = searchParams.get('role') === 'creator' ? 'creator' : 'buyer';

  const [role, setRole] = useState<SignupRole>(initialRole);
  const [method, setMethod] = useState<ContactMethod>('phone');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);

  const contactPayload = () => (method === 'phone' ? { phone: contact } : { email: contact });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = 'Enter your name';
    if (!contact.trim()) nextErrors[method] = method === 'phone' ? 'Enter your mobile number' : 'Enter your email address';
    setErrors(nextErrors);
    setError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const { otp } = await authApi.register({ role, name, ...contactPayload() });
      setChallenge(otp);
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError.code === 'VALIDATION_ERROR') setErrors(apiError.fieldErrors);
      else setError(apiError.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (challenge) {
    return (
      <AuthShell title="Verify your account" subtitle="One last step to create your account.">
        <OtpStep
          challenge={challenge}
          verify={(code) => authApi.verifyOtp({ ...contactPayload(), purpose: 'register', code })}
          resend={async () => (await authApi.register({ role, name, ...contactPayload() })).otp}
          onVerified={(session) => {
            signIn(session);
            router.replace(session.user.role === 'buyer' ? destination : '/dashboard');
          }}
          onBack={() => setChallenge(null)}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create your account" subtitle="Join Influnza in under a minute.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">I am joining as</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {roleCards.map((card) => (
              <label
                key={card.role}
                className={cx(
                  'flex cursor-pointer gap-3 rounded-2xl bg-white/80 p-4 ring-2 transition',
                  role === card.role ? 'ring-brand-500' : 'ring-transparent hover:ring-brand-200',
                )}
              >
                <input
                  type="radio"
                  name="role"
                  value={card.role}
                  checked={role === card.role}
                  onChange={() => setRole(card.role)}
                  className="sr-only"
                />
                <span className="icon-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                  <Icon name={card.icon} className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-ink">{card.title}</span>
                  <span className="block text-xs text-ink/60">{card.text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <Alert>
            {error}{' '}
            {error.includes('log in') && (
              <Link href="/login" className="font-semibold underline">
                Go to log in
              </Link>
            )}
          </Alert>
        )}

        <Field
          id="name"
          label={role === 'buyer' ? 'Your name or business name' : 'Your name'}
          autoComplete="name"
          placeholder={role === 'buyer' ? 'Café Bliss' : 'Asha Rao'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />

        <ContactMethodToggle
          value={method}
          onChange={(next) => {
            setMethod(next);
            setContact('');
            setErrors({});
          }}
        />
        <ContactField method={method} value={contact} onChange={setContact} error={errors[method]} />
        {role === 'creator' && (
          <p className="-mt-2 text-xs text-ink/55">You&apos;ll connect your Instagram professional account after signing up.</p>
        )}

        <Button type="submit" loading={submitting} className="w-full py-3 text-base">
          Send verification code
        </Button>
        <p className="text-xs text-ink/55">
          By continuing you agree to Influnza&apos;s terms of service and privacy policy.
        </p>
      </form>
      <p className="mt-6 text-center text-sm text-ink/65">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-brand-700 hover:text-brand-800">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
