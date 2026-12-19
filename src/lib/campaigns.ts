import type { ApplicationStatus, CampaignStatus, OwnCampaign } from './api';
import { formatPaise } from './money';

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  pending_review: 'Waiting for approval',
  open: 'Live',
  rejected: 'Changes needed',
  closed: 'Closed',
};

export const CAMPAIGN_STATUS_CLASS: Record<CampaignStatus, string> = {
  pending_review: 'bg-amber-50 text-amber-700 ring-amber-200',
  open: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
  closed: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  declined: 'Not selected',
  withdrawn: 'Withdrawn',
  hired: 'Hired',
};

export const APPLICATION_STATUS_CLASS: Record<ApplicationStatus, string> = {
  applied: 'bg-sky-50 text-sky-700 ring-sky-200',
  shortlisted: 'bg-brand-50 text-brand-700 ring-brand-200',
  declined: 'bg-slate-100 text-slate-600 ring-slate-200',
  withdrawn: 'bg-slate-100 text-slate-600 ring-slate-200',
  hired: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

export const CLOSED_REASON_LABELS: Record<NonNullable<NonNullable<OwnCampaign['closed']>['reason']>, string> = {
  brand: 'You closed this post',
  admin: 'Closed by the Influnza team',
  filled: 'Every place has been filled',
};

/** "₹5,000 – ₹10,000", "Up to ₹10,000", "From ₹5,000", or null when there is no budget. */
export function budgetText(min?: number, max?: number): string | null {
  if (min !== undefined && max !== undefined) return min === max ? formatPaise(min) : `${formatPaise(min)} – ${formatPaise(max)}`;
  if (max !== undefined) return `Up to ${formatPaise(max)}`;
  if (min !== undefined) return `From ${formatPaise(min)}`;
  return null;
}

/** A yyyy-mm-dd date (India) as the end of that day, for the application deadline. */
export function endOfDayIst(date: string): string {
  return new Date(`${date}T23:59:00+05:30`).toISOString();
}

/** An ISO time as yyyy-mm-dd in India time, for date inputs. */
export function istDateInput(iso: string | Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
}
