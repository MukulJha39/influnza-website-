import type { OrderStatus, OrderSummary } from './api';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  awaiting_acceptance: 'Waiting for creator',
  awaiting_payment: 'Balance due',
  in_progress: 'In progress',
  draft_submitted: 'Draft to review',
  revision_requested: 'Revision requested',
  approved: 'Approved, posting',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const ORDER_STATUS_CLASS: Record<OrderStatus, string> = {
  awaiting_acceptance: 'bg-amber-50 text-amber-700 ring-amber-200',
  awaiting_payment: 'bg-rose-50 text-rose-700 ring-rose-200',
  in_progress: 'bg-sky-50 text-sky-700 ring-sky-200',
  draft_submitted: 'bg-brand-50 text-brand-700 ring-brand-200',
  revision_requested: 'bg-orange-50 text-orange-700 ring-orange-200',
  approved: 'bg-teal-50 text-teal-700 ring-teal-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export const CANCEL_REASON_LABELS: Record<string, string> = {
  creator_declined: 'The creator declined the order',
  accept_timeout: 'The creator did not accept within 48 hours',
  buyer_cancelled: 'Cancelled by the brand',
  payment_timeout: 'Cancelled because the balance was not paid within 48 hours',
  late_delivery: 'Cancelled because the creator missed the deadline',
  admin: 'Cancelled by Influnza support',
  dispute: 'Cancelled by Influnza support to resolve a dispute',
};

export const DISPUTE_REASONS: Array<{ value: import('./api').DisputeReason; label: string; for: Array<'buyer' | 'creator'> }> = [
  { value: 'not_delivered', label: 'The work has not been delivered', for: ['buyer'] },
  { value: 'poor_quality', label: 'The quality is not acceptable', for: ['buyer'] },
  { value: 'not_as_briefed', label: 'It does not follow the brief', for: ['buyer'] },
  { value: 'brand_unresponsive', label: 'The brand is not responding', for: ['creator'] },
  { value: 'scope_change', label: 'The brand wants work beyond the brief', for: ['creator'] },
  { value: 'other', label: 'Something else', for: ['buyer', 'creator'] },
];

const EVENT_LABELS: Record<string, string> = {
  placed: 'Order placed, booking amount paid',
  accepted: 'Creator accepted the order',
  balance_paid: 'Balance paid, work started',
  draft_submitted: 'Creator shared a draft',
  revision_requested: 'Brand asked for a revision',
  approved: 'Brand approved the draft',
  auto_approved: 'Draft approved automatically after 72 hours',
  posted: 'Creator shared the live post',
  completed: 'Order completed',
  cancelled: 'Order cancelled',
  refund_processed: 'Refund processed',
  refund_started: 'Refund started',
  refund_failed: 'Refund attempt failed',
  dispute_opened: 'Dispute opened, order paused',
  dispute_resolved: 'Dispute resolved by Influnza support',
  reviewed: 'Brand rated the creator',
  hired: 'Brand hired the creator from a campaign post',
};

export function eventLabel(type: string): string {
  return EVENT_LABELS[type] ?? type.replace(/_/g, ' ');
}

/** Tabs for the order lists. Groups match the API's status groups. */
export const ORDER_TABS = [
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
] as const;

const ACTIVE: OrderStatus[] = ['awaiting_acceptance', 'awaiting_payment', 'in_progress', 'draft_submitted', 'revision_requested', 'approved'];

export function countFor(counts: Partial<Record<OrderStatus, number>>, tab: string): number {
  const statuses = tab === 'active' ? ACTIVE : [tab as OrderStatus];
  return statuses.reduce((sum, s) => sum + (counts[s] ?? 0), 0);
}

const dateTime = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const dateOnly = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function formatDateTime(iso?: string): string {
  return iso ? dateTime.format(new Date(iso)) : '—';
}

export function formatDate(iso?: string): string {
  return iso ? dateOnly.format(new Date(iso)) : '—';
}

/** "in 2 days", "in 5 hours", "3 hours ago" */
export function relativeTime(iso: string, now = Date.now()): string {
  const diff = new Date(iso).getTime() - now;
  const abs = Math.abs(diff);
  const hours = Math.round(abs / 3_600_000);
  const text = hours < 1 ? 'less than an hour' : hours < 48 ? `${hours} ${hours === 1 ? 'hour' : 'hours'}` : `${Math.round(hours / 24)} days`;
  return diff >= 0 ? `in ${text}` : `${text} ago`;
}

/** The deadline that matters right now, phrased for whoever is looking. */
export function currentDeadline(order: OrderSummary, viewer: 'buyer' | 'creator'): { label: string; at: string } | null {
  switch (order.status) {
    case 'awaiting_acceptance':
      return order.acceptBy ? { label: viewer === 'creator' ? 'Accept by' : 'Creator must accept by', at: order.acceptBy } : null;
    case 'awaiting_payment':
      return order.payBy ? { label: viewer === 'buyer' ? 'Pay the balance by' : 'Brand pays the balance by', at: order.payBy } : null;
    case 'in_progress':
    case 'revision_requested':
      return order.deliverBy ? { label: 'Draft due', at: order.deliverBy } : null;
    case 'draft_submitted':
      return order.reviewBy ? { label: viewer === 'buyer' ? 'Review by' : 'Brand reviews by', at: order.reviewBy } : null;
    case 'approved':
      return order.postBy ? { label: 'Post due', at: order.postBy } : null;
    default:
      return null;
  }
}

/** Only allow same-site paths as a post-login destination. */
export function safeNextPath(value: string | null | undefined): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null;
  return value;
}
