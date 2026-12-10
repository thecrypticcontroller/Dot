/**
 * Scroll motion layer: smooth scroll, kinetic type, morphing backdrop, counters,
 * velocity marquee and a pinned horizontal offers rail. Pure DOM hooks via data attributes,
 * so components stay simple and tests (jsdom) never load it.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin, SplitText);

export function initMotion(): () => void {
  const ctx = gsap.context(() => {});
  const cleanups: (() => void)[] = [];
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Smooth scroll (desktop wheel only; touch stays native)
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    cleanups.push(() => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    });
    // anchor links through Lenis
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a || a.getAttribute('href') === '#') return;
      const el = document.querySelector(a.getAttribute('href')!);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -72 });
    };
    document.addEventListener('click', onClick);
    cleanups.push(() => document.removeEventListener('click', onClick));

    // Morphing backdrop: one shape that becomes the next as the page scrolls
    const morph = document.querySelector<SVGPathElement>('#morph-shape');
    const shapes = gsap.utils.toArray<SVGPathElement>('.morph-src');
    if (morph && shapes.length) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1.2 } });
      shapes.forEach((s, i) => {
        tl.to(morph, { morphSVG: { shape: s, type: 'rotational' }, duration: 1, ease: 'sine.inOut' }, i);
      });
      tl.to('#morph-svg', { rotate: 220, scale: 1.25, duration: shapes.length, ease: 'none' }, 0);
      tl.to('#morph-stop-a', { attr: { 'stop-color': '#a78bfa' }, duration: shapes.length / 2, ease: 'none' }, 0);
      tl.to('#morph-stop-a', { attr: { 'stop-color': '#38d6ff' }, duration: shapes.length / 2, ease: 'none' }, shapes.length / 2);
      tl.to('#morph-ring', { morphSVG: { shape: shapes[shapes.length - 1] }, rotate: -180, duration: shapes.length, ease: 'none' }, 0);
    }

    // Hero kinetic exit: words fly apart as you scroll away
    const h1 = document.querySelector('[data-hero-title]');
    if (h1) {
      const split = SplitText.create(h1, { type: 'words', wordsClass: 'kw' });
      gsap.from(split.words, { yPercent: 120, rotate: 6, opacity: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out', delay: 0.15 });
      gsap.to(split.words, {
        yPercent: (i) => -60 - (i % 3) * 40,
        xPercent: (i) => (i % 2 ? 12 : -12),
        rotate: (i) => (i % 2 ? 8 : -8),
        opacity: 0,
        stagger: 0.03,
        ease: 'none',
        scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom 30%', scrub: true },
      });
      cleanups.push(() => split.revert());
    }
    gsap.to('[data-hero-copy]', { y: -80, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#top', start: '20% top', end: 'bottom 35%', scrub: true } });

    // Section titles: masked character rise
    gsap.utils.toArray<HTMLElement>('[data-split]').forEach((el) => {
      const s = SplitText.create(el, { type: 'lines,chars', mask: 'lines', charsClass: 'kc' });
      gsap.from(s.chars, {
        yPercent: 115,
        rotate: 10,
        stagger: 0.012,
        duration: 0.8,
        ease: 'back.out(1.6)',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      });
      cleanups.push(() => s.revert());
    });

    // Parallax layers
    gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
      const sp = parseFloat(el.dataset.speed || '0');
      gsap.to(el, { yPercent: sp * 100, ease: 'none', scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Counters
    gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
      const to = parseFloat(el.dataset.count || '0');
      const pre = el.dataset.prefix ?? '';
      const o = { v: 0 };
      gsap.to(o, {
        v: to,
        duration: 1.4,
        ease: 'power3.out',
        onUpdate: () => (el.textContent = `${pre}${Math.round(o.v)}`),
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
      el.textContent = `${pre}0`;
    });

    // Velocity marquee: speeds up and skews with scroll speed
    gsap.utils.toArray<HTMLElement>('[data-marquee]').forEach((row) => {
      const dir = row.dataset.marquee === 'rev' ? 1 : -1;
      const loop = gsap.to(row, { xPercent: dir * 50, ease: 'none', duration: 22, repeat: -1 });
      if (dir > 0) gsap.set(row, { xPercent: -50 });
      const skew = gsap.quickTo(row, 'skewX', { duration: 0.4, ease: 'power3' });
      ScrollTrigger.create({
        trigger: row,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity();
          loop.timeScale(1 + Math.min(6, Math.abs(v) / 300));
          skew(gsap.utils.clamp(-14, 14, v / -120));
        },
      });
    });

    // Glass cards catch the light as they scroll past
    gsap.utils.toArray<HTMLElement>('.card').forEach((el) => {
      gsap.fromTo(el, { '--sheen': '-30%' }, { '--sheen': '130%', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Story: speed lines and pose scale scrub with progress
    const story = document.querySelector('#story [data-story-track]');
    if (story) {
      gsap.to('#story .st-stage', { '--spin': '40deg', ease: 'none', scrollTrigger: { trigger: story, start: 'top top', end: 'bottom bottom', scrub: true } });
    }
  });

  // Custom cursor with magnetic buttons (mouse devices only)
  mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const cur = document.querySelector<HTMLElement>('.cursor');
    if (!cur) return;
    document.documentElement.classList.add('has-cursor');
    const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const hot = (e.target as HTMLElement).closest('a, button, [role="tab"]');
      cur.classList.toggle('is-hot', !!hot);
    };
    window.addEventListener('pointermove', move, { passive: true });
    const mags = gsap.utils.toArray<HTMLElement>('.btn-primary, .btn-ghost, .mission-go, .hud-start');
    const offs = mags.map((el) => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      const my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      const m = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.3);
        my((e.clientY - (r.top + r.height / 2)) * 0.3);
      };
      const l = () => {
        mx(0);
        my(0);
      };
      el.addEventListener('pointermove', m);
      el.addEventListener('pointerleave', l);
      return () => {
        el.removeEventListener('pointermove', m);
        el.removeEventListener('pointerleave', l);
      };
    });
    return () => {
      window.removeEventListener('pointermove', move);
      offs.forEach((o) => o());
      document.documentElement.classList.remove('has-cursor');
    };
  });

  // Pinned horizontal offers rail, wide screens only
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const sec = document.querySelector<HTMLElement>('#services');
    const rail = sec?.querySelector<HTMLElement>('[data-rail]');
    if (!sec || !rail) return;
    sec.classList.add('rail-on');
    const dist = () => rail.scrollWidth - rail.clientWidth + 40;
    const tw = gsap.to(rail.firstElementChild, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    gsap.utils.toArray<HTMLElement>('#services .tilt').forEach((card) => {
      gsap.from(card, { rotateY: -35, z: -200, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tw, start: 'left 95%', end: 'left 55%', scrub: true } });
    });
    return () => sec.classList.remove('rail-on');
  });

  requestAnimationFrame(() => ScrollTrigger.refresh());
  return () => {
    cleanups.forEach((c) => c());
    mm.revert();
    ctx.revert();
  };
}
