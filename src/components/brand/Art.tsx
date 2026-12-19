import Image, { type StaticImageData } from 'next/image';
import type { CSSProperties } from 'react';
import { cx } from '../ui';

import analytics from '@/assets/3d/analytics.webp';
import badges from '@/assets/3d/badges.webp';
import bell from '@/assets/3d/bell.webp';
import bellGold from '@/assets/3d/bell-gold.webp';
import bookingsCalendar from '@/assets/3d/bookings-calendar.webp';
import boyCamera from '@/assets/3d/boy-camera.webp';
import boyCelebrate from '@/assets/3d/boy-celebrate.webp';
import boyLaptop from '@/assets/3d/boy-laptop.webp';
import boySelfie from '@/assets/3d/boy-selfie.webp';
import boySitting from '@/assets/3d/boy-sitting.webp';
import boyStanding from '@/assets/3d/boy-standing.webp';
import cloud from '@/assets/3d/cloud.webp';
import emptyCart from '@/assets/3d/empty-cart.webp';
import comments from '@/assets/3d/comments.webp';
import creatorDesk from '@/assets/3d/creator-desk.webp';
import crown from '@/assets/3d/crown.webp';
import equipment from '@/assets/3d/equipment.webp';
import followers from '@/assets/3d/followers.webp';
import genzScene from '@/assets/3d/genz-scene.webp';
import gifts from '@/assets/3d/gifts.webp';
import girlBanner from '@/assets/3d/girl-banner.webp';
import girlBanner2 from '@/assets/3d/girl-banner-2.webp';
import girlBust from '@/assets/3d/girl-bust.webp';
import girlChart from '@/assets/3d/girl-chart.webp';
import girlSitting from '@/assets/3d/girl-sitting.webp';
import hearts from '@/assets/3d/hearts.webp';
import instagram from '@/assets/3d/instagram.webp';
import likes from '@/assets/3d/likes.webp';
import nothingFound from '@/assets/3d/nothing-found.webp';
import money from '@/assets/3d/money.webp';
import moneyProgress from '@/assets/3d/money-progress.webp';
import proposal from '@/assets/3d/proposal.webp';
import videoCreation from '@/assets/3d/video-creation.webp';
import views from '@/assets/3d/views.webp';

/** The 3D illustration set (purple Gen-Z style), optimized to WebP in src/assets/3d. */
export const art = {
  analytics,
  badges,
  bell,
  bellGold,
  bookingsCalendar,
  boyCamera,
  boyCelebrate,
  boyLaptop,
  boySelfie,
  boySitting,
  boyStanding,
  cloud,
  comments,
  emptyCart,
  creatorDesk,
  crown,
  equipment,
  followers,
  genzScene,
  gifts,
  girlBanner,
  girlBanner2,
  girlBust,
  girlChart,
  girlSitting,
  hearts,
  instagram,
  likes,
  money,
  moneyProgress,
  nothingFound,
  proposal,
  videoCreation,
  views,
} satisfies Record<string, StaticImageData>;

export type ArtName = keyof typeof art;

/**
 * A 3D illustration. Decorative by default (empty alt); pass `alt` when the picture carries meaning.
 * `float` makes it bob gently; `delay` staggers several floating pieces.
 */
export function Art({
  name,
  alt = '',
  className,
  sizes = '(max-width: 768px) 50vw, 25vw',
  float,
  delay = 0,
  eager,
  flat,
  style,
}: {
  name: ArtName;
  alt?: string;
  className?: string;
  sizes?: string;
  float?: boolean;
  delay?: number;
  eager?: boolean;
  /** Skip the soft purple drop shadow (for full scenes with their own background). */
  flat?: boolean;
  style?: CSSProperties;
}) {
  return (
    <Image
      src={art[name]}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      sizes={sizes}
      loading={eager ? 'eager' : undefined}
      preload={eager}
      draggable={false}
      className={cx(
        'pointer-events-none h-auto select-none',
        !flat && 'drop-shadow-[0_18px_30px_rgba(98,36,204,0.28)]',
        float && 'anim-bob',
        className,
      )}
      style={{ ...(delay ? { animationDelay: `${-delay}s` } : null), ...style }}
    />
  );
}
