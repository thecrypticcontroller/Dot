import { useEffect, useRef, useState } from 'react';

/** Optional ambient sound, synthesised in the browser (no audio files). Off by default; never autoplays. */
export function SoundToggle() {
  const [on, setOn] = useState(false);
  const audio = useRef<{ ctx: AudioContext; master: GainNode } | null>(null);
  const suspendTimer = useRef<number | undefined>(undefined);
  const clearSuspend = () => {
    window.clearTimeout(suspendTimer.current);
    suspendTimer.current = undefined;
  };

  const start = () => {
    if (typeof window === 'undefined') return false;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    if (!audio.current) {
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      lp.Q.value = 6;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.07;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain).connect(lp.frequency);
      lfo.start();
      for (const [f, type, g] of [[55, 'sine', 0.5], [82.4, 'triangle', 0.18], [110.3, 'sine', 0.12], [164.8, 'sine', 0.05]] as const) {
        const o = ctx.createOscillator();
        const og = ctx.createGain();
        o.type = type;
        o.frequency.value = f;
        o.detune.value = (Math.random() - 0.5) * 12;
        og.gain.value = g;
        o.connect(og).connect(lp);
        o.start();
      }
      lp.connect(master).connect(ctx.destination);
      audio.current = { ctx, master };
    }
    clearSuspend(); // a pending suspend from a quick off/on must not silence the new session
    const { ctx, master } = audio.current;
    void ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.2);
    return true;
  };
  const stop = () => {
    const a = audio.current;
    if (!a) return;
    a.master.gain.cancelScheduledValues(a.ctx.currentTime);
    a.master.gain.linearRampToValueAtTime(0, a.ctx.currentTime + 0.4);
    clearSuspend();
    suspendTimer.current = window.setTimeout(() => {
      suspendTimer.current = undefined;
      void a.ctx.suspend();
    }, 500);
  };

  // Soft blip on clicks while sound is on.
  useEffect(() => {
    if (!on) return;
    const blip = () => {
      const a = audio.current;
      if (!a) return;
      const { ctx } = a;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(880, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.08);
      g.gain.setValueAtTime(0.05, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.2);
    };
    addEventListener('pointerdown', blip);
    return () => removeEventListener('pointerdown', blip);
  }, [on]);
  useEffect(
    () => () => {
      clearSuspend();
      void audio.current?.ctx.close();
      audio.current = null;
    },
    [],
  );

  const toggle = () => {
    if (on) { stop(); setOn(false); }
    else {
      let ok = false;
      try {
        ok = start();
      } catch {
        ok = false; // audio unavailable: stay off, UI stays truthful
      }
      if (ok) setOn(true);
    }
  };
  return (
    <button type="button" className="sound-toggle" aria-pressed={on} onClick={toggle}>
      <span className={`eq${on ? ' is-on' : ''}`} aria-hidden="true"><i /><i /><i /></span>
      {on ? 'Sound on' : 'Sound off'}
    </button>
  );
}
