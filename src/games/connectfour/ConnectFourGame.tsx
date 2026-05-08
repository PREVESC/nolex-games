import { useMemo, useState } from 'react';
import { GameProps } from '../types';

type Disc = 0 | 1 | 2;
const ROWS = 6;
const COLS = 7;

export function ConnectFourGame({ t, onBack }: GameProps) {
  const [board, setBoard] = useState<Disc[][]>(createBoard);
  const winner = useMemo(() => getWinner(board), [board]);
  const full = board.every((row) => row.every((cell) => cell !== 0));

  function reset() {
    setBoard(createBoard());
  }

  function drop(col: number) {
    if (winner || full || !canDrop(board, col)) return;
    let next = dropDisc(board, col, 1);
    if (!getWinner(next) && !next.every((row) => row.every((cell) => cell !== 0))) {
      const aiCol = chooseAiColumn(next);
      next = dropDisc(next, aiCol, 2);
    }
    setBoard(next);
  }

  const status = winner === 1 ? t('youWin') : winner === 2 ? t('youLose') : full ? t('drawGame') : `${t('turn')}: ${t('player')}`;

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('connectFour')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="connect-board">
          {board.map((row, y) => row.map((cell, x) => (
            <button key={`${x}-${y}`} className="connect-cell" onClick={() => drop(x)} aria-label={`column ${x + 1}`}>
              <span className={cell === 1 ? 'disc player-disc' : cell === 2 ? 'disc ai-disc' : 'disc'} />
            </button>
          )))}
        </div>
        <aside className="side-panel">
          <div className="info-card">
            <h2>{status}</h2>
            <p>{t('tapColumn')}</p>
          </div>
          <div className="mobile-controls">
            {Array.from({ length: COLS }, (_, index) => <button key={index} onClick={() => drop(index)}>{index + 1}</button>)}
          </div>
        </aside>
      </div>
    </section>
  );
}

function createBoard(): Disc[][] {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => 0 as Disc));
}

function canDrop(board: Disc[][], col: number) {
  return board[0][col] === 0;
}

function dropDisc(board: Disc[][], col: number, disc: Disc) {
  const next = board.map((row) => [...row] as Disc[]);
  for (let row = ROWS - 1; row >= 0; row -= 1) {
    if (next[row][col] === 0) {
      next[row][col] = disc;
      break;
    }
  }
  return next;
}

function getWinner(board: Disc[][]): Disc {
  const directions = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const disc = board[y][x];
      if (!disc) continue;
      for (const [dx, dy] of directions) {
        let count = 0;
        for (let step = 0; step < 4; step += 1) {
          const nx = x + dx * step;
          const ny = y + dy * step;
          if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS && board[ny][nx] === disc) count += 1;
        }
        if (count === 4) return disc;
      }
    }
  }
  return 0;
}

function chooseAiColumn(board: Disc[][]) {
  const valid = Array.from({ length: COLS }, (_, col) => col).filter((col) => canDrop(board, col));
  for (const disc of [2, 1] as Disc[]) {
    for (const col of valid) {
      if (getWinner(dropDisc(board, col, disc)) === disc) return col;
    }
  }
  const centerOrder = [3, 2, 4, 1, 5, 0, 6].filter((col) => valid.includes(col));
  return centerOrder[0] ?? valid[0] ?? 0;
}
