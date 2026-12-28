import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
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

const QUICK_TOPICS = [
  { label: 'Agriculture', query: 'farmer agriculture income support' },
  { label: 'Education', query: 'student scholarship education' },
  { label: 'Women', query: 'women welfare financial assistance' },
  { label: 'Healthcare', query: 'health insurance medical scheme' },
  { label: 'Pension', query: 'senior citizen widow pension' },
];

export function BrowseSchemesPage() {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const { schemesLoading, searchSchemes } = usePortal();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialState = searchParams.get('state') || user?.state || '';

  const [query, setQuery] = useState(initialQuery);
  const [stateFilter, setStateFilter] = useState(
    SUPPORTED_STATES.includes(initialState) ? initialState : ''
  );
  const [results, setResults] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const runSearch = useCallback(
    async (qValue, sValue) => {
      const cleanQ = (qValue || '').trim() || 'government welfare scheme';
      if (cleanQ.length < 2) return;
      setErrorMsg('');
      setHasSearched(true);
      try {
        const list = await searchSchemes({
          query: cleanQ,
          state: SUPPORTED_STATES.includes(sValue) ? sValue : undefined,
          top_k: 12,
        });
        setResults(list);
      } catch (err) {
        setResults([]);
        setErrorMsg(err.message || 'Unable to load schemes from backend.');
      }
    },
    [searchSchemes]
  );

  // Sync URL query params and trigger live backend search when authenticated
  useEffect(() => {
    const urlQ = searchParams.get('q') || '';
    const urlState = searchParams.get('state') || '';
    if (urlQ) setQuery(urlQ);
    if (SUPPORTED_STATES.includes(urlState)) setStateFilter(urlState);

    if (isAuthenticated) {
      runSearch(urlQ || 'government welfare scheme', urlState || stateFilter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, isAuthenticated]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextParams = {};
    if (query.trim()) nextParams.q = query.trim();
    if (stateFilter) nextParams.state = stateFilter;
    setSearchParams(nextParams);
    if (isAuthenticated) {
      runSearch(query, stateFilter);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-line bg-surface">
          <div className="gov-container py-10 sm:py-12">
            <h1 className="font-display text-[34px] font-normal leading-tight text-ink sm:text-[42px]">
              {t('schemes.browseTitle')}
            </h1>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted">
              Search live schemes directly from the backend and RAG knowledge base.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px_auto]"
            >
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search schemes (e.g. scholarship, farmer, health, pension)..."
                  className="gov-input pl-10"
                />
              </div>

              <Select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                options={[
                  { value: '', label: 'All supported states' },
                  ...SUPPORTED_STATES.map((s) => ({ value: s, label: s })),
                ]}
              />

              <Button type="submit" variant="primary" loading={schemesLoading}>
                Search
              </Button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
              {QUICK_TOPICS.map((topic) => (
                <button
                  key={topic.label}
                  type="button"
                  onClick={() => {
                    setQuery(topic.query);
                    const nextParams = { q: topic.query };
                    if (stateFilter) nextParams.state = stateFilter;
                    setSearchParams(nextParams);
                  }}
                  className="border border-line bg-canvas px-3 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:border-brand hover:text-ink"
                >
                  {topic.label}
                </button>
              ))}
            </div>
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
          ) : schemesLoading ? (
            <div className="space-y-4">
              <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
                Fetching live schemes… (first request may take ~50s while Render wakes up)
              </p>
              <SkeletonLoader count={6} />
            </div>
          ) : errorMsg ? (
            <EmptyState
              title="Could not load schemes"
              description={errorMsg}
              actionLabel="Retry"
              onAction={() => runSearch(query || 'government welfare scheme', stateFilter)}
            />
          ) : hasSearched && results.length === 0 ? (
            <EmptyState
              title={t('common.noResults')}
              description="No matching schemes were returned from the backend. Try a different keyword or state."
              actionLabel="Reset search"
              onAction={() => {
                setQuery('');
                setStateFilter('');
                setSearchParams({});
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {results.map((scheme) => (
                <SchemeCard key={scheme.id} scheme={scheme} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
