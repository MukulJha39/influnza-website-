import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { AuthProvider } from '@/lib/auth-context';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { RevealObserver } from '@/components/RevealObserver';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'Influnza — Book Instagram creators at fixed prices',
    template: '%s · Influnza',
  },
  description:
    'Influnza is the creator marketplace where businesses book Instagram creators for Reels, Stories and posts at transparent prices.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Hide reveal elements before first paint; show everything if the app never starts */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('reveal-ready');setTimeout(function(){if(!d.dataset.revealActive)d.classList.remove('reveal-ready')},3000)}",
          }}
        />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <RevealObserver />
        <AuthProvider>
          <SiteHeader />
          <div className="flex flex-1 flex-col">{children}</div>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
