/**
 * Regenerate the downloadable sample files from src/data/research.ts.
 *   npm run samples        -> CSV + HTML (+ PDF when Playwright/Chromium is available)
 * The PDF is printed from the generated HTML, so its content is the same.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { downloads, toCsv, toReportHtml } from '../src/lib/sampleExport';

type PlaywrightLike = {
  chromium: {
    launch(): Promise<{
      newPage(): Promise<{ goto(url: string): Promise<unknown>; pdf(o: { path: string; format: string; printBackground: boolean }): Promise<unknown> }>;
      close(): Promise<void>;
    }>;
  };
};

const pub = (p: string) => resolve('public', p.replace(/^\//, ''));
mkdirSync(pub('/downloads'), { recursive: true });
writeFileSync(pub(downloads.csv), toCsv(), 'utf8');
writeFileSync(pub(downloads.html), toReportHtml(), 'utf8');
console.log('wrote', downloads.csv, downloads.html);

try {
  // Playwright is optional and not a project dependency; resolve it however Node can.
  const { chromium } = createRequire(import.meta.url)('playwright') as PlaywrightLike;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pathToFileURL(pub(downloads.html)).href);
  await page.pdf({ path: pub(downloads.pdf), format: 'A4', printBackground: true });
  await browser.close();
  console.log('wrote', downloads.pdf);
} catch (err) {
  console.warn('PDF skipped (Playwright/Chromium not available):', (err as Error).message);
}
