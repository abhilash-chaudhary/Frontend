import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, RefreshCw, Sparkles, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortal } from '../../context/PortalContext';
import { schemeService } from '../../services/schemeService';
import { SchemeCard } from '../../components/schemes/SchemeCard';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonLoader } from '../../components/common/Loader';

export function DashboardPage() {
  const { t } = useTranslation();
  const { user, profileCompletion } = useAuth();
  const { cacheSchemes } = usePortal();

  const [randomSchemes, setRandomSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadRandomSchemes = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await schemeService.getRandomSchemes({
        state: user?.state || undefined,
        limit: 6,
      });
      setRandomSchemes(list);
      cacheSchemes(list);
    } catch (err) {
      setRandomSchemes([]);
      const status = err?.response?.status;
      const code = err?.response?.data?.error;
      const detail = err?.response?.data?.message || err?.message;
      setErrorMsg(
        detail
          ? `${detail}${status ? ` (${status}${code ? ` ${code}` : ''})` : ''}`
          : 'Unable to fetch schemes from backend right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [user?.state, cacheSchemes]);

  useEffect(() => {
    loadRandomSchemes();
  }, [loadRandomSchemes]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Citizen Profile"
        title={t('dashboard.welcome', { name: user?.name || 'Citizen' })}
        description="Explore random schemes from the backend or open Recommended Schemes to see matches tailored to your profile."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/dashboard/profile">
              <Button variant="outline" size="sm">
                <User className="h-3.5 w-3.5" />
                <span>{t('dashboard.menu.myProfile')}</span>
              </Button>
            </Link>
            <Link to="/dashboard/recommended">
              <Button variant="primary" size="sm">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t('dashboard.menu.recommended')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        }
      />

      {/* Compact backend-driven Profile Completion bar */}
      <Link
        to="/dashboard/profile"
        className="block border border-line bg-surface p-4 transition-colors hover:border-ink/30"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
            Profile Completion {profileCompletion.completed ? '· Complete' : ''}
          </span>
          <span className="font-mono text-[11px] font-semibold text-brand-ink">
            {profileCompletion.percentage}%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-[2px] bg-raised">
          <div
            className={`h-full transition-all duration-500 ${
              profileCompletion.completed ? 'bg-emerald-600' : 'bg-brand'
            }`}
            style={{ width: `${profileCompletion.percentage}%` }}
          />
        </div>
      </Link>

      {/* Random Schemes from Backend + RAG */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div>
            <h2 className="font-display text-[24px] font-normal text-ink">
              Explore Schemes
            </h2>
            <p className="text-[12px] text-muted">
              Random schemes fetched live from the backend and RAG service.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={loadRandomSchemes} loading={loading}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Shuffle</span>
          </Button>
        </div>

        {loading ? (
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
            onAction={loadRandomSchemes}
          />
        ) : randomSchemes.length === 0 ? (
          <EmptyState
            title="No schemes found"
            description="No schemes were returned from the backend. Try shuffling or browsing by keyword."
            actionLabel="Shuffle"
            onAction={loadRandomSchemes}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {randomSchemes.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
