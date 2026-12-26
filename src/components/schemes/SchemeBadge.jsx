import { CheckCircle2, HelpCircle, Info, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function EligibilityBadge({ status, isPreliminary = false }) {
  const { t } = useTranslation();

  const config = {
    eligible: {
      icon: CheckCircle2,
      classes:
        'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300',
    },
    possibly_eligible: {
      icon: HelpCircle,
      classes:
        'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300',
    },
    more_info_required: {
      icon: Info,
      classes:
        'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300',
    },
    not_eligible: {
      icon: XCircle,
      classes:
        'border-line bg-raised text-muted',
    },
  };

  const current = config[status] || config.more_info_required;
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.08em] ${current.classes}`}
    >
      <Icon className="h-3 w-3" strokeWidth={1.75} />
      <span>{t(`eligibility.${status}`)}</span>
      {isPreliminary && status === 'possibly_eligible' && (
        <span className="opacity-70">({t('eligibility.preliminaryBadge')})</span>
      )}
    </span>
  );
}

export function GovernmentBadge({ governmentType, state }) {
  const { t } = useTranslation();
  const isCentral = governmentType === 'Central';

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-muted">
      <span
        className={`h-1.5 w-1.5 shrink-0 ${isCentral ? 'bg-brand' : 'bg-accent'}`}
        aria-hidden="true"
      />
      {isCentral ? t('common.central') : `${t('common.state')} · ${state}`}
    </span>
  );
}
