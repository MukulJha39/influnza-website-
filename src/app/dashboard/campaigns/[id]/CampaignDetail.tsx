'use client';

import { useAuth } from '@/lib/auth-context';
import { BrandCampaignView } from './BrandCampaignView';
import { CreatorCampaignView } from './CreatorCampaignView';

export function CampaignDetail({ id }: { id: string }) {
  const { user } = useAuth();
  if (!user) return null;
  return user.role === 'creator' ? <CreatorCampaignView id={id} /> : <BrandCampaignView id={id} />;
}
