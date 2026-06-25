import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const WORD_LIST = ['بلد', 'وطن', 'بحر', 'سوق', 'نهر', 'فلك', 'علم', 'مكة', 'دبي', 'عرب'];
const MAX_ATTEMPTS = 6;
const WORD_LENGTH = 5;

type LetterStatus = 'correct' | 'present' | 'absent';

interface GuessRow {
  letters: string[];
  statuses: LetterStatus[];
}

function pickWord(): string {
  return WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
}

function evaluateGuess(guess: string, target: string): LetterStatus[] {
  const statuses: LetterStatus[] = [];
  const targetLetters = target.split('');
  const used = new Array(WORD_LENGTH).fill(false);

  // First pass: find correct positions
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === targetLetters[i]) {
      statuses[i] = 'correct';
      used[i] = true;
    } else {
      statuses[i] = 'absent';
    }
  }

  // Second pass: find present but misplaced
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (statuses[i] === 'correct') continue;
    for (let j = 0; j < WORD_LENGTH; j++) {
      if (!used[j] && guess[i] === targetLetters[j]) {
        statuses[i] = 'present';
        used[j] = true;
        break;
      }
    }
  }

  return statuses;
}

export default function WordleGame() {
  const { t } = useTranslation();
  const [targetWord, setTargetWord] = useState(pickWord);
  const [guesses, setGuesses] = useState<GuessRow[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [usedLetters, setUsedLetters] = useState<Record<string, LetterStatus>>({});
  const [shakeRow, setShakeRow] = useState(false);

  const resetGame = useCallback(() => {
    setTargetWord(pickWord());
    setGuesses([]);
    setCurrentInput('');
    setGameState('playing');
    setUsedLetters({});
    setShakeRow(false);
  }, []);

  const handleLetterInput = (letter: string) => {
    if (gameState !== 'playing' || currentInput.length >= WORD_LENGTH) return;
    setCurrentInput(prev => prev + letter);
  };

  const handleBackspace = () => {
    if (gameState !== 'playing') return;
    setCurrentInput(prev => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (currentInput.length !== WORD_LENGTH) {
      setShakeRow(true);
      setTimeout(() => setShakeRow(false), 600);
      return;
    }

    const statuses = evaluateGuess(currentInput, targetWord);
    const newRow: GuessRow = {
      letters: currentInput.split(''),
      statuses,
    };

    const newGuesses = [...guesses, newRow];
    setGuesses(newGuesses);

    // Update used letters map
    const newUsed = { ...usedLetters };
    for (let i = 0; i < WORD_LENGTH; i++) {
      const letter = currentInput[i];
      const status = statuses[i];
      if (!newUsed[letter] || status === 'correct') {
        newUsed[letter] = status;
      } else if (newUsed[letter] === 'absent' && status === 'present') {
        newUsed[letter] = status;
      }
    }
    setUsedLetters(newUsed);
    setCurrentInput('');

    if (currentInput === targetWord) {
      setGameState('won');
    } else if (newGuesses.length >= MAX_ATTEMPTS) {
      setGameState('lost');
    }
  };

  const statusColor = (status: LetterStatus) => {
    switch (status) {
      case 'correct': return '#4CAF50';
      case 'present': return '#FFC107';
      case 'absent': return '#9E9E9E';
      default: return 'var(--bg-card)';
    }
  };

  const keyboardRows = [
    ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ر', 'ز'],
    ['س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق'],
    ['ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', '⌫', '↵'],
  ];

  const getLetterKeyStatus = (letter: string): LetterStatus | undefined => {
    return usedLetters[letter];
  };

  return (
    <div className="game-area">
      {/* Game Intro */}
      <div className="game-intro-section">
        <h3 className="game-intro-title">{t('gameIntro')}</h3>
        <p className="game-intro-text">{t('wordleIntro')}</p>
        <h3 className="game-intro-title">{t('howToPlay')}</h3>
        <p className="game-intro-text">{t('wordleHowToPlay')}</p>
      </div>

      <div className="game-header">
        <Link to="/">
          <button className="secondary">{t('backHome')}</button>
        </Link>
        <div className="game-stat">
          <span className="game-stat-label">{t('wordleAttempts')}:</span>
          <span className="game-stat-value">{guesses.length}/{MAX_ATTEMPTS}</span>
        </div>
        {gameState !== 'playing' && (
          <button onClick={resetGame}>{t('restart')}</button>
        )}
      </div>

      {/* Guess Grid */}
      <div className="wordle-grid" dir="rtl">
        {Array.from({ length: MAX_ATTEMPTS }).map((_, rowIdx) => {
          const isCurrentRow = rowIdx === guesses.length && gameState === 'playing';
          const guessRow = guesses[rowIdx];
          const isShaking = shakeRow && isCurrentRow;

          return (
            <div key={rowIdx} className={`wordle-row ${isShaking ? 'wordle-row-shake' : ''}`}>
              {Array.from({ length: WORD_LENGTH }).map((_, colIdx) => {
                let letter = '';
                let status: LetterStatus | '' = '';

                if (guessRow) {
                  letter = guessRow.letters[colIdx];
                  status = guessRow.statuses[colIdx];
                } else if (isCurrentRow) {
                  letter = currentInput[colIdx] || '';
                }

                return (
                  <div
                    key={colIdx}
                    className={`wordle-cell ${status ? `wordle-cell-${status}` : ''} ${letter ? 'wordle-cell-filled' : ''}`}
                    style={status ? { backgroundColor: statusColor(status), color: '#FFFFFF' } : {}}
                  >
                    {letter}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Color legend */}
      <div className="wordle-legend">
        <div className="wordle-legend-item" style={{ backgroundColor: '#4CAF50', color: '#FFFFFF' }}>
          {t('wordleGreen')}
        </div>
        <div className="wordle-legend-item" style={{ backgroundColor: '#FFC107', color: '#1A3A5C' }}>
          {t('wordleYellow')}
        </div>
        <div className="wordle-legend-item" style={{ backgroundColor: '#9E9E9E', color: '#FFFFFF' }}>
          {t('wordleGray')}
        </div>
      </div>

      {/* Result message */}
      {gameState === 'won' && (
        <div className="game-completed">
          <h2>🎉 {t('wordleCorrect')}</h2>
          <button onClick={resetGame}>{t('playAgain')}</button>
          <Link to="/" style={{ marginTop: '0.5rem', display: 'block' }}>
            <button className="secondary">{t('backHome')}</button>
          </Link>
        </div>
      )}
      {gameState === 'lost' && (
        <div className="game-completed" style={{ borderColor: 'var(--error)' }}>
          <h2 style={{ color: 'var(--error)' }}>😔 {t('wordleWrong')} {targetWord}</h2>
          <button onClick={resetGame}>{t('playAgain')}</button>
          <Link to="/" style={{ marginTop: '0.5rem', display: 'block' }}>
            <button className="secondary">{t('backHome')}</button>
          </Link>
        </div>
      )}

      {/* Keyboard */}
      {gameState === 'playing' && (
        <div className="wordle-keyboard" dir="rtl">
          {keyboardRows.map((row, rowIdx) => (
            <div key={rowIdx} className="wordle-keyboard-row">
              {row.map((key) => {
                const isSpecial = key === '⌫' || key === '↵';
                const keyStatus = isSpecial ? undefined : getLetterKeyStatus(key);
                const keyBg = keyStatus ? statusColor(keyStatus) : 'var(--bg-card)';
                const keyTextColor = keyStatus ? '#FFFFFF' : 'var(--primary)';

                return (
                  <button
                    key={key}
                    className={`wordle-key ${isSpecial ? 'wordle-key-special' : ''}`}
                    style={isSpecial ? {} : { backgroundColor: keyBg, color: keyTextColor, borderColor: keyBg }}
                    onClick={() => {
                      if (key === '⌫') handleBackspace();
                      else if (key === '↵') handleSubmit();
                      else handleLetterInput(key);
                    }}
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
