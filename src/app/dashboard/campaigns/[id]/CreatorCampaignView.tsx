'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Art } from '@/components/brand/Art';
import { Alert, Button, Field, Spinner, TextArea, buttonClass, cx } from '@/components/ui';
import { ApiError, campaignsApi, type ApplicationInput, type MyApplication, type OpenCampaign } from '@/lib/api';
import { formatPaise, paiseToRupeesInput, rupeesToPaise } from '@/lib/money';
import { formatDate, formatDateTime } from '@/lib/orders';
import { BackLink, BrandAvatar, TagChip } from '../CampaignUi';
import { ApplicationStatusPill } from '../Pills';
import { BriefCard, CampaignFacts } from './CampaignDetails';

export function CreatorCampaignView({ id }: { id: string }) {
  const [campaign, setCampaign] = useState<OpenCampaign | null>(null);
  const [loadError, setLoadError] = useState<ApiError | null>(null);

  useEffect(() => {
    campaignsApi.getOpen(id).then(({ campaign: c }) => setCampaign(c), setLoadError);
  }, [id]);

  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-6xl px-5 py-10">
        <BackLink href="/dashboard/campaigns">Brand posts</BackLink>
        <div className="mt-4">
          <Alert>{loadError.status === 404 ? 'This post is no longer available.' : loadError.message}</Alert>
        </div>
      </main>
    );
  }
  if (!campaign) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
        <Spinner />
      </div>
    );
  }

  const setApplication = (application: MyApplication) => setCampaign((c) => (c ? { ...c, myApplication: application } : c));

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <BackLink href="/dashboard/campaigns">Brand posts</BackLink>

      <section className="hero-panel relative mt-3 overflow-hidden rounded-[32px] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <BrandAvatar name={campaign.brand.name} size="h-14 w-14 text-xl" />
          <div>
            <p className="font-bold text-ink">{campaign.brand.name}</p>
            <p className="text-xs text-ink/60">Posted {formatDate(campaign.createdAt)}</p>
          </div>
          {campaign.myApplication && (
            <span className="ml-auto">
              <ApplicationStatusPill status={campaign.myApplication.status} />
            </span>
          )}
        </div>
        <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{campaign.title}</h1>
        {campaign.category && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <TagChip icon="🎬">{campaign.category.name}</TagChip>
          </div>
        )}
        <div className="mt-6">
          <CampaignFacts campaign={campaign} budget={{ min: campaign.budget?.minPaise, max: campaign.budget?.maxPaise, label: 'You earn' }} />
        </div>
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <BriefCard campaign={campaign} />
        <aside className="lg:sticky lg:top-6">
          {campaign.myApplication ? (
            <ApplicationPanel campaign={campaign} application={campaign.myApplication} onChange={setApplication} />
          ) : campaign.acceptingApplications ? (
            <ApplyCard>
              <ApplicationForm campaignId={campaign.id} onSaved={setApplication} />
            </ApplyCard>
          ) : (
            <div className="glass rounded-[28px] p-6 text-center">
              <Art name="bookingsCalendar" className="mx-auto w-28" sizes="112px" />
              <p className="mt-3 font-bold text-ink">Applications have closed</p>
              <p className="mt-1 text-sm text-ink/60">Keep an eye on Brand posts for new briefs.</p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

function ApplyCard({ title = 'Apply for this brief', children }: { title?: string; children: ReactNode }) {
  return (
    <section className="glass overflow-hidden rounded-[28px]">
      <div className="bg-linear-to-r from-brand-600 to-fuchsia-500 px-6 py-4 text-white">
        <h2 className="text-lg font-extrabold">{title}</h2>
        <p className="text-sm text-white/85">Quote your price. If you’re hired, it’s a confirmed booking.</p>
      </div>
      <div className="p-6">{children}</div>
    </section>
  );
}

function ApplicationPanel({ campaign, application: a, onChange }: { campaign: OpenCampaign; application: MyApplication; onChange: (a: MyApplication) => void }) {
  const [editing, setEditing] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [error, setError] = useState('');
  const canReapply = a.status === 'withdrawn' && campaign.acceptingApplications;

  async function withdraw() {
    if (!window.confirm('Withdraw your application? You can apply again while the post is open.')) return;
    setWithdrawing(true);
    setError('');
    try {
      const { application } = await campaignsApi.withdraw(a.id);
      onChange(application);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setWithdrawing(false);
    }
  }

  if (editing || canReapply) {
    return (
      <ApplyCard title={canReapply ? 'Apply again' : 'Edit your application'}>
        <ApplicationForm
          campaignId={campaign.id}
          application={a}
          onSaved={(next) => {
            setEditing(false);
            onChange(next);
          }}
          onCancel={canReapply ? undefined : () => setEditing(false)}
        />
      </ApplyCard>
    );
  }

  const banner = {
    applied: { emoji: '📨', title: 'Application sent', text: 'The brand has it. We’ll let you know as soon as they decide.', tone: 'from-sky-500 to-brand-600' },
    shortlisted: { emoji: '⭐', title: 'You’re shortlisted!', text: 'The brand likes your pitch and may hire you soon.', tone: 'from-brand-600 to-fuchsia-500' },
    hired: { emoji: '🎉', title: 'You’re hired!', text: 'The order is accepted. Start once the brand pays the balance.', tone: 'from-emerald-500 to-teal-500' },
    declined: { emoji: '🙏', title: 'Not this time', text: 'The brand went with other creators.', tone: 'from-slate-400 to-slate-500' },
    withdrawn: { emoji: '↩️', title: 'Withdrawn', text: 'You withdrew, and this post no longer takes applications.', tone: 'from-slate-400 to-slate-500' },
  }[a.status];

  return (
    <section className="glass overflow-hidden rounded-[28px]">
      <div className={cx('bg-linear-to-r px-6 py-5 text-white', banner.tone)}>
        <p className="text-2xl" aria-hidden="true">
          {banner.emoji}
        </p>
        <h2 className="mt-1 text-lg font-extrabold">{banner.title}</h2>
        <p className="text-sm text-white/90">{banner.text}</p>
      </div>
      <div className="p-6">
        {a.status === 'declined' && a.declineNote && (
          <p className="mb-4 rounded-2xl bg-white/80 p-3 text-sm text-ink/75 ring-1 ring-brand-100">Brand’s note: “{a.declineNote}”</p>
        )}
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-emerald-50 p-3 ring-1 ring-emerald-100">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">You earn</dt>
            <dd className="font-extrabold text-ink">{formatPaise(a.pricePaise)}</dd>
          </div>
          <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-brand-100">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink/55">Delivery</dt>
            <dd className="font-extrabold text-ink">
              {a.deliveryDays} {a.deliveryDays === 1 ? 'day' : 'days'}
            </dd>
          </div>
          <div className="rounded-2xl bg-white/80 p-3 ring-1 ring-brand-100">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink/55">Revisions</dt>
            <dd className="font-extrabold text-ink">{a.revisionsIncluded}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-ink/55">Your pitch</p>
        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink/80">{a.pitch}</p>
        <p className="mt-3 text-xs text-ink/50">Sent {formatDateTime(a.createdAt)}</p>

        {error && (
          <div className="mt-4">
            <Alert>{error}</Alert>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {a.status === 'hired' && a.orderId && (
            <Link href={`/dashboard/orders/${a.orderId}`} className={buttonClass('primary', 'w-full')}>
              Open the booking →
            </Link>
          )}
          {a.status === 'applied' && campaign.acceptingApplications && (
            <Button variant="soft" onClick={() => setEditing(true)}>
              Edit
            </Button>
          )}
          {(a.status === 'applied' || a.status === 'shortlisted') && (
            <Button variant="ghost" loading={withdrawing} onClick={withdraw}>
              Withdraw
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

const REVISION_OPTIONS = [0, 1, 2, 3, 4, 5];
const DELIVERY_PRESETS = [3, 5, 7, 14];

function ApplicationForm({
  campaignId,
  application,
  onSaved,
  onCancel,
}: {
  campaignId: string;
  application?: MyApplication;
  onSaved: (a: MyApplication) => void;
  onCancel?: () => void;
}) {
  const [price, setPrice] = useState(application ? paiseToRupeesInput(application.pricePaise) : '');
  const [days, setDays] = useState(application ? String(application.deliveryDays) : '7');
  const [revisions, setRevisions] = useState(application?.revisionsIncluded ?? 1);
  const [pitch, setPitch] = useState(application?.pitch ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  // A withdrawn application is sent again as a new one
  const editing = application && application.status === 'applied';
  const pricePreview = price.trim() ? rupeesToPaise(price) : null;
  const pitchLength = pitch.trim().length;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const pricePaise = rupeesToPaise(price);
    const deliveryDays = Number(days);
    const next: Record<string, string> = {};
    if (pricePaise === null) next.pricePaise = 'Enter your price in rupees';
    if (!Number.isInteger(deliveryDays) || deliveryDays < 1 || deliveryDays > 60) next.deliveryDays = 'Enter 1 to 60 days';
    if (pitchLength < 20) next.pitch = 'Tell the brand why you are a good fit (at least 20 characters)';
    setErrors(next);
    setError('');
    if (Object.keys(next).length > 0 || pricePaise === null) return;

    const body: ApplicationInput = { pricePaise, deliveryDays, revisionsIncluded: revisions, pitch: pitch.trim() };
    setSaving(true);
    try {
      const { application: saved } = editing ? await campaignsApi.updateApplication(application.id, body) : await campaignsApi.apply(campaignId, body);
      onSaved(saved);
    } catch (err) {
      const apiError = err as ApiError;
      const fields = apiError.fieldErrors;
      setErrors(fields);
      if (Object.keys(fields).length === 0) setError(apiError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {error && <Alert>{error}</Alert>}
      <div>
        <Field id="app-price" label="Your price" prefix="₹" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} error={errors.pricePaise} placeholder="8,000" />
        {pricePreview !== null && !errors.pricePaise && (
          <p className="mt-1.5 text-sm font-semibold text-emerald-700">You’ll earn {formatPaise(pricePreview)} for this job.</p>
        )}
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-ink">Delivery time</p>
        <div className="flex flex-wrap items-center gap-2">
          {DELIVERY_PRESETS.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={days === String(d)}
              onClick={() => setDays(String(d))}
              className={cx(
                'rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition',
                days === String(d) ? 'bg-linear-to-r from-brand-600 to-brand-500 text-white ring-transparent' : 'bg-white/80 text-ink/75 ring-brand-100 hover:bg-white',
              )}
            >
              {d} days
            </button>
          ))}
          <label className="flex items-center gap-1.5 text-sm text-ink/60">
            or
            <input
              id="app-days"
              inputMode="numeric"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              aria-label="Delivery days"
              aria-invalid={Boolean(errors.deliveryDays)}
              className="w-16 rounded-xl bg-white/90 px-2 py-1.5 text-center text-ink outline-none ring-1 ring-brand-100 focus:ring-4 focus:ring-brand-200"
            />
            days
          </label>
        </div>
        {errors.deliveryDays && <p className="mt-1.5 text-sm text-rose-600">{errors.deliveryDays}</p>}
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-ink">Revisions included</p>
        <div className="inline-flex rounded-full bg-white/80 p-1 ring-1 ring-brand-100" role="radiogroup" aria-label="Revisions included">
          {REVISION_OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={revisions === n}
              onClick={() => setRevisions(n)}
              className={cx(
                'h-9 w-9 rounded-full text-sm font-bold transition',
                revisions === n ? 'bg-linear-to-r from-brand-600 to-brand-500 text-white shadow' : 'text-ink/65 hover:bg-brand-50',
              )}
            >
              {n}
            </button>
          ))}
        </div>
        {errors.revisionsIncluded && <p className="mt-1.5 text-sm text-rose-600">{errors.revisionsIncluded}</p>}
      </div>

      <div>
        <TextArea
          id="app-pitch"
          label="Your pitch"
          value={pitch}
          maxLength={1500}
          onChange={(e) => setPitch(e.target.value)}
          error={errors.pitch}
          placeholder="Hi! I make rainy-day outfit reels for a 40k audience in Mumbai. I’d film the jacket on a monsoon commute, show the water test up close…"
          hint={
            <span className="flex justify-between gap-2">
              <span>Your idea, why your audience fits, and past work.</span>
              <span className={cx(pitchLength > 0 && pitchLength < 20 ? 'text-amber-600' : '')}>{pitchLength}/1500</span>
            </span>
          }
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="flex-1" loading={saving}>
          {editing ? 'Save changes' : 'Send application'} →
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
