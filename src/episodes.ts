/**
 * The one canonical definition of the TCC story: seven episodes, the page sections each owns,
 * and how the shared WebGL world looks and frames the core in that episode.
 * ChapterNav, the WebGL world, the title card, the sound and the section eyebrows all read this.
 */

type RGB = readonly [number, number, number];
type XYZ = readonly [number, number, number];

/** Core morph shapes already built into the world shader. */
export const SHAPE = { sphere: 0, cube: 1, burst: 2, diamond: 3, blob: 4 } as const;

export interface Episode {
  /** Stable id, e.g. "ep04". */
  id: string;
  title: string;
  /** Page sections that belong to this episode, in page order; the first one is the anchor. */
  sections: readonly string[];
  /** Background (clear colour) as hex. */
  sky: string;
  /** Particle field colour pair (start → end of the per-particle ramp). */
  particles: readonly [RGB, RGB];
  /** Filament shell colour pair (along each filament). */
  shell: readonly [RGB, RGB];
  /** Core rim light colour. */
  rim: RGB;
  /** Horizon haze colour and its strength (0–1). */
  haze: RGB;
  atmosphere: number;
  /** Existing core morph shape (SHAPE.*). */
  shape: number;
  /** How bright/large the core is (0 hides it, 1 full). Low where cards sit over it. */
  coreDim: number;
  /** Camera station and where the core sits, per layout. */
  desktop: { camera: XYZ; core: XYZ };
  mobile: { camera: XYZ; core: XYZ };
}

export const episodes: readonly Episode[] = [
  {
    id: 'ep01', title: 'The awakening', sections: ['top'],
    sky: '#050b18', particles: [[0.3, 0.85, 1], [0.65, 0.5, 1]], shell: [[0.22, 0.84, 1], [0.93, 0.36, 0.98]],
    rim: [0.22, 0.84, 1], haze: [0.05, 0.15, 0.35], atmosphere: 0.55, shape: SHAPE.sphere, coreDim: 1,
    desktop: { camera: [0, 0.2, 7.5], core: [2.9, -0.3, -1.5] }, mobile: { camera: [0, 0.4, 8.5], core: [1.7, 2.1, -1.5] },
  },
  {
    id: 'ep02', title: 'Every account leaves a trail', sections: ['flythrough'],
    sky: '#031512', particles: [[0.2, 1, 0.8], [0.6, 1, 0.35]], shell: [[0.2, 1, 0.75], [0.55, 1, 0.3]],
    rim: [0.3, 1, 0.8], haze: [0.02, 0.26, 0.18], atmosphere: 0.6, shape: SHAPE.burst, coreDim: 0.9,
    desktop: { camera: [-3.2, 1.2, 5.2], core: [-2.2, 0, 0] }, mobile: { camera: [-1.4, 1.6, 7.4], core: [-1.6, 2.3, -1.5] },
  },
  {
    id: 'ep03', title: 'The transformation', sections: ['story'],
    sky: '#0e0620', particles: [[0.95, 0.4, 0.95], [0.55, 0.35, 1]], shell: [[1, 0.45, 0.8], [0.6, 0.35, 1]],
    rim: [0.9, 0.45, 1], haze: [0.26, 0.05, 0.3], atmosphere: 0.65, shape: SHAPE.cube, coreDim: 0.85,
    desktop: { camera: [0, 3.8, 4.2], core: [0, -0.4, 0] }, mobile: { camera: [0, 3.2, 6.6], core: [0, 2.7, -1.2] },
  },
  {
    id: 'ep04', title: 'Intelligence in action', sections: ['services', 'sample-work'],
    sky: '#030a22', particles: [[0.75, 0.92, 1], [0.25, 0.5, 1]], shell: [[0.9, 0.97, 1], [0.2, 0.8, 1]],
    rim: [0.6, 0.85, 1], haze: [0.04, 0.1, 0.4], atmosphere: 0.6, shape: SHAPE.diamond, coreDim: 0.26,
    desktop: { camera: [3.6, 0.4, 4.6], core: [3.2, 0.6, -2.5] }, mobile: { camera: [1.6, 0.8, 7], core: [1.6, 2.2, -2] },
  },
  {
    id: 'ep05', title: 'Proof of engineering', sections: ['technical-proof'],
    sky: '#0b0b0f', particles: [[1, 0.7, 0.25], [0.3, 0.85, 1]], shell: [[1, 0.65, 0.2], [0.25, 0.85, 1]],
    rim: [1, 0.7, 0.3], haze: [0.26, 0.14, 0.02], atmosphere: 0.6, shape: SHAPE.blob, coreDim: 0.26,
    desktop: { camera: [1.2, -2.2, 5.4], core: [-3.4, 0.4, -2.5] }, mobile: { camera: [0.6, -1.4, 7.6], core: [-1.6, 2, -2] },
  },
  {
    id: 'ep06', title: 'Built with confidence', sections: ['pilot', 'how-we-work', 'faq'],
    sky: '#150a14', particles: [[1, 0.8, 0.35], [1, 0.45, 0.6]], shell: [[1, 0.78, 0.35], [1, 0.4, 0.6]],
    rim: [1, 0.6, 0.45], haze: [0.3, 0.1, 0.12], atmosphere: 0.6, shape: SHAPE.burst, coreDim: 0.24,
    desktop: { camera: [-2.4, 0.6, 6.4], core: [4.2, 0.8, -3.5] }, mobile: { camera: [-1.2, 0.8, 8], core: [1.4, 2.4, -2.5] },
  },
  {
    id: 'ep07', title: 'The next chapter', sections: ['contact'],
    sky: '#0a0f22', particles: [[1, 0.95, 0.85], [0.4, 0.9, 1]], shell: [[1, 0.85, 0.45], [0.3, 0.85, 1]],
    rim: [0.9, 0.9, 1], haze: [0.25, 0.18, 0.1], atmosphere: 0.65, shape: SHAPE.sphere, coreDim: 0,
    desktop: { camera: [0, 0.2, 8.5], core: [5.2, 1.4, -5] }, mobile: { camera: [0, 0.6, 9.4], core: [0, 2.3, -2] },
  },
];

