'use client';

import Form from 'next/form';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Art, type ArtName } from '@/components/brand/Art';
import { Icon, type IconName } from '@/components/brand/Icons';
import { Avatar } from '@/components/SiteHeader';
import { Button, Pill, ProgressBar, buttonClass, cx } from '@/components/ui';
import { useAuth } from '@/lib/auth-context';
import { creatorsApi, ordersApi, type CreatorProfileView, type OrderStatus, type User } from '@/lib/api';
import { countFor } from '@/lib/orders';
import { REVIEW_LABELS, REVIEW_PILL_CLASS } from '@/lib/profileStatus';

export default function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      {user.role === 'creator' ? <CreatorDashboard user={user} /> : <BuyerDashboard user={user} />}
      <AccountCard user={user} />
    </main>
  );
}

function Stat({ art, value, label }: { art: ArtName; value: string; label: string }) {
  return (
    <div className="group flex flex-col items-center gap-1 px-2 py-1 text-center">
      <span className="mb-1 flex h-16 w-20 items-center justify-center transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110">
        <Art name={art} className="max-h-16 w-auto" sizes="96px" />
      </span>
      <span className="text-2xl font-extrabold text-ink">{value}</span>
      <span className="text-sm text-ink/60">{label}</span>
    </div>
  );
}

function QuickAction({ icon, label, href }: { icon: IconName; label: string; href?: string }) {
  if (href) {
    return (
      <Link
        href={href}
        className="icon-tile flex flex-col items-center gap-2 rounded-3xl px-3 py-5 text-center transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60"
      >
        <Icon name={icon} className="h-9 w-9" />
        <span className="text-sm font-semibold text-ink">{label}</span>
      </Link>
    );
  }
  return (
    <div
      className="icon-tile flex flex-col items-center gap-2 rounded-3xl px-3 py-5 text-center opacity-80"
      title="Available in an upcoming release"
    >
      <Icon name={icon} className="h-9 w-9" />
      <span className="text-sm font-semibold text-ink">{label}</span>
      <span className="text-[11px] font-medium text-brand-600">Coming soon</span>
    </div>
  );
}

type OrderCounts = Partial<Record<OrderStatus, number>>;

/** Order counts by status for the signed-in brand or creator; null while loading or on error. */
function useOrderCounts(): OrderCounts | null {
  const [counts, setCounts] = useState<OrderCounts | null>(null);
  useEffect(() => {
    ordersApi.list({ status: 'active' }).then(
      (list) => setCounts(list.counts),
      () => setCounts(null),
    );
  }, []);
  return counts;
}

const show = (value: number | undefined | null) => (value === undefined || value === null ? '—' : String(value));

function SectionTitle({ icon, children }: { icon: IconName; children: string }) {
  return (
    <h2 className="mt-10 flex items-center gap-2 text-xl font-bold text-ink">
      <Icon name={icon} className="h-6 w-6" /> {children}
    </h2>
  );
}

/** The single most useful next step for a creator, based on the checklist. */
function nextStep(view: CreatorProfileView | null, userId: string): { href: string; label: string; text: string } {
  const todo = new Set(view?.completion.items.filter((i) => !i.done).map((i) => i.key));
  if (!view || todo.has('instagram')) {
    return { href: '/dashboard/instagram', label: 'Instagram & verification', text: 'Next up: connect your Instagram professional account so brands can trust your reach.' };
  }
  if (todo.has('bio') || todo.has('niches') || todo.has('location') || todo.has('languages')) {
    return { href: '/dashboard/profile', label: 'Complete your profile', text: 'Next up: tell brands who you are, where you are and what you create.' };
  }
  if (todo.has('services')) {
    return { href: '/dashboard/services', label: 'Add your services', text: 'Next up: list what brands can book, with your own prices.' };
  }
  if (view.profile.review.status === 'draft' || view.profile.review.status === 'changes_requested' || view.profile.review.status === 'rejected') {
    return { href: '/dashboard/profile', label: 'Submit for review', text: 'Your profile is complete. Submit it so our team can approve you.' };
  }
  if (view.visibility.public) {
    return { href: `/creators/${userId}`, label: 'View your public profile', text: 'You are live. Brands can find you in creator search.' };
  }
  return { href: '/dashboard/profile', label: 'View profile', text: view.visibility.reasons[0] ?? 'Your profile is with our team for review.' };
}

