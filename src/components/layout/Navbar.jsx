import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLockup } from '../common/BrandMark';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeSwitcher } from './ThemeSwitcher';

export function Navbar() {
  const { t } = useTranslation();
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isCategoriesActive = location.pathname === '/' && location.hash === '#categories';
  const isHomeTop = location.pathname === '/';

  const handleCategoriesClick = (e) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      navigate('/#categories', { replace: true });
      document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHomeClick = () => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`z-40 no-print ${
        isHomeTop ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      }`}
    >
      <div className="gov-tricolor-bar h-[2px] w-full" />

      <div
        className={`border-b transition-colors ${
          isHomeTop
            ? 'border-white/15 bg-surface/40 backdrop-blur-md dark:bg-canvas/40'
            : 'border-line bg-surface/95 backdrop-blur-md'
        }`}
      >
        <div className="gov-container grid h-[72px] grid-cols-[auto_1fr_auto] items-center gap-4">
          {/* Left Corner: Website Logo */}
          <Link
            to="/"
            onClick={handleHomeClick}
            className="shrink-0 justify-self-start"
            aria-label={`${t('brand.name')} — ${t('nav.home')}`}
          >
            <BrandLockup name={t('brand.name')} />
          </Link>

          {/* Center: Home, Browse Schemes, Category, Login/Signup (or Profile) */}
          <nav
            className="hidden items-center justify-center gap-7 justify-self-center lg:flex"
            aria-label="Main navigation"
          >
            <NavLink
              to="/"
              end
              onClick={handleHomeClick}
              className={({ isActive }) =>
                `nav-link !h-[72px] ${isActive && !isCategoriesActive ? 'nav-link-active' : ''}`
              }
            >
              {t('nav.home')}
            </NavLink>

            <NavLink
              to="/schemes"
              className={({ isActive }) =>
                `nav-link !h-[72px] ${isActive ? 'nav-link-active' : ''}`
              }
            >
              {t('nav.browseSchemes')}
            </NavLink>

            <Link
              to="/#categories"
              onClick={handleCategoriesClick}
              className={`nav-link !h-[72px] ${isCategoriesActive ? 'nav-link-active' : ''}`}
            >
              {t('nav.categories')}
            </Link>

            {isAuthenticated ? (
              <>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `nav-link !h-[72px] ${isActive ? 'nav-link-active' : ''}`
                  }
                >
                  Profile
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t('nav.logout')}
                  className="nav-link !h-[72px] gap-1.5"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t('nav.logout')}</span>
                </button>
              </>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `nav-link !h-[72px] ${
                    isActive || location.pathname === '/signup' ? 'nav-link-active' : ''
                  }`
                }
              >
                {t('nav.login')} / {t('nav.register')}
              </NavLink>
            )}
          </nav>

          {/* Right Corner: Small Language Logo + Day/Night Theme Switcher */}
          <div className="flex items-center justify-end gap-2 justify-self-end">
            <LanguageSwitcher />
            <ThemeSwitcher className="!h-8 !w-8" />

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-line text-ink transition-colors hover:bg-raised lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-b border-line bg-surface px-5 pb-5 pt-2 shadow-soft lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile navigation">
            <Link
              to="/"
              onClick={handleHomeClick}
              className="border-b border-line py-3 font-display text-[19px] text-ink"
            >
              {t('nav.home')}
            </Link>
            <Link
              to="/schemes"
              onClick={() => setMobileOpen(false)}
              className="border-b border-line py-3 font-display text-[19px] text-ink"
            >
              {t('nav.browseSchemes')}
            </Link>
            <Link
              to="/#categories"
              onClick={handleCategoriesClick}
              className="border-b border-line py-3 font-display text-[19px] text-ink"
            >
              {t('nav.categories')}
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-line py-3 font-display text-[19px] text-ink"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 py-3 text-left font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t('nav.logout')}</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="py-3 font-display text-[19px] text-brand-ink"
              >
                {t('nav.login')} / {t('nav.register')}
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
