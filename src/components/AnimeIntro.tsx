import { useCallback, useEffect, useState } from 'react';
import { site } from '../config';

const KEY = 'tcc-intro-seen';
const TOTAL = 3900;

function shouldPlay(): boolean {
  if (import.meta.env.MODE === 'test' || typeof window === 'undefined' || !window.matchMedia) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(KEY) !== '1';
  } catch {
    return true;
  }
}

/** A short anime-style opening title, once per visit. Skip with the button, a click, or any key. */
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
  }, []);

  useEffect(() => {
    if (phase === 'play') {
      document.documentElement.style.overflow = 'hidden';
      const t = setTimeout(end, TOTAL);
      const onKey = () => end();
      window.addEventListener('keydown', onKey);
      return () => {
        clearTimeout(t);
        window.removeEventListener('keydown', onKey);
      };
    }
    document.documentElement.style.overflow = '';
    if (phase === 'out') {
      const t = setTimeout(() => setPhase('off'), 650);
      return () => clearTimeout(t);
    }
  }, [phase, end]);

  if (phase === 'off') return null;
  const B = import.meta.env.BASE_URL;
  const title = 'THE CRYPTIC CONTROLLER';
  return (
    <div className={`ai-intro ${phase === 'out' ? 'ai-out' : ''}`} onClick={end} role="presentation">
      <div className="ai-lines" aria-hidden="true" />
      <div className="ai-flash" aria-hidden="true" />
      <img className="ai-face" src={`${B}story/head2.webp`} alt="" />
      <div className="ai-bars" aria-hidden="true"><i /><i /><i /></div>
      <div className="ai-card">
        <span className="ai-ep">EP.01</span>
        <p className="ai-title" aria-label={site.name}>
          {title.split(' ').map((word, w, words) => {
            const offset = words.slice(0, w).join(' ').length + (w ? 1 : 0);
            return (
              <span key={word} className="ai-word" aria-hidden="true">
                {word.split('').map((ch, j) => (
                  <span key={j} style={{ animationDelay: `${1300 + (offset + j) * 38}ms` }}>{ch}</span>
                ))}
              </span>
            );
          })}
        </p>
        <p className="ai-sub">Research Smarter · Automate Better · Build with Confidence</p>
      </div>
      <div className="ai-shutter" aria-hidden="true"><i /><i /></div>
      <button type="button" className="ai-skip" onClick={(e) => { e.stopPropagation(); end(); }}>
        Skip intro
      </button>
    </div>
  );
}
