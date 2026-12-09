import { describe, expect, it } from 'vitest';
import { puzzles } from '../src/data/puzzles';
import { validatePuzzle } from '../src/domain/validatePuzzle';

describe('puzzle files', () => {
  it('has at least one puzzle', () => {
    expect(puzzles.length).toBeGreaterThan(0);
  });
  it('uses unique ids', () => {
    const ids = puzzles.map((puzzle) => puzzle.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it.each(puzzles.map((puzzle) => [puzzle.id, puzzle] as const))('%s is valid', (_id, puzzle) => {
    expect(validatePuzzle(puzzle)).toEqual([]);
  });
});
