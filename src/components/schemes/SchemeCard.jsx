import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Bookmark, Building2, GitCompare, Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { usePortal } from '../../context/PortalContext';
import { getLocalizedSchemeContent } from '../../services/schemeService';
import { EligibilityBadge, GovernmentBadge } from './SchemeBadge';

export function SchemeCard({ scheme, evaluation = null, viewMode = 'grid' }) {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { savedIds, toggleSave, compareIds, toggleCompare } = usePortal();

  const localized = getLocalizedSchemeContent(scheme, language);
  const isSaved = savedIds.includes(scheme.id);
  const isCompared = compareIds.includes(scheme.id);
  const isList = viewMode === 'list';

  return (
    <article
      className={`group flex h-full min-w-0 flex-col border border-line bg-surface transition-colors duration-200 hover:border-ink/35 ${
        isList ? 'md:flex-row' : ''
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <GovernmentBadge governmentType={scheme.governmentType} state={scheme.state} />
            <span className="h-2.5 w-px bg-line" aria-hidden="true" />
            <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-muted">
              {t(`categories.${scheme.category}`)}
            </span>
            {scheme.isNew && (
              <span className="border border-accent/25 bg-accent-soft px-1.5 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.1em] text-accent">
                New
              </span>
            )}
          </div>
          {evaluation && (
            <EligibilityBadge status={evaluation.status} isPreliminary={evaluation.isPreliminary} />
          )}
        </div>

        <Link to={`/schemes/${scheme.id}`} className="mt-4 block">
          <h3 className="font-display text-[20px] font-normal leading-[1.22] text-ink transition-colors group-hover:text-brand-ink sm:text-[21px]">
            {localized.title}
          </h3>
        </Link>

        <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-muted">
          <Building2 className="h-3 w-3 shrink-0 text-faint" strokeWidth={1.75} />
          <span className="min-w-0 truncate">{localized.department}</span>
        </p>

        <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-muted">
          {localized.shortDescription}
        </p>

        <div className="mt-4 border-l-2 border-accent bg-accent-soft/50 py-2 pl-3 pr-2">
          <p className="text-[12px] font-medium leading-snug text-ink">{localized.benefitsSummary}</p>
        </div>

        {!localized.isTranslated && language !== 'en' && (
          <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-amber-700 dark:text-amber-400">
            <Globe className="mt-0.5 h-3 w-3 shrink-0" />
            <span className="line-clamp-2">{t('common.verifiedOriginalNotice')}</span>
          </p>
        )}

        {evaluation && evaluation.explanationKey && (
          <p className="mt-3 text-[11px] leading-relaxed text-faint">
            {evaluation.satisfiedConditions?.[0]
              ? t(evaluation.satisfiedConditions[0].key, evaluation.satisfiedConditions[0].params)
              : evaluation.unsatisfiedConditions?.[0]
              ? t(evaluation.unsatisfiedConditions[0].key, evaluation.unsatisfiedConditions[0].params)
              : t(evaluation.explanationKey, evaluation.explanationParams)}
          </p>
        )}
      </div>

      <div
        className={`mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 sm:px-6 ${
          isList ? 'md:w-60 md:flex-col md:items-stretch md:justify-center md:border-l md:border-t-0 md:px-5' : ''
        }`}
      >
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => toggleSave(scheme.id)}
            aria-label={t('schemes.saveScheme')}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] transition-colors ${
              isSaved ? 'text-accent' : 'text-muted hover:text-ink'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} strokeWidth={1.75} />
            <span>{isSaved ? t('schemes.savedScheme') : t('schemes.saveScheme')}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(scheme.id)}
            aria-label={t('schemes.compareScheme')}
            aria-pressed={isCompared}
            className={`inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] transition-colors ${
              isCompared ? 'text-brand-ink' : 'text-muted hover:text-ink'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{t('schemes.compareScheme')}</span>
          </button>
        </div>

        <Link
          to={`/schemes/${scheme.id}`}
          className={`inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-brand-ink transition-colors hover:text-ink ${
            isList ? 'md:justify-between md:border-t md:border-line md:pt-3.5' : ''
          }`}
        >
          <span>{t('common.viewDetails')}</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Link>
      </div>
    </article>
  );
}
