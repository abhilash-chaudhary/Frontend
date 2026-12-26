import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bell, Check, Clock, Megaphone, Sparkles, Trash2, UserCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { formatDateLocale } from '../../utils/formatters';

const TYPE_ICONS = {
  new_scheme: Sparkles,
  profile_reminder: UserCheck,
  saved_update: Bell,
  deadline_reminder: Clock,
  announcement: Megaphone,
};

export function NotificationCard({ notification, onMarkRead, onDelete }) {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const Icon = TYPE_ICONS[notification.type] || Bell;

  const title = notification.customTitle || t(notification.titleKey);
  const message = notification.customMessage || t(notification.messageKey);

  return (
    <div
      className={`flex flex-col justify-between gap-4 border border-line bg-surface p-4 sm:flex-row sm:items-start sm:p-5 ${
        !notification.read ? 'border-l-2 border-l-accent' : ''
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-raised text-muted">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-mono text-[8px] font-medium uppercase tracking-[0.1em] text-muted">
              {t(`notifications.types.${notification.type}`)}
            </span>
            <span className="h-2.5 w-px bg-line" aria-hidden="true" />
            <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-faint">
              {formatDateLocale(notification.createdAt, language)}
            </span>
            {!notification.read && (
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-label="Unread" />
            )}
          </div>
          <h4 className="mt-2 font-display text-[17px] font-normal leading-snug text-ink">
            {title}
          </h4>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{message}</p>
          {notification.schemeId && (
            <Link
              to={`/schemes/${notification.schemeId}`}
              className="mt-2.5 inline-block font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-brand-ink hover:underline"
            >
              {t('common.viewDetails')} →
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 self-end sm:self-start">
        {!notification.read && onMarkRead && (
          <button
            type="button"
            onClick={() => onMarkRead(notification.id)}
            title="Mark as read"
            aria-label="Mark as read"
            className="rounded-[2px] border border-line p-1.5 text-muted transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/30"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(notification.id)}
            title={t('common.delete')}
            aria-label={t('common.delete')}
            className="rounded-[2px] border border-line p-1.5 text-muted transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-800 dark:hover:bg-rose-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        )}
      </div>
    </div>
  );
}
