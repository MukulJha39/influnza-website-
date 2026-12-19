import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Art } from '@/components/brand/Art';
import { Icon, InstagramGlyph } from '@/components/brand/Icons';
import { CreatorAvatar, RemoteImage } from '@/components/discovery/RemoteImage';
import { VerifiedBadge } from '@/components/discovery/VerifiedBadge';
import { RatingSummary, Stars } from '@/components/discovery/Stars';
import { Alert, Pill, buttonClass } from '@/components/ui';
import {
  filtersHref,
  formatCount,
  formatEngagement,
  formatLocation,
  type PublicCreator,
  type PublicMedia,
  type PublicService,
} from '@/lib/discovery';
import { DiscoveryUnavailableError, getCreator, getCreatorReviews } from '@/lib/discovery.server';
import { formatPaise } from '@/lib/money';
import { AddToCartButton } from './AddToCartButton';
import { BookingPanel } from './BookingPanel';

export async function generateMetadata(props: PageProps<'/creators/[id]'>): Promise<Metadata> {
  const { id } = await props.params;
  const found = await getCreator(id).catch(() => null);
  if (!found) return { title: 'Creator' };
  const { creator, services } = found;
  const where = formatLocation(creator.city, creator.state);
  const from = services[0] ? ` Services from ${formatPaise(services[0].pricePaise)}.` : '';
  return {
    title: `${creator.name}${creator.instagram.username ? ` (@${creator.instagram.username})` : ''}`,
    description: `${creator.name} is a verified Instagram creator${where ? ` in ${where}` : ''} on Influnza.${from}`,
  };
}

export default function CreatorPage(props: PageProps<'/creators/[id]'>) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <Link href="/creators" className="text-sm font-semibold text-brand-700 hover:underline">
        ← All creators
      </Link>
      <Suspense fallback={<ProfileSkeleton />}>
        <CreatorProfile params={props.params} />
      </Suspense>
    </main>
  );
}

async function CreatorProfile({ params }: { params: PageProps<'/creators/[id]'>['params'] }) {
  const { id } = await params;
  let found: PublicCreator | null;
  try {
    found = await getCreator(id);
  } catch (error) {
    if (!(error instanceof DiscoveryUnavailableError)) throw error;
    return (
      <div className="mt-5">
        <Alert>{error.message}</Alert>
      </div>
    );
  }
  if (!found) notFound();

  const { creator, services, recentMedia } = found;
  const { instagram } = creator;
  const location = formatLocation(creator.city, creator.state);
  const fromInstagram = instagram.source === 'instagram';

  return (
    <>
      <section className="hero-panel relative mt-4 overflow-hidden rounded-[32px] p-6 sm:p-8">
        <Art name="hearts" float className="absolute -right-6 -top-6 hidden w-40 opacity-80 md:block" sizes="160px" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <CreatorAvatar name={creator.name} src={instagram.profilePictureUrl} size="h-24 w-24" />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{creator.name}</h1>
            <p className="mt-1 text-ink/70">
              {[instagram.username && `@${instagram.username}`, location].filter(Boolean).join(' · ')}
            </p>
            {creator.rating?.count > 0 && (
              <a href="#reviews" className="mt-1 inline-block hover:underline">
                <RatingSummary rating={creator.rating} />
              </a>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <VerifiedBadge source={instagram.source} />
              {creator.niches.map((niche) => (
                <Link key={niche.slug} href={filtersHref({ niche: niche.slug })}>
                  <Pill className="hover:bg-white">{niche.name}</Pill>
                </Link>
              ))}
            </div>
          </div>
          {instagram.profileUrl && (
            <a
              href={instagram.profileUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className={buttonClass('soft', 'self-start sm:self-center')}
            >
              <InstagramGlyph className="h-5 w-5" /> View on Instagram
            </a>
          )}
        </div>
      </section>

      <section className="glass mt-5 grid grid-cols-2 gap-y-4 rounded-[28px] py-5 sm:grid-cols-4 sm:divide-x sm:divide-brand-100">
        <Stat value={formatCount(instagram.followersCount)} label="Followers" />
        <Stat value={formatEngagement(instagram.engagementRateBp)} label="Engagement rate" />
        <Stat value={fromInstagram ? formatCount(instagram.avgLikes) : '—'} label="Average likes" />
        <Stat value={fromInstagram ? formatCount(instagram.mediaCount) : '—'} label="Posts" />
      </section>
      <p className="mt-2 px-2 text-xs text-ink/55">
        {fromInstagram
          ? `Synced from Instagram${instagram.lastSyncedAt ? ` on ${formatDate(instagram.lastSyncedAt)}` : ''}. Engagement is the average likes and comments on recent posts, divided by followers.`
          : 'Follower count checked by the Influnza team. Engagement data appears once the creator connects Instagram.'}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          {creator.bio && (
            <section>
              <h2 className="text-xl font-bold text-ink">About</h2>
              <p className="mt-3 whitespace-pre-line text-ink/80">{creator.bio}</p>
              {creator.languages.length > 0 && (
                <p className="mt-4 text-sm text-ink/60">
                  <span className="font-semibold text-ink">Creates in:</span> {creator.languages.join(', ')}
                </p>
              )}
            </section>
          )}

          {recentMedia.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-bold text-ink">Recent posts</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {recentMedia.map((media) => (
                  <MediaTile key={media.igMediaId} media={media} />
                ))}
              </div>
            </section>
          )}

          <Suspense fallback={null}>
            <Reviews creatorId={creator.id} />
          </Suspense>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-xl font-bold text-ink">Services</h2>
          <ul className="mt-4 space-y-3">
            {services.map((service) => (
              <ServiceItem key={service.id} service={service} creatorId={creator.id} />
            ))}
          </ul>
          <BookingPanel creatorId={creator.id} />
        </aside>
      </div>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center px-2 text-center">
      <span className="text-2xl font-extrabold text-ink">{value}</span>
      <span className="text-sm text-ink/60">{label}</span>
    </div>
  );
}

