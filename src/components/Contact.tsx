import { useState } from 'react';
import { Section } from './Section';
import { MailIcon } from './Icons';
import { hasContactEmail, mailto, pilotEmail, site } from '../config';

export function Contact() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title="Have a research bottleneck or a workflow worth automating?"
      intro="Send a few lines on the problem and what a useful first deliverable would look like. We reply by email."
    >
      <div className="card flex flex-col gap-6 p-7 sm:p-9 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500">Email</p>
          {hasContactEmail ? (
            <a href={mailto()} className="mt-1 block break-all text-xl font-semibold text-white hover:text-accent-soft sm:text-2xl">
              {site.contactEmail}
            </a>
          ) : (
            <p role="alert" className="mt-1 text-sm text-amber-300">
              Contact email not configured. Set VITE_CONTACT_EMAIL (see README).
            </p>
          )}
        </div>
        {hasContactEmail && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={mailto(pilotEmail.subject, pilotEmail.body)} className="btn-primary">
              <MailIcon /> Email us about a pilot
            </a>
            <button type="button" onClick={copy} className="btn-ghost" aria-live="polite">
              {copied ? 'Copied' : 'Copy address'}
            </button>
          </div>
        )}
      </div>
    </Section>
  );
}
