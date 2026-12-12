/**
 * Site-wide configuration. Values come from Vite env variables (see .env.example)
 * so contact details are set per environment, never hard-coded in components.
 */
import { isValidContactEmail } from './lib/validateEmail';

const rawEmail = (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim();

export const site = {
  name: 'The Cryptic Controller',
  tagline: 'Research Smarter. Automate Better. Build with Confidence.',
  descriptor: 'Independent AI Automation & B2B Research Studio',
  contactEmail: rawEmail,
  siteUrl: (import.meta.env.VITE_SITE_URL ?? '').trim(),
  github: 'https://github.com/thecrypticcontroller',
} as const;

export const hasContactEmail = isValidContactEmail(rawEmail);

/** Build a mailto: link with an optional subject and body. */
export function mailto(subject?: string, body?: string): string {
  if (!hasContactEmail) return '#contact';
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString().replace(/\+/g, '%20');
  return `mailto:${rawEmail}${query ? `?${query}` : ''}`;
}

export const pilotEmail = {
  subject: 'Research pilot request — five-account brief',
  body: [
    'Hello,',
    '',
    'We would like to discuss a five-account research pilot.',
    '',
    'Company / agency:',
    'Your role:',
    'Target accounts (up to five, or the criteria to choose them):',
    'Questions each brief should answer:',
    'How the output will be used (pitch, outreach, partnership, other):',
    'Preferred format (PDF, spreadsheet, both):',
    'Any timing constraints:',
    '',
    'Thanks,',
  ].join('\n'),
};

export const generalEmail = {
  subject: 'Enquiry — The Cryptic Controller',
  body: ['Hello,', '', 'What we are working on:', '', 'Where we think you could help:', '', 'Thanks,'].join('\n'),
};

/**
 * Pilot terms in one place. Only owner-approved terms ship: price, five accounts, five working
 * days and the £150 deposit were approved on 2026-12-09; the free extra sample account on
 * 2026-12-12. Set approved to false to hold a term back to review builds only.
 */
export const pilot = {
  price: '£300',
  accounts: 5,
  time: '5 working days',
  deposit: '£150',
  get freeSample(): { text: string; approved: boolean } | null {
    const approved = true;
    if (approved || import.meta.env.VITE_SHOW_PROPOSED_PRICES === 'true') {
      return { text: 'Plus one extra account researched free, so you can judge a brief before you pay', approved };
    }
    return null;
  },
};
