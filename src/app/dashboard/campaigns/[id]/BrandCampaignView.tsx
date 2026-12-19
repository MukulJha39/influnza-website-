'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CreatorAvatar } from '@/components/discovery/RemoteImage';
import { Stars } from '@/components/discovery/Stars';
import { Alert, Button, Spinner, TextArea, buttonClass, cx } from '@/components/ui';
import { ApiError, campaignsApi, checkoutApi, type ApplicationStatus, type CampaignApplicant, type CheckoutSession, type OwnCampaign } from '@/lib/api';
import { CLOSED_REASON_LABELS } from '@/lib/campaigns';
import { formatPaise } from '@/lib/money';
import { formatDate, formatDateTime, relativeTime } from '@/lib/orders';
import { payWithRazorpay } from '@/lib/razorpay';
import { BackLink, EmptyState, SegmentedTabs, TagChip } from '../CampaignUi';
import { ApplicationStatusPill, CampaignStatusPill } from '../Pills';
import { BriefCard, CampaignFacts } from './CampaignDetails';

type Data = { campaign: OwnCampaign; applications: CampaignApplicant[] };
type Filter = 'all' | 'applied' | 'shortlisted' | 'hired' | 'declined';

export function BrandCampaignView({ id }: { id: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [loadError, setLoadError] = useState('');
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    campaignsApi.getMine(id).then(setData, (err: ApiError) => setLoadError(err.status === 404 ? 'We could not find this post.' : err.message));
  }, [id]);

  const refresh = () => campaignsApi.getMine(id).then(setData, () => undefined);

  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-6xl px-5 py-10">
        <BackLink href="/dashboard/campaigns">My campaign posts</BackLink>
        <div className="mt-4">
          <Alert>{loadError}</Alert>
        </div>
      </main>
    );
  }
  if (!data) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
        <Spinner />
      </div>
    );
  }
  const { campaign, applications } = data;
  const canHire = campaign.status === 'open' && campaign.hiredCount < campaign.creatorsNeeded;
  const editable = campaign.status === 'pending_review' || campaign.status === 'rejected';
  const count = (s: ApplicationStatus) => applications.filter((a) => a.status === s).length;
  const tabs = [
    { key: 'all' as const, label: 'All', count: applications.length },
    { key: 'applied' as const, label: 'New', count: count('applied') },
    { key: 'shortlisted' as const, label: 'Shortlisted', count: count('shortlisted') },
    { key: 'hired' as const, label: 'Hired', count: count('hired') },
    { key: 'declined' as const, label: 'Passed', count: count('declined') },
  ];
  const shown = filter === 'all' ? applications : applications.filter((a) => a.status === filter);

  async function close() {
    if (!window.confirm('Close this post? Creators can no longer apply, and you cannot hire from it. Orders already placed are not affected.')) return;
    setClosing(true);
    setError('');
    try {
      const { campaign: next } = await campaignsApi.close(id);
      setData((d) => (d ? { ...d, campaign: next } : d));
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setClosing(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <BackLink href="/dashboard/campaigns">My campaign posts</BackLink>

      <section className="hero-panel relative mt-3 overflow-hidden rounded-[32px] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <CampaignStatusPill status={campaign.status} />
              {campaign.category && <TagChip icon="🎬">{campaign.category.name}</TagChip>}
              <span className="text-xs font-semibold text-ink/55">Posted {formatDate(campaign.createdAt)}</span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{campaign.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {editable && (
              <Link href={`/dashboard/campaigns/${campaign.id}/edit`} className={buttonClass('primary')}>
                Edit post
              </Link>
            )}
            {campaign.status !== 'closed' && (
              <Button variant="soft" loading={closing} onClick={close}>
                Close post
              </Button>
            )}
          </div>
        </div>
        <ProgressSteps campaign={campaign} />
        <div className="mt-6">
          <CampaignFacts campaign={campaign} budget={{ min: campaign.budgetMinPaise, max: campaign.budgetMaxPaise, label: 'Your budget' }} />
        </div>
      </section>

      <div className="mt-4 space-y-3">
        {error && <Alert>{error}</Alert>}
        {campaign.status === 'pending_review' && <Alert tone="info">Our team is reviewing this post. Creators can see it once it’s approved, and we’ll let you know.</Alert>}
        {campaign.status === 'rejected' && (
          <Alert>
            Our team asked for changes{campaign.rejection?.reason ? `: “${campaign.rejection.reason}”` : '.'} Edit the post to send it for review again.
          </Alert>
        )}
        {campaign.status === 'open' && (
          <Alert tone="success">
            {campaign.acceptingApplications
              ? `Your post is live. Creators can apply until ${formatDateTime(campaign.applyBy)} (${relativeTime(campaign.applyBy)}).`
              : 'Applications have closed. You can still hire from the creators who applied.'}
          </Alert>
        )}
        {campaign.status === 'closed' && (
          <Alert tone="info">
            {campaign.closed?.reason ? CLOSED_REASON_LABELS[campaign.closed.reason] : 'This post is closed.'}
            {campaign.closed?.note ? ` Reason: “${campaign.closed.note}”` : ''}
          </Alert>
        )}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="applicants-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="applicants-heading" className="text-2xl font-extrabold text-ink">
                Applicants
              </h2>
              <p className="mt-0.5 text-sm text-ink/60">Prices are what you pay, everything included. Hiring charges the booking amount now; the rest is due within 48 hours.</p>
            </div>
          </div>
          {applications.length > 0 && (
            <div className="mt-4">
              <SegmentedTabs tabs={tabs} value={filter} onChange={setFilter} label="Filter applicants" />
            </div>
          )}
          <div className="mt-4">
            {applications.length === 0 ? (
              <EmptyState
                art="comments"
                title="No applications yet"
                text={campaign.status === 'open' ? 'Creators are seeing your post now. We’ll notify you as soon as someone applies.' : 'Creators can apply once the post is live.'}
              />
            ) : shown.length === 0 ? (
              <p className="glass rounded-[28px] p-6 text-center text-sm text-ink/60">No applicants in this list.</p>
            ) : (
              <ul className="space-y-4">
                {shown.map((a) => (
                  <li key={a.id}>
                    <ApplicantCard applicant={a} canHire={canHire} onChanged={refresh} title={campaign.title} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
        <aside className="lg:sticky lg:top-6">
          <BriefCard campaign={campaign} title="Your brief" />
        </aside>
      </div>
    </main>
  );
}

/** Submitted → approved → hiring → filled, with the current step highlighted. */
function ProgressSteps({ campaign: c }: { campaign: OwnCampaign }) {
  const steps = [
    { label: 'Submitted', done: true },
    { label: c.status === 'rejected' ? 'Changes needed' : 'Approved', done: c.status === 'open' || (c.status === 'closed' && Boolean(c.approvedAt)), bad: c.status === 'rejected' },
    { label: 'Hiring', done: c.hiredCount > 0 },
    { label: 'Filled', done: c.hiredCount >= c.creatorsNeeded },
  ];
  return (
    <ol className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-semibold">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-2">
          <span
            className={cx(
              'flex items-center gap-1.5 rounded-full px-3 py-1 ring-1',
              s.bad ? 'bg-rose-50 text-rose-700 ring-rose-200' : s.done ? 'bg-white text-brand-700 ring-brand-200' : 'bg-white/40 text-ink/45 ring-white/60',
            )}
          >
            <span aria-hidden="true">{s.bad ? '!' : s.done ? '✓' : i + 1}</span> {s.label}
            <span className="sr-only">{s.done ? ' (done)' : ''}</span>
          </span>
          {i < steps.length - 1 && <span aria-hidden="true" className="h-px w-5 bg-brand-300" />}
        </li>
      ))}
    </ol>
  );
}

type Stage = 'idle' | 'starting' | 'paying' | 'confirming';

function ApplicantCard({ applicant: a, canHire, onChanged, title }: { applicant: CampaignApplicant; canHire: boolean; onChanged: () => void; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<'' | 'shortlist' | 'decline'>('');
  const [declining, setDeclining] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState('');
  const [stage, setStage] = useState<Stage>('idle');
  const [mockSession, setMockSession] = useState<CheckoutSession | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const open = a.status === 'applied' || a.status === 'shortlisted';
  const longPitch = a.pitch.length > 260;

  async function decide(status: 'shortlisted' | 'declined') {
    setBusy(status === 'shortlisted' ? 'shortlist' : 'decline');
    setError('');
    try {
      await campaignsApi.decide(a.id, { status, ...(status === 'declined' && note.trim() ? { note: note.trim() } : {}) });
      setDeclining(false);
      onChanged();
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy('');
    }
  }

  /** Payment confirmed: the order exists. Open it. */
  const finish = (orders: Array<{ id: string }>) => {
    if (orders[0]) router.push(`/dashboard/orders/${orders[0].id}`);
    else onChanged();
  };

  async function hire() {
    setError('');
    setNotice('');
    setStage('starting');
    let session: CheckoutSession;
    try {
      session = await campaignsApi.hire(a.id);
    } catch (err) {
      setStage('idle');
      setError((err as ApiError).message);
      return;
    }
    if (session.gateway.provider === 'mock') {
      setStage('idle');
      setMockSession(session);
      return;
    }
    try {
      setStage('paying');
      let orders: Array<{ id: string }> = [];
      const outcome = await payWithRazorpay(session, `Booking for ${a.creator.name}: ${title}`, async (response) => {
        setStage('confirming');
        const result = await checkoutApi.verify(session.payment.id, {
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
        orders = result.orders;
      });
      if (outcome.status === 'paid') return finish(orders);
      setStage('idle');
      if (outcome.status === 'dismissed') {
        if (outcome.message) setError(outcome.message);
        else setNotice('Payment window closed. Nothing was charged.');
      } else {
        setError(`${outcome.message} Your payment reference is ${outcome.reference}. If you were charged, the order appears under My orders within a few minutes.`);
      }
    } catch (err) {
      setStage('idle');
      setError((err as Error).message);
    }
  }

  async function completeMockPayment() {
    if (!mockSession) return;
    setStage('confirming');
    try {
      const result = await checkoutApi.mockPay(mockSession.payment.id);
      finish(result.orders);
    } catch (err) {
      setStage('idle');
      setError((err as ApiError).message);
    }
  }

  return (
    <article
      className={cx(
        'glass rounded-[28px] p-5 transition sm:p-6',
        a.status === 'shortlisted' && 'ring-2 ring-brand-300',
        a.status === 'hired' && 'ring-2 ring-emerald-300',
        (a.status === 'declined' || a.status === 'withdrawn') && 'opacity-70',
      )}
    >
      <div className="flex flex-wrap items-start gap-4">
        <Link href={`/creators/${a.creator.id}`} className="shrink-0 rounded-full ring-4 ring-white transition hover:ring-brand-200">
          <CreatorAvatar name={a.creator.name} src={a.creator.profilePictureUrl} size="h-16 w-16" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/creators/${a.creator.id}`} className="text-lg font-extrabold text-ink hover:text-brand-700">
              {a.creator.name}
            </Link>
            <ApplicationStatusPill status={a.status} />
          </div>
          <p className="text-sm text-ink/60">
            {a.creator.username ? `@${a.creator.username}` : ''}
            {a.creator.city ? `${a.creator.username ? ' · ' : ''}📍 ${a.creator.city}` : ''}
          </p>
          {a.creator.rating.count > 0 && a.creator.rating.average !== undefined ? (
            <p className="mt-0.5 flex items-center gap-1 text-sm text-ink/70">
              <Stars value={a.creator.rating.average} className="text-sm" />
              <span className="sr-only">Rated {a.creator.rating.average.toFixed(1)} out of 5</span>
              <span className="font-semibold">{a.creator.rating.average.toFixed(1)}</span> ({a.creator.rating.count})
            </p>
          ) : (
            <p className="mt-0.5 text-sm font-semibold text-brand-600">New on Influnza</p>
          )}
        </div>
        <div className="rounded-3xl bg-white/85 px-4 py-3 text-right ring-1 ring-brand-100">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/55">You pay</p>
          <p className="text-2xl font-extrabold leading-tight text-ink">{formatPaise(a.pricePaise)}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <TagChip icon="⏱️">
          {a.deliveryDays} {a.deliveryDays === 1 ? 'day' : 'days'} delivery
        </TagChip>
        <TagChip icon="🔁">
          {a.revisionsIncluded} {a.revisionsIncluded === 1 ? 'revision' : 'revisions'}
        </TagChip>
        <TagChip icon="📅">Applied {formatDate(a.createdAt)}</TagChip>
      </div>

      <blockquote className="relative mt-4 rounded-2xl bg-brand-50/70 p-4 text-sm leading-relaxed text-ink/80">
        <span aria-hidden="true" className="absolute -top-3 left-3 text-3xl leading-none text-brand-300">
          “
        </span>
        <p className={cx('whitespace-pre-line', !expanded && longPitch && 'line-clamp-4')}>{a.pitch}</p>
        {longPitch && (
          <button type="button" onClick={() => setExpanded((v) => !v)} className="mt-1 text-xs font-bold text-brand-700 hover:text-brand-800">
            {expanded ? 'Show less' : 'Read the full pitch'}
          </button>
        )}
      </blockquote>
      {a.status === 'declined' && a.declineNote && <p className="mt-2 text-xs text-ink/55">Your note: “{a.declineNote}”</p>}

      {(error || notice) && <div className="mt-3">{error ? <Alert>{error}</Alert> : <Alert tone="info">{notice}</Alert>}</div>}

      {a.status === 'hired' && a.orderId && (
        <Link href={`/dashboard/orders/${a.orderId}`} className={buttonClass('primary', 'mt-4')}>
          Open the order →
        </Link>
      )}

      {open && !a.creator.listed && <p className="mt-3 text-sm font-semibold text-amber-700">This creator is not taking bookings right now.</p>}

      {open && mockSession && (
        <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">
          <p className="font-semibold">Test mode: no real payment</p>
          <p className="mt-1">The API is using the mock payment provider. Set the Razorpay keys on the API to take real payments.</p>
          <div className="mt-3 flex gap-2">
            <Button loading={stage === 'confirming'} onClick={completeMockPayment}>
              Complete test payment
            </Button>
            <Button variant="ghost" disabled={stage !== 'idle'} onClick={() => setMockSession(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {open && !mockSession && (
        <>
          {declining ? (
            <div className="mt-4 space-y-3 rounded-2xl bg-white/70 p-4 ring-1 ring-brand-100">
              <TextArea
                id={`decline-${a.id}`}
                label="Note to the creator (optional)"
                value={note}
                maxLength={500}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Thanks for applying. We went with a creator based in our city."
                className="[&_textarea]:min-h-20"
              />
              <div className="flex gap-2">
                <Button variant="soft" loading={busy === 'decline'} onClick={() => decide('declined')}>
                  Pass on this creator
                </Button>
                <Button variant="ghost" onClick={() => setDeclining(false)}>
                  Keep
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-brand-100 pt-4">
              {canHire && a.creator.listed && (
                <Button loading={stage !== 'idle'} onClick={hire}>
                  {stage === 'confirming' ? 'Confirming payment…' : 'Hire and pay booking'}
                </Button>
              )}
              {a.status === 'applied' && (
                <Button variant="soft" loading={busy === 'shortlist'} disabled={stage !== 'idle'} onClick={() => decide('shortlisted')}>
                  ⭐ Shortlist
                </Button>
              )}
              <Link href={`/creators/${a.creator.id}`} className={buttonClass('ghost')}>
                View profile
              </Link>
              <Button variant="ghost" className="ml-auto text-ink/60" disabled={stage !== 'idle'} onClick={() => setDeclining(true)}>
                Not a fit
              </Button>
            </div>
          )}
        </>
      )}
    </article>
  );
}
