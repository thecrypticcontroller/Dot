import { act, render, screen, within } from '@testing-library/react';
import { ChapterNav, SETTLE_MS } from '../components/ChapterNav';
import { EPISODE_EVENT, resetEpisodeState, sectionEpisode } from '../episodes';

/** Minimal IntersectionObserver double: tests decide which sections cross the middle band. */
class FakeIO {
  static last: FakeIO | null = null;
  targets = new Set<Element>();
  disconnected = false;
  constructor(public cb: IntersectionObserverCallback) { FakeIO.last = this; }
  observe(el: Element) { this.targets.add(el); }
  unobserve(el: Element) { this.targets.delete(el); }
  disconnect() { this.disconnected = true; this.targets.clear(); }
  takeRecords() { return []; }
  fire(states: Record<string, boolean>) {
    const entries = Object.entries(states).map(([id, on]) => ({ target: document.getElementById(id)!, isIntersecting: on }) as unknown as IntersectionObserverEntry);
    this.cb(entries, this as unknown as IntersectionObserver);
  }
}

let events: { id: string; title: string }[] = [];
const rec = (e: Event) => events.push((e as CustomEvent).detail);

function setup() {
  document.body.innerHTML = Object.keys(sectionEpisode).map((id) => `<section id="${id}"></section>`).join('');
  return render(<ChapterNav />, { container: document.body.appendChild(document.createElement('div')) });
}
const ids = () => events.map((e) => e.id);

beforeEach(() => {
  vi.useFakeTimers();
  resetEpisodeState();
  events = [];
  (window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = FakeIO;
  window.addEventListener(EPISODE_EVENT, rec);
});
afterEach(() => {
  window.removeEventListener(EPISODE_EVENT, rec);
  delete (window as unknown as { IntersectionObserver?: unknown }).IntersectionObserver;
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('ChapterNav episode controller', () => {
  it('observes every section of every episode', () => {
    setup();
    expect(FakeIO.last!.targets.size).toBe(Object.keys(sectionEpisode).length);
  });

  it('sets the initial episode at once, including a deep link to a later anchor', () => {
    setup();
    act(() => FakeIO.last!.fire({ pilot: true }));
    expect(ids()).toEqual(['ep06']);
    expect(within(screen.getByRole('navigation', { name: 'Episodes' })).getByRole('link', { name: /EP06/ })).toHaveAttribute('aria-current', 'step');
  });

  it('walks forward and backward through all seven episodes, one event each', () => {
    setup();
    const order = ['top', 'flythrough', 'story', 'services', 'technical-proof', 'pilot', 'contact'];
    act(() => FakeIO.last!.fire({ top: true }));
    for (let k = 1; k < order.length; k++) {
      act(() => { FakeIO.last!.fire({ [order[k - 1]]: false, [order[k]]: true }); vi.advanceTimersByTime(SETTLE_MS + 5); });
    }
    for (let k = order.length - 2; k >= 0; k--) {
      act(() => { FakeIO.last!.fire({ [order[k + 1]]: false, [order[k]]: true }); vi.advanceTimersByTime(SETTLE_MS + 5); });
    }
    expect(ids()).toEqual(['ep01', 'ep02', 'ep03', 'ep04', 'ep05', 'ep06', 'ep07', 'ep06', 'ep05', 'ep04', 'ep03', 'ep02', 'ep01']);
    expect(events[3]).toEqual({ id: 'ep04', title: 'Intelligence in action', index: 3 });
  });

  it('treats several sections of one episode as one episode (no repeat events)', () => {
    setup();
    act(() => FakeIO.last!.fire({ pilot: true }));
    for (const [a, b] of [['pilot', 'how-we-work'], ['how-we-work', 'faq']]) {
      act(() => { FakeIO.last!.fire({ [a]: false, [b]: true }); vi.advanceTimersByTime(SETTLE_MS + 5); });
    }
    expect(ids()).toEqual(['ep06']);
  });

  it('keeps the current episode in gaps between sections', () => {
    setup();
    act(() => FakeIO.last!.fire({ story: true }));
    act(() => { FakeIO.last!.fire({ story: false }); vi.advanceTimersByTime(500); });
    expect(ids()).toEqual(['ep03']);
  });

  it('does not flicker through episodes passed during a fast scroll or jump', () => {
    setup();
    act(() => FakeIO.last!.fire({ top: true }));
    act(() => {
      for (const [a, b] of [['top', 'flythrough'], ['flythrough', 'story'], ['story', 'services'], ['services', 'technical-proof']]) {
        FakeIO.last!.fire({ [a]: false, [b]: true });
        vi.advanceTimersByTime(30); // each passes in less than the settle time
      }
      vi.advanceTimersByTime(SETTLE_MS + 5);
    });
    expect(ids()).toEqual(['ep01', 'ep05']);
  });

  it('cleans up its observer and timer on unmount', () => {
    const { unmount } = setup();
    act(() => FakeIO.last!.fire({ top: true }));
    act(() => FakeIO.last!.fire({ top: false, story: true })); // pending settle timer
    unmount();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(FakeIO.last!.disconnected).toBe(true);
    expect(ids()).toEqual(['ep01']);
  });
});

describe('ChapterNav deep links', () => {
  it('scrolls to the linked section on load', () => {
    document.body.innerHTML = Object.keys(sectionEpisode).map((id) => `<section id="${id}"></section>`).join('');
    const spy = vi.fn();
    document.getElementById('pilot')!.scrollIntoView = spy;
    window.history.replaceState(null, '', '#pilot');
    render(<ChapterNav />, { container: document.body.appendChild(document.createElement('div')) });
    expect(spy).toHaveBeenCalled();
    window.history.replaceState(null, '', '/');
  });
});
