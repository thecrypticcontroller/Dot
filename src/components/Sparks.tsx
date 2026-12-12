import { useEffect, useRef } from 'react';

/** Cursor spark trail and click fireworks in brand colours. Fine pointers only; off for reduced motion. */
export function Sparks() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || import.meta.env.MODE === 'test') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const cols = ['#38d6ff', '#7c8cff', '#a78bfa', '#e2e8f0', '#ffc857'];
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; s: number };
    const ps: P[] = [];
    let raf = 0, alive = true, lx = -1, ly = -1, running = false;
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
    size();
    const add = (x: number, y: number, n: number, speed: number, max: number) => {
      for (let i = 0; i < n && ps.length < 420; i++) {
        const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random());
        ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: max * (0.6 + Math.random() * 0.6), c: cols[(Math.random() * cols.length) | 0], s: 1 + Math.random() * 2 });
      }
      if (!running) { running = true; raf = requestAnimationFrame(tick); }
    };
    const tick = () => {
      if (!alive) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life++; p.x += p.vx; p.y += p.vy; p.vx *= 0.95; p.vy = p.vy * 0.95 + 0.06;
        const k = 1 - p.life / p.max;
        if (k <= 0) { ps.splice(i, 1); continue; }
        ctx.globalAlpha = k;
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * k, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (ps.length) raf = requestAnimationFrame(tick); else running = false;
    };
    const move = (e: PointerEvent) => {
      if (lx >= 0 && Math.hypot(e.clientX - lx, e.clientY - ly) > 14) add(e.clientX, e.clientY, 2, 0.8, 34);
      lx = e.clientX; ly = e.clientY;
    };
    const click = (e: PointerEvent) => add(e.clientX, e.clientY, 46, 6, 60);
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', click, { passive: true });
    addEventListener('resize', size);
    return () => { alive = false; cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerdown', click); removeEventListener('resize', size); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="sparks" />;
}
