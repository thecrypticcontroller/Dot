import { useState, type ReactNode } from 'react';
import { Section } from './Section';
import { ArrowIcon, CheckIcon, DocIcon, FlowIcon, SearchIcon } from './Icons';
import { useTilt } from '../useTilt';
import { mailto, pilot } from '../config';
import { eyebrow } from '../episodes';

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
  outcome: string;
  need: string;
  /** Price approved by the studio owner for publication. Unapproved prices never ship in production. */
  approved: boolean;
  note?: string;
  /** What a buyer can check today. Only the pilot has a public sample; the rest say so plainly. */
  proof: string;
}

// Unapproved prices are getters so production builds (flag unset) contain no proposed figures at all.
const offers: Offer[] = [
  {
    icon: <SearchIcon />,
    tag: 'Lead offer',
    title: 'Account Research Pilot',
    time: pilot.time,
    price: pilot.price,
    cadence: 'one-off pilot',
    summary: 'Five target accounts researched from public sources, each with evidence links, a recent trigger and an outreach angle.',
    includes: ['One brief per account, every fact cited and dated', 'Likely buyer role and why now', 'Spreadsheet export for your CRM'],
    for: 'Agencies and B2B teams preparing pitches or outreach',
    outcome: 'Five pitch-ready account briefs.',
    need: 'I need better prospects to pitch',
    approved: true,
    proof: 'Open the five-company sample below: same format you get.',
    note: pilot.freeSample?.approved ? `${pilot.freeSample.text}.` : undefined,
  },
  {
    icon: <FlowIcon />,
    tag: 'Sprint',
    title: 'Company Brain Sprint',
    time: '1 week',
    get price() {
      return import.meta.env.VITE_SHOW_PROPOSED_PRICES === 'true' ? '£750' : '';
    },
    cadence: 'one week',
    summary: 'We read your SOPs, docs and FAQs (read-only access) and turn them into a knowledge map your team and your assistant tools can actually use.',
    includes: ['Structured knowledge map of how you work', 'Skills file for Claude or a similar assistant', 'Three ready-to-use workflow prompts'],
    for: '5 to 30 person agencies and service firms',
    outcome: 'Your know-how, written down and usable.',
    need: "Our team's know-how is scattered",
    approved: false,
    proof: 'New offer: no finished example to show yet. We scope it with you first.',
    note: 'Runs on your own assistant subscription (Claude or similar). NDA on request; we keep no copies of your data.',
  },
  {
    icon: <DocIcon />,
    tag: 'Monthly',
    title: 'Regulatory Change Watch',
    time: 'Weekly',
    get price() {
      return import.meta.env.VITE_SHOW_PROPOSED_PRICES === 'true' ? '£400' : '';
    },
    cadence: 'per month',
    summary: 'A weekly digest for one jurisdiction and one topic, every item linked to the primary source.',
    includes: ['Weekly change digest', 'Questions to raise with your counsel', 'Archive of every item and source'],
    for: 'Compliance leads at fintech and SaaS firms, and compliance consultancies',
    outcome: 'No missed rule changes.',
    need: 'Rules keep changing on us',
    approved: false,
    proof: 'New offer: no finished example to show yet. We scope it with you first.',
    note: 'Research, not legal advice.',
  },
  {
    icon: <FlowIcon />,
    tag: 'Monthly',
    title: 'API Change Watch',
    time: 'Weekly',
    get price() {
      return import.meta.env.VITE_SHOW_PROPOSED_PRICES === 'true' ? '£150' : '';
    },
    cadence: 'per month',
    summary: 'We track the changelogs and status pages of the 10 to 15 APIs your product depends on.',
    includes: ['Weekly breaking-change and deprecation report', 'Affected-endpoint notes', 'Early warning on sunset dates'],
    for: 'Dev shops and product teams with many integrations',
    outcome: 'No surprise API breakages.',
    need: 'Third-party APIs keep breaking',
    approved: false,
    proof: 'New offer: no finished example to show yet. We scope it with you first.',
  },
];

/** Proposed prices show only in review builds (VITE_SHOW_PROPOSED_PRICES=true), always labelled. */
const showProposed = () => import.meta.env.VITE_SHOW_PROPOSED_PRICES === 'true';
const priceVisible = (o: Offer) => o.approved || showProposed();
const priceText = (o: Offer) => (priceVisible(o) ? `${o.price} ${o.cadence}` : 'quoted after scoping');

