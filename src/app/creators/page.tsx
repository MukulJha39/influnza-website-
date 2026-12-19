import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Art } from '@/components/brand/Art';
import { CreatorCard, CreatorCardSkeleton } from '@/components/discovery/CreatorCard';
import { Alert, buttonClass, cx } from '@/components/ui';
import { apiQuery, filtersHref, hasActiveFilters, readFilters, type DiscoveryFilters, type Pagination } from '@/lib/discovery';
import { DiscoveryUnavailableError, getCatalog, getCities, searchCreators } from '@/lib/discovery.server';
import { CreatorFilters } from './CreatorFilters';

export const metadata: Metadata = {
  title: 'Find Instagram creators',
  description:
    'Browse verified Instagram creators across India by niche, city, language and price, and see their service menus with fixed prices.',
};

export default function CreatorsPage(props: PageProps<'/creators'>) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <header className="relative mb-6 overflow-hidden rounded-[32px] bg-white shadow-[0_24px_50px_-28px_rgba(98,36,204,.5)] ring-1 ring-white">
        <Art
          name="girlBanner"
          flat
          eager
          className="absolute inset-y-0 right-0 hidden h-full w-auto max-w-none sm:block"
          sizes="(max-width: 1024px) 80vw, 700px"
        />
        <div className="absolute inset-0 hidden bg-linear-to-r from-white via-white/80 to-transparent sm:block" aria-hidden="true" />
        <div className="relative max-w-xl p-7 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 ring-1 ring-brand-100">
            Discover
          </span>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight text-ink sm:text-5xl">
            Find <span className="text-gradient">Instagram creators</span>
          </h1>
          <p className="mt-3 max-w-md text-ink/70">
            Every creator here is verified, approved by our team and sells services at fixed prices.
          </p>
        </div>
      </header>
      <Suspense fallback={<DiscoverySkeleton />}>
        <Discovery searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Discovery({ searchParams }: { searchParams: PageProps<'/creators'>['searchParams'] }) {
  const filters = readFilters(await searchParams);
  let loaded;
  try {
    loaded = await Promise.all([searchCreators(apiQuery(filters)), getCatalog(), getCities()]);
  } catch (error) {
    if (!(error instanceof DiscoveryUnavailableError)) throw error;
    return <Alert>{error.message}</Alert>;
  }
  const [results, catalog, cities] = loaded;

  return (
    <>
      <CreatorFilters
        filters={filters}
        niches={catalog.niches}
        categories={catalog.serviceCategories}
        languages={catalog.languages}
        cities={cities}
      />

      <p className="mt-6 text-sm text-ink/60" aria-live="polite">
        {results.pagination.total === 1 ? '1 creator' : `${results.pagination.total.toLocaleString('en-IN')} creators`}
        {hasActiveFilters(filters) ? ' match your filters' : ''}
      </p>

      {results.data.length ? (
        <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.data.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </div>
      ) : (
        <EmptyState filters={filters} beyondLastPage={results.pagination.total > 0} />
      )}

      <Pager filters={filters} pagination={results.pagination} />
    </>
  );
}

function EmptyState({ filters, beyondLastPage }: { filters: DiscoveryFilters; beyondLastPage: boolean }) {
  if (beyondLastPage) {
    return (
      <div className="glass mt-3 rounded-[28px] p-8 text-center">
        <p className="font-semibold text-ink">There are no more creators on this page.</p>
        <Link href={filtersHref({ ...filters, page: 1 })} className={buttonClass('soft', 'mt-4')}>
          Back to the first page
        </Link>
      </div>
    );
  }
  return (
    <div className="glass mt-3 flex flex-col items-center rounded-[28px] p-8 text-center">
      <Art
        name={hasActiveFilters(filters) ? 'nothingFound' : 'boyCamera'}
        float
        className="mb-4 w-56"
        sizes="224px"
      />
      <p className="font-semibold text-ink">
        {hasActiveFilters(filters) ? 'No creators match these filters yet.' : 'No creators are listed yet. Check back soon.'}
      </p>
      {hasActiveFilters(filters) && (
        <>
          <p className="mt-1 text-sm text-ink/60">Try a wider price range, another city or fewer filters.</p>
          <Link href="/creators" className={buttonClass('soft', 'mt-4')}>
            Clear filters
          </Link>
        </>
      )}
    </div>
  );
}

function Pager({ filters, pagination }: { filters: DiscoveryFilters; pagination: Pagination }) {
  if (pagination.totalPages <= 1) return null;
  const { page, totalPages } = pagination;
  const link = (target: number, label: string, disabled: boolean) =>
    disabled ? (
      <span className={cx(buttonClass('soft'), 'pointer-events-none opacity-50')} aria-disabled="true">
        {label}
      </span>
    ) : (
      <Link href={filtersHref({ ...filters, page: target })} className={buttonClass('soft')} rel={target < page ? 'prev' : 'next'}>
        {label}
      </Link>
    );
  return (
    <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Pages">
      {link(page - 1, '← Previous', page <= 1)}
      <span className="text-sm text-ink/60">
        Page {page} of {totalPages}
      </span>
      {link(page + 1, 'Next →', page >= totalPages)}
    </nav>
  );
}

function DiscoverySkeleton() {
  return (
    <>
      <div className="glass h-44 animate-pulse rounded-[28px]" aria-hidden="true" />
      <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <CreatorCardSkeleton key={i} />
        ))}
      </div>
      <span className="sr-only" role="status">
        Loading creators
      </span>
    </>
  );
}
