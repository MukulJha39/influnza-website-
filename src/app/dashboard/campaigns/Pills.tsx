import type { ReactNode } from 'react';
import { cx } from '@/components/ui';
import type { ApplicationStatus, CampaignStatus } from '@/lib/api';
import { APPLICATION_STATUS_CLASS, APPLICATION_STATUS_LABELS, CAMPAIGN_STATUS_CLASS, CAMPAIGN_STATUS_LABELS } from '@/lib/campaigns';

const pill = 'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1';

export function CampaignStatusPill({ status }: { status: CampaignStatus }) {
  return <span className={cx(pill, CAMPAIGN_STATUS_CLASS[status])}>{CAMPAIGN_STATUS_LABELS[status]}</span>;
}

export function ApplicationStatusPill({ status }: { status: ApplicationStatus }) {
  return <span className={cx(pill, APPLICATION_STATUS_CLASS[status])}>{APPLICATION_STATUS_LABELS[status]}</span>;
}

export function MetaChip({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-ink/70 ring-1 ring-brand-100">{children}</span>;
}