export const epNo = (i: number) => `EP${String(i + 1).padStart(2, '0')}`;

/** Section id → episode index, built from the config (no second list to keep in sync). */
export const sectionEpisode: Readonly<Record<string, number>> = Object.fromEntries(
  episodes.flatMap((e, i) => e.sections.map((s) => [s, i] as const)),
);

/** Eyebrow text for a section: "EP04 · Intelligence in action · Offers". */
export function eyebrow(section: string, suffix?: string): string {
  const i = sectionEpisode[section] ?? 0;
  return [epNo(i), episodes[i].title, suffix].filter(Boolean).join(' · ');
}

/** Fired on window only when the active episode changes. */
export const EPISODE_EVENT = 'tcc:episode';
export type EpisodeDetail = { id: string; title: string; index: number };

export function onEpisode(fn: (index: number, detail: EpisodeDetail) => void): () => void {
  const h = (e: Event) => {
    const d = (e as CustomEvent<EpisodeDetail>).detail;
    if (d && typeof d.index === 'number') fn(d.index, d);
  };
  window.addEventListener(EPISODE_EVENT, h);
  return () => window.removeEventListener(EPISODE_EVENT, h);
}

let last = -1;
/** The episode on screen now (for listeners that mount late, like the WebGL world). */
export const currentEpisode = () => Math.max(0, last);

/** Dispatches tcc:episode, but only when the episode actually changes. Returns true if sent. */
export function broadcastEpisode(index: number): boolean {
  if (index === last || !episodes[index]) return false;
  last = index;
  const { id, title } = episodes[index];
  window.dispatchEvent(new CustomEvent<EpisodeDetail>(EPISODE_EVENT, { detail: { id, title, index } }));
  return true;
}

/** Test helper: forget the last broadcast episode. */
export function resetEpisodeState() {
  last = -1;
}

/**
 * Camera, core position, morph pair and core brightness at a fractional episode position
 * (0 = EP01, 6 = EP07). The world eases this position toward the active episode, so the camera
 * travels through the stations in between instead of cutting.
 */
export function stationAt(pos: number, mobile: boolean) {
  const p = Math.min(episodes.length - 1, Math.max(0, pos));
  const i0 = Math.floor(p);
  const i1 = Math.min(episodes.length - 1, i0 + 1);
  const f = p - i0;
  const a = episodes[i0], b = episodes[i1];
  const la = mobile ? a.mobile : a.desktop, lb = mobile ? b.mobile : b.desktop;
  const mix = (x: XYZ, y: XYZ) => [0, 1, 2].map((k) => x[k] + (y[k] - x[k]) * f) as [number, number, number];
  return {
    i0, i1, f,
    core: mix(la.core, lb.core),
    shapeA: a.shape, shapeB: b.shape,
    dim: a.coreDim + (b.coreDim - a.coreDim) * f,
  };
}
