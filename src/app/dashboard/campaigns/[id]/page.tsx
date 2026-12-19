import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Spinner } from '@/components/ui';
import { CampaignDetail } from './CampaignDetail';

export const metadata: Metadata = { title: 'Campaign post' };

export default function CampaignPage(props: PageProps<'/dashboard/campaigns/[id]'>) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
          <Spinner />
        </div>
      }
    >
      <Loader params={props.params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: PageProps<'/dashboard/campaigns/[id]'>['params'] }) {
  const { id } = await params;
  return <CampaignDetail id={id} />;
}
