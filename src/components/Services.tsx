import type { ReactNode } from 'react';
import { Section } from './Section';
import { ArrowIcon, CheckIcon, DocIcon, FlowIcon, SearchIcon } from './Icons';
import { useTilt } from '../useTilt';
import { mailto } from '../config';

interface Offer {
  icon: ReactNode;
  tag: string;
  title: string;
  price: string;
  cadence: string;
  time: string;
  summary: string;
  includes: string[];
  for: string;
  note?: string;
}

const offers: Offer[] = [
  {
    icon: <SearchIcon />,
    tag: 'Lead offer',
    title: 'Account Research Pilot',
    time: '5 working days',
    price: '£300',
    cadence: 'one-off pilot',
    summary: 'Five target accounts researched from public sources, each with evidence links, a recent trigger and an outreach angle.',
    includes: ['One brief per account, every fact cited and dated', 'Likely buyer role and why now', 'Spreadsheet export for your CRM'],
    for: 'Agencies and B2B teams preparing pitches or outreach',
  },
  {
    icon: <FlowIcon />,
    tag: 'Sprint',
    title: 'Company Brain Sprint',
    time: '1 week',
    price: '£750',
    cadence: 'one week',
    summary: 'We read your SOPs, docs and FAQs (read-only access) and turn them into a knowledge map your AI tools can actually use.',
    includes: ['Structured knowledge map of how you work', 'Skills file for Claude or your agent tool', 'Three working automation prompts'],
    for: '5 to 30 person agencies and service firms',
    note: 'Runs on your own AI subscription. NDA on request; we keep no copies of your data.',
  },
  {
    icon: <DocIcon />,
    tag: 'Monthly',
    title: 'Regulatory Change Watch',
    time: 'Weekly',
    price: '£400',
    cadence: 'per month',
    summary: 'A weekly digest for one jurisdiction and one topic, every item linked to the primary source.',
    includes: ['Weekly change digest', 'Questions to raise with your counsel', 'Archive of every item and source'],
    for: 'Compliance leads at fintech and SaaS firms, and compliance consultancies',
    note: 'Research, not legal advice.',
  },
  {
    icon: <FlowIcon />,
    tag: 'Monthly',
    title: 'API Change Watch',
    time: 'Weekly',
    price: '£150',
    cadence: 'per month',
    summary: 'We track the changelogs and status pages of the 10 to 15 APIs your product depends on.',
    includes: ['Weekly breaking-change and deprecation report', 'Affected-endpoint notes', 'Early warning on sunset dates'],
    for: 'Dev shops and product teams with many integrations',
  },
];

function OfferCard({ o, n }: { o: Offer; n: number }) {
  const ref = useTilt<HTMLElement>(7);
  return (
    <article ref={ref} className="tilt card group relative flex flex-col overflow-hidden p-7" aria-label={o.title}>
      <div aria-hidden="true" className="tilt-shine" />
      <div className="tilt-inner flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-cyan-glow">{o.icon}</span>
          <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-soft">
            {o.tag}
          </span>
        </div>
        <p className="mission-no mt-5">Mission {String(n).padStart(2, '0')}</p>
        <h3 className="mt-1 text-xl sm:text-2xl">{o.title}</h3>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-semibold text-white" data-count={o.price.replace(/\D/g, '')} data-prefix="£">{o.price}</span>
          <span className="text-sm text-slate-400">{o.cadence}</span>
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">{o.summary}</p>
        <ul className="mt-5 space-y-2 text-sm text-slate-300">
          {o.includes.map((d) => (
            <li key={d} className="flex gap-2.5">
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-cyan-glow" />
              {d}
            </li>
          ))}
        </ul>
        <p className="mt-auto pt-6 text-sm text-slate-500"><span className="text-slate-300">For:</span> {o.for}.</p>
        {o.note && <p className="mt-2 text-xs text-slate-500">{o.note}</p>}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="mission-chip">⏱ {o.time}</span>
          <a href={mailto(`Offer: ${o.title}`, `Hello,\n\nWe are interested in the ${o.title}.\n\nCompany:\nWhat we need:\n\nThanks,`)} className="mission-go">
            Start mission ▸
          </a>
        </div>
      </div>
    </article>
  );
}

export function Services() {
  return (
    <Section
      id="services"
      eyebrow="Offers · Mission select"
      title="Four ways to start. Finished work, not software."
      intro="We use our own AI research stack and sell you the checked output. Each offer has a fixed scope, agreed in writing before work starts."
    >
      <div data-rail className="rail">
        <div className="offers-grid grid gap-5 md:grid-cols-2" style={{ perspective: '1200px' }}>
          {offers.map((o) => (
            <OfferCard key={o.title} o={o} n={offers.indexOf(o) + 1} />
          ))}
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Introductory prices in GBP, set against public market rates checked December 2026. Also scoped on request: RFQ &amp; BidOps automation and custom AI workflow automation.
        </p>
        <a href="#sample-work" className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-accent-soft hover:text-white">
          See the research sample <ArrowIcon />
        </a>
      </div>
    </Section>
  );
}
