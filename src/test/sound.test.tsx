import { act, fireEvent, render, screen } from '@testing-library/react';
import { SoundToggle } from '../components/SoundToggle';
import { EPISODE_EVENT } from '../episodes';

class FakeParam {
  value = 0;
  setValueAtTime() {}
  linearRampToValueAtTime(v: number) { this.value = v; }
  exponentialRampToValueAtTime() {}
  cancelScheduledValues() {}
}
class FakeNode {
  gain = new FakeParam();
  frequency = new FakeParam();
  detune = new FakeParam();
  Q = new FakeParam();
  type = '';
  connect<T>(n: T) { return n; }
  start() {}
  stop() {}
}
const made: FakeCtx[] = [];
class FakeCtx {
  state: 'running' | 'suspended' | 'closed' = 'running';
  currentTime = 0;
  sampleRate = 8000;
  sweeps = 0;
  destination = new FakeNode();
  constructor() { made.push(this); }
  createGain() { return new FakeNode(); }
  createBiquadFilter() { return new FakeNode(); }
  createOscillator() { return new FakeNode(); }
  createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { this.sweeps++; return Object.assign(new FakeNode(), { buffer: null as unknown }); }
  resume() { this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
  close() { this.state = 'closed'; return Promise.resolve(); }
}

describe('SoundToggle', () => {
  beforeEach(() => {
    made.length = 0;
    vi.useFakeTimers();
    (window as unknown as { AudioContext: unknown }).AudioContext = FakeCtx;
  });
  afterEach(() => {
    vi.useRealTimers();
    delete (window as unknown as { AudioContext?: unknown }).AudioContext;
  });

  it('starts off and creates no audio until clicked', () => {
    render(<SoundToggle />);
    expect(screen.getByRole('button', { name: 'Sound off' })).toHaveAttribute('aria-pressed', 'false');
    expect(made).toHaveLength(0);
  });

  it('keeps audio running after a rapid on, off, on', () => {
    render(<SoundToggle />);
    const btn = screen.getByRole('button');
    fireEvent.click(btn); // on
    fireEvent.click(btn); // off: schedules suspend in 500 ms
    fireEvent.click(btn); // on again before it fires
    act(() => { vi.advanceTimersByTime(1000); });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(made).toHaveLength(1);
    expect(made[0].state).toBe('running');
  });

  it('suspends after off, and UI matches audio through many toggles', () => {
    render(<SoundToggle />);
    const btn = screen.getByRole('button');
    for (let i = 0; i < 7; i++) fireEvent.click(btn); // odd count ends on
    act(() => { vi.advanceTimersByTime(1000); });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(made[0].state).toBe('running');
    fireEvent.click(btn);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(btn).toHaveTextContent('Sound off');
    expect(made[0].state).toBe('suspended');
  });

  it('stays off when the browser has no Web Audio', () => {
    delete (window as unknown as { AudioContext?: unknown }).AudioContext;
    render(<SoundToggle />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('closes the audio context on unmount', () => {
    const { unmount } = render(<SoundToggle />);
    fireEvent.click(screen.getByRole('button'));
    unmount();
    expect(made[0].state).toBe('closed');
  });

  it('plays an episode sweep only while sound is on', () => {
    render(<SoundToggle />);
    const ep = () => act(() => { window.dispatchEvent(new CustomEvent(EPISODE_EVENT, { detail: { index: 2 } })); });
    ep();
    expect(made).toHaveLength(0); // off: no audio context at all
    const btn = screen.getByRole('button');
    fireEvent.click(btn);
    ep();
    expect(made[0].sweeps).toBe(1);
    fireEvent.click(btn);
    ep();
    expect(made[0].sweeps).toBe(1);
  });
});
