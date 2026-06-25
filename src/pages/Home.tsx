import { useTranslation } from 'react-i18next';
import GameCard from '../components/GameCard';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div>
      <h1 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--primary)' }}>
        ✦ {t('siteTitle')} ✦
      </h1>

      {/* Popular Games Section */}
      <div className="games-section">
        <h2 className="games-section-title">{t('popularGames')}</h2>
        <div className="games-section-divider" />
        <div className="games-grid">
          <GameCard titleKey="wordleGame" descKey="wordleGameDesc" introKey="wordleIntro" icon="🔤" route="/wordle" />
          <GameCard titleKey="2048Game" descKey="2048GameDesc" introKey="2048Intro" icon="🔢" route="/2048" />
          <GameCard titleKey="gulfQuiz" descKey="gulfQuizDesc" introKey="gulfQuizIntro" icon="🏆" route="/gulf-quiz" />
          <GameCard titleKey="snakeGame" descKey="snakeGameDesc" introKey="snakeIntro" icon="🐍" route="/snake" />
        </div>
      </div>

      {/* Classic Games Section */}
      <div className="games-section">
        <h2 className="games-section-title">{t('classicGames')}</h2>
        <div className="games-section-divider" />
        <div className="games-grid">
          <GameCard titleKey="memoryGame" descKey="memoryGameDesc" icon="أ" route="/memory" />
          <GameCard titleKey="slidePuzzle" descKey="slidePuzzleDesc" icon="٣" route="/slide" />
          <GameCard titleKey="colorMatch" descKey="colorMatchDesc" icon="🎨" route="/color" />
          <GameCard titleKey="mathQuiz" descKey="mathQuizDesc" icon="±" route="/math" />
        </div>
      </div>
    </div>
  );
}
