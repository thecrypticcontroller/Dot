import { mailto, pilotEmail, site } from '../config';
import { ArrowIcon, CheckIcon, MailIcon } from './Icons';

const commitments = [
  'Every research claim linked to a source and a check date',
  'Uncertainty labelled, not hidden',
  'Demonstrations clearly marked, never passed off as client work',
];

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pb-16 pt-14 sm:pb-24 sm:pt-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="container-x relative">
        <p className="eyebrow">{site.descriptor}</p>
        <p className="mt-4 text-sm font-medium text-slate-400 sm:text-base">
          Research Smarter. <span className="text-accent-soft">Automate Better.</span> Build with Confidence.
        </p>
        <h1 className="mt-4 max-w-4xl text-[2.25rem] leading-[1.1] sm:text-6xl sm:leading-[1.05]">
          Turn Hours of B2B Research Into <span className="text-accent-soft">Actionable, Source-Backed</span> Insights.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
          Account briefs your team can act on, with every figure cited, dated and labelled for confidence. For agencies and B2B
          teams who need reliable research without the hours. Start with a five-account pilot and judge the output yourself.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a href={mailto(pilotEmail.subject, pilotEmail.body)} className="btn-primary">
            <MailIcon /> Request a Research Pilot
          </a>
          <a href="#sample-work" className="btn-ghost">
            View Sample Work <ArrowIcon />
          </a>
        </div>
        <ul className="mt-12 grid max-w-4xl gap-3 sm:grid-cols-3">
          {commitments.map((c) => (
            <li key={c} className="flex items-start gap-2.5 text-sm text-slate-400">
              <span className="mt-0.5 rounded-full bg-accent/15 p-1 text-accent-soft"><CheckIcon className="h-3 w-3" /></span>
              {c}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
