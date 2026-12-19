import { cx } from '@/components/ui';
import type { Rating } from '@/lib/discovery';

/** Five stars filled to the nearest half; decorative, so the label carries the meaning. */
export function Stars({ value, className }: { value: number; className?: string }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className={cx('inline-flex text-amber-500', className)} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = rounded >= n ? 1 : rounded >= n - 0.5 ? 0.5 : 0;
        return (
          <svg key={n} viewBox="0 0 20 20" className="h-[1em] w-[1em]">
            <defs>
              <linearGradient id={`star-${n}-${fill}`}>
                <stop offset={`${fill * 100}%`} stopColor="currentColor" />
                <stop offset={`${fill * 100}%`} stopColor="#e5e7eb" />
              </linearGradient>
            </defs>
            <path
              fill={`url(#star-${n}-${fill})`}
              d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z"
            />
          </svg>
        );
      })}
    </span>
  );
}

/** "★★★★½ 4.6 (12 reviews)", or "New" with no reviews. */
export function RatingSummary({ rating, className, compact = false }: { rating: Rating; className?: string; compact?: boolean }) {
  if (!rating.count || rating.average === undefined) {
    return compact ? null : <span className={cx('text-sm text-ink/55', className)}>No reviews yet</span>;
  }
  return (
    <span className={cx('inline-flex items-center gap-1.5 text-sm', className)}>
      <Stars value={rating.average} />
      <span className="font-bold text-ink">{rating.average.toFixed(1)}</span>
      <span className="text-ink/55">
        ({rating.count}
        {compact ? '' : rating.count === 1 ? ' review' : ' reviews'})
      </span>
      <span className="sr-only">
        Rated {rating.average.toFixed(1)} out of 5 from {rating.count} {rating.count === 1 ? 'review' : 'reviews'}
      </span>
    </span>
  );
}
