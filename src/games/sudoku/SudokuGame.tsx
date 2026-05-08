import { useMemo, useState } from 'react';
import { GameProps } from '../types';

const puzzle = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9]
];

const solution = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9]
];

export function SudokuGame({ t, onBack }: GameProps) {
  const [grid, setGrid] = useState(() => puzzle.map((row) => [...row]));
  const [selectedNumber, setSelectedNumber] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const solved = useMemo(() => grid.every((row, y) => row.every((cell, x) => cell === solution[y][x])), [grid]);

  function reset() {
    setGrid(puzzle.map((row) => [...row]));
    setSelectedNumber(1);
    setMistakes(0);
  }

  function fill(x: number, y: number) {
    if (puzzle[y][x] || solved) return;
    if (solution[y][x] !== selectedNumber) {
      setMistakes((value) => value + 1);
      return;
    }
    setGrid((current) => current.map((row, rowY) => row.map((cell, colX) => rowY === y && colX === x ? selectedNumber : cell)));
  }

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('sudoku')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="sudoku-board">
          {grid.map((row, y) => row.map((cell, x) => <button key={`${x}-${y}`} className={`sudoku-cell ${puzzle[y][x] ? 'fixed' : ''}`} onClick={() => fill(x, y)}>{cell || ''}</button>))}
        </div>
        <aside className="side-panel">
          <div className="info-card score-card"><h2>{solved ? t('solved') : t('sudoku')}</h2><p>{t('mistakes')}: <strong>{mistakes}</strong></p></div>
          <div className="number-pad">
            {Array.from({ length: 9 }, (_, index) => <button key={index} className={selectedNumber === index + 1 ? 'active' : ''} onClick={() => setSelectedNumber(index + 1)}>{index + 1}</button>)}
          </div>
          <div className="info-card"><h2>{t('controls')}</h2><p>{t('chooseNumber')}</p></div>
        </aside>
      </div>
    </section>
  );
}
