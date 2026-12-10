import { useEffect, useState } from 'react';

const chapters = [
  { id: 'top', label: 'Intelligence awakening' },
  { id: 'flythrough', label: 'Every account leaves a trail' },
  { id: 'story', label: 'From signals to insights' },
  { id: 'services', label: 'Intelligence in action' },
  { id: 'technical-proof', label: 'Proof of engineering' },
  { id: 'pilot', label: 'Built with confidence' },
  { id: 'contact', label: "Let's build what's next" },
];

/** Fixed chapter index (desktop). Highlights the chapter in the middle of the screen. */
export function ChapterNav() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    // Sections that belong to a chapter without starting it.
    const extra: Record<string, number> = { 'sample-work': 3, 'how-we-work': 5, faq: 5 };
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          const i = chapters.findIndex((c) => c.id === e.target.id);
          setActive(i >= 0 ? i : extra[e.target.id] ?? 0);
        }
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    for (const id of [...chapters.map((c) => c.id), ...Object.keys(extra)]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return (
    <nav className="chapters" aria-label="Chapters">
      <ol>
        {chapters.map((c, i) => (
          <li key={c.id} className={i === active ? 'is-on' : ''}>
            <a href={`#${c.id}`} aria-current={i === active ? 'step' : undefined}>
              <span className="ch-no">{String(i + 1).padStart(2, '0')}</span>
              <span className="ch-label">{c.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
