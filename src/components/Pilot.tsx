import { Section } from './Section';
import { CheckIcon, MailIcon } from './Icons';
import { mailto, pilotEmail } from '../config';

const included = [
  'One workflow, account list or document set — agreed before work starts',
  'A written scope: deliverable, acceptance check and exclusions',
  'A review checkpoint before anything is called finished',
  'You keep the outputs produced for you',
  'No commitment beyond the pilot',
];

const notIncluded = [
  'Published prices — cost is quoted per pilot after scoping',
  'Guaranteed outcomes, revenue or performance numbers',
  'Access to production systems without your explicit approval',
];

const shapes = [
  { title: 'Account research brief', text: 'A short list of target accounts profiled with citations, check dates and uncertainty labels.' },
  { title: 'Single-tender extraction', text: 'Requirements, deadlines and a draft compliance matrix pulled from one live RFQ pack for your team to review.' },
  { title: 'One-workflow prototype', text: 'A working prototype that automates one repetitive step, run on your real inputs.' },
];

export function Pilot() {
  return (
    <Section
      id="pilot"
      eyebrow="Paid Pilot"
      title="Start small. A clearly scoped first engagement."
      intro="A pilot is the lowest-risk way to see whether our approach fits your work. It is paid, short and defined up front — so you can judge real output rather than a sales deck."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card p-7">
          <h3 className="text-lg">What a pilot includes</h3>
          <ul className="mt-4 space-y-3">
            {included.map((t) => (
              <li key={t} className="flex gap-3 text-sm text-slate-300">
                <span className="mt-0.5 rounded-full bg-accent/15 p-1 text-accent-soft"><CheckIcon className="h-3 w-3" /></span>{t}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-7">
          <h3 className="text-lg">What we will not promise</h3>
          <ul className="mt-4 space-y-3">
            {notIncluded.map((t) => (
              <li key={t} className="flex gap-3 text-sm text-slate-400">
                <span aria-hidden="true" className="mt-2 h-px w-3 shrink-0 bg-slate-500" />{t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-lg">Example pilot shapes</h3>
          <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
            Proposals — not completed projects
          </span>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {shapes.map((s) => (
            <div key={s.title} className="rounded-xl border border-dashed border-white/15 p-5">
              <h4 className="text-sm">{s.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <a href={mailto(pilotEmail.subject, pilotEmail.body)} className="btn-primary">
          <MailIcon /> Discuss a Pilot
        </a>
        <p className="text-sm text-slate-500">Opens your email app with a short brief template.</p>
      </div>
    </Section>
  );
}
