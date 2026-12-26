import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ClipboardCheck, Edit3, History, Info, Plus, Trash2 } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDateLocale } from '../../utils/formatters';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { EmptyState } from '../../components/common/EmptyState';

const STATUS_OPTIONS = [
  'Not Applied',
  'Applied',
  'Under Review',
  'Approved',
  'Rejected',
  'More Information Required',
];

const STATUS_COLORS = {
  'Not Applied': 'border-line bg-raised text-muted',
  Applied: 'border-brand/30 bg-brand/[0.06] text-brand-ink',
  'Under Review': 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300',
  Approved: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300',
  Rejected: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300',
  'More Information Required': 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-300',
};

export function ApplicationTrackerPage() {
  const { t } = useTranslation();
  const { schemes, applications, addApplication, updateApplication, deleteApplication } = usePortal();
  const { language } = useLanguage();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [historyApp, setHistoryApp] = useState(null);

  const [form, setForm] = useState({
    schemeId: schemes[0]?.id || '',
    status: 'Applied',
    referenceNumber: '',
    appliedDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const openNewModal = () => {
    setEditingApp(null);
    setForm({
      schemeId: schemes[0]?.id || '',
      status: 'Applied',
      referenceNumber: '',
      appliedDate: new Date().toISOString().slice(0, 10),
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (app) => {
    setEditingApp(app);
    setForm({
      schemeId: app.schemeId,
      status: app.status,
      referenceNumber: app.referenceNumber || '',
      appliedDate: app.appliedDate || new Date().toISOString().slice(0, 10),
      notes: app.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const scheme = schemes.find((s) => s.id === form.schemeId);
    if (editingApp) {
      await updateApplication(editingApp.id, form);
      toast.success(t('common.save'));
    } else {
      await addApplication({
        ...form,
        schemeTitle: scheme?.title || form.schemeId,
      });
      toast.success(t('applications.addBtn'));
    }
    setModalOpen(false);
  };

  const counts = STATUS_OPTIONS.reduce((acc, status) => {
    acc[status] = applications.filter((a) => a.status === status).length;
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Application register"
        title={t('applications.title')}
        description={t('applications.subtitle')}
        meta={
          applications.length > 0 ? (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {STATUS_OPTIONS.filter((s) => counts[s] > 0).map((status) => (
                <span
                  key={status}
                  className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-muted"
                >
                  <span className="h-1 w-1 bg-accent" aria-hidden="true" />
                  {t(`applications.statuses.${status}`)}: {counts[status]}
                </span>
              ))}
            </div>
          ) : null
        }
        actions={
          <Button onClick={openNewModal} variant="primary">
            <Plus className="h-3.5 w-3.5" />
            {t('applications.addBtn')}
          </Button>
        }
      />

      <div className="flex items-start gap-2.5 border border-amber-200/80 bg-amber-50/70 p-3.5 text-[11.5px] leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>{t('applications.disclaimer')}</span>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title={t('applications.emptyTitle')}
          description={t('applications.emptyDesc')}
          actionLabel={t('applications.addBtn')}
          onAction={openNewModal}
        />
      ) : (
        <div className="border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line bg-raised px-5 py-3">
            <span className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-muted">
              Tracked applications
            </span>
            <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">
              {applications.length} total
            </span>
          </div>

          <div className="divide-y divide-line">
            {applications.map((app, idx) => (
              <div key={app.id} className="p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex min-w-0 items-start gap-4">
                    <span className="mt-0.5 font-mono text-[9px] text-faint">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.08em] ${
                            STATUS_COLORS[app.status] || STATUS_COLORS.Applied
                          }`}
                        >
                          {t(`applications.statuses.${app.status}`)}
                        </span>
                        <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
                          {formatDateLocale(app.appliedDate, language)}
                        </span>
                      </div>

                      <h3 className="font-display text-[19px] font-normal leading-snug text-ink">
                        {app.schemeTitle}
                      </h3>

                      {app.referenceNumber && (
                        <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                          {t('applications.refLabel')}: {app.referenceNumber}
                        </p>
                      )}
                      {app.notes && (
                        <p className="max-w-2xl text-[11.5px] leading-relaxed text-muted">
                          {app.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => setHistoryApp(app)}>
                      <History className="h-3.5 w-3.5" />
                      {t('applications.historyTitle')}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => openEditModal(app)}>
                      <Edit3 className="h-3.5 w-3.5" />
                      {t('common.edit')}
                    </Button>
                    <button
                      type="button"
                      onClick={() => deleteApplication(app.id)}
                      aria-label={t('common.delete')}
                      className="rounded-[2px] border border-line p-2 text-faint transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-800 dark:hover:bg-rose-950/30 dark:hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingApp ? t('common.edit') : t('applications.addBtn')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingApp && (
            <Select
              label={t('applications.schemeLabel')}
              value={form.schemeId}
              onChange={(e) => setForm({ ...form, schemeId: e.target.value })}
              options={schemes.map((s) => ({ value: s.id, label: s.title }))}
            />
          )}
          <Select
            label={t('applications.statusLabel')}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={STATUS_OPTIONS.map((st) => ({
              value: st,
              label: t(`applications.statuses.${st}`),
            }))}
          />
          <Input
            label={t('applications.refLabel')}
            optionalLabel={t('common.optional')}
            value={form.referenceNumber}
            onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })}
          />
          <Input
            label={t('applications.dateLabel')}
            type="date"
            value={form.appliedDate}
            onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
          />
          <div>
            <label className="gov-label">{t('applications.notesLabel')}</label>
            <textarea
              rows={3}
              className="gov-input"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit">{t('common.save')}</Button>
          </div>
        </form>
      </Modal>

      {/* History Modal */}
      <Modal
        isOpen={Boolean(historyApp)}
        onClose={() => setHistoryApp(null)}
        title={t('applications.historyTitle')}
      >
        {historyApp && (
          <div className="space-y-5">
            <p className="border-b border-line pb-3 font-display text-[18px] text-ink">
              {historyApp.schemeTitle}
            </p>
            <ol className="ml-1 border-l border-line">
              {(historyApp.history || []).map((entry, idx) => (
                <li key={idx} className="relative pb-5 pl-5 last:pb-0">
                  <span className="absolute -left-[3.5px] top-1 h-1.5 w-1.5 rounded-full bg-accent" />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-ink">
                      {t(`applications.statuses.${entry.status}`)}
                    </span>
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
                      {formatDateLocale(entry.date, language)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{entry.note}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </Modal>
    </div>
  );
}
