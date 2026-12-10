import { useCallback, useEffect, useState } from 'react';
import { site } from '../config';
import { markIntroDone } from '../introGate';

const KEY = 'tcc-intro-seen';
const TOTAL = 1500;

function shouldPlay(): boolean {
  if (import.meta.env.MODE === 'test' || typeof window === 'undefined' || !window.matchMedia) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(KEY) !== '1';
  } catch {
    return true;
  }
}

/** A short brand title (~1.8 s), once per visit. Never locks scrolling; any key, click, scroll or touch skips it. */
export function AnimeIntro() {
  const [phase, setPhase] = useState<'off' | 'play' | 'out'>('off');

  const end = useCallback(() => {
    setPhase((p) => (p === 'play' ? 'out' : p));
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage blocked: intro may replay, harmless */
    }
  }, []);

  useEffect(() => {
    if (shouldPlay()) setPhase('play');
    else markIntroDone();
  }, []);

  useEffect(() => {
    if (phase === 'play') {
      const t = setTimeout(end, TOTAL);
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
      const t = setTimeout(() => setPhase('off'), 450);
      return () => clearTimeout(t);
    }
  }, [phase, end]);

  if (phase === 'off') return null;
  const B = import.meta.env.BASE_URL;
  const title = 'THE CRYPTIC CONTROLLER';
  return (
    <div className={`ai-intro ${phase === 'out' ? 'ai-out' : ''}`} onClick={end} role="presentation">
      <>
      <div className="ai-lines" aria-hidden="true" />
      <div className="ai-flash" aria-hidden="true" />
      <img className="ai-face" src={`${B}story/head2.webp`} alt="" />
      <div className="ai-bars" aria-hidden="true"><i /><i /><i /></div>
      <div className="ai-card">
        <span className="ai-ep">TCC</span>
        <p className="ai-title" aria-label={site.name}>
          {title.split(' ').map((word, w, words) => {
            const offset = words.slice(0, w).join(' ').length + (w ? 1 : 0);
            return (
              <span key={word} className="ai-word" aria-hidden="true">
                {word.split('').map((ch, j) => (
                  <span key={j} style={{ animationDelay: `${300 + (offset + j) * 18}ms` }}>{ch}</span>
                ))}
              </span>
            );
          })}
        </p>
        <p className="ai-sub">Research Smarter · Automate Better · Build with Confidence</p>
      </div>
      <div className="ai-shutter" aria-hidden="true"><i /><i /></div>
      </>
      <button type="button" className="ai-skip" onClick={(e) => { e.stopPropagation(); end(); }}>
        Skip intro
      </button>
    </div>
  );
}
