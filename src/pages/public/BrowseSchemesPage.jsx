import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { SearchBar } from '../../components/schemes/SearchBar';
import { FilterPanel } from '../../components/schemes/FilterPanel';
import { SchemeCard } from '../../components/schemes/SchemeCard';
import { Pagination } from '../../components/common/Pagination';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonLoader } from '../../components/common/Loader';
import { Select } from '../../components/common/Select';
import { usePortal } from '../../context/PortalContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { evaluateSchemeEligibility } from '../../services/eligibilityService';
import { getLocalizedSchemeContent } from '../../services/schemeService';
import { formatNumberLocale } from '../../utils/formatters';

const DEFAULT_FILTERS = {
  govType: 'All',
  state: 'All',
  category: 'All',
  gender: 'All',
  incomeRange: 'All',
  employment: 'All',
  eligibility: 'All',
};

const PAGE_SIZE = 6;

export function BrowseSchemesPage() {
  const { t } = useTranslation();
  const { schemes, schemesLoading } = usePortal();
  const { user, isAuthenticated, profileCompletion } = useAuth();
  const { language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    category: searchParams.get('category') || 'All',
  });
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const urlCat = searchParams.get('category') || 'All';
    const urlQ = searchParams.get('q') || '';
    setFilters((prev) => (prev.category === urlCat ? prev : { ...prev, category: urlCat }));
    setQuery(urlQ);
    setPage(1);
  }, [searchParams]);

  const handleClear = () => {
    setQuery('');
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
    setPage(1);
  };

  const processed = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = schemes
      .map((scheme) => {
        const evaluation =
          isAuthenticated && profileCompletion.status !== 'incomplete'
            ? evaluateSchemeEligibility(scheme, user?.profile)
            : null;
        return { scheme, evaluation };
      })
      .filter(({ scheme, evaluation }) => {
        if (q) {
          const loc = getLocalizedSchemeContent(scheme, language);
          const haystack = `${scheme.title} ${scheme.department} ${scheme.shortDescription} ${scheme.benefitsSummary} ${loc.title} ${loc.shortDescription}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (filters.govType !== 'All' && scheme.governmentType !== filters.govType) return false;
        if (filters.state !== 'All' && scheme.state !== 'All' && scheme.state !== filters.state) return false;
        if (filters.category !== 'All' && scheme.category !== filters.category) return false;
        if (
          filters.gender !== 'All' &&
          !scheme.eligibilityRules.genders.includes('All') &&
          !scheme.eligibilityRules.genders.includes(filters.gender)
        ) {
          return false;
        }
        if (filters.incomeRange !== 'All') {
          const maxInc = Number(filters.incomeRange);
          if (scheme.eligibilityRules.maxAnnualIncome && scheme.eligibilityRules.maxAnnualIncome > maxInc) {
            return false;
          }
        }
        if (filters.employment !== 'All') {
          const empRules = scheme.eligibilityRules.employmentStatuses || ['All'];
          if (filters.employment === 'Farmer' && !scheme.eligibilityRules.requireFarmer && !empRules.includes('All')) {
            return false;
          }
          if (filters.employment === 'Student' && !scheme.eligibilityRules.requireStudent && !empRules.includes('Student') && !empRules.includes('All')) {
            return false;
          }
          if (
            filters.employment !== 'Farmer' &&
            filters.employment !== 'Student' &&
            !empRules.includes('All') &&
            !empRules.includes(filters.employment)
          ) {
            return false;
          }
        }
        if (filters.eligibility !== 'All' && evaluation && evaluation.status !== filters.eligibility) {
          return false;
        }
        return true;
      });

    list.sort((a, b) => {
      if (sortBy === 'title') return a.scheme.title.localeCompare(b.scheme.title);
      if (sortBy === 'newest') return (b.scheme.isNew ? 1 : 0) - (a.scheme.isNew ? 1 : 0);
      return (b.scheme.featured ? 1 : 0) - (a.scheme.featured ? 1 : 0);
    });

    return list;
  }, [schemes, query, filters, sortBy, isAuthenticated, profileCompletion.status, user?.profile, language]);

  const totalPages = Math.max(1, Math.ceil(processed.length / PAGE_SIZE));
  const paginated = processed.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        {/* Masthead */}
        <section className="border-b border-line bg-surface">
          <div className="gov-container py-10 sm:py-14">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-accent" aria-hidden="true" />
                  <span className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-muted">
                    Scheme index · 2026
                  </span>
                </div>
                <h1 className="mt-4 font-display text-[34px] font-normal leading-[1.05] tracking-[-0.02em] text-ink sm:text-[46px]">
                  {t('schemes.browseTitle')}
                </h1>
                <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-muted">
                  {t('schemes.browseSubtitle')}
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="border border-line bg-canvas p-4">
                  <p className="mb-2.5 font-mono text-[8.5px] font-medium uppercase tracking-micro text-faint">
                    Search the catalogue
                  </p>
                  <SearchBar
                    value={query}
                    onChange={(val) => {
                      setQuery(val);
                      setPage(1);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="gov-container py-8 sm:py-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Filter rail */}
            <aside className="lg:col-span-3">
              <div className="lg:sticky lg:top-[140px]">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((p) => !p)}
                  className="mb-4 flex w-full items-center justify-between border border-line bg-surface px-4 py-3 font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-ink lg:hidden"
                  aria-expanded={mobileFiltersOpen}
                >
                  <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {t('schemes.filters')}
                  </span>
                  <span className="text-faint">{mobileFiltersOpen ? '−' : '+'}</span>
                </button>

                <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:block`}>
                  <FilterPanel
                    filters={filters}
                    onChange={(next) => {
                      setFilters(next);
                      setPage(1);
                    }}
                    onClear={handleClear}
                    isAuthenticated={isAuthenticated && profileCompletion.status !== 'incomplete'}
                  />

                  <div className="mt-4 border border-line bg-raised px-4 py-4">
                    <p className="font-mono text-[8px] font-medium uppercase tracking-[0.12em] text-faint">
                      Index note
                    </p>
                    <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
                      Andaman &amp; Nicobar Islands
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                      Filters marked “All” include both Central and State schemes. Eligibility results
                      are preliminary.
                    </p>
                  </div>
                </div>
              </div>
            </aside>

            {/* Results */}
            <div className="lg:col-span-9">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.1em] text-muted">
                  {t('schemes.resultsCount', {
                    count: formatNumberLocale(processed.length, language),
                  })}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="hidden font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint sm:inline">
                      Sort
                    </span>
                    <div className="w-44">
                      <Select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        options={[
                          { value: 'featured', label: t('schemes.sortFeatured') },
                          { value: 'title', label: t('schemes.sortTitle') },
                          { value: 'newest', label: t('schemes.sortNewest') },
                        ]}
                      />
                    </div>
                  </div>

                  <div className="inline-flex border border-line bg-surface p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-label="Grid view"
                      aria-pressed={viewMode === 'grid'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-[2px] transition-colors ${
                        viewMode === 'grid'
                          ? 'bg-ink text-canvas'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-label="List view"
                      aria-pressed={viewMode === 'list'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-[2px] transition-colors ${
                        viewMode === 'list'
                          ? 'bg-ink text-canvas'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                {schemesLoading ? (
                  <SkeletonLoader count={6} />
                ) : paginated.length === 0 ? (
                  <EmptyState
                    title={t('common.noResults')}
                    description={t('common.tryDifferentFilter')}
                    actionLabel={t('common.clearAll')}
                    onAction={handleClear}
                  />
                ) : (
                  <>
                    <div
                      className={
                        viewMode === 'grid'
                          ? 'grid grid-cols-1 gap-5 md:grid-cols-2'
                          : 'flex flex-col gap-4'
                      }
                    >
                      {paginated.map(({ scheme, evaluation }) => (
                        <SchemeCard
                          key={scheme.id}
                          scheme={scheme}
                          evaluation={evaluation}
                          viewMode={viewMode}
                        />
                      ))}
                    </div>
                    <Pagination
                      currentPage={page}
                      totalPages={totalPages}
                      onPageChange={setPage}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
