/**
 * Heavy WebGL set-up waits until the brand intro has finished, so shader compiles
 * never stall the intro on slower laptops. Resolves at once when no intro plays.
 */
let done = false;
const waiters: (() => void)[] = [];

export function markIntroDone() {
  if (done) return;
  done = true;
  waiters.splice(0).forEach((f) => f());
}

export function afterIntro(fn: () => void): () => void {
  if (done) {
    fn();
    return () => {};
  }
  let live = true;
  waiters.push(() => live && fn());
  // Safety net: never hold the 3D back for long, even if the intro is interrupted oddly.
  const t = window.setTimeout(markIntroDone, 4500);
  return () => {
    live = false;
    window.clearTimeout(t);
  };
}

export const isIntroDone = () => done;
/** Test helper. */
export function resetIntroGate() {
  done = false;
  waiters.length = 0;
}
