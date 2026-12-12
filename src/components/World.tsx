import { useEffect, useRef, useState } from 'react';
import { MorphBackdrop } from './MorphBackdrop';
import { hasWebGL } from '../webgl';
import { afterIntro } from '../introGate';
import { currentEpisode } from '../episodes';

/** Full-page WebGL world behind every section. Falls back to the SVG morph backdrop. */
export function World() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [gl, setGl] = useState(false);

  useEffect(() => {
    if (import.meta.env.MODE === 'test' || !hasWebGL()) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const c = ref.current;
    if (!c) return;
    let dispose: (() => void) | undefined;
    let dead = false;
    const stopWait = afterIntro(() => {
      import('../three/world')
        .then(({ mountWorld }) => {
          if (dead) return;
          try {
            dispose = mountWorld(c, currentEpisode()).dispose;
            setGl(true);
          } catch {
            setGl(false); // context lost or refused: keep the SVG backdrop
          }
        })
        .catch(() => setGl(false));
    });
    return () => {
      dead = true;
      stopWait();
      dispose?.();
    };
  }, []);

  return (
    <>
      <canvas ref={ref} aria-hidden="true" className={`world ${gl ? 'is-on' : ''}`} />
      {!gl && <MorphBackdrop />}
    </>
  );
}
