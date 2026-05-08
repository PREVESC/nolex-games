import { useMemo, useState } from 'react';
import { GameProps } from '../types';

type Piece = { color: 'w' | 'b'; king: boolean } | null;
type Move = { fromX: number; fromY: number; toX: number; toY: number; captureX?: number; captureY?: number };
const SIZE = 8;

export function CheckersGame({ t, onBack }: GameProps) {
  const [board, setBoard] = useState<Piece[][]>(createBoard);
  const [selected, setSelected] = useState<{ x: number; y: number } | null>(null);
  const userMoves = useMemo(() => legalMoves(board, 'w'), [board]);
  const legalTargets = selected ? userMoves.filter((move) => move.fromX === selected.x && move.fromY === selected.y) : [];
  const blackPieces = board.flat().filter((piece) => piece?.color === 'b').length;
  const whitePieces = board.flat().filter((piece) => piece?.color === 'w').length;

  function reset() {
    setBoard(createBoard());
    setSelected(null);
  }

  function clickCell(x: number, y: number) {
    const piece = board[y][x];
    if (piece?.color === 'w') {
      setSelected({ x, y });
      return;
    }
    if (!selected) return;
    const move = legalTargets.find((item) => item.toX === x && item.toY === y);
    if (!move) return;
    let next = applyMove(board, move);
    const aiMoves = legalMoves(next, 'b');
    if (aiMoves.length) {
      const captures = aiMoves.filter((item) => item.captureX !== undefined);
      next = applyMove(next, randomItem(captures.length ? captures : aiMoves));
    }
    setBoard(next);
    setSelected(null);
  }

  const status = blackPieces === 0 || legalMoves(board, 'b').length === 0 ? t('youWin') : whitePieces === 0 || userMoves.length === 0 ? t('youLose') : `${t('turn')}: ${t('player')}`;

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('checkers')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="checkers-board">
          {board.map((row, y) => row.map((piece, x) => {
            const dark = (x + y) % 2 === 1;
            const target = legalTargets.some((move) => move.toX === x && move.toY === y);
            const isSelected = selected?.x === x && selected.y === y;
            return (
              <button key={`${x}-${y}`} className={`checkers-cell ${dark ? 'dark' : 'light'} ${target ? 'legal' : ''} ${isSelected ? 'selected' : ''}`} onClick={() => clickCell(x, y)}>
                {piece && <span className={`checker ${piece.color === 'w' ? 'white-checker' : 'black-checker'}`}>{piece.king ? '★' : ''}</span>}
              </button>
            );
          }))}
        </div>
        <aside className="side-panel">
          <div className="info-card"><h2>{status}</h2><p>Selecciona una dama blanca y toca una casilla marcada.</p></div>
          <div className="info-card score-card"><p>{t('player')}: <strong>{whitePieces}</strong></p><p>{t('computer')}: <strong>{blackPieces}</strong></p></div>
        </aside>
      </div>
    </section>
  );
}

function createBoard(): Piece[][] {
  return Array.from({ length: SIZE }, (_, y) => Array.from({ length: SIZE }, (_, x) => {
    if ((x + y) % 2 === 0) return null;
    if (y < 3) return { color: 'b', king: false };
    if (y > 4) return { color: 'w', king: false };
    return null;
  }));
}

function legalMoves(board: Piece[][], color: 'w' | 'b'): Move[] {
  const moves: Move[] = [];
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const piece = board[y][x];
      if (!piece || piece.color !== color) continue;
      const dirs = piece.king ? [-1, 1] : [color === 'w' ? -1 : 1];
      for (const dy of dirs) {
        for (const dx of [-1, 1]) {
          const nx = x + dx;
          const ny = y + dy;
          if (inBoard(nx, ny) && !board[ny][nx]) moves.push({ fromX: x, fromY: y, toX: nx, toY: ny });
          const cx = x + dx;
          const cy = y + dy;
          const tx = x + dx * 2;
          const ty = y + dy * 2;
          if (inBoard(tx, ty) && board[cy]?.[cx]?.color && board[cy][cx]?.color !== color && !board[ty][tx]) {
            moves.push({ fromX: x, fromY: y, toX: tx, toY: ty, captureX: cx, captureY: cy });
          }
        }
      }
    }
  }
  const captures = moves.filter((move) => move.captureX !== undefined);
  return captures.length ? captures : moves;
}

function applyMove(board: Piece[][], move: Move) {
  const next = board.map((row) => row.map((piece) => piece ? { ...piece } : null));
  const piece = next[move.fromY][move.fromX];
  next[move.fromY][move.fromX] = null;
  if (move.captureX !== undefined && move.captureY !== undefined) next[move.captureY][move.captureX] = null;
  if (piece && ((piece.color === 'w' && move.toY === 0) || (piece.color === 'b' && move.toY === SIZE - 1))) piece.king = true;
  next[move.toY][move.toX] = piece;
  return next;
}

function inBoard(x: number, y: number) {
  return x >= 0 && x < SIZE && y >= 0 && y < SIZE;
}

function randomItem<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}
