/** Shared by vite.config.ts (build guard) and the app. Deliberately simple and strict. */
export function isValidContactEmail(value: string | undefined): boolean {
  const v = (value ?? '').trim();
  return /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i.test(v);
}
