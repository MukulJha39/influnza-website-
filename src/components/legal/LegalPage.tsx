import Link from 'next/link';
import type { ReactNode } from 'react';
import { Art, type ArtName } from '@/components/brand/Art';
import { SITE } from '@/lib/site';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

const POLICIES = [
  { href: '/terms', label: 'Terms of use' },
  { href: '/privacy', label: 'Privacy policy' },
  { href: '/refund-policy', label: 'Refunds & cancellations' },
  { href: '/delivery-policy', label: 'Delivery policy' },
];

/** A policy page: hero, a sticky table of contents and numbered sections. */
export function LegalPage({
  eyebrow = 'Policies',
  title,
  intro,
  art,
  path,
  sections,
  summary,
}: {
  eyebrow?: string;
  title: string;
  intro: ReactNode;
  art: ArtName;
  path: string;
  sections: LegalSection[];
  /** Short "in plain words" bullet points above the full text */
  summary?: string[];
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <section className="hero-panel relative overflow-hidden rounded-[32px] p-7 sm:p-10">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-700">{eyebrow}</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight text-ink sm:text-5xl">{title}</h1>
        <div className="mt-3 max-w-xl text-ink/75">{intro}</div>
        <p className="mt-5 inline-flex rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-ink/65 ring-1 ring-white">
          Last updated {SITE.policiesUpdated}
        </p>
        <Art name={art} eager float className="absolute -bottom-4 right-8 hidden w-56 lg:block" sizes="240px" />
      </section>

      {summary && summary.length > 0 && (
        <section aria-labelledby="summary-heading" className="mt-6 rounded-[28px] bg-linear-to-r from-brand-600 to-fuchsia-500 p-6 text-white shadow-lg sm:p-8">
          <h2 id="summary-heading" className="text-lg font-extrabold">
            The short version
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {summary.map((s) => (
              <li key={s} className="flex gap-2 text-sm leading-relaxed text-white/90">
                <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/25 text-[11px] font-bold">
                  ✓
                </span>
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-6">
          <nav aria-label="On this page" className="glass rounded-[24px] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/50">On this page</p>
            <ol className="mt-3 space-y-1.5 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="flex gap-2 rounded-xl px-2 py-1 text-ink/70 transition hover:bg-white hover:text-brand-700">
                    <span className="w-5 shrink-0 font-semibold text-brand-500">{i + 1}.</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <nav aria-label="Other policies" className="mt-4 hidden rounded-[24px] bg-white/50 p-5 ring-1 ring-white lg:block">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/50">Other policies</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {POLICIES.filter((p) => p.href !== path).map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="font-semibold text-brand-700 hover:text-brand-800">
                    {p.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className="glass legal-prose rounded-[28px] p-6 sm:p-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2>
                <span className="text-brand-500">{i + 1}.</span> {s.title}
              </h2>
              {s.body}
            </section>
          ))}
          <div className="mt-10 rounded-2xl bg-brand-50 p-5 text-sm text-ink/75 ring-1 ring-brand-100">
            Questions about this policy? <Link href="/contact">Contact us</Link> and we’ll get back to you within one working day.
          </div>
        </article>
      </div>
    </main>
  );
}
