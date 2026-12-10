import { useEffect, useRef } from 'react';

/**
 * Adds the `in` class once the element scrolls into view (one time per mount).
 * CSS (.reveal / .in) handles the fade-up, progress fill and chart draw.
 */
export function useReveal<T extends HTMLElement>(onReveal?: () => void) {
  const ref = useRef<T>(null);
  const cb = useRef(onReveal);
  cb.current = onReveal;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const done = () => {
      el.classList.add('in');
      cb.current?.();
    };
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      done();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          done();
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return ref;
}
