/**
 * Site-wide configuration. Values come from Vite env variables (see .env.example)
 * so contact details are set per environment, never hard-coded in components.
 */
const rawEmail = (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim();

export const site = {
  name: 'The Cryptic Controller',
  tagline: 'Research Smarter. Automate Better. Build with Confidence.',
  descriptor: 'Independent AI Automation & B2B Research Studio',
  contactEmail: rawEmail,
  siteUrl: (import.meta.env.VITE_SITE_URL ?? '').trim(),
  github: 'https://github.com/thecrypticcontroller',
} as const;

export const hasContactEmail = rawEmail.includes('@');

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
  subject: 'Pilot enquiry — The Cryptic Controller',
  body: [
    'Hello,',
    '',
    'We would like to discuss a small pilot.',
    '',
    'Company / team:',
    'Workflow or research problem:',
    'What a useful first deliverable would look like:',
    'Timing:',
    '',
    'Thanks,',
  ].join('\n'),
};
