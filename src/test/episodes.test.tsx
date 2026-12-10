import { act, render } from '@testing-library/react';
import { EpisodeCard } from '../components/EpisodeCard';
import { broadcastEpisode, currentEpisode, epNo, episodes } from '../episodes';

describe('episodes', () => {
  it('has seven episodes in story order', () => {
    expect(episodes.map((e) => e.title)).toEqual([
      'The awakening',
      'Every account leaves a trail',
      'The transformation',
      'Intelligence in action',
      'Proof of engineering',
      'Built with confidence',
      'The next chapter',
    ]);
    expect(epNo(3)).toBe('EP04');
  });

  it('shows a title card once per episode, then clears it', () => {
    vi.useFakeTimers();
    const { container } = render(<EpisodeCard />);
    act(() => broadcastEpisode(0));
    expect(container.querySelector('.ep-card')).toBeNull(); // EP01 belongs to the opening
    act(() => broadcastEpisode(3));
    expect(container.querySelector('.ep-card')).toHaveTextContent('EP04Intelligence in action');
    expect(container.querySelector('.ep-card')).toHaveAttribute('aria-hidden', 'true');
    act(() => { vi.advanceTimersByTime(1400); });
    expect(container.querySelector('.ep-card')).toBeNull();
    act(() => broadcastEpisode(3));
    expect(container.querySelector('.ep-card')).toBeNull(); // already seen
    expect(currentEpisode()).toBe(3);
    vi.useRealTimers();
  });
});
