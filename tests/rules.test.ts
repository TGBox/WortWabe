import { describe, expect, it } from 'vitest';
import {
  evaluateGuess,
  getMaxScore,
  getScore,
  isPangram,
  maskWord,
  normalizeWord,
  scoreWord,
} from '../src/domain/rules';
import { validatePuzzle } from '../src/domain/validatePuzzle';
import type { Puzzle } from '../src/domain/types';

const puzzle: Puzzle = {
  id: 'test',
  title: 'Test',
  letters: 'SPRCHE',
  center: 'A',
  words: ['HASE', 'SACHE', 'SPRACHE', 'AAS'],
  bonus: [{ word: 'SCHAH', note: 'Bonus!', extraPoints: 3 }],
};

describe('normalizeWord', () => {
  it('uppercases but keeps ß', () => {
    expect(normalizeWord(' straße ')).toBe('STRAßE');
  });
});

describe('scoring', () => {
  it('scores by length', () => {
    expect(scoreWord(puzzle, 'AAS')).toBe(1);
    expect(scoreWord(puzzle, 'HASE')).toBe(2);
    expect(scoreWord(puzzle, 'SACHE')).toBe(5);
  });
  it('adds the pangram bonus', () => {
    expect(isPangram('SPRACHE', ['A', 'S', 'P', 'R', 'C', 'H', 'E'])).toBe(true);
    expect(scoreWord(puzzle, 'SPRACHE')).toBe(7 + 7);
  });
  it('adds extra points for bonus words', () => {
    expect(scoreWord(puzzle, 'SCHAH')).toBe(5 + 3);
  });
  it('sums scores', () => {
    expect(getScore(puzzle, ['HASE', 'AAS'])).toBe(3);
    expect(getMaxScore(puzzle)).toBe(2 + 5 + 14 + 1 + 8);
  });
});

describe('evaluateGuess', () => {
  it('reports rule violations', () => {
    expect(evaluateGuess(puzzle, 'HA', []).kind).toBe('too_short');
    expect(evaluateGuess(puzzle, 'ESCHE', []).kind).toBe('missing_center');
    expect(evaluateGuess(puzzle, 'HAUS', []).kind).toBe('invalid_letters');
    expect(evaluateGuess(puzzle, 'hase', ['HASE']).kind).toBe('already_found');
    expect(evaluateGuess(puzzle, 'PASS', []).kind).toBe('not_in_list');
  });
  it('accepts listed words', () => {
    const result = evaluateGuess(puzzle, 'sprache', []);
    expect(result).toMatchObject({ kind: 'found', word: 'SPRACHE', isPangram: true });
  });
  it('reveals bonus words', () => {
    const result = evaluateGuess(puzzle, 'schah', []);
    expect(result).toMatchObject({ kind: 'found', bonus: { note: 'Bonus!' } });
  });
});

describe('maskWord', () => {
  it('shows only the first letter', () => {
    expect(maskWord('hase')).toBe('H _ _ _');
  });
});

describe('validatePuzzle', () => {
  it('accepts a valid puzzle', () => {
    expect(validatePuzzle(puzzle)).toEqual([]);
  });
  it('finds broken puzzles', () => {
    const broken: Puzzle = { ...puzzle, letters: 'SPRCHA', words: ['HASE', 'HASE', 'ESCHE', 'HAUS'] };
    const problems = validatePuzzle(broken);
    expect(problems.join('\n')).toMatch(/nur einmal/);
    expect(problems.join('\n')).toMatch(/doppelt/);
    expect(problems.join('\n')).toMatch(/Mitte/);
    expect(problems.join('\n')).toMatch(/nicht in den Waben/);
  });
});
