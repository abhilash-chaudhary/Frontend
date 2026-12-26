import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bell, Bot, LogOut, Menu, Shield, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortal } from '../../context/PortalContext';
import { BrandLockup } from '../common/BrandMark';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeSwitcher } from './ThemeSwitcher';
import { Button } from '../common/Button';

export function Navbar() {
  const { t } = useTranslation();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { unreadCount } = usePortal();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isCategoriesActive = location.pathname === '/' && location.hash === '#categories';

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

  const navLinks = [
    { to: '/', label: t('nav.home'), end: true, onClick: handleHomeClick },
    { to: '/schemes', label: t('nav.browseSchemes') },
    { to: '/#categories', label: t('nav.categories'), isHash: true, onClick: handleCategoriesClick },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 no-print">
      <div className="gov-tricolor-bar h-[2px] w-full" />

      {/* Main navigation — all controls in a single row */}
      <div className="border-b border-line bg-surface/95 backdrop-blur-md">
        <div className="gov-container flex h-[74px] items-center justify-between gap-3 xl:gap-6">
          <Link
            to="/"
            className="shrink-0"
            aria-label={`${t('brand.name')} — ${t('nav.home')}`}
          >
            <BrandLockup name={t('brand.name')} />
          </Link>

          <nav className="hidden items-center gap-3 lg:flex xl:gap-7" aria-label="Main navigation">
            {navLinks.map((item) =>
              item.isHash ? (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={item.onClick}
                  className={`nav-link ${isCategoriesActive ? 'nav-link-active' : ''}`}
                >
                  {item.label}
                </Link>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={item.onClick}
                  className={({ isActive }) => {
                    const active = item.to === '/' ? isActive && !isCategoriesActive : isActive;
                    return `nav-link ${active ? 'nav-link-active' : ''}`;
                  }}
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="flex items-center gap-2 xl:gap-3">
            <div className="hidden items-center gap-2 lg:flex">
              <LanguageSwitcher compact />
              <ThemeSwitcher />
              <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
            </div>

            {isAuthenticated ? (
              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  to="/dashboard/assistant"
                  className="hidden h-8 w-8 items-center justify-center rounded-[2px] text-muted transition-colors hover:bg-raised hover:text-ink xl:inline-flex"
                  aria-label={t('nav.assistant')}
                  title={t('nav.assistant')}
                >
                  <Bot className="h-4 w-4" strokeWidth={1.75} />
                </Link>
                <Link
                  to="/dashboard/notifications"
                  className="relative inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-muted transition-colors hover:bg-raised hover:text-ink"
                  aria-label={t('dashboard.menu.notifications')}
                >
                  <Bell className="h-4 w-4" strokeWidth={1.75} />
                  {unreadCount > 0 && (
                    <span className="absolute right-0.5 top-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-accent px-0.5 font-mono text-[8px] font-semibold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="hidden h-8 w-8 items-center justify-center rounded-[2px] text-muted transition-colors hover:bg-raised hover:text-ink xl:inline-flex"
                    aria-label={t('nav.adminPanel')}
                    title={t('nav.adminPanel')}
                  >
                    <Shield className="h-4 w-4" strokeWidth={1.75} />
                  </Link>
                )}
                <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
                <Link to="/dashboard">
                  <Button size="sm" variant="primary">
                    {user?.name?.split(' ')[0] || t('nav.dashboard')}
                  </Button>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t('nav.logout')}
                  aria-label={t('nav.logout')}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-muted transition-colors hover:bg-raised hover:text-accent"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-4 lg:flex">
                <Link
                  to="/login"
                  className="font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
                >
                  {t('nav.login')}
                </Link>
                <Link to="/signup">
                  <Button size="sm" variant="primary">
                    {t('nav.register')}
                  </Button>
                </Link>
              </div>
            )}

            <ThemeSwitcher className="!h-9 !w-9 !border-0 !bg-transparent hover:bg-raised lg:hidden" />

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-ink transition-colors hover:bg-raised lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.75} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-b border-line bg-surface px-5 pb-6 pt-3 shadow-soft lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={(e) => {
                  if (item.onClick) {
                    item.onClick(e);
                  } else {
                    setMobileOpen(false);
                  }
                }}
                className="border-b border-line py-3 font-display text-[20px] text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-5 flex items-center justify-start">
            <LanguageSwitcher />
          </div>

          <div className="mt-5 border-t border-line pt-5">
            {isAuthenticated ? (
              <div className="flex flex-col gap-2.5">
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full" variant="primary">
                    {t('nav.dashboard')}
                  </Button>
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full" variant="outline">
                      {t('nav.adminPanel')}
                    </Button>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-9 items-center justify-center gap-2 font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-accent"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full" variant="outline">
                    {t('nav.login')}
                  </Button>
                </Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full" variant="primary">
                    {t('nav.register')}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
