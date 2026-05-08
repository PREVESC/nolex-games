import { useEffect, useMemo, useState } from 'react';
import { GameProps } from '../types';

type Point = { x: number; y: number };
type Direction = 'up' | 'down' | 'left' | 'right';
const SIZE = 18;
const startSnake: Point[] = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];

export function SnakeGame({ t, onBack }: GameProps) {
  const [snake, setSnake] = useState<Point[]>(startSnake);
  const [food, setFood] = useState<Point>(() => randomFood(startSnake));
  const [direction, setDirection] = useState<Direction>('right');
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const score = Math.max(0, snake.length - 3) * 10;
  const best = useBestScore('nolex-best-snake', score);

  function reset() {
    setSnake(startSnake);
    setFood(randomFood(startSnake));
    setDirection('right');
    setRunning(true);
    setGameOver(false);
  }

  function changeDirection(next: Direction) {
    if ((direction === 'up' && next === 'down') || (direction === 'down' && next === 'up') || (direction === 'left' && next === 'right') || (direction === 'right' && next === 'left')) return;
    setDirection(next);
    if (!gameOver) setRunning(true);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'ArrowUp') changeDirection('up');
      if (event.key === 'ArrowDown') changeDirection('down');
      if (event.key === 'ArrowLeft') changeDirection('left');
      if (event.key === 'ArrowRight') changeDirection('right');
      if (event.key.toLowerCase() === 'r') reset();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!running || gameOver) return;
    const id = window.setInterval(() => {
      setSnake((current) => {
        const head = current[0];
        const nextHead = movePoint(head, direction);
        const hitsWall = nextHead.x < 0 || nextHead.x >= SIZE || nextHead.y < 0 || nextHead.y >= SIZE;
        const hitsSelf = current.some((part) => samePoint(part, nextHead));
        if (hitsWall || hitsSelf) {
          setRunning(false);
          setGameOver(true);
          return current;
        }
        const ate = samePoint(nextHead, food);
        const nextSnake = [nextHead, ...current];
        if (!ate) nextSnake.pop();
        if (ate) setFood(randomFood(nextSnake));
        return nextSnake;
      });
    }, Math.max(90, 190 - score * 2));
    return () => window.clearInterval(id);
  }, [running, gameOver, direction, food, score]);

  const cells = useMemo(() => {
    const snakeSet = new Set(snake.map((point) => `${point.x}-${point.y}`));
    return Array.from({ length: SIZE * SIZE }, (_, index) => {
      const x = index % SIZE;
      const y = Math.floor(index / SIZE);
      const key = `${x}-${y}`;
      return { x, y, snake: snakeSet.has(key), head: samePoint(snake[0], { x, y }), food: samePoint(food, { x, y }) };
    });
  }, [snake, food]);

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('snake')}</h1>
        <button onClick={reset}>{running ? t('restart') : t('start')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="snake-board">
          {cells.map((cell) => <div key={`${cell.x}-${cell.y}`} className={`snake-cell ${cell.snake ? 'snake-body' : ''} ${cell.head ? 'snake-head' : ''} ${cell.food ? 'snake-food' : ''}`} />)}
        </div>
        <aside className="side-panel">
          <div className="info-card score-card">
            <h2>{gameOver ? t('gameOver') : t('snake')}</h2>
            <p>{t('score')}: <strong>{score}</strong></p>
            <p>{t('best')}: <strong>{best}</strong></p>
          </div>
          <div className="mobile-controls dpad-controls">
            <span />
            <button onClick={() => changeDirection('up')}>↑</button>
            <span />
            <button onClick={() => changeDirection('left')}>←</button>
            <button onClick={() => setRunning((value) => !value)}>{running ? t('pause') : t('start')}</button>
            <button onClick={() => changeDirection('right')}>→</button>
            <span />
            <button onClick={() => changeDirection('down')}>↓</button>
            <span />
          </div>
          <div className="info-card"><h2>{t('controls')}</h2><p>{t('keyboardTouchHint')}</p></div>
        </aside>
      </div>
    </section>
  );
}

function movePoint(point: Point, direction: Direction): Point {
  if (direction === 'up') return { x: point.x, y: point.y - 1 };
  if (direction === 'down') return { x: point.x, y: point.y + 1 };
  if (direction === 'left') return { x: point.x - 1, y: point.y };
  return { x: point.x + 1, y: point.y };
}

function samePoint(a: Point, b: Point) {
  return a.x === b.x && a.y === b.y;
}

function randomFood(snake: Point[]) {
  const snakeSet = new Set(snake.map((point) => `${point.x}-${point.y}`));
  const free = Array.from({ length: SIZE * SIZE }, (_, index) => ({ x: index % SIZE, y: Math.floor(index / SIZE) })).filter((point) => !snakeSet.has(`${point.x}-${point.y}`));
  return free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 };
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
