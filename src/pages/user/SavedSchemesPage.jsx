import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bookmark } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { SCHEME_CATEGORIES } from '../../data/mockSchemes';
import { evaluateSchemeEligibility } from '../../services/eligibilityService';
import { SearchBar } from '../../components/schemes/SearchBar';
import { Select } from '../../components/common/Select';
import { SchemeCard } from '../../components/schemes/SchemeCard';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { formatNumberLocale } from '../../utils/formatters';

export function SavedSchemesPage() {
  const { t } = useTranslation();
  const { schemes, savedItems } = usePortal();
  const { user, profileCompletion } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recent');

  const savedSchemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = savedItems
      .map((item) => {
        const scheme = schemes.find((s) => s.id === item.id);
        return scheme ? { scheme, savedAt: item.savedAt } : null;
      })
      .filter(Boolean)
      .filter(({ scheme }) => {
        if (category !== 'All' && scheme.category !== category) return false;
        if (q && !`${scheme.title} ${scheme.department}`.toLowerCase().includes(q)) return false;
        return true;
      });

    if (sortBy === 'title') {
      list.sort((a, b) => a.scheme.title.localeCompare(b.scheme.title));
    } else {
      list.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
    }
    return list;
  }, [savedItems, schemes, query, category, sortBy]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Saved register"
        title={t('schemes.savedTitle')}
        description={t('schemes.savedSubtitle')}
        meta={
          savedItems.length > 0 ? (
            <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
              {savedItems.length} {savedItems.length === 1 ? 'entry' : 'entries'} on file
            </p>
          ) : null
        }
      />

      {savedItems.length > 0 && (
        <div className="border border-line bg-surface">
          <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
            <div className="flex-1">
              <SearchBar value={query} onChange={setQuery} />
            </div>
            <div className="w-full lg:w-56">
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: 'All', label: t('common.all') },
                  ...SCHEME_CATEGORIES.map((c) => ({ value: c.id, label: t(c.key) })),
                ]}
              />
            </div>
            <div className="w-full lg:w-44">
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                options={[
                  { value: 'recent', label: t('schemes.sortNewest') },
                  { value: 'title', label: t('schemes.sortTitle') },
                ]}
              />
            </div>
          </div>
          <div className="border-t border-line bg-raised px-4 py-2">
            <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
              {t('schemes.resultsCount', {
                count: formatNumberLocale(savedSchemes.length, language),
              })}
            </p>
          </div>
        </div>
      )}

      {savedSchemes.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={t('schemes.noSaved')}
          description={t('schemes.noSavedDesc')}
          actionLabel={t('nav.browseSchemes')}
          onAction={() => navigate('/schemes')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {savedSchemes.map(({ scheme }) => {
            const evaluation =
              profileCompletion.status !== 'incomplete'
                ? evaluateSchemeEligibility(scheme, user?.profile)
                : null;
            return <SchemeCard key={scheme.id} scheme={scheme} evaluation={evaluation} />;
          })}
        </div>
      )}
    </div>
  );
}
