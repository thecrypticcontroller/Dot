import type { ReactNode } from 'react';
import { Section } from './Section';
import { ArrowIcon, CheckIcon, DocIcon, FlowIcon, SearchIcon } from './Icons';

interface Service {
  icon: ReactNode;
  title: string;
  summary: string;
  deliverables: string[];
  idealFor: string[];
}

const primary: Service = {
  icon: <SearchIcon />,
  title: 'B2B Account Research',
  summary:
    'Source-linked company profiles, market maps and prospect qualification notes. Each fact carries a citation, a check date and a confidence label, so your team knows what it can quote and what still needs checking.',
  deliverables: [
    'Account briefs: business focus, latest reported figures, recent public changes',
    'Citations with publication and access dates',
    'Confidence labels and explicit uncertainty notes',
    'Analyst notes kept separate from sourced facts',
    'Spreadsheet export ready for your CRM or pitch deck',
  ],
  idealFor: [
    'Agencies preparing new-business pitches',
    'B2B sales and partnership teams qualifying target accounts',
    'Consultancies needing fast, checkable background on a market',
  ],
};

const secondary: Service[] = [
  {
    icon: <DocIcon />,
    title: 'RFQ & BidOps Automation',
    summary: 'Organise tender documents, pull out requirements and track submissions so proposal teams spend time on the answer, not the admin.',
    deliverables: ['Requirement and deadline extraction', 'Draft compliance matrix for human review', 'Document intake and tagging workflow', 'Submission tracker'],
    idealFor: ['Bid managers and proposal teams', 'Suppliers to the public sector'],
  },
  {
    icon: <FlowIcon />,
    title: 'AI Workflow Automation',
    summary: 'Custom AI-assisted workflows, API integrations and document processing, with human review where an output feeds a real decision.',
    deliverables: ['Workflow mapping and scoping', 'Working prototype on your real inputs', 'API and tool integrations', 'Handover notes and runbook'],
    idealFor: ['Operations teams with a repetitive, rules-heavy process'],
  },
];

function List({ items, muted = false }: { items: string[]; muted?: boolean }) {
  return (
    <ul className={`space-y-2 text-sm ${muted ? 'text-slate-400' : 'text-slate-300'}`}>
      {items.map((d) => (
        <li key={d} className="flex gap-2.5">
          <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" />
          {d}
        </li>
      ))}
    </ul>
  );
}

export function Services() {
  return (
    <Section
      id="services"
      eyebrow="Services"
      title="Research first. Automation where it removes real work."
      intro="Account research is our lead service. Automation work is scoped separately, around one workflow and one deliverable at a time."
    >
      <article className="card relative overflow-hidden p-7 sm:p-10">
        <div aria-hidden="true" className="absolute -left-20 -top-20 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent-soft">{primary.icon}</span>
            <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-soft">
              Lead service
            </span>
          </div>
          <h3 className="mt-5 text-2xl sm:text-3xl">{primary.title}</h3>
          <p className="mt-3 max-w-3xl leading-relaxed text-slate-400">{primary.summary}</p>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div>
              <h4 className="label-sm">What you receive</h4>
              <div className="mt-3"><List items={primary.deliverables} /></div>
            </div>
            <div>
              <h4 className="label-sm">Ideal for</h4>
              <div className="mt-3"><List items={primary.idealFor} /></div>
              <a href="#sample-work" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-soft hover:text-white">
                See the five-company sample <ArrowIcon />
              </a>
            </div>
          </div>
        </div>
      </article>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {secondary.map((s) => (
          <article key={s.title} className="card flex flex-col p-7">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-slate-300">{s.icon}</span>
            <h3 className="mt-5 text-xl">{s.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">{s.summary}</p>
            <h4 className="label-sm mt-6">Typical deliverables</h4>
            <div className="mt-3"><List items={s.deliverables} muted /></div>
            <p className="mt-auto pt-6 text-sm text-slate-500"><span className="text-slate-300">Ideal for:</span> {s.idealFor.join('; ')}.</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
