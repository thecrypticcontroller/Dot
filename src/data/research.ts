/**
 * Five-company B2B account research SAMPLE.
 *
 * DEMONSTRATION — NOT CLIENT WORK. These are public companies chosen to show
 * method and output format. Nobody commissioned this research.
 *
 * Every fact must cite a source id from `sources` and carry a label.
 * "analyst-note" items are our own interpretation, never source claims.
 */

export const VERIFIED_ON = '2026-11-29';

export type Label =
  | 'verified-primary' // quoted/derived directly from the company's own filing or release
  | 'verified-secondary' // from a reputable republisher of the primary document (e.g. RNS mirror)
  | 'computed' // arithmetic we did on cited figures
  | 'analyst-note'; // our interpretation or proposal, not a source claim

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  published?: string; // as stated by the source, ISO date; omitted when not captured
  accessed: string; // ISO date we last checked it
}

export interface Fact {
  label: string;
  value: string;
  tag: Label;
  sourceId?: string; // required unless tag === 'analyst-note'
}

export interface Uncertainty {
  note: string;
  severity: 'low' | 'medium';
}

export interface CompanyProfile {
  slug: string;
  name: string;
  market: 'UK' | 'US';
  listing: string;
  sector: string;
  facts: Fact[];
  uncertainties: Uncertainty[];
  researchAngle: string; // always rendered as an analyst note
}

export const sources: Source[] = [
  {
    id: 'sage-fy26',
    title: 'Results for the year ended 30 September 2026',
    publisher: 'Investegate (RNS) — The Sage Group plc',
    url: 'https://www.investegate.co.uk/announcement/rns/sage-group--sge/results-for-the-year-ended-30-september-2026/9882920',
    published: '2026-11-19',
    accessed: VERIFIED_ON,
  },
  {
    id: 'sage-fy26-ir',
    title: 'Full Year 2026 results',
    publisher: 'Sage Investor Relations',
    url: 'https://www.sage.com/investors/investor-downloads/press-releases/2026/11/full-year-2026-results-19-november-2026/',
    published: '2026-11-19',
    accessed: VERIFIED_ON,
  },
  {
    id: 'sage-fy25',
    title: 'Results for the year ended 30 September 2025',
    publisher: 'Investegate (RNS) — The Sage Group plc',
    url: 'https://www.investegate.co.uk/announcement/rns/sage-group--sge/results-for-the-year-ended-30-september-2025/9242595',
    accessed: VERIFIED_ON,
  },
  {
    id: 'kainos-fy26',
    title: 'Full Year Results — year ended 31 March 2026',
    publisher: 'Investegate (RNS) — Kainos Group plc',
    url: 'https://www.investegate.co.uk/announcement/rns/kainos-group--knos/full-year-results/9571881',
    published: '2026-05-18',
    accessed: VERIFIED_ON,
  },
  {
    id: 'bytes-fy26',
    title: 'Audited results for the year ended 28 February 2026',
    publisher: 'Investegate (RNS) — Bytes Technology Group plc',
    url: 'https://www.investegate.co.uk/announcement/rns/bytes-technology-group--byit/audited-results/9562912',
    published: '2026-05-12',
    accessed: VERIFIED_ON,
  },
  {
    id: 'bytes-ar26',
    title: 'Annual Report 2025/26',
    publisher: 'Bytes Technology Group plc',
    url: 'https://www.bytesplc.com/media/o4cjo1gw/btg-annual-report-2025-26.pdf',
    published: '2026-05-12',
    accessed: VERIFIED_ON,
  },
  {
    id: 'hubspot-fy25',
    title: 'HubSpot Reports Strong Q4 and Full Year 2025 Results',
    publisher: 'HubSpot Investor Relations',
    url: 'https://ir.hubspot.com/news-releases/news-release-details/hubspot-reports-strong-q4-and-full-year-2025-results',
    published: '2026-02-11',
    accessed: VERIFIED_ON,
  },
  {
    id: 'procore-fy25',
    title: 'Procore Announces Fourth Quarter and Full Year 2025 Financial Results',
    publisher: 'Procore Investor Relations',
    url: 'https://investors.procore.com/news/news-details/2026/Procore-Announces-Fourth-Quarter-and-Full-Year-2025-Financial-Results/default.aspx',
    published: '2026-02-12',
    accessed: VERIFIED_ON,
  },
];

