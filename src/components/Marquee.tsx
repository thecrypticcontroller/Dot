const words = ['Research Smarter', 'Automate Better', 'Build with Confidence', 'Source-Backed', 'Human-Checked'];

/** Kinetic type band; speed and skew follow scroll velocity (see motion.ts). */
export function Marquee({ reverse = false }: { reverse?: boolean }) {
  const row = [...words, ...words];
  return (
    <div aria-hidden="true" className="marquee">
      <div className="marquee-row" data-marquee={reverse ? 'rev' : 'fwd'}>
        {[...row, ...row].map((w, i) => (
          <span key={i} className={i % 2 ? 'mq-outline' : 'mq-solid'}>
            {w} <b>✦</b>
          </span>
        ))}
      </div>
    </div>
  );
}
