'use client';

import { useEffect } from 'react';

/**
 * Scroll-reveal for any element with `data-reveal` ("up", "left", "right", "scale", "line").
 * Elements animate in once as they enter the viewport; stagger with the `--d` CSS variable (see `revealDelay`).
 * After the animation, the attribute is removed so the element's own hover transforms work normally.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('reveal-ready');
    root.dataset.revealActive = '1';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      root.classList.remove('reveal-ready');
      return;
    }

    const settle = (el: HTMLElement) => {
      const delay = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
      window.setTimeout(() => {
        el.removeAttribute('data-reveal');
        el.classList.remove('is-visible');
      }, delay + 1300);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          // Lines are drawn when their parent appears (a collapsed line has no area to observe)
          const lines = Array.from(el.querySelectorAll<HTMLElement>('[data-reveal="line"]'));
          for (const target of el.dataset.reveal === 'line' ? [el] : [el, ...lines]) {
            target.classList.add('is-visible');
            io.unobserve(target);
            settle(target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );

    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll('[data-reveal]:not([data-reveal="line"])').forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    };
    scan();

    // Pick up elements added by client-side navigation
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