export const companies: CompanyProfile[] = [
  {
    slug: 'sage',
    name: 'The Sage Group plc',
    market: 'UK',
    listing: 'LSE: SGE',
    sector: 'SMB accounting & business software',
    facts: [
      { label: 'Fiscal year', value: 'Year ended 30 September 2026', tag: 'verified-secondary', sourceId: 'sage-fy26' },
      { label: 'Underlying total revenue', value: '£2,783m (+11%, organic +10%)', tag: 'verified-secondary', sourceId: 'sage-fy26' },
      { label: 'Annualised recurring revenue', value: '£2,884m (+12%)', tag: 'verified-primary', sourceId: 'sage-fy26-ir' },
      { label: 'Recurring share of revenue', value: '97% of Group revenue', tag: 'verified-secondary', sourceId: 'sage-fy26' },
      { label: 'Named growth products', value: 'Sage Intacct, Sage 50, Sage Accounting (UKIA region)', tag: 'verified-secondary', sourceId: 'sage-fy26' },
    ],
    uncertainties: [
      {
        note: 'FY25 underlying revenue appears as £2,511m in the FY26 release but £2,513m in the FY25 release [sage-fy25]. Likely FX re-translation of the underlying comparative; not separately confirmed.',
        severity: 'low',
      },
    ],
    researchAngle:
      'A subscription-heavy model (97% recurring) suggests buying conversations centre on partner ecosystems and cloud migration of existing customers, not one-off licences.',
  },
  {
    slug: 'kainos',
    name: 'Kainos Group plc',
    market: 'UK',
    listing: 'LSE: KNOS',
    sector: 'Digital services & Workday partner',
    facts: [
      {
        label: 'Self-description',
        value: '“A UK-headquartered IT provider with expertise across three divisions — Digital Services, Workday Services and Workday Products”',
        tag: 'verified-secondary',
        sourceId: 'kainos-fy26',
      },
      { label: 'Fiscal year', value: 'Year ended 31 March 2026', tag: 'verified-secondary', sourceId: 'kainos-fy26' },
      { label: 'Revenue', value: '£431.1m (FY25: £367.2m, +17%)', tag: 'verified-secondary', sourceId: 'kainos-fy26' },
      { label: 'Active customers', value: '1,253 (FY25: 1,094)', tag: 'verified-secondary', sourceId: 'kainos-fy26' },
      { label: 'Staff and contractors', value: '3,475 (FY25: 2,865)', tag: 'verified-secondary', sourceId: 'kainos-fy26' },
    ],
    uncertainties: [
      {
        note: 'Group growth includes a six-month contribution from the Davis Pier acquisition. A group-level organic growth figure was not extracted for this sample.',
        severity: 'medium',
      },
    ],
    researchAngle:
      'Public-sector and Workday work both run on formal procurement; a team like this is a plausible fit for bid-document triage and requirement extraction support.',
  },
  {
    slug: 'bytes',
    name: 'Bytes Technology Group plc',
    market: 'UK',
    listing: 'LSE: BYIT',
    sector: 'Software & IT services reseller',
    facts: [
      { label: 'Fiscal year', value: 'Year ended 28 February 2026', tag: 'verified-secondary', sourceId: 'bytes-fy26' },
      { label: 'Gross invoiced income (APM)', value: '£2,341.0m (+11.5%)', tag: 'verified-secondary', sourceId: 'bytes-fy26' },
      { label: 'Statutory revenue', value: '£220.5m (+1.6%)', tag: 'verified-secondary', sourceId: 'bytes-fy26' },
      { label: 'Operating profit', value: '£62.7m (−5.6%)', tag: 'verified-secondary', sourceId: 'bytes-fy26' },
      {
        label: 'Reported change',
        value: 'New private-sector sales structure implemented; H1 impacted, momentum improving in H2',
        tag: 'verified-secondary',
        sourceId: 'bytes-fy26',
      },
    ],
    uncertainties: [
      {
        note: 'Gross invoiced income is ~10× statutory revenue. Any "company size" comparison depends on which metric is used; we show both.',
        severity: 'medium',
      },
      {
        note: 'The annual report’s auditor section refers to revenue of £220.6m vs £220.5m in the results announcement. Probably rounding; unresolved.',
        severity: 'low',
      },
    ],
    researchAngle:
      'A sales re-organisation is a common trigger for account-mapping and territory research requests.',
  },
  {
    slug: 'hubspot',
    name: 'HubSpot, Inc.',
    market: 'US',
    listing: 'NYSE: HUBS',
    sector: 'CRM & customer platform',
    facts: [
      { label: 'Headquarters (dateline)', value: 'Cambridge, Massachusetts', tag: 'verified-primary', sourceId: 'hubspot-fy25' },
      { label: 'Fiscal year', value: 'Year ended 31 December 2025', tag: 'verified-primary', sourceId: 'hubspot-fy25' },
      { label: 'Total revenue', value: '$3.13bn (+19% as reported, +18% constant currency)', tag: 'verified-primary', sourceId: 'hubspot-fy25' },
      { label: 'Customers', value: '288,706 at 31 Dec 2025 (+16%)', tag: 'verified-primary', sourceId: 'hubspot-fy25' },
      { label: 'Self-description', value: '“The agentic customer platform that helps businesses connect and grow better”', tag: 'verified-primary', sourceId: 'hubspot-fy25' },
    ],
    uncertainties: [
      {
        note: 'FY2026 full-year results were not yet published on the verification date. Newer quarterly figures were seen only on secondary sites and are deliberately excluded.',
        severity: 'medium',
      },
    ],
    researchAngle:
      'Positioning has shifted to “agentic” language; an account brief would check whether partner and agency programmes changed alongside it.',
  },
  {
    slug: 'procore',
    name: 'Procore Technologies, Inc.',
    market: 'US',
    listing: 'NYSE: PCOR',
    sector: 'Construction management software',
    facts: [
      { label: 'Headquarters (dateline)', value: 'Carpinteria, California', tag: 'verified-primary', sourceId: 'procore-fy25' },
      { label: 'Fiscal year', value: 'Year ended 31 December 2025', tag: 'verified-primary', sourceId: 'procore-fy25' },
      { label: 'Revenue', value: '$1,322.5m (FY24: $1,151.7m)', tag: 'verified-primary', sourceId: 'procore-fy25' },
      { label: 'Revenue growth', value: '≈ +14.8% year on year', tag: 'computed', sourceId: 'procore-fy25' },
      { label: 'GAAP net loss / non-GAAP free cash flow', value: '$(100.8)m / $215.1m', tag: 'verified-primary', sourceId: 'procore-fy25' },
    ],
    uncertainties: [
      {
        note: 'Growth percentage is our arithmetic on reported figures, not a company-stated number.',
        severity: 'low',
      },
      {
        note: '“Leading global provider” is the company’s own description and is not independently verified.',
        severity: 'low',
      },
    ],
    researchAngle:
      'Construction customers live in RFQs and subcontractor bids; ecosystem partners around this platform are a natural audience for BidOps tooling.',
  },
];

export const labelText: Record<Label, string> = {
  'verified-primary': 'Verified · primary source',
  'verified-secondary': 'Verified · official filing via mirror',
  computed: 'Computed from cited figures',
  'analyst-note': 'Analyst note · not a source claim',
};

export function sourceById(id: string): Source | undefined {
  return sources.find((s) => s.id === id);
}
