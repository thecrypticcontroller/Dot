let cached: boolean | undefined;

/** True only when a WebGL context can actually be created (not just when the API exists). Probed once. */
export function hasWebGL(): boolean {
  if (cached !== undefined) return cached;
  if (typeof WebGLRenderingContext === 'undefined') return (cached = false);
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // free the probe context right away
    cached = !!gl;
  } catch {
    cached = false;
  }
  return cached;
}
