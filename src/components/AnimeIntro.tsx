import { useCallback, useEffect, useState } from 'react';
import { site } from '../config';

const KEY = 'tcc-intro-seen';
const TOTAL = 3900;
const LOAD = 2600;
const tips = ['TIP: Every claim in a brief links to its source.', 'TIP: Five accounts is enough to judge the work.', 'TIP: Unverified facts are labelled, never filled in.'];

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
  const [phase, setPhase] = useState<'off' | 'load' | 'play' | 'out'>('off');

  const end = useCallback(() => {
    setPhase((p) => (p === 'play' || p === 'load' ? 'out' : p));
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage blocked: intro may replay, harmless */
    }
  }, []);

  useEffect(() => {
    if (shouldPlay()) setPhase('load');
  }, []);

  useEffect(() => {
    if (phase === 'load' || phase === 'play') {
      document.documentElement.style.overflow = 'hidden';
      const t = phase === 'load' ? setTimeout(() => setPhase((p) => (p === 'load' ? 'play' : p)), LOAD) : setTimeout(end, TOTAL);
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
      {phase === 'load' ? (
        <div className="ld" aria-hidden="true">
          <div className="ld-panels">
            {['cross', 'present', 'full'].map((p, i) => (
              <figure key={p} className={`ld-p ld-p${i}`}>
                <img src={`${B}story/${p}.webp`} alt="" />
              </figure>
            ))}
          </div>
          <div className="ld-foot">
            <p className="ld-brand">THE CRYPTIC CONTROLLER</p>
            <p className="ld-tip">{tips[Math.floor(Date.now() / 1000) % tips.length]}</p>
            <div className="ld-bar"><i /></div>
            <p className="ld-pct">LOADING</p>
          </div>
        </div>
      ) : (
      <>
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
      </>
      )}
      <button type="button" className="ai-skip" onClick={(e) => { e.stopPropagation(); end(); }}>
        Skip intro
      </button>
    </div>
  );
}
