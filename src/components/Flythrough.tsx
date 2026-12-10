import { useEffect, useRef, useState } from 'react';

const B = import.meta.env.BASE_URL;
const SETS = { land: { n: 120, dir: 'fly/l' }, port: { n: 90, dir: 'fly/p' } } as const;
const frameUrl = (dir: string, i: number) => `${B}${dir}/f${String(i).padStart(3, '0')}.webp`;

const beats = [
  { from: 0, to: 0.24, eyebrow: 'Ch.02 · Every account leaves a trail', text: 'Every account leaves a trail.' },
  { from: 0.24, to: 0.5, eyebrow: 'Sources', text: 'Filings. News. Job posts. Registers.' },
  { from: 0.5, to: 0.76, eyebrow: 'The Controller', text: 'We pull every signal into one place.' },
  { from: 0.76, to: 1.01, eyebrow: 'Output', text: 'Five briefs. Every fact sourced and dated.' },
];

/** Apple-style scroll-scrubbed image sequence: a pre-rendered flythrough of our own 3D scene, played by scroll. */
export function Flythrough() {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [beat, setBeat] = useState(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (import.meta.env.MODE === 'test') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = wrap.current, cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!el || !cv || !ctx) return;
    setLive(true);
    const set = window.innerWidth / window.innerHeight < 0.8 ? SETS.port : SETS.land;
    const imgs: HTMLImageElement[] = new Array(set.n);
    let shown = -1, cur = 0, raf = 0, alive = true, near = false;

    const load = (i: number) => {
      if (imgs[i]) return;
      const im = new Image();
      im.decoding = 'async';
      im.src = frameUrl(set.dir, i);
      im.onload = () => { if (Math.round(cur) === i) shown = -1; };
      imgs[i] = im;
    };
    // First frame now, then the rest in a stride order so any scroll position soon has a near frame.
    load(0);
    let queued = false;
    const loadAll = () => {
      if (queued) return;
      queued = true;
      for (const step of [8, 4, 2, 1]) for (let i = 0; i < set.n; i += step) load(i);
    };

    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      shown = -1;
    };
    size();

    const nearest = (i: number) => {
      for (let d = 0; d < set.n; d++) {
        for (const j of [i - d, i + d]) {
          const im = imgs[j];
          if (j >= 0 && j < set.n && im && im.complete && im.naturalWidth) return im;
        }
      }
      return null;
    };
    const draw = (i: number) => {
      const im = nearest(i);
      if (!im) return;
      const s = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight);
      const w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    };
    const progress = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      return Math.min(1, Math.max(0, -r.top / (total || 1)));
    };
    const tick = () => {
      if (!alive) return;
      raf = requestAnimationFrame(tick);
      if (!near) return;
      const p = progress();
      cur += (p * (set.n - 1) - cur) * 0.18;
      const i = Math.round(cur);
      if (i !== shown) { draw(i); shown = i; }
      const b = beats.findIndex((x) => p >= x.from && p < x.to);
      setBeat((old) => (b >= 0 && b !== old ? b : old));
      el.style.setProperty('--fly', p.toFixed(3));
    };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) loadAll(); }, { rootMargin: '600px 0px' });
    io.observe(el);
    window.addEventListener('resize', size);
    tick();
    return () => { alive = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', size); };
  }, []);

  return (
    <section id="flythrough" ref={wrap} aria-label="How a brief is made" className={`fly${live ? ' fly-live' : ''}`}>
      <div className="fly-stage">
        <picture className="fly-still" aria-hidden="true">
          <source media="(max-aspect-ratio: 4/5)" srcSet={frameUrl(SETS.port.dir, SETS.port.n - 1)} />
          <img src={frameUrl(SETS.land.dir, SETS.land.n - 1)} alt="" loading="lazy" />
        </picture>
        <canvas ref={canvas} className="fly-canvas" aria-hidden="true" />
        <div className="fly-shade" aria-hidden="true" />
        <ol className="fly-beats">
          {beats.map((b, i) => (
            <li key={b.text} className={`fly-beat${i === beat ? ' is-on' : ''}`}>
              <p className="eyebrow">{b.eyebrow}</p>
              <p className="fly-text">{b.text}</p>
              {i === beats.length - 1 && (
                <a href="#services" className="btn-primary mt-6 inline-flex">See the £300 pilot</a>
              )}
            </li>
          ))}
        </ol>
        <div className="fly-bar" aria-hidden="true"><i /></div>
        <p className="fly-note" aria-hidden="true">Rendered from our own 3D scene · illustration, not client data</p>
      </div>
    </section>
  );
}
