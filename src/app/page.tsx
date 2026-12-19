import Link from 'next/link';
import { Art, type ArtName } from '@/components/brand/Art';
import { Icon, type IconName } from '@/components/brand/Icons';
import { Pill, buttonClass } from '@/components/ui';
import { revealDelay } from '@/lib/reveal';

/** Slugs match the default niches seeded by the API. */
const categories: Array<{ name: string; icon: IconName; slug: string }> = [
  { name: 'Fashion', icon: 'fashion', slug: 'fashion' },
  { name: 'Travel', icon: 'travel', slug: 'travel' },
  { name: 'Food', icon: 'food', slug: 'food' },
  { name: 'Fitness', icon: 'fitness', slug: 'fitness' },
  { name: 'Tech', icon: 'tech', slug: 'tech' },
  { name: 'Beauty', icon: 'beauty', slug: 'beauty' },
];

const brandFlow: Array<{ art: ArtName; title: string; text: string; tag: string }> = [
  {
    art: 'analytics',
    title: 'Find the right creators',
    text: 'Filter verified creators by niche, city, language, followers and price, or post a requirement and let creators send you quotes.',
    tag: 'Search or post',
  },
  {
    art: 'emptyCart',
    title: 'Choose services and share your brief',
    text: 'Add Reels, Stories or posts from one or more creators to your cart and tell them exactly what you need.',
    tag: 'One checkout',
  },
  {
    art: 'money',
    title: 'Pay a small booking amount',
    text: 'Confirm your order with a booking amount through secure Razorpay checkout. Your money is held safely.',
    tag: 'Secure payment',
  },
  {
    art: 'bookingsCalendar',
    title: 'Creator accepts, you pay the balance',
    text: 'The creator accepts within 48 hours. You then have 48 hours to pay the balance, and the work begins.',
    tag: '48h to accept',
  },
  {
    art: 'videoCreation',
    title: 'Review the draft',
    text: 'See the content before anyone else does. Approve it or ask for changes within 72 hours.',
    tag: '72h review',
  },
  {
    art: 'views',
    title: 'Your content goes live',
    text: 'The creator posts it on Instagram and shares the live link. Rate the creator to help other brands.',
    tag: 'Live link shared',
  },
];

const creatorFlow: Array<{ art: ArtName; title: string; text: string }> = [
  {
    art: 'instagram',
    title: 'Sign up and connect Instagram',
    text: 'Create your account and link your professional (Creator or Business) Instagram account so brands can trust your reach.',
  },
  {
    art: 'badges',
    title: 'Complete your profile',
    text: 'Add your bio, niches, city and languages, then submit. Our team usually reviews profiles within 2 working days.',
  },
  {
    art: 'equipment',
    title: 'List your services',
    text: 'Add Reels, Stories or posts with your own prices and delivery times. You decide what you sell and for how much.',
  },
  {
    art: 'comments',
    title: 'Get booked or apply to brand posts',
    text: 'Brands book you straight from your profile, or you apply to their posts with your own quote. Accept bookings within 48 hours.',
  },
  {
    art: 'videoCreation',
    title: 'Create and submit your draft',
    text: 'Start once the brand pays the balance. Upload your draft, and the brand approves it or asks for changes.',
  },
  {
    art: 'money',
    title: 'Post and get paid',
    text: 'Publish the approved content and share the live link. Your earnings are paid straight to your bank account.',
  },
];

const creatorPerks = ['You set your own prices', 'You receive the full price of your service', 'Payouts by direct bank transfer'];

const benefits: Array<{ icon: IconName; title: string; text: string }> = [
  { icon: 'shield', title: 'Payments held safely', text: 'Your money is held until the work is delivered. If it doesn’t happen, you’re refunded under our refund policy.' },
  { icon: 'star', title: 'Verified creators', text: 'Every creator connects a professional Instagram account and is reviewed by our team before going live.' },
  { icon: 'wallet', title: 'Fixed, upfront prices', text: 'Creators price each service themselves, so you know the cost before you book. No negotiating in DMs.' },
  { icon: 'calendar', title: 'Clear timelines', text: 'Creators accept within 48 hours, and you get 72 hours to review every draft before it goes live.' },
];

