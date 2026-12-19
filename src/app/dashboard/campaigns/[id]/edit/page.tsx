import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Spinner } from '@/components/ui';
import { CampaignForm } from '../../CampaignForm';

export const metadata: Metadata = { title: 'Edit campaign post' };

export default function EditCampaignPage(props: PageProps<'/dashboard/campaigns/[id]/edit'>) {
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

async function Loader({ params }: { params: PageProps<'/dashboard/campaigns/[id]/edit'>['params'] }) {
  const { id } = await params;
  return <CampaignForm id={id} />;
}
