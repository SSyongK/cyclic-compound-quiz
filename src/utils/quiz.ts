import { Compound } from '../types';

const GREEK_MAP: Record<string, string> = {
  'α': 'alpha',
  'β': 'beta',
  'γ': 'gamma',
  'δ': 'delta',
  'ε': 'epsilon',
  'ω': 'omega',
  'Α': 'alpha',
  'Β': 'beta',
  'Γ': 'gamma',
  'Δ': 'delta',
  'Ε': 'epsilon',
  'Ω': 'omega',
};

/**
 * Normalizes a chemical name for flexible free-text matching:
 * - NFC Unicode normalization (for Hangul)
 * - Lowercasing
 * - Greek letter -> Latin transliteration (α -> alpha, γ -> gamma, etc.)
 * - Strips whitespace and common punctuation (- , . ' " ( ) [ ])
 */
export function normalizeAnswer(input: string): string {
  const nfc = input.normalize('NFC').trim().toLowerCase();
  let mapped = '';
  for (const ch of nfc) {
    mapped += GREEK_MAP[ch] ?? ch;
  }
  return mapped.replace(/[\s\-_,.'’"()[\]]+/g, '');
}

/**
 * Checks if a user's typed answer matches the compound's English name,
 * Korean name, or any accepted alias.
 */
export function isAnswerMatch(userInput: string, target: Compound): boolean {
  const normalizedInput = normalizeAnswer(userInput);
  if (!normalizedInput) return false;

  const candidates = [target.name, target.koreanName, ...target.aliases];
  return candidates.some((c) => normalizeAnswer(c) === normalizedInput);
}

/**
 * Fisher-Yates shuffle returning a new array.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Builds 4 unique MC choices (target + 3 distractors) safely, even if
 * the active filtered pool has < 4 items (e.g., Mistakes-only mode).
 * Prefers same-category distractors from allCompounds before falling back.
 */
export function buildChoices(
  target: Compound,
  allCompounds: readonly Compound[],
  choiceCount = 4
): Compound[] {
  const seen = new Set<string>([target.id]);
  const distractors: Compound[] = [];

  const sameCategory = shuffleArray(
    allCompounds.filter((c) => c.category === target.category && !seen.has(c.id))
  );
  for (const item of sameCategory) {
    if (distractors.length >= choiceCount - 1) break;
    seen.add(item.id);
    distractors.push(item);
  }

  if (distractors.length < choiceCount - 1) {
    const others = shuffleArray(allCompounds.filter((c) => !seen.has(c.id)));
    for (const item of others) {
      if (distractors.length >= choiceCount - 1) break;
      seen.add(item.id);
      distractors.push(item);
    }
  }

  return shuffleArray([target, ...distractors]);
}
