import { useEffect, useRef, useState } from 'react';

function hasWebGL(): boolean {
  if (typeof WebGLRenderingContext === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** The TCC mascot in 3D. Falls back to the still artwork without WebGL; renders one still frame for reduced motion. */
export function Hero3D({ sectionId }: { sectionId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'fallback'>('loading');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined' || !hasWebGL()) {
      setState('fallback');
      return;
    }
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const stage = canvas.parentElement ?? document.getElementById(sectionId);
    const getScroll = () => {
      if (!stage) return 0;
      const r = stage.getBoundingClientRect();
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
    };
    let dispose: (() => void) | undefined;
    let cancelled = false;
    import('../three/heroScene')
      .then(({ mountHero }) => mountHero(canvas, { reducedMotion, getScroll }))
      .then((d) => {
        if (cancelled) d();
        else {
          dispose = d;
          setState('ready');
        }
      })
      .catch(() => !cancelled && setState('fallback'));
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [sectionId]);

  return (
    <div className="relative h-full w-full" data-hero-3d={state}>
      <img
        src={`${import.meta.env.BASE_URL}hero/mascot-static.webp`}
        alt=""
        width={360}
        height={1000}
        className={`absolute bottom-0 left-1/2 h-[92%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_0_40px_rgba(56,214,255,0.35)] transition-opacity duration-700 ${state === 'ready' ? 'opacity-0' : state === 'loading' ? 'opacity-40' : 'opacity-100'}`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${state === 'ready' ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
