import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  FileCheck2,
  Globe2,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Home as HomeIcon,
  Landmark,
  Plus,
  ShieldCheck,
  Sparkles,
  Sprout,
  Store,
  UserPlus,
  Users,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { SearchBar } from '../../components/schemes/SearchBar';
import { SchemeCard } from '../../components/schemes/SchemeCard';
import { Button } from '../../components/common/Button';
import { SectionHeading } from '../../components/common/SectionHeading';
import { SCHEME_CATEGORIES } from '../../data/mockSchemes';
import { usePortal } from '../../context/PortalContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getLocalizedSchemeContent } from '../../services/schemeService';
import { formatNumberLocale } from '../../utils/formatters';
import heroFarmer from '../../assets/images/home-hero-farmer.jpg';
import sectorAgriculture from '../../assets/images/home-sector-agriculture.jpg';
import sectorEducation from '../../assets/images/home-sector-education.jpg';
import sectorHealthcare from '../../assets/images/home-sector-healthcare.jpg';
import trustCommunity from '../../assets/images/home-trust-community.jpg';

const CATEGORY_ICONS = {
  GraduationCap,
  Sprout,
  Users,
  Briefcase,
  HeartPulse,
  Landmark,
  Home: HomeIcon,
  HandHeart,
  Store,
  ShieldCheck,
};

