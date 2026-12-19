/** Small inline icons in the app template's colourful, rounded style. */

export function InstagramGlyph({ className = 'h-14 w-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
          <stop offset="0" stopColor="#fdf497" />
          <stop offset=".1" stopColor="#fdf497" />
          <stop offset=".45" stopColor="#fd5949" />
          <stop offset=".6" stopColor="#d6249f" />
          <stop offset=".9" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#ig-grad)" />
      <rect x="16" y="16" width="32" height="32" rx="10" fill="none" stroke="#fff" strokeWidth="4" />
      <circle cx="32" cy="32" r="7.5" fill="none" stroke="#fff" strokeWidth="4" />
      <circle cx="42.5" cy="21.5" r="2.5" fill="#fff" />
    </svg>
  );
}

export type IconName = 'fashion' | 'travel' | 'food' | 'fitness' | 'tech' | 'beauty' | 'plus' | 'send' | 'chart' | 'wallet' | 'calendar' | 'star' | 'search' | 'shield' | 'bolt' | 'cart' | 'bell' | 'flag';

const paths: Record<IconName, { color: string; d: string }> = {
  fashion: { color: '#ec4899', d: 'M9 3h6l1 3 4 2-2 4-2-1v10H8V11l-2 1-2-4 4-2 1-3Z' },
  travel: { color: '#3b82f6', d: 'M21 15.5 13.5 12V5.5a1.5 1.5 0 0 0-3 0V12L3 15.5V18l7.5-2v3.5L8.5 21v1.5l3.5-1 3.5 1V21l-2-1.5V16l7.5 2v-2.5Z' },
  food: { color: '#f97316', d: 'M6 8h12l-1.2 12.2A2 2 0 0 1 14.8 22H9.2a2 2 0 0 1-2-1.8L6 8Zm1-4h10l1 3H6l1-3Z' },
  fitness: { color: '#22c55e', d: 'M2 10h2V7h3v10H4v-3H2v-4Zm20 0h-2V7h-3v10h3v-3h2v-4ZM8 11h8v2H8v-2Z' },
  tech: { color: '#6366f1', d: 'M4 5h16a1 1 0 0 1 1 1v10H3V6a1 1 0 0 1 1-1Zm-3 12h22v1.5A1.5 1.5 0 0 1 21.5 20h-19A1.5 1.5 0 0 1 1 18.5V17Z' },
  beauty: { color: '#d946ef', d: 'M12 2c3 3 5 6.2 5 9.5a5 5 0 0 1-10 0C7 8.2 9 5 12 2Zm-1 19h2v1h-2v-1Z' },
  plus: { color: '#7434e8', d: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm-1 5v4H7v2h4v4h2v-4h4v-2h-4V7h-2Z' },
  send: { color: '#f43f5e', d: 'm2 11 20-9-8 20-2.5-8.5L2 11Z' },
  chart: { color: '#3b82f6', d: 'M4 14h3v7H4v-7Zm6.5-5h3v12h-3V9ZM17 4h3v17h-3V4Z' },
  wallet: { color: '#f97316', d: 'M3 7a3 3 0 0 1 3-3h11v3h1a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7Zm14 7.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z' },
  calendar: { color: '#ec4899', d: 'M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2V2Zm-2 8v9h14v-9H5Zm6 1h2v2h2v2h-2v2h-2v-2H9v-2h2v-2Z' },
  star: { color: '#f59e0b', d: 'm12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8L12 2Z' },
  search: { color: '#7434e8', d: 'M10.5 3a7.5 7.5 0 0 1 6 12l4.7 4.8-1.4 1.4-4.8-4.7A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z' },
  shield: { color: '#10b981', d: 'M12 2 20 5v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3Zm-1.2 13.2 5.7-5.7-1.4-1.4-4.3 4.3-2.1-2.1-1.4 1.4 3.5 3.5Z' },
  bolt: { color: '#8b5cf6', d: 'M13 2 4 14h6l-1 8 9-12h-6l1-8Z' },
  bell: { color: '#7434e8', d: 'M12 2a6 6 0 0 1 6 6v4.5l2 3V17H4v-1.5l2-3V8a6 6 0 0 1 6-6Zm-2.5 17h5a2.5 2.5 0 0 1-5 0Z' },
  flag: { color: '#f43f5e', d: 'M5 2h2v1h11l-2.5 5L18 13H7v9H5V2Z' },
  cart: { color: '#7434e8', d: 'M2 3h3l2.4 11.2A2 2 0 0 0 9.4 16H18a2 2 0 0 0 2-1.6L21.6 7H6.3L5.8 4.6A2 2 0 0 0 3.9 3H2Zm7.5 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z' },
};

export function Icon({ name, className = 'h-7 w-7' }: { name: IconName; className?: string }) {
  const { color, d } = paths[name];
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={d} fill={color} />
    </svg>
  );
}
