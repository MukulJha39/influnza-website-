'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError, type OtpChallenge, type Session } from '@/lib/api';
import { Alert, Button, Field } from '../ui';

interface OtpStepProps {
  challenge: OtpChallenge;
  verify: (code: string) => Promise<Session>;
  resend: () => Promise<OtpChallenge>;
  onVerified: (session: Session) => void;
  onBack: () => void;
}

/** Second step of sign-up / login: enter the 6-digit code, with resend countdown. */
export function OtpStep({ challenge: initial, verify, resend, onVerified, onBack }: OtpStepProps) {
  const [challenge, setChallenge] = useState(initial);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(initial.resendAfterSeconds);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit code');
      return;
    }
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      onVerified(await verify(code));
    } catch (err) {
      const apiError = err as ApiError;
      const remaining = (apiError.details as { attemptsRemaining?: number } | undefined)?.attemptsRemaining;
      setError(
        remaining !== undefined
          ? `${apiError.message}. ${remaining} attempt${remaining === 1 ? '' : 's'} left.`
          : apiError.message,
      );
      setCode('');
      inputRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setError('');
    try {
      const next = await resend();
      setChallenge(next);
      setSecondsLeft(next.resendAfterSeconds);
      setNotice(`A new code has been sent to ${next.destination}.`);
      setCode('');
    } catch (err) {
      const apiError = err as ApiError;
      const retry = (apiError.details as { retryAfterSeconds?: number } | undefined)?.retryAfterSeconds;
      if (retry) setSecondsLeft(retry);
      setError(apiError.message);
    } finally {
      setResending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <p className="text-sm text-ink/70">
        We sent a 6-digit code to <strong className="text-ink">{challenge.destination}</strong>. It expires in{' '}
        {Math.round(challenge.expiresInSeconds / 60)} minutes.
      </p>

      {challenge.devCode && (
        <Alert tone="info">
          Development mode: your code is <strong className="font-mono tracking-widest">{challenge.devCode}</strong>
        </Alert>
      )}
      {notice && <Alert tone="success">{notice}</Alert>}
      {error && <Alert>{error}</Alert>}

      <Field
        ref={inputRef}
        id="otp"
        label="Verification code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="••••••"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        className="[&_input]:text-center [&_input]:font-mono [&_input]:text-2xl [&_input]:tracking-[0.6em]"
      />

      <Button type="submit" loading={submitting} className="w-full py-3 text-base">
        Verify and continue
      </Button>

      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={onBack} className="font-semibold text-ink/60 hover:text-ink">
          ← Change details
        </button>
        {secondsLeft > 0 ? (
          <span className="text-ink/55">Resend in {secondsLeft}s</span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="font-semibold text-brand-700 hover:text-brand-800 disabled:opacity-60"
          >
            {resending ? 'Sending…' : 'Resend code'}
          </button>
        )}
      </div>
    </form>
  );
}
