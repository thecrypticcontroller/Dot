import { act, render } from '@testing-library/react';
import { EpisodeTitleCard, TITLE_CARD_MS } from '../components/EpisodeTitleCard';
import {
  EPISODE_EVENT, SHAPE, broadcastEpisode, currentEpisode, epNo, episodes, eyebrow, resetEpisodeState, sectionEpisode, stationAt,
} from '../episodes';

beforeEach(() => resetEpisodeState());

describe('episode config', () => {
  it('defines seven episodes in story order, each complete', () => {
    expect(episodes.map((e) => e.title)).toEqual([
      'The awakening', 'Every account leaves a trail', 'The transformation', 'Intelligence in action',
      'Proof of engineering', 'Built with confidence', 'The next chapter',
    ]);
    for (const e of episodes) {
      expect(e.sections.length).toBeGreaterThan(0);
      expect(e.sky).toMatch(/^#[0-9a-f]{6}$/);
      expect(e.particles).toHaveLength(2);
      expect(e.shell).toHaveLength(2);
      expect(e.atmosphere).toBeGreaterThan(0);
      expect(Object.values(SHAPE)).toContain(e.shape);
      expect(e.desktop.camera).toHaveLength(3);
      expect(e.mobile.camera).toHaveLength(3);
    }
    expect(new Set(episodes.map((e) => e.id)).size).toBe(7);
  });

  it('maps every section to exactly one episode, with multi-section episodes', () => {
    expect(sectionEpisode).toMatchObject({ top: 0, services: 3, 'sample-work': 3, pilot: 5, 'how-we-work': 5, faq: 5, contact: 6 });
    expect(Object.keys(sectionEpisode)).toHaveLength(new Set(episodes.flatMap((e) => e.sections)).size);
  });

  it('builds eyebrows from the config', () => {
    expect(eyebrow('services', 'Offers')).toBe('EP04 · Intelligence in action · Offers');
    expect(eyebrow('technical-proof')).toBe('EP05 · Proof of engineering');
    expect(epNo(6)).toBe('EP07');
  });

  it('gives desktop and phones different stations, and keeps the phone core in the top band', () => {
    for (let i = 0; i < episodes.length; i++) {
      const d = stationAt(i, false), m = stationAt(i, true);
      expect(m.core).not.toEqual(d.core);
      expect(m.core[1]).toBeGreaterThanOrEqual(2);
      expect(d.shapeA).toBe(episodes[i].shape);
    }
    const mid = stationAt(2.5, false); // halfway EP03 → EP04
    expect(mid.shapeA).toBe(episodes[2].shape);
    expect(mid.shapeB).toBe(episodes[3].shape);
    expect(mid.f).toBeCloseTo(0.5);
    expect(stationAt(-3, false).i0).toBe(0);
    expect(stationAt(99, true).i0).toBe(6);
  });
});

describe('episode broadcast', () => {
  it('sends {id, title} and only when the episode changes', () => {
    const seen: unknown[] = [];
    const h = (e: Event) => seen.push((e as CustomEvent).detail);
    window.addEventListener(EPISODE_EVENT, h);
    expect(broadcastEpisode(3)).toBe(true);
    expect(broadcastEpisode(3)).toBe(false);
    expect(broadcastEpisode(99)).toBe(false);
    window.removeEventListener(EPISODE_EVENT, h);
    expect(seen).toEqual([{ id: 'ep04', title: 'Intelligence in action', index: 3 }]);
    expect(currentEpisode()).toBe(3);
  });
});

describe('EpisodeTitleCard', () => {
  afterEach(() => vi.useRealTimers());

  it('shows once per episode, never for EP01, and clears after ~1.1 s', () => {
    vi.useFakeTimers();
    const { container } = render(<EpisodeTitleCard />);
    act(() => { broadcastEpisode(0); });
    expect(container.querySelector('.ep-card')).toBeNull();
    act(() => { broadcastEpisode(3); });
    const card = container.querySelector('.ep-card')!;
    expect(card).toHaveTextContent('EP04Intelligence in action');
    expect(card).toHaveAttribute('aria-hidden', 'true');
    act(() => { vi.advanceTimersByTime(TITLE_CARD_MS + 10); });
    expect(container.querySelector('.ep-card')).toBeNull();
    act(() => { broadcastEpisode(0); broadcastEpisode(3); }); // back and forth again
    expect(container.querySelector('.ep-card')).toBeNull();
  });

  it('replaces the card on rapid changes instead of queuing old ones', () => {
    vi.useFakeTimers();
    const { container } = render(<EpisodeTitleCard />);
    act(() => { broadcastEpisode(1); broadcastEpisode(2); broadcastEpisode(4); });
    expect(container.querySelectorAll('.ep-card')).toHaveLength(1);
    expect(container.querySelector('.ep-card')).toHaveTextContent('EP05');
    act(() => { vi.advanceTimersByTime(TITLE_CARD_MS + 10); });
    expect(container.querySelector('.ep-card')).toBeNull(); // nothing queued behind it
  });

  it('stays off with reduced motion and removes its listener on unmount', () => {
    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    const { container, unmount } = render(<EpisodeTitleCard />);
    act(() => { broadcastEpisode(5); });
    expect(container.querySelector('.ep-card')).toBeNull();
    unmount();
    window.matchMedia = mm;
    const add = vi.spyOn(window, 'removeEventListener');
    const r = render(<EpisodeTitleCard />);
    r.unmount();
    expect(add).toHaveBeenCalledWith(EPISODE_EVENT, expect.any(Function));
    add.mockRestore();
  });
});
