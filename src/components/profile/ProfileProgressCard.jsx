import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, UserCheck } from 'lucide-react';
import { Button } from '../common/Button';

export function ProfileProgressCard({ completion }) {
  const { t } = useTranslation();
  const { percentage, status, completedSteps, totalSteps } = completion;

  const isComplete = status === 'complete';

  return (
    <div
      className={`border border-line border-l-2 bg-surface ${
        isComplete ? 'border-l-emerald-600' : 'border-l-accent'
      }`}
    >
      <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {isComplete ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" strokeWidth={1.75} />
            ) : (
              <UserCheck className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
            )}
            <span className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
              {t('dashboard.profileCompletion')}
            </span>
            <span className="h-2.5 w-px bg-line" aria-hidden="true" />
            <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
              {completedSteps} / {totalSteps} steps
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="font-display text-[36px] font-normal leading-none text-ink">
              {percentage}
              <span className="ml-0.5 text-xl text-muted">%</span>
            </p>
            <p className="max-w-xl text-[12.5px] leading-relaxed text-muted">
              {status === 'incomplete'
                ? t('dashboard.completeProfilePrompt')
                : status === 'partial'
                ? t('dashboard.partialProfileNotice')
                : t('profile.profileUpdated')}
            </p>
          </div>

          <div className="mt-4 h-1 w-full max-w-xl overflow-hidden bg-raised">
            <div
              className={`h-full transition-all duration-500 ${
                isComplete ? 'bg-emerald-600' : 'bg-accent'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <Link to="/dashboard/complete-profile" className="shrink-0">
          <Button variant={isComplete ? 'outline' : 'primary'}>
            <span>
              {isComplete ? t('dashboard.updateProfileBtn') : t('dashboard.completeNowBtn')}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
