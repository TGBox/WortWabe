// Creates a new puzzle file in src/data/puzzles/ from the word lists in wortlisten/.
//
//   npm run raetsel:neu                      → random puzzle (built around a pangram)
//   npm run raetsel:neu -- SPRACHE A         → letters of SPRACHE, center A
//   npm run raetsel:neu -- SPRACHE A --titel "Sprachlos" --probe
//
// --probe only prints the result without writing a file.
import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadDictionary, normalizeWord } from './wordlist-utils.mjs';

const MIN_WORDS = 15;
const MAX_WORDS = 70;
const root = new URL('..', import.meta.url);
const puzzleDir = new URL('src/data/puzzles/', root);

function parseArgs(argv) {
  const options = { positional: [], title: undefined, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--titel') options.title = argv[++i];
    else if (argv[i] === '--probe') options.dryRun = true;
    else options.positional.push(argv[i]);
  }
  return options;
}

const distinct = (word) => [...new Set(Array.from(word))];

function wordsFor(dictionary, letters, center) {
  const allowed = new Set(letters);
  return dictionary.filter(
    (word) => word.includes(center) && Array.from(word).every((char) => allowed.has(char)),
  );
}

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

const options = parseArgs(process.argv.slice(2));
const dictionary = loadDictionary(fileURLToPath(new URL('wortlisten', root)));
let letters;
let center;

if (options.positional.length > 0) {
  const [lettersArg, centerArg] = options.positional.map(normalizeWord);
  letters = distinct(lettersArg ?? '');
  center = centerArg;
  if (letters.length !== 7) fail(`Es braucht genau 7 verschiedene Buchstaben, „${lettersArg}“ hat ${letters.length}.`);
  if (!center || !letters.includes(center)) fail('Die Mitte muss einer der 7 Buchstaben sein.');
} else {
  const pangramWords = dictionary.filter((word) => distinct(word).length === 7);
  const candidates = [];
  for (let attempt = 0; attempt < 200 && candidates.length === 0; attempt++) {
    const pick = distinct(pangramWords[Math.floor(Math.random() * pangramWords.length)]);
    for (const c of pick) {
      const count = wordsFor(dictionary, pick, c).length;
      if (count >= MIN_WORDS && count <= MAX_WORDS) candidates.push({ letters: pick, center: c });
    }
  }
  if (candidates.length === 0) fail('Kein passendes Rätsel gefunden. Versuch es noch einmal.');
  ({ letters, center } = candidates[Math.floor(Math.random() * candidates.length)]);
}

const words = wordsFor(dictionary, letters, center);
const pangrams = words.filter((word) => distinct(word).length === 7);
const existing = readdirSync(puzzleDir).filter((name) => name.endsWith('.json'));
const number = String(existing.length + 1).padStart(3, '0');
const title = options.title ?? `Rätsel ${Number(number)}`;
const slug = title
  .toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const id = `${number}-${slug}`;
const puzzle = {
  id,
  title,
  letters: letters.filter((l) => l !== center).join(''),
  center,
  words,
  bonus: [],
};

console.log(`Mitte ${center}, außen ${puzzle.letters}: ${words.length} Wörter, Pangramme: ${pangrams.join(', ') || '–'}`);
console.log(words.join(' '));
if (pangrams.length === 0) console.warn('⚠ Kein Pangramm – das Rätsel funktioniert, ist aber weniger reizvoll.');
if (words.length < MIN_WORDS) console.warn(`⚠ Nur ${words.length} Wörter – eher wenig.`);

if (!options.dryRun) {
  writeFileSync(new URL(`${id}.json`, puzzleDir), `${JSON.stringify(puzzle, null, 2)}\n`);
  console.log(`✓ Gespeichert: src/data/puzzles/${id}.json`);
  console.log('  Tipp: Unpassende Wörter dort löschen (oder in wortlisten/gesperrt.txt eintragen)');
  console.log('  und versteckte Boni unter "bonus" ergänzen, z. B. { "word": "…", "note": "…", "extraPoints": 3 }.');
}
