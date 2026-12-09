// Shared helpers for the word list scripts (plain JS so they run with `node` alone).
import { readFileSync, existsSync } from 'node:fs';

/** Same normalization as src/domain/rules.ts: uppercase, but ß stays ß. */
export function normalizeWord(input) {
  return Array.from(input.trim())
    .map((char) => (char === 'ß' || char === 'ẞ' ? 'ß' : char.toUpperCase()))
    .join('');
}

const VALID_WORD = /^[A-ZÄÖÜß]{3,}$/u;

/** Reads a word file: one word per line, `#` starts a comment, empty lines are ignored. */
export function readWordFile(path) {
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((line) => normalizeWord(line.replace(/#.*/, '')))
    .filter((word) => VALID_WORD.test(word));
}

/** basis.txt + eigene.txt − gesperrt.txt, deduplicated and sorted. */
export function loadDictionary(dir) {
  const blocked = new Set(readWordFile(`${dir}/gesperrt.txt`));
  const words = [...readWordFile(`${dir}/basis.txt`), ...readWordFile(`${dir}/eigene.txt`)];
  return [...new Set(words)].filter((word) => !blocked.has(word)).sort((a, b) => a.localeCompare(b, 'de'));
}

export { VALID_WORD };
