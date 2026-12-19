import { Icon } from '@/components/brand/Icons';
import type { PublicInstagram } from '@/lib/discovery';

const LABELS: Record<PublicInstagram['source'], { short: string; long: string }> = {
  instagram: {
    short: 'Verified: Instagram connected',
    long: 'Instagram connected. Numbers are synced from the account.',
  },
  manual: {
    short: 'Verified by Influnza',
    long: 'Instagram account checked by our team. Follower count as checked.',
  },
};

/** Every listed creator is verified; this says how. */
export function VerifiedBadge({ source, compact }: { source: PublicInstagram['source']; compact?: boolean }) {
  const label = LABELS[source];
  if (compact) {
    return (
      <span title={label.long} className="shrink-0">
        <Icon name="shield" className="h-4 w-4" />
        <span className="sr-only">{label.short}</span>
      </span>
    );
  }
  return (
    <span
      title={label.long}
      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200"
    >
      <Icon name="shield" className="h-3.5 w-3.5" /> {label.short}
    </span>
  );
}
