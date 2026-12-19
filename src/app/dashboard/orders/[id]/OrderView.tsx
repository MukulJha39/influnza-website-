'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { CreatorAvatar } from '@/components/discovery/RemoteImage';
import { Avatar } from '@/components/SiteHeader';
import { Alert, Button, Card, Field, Spinner, TextArea, cx } from '@/components/ui';
import { ApiError, checkoutApi, ordersApi, type CheckoutSession, type OrderDetail } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatPaise } from '@/lib/money';
import { payWithRazorpay } from '@/lib/razorpay';
import { CANCEL_REASON_LABELS, currentDeadline, eventLabel, formatDateTime, relativeTime } from '@/lib/orders';
import { StatusPill } from '../StatusPill';
import { DisputePanel, DraftFiles, DraftForm, ReceiptLinks, ReviewPanel } from './OrderExtras';

type Viewer = 'buyer' | 'creator';

export function OrderView({ id }: { id: string }) {
  const { user } = useAuth();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    ordersApi.get(id).then(
      ({ order: next }) => setOrder(next),
      (err: ApiError) => setLoadError(err.status === 404 ? 'We could not find this order.' : err.message),
    );
  }, [id]);

  if (!user) return null;
  const viewer: Viewer = user.role === 'creator' ? 'creator' : 'buyer';

  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <BackLink />
        <div className="mt-4">
          <Alert>{loadError}</Alert>
        </div>
      </main>
    );
  }
  if (!order) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
        <Spinner />
      </div>
    );
  }

  const deadline = currentDeadline(order, viewer);

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8">
      <BackLink />
      <header className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-ink/55">{order.number}</p>
          <h1 className="mt-1 text-3xl font-extrabold text-ink">{order.service.title}</h1>
          {order.service.campaignId && (
            <Link href={`/dashboard/campaigns/${order.service.campaignId}`} className="mt-1 inline-block text-sm font-semibold text-brand-700 hover:text-brand-800">
              {viewer === 'buyer' ? 'Hired from your campaign post' : 'From a brand post you applied to'} →
            </Link>
          )}
          <div className="mt-2">
            <StatusPill status={order.status} late={order.late} disputed={order.dispute?.status === 'open'} />
          </div>
        </div>
        <Counterpart order={order} viewer={viewer} />
      </header>

      {deadline && (
        <p className={cx('mt-4 text-sm font-semibold', order.late ? 'text-rose-600' : 'text-ink/70')}>
          {deadline.label}: {formatDateTime(deadline.at)} ({relativeTime(deadline.at)})
          {order.late && viewer === 'buyer' && ' · The creator missed this date. You can cancel for a refund of the service price.'}
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Actions order={order} viewer={viewer} onChange={setOrder} />
          <ReviewPanel order={order} viewer={viewer} onReviewed={setOrder} />
          <DisputePanel order={order} viewer={viewer} onOrder={setOrder} />

          <Card>
            <h2 className="text-lg font-bold text-ink">Brief</h2>
            <p className="mt-3 whitespace-pre-line text-sm text-ink/80">{order.brief.requirements}</p>
            {order.brief.links.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm">
                {order.brief.links.map((link) => (
                  <li key={link}>
                    <ExternalLink href={link}>{link}</ExternalLink>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {order.drafts.length > 0 && (
            <Card>
              <h2 className="text-lg font-bold text-ink">Drafts</h2>
              <ol className="mt-3 space-y-4">
                {[...order.drafts].reverse().map((draft, index) => (
                  <li key={draft.id} className="rounded-2xl bg-white/70 p-4 ring-1 ring-brand-100">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">Draft {order.drafts.length - index}</p>
                      <p className="text-xs text-ink/55">{formatDateTime(draft.submittedAt)}</p>
                    </div>
                    {draft.url && (
                      <ExternalLink href={draft.url} className="mt-1 block break-all text-sm">
                        {draft.url}
                      </ExternalLink>
                    )}
                    {draft.files.length > 0 && <DraftFiles orderId={order.id} draftId={draft.id} files={draft.files} />}
                    {draft.note && <p className="mt-2 whitespace-pre-line text-sm text-ink/75">{draft.note}</p>}
                    {draft.decision && (
                      <p className="mt-2 text-xs font-semibold text-ink/60">
                        {draft.decision === 'revision_requested'
                          ? 'Revision requested'
                          : draft.decision === 'auto_approved'
                            ? 'Approved automatically'
                            : 'Approved'}
                        {draft.reviewedAt && ` · ${formatDateTime(draft.reviewedAt)}`}
                      </p>
                    )}
                    {draft.feedback && <p className="mt-1 whitespace-pre-line rounded-xl bg-orange-50 p-3 text-sm text-orange-800">{draft.feedback}</p>}
                  </li>
                ))}
              </ol>
            </Card>
          )}

          {order.livePostUrl && (
            <Card>
              <h2 className="text-lg font-bold text-ink">Live post</h2>
              <ExternalLink href={order.livePostUrl} className="mt-2 block break-all text-sm">
                {order.livePostUrl}
              </ExternalLink>
            </Card>
          )}
        </div>

        <aside className="space-y-6">
          <Card>
            <h2 className="text-lg font-bold text-ink">{viewer === 'creator' ? 'Earnings' : 'Payment'}</h2>
            {viewer === 'creator' ? (
              <>
                <p className="mt-3 text-2xl font-extrabold text-ink">{formatPaise(order.earningsPaise ?? 0)}</p>
                <p className="mt-1 text-sm text-ink/65">
                  {order.payoutStatus === 'paid'
                    ? `Paid out ${order.payoutPaidAt ? formatDateTime(order.payoutPaidAt) : ''}`
                    : order.payoutStatus === 'pending'
                      ? 'Completed. Influnza will pay this to your bank account.'
                      : 'Paid out to you after the order is completed.'}
                </p>
                {order.payoutStatus === 'pending' && (
                  <Link href="/dashboard/earnings" className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:text-brand-800">
                    Earnings and payout details →
                  </Link>
                )}
              </>
            ) : (
              <dl className="mt-3 space-y-1.5 text-sm">
                <Row label="Order total" strong>
                  {formatPaise(order.totalPaise ?? 0)}
                </Row>
                <Row label="Booking (paid)">{formatPaise(order.bookingPaise ?? 0)}</Row>
                {(order.balancePaise ?? 0) > 0 && (
                  <Row label={order.balancePaidAt ? 'Balance (paid)' : 'Balance (due after acceptance)'}>{formatPaise(order.balancePaise ?? 0)}</Row>
                )}
                <Row label="Paid so far">{formatPaise(order.paidPaise ?? 0)}</Row>
              </dl>
            )}
            {viewer === 'buyer' && <ReceiptLinks order={order} />}
            <dl className="mt-4 space-y-1.5 border-t border-brand-100 pt-3 text-sm">
              <Row label="Delivery">
                {order.service.deliveryDays} {order.service.deliveryDays === 1 ? 'day' : 'days'}
              </Row>
              <Row label="Revisions">
                {order.revisionsUsed} of {order.service.revisionsIncluded} used
              </Row>
              <Row label="Posted on Instagram">{order.service.requiresPosting ? 'Yes' : 'No, content only'}</Row>
            </dl>
          </Card>

          {order.cancellation && (
            <Card>
              <h2 className="text-lg font-bold text-ink">Cancelled</h2>
              <p className="mt-2 text-sm text-ink/75">{CANCEL_REASON_LABELS[order.cancellation.reason] ?? 'Order cancelled'}</p>
              {order.cancellation.note && order.cancellation.note !== order.cancellation.reason && (
                <p className="mt-2 whitespace-pre-line text-sm text-ink/65">“{order.cancellation.note}”</p>
              )}
              {order.refund && (
                <dl className="mt-4 space-y-1.5 border-t border-brand-100 pt-3 text-sm">
                  <Row label="Refund">{formatPaise(order.refund.amountPaise)}</Row>
                  <Row label="Status">
                    {order.refund.status === 'processed'
                      ? `Refunded ${order.refund.processedAt ? formatDateTime(order.refund.processedAt) : ''}`
                      : 'Processing'}
                  </Row>
                </dl>
              )}
              {order.refund && order.refund.status !== 'processed' && (
                <p className="mt-3 text-xs text-ink/60">Refunds reach your account in 5 to 7 working days after they are processed.</p>
              )}
            </Card>
          )}

          <Card>
            <h2 className="text-lg font-bold text-ink">Timeline</h2>
            <ol className="mt-3 space-y-3 border-l-2 border-brand-100 pl-4">
              {[...order.events].reverse().map((event, index) => (
                <li key={`${event.type}-${event.at}-${index}`} className="relative text-sm">
                  <span className="absolute -left-[23px] top-1.5 h-3 w-3 rounded-full bg-brand-400 ring-2 ring-white" aria-hidden="true" />
                  <p className="font-semibold text-ink">{eventLabel(event.type)}</p>
                  <p className="text-xs text-ink/55">{formatDateTime(event.at)}</p>
                </li>
              ))}
            </ol>
          </Card>
        </aside>
      </div>
    </main>
  );
}

function BackLink() {
  return (
    <Link href="/dashboard/orders" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
      ← All orders
    </Link>
  );
}

function Counterpart({ order, viewer }: { order: OrderDetail; viewer: Viewer }) {
  if (viewer === 'buyer') {
    return (
      <Link href={`/creators/${order.creator.id}`} className="glass flex items-center gap-3 rounded-full py-2 pl-2 pr-5">
        <CreatorAvatar name={order.creator.name} src={order.creator.profilePictureUrl} size="h-10 w-10" />
        <span>
          <span className="block text-sm font-bold text-ink">{order.creator.name}</span>
          {order.creator.username && <span className="block text-xs text-ink/55">@{order.creator.username}</span>}
        </span>
      </Link>
    );
  }
  return (
    <div className="glass flex items-center gap-3 rounded-full py-2 pl-2 pr-5">
      <Avatar name={order.buyer.name} />
      <span>
        <span className="block text-sm font-bold text-ink">{order.buyer.name}</span>
        <span className="block text-xs text-ink/55">Brand</span>
      </span>
    </div>
  );
}

function Row({ label, strong, children }: { label: string; strong?: boolean; children: ReactNode }) {
  return (
    <div className={cx('flex justify-between gap-3', strong && 'border-t border-brand-100 pt-2 text-base')}>
      <dt className={strong ? 'font-bold text-ink' : 'text-ink/65'}>{label}</dt>
      <dd className={cx('text-right', strong ? 'font-extrabold text-brand-700' : 'font-semibold text-ink')}>{children}</dd>
    </div>
  );
}

function ExternalLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className={cx('font-semibold text-brand-700 underline-offset-2 hover:underline', className)}>
      {children}
    </a>
  );
}

// ---------------------------------------------------------------------------
// What the viewer can do next. The API decides which actions are allowed.
// ---------------------------------------------------------------------------

const SIDE_ACTIONS: OrderDetail['actions'] = ['open_dispute', 'dispute_message', 'review'];

function Actions({ order, viewer, onChange }: { order: OrderDetail; viewer: Viewer; onChange: (order: OrderDetail) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [open, setOpen] = useState<'decline' | 'revision' | 'cancel' | null>(null);
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');

  const has = (action: string) => order.actions.includes(action as OrderDetail['actions'][number]);
  // Disputes and ratings have their own cards below
  const workActions = order.actions.filter((action) => !SIDE_ACTIONS.includes(action));

  async function run(name: string, call: () => Promise<{ order: OrderDetail }>): Promise<boolean> {
    setBusy(name);
    setError('');
    setFieldError('');
    try {
      const { order: next } = await call();
      onChange(next);
      setOpen(null);
      setText('');
      setUrl('');
      return true;
    } catch (err) {
      const apiError = err as ApiError;
      const fields = Object.values(apiError.fieldErrors);
      if (fields.length) setFieldError(fields[0]);
      else setError(apiError.message);
      // The order may have moved on (e.g. a deadline passed): show its current state
      if (apiError.status === 409) ordersApi.get(order.id).then(({ order: fresh }) => onChange(fresh), () => undefined);
      return false;
    } finally {
      setBusy(null);
    }
  }

  const submit = (name: string, call: () => Promise<{ order: OrderDetail }>) => (event: FormEvent) => {
    event.preventDefault();
    void run(name, call);
  };

  if (order.dispute?.status === 'open') {
    return <Alert tone="info">This order is paused while our team reviews the dispute below.</Alert>;
  }
  if (!workActions.length) return <NextUpNote order={order} viewer={viewer} />;

  const revisionsLeft = order.service.revisionsIncluded - order.revisionsUsed;

  return (
    <Card className="ring-2 ring-brand-200">
      <h2 className="text-lg font-bold text-ink">Your next step</h2>
      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}

      {viewer === 'creator' && has('accept') && (
        <div className="mt-3">
          <p className="text-sm text-ink/75">
            Read the brief, then accept to start. Once you accept, your draft is due {order.service.deliveryDays}{' '}
            {order.service.deliveryDays === 1 ? 'day' : 'days'} from now. If you do not respond in time the order is cancelled and the brand refunded.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button loading={busy === 'accept'} disabled={!!busy} onClick={() => run('accept', () => ordersApi.accept(order.id))}>
              Accept order
            </Button>
            <Button variant="soft" disabled={!!busy} onClick={() => setOpen(open === 'decline' ? null : 'decline')}>
              Decline
            </Button>
          </div>
        </div>
      )}

      {viewer === 'creator' && order.status === 'awaiting_payment' && (
        <div className="mt-3">
          <p className="text-sm text-ink/75">
            You accepted this order. The brand now pays the balance{order.payBy ? ` by ${formatDateTime(order.payBy)}` : ''}; start working once it is paid
            and your delivery clock starts. If they do not pay in time, the order is cancelled.
          </p>
          <Button variant="ghost" className="mt-3" disabled={!!busy} onClick={() => setOpen(open === 'decline' ? null : 'decline')}>
            I can no longer do this
          </Button>
        </div>
      )}

      {viewer === 'buyer' && has('pay_balance') && <PayBalance order={order} onPaid={onChange} />}

      {viewer === 'creator' && has('submit_draft') && (
        <DraftForm
          order={order}
          busy={busy === 'draft'}
          fieldError={fieldError}
          onSubmit={(body) => run('draft', () => ordersApi.submitDraft(order.id, body))}
          extra={
            has('decline') &&
            order.status === 'in_progress' && (
              <Button type="button" variant="ghost" disabled={!!busy} onClick={() => setOpen(open === 'decline' ? null : 'decline')}>
                I can’t deliver this
              </Button>
            )
          }
        />
      )}

      {viewer === 'creator' && has('submit_live_link') && (
        <form onSubmit={submit('live', () => ordersApi.submitLive(order.id, url.trim()))} className="mt-3 space-y-3" noValidate>
          <p className="text-sm text-ink/75">The brand approved your draft. Post it on Instagram, then share the link to complete the order.</p>
          <Field id="live-url" label="Instagram post link" type="url" inputMode="url" placeholder="https://www.instagram.com/reel/…" value={url} onChange={(e) => setUrl(e.target.value)} error={fieldError} />
          <Button type="submit" loading={busy === 'live'} disabled={!!busy || !url.trim()}>
            Complete order
          </Button>
        </form>
      )}

      {open === 'decline' && (
        <form onSubmit={submit('decline', () => ordersApi.decline(order.id, text.trim() || undefined))} className="mt-4 space-y-3 rounded-2xl bg-rose-50/70 p-4 ring-1 ring-rose-100">
          <p className="text-sm text-ink/80">The order will be cancelled and the brand refunded. You will not be paid for it.</p>
          <TextArea id="decline-note" label="Reason (optional, shared with the brand)" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} className="[&_textarea]:min-h-20" />
          <Button type="submit" loading={busy === 'decline'} disabled={!!busy}>
            Decline order
          </Button>
        </form>
      )}

      {viewer === 'buyer' && has('approve') && (
        <div className="mt-3">
          <p className="text-sm text-ink/75">
            Review the latest draft below.{' '}
            {order.service.requiresPosting ? 'Once you approve, the creator posts it on Instagram.' : 'Approving completes the order.'}{' '}
            {order.reviewBy && `If you do nothing, it is approved automatically ${relativeTime(order.reviewBy)}.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button loading={busy === 'approve'} disabled={!!busy} onClick={() => run('approve', () => ordersApi.approve(order.id))}>
              Approve draft
            </Button>
            {has('request_revision') && (
              <Button variant="soft" disabled={!!busy} onClick={() => setOpen(open === 'revision' ? null : 'revision')}>
                Request changes ({revisionsLeft} left)
              </Button>
            )}
          </div>
        </div>
      )}

      {open === 'revision' && (
        <form onSubmit={submit('revision', () => ordersApi.requestRevision(order.id, text.trim()))} className="mt-4 space-y-3" noValidate>
          <TextArea
            id="revision-feedback"
            label="What should the creator change?"
            value={text}
            maxLength={2000}
            onChange={(e) => setText(e.target.value)}
            error={fieldError}
            hint="Be specific: timestamps, wording, product placement."
          />
          <Button type="submit" loading={busy === 'revision'} disabled={!!busy || text.trim().length < 10}>
            Send to creator
          </Button>
        </form>
      )}

      {viewer === 'buyer' && has('cancel') && (
        <div className={cx('text-sm text-ink/75', has('approve') ? 'mt-5 border-t border-brand-100 pt-4' : 'mt-3')}>
          <p>
            {order.status === 'awaiting_acceptance'
              ? `Changed your mind? Cancel before the creator accepts and your ${formatPaise(order.bookingPaise ?? 0)} booking amount is refunded in full.`
              : order.status === 'awaiting_payment'
                ? `Don't want to go ahead? If you cancel now, or do not pay the balance in time, the ${formatPaise(order.bookingPaise ?? 0)} booking amount is not refunded.`
                : `The creator missed the deadline. If you cancel, you get ${formatPaise(order.lateCancelRefundPaise ?? 0)} back.`}
          </p>
          {open !== 'cancel' ? (
            <Button variant="soft" className="mt-3" disabled={!!busy} onClick={() => setOpen('cancel')}>
              Cancel order
            </Button>
          ) : (
            <form onSubmit={submit('cancel', () => ordersApi.cancel(order.id, text.trim() || undefined))} className="mt-3 space-y-3">
              <TextArea id="cancel-note" label="Reason (optional)" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} className="[&_textarea]:min-h-20" />
              <div className="flex gap-2">
                <Button type="submit" loading={busy === 'cancel'} disabled={!!busy}>
                  {order.status === 'awaiting_payment' ? 'Cancel order' : 'Cancel and refund'}
                </Button>
                <Button type="button" variant="ghost" disabled={!!busy} onClick={() => setOpen(null)}>
                  Keep order
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Card>
  );
}

/** Pays an accepted order's balance with Razorpay (or the mock gateway locally). */
function PayBalance({ order, onPaid }: { order: OrderDetail; onPaid: (order: OrderDetail) => void }) {
  const [stage, setStage] = useState<'idle' | 'starting' | 'paying' | 'confirming'>('idle');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [mockSession, setMockSession] = useState<CheckoutSession | null>(null);

  async function refresh() {
    const { order: fresh } = await ordersApi.get(order.id);
    onPaid(fresh);
  }

  async function start() {
    setError('');
    setNotice('');
    setStage('starting');
    let session: CheckoutSession;
    try {
      session = await ordersApi.payBalance(order.id);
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
      const outcome = await payWithRazorpay(session, `Balance for ${order.number}`, async (response) => {
        setStage('confirming');
        await checkoutApi.verify(session.payment.id, {
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
      });
      if (outcome.status === 'paid') return await refresh();
      setStage('idle');
      if (outcome.status === 'dismissed') {
        if (outcome.message) setError(outcome.message);
        else setNotice('Payment window closed. Nothing was charged.');
      } else {
        setError(`${outcome.message} Your payment reference is ${outcome.reference}. If you were charged, this order updates within a few minutes.`);
      }
    } catch (err) {
      setStage('idle');
      setError((err as Error).message);
    }
  }

  async function completeMock() {
    if (!mockSession) return;
    setStage('confirming');
    try {
      await checkoutApi.mockPay(mockSession.payment.id);
      await refresh();
    } catch (err) {
      setStage('idle');
      setError((err as ApiError).message);
    }
  }

  return (
    <div className="mt-3">
      <p className="text-sm text-ink/75">
        The creator accepted your order. Pay the balance of <strong>{formatPaise(order.balancePaise ?? 0)}</strong>
        {order.payBy ? ` by ${formatDateTime(order.payBy)} (${relativeTime(order.payBy)})` : ''} so they can start. The delivery clock starts once
        it is paid. If it is not paid in time, the order is cancelled and the booking amount is not refunded.
      </p>
      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {notice && !error && (
        <div className="mt-3">
          <Alert tone="info">{notice}</Alert>
        </div>
      )}
      {mockSession ? (
        <div className="mt-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">
          <p className="font-semibold">Test mode: no real payment</p>
          <div className="mt-3 flex gap-2">
            <Button loading={stage === 'confirming'} onClick={completeMock}>
              Complete test payment
            </Button>
            <Button variant="ghost" disabled={stage !== 'idle'} onClick={() => setMockSession(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button className="mt-4" loading={stage !== 'idle'} onClick={start}>
          {stage === 'confirming' ? 'Confirming payment…' : `Pay balance ${formatPaise(order.balancePaise ?? 0)}`}
        </Button>
      )}
    </div>
  );
}

/** When it is the other side's turn, say what they are doing. */
function NextUpNote({ order, viewer }: { order: OrderDetail; viewer: Viewer }) {
  const notes: Partial<Record<OrderDetail['status'], string>> =
    viewer === 'buyer'
      ? {
          awaiting_acceptance: 'Waiting for the creator to accept. You pay the rest only once they do.',
          in_progress: 'The creator is working on your draft.',
          revision_requested: 'The creator is working on your changes.',
          approved: 'The creator is posting the approved content on Instagram.',
          completed: 'This order is complete. Thank you for booking on Influnza.',
        }
      : {
          draft_submitted: 'The brand is reviewing your draft.',
          completed: 'This order is complete. Your earnings will be paid out to you.',
          awaiting_acceptance: 'The time to accept this order has passed.',
        };
  const text = notes[order.status];
  if (!text) return null;
  return <Alert tone={order.status === 'completed' ? 'success' : 'info'}>{text}</Alert>;
}
