const words = ['Annual results', 'RNS announcements', 'Investor relations', 'Every fact dated', 'Checked by a person'];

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
