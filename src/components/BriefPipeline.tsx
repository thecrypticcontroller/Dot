import { useEffect, useRef, useState } from 'react';

const steps = [
  { who: 'You', t: 'Your brief', d: 'Accounts and the questions each brief must answer, agreed in writing.' },
  { who: 'Studio', t: 'Source sweep', d: 'Public sources only: filings, results, company sites, reputable press.' },
  { who: 'Studio', t: 'Fact extraction', d: 'Each fact pulled with a link to its source and the date it was read.' },
  { who: 'Person', t: 'Human check', d: 'Every cited figure checked against its source. Unverified items are marked, not filled in.' },
  { who: 'You', t: 'Delivery', d: 'One brief per account, a spreadsheet of facts and sources, a cross-account summary.' },
];

/**
 * "How each brief is built": a small explorable pipeline diagram (HTML + CSS, no WebGL).
 * A signal travels along the line once it scrolls into view; static under reduced motion.
 */
export function BriefPipeline() {
  const ref = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <figure className="pipe card p-6 sm:p-7" aria-labelledby="pipe-title">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="pipe-title" className="text-lg">How each brief is built</h3>
        <span className="text-xs text-slate-500">We gather the sources. A person signs off every figure.</span>
      </figcaption>
      <ol ref={ref} className={`pipe-steps${on ? ' is-on' : ''}`}>
        {steps.map((s, i) => (
          <li key={s.t} className="pipe-step" style={{ ['--i' as string]: i }}>
            <span className={`pipe-who pipe-who-${s.who.toLowerCase()}`}>{s.who}</span>
            <span className="pipe-node" aria-hidden="true">{i + 1}</span>
            <p className="pipe-t">{s.t}</p>
            <p className="pipe-d">{s.d}</p>
          </li>
        ))}
      </ol>
    </figure>
  );
}
