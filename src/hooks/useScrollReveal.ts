import { useEffect } from 'react';

// Elements that fade/slide in as they enter the viewport
const REVEAL_SELECTOR = [
  'main section h2',
  'main section .glass-panel',
  'main section .glass-dark',
  'main section .glass-strong',
  '#hero h1',
  '#hero h1 ~ p',
  '#hero h1 ~ div',
].join(', ');

const STAGGER_MS = 90;
const MAX_STAGGER_MS = 450;

/**
 * Adds a staggered scroll-reveal to cards and headings.
 * Classes are applied from JS so content is fully visible if scripts fail,
 * and nothing is hidden for users who prefer reduced motion.
 */
export const useScrollReveal = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR))
      // Skip glass nested inside another revealed glass element (it moves with its parent)
      .filter((el) => !el.parentElement?.closest('.glass-panel, .glass-dark, .glass-strong'));

    // Stagger siblings that share a parent, e.g. cards in a grid
    const siblingIndex = new Map<Element, number>();
    elements.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      const index = siblingIndex.get(parent) ?? 0;
      siblingIndex.set(parent, index + 1);
      el.style.setProperty('--reveal-delay', `${Math.min(index * STAGGER_MS, MAX_STAGGER_MS)}ms`);
      el.classList.add('reveal');
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.classList.add('is-visible');
          observer.unobserve(el);
          // Drop the stagger once revealed so hover effects respond instantly
          window.setTimeout(() => el.style.removeProperty('--reveal-delay'), 1200);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
};
