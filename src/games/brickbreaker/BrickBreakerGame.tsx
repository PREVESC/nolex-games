import { useEffect, useMemo, useState } from 'react';
import { GameProps } from '../types';

type Ball = { x: number; y: number; vx: number; vy: number };
const W = 620;
const H = 420;
const BRICK_ROWS = 5;
const BRICK_COLS = 8;

export function BrickBreakerGame({ t, onBack }: GameProps) {
  const [paddleX, setPaddleX] = useState(W / 2 - 48);
  const [ball, setBall] = useState<Ball>({ x: W / 2, y: H - 80, vx: 4, vy: -5 });
  const [bricks, setBricks] = useState<boolean[]>(createBricks);
  const [running, setRunning] = useState(false);
  const [lost, setLost] = useState(false);
  const remaining = bricks.filter(Boolean).length;
  const score = (BRICK_ROWS * BRICK_COLS - remaining) * 10;
  const won = remaining === 0;
  const brickRects = useMemo(() => makeBrickRects(), []);

  function reset() {
    setPaddleX(W / 2 - 48);
    setBall({ x: W / 2, y: H - 80, vx: 4, vy: -5 });
    setBricks(createBricks());
    setRunning(true);
    setLost(false);
  }

  function movePaddle(dx: number) {
    setPaddleX((value) => clamp(value + dx, 0, W - 96));
    if (!lost && !won) setRunning(true);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft') movePaddle(-36);
      if (event.key === 'ArrowRight') movePaddle(36);
      if (event.key === ' ') setRunning((value) => !value);
      if (event.key.toLowerCase() === 'r') reset();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!running || lost || won) return;
    const id = window.setInterval(() => {
      setBall((current) => {
        let next = { ...current, x: current.x + current.vx, y: current.y + current.vy };
        if (next.x <= 0 || next.x >= W - 18) next.vx = -next.vx;
        if (next.y <= 0) next.vy = Math.abs(next.vy);
        const hitsPaddle = next.y + 18 >= H - 36 && next.y <= H - 20 && next.x + 18 >= paddleX && next.x <= paddleX + 96;
        if (hitsPaddle) next = { ...next, y: H - 56, vy: -Math.abs(next.vy) };
        for (let index = 0; index < brickRects.length; index += 1) {
          const brick = brickRects[index];
          if (!bricks[index]) continue;
          const hit = next.x + 18 >= brick.x && next.x <= brick.x + brick.w && next.y + 18 >= brick.y && next.y <= brick.y + brick.h;
          if (hit) {
            setBricks((items) => items.map((value, itemIndex) => itemIndex === index ? false : value));
            next.vy = -next.vy;
            break;
          }
        }
        if (next.y > H) {
          setLost(true);
          setRunning(false);
          return current;
        }
        return next;
      });
    }, 18);
    return () => window.clearInterval(id);
  }, [running, lost, won, paddleX, bricks, brickRects]);

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('brickBreaker')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="brick-board">
          {brickRects.map((brick, index) => bricks[index] ? <div key={index} className="brick" style={{ left: `${(brick.x / W) * 100}%`, top: `${(brick.y / H) * 100}%`, width: `${(brick.w / W) * 100}%`, height: `${(brick.h / H) * 100}%` }} /> : null)}
          <div className="brick-paddle" style={{ left: `${(paddleX / W) * 100}%` }} />
          <div className="brick-ball" style={{ left: `${(ball.x / W) * 100}%`, top: `${(ball.y / H) * 100}%` }} />
        </div>
        <aside className="side-panel">
          <div className="info-card score-card"><h2>{won ? t('youWin') : lost ? t('gameOver') : t('brickBreaker')}</h2><p>{t('score')}: <strong>{score}</strong></p></div>
          <div className="mobile-controls"><button onClick={() => movePaddle(-42)}>←</button><button onClick={() => setRunning((value) => !value)}>{running ? t('pause') : t('start')}</button><button onClick={() => movePaddle(42)}>→</button></div>
          <div className="info-card"><h2>{t('controls')}</h2><p>Rompe todos los bloques sin dejar caer la pelota.</p></div>
        </aside>
      </div>
    </section>
  );
}

function createBricks() {
  return Array.from({ length: BRICK_ROWS * BRICK_COLS }, () => true);
}

function makeBrickRects() {
  const gap = 8;
  const margin = 34;
  const w = (W - margin * 2 - gap * (BRICK_COLS - 1)) / BRICK_COLS;
  const h = 24;
  return Array.from({ length: BRICK_ROWS * BRICK_COLS }, (_, index) => {
    const col = index % BRICK_COLS;
    const row = Math.floor(index / BRICK_COLS);
    return { x: margin + col * (w + gap), y: 34 + row * (h + gap), w, h };
  });
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
