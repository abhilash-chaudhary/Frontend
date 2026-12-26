import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { usePortal } from '../../context/PortalContext';
import { evaluateAllSchemes } from '../../services/eligibilityService';
import { ProfileProgressCard } from '../../components/profile/ProfileProgressCard';
import { SchemeCard } from '../../components/schemes/SchemeCard';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';

export function RecommendedSchemesPage() {
  const { t } = useTranslation();
  const { user, profileCompletion } = useAuth();
  const { schemes, refreshSchemes } = usePortal();
  const [activeTab, setActiveTab] = useState('all');

  const evaluated = useMemo(
    () => evaluateAllSchemes(schemes, user?.profile),
    [schemes, user?.profile]
  );

  const grouped = useMemo(() => {
    const groups = {
      eligible: [],
      possibly_eligible: [],
      more_info_required: [],
      not_eligible: [],
    };
    evaluated.forEach((item) => {
      groups[item.evaluation.status].push(item);
    });
    return groups;
  }, [evaluated]);

  const handleRefresh = async () => {
    await refreshSchemes();
    toast.success(t('dashboard.refreshMatches'));
  };

  const tabs = [
    { id: 'all', label: t('common.all'), count: evaluated.length },
    { id: 'eligible', label: t('eligibility.eligible'), count: grouped.eligible.length },
    {
      id: 'possibly_eligible',
      label: t('eligibility.possibly_eligible'),
      count: grouped.possibly_eligible.length,
    },
    {
      id: 'more_info_required',
      label: t('eligibility.more_info_required'),
      count: grouped.more_info_required.length,
    },
    {
      id: 'not_eligible',
      label: t('eligibility.not_eligible'),
      count: grouped.not_eligible.length,
    },
  ];

  // Incomplete profile -> show general popular schemes instead of misleading eligibility
  if (profileCompletion.status === 'incomplete') {
    return (
      <div className="space-y-8">
        <PageHeader
          eyebrow="Recommendation desk"
          title={t('dashboard.recommendedSectionTitle')}
          description={t('profile.subtitle')}
        />

        <ProfileProgressCard completion={profileCompletion} />

        <section>
          <div className="mb-5 border-b border-line pb-3">
            <h2 className="font-display text-[24px] font-normal text-ink">
              {t('home.featuredTitle')}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {schemes.filter((s) => s.featured).map((s) => (
              <SchemeCard key={s.id} scheme={s} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  const visibleItems =
    activeTab === 'all'
      ? [
          ...grouped.eligible,
          ...grouped.possibly_eligible,
          ...grouped.more_info_required,
          ...grouped.not_eligible,
        ]
      : grouped[activeTab] || [];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Recommendation desk"
        title={t('dashboard.recommendedSectionTitle')}
        description={t('profile.subtitle')}
        actions={
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-3.5 w-3.5" />
            {t('dashboard.refreshMatches')}
          </Button>
        }
      />

      <ProfileProgressCard completion={profileCompletion} />

      {/* Eligibility tabs */}
      <div className="overflow-x-auto border-b border-line">
        <div className="flex min-w-max">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={active}
                className={`-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-3 font-mono text-[9px] font-medium uppercase tracking-[0.1em] transition-colors ${
                  active
                    ? 'border-brand text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1 py-0.5 font-mono text-[8.5px] ${
                    active ? 'bg-brand text-white' : 'bg-raised text-muted'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <EmptyState
          title={t('common.noResults')}
          description={t('common.tryDifferentFilter')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map(({ scheme, evaluation }) => (
            <SchemeCard key={scheme.id} scheme={scheme} evaluation={evaluation} />
          ))}
        </div>
      )}
    </div>
  );
}
