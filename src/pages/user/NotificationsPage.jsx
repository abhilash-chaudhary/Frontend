import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, CheckCheck } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { NotificationCard } from '../../components/notifications/NotificationCard';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';

const TYPES = ['all', 'new_scheme', 'deadline_reminder', 'profile_reminder', 'saved_update', 'announcement'];

export function NotificationsPage() {
  const { t } = useTranslation();
  const { notifications, markNotifRead, markAllNotifsRead, deleteNotif } = usePortal();
  const [filterType, setFilterType] = useState('all');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filterType !== 'all' && n.type !== filterType) return false;
      if (unreadOnly && n.read) return false;
      return true;
    });
  }, [notifications, filterType, unreadOnly]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Notification desk"
        title={t('notifications.title')}
        description={t('notifications.subtitle')}
        meta={
          <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
            {unreadCount} unread · {notifications.length} total
          </p>
        }
        actions={
          <>
            <label className="flex h-8 cursor-pointer items-center gap-2 border border-line bg-surface px-3 text-[11px] text-muted">
              <input
                type="checkbox"
                checked={unreadOnly}
                onChange={(e) => setUnreadOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded-[2px] border-line text-brand focus:ring-brand/25"
              />
              <span>{t('notifications.unreadOnly')}</span>
            </label>
            <Button variant="outline" size="sm" onClick={markAllNotifsRead}>
              <CheckCheck className="h-3.5 w-3.5" />
              {t('notifications.markAllRead')}
            </Button>
          </>
        }
      />

      {/* Type filters */}
      <div className="overflow-x-auto border-b border-line">
        <div className="flex min-w-max">
          {TYPES.map((type) => {
            const active = filterType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                aria-pressed={active}
                className={`-mb-px border-b-2 px-4 py-3 font-mono text-[9px] font-medium uppercase tracking-[0.1em] transition-colors ${
                  active
                    ? 'border-brand text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {t(`notifications.types.${type}`)}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Bell} title={t('notifications.empty')} />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <NotificationCard
              key={n.id}
              notification={n}
              onMarkRead={markNotifRead}
              onDelete={deleteNotif}
            />
          ))}
        </div>
      )}
    </div>
  );
}
