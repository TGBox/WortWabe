interface HintTableProps {
  readonly openWords: readonly string[];
}

/** Open words counted by first letter (rows) and length (columns). */
export function HintTable({ openWords }: HintTableProps) {
  if (openWords.length === 0) {
    return <p className="hints-done">Alle Wörter gefunden!</p>;
  }
  const counts = new Map<string, Map<number, number>>();
  const lengths = new Set<number>();
  for (const word of openWords) {
    const chars = Array.from(word);
    lengths.add(chars.length);
    const row = counts.get(chars[0]) ?? new Map<number, number>();
    row.set(chars.length, (row.get(chars.length) ?? 0) + 1);
    counts.set(chars[0], row);
  }
  const columns = [...lengths].sort((a, b) => a - b);
  const rows = [...counts.keys()].sort((a, b) => a.localeCompare(b, 'de'));

  return (
    <>
      <p className="hints-label">Noch offen nach Anfangsbuchstabe und Länge:</p>
      <table className="hint-table">
        <thead>
          <tr>
            <th />
            {columns.map((length) => (
              <th key={length}>{length}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((letter) => (
            <tr key={letter}>
              <th>{letter}</th>
              {columns.map((length) => (
                <td key={length}>{counts.get(letter)?.get(length) ?? '·'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
