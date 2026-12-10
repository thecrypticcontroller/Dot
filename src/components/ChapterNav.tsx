import { useEffect, useState } from 'react';
import { broadcastEpisode, epNo, episodeExtras, episodes } from '../episodes';

/** Fixed episode index (desktop). Tracks the episode in the middle of the screen and broadcasts it. */
export function ChapterNav() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          const i = episodes.findIndex((c) => c.id === e.target.id);
          setActive(i >= 0 ? i : episodeExtras[e.target.id] ?? 0);
        }
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    for (const id of [...episodes.map((c) => c.id), ...Object.keys(episodeExtras)]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    broadcastEpisode(active);
  }, [active]);
  return (
    <nav className="chapters" aria-label="Episodes">
      <ol>
        {episodes.map((c, i) => (
          <li key={c.id} className={i === active ? 'is-on' : ''}>
            <a href={`#${c.id}`} aria-current={i === active ? 'step' : undefined}>
              <span className="ch-no">{epNo(i)}</span>
              <span className="ch-label">{c.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
