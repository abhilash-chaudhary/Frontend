import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RefreshCw, User } from 'lucide-react';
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
      const list = await schemeService.getRecommendedSchemes({ user, limit: 12 });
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

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Profile Match · Backend & RAG"
        title={t('dashboard.recommendedSectionTitle')}
        description="Schemes matched by comparing your citizen profile data with live scheme records from the backend and RAG service."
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

      {/* Active profile match criteria + backend completion */}
      <div className="space-y-3 border border-line bg-surface px-5 py-4 text-[12px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[9px] font-medium uppercase tracking-micro text-muted">
            Profile Completion: {profileCompletion.percentage}%
            {profileCompletion.completed ? ' · Complete' : ''}
          </span>
          {!profileCompletion.completed && (
            <Link to="/dashboard/profile" className="text-brand-ink underline-offset-4 hover:underline">
              Complete profile for stronger matches
            </Link>
          )}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-raised">
          <div
            className={`h-full transition-all duration-500 ${
              profileCompletion.completed ? 'bg-emerald-600' : 'bg-brand'
            }`}
            style={{ width: `${profileCompletion.percentage}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-faint">
            Matching with:
          </span>
          <span className="border border-line bg-canvas px-2.5 py-0.5 text-ink">
            {user?.state || 'All supported states'}
          </span>
          {user?.socialCategory && (
            <span className="border border-line bg-canvas px-2.5 py-0.5 text-ink">
              {user.socialCategory}
            </span>
          )}
          {user?.farmer === true && (
            <span className="border border-line bg-canvas px-2.5 py-0.5 text-ink">Farmer</span>
          )}
          {user?.hasDisability === true && (
            <span className="border border-line bg-canvas px-2.5 py-0.5 text-ink">Disability</span>
          )}
          {user?.interests && (
            <span className="border border-line bg-canvas px-2.5 py-0.5 text-ink">
              {user.interests}
            </span>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
            Matching your profile with live schemes… (first request may take ~50s while Render wakes up)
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
          description="No matching schemes were found for your current profile. Try updating your state or interests."
          actionLabel="Edit Profile"
          onAction={() => {}}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {recommended.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>
      )}
    </div>
  );
}
