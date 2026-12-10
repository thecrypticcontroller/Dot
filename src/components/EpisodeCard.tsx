import { useEffect, useRef, useState } from 'react';
import { epNo, episodes, onEpisode } from '../episodes';

/**
 * Cinematic title card when the visitor enters a new episode: letterbox bars, a thin flash and
 * "EP0N · TITLE". Decorative only (the section eyebrow carries the text), never blocks input,
 * once per episode per visit, off for reduced motion.
 */
export function EpisodeCard() {
  const [shown, setShown] = useState<{ i: number; key: number } | null>(null);
  const seen = useRef(new Set<number>([0])); // EP01 is introduced by the opening
  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let t = 0;
    const off = onEpisode((i) => {
      if (seen.current.has(i)) return;
      seen.current.add(i);
      setShown({ i, key: performance.now() });
      window.clearTimeout(t);
      t = window.setTimeout(() => setShown(null), 1300);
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
