'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Art } from '@/components/brand/Art';
import { Icon, type IconName } from '@/components/brand/Icons';
import { Alert, Button, Field, TextArea, cx } from '@/components/ui';
import { ApiError, contactApi, type ContactInfo } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { SITE } from '@/lib/site';

const FALLBACK_TOPICS = [
  { value: 'general', label: 'General question' },
  { value: 'brand', label: 'Booking creators (brands)' },
  { value: 'creator', label: 'Selling as a creator' },
  { value: 'payments', label: 'Payments and refunds' },
  { value: 'partnership', label: 'Partnerships' },
  { value: 'press', label: 'Press and media' },
  { value: 'other', label: 'Something else' },
];

const TOPIC_EMOJI: Record<string, string> = {
  general: '💬',
  brand: '🏢',
  creator: '🎥',
  payments: '💳',
  partnership: '🤝',
  press: '📰',
  other: '✨',
};

const QUICK_HELP = [
  { href: '/refund-policy', label: 'Refunds & cancellations', text: 'When you get money back and how long it takes' },
  { href: '/delivery-policy', label: 'Delivery timelines', text: 'Acceptance, drafts, reviews and posting' },
  { href: '/about#how-it-works', label: 'How Influnza works', text: 'For brands and for creators' },
];

function InfoCard({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <div className="glass flex gap-4 rounded-[24px] p-5">
      <span className="icon-tile flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink/50">{title}</p>
        <div className="mt-0.5 text-sm text-ink/80">{children}</div>
      </div>
    </div>
  );
}

export function ContactSection() {
  const { user } = useAuth();
  const [info, setInfo] = useState<ContactInfo | null>(null);

  useEffect(() => {
    contactApi.info().then(setInfo, () => setInfo(null));
  }, []);

  return (
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <ContactForm
        topics={info?.topics ?? FALLBACK_TOPICS}
        // Remounts with the signed-in user's details once they load
        key={user?.id ?? 'guest'}
        defaults={{ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', topic: user?.role === 'creator' ? 'creator' : user ? 'brand' : 'general' }}
      />
      <aside className="space-y-4 lg:sticky lg:top-6">
        <InfoCard icon="bell" title="Response time">
          <p className="font-semibold text-ink">Within one working day</p>
          <p className="text-ink/60">Include your order number for faster help.</p>
        </InfoCard>
        {info?.email && (
          <InfoCard icon="send" title="Email">
            <a href={`mailto:${info.email}`} className="break-all font-semibold text-brand-700 hover:text-brand-800">
              {info.email}
            </a>
          </InfoCard>
        )}
        <InfoCard icon="flag" title="Company">
          <p className="font-semibold text-ink">{info?.legalName && info.legalName !== SITE.brand ? info.legalName : SITE.legalName}</p>
          {info?.address && <p className="mt-1 whitespace-pre-line text-ink/65">{info.address}</p>}
        </InfoCard>
        <div className="rounded-[24px] bg-white/55 p-5 ring-1 ring-white">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink/50">Quick answers</p>
          <ul className="mt-3 space-y-2">
            {QUICK_HELP.map((q) => (
              <li key={q.href}>
                <Link href={q.href} className="group block rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-brand-100 transition hover:ring-brand-300">
                  <span className="flex items-center justify-between text-sm font-bold text-ink group-hover:text-brand-700">
                    {q.label} <span aria-hidden="true">→</span>
                  </span>
                  <span className="block text-xs text-ink/60">{q.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

type Defaults = { name: string; email: string; phone: string; topic: string };

function ContactForm({ topics, defaults }: { topics: ContactInfo['topics']; defaults: Defaults }) {
  const [name, setName] = useState(defaults.name);
  const [email, setEmail] = useState(defaults.email);
  const [phone, setPhone] = useState(defaults.phone);
  const [topic, setTopic] = useState(defaults.topic);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Enter a valid email address';
    if (message.trim().length < 20) next.message = 'Tell us a little more (at least 20 characters)';
    setErrors(next);
    setError('');
    if (Object.keys(next).length) {
      document.getElementById(`contact-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    setSending(true);
    try {
      await contactApi.send({ name: name.trim(), email: email.trim(), phone: phone.trim() || undefined, topic, message: message.trim(), website: website || undefined });
      setSent(true);
    } catch (err) {
      const apiError = err as ApiError;
      setErrors(apiError.fieldErrors);
      if (Object.keys(apiError.fieldErrors).length === 0) setError(apiError.message);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <section className="glass flex flex-col items-center rounded-[32px] px-6 py-12 text-center" aria-live="polite">
        <Art name="boyCelebrate" className="w-48" sizes="200px" float />
        <h2 className="mt-4 text-2xl font-extrabold text-ink">Message sent!</h2>
        <p className="mt-2 max-w-md text-ink/70">
          Thanks, {name.trim().split(' ')[0]}. We’ve got your message and will reply to <strong className="text-ink">{email.trim()}</strong> within one working day.
        </p>
        <Button
          variant="soft"
          className="mt-6"
          onClick={() => {
            setMessage('');
            setSent(false);
          }}
        >
          Send another message
        </Button>
      </section>
    );
  }

  return (
    <section className="glass rounded-[32px] p-6 sm:p-8" aria-labelledby="contact-form-heading">
      <h2 id="contact-form-heading" className="text-2xl font-extrabold text-ink">
        Send us a message
      </h2>
      <p className="mt-1 text-sm text-ink/60">Fields marked optional can be left empty.</p>

      <form onSubmit={submit} noValidate className="mt-6 space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">What’s it about?</legend>
          <div className="flex flex-wrap gap-2">
            {topics.map((t) => {
              const selected = topic === t.value;
              return (
                <label
                  key={t.value}
                  className={cx(
                    'flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold ring-1 transition',
                    'has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-300/60',
                    selected ? 'bg-linear-to-r from-brand-600 to-brand-500 text-white ring-transparent shadow-md' : 'bg-white/80 text-ink/75 ring-brand-100 hover:bg-white',
                  )}
                >
                  <input type="radio" name="topic" value={t.value} checked={selected} onChange={() => setTopic(t.value)} className="sr-only" />
                  <span aria-hidden="true">{TOPIC_EMOJI[t.value] ?? '•'}</span>
                  {t.label}
                </label>
              );
            })}
          </div>
          {errors.topic && <p className="mt-1.5 text-sm text-rose-600">{errors.topic}</p>}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="contact-name" label="Your name" autoComplete="name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} error={errors.name} />
          <Field
            id="contact-email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            maxLength={254}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            hint="We’ll reply here."
          />
        </div>
        <Field
          id="contact-phone"
          label="Phone (optional)"
          type="tel"
          autoComplete="tel"
          value={phone}
          maxLength={20}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
          placeholder="+91"
        />
        <TextArea
          id="contact-message"
          label="Message"
          value={message}
          maxLength={3000}
          onChange={(e) => setMessage(e.target.value)}
          error={errors.message}
          placeholder="How can we help? If it’s about an order, include the order number (it starts with INF-)."
          hint={`${message.trim().length}/3000`}
          className="[&_textarea]:min-h-40"
        />
        {/* Honeypot: hidden from people and screen readers */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>

        {error && <Alert>{error}</Alert>}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" loading={sending} className="px-7">
            Send message →
          </Button>
          <p className="text-xs text-ink/55">
            By sending, you agree to our <Link href="/privacy" className="font-semibold text-brand-700">privacy policy</Link>.
          </p>
        </div>
      </form>
    </section>
  );
}
