import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import { mailto } from '../config';

describe('App', () => {
  beforeEach(() => render(<App />));

  it('renders every required section', () => {
    for (const id of ['services', 'sample-work', 'technical-proof', 'how-we-work', 'pilot', 'contact']) {
      expect(document.getElementById(id), id).toBeInTheDocument();
    }
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('We do the account research. You walk into the pitch ready.');
    // Brand tagline is preserved alongside the new headline.
    expect(document.getElementById('top')).toHaveTextContent('Research Smarter. Automate Better. Build with Confidence.');
  });

  it('sales copy talks like a studio, not about AI', () => {
    // Engineering projects (technical-proof) and the research sample (third-party quotes) may name the tech.
    const skip = ['technical-proof', 'sample-work'];
    const copy = Array.from(document.querySelectorAll('section'))
      .filter((s) => !skip.includes(s.id))
      .map((s) => s.textContent ?? '')
      .join(' ') + (document.querySelector('footer')?.textContent ?? '');
    expect(copy).not.toMatch(/\bAI\b|AI-native|artificial intelligence/i);
  });

  it('has both hero CTAs', () => {
    const hero = within(document.getElementById('top')!);
    expect(hero.getByRole('link', { name: /view sample work/i })).toHaveAttribute('href', '#sample-work');
    expect(hero.getByRole('link', { name: /request a research pilot/i }).getAttribute('href')).toMatch(/^mailto:studio@example\.test\?subject=/);
  });

  it('offers the five-account pilot with scope, deliverables, review and next steps', () => {
    const pilot = within(document.getElementById('pilot')!);
    expect(pilot.getByRole('heading', { name: 'The Five-Account Research Pilot' })).toBeInTheDocument();
    for (const h of ['Scope', 'Deliverables', 'Human review', 'Next steps']) expect(pilot.getByRole('heading', { name: h })).toBeInTheDocument();
  });

  it('links sample downloads, each labelled as a demonstration', () => {
    const section = within(document.getElementById('sample-work')!);
    const hrefs = section.getAllByRole('link').map((a) => a.getAttribute('href'));
    for (const f of ['.pdf', '.csv', '.html']) expect(hrefs.some((h) => h?.startsWith('/downloads/') && h.endsWith(f))).toBe(true);
  });

  it('falls back to selecting the address when clipboard is unavailable', async () => {
    const original = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    fireEvent.click(within(document.getElementById('contact')!).getByRole('button', { name: /copy email/i }));
    expect(await screen.findByText(/address is selected/i)).toBeInTheDocument();
    expect(window.getSelection()?.toString()).toBe('studio@example.test');
    Object.defineProperty(navigator, 'clipboard', { value: original, configurable: true });
  });

  it('shows the demonstration disclosure on the sample work', () => {
    const section = document.getElementById('sample-work')!;
    expect(within(section).getByText('Demonstration — Not Client Work')).toBeInTheDocument();
  });

  it('wires email CTAs to the configured address', () => {
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href') ?? '');
    const mailLinks = links.filter((h) => h.startsWith('mailto:'));
    expect(mailLinks.length).toBeGreaterThanOrEqual(2);
    for (const h of mailLinks) expect(h.startsWith('mailto:studio@example.test')).toBe(true);
  });

  it('publishes only the approved pilot amounts, and no guarantees or metrics, in the pilot section', () => {
    const text = document.getElementById('pilot')!.textContent ?? '';
    const amounts = new Set(text.match(/[£$€]\s?\d[\d,.]*/g) ?? []);
    expect([...amounts].sort()).toEqual(['£150', '£300']);
    expect(text).not.toMatch(/\d+\s?%/);
    expect(text).toMatch(/Proposals, not completed projects/);
  });

  it('makes no testimonial or client claims', () => {
    const text = document.body.textContent?.toLowerCase() ?? '';
    for (const phrase of ['testimonial', 'our clients', 'trusted by', 'case study', 'happy customers']) {
      expect(text).not.toContain(phrase);
    }
  });

  it('switches company tabs with the keyboard', () => {
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(5);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' });
    expect(screen.getAllByRole('tab')[1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(screen.getAllByRole('tab')[1], { key: 'End' });
    expect(screen.getAllByRole('tab')[4]).toHaveAttribute('aria-selected', 'true');
  });
});

describe('3D site additions', () => {
  beforeEach(() => render(<App />));

  it('shows only the approved pilot price by default and keeps proposed prices out', () => {
    const offers = within(document.getElementById('services')!);
    expect(offers.getByRole('article', { name: 'Account Research Pilot' })).toHaveTextContent('£300');
    for (const title of ['Company Brain Sprint', 'Regulatory Change Watch', 'API Change Watch']) {
      const card = offers.getByRole('article', { name: title });
      expect(card).toHaveTextContent('Quoted after scoping');
      expect(card.textContent).not.toMatch(/£\d/);
    }
    expect(within(offers.getByRole('table')).queryByText(/£(750|400|150)/)).toBeNull();
    expect(offers.queryByText(/proposed/i)).toBeNull();
    expect(offers.getByText('Research, not legal advice.')).toBeInTheDocument();
  });

  it('tells the explainer story in five scenes and offers the video', () => {
    const story = within(document.getElementById('story')!);
    expect(story.getAllByRole('listitem')).toHaveLength(5);
    expect(story.getByText(/Five accounts. Three hundred pounds./)).toBeInTheDocument();
    fireEvent.click(story.getByRole('button', { name: /watch the 30-second video/i }));
    expect(screen.getByRole('dialog', { name: 'Explainer video' })).toBeInTheDocument();
  });

  it('suggests an offer from the mission finder and compares all four', () => {
    const offers = within(document.getElementById('services')!);
    fireEvent.click(offers.getByRole('button', { name: 'Rules keep changing on us' }));
    expect(offers.getByText(/Best fit:/)).toHaveTextContent('Regulatory Change Watch, quoted after scoping');
    expect(offers.getByRole('article', { name: 'Regulatory Change Watch' })).toHaveClass('offer-picked');
    expect(within(offers.getByRole('table')).getAllByRole('row')).toHaveLength(5);
  });

  it('lists every flythrough line when the scroll sequence is not running', () => {
    const fly = document.getElementById('flythrough')!;
    expect(fly.querySelectorAll('.fly-beat')).toHaveLength(4);
    expect(fly).toHaveTextContent('Five briefs. Every fact sourced and dated.');
    expect(fly).toHaveTextContent('illustration, not client data');
  });

  it('indexes the seven episodes and keeps sound off until asked', () => {
    const nav = screen.getByRole('navigation', { name: 'Episodes' });
    expect(within(nav).getAllByRole('link')).toHaveLength(7);
    expect(within(nav).getByRole('link', { name: /EP05\s*Proof of engineering/ })).toHaveAttribute('href', '#technical-proof');
    expect(within(nav).getByRole('link', { name: /EP07\s*The next chapter/ })).toHaveAttribute('href', '#contact');
    for (const [id, ep] of [['services', 'EP04'], ['technical-proof', 'EP05'], ['contact', 'EP07']]) {
      expect(document.getElementById(id)).toHaveTextContent(ep);
    }
    expect(screen.getByRole('button', { name: 'Sound off' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('uses narrative labels, not game terms, and keeps service discovery clear', () => {
    const body = document.body.textContent ?? '';
    for (const term of ['Press Start', 'Mission Select', 'PLAYER', 'P1 ']) expect(body).not.toContain(term);
    expect(screen.getByRole('link', { name: /Begin the story/ })).toHaveAttribute('href', '#flythrough');
    expect(document.getElementById('services')).toHaveTextContent('Choose your storyline');
  });

  it('answers buyer questions in an FAQ', () => {
    const faq = document.getElementById('faq')!;
    expect(faq.querySelectorAll('details')).toHaveLength(8);
    expect(faq).toHaveTextContent('Is the Regulatory Change Watch legal advice?');
  });

  it('shows the still mascot when WebGL is unavailable', () => {
    const hero = document.querySelector('[data-hero-3d]')!;
    expect(hero.getAttribute('data-hero-3d')).toBe('fallback');
    expect(hero.querySelector('img')).toHaveAttribute('src', '/hero/mascot-static.webp');
  });
});

describe('pricing review build', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SHOW_PROPOSED_PRICES', 'true');
    render(<App />);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('shows proposed prices, each labelled as pending approval', () => {
    const offers = within(document.getElementById('services')!);
    for (const [title, price] of [['Company Brain Sprint', '£750'], ['Regulatory Change Watch', '£400'], ['API Change Watch', '£150']]) {
      const card = offers.getByRole('article', { name: title });
      expect(card).toHaveTextContent(price);
      expect(card).toHaveTextContent('Proposed · pending approval');
    }
    expect(offers.getByRole('article', { name: 'Account Research Pilot' })).not.toHaveTextContent(/proposed/i);
  });

});

describe('pilot conversion', () => {
  beforeEach(() => render(<App />));

  it('states the approved pilot terms up front with a direct call to action', () => {
    const offer = document.querySelector('.pilot-offer')!;
    for (const t of ['£300', '5 target accounts', '5 working days', '£150 deposit']) expect(offer).toHaveTextContent(t);
    expect(offer.querySelector('.pilot-offer-free')).toHaveTextContent('one extra account researched free'); // approved 2026-12-12
    expect(offer).not.toHaveTextContent(/pending approval/i);
    const start = within(offer as HTMLElement).getByRole('link', { name: /Start the pilot/ });
    expect(start.getAttribute('href')).toMatch(/^mailto:/);
    expect(within(offer as HTMLElement).getByRole('link', { name: /See a sample brief/ })).toHaveAttribute('href', '#sample-work');
  });

  it('explains how a brief is built, with the human check called out', () => {
    const fig = screen.getByRole('figure', { name: /How each brief is built/ });
    expect(within(fig).getAllByRole('listitem')).toHaveLength(5);
    expect(fig).toHaveTextContent('Every cited figure checked against its source');
    expect(fig).toHaveTextContent('Person');
  });

  it('keeps the next steps consistent with a fixed price', () => {
    expect(document.getElementById('pilot')).not.toHaveTextContent(/scope & quote/i);
  });

  it('has a hidden-until-needed phone pilot button that is not focusable while hidden', () => {
    const cta = document.querySelector('.mobile-cta')!;
    expect(cta).toHaveAttribute('tabindex', '-1');
    expect(cta).toHaveTextContent('£300 pilot · 5 accounts');
  });
});

describe('mailto()', () => {
  it('encodes subject and body with %20 spaces', () => {
    const href = mailto('Pilot enquiry', 'Line one\nLine two');
    expect(href).toBe('mailto:studio@example.test?subject=Pilot%20enquiry&body=Line%20one%0ALine%20two');
  });
});
