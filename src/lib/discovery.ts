/**
 * Creator discovery: types, URL parameters and formatting, shared by server
 * and client components. Data loading lives in discovery.server.ts.
 */

export interface NamedRef {
  slug: string;
  name: string;
}

export interface PublicInstagram {
  /** "instagram": synced from the connected account; "manual": followers checked by our team */
  source: 'instagram' | 'manual';
  username?: string;
  profileUrl?: string;
  profilePictureUrl?: string;
  followersCount?: number;
  engagementRateBp?: number;
}

export interface CreatorCardData {
  id: string;
  name: string;
  bio?: string;
  city?: string;
  state?: string;
  languages: string[];
  niches: NamedRef[];
  instagram: PublicInstagram;
  startingPricePaise: number;
  activeServices: number;
  serviceCategories: NamedRef[];
  rating: Rating;
}

/** Brands' average (one decimal) and review count; no average without reviews. */
export interface Rating {
  average?: number;
  count: number;
}

export interface CreatorReview {
  id: string;
  rating: number;
  comment?: string;
  serviceTitle: string;
  brand: string;
  createdAt: string;
}

export interface CreatorReviewsPage {
  rating: Rating;
  breakdown: Record<'1' | '2' | '3' | '4' | '5', number>;
  data: CreatorReview[];
  pagination: Pagination;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CreatorSearchResult {
  data: CreatorCardData[];
  pagination: Pagination;
}

export interface PublicService {
  id: string;
  category: NamedRef | null;
  title: string;
  description?: string;
  pricePaise: number;
  deliveryDays: number;
  revisionsIncluded: number;
}

export interface PublicMedia {
  igMediaId: string;
  caption?: string;
  mediaType?: string;
  mediaProductType?: string;
  permalink?: string;
  thumbnailUrl?: string;
  mediaUrl?: string;
  postedAt?: string;
  likeCount?: number;
  commentsCount?: number;
}

export interface PublicCreator {
  creator: {
    id: string;
    name: string;
    bio?: string;
    city?: string;
    state?: string;
    languages: string[];
    niches: NamedRef[];
    joinedAt: string;
    rating: Rating;
    instagram: PublicInstagram & {
      accountType?: string;
      followsCount?: number;
      mediaCount?: number;
      avgLikes?: number;
      avgComments?: number;
      lastSyncedAt?: string;
    };
  };
  services: PublicService[];
  recentMedia: PublicMedia[];
}

export interface CityOption {
  city: string;
  state?: string;
  creators: number;
}

// ---------------------------------------------------------------------------
// URL parameters (/creators?niche=fashion&minPrice=2000...)
// ---------------------------------------------------------------------------

export const SORT_OPTIONS = [
  ['followers', 'Most followers'],
  ['engagement', 'Highest engagement'],
  ['rating', 'Top rated'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['newest', 'Newest'],
] as const;
export type SortValue = (typeof SORT_OPTIONS)[number][0];

export const FOLLOWER_OPTIONS = [
  ['1000', '1K+'],
  ['10000', '10K+'],
  ['50000', '50K+'],
  ['100000', '100K+'],
  ['500000', '500K+'],
  ['1000000', '1M+'],
] as const;

/** What the filter bar shows. Prices are whole rupees here; the API uses paise. */
export interface DiscoveryFilters {
  q: string;
  niche: string;
  category: string;
  city: string;
  language: string;
  followers: string;
  minPrice: string;
  maxPrice: string;
  sort: SortValue;
  page: number;
}

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

const wholeRupees = (value: string) => (/^\d{1,7}$/.test(value) ? value : '');

/** Reads the filters from the URL, dropping anything malformed. */
export function readFilters(params: RawParams): DiscoveryFilters {
  const sort = first(params.sort);
  const page = Number(first(params.page));
  const followers = first(params.followers);
  return {
    q: first(params.q).slice(0, 60),
    niche: first(params.niche).toLowerCase(),
    category: first(params.category).toLowerCase(),
    city: first(params.city).slice(0, 60),
    language: first(params.language),
    followers: FOLLOWER_OPTIONS.some(([v]) => v === followers) ? followers : '',
    minPrice: wholeRupees(first(params.minPrice)),
    maxPrice: wholeRupees(first(params.maxPrice)),
    sort: SORT_OPTIONS.some(([v]) => v === sort) ? (sort as SortValue) : 'followers',
    page: Number.isInteger(page) && page >= 1 && page <= 500 ? page : 1,
  };
}

/** The website URL for a set of filters. Defaults are left out so links stay short. */
export function filtersHref(filters: Partial<DiscoveryFilters>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === '' || (key === 'sort' && value === 'followers') || (key === 'page' && value === 1)) continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `/creators?${query}` : '/creators';
}

export function hasActiveFilters(filters: DiscoveryFilters): boolean {
  return Boolean(
    filters.q || filters.niche || filters.category || filters.city || filters.language || filters.followers || filters.minPrice || filters.maxPrice,
  );
}

const PAGE_SIZE = 24;

/** Converts the website filters into the API query string. */
export function apiQuery(filters: DiscoveryFilters): string {
  const params = new URLSearchParams({ sort: filters.sort, page: String(filters.page), limit: String(PAGE_SIZE) });
  if (filters.q) params.set('q', filters.q);
  if (filters.niche) params.set('niche', filters.niche);
  if (filters.category) params.set('category', filters.category);
  if (filters.city) params.set('city', filters.city);
  if (filters.language) params.set('language', filters.language);
  if (filters.followers) params.set('minFollowers', filters.followers);
  let min = filters.minPrice ? Number(filters.minPrice) * 100 : undefined;
  let max = filters.maxPrice ? Number(filters.maxPrice) * 100 : undefined;
  // A reversed range is almost certainly a typo; search the range the person meant
  if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
  if (min !== undefined) params.set('minPricePaise', String(min));
  if (max !== undefined) params.set('maxPricePaise', String(max));
  return params.toString();
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

/** 24500 → "24.5K" (Instagram's own style) */
export function formatCount(value: number | undefined): string {
  return value === undefined ? '—' : compact.format(value);
}

/** 260 basis points → "2.6%" */
export function formatEngagement(bp: number | undefined): string {
  return bp === undefined ? '—' : `${(bp / 100).toFixed(bp < 1000 ? 1 : 0)}%`;
}

export function formatLocation(city?: string, state?: string): string {
  return [city, state].filter(Boolean).join(', ');
}
