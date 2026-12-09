import { getMaxScore, getScore, normalizeWord } from '../domain/rules';
import { getRank } from '../domain/ranks';
import type { Puzzle } from '../domain/types';

interface PuzzlePickerProps {
  readonly puzzles: readonly Puzzle[];
  readonly onSelect: (puzzle: Puzzle) => void;
  readonly loadFound: (puzzleId: string) => string[];
}

export function PuzzlePicker({ puzzles, onSelect, loadFound }: PuzzlePickerProps) {
  return (
    <main className="picker">
      <h1>WortWabe</h1>
      <p className="subtitle">Bilde Wörter aus den Waben. Der Buchstabe in der Mitte muss immer dabei sein.</p>
      <ul className="puzzle-list">
        {puzzles.map((puzzle) => {
          const found = loadFound(puzzle.id);
          const score = getScore(puzzle, found);
          const max = getMaxScore(puzzle);
          return (
            <li key={puzzle.id}>
              <button type="button" className="puzzle-card" onClick={() => onSelect(puzzle)}>
                <span className="puzzle-letters" aria-hidden="true">
                  <strong>{normalizeWord(puzzle.center)}</strong>
                  {normalizeWord(puzzle.letters)}
                </span>
                <span className="puzzle-title">{puzzle.title}</span>
                <span className="puzzle-progress">
                  {found.length > 0 ? `${getRank(score, max)} · ${score} / ${max}` : 'Neu'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
