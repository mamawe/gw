import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const ARABIC_LETTERS = ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د'];

interface Card {
  id: number;
  letter: string;
  flipped: boolean;
  matched: boolean;
}

function createCards(): Card[] {
  const doubled = [...ARABIC_LETTERS, ...ARABIC_LETTERS];
  const shuffled = doubled
    .map((letter, i) => ({ id: i, letter, flipped: false, matched: false }))
    .sort(() => Math.random() - 0.5);
  return shuffled;
}

export default function MemoryGame() {
  const { t } = useTranslation();
  const [cards, setCards] = useState<Card[]>(createCards());
  const [first, setFirst] = useState<number | null>(null);
  const [second, setSecond] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [pairs, setPairs] = useState(0);
  const [disabled, setDisabled] = useState(false);
  const [completed, setCompleted] = useState(false);

  const totalPairs = ARABIC_LETTERS.length;

  const resetGame = useCallback(() => {
    setCards(createCards());
    setFirst(null);
    setSecond(null);
    setMoves(0);
    setPairs(0);
    setDisabled(false);
    setCompleted(false);
  }, []);

  useEffect(() => {
    if (first !== null && second !== null) {
      setDisabled(true);
      const firstCard = cards[first];
      const secondCard = cards[second];
      if (firstCard.letter === secondCard.letter) {
        setCards(prev =>
          prev.map(c =>
            c.id === firstCard.id || c.id === secondCard.id
              ? { ...c, matched: true }
              : c
          )
        );
        setPairs(p => p + 1);
        resetSelection();
      } else {
        setTimeout(() => {
          setCards(prev =>
            prev.map(c =>
              c.id === firstCard.id || c.id === secondCard.id
                ? { ...c, flipped: false }
                : c
            )
          );
          resetSelection();
        }, 800);
      }
      setMoves(m => m + 1);
    }
  }, [second]);

  useEffect(() => {
    if (pairs === totalPairs) {
      setCompleted(true);
    }
  }, [pairs]);

  const resetSelection = () => {
    setFirst(null);
    setSecond(null);
    setDisabled(false);
  };

  const handleFlip = (index: number) => {
    if (disabled) return;
    const card = cards[index];
    if (card.flipped || card.matched) return;
    setCards(prev => prev.map(c => c.id === card.id ? { ...c, flipped: true } : c));
    if (first === null) {
      setFirst(index);
    } else {
      setSecond(index);
    }
  };

  if (completed) {
    return (
      <div className="game-area">
        <div className="game-completed">
          <h2>🎉 {t('completed')}</h2>
          <p>{t('moves')}: {moves}</p>
          <p>{t('pairsFound')}: {pairs}/{totalPairs}</p>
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
        <div className="game-stat">
          <span className="game-stat-label">{t('pairsFound')}:</span>
          <span className="game-stat-value">{pairs}/{totalPairs}</span>
        </div>
        <button onClick={resetGame}>{t('reset')}</button>
      </div>
      <div className="memory-grid">
        {cards.map((card, index) => (
          <div
            key={card.id}
            className={`memory-card ${card.flipped ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
            onClick={() => handleFlip(index)}
          >
            {card.flipped || card.matched ? card.letter : '?'}
          </div>
        ))}
      </div>
    </div>
  );
}
