import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BrandLockup } from '../common/BrandMark';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="no-print bg-forest-950 text-white">
      <div className="gov-tricolor-bar h-[2px] w-full" />
      <div className="gov-container py-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-2">
            <Link to="/" aria-label={t('brand.name')}>
              <BrandLockup name={t('brand.name')} tone="light" />
            </Link>
            <p className="text-[12px] text-white/55">{t('brand.tagline')}</p>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-[12px]" aria-label="Footer navigation">
            <Link to="/" className="text-white/70 transition-colors hover:text-white">
              {t('nav.home')}
            </Link>
            <Link to="/schemes" className="text-white/70 transition-colors hover:text-white">
              {t('nav.browseSchemes')}
            </Link>
            <Link to="/login" className="text-white/70 transition-colors hover:text-white">
              {t('nav.login')}
            </Link>
            <Link to="/signup" className="text-white/70 transition-colors hover:text-white">
              {t('nav.register')}
            </Link>
          </nav>
        </div>

        <div className="mt-6 border-t border-white/10 pt-4">
          <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/35">
            © 2026 {t('brand.name')}
          </p>
        </div>
      </div>
    </footer>
  );
}
