import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '../src/App';

function typeWord(word: string) {
  for (const letter of word) {
    fireEvent.keyDown(window, { key: letter });
  }
  fireEvent.keyDown(window, { key: 'Enter' });
}

describe('App', () => {
  beforeEach(() => localStorage.clear());

  it('lists puzzles and opens one', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Sprache'));
    expect(screen.getByRole('button', { name: 'Eingabe' })).toBeDefined();
  });

  it('accepts words, rejects misses and keeps progress', () => {
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByText('Sprache'));

    typeWord('hase');
    expect(screen.getByRole('status').textContent).toMatch(/\+2/);
    typeWord('esche');
    expect(screen.getByRole('status').textContent).toBe('Pflichtbuchstabe fehlt');
    expect(screen.getByText('HASE')).toBeDefined();

    unmount();
    render(<App />);
    fireEvent.click(screen.getByText('Sprache'));
    expect(screen.getByText('1 Wort gefunden')).toBeDefined();
  });

  it('shows the surprise for a bonus word', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Sprache'));
    typeWord('schah');
    expect(screen.getByRole('dialog', { name: 'Bonus gefunden' })).toBeDefined();
  });
});
