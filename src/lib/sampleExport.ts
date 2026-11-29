/**
 * Builds the downloadable sample files (CSV spreadsheet + printable HTML report)
 * directly from src/data/research.ts, so downloads can never drift from the
 * cited, verified data shown on the site. Tests assert the files in
 * public/downloads match this output byte for byte.
 */
import { VERIFIED_ON, companies, labelText, sources, type Source } from '../data/research';

export const DISCLOSURE = 'Demonstration — Not Client Work';
export const DISCLOSURE_LONG =
  'Nobody commissioned this research and none of these companies is a client. It exists only to show method and output format. ' +
  `Figures were checked against public sources on ${VERIFIED_ON} and may have changed since.`;

export const downloads = {
  csv: '/downloads/cryptic-controller-research-sample.csv',
  html: '/downloads/cryptic-controller-research-sample.html',
  pdf: '/downloads/cryptic-controller-research-sample.pdf',
} as const;

const srcNum = (id?: string) => (id ? sources.findIndex((s) => s.id === id) + 1 : 0);
const srcOf = (id?: string): Source | undefined => sources.find((s) => s.id === id);

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Strip the "[source-id]" markers used on-site and replace with "[n]". */
function plainCitations(text: string): string {
  return text.replace(/\[([a-z0-9-]+)\]/g, (m, id: string) => (srcNum(id) > 0 ? `[${srcNum(id)}]` : m));
}

export function toCsv(): string {
  const header = [
    'disclosure', 'company', 'market', 'listing', 'sector', 'row_type', 'field', 'value',
    'confidence_label', 'source_no', 'source_title', 'source_publisher', 'source_url', 'source_published', 'accessed',
  ];
  const rows: (string | number)[][] = [header];
  for (const c of companies) {
    const base = [DISCLOSURE, c.name, c.market, c.listing, c.sector];
    for (const f of c.facts) {
      const s = srcOf(f.sourceId);
      rows.push([...base, 'fact', f.label, f.value, labelText[f.tag], srcNum(f.sourceId) || '', s?.title ?? '', s?.publisher ?? '', s?.url ?? '', s?.published ?? '', s?.accessed ?? '']);
    }
    for (const u of c.uncertainties) {
      rows.push([...base, 'uncertainty', `Uncertainty (${u.severity})`, plainCitations(u.note), '', '', '', '', '', '', VERIFIED_ON]);
    }
    rows.push([...base, 'analyst_note', 'Research angle', c.researchAngle, labelText['analyst-note'], '', '', '', '', '', VERIFIED_ON]);
  }
  // Full source list, so sources cited only inside notes are listed too.
  sources.forEach((s, i) => {
    rows.push([DISCLOSURE, '', '', '', '', 'source', `Source [${i + 1}]`, s.title, '', i + 1, s.title, s.publisher, s.url, s.published ?? '', s.accessed]);
  });
  // BOM so Excel opens £ and em dashes correctly.
  return '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function toReportHtml(): string {
  const companySections = companies
    .map(
      (c) => `
  <section class="co">
    <h2>${esc(c.name)} <span class="meta">${esc(c.market)} · ${esc(c.listing)} · ${esc(c.sector)}</span></h2>
    <table>
      <thead><tr><th>Field</th><th>Value</th><th>Confidence</th></tr></thead>
      <tbody>
${c.facts
  .map(
    (f) =>
      `        <tr><td>${esc(f.label)}</td><td>${esc(f.value)}${f.sourceId ? ` <sup>[${srcNum(f.sourceId)}]</sup>` : ''}</td><td>${esc(labelText[f.tag])}</td></tr>`,
  )
  .join('\n')}
      </tbody>
    </table>
    <h3>Uncertainty &amp; caveats</h3>
    <ul>
${c.uncertainties.map((u) => `      <li><b>${u.severity}</b> — ${esc(plainCitations(u.note))}</li>`).join('\n')}
    </ul>
    <p class="note"><b>Research angle (${esc(labelText['analyst-note'])}):</b> ${esc(c.researchAngle)}</p>
  </section>`,
    )
    .join('\n');

  const sourceList = sources
    .map(
      (s, i) =>
        `    <li value="${i + 1}">${esc(s.title)} — ${esc(s.publisher)}${s.published ? `, published ${s.published}` : ''}, accessed ${s.accessed}.<br><a href="${esc(s.url)}">${esc(s.url)}</a></li>`,
    )
    .join('\n');

  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>B2B Account Research Sample — The Cryptic Controller (${DISCLOSURE})</title>
<style>
  @page { size: A4; margin: 16mm 14mm; }
  body { font: 10.5pt/1.5 -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0f172a; max-width: 52rem; margin: 2rem auto; padding: 0 1rem; }
  h1 { font-size: 20pt; margin: 0 0 .25rem; } h2 { font-size: 13pt; margin: 0 0 .5rem; border-bottom: 2px solid #2f6bdf; padding-bottom: .25rem; }
  h3 { font-size: 10.5pt; margin: .75rem 0 .25rem; } .meta { font-weight: 400; font-size: 9pt; color: #475569; }
  .banner { border: 2px solid #b45309; background: #fffbeb; padding: .6rem .8rem; border-radius: 6px; margin: 1rem 0; }
  .banner b { color: #92400e; text-transform: uppercase; letter-spacing: .04em; }
  table { width: 100%; border-collapse: collapse; font-size: 9.5pt; } th, td { text-align: left; vertical-align: top; padding: .3rem .4rem; border-bottom: 1px solid #e2e8f0; }
  th { background: #f1f5f9; } td:first-child { width: 28%; color: #334155; } td:last-child { width: 24%; color: #475569; font-size: 8.5pt; }
  .co { margin: 1.4rem 0; break-inside: avoid; } .note { background: #f8fafc; border-left: 3px solid #b45309; padding: .4rem .6rem; }
  ol { font-size: 8.5pt; } a { color: #1d4ed8; word-break: break-all; } footer { margin-top: 2rem; font-size: 8.5pt; color: #64748b; }
  .legend li { font-size: 9pt; }
</style>
</head>
<body>
  <p class="meta">The Cryptic Controller · AI Automation &amp; B2B Research Studio</p>
  <h1>B2B Account Research — Five-Company Sample</h1>
  <div class="banner"><b>${DISCLOSURE}</b><br>${esc(DISCLOSURE_LONG)}</div>
  <h3>How to read this</h3>
  <ul class="legend">
    <li><b>${esc(labelText['verified-primary'])}</b>: taken from the company's own release or filing.</li>
    <li><b>${esc(labelText['verified-secondary'])}</b>: the company's regulatory announcement, read via a public mirror.</li>
    <li><b>${esc(labelText.computed)}</b>: our arithmetic on cited figures.</li>
    <li><b>${esc(labelText['analyst-note'])}</b>: our interpretation, not a claim made by any source.</li>
  </ul>
${companySections}
  <section>
    <h2>Sources</h2>
    <ol>
${sourceList}
    </ol>
  </section>
  <footer>Verification date: ${VERIFIED_ON}. Company names are used for illustration only and imply no relationship. ${DISCLOSURE}.</footer>
</body>
</html>
`;
}
