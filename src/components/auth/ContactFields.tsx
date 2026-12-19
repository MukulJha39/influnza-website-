'use client';

import { cx, Field } from '../ui';

export type ContactMethod = 'phone' | 'email';

export function ContactMethodToggle({ value, onChange }: { value: ContactMethod; onChange: (m: ContactMethod) => void }) {
  return (
    <div role="radiogroup" aria-label="Sign in with" className="grid grid-cols-2 gap-1 rounded-full bg-white/70 p-1 ring-1 ring-brand-100">
      {(['phone', 'email'] as const).map((method) => (
        <button
          key={method}
          type="button"
          role="radio"
          aria-checked={value === method}
          onClick={() => onChange(method)}
          className={cx(
            'rounded-full py-2 text-sm font-semibold transition',
            value === method ? 'bg-brand-600 text-white shadow' : 'text-ink/65 hover:text-ink',
          )}
        >
          {method === 'phone' ? 'Mobile number' : 'Email'}
        </button>
      ))}
    </div>
  );
}

export function ContactField({
  method,
  value,
  onChange,
  error,
}: {
  method: ContactMethod;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return method === 'phone' ? (
    <Field
      id="phone"
      label="Mobile number"
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      prefix="+91"
      placeholder="98765 43210"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      error={error}
    />
  ) : (
    <Field
      id="email"
      label="Email address"
      type="email"
      autoComplete="email"
      placeholder="you@business.com"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      error={error}
    />
  );
}
