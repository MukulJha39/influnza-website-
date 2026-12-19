import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SignupForm } from './SignupForm';

export const metadata: Metadata = { title: 'Create your account' };

export default function SignupPage() {
  // SignupForm reads ?role= from the URL, which is only known at request time
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <SignupForm />
    </Suspense>
  );
}
