import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ExternalLink, GitCompare, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { useLanguage } from '../../context/LanguageContext';
import { getLocalizedSchemeContent } from '../../services/schemeService';
import { formatCurrencyINR } from '../../utils/formatters';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';

export function CompareSchemesPage() {
  const { t } = useTranslation();
  const { schemes, compareIds, removeCompare } = usePortal();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const comparedSchemes = compareIds
    .map((id) => schemes.find((s) => s.id === id))
    .filter(Boolean);

  if (comparedSchemes.length === 0) {
    return (
      <div className="space-y-8">
        <PageHeader
          eyebrow="Comparison desk"
          title={t('schemes.compareTitle')}
          description={t('schemes.compareSubtitle')}
        />
        <EmptyState
          icon={GitCompare}
          title={t('schemes.noCompare')}
          description={t('schemes.noCompareDesc')}
          actionLabel={t('nav.browseSchemes')}
          onAction={() => navigate('/schemes')}
        />
      </div>
    );
  }

  const rows = [
    {
      label: t('admin.form.department'),
      render: (s, loc) => loc.department,
    },
    {
      label: t('schemes.benefits'),
      render: (s, loc) => loc.benefitsSummary,
    },
    {
      label: t('schemes.eligibilityCriteria'),
      render: (s) => s.eligibilityRules?.summaryText,
    },
    {
      label: t('schemes.incomeMax'),
      render: (s) =>
        s.eligibilityRules?.maxAnnualIncome
          ? formatCurrencyINR(s.eligibilityRules.maxAnnualIncome, language)
          : t('common.all'),
    },
    {
      label: t('schemes.requiredDocuments'),
      render: (s) => (
        <ul className="space-y-1.5">
          {s.requiredDocuments?.map((d, i) => (
            <li key={i} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-ink">
              <span className="mt-1.5 h-1 w-1 shrink-0 bg-accent" aria-hidden="true" />
              {d}
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: t('schemes.applicationProcess'),
      render: (s) => (
        <ol className="space-y-1.5">
          {s.applicationProcess?.map((p, i) => (
            <li key={i} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-ink">
              <span className="font-mono text-[8.5px] text-faint">{String(i + 1).padStart(2, '0')}</span>
              {p}
            </li>
          ))}
        </ol>
      ),
    },
    {
      label: t('schemes.deadline'),
      render: (s) => s.applicationDeadline,
    },
    {
      label: t('schemes.officialWebsite'),
      render: (s) => (
        <a
          href={s.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 border-b border-brand-ink/30 pb-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-brand-ink transition-colors hover:border-brand-ink"
        >
          <span>{t('common.applyOfficial')}</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Comparison desk"
        title={t('schemes.compareTitle')}
        description={t('schemes.compareSubtitle')}
        meta={
          <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
            {comparedSchemes.length} of 4 schemes selected
          </p>
        }
        actions={
          <Link to="/schemes">
            <Button variant="outline" size="sm">
              {t('nav.browseSchemes')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        }
      />

      <div className="w-full overflow-x-auto border border-line bg-surface">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-raised">
              <th className="sticky left-0 z-10 w-44 border-r border-line bg-raised px-4 py-4 align-bottom">
                <span className="font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-muted">
                  Attribute
                </span>
              </th>
              {comparedSchemes.map((s) => {
                const loc = getLocalizedSchemeContent(s, language);
                return (
                  <th key={s.id} className="min-w-[230px] border-r border-line px-4 py-4 align-top last:border-r-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-faint">
                          {t(`categories.${s.category}`)}
                        </p>
                        <Link
                          to={`/schemes/${s.id}`}
                          className="mt-1.5 block font-display text-[17px] font-normal leading-snug text-ink transition-colors hover:text-brand-ink"
                        >
                          {loc.title}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCompare(s.id)}
                        title={t('schemes.removeFromCompare')}
                        aria-label={t('schemes.removeFromCompare')}
                        className="rounded-[2px] border border-line p-1 text-faint transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-800 dark:hover:bg-rose-950/30 dark:hover:text-rose-300"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={row.label} className="border-b border-line last:border-b-0">
                <td className="sticky left-0 z-10 border-r border-line bg-canvas px-4 py-3.5 align-top">
                  <span className="font-mono text-[8.5px] font-medium uppercase leading-relaxed tracking-[0.08em] text-muted">
                    {row.label}
                  </span>
                  <span className="mt-1 block font-mono text-[8px] text-faint">
                    {String(rowIdx + 1).padStart(2, '0')}
                  </span>
                </td>
                {comparedSchemes.map((s) => {
                  const loc = getLocalizedSchemeContent(s, language);
                  return (
                    <td key={s.id} className="border-r border-line px-4 py-3.5 align-top text-[11.5px] leading-relaxed text-ink last:border-r-0">
                      {row.render(s, loc)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-faint">
        Comparison reflects catalogue metadata only. Always consult the official scheme notification.
      </p>
    </div>
  );
}