function OfferCard({ o, n, picked }: { o: Offer; n: number; picked: boolean }) {
  const ref = useTilt<HTMLElement>(7);
  return (
    <article ref={ref} className={`tilt card group relative flex flex-col overflow-hidden p-7${n === 1 ? ' offer-featured' : ''}${picked ? ' offer-picked' : ''}`} aria-label={o.title}>
      {n === 1 && <span className="offer-ribbon">Start here</span>}
      <div aria-hidden="true" className="tilt-shine" />
      <div className="tilt-inner flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-cyan-glow">{o.icon}</span>
          <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-soft">
            {o.tag}
          </span>
        </div>
        <p className="mission-no mt-5">Service {String(n).padStart(2, '0')}</p>
        <h3 className="mt-1 text-xl sm:text-2xl">{o.title}</h3>
        {priceVisible(o) ? (
          <p className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="text-3xl font-semibold text-white" data-count={o.price.replace(/\D/g, '')} data-prefix="£">{o.price}</span>
            <span className="text-sm text-slate-400">{o.cadence}</span>
            {!o.approved && <span className="price-proposed">Proposed · pending approval</span>}
          </p>
        ) : (
          <p className="mt-2 text-lg font-semibold text-white">Quoted after scoping</p>
        )}
        <p className="offer-outcome mt-3">{o.outcome}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{o.summary}</p>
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
        <p className="offer-proof mt-2 text-xs text-slate-400">{o.proof}</p>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="mission-chip">⏱ {o.time}</span>
          <a href={mailto(`Offer: ${o.title}`, `Hello,\n\nWe are interested in the ${o.title}.\n\nCompany:\nWhat we need:\n\nThanks,`)} className="mission-go">
            Request this service ▸
          </a>
        </div>
      </div>
    </article>
  );
}

export function Services() {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <Section
      id="services"
      eyebrow={eyebrow('services', 'Offers')}
      title="One offer with a public sample. Three newer ones."
      intro="We do the research with our own tools and sell you the checked result. Each offer has a fixed scope, agreed in writing before work starts."
    >
      <div className="finder card">
        <p className="label-sm">Choose your storyline</p>
        <p className="mt-1 text-sm text-slate-400">What is slowing you down? Pick one and we will point you to the right service.</p>
        <div className="finder-opts" role="group" aria-label="Find the right service">
          {offers.map((o, i) => (
            <button key={o.need} type="button" aria-pressed={pick === i} className="finder-opt" onClick={() => setPick(i)}>
              {o.need}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="finder-out">
          {pick !== null && (
            <>
              Best fit: <strong>{offers[pick].title}</strong>, {priceText(offers[pick])}. {offers[pick].outcome}{' '}
              <a href={mailto(`Offer: ${offers[pick].title}`, `Hello,\n\nWe are interested in the ${offers[pick].title}.\n\nCompany:\nWhat we need:\n\nThanks,`)}>Request this service ▸</a>
            </>
          )}
        </p>
      </div>
      <div data-rail className="rail mt-8">
        <div className="offers-grid grid gap-5 md:grid-cols-2" style={{ perspective: '1200px' }}>
          {offers.map((o, i) => (
            <OfferCard key={o.title} o={o} n={i + 1} picked={pick === i} />
          ))}
        </div>
      </div>
      <div className="compare card mt-8" role="region" aria-label="Compare offers">
        <table>
          <caption className="label-sm">Compare at a glance</caption>
          <thead>
            <tr><th scope="col">Offer</th><th scope="col">Price</th><th scope="col">Time</th><th scope="col">You get</th></tr>
          </thead>
          <tbody>
            {offers.map((o) => (
              <tr key={o.title}>
                <th scope="row">{o.title}</th>
                <td>{priceVisible(o) ? <>{o.price} <span>{o.cadence}{o.approved ? '' : ' · proposed'}</span></> : 'Quoted after scoping'}</td>
                <td>{o.time}</td>
                <td>{o.outcome}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {showProposed()
            ? 'Review build: prices marked proposed are under review and are not offered yet. Pilot price in GBP.'
            : 'Pilot price in GBP. Other services are quoted after a short scoping exchange.'}{' '}
          Also scoped on request: RFQ &amp; BidOps automation and custom workflow automation.
        </p>
        <a href="#sample-work" className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-accent-soft hover:text-white">
          See the research sample <ArrowIcon />
        </a>
      </div>
    </Section>
  );
}
