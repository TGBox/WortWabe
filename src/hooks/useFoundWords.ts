import { useCallback, useState } from 'react';

const STORAGE_PREFIX = 'wortwabe:found:';

export function loadFoundWords(puzzleId: string): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + puzzleId);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((w): w is string => typeof w === 'string') : [];
  } catch {
    return [];
  }
}

/** Found words of one puzzle, kept in localStorage so progress survives reloads. */
export function useFoundWords(puzzleId: string) {
  const [found, setFound] = useState<string[]>(() => loadFoundWords(puzzleId));

  const addWord = useCallback(
    (word: string) => {
      setFound((previous) => {
        const next = [...previous, word];
        localStorage.setItem(STORAGE_PREFIX + puzzleId, JSON.stringify(next));
        return next;
      });
    },
    [puzzleId],
  );

  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_PREFIX + puzzleId);
    setFound([]);
  }, [puzzleId]);

  return { found, addWord, reset };
}
