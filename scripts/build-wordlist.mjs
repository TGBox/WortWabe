// Rebuilds wortlisten/basis.txt (rarely needed; basis.txt is committed):
//  - ngerman (igerman98 by Björn Jacke, GPL-2+): which words exist and are spelled right.
//    Get it from the Debian/Ubuntu package "wngerman" (/usr/share/dict/ngerman).
//  - hermitdave/FrequencyWords (OpenSubtitles 2018, downloaded): how common they are.
// Only words in ngerman that are also among the TOP_N most frequent are kept.
// Usage: npm run wortliste:bauen -- <path/to/ngerman> [30000]
import { readFileSync, writeFileSync } from 'node:fs';
import { VALID_WORD, normalizeWord } from './wordlist-utils.mjs';

const [ngermanPath, topArg] = process.argv.slice(2);
if (!ngermanPath) {
  console.error('Pfad zur ngerman-Datei fehlt: npm run wortliste:bauen -- <pfad/zu/ngerman> [30000]');
  process.exit(1);
}
const TOP_N = Number(topArg ?? 30000);
const FREQ_URL =
  'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/de/de_50k.txt';

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download fehlgeschlagen (${response.status}): ${url}`);
  return response.text();
}

const wordsText = readFileSync(ngermanPath, 'utf8');
const freqText = await fetchText(FREQ_URL);
const frequent = new Set(
  freqText
    .split(/\r?\n/)
    .slice(0, TOP_N)
    .map((line) => normalizeWord(line.split(' ')[0] ?? '')),
);
const words = new Set();
for (const line of wordsText.split(/\r?\n/)) {
  // Skip abbreviations like "MDR" (written all uppercase in ngerman).
  if (line.length > 1 && line === line.toUpperCase()) continue;
  const word = normalizeWord(line);
  if (VALID_WORD.test(word) && frequent.has(word)) words.add(word);
}
const sorted = [...words].sort((a, b) => a.localeCompare(b, 'de'));
const header = [
  '# Automatisch erzeugt mit `npm run wortliste:bauen` – nicht von Hand bearbeiten.',
  '# Eigene Wörter gehören in eigene.txt, unerwünschte in gesperrt.txt.',
  `# Quellen: ngerman (igerman98) ∩ die ${TOP_N} häufigsten Wörter aus hermitdave/FrequencyWords.`,
  '# Lizenzen: siehe wortlisten/QUELLEN.md',
];
writeFileSync(new URL('../wortlisten/basis.txt', import.meta.url), [...header, ...sorted, ''].join('\n'));
console.log(`basis.txt geschrieben: ${sorted.length} Wörter.`);
