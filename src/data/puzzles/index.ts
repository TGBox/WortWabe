import type { Puzzle } from '../../domain/types';

/**
 * Every JSON file in this folder is one puzzle. To add a puzzle, drop a new
 * file here; it shows up automatically, sorted by file name.
 */
const modules = import.meta.glob<Puzzle>('./*.json', { eager: true, import: 'default' });

export const puzzles: readonly Puzzle[] = Object.keys(modules)
  .sort()
  .map((path) => modules[path]);
