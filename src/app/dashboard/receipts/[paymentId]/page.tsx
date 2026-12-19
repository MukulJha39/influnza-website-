import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Spinner } from '@/components/ui';
import { ReceiptView } from './ReceiptView';

export const metadata: Metadata = { title: 'Receipt' };

export default function ReceiptPage(props: PageProps<'/dashboard/receipts/[paymentId]'>) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
          <Spinner />
        </div>
      }
    >
      <ReceiptLoader params={props.params} />
    </Suspense>
  );
}

async function ReceiptLoader({ params }: { params: PageProps<'/dashboard/receipts/[paymentId]'>['params'] }) {
  const { paymentId } = await params;
  return <ReceiptView paymentId={paymentId} />;
}
