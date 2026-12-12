import { useCallback, useEffect, useRef, useState } from 'react';
import { site } from '../config';
import { markIntroDone } from '../introGate';
import { epNo, episodes } from '../episodes';

export const INTRO_KEY = 'tcc-intro-seen';
const KEY = INTRO_KEY;
/** Opening: black → particle → core assembles → energy wave → TCC title → camera enters (3400 ms) … */
export const INTRO_MS = 3400;
/** … then a 450 ms fade with the site already usable underneath: 3850 ms in total. */
export const INTRO_FADE_MS = 450;

function shouldPlay(enabled: boolean): boolean {
  if (!enabled || typeof window === 'undefined' || !window.matchMedia) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(KEY) !== '1';
  } catch {
    return true;
  }
}

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** 2D particle opening: one spark, then a swarm assembles into the rotating core. Stops itself. */
function runParticles(cv: HTMLCanvasElement): () => void {
  const ctx = cv.getContext('2d');
  if (!ctx) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = window.innerWidth, h = window.innerHeight;
  cv.width = Math.floor(w * dpr);
  cv.height = Math.floor(h * dpr);
  ctx.scale(dpr, dpr);
  const small = Math.min(w, h) < 700;
  const N = small ? 260 : 480;
  const R = Math.min(w, h) * (small ? 0.2 : 0.17);
  const cx = w / 2, cy = h / 2;
  const pts = Array.from({ length: N }, (_, i) => {
    // Fibonacci sphere target + random start outside the screen edge
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996;
    const a = Math.random() * Math.PI * 2, d = Math.hypot(w, h) * (0.55 + Math.random() * 0.3);
    return { x: Math.cos(th) * r, y, z: Math.sin(th) * r, sx: cx + Math.cos(a) * d, sy: cy + Math.sin(a) * d, delay: Math.random() * 0.45, hue: Math.random() };
  });
  const t0 = performance.now();
  let raf = 0;
  const draw = () => {
    const t = performance.now() - t0;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    // 1) single seed particle
    if (t > 300) {
      const k = Math.min(1, (t - 300) / 400);
      const pulse = 1 + Math.sin(t / 60) * 0.25;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26 * pulse * (0.4 + k));
      g.addColorStop(0, 'rgba(232,251,255,1)');
      g.addColorStop(0.25, 'rgba(56,214,255,.8)');
      g.addColorStop(1, 'rgba(56,214,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 26 * pulse * (0.4 + k), 0, Math.PI * 2);
      ctx.fill();
    }
    // 2) swarm assembles into the core (700–1700 ms), then spins; 3) camera enters (2700+)
    if (t > 700) {
      const rot = t / 900;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const zoom = 1 + ease((t - 2700) / 700) * 2;
      for (const p of pts) {
        const k = ease((t - 700) / 1000 - p.delay);
        const x = p.x * cr - p.z * sr, z = p.x * sr + p.z * cr;
        const persp = 1 / (1.8 - z * 0.6);
        const tx = cx + x * R * persp * 1.8 * zoom, ty = cy + p.y * R * persp * 1.8 * zoom;
        const px = p.sx + (tx - p.sx) * k, py = p.sy + (ty - p.sy) * k;
        const a = (0.35 + 0.65 * k) * (0.45 + (z + 1) * 0.3);
        ctx.fillStyle = p.hue < 0.6 ? `rgba(56,214,255,${a})` : p.hue < 0.85 ? `rgba(139,92,246,${a})` : `rgba(240,120,250,${a})`;
        const s = (1.2 + persp * 1.6) * (k < 1 ? 1 : 1.2) * Math.min(zoom, 2.4);
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
      }
    }
    if (t < INTRO_MS + 100) raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(raf);
    cv.width = cv.height = 0; // free the backing store; the element unmounts with the intro
  };
}

/**
 * Cinematic opening (~3.4 s), once per visit. Never locks scrolling; the Skip button, any key,
 * click, wheel, scroll or touch ends it at once. No audio here: sound only after the visitor opts in.
 */
export function AnimeIntro({ enabled = import.meta.env.MODE !== 'test' }: { enabled?: boolean } = {}) {
  const [phase, setPhase] = useState<'off' | 'play' | 'out'>('off');
  const cvRef = useRef<HTMLCanvasElement>(null);

  const end = useCallback(() => {
    setPhase((p) => (p === 'play' ? 'out' : p));
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage blocked: intro may replay, harmless */
    }
  }, []);

  useEffect(() => {
    if (shouldPlay(enabled)) setPhase('play');
    else markIntroDone();
  }, [enabled]);

  useEffect(() => {
    if (phase !== 'play' || !cvRef.current) return;
    return runParticles(cvRef.current);
  }, [phase]);

  useEffect(() => {
    if (phase === 'play') {
      const t = setTimeout(end, INTRO_MS);
      const skip = () => end();
      const opts = { passive: true } as const;
      window.addEventListener('keydown', skip);
      window.addEventListener('wheel', skip, opts);
      window.addEventListener('touchmove', skip, opts);
      window.addEventListener('scroll', skip, opts);
      return () => {
        clearTimeout(t);
        window.removeEventListener('keydown', skip);
        window.removeEventListener('wheel', skip);
        window.removeEventListener('touchmove', skip);
        window.removeEventListener('scroll', skip);
      };
    }
    if (phase === 'out') {
      markIntroDone();
      const t = setTimeout(() => setPhase('off'), INTRO_FADE_MS);
      return () => clearTimeout(t);
    }
  }, [phase, end]);

  if (phase === 'off') return null;
  const B = import.meta.env.BASE_URL;
  const title = 'THE CRYPTIC CONTROLLER';
  return (
    <div className={`ai-intro ${phase === 'out' ? 'ai-out' : ''}`} onClick={end} role="presentation">
      <div className="ai-cam">
        <canvas ref={cvRef} className="ai-swarm" aria-hidden="true" />
        <div className="ai-wave" aria-hidden="true"><i /><i /></div>
        <div className="ai-flash" aria-hidden="true" />
        <img className="ai-face" src={`${B}story/head2.webp`} alt="" />
        <div className="ai-card">
          <span className="ai-ep">{`${epNo(0)} · ${episodes[0].title.toUpperCase()}`}</span>
          <p className="ai-title" aria-label={site.name}>
            {title.split(' ').map((word, w, words) => {
              const offset = words.slice(0, w).join(' ').length + (w ? 1 : 0);
              return (
                <span key={word} className="ai-word" aria-hidden="true">
                  {word.split('').map((ch, j) => (
                    <span key={j} style={{ animationDelay: `${1900 + (offset + j) * 22}ms` }}>{ch}</span>
                  ))}
                </span>
              );
            })}
          </p>
          <p className="ai-sub">Research Smarter · Automate Better · Build with Confidence</p>
        </div>
      </div>
      <div className="ai-letterbox" aria-hidden="true"><i /><i /></div>
      <button type="button" className="ai-skip" onClick={(e) => { e.stopPropagation(); end(); }}>
        Skip intro
      </button>
    </div>
  );
}