const sides: Array<{ icon: IconName; label: string; title: string; points: string[]; cta: { href: string; label: string } }> = [
  {
    icon: 'search',
    label: 'For brands',
    title: 'Everything you need to run creator campaigns',
    points: [
      'Search creators by niche, city, language and price',
      'Book several creators in one checkout',
      'Post a requirement and receive quotes from creators',
      'Approve every draft before it goes live',
      'Download a receipt for every payment',
    ],
    cta: { href: '/creators', label: 'Find creators' },
  },
  {
    icon: 'star',
    label: 'For creators',
    title: 'A simple way to turn content into income',
    points: [
      'Set your own prices and delivery times',
      'Apply to brand posts with your own quote',
      'Accept only the bookings that suit you',
      'Get paid by bank transfer once work is approved',
      'Build your rating with every completed order',
    ],
    cta: { href: '/signup?role=creator', label: 'Join as a creator' },
  },
];

const faqs: Array<{ q: string; a: string }> = [
  {
    q: 'How are prices decided?',
    a: 'Each creator sets a fixed price for every service they offer, such as a Reel, Story or post. You see the price on their profile before you book.',
  },
  {
    q: 'When do I pay?',
    a: 'You pay a small booking amount at checkout. Once the creator accepts, which they do within 48 hours, you pay the balance and the work begins.',
  },
  {
    q: 'What if a creator can’t deliver?',
    a: 'If a creator declines, doesn’t respond or misses the delivery date, you’re refunded as set out in our refund policy. Refunds reach your account in 5–7 working days.',
  },
  {
    q: 'How are creators verified?',
    a: 'Creators connect a professional Instagram account so their reach comes straight from Instagram, and our team reviews every profile before it’s listed.',
  },
  {
    q: 'When do creators get paid?',
    a: 'As soon as the brand approves the work. If the brand doesn’t respond within the 72-hour review window, the work is approved automatically. Payouts go to the creator’s bank account.',
  },
  {
    q: 'Can I post a requirement instead of searching?',
    a: 'Yes. Post what you need, our team checks it, and approved creators send you their price and pitch. Hire the ones you like in a couple of clicks.',
  },
];

const ticker = ['Reels', 'Stories', 'Posts', 'Fixed prices', 'No DMs', 'No haggling', 'Secure payouts', 'Verified creators'];

const videos = ['/videos/influenzaa-reel-1.mp4', '/videos/influenzaa-reel-2.mp4'];

