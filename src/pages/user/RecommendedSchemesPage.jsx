import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, RefreshCw, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortal } from '../../context/PortalContext';
import { schemeService } from '../../services/schemeService';
import { SchemeCard } from '../../components/schemes/SchemeCard';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonLoader } from '../../components/common/Loader';

export function RecommendedSchemesPage() {
  const { t } = useTranslation();
  const { user, profileCompletion } = useAuth();
  const { cacheSchemes } = usePortal();

  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchMatches = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await schemeService.getRecommendations({ user, top_k: 12 });
      setRecommended(list);
      cacheSchemes(list);
    } catch (err) {
      setRecommended([]);
      const status = err?.response?.status;
      const code = err?.response?.data?.error;
      const detail = err?.response?.data?.message || err?.message;
      setErrorMsg(
        detail
          ? `${detail}${status ? ` (${status}${code ? ` ${code}` : ''})` : ''}`
          : 'Unable to fetch recommended schemes right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [user, cacheSchemes]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const likelyCount = recommended.filter((s) => s.eligibility === 'likely').length;
  const totalCount = recommended.length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Profile Match · Backend & RAG"
        title="Possible matches"
        description="These are possible matches based on your profile — not a final eligibility check. Schemes marked 'Check eligibility' may still apply once all rules are confirmed."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/dashboard/profile">
              <Button variant="outline" size="sm">
                <User className="h-3.5 w-3.5" />
                <span>Edit Profile</span>
              </Button>
            </Link>
            <Button variant="primary" size="sm" onClick={fetchMatches} loading={loading}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t('dashboard.refreshMatches')}</span>
            </Button>
          </div>
        }
      />

      {/* Overview Counters + Profile Completion */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-muted">
              Confirmed eligible
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-[36px] font-normal leading-none text-ink">
            {loading ? '—' : likelyCount}
          </p>
        </div>

        <div className="border border-line bg-surface p-5">
          <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-muted">
            Eligible &amp; possible
          </span>
          <p className="mt-2 font-display text-[36px] font-normal leading-none text-ink">
            {loading ? '—' : totalCount}
          </p>
        </div>

        <Link
          to="/dashboard/profile"
          className="border border-line bg-surface p-5 transition-colors hover:border-ink/30"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-muted">
              Profile Completion
            </span>
            <span className="font-mono text-[11px] font-semibold text-brand-ink">
              {profileCompletion.percentage}%
            </span>
          </div>
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-[2px] bg-raised">
            <div
              className={`h-full transition-all duration-500 ${
                profileCompletion.completed ? 'bg-emerald-600' : 'bg-brand'
              }`}
              style={{ width: `${profileCompletion.percentage}%` }}
            />
          </div>
        </Link>
      </div>

      {/* Results */}
      {loading ? (
        <div className="space-y-4">
          <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
            Matching your profile with live schemes… (first request after sleep may take ~50s)
          </p>
          <SkeletonLoader count={6} />
        </div>
      ) : errorMsg ? (
        <EmptyState
          title="Could not load recommendations"
          description={errorMsg}
          actionLabel="Retry"
          onAction={fetchMatches}
        />
      ) : recommended.length === 0 ? (
        <EmptyState
          title={t('common.noResults')}
          description="No matching schemes were found for your current profile. Try updating your state or profile details."
          actionLabel="Retry"
          onAction={fetchMatches}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {recommended.map((scheme) => (
            <SchemeCard key={scheme.schemeId ?? scheme.id} scheme={scheme} />
          ))}
        </div>
      )}
    </div>
  );
}
