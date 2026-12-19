import type { ReactNode } from 'react';
import { Art } from '../brand/Art';
import { LogoMark } from '../brand/Logo';
import { Icon } from '../brand/Icons';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 px-5 py-10 lg:grid-cols-[1fr_1.05fr]">
      <aside className="hero-panel relative hidden overflow-hidden rounded-[32px] p-9 lg:block">
        <Art name="hearts" float className="absolute -right-4 -top-2 w-32" sizes="130px" />
        <LogoMark size={56} />
        <h2 className="relative mt-6 text-3xl font-extrabold leading-tight text-ink">
          Create. Collaborate. <span className="text-gradient">Earn.</span>
        </h2>
        <ul className="relative mt-6 space-y-4 text-ink/80">
          {[
            { icon: 'shield' as const, text: 'Buyer payments are held safely until the work is delivered' },
            { icon: 'star' as const, text: 'Verified reach and engagement from Instagram' },
            { icon: 'bolt' as const, text: 'Creators set their own prices, so there is no haggling' },
          ].map((item) => (
            <li key={item.text} className="flex items-start gap-3">
              <span className="icon-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <Icon name={item.icon} className="h-5 w-5" />
              </span>
              <span className="pt-2 text-sm font-medium">{item.text}</span>
            </li>
          ))}
        </ul>
        <div className="relative mt-8">
          <Art
            name="genzScene"
            flat
            eager
            className="w-full rounded-3xl ring-4 ring-white/80 shadow-[0_20px_40px_-20px_rgba(98,36,204,.55)]"
            sizes="440px"
          />
          <Art name="likes" float delay={1.4} className="absolute -bottom-6 -left-6 w-36" sizes="150px" />
        </div>
        <div className="absolute -bottom-10 -right-10 h-48 w-48 rounded-full bg-white/40 blur-2xl" />
      </aside>
      <div className="anim-fade-up relative mt-16 lg:mt-0">
        {/* peeks out from behind the card */}
        <Art name="girlBust" float className="absolute -top-20 right-8 z-0 w-28" sizes="120px" />
        <section className="glass relative z-10 rounded-[32px] p-7 sm:p-9">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-ink/65">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </section>
      </div>
    </main>
  );
}
