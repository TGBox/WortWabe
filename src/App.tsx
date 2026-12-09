import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="container">
      <h1>Willkommen bei WortWabe</h1>
      <p className="subtitle">Ein Kreuzworträtsel im Stil der Buchstabiene von Die ZEIT.</p>
      <div className="counter-box">
        <p>Aktueller Zählerstand: <strong>{count}</strong></p>
        <button onClick={() => setCount(count + 1)}>
          Klick mich (+1)
        </button>
      </div>
    </div>
  );
}
