import { useState, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

type Board = number[][];

const SIZE = 4;

const ARABIC_NUM = (n: number): string => {
  const map: Record<string, string> = {
    '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤',
    '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩',
  };
  return String(n).replace(/\d/g, d => map[d] || d);
};

const TILE_COLORS: Record<number, { bg: string; text: string }> = {
  2:    { bg: '#E8E0D0', text: '#1A3A5C' },
  4:    { bg: '#EDE0C8', text: '#1A3A5C' },
  8:    { bg: '#F2B179', text: '#FFFFFF' },
  16:   { bg: '#F59563', text: '#FFFFFF' },
  32:   { bg: '#F67C5F', text: '#FFFFFF' },
  64:   { bg: '#F65E3B', text: '#FFFFFF' },
  128:  { bg: '#EDCF72', text: '#FFFFFF' },
  256:  { bg: '#EDCC61', text: '#FFFFFF' },
  512:  { bg: '#EDC850', text: '#FFFFFF' },
  1024: { bg: '#EDC53F', text: '#FFFFFF' },
  2048: { bg: '#D4AF37', text: '#FFFFFF' },
};

function getTileStyle(value: number) {
  return TILE_COLORS[value] || { bg: '#3C3A32', text: '#FFFFFF' };
}

function createEmptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function addRandomTile(board: Board): Board {
  const empty: [number, number][] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return board;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const newBoard = board.map(row => [...row]);
  newBoard[r][c] = Math.random() < 0.9 ? 2 : 4;
  return newBoard;
}

function createInitialBoard(): Board {
  let board = createEmptyBoard();
  board = addRandomTile(board);
  board = addRandomTile(board);
  return board;
}

function rotateBoard(board: Board): Board {
  const newBoard = createEmptyBoard();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      newBoard[c][SIZE - 1 - r] = board[r][c];
    }
  }
  return newBoard;
}

function slideRow(row: number[]): { newRow: number[]; score: number } {
  let score = 0;
  const filtered = row.filter(v => v !== 0);
  const newRow: number[] = [];

  for (let i = 0; i < filtered.length; i++) {
    if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
      const merged = filtered[i] * 2;
      newRow.push(merged);
      score += merged;
      i++;
    } else {
      newRow.push(filtered[i]);
    }
  }

  while (newRow.length < SIZE) newRow.push(0);
  return { newRow, score };
}

function slideLeft(board: Board): { newBoard: Board; score: number; moved: boolean } {
  let totalScore = 0;
  let moved = false;
  const newBoard = board.map(row => {
    const { newRow, score } = slideRow(row);
    totalScore += score;
    if (row.some((v, i) => v !== newRow[i])) moved = true;
    return newRow;
  });
  return { newBoard, score: totalScore, moved };
}

function moveBoard(board: Board, direction: string): { newBoard: Board; score: number; moved: boolean } {
  let rotations = 0;
  switch (direction) {
    case 'left':  rotations = 0; break;
    case 'right': rotations = 2; break;
    case 'up':    rotations = 1; break;
    case 'down':  rotations = 3; break;
    default: return { newBoard: board, score: 0, moved: false };
  }

  let current = board;
  for (let i = 0; i < rotations; i++) current = rotateBoard(current);
  const result = slideLeft(current);
  current = result.newBoard;
  for (let i = 0; i < (4 - rotations) % 4; i++) current = rotateBoard(current);
  return { newBoard: current, score: result.score, moved: result.moved };
}

