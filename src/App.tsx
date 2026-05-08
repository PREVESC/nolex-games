import { useEffect, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import { ChessGame } from './games/chess/ChessGame';
import { TetrisGame } from './games/tetris/TetrisGame';
import { TicTacToeGame } from './games/tictactoe/TicTacToeGame';
import { ConnectFourGame } from './games/connectfour/ConnectFourGame';
import { SnakeGame } from './games/snake/SnakeGame';
import { PongGame } from './games/pong/PongGame';
import { Twenty48Game } from './games/twenty48/Twenty48Game';
import { MemoryGame } from './games/memory/MemoryGame';
import { MinesweeperGame } from './games/minesweeper/MinesweeperGame';
import { BrickBreakerGame } from './games/brickbreaker/BrickBreakerGame';
import { CheckersGame } from './games/checkers/CheckersGame';
import { SudokuGame } from './games/sudoku/SudokuGame';
import { ReversiGame } from './games/reversi/ReversiGame';
import type { GameProps } from './games/types';
import { Language, createTranslator, getInitialLanguage, saveLanguage } from './i18n';

type GameId =
  | 'chess'
  | 'tetris'
  | 'tic-tac-toe'
  | 'connect-four'
  | 'snake'
  | 'pong'
  | '2048'
  | 'memory'
  | 'minesweeper'
  | 'brick-breaker'
  | 'checkers'
  | 'sudoku'
  | 'reversi';

type Page = 'home' | 'settings' | GameId;

type GameDefinition = {
  id: GameId;
  icon: string;
  titleKey: string;
  descriptionKey: string;
  categoryKey: string;
};

const games: GameDefinition[] = [
  { id: 'chess', icon: '♟️', titleKey: 'chess', descriptionKey: 'chessDescription', categoryKey: 'strategy' },
  { id: 'tetris', icon: '🧱', titleKey: 'tetris', descriptionKey: 'tetrisDescription', categoryKey: 'puzzle' },
  { id: 'tic-tac-toe', icon: '⭕', titleKey: 'ticTacToe', descriptionKey: 'ticTacToeDescription', categoryKey: 'strategy' },
  { id: 'connect-four', icon: '🔴', titleKey: 'connectFour', descriptionKey: 'connectFourDescription', categoryKey: 'strategy' },
  { id: 'snake', icon: '🐍', titleKey: 'snake', descriptionKey: 'snakeDescription', categoryKey: 'arcade' },
  { id: 'pong', icon: '🏓', titleKey: 'pong', descriptionKey: 'pongDescription', categoryKey: 'arcade' },
  { id: '2048', icon: '🔢', titleKey: 'twenty48', descriptionKey: 'twenty48Description', categoryKey: 'puzzle' },
  { id: 'memory', icon: '🧠', titleKey: 'memory', descriptionKey: 'memoryDescription', categoryKey: 'learning' },
  { id: 'minesweeper', icon: '💣', titleKey: 'minesweeper', descriptionKey: 'minesweeperDescription', categoryKey: 'puzzle' },
  { id: 'brick-breaker', icon: '🧩', titleKey: 'brickBreaker', descriptionKey: 'brickBreakerDescription', categoryKey: 'arcade' },
  { id: 'checkers', icon: '⚫', titleKey: 'checkers', descriptionKey: 'checkersDescription', categoryKey: 'strategy' },
  { id: 'sudoku', icon: '🔷', titleKey: 'sudoku', descriptionKey: 'sudokuDescription', categoryKey: 'learning' },
  { id: 'reversi', icon: '⚪', titleKey: 'reversi', descriptionKey: 'reversiDescription', categoryKey: 'strategy' }
];

const gameComponents: Record<GameId, ComponentType<GameProps>> = {
  chess: ChessGame,
  tetris: TetrisGame,
  'tic-tac-toe': TicTacToeGame,
  'connect-four': ConnectFourGame,
  snake: SnakeGame,
  pong: PongGame,
  '2048': Twenty48Game,
  memory: MemoryGame,
  minesweeper: MinesweeperGame,
  'brick-breaker': BrickBreakerGame,
  checkers: CheckersGame,
  sudoku: SudokuGame,
  reversi: ReversiGame
};

function getPageFromHash(): Page {
  const hash = window.location.hash.replace('#/', '');
  if (hash === 'settings') return 'settings';
  if (games.some((game) => game.id === hash)) return hash as GameId;
  return 'home';
}

function goTo(page: Page) {
  window.location.hash = page === 'home' ? '#/' : `#/${page}`;
}

export function App() {
  const [page, setPage] = useState<Page>(getPageFromHash);
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const t = useMemo(() => createTranslator(language), [language]);

  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    const onHashChange = () => setPage(getPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const GameComponent = page !== 'home' && page !== 'settings' ? gameComponents[page] : null;

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => goTo('home')} aria-label="NOLEX GAMES home">
          <img src="./icons/icon-192.png" alt="" />
          <span>{t('appName')}</span>
        </button>
        <nav className="top-actions" aria-label="Main navigation">
          <button className={page === 'home' ? 'active' : ''} onClick={() => goTo('home')}>{t('home')}</button>
          <button className={page === 'settings' ? 'active' : ''} onClick={() => goTo('settings')}>{t('settings')}</button>
          <label className="language-select">
            <span className="sr-only">{t('language')}</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
              <option value="es">🇪🇸 {t('spanish')}</option>
              <option value="en">🇬🇧 {t('english')}</option>
            </select>
          </label>
        </nav>
      </header>

      <main>
        {page === 'home' && <Home t={t} />}
        {page === 'settings' && <Settings t={t} />}
        {GameComponent && <GameComponent t={t} onBack={() => goTo('home')} />}
      </main>
    </div>
  );
}

