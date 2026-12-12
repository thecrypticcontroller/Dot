/**
 * Proof numbers shown on the site, computed from the real data files so they can never drift
 * from what the research sample and the repo list actually contain.
 */
import { companies, sources, VERIFIED_ON } from './research';
import { projects } from './projects';

const sourcedFacts = companies.flatMap((c) => c.facts).filter((f) => f.tag !== 'analyst-note' && f.sourceId);

export const proof = {
  companies: companies.length,
  facts: sourcedFacts.length,
  sources: sources.length,
  checkedOn: new Date(`${VERIFIED_ON}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
  repos: projects.length,
};

/** One real fact from the sample, used in the story scene instead of an invented example. */
const sage = companies.find((c) => c.slug === 'sage')!;
const arr = sage.facts.find((f) => f.label === 'Annualised recurring revenue')!;
const arrSource = sources.find((s) => s.id === arr.sourceId)!;
export const exampleFact = {
  company: `${sage.name.replace(/ plc$/, '')} (${sage.listing})`,
  fact: `${arr.label}: ${arr.value}`,
  source: `${arrSource.title}, ${arrSource.publisher}`,
  published: arrSource.published,
};
