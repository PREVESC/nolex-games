import { useMemo, useState } from 'react';
import { GameProps } from '../types';

type Cell = { mine: boolean; revealed: boolean; flagged: boolean; count: number };
const SIZE = 8;
const MINES = 10;

export function MinesweeperGame({ t, onBack }: GameProps) {
  const [board, setBoard] = useState<Cell[][]>(createBoard);
  const [flagMode, setFlagMode] = useState(false);
  const [lost, setLost] = useState(false);
  const won = useMemo(() => board.flat().every((cell) => cell.mine || cell.revealed), [board]);
  const flags = board.flat().filter((cell) => cell.flagged).length;

  function reset() {
    setBoard(createBoard());
    setLost(false);
    setFlagMode(false);
  }

  function toggleFlag(x: number, y: number) {
    if (won || lost) return;
    setBoard((current) => current.map((row, rowY) => row.map((cell, colX) => rowY === y && colX === x && !cell.revealed ? { ...cell, flagged: !cell.flagged } : cell)));
  }

  function handleCell(x: number, y: number) {
    if (won || lost) return;
    if (flagMode) {
      toggleFlag(x, y);
      return;
    }
    const cell = board[y][x];
    if (cell.flagged || cell.revealed) return;
    if (cell.mine) {
      setLost(true);
      setBoard((current) => current.map((row) => row.map((item) => item.mine ? { ...item, revealed: true } : item)));
      return;
    }
    setBoard(revealCells(board, x, y));
  }

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('minesweeper')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="mines-board">
          {board.map((row, y) => row.map((cell, x) => (
            <button key={`${x}-${y}`} className={`mine-cell ${cell.revealed ? 'revealed' : ''}`} onClick={() => handleCell(x, y)} onContextMenu={(event) => { event.preventDefault(); toggleFlag(x, y); }}>
              {cell.revealed ? (cell.mine ? '💣' : cell.count || '') : cell.flagged ? '🚩' : ''}
            </button>
          )))}
        </div>
        <aside className="side-panel">
          <div className="info-card score-card">
            <h2>{won ? t('youWin') : lost ? t('gameOver') : t('minesweeper')}</h2>
            <p>{t('flag')}: <strong>{flags}/{MINES}</strong></p>
          </div>
          <div className="info-card controls-stack">
            <label className="checkbox-row"><input type="checkbox" checked={flagMode} onChange={(event) => setFlagMode(event.target.checked)} /> {t('flagMode')}</label>
            <button onClick={reset}>{t('restart')}</button>
          </div>
          <div className="info-card"><h2>{t('controls')}</h2><p>{t('tapMine')}</p></div>
        </aside>
      </div>
    </section>
  );
}

function createBoard(): Cell[][] {
  const board: Cell[][] = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => ({ mine: false, revealed: false, flagged: false, count: 0 })));
  const positions = Array.from({ length: SIZE * SIZE }, (_, index) => index).sort(() => Math.random() - 0.5).slice(0, MINES);
  for (const index of positions) board[Math.floor(index / SIZE)][index % SIZE].mine = true;
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      board[y][x].count = neighbors(x, y).filter(([nx, ny]) => board[ny][nx].mine).length;
    }
  }
  return board;
}

function neighbors(x: number, y: number) {
  const result: [number, number][] = [];
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (!dx && !dy) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) result.push([nx, ny]);
    }
  }
  return result;
}

function revealCells(board: Cell[][], startX: number, startY: number) {
  const next = board.map((row) => row.map((cell) => ({ ...cell })));
  const stack: [number, number][] = [[startX, startY]];
  while (stack.length) {
    const [x, y] = stack.pop()!;
    const cell = next[y][x];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (cell.count === 0 && !cell.mine) {
      for (const spot of neighbors(x, y)) stack.push(spot);
    }
  }
  return next;
}
