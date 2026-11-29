import type { ReactNode } from 'react';
import { Section } from './Section';
import { DocIcon, FlowIcon, SearchIcon } from './Icons';

interface Service {
  icon: ReactNode;
  title: string;
  summary: string;
  deliverables: string[];
  fit: string;
}

const services: Service[] = [
  {
    icon: <SearchIcon />,
    title: 'B2B Account Research',
    summary: 'Source-linked company profiles, market maps and prospect qualification support your team can act on.',
    deliverables: ['Account briefs with citations and check dates', 'Market and competitor maps', 'Qualification notes against your ICP', 'Spreadsheet or CRM-ready export'],
    fit: 'Sales, partnerships and agency new-business teams.',
  },
  {
    icon: <DocIcon />,
    title: 'RFQ & BidOps Automation',
    summary: 'Organise tender documents, pull out requirements and track submissions so proposal teams spend time on the answer, not the admin.',
    deliverables: ['Requirement and deadline extraction', 'Compliance matrix drafts for human review', 'Document intake and tagging workflow', 'Submission tracker'],
    fit: 'Bid managers, proposal teams and suppliers to the public sector.',
  },
  {
    icon: <FlowIcon />,
    title: 'AI Workflow Automation',
    summary: 'Custom AI-assisted workflows, API integrations and document processing with human review where it matters.',
    deliverables: ['Workflow mapping and scoping', 'Working prototype on your real inputs', 'API / tool integrations', 'Handover notes and runbook'],
    fit: 'Operations teams with a repetitive, rules-heavy process.',
  },
];

export function Services() {
  return (
    <Section
      id="services"
      eyebrow="Services"
      title="Three focused services, each built around a defined deliverable."
      intro="We keep scope narrow on purpose. A clear output is easier to check, easier to trust and easier to build on."
    >
      <div className="grid gap-5 md:grid-cols-3">
        {services.map((s) => (
          <article key={s.title} className="card flex flex-col p-7 transition hover:border-accent/30">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent-soft">{s.icon}</span>
            <h3 className="mt-5 text-xl">{s.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">{s.summary}</p>
            <h4 className="mt-6 text-xs font-medium uppercase tracking-wider text-slate-500">Typical deliverables</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              {s.deliverables.map((d) => (
                <li key={d} className="flex gap-2"><span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />{d}</li>
              ))}
            </ul>
            <p className="mt-auto pt-6 text-xs text-slate-500"><span className="text-slate-400">Good fit:</span> {s.fit}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
