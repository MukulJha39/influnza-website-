'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Icon } from '@/components/brand/Icons';
import { Alert, Button, buttonClass, cx } from '@/components/ui';
import { ApiError, campaignsApi, catalogApi, type Catalog, type MyApplication, type OpenCampaign, type OwnCampaign } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { budgetText, CLOSED_REASON_LABELS } from '@/lib/campaigns';
import { formatPaise } from '@/lib/money';
import { formatDate, relativeTime } from '@/lib/orders';
import { BackLink, BrandAvatar, CampaignHero, CardSkeletons, Countdown, EmptyState, HowItWorks, SegmentedTabs, SpotsBar, TagChip } from './CampaignUi';
import { ApplicationStatusPill, CampaignStatusPill } from './Pills';

type Paged<T> = { data: T[]; pagination: { page: number; totalPages: number; total: number } };

export function CampaignsHome() {
  const { user } = useAuth();
  if (!user) return null;
  return user.role === 'creator' ? <CreatorCampaigns /> : <BrandCampaigns />;
}

function Pager({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (page: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <Button variant="soft" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        ← Previous
      </Button>
      <span className="rounded-full bg-white/70 px-3 py-1 text-sm font-semibold text-ink/70">
        {page} / {totalPages}
      </span>
      <Button variant="soft" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Next →
      </Button>
    </div>
  );
}

/** Loads a page of results whenever `key` changes; keeps results only for the latest key. */
function usePaged<T>(key: string, load: () => Promise<Paged<T>>) {
  const [result, setResult] = useState<{ key: string; page?: Paged<T>; error?: ApiError } | null>(null);
  useEffect(() => {
    let cancelled = false;
    load().then(
      (page) => !cancelled && setResult({ key, page }),
      (error: ApiError) => !cancelled && setResult({ key, error }),
    );
    return () => {
      cancelled = true;
    };
    // load is rebuilt every render; key captures everything it depends on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return result?.key === key ? result : null;
}

// ---------------------------------------------------------------------------
// Brands: their own posts
// ---------------------------------------------------------------------------

const BRAND_TABS = [
  { key: '', label: 'All posts' },
  { key: 'open', label: 'Live' },
  { key: 'pending_review', label: 'In review' },
  { key: 'rejected', label: 'Changes needed' },
  { key: 'closed', label: 'Closed' },
] as const;

type BrandTab = (typeof BRAND_TABS)[number]['key'];

function BrandCampaigns() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const status = (BRAND_TABS.find((t) => t.key === params.get('status'))?.key ?? '') as BrandTab;
  const page = Math.max(1, Number(params.get('page')) || 1);
  const result = usePaged(`${status}:${page}`, () => campaignsApi.mine({ status: status || undefined, page }));

  const go = (next: { status?: string; page?: number }) => {
    const qs = new URLSearchParams();
    const s = next.status ?? status;
    if (s) qs.set('status', s);
    if (next.page && next.page > 1) qs.set('page', String(next.page));
    router.push(qs.toString() ? `${pathname}?${qs}` : pathname);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <BackLink href="/dashboard">Dashboard</BackLink>
      <CampaignHero
        eyebrow="Campaign posts"
        title={
          <>
            Let creators <span className="bg-linear-to-r from-brand-700 to-fuchsia-500 bg-clip-text text-transparent">come to you</span>
          </>
        }
        text="Post what you need once. Verified creators send you their price and pitch, and you hire the ones you like."
        art="proposal"
      >
        <Link href="/dashboard/campaigns/new" className={buttonClass('primary')}>
          + Post a requirement
        </Link>
        <Link href="/creators" className={buttonClass('soft')}>
          Browse creators instead
        </Link>
      </CampaignHero>

      <HowItWorks
        steps={[
          { icon: 'send', title: 'Post your brief', text: 'Describe the content, your budget and when you need applications by.' },
          { icon: 'shield', title: 'We review it', text: 'Our team checks it, usually within a day, then it goes live to creators.' },
          { icon: 'star', title: 'Pick and hire', text: 'Compare quotes and pitches, then hire with a small booking amount.' },
        ]}
      />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">Your posts</h2>
        <SegmentedTabs tabs={BRAND_TABS} value={status} onChange={(key) => go({ status: key, page: 1 })} label="Filter posts" />
      </div>

      <div className="mt-5">
        {!result ? (
          <CardSkeletons />
        ) : result.error ? (
          <Alert>{result.error.message}</Alert>
        ) : !result.page!.data.length ? (
          <EmptyState
            art="nothingFound"
            title={status ? 'Nothing here yet' : 'You have not posted a requirement yet'}
            text="Tell creators about your product and what you want made. They’ll send you quotes within days."
            action={{ href: '/dashboard/campaigns/new', label: 'Post a requirement' }}
          />
        ) : (
          <ul className="space-y-4">
            {result.page!.data.map((c) => (
              <li key={c.id}>
                <BrandCampaignCard campaign={c} />
              </li>
            ))}
          </ul>
        )}
        {result?.page && <Pager page={page} totalPages={result.page.pagination.totalPages} onPage={(p) => go({ page: p })} />}
      </div>
    </main>
  );
}

function statusLine(c: OwnCampaign): string {
  if (c.status === 'open') return c.acceptingApplications ? `Taking applications · closes ${relativeTime(c.applyBy)}` : 'Applications closed · you can still hire';
  if (c.status === 'closed') return c.closed?.reason ? CLOSED_REASON_LABELS[c.closed.reason] : 'Closed';
  if (c.status === 'rejected') return 'Our team asked for changes. Open it to see why.';
  return `Sent for review ${relativeTime(c.submittedAt)}`;
}

function BrandCampaignCard({ campaign: c }: { campaign: OwnCampaign }) {
  const waiting = c.awaitingDecision ?? 0;
  const budget = budgetText(c.budgetMinPaise, c.budgetMaxPaise);
  return (
    <Link
      href={`/dashboard/campaigns/${c.id}`}
      className="glass group grid gap-5 rounded-[28px] p-5 transition hover:-translate-y-0.5 hover:shadow-xl sm:grid-cols-[1fr_auto] sm:p-6"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <CampaignStatusPill status={c.status} />
          {c.category && <TagChip icon="🎬">{c.category.name}</TagChip>}
          {budget && <TagChip icon="💰">{budget}</TagChip>}
        </div>
        <p className="mt-3 truncate text-xl font-extrabold text-ink group-hover:text-brand-700">{c.title}</p>
        <p className={cx('mt-1 text-sm', c.status === 'rejected' ? 'font-semibold text-rose-600' : 'text-ink/60')}>{statusLine(c)}</p>
        <div className="mt-4 max-w-md">
          <SpotsBar hired={c.hiredCount} needed={c.creatorsNeeded} />
        </div>
      </div>
      <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:justify-between">
        <div className="icon-tile flex min-w-28 flex-col items-center rounded-3xl px-4 py-3 text-center">
          <span className="text-3xl font-extrabold leading-none text-brand-700">{c.applicationsCount}</span>
          <span className="mt-1 text-xs font-semibold text-ink/60">{c.applicationsCount === 1 ? 'application' : 'applications'}</span>
        </div>
        {waiting > 0 ? (
          <span className="rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white shadow-md">{waiting} to review →</span>
        ) : (
          <span className="text-sm font-semibold text-brand-700 opacity-0 transition group-hover:opacity-100">Open →</span>
        )}
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Creators: open posts and their applications
// ---------------------------------------------------------------------------

function CreatorCampaigns() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const tab = params.get('tab') === 'applications' ? 'applications' : 'open';
  const setTab = (next: string) => router.push(next === 'open' ? pathname : `${pathname}?tab=${next}`);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <BackLink href="/dashboard">Dashboard</BackLink>
      <CampaignHero
        eyebrow="Brand posts"
        icon="bolt"
        title={
          <>
            Brands are looking for <span className="bg-linear-to-r from-brand-700 to-fuchsia-500 bg-clip-text text-transparent">creators like you</span>
          </>
        }
        text="Pick a brief, quote your own price and pitch your idea. If the brand hires you, it becomes a confirmed booking."
        art="boyLaptop"
      />
      <div className="mt-6">
        <SegmentedTabs
          tabs={[
            { key: 'open', label: 'Open posts' },
            { key: 'applications', label: 'My applications' },
          ]}
          value={tab}
          onChange={setTab}
          label="Brand posts"
        />
      </div>
      <div className="mt-5">{tab === 'open' ? <OpenFeed /> : <MyApplications />}</div>
    </main>
  );
}

function OpenFeed() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get('category') ?? '';
  const q = params.get('q') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [search, setSearch] = useState(q);
  const result = usePaged(`${category}:${q}:${page}`, () => campaignsApi.open({ category: category || undefined, q: q || undefined, page }));

  useEffect(() => {
    catalogApi.get().then(setCatalog, () => setCatalog(null));
  }, []);

  const go = (next: { category?: string; q?: string; page?: number }) => {
    const qs = new URLSearchParams();
    const c = next.category ?? category;
    const text = next.q ?? q;
    if (c) qs.set('category', c);
    if (text) qs.set('q', text);
    if (next.page && next.page > 1) qs.set('page', String(next.page));
    router.push(qs.toString() ? `${pathname}?${qs}` : pathname);
  };

  if (result?.error?.code === 'CREATOR_NOT_LISTED') {
    return (
      <EmptyState
        art="badges"
        title="Brand posts open up once you’re approved"
        text={result.error.message}
        action={{ href: '/dashboard', label: 'See what’s left to do' }}
      />
    );
  }

  const total = result?.page?.pagination.total;

  return (
    <>
      <form
        role="search"
        className="glass flex items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          go({ q: search.trim(), page: 1 });
        }}
      >
        <Icon name="search" className="h-5 w-5 shrink-0" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          maxLength={80}
          placeholder="Search briefs, like “skincare reel” or “launch”"
          aria-label="Search post titles"
          className="w-full bg-transparent text-ink outline-none placeholder:text-ink/45"
        />
        <button type="submit" className={buttonClass('primary', 'shrink-0')}>
          Search
        </button>
      </form>

      {catalog && catalog.serviceCategories.length > 0 && (
        <div className="-mx-5 mt-4 overflow-x-auto px-5 pb-1">
          <div className="flex gap-2" role="group" aria-label="Type of content">
            {[{ slug: '', name: 'All types' }, ...catalog.serviceCategories].map((c) => {
              const active = category === c.slug;
              return (
                <button
                  key={c.slug || 'all'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => go({ category: c.slug, page: 1 })}
                  className={cx(
                    'whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ring-1 transition',
                    active ? 'bg-ink text-white ring-ink' : 'bg-white/80 text-ink/75 ring-brand-100 hover:bg-white hover:text-ink',
                  )}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {total !== undefined && total > 0 && (
        <p className="mt-5 text-sm font-semibold text-ink/60">
          {total} open {total === 1 ? 'brief' : 'briefs'}
          {q ? ` matching “${q}”` : ''}
        </p>
      )}

      <div className="mt-3">
        {!result ? (
          <CardSkeletons grid count={4} />
        ) : result.error ? (
          <Alert>{result.error.message}</Alert>
        ) : !result.page!.data.length ? (
          <EmptyState
            art="nothingFound"
            title={q || category ? 'No briefs match that' : 'No open briefs right now'}
            text={q || category ? 'Try another search or content type.' : 'New posts appear here as soon as our team approves them. Check back soon.'}
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {result.page!.data.map((c) => (
              <li key={c.id}>
                <OpenCampaignCard campaign={c} />
              </li>
            ))}
          </ul>
        )}
        {result?.page && <Pager page={page} totalPages={result.page.pagination.totalPages} onPage={(p) => go({ page: p })} />}
      </div>
    </>
  );
}

function OpenCampaignCard({ campaign: c }: { campaign: OpenCampaign }) {
  const budget = budgetText(c.budget?.minPaise, c.budget?.maxPaise);
  const spotsLeft = Math.max(0, c.creatorsNeeded - c.hiredCount);
  return (
    <Link
      href={`/dashboard/campaigns/${c.id}`}
      className="glass group relative flex h-full flex-col overflow-hidden rounded-[28px] p-5 transition hover:-translate-y-1 hover:shadow-xl"
    >
      {c.myApplication && (
        <span className="absolute right-4 top-4">
          <ApplicationStatusPill status={c.myApplication.status} />
        </span>
      )}
      <div className="flex items-center gap-3 pr-24">
        <BrandAvatar name={c.brand.name} />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{c.brand.name}</p>
          <p className="text-xs text-ink/55">Posted {formatDate(c.createdAt)}</p>
        </div>
      </div>

      <p className="mt-4 line-clamp-2 text-lg font-extrabold leading-snug text-ink group-hover:text-brand-700">{c.title}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {c.category && <TagChip icon="🎬">{c.category.name}</TagChip>}
        {c.niches.slice(0, 2).map((n) => (
          <TagChip key={n.slug}>{n.name}</TagChip>
        ))}
        {c.city && <TagChip icon="📍">{c.city}</TagChip>}
        {c.languages.length > 0 && <TagChip icon="🗣️">{c.languages.slice(0, 2).join(', ')}</TagChip>}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-linear-to-br from-emerald-50 to-white p-3 ring-1 ring-emerald-100">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">You earn</p>
          <p className="mt-0.5 font-extrabold text-ink">{budget ?? 'Your quote'}</p>
        </div>
        <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-brand-100">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/55">Spots</p>
          <p className="mt-0.5 font-extrabold text-ink">
            {spotsLeft} of {c.creatorsNeeded} open
          </p>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <div className="flex items-center gap-2">
          <Countdown iso={c.applyBy} />
          <span className="text-xs text-ink/55">{c.applicationsCount} applied</span>
        </div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-bold text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
          {c.myApplication ? 'View' : 'Apply'} →
        </span>
      </div>
    </Link>
  );
}

type MyApplicationRow = MyApplication & { campaign: { id: string; title: string; category: { name: string } | null; brand: { name: string }; closed: boolean } | null };

function MyApplications() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const result = usePaged<MyApplicationRow>(`mine:${page}`, () => campaignsApi.myApplications({ page }));

  if (!result) return <CardSkeletons />;
  if (result.error) return <Alert>{result.error.message}</Alert>;
  if (!result.page!.data.length) {
    return <EmptyState art="comments" title="No applications yet" text="Find a brief that fits your style and send your price and pitch. Brands hear from you straight away." />;
  }
  return (
    <>
      <ul className="space-y-3">
        {result.page!.data.map((a) => (
          <li key={a.id}>
            <Link
              href={a.orderId ? `/dashboard/orders/${a.orderId}` : a.campaign ? `/dashboard/campaigns/${a.campaign.id}` : '#'}
              className={cx(
                'glass group flex flex-wrap items-center gap-4 rounded-[28px] p-5 transition hover:-translate-y-0.5 hover:shadow-lg',
                a.status === 'hired' && 'ring-2 ring-emerald-300',
              )}
            >
              <BrandAvatar name={a.campaign?.brand.name ?? 'Brand'} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ApplicationStatusPill status={a.status} />
                  {a.campaign?.closed && a.status !== 'hired' && <TagChip>Post closed</TagChip>}
                </div>
                <p className="mt-1.5 truncate font-bold text-ink group-hover:text-brand-700">{a.campaign?.title ?? 'Post removed'}</p>
                <p className="text-sm text-ink/60">
                  {a.campaign?.brand.name}
                  {a.campaign?.category ? ` · ${a.campaign.category.name}` : ''} · applied {formatDate(a.createdAt)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-extrabold text-ink">{formatPaise(a.pricePaise)}</p>
                <p className={cx('text-xs font-semibold', a.status === 'hired' ? 'text-emerald-700' : 'text-ink/55')}>
                  {a.status === 'hired' ? 'Open the booking →' : `you earn · ${a.deliveryDays} ${a.deliveryDays === 1 ? 'day' : 'days'}`}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <Pager
        page={page}
        totalPages={result.page!.pagination.totalPages}
        onPage={(p) => router.push(p > 1 ? `${pathname}?tab=applications&page=${p}` : `${pathname}?tab=applications`)}
      />
    </>
  );
}
