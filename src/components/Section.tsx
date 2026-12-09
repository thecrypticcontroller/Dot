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
    <section id={id} aria-labelledby={headingId} className={`border-t border-white/[0.04] py-16 sm:py-24 ${className}`}>
      <div ref={ref} className="container-x reveal">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={headingId} data-split className="mt-3 max-w-3xl text-[1.75rem] leading-tight sm:text-4xl">
          {title}
        </h2>
        {intro && <div className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">{intro}</div>}
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  );
}
