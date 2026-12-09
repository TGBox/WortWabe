import { MIN_WORD_LENGTH, getPuzzleLetters, normalizeWord, usesOnlyLetters } from './rules';
import type { Puzzle } from './types';

/** Returns human-readable problems (German, shown to puzzle authors). Empty = valid. */
export function validatePuzzle(puzzle: Puzzle): string[] {
  const problems: string[] = [];
  const letters = getPuzzleLetters(puzzle);
  const center = letters[0];

  if (Array.from(normalizeWord(puzzle.center)).length !== 1) {
    problems.push('Die Mitte muss genau ein Buchstabe sein.');
  }
  if (letters.length !== 7) {
    problems.push(`Es braucht 6 äußere Buchstaben, gefunden: ${letters.length - 1}.`);
  }
  if (new Set(letters).size !== letters.length) {
    problems.push('Jeder Buchstabe darf nur einmal in den Waben stehen.');
  }

  const regular = puzzle.words.map(normalizeWord);
  for (const word of new Set(regular.filter((w, i) => regular.indexOf(w) !== i))) {
    problems.push(`„${word}“ steht doppelt in der Wortliste.`);
  }

  const all = [...puzzle.words, ...(puzzle.bonus ?? []).map((entry) => entry.word)];
  for (const raw of all) {
    const word = normalizeWord(raw);
    if (Array.from(word).length < MIN_WORD_LENGTH) {
      problems.push(`„${raw}“ ist kürzer als ${MIN_WORD_LENGTH} Buchstaben.`);
    }
    if (!word.includes(center)) {
      problems.push(`„${raw}“ enthält die Mitte „${center}“ nicht.`);
    }
    if (!usesOnlyLetters(word, letters)) {
      problems.push(`„${raw}“ nutzt Buchstaben, die nicht in den Waben stehen.`);
    }
  }
  return [...new Set(problems)];
}
