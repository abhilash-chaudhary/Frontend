import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePortal } from '../../context/PortalContext';
import { SchemeCard } from '../../components/schemes/SchemeCard';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonLoader } from '../../components/common/Loader';

export function SavedSchemesPage() {
  const { t } = useTranslation();
  const { savedSchemes, savedLoading } = usePortal();
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Citizen Profile"
        title={t('dashboard.menu.saved')}
        description="Schemes bookmarked to your citizen profile via the backend."
      />

      {savedLoading ? (
        <SkeletonLoader count={3} />
      ) : savedSchemes.length === 0 ? (
        <EmptyState
          title="No saved schemes yet"
          description="Browse schemes and click Save to keep them here."
          actionLabel={t('nav.browseSchemes')}
          onAction={() => navigate('/schemes')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {savedSchemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>
      )}
    </div>
  );
}
