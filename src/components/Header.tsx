import { useEffect, useState } from 'react';
import { site } from '../config';

const navItems = [
  { href: '#story', label: 'Explainer' },
  { href: '#services', label: 'Offers' },
  { href: '#sample-work', label: 'Sample Work' },
  { href: '#pilot', label: 'Pilot' },
  { href: '#how-we-work', label: 'How We Work' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    navItems.forEach((n) => {
      const el = document.querySelector(n.href);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${scrolled ? 'border-white/[0.08] bg-navy-950/90' : 'border-transparent bg-navy-950/60'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-navy-950">
        Skip to content
      </a>
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <a href="#top" className="flex shrink-0 items-center gap-2.5 text-white" aria-label={`${site.name}, home`}>
          <img src={`${import.meta.env.BASE_URL}tcc-logo.webp`} alt="" width={32} height={32} className="h-8 w-8 rounded-md" />
          <span className="text-sm font-semibold tracking-tight sm:text-base">{site.name}</span>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {navItems.slice(0, -1).map((n) => (
            <a
              key={n.href}
              href={n.href}
              aria-current={active === n.href ? 'location' : undefined}
              className={`text-sm transition hover:text-white ${active === n.href ? 'text-white' : 'text-slate-400'}`}
            >
              {n.label}
            </a>
          ))}
          <a href="#contact" className="btn-primary !px-4 !py-2">Request a Pilot</a>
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
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-white/[0.06] bg-navy-950 lg:hidden">
          <ul className="container-x flex flex-col py-3">
            {navItems.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={() => setOpen(false)} className="block py-3 text-base text-slate-300 hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
            <li className="pb-2 pt-3">
              <a href="#contact" onClick={() => setOpen(false)} className="btn-primary w-full">Request a Research Pilot</a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
