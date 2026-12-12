import { act, fireEvent, render, screen } from '@testing-library/react';
import { AnimeIntro, INTRO_FADE_MS, INTRO_KEY, INTRO_MS } from '../components/AnimeIntro';
import { afterIntro, isIntroDone, resetIntroGate } from '../introGate';

const setMotion = (reduce: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
};

beforeEach(() => {
  vi.useFakeTimers();
  sessionStorage.clear();
  resetIntroGate();
  setMotion(false);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null); // jsdom has no 2D canvas
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete (window as unknown as { matchMedia?: unknown }).matchMedia;
});

describe('AnimeIntro (opening)', () => {
  it('runs 3400 ms + 450 ms fade, then removes itself and frees the WebGL gate', () => {
    expect(INTRO_MS + INTRO_FADE_MS).toBe(3850);
    const started = vi.fn();
    afterIntro(started);
    const { container } = render(<AnimeIntro enabled />);
    expect(container.querySelector('.ai-intro')).not.toBeNull();
    expect(container.querySelector('canvas.ai-swarm')).not.toBeNull();
    expect(started).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(INTRO_MS); });
    expect(container.querySelector('.ai-intro')).toHaveClass('ai-out');
    expect(started).toHaveBeenCalledTimes(1); // WebGL may start during the fade
    act(() => { vi.advanceTimersByTime(INTRO_FADE_MS); });
    expect(container.querySelector('.ai-intro')).toBeNull();
    expect(container.querySelector('canvas')).toBeNull(); // 2D canvas destroyed
    expect(sessionStorage.getItem(INTRO_KEY)).toBe('1');
  });

  it.each([
    ['skip button', () => fireEvent.click(screen.getByRole('button', { name: 'Skip intro' }))],
    ['click', () => fireEvent.click(document.querySelector('.ai-intro')!)],
    ['key', () => fireEvent.keyDown(window, { key: 'a' })],
    ['wheel', () => fireEvent.wheel(window)],
    ['scroll', () => fireEvent.scroll(window)],
    ['touchmove', () => fireEvent.touchMove(window)],
  ])('skips immediately on %s', (_n, act1) => {
    const { container } = render(<AnimeIntro enabled />);
    act(() => { vi.advanceTimersByTime(100); });
    act1();
    expect(container.querySelector('.ai-intro')).toHaveClass('ai-out');
    expect(isIntroDone()).toBe(true);
  });

  it('never locks scrolling', () => {
    render(<AnimeIntro enabled />);
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('');
  });

  it('plays once per browser session', () => {
    sessionStorage.setItem(INTRO_KEY, '1');
    const { container } = render(<AnimeIntro enabled />);
    expect(container.querySelector('.ai-intro')).toBeNull();
    expect(isIntroDone()).toBe(true);
  });

  it('does not play with reduced motion, and starts no audio', () => {
    setMotion(true);
    const AC = vi.fn();
    (window as unknown as { AudioContext: unknown }).AudioContext = AC;
    const { container } = render(<AnimeIntro enabled />);
    expect(container.querySelector('.ai-intro')).toBeNull();
    expect(isIntroDone()).toBe(true);
    setMotion(false);
    sessionStorage.clear();
    render(<AnimeIntro enabled />);
    act(() => { vi.advanceTimersByTime(INTRO_MS + INTRO_FADE_MS); });
    expect(AC).not.toHaveBeenCalled();
    delete (window as unknown as { AudioContext?: unknown }).AudioContext;
  });

  it('removes its skip listeners when done', () => {
    const rm = vi.spyOn(window, 'removeEventListener');
    render(<AnimeIntro enabled />);
    act(() => { vi.advanceTimersByTime(INTRO_MS + INTRO_FADE_MS); });
    for (const t of ['keydown', 'wheel', 'touchmove', 'scroll']) expect(rm).toHaveBeenCalledWith(t, expect.any(Function));
  });
});
