import { useEffect, useMemo, useState } from 'react';
import { GameProps } from '../types';

type Card = { id: number; symbol: string; matched: boolean };
const symbols = ['♟️', '🧱', '🐍', '🏓', '💣', '🔢', '⭐', '🎲'];

export function MemoryGame({ t, onBack }: GameProps) {
  const [cards, setCards] = useState<Card[]>(makeDeck);
  const [open, setOpen] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const solved = useMemo(() => cards.every((card) => card.matched), [cards]);

  function reset() {
    setCards(makeDeck());
    setOpen([]);
    setMoves(0);
  }

  function flip(index: number) {
    if (cards[index].matched || open.includes(index) || open.length >= 2) return;
    setOpen((items) => [...items, index]);
  }

  useEffect(() => {
    if (open.length !== 2) return;
    setMoves((value) => value + 1);
    const [first, second] = open;
    if (cards[first].symbol === cards[second].symbol) {
      window.setTimeout(() => {
        setCards((items) => items.map((card, index) => index === first || index === second ? { ...card, matched: true } : card));
        setOpen([]);
      }, 450);
    } else {
      const id = window.setTimeout(() => setOpen([]), 850);
      return () => window.clearTimeout(id);
    }
  }, [open, cards]);

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('memory')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="memory-board">
          {cards.map((card, index) => {
            const visible = card.matched || open.includes(index);
            return <button key={card.id} className={`memory-card ${visible ? 'open' : ''}`} onClick={() => flip(index)}>{visible ? card.symbol : '?'}</button>;
          })}
        </div>
        <aside className="side-panel">
          <div className="info-card score-card">
            <h2>{solved ? t('solved') : t('memory')}</h2>
            <p>{t('moves')}: <strong>{moves}</strong></p>
          </div>
          <div className="info-card"><h2>{t('controls')}</h2><p>{t('tapCard')}</p></div>
        </aside>
      </div>
    </section>
  );
}

function makeDeck(): Card[] {
  return shuffle([...symbols, ...symbols].map((symbol, index) => ({ id: index + Math.random(), symbol, matched: false })));
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}
