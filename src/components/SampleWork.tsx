import { useId, useState, type KeyboardEvent } from 'react';
import { Section } from './Section';
import { DocIcon, ExternalIcon } from './Icons';
import { DISCLOSURE, downloads } from '../lib/sampleExport';
import { VERIFIED_ON, companies, labelText, sources, type Label } from '../data/research';
import { eyebrow } from '../episodes';

const tagStyle: Record<Label, string> = {
  'verified-primary': 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  'verified-secondary': 'border-sky-400/30 bg-sky-400/10 text-sky-300',
  computed: 'border-violet-400/30 bg-violet-400/10 text-violet-300',
  'analyst-note': 'border-amber-400/30 bg-amber-400/10 text-amber-300',
};

function Tag({ tag }: { tag: Label }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${tagStyle[tag]}`}>{labelText[tag]}</span>;
}

const sourceIndex = (id: string) => sources.findIndex((s) => s.id === id) + 1;

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** Turn "[source-id]" markers inside notes into numbered citation links. */
function withCitations(text: string) {
  const parts = text.split(/\[([a-z0-9-]+)\]/g);
  return parts.map((p, i) =>
    i % 2 === 1 && sourceIndex(p) > 0 ? (
      <a key={i} href={`#src-${p}`} className="ml-0.5 inline-block px-1 py-1.5 align-super text-[11px] leading-none text-accent-soft hover:underline">[{sourceIndex(p)}]</a>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

export function SampleWork() {
  const [active, setActive] = useState(0);
  const uid = useId();
  const company = companies[active];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = companies.length;
    let next = active;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (active + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (active - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    else return;
    e.preventDefault();
    setActive(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  };

  return (
    <Section
      id="sample-work"
      eyebrow={eyebrow('sample-work', 'Sample work')}
      title="A five-company account research sample, built the way we build client work."
      intro="Public UK and US companies, profiled from their own results announcements. Every fact carries a source, a check date and a confidence label."
    >
      <div role="note" aria-label="Disclosure" className="mb-8 flex flex-col gap-2 rounded-2xl border border-amber-400/30 bg-amber-400/[0.06] p-5 sm:flex-row sm:items-center sm:gap-4">
        <span className="inline-flex w-fit rounded-md bg-amber-400 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-950">
          Demonstration — Not Client Work
        </span>
        <p className="text-sm text-amber-100/90">
          Nobody commissioned this research and none of these companies is a client. It exists only to show method and output format.
          Figures were checked against public sources on <strong>{formatDate(VERIFIED_ON)}</strong> and may have changed since.
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-navy-900/50 p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-white">Download the full sample</p>
          <p className="mt-1 text-xs text-slate-500">Generated from the same cited data shown here. Every file is marked “{DISCLOSURE}”.</p>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="Sample downloads">
          {[
            { href: downloads.pdf, label: 'Report (PDF)' },
            { href: downloads.csv, label: 'Spreadsheet (CSV)' },
            { href: downloads.html, label: 'Report (web page)' },
          ].map((d) => (
            <li key={d.href}>
              <a href={d.href} download={d.href.endsWith('.html') ? undefined : ''} className="btn-ghost !px-3.5 !py-2 text-xs">
                <DocIcon className="h-4 w-4" /> {d.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-6 flex flex-wrap gap-2" aria-label="Label legend">
        {(Object.keys(labelText) as Label[]).map((t) => <Tag key={t} tag={t} />)}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div role="tablist" aria-label="Companies in sample" aria-orientation="vertical" className="-mx-1 flex min-w-0 snap-x gap-2 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {companies.map((c, i) => (
            <button
              key={c.slug}
              id={`${uid}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls={`${uid}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKey}
              className={`shrink-0 snap-start rounded-xl border px-4 py-3 text-left transition ${
                i === active ? 'border-accent/50 bg-accent/10 text-white' : 'border-white/[0.07] bg-navy-900/50 text-slate-400 hover:text-white'
              }`}
            >
              <span className="block text-sm font-semibold">{c.name}</span>
              <span className="mt-0.5 block font-mono text-[11px] text-slate-500">{c.market} · {c.listing}</span>
            </button>
          ))}
        </div>

        <article id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active}`} tabIndex={0} className="card min-w-0 p-5 sm:p-8">
          <header className="flex flex-col gap-1 border-b border-white/[0.06] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-2xl">{company.name}</h3>
              <p className="mt-1 text-sm text-slate-400">{company.sector}</p>
            </div>
            <p className="font-mono text-xs text-slate-500">Checked {formatDate(VERIFIED_ON)}</p>
          </header>

          <dl className="divide-y divide-white/[0.05]">
            {company.facts.map((f) => (
              <div key={f.label} className="grid gap-1.5 py-3.5 sm:grid-cols-[11rem_1fr_auto] sm:items-start sm:gap-4">
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">{f.label}</dt>
                <dd className="text-sm text-slate-200">
                  {f.value}
                  {f.sourceId && (
                    <a href={`#src-${f.sourceId}`} className="ml-0.5 inline-block px-1 py-1.5 align-super text-[11px] leading-none text-accent-soft hover:underline" aria-label={`Source ${sourceIndex(f.sourceId)}`}>
                      [{sourceIndex(f.sourceId)}]
                    </a>
                  )}
                </dd>
                <dd><Tag tag={f.tag} /></dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <section aria-label="Uncertainty" className="rounded-xl border border-white/[0.07] bg-navy-950/60 p-5">
              <h4 className="text-sm">Uncertainty &amp; caveats</h4>
              <ul className="mt-3 space-y-3">
                {company.uncertainties.map((u) => (
                  <li key={u.note} className="text-sm leading-relaxed text-slate-400">
                    <span className={`mr-2 rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${u.severity === 'medium' ? 'bg-amber-400/15 text-amber-300' : 'bg-slate-400/15 text-slate-300'}`}>
                      {u.severity}
                    </span>
                    {withCitations(u.note)}
                  </li>
                ))}
              </ul>
            </section>
            <section aria-label="Analyst note" className="rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-5">
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-sm">Research angle</h4>
                <Tag tag="analyst-note" />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{company.researchAngle}</p>
            </section>
          </div>
        </article>
      </div>

      <div className="mt-10">
        <h3 className="text-lg">Sources</h3>
        <ol className="mt-4 grid gap-2 md:grid-cols-2">
          {sources.map((s, i) => (
            <li key={s.id} id={`src-${s.id}`} className="flex gap-3 rounded-xl border border-white/[0.05] bg-navy-900/40 p-3.5 text-sm target:border-accent/50">
              <span className="font-mono text-xs text-accent-soft">[{i + 1}]</span>
              <span className="min-w-0">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-slate-200 hover:text-accent-soft">
                  {s.title} <ExternalIcon />
                </a>
                <span className="block text-xs text-slate-500">
                  {s.publisher}
                  {s.published ? ` · published ${formatDate(s.published)}` : ''} · accessed {formatDate(s.accessed)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
