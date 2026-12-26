import { AlertCircle, Inbox } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({ icon: Icon = Inbox, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-line bg-surface px-6 py-16 text-center">
      <div className="mb-5 flex h-12 w-12 items-center justify-center border border-line bg-raised text-muted">
        <Icon className="h-5 w-5" strokeWidth={1.5} />
      </div>
      <p className="mb-2 font-mono text-[8.5px] font-medium uppercase tracking-micro text-faint">
        No records
      </p>
      <h3 className="max-w-md font-display text-2xl font-normal text-ink">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button className="mt-6" onClick={onAction} variant="primary" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({ title, description, retryLabel, onRetry }) {
  return (
    <div className="border border-rose-200 bg-rose-50/50 px-6 py-12 text-center dark:border-rose-900/50 dark:bg-rose-950/20">
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center border border-rose-200 bg-rose-100 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
        <AlertCircle className="h-5 w-5" strokeWidth={1.5} />
      </div>
      <h3 className="font-display text-xl text-ink">{title}</h3>
      {description && <p className="mt-1.5 text-[13px] text-muted">{description}</p>}
      {onRetry && (
        <Button className="mt-5" variant="outline" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