function canMove(board: Board): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) return true;
      if (c + 1 < SIZE && board[r][c] === board[r][c + 1]) return true;
      if (r + 1 < SIZE && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

function hasWon(board: Board): boolean {
  return board.some(row => row.some(v => v >= 2048));
}

export default function Game2048() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [board, setBoard] = useState<Board>(createInitialBoard);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [keepPlaying, setKeepPlaying] = useState(false);
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const resetGame = useCallback(() => {
    setBoard(createInitialBoard());
    setScore(0);
    setGameState('playing');
    setKeepPlaying(false);
  }, []);

  const handleMove = useCallback((direction: string) => {
    if (gameState !== 'playing' && !keepPlaying) return;
    const result = moveBoard(board, direction);
    if (!result.moved) return;

    const newBoard = addRandomTile(result.newBoard);
    setBoard(newBoard);
    setScore(s => s + result.score);

    if (!keepPlaying && hasWon(newBoard)) {
      setGameState('won');
    } else if (!canMove(newBoard)) {
      setGameState('lost');
    }
  }, [board, gameState, keepPlaying]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keyMap: Record<string, string> = {
        ArrowLeft: 'left', ArrowRight: 'right',
        ArrowUp: 'up', ArrowDown: 'down',
      };
      const dir = keyMap[e.key];
      if (dir) {
        e.preventDefault();
        handleMove(dir);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove]);

  // Touch controls
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchRef.current.x;
    const dy = touch.clientY - touchRef.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const minSwipe = 30;

    if (absDx < minSwipe && absDy < minSwipe) return;

    if (absDx > absDy) {
      handleMove(dx > 0 ? 'right' : 'left');
    } else {
      handleMove(dy > 0 ? 'down' : 'up');
    }
    touchRef.current = null;
  };

  const displayNum = (n: number) => n === 0 ? '' : (isAr ? ARABIC_NUM(n) : String(n));

  return (
    <div className="game-area">
      {/* Game Intro */}
      <div className="game-intro-section">
        <h3 className="game-intro-title">{t('gameIntro')}</h3>
        <p className="game-intro-text">{t('2048Intro')}</p>
        <h3 className="game-intro-title">{t('howToPlay')}</h3>
        <p className="game-intro-text">{t('2048HowToPlay')}</p>
      </div>

      <div className="game-header">
        <Link to="/">
          <button className="secondary">{t('backHome')}</button>
        </Link>
        <div className="game-stat">
          <span className="game-stat-label">{t('score')}:</span>
          <span className="game-stat-value">{displayNum(score)}</span>
        </div>
        <button onClick={resetGame}>{t('restart')}</button>
      </div>

      {/* Win/Loss overlays */}
      {gameState === 'won' && !keepPlaying && (
        <div className="game-completed">
          <h2>🎉 {t('2048Win')}</h2>
          <p>{t('finalScore')}: {displayNum(score)}</p>
          <button onClick={() => setKeepPlaying(true)}>{t('continue')}</button>
          <button onClick={resetGame} style={{ marginTop: '0.5rem' }}>{t('startNewGame')}</button>
          <Link to="/" style={{ marginTop: '0.5rem', display: 'block' }}>
            <button className="secondary">{t('backHome')}</button>
          </Link>
        </div>
      )}

      {gameState === 'lost' && (
        <div className="game-completed" style={{ borderColor: 'var(--error)' }}>
          <h2 style={{ color: 'var(--error)' }}>😔 {t('2048Lose')}</h2>
          <p>{t('finalScore')}: {displayNum(score)}</p>
          <button onClick={resetGame}>{t('playAgain')}</button>
          <Link to="/" style={{ marginTop: '0.5rem', display: 'block' }}>
            <button className="secondary">{t('backHome')}</button>
          </Link>
        </div>
      )}

      {/* 2048 Grid */}
      <div
        className="game-2048-grid"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {board.map((row, r) =>
          row.map((value, c) => {
            const style = getTileStyle(value);
            return (
              <div
                key={`${r}-${c}`}
                className={`game-2048-tile ${value > 0 ? 'game-2048-tile-filled' : ''}`}
                style={value > 0 ? {
                  backgroundColor: style.bg,
                  color: style.text,
                  fontSize: value >= 1024 ? '1.2rem' : value >= 128 ? '1.5rem' : '1.8rem',
                } : {}}
              >
                {displayNum(value)}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
