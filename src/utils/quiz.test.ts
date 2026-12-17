import { describe, expect, it } from 'vitest';
import { COMPOUNDS } from '../data/compounds';
import { buildChoices, isAnswerMatch, normalizeAnswer } from './quiz';

describe('quiz utilities', () => {
  it('normalizes Greek letters, Hangul, punctuation, and case', () => {
    expect(normalizeAnswer('γ-Butyrolactone')).toBe('gammabutyrolactone');
    expect(normalizeAnswer('gamma butyrolactone')).toBe('gammabutyrolactone');
    expect(normalizeAnswer('β-Lactam')).toBe('betalactam');
    expect(normalizeAnswer('1,4-Dioxane')).toBe('14dioxane');
    expect(normalizeAnswer('  퓨란 ')).toBe('퓨란');
  });

  it('matches English, Korean, aliases, and Greek variants', () => {
    const gbl = COMPOUNDS.find((c) => c.id === 'gamma-butyrolactone')!;
    expect(isAnswerMatch('gamma butyrolactone', gbl)).toBe(true);
    expect(isAnswerMatch('γ-butyrolactone', gbl)).toBe(true);
    expect(isAnswerMatch('GBL', gbl)).toBe(true);
    expect(isAnswerMatch('감마부티로락톤', gbl)).toBe(true);
    expect(isAnswerMatch('wrong answer', gbl)).toBe(false);

    const thf = COMPOUNDS.find((c) => c.id === 'thf')!;
    expect(isAnswerMatch('thf', thf)).toBe(true);
    expect(isAnswerMatch('Tetrahydrofuran', thf)).toBe(true);
    expect(isAnswerMatch('테트라하이드로퓨란', thf)).toBe(true);
  });

  it('builds 4 unique choices even when filtered pool has 1 item', () => {
    const target = COMPOUNDS[0];
    const choices = buildChoices(target, COMPOUNDS, 4);
    expect(choices).toHaveLength(4);
    const ids = new Set(choices.map((c) => c.id));
    expect(ids.size).toBe(4);
    expect(ids.has(target.id)).toBe(true);
  });
});
