import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const GRID_SIZE = 20;
const CELL_SIZE = 16;
const INITIAL_SPEED = 150;
const SPEED_DECREASE = 5;
const MIN_SPEED = 60;

type Direction = 'up' | 'down' | 'left' | 'right';
type Position = { x: number; y: number };

function randomPosition(): Position {
  return {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE),
  };
}

function initialSnake(): Position[] {
  const center = Math.floor(GRID_SIZE / 2);
  return [{ x: center, y: center }, { x: center - 1, y: center }, { x: center - 2, y: center }];
}

export default function SnakeGame() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Position[]>(initialSnake);
  const [food, setFood] = useState<Position>(randomPosition);
  const [direction, setDirection] = useState<Direction>('right');
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'over'>('idle');
  const [highScore, setHighScore] = useState(0);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const directionRef = useRef<Direction>('right');
  const snakeRef = useRef<Position[]>(initialSnake());
  const foodRef = useRef<Position>(randomPosition());
  const scoreRef = useRef(0);
  const gameStateRef = useRef<'idle' | 'playing' | 'over'>('idle');

  const resetGame = useCallback(() => {
    const newSnake = initialSnake();
    const newFood = randomPosition();
    setSnake(newSnake);
    setFood(newFood);
    setDirection('right');
    setScore(0);
    setGameState('idle');
    snakeRef.current = newSnake;
    foodRef.current = newFood;
    directionRef.current = 'right';
    scoreRef.current = 0;
    gameStateRef.current = 'idle';
  }, []);

  const startGame = useCallback(() => {
    resetGame();
    setGameState('playing');
    gameStateRef.current = 'playing';
  }, []);

  const setDirectionSafe = useCallback((newDir: Direction) => {
    const current = directionRef.current;
    const opposites: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (opposites[current] === newDir) return;
    directionRef.current = newDir;
    setDirection(newDir);
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStateRef.current !== 'playing') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startGame();
        }
        return;
      }
      const keyMap: Record<string, Direction> = {
        ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      };
      const dir = keyMap[e.key];
      if (dir) {
        e.preventDefault();
        setDirectionSafe(dir);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [startGame, setDirectionSafe]);

  // Touch controls
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchRef.current || gameStateRef.current !== 'playing') return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchRef.current.x;
    const dy = touch.clientY - touchRef.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const minSwipe = 30;

    if (absDx < minSwipe && absDy < minSwipe) return;

    if (absDx > absDy) {
      setDirectionSafe(dx > 0 ? 'right' : 'left');
    } else {
      setDirectionSafe(dy > 0 ? 'down' : 'up');
    }
    touchRef.current = null;
  };

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const speed = Math.max(MIN_SPEED, INITIAL_SPEED - score * SPEED_DECREASE);

    const timer = setInterval(() => {
      if (gameStateRef.current !== 'playing') return;

      const currentSnake = snakeRef.current;
      const currentFood = foodRef.current;
      const dir = directionRef.current;

      const head = currentSnake[0];
      const newHead: Position = { x: head.x, y: head.y };

      switch (dir) {
        case 'up':    newHead.y -= 1; break;
        case 'down':  newHead.y += 1; break;
        case 'left':  newHead.x -= 1; break;
        case 'right': newHead.x += 1; break;
      }

      // Check wall collision
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        gameStateRef.current = 'over';
        setGameState('over');
        setHighScore(hs => Math.max(hs, scoreRef.current));
        return;
      }

      // Check self collision
      if (currentSnake.some(s => s.x === newHead.x && s.y === newHead.y)) {
        gameStateRef.current = 'over';
        setGameState('over');
        setHighScore(hs => Math.max(hs, scoreRef.current));
        return;
      }

      let newSnake: Position[];
      let newFood = currentFood;

      if (newHead.x === currentFood.x && newHead.y === currentFood.y) {
        newSnake = [newHead, ...currentSnake];
        newFood = randomPosition();
        // Ensure food not on snake
        while (newSnake.some(s => s.x === newFood.x && s.y === newFood.y)) {
          newFood = randomPosition();
        }
        scoreRef.current += 10;
        setScore(scoreRef.current);
        foodRef.current = newFood;
        setFood(newFood);
      } else {
        newSnake = [newHead, ...currentSnake.slice(0, -1)];
      }

      snakeRef.current = newSnake;
      setSnake(newSnake);
    }, speed);

    return () => clearInterval(timer);
  }, [gameState, score]);

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = GRID_SIZE * CELL_SIZE;
    const height = GRID_SIZE * CELL_SIZE;
    canvas.width = width;
    canvas.height = height;

    // Clear
    ctx.fillStyle = '#F5F0E8';
    ctx.fillRect(0, 0, width, height);

    // Grid lines (subtle)
    ctx.strokeStyle = '#D4D0C0';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(width, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, idx) => {
      const ratio = idx / snake.length;
      const r = Math.floor(26 + (212 - 26) * ratio);
      const g = Math.floor(58 + (175 - 58) * ratio);
      const b = Math.floor(92 + (55 - 92) * ratio);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      const padding = 1;
      ctx.fillRect(
        segment.x * CELL_SIZE + padding,
        segment.y * CELL_SIZE + padding,
        CELL_SIZE - 2 * padding,
        CELL_SIZE - 2 * padding
      );
      // Round corners
      ctx.beginPath();
      ctx.arc(
        segment.x * CELL_SIZE + CELL_SIZE / 2,
        segment.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2 - padding,
        0, Math.PI * 2
      );
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fill();
    });

    // Draw snake eyes on head
    if (snake.length > 0) {
      const head = snake[0];
      ctx.fillStyle = '#FFFFFF';
      const eyeSize = 2;
      const cx = head.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = head.y * CELL_SIZE + CELL_SIZE / 2;

      const dir = directionRef.current;
      let e1x = cx, e1y = cy, e2x = cx, e2y = cy;
      const off = 4;
      switch (dir) {
        case 'right': e1x = cx + off; e1y = cy - 3; e2x = cx + off; e2y = cy + 3; break;
        case 'left':  e1x = cx - off; e1y = cy - 3; e2x = cx - off; e2y = cy + 3; break;
        case 'up':    e1x = cx - 3; e1y = cy - off; e2x = cx + 3; e2y = cy - off; break;
        case 'down':  e1x = cx - 3; e1y = cy + off; e2x = cx + 3; e2y = cy + off; break;
      }
      ctx.beginPath();
      ctx.arc(e1x, e1y, eyeSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(e2x, e2y, eyeSize, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw food
    ctx.fillStyle = '#E53935';
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 2,
      0, Math.PI * 2
    );
    ctx.fill();

    // Food glow
    ctx.fillStyle = 'rgba(229, 57, 53, 0.2)';
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 + 2,
      0, Math.PI * 2
    );
    ctx.fill();
  }, [snake, food, direction]);

  const ARABIC_NUM = (n: number): string => {
    const map: Record<string, string> = {
      '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤',
      '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩',
    };
    return String(n).replace(/\d/g, d => map[d] || d);
  };

  const displayNum = (n: number) => isAr ? ARABIC_NUM(n) : String(n);

  return (
    <div className="game-area">
      {/* Game Intro */}
      <div className="game-intro-section">
        <h3 className="game-intro-title">{t('gameIntro')}</h3>
        <p className="game-intro-text">{t('snakeIntro')}</p>
        <h3 className="game-intro-title">{t('howToPlay')}</h3>
        <p className="game-intro-text">{t('snakeHowToPlay')}</p>
      </div>

      <div className="game-header">
        <Link to="/">
          <button className="secondary">{t('backHome')}</button>
        </Link>
        <div className="game-stat">
          <span className="game-stat-label">{t('score')}:</span>
          <span className="game-stat-value">{displayNum(score)}</span>
        </div>
        <div className="game-stat">
          <span className="game-stat-label">{t('snakeHighScore')}:</span>
          <span className="game-stat-value">{displayNum(highScore)}</span>
        </div>
      </div>

      <div
        className="snake-canvas-container"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <canvas
          ref={canvasRef}
          className="snake-canvas"
        />
        {gameState === 'idle' && (
          <div className="snake-overlay">
            <button onClick={startGame}>{t('startGame')}</button>
          </div>
        )}
        {gameState === 'over' && (
          <div className="snake-overlay">
            <h2>{t('snakeGameOver')}</h2>
            <p>{t('finalScore')}: {displayNum(score)}</p>
            <button onClick={startGame}>{t('playAgain')}</button>
            <Link to="/" style={{ marginTop: '0.5rem', display: 'block' }}>
              <button className="secondary">{t('backHome')}</button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
