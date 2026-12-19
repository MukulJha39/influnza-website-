'use client';

import { useState, type ReactNode } from 'react';
import { Avatar } from '@/components/SiteHeader';

/**
 * An Instagram CDN image. Those URLs expire until the next sync, so a broken
 * or missing image shows the fallback instead of a broken-image icon.
 */
export function RemoteImage({
  src,
  alt,
  className,
  fallback,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallback: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <>{fallback}</>;
  return (
    // Instagram CDN hosts vary and URLs expire, so next/image optimisation does not fit here
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

/** Instagram profile picture, or the creator's initials. */
export function CreatorAvatar({ name, src, size = 'h-16 w-16' }: { name: string; src?: string; size?: string }) {
  return (
    <RemoteImage
      src={src}
      alt=""
      className={`${size} shrink-0 rounded-full object-cover ring-2 ring-white`}
      fallback={<Avatar name={name} size={`${size} shrink-0 text-lg`} />}
    />
  );
}
