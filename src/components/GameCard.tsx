import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface GameCardProps {
  titleKey: string;
  descKey: string;
  icon: string;
  route: string;
  introKey?: string;
}

export default function GameCard({ titleKey, descKey, icon, route, introKey }: GameCardProps) {
  const { t } = useTranslation();

  return (
    <Link to={route} className="game-card">
      <div className="game-card-icon">{icon}</div>
      <h2 className="game-card-title">{t(titleKey)}</h2>
      <p className="game-card-desc">{t(descKey)}</p>
      {introKey && (
        <p className="game-card-intro">{t(introKey)}</p>
      )}
      <div className="game-card-play">
        <button>{t('play')}</button>
      </div>
    </Link>
  );
}
