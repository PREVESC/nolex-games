import { useEffect, useMemo, useState } from 'react';
import { GameProps } from '../types';

type Grid = number[][];
type Direction = 'left' | 'right' | 'up' | 'down';

export function Twenty48Game({ t, onBack }: GameProps) {
  const [grid, setGrid] = useState<Grid>(() => addRandom(addRandom(emptyGrid())));
  const score = useMemo(() => grid.flat().reduce((sum, cell) => sum + cell, 0), [grid]);
  const best = useBestScore('nolex-best-2048', score);
  const won = grid.flat().some((cell) => cell >= 2048);
  const over = !canMove(grid);

  function reset() {
    setGrid(addRandom(addRandom(emptyGrid())));
  }

  function move(direction: Direction) {
    if (over) return;
    const moved = moveGrid(grid, direction);
    if (!sameGrid(grid, moved)) setGrid(addRandom(moved));
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft') move('left');
      if (event.key === 'ArrowRight') move('right');
      if (event.key === 'ArrowUp') move('up');
      if (event.key === 'ArrowDown') move('down');
      if (event.key.toLowerCase() === 'r') reset();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('twenty48')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="grid-2048">
          {grid.flatMap((row, y) => row.map((cell, x) => <div key={`${x}-${y}`} className={`tile-2048 tile-${cell}`}>{cell || ''}</div>))}
        </div>
        <aside className="side-panel">
          <div className="info-card score-card">
            <h2>{won ? t('youWin') : over ? t('gameOver') : t('twenty48')}</h2>
            <p>{t('score')}: <strong>{score}</strong></p>
            <p>{t('best')}: <strong>{best}</strong></p>
          </div>
          <div className="mobile-controls dpad-controls">
            <span />
            <button onClick={() => move('up')}>↑</button>
            <span />
            <button onClick={() => move('left')}>←</button>
            <button onClick={reset}>{t('restart')}</button>
            <button onClick={() => move('right')}>→</button>
            <span />
            <button onClick={() => move('down')}>↓</button>
            <span />
          </div>
          <div className="info-card"><h2>{t('controls')}</h2><p>Une casillas iguales con las flechas o los botones.</p></div>
        </aside>
      </div>
    </section>
  );
}

function emptyGrid(): Grid {
  return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => 0));
}

function addRandom(grid: Grid) {
  const next = grid.map((row) => [...row]);
  const empty = next.flatMap((row, y) => row.map((cell, x) => cell === 0 ? { x, y } : null)).filter((item): item is { x: number; y: number } => Boolean(item));
  if (!empty.length) return next;
  const spot = empty[Math.floor(Math.random() * empty.length)];
  next[spot.y][spot.x] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function moveGrid(grid: Grid, direction: Direction) {
  const rotated = rotateForDirection(grid, direction);
  const moved = rotated.map((row) => mergeRow(row));
  return unrotateForDirection(moved, direction);
}

function mergeRow(row: number[]) {
  const values = row.filter(Boolean);
  const merged: number[] = [];
  for (let index = 0; index < values.length; index += 1) {
    if (values[index] === values[index + 1]) {
      merged.push(values[index] * 2);
      index += 1;
    } else {
      merged.push(values[index]);
    }
  }
  while (merged.length < 4) merged.push(0);
  return merged;
}

function rotateForDirection(grid: Grid, direction: Direction): Grid {
  if (direction === 'left') return grid.map((row) => [...row]);
  if (direction === 'right') return grid.map((row) => [...row].reverse());
  if (direction === 'up') return transpose(grid);
  return transpose(grid).map((row) => row.reverse());
}

function unrotateForDirection(grid: Grid, direction: Direction): Grid {
  if (direction === 'left') return grid;
  if (direction === 'right') return grid.map((row) => [...row].reverse());
  if (direction === 'up') return transpose(grid);
  return transpose(grid.map((row) => [...row].reverse()));
}

function transpose(grid: Grid): Grid {
  return grid[0].map((_, x) => grid.map((row) => row[x]));
}

function sameGrid(a: Grid, b: Grid) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function canMove(grid: Grid) {
  if (grid.flat().some((cell) => cell === 0)) return true;
  return ['left', 'right', 'up', 'down'].some((direction) => !sameGrid(grid, moveGrid(grid, direction as Direction)));
}

function useBestScore(key: string, score: number) {
  const [best, setBest] = useState(() => Number(localStorage.getItem(key) || 0));
  useEffect(() => {
    if (score > best) {
      localStorage.setItem(key, String(score));
      setBest(score);
    }
  }, [score, best, key]);
  return best;
}
