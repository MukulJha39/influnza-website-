import type { Metadata } from 'next';
import { CampaignForm } from '../CampaignForm';

export const metadata: Metadata = { title: 'Post a requirement' };

export default function NewCampaignPage() {
  return <CampaignForm />;
}
