import { useState } from 'react';
import { site } from '../config';

const navItems = [
  { href: '#services', label: 'Services' },
  { href: '#sample-work', label: 'Sample Work' },
  { href: '#technical-proof', label: 'Technical Proof' },
  { href: '#how-we-work', label: 'How We Work' },
  { href: '#pilot', label: 'Paid Pilot' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-navy-950/80 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-navy-950">
        Skip to content
      </a>
      <div className="container-x flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5 text-white" aria-label={`${site.name} — home`}>
          <img src="/favicon.svg" alt="" width={28} height={28} className="h-7 w-7" />
          <span className="text-sm font-semibold tracking-tight sm:text-base">{site.name}</span>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {navItems.map((n) => (
            <a key={n.href} href={n.href} className="text-sm text-slate-400 transition hover:text-white">
              {n.label}
            </a>
          ))}
          <a href="#contact" className="btn-primary !py-2">Discuss a Pilot</a>
        </nav>
        <button
          type="button"
          className="rounded-lg p-2 text-slate-300 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-white/[0.06] lg:hidden">
          <ul className="container-x flex flex-col py-3">
            {[...navItems, { href: '#contact', label: 'Contact' }].map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={() => setOpen(false)} className="block py-2.5 text-slate-300 hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
