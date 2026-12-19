'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { Art } from '@/components/brand/Art';
import { Icon } from '@/components/brand/Icons';
import { Alert, Button, Card, Field, Pill, Select, Spinner, TextArea, cx } from '@/components/ui';
import {
  ApiError,
  catalogApi,
  creatorsApi,
  type Catalog,
  type CompletionKey,
  type CreatorProfileView,
  type ProfileUpdate,
} from '@/lib/api';
import { REVIEW_LABELS, REVIEW_PILL_CLASS, SUBMITTABLE } from '@/lib/profileStatus';
import { useCreatorOnly } from '../useCreatorOnly';

const BIO_MIN = 50;
const BIO_MAX = 1000;
const MAX_NICHES = 3;
const MAX_LANGUAGES = 5;

interface FormState {
  bio: string;
  nicheIds: string[];
  city: string;
  state: string;
  languages: string[];
}

function formFromView(view: CreatorProfileView): FormState {
  const p = view.profile;
  return { bio: p.bio ?? '', nicheIds: p.nicheIds ?? [], city: p.city ?? '', state: p.state ?? '', languages: p.languages ?? [] };
}

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** Where each unfinished checklist item is fixed, when not on this page. */
const CHECKLIST_LINKS: Partial<Record<CompletionKey, { href: string; label: string }>> = {
  services: { href: '/dashboard/services', label: 'Add a service' },
  instagram: { href: '/dashboard/instagram', label: 'Verify Instagram' },
};

const CHECKLIST_EMOJI: Record<CompletionKey, string> = {
  bio: '✍️',
  niches: '🎯',
  location: '📍',
  languages: '🗣️',
  services: '💼',
  instagram: '📸',
};

/** Checks the page can run on unsaved input, so the checklist reacts while the creator types. */
const LIVE_CHECKS: Partial<Record<CompletionKey, (form: FormState) => boolean>> = {
  bio: (f) => f.bio.trim().length >= BIO_MIN,
  niches: (f) => f.nicheIds.length > 0,
  location: (f) => Boolean(f.city.trim() && f.state),
  languages: (f) => f.languages.length > 0,
};

const NICHE_EMOJI: Record<string, string> = {
  fashion: '👗',
  beauty: '💄',
  lifestyle: '🌿',
  travel: '✈️',
  food: '🍜',
  fitness: '💪',
  tech: '💻',
  gaming: '🎮',
  finance: '💸',
  education: '📚',
  comedy: '😂',
  parenting: '🍼',
  music: '🎧',
  'art & design': '🎨',
  automotive: '🏎️',
  pets: '🐶',
  sports: '⚽',
  'health & wellness': '🧘',
  'home & decor': '🏡',
  business: '📈',
};

const LEVELS: Array<{ min: number; title: string; line: string }> = [
  { min: 100, title: 'Ready to submit', line: 'Everything’s in. Hit submit and let brands find you.' },
  { min: 80, title: 'Almost there', line: 'One more step and you’re ready to go live.' },
  { min: 50, title: 'Good progress', line: 'Over halfway. Brands love a complete profile.' },
  { min: 20, title: 'Getting started', line: 'Nice start. Keep the momentum going.' },
  { min: 0, title: 'Let’s set up your profile', line: 'A few quick steps and you’re discoverable.' },
];

type LiveItem = { key: CompletionKey; label: string; done: boolean; unsaved: boolean };

