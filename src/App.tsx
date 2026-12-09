import { useState } from 'react';
import { Game } from './components/Game';
import { PuzzlePicker } from './components/PuzzlePicker';
import { puzzles } from './data/puzzles';
import { loadFoundWords } from './hooks/useFoundWords';

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = puzzles.find((puzzle) => puzzle.id === selectedId);

  if (selected) {
    return <Game key={selected.id} puzzle={selected} onBack={() => setSelectedId(null)} />;
  }
  return (
    <PuzzlePicker
      puzzles={puzzles}
      onSelect={(puzzle) => setSelectedId(puzzle.id)}
      loadFound={loadFoundWords}
    />
  );
}
