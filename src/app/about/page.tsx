import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Art, type ArtName } from '@/components/brand/Art';
import { Icon, type IconName } from '@/components/brand/Icons';
import { Pill, buttonClass } from '@/components/ui';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About us',
  description: `${SITE.brand} helps Indian businesses book Instagram creators at fixed, fair prices, and helps creators get paid safely.`,
};

/* Facts from how the platform works, not marketing numbers */
const PROMISES: Array<{ value: string; label: string; text: string }> = [
  { value: '48h', label: 'to accept', text: 'Creators confirm every booking within 48 hours, or you’re refunded.' },
  { value: '72h', label: 'review window', text: 'Time to approve a draft or ask for changes.' },
  { value: '0', label: 'DMs needed', text: 'Brief, drafts and payment all live in one place.' },
  { value: '100%', label: 'secure checkout', text: 'Every payment goes through Razorpay.' },
];

const OLD_WAY = [
  'Dozens of DMs to find out a price',
  'Follower counts you can’t verify',
  'Paying upfront and hoping for the best',
  'Creators chasing invoices for weeks',
  'No one to turn to when things go wrong',
];

const NEW_WAY = [
  'Fixed prices, visible before you book',
  'Instagram-verified creators, reviewed by our team',
  'A small booking amount; the rest only once the creator accepts',
  'Creators paid the full price when the work is done',
  'Clear deadlines, refunds and a team that resolves disputes',
];

const VALUES: Array<{ icon: IconName; title: string; text: string; tone: string }> = [
  { icon: 'wallet', title: 'Fair for both sides', text: 'Creators set their own prices. Brands see exactly what they pay. Nobody haggles in DMs.', tone: 'from-orange-100 to-amber-50' },
  { icon: 'shield', title: 'Trust built in', text: 'Verified Instagram accounts, honest ratings from real bookings, and money held safely until delivery.', tone: 'from-emerald-100 to-teal-50' },
  { icon: 'bolt', title: 'Fast by default', text: 'Book in minutes, or post a requirement and let creators come to you with quotes.', tone: 'from-violet-100 to-fuchsia-50' },
  { icon: 'star', title: 'Creators first', text: 'Creators are the heart of Influnza. We make their work easier to find, book and get paid for.', tone: 'from-pink-100 to-rose-50' },
];

const BRAND_STEPS: Array<{ art: ArtName; title: string; text: string }> = [
  { art: 'analytics', title: 'Find or post', text: 'Filter creators by niche, city, language, followers and price, or post a requirement for creators to apply.' },
  { art: 'proposal', title: 'Book securely', text: 'Pay a small booking amount. Once the creator accepts, pay the balance and the work starts.' },
  { art: 'videoCreation', title: 'Review and go live', text: 'Approve the draft or ask for changes. The creator posts it and shares the live link.' },
];

const CREATOR_STEPS: Array<{ art: ArtName; title: string; text: string }> = [
  { art: 'instagram', title: 'Connect Instagram', text: 'Link your professional account so brands can trust your reach.' },
  { art: 'equipment', title: 'Set your menu', text: 'List your services with your own prices and delivery times, or apply to brand posts.' },
  { art: 'money', title: 'Create and get paid', text: 'Deliver great content and receive the full price of your service by bank transfer.' },
];

