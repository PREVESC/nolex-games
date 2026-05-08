import { useEffect, useMemo, useState } from 'react';

const WIDTH = 10;
const HEIGHT = 20;

type Matrix = number[][];
type Point = { x: number; y: number };
type Piece = { matrix: Matrix; id: number };

const pieces: Piece[] = [
  { id: 1, matrix: [[1, 1, 1, 1]] },
  { id: 2, matrix: [[2, 0, 0], [2, 2, 2]] },
  { id: 3, matrix: [[0, 0, 3], [3, 3, 3]] },
  { id: 4, matrix: [[4, 4], [4, 4]] },
  { id: 5, matrix: [[0, 5, 5], [5, 5, 0]] },
  { id: 6, matrix: [[0, 6, 0], [6, 6, 6]] },
  { id: 7, matrix: [[7, 7, 0], [0, 7, 7]] }
];

export function TetrisGame({ t, onBack }: { t: (key: string) => string; onBack: () => void }) {
  const [board, setBoard] = useState(createEmptyBoard);
  const [piece, setPiece] = useState(randomPiece);
  const [position, setPosition] = useState<Point>({ x: 3, y: 0 });
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);

  const level = Math.floor(lines / 5) + 1;
  const speed = Math.max(120, 800 - level * 60);

  const visibleBoard = useMemo(() => mergeBoard(board, piece.matrix, position), [board, piece, position]);

  function startGame() {
    setBoard(createEmptyBoard());
    setPiece(randomPiece());
    setPosition({ x: 3, y: 0 });
    setRunning(true);
    setPaused(false);
    setGameOver(false);
    setScore(0);
    setLines(0);
  }

  function togglePause() {
    if (!running || gameOver) return;
    setPaused((value) => !value);
  }

  function move(dx: number, dy: number) {
    if (!running || paused || gameOver) return;
    const next = { x: position.x + dx, y: position.y + dy };
    if (!hasCollision(board, piece.matrix, next)) {
      setPosition(next);
      return;
    }
    if (dy > 0) lockPiece();
  }

  function rotate() {
    if (!running || paused || gameOver) return;
    const rotated = rotateMatrix(piece.matrix);
    const kicks = [0, -1, 1, -2, 2];
    for (const offset of kicks) {
      const next = { x: position.x + offset, y: position.y };
      if (!hasCollision(board, rotated, next)) {
        setPiece({ ...piece, matrix: rotated });
        setPosition(next);
        return;
      }
    }
  }

  function hardDrop() {
    if (!running || paused || gameOver) return;
    let next = { ...position };
    while (!hasCollision(board, piece.matrix, { x: next.x, y: next.y + 1 })) {
      next = { x: next.x, y: next.y + 1 };
    }
    setPosition(next);
    setTimeout(lockPiece, 0);
  }

  function lockPiece() {
    const merged = mergeBoard(board, piece.matrix, position);
    const cleared = clearLines(merged);
    const nextPiece = randomPiece();
    const nextPosition = { x: 3, y: 0 };

    setBoard(cleared.board);
    setScore((value) => value + 10 + cleared.lines * cleared.lines * 100);
    setLines((value) => value + cleared.lines);
    setPiece(nextPiece);
    setPosition(nextPosition);

    if (hasCollision(cleared.board, nextPiece.matrix, nextPosition)) {
      setRunning(false);
      setGameOver(true);
    }
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft') move(-1, 0);
      if (event.key === 'ArrowRight') move(1, 0);
      if (event.key === 'ArrowDown') move(0, 1);
      if (event.key === 'ArrowUp') rotate();
      if (event.key === ' ') {
        event.preventDefault();
        hardDrop();
      }
      if (event.key.toLowerCase() === 'p') togglePause();
      if (event.key.toLowerCase() === 'r') startGame();
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  useEffect(() => {
    if (!running || paused || gameOver) return;
    const id = window.setInterval(() => move(0, 1), speed);
    return () => window.clearInterval(id);
  });

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('tetrisTitle')}</h1>
        <button onClick={startGame}>{running ? t('restart') : t('start')}</button>
      </div>

      <div className="tetris-layout">
        <div className="tetris-board" aria-label="Block Fall board">
          {visibleBoard.flatMap((row, y) => row.map((cell, x) => (
            <div key={`${x}-${y}`} className={`tetris-cell c${cell}`} />
          )))}
        </div>

        <aside className="side-panel">
          <div className="info-card score-card">
            <h2>{gameOver ? t('gameOver') : t('tetrisTitle')}</h2>
            <p>{t('score')}: <strong>{score}</strong></p>
            <p>{t('lines')}: <strong>{lines}</strong></p>
            <p>{t('level')}: <strong>{level}</strong></p>
          </div>

          <div className="info-card controls-stack">
            <button onClick={startGame}>{running ? t('restart') : t('start')}</button>
            <button onClick={togglePause}>{paused ? t('resume') : t('pause')}</button>
          </div>

          <div className="mobile-controls" aria-label={t('controls')}>
            <button onClick={() => move(-1, 0)}>←</button>
            <button onClick={rotate}>{t('rotate')}</button>
            <button onClick={() => move(1, 0)}>→</button>
            <button onClick={() => move(0, 1)}>↓</button>
            <button className="wide" onClick={hardDrop}>{t('drop')}</button>
          </div>

          <div className="info-card">
            <h2>{t('controls')}</h2>
            <p>{t('rotateHint')}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function createEmptyBoard(): Matrix {
  return Array.from({ length: HEIGHT }, () => Array.from({ length: WIDTH }, () => 0));
}

function randomPiece(): Piece {
  const source = pieces[Math.floor(Math.random() * pieces.length)];
  return { id: source.id, matrix: source.matrix.map((row) => [...row]) };
}

function hasCollision(board: Matrix, matrix: Matrix, position: Point) {
  for (let y = 0; y < matrix.length; y += 1) {
    for (let x = 0; x < matrix[y].length; x += 1) {
      if (!matrix[y][x]) continue;
      const boardX = position.x + x;
      const boardY = position.y + y;
      if (boardX < 0 || boardX >= WIDTH || boardY >= HEIGHT) return true;
      if (boardY >= 0 && board[boardY][boardX]) return true;
    }
  }
  return false;
}

function mergeBoard(board: Matrix, matrix: Matrix, position: Point) {
  const merged = board.map((row) => [...row]);
  for (let y = 0; y < matrix.length; y += 1) {
    for (let x = 0; x < matrix[y].length; x += 1) {
      if (!matrix[y][x]) continue;
      const boardY = position.y + y;
      const boardX = position.x + x;
      if (boardY >= 0 && boardY < HEIGHT && boardX >= 0 && boardX < WIDTH) {
        merged[boardY][boardX] = matrix[y][x];
      }
    }
  }
  return merged;
}

function rotateMatrix(matrix: Matrix): Matrix {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated: Matrix = Array.from({ length: cols }, () => Array.from({ length: rows }, () => 0));
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      rotated[x][rows - 1 - y] = matrix[y][x];
    }
  }
  return rotated;
}

function clearLines(board: Matrix) {
  const remaining = board.filter((row) => row.some((cell) => cell === 0));
  const cleared = HEIGHT - remaining.length;
  const empty = Array.from({ length: cleared }, () => Array.from({ length: WIDTH }, () => 0));
  return { board: [...empty, ...remaining], lines: cleared };
}