function ServiceItem({ service, creatorId }: { service: PublicService; creatorId: string }) {
  return (
    <li className="glass rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {service.category && <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{service.category.name}</p>}
          <h3 className="mt-0.5 font-bold text-ink">{service.title}</h3>
        </div>
        <p className="shrink-0 text-lg font-extrabold text-brand-700">{formatPaise(service.pricePaise)}</p>
      </div>
      {service.description && <p className="mt-2 whitespace-pre-line text-sm text-ink/70">{service.description}</p>}
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/60">
        <span className="inline-flex items-center gap-1">
          <Icon name="calendar" className="h-3.5 w-3.5" /> Delivered in {service.deliveryDays} {service.deliveryDays === 1 ? 'day' : 'days'}
        </span>
        <span className="inline-flex items-center gap-1">
          <Icon name="send" className="h-3.5 w-3.5" />
          {service.revisionsIncluded === 0
            ? 'No revisions'
            : `${service.revisionsIncluded} ${service.revisionsIncluded === 1 ? 'revision' : 'revisions'}`}
        </span>
      </p>
      <AddToCartButton serviceId={service.id} creatorId={creatorId} />
    </li>
  );
}

function MediaTile({ media }: { media: PublicMedia }) {
  const isVideo = media.mediaType === 'VIDEO';
  const src = isVideo ? media.thumbnailUrl : (media.mediaUrl ?? media.thumbnailUrl);
  const placeholder = (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-linear-to-br from-brand-100 to-brand-200 p-3 text-center">
      <InstagramGlyph className="h-8 w-8 opacity-80" />
      {media.caption && <span className="line-clamp-3 text-xs text-ink/70">{media.caption}</span>}
    </div>
  );
  const body = (
    <>
      <RemoteImage src={src} alt={media.caption ?? 'Instagram post'} className="h-full w-full object-cover" fallback={placeholder} />
      {media.mediaProductType === 'REELS' || isVideo ? (
        <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">Reel</span>
      ) : null}
      {media.likeCount !== undefined && (
        <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">
          ♥ {formatCount(media.likeCount)}
          {media.commentsCount !== undefined && ` · 💬 ${formatCount(media.commentsCount)}`}
        </span>
      )}
    </>
  );
  const className = 'relative block aspect-square overflow-hidden rounded-2xl ring-1 ring-white/80';
  return media.permalink ? (
    <a href={media.permalink} target="_blank" rel="noopener noreferrer nofollow" className={className}>
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function ProfileSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="hero-panel mt-4 h-44 animate-pulse rounded-[32px]" />
      <div className="glass mt-5 h-24 animate-pulse rounded-[28px]" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="glass h-64 animate-pulse rounded-[28px]" />
        <div className="glass h-64 animate-pulse rounded-[28px]" />
      </div>
    </div>
  );
}

/** Brands' reviews; hidden when there are none. */
async function Reviews({ creatorId }: { creatorId: string }) {
  const page = await getCreatorReviews(creatorId).catch(() => null);
  if (!page || page.rating.count === 0) return null;
  return (
    <section id="reviews" className="mt-10 scroll-mt-24">
      <h2 className="text-xl font-bold text-ink">Reviews from brands</h2>
      <div className="mt-3 flex flex-wrap items-center gap-6">
        <div>
          <p className="text-4xl font-extrabold text-ink">{page.rating.average?.toFixed(1)}</p>
          <RatingSummary rating={page.rating} />
        </div>
        <dl className="min-w-48 flex-1 space-y-1 text-xs text-ink/60">
          {(['5', '4', '3', '2', '1'] as const).map((stars) => (
            <div key={stars} className="flex items-center gap-2">
              <dt className="w-10">{stars} star</dt>
              <dd className="h-2 flex-1 overflow-hidden rounded-full bg-brand-100">
                <span
                  className="block h-full rounded-full bg-amber-400"
                  style={{ width: `${(page.breakdown[stars] / page.rating.count) * 100}%` }}
                />
              </dd>
              <dd className="w-6 text-right">{page.breakdown[stars]}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ul className="mt-5 space-y-3">
        {page.data.map((review) => (
          <li key={review.id} className="glass rounded-3xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Stars value={review.rating} className="text-base" />
              <span className="text-xs text-ink/55">
                {review.brand} · {formatDate(review.createdAt)}
              </span>
            </div>
            <span className="sr-only">{review.rating} out of 5</span>
            {review.comment && <p className="mt-2 whitespace-pre-line text-sm text-ink/80">{review.comment}</p>}
            <p className="mt-2 text-xs text-ink/50">{review.serviceTitle}</p>
          </li>
        ))}
      </ul>
      {page.pagination.total > page.data.length && (
        <p className="mt-3 text-sm text-ink/55">Showing the latest {page.data.length} of {page.pagination.total} reviews.</p>
      )}
    </section>
  );
}
