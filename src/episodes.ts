/** The seven episodes of the TCC story. Section ids map each page section to its episode. */
export const episodes = [
  { id: 'top', title: 'The awakening' },
  { id: 'flythrough', title: 'Every account leaves a trail' },
  { id: 'story', title: 'The transformation' },
  { id: 'services', title: 'Intelligence in action' },
  { id: 'technical-proof', title: 'Proof of engineering' },
  { id: 'pilot', title: 'Built with confidence' },
  { id: 'contact', title: 'The next chapter' },
] as const;

/** Sections that belong to an episode without starting it. */
export const episodeExtras: Record<string, number> = { 'sample-work': 3, 'how-we-work': 5, faq: 5 };

export const epNo = (i: number) => `EP${String(i + 1).padStart(2, '0')}`;

/** Fired on window whenever the episode in the middle of the screen changes. */
export const EPISODE_EVENT = 'tcc:episode';
export type EpisodeDetail = { index: number };

export function onEpisode(fn: (index: number) => void): () => void {
  const h = (e: Event) => fn((e as CustomEvent<EpisodeDetail>).detail.index);
  window.addEventListener(EPISODE_EVENT, h);
  return () => window.removeEventListener(EPISODE_EVENT, h);
}

let last = 0;
/** The episode on screen now (for listeners that mount late, like the WebGL world). */
export const currentEpisode = () => last;
export function broadcastEpisode(index: number) {
  last = index;
  window.dispatchEvent(new CustomEvent<EpisodeDetail>(EPISODE_EVENT, { detail: { index } }));
}
