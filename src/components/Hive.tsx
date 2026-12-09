interface HiveProps {
  readonly center: string;
  readonly outer: readonly string[];
  readonly onLetter: (letter: string) => void;
}

/** Radius of the outer ring relative to the hive size, in percent. */
const RING_RADIUS = 33;

/** Seven hexagonal tiles: the center letter surrounded by six outer letters. */
export function Hive({ center, outer, onLetter }: HiveProps) {
  return (
    <div className="hive" role="group" aria-label="Buchstabenwaben">
      {outer.map((letter, position) => {
        const angle = (position / outer.length) * Math.PI * 2 - Math.PI / 2;
        return (
          <button
            key={letter}
            type="button"
            className="tile"
            style={{
              left: `${50 + Math.cos(angle) * RING_RADIUS}%`,
              top: `${50 + Math.sin(angle) * RING_RADIUS}%`,
            }}
            onClick={() => onLetter(letter)}
          >
            {letter}
          </button>
        );
      })}
      <button
        type="button"
        className="tile is-center"
        style={{ left: '50%', top: '50%' }}
        onClick={() => onLetter(center)}
        aria-label={`${center} (Pflichtbuchstabe)`}
      >
        {center}
      </button>
    </div>
  );
}
