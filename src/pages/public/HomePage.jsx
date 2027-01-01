import { useEffect, useState } from 'react';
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
import heroSlide1 from '../../assets/images/hero-slide-1.jpg';
import heroSlide2 from '../../assets/images/hero-slide-2.jpg';
import heroSlide3 from '../../assets/images/hero-slide-3.jpg';
import heroSlide4 from '../../assets/images/hero-slide-4.jpg';
import heroSlide5 from '../../assets/images/hero-slide-5.jpg';
import heroSlide6 from '../../assets/images/hero-slide-6.jpg';

const HERO_SLIDES = [
  { src: heroSlide1, alt: 'Skill Development — Empowering Youth, Building Futures' },
  { src: heroSlide2, alt: 'Education — Empowering Dreams Through Education' },
  { src: heroSlide3, alt: 'Agriculture & Farmers — Empowering Farmers, Feeding the Nation' },
  { src: heroSlide4, alt: 'Healthcare For All — Care, Dignity & Well-Being' },
  { src: heroSlide5, alt: 'Women Empowerment — Self-Reliance & Dignity' },
  { src: heroSlide6, alt: "A Home of One's Own — Security, Dignity & Happiness" },
];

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
  const [activeSlide, setActiveSlide] = useState(0);

  // Auto-scroll through the 6 hero images every 2 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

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
        {/* Full-Width Uncropped Auto-Scrolling Hero Slideshow directly below Navbar */}
        <section className="w-full bg-surface">
          <div className="relative mx-auto aspect-[16/9] w-full max-h-[calc(100vh-140px)] overflow-hidden bg-surface">
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <img
                  key={slide.alt}
                  src={slide.src}
                  alt={slide.alt}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 h-full w-full object-contain object-center transition-opacity duration-700 ease-in-out ${
                    isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
                  }`}
                />
              );
            })}
          </div>

          {/* Clean bar below the image so no part of the photo is covered */}
          <div className="border-y border-line bg-surface">
            <div className="gov-container flex flex-col items-center justify-between gap-4 py-4 sm:flex-row">
              <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <Button size="md" variant="accent" onClick={() => navigate('/schemes')}>
                  <span>{t('home.exploreBtn')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <button
                  type="button"
                  onClick={() => navigate(isAuthenticated ? '/dashboard/recommended' : '/signup')}
                  className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-line bg-canvas px-5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:border-brand hover:text-brand-ink"
                >
                  <span>
                    {isAuthenticated ? t('dashboard.menu.recommended') : t('home.findForMeBtn')}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Minimal Slide Indicator Dots */}
              <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.alt}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeSlide}
                    aria-label={`Slide ${idx + 1}: ${slide.alt}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === activeSlide
                        ? 'w-7 bg-accent'
                        : 'w-2 bg-line hover:bg-muted'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Minimal Website Intro */}
        <section className="border-b border-line bg-surface py-14 sm:py-16">
          <div className="gov-container grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono text-[9px] font-medium uppercase tracking-micro text-accent">
                About सहायक
              </p>
              <h2 className="mt-3 font-display text-[30px] font-normal leading-[1.12] text-ink sm:text-[36px]">
                {t('brand.tagline')}
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="max-w-2xl text-[14.5px] leading-7 text-muted">
                सहायक helps citizens discover relevant government schemes effortlessly. Create a
                simple citizen profile, explore verified Central and State schemes, and visit
                your Recommended Schemes section to find matches tailored to your needs.
              </p>
            </div>
          </div>
        </section>

        {/* Compact Categories Section */}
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
