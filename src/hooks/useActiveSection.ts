import { useEffect, useState } from 'react';

/**
 * Which of the given section ids the visitor is reading: the section under a line about a third of
 * the way down the screen. When sections are nested (the gallery inside #location), the inner one wins
 * while it is under the line. Between listed sections:
 *  - keepLast: the last section passed stays active (header nav)
 *  - otherwise: none (tab bar)
 */
export function useActiveSection(ids: string[], { keepLast = false } = {}) {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  const key = ids.join(',');

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.33;
      let inside: { id: string; top: number } | null = null;
      let passed: { id: string; bottom: number } | null = null;
      for (const id of key.split(',')) {
        const el = document.getElementById(id);
        if (!el) continue;
        const { top, bottom } = el.getBoundingClientRect();
        if (top <= line && bottom > line) {
          if (!inside || top > inside.top) inside = { id, top };
        } else if (bottom <= line && (!passed || bottom > passed.bottom)) {
          passed = { id, bottom };
        }
      }
      setActive(inside ? inside.id : keepLast && passed ? passed.id : null);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [key, keepLast]);

  return active;
}
