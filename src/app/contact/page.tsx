import type { Metadata } from 'next';
import { Art } from '@/components/brand/Art';
import { Icon } from '@/components/brand/Icons';
import { Pill } from '@/components/ui';
import { SITE } from '@/lib/site';
import { ContactSection } from './ContactSection';

export const metadata: Metadata = {
  title: 'Contact us',
  description: `Get in touch with the ${SITE.brand} team about bookings, payments, creator accounts or partnerships.`,
};

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <section className="hero-panel relative overflow-hidden rounded-[36px] p-7 sm:p-10 lg:min-h-72">
        <Pill>
          <Icon name="send" className="h-3.5 w-3.5" /> Contact us
        </Pill>
        <h1 className="relative mt-4 max-w-xl text-4xl font-extrabold leading-tight text-ink sm:text-5xl">
          We’re here to <span className="bg-linear-to-r from-brand-700 to-fuchsia-500 bg-clip-text text-transparent">help</span>
        </h1>
        <p className="relative mt-3 max-w-lg text-lg text-ink/75">
          Questions about a booking, a payment or your creator account? Send us a message and a real person will get back to you within one working day.
        </p>
        <div aria-hidden="true" className="absolute right-10 top-1/2 hidden h-56 w-64 -translate-y-1/2 items-center justify-center lg:flex">
          <div className="absolute inset-4 rounded-full bg-white/50 blur-2xl" />
          <Art name="comments" eager float className="relative w-60" sizes="240px" />
        </div>
      </section>
      <ContactSection />
    </main>
  );
}
