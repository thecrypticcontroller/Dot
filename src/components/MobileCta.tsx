import { useEffect, useState } from 'react';
import { mailto, pilot, pilotEmail } from '../config';

/**
 * Small pilot button for phones. Shows once the hero has scrolled away and hides again
 * over the pilot and contact sections, where the full call to action is already on screen.
 */
export function MobileCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) seen.set(e.target.id, e.isIntersecting);
        setShow(!seen.get('top') && !seen.get('pilot') && !seen.get('contact'));
      },
      { threshold: 0 },
    );
    for (const id of ['top', 'pilot', 'contact']) {
      const el = document.getElementById(id);
      if (el) {
        seen.set(id, id === 'top');
        io.observe(el);
      }
    }
    return () => io.disconnect();
  }, []);
  return (
    <a
      href={mailto(pilotEmail.subject, pilotEmail.body)}
      className={`mobile-cta${show ? ' is-on' : ''}`}
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
    >
      {pilot.price} pilot · {pilot.accounts} accounts ▸
    </a>
  );
}
