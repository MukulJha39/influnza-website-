import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Spinner } from '@/components/ui';
import { InstagramSettings } from './InstagramSettings';

export const metadata: Metadata = { title: 'Instagram' };

export default function InstagramPage() {
  // InstagramSettings reads ?result= from the OAuth redirect, which is only known at request time
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-24 text-brand-600">
          <Spinner />
        </div>
      }
    >
      <InstagramSettings />
    </Suspense>
  );
}
