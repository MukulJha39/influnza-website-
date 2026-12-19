'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Art } from '@/components/brand/Art';
import { Icon } from '@/components/brand/Icons';
import { CreatorAvatar } from '@/components/discovery/RemoteImage';
import { Alert, Button, Card, Spinner, TextArea, buttonClass, cx } from '@/components/ui';
import { ApiError, cartApi, checkoutApi, type Cart, type CartItem, type CheckoutSession } from '@/lib/api';
import { syncCart } from '@/lib/cart-store';
import { formatPaise } from '@/lib/money';
import { payWithRazorpay } from '@/lib/razorpay';

const MIN_REQUIREMENTS = 20;
const MAX_REQUIREMENTS = 3000;
const MAX_LINKS = 5;

type Stage = 'idle' | 'creating' | 'paying' | 'confirming';

export function CartView() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loadError, setLoadError] = useState('');
  const [removing, setRemoving] = useState<string | null>(null);

  const [requirements, setRequirements] = useState('');
  const [links, setLinks] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ requirements?: string; links?: string }>({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [stage, setStage] = useState<Stage>('idle');
  const [mockSession, setMockSession] = useState<CheckoutSession | null>(null);

  useEffect(() => {
    cartApi.get().then(
      (next) => {
        setCart(next);
        syncCart(next);
      },
      (err: ApiError) => setLoadError(err.message),
    );
  }, []);

  async function remove(serviceId: string) {
    setRemoving(serviceId);
    setError('');
    try {
      const next = await cartApi.remove(serviceId);
      setCart(next);
      syncCart(next);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setRemoving(null);
    }
  }

  /** Orders are created; send the brand to them. */
  async function finish(paymentId: string) {
    syncCart(await cartApi.get().catch(() => null));
    router.push(`/dashboard/orders?placed=${paymentId}`);
  }

  function validate(): { requirements: string; links: string[] } | null {
    const errors: typeof fieldErrors = {};
    const text = requirements.trim();
    if (text.length < MIN_REQUIREMENTS) errors.requirements = `Describe what you need in at least ${MIN_REQUIREMENTS} characters`;
    const list = links
      .split(/\s+/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (list.length > MAX_LINKS) errors.links = `Add up to ${MAX_LINKS} links`;
    else if (list.some((l) => !/^https:\/\/\S+$/i.test(l))) errors.links = 'Each link must start with https://';
    setFieldErrors(errors);
    return Object.keys(errors).length ? null : { requirements: text, links: list };
  }

  async function handleCheckout(event: FormEvent) {
    event.preventDefault();
    setError('');
    setNotice('');
    const brief = validate();
    if (!brief) return;

    setStage('creating');
    let session: CheckoutSession;
    try {
      session = await checkoutApi.create({ requirements: brief.requirements, ...(brief.links.length ? { links: brief.links } : {}) });
    } catch (err) {
      setStage('idle');
      const apiError = err as ApiError;
      const fields = apiError.fieldErrors;
      const linkError = Object.entries(fields).find(([path]) => path.startsWith('brief.links'))?.[1];
      if (fields['brief.requirements'] || linkError) {
        setFieldErrors({ requirements: fields['brief.requirements'], links: linkError });
      } else {
        setError(apiError.message);
      }
      if (apiError.code === 'CART_HAS_UNAVAILABLE_ITEMS') cartApi.get().then(setCart, () => undefined);
      return;
    }

    if (session.gateway.provider === 'mock') {
      setStage('idle');
      setMockSession(session);
      return;
    }

    try {
      setStage('paying');
      const count = cart?.items.length ?? 1;
      const outcome = await payWithRazorpay(session, `Booking for ${count} creator ${count === 1 ? 'service' : 'services'}`, async (response) => {
        setStage('confirming');
        await checkoutApi.verify(session.payment.id, {
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
      });
      if (outcome.status === 'paid') {
        await finish(session.payment.id);
        return;
      }
      setStage('idle');
      if (outcome.status === 'dismissed') {
        if (outcome.message) setError(outcome.message);
        else setNotice('Payment window closed. Nothing was charged and your cart is saved.');
      } else {
        setError(
          `${outcome.message} Your payment reference is ${outcome.reference}. If you were charged, your orders appear under My orders within a few minutes.`,
        );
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
      await checkoutApi.mockPay(mockSession.payment.id);
      await finish(mockSession.payment.id);
    } catch (err) {
      setStage('idle');
      setError((err as ApiError).message);
    }
  }

  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <Alert>{loadError}</Alert>
      </main>
    );
  }

  if (!cart) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
        <Spinner />
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-col items-center px-5 py-16 text-center">
        <Art name="emptyCart" float eager className="w-64" sizes="256px" />
        <h1 className="mt-6 text-3xl font-extrabold text-ink">Your cart is empty</h1>
        <p className="mt-2 text-ink/70">Find a creator you like and add their services here. You can book several creators in one payment.</p>
        <Link href="/creators" className={buttonClass('primary', 'mt-6')}>
          Find creators <span aria-hidden="true">→</span>
        </Link>
      </main>
    );
  }

  const unavailable = cart.items.filter((i) => !i.available);
  const busy = stage !== 'idle';

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <h1 className="text-3xl font-extrabold text-ink">Your cart</h1>
      <p className="mt-1 text-ink/65">
        {cart.items.length} of {cart.maxItems} services. Each service becomes its own order with its creator.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <section aria-label="Services in your cart" className="space-y-3">
          {unavailable.length > 0 && (
            <Alert>Some services can no longer be booked. Remove them to check out.</Alert>
          )}
          {cart.items.map((item) => (
            <CartRow key={item.serviceId} item={item} removing={removing === item.serviceId} disabled={busy} onRemove={() => remove(item.serviceId)} />
          ))}
          <Link href="/creators" className="inline-flex items-center gap-1 pt-2 text-sm font-semibold text-brand-700 hover:text-brand-800">
            <Icon name="plus" className="h-4 w-4" /> Add more creators
          </Link>
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <h2 className="text-lg font-bold text-ink">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="font-semibold text-ink">Order total</dt>
                <dd className="font-bold text-ink">{formatPaise(cart.totalPaise)}</dd>
              </div>
              <div className="flex justify-between rounded-2xl bg-brand-50 px-3 py-2.5 text-base">
                <dt className="font-bold text-ink">Pay now (booking)</dt>
                <dd className="font-extrabold text-brand-700">{formatPaise(cart.payNowPaise)}</dd>
              </div>
              {cart.payLaterPaise > 0 && (
                <div className="flex justify-between px-3">
                  <dt className="text-ink/70">Pay after each creator accepts</dt>
                  <dd className="font-semibold text-ink">{formatPaise(cart.payLaterPaise)}</dd>
                </div>
              )}
            </dl>
            <p className="mt-2 text-xs text-ink/60">
              A booking amount of {formatPaise(cart.bookingAmountPaise)} per service is charged now and counts toward the total.
            </p>

            <form onSubmit={handleCheckout} className="mt-6 space-y-4" noValidate>
              <TextArea
                id="requirements"
                label="Your brief"
                value={requirements}
                maxLength={MAX_REQUIREMENTS}
                onChange={(e) => setRequirements(e.target.value)}
                error={fieldErrors.requirements}
                hint={`What should the creators make? Product, key message, dos and don'ts, tags. Shared with every creator in this cart. ${requirements.trim().length}/${MAX_REQUIREMENTS}`}
                placeholder="We are launching a summer range of linen shirts. Show the shirt in a day-out reel, mention free shipping and tag @ourbrand…"
                disabled={busy}
              />
              <TextArea
                id="links"
                label="Reference links (optional)"
                value={links}
                onChange={(e) => setLinks(e.target.value)}
                error={fieldErrors.links}
                hint={`Product page, mood board or examples. One per line, up to ${MAX_LINKS}.`}
                placeholder="https://"
                className="[&_textarea]:min-h-20"
                disabled={busy}
              />

              {error && <Alert>{error}</Alert>}
              {notice && !error && <Alert tone="info">{notice}</Alert>}

              {mockSession ? (
                <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">
                  <p className="font-semibold">Test mode: no real payment</p>
                  <p className="mt-1">The API is using the mock payment provider. Set the Razorpay keys on the API to take real payments.</p>
                  <div className="mt-3 flex gap-2">
                    <Button loading={stage === 'confirming'} onClick={completeMockPayment} type="button">
                      Complete test payment
                    </Button>
                    <Button variant="ghost" type="button" disabled={busy} onClick={() => setMockSession(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button type="submit" className="w-full" loading={busy} disabled={unavailable.length > 0}>
                  {stage === 'confirming' ? 'Confirming payment…' : `Pay booking ${formatPaise(cart.payNowPaise)}`}
                </Button>
              )}
            </form>

            <div className="mt-5 space-y-1.5 text-xs text-ink/60">
              <p className="flex gap-1.5">
                <Icon name="shield" className="h-4 w-4 shrink-0" /> Payments are processed securely by Razorpay.
              </p>
              <p>
                Each creator has 48 hours to accept. If they decline or do not respond, your booking amount is refunded in full. Once a creator accepts, pay
                the rest within 48 hours or the booking amount is kept. If a creator cannot deliver after you have paid in full, you are refunded under our
                cancellation policy.
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </main>
  );
}

function CartRow({ item, removing, disabled, onRemove }: { item: CartItem; removing: boolean; disabled: boolean; onRemove: () => void }) {
  return (
    <article className={cx('glass flex gap-4 rounded-3xl p-5', !item.available && 'opacity-75')}>
      {item.creator ? (
        <Link href={`/creators/${item.creator.id}`} className="shrink-0" aria-label={`${item.creator.name}'s profile`}>
          <CreatorAvatar name={item.creator.name} src={item.creator.profilePictureUrl} size="h-12 w-12" />
        </Link>
      ) : (
        <span className="h-12 w-12 shrink-0 rounded-full bg-brand-100" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {item.creator && (
              <p className="text-sm text-ink/65">
                {item.creator.name}
                {item.creator.username && <span className="text-ink/45"> · @{item.creator.username}</span>}
              </p>
            )}
            <h3 className="font-bold text-ink">{item.title}</h3>
            {item.category && <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{item.category.name}</p>}
          </div>
          {item.available && <p className="shrink-0 text-lg font-extrabold text-ink">{formatPaise(item.pricePaise)}</p>}
        </div>
        {item.available ? (
          <p className="mt-2 text-xs text-ink/60">
            Delivered in {item.deliveryDays} {item.deliveryDays === 1 ? 'day' : 'days'} ·{' '}
            {item.revisionsIncluded === 0 ? 'No revisions' : `${item.revisionsIncluded} ${item.revisionsIncluded === 1 ? 'revision' : 'revisions'}`} ·{' '}
            <span className="font-semibold text-ink/75">{formatPaise(item.bookingPaise)} booking now</span>
          </p>
        ) : (
          <p className="mt-2 text-sm font-semibold text-rose-600">{item.unavailableReason}</p>
        )}
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled || removing}
          className="mt-3 text-sm font-semibold text-ink/60 hover:text-rose-600 disabled:opacity-50"
        >
          {removing ? 'Removing…' : 'Remove'}
        </button>
      </div>
    </article>
  );
}
