import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Languages, ShieldCheck, ExternalLink } from 'lucide-react';
import { BrandLockup } from '../common/BrandMark';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeSwitcher } from './ThemeSwitcher';

export function AuthLayout({ children, maxWidth = 'max-w-[440px]' }) {
  const { t } = useTranslation();

  const points = [
    { icon: ShieldCheck, title: t('home.why1Title') },
    { icon: Languages, title: t('home.why2Title') },
    { icon: ExternalLink, title: t('home.why3Title') },
  ];

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[5fr_7fr]">
      {/* Editorial brand panel */}
      <aside className="relative hidden overflow-hidden bg-forest-950 px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-14 xl:py-12">
        <div className="gov-tricolor-bar absolute inset-x-0 top-0 h-[3px]" />

        <Link to="/" className="relative z-10" aria-label={t('brand.name')}>
          <BrandLockup name={t('brand.name')} tone="light" />
        </Link>

        <div className="relative z-10 max-w-lg py-12">
          <h2 className="font-display text-[40px] font-normal leading-[1.06] tracking-[-0.02em] text-white xl:text-[48px]">
            {t('home.heroTitle')}
          </h2>

          <p className="mt-5 max-w-md text-[13.5px] leading-relaxed text-white/55">
            {t('home.heroSubtitle')}
          </p>

          <ul className="mt-9 border-t border-white/10">
            {points.map((point) => {
              const Icon = point.icon;
              return (
                <li
                  key={point.title}
                  className="flex items-center gap-3 border-b border-white/10 py-3.5"
                >
                  <Icon className="h-4 w-4 shrink-0 text-white/40" strokeWidth={1.5} />
                  <span className="text-[12px] font-medium text-white/70">{point.title}</span>
                  <CheckCircle2 className="ml-auto h-3.5 w-3.5 text-emerald-400/70" />
                </li>
              );
            })}
          </ul>

          <div className="mt-8 flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/35">
            <span className="h-1 w-1 bg-emerald-400" />
            Secure session · No document uploads required
          </div>
        </div>

        {/* Oversized index mark, purely typographic */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -right-6 select-none font-display text-[260px] leading-none text-white/[0.035]"
        >
          26
        </span>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-8 lg:border-none lg:px-12">
          <Link to="/" className="min-w-0 lg:hidden" aria-label={t('brand.name')}>
            <BrandLockup name={t('brand.name')} className="min-w-0" />
          </Link>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <LanguageSwitcher compact />
            <ThemeSwitcher />
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
          <div className={`w-full ${maxWidth}`}>{children}</div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-8 lg:border-none lg:px-12">
          <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
            © 2026 {t('brand.name')}
          </p>
          <Link
            to="/"
            className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint transition-colors hover:text-ink"
          >
            Return to portal
          </Link>
        </footer>
      </main>
    </div>
  );
}
