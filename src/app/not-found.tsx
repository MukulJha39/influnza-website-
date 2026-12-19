import type { Metadata } from 'next';
import Link from 'next/link';
import { Art } from '@/components/brand/Art';
import { Icon, type IconName } from '@/components/brand/Icons';
import { Pill, buttonClass } from '@/components/ui';

export const metadata: Metadata = { title: 'Page not found' };

const shortcuts: Array<{ href: string; label: string; text: string; icon: IconName }> = [
  { href: '/creators', label: 'Find creators', text: 'Browse verified Instagram creators', icon: 'search' },
  { href: '/dashboard', label: 'Dashboard', text: 'Your orders, bookings and profile', icon: 'chart' },
  { href: '/signup?role=creator', label: 'Join as a creator', text: 'Set your prices and get booked', icon: 'star' },
];

/** Shown for any URL that doesn't exist, and for notFound() calls without a closer not-found page. */
export default function NotFound() {
  return (
    <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center overflow-x-clip px-5 py-10 text-center sm:py-14">
      {/* the 404 sits behind the illustration like a giant sticker */}
      <div className="relative w-full max-w-2xl">
        <p
          aria-hidden="true"
          className="text-gradient anim-gradient select-none text-[9rem] font-black leading-none tracking-tighter opacity-90 sm:text-[14rem]"
        >
          404
        </p>
        <Art
          name="cloud"
          float
          delay={0.8}
          className="absolute -left-2 top-2 w-24 sm:-left-10 sm:w-40"
          sizes="160px"
        />
        <Art
          name="hearts"
          float
          delay={2.2}
          className="absolute -right-2 top-0 w-20 sm:-right-8 sm:w-32"
          sizes="130px"
        />
        <Art
          name="nothingFound"
          eager
          className="anim-pop relative mx-auto -mt-20 w-full max-w-md sm:-mt-32"
          sizes="(max-width: 640px) 90vw, 448px"
        />
      </div>

      <Pill className="anim-fade-up mt-6">
        Error 404
      </Pill>
      <h1 className="anim-fade-up mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
        This page <span className="text-gradient">doesn&apos;t exist</span>
      </h1>
      <p className="anim-fade-up mt-3 max-w-lg text-ink/70 [animation-delay:80ms]">
        The link might be broken, or the page moved somewhere else. No stress, here&apos;s where the good stuff is.
      </p>

      <div className="anim-fade-up mt-7 flex flex-wrap justify-center gap-3 [animation-delay:140ms]">
        <Link href="/" className={buttonClass('primary', 'px-6 py-3 text-base hover:-translate-y-0.5')}>
          Take me home <span aria-hidden="true">→</span>
        </Link>
        <Link href="/creators" className={buttonClass('soft', 'px-6 py-3 text-base hover:-translate-y-0.5')}>
          Find creators
        </Link>
      </div>

      <nav aria-label="Popular pages" className="mt-12 grid w-full max-w-3xl gap-4 text-left sm:grid-cols-3">
        {shortcuts.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            style={{ animationDelay: `${200 + index * 70}ms` }}
            className="glass anim-fade-up group flex items-center gap-3 rounded-3xl p-4 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60"
          >
            <span className="icon-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform group-hover:rotate-[-8deg] group-hover:scale-110">
              <Icon name={item.icon} className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-bold text-ink">{item.label}</span>
              <span className="block text-xs text-ink/60">{item.text}</span>
            </span>
          </Link>
        ))}
      </nav>
    </main>
  );
}