export function ProfileEditor() {
  const isCreator = useCreatorOnly();
  const [view, setView] = useState<CreatorProfileView | null>(null);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [loadError, setLoadError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isCreator) return;
    Promise.all([creatorsApi.me(), catalogApi.get()]).then(
      ([nextView, nextCatalog]) => {
        setView(nextView);
        setCatalog(nextCatalog);
        setForm(formFromView(nextView));
      },
      (err: ApiError) => setLoadError(err.message),
    );
  }, [isCreator]);

  const dirty = useMemo(() => {
    if (!view || !form) return false;
    const saved = formFromView(view);
    return (
      saved.bio !== form.bio.trim() ||
      saved.city !== form.city.trim() ||
      saved.state !== form.state ||
      !sameList(saved.nicheIds, form.nicheIds) ||
      !sameList(saved.languages, form.languages)
    );
  }, [view, form]);

  /** The server's checklist, with the form-backed steps re-checked against what's typed right now. */
  const liveItems = useMemo<LiveItem[]>(() => {
    if (!view || !form) return [];
    return view.completion.items.map((item) => {
      const check = LIVE_CHECKS[item.key];
      const done = check ? check(form) : item.done;
      return { ...item, done, unsaved: done && !item.done };
    });
  }, [view, form]);

  if (!isCreator) return null;

  const update = (patch: Partial<FormState>) => setForm((current) => (current ? { ...current, ...patch } : current));
  const toggle = (list: string[], value: string, max: number) =>
    list.includes(value) ? list.filter((v) => v !== value) : list.length < max ? [...list, value] : list;
  const isDone = (key: CompletionKey) => liveItems.find((item) => item.key === key)?.done ?? false;

  async function save(): Promise<CreatorProfileView | null> {
    if (!form) return null;
    const body: ProfileUpdate = { bio: form.bio.trim(), nicheIds: form.nicheIds, languages: form.languages };
    if (form.city.trim()) body.city = form.city.trim();
    if (form.state) body.state = form.state;
    setFieldErrors({});
    try {
      const next = await creatorsApi.update(body);
      setView(next);
      setForm(formFromView(next));
      return next;
    } catch (err) {
      const error = err as ApiError;
      setFieldErrors(error.fieldErrors);
      setMessage({ tone: 'error', text: error.message });
      return null;
    }
  }

  async function onSave(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    const next = await save();
    setSaving(false);
    if (next) {
      setMessage({
        tone: 'success',
        text:
          next.profile.review.status === 'approved'
            ? 'Saved. Your profile stays live; our team may take another look at the changes.'
            : 'Your changes are saved.',
      });
    }
  }

  async function onSubmit() {
    setSubmitting(true);
    setMessage(null);
    try {
      if (dirty && !(await save())) return;
      const next = await creatorsApi.submit();
      setView(next);
      setMessage({ tone: 'success', text: 'Submitted. Our team usually reviews profiles within 2 working days.' });
    } catch (err) {
      setMessage({ tone: 'error', text: (err as ApiError).message });
    } finally {
      setSubmitting(false);
    }
  }

  const bioLength = form?.bio.trim().length ?? 0;

  return (
    <main className="relative mx-auto w-full max-w-5xl px-5 py-8">
      {/* 3D creator peeking in from the top right */}
      <div aria-hidden="true" className="pointer-events-none absolute right-2 top-2 hidden h-52 w-80 select-none lg:block">
        <Art name="boySelfie" eager className="absolute right-0 top-0 w-48" sizes="200px" />
        <Art name="hearts" float delay={1.2} className="absolute left-0 top-8 w-28" sizes="120px" />
      </div>

      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 rounded-full bg-white/60 px-3 py-1 text-sm font-semibold text-ink/70 ring-1 ring-white transition hover:-translate-x-0.5 hover:bg-white hover:text-ink"
      >
        ← Dashboard
      </Link>
      <div className="anim-fade-up mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Your <span className="text-gradient">creator profile</span>
        </h1>
        {view && (
          <Pill className={REVIEW_PILL_CLASS[view.profile.review.status]}>{REVIEW_LABELS[view.profile.review.status]}</Pill>
        )}
      </div>
      <p className="anim-fade-up mt-2 max-w-xl text-ink/65 [animation-delay:80ms]">
        This is what brands see when they find you. Keep it specific, keep it honest, keep it <em>you</em>.
      </p>

      {loadError && (
        <div className="mt-6">
          <Alert>{loadError}</Alert>
        </div>
      )}
      {!view && !loadError && (
        <div className="flex justify-center py-24 text-brand-600">
          <Spinner />
        </div>
      )}

      {view && catalog && form && (
        <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="order-2 space-y-5 lg:order-1">
            <ReviewNotice view={view} />
            {message && (
              <div className="anim-pop">
                <Alert tone={message.tone}>{message.text}</Alert>
              </div>
            )}

            <form onSubmit={onSave} noValidate className="space-y-5">
              <Section step={1} emoji="✍️" title="Your bio" done={isDone('bio')} delay={0}>
                <TextArea
                  id="bio"
                  label="Tell brands your story"
                  value={form.bio}
                  maxLength={BIO_MAX}
                  onChange={(e) => update({ bio: e.target.value })}
                  placeholder="Who you are, what you post, and who your audience is. Brands read this first."
                  error={fieldErrors.bio}
                  hint={<BioMeter length={bioLength} />}
                />
              </Section>

              <Section
                step={2}
                emoji="🎯"
                title="Your niches"
                aside={`${form.nicheIds.length}/${MAX_NICHES} picked`}
                done={isDone('niches')}
                delay={60}
              >
                <div className="flex flex-wrap gap-2">
                  {catalog.niches.map((niche) => (
                    <FunChip
                      key={niche.id}
                      emoji={NICHE_EMOJI[niche.name.toLowerCase()]}
                      selected={form.nicheIds.includes(niche.id)}
                      disabled={form.nicheIds.length >= MAX_NICHES}
                      onClick={() => update({ nicheIds: toggle(form.nicheIds, niche.id, MAX_NICHES) })}
                    >
                      {niche.name}
                    </FunChip>
                  ))}
                </div>
                {fieldErrors.nicheIds && <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.nicheIds}</p>}
              </Section>

              <Section step={3} emoji="📍" title="Where you're based" done={isDone('location')} delay={120}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="city"
                    label="City"
                    value={form.city}
                    maxLength={60}
                    autoComplete="address-level2"
                    placeholder="e.g. Mumbai"
                    onChange={(e) => update({ city: e.target.value })}
                    error={fieldErrors.city}
                  />
                  <Select
                    id="state"
                    label="State / UT"
                    value={form.state}
                    onChange={(e) => update({ state: e.target.value })}
                    error={fieldErrors.state}
                  >
                    <option value="">Select…</option>
                    {catalog.states.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
              </Section>

              <Section
                step={4}
                emoji="🗣️"
                title="Languages you create in"
                aside={`${form.languages.length}/${MAX_LANGUAGES} picked`}
                done={isDone('languages')}
                delay={180}
              >
                <div className="flex flex-wrap gap-2">
                  {catalog.languages.map((language) => (
                    <FunChip
                      key={language}
                      selected={form.languages.includes(language)}
                      disabled={form.languages.length >= MAX_LANGUAGES}
                      onClick={() => update({ languages: toggle(form.languages, language, MAX_LANGUAGES) })}
                    >
                      {language}
                    </FunChip>
                  ))}
                </div>
                {fieldErrors.languages && <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.languages}</p>}
              </Section>

              <div
                className={cx(
                  'glass sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-full px-3 py-2.5 transition-all duration-300',
                  dirty ? 'outline-2 outline-brand-300' : 'opacity-90',
                )}
              >
                <Button type="submit" loading={saving} disabled={!dirty || submitting} className={cx(dirty && 'anim-glow')}>
                  Save profile
                </Button>
                <span className="text-sm font-medium text-ink/60">
                  {dirty ? 'You have unsaved changes' : 'All changes saved ✓'}
                </span>
              </div>
            </form>
          </div>

          <aside className="order-1 space-y-5 lg:order-2">
            <div className="space-y-5 lg:sticky lg:top-6">
              <CompletionCard
                items={liveItems}
                status={view.profile.review.status}
                submitting={submitting}
                onSubmit={onSubmit}
              />
              <VisibilityCard view={view} />
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

function Section({
  step,
  emoji,
  title,
  aside,
  done,
  delay,
  children,
}: {
  step: number;
  emoji: string;
  title: string;
  aside?: string;
  done: boolean;
  delay: number;
  children: ReactNode;
}) {
  return (
    <div className="anim-fade-up" style={{ animationDelay: `${delay}ms` }}>
    <Card
      className={cx(
        'transition-shadow duration-300 hover:shadow-[0_24px_50px_-20px_rgba(98,36,204,0.4)]',
        done && 'outline-2 outline-emerald-300/80',
      )}
    >
      <div className="mb-4 flex items-center gap-3">
        <span
          key={done ? 'done' : 'todo'}
          aria-hidden="true"
          className={cx(
            'anim-pop flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold',
            done
              ? 'bg-linear-to-br from-emerald-400 to-teal-500 text-white shadow-[0_8px_18px_-6px_rgba(16,185,129,.6)]'
              : 'icon-tile text-brand-700',
          )}
        >
          {done ? '✓' : String(step).padStart(2, '0')}
        </span>
        <h2 className="flex-1 text-lg font-extrabold tracking-tight text-ink">
          {title} <span aria-hidden="true">{emoji}</span>
        </h2>
        {aside && (
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 ring-1 ring-brand-100">
            {aside}
          </span>
        )}
        <span className="sr-only">{done ? '(done)' : '(to do)'}</span>
      </div>
      {children}
    </Card>
    </div>
  );
}

function BioMeter({ length }: { length: number }) {
  const enough = length >= BIO_MIN;
  const toGo = BIO_MIN - length;
  const pct = Math.min(100, (length / BIO_MIN) * 100);
  return (
    <span className="mt-1 flex items-center gap-3">
      <span className="relative h-1.5 w-24 overflow-hidden rounded-full bg-brand-100">
        <span
          className={cx(
            'absolute inset-y-0 left-0 rounded-full transition-all duration-300',
            enough ? 'bg-linear-to-r from-emerald-400 to-teal-500' : 'bg-linear-to-r from-amber-400 to-pink-500',
          )}
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className={cx('font-medium', enough ? 'text-emerald-700' : 'text-amber-700')}>
        {enough ? 'Great bio' : `${toGo} more character${toGo === 1 ? '' : 's'} to go`}
      </span>
      <span className="ml-auto tabular-nums text-ink/45">
        {length}/{BIO_MAX}
      </span>
    </span>
  );
}

function FunChip({
  selected,
  disabled,
  onClick,
  emoji,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  emoji?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled && !selected}
      onClick={onClick}
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition duration-200',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60',
        'disabled:cursor-not-allowed disabled:opacity-40',
        selected
          ? 'anim-chip-on bg-linear-to-r from-brand-600 via-fuchsia-500 to-pink-500 text-white shadow-[0_8px_18px_-8px_rgba(168,85,247,.8)] ring-transparent'
          : 'bg-white/80 text-ink/80 ring-brand-100 hover:-translate-y-0.5 hover:bg-white hover:text-ink hover:shadow-md enabled:active:scale-95',
      )}
    >
      {emoji && <span aria-hidden="true">{emoji}</span>}
      {children}
      {selected && (
        <span aria-hidden="true" className="anim-pop text-xs">
          ✓
        </span>
      )}
    </button>
  );
}

