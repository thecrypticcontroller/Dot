import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../App';
import { mailto } from '../config';

describe('App', () => {
  beforeEach(() => render(<App />));

  it('renders every required section', () => {
    for (const id of ['services', 'sample-work', 'technical-proof', 'how-we-work', 'pilot', 'contact']) {
      expect(document.getElementById(id), id).toBeInTheDocument();
    }
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Research Smarter. Automate Better. Build with Confidence.');
  });

  it('has both hero CTAs', () => {
    expect(screen.getByRole('link', { name: /explore our work/i })).toHaveAttribute('href', '#sample-work');
    expect(screen.getAllByRole('link', { name: /discuss a pilot/i }).length).toBeGreaterThan(0);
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

  it('publishes no prices, guarantees or metrics in the pilot section', () => {
    const text = document.getElementById('pilot')!.textContent ?? '';
    expect(text).not.toMatch(/[£$€]\s?\d/);
    expect(text).not.toMatch(/\d+\s?%/);
    expect(text).toMatch(/Proposals — not completed projects/);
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

describe('mailto()', () => {
  it('encodes subject and body with %20 spaces', () => {
    const href = mailto('Pilot enquiry', 'Line one\nLine two');
    expect(href).toBe('mailto:studio@example.test?subject=Pilot%20enquiry&body=Line%20one%0ALine%20two');
  });
});
