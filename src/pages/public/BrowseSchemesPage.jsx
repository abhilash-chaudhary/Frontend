import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RotateCcw, Search } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { SchemeCard } from '../../components/schemes/SchemeCard';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonLoader } from '../../components/common/Loader';
import { Select } from '../../components/common/Select';
import { usePortal } from '../../context/PortalContext';
import { useAuth } from '../../context/AuthContext';
import { SUPPORTED_STATES } from '../../services/api';
import { schemeService } from '../../services/schemeService';

export function BrowseSchemesPage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { cacheSchemes } = usePortal();
  const [searchParams, setSearchParams] = useSearchParams();

  // Dynamic dropdowns from GET /api/filters (falls back to the 10 known states)
  const [filterOptions, setFilterOptions] = useState({
    states: SUPPORTED_STATES.map((s) => ({ value: s, label: s })),
    categories: [],
    govt_types: [
      { value: 'Central', label: 'Central' },
      { value: 'State', label: 'State' },
    ],
    employments: [],
  });

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [stateFilter, setStateFilter] = useState(searchParams.get('state') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || '');
  const [govtTypeFilter, setGovtTypeFilter] = useState(searchParams.get('govt_type') || '');
  const [employmentFilter, setEmploymentFilter] = useState(searchParams.get('employment') || '');
  const [genderFilter, setGenderFilter] = useState(searchParams.get('gender') || '');
  const [maxIncomeFilter, setMaxIncomeFilter] = useState(searchParams.get('max_income') || '');

  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Load dropdown options once authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    schemeService.getFilters().then(setFilterOptions).catch(() => {});
  }, [isAuthenticated]);

  const fetchSchemes = useCallback(
    async (overrides = {}) => {
      setLoading(true);
      setErrorMsg('');
      try {
        const params = {
          q: overrides.q ?? query,
          state: overrides.state ?? stateFilter,
          category: overrides.category ?? categoryFilter,
          govt_type: overrides.govt_type ?? govtTypeFilter,
          employment: overrides.employment ?? employmentFilter,
          gender: overrides.gender ?? genderFilter,
          max_income: overrides.max_income ?? maxIncomeFilter,
        };
        const { total: count, schemes } = await schemeService.browseSchemes(params);
        setResults(schemes);
        setTotal(count);
        cacheSchemes(schemes);
      } catch (err) {
        setResults([]);
        setTotal(0);
        const status = err?.response?.status;
        const code = err?.response?.data?.error;
        const detail = err?.response?.data?.message || err?.message;
        setErrorMsg(
          detail
            ? `${detail}${status ? ` (${status}${code ? ` ${code}` : ''})` : ''}`
            : 'Unable to load schemes from backend.'
        );
      } finally {
        setLoading(false);
      }
    },
    [
      query,
      stateFilter,
      categoryFilter,
      govtTypeFilter,
      employmentFilter,
      genderFilter,
      maxIncomeFilter,
      cacheSchemes,
    ]
  );

  // Call GET /api/schemes with NO state filter by default so all 101 schemes load
  useEffect(() => {
    if (!isAuthenticated) return;
    const urlQ = searchParams.get('q') || '';
    const urlState = searchParams.get('state') || '';
    const urlCat = searchParams.get('category') || '';
    const urlGovt = searchParams.get('govt_type') || '';
    const urlEmp = searchParams.get('employment') || '';
    const urlGender = searchParams.get('gender') || '';
    const urlIncome = searchParams.get('max_income') || '';

    setQuery(urlQ);
    setStateFilter(urlState);
    setCategoryFilter(urlCat);
    setGovtTypeFilter(urlGovt);
    setEmploymentFilter(urlEmp);
    setGenderFilter(urlGender);
    setMaxIncomeFilter(urlIncome);

    fetchSchemes({
      q: urlQ,
      state: urlState,
      category: urlCat,
      govt_type: urlGovt,
      employment: urlEmp,
      gender: urlGender,
      max_income: urlIncome,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, isAuthenticated]);

  const applyParams = (next) => {
    const clean = {};
    Object.entries(next).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        clean[k] = String(v).trim();
      }
    });
    setSearchParams(clean);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    applyParams({
      q: query,
      state: stateFilter,
      category: categoryFilter,
      govt_type: govtTypeFilter,
      employment: employmentFilter,
      gender: genderFilter,
      max_income: maxIncomeFilter,
    });
  };

  const handleReset = () => {
    setQuery('');
    setStateFilter('');
    setCategoryFilter('');
    setGovtTypeFilter('');
    setEmploymentFilter('');
    setGenderFilter('');
    setMaxIncomeFilter('');
    setSearchParams({});
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-line bg-surface">
          <div className="gov-container py-10 sm:py-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-[34px] font-normal leading-tight text-ink sm:text-[42px]">
                  {t('schemes.browseTitle')}
                </h1>
                <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted">
                  Browse live Central and State schemes directly from the backend and RAG service.
                </p>
              </div>
              {isAuthenticated && !loading && !errorMsg && (
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-brand-ink">
                  {total} {total === 1 ? 'scheme' : 'schemes'} found
                </p>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search scheme name or keyword..."
                    className="gov-input pl-10"
                  />
                </div>
                <Button type="submit" variant="primary" loading={loading}>
                  Search
                </Button>
                <Button type="button" variant="outline" onClick={handleReset}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <Select
                  label="State"
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  options={[
                    { value: '', label: 'All states' },
                    ...filterOptions.states,
                  ]}
                />
                <Select
                  label="Category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  options={[
                    { value: '', label: 'All categories' },
                    ...filterOptions.categories,
                  ]}
                />
                <Select
                  label="Govt Type"
                  value={govtTypeFilter}
                  onChange={(e) => setGovtTypeFilter(e.target.value)}
                  options={[
                    { value: '', label: 'All types' },
                    ...filterOptions.govt_types,
                  ]}
                />
                <Select
                  label="Employment"
                  value={employmentFilter}
                  onChange={(e) => setEmploymentFilter(e.target.value)}
                  options={[
                    { value: '', label: 'Any' },
                    ...filterOptions.employments,
                  ]}
                />
                <Select
                  label="Gender"
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  options={[
                    { value: '', label: 'All' },
                    { value: 'female', label: 'Female' },
                    { value: 'male', label: 'Male' },
                  ]}
                />
                <div>
                  <label className="gov-label">Max Income (₹/yr)</label>
                  <input
                    type="number"
                    min="0"
                    value={maxIncomeFilter}
                    onChange={(e) => setMaxIncomeFilter(e.target.value)}
                    placeholder="e.g. 200000"
                    className="gov-input"
                  />
                </div>
              </div>
            </form>
          </div>
        </section>

        <section className="gov-container py-8 sm:py-10">
          {!isAuthenticated ? (
            <div className="border border-line bg-surface p-8 text-center sm:p-10">
              <h2 className="font-display text-[26px] font-normal text-ink">
                Sign in to browse live schemes
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted">
                All scheme data is served securely from the backend and RAG service. Please log in
                or create a citizen profile to search and apply.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link to="/login">
                  <Button variant="primary">{t('nav.login')}</Button>
                </Link>
                <Link to="/signup">
                  <Button variant="outline">{t('nav.register')}</Button>
                </Link>
              </div>
            </div>
          ) : loading ? (
            <div className="space-y-4">
              <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
                Loading live schemes… (first request after sleep may take ~50s)
              </p>
              <SkeletonLoader count={6} />
            </div>
          ) : errorMsg ? (
            <EmptyState
              title="Could not load schemes"
              description={errorMsg}
              actionLabel="Retry"
              onAction={() => fetchSchemes()}
            />
          ) : results.length === 0 ? (
            <EmptyState
              title={t('common.noResults')}
              description="No matching schemes were found for these filters. Try resetting filters."
              actionLabel="Reset filters"
              onAction={handleReset}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {results.map((scheme) => (
                <SchemeCard key={scheme.schemeId ?? scheme.id} scheme={scheme} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
