import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function FormStepper({ currentStep, totalSteps = 7, onStepClick }) {
  const { t } = useTranslation();
  const steps = Array.from({ length: totalSteps }, (_, idx) => idx + 1);

  return (
    <div className="mb-8 overflow-x-auto pb-1">
      <ol className="flex min-w-[680px]">
        {steps.map((step) => {
          const isCompleted = step < currentStep;
          const isActive = step === currentStep;
          return (
            <li
              key={step}
              className={`flex-1 border-t-2 pr-4 pt-3 ${
                isCompleted
                  ? 'border-emerald-600'
                  : isActive
                  ? 'border-brand'
                  : 'border-line'
              }`}
            >
              <button
                type="button"
                onClick={() => onStepClick && onStepClick(step)}
                className="group block w-full text-left focus:outline-none"
              >
                <span
                  className={`flex items-center gap-1.5 font-mono text-[8px] font-medium uppercase tracking-[0.1em] transition-colors ${
                    isCompleted
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : isActive
                      ? 'text-ink'
                      : 'text-faint group-hover:text-ink'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3 w-3" strokeWidth={2} />
                  ) : (
                    `0${step}`
                  )}
                </span>
                <span
                  className={`mt-1.5 block truncate text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'text-ink'
                      : isCompleted
                      ? 'text-muted'
                      : 'text-faint group-hover:text-ink'
                  }`}
                >
                  {t(`profile.steps.${step}`)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
