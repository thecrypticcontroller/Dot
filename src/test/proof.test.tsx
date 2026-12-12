import { render } from '@testing-library/react';
import App from '../App';
import { proof, exampleFact } from '../data/proof';
import { companies, sources } from '../data/research';

describe('proof on the page comes from real data', () => {
  it('counts match the research sample and repo list', () => {
    expect(proof.companies).toBe(companies.length);
    expect(proof.sources).toBe(sources.length);
    expect(proof.facts).toBeGreaterThan(0);
  });
  it('story example is a real sourced fact, not an invented one', () => {
    expect(exampleFact.fact).toMatch(/£2,884m/);
    render(<App />);
    const hero = document.getElementById('top')!;
    expect(hero).toHaveTextContent(`${proof.companies} listed UK and US companies`);
    expect(document.body.textContent).not.toMatch(/Head of Growth|New market launch, Q1|Results statement, p\.4/);
  });
  it('newer offers say they have no finished example yet', () => {
    render(<App />);
    expect(document.querySelectorAll('.offer-proof').length).toBe(4);
    expect(document.body.textContent).toMatch(/no finished example to show yet/);
  });
});
