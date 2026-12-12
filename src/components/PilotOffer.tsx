import { mailto, pilot, pilotEmail } from '../config';
import { ArrowIcon, CheckIcon, MailIcon } from './Icons';

/** The pilot offer in one glance, right where the pilot section starts. Terms come from config. */
export function PilotOffer() {
  const free = pilot.freeSample;
  const points = [
    `${pilot.accounts} target accounts, one brief each`,
    `${pilot.time} once the scope is agreed in writing`,
    `${pilot.deposit} deposit to start`,
    'Every fact cited and dated; one round of corrections',
  ];
  return (
    <div className="pilot-offer card">
      <div className="pilot-offer-price">
        <p className="label-sm">Research pilot</p>
        <p className="pilot-offer-amount">
          {pilot.price}
          <span> one-off</span>
        </p>
        <p className="text-sm text-slate-400">Fixed price for {pilot.accounts} accounts. No retainer, no subscription.</p>
      </div>
      <ul className="pilot-offer-points">
        {points.map((t) => (
          <li key={t}>
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" />
            {t}
          </li>
        ))}
        {free && (
          <li className="pilot-offer-free">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              {free.text}
              {!free.approved && <span className="price-proposed ml-2">Proposed · pending approval</span>}
            </span>
          </li>
        )}
      </ul>
      <div className="pilot-offer-cta">
        <a href={mailto(pilotEmail.subject, pilotEmail.body)} className="btn-primary">
          <MailIcon /> Start the pilot
        </a>
        <a href="#sample-work" className="btn-ghost">
          See a sample brief <ArrowIcon />
        </a>
      </div>
    </div>
  );
}
