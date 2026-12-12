import { mailto, pilotEmail, site } from '../config';
import { ArrowIcon, CheckIcon, MailIcon } from './Icons';
import { Hero3D } from './Hero3D';
import { epNo, episodes } from '../episodes';
import { proof } from '../data/proof';

const commitments = [
  'Every research claim linked to a source and a check date',
  'Uncertainty labelled, not hidden',
  'Demonstrations clearly marked, never passed off as client work',
];

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden="true" data-speed="0.35" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="container-x relative grid items-center gap-0 pt-2 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.08fr_0.92fr] lg:pt-0">
        <div className="relative z-10 -mt-12 pb-12 pt-0 lg:mt-0 lg:py-16">
          <p className="eyebrow">{site.descriptor}</p>
          <p className="mt-4 text-sm font-medium text-slate-400 sm:text-base">
            Research Smarter. <span className="text-cyan-glow">Automate Better.</span> Build with Confidence.
          </p>
          <h1 data-hero-title className="mt-4 max-w-3xl text-[2.25rem] leading-[1.1] sm:text-6xl sm:leading-[1.05]">
            We do the account research. <span className="text-gradient">You walk into the pitch ready.</span>
          </h1>
          <div data-hero-copy>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
            We're a small independent studio. We dig through filings, company sites and the press so your team doesn't have to, and a
            person checks every figure before it reaches you. Start with five accounts and judge the work yourself.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href={mailto(pilotEmail.subject, pilotEmail.body)} className="btn-primary">
              <MailIcon /> Request a Research Pilot
            </a>
            <a href="#sample-work" className="btn-ghost">
              View Sample Work <ArrowIcon />
            </a>
          </div>
          <ul className="mt-10 grid max-w-2xl gap-3 sm:grid-cols-3">
            {commitments.map((c) => (
              <li key={c} className="flex items-start gap-2.5 text-sm text-slate-400">
                <span className="mt-0.5 rounded-full bg-accent/15 p-1 text-accent-soft"><CheckIcon className="h-3 w-3" /></span>
                {c}
              </li>
            ))}
          </ul>
          <p className="hero-proof mt-6 max-w-2xl text-sm text-slate-400">
            <span className="text-slate-300">Check before you buy:</span>{' '}
            <a href="#sample-work">a public sample of {proof.companies} listed UK and US companies, {proof.facts} facts from {proof.sources} dated sources, checked {proof.checkedOn}</a>
            {' '}and <a href="#technical-proof">{proof.repos} public code repos</a>.
          </p>
          </div>
        </div>
        <div className="hero-stage relative order-first -mx-5 h-[54svh] min-h-[380px] sm:mx-0 lg:order-none lg:-mr-[6vw] lg:h-[calc(100svh-4rem)]">
          <Hero3D sectionId="top" />
          <div aria-hidden="true" className="hud pointer-events-none absolute inset-0">
            <div className="hud-tag"><b>{epNo(0)}</b> {episodes[0].title.toUpperCase()}</div>
            <ul className="hud-stats">
              <li><span>Account research</span></li>
              <li><span>Knowledge maps</span></li>
              <li><span>Change watch</span></li>
            </ul>
            <div className="hud-radar"><i /><b /><b /><b /></div>
          </div>
          <a href="#flythrough" className="hud-start">Begin the story ▸</a>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy-950 to-transparent" />
        </div>
      </div>
    </section>
  );
}
