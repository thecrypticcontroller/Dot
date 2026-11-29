import type { ReactNode } from 'react';
import { useReveal } from '../useReveal';

interface Props {
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Section({ id, eyebrow, title, intro, children, className = '' }: Props) {
  const ref = useReveal<HTMLDivElement>();
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={`py-20 sm:py-28 ${className}`}>
      <div ref={ref} className="container-x reveal">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={headingId} className="mt-3 max-w-3xl text-3xl sm:text-4xl">
          {title}
        </h2>
        {intro && <div className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">{intro}</div>}
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
