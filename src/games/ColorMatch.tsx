import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface ColorItem {
  nameAr: string;
  nameEn: string;
  hex: string;
}

const COLORS: ColorItem[] = [
  { nameAr: 'أحمر', nameEn: 'Red', hex: '#E53935' },
  { nameAr: 'أخضر', nameEn: 'Green', hex: '#4CAF50' },
  { nameAr: 'أزرق', nameEn: 'Blue', hex: '#1E88E5' },
  { nameAr: 'أصفر', nameEn: 'Yellow', hex: '#FDD835' },
  { nameAr: 'برتقالي', nameEn: 'Orange', hex: '#FB8C00' },
  { nameAr: 'وردي', nameEn: 'Pink', hex: '#E91E63' },
];

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function createRound() {
  // Pick 4 random colors for this round
  const selected = shuffleArray(COLORS).slice(0, 4);
  // Shuffle color blocks (visual) separately from names
  const colorBlocks = shuffleArray(selected.map(c => ({ ...c, matched: false })));
  const colorNames = shuffleArray(selected.map(c => ({ ...c, matched: false })));
  return { colorBlocks, colorNames };
}

export default function ColorMatch() {
  const { t, i18n } = useTranslation();
  const [round, setRound] = useState(createRound);
  const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
  const [selectedName, setSelectedName] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [completed, setCompleted] = useState(false);

  const resetGame = useCallback(() => {
    setRound(createRound());
    setSelectedBlock(null);
    setSelectedName(null);
    setScore(0);
    setMoves(0);
    setCompleted(false);
  }, []);

  const isAr = i18n.language === 'ar';
  const handleBlockClick = (index: number) => {
    if (round.colorBlocks[index].matched) return;
    setSelectedBlock(index);
    checkMatch(index, selectedName);
  };

  const handleNameClick = (index: number) => {
    if (round.colorNames[index].matched) return;
    setSelectedName(index);
    checkMatch(selectedBlock, index);
  };

  const checkMatch = (blockIdx: number | null, nameIdx: number | null) => {
    if (blockIdx === null || nameIdx === null) return;
    const block = round.colorBlocks[blockIdx];
    const name = round.colorNames[nameIdx];
    setMoves(m => m + 1);

    if (block.hex === name.hex) {
      // Match!
      setScore(s => s + 1);
      setRound(prev => ({
        colorBlocks: prev.colorBlocks.map((c, i) => i === blockIdx ? { ...c, matched: true } : c),
        colorNames: prev.colorNames.map((c, i) => i === nameIdx ? { ...c, matched: true } : c),
      }));
      setSelectedBlock(null);
      setSelectedName(null);

      // Check if all matched in current round
      const newBlocks = round.colorBlocks.map((c, i) => i === blockIdx ? { ...c, matched: true } : c);
      const newNames = round.colorNames.map((c, i) => i === nameIdx ? { ...c, matched: true } : c);
      if (newBlocks.every(c => c.matched) && newNames.every(c => c.matched)) {
        // Check if total score reached all colors
        if (score + 1 >= COLORS.length) {
          setCompleted(true);
        } else {
          // Next round with new colors
          setTimeout(() => {
            setRound(createRound());
            setSelectedBlock(null);
            setSelectedName(null);
          }, 600);
        }
      }
    } else {
      // No match - reset selection after brief delay
      setTimeout(() => {
        setSelectedBlock(null);
        setSelectedName(null);
      }, 500);
    }
  };

  if (completed) {
    return (
      <div className="game-area">
        <div className="game-completed">
          <h2>🎉 {t('completed')}</h2>
          <p>{t('score')}: {score}</p>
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
          <span className="game-stat-label">{t('score')}:</span>
          <span className="game-stat-value">{score}/{COLORS.length}</span>
        </div>
        <div className="game-stat">
          <span className="game-stat-label">{t('moves')}:</span>
          <span className="game-stat-value">{moves}</span>
        </div>
        <button onClick={resetGame}>{t('reset')}</button>
      </div>

      <p style={{ textAlign: 'center', color: 'var(--text-light)', marginBottom: '0.5rem' }}>
        {isAr ? 'اختر لوناً ثم اختر اسمه' : 'Pick a color, then pick its name'}
      </p>

      <div className="color-names-row">
        {round.colorNames.map((color, index) => (
          <button
            key={index}
            className={`color-name-btn ${selectedName === index ? 'selected' : ''} ${color.matched ? 'matched' : ''}`}
            onClick={() => handleNameClick(index)}
            disabled={color.matched}
          >
            {isAr ? color.nameAr : color.nameEn}
          </button>
        ))}
      </div>

      <div className="color-grid">
        {round.colorBlocks.map((color, index) => (
          <div
            key={index}
            className={`color-block ${selectedBlock === index ? 'selected' : ''} ${color.matched ? 'matched' : ''}`}
            style={{ backgroundColor: color.hex }}
            onClick={() => handleBlockClick(index)}
          >
            {color.matched ? '✓' : ''}
          </div>
        ))}
      </div>
    </div>
  );
}
