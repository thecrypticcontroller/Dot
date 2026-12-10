import { Section } from './Section';
import { eyebrow } from '../episodes';

const steps = [
  { name: 'Understand', text: 'We learn the workflow as it runs today: inputs, people, tools and where time is lost.' },
  { name: 'Scope', text: 'We agree one deliverable, what “good” looks like and what is out of scope — in writing.' },
  { name: 'Demonstrate', text: 'We build a focused demonstration on representative inputs so you can see the approach early.' },
  { name: 'Validate', text: 'You review the output against sources and your own judgement. We fix what does not hold up.' },
  { name: 'Deliver', text: 'Final output, documentation and handover. Any next step is a separate decision.' },
];

export function Process() {
  return (
    <Section
      id="how-we-work"
      eyebrow={eyebrow('how-we-work', 'How we work')}
      title="Understand → Scope → Demonstrate → Validate → Deliver"
      intro="A simple sequence that keeps both sides honest about what is being built and how it will be checked."
    >
      <ol className="grid gap-4 md:grid-cols-5">
        {steps.map((s, i) => (
          <li key={s.name} className="card relative p-6">
            <span className="font-mono text-xs text-accent-soft">0{i + 1}</span>
            <h3 className="mt-3 text-lg">{s.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
            {i < steps.length - 1 && (
              <span aria-hidden="true" className="absolute -right-3 top-1/2 z-10 hidden h-px w-6 bg-gradient-to-r from-accent/60 to-transparent md:block" />
            )}
          </li>
        ))}
      </ol>
      <p className="mt-6 max-w-3xl text-sm text-slate-500">
        We prioritise transparent methods, source-backed research and human review wherever an output feeds a real decision.
      </p>
    </Section>
  );
}
