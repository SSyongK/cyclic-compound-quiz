import { describe, expect, it } from 'vitest';
import { COMPOUNDS, CATEGORIES } from './compounds';
import { getCanonicalIdCode, getMolecularFormula, renderMoleculeSvg } from '../utils/chem';

describe('COMPOUNDS dataset integrity', () => {
  it('has at least 60 compounds and valid categories', () => {
    expect(COMPOUNDS.length).toBeGreaterThanOrEqual(60);
    const validCategories = new Set(CATEGORIES.map((c) => c.id));
    for (const c of COMPOUNDS) {
      expect(validCategories.has(c.category)).toBe(true);
      expect(c.name.trim().length).toBeGreaterThan(0);
      expect(c.koreanName.trim().length).toBeGreaterThan(0);
      expect(c.hint.trim().length).toBeGreaterThan(0);
    }
  });

  it('has unique compound IDs, names, and canonical SMILES', () => {
    const ids = new Set<string>();
    const names = new Set<string>();
    const idCodes = new Set<string>();

    for (const c of COMPOUNDS) {
      expect(ids.has(c.id), `Duplicate id: ${c.id}`).toBe(false);
      ids.add(c.id);

      const lowerName = c.name.toLowerCase();
      expect(names.has(lowerName), `Duplicate name: ${c.name}`).toBe(false);
      names.add(lowerName);

      const idCode = getCanonicalIdCode(c.smiles);
      expect(idCode.length, `Empty idCode for ${c.id}`).toBeGreaterThan(0);
      expect(idCodes.has(idCode), `Duplicate structure for ${c.id} (${c.smiles})`).toBe(false);
      idCodes.add(idCode);
    }
  });

  it('renders valid non-empty SVG without NaN for every SMILES', () => {
    for (const c of COMPOUNDS) {
      const formula = getMolecularFormula(c.smiles);
      expect(formula.length, `Invalid formula for ${c.id}`).toBeGreaterThan(0);

      const svg = renderMoleculeSvg(c.smiles, `test_${c.id}`);
      expect(svg, `Missing <svg tag for ${c.id}`).toContain('<svg');
      expect(svg, `NaN coordinate in SVG for ${c.id}`).not.toContain('NaN');
      expect(svg, `Missing viewBox for ${c.id}`).toContain('viewBox=');
    }
  });
});
