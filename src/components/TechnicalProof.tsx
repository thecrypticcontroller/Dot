import { Section } from './Section';
import { ExternalIcon, GitHubIcon } from './Icons';
import { projects, projectsVerifiedOn } from '../data/projects';
import { site } from '../config';
import { eyebrow } from '../episodes';

export function TechnicalProof() {
  const [flagship, ...rest] = [...projects].sort((a, b) => Number(!!b.flagship) - Number(!!a.flagship));
  return (
    <Section
      id="technical-proof"
      eyebrow={eyebrow('technical-proof')}
      title="Engineering you can inspect yourself."
      intro={
        <>
          Public repositories, not screenshots. Each item below was checked against its repository on {projectsVerifiedOn}.
          These are independent and academic engineering projects — <strong className="text-slate-300">not paid client engagements</strong>.
        </>
      }
    >
      <article className="card relative overflow-hidden p-7 sm:p-9">
        <div aria-hidden="true" className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow">Flagship · {flagship.kind}</p>
            <h3 className="mt-3 text-3xl">{flagship.name}</h3>
            <p className="mt-4 leading-relaxed text-slate-400">{flagship.summary}</p>
            <div className="mt-5 flex flex-wrap gap-2">{flagship.stack.map((t) => <span key={t} className="chip">{t}</span>)}</div>
            <a href={flagship.repo} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-7">
              <GitHubIcon /> View repository <ExternalIcon />
            </a>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-navy-950/60 p-5">
            <h4 className="text-sm">What you can verify in the repo</h4>
            <ul className="mt-3 space-y-2.5 font-mono text-[13px] text-slate-300">
              {flagship.evidence.map((e) => <li key={e} className="flex gap-2"><span className="text-accent">›</span>{e}</li>)}
            </ul>
          </div>
        </div>
      </article>

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {rest.map((p) => (
          <article key={p.name} className="card flex flex-col p-6">
            <p className="text-xs text-slate-500">{p.kind}</p>
            <h3 className="mt-2 text-lg">{p.name}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">{p.summary}</p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-400">
              {p.evidence.map((e) => <li key={e} className="flex gap-2"><span className="text-accent">›</span>{e}</li>)}
            </ul>
            <div className="mt-4 flex flex-wrap gap-1.5">{p.stack.map((t) => <span key={t} className="chip !text-[11px]">{t}</span>)}</div>
            <a href={p.repo} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-accent-soft hover:text-white">
              <GitHubIcon /> Repository <ExternalIcon />
            </a>
          </article>
        ))}
      </div>
      <p className="mt-6 text-sm text-slate-500">
        More on <a href={site.github} target="_blank" rel="noopener noreferrer" className="text-accent-soft hover:underline">GitHub</a>.
      </p>
    </Section>
  );
}
