import Link from 'next/link';
import { Icon } from '@/components/brand/Icons';
import { Pill } from '@/components/ui';
import { formatCount, formatEngagement, formatLocation, type CreatorCardData } from '@/lib/discovery';
import { formatPaise } from '@/lib/money';
import { CreatorAvatar } from './RemoteImage';
import { RatingSummary } from './Stars';
import { VerifiedBadge } from './VerifiedBadge';

export function CreatorCard({ creator }: { creator: CreatorCardData }) {
  const { instagram } = creator;
  const location = formatLocation(creator.city, creator.state);
  return (
    <Link
      href={`/creators/${creator.id}`}
      className="glass group flex flex-col rounded-[28px] p-5 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60"
    >
      <div className="flex items-center gap-4">
        <CreatorAvatar name={creator.name} src={instagram.profilePictureUrl} />
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 font-bold text-ink">
            <span className="truncate group-hover:text-brand-700">{creator.name}</span>
            <VerifiedBadge source={instagram.source} compact />
          </h3>
          {instagram.username && <p className="truncate text-sm text-ink/60">@{instagram.username}</p>}
          {location && <p className="truncate text-sm text-ink/60">{location}</p>}
          <RatingSummary rating={creator.rating ?? { count: 0 }} compact className="mt-0.5 text-xs" />
        </div>
      </div>

      {creator.niches.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {creator.niches.map((niche) => (
            <Pill key={niche.slug}>{niche.name}</Pill>
          ))}
        </div>
      )}

      {creator.bio && <p className="mt-3 line-clamp-2 text-sm text-ink/70">{creator.bio}</p>}

      <dl className="mt-auto grid grid-cols-3 gap-2 border-t border-brand-100 pt-4 text-center">
        <div>
          <dt className="text-xs text-ink/55">Followers</dt>
          <dd className="font-bold text-ink">{formatCount(instagram.followersCount)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink/55">Engagement</dt>
          <dd className="font-bold text-ink">{formatEngagement(instagram.engagementRateBp)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink/55">From</dt>
          <dd className="font-bold text-brand-700">{formatPaise(creator.startingPricePaise)}</dd>
        </div>
      </dl>
      {creator.serviceCategories.length > 0 && (
        <p className="mt-3 flex items-center gap-1.5 truncate text-xs text-ink/55">
          <Icon name="bolt" className="h-3.5 w-3.5 shrink-0" />
          {creator.serviceCategories.map((c) => c.name).join(' · ')}
        </p>
      )}
    </Link>
  );
}

export function CreatorCardSkeleton() {
  return (
    <div className="glass flex h-72 flex-col rounded-[28px] p-5" aria-hidden="true">
      <div className="flex items-center gap-4">
        <span className="h-16 w-16 animate-pulse rounded-full bg-brand-100" />
        <div className="flex-1 space-y-2">
          <span className="block h-4 w-2/3 animate-pulse rounded-full bg-brand-100" />
          <span className="block h-3 w-1/2 animate-pulse rounded-full bg-brand-100/70" />
        </div>
      </div>
      <span className="mt-5 block h-3 w-full animate-pulse rounded-full bg-brand-100/70" />
      <span className="mt-2 block h-3 w-4/5 animate-pulse rounded-full bg-brand-100/70" />
      <span className="mt-auto block h-10 w-full animate-pulse rounded-2xl bg-brand-100/60" />
    </div>
  );
}