function ProfileStatusCard({ view }: { view: CreatorProfileView }) {
  const status = view.profile.review.status;
  return (
    <Link
      href="/dashboard/profile"
      className="glass mt-5 flex flex-col gap-4 rounded-[28px] p-6 transition hover:shadow-lg sm:flex-row sm:items-center"
    >
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-ink">Profile</span>
          <Pill className={REVIEW_PILL_CLASS[status]}>{REVIEW_LABELS[status]}</Pill>
          <span className={cx('text-sm font-semibold', view.visibility.public ? 'text-emerald-600' : 'text-ink/55')}>
            {view.visibility.public ? '● Visible to brands' : '○ Hidden from brands'}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <ProgressBar value={view.completion.percent} label="Profile completion" />
          <span className="text-sm font-bold text-brand-700">{view.completion.percent}%</span>
        </div>
      </div>
      <span className="text-sm font-semibold text-brand-700">
        {view.activeServices} active {view.activeServices === 1 ? 'service' : 'services'} →
      </span>
    </Link>
  );
}

function CreatorDashboard({ user }: { user: User }) {
  const [view, setView] = useState<CreatorProfileView | null>(null);
  useEffect(() => {
    creatorsApi.me().then(setView, () => setView(null));
  }, []);
  const step = nextStep(view, user.id);
  const counts = useOrderCounts();
  const toAccept = counts?.awaiting_acceptance ?? 0;
  return (
    <>
      <section className="hero-panel relative overflow-hidden rounded-[32px] p-7 lg:min-h-72 sm:p-9">
        <Pill>
          <Icon name="star" className="h-3.5 w-3.5" /> Creator
        </Pill>
        <h1 className="relative mt-4 max-w-lg text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
          Hi {user.name.split(' ')[0]}, let&apos;s grow your influence
        </h1>
        <p className="relative mt-2 max-w-md text-ink/75">{step.text}</p>
        <Link href={step.href} className={buttonClass('primary', 'relative mt-6')}>
          {step.label} <span aria-hidden="true">→</span>
        </Link>
        <Art name="boyCelebrate" eager className="absolute -bottom-3 right-2 hidden w-80 lg:block" sizes="320px" />
      </section>

      {view && <ProfileStatusCard view={view} />}

      {toAccept > 0 && (
        <Link
          href="/dashboard/orders"
          className="mt-5 flex items-center justify-between gap-3 rounded-[28px] bg-amber-50 px-6 py-4 text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100"
        >
          <span className="font-semibold">
            {toAccept} new {toAccept === 1 ? 'booking is' : 'bookings are'} waiting for you. Accept within 48 hours.
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      )}

      <section className="glass mt-5 grid grid-cols-3 divide-x divide-brand-100 rounded-[28px] py-5">
        <Stat art="bookingsCalendar" value={show(counts && countFor(counts, 'active'))} label="Active bookings" />
        <Stat art="money" value={show(counts && countFor(counts, 'completed'))} label="Completed" />
        <Stat
          art="crown"
          value={!view ? '—' : view.profile.rating?.count && view.profile.rating.average ? `${view.profile.rating.average.toFixed(1)} ★` : 'New'}
          label={view?.profile.rating?.count ? `Rating (${view.profile.rating.count})` : 'Rating'}
        />
      </section>

      <SectionTitle icon="bolt">Quick actions</SectionTitle>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <QuickAction icon="star" label="Edit profile" href="/dashboard/profile" />
        <QuickAction icon="plus" label="Service menu" href="/dashboard/services" />
        <QuickAction icon="shield" label="Instagram" href="/dashboard/instagram" />
        <QuickAction icon="send" label="Brand posts" href="/dashboard/campaigns" />
        <QuickAction icon="chart" label="My bookings" href="/dashboard/orders" />
        <QuickAction icon="wallet" label="Earnings" href="/dashboard/earnings" />
      </div>
    </>
  );
}

