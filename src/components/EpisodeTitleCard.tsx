import { useEffect, useRef, useState } from 'react';
import { epNo, episodes, onEpisode } from '../episodes';

export const TITLE_CARD_MS = 1100;

/**
 * Cinematic title card when the visitor enters a new episode: letterbox bars, a cyan impact flash,
 * the episode number and title. Decorative (the section eyebrow carries the text): aria-hidden,
 * pointer-events none, CSS transforms/opacity only. Once per episode per visit; a newer episode
 * replaces the card on screen instead of queuing behind it; off for reduced motion.
 */
export function EpisodeTitleCard() {
  const [shown, setShown] = useState<{ i: number; key: number } | null>(null);
  const seen = useRef(new Set<number>([0])); // EP01 is introduced by the opening
  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let t: number | undefined;
    let n = 0;
    const off = onEpisode((i) => {
      if (seen.current.has(i)) return;
      seen.current.add(i);
      window.clearTimeout(t);
      setShown({ i, key: ++n });
      t = window.setTimeout(() => setShown(null), TITLE_CARD_MS);
    });
    return () => {
      off();
      window.clearTimeout(t);
    };
  }, []);
  if (!shown) return null;
  return (
    <div key={shown.key} className="ep-card" aria-hidden="true">
      <i className="ep-bar ep-bar-a" />
      <i className="ep-bar ep-bar-b" />
      <i className="ep-flash" />
      <div className="ep-title">
        <span className="ep-no">{epNo(shown.i)}</span>
        <span className="ep-name">{episodes[shown.i].title}</span>
      </div>
    </div>
  );
}
