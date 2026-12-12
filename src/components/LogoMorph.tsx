import { useEffect, useRef } from 'react';

/** Kota-style interactive logo: particles morph between the TCC mark, the word and a dot; the cursor pushes them away. */
export function LogoMorph() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || import.meta.env.MODE === 'test') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, raf = 0, shape = 0, alive = true, visible = false;
    const mouse = { x: -9999, y: -9999 };
    type P = { x: number; y: number; vx: number; vy: number; tx: number[]; ty: number[]; c: string };
    let ps: P[] = [];

    const sample = (draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, n: number, w: number, h: number) => {
      const off = document.createElement('canvas');
      off.width = w; off.height = h;
      const g = off.getContext('2d')!;
      draw(g, w, h);
      const d = g.getImageData(0, 0, w, h).data;
      const pts: [number, number][] = [];
      for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
        const i = (y * w + x) * 4;
        if (d[i] + d[i + 1] + d[i + 2] > 240 && d[i + 3] > 100) pts.push([x, y]);
      }
      const out: [number, number][] = [];
      for (let k = 0; k < n; k++) out.push(pts.length ? pts[Math.floor(Math.random() * pts.length)] : [w / 2, h / 2]);
      return out;
    };

    const build = (img: HTMLImageElement | null) => {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 500 ? 900 : 1600;
      const S = Math.min(W, H);
      const shapes = [
        sample((g, w, h) => {
          g.fillStyle = '#fff';
          g.font = `${Math.floor(h * 0.62)}px Anton, Impact, sans-serif`;
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('TCC', w / 2, h / 2 + h * 0.03);
        }, n, Math.floor(W), Math.floor(H)),
        sample((g, w, h) => {
          if (img) { const s = S * 0.86; g.drawImage(img, (w - s) / 2, (h - s) / 2, s, s); }
        }, n, Math.floor(W), Math.floor(H)),
        sample((g, w, h) => {
          g.fillStyle = '#fff';
          g.beginPath(); g.arc(w / 2, h / 2, S * 0.3, 0, Math.PI * 2); g.fill();
        }, n, Math.floor(W), Math.floor(H)),
      ];
      const cols = ['#38d6ff', '#7c8cff', '#e2e8f0', '#a78bfa'];
      ps = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0,
        tx: shapes.map((s) => s[i][0]), ty: shapes.map((s) => s[i][1]),
        c: cols[i % cols.length],
      }));
    };

    const frame = () => {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 6400) { const f = (6400 - d2) / 6400 * 2.4; const d = Math.sqrt(d2) || 1; p.vx += dx / d * f; p.vy += dy / d * f; }
        p.vx += (p.tx[shape] - p.x) * 0.045; p.vy += (p.ty[shape] - p.y) * 0.045;
        p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy;
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, 2.1, 2.1);
      }
    };

    const next = () => { shape = (shape + 1) % 3; };
    const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const leave = () => { mouse.x = mouse.y = -9999; };
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('click', next);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' });
    io.observe(canvas);
    const timer = reduced ? 0 : window.setInterval(next, 3600);

    const img = new Image();
    img.src = `${import.meta.env.BASE_URL}tcc-logo.webp`;
    const start = () => {
      build(img.complete && img.naturalWidth ? img : null);
      if (reduced) { for (const p of ps) { p.x = p.tx[0]; p.y = p.ty[0]; } visible = true; frame(); cancelAnimationFrame(raf); }
      else frame();
    };
    (document.fonts?.ready ?? Promise.resolve()).then(() => { if (img.complete) start(); else { img.onload = start; img.onerror = start; } });
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(() => build(img.complete && img.naturalWidth ? img : null), 200); };
    window.addEventListener('resize', onResize);
    return () => {
      alive = false; cancelAnimationFrame(raf); clearInterval(timer); io.disconnect();
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerleave', leave); canvas.removeEventListener('click', next);
    };
  }, []);

  return (
    <div className="logo-morph">
      <canvas ref={ref} aria-label="The Cryptic Controller logo made of particles. Click to change shape." role="img" />
      <p className="logo-morph-hint" aria-hidden="true">Move your cursor through it · click to morph</p>
    </div>
  );
}