function ReviewNotice({ view }: { view: CreatorProfileView }) {
  const { status, reason, changedSinceApproval } = view.profile.review;
  if (status === 'changes_requested') {
    return (
      <Alert tone="error">
        <strong>Our team asked for changes:</strong> {reason} Update your profile and submit it again.
      </Alert>
    );
  }
  if (status === 'rejected') {
    return (
      <Alert tone="error">
        <strong>Your profile was not approved:</strong> {reason} You can make changes and submit again.
      </Alert>
    );
  }
  if (status === 'suspended') {
    return (
      <Alert tone="error">
        <strong>Your profile is suspended:</strong> {reason} Contact support to resolve this.
      </Alert>
    );
  }
  if (status === 'submitted') {
    return <Alert tone="info">Your profile is in review. You can still make edits while you wait.</Alert>;
  }
  if (status === 'approved' && changedSinceApproval) {
    return <Alert tone="info">Your profile is live. Recent edits are visible now and may be checked by our team.</Alert>;
  }
  return null;
}

/** Eases a displayed number toward its target. */
function useCountUp(target: number, duration = 700) {
  const [value, setValue] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now();
    const origin = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(origin + (target - origin) * eased);
      from.current = next;
      setValue(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

const CONFETTI_COLORS = ['#8b52f6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#f43f5e'];

/** Deterministic scatter in [0, 1) so the burst looks random but renders the same every time. */
const jitter = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const CONFETTI_PIECES: CSSProperties[] = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + jitter(i + 1) * 0.4;
  const dist = 60 + jitter(i + 50) * 50;
  return {
    '--dx': `${(Math.cos(angle) * dist).toFixed(1)}px`,
    '--dy': `${(Math.sin(angle) * dist).toFixed(1)}px`,
    '--rot': `${Math.round(jitter(i + 100) * 540 - 270)}deg`,
    background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    borderRadius: i % 3 === 0 ? '999px' : '2px',
  } as CSSProperties;
});

