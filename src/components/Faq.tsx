import { Section } from './Section';
import { eyebrow } from '../episodes';

const faqs: { q: string; a: string }[] = [
  {
    q: 'What exactly do I get for £300?',
    a: 'Five target accounts that you choose, researched from public sources. Each brief has a recent trigger, a likely buyer role, an outreach angle, and a dated link for every fact. You also get a spreadsheet you can import into your CRM.',
  },
  {
    q: 'How long does it take?',
    a: 'The pilot takes 5 working days from when the account list and brief are agreed. The Company Brain Sprint takes one week. The two watch services send a report every week.',
  },
  {
    q: 'Where does the information come from?',
    a: 'From public sources only: company sites, filings, press, job posts and official registers. Every claim links to its source and date, so you can check it yourself.',
  },
  {
    q: 'Do you need access to our systems?',
    a: 'The pilot and both watch services need no access to your systems. The Company Brain Sprint needs read-only access to the documents you choose. An NDA is available on request.',
  },
  {
    q: 'What tools do you use?',
    a: 'Our own research tools collect the sources and draft the notes. Then a person checks every figure against its source before anything reaches you. You pay for finished, checked work, not a software licence.',
  },
  {
    q: 'Is the Regulatory Change Watch legal advice?',
    a: 'No. It is research. Each item links to the primary source and lists questions to raise with your own counsel.',
  },
  {
    q: 'Which offer should I start with?',
    a: 'Most teams should start with the £300 Account Research Pilot. It is small, fixed in scope, and shows how we work before you commit to anything bigger.',
  },
  {
    q: 'How do we start?',
    a: 'Email us your company name and what you need. We reply with a written scope, and work starts only after you agree to it.',
  },
];

export function Faq() {
  return (
    <Section id="faq" eyebrow={eyebrow('faq', 'FAQ')} title="A few things, answered." intro="Short answers to the questions buyers ask first.">
      <div className="faq-list">
        {faqs.map((f, i) => (
          <details key={f.q} className="faq-item card">
            <summary>
              <span className="faq-no">{String(i + 1).padStart(2, '0')}</span>
              <span className="faq-q">{f.q}</span>
              <span className="faq-plus" aria-hidden="true" />
            </summary>
            <p className="faq-a">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
