import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  GraduationCap,
  HeartPulse,
  Home as HomeIcon,
  Sprout,
  Users,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import heroFarmer from '../../assets/images/home-hero-farmer.jpg';

const HOME_CATEGORIES = [
  { id: 'agriculture', key: 'categories.agriculture', query: 'farmer agriculture income support', icon: Sprout },
  { id: 'education', key: 'categories.education', query: 'student scholarship education', icon: GraduationCap },
  { id: 'women', key: 'categories.women', query: 'women welfare financial assistance', icon: Users },
  { id: 'healthcare', key: 'categories.healthcare', query: 'health insurance medical care', icon: HeartPulse },
  { id: 'employment', key: 'categories.employment', query: 'employment skill loan youth', icon: Briefcase },
  { id: 'housing', key: 'categories.housing', query: 'housing awas shelter pension', icon: HomeIcon },
];

export function HomePage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const timer = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(timer);
  }, [location.hash]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        {/* Fullscreen Animated Relevant Hero Image */}
        <section className="relative flex min-h-[calc(100vh-74px)] w-full items-center overflow-hidden bg-forest-950">
          <img
            src={heroFarmer}
            alt="Citizens and agriculture across India"
            className="animate-hero-pan absolute inset-0 h-full w-full object-cover object-[center_40%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/50 to-forest-950/35"
          />

          <div className="gov-container relative z-10 py-16 text-white">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-accent" aria-hidden="true" />
                <span className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-white/75">
                  {t('brand.name')}
                </span>
              </div>

              <h1 className="mt-5 font-display text-[42px] font-normal leading-[1.04] tracking-[-0.02em] text-white sm:text-[58px] lg:text-[66px]">
                {t('home.heroTitle')}
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/80 sm:text-[16px]">
                {t('home.heroSubtitle')}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button size="lg" variant="accent" onClick={() => navigate('/schemes')}>
                  <span>{t('home.exploreBtn')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <button
                  type="button"
                  onClick={() => navigate(isAuthenticated ? '/dashboard/recommended' : '/signup')}
                  className="inline-flex h-12 items-center gap-2 border border-white/35 bg-white/10 px-6 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <span>{isAuthenticated ? t('dashboard.menu.recommended') : t('home.findForMeBtn')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Minimal Website Intro */}
        <section className="border-b border-line bg-surface py-14 sm:py-16">
          <div className="gov-container grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono text-[9px] font-medium uppercase tracking-micro text-accent">
                About {t('brand.name')}
              </p>
              <h2 className="mt-3 font-display text-[30px] font-normal leading-[1.12] text-ink sm:text-[36px]">
                {t('brand.tagline')}
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="max-w-2xl text-[14.5px] leading-7 text-muted">
                JanSetu helps citizens discover relevant government schemes in real time. Create a
                simple citizen profile, browse live schemes powered by our backend and RAG engine,
                and open your Recommended Schemes section to see matches tailored to your profile.
              </p>
            </div>
          </div>
        </section>

        {/* Compact Categories Section (links to live backend search — no hardcoded scheme list) */}
        <section id="categories" className="scroll-mt-20 py-14 sm:py-16">
          <div className="gov-container">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
                  {t('nav.categories')}
                </p>
                <h2 className="mt-2 font-display text-[28px] font-normal leading-tight text-ink sm:text-[34px]">
                  {t('home.popularCategoriesTitle')}
                </h2>
              </div>
              <Link to="/schemes" className="editorial-link">
                {t('nav.browseSchemes')}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid grid-cols-1 border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
              {HOME_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={cat.id}
                    to={`/schemes?q=${encodeURIComponent(cat.query)}`}
                    className="group flex items-center justify-between gap-4 border-b border-r border-line bg-surface p-5 transition-colors hover:bg-raised/60"
                  >
                    <div className="flex items-center gap-3.5">
                      <Icon
                        className="h-4 w-4 shrink-0 text-brand-ink transition-colors group-hover:text-accent"
                        strokeWidth={1.6}
                      />
                      <span className="font-display text-[19px] font-normal text-ink">
                        {t(cat.key)}
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-faint transition-colors group-hover:text-brand-ink" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