function ConfettiBurst() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {CONFETTI_PIECES.map((style, i) => (
        <span key={i} className="confetti-piece" style={style} />
      ))}
    </span>
  );
}

function ProgressRing({ percent }: { percent: number }) {
  const gradientId = useId();
  const shown = useCountUp(percent);
  const size = 128;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  return (
    <div
      role="progressbar"
      aria-label="Profile completion"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="relative h-32 w-32 shrink-0"
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7434e8" />
            <stop offset="55%" stopColor="#d946ef" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ede6ff" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold tabular-nums text-ink">
          {shown}
          <span className="text-lg text-brand-500">%</span>
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-ink/45">complete</span>
      </div>
    </div>
  );
}

function CompletionCard({
  items,
  status,
  submitting,
  onSubmit,
}: {
  items: LiveItem[];
  status: CreatorProfileView['profile']['review']['status'];
  submitting: boolean;
  onSubmit: () => void;
}) {
  const doneCount = items.filter((item) => item.done).length;
  const percent = items.length ? Math.round((doneCount / items.length) * 100) : 0;
  const ready = items.length > 0 && doneCount === items.length;
  const hasUnsaved = items.some((item) => item.unsaved);
  const level = LEVELS.find((l) => percent >= l.min) ?? LEVELS[LEVELS.length - 1];
  const canSubmit = SUBMITTABLE.has(status);

  // Celebrate whenever another step gets ticked off.
  const [burst, setBurst] = useState(0);
  const prevDone = useRef(doneCount);
  useEffect(() => {
    if (doneCount > prevDone.current) setBurst((b) => b + 1);
    prevDone.current = doneCount;
  }, [doneCount]);

  return (
    <Card className="anim-fade-up relative overflow-hidden">
      <div
        aria-hidden="true"
        className="anim-gradient pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-linear-to-br from-brand-300/60 via-fuchsia-300/50 to-pink-200/40 blur-2xl"
      />
      <div className="relative flex items-center gap-4">
        <div className="relative">
          {ready && (
            <Art name="crown" className="anim-pop absolute -top-7 left-1/2 z-10 w-16 -translate-x-1/2 rotate-[-8deg]" sizes="64px" />
          )}
          <ProgressRing percent={percent} />
          {burst > 0 && <ConfettiBurst key={burst} />}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-brand-600">Profile strength</p>
          <h2 key={level.title} className="anim-pop mt-0.5 text-lg font-extrabold leading-tight text-ink">
            {level.title}
          </h2>
          <p className="mt-1 text-xs text-ink/60">{level.line}</p>
          <p className="mt-2 inline-flex rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-bold text-brand-700 ring-1 ring-brand-100">
            {doneCount} of {items.length} done
          </p>
        </div>
      </div>

      <ul className="relative mt-5 space-y-2">
        {items.map((item, index) => {
          const link = CHECKLIST_LINKS[item.key];
          return (
            <li
              key={item.key}
              style={{ animationDelay: `${120 + index * 60}ms` }}
              className={cx(
                'anim-fade-up flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm ring-1 transition-colors duration-300',
                item.done ? 'bg-emerald-50/80 ring-emerald-100' : 'bg-white/70 ring-brand-100 hover:bg-white',
              )}
            >
              <span
                key={item.done ? 'done' : 'todo'}
                aria-hidden="true"
                className={cx(
                  'anim-pop flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base',
                  item.done
                    ? 'bg-linear-to-br from-emerald-400 to-teal-500 font-bold text-white'
                    : 'icon-tile',
                )}
              >
                {item.done ? '✓' : CHECKLIST_EMOJI[item.key]}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cx('block font-medium', item.done ? 'text-emerald-800' : 'text-ink')}>{item.label}</span>
                {item.unsaved && (
                  <span className="mt-0.5 block text-[11px] font-semibold text-amber-600">Save to lock it in</span>
                )}
                {!item.done && link && (
                  <Link
                    href={link.href}
                    className="group mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-brand-700"
                  >
                    {link.label}
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                )}
              </span>
              <span className="sr-only">{item.done ? '(done)' : '(to do)'}</span>
            </li>
          );
        })}
      </ul>

      {canSubmit && (
        <Button
          className={cx(
            'relative mt-5 w-full py-3 text-base',
            ready && 'shimmer anim-cta hover:-translate-y-0.5',
          )}
          style={
            ready ? { backgroundImage: 'linear-gradient(90deg, #7434e8, #d946ef, #ec4899, #7434e8)' } : undefined
          }
          loading={submitting}
          disabled={!ready}
          onClick={onSubmit}
        >
          <Icon name="send" className="h-4 w-4" /> {status === 'draft' ? 'Submit for review' : 'Submit again'}
                  </Button>
      )}
      {canSubmit && (
        <p className="mt-2 text-center text-xs text-ink/55">
          {ready
            ? hasUnsaved
              ? 'We’ll save your changes and submit in one go.'
              : 'You’re all set. Send it!'
            : `${items.length - doneCount} step${items.length - doneCount === 1 ? '' : 's'} left before you can submit`}
        </p>
      )}
    </Card>
  );
}

function VisibilityCard({ view }: { view: CreatorProfileView }) {
  const { visibility } = view;
  return (
    <Card className="anim-fade-up [animation-delay:150ms]">
      <h2 className="flex items-center gap-2.5 font-extrabold text-ink">
        <span aria-hidden="true" className="relative flex h-3 w-3">
          {visibility.public && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          )}
          <span
            className={cx('relative inline-flex h-3 w-3 rounded-full', visibility.public ? 'bg-emerald-500' : 'bg-ink/25')}
          />
        </span>
        {visibility.public ? 'Visible to brands' : 'Hidden from brands'}
      </h2>
      {visibility.public ? (
        <p className="mt-2 text-sm text-ink/65">Brands can find and book you.</p>
      ) : (
        <ul className="mt-3 space-y-1.5 text-sm text-ink/65">
          {visibility.reasons.map((reason) => (
            <li key={reason} className="flex gap-2">
              <span aria-hidden="true">•</span>
              {reason}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
