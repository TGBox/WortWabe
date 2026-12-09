/** A hidden bonus: finding this word triggers a small surprise. */
export interface BonusWord {
  readonly word: string;
  /** Short line shown when the bonus is found. */
  readonly note?: string;
  /** Extra points on top of the normal word score. */
  readonly extraPoints?: number;
}

/** One playable puzzle, stored as a JSON file in src/data/puzzles/. */
export interface Puzzle {
  readonly id: string;
  readonly title: string;
  /** The six outer tiles, e.g. "AELNRT". */
  readonly letters: string;
  /** The center tile; every word must contain it. */
  readonly center: string;
  /** All words that count. */
  readonly words: readonly string[];
  /** Hidden bonus words (they count as valid words, too). */
  readonly bonus?: readonly BonusWord[];
}