export default function Home() {
  return (
    <main className="w-full overflow-x-clip pb-10">
      {/* ---------- Hero ---------- */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-6 px-5 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_1fr]">
        <div className="anim-fade-up">
          <Pill>
            <Icon name="star" className="h-3.5 w-3.5" /> India&apos;s creator marketplace
          </Pill>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Book Instagram creators at <span className="text-gradient">fixed, fair prices</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink/70">
            Businesses find creators and book Reels, Stories and posts in minutes. Creators set their own prices and get
            paid safely. No DMs, no haggling.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/creators" className={buttonClass('primary', 'px-6 py-3 text-base hover:-translate-y-0.5')}>
              Find creators <span aria-hidden="true">→</span>
            </Link>
            <Link href="/signup?role=creator" className={buttonClass('soft', 'px-6 py-3 text-base hover:-translate-y-0.5')}>
              Join as a creator
            </Link>
          </div>
          <div className="mt-8 inline-flex items-center gap-3 rounded-full bg-white/70 py-1.5 pl-1.5 pr-4 ring-1 ring-white">
            <Art name="instagram" className="h-9 w-9" sizes="40px" />
            <span className="text-sm font-semibold text-ink/75">Built for Instagram creators &amp; the brands who love them</span>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden="true">
          <div className="absolute inset-[12%] rounded-full bg-linear-to-br from-brand-300 via-fuchsia-300 to-pink-200 opacity-70 blur-2xl" />
          <div className="anim-spin-slow absolute inset-[6%] rounded-full border-2 border-dashed border-brand-300/70" />
          <Art name="girlSitting" eager className="absolute bottom-0 left-1/2 w-[58%] -translate-x-1/2" sizes="(max-width: 1024px) 60vw, 320px" />
          <Art name="likes" float delay={0.4} className="absolute left-[-4%] top-[8%] w-[31%] sm:left-[-11%] lg:left-[-6%] lg:w-[28%]" sizes="200px" />
          <Art name="views" float delay={1.6} className="absolute bottom-[14%] left-[-4%] w-[38%]" sizes="200px" />
          <Art name="followers" float delay={2.4} className="absolute right-[-2%] top-[18%] w-[36%]" sizes="200px" />
          <Art name="hearts" float delay={3.1} className="absolute bottom-[6%] right-0 w-[28%]" sizes="160px" />
          <Art name="crown" float delay={0.9} className="absolute left-[44%] top-0 w-[18%]" sizes="120px" />
        </div>
      </section>

      {/* ---------- Ticker ---------- */}
      <div className="relative mt-12 bg-linear-to-r from-brand-700 via-fuchsia-600 to-pink-500 py-3 shadow-[0_16px_40px_-16px_rgba(98,36,204,.6)]">
        <div className="anim-marquee flex w-max gap-8 whitespace-nowrap text-sm font-bold uppercase tracking-[0.18em] text-white">
          {[...ticker, ...ticker].map((word, i) => (
            <span key={i} className="flex items-center gap-8" aria-hidden={i >= ticker.length}>
              {word} <span className="text-pink-200">✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-5">
        {/* ---------- Pick your side ---------- */}
        <section className="mt-20 grid gap-5 md:grid-cols-2" aria-label="Get started">
          <div className="hero-panel tilt-hover relative overflow-hidden rounded-[32px] p-7 sm:min-h-72">
            <Pill>
              <Icon name="search" className="h-3.5 w-3.5" /> For brands
            </Pill>
            <h2 className="mt-4 max-w-[14rem] text-3xl font-extrabold leading-tight text-ink">Top Instagram creators</h2>
            <p className="mt-1 max-w-[14rem] text-ink/75">Verified reach, honest prices, zero back-and-forth.</p>
            <Link href="/creators" className={buttonClass('primary', 'mt-6')}>
              Explore now <span aria-hidden="true">→</span>
            </Link>
            <Art name="analytics" float className="absolute -right-6 bottom-4 hidden w-[52%] sm:block" sizes="300px" />
          </div>
          <div className="hero-panel tilt-hover relative overflow-hidden rounded-[32px] p-7 sm:min-h-72">
            <Pill>
              <Icon name="star" className="h-3.5 w-3.5" /> For creators
            </Pill>
            <h2 className="mt-4 max-w-[14rem] text-3xl font-extrabold leading-tight text-ink">Grow your influence</h2>
            <p className="mt-1 max-w-[14rem] text-ink/75">Turn your content into earning. Your rates, your rules.</p>
            <Link href="/signup?role=creator" className={buttonClass('primary', 'mt-6')}>
              Start earning <span aria-hidden="true">→</span>
            </Link>
            <Art name="boyCelebrate" float delay={1.2} className="absolute -bottom-2 -right-4 hidden w-[50%] sm:block" sizes="300px" />
          </div>
        </section>

        {/* ---------- Categories ---------- */}
        <section className="mt-20" aria-labelledby="categories-heading">
          <h2  id="categories-heading" className="text-3xl font-extrabold tracking-tight text-ink">
            Explore by <span className="text-gradient">niche</span>
          </h2>
          <p className="mt-1 text-ink/65">Jump straight to creators in the category that fits your brand.</p>
          <div className="mt-6 grid grid-cols-3 gap-4 sm:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={`/creators?niche=${category.slug}`}
                className="icon-tile group flex flex-col items-center gap-2 rounded-3xl px-3 py-5 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60"
              >
                <Icon name={category.icon} className="h-9 w-9 transition-transform group-hover:scale-110" />
                <span className="text-sm font-semibold text-ink">{category.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ---------- How it works: brands ---------- */}
        <section id="how-it-works" className="mt-24 scroll-mt-24" aria-labelledby="how-brands-heading">
          <div data-reveal="up" className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <Pill>
                <Icon name="search" className="h-3.5 w-3.5" /> For brands
              </Pill>
              <h2 id="how-brands-heading" className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                How <span className="text-gradient">Influnza</span> works for brands
              </h2>
              <p className="mt-2 text-ink/65">From finding a creator to a live post on Instagram, in six clear steps.</p>
            </div>
            <Link href="/creators" className={buttonClass('primary')}>
              Find creators <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {brandFlow.map((step, index) => (
              <li
                key={step.title}
                data-reveal="up"
                style={revealDelay((index % 3) * 110 + Math.floor(index / 3) * 60)}
                className="glass tilt-hover glow-card group relative flex flex-col overflow-hidden rounded-[28px] p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-brand-600 to-fuchsia-500 text-sm font-extrabold text-white shadow-[0_10px_20px_-10px_rgba(98,36,204,.8)]">
                    {index + 1}
                  </span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">{step.tag}</span>
                </div>
                <div className="flex h-32 items-center justify-center">
                  <Art name={step.art} className="max-h-28 w-auto transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105" sizes="200px" />
                </div>
                <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- How it works: creators ---------- */}
        <section data-reveal="up" className="hero-panel relative mt-20 overflow-hidden rounded-[36px] p-7 sm:p-10" aria-labelledby="how-creators-heading">
          <div aria-hidden="true" className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-white/50 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div data-reveal="left" style={revealDelay(150)} className="lg:sticky lg:top-24 lg:self-start">
              <Pill>
                <Icon name="star" className="h-3.5 w-3.5" /> For creators
              </Pill>
              <h2 id="how-creators-heading" className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                How creators <span className="text-gradient">earn</span> on Influnza
              </h2>
              <p className="mt-2 max-w-md text-ink/70">
                Set up once, then let brands come to you. Here&apos;s exactly how you go from sign-up to your first payout.
              </p>
              <ul className="mt-6 space-y-2.5">
                {creatorPerks.map((perk) => (
                  <li key={perk} className="flex items-center gap-3 font-semibold text-ink/85">
                    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">
                      ✓
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
              <Link href="/signup?role=creator" className={buttonClass('primary', 'btn-shine mt-7 px-6 py-3 text-base')}>
                Start earning <span aria-hidden="true">→</span>
              </Link>
              <div className="relative mx-auto mt-6 hidden aspect-[4/3] max-w-sm lg:block" aria-hidden="true">
                <Art name="boyCamera" className="absolute bottom-0 left-1/2 w-[62%] -translate-x-1/2" sizes="260px" />
                <Art name="moneyProgress" float delay={1.2} className="absolute right-0 top-2 w-[38%]" sizes="160px" />
              </div>
            </div>
            <ol className="relative">
              {creatorFlow.map((step, index) => (
                <li key={step.title} data-reveal="right" style={revealDelay(index * 120)} className="group relative flex gap-5 pb-5 last:pb-0">
                  {index < creatorFlow.length - 1 && (
                    <span
                      aria-hidden="true"
                      data-reveal="line"
                      style={revealDelay(index * 120 + 300)}
                      className="absolute left-9 top-[4.75rem] h-[calc(100%-4.75rem)] border-l-2 border-dashed border-brand-300"
                    />
                  )}
                  <span className="icon-tile relative flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-3xl transition-transform duration-300 group-hover:scale-105">
                    <Art name={step.art} className="max-h-12 max-w-14" sizes="72px" />
                    <span className="absolute -left-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-linear-to-br from-brand-600 to-fuchsia-500 text-xs font-bold text-white shadow">
                      {index + 1}
                    </span>
                  </span>
                  <div className="glass glow-card flex-1 rounded-[22px] px-5 py-4 transition-transform duration-300 group-hover:translate-x-1">
                    <h3 className="font-bold text-ink">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink/65">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Why Influnza ---------- */}
        <section className="mt-24" aria-labelledby="why-heading">
          <div className="mx-auto max-w-2xl text-center">
            <Pill>
              <Icon name="shield" className="h-3.5 w-3.5" /> Why Influnza
            </Pill>
            <h2 id="why-heading" className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Built on <span className="text-gradient">trust</span>, not guesswork
            </h2>
            <p className="mt-2 text-ink/65">Every booking follows the same clear rules, so both sides know exactly what to expect.</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((item) => (
              <div key={item.title} className="glass tilt-hover rounded-[24px] p-6">
                <span className="icon-tile flex h-12 w-12 items-center justify-center rounded-2xl">
                  <Icon name={item.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Both sides ---------- */}
        <section className="mt-20 grid gap-5 lg:grid-cols-2" aria-label="What you get">
          {sides.map((side) => (
            <div key={side.label} className="glass relative overflow-hidden rounded-[32px] p-7 sm:p-8">
              <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-linear-to-br from-brand-200 to-fuchsia-200 opacity-50 blur-2xl" />
              <Pill className="relative">
                <Icon name={side.icon} className="h-3.5 w-3.5" /> {side.label}
              </Pill>
              <h3 className="relative mt-4 text-2xl font-extrabold leading-tight text-ink">{side.title}</h3>
              <ul className="relative mt-5 space-y-3">
                {side.points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-ink/80">
                    <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                      ✓
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <Link href={side.cta.href} className={buttonClass('primary', 'relative mt-7')}>
                {side.cta.label} <span aria-hidden="true">→</span>
              </Link>
            </div>
          ))}
        </section>

        {/* ---------- In motion ---------- */}
        <section className="mt-24" aria-labelledby="motion-heading">
          <div className="text-center">
            <Pill>
              <Icon name="bolt" className="h-3.5 w-3.5" /> See it in action
            </Pill>
            <h2 id="motion-heading" className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Influnza <span className="text-gradient">in motion</span>
            </h2>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {videos.map((video) => (
              <div key={video} className="gradient-frame overflow-hidden rounded-[28px] shadow-[0_24px_50px_-20px_rgba(98,36,204,.5)]">
                <video
                  src={video}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-hidden="true"
                  className="block aspect-[848/480] w-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className="mt-24 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]" aria-labelledby="faq-heading">
          <div >
            <Pill>
              <Icon name="flag" className="h-3.5 w-3.5" /> FAQ
            </Pill>
            <h2 id="faq-heading" className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Questions, <span className="text-gradient">answered</span>
            </h2>
            <p className="mt-2 max-w-sm text-ink/65">The essentials about pricing, payments and how creators are vetted.</p>
            <Link href="/contact" className={buttonClass('soft', 'mt-6')}>
              Still have questions? Contact us
            </Link>
          </div>
          <div className="space-y-3">
            {faqs.map((item) => (
              <details key={item.q} className="glass group rounded-[22px] px-6 py-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-ink">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-lg leading-none text-brand-700 ring-1 ring-brand-100 transition-transform duration-200 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- Creator CTA ---------- */}
        <section className="relative mt-24 overflow-hidden rounded-[36px] bg-linear-to-br from-brand-800 via-brand-600 to-fuchsia-500 p-8 text-white shadow-[0_30px_60px_-24px_rgba(81,31,165,.7)] sm:p-12">
          <div className="absolute -left-10 -top-10 h-56 w-56 rounded-full bg-pink-400/30 blur-3xl" aria-hidden="true" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-pink-200">Creators, this one&apos;s for you</p>
              <h2 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">
                Your content.
                <br />
                Your prices.
                <br />
                Your earnings.
              </h2>
              <p className="mt-4 max-w-md text-white/80">
                List your Reels, Stories and posts at your own rates. Brands book, you create, and you&apos;re paid once
                the post is live.
              </p>
              <Link
                href="/signup?role=creator"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                Join as a creator <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="relative mx-auto aspect-square w-full max-w-sm" aria-hidden="true">
              <Art name="boySitting" className="absolute bottom-0 left-1/2 w-[72%] -translate-x-1/2" sizes="300px" />
              <Art name="money" float delay={0.6} className="absolute -left-4 top-4 w-[44%]" sizes="200px" />
              <Art name="gifts" float delay={2.2} className="absolute -right-2 bottom-6 w-[38%]" sizes="180px" />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
