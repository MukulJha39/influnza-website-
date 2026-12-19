/**
 * Server-side data loading for the /creators pages.
 *
 * The pages render on the server so they can be indexed and shared. Responses
 * are cached briefly with `use cache`, which also keeps the number of requests
 * the website server makes to the API (all from one IP) low.
 * Import this only from server components.
 */
import { cacheLife } from 'next/cache';
import { API_BASE_URL, type Catalog } from './api';
import type { CityOption, CreatorReviewsPage, CreatorSearchResult, PublicCreator } from './discovery';

/** Lets the website server reach the API on an internal address in production. */
const SERVER_API_BASE_URL = process.env.API_INTERNAL_BASE_URL || API_BASE_URL;

export class DiscoveryUnavailableError extends Error {
  constructor(message = 'Creator search is unavailable right now. Please try again in a moment.') {
    super(message);
    this.name = 'DiscoveryUnavailableError';
  }
}

async function getJson<T>(path: string): Promise<{ status: number; body: T | null }> {
  let response: Response;
  try {
    response = await fetch(`${SERVER_API_BASE_URL}${path}`, { headers: { Accept: 'application/json' } });
  } catch {
    throw new DiscoveryUnavailableError();
  }
  if (response.status === 404) return { status: 404, body: null };
  if (!response.ok) throw new DiscoveryUnavailableError();
  return { status: response.status, body: (await response.json()) as T };
}

export async function searchCreators(query: string): Promise<CreatorSearchResult> {
  'use cache';
  cacheLife({ stale: 30, revalidate: 30, expire: 300 });
  const { body } = await getJson<CreatorSearchResult>(`/discovery/creators?${query}`);
  return body!;
}

/** Null when the creator does not exist or is not listed. */
export async function getCreator(id: string): Promise<PublicCreator | null> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 600 });
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const { body } = await getJson<PublicCreator>(`/discovery/creators/${id}`);
  return body;
}

export async function getCities(): Promise<CityOption[]> {
  'use cache';
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  const { body } = await getJson<{ cities: CityOption[] }>('/discovery/filters');
  return body?.cities ?? [];
}

export async function getCatalog(): Promise<Catalog> {
  'use cache';
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  const { body } = await getJson<Catalog>('/catalog');
  return body!;
}

/** The first page of a listed creator's reviews; null when not listed. */
export async function getCreatorReviews(id: string): Promise<CreatorReviewsPage | null> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 600 });
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  const { body } = await getJson<CreatorReviewsPage>(`/discovery/creators/${id}/reviews?limit=6`);
  return body;
}
