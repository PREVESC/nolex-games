import { useMemo, useState } from 'react';
import { GameProps } from '../types';

type Cell = 0 | 1 | 2;
type Move = { x: number; y: number; flips: [number, number][] };
const SIZE = 8;
const directions = [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => [dx, dy] as [number, number])).filter(([dx, dy]) => dx || dy);

export function ReversiGame({ t, onBack }: GameProps) {
  const [board, setBoard] = useState<Cell[][]>(createBoard);
  const legal = useMemo(() => legalMoves(board, 1), [board]);
  const counts = board.flat().reduce((acc, cell) => ({ black: acc.black + (cell === 1 ? 1 : 0), white: acc.white + (cell === 2 ? 1 : 0) }), { black: 0, white: 0 });
  const finished = legal.length === 0 && legalMoves(board, 2).length === 0;

  function reset() {
    setBoard(createBoard());
  }

  function play(x: number, y: number) {
    const move = legal.find((item) => item.x === x && item.y === y);
    if (!move || finished) return;
    let next = applyMove(board, move, 1);
    const aiMoves = legalMoves(next, 2);
    if (aiMoves.length) {
      const aiMove = [...aiMoves].sort((a, b) => b.flips.length - a.flips.length)[0];
      next = applyMove(next, aiMove, 2);
    }
    setBoard(next);
  }

  const status = finished ? (counts.black > counts.white ? t('youWin') : counts.white > counts.black ? t('youLose') : t('drawGame')) : legal.length ? `${t('turn')}: ${t('player')}` : t('noMoves');
  const legalSet = new Set(legal.map((move) => `${move.x}-${move.y}`));

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('reversi')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="reversi-board">
          {board.map((row, y) => row.map((cell, x) => <button key={`${x}-${y}`} className={`reversi-cell ${legalSet.has(`${x}-${y}`) ? 'legal' : ''}`} onClick={() => play(x, y)}>{cell ? <span className={cell === 1 ? 'reversi-disc black' : 'reversi-disc white'} /> : ''}</button>))}
        </div>
        <aside className="side-panel">
          <div className="info-card"><h2>{status}</h2><p>Coloca una ficha negra para rodear fichas blancas.</p></div>
          <div className="info-card score-card"><p>{t('player')}: <strong>{counts.black}</strong></p><p>{t('computer')}: <strong>{counts.white}</strong></p></div>
        </aside>
      </div>
    </section>
  );
}

function createBoard(): Cell[][] {
  const board: Cell[][] = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => 0 as Cell));
  board[3][3] = 2; board[3][4] = 1; board[4][3] = 1; board[4][4] = 2;
  return board;
}

function legalMoves(board: Cell[][], player: Cell): Move[] {
  const opponent = player === 1 ? 2 : 1;
  const moves: Move[] = [];
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (board[y][x]) continue;
      const flips: [number, number][] = [];
      for (const [dx, dy] of directions) {
        const line: [number, number][] = [];
        let nx = x + dx;
        let ny = y + dy;
        while (inBoard(nx, ny) && board[ny][nx] === opponent) {
          line.push([nx, ny]);
          nx += dx;
          ny += dy;
        }
        if (line.length && inBoard(nx, ny) && board[ny][nx] === player) flips.push(...line);
      }
      if (flips.length) moves.push({ x, y, flips });
    }
  }
  return moves;
}

function applyMove(board: Cell[][], move: Move, player: Cell) {
  const next = board.map((row) => [...row] as Cell[]);
  next[move.y][move.x] = player;
  for (const [x, y] of move.flips) next[y][x] = player;
  return next;
}

function inBoard(x: number, y: number) {
  return x >= 0 && x < SIZE && y >= 0 && y < SIZE;
}
