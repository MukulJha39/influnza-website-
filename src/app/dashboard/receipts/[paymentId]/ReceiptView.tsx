'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { Alert, Button, Spinner } from '@/components/ui';
import { ApiError, receiptsApi, type Receipt } from '@/lib/api';
import { formatPaise } from '@/lib/money';
import { formatDateTime } from '@/lib/orders';

export function ReceiptView({ paymentId }: { paymentId: string }) {
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    receiptsApi.get(paymentId).then(
      ({ receipt: next }) => setReceipt(next),
      (err: ApiError) => setError(err.status === 404 ? 'We could not find this receipt.' : err.message),
    );
  }, [paymentId]);

  if (error) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <Alert>{error}</Alert>
      </main>
    );
  }
  if (!receipt) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
        <Spinner />
      </div>
    );
  }

  const { business, billedTo } = receipt;
  const firstOrder = receipt.items[0];

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-8 print:max-w-none print:p-0">
      <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
        {firstOrder ? (
          <Link href={`/dashboard/orders/${firstOrder.orderId}`} className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            ← Back to order
          </Link>
        ) : (
          <span />
        )}
        <Button onClick={() => window.print()}>Print / Save as PDF</Button>
      </div>

      <article className="rounded-[28px] bg-white p-8 text-ink shadow-sm ring-1 ring-brand-100 print:rounded-none print:p-0 print:shadow-none print:ring-0">
        <header className="flex flex-col gap-6 border-b border-ink/10 pb-6 sm:flex-row sm:justify-between">
          <div>
            <p className="text-2xl font-extrabold text-brand-700">{business.legalName}</p>
            {business.address && <p className="mt-1 whitespace-pre-line text-sm text-ink/70">{business.address}</p>}
            {business.email && <p className="text-sm text-ink/70">{business.email}</p>}
            {business.gstin && <p className="text-sm text-ink/70">GSTIN: {business.gstin}</p>}
          </div>
          <div className="sm:text-right">
            <h1 className="text-xl font-bold">Payment receipt</h1>
            <p className="mt-1 text-sm text-ink/70">No. {receipt.number}</p>
            <p className="text-sm text-ink/70">{formatDateTime(receipt.issuedAt)}</p>
          </div>
        </header>

        <section className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Billed to</p>
            <p className="mt-1 font-semibold">{billedTo.name}</p>
            {billedTo.email && <p className="text-sm text-ink/70">{billedTo.email}</p>}
            {billedTo.phone && <p className="text-sm text-ink/70">{billedTo.phone}</p>}
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Payment</p>
            <p className="mt-1 text-sm">{receipt.kind === 'booking' ? 'Booking amount' : 'Balance payment'}</p>
            {receipt.method && <p className="text-sm capitalize text-ink/70">{receipt.method}</p>}
            {receipt.gatewayPaymentId && <p className="break-all text-sm text-ink/70">Ref. {receipt.gatewayPaymentId}</p>}
            {receipt.provider === 'mock' && <p className="text-sm font-semibold text-amber-700">Test payment</p>}
          </div>
        </section>

        <table className="mt-8 w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-xs uppercase tracking-wide text-ink/50">
              <th className="pb-2 font-semibold">Order</th>
              <th className="pb-2 text-right font-semibold">Order total</th>
              <th className="pb-2 text-right font-semibold">Paid now</th>
            </tr>
          </thead>
          <tbody>
            {receipt.items.map((item) => (
              <tr key={item.orderId} className="border-b border-ink/5 align-top">
                <td className="py-3 pr-3">
                  <p className="font-semibold">{item.description}</p>
                  <p className="text-xs text-ink/60">{item.orderNumber}</p>
                </td>
                <td className="py-3 text-right">{formatPaise(item.orderTotalPaise)}</td>
                <td className="py-3 text-right font-semibold">{formatPaise(item.amountPaise)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="pt-4 font-bold" colSpan={2}>
                Total paid
              </td>
              <td className="pt-4 text-right text-lg font-extrabold text-brand-700">{formatPaise(receipt.totalPaise)}</td>
            </tr>
          </tfoot>
        </table>

        {receipt.refunds.length > 0 && (
          <section className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Refunds</p>
            <ul className="mt-2 space-y-1 text-sm">
              {receipt.refunds.map((refund, index) => (
                <Line key={`${refund.orderNumber}-${index}`} label={`${refund.orderNumber} · ${refund.status === 'processed' ? `refunded ${refund.processedAt ? formatDateTime(refund.processedAt) : ''}` : 'processing'}`}>
                  − {formatPaise(refund.amountPaise)}
                </Line>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-10 border-t border-ink/10 pt-4 text-xs text-ink/55">{receipt.note}</p>
      </article>
    </main>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li className="flex justify-between gap-3">
      <span className="text-ink/70">{label}</span>
      <span className="font-semibold">{children}</span>
    </li>
  );
}
