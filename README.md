# WortWabe

Ein Kreuzworträtsel im Stil der Buchstabiene von Die ZEIT.

Modernes Web-Frontend mit **Vite**, **TypeScript** und **React 19**.

## Schnellstart

Voraussetzung: [Node.js](https://nodejs.org/) (Version >= 20)

```bash
# Abhängigkeiten installieren
npm install

# Lokalen Entwicklungsserver starten
npm run dev

# Tests mit Vitest ausführen
npm run test

# Produktions-Bundle bauen
npm run build

# Vorschau des Produktions-Builds
npm run preview

# Linter & Formatter ausführen
npm run lint
npm run format
```

## Projektstruktur

```text
WortWabe/
├── src/
│   ├── App.tsx│   ├── main.tsx│   └── style.css
├── tests/
│   └── App.test.tsx├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Neue Rätsel

```bash
# Zufälliges Rätsel rund um ein Pangramm erzeugen
npm run raetsel:neu

# Bestimmte Buchstaben (7 verschiedene) und Mitte
npm run raetsel:neu -- SPRACHE A --titel "Mein Rätsel"

# Nur anzeigen, nichts speichern
npm run raetsel:neu -- --probe
```

Das Rätsel landet als JSON in `src/data/puzzles/` und erscheint automatisch in der Auswahl. Dort kannst du unpassende Wörter löschen und unter `"bonus"` versteckte Boni eintragen:

```json
"bonus": [{ "word": "SCHAH", "note": "Ein Herrscher in der Wabe!", "extraPoints": 3 }]
```

## Wortlisten erweitern

- `wortlisten/eigene.txt`: Wörter, die zusätzlich gelten sollen
- `wortlisten/gesperrt.txt`: Wörter, die nie vorkommen sollen (z. B. Eigennamen)
- `wortlisten/basis.txt`: automatisch erzeugte Grundliste (siehe `wortlisten/QUELLEN.md`)

Ein Wort pro Zeile, `#` leitet einen Kommentar ein. Die Änderungen gelten für neu erzeugte Rätsel.
