import { useEffect, useState } from 'react';
import { broadcastEpisode, currentEpisode, epNo, episodes, sectionEpisode } from '../episodes';

/** How long a new episode must hold the middle of the screen before it becomes active. */
export const SETTLE_MS = 140;

/**
 * Episode index (shown on wide screens) and the single source of truth for the active episode.
 * One IntersectionObserver watches a thin band across the middle of the viewport. Every section
 * of every episode is observed; the episode whose section crosses the band wins. A short settle
 * time stops flicker during fast scrolling, and tcc:episode is only sent on a real change.
 */
export function ChapterNav() {
  const [active, setActive] = useState(currentEpisode);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      broadcastEpisode(0);
      return;
    }
    // Deep link (/#pilot): the page renders after the browser's own anchor jump, so do it here,
    // before observing, so the first episode reported is the linked one.
    const jumpToHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      // instant: a smooth jump would be cancelled by the smooth-scroll library taking over
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    };
    jumpToHash();
    window.addEventListener('hashchange', jumpToHash);
    const inBand = new Set<string>();
    const order = Object.keys(sectionEpisode); // page order, from the config
    let timer: number | undefined;
    let first = true;
    const commit = (i: number) => {
      window.clearTimeout(timer);
      timer = undefined;
      setActive(i);
      broadcastEpisode(i);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target.id);
          else inBand.delete(e.target.id);
        }
        const id = order.find((s) => inBand.has(s));
        if (id === undefined) return; // between sections (marquee, gaps): keep the current episode
        const next = sectionEpisode[id];
        if (first) {
          first = false;
          commit(next); // initial load, including a deep link to an anchor: no delay
          return;
        }
        window.clearTimeout(timer);
        timer = window.setTimeout(() => commit(next), SETTLE_MS);
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    for (const id of order) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => {
      window.removeEventListener('hashchange', jumpToHash);
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, []);
  return (
    <nav className="chapters" aria-label="Episodes">
      <ol>
        {episodes.map((c, i) => (
          <li key={c.id} className={i === active ? 'is-on' : ''}>
            <a href={`#${c.sections[0]}`} aria-current={i === active ? 'step' : undefined}>
              <span className="ch-no">{epNo(i)}</span>
              <span className="ch-label">{c.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
