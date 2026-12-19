import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CampaignsHome } from './CampaignLists';

export const metadata: Metadata = { title: 'Campaign posts' };

export default function CampaignsPage() {
  // The lists read ?tab=, ?status=, ?q= and ?category= from the URL
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <CampaignsHome />
    </Suspense>
  );
}
