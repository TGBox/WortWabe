import type { BonusWord, Puzzle } from './types';

/** Words shorter than this never count. */
export const MIN_WORD_LENGTH = 3;
/** Extra points for a pangram (a word that uses all seven letters). */
export const PANGRAM_BONUS = 7;

export type GuessResult =
  | { readonly kind: 'too_short' }
  | { readonly kind: 'missing_center' }
  | { readonly kind: 'invalid_letters' }
  | { readonly kind: 'already_found' }
  | { readonly kind: 'not_in_list' }
  | {
      readonly kind: 'found';
      readonly word: string;
      readonly points: number;
      readonly isPangram: boolean;
      readonly bonus?: BonusWord;
    };

/**
 * Uppercases a word letter by letter. `toUpperCase` would turn "ß" into "SS",
 * which would break the letter check, so ß (and capital ẞ) stay ß.
 */
export function normalizeWord(input: string): string {
  return Array.from(input.trim())
    .map((char) => (char === 'ß' || char === 'ẞ' ? 'ß' : char.toUpperCase()))
    .join('');
}

/** All seven letters of the puzzle, center first. */
export function getPuzzleLetters(puzzle: Puzzle): string[] {
  return [normalizeWord(puzzle.center), ...Array.from(normalizeWord(puzzle.letters))];
}

/** True when every letter of `word` is one of the puzzle letters (reuse allowed). */
export function usesOnlyLetters(word: string, letters: readonly string[]): boolean {
  const allowed = new Set(letters);
  return Array.from(normalizeWord(word)).every((char) => allowed.has(char));
}

/** True when the word uses all seven letters at least once. */
export function isPangram(word: string, letters: readonly string[]): boolean {
  const used = new Set(Array.from(normalizeWord(word)));
  return letters.every((letter) => used.has(letter));
}

/**
 * 3 letters = 1 point, 4 letters = 2 points, longer words one point per letter.
 * Pangrams get PANGRAM_BONUS on top, bonus words their extraPoints.
 */
export function scoreWord(puzzle: Puzzle, word: string): number {
  const letters = getPuzzleLetters(puzzle);
  const length = Array.from(normalizeWord(word)).length;
  let points = length === 3 ? 1 : length === 4 ? 2 : length;
  if (isPangram(word, letters)) {
    points += PANGRAM_BONUS;
  }
  points += findBonus(puzzle, word)?.extraPoints ?? 0;
  return points;
}

export function findBonus(puzzle: Puzzle, word: string): BonusWord | undefined {
  const normalized = normalizeWord(word);
  return puzzle.bonus?.find((entry) => normalizeWord(entry.word) === normalized);
}

/** Every valid word of the puzzle (regular and bonus), normalized and deduplicated. */
export function getAllWords(puzzle: Puzzle): string[] {
  const words = [...puzzle.words, ...(puzzle.bonus ?? []).map((entry) => entry.word)];
  return [...new Set(words.map(normalizeWord))];
}

export function getMaxScore(puzzle: Puzzle): number {
  return getAllWords(puzzle).reduce((sum, word) => sum + scoreWord(puzzle, word), 0);
}

export function getScore(puzzle: Puzzle, found: readonly string[]): number {
  return found.reduce((sum, word) => sum + scoreWord(puzzle, word), 0);
}

/**
 * Checks a guess against the rules and the word list.
 * Rule violations come before "not in list" so feedback can be specific.
 */
export function evaluateGuess(
  puzzle: Puzzle,
  guess: string,
  found: readonly string[],
): GuessResult {
  const word = normalizeWord(guess);
  const letters = getPuzzleLetters(puzzle);

  if (Array.from(word).length < MIN_WORD_LENGTH) {
    return { kind: 'too_short' };
  }
  if (!word.includes(letters[0])) {
    return { kind: 'missing_center' };
  }
  if (!usesOnlyLetters(word, letters)) {
    return { kind: 'invalid_letters' };
  }
  if (found.some((entry) => normalizeWord(entry) === word)) {
    return { kind: 'already_found' };
  }
  if (!getAllWords(puzzle).includes(word)) {
    return { kind: 'not_in_list' };
  }

  return {
    kind: 'found',
    word,
    points: scoreWord(puzzle, word),
    isPangram: isPangram(word, letters),
    bonus: findBonus(puzzle, word),
  };
}

/** Hint for a word not found yet, e.g. "BRUST" → "B _ _ _ _". */
export function maskWord(word: string): string {
  return Array.from(normalizeWord(word))
    .map((char, index) => (index === 0 ? char : '_'))
    .join(' ');
}
