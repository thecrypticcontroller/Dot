import { VERIFIED_ON, companies, sourceById, sources } from '../data/research';
import { projects } from '../data/projects';

describe('research sample data', () => {
  it('has exactly five companies', () => {
    expect(companies).toHaveLength(5);
  });

  it('has a valid verification date', () => {
    expect(VERIFIED_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(VERIFIED_ON))).toBe(false);
  });

  it('cites a known source for every non-analyst fact', () => {
    for (const c of companies) {
      for (const f of c.facts) {
        if (f.tag === 'analyst-note') continue;
        expect(f.sourceId, `${c.slug}: ${f.label}`).toBeTruthy();
        expect(sourceById(f.sourceId!), `${c.slug}: ${f.sourceId}`).toBeDefined();
      }
    }
  });

  it('labels uncertainty for every company', () => {
    for (const c of companies) expect(c.uncertainties.length).toBeGreaterThan(0);
  });

  it('only references existing sources inside notes', () => {
    for (const c of companies)
      for (const u of c.uncertainties)
        for (const [, id] of u.note.matchAll(/\[([a-z0-9-]+)\]/g)) expect(sourceById(id)).toBeDefined();
  });

  it('uses https sources with access dates and unique ids', () => {
    const ids = new Set(sources.map((s) => s.id));
    expect(ids.size).toBe(sources.length);
    for (const s of sources) {
      expect(s.url.startsWith('https://')).toBe(true);
      expect(s.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe('technical proof data', () => {
  it('features Agentic-OS as the flagship', () => {
    const flagship = projects.filter((p) => p.flagship);
    expect(flagship).toHaveLength(1);
    expect(flagship[0].name).toBe('Agentic-OS');
  });

  it('links every project to a public GitHub repo', () => {
    for (const p of projects) expect(p.repo).toMatch(/^https:\/\/github\.com\/thecrypticcontroller\//);
  });
});