export function HomePage() {
  const { t } = useTranslation();
  const { schemes } = usePortal();
  const { isAuthenticated } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const timer = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(timer);
  }, [location.hash]);

  const featuredSchemes = schemes.filter((s) => s.featured).slice(0, 6);
  const latestSchemes = schemes.filter((s) => s.isNew).slice(0, 3);
  const previewSchemes = featuredSchemes.slice(0, 3);

  const handleSearchSubmit = (val) => {
    navigate(`/schemes${val.trim() ? `?q=${encodeURIComponent(val.trim())}` : ''}`);
  };

  const faqs = [
    { q: t('home.faq1Q'), a: t('home.faq1A') },
    { q: t('home.faq2Q'), a: t('home.faq2A') },
    { q: t('home.faq3Q'), a: t('home.faq3A') },
  ];

  const stats = [
    {
      val: `${formatNumberLocale(schemes.length, language)}+`,
      label: t('home.statsSchemes'),
    },
    { val: formatNumberLocale(7, language), label: t('home.statsLanguages') },
    { val: formatNumberLocale(10, language), label: t('home.statsCategories') },
    { val: formatNumberLocale(7, language), label: t('home.statsSteps') },
  ];

  const principles = [
    {
      icon: ShieldCheck,
      title: t('home.why1Title'),
      desc: t('home.why1Desc'),
    },
    {
      icon: Globe2,
      title: t('home.why2Title'),
      desc: t('home.why2Desc'),
    },
    {
      icon: Landmark,
      title: t('home.why3Title'),
      desc: t('home.why3Desc'),
    },
    {
      icon: CheckCircle2,
      title: t('home.why4Title'),
      desc: t('home.why4Desc'),
    },
  ];

  const steps = [
    { num: '01', icon: UserPlus, title: t('home.step1Title'), desc: t('home.step1Desc') },
    { num: '02', icon: FileCheck2, title: t('home.step2Title'), desc: t('home.step2Desc') },
    { num: '03', icon: Sparkles, title: t('home.step3Title'), desc: t('home.step3Desc') },
  ];

  const resources = [
    { label: t('home.resIndiaGov'), url: 'https://www.india.gov.in/' },
    { label: t('home.resMyScheme'), url: 'https://www.myscheme.gov.in/' },
    { label: t('home.resNsp'), url: 'https://scholarships.gov.in/' },
    { label: t('home.resUmang'), url: 'https://web.umang.gov.in/' },
  ];

  const sectorCards = [
    {
      id: 'agriculture',
      image: sectorAgriculture,
      position: 'object-[38%_50%]',
      alt: 'A woman farmer tending a green crop field with a hand tool',
    },
    {
      id: 'education',
      image: sectorEducation,
      position: 'object-[42%_50%]',
      alt: 'A student studying at a wooden desk with a notebook and phone',
    },
    {
      id: 'healthcare',
      image: sectorHealthcare,
      position: 'object-center',
      alt: 'A community health worker preparing oral vaccine drops for a smiling mother holding her baby',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        {/* ---------------- Hero ---------------- */}
        <section className="relative overflow-hidden border-b border-line">
          <div className="gov-container relative grid items-center gap-14 py-14 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
            <div className="min-w-0 lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="h-px w-9 bg-accent" aria-hidden="true" />
                <span className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-muted">
                  {t('home.heroBadge')}
                </span>
              </div>

              <h1 className="mt-6 max-w-[760px] font-display text-[42px] font-normal leading-[1.02] tracking-[-0.025em] text-ink sm:text-[56px] lg:text-[66px]">
                {t('home.heroTitle')}
              </h1>

              <p className="mt-6 max-w-xl text-[14.5px] leading-7 text-muted sm:text-[15.5px]">
                {t('home.heroSubtitle')}
              </p>

              <div className="mt-8 max-w-xl">
                <SearchBar value={query} onChange={setQuery} onSubmit={handleSearchSubmit} />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Button size="lg" variant="primary" onClick={() => navigate('/schemes')}>
                  <span>{t('home.exploreBtn')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(isAuthenticated ? '/dashboard/recommended' : '/signup')
                  }
                  className="group inline-flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-brand-ink transition-colors hover:text-ink"
                >
                  <span className="border-b border-brand-ink/30 pb-0.5 transition-colors group-hover:border-ink/40">
                    {t('home.findForMeBtn')}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-line pt-5">
                {[t('home.why3Title'), t('home.why1Title'), t('home.why2Title')].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted"
                  >
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" strokeWidth={2} />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Illustrative eligibility preview — built from real catalogue content */}
            <div className="min-w-0 lg:col-span-5">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -right-2.5 -top-2.5 hidden h-full w-full border border-line lg:block"
                />

                {/* Documentary field photograph */}
                <figure className="relative">
                  <div className="relative overflow-hidden border border-ink/15 bg-raised">
                    <img
                      src={heroFarmer}
                      alt="A farmer standing with two white bullocks in a field in Raichur, Karnataka"
                      width="1600"
                      height="1067"
                      className="aspect-[16/9] w-full object-cover object-[center_42%] saturate-[.9]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/40 via-transparent to-transparent"
                    />
                  </div>
                  <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-faint">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-px w-4 bg-accent" aria-hidden="true" />
                      Field note · Raichur, Karnataka
                    </span>
                    <span>Agriculture &amp; allied services</span>
                  </figcaption>
                </figure>

                <div className="relative mt-4 border border-ink/20 bg-surface shadow-soft">
                  <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                    <span className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
                      {t('eligibility.analysisTitle')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[8px] font-medium uppercase tracking-[0.1em] text-emerald-700 dark:text-emerald-400">
                      <span className="h-1 w-1 rounded-full bg-emerald-500" />
                      Rule engine
                    </span>
                  </div>

                  <div className="px-5 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-faint">
                        Illustrative citizen profile
                      </p>
                      <span className="border border-line bg-raised px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.08em] text-muted">
                        Sample
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {['Age 34', 'Rajasthan', 'Student', 'Income ≤ ₹2.5L'].map((chip) => (
                        <span
                          key={chip}
                          className="border border-line bg-canvas px-2 py-0.5 text-[9.5px] font-medium text-muted"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 border-t border-line">
                      {previewSchemes.length > 0 ? (
                        previewSchemes.map((scheme, idx) => {
                          const localized = getLocalizedSchemeContent(scheme, language);
                          return (
                            <Link
                              key={scheme.id}
                              to={`/schemes/${scheme.id}`}
                              className="group flex items-start gap-3 border-b border-line py-3.5 last:border-b-0"
                            >
                              <span className="pt-0.5 font-mono text-[9px] text-faint">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[12.5px] font-medium text-ink transition-colors group-hover:text-brand-ink">
                                  {localized.title}
                                </p>
                                <p className="mt-0.5 truncate text-[10.5px] text-muted">
                                  {localized.benefitsSummary}
                                </p>
                              </div>
                              <span className="mt-0.5 border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.08em] text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                                {idx === 2 ? 'Review' : `${3 - idx}/3`}
                              </span>
                            </Link>
                          );
                        })
                      ) : (
                        <div className="space-y-3 py-4">
                          {[0, 1, 2].map((i) => (
                            <div key={i} className="skeleton h-8 w-full" />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-line bg-raised px-5 py-3">
                    <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
                      Actual results depend on your profile
                    </span>
                    <Link
                      to="/schemes"
                      className="inline-flex items-center gap-1 font-mono text-[8px] font-medium uppercase tracking-[0.1em] text-brand-ink"
                    >
                      View catalogue
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Stats band ---------------- */}
        <section className="bg-forest-950 text-white">
          <div className="gov-container">
            <div className="grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-forest-950 px-5 py-7 sm:px-7 sm:py-8">
                  <p className="font-display text-[38px] font-normal leading-none tracking-[-0.02em] text-white sm:text-[44px]">
                    {stat.val}
                  </p>
                  <p className="mt-2.5 font-mono text-[8px] font-medium uppercase leading-relaxed tracking-[0.12em] text-white/45">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Categories ---------------- */}
        <section id="categories" className="scroll-mt-20 border-b border-line py-16 sm:py-20">
          <div className="gov-container">
            <SectionHeading
              index="01"
              eyebrow={t('home.statsCategories')}
              title={t('home.popularCategoriesTitle')}
              description={t('home.popularCategoriesDesc')}
              action={
                <Link to="/schemes" className="editorial-link">
                  {t('nav.browseSchemes')}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              }
            />

            <div className="mt-9 grid gap-4 sm:grid-cols-3">
              {sectorCards.map((sector, idx) => (
                <Link
                  key={sector.id}
                  to={`/schemes?category=${sector.id}`}
                  className="group relative block cursor-pointer overflow-hidden border border-line bg-surface"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={sector.image}
                      alt={sector.alt}
                      className={`h-full w-full object-cover saturate-[.9] transition-transform duration-700 group-hover:scale-[1.035] ${sector.position}`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/25 to-transparent"
                    />
                    <span className="absolute left-4 top-4 border border-white/25 bg-forest-950/35 px-2 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-white/80 backdrop-blur-sm">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white">
                      <div className="min-w-0">
                        <h3 className="font-display text-[22px] font-normal leading-tight text-white">
                          {t(`categories.${sector.id}`)}
                        </h3>
                        <p className="mt-1 font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-white/55">
                          {t('schemes.resultsCount', {
                            count: schemes.filter((s) => s.category === sector.id).length,
                          })}
                        </p>
                      </div>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-white/30 bg-forest-950/30 text-white transition-colors group-hover:border-white group-hover:bg-white group-hover:text-forest-950">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-1 border-l border-t border-line sm:grid-cols-2">
              {SCHEME_CATEGORIES.map((cat, idx) => {
                const Icon = CATEGORY_ICONS[cat.icon] || Landmark;
                const count = schemes.filter((s) => s.category === cat.id).length;
                return (
                  <Link
                    key={cat.id}
                    to={`/schemes?category=${cat.id}`}
                    className="group flex items-center justify-between gap-4 border-b border-r border-line p-5 transition-colors hover:bg-surface"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <span className="font-mono text-[9px] text-faint">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <Icon
                        className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-brand-ink"
                        strokeWidth={1.5}
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-[18px] font-normal leading-snug text-ink transition-colors group-hover:text-brand-ink sm:truncate">
                          {t(cat.key)}
                        </h3>
                        <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-faint">
                          {t('schemes.resultsCount', { count })}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-faint transition-colors group-hover:text-brand-ink" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------- Featured schemes ---------------- */}
        <section className="border-b border-line bg-surface py-16 sm:py-20">
          <div className="gov-container">
            <SectionHeading
              index="02"
              eyebrow="Selected catalogue"
              title={t('home.featuredTitle')}
              description={t('home.featuredDesc')}
              action={
                <Button variant="outline" size="sm" onClick={() => navigate('/schemes')}>
                  {t('home.exploreBtn')}
                  <ArrowRight className="h-3 w-3" />
                </Button>
              }
            />

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredSchemes.map((scheme) => (
                <SchemeCard key={scheme.id} scheme={scheme} />
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- How it works ---------------- */}
        <section className="border-b border-line bg-raised py-16 sm:py-20">
          <div className="gov-container grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <SectionHeading
                index="03"
                eyebrow="Process"
                title={t('home.howItWorksTitle')}
                description={t('home.howItWorksDesc')}
              />

              <div className="mt-8 border border-line bg-surface">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <span className="font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-muted">
                    Rule check · sample
                  </span>
                  <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-faint">
                    3 / 3
                  </span>
                </div>
                <div className="divide-y divide-line">
                  {[
                    { label: t('profile.fields.dob'), value: '12 Mar 1994' },
                    { label: t('profile.fields.state'), value: 'Rajasthan' },
                    { label: t('profile.fields.annualIncome'), value: '₹1,80,000' },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <span className="text-[11px] text-muted">{row.label}</span>
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-ink">
                        {row.value}
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 border-t border-line bg-emerald-50/60 px-4 py-3 dark:bg-emerald-950/20">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-emerald-800 dark:text-emerald-300">
                    {t('eligibility.eligible')}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="grid gap-4 border-t border-line py-7 sm:grid-cols-[96px_1fr] sm:gap-7"
                  >
                    <span className="font-display text-[40px] font-normal leading-none text-faint/70">
                      {step.num}
                    </span>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-brand-ink" strokeWidth={1.5} />
                        <h3 className="font-display text-[24px] font-normal leading-tight text-ink">
                          {step.title}
                        </h3>
                      </div>
                      <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-muted">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div className="border-t border-line pt-6">
                <Link
                  to={isAuthenticated ? '/dashboard/profile' : '/signup'}
                  className="inline-flex items-center gap-2 font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-brand-ink transition-colors hover:text-ink"
                >
                  {isAuthenticated ? t('dashboard.updateProfileBtn') : t('nav.register')}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Why JanSetu ---------------- */}
        <section className="border-b border-line py-16 sm:py-20">
          <div className="gov-container grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <SectionHeading
                index="04"
                eyebrow="Public trust"
                title={t('home.whyTitle')}
                description={t('brand.tagline')}
              />

              <div className="mt-9 grid sm:grid-cols-2">
                {principles.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className={`border-t border-line py-6 sm:py-7 ${
                        idx % 2 === 0 ? 'sm:pr-8' : 'sm:border-l sm:border-line sm:pl-8'
                      }`}
                    >
                      <Icon className="h-4 w-4 text-brand-ink" strokeWidth={1.5} />
                      <h3 className="mt-3.5 font-display text-[19px] font-normal text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              <aside className="flex h-full flex-col overflow-hidden bg-forest-950 text-white">
                <figure className="relative">
                  <img
                    src={trustCommunity}
                    alt="Citizens seated with assistance forms at a community health and information camp desk"
                    className="h-44 w-full object-cover object-[center_48%] saturate-[.8] sm:h-52"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/30 to-forest-950/10"
                  />
                  <figcaption className="absolute inset-x-7 bottom-3 font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-white/55 sm:inset-x-9">
                    Community camp · Alappuzha, Kerala
                  </figcaption>
                </figure>

                <div className="flex flex-1 flex-col justify-between p-7 pt-5 sm:p-9 sm:pt-6">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="h-px w-7 bg-accent" aria-hidden="true" />
                      <span className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-white/45">
                        Why it matters
                      </span>
                    </div>
                    <p className="mt-5 font-display text-[28px] font-normal leading-[1.22] text-white/90 sm:text-[32px]">
                      {t('about.subtitle')}
                    </p>
                  </div>

                  <div className="mt-8 border-t border-white/10">
                    {[t('home.why3Title'), t('home.why4Title'), t('home.why2Title')].map((row) => (
                      <div
                        key={row}
                        className="flex items-center gap-2.5 border-b border-white/10 py-3.5"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
                        <span className="text-[11.5px] font-medium text-white/65">{row}</span>
                      </div>
                    ))}
                    <Link
                      to="/about"
                      className="mt-6 inline-flex items-center gap-2 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-white/60 transition-colors hover:text-white"
                    >
                      {t('about.title')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* ---------------- Latest additions ---------------- */}
        {latestSchemes.length > 0 && (
          <section className="border-b border-line bg-surface py-16 sm:py-20">
            <div className="gov-container">
              <SectionHeading
                index="05"
                eyebrow="Recently added"
                title={t('home.latestTitle')}
                action={
                  <Link to="/schemes" className="editorial-link">
                    {t('nav.browseSchemes')}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                }
              />

              <div className="mt-9 border-t border-line">
                {latestSchemes.map((scheme, idx) => {
                  const localized = getLocalizedSchemeContent(scheme, language);
                  return (
                    <Link
                      key={scheme.id}
                      to={`/schemes/${scheme.id}`}
                      className="group grid gap-3 border-b border-line py-5 transition-colors hover:bg-canvas sm:grid-cols-12 sm:items-center sm:gap-5"
                    >
                      <span className="font-mono text-[9px] text-faint sm:col-span-1">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="sm:col-span-5">
                        <p className="font-display text-[19px] font-normal text-ink transition-colors group-hover:text-brand-ink">
                          {localized.title}
                        </p>
                        <p className="mt-1 text-[11px] text-faint">{localized.department}</p>
                      </div>
                      <div className="sm:col-span-3">
                        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
                          {t(`categories.${scheme.category}`)}
                        </span>
                      </div>
                      <p className="text-[12px] font-medium text-accent sm:col-span-2">
                        {localized.benefitsSummary}
                      </p>
                      <ArrowUpRight className="hidden h-4 w-4 justify-self-end text-faint transition-colors group-hover:text-brand-ink sm:block sm:col-span-1" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ---------------- FAQ + resources ---------------- */}
        <section className="py-16 sm:py-20">
          <div className="gov-container grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <SectionHeading index="06" eyebrow="Answers" title={t('home.faqTitle')} />
              <div className="mt-8 border-t border-line">
                {faqs.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="border-b border-line">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-start justify-between gap-6 py-4 text-left"
                      >
                        <span className="flex items-baseline gap-3.5">
                          <span className="font-mono text-[9px] text-faint">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-display text-[18px] font-normal leading-snug text-ink">
                            {item.q}
                          </span>
                        </span>
                        <Plus
                          className={`mt-1 h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-200 ${
                            isOpen ? 'rotate-45 text-accent' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="max-w-2xl pb-5 pl-[30px] pr-8 text-[12.5px] leading-relaxed text-muted">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              <SectionHeading index="07" eyebrow="Reference" title={t('home.resourcesTitle')} />
              <div className="mt-8 border-t border-line">
                {resources.map((res, idx) => (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3.5 border-b border-line py-4 transition-colors hover:bg-surface"
                  >
                    <span className="font-mono text-[9px] text-faint">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 text-[13px] font-medium text-ink transition-colors group-hover:text-brand-ink">
                      {res.label}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-faint transition-colors group-hover:text-brand-ink" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Closing call to action ---------------- */}
        <section className="bg-forest-950 text-white">
          <div className="gov-container grid gap-8 py-14 sm:py-16 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-accent" aria-hidden="true" />
                <span className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-white/40">
                  Citizen access
                </span>
              </div>
              <h2 className="mt-4 max-w-2xl font-display text-[34px] font-normal leading-[1.06] text-white sm:text-[44px]">
                {t('auth.signupTitle')}
              </h2>
              <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-white/50">
                {t('auth.signupSubtitle')}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Button
                variant="accent"
                size="lg"
                onClick={() => navigate(isAuthenticated ? '/dashboard' : '/signup')}
              >
                {isAuthenticated ? t('nav.dashboard') : t('nav.register')}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <button
                type="button"
                onClick={() => navigate('/schemes')}
                className="inline-flex h-12 items-center justify-center border border-white/20 px-6 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-white/75 transition-colors hover:border-white/40 hover:bg-white/5 hover:text-white"
              >
                {t('nav.browseSchemes')}
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
