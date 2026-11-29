import { site } from '../config';
import { ArrowIcon, CheckIcon } from './Icons';

const commitments = [
  'Every research claim linked to a source and a check date',
  'Uncertainty labelled, not hidden',
  'Demonstrations clearly marked — never passed off as client work',
];

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pb-20 pt-16 sm:pb-28 sm:pt-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="container-x relative">
        <p className="eyebrow">{site.descriptor}</p>
        <h1 className="mt-5 max-w-4xl text-4xl leading-[1.08] sm:text-6xl">
          Research Smarter. <span className="text-accent-soft">Automate Better.</span> Build with Confidence.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
          We help B2B teams turn slow, document-heavy work — account research, tender packs, repetitive operations — into
          source-backed outputs and practical automations. Start with one small, clearly scoped pilot and judge the result.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a href="#sample-work" className="btn-primary">
            Explore Our Work <ArrowIcon />
          </a>
          <a href="#pilot" className="btn-ghost">
            Discuss a Pilot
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