function Track({ label, title, steps, cta, accent }: { label: string; title: string; steps: typeof BRAND_STEPS; cta: { href: string; label: string }; accent: string }) {
  return (
    <div className="glass relative overflow-hidden rounded-[32px] p-6 sm:p-8">
      <div aria-hidden="true" className={`absolute -right-16 -top-16 h-48 w-48 rounded-full bg-linear-to-br opacity-60 blur-2xl ${accent}`} />
      <p className="relative text-xs font-bold uppercase tracking-[0.16em] text-brand-600">{label}</p>
      <h3 className="relative mt-1 text-2xl font-extrabold text-ink">{title}</h3>
      <ol className="relative mt-6">
        {steps.map((s, i) => (
          <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-10 top-20 h-[calc(100%-5rem)] border-l-2 border-dashed border-brand-200" />}
            <span className="icon-tile relative flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl">
              <Art name={s.art} className="max-h-14 max-w-16" sizes="80px" />
              <span className="absolute -left-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-linear-to-br from-brand-600 to-fuchsia-500 text-xs font-bold text-white shadow">
                {i + 1}
              </span>
            </span>
            <span className="pt-2">
              <span className="block text-lg font-bold text-ink">{s.title}</span>
              <span className="block text-sm leading-relaxed text-ink/65">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <Link href={cta.href} className={buttonClass('primary', 'relative mt-7')}>
        {cta.label} <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

function SectionHeading({ id, pill, children, text }: { id: string; pill: ReactNode; children: ReactNode; text?: string }) {
  return (
    <div className="text-center">
      <Pill>{pill}</Pill>
      <h2 id={id} className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {children}
      </h2>
      {text && <p className="mx-auto mt-2 max-w-xl text-ink/65">{text}</p>}
    </div>
  );
}

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-8">
      {/* ---------- Hero ---------- */}
      <section className="anim-fade-up mx-auto max-w-3xl pt-14 text-center sm:pt-20">
        <Pill>
          <Icon name="star" className="h-3.5 w-3.5" /> About {SITE.brand}
        </Pill>
        <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl">
          Built for the people who <span className="text-gradient">make the internet fun</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-ink/70">
          {SITE.brand} connects India’s creators with the brands that need them, with fixed prices, verified profiles and payments protected from the first
          booking to the final post.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/creators" className={buttonClass('primary', 'px-6 py-3 text-base')}>
            Find creators <span aria-hidden="true">→</span>
          </Link>
          <Link href="/signup?role=creator" className={buttonClass('soft', 'px-6 py-3 text-base')}>
            Join as a creator
          </Link>
        </div>
      </section>

      {/* ---------- Promise strip ---------- */}
      <section aria-label="Our promises" className="glass mt-14 grid grid-cols-2 rounded-[32px] p-2 lg:grid-cols-4 lg:divide-x lg:divide-brand-100">
        {PROMISES.map((p) => (
          <div key={p.label} className="px-5 py-5 text-center">
            <p className="text-gradient text-4xl font-extrabold tracking-tight">{p.value}</p>
            <p className="mt-1 text-sm font-bold text-ink">{p.label}</p>
            <p className="mx-auto mt-1 max-w-[14rem] text-xs leading-relaxed text-ink/60">{p.text}</p>
          </div>
        ))}
      </section>

      {/* ---------- Old way vs new way ---------- */}
      <section className="mt-24" aria-labelledby="why-heading">
        <SectionHeading id="why-heading" pill="Why we built it">
          Influencer marketing, <span className="text-gradient">without the chaos</span>
        </SectionHeading>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-[32px] bg-white/55 p-7 ring-1 ring-white">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-ink/45">The old way</p>
            <ul className="mt-5 space-y-3.5">
              {OLD_WAY.map((item) => (
                <li key={item} className="flex items-start gap-3 text-ink/60">
                  <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-rose-500">
                    ✕
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-[32px] bg-linear-to-br from-brand-700 via-brand-600 to-fuchsia-500 p-7 text-white shadow-[0_30px_60px_-24px_rgba(81,31,165,.7)]">
            <div aria-hidden="true" className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-pink-400/30 blur-2xl" />
            <p className="relative text-sm font-bold uppercase tracking-[0.14em] text-white/70">The {SITE.brand} way</p>
            <ul className="relative mt-5 space-y-3.5">
              {NEW_WAY.map((item) => (
                <li key={item} className="flex items-start gap-3 font-medium">
                  <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-brand-700">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- Mission ---------- */}
      <section className="mt-24 grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]" aria-labelledby="mission-heading">
        <div className="relative mx-auto aspect-[4/3.4] w-full max-w-md">
          <div aria-hidden="true" className="absolute inset-x-[6%] bottom-0 top-[12%] rounded-[48px] bg-linear-to-br from-brand-200 to-fuchsia-100" />
          <Art name="girlBust" className="absolute bottom-0 left-[4%] w-[52%]" sizes="240px" />
          <Art name="boyStanding" className="absolute bottom-0 right-[8%] w-[30%]" sizes="160px" />
          <Art name="followers" float delay={0.6} className="absolute right-[-4%] top-[2%] w-[34%]" sizes="180px" />
          <Art name="views" float delay={1.9} className="absolute left-[-4%] top-[8%] w-[32%]" sizes="170px" />
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand-600">Our mission</p>
          <h2 id="mission-heading" className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
            Every Indian creator should be able to <span className="text-gradient">earn from their craft</span>, and every business should be able to work with them.
          </h2>
          <p className="mt-5 leading-relaxed text-ink/70">
            India has millions of talented creators and millions of businesses that need them, from a neighbourhood café to a national brand. What’s been missing is
            a simple, trustworthy way for them to work together. That’s what we’re building.
          </p>
          <div className="mt-6 flex items-center gap-4 rounded-3xl bg-white/70 p-4 ring-1 ring-white">
            <span className="icon-tile flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
              <Icon name="flag" className="h-7 w-7" />
            </span>
            <p className="text-sm text-ink/70">
              {SITE.brand} is built and operated by <strong className="text-ink">{SITE.legalName}</strong>, a technology company based in India.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Values ---------- */}
      <section className="mt-24" aria-labelledby="values-heading">
        <SectionHeading id="values-heading" pill="What we stand for">
          The values behind <span className="text-gradient">every booking</span>
        </SectionHeading>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <li key={v.title} className={`group rounded-[28px] bg-linear-to-br p-6 ring-1 ring-white transition hover:-translate-y-1.5 hover:shadow-xl ${v.tone}`}>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-md transition group-hover:rotate-6 group-hover:scale-110">
                <Icon name={v.icon} className="h-8 w-8" />
              </span>
              <h3 className="mt-5 text-lg font-extrabold text-ink">{v.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{v.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how-it-works" className="mt-24 scroll-mt-28" aria-labelledby="how-heading">
        <SectionHeading
          id="how-heading"
          pill="How it works"
          text={`Everything happens on ${SITE.brand}, from the brief to the live post.`}
        >
          Two sides, <span className="text-gradient">one simple flow</span>
        </SectionHeading>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <Track label="For brands" title="Book creators in minutes" steps={BRAND_STEPS} cta={{ href: '/creators', label: 'Find creators' }} accent="from-sky-300 to-brand-300" />
          <Track
            label="For creators"
            title="Turn your content into income"
            steps={CREATOR_STEPS}
            cta={{ href: '/signup?role=creator', label: 'Join as a creator' }}
            accent="from-pink-300 to-fuchsia-300"
          />
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="relative mt-24 overflow-hidden rounded-[36px] bg-linear-to-br from-brand-800 via-brand-600 to-fuchsia-500 p-8 text-white shadow-[0_30px_60px_-24px_rgba(81,31,165,.7)] sm:p-12">
        <div aria-hidden="true" className="absolute -left-10 -top-10 h-56 w-56 rounded-full bg-pink-400/30 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">Let’s build something together</h2>
            <p className="mt-3 max-w-lg text-white/85">
              Whether you’re a brand with a launch coming up, a creator ready to grow, or a partner with an idea, we’d love to hear from you.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5">
                Contact us <span aria-hidden="true">→</span>
              </Link>
              <Link href="/creators" className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white ring-1 ring-white/50 transition hover:bg-white/10">
                Browse creators
              </Link>
            </div>
          </div>
          <div className="relative hidden h-64 md:block">
            <Art name="boyCelebrate" className="absolute bottom-[-3rem] left-1/2 w-[78%] -translate-x-1/2" sizes="300px" />
            <Art name="gifts" float delay={1.2} className="absolute right-0 top-0 w-[34%]" sizes="160px" />
          </div>
        </div>
      </section>
    </main>
  );
}
