import { useRef, useState } from 'react';
import { Section } from './Section';
import { MailIcon } from './Icons';
import { LogoMorph } from './LogoMorph';
import { generalEmail, hasContactEmail, mailto, pilotEmail, site } from '../config';
import { eyebrow } from '../episodes';

export function Contact() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const addrRef = useRef<HTMLSpanElement>(null);

  const selectAddress = () => {
    const el = addrRef.current;
    if (!el) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const copy = async () => {
    try {
      if (!navigator.clipboard) throw new Error('no clipboard');
      await navigator.clipboard.writeText(site.contactEmail);
      setStatus('copied');
    } catch {
      // Fallback: select the address so the visitor can copy it manually.
      selectAddress();
      setStatus('manual');
    }
    window.setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <Section
      id="contact"
      eyebrow={eyebrow('contact', "Let's build what's next")}
      title="Request a Research Pilot"
      intro="Tell us which accounts you are looking at and what you need to know. You deal with the founder directly, from the first email to delivery. If an email app does not open, copy the address and write from any client. We reply by email."
    >
      <LogoMorph />
      <div className="card p-7 sm:p-10">
        {hasContactEmail ? (
          <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
            <div>
              <p className="label-sm">Email</p>
              <p className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                <span ref={addrRef} className="break-all">{site.contactEmail}</span>
              </p>
              <p className="mt-3 text-sm text-slate-500">Sample work is a demonstration. Please do not send confidential material in a first email.</p>
            </div>
            <div className="flex flex-col gap-3">
              <a href={mailto(pilotEmail.subject, pilotEmail.body)} className="btn-primary">
                <MailIcon /> Request a Research Pilot
              </a>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={copy} className="btn-ghost">
                  {status === 'copied' ? 'Copied' : 'Copy email'}
                </button>
                <a href={mailto(generalEmail.subject, generalEmail.body)} className="btn-ghost">General enquiry</a>
              </div>
              <p aria-live="polite" className="min-h-[1.25rem] text-xs text-slate-400">
                {status === 'copied' && 'Address copied to clipboard.'}
                {status === 'manual' && 'Copy blocked by the browser. The address is selected, press Ctrl/Cmd + C.'}
              </p>
            </div>
          </div>
        ) : (
          <p role="alert" className="text-sm text-amber-300">Contact email not configured. Set VITE_CONTACT_EMAIL (see README).</p>
        )}
      </div>
    </Section>
  );
}
