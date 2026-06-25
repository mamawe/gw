import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const ARABIC_DIGITS = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨'];
const GOAL_ORDER = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', ''];

type Board = string[];

function createBoard(): Board {
  const tiles: Board = [...ARABIC_DIGITS, ''];
  // Shuffle by making random valid moves from solved state
  let board = [...tiles];
  for (let i = 0; i < 200; i++) {
    const emptyIdx = board.indexOf('');
    const neighbors = getNeighbors(emptyIdx);
    const randNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
    board = swap(board, emptyIdx, randNeighbor);
  }
  return board;
}

function getNeighbors(index: number): number[] {
  const row = Math.floor(index / 3);
  const col = index % 3;
  const neighbors: number[] = [];
  if (row > 0) neighbors.push(index - 3);
  if (row < 2) neighbors.push(index + 3);
  if (col > 0) neighbors.push(index - 1);
  if (col < 2) neighbors.push(index + 1);
  return neighbors;
}

function swap(board: Board, i: number, j: number): Board {
  const newBoard = [...board];
  [newBoard[i], newBoard[j]] = [newBoard[j], newBoard[i]];
  return newBoard;
}

function isSolved(board: Board): boolean {
  return board.every((tile, i) => tile === GOAL_ORDER[i]);
}

export default function SlidePuzzle() {
  const { t } = useTranslation();
  const [board, setBoard] = useState<Board>(createBoard);
  const [moves, setMoves] = useState(0);
  const [completed, setCompleted] = useState(false);

  const resetGame = useCallback(() => {
    setBoard(createBoard());
    setMoves(0);
    setCompleted(false);
  }, []);

  const handleTileClick = (index: number) => {
    if (completed) return;
    const emptyIdx = board.indexOf('');
    const neighbors = getNeighbors(emptyIdx);
    if (neighbors.includes(index)) {
      const newBoard = swap(board, emptyIdx, index);
      setBoard(newBoard);
      setMoves(m => m + 1);
      if (isSolved(newBoard)) {
        setCompleted(true);
      }
    }
  };

  if (completed) {
    return (
      <div className="game-area">
        <div className="game-completed">
          <h2>🎉 {t('completed')}</h2>
          <p>{t('moves')}: {moves}</p>
          <button onClick={resetGame} style={{ marginTop: '1rem' }}>
            {t('startNewGame')}
          </button>
          <Link to="/" style={{ marginTop: '0.5rem', display: 'block' }}>
            <button className="secondary">{t('backHome')}</button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="game-area">
      <div className="game-header">
        <Link to="/">
          <button className="secondary">{t('backHome')}</button>
        </Link>
        <div className="game-stat">
          <span className="game-stat-label">{t('moves')}:</span>
          <span className="game-stat-value">{moves}</span>
        </div>
        <button onClick={resetGame}>{t('reset')}</button>
      </div>
      <div className="slide-grid">
        {board.map((tile, index) => (
          <div
            key={index}
            className={`slide-tile ${tile === '' ? 'empty' : ''}`}
            onClick={() => handleTileClick(index)}
          >
            {tile}
          </div>
        ))}
      </div>
    </div>
  );
}
