import { useEffect, useRef, useState } from 'react';
import { eyebrow } from '../episodes';

const B = import.meta.env.BASE_URL;
const SETS = { land: { n: 120, dir: 'fly/l' }, port: { n: 90, dir: 'fly/p' } } as const;
const frameUrl = (dir: string, i: number) => `${B}${dir}/f${String(i).padStart(3, '0')}.webp`;

const beats = [
  { from: 0, to: 0.24, eyebrow: eyebrow('flythrough'), text: 'Every account leaves a trail.' },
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
    if (!el || !cv || !ctx || typeof createImageBitmap === 'undefined') return;
    setLive(true);
    const set = window.innerWidth / window.innerHeight < 0.8 ? SETS.port : SETS.land;
    const small = window.innerWidth < 900;
    // Memory: a decoded 1280x720 frame is ~3.7 MB, so all 120 would be ~440 MB.
    // Keep every frame only as compressed bytes (~50 KB each) and hold a small window of decoded bitmaps.
    const AHEAD = small ? 4 : 6, BEHIND = small ? 2 : 3;
    // The cache must hold more than the decode window, or eviction and re-decoding would loop forever.
    const CACHE = AHEAD + BEHIND + (small ? 5 : 7); // desktop peak ~16 decoded frames (~56 MB)
    const bytes: (Blob | undefined)[] = new Array(set.n);
    const fetching = new Set<number>();
    const bitmaps = new Map<number, ImageBitmap>(); // insertion order = LRU order
    const decoding = new Set<number>();
    let cur = 0, shown = -1, raf = 0, alive = true, active = false, target = 0;
    const abort = new AbortController();

    const fetchFrame = (i: number) => {
      if (bytes[i] || fetching.has(i)) return Promise.resolve();
      fetching.add(i);
      return fetch(frameUrl(set.dir, i), { signal: abort.signal })
        .then((r) => (r.ok ? r.blob() : undefined))
        .then((b) => { bytes[i] = b; })
        .catch(() => {})
        .finally(() => fetching.delete(i));
    };
    const decode = (i: number) => {
      if (i < 0 || i >= set.n || bitmaps.has(i) || decoding.has(i) || !bytes[i]) return;
      decoding.add(i);
      const w = Math.min(cv.width, small ? 780 : 1280);
      createImageBitmap(bytes[i]!, { resizeWidth: w, resizeQuality: 'medium' })
        .then((bm) => {
          if (!alive) return bm.close();
          bitmaps.set(i, bm);
          while (bitmaps.size > CACHE) {
            // evict the cached frame farthest from where the viewer is
            let far = -1, fd = -1;
            for (const k of bitmaps.keys()) { const d = Math.abs(k - cur); if (d > fd) { fd = d; far = k; } }
            bitmaps.get(far)?.close();
            bitmaps.delete(far);
          }
          shown = -1;
          kick();
        })
        .catch(() => {})
        .finally(() => decoding.delete(i));
    };
    // Progressive: frame 0 first, then a coarse pass (every 8th) so any position has a near frame, then the rest.
    let queued = false;
    const loadAll = async () => {
      if (queued) return;
      queued = true;
      await fetchFrame(0);
      decode(0);
      for (const step of [8, 4, 2, 1]) {
        const batch: Promise<void>[] = [];
        for (let i = 0; i < set.n; i += step) batch.push(fetchFrame(i));
        await Promise.all(batch);
        if (!alive) return;
        shown = -1;
        kick();
      }
    };

    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.5);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      shown = -1;
      kick();
    };

    const nearest = (i: number) => {
      for (let d = 0; d < set.n; d++) {
        for (const j of [i - d, i + d]) { const bm = bitmaps.get(j); if (bm) return bm; }
      }
      return null;
    };
    const draw = (i: number) => {
      const bm = nearest(i);
      if (!bm) return;
      const s = Math.max(cv.width / bm.width, cv.height / bm.height);
      const w = bm.width * s, h = bm.height * s;
      ctx.drawImage(bm, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    };
    const progress = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      return Math.min(1, Math.max(0, -r.top / (total || 1)));
    };
    // rAF runs only while the section is near the viewport and the frame is still catching up to the scroll.
    const tick = () => {
      raf = 0;
      if (!alive || !active) return;
      const p = progress();
      target = p * (set.n - 1);
      cur += (target - cur) * 0.2;
      if (Math.abs(target - cur) < 0.05) cur = target;
      const i = Math.round(cur);
      for (let d = -BEHIND; d <= AHEAD; d++) decode(i + (target >= cur ? d : -d)); // decode ahead in the scroll direction
      if (i !== shown) { draw(i); shown = i; }
      const b = beats.findIndex((x) => p >= x.from && p < x.to);
      setBeat((old) => (b >= 0 && b !== old ? b : old));
      el.style.setProperty('--fly', p.toFixed(3));
      if (cur !== target || shown === -1) raf = requestAnimationFrame(tick);
    };
    function kick() { if (active && !raf) raf = requestAnimationFrame(tick); }
    const onScroll = () => kick();
    const io = new IntersectionObserver(([e]) => {
      active = e.isIntersecting;
      if (active) { void loadAll(); kick(); }
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }, { rootMargin: '600px 0px' });
    io.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', size);
    size();
    return () => {
      alive = false;
      abort.abort();
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', size);
      for (const bm of bitmaps.values()) bm.close();
      bitmaps.clear();
    };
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
