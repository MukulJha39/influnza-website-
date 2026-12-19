import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Spinner } from '@/components/ui';
import { OrderView } from './OrderView';

export const metadata: Metadata = { title: 'Order' };

export default function OrderPage(props: PageProps<'/dashboard/orders/[id]'>) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
          <Spinner />
        </div>
      }
    >
      <OrderLoader params={props.params} />
    </Suspense>
  );
}

async function OrderLoader({ params }: { params: PageProps<'/dashboard/orders/[id]'>['params'] }) {
  const { id } = await params;
  return <OrderView id={id} />;
}
