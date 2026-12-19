'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition, type FormEvent } from 'react';
import { Icon } from '@/components/brand/Icons';
import { Select, Spinner, buttonClass } from '@/components/ui';
import type { Niche, ServiceCategory } from '@/lib/api';
import {
  FOLLOWER_OPTIONS,
  SORT_OPTIONS,
  filtersHref,
  hasActiveFilters,
  type CityOption,
  type DiscoveryFilters,
} from '@/lib/discovery';

interface Props {
  filters: DiscoveryFilters;
  niches: Niche[];
  categories: ServiceCategory[];
  languages: string[];
  cities: CityOption[];
}

const FIELDS = ['q', 'niche', 'category', 'city', 'language', 'followers', 'minPrice', 'maxPrice', 'sort'] as const;

/**
 * Search and filters for /creators. Dropdowns apply as soon as they change;
 * text and price fields apply on Enter or "Search". Without JavaScript the
 * form still works as a plain GET form.
 */
export function CreatorFilters({ filters, niches, categories, languages, cities }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function apply(form: HTMLFormElement) {
    const data = new FormData(form);
    const next: Partial<DiscoveryFilters> = {};
    for (const field of FIELDS) {
      const value = String(data.get(field) ?? '').trim();
      if (value) (next as Record<string, string>)[field] = value;
    }
    // Any change starts again from the first page
    startTransition(() => router.push(filtersHref(next), { scroll: false }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    apply(event.currentTarget);
  }

  const cityOptions = filters.city && !cities.some((c) => c.city.toLowerCase() === filters.city.toLowerCase())
    ? [{ city: filters.city, creators: 0 }, ...cities]
    : cities;
  const onSelect = (event: { currentTarget: HTMLSelectElement }) => event.currentTarget.form && apply(event.currentTarget.form);

  return (
    // Keyed by the URL so the fields reset when filters change elsewhere (e.g. "Clear filters")
    <form key={filtersHref(filters)} action="/creators" method="get" onSubmit={onSubmit} className="glass rounded-[28px] p-4 sm:p-5" role="search">
      <div className="flex items-center gap-3 rounded-full bg-white/90 py-1.5 pl-5 pr-1.5 ring-1 ring-brand-100 focus-within:ring-4 focus-within:ring-brand-200">
        <Icon name="search" className="h-5 w-5 shrink-0" />
        <input
          name="q"
          type="search"
          defaultValue={filters.q}
          maxLength={60}
          placeholder="Search by name, @handle, city or niche"
          aria-label="Search creators"
          className="w-full bg-transparent text-ink outline-none placeholder:text-ink/45"
        />
        <button type="submit" className={buttonClass('primary', 'shrink-0')} disabled={pending}>
          {pending ? <Spinner className="h-4 w-4" /> : null}
          Search
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        <Select id="f-niche" name="niche" label="Niche" defaultValue={filters.niche} onChange={onSelect}>
          <option value="">All niches</option>
          {niches.map((n) => (
            <option key={n.slug} value={n.slug}>
              {n.name}
            </option>
          ))}
        </Select>
        <Select id="f-category" name="category" label="Service" defaultValue={filters.category} onChange={onSelect}>
          <option value="">Any service</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select id="f-city" name="city" label="City" defaultValue={filters.city} onChange={onSelect}>
          <option value="">All cities</option>
          {cityOptions.map((c) => (
            <option key={`${c.city}|${c.state ?? ''}`} value={c.city}>
              {c.creators ? `${c.city} (${c.creators})` : c.city}
            </option>
          ))}
        </Select>
        <Select id="f-language" name="language" label="Language" defaultValue={filters.language} onChange={onSelect}>
          <option value="">Any language</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </Select>
        <Select id="f-followers" name="followers" label="Followers" defaultValue={filters.followers} onChange={onSelect}>
          <option value="">Any size</option>
          {FOLLOWER_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <fieldset className="col-span-2 sm:col-span-1">
          <legend className="mb-1.5 block text-sm font-semibold text-ink">Price (₹)</legend>
          <div className="flex items-center gap-1.5">
            <input
              name="minPrice"
              inputMode="numeric"
              pattern="\d*"
              defaultValue={filters.minPrice}
              placeholder="Min"
              aria-label="Minimum price in rupees"
              className="w-full min-w-0 rounded-2xl bg-white/90 px-3 py-3 text-ink outline-none ring-1 ring-brand-100 placeholder:text-ink/35 focus:ring-4 focus:ring-brand-200"
            />
            <span className="text-ink/40" aria-hidden="true">–</span>
            <input
              name="maxPrice"
              inputMode="numeric"
              pattern="\d*"
              defaultValue={filters.maxPrice}
              placeholder="Max"
              aria-label="Maximum price in rupees"
              className="w-full min-w-0 rounded-2xl bg-white/90 px-3 py-3 text-ink outline-none ring-1 ring-brand-100 placeholder:text-ink/35 focus:ring-4 focus:ring-brand-200"
            />
          </div>
        </fieldset>
        <Select id="f-sort" name="sort" label="Sort by" defaultValue={filters.sort} onChange={onSelect}>
          {SORT_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      {hasActiveFilters(filters) && (
        <div className="mt-3 flex justify-end">
          <Link href={filtersHref({ sort: filters.sort })} scroll={false} className="text-sm font-semibold text-brand-700 hover:underline">
            Clear filters
          </Link>
        </div>
      )}
    </form>
  );
}
