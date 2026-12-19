import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { SITE } from '@/lib/site';

const COLUMNS: Array<{ title: string; links: Array<{ href: string; label: string }> }> = [
  {
    title: 'For brands',
    links: [
      { href: '/creators', label: 'Find creators' },
      { href: '/dashboard/campaigns/new', label: 'Post a requirement' },
      { href: '/about#how-it-works', label: 'How booking works' },
      { href: '/signup', label: 'Create a brand account' },
    ],
  },
  {
    title: 'For creators',
    links: [
      { href: '/signup?role=creator', label: 'Join as a creator' },
      { href: '/dashboard/campaigns', label: 'Brand posts' },
      { href: '/dashboard/earnings', label: 'Earnings & payouts' },
      { href: '/login', label: 'Sign in' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/contact', label: 'Contact us' },
    ],
  },
  {
    title: 'Policies',
    links: [
      { href: '/terms', label: 'Terms of use' },
      { href: '/privacy', label: 'Privacy policy' },
      { href: '/refund-policy', label: 'Refunds & cancellations' },
      { href: '/delivery-policy', label: 'Delivery policy' },
    ],
  },
];

const TRUST = [
  {
    label: 'Secure payments',
    text: 'Processed by Razorpay',
    tone: 'from-emerald-400 to-teal-600',
    icon: 'M6 10V8a6 6 0 0 1 12 0v2M5 10h14v10H5V10Zm7 4v2',
  },
  {
    label: 'Verified creators',
    text: 'Reviewed by our team',
    tone: 'from-sky-400 to-indigo-600',
    icon: 'M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6L12 3Zm-3 9 2 2 4-4',
  },
  {
    label: 'Made in India',
    text: 'For Indian brands & creators',
    tone: 'from-amber-400 to-orange-600',
    icon: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-20 overflow-hidden bg-linear-to-br from-[#1b0b3d] via-[#2a1260] to-[#3b1386] text-white print:hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl" />

      <div className="relative mx-auto w-full max-w-6xl px-5 pt-14">
        {/* Call to action */}
        <div className="flex flex-col items-start justify-between gap-5 rounded-[28px] bg-white/8 p-6 ring-1 ring-white/15 backdrop-blur sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-2xl font-extrabold leading-tight">Ready to make something people love?</p>
            <p className="mt-1 text-white/70">Brands book in minutes. Creators get paid safely. No DMs, no haggling.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/creators"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-50"
            >
              Find creators <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/signup?role=creator"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/40 transition hover:bg-white/10"
            >
              Join as a creator
            </Link>
          </div>
        </div>

        {/* Links */}
        <div className="grid gap-10 py-12 md:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div>
            <Logo variant="dark" className="h-11 w-auto" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
              India’s marketplace for booking Instagram creators at fixed, fair prices: Reels, Stories and posts, paid safely through the platform.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/50">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-white/80 transition hover:text-white hover:underline hover:underline-offset-4">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Trust strip */}
        <ul className="grid gap-3 border-t border-white/10 py-6 sm:grid-cols-3">
          {TRUST.map((t) => (
            <li key={t.label} className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br shadow-md ${t.tone}`}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={t.icon} />
                </svg>
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-semibold text-white">{t.label}</span>
                <span className="block text-xs text-white/55">{t.text}</span>
              </span>
            </li>
          ))}
        </ul>

        {/* Bottom bar */}
        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {SITE.brand} is operated by {SITE.legalName}. All rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Payments processed securely by Razorpay</span>
            <Link href="/contact" className="font-semibold text-white/75 hover:text-white">
              Need help? Contact us →
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
