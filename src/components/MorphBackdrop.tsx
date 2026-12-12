/** Fixed backdrop shape that morphs (circle → hexagon → impact burst → TCC chevron → diamond) as the page scrolls. */
const C = 300;
const poly = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`;
const ring = (n: number, r: (i: number) => number, rot = -Math.PI / 2) =>
  poly(Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * Math.PI * 2;
    return [C + Math.cos(a) * r(i), C + Math.sin(a) * r(i)];
  }));

const circle = ring(48, () => 230);
const shapes = [
  ring(6, () => 250),
  ring(16, (i) => (i % 2 ? 140 : 270)),
  poly([[470, 110], [230, 110], [100, 300], [230, 490], [470, 490], [420, 405], [278, 405], [205, 300], [278, 195], [420, 195]]),
  ring(4, () => 250, 0),
];

export function MorphBackdrop() {
  return (
    <div aria-hidden="true" className="morph-wrap">
      <svg id="morph-svg" viewBox="0 0 600 600" className="morph-svg">
        <defs>
          <linearGradient id="morph-grad" x1="0" y1="0" x2="1" y2="1">
            <stop id="morph-stop-a" offset="0%" stopColor="#38d6ff" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
        </defs>
        <path id="morph-shape" d={circle} fill="url(#morph-grad)" />
        <path id="morph-ring" d={circle} fill="none" stroke="#7aa8ff" strokeWidth="2" strokeDasharray="6 10" transform="translate(300 300) scale(1.25) translate(-300 -300)" />
        {shapes.map((d, i) => (
          <path key={i} className="morph-src" d={d} fill="none" style={{ display: 'none' }} />
        ))}
      </svg>
    </div>
  );
}
