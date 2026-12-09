import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  evaluateGuess,
  findBonus,
  getMaxScore,
  getScore,
  normalizeWord,
  type GuessResult,
} from '../domain/rules';
import { getRank } from '../domain/ranks';
import type { BonusWord, Puzzle } from '../domain/types';
import { useFoundWords } from '../hooks/useFoundWords';
import { HintTable } from './HintTable';
import { Hive } from './Hive';

type Tone = 'good' | 'pangram' | 'bonus' | 'miss';

interface GameProps {
  readonly puzzle: Puzzle;
  readonly onBack: () => void;
}

const MISS_TEXT: Record<Exclude<GuessResult['kind'], 'found'>, string> = {
  too_short: 'Zu kurz',
  missing_center: 'Pflichtbuchstabe fehlt',
  invalid_letters: 'Falsche Buchstaben',
  already_found: 'Schon gefunden',
  not_in_list: 'Nicht in der Wortliste',
};

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function praise(points: number): string {
  if (points >= 7) return 'Super!';
  if (points >= 4) return 'Prima!';
  return 'Gut!';
}

export function Game({ puzzle, onBack }: GameProps) {
  const center = normalizeWord(puzzle.center);
  const [outer, setOuter] = useState(() => Array.from(normalizeWord(puzzle.letters)));
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; tone: Tone } | null>(null);
  const [shake, setShake] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [surprise, setSurprise] = useState<BonusWord | null>(null);
  const { found, addWord, reset } = useFoundWords(puzzle.id);

  const score = getScore(puzzle, found);
  const maxScore = Math.max(1, getMaxScore(puzzle));
  const regularWords = useMemo(() => puzzle.words.map(normalizeWord), [puzzle]);
  const openWords = regularWords.filter((word) => !found.includes(word));
  const bonusTotal = puzzle.bonus?.length ?? 0;
  const bonusFound = found.filter((word) => findBonus(puzzle, word)).length;

  const submit = useCallback(() => {
    if (!input) return;
    const result = evaluateGuess(puzzle, input, found);
    if (result.kind === 'found') {
      addWord(result.word);
      if (result.bonus) {
        setFeedback({ text: `Bonus! +${result.points}`, tone: 'bonus' });
        setSurprise(result.bonus);
      } else if (result.isPangram) {
        setFeedback({ text: `Pangramm! +${result.points}`, tone: 'pangram' });
      } else {
        setFeedback({ text: `${praise(result.points)} +${result.points}`, tone: 'good' });
      }
    } else {
      setFeedback({ text: MISS_TEXT[result.kind], tone: 'miss' });
      setShake(true);
    }
    setInput('');
  }, [input, puzzle, found, addWord]);

  useEffect(() => {
    const allowed = new Set([center, ...outer]);
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || surprise) return;
      if (event.key === 'Enter') {
        submit();
      } else if (event.key === 'Backspace') {
        setInput((value) => Array.from(value).slice(0, -1).join(''));
      } else if (Array.from(event.key).length === 1) {
        const letter = normalizeWord(event.key);
        if (allowed.has(letter)) setInput((value) => value + letter);
        else return;
      } else {
        return;
      }
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [center, outer, submit, surprise]);

  const sortedFound = [...found].sort((a, b) => a.localeCompare(b, 'de'));

  return (
    <main className="game">
      <header className="game-head">
        <button type="button" className="text-btn" onClick={onBack}>
          ← Alle Rätsel
        </button>
        <h1>{puzzle.title}</h1>
      </header>

      <section className="score" aria-label="Punktestand">
        <span className="rank">{getRank(score, maxScore)}</span>
        <div className="score-track">
          <div className="score-fill" style={{ transform: `scaleX(${score / maxScore})` }} />
        </div>
        <span className="score-label">
          {score} / {maxScore}
        </span>
      </section>

      <div
        className={`word-input${shake ? ' is-shaking' : ''}`}
        onAnimationEnd={() => setShake(false)}
        aria-live="polite"
        data-testid="word-input"
      >
        {input ? (
          Array.from(input).map((letter, index) => (
            <span key={index} className={letter === center ? 'is-center' : undefined}>
              {letter}
            </span>
          ))
        ) : (
          <span className="placeholder">Tippe oder schreibe ein Wort</span>
        )}
      </div>
      <p className={`feedback${feedback ? ` is-${feedback.tone}` : ''}`} role="status">
        {feedback?.text ?? ' '}
      </p>

      <Hive center={center} outer={outer} onLetter={(letter) => setInput((v) => v + letter)} />

      <div className="controls">
        <button
          type="button"
          className="control"
          onClick={() => setInput((value) => Array.from(value).slice(0, -1).join(''))}
        >
          Löschen
        </button>
        <button
          type="button"
          className="control"
          aria-label="Buchstaben mischen"
          onClick={() => setOuter((letters) => shuffled(letters))}
        >
          Mischen
        </button>
        <button type="button" className="control is-primary" onClick={submit}>
          Eingabe
        </button>
      </div>

      <section className="found">
        <div className="found-head">
          <span>{found.length === 1 ? '1 Wort' : `${found.length} Wörter`} gefunden</span>
          {bonusTotal > 0 && (
            <span className="bonus-count">
              ✨ {bonusFound} / {bonusTotal} Boni
            </span>
          )}
          <button type="button" className="text-btn" onClick={() => setShowHints((v) => !v)}>
            {showHints ? 'Tipps ausblenden' : `Tipp (noch ${openWords.length})`}
          </button>
        </div>
        {showHints && <HintTable openWords={openWords} />}
        <ul className="found-list">
          {sortedFound.length === 0 && <li className="found-empty">Noch nichts gefunden</li>}
          {sortedFound.map((word) => {
            const bonus = findBonus(puzzle, word);
            return (
              <li key={word}>
                {bonus ? (
                  <button type="button" className="word is-bonus" onClick={() => setSurprise(bonus)}>
                    {word}
                  </button>
                ) : (
                  <span className="word">{word}</span>
                )}
              </li>
            );
          })}
        </ul>
        {found.length > 0 && (
          <button type="button" className="text-btn reset" onClick={reset}>
            Rätsel zurücksetzen
          </button>
        )}
      </section>

      {surprise && (
        <div className="surprise" role="dialog" aria-modal="true" aria-label="Bonus gefunden">
          <div className="surprise-card">
            <p className="surprise-kicker">✨ Versteckter Bonus ✨</p>
            <p className="surprise-word">{normalizeWord(surprise.word)}</p>
            {surprise.note && <p className="surprise-note">{surprise.note}</p>}
            <button type="button" className="control is-primary" onClick={() => setSurprise(null)} autoFocus>
              Weiter
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
