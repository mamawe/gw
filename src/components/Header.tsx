import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  const { t } = useTranslation();

  return (
    <header className="header">
      <Link to="/" className="header-title">
        ✦ {t('siteTitle')}
      </Link>
      <LanguageSwitcher />
    </header>
  );
}
