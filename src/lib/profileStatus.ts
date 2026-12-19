import type { ReviewStatus } from './api';

export const REVIEW_LABELS: Record<ReviewStatus, string> = {
  draft: 'Draft',
  submitted: 'In review',
  approved: 'Approved',
  changes_requested: 'Changes requested',
  rejected: 'Not approved',
  suspended: 'Suspended',
};

export const REVIEW_PILL_CLASS: Record<ReviewStatus, string> = {
  draft: '',
  submitted: 'bg-amber-50 text-amber-700 ring-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  changes_requested: 'bg-amber-50 text-amber-700 ring-amber-200',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
  suspended: 'bg-rose-50 text-rose-700 ring-rose-200',
};

/** Statuses from which the creator may (re)submit the profile. */
export const SUBMITTABLE: ReadonlySet<ReviewStatus> = new Set(['draft', 'changes_requested', 'rejected']);
