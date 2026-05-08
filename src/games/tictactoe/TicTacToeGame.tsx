import { useMemo, useState } from 'react';
import { GameProps } from '../types';

type Mark = 'X' | 'O' | null;
const wins = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

export function TicTacToeGame({ t, onBack }: GameProps) {
  const [board, setBoard] = useState<Mark[]>(emptyBoard);
  const winner = useMemo(() => getWinner(board), [board]);
  const isFull = board.every(Boolean);

  function reset() {
    setBoard(emptyBoard());
  }

  function play(index: number) {
    if (board[index] || winner || isFull) return;
    const next = [...board];
    next[index] = 'X';
    if (!getWinner(next) && next.some((cell) => !cell)) {
      const ai = chooseAiMove(next);
      if (ai >= 0) next[ai] = 'O';
    }
    setBoard(next);
  }

  const status = winner === 'X' ? t('youWin') : winner === 'O' ? t('youLose') : isFull ? t('drawGame') : `${t('turn')}: ${t('player')}`;

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('ticTacToe')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="ttt-board">
          {board.map((cell, index) => (
            <button key={index} className="ttt-cell" onClick={() => play(index)}>{cell}</button>
          ))}
        </div>
        <aside className="side-panel">
          <div className="info-card">
            <h2>{status}</h2>
            <p>{t('keyboardTouchHint')}</p>
          </div>
          <div className="info-card">
            <h2>Tip</h2>
            <p>Intenta controlar el centro y crear dos amenazas a la vez.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function emptyBoard(): Mark[] {
  return Array.from({ length: 9 }, () => null);
}

function getWinner(board: Mark[]) {
  for (const [a, b, c] of wins) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return null;
}

function chooseAiMove(board: Mark[]) {
  const empty = board.map((cell, index) => cell ? -1 : index).filter((index) => index >= 0);
  for (const mark of ['O', 'X'] as const) {
    for (const index of empty) {
      const test = [...board];
      test[index] = mark;
      if (getWinner(test) === mark) return index;
    }
  }
  if (!board[4]) return 4;
  const corners = [0, 2, 6, 8].filter((index) => !board[index]);
  if (corners.length) return randomItem(corners);
  return empty.length ? randomItem(empty) : -1;
}

function randomItem<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}
