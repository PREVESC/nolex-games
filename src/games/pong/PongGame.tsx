import { useEffect, useState } from 'react';
import { GameProps } from '../types';

type Ball = { x: number; y: number; vx: number; vy: number };
const WIDTH = 620;
const HEIGHT = 360;
const PADDLE_H = 86;
const PADDLE_W = 14;

export function PongGame({ t, onBack }: GameProps) {
  const [playerY, setPlayerY] = useState(HEIGHT / 2 - PADDLE_H / 2);
  const [aiY, setAiY] = useState(HEIGHT / 2 - PADDLE_H / 2);
  const [ball, setBall] = useState<Ball>(() => startBall());
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [running, setRunning] = useState(false);

  function reset() {
    setPlayerY(HEIGHT / 2 - PADDLE_H / 2);
    setAiY(HEIGHT / 2 - PADDLE_H / 2);
    setBall(startBall());
    setPlayerScore(0);
    setAiScore(0);
    setRunning(true);
  }

  function movePlayer(dy: number) {
    setPlayerY((value) => clamp(value + dy, 0, HEIGHT - PADDLE_H));
    setRunning(true);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'ArrowUp') movePlayer(-30);
      if (event.key === 'ArrowDown') movePlayer(30);
      if (event.key.toLowerCase() === 'r') reset();
      if (event.key === ' ') setRunning((value) => !value);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setAiY((current) => clamp(current + Math.sign(ball.y - (current + PADDLE_H / 2)) * 8, 0, HEIGHT - PADDLE_H));
      setBall((current) => {
        let next = { ...current, x: current.x + current.vx, y: current.y + current.vy };
        if (next.y <= 0 || next.y >= HEIGHT - 16) next = { ...next, vy: -next.vy };
        const hitsPlayer = next.x <= 34 && next.x >= 20 && next.y + 16 >= playerY && next.y <= playerY + PADDLE_H;
        const hitsAi = next.x + 16 >= WIDTH - 34 && next.x <= WIDTH - 20 && next.y + 16 >= aiY && next.y <= aiY + PADDLE_H;
        if (hitsPlayer) next = { ...next, x: 35, vx: Math.abs(next.vx) + 0.2 };
        if (hitsAi) next = { ...next, x: WIDTH - 51, vx: -Math.abs(next.vx) - 0.2 };
        if (next.x < -20) {
          setAiScore((score) => score + 1);
          return startBall(1);
        }
        if (next.x > WIDTH + 20) {
          setPlayerScore((score) => score + 1);
          return startBall(-1);
        }
        return next;
      });
    }, 20);
    return () => window.clearInterval(id);
  }, [running, ball.y, playerY, aiY]);

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('pong')}</h1>
        <button onClick={reset}>{t('restart')}</button>
      </div>
      <div className="simple-game-layout">
        <div className="pong-board">
          <div className="pong-line" />
          <div className="pong-paddle player-paddle" style={{ top: `${(playerY / HEIGHT) * 100}%` }} />
          <div className="pong-paddle ai-paddle" style={{ top: `${(aiY / HEIGHT) * 100}%` }} />
          <div className="pong-ball" style={{ left: `${(ball.x / WIDTH) * 100}%`, top: `${(ball.y / HEIGHT) * 100}%` }} />
          <div className="pong-score">{playerScore} : {aiScore}</div>
        </div>
        <aside className="side-panel">
          <div className="info-card"><h2>{t('score')}</h2><p>{t('player')}: <strong>{playerScore}</strong> · {t('computer')}: <strong>{aiScore}</strong></p></div>
          <div className="mobile-controls dpad-controls">
            <span />
            <button onClick={() => movePlayer(-34)}>↑</button>
            <span />
            <button className="wide" onClick={() => setRunning((value) => !value)}>{running ? t('pause') : t('start')}</button>
            <button onClick={() => movePlayer(34)}>↓</button>
          </div>
          <div className="info-card"><h2>{t('controls')}</h2><p>Usa ↑ y ↓ o los botones en pantalla.</p></div>
        </aside>
      </div>
    </section>
  );
}

function startBall(direction = Math.random() > 0.5 ? 1 : -1): Ball {
  return { x: WIDTH / 2, y: HEIGHT / 2, vx: 5 * direction, vy: Math.random() > 0.5 ? 4 : -4 };
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
