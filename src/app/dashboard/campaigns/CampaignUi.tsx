import Link from 'next/link';
import type { ReactNode } from 'react';
import { Art, type ArtName } from '@/components/brand/Art';
import { Icon, type IconName } from '@/components/brand/Icons';
import { Pill, buttonClass, cx } from '@/components/ui';

/** Shared look for the campaign pages: hero, tabs, stats, avatars and empty states. */

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 transition hover:-translate-x-0.5 hover:text-brand-800">
      <span aria-hidden="true">←</span> {children}
    </Link>
  );
}

export function CampaignHero({
  eyebrow,
  icon = 'send',
  title,
  text,
  art,
  children,
}: {
  eyebrow: string;
  icon?: IconName;
  title: ReactNode;
  text: ReactNode;
  art: ArtName;
  children?: ReactNode;
}) {
  return (
    <section className="hero-panel relative mt-3 overflow-hidden rounded-[32px] p-7 sm:p-9 lg:min-h-64">
      <Pill>
        <Icon name={icon} className="h-3.5 w-3.5" /> {eyebrow}
      </Pill>
      <h1 className="relative mt-4 max-w-xl text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{title}</h1>
      <p className="relative mt-2 max-w-lg text-ink/75">{text}</p>
      {children && <div className="relative mt-6 flex flex-wrap gap-2">{children}</div>}
      <Art name={art} eager float className="absolute -bottom-4 right-6 hidden w-64 lg:block xl:w-72" sizes="300px" />
    </section>
  );
}

/** Three short steps shown under a hero so people know what happens next. */
export function HowItWorks({ steps }: { steps: Array<{ icon: IconName; title: string; text: string }> }) {
  return (
    <ol className="mt-5 grid gap-3 sm:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.title} className="glass flex items-start gap-3 rounded-3xl p-4">
          <span className="icon-tile relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl">
            <Icon name={s.icon} className="h-6 w-6" />
            <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
              {i + 1}
            </span>
          </span>
          <span>
            <span className="block text-sm font-bold text-ink">{s.title}</span>
            <span className="block text-xs leading-relaxed text-ink/65">{s.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: ReadonlyArray<{ key: T; label: string; count?: number }>;
  value: T;
  onChange: (key: T) => void;
  label: string;
}) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-1">
      <div className="glass inline-flex gap-1 rounded-full p-1.5" role="tablist" aria-label={label}>
        {tabs.map((t) => {
          const active = t.key === value;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(t.key)}
              className={cx(
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition',
                'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60',
                active ? 'bg-linear-to-r from-brand-600 to-brand-500 text-white shadow-md' : 'text-ink/70 hover:bg-white/80 hover:text-ink',
              )}
            >
              {t.label}
              {t.count !== undefined && t.count > 0 && (
                <span className={cx('rounded-full px-1.5 text-[11px] font-bold', active ? 'bg-white/25 text-white' : 'bg-brand-100 text-brand-700')}>{t.count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const AVATAR_GRADIENTS = [
  'from-fuchsia-500 to-brand-600',
  'from-sky-500 to-indigo-600',
  'from-amber-400 to-rose-500',
  'from-emerald-400 to-teal-600',
  'from-pink-500 to-orange-400',
  'from-violet-500 to-blue-500',
];

/** A colourful initial badge for a brand (brands have no picture). */
export function BrandAvatar({ name, size = 'h-12 w-12 text-lg' }: { name: string; size?: string }) {
  const sum = [...name].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return (
    <span
      aria-hidden="true"
      className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-linear-to-br font-extrabold text-white shadow-md', AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length], size)}
    >
      {name.trim().charAt(0).toUpperCase() || 'B'}
    </span>
  );
}

/** A key figure in a small tile: label on top, value below. */
export function FactTile({ icon, label, value, hint, tone = 'default' }: { icon: IconName; label: string; value: ReactNode; hint?: ReactNode; tone?: 'default' | 'warn' }) {
  return (
    <div className={cx('rounded-3xl p-4 ring-1', tone === 'warn' ? 'bg-amber-50/90 ring-amber-200' : 'bg-white/75 ring-white')}>
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/55">
        <Icon name={icon} className="h-4 w-4" /> {label}
      </p>
      <p className="mt-1 text-lg font-extrabold leading-tight text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink/60">{hint}</p>}
    </div>
  );
}

/** Time left until a deadline, coloured when it is close. */
function msUntil(iso: string): number {
  return new Date(iso).getTime() - Date.now();
}

export function Countdown({ iso, closedText = 'Applications closed' }: { iso: string; closedText?: string }) {
  const left = msUntil(iso);
  if (left <= 0) return <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{closedText}</span>;
  const hours = Math.floor(left / 3_600_000);
  const days = Math.floor(hours / 24);
  const text = days >= 2 ? `${days} days left` : hours >= 1 ? `${hours}h left` : 'Closing soon';
  const urgent = days < 3;
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1',
        urgent ? 'bg-amber-50 text-amber-700 ring-amber-200' : 'bg-emerald-50 text-emerald-700 ring-emerald-200',
      )}
    >
      <span aria-hidden="true">⏳</span> {text}
    </span>
  );
}

/** Spots filled out of spots needed, as a bar. */
export function SpotsBar({ hired, needed }: { hired: number; needed: number }) {
  const pct = Math.min(100, Math.round((hired / Math.max(1, needed)) * 100));
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold text-ink/60">
        <span>
          {hired} of {needed} hired
        </span>
        <span>{needed - hired > 0 ? `${needed - hired} ${needed - hired === 1 ? 'spot' : 'spots'} left` : 'Filled'}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-100" aria-hidden="true">
        <div className="h-full rounded-full bg-linear-to-r from-brand-600 to-fuchsia-400" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function EmptyState({ art, title, text, action }: { art: ArtName; title: string; text: string; action?: { href: string; label: string } }) {
  return (
    <div className="glass flex flex-col items-center rounded-[32px] px-6 py-10 text-center">
      <Art name={art} className="w-40" sizes="160px" float />
      <p className="mt-4 text-lg font-bold text-ink">{title}</p>
      <p className="mt-1 max-w-md text-sm text-ink/65">{text}</p>
      {action && (
        <Link href={action.href} className={buttonClass('primary', 'mt-5')}>
          {action.label} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

/** Loading placeholders shaped like cards. */
export function CardSkeletons({ count = 3, grid }: { count?: number; grid?: boolean }) {
  return (
    <ul className={grid ? 'grid gap-4 sm:grid-cols-2' : 'space-y-3'} aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="glass animate-pulse rounded-[28px] p-5">
          <div className="flex gap-3">
            <div className="h-12 w-12 rounded-2xl bg-brand-100" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 rounded-full bg-brand-100" />
              <div className="h-4 w-2/3 rounded-full bg-brand-100" />
            </div>
          </div>
          <div className="mt-5 h-3 w-full rounded-full bg-brand-50" />
        </li>
      ))}
    </ul>
  );
}

export function TagChip({ children, icon }: { children: ReactNode; icon?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-ink/70 ring-1 ring-brand-100">
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}
