import { useTranslation } from 'react-i18next';
import GameCard from '../components/GameCard';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div>
      <h1 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--primary)' }}>
        ✦ {t('siteTitle')} ✦
      </h1>
      <div className="games-grid">
        <GameCard titleKey="memoryGame" descKey="memoryGameDesc" icon="أ" route="/memory" />
        <GameCard titleKey="slidePuzzle" descKey="slidePuzzleDesc" icon="٣" route="/slide" />
        <GameCard titleKey="colorMatch" descKey="colorMatchDesc" icon="🎨" route="/color" />
        <GameCard titleKey="mathQuiz" descKey="mathQuizDesc" icon="±" route="/math" />
      </div>
    </div>
  );
}
