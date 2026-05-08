import { useEffect, useMemo, useState } from 'react';
import { Chess, Move, Square } from 'chess.js';

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const pieceIcons: Record<string, string> = {
  wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
  bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚'
};

const pieceNames: Record<string, string> = {
  p: 'peón / pawn',
  n: 'caballo / knight',
  b: 'alfil / bishop',
  r: 'torre / rook',
  q: 'dama / queen',
  k: 'rey / king'
};

const pieceValues: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0
};

const startFen = new Chess().fen();

export function ChessGame({ t, onBack }: { t: (key: string) => string; onBack: () => void }) {
  const [fen, setFen] = useState(startFen);
  const [selected, setSelected] = useState<Square | null>(null);
  const [note, setNote] = useState(t('selectPiece'));
  const [level, setLevel] = useState(1);
  const [helpEnabled, setHelpEnabled] = useState(true);
  const [thinking, setThinking] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const game = useMemo(() => new Chess(fen), [fen]);
  const board = game.board();
  const legalMoves = selected ? game.moves({ square: selected, verbose: true }) as Move[] : [];
  const legalTargets = new Set(legalMoves.map((move) => move.to));

  useEffect(() => {
    if (game.turn() !== 'b' || game.isGameOver()) return;
    setThinking(true);
    const id = window.setTimeout(() => {
      const aiGame = new Chess(fen);
      const move = chooseAiMove(aiGame, level);
      if (move) aiGame.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
      setFen(aiGame.fen());
      setThinking(false);
      setNote(makeStatusNote(aiGame, t));
    }, 450);
    return () => window.clearTimeout(id);
  }, [fen, game, level, t]);

  function resetGame() {
    setFen(startFen);
    setHistory([]);
    setSelected(null);
    setThinking(false);
    setNote(t('selectPiece'));
  }

  function undo() {
    const previous = history[history.length - 1];
    if (!previous) return;
    setFen(previous);
    setHistory((items) => items.slice(0, -1));
    setSelected(null);
    setThinking(false);
    setNote(t('selectPiece'));
  }

  function handleSquareClick(square: Square) {
    if (thinking || game.isGameOver()) return;

    const piece = game.get(square);

    if (!selected) {
      if (piece?.color === 'w') {
        setSelected(square);
        setNote(`Has seleccionado ${pieceNames[piece.type]}. ${t('legalMoves')}: ${game.moves({ square }).join(', ') || '-'}`);
      }
      return;
    }

    if (selected === square) {
      setSelected(null);
      setNote(t('selectPiece'));
      return;
    }

    if (piece?.color === 'w') {
      setSelected(square);
      setNote(`Has seleccionado ${pieceNames[piece.type]}.`);
      return;
    }

    const nextGame = new Chess(fen);
    const played = nextGame.move({ from: selected, to: square, promotion: 'q' });

    if (!played) {
      setNote(t('illegalMove'));
      return;
    }

    setHistory((items) => [...items, fen]);
    setFen(nextGame.fen());
    setSelected(null);
    setNote(t('goodMove'));
  }

  const statusText = game.isCheckmate()
    ? t('checkmate')
    : game.isDraw()
      ? t('draw')
      : game.isCheck()
        ? `${game.turn() === 'w' ? t('whiteToMove') : t('blackToMove')} · ${t('check')}`
        : game.turn() === 'w'
          ? t('whiteToMove')
          : t('blackToMove');

  return (
    <section className="game-page">
      <div className="game-toolbar">
        <button onClick={onBack}>← {t('back')}</button>
        <h1>{t('chessTitle')}</h1>
        <button onClick={resetGame}>{t('newGame')}</button>
      </div>

      <div className="chess-layout">
        <div className="chess-board" role="grid" aria-label="Chess board">
          {board.map((row, rowIndex) =>
            row.map((piece, colIndex) => {
              const square = `${files[colIndex]}${8 - rowIndex}` as Square;
              const isLight = (rowIndex + colIndex) % 2 === 0;
              const isSelected = selected === square;
              const isLegal = legalTargets.has(square);
              return (
                <button
                  key={square}
                  className={`chess-square ${isLight ? 'light' : 'dark'} ${isSelected ? 'selected' : ''} ${helpEnabled && isLegal ? 'legal' : ''}`}
                  onClick={() => handleSquareClick(square)}
                  aria-label={square}
                >
                  <span className={`piece ${piece?.color ?? ''}`}>{piece ? pieceIcons[`${piece.color}${piece.type}`] : ''}</span>
                  <small>{square}</small>
                </button>
              );
            })
          )}
        </div>

        <aside className="side-panel">
          <div className="info-card">
            <h2>{statusText}</h2>
            <p>{thinking ? t('aiThinking') : note}</p>
          </div>

          <div className="info-card controls-stack">
            <label>
              {t('level')}: {level}
              <input type="range" min="1" max="3" value={level} onChange={(event) => setLevel(Number(event.target.value))} />
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={helpEnabled} onChange={(event) => setHelpEnabled(event.target.checked)} />
              {t('beginnerHelp')}
            </label>
            <button onClick={undo} disabled={history.length === 0}>{t('undo')}</button>
          </div>

          <div className="info-card">
            <h2>Tips</h2>
            <ul>
              <li>Controla el centro: e4, d4, e5 y d5.</li>
              <li>Desarrolla caballos y alfiles antes de atacar.</li>
              <li>Enroca pronto para proteger el rey.</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}

function chooseAiMove(game: Chess, level: number): Move | null {
  const moves = game.moves({ verbose: true }) as Move[];
  if (moves.length === 0) return null;

  if (level === 1) return randomItem(moves);

  const tacticalMoves = moves.filter((move) => move.captured || move.san.includes('+') || move.san.includes('#'));
  if (level === 2 && tacticalMoves.length > 0) return randomItem(tacticalMoves);
  if (level === 2) return randomItem(moves);

  let bestMove = moves[0];
  let bestScore = Number.POSITIVE_INFINITY;

  for (const move of moves) {
    const clone = new Chess(game.fen());
    clone.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' });
    const score = evaluateBoard(clone);
    if (score < bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

function evaluateBoard(game: Chess) {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -100000 : 100000;
  }

  let score = 0;
  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece) continue;
      const value = pieceValues[piece.type];
      score += piece.color === 'w' ? value : -value;
    }
  }
  return score;
}

function makeStatusNote(game: Chess, t: (key: string) => string) {
  if (game.isCheckmate()) return t('checkmate');
  if (game.isDraw()) return t('draw');
  if (game.isCheck()) return t('check');
  return t('selectPiece');
}

function randomItem<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}