function Home({ t }: { t: (key: string) => string }) {
  return (
    <section className="hero page-panel">
      <div className="hero-copy">
        <p className="eyebrow">Offline · Tablet · Family friendly</p>
        <h1>{t('appName')}</h1>
        <p>{t('tagline')}</p>
        <p className="offline-pill">✅ {t('offlineReady')}</p>
        <p className="offline-pill secondary-pill">🎮 {t('playableGames')}</p>
      </div>
      <div className="game-grid game-grid-large">
        {games.map((game) => (
          <GameCard
            key={game.id}
            icon={game.icon}
            title={t(game.titleKey)}
            category={t(game.categoryKey)}
            description={t(game.descriptionKey)}
            onClick={() => goTo(game.id)}
            button={t('play')}
          />
        ))}
      </div>
    </section>
  );
}

function GameCard({ icon, title, category, description, button, onClick }: {
  icon: string;
  title: string;
  category: string;
  description: string;
  button: string;
  onClick?: () => void;
}) {
  return (
    <article className="game-card">
      <div>
        <span className="game-icon" aria-hidden="true">{icon}</span>
        <p className="game-category">{category}</p>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <button onClick={onClick}>{button}</button>
    </article>
  );
}

function Settings({ t }: { t: (key: string) => string }) {
  return (
    <section className="page-panel narrow-panel">
      <p className="eyebrow">NOLEX GAMES</p>
      <h1>{t('settingsTitle')}</h1>
      <div className="info-card">
        <h2>✅ Offline</h2>
        <p>{t('offlineReady')}</p>
      </div>
      <div className="info-card">
        <h2>🛡️ Kids</h2>
        <p>{t('kidsMode')}</p>
      </div>
      <div className="info-card">
        <h2>💾 Local</h2>
        <p>{t('storageInfo')}</p>
      </div>
      <div className="info-card">
        <h2>🎮 {t('playableGamesTitle')}</h2>
        <p>{t('playableGamesInfo')}</p>
      </div>
    </section>
  );
}
