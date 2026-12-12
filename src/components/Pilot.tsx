import { Section } from './Section';
import { CheckIcon, MailIcon } from './Icons';
import { mailto, pilotEmail } from '../config';
import { eyebrow } from '../episodes';
import { PilotOffer } from './PilotOffer';
import { BriefPipeline } from './BriefPipeline';

const scope = [
  'Up to five target accounts that you name, or criteria we agree on to choose them',
  'The questions each brief must answer, agreed in writing before work starts',
  'Public sources only: filings, results announcements, company websites and reputable press',
];

const deliverables = [
  'One brief per account, in the same format as the sample below',
  'Every fact cited with publication and access dates',
  'Confidence labels, uncertainty notes and analyst notes kept separate',
  'A spreadsheet export of all facts and sources',
  'A short cross-account summary of patterns and gaps',
];

const review = [
  'A person checks every cited figure against its source before delivery',
  'Anything we could not verify is marked as such, not filled in',
  'You review the briefs; one round of corrections is included',
];

const nextSteps = [
  { t: 'Send a short brief', d: 'Use the prefilled email: accounts, questions, how you will use the output.' },
  { t: 'Scope reply', d: 'We confirm what is feasible from public sources and flag anything that is not.' },
  { t: 'Written scope', d: 'Deliverables, exclusions and the fixed price in writing. Nothing starts until you agree.' },
  { t: 'Research & review', d: 'We build and check the briefs, then hand them to you for review.' },
  { t: 'Handover', d: 'Final files are yours. Any further work is a separate decision.' },
];

const notPromised = [
  'Prices for anything beyond the introductory offers above: larger work is quoted after scoping',
  'Fixed deadlines before scope is agreed',
  'Guaranteed meetings, conversions, revenue or other outcomes',
  'Non-public or personal data about individuals',
];

const otherShapes = [
  { title: 'Single-tender extraction', text: 'Requirements, deadlines and a draft compliance matrix from one live RFQ pack, for your team to review.' },
  { title: 'One-workflow prototype', text: 'A working prototype that automates one repetitive step, run on your real inputs.' },
];

function Block({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="card p-6 sm:p-7">
      <h3 className="text-lg">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {items.map((t) => (
          <li key={t} className="flex gap-2.5 text-sm text-slate-300">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Pilot() {
  return (
    <Section
      id="pilot"
      eyebrow={eyebrow('pilot', 'Paid pilot')}
      title="The Five-Account Research Pilot"
      intro="A small, paid, clearly scoped first engagement. You get five account briefs built the way the sample is built, and can judge real output rather than a sales deck."
    >
      <PilotOffer />
      <div className="mt-8">
        <BriefPipeline />
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <Block title="Scope" items={scope} />
        <Block title="Deliverables" items={deliverables} />
        <Block title="Human review" items={review} />
      </div>

      <div className="mt-12">
        <h3 className="text-lg">Next steps</h3>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {nextSteps.map((s, i) => (
            <li key={s.t} className="rounded-xl border border-white/[0.07] bg-navy-900/40 p-5">
              <span className="font-mono text-xs text-accent-soft">Step {i + 1}</span>
              <p className="mt-2 text-sm font-semibold text-white">{s.t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-12 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="card p-6 sm:p-7">
          <h3 className="text-lg">What we will not promise</h3>
          <ul className="mt-4 space-y-2.5">
            {notPromised.map((t) => (
              <li key={t} className="flex gap-3 text-sm text-slate-400">
                <span aria-hidden="true" className="mt-2.5 h-px w-3 shrink-0 bg-slate-500" />{t}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-lg">Other pilot shapes</h3>
            <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
              Proposals, not completed projects
            </span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {otherShapes.map((s) => (
              <div key={s.title} className="rounded-xl border border-dashed border-white/15 p-5">
                <h4 className="text-sm">{s.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <a href={mailto(pilotEmail.subject, pilotEmail.body)} className="btn-primary">
          <MailIcon /> Request a Research Pilot
        </a>
        <p className="text-sm text-slate-500">Opens your email app with a short brief template. No obligation.</p>
      </div>
    </Section>
  );
}
