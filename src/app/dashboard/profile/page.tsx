import type { Metadata } from 'next';
import { ProfileEditor } from './ProfileEditor';

export const metadata: Metadata = { title: 'Creator profile' };

export default function ProfilePage() {
  return <ProfileEditor />;
}
