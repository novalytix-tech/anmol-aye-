import { useEffect } from 'react';

// Below-the-fold sections/cards that gently reveal on scroll (hero stays visible immediately)
const REVEAL_SELECTOR = [
  'main section:not(#hero) h2',
  'main section:not(#hero) .glass-panel',
  'main section:not(#hero) .glass-dark',
  'main section:not(#hero) .glass-strong',
].join(', ');

const STAGGER_MS = 70;
const MAX_STAGGER_MS = 280;

/**
 * Adds a staggered scroll-reveal to below-the-fold cards and headings.
 * Anything already near or above the viewport is revealed immediately so tall mobile
 * cards never remain stuck at opacity: 0.
 */
export const useScrollReveal = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR))
      .filter((el) => !el.parentElement?.closest('.glass-panel, .glass-dark, .glass-strong'));

    const siblingIndex = new Map<Element, number>();
    const pending: HTMLElement[] = [];

    elements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // Reveal immediately if already in or above the viewport
      if (rect.top < window.innerHeight + 60) {
        el.classList.add('is-visible');
        return;
      }
      const parent = el.parentElement;
      if (parent) {
        const index = siblingIndex.get(parent) ?? 0;
        siblingIndex.set(parent, index + 1);
        el.style.setProperty('--reveal-delay', `${Math.min(index * STAGGER_MS, MAX_STAGGER_MS)}ms`);
      }
      el.classList.add('reveal');
      pending.push(el);
    });

    if (pending.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.classList.add('is-visible');
          observer.unobserve(el);
          window.setTimeout(() => el.style.removeProperty('--reveal-delay'), 900);
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    );

    pending.forEach((el) => observer.observe(el));

    // Safety fallback: reveal any element whose top has scrolled into/past the viewport
    const onScroll = () => {
      const limit = window.innerHeight + 80;
      for (const el of pending) {
        if (el.classList.contains('is-visible')) continue;
        if (el.getBoundingClientRect().top < limit) {
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
};
