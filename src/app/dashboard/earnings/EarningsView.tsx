'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Art } from '@/components/brand/Art';
import { Alert, Button, Card, Field, Spinner, cx } from '@/components/ui';
import { ApiError, payoutsApi, type Earnings, type PayoutAccount } from '@/lib/api';
import { formatPaise } from '@/lib/money';
import { formatDate } from '@/lib/orders';
import { useCreatorOnly } from '../useCreatorOnly';

export function EarningsView() {
  const isCreator = useCreatorOnly();
  const [earnings, setEarnings] = useState<Earnings | null>(null);
  const [account, setAccount] = useState<PayoutAccount | null | undefined>(undefined);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isCreator) return;
    Promise.all([payoutsApi.earnings(), payoutsApi.account()]).then(
      ([e, a]) => {
        setEarnings(e);
        setAccount(a.account);
      },
      (err: ApiError) => setError(err.message),
    );
  }, [isCreator]);

  if (error) {
    return (
      <main className="mx-auto w-full max-w-4xl px-5 py-8">
        <Alert>{error}</Alert>
      </main>
    );
  }
  if (!earnings || account === undefined) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
        <Spinner />
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-8">
      <Link href="/dashboard" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
        ← Dashboard
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-ink">Earnings</h1>
      <p className="mt-1 text-ink/65">
        You earn your full service price. Once an order is completed, Influnza pays it to your bank account.
      </p>

      <section className="glass mt-6 grid grid-cols-3 divide-x divide-brand-100 rounded-[28px] py-5 text-center">
        <Amount label="To be paid" value={earnings.pendingPaise} highlight />
        <Amount label="In progress" value={earnings.inProgressPaise} />
        <Amount label="Paid to you" value={earnings.paidPaise} />
      </section>

      {!account && earnings.pendingPaise > 0 && (
        <div className="mt-5">
          <Alert>Add your bank account details below so we can pay you.</Alert>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <AccountCard account={account} onSaved={setAccount} />

        <Card>
          <h2 className="text-lg font-bold text-ink">Waiting for payout</h2>
          {earnings.pendingOrders.length === 0 ? (
            <div className="mt-3 flex items-center gap-4">
              <Art name="moneyProgress" float className="w-28 shrink-0" sizes="112px" />
              <p className="text-sm text-ink/65">Nothing waiting. Completed orders appear here until they are paid out.</p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-brand-100 text-sm">
              {earnings.pendingOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link href={`/dashboard/orders/${o.id}`} className="min-w-0 hover:text-brand-700">
                    <span className="block truncate font-semibold text-ink">{o.title}</span>
                    <span className="text-xs text-ink/55">
                      {o.number} · completed {formatDate(o.completedAt)}
                    </span>
                  </Link>
                  <span className="shrink-0 font-bold text-ink">{formatPaise(o.pricePaise)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="text-lg font-bold text-ink">Payouts</h2>
        {earnings.payouts.length === 0 ? (
          <div className="mt-3 flex items-center gap-4">
            <Art name="money" float className="w-28 shrink-0" sizes="112px" />
            <p className="text-sm text-ink/65">No payouts yet. Your payouts will appear here once completed orders are paid out.</p>
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-brand-100 text-sm">
            {earnings.payouts.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <span>
                  <span className="block font-semibold text-ink">
                    {formatDate(p.paidAt)} · {p.orders} {p.orders === 1 ? 'order' : 'orders'}
                  </span>
                  <span className="text-xs text-ink/55">
                    To {p.destination} · ref {p.reference}
                  </span>
                </span>
                <span className="font-bold text-emerald-700">{formatPaise(p.amountPaise)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </main>
  );
}

function Amount({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="px-2">
      <p className={cx('text-2xl font-extrabold', highlight ? 'text-brand-700' : 'text-ink')}>{formatPaise(value)}</p>
      <p className="text-sm text-ink/60">{label}</p>
    </div>
  );
}

function AccountCard({ account, onSaved }: { account: PayoutAccount | null; onSaved: (account: PayoutAccount) => void }) {
  const [editing, setEditing] = useState(!account);
  const [holder, setHolder] = useState(account?.accountHolderName ?? '');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmNumber, setConfirmNumber] = useState('');
  const [ifsc, setIfsc] = useState(account?.ifsc ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    setError('');
    const next: Record<string, string> = {};
    if (accountNumber.trim() !== confirmNumber.trim()) next.confirmNumber = 'The account numbers do not match';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      const { account: saved } = await payoutsApi.saveAccount({
        method: 'bank',
        accountHolderName: holder.trim(),
        accountNumber: accountNumber.trim(),
        ifsc: ifsc.trim(),
      });
      onSaved(saved);
      setEditing(false);
      setAccountNumber('');
      setConfirmNumber('');
    } catch (err) {
      const apiError = err as ApiError;
      const fields = apiError.fieldErrors;
      if (Object.keys(fields).length) setErrors(fields);
      else setError(apiError.message);
    } finally {
      setSaving(false);
    }
  }

  if (!editing && account) {
    return (
      <Card>
        <h2 className="text-lg font-bold text-ink">Payout details</h2>
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-ink/65">Name</dt>
            <dd className="font-semibold text-ink">{account.accountHolderName}</dd>
          </div>
          {account.method === 'bank' ? (
            <>
              <div className="flex justify-between gap-3">
                <dt className="text-ink/65">Bank account</dt>
                <dd className="font-semibold text-ink">••••{account.accountLast4}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink/65">IFSC</dt>
                <dd className="font-semibold text-ink">{account.ifsc}</dd>
              </div>
            </>
          ) : (
            <div className="flex justify-between gap-3">
              <dt className="text-ink/65">UPI</dt>
              <dd className="font-semibold text-ink">{account.upiId}</dd>
            </div>
          )}
        </dl>
        {account.method !== 'bank' && (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
            We now pay creators by bank transfer only. Please add your bank account details.
          </p>
        )}
        <Button variant="soft" className="mt-4" onClick={() => setEditing(true)}>
          {account.method === 'bank' ? 'Change' : 'Add bank account'}
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <h2 className="text-lg font-bold text-ink">Payout details</h2>
      <p className="mt-1 text-sm text-ink/65">Payouts go to a bank account in your name. Your account number is stored encrypted and only used to pay you.</p>
      <form onSubmit={save} className="mt-4 space-y-4" noValidate>
        <Field id="holder" label="Name on the account" value={holder} onChange={(e) => setHolder(e.target.value)} error={errors.accountHolderName} autoComplete="name" />
        <Field
              id="account-number"
              label="Account number"
              inputMode="numeric"
              autoComplete="off"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
              error={errors.accountNumber}
            />
            <Field
              id="confirm-number"
              label="Account number again"
              inputMode="numeric"
              autoComplete="off"
              value={confirmNumber}
              onChange={(e) => setConfirmNumber(e.target.value.replace(/\D/g, ''))}
              error={errors.confirmNumber}
            />
            <Field id="ifsc" label="IFSC" value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase())} error={errors.ifsc} placeholder="HDFC0001234" />
        {error && <Alert>{error}</Alert>}
        <div className="flex gap-2">
          <Button type="submit" loading={saving}>
            Save
          </Button>
          {account && (
            <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
