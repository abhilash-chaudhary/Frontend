import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';
import { BrandLockup } from '../common/BrandMark';

export function Footer() {
  const { t } = useTranslation();

  const resourceLinks = [
    { label: t('home.resIndiaGov'), url: 'https://www.india.gov.in/' },
    { label: t('home.resMyScheme'), url: 'https://www.myscheme.gov.in/' },
    { label: t('home.resNsp'), url: 'https://scholarships.gov.in/' },
    { label: t('home.resUmang'), url: 'https://web.umang.gov.in/' },
  ];

  return (
    <footer className="no-print bg-forest-950 text-white">
      <div className="gov-tricolor-bar h-[2px] w-full" />
      <div className="gov-container py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Link to="/" aria-label={t('brand.name')}>
              <BrandLockup name={t('brand.name')} tone="light" />
            </Link>

            <p className="mt-7 max-w-md font-display text-[28px] font-normal leading-[1.22] text-white/90 sm:text-[32px]">
              {t('brand.tagline')}
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h4 className="mb-4 font-mono text-[8.5px] font-medium uppercase tracking-micro text-white/40">
                {t('nav.browseSchemes')}
              </h4>
              <ul className="space-y-2.5 text-[13px]">
                <li>
                  <Link to="/schemes" className="text-white/70 transition-colors hover:text-white">
                    {t('nav.browseSchemes')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/schemes?category=education"
                    className="text-white/70 transition-colors hover:text-white"
                  >
                    {t('categories.education')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/schemes?category=agriculture"
                    className="text-white/70 transition-colors hover:text-white"
                  >
                    {t('categories.agriculture')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/schemes?category=women"
                    className="text-white/70 transition-colors hover:text-white"
                  >
                    {t('categories.women')}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-mono text-[8.5px] font-medium uppercase tracking-micro text-white/40">
                {t('nav.about')}
              </h4>
              <ul className="space-y-2.5 text-[13px]">
                <li>
                  <Link to="/about" className="text-white/70 transition-colors hover:text-white">
                    {t('nav.about')}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-white/70 transition-colors hover:text-white">
                    {t('nav.contact')}
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="text-white/70 transition-colors hover:text-white">
                    {t('nav.login')}
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="text-white/70 transition-colors hover:text-white">
                    {t('nav.register')}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-mono text-[8.5px] font-medium uppercase tracking-micro text-white/40">
                {t('home.resourcesTitle')}
              </h4>
              <ul className="space-y-2.5 text-[13px]">
                {resourceLinks.map((item) => (
                  <li key={item.url}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-start gap-1 text-white/70 transition-colors hover:text-white"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="mt-0.5 h-3 w-3 shrink-0 text-white/30 transition-colors group-hover:text-white/60" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/35">
            © 2026 {t('brand.name')}
          </p>
        </div>
      </div>
    </footer>
  );
}
