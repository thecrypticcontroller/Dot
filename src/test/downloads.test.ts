import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DISCLOSURE, downloads, toCsv, toReportHtml } from '../lib/sampleExport';
import { companies, sources } from '../data/research';
import { isValidContactEmail } from '../lib/validateEmail';

const file = (p: string) => resolve(__dirname, '../../public', p.replace(/^\//, ''));

describe('downloadable sample files', () => {
  it('CSV on disk matches the verified data (run `npm run samples` if this fails)', () => {
    expect(readFileSync(file(downloads.csv), 'utf8')).toBe(toCsv());
  });

  it('HTML report on disk matches the verified data', () => {
    expect(readFileSync(file(downloads.html), 'utf8')).toBe(toReportHtml());
  });

  it('PDF report exists', () => {
    expect(existsSync(file(downloads.pdf))).toBe(true);
  });

  it('labels every CSV row and the report as a demonstration', () => {
    const lines = toCsv().trim().split('\r\n').slice(1);
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(l.startsWith(DISCLOSURE)).toBe(true);
    expect(toReportHtml()).toContain(DISCLOSURE);
  });

  it('includes every fact value and every source URL', () => {
    const csv = toCsv();
    const html = toReportHtml();
    for (const c of companies) for (const f of c.facts) expect(csv).toContain(f.value.replace(/"/g, '""'));
    for (const s of sources) {
      expect(csv).toContain(s.url);
      expect(html).toContain(s.url);
    }
  });
});

describe('isValidContactEmail', () => {
  it.each([
    ['studio@example.com', true],
    ['  studio@example.co.uk ', true],
    ['', false],
    [undefined, false],
    ['no-at-sign.com', false],
    ['a@b', false],
    ['two words@example.com', false],
  ])('%s -> %s', (v, ok) => expect(isValidContactEmail(v)).toBe(ok));
});
