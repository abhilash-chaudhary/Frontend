import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { EligibilityBadge } from './SchemeBadge';
import { Button } from '../common/Button';

export function EligibilityCard({ evaluation }) {
  const { t } = useTranslation();
  if (!evaluation) return null;

  return (
    <div className="border border-line border-t-2 border-t-brand bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-6 py-5">
        <div>
          <p className="mb-1.5 font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
            Rule-based assessment
          </p>
          <h3 className="font-display text-[23px] font-normal leading-tight text-ink">
            {t('eligibility.analysisTitle')}
          </h3>
        </div>
        <EligibilityBadge status={evaluation.status} isPreliminary={evaluation.isPreliminary} />
      </div>

      <div className="px-6 py-5">
        <p className="text-[13.5px] leading-relaxed text-muted">
          {t(evaluation.explanationKey, evaluation.explanationParams)}
        </p>

        {evaluation.satisfiedConditions?.length > 0 && (
          <div className="mt-6">
            <h4 className="mb-2 flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-label text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{t('eligibility.satisfiedTitle')}</span>
            </h4>
            <ul>
              {evaluation.satisfiedConditions.map((cond, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 border-t border-line py-2.5 text-[13px] text-ink"
                >
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                    strokeWidth={1.75}
                  />
                  <span>{t(cond.key, cond.params)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {evaluation.unsatisfiedConditions?.length > 0 && (
          <div className="mt-6">
            <h4 className="mb-2 flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-label text-rose-700 dark:text-rose-400">
              <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{t('eligibility.unsatisfiedTitle')}</span>
            </h4>
            <ul>
              {evaluation.unsatisfiedConditions.map((cond, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 border-t border-line py-2.5 text-[13px] text-ink"
                >
                  <XCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500"
                    strokeWidth={1.75}
                  />
                  <span>{t(cond.key, cond.params)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {evaluation.missingFields?.length > 0 && (
          <div className="mt-6 border border-sky-200/80 bg-sky-50/60 p-4 dark:border-sky-900/60 dark:bg-sky-950/30">
            <h4 className="mb-2 flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-label text-sky-800 dark:text-sky-300">
              <Info className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{t('eligibility.missingTitle')}</span>
            </h4>
            <ul className="mb-3.5 list-disc space-y-1 pl-4 text-[12px] leading-relaxed text-sky-900 dark:text-sky-200">
              {evaluation.missingFields.map((field) => (
                <li key={field}>
                  {field === 'profile'
                    ? t('eligibility.completeProfileFirst')
                    : t(`profile.fields.${field.split('.').pop()}`)}
                </li>
              ))}
            </ul>
            <Link to="/dashboard/complete-profile">
              <Button size="sm" variant="outline">
                <AlertCircle className="h-3.5 w-3.5" />
                {t('eligibility.updateProfileCta')}
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