const BUYER_CATEGORIES = ['fashion', 'travel', 'food', 'fitness', 'tech'] as const;

function BuyerDashboard({ user }: { user: User }) {
  const counts = useOrderCounts();
  const balanceDue = counts?.awaiting_payment ?? 0;
  return (
    <>
      {balanceDue > 0 && (
        <Link
          href="/dashboard/orders"
          className="mb-5 flex items-center justify-between gap-3 rounded-[28px] bg-amber-50 px-6 py-4 text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100"
        >
          <span className="font-semibold">
            {balanceDue === 1 ? 'A creator accepted your booking.' : `${balanceDue} creators accepted your bookings.`} Pay the balance within 48 hours
            to start the work.
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      )}
      <Form action="/creators" role="search" className="glass flex items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5">
        <Icon name="search" className="h-5 w-5 shrink-0" />
        <input
          name="q"
          type="search"
          maxLength={60}
          placeholder="Search creators by name, @handle, city or niche"
          aria-label="Search creators"
          className="w-full bg-transparent text-ink outline-none placeholder:text-ink/45"
        />
        <button type="submit" className={buttonClass('primary', 'shrink-0')}>
          Search
        </button>
      </Form>

      <section className="hero-panel relative mt-5 overflow-hidden rounded-[32px] p-7 lg:min-h-72 sm:p-9">
        <Pill>
          <Icon name="star" className="h-3.5 w-3.5" /> Discover
        </Pill>
        <h1 className="relative mt-4 max-w-sm text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
          Welcome back, {user.name.split(' ')[0]}
        </h1>
        <p className="relative mt-2 max-w-md text-ink/75">
          Browse verified Instagram creators and book their services, or post your requirement and let creators apply.
        </p>
        <div className="relative mt-6 flex flex-wrap gap-2">
          <Link href="/creators" className={buttonClass('primary')}>
            Browse creators <span aria-hidden="true">→</span>
          </Link>
          <Link href="/dashboard/campaigns" className={buttonClass('soft')}>
            Post a requirement
          </Link>
          <Link href="/dashboard/orders" className={buttonClass('soft')}>
            My orders
          </Link>
        </div>
        <Art name="proposal" eager className="absolute -bottom-2 right-4 hidden w-[26rem] lg:block" sizes="420px" />
      </section>

      <section className="glass mt-5 grid grid-cols-3 divide-x divide-brand-100 rounded-[28px] py-5">
        <Stat art="gifts" value={show(counts && countFor(counts, 'active'))} label="Active orders" />
        <Stat art="videoCreation" value={show(counts && (counts.draft_submitted ?? 0))} label="Drafts to review" />
        <Stat art="likes" value={show(counts && countFor(counts, 'completed'))} label="Completed" />
      </section>

      <SectionTitle icon="chart">Categories</SectionTitle>
      <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-5">
        {BUYER_CATEGORIES.map((name) => (
          <Link
            key={name}
            href={`/creators?niche=${name}`}
            className="icon-tile flex flex-col items-center gap-2 rounded-3xl px-3 py-5 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60"
          >
            <Icon name={name} className="h-9 w-9" />
            <span className="text-sm font-semibold capitalize text-ink">{name}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

function AccountCard({ user }: { user: User }) {
  const { signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  return (
    <section className="glass mt-10 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <Avatar name={user.name} size="h-14 w-14" />
        <div>
          <p className="text-lg font-bold text-ink">{user.name}</p>
          <p className="text-sm text-ink/60">
            <span className="capitalize">{user.role}</span> · {user.phone ?? user.email}
          </p>
        </div>
      </div>
      <Button
        variant="soft"
        loading={signingOut}
        onClick={async () => {
          setSigningOut(true);
          await signOut().finally(() => setSigningOut(false));
        }}
      >
        Log out
      </Button>
    </section>
  );
}
