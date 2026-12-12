import { useEffect, useRef } from 'react';

/** Adds `is-visible` once the element scrolls into view. No-op without IntersectionObserver. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.classList.add('is-visible');
            io.disconnect();
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    // Observe the parent: Chrome clips intersection by the element's own clip-path, which the wipe starts at zero.
    io.observe(el.parentElement ?? el);
    return () => io.disconnect();
  }, []);
  return ref;
}
